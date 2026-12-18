import React, { useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';

import {
	getCertificateBGImage,
	getInnerBlockCss,
	getWrapperSzie,
} from './styling';

export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { pageOrientation, imageOptions, backgroundImage, block_id } =
		attributes;

	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
	}, [ block_id, clientId ] );

	useEffect( () => {
		if ( window.ABlocksGlobal && window.ABlocksGlobal.certificate_image ) {
			const certImages = window.ABlocksGlobal.certificate_image;

			let options = [];
			if ( pageOrientation === 'L' ) {
				options = Object.keys( certImages.landscape )
					.filter( ( key ) => key !== 'custom_image' )
					.map( ( key ) => ( {
						label: key,
						value: certImages.landscape[ key ],
					} ) );
			} else {
				options = Object.keys( certImages.protrait )
					.filter( ( key ) => key !== 'custom_image' )
					.map( ( key ) => ( {
						label: key,
						value: certImages.protrait[ key ],
					} ) );
			}

			setAttributes( { imageOptions: options } );
		}
	}, [ pageOrientation ] );

	useEffect( () => {
		if ( ! backgroundImage && imageOptions.length > 0 ) {
			setAttributes( { backgroundImage: imageOptions[ 0 ].value } );
		}
	}, [ imageOptions, backgroundImage ] );
	// Generate CSS
	const cssGenerator = new CSSGenerator( attributes, clientId );

	cssGenerator.addClassStyles(
		`{{WRAPPER}}`,
		getWrapperSzie( attributes ),
		getWrapperSzie( attributes, 'Tablet' ),
		getWrapperSzie( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getWrapperSzie( attributes, device ) )
	);
	cssGenerator.addClassStyles(
		`{{WRAPPER}} .ablocks-block--certificate__background-image`,
		getCertificateBGImage( attributes ),
		getCertificateBGImage( attributes, 'Tablet' ),
		getCertificateBGImage( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getCertificateBGImage( attributes, device ) )
	);

	cssGenerator.addClassStyles(
		'{{WRAPPER}} .ablocks-block--certificate__background-image-inner-block',
		getInnerBlockCss( attributes ),
		getInnerBlockCss( attributes, 'Tablet' ),
		getInnerBlockCss( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getInnerBlockCss( attributes, device ) )
	);

	const generatedCSS = cssGenerator.generateCSS();
	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } /> }
			<Render { ...props } />
		</>
	);
}
