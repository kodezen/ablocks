import DOMPurify from 'dompurify';
import { useLocation } from 'react-router-dom';
import { dateI18n } from '@wordpress/date';
import { __ } from '@wordpress/i18n';
import { select } from '@wordpress/data';
import { addAction } from '@wordpress/hooks';
import axios from 'axios';
import _ from 'lodash';
export const {
	ajax_url,
	namespace,
	plugin_root_path,
	plugin_root_url,
	is_pro,
	route_path,
	menu,
	nonce,
	addons,
	ablocks_nonce,
	rest_url,
	toplevel_menu_icon_url,
	third_party_plugin_status,
	settings,
	site_url,
	blocks_status,
	theme_builder,
	cookie_consent,
	admin_url,
	is_fse_theme,
	post_types,
	breakpoints,
	responsive_devices,
	breakpoint_mode,
	permissions,
	is_admin_user,
} = window.ABlocksGlobal ?? {};

/** Data store holding the active custom device and the live device list. */
export const RESPONSIVE_STORE = 'ablocks/responsive';

const BUILTIN_DEVICES = [
	{ id: 'Desktop', suffix: '', width: 0, min: 0, max: 0 },
	{ id: 'Tablet', suffix: 'Tablet', width: 800, min: 0, max: 800 },
	{ id: 'Mobile', suffix: 'Mobile', width: 480, min: 0, max: 480 },
];

/**
 * Base first, then widest-first — the mirror of PHP's
 * `Helper::sort_responsive_devices()`. Ordering is precedence: narrower
 * breakpoints emit later and therefore win in cascade mode.
 *
 * @param {Array} list Device entries.
 * @return {Array} Ordered device entries.
 */
export const sortDevices = ( list ) =>
	[ ...( list || [] ) ].sort( ( a, b ) => {
		const isBase = ( d ) => ! d.min && ! d.max;
		if ( isBase( a ) !== isBase( b ) ) {
			return isBase( a ) ? -1 : 1;
		}
		const cmp = ( b.width || 0 ) - ( a.width || 0 );
		return cmp !== 0 ? cmp : String( a.id ).localeCompare( String( b.id ) );
	} );

/**
 * The current device list: the live store (refreshed when the breakpoint
 * manager saves, so a breakpoint added this session counts), else the
 * localized list, else the built-in three. Read lazily — the store module
 * imports this file, so importing it back would be circular.
 *
 * @return {Array} Device entries, unsorted.
 */
export const getDeviceList = () => {
	const live = select( RESPONSIVE_STORE )?.getDevices?.();
	if ( Array.isArray( live ) && live.length ) {
		return live;
	}
	return Array.isArray( responsive_devices ) && responsive_devices.length
		? responsive_devices
		: BUILTIN_DEVICES;
};

/**
 * The devices a device inherits from, nearest first, ending with Desktop ('').
 *
 * A wider device is an ancestor only when its range contains the device's own
 * width — exactly when the frontend cascade would apply its rule there — so a
 * min-only breakpoint (≥1400) or a band (900–1200) is never inherited by
 * Tablet. With the built-in three this is Tablet ← Desktop, Mobile ← Tablet.
 * Desktop has no ancestors; an unknown suffix (e.g. the generator's phantom
 * probe) inherits Desktop only.
 *
 * @param {string} device Device suffix ('' | 'Desktop' | 'Tablet' | 'Bp…').
 * @return {string[]} Ancestor suffixes, nearest first.
 */
export const getDeviceAncestors = ( device ) => {
	const target = device === 'Desktop' ? '' : device || '';
	if ( ! target ) {
		return [];
	}
	const devices = sortDevices( getDeviceList() );
	const idx = devices.findIndex( ( d ) => d.suffix === target );
	if ( idx === -1 ) {
		return [ '' ];
	}
	const ancestors = [];
	for ( let i = idx - 1; i >= 0; i-- ) {
		if ( ! devices[ i ].min && ! devices[ i ].max ) {
			continue; // the base is always last
		}
		if ( breakpointContains( devices[ i ], devices[ idx ] ) ) {
			ancestors.push( devices[ i ].suffix );
		}
	}
	ancestors.push( '' );
	return ancestors;
};

/**
 * Whether breakpoint `outer`'s range contains breakpoint `inner`, judged at
 * `inner`'s own width (its max, else its min) — i.e. whether `outer`'s rule
 * still applies where `inner` starts. The base device contains everything.
 * Mirror of PHP `Helper::breakpoint_contains()`; shared by inheritance and
 * CSS dedupe.
 *
 * @param {Object} outer Breakpoint with `min` / `max` bounds.
 * @param {Object} inner Breakpoint with `min` / `max` bounds.
 * @return {boolean} True when outer applies at inner's width.
 */
