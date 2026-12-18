import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import Render from './render';
import { getCountinueButtonWrapperCSS, getContinueButtonCSS } from './styling';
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
		if (cssGenerator) {
			if (
				attributes?.blockVersion === 2 &&
				!(cssGenerator instanceof CSSGenerator2)
			) {
				cssGenerator = new CSSGenerator2(attributes, clientId); // Create new instance of v2 if needed
			} else if (
				attributes?.blockVersion !== 2 &&
				!(cssGenerator instanceof CSSGenerator)
			) {
				cssGenerator = new CSSGenerator(attributes, clientId); // Create new instance of v1 if needed
			}
		} else {
			// No instance, so create the correct one based on version
			if (attributes?.blockVersion === 2) {
				cssGenerator = new CSSGenerator2(attributes, clientId);
			} else {
				cssGenerator = new CSSGenerator(attributes, clientId);
			}
		}

		if (cssGenerator === null) {
			return '';
		}

		cssGenerator.addClassStyles(
			'{{WRAPPER}}.ablocks-block--ecm-upvote-count',
			getCountinueButtonWrapperCSS(attributes),
			getCountinueButtonWrapperCSS(attributes, 'Tablet'),
			getCountinueButtonWrapperCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getCountinueButtonWrapperCSS(attributes, device) )
		);
		// Mirrors sanitize_html_class() in block.php: the class lands in a selector.
		const wrapperClass = String( attributes?.wrapper_class || '' ).replace( /%[a-fA-F0-9]{2}/g, '' ).replace( /[^A-Za-z0-9_-]/g, '' ) || 'upvote-count-wrapper';
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .${wrapperClass}`,
			getContinueButtonCSS(attributes),
			getContinueButtonCSS(attributes, 'Tablet'),
			getContinueButtonCSS(attributes, 'Mobile'),
			cssGenerator.customDeviceMap( ( device ) => getContinueButtonCSS(attributes, device) )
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
