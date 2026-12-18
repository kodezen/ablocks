/**
 * The shared style class: `ablocks-s-{hash}`.
 *
 * Mirror of the hashing half of `includes/classes/atomic-styles.php`. The
 * editor computes the class at save time and writes it into the block's markup;
 * the front end computes the same hash from the same attributes and emits the
 * matching rule once per page. If these two ever disagree, blocks render
 * unstyled — which is why the parity fixtures assert hash equality, not just
 * declaration equality.
 */
import { stateToPairs, applyBackgroundReset, dedupePairs } from './styles';
import {
	STATES,
	hasSchemaVersion,
	deviceBucketKey,
	readBucket,
	inheritedProp,
} from './buckets';
import {
	getDevicesNow,
	mediaQueryFor,
	devicesApplyingAt,
	representativeWidth,
} from '@Utils/responsive-device';

/**
 * The devices a device's rules cascade from on the page: those that also apply
 * at its width and are emitted before it (widest-first), so it overrides them.
 * The same list the editor walks to show what a device inherits (useAtomic's
 * `applicableDevices`), cut at the device itself so a min-width breakpoint
 * emitted later is never mistaken for a source. Mirrors PHP
 * `AtomicStyles::cascade_devices()`.
 *
 * @param {Array}  devices The ordered device list.
 * @param {number} index   The device's position in it.
 * @return {Array} Devices to inherit from, widest-first, ending at the device.
 */
const cascadeDevices = ( devices, index ) => {
	const upTo = devices.slice( 0, index + 1 ).map( ( d ) => d.id );
	return devicesApplyingAt( representativeWidth( devices[ index ] ) ).filter(
		( d ) => upTo.includes( d.id )
	);
};

/**
 * Resolved alignment for a device, from the block's `alignment` attribute.
 * Alignment lives outside the bucket tree and is still device-suffixed.
 *
 * @param {Object} alignment The alignment attribute.
 * @param {string} suffix    Device suffix ('' | 'Tablet' | 'Mobile' | 'Bp…').
 * @return {string} The alignment value, or ''.
 */
const alignmentFor = ( alignment, suffix ) => {
	if ( ! alignment || typeof alignment !== 'object' ) {
		return '';
	}
	return alignment[ 'value' + suffix ] || '';
};

/**
 * Compile a bucket tree into the normalised rule list the hash is taken over:
 *
 *   [ [ media-query, state-selector, [ [ prop, value ], … ] ], … ]
 *
 * Values are cast to strings and the structure is a plain array, so
 * `JSON.stringify` here and `wp_json_encode` there produce byte-identical
 * input to the hash. Mirrors `AtomicStyles::compile_rules()`.
 *
 * @param {Object} styles    Stored styles object.
 * @param {Object} alignment The block's alignment attribute.
 * @return {Array} Normalised rules.
 */
export const compileRules = ( styles, alignment = {} ) => {
	const rules = [];
	const devices = getDevicesNow();
	const readable = hasSchemaVersion( styles );

	devices.forEach( ( device, index ) => {
		const media = mediaQueryFor( device );
		const bucketKey = deviceBucketKey( device );
		const cascade = cascadeDevices( devices, index );

		STATES.forEach( ( { key: state } ) => {
			let pairs = [];

			if ( readable ) {
				const props = readBucket( styles, bucketKey, state );
				if ( Object.keys( props ).length ) {
					// The border type in force from the rest of the cascade,
					// so a bucket that only changes width/colour keeps it
					// rather than falling back to `solid`.
					const inheritedBorderStyle =
						inheritedProp(
							styles,
							bucketKey,
							state,
							'borderStyle',
							cascade
						) || '';
					pairs = applyBackgroundReset(
						stateToPairs( props, '', inheritedBorderStyle ),
						state === '' && bucketKey === ''
					);
				}
			}

			// Alignment applies to the normal state, last so it beats a
			// `textAlign` style prop set at the same level.
			if ( state === '' ) {
				const align = alignmentFor( alignment, device.suffix || '' );
				if ( align ) {
					pairs = [ ...pairs, [ 'text-align', align ] ];
				}
			}

			const stringified = dedupePairs( pairs )
				.filter(
					( [ , value ] ) =>
						value !== '' && value !== null && value !== undefined
				)
				.map( ( [ prop, value ] ) => [
					String( prop ),
					String( value ),
				] );

			if ( stringified.length ) {
				rules.push( [ media, state, stringified ] );
			}
		} );
	} );

	return rules;
};

/**
 * FNV-1a 32-bit over the normalised rule list.
 *
 * Deliberately not md5: PHP has to compute the identical hash, and FNV-1a is a
 * handful of lines in both languages rather than a crypto dependency in the
 * editor bundle. Mirrors `AtomicStyles::style_hash()`.
 *
 * @param {Array} rules Normalised rules.
 * @return {string} Eight lowercase hex characters.
 */
export const styleHash = ( rules ) => {
	const json = JSON.stringify( rules );
	let hash = 2166136261;

	/* eslint-disable no-bitwise -- FNV-1a is defined in terms of XOR and an
	   unsigned shift; the PHP mirror does the same with & 0xFFFFFFFF, and both
	   have to agree bit for bit. */
	for ( let i = 0; i < json.length; i++ ) {
		hash ^= json.charCodeAt( i );
		hash = Math.imul( hash, 16777619 ) >>> 0;
	}
	/* eslint-enable no-bitwise */

	return hash.toString( 16 ).padStart( 8, '0' );
};

/**
 * The shared style class for a block's attributes, or '' when the styles
 * compile to nothing. Written into the markup at save time.
 *
 * @param {Object} styles    Stored styles object.
 * @param {Object} alignment The block's alignment attribute.
 * @return {string} `ablocks-s-{hash}`, or ''.
 */
export const styleClass = ( styles, alignment = {} ) => {
	const rules = compileRules( styles, alignment );
	return rules.length ? 'ablocks-s-' + styleHash( rules ) : '';
};

/**
 * Attribute that only the style-hash deprecation declares (see
 * `atomic-shared/deprecated.js`). It is sourced from the saved markup, so it
 * holds the class list the hash was saved with. The current block types never
 * declare it, so it is never present outside that deprecation.
 */
export const SAVED_STYLE_CLASS_ATTR = 'ablocksSavedStyleClass';

const SAVED_HASH = /(?:^|\s)(ablocks-s-[0-9a-z]+)(?=\s|$)/;

/**
 * The style class save() writes for a block.
 *
 * Normally the hash of the block's styles. Under the style-hash deprecation it
 * is instead the class the markup was saved with (or none, when it was saved
 * without one), which is what lets that deprecation accept markup whose only
 * difference is a hash computed against other breakpoint settings.
 *
 * @param {Object} attributes Block attributes.
 * @return {string} `ablocks-s-{hash}`, or ''.
 */
export const blockStyleClass = ( attributes = {} ) => {
	const saved = attributes[ SAVED_STYLE_CLASS_ATTR ];
	if ( typeof saved === 'string' ) {
		const match = saved.match( SAVED_HASH );
		return match ? match[ 1 ] : '';
	}
	return styleClass( attributes.styles || {}, attributes.alignment || {} );
};
