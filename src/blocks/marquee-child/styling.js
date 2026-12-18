import { getCSS as getWidthCSS } from '@Global/width/helper';

// A percentage width would resolve against the marquee track, which is itself
// sized by its items, so it gives no predictable item width. Percentages are
// instead measured against the visible marquee box: it becomes a size
// container (see getMarqueeContainerCSS) and `N%` is printed as `Ncqw`.
const toMarqueeWidth = ( width ) =>
	typeof width === 'string' && /^-?\d*\.?\d+%$/.test( width.trim() )
		? width.trim().replace( '%', 'cqw' )
		: width;

const isPercentWidth = ( attributes, device ) => {
	const { width } = getWidthCSS( attributes?._width, 'width', device );
	return toMarqueeWidth( width ) !== width;
};

// The item's width at a device as printed (a percentage already as `cqw`),
// or '' where the item has no width of its own (a unit-only value included).
const getItemWidth = ( attributes, device = '' ) => {
	const { width } = getWidthCSS( attributes?._width, 'width', device );
	if ( ! width || Number.isNaN( parseFloat( width ) ) ) {
		return '';
	}
	return toMarqueeWidth( width );
};

// Makes the visible marquee item take its configured width. Mirrors
// get_child_width_css() in includes/blocks/marquee-child/block.php.
//  - width: re-printed after the global wrapper CSS so a percentage becomes
//    `cqw`. Printed for every sized device (not only `%` ones) so a desktop
//    rule of this block can't override a tablet/mobile rule of the global one.
//  - flex-shrink: the editor track is limited to the canvas width and would
//    squeeze a sized item below its width (the frontend track never shrinks).
//  - overflow-x: content with its own width (an image's px width, nowrap text,
//    the editor's min-widths) would otherwise spill out of a narrower item, so
//    the item looks unchanged and overlaps the next one. Clipping keeps the
//    visible item, the gap and the measured loop distance at the set width.
//    `clip` (not `hidden`) leaves vertical overflow visible and creates no
//    scroll container.
export const getChildWidthCSS = ( attributes, device = '' ) => {
	const width = getItemWidth( attributes, device );
	if ( ! width ) {
		return {};
	}
	return {
		width,
		'flex-shrink': '0',
		'overflow-x': 'clip',
	};
};

// Makes an Image block placed directly in a sized item follow the item's
// width. Mirrors get_content_image_width_css() in block.php.
// The Image block lays its figure out at `width: fit-content` around an <img>
// pinned to the image's natural width (the saved `width` attribute on the
// frontend, an auto-width ResizableBox in the editor), so an item wider than
// the image leaves blank space beside it, and widening the item changes
// nothing. Giving that <img> (editor: its ResizableBox) the item's width makes
// the fit-content figure grow with the item; the existing `max-width: 100%` on
// both caps it to the space actually left inside the item (paddings, the
// image wrapper's own width), so it never overflows and shrinks with it.
// The selectors only match an image without a width of its own: on the
// frontend this rule is kept below the Image block's own width rule
// (`:where()`), in the editor it skips a ResizableBox with a px width.
export const getContentImageWidthCSS = (
	attributes,
	device = '',
	important = false
) => {
	const width = getItemWidth( attributes, device );
	if ( ! width ) {
		return {};
	}
	return { width: important ? `${ width } !important` : width };
};

// Makes the parent marquee the size container `cqw` resolves against, only
// where this item uses a percentage: inline-size containment drops the
// marquee's content-based width, which matters if it sits in a content-sized
// (e.g. row flex) parent. Mirrors get_marquee_container_css() in block.php.
export const getMarqueeContainerCSS = ( attributes, device = '' ) =>
	isPercentWidth( attributes, device )
		? { 'container-type': 'inline-size' }
		: {};
