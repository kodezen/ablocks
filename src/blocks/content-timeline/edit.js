import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import {
	getContentTimelineIconBackgroundCSS,
	getContentTimelineIconCSS,
	getContentTimelineIconImageCSS,
	getContentTimelineConnectorCSS,
	getContentTimelineItemGapCSS,
	getContentTimelineHorizontalGapCSS,
	getContentTimelineContentCSS,
	getContentTimelineContentBackgroundCSS,
	getContentTimelineDateCSS,
	getContentTimelineDateAlignmentCSS,
	getContentTimelineDateMobileCSS,
	getContentTimelineDateHoverMobileCSS,
	getContentTimelineShowDateCenterCSS,
	getContentTimelineShowDateLeftRightCSS,
	getContentTimelineShowDateMobileCSS,
	getContentTimelineContentPaddingCSS,
	getContentTimelineConnectorAlignmentCSS,
	getContentTimelineIconSizeVarCSS,
	getContentTimelineLineGapCSS,
	getContentTimelineIconWrapCSS,
	getContentTimelineIconWrapHoverCSS,
	getContentTimelineIconGlyphCSS,
	getContentTimelineIconGlyphHoverCSS,
	getContentTimelineActiveMarkerCSS,
	getContentTimelineActiveWrapCSS,
	hasContentTimelineIconView,
} from './styling';

