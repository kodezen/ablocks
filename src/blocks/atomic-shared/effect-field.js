/**
 * Repeatable effect field — the Elementor pattern.
 *
 *   Box shadow                                   +
 *   [ Outset: 0px 0px 10px 0px            ] [x]
 *   [ Inset: 2px 2px 4px 0px              ] [x]
 *
 * `+` appends an entry. Each entry is a summary row; clicking it opens a
 * popover with that entry's real fields. Entries are stored as an array on the
 * active bucket, so they are per-breakpoint and per-state like every other
 * atomic prop, and compile through `effects.js`.
 */
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Popover, ToggleControl } from '@wordpress/components';
import classNames from 'classnames';
import ABlocksColorControl from '@Controls/color';
import ABlocksSelectControl from '@Controls/select';
import SortableList from './sortable-list';
import MediaField from './media-field';
import MeasureField, { MeasureCell, PanelRow } from './measure-field';
import {
	EFFECTS,
	SHADOW_POSITIONS,
	TRANSFORM_TYPES,
	FLIP_AXES,
	TRANSITION_PROPERTIES,
	TRANSITION_EASINGS,
	FILTER_TYPES,
	filterMeta,
} from './effects';
import {
	overlayDefaults,
	overlaySummary,
	OVERLAY_TYPES,
	GRADIENT_TYPES,
	BG_SIZES,
	BG_POSITIONS,
	BG_REPEATS,
	BG_ATTACHMENTS,
} from './background';

const noop = () => {};

/**
 * Every repeatable prop this field can drive.
 *
 * Background overlay is not an "effect" — it compiles through background.js
 * into five declarations rather than one — but it is the same UI: a `+`, a
 * summary row per layer, and a popover with that layer's fields. Rather than a
 * second near-identical component, it joins the lookup here.
 */
const SPECS = {
	...EFFECTS,
	backgroundOverlay: {
		label: __( 'Overlay', 'ablocks' ),
		defaults: overlayDefaults,
		summary: overlaySummary,
	},
};

/**
 * A colour row for an entry member.
 *
 * @param {Object}   root0            Props.
 * @param {string}   root0.label      Row label.
 * @param {string}   root0.value      Current colour.
 * @param {Function} root0.onChange   Colour writer.
 * @param {Object}   root0.attributes Block attributes (for the colour control).
 * @return {JSX.Element} The row.
 */
function ColorRow( { label, value, onChange, attributes } ) {
	return (
		<PanelRow label={ label }>
			<ABlocksColorControl
				label=""
				attributeName="color"
				attributeValue={ value }
				setAttributes={ noop }
				onChangeHandler={ ( name, next ) => onChange( next || '' ) }
				resetHandler={ () => onChange( '' ) }
				showGlobal={ false }
				allowGlobalColor={ false }
				attributes={ attributes }
			/>
		</PanelRow>
	);
}

/**
 * A select row for an entry member.
 *
 * @param {Object}   root0          Props.
 * @param {string}   root0.label    Row label.
 * @param {string}   root0.value    Current value.
 * @param {Array}    root0.options  Select options.
 * @param {Function} root0.onChange Value writer.
 * @return {JSX.Element} The row.
 */
function SelectRow( { label, value, options, onChange } ) {
	return (
		<PanelRow label={ label }>
			<ABlocksSelectControl
				label=""
				attributeValue={ value }
				setAttributes={ noop }
				onChangeHandler={ onChange }
				options={ options }
			/>
		</PanelRow>
	);
}

/**
 * Per-effect entry editors, laid out on the same rows and fields as the rest of
 * the Style tab — a popover that looked like a different product was the point
 * of the rewrite.
 *
 * @param {Object}   root0            Props.
 * @param {string}   root0.prop       Effect prop name.
 * @param {Object}   root0.entry      The entry being edited.
 * @param {Function} root0.onChange   Entry writer.
 * @param {Object}   root0.attributes Block attributes (for the colour control).
 * @return {JSX.Element} The editor.
 */
