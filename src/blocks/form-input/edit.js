import React, { useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';

import {
	getIconWrapperCSS,
	getInputBlockMainSelected,
	getInputBlockMainWrapper,
	getIconSpaceCSS,
	getIconColorWrapperCSS,
} from './styling';
export default function Edit( props ) {
	const { attributes, clientId, setAttributes, isSelected } = props;
	const { block_id } = attributes;

	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
	}, [ block_id, clientId ] );
	// Generate CSS

	const cssGenerator = new CSSGenerator( attributes, clientId );
	cssGenerator.addClassStyles(
		`.ablocks-block--child-${ block_id }`,
		getInputBlockMainWrapper( attributes ),
		getInputBlockMainWrapper( attributes, 'Tablet' ),
		getInputBlockMainWrapper( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getInputBlockMainWrapper( attributes, device ) )
	);
	if ( isSelected ) {
		cssGenerator.addClassStyles(
			`.ablocks-block--child-${ block_id }`,
			getInputBlockMainSelected( attributes ),
			getInputBlockMainSelected( attributes, 'Tablet' ),
			getInputBlockMainSelected( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getInputBlockMainSelected( attributes, device ) )
		);
	}
	cssGenerator.addClassStyles(
		'{{WRAPPER}} .ablocks-form-builder__input-show-icon',
		getIconSpaceCSS( attributes ),
		getIconSpaceCSS( attributes, 'Tablet' ),
		getIconSpaceCSS( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getIconSpaceCSS( attributes, device ) )
	);
	cssGenerator.addClassStyles(
		'{{WRAPPER}} .ablocks-form-builder__input-icon .ablocks-icon-wrap',
		getIconWrapperCSS( attributes ),
		getIconWrapperCSS( attributes, 'Tablet' ),
		getIconWrapperCSS( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getIconWrapperCSS( attributes, device ) )
	);
		cssGenerator.addClassStyles(
		'{{WRAPPER}} .ablocks-form-builder__input-icon .ablocks-icon-wrap .ablocks-svg-icon',
		getIconColorWrapperCSS( attributes ),
		getIconColorWrapperCSS( attributes, 'Tablet' ),
		getIconColorWrapperCSS( attributes, 'Mobile' ),
		cssGenerator.customDeviceMap( ( device ) => getIconColorWrapperCSS( attributes, device ) )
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
