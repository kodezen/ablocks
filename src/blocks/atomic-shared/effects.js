/**
 * Repeatable effects: the model shared by the inspector and the compilers.
 *
 * Box shadow, transform, transition and the two filter props are all LISTS —
 * CSS accepts several of each — so they are stored as arrays of structured
 * entries rather than a raw CSS string. That is what lets the panel offer
 * Elementor's pattern: a `+` to add an entry, one summary row per entry, and a
 * popover with the real fields behind each row.
 *
 * Every entry type declares three things here: its default shape, how it
 * renders to CSS, and how it summarises itself in the row. `includes/classes/
 * style-effects.php` mirrors the CSS half exactly — the parity harness asserts
 * the two agree, because the style hash is taken over compiled output.
 */
import { __ } from '@wordpress/i18n';

/** How each effect's entries are joined into one CSS value. */
export const EFFECT_JOIN = {
	boxShadow: ', ',
	textShadow: ', ',
	transform: ' ',
	transition: ', ',
	filter: ' ',
	backdropFilter: ' ',
};

const num = ( v, fallback = 0 ) => {
	const n = parseFloat( v );
	return isNaN( n ) ? fallback : n;
};

/* ---------------------------------------------------------------- shadow -- */

export const shadowDefaults = () => ( {
	color: 'rgba(0, 0, 0, 0.5)',
	position: 'outset',
	x: 0,
	y: 0,
	blur: 10,
	spread: 0,
} );

export const SHADOW_POSITIONS = [
	{ label: __( 'Outset', 'ablocks' ), value: 'outset' },
	{ label: __( 'Inset', 'ablocks' ), value: 'inset' },
];

const shadowCss = ( e ) => {
	const parts = [
		`${ num( e.x ) }px`,
		`${ num( e.y ) }px`,
		`${ num( e.blur, 10 ) }px`,
		`${ num( e.spread ) }px`,
		e.color || 'rgba(0, 0, 0, 0.5)',
	];
	return ( e.position === 'inset' ? 'inset ' : '' ) + parts.join( ' ' );
};

const shadowSummary = ( e ) =>
	`${
		e.position === 'inset'
			? __( 'Inset', 'ablocks' )
			: __( 'Outset', 'ablocks' )
	}: ` +
	`${ num( e.x ) }px ${ num( e.y ) }px ${ num( e.blur, 10 ) }px ${ num(
		e.spread
	) }px`;

/* ----------------------------------------------------------- text shadow -- */

// Text shadow is its own list: `text-shadow` takes no spread and no inset, so
// it cannot reuse the box-shadow entry shape without offering fields that do
// nothing.
export const textShadowDefaults = () => ( {
	color: 'rgba(0, 0, 0, 0.5)',
	x: 0,
	y: 0,
	blur: 4,
} );

const textShadowCss = ( e ) =>
	[
		`${ num( e.x ) }px`,
		`${ num( e.y ) }px`,
		`${ num( e.blur, 4 ) }px`,
		e.color || 'rgba(0, 0, 0, 0.5)',
	].join( ' ' );

const textShadowSummary = ( e ) =>
	`${ num( e.x ) }px ${ num( e.y ) }px ${ num( e.blur, 4 ) }px`;

/* ------------------------------------------------------------- transform -- */

export const TRANSFORM_TYPES = [
	{ label: __( 'Move', 'ablocks' ), value: 'move' },
	{ label: __( 'Scale', 'ablocks' ), value: 'scale' },
	{ label: __( 'Rotate', 'ablocks' ), value: 'rotate' },
	{ label: __( 'Skew', 'ablocks' ), value: 'skew' },
	{ label: __( 'Flip', 'ablocks' ), value: 'flip' },
];

/** Length units offered for a Move entry. */
export const TRANSFORM_UNITS = [ 'px', '%', 'em', 'rem' ].map( ( u ) => ( {
	label: u.toUpperCase(),
	value: u,
} ) );

export const TRANSFORM_ORIGINS = [
	'',
	'center center',
	'center left',
	'center right',
	'top center',
	'top left',
	'top right',
	'bottom center',
	'bottom left',
	'bottom right',
].map( ( v ) => ( { label: v || __( 'default', 'ablocks' ), value: v } ) );

export const FLIP_AXES = [
	{ label: __( 'Horizontal', 'ablocks' ), value: 'x' },
	{ label: __( 'Vertical', 'ablocks' ), value: 'y' },
	{ label: __( 'Both', 'ablocks' ), value: 'xy' },
];

