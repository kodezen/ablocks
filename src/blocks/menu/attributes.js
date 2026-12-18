import { getAttribute as getDimensionsAttributes } from '@Controls/dimensions/helper';
import { getAttribute as getTypographyAttributes } from '@Controls/typography/helper';
import { getAttribute as getBorderAttributes } from '@Controls/border/helper';
import { getAttribute as getBoxShadowAttributes } from '@Controls/box-shadow/helper';
import { getAttribute as getRangeAttributes } from '@Controls/range/helper';
import globalAttributes from '@Global/AdvancedSettings/attributes';
export const hamburgerWidth = getRangeAttributes( {
	attributeName: 'hamburgerWidth',
	isResponsive: false,
	defaultValue: 30,
	copyStyle: true,
	hasUnit: true,
	unitDefaultValue: 'px',
} );
export const hamburgerHeight = getRangeAttributes( {
	attributeName: 'hamburgerHeight',
	isResponsive: false,
	defaultValue: 3,
	unitDefaultValue: 'px',
	hasUnit: true,
} );
export const subMenuWidth = getRangeAttributes( {
	attributeName: 'subMenuWidth',
	attributeObjectKey: 'value',
	isResponsive: true,
	defaultValue: 250,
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
	// flex direction start
	alignment: {
		type: 'object',
		default: {
			value: 'left',
			valueTablet: '',
			valueMobile: '',
		},
		copyStyle: true,
	},
	...getDimensionsAttributes( 'padding', true ),
	...getBoxShadowAttributes( 'boxShadow', true ),
	//menu item attribute
	menuItemTextColor: {
		type: 'string',
		default: '#000000',
		copyStyle: true,
	},
	menuItemTextColorH: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	menuItemBackground: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	menuItemBackgroundH: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	menuItemTransition: {
		type: 'number',
		default: 0,
		copyStyle: true,
	},
	menuItemDisplay: {
		type: 'string',
		default: 'inline',
	},
	sideBarMenuDevice: {
		type: 'string',
		default: 'mobile',
	},
	// Extends the hamburger menu into the 768px-1024px tablet range when
	// enabled; the existing desktop menu still starts at 1025px. Off by
	// default so existing menus keep their current mobile-only hamburger.
	enableTabletHamburger: {
		type: 'boolean',
		default: false,
	},
	// How the desktop sub-menu / mega-menu opens: 'hover' (default, unchanged
	// behaviour) or 'click'. Mobile behaviour is not affected by this.
	subMenuTrigger: {
		type: 'string',
		default: 'hover',
	},
	// Where the detached mobile/tablet hamburger panel is anchored:
	// 'below-header' (default) anchors to the block's parent row so the panel
	// doesn't overlap taller siblings (e.g. a logo); 'overlay-header' restores
	// the old compact placement anchored to the trigger button itself.
	mobileMenuPosition: {
		type: 'string',
		default: 'below-header',
	},
	...hamburgerWidth,
	...hamburgerHeight,
	hamburgerAlignment: {
		type: 'string',
		default: 'left',
		copyStyle: true,
	},
	hamburgerColor: {
		type: 'string',
		default: 'black',
		copyStyle: true,
	},
	hamburgerBackground: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	menuResponsiveBackground: {
		type: 'string',
		copyStyle: true,
	},
	menuResponsiveTextColor: {
		type: 'string',
		copyStyle: true,
	},
	subMenuResponsiveColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	subMenuResponsiveBg: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	subMenuItemTextColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	subMenuItemBackground: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	subMenuItemTextColorH: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	subMenuItemBackgroundH: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	subMenuItemTransition: {
		type: 'number',
		default: 0,
		copyStyle: true,
	},
	//menu active style
	menuActveColor: {
		type: 'string',
		default: '',
		copyStyle: true,
	},
	menuActveColorBg: {
		type: 'string',
		default: '',
		copyStyle: true,
	},

	...getDimensionsAttributes( 'hamburgerPadding', true ),
	...getTypographyAttributes( 'menuItemTypography', true ),
	...getDimensionsAttributes( 'menuItemPadding', true ),
	...getDimensionsAttributes( 'menuItemMargin', true ),
	...getBorderAttributes( 'menuItemBorder', true ),
	...getBorderAttributes( 'hamburgerBorder', true ),
	// subMenu style
	...getDimensionsAttributes( 'subMenuPadding', true ),
	...getBoxShadowAttributes( 'subMenuBoxShadow', true ),
	...getBorderAttributes( 'subMenuBorder', true ),

	...globalAttributes,
};
export default attributes;
