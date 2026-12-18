import React from 'react';
import SaveContainer from '@Components/block-container/save2';
import { useInnerBlocksProps } from '@wordpress/block-editor';
import metadata from './block.json';
const propTypes = {};
export default function Save( props ) {
	const { attributes } = props;
	const {
		block_id,
		sideBarMenuDevice,
		subMenuTrigger,
		mobileMenuPosition,
		enableTabletHamburger,
	} = attributes;
	const { innerBlocksProps, children } = useInnerBlocksProps.save();
	return (
		<React.Fragment>
			<SaveContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
				blockProps={ {
					'data-menu-device': sideBarMenuDevice,
					// Only emit the attribute in click mode so hover menus (and
					// menus saved before this feature) produce identical markup
					// and don't trigger a block-validation error.
					...( subMenuTrigger === 'click'
						? { 'data-submenu-trigger': 'click' }
						: {} ),
					// Only emit when non-default so menus saved before this
					// feature keep validating without a resave.
					...( mobileMenuPosition === 'overlay-header'
						? { 'data-mobile-menu-position': 'overlay-header' }
						: {} ),
					// Only emit when on, so menus saved before this feature
					// keep validating without a resave.
					...( enableTabletHamburger
						? { 'data-tablet-hamburger': 'true' }
						: {} ),
				} }
			>
				<div className="ablocks-menu__trigger-wrapper">
					<div
						className={ ` ablocks-menu__trigger ablocks-menu-${ sideBarMenuDevice }__trigger` }
					>
						<input
							type="checkbox"
							className="ablocks-menu__trigger-toggle"
						/>
						<span className="ablocks-menu__trigger-item"></span>
						<span className="ablocks-menu__trigger-item"></span>
						<span className="ablocks-menu__trigger-item"></span>
					</div>
				</div>
				<nav
					className={ ` ablocks-block-${ block_id } ablocks-menu ablocks-menu-${ sideBarMenuDevice }` }
					{ ...( enableTabletHamburger
						? { 'data-tablet-hamburger': 'true' }
						: {} ) }
				>
					<ul className="ablocks-main-menu" { ...innerBlocksProps }>
						{ children }
					</ul>
				</nav>
			</SaveContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
