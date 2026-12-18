/**
 * Recognising a document paste.
 *
 * Everything Google Docs puts on the clipboard is wrapped in a single
 * `<b id="docs-internal-guid-…">` whose only job is to carry that id — the
 * `font-weight:normal` on it exists to cancel out the bold. Core removes the
 * wrapper during raw handling for the same reason we look for it: it is the one
 * reliable signal that a paste came from Docs rather than from a web page.
 *
 * Nothing else in this feature runs unless this returns true, so a paste from
 * anywhere else keeps the editor's stock behaviour untouched.
 */

const GUID_PREFIX = 'docs-internal-guid-';

/**
 * @param {string} html Clipboard `text/html` payload.
 * @return {boolean} Whether the markup came from Google Docs.
 */
export function isGoogleDocsHTML( html ) {
	return typeof html === 'string' && html.includes( GUID_PREFIX );
}

/**
 * Parse the clipboard payload and hand back the element holding the document
 * body — the Docs wrapper when it is there, the `<body>` otherwise.
 *
 * @param {string} html Clipboard `text/html` payload.
 * @return {HTMLElement|null} Element whose children are the pasted blocks.
 */
export function parseGoogleDocsHTML( html ) {
	const doc = document.implementation.createHTMLDocument( '' );
	doc.body.innerHTML = html;

	const wrapper = doc.querySelector( `[id^="${ GUID_PREFIX }"]` );

	// A selection that starts mid-document can arrive with the marker on an
	// inner node rather than on a wrapper around everything, so only treat it as
	// the root when it actually contains the whole payload.
	if (
		wrapper &&
		wrapper.parentElement === doc.body &&
		doc.body.children.length === 1
	) {
		return wrapper;
	}

	return doc.body;
}
