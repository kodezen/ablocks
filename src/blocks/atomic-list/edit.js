/**
 * Atomic List edit.
 *
 * One block: a semantic `<ul>` / `<ol>` whose `<li>` items live in the `items`
 * attribute and are edited inline, each one a RichText. Enter at the end of an
 * item starts the next one, Backspace at its start joins it to the one above
 * (or removes it when empty), Delete at its end pulls the next one up, and the
 * toolbar moves, removes and adds items.
 *
 * The list owns everything about its items: its type, numbering, marker
 * style, marker colour and size, indentation and the spacing between items.
 * A custom marker is per item — plain text saved as the item's `data-marker`
 * and drawn by CSS, so an item is still a single `<li>`.
 *
 * Layout (vertical / horizontal), Alignment, marker colour/size and
 * indentation are block props (see atomic-shared/block-props.js), so they are
 * responsive and state-aware. The Row gap is the shared `gap` — the list is a
 * flex container — so the Style tab's Layout panel edits the same value.
 */
import React from 'react';
import { __, sprintf } from '@wordpress/i18n';
import classNames from 'classnames';
import {
	RichText,
	useBlockProps,
	BlockControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToggleControl,
	SelectControl,
	ToolbarGroup,
	ToolbarButton,
	Button,
} from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import { useEffect, useRef } from '@wordpress/element';
import { create } from '@wordpress/rich-text';
import ABlocksButtonGroup from '@Components/button-group';
import useAtomic from '@Blocks/atomic-shared/useAtomic';
import {
	AtomicInspector,
	BackgroundPanel,
	BorderPanel,
	ColorField,
	IconGroupField,
	InheritedNote,
	SelectField,
	SizePanel,
	SpacingPanel,
	TypographyPanel,
	buildPreviewCss,
} from '@Blocks/atomic-shared/inspector';
import MeasureField, {
	MeasureRow,
	PanelRow,
	atomicRange,
} from '@Blocks/atomic-shared/measure-field';
import {
	ownProps,
	buildBlockPropsCss,
	rangeCss,
} from '@Blocks/atomic-shared/block-props';
import AtomicQuickActions, {
	useQuickActions,
} from '@Blocks/atomic-shared/quick-actions';
import { listClasses, itemMarker } from './classes';
import '@Blocks/atomic-shared/editor.scss';

const BLOCK_CLASS = 'ablocks-atomic-list';

// Each item's RichText identifier — what the editor's selection points at.
const ITEM_KEY = 'item-';

const ALLOWED_FORMATS = [
	'core/bold',
	'core/italic',
	'core/link',
	'core/underline',
	'core/strikethrough',
	'core/code',
	'core/text-color',
];

const MARKER_OPTIONS = [
	{ label: __( 'Default', 'ablocks' ), value: '' },
	{ label: __( 'Disc •', 'ablocks' ), value: 'disc' },
	{ label: __( 'Circle ○', 'ablocks' ), value: 'circle' },
	{ label: __( 'Square ■', 'ablocks' ), value: 'square' },
	{ label: __( 'Decimal 1.', 'ablocks' ), value: 'decimal' },
	{
		label: __( 'Leading zero 01.', 'ablocks' ),
		value: 'decimal-leading-zero',
	},
	{ label: __( 'Lower alpha a.', 'ablocks' ), value: 'lower-alpha' },
	{ label: __( 'Upper alpha A.', 'ablocks' ), value: 'upper-alpha' },
	{ label: __( 'Lower roman i.', 'ablocks' ), value: 'lower-roman' },
	{ label: __( 'Upper roman I.', 'ablocks' ), value: 'upper-roman' },
	{ label: __( 'None', 'ablocks' ), value: 'none' },
	{ label: __( 'Custom (per item)', 'ablocks' ), value: 'custom' },
];

// Layout (block prop `listLayout`): '' is the plain column style.css draws.
// The text buttons follow the Advance Lists block.
const LAYOUT_OPTIONS = [
	{ value: 'vertical', label: __( 'Vertical', 'ablocks' ) },
	{ value: 'horizontal', label: __( 'Horizontal', 'ablocks' ) },
];

