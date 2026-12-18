import { __ } from '@wordpress/i18n';

// Triggers — Elementor parity (load + scrollIn free; here hover/click/scrollOn free too).
export const TRIGGERS = [
	{ label: __( 'Page load', 'ablocks' ), value: 'load' },
	{ label: __( 'Scroll into view', 'ablocks' ), value: 'scrollIn' },
	{ label: __( 'While scrolling', 'ablocks' ), value: 'scrollOn' },
	{ label: __( 'Hover', 'ablocks' ), value: 'hover' },
	{ label: __( 'Click', 'ablocks' ), value: 'click' },
];
// scrollOn is scroll-linked (scrubbed): a fixed reference duration is scrubbed
// by view.js as the element travels from `start`% to `end`% of the viewport.
export const SCROLL_REF_MS = 1000;
export const MAX_ANIMATIONS = 10;
export const EFFECTS = [
	{ label: __( 'Fade', 'ablocks' ), value: 'fade' },
	{ label: __( 'Slide', 'ablocks' ), value: 'slide' },
	{ label: __( 'Scale', 'ablocks' ), value: 'scale' },
];
// Elementor easing names -> CSS timing functions.
export const EASING_CSS = {
	easeIn: 'cubic-bezier(0.42, 0, 1, 1)',
	easeOut: 'cubic-bezier(0, 0, 0.58, 1)',
	easeInOut: 'cubic-bezier(0.42, 0, 0.58, 1)',
	backIn: 'cubic-bezier(0.36, 0, 0.66, -0.56)',
	backOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
	backInOut: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
	linear: 'linear',
};
export const EASINGS = [
	{ label: __( 'Ease In', 'ablocks' ), value: 'easeIn' },
	{ label: __( 'Ease Out', 'ablocks' ), value: 'easeOut' },
	{ label: __( 'Ease In Out', 'ablocks' ), value: 'easeInOut' },
	{ label: __( 'Back In', 'ablocks' ), value: 'backIn' },
	{ label: __( 'Back Out', 'ablocks' ), value: 'backOut' },
	{ label: __( 'Back In Out', 'ablocks' ), value: 'backInOut' },
	{ label: __( 'Linear', 'ablocks' ), value: 'linear' },
];
// 8-way direction (Elementor). Label = the side it comes from (In) / goes to (Out).
// `label` is the glyph on the button; `name` is its accessible name and
// tooltip, because an arrow on its own tells a screen reader nothing.
export const DIRECTIONS = [
	{ label: '↖', value: 'top-left', name: __( 'Top left', 'ablocks' ) },
	{ label: '↑', value: 'top', name: __( 'Top', 'ablocks' ) },
	{ label: '↗', value: 'top-right', name: __( 'Top right', 'ablocks' ) },
	{ label: '←', value: 'left', name: __( 'Left', 'ablocks' ) },
	{ label: '→', value: 'right', name: __( 'Right', 'ablocks' ) },
	{
		label: '↙',
		value: 'bottom-left',
		name: __( 'Bottom left', 'ablocks' ),
	},
	{ label: '↓', value: 'bottom', name: __( 'Bottom', 'ablocks' ) },
	{
		label: '↘',
		value: 'bottom-right',
		name: __( 'Bottom right', 'ablocks' ),
	},
];
export const REPEATS = [
	{ label: __( 'Once', 'ablocks' ), value: '' },
	{ label: __( 'Loop', 'ablocks' ), value: 'loop' },
	{ label: __( 'Times', 'ablocks' ), value: 'times' },
];

export const defaultAnimation = ( id ) => ( {
	id,
	trigger: 'load',
	effect: 'fade',
	type: 'in',
	direction: '',
	duration: 600,
	delay: 0,
	easing: 'easeIn',
	repeat: '',
	times: 1,
	start: 85, // scrollOn: viewport % where the animation begins
	end: 15, // scrollOn: viewport % where it completes
	off: {}, // per-device disable map: { <deviceId>: true }
} );