export const transformDefaults = () => ( {
	type: 'move',
	x: 0,
	y: 0,
	z: 0,
	// Move only. Z stays a px length — percentages are invalid on translateZ.
	unit: 'px',
	// Scale only: one value driving every axis, which is how Elementor's scale
	// behaves until you unlink it.
	proportional: true,
	// Flip only.
	axis: 'x',
} );

const transformUnit = ( e ) => e.unit || 'px';

const transformCss = ( e ) => {
	switch ( e.type ) {
		case 'scale': {
			// Scale defaults to 1, not 0 — a stored 0 would collapse the element.
			const sx = num( e.x, 1 );
			if ( e.proportional !== false ) {
				return `scale3d(${ sx }, ${ sx }, 1)`;
			}
			return `scale3d(${ sx }, ${ num( e.y, 1 ) }, ${ num( e.z, 1 ) })`;
		}
		case 'rotate': {
			// One rotation PER AXIS. The previous single `rotate3d(x, y, z, a)`
			// collapsed three independent angles into one rotation about a
			// diagonal axis, so entering X=45 and Y=30 rotated about neither.
			const parts = [];
			const rx = num( e.x );
			const ry = num( e.y );
			const rz = num( e.z );
			if ( rx ) {
				parts.push( `rotateX(${ rx }deg)` );
			}
			if ( ry ) {
				parts.push( `rotateY(${ ry }deg)` );
			}
			if ( rz ) {
				parts.push( `rotateZ(${ rz }deg)` );
			}
			return parts.join( ' ' );
		}
		case 'skew':
			return `skew(${ num( e.x ) }deg, ${ num( e.y ) }deg)`;
		case 'flip': {
			const axis = e.axis || 'x';
			if ( axis === 'xy' ) {
				return 'scaleX(-1) scaleY(-1)';
			}
			return axis === 'y' ? 'scaleY(-1)' : 'scaleX(-1)';
		}
		default: {
			const u = transformUnit( e );
			return `translate3d(${ num( e.x ) }${ u }, ${ num(
				e.y
			) }${ u }, ${ num( e.z ) }px)`;
		}
	}
};

const transformSummary = ( e ) => {
	const label =
		TRANSFORM_TYPES.find( ( t ) => t.value === e.type )?.label ||
		__( 'Move', 'ablocks' );
	if ( e.type === 'scale' ) {
		return e.proportional !== false
			? `${ label }: ${ num( e.x, 1 ) }`
			: `${ label }: ${ num( e.x, 1 ) }, ${ num( e.y, 1 ) }, ${ num(
					e.z,
					1
			  ) }`;
	}
	if ( e.type === 'rotate' ) {
		return `${ label }: ${ num( e.x ) }°, ${ num( e.y ) }°, ${ num(
			e.z
		) }°`;
	}
	if ( e.type === 'skew' ) {
		return `${ label }: ${ num( e.x ) }°, ${ num( e.y ) }°`;
	}
	if ( e.type === 'flip' ) {
		const axis =
			FLIP_AXES.find( ( a ) => a.value === ( e.axis || 'x' ) )?.label ||
			'';
		return `${ label }: ${ axis }`;
	}
	const u = transformUnit( e );
	return `${ label }: ${ num( e.x ) }${ u }, ${ num( e.y ) }${ u }, ${ num(
		e.z
	) }px`;
};

/* ------------------------------------------------------------ transition -- */

export const TRANSITION_PROPERTIES = [
	{ label: __( 'All properties', 'ablocks' ), value: 'all' },
	{
		label: __( 'Colors', 'ablocks' ),
		value: 'color, background-color, border-color',
	},
	{ label: __( 'Opacity', 'ablocks' ), value: 'opacity' },
	{ label: __( 'Transform', 'ablocks' ), value: 'transform' },
	{ label: __( 'Filter', 'ablocks' ), value: 'filter' },
	{ label: __( 'Box shadow', 'ablocks' ), value: 'box-shadow' },
];

export const TRANSITION_EASINGS = [
	{ label: __( 'Ease', 'ablocks' ), value: 'ease' },
	{ label: __( 'Linear', 'ablocks' ), value: 'linear' },
	{ label: __( 'Ease in', 'ablocks' ), value: 'ease-in' },
	{ label: __( 'Ease out', 'ablocks' ), value: 'ease-out' },
	{ label: __( 'Ease in out', 'ablocks' ), value: 'ease-in-out' },
];

export const transitionDefaults = () => ( {
	property: 'all',
	duration: 200,
	delay: 0,
	easing: 'ease',
} );

