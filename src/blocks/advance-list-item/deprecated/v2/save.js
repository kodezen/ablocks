import React from 'react';
import SaveContainer from '@Components/block-container/save';
import { RichText } from '@wordpress/block-editor';
import RenderIcon from '@Controls/icon-upload/render-icon';
import classNames from 'classnames';
import metadata from '../../block.json';
import { getAnchorKeyValueAttributes } from '@Controls/link-control/helper';
import { stripLeadingWrapperClone } from './helper';

const propTypes = {};

const DividerComp = ( { allowDivider, dividerType } ) => {
	if ( allowDivider ) {
		if ( dividerType === 'mask-style' ) {
			return (
				<div className=" ablocks-divider ablocks-advance-list-item-divider__pattern-mask "></div>
			);
		}
		return (
			<div className=" ablocks-divider ablocks-advance-list-item-divider__pattern-css "></div>
		);
	}
};

export default function Save( props ) {
	const { attributes } = props;
	const {
		block_id,
		emoji,
		advanceListItemText,
		markerType,
		shapeType,
		allowDivider,
		isLastChild,
		advanceListItemTextTag,
		dropCaps,
		advanceListItemTextSize,
		dividerType,
		link = {},
	} = attributes;

	const { href = '', linkTarget, noFollow, keyValue } = link;
	let anchorTagAttributes = { className: 'ablocks-advance-list-item-link' };
	if ( href ) anchorTagAttributes.href = href;
	if ( linkTarget ) anchorTagAttributes.target = '_blank';
	if ( noFollow ) anchorTagAttributes.rel = linkTarget ? 'nofollow noreferrer noopener' : 'nofollow';
	else anchorTagAttributes.rel = 'noopener';
	if ( keyValue ) anchorTagAttributes = { ...anchorTagAttributes, ...getAnchorKeyValueAttributes( keyValue ) };

	const renderContent = () => {
		if ( markerType === 'Icon' ) {
			return <RenderIcon attributes={ attributes } />;
		} else if ( markerType === 'Emoji' ) {
			return (
				<RichText.Content
					tagName={ 'span' }
					value={ emoji }
					className={ 'emoji advance-list-item-marker' }
				/>
			);
		} else if ( markerType === 'none' ) {
		} else {
			return (
				<span
					className={ `advance-list-item-${ shapeType } advance-list-item-marker` }
				></span>
			);
		}
	};

	return (
		<React.Fragment>
			<SaveContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				<a { ...anchorTagAttributes }>
				{ renderContent() }
				<RichText.Content
					tagName={ advanceListItemTextTag }
					value={ stripLeadingWrapperClone( advanceListItemText ) }
					className={ classNames(
						'ablocks-advance-list-item-text',
						`ablocks-advance-list-item-text-${ advanceListItemTextSize }`,
						{
							'ablocks-advance-list-item-text-drop-caps':
								dropCaps,
						}
					) }
				/>
				</a>
				{ ! isLastChild && (
					<DividerComp
						allowDivider={ allowDivider }
						dividerType={ dividerType }
					/>
				) }
			</SaveContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
