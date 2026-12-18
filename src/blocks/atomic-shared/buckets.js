import { __ } from '@wordpress/i18n';
/**
 * The bucket namespace for the atomic `styles` attribute (JS side).
 *
 * Mirror of `includes/classes/style-buckets.php`. Where `styles-schema.js`
 * answers "which props exist and what CSS do they become", this answers "where
 * is a value stored and in what order does it emit".
 *
 * Shape (schema v3):
 *
 *   {
 *     v: 3,
 *     "":        { …props },                        // desktop, normal
 *     ":hover":  { …props },                        // desktop, hover
 *     "@tablet": { "": { …props }, ":hover": { … } } // tablet, per state
 *   }
 *
 * Two levels, never mixed: the top level is keyed by state OR breakpoint, and a
 * breakpoint's value is keyed by state only. Props never carry a device suffix —
 * the bucket key is the device — so registering a new breakpoint adds exactly
 * one key rather than one key per prop.
 */

/** Bumped only when the stored shape changes incompatibly. */
export const SCHEMA_VERSION = 3;

/** The key holding the schema version (not a bucket). */
export const VERSION_KEY = 'v';

/**
 * Interaction states, in emission order. The stored key IS the CSS
 * pseudo-selector, so no translation table is needed at compile time.
 * `:focus-visible` follows `:focus` so it wins where both are set.
 */
export const STATES = [
	{ key: '', label: __( 'Normal', 'ablocks' ) },
	{ key: ':hover', label: __( 'Hover', 'ablocks' ) },
	{ key: ':focus', label: __( 'Focus', 'ablocks' ) },
	{ key: ':focus-visible', label: __( 'Focus (keyboard)', 'ablocks' ) },
	{ key: ':active', label: __( 'Active', 'ablocks' ) },
];

export const isStateKey = ( k ) => k === '' || String( k ).startsWith( ':' );
export const isBreakpointKey = ( k ) => String( k ).startsWith( '@' );

/**
 * Reserved for class-driven states (`-current`, `-open`). Parsed and preserved
 * so they can be added later without a storage change; the compilers skip them.
 *
 * @param {string} k Bucket key.
 * @return {boolean} Whether the key is a reserved class-state bucket.
 */
export const isReservedKey = ( k ) => String( k ).startsWith( '-' );

/**
 * The bucket key for a responsive device entry. The base device has no key of
 * its own — its states live at the top level.
 *
 * @param {Object} device A device entry from the responsive device list.
 * @return {string} '' for the base device, else '@<lcfirst id>'.
 */
export const deviceBucketKey = ( device ) => {
	const d = device || {};
	if ( ! d.min && ! d.max ) {
		return '';
	}
	const id = String( d.id || '' );
	return '@' + id.charAt( 0 ).toLowerCase() + id.slice( 1 );
};

/** A styles object at the current schema version. */
export const emptyStyles = () => ( { [ VERSION_KEY ]: SCHEMA_VERSION } );

/**
 * Whether a stored styles object is readable by this compiler. An object
 * without the marker is treated as unreadable rather than interpreted, so a
 * pre-v3 shape can never be half-compiled into wrong CSS.
 *
 * @param {Object} styles Stored styles object.
 * @return {boolean} Whether the object carries the current schema version.
 */
export const hasSchemaVersion = ( styles ) =>
	!! styles &&
	typeof styles === 'object' &&
	Number( styles[ VERSION_KEY ] ) === SCHEMA_VERSION;

/**
 * Every non-empty (device, state, props) triple in canonical emission order:
 * devices widest-first (the order the device list is already sorted in), and
 * within a device, states in `STATES` order.
 *
 * Reserved `-` buckets are skipped — they are storage-only this release.
 *
 * @param {Object} styles  Stored styles object.
 * @param {Array}  devices Ordered responsive device list.
 * @return {Array} `{ device, state, props }` entries.
 */
export const orderedBuckets = ( styles, devices ) => {
	const out = [];
	if ( ! hasSchemaVersion( styles ) ) {
		return out;
	}

	( devices || [] ).forEach( ( device ) => {
		const key = deviceBucketKey( device );
		const level = key === '' ? styles : styles[ key ];
		if ( ! level || typeof level !== 'object' ) {
			return;
		}

		STATES.forEach( ( { key: state } ) => {
			const props = level[ state ];
			if (
				props &&
				typeof props === 'object' &&
				Object.keys( props ).length
			) {
				out.push( { device, state, props } );
			}
		} );
	} );

	return out;
};

