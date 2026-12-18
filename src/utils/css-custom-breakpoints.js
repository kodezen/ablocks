/**
 * Custom-breakpoint CSS for the editor's legacy generators (css-generator.js
 * and css-generator2.js) — the JS mirror of PHP `CssGenerator` /
 * `CssGeneratorV2::custom_device_map()` and their custom-breakpoint branch of
 * `generate_css()`, shared so both generators emit the same rules.
 */
import { getDeviceList, breakpointContains, sortDevices } from '@Utils/helper';

/**
 * The user-registered breakpoints in a device list (no Desktop/Tablet/Mobile).
 *
 * @param {Array} devices Device entries.
 * @return {Array} Custom breakpoints.
 */
export const customBreakpoints = ( devices ) =>
	( devices || [] ).filter(
		( d ) => d.width > 0 && d.id !== 'Tablet' && d.id !== 'Mobile'
	);

/**
 * Custom-breakpoint style map from a per-device builder (excludes built-in
 * Tablet/Mobile so the standard path stays untouched).
 *
 * Phantom baseline: the builder's output for a value-less suffix. Subtracting
 * it drops phantom declarations ("undefinedpx", border-width:0, …) that
 * controls emit for suffixes they have no defaults for, leaving only real
 * custom overrides. Reads the live device list, so a breakpoint added from the
 * editor this session is previewed too.
 *
 * @param {Function} builder `( deviceSuffix ) => styles`.
 * @return {Object} `{ [suffix]: { width, min, max, styles } }`.
 */
export const customDeviceMap = ( builder ) => {
	const devices = customBreakpoints( getDeviceList() );
	const map = {};
	if ( ! devices.length ) {
		return map;
	}
	const phantom = builder( '__ablocksphantom__' ) || {};
	devices.forEach( ( d ) => {
		const actual = builder( d.suffix ) || {};
		const real = {};
		Object.keys( actual ).forEach( ( prop ) => {
			if ( phantom[ prop ] !== actual[ prop ] ) {
				real[ prop ] = actual[ prop ];
			}
		} );
		if ( Object.keys( real ).length ) {
			map[ d.suffix ] = {
				width: d.width,
				min: d.min || 0,
				max: d.max || d.width,
				styles: real,
			};
		}
	} );
	return map;
};

/**
 * Compose a CSS media condition (no @media keyword) from min/max px.
 *
 * @param {number} min Lower bound, or 0.
 * @param {number} max Upper bound, or 0.
 * @return {string} e.g. "(min-width:900px) and (max-width:1200px)".
 */
export const mediaCondition = ( min, max ) => {
	const parts = [];
	if ( min > 0 ) {
		parts.push( `(min-width:${ min }px)` );
	}
	if ( max > 0 ) {
		parts.push( `(max-width:${ max }px)` );
	}
	return parts.join( ' and ' );
};

/**
 * The viewport ranges where a device is the one in effect: its own range minus
 * every device that outranks it there (narrower ones, later in the list). Mirror
 * of PHP `Helper::breakpoint_exclusive_ranges()`.
 *
 * @param {string} suffix  Device suffix.
 * @param {Array}  devices Device entries.
 * @return {Array} List of [ min, max ], 0 meaning unbounded.
 */
export const exclusiveRanges = ( suffix, devices ) => {
	const sorted = sortDevices( devices );
	const index = sorted.findIndex( ( d ) => d.suffix === suffix );
	if ( index === -1 ) {
		return [];
	}
	const toRange = ( d ) => [ d.min || 0, d.max || Infinity ];
	let ranges = [ toRange( sorted[ index ] ) ];
	sorted.slice( index + 1 ).forEach( ( device ) => {
		const [ cutMin, cutMax ] = toRange( device );
		ranges = ranges.flatMap( ( [ min, max ] ) => {
			if ( cutMax < min || cutMin > max ) {
				return [ [ min, max ] ];
			}
			const remaining = [];
			if ( min < cutMin ) {
				remaining.push( [ min, cutMin - 1 ] );
			}
			if ( cutMax < max ) {
				remaining.push( [ cutMax + 1, max ] );
			}
			return remaining;
		} );
	} );
	return ranges.map( ( [ min, max ] ) => [
		min,
		max === Infinity ? 0 : max,
	] );
};

