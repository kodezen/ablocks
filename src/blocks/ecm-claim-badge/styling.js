import {
    getCSS as getBorderCSS,
    getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import {
    getCSS as getBoxShadowCSS,
    getHoverCSS as getBoxShadowHoverCSS,
} from '@Controls/box-shadow/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';

export const getCountinueButtonWrapperCSS = (attributes, device = '') => {
    const { buttonAlignment } = attributes;
    const alignmentCss = {};
    const css = {};
    css.display = 'flex';

    css['align-items'] = 'center';
    if (buttonAlignment[`value${device}`]) {
        alignmentCss['justify-content'] = buttonAlignment[`value${device}`];
    }

    return {
        ...css,
        ...alignmentCss,
        ...getRangeCSS({
            attributeValue: attributes?.textGap,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 20,
            property: 'gap',
            unitDefaultValue: 'px',
            device,
        }),
    };
};

export const getContinueButtonCSS = (attributes, device = '') => {
    const css = {};

    css.color = attributes?.buttonColor ?? '';
    css.background = attributes?.buttonBackground ?? '';
    // css.width = `${attributes?.buttonWidth}%`;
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
        ...getRangeCSS({
            attributeValue: attributes?.bandageHeight,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 20,
            property: 'height',
            unitDefaultValue: 'px',
            device,
        }),
        ...getRangeCSS({
            attributeValue: attributes?.bandageHeight,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 20,
            property: 'width',
            unitDefaultValue: 'px',
            device,
        }),
    };
};
export const getContinueButtonHoverCSS = (attributes, device = '') => {
    const buttonBorderUnit = parseArgs(attributes.buttonBorder, {
        unitWidthH: 'px',
        unitRadiusH: 'px',
    });

    return {
        color: getTextColorCSS(attributes?.buttonColorH),
        background: getTextColorCSS(attributes?.buttonBackgroundH),
        ...getBorderHoverCSS(buttonBorderUnit, device),
        ...getBoxShadowHoverCSS(attributes?.boxShadow, device),
    };
};

export const getContinueButtonWithTextCSS = (attributes, device = '') => {
    const css = {};
    const textTypography = parseArgs(attributes?.textTypography, {
        weight: '400',
    });
    const textTypographyGlobal = attributes.textTypographyGlobal
        ? attributes.textTypographyGlobal
        : '';
    css.color = attributes?.textColor ?? '';

    return {
        ...css,
        color: getTextColorCSS(attributes?.textColor),
        ...getTypographyCSS(
            textTypography,
            device,
            textTypographyGlobal
        ),
    };
};
export const getBadgeFillColorCSS = (attributes, device = '') => {
    const fillColor = getTextColorCSS(attributes?.badgeFillColor);
    return fillColor ? { fill: fillColor } : {};
};
