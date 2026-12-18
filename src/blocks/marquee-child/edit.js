import React, { useMemo } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import {
	getChildWidthCSS,
	getContentImageWidthCSS,
	getMarqueeContainerCSS,
} from './styling';

// An Image block placed directly in this item (the editor puts the item's
// inner blocks in a layout div). The Image block's ResizableBox carries its
// width inline: `width: auto` when the image has no width of its own at the
// previewed device, its px width otherwise. Only the auto one follows the
// item (see getContentImageWidthCSS); `!important` is needed to beat the
// inline style.
const EDITOR_CONTENT_IMAGE_SELECTOR =
	'{{WRAPPER}} > .block-editor-block-list__layout > .ablocks-block--image .ablocks-image-figure .components-resizable-box__container[style*="width: auto"]';

export default function Edit( props ) {
	const { isSelected, attributes, clientId } = props;
	const generatedCSS = useMemo( () => {
		const cssGenerator = new CSSGenerator( attributes, clientId );

		cssGenerator.addClassStyles(
			'{{WRAPPER}}',
			getChildWidthCSS( attributes ),
			getChildWidthCSS( attributes, 'Tablet' ),
			getChildWidthCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) =>
				getChildWidthCSS( attributes, device )
			)
		);
		cssGenerator.addClassStyles(
			EDITOR_CONTENT_IMAGE_SELECTOR,
			getContentImageWidthCSS( attributes, '', true ),
			getContentImageWidthCSS( attributes, 'Tablet', true ),
			getContentImageWidthCSS( attributes, 'Mobile', true ),
			cssGenerator.customDeviceMap( ( device ) =>
				getContentImageWidthCSS( attributes, device, true )
			)
		);
		// The marquee a percentage width resolves against (see styling.js).
		cssGenerator.addClassStyles(
			`.editor-styles-wrapper .ablocks-block-marquee:has(.ablocks-block-${ clientId })`,
			getMarqueeContainerCSS( attributes ),
			getMarqueeContainerCSS( attributes, 'Tablet' ),
			getMarqueeContainerCSS( attributes, 'Mobile' ),
			cssGenerator.customDeviceMap( ( device ) =>
				getMarqueeContainerCSS( attributes, device )
			)
		);

		return cssGenerator.generateCSS();
	}, [ attributes, clientId ] );

	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } /> }
			<Render { ...props } />
		</>
	);
}