const alignIcon = ( name ) => (
	<span className={ `ablocks-icon ablocks-icon--${ name }` } />
);

// Alignment (block prop `listAlign`) => the flex alignment it stands for.
const ALIGN_VALUES = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end',
};

const ALIGN_OPTIONS = [
	{
		value: 'left',
		label: __( 'Left', 'ablocks' ),
		icon: alignIcon( 'align-left' ),
	},
	{
		value: 'center',
		label: __( 'Center', 'ablocks' ),
		icon: alignIcon( 'align-center' ),
	},
	{
		value: 'right',
		label: __( 'Right', 'ablocks' ),
		icon: alignIcon( 'align-right' ),
	},
];

// Native outside markers: the lists that hang their marker before each item.
const OUTSIDE =
	':not(.ablocks-atomic-list--custom):not(.ablocks-atomic-list--inside)';
const DIVIDER = '.ablocks-atomic-list--divider > li:not(:last-child)::after';
const HALF_GAP = 'calc(var(--ablocks-list-gap,0px) / -2)';

/**
 * What each Layout writes. Every value sets the same declarations, so a
 * breakpoint that switches back to Vertical fully undoes a wider
 * breakpoint's Horizontal — each bucket compiles on its own in PHP.
 *
 * Horizontal turns the column into a wrapping row aligned along the row.
 * An outside marker hangs before its item, where the previous item would be
 * in a row, so each item takes the Indent as its own start margin instead of
 * the list. The divider becomes a line after each item.
 *
 * `initial` leaves a custom property unset, so style.css falls back to its
 * column defaults.
 *
 * Mirrored by Block::LAYOUT_CSS in includes/blocks/atomic-list/block.php.
 */
const LAYOUT_CSS = {
	horizontal: {
		'':
			'--ablocks-list-direction:row;--ablocks-list-wrap:wrap;' +
			'--ablocks-list-align-items:normal;' +
			'--ablocks-list-justify:var(--ablocks-list-align,normal);',
		[ OUTSIDE ]: 'padding-inline-start:0;',
		[ OUTSIDE + ' > li' ]:
			'margin-inline-start:var(--ablocks-list-indent,1.5em);',
		[ DIVIDER ]: `inset-block:0;inset-inline:auto ${ HALF_GAP };inline-size:auto;block-size:var(--ablocks-list-divider-size,auto);border-block-end-width:0;border-inline-end-width:var(--ablocks-list-divider-weight,1px);`,
	},
	vertical: {
		'':
			'--ablocks-list-direction:initial;--ablocks-list-wrap:initial;' +
			'--ablocks-list-align-items:initial;' +
			'--ablocks-list-justify:initial;',
		[ OUTSIDE ]: 'padding-inline-start:var(--ablocks-list-indent,1.5em);',
		[ OUTSIDE + ' > li' ]: 'margin-inline-start:0;',
		[ DIVIDER ]: `inset-inline:0;inset-block:auto ${ HALF_GAP };block-size:auto;inline-size:var(--ablocks-list-divider-size,auto);border-inline-end-width:0;border-block-end-width:var(--ablocks-list-divider-weight,1px);`,
	},
};

// Divider panel → Style (block prop `dividerStyle`); unset draws solid. The
// same line styles as the Atomic Divider block.
const DIVIDER_STYLES = [
	'solid',
	'dashed',
	'dotted',
	'double',
	'groove',
	'ridge',
];

const DIVIDER_STYLE_OPTIONS = [
	{ label: __( 'Solid', 'ablocks' ), value: 'solid' },
	{ label: __( 'Dashed', 'ablocks' ), value: 'dashed' },
	{ label: __( 'Dotted', 'ablocks' ), value: 'dotted' },
	{ label: __( 'Double', 'ablocks' ), value: 'double' },
	{ label: __( 'Groove', 'ablocks' ), value: 'groove' },
	{ label: __( 'Ridge', 'ablocks' ), value: 'ridge' },
];

