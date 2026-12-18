import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';

export const bandageHeight = getRangeAttributes({
	attributeName: 'bandageHeight',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 20,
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
	buttonColor: {
		type: 'string',
		default: '',
	},
	buttonColorH: {
		type: 'string',
		default: '',
	},
	buttonBackground: {
		type: 'string',
		default: '',
	},
	buttonBackgroundH: {
		type: 'string',
		default: '',
	},
	badgeFillColor: {
		type: 'string',
		default: '',
	},
	...bandageHeight,
	...alignmentAttributes('buttonAlignment', true, {
		value: 'left',
	}),
	...getDimensionsAttributes('padding', true),
	...getBorderAttributes('buttonBorder', true),
	...getBoxShadowAttributes('boxShadow'),
	...globalAttributes,
};
export default attributes;
