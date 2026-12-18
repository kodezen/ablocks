/**
 * The editor for one interaction, in Elementor's shape: a card below the list
 * holding Details and Settings, with every field on the panel's own
 * label-left / control-right row.
 *
 *   Details   Settings
 *   Trigger     [ Page load     ▾ ]
 *   Effect      [ Fade          ▾ ]
 *   Type        [ In ][ Out ]
 *   Direction   [ ↑ ][ ↓ ][ ← ][ → ]
 *   Repeat      [ Once          ▾ ]
 *   Duration    [ 600        MS ]
 *   Delay       [ 0          MS ]
 *   Easing      [ Ease In       ▾ ]
 *
 * The card carries no title, no reorder buttons and no remove: the list row it
 * belongs to owns all of that, which is what stopped every animation being its
 * own collapsible panel-within-a-panel.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import { TabPanel, ToggleControl } from '@wordpress/components';
import ABlocksSelectControl from '@Controls/select';
import ABlocksButtonGroup from '@Components/button-group';
import MeasureField, { MeasureCell, PanelRow } from './measure-field';
import {
	TRIGGERS,
	EFFECTS,
	EASINGS,
	DIRECTIONS,
	REPEATS,
	runsOn,
} from './animations';

const noop = () => {};

const TYPE_OPTIONS = [
	{ value: 'in', label: __( 'In', 'ablocks' ) },
	{ value: 'out', label: __( 'Out', 'ablocks' ) },
];

/** The four Elementor offers, in the order it shows them. */
const CARDINALS = [ 'top', 'bottom', 'left', 'right' ];

/**
 * The direction picker: one row, not a 3x3 pad.
 *
 * The pad was three rows tall — the single biggest thing in a popover that had
 * to fit under a sidebar row — for a control most animations set once. Elementor
 * offers the four cardinals in a row, so this does too.
 *
 * A diagonal that is already stored is appended rather than dropped, so content
 * authored against the old pad keeps rendering its own value and can still be
 * cleared; only NEW picks are limited to the four. The keyframe generator still
 * understands all eight.
 *
 * @param {Object}   root0          Props.
 * @param {string}   root0.value    Selected direction.
 * @param {Function} root0.onChange Direction writer.
 * @return {JSX.Element} The picker.
 */
function DirectionRow( { value, onChange } ) {
	const shown =
		CARDINALS.includes( value ) || ! value
			? CARDINALS
			: [ ...CARDINALS, value ];

	const options = shown
		.map( ( dir ) => DIRECTIONS.find( ( d ) => d.value === dir ) )
		.filter( Boolean )
		.map( ( d ) => ( {
			value: d.value,
			label: d.name,
			icon: (
				<span className="ablocks-icon ablocks-icon--glyphtext">
					{ d.label }
				</span>
			),
		} ) );

	return (
		<ABlocksButtonGroup
			label=""
			attributeName="direction"
			attributeValue={ value || '' }
			setAttributes={ noop }
			onChangeHandler={ ( next ) => onChange( next || '' ) }
			options={ options }
			isResponsive={ false }
			isInline={ false }
		/>
	);
}

/**
 * One interaction's fields.
 *
 * @param {Object}   root0          Props.
 * @param {Object}   root0.anim     The animation being edited.
 * @param {Array}    root0.devices  Responsive devices to toggle.
 * @param {Function} root0.onChange Animation writer.
 * @return {JSX.Element} The card.
 */
