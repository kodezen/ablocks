import React, { useEffect, useState } from 'react';
import metadata from './block.json';
import { CircleContent } from './Content';
import { BlockControls } from '@wordpress/block-editor';
import ABlocksToolbarAlignment from '@Toolbar/alignment';
import { getAnchorKeyValueAttributes } from '@Controls/link-control/helper';
import getDeviceType from '@Utils/get-device-type';

import {
	regularIcons,
	brandsIcons,
	solidIcons,
} from '@Controls/icon-upload/icons-svg-data';
import RenderContainer from '@Components/block-container/render2';
import { list } from '@wordpress/icons';
import attributes from './../../global/AdvancedSettings/attributes';
import SaveContent from './SaveContent';
const propTypes = {};

export default function Render( props ) {
	const { attributes, setAttributes } = props;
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
		itemPosition,
		animation,
		circleBorder,
		circlePadding,
		circleBoxShadow,
	} = attributes;
	const [ isHovered, setIsHovered ] = useState( false );
	const [ activeSegment, setActiveSegment ] = useState( selectedItemNumber );

	useEffect( () => {
		setActiveSegment( selectedItemNumber );
	}, [ selectedItemNumber ] );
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

	const total = itemLists.length;
	const deviceType = getDeviceType();
	let itemPositionRes = itemPosition?.value ? itemPosition?.value : 50;
	if ( ( deviceType === 'Tablet' ) ) {
		itemPositionRes = itemPosition?.valueTablet ? itemPosition?.valueTablet : 30;
	} else if ( ( deviceType === 'Mobile' ) ) {
		itemPositionRes = itemPosition?.valueMobile ? itemPosition?.valueMobile : 20 ;
	}
	const radius =
		Math.min( circleSize?.value ?? 450, circleSize?.value ?? 450 ) *
		Number( ( itemPositionRes / 100 ).toFixed( 2 ) );

	return (
		<React.Fragment>
			<BlockControls>
				<ABlocksToolbarAlignment
					attributeValue={ alignment }
					setAttributes={ setAttributes }
				/>
			</BlockControls>
			<RenderContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				<div className="ablocks-interactive-circle-wrapper">
					<div className="ablocks-interactive-circle">
						{ enableSegments == false && (
							<div className="ablocks-interactive-circle-content">
								<CircleContent
									activeSegment={ activeSegment }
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
							onMouseEnter={ () => setIsHovered( true ) }
							onMouseLeave={ () => setIsHovered( false ) }
							style={
								! enableSegments && animation
									? {
											animation: `ring-rotate ${ animationSpeed }s linear infinite`,
											animationPlayState: isHovered
												? 'paused'
												: 'running',
									  }
									: {}
							}
						>
							{ enableSegments && (
								<>
									<div
										className="ablocks-interactive-segments-inner"
										style={ {
											mask: `radial-gradient(circle, transparent ${
												innerCircleSize / 2
											}px, black ${
												innerCircleSize / 2 + 1
											}px)`,
										} }
									>
										{ itemLists?.map( ( list, index ) => {
											const count = itemLists.length;
											const gap = 2;
											const anglePerSlice = 360 / count;
											const skewY =
												( 90 -
													( anglePerSlice - gap ) ) *
												-1;
											const rotationAngle =
												index * anglePerSlice + gap / 2;
											const customRotationAngle =
												list.itemButtonTransition || 0;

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
															transform: `rotate(${ rotationAngle }deg) skewY(${ skewY }deg)`,
														} }
														{ ...getInteractionProps(
															index
														) }
													>
														<div
															style={ {
																transform: `rotate(${
																	customRotationAngle ==
																	0
																		? -rotationAngle
																		: customRotationAngle
																}deg)`,
															} }
															className="ablocks-interactive-segment-content ablocks-interactive-item-content"
														>
															<SaveContent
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
										<CircleContent
											activeSegment={ activeSegment }
											attributes={ attributes }
										/>
									</div>{ ' ' }
								</>
							) }
							{ ! enableSegments &&
								itemLists?.map( ( list, index ) => {
									const angleDeg =
										( 360 / total ) * index - 90;
									const angleRad =
										( angleDeg * Math.PI ) / 180;
									const x = Math.cos( angleRad ) * radius;
									const y = Math.sin( angleRad ) * radius;

									return (
										<div
											key={ list.id }
											className="ablocks-interactive-item"
											data-title={ list.title }
											data-index={ index }
											data-text={ list.description }
											addEv
											{ ...getInteractionProps( index ) }
											style={ {
												left: `calc(50% + ${ x }px)`,
												top: `calc(50% + ${ y }px`,
											} }
										>
											<a { ...getLinkAttrs( list.link ) }>
												<div
													style={ {
														...( ! enableSegments &&
														animation
															? {
																	animation: `inner-counter-rotate ${ animationSpeed }s linear infinite`,
																	animationPlayState:
																		isHovered
																			? 'paused'
																			: 'running',
															  }
															: {} ),
														backgroundColor:
															list?.buttonBgColor,
													} }
													className="ablocks-interactive-item-inner ablocks-interactive-item-content"
												>
													<SaveContent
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
			</RenderContainer>
		</React.Fragment>
	);
}

Render.propTypes = propTypes;
