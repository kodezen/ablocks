/**
 * Typography, in Elementor's atomic shape: the handful of fields people reach
 * for every time, then everything else behind "Show more".
 *
 *   Font family     [ Inter          ▾ ]
 *   Font weight     [ 600            ▾ ]
 *   Font size       [ ▢ 18      PX   ▾ ]
 *   ──────────────────────────────────────
 *   Text align      [≡] [≡] [≡] [≡]
 *   Text color      [◪] [ #111111      ]
 *              [ Show more ⌄ ]
 *   ── expanded ──
 *   Line height / Letter spacing / Word spacing / Columns
 *   Line decoration / Text transform / Direction / Font style
 *   Text stroke  +
 *   Text shadow  +
 *
 * Splitting the panel is the point: the full set is fifteen controls, which is
 * unreadable in a 280px column, and the first three are what an author actually
 * came for.
 *
 * Text align and text colour are their own atomic props rather than members of
 * the `typography` object, so they write through `setState`; everything else
 * writes through `setTypography`.
 */
import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import ABlocksSelectControl from '@Controls/select';
import ABlocksButtonGroup from '@Components/button-group';
import ABlocksColorControl from '@Controls/color';
import MeasureField from './measure-field';
import EffectField from './effect-field';
import { normalFonts } from '@Controls/typography/systemFonts';
import { loadFontCatalog } from '@Controls/typography/font-catalog-loader';
import { fontWeight as DEFAULT_WEIGHTS } from '@Controls/typography/helper';

const noop = () => {};

/**
 * A glyph rendered as text rather than an icon-font character.
 *
 * The aBlocks icon font has no overline, no direction pair and no "unset"
 * mark, and the transform options are literally letterforms — "Aa" / "AA" /
 * "aa" — so drawing them as text is both simpler and closer to Elementor. The
 * wrapping `span.ablocks-icon` is what the button group sizes and inverts when
 * a segment is selected.
 *
 * @param {string} text     Glyph text.
 * @param {string} modifier Extra class applying the effect being previewed.
 * @return {JSX.Element} The glyph.
 */
const textIc = ( text, modifier = '' ) => (
	<span
		className={ `ablocks-icon ablocks-icon--glyphtext ${ modifier }`.trim() }
	>
		{ text }
	</span>
);

const UNSET = textIc( '—' );

const DECORATION_ICONS = [
	{ value: '', label: __( 'None', 'ablocks' ), icon: UNSET },
	{
		value: 'underline',
		label: __( 'Underline', 'ablocks' ),
		icon: textIc( 'A', 'is-underline' ),
	},
	{
		value: 'overline',
		label: __( 'Overline', 'ablocks' ),
		icon: textIc( 'A', 'is-overline' ),
	},
	{
		value: 'line-through',
		label: __( 'Line through', 'ablocks' ),
		icon: textIc( 'A', 'is-strike' ),
	},
];

const TRANSFORM_ICONS = [
	{ value: '', label: __( 'None', 'ablocks' ), icon: UNSET },
	{
		value: 'capitalize',
		label: __( 'Capitalize', 'ablocks' ),
		icon: textIc( 'Aa' ),
	},
	{
		value: 'uppercase',
		label: __( 'Uppercase', 'ablocks' ),
		icon: textIc( 'AA' ),
	},
	{
		value: 'lowercase',
		label: __( 'Lowercase', 'ablocks' ),
		icon: textIc( 'aa' ),
	},
];

const DIRECTION_ICONS = [
	{
		value: 'ltr',
		label: __( 'Left to right', 'ablocks' ),
		icon: textIc( '¶' ),
	},
	{
		value: 'rtl',
		label: __( 'Right to left', 'ablocks' ),
		icon: textIc( '¶', 'is-flipped' ),
	},
];

const STYLE_ICONS = [
	{ value: '', label: __( 'Normal', 'ablocks' ), icon: UNSET },
	{
		value: 'italic',
		label: __( 'Italic', 'ablocks' ),
		icon: textIc( 'I', 'is-italic' ),
	},
];

