/**
 * URL policy for pasted Markdown.
 *
 * Every link and image source in a paste is author-supplied text that ends up
 * in an `href` or `src` attribute of saved post content, so it is checked
 * against an allow-list of schemes rather than a block-list of bad ones: a
 * `javascript:`, `vbscript:` or `data:` URL is refused however it is spelled
 * (mixed case, entity- or whitespace-obfuscated), and so is anything else this
 * list does not name.
 */

const LINK_SCHEMES = [ 'http', 'https', 'mailto', 'tel' ];
const IMAGE_SCHEMES = [ 'http', 'https' ];

/** C0 controls, DEL and every Unicode whitespace character. */
// eslint-disable-next-line no-control-regex
const INVISIBLE = new RegExp(
	'[\\u0000-\\u0020\\u007f-\\u00a0\\u1680\\u180e\\u2000-\\u200f\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff]',
	'g'
);

/**
 * Decode the few character references a browser would decode inside an
 * attribute before deciding the scheme — `jav&#x61;script:` is still
 * `javascript:` once it reaches the DOM.
 *
 * @param {string} value Raw URL text.
 * @return {string} The text with numeric and a handful of named references decoded.
 */
function decodeReferences( value ) {
	return value
		.replace( /&#x([0-9a-f]+);?/gi, ( _, hex ) =>
			safeFromCodePoint( parseInt( hex, 16 ) )
		)
		.replace( /&#(\d+);?/g, ( _, dec ) =>
			safeFromCodePoint( parseInt( dec, 10 ) )
		)
		.replace(
			/&(colon|tab|newline);?/gi,
			( _, name ) =>
				( { colon: ':', tab: '\t', newline: '\n' } )[
					name.toLowerCase()
				]
		);
}

function safeFromCodePoint( code ) {
	try {
		return String.fromCodePoint( code );
	} catch ( e ) {
		return '';
	}
}

/**
 * The scheme a browser would see, or '' for a relative URL.
 *
 * @param {string} url Trimmed URL.
 * @return {string} Lower-case scheme without the colon.
 */
function schemeOf( url ) {
	const probe = decodeReferences( url ).replace( INVISIBLE, '' );
	const match = /^([a-z][a-z0-9+.-]*):/i.exec( probe );
	if ( match ) {
		return match[ 1 ].toLowerCase();
	}
	// A colon before any `/`, `?` or `#` makes the browser read a scheme even
	// when it is not a valid one (`java\nscript:` collapses to that shape).
	const colon = probe.indexOf( ':' );
	if ( colon !== -1 ) {
		const before = probe.slice( 0, colon );
		if ( ! /[\/?#]/.test( before ) ) {
			return before.toLowerCase() || 'invalid';
		}
	}
	return '';
}

/**
 * @param {string}   url     Candidate URL.
 * @param {string[]} schemes Schemes allowed for this use.
 * @return {string} The URL, cleaned up, or '' when it is not allowed.
 */
function check( url, schemes ) {
	if ( typeof url !== 'string' ) {
		return '';
	}
	const trimmed = url.trim();
	if ( ! trimmed || trimmed.length > 2048 ) {
		return '';
	}

	const scheme = schemeOf( trimmed );
	if ( scheme && ! schemes.includes( scheme ) ) {
		return '';
	}

	// Spaces are legal in Markdown destinations written as `<a b>`; they are
	// not legal in an attribute value that has to round-trip.
	return trimmed.replace( /\s/g, '%20' );
}

/**
 * @param {string} url Link destination from the Markdown.
 * @return {string} A safe `href`, or '' to drop the link and keep its text.
 */
export function safeLinkUrl( url ) {
	return check( url, LINK_SCHEMES );
}

/**
 * Images are stricter than links: no `mailto:`/`tel:`, and no `data:` — an
 * inline image would be written into post content verbatim, megabytes and all.
 *
 * @param {string} url Image source from the Markdown.
 * @return {string} A safe `src`, or '' to drop the image.
 */
export function safeImageUrl( url ) {
	return check( url, IMAGE_SCHEMES );
}

/**
 * @param {string} value Text.
 * @return {string} Text safe to place between tags.
 */
export function escapeHTML( value ) {
	return String( value )
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );
}

/**
 * @param {string} value Text.
 * @return {string} Text safe to place inside a double-quoted attribute.
 */
export function escapeAttribute( value ) {
	return escapeHTML( value ).replace( /"/g, '&quot;' );
}
