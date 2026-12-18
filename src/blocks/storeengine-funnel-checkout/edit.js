import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import { applyFilters } from '@wordpress/hooks';
import Render from './render';
import {
	getOrderDetalisCSS,
	getOrderDetalisHoverCSS,
	getOrderDetalisImageCSS,
	getOrderDetalisPoductTitleCSS,
	getOrderDetalisPoductTitleHoverCSS,
	getOrderDetalisPriceCSS,
	getOrderDetalisRegularPriceCSS,
	getTableTextCSS,
	getOrderDetalisQualityCSS,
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
			'{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-summary .storeengine-ajax-checkout-form__title',
			getOrderDetalisCSS( attributes ),
			getOrderDetalisCSS( attributes, 'Tablet' ),
			getOrderDetalisCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-summary .storeengine-ajax-checkout-form__title:hover',
			getOrderDetalisHoverCSS( attributes ),
			getOrderDetalisHoverCSS( attributes, 'Tablet' ),
			getOrderDetalisHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-item-entry-left img',
			getOrderDetalisImageCSS( attributes ),
			getOrderDetalisImageCSS( attributes, 'Tablet' ),
			getOrderDetalisImageCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisImageCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-item h6 a',
			getOrderDetalisPoductTitleCSS( attributes ),
			getOrderDetalisPoductTitleCSS( attributes, 'Tablet' ),
			getOrderDetalisPoductTitleCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisPoductTitleCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-item h6 a:hover',
			getOrderDetalisPoductTitleHoverCSS( attributes ),
			getOrderDetalisPoductTitleHoverCSS( attributes, 'Tablet' ),
			getOrderDetalisPoductTitleHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisPoductTitleHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-item__price',
			getOrderDetalisPriceCSS( attributes ),
			getOrderDetalisPriceCSS( attributes, 'Tablet' ),
			getOrderDetalisPriceCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisPriceCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .storeengine-order-summary-shortcode .storeengine-order-summary__item .storeengine-order-item-entry-right .storeengine-order-item__price .storeengine-order-item__price-regular',
			getOrderDetalisRegularPriceCSS( attributes ),
			getOrderDetalisRegularPriceCSS( attributes, 'Tablet' ),
			getOrderDetalisRegularPriceCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisRegularPriceCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-item__qty,
			 {{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-order-item__qty span`,
			getOrderDetalisQualityCSS( attributes ),
			getOrderDetalisQualityCSS( attributes, 'Tablet' ),
			getOrderDetalisQualityCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getOrderDetalisQualityCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			`{{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-cart-sub-total-table,
			 {{WRAPPER}} .storeengine-funnel-checkout-shortcode .storeengine-cart-sub-total-table td`,
			getTableTextCSS( attributes ),
			getTableTextCSS( attributes, 'Tablet' ),
			getTableTextCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getTableTextCSS( attributes, device ) )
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
