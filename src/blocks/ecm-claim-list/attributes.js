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
import { getAttribute as linkAttributes } from '@Controls/link-control/helper';

export const listWidth = getRangeAttributes({
	attributeName: 'listWidth',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 33,
	unitDefaultValue: '%',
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
	user_id: {
		type: 'number',
		default: 0,
	},
	status: {
		type: 'string',
		default: '',
	},
	not_found_text: {
		type: 'string',
		default: __( 'Custom message when no claims exist', 'ablocks' ),
	},
	listStyle: {
		type: 'string',
		default: 'disc',
	},
	listBackground: {
		type: 'string',
		default: '',
	},
	titleColor: {
		type: 'string',
		default: '',
	},
	desColor: {
		type: 'string',
		default: '',
	},
	notFoundColor: {
		type: 'string',
		default: '',
	},
	...listWidth,
	...alignmentAttributes('listAignment', true, {
		value: 'left',
	}),
	...alignmentAttributes('notFoundAlignment', true, {
		value: 'center',
	}),
	...getDimensionsAttributes('listPadding', true),
	...getBorderAttributes('listBorder', true),
	...getBoxShadowAttributes('listBoxShadow'),
	...typographyAttributes('titleTypography', true),
	...typographyAttributes('notFoundTypography', true),
	...textStrokeAttributes('titleTextStroke', true),
	...textShadowAttributes( 'titleTextShadow' ),
	...typographyAttributes('desTypography', true),
	...textStrokeAttributes('desTextStroke', true),
	...textShadowAttributes( 'desTextShadow' ),
	...globalAttributes,
};
export default attributes;
