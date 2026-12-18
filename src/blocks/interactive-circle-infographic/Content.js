import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { RenderMarker } from './helper';
import { RichText } from '@wordpress/block-editor';
import { getAnchorKeyValueAttributes } from '@Controls/link-control/helper';
import { getCSS as getTextColorCSS } from '@Controls/color/helper';

export function CircleContent( { activeSegment, attributes } ) {
	const {
		itemLists,
		itemTitle,
		itemText,
		dividerPatternUrl,
		dividerWeight,
		dividerWidth,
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
					{ layoutShowImage &&
						layoutImagePosition === 'top' &&
						itemLists[ activeSegment ].backgroundImage && (
							<>
								{ ' ' }
								
								<img
									style={ {
										height: itemLists[ activeSegment ]
											.selectedImageSize,
										objectFit: 'cover',
									} }
									src={
										itemLists[ activeSegment ]
											.backgroundImage
									}
									loading="lazy"
								/>{ ' ' }
							</>
						) }
					{ layoutShowTitle && (
						<RichText.Content
							tagName="h2"
							className="ablocks-interactive-inner-heading"
							value={ itemLists[ activeSegment ].title }
							style={ {
								color: getTextColorCSS(
									itemLists[ activeSegment ].titleColor
								),
							} }
						/>
					) }
					{ divider && (
						<div
							className=" ablocks-interactive-divider ablocks-divider__pattern-css "
							style={ {
							
								'--ablocks-divider-pattern-color': `${
									getTextColorCSS(
										itemLists[ activeSegment ].dividerColor
									)
								}`,
								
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
					{ layoutShowImage &&
						layoutImagePosition === 'bottom' &&
						itemLists[ activeSegment ].backgroundImage && (
							<img
								style={ {
									height: itemLists[ activeSegment ]
										.selectedImageSize,
									objectFit: 'cover',
								} }
								src={
									itemLists[ activeSegment ].backgroundImage
								}
								loading="lazy" // Improves performance for off-screen images
							/>
						) }
				</>
			) : (
				<>
					{ layoutShowImage &&
						defaultImg &&
						layoutImagePosition === 'top' && (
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
						<div
							className=" ablocks-interactive-divider ablocks-divider__pattern-css "
							
						></div>
					) }
					{ layoutShowText && (
						<RichText.Content
							tagName="p"
							className="ablocks-interactive-inner-paragraph"
							value={ itemText }
						/>
					) }
					{ layoutShowImage &&
						defaultImg &&
						layoutImagePosition === 'bottom' && (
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


