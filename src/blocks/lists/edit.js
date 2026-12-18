import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import { applyFilters } from '@wordpress/hooks';
import CSSGenerator2 from '@Utils/css-generator2';
import {
	getWrapperCSS,
	getIconCSS,
	getIconHoverCSS,
	getListWrapperCSS,
	getListCSS,
	getMarkerCSS,
	getListTextCSS,
	getDividerWrapperCSS,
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
			'{{WRAPPER}}',
			getWrapperCSS( attributes ),
			getWrapperCSS( attributes, 'Tablet' ),
			getWrapperCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getWrapperCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list',
			getListCSS( attributes ),
			getListCSS( attributes, 'Tablet' ),
			getListCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getListCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list__item-content',
			getListWrapperCSS( attributes ),
			getListWrapperCSS( attributes, 'Tablet' ),
			getListWrapperCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getListWrapperCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list_item-content-divider',
			getDividerWrapperCSS( attributes ),
			getDividerWrapperCSS( attributes, 'Tablet' ),
			getDividerWrapperCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getDividerWrapperCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list__item-content .ablocks-list__item-marker',
			getMarkerCSS( attributes, '' ),
			getMarkerCSS( attributes, 'Tablet' ),
			getMarkerCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMarkerCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list__item-content .ablocks-icon-wrap .ablocks-svg-icon',
			getIconCSS( attributes ),
			getIconCSS( attributes, 'Tablet' ),
			getIconCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getIconCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list__item-content .ablocks-icon-wrap:hover .ablocks-svg-icon',
			getIconHoverCSS( attributes ),
			getIconHoverCSS( attributes, 'Tablet' ),
			getIconHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getIconHoverCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-list__item-content .ablocks-list__item-text',
			getListTextCSS( attributes ),
			getListTextCSS( attributes, 'Tablet' ),
			getListTextCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getListTextCSS( attributes, device ) )
		);

		// eslint-disable-next-line
		let editorInlineCSSExtend = applyFilters(
			`ablocks.lists.editorInlineCSS`,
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