/**
 * Read one bucket's own props (no inheritance) — what this device/state
 * actually overrides, as opposed to what it renders as.
 *
 * @param {Object} styles Stored styles object.
 * @param {string} bucket Breakpoint bucket key ('' for base).
 * @param {string} state  State key.
 * @return {Object} The bucket's props, or an empty object.
 */
export const readBucket = ( styles, bucket, state ) => {
	if ( ! styles || typeof styles !== 'object' ) {
		return {};
	}
	const level = bucket === '' ? styles : styles[ bucket ];
	const props = level && typeof level === 'object' ? level[ state ] : null;
	return props && typeof props === 'object' ? props : {};
};

/**
 * Write one bucket's props, creating the level on the way down. Returns a new
 * styles object; the caller prunes before saving.
 *
 * @param {Object} styles Stored styles object.
 * @param {string} bucket Breakpoint bucket key ('' for base).
 * @param {string} state  State key.
 * @param {Object} props  The bucket's new props.
 * @return {Object} A new styles object.
 */
export const writeBucket = ( styles, bucket, state, props ) => {
	const next = { ...( styles || {} ), [ VERSION_KEY ]: SCHEMA_VERSION };
	if ( bucket === '' ) {
		next[ state ] = props;
		return next;
	}
	next[ bucket ] = { ...( next[ bucket ] || {} ), [ state ]: props };
	return next;
};

/**
 * One state's effective props at a device, by merging that state's bucket from
 * every device that applies there, widest-first so narrower wins.
 *
 * This is the editor's stand-in for the CSS cascade: the canvas renders one
 * device with no media queries, so the props have to be flattened up front.
 * The frontend does the opposite — it emits each bucket's overrides and lets
 * the cascade combine them.
 *
 * @param {Object} styles            Stored styles object.
 * @param {Array}  applicableDevices Devices that apply, widest-first.
 * @param {string} state             State key.
 * @return {Object} The merged props for that state.
 */
export const mergeStateProps = ( styles, applicableDevices, state ) => {
	let out = {};
	( applicableDevices || [] ).forEach( ( device ) => {
		const props = readBucket( styles, deviceBucketKey( device ), state );
		const typography = props.typography
			? mergeTypography( out.typography, props.typography )
			: out.typography;
		// Same reasoning as typography: a Dimensions object (margin/padding)
		// holds four independent sides, and the frontend cascades them as four
		// independent longhands. Replacing the whole object here — as every
		// other (scalar/Range) prop correctly does — made a Tablet override of
		// just one side wipe the other three sides Desktop had set, because
		// this merge (unlike the frontend's per-bucket CSS) flattens every
		// applicable device into one object before the Spacing panel ever
		// compiles it.
		const margin = props.margin
			? mergeDimensions( out.margin, props.margin )
			: out.margin;
		const padding = props.padding
			? mergeDimensions( out.padding, props.padding )
			: out.padding;
		out = { ...out, ...props };
		if ( typography ) {
			out.typography = typography;
		}
		if ( margin ) {
			out.margin = margin;
		}
		if ( padding ) {
			out.padding = padding;
		}
	} );
	return out;
};

/**
 * The four sides a Dimensions object (margin/padding) resolves to, honouring
 * `isLinked`/`common` the same way the Spacing panel and the CSS compiler do.
 *
 * @param {Object} v A stored Dimensions object.
 * @return {Object} `{ side: value, sideUnit: unit }` for every side actually set.
 */
const dimensionSides = ( v ) => {
	if ( ! v || typeof v !== 'object' ) {
		return {};
	}
	const linked = v.isLinked !== false;
	const unit = v.unit || 'px';
	const out = {};
	[ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
		const value = linked ? v.common : v[ side ];
		if ( value === undefined || value === '' ) {
			return;
		}
		out[ side ] = value;
		out[ side + 'Unit' ] = linked ? unit : v[ side + 'Unit' ] || unit;
	} );
	return out;
};