export const breakpointContains = ( outer, inner ) => {
	const oMin = Number( outer?.min ) || 0;
	const oMax = Number( outer?.max ) || 0;
	const width = Number( inner?.max ) || Number( inner?.min ) || 0;
	return ( ! oMin || width >= oMin ) && ( ! oMax || width <= oMax );
};

/**
 * Walk a device and its ancestors, returning the first value `readAt` reports
 * as set (see `hasValue()`: 0 and '0' are set; '', blanks, null, undefined,
 * empty objects are not). `readAt( suffix )` lets controls with composite
 * schemas (e.g. dimensions' common/side keys) share the same walk.
 *
 * Pass `{ includeSelf: false }` to get only what the device inherits.
 *
 * @param {string}   device                     Device suffix.
 * @param {Function} readAt                     Reads the value stored at a suffix.
 * @param {Object}   [options]                  Options.
 * @param {boolean}  [options.includeSelf=true] Include the device's own value.
 * @return {*} The resolved value, or undefined when nothing is set.
 */
export const resolveResponsive = (
	device,
	readAt,
	{ includeSelf = true } = {}
) => {
	const target = device === 'Desktop' ? '' : device || '';
	const suffixes = includeSelf
		? [ target, ...getDeviceAncestors( target ) ]
		: getDeviceAncestors( target );
	for ( const suffix of suffixes ) {
		const value = readAt( suffix );
		if ( hasValue( value ) ) {
			return value;
		}
	}
	return undefined;
};

/**
 * Ordered responsive device suffixes, widest → narrowest (Desktop base first).
 * Sourced from the localized device list (Desktop + built-ins + registered
 * custom breakpoints); falls back to the built-in three. Width order only —
 * inheritance uses `getDeviceAncestors()`, which also checks containment.
 */
export const getDeviceChain = () => {
	const list =
		Array.isArray( responsive_devices ) && responsive_devices.length
			? responsive_devices
			: [
					{ suffix: '', width: 0 },
					{ suffix: 'Tablet', width: 800 },
					{ suffix: 'Mobile', width: 480 },
			  ];
	return [ ...list ]
		.sort( ( a, b ) => {
			const aw = a.width > 0 ? a.width : Infinity; // Desktop (0) = widest
			const bw = b.width > 0 ? b.width : Infinity;
			return bw - aw;
		} )
		.map( ( d ) => d.suffix );
};

export const API = axios.create( {
	baseURL: rest_url,
	headers: {
		'content-type': 'application/json',
		'X-WP-Nonce': nonce,
		'Cache-Control': 'no-cache', // Prevent caching
	},
} );

/**
 * Get global settings data (own properties only).
 * @param {string} [path]         Dot notation path for nested objects/arrays.
 * @param {*}      [defaultValue] Value to return if path is not found.
 * @return {*} The value at the path or defaultValue / full StoreEngineGlobal object.
 */
export function getSeGlobal( path, defaultValue ) {
	const root = window.ABlocksGlobal;
	if ( ! path ) {
		return root;
	}

	const value = path.split( '.' ).reduce( ( obj, key ) => {
		if ( obj === undefined || obj === null ) {
			return undefined;
		}

		// Only access own properties
		return hasOwnProperty.call( obj, key ) ? obj[ key ] : undefined;
	}, root );

	return value === undefined ? defaultValue : value;
}

export const generateSlug = ( value ) => {
	return value
		.toLowerCase()
		.replace( /\s+/g, '-' )
		.replace( /[^a-z0-9-]/g, '' );
};

export const getResponsiveValue = (
	attribute,
	attributeObjectKey,
	device,
	attributeDefaultValue = {}
) => {
	// A device's own value, else the nearest containing wider device's (see
	// getDeviceAncestors()). Stored values win over declared defaults per device.
	const value = resolveResponsive( device, ( suffix ) =>
		hasValue( attribute?.[ attributeObjectKey + suffix ] )
			? attribute[ attributeObjectKey + suffix ]
			: attributeDefaultValue?.[ attributeObjectKey + suffix ]
	);
	return value === undefined ? false : value;
};

/**
 * What a device inherits for a key, ignoring its own value — the value a
 * control shows as its placeholder / pre-selection when the device is unset.
 *
 * @param {Object} attribute             Control value.
 * @param {string} attributeObjectKey    Member name without device suffix.
 * @param {string} device                Device suffix.
 * @param {Object} attributeDefaultValue Declared defaults.
 * @return {*} The inherited value, or undefined when nothing is inherited.
 */