export default function AnimationEditor( { anim, devices, onChange } ) {
	const set = ( patch ) => onChange( { ...anim, ...patch } );

	const toggleDevice = ( id ) => {
		const off = { ...( anim.off || {} ) };
		if ( off[ id ] ) {
			delete off[ id ];
		} else {
			off[ id ] = true;
		}
		set( { off } );
	};

	const selectRow = ( label, value, options, onSelect ) => (
		<PanelRow label={ label }>
			<ABlocksSelectControl
				label=""
				attributeValue={ value }
				setAttributes={ noop }
				onChangeHandler={ onSelect }
				options={ options }
			/>
		</PanelRow>
	);

	// Duration and Delay pair up in the two-column grid rather than taking a row
	// each: they are read together, and the popover has to fit on screen.
	const msCell = ( label, value, fallback, onSet ) => (
		<MeasureCell
			label={ label }
			field={ {
				value: value ?? fallback,
				staticUnit: 'MS',
				min: 0,
				step: 50,
				onValue: onSet,
			} }
		/>
	);

	const details = (
		<>
			{ selectRow(
				__( 'Trigger', 'ablocks' ),
				anim.trigger || 'load',
				TRIGGERS,
				( v ) => set( { trigger: v } )
			) }
			{ selectRow(
				__( 'Effect', 'ablocks' ),
				anim.effect || 'fade',
				EFFECTS,
				( v ) => set( { effect: v } )
			) }

			<PanelRow label={ __( 'Type', 'ablocks' ) }>
				<ABlocksButtonGroup
					label=""
					attributeName="type"
					attributeValue={ anim.type || 'in' }
					setAttributes={ noop }
					onChangeHandler={ ( v ) => set( { type: v || 'in' } ) }
					options={ TYPE_OPTIONS }
					isResponsive={ false }
					isInline={ false }
				/>
			</PanelRow>

			<PanelRow label={ __( 'Direction', 'ablocks' ) }>
				<DirectionRow
					value={ anim.direction || '' }
					onChange={ ( direction ) => set( { direction } ) }
				/>
			</PanelRow>

			{ /* A scroll-linked animation is scrubbed by the element's travel
			     through the viewport, so it has a range instead of a duration. */ }
			{ anim.trigger === 'scrollOn' ? (
				<>
					<div className="ablocks-mgrid">
						<MeasureCell
							label={ __( 'Start', 'ablocks' ) }
							field={ {
								value: anim.start ?? 85,
								staticUnit: '%',
								onValue: ( v ) => set( { start: v } ),
							} }
						/>
						<MeasureCell
							label={ __( 'End', 'ablocks' ) }
							field={ {
								value: anim.end ?? 15,
								staticUnit: '%',
								onValue: ( v ) => set( { end: v } ),
							} }
						/>
					</div>
					<p className="ablocks-anim-help">
						{ __(
							'Viewport percentages where the animation begins and completes.',
							'ablocks'
						) }
					</p>
				</>
			) : (
				<>
					{ selectRow(
						__( 'Repeat', 'ablocks' ),
						anim.repeat || '',
						REPEATS,
						( v ) => set( { repeat: v } )
					) }
					{ anim.repeat === 'times' && (
						<PanelRow label={ __( 'Times', 'ablocks' ) }>
							<MeasureField
								value={ anim.times ?? 1 }
								noUnit
								min={ 1 }
								ariaLabel={ __( 'Times', 'ablocks' ) }
								onValue={ ( v ) => set( { times: v } ) }
							/>
						</PanelRow>
					) }
					<div className="ablocks-mgrid">
						{ msCell(
							__( 'Duration', 'ablocks' ),
							anim.duration,
							600,
							( v ) => set( { duration: v } )
						) }
						{ msCell(
							__( 'Delay', 'ablocks' ),
							anim.delay,
							0,
							( v ) => set( { delay: v } )
						) }
					</div>
					{ selectRow(
						__( 'Easing', 'ablocks' ),
						anim.easing || 'easeIn',
						EASINGS,
						( v ) => set( { easing: v } )
					) }
				</>
			) }
		</>
	);

	const settings = (
		<>
			<p className="ablocks-anim-help">
				{ __( 'Run this animation on:', 'ablocks' ) }
			</p>
			{ devices.map( ( d ) => (
				<ToggleControl
					key={ d.id }
					label={ d.label }
					checked={ runsOn( anim, d.id ) }
					onChange={ () => toggleDevice( d.id ) }
					__nextHasNoMarginBottom
				/>
			) ) }
		</>
	);

	return (
		<div className="ablocks-anim-card">
			<TabPanel
				className="ablocks-anim-tabs ablocks-inspector-tabs"
				activeClass="ablocks-inspector-tab__item--active"
				tabs={ [
					{
						name: 'details',
						title: __( 'Details', 'ablocks' ),
						className: 'ablocks-inspector-tab__item',
					},
					{
						name: 'settings',
						title: __( 'Settings', 'ablocks' ),
						className: 'ablocks-inspector-tab__item',
					},
				] }
			>
				{ ( tab ) => ( tab.name === 'details' ? details : settings ) }
			</TabPanel>
		</div>
	);
}
