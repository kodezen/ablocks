import { getCSS as getAlignmentCSS } from '@Controls/alignment/helper';
import { getCSS as getDimensionCSS } from '@Controls/dimensions/helper';
import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getWidthCSS } from '@Global/width/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import {
	getCSS as getBorderCSS,
	getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
import { parseArgs } from '@Utils/helper';
import {
	getCSS as getBoxShadowCSS,
	getHoverCSS as getBoxShadowHoverCSS,
} from '@Controls/box-shadow/helper';

export const blockAlignment = ( attributes, device = '' ) => {
	// Debug: Check browser console or add breakpoint here

	const css = {};
	const { alignment } = attributes;
	css[ 'justify-content' ] = `${
		alignment?.[ 'value' + device ] || 'center'
	}`;
	css.display = 'flex';
	return { ...css };
};
export const circleRadius = ( attributes, device = '' ) => {
	const css = {};
	const { circleSize, enableSegments } = attributes;
	if (
		circleSize[ 'value' + device ] !== '' &&
		circleSize[ 'value' + device ] !== undefined &&
		enableSegments === false
	) {
		css.width = `${ circleSize[ 'value' + device ] }px`;
		css.height = `${ circleSize[ 'value' + device ] }px`;
	}

	return {
		...css,
	};
};
export const circleStyle = ( attributes, device = '' ) => {
	const css = {};
	const circlePaddingUnit = parseArgs( attributes?.circlePadding, {
		unit: 'px',
	} );
	if (
		attributes?.circleBorder?.borderStyle === 'default' &&
		attributes?.circleBorder?.borderColor === ''
	) {
		attributes.circleBorder = {
			...attributes.circleBorder,
			borderColor: '#ad15e0',
			borderStyle: 'solid',
			commonWidth: '5',
		};
	}
	const circleBorderUnit = parseArgs( attributes?.circleBorder, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );

	return {
		...css,
		...getBorderCSS( circleBorderUnit, device ),
		...getDimensionCSS( circlePaddingUnit, 'padding', device ),
		...getBoxShadowCSS( attributes?.circleBoxShadow, device ),
	};
};
	export const segMarginAdjust = ( attributes, device = '' ) =>  {
     const segMarginUnit = parseArgs( attributes?.segMargin, {
		unit: 'px',
	} );
	return {
		...getDimensionCSS( segMarginUnit, 'margin', device ),
	};
};
export const circleStyleHover = ( attributes, device = '' ) => {
	const circleBorderUnitHover = parseArgs( attributes?.circleBorder, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		...getBorderHoverCSS( circleBorderUnitHover, device ),
		...getBoxShadowHoverCSS( attributes?.circleBoxShadow, device ),
	};
};

export const getItemWrapperCSS = ( attributes, device = '' ) => {
	const { itemButtonSize } = attributes;
	const css = {};

	if (
		itemButtonSize[ 'value' + device ] !== '' &&
		itemButtonSize[ 'value' + device ] !== undefined
	) {
		css.height = `${ itemButtonSize[ 'value' + device ] }px`;
		css.width = `${ itemButtonSize[ 'value' + device ] }px`;
		css[ 'text-align' ] = 'center';
	}

	return css;
};

export const getIconCSS = ( attributes, device = '' ) => {
	const {
		iconSize,
		iconColor,
		iconType,
		iconShape,
		iconBackgroundColor,
	} = attributes;
	const css = {};

	if ( iconType === 'stacked' ) {
		css.background =
			getTextColorCSS( attributes?.iconBackgroundColor ) || '#ddd';
		css.padding = '.2em';
		css.color = getTextColorCSS( attributes?.iconColor ) || '#000000';

		if ( iconShape === 'circle' ) {
			css[ 'border-radius' ] = '50px';
		}
	} else if ( iconType === 'framed' ) {
		css.background =
			getTextColorCSS( attributes?.iconBackgroundColor ) || 'transparent';
		css.padding = '.2em';
		css.color = getTextColorCSS( attributes?.iconColor ) || '#69727d';
		css.border = `2px solid ${ iconColor || '#69727d' }`;

		if ( iconShape === 'circle' ) {
			css[ 'border-radius' ] = '50px';
		}
	}

	if (
		attributes[ 'iconColor' + device ] !== '' &&
		attributes.iconColor !== undefined
	) {
		css.color = getTextColorCSS( attributes?.iconColor );
		css.fill = getTextColorCSS( attributes?.iconColor );
	}
	if ( iconBackgroundColor !== '' && iconBackgroundColor !== undefined ) {
		css.background = getTextColorCSS( attributes?.iconBackgroundColor );
	}

	const listPaddingUnit = parseArgs( attributes?.padding, {
		unit: 'px',
	} );
	const listBorderUnit = parseArgs( attributes?.border, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );

	return {
		...css,
		...getRangeCSS( {
			attributeValue: iconSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'font-size',
			device,
		} ),
		...getBorderCSS( listBorderUnit, device ),
		...getDimensionCSS( listPaddingUnit, 'padding', device ),
	};
};

export const getIconHoverCSS = ( attributes, device = '' ) => {
	const listBorderHoberUnit = parseArgs( attributes?.border, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		...getBorderHoverCSS( listBorderHoberUnit, device ),
	};
};

