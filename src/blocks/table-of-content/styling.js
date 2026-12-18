import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import {
	getCSS as getBorderCSS,
	getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
import {
	getCSS as getBoxShadowCSS,
	getHoverCSS as getBoxShadowHoverCSS,
} from '@Controls/box-shadow/helper';
import { getCSS as getDimensionCSS } from '@Controls/dimensions/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
export const getTocTitleCss = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.titleTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.titleTypographyGlobal
		? attributes.titleTypographyGlobal
		: {};
	const css = {
		color: getTextColorCSS( attributes?.titleColor ),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
	};
	return css;
};
export const getTocHeaderCss = ( attributes, device = '' ) => {
	const css = {
		background: getTextColorCSS( attributes?.headerBG ),
		...getBorderCSS( attributes?.headerBorder, device ),
		...getDimensionCSS( attributes?.header_padding, 'padding', device ),
	};
	return css;
};
export const getTocHeaderHoverCss = ( attributes, device = '' ) => {
	const css = {
		...getBorderHoverCSS( attributes?.headerBorder, device ),
	};
	return css;
};

export const getTocItemGapCss = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.contentTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.contentTypographyGlobal
		? attributes.contentTypographyGlobal
		: {};
	const css = {
		color: getTextColorCSS( attributes?.itemColor ),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
		...getRangeCSS( {
			attributeValue: attributes.listItemGap,
			isResponsive: false,
			property: 'line-height',
			defaultValue: 30,
			hasUnit: true,
			unitDefaultValue: 'px',
			device,
		} ),
	};

	return css;
};

export const getTocItemCss = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.contentTypography, {
		weight: '400',
	} );
	const css = {
		color: getTextColorCSS( attributes?.itemColor ),
		...getTypographyCSS( typographyValue, device ),
	};
	if ( attributes?.itemColor ) {
		css.color = attributes?.itemColor;
	}

	return css;
};

export const getActiveTocItemCss = ( attributes, device = '' ) => {
	const css = {
		color: getTextColorCSS( attributes?.itemColor ),
	};
	if ( attributes?.activeColor ) {
		css.color = attributes?.activeColor;
	}

	return css;
};

const hasListBorder = ( attributes ) =>
	!! attributes?.listBorder?.borderStyle &&
	! [ 'default', 'none' ].includes( attributes.listBorder.borderStyle );

export const getTocListBorderCss = ( attributes, device = '' ) => {
	const css = { ...getBorderCSS( attributes?.listBorder, device ) };
	if ( ! device && hasListBorder( attributes ) ) {
		css.display = 'block';
	}
	return css;
};

export const getTocListBorderHoverCss = ( attributes, device = '' ) => {
	return {
		...getBorderHoverCSS( attributes?.listBorder, device ),
	};
};

export const getActiveTocListBorderCss = ( attributes, device = '' ) => {
	const css = {};
	if ( ! device && hasListBorder( attributes ) && attributes?.activeColor ) {
		css[ 'border-color' ] = getTextColorCSS( attributes.activeColor );
	}
	return css;
};

export const getHeaderIconCss = ( attributes, device ) => {
	const css = {
		fill: getTextColorCSS( attributes?.iconColor ),
		...getRangeCSS( {
			attributeValue: attributes.iconSize,
			attributeObjectKey: 'value',
			isResponsive: false,
			property: 'font-size',
			defaultValue: 20,
			unitDefaultValue: 'px',
			device,
		} ),
	};

	return {
		...css,
		...getBorderCSS( attributes?.iconBorder, device ),
		...getBoxShadowCSS( attributes?.iconBoxShadow, device ),
		...getDimensionCSS( attributes?.icon_padding, 'padding', device ),
	};
};

export const getHeaderIconHoverCss = ( attributes, device = '' ) => {
	const css = {
		...getBorderHoverCSS( attributes?.iconBorder, device ),
		...getBoxShadowHoverCSS( attributes?.iconBoxShadow, device ),
	};

	return css;
};

