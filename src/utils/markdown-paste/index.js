/**
 * Paste Markdown into the editor and get aBlocks blocks.
 *
 * Core already notices Markdown in a plain-text paste — and turns it into
 * `core/paragraph`, `core/heading`, `core/list` and `core/table`, none of
 * which aBlocks can style. Worse, when the clipboard also carries HTML (VS
 * Code, Notion, an AI chat's copy button all add some) core prefers the HTML
 * and the Markdown is never looked at: `# Title` arrives as a paragraph that
 * literally starts with a hash. This intercepts the paste before core does,
 * but only when the plain text is recognisably Markdown (see `detect.js`) —
 * every other paste, Google Docs included, takes exactly the path it took
 * before.
 *
 * Parsing (`parse.js`, `inline.js`) and conversion (`to-blocks.js`) are plain
 * functions with no editor dependency, reusable for any other Markdown import.
 */

import domReady from '@wordpress/dom-ready';
import { select, dispatch } from '@wordpress/data';
import { isUnmodifiedDefaultBlock } from '@wordpress/blocks';
import { isEntirelySelected } from '@wordpress/dom';
import { applyFilters } from '@wordpress/hooks';

import { createMarkdownPasteHandler } from './handler';

/** Documents already listening. The canvas iframe is torn down and rebuilt. */
const attached = new WeakSet();

const onPaste = createMarkdownPasteHandler( {
	select,
	dispatch,
	isUnmodifiedDefaultBlock,
	// Core's own test for "replace the block rather than paste into it".
	isBlockEntirelySelected: ( doc, clientId ) => {
		const element = doc.getElementById( `block-${ clientId }` );
		return !! element?.isContentEditable && isEntirelySelected( element );
	},
	// Filter `ablocks.markdownPaste.enabled` (boolean, default true): return
	// false to leave Markdown pastes to core.
	isEnabled: () =>
		false !== applyFilters( 'ablocks.markdownPaste.enabled', true ),
} );

/**
 * @param {Document} doc Document to listen on.
 */
function attach( doc ) {
	if ( ! doc || attached.has( doc ) ) {
		return;
	}
	attached.add( doc );
	// Capture phase, so this runs before the editor's own clipboard handling
	// (and before utils/atomic-paste, which is registered after it).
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
	// Only the top-level copy runs: the canvas iframe loads its own copy of this
	// bundle with its own block registry and no editor store, so blocks built
	// there would be created against the wrong registry and inserted nowhere.
	// See utils/google-docs-paste for the full story.
	if ( window.self !== window.top ) {
		return;
	}
	attach( document );
	watchEditorCanvas();
} );
