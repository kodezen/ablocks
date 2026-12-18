/**
 * Keep an Atomic Text block when content is pasted into it.
 *
 * The editor's own clipboard handler has a branch that replaces the selected
 * block outright rather than pasting into it:
 *
 *     if ( ! hasMultiSelection() && isBlockEntirelySelected( doc, clientId ) ) {
 *         replaceBlocks( selected, pasteHandler( … ) );
 *     }
 *
 * and `isEntirelySelected` answers TRUE for an empty element as well as a fully
 * selected one. So pasting into an empty Atomic Text — or into one whose text
 * was selected first, which is how anyone replaces a line — hands the block to
 * `pasteHandler`, which knows nothing about aBlocks and returns a
 * `core/paragraph`. The block, its styles, its global classes and the design
 * built on them are gone, and a stock paragraph is sitting where it was. For a
 * core paragraph the same code path is invisible (paragraph in, paragraph out),
 * which is why it has stood this long.
 *
 * This intercepts that one case. Everything else — partial selections, block
 * multi-selection, pasting over any other block, whole copied blocks (serialized
 * block markup, which core restores intact), files, Google Docs (handled
 * before this by `utils/google-docs-paste`) — is left exactly as it was.
 */

import domReady from '@wordpress/dom-ready';
import { select, dispatch } from '@wordpress/data';
import { createBlock, getBlockType, pasteHandler } from '@wordpress/blocks';
import { isEntirelySelected } from '@wordpress/dom';

const TEXT_BLOCK = 'ablocks/atomic-text';

/** Attributes that carry the look, and so must survive the paste. */
const CARRIED = [ 'styles', 'globalClasses', 'alignment', 'customCSS' ];

/** Serialized block markup, as the editor puts on the clipboard when copying blocks. */
const SERIALIZED_BLOCK = /<!--\s*wp:/;

/** Documents already listening. The canvas iframe is torn down and rebuilt. */
const attached = new WeakSet();

/**
 * The editor's own test, mirrored: would core replace this block on paste?
 *
 * @param {Document} doc      Document holding the block.
 * @param {string}   clientId Selected block.
 * @return {boolean} Whether core would treat the block as entirely selected.
 */
function isBlockEntirelySelected( doc, clientId ) {
	const element = doc.getElementById( `block-${ clientId }` );
	return !! element?.isContentEditable && isEntirelySelected( element );
}

/**
 * A pasted block as an Atomic Text, wearing the original block's look.
 *
 * @param {Object} block A block from `pasteHandler`.
 * @param {Object} carry Attributes to inherit from the block being pasted into.
 * @return {Object} The converted block, or the original when it is not text.
 */
function toAtomicText( block, carry ) {
	if ( block.name === 'core/paragraph' ) {
		return createBlock( TEXT_BLOCK, {
			...carry,
			tag: 'p',
			content: block.attributes?.content || '',
		} );
	}
	if ( block.name === 'core/heading' ) {
		return createBlock( TEXT_BLOCK, {
			...carry,
			tag: `h${ block.attributes?.level || 2 }`,
			content: block.attributes?.content || '',
		} );
	}
	// An image, a list, a table: core's block is the right answer, and replacing
	// the text block with it is what the author asked for.
	return block;
}

function onPaste( event ) {
	if ( event.defaultPrevented || ! event.clipboardData ) {
		return;
	}

	const editor = select( 'core/block-editor' );
	if ( ! editor || ! getBlockType( TEXT_BLOCK ) ) {
		return;
	}

	// The post title and the sidebar's own fields live in the same document.
	const target = event.target;
	if (
		target?.closest?.(
			'input, textarea, .editor-post-title, .wp-block-post-title, .interface-interface-skeleton__sidebar'
		)
	) {
		return;
	}

	// A multi-block selection is a deliberate "replace all of these".
	if ( editor.hasMultiSelection?.() ) {
		return;
	}

	const clientId = editor.getSelectedBlockClientId();
	if ( ! clientId || editor.getBlockName( clientId ) !== TEXT_BLOCK ) {
		return;
	}

	const doc = target?.ownerDocument;
	if ( ! doc || ! isBlockEntirelySelected( doc, clientId ) ) {
		// Core leaves a partial selection to RichText, which pastes inline —
		// already the right behaviour, so stay out of it.
		return;
	}

	// Pasted blocks arrive as clipboard block markup; that path round-trips
	// aBlocks blocks perfectly well on its own.
	if ( event.clipboardData.getData( 'rich-text' ) === 'true' ) {
		return;
	}

	const html = event.clipboardData.getData( 'text/html' );
	const plainText = event.clipboardData.getData( 'text/plain' );
	if ( ! html && ! plainText ) {
		return;
	}

	// Whole copied blocks (serialized block markup). Core parses these back into
	// the blocks that were copied — styles, global classes, animations, link and
	// all — so replacing the selection with them is exactly right. Converting
	// them here would keep only the text and drop everything else.
	if ( SERIALIZED_BLOCK.test( html ) || SERIALIZED_BLOCK.test( plainText ) ) {
		return;
	}

	const attributes = editor.getBlockAttributes( clientId ) || {};
	const content = pasteHandler( {
		HTML: html,
		plainText,
		mode: 'AUTO',
		tagName: attributes.tag || 'p',
		canUserUseUnfilteredHTML:
			editor.getSettings?.()?.__experimentalCanUserUseUnfilteredHTML,
	} );

	// Inline content — core returns here too, leaving the paste to RichText,
	// which inserts it over the selection and still runs the formats' own paste
	// rules (a URL dropped on selected text becomes a link). The block is in no
	// danger on this path, so stay off it.
	if ( typeof content === 'string' || ! content?.length ) {
		return;
	}

	const { updateBlockAttributes, replaceBlocks } =
		dispatch( 'core/block-editor' );

	const carry = {};
	CARRIED.forEach( ( key ) => {
		if ( attributes[ key ] !== undefined ) {
			carry[ key ] = attributes[ key ];
		}
	} );

	const blocks = content.map( ( block ) => toAtomicText( block, carry ) );

	// Nothing here is text — an image, say. Core replacing the block with it is
	// the expected outcome, so let it.
	if ( ! blocks.some( ( block ) => block.name === TEXT_BLOCK ) ) {
		return;
	}

	event.preventDefault();
	event.stopImmediatePropagation();

	if ( blocks.length === 1 && blocks[ 0 ].name === TEXT_BLOCK ) {
		// One paragraph in, one block out: keep the block itself so everything
		// not in CARRIED — its anchor, link, animations — survives too.
		updateBlockAttributes( clientId, {
			content: blocks[ 0 ].attributes.content,
			tag: blocks[ 0 ].attributes.tag,
		} );
		return;
	}

	replaceBlocks( clientId, blocks, blocks.length - 1, -1 );
}

/**
 * @param {Document} doc Document to listen on.
 */
function attach( doc ) {
	if ( ! doc || attached.has( doc ) ) {
		return;
	}
	attached.add( doc );
	// Capture, so this runs before the editor's own clipboard handler and can
	// stop it from reaching the replace branch.
	doc.addEventListener( 'paste', onPaste, true );
}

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
	// Only the top-level copy runs: the canvas iframe gets its own copy of this
	// bundle with its own block registry and no editor store, so blocks built
	// there would be created against the wrong registry and inserted nowhere.
	// See utils/google-docs-paste for the same reasoning at length.
	if ( window.self !== window.top ) {
		return;
	}
	attach( document );
	watchEditorCanvas();
} );
