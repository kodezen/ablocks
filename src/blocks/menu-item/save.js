import React from 'react';
import SaveChildContainer from '@Components/block-container/childSave';
import { useInnerBlocksProps } from '@wordpress/block-editor';
import classNames from 'classnames';
import metadata from './block.json';
import { getAnchorKeyValueAttributes } from '@Controls/link-control/helper';
import { dropDownIcon } from './helper';
import RenderIcon from '@Controls/icon-upload/render-icon';
const propTypes = {};

export default function Save( props ) {
	const { attributes } = props;
	const {
		block_id,
		label,
		link: { href, linkTarget, noFollow, keyValue },
		hasMegaMenu,
		isSubMenu,
		hasLink,
		showIcon,
		iconPosition,
	} = attributes;
	const { innerBlocksProps, children } = useInnerBlocksProps.save( {} );
	// Decorative: the label stays the link's accessible name.
	const icon = (
		<RenderIcon
			attributes={ attributes }
			wrapperProps={ { 'aria-hidden': 'true' } }
		/>
	);
	let anchorTagAttributes = {};

	// The link settings stay stored in the attributes when "Enable Link" is
	// switched off (so the URL is kept if it is switched back on), so they must
	// only reach the markup while the link is enabled. Without an href the
	// anchor does not navigate.
	if ( ! hasLink ) {
		anchorTagAttributes.rel = 'nofollow noreferrer noopener';
	} else {
		if ( href ) {
			anchorTagAttributes.href = href;
		}

		if ( linkTarget ) {
			anchorTagAttributes.target = '_blank';
		}
		if ( noFollow ) {
			anchorTagAttributes.rel = linkTarget
				? 'nofollow noreferrer noopener'
				: 'nofollow';
		} else {
			anchorTagAttributes.rel = 'nofollow noreferrer noopener';
		}
		if ( keyValue ) {
			anchorTagAttributes = {
				...anchorTagAttributes,
				...getAnchorKeyValueAttributes( keyValue ),
			};
		}
	}

	return (
		<React.Fragment>
			<SaveChildContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
				tagName="li"
				{ ...innerBlocksProps }
				className={ classNames( 'ablocks-menu-item', {
					'ablocks-has-mega-menu': hasMegaMenu,
					'ablocks-has-sub-menu': ! hasMegaMenu && isSubMenu,
				} ) }
			>
				<a
					{ ...anchorTagAttributes }
					className={ classNames( 'ablocks-menu-item__link', {
						'ablocks-menu-item__link--has-icon': showIcon,
					} ) }
				>
					{ showIcon && iconPosition !== 'right' && icon }
					{ label }
					{ showIcon && iconPosition === 'right' && icon }
				</a>
				{ isSubMenu && (
					<div className="ablocks-menu-item__dropdown-icon">
						{ dropDownIcon }
					</div>
				) }
				{ children }
			</SaveChildContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
