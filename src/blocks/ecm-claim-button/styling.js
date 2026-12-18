import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getBorderCSS, getHoverCSS as getBorderHoverCSS } from '@Controls/border/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getBoxShadowCSS, getHoverCSS as getBoxShadowHoverCSS } from '@Controls/box-shadow/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import attributes from './attributes';

export const getCountinueButtonWrapperCSS = (attributes, device = '') => {
    const { listAlignment } = attributes;
    const alignmentCss = { display: 'flex', 'align-items': 'flex-start' };

    if (listAlignment?.[`value${device}`]) {
        alignmentCss['justify-content'] = listAlignment[`value${device}`];
    }

    return alignmentCss;
};

export const getContinueButtonCSS = (attributes, device = '') => {
    const css = {};

    css.color = attributes?.buttonColor ?? '';
    css.background = attributes?.buttonBackground ?? '';
    // css.width = `${attributes?.buttonWidth}%`;

    const productTitleTypography = parseArgs(attributes?.buttonTypography, {
        weight: '400',
    });
    const productTitleTypographyGlobal = attributes.buttonTypographyGlobal
        ? attributes.buttonTypographyGlobal
        : '';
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
        ...getTypographyCSS(
            productTitleTypography,
            device,
            productTitleTypographyGlobal
        ),
        ...getPaddingCSS(buttonPaddingUnit, 'padding', device),
        ...getBoxShadowCSS(attributes?.boxShadow, device),
    };
};

const getBadgeCSS = (fillColor, sizeAttr, device, transparentBg = false) => ({
    fill: getTextColorCSS(fillColor),
    ...(transparentBg ? { background: 'transparent' } : {}),
    ...getRangeCSS({
        attributeValue: sizeAttr,
        attribute_object_key: 'value',
        isResponsive: true,
        hasUnit: true,
        defaultValue: 20,
        unitDefaultValue: 'px',
        property: 'height',
        device
    }),
    ...getRangeCSS({
        attributeValue: sizeAttr,
        attribute_object_key: 'value',
        isResponsive: true,
        hasUnit: true,
        defaultValue: 20,
        unitDefaultValue: 'px',
        property: 'width',
        device
    }),
});

export const getPendingBadgeCSS = (attributes, device = '') =>
    getBadgeCSS(
        attributes?.pendingBadgeFillColor,
        attributes?.pendingBadgeSize,
        device
    );

export const getListAlignmentCSS = (attributes, device = '') => {
    const { listAlignment } = attributes;
    const css = { display: 'flex', 'align-items': 'center' };
    if (listAlignment[`value${device}`]) {
        css['justify-content'] = listAlignment[`value${device}`];
    }
    return css;
};

export const getConfirmationBandageCSS = (attributes, device = '') =>
    getBadgeCSS(
        attributes?.confirmationBandageFillColor,
        attributes?.confirmationBandageSize,
        device,
        true
    );

