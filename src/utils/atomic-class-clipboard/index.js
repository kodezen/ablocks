/**
 * Carry global-class designs with copied atomic blocks (see ./payload.js).
 *
 * Copy: the editor puts copied blocks on the clipboard in two ways, and neither
 * offers a hook for the content —
 *
 *  - Ctrl/Cmd+C or X with blocks selected: the block editor's copy handler on
 *    the document fills the event's `text/html`. A listener on the window runs
 *    after it and adds the definitions to that same data.
 *  - The block toolbar's "Copy" / "Cut" items: `useCopyToClipboard` hands the
 *    serialized blocks to `navigator.clipboard.writeText()`. That call is
 *    wrapped so the definitions are added on the way through; any other text
 *    is passed on untouched.
 *
 * Paste: core parses the markup back into blocks and offers each block's raw
 * comment to `blocks.getBlockAttributes`. Definitions found there are added to
 * this site's library — only for ids it does not already have, and only once
 * the library has been fetched, so a class this site already has (the same
 * class, when copying within a site) is never written over. The block keeps the
 * same ids, so it applies the imported class with nothing else changed.
 */
import domReady from '@wordpress/dom-ready';
import { addFilter } from '@wordpress/hooks';
import {
	findClass,
	saveClass,
	whenLibraryLoaded,
} from '@Blocks/atomic-shared/class-library';
import { withClassDefinitions, readClassDefinitions } from './payload';

const ATOMIC_PREFIX = 'ablocks/atomic-';

/** Windows already listening. The canvas iframe is torn down and rebuilt. */
const attached = new WeakSet();

function onCopy( event ) {
	const data = event.clipboardData;
	// Only once the editor's own handler has taken over the copy; a plain text
	// selection copy is the browser's, and has no block markup to extend.
	if ( ! event.defaultPrevented || ! data ) {
		return;
	}
	const html = data.getData( 'text/html' );
	const next = withClassDefinitions( html, findClass );
	if ( next !== html ) {
		data.setData( 'text/html', next );
	}
}

/**
 * @param {Window} win Window to listen on.
 */
function attach( win ) {
	if ( ! win || attached.has( win ) ) {
		return;
	}
	attached.add( win );
	// Bubble phase on the window: after the editor's document-level handler.
	win.addEventListener( 'copy', onCopy );
	win.addEventListener( 'cut', onCopy );
}

function wrapWriteText( win ) {
	const clipboard = win?.navigator?.clipboard;
	if (
		! clipboard ||
		typeof clipboard.writeText !== 'function' ||
		clipboard.writeText.__ablocksClassDefs
	) {
		return;
	}
	const original = clipboard.writeText;
	const wrapped = function ( text ) {
		return original.call( this, withClassDefinitions( text, findClass ) );
	};
	wrapped.__ablocksClassDefs = true;
	try {
		clipboard.writeText = wrapped;
	} catch ( e ) {
		// A locked-down clipboard object: block copies still work, they just
		// carry the class ids alone, as before.
	}
}

function importClasses( definitions ) {
	whenLibraryLoaded().then( ( loaded ) => {
		// Without the server's list there is no telling which classes exist,
		// and writing one that does would replace its design site-wide.
		if ( ! loaded ) {
			return;
		}
		definitions.forEach( ( definition ) => {
			if ( ! findClass( definition.id ) ) {
				saveClass( definition );
			}
		} );
	} );
}

function watchEditorCanvas() {
	const scan = () => {
		document
			.querySelectorAll( 'iframe[name="editor-canvas"]' )
			.forEach( ( frame ) => {
				try {
					const win = frame.contentWindow;
					if ( win && 'loading' !== win.document?.readyState ) {
						attach( win );
					}
				} catch ( e ) {
					// A cross-origin canvas is not ours to touch.
				}
			} );
	};

	scan();
	window.setInterval( scan, 1000 );
}

// Only the top-level copy runs: the canvas iframe gets its own copy of this
// bundle, with its own class library, and the editor parses and copies in the
// top-level window anyway. See utils/atomic-paste for the same reasoning.
if ( typeof window !== 'undefined' && window.self === window.top ) {
	addFilter(
		'blocks.getBlockAttributes',
		'ablocks/atomic-class-clipboard',
		( attributes, blockType, innerHTML, rawAttributes ) => {
			if ( blockType?.name?.startsWith( ATOMIC_PREFIX ) ) {
				const definitions = readClassDefinitions( rawAttributes );
				if ( definitions.length ) {
					importClasses( definitions );
				}
			}
			return attributes;
		}
	);

	domReady( () => {
		attach( window );
		wrapWriteText( window );
		watchEditorCanvas();
	} );
}
