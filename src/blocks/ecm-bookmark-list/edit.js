import React, { useState, useEffect, useMemo } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';
import { getListCSS, getListAlignmentCSS, getListTitleCSS, getListDescriptionCSS, getNotFoundTextStyle, getListItemHoverCSS } from './styling';

import './editor.scss';

export default function Edit(props) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;

	useEffect(() => {
		if (!block_id || block_id !== clientId) {
			setAttributes({
				block_id: clientId,
			});
		}
	}, [block_id, clientId]);

	// Generate CSS
	const generatedCSS = useMemo(() => {
		let cssGenerator = null;

		// Create appropriate CSS generator instance based on blockVersion
		if (attributes?.blockVersion === 2) {
			cssGenerator = new CSSGenerator2(attributes, clientId);
		} else {
			cssGenerator = new CSSGenerator(attributes, clientId);
		}

		if (!cssGenerator) {
			return '';
		}

		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ecm-shortcode--bookmark__list-item`,
			getListCSS(attributes),
			getListCSS(attributes, 'Tablet'),
			getListCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getListCSS(attributes, device) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ecm-shortcode--bookmark__list-item:hover`,
			getListItemHoverCSS(attributes),
			getListItemHoverCSS(attributes, 'Tablet'),
			getListItemHoverCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getListItemHoverCSS(attributes, device) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ecm-shortcode--bookmark__list`,
			getListAlignmentCSS(attributes),
			getListAlignmentCSS(attributes, 'Tablet'),
			getListAlignmentCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getListAlignmentCSS(attributes, device) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ecm-shortcode--bookmark__list-title`,
			getListTitleCSS(attributes),
			getListTitleCSS(attributes, 'Tablet'),
			getListTitleCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getListTitleCSS(attributes, device) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ecm-shortcode--bookmark__list-date`,
			getListDescriptionCSS(attributes),
			getListDescriptionCSS(attributes, 'Tablet'),
			getListDescriptionCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getListDescriptionCSS(attributes, device) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}}`,
			getNotFoundTextStyle(attributes),
			getNotFoundTextStyle(attributes, 'Tablet'),
			getNotFoundTextStyle(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getNotFoundTextStyle(attributes, device) )
		);
		return cssGenerator.generateCSS();
	}, [attributes]);

	return (
		<>
			<style>{generatedCSS}</style>
			{isSelected && <Settings {...props} />}
			<Render {...props} />
		</>
	);
}