// --- Keyframe generation ----------------------------------------------------
// Offset (px) for a direction, at the given distance. Direction = the off-screen
// origin (In: from that side; Out: to that side).
const offsetTransform = ( direction, dist ) => {
	const n = -dist;
	const p = dist;
	switch ( direction ) {
		case 'top':
			return `translateY(${ n }px)`;
		case 'bottom':
			return `translateY(${ p }px)`;
		case 'left':
			return `translateX(${ n }px)`;
		case 'right':
			return `translateX(${ p }px)`;
		case 'top-left':
			return `translate(${ n }px, ${ n }px)`;
		case 'top-right':
			return `translate(${ p }px, ${ n }px)`;
		case 'bottom-left':
			return `translate(${ n }px, ${ p }px)`;
		case 'bottom-right':
			return `translate(${ p }px, ${ p }px)`;
		default:
			return '';
	}
};

/** Deterministic keyframe name for an animation's effect+type+direction. */
export const keyframeName = ( a ) => {
	const effect = a.effect || 'fade';
	const type = a.type === 'out' ? 'out' : 'in';
	let dir = a.direction || 'none';
	if ( effect === 'slide' && ( ! a.direction || a.direction === '' ) ) {
		dir = 'top'; // slide needs a direction
	}
	return `ablocks-a-${ effect }-${ type }-${ dir }`;
};

/** The @keyframes CSS block for an animation (from/to opacity + transform). */
export const keyframeCss = ( a ) => {
	const effect = a.effect || 'fade';
	const type = a.type === 'out' ? 'out' : 'in';
	let direction = a.direction || '';
	if ( effect === 'slide' && ! direction ) {
		direction = 'top';
	}
	const dist = effect === 'slide' ? 60 : 24;
	const translate = offsetTransform( direction, dist );
	const scale = effect === 'scale' ? 'scale(0.85)' : '';
	const off = [ translate, scale ].filter( Boolean ).join( ' ' ) || 'none';
	const name = keyframeName( a );
	if ( type === 'out' ) {
		return `@keyframes ${ name }{from{opacity:1;transform:none;}to{opacity:0;transform:${ off };}}`;
	}
	return `@keyframes ${ name }{from{opacity:0;transform:${ off };}to{opacity:1;transform:none;}}`;
};

const iterationCount = ( a ) => {
	if ( a.repeat === 'loop' ) {
		return 'infinite';
	}
	if ( a.repeat === 'times' ) {
		const n = parseInt( a.times, 10 );
		return n > 0 ? String( n ) : '1';
	}
	return '1';
};

/** One animation's `animation` shorthand value. */
export const animShorthand = ( a ) => {
	const dur = a.duration !== '' && a.duration != null ? a.duration : 600;
	const del = a.delay !== '' && a.delay != null ? a.delay : 0;
	const easing = EASING_CSS[ a.easing ] || EASING_CSS.easeIn;
	return `${ keyframeName( a ) } ${ dur }ms ${ easing } ${ del }ms ${ iterationCount(
		a
	) } both`;
};

export const runsOn = ( a, deviceId ) => ! ( a.off && a.off[ deviceId ] );

const cap = ( s ) => ( s ? s.charAt( 0 ).toUpperCase() + s.slice( 1 ) : '' );
export const animLabel = ( a ) => {
	const trigMap = {
		load: __( 'page load', 'ablocks' ),
		scrollIn: __( 'scroll in', 'ablocks' ),
		scrollOn: __( 'scroll', 'ablocks' ),
		hover: __( 'hover', 'ablocks' ),
		click: __( 'click', 'ablocks' ),
	};
	const trig = trigMap[ a.trigger ] || trigMap.load;
	const type = a.type === 'out' ? __( 'Out', 'ablocks' ) : __( 'In', 'ablocks' );
	return `${ __( 'On', 'ablocks' ) } ${ trig }: ${ cap( a.effect || 'fade' ) } ${ type }`;
};

const mediaCondition = ( min, max ) => {
	const parts = [];
	if ( min > 0 ) {
		parts.push( `(min-width:${ min }px)` );
	}
	if ( max > 0 ) {
		parts.push( `(max-width:${ max }px)` );
	}
	return parts.join( ' and ' );
};

// Trigger -> the selector suffix the animation runs on.
//   load     -> element (immediately)
//   hover    -> :hover
//   scrollIn -> .ablocks-in-view (class added by view.js on intersect)
//   click    -> .ablocks-anim-active (class toggled by view.js on click)
const triggerSuffix = ( trigger ) => {
	switch ( trigger ) {
		case 'hover':
			return ':hover';
		case 'scrollIn':
			return '.ablocks-in-view';
		case 'click':
			return '.ablocks-anim-active';
		default:
			return '';
	}
};

