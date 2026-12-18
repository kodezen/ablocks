/**
 * The class designs a copied atomic block needs, carried inside the copied
 * block markup itself.
 *
 * A block stores only the ids of its global classes (`globalClasses`); the
 * designs live in the site's class library. Pasting into another site therefore
 * brought the ids along and nothing they pointed at: every class-styled block
 * arrived unstyled, with chips naming classes that site did not have.
 *
 * When atomic blocks are copied, each block comment that applies global classes
 * gets one extra key, `ablocksClassDefs`, holding those classes' definitions.
 * It is not a block attribute — the parser ignores keys a block does not
 * declare, so it never reaches the block, its markup or the saved post — but
 * the parser still hands the raw comment to `blocks.getBlockAttributes`, which
 * is where the paste side reads it back.
 *
 * Kept free of editor imports so it can be checked on its own.
 */

export const CLASS_DEFS_KEY = 'ablocksClassDefs';

/** An atomic block's opening (or void) comment delimiter with attributes. */
const ATOMIC_OPENER = /<!-- wp:(ablocks\/atomic-[a-z-]+) (\{.*?\}) (\/)?-->/g;

/** Ids the library accepts (`sanitize_html_class` keeps the same set). */
const VALID_ID = /^[A-Za-z0-9_-]+$/;

/**
 * Core's own attribute serialization (`serializeAttributes` in
 * `@wordpress/blocks`), so the rewritten comment parses exactly like one the
 * editor wrote — in particular it can never contain `--` and close early.
 *
 * @param {Object} attributes Comment attributes.
 * @return {string} Serialized JSON.
 */
export const serializeAttributes = ( attributes ) =>
	JSON.stringify( attributes )
		.replace( /\\\\/g, '\\u005c' )
		.replace( /--/g, '\\u002d\\u002d' )
		.replace( /</g, '\\u003c' )
		.replace( />/g, '\\u003e' )
		.replace( /&/g, '\\u0026' )
		.replace( /\\"/g, '\\u0022' );

/**
 * The portable part of a library entry. The legacy raw `css` string is left
 * behind on purpose: the structured `styles` are sanitized by the server, raw
 * CSS from another site's clipboard would not be.
 *
 * @param {Object} entry Library entry.
 * @return {Object|null} `{ id, label, styles }`, or null when unusable.
 */
const portable = ( entry ) => {
	if (
		! entry ||
		typeof entry.id !== 'string' ||
		! VALID_ID.test( entry.id ) ||
		! entry.styles ||
		typeof entry.styles !== 'object' ||
		Array.isArray( entry.styles )
	) {
		return null;
	}
	return {
		id: entry.id,
		label:
			typeof entry.label === 'string' && entry.label
				? entry.label
				: entry.id,
		styles: entry.styles,
	};
};

/**
 * Copied block markup with the definitions of the global classes each atomic
 * block applies added to that block's comment. Anything else — markup without
 * atomic blocks, blocks without classes, classes the library does not know —
 * comes back unchanged.
 *
 * @param {string}   markup    Serialized blocks, as put on the clipboard.
 * @param {Function} findClass Library lookup: id -> entry | null.
 * @return {string} The markup, with class definitions where they apply.
 */
export const withClassDefinitions = ( markup, findClass ) => {
	if (
		typeof markup !== 'string' ||
		typeof findClass !== 'function' ||
		markup.indexOf( 'wp:ablocks/atomic-' ) === -1
	) {
		return markup;
	}

	return markup.replace(
		ATOMIC_OPENER,
		( whole, name, json, selfClosing ) => {
			let attributes;
			try {
				attributes = JSON.parse( json );
			} catch ( e ) {
				return whole;
			}
			if (
				! attributes ||
				typeof attributes !== 'object' ||
				! Array.isArray( attributes.globalClasses )
			) {
				return whole;
			}

			const definitions = [];
			attributes.globalClasses.forEach( ( id ) => {
				const entry = portable( findClass( id ) );
				if (
					entry &&
					! definitions.some( ( d ) => d.id === entry.id )
				) {
					definitions.push( entry );
				}
			} );
			if ( ! definitions.length ) {
				return whole;
			}

			const next = serializeAttributes( {
				...attributes,
				[ CLASS_DEFS_KEY ]: definitions,
			} );
			return `<!-- wp:${ name } ${ next } ${ selfClosing || '' }-->`;
		}
	);
};

/**
 * The class definitions a pasted block comment carries, validated.
 *
 * @param {Object} rawAttributes The block comment's raw attributes.
 * @return {Array} `{ id, label, styles }` entries; empty when there are none.
 */
export const readClassDefinitions = ( rawAttributes ) => {
	const list = rawAttributes?.[ CLASS_DEFS_KEY ];
	if ( ! Array.isArray( list ) ) {
		return [];
	}
	return list.map( portable ).filter( Boolean );
};
