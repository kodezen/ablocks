/**
 * The shared brain of every atomic block. One hook that owns the per-state ×
 * per-device styles model, the interaction-state + responsive-device switching,
 * the local-vs-global-class target, the global-class library, the animations
 * list, and the custom-breakpoint canvas resize. A block's Edit calls this and
 * renders controls against what it returns — no block re-implements any of it.
 */
import { useEffect, useLayoutEffect, useState, useRef } from 'react';
import { useSelect, useDispatch, dispatch } from '@wordpress/data';
import {
	RESPONSIVE_STORE,
	NATIVE_DEVICE_IDS,
	devicesApplyingAt,
	representativeWidth,
} from '@Utils/responsive-device';
import { pruneStyles, slug } from './styles';
import {
	STATES,
	VERSION_KEY,
	emptyStyles,
	hasSchemaVersion,
	hasValue,
	isBookkeeping,
	isBreakpointKey,
	deviceBucketKey,
	readBucket,
	writeBucket,
	resolveProp,
	inheritedProp,
	inheritedTypography,
	inheritedDimension,
} from './buckets';
import { defaultAnimation } from './animations';
import useClassLibrary, {
	saveClass,
	deleteClass,
	isLibraryLoaded,
} from './class-library';

/**
 * A container block's display when nothing is stored — what its own stylesheet
 * already applies. Anything not listed here is `block` until a display is set.
 */
const INTRINSIC_DISPLAY = {
	'ablocks/atomic-flex': 'flex',
	'ablocks/atomic-grid': 'grid',
};

// Stable fallbacks for the `parent` selector below — a fresh `{}` on every
// call made useSelect's shallow-equal check see a "new" value on every store
// update (even when nothing about the parent actually changed), so it kept
// re-rendering the block on every keystroke/hover/selection change anywhere
// in the editor. That churn was enough to tear down a just-opened block
// inserter popover before it could paint, making the empty-container "+"
// appender look dead. Reusing the same reference lets the shallow-equal
// check see "unchanged" and stop the loop.
const EMPTY_PARENT_STYLES = {};
const NO_PARENT = { name: '', styles: EMPTY_PARENT_STYLES };

// A compiled style-hash class, as save() writes it.
const STALE_HASH_CLASS = /(^|\s)ablocks-s-[0-9a-z]+(?=\s|$)/;

/**
 * A copy of a styles object with `drop` removed from every bucket and state.
 *
 * `drop` maps a prop name to the members to remove, or to `null` for the whole
 * prop.
 *
 * Used to lift a block's own value out of the way of the global class being
 * edited. Every bucket, not just the one on screen: a block's rule outweighs any
 * class it carries whatever device it was written at, so a desktop value goes on
 * shadowing the class's tablet one.
 *
 * @param {Object} stylesObj Stored styles object.
 * @param {Map}    drop      Prop name -> member Set, or null for the whole prop.
 * @return {Object} A new styles object.
 */
const stripProps = ( stylesObj, drop ) => {
	const without = ( props ) => {
		const out = {};
		Object.keys( props || {} ).forEach( ( key ) => {
			const members = drop.get( key );
			if ( undefined === members ) {
				out[ key ] = props[ key ];
				return;
			}
			// A whole prop (`display`, `gap`) goes; an object-valued one
			// (`typography`) only loses the members the class also sets, so
			// clearing a shadowed font size cannot take the block's own colour
			// with it.
			if ( null === members ) {
				return;
			}
			const value = props[ key ];
			if ( ! value || typeof value !== 'object' ) {
				return;
			}
			const kept = {};
			Object.keys( value ).forEach( ( member ) => {
				if ( ! members.has( member ) ) {
					kept[ member ] = value[ member ];
				}
			} );
			out[ key ] = kept;
		} );
		return out;
	};

	const next = {};
	Object.keys( stylesObj || {} ).forEach( ( key ) => {
		const value = stylesObj[ key ];
		if ( key === VERSION_KEY || ! value || typeof value !== 'object' ) {
			next[ key ] = value;
			return;
		}
		if ( isBreakpointKey( key ) ) {
			const inner = {};
			Object.keys( value ).forEach( ( state ) => {
				inner[ state ] = without( value[ state ] );
			} );
			next[ key ] = inner;
			return;
		}
		next[ key ] = without( value );
	} );
	return next;
};