export const getItemTextCSS = ( attributes, device ) => {
	const typographyValue = parseArgs( attributes.itemTypography, {
		weight: '400',
	} );
	const typographyGlobal = attributes.itemTypographyGlobal
		? attributes.itemTypographyGlobal
		: [];
	return {
		...getTypographyCSS( typographyValue, device, typographyGlobal ),
		color: getTextColorCSS( attributes?.itemColor ),
	};
};
export const itemButtonCSS = ( attributes, device ) => {
	return {
		background: getTextColorCSS( attributes?.itemButtonColor ),
	};
};

export const innerCircleStyle = ( attributes, device = '' ) => {
	const { itemSpacing, innerCircleSize } = attributes;
	const css = {};
	const innerCirclePaddingUnit = parseArgs( attributes?.layoutPadding, {
		unit: 'px',
	} );
	if (
		attributes?.layoutBorder?.borderStyle === 'default' &&
		attributes?.layoutBorder?.borderColor === ''
	) {
		attributes.layoutBorder = {
			...attributes.layoutBorder,
			borderColor: '#2fcc00',
			borderStyle: 'solid',
			commonWidth: '4',
		};
	}
	const innerCircleBorderUnit = parseArgs( attributes?.layoutBorder, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );
	css.background = getTextColorCSS( attributes?.layoutColor );
	css.display = 'flex';
	css[ 'flex-direction' ] = 'column';
	css[ 'border-radius' ] = '50%';
	css[ 'align-items' ] = 'center';
	css[ 'justify-content' ] = 'center';
	css[ 'text-align' ] = 'center';
	css[ 'overflow' ] = 'hidden';

	return {
		...css,
		...getRangeCSS( {
			attributeValue: itemSpacing,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 1,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'row-gap',
			device,
		} ),
		...getRangeCSS( {
			attributeValue: innerCircleSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 200,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'width',
			device,
		} ),
		...getRangeCSS( {
			attributeValue: innerCircleSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 200,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'height',
			device,
		} ),
		...getBorderCSS( innerCircleBorderUnit, device ),
		...getDimensionCSS( innerCirclePaddingUnit, 'padding', device ),
		...getBoxShadowCSS( attributes?.layoutBoxShadow, device ),
	};
};

export const innerCircleStyleHover = ( attributes, device = '' ) => {
	const innerCircleBorderUnitHover = parseArgs( attributes?.layoutBorder, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		...getBorderHoverCSS( innerCircleBorderUnitHover, device ),
		...getBoxShadowHoverCSS( attributes?.layoutBoxShadow, device ),
	};
};
export const innerCircleStyleTitle = ( attributes, device = '' ) => {
	const css = {};
	css.color = getTextColorCSS( attributes?.titleColor );
	const typographyValue = parseArgs( attributes.titleTypography, {
		weight: '400',
	} );
	const typographyGlobal = attributes.titleTypographyGlobal
		? attributes.titleTypographyGlobal
		: [];

	return {
		...css,
		...getTypographyCSS( typographyValue, device, typographyGlobal ),
	};
};
export const innerCircleStyleDivider = ( attributes, device = '' ) => {
	const css = {};
	const { dividerWeight, dividerWidth, dividerPatternUrl, borderColor } =
		attributes;
	css[ '--ablocks-divider-pattern-style' ] = dividerPatternUrl;
	css[ '--ablocks-divider-pattern-color' ] = getTextColorCSS( borderColor );

	return {
		...css,
		...getRangeCSS( {
			attributeValue: dividerWeight,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: '--ablocks-divider-pattern-weight',
			device,
		} ),
		...getRangeCSS( {
			attributeValue: dividerWidth,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'width',
			device,
		} ),
	};
};
export const innerCircleStyleDes = ( attributes, device = '' ) => {
	const css = {};
	css.color = getTextColorCSS( attributes?.textColor );
	const typographyValue = parseArgs( attributes.textTypography, {
		weight: '400',
	} );
	const typographyGlobal = attributes.textTypographyGlobal
		? attributes.textTypographyGlobal
		: [];

	return {
		...css,
		...getTypographyCSS( typographyValue, device, typographyGlobal ),
	};
};
export const innerCircleStyleImg = ( attributes, device = '' ) => {
	const css = {};
	const { layoutImageType, imgHeight, imgWidth, imgRadius, itemLists } =
		attributes;
	css[ 'object-fit' ] = layoutImageType;
	return {
		...css,
		...getRangeCSS( {
			attributeValue: imgRadius,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'border-radius',
			device,
		} ),
		...getRangeCSS( {
			attributeValue: imgWidth,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'width',
			device,
		} ),
		...getRangeCSS( {
			attributeValue: imgHeight,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			hasUnit: true,
			unitDefaultValue: 'px',
			property: 'height',
			device,
		} ),
	};
};

// segment block css add
export const SegmentRadius = ( attributes, device = '' ) => {
	const css = {};
	const { circleSize, enableSegments } = attributes;
	if (
		circleSize[ 'value' + device ] !== '' &&
		circleSize[ 'value' + device ] !== undefined &&
		enableSegments === true
	) {
		css.width = `${ circleSize[ 'value' + device ] }px`;
		css.height = `${ circleSize[ 'value' + device ] }px`;
	}

	return {
		...css,
	};
};
