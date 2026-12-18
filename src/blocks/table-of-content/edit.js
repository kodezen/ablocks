import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';

import {
	getTocTitleCss,
	getTocItemGapCss,
	getTocHeaderCss,
	getHeaderIconCss,
	getHeaderIconHoverCss,
	getTocBodyCss,
	getTocHeaderHoverCss,
	getMarkerListStyleCSS,
	getActiveTocItemCss,
	getTocItemCss,
	getTocListBorderCss,
	getTocListBorderHoverCss,
	getActiveTocListBorderCss,
	getTocSeeMoreCss,
	getTocSeeMoreHoverCss,
} from './styling';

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
		// Save Version
		if ( ! attributes?.blockVersion ) {
			setAttributes( { blockVersion: 2 } );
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

		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-toc__header',
			getTocHeaderCss( attributes ),
			getTocHeaderCss( attributes, 'Tablet' ),
			getTocHeaderCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocHeaderCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-toc__header:hover',
			getTocHeaderHoverCss( attributes ),
			getTocHeaderHoverCss( attributes, 'Tablet' ),
			getTocHeaderHoverCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocHeaderHoverCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-toc__header-title',
			getTocTitleCss( attributes ),
			getTocTitleCss( attributes, 'Tablet' ),
			getTocTitleCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocTitleCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-toc-body',
			getTocBodyCss( attributes ),
			getTocBodyCss( attributes, 'Tablet' ),
			getTocBodyCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocBodyCss( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-toc__header-toggle-icon .ablocks-icon-wrap',
			getHeaderIconCss( attributes ),
			getHeaderIconCss( attributes, 'Tablet' ),
			getHeaderIconCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getHeaderIconCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-toc__header-toggle-icon .ablocks-icon-wrap:hover',
			getHeaderIconHoverCss( attributes ),
			getHeaderIconHoverCss( attributes, 'Tablet' ),
			getHeaderIconHoverCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getHeaderIconHoverCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-toc-body .ablocks-toc-list',
			getMarkerListStyleCSS( attributes ),
			getMarkerListStyleCSS( attributes, 'Tablet' ),
			getMarkerListStyleCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMarkerListStyleCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc-list,
		{{WRAPPER}} .ablocks-toc-list li a`,
			getTocItemCss( attributes ),
			getTocItemCss( attributes, 'Tablet' ),
			getTocItemCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocItemCss( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc-body .ablocks-toc-list li a`,
			getTocItemGapCss( attributes ),
			getTocItemGapCss( attributes, 'Tablet' ),
			getTocItemGapCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocItemGapCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} a.ablocks-toc-item-link.active`,
			getActiveTocItemCss( attributes ),
			getActiveTocItemCss( attributes, 'Tablet' ),
			getActiveTocItemCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getActiveTocItemCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc-list a.ablocks-toc-item-link`,
			getTocListBorderCss( attributes ),
			getTocListBorderCss( attributes, 'Tablet' ),
			getTocListBorderCss( attributes, 'Mobile' ),
			customStyles( ( device ) =>
				getTocListBorderCss( attributes, device )
			)
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc-list a.ablocks-toc-item-link:hover`,
			getTocListBorderHoverCss( attributes ),
			getTocListBorderHoverCss( attributes, 'Tablet' ),
			getTocListBorderHoverCss( attributes, 'Mobile' ),
			customStyles( ( device ) =>
				getTocListBorderHoverCss( attributes, device )
			)
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc-list a.ablocks-toc-item-link.active`,
			getActiveTocListBorderCss( attributes ),
			getActiveTocListBorderCss( attributes, 'Tablet' ),
			getActiveTocListBorderCss( attributes, 'Mobile' ),
			customStyles( ( device ) =>
				getActiveTocListBorderCss( attributes, device )
			)
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc__see-more`,
			getTocSeeMoreCss( attributes ),
			getTocSeeMoreCss( attributes, 'Tablet' ),
			getTocSeeMoreCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getTocSeeMoreCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .ablocks-toc__see-more:hover`,
			getTocSeeMoreHoverCss( attributes ),
			getTocSeeMoreHoverCss( attributes, 'Tablet' ),
			getTocSeeMoreHoverCss( attributes, 'Mobile' ),
			customStyles( ( device ) =>
				getTocSeeMoreHoverCss( attributes, device )
			)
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
