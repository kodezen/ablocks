import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getBorderCSS, getHoverCSS as getBorderHoverCSS } from '@Controls/border/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getBoxShadowCSS, getHoverCSS as getBoxShadowHoverCSS } from '@Controls/box-shadow/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import { getCSS as getTextShadowCSS } from '@Controls/textShadow/helper';
import { getCSS as getTextStrokeCSS } from '@Controls/textStroke/helper';

export const getListCSS = (attributes, device = '') => {
    const css = {};
    css.background = attributes?.listBackground ?? '';

    const listBorderUnit = parseArgs(attributes.listBorder, {
        unitWidth: 'px',
        unitRadius: 'px',
    });
    const listPaddingUnit = parseArgs(attributes?.listPadding, {
        unit: 'px',
    });

    return {
        ...css,
        ...getRangeCSS({
            attributeValue: attributes?.listWidth,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 33,
            property: 'width',
            unitDefaultValue: '%',
            device,
        }),
        background: getTextColorCSS(attributes?.listBackground),
        ...getBorderCSS(listBorderUnit, device),
        ...getPaddingCSS(listPaddingUnit, 'padding', device),
        ...getBoxShadowCSS(attributes?.listBoxShadow, device),
    };
};
export const getListAlignmentCSS = (attributes, device = '') => {
    const { listAlignment } = attributes;
    const alignmentCss = {};
    alignmentCss['display'] = 'flex';

    if (listAlignment[`value${device}`]) {
        alignmentCss['justify-content'] =
            listAlignment[`value${device}`];
    }
    // const css = {};
    //     css.background = attributes?.listBackground ?? '';
    return {
        ...alignmentCss,
        // ...css

    }
};
export const getListTitleCSS = (attributes, device = '') => {
    const css = {};
    css.color = attributes?.titleColor ?? '';
    const typographyValue = parseArgs(attributes.titleTypography, {
        weight: '400',
    });
    const typographyValueGlobal = attributes.typographyGlobal
        ? attributes.typographyGlobal
        : '';
    const stockUnitValue = parseArgs(attributes.titleTextStroke, {
        strokeWidthUnit: 'px',
    });
    // const css = {};
    //     css.background = attributes?.listBackground ?? '';
    return {
        ...css,
        color: getTextColorCSS(attributes?.titleColor),
        ...getTypographyCSS(typographyValue, device, typographyValueGlobal),
        ...getTextStrokeCSS(stockUnitValue, device),
        ...getTextShadowCSS(attributes?.titleTextShadow),

    }
};
export const getListDescriptionCSS = (attributes, device = '') => {
    const css = {};
    css.color = attributes?.desColor ?? '';
    const typographyValue = parseArgs(attributes.desTypography, {
        weight: '400',
    });
    const typographyValueGlobal = attributes.typographyGlobal
        ? attributes.typographyGlobal
        : '';
    const stockUnitValue = parseArgs(attributes.desTextStroke, {
        strokeWidthUnit: 'px',
    });
    // const css = {};
    //     css.background = attributes?.listBackground ?? '';
    return {
        ...css,
        color: getTextColorCSS(attributes?.desColor),
        ...getTypographyCSS(typographyValue, device, typographyValueGlobal),
        ...getTextStrokeCSS(stockUnitValue, device),
        ...getTextShadowCSS(attributes?.desTextShadow),

    }
};
export const getListItemHoverCSS = (attributes, device = '') => {
    const listBorderUnit = parseArgs(attributes.listBorder, {
        unitWidth: 'px',
        unitRadius: 'px',
    });
    return {
        ...getBorderHoverCSS(listBorderUnit, device),
        ...getBoxShadowHoverCSS(attributes?.listBoxShadow, device),
    };
};
export const getListStyle = (attributes, device = '') => {
    const css = {};
    css['list-style'] = attributes?.listStyle ?? 'disc';

    return {
        ...css,
    }
};
export const getNotFoundTextStyle = (attributes, device = '') => {
    const { notFoundAlignment } = attributes;
    const css = {};
    css.color = attributes?.notFoundColor ?? '';
    const typographyValue = parseArgs(attributes.notFoundTypography, {
        weight: '400',
    });
    const typographyValueGlobal = attributes.typographyGlobal
        ? attributes.typographyGlobal
        : '';
    if (notFoundAlignment[`value${device}`]) {
        css['text-align'] =
            notFoundAlignment[`value${device}`];
    }

    return {
        ...css,
        color: getTextColorCSS(attributes?.notFoundColor),
        ...getTypographyCSS(typographyValue, device, typographyValueGlobal),
    }
};