/**
 * The Divider Width row: a MeasureRow whose unit defaults to % — the width is
 * a share of the item, as in the Advance Lists block — instead of px. Once a
 * unit is stored (here or on a wider breakpoint) it behaves as atomicRange().
 *
 * @param {Object} root0       Props.
 * @param {Object} root0.own   From ownProps().
 * @param {string} root0.label Row label.
 * @return {JSX.Element} The row.
 */
function DividerWidthRow( { own, label } ) {
	const prop = 'dividerWidth';
	const field = atomicRange( own.view, prop, label );
	const stored = own.view.s?.[ prop ];
	const inherited = own.resolved( prop );
	const hasUnit =
		( stored && typeof stored === 'object' && stored.valueUnit ) ||
		( inherited && typeof inherited === 'object' && inherited.valueUnit );
	if ( ! hasUnit ) {
		field.unit = '%';
		field.onValue = ( next ) =>
			own.set( {
				[ prop ]: {
					...( stored && typeof stored === 'object' ? stored : {} ),
					value: next,
					valueUnit: '%',
				},
			} );
	}
	if ( field.placeholder === '0' ) {
		field.placeholder = '100';
	}
	return (
		<PanelRow label={ label }>
			<MeasureField { ...field } />
		</PanelRow>
	);
}

/**
 * Editor mirror of Block::extra_css(). Marker colour, size and gap, the
 * divider's style, width, colour and weight, the drop cap's colour and size,
 * the Alignment and the item gap (for the divider) travel as custom
 * properties, read by the rules in style.css;
 * Layout adds the rules above.
 *
 * @param {Object} props Merged bucket props.
 * @return {Object} Selector suffix => declarations.
 */
export const emitListProps = ( props ) => {
	const indent = rangeCss( props.indent );
	const size = rangeCss( props.markerSize );
	const markerGap = rangeCss( props.markerGap );
	const gap = rangeCss( props.gap );
	const align = ALIGN_VALUES[ props.listAlign ] || '';
	const layout = LAYOUT_CSS[ props.listLayout ] || {};
	const dividerStyle = DIVIDER_STYLES.includes( props.dividerStyle )
		? props.dividerStyle
		: '';
	const dividerWeight = rangeCss( props.dividerWeight );
	const dividerSize = rangeCss( props.dividerWidth, '%' );
	const dropCapSize = rangeCss( props.dropCapSize );
	return {
		...layout,
		'':
			( indent
				? `padding-inline-start:${ indent };--ablocks-list-indent:${ indent };`
				: '' ) +
			( props.markerColor
				? `--ablocks-list-marker-color:${ props.markerColor };`
				: '' ) +
			( size ? `--ablocks-list-marker-size:${ size };` : '' ) +
			( markerGap ? `--ablocks-list-marker-gap:${ markerGap };` : '' ) +
			( gap ? `--ablocks-list-gap:${ gap };` : '' ) +
			( align ? `--ablocks-list-align:${ align };` : '' ) +
			( layout[ '' ] || '' ) +
			( dividerStyle
				? `--ablocks-list-divider-style:${ dividerStyle };`
				: '' ) +
			( dividerSize
				? `--ablocks-list-divider-size:${ dividerSize };`
				: '' ) +
			( props.dividerColor
				? `--ablocks-list-divider-color:${ props.dividerColor };`
				: '' ) +
			( dividerWeight
				? `--ablocks-list-divider-weight:${ dividerWeight };`
				: '' ) +
			( props.dropCapColor
				? `--ablocks-list-drop-cap-color:${ props.dropCapColor };`
				: '' ) +
			( dropCapSize
				? `--ablocks-list-drop-cap-size:${ dropCapSize };`
				: '' ),
	};
};

/**
 * Length of an item's text, for placing the caret after a join.
 *
 * @param {string} html Item HTML.
 * @return {number} Character count.
 */