/**
 * Lay a narrower bucket's margin/padding over a wider one's, side by side —
 * the Dimensions counterpart of `mergeTypography()`.
 *
 * Both sides are resolved through `isLinked`/`common` first (so a linked
 * Desktop value and an unlinked Tablet override combine correctly) and the
 * result is always returned unlinked, one entry per side actually set —
 * mirroring the four independent longhands (`margin-top`, `margin-right`…)
 * the frontend cascade already combines this way.
 *
 * @param {Object} wider    The Dimensions object already in force.
 * @param {Object} narrower The Dimensions object the narrower bucket stores.
 * @return {Object|undefined} The merged Dimensions object, or undefined if neither side sets anything.
 */
export const mergeDimensions = ( wider, narrower ) => {
	const sides = { ...dimensionSides( wider ), ...dimensionSides( narrower ) };
	if ( ! Object.keys( sides ).length ) {
		return undefined;
	}
	return { isLinked: false, ...sides };
};

/**
 * Lay a narrower bucket's `typography` over a wider one's, member by member.
 *
 * The frontend emits each bucket's typography as its own declarations and the
 * cascade keeps whatever a narrower bucket does not restate — so a Tablet
 * font size still renders in the Desktop font family. Replacing the whole
 * object dropped the family and weight from the canvas the moment a single
 * member was set on a narrower device.
 *
 * A measurement set without its unit takes the compiler's default unit rather
 * than the wider bucket's, which is what the frontend declaration carries.
 *
 * @param {Object} wider    The typography already in force.
 * @param {Object} narrower The typography the narrower bucket stores.
 * @return {Object} The merged typography.
 */
export const mergeTypography = ( wider, narrower ) => {
	const out = { ...( wider || {} ) };
	Object.keys( narrower || {} ).forEach( ( key ) => {
		const value = narrower[ key ];
		if ( value === undefined || value === '' ) {
			return;
		}
		out[ key ] = value;
		if ( ! /Unit$/.test( key ) && ! ( `${ key }Unit` in narrower ) ) {
			delete out[ `${ key }Unit` ];
		}
	} );
	return out;
};

/**
 * The typography members a device/state inherits, not counting its own.
 *
 * `resolveProp()` answers for a whole prop and stops at the first bucket that
 * stores ANY typography, which is the wrong question for an object whose
 * members inherit one by one. Used to show, on a narrower device, the values
 * actually in force instead of empty fields.
 *
 * @param {Object} styles            Stored styles object.
 * @param {string} bucket            Breakpoint bucket key ('' for base).
 * @param {string} state             State key.
 * @param {Array}  applicableDevices Devices applying here, widest-first.
 * @return {Object} Inherited typography members.
 */
export const inheritedTypography = (
	styles,
	bucket,
	state,
	applicableDevices
) => {
	const chain = [];
	for ( const b of resolveBuckets( bucket, applicableDevices ) ) {
		for ( const s of state === '' ? [ '' ] : [ state, '' ] ) {
			if ( b !== bucket || s !== state ) {
				chain.push( readBucket( styles, b, s ).typography );
			}
		}
	}
	// Nearest first going in; merge from the far end so the nearest wins.
	return chain
		.reverse()
		.reduce( ( acc, t ) => ( t ? mergeTypography( acc, t ) : acc ), {} );
};

/**
 * The margin/padding sides a device/state inherits, not counting its own —
 * the Dimensions counterpart of `inheritedTypography()`.
 *
 * Used to show, on a narrower device, the per-side values actually in force
 * as a placeholder — so an untouched Tablet field reads as "10px, inherited
 * from Desktop" instead of looking like the value was lost, and a Mobile
 * field left blank after a Tablet override shows THAT value rather than
 * skipping straight to Desktop's.
 *
 * @param {Object} styles            Stored styles object.
 * @param {string} bucket            Breakpoint bucket key ('' for base).
 * @param {string} state             State key.
 * @param {string} prop              'margin' or 'padding'.
 * @param {Array}  applicableDevices Devices applying here, widest-first.
 * @return {Object} Inherited sides, e.g. `{ top, topUnit, right, rightUnit… }`.
 */
