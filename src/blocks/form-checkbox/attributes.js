import globalAttributes from '@Global/AdvancedSettings/attributes';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { __ } from '@wordpress/i18n';

export const inputWidth = getRangeAttributes( {
	attributeName: 'inputWidth',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 100,
	hasUnit: true,
	unitDefaultValue: '%',
	copyStyle: true,
} );
const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},

	label: {
		type: 'string',
		default: __( 'Checkbox', 'ablocks' ),
	},
	...inputWidth,
	errorMsg: {
		type: 'string',
		default: __( 'This field is required', 'ablocks' ),
	},
	helperText: {
		type: 'string',
		default: '',
	},
	inputType: {
		type: 'string',
		default: '',
	},
	name: {
		type: 'string',
		default: '',
	},
	isRequired: {
		type: 'boolean',
		default: false,
	},
	isChecked: {
		type: 'boolean',
		default: false,
	},
	placeholder: {
		type: 'string',
		default: __( 'Enter your message', 'ablocks' ),
	},
	...globalAttributes,
};
export default attributes;
