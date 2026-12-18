/**
 * Padding / margin, laid out the way Elementor's atomic Spacing panel is:
 *
 *   Margin                                    [link]
 *   Top                    Right
 *   [▣  0        PX ▾]     [▣  0        PX ▾]
 *   Bottom                 Left
 *   [▣  0        PX ▾]     [▣  0        PX ▾]
 *
 * Two columns, one labelled cell per side, a side glyph inside each field, and
 * — the part the shared Dimensions control never offered — a unit picker on
 * every side, so `padding-top: 2rem` can sit next to `padding-left: 10px`.
 *
 * The value keeps the Dimensions shape (`isLinked` / `common` / `top`… /
 * `unit`) and only ADDS `topUnit`, `rightUnit`, `bottomUnit`, `leftUnit`. A
 * side with no unit of its own falls back to the group `unit`, so anything
 * saved before this renders exactly as it did — which matters here, because the
 * atomic style class is a hash of compiled output and a changed declaration
 * would orphan every already-published block.
 *
 * `inherited` is what a wider device (or, failing that, Desktop) already sets
 * for each side — resolved by `useAtomic`'s `inheritedDim()`. An untouched
 * bucket shows it as a placeholder rather than a blank/zero field, so
 * switching to Tablet reads as "still 10px, inherited" instead of "the
 * Desktop value is gone", and typing overrides only the side touched.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { EdgeGlyph, MeasureCell } from './measure-field';

const SIDES = [
	{ key: 'top', label: __( 'Top', 'ablocks' ) },
	{ key: 'right', label: __( 'Right', 'ablocks' ) },
	{ key: 'bottom', label: __( 'Bottom', 'ablocks' ) },
	{ key: 'left', label: __( 'Left', 'ablocks' ) },
];

/**
 * A padding or margin group.
 *
 * @param {Object}   root0           Props.
 * @param {string}   root0.label     Group label.
 * @param {Object}   root0.value     The stored Dimensions object.
 * @param {Object}   root0.inherited The per-side values/units this bucket
 *                                   inherits from a wider device, keyed
 *                                   `top` / `topUnit` / … (see useAtomic's
 *                                   `inheritedDim()`).
 * @param {Function} root0.onChange  Writes the whole object back.
 * @return {JSX.Element} The group.
 */
export default function SpacingField( {
	label,
	value = {},
	inherited = {},
	onChange,
} ) {
	// `isLinked` defaults to true in the Dimensions shape, so an untouched value
	// starts linked — one number driving all four sides.
	const linked = value.isLinked !== false;
	// A representative fallback unit for the linked/group control — whichever
	// side the inherited chain actually set one for, else px.
	const inheritedUnit =
		inherited.topUnit ||
		inherited.rightUnit ||
		inherited.bottomUnit ||
		inherited.leftUnit ||
		'px';
	const groupUnit = value.unit || inheritedUnit;

	const set = ( patch ) => onChange( { ...value, ...patch } );

	// Linked edits write `common`, which the compiler emits as the shorthand.
	// The VALUE stays this bucket's own — undefined here is what makes the
	// field show the inherited placeholder below instead of a false "0".
	const sideValue = ( key ) => ( linked ? value.common : value[ key ] );
	const sideUnit = ( key ) =>
		linked
			? groupUnit
			: value[ key + 'Unit' ] || inherited[ key + 'Unit' ] || groupUnit;
	// What this side renders as while the bucket sets nothing of its own: a
	// wider device's value, so switching to Tablet/Mobile shows Desktop's
	// number is still in force rather than reading as lost.
	const sidePlaceholder = ( key ) => {
		const v = inherited[ key ];
		return v !== undefined && v !== '' ? String( v ) : '0';
	};

	const writeValue = ( key, next ) =>
		set( linked ? { common: next } : { [ key ]: next } );
	const writeUnit = ( key, next ) =>
		set( linked ? { unit: next } : { [ key + 'Unit' ]: next } );

	/*
	 * Unlinking copies the shared number onto all four sides, and re-linking
	 * takes the first side that has one. Without that the value would appear to
	 * vanish on every toggle, which is what makes a link button feel broken.
	 */
	const toggleLink = () => {
		if ( linked ) {
			const n = value.common ?? '';
			set( {
				isLinked: false,
				top: n,
				right: n,
				bottom: n,
				left: n,
			} );
			return;
		}
		const first = SIDES.map( ( s ) => value[ s.key ] ).find(
			( v ) => v !== undefined && v !== ''
		);
		set( { isLinked: true, common: first ?? '' } );
	};

	return (
		<div className="ablocks-spacing">
			<div className="ablocks-spacing__head">
				<span className="ablocks-spacing__title">{ label }</span>
				<Button
					className="ablocks-spacing__link"
					icon={ linked ? 'admin-links' : 'editor-unlink' }
					isPressed={ linked }
					showTooltip
					label={
						linked
							? __( 'Edit sides separately', 'ablocks' )
							: __( 'Link all sides', 'ablocks' )
					}
					onClick={ toggleLink }
				/>
			</div>
			<div className="ablocks-mgrid">
				{ SIDES.map( ( side ) => (
					<MeasureCell
						key={ side.key }
						label={ side.label }
						dot={
							sideValue( side.key ) !== undefined &&
							sideValue( side.key ) !== ''
						}
						field={ {
							glyph: <EdgeGlyph side={ side.key } />,
							value: sideValue( side.key ),
							unit: sideUnit( side.key ),
							placeholder: sidePlaceholder( side.key ),
							onValue: ( next ) => writeValue( side.key, next ),
							onUnit: ( next ) => writeUnit( side.key, next ),
						} }
					/>
				) ) }
			</div>
		</div>
	);
}
