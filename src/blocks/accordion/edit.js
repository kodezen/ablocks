import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';
import {
	getTitleCSS,
	getIconCSS,
	getIconHoverCSS,
	getIconActiveCSS,
	getTitleHoverCSS,
	getTitleActiveCSS,
	getItemCSS,
	getItemHoverCSS,
	getPanelCSS,
	getPanelHoverCSS,
	getPanelActiveCSS,
	getContentCSS,
	getContentHoverCSS,
	ACCORDION_ICONS,
	getSingleIconWrapperCSS,
	getSingleIconWrapperHoverCSS,
	getSingleIconElementCSS,
	getSingleIconElementHoverCSS,
} from './styling';

export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;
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

		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion',
			getItemCSS( attributes ),
			getItemCSS( attributes, 'Tablet' ),
			getItemCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getItemCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion:hover',
			getItemHoverCSS( attributes ),
			getItemHoverCSS( attributes, 'Tablet' ),
			getItemHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getItemHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__heading .ablocks-block-accordion-title',
			getTitleCSS( attributes ),
			getTitleCSS( attributes, 'Tablet' ),
			getTitleCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getTitleCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__heading:hover .ablocks-block-accordion-title',
			getTitleHoverCSS( attributes ),
			getTitleHoverCSS( attributes, 'Tablet' ),
			getTitleHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getTitleHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion-is-selected .ablocks-block-accordion-title',
			getTitleActiveCSS( attributes ),
			getTitleActiveCSS( attributes, 'Tablet' ),
			getTitleActiveCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getTitleActiveCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__heading',
			getPanelCSS( attributes ),
			getPanelCSS( attributes, 'Tablet' ),
			getPanelCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getPanelCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__heading:hover',
			getPanelHoverCSS( attributes ),
			getPanelHoverCSS( attributes, 'Tablet' ),
			getPanelHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getPanelHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion-is-selected .ablocks-block--single-accordion__heading',
			getPanelActiveCSS( attributes ),
			getPanelActiveCSS( attributes, 'Tablet' ),
			getPanelActiveCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getPanelActiveCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__heading svg.ablocks-svg-icon',
			getIconCSS( attributes )
		);
		// Before the shared hover rule, which ties with these and should still
		// apply to an icon that has a color of its own but no hover color.
		ACCORDION_ICONS.forEach( ( { prefix, selector } ) => {
			cssGenerator.addClassStyles(
				`{{WRAPPER}} ${ selector } .ablocks-icon-wrap`,
				getSingleIconWrapperCSS( attributes, prefix ),
				getSingleIconWrapperCSS( attributes, prefix, 'Tablet' ),
				getSingleIconWrapperCSS( attributes, prefix, 'Mobile' ),
				customStyles( ( device ) =>
					getSingleIconWrapperCSS( attributes, prefix, device )
				)
			);
			cssGenerator.addClassStyles(
				`{{WRAPPER}} ${ selector } svg.ablocks-svg-icon`,
				getSingleIconElementCSS( attributes, prefix ),
				getSingleIconElementCSS( attributes, prefix, 'Tablet' ),
				getSingleIconElementCSS( attributes, prefix, 'Mobile' ),
				customStyles( ( device ) =>
					getSingleIconElementCSS( attributes, prefix, device )
				)
			);
		} );
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__heading:hover svg.ablocks-svg-icon',
			getIconHoverCSS( attributes )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion-is-selected  svg.ablocks-svg-icon',
			getIconActiveCSS( attributes )
		);
		ACCORDION_ICONS.forEach( ( { prefix, selector } ) => {
			cssGenerator.addClassStyles(
				`{{WRAPPER}} .ablocks-block--single-accordion__heading:hover ${ selector } .ablocks-icon-wrap`,
				getSingleIconWrapperHoverCSS( attributes, prefix ),
				getSingleIconWrapperHoverCSS( attributes, prefix, 'Tablet' ),
				getSingleIconWrapperHoverCSS( attributes, prefix, 'Mobile' ),
				customStyles( ( device ) =>
					getSingleIconWrapperHoverCSS( attributes, prefix, device )
				)
			);
			cssGenerator.addClassStyles(
				`{{WRAPPER}} .ablocks-block--single-accordion__heading:hover ${ selector } svg.ablocks-svg-icon`,
				getSingleIconElementHoverCSS( attributes, prefix ),
				getSingleIconElementHoverCSS( attributes, prefix, 'Tablet' ),
				getSingleIconElementHoverCSS( attributes, prefix, 'Mobile' ),
				customStyles( ( device ) =>
					getSingleIconElementHoverCSS( attributes, prefix, device )
				)
			);
		} );
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__body-content',
			getContentCSS( attributes ),
			getContentCSS( attributes, 'Tablet' ),
			getContentCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getContentCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--single-accordion__body-content:hover',
			getContentHoverCSS( attributes ),
			getContentHoverCSS( attributes, 'Tablet' ),
			getContentHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getContentHoverCSS( attributes, device ) )
		);

		// eslint-disable-next-line
		let editorInlineCSSExtend = applyFilters(
			`ablocks.accordion.editorInlineCSS`,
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
