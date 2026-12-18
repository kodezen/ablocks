/**
 * Any NON-atomic block dropped into an atomic container that lays out as flex or
 * grid automatically gets a "Flex item" panel (align-self, order, grow/shrink,
 * basis). Atomic blocks carry their own integrated Flex-child controls, so
 * they're skipped here.
 *
 * The value lives on a single `ablocksFlexItem` attribute and is applied as an
 * inline style — to the block's editor wrapper (so it lays out correctly in the
 * canvas) and to its saved root (the frontend flex/grid child).
 */
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { Fragment } from '@wordpress/element';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import './editor.scss';
import { resolveProp } from './buckets';

const ATTR = 'ablocksFlexItem';
// A container block's display when nothing is stored — what its own stylesheet
// already applies. Anything else is a container only once a display is set.
const INTRINSIC_DISPLAY = {
	'ablocks/atomic-flex': 'flex',
	'ablocks/atomic-grid': 'grid',
};
const CONTAINER_DISPLAYS = [ 'flex', 'inline-flex', 'grid', 'inline-grid' ];
// Atomic blocks provide their own Flex-item controls via the shared inspector.
const SKIP = [
	'ablocks/atomic-div',
	'ablocks/atomic-flex',
	'ablocks/atomic-grid',
	'ablocks/atomic-image',
	'ablocks/atomic-svg',
	'ablocks/atomic-text',
	'ablocks/atomic-button',
	'ablocks/atomic-divider',
	'ablocks/atomic-player',
	'ablocks/atomic-list',
];

const ALIGN_SELF = [
	{ label: __( 'Default', 'ablocks' ), value: '' },
	{ label: __( 'Auto', 'ablocks' ), value: 'auto' },
	{ label: __( 'Start', 'ablocks' ), value: 'flex-start' },
	{ label: __( 'Center', 'ablocks' ), value: 'center' },
	{ label: __( 'End', 'ablocks' ), value: 'flex-end' },
	{ label: __( 'Stretch', 'ablocks' ), value: 'stretch' },
	{ label: __( 'Baseline', 'ablocks' ), value: 'baseline' },
];

const notBlank = ( v ) => v !== '' && v !== null && v !== undefined;

const toStyle = ( fi = {} ) => {
	const s = {};
	if ( fi.alignSelf ) {
		s.alignSelf = fi.alignSelf;
	}
	if ( notBlank( fi.order ) ) {
		s.order = fi.order;
	}
	if ( notBlank( fi.flexGrow ) ) {
		s.flexGrow = fi.flexGrow;
	}
	if ( notBlank( fi.flexShrink ) ) {
		s.flexShrink = fi.flexShrink;
	}
	if ( fi.flexBasis ) {
		s.flexBasis = fi.flexBasis;
	}
	return s;
};

// 1. Register the attribute on every (non-atomic) block.
addFilter(
	'blocks.registerBlockType',
	'ablocks/flex-item/attribute',
	( settings, name ) => {
		if ( SKIP.includes( name ) || ! settings.attributes ) {
			return settings;
		}
		if ( ! settings.attributes[ ATTR ] ) {
			settings.attributes = {
				...settings.attributes,
				[ ATTR ]: { type: 'object', default: {} },
			};
		}
		return settings;
	}
);

