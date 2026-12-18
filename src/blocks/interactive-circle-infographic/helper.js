import RenderIcon from '@Controls/icon-upload/render-icon';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import { __ } from '@wordpress/i18n';

export const ImageSizeOptions = [
	{ label: __( 'Full', 'ablocks' ), value: 'full' },
	{ label: __( 'Large', 'ablocks' ), value: 'large' },
	{ label: __( 'Medium', 'ablocks' ), value: 'medium' },
	{ label: __( 'Thumbnail', 'ablocks' ), value: 'thumbnail' },
];

export const stackOptions = [
	{
		label: __( 'vertical', 'ablocks' ),
		value: 'vertical',
		icon: 'align-left',
	},
	{
		label: __( 'horizontal', 'ablocks' ),
		value: 'horizontal',
		icon: 'align-top',
	},
];
export const dividerOptions = [
	{
		label: __( 'Solid', 'ablocks' ),
		value: 'solid',
	},
	{
		label: __( 'Double', 'ablocks' ),
		value: 'double',
	},
	{
		label: __( 'Dotted', 'ablocks' ),
		value: 'dotted',
	},
	{
		label: __( 'Dashed', 'ablocks' ),
		value: 'dashed',
	},
];

export const horizontalOptions = [
	{
		label: __( 'Start', 'ablocks' ),
		value: 'flex-start',
	},
	{
		label: __( 'End', 'ablocks' ),
		value: 'flex-end',
	},
	{
		label: __( 'Center', 'ablocks' ),
		value: 'center',
	},
	{
		label: __( 'Between', 'ablocks' ),
		value: 'space-between',
	},
	{
		label: __( 'Around', 'ablocks' ),
		value: 'space-around',
	},
];

export const iconTypeOption = [
	{ value: 'default', label: __( 'Default', 'ablocks' ) },
	{ value: 'stacked', label: __( 'Stacked', 'ablocks' ) },
	{ value: 'framed', label: __( 'Framed', 'ablocks' ) },
];

export const iconShapeOption = [
	{
		label: __( 'Circle', 'ablocks' ),
		value: 'circle',
	},
	{
		label: __( 'Square', 'ablocks' ),
		value: 'square',
	},
];

export const RenderMarker = ( props ) => {
	const { iconAttributes, index, listProperties, inlineColor } = props;
	let itemData;
	{
		const iconData = iconAttributes?.[ index ];
		itemData = (
			<RenderIcon
				customIconData={ iconData }
				style={ {
					color: inlineColor
						? inlineColor
						: listProperties?.iconColor
						? getTextColorCSS( listProperties?.iconColor )
						: '',
					fill: listProperties?.iconColor
						? getTextColorCSS( listProperties?.iconColor )
						: '',
				} }
			/>
		);
	}
	return itemData;
};
