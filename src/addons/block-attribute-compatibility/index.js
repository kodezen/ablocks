import { addFilter } from '@wordpress/hooks';

if (
	window.ABlocksGlobal?.has_required_block_attribute_migration === '1.6.3'
) {
	addFilter(
		'blocks.getBlockAttributes',
		'ablocks/migrate-attribute',
		( oldAttributes = {}, block ) => {
			const attributes = { ...oldAttributes };
			const blockName = block.name;

			switch ( blockName ) {
				case 'ablocks/container': {
					//button-group control migration start
					const {
						direction,
						directionTablet,
						directionMobile,
						justify,
						justifyTablet,
						justifyMobile,
						align,
						alignTablet,
						alignMobile,
						wrap,
						wrapTablet,
						wrapMobile,
					} = attributes;

					const newDirObj = {
						...( attributes.dir || {} ),
					};
					const dirValue = newDirObj.value;
					if (
						( 'column' === dirValue || ! dirValue ) &&
						direction
					) {
						newDirObj.value = direction;
					}
					if ( directionTablet || directionMobile ) {
						newDirObj.valueTablet = directionTablet || '';
						newDirObj.valueMobile = directionMobile || '';
					}
					attributes.dir = newDirObj;
					//
					if ( justify || justifyTablet || justifyMobile ) {
						attributes.justification = {
							value: justify,
							valueTablet: justifyTablet,
							valueMobile: justifyMobile,
						};
					}
					if ( align || alignTablet || alignMobile ) {
						attributes.alignment = {
							value: align,
							valueTablet: alignTablet,
							valueMobile: alignMobile,
						};
					}
					if ( wrap || wrapTablet || wrapMobile ) {
						attributes.wrapping = {
							value: wrap,
							valueTablet: wrapTablet,
							valueMobile: wrapMobile,
						};
					}

					attributes.direction = '';
					attributes.directionTablet = '';
					attributes.directionMobile = '';
					attributes.justify = '';
					attributes.justifyTablet = '';
					attributes.justifyMobile = '';
					attributes.align = '';
					attributes.alignTablet = '';
					attributes.alignMobile = '';
					attributes.wrap = '';
					attributes.wrapTablet = '';
					attributes.wrapMobile = '';
					//button-group control migration end
					break;
				}
				case 'ablocks/button': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 16 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}
					break;
				}

				case 'ablocks/paypal-button': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 16 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}
					break;
				}

				case 'ablocks/stripe-button': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 16 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}
					break;
				}
				case 'ablocks/coupon': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 20 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}
					break;
				}
				case 'ablocks/notice': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 20 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}
					break;
				}

				case 'ablocks/price-menu-item': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 40 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}
					break;
				}
				case 'ablocks/countdown': {
					//button-group control migration start
					const {
						direction,
						directionTablet,
						directionMobile,
						justifyAlign,
						justifyAlignTablet,
						justifyAlignMobile,
						align,
						alignTablet,
						alignMobile,
						wrap,
						wrapTablet,
						wrapMobile,
					} = attributes;

					const newOrientObj = {
						...( attributes.orient || {} ),
					};
					const orientValue = newOrientObj.value;
					if (
						( 'row' === orientValue || ! orientValue ) &&
						direction
					) {
						newOrientObj.value = direction;
					}
					if ( directionTablet || directionMobile ) {
						newOrientObj.valueTablet = directionTablet || '';
						newOrientObj.valueMobile = directionMobile || '';
					}
					attributes.orient = newOrientObj;

					const newJustificationAlignObj = {
						...( attributes.justificationAlign || {} ),
					};
					const justificationAlignValue =
						newJustificationAlignObj.value;
					if (
						( 'center' === justificationAlignValue ||
							! justificationAlignValue ) &&
						justifyAlign
					) {
						newJustificationAlignObj.value = justifyAlign;
					}
					if ( justifyAlignTablet || justifyAlignMobile ) {
						newJustificationAlignObj.valueTablet =
							justifyAlignTablet || '';
						newJustificationAlignObj.valueMobile =
							justifyAlignMobile || '';
					}
					attributes.justificationAlign = newJustificationAlignObj;

					const newAlignmentObj = {
						...( attributes.alignment || {} ),
					};
					const alignmentValue = newAlignmentObj.value;
					if (
						( 'stretch' === alignmentValue || ! alignmentValue ) &&
						align
					) {
						newAlignmentObj.value = align;
					}
					if ( alignTablet || alignMobile ) {
						newAlignmentObj.valueTablet = alignTablet || '';
						newAlignmentObj.valueMobile = alignMobile || '';
					}
					attributes.alignment = newAlignmentObj;

					const newWrappingObj = {
						...( attributes.wrapping || {} ),
					};
					const wrappingValue = newWrappingObj.value;
					if (
						( 'wrap' === wrappingValue || ! wrappingValue ) &&
						wrap
					) {
						newWrappingObj.value = wrap;
					}
					if ( wrapTablet || wrapMobile ) {
						newWrappingObj.valueTablet = wrapTablet || '';
						newWrappingObj.valueMobile = wrapMobile || '';
					}
					attributes.wrapping = newWrappingObj;

					attributes.direction = '';
					attributes.directionTablet = '';
					attributes.directionMobile = '';
					attributes.justifyAlign = '';
					attributes.justifyAlignTablet = '';
					attributes.justifyAlignMobile = '';
					attributes.align = '';
					attributes.alignTablet = '';
					attributes.alignMobile = '';
					attributes.wrap = '';
					attributes.wrapTablet = '';
					attributes.wrapMobile = '';
					//button-group control migration end
					break;
				}
				case 'ablocks/divider': {
					break;
				}
				case 'ablocks/flip-box': {
					break;
				}
				case 'ablocks/form-input': {
					break;
				}

				case 'ablocks/tabs': {
					//button-group control migration start
					const {
						tabsMenuPosition,
						tabsMenuPositionTablet,
						tabsMenuPositionMobile,
						tabMenuAlign,
						tabMenuAlignTablet,
						tabMenuAlignMobile,
						menuContentAlign,
						menuContentAlignTablet,
						menuContentAlignMobile,
					} = attributes;

					const newTabsMenuPositioningObj = {
						...( attributes.tabsMenuPositioning || {} ),
					};
					const tabsMenuPositioningValue =
						newTabsMenuPositioningObj.value;
					if (
						( 'left' === tabsMenuPositioningValue ||
							! tabsMenuPositioningValue ) &&
						tabsMenuPosition
					) {
						newTabsMenuPositioningObj.value = tabsMenuPosition;
					}
					if ( tabsMenuPositionTablet || tabsMenuPositionMobile ) {
						newTabsMenuPositioningObj.valueTablet =
							tabsMenuPositionTablet || '';
						newTabsMenuPositioningObj.valueMobile =
							tabsMenuPositionMobile || '';
					}
					attributes.tabsMenuPositioning = newTabsMenuPositioningObj;
					//
					if (
						tabMenuAlign ||
						tabMenuAlignTablet ||
						tabMenuAlignMobile
					) {
						attributes.tabMenuAlignment = {
							value: tabMenuAlign,
							valueTablet: tabMenuAlignTablet,
							valueMobile: tabMenuAlignMobile,
						};
					}
					//
					const newMenuContentAlignMentObj = {
						...( attributes.menuContentAlignment || {} ),
					};
					const menuContentAlignmentValue =
						newMenuContentAlignMentObj.value;
					if (
						( 'center' === menuContentAlignmentValue ||
							! menuContentAlignmentValue ) &&
						menuContentAlign
					) {
						newMenuContentAlignMentObj.value = menuContentAlign;
					}
					if ( menuContentAlignTablet || menuContentAlignMobile ) {
						newMenuContentAlignMentObj.valueTablet =
							menuContentAlignTablet || '';
						newMenuContentAlignMentObj.valueMobile =
							menuContentAlignMobile || '';
					}
					attributes.menuContentAlignment =
						newMenuContentAlignMentObj;

					attributes.tabsMenuPosition = '';
					attributes.tabsMenuPositionTablet = '';
					attributes.tabsMenuPositionMobile = '';
					attributes.tabMenuAlign = '';
					attributes.tabMenuAlignTablet = '';
					attributes.tabMenuAlignMobile = '';
					attributes.menuContentAlign = '';
					attributes.menuContentAlignTablet = '';
					attributes.menuContentAlignMobile = '';
					//button-group control migration end
				}

				case 'ablocks/icon':
				case 'ablocks/star-ratings':
				case 'ablocks/svg-draw':
				case 'ablocks/counter':
				case 'ablocks/tabs': {
					const { iconRotate } = attributes;
					const iconSize = parseInt( attributes.iconSize );
					if ( iconSize !== 55 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}

					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}

					break;
				}

				case 'ablocks/form-password': {
					const {
						passwordShowSize,
						passwordShowRotate,
						passwordHideSize,
						passwordHideRotate,
					} = attributes;

					if ( passwordShowSize ) {
						attributes.passwordShowSizing = {
							...( attributes?.passwordShowSizing || {} ),
							value: passwordShowSize,
						};
						attributes.passwordShowSize = undefined;
					}

					if ( passwordShowRotate ) {
						attributes.passwordShowRotated = {
							...( attributes?.passwordShowRotated || {} ),
							value: passwordShowRotate,
						};
						attributes.passwordShowRotate = undefined;
					}

					if ( passwordHideSize ) {
						attributes.passwordHideSizing = {
							...( attributes?.passwordHideSizing || {} ),
							value: passwordHideSize,
						};
						attributes.passwordHideSize = undefined;
					}

					if ( passwordHideRotate ) {
						attributes.passwordHideRotated = {
							...( attributes?.passwordHideRotated || {} ),
							value: passwordHideRotate,
						};
						attributes.passwordHideRotate = undefined;
					}

					break;
				}
				case 'ablocks/carousel': {
					const {
						leftIconSize,
						leftIconRotate,
						rightIconSize,
						rightIconRotate,
					} = attributes;

					if ( leftIconSize ) {
						attributes.leftIconSizing = {
							...( attributes?.leftIconSizing || {} ),
							value: leftIconSize,
						};
						attributes.leftIconSize = undefined;
					}

					if ( leftIconRotate ) {
						attributes.leftIconRotated = {
							...( attributes?.leftIconRotated || {} ),
							value: leftIconRotate,
						};
						attributes.leftIconRotate = undefined;
					}

					if ( rightIconSize ) {
						attributes.rightIconSizing = {
							...( attributes?.rightIconSizing || {} ),
							value: rightIconSize,
						};
						attributes.rightIconSize = undefined;
					}

					if ( rightIconRotate ) {
						attributes.rightIconRotated = {
							...( attributes?.rightIconRotated || {} ),
							value: rightIconRotate,
						};
						attributes.rightIconRotate = undefined;
					}
					break;
				}
				case 'ablocks/content-timeline-child': {
					const {
						contentTimeLineIconSize,
						contentTimeLineIconRotate,
					} = attributes;

					if ( contentTimeLineIconSize ) {
						attributes.contentTimeLineIconSizing = {
							...( attributes?.contentTimeLineIconSizing || {} ),
							value: contentTimeLineIconSize,
						};
						attributes.contentTimeLineIconSize = undefined;
					}

					if ( contentTimeLineIconRotate ) {
						attributes.contentTimeLineIconRotated = {
							...( attributes?.contentTimeLineIconRotated || {} ),
							value: contentTimeLineIconRotate,
						};
						attributes.contentTimeLineIconRotate = undefined;
					}

					break;
				}

				case 'ablocks/single-accordion': {
					const {
						leftActiveIconSize,
						leftActiveIconRotate,
						leftCloseIconSize,
						leftCloseIconRotate,
						rightActiveIconSize,
						rightActiveIconRotate,
						rightCloseIconSize,
						rightCloseIconRotate,
					} = attributes;

					if ( leftActiveIconSize ) {
						attributes.leftActiveIconSizing = {
							...( attributes?.leftActiveIconSizing || {} ),
							value: leftActiveIconSize,
						};
						attributes.leftActiveIconSize = undefined;
					}

					if ( leftActiveIconRotate ) {
						attributes.leftActiveIconRotated = {
							...( attributes?.leftActiveIconRotated || {} ),
							value: leftActiveIconRotate,
						};
						attributes.leftActiveIconRotate = undefined;
					}

					if ( leftCloseIconSize ) {
						attributes.leftCloseIconSizing = {
							...( attributes?.leftCloseIconSizing || {} ),
							value: leftCloseIconSize,
						};
						attributes.leftCloseIconSize = undefined;
					}

					if ( leftCloseIconRotate ) {
						attributes.leftCloseIconRotated = {
							...( attributes?.leftCloseIconRotated || {} ),
							value: leftCloseIconRotate,
						};
						attributes.leftCloseIconRotate = undefined;
					}
					if ( rightActiveIconSize ) {
						attributes.rightActiveIconSizing = {
							...( attributes?.rightActiveIconSizing || {} ),
							value: rightActiveIconSize,
						};
						attributes.rightActiveIconSize = undefined;
					}

					if ( rightActiveIconRotate ) {
						attributes.rightActiveIconRotated = {
							...( attributes?.rightActiveIconRotated || {} ),
							value: rightActiveIconRotate,
						};
						attributes.rightActiveIconRotate = undefined;
					}
					if ( rightCloseIconSize ) {
						attributes.rightCloseIconSizing = {
							...( attributes?.rightCloseIconSizing || {} ),
							value: rightCloseIconSize,
						};
						attributes.rightCloseIconSize = undefined;
					}

					if ( rightCloseIconRotate ) {
						attributes.rightCloseIconRotated = {
							...( attributes?.rightCloseIconRotated || {} ),
							value: rightCloseIconRotate,
						};
						attributes.rightCloseIconRotate = undefined;
					}

					break;
				}
				case 'ablocks/table-of-content': {
					const {
						closeIconSize,
						closeIconRotate,
						openIconSize,
						openIconRotate,
					} = attributes;

					if ( closeIconSize ) {
						attributes.closeIconSizing = {
							...( attributes?.closeIconSizing || {} ),
							value: closeIconSize,
						};
						attributes.closeIconSize = undefined;
					}

					if ( closeIconRotate ) {
						attributes.closeIconRotated = {
							...( attributes?.closeIconRotated || {} ),
							value: closeIconRotate,
						};
						attributes.closeIconRotate = undefined;
					}
					if ( openIconSize ) {
						attributes.openIconSizing = {
							...( attributes?.openIconSizing || {} ),
							value: openIconSize,
						};
						attributes.openIconSize = undefined;
					}

					if ( openIconRotate ) {
						attributes.openIconRotated = {
							...( attributes?.openIconRotated || {} ),
							value: openIconRotate,
						};
						attributes.openIconRotate = undefined;
					}
					break;
				}
				case 'ablocks/info-box': {
					const {
						iconSize,
						iconRotate,
						btnIconSize,
						btnIconRotate,
						starIconSize,
						starIconRotate,
					} = attributes;

					if ( iconSize !== 55 ) {
						attributes.iconSizing = {
							...( attributes?.iconSizing || {} ),
							value: iconSize,
						};
						attributes.iconSize = undefined;
					}
					if ( iconRotate ) {
						attributes.iconRotated = {
							...( attributes?.iconRotated || {} ),
							value: iconRotate,
						};
						attributes.iconRotate = undefined;
					}

					if ( btnIconSize !== 20 ) {
						attributes.btnIconSizing = {
							...( attributes?.btnIconSizing || {} ),
							value: btnIconSize,
						};
						attributes.btnIconSize = undefined;
					}

					if ( btnIconRotate ) {
						attributes.btnIconRotated = {
							...( attributes?.btnIconRotated || {} ),
							value: btnIconRotate,
						};
						attributes.btnIconRotate = undefined;
					}
					if ( starIconSize !== 55 ) {
						attributes.starIconSizing = {
							...( attributes?.starIconSizing || {} ),
							value: starIconSize,
						};
						attributes.starIconSize = undefined;
					}

					if ( starIconRotate ) {
						attributes.starIconRotated = {
							...( attributes?.starIconRotated || {} ),
							value: starIconRotate,
						};
						attributes.starIconRotate = undefined;
					}
					break;
				}
			}

			return attributes;
		}
	);
}
