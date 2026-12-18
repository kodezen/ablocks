import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';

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
	text: {
		type: 'string',
		default: 'Upvote'
	},
	buttonColor: {
		type: 'string',
		default: '#ffffff',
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
	badgeFillColor: {
		type: 'string',
		default: '',
	},
	...badgeSize,
	...alignmentAttributes('buttonAlignment', true, {
		value: 'flex-start',
	}),
	...getDimensionsAttributes('padding', true),
	...getBorderAttributes('buttonBorder', true),
	...getBoxShadowAttributes('boxShadow'),
	...globalAttributes,
};
export default attributes;
