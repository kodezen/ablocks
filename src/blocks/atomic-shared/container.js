/**
 * One Edit + Save implementation shared by every atomic CONTAINER block
 * (div / flex / grid). They differ only by class, default layout and which
 * layout panel shows — passed as config — so there is a single code path for
 * all three. Leaf blocks (image / svg) have their own thin Edit/Save.
 */
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	BlockControls,
	AlignmentControl,
	ButtonBlockAppender,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import classNames from 'classnames';
import ABlocksSelectControl from '@Controls/select';
import useAtomic from './useAtomic';
import { blockStyleClass } from './hash';
import { writeBucket } from './buckets';
import {
	AtomicInspector,
	buildPreviewCss,
	BackgroundPanel,
	BorderPanel,
	LinkPanel,
	SizePanel,
	SpacingPanel,
	TypographyPanel,
} from './inspector';
import { animationFlags } from './animations';
import AtomicQuickActions, { useQuickActions } from './quick-actions';

const noop = () => {};

const TAGS = [
	'div',
	'section',
	'article',
	'aside',
	'header',
	'footer',
	'main',
	'nav',
].map( ( v ) => ( { label: v, value: v } ) );

function GeneralPanel( { attributes, setAttributes } ) {
	const { htmlTag, htmlId } = attributes;
	return (
		<PanelBody title={ __( 'Content', 'ablocks' ) }>
			<ABlocksSelectControl
				label={ __( 'HTML tag', 'ablocks' ) }
				attributeValue={ htmlTag || 'div' }
				setAttributes={ noop }
				onChangeHandler={ ( value ) =>
					setAttributes( { htmlTag: value } )
				}
				options={ TAGS }
			/>
			<TextControl
				label={ __( 'HTML anchor (ID)', 'ablocks' ) }
				value={ htmlId || '' }
				onChange={ ( value ) => setAttributes( { htmlId: value } ) }
				__nextHasNoMarginBottom
			/>
		</PanelBody>
	);
}

// A starter child for the layout presets — a plain Div, carrying nothing.
//
// It used to be seeded with `flexGrow: 1, flexShrink: 1, flexBasis: 0%`, which
// is what made a picker-built row split evenly. A block the author inserted
// themselves got none of that, so the identical two-column markup measured
// 315px/315px when the picker made it and 17px/612px when a person did. Those
// three declarations are base stylesheet rules now (see atomic-div/style.css),
// which is the only way both routes can be the same thing: as stored
// attributes they also read as author-set to the compiler, which suppressed
// the guards an explicit width depends on.
const cell = () => createBlock( 'ablocks/atomic-div' );

