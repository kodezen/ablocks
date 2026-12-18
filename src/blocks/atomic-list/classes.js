import { create } from '@wordpress/rich-text';

/**
 * The modifier classes a list's settings map to — shared by edit and save so
 * the canvas and the page carry the same markup. Mirrors the rules in
 * atomic-list/style.css.
 */
export const MARKER_TYPES = [
	'disc',
	'circle',
	'square',
	'decimal',
	'decimal-leading-zero',
	'lower-alpha',
	'upper-alpha',
	'lower-roman',
	'upper-roman',
	'none',
];

/**
 * @param {Object}  attributes                List attributes.
 * @param {string}  attributes.markerType     Marker setting.
 * @param {string}  attributes.markerPosition Marker position setting.
 * @param {boolean} attributes.dropCap        Drop cap on every item.
 * @param {boolean} attributes.allowDivider   Line between items.
 * @return {Object} classnames() map.
 */
export const listClasses = ( {
	markerType,
	markerPosition,
	dropCap,
	allowDivider,
} ) => ( {
	[ `ablocks-atomic-list--marker-${ markerType }` ]:
		MARKER_TYPES.includes( markerType ),
	'ablocks-atomic-list--custom': markerType === 'custom',
	'ablocks-atomic-list--inside':
		markerType !== 'custom' && markerPosition === 'inside',
	// A custom marker is drawn as the item's first content, which a drop cap
	// would enlarge instead of the text, so the two do not combine.
	'ablocks-atomic-list--drop-cap': !! dropCap && markerType !== 'custom',
	'ablocks-atomic-list--divider': !! allowDivider,
} );

/**
 * Whether an item has text. Items without any are editor-only (they show the
 * placeholder there) and are left out of the saved list.
 *
 * @param {Object} item The item ({ content, marker }).
 * @return {boolean} True when the item has text.
 */
export const hasContent = ( item = {} ) =>
	create( { html: String( item.content || '' ) } ).text.trim() !== '';

/**
 * The `data-marker` an item saves. In custom mode every item carries the
 * symbol it shows: its own, or the list's marker for new items. Outside custom
 * mode an item keeps its own symbol, if any, so switching back restores it.
 *
 * @param {Object} attributes              List attributes.
 * @param {string} attributes.markerType   Marker setting.
 * @param {string} attributes.customMarker Marker for new items.
 * @param {Object} item                    The item ({ content, marker }).
 * @return {string|undefined} Attribute value, or undefined to omit it.
 */
export const itemMarker = ( { markerType, customMarker }, item = {} ) => {
	if ( markerType === 'custom' ) {
		return item.marker || customMarker || '•';
	}
	return item.marker || undefined;
};
