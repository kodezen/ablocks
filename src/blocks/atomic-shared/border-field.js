/**
 * Border width and radius, in Elementor's atomic shape:
 *
 *   Border width     [▢  1   PX ▾]  [⊞]
 *   Border radius    [▢  6   PX ▾]  [⛶]
 *                    ┌──────────────────────────┐
 *                    │ Top left     Top right   │
 *                    │ [◜ 20 PX]   [◝    PX]    │
 *                    │ Bottom left  Bottom right│
 *                    │ [◟    PX]   [◞ 50 %]     │
 *                    └──────────────────────────┘
 *
 * One field sets every side, and the button beside it opens a two-column
 * popover for overriding sides (or corners) individually. Those per-side values
 * are stored as their own props and emitted AFTER the uniform one, so the
 * cascade resolves them — a block that never opens the popover compiles exactly
 * as it did before the feature existed, which matters because the atomic style
 * class is a hash of compiled output.
 */
import React from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Popover } from '@wordpress/components';
import MeasureField, {
	MeasureCell,
	EdgeGlyph,
	CornerGlyph,
	BoxGlyph,
} from './measure-field';

const SIDES = [
	{ prop: 'Top', glyph: 'top', label: __( 'Top', 'ablocks' ) },
	{ prop: 'Right', glyph: 'right', label: __( 'Right', 'ablocks' ) },
	{ prop: 'Bottom', glyph: 'bottom', label: __( 'Bottom', 'ablocks' ) },
	{ prop: 'Left', glyph: 'left', label: __( 'Left', 'ablocks' ) },
];

const CORNERS = [
	{ prop: 'TopLeft', glyph: 'topLeft', label: __( 'Top left', 'ablocks' ) },
	{
		prop: 'TopRight',
		glyph: 'topRight',
		label: __( 'Top right', 'ablocks' ),
	},
	{
		prop: 'BottomLeft',
		glyph: 'bottomLeft',
		label: __( 'Bottom left', 'ablocks' ),
	},
	{
		prop: 'BottomRight',
		glyph: 'bottomRight',
		label: __( 'Bottom right', 'ablocks' ),
	},
];

/**
 * The per-side / per-corner toggle's icon: a box with its parts picked out.
 *
 * @param {Object}  root0         Props.
 * @param {boolean} root0.corners Whether to draw corners rather than edges.
 * @return {JSX.Element} The icon.
 */
const SplitIcon = ( { corners = false } ) => (
	<svg
		viewBox="0 0 20 20"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.4"
		strokeLinecap="round"
		aria-hidden="true"
		focusable="false"
	>
		{ corners ? (
			<>
				<path d="M3.5 7.5V5.5a2 2 0 0 1 2-2h2" />
				<path d="M12.5 3.5h2a2 2 0 0 1 2 2v2" />
				<path d="M16.5 12.5v2a2 2 0 0 1-2 2h-2" />
				<path d="M7.5 16.5h-2a2 2 0 0 1-2-2v-2" />
			</>
		) : (
			<>
				<path d="M6.5 3.5h10v10" opacity="0.35" />
				<path d="M3.5 6.5h10v10h-10z" />
			</>
		) }
	</svg>
);

const isSet = ( range ) =>
	!! range && range.value !== undefined && range.value !== '';

/**
 * One "uniform value + per-part overrides" row.
 *
 * @param {Object}   root0           Props.
 * @param {string}   root0.label     Row label.
 * @param {string}   root0.base      Prop name for the uniform value.
 * @param {Array}    root0.parts     Side or corner descriptors.
 * @param {boolean}  root0.corners   Whether the parts are corners.
 * @param {Function} root0.read      Reads a prop's Range object.
 * @param {Function} root0.write     Writes a prop's Range object.
 * @param {Function} root0.inherited Reads the Range a prop inherits from a
 *                                   wider device (undefined on the base).
 * @param {string}   root0.openFor   Which row's popover is open.
 * @param {Function} root0.setOpen   Opens/closes this row's popover.
 * @return {JSX.Element} The row.
 */
