import RenderIcon from '@Controls/icon-upload/render-icon';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import { __ } from '@wordpress/i18n';
export const markerTypeOptions = [
	{
		label: __( 'None', 'ablocks' ),
		value: 'none',
	},
	{
		label: __( 'Icon', 'ablocks' ),
		value: 'icon',
	},
	{
		label: __( 'Number', 'ablocks' ),
		value: 'number',
	},
	{
		label: __( 'Disc', 'ablocks' ),
		value: 'disc',
	},
	{
		label: __( 'Square', 'ablocks' ),
		value: 'square',
	},
	{
		label: __( 'Emoji', 'ablocks' ),
		value: 'emoji',
	},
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
export const borderOptions = [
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
	const { markerType, emoji, iconAttributes, index, listProperties } = props;

	let marker;
	if ( markerType === 'disc' ) {
		marker = (
			<span
				className="ablocks-list__item-marker ablocks-list__item-disc"
				style={ {
					backgroundColor: getTextColorCSS(
						listProperties?.markerColor
					),
				} }
			></span>
		);
	} else if ( markerType === 'square' ) {
		marker = (
			<span
				className="ablocks-list__item-marker ablocks-list__item-square"
				style={ {
					backgroundColor: getTextColorCSS(
						listProperties?.markerColor
					),
				} }
			></span>
		);
	} else if ( markerType === 'number' ) {
		// The one marker that is text rather than a shape, so it carries the
		// marker colour on `color` and sizes itself instead of taking the fixed
		// 10px box `.ablocks-list__item-marker` gives disc and square.
		marker = (
			<span
				className="ablocks-list__item-number"
				style={ {
					color: getTextColorCSS( listProperties?.markerColor ),
				} }
			>
				{ index + 1 }.
			</span>
		);
	} else if ( markerType === 'emoji' ) {
		marker = <span className="emoji">{ emoji }</span>;
	} else if ( markerType === 'icon' ) {
		const iconData = iconAttributes?.[ index ];
		marker = (
			<RenderIcon
				customIconData={ iconData }
				style={ {
					color: listProperties?.iconColor
						? getTextColorCSS( listProperties?.iconColor )
						: '',
					fill: listProperties?.iconColor
						? getTextColorCSS( listProperties?.iconColor )
						: '',
				} }
			/>
		);
	}
	return marker;
};