// 2. Add the inspector panel — only when the block sits inside a flex/grid.
const withFlexItemControls = createHigherOrderComponent( ( BlockEdit ) => {
	return ( props ) => {
		const { name, attributes, setAttributes, clientId, isSelected } = props;
		// Matching the parent by BLOCK NAME alone missed the common case: an
		// Atomic Div switched to Display: flex is a flex container too, and its
		// children got no Flex item panel at all. Resolve the parent's stored
		// display and fall back to its intrinsic one.
		const inFlex = useSelect(
			( select ) => {
				const be = select( 'core/block-editor' );
				const root = be.getBlockRootClientId( clientId );
				if ( ! root ) {
					return false;
				}
				const parentName = be.getBlockName( root );
				const parentStyles =
					be.getBlockAttributes( root )?.styles || {};
				const display =
					resolveProp( parentStyles, '', '', 'display' ) ||
					INTRINSIC_DISPLAY[ parentName ] ||
					'';
				return CONTAINER_DISPLAYS.includes( display );
			},
			[ clientId ]
		);
		if ( SKIP.includes( name ) || ! inFlex ) {
			return <BlockEdit { ...props } />;
		}
		const fi = attributes[ ATTR ] || {};
		const set = ( patch ) =>
			setAttributes( { [ ATTR ]: { ...fi, ...patch } } );
		const num = ( key, label, placeholder ) => (
			<TextControl
				label={ label }
				type="number"
				value={ fi[ key ] ?? '' }
				onChange={ ( v ) => set( { [ key ]: v } ) }
				placeholder={ placeholder }
				__nextHasNoMarginBottom
			/>
		);
		return (
			<Fragment>
				<BlockEdit { ...props } />
				{ isSelected && (
					<InspectorControls>
						{ /* Wrapped in the atomic panel's own scope so this one
						   panel picks up the same Elementor-style chrome as
						   the Atomic Flex/Grid it belongs to — no other panel
						   on this (non-atomic) block's inspector is affected. */ }
						<div className="ablocks-atomic-panel">
							<PanelBody
								title={ __( 'Flex item', 'ablocks' ) }
								initialOpen={ false }
							>
								<SelectControl
									label={ __( 'Align self', 'ablocks' ) }
									value={ fi.alignSelf || '' }
									options={ ALIGN_SELF }
									onChange={ ( v ) =>
										set( { alignSelf: v } )
									}
									__nextHasNoMarginBottom
								/>
								{ num(
									'order',
									__( 'Order', 'ablocks' ),
									'0'
								) }
								{ num(
									'flexGrow',
									__( 'Flex grow', 'ablocks' ),
									'0'
								) }
								{ num(
									'flexShrink',
									__( 'Flex shrink', 'ablocks' ),
									'1'
								) }
								<TextControl
									label={ __( 'Flex basis', 'ablocks' ) }
									value={ fi.flexBasis || '' }
									onChange={ ( v ) =>
										set( { flexBasis: v } )
									}
									placeholder="auto / 50% / 200px"
									__nextHasNoMarginBottom
								/>
							</PanelBody>
						</div>
					</InspectorControls>
				) }
			</Fragment>
		);
	};
}, 'withFlexItemControls' );
addFilter( 'editor.BlockEdit', 'ablocks/flex-item/edit', withFlexItemControls );

// 3. Apply the style to the block's editor wrapper (the actual flex/grid child).
const withFlexItemWrapper = createHigherOrderComponent( ( BlockListBlock ) => {
	return ( props ) => {
		const fi = props.attributes?.[ ATTR ];
		const style = fi ? toStyle( fi ) : {};
		if ( SKIP.includes( props.name ) || ! Object.keys( style ).length ) {
			return <BlockListBlock { ...props } />;
		}
		const wrapperProps = {
			...props.wrapperProps,
			style: { ...( props.wrapperProps?.style || {} ), ...style },
		};
		return <BlockListBlock { ...props } wrapperProps={ wrapperProps } />;
	};
}, 'withFlexItemWrapper' );
addFilter(
	'editor.BlockListBlock',
	'ablocks/flex-item/wrapper',
	withFlexItemWrapper
);

// 4. Apply the style to the saved markup (the frontend flex/grid child).
addFilter(
	'blocks.getSaveContent.extraProps',
	'ablocks/flex-item/save',
	( extraProps, blockType, attributes ) => {
		if ( SKIP.includes( blockType.name ) ) {
			return extraProps;
		}
		const style = toStyle( attributes[ ATTR ] );
		if ( Object.keys( style ).length ) {
			extraProps.style = { ...( extraProps.style || {} ), ...style };
		}
		return extraProps;
	}
);

// 5. Atomic blocks store their flex-item props in the styles model (applied to
// their ROOT via scoped CSS — correct on the frontend). In the editor the flex
// child is the block WRAPPER, so mirror those props onto the wrapper too, or
// align-self / order wouldn't preview in the canvas.
const atomicFlexItemStyle = ( attributes ) => {
	// The base bucket (base device, normal state) — see StyleBuckets/buckets.js.
	const n = attributes?.styles?.[ '' ] || {};
	const s = {};
	if ( n.alignSelf ) {
		s.alignSelf = n.alignSelf;
	}
	if ( notBlank( n.order ) ) {
		s.order = n.order;
	}
	if ( notBlank( n.flexGrow ) ) {
		s.flexGrow = n.flexGrow;
	}
	if ( notBlank( n.flexShrink ) ) {
		s.flexShrink = n.flexShrink;
	}
	if ( n.flexBasis ) {
		s.flexBasis = n.flexBasis;
	}
	return s;
};
const withAtomicFlexItemWrapper = createHigherOrderComponent(
	( BlockListBlock ) => {
		return ( props ) => {
			if ( ! SKIP.includes( props.name ) ) {
				return <BlockListBlock { ...props } />;
			}
			const style = atomicFlexItemStyle( props.attributes );
			if ( ! Object.keys( style ).length ) {
				return <BlockListBlock { ...props } />;
			}
			const wrapperProps = {
				...props.wrapperProps,
				style: { ...( props.wrapperProps?.style || {} ), ...style },
			};
			return (
				<BlockListBlock { ...props } wrapperProps={ wrapperProps } />
			);
		};
	},
	'withAtomicFlexItemWrapper'
);
addFilter(
	'editor.BlockListBlock',
	'ablocks/flex-item/atomic-wrapper',
	withAtomicFlexItemWrapper
);
