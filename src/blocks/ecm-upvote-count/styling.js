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
        alignmentCss[ 'align-items' ] = countAlignment[ `value${ device }` ];
    }
    if ( countAlignment?.[ `value${ device }` ] ) {
        alignmentCss[ 'justify-content' ] = countAlignment[ `value${ device }` ];
    }

    return alignmentCss;
};

export const getContinueButtonCSS = ( attributes, device = '' ) => {
    const css = {};

    css.color = attributes?.upvoteNumberColor ?? '';

    return {
        ...css,
        color: getTextColorCSS( attributes?.upvoteNumberColor ),
    };
};
