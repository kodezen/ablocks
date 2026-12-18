import React, { useMemo, useEffect } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import CSSGenerator2 from '@Utils/css-generator2';
import {
	getMenuCSS,
	getMenuItemHoverCSS,
	getMenuitemCSS,
	getMenuItemLinkCSS,
	getMenuItemLinkHoverCSS,
	getMenuItemDropdownIconCSS,
	getMenuItemDropdownIconHoverCSS,
	getHamburgerWrapperCSS,
	getHamburgerCSS,
	getHamburgerItemCSS,
	getHamburgerHoverCSS,
	getSubMenuCSS,
	subMenuCSS,
	getMegaMenuCSS,
	getSubMenuHoverCSS,
	getSubMenuResponsiveCSS,
	getSubMenuResponsiveHoverCSS,
	getSubMenuResponsiveTextCSS,
	getSubMenuStyleTextHoverCSS,
	getMenuActiveClassCSS,
	getMenuActiveLinkCSS,
	getMenuActiveIconCSS,
	getMenuResponsiveBackgroundOnlyCSS,
	getMenuTabletHamburgerCSS,
} from './styling';
export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;
	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
		if ( ! attributes?.blockVersion ) {
			setAttributes( { blockVersion: 2 } );
		}
	}, [ block_id, clientId ] );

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
			'{{WRAPPER}} .ablocks-menu',
			getMenuCSS( attributes ),
			getMenuCSS( attributes, 'Tablet' ),
			getMenuCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMenuCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu > .ablocks-menu-item',
			getMenuitemCSS( attributes ),
			getMenuitemCSS( attributes, 'Tablet' ),
			getMenuitemCSS( attributes, 'Mobile' ),
			getMenuTabletHamburgerCSS(
				attributes,
				getMenuResponsiveBackgroundOnlyCSS( attributes )
			),
			customStyles( ( device ) => getMenuitemCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu > .ablocks-menu-item .ablocks-menu-item__link',
			getMenuitemCSS( attributes ),
			getMenuitemCSS( attributes, 'Tablet' ),
			getMenuitemCSS( attributes, 'Mobile' ),
			getMenuTabletHamburgerCSS(
				attributes,
				getMenuResponsiveBackgroundOnlyCSS( attributes )
			),
			customStyles( ( device ) => getMenuitemCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu > .ablocks-menu-item:hover',
			getMenuItemHoverCSS( attributes ),
			getMenuItemHoverCSS( attributes, 'Tablet' ),
			getMenuItemHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMenuItemHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu > .ablocks-menu-item .ablocks-menu-item__link:hover',
			getMenuItemHoverCSS( attributes ),
			getMenuItemHoverCSS( attributes, 'Tablet' ),
			getMenuItemHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMenuItemHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--menu-child-sub',
			getSubMenuCSS( attributes ),
			getSubMenuCSS( attributes, 'Tablet' ),
			getSubMenuCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSubMenuCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--menu-child-sub:hover',
			getSubMenuHoverCSS( attributes ),
			getSubMenuHoverCSS( attributes, 'Tablet' ),
			getSubMenuHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSubMenuHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--menu-child-sub .ablocks-block--menu-item',
			getSubMenuResponsiveCSS( attributes ),
			getSubMenuResponsiveCSS( attributes, 'Tablet' ),
			getSubMenuResponsiveCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSubMenuResponsiveCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--menu-child-sub .ablocks-block--menu-item:hover',
			getSubMenuResponsiveHoverCSS( attributes )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--menu-child-sub .ablocks-block--menu-item .ablocks-menu-item__link',
			getSubMenuResponsiveTextCSS( attributes ),
			getSubMenuResponsiveTextCSS( attributes, 'Tablet' ),
			getSubMenuResponsiveTextCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSubMenuResponsiveTextCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--menu-child-sub .ablocks-menu-item:hover .ablocks-menu-item__link',
			getSubMenuStyleTextHoverCSS( attributes )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-main-menu  > .ablocks-menu-item > .ablocks-menu-item__link',
			getMenuItemLinkCSS( attributes ),
			getMenuItemLinkCSS( attributes, 'Tablet' ),
			getMenuItemLinkCSS( attributes, 'Mobile' ),
			getMenuTabletHamburgerCSS(
				attributes,
				getMenuItemLinkCSS( attributes, 'Mobile' )
			),
			customStyles( ( device ) => getMenuItemLinkCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu  > .ablocks-menu-item:hover > .ablocks-menu-item__link',
			getMenuItemLinkHoverCSS( attributes )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}}  .ablocks-main-menu  > .ablocks-menu-item > .ablocks-menu-item__dropdown-icon svg',
			getMenuItemDropdownIconCSS( attributes ),
			getMenuItemDropdownIconCSS( attributes, 'Tablet' ),
			getMenuItemDropdownIconCSS( attributes, 'Mobile' ),
			getMenuTabletHamburgerCSS(
				attributes,
				getMenuItemDropdownIconCSS( attributes, 'Mobile' )
			),
			customStyles( ( device ) => getMenuItemDropdownIconCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu  > .ablocks-menu-item:hover > .ablocks-menu-item__dropdown-icon svg',
			getMenuItemDropdownIconHoverCSS( attributes )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-menu-item > .ablocks-menu-child-sub',
			subMenuCSS()
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-menu-child-mega',
			getMegaMenuCSS( attributes ),
			getMegaMenuCSS( attributes, 'Tablet' )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-menu__trigger-wrapper',
			getHamburgerWrapperCSS( attributes )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-menu__trigger-wrapper .ablocks-menu__trigger ',
			getHamburgerCSS( attributes ),
			getHamburgerCSS( attributes, 'Tablet' ),
			getHamburgerCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getHamburgerCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-menu__trigger-wrapper .ablocks-menu__trigger:hover ',
			getHamburgerHoverCSS( attributes ),
			getHamburgerHoverCSS( attributes, 'Tablet' ),
			getHamburgerHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getHamburgerHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-menu__trigger-wrapper .ablocks-menu__trigger .ablocks-menu__trigger-item ',
			getHamburgerItemCSS( attributes )
		);
		//menu active class style
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu .ablocks-menu-item.ablocks-block--menu-item-active',
			getMenuActiveClassCSS( attributes ),
			getMenuActiveClassCSS( attributes, 'Tablet' ),
			getMenuActiveClassCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMenuActiveClassCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu .ablocks-menu-item.ablocks-block--menu-item-active > .ablocks-menu-item__link',
			getMenuActiveLinkCSS( attributes ),
			getMenuActiveLinkCSS( attributes, 'Tablet' ),
			getMenuActiveLinkCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMenuActiveLinkCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-main-menu .ablocks-menu-item.ablocks-block--menu-item-active > .ablocks-menu-item__dropdown-icon svg',
			getMenuActiveIconCSS( attributes ),
			getMenuActiveIconCSS( attributes, 'Tablet' ),
			getMenuActiveIconCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getMenuActiveIconCSS( attributes, device ) )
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
