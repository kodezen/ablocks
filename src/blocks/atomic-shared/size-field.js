/**
 * Size, in Elementor's atomic shape: the six measurements as a two-column grid,
 * then overflow, then the rarely-touched pair behind "Show more".
 *
 *   Width              Height
 *   [  auto     PX ▾]  [  auto     PX ▾]
 *   Min width          Min height
 *   [           PX ▾]  [           PX ▾]
 *   Max width          Max height
 *   [           PX ▾]  [           PX ▾]
 *   ──────────────────────────────────────
 *   Overflow           [👁] [👁̸] [⇕]
 *              [ Show more ⌄ ]
 *   ── expanded ──
 *   Aspect ratio       [ 16 / 9        ▾ ]
 *   Object fit         [ cover         ▾ ]
 *   Object position    [ center center ▾ ]
 *
 * Width/height sit side by side because they are read as a pair, and the three
 * rows stack min above max the way the constraint actually reads.
 */
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import ABlocksSelectControl from '@Controls/select';
import ABlocksButtonGroup from '@Components/button-group';
import MeasureField, { PanelRow, atomicRange } from './measure-field';

const noop = () => {};

/** The six measurements, in the order they are laid out. */
const MEASURES = [
	{ prop: 'width', label: __( 'Width', 'ablocks' ) },
	{ prop: 'height', label: __( 'Height', 'ablocks' ) },
	{ prop: 'minWidth', label: __( 'Min width', 'ablocks' ) },
	{ prop: 'minHeight', label: __( 'Min height', 'ablocks' ) },
	{ prop: 'maxWidth', label: __( 'Max width', 'ablocks' ) },
	{ prop: 'maxHeight', label: __( 'Max height', 'ablocks' ) },
];

const OVERFLOW_ICONS = [
	{
		value: 'visible',
		label: __( 'Visible', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--eye" />,
	},
	{
		value: 'hidden',
		label: __( 'Hidden', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--eye-slash" />,
	},
	{
		value: 'auto',
		label: __( 'Auto (scroll)', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--mouse-scroll" />,
	},
];

const ASPECT_RATIOS = [
	'',
	'1 / 1',
	'4 / 3',
	'3 / 2',
	'16 / 9',
	'21 / 9',
	'3 / 4',
	'2 / 3',
	'9 / 16',
].map( ( v ) => ( { label: v || __( 'default', 'ablocks' ), value: v } ) );

const OBJECT_FITS = [
	'',
	'fill',
	'contain',
	'cover',
	'none',
	'scale-down',
].map( ( v ) => ( {
	label: v
		? v.charAt( 0 ).toUpperCase() + v.slice( 1 )
		: __( 'Default', 'ablocks' ),
	value: v,
} ) );

const OBJECT_POSITIONS = [
	'',
	'center center',
	'center left',
	'center right',
	'top center',
	'top left',
	'top right',
	'bottom center',
	'bottom left',
	'bottom right',
].map( ( v ) => ( {
	label: v
		? v.charAt( 0 ).toUpperCase() + v.slice( 1 )
		: __( 'Default', 'ablocks' ),
	value: v,
} ) );

/**
 * Size for an atomic block.
 *
 * @param {Object}  root0        Props.
 * @param {Object}  root0.atomic The shared atomic hook value.
 * @param {boolean} root0.height Whether the height measurements apply.
 * @return {JSX.Element} The fields.
 */
export default function SizeField( { atomic, height = true } ) {
	const { sd, setState } = atomic;
	const [ showMore, setShowMore ] = useState( false );

	// Height is meaningless on a few blocks, and dropping those cells keeps the
	// two-column grid paired rather than leaving holes.
	const measures = height
		? MEASURES
		: MEASURES.filter(
				( m ) => ! m.prop.toLowerCase().includes( 'height' )
		  );

	const select = ( label, base, options ) => (
		<PanelRow label={ label }>
			<ABlocksSelectControl
				label=""
				attributeValue={ sd( base ) || '' }
				setAttributes={ noop }
				onChangeHandler={ ( value ) => setState( { [ base ]: value } ) }
				options={ options }
			/>
		</PanelRow>
	);

	return (
		<div className="ablocks-size">
			<div className="ablocks-mgrid">
				{ measures.map( ( m ) => (
					<div className="ablocks-mcell" key={ m.prop }>
						<span className="ablocks-mcell__label">
							{ m.label }
						</span>
						<MeasureField
							{ ...atomicRange( atomic, m.prop, m.label ) }
						/>
					</div>
				) ) }
			</div>

			<hr className="ablocks-prule" />

			<PanelRow label={ __( 'Overflow', 'ablocks' ) }>
				<ABlocksButtonGroup
					label=""
					attributeName="overflow"
					attributeValue={ sd( 'overflow' ) || '' }
					setAttributes={ noop }
					onChangeHandler={ ( value ) =>
						setState( { overflow: value || '' } )
					}
					options={ OVERFLOW_ICONS }
					isResponsive={ false }
					isInline={ false }
				/>
			</PanelRow>

			<Button
				className="ablocks-showmore"
				icon={ showMore ? 'arrow-up-alt2' : 'arrow-down-alt2' }
				iconPosition="right"
				onClick={ () => setShowMore( ! showMore ) }
				aria-expanded={ showMore }
			>
				{ showMore
					? __( 'Show less', 'ablocks' )
					: __( 'Show more', 'ablocks' ) }
			</Button>

			{ showMore && (
				<>
					{ select(
						__( 'Aspect ratio', 'ablocks' ),
						'aspectRatio',
						ASPECT_RATIOS
					) }
					{ /* Only replaced elements (images, SVG, video) honour these,
					     but Elementor offers them on every block rather than
					     making the panel change shape per block type. */ }
					{ select(
						__( 'Object fit', 'ablocks' ),
						'objectFit',
						OBJECT_FITS
					) }
					{ select(
						__( 'Object position', 'ablocks' ),
						'objectPosition',
						OBJECT_POSITIONS
					) }
				</>
			) }
		</div>
	);
}
