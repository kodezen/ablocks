import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import { getElementCSS as getIconElementCSS } from '@Controls/icon-upload/helper';

export const getLinkCSS = ( attributes, device = '' ) => {
	return {
		...getRangeCSS( {
			attributeValue: attributes?.iconSpace,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: true,
			defaultValue: 8,
			unitDefaultValue: 'px',
			property: 'column-gap',
			device,
		} ),
	};
};

// Without an icon color the icon follows the link text color, so the Menu
// block's normal/hover/active link colors apply to it too.
export const getIconCSS = ( attributes, device = '' ) => {
	return {
		...getIconElementCSS( attributes, device ),
		fill: getTextColorCSS( attributes?.iconColor ) || 'currentColor',
	};
};
