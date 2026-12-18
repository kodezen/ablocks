import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import {
	getWrapperCSS as getIconWrapperCSS,
	getElementImageCSS as getIconElementImageCSS,
	getElementImageHoverCSS,
} from '@Controls/icon-upload/helper';
import { getLinkCSS, getIconCSS } from './styling';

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
	const generatedCSS = useMemo( () => {
		const cssGenerator = new CSSGenerator( attributes, clientId );
		if ( attributes?.showIcon ) {
			const customStyles = ( builder ) =>
				typeof cssGenerator.customDeviceMap === 'function'
					? cssGenerator.customDeviceMap( builder )
					: {};
			// Child combinators keep this item's icon styles out of the
			// menu items nested in its submenu.
			const addStyles = ( selector, getCSS ) =>
				cssGenerator.addClassStyles(
					selector,
					getCSS( attributes, '' ),
					getCSS( attributes, 'Tablet' ),
					getCSS( attributes, 'Mobile' ),
					customStyles( ( device ) => getCSS( attributes, device ) )
				);
			const iconWrap =
				'{{WRAPPER}} > .ablocks-menu-item__link > .ablocks-icon-wrap';
			const iconWrapHover =
				'{{WRAPPER}}:hover > .ablocks-menu-item__link > .ablocks-icon-wrap';
			addStyles( '{{WRAPPER}} > .ablocks-menu-item__link', getLinkCSS );
			addStyles( iconWrap, getIconWrapperCSS );
			addStyles( `${ iconWrap } svg.ablocks-svg-icon`, getIconCSS );
			addStyles(
				`${ iconWrap } img.ablocks-image-icon`,
				getIconElementImageCSS
			);
			addStyles(
				`${ iconWrapHover } svg.ablocks-svg-icon, ${ iconWrapHover } img.ablocks-image-icon`,
				getElementImageHoverCSS
			);
		}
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
