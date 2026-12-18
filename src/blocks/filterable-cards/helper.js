import { __ } from '@wordpress/i18n';
export const columnOptions = [
	{ label: __( '1 Columns', 'ablocks' ), value: 1 },
	{ label: __( '2 Columns', 'ablocks' ), value: 2 },
	{ label: __( '3 Columns', 'ablocks' ), value: 3 },
	{ label: __( '4 Columns', 'ablocks' ), value: 4 },
	{ label: __( '5 Columns', 'ablocks' ), value: 5 },
	{ label: __( '6 Columns', 'ablocks' ), value: 6 },
	{ label: __( '7 Columns', 'ablocks' ), value: 7 },
	{ label: __( '8 Columns', 'ablocks' ), value: 8 },
	{ label: __( '9 Columns', 'ablocks' ), value: 9 },
	{ label: __( '10 Columns', 'ablocks' ), value: 10 },
];
export const animationOptions = [
	{ label: __( 'Fade In', 'ablocks' ), value: 'fade-in' },
	{ label: __( 'Slide Up', 'ablocks' ), value: 'slide-up' },
	{ label: __( 'Zoom In', 'ablocks' ), value: 'zoom-in' },
	{ label: __( 'Rotate', 'ablocks' ), value: 'rotate' },
	{ label: __( 'Slide-in from Left', 'ablocks' ), value: 'slide-in-left' },
	{ label: __( 'Slide-in from Right', 'ablocks' ), value: 'slide-in-right' },
];
export const numberMenuAlignment = [
	{
		label: __( 'Flex Start', 'ablocks' ),
		value: 'flex-start',
		icon: 'left',
	},
	{
		label: __( 'Center', 'ablocks' ),
		value: 'center',
		icon: 'center',
	},
	{
		label: __( 'Flex End', 'ablocks' ),
		value: 'flex-end',
		icon: 'right',
	},
	{
		label: __( 'Space Between', 'ablocks' ),
		value: 'space-between',
		icon: 'justify',
	},
];
export const searchDownIcon = (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="20"
		height="20"
		viewBox="0 0 20 20"
		fill="none"
	>
		<g clipPath="url(#clip0_9663_5064)">
			<path
				d="M16.25 7.5L10 13.75L3.75 7.5"
				stroke="#13191B"
				strokeWidth="1.25"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</g>
		<defs>
			<clipPath id="clip0_9663_5064">
				<rect width="20" height="20" fill="white" />
			</clipPath>
		</defs>
	</svg>
);
