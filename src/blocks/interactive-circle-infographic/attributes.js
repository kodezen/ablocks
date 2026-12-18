import globalAttributes from '@Global/AdvancedSettings/attributes';
import { __ } from '@wordpress/i18n';
import { getAttribute as dimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as typographyAttributes } from '@Controls/typography/helper';
import { getAttribute as alignmentAttributes } from '@Controls/alignment/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';

export const iconSize = getRangeAttributes( {
	attributeName: 'iconSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 20,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const innerCircleSize = getRangeAttributes( {
	attributeName: 'innerCircleSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 250,
	defaultValueTablet: 200,
	defaultValueMobile: 120,
	copyStyle: true,
} );

export const itemButtonSize = getRangeAttributes( {
	attributeName: 'itemButtonSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 150,
	defaultValueTablet: 120,
	defaultValueMobile: 80,
	copyStyle: true,
} );
export const itemPosition = getRangeAttributes( {
	attributeName: 'itemPosition',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 50,
	defaultValueTablet: 30,
	defaultValueMobile: 20,
	copyStyle: true,
} );

export const circleSize = getRangeAttributes( {
	attributeName: 'circleSize',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 450,
	defaultValueTablet: 350,
	defaultValueMobile: 250,
	copyStyle: true,
} );
export const dividerWidth = getRangeAttributes( {
	attributeName: 'dividerWidth',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 100,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const imgWidth = getRangeAttributes( {
	attributeName: 'imgWidth',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 100,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const itemSpacing = getRangeAttributes( {
	attributeName: 'itemSpacing',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 1,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const imgRadius = getRangeAttributes( {
	attributeName: 'imgRadius',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 100,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const imgHeight = getRangeAttributes( {
	attributeName: 'imgHeight',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 100,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );
export const dividerWeight = getRangeAttributes( {
	attributeName: 'dividerWeight',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 5,
	hasUnit: true,
	unitDefaultValue: 'px',
	copyStyle: true,
} );

const attributes = {
	block_id: {
		type: 'string',
		default: '',
	},
	blockVersion: {
		type: 'number',
		default: '',
	},
	showTextInButton: {
		type: 'boolean',
		default: true,
		copyStyle: true,
	},
	showIconInButton: {
		type: 'boolean',
		default: true,
		copyStyle: true,
	},
	selectedItemNumber: {
		type: 'number',
		default: 1,
		copyStyle: true,
	},
	enableSegments: {
		type: 'boolean',
		default: false,
		copyStyle: true,
	},
	animation: {
		type: 'boolean',
		default: false,
		copyStyle: true,
	},
	itemTrigger: {
		type: 'string',
		default: 'click',
		copyStyle: true,
	},
	animationSpeed: {
		type: 'number',
		default: 20,
		copyStyle: true,
	},
	itemTitle: {
		type: 'string',
		default: 'Demo item title',
		copyStyle: true,
	},
	itemText: {
		type: 'string',
		default: 'Demo item text',
		copyStyle: true,
	},
	layoutShowTitle: {
		type: 'boolean',
		default: true,
		copyStyle: true,
	},
	layoutShowText: {
		type: 'boolean',
		default: true,
		copyStyle: true,
	},
	layoutShowImage: {
		type: 'boolean',
		default: false,
		copyStyle: true,
	},
	layoutImagePosition: {
		type: 'string',
		default: 'bottom',
		copyStyle: true,
	},
	layoutImageType: {
		type: 'string',
		default: 'bottom',
		copyStyle: true,
	},
	layoutColor: {
		type: 'string',
		default: '#eddfdf',
		copyStyle: true,
	},
	itemButtonColor: {
		type: 'string',
		default: '#c3b021',
		copyStyle: true,
	},
	itemColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	defaultImg: {
		type: 'string',
		default: '',
	},

	iconColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	itemLists: {
		type: 'array',
		default: [
			{
				id: 0,
				isOpen: false,
				link: {
					linkDestination: '',
					href: '',
					lightbox: '',
					linkTarget: '',
					rel: '',
					noFollow: '',
					keyValue: '',
					linkClass: '',
				},
				iconTitle: __('Title', 'ablocks'),
				iconTitleColor: '',
				iconColor: '',
				buttonBgColor: '',
				title: __('Info Title', 'ablocks'),
				titleColor: '',
				dividerType: '',
				dividerColor: '',
				description: __('Info Description', 'ablocks'),
				descriptionColor: '',
				backgroundImage: '',
				selectedImageSize: 40,
				itemButtonTransition: 10,
			},
		],
	},

	listIconsClasses: {
		type: 'array',
		default: [],
		copyStyle: true,
	},
	listIcons: {
		type: 'array',
		selector: 'svg.ablocks-svg-icon',
		source: 'query',
		query: {
			viewBox: {
				type: 'string',
				source: 'attribute',
				attribute: 'viewBox',
			},
			path: {
				type: 'string',
				selector: 'path',
				source: 'attribute',
				attribute: 'd',
			},
		},
		copyStyle: true,
	},
	iconType: {
		type: 'string',
		default: 'default',
		copyStyle: true,
	},
	iconShape: {
		type: 'string',
		default: 'circle',
		copyStyle: true,
	},
	...iconSize,
	iconBackground: {
		type: 'boolean',
		default: false,
		copyStyle: true,
	},
	iconBackgroundColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	textColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	titleColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	...innerCircleSize,
	...itemButtonSize,
	...itemPosition,
	...circleSize,

	divider: {
		type: 'boolean',
		default: true,
		copyStyle: true,
	},
	dividerPatternUrl: {
		type: 'string',
		default: 'solid',
		copyStyle: true,
	},
	...dividerWidth,
	...dividerWeight,
	...itemSpacing,
	...imgWidth,
	...imgHeight,
	...imgRadius,

	borderColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	...alignmentAttributes( 'alignment', true, {
		value: 'center',
	} ),

	...dimensionsAttributes( 'padding', false ),
	...dimensionsAttributes( 'segMargin', false ),
	...getBorderAttributes( 'border', true ),
	...dimensionsAttributes( 'circlePadding', true ),
	...dimensionsAttributes( 'layoutPadding', true ),
	...getBorderAttributes( 'circleBorder', true ),
	...getBorderAttributes( 'layoutBorder', true ),
	...getBoxShadowAttributes( 'circleBoxShadow' ),
	...getBoxShadowAttributes( 'layoutBoxShadow' ),
	...typographyAttributes( 'itemTypography', true ),
	...typographyAttributes( 'titleTypography', true ),
	...typographyAttributes( 'textTypography', true ),

	...globalAttributes,
};
export default attributes;
