import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

export const useFetch = ( itemType ) => {
	return useSelect(
		( select ) =>
			select( 'core' ).getEntityRecords( 'postType', itemType, {
				per_page: -1,
			} ),
		[]
	);
};

export const labelPositionOptions = [
	{
		value: 'left',
		label: __( 'Left', 'ablocks' ),
	},
	{
		value: 'right',
		label: __( 'Right', 'ablocks' ),
	},
];
export const navigatorPositionOptions = [
	{
		value: 'left',
		label: __( 'Left', 'ablocks' ),
	},
	{
		value: 'right',
		label: __( 'Right', 'ablocks' ),
	},
];

export const slideDirectionOptions = [
	{ label: __( 'Left', 'ablocks' ), value: 'ltr' },
	{ label: __( 'Right', 'ablocks' ), value: 'rtl' },
];

// export const tickerTypeOptions = [
// 	{ label: 'Vertical(In Dev)', value: 'vertical' },
// 	{ label: 'Horizontal(In Dev)', value: 'horizontal' },
// 	{ label: 'Marquee', value: 'marquee' },
// 	{ label: 'Typewriter(In Dev)', value: 'typewriter' },
// ];

export const tickerLabelShapeOptions = [
	{ label: __( 'Normal', 'ablocks' ), value: 'normal' },
	{ label: __( 'Small Shape', 'ablocks' ), value: 'small' },
	{ label: __( 'Medium Shape', 'ablocks' ), value: 'medium' },
	{ label: __( 'Large Shape', 'ablocks' ), value: 'large' },
];

export const tickerListStyleOptions = [
	{ label: __( 'None', 'ablocks' ), value: 'none' },
	{ label: __( 'Circle', 'ablocks' ), value: 'circle' },
	{ label: __( 'Box', 'ablocks' ), value: 'box' },
];

export const positionStickyOptions = [
	{ label: __( 'Up', 'ablocks' ), value: 'up' },
	{ label: __( 'Down', 'ablocks' ), value: 'down' },
];

export const getMaxValueForPadding = ( unit ) => {
	if ( unit === 'px' ) {
		return 50;
	} else if ( unit === 'em' ) {
		return 5;
	} else if ( unit === 'rem' ) {
		return 5;
	}
	return 50;
};

export const queryTypeOptions = [
	{ value: 'posts', label: __( 'Posts', 'ablocks' ) },
	{ value: 'pages', label: __( 'Pages', 'ablocks' ) },
	{ value: 'customText', label: __( 'Custom Text', 'ablocks' ) },
];