export const getInheritedResponsiveValue = (
	attribute,
	attributeObjectKey,
	device,
	attributeDefaultValue = {}
) =>
	resolveResponsive(
		device,
		( suffix ) =>
			hasValue( attribute?.[ attributeObjectKey + suffix ] )
				? attribute[ attributeObjectKey + suffix ]
				: attributeDefaultValue?.[ attributeObjectKey + suffix ],
		{ includeSelf: false }
	);

export const objectUniqueCheck = ( defaultObject, savedObject ) => {
	const changes = {};
	Object.keys( savedObject ).forEach( ( key ) => {
		if ( ! _.isEqual( defaultObject[ key ], savedObject[ key ] ) ) {
			changes[ key ] = savedObject[ key ];
		}
	} );
	return changes;
};

export const getDefaultValueByAttributeName = (
	attributeObject = {},
	attributeName = ''
) => {
	const attribute = attributeObject[ attributeName ];
	return attribute?.default ?? attributeObject;
};

export const getAddonActiveStatus = ( allAddons, addonName, isPro = false ) => {
	// if pro is inactive
	if ( isPro && ! is_pro ) {
		return false;
	}
	if ( allAddons[ addonName ] ) {
		return allAddons[ addonName ] === true;
	}
	return false;
};

export const dateOptions = [
	{ value: 'M j, Y', label: dateI18n( 'M j, Y', new Date() ) },
	{ value: 'F j, Y', label: dateI18n( 'F j, Y', new Date() ) },
	{ value: 'm/d/Y', label: dateI18n( 'm/d/Y', new Date() ) },
	{ value: 'm-d-Y', label: dateI18n( 'm-d-Y', new Date() ) },
	{ value: 'm.d.Y', label: dateI18n( 'm.d.Y', new Date() ) },
	{ value: 'd M Y', label: dateI18n( 'd M Y', new Date() ) },
	{ value: 'd F Y', label: dateI18n( 'd F Y', new Date() ) },
	{ value: 'd-m-Y', label: dateI18n( 'd-m-Y', new Date() ) },
	{ value: 'd.m.Y', label: dateI18n( 'd.m.Y', new Date() ) },
	{ value: 'd/m/Y', label: dateI18n( 'd/m/Y', new Date() ) },
	{ value: 'Y-m-d', label: dateI18n( 'Y-m-d', new Date() ) },
	{ value: 'Y.m.d', label: dateI18n( 'Y.m.d', new Date() ) },
	{ value: 'Y/m/d', label: dateI18n( 'Y/m/d', new Date() ) },
	{ value: 'M, Y', label: dateI18n( 'M, Y', new Date() ) },
	{ value: 'M Y', label: dateI18n( 'M Y', new Date() ) },
	{ value: 'F, Y', label: dateI18n( 'F, Y', new Date() ) },
	{ value: 'F Y', label: dateI18n( 'F Y', new Date() ) },
	{
		value: 'custom',
		label: __( 'Normal Text', 'ablocks' ),
	},
];

export const getRenderDomElement = ( selector, childSelector = null ) => {
	let domElement = document.querySelector( selector );
	if ( domElement ) {
		if ( childSelector ) {
			return domElement.querySelector( childSelector );
		}
		return domElement; // Return the element itself if no childSelector provided
	}
	const editorCanvas = document.querySelector(
		'iframe[name="editor-canvas"]'
	);
	if ( editorCanvas && editorCanvas.contentDocument ) {
		domElement = editorCanvas.contentDocument.querySelector( selector );
		if ( childSelector ) {
			return domElement?.querySelector( childSelector );
		}
		return domElement; // Return the element itself if no childSelector provided
	}

	return null; // Return null if no element found
};

export const getUnit = ( attributeValue, device = '' ) => {
	return getResponsiveValue( attributeValue, 'unit', device );
};

/**
 * Whether a device suffix is a custom breakpoint (`Bp…`, or the generator's
 * phantom probe) rather than one of the built-in devices.
 *
 * @param {string} device Device suffix.
 * @return {boolean} True for a non-native, non-empty suffix.
 */
export const isCustomDeviceSuffix = ( device ) =>
	!! device && ! [ 'Desktop', 'Tablet', 'Mobile' ].includes( device );

/**
 * JS mirror of PHP `ControlBaseAbstract::responsive_defaults()` for one
 * device. Control defaults only declare the Tablet/Mobile suffixes, so a
 * custom breakpoint reads `isLinked…` / `common…` as undefined and takes the
 * wrong branch. Copies each `<base>Tablet` default ("nothing overridden here")
 * onto `<base><device>`. Native devices get `defaults` back unchanged.
 *
 * @param {Object} defaults Responsive defaults of a control.
 * @param {string} device   Device suffix.
 * @return {Object} Defaults covering the device suffix.
 */