const transitionCss = ( e ) => {
	const parts = [
		e.property || 'all',
		`${ num( e.duration, 200 ) }ms`,
		e.easing || 'ease',
	];
	if ( num( e.delay ) ) {
		parts.push( `${ num( e.delay ) }ms` );
	}
	return parts.join( ' ' );
};

const transitionSummary = ( e ) => {
	const label =
		TRANSITION_PROPERTIES.find( ( p ) => p.value === e.property )?.label ||
		e.property ||
		__( 'All properties', 'ablocks' );
	return `${ label }: ${ num( e.duration, 200 ) }ms`;
};

/* ---------------------------------------------------------------- filter -- */

export const FILTER_TYPES = [
	{
		label: __( 'Blur', 'ablocks' ),
		value: 'blur',
		unit: 'px',
		def: 0,
		max: 50,
	},
	{
		label: __( 'Brightness', 'ablocks' ),
		value: 'brightness',
		unit: '%',
		def: 100,
		max: 200,
	},
	{
		label: __( 'Contrast', 'ablocks' ),
		value: 'contrast',
		unit: '%',
		def: 100,
		max: 200,
	},
	{
		label: __( 'Saturate', 'ablocks' ),
		value: 'saturate',
		unit: '%',
		def: 100,
		max: 200,
	},
	{
		label: __( 'Grayscale', 'ablocks' ),
		value: 'grayscale',
		unit: '%',
		def: 0,
		max: 100,
	},
	{
		label: __( 'Sepia', 'ablocks' ),
		value: 'sepia',
		unit: '%',
		def: 0,
		max: 100,
	},
	{
		label: __( 'Invert', 'ablocks' ),
		value: 'invert',
		unit: '%',
		def: 0,
		max: 100,
	},
	{
		label: __( 'Hue rotate', 'ablocks' ),
		value: 'hue-rotate',
		unit: 'deg',
		def: 0,
		max: 360,
	},
	{
		label: __( 'Opacity', 'ablocks' ),
		value: 'opacity',
		unit: '%',
		def: 100,
		max: 100,
	},
];

export const filterMeta = ( type ) =>
	FILTER_TYPES.find( ( f ) => f.value === type ) || FILTER_TYPES[ 0 ];

export const filterDefaults = () => ( { type: 'blur', value: 0 } );

const filterCss = ( e ) => {
	const meta = filterMeta( e.type );
	return `${ meta.value }(${ num( e.value, meta.def ) }${ meta.unit })`;
};

const filterSummary = ( e ) => {
	const meta = filterMeta( e.type );
	return `${ meta.label }: ${ num( e.value, meta.def ) }${ meta.unit }`;
};

/* ------------------------------------------------------------- registry --- */

export const EFFECTS = {
	boxShadow: {
		label: __( 'Box shadow', 'ablocks' ),
		defaults: shadowDefaults,
		css: shadowCss,
		summary: shadowSummary,
	},
	textShadow: {
		label: __( 'Text shadow', 'ablocks' ),
		defaults: textShadowDefaults,
		css: textShadowCss,
		summary: textShadowSummary,
	},
	transform: {
		label: __( 'Transform', 'ablocks' ),
		defaults: transformDefaults,
		css: transformCss,
		summary: transformSummary,
	},
	transition: {
		label: __( 'Transitions', 'ablocks' ),
		defaults: transitionDefaults,
		css: transitionCss,
		summary: transitionSummary,
	},
	filter: {
		label: __( 'Filters', 'ablocks' ),
		defaults: filterDefaults,
		css: filterCss,
		summary: filterSummary,
	},
	backdropFilter: {
		label: __( 'Backdrop filters', 'ablocks' ),
		defaults: filterDefaults,
		css: filterCss,
		summary: filterSummary,
	},
};

/**
 * A list of entries -> one CSS value, or '' when there is nothing to emit.
 *
 * @param {string} prop    Effect prop name (boxShadow, transform…).
 * @param {Array}  entries Stored entries.
 * @return {string} The CSS value.
 */
export const effectToCss = ( prop, entries ) => {
	const spec = EFFECTS[ prop ];
	if ( ! spec ) {
		return '';
	}
	// These props used to hold a raw CSS string. Pass one through rather than
	// dropping it silently, so anything authored before the repeater still
	// renders.
	if ( typeof entries === 'string' ) {
		return entries.trim();
	}
	if ( ! Array.isArray( entries ) || ! entries.length ) {
		return '';
	}
	return entries
		.filter( ( e ) => e && typeof e === 'object' && ! e.disabled )
		.map( ( e ) => spec.css( e ) )
		.filter( Boolean )
		.join( EFFECT_JOIN[ prop ] || ' ' );
};
