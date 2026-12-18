import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getTextShadowCSS } from '@Controls/textShadow/helper';
import { getCSS as getTextStrokeCSS } from '@Controls/textStroke/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import {
	getCSS as getBorderCSS,
	getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
import {
	getWrapperCSS as getIconWrapperCSS,
	getWrapperHoverCSS as getIconWrapperHoverCSS,
	getElementCSS as getIconElementCSS,
	getElementImageHoverCSS as getIconElementHoverCSS,
} from '@Controls/icon-upload/helper';
import { parseArgs } from '@Utils/helper';

// Each icon, by the attribute prefix it is configured with and the existing
// markup that tells it apart. "__heading-rightSide" is the group on the left of
// the heading: it is named after the title's position, not the icon's.
export const ACCORDION_ICONS = [
	{
		prefix: 'leftCloseIcon',
		selector:
			'.ablocks-block--single-accordion__heading-rightSide .ablocks-block--single-accordion__heading-collapse-icon-off',
	},
	{
		prefix: 'leftActiveIcon',
		selector:
			'.ablocks-block--single-accordion__heading-rightSide .ablocks-block--single-accordion__heading-collapse-icon-open',
	},
	{
		prefix: 'rightCloseIcon',
		selector:
			'.ablocks-single-accordion-right-side-icon.ablocks-block--single-accordion__heading-collapse-icon-off',
	},
	{
		prefix: 'rightActiveIcon',
		selector:
			'.ablocks-single-accordion-right-side-icon.ablocks-block--single-accordion__heading-collapse-icon-open',
	},
];

// What the shared icon helpers need to read for one Accordion icon. The size
// stays with the block's Icon Size control, and an unset color resolves to the
// shared one (a framed icon's border is drawn in it).
const getSingleIconAttributes = ( attributes, prefix ) => {
	const sharedColor =
		( prefix.includes( 'Active' ) && attributes.iconActiveColor ) ||
		attributes.iconColor;
	return {
		...attributes,
		[ prefix + 'Color' ]: getTextColorCSS(
			attributes[ prefix + 'Color' ] || sharedColor
		),
		[ prefix + 'HoverColor' ]: getTextColorCSS(
			attributes[ prefix + 'HoverColor' ]
		),
		[ prefix + 'Sizing' ]: undefined,
		// getIconWrapperCSS() reads the padding from this fixed name.
		iconPadding: attributes[ prefix + 'Padding' ],
	};
};