const ALIGN_ICONS = [
	{
		value: 'left',
		label: __( 'Left', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--align-left" />,
	},
	{
		value: 'center',
		label: __( 'Center', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--align-center" />,
	},
	{
		value: 'right',
		label: __( 'Right', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--align-right" />,
	},
	{
		value: 'justify',
		label: __( 'Justify', 'ablocks' ),
		icon: <span className="ablocks-icon ablocks-icon--justify" />,
	},
];

/**
 * A label-left / control-right row, the rhythm the whole panel uses.
 *
 * @param {Object}      root0          Props.
 * @param {string}      root0.label    Row label.
 * @param {JSX.Element} root0.children The control.
 * @return {JSX.Element} The row.
 */
function Row( { label, children } ) {
	return (
		<div className="ablocks-prow">
			<span className="ablocks-prow__label">{ label }</span>
			<div className="ablocks-prow__control">{ children }</div>
		</div>
	);
}

/**
 * Typography for an atomic block.
 *
 * @param {Object} root0        Props.
 * @param {Object} root0.atomic The shared atomic hook value.
 * @return {JSX.Element} The fields.
 */
export default function TypographyField( { atomic } ) {
	const {
		t,
		sd,
		resolved,
		setState,
		setTypography,
		attributes,
		bucketKey,
		activeState,
	} = atomic;
	const [ showMore, setShowMore ] = useState( false );

	// Every control binds to the ACTIVE bucket, so on Tablet — or while editing
	// Hover — a font the author set on Desktop left each field reading Default
	// or empty although the text plainly rendered in it. Show what is in force
	// instead: selects and toggles show the inherited value, measurements show
	// it as their placeholder. Display only; nothing is written until a field is
	// actually changed, and that change overrides this bucket alone.
	const inherited =
		bucketKey === '' && activeState === ''
			? {}
			: atomic.inheritedTypography || {};
	const isSet = ( v ) => v !== undefined && v !== null && v !== '';
	const shown = ( member ) =>
		isSet( t[ member ] ) ? t[ member ] : inherited[ member ];
	const shownProp = ( base ) =>
		isSet( sd( base ) ) ? sd( base ) : resolved?.( base );
	const inheriting =
		Object.keys( inherited ).some(
			( key ) =>
				! /Unit$/.test( key ) &&
				isSet( inherited[ key ] ) &&
				! isSet( t[ key ] )
		) ||
		( ! isSet( sd( 'textAlign' ) ) && isSet( shownProp( 'textAlign' ) ) ) ||
		( ! isSet( sd( 'textColor' ) ) && isSet( shownProp( 'textColor' ) ) );

	// Google Fonts arrive in a lazily-loaded chunk; until it resolves only the
	// system families are offered, matching the shared Typography control.
	const [ families, setFamilies ] = useState( [] );
	const [ variants, setVariants ] = useState( {} );
	useEffect( () => {
		let active = true;
		loadFontCatalog().then( ( data ) => {
			if ( active && data ) {
				setFamilies( data.families || [] );
				setVariants( data.fontVariants || {} );
			}
		} );
		return () => {
			active = false;
		};
	}, [] );

	// A family's own weights when the catalogue knows them, so the picker never
	// offers a weight the font cannot render.
	const family = shown( 'fontFamily' );
	const weightOptions =
		variants[ family ]?.variants?.length > 0
			? [
					{ label: __( 'Default', 'ablocks' ), value: '' },
					...variants[ family ].variants
						.filter( ( v ) => /^\d+$/.test( v ) )
						.map( ( v ) => ( { label: v, value: v } ) ),
			  ]
			: DEFAULT_WEIGHTS;

	// A `typography` member holding a measurement plus its unit. While this
	// bucket stores no measurement, the inherited one is the placeholder and
	// its unit is shown — and written alongside a value typed over it, since
	// the compiler would otherwise read the missing unit as px.
	const measure = ( member, unitMember ) => {
		const own = isSet( t[ member ] );
		const unit =
			t[ unitMember ] || ( own ? '' : inherited[ unitMember ] ) || 'px';
		return {
			value: t[ member ],
			unit,
			placeholder:
				! own && isSet( inherited[ member ] )
					? String( inherited[ member ] )
					: '0',
			onValue: ( next ) =>
				setTypography( {
					[ member ]: next,
					...( isSet( next ) && ! t[ unitMember ] && unit !== 'px'
						? { [ unitMember ]: unit }
						: {} ),
				} ),
			onUnit: ( next ) => setTypography( { [ unitMember ]: next } ),
			ariaLabel: member,
		};
	};

	const iconGroup = ( label, value, options, onChange ) => (
		<Row label={ label }>
			<ABlocksButtonGroup
				label=""
				attributeName={ label }
				attributeValue={ value || '' }
				setAttributes={ noop }
				onChangeHandler={ ( next ) => onChange( next || '' ) }
				options={ options }
				isResponsive={ false }
				isInline={ false }
			/>
		</Row>
	);

	const strokeOn =
		isSet( shown( 'strokeWidth' ) ) || !! shown( 'strokeColor' );
	const [ strokeOpen, setStrokeOpen ] = useState( false );

	return (
		<div className="ablocks-typo">
			{ inheriting && (
				<p className="ablocks-field-hint">
					{ __(
						'Showing values inherited from a wider breakpoint or state. A change here applies to this one only.',
						'ablocks'
					) }
				</p>
			) }
			<Row label={ __( 'Font family', 'ablocks' ) }>
				<ABlocksSelectControl
					label=""
					attributeValue={ family || '' }
					setAttributes={ noop }
					onChangeHandler={ ( value ) =>
						setTypography( { fontFamily: value } )
					}
					options={ [
						{ label: __( 'Default', 'ablocks' ), value: '' },
						...normalFonts,
						...families,
					] }
					isSearch
				/>
			</Row>

			<Row label={ __( 'Font weight', 'ablocks' ) }>
				<ABlocksSelectControl
					label=""
					attributeValue={ shown( 'weight' ) || '' }
					setAttributes={ noop }
					onChangeHandler={ ( value ) =>
						setTypography( { weight: value } )
					}
					options={ weightOptions }
				/>
			</Row>

			<Row label={ __( 'Font size', 'ablocks' ) }>
				<MeasureField { ...measure( 'fontSize', 'fontSizeUnit' ) } />
			</Row>

			<hr className="ablocks-prule" />

			{ iconGroup(
				__( 'Text align', 'ablocks' ),
				shownProp( 'textAlign' ),
				ALIGN_ICONS,
				( next ) => setState( { textAlign: next } )
			) }

			<Row label={ __( 'Text color', 'ablocks' ) }>
				<ABlocksColorControl
					label=""
					attributeName="textColor"
					attributeValue={ shownProp( 'textColor' ) }
					setAttributes={ noop }
					onChangeHandler={ ( name, value ) =>
						setState( { textColor: value || '' } )
					}
					resetHandler={ () => setState( { textColor: '' } ) }
					showGlobal={ false }
					allowGlobalColor={ false }
					attributes={ attributes }
				/>
			</Row>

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
					<Row label={ __( 'Line height', 'ablocks' ) }>
						<MeasureField
							{ ...measure( 'lineHeight', 'lineHeightUnit' ) }
						/>
					</Row>
					<Row label={ __( 'Letter spacing', 'ablocks' ) }>
						<MeasureField
							{ ...measure(
								'letterSpacing',
								'letterSpacingUnit'
							) }
						/>
					</Row>
					<Row label={ __( 'Word spacing', 'ablocks' ) }>
						<MeasureField
							{ ...measure( 'wordSpacing', 'wordSpacingUnit' ) }
						/>
					</Row>
					<Row label={ __( 'Columns', 'ablocks' ) }>
						<input
							className="ablocks-prow__number"
							type="number"
							min="1"
							value={ t.columns ?? '' }
							placeholder={
								isSet( inherited.columns )
									? String( inherited.columns )
									: '1'
							}
							aria-label={ __( 'Columns', 'ablocks' ) }
							onChange={ ( e ) =>
								setTypography( { columns: e.target.value } )
							}
						/>
					</Row>

					<hr className="ablocks-prule" />

					{ iconGroup(
						__( 'Line decoration', 'ablocks' ),
						shown( 'decoration' ),
						DECORATION_ICONS,
						( next ) => setTypography( { decoration: next } )
					) }
					{ iconGroup(
						__( 'Text transform', 'ablocks' ),
						shown( 'transform' ),
						TRANSFORM_ICONS,
						( next ) => setTypography( { transform: next } )
					) }
					{ iconGroup(
						__( 'Direction', 'ablocks' ),
						shown( 'direction' ),
						DIRECTION_ICONS,
						( next ) => setTypography( { direction: next } )
					) }
					{ iconGroup(
						__( 'Font style', 'ablocks' ),
						shown( 'style' ),
						STYLE_ICONS,
						( next ) => setTypography( { style: next } )
					) }

					<div className="ablocks-prow">
						<span className="ablocks-prow__label">
							{ __( 'Text stroke', 'ablocks' ) }
						</span>
						<Button
							className="ablocks-prow__add"
							icon={
								strokeOn || strokeOpen ? 'minus' : 'plus-alt2'
							}
							label={
								strokeOn || strokeOpen
									? __( 'Remove text stroke', 'ablocks' )
									: __( 'Add text stroke', 'ablocks' )
							}
							showTooltip
							onClick={ () => {
								if ( strokeOn || strokeOpen ) {
									setStrokeOpen( false );
									setTypography( {
										strokeWidth: '',
										strokeColor: '',
									} );
									return;
								}
								setStrokeOpen( true );
							} }
						/>
					</div>
					{ ( strokeOn || strokeOpen ) && (
						<>
							<Row label={ __( 'Stroke width', 'ablocks' ) }>
								<MeasureField
									{ ...measure(
										'strokeWidth',
										'strokeWidthUnit'
									) }
								/>
							</Row>
							<Row label={ __( 'Stroke color', 'ablocks' ) }>
								<ABlocksColorControl
									label=""
									attributeName="strokeColor"
									attributeValue={ shown( 'strokeColor' ) }
									setAttributes={ noop }
									onChangeHandler={ ( name, value ) =>
										setTypography( {
											strokeColor: value || '',
										} )
									}
									resetHandler={ () =>
										setTypography( { strokeColor: '' } )
									}
									showGlobal={ false }
									allowGlobalColor={ false }
									attributes={ attributes }
								/>
							</Row>
						</>
					) }

					{ /* Text shadow belongs with the rest of the glyph
					     properties, and behind Show more with them — it sat
					     outside the split, which put a repeater between the
					     button and the next panel. */ }
					<EffectField atomic={ atomic } prop="textShadow" />
				</>
			) }
		</div>
	);
}