function EntryEditor( { prop, entry, onChange, attributes } ) {
	const set = ( patch ) => onChange( { ...entry, ...patch } );

	// A number cell in the two-column grid. `unit` is a fixed label; the entry
	// shapes here store plain numbers, not Range objects.
	const cell = ( label, member, unit, extra = {} ) => (
		<MeasureCell
			key={ member }
			label={ label }
			field={ {
				value: entry[ member ],
				staticUnit: unit,
				onValue: ( next ) =>
					set( {
						[ member ]: next === '' ? '' : parseFloat( next ),
					} ),
				...extra,
			} }
		/>
	);

	if ( prop === 'textShadow' ) {
		return (
			<>
				<ColorRow
					label={ __( 'Color', 'ablocks' ) }
					value={ entry.color }
					onChange={ ( next ) => set( { color: next } ) }
					attributes={ attributes }
				/>
				<div className="ablocks-mgrid">
					{ cell( __( 'Horizontal', 'ablocks' ), 'x', 'PX' ) }
					{ cell( __( 'Vertical', 'ablocks' ), 'y', 'PX' ) }
					{ cell( __( 'Blur', 'ablocks' ), 'blur', 'PX' ) }
				</div>
			</>
		);
	}

	if ( prop === 'boxShadow' ) {
		return (
			<>
				<ColorRow
					label={ __( 'Color', 'ablocks' ) }
					value={ entry.color }
					onChange={ ( next ) => set( { color: next } ) }
					attributes={ attributes }
				/>
				<SelectRow
					label={ __( 'Position', 'ablocks' ) }
					value={ entry.position || 'outset' }
					options={ SHADOW_POSITIONS }
					onChange={ ( position ) => set( { position } ) }
				/>
				<div className="ablocks-mgrid">
					{ cell( __( 'Horizontal', 'ablocks' ), 'x', 'PX' ) }
					{ cell( __( 'Vertical', 'ablocks' ), 'y', 'PX' ) }
					{ cell( __( 'Blur', 'ablocks' ), 'blur', 'PX' ) }
					{ cell( __( 'Spread', 'ablocks' ), 'spread', 'PX' ) }
				</div>
			</>
		);
	}

	if ( prop === 'backgroundOverlay' ) {
		const isImage = entry.type === 'image';
		return (
			<>
				<SelectRow
					label={ __( 'Type', 'ablocks' ) }
					value={ entry.type || 'gradient' }
					options={ OVERLAY_TYPES }
					onChange={ ( type ) => set( { type } ) }
				/>

				{ isImage ? (
					<>
						<MediaField
							url={ entry.url }
							id={ entry.imageId }
							onSelect={ ( media ) =>
								set( {
									url: media?.url || '',
									imageId: media?.id || 0,
								} )
							}
							onRemove={ () => set( { url: '', imageId: 0 } ) }
							placeholder={ __( 'Choose image', 'ablocks' ) }
						/>
						<SelectRow
							label={ __( 'Size', 'ablocks' ) }
							value={ entry.size || '' }
							options={ BG_SIZES }
							onChange={ ( size ) => set( { size } ) }
						/>
						<SelectRow
							label={ __( 'Position', 'ablocks' ) }
							value={ entry.position || '' }
							options={ BG_POSITIONS }
							onChange={ ( position ) => set( { position } ) }
						/>
						<SelectRow
							label={ __( 'Repeat', 'ablocks' ) }
							value={ entry.repeat || '' }
							options={ BG_REPEATS }
							onChange={ ( repeat ) => set( { repeat } ) }
						/>
						<SelectRow
							label={ __( 'Attachment', 'ablocks' ) }
							value={ entry.attachment || '' }
							options={ BG_ATTACHMENTS }
							onChange={ ( attachment ) => set( { attachment } ) }
						/>
					</>
				) : (
					<>
						<SelectRow
							label={ __( 'Gradient', 'ablocks' ) }
							value={ entry.gradientType || 'linear' }
							options={ GRADIENT_TYPES }
							onChange={ ( gradientType ) =>
								set( { gradientType } )
							}
						/>
						<ColorRow
							label={ __( 'From', 'ablocks' ) }
							value={ entry.from }
							onChange={ ( next ) =>
								set( { from: next || '#000000' } )
							}
							attributes={ attributes }
						/>
						<ColorRow
							label={ __( 'To', 'ablocks' ) }
							value={ entry.to }
							onChange={ ( next ) =>
								set( { to: next || 'rgba(0, 0, 0, 0)' } )
							}
							attributes={ attributes }
						/>
						<div className="ablocks-mgrid">
							{ cell(
								__( 'From stop', 'ablocks' ),
								'fromStop',
								'%'
							) }
							{ cell(
								__( 'To stop', 'ablocks' ),
								'toStop',
								'%'
							) }
							{ entry.gradientType !== 'radial' &&
								cell(
									__( 'Angle', 'ablocks' ),
									'angle',
									'DEG'
								) }
						</div>
						{ entry.gradientType === 'radial' && (
							<SelectRow
								label={ __( 'Center', 'ablocks' ) }
								value={ entry.radialPosition || '' }
								options={ BG_POSITIONS }
								onChange={ ( radialPosition ) =>
									set( { radialPosition } )
								}
							/>
						) }
					</>
				) }
			</>
		);
	}

	if ( prop === 'transform' ) {
		const type = entry.type || 'move';
		const isMove = type === 'move';
		const isScale = type === 'scale';
		const isRotate = type === 'rotate';
		const isSkew = type === 'skew';
		const isFlip = type === 'flip';
		const proportional = entry.proportional !== false;

		// Move is the one transform with a real unit choice, so its fields get
		// the picker and write the entry's own `unit` member.
		const moveCell = ( label, member ) => (
			<MeasureCell
				key={ member }
				label={ label }
				field={ {
					value: entry[ member ],
					unit: entry.unit || 'px',
					onValue: ( next ) =>
						set( {
							[ member ]: next === '' ? '' : parseFloat( next ),
						} ),
					onUnit: ( next ) => set( { unit: next } ),
				} }
			/>
		);

		let angleUnit = null;
		if ( isRotate || isSkew ) {
			angleUnit = 'DEG';
		}

		return (
			<>
				<SelectRow
					label={ __( 'Type', 'ablocks' ) }
					value={ type }
					options={ TRANSFORM_TYPES }
					onChange={ ( next ) => set( { type: next } ) }
				/>

				{ isFlip && (
					<SelectRow
						label={ __( 'Axis', 'ablocks' ) }
						value={ entry.axis || 'x' }
						options={ FLIP_AXES }
						onChange={ ( axis ) => set( { axis } ) }
					/>
				) }

				{ isScale && (
					<PanelRow label={ __( 'Proportional', 'ablocks' ) }>
						<ToggleControl
							label=""
							checked={ proportional }
							onChange={ ( value ) =>
								set( { proportional: value } )
							}
							__nextHasNoMarginBottom
						/>
					</PanelRow>
				) }

				{ ! isFlip && (
					<div className="ablocks-mgrid">
						{ isMove && moveCell( 'X', 'x' ) }
						{ isMove && moveCell( 'Y', 'y' ) }
						{ isMove &&
							cell( 'Z', 'z', 'PX', {
								// translateZ takes a length, never a percentage.
								unit: 'px',
							} ) }

						{ isScale &&
							cell(
								proportional ? __( 'Scale', 'ablocks' ) : 'X',
								'x',
								'',
								{ noUnit: true, step: 0.1 }
							) }
						{ isScale &&
							! proportional &&
							cell( 'Y', 'y', '', { noUnit: true, step: 0.1 } ) }
						{ isScale &&
							! proportional &&
							cell( 'Z', 'z', '', { noUnit: true, step: 0.1 } ) }

						{ ( isRotate || isSkew ) &&
							cell( 'X', 'x', angleUnit ) }
						{ ( isRotate || isSkew ) &&
							cell( 'Y', 'y', angleUnit ) }
						{ isRotate && cell( 'Z', 'z', angleUnit ) }
					</div>
				) }
			</>
		);
	}

	if ( prop === 'transition' ) {
		return (
			<>
				<SelectRow
					label={ __( 'Property', 'ablocks' ) }
					value={ entry.property || 'all' }
					options={ TRANSITION_PROPERTIES }
					onChange={ ( property ) => set( { property } ) }
				/>
				<SelectRow
					label={ __( 'Easing', 'ablocks' ) }
					value={ entry.easing || 'ease' }
					options={ TRANSITION_EASINGS }
					onChange={ ( easing ) => set( { easing } ) }
				/>
				<div className="ablocks-mgrid">
					{ cell( __( 'Duration', 'ablocks' ), 'duration', 'MS', {
						step: 50,
					} ) }
					{ cell( __( 'Delay', 'ablocks' ), 'delay', 'MS', {
						step: 50,
					} ) }
				</div>
			</>
		);
	}

	// filter / backdropFilter
	const meta = filterMeta( entry.type );
	return (
		<>
			<SelectRow
				label={ __( 'Type', 'ablocks' ) }
				value={ entry.type || 'blur' }
				options={ FILTER_TYPES.map( ( f ) => ( {
					label: f.label,
					value: f.value,
				} ) ) }
				onChange={ ( type ) =>
					set( { type, value: filterMeta( type ).def } )
				}
			/>
			<PanelRow label={ __( 'Amount', 'ablocks' ) }>
				<MeasureField
					value={ entry.value }
					staticUnit={ meta.unit.toUpperCase() }
					ariaLabel={ __( 'Amount', 'ablocks' ) }
					onValue={ ( next ) =>
						set( { value: next === '' ? '' : parseFloat( next ) } )
					}
				/>
			</PanelRow>
		</>
	);
}