// Elementor-style empty-container picker: pick a starting layout, or start blank.
function LayoutPicker( {
	clientId,
	attributes,
	setAttributes,
	layout,
	onBlank,
} ) {
	const { replaceInnerBlocks, removeBlock } =
		useDispatch( 'core/block-editor' );
	const isGrid = layout === 'grid';

	const apply = ( { cols, direction, children } ) => {
		// The block's own stylesheet already renders it as a flex/grid
		// container (INTRINSIC_DISPLAY in useAtomic.js), so a preset LOOKED
		// right without this — but the Layout panel's Display toggle reads
		// only what is actually stored, so it never lit up "Grid"/"Flex" and
		// read as if the preset had not taken. Writing `display` explicitly
		// is what the toggle itself writes when clicked by hand; this just
		// does it up front so picking a preset leaves the panel showing what
		// was picked.
		const normal = isGrid
			? {
					display: 'grid',
					// minmax(0, 1fr), not a bare 1fr — see the note on
					// .ablocks-atomic-grid in atomic-grid/style.css for why a
					// plain 1fr lets a child's own explicit width inflate the
					// column instead of being constrained by it.
					gridTemplateColumns: `repeat(${ cols }, minmax(0, 1fr))`,
					gap: { value: 16, valueUnit: 'px' },
			  }
			: {
					display: 'flex',
					flexDirection: direction || 'row',
					gap: { value: 16, valueUnit: 'px' },
			  };
		setAttributes( {
			styles: writeBucket( attributes.styles, '', '', {
				...( attributes.styles?.[ '' ] || {} ),
				...normal,
			} ),
		} );
		if ( children > 0 ) {
			replaceInnerBlocks(
				clientId,
				Array.from( { length: children }, () => cell() )
			);
		}
	};

	const flexPresets = [
		{
			key: 'row',
			label: __( 'Row', 'ablocks' ),
			icon: 'direction-row-horizontal',
			cfg: { direction: 'row', children: 1 },
		},
		{
			key: 'column',
			label: __( 'Column', 'ablocks' ),
			icon: 'direction-column-vertical',
			cfg: { direction: 'column', children: 1 },
		},
		{
			key: 'c2',
			label: __( '2 columns', 'ablocks' ),
			icon: 'column-2',
			cfg: { direction: 'row', children: 2 },
		},
		{
			key: 'c3',
			label: __( '3 columns', 'ablocks' ),
			icon: 'column-3',
			cfg: { direction: 'row', children: 3 },
		},
		{
			key: 'c4',
			label: __( '4 columns', 'ablocks' ),
			icon: 'column-4',
			cfg: { direction: 'row', children: 4 },
		},
	];
	const gridPresets = [
		{
			key: 'g2',
			label: __( '2 columns', 'ablocks' ),
			icon: 'column-2',
			cfg: { cols: 2, children: 2 },
		},
		{
			key: 'g3',
			label: __( '3 columns', 'ablocks' ),
			icon: 'column-3',
			cfg: { cols: 3, children: 3 },
		},
		{
			key: 'g4',
			label: __( '4 columns', 'ablocks' ),
			icon: 'column-4',
			cfg: { cols: 4, children: 4 },
		},
		{
			key: 'g6',
			label: __( '6 columns', 'ablocks' ),
			icon: 'column-6',
			cfg: { cols: 6, children: 6 },
		},
	];
	const presets = isGrid ? gridPresets : flexPresets;

	return (
		<div className="ablocks-layout-picker">
			<span
				className="ablocks-icon ablocks-icon--close ablocks-layout-picker__close"
				role="presentation"
				title={ __( 'Remove block', 'ablocks' ) }
				onClick={ () => removeBlock( clientId ) }
			/>
			<h3 className="ablocks-layout-picker__title">
				{ isGrid
					? __( 'Choose a grid to start', 'ablocks' )
					: __( 'Choose a layout to start', 'ablocks' ) }
			</h3>
			<div className="ablocks-layout-picker__grid">
				{ presets.map( ( p ) => (
					<button
						type="button"
						key={ p.key }
						className="ablocks-layout-picker__item"
						onClick={ () => apply( p.cfg ) }
					>
						<span
							className={ `ablocks-icon ablocks-icon--${ p.icon }` }
						/>
						<span className="ablocks-layout-picker__label">
							{ p.label }
						</span>
					</button>
				) ) }
			</div>
			<Button
				variant="link"
				className="ablocks-layout-picker__blank"
				onClick={ onBlank }
			>
				{ __( 'Start blank', 'ablocks' ) }
			</Button>
		</div>
	);
}

// Elementor-style empty placeholder: a dashed drop zone with a centered "+".
// Grid also renders its track cells so the layout reads at a glance.
function EmptyPlaceholder( { clientId, layout, cols } ) {
	const isGrid = layout === 'grid';
	const cellCount = isGrid ? Math.max( cols, 1 ) * 2 : 0;
	return (
		<div
			className={ classNames( 'ablocks-atomic-empty', {
				'ablocks-atomic-empty--grid': isGrid,
			} ) }
		>
			{ isGrid && (
				<div
					className="ablocks-atomic-empty__cells"
					style={ {
						gridTemplateColumns: `repeat(${ Math.max(
							cols,
							1
						) }, 1fr)`,
					} }
				>
					{ Array.from( { length: cellCount } ).map( ( _, i ) => (
						<span
							key={ i }
							className="ablocks-atomic-empty__cell"
						/>
					) ) }
				</div>
			) }
			<div className="ablocks-atomic-empty__plus">
				<ButtonBlockAppender rootClientId={ clientId } />
			</div>
		</div>
	);
}

