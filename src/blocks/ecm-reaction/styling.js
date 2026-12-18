import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getBoxShadowCSS } from '@Controls/box-shadow/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import { getCSS as getAlignmentCSS } from '@Controls/alignment/helper';
import {
    getCSS as getBorderCSS,
    getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
export const getWrapperAlignmentCSS = ( attributes, device = '' ) => {
    const css = {
		...getRangeCSS( {
			attributeValue: attributes?.itemGap,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			unitDefaultValue: 'px',
			property: 'gap',
			device,
		} ), }
	return {
        ...css,
		...getAlignmentCSS( attributes?.justificationAlign, 'justify-content', device ),
	};
};
export const getShowTitleCSS = ( attributes, device = '' ) => {
    const css = {}
    if(attributes.showTitle){
        css['display'] = 'block';
    }
	return {
		...css,
	};
};

export const getIconCSS = ( attributes, device = '' ) => {
    const css = {
		...getRangeCSS( {
			attributeValue: attributes?.iconSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			unitDefaultValue: 'px',
			property: 'height',
			device,
		} ),
    ...getRangeCSS( {
			attributeValue: attributes?.iconSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			defaultValue: 20,
			unitDefaultValue: 'px',
			property: 'width',
			device,
		} ),
     }
	return {
        ...css,
	};
};
export const getIconColorCSS = ( attributes, device = '' ) => {
    
	return {
        fill: `${getTextColorCSS( attributes?.fillColor )} !important`,
        stroke: `${getTextColorCSS( attributes?.iconColor )} !important`,
	};
};
export const getIconActiveColorCSS = ( attributes, device = '' ) => {
    
	return {
        fill: `${getTextColorCSS( attributes?.activeFillColor )} !important`,
        stroke: `${getTextColorCSS( attributes?.activeIconColor )} !important`,
	};
};
export const getTitleStyleCSS = ( attributes, device = '' ) => {
    	const typographyValue = parseArgs( attributes.titleTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.titleTypographyGlobal
		? attributes.titleTypographyGlobal
		: '';
    const buttonBorderUnit = parseArgs( attributes.border, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );
    const css = {}

	return {
        background: getTextColorCSS( attributes?.bgColor ),
        color: getTextColorCSS( attributes?.titleColor ),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
        ...getBorderCSS( buttonBorderUnit, device ),
		...css,
	};
};
export const getTitleHoverStyleCSS = ( attributes, device = '' ) => {

	const buttonBorderHoverUnit = parseArgs( attributes.border, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		...getRangeCSS( {
			attributeValue: attributes?.transition,
			defaultValue: 10,
			unitDefaultValue: 's',
			property: 'transition-duration',
		} ),
		...getBorderHoverCSS( buttonBorderHoverUnit, device ),
	};
};

export const getTitleActiveStyleCSS = ( attributes, device = '' ) => {
    	const typographyValue = parseArgs( attributes.activeTitleTypography, {
		weight: '400',
	} );
	const typographyValueGlobal = attributes.activeTitleTypographyGlobal
		? attributes.activeTitleTypographyGlobal
		: '';
    const buttonBorderUnit = parseArgs( attributes.activeBorder, {
		unitWidth: 'px',
		unitRadius: 'px',
	} );
    const css = {}

	return {
        background: getTextColorCSS( attributes?.activeBGColor ),
        color: getTextColorCSS( attributes?.activeTitleColor ),
		...getTypographyCSS( typographyValue, device, typographyValueGlobal ),
        ...getBorderCSS( buttonBorderUnit, device ),
		...css,
	};
};
export const getTitleActiveHoverStyleCSS = ( attributes, device = '' ) => {

	const buttonBorderHoverUnit = parseArgs( attributes.activeBorder, {
		unitWidthH: 'px',
		unitRadiusH: 'px',
	} );
	return {
		...getRangeCSS( {
			attributeValue: attributes?.transition,
			defaultValue: 10,
			unitDefaultValue: 's',
			property: 'transition-duration',
		} ),
		...getBorderHoverCSS( buttonBorderHoverUnit, device ),
	};
};