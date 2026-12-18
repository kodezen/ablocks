import { useState, useEffect, useRef } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import Button from '@Components/Button';
import ABlocksTextControl from '@Controls/text';
import ABlocksRangeControl from '@Controls/range';
import ABlocksSelectControl from '@Controls/select';
import ABlocksDimensions from '@Controls/dimensions';
import ABlocksTypography from '@Controls/typography';
import ABlocksPanelBody from '@Components/panel-body';
import ABlockLinkControl from '@Controls/link-control';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksTextareaControl from '@Controls/textarea';
import ABlocksIconUploader from '@Controls/icon-upload';
import MediaUploadField from '@Components/media-upload';
import ABlocksAlignmentControl from '@Controls/alignment';
import ABlocksNumberControl from '@Controls/number';
import ControlLabel from '@Components/control-label';
import { InspectorControls } from '@wordpress/block-editor';
import ContentStyleTabs from '@Components/content-style-tabs';
import ABlocksColorControl from '@Controls/color';
import ABlocksBoxShadowControl from '@Controls/box-shadow';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import ABlocksButtonGroupControl from '@Components/button-group';
import Separator from '@Components/separator';
import ABlocksBorderControl from '@Controls/border';
import ABlocksToggleControl from '@Controls/toggleButton';

import {
	iconSize as iconSizeDefaultAttributeValue,
	circleSize as circleSizeDefaultAttributeValue,
	innerCircleSize as innerCircleDefaultAttributeValue,
	itemButtonSize as itemButtonDefaultAttributeValue,
	itemPosition as itemPositionDefaultAttributeValue,
	dividerWidth as widthDefaultValueAttribute,
	itemSpacing as itemSpacingDefaultValueAttribute,
	imgRadius as imgRadiusDefaultValueAttribute,
	imgWidth as imgWidthDefaultValueAttribute,
	imgHeight as imgHeightDefaultValueAttribute,
	dividerWeight as weightDefaultValueAttribute,
} from './attributes';
import {
	regularIcons,
	brandsIcons,
	solidIcons,
} from '@Controls/icon-upload/icons-svg-data';
import { iconTypeOption, iconShapeOption, dividerOptions } from './helper';
import './styles.scss';