export default function useAtomic( { attributes, setAttributes, clientId } ) {
	const {
		block_id,
		styles = {},
		globalClasses = [],
		animations = [],
	} = attributes;

	// Ensure a stable id for the scoped selector. A duplicated block starts
	// out with the SOURCE block's id (attributes are cloned verbatim while
	// clientId is regenerated), so the mismatch check re-syncs it — matching
	// every other block type's block_id effect (see heading/edit.js).
	// useLayoutEffect, not useEffect: a duplicate renders once carrying the
	// SOURCE block's id, so for that frame two blocks share the
	// `.ablocks-block-<id>` scope that the preview CSS, the animation rules and
	// Custom CSS all key off — the copy wears the original's styles and vice
	// versa. Worse, a save landing in that window serialises the collision into
	// the post. Correcting it before paint closes the window.
	useLayoutEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( { block_id: clientId } );
		}
	}, [ block_id, clientId, setAttributes ] );

	// A style-hash class (`ablocks-s-<hash>`) never belongs in `className`:
	// save() adds the current one from the styles themselves. Core puts one
	// there anyway whenever saved markup carries a hash that no longer matches
	// — `fixCustomClassname` moves any unknown class into the attribute during
	// validation — and from then on the stale hash rode along with every copy,
	// paste and "Paste styles", accumulating a second, unstyled `ablocks-s-*`
	// on each block. Drop it without marking the post as edited; the next save
	// writes clean markup.
	const { __unstableMarkNextChangeAsNotPersistent: markNotPersistent } =
		useDispatch( 'core/block-editor' );
	const { className } = attributes;
	useLayoutEffect( () => {
		if ( ! className || ! STALE_HASH_CLASS.test( className ) ) {
			return;
		}
		const clean = className
			.split( /\s+/ )
			.filter( ( c ) => c && ! STALE_HASH_CLASS.test( c ) )
			.join( ' ' );
		markNotPersistent?.();
		setAttributes( { className: clean || undefined } );
	}, [ className, setAttributes, markNotPersistent ] );

	// ---- animations ----
	const setAnimations = ( next ) => setAttributes( { animations: next } );
	// Returns the new animation's id so the caller can open it — a freshly
	// added animation with its editor still closed looks like nothing happened.
	const addAnimation = () => {
		const next = defaultAnimation(
			'a' + Math.random().toString( 36 ).slice( 2, 8 )
		);
		setAnimations( [ ...animations, next ] );
		return next.id;
	};
	const updateAnimation = ( id, nextObj ) =>
		setAnimations(
			animations.map( ( a ) => ( a.id === id ? nextObj : a ) )
		);
	const removeAnimation = ( id ) =>
		setAnimations( animations.filter( ( a ) => a.id !== id ) );
	const moveAnimation = ( index, dir ) => {
		const j = index + dir;
		if ( j < 0 || j >= animations.length ) {
			return;
		}
		const next = [ ...animations ];
		[ next[ index ], next[ j ] ] = [ next[ j ], next[ index ] ];
		setAnimations( next );
	};

	// ---- global-class library ----
	// Shared across every atomic block on the page: one fetch per session, and
	// one list, so creating a class in one block's inspector is immediately
	// visible in the next block's. See class-library.js.
	const [ library ] = useClassLibrary();

	// ---- editor-only UI state ----
	// The target starts on the block's FIRST applied global class, not on
	// 'local'. This is remount state, and an atomic block remounts constantly —
	// every reload, every deselect/reselect, and every duplicate. Hardcoding
	// 'local' meant a block that plainly carries a global class came back with
	// the Local chip active, so the class looked unapplied, its values were
	// missing from the panels, and the next edit silently landed on the block's
	// own styles instead of on the class it was supposed to update.
	// `applyClass` puts a newly applied class at the front, so [0] is the one
	// the author last chose.
	const [ activeTarget, setActiveTarget ] = useState( () =>
		globalClasses.length ? `gc:${ globalClasses[ 0 ] }` : 'local'
	); // 'local' | 'gc:<id>'
	const [ activeState, setActiveState ] = useState( '' );
	const [ newClass, setNewClass ] = useState( '' );
	const [ convName, setConvName ] = useState( null );
	const [ comboFocus, setComboFocus ] = useState( false );

	// ---- responsive device (shared store, in sync with WP + every control) ----
	const { wpDevice, customDevice, RESPONSIVE_DEVICES } = useSelect(
		( select ) => ( {
			wpDevice:
				select(
					'core/edit-post'
				)?.__experimentalGetPreviewDeviceType() ||
				select( 'core/editor' )?.getDeviceType?.() ||
				'Desktop',
			customDevice: select( RESPONSIVE_STORE )?.getCustomDevice() || null,
			RESPONSIVE_DEVICES: select( RESPONSIVE_STORE )?.getDevices() || [],
		} ),
		[]
	);
	const { setCustomDevice } = useDispatch( RESPONSIVE_STORE );

	// Is this block placed inside an atomic flex/grid container? Drives the
	// automatic "Flex item" controls (order, grow/shrink, align-self …).
	//
	// The parent's BLOCK NAME is not enough: an Atomic Div switched to
	// Display: flex is a flex container too, and it is the common way to build
	// one — matching only atomic-flex/atomic-grid left every child of such a
	// div without the flex-child controls it actually needs. So read the
	// parent's own stored display and fall back to its intrinsic one.
	const parent = useSelect(
		( select ) => {
			const be = select( 'core/block-editor' );
			const rootId = be.getBlockRootClientId( clientId );
			if ( ! rootId ) {
				return NO_PARENT;
			}
			return {
				name: be.getBlockName( rootId ),
				styles:
					be.getBlockAttributes( rootId )?.styles ||
					EMPTY_PARENT_STYLES,
			};
		},
		[ clientId ]
	);

	const activeDeviceId =
		wpDevice !== 'Desktop' ? wpDevice : customDevice || 'Desktop';
	const activeDevice = RESPONSIVE_DEVICES.find(
		( d ) => d.id === activeDeviceId
	) ||
		RESPONSIVE_DEVICES[ 0 ] || {
			suffix: '',
			label: 'Desktop',
			id: 'Desktop',
		};
	const dev = activeDevice.suffix;

	const setPreviewDevice = ( id ) =>
		dispatch( 'core/edit-post' )?.__experimentalSetPreviewDeviceType?.(
			id
		);

	const pickDevice = ( d ) => {
		if ( NATIVE_DEVICE_IDS.includes( d.id ) ) {
			setCustomDevice( null );
			setPreviewDevice( d.id );
		} else {
			// Custom breakpoint: WP has no matching device, so keep its preview at
			// Desktop and size the canvas ourselves (resize effect below).
			setPreviewDevice( 'Desktop' );
			setCustomDevice( d.id );
		}
	};

	// WP renders the canvas iframe inside a "scale container" whose width is what
	// actually constrains it (the iframe's own width is ignored at Desktop). For
	// a custom breakpoint we drive that; native devices are left to WP.
	const canvasSizedRef = useRef( false );
	const getCanvasBox = () =>
		document.querySelector( '.block-editor-iframe__scale-container' ) ||
		document.querySelector( 'iframe[name="editor-canvas"]' );
	useEffect( () => {
		const box = getCanvasBox();
		if ( ! box ) {
			return undefined;
		}
		const isCustomBp =
			activeDeviceId !== 'Desktop' &&
			! NATIVE_DEVICE_IDS.includes( activeDeviceId ) &&
			activeDevice.width > 0;
		const timer = setTimeout( () => {
			if ( isCustomBp ) {
				box.style.width = activeDevice.width + 'px';
				// The custom breakpoint's width is a target, not a demand for
				// room that is not there — the same promise an author's own
				// Width control makes for a block. Without this, the fixed
				// pixel width above simply overflowed past whatever space
				// was actually left between the sidebar and (whenever it is
				// also open, e.g. right after inserting a new block from it)
				// the inserter panel, instead of shrinking to fit it. Inert
				// the rest of the time: this box is already narrower than
				// its parent whenever there IS enough room, which is every
				// case this sizing already worked correctly in.
				box.style.maxWidth = '100%';
				box.style.boxSizing = 'border-box';
				box.style.margin = '0 auto';
				box.style.transition = 'width 0.2s ease';
				canvasSizedRef.current = true;
			} else if ( canvasSizedRef.current ) {
				box.style.width = '';
				box.style.maxWidth = '';
				box.style.boxSizing = '';
				box.style.margin = '';
				canvasSizedRef.current = false;
			}
		}, 60 );
		return () => clearTimeout( timer );
	}, [ activeDeviceId, activeDevice.width ] );
	useEffect(
		() => () => {
			if ( canvasSizedRef.current ) {
				const box = getCanvasBox();
				if ( box ) {
					box.style.width = '';
					box.style.maxWidth = '';
					box.style.boxSizing = '';
					box.style.margin = '';
				}
			}
		},
		[]
	);

	// ---- the styles object currently being edited (local OR a global class) ----
	const activeClassId = activeTarget.startsWith( 'gc:' )
		? activeTarget.slice( 3 )
		: null;
	const activeClass = activeClassId
		? library.find( ( c ) => c.id === activeClassId )
		: null;
	const rawStyles = activeClassId ? activeClass?.styles : styles;
	// A styles object from before schema v3 is unreadable rather than guessed
	// at, so the panel shows an empty style set instead of misreading old keys.
	const currentStyles = hasSchemaVersion( rawStyles )
		? rawStyles
		: emptyStyles();

	// Which bucket the panel is editing: the active device decides the
	// breakpoint key, the state switcher decides the state key.
	const bucketKey = deviceBucketKey( activeDevice );

	// Every device whose styles apply at the one being edited, widest-first —
	// the same set the preview compiler flattens. Handed to resolveProp so a
	// value set on a wider breakpoint (Tablet, say) is what a narrower one
	// reports as inherited, instead of skipping to Desktop.
	const applicableDevices = devicesApplyingAt(
		representativeWidth( activeDevice )
	);

	// The parent's effective display at the device being edited. Read through
	// the same fallback chain as this block's own props, so a parent that is
	// flex only on desktop stops offering flex-child controls on mobile.
	const parentDisplay =
		resolveProp(
			parent.styles,
			bucketKey,
			'',
			'display',
			applicableDevices
		) ||
		INTRINSIC_DISPLAY[ parent.name ] ||
		'';
	const parentIsFlex =
		parentDisplay === 'flex' || parentDisplay === 'inline-flex';
	const parentIsGrid =
		parentDisplay === 'grid' || parentDisplay === 'inline-grid';
	const parentIsFlexItem = parentIsFlex || parentIsGrid;

	// This bucket's OWN props — what the active device/state actually overrides.
	// Controls bind to this so a value set here is distinguishable from one
	// inherited from a wider device, which is what makes the reset affordance
	// meaningful.
	const s = readBucket( currentStyles, bucketKey, activeState );
	const t = s.typography || {};
	// The typography members this device/state falls back to — shown in the
	// Typography fields wherever `t` itself stores nothing.
	const inheritedTypo = inheritedTypography(
		currentStyles,
		bucketKey,
		activeState,
		applicableDevices
	);

	// The value this device/state actually renders as, following the fallback
	// chain. Used where the panel needs to show the effective look rather than
	// the override — and by the preview compiler.
	const resolved = ( base ) =>
		resolveProp(
			currentStyles,
			bucketKey,
			activeState,
			base,
			applicableDevices
		);

	// What this device/state would show if it stored nothing itself — the
	// placeholder for a field it does not override. See inheritedProp().
	const inherited = ( base ) =>
		inheritedProp(
			currentStyles,
			bucketKey,
			activeState,
			base,
			applicableDevices
		);

	// Props inside a bucket carry no device suffix — the bucket key IS the
	// device — so these read and write the prop name directly.
	const sd = ( base ) => s[ base ];
	const dimValue = ( base ) => {
		const v = s[ base ];
		return v && typeof v === 'object' ? v : {};
	};
	// The Spacing panel's per-side placeholder: what margin/padding a device
	// inherits from a wider one, not counting anything this bucket sets itself.
	const inheritedDim = ( base ) =>
		inheritedDimension(
			currentStyles,
			bucketKey,
			activeState,
			base,
			applicableDevices
		);

	const commitStyles = ( nextStateObj ) => {
		// The library is fetched once per session, so a block can render with a
		// global class targeted before that reply lands. Writing then would
		// persist `currentStyles` — which falls back to an EMPTY styles object
		// while the class is still unknown — straight over the real class.
		// Refuse the write instead of destroying it; the target resolves as
		// soon as the library arrives.
		//
		// Once the library HAS arrived, a class it does not hold is a dangling
		// reference: pasted from another site, deleted in the Class manager, or
		// imported without the library. Refusing then meant every edit to it was
		// silently thrown away — the chip stayed, the class never got a style,
		// and it styled nothing on any page. Its styles really are empty, so the
		// write below recreates the class under the same id, which every block
		// referencing it picks up.
		if ( activeClassId && ! activeClass && ! isLibraryLoaded() ) {
			return;
		}
		const next = pruneStyles(
			writeBucket( currentStyles, bucketKey, activeState, nextStateObj )
		);
		if ( activeClassId ) {
			// Optimistic here, queued and debounced per class in
			// class-library.js — one timer per block used to mean styling a
			// second class within the debounce window cancelled the first
			// class's save outright.
			saveClass( {
				id: activeClassId,
				label: activeClass?.label || activeClassId,
				styles: next,
			} );

			// Changing a class control is a request to see the change on this
			// block. A value the block stores itself outranks the class, so a
			// Flex container that got its direction from a layout preset kept
			// that direction whatever the class said — the control lit up
			// Column, the canvas stayed a row, and adding a class read as
			// breaking every setting it touched. Lift the block's own value out
			// of the way for exactly the props (and object members) this edit
			// changed; anything else it shadows stays, and the banner still
			// offers to clear it.
			const nextProps = readBucket( next, bucketKey, activeState );
			const differs = ( a, b ) =>
				JSON.stringify( a ) !== JSON.stringify( b );
			const drop = new Map();
			shadowed( nextProps ).forEach( ( { prop, members } ) => {
				const before = s[ prop ];
				const after = nextProps[ prop ];
				if ( members === null ) {
					if ( differs( before, after ) ) {
						drop.set( prop, null );
					}
					return;
				}
				const changed = [ ...members ].filter( ( member ) =>
					differs( before?.[ member ], after?.[ member ] )
				);
				if ( changed.length ) {
					drop.set( prop, new Set( changed ) );
				}
			} );
			if ( drop.size ) {
				setAttributes( {
					styles: pruneStyles( stripProps( styles, drop ) ),
				} );
			}
		} else {
			setAttributes( { styles: next } );
		}
	};
	/**
	 * Apply a patch to the active bucket.
	 *
	 * Object-valued props (Range, Dimensions) merge one level deep instead of
	 * being replaced. Those controls emit only the members they touched — a
	 * Dimensions write can be just `{ padding: { common: 12 } }` — so a wholesale
	 * replace silently drops the sibling `unit` and `isLinked` and leaves the
	 * value uncompilable. Merging keeps the rest of the object intact; blanks
	 * still clear because the control writes '' and the pruner drops it.
	 *
	 * @param {Object} patch Props to write into the active bucket.
	 */
	const setState = ( patch ) => {
		const next = { ...s };

		Object.keys( patch || {} ).forEach( ( key ) => {
			const value = patch[ key ];
			const current = s[ key ];
			const mergeable =
				value &&
				typeof value === 'object' &&
				! Array.isArray( value ) &&
				current &&
				typeof current === 'object' &&
				! Array.isArray( current );

			next[ key ] = mergeable ? { ...current, ...value } : value;
		} );

		return commitStyles( next );
	};

	const setTypography = ( patch ) =>
		setState( { typography: { ...t, ...patch } } );

	// Keep the target honest when the applied classes change underneath it —
	// the class removed from another block's inspector, or an undo that drops
	// it. Without this the panel would keep editing a class this block no
	// longer carries, and the edits would appear to do nothing here.
	useEffect( () => {
		if ( activeClassId && ! globalClasses.includes( activeClassId ) ) {
			setActiveTarget( 'local' );
			setActiveState( '' );
		}
	}, [ activeClassId, globalClasses ] );

	// ---- local styles shadowing the class being edited ----
	// A block's own rule (`.ablocks-block-<id>.<block-class>`) is more specific
	// than any class it carries (`.ablocks-gc-<id>`), on the front end and in the
	// canvas alike — deliberately, so per-block tweaks survive a shared class.
	// The cost is silent: set gap on a class while the block already has its own
	// gap — which every container built from a layout preset does — and the
	// control moves, the class updates, and nothing on screen changes. These two
	// let the panel say so, and clear the block's value on request.
	//
	// A plain value is shadowed outright. An object-valued prop (typography,
	// and the measurements) is only shadowed member by member — a class setting
	// a font size does not conflict with a block setting its own colour, and
	// reporting the whole `typography` object would offer to clear both.
	const shadowed = (
		classProps = readBucket( currentStyles, bucketKey, activeState )
	) => {
		if ( ! activeClassId ) {
			return [];
		}

		const out = [];

		Object.keys( classProps ).forEach( ( prop ) => {
			const theirs = classProps[ prop ];
			const ours = resolveProp(
				styles,
				bucketKey,
				activeState,
				prop,
				applicableDevices
			);
			if ( ! hasValue( theirs ) || ! hasValue( ours ) ) {
				return;
			}

			const bothObjects =
				theirs &&
				ours &&
				typeof theirs === 'object' &&
				typeof ours === 'object' &&
				! Array.isArray( theirs ) &&
				! Array.isArray( ours );

			if ( ! bothObjects ) {
				out.push( { prop, members: null } );
				return;
			}

			const members = new Set(
				Object.keys( theirs ).filter(
					( key ) =>
						! isBookkeeping( key ) &&
						hasValue( theirs[ key ] ) &&
						hasValue( ours[ key ] )
				)
			);
			if ( members.size ) {
				out.push( { prop, members } );
			}
		} );

		return out;
	};

	const shadowedProps = () => shadowed().map( ( entry ) => entry.prop );

	const clearShadowed = () => {
		const entries = shadowed();
		if ( ! entries.length ) {
			return;
		}
		const drop = new Map(
			entries.map( ( entry ) => [ entry.prop, entry.members ] )
		);
		setAttributes( {
			styles: pruneStyles( stripProps( styles, drop ) ),
		} );
	};

	// ---- class-bar actions ----
	// A newly applied class goes to the FRONT of the list, so its chip sits
	// right after the `local` chip in the bar (previously it was appended last).
	// Frontend cascade is unaffected: global classes compile in library order
	// (see GlobalClasses::compiled_css), not per-block order, and the class
	// attribute's own order carries no specificity weight.
	const applyClass = ( id ) =>
		setAttributes( {
			globalClasses: [ ...new Set( [ id, ...globalClasses ] ) ],
		} );
	const removeClass = ( id ) => {
		setAttributes( {
			globalClasses: globalClasses.filter( ( c ) => c !== id ),
		} );
		if ( activeTarget === `gc:${ id }` ) {
			setActiveTarget( 'local' );
		}
	};
	// Creating, converting and duplicating all used to wait for the server
	// before touching the editor at all, so on a slow connection naming a class
	// and pressing Enter looked like it had done nothing for several seconds —
	// and if the request failed, the class was applied anyway. They are all
	// immediate now; the write is queued and reported by class-library.js.
	const addClassByName = () => {
		const label = newClass.trim();
		if ( ! label ) {
			return;
		}
		const id = slug( label );

		const select = () => {
			applyClass( id );
			// The applied class becomes the active (selected) chip so it is
			// ready to style — but any hover/focus state the 3-dot menu had set
			// is dropped back to Normal, matching Elementor (the state does not
			// carry onto the new class).
			setActiveTarget( `gc:${ id }` );
			setActiveState( '' );
			setNewClass( '' );
			setComboFocus( false );
		};

		// Two labels can slug to one id ("Card box" and "card-box"). Creating
		// over the top of the existing class would replace everything it styles
		// with an empty style set, on every block already using it — so an id
		// that is already taken is applied rather than recreated.
		if ( library.some( ( c ) => c.id === id ) ) {
			select();
			return;
		}

		saveClass( { id, label, styles: emptyStyles() } );
		select();
	};
	const doConvert = () => {
		const label = ( convName || '' ).trim();
		if ( ! label ) {
			return;
		}
		const id = slug( label );
		const existing = library.find( ( c ) => c.id === id );
		if ( existing ) {
			// Same guard as above: converting into a name already in use would
			// otherwise overwrite that class everywhere it is applied.
			applyClass( id );
			setActiveTarget( `gc:${ id }` );
			setConvName( null );
			return;
		}

		const styleObj = { ...emptyStyles(), ...styles };
		saveClass( { id, label, styles: styleObj } );
		applyClass( id );
		setAttributes( { styles: emptyStyles() } );
		setActiveTarget( `gc:${ id }` );
		setConvName( null );
	};
	const selectExisting = ( id ) => {
		applyClass( id );
		// Same as addClassByName: the applied class becomes the active chip,
		// but the interaction state resets to Normal so a hover/focus left over
		// from the previous target does not carry onto it.
		setActiveTarget( `gc:${ id }` );
		setActiveState( '' );
		setNewClass( '' );
		setComboFocus( false );
	};
	// Rename a global class in place — keeps its id (the .ablocks-gc-<id> selector
	// and every element applying it stay valid); only the display label changes.
	const renameClass = ( id, label ) => {
		const clean = ( label || '' ).trim();
		const c = library.find( ( x ) => x.id === id );
		if ( ! clean || ! c || clean === c.label ) {
			return;
		}
		saveClass( { id, label: clean, styles: c.styles || emptyStyles() } );
	};
	// Duplicate a global class into a fresh copy (new id + "… copy" label), apply
	// it to the block, and make the copy the active target.
	const duplicateClass = ( id ) => {
		const c = library.find( ( x ) => x.id === id );
		if ( ! c ) {
			return;
		}
		const base = `${ c.label || id } copy`;
		let newId = slug( base );
		let n = 2;
		while ( library.some( ( x ) => x.id === newId ) ) {
			newId = slug( `${ base } ${ n++ }` );
		}
		const styleObj = c.styles
			? JSON.parse( JSON.stringify( c.styles ) )
			: emptyStyles();
		saveClass( { id: newId, label: base, styles: styleObj } );
		applyClass( newId );
		setActiveTarget( `gc:${ newId }` );
	};
	// Delete a global class from the whole library (class manager). Unapplies it
	// from this block too and drops it from the library after the server confirms.
	const deleteGlobalClass = ( id ) => {
		deleteClass( id );
		if ( globalClasses.includes( id ) ) {
			setAttributes( {
				globalClasses: globalClasses.filter( ( c ) => c !== id ),
			} );
		}
		if ( activeTarget === `gc:${ id }` ) {
			setActiveTarget( 'local' );
		}
	};

	// Class search combobox data.
	const comboApplied = new Set( globalClasses );
	const comboQuery = newClass.trim().toLowerCase();
	const comboMatches = library
		.filter( ( c ) => ! comboApplied.has( c.id ) )
		.filter(
			( c ) =>
				! comboQuery ||
				( c.label || '' ).toLowerCase().includes( comboQuery ) ||
				c.id.includes( comboQuery )
		)
		.slice( 0, 8 );
	const comboExact = library.some(
		( c ) =>
			( c.label || '' ).toLowerCase() === comboQuery ||
			c.id === comboQuery
	);

	const stateLabel =
		STATES.find( ( x ) => x.key === activeState )?.label || 'Normal';

	return {
		// raw block attributes + writer (Advanced panels, custom CSS, visibility…)
		attributes,
		setAttributes,
		// model
		styles,
		currentStyles,
		s,
		t,
		inheritedTypography: inheritedTypo,
		activeState,
		setActiveState,
		setState,
		setTypography,
		sd,
		resolved,
		inherited,
		dimValue,
		inheritedDim,
		bucketKey,
		dev,
		stateLabel,
		shadowedProps,
		clearShadowed,
		// device
		activeDevice,
		activeDeviceId,
		RESPONSIVE_DEVICES,
		pickDevice,
		// flex-item context
		parentIsFlex,
		parentIsGrid,
		parentIsFlexItem,
		// classes
		library,
		globalClasses,
		activeTarget,
		setActiveTarget,
		activeClassId,
		activeClass,
		newClass,
		setNewClass,
		convName,
		setConvName,
		comboFocus,
		setComboFocus,
		comboMatches,
		comboExact,
		applyClass,
		removeClass,
		addClassByName,
		doConvert,
		selectExisting,
		renameClass,
		duplicateClass,
		deleteGlobalClass,
		// animations
		animations,
		setAnimations,
		addAnimation,
		updateAnimation,
		removeAnimation,
		moveAnimation,
	};
}
