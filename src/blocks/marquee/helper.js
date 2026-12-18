import { __ } from '@wordpress/i18n';

export const marqueeDirectionOptions = [
	{ label: __( 'Left', 'ablocks' ), value: 'normal' },
	{ label: __( 'Right', 'ablocks' ), value: 'reverse' },
	{ label: __( 'Up', 'ablocks' ), value: 'up' },
	{ label: __( 'Down', 'ablocks' ), value: 'down' },
];

export const isVerticalDirection = ( direction ) =>
	direction === 'up' || direction === 'down';
