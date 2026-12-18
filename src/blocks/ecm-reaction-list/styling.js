import { getCSS as getAlignmentCSS } from '@Controls/alignment/helper';
import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getTextShadowCSS } from '@Controls/textShadow/helper';
import { getCSS as getTextStrokeCSS } from '@Controls/textStroke/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';

import { parseArgs } from '@Utils/helper';
export const getWrapperCSS = ( attributes, device = '' ) => {
	return {
		...getAlignmentCSS(
			attributes?.reactionAlignment,
			'align-items',
			device
		),
	};
};
export const getTitleTextCSS = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.reacTitleTypography, {
		weight: '400',
	} );

	return {
		color: getTextColorCSS( attributes?.reacTitleColor ),
		...getTypographyCSS( typographyValue, device ),
	};
};
export const getListStyleCSS = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.reacTitleTypography, {
		weight: '400',
	} );
	const reactionUlStyle = attributes.reactionUlStyle
		? attributes.reactionUlStyle
		: 'disc';
	
	const css = {};
	css[ 'flex-direction' ] = 'column';
	css['display']  = 'flex';

	return {

		color: getTextColorCSS( attributes?.reacTitleColor ),
		...getTypographyCSS( typographyValue, device ),
		'list-style-type': reactionUlStyle,
		...getAlignmentCSS(
			attributes?.reactionAlignment,
			'text-align',
			device
		),
	};
};
export const getListTextCSS = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.reacListTypography, {
		weight: '400',
	} );

	return {
		color: getTextColorCSS( attributes?.reacListColor ),
		...getTypographyCSS( typographyValue, device ),
	};
};
export const nobookmarksTextCSS = ( attributes, device = '' ) => {
	const typographyValue = parseArgs( attributes.nobookmarksTypography, {
		weight: '400',
	} );

	return {
		color: getTextColorCSS( attributes?.nobookmarksColor ),
		flexDirection : 'column',
		...getTypographyCSS( typographyValue, device ),
		...getAlignmentCSS(
			attributes?.reactionAlignment,
			'align-items',
			device
		),		
	};
};