/**
 * The paste handler itself, with its editor dependencies passed in so the
 * whole decision — claim the paste or leave it, where the blocks go, what gets
 * selected — can be exercised without a running editor.
 */

import { shouldConvertPaste } from './detect';
import markdownToBlocks, { TEXT_BLOCK } from './to-blocks';

/** Attributes an empty Atomic Text carries onto the block that replaces it. */
const CARRIED_ATTRIBUTES = [
	'styles',
	'globalClasses',
	'alignment',
	'customCSS',
];

/** Fields in the same document as the canvas that take text, not blocks. */
const NON_CANVAS_FIELDS =
	'input, textarea, select, .editor-post-title, .wp-block-post-title, .interface-interface-skeleton__sidebar, .block-editor-block-inspector';

/** Blocks whose text is code: Markdown pasted into them is meant literally. */
const CODE_BLOCKS = [
	'core/code',
	'core/preformatted',
	'core/html',
	'core/shortcode',
	'core/freeform',
];

/**
 * @param {Object} block Block.
 * @return {boolean} Whether the block is an Atomic Text with no text.
 */
export function isEmptyAtomicText( block ) {
	return (
		!! block &&
		block.name === TEXT_BLOCK &&
		! String( block.attributes?.content || '' )
			.replace( /<[^>]*>/g, '' )
			.trim()
	);
}

/**
 * Put converted blocks into the editor.
 *
 * Into an empty starting block (core's default paragraph, or an empty Atomic
 * Text) or a block whose text is entirely selected, the paste *replaces* that
 * block — the way pasting a document into a blank editor should look. Anywhere
 * else the blocks go in after the selected block, at the editor's own
 * insertion point. Either way it is one undoable step, and the caret ends at
 * the end of the last pasted block, as with any paste.
 *
 * Nothing is inserted unless every block is allowed where it would land, so a
 * container that restricts its children never silently drops part of a paste.
 *
 * @param {Object[]} blocks                        Blocks to insert.
 * @param {Object}   deps                          Dependencies.
 * @param {Object}   deps.editor                   `core/block-editor` selectors.
 * @param {Object}   deps.actions                  `core/block-editor` actions.
 * @param {Function} deps.isUnmodifiedDefaultBlock From `@wordpress/blocks`.
 * @param {boolean}  deps.replaceSelected          Whether the selected block's content is entirely selected.
 * @return {boolean} Whether the blocks were inserted.
 */
export function insertPastedBlocks(
	blocks,
	{ editor, actions, isUnmodifiedDefaultBlock, replaceSelected = false }
) {
	if ( ! blocks.length ) {
		return false;
	}

	const selectedId = editor.getSelectedBlockClientId();
	const selected = selectedId ? editor.getBlock( selectedId ) : null;

	const canInsertAll = ( rootClientId ) =>
		blocks.every( ( block ) =>
			typeof editor.canInsertBlockType === 'function'
				? editor.canInsertBlockType( block.name, rootClientId )
				: true
		);

	const replace =
		!! selected &&
		( replaceSelected ||
			isEmptyAtomicText( selected ) ||
			( typeof isUnmodifiedDefaultBlock === 'function' &&
				isUnmodifiedDefaultBlock( selected ) ) );

	if ( replace ) {
		const rootClientId =
			editor.getBlockRootClientId( selectedId ) || undefined;
		if ( ! canInsertAll( rootClientId ) ) {
			return false;
		}
		// Keep the look an author gave the block before typing into it.
		if ( selected.name === TEXT_BLOCK && blocks[ 0 ].name === TEXT_BLOCK ) {
			CARRIED_ATTRIBUTES.forEach( ( key ) => {
				if ( selected.attributes?.[ key ] !== undefined ) {
					blocks[ 0 ].attributes[ key ] = selected.attributes[ key ];
				}
			} );
		}
		actions.replaceBlocks( selectedId, blocks, blocks.length - 1, -1 );
	} else {
		const point = editor.getBlockInsertionPoint() || {};
		const rootClientId = point.rootClientId || undefined;
		if ( ! canInsertAll( rootClientId ) ) {
			return false;
		}
		actions.insertBlocks( blocks, point.index, rootClientId, true, -1 );
	}

	actions.selectBlock?.( blocks[ blocks.length - 1 ].clientId, -1 );
	return true;
}

/**
 * Build the paste listener.
 *
 * @param {Object}   deps                          Dependencies.
 * @param {Function} deps.select                   `@wordpress/data` select.
 * @param {Function} deps.dispatch                 `@wordpress/data` dispatch.
 * @param {Function} deps.isUnmodifiedDefaultBlock From `@wordpress/blocks`.
 * @param {Function} deps.isBlockEntirelySelected  `( doc, clientId ) => boolean`.
 * @param {Function} deps.isEnabled                `() => boolean`.
 * @param {Function} deps.convert                  Markdown → blocks.
 * @return {Function} `( event ) => boolean` — true when the paste was claimed.
 */
export function createMarkdownPasteHandler( {
	select,
	dispatch,
	isUnmodifiedDefaultBlock,
	isBlockEntirelySelected = () => false,
	isEnabled = () => true,
	convert = markdownToBlocks,
} ) {
	// Inserting blocks never fires a paste, but a handler that re-enters
	// itself must never be able to insert twice.
	let busy = false;

	return function onPaste( event ) {
		if (
			busy ||
			! event ||
			event.defaultPrevented ||
			! event.clipboardData
		) {
			return false;
		}
		if ( ! isEnabled() ) {
			return false;
		}

		const editor = select( 'core/block-editor' );
		if ( ! editor ) {
			return false;
		}

		const target = event.target;
		if ( target?.closest?.( NON_CANVAS_FIELDS ) ) {
			return false;
		}
		// Pasting into code: the Markdown is the content.
		if ( target?.closest?.( 'pre, code' ) ) {
			return false;
		}
		// A multi-block selection is core's "replace all of these"; leave it.
		if ( editor.hasMultiSelection?.() ) {
			return false;
		}

		const selectedId = editor.getSelectedBlockClientId();
		if (
			selectedId &&
			CODE_BLOCKS.includes( editor.getBlockName( selectedId ) )
		) {
			return false;
		}

		// Read synchronously: clipboard data does not outlive the event.
		const data = event.clipboardData;
		const plainText = data.getData( 'text/plain' );
		const claim = shouldConvertPaste( {
			html: data.getData( 'text/html' ),
			plainText,
			isRichTextCopy: data.getData( 'rich-text' ) === 'true',
			fileCount: data.files?.length || 0,
		} );
		if ( ! claim ) {
			return false;
		}

		let blocks;
		try {
			blocks = convert( plainText );
		} catch ( error ) {
			// Whatever went wrong, core's own paste still has the text.
			return false;
		}
		if ( ! blocks?.length ) {
			return false;
		}

		busy = true;
		try {
			const doc = target?.ownerDocument;
			const inserted = insertPastedBlocks( blocks, {
				editor,
				actions: dispatch( 'core/block-editor' ),
				isUnmodifiedDefaultBlock,
				replaceSelected: !! (
					doc &&
					selectedId &&
					isBlockEntirelySelected( doc, selectedId )
				),
			} );
			if ( ! inserted ) {
				return false;
			}
		} finally {
			busy = false;
		}

		event.preventDefault();
		event.stopPropagation();
		event.stopImmediatePropagation?.();
		return true;
	};
}