export default function Edit(props) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { arrowAlignment, block_id } = attributes;

	useEffect(() => {
		if (!block_id || block_id !== clientId) {
			setAttributes({
				block_id: clientId,
			});
		}
		// Save Version
		if (!attributes?.blockVersion) {
			setAttributes({ blockVersion: 2 });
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
		// Generate wrapper CSS
		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__date-inner',
			getContentTimelineShowDateCenterCSS(attributes, ''),
			getContentTimelineShowDateCenterCSS(attributes, 'Tablet'),
			getContentTimelineShowDateCenterCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineShowDateCenterCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__date',
			getContentTimelineShowDateLeftRightCSS(attributes, ''),
			getContentTimelineShowDateLeftRightCSS(attributes, 'Tablet'),
			getContentTimelineShowDateLeftRightCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineShowDateLeftRightCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__inner-content-date',
			getContentTimelineShowDateMobileCSS(attributes, ''),
			getContentTimelineShowDateMobileCSS(attributes, 'Tablet'),
			getContentTimelineShowDateMobileCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineShowDateMobileCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-icon-maker svg',
			getContentTimelineIconCSS(attributes),
			getContentTimelineIconCSS(attributes, 'Tablet'),
			getContentTimelineIconCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineIconCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-icon-maker .ablocks-icon-wrap img.ablocks-image-icon',
			getContentTimelineIconImageCSS(attributes),
			getContentTimelineIconImageCSS(attributes, 'Tablet'),
			getContentTimelineIconImageCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineIconImageCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline--outer-wrap .ablocks__in-view-icon',
			getContentTimelineIconBackgroundCSS(attributes),
			getContentTimelineIconBackgroundCSS(attributes, 'Tablet'),
			getContentTimelineIconBackgroundCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineIconBackgroundCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline__line',
			getContentTimelineConnectorCSS(attributes),
			getContentTimelineConnectorCSS(attributes, 'Tablet'),
			getContentTimelineConnectorCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineConnectorCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child--field',
			getContentTimelineIconSizeVarCSS(attributes)
		);
		// Item Gap only between consecutive items (`~` also skips the
		// <style> siblings the editor renders between blocks).
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child--field ~ .ablocks-block-content-timeline-child--field',
			getContentTimelineItemGapCSS(attributes),
			getContentTimelineItemGapCSS(attributes, 'Tablet'),
			getContentTimelineItemGapCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineItemGapCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline--outer-wrap',
			getContentTimelineLineGapCSS(attributes),
			getContentTimelineLineGapCSS(attributes, 'Tablet'),
			getContentTimelineLineGapCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineLineGapCSS( attributes, device ) )
		);
		// Icon setup (All mode). Icon Color stays the glyph colour.
		const iconPrefix = 'contentTimeLineIcon';
		const iconWrap = '{{WRAPPER}} .ablocks-block-content-timeline--outer-wrap .ablocks__in-view-icon';
		cssGenerator.addClassStyles(
			`${ iconWrap } .ablocks-icon-wrap`,
			getContentTimelineIconWrapCSS( attributes, '', iconPrefix, attributes?.iconColor ),
			getContentTimelineIconWrapCSS( attributes, 'Tablet', iconPrefix, attributes?.iconColor ),
			getContentTimelineIconWrapCSS( attributes, 'Mobile', iconPrefix, attributes?.iconColor ),
			customStyles( ( device ) => getContentTimelineIconWrapCSS( attributes, device, iconPrefix, attributes?.iconColor ) )
		);
		cssGenerator.addClassStyles(
			`${ iconWrap }:hover .ablocks-icon-wrap`,
			getContentTimelineIconWrapHoverCSS( attributes, '', iconPrefix ),
			getContentTimelineIconWrapHoverCSS( attributes, 'Tablet', iconPrefix ),
			getContentTimelineIconWrapHoverCSS( attributes, 'Mobile', iconPrefix ),
			customStyles( ( device ) => getContentTimelineIconWrapHoverCSS( attributes, device, iconPrefix ) )
		);
		[ false, true ].forEach( ( isImage ) => {
			const glyph = isImage ? 'img.ablocks-image-icon' : 'svg';
			const options = { isImage, primaryColor: attributes?.iconColor };
			cssGenerator.addClassStyles(
				`${ iconWrap } .ablocks-icon-wrap ${ glyph }`,
				getContentTimelineIconGlyphCSS( attributes, '', iconPrefix, options ),
				getContentTimelineIconGlyphCSS( attributes, 'Tablet', iconPrefix, options ),
				getContentTimelineIconGlyphCSS( attributes, 'Mobile', iconPrefix, options ),
				customStyles( ( device ) => getContentTimelineIconGlyphCSS( attributes, device, iconPrefix, options ) )
			);
			cssGenerator.addClassStyles(
				`${ iconWrap }:hover .ablocks-icon-wrap ${ glyph }`,
				getContentTimelineIconGlyphHoverCSS( attributes, '', iconPrefix, options ),
				getContentTimelineIconGlyphHoverCSS( attributes, 'Tablet', iconPrefix, options ),
				getContentTimelineIconGlyphHoverCSS( attributes, 'Mobile', iconPrefix, options ),
				customStyles( ( device ) => getContentTimelineIconGlyphHoverCSS( attributes, device, iconPrefix, options ) )
			);
		} );
		// A View has no marker background: the scroll animation colours the
		// icon wrapper instead (one class stronger than the stylesheet's
		// active marker rule).
		if ( hasContentTimelineIconView( attributes, iconPrefix ) ) {
			const activeMarker = '{{WRAPPER}} .ablocks-block-content-timeline.ablocks-block-content-timeline--outer-wrap[data-show-animation="true"] .ablocks__in-view-icon.ablocks-block-content-timeline__marker--active';
			cssGenerator.addClassStyles( activeMarker, getContentTimelineActiveMarkerCSS( true ) );
			cssGenerator.addClassStyles( `${ activeMarker } .ablocks-icon-wrap`, getContentTimelineActiveWrapCSS( true ) );
		}
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline--outer-wrap > .block-editor-inner-blocks > .block-editor-block-list__layout',
			getContentTimelineHorizontalGapCSS(attributes),
			getContentTimelineHorizontalGapCSS(attributes, 'Tablet'),
			getContentTimelineHorizontalGapCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineHorizontalGapCSS(attributes, device) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline--outer-wrap .ablocks__in-view-icon',
			getContentTimelineConnectorAlignmentCSS(attributes),
			getContentTimelineConnectorAlignmentCSS(attributes, 'Tablet'),
			getContentTimelineConnectorAlignmentCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineConnectorAlignmentCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child--field .ablocks-block-content-timeline-child__content-part',
			getContentTimelineContentCSS(attributes),
			getContentTimelineContentCSS(attributes, 'Tablet'),
			getContentTimelineContentCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineContentCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__content-part .block-editor-block-list__layout',
			getContentTimelineContentPaddingCSS(attributes),
			getContentTimelineContentPaddingCSS(attributes, 'Tablet'),
			getContentTimelineContentPaddingCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineContentPaddingCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__content-part .ablocks-block-content-timeline-child__arrow::after',
			getContentTimelineContentBackgroundCSS(attributes),
			getContentTimelineContentBackgroundCSS(attributes, 'Tablet'),
			getContentTimelineContentBackgroundCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineContentBackgroundCSS( attributes, device ) )
		);
			cssGenerator.addClassStyles(
				'{{WRAPPER}} .ablocks-block-content-timeline-child__date',
				getContentTimelineDateAlignmentCSS(attributes),
				getContentTimelineDateAlignmentCSS(attributes, 'Tablet'),
				getContentTimelineDateAlignmentCSS(attributes, 'Mobile'),
				customStyles( ( device ) => getContentTimelineDateAlignmentCSS( attributes, device ) )
			);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__date, .ablocks-block-content-timeline-child__inner-content-date',
			getContentTimelineDateCSS(attributes),
			getContentTimelineDateCSS(attributes, 'Tablet'),
			getContentTimelineDateCSS(attributes, 'Mobile'),
			customStyles( ( device ) => getContentTimelineDateCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__inner-content-date',
			getContentTimelineDateMobileCSS(attributes, 'Mobile')
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block-content-timeline-child__inner-content-date:hover',
			getContentTimelineDateHoverMobileCSS(attributes, 'Mobile')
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
