import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';

export const badgeSize = getRangeAttributes({
	attributeName: 'badgeSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 30,
	unitDefaultValue: 'px',
	hasUnit: true,
});

const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	blockVersion: {
		type: 'number',
		default: 2,
	},
	id: {
		type: 'number',
	},
	bookmark_text: {
		type: 'string',
		default: 'Bookmark',
	},
	bookmarked_text: {
		type: 'string',
		default: 'Bookmarked',
	},
	buttonColor: {
		type: 'string',
		default: '#ffffff',
	},
	badgeFillColor: {
		type: 'string',
		default: '',
	},
	buttonColorH: {
		type: 'string',
		default: '',
	},
	buttonBackground: {
		type: 'string',
		default: '#ea580c',
	},
	buttonBackgroundH: {
		type: 'string',
		default: '',
	},
	...badgeSize,
	...alignmentAttributes('listAlignment', true, {
		value: 'flex-start',
	}),
	...typographyAttributes('buttonTypography', true),
	...getDimensionsAttributes('padding', true),
	...getBorderAttributes('buttonBorder', true),
	...getBoxShadowAttributes('boxShadow'),
	...globalAttributes,
};
export default attributes;