export const withCustomDeviceDefaults = ( defaults, device ) => {
	if ( ! isCustomDeviceSuffix( device ) ) {
		return defaults;
	}
	const extended = { ...defaults };
	Object.keys( defaults ).forEach( ( key ) => {
		if ( key.endsWith( 'Tablet' ) ) {
			const deviceKey = key.slice( 0, -6 ) + device;
			if ( ! ( deviceKey in extended ) ) {
				extended[ deviceKey ] = defaults[ key ];
			}
		}
	} );
	return extended;
};

/**
 * Resolve a control's unit for a device: its own unit key, else the unit of
 * the nearest containing wider device (custom breakpoints included), else
 * Desktop's. With only the built-in devices this is exactly the old
 * unit/unitTablet/unitMobile cascade.
 *
 * @param {Object} value   Control value (merged with defaults).
 * @param {string} unitKey Unit member name without suffix, e.g. 'unitWidth'.
 * @param {string} device  Device suffix.
 * @return {string|boolean} The unit, or false when none is stored.
 */
export const getDeviceUnit = ( value, unitKey, device = '' ) =>
	getResponsiveValue( value, unitKey, device );

export const noop = () => {};

export const useQuery = () => {
	return new URLSearchParams( useLocation().search );
};

/*
 * The aBlocks ajax nonce.
 *
 * `ablocks_nonce` above is the value printed at page load. Nonces expire (12–24h)
 * and die with the login session, so a tab left open used to 403 on every
 * aBlocks request — most visibly global-class edits, the only style edits that
 * do not ride the post's REST save. Requests read the current value from here;
 * heartbeat renews it and a stale-nonce rejection recovers it once, the same
 * two layers core gives wp_rest.
 */
export const getAblocksNonce = () =>
	window.ABlocksGlobal?.ablocks_nonce ?? ablocks_nonce;

export const setAblocksNonce = ( value ) => {
	if ( ! value ) {
		return;
	}
	window.ABlocksGlobal = window.ABlocksGlobal || {};
	window.ABlocksGlobal.ablocks_nonce = value;
};

// helper.js is bundled into several entry points; listen once per page.
if ( typeof window !== 'undefined' && ! window.__ablocksNonceHeartbeat ) {
	window.__ablocksNonceHeartbeat = true;
	addAction( 'heartbeat.tick', 'ablocks/refresh-nonce', ( response ) =>
		setAblocksNonce( response?.ablocks_nonce )
	);
}

/**
 * Whether a request was rejected for its nonce, in either shape aBlocks uses:
 * `check_ajax_referer()` answers `wp_die( -1, 403 )`, while handlers built on
 * AbstractRequestHandler send a JSON error coded `invalid_nonce`. A failed
 * capability check (`forbidden`, `forbidden_action`) is neither, and must not
 * be retried.
 *
 * @param {number} status HTTP status.
 * @param {*}      body   Response body (parsed or text).
 * @return {boolean} Whether the request was rejected for its nonce.
 */
const isStaleNonce = ( status, body ) => {
	if ( 403 === status && '-1' === String( body ).trim() ) {
		return true;
	}
	if ( ! body || false !== body.success ) {
		return false;
	}
	const errors = Array.isArray( body.data ) ? body.data : [ body.data ];
	return errors.some( ( error ) => 'invalid_nonce' === error?.code );
};

let nonceRefresh = null;

/**
 * Fetch a fresh nonce, sharing one request between concurrent callers.
 *
 * @return {Promise<boolean>} Whether a new nonce was stored.
 */
const refreshAblocksNonce = () => {
	if ( ! nonceRefresh ) {
		const form_data = new FormData();
		form_data.append( 'action', 'ablocks/refresh_nonce' );
		nonceRefresh = fetch( ajax_url, { method: 'POST', body: form_data } )
			.then( ( response ) => ( response.ok ? response.json() : null ) )
			.then( ( json ) => {
				const fresh = json?.success ? json.data?.nonce : null;
				setAblocksNonce( fresh );
				return !! fresh;
			} )
			.catch( () => false )
			.finally( () => {
				nonceRefresh = null;
			} );
	}
	return nonceRefresh;
};

const buildFormData = ( payload, isRaw ) => {
	const form_data = new FormData();
	form_data.append( 'security', getAblocksNonce() );

	Object.entries( payload ).forEach( ( [ key, value ] ) => {
		if ( ! isRaw && typeof value === 'object' && value !== null ) {
			form_data.append( key, JSON.stringify( value ) );
		} else {
			form_data.append( key, value );
		}
	} );
	return form_data;
};

