import React, { useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import { getInputBlockMainSelected, getInputBlockMainWrapper } from './styling';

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
	const generatedCSS = cssGenerator.generateCSS();

	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } /> }
			<Render { ...props } />
		</>
	);
}
