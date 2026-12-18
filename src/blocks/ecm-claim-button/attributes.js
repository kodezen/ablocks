import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';



export const pendingBadgeSize = getRangeAttributes({
	attributeName: 'pendingBadgeSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 20,
	unitDefaultValue: 'px',
	hasUnit: true,
});

export const confirmationBandageSize = getRangeAttributes({
	attributeName: 'confirmationBandageSize',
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
	post_id: {
		type: 'number',
	},
	text: {
		type: 'string',
		default: '',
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
	pendingBadgeFillColor: {
		type: 'string',
		default: '',
	},
	confirmationBandageFillColor: {
		type: 'string',
		default: '',
	},
	...pendingBadgeSize,
	...confirmationBandageSize,
	...alignmentAttributes('listAlignment', true, {
		value: 'left',
	}),
	...typographyAttributes('buttonTypography', true),
	...getDimensionsAttributes('padding', true),
	...getBorderAttributes('buttonBorder', true),
	...getBoxShadowAttributes('boxShadow'),
	...globalAttributes,
};
export default attributes;