/**
 * Editor preview for custom-breakpoint Hide: the same dimmed, hatched look the
 * built-in devices get, in the ranges where the frontend applies `display:none`
 * (PHP `Helper::custom_breakpoint_hide_css()`). The block stays selectable.
 *
 * @param {Object} hidden   Map of device suffix => bool.
 * @param {string} selector The block's own selector.
 * @return {string} CSS.
 */
export const customBreakpointHideCSS = ( hidden, selector ) => {
	if ( ! hidden || ! Object.keys( hidden ).length ) {
		return '';
	}
	const devices = getDeviceList();
	return customBreakpoints( devices )
		.filter( ( d ) => hidden[ d.suffix ] )
		.flatMap( ( d ) => exclusiveRanges( d.suffix, devices ) )
		.map(
			( [ min, max ] ) =>
				`@media screen and ${ mediaCondition(
					min,
					max
				) } { ${ selector } { filter: opacity(0.4) saturate(0); background-image: repeating-linear-gradient(125deg, rgba(0, 0, 0, 0.05), rgba(0, 0, 0, 0.05) 1px, transparent 2px, transparent 9px); } }`
		)
		.join( ' ' );
};

/**
 * The media-query blocks for one selector when custom breakpoints exist:
 * Tablet, Mobile and every custom breakpoint, widest first (narrowest last so
 * it wins the cascade).
 *
 * Each breakpoint is deduped against what it inherits — desktop plus every
 * wider breakpoint whose range contains it — not against desktop alone, so an
 * explicit value equal to desktop's still overrides a wider custom breakpoint,
 * and a value equal to the inherited one is not repeated.
 *
 * @param {Object} generator        Generator instance (filterResponsiveStyles,
 *                                  generateCSSForMediaQuery, minifyCSS,
 *                                  getBreakpoint).
 * @param {string} selector         Full selector, parent included.
 * @param {Object} desktopStyles    Desktop styles (as the generator filters them).
 * @param {Object} tabletStyles     Tablet builder output.
 * @param {Object} mobileStyles     Mobile builder output.
 * @param {Object} responsiveStyles Output of customDeviceMap().
 * @return {string[]} CSS blocks, in emit order.
 */
export const customBreakpointBlocks = (
	generator,
	selector,
	desktopStyles,
	tabletStyles,
	mobileStyles,
	responsiveStyles
) => {
	const tabletBp = parseInt( generator.getBreakpoint( 'tablet' ), 10 );
	const mobileBp = parseInt( generator.getBreakpoint( 'mobile' ), 10 );
	const bpList = [
		{ width: tabletBp, min: 0, max: tabletBp, styles: tabletStyles },
		{ width: mobileBp, min: 0, max: mobileBp, styles: mobileStyles },
	];
	Object.values( responsiveStyles ).forEach( ( bp ) =>
		bpList.push( {
			width: parseInt( bp.width, 10 ),
			min: bp.min || 0,
			max: bp.max || parseInt( bp.width, 10 ),
			styles: bp.styles,
		} )
	);
	bpList.sort( ( a, b ) => b.width - a.width );

	const blocks = [];
	const emitted = [];
	bpList.forEach( ( bp, i ) => {
		let parent = { ...desktopStyles };
		for ( let j = 0; j < i; j++ ) {
			if ( breakpointContains( bpList[ j ], bp ) ) {
				parent = { ...parent, ...emitted[ j ] };
			}
		}
		const filtered = generator.filterResponsiveStyles(
			parent,
			bp.styles || {}
		);
		emitted[ i ] = filtered;
		const raw = generator.generateCSSForMediaQuery( 'bp', filtered );
		if ( ! raw.trim() ) {
			return;
		}
		const css = generator.minifyCSS( raw );
		const media = mediaCondition( bp.min, bp.max );
		if ( css && media ) {
			blocks.push(
				`@media screen and ${ media } { ${ selector } { ${ css } } }`
			);
		}
	} );
	return blocks;
};
