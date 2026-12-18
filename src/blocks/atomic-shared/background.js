/**
 * Background overlay layers: the model shared by the inspector and the
 * compilers.
 *
 * CSS paints `background-image` as a LIST — several images and gradients
 * stacked, first one on top — with `background-position` / `-size` / `-repeat` /
 * `-attachment` carrying one entry per layer. That is exactly the shape of an
 * overlay repeater, so layers are stored as an array of structured entries and
 * compiled here into the five declarations together.
 *
 * `includes/classes/style-background.php` mirrors this compile step exactly —
 * the parity harness asserts the two agree, because the style hash is taken over
 * compiled output.
 */
import { __ } from '@wordpress/i18n';

export const OVERLAY_TYPES = [
	{ label: __( 'Image', 'ablocks' ), value: 'image' },
	{ label: __( 'Gradient', 'ablocks' ), value: 'gradient' },
];

export const GRADIENT_TYPES = [
	{ label: __( 'Linear', 'ablocks' ), value: 'linear' },
	{ label: __( 'Radial', 'ablocks' ), value: 'radial' },
];

export const BG_SIZES = [ '', 'auto', 'cover', 'contain' ].map( ( v ) => ( {
	label: v || __( 'default', 'ablocks' ),
	value: v,
} ) );

export const BG_POSITIONS = [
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

export const BG_REPEATS = [
	'',
	'repeat',
	'no-repeat',
	'repeat-x',
	'repeat-y',
].map( ( v ) => ( { label: v || __( 'default', 'ablocks' ), value: v } ) );

export const BG_ATTACHMENTS = [ '', 'scroll', 'fixed', 'local' ].map(
	( v ) => ( { label: v || __( 'default', 'ablocks' ), value: v } )
);

/** Per-layer fallbacks, used when ANY layer sets that property. */
const LAYER_FALLBACK = {
	position: 'center center',
	size: 'auto',
	repeat: 'repeat',
	attachment: 'scroll',
};

export const overlayDefaults = () => ( {
	type: 'gradient',
	// Image layer.
	url: '',
	imageId: 0,
	size: '',
	position: '',
	repeat: '',
	attachment: '',
	// Gradient layer (two stops, like the Elementor-style basic gradient).
	gradientType: 'linear',
	angle: 180,
	// Radial centre. Deliberately NOT `position`: that member is the layer's
	// background-position, and sharing one key made picking a radial centre also
	// pin background-position on the whole stack.
	radialPosition: '',
	from: '#000000',
	fromStop: 0,
	to: 'rgba(0, 0, 0, 0)',
	toStop: 100,
} );

const num = ( v, fallback = 0 ) => {
	const n = parseFloat( v );
	return isNaN( n ) ? fallback : n;
};

/**
 * One layer -> its `background-image` fragment, or '' when it has nothing to
 * paint (an image layer with no file yet).
 *
 * @param {Object} e Layer entry.
 * @return {string} The CSS fragment.
 */
export const overlayImageCss = ( e ) => {
	if ( ! e || typeof e !== 'object' ) {
		return '';
	}
	if ( e.type === 'image' ) {
		return e.url ? `url("${ e.url }")` : '';
	}
	const from = `${ e.from || '#000000' } ${ num( e.fromStop ) }%`;
	const to = `${ e.to || 'rgba(0, 0, 0, 0)' } ${ num( e.toStop, 100 ) }%`;
	if ( e.gradientType === 'radial' ) {
		return `radial-gradient(circle at ${
			e.radialPosition || 'center center'
		}, ${ from }, ${ to })`;
	}
	return `linear-gradient(${ num( e.angle, 180 ) }deg, ${ from }, ${ to })`;
};

/**
 * A short human summary for the repeater's row.
 *
 * @param {Object} e Layer entry.
 * @return {string} The row label.
 */
export const overlaySummary = ( e ) => {
	if ( ! e || typeof e !== 'object' ) {
		return '';
	}
	if ( e.type === 'image' ) {
		if ( ! e.url ) {
			return __( 'Image: none selected', 'ablocks' );
		}
		const name = String( e.url ).split( '/' ).pop();
		return `${ __( 'Image', 'ablocks' ) }: ${ name }`;
	}
	const kind =
		e.gradientType === 'radial'
			? __( 'Radial', 'ablocks' )
			: __( 'Linear', 'ablocks' );
	return `${ kind }: ${ e.from || '#000000' } → ${ e.to || 'transparent' }`;
};

/**
 * A list of layers -> the background declarations they compile to.
 *
 * Every layer contributes one `background-image` entry. The four positional
 * properties are emitted only when at least one layer sets them — otherwise a
 * plain image overlay would pin `background-position:center center` onto blocks
 * that never asked for it — and when they are, every layer supplies its own
 * entry so the comma lists stay index-aligned with the image list.
 *
 * @param {Array} entries Stored layers.
 * @return {Array} `[ property, value ]` tuples in emission order.
 */
export const overlayToPairs = ( entries ) => {
	if ( ! Array.isArray( entries ) || ! entries.length ) {
		return [];
	}

	// `! e.disabled` matches effectToCss(): every repeatable list in the
	// inspector draws the same per-entry eye toggle, and skipping the check
	// here made that toggle inert for background layers — hiding an image
	// left it painting.
	const layers = entries
		.filter( ( e ) => e && typeof e === 'object' && ! e.disabled )
		.map( ( e ) => ( { entry: e, image: overlayImageCss( e ) } ) )
		.filter( ( l ) => l.image !== '' );

	if ( ! layers.length ) {
		return [];
	}

	const pairs = [
		[ 'background-image', layers.map( ( l ) => l.image ).join( ', ' ) ],
	];

	[
		[ 'position', 'background-position' ],
		[ 'size', 'background-size' ],
		[ 'repeat', 'background-repeat' ],
		[ 'attachment', 'background-attachment' ],
	].forEach( ( [ member, property ] ) => {
		const anySet = layers.some( ( l ) => !! l.entry[ member ] );
		if ( ! anySet ) {
			return;
		}
		pairs.push( [
			property,
			layers
				.map( ( l ) => l.entry[ member ] || LAYER_FALLBACK[ member ] )
				.join( ', ' ),
		] );
	} );

	return pairs;
};
