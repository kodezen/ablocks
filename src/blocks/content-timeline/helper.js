import { __ } from '@wordpress/i18n';

export const contentPositionOptions = [
	{
		label: __( 'Left', 'ablocks' ),
		value: 'left',
		icon: <span className="ablocks-icon ablocks-icon--align-left" />,
	},
	{
		label: __( 'Center', 'ablocks' ),
		value: 'center',
		icon: <span className="ablocks-icon ablocks-icon--align-center" />,
	},
	{
		label: __( 'Right', 'ablocks' ),
		value: 'right',
		icon: <span className="ablocks-icon ablocks-icon--align-right" />,
	},
	{
		label: __( 'Top', 'ablocks' ),
		value: 'top',
		icon: <span className="ablocks-icon ablocks-icon--align-top" />,
	},
	{
		label: __( 'Bottom', 'ablocks' ),
		value: 'bottom',
		icon: <span className="ablocks-icon ablocks-icon--align-bottom" />,
	},
];

export const dateAlignmentOptions = [
	{
		label: __( 'Left', 'ablocks' ),
		value: 'left',
		icon: <span className="ablocks-icon ablocks-icon--align-start" />,
	},
	{
		label: __( 'Center', 'ablocks' ),
		value: 'center',
		icon: <span className="ablocks-icon ablocks-icon--align-center-two" />,
	},
	{
		label: __( 'Right', 'ablocks' ),
		value: 'right',
		icon: <span className="ablocks-icon ablocks-icon--align-end" />,
	},
];
