import { __ } from '@wordpress/i18n';

export const alignmentOptions = [
	{
		label: __( 'left', 'ablocks' ),
		value: 'left',
		icon: 'left',
	},
	{
		label: __( 'center', 'ablocks' ),
		value: 'center',
		icon: 'center',
	},
	{
		label: __( 'right', 'ablocks' ),
		value: 'right',
		icon: 'right',
	},
];

export const layoutOptions = [
	{
		value: 'bar',
		label: __( 'Bar', 'ablocks' ),
	},
	{
		value: 'circle',
		label: __( 'Circle', 'ablocks' ),
	},
];

export const directionOptions = [
	{
		value: 'left',
		label: __( 'Left', 'ablocks' ),
	},
	{
		value: 'right',
		label: __( 'Right', 'ablocks' ),
	},
];

export const progressRelativeOptions = [
	{
		value: 'entire_page',
		label: __( 'Entire Page', 'ablocks' ),
	},
	{
		value: 'selector',
		label: __( 'Selector', 'ablocks' ),
	},
];
