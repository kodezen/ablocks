/**
 * The row primitives the atomic panels share: a label-left / control-right row,
 * and the measurement field that usually sits in it — an optional glyph, a
 * number, and a unit picker, all inside one small box.
 *
 * Spacing, border width and border radius all want the same control — a value
 * with its own unit, marked with a glyph so a grid of four identical boxes
 * stays readable. Keeping one implementation is what stops them drifting apart,
 * and there is a second reason to have it in one place: WP admin styles
 * `input[type="number"]` at 0-1-1 specificity with its own border, margin and
 * 30px min-height, so every one of these fields needs the same two-class
 * override to look right.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import { Dropdown } from '@wordpress/components';

export const MEASURE_UNITS = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ];

/** The box outline every glyph shares. */
const GLYPH_BOX = 'M3.5 3.5h13v13h-13z';

/** Which edge of that box each side highlights. */
const EDGE_PATH = {
	top: 'M3.5 3.5h13',
	right: 'M16.5 3.5v13',
	bottom: 'M3.5 16.5h13',
	left: 'M3.5 3.5v13',
};

/** Which corner of that box each corner highlights, drawn as a rounded elbow. */
const CORNER_PATH = {
	topLeft: 'M3.5 9V6a2.5 2.5 0 0 1 2.5-2.5h3',
	topRight: 'M11 3.5h3A2.5 2.5 0 0 1 16.5 6v3',
	bottomRight: 'M16.5 11v3a2.5 2.5 0 0 1-2.5 2.5h-3',
	bottomLeft: 'M9 16.5H6A2.5 2.5 0 0 1 3.5 14v-3',
};

const Glyph = ( { d } ) => (
	<svg
		className="ablocks-mfield__glyph"
		viewBox="0 0 20 20"
		fill="none"
		stroke="currentColor"
		strokeLinecap="round"
		aria-hidden="true"
		focusable="false"
	>
		<path d={ GLYPH_BOX } strokeWidth="1" opacity="0.3" />
		{ d && <path d={ d } strokeWidth="2" /> }
	</svg>
);

/**
 * A box with one edge lit.
 *
 * @param {Object} root0      Props.
 * @param {string} root0.side 'top' | 'right' | 'bottom' | 'left'.
 * @return {JSX.Element} The glyph.
 */
export const EdgeGlyph = ( { side } ) => <Glyph d={ EDGE_PATH[ side ] } />;

/**
 * A box with one corner lit.
 *
 * @param {Object} root0        Props.
 * @param {string} root0.corner 'topLeft' | 'topRight' | 'bottomRight' | 'bottomLeft'.
 * @return {JSX.Element} The glyph.
 */
export const CornerGlyph = ( { corner } ) => (
	<Glyph d={ CORNER_PATH[ corner ] } />
);

/** A plain box, for the "applies to all sides" field. */
export const BoxGlyph = () => <Glyph />;

/**
 * The unit picker that lives inside a field.
 *
 * @param {Object}   root0          Props.
 * @param {string}   root0.value    Current unit.
 * @param {Function} root0.onChange Unit writer.
 * @return {JSX.Element} The picker.
 */
export function UnitPicker( { value, onChange } ) {
	return (
		<Dropdown
			className="ablocks-mfield__unit"
			popoverProps={ {
				placement: 'bottom-end',
				className: 'ablocks-mfield__unit-popover',
			} }
			renderToggle={ ( { isOpen, onToggle } ) => (
				<button
					type="button"
					className="ablocks-mfield__unit-toggle"
					aria-expanded={ isOpen }
					aria-label={ __( 'Unit', 'ablocks' ) }
					onClick={ onToggle }
				>
					{ value }
				</button>
			) }
			renderContent={ ( { onClose } ) => (
				<div className="ablocks-mfield__unit-menu">
					{ MEASURE_UNITS.map( ( unit ) => (
						<button
							type="button"
							key={ unit }
							className={
								unit === value ? 'is-active' : undefined
							}
							onClick={ () => {
								onChange( unit );
								onClose();
							} }
						>
							{ unit }
						</button>
					) ) }
				</div>
			) }
		/>
	);
}

/**
 * The field itself: glyph, number, unit.
 *
 * @param {Object}      root0             Props.
 * @param {JSX.Element} root0.glyph       Leading glyph, if any.
 * @param {string}      root0.value       Current measurement.
 * @param {string}      root0.unit        Current unit.
 * @param {Function}    root0.onValue     Measurement writer.
 * @param {Function}    root0.onUnit      Unit writer.
 * @param {string}      root0.ariaLabel   Accessible name for the input.
 * @param {string}      root0.staticUnit  A fixed unit label instead of a picker.
 * @param {boolean}     root0.noUnit      Render no unit affordance at all.
 * @param {number}      root0.min         Minimum accepted value.
 * @param {number}      root0.max         Maximum accepted value.
 * @param {number}      root0.step        Input step.
 * @param {string}      root0.placeholder Shown when this bucket stores nothing —
 *                                        the measurement actually in force.
 * @return {JSX.Element} The field.
 */
