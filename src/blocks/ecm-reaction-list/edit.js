import React, { useState, useEffect, useMemo } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';
import {
	getWrapperCSS,
	getTitleTextCSS,
	getListTextCSS,
	getListStyleCSS,
	nobookmarksTextCSS,
} from './styling';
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

		// Create appropriate CSS generator instance based on blockVersion
		if ( attributes?.blockVersion === 2 ) {
			cssGenerator = new CSSGenerator2( attributes, clientId );
		} else {
			cssGenerator = new CSSGenerator( attributes, clientId );
		}

		if ( ! cssGenerator ) {
			return '';
		}

		cssGenerator.addClassStyles(
			`{{WRAPPER}}`,
		);
		cssGenerator.addClassStyles(
		'{{WRAPPER}} p.ecm-shortcode--reaction__list-title',
			getTitleTextCSS( attributes ),
			getTitleTextCSS( attributes, 'Tablet' ),
			getTitleTextCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getTitleTextCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
		'{{WRAPPER}} ul.ecm-shortcode--reaction__list',
			getListStyleCSS( attributes ),
			getListStyleCSS( attributes, 'Tablet' ),
			getListStyleCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getListStyleCSS( attributes, device ) )
		);		
		cssGenerator.addClassStyles(
		'{{WRAPPER}} p.ecm-shortcode--reaction__list-meta',
			getListTextCSS( attributes ),
			getListTextCSS( attributes, 'Tablet' ),
			getListTextCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getListTextCSS( attributes, device ) )
		);		
		cssGenerator.addClassStyles(
		'{{WRAPPER}} div.ecm-shortcode--reaction',
			nobookmarksTextCSS( attributes ),
			nobookmarksTextCSS( attributes, 'Tablet' ),
			nobookmarksTextCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => nobookmarksTextCSS( attributes, device ) )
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