export const inheritedDimension = (
	styles,
	bucket,
	state,
	prop,
	applicableDevices
) => {
	const chain = [];
	for ( const b of resolveBuckets( bucket, applicableDevices ) ) {
		for ( const s of state === '' ? [ '' ] : [ state, '' ] ) {
			if ( b !== bucket || s !== state ) {
				chain.push( readBucket( styles, b, s )[ prop ] );
			}
		}
	}
	// Nearest first going in; merge from the far end so the nearest wins.
	return (
		chain
			.reverse()
			.reduce( ( acc, v ) => ( v ? mergeDimensions( acc, v ) : acc ), undefined ) || {}
	);
};

/**
 * The resolved value of one prop for a device/state: what this device actually
 * renders as, as opposed to what it overrides itself.
 *
 * Walks the devices that apply here from nearest to widest, trying each one's
 * own state before its normal state, and ending at the base bucket. Pass the
 * device list to get that walk — see resolveBuckets() for what happens without
 * it, and why a Tablet value used to be invisible from Mobile.
 *
 * This is the editor-only half of the documented compiler difference — the
 * frontend emits per-bucket overrides and lets the CSS cascade do this instead.
 *
 * @param {Object} styles            Stored styles object.
 * @param {string} bucket            Breakpoint bucket key ('' for base).
 * @param {string} state             State key.
 * @param {string} prop              Prop name.
 * @param {Array}  applicableDevices Devices applying here, widest-first.
 * @return {*} The resolved value, or undefined.
 */
export const resolveProp = (
	styles,
	bucket,
	state,
	prop,
	applicableDevices
) => {
	for ( const b of resolveBuckets( bucket, applicableDevices ) ) {
		for ( const s of state === '' ? [ '' ] : [ state, '' ] ) {
			const value = readBucket( styles, b, s )[ prop ];
			if ( value !== undefined && value !== '' ) {
				return value;
			}
		}
	}
	return undefined;
};

/**
 * What a device/state inherits for one prop — resolveProp() minus the bucket's
 * own value.
 *
 * Two differences matter for a placeholder. The active bucket/state is skipped,
 * so the answer is "what shows if I store nothing here". And a value with no
 * content is stepped over: clearing a Range field leaves `{ valueUnit }` behind
 * (the pruner keeps a lone unit on purpose), which resolveProp() takes as a
 * value and so hides the wider device's measurement behind it.
 *
 * @param {Object} styles            Stored styles object.
 * @param {string} bucket            Breakpoint bucket key ('' for base).
 * @param {string} state             State key.
 * @param {string} prop              Prop name.
 * @param {Array}  applicableDevices Devices applying here, widest-first.
 * @return {*} The inherited value, or undefined.
 */
export const inheritedProp = (
	styles,
	bucket,
	state,
	prop,
	applicableDevices
) => {
	for ( const b of resolveBuckets( bucket, applicableDevices ) ) {
		for ( const s of state === '' ? [ '' ] : [ state, '' ] ) {
			if ( b === bucket && s === state ) {
				continue;
			}
			const value = readBucket( styles, b, s )[ prop ];
			if ( hasValue( value ) ) {
				return value;
			}
		}
	}
	return undefined;
};

/**
 * The buckets to consult for one device, nearest first.
 *
 * Without a device list this can only manage "this bucket, then the base one" —
 * which is all it ever did, and the reason a value set on Tablet was invisible
 * from Mobile: the walk stepped straight past `@tablet` to the base bucket, so
 * a narrower device reported the DESKTOP value as the one it inherits. The
 * device list closes that gap, and closes it correctly for both breakpoint
 * modes: `devicesApplyingAt()` already excludes a wider breakpoint in strict
 * mode, where each one stands alone and nothing should be inherited from it.
 *
 * @param {string} bucket            The bucket being resolved for.
 * @param {Array}  applicableDevices Devices applying at that one, widest-first.
 * @return {Array} Bucket keys to try, nearest first.
 */