export default function MeasureField( {
	glyph = null,
	value,
	unit = 'px',
	onValue,
	onUnit,
	ariaLabel,
	staticUnit = '',
	noUnit = false,
	min,
	max,
	step,
	placeholder = '0',
} ) {
	return (
		<div className="ablocks-mfield">
			{ glyph }
			<input
				className="ablocks-mfield__input"
				type="number"
				value={ value ?? '' }
				placeholder={ placeholder }
				min={ min }
				max={ max }
				step={ step }
				aria-label={ ariaLabel }
				onChange={ ( e ) => onValue( e.target.value ) }
			/>
			{ /* Some measurements have exactly one sensible unit — opacity is
			     always a percentage — so a picker there would be a menu with a
			     single entry; others (a scale factor) have none at all. */ }
			{ noUnit && null }
			{ ! noUnit && staticUnit && (
				<em className="ablocks-mfield__static-unit">{ staticUnit }</em>
			) }
			{ ! noUnit && ! staticUnit && (
				<UnitPicker value={ unit } onChange={ onUnit } />
			) }
		</div>
	);
}

/**
 * A field in a labelled grid cell — the shape the two-column popovers use.
 *
 * @param {Object}  root0       Props.
 * @param {string}  root0.label Cell label.
 * @param {boolean} root0.dot   Whether to mark the cell as carrying a value.
 * @param {Object}  root0.field Props forwarded to MeasureField.
 * @return {JSX.Element} The cell.
 */
export function MeasureCell( { label, dot = false, field } ) {
	return (
		<div className="ablocks-mcell">
			<span className="ablocks-mcell__label">
				{ label }
				{ dot && (
					<i className="ablocks-mcell__dot" aria-hidden="true" />
				) }
			</span>
			<MeasureField { ...field } ariaLabel={ label } />
		</div>
	);
}

/**
 * A label-left / control-right row.
 *
 * @param {Object}      root0          Props.
 * @param {string}      root0.label    Row label.
 * @param {JSX.Element} root0.children The control.
 * @return {JSX.Element} The row.
 */
export function PanelRow( { label, children } ) {
	return (
		<div className="ablocks-prow">
			<span className="ablocks-prow__label">{ label }</span>
			<div className="ablocks-prow__control">{ children }</div>
		</div>
	);
}

/**
 * MeasureField props bound to an atomic Range prop ({ value, valueUnit }).
 *
 * Every panel that edits a length needs the same read/write pair, and getting
 * it subtly wrong — dropping the unit when only the number changes, say — is
 * silent. One helper, used everywhere.
 *
 * @param {Object} atomic    The shared atomic hook value.
 * @param {string} prop      Prop name.
 * @param {string} ariaLabel Accessible name for the input.
 * @return {Object} Props for MeasureField.
 */
export const atomicRange = ( atomic, prop, ariaLabel ) => {
	const stored = atomic.s?.[ prop ];
	const current = stored && typeof stored === 'object' ? stored : {};

	// What this device/state actually renders as, which for a device that
	// overrides nothing is the value inherited from a wider one.
	//
	// The VALUE deliberately stays the bucket's own — that is what makes the
	// reset affordance mean something — but the UNIT is a readout of what is in
	// force, and defaulting it to px was a lie with consequences: a width set
	// to 50% on desktop showed "PX" and an empty box on tablet, and typing 50
	// there wrote 50px. So the unit follows the same fallback chain as the
	// value, the inherited measurement shows as the placeholder, and a value
	// typed into an empty bucket adopts the unit already in force.
	const inherited = atomic.resolved?.( prop );
	const inheritedObj =
		inherited && typeof inherited === 'object' ? inherited : {};
	const unit = current.valueUnit || inheritedObj.valueUnit || 'px';

	return {
		value: current.value,
		unit,
		placeholder:
			current.value === undefined && inheritedObj.value !== undefined
				? String( inheritedObj.value )
				: '0',
		ariaLabel,
		onValue: ( next ) =>
			atomic.setState( {
				[ prop ]: {
					...current,
					value: next,
					valueUnit: unit,
				},
			} ),
		onUnit: ( next ) =>
			atomic.setState( { [ prop ]: { ...current, valueUnit: next } } ),
	};
};

/**
 * A labelled row holding a measurement bound to an atomic Range prop.
 *
 * @param {Object}      root0        Props.
 * @param {Object}      root0.atomic The shared atomic hook value.
 * @param {string}      root0.label  Row label.
 * @param {string}      root0.prop   Prop name.
 * @param {JSX.Element} root0.glyph  Leading glyph, if any.
 * @return {JSX.Element} The row.
 */
export function MeasureRow( { atomic, label, prop, glyph = null } ) {
	return (
		<PanelRow label={ label }>
			<MeasureField
				glyph={ glyph }
				{ ...atomicRange( atomic, prop, label ) }
			/>
		</PanelRow>
	);
}
