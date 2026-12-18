/**
 * Media intake for a pasted document.
 *
 * Every picture in a Docs paste arrives as a `data:` URI. Handed to the editor
 * untouched, each one is uploaded under the name its MIME type implies —
 * `image/png` becomes `image.png` — so a document with three pictures fires
 * three concurrent uploads that all claim the same filename and overwrite one
 * another: three attachments, one file, the same picture repeated down the page.
 *
 * So the images are taken out of the markup here, before the blocks are built,
 * and posted to `ablocks/v1/paste/image`, which names each file after its own
 * bytes and converts it to WebP. Only once every image has a real attachment URL
 * does the block builder run, which also means no `data:` URI can ever be
 * written into post content.
 */

import apiFetch from '@wordpress/api-fetch';

const ENDPOINT = '/ablocks/v1/paste/image';

/**
 * How many images to import at once. Enough to keep a long article moving,
 * few enough not to saturate a shared host with full-size uploads.
 */
const CONCURRENCY = 3;

/**
 * Turn a `data:` URI into something uploadable without going through the
 * network. `fetch()` would do it too, but only where the editor's connection
 * policy allows `data:` requests, and this is a few lines.
 *
 * @param {string} uri A `data:` URI.
 * @return {Blob|null} The decoded bytes, or null when the URI is malformed.
 */
function dataUriToBlob( uri ) {
	const match = /^data:([^;,]+)(;base64)?,(.*)$/s.exec( uri );
	if ( ! match ) {
		return null;
	}

	const [ , mime, isBase64, payload ] = match;

	try {
		if ( ! isBase64 ) {
			return new Blob( [ decodeURIComponent( payload ) ], {
				type: mime,
			} );
		}

		const binary = window.atob( payload );
		const bytes = new Uint8Array( binary.length );
		for ( let i = 0; i < binary.length; i++ ) {
			bytes[ i ] = binary.charCodeAt( i );
		}
		return new Blob( [ bytes ], { type: mime } );
	} catch ( e ) {
		return null;
	}
}

/**
 * Name the image after something a human would recognise in the media library.
 *
 * Docs stores the picture's description in `title`; failing that, the heading
 * the image sits under says more about it than any part of the URL does.
 *
 * @param {Element} node An `<img>` in the normalized document.
 * @return {string} A filename hint.
 */
function nameFor( node ) {
	const described =
		node.getAttribute( 'alt' ) || node.getAttribute( 'title' ) || '';

	if ( described.trim() ) {
		return described.trim();
	}

	let previous = node.closest( 'p, div, figure' ) || node;
	while ( previous ) {
		previous = previous.previousElementSibling;
		if ( previous && /^H[1-6]$/.test( previous.tagName ) ) {
			return ( previous.textContent || '' ).trim();
		}
	}

	return '';
}

/**
 * Import one image and write the result back onto its node.
 *
 * A failure is deliberately not fatal: the rest of the document is still worth
 * pasting, so the image is blanked and the block builder drops it.
 *
 * @param {Element} node   An `<img>` in the normalized document.
 * @param {number}  postId Post the attachment should belong to.
 * @param {Map}     seen   Cache of already-imported sources, keyed by `src`.
 * @return {Promise<boolean>} Whether the image made it into the library.
 */
/**
 * Prefer a full-resolution source over whatever the clipboard inlined.
 *
 * Chrome drops Docs images into the clipboard as a `data:` URI pre-scaled to
 * the on-screen size, which costs a lot of detail on anything bigger than its
 * display box. Docs often wraps the same `<img>` in `<a href="…">` pointing at
 * `*.googleusercontent.com` — that URL fetches the stored original. When both
 * are present, the href wins so the server can request the original bytes.
 *
 * @param {Element} node An `<img>` in the normalized document.
 * @return {string} The best source URL available on the node.
 */
function preferredSource( node ) {
	const src = node.getAttribute( 'src' ) || '';
	const anchor = node.closest( 'a[href]' );
	const href = anchor ? anchor.getAttribute( 'href' ) || '' : '';

	if ( href && /^https?:\/\/[^/]*googleusercontent\.com\//i.test( href ) ) {
		return href;
	}

	return src;
}

async function importImage( node, postId, seen ) {
	const src = preferredSource( node );
	if ( ! src ) {
		return false;
	}

	const apply = ( media ) => {
		node.setAttribute( 'src', media.url );
		node.setAttribute( 'data-ablocks-id', String( media.id ) );

		// Docs leaves `alt` empty and puts the description in `title`; the
		// attachment now holds that text, so mirror it onto the block.
		if ( ! node.getAttribute( 'alt' ) && media.alt ) {
			node.setAttribute( 'alt', media.alt );
		}
	};

	if ( seen.has( src ) ) {
		const cached = await seen.get( src );
		if ( cached ) {
			apply( cached );
			return true;
		}
		node.setAttribute( 'src', '' );
		return false;
	}

	const request = ( async () => {
		const alt =
			node.getAttribute( 'alt' ) || node.getAttribute( 'title' ) || '';
		const body = new window.FormData();

		body.append( 'name', nameFor( node ) );
		body.append( 'alt', alt );
		if ( postId ) {
			body.append( 'post_id', String( postId ) );
		}

		if ( src.startsWith( 'data:' ) ) {
			const blob = dataUriToBlob( src );
			if ( ! blob ) {
				return null;
			}
			body.append( 'file', blob, 'pasted-image' );
		} else {
			body.append( 'url', src );
		}

		try {
			return await apiFetch( { path: ENDPOINT, method: 'POST', body } );
		} catch ( e ) {
			return null;
		}
	} )();

	seen.set( src, request );

	const media = await request;
	if ( ! media || ! media.url ) {
		// Clearing the source is what tells the block builder to leave this
		// image out rather than embed a `data:` URI in post content.
		node.setAttribute( 'src', '' );
		return false;
	}

	apply( media );
	return true;
}

/**
 * Import every image in a pasted document.
 *
 * @param {HTMLElement} root   Normalized document root, mutated in place.
 * @param {number}      postId Post the attachments should belong to.
 * @return {Promise<{total: number, imported: number}>} What happened.
 */
export default async function importImages( root, postId ) {
	const images = Array.from( root.querySelectorAll( 'img' ) );
	if ( ! images.length ) {
		return { total: 0, imported: 0 };
	}

	const seen = new Map();
	const queue = images.slice();
	let imported = 0;

	const worker = async () => {
		while ( queue.length ) {
			const node = queue.shift();
			if ( await importImage( node, postId, seen ) ) {
				imported++;
			}
		}
	};

	await Promise.all(
		Array.from( { length: Math.min( CONCURRENCY, images.length ) }, worker )
	);

	return { total: images.length, imported };
}