const fetchRequest = async ( payload, isRaw ) => {
	const response = await fetch( ajax_url, {
		method: 'POST',
		body: buildFormData( payload, isRaw ),
	} );

	const contentType = response.headers.get( 'Content-Type' ) || '';
	if ( contentType.includes( 'application/json' ) ) {
		const data = await response.json();
		return { status: response.status, data };
	}
	const text = await response.text();
	return { status: response.status, data: text };
};

export const makeRequestByFetchAPI = async ( payload = {}, isRaw = false ) => {
	try {
		const result = await fetchRequest( payload, isRaw );
		if (
			isStaleNonce( result.status, result.data ) &&
			( await refreshAblocksNonce() )
		) {
			return await fetchRequest( payload, isRaw );
		}
		return result;
	} catch ( error ) {
		return { status: 0, error: error.message };
	}
};

export const makeRequest = async ( payload = {}, isRaw = false ) => {
	const send = () =>
		axios.post( ajax_url, buildFormData( payload, isRaw ) ).then(
			( response ) => response,
			( error ) => error.response
		);

	const response = await send();
	if (
		response &&
		isStaleNonce( response.status, response.data ) &&
		( await refreshAblocksNonce() )
	) {
		return await send();
	}
	return response;
};

export const formatDateTime = ( dateString, format ) => {
	// Parse the date string into a Date object
	const date = new Date( dateString );
	if ( isNaN( date.getTime() ) ) {
		throw new Error( 'Invalid date string' );
	}

	// Helper functions and arrays
	const daysFull = [
		'Sunday',
		'Monday',
		'Tuesday',
		'Wednesday',
		'Thursday',
		'Friday',
		'Saturday',
	];
	const daysShort = [ 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat' ];
	const monthsFull = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December',
	];
	const monthsShort = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec',
	];

	// Helper to get day suffix
	const getDaySuffix = ( day ) => {
		if ( day >= 11 && day <= 13 ) {
			return 'th';
		}
		switch ( day % 10 ) {
			case 1:
				return 'st';
			case 2:
				return 'nd';
			case 3:
				return 'rd';
			default:
				return 'th';
		}
	};

	// Replace format tokens with corresponding values
	const formatted = format.replace(
		/d|j|S|l|D|m|n|F|M|Y|y|a|A|g|h|G|H|i|s|T|c|r|U/g,
		( match ) => {
			switch ( match ) {
				// Day
				case 'd':
					return String( date.getDate() ).padStart( 2, '0' ); // Day with leading zero
				case 'j':
					return date.getDate(); // Day without leading zero
				case 'S':
					return getDaySuffix( date.getDate() ); // Day suffix
				case 'l':
					return daysFull[ date.getDay() ]; // Full weekday name
				case 'D':
					return daysShort[ date.getDay() ]; // Short weekday name

				// Month
				case 'm':
					return String( date.getMonth() + 1 ).padStart( 2, '0' ); // Month with leading zero
				case 'n':
					return date.getMonth() + 1; // Month without leading zero
				case 'F':
					return monthsFull[ date.getMonth() ]; // Full month name
				case 'M':
					return monthsShort[ date.getMonth() ]; // Short month name

				// Year
				case 'Y':
					return date.getFullYear(); // 4-digit year
				case 'y':
					return String( date.getFullYear() ).slice( -2 ); // 2-digit year

				// Time
				case 'a':
					return date.getHours() < 12 ? 'am' : 'pm'; // Lowercase am/pm
				case 'A':
					return date.getHours() < 12 ? 'AM' : 'PM'; // Uppercase AM/PM
				case 'g':
					return date.getHours() % 12 || 12; // 12-hour without leading zero
				case 'h':
					return String( date.getHours() % 12 || 12 ).padStart(
						2,
						'0'
					); // 12-hour with leading zero
				case 'G':
					return date.getHours(); // 24-hour without leading zero
				case 'H':
					return String( date.getHours() ).padStart( 2, '0' ); // 24-hour with leading zero
				case 'i':
					return String( date.getMinutes() ).padStart( 2, '0' ); // Minutes with leading zero
				case 's':
					return String( date.getSeconds() ).padStart( 2, '0' ); // Seconds with leading zero
				case 'T':
					return Intl.DateTimeFormat().resolvedOptions().timeZone; // Timezone abbreviation

				// Full Date/Time
				case 'c':
					return date.toISOString(); // ISO 8601
				case 'r':
					return date.toUTCString(); // RFC 2822
				case 'U':
					return Math.floor( date.getTime() / 1000 ); // Unix timestamp

				default:
					return match; // Return unmatched tokens as is
			}
		}
	);

	return formatted;
};

