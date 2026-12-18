import globalAttributes from '@Global/AdvancedSettings/attributes';

const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	steps: {
		type: 'array',
		default: [
			{
				id: 1,
				value: 'Step One',
			},
		],
	},
	submitButtonText: {
		type: 'string',
		default: 'Submit',
	},
	submitButtonSize: {
		type: 'string',
		default: 'default',
	},
	...globalAttributes,
};
export default attributes;