function SplitRow( {
	label,
	base,
	parts,
	corners,
	read,
	write,
	inherited = () => undefined,
	openFor,
	setOpen,
} ) {
	const overridden = parts.filter( ( p ) => isSet( read( base + p.prop ) ) );
	const open = openFor === base;

	// What a field renders with when this bucket stores nothing for it. The
	// uniform row takes the wider device's value; a side/corner takes this
	// bucket's uniform value first (it is emitted later, so it wins), then the
	// inherited side/corner, then the inherited uniform. Display only.
	const fallbackFor = ( prop ) => {
		const candidates =
			prop === base
				? [ inherited( base ) ]
				: [ read( base ), inherited( prop ), inherited( base ) ];
		return candidates.find( isSet ) || {};
	};

	const rangeProps = ( prop, glyphNode ) => {
		const current = read( prop );
		const fallback = fallbackFor( prop );
		// The unit in force, so an empty Tablet field under a 20% Desktop
		// radius reads "%" — and typing 8 there writes 8%, not 8px.
		const unit = current.valueUnit || fallback.valueUnit || 'px';
		return {
			glyph: glyphNode,
			value: current.value,
			unit,
			placeholder:
				! isSet( current ) && isSet( fallback )
					? String( fallback.value )
					: '0',
			onValue: ( next ) =>
				write( prop, {
					...current,
					value: next,
					valueUnit: unit,
				} ),
			onUnit: ( next ) => write( prop, { ...current, valueUnit: next } ),
		};
	};

	return (
		<div className="ablocks-border__row">
			<span className="ablocks-border__label">{ label }</span>
			<MeasureField
				{ ...rangeProps( base, <BoxGlyph /> ) }
				ariaLabel={ label }
			/>
			<Button
				className="ablocks-border__split"
				isPressed={ open || overridden.length > 0 }
				showTooltip
				label={
					corners
						? __( 'Set corners individually', 'ablocks' )
						: __( 'Set sides individually', 'ablocks' )
				}
				onClick={ () => setOpen( open ? null : base ) }
			>
				<SplitIcon corners={ corners } />
			</Button>

			{ open && (
				<Popover
					className="ablocks-border__popover"
					placement="bottom-end"
					offset={ 8 }
					resize
					flip
					shift
					onClose={ () => setOpen( null ) }
					focusOnMount="firstElement"
				>
					<div className="ablocks-mgrid ablocks-border__parts">
						{ parts.map( ( part ) => (
							<MeasureCell
								key={ part.prop }
								label={ part.label }
								dot={ isSet( read( base + part.prop ) ) }
								field={ rangeProps(
									base + part.prop,
									corners ? (
										<CornerGlyph corner={ part.glyph } />
									) : (
										<EdgeGlyph side={ part.glyph } />
									)
								) }
							/>
						) ) }
					</div>
				</Popover>
			) }
		</div>
	);
}

/**
 * The border width and radius rows.
 *
 * @param {Object}   root0           Props.
 * @param {Function} root0.read      Reads a prop's Range object.
 * @param {Function} root0.write     Writes a prop's Range object.
 * @param {Function} root0.inherited Reads the Range a prop inherits from a
 *                                   wider device (undefined on the base).
 * @param {string}   root0.openFor   Which row's popover is open.
 * @param {Function} root0.setOpen   Opens/closes a row's popover.
 * @return {JSX.Element} The rows.
 */
export default function BorderField( {
	read,
	write,
	inherited,
	openFor,
	setOpen,
} ) {
	return (
		<>
			<SplitRow
				label={ __( 'Border width', 'ablocks' ) }
				base="borderWidth"
				parts={ SIDES }
				corners={ false }
				read={ read }
				write={ write }
				inherited={ inherited }
				openFor={ openFor }
				setOpen={ setOpen }
			/>
			<SplitRow
				label={ __( 'Border radius', 'ablocks' ) }
				base="borderRadius"
				parts={ CORNERS }
				corners={ true }
				read={ read }
				write={ write }
				inherited={ inherited }
				openFor={ openFor }
				setOpen={ setOpen }
			/>
		</>
	);
}
