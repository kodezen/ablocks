/**
 * Paste a Google Doc into the editor and get aBlocks blocks.
 *
 * The editor's own raw handling turns a pasted document into core blocks —
 * `core/paragraph`, `core/heading`, `core/image` — none of which aBlocks can
 * style, so a writer's first move after pasting an article is to convert every
 * block by hand. Worse, the images it uploads all collide on one filename and
 * destroy each other (see `media.js` and the REST controller for that story).
 *
 * This intercepts the paste before raw handling sees it, but only for content
 * that came from Google Docs. Every other paste — a web page, another editor,
 * plain text — is left entirely alone.
 */

import domReady from '@wordpress/dom-ready';
import { select, dispatch } from '@wordpress/data';
import { isUnmodifiedDefaultBlock } from '@wordpress/blocks';
import { __, _n, sprintf } from '@wordpress/i18n';

import { isGoogleDocsHTML, parseGoogleDocsHTML } from './detect';
import normalizeGoogleDocs from './normalize';
import importImages from './media';
import toBlocks, { TEXT_BLOCK } from './to-blocks';

const NOTICE_ID = 'ablocks-google-docs-paste';

/** Attributes worth carrying from an empty block onto what replaces it. */
const CARRIED_ATTRIBUTES = [
	'styles',
	'globalClasses',
	'alignment',
	'customCSS',
];

/**
 * Documents this handler is already listening to. The editor canvas is an
 * iframe that gets torn down and rebuilt as the user moves around, so
 * attachment is keyed by document rather than done once.
 */
const attached = new WeakSet();

function isEnabled() {
	// Undefined means the setting predates this feature; the feature is on by
	// default, so only an explicit false turns it off.
	return false !== window.ABlocksGlobal?.settings?.paste_google_docs;
}

/**
 * Whether a block is an untouched Atomic Text — this feature's OWN starting
 * point, the way `core/paragraph` is the editor's.
 *
 * `isUnmodifiedDefaultBlock()` only ever answers true for
 * `getDefaultBlockName()` — `core/paragraph` on an ordinary install — because
 * it checks the block's name against that registered default. It has no case
 * for a different block type, however empty, so an empty Atomic Text always
 * failed it. The visible result: add an empty Atomic Text and paste a
 * multi-paragraph document into it, and the document lands AFTER that block
 * instead of filling it — the paste left a block-shaped hole sitting above
 * whatever it inserted, on every such paste, because this check simply never
 * had an entry for our own block.
 *
 * @param {Object} block Candidate block.
 * @return {boolean} Whether the block is an empty Atomic Text.
 */
function isEmptyAtomicText( block ) {
	return (
		!! block &&
		block.name === TEXT_BLOCK &&
		! ( block.attributes?.content || '' ).trim()
	);
}

/**
 * Where the pasted blocks should land.
 *
 * @return {{clientId: string|null, rootClientId: string|undefined, index: number}} Insertion target.
 */
function insertionTarget() {
	const editor = select( 'core/block-editor' );
	const selectedId = editor.getSelectedBlockClientId();
	const selected = selectedId ? editor.getBlock( selectedId ) : null;

	// Pasting into the empty paragraph the editor opens with should fill it in,
	// not leave a blank block above the document. Same for an empty Atomic
	// Text — the block an author actually starts from here.
	if (
		selected &&
		( isUnmodifiedDefaultBlock( selected ) ||
			isEmptyAtomicText( selected ) )
	) {
		return { clientId: selectedId, rootClientId: undefined, index: 0 };
	}

	const point = editor.getBlockInsertionPoint();

	return {
		clientId: null,
		rootClientId: point?.rootClientId,
		index: point?.index,
	};
}

/**
 * Convert and insert a pasted document.
 *
 * @param {string} html Clipboard `text/html` payload.
 */
async function insertDocument( html ) {
	const notices = dispatch( 'core/notices' );
	const root = normalizeGoogleDocs( parseGoogleDocsHTML( html ) );

	const imageCount = root.querySelectorAll( 'img' ).length;
	if ( imageCount ) {
		notices?.createInfoNotice(
			sprintf(
				/* translators: %d: number of images being imported. */
				_n(
					'Importing %d image from Google Docs…',
					'Importing %d images from Google Docs…',
					imageCount,
					'ablocks'
				),
				imageCount
			),
			{ id: NOTICE_ID, isDismissible: false, type: 'snackbar' }
		);
	}

	// Images are resolved to real attachment URLs before any block is built, so
	// a `data:` URI can never reach post content — even if the user saves while
	// the import is still running.
	const media = await importImages(
		root,
		select( 'core/editor' )?.getCurrentPostId?.() || 0
	);

	const blocks = toBlocks( root );

	notices?.removeNotice( NOTICE_ID );

	if ( ! blocks.length ) {
		return;
	}

	const target = insertionTarget();
	const editor = dispatch( 'core/block-editor' );

	if ( target.clientId ) {
		// Replacing a genuinely-default core/paragraph carries nothing forward
		// by definition — that is what "default" means. An empty Atomic Text
		// can already carry a class or a colour the author picked before
		// typing anything, and a wholesale replace would otherwise drop it
		// silently, same reasoning as the CARRIED list in utils/atomic-paste.
		const original = select( 'core/block-editor' ).getBlock(
			target.clientId
		);
		if (
			isEmptyAtomicText( original ) &&
			blocks[ 0 ]?.name === TEXT_BLOCK
		) {
			CARRIED_ATTRIBUTES.forEach( ( key ) => {
				if ( original.attributes[ key ] !== undefined ) {
					blocks[ 0 ].attributes[ key ] = original.attributes[ key ];
				}
			} );
		}
		editor.replaceBlocks( target.clientId, blocks );
	} else {
		editor.insertBlocks( blocks, target.index, target.rootClientId );
	}

	if ( media.total && media.imported < media.total ) {
		notices?.createWarningNotice(
			sprintf(
				/* translators: 1: images imported, 2: images found. */
				__(
					'Pasted from Google Docs. %1$d of %2$d images could be imported — the rest were skipped.',
					'ablocks'
				),
				media.imported,
				media.total
			),
			{ id: NOTICE_ID, type: 'snackbar' }
		);
	}
}

