import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getBorderCSS, getHoverCSS as getBorderHoverCSS } from '@Controls/border/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getBoxShadowCSS, getHoverCSS as getBoxShadowHoverCSS } from '@Controls/box-shadow/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';

export const getCountinueButtonWrapperCSS = (attributes, device = '') => {
    const { buttonAlignment } = attributes;
    const alignmentCss = {};
    alignmentCss.display = 'flex';
    alignmentCss['flex-direction'] = 'column';

    if (buttonAlignment[`value${device}`]) {
        alignmentCss['align-items'] =
            buttonAlignment[`value${device}`];
    }

    return alignmentCss;
};

export const getContinueButtonCSS = (attributes, device = '') => {
    const css = {};
    css.display = 'flex';
    css['justify-content'] = 'center';
    css['align-items'] = 'center';
    css['gap'] = '10px';


    css.color = attributes?.buttonColor ?? '';
    css.background = attributes?.buttonBackground ?? '';
    const buttonBorderUnit = parseArgs(attributes.buttonBorder, {
        unitWidth: 'px',
        unitRadius: 'px',
    });
    const buttonPaddingUnit = parseArgs(attributes?.padding, {
        unit: 'px',
    });

    return {
        ...css,
        color: getTextColorCSS(attributes?.buttonColor),
        background: getTextColorCSS(attributes?.buttonBackground),
        ...getBorderCSS(buttonBorderUnit, device),
        ...getPaddingCSS(buttonPaddingUnit, 'padding', device),
        ...getBoxShadowCSS(attributes?.boxShadow, device),
    };
};

export const getContinueButtonHoverCSS = (attributes, device = '') => {
    const css = {};
    if (attributes?.buttonColorH) {
        css.color = getTextColorCSS(attributes.buttonColorH);
    }
    if (attributes?.buttonBackgroundH) {
        css.background = getTextColorCSS(attributes.buttonBackgroundH);
    }
    const buttonBorderUnit = parseArgs(attributes?.buttonBorder, {
        unitWidth: 'px',
        unitRadius: 'px',
    });
    return {
        ...css,
        ...getBorderHoverCSS(buttonBorderUnit, device),
        ...getBoxShadowHoverCSS(attributes?.boxShadow, device),
    };
};
export const getBadgeCSS = ( attributes, device = '' ) => {
    const css = {};

    return {
        ...css,
        ...getRangeCSS( {
            attributeValue: attributes?.badgeSize,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 30,
            property: 'width',
            unitDefaultValue: 'px',
            device,
        } ),
        ...getRangeCSS( {
            attributeValue: attributes?.badgeSize,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 30,
            property: 'height',
            unitDefaultValue: 'px',
            device,
        } ),
    };
};
export const getBadgeFillColorCSS = ( attributes, device = '' ) => {
    const fillColor = getTextColorCSS( attributes?.badgeFillColor );
    return fillColor ? { fill: fillColor } : {};
};
