import { getCSS as getPaddingCSS } from '@Controls/dimensions/helper';
import { getCSS as getTypographyCSS } from '@Controls/typography/helper';
import { getCSS as getRangeCSS } from '@Controls/range/helper';
import {
	getCSS as getBorderCSS,
	getHoverCSS as getBorderHoverCSS,
} from '@Controls/border/helper';
import { parseArgs } from '@Utils/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';
import {
	getWrapperCSS as getIconWrapperCSS,
	getWrapperHoverCSS as getIconWrapperHoverCSS,
} from '@Controls/icon-upload/helper';
import { getRecolorCSS } from '@Controls/icon-upload/recolor';

// Drop declarations without a value so they are not printed as `prop: ;`.
const withoutEmpty = (css) =>
	Object.fromEntries(
		Object.entries(css).filter(
			([, value]) =>
				value !== '' && value !== undefined && value !== null
		)
	);

// Top / Bottom content positions lay the timeline out horizontally.
export const isHorizontalTimeline = (attributes) =>
	['top', 'bottom'].includes(attributes?.contentPosition);

export const getContentTimelineShowDateCenterCSS = (attribute, device) => {
	const css = {};
	const showDateKey = device ? `showDate${device}` : 'showDate';
	// Unset counts as shown (every showDate* attribute defaults to true).
	const showDate = attribute[showDateKey] !== false;
	const isCentered = attribute.contentPosition === 'center';
	if (isCentered) {
		css.display = showDate ? 'block' : 'none';
	}

	return css;
};
export const getContentTimelineShowDateLeftRightCSS = (attribute, device) => {
	const css = {};
	const showDateKey = device ? `showDate${device}` : 'showDate';
	// Unset counts as shown (every showDate* attribute defaults to true).
	const showDate = attribute[showDateKey] !== false;
	const isLeftOrRight =
		attribute.contentPosition === 'left' ||
		attribute.contentPosition === 'right' ||
		isHorizontalTimeline(attribute);
	if (isLeftOrRight) {
		css.display = showDate ? 'block' : 'none';
	}
	if (attribute.contentPosition === 'center') {
		css.display = 'block';
	}
	return css;
};
export const getContentTimelineShowDateMobileCSS = (attributes, device) => {
	const css = {};
	if (device === '' || device === 'Tablet') {
		css.display = 'none';
	}
	if (
		attributes[`showDate${device}`] === false &&
		device === 'Mobile'
	) {
		css.display = 'none';
	}
	if (attributes[`showDate${device}`] === true && device === 'Mobile') {
		css.display = 'block';
	}
	return css;
};
export const getContentTimelineIconCSS = (attributes, device = '') => {
	const css = {
		fill: getTextColorCSS(attributes?.iconColor),
		...getRangeCSS({
			attributeValue: attributes?.iconSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: true,
			defaultValue: 18,
			unitDefaultValue: 'px',
			property: 'width',
			device,
		}),
		...getRangeCSS({
			attributeValue: attributes?.iconSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: true,
			defaultValue: 18,
			unitDefaultValue: 'px',
			property: 'height',
			device,
		}),
	};
	return css;
};

// An image icon follows the same Icon Size control; fill only applies to the SVG.
export const getContentTimelineIconImageCSS = (attributes, device = '') => {
	const css = getContentTimelineIconCSS(attributes, device);
	delete css.fill;
	return css;
};

// Icon Background (the round marker behind the icon) is the Default View's
// only backdrop: it masks the connector line and carries the scroll animation
// colour. A Stacked / Framed View draws its own background on the icon
// wrapper, so there the marker paints nothing and shrinks to the wrapper.
const MARKER_WITHOUT_BACKGROUND = {
	background: 'transparent',
	'min-width': '0',
	'min-height': '0',
};

export const getContentTimelineIconBackgroundCSS = (attributes) => {
	if (hasIconView(attributes, 'contentTimeLineIcon')) {
		return { ...MARKER_WITHOUT_BACKGROUND };
	}
	const css = {
		background: getTextColorCSS(attributes?.iconBackgroundColor),
		// A minimum, not a fixed size: the marker grows to hold a larger icon
		// or a Stacked / Framed wrapper instead of letting it spill over the
		// content arrow and the date beside it.
		...getRangeCSS({
			attributeValue: attributes?.iconBackgroundSize,
			attributeObjectKey: 'value',
			defaultValue: 48,
			property: 'min-width',
		}),
		...getRangeCSS({
			attributeValue: attributes?.iconBackgroundSize,
			attributeObjectKey: 'value',
			defaultValue: 48,
			property: 'min-height',
		}),
	};
	return css;
};

