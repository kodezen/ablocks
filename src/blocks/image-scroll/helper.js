import { __ } from '@wordpress/i18n';

export const imageSizes = [
	{ label: __( 'Thumbnail', 'ablocks' ), value: 'thumbnail' },
	{ label: __( 'Medium', 'ablocks' ), value: 'medium' },
	{ label: __( 'Large', 'ablocks' ), value: 'large' },
	{ label: __( 'Full', 'ablocks' ), value: 'full' },
	{ label: __( 'Custom', 'ablocks' ), value: 'custom' },
];

export const imageLinkOptions = [
	{ label: __( 'None', 'ablocks' ), value: 'none' },
	{ label: __( 'Media File', 'ablocks' ), value: 'mediaFile' },
	{ label: __( 'Custom URL', 'ablocks' ), value: 'custom' },
];

export const imageObjectFit = [
	{ label: __( 'Default', 'ablocks' ), value: 'default' },
	{ label: __( 'Fill', 'ablocks' ), value: 'fill' },
	{ label: __( 'Cover', 'ablocks' ), value: 'cover' },
	{ label: __( 'Contain', 'ablocks' ), value: 'contain' },
];
export const imageScrolls = [
	{
		label: __( 'Mouse Scroll', 'ablocks' ),
		value: 'mouse-scroll',
	},
	{
		label: __( 'Top to Bottom', 'ablocks' ),
		value: 'top-to-bottom',
	},
	{
		label: __( 'Bottom to Top', 'ablocks' ),
		value: 'bottom-to-top',
	},
	{
		label: __( 'Horizontal Scroll', 'ablocks' ),
		value: 'horizontal-scroll',
	},
	{
		label: __( 'Left To Right', 'ablocks' ),
		value: 'left-to-right',
	},
	{
		label: __( 'Right To Left', 'ablocks' ),
		value: 'right-to-left',
	},
];

export const onImageHoverOptions = [
	{ label: __( 'Static', 'ablocks' ), value: 'static' },
	{ label: __( 'Zoom in', 'ablocks' ), value: 'zoomin' },
	{ label: __( 'Slide', 'ablocks' ), value: 'slide' },
	{ label: __( 'Gray scale', 'ablocks' ), value: 'grayscale' },
	{ label: __( 'Blur', 'ablocks' ), value: 'blur' },
];

export const aspectRatioOptions = [
	{ label: __( 'Custom', 'ablocks' ), value: undefined },
	{ label: __( 'Original', 'ablocks' ), value: 'original' },
	{ label: __( 'Square - 1:1', 'ablocks' ), value: '1/1' },
	{ label: __( 'Standard - 4:3', 'ablocks' ), value: '4/3' },
	{ label: __( 'Portrait - 3:4', 'ablocks' ), value: '3/4' },
	{ label: __( 'Classic - 3:2', 'ablocks' ), value: '3/2' },
	{ label: __( 'Classic Portrait - 2:3', 'ablocks' ), value: '2/3' },
	{ label: __( 'Wide - 16:9', 'ablocks' ), value: '16/9' },
	{ label: __( 'Tall - 9:16', 'ablocks' ), value: '9/16' },
];

export const imageAlignmentOptions = [
	{
		label: 'editor-alignleft',
		value: 'left',
		icon: 'left',
	},
	{
		label: 'editor-aligncenter',
		value: 'center',
		icon: 'center',
	},
	{
		label: 'editor-alignright',
		value: 'right',
		icon: 'right',
	},
];
