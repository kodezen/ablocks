import { __ } from '@wordpress/i18n';
import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';
import { getAttribute as textStrokeAttributes } from '@Controls/textStroke/helper';
import { getAttribute as textShadowAttributes } from '@Controls/textShadow/helper';

const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	blockVersion: {
		type: 'number',
		default: 2,
	},
	user_id: {
		type: 'number',
		default: 0,
	},
	reacTitleColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	reacListColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	nobookmarksColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	reactionUlStyle: {
		type: 'string',
		default: '',
	},
	not_found_text: {
		type: 'string',
		default: __( 'Custom message when no bookmarks exist', 'ablocks' ),
	},
		...alignmentAttributes( 'reactionAlignment', true, {
			value: 'left',
		} ),
	...typographyAttributes( 'reacTitleTypography', true ),
	...typographyAttributes( 'reacListTypography', true ),
	...typographyAttributes( 'nobookmarksTypography', true ),
	...textShadowAttributes( 'textShadow' ),
	...textStrokeAttributes( 'textStroke', true ),
	...globalAttributes,
};
export default attributes;