export const getContentTimelineConnectorCSS = (attributes) => {
	const css = {
		background: getTextColorCSS(attributes?.thicknessColor),
		...getRangeCSS({
			attributeValue: attributes?.thickness,
			attributeObjectKey: 'value',
			defaultValue: 3,
			property: 'width',
		}),
	};
	return css;
};

// Marker size shared with the static stylesheet (arrow offsets, centre columns).
export const getContentTimelineIconSizeVarCSS = (attributes, device = '') => {
	if (device) {
		return {};
	}
	return {
		'--ablocks-content-timeline-icon-size': `${
			attributes?.iconBackgroundSize || 48
		}px`,
	};
};

// Vertical layouts: Item Gap is the space between consecutive items, so it is
// applied to every item that follows another one (`item ~ item`), never to the
// first item, where the margin would collapse out above the block.
export const getContentTimelineItemGapCSS = (attributes, device = '') => {
	if (isHorizontalTimeline(attributes)) {
		return {};
	}
	return getRangeCSS({
		attributeValue: attributes?.itemGap,
		attributeObjectKey: 'value',
		hasUnit: true,
		defaultValue: 10,
		unitDefaultValue: 'px',
		property: 'margin-top',
		device,
	});
};

// Line to content gap: the space between the marker on the line and the
// content box. Exposed as a custom property the stylesheet reads with the
// previous fixed spacing as fallback, so unset blocks render as before.
export const getContentTimelineLineGapCSS = (attributes, device = '') =>
	getRangeCSS({
		attributeValue: attributes?.lineContentGap,
		attributeObjectKey: 'value',
		isResponsive: true,
		hasUnit: true,
		defaultValue: '',
		unitDefaultValue: 'px',
		property: '--ablocks-ct-line-gap',
		device,
	});

export const getContentTimelineHorizontalGapCSS = (attributes, device = '') => {
	if (!isHorizontalTimeline(attributes)) {
		return {};
	}
	return getRangeCSS({
		attributeValue: attributes?.itemGap,
		attributeObjectKey: 'value',
		isResponsive: true,
		hasUnit: true,
		defaultValue: 10,
		unitDefaultValue: 'px',
		property: 'gap',
		device,
	});
};

export const getContentTimelineContentCSS = (attributes) => {
	return {
		background: getTextColorCSS(attributes?.contentBackgroundColor),
	};
};
export const getContentTimelineContentPaddingCSS = (
	attributes,
	device = ''
) => {
	// The 15px fallback belongs to the base (desktop) rule only. Repeating it
	// in every device rule re-applied 15px on tablet / mobile and overrode an
	// inherited desktop value such as 0.
	const css = device ? {} : { padding: '15px' };

	return {
		...css,
		...getPaddingCSS(attributes?.contentPadding, 'padding', device),
	};
};

export const getContentTimelineContentBackgroundCSS = (attributes) => {
	const css = {};
	if (attributes?.contentBackgroundColor) {
		css['border-left-color'] = getTextColorCSS(
			attributes?.contentBackgroundColor
		);
		css['border-right-color'] = getTextColorCSS(
			attributes?.contentBackgroundColor
		);
	}
	return css;
};

export const getContentTimelineDateCSS = (attributes, device = '') => {
	const typographyValue = parseArgs(attributes.dateTypography, {
		weight: '400',
	});
	const typographyValueGlobal = attributes.dateTypographyGlobal
		? attributes.dateTypographyGlobal
		: '';
	return {
		color: getTextColorCSS(attributes?.dateColor),
		...getTypographyCSS(typographyValue, device, typographyValueGlobal),
	};
};

export const getContentTimelineDateAlignmentCSS = (attributes) => {
	const css = {};
	if (isHorizontalTimeline(attributes)) {
		css['align-self'] = 'stretch';
		css['text-align'] = attributes?.dateAlign || 'left';
		return css;
	}

	if (attributes?.arrowAlignment === 'top') {
		css['align-self'] = 'flex-start';
		css['margin-top'] = attributes?.iconBackgroundSize
			? `${attributes.iconBackgroundSize / 4}px`
			: 0;
	} else if (attributes?.arrowAlignment === 'bottom') {
		css['align-self'] = 'flex-end';
		css['margin-bottom'] = attributes?.iconBackgroundSize
			? `${attributes.iconBackgroundSize / 4}px`
			: 0;
	} else {
		css['align-self'] = 'center';
	}

	return css;
};
export const getContentTimelineDateMobileCSS = (attributes, device) => {
	const css = {};
	if (attributes?.dateAlign) {
		css['text-align'] = attributes?.dateAlign;
	}
	return {
		background: getTextColorCSS(attributes?.dateBackground),
		...css,
		...getPaddingCSS(attributes?.datePadding, 'padding', device),
		...getBorderCSS(attributes?.dateBorder, device),
	};
};
export const getContentTimelineDateHoverMobileCSS = (attributes, device) => {
	return {
		...getBorderHoverCSS(attributes?.dateBorder, device),
	};
};
export const getContentTimelineConnectorAlignmentCSS = (attributes) => {
	const css = {};

	if (attributes?.arrowAlignment === 'top') {
		css['align-self'] = 'flex-start';
	} else if (attributes?.arrowAlignment === 'bottom') {
		css['align-self'] = 'flex-end';
	} else {
		css['align-self'] = 'center';
	}

	return css;
};

