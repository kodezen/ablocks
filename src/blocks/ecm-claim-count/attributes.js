import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';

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
		type: 'number', // ID is usually a number
		default: 0,     // 0 could mean current user
	},
	status: {
		type: 'string',
		default: '',     
	},
	show_label: {
		type: 'boolean',
		default: true,
	},
	show_icon: {
		type: 'boolean',
		default: true,
	},
	label_single: {
		type: 'string',
		default: 'Bookmark',
	},
	label_plural: {
		type: 'string',
		default: 'Bookmarks',
	},
	wrapper_class: {
		type: 'string',
		default: 'claim-count-wrapper',
	},
	upvoteNumberColor: {
		type: 'string',
		default: '',
	},
	...alignmentAttributes('countAlignment', true, {
		value: 'left',
	}),
	...globalAttributes,
};
export default attributes;