const propTypes = {};
export default function Settings( props ) {
	const { attributes, setAttributes } = props;
	const {
		itemLists,
		enableSegments,
		itemTitle,
		itemText,
		showTextInButton,
		showIconInButton,
		selectedItemNumber,
		animation,
		itemTrigger,
		animationSpeed,
		layoutShowTitle,
		layoutShowText,
		layoutShowImage,
		layoutImagePosition,
		iconSize,
		iconColor,
		padding, 
		segMargin, 
		iconType,
		iconShape,
		itemButtonSize,
		innerCircleSize,
		circleSize,
		iconBackgroundColor,
		listIcons,
		listIconsClasses,
		divider,
		dividerPatternUrl,
		dividerWeight,
		dividerWidth,
		borderColor,
		selectedImageSize,
		circleBorder,
		alignment,
		circlePadding,
		circleBoxShadow,
		itemTypography,
		itemPosition,
		itemButtonColor,
		itemColor,
		layoutPadding,
		layoutColor,
		layoutBorder,
		layoutBoxShadow,
		titleColor,
		titleTypography,
		textColor,
		textTypography,
		itemSpacing,
		imgWidth,
		imgHeight,
		imgRadius,
		layoutImageType,
		defaultImg,
	} = attributes;
	const isAddingRef = useRef( false );
	const isIconType = iconType === 'stack' || iconType === 'framed';
	const openListSettingHandler = ( id ) => {
		const updatedLists = itemLists.map( ( list ) => ( {
			...list,
			isOpen: list.id === id ? ! list.isOpen : false,
		} ) );
		setAttributes( { itemLists: updatedLists } );
	};
	const changeListHandler = ( id, controlValue, attributeObjectKey ) => {
		const updatedLists = itemLists.map( ( item ) => {
			if ( item.id === id ) {
				return {
					...item,
					[ attributeObjectKey ]: controlValue,
				};
			}
			return item;
		} );
		setAttributes( { itemLists: updatedLists } );
	};

	const deleteAnItemFromList = ( event, id ) => {
		event.stopPropagation();
		const deletedIndex = itemLists.findIndex( ( list ) => list.id === id );
		if ( deletedIndex === -1 ) {
			return;
		}

		const updatedLists = itemLists.filter(
			( _, index ) => index !== deletedIndex
		);
		const updatedListIconsClasses = listIconsClasses.filter(
			( _, index ) => index !== deletedIndex
		);
		const updatedListIcons = ( listIcons || [] ).filter(
			( _, index ) => index !== deletedIndex
		);

		setAttributes( {
			itemLists: updatedLists,
			listIconsClasses: updatedListIconsClasses,
			listIcons: updatedListIcons,
		} );
	};

	const duplicateAnItemFromList = ( event, id ) => {
		event.stopPropagation();

		const targetedListItemIndex = itemLists.findIndex(
			( item ) => item?.id === id
		);

		const targetedItem = itemLists[ targetedListItemIndex ];
		const newListSorted = [ ...itemLists ].sort( ( a, b ) => a.id - b.id );
		const biggestId = newListSorted[ newListSorted.length - 1 ]?.id ?? 0;
		const duplicatedItem = {
			id: biggestId + 1,
			iconTitle: targetedItem?.iconTitle,
			[ `link` ]: targetedItem.link,
			[ `iconTitleColor` ]: targetedItem.iconTitleColor,
			[ `iconColor` ]: targetedItem.iconColor,
			[ `buttonBgColor` ]: targetedItem.buttonBgColor,
			title: targetedItem?.title,
			[ `titleColor` ]: targetedItem.titleColor,
			dividerType: targetedItem.dividerType,
			[ `dividerColor` ]: targetedItem.dividerColor,
			description: targetedItem?.description,
			[ `descriptionColor` ]: targetedItem.descriptionColor,
			backgroundImage: targetedItem.backgroundImage,
			selectedImageSize: targetedItem.selectedImageSize,
			itemButtonTransition: targetedItem.itemButtonTransition,

			isOpen: false,
		};
		const updatedLists = [ ...itemLists, duplicatedItem ];
		const updatedListIconsClasses = [
			...listIconsClasses,
			listIconsClasses[ targetedListItemIndex ] || '',
		];
		const updatedListIcons = [
			...( listIcons || [] ),
			( listIcons || [] )[ targetedListItemIndex ] || { path: '', viewBox: '' },
		];

		setAttributes( {
			itemLists: updatedLists,
			listIconsClasses: updatedListIconsClasses,
			listIcons: updatedListIcons,
		} );
	};

	const addNewListItem = () => {
		const uniqueIdCounter = itemLists.length
			? Math.max( ...itemLists.map( ( l ) => l.id ) ) + 1
			: 0;
		const newItem = {
			id: uniqueIdCounter,

			iconTitle: sprintf( __( 'Title %d', 'ablocks' ), uniqueIdCounter ),

			link: {
				linkDestination: '',
				href: '',
				lightbox: '',
				linkTarget: '',
				rel: '',
				noFollow: '',
				keyValue: '',
				linkClass: '',
			},

			iconTitleColor: '',
			iconColor: '',
			buttonBgColor: '',

			title: sprintf( __( 'Info Title %d', 'ablocks' ), uniqueIdCounter ),

			titleColor: '',
			dividerColor: '',

			description: sprintf(
				__( 'Info Description %d', 'ablocks' ),
				uniqueIdCounter
			),

			descriptionColor: '',
			backgroundImage: '',
			selectedImageSize: '',
			itemButtonTransition: '',

			isOpen: false,
		};

		const updatedList = itemLists.map( ( item ) => {
			if ( item.isOpen ) {
				return { ...item, isOpen: ! item.isOpen };
			}
			return item;
		} );
		setAttributes( {
			itemLists: [ ...updatedList, newItem ],
			listIconsClasses: [ ...listIconsClasses, '' ],
			listIcons: [ ...( listIcons || [] ), { path: '', viewBox: '' } ],
		} );
	};

	const reorder = ( list, startIndex, endIndex ) => {
		const result = Array.from( list );
		const [ removed ] = result.splice( startIndex, 1 );
		result.splice( endIndex, 0, removed );
		return result;
	};

	const onDragEnd = ( result ) => {
		if ( ! result.destination ) {
			return;
		}

		const reorderedLists = reorder(
			itemLists,
			result.source.index,
			result.destination.index
		);
		const reorderedListIconsClasses = reorder(
			listIconsClasses,
			result.source.index,
			result.destination.index
		);

		setAttributes( {
			itemLists: reorderedLists,
			listIconsClasses: reorderedListIconsClasses,
		} );

		const reorderedListIcons = reorder(
			listIcons,
			result.source.index,
			result.destination.index
		);
		setAttributes( {
			listIcons: reorderedListIcons,
		} );
	};

	const iconUploaderChangeHandler = ( className, id ) => {
		let iconsArray = [];
		const parsedIconType = className.substring( 2, 3 );

		switch ( parsedIconType ) {
			case 'r':
				iconsArray = regularIcons.icons;
				break;
			case 's':
				iconsArray = solidIcons.icons;
				break;
			case 'b':
				iconsArray = brandsIcons.icons;
				break;
		}

		const iconKey = className.substring( 7 );
		const iconData = iconsArray[ iconKey ];
		const iconSvgViewBox = `0 0 ${ iconData[ 0 ] } ${ iconData[ 1 ] }`;
		const iconSvgPath = iconData[ 4 ];

		const iconsList = [ ...( listIcons || [] ) ];
		const iconsClassNamesList = [ ...( listIconsClasses || [] ) ];

		const targetIndex = itemLists.findIndex( ( l ) => l.id === id );
		if ( targetIndex === -1 ) {
			return;
		} // safety

		const newIconsList = [
			...( iconsList.slice( 0, targetIndex ) || [] ),
			{
				path: iconSvgPath,
				viewBox: iconSvgViewBox,
			},
			...( iconsList.slice( targetIndex + 1 ) || [] ),
		];

		const newIconsClassNamesList = [
			...( iconsClassNamesList.slice( 0, targetIndex ) || [] ),
			className,
			...( iconsClassNamesList.slice( targetIndex + 1 ) || [] ),
		];

		setAttributes( {
			listIcons: newIconsList,
			listIconsClasses: newIconsClassNamesList,
		} );
	};

	const deleteHandler = ( index ) => {
		const iconsList = listIcons || [];
		const iconsClassNamesList = listIconsClasses || [];

		const newIconsList = [
			...( iconsList.slice( 0, index ) || [] ),
			{ path: '', viewBox: '' },
			...( iconsList.slice( index + 1 ) || [] ),
		];
		const newIconsClassNamesList = [
			...( iconsClassNamesList.slice( 0, index ) || [] ),
			'',
			...( iconsClassNamesList.slice( index + 1 ) || [] ),
		];
		setAttributes( {
			listIcons: newIconsList,
			listIconsClasses: newIconsClassNamesList,
		} );
	};

	const changeIndividualAttribute = ( list, attributeName, value ) => {
		const updatedLists = itemLists.map( ( item ) =>
			item.id === list.id ? { ...item, [ attributeName ]: value } : item
		);
		setAttributes( {
			itemLists: updatedLists,
		} );
	};

	useEffect( () => {
		if ( ! enableSegments ) return; // only run if segments enabled
		if ( itemLists.length >= 4 ) return; // stop at 4
		if ( isAddingRef.current ) return; // prevent multiple timers

		isAddingRef.current = true;

		const timer = setTimeout( () => {
			addNewListItem();
			isAddingRef.current = false;
		}, 200 ); // .2-second delay

		return () => clearTimeout( timer );
	}, [ enableSegments, itemLists.length ] );

	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
					docs_url={ 'https://ablocks.pro/docs/ablocks-list-block/' }
				>
					<ABlocksPanelBody
						title={ __( ' General', 'ablocks' ) }
						initialOpen={ true }
					>
						<ContentStyleTabs
							content={
								<>
							
									<ABlocksAlignmentControl
										label={ __(
											'Infographic Alignment',
											'ablocks'
										) }
										options={ [
											{
												label: 'flex-start',
												value: 'flex-start',
												icon: 'left',
											},
											{
												label: __( 'center', 'ablocks' ),
												value: 'center',
												icon: 'center',
											},
											{
												label: 'flex-end',
												value: 'flex-end',
												icon: 'right',
											},
										] }
										attributeName="alignment"
										attributeValue={ alignment }
										setAttributes={ setAttributes }
										isInline={ false }
									/>
									<ABlocksTextControl
										label={ __(
											'Default Item Title',
											'ablocks'
										) }
										attributeName="itemTitle"
										attributeValue={ itemTitle }
										setAttributes={ setAttributes }
										placeholder={ __(
											'Enter your item title',
											'ablocks'
										) }
										disableDynamicContent
									/>
									<ABlocksTextControl
										label={ __(
											'Default Item Text',
											'ablocks'
										) }
										attributeName="itemText"
										attributeValue={ itemText }
										setAttributes={ setAttributes }
										placeholder={ __(
											'Enter your item text',
											'ablocks'
										) }
										disableDynamicContent
									/>
									<ControlLabel
										label={ __(
											' Default Image',
											'ablocks'
										) }
										isResponsive={ false }
										isHeader={ true }
									/>
									<MediaUploadField
										allowedTypes={ [ 'image' ] }
										attributeValue={ attributes }
										attributeName="defaultImg"
										// deviceType={ deviceType }
										onSelectImageHandler={ ( mediaValue ) =>
											setAttributes( {
												defaultImg: mediaValue.url,
											} )
										}
										onRemoveImageHandler={ (
											onRemoveImage
										) => {
											setAttributes( { defaultImg: '' } );
										} }
										setAttributes={ setAttributes }
									/>

									<ABlocksSelectControl
										label={ __(
											'Default Item',
											'ablocks'
										) }
										options={ [
											{
												label: __( 'Default', 'ablocks' ),
												value: -1,
											},
											...( itemLists?.map( ( data ) => ( {
												label: data.iconTitle,
												value: data.id,
											} ) ) ?? [] ),
										] }
										attributeName="selectedItemNumber"
										attributeValue={ selectedItemNumber }
										setAttributes={ setAttributes }
										onChangeHandler={ ( controlValue ) =>
											setAttributes( {
												selectedItemNumber:
													controlValue,
											} )
										}
									/>

									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											' Show Icon In Button',
											'ablocks'
										) }
										attributeValue={ showIconInButton }
										setAttributes={ setAttributes }
										attributeName="showIconInButton"
									/>

									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											' Show text In Button',
											'ablocks'
										) }
										attributeValue={ showTextInButton }
										setAttributes={ setAttributes }
										attributeName="showTextInButton"
									/>
									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											' Enable Segments Type',
											'ablocks'
										) }
										attributeValue={ enableSegments }
										setAttributes={ setAttributes }
										attributeName="enableSegments"
									/>
									{ ! enableSegments && (
										<ABlocksToggleControl
											isResponsive={ false }
											label={ __(
												'Enable Animation',
												'ablocks'
											) }
											attributeValue={ animation }
											setAttributes={ setAttributes }
											attributeName="animation"
										/>
									) }
									{ animation && ! enableSegments && (
										<ABlocksNumberControl
											label={ __(
												'Animation Speed',
												'ablocks'
											) }
											attributeName="animationSpeed"
											attributeValue={ animationSpeed }
											min={ 0.1 }
											step={ 0.1 }
											placeHolder={ 20 }
											setAttributes={ setAttributes }
											disableDynamicContent
										/>
									) }
									<ABlocksSelectControl
										label={ __(
											'Item Trigger Type',
											'ablocks'
										) }
										options={ [
											{
												label: __( 'Hover', 'ablocks' ),
												value: 'mouseenter',
											},
											{
												label: __( 'Click', 'ablocks' ),
												value: 'click',
											},
										] }
										attributeName="itemTrigger"
										attributeValue={ itemTrigger }
										setAttributes={ setAttributes }
										onChangeHandler={ ( controlValue ) =>
											setAttributes( {
												itemTrigger: controlValue,
											} )
										}
									/>
								</>
							}
							style={
								<>
									<ABlocksRangeControl
										label={ __( 'Circle Size', 'ablocks' ) }
										min={ innerCircleSize.value }
										hasUnit={ false }
										isInline={ false }
										isResponsive={ true }
										attributeName="circleSize"
										attributeValue={ circleSize }
										setAttributes={ setAttributes }
										attributeObjectKey="value"
										attributeDefaultValue={
											circleSizeDefaultAttributeValue
										}
									/>
									<ControlLabel
										label={ __( 'Border', 'ablocks' ) }
										isResponsive={ false }
										isHeader={ true }
									/>
									<ABlocksBorderControl
										attributeName="circleBorder"
										attributeValue={ circleBorder }
										setAttributes={ setAttributes }
										hasBorderRadius={ false }
									/>
									<Separator />
									<ABlocksDimensions
										label={ __( 'Padding', 'ablocks' ) }
										isResponsive={ true }
										attributeName="circlePadding"
										attributeValue={ circlePadding }
										setAttributes={ setAttributes }
									/>
									<Separator />
									<ControlLabel
										label={ __( 'Box shadow', 'ablocks' ) }
										isHeader={ true }
										isResponsive={ false }
									/>
									<ABlocksBoxShadowControl
										label={ __( 'Box shadow', 'ablocks' ) }
										attributeName="circleBoxShadow"
										attributeValue={ circleBoxShadow }
										setAttributes={ setAttributes }
									/>

					                 <ABlocksRangeControl
										label={
                                            enableSegments
                                               ? __('Segment Inner Item Size', 'ablocks')
                                               : __('Item Button Size', 'ablocks')
                                        }
										min={ 1 }
										max={ circleSize?.value }
										hasUnit={ false }
										isInline={ false }
										isResponsive={ true }
										attributeName="itemButtonSize"
										attributeValue={ itemButtonSize }
										setAttributes={ setAttributes }
										attributeObjectKey="value"
										attributeDefaultValue={
											itemButtonDefaultAttributeValue
										}
									/>
								{!enableSegments &&	<ABlocksRangeControl
										label={ __(
											'item Position',
											'ablocks'
										) }
										min={ 1 }
										step={ 1 }
										max={ 100 }
										hasUnit={ false }
										isInline={ false }
										isResponsive={ true }
										attributeName="itemPosition"
										attributeValue={ itemPosition }
										setAttributes={ setAttributes }
										attributeObjectKey="value"
										attributeDefaultValue={
											itemPositionDefaultAttributeValue
										}
									/>  }
									<ABlocksTypography
										label={ __( 'Typography', 'ablocks' ) }
										attributeName="itemTypography"
										attributeValue={ itemTypography }
										setAttributes={ setAttributes }
										isResponsive={ true }
										attributes={ attributes }
									/>
									<ABlocksColorControl
										label={ __( 'Item Color', 'ablocks' ) }
										attributeName="itemColor"
										attributeValue={ itemColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksColorControl
										label={ __(
											'Item Button Color',
											'ablocks'
										) }
										attributeName="itemButtonColor"
										attributeValue={ itemButtonColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksRangeControl
										label={ __(
											'Inner Circle Size',
											'ablocks'
										) }
										min={ 1 }
										max={ circleSize?.value }
										hasUnit={ false }
										isInline={ false }
										isResponsive={ true }
										attributeName="innerCircleSize"
										attributeValue={ innerCircleSize }
										setAttributes={ setAttributes }
										attributeObjectKey="value"
										attributeDefaultValue={
											innerCircleDefaultAttributeValue
										}
									/>
								</>
							}
						></ContentStyleTabs>
					</ABlocksPanelBody>

					<ABlocksPanelBody
						title={ __( 'Layout', 'ablocks' ) }
						initialOpen={ true }
					>
						<ContentStyleTabs
							content={
								<>
									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											' Enable Title',
											'ablocks'
										) }
										attributeValue={ layoutShowTitle }
										setAttributes={ setAttributes }
										attributeName="layoutShowTitle"
									/>
									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											'Enable Divider',
											'ablocks'
										) }
										attributeValue={ divider }
										setAttributes={ setAttributes }
										attributeName="divider"
									/>
									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											' Enable Text',
											'ablocks'
										) }
										attributeValue={ layoutShowText }
										setAttributes={ setAttributes }
										attributeName="layoutShowText"
									/>
									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											' Enable Image',
											'ablocks'
										) }
										attributeValue={ layoutShowImage }
										setAttributes={ setAttributes }
										attributeName="layoutShowImage"
									/>
									<ABlocksSelectControl
										label={ __(
											' Image Position',
											'ablocks'
										) }
										options={ [
											{
												label: __( 'Bottom', 'ablocks' ),
												value: 'bottom',
											},
											{
												label: __( 'Top', 'ablocks' ),
												value: 'top',
											},
										] }
										attributeName="layoutImagePosition"
										attributeValue={ layoutImagePosition }
										setAttributes={ setAttributes }
										onChangeHandler={ ( controlValue ) =>
											setAttributes( {
												layoutImagePosition:
													controlValue,
											} )
										}
									/>
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={ __( 'BG Color', 'ablocks' ) }
										attributeName="layoutColor"
										attributeValue={ layoutColor }
										setAttributes={ setAttributes }
									/>
									<ControlLabel
										label={ __( 'Border', 'ablocks' ) }
										isResponsive={ false }
										isHeader={ true }
									/>
									<ABlocksBorderControl
										attributeName="layoutBorder"
										attributeValue={ layoutBorder }
										setAttributes={ setAttributes }
										hasBorderRadius={ false }
									/>
									<Separator />
									<ABlocksDimensions
										label={ __( 'Padding', 'ablocks' ) }
										isResponsive={ true }
										attributeName="layoutPadding"
										attributeValue={ layoutPadding }
										setAttributes={ setAttributes }
									/>
									<Separator />
									<ControlLabel
										label={ __( 'Box shadow', 'ablocks' ) }
										isHeader={ true }
										isResponsive={ false }
									/>
									<ABlocksBoxShadowControl
										label={ __( 'Box shadow', 'ablocks' ) }
										attributeName="layoutBoxShadow"
										attributeValue={ layoutBoxShadow }
										setAttributes={ setAttributes }
									/>
								</>
							}
						></ContentStyleTabs>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						title={ __( ' Infographic Setting', 'ablocks' ) }
						initialOpen={ true }
					>
						<ContentStyleTabs
							content={
								<>
									<DragDropContext onDragEnd={ onDragEnd }>
										<Droppable droppableId="droppable">
											{ ( provided ) => (
												<div
													ref={ provided.innerRef }
													{ ...provided.droppableProps }
												>
													{ itemLists?.map(
														( list, index ) => (
															<Draggable
																key={ list?.id }
																draggableId={ `${ list?.id }` }
																index={ index }
															>
																{ (
																	providedItem
																) => (
																	<div
																		ref={
																			providedItem.innerRef
																		}
																		{ ...providedItem.draggableProps }
																		{ ...providedItem.dragHandleProps }
																		className="ablocks-editor-list"
																	>
																		<div
																			className="ablocks-editor-list__wrapper"
																			onClick={ () =>
																				openListSettingHandler(
																					list?.id
																				)
																			}
																			role="presentation"
																			onKeyDown={ () => {} }
																			style={ {
																				borderBottom:
																					list?.isOpen &&
																					'1px solid #ddd',
																			} }
																		>
																			<div className="ablocks-editor-list__content-wrapper">
																				<span className="ablocks-editor-list__grab">
																					<span className="ablocks-icon ablocks-icon--move"></span>
																				</span>
																				<span className="ablocks-list-text">
																					{ list
																						?.iconTitle
																						.length >
																					20
																						? list?.iconTitle.slice(
																								0,
																								20
																						  ) +
																						  '...'
																						: list?.iconTitle }
																				</span>
																			</div>

																			<div className="ablocks-editor-list__options-wrapper">
																				<span
																					className="ablocks-icon ablocks-icon--delete"
																					onClick={ (
																						e
																					) => {
																						if (
																							enableSegments &&
																							itemLists.length <=
																								4
																						) {
																							alert(
																								'You cannot delete when segments are enabled. Minimum 4 items required.'
																							);
																							return;
																						}
																						deleteAnItemFromList(
																							e,
																							list?.id
																						);
																					} }
																					role="presentation"
																					onKeyDown={ () => {} }
																				></span>
																				<span
																					className="ablocks-icon ablocks-icon--copy"
																					onClick={ (
																						e
																					) =>
																						duplicateAnItemFromList(
																							e,
																							list?.id
																						)
																					}
																					role="presentation"
																					onKeyDown={ () => {} }
																				></span>
																			</div>
																		</div>
																		{ list?.isOpen && (
																			<div className="ablocks-editor-list__inner-content">
																				<ContentStyleTabs
																					content={
																						<>
																							<ABlocksTextControl
																								label={ __(
																									'Button Label',
																									'ablocks'
																								) }
																								attributeValue={
																									list?.iconTitle
																								}
																								setAttributes={
																									setAttributes
																								}
																								onChangeHandler={ (
																									controlValue
																								) =>
																									changeListHandler(
																										list?.id,
																										controlValue,
																										'iconTitle'
																									)
																								}
																								placeholder={ __(
																									'Enter your icon title',
																									'ablocks'
																								) }
																								disableDynamicContent
																							/>
																							<ABlocksIconUploader
																								label={ __(
																									'Button Icon',
																									'ablocks'
																								) }
																								attributes={
																									attributes
																								}
																								setAttributes={
																									setAttributes
																								}
																								onChangeHandler={ (
																									className
																								) =>
																									iconUploaderChangeHandler(
																										className,
																										list.id
																									)
																								}
																								deleteHandler={ () =>
																									deleteHandler(
																										index
																									)
																								}
																								getIconClass={ () =>
																									listIconsClasses?.[
																										index
																									]
																								}
																								legacySupport
																							/>

																							<ABlocksTextControl
																								label={ __(
																									'Title',
																									'ablocks'
																								) }
																								attributeValue={
																									list?.title
																								}
																								setAttributes={
																									setAttributes
																								}
																								onChangeHandler={ (
																									value
																								) =>
																									changeListHandler(
																										list?.id,
																										value,
																										'title'
																									)
																								}
																								placeholder={ __(
																									'Enter your title',
																									'ablocks'
																								) }
																								disableDynamicContent
																							/>
																							{ enableSegments && (
																								<ABlocksNumberControl
																									label={ __(
																										'item Button Transition',
																										'ablocks'
																									) }
																									attributeName="itemButtonTransition"
																									attributeValue={
																										list.itemButtonTransition
																									}
																									min={
																										0
																									}
																									max={
																										360
																									}
																									setAttributes={ (
																										value
																									) => {
																										const updated =
																											[
																												...attributes.itemLists,
																											];
																										const numberValue =
																											typeof value ===
																												'object' &&
																											value !==
																												null
																												? value.itemButtonTransition ??
																												  0
																												: value;
																										updated[
																											index
																										].itemButtonTransition =
																											numberValue;
																										setAttributes(
																											{
																												itemLists:
																													updated,
																											}
																										);
																									} }
																								/>
																							) }
																							<ABlocksTextareaControl
																								label={ __(
																									'Description',
																									'ablocks'
																								) }
																								attributeValue={
																									list?.description
																								}
																								setAttributes={
																									setAttributes
																								}
																								onChangeHandler={ (
																									value
																								) =>
																									changeListHandler(
																										list?.id,
																										value,
																										'description'
																									)
																								}
																								placeholder={ __(
																									'Enter your description',
																									'ablocks'
																								) }
																								disableDynamicContent
																							/>
																							<ControlLabel
																								label={ __(
																									'Image',
																									'ablocks'
																								) }
																								isResponsive={
																									false
																								}
																								isHeader={
																									true
																								}
																							/>
																							<MediaUploadField
																								allowedTypes={ [
																									'image',
																								] }
																								attributeValue={
																									list
																								} // pass full attributes object
																								attributeObjectKey="backgroundImage"
																								disableDynamicContent={
																									true
																								}
																								attributeName="backgroundImage"
																								onSelectImageHandler={ (
																									media
																								) => {
																									const updatedLists =
																										[
																											...attributes.itemLists,
																										];

																									updatedLists[
																										index
																									] =
																										{
																											...updatedLists[
																												index
																											],
																											backgroundImage:
																												media.url ||
																												'',
																										};

																									setAttributes(
																										{
																											itemLists:
																												updatedLists,
																										}
																									);
																								} }
																								onRemoveImageHandler={ () => {
																									const updatedLists =
																										[
																											...attributes.itemLists,
																										];
																									updatedLists[
																										index
																									] =
																										{
																											...updatedLists[
																												index
																											],
																											backgroundImage:
																												'',
																										};
																									setAttributes(
																										{
																											itemLists:
																												updatedLists,
																										}
																									);
																								} }
																								setAttributes={
																									setAttributes
																								}
																							/>

																							<ABlocksNumberControl
																								label={ __(
																									'Image Height',
																									'ablocks'
																								) }
																								attributeName="selectedImageSize"
																								min={
																									0
																								}
																								attributeValue={
																									list.selectedImageSize
																								}
																								setAttributes={ (
																									value
																								) => {
																									const updated =
																										[
																											...attributes.itemLists,
																										];
																									const numberValue =
																										typeof value ===
																											'object' &&
																										value !==
																											null
																											? value.selectedImageSize ??
																											  ''
																											: value;
																									updated[
																										index
																									].selectedImageSize =
																										numberValue ===
																										40
																											? ''
																											: numberValue;
																									setAttributes(
																										{
																											itemLists:
																												updated,
																										}
																									);
																								} }
																							/>

																							<ABlockLinkControl
																								label={ __(
																									'Link',
																									'ablocks'
																								) }
																								attributeName="link"
																								attributeValue={
																									list.link
																								}
																								setAttributes={
																									setAttributes
																								}
																								onChangeHandler={ (
																									key,
																									value
																								) =>
																									changeIndividualAttribute(
																										list,
																										'link',
																										{
																											...list.link,
																											[ key ]:
																												value,
																										}
																									)
																								}
																							/>
																						</>
																					}
																					style={
																						<>
																							<ABlocksColorControl
																								label={ __(
																									'Button label color',
																									'ablocks'
																								) }
																								attributeName={
																									'iconTitleColor'
																								}
																								attributeValue={
																									list.iconTitleColor
																								}
																								setAttributes={
																									setAttributes
																								}
																								resetHandler={ () =>
																									changeIndividualAttribute(
																										list,
																										'iconTitleColor'
																									)
																								}
																								onChangeHandler={ (
																									attributeName,
																									value
																								) => {
																									changeIndividualAttribute(
																										list,
																										attributeName,
																										value
																									);
																								} }
																							/>

																							<ABlocksColorControl
																								label={ __(
																									'Button Icon color',
																									'ablocks'
																								) }
																								attributeName={
																									'iconColor'
																								}
																								attributeValue={
																									list.iconColor
																								}
																								setAttributes={
																									setAttributes
																								}
																								resetHandler={ () =>
																									changeIndividualAttribute(
																										list,
																										'iconColor'
																									)
																								}
																								onChangeHandler={ (
																									attributeName,
																									value
																								) => {
																									changeIndividualAttribute(
																										list,
																										attributeName,
																										value
																									);
																								} }
																							/>
																							<ABlocksColorControl
																								label={ __(
																									'Button BG Color',
																									'ablocks'
																								) }
																								attributeName={
																									'buttonBgColor'
																								}
																								attributeValue={
																									list.buttonBgColor
																								}
																								setAttributes={
																									setAttributes
																								}
																								resetHandler={ () =>
																									changeIndividualAttribute(
																										list,
																										'buttonBgColor'
																									)
																								}
																								onChangeHandler={ (
																									attributeName,
																									value
																								) => {
																									changeIndividualAttribute(
																										list,
																										attributeName,
																										value
																									);
																								} }
																							/>
																							<ABlocksColorControl
																								label={ __(
																									'Title color',
																									'ablocks'
																								) }
																								attributeName={
																									'titleColor'
																								}
																								attributeValue={
																									list.titleColor
																								}
																								setAttributes={
																									setAttributes
																								}
																								resetHandler={ () =>
																									changeIndividualAttribute(
																										list,
																										'titleColor'
																									)
																								}
																								onChangeHandler={ (
																									attributeName,
																									value
																								) => {
																									changeIndividualAttribute(
																										list,
																										attributeName,
																										value
																									);
																								} }
																							/>

																							<ABlocksColorControl
																								label={ __(
																									'Divider color',
																									'ablocks'
																								) }
																								attributeName={
																									'dividerColor'
																								}
																								attributeValue={
																									list.dividerColor
																								}
																								setAttributes={
																									setAttributes
																								}
																								resetHandler={ () =>
																									changeIndividualAttribute(
																										list,
																										'dividerColor'
																									)
																								}
																								onChangeHandler={ (
																									attributeName,
																									value
																								) => {
																									changeIndividualAttribute(
																										list,
																										attributeName,
																										value
																									);
																								} }
																							/>
																							<ABlocksColorControl
																								label={ __(
																									'Description color',
																									'ablocks'
																								) }
																								attributeName={
																									'descriptionColor'
																								}
																								attributeValue={
																									list.descriptionColor
																								}
																								setAttributes={
																									setAttributes
																								}
																								resetHandler={ () =>
																									changeIndividualAttribute(
																										list,
																										'descriptionColor'
																									)
																								}
																								onChangeHandler={ (
																									attributeName,
																									value
																								) => {
																									changeIndividualAttribute(
																										list,
																										attributeName,
																										value
																									);
																								} }
																							/>
																						</>
																					}
																				/>
																			</div>
																		) }
																	</div>
																) }
															</Draggable>
														)
													) }
													{ provided.placeholder }
												</div>
											) }
										</Droppable>
									</DragDropContext>

									<Button
										label={ __( 'Add item', 'ablocks' ) }
										onClick={ addNewListItem }
										className="ablocks-add-list-item-button"
									></Button>
								</>
							}
							style={
								<>
									<ABlocksRangeControl
										label={ __(
											'Item Spacing',
											'ablocks'
										) }
										attributeName="itemSpacing"
										attributeObjectKey="value"
										attributeValue={ itemSpacing }
										setAttributes={ setAttributes }
										hasUnit={ true }
										step={ 1 }
										min={ 1 }
										max={ 100 }
										isInline={ false }
										autoSyncRange={ true }
										attributeDefaultValue={
											itemSpacingDefaultValueAttribute
										}
									/>{ ' ' }
									
				                 	{ enableSegments && <ABlocksDimensions
										label={ __( 'Item Adjustable Margin', 'ablocks' ) }
										isResponsive={ true }
										attributeName="segMargin"
										attributeValue={ segMargin }
										setAttributes={ setAttributes }
									/>	}
									<ABlocksColorControl
										label={ __( 'Title Color', 'ablocks' ) }
										attributeName="titleColor"
										attributeValue={ titleColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksTypography
										label={ __(
											'Title Typography',
											'ablocks'
										) }
										attributeName="titleTypography"
										attributeValue={ titleTypography }
										setAttributes={ setAttributes }
										isResponsive={ true }
										attributes={ attributes }
									/>
									{ divider && (
										<>
											<ABlocksSelectControl
												label={ __(
													'Divider Style',
													'ablocks'
												) }
												options={ dividerOptions }
												attributeName="dividerPatternUrl"
												attributeValue={
													dividerPatternUrl
												}
												onChangeHandler={ ( value ) => {
													const matchDivider =
														dividerOptions?.find(
															( dividers ) =>
																dividers.value ===
																value
														);
													setAttributes( {
														dividerPatternUrl:
															matchDivider.value,
														dividerType:
															matchDivider.type,
													} );
												} }
											/>
											<ABlocksRangeControl
												label={ __(
													'Divider Weight',
													'ablocks'
												) }
												attributeName="dividerWeight"
												attributeObjectKey="value"
												attributeValue={ dividerWeight }
												isResponsive={ true }
												setAttributes={ setAttributes }
												hasUnit={ true }
												step={ 1 }
												min={ 1 }
												max={ 100 }
												autoSyncRange={ true }
												isInline={ false }
												attributeDefaultValue={
													weightDefaultValueAttribute
												}
												unitOptions={ [
													{
														value: 'px',
														label: 'px',
													},
													{
														value: 'rem',
														label: 'rem',
													},
													{
														value: 'em',
														label: 'em',
													},
												] }
											/>
											<ABlocksRangeControl
												label={ __(
													'Divider Width',
													'ablocks'
												) }
												attributeName="dividerWidth"
												attributeObjectKey="value"
												attributeValue={ dividerWidth }
												setAttributes={ setAttributes }
												hasUnit={ true }
												step={ 1 }
												min={ 1 }
												max={ 100 }
												isInline={ false }
												autoSyncRange={ true }
												attributeDefaultValue={
													widthDefaultValueAttribute
												}
											/>

											<ABlocksColorControl
												label={ __(
													'Divider Color',
													'ablocks'
												) }
												attributeName="borderColor"
												attributeValue={ borderColor }
												setAttributes={ setAttributes }
											/>
										</>
									) }
									<ABlocksColorControl
										label={ __( 'Text Color', 'ablocks' ) }
										attributeName="textColor"
										attributeValue={ textColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksTypography
										label={ __(
											'Text Typography',
											'ablocks'
										) }
										attributeName="textTypography"
										attributeValue={ textTypography }
										setAttributes={ setAttributes }
										isResponsive={ true }
										attributes={ attributes }
									/>
									<ABlocksRangeControl
										label={ __(
											'Image Radius',
											'ablocks'
										) }
										attributeName="imgRadius"
										attributeObjectKey="value"
										attributeValue={ imgRadius }
										setAttributes={ setAttributes }
										hasUnit={ true }
										step={ 1 }
										min={ 1 }
										max={ 100 }
										isInline={ false }
										autoSyncRange={ true }
										attributeDefaultValue={
											imgRadiusDefaultValueAttribute
										}
									/>
									<ABlocksRangeControl
										label={ __( 'Image Width', 'ablocks' ) }
										attributeName="imgWidth"
										attributeObjectKey="value"
										attributeValue={ imgWidth }
										setAttributes={ setAttributes }
										hasUnit={ true }
										step={ 1 }
										min={ 1 }
										max={ 100 }
										isInline={ false }
										autoSyncRange={ true }
										attributeDefaultValue={
											imgWidthDefaultValueAttribute
										}
									/>
									<ABlocksRangeControl
										label={ __(
											'Image Height',
											'ablocks'
										) }
										attributeName="imgHeight"
										attributeObjectKey="value"
										attributeValue={ imgHeight }
										setAttributes={ setAttributes }
										hasUnit={ true }
										step={ 1 }
										min={ 1 }
										max={ 100 }
										isInline={ false }
										autoSyncRange={ true }
										attributeDefaultValue={
											imgHeightDefaultValueAttribute
										}
									/>
									<ABlocksSelectControl
										label={ __(
											' Image Type ',
											'ablocks'
										) }
										options={ [
											{
												label: __( 'Cover', 'ablocks' ),
												value: 'cover',
											},
											{
												label: __( 'Contain', 'ablocks' ),
												value: 'contain',
											},
										] }
										attributeName="layoutImageType"
										attributeValue={ layoutImageType }
										setAttributes={ setAttributes }
										onChangeHandler={ ( controlValue ) =>
											setAttributes( {
												layoutImageType: controlValue,
											} )
										}
									/>
								</>
							}
						/>
					</ABlocksPanelBody>

					{ /* Show icon settings  */ }
					<ABlocksPanelBody
						title={ __( 'Icon', 'ablocks' ) }
						initialOpen={ false }
					>
						<ContentStyleTabs
							content={
								<>
									<ABlocksSelectControl
										label={ __( 'View', 'ablocks' ) }
										options={ iconTypeOption }
										attributeName="iconType"
										attributeValue={ iconType }
										setAttributes={ setAttributes }
									/>
									{ isIconType && (
										<ABlocksSelectControl
											label={ __( 'Shape', 'ablocks' ) }
											options={ iconShapeOption }
											attributeValue={ iconShape }
											attributeName="iconShape"
											setAttributes={ setAttributes }
										/>
									) }
									<ABlocksRangeControl
										label={ __( 'Size', 'ablocks' ) }
										min={ 0 }
										max={ 300 }
										hasUnit={ true }
										isInline={ false }
										isResponsive={ true }
										attributeName="iconSize"
										attributeValue={ iconSize }
										setAttributes={ setAttributes }
										attributeObjectKey="value"
										attributeDefaultValue={
											iconSizeDefaultAttributeValue
										}
										unitOptions={ [
											{ value: 'px', label: 'px' },
											{ value: 'rem', label: 'rem' },
											{ value: 'em', label: 'em' },
										] }
									/>
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={ __( 'Color', 'ablocks' ) }
										attributeName="iconColor"
										attributeValue={ iconColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksColorControl
										label={ __(
											'Primary Color',
											'ablocks'
										) }
										attributeName="iconBackgroundColor"
										attributeValue={ iconBackgroundColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksDimensions
										label={ __( 'Padding', 'ablocks' ) }
										isResponsive={ true }
										attributeName="padding"
										attributeValue={ padding }
										setAttributes={ setAttributes }
									/>
									<Separator />
									<ControlLabel
										label={ __( 'Border', 'ablocks' ) }
										isResponsive={ false }
										isHeader={ true }
									/>
									<ABlocksBorderControl
										attributeName="border"
										attributeValue={ attributes?.border }
										setAttributes={ setAttributes }
									/>
								</>
							}
						/>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