/*
 * Icon setup (View / Shape / Rotate / Hover / Padding / Border / Recolor) on
 * top of the timeline's own Icon Size and Icon Color, which stay the source of
 * the glyph size and colour so existing blocks keep their look. Shared by All
 * mode (parent, `contentTimeLineIcon*`) and Individual mode (child, `icon*`).
 */

// The shared icon helpers read the framed border colour from
// `${prefix}Color` and the padding from `iconPadding`; feed them the colour
// the marker really uses and the prefix's own padding.
const getIconSetupAttributes = (attributes, prefix, primaryColor) => ({
	...attributes,
	[`${prefix}Color`]: primaryColor,
	iconPadding: attributes?.[`${prefix}Padding`],
});

const hasIconView = (attributes, prefix) => {
	const iconType = attributes?.[`${prefix}Type`];
	return !!iconType && iconType !== 'default';
};

// Rotate value for a device; a device override of 0 only matters when the
// desktop value is not 0 as well.
const getRotateTransform = (value, device = '') => {
	const read = (suffix) =>
		getRangeCSS({
			attributeValue: value,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: true,
			defaultValue: '',
			unitDefaultValue: 'deg',
			property: 'value',
			device: suffix,
		});
	const css = read(device);
	if (css.value === undefined || css.value === '') {
		return '';
	}
	if (
		Number(css.value) === 0 &&
		(!device || Number(read('').value || 0) === 0)
	) {
		return '';
	}
	return `rotate(${css.value}${css.valueUnit || 'deg'})`;
};

const getTransitionDuration = (value) => {
	const duration = Number(
		value && typeof value === 'object' ? value.value : value
	);
	return duration > 0 ? `${duration}s` : '';
};

// `.ablocks-icon-wrap`: View (stacked / framed), shape, background, padding,
// border. The glyph size comes from Icon Size, so the wrapper font-size the
// shared helper derives from the unused `Sizing` value is replaced by the Icon
// Size: the View's `.5em` padding then scales with the icon instead of the
// shared `.ablocks-icon-wrap { font-size: 50px }`, which made a Stacked /
// Framed wrapper (18px icon + 2 x 25px) outgrow the 48px marker.
export const getContentTimelineIconWrapCSS = (
	attributes,
	device = '',
	prefix = 'contentTimeLineIcon',
	primaryColor = '',
	{ iconSize = attributes?.iconSize, iconSizeDefault = 18 } = {}
) => {
	const setup = getIconSetupAttributes(attributes, prefix, primaryColor);
	const css = {
		...getIconWrapperCSS(setup, device, prefix),
		'font-size': undefined,
		...getRangeCSS({
			attributeValue: iconSize,
			attributeObjectKey: 'value',
			isResponsive: true,
			hasUnit: true,
			defaultValue: iconSizeDefault,
			unitDefaultValue: 'px',
			property: 'font-size',
			device,
		}),
	};
	// The shared border helper emits a bare `transition` with the device
	// name in it (`Tablet 0s`) for tablet / mobile; the wrapper needs none.
	delete css.transition;
	// The stylesheet rounds the wrapper; a square View must not inherit it.
	if (
		hasIconView(setup, prefix) &&
		setup[`${prefix}Shape`] === 'square' &&
		!css['border-radius']
	) {
		css['border-radius'] = '0';
	}
	return withoutEmpty(css);
};

export const getContentTimelineIconWrapHoverCSS = (
	attributes,
	device = '',
	prefix = 'contentTimeLineIcon'
) => {
	const css = {
		background: getTextColorCSS(attributes?.[`${prefix}HoverBgColor`]),
	};
	if (hasIconView(attributes, prefix)) {
		Object.assign(css, getIconWrapperHoverCSS(attributes, device, prefix));
	}
	return withoutEmpty(css);
};