/**
 * One repeatable effect prop.
 *
 * @param {Object}      root0        Props.
 * @param {Object}      root0.atomic The shared atomic hook value.
 * @param {string}      root0.prop   Effect prop name (boxShadow, transform…).
 * @param {JSX.Element} root0.action Extra header control, if any.
 * @return {JSX.Element} The field.
 */
export default function EffectField( { atomic, prop, action = null } ) {
	const { sd, setState, attributes } = atomic;
	const [ openIndex, setOpenIndex ] = useState( null );

	const spec = SPECS[ prop ];
	const raw = sd( prop );
	const entries = Array.isArray( raw ) ? raw : [];

	const write = ( next ) => setState( { [ prop ]: next.length ? next : '' } );

	// Filter / backdrop-filter rows also get a Duplicate button (Elementor
	// offers it there); the other effect lists only asked for the show/hide
	// toggle below, so duplicate stays scoped to the two filter props.
	const canDuplicate = prop === 'filter' || prop === 'backdropFilter';

	// `+` only appends a new entry, in its valid default state, and leaves it
	// closed — clicking the entry's own summary row is what opens its editor.
	// Opening the popover from `add()` too meant a second click was needed just
	// to close the one nobody asked to see, and made adding several entries in
	// a row fight the popover that kept reopening under the cursor.
	const add = () => {
		write( [ ...entries, spec.defaults() ] );
	};
	const update = ( i, entry ) =>
		write( entries.map( ( e, n ) => ( n === i ? entry : e ) ) );
	const remove = ( i ) => {
		write( entries.filter( ( e, n ) => n !== i ) );
		setOpenIndex( null );
	};
	// A disabled entry stays in the list (and its fields keep whatever the
	// author had set) but is skipped by both CSS compilers — see the
	// `!e.disabled` filter in effectToCss() and the disabled check in
	// StyleEffects::to_css(). Lets an author try an effect off without losing
	// its settings, the way Elementor's per-item eye toggle works.
	const toggleDisabled = ( i ) =>
		update( i, { ...entries[ i ], disabled: ! entries[ i ].disabled } );
	const duplicate = ( i ) => {
		write( [
			...entries.slice( 0, i + 1 ),
			{ ...entries[ i ] },
			...entries.slice( i + 1 ),
		] );
		setOpenIndex( null );
	};

	return (
		<div className="ablocks-eff">
			<div className="ablocks-eff__head">
				<span className="ablocks-eff__label">{ spec.label }</span>
				{ entries.length > 0 && (
					<span className="ablocks-eff__dot" aria-hidden="true" />
				) }
				{ /* An optional settings control for the prop as a whole —
				     transform-origin belongs to the transform list, not to any
				     one entry in it. */ }
				{ action && (
					<span className="ablocks-eff__action">{ action }</span>
				) }
				<Button
					className="ablocks-eff__add"
					icon="plus-alt2"
					label={ __( 'Add', 'ablocks' ) }
					showTooltip
					onClick={ add }
				/>
			</div>

			<SortableList
				id={ `ablocks-eff-${ prop }` }
				items={ entries }
				onReorder={ write }
				onDragStart={ () => setOpenIndex( null ) }
				renderItem={ ( entry, i, handleProps ) => (
					<div
						className={ classNames( 'ablocks-eff__item', {
							'ablocks-eff__item--disabled': entry.disabled,
						} ) }
					>
						<span
							className="ablocks-eff__grip"
							{ ...handleProps }
							aria-label={ __( 'Reorder', 'ablocks' ) }
						>
							<span className="dashicons dashicons-menu" />
						</span>
						<button
							type="button"
							className="ablocks-eff__summary"
							onClick={ () =>
								setOpenIndex( openIndex === i ? null : i )
							}
						>
							{ spec.summary( entry ) }
						</button>
						<Button
							className="ablocks-eff__toggle"
							icon={
								<span
									className={ `ablocks-icon ablocks-icon--${
										entry.disabled ? 'eye-slash' : 'eye'
									}` }
								/>
							}
							label={
								entry.disabled
									? __( 'Enable', 'ablocks' )
									: __( 'Disable', 'ablocks' )
							}
							showTooltip
							onClick={ () => toggleDisabled( i ) }
						/>
						{ canDuplicate && (
							<Button
								className="ablocks-eff__duplicate"
								icon="admin-page"
								label={ __( 'Duplicate', 'ablocks' ) }
								showTooltip
								onClick={ () => duplicate( i ) }
							/>
						) }
						<Button
							className="ablocks-eff__remove"
							icon="no-alt"
							label={ __( 'Remove', 'ablocks' ) }
							showTooltip
							onClick={ () => remove( i ) }
						/>
						{ openIndex === i && (
							<Popover
								className="ablocks-eff__popover"
								// Opens toward the outside of the sidebar rather
								// than over the row that triggered it, so the
								// entry stays visible while its editor is open —
								// the same preference `AblocksPopover` already
								// defaults to (`left-end`) for the colour picker.
								// `flip` falls back to the right when the editor
								// canvas doesn't have room on the left (a narrow
								// browser window, or the block sitting near the
								// left edge), and `shift` keeps it from clipping
								// the viewport vertically either way.
								placement="left-start"
								offset={ 8 }
								resize
								flip
								shift
								onClose={ () => {
									// An image overlay's picker opens the media
									// modal in the admin document, outside this
									// popover, which reads as a focus-outside.
									// Closing here unmounted the MediaUpload
									// inside, and MediaUpload removes its frame
									// on unmount — leaving the modal open with
									// nothing in it. Stay open until it closes;
									// the modal marks <body> before it takes focus.
									if (
										document.body.classList.contains(
											'modal-open'
										)
									) {
										return;
									}
									setOpenIndex( null );
								} }
								focusOnMount="firstElement"
							>
								<div className="ablocks-eff__popover-inner">
									<EntryEditor
										prop={ prop }
										entry={ entry }
										attributes={ attributes }
										onChange={ ( next ) =>
											update( i, next )
										}
									/>
								</div>
							</Popover>
						) }
					</div>
				) }
			/>
		</div>
	);
}
