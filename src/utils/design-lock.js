import { __ } from '@wordpress/i18n';
import { settings } from '@Utils/helper';

/**
 * Design system lock.
 *
 * When a site turns these on, authors may only reach for the global typography
 * presets / global colour palette — the custom pickers are shut off, so nobody
 * hand-picks a one-off value by accident. The lock is editor-side only: content
 * that already carries a custom value keeps rendering exactly as before, and the
 * Design system audit (Settings → Editor Options) lists those so they can be
 * cleaned up deliberately.
 *
 * There is no bypass, by design — to make a one-off change you turn the setting
 * off, make it, and turn it back on. That keeps "locked" meaning one thing.
 */

/**
 * The typeface is locked: authors cannot pick a font family.
 *
 * Size, line height, spacing and weight stay editable — those are ordinary
 * design work, not the mistake this setting exists to prevent. A block that sets
 * only a size declares no family at all, so it inherits the typeface from your
 * global body typography and stays on-system by omission.
 */
export const isTypographyLocked = () => !! settings?.lock_global_typography;

/**
 * Everything about typography is locked: the custom popover will not open and a
 * global preset is the only way to style type.
 */
export const isTypographyStrictLocked = () =>
	isTypographyLocked() && !! settings?.lock_global_typography_strict;

export const isColorLocked = () => !! settings?.lock_global_colors;

export const LOCK_NOTICE = {
	typography: __(
		'Locked to your global typography. Use the globe button to pick a preset.',
		'ablocks'
	),
	family: __(
		'The typeface is set by your design system. Size and spacing are still yours to change; use the globe button for a full preset.',
		'ablocks'
	),
	color: __(
		'Locked to your global colors. Use the globe button to pick one.',
		'ablocks'
	),
};

/**
 * A typography attribute object, as opposed to any other object attribute.
 *
 * @param {*} value Attribute value.
 */
export const isTypographyValue = ( value ) =>
	!! value &&
	'object' === typeof value &&
	! Array.isArray( value ) &&
	'fontFamily' in value &&
	'fontSizeUnit' in value;

/**
 * Whether a stored value points at a global preset rather than a literal.
 *
 * Global colours are stored as `var:global|color|<id>`, theme presets as
 * `var:preset|color|<slug>`. Both stay inside a design system, so the lock lets
 * them through.
 *
 * @param {*} value Attribute value.
 */
export const isGlobalReference = ( value ) =>
	'string' === typeof value && value.startsWith( 'var:' );

/**
 * Whether a stored value is a literal colour — the thing the lock exists to stop.
 *
 * @param {*} value Attribute value.
 */
export const isCustomColorValue = ( value ) => {
	if ( 'string' !== typeof value || ! value.trim() ) {
		return false;
	}
	if ( isGlobalReference( value ) ) {
		return false;
	}
	return /^(#|rgba?\(|hsla?\(|(linear|radial|conic)-gradient\()/i.test(
		value.trim()
	);
};

/**
 * Whether a typography attribute object holds any locally-set value.
 *
 * @param {*} value Typography attribute value.
 */
export const hasCustomTypography = ( value ) =>
	isTypographyValue( value ) &&
	Object.entries( value ).some(
		( [ key, entry ] ) =>
			! key.endsWith( 'Unit' ) &&
			! key.endsWith( 'UnitTablet' ) &&
			! key.endsWith( 'UnitMobile' ) &&
			'' !== entry &&
			undefined !== entry &&
			'Default' !== entry
	);
