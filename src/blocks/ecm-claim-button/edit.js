import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import Render from './render';
import { getCountinueButtonWrapperCSS, getContinueButtonCSS, getPendingBadgeCSS, getConfirmationBandageCSS, getListAlignmentCSS } from './styling';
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
			'{{WRAPPER}} .ecm-shortcode--claim',
			getCountinueButtonWrapperCSS( attributes ),
			getCountinueButtonWrapperCSS( attributes, 'Tablet' ),
			getCountinueButtonWrapperCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getCountinueButtonWrapperCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ecm-shortcode--claim button',
			getContinueButtonCSS( attributes ),
			getContinueButtonCSS( attributes, 'Tablet' ),
			getContinueButtonCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getContinueButtonCSS( attributes, device ) )
		);
		[ '.ecm-shortcode--tooltip', '.ecm-shortcode--tooltip svg', '.ecm-shortcode--tooltip svg path' ].forEach( ( selector ) => {
			cssGenerator.addClassStyles(
				`{{WRAPPER}} ${ selector }`,
				getPendingBadgeCSS( attributes ),
				getPendingBadgeCSS( attributes, 'Tablet' ),
				getPendingBadgeCSS( attributes, 'Mobile' ),
				cssGenerator.customDeviceMap( ( device ) => getPendingBadgeCSS( attributes, device ) )
			);
		} );
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-container',
			getListAlignmentCSS( attributes ),
			getListAlignmentCSS( attributes, 'Tablet' ),
			getListAlignmentCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) => getListAlignmentCSS( attributes, device ) )
		);
		[ '.ecm-shortcode--claim__message', '.ecm-shortcode--claim__message svg', '.ecm-shortcode--claim__message svg path' ].forEach( ( selector ) => {
			cssGenerator.addClassStyles(
				`{{WRAPPER}} ${ selector }`,
				getConfirmationBandageCSS( attributes ),
				getConfirmationBandageCSS( attributes, 'Tablet' ),
				getConfirmationBandageCSS( attributes, 'Mobile' ),
				cssGenerator.customDeviceMap( ( device ) => getConfirmationBandageCSS( attributes, device ) )
			);
		} );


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
