/**
 * Copy / paste styles for the atomic blocks.
 *
 * The classic blocks each describe their own style attributes (the `copyStyle`
 * flag in `utils/blocksAttributes`) and styles only travel between blocks of the
 * same type. The atomic blocks are different: they all share one style schema,
 * so styles copied from any atomic block can be pasted onto any other — a Text's
 * look onto a Div, an Image's onto an SVG.
 *
 * Only the attributes that carry the look travel. Content (`content`, `src`,
 * `svgCode`, `imageId`…), identity (`block_id`, `htmlId`), structure (`tag`,
 * `htmlTag`) and `link` stay with the block they belong to. `className` is never
 * copied either: the `ablocks-s-*` style class is recomputed from these
 * attributes when the block is saved, so a copied class could only be stale.
 *
 * Kept free of editor imports so the logic can be checked on its own.
 */

export const ATOMIC_BLOCKS = [
	'ablocks/atomic-div',
	'ablocks/atomic-flex',
	'ablocks/atomic-grid',
	'ablocks/atomic-text',
	'ablocks/atomic-image',
	'ablocks/atomic-svg',
	'ablocks/atomic-button',
	'ablocks/atomic-divider',
	'ablocks/atomic-player',
	'ablocks/atomic-list',
];

/** Storage slot shared by every atomic block. */
export const ATOMIC_STYLES_KEY = '__atomic';

/** The style-bearing attributes every atomic block declares. */
export const ATOMIC_STYLE_ATTRIBUTES = [
	'styles',
	'globalClasses',
	'alignment',
	'animation',
	'animations',
	'transitionDuration',
	'customCSS',
	'hideOn',
];

/**
 * @param {string} name Block name.
 * @return {boolean} Whether the block is one of the atomic blocks.
 */
export const isAtomicBlock = ( name ) => ATOMIC_BLOCKS.includes( name );

/**
 * A copy that shares no objects or arrays with the source.
 *
 * @param {*} value Attribute value (JSON-safe, as block attributes are).
 * @return {*} The cloned value.
 */
const cloneValue = ( value ) =>
	value === undefined ? undefined : JSON.parse( JSON.stringify( value ) );

/**
 * The style attributes of an atomic block, ready to be stored.
 *
 * @param {Object} attributes The copied block's attributes.
 * @return {Object} Style attributes only, cloned.
 */
export const pickAtomicStyles = ( attributes = {} ) => {
	const picked = {};
	ATOMIC_STYLE_ATTRIBUTES.forEach( ( key ) => {
		if ( attributes[ key ] !== undefined ) {
			picked[ key ] = cloneValue( attributes[ key ] );
		}
	} );
	return picked;
};

/**
 * The attribute update that applies stored atomic styles to a block.
 *
 * Every style attribute is written: one the copied block did not have is reset
 * to its default (`undefined`), so the target ends up looking like the source
 * rather than a blend of the two. Values are cloned, so blocks pasted from the
 * same copy never share an object.
 *
 * @param {Object} storedStyles Styles saved by `pickAtomicStyles`.
 * @return {Object} Attributes for `updateBlockAttributes`.
 */
export const buildAtomicPaste = ( storedStyles = {} ) => {
	const update = {};
	ATOMIC_STYLE_ATTRIBUTES.forEach( ( key ) => {
		update[ key ] = cloneValue( storedStyles[ key ] );
	} );
	return update;
};
