export const CONTAINER_BLOCK = 'ablocks/container';

// Blocks a form is made of. A form, a step of a multi-step form and a Container
// inside either of them accept the same ones.
export const FORM_ALLOWED_BLOCKS = [
	CONTAINER_BLOCK,
	'ablocks/form-input',
	'ablocks/form-password',
	'ablocks/form-email',
	'ablocks/form-textarea',
	'ablocks/form-checkbox',
	'ablocks/form-select',
	'ablocks/form-radio',
	'ablocks/heading',
	'ablocks/paragraph',
	'ablocks/icon',
	'ablocks/image',
	'ablocks/divider',
	'ablocks/form-hidden',
	'ablocks/form-rating',
	'ablocks/form-datepicker',
	'ablocks/form-upload',
	'ablocks/form-timepicker',
	'ablocks/form-repeater',
	'ablocks/form-repeater-summary',
];
