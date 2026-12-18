import { __ } from '@wordpress/i18n';

export const sliderOrientationOptions = [
	{ label: __( 'Horizontal', 'ablocks' ), value: 'horizontal' },
	{ label: __( 'Vertical', 'ablocks' ), value: 'vertical' },
];

export const labelHorizontalPositionOptions = [
	{ label: __( 'Middle', 'ablocks' ), value: 45 },
	{ label: __( 'Top', 'ablocks' ), value: 10 },
	{ label: __( 'Bottom', 'ablocks' ), value: 90 },
];

export const labelVerticalPositionOptions = [
	{ label: __( 'Center', 'ablocks' ), value: 45 },
	{ label: __( 'Left', 'ablocks' ), value: 5 },
	{ label: __( 'Right', 'ablocks' ), value: 95 },
];
