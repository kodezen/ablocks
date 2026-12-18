import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import { applyFilters } from '@wordpress/hooks';
import CSSGenerator2 from '@Utils/css-generator2';
import {
	getIconCSS,
	getIconHoverCSS,
	getItemWrapperCSS,
	circleRadius,
	SegmentRadius,
	blockAlignment,
	getItemTextCSS,
	circleStyle,
	circleStyleHover,
	itemButtonCSS,
	innerCircleStyle,
	innerCircleStyleHover,
	innerCircleStyleTitle,
	innerCircleStyleDivider,
	innerCircleStyleDes,
	innerCircleStyleImg,
	 segMarginAdjust,
} from './styling';
import attributes from './attributes';
export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;
	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
		if ( ! attributes?.blockVersion ) {
			setAttributes( { blockVersion: 2 } );
		}
	}, [ block_id, clientId ] );
	// Generate CSS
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

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-wrapper',
			circleRadius( attributes ),
			circleRadius( attributes, 'Tablet' ),
			circleRadius( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => circleRadius( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-segment-content.ablocks-interactive-item-content',
			segMarginAdjust( attributes ),
			segMarginAdjust( attributes, 'Tablet' ),
			segMarginAdjust( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => segMarginAdjust( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-segments',
			SegmentRadius( attributes ),
			SegmentRadius( attributes, 'Tablet' ),
			SegmentRadius( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => SegmentRadius( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle',
			circleStyle( attributes ),
			circleStyle( attributes, 'Tablet' ),
			circleStyle( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => circleStyle( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle:hover',
			circleStyleHover( attributes ),
			circleStyleHover( attributes, 'Tablet' ),
			circleStyleHover( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => circleStyleHover( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-container',
			blockAlignment( attributes ),
			blockAlignment( attributes, 'Tablet' ),
			blockAlignment( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => blockAlignment( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-item-inner',
			itemButtonCSS( attributes ),
			itemButtonCSS( attributes, 'Tablet' ),
			itemButtonCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => itemButtonCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-segment',
			itemButtonCSS( attributes ),
			itemButtonCSS( attributes, 'Tablet' ),
			itemButtonCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => itemButtonCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-inner',
			innerCircleStyle( attributes ),
			innerCircleStyle( attributes, 'Tablet' ),
			innerCircleStyle( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyle( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-inner:hover',
			innerCircleStyleHover( attributes ),
			innerCircleStyleHover( attributes, 'Tablet' ),
			innerCircleStyleHover( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleHover( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-inner h2',
			innerCircleStyleTitle( attributes ),
			innerCircleStyleTitle( attributes, 'Tablet' ),
			innerCircleStyleTitle( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleTitle( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-inner .ablocks-divider__pattern-css',
			innerCircleStyleDivider( attributes ),
			innerCircleStyleDivider( attributes, 'Tablet' ),
			innerCircleStyleDivider( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleDivider( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-inner p',
			innerCircleStyleDes( attributes ),
			innerCircleStyleDes( attributes, 'Tablet' ),
			innerCircleStyleDes( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleDes( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-inner img',
			innerCircleStyleImg( attributes ),
			innerCircleStyleImg( attributes, 'Tablet' ),
			innerCircleStyleImg( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleImg( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-content',
			innerCircleStyle( attributes ),
			innerCircleStyle( attributes, 'Tablet' ),
			innerCircleStyle( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyle( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-content:hover',
			innerCircleStyleHover( attributes ),
			innerCircleStyleHover( attributes, 'Tablet' ),
			innerCircleStyleHover( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleHover( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-content h2',
			innerCircleStyleTitle( attributes ),
			innerCircleStyleTitle( attributes, 'Tablet' ),
			innerCircleStyleTitle( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleTitle( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-content .ablocks-divider__pattern-css',
			innerCircleStyleDivider( attributes ),
			innerCircleStyleDivider( attributes, 'Tablet' ),
			innerCircleStyleDivider( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleDivider( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-content p',
			innerCircleStyleDes( attributes ),
			innerCircleStyleDes( attributes, 'Tablet' ),
			innerCircleStyleDes( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleDes( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-circle-content img',
			innerCircleStyleImg( attributes ),
			innerCircleStyleImg( attributes, 'Tablet' ),
			innerCircleStyleImg( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => innerCircleStyleImg( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-item-content',
			getItemWrapperCSS( attributes ),
			getItemWrapperCSS( attributes, 'Tablet' ),
			getItemWrapperCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getItemWrapperCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-item-content .ablocks-svg-icon',
			getIconCSS( attributes ),
			getIconCSS( attributes, 'Tablet' ),
			getIconCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getIconCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-items-content .ablocks-svg-icon:hover',
			getIconHoverCSS( attributes ),
			getIconHoverCSS( attributes, 'Tablet' ),
			getIconHoverCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getIconHoverCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-interactive-item-content .ablocks-interactive__item-text',
			getItemTextCSS( attributes ),
			getItemTextCSS( attributes, 'Tablet' ),
			getItemTextCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getItemTextCSS( attributes, device ) )
		);

		// eslint-disable-next-line
		let editorInlineCSSExtend = applyFilters(
			`ablocks.itemLists.editorInlineCSS`,
			null,
			attributes,
			cssGenerator
		);
		if ( editorInlineCSSExtend ) {
			return editorInlineCSSExtend;
		}

		return cssGenerator.generateCSS();
	}, [ attributes ] );

	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } /> }
			<Render { ...props } />
		</>
	);
}