export const getItemCSS = ( attributes, device = '' ) => {
	const css = {
		...getRangeCSS( {
			attributeValue: attributes.itemSpace,
			attributeObjectKey: 'value',
			isResponsive: false,
			defaultValue: 10,
			property: 'margin-bottom',
			hasUnit: false,
			unitDefaultValue: 'px',
			device,
		} ),
	};

	const itemBorderUnit = parseArgs( attributes.itemBorder, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );
	return {
		...css,
		...getBorderCSS( itemBorderUnit, device ),
	};
};
export const getItemHoverCSS = ( attributes, device = '' ) => {
	const itemBorderHoverUnit = parseArgs( attributes.itemBorder, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		...getBorderHoverCSS( itemBorderHoverUnit, device ),
	};
};
export const getTitleCSS = ( attributes, device = '' ) => {
	const typographyValueGlobal = attributes.headerTypographyGlobal
		? attributes.headerTypographyGlobal
		: '';
	const css = {
		...getRangeCSS( {
			attributeValue: attributes.iconSpace,
			attributeObjectKey: 'value',
			isResponsive: false,
			defaultValue: 10,
			property: 'margin-left',
			device,
		} ),
	};
	const typographyValue = parseArgs( attributes.headerTypography, {
		weight: '400',
	} );
	return {
		color: getTextColorCSS( attributes?.headerTextColor ),
		...css,
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
		...getTextStrokeCSS( attributes?.headerTextStroke, device ),
		...getTextShadowCSS( attributes?.headerTextShadow ),
	};
};
export const getTitleHoverCSS = ( attributes ) => {
	return {
		color: getTextColorCSS( attributes?.headerTextColorH ),
	};
};
export const getTitleActiveCSS = ( attributes ) => {
	return {
		color: getTextColorCSS( attributes?.headerTextActiveColor ),
	};
};
export const getPanelCSS = ( attributes, device = '' ) => {
	const headerPaddingUnit = parseArgs( attributes.headerPadding, {
		unit: 'px',
	} );
	const headerBorderUnit = parseArgs( attributes.headerBorder, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );
	return {
		background: getTextColorCSS( attributes?.headerBackgroundColor ),
		...getBorderCSS( headerBorderUnit, device ),
		...getPaddingCSS( headerPaddingUnit, 'padding', device ),
	};
};
export const getPanelHoverCSS = ( attributes, device = '' ) => {
	const headerBorderHoverUnit = parseArgs( attributes.headerBorder, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		background: getTextColorCSS( attributes?.headerBackgroundColorH ),
		...getBorderHoverCSS( headerBorderHoverUnit, device ),
	};
};
export const getPanelActiveCSS = ( attributes ) => {
	return {
		background: getTextColorCSS( attributes?.headerBackgroundActiveColor ),
	};
};
export const getIconCSS = ( attributes, device = '' ) => {
	const css = {
		...getRangeCSS( {
			attributeValue: attributes.iconSize,
			attributeObjectKey: 'value',
			isResponsive: false,
			defaultValue: 30,
			property: 'font-size',
			device,
		} ),
	};
	return {
		fill: getTextColorCSS( attributes?.iconColor ),
		...css,
	};
};
export const getIconHoverCSS = ( attributes ) => {
	return {
		fill: getTextColorCSS( attributes?.iconColorH ),
	};
};
export const getIconActiveCSS = ( attributes ) => {
	return {
		fill: getTextColorCSS( attributes?.iconActiveColor ),
	};
};
export const getSingleIconWrapperCSS = ( attributes, prefix, device = '' ) => {
	const css = getIconWrapperCSS(
		getSingleIconAttributes( attributes, prefix ),
		device,
		prefix
	);
	const iconType = attributes[ prefix + 'Type' ];
	if ( iconType === 'stacked' || iconType === 'framed' ) {
		// Remove the inline baseline gap, so that the shape stays even.
		css.display = 'flex';
		// The wrapper's "em" padding follows the icon size, not the 50px base.
		if ( device === '' ) {
			Object.assign(
				css,
				getRangeCSS( {
					attributeValue: attributes.iconSize,
					attributeObjectKey: 'value',
					isResponsive: false,
					defaultValue: 30,
					property: 'font-size',
					device,
				} )
			);
		}
	}
	return css;
};
export const getSingleIconWrapperHoverCSS = (
	attributes,
	prefix,
	device = ''
) => getIconWrapperHoverCSS( attributes, device, prefix );
export const getSingleIconElementCSS = ( attributes, prefix, device = '' ) => {
	const { fill, ...css } = getIconElementCSS( attributes, device, prefix );
	// Without its own color the icon keeps following the shared color rules.
	return attributes[ prefix + 'Color' ] ? { ...css, fill } : css;
};
export const getSingleIconElementHoverCSS = (
	attributes,
	prefix,
	device = ''
) =>
	getIconElementHoverCSS(
		getSingleIconAttributes( attributes, prefix ),
		device,
		prefix
	);
export const getContentCSS = ( attributes, device = '' ) => {
	const bodyPaddingUnit = parseArgs( attributes.bodyPadding, {
		unit: 'px',
	} );
	return {
		background: getTextColorCSS( attributes?.bodyBackground ),
		...getPaddingCSS( bodyPaddingUnit, 'padding', device ),
	};
};
export const getContentHoverCSS = ( attributes ) => {
	return {
		background: getTextColorCSS( attributes?.bodyBackgroundH ),
	};
};
