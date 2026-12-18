import { getCSS as getRangeCSS } from '@Controls/range/helper';
import { isVerticalDirection } from './helper';

// Viewport height of an Up/Down marquee, read by style.css through
// --ablocks-marquee-height (falls back to 200px there).
export const getMarqueeHeightCSS = ( attributes, device = '' ) => {
	if ( ! isVerticalDirection( attributes?.marqueeDirection ) ) {
		return {};
	}
	return getRangeCSS( {
		attributeValue: attributes?.marqueeHeight,
		attributeObjectKey: 'value',
		isResponsive: true,
		hasUnit: true,
		defaultValue: 200,
		unitDefaultValue: 'px',
		property: '--ablocks-marquee-height',
		device,
	} );
};

export const getInnerBlockCSS = ( attributes, device = '' ) => {
	const css = {
		...getRangeCSS( {
			attributeValue: attributes?.gap,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: false,
			defaultValue: 12,
			unitDefaultValue: 'px',
			property: 'gap',
			device,
		} ),
	};
	return css;
};