const textLength = ( html ) => create( { html: html || '' } ).text.length;

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	name,
	isSelected,
} ) {
	const {
		block_id,
		listType,
		start,
		reversed,
		markerType,
		markerPosition,
		customMarker,
		dropCap,
		allowDivider,
		items = [],
		globalClasses = [],
	} = attributes;
	const Tag = listType === 'ol' ? 'ol' : 'ul';
	const isCustom = markerType === 'custom';
	const atomic = useAtomic( { attributes, setAttributes, clientId } );
	const own = ownProps( atomic );
	const { blockProps: quickProps, quickActions } = useQuickActions( {
		clientId,
		name,
		isSelected,
	} );

	const { selectionChange, insertBlock } = useDispatch( blockEditorStore );
	const { getBlockRootClientId, getBlockIndex } =
		useSelect( blockEditorStore );

	// The item holding the caret, from the editor's own selection. The last
	// one is remembered so the toolbar and the Item marker field still act on
	// it while the sidebar has focus.
	const selectedIndex = useSelect(
		( select ) => {
			const sel = select( blockEditorStore ).getSelectionStart();
			if (
				sel?.clientId !== clientId ||
				typeof sel.attributeKey !== 'string' ||
				! sel.attributeKey.startsWith( ITEM_KEY )
			) {
				return null;
			}
			return parseInt( sel.attributeKey.slice( ITEM_KEY.length ), 10 );
		},
		[ clientId ]
	);
	const lastIndex = useRef( null );
	useEffect( () => {
		if ( selectedIndex !== null ) {
			lastIndex.current = selectedIndex;
		}
	}, [ selectedIndex ] );
	const activeIndex = ( () => {
		const i = selectedIndex ?? lastIndex.current;
		return isSelected && i !== null && i < items.length ? i : null;
	} )();

	/**
	 * Puts the caret in an item. The item's RichText focuses itself when the
	 * editor's selection names it, including one that mounts afterwards.
	 *
	 * @param {number} index  Item index.
	 * @param {number} offset Caret offset in the item's text.
	 */
	const focusItem = ( index, offset = 0 ) =>
		selectionChange( clientId, ITEM_KEY + index, offset, offset );

	// An empty list still shows one blank line to type in. It is not saved
	// until it has text, and the handlers below treat it as the only item.
	const list = items.length ? items : [ { content: '', marker: '' } ];

	const setItems = ( next ) => setAttributes( { items: next } );

	const updateItem = ( index, patch ) =>
		setItems(
			list.map( ( item, i ) =>
				i === index ? { ...item, ...patch } : item
			)
		);

	const insertItem = ( index ) => {
		const next = [ ...list ];
		next.splice( index, 0, { content: '', marker: '' } );
		setItems( next );
		focusItem( index );
	};

	const removeItem = ( index ) => {
		const next = list.filter( ( _, i ) => i !== index );
		setItems( next );
		if ( next.length ) {
			const target = Math.max( 0, index - 1 );
			focusItem( target, textLength( next[ target ].content ) );
		}
	};

	const moveItem = ( index, delta ) => {
		const to = index + delta;
		if ( to < 0 || to >= list.length ) {
			return;
		}
		const next = [ ...list ];
		[ next[ index ], next[ to ] ] = [ next[ to ], next[ index ] ];
		setItems( next );
		focusItem( to );
	};

	// Enter at the end of an item. On an empty last item it leaves the list
	// for a new paragraph below, as a core list does.
	const splitAtEnd = ( index ) => {
		const item = list[ index ];
		const isLast = index === list.length - 1;
		if ( isLast && list.length > 1 && ! textLength( item?.content ) ) {
			setItems( list.slice( 0, -1 ) );
			const rootId = getBlockRootClientId( clientId );
			insertBlock(
				createBlock( 'core/paragraph' ),
				getBlockIndex( clientId ) + 1,
				rootId || undefined
			);
			return;
		}
		insertItem( index + 1 );
	};

	// Backspace at an item's start (forward false) or Delete at its end.
	const mergeItem = ( index, forward ) => {
		if ( forward ) {
			if ( index >= list.length - 1 ) {
				return;
			}
			const offset = textLength( list[ index ].content );
			setItems(
				list
					.map( ( item, i ) =>
						i === index
							? {
									...item,
									content:
										( item.content || '' ) +
										( list[ index + 1 ].content || '' ),
							  }
							: item
					)
					.filter( ( _, i ) => i !== index + 1 )
			);
			focusItem( index, offset );
			return;
		}
		if ( index === 0 ) {
			if ( list.length > 1 && ! textLength( list[ 0 ].content ) ) {
				setItems( list.slice( 1 ) );
				focusItem( 0 );
			}
			return;
		}
		const offset = textLength( list[ index - 1 ].content );
		setItems(
			list
				.map( ( item, i ) =>
					i === index - 1
						? {
								...item,
								content:
									( item.content || '' ) +
									( list[ index ].content || '' ),
						  }
						: item
				)
				.filter( ( _, i ) => i !== index )
		);
		focusItem( index - 1, offset );
	};

	const addItem = () =>
		insertItem( activeIndex === null ? list.length : activeIndex + 1 );

	const applyMarkerToAll = () =>
		setItems( list.map( ( item ) => ( { ...item, marker: '' } ) ) );

	const previewCss =
		buildPreviewCss( { atomic, attributes, blockClass: BLOCK_CLASS } ) +
		buildBlockPropsCss( {
			atomic,
			attributes,
			blockClass: BLOCK_CLASS,
			emit: emitListProps,
		} );

	const blockProps = useBlockProps( {
		...quickProps,
		className: classNames(
			`ablocks-block-${ block_id }`,
			BLOCK_CLASS,
			listClasses( attributes ),
			'ablocks-in-view',
			'ablocks-anim-active',
			...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
		),
		start: Tag === 'ol' && start !== 1 ? start : undefined,
		reversed: Tag === 'ol' && reversed ? true : undefined,
	} );

	const activeItem = activeIndex === null ? null : items[ activeIndex ];

	const general = (
		<PanelBody title={ __( 'List', 'ablocks' ) }>
			<InheritedNote atomic={ own.view } base="listLayout" />
			<ABlocksButtonGroup
				label={ __( 'Layout', 'ablocks' ) }
				attributeName="listLayout"
				attributeValue={ own.resolved( 'listLayout' ) || 'vertical' }
				setAttributes={ () => {} }
				onChangeHandler={ ( v ) => own.set( { listLayout: v || '' } ) }
				options={ LAYOUT_OPTIONS }
				isResponsive={ false }
			/>
			<IconGroupField
				atomic={ own.view }
				label={ __( 'Alignment', 'ablocks' ) }
				base="listAlign"
				options={ ALIGN_OPTIONS }
			/>
			<SelectControl
				label={ __( 'List type', 'ablocks' ) }
				value={ Tag }
				options={ [
					{ label: __( 'Unordered (ul)', 'ablocks' ), value: 'ul' },
					{ label: __( 'Ordered (ol)', 'ablocks' ), value: 'ol' },
				] }
				onChange={ ( v ) => setAttributes( { listType: v } ) }
				__nextHasNoMarginBottom
			/>
			{ Tag === 'ol' && (
				<>
					<TextControl
						type="number"
						label={ __( 'Start at', 'ablocks' ) }
						value={ start ?? 1 }
						onChange={ ( v ) => {
							const n = parseInt( v, 10 );
							setAttributes( {
								start: Number.isFinite( n ) ? n : 1,
							} );
						} }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Reverse order', 'ablocks' ) }
						checked={ !! reversed }
						onChange={ ( v ) => setAttributes( { reversed: v } ) }
						__nextHasNoMarginBottom
					/>
				</>
			) }
			<SelectControl
				label={ __( 'Marker', 'ablocks' ) }
				value={ markerType || '' }
				options={ MARKER_OPTIONS }
				onChange={ ( v ) => setAttributes( { markerType: v } ) }
				__nextHasNoMarginBottom
			/>
			{ isCustom ? (
				<>
					<TextControl
						label={ __( 'Marker for new items', 'ablocks' ) }
						value={ customMarker || '' }
						onChange={ ( v ) =>
							setAttributes( { customMarker: v } )
						}
						help={ __(
							'A symbol, emoji or short text. Items without a marker of their own use it too.',
							'ablocks'
						) }
						__nextHasNoMarginBottom
					/>
					{ activeItem && (
						<TextControl
							label={ sprintf(
								/* translators: %d: item number. */
								__( 'Marker of item %d', 'ablocks' ),
								activeIndex + 1
							) }
							value={ activeItem.marker || '' }
							placeholder={ customMarker || '•' }
							onChange={ ( v ) =>
								updateItem( activeIndex, { marker: v } )
							}
							help={ __(
								'The item with the cursor. Leave empty to use the marker for new items.',
								'ablocks'
							) }
							__nextHasNoMarginBottom
						/>
					) }
				</>
			) : (
				<SelectControl
					label={ __( 'Marker position', 'ablocks' ) }
					value={ markerPosition || '' }
					options={ [
						{ label: __( 'Outside', 'ablocks' ), value: '' },
						{ label: __( 'Inside', 'ablocks' ), value: 'inside' },
					] }
					onChange={ ( v ) => setAttributes( { markerPosition: v } ) }
					__nextHasNoMarginBottom
				/>
			) }
			<ToggleControl
				label={ __( 'Allow divider', 'ablocks' ) }
				checked={ !! allowDivider }
				onChange={ ( v ) => setAttributes( { allowDivider: v } ) }
				__nextHasNoMarginBottom
			/>
			<MeasureRow
				atomic={ own.view }
				label={ __( 'Row gap', 'ablocks' ) }
				prop="gap"
			/>
			<MeasureRow
				atomic={ own.view }
				label={ __( 'Inner gap', 'ablocks' ) }
				prop="markerGap"
			/>
			<p className="components-base-control__help">
				{ __(
					'Row gap is the space between items. Inner gap is the space between each marker and its text; it applies to outside and custom markers.',
					'ablocks'
				) }
			</p>
			<div className="ablocks-atomic-list__panel-actions">
				{ isCustom && (
					<Button variant="secondary" onClick={ applyMarkerToAll }>
						{ __( 'Apply to all items', 'ablocks' ) }
					</Button>
				) }
				<Button variant="secondary" icon="plus" onClick={ addItem }>
					{ __( 'Add item', 'ablocks' ) }
				</Button>
			</div>
			<TextControl
				label={ __( 'HTML anchor (ID)', 'ablocks' ) }
				value={ attributes.htmlId || '' }
				onChange={ ( v ) => setAttributes( { htmlId: v } ) }
				__nextHasNoMarginBottom
			/>
		</PanelBody>
	);

	const markersPanel = (
		<PanelBody title={ __( 'Markers', 'ablocks' ) } initialOpen={ false }>
			<ColorField
				atomic={ own.view }
				label={ __( 'Marker color', 'ablocks' ) }
				base="markerColor"
			/>
			<MeasureRow
				atomic={ own.view }
				label={ __( 'Marker size', 'ablocks' ) }
				prop="markerSize"
			/>
			<MeasureRow
				atomic={ own.view }
				label={ __( 'Indent', 'ablocks' ) }
				prop="indent"
			/>
		</PanelBody>
	);

	// Only while Allow divider (List panel) is on.
	const dividerPanel = allowDivider && (
		<PanelBody title={ __( 'Divider', 'ablocks' ) } initialOpen={ false }>
			<SelectField
				atomic={ own.view }
				label={ __( 'Style', 'ablocks' ) }
				base="dividerStyle"
				options={ DIVIDER_STYLE_OPTIONS }
			/>
			<DividerWidthRow own={ own } label={ __( 'Width', 'ablocks' ) } />
			<ColorField
				atomic={ own.view }
				label={ __( 'Color', 'ablocks' ) }
				base="dividerColor"
			/>
			<MeasureRow
				atomic={ own.view }
				label={ __( 'Weight', 'ablocks' ) }
				prop="dividerWeight"
			/>
		</PanelBody>
	);

	const dropCapPanel = (
		<PanelBody title={ __( 'Drop cap', 'ablocks' ) } initialOpen={ false }>
			<ToggleControl
				label={ __( 'Drop cap', 'ablocks' ) }
				checked={ !! dropCap && ! isCustom }
				disabled={ isCustom }
				onChange={ ( v ) => setAttributes( { dropCap: v } ) }
				help={
					isCustom
						? __( 'Not available with custom markers.', 'ablocks' )
						: __(
								'Enlarges the first letter of every item.',
								'ablocks'
						  )
				}
				__nextHasNoMarginBottom
			/>
			{ !! dropCap && ! isCustom && (
				<>
					<MeasureRow
						atomic={ own.view }
						label={ __( 'Size', 'ablocks' ) }
						prop="dropCapSize"
					/>
					<ColorField
						atomic={ own.view }
						label={ __( 'Color', 'ablocks' ) }
						base="dropCapColor"
					/>
				</>
			) }
		</PanelBody>
	);

	const style = (
		<>
			<TypographyPanel atomic={ atomic } />
			<BackgroundPanel atomic={ atomic } />
			<BorderPanel atomic={ atomic } />
			<SizePanel atomic={ atomic } />
			<SpacingPanel atomic={ atomic } />
		</>
	);

	return (
		<>
			<BlockControls group="block">
				<ToolbarGroup>
					<ToolbarButton
						icon="editor-ul"
						label={ __( 'Unordered list', 'ablocks' ) }
						isPressed={ Tag === 'ul' }
						onClick={ () => setAttributes( { listType: 'ul' } ) }
					/>
					<ToolbarButton
						icon="editor-ol"
						label={ __( 'Ordered list', 'ablocks' ) }
						isPressed={ Tag === 'ol' }
						onClick={ () => setAttributes( { listType: 'ol' } ) }
					/>
				</ToolbarGroup>
				<ToolbarGroup>
					{ activeIndex !== null && (
						<>
							<ToolbarButton
								icon="arrow-up-alt2"
								label={ __( 'Move item up', 'ablocks' ) }
								disabled={ activeIndex === 0 }
								onClick={ () => moveItem( activeIndex, -1 ) }
							/>
							<ToolbarButton
								icon="arrow-down-alt2"
								label={ __( 'Move item down', 'ablocks' ) }
								disabled={ activeIndex >= items.length - 1 }
								onClick={ () => moveItem( activeIndex, 1 ) }
							/>
							<ToolbarButton
								icon="trash"
								label={ __( 'Remove item', 'ablocks' ) }
								onClick={ () => removeItem( activeIndex ) }
							/>
						</>
					) }
					<ToolbarButton
						icon="plus"
						label={ __( 'Add item', 'ablocks' ) }
						onClick={ addItem }
					/>
				</ToolbarGroup>
			</BlockControls>
			<AtomicInspector
				atomic={ atomic }
				defaultDisplay="flex"
				general={
					<>
						{ general }
						{ markersPanel }
						{ dividerPanel }
						{ dropCapPanel }
					</>
				}
				style={ style }
			/>
			<style>{ previewCss }</style>
			<AtomicQuickActions { ...quickActions } />
			<Tag { ...blockProps }>
				{ list.map( ( item, index ) => (
					<RichText
						key={ index }
						identifier={ ITEM_KEY + index }
						tagName="li"
						value={ item.content || '' }
						onChange={ ( content ) =>
							updateItem( index, { content } )
						}
						placeholder={ __( 'List item', 'ablocks' ) }
						allowedFormats={ ALLOWED_FORMATS }
						data-marker={ itemMarker( attributes, item ) }
						__unstableOnSplitAtEnd={ () => splitAtEnd( index ) }
						onMerge={ ( forward ) => mergeItem( index, forward ) }
					/>
				) ) }
			</Tag>
		</>
	);
}
