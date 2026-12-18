import React, { useState, useEffect, useMemo } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';
import {getWrapperAlignmentCSS , getShowTitleCSS , getIconCSS , getTitleStyleCSS , 
	getIconColorCSS , getTitleHoverStyleCSS , getTitleActiveStyleCSS , getTitleActiveHoverStyleCSS ,
    getIconActiveColorCSS,
} from './styling'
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
			'{{WRAPPER}} .ecm-shortcode--reaction',
			getWrapperAlignmentCSS( attributes ),
			getWrapperAlignmentCSS( attributes, 'Tablet' ),
			getWrapperAlignmentCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getWrapperAlignmentCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} span.ecm-shortcode--reaction__label.ecm--hidden',
			getShowTitleCSS( attributes ),
			getShowTitleCSS( attributes , 'Tablet' ),
			getShowTitleCSS( attributes , 'Mobile'),

		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} div.ecm-shortcode--reaction__icon svg',
			getIconCSS( attributes ),
			getIconCSS( attributes , 'Tablet' ),
			getIconCSS( attributes , 'Mobile'),

		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} div.ecm-shortcode--reaction__icon svg path',
			getIconColorCSS( attributes ),
			getIconColorCSS( attributes , 'Tablet' ),
			getIconColorCSS( attributes , 'Mobile'),

		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ecm-shortcode--reaction__button--active div.ecm-shortcode--reaction__icon svg path',
			getIconActiveColorCSS( attributes ),
			getIconActiveColorCSS( attributes , 'Tablet' ),
			getIconActiveColorCSS( attributes , 'Mobile'),

		);	
		cssGenerator.addClassStyles(
			'{{WRAPPER}} button.ecm-shortcode--reaction__button',
			getTitleStyleCSS( attributes ),
			getTitleStyleCSS( attributes , 'Tablet' ),
			getTitleStyleCSS( attributes , 'Mobile'),

		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} button.ecm-shortcode--reaction__button:hover',
			getTitleHoverStyleCSS( attributes ),
			getTitleHoverStyleCSS( attributes , 'Tablet' ),
			getTitleHoverStyleCSS( attributes , 'Mobile'),

		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} button.ecm-shortcode--reaction__button.ecm-shortcode--reaction__button--active',
			getTitleActiveStyleCSS( attributes ),
			getTitleActiveStyleCSS( attributes , 'Tablet' ),
			getTitleActiveStyleCSS( attributes , 'Mobile'),

		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} button.ecm-shortcode--reaction__button.ecm-shortcode--reaction__button--active:hover',
			getTitleActiveHoverStyleCSS( attributes ),
			getTitleActiveHoverStyleCSS( attributes , 'Tablet' ),
			getTitleActiveHoverStyleCSS( attributes , 'Mobile'),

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