// Read a column count out of the stored grid-template-columns.
const gridColsOf = ( styles ) => {
	const gtc = styles?.[ '' ]?.gridTemplateColumns || '';
	const m = gtc.match( /repeat\(\s*(\d+)/ );
	if ( m ) {
		return parseInt( m[ 1 ], 10 );
	}
	if ( gtc.trim() ) {
		return gtc.trim().split( /\s+/ ).length;
	}
	return 3;
};

export function makeContainerEdit( { blockClass, layout = 'none' } ) {
	return function Edit( {
		attributes,
		setAttributes,
		clientId,
		name,
		isSelected,
	} ) {
		const atomic = useAtomic( { attributes, setAttributes, clientId } );
		const { blockProps: quickProps, quickActions } = useQuickActions( {
			clientId,
			name,
			isSelected,
			isContainer: true,
		} );
		const { block_id, htmlTag, globalClasses = [], alignment } = attributes;
		const Tag = htmlTag || 'div';

		// Empty-container layout picker (flex / grid only, until dismissed).
		const hasInner = useSelect(
			( select ) =>
				select( 'core/block-editor' ).getBlocks( clientId ).length > 0,
			[ clientId ]
		);
		const [ dismissed, setDismissed ] = useState( false );
		const showPicker =
			( layout === 'flex' || layout === 'grid' ) &&
			! hasInner &&
			! dismissed;

		const previewCss = buildPreviewCss( {
			atomic,
			attributes,
			blockClass,
			alignValue: alignment?.value,
		} );

		const blockProps = useBlockProps( {
			...quickProps,
			className: classNames(
				`ablocks-block-${ block_id }`,
				blockClass,
				'ablocks-in-view',
				'ablocks-anim-active',
				{ 'ablocks-atomic--empty': ! hasInner && ! showPicker },
				...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
			),
		} );
		const innerProps = useInnerBlocksProps( blockProps, {
			templateLock: false,
			renderAppender: hasInner
				? undefined
				: () => (
						<EmptyPlaceholder
							clientId={ clientId }
							layout={ layout }
							cols={ gridColsOf( attributes.styles ) }
						/>
				  ),
		} );

		return (
			<>
				<BlockControls>
					<AlignmentControl
						value={ alignment?.value }
						onChange={ ( value ) =>
							setAttributes( {
								alignment: { ...alignment, value: value || '' },
							} )
						}
					/>
				</BlockControls>
				<AtomicInspector
					atomic={ atomic }
					alignValue={ alignment?.value }
					defaultDisplay={ layout === 'none' ? 'block' : layout }
					general={
						<>
							<GeneralPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
							<LinkPanel
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						</>
					}
					style={
						<>
							<TypographyPanel atomic={ atomic } />
							<BackgroundPanel atomic={ atomic } />
							<BorderPanel atomic={ atomic } />
							<SizePanel atomic={ atomic } />
							<SpacingPanel atomic={ atomic } />
						</>
					}
				/>
				<style>{ previewCss }</style>
				<AtomicQuickActions { ...quickActions } />
				{ showPicker ? (
					<Tag { ...blockProps }>
						<LayoutPicker
							clientId={ clientId }
							attributes={ attributes }
							setAttributes={ setAttributes }
							layout={ layout }
							onBlank={ () => setDismissed( true ) }
						/>
					</Tag>
				) : (
					<Tag { ...innerProps } />
				) }
			</>
		);
	};
}

export function makeContainerSave( { blockClass } ) {
	return function Save( { attributes } ) {
		const {
			block_id,
			htmlTag,
			htmlId,
			link = {},
			globalClasses = [],
			animations = [],
		} = attributes;
		// A linked container becomes the <a> itself rather than gaining a
		// wrapper: the wrapper would sit between the block and its parent
		// flex/grid, and every layout style is on this element.
		const Tag = link?.url ? 'a' : htmlTag || 'div';
		const flags = animationFlags( animations );
		// The content-hashed shared style class. PHP computes the identical
		// hash and emits the matching rule once per page.
		const sClass = blockStyleClass( attributes );

		// A new tab needs noopener/noreferrer; nofollow is additive on top.
		const relParts = [];
		if ( link?.noFollow ) {
			relParts.push( 'nofollow' );
		}
		if ( link?.newTab ) {
			relParts.push( 'noopener', 'noreferrer' );
		}
		const linkRel = relParts.length ? relParts.join( ' ' ) : undefined;

		const blockProps = useBlockProps.save( {
			className: classNames(
				`ablocks-block-${ block_id }`,
				blockClass,
				sClass || undefined,
				{ 'ablocks-anim-scroll': flags.scroll },
				...globalClasses.map( ( id ) => `ablocks-gc-${ id }` )
			),
			id: htmlId || undefined,
			href: link?.url || undefined,
			target: link?.url && link.newTab ? '_blank' : undefined,
			rel: link?.url ? linkRel : undefined,
			'data-ablocks-scroll': flags.scroll ? '1' : undefined,
			'data-ablocks-click': flags.click ? '1' : undefined,
			'data-ablocks-scrollon': flags.scrollOn ? '1' : undefined,
			'data-ablocks-scroll-start': flags.scrollOn
				? String( flags.scrollStart )
				: undefined,
			'data-ablocks-scroll-end': flags.scrollOn
				? String( flags.scrollEnd )
				: undefined,
		} );
		const innerProps = useInnerBlocksProps.save( blockProps );
		return <Tag { ...innerProps } />;
	};
}
