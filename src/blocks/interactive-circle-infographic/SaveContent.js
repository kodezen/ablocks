import React from 'react';
import { RenderMarker } from './helper';
import { RichText } from '@wordpress/block-editor';
import { getAnchorKeyValueAttributes } from '@Controls/link-control/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';

export default function SaveContent( { index, attributes, list } ) {
	const {
		listIcons,
		defaultImg,
		showTextInButton,
		showIconInButton,
		itemColor,
	} = attributes;

	return (
		<div key={ list?.id } className="ablocks-interactive-item-content">
			{ showIconInButton && (
				<RenderMarker
					index={ index }
					iconAttributes={ listIcons }
					listProperties={ list }
					inlineColor={ list?.iconColor }
				/>
			) }
			{ showTextInButton && (
				<RichText.Content
					tagName="span"
					value={ list?.iconTitle }
					className="ablocks-interactive__item-text"
					style={ {
						color:
							getTextColorCSS( list?.iconTitleColor ) ||
							itemColor,
					} }
				/>
			) }
		</div>
	);
}

export function SaveCircleContent( { activeSegment, attributes } ) {
	const {
		itemLists,
		itemTitle,
		itemText,
		dividerPatternUrl,
		dividerWeight,
		layoutShowTitle,
		divider,
		layoutShowText,
		layoutShowImage,
		layoutImagePosition,
		borderColor,
		defaultImg,
	} = attributes;
	return (
		<>
			{ activeSegment >= 0 && itemLists?.[ activeSegment ] ? (
				<>
					{ layoutShowImage && layoutImagePosition === 'top' && (
						<img
							style={ {
								height: itemLists[ activeSegment ]
									.selectedImageSize,
								objectFit: 'cover',
							} }
							loading="lazy" // Improves performance for off-screen images
							src={ itemLists[ activeSegment ].backgroundImage }
						/>
					) }
					{ layoutShowTitle && (
						<RichText.Content
							tagName="h2"
							className="ablocks-interactive-inner-heading"
							value={ itemLists[ activeSegment ]?.title || '' }
							style={ {
								color:
									getTextColorCSS(
										itemLists[ activeSegment ]?.titleColor
									) || undefined,
							} }
						/>
					) }
					{ divider && (
						<div
							className=" ablocks-interactive-divider ablocks-divider__pattern-css "
							style={ {
							    'border-bottom-color': itemLists[activeSegment]?.dividerColor?.trim() || undefined
							} }
						></div>
					) }
					{ layoutShowText && (
						<RichText.Content
							tagName="p"
							className="ablocks-interactive-inner-paragraph"
							value={ itemLists[ activeSegment ].description }
							style={ {
								color: getTextColorCSS(
									itemLists[ activeSegment ].descriptionColor
								),
							} }
						/>
					) }
					{ layoutShowImage && layoutImagePosition === 'bottom' && (
						<img
							style={ {
								height: itemLists[ activeSegment ]
									.selectedImageSize,
								objectFit: 'cover',
							} }
							src={ itemLists[ activeSegment ].backgroundImage }
							loading="lazy" // Improves performance for off-screen images
						/>
					) }
				</>
			) : (
				<>
					{ layoutShowImage && layoutImagePosition === 'top' && (
						<img
							src={ defaultImg }
							loading="lazy" // Improves performance for off-screen images
							style={ { objectFit: 'cover' } }
						/>
					) }
					{ layoutShowTitle && (
						<RichText.Content
							tagName="h2"
							className="ablocks-interactive-inner-heading"
							value={ itemTitle }
						/>
					) }
					{ divider && (
						<div className=" ablocks-interactive-divider ablocks-divider__pattern-css "></div>
					) }
					{ layoutShowText && (
						<RichText.Content
							tagName="p"
							className="ablocks-interactive-inner-paragraph"
							value={ itemText }
						/>
					) }
					{ layoutShowImage && layoutImagePosition === 'bottom' && (
						<img
							src={ defaultImg }
							loading="lazy" // Improves performance for off-screen images
							style={ { objectFit: 'cover' } }
						/>
					) }
				</>
			) }
		</>
	);
}
