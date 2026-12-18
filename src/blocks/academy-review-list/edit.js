import React, { useState, useEffect, useMemo } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';

import {
	getAvatarCSS,
	getAuthorCSS,
	getAuthorHoverCSS,
	getDateTimeCSS,
	getDateTimeHoverCSS,
	getDescriptionHoverCSS,
	getDescriptionCSS,
	getSummaryCSS,
	getSummaryHoverCSS,
	getSummaryIconHoverCSS,
	getSummaryIconCSS,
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
		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-thumnail img`,
			getAvatarCSS( attributes, '' ),
			getAvatarCSS( attributes, 'Tablet' ),
			getAvatarCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getAvatarCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-content .academy-review-meta__author`,
			getAuthorCSS( attributes, '' ),
			getAuthorCSS( attributes, 'Tablet' ),
			getAuthorCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getAuthorCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-content .academy-review-meta__author:hover`,
			getAuthorHoverCSS( attributes, '' ),
			getAuthorHoverCSS( attributes, 'Tablet' ),
			getAuthorHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getAuthorHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-content .academy-review-meta__published-date`,
			getDateTimeCSS( attributes, '' ),
			getDateTimeCSS( attributes, 'Tablet' ),
			getDateTimeCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getDateTimeCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-content .academy-review-meta__published-date:hover`,
			getDateTimeHoverCSS( attributes, '' ),
			getDateTimeHoverCSS( attributes, 'Tablet' ),
			getDateTimeHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getDateTimeHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-content .academy-review-description p`,
			getDescriptionCSS( attributes, '' ),
			getDescriptionCSS( attributes, 'Tablet' ),
			getDescriptionCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getDescriptionCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-content .academy-review-description p:hover`,
			getDescriptionHoverCSS( attributes, '' ),
			getDescriptionHoverCSS( attributes, 'Tablet' ),
			getDescriptionHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getDescriptionHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-thumnail .academy-review_container`,
			getSummaryCSS( attributes, '' ),
			getSummaryCSS( attributes, 'Tablet' ),
			getSummaryCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSummaryCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-thumnail .academy-review_container:hover`,
			getSummaryHoverCSS( attributes, '' ),
			getSummaryHoverCSS( attributes, 'Tablet' ),
			getSummaryHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSummaryHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-thumnail .academy-group-star i`,
			getSummaryIconCSS( attributes, '' ),
			getSummaryIconCSS( attributes, 'Tablet' ),
			getSummaryIconCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSummaryIconCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .academy-review-list li .academy-review_container .academy-review-thumnail .academy-group-star i:hover`,
			getSummaryIconHoverCSS( attributes, '' ),
			getSummaryIconHoverCSS( attributes, 'Tablet' ),
			getSummaryIconHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSummaryIconHoverCSS( attributes, device ) )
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
