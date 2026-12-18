import { __ } from '@wordpress/i18n';
export const justifyOptions = [
	{
		label: __( 'Flex Start', 'ablocks' ),
		value: 'flex-start',
		icon: <span className="ablocks-icon ablocks-icon--justify-start" />,
	},
	{
		label: __( 'Center', 'ablocks' ),
		value: 'center',
		icon: <span className="ablocks-icon ablocks-icon--justify-Center" />,
	},
	{
		label: __( 'Flex End', 'ablocks' ),
		value: 'flex-end',
		icon: <span className="ablocks-icon ablocks-icon--justify-end" />,
	},
	{
		label: __( 'Space Between', 'ablocks' ),
		value: 'space-between',
		icon: (
			<span className="ablocks-icon ablocks-icon--justify-spacebetween" />
		),
	},
	{
		label: __( 'Space Around', 'ablocks' ),
		value: 'space-around',
		icon: (
			<span className="ablocks-icon ablocks-icon--justify-spacearound" />
		),
	},
	{
		label: __( 'Space Evenly', 'ablocks' ),
		value: 'space-evenly',
		icon: (
			<span className="ablocks-icon ablocks-icon--justify-spaceevenly" />
		),
		tooltipPosition: 'top-left',
	},
];