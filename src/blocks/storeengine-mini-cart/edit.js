import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import Render from './render';
import { getCartWrapperCSS, getIconButtonCSS, getIconTextCSS } from './styling';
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

		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			`{{WRAPPER}} .storeengine-mini-cart-link svg`,
			getIconButtonCSS( attributes ),
			getIconButtonCSS( attributes, 'Tablet' ),
			getIconButtonCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getIconButtonCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .storeengine-mini-cart`,
			getCartWrapperCSS( attributes ),
			getCartWrapperCSS( attributes, 'Tablet' ),
			getCartWrapperCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getCartWrapperCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .storeengine-mini-cart>button.storeengine-mini-cart-link>.storeengine-min-cart-count`,
			getIconTextCSS( attributes ),
			getIconTextCSS( attributes, 'Tablet' ),
			getIconTextCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getIconTextCSS( attributes, device ) )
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
