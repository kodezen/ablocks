/**
 * Block-specific style props for the atomic blocks that need a few controls the
 * shared schema has no prop for — a Button's alignment, a Divider's line, a
 * Player's ratio, a List's markers.
 *
 * They live in the same breakpoint × state buckets as every shared prop, so
 * they follow the device and state switcher like everything else. But they are
 * stored under keys the shared compiler does not know (see PROPS in
 * styles-schema.js): stateToPairs() and its PHP mirror only ever read schema
 * props, so these never reach the shared rule or the style hash, and a block
 * that never writes them — every block that existed before them — compiles
 * byte-for-byte as it did. Each block turns its own keys into CSS: here for the
 * canvas, and in PHP (AtomicBlockProps::rules()) for the front end.
 *
 * Always written to the block's own buckets, never to a global class being
 * edited: classes compile through the shared schema alone, so a value written
 * into one would be silently dropped.
 */
import {
	devicesApplyingAt,
	representativeWidth,
} from '@Utils/responsive-device';
import { STATES, readBucket, writeBucket, mergeStateProps } from './buckets';
import { pruneStyles } from './styles';

const isSet = ( v ) => v !== undefined && v !== null && v !== '';

/**
 * Read / write block props in the active device + state bucket.
 *
 * @param {Object} atomic From useAtomic().
 * @return {Object} `{ own, resolved, set }`.
 */
export function ownProps( atomic ) {
	const { attributes, setAttributes, bucketKey, activeState, activeDevice } =
		atomic;
	const styles = attributes.styles || {};
	const applicable = devicesApplyingAt( representativeWidth( activeDevice ) );

	const own = ( key ) => readBucket( styles, bucketKey, activeState )[ key ];

	// What the canvas renders for the active device/state: this state's value
	// through the responsive cascade, falling back to the normal state's.
	const resolved = ( key ) => {
		const value = mergeStateProps( styles, applicable, activeState )[ key ];
		if ( isSet( value ) || activeState === '' ) {
			return value;
		}
		return mergeStateProps( styles, applicable, '' )[ key ];
	};

	const set = ( patch ) =>
		setAttributes( {
			styles: pruneStyles(
				writeBucket( styles, bucketKey, activeState, {
					...readBucket( styles, bucketKey, activeState ),
					...patch,
				} )
			),
		} );

	// The same atomic value, re-pointed at these props: lets the shared field
	// wrappers (ColorField, SelectField, MeasureRow …) edit a block prop
	// exactly the way they edit a schema prop.
	const view = {
		...atomic,
		s: readBucket( styles, bucketKey, activeState ),
		sd: own,
		resolved,
		inherited: resolved,
		setState: set,
	};

	return { own, resolved, set, view };
}

/**
 * Editor CSS for a block's own props, mirroring AtomicBlockProps::rules().
 *
 * `emit( props, state )` turns one state's merged props into a map of
 * selector suffix => declarations (`{ '': 'width:50%;', ' > li::marker': … }`).
 * The canvas has no media queries, so each state is flattened across the
 * devices that apply at the active one — the same simplification
 * buildPreviewCss() makes for the shared props — and the state being edited is
 * forced onto the element so it previews without hovering.
 *
 * @param {Object}   root0            Args.
 * @param {Object}   root0.atomic     From useAtomic().
 * @param {Object}   root0.attributes Block attributes.
 * @param {string}   root0.blockClass The block's own class.
 * @param {Function} root0.emit       Props => { suffix: declarations }.
 * @return {string} CSS.
 */
export function buildBlockPropsCss( { atomic, attributes, blockClass, emit } ) {
	const { activeDevice, activeState } = atomic;
	const styles = attributes.styles || {};
	const applicable = devicesApplyingAt( representativeWidth( activeDevice ) );
	const base = `.ablocks-block-${ attributes.block_id }.${ blockClass }`;

	const toCss = ( selector, map ) =>
		Object.keys( map || {} )
			.filter( ( suffix ) => map[ suffix ] )
			.map( ( suffix ) => `${ selector }${ suffix }{${ map[ suffix ] }}` )
			.join( '' );

	let css = '';
	STATES.forEach( ( { key: state } ) => {
		const props = mergeStateProps( styles, applicable, state );
		if ( Object.keys( props ).length ) {
			css += toCss( base + state, emit( props, state ) );
		}
	} );
	if ( activeState !== '' ) {
		css += toCss(
			base,
			emit( mergeStateProps( styles, applicable, activeState ), '' )
		);
	}
	return css;
}

/**
 * A Range value ({ value, valueUnit }) as CSS, or ''.
 *
 * @param {*}      v    The stored value.
 * @param {string} unit Fallback unit.
 * @return {string} CSS length.
 */
export const rangeCss = ( v, unit = 'px' ) => {
	if ( v && typeof v === 'object' ) {
		return isSet( v.value ) ? `${ v.value }${ v.valueUnit || unit }` : '';
	}
	return isSet( v ) ? String( v ) : '';
};

/**
 * Horizontal placement of a block-level box narrower than its parent.
 * Mirrors AtomicBlockProps::align_css().
 *
 * @param {string} align left | center | right | justify.
 * @return {string} Declarations, or ''.
 */
export const alignCss = ( align ) => {
	switch ( align ) {
		case 'left':
			return 'margin-left:0;margin-right:auto;';
		case 'center':
			return 'margin-left:auto;margin-right:auto;';
		case 'right':
			return 'margin-left:auto;margin-right:0;';
		case 'justify':
			return 'width:100%;max-width:100%;';
		default:
			return '';
	}
};
