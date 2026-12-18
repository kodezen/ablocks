import { getCSS as getBorderCSS } from '@Controls/border/helper';
import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getBoxShadowCSS } from '@Controls/box-shadow/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';

export const getCountinueButtonWrapperCSS = ( attributes, device = '' ) => {
    const { countAlignment = {} } = attributes;
    const alignmentCss = {};
    alignmentCss.display = 'flex';

    if ( countAlignment?.[ `value${ device }` ] ) {
        alignmentCss[ 'justify-content' ] = countAlignment[ `value${ device }` ];
    }

    return alignmentCss;
};

export const getContinueButtonCSS = ( attributes, device = '' ) => {
    const css = {};

    css.color = attributes?.numberColor ?? '';
    css.background = attributes?.countBackground ?? '';
    // css.width = `${attributes?.buttonWidth}%`;
    const buttonBorderUnit = parseArgs( attributes.buttonBorder, {
        unitWidth: 'px',
        unitRadius: 'px',
    } );
    const buttonPaddingUnit = parseArgs( attributes?.padding, {
        unit: 'px',
    } );

    return {
        ...css,
        color: getTextColorCSS( attributes?.numberColor ),
        background: getTextColorCSS( attributes?.countBackground ),
        ...getBorderCSS( buttonBorderUnit, device ),
        ...getPaddingCSS( buttonPaddingUnit, 'padding', device ),
        ...getBoxShadowCSS( attributes?.boxShadow, device ),
        ...getRangeCSS( {
            attributeValue: attributes?.bandageHeight,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 20,
            property: 'height',
            unitDefaultValue: 'px',
            device,
        } ),
        ...getRangeCSS( {
            attributeValue: attributes?.bandageHeight,
            attributeObjectKey: 'value',
            isResponsive: true,
            hasUnit: true,
            defaultValue: 20,
            property: 'width',
            unitDefaultValue: 'px',
            device,
        } ),
    };
};
