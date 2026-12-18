import { resolveResponsive, hasValue } from '@Utils/helper';
import { alignmentOptions } from '@Controls/alignment/helper';

// placeDivider / placePrice were plain strings before they became responsive,
// so both shapes are accepted: 'right' or { value, valueTablet, valueMobile }.
export const toPlacementObject = ( placement ) =>
	placement && typeof placement === 'object'
		? placement
		: { value: placement ?? '' };

export const getPlacement = ( placement, device = '' ) =>
	resolveResponsive(
		device,
		( suffix ) => toPlacementObject( placement )[ 'value' + suffix ]
	) ?? '';

// Every placement used on some device. A single entry means the item keeps
// the legacy single-slot markup, so blocks saved before placements became
// responsive still validate.
export const getUsedPlacements = ( placement ) => {
	const object = toPlacementObject( placement );
	return [
		...new Set(
			Object.keys( object )
				.filter( ( key ) => /^value/.test( key ) )
				.map( ( key ) => object[ key ] )
				.filter( hasValue )
		),
	];
};

// Writes one device's placement; collapses back to a plain string when only
// the desktop value is left.
export const setPlacement = ( placement, key, value ) => {
	const object = { ...toPlacementObject( placement ), [ key ]: value };
	const isDesktopOnly = Object.keys( object ).every(
		( name ) => name === 'value' || ! hasValue( object[ name ] )
	);
	return isDesktopOnly ? object.value : object;
};

// Placement select value for the device being edited, inherited when unset.
export const getPlacementControlValue = ( placement, device ) => ( {
	[ 'value' + device ]: getPlacement( placement, device ),
} );

// Mirrors get_slot_class_name(): only class-name characters, as the name also
// lands in a CSS selector.
export const getSlotClassName = ( kind, placement ) =>
	`ablocks-price-menu-${ kind }-slot--${ placement
		.replace( /\s+/g, '-' )
		.replace( /%[a-fA-F0-9]{2}/g, '' )
		.replace( /[^A-Za-z0-9_-]/g, '' ) }`;

// display for one slot on one device; nothing while a single placement is used.
export const getSlotCSS = ( placement, slot, device = '' ) => {
	if ( getUsedPlacements( placement ).length < 2 ) {
		return {};
	}
	return {
		display: getPlacement( placement, device ) === slot ? 'block' : 'none',
	};
};

// Price alignment: picking a value marks it as user-set (priceAlignmentCustom),
// which switches the price to the row layout of get_price_row_css.
export const priceAlignmentOptions = alignmentOptions.filter(
	( option ) => option.value !== 'justify'
);

export const getPriceAlignmentChange = ( priceAlignment, key, value ) => ( {
	priceAlignment: { ...priceAlignment, [ key ]: value },
	priceAlignmentCustom: true,
} );