/**
 * Whether this paste is a fragment going into text the author is already
 * editing, rather than a document to lay out as blocks.
 *
 * Both arrive with the same Docs marker, and treating them the same is what
 * made copying a sentence out of a doc and pasting it into a paragraph leave
 * that paragraph untouched and drop a second block underneath it — the caret
 * was inside a block, so `insertionTarget()` fell through to "insert after".
 * Writers do this constantly, so the fragment case has to be told apart.
 *
 * @param {ClipboardEvent} event Paste event.
 * @param {HTMLElement}    root  Parsed clipboard document.
 * @return {boolean} Whether to leave the paste to the editor's own inline handling.
 */
function isInlineFragment( event, root ) {
	// An inline paste only means anything with a caret in an editable field.
	if ( ! event.target?.closest?.( '[contenteditable="true"]' ) ) {
		return false;
	}

	// Anything a single text block cannot hold makes this a document.
	if ( root.querySelector( 'img, table, ul, ol' ) ) {
		return false;
	}

	// One paragraph is a sentence someone copied; several are a document, and
	// laying those out as blocks is the whole point of this feature.
	return (
		root.querySelectorAll( 'p, h1, h2, h3, h4, h5, h6, blockquote, pre' )
			.length <= 1
	);
}

/**
 * @param {ClipboardEvent} event Paste event from an editor document.
 */
function onPaste( event ) {
	if ( ! isEnabled() || ! event.clipboardData ) {
		return;
	}

	// The block editor may not be the thing being pasted into — a sidebar text
	// field lives in the same document.
	if ( ! select( 'core/block-editor' ) ) {
		return;
	}

	// The post title and the sidebar's plain fields live in the same document as
	// the block canvas; a document pasted into one of those is meant to be text,
	// not a page of blocks.
	const target = event.target;
	if (
		target &&
		target.closest &&
		target.closest(
			'input, textarea, .editor-post-title, .wp-block-post-title, .interface-interface-skeleton__sidebar'
		)
	) {
		return;
	}

	// Read synchronously: clipboard data is gone by the time an await resolves.
	const html = event.clipboardData.getData( 'text/html' );
	if ( ! isGoogleDocsHTML( html ) ) {
		return;
	}

	// Left to the editor: RichText pastes it into the text at the caret, which
	// is what was asked for. Nothing below runs, so no block is created.
	if ( isInlineFragment( event, parseGoogleDocsHTML( html ) ) ) {
		return;
	}

	event.preventDefault();
	event.stopPropagation();
	event.stopImmediatePropagation();

	insertDocument( html ).catch( () => {
		dispatch( 'core/notices' )?.createErrorNotice(
			__( 'The Google Docs content could not be pasted.', 'ablocks' ),
			{ id: NOTICE_ID, type: 'snackbar' }
		);
	} );
}

/**
 * @param {Document} doc Document to listen on.
 */
function attach( doc ) {
	if ( ! doc || attached.has( doc ) ) {
		return;
	}
	attached.add( doc );
	// Capture phase, so the handler runs before the editor's own paste handling
	// and can stop it from reaching raw conversion.
	doc.addEventListener( 'paste', onPaste, true );
}

/**
 * Keep up with the editor canvas.
 *
 * The canvas iframe is created after the editor mounts and replaced when the
 * user switches editors, so there is no single moment to hook into. A one-second
 * `querySelector` costs nothing next to what the editor itself is doing, and the
 * WeakSet makes re-attachment idempotent.
 */
function watchEditorCanvas() {
	const scan = () => {
		document
			.querySelectorAll( 'iframe[name="editor-canvas"]' )
			.forEach( ( frame ) => {
				try {
					const doc = frame.contentDocument;
					if ( doc && 'loading' !== doc.readyState ) {
						attach( doc );
					}
				} catch ( e ) {
					// A cross-origin canvas is not ours to touch.
				}
			} );
	};

	scan();
	window.setInterval( scan, 1000 );
}

domReady( () => {
	// This bundle is enqueued on `enqueue_block_assets`, which fires inside the
	// editor canvas iframe as well as on the admin page around it — so a second
	// copy of everything here runs in the iframe, against the iframe's own `wp`
	// globals. That registry holds only the blocks this bundle registers: no core
	// blocks, no editor state, and no `core/missing`, which `createBlock()` falls
	// back to for an unknown name and then recurses into forever. Blocks built
	// there would also be inserted into a store nothing renders.
	//
	// So only the top-level copy runs. It listens on the canvas document as well
	// as its own, which catches pastes inside the canvas while keeping the
	// registry and store the editor actually uses.
	if ( window.self !== window.top ) {
		return;
	}

	// The canvas is only iframed in some editors; in the rest it shares this
	// document.
	attach( document );
	watchEditorCanvas();
} );