export const parseAndGetDateTimeValue = ( {
	dynamicAttributeValue: dynamicContentAttribute,
	post,
	isTime = false,
} ) => {
	const {
		dateTimeType,
		dateTimeFormat,
		customDateTimeFormat,
		source,
		DateFormatOfCurrentDateTime,
		customFormatOfCurrentDateTime,
		TimeFormatOfCurrentDateTime,
	} = dynamicContentAttribute || {};

	let format = '';
	let dateString = Date.now();
	if ( 'current-date-time' === source ) {
		const dateFormat = 'F j, Y';
		const timeFormat = 'g:i a';
		if (
			! DateFormatOfCurrentDateTime &&
			! customFormatOfCurrentDateTime &&
			! TimeFormatOfCurrentDateTime
		) {
			format = `${ dateFormat } ${ timeFormat }`;
		} else if ( 'custom' === DateFormatOfCurrentDateTime ) {
			format =
				customFormatOfCurrentDateTime ||
				`${ dateFormat } ${ timeFormat }`;
		} else {
			format = `${ DateFormatOfCurrentDateTime || dateFormat } ${
				TimeFormatOfCurrentDateTime || timeFormat
			}`;
		}
	} else {
		format = dateTimeFormat;
		const defaultFormat = isTime ? 'g:i a' : 'j M, Y';
		if ( ! dateTimeFormat ) {
			format = defaultFormat;
		} else if ( 'custom' === dateTimeFormat ) {
			format = customDateTimeFormat || defaultFormat;
		}

		dateString = post.date;
		if ( 'post_published' === dateTimeType ) {
			dateString = post.date;
		} else if ( 'post_modified' === dateTimeType ) {
			dateString = post.modified;
		}

		if ( ! dateString ) {
			return undefined;
		}
	}
	const result = formatDateTime( dateString, format );
	return result;
};
export const isObject = ( value ) => {
	return value !== null && typeof value === 'object';
};

export const showNotice = ( {
	type = 'error',
	message = 'Error! cannot access copied data in "http" protocol. Please use "https"',
	config = {},
} ) => {
	window.wp.data.dispatch( 'core/notices' ).createNotice( type, message, {
		isDismissible: true,
		...config,
	} );
};

export const uploadJsonFile = () => {
	return new Promise( ( resolve ) => {
		const input = document.createElement( 'input' );
		input.type = 'file';
		input.accept = 'application/json';
		input.onchange = ( event ) => {
			const file = event.target.files[ 0 ];
			if ( file ) {
				// eslint-disable-next-line
				const reader = new FileReader();
				reader.onload = ( e ) => {
					resolve( e.target.result );
				};
				reader.readAsText( file );
			}
		};
		input.click();
	} );
};

export const hasValue = function ( value ) {
	if ( value === undefined || value === null ) {
		return false;
	}

	if ( typeof value === 'string' ) {
		return value.trim() !== '';
	}

	if ( Array.isArray( value ) || typeof value === 'object' ) {
		return Object.keys( value ).length > 0;
	}

	if ( typeof value === 'number' ) {
		return true;
	}

	return value !== '';
};

export const parseArgs = ( args, defaults = {} ) => {
	// If args is a string, convert it to an object
	if ( _.isString( args ) ) {
		args = _.fromPairs(
			args
				.split( '&' )
				.map( ( pair ) => pair.split( '=' ).map( decodeURIComponent ) ) // Decode both key and value
		);
	}

	// Merge args with defaults using _.defaults
	return _.defaults( _.isObject( args ) ? args : {}, defaults );
};

// notification system for frontend
export const showNotification = ( type, message ) => {
	let timer = null;
	let closeIn = 5000;
	const closeHandler = ( e ) => {
		// eslint-disable-next-line
		e && e.preventDefault();
		notificationDiv.remove();
		timer = null;
	};

	const checkInterval = () => {
		closeIn -= 1000;
		if ( closeIn <= 0 ) {
			clearInterval( timer );
			closeHandler();
		}
	};

	const notificationDiv = document.createElement( 'div' );

	notificationDiv.className = `ablocks-notification ablocks-notification--dashbaord ${
		type
			? `ablocks-notification--${ type }`
			: `ablocks-notification--success`
	}`;
	notificationDiv.setAttribute( 'aria-live', 'polite' );
	notificationDiv.onmouseenter = () => clearInterval( timer );
	notificationDiv.onmouseleave = () =>
		( timer = setInterval( checkInterval, 1000 ) );

	const messageParagraph = document.createElement( 'p' );
	messageParagraph.className = 'ablocks-notification__message';

	// const iconSpan = document.createElement("span");
	// iconSpan.className = `ablocks-icon ablocks-icon--${icon || "check"}`;
	// iconSpan.setAttribute('aria-hidden', 'true');
	// messageParagraph.appendChild(iconSpan);

	messageParagraph.appendChild( document.createTextNode( message ) );

	notificationDiv.appendChild( messageParagraph );

	const closeButton = document.createElement( 'button' );
	closeButton.className = 'ablocks-btn ablocks-btn--bg-transparent';
	closeButton.setAttribute( 'data-suffix', 'close-notification' );
	closeButton.setAttribute( 'aria-label', __( 'Close', 'ablocks' ) );
	closeButton.innerHTML = `<span class="ablocks-icon ablocks-icon--close" aria-hidden="true"></span>`;
	closeButton.onclick = closeHandler;

	notificationDiv.appendChild( closeButton );

	timer = setInterval( checkInterval, 1000 );

	document.body.appendChild( notificationDiv );
};