// SVG / image glyph: rotate, hover transition and (image) recolor.
export const getContentTimelineIconGlyphCSS = (
	attributes,
	device = '',
	prefix = 'contentTimeLineIcon',
	{ isImage = false, primaryColor = '' } = {}
) => {
	const css = {
		transform: getRotateTransform(attributes?.[`${prefix}Rotated`], device),
	};
	if (!device) {
		css.transition = getTransitionDuration(
			attributes?.[`${prefix}transitionDuration`]
		);
		if (
			isImage &&
			attributes?.[`${prefix}ImageRecolor`] &&
			attributes?.[`${prefix}ImageUrl`]
		) {
			Object.assign(
				css,
				getRecolorCSS(
					attributes[`${prefix}ImageUrl`],
					getTextColorCSS(primaryColor) || '#69727d'
				)
			);
		}
	}
	return withoutEmpty(css);
};

export const getContentTimelineIconGlyphHoverCSS = (
	attributes,
	device = '',
	prefix = 'contentTimeLineIcon',
	{ isImage = false } = {}
) => {
	const css = {
		transform: getRotateTransform(
			attributes?.[`${prefix}RotateHover`],
			device
		),
	};
	const hoverColor = device
		? ''
		: getTextColorCSS(attributes?.[`${prefix}HoverColor`]);
	if (hoverColor) {
		if (!isImage) {
			css.fill = hoverColor;
		} else if (
			attributes?.[`${prefix}ImageRecolor`] &&
			attributes?.[`${prefix}ImageUrl`]
		) {
			// A recolored image icon is painted by its background.
			css['background-color'] = hoverColor;
		}
	}
	return withoutEmpty(css);
};

// Individual mode: the item's own Icon Size / Icon Color on top of the setup.
// Empty values inherit the timeline's (All mode) settings.
export const getContentTimelineIndividualIconCSS = (
	attributes,
	device = '',
	{ isImage = false } = {}
) => {
	const sizeArgs = {
		attributeValue: attributes?.individualIconSize,
		attributeObjectKey: 'value',
		isResponsive: true,
		hasUnit: true,
		defaultValue: '',
		unitDefaultValue: 'px',
		device,
	};
	const primaryColor =
		attributes?.individualIconColor ||
		attributes?.parentAttribute?.iconColor ||
		'';
	return withoutEmpty({
		fill: isImage ? '' : getTextColorCSS(attributes?.individualIconColor),
		...getRangeCSS({ ...sizeArgs, property: 'width' }),
		...getRangeCSS({ ...sizeArgs, property: 'height' }),
		...getContentTimelineIconGlyphCSS(attributes, device, 'icon', {
			isImage,
			primaryColor,
		}),
	});
};

// Individual mode marker. With its own View it has no Icon Background; with
// the Default View it keeps one (its own colour, else the timeline's), and
// when the timeline's View removed the marker background it restores the
// timeline's colour and size for this item.
export const getContentTimelineIndividualMarkerCSS = (attributes) => {
	if (hasIconView(attributes, 'icon')) {
		return { ...MARKER_WITHOUT_BACKGROUND };
	}
	const parent = attributes?.parentAttribute || {};
	if (!hasIconView(parent, 'contentTimeLineIcon')) {
		return withoutEmpty({
			background: getTextColorCSS(
				attributes?.individualIconBackgroundColor
			),
		});
	}
	const size = `${parent?.iconBackgroundSize || 48}px`;
	return withoutEmpty({
		background:
			getTextColorCSS(attributes?.individualIconBackgroundColor) ||
			getTextColorCSS(parent?.iconBackgroundColor),
		'min-width': size,
		'min-height': size,
	});
};

// An Individual item with the Default View inside a timeline with a View:
// undo the timeline's wrapper background / padding / border for this item.
export const getContentTimelineIndividualDefaultViewResetCSS = (attributes) =>
	!hasIconView(attributes, 'icon') &&
	hasIconView(attributes?.parentAttribute || {}, 'contentTimeLineIcon')
		? {
				background: 'transparent',
				padding: '0',
				border: 'none',
				'border-radius': '0',
				'box-shadow': 'none',
		  }
		: {};

// Scroll animation in a View: the active colour moves from the marker to the
// icon wrapper (the visible background); a Default View item inside a View
// timeline keeps it on the marker.
export const getContentTimelineActiveMarkerCSS = (hasView) => ({
	background: hasView
		? 'transparent'
		: 'var(--ablocks-ct-active-color, #00ad6b)',
});

export const getContentTimelineActiveWrapCSS = (hasView) => ({
	background: hasView
		? 'var(--ablocks-ct-active-color, #00ad6b)'
		: 'transparent',
});

export { hasIconView as hasContentTimelineIconView };
