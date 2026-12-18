import { getCSS as getRangeCSS } from '@Controls/range/helper';
import {
	getCSS as getBorderCSS,
	getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
import { getCSS as getDimensionsCSS } from '@Controls/dimensions/helper';
import { getCSS as getColorCSS } from '@Controls/color/helper';
import { parseArgs } from '@Utils/helper';

/**
 * Resolves the Content Width for a device (inheriting from wider devices) as
 * { value, valueUnit }. An empty value means "line up with the menu's container".
 *
 * @param {Object} attributes Block attributes.
 * @param {string} device     Device suffix ('' for desktop).
 */
export const getContentWidth = ( attributes, device = '' ) =>
	getRangeCSS( {
		attributeValue: attributes.contentWidth,
		attributeObjectKey: 'value',
		isResponsive: true,
		hasUnit: true,
		property: 'value',
		unitDefaultValue: 'px',
		device,
	} );

/*
 * The panel's padding is assembled in style.css from custom properties, so the
 * full-width gutters can be added to whatever padding the author set:
 * padding-left = --ablocks-mega-menu-gutter-left + --ablocks-mega-menu-padding-left.
 */
const getPaddingCSS = ( attributes, device ) => {
	const css = getDimensionsCSS(
		parseArgs( attributes.padding, { unit: 'px' } ),
		'padding',
		device
	);
	const vars = {};
	Object.entries( css ).forEach( ( [ property, value ] ) => {
		const sides =
			property === 'padding'
				? [ 'top', 'right', 'bottom', 'left' ]
				: [ property.replace( 'padding-', '' ) ];
		sides.forEach( ( side ) => {
			vars[ `--ablocks-mega-menu-padding-${ side }` ] = value;
		} );
	} );
	return vars;
};

/*
 * Full width: keeps the content within Content Width, centred in the panel.
 * --ablocks-mega-menu-inner-width (the panel's width inside its borders) is set
 * by full-width.js once it has placed the panel. Until then, and wherever the
 * panel is not a full-width dropdown (the hamburger menu), it is unset, which
 * leaves these gutters invalid so style.css falls back to 0.
 * With no Content Width, full-width.js measures the gutters that line the
 * content up with the menu's container instead (see style.css).
 */
const getGutterCSS = ( attributes, device ) => {
	if ( ! attributes.fullWidth ) {
		return {};
	}
	const contentWidth = getContentWidth( attributes, device );
	if ( ! contentWidth.value && contentWidth.value !== 0 ) {
		return {};
	}
	const panel = 'var(--ablocks-mega-menu-inner-width)';
	const width =
		contentWidth.valueUnit === '%'
			? `calc(${ panel } * ${ contentWidth.value } / 100)`
			: `${ contentWidth.value }${ contentWidth.valueUnit }`;
	const gutter = `calc((${ panel } - min(${ panel }, ${ width })) / 2)`;
	return {
		'--ablocks-mega-menu-gutter-left': gutter,
		'--ablocks-mega-menu-gutter-right': gutter,
	};
};

export const getWrapperCSS = ( attributes, device = '' ) => {
	// A full-width panel is sized and placed by full-width.js instead.
	const placementCSS = attributes.fullWidth
		? {}
		: {
				...getRangeCSS( {
					attributeValue: attributes.positionX,
					attributeObjectKey: 'value',
					isResponsive: true,
					hasUnit: true,
					defaultValue: 0,
					property: 'left',
					unitDefaultValue: '%',
					device,
				} ),
				...getRangeCSS( {
					attributeValue: attributes.width,
					attributeObjectKey: 'value',
					isResponsive: true,
					defaultValue: 100,
					hasUnit: true,
					unitDefaultValue: '%',
					property: 'width',
					device,
				} ),
		  };
	const background = getColorCSS( attributes.background );
	const wrapperCSS = {
		...placementCSS,
		...getRangeCSS( {
			attributeValue: attributes.height,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'height',
			device,
		} ),
		...( background ? { background } : {} ),
		...getBorderCSS(
			parseArgs( attributes.border, {
				unitWidth: 'px',
				unitRadius: 'px',
			} ),
			device
		),
		...getDimensionsCSS(
			parseArgs( attributes.margin, { unit: 'px' } ),
			'margin',
			device
		),
		...getPaddingCSS( attributes, device ),
		...getGutterCSS( attributes, device ),
	};
	if ( attributes?.height?.value ) {
		wrapperCSS[ 'overflow-y' ] = 'auto';
		wrapperCSS[ 'overflow-x' ] = 'hidden';
	}
	return wrapperCSS;
};

export const getWrapperHoverCSS = ( attributes, device = '' ) =>
	getBorderHoverCSS(
		parseArgs( attributes.border, {
			unitWidthH: 'px',
			unitRadiusH: 'px',
		} ),
		device
	);
