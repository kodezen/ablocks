import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import Render from './render';
import { getGallaryImageContainerCSS, getGallaryImageCSS } from './styling';
import './editor.scss';

export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;

	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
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
			`{{WRAPPER}} .storeengine-gallery_wrapper .storeengine-col-12 .storeengine-placeholder,
			{{WRAPPER}} .is-layout-constrained .storeengine-gallery_wrapper .carousel-main .flickity-slider img,
			{{WRAPPER}} .is-layout-constrained .storeengine-gallery_wrapper .storeengine-col-12 img`,
			getGallaryImageCSS( attributes ),
			getGallaryImageCSS( attributes, 'Tablet' ),
			getGallaryImageCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getGallaryImageCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .storeengine-gallery_wrapper .storeengine-row .storeengine-col-12 `,
			getGallaryImageContainerCSS( attributes ),
			getGallaryImageContainerCSS( attributes, 'Tablet' ),
			getGallaryImageContainerCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getGallaryImageContainerCSS( attributes, device ) )
		);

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