export const getTocBodyCss = ( attributes, device = '' ) => {
	const css = {
		background: getTextColorCSS( attributes?.bodyBG ),
		...getDimensionCSS( attributes?.list_padding, 'padding', device ),
	};

	return css;
};

export const getMarkerListStyleCSS = ( attributes ) => {
	const css = {};
	const allowedListTypes = [
		'decimal',
		'disc',
		'circle',
		'square',
		'lower-alpha',
		'lower-roman',
		'none',
	];
	if ( allowedListTypes.includes( attributes?.markerView ) ) {
		css[ 'list-style-type' ] = attributes.markerView;
	}
	return css;
};

/*
 * See More button. Every value is opt-in: with nothing set the button keeps
 * the inherited link look from style.css, so existing blocks are unchanged.
 */
const SEE_MORE_DEVICE_CHAIN = {
	'': [ '' ],
	Tablet: [ 'Tablet', '' ],
	Mobile: [ 'Mobile', 'Tablet', '' ],
};
const getDeviceChain = ( device ) =>
	SEE_MORE_DEVICE_CHAIN[ device ] || [ device, '' ];

// Alignment for a device, inherited from the larger devices when unset.
const getSeeMoreAlignment = ( alignment, device ) => {
	for ( const d of getDeviceChain( device ) ) {
		const value = alignment?.[ 'value' + d ];
		if ( value && value !== 'default' ) {
			return value;
		}
	}
	return '';
};

// The author's own margin on one side for a device, inherited like the CSS.
const getSeeMoreMarginSide = ( margin, side, device ) => {
	for ( const d of getDeviceChain( device ) ) {
		const linked = margin?.[ 'isLinked' + d ] ?? true;
		const value = linked ? margin?.[ 'common' + d ] : margin?.[ side + d ];
		if ( value !== undefined && value !== '' ) {
			const unit = margin?.[ 'unit' + d ] || margin?.unit || 'px';
			return value + unit;
		}
	}
	return '0';
};

const getSeeMoreAlignmentCss = ( attributes, device ) => {
	const align = getSeeMoreAlignment( attributes?.seeMoreAlignment, device );
	if ( ! align ) {
		return {};
	}
	const margin = attributes?.seeMoreMargin;
	const left = getSeeMoreMarginSide( margin, 'left', device );
	const right = getSeeMoreMarginSide( margin, 'right', device );
	if ( align === 'justify' ) {
		return {
			display: 'block',
			width: '100%',
			'box-sizing': 'border-box',
			'margin-left': left,
			'margin-right': right,
		};
	}
	return {
		display: 'block',
		width: 'fit-content',
		'margin-left': align === 'left' ? left : 'auto',
		'margin-right': align === 'right' ? right : 'auto',
	};
};

export const getTocSeeMoreCss = ( attributes, device = '' ) => {
	const css = {
		color: getTextColorCSS( attributes?.seeMoreColor ),
		background: getTextColorCSS( attributes?.seeMoreBG ),
		...getTypographyCSS(
			attributes?.seeMoreTypography,
			device,
			attributes?.seeMoreTypographyGlobal || ''
		),
		...getBorderCSS( attributes?.seeMoreBorder, device ),
		...getDimensionCSS( attributes?.seeMorePadding, 'padding', device ),
		...getDimensionCSS( attributes?.seeMoreMargin, 'margin', device ),
		// After the margin: aligning sets the free side(s) to auto.
		...getSeeMoreAlignmentCss( attributes, device ),
	};
	return css;
};

export const getTocSeeMoreHoverCss = ( attributes, device = '' ) => {
	return {
		color: getTextColorCSS( attributes?.seeMoreHoverColor ),
		background: getTextColorCSS( attributes?.seeMoreHoverBG ),
		...getBorderHoverCSS( attributes?.seeMoreBorder, device ),
	};
};
