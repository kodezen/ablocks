import React, { useEffect, useMemo } from 'react';
import classNames from 'classnames';
import { useSelect } from '@wordpress/data';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';
import Settings from './settings';
import Render from './render';
import {
	getMainWrapperCss,
	getBlockContainerCSS,
	getInnerBlocksClosestParentCss,
	getRowColumnDisplayCss,
	getContainerShapeTopCSS,
	getContainerShapeBottomCSS,
	getContainerShapeTopSvgCSS,
	getContainerShapeBottomSvgCSS,
} from './styling';
import { VariationPicker } from './variationPicker';

// A Container inside one of these is part of its parent's layout, never a
// full-width page section.
const NESTING_BLOCKS = [ 'ablocks/container', 'ablocks/form-builder' ];

// Still, one added straight to a form or a form step starts from a layout.
const FORM_PARENTS = [ 'ablocks/form-builder', 'ablocks/form-multi-step-child' ];

export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { isRootContainer, containerWidthType, block_id } = attributes;

	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
		// Save Version
		if ( ! attributes?.blockVersion ) {
			setAttributes( { blockVersion: 2 } );
		}
	}, [ block_id, clientId ] );

	const { hasChildBlocks, containerParents, isFormChild } = useSelect( ( select ) => {
		const coreBlockEditor = select( 'core/block-editor' );
		return {
			hasChildBlocks:
				coreBlockEditor?.getBlockOrder( clientId ).length > 0,
			containerParents: coreBlockEditor?.getBlockParentsByBlockName(
				clientId,
				NESTING_BLOCKS
			),
			parentBlockId: coreBlockEditor?.getBlockParents( clientId )[ 0 ],
			isFormChild: FORM_PARENTS.includes(
				coreBlockEditor?.getBlockName(
					coreBlockEditor?.getBlockRootClientId( clientId )
				)
			),
		};
	} );

	useEffect( () => {
		if ( containerParents?.length > 0 ) {
			setAttributes( {
				isRootContainer: false,
				containerWidthType: 'custom',
			} );
		} else {
			setAttributes( { isRootContainer: true } );
		}
	}, [ containerParents?.length ] ); // eslint-disable-line react-hooks/exhaustive-deps

	const generatedCSS = useMemo( () => {
		let cssGenerator = null;
		if ( cssGenerator ) {
			if (
				attributes?.blockVersion === 2 &&
				! ( cssGenerator instanceof CSSGenerator2 )
			) {
				cssGenerator = new CSSGenerator2( attributes, clientId ); // Create new instance of v2 if needed
			} else if (
				attributes?.blockVersion !== 2 &&
				! ( cssGenerator instanceof CSSGenerator )
			) {
				cssGenerator = new CSSGenerator( attributes, clientId ); // Create new instance of v1 if needed
			}
		} else {
			// No instance, so create the correct one based on version
			if ( attributes?.blockVersion === 2 ) {
				cssGenerator = new CSSGenerator2( attributes, clientId );
			} else {
				cssGenerator = new CSSGenerator( attributes, clientId );
			}
		}

		if ( cssGenerator === null ) {
			return '';
		}
		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			'{{WRAPPER}}.ablocks-block--container',
			getMainWrapperCss( attributes ),
			getMainWrapperCss( attributes, 'Tablet' ),
			getMainWrapperCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getMainWrapperCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} > .ablocks-block-container',
			getBlockContainerCSS( attributes ),
			getBlockContainerCSS( attributes, 'Tablet' ),
			getBlockContainerCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getBlockContainerCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} > .ablocks-block-container > .block-editor-inner-blocks > .block-editor-block-list__layout',
			getInnerBlocksClosestParentCss( attributes ),
			getInnerBlocksClosestParentCss( attributes, 'Tablet' ),
			getInnerBlocksClosestParentCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getInnerBlocksClosestParentCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} > .ablocks-block-container > .block-editor-inner-blocks > .block-editor-block-list__layout > :not(.block-list-appender,.ablocks-block--container).wp-block',
			getRowColumnDisplayCss( attributes ),
			getRowColumnDisplayCss( attributes, 'Tablet' ),
			getRowColumnDisplayCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getRowColumnDisplayCss( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} > .ablocks-block-container >.ablocks-container-shape-top',
			getContainerShapeTopCSS( attributes ),
			getContainerShapeTopCSS( attributes, 'Tablet' ),
			getContainerShapeTopCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getContainerShapeTopCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} > .ablocks-block-container >.ablocks-container-shape-bottom',
			getContainerShapeBottomCSS( attributes ),
			getContainerShapeBottomCSS( attributes, 'Tablet' ),
			getContainerShapeBottomCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getContainerShapeBottomCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} >  .ablocks-block-container > .ablocks-container-shape-top > svg',
			getContainerShapeTopSvgCSS( attributes ),
			getContainerShapeTopSvgCSS( attributes, 'Tablet' ),
			getContainerShapeTopSvgCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getContainerShapeTopSvgCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} >  .ablocks-block-container > .ablocks-container-shape-bottom > svg',
			getContainerShapeBottomSvgCSS( attributes ),
			getContainerShapeBottomSvgCSS( attributes, 'Tablet' ),
			getContainerShapeBottomSvgCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getContainerShapeBottomSvgCSS( attributes, device ) )
		);

		// eslint-disable-next-line
		let editorInlineCSSExtend = applyFilters(
			`ablocks.container.editorInlineCSS`,
			null,
			attributes,
			cssGenerator
		);
		if ( editorInlineCSSExtend ) {
			return editorInlineCSSExtend;
		}
		return cssGenerator.generateCSS();
	}, [ attributes ] );

	if (
		! attributes.variationSelected &&
		( containerParents?.length === 0 || isFormChild ) &&
		! hasChildBlocks
	) {
		return <VariationPicker { ...props } />;
	}

	const className = classNames( {
		'ablocks-block--container--is-root': isRootContainer,
		alignfull:
			isRootContainer &&
			( containerWidthType === 'full' || containerWidthType === 'boxed' ),
	} );

	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } /> }
			<Render
				{ ...props }
				hasChildBlocks={ hasChildBlocks }
				className={ className }
			/>
		</>
	);
}
