/**
 * Shared responsive-device state for the editor.
 *
 * Holds two things in a small data store so every control + the global switcher
 * stay in sync: the active *custom* device, and the full device list (Desktop +
 * built-ins + registered custom breakpoints). The device list is seeded from
 * the localized data and can be refreshed live after the editor breakpoint
 * modal saves — no reload needed.
 *
 * A non-Desktop native device chosen in WP's own preview switcher still wins;
 * otherwise the active custom device applies.
 */
import { createReduxStore, register, select, dispatch } from '@wordpress/data';
import {
	responsive_devices,
	breakpoint_mode,
	makeRequest,
	sortDevices,
	RESPONSIVE_STORE,
} from '@Utils/helper';

const DEFAULT_DEVICES = [
	{ id: 'Desktop', label: 'Desktop', suffix: '', width: 0, min: 0, max: 0 },
	{
		id: 'Tablet',
		label: 'Tablet',
		suffix: 'Tablet',
		width: 800,
		min: 0,
		max: 800,
	},
	{
		id: 'Mobile',
		label: 'Mobile',
		suffix: 'Mobile',
		width: 480,
		min: 0,
		max: 480,
	},
];

// Defined once in helper.js (the responsive value resolver shares them).
export { sortDevices, RESPONSIVE_STORE };

const INITIAL_DEVICES = sortDevices(
	Array.isArray( responsive_devices ) && responsive_devices.length
		? responsive_devices
		: DEFAULT_DEVICES
);

/** Whether breakpoint queries overlap (cascade) or are exclusive (strict). */
export const getBreakpointMode = () =>
	breakpoint_mode === 'strict' ? 'strict' : 'cascade';

export const NATIVE_DEVICE_IDS = [ 'Desktop', 'Tablet', 'Mobile' ];

// Native devices carry an icon; custom breakpoints fall back to a generic one.
export const deviceIcon = ( id ) => {
	if ( id === 'Tablet' ) {
		return 'tablet';
	}
	if ( id === 'Mobile' ) {
		return 'mobile';
	}
	return 'desktop';
};

( function ensureStore() {
	// Pro bundles its own copy of this module, so a flag kept in the module
	// cannot see the other copy's registration — ask the shared registry. A
	// duplicate `register()` does not throw either; it logs an error.
	if ( select( RESPONSIVE_STORE ) ) {
		return;
	}
	register(
		createReduxStore( RESPONSIVE_STORE, {
			reducer(
				state = { customDevice: null, devices: INITIAL_DEVICES },
				action
			) {
				switch ( action.type ) {
					case 'SET_CUSTOM_DEVICE':
						return { ...state, customDevice: action.device };
					case 'SET_DEVICES':
						return {
							...state,
							devices: sortDevices( action.devices ),
						};
					default:
						return state;
				}
			},
			actions: {
				setCustomDevice: ( device ) => ( {
					type: 'SET_CUSTOM_DEVICE',
					device,
				} ),
				setDevices: ( devices ) => ( {
					type: 'SET_DEVICES',
					devices,
				} ),
			},
			selectors: {
				getCustomDevice: ( state ) => state.customDevice,
				getDevices: ( state ) => state.devices,
			},
		} )
	);
} )();

/** Non-reactive read of the current device list. */
export const getDevicesNow = () => {
	const d = select( RESPONSIVE_STORE )?.getDevices?.();
	return Array.isArray( d ) && d.length ? d : INITIAL_DEVICES;
};

/**
 * Resolve a device id to its device object (or Desktop).
 *
 * @param {string} id Device id.
 * @return {Object} The matching device, or the base device.
 */
export const deviceById = ( id ) => {
	const devices = getDevicesNow();
	return devices.find( ( d ) => d.id === id ) || devices[ 0 ];
};

/**
 * The largest max-width bound narrower than `max`, or 0 if there is none.
 *
 * @param {number} max Upper bound to compare against.
 * @return {number} The next narrower max bound, or 0.
 */
const nextNarrowerMax = ( max ) =>
	getDevicesNow().reduce( ( best, d ) => {
		const dmax = d.max || 0;
		return dmax > 0 && dmax < max && dmax > best ? dmax : best;
	}, 0 );

/**
 * The single place the editor builds a media query — the mirror of PHP's
 * `Helper::breakpoint_media_query()`. Returns the complete `@media …` prelude,
 * or '' for the base device. Both bounds are honoured, so a min-only custom
 * breakpoint produces a real min-width query.
 *
 * @param {Object} device Device entry with `min` / `max` bounds.
 * @return {string} The `@media …` prelude, or '' for the base device.
 */
export const effectiveBounds = ( device ) => {
	const d = device || {};
	let min = d.min || 0;
	const max = d.max || 0;

	// Strict mode bounds a max-width breakpoint from below with the next
	// narrower one. A breakpoint that declares its own min is left alone.
	if ( getBreakpointMode() === 'strict' && max > 0 && min < 1 ) {
		const narrower = nextNarrowerMax( max );
		if ( narrower > 0 ) {
			min = narrower + 1;
		}
	}

	return { min, max };
};

/**
 * A width that stands in for a device when deciding what applies at it: its
 * upper bound if it has one, else its lower bound, else "very wide" for the
 * base device.
 *
 * @param {Object} device Device entry.
 * @return {number} Representative viewport width in px.
 */
export const representativeWidth = ( device ) => {
	const d = device || {};
	if ( d.max ) {
		return d.max;
	}
	if ( d.min ) {
		return d.min;
	}
	return 99999;
};

/**
 * The devices whose rules actually apply at a given width, widest-first — the
 * editor's stand-in for the CSS cascade, so the canvas can show one device's
 * effective look without emitting media queries.
 *
 * @param {number} width Viewport width in px.
 * @return {Array} Applicable device entries, widest-first.
 */
export const devicesApplyingAt = ( width ) =>
	getDevicesNow().filter( ( device ) => {
		const { min, max } = effectiveBounds( device );
		if ( ! min && ! max ) {
			return true; // base always applies
		}
		if ( min && width < min ) {
			return false;
		}
		if ( max && width > max ) {
			return false;
		}
		return true;
	} );

export const mediaQueryFor = ( device ) => {
	const { min, max } = effectiveBounds( device );

	if ( min < 1 && max < 1 ) {
		return '';
	}

	const parts = [];
	if ( min > 0 ) {
		parts.push( `(min-width:${ min }px)` );
	}
	if ( max > 0 ) {
		parts.push( `(max-width:${ max }px)` );
	}
	return parts.length ? `@media screen and ${ parts.join( ' and ' ) }` : '';
};

/**
 * Persist the custom-breakpoint list. The server returns the authoritative
 * device list, which we push into the store so every control updates live.
 *
 * @param {Array} list Raw custom-breakpoint items.
 * @return {Promise} Resolves with the server payload.
 */
export const saveBreakpoints = ( list ) =>
	makeRequest( {
		action: 'ablocks/breakpoints/save',
		breakpoints: JSON.stringify( list ),
	} ).then( ( res ) => {
		const data = res?.data?.data;
		if ( data && Array.isArray( data.devices ) ) {
			dispatch( RESPONSIVE_STORE ).setDevices( data.devices );
		}
		return data;
	} );

/** Fetch the stored custom-breakpoint list (raw items). */
export const loadBreakpoints = () =>
	makeRequest( { action: 'ablocks/breakpoints/get' } ).then(
		( res ) => res?.data?.data
	);