/**
 * Full animation CSS for a block: the needed @keyframes, an initial-hidden rule
 * for scroll-in "in" animations (so they don't flash before entering), and one
 * `animation` shorthand per trigger with per-breakpoint overrides.
 */
export const buildAnimationCss = ( baseSelector, animations, devices ) => {
	if ( ! Array.isArray( animations ) || ! animations.length ) {
		return '';
	}
	let css = '';

	// Unique @keyframes.
	const seen = {};
	animations.forEach( ( a ) => {
		const name = keyframeName( a );
		if ( ! seen[ name ] ) {
			seen[ name ] = true;
			css += keyframeCss( a );
		}
	} );

	// Keep scroll-in "in" animations hidden until the element enters the viewport.
	const hasScrollInIn = animations.some(
		( a ) => a.trigger === 'scrollIn' && ( a.type || 'in' ) !== 'out'
	);
	if ( hasScrollInIn ) {
		// Gated on .ablocks-anim-ready (added by view.js) so content is never
		// hidden without JS.
		css += `${ baseSelector }.ablocks-anim-scroll.ablocks-anim-ready:not(.ablocks-in-view){opacity:0;}`;
	}

	// Group by trigger -> selector.
	const triggers = [ 'load', 'scrollIn', 'hover', 'click' ];
	triggers.forEach( ( trigger ) => {
		const group = animations.filter(
			( a ) => ( a.trigger || 'load' ) === trigger
		);
		if ( ! group.length ) {
			return;
		}
		const sel = baseSelector + triggerSuffix( trigger );
		const shorthandFor = ( deviceId ) =>
			group
				.filter( ( a ) => runsOn( a, deviceId ) )
				.map( animShorthand )
				.join( ', ' );
		const desktop = shorthandFor( 'Desktop' );
		if ( desktop ) {
			css += `${ sel }{animation:${ desktop };}`;
		}
		( devices || [] ).forEach( ( d ) => {
			if ( d.id === 'Desktop' || ( ! d.max && ! d.min ) ) {
				return;
			}
			const sh = shorthandFor( d.id );
			if ( sh !== desktop ) {
				const media = mediaCondition( d.min || 0, d.max || 0 );
				if ( media ) {
					css += `@media screen and ${ media }{${ sel }{animation:${
						sh || 'none'
					};}}`;
				}
			}
		} );
	} );

	// scrollOn (scroll-linked): a linear reference-duration animation scrubbed
	// by view.js. In the editor we let it PLAY once as a preview.
	const scrollOn = animations.filter( ( a ) => a.trigger === 'scrollOn' );
	if ( scrollOn.length ) {
		const scrub = ( a ) =>
			`${ keyframeName( a ) } ${ SCROLL_REF_MS }ms linear 0ms 1 both`;
		const shFor = ( deviceId ) =>
			scrollOn
				.filter( ( a ) => runsOn( a, deviceId ) )
				.map( scrub )
				.join( ', ' );
		const desk = shFor( 'Desktop' );
		if ( desk ) {
			css += `${ baseSelector }{animation:${ desk };}`;
		}
		( devices || [] ).forEach( ( d ) => {
			if ( d.id === 'Desktop' || ( ! d.max && ! d.min ) ) {
				return;
			}
			const sh = shFor( d.id );
			if ( sh !== desk ) {
				const media = mediaCondition( d.min || 0, d.max || 0 );
				if ( media ) {
					css += `@media screen and ${ media }{${ baseSelector }{animation:${
						sh || 'none'
					};}}`;
				}
			}
		} );
	}

	return css;
};

/** Marker flags for save output (drives the frontend view.js + hidden state). */
export const animationFlags = ( animations ) => {
	const list = Array.isArray( animations ) ? animations : [];
	const scrollOn = list.find( ( a ) => a.trigger === 'scrollOn' );
	return {
		scroll: list.some( ( a ) => a.trigger === 'scrollIn' ),
		click: list.some( ( a ) => a.trigger === 'click' ),
		scrollOn: !! scrollOn,
		// start/end for the scroll-linked scrub (first scrollOn animation).
		scrollStart: scrollOn ? scrollOn.start ?? 85 : null,
		scrollEnd: scrollOn ? scrollOn.end ?? 15 : null,
	};
};
