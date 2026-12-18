import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import {
	getContentTimelineIconWrapCSS,
	getContentTimelineIconWrapHoverCSS,
	getContentTimelineIconGlyphHoverCSS,
	getContentTimelineIndividualIconCSS,
	getContentTimelineIndividualMarkerCSS,
	getContentTimelineActiveMarkerCSS,
	getContentTimelineActiveWrapCSS,
	hasContentTimelineIconView,
	getContentTimelineIndividualDefaultViewResetCSS,
} from '../content-timeline/styling';

// Individual mode (Change Icon) styles for this item's marker. One class
// stronger than the timeline's All mode rules, which they override.
const MARKER =
	'{{WRAPPER}}.ablocks-block-content-timeline-child .ablocks-icon-maker.ablocks__in-view-icon';

const ACTIVE_MARKER =
	'{{WRAPPER}}.ablocks-block-content-timeline-child.ablocks-block-content-timeline-child--field.ablocks-block--content-timeline-child .ablocks-icon-maker.ablocks__in-view-icon.ablocks-block-content-timeline__marker--active';

const addIndividualIconStyles =( cssGenerator, attributes ) => {
	if ( ! attributes?.changeChildIcon ) {
		return;
	}
	const devices = [ '', 'Tablet', 'Mobile' ];
	const customStyles = ( builder ) => cssGenerator.customDeviceMap( builder );
	const add = ( selector, builder ) =>
		cssGenerator.addClassStyles(
			selector,
			...devices.map( ( device ) => builder( device ) ),
			customStyles( builder )
		);
	const primaryColor =
		attributes?.individualIconColor ||
		attributes?.parentAttribute?.iconColor ||
		'';

	cssGenerator.addClassStyles(
		MARKER,
		getContentTimelineIndividualMarkerCSS( attributes )
	);
	// Scroll animation colour on whichever element is this item's visible
	// background, when that differs from the timeline's. Stronger than the
	// stylesheet's and the timeline's active rules.
	const hasView = hasContentTimelineIconView( attributes, 'icon' );
	if (
		hasView !==
		hasContentTimelineIconView(
			attributes?.parentAttribute || {},
			'contentTimeLineIcon'
		)
	) {
		cssGenerator.addClassStyles(
			ACTIVE_MARKER,
			getContentTimelineActiveMarkerCSS( hasView )
		);
		cssGenerator.addClassStyles(
			`${ ACTIVE_MARKER } .ablocks-icon-wrap`,
			getContentTimelineActiveWrapCSS( hasView )
		);
	}
	const defaultViewReset =
		getContentTimelineIndividualDefaultViewResetCSS( attributes );
	add( `${ MARKER } .ablocks-icon-wrap`, ( device ) => ( {
		...( device ? {} : defaultViewReset ),
		// An empty Individual size keeps the timeline's (inherited rule).
		...getContentTimelineIconWrapCSS(
			attributes,
			device,
			'icon',
			primaryColor,
			{
				iconSize: attributes?.individualIconSize,
				iconSizeDefault: '',
			}
		),
	} ) );
	add( `${ MARKER }:hover .ablocks-icon-wrap`, ( device ) =>
		getContentTimelineIconWrapHoverCSS( attributes, device, 'icon' )
	);
	[ false, true ].forEach( ( isImage ) => {
		const glyph = isImage ? 'img.ablocks-image-icon' : 'svg';
		add( `${ MARKER } .ablocks-icon-wrap ${ glyph }`, ( device ) =>
			getContentTimelineIndividualIconCSS( attributes, device, {
				isImage,
			} )
		);
		add( `${ MARKER }:hover .ablocks-icon-wrap ${ glyph }`, ( device ) =>
			getContentTimelineIconGlyphHoverCSS( attributes, device, 'icon', {
				isImage,
			} )
		);
	} );
};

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
		const cssGenerator = new CSSGenerator( attributes, clientId );
		addIndividualIconStyles( cssGenerator, attributes );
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