export const deepEqual = ( obj1, obj2 ) => {
	if ( obj1 === obj2 ) {
		return true;
	}
	if (
		typeof obj1 !== 'object' ||
		typeof obj2 !== 'object' ||
		obj1 === null ||
		obj2 === null
	) {
		return false;
	}

	const keys1 = Object.keys( obj1 );
	const keys2 = Object.keys( obj2 );
	if ( keys1.length !== keys2.length ) {
		return false;
	}

	return keys1.every( ( key ) => deepEqual( obj1[ key ], obj2[ key ] ) );
};

export const inputFieldsInitialValues = {
	source: 'current', // other post manage
	source_type: '', // other post type
	source_id: '', // other post id

	group_item: '',

	before: '',
	after: '',
	fallback: '',

	// for 'post-excerpt'
	excerptWords: '',

	// for 'post-date'/'post-date'
	dateTimeType: '',
	dateTimeFormat: '',
	customDateTimeFormat: '',

	// for 'post-terms'
	taxonomy: '',
	termsSeparator: ', ',

	// for post custom field
	metaKey: '',

	// for archive title
	includeContext: '',

	// for archive meta key
	archiveMetaKey: '',

	// for author meta key
	authorMetaKey: '',
};

export const parseStringToDynamicData = ( attributeString = '' ) => {
	if ( typeof attributeString !== 'string' ) {
		return {};
	}
	const match = attributeString.match( /ablocks_dc:(.*?):ablocks_dc/ );
	if ( ! match ) {
		return { isDynamicByNewSolution: false };
	}
	const cleanStr = match[ 1 ];
	let values = [];
	values = cleanStr.split( '|' );

	const source = values[ 0 ] || 'current';
	let source_type = '';
	let source_id = '';
	let group_item = '';
	let before = '';
	let after = '';
	let fallback = '';
	let metaKey = '';
	let dateTimeType = '';
	let dateTimeFormat = '';
	let customDateTimeFormat = '';
	let excerptWords = '';
	let taxonomy = '';
	let termsSeparator = '';
	let authorMetaKey = '';
	let numberOfTopics = '';
	let numberOfReviews = '';
	let numberOfEnrolled = '';
	let totalDuration = '';
	let taxonomyTermsUrlId = '';
	let mediaId = '';
	let authorId = '';
	let TimeFormatOfCurrentDateTime = '';
	let DateFormatOfCurrentDateTime = '';
	let customFormatOfCurrentDateTime = '';
	let requestParamType = '';
	let requestParamName = '';
	let userFieldName = '';
	let userFieldMetaKey = '';
	let shortcode = '';

	before = values[ 4 ] || '';
	after = values[ 5 ] || '';
	fallback = values[ 6 ] || '';

	if ( [ 'current', 'post-type' ].includes( source ) ) {
		source_type = values[ 1 ] || '';
		source_id = values[ 2 ] || '';
		group_item = values[ 3 ] || '';
		switch ( group_item ) {
			case 'post-custom-field': {
				metaKey = values[ 7 ] || '';
				break;
			}
			case 'post-date':
			case 'post-time': {
				dateTimeType = values[ 7 ] || '';
				dateTimeFormat = values[ 8 ] || '';
				if ( 'custom' === dateTimeFormat ) {
					customDateTimeFormat = values[ 9 ] || '';
				}
				break;
			}

			case 'post-excerpt': {
				excerptWords = values[ 7 ] || '';
				break;
			}
			case 'post-terms': {
				taxonomy = values[ 7 ] || '';
				termsSeparator = values[ 8 ] || '';
				break;
			}
			case 'author-meta': {
				authorMetaKey = values[ 7 ] || '';
				break;
			}
			case 'numberOfTopics': {
				numberOfTopics = values[ 7 ] || 0;
				break;
			}
			case 'numberOfReviews': {
				numberOfReviews = values[ 7 ] || 0;
				break;
			}
			case 'numberOfEnrolled': {
				numberOfEnrolled = values[ 7 ] || 0;
				break;
			}
			case 'totalDuration': {
				totalDuration = values[ 7 ] || 0;
				break;
			}
		}
	} else if ( 'link' === source ) {
		group_item = values[ 1 ] || '';

		switch ( group_item ) {
			case 'post-custom-field': {
				metaKey = values[ 2 ] || '';
				break;
			}
			case 'internal-url-content': {
				source_id = values[ 2 ];
				source_type = values[ 3 ];
				break;
			}
			case 'internal-url-taxonomy': {
				taxonomyTermsUrlId = values[ 2 ];
				break;
			}
			case 'internal-url-media': {
				mediaId = values[ 2 ];
				break;
			}
			case 'internal-url-author': {
				authorId = values[ 2 ];
				break;
			}

			case 'post-date':
			case 'post-time': {
				// dateTimeType = values[7] || '';
				// dateTimeFormat = values[8] || '';
				// if ('custom' === dateTimeFormat) {
				// 	customDateTimeFormat = values[9] || '';
				// }
				break;
			}

			case 'post-excerpt': {
				// excerptWords = values[7] || '';
				break;
			}
			case 'post-terms': {
				// taxonomy = values[7] || '';
				// termsSeparator = values[8] || '';
				break;
			}
			case 'author-meta': {
				// authorMetaKey = values[7] || '';
				break;
			}
		}
	} else if ( 'image' === source ) {
		group_item = values[ 1 ] || '';
	} else if ( 'current-date-time' === source ) {
		TimeFormatOfCurrentDateTime = values[ 1 ];
		DateFormatOfCurrentDateTime = values[ 2 ];
		customFormatOfCurrentDateTime = values[ 3 ];
	} else if ( 'request-parameter' === source ) {
		requestParamType = values[ 1 ];
		requestParamName = values[ 2 ];
	} else if ( 'user-info' === source ) {
		userFieldName = values[ 1 ];
		userFieldMetaKey = values[ 2 ];
	} else if ( 'shortcode' === source ) {
		shortcode = values[ 1 ];
	}

	return {
		isDynamicByNewSolution: true,
		source,
		source_type,
		source_id,
		group_item,
		before,
		after,
		fallback,
		metaKey,
		dateTimeType,
		dateTimeFormat,
		customDateTimeFormat,
		excerptWords,
		taxonomy,
		termsSeparator,
		authorMetaKey,
		numberOfTopics,
		numberOfReviews,
		numberOfEnrolled,
		taxonomyTermsUrlId,
		mediaId,
		authorId,
		TimeFormatOfCurrentDateTime,
		DateFormatOfCurrentDateTime,
		customFormatOfCurrentDateTime,
		requestParamType,
		requestParamName,
		userFieldName,
		userFieldMetaKey,
		shortcode,
	};
};
export const isEnabledBlock = (
	blockName,
	parentBlockName = '',
	plugin_name = ''
) => {
	// Third-party blocks need their plugin active AND their own dashboard
	// toggle on, matching the server-side registration gate.
	if ( plugin_name && ! third_party_plugin_status[ plugin_name ] ) {
		return false;
	}
	const name = parentBlockName || blockName;
	const block_name = name.replace( /^ablocks\//, '' );
	if ( blocks_status[ block_name ] ) {
		return blocks_status[ block_name ];
	}
	return false;
};

export const wpKsesPostLike = ( dirtyHtml ) => {
	let sanitized = DOMPurify.sanitize( dirtyHtml, {
		ALLOWED_TAGS: [
			'a',
			'p',
			'br',
			'em',
			'strong',
			'ul',
			'ol',
			'li',
			'blockquote',
			'code',
			'pre',
			'img',
			'b',
			'i',
			'u',
			'h1',
			'h2',
			'h3',
			'h4',
			'h5',
			'h6',
		],
		ALLOWED_ATTR: [
			'href',
			'src',
			'alt',
			'title',
			'target',
			'rel',
			'class',
		],
		ALLOW_DATA_ATTR: false,
	} );

	// Check if sanitized is a string and matches a number/float pattern exactly
	if (
		typeof sanitized === 'string' &&
		/^-?\d+(\.\d+)?$/.test( sanitized.trim() )
	) {
		sanitized = sanitized.includes( '.' )
			? parseFloat( sanitized )
			: parseInt( sanitized, 10 );
	}

	return String( sanitized );
};

export const getGlobalTypographyValue = ( name = '' ) => {
	if ( name ) {
		return settings.global_typography_list[ name ];
	}
	return {};
};
