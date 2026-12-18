import React, { useState, useEffect } from 'react';
import SaveContainer from '@Components/block-container/save2';
import metadata from './block.json';
import SaveContent, { SaveCircleContent } from './SaveContent';
import { getAnchorKeyValueAttributes } from '@Controls/link-control/helper';

const propTypes = {};

export default function Save( { attributes } ) {
	const {
		block_id,
		alignment,
		itemLists,
		enableSegments,
		itemTitle,
		itemText,
		listIconsClasses,
		listIcons,
		divider,
		dividerPatternUrl,
		dividerWeight,
		dividerWidth,
		borderColor,
		circleSize,
		itemButtonSize,
		innerCircleSize,
		iconSize,
		selectedItemNumber,
		itemTrigger,
		animationSpeed,
		animation,
		itemPosition,
		circleBorder,
		circlePadding,
		circleBoxShadow,
	} = attributes;

	const filterData = itemLists.map(
		( {
			title,
			titleColor,
			dividerColor,
			description,
			descriptionColor,
			backgroundImage,
			selectedImageSize,
			itemButtonTransition,
		} ) => ( {
			title,
			titleColor,
			dividerColor,
			description,
			descriptionColor,
			backgroundImage,
			selectedImageSize,
			itemButtonTransition,
		} )
	);
	const getLinkAttrs = ( linkData ) => {
		const { linkTarget, href = '', noFollow, keyValue } = linkData || {};
		let attrs = {};

		if ( href ) attrs.href = href;
		if ( linkTarget ) attrs.target = '_blank';

		attrs.rel = noFollow
			? linkTarget
				? 'nofollow noreferrer noopener'
				: 'nofollow'
			: 'noopener';

		if ( keyValue ) {
			attrs = { ...attrs, ...getAnchorKeyValueAttributes( keyValue ) };
		}
		return attrs;
	};
	// Shared interaction props logic
	const getInteractionProps = ( index ) =>
		itemTrigger === 'mouseenter'
			? { onMouseEnter: () => setActiveSegment( index ) } // Note: Check if setActiveSegment exists in Save context
			: { onClick: () => setActiveSegment( index ) };
	return (
		<React.Fragment>
			<SaveContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
				blockProps={ {
					'data-layout': filterData
						? JSON.stringify( filterData )
						: '',
					'data-enable-segments': enableSegments,
					'data-enable-animation': animation,
					'data-block-id': block_id,
					'data-circle-size': circleSize.value ?? 450,
					'data-inner-circle': innerCircleSize.value ?? '',
					'data-item-trigger': itemTrigger ?? '',
					'data-animation-speed': animationSpeed,
					'data-itemPosition': `${itemPosition?.value ?? '50'},${itemPosition?.valueTablet ?? '30'},${itemPosition?.valueMobile ?? '20' }`,
					'data-icon-size': iconSize
						? JSON.stringify( iconSize )
						: '',
					'data-item-position': itemPosition ?? '',
				} }
			>
				<div className="ablocks-interactive-circle-wrapper">
					<div className="ablocks-interactive-circle">
						{ enableSegments == false && (
							<div className="ablocks-interactive-circle-content">
								<SaveCircleContent
									activeSegment={ selectedItemNumber }
									attributes={ attributes }
								/>
							</div>
						) }
						<div
							className={
								enableSegments == true
									? 'ablocks-interactive-segments'
									: 'ablocks-interactive-items'
							}
						>
							{ enableSegments && (
								<>
									<div className="ablocks-interactive-segments-inner">
										{ itemLists?.map( ( list, index ) => {
											return (
												<a
													{ ...getLinkAttrs(
														list.link
													) }
												>
													<div
														key={ list.id }
														className="ablocks-interactive-segment"
														style={ {
															backgroundColor:
																list.buttonBgColor,
														} }
														{ ...getInteractionProps(
															index
														) }
													>
														<div
															style={ {
																transform: `rotate(${ list.itemButtonTransition }deg)`,
															} }
															className="ablocks-interactive-segment-content ablocks-interactive-item-content"
														>
															<SaveContent
																key={ index }
																index={ index }
																attributes={
																	attributes
																}
																list={ list }
															/>
														</div>
													</div>{ ' ' }
												</a>
											);
										} ) }
									</div>
									<div
										className="ablocks-interactive-circle-inner"
									>
										<SaveCircleContent
											activeSegment={ selectedItemNumber }
											attributes={ attributes }
										/>
									</div>{ ' ' }
								</>
							) }
							{ ! enableSegments &&
								itemLists?.map( ( list, index ) => {
									return (
										<div
											key={ list.id }
											className="ablocks-interactive-item"
											data-title={ list.title }
											data-index={ index }
											data-text={ list.description }
											{ ...getInteractionProps( index ) }
										>
											<a { ...getLinkAttrs( list.link ) }>
												<div className="ablocks-interactive-item-inner ablocks-interactive-item-content"
												style={ {
															backgroundColor:
																list.buttonBgColor,
														} }
												>
													<SaveContent
														key={ index }
														index={ index }
														attributes={
															attributes
														}
														list={ list }
													/>
												</div>{ ' ' }
											</a>
										</div>
									);
								} ) }
						</div>
					</div>
				</div>
			</SaveContainer>
		</React.Fragment>
	);
}

Save.propTypes = propTypes;