const resolveBuckets = ( bucket, applicableDevices ) => {
	if ( ! Array.isArray( applicableDevices ) || ! applicableDevices.length ) {
		return bucket === '' ? [ '' ] : [ bucket, '' ];
	}

	// Widest-first going in; resolving wants the narrowest match to win.
	const out = [ bucket ];
	[ ...applicableDevices ]
		.reverse()
		.map( deviceBucketKey )
		.forEach( ( b ) => {
			if ( ! out.includes( b ) ) {
				out.push( b );
			}
		} );
	if ( ! out.includes( '' ) ) {
		out.push( '' );
	}
	return out;
};

/**
 * Bookkeeping members that are present even when nothing has been entered.
 *
 * A Range stores its unit before it has a measurement, and a Dimensions object
 * stores `isLinked` from the moment the control renders — counting either as
 * "has a value" would light every panel's indicator on a block nobody has
 * styled.
 *
 * @param {string} key Member name.
 * @return {boolean} Whether the member is bookkeeping rather than a value.
 */
export const isBookkeeping = ( key ) =>
	key === 'isLinked' || key === 'unit' || /Unit$/.test( key );

/**
 * Whether a stored value counts as set.
 *
 * @param {*} value Stored value.
 * @return {boolean} Whether anything was actually entered.
 */
export const hasValue = ( value ) => {
	if ( value === undefined || value === null || value === '' ) {
		return false;
	}
	// `false` is how a toggle stores "off", which is not a setting.
	if ( value === false ) {
		return false;
	}
	if ( Array.isArray( value ) ) {
		return value.length > 0;
	}
	if ( typeof value === 'object' ) {
		return Object.keys( value ).some(
			( key ) => ! isBookkeeping( key ) && hasValue( value[ key ] )
		);
	}
	return true;
};

/**
 * Whether any of `props` carries a value in ANY bucket of a styles object.
 *
 * Deliberately across every device and state rather than just the bucket being
 * edited: the indicator answers "is there anything saved in this panel", so a
 * hover colour or a tablet override has to light it up even while you are
 * looking at desktop/normal.
 *
 * @param {Object} styles Stored styles object.
 * @param {Array}  props  Prop names the panel owns.
 * @return {boolean} Whether the panel holds anything.
 */
/**
 * Whether one interaction state holds anything, at any device.
 *
 * The state switcher ticks the state you are LOOKING at, which says nothing
 * about which ones you have actually styled — so a hover colour set last week
 * was indistinguishable from an untouched state, on a menu of five.
 *
 * @param {Object} styles Stored styles object.
 * @param {string} state  State key ('' for Normal).
 * @return {boolean} Whether that state carries a value somewhere.
 */
export const stateHasStyles = ( styles, state ) => {
	if ( ! styles || typeof styles !== 'object' ) {
		return false;
	}

	const bucketHas = ( bucket ) =>
		!! bucket &&
		typeof bucket === 'object' &&
		Object.keys( bucket ).some( ( prop ) => hasValue( bucket[ prop ] ) );

	return Object.keys( styles ).some( ( key ) => {
		if ( key === VERSION_KEY ) {
			return false;
		}
		if ( isBreakpointKey( key ) ) {
			const level = styles[ key ];
			return (
				!! level &&
				typeof level === 'object' &&
				bucketHas( level[ state ] )
			);
		}
		return key === state && bucketHas( styles[ key ] );
	} );
};

/**
 * Whether a styles object holds anything at all — used to mark a global class
 * that has been styled apart from one that is still empty.
 *
 * @param {Object} styles Stored styles object.
 * @return {boolean} Whether anything is set.
 */
export const hasAnyStyles = ( styles ) =>
	STATES.some( ( { key } ) => stateHasStyles( styles, key ) );

export const stylesUseAny = ( styles, props ) => {
	if ( ! styles || typeof styles !== 'object' || ! props?.length ) {
		return false;
	}

	const bucketHas = ( bucket ) =>
		!! bucket &&
		typeof bucket === 'object' &&
		props.some( ( prop ) => hasValue( bucket[ prop ] ) );

	return Object.keys( styles ).some( ( key ) => {
		if ( key === VERSION_KEY ) {
			return false;
		}
		if ( isBreakpointKey( key ) ) {
			const level = styles[ key ];
			return (
				!! level &&
				typeof level === 'object' &&
				Object.keys( level ).some( ( state ) =>
					bucketHas( level[ state ] )
				)
			);
		}
		return bucketHas( styles[ key ] );
	} );
};
