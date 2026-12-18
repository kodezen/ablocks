import { getCSS as getAlignmentCSS } from '@Controls/alignment/helper';
import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getTextShadowCSS } from '@Controls/textShadow/helper';
import { getCSS as getTextStrokeCSS } from '@Controls/textStroke/helper';
import { parseArgs, hasValue, resolveResponsive } from '@Utils/helper';
import { getCSS as getRangeCSS, getUnit } from '@Controls/range/helper';
import { getPlacement, getUsedPlacements } from './placement';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
export const get_title_text_css = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.titleTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.titleTypographyGlobal
		? attributes.titleTypographyGlobal
		: '';
	return {
		color: getTextColorCSS( attributes?.titleColor ),
		...getAlignmentCSS( attributes?.titleAlignment, 'text-align', device ),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
		...getTextStrokeCSS( attributes?.titleTextStroke, device ),
		...getTextShadowCSS( attributes?.titleTextShadow ),
	};
};

export const get_description_text_css = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.descriptionTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.descriptionTypographyGlobal
		? attributes.descriptionTypographyGlobal
		: '';
	return {
		color: getTextColorCSS( attributes?.descriptionColor ),
		...getAlignmentCSS(
			attributes?.descriptionAlignment,
			'text-align',
			device
		),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
		...getTextStrokeCSS( attributes?.descriptionTextStroke, device ),
		...getTextShadowCSS( attributes?.descriptionTextShadow ),
	};
};

export const get_divider_css = ( attributes, device = '' ) => {
	const css = {};

	if ( attributes.color ) {
		css[ '--ablocks-divider-pattern-color' ] = getTextColorCSS(
			attributes?.color
		);
	}

	const moreRangeCSS = () => {
		if ( attributes.dividerType === 'mask-style' && attributes.size ) {
			// css['--ablocks-divider-pattern-height'] = `${attributes.size}px`;
			return getRangeCSS( {
				attributeValue: attributes.size,
				attributeObjectKey: 'value',
				isResponsive: false,
				property: '--ablocks-divider-pattern-height',
				defaultValue: null,
				hasUnit: false,
				unitDefaultValue: 'px',
			} );
		} else if ( attributes.weight ) {
			// css['--ablocks-divider-pattern-weight'] = `${attributes.weight}px`;
			return getRangeCSS( {
				attributeValue: attributes.weight,
				attributeObjectKey: 'value',
				isResponsive: false,
				property: '--ablocks-divider-pattern-weight',
				defaultValue: null,
				hasUnit: false,
				unitDefaultValue: 'px',
			} );
		}
	};

	if ( attributes.dividerPatternUrl ) {
		if ( attributes.dividerType === 'mask-style' ) {
			css[
				'--ablocks-divider-pattern-url'
			] = `url(${ attributes.dividerPatternUrl })`;
		} else {
			css[ '--ablocks-divider-pattern-style' ] =
				attributes.dividerPatternUrl;
		}
	}

	return {
		...css,
		...moreRangeCSS(),
	};
};

// Divider width as a custom property: the parent sets
// --ablocks-pm-divider-width, an item sets --ablocks-pm-item-divider-width,
// and style.css resolves item → parent → 100%. Separate properties keep the
// two controls independent of stylesheet order. A width without a stored unit
// keeps the legacy unit: % with a description, px without.
export const getDividerWidthUnit = ( attributes ) =>
	attributes.allowDescription ? '%' : 'px';

// Width control defaults with the legacy unit, so the unit selector shows the
// unit in effect for blocks that never stored one.
export const getDividerWidthControlDefault = (
	widthAttribute,
	attributes
) => ( {
	width: {
		...widthAttribute.width,
		default: {
			...widthAttribute.width.default,
			valueUnit: getDividerWidthUnit( attributes ),
		},
	},
} );

export const get_divider_width_css = (
	attributes,
	device = '',
	property = '--ablocks-pm-item-divider-width',
	defaultValue = null
) =>
	getRangeCSS( {
		attributeValue: attributes.width,
		attributeObjectKey: 'value',
		isResponsive: true,
		property,
		defaultValue,
		hasUnit: true,
		unitDefaultValue: getDividerWidthUnit( attributes ),
		device,
	} );

// A % Title & price gap in effect on this device (unit default px).
export const isPercentTitlePriceGap = ( attributes, device = '' ) =>
	hasValue(
		resolveResponsive(
			device,
			( suffix ) => attributes.titlePriceGap?.[ 'value' + suffix ]
		)
	) &&
	getUnit( {
		attributeValue: attributes.titlePriceGap,
		attributeObjectKey: 'value',
		unitDefaultValue: 'px',
		device,
	} ) === '%';

// A % on the title row: the gap, or a divider width whose unit was explicitly
// stored as % while the divider sits near the title. The legacy implicit %
// (Allow description, no stored unit) is left alone.
export const isPercentTitleRow = ( attributes, device = '' ) =>
	isPercentTitlePriceGap( attributes, device ) ||
	( !! attributes.allowDivider &&
		getPlacement( attributes.placeDivider, device ) === 'near title' &&
		resolveResponsive(
			device,
			( suffix ) => attributes.width?.[ 'valueUnit' + suffix ]
		) === '%' );

const hasPercentUnit = ( value ) =>
	Object.keys( value || {} ).some(
		( key ) => /^valueUnit/.test( key ) && value[ key ] === '%'
	);

export const hasPercentTitlePriceGap = ( attributes ) =>
	hasPercentUnit( attributes.titlePriceGap );

// Whether any device can use the % title row, so narrower devices that do
// not must reset the item width they would otherwise inherit.
export const hasPercentTitleRow = ( attributes ) =>
	hasPercentTitlePriceGap( attributes ) ||
	( !! attributes.allowDivider &&
		getUsedPlacements( attributes.placeDivider ).includes( 'near title' ) &&
		hasPercentUnit( attributes.width ) );

// Once Price alignment is chosen, the item spans its row and the price fills
// the space after the title/divider so text-align can position it. A % on the
// title row needs the same: inside a fit-content item a % gap or divider width
// resolves against the content width it does not count towards, so a % divider
// collapses to 0 and a % gap crushes the title.
export const get_item_width_css = ( attributes, device = '' ) => {
	if ( attributes.priceAlignmentCustom ) {
		return device ? {} : { width: '100%' };
	}
	if ( isPercentTitleRow( attributes, device ) ) {
		return { width: '100%' };
	}
	return device && hasPercentTitleRow( attributes )
		? { width: 'fit-content' }
		: {};
};

export const get_price_row_css = ( attributes, device = '' ) =>
	attributes.priceAlignmentCustom && ! device ? { 'flex-grow': '1' } : {};

export const get_price_text_css = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.priceTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.priceTypographyGlobal
		? attributes.priceTypographyGlobal
		: '';
	return {
		color: getTextColorCSS( attributes?.priceColor ),
		...getAlignmentCSS( attributes?.priceAlignment, 'text-align', device ),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
		...getTextStrokeCSS( attributes?.priceTextStroke, device ),
		...getTextShadowCSS( attributes?.priceTextShadow ),
	};
};
