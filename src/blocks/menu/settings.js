import React from 'react';
import { __ } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import ContentStyleTabs from '@Components/content-style-tabs';
import ABlocksPanelBody from '@Components/panel-body';
import ABlocksRangeControl from '@Controls/range';
import ABlocksColorControl from '@Controls/color';
import ABlocksDimensions from '@Controls/dimensions';
import ABlocksBorderControl from '@Controls/border';
import NormalHoverTabs from '@Components/normal-hover-tabs';
import ABlocksTypography from '@Controls/typography';
import ControlLabel from '@Components/control-label';
import Separator from '@Components/separator';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksSelectControl from '@Controls/select';
import ABlocksAlignmentControl from '@Controls/alignment';
import ABlocksBoxShadowControl from '@Controls/box-shadow';
import ABlocksToggleControl from '@Controls/toggleButton';
import ABlocksControlNote from '@Components/ABlocksControlNote';
import {
	hamburgerWidth as hamburgerWidthDefaultAttributeValue,
	hamburgerHeight as hamburgerHeightDefaultAttributeValue,
	subMenuWidth as subMenuWidthDefaultValueAttribute,
} from './attributes';
import GetDeviceType from '../../utils/get-device-type';
const propTypes = {};
export default function Settings( props ) {
	const { attributes, setAttributes } = props;
	const {
		alignment,
		menuItemTypography,
		menuItemTextColor,
		menuItemTextColorH,
		menuItemBackgroundH,
		menuItemBackground,
		menuItemPadding,
		menuItemMargin,
		menuItemBorder,
		sideBarMenuDevice,
		enableTabletHamburger,
		subMenuTrigger,
		mobileMenuPosition,
		hamburgerAlignment,
		hamburgerColor,
		hamburgerBackground,
		hamburgerPadding,
		hamburgerWidth,
		hamburgerHeight,
		hamburgerBorder,
		menuResponsiveBackground,
		menuResponsiveTextColor,
		subMenuWidth,
		subMenuBoxShadow,
		subMenuBorder,
		subMenuPadding,
		subMenuResponsiveColor,
		subMenuResponsiveBg,
		subMenuItemTextColor,
		subMenuItemBackground,
		subMenuItemTextColorH,
		subMenuItemBackgroundH,
		menuActveColor,
		menuActveColorBg,
	} = attributes;

	const deviceType = GetDeviceType();

	const isHamburgerVisible =
		( deviceType === 'Tablet' && sideBarMenuDevice === 'tablet' ) ||
		deviceType === 'Mobile';

	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
					docs_url={ 'https://ablocks.pro/navigation-menu/' }
				>
					<ABlocksPanelBody
						title={ __( 'Nav', 'ablocks' ) }
						initialOpen={ true }
					>
						<React.Fragment>
							<ABlocksAlignmentControl
								label={ __( 'Alignment', 'ablocks' ) }
								attributeName="alignment"
								attributeValue={ alignment }
								isResponsive={ true }
								setAttributes={ setAttributes }
								isInline={ false }
								options={ [
									{
										label: __( 'Left', 'ablocks' ),
										value: 'left',
										icon: 'left',
									},
									{
										label: __( 'Center', 'ablocks' ),
										value: 'center',
										icon: 'center',
									},
									{
										label: __( 'Right', 'ablocks' ),
										value: 'right',
										icon: 'right',
									},
								] }
							/>

							<ABlocksSelectControl
								label={ __(
									'Hamburger Menu Device',
									'ablocks'
								) }
								options={ [
									{
										label: __( 'Tablet', 'ablocks' ),
										value: 'tablet',
									},
									{
										label: __( 'Mobile', 'ablocks' ),
										value: 'mobile',
									},
								] }
								attributeName="sideBarMenuDevice"
								attributeValue={ sideBarMenuDevice }
								setAttributes={ setAttributes }
							/>

							<ABlocksToggleControl
								label={ __(
									'Enable Tablet Hamburger Menu',
									'ablocks'
								) }
								isResponsive={ false }
								attributeName="enableTabletHamburger"
								attributeValue={ enableTabletHamburger }
								setAttributes={ setAttributes }
							/>
							<ABlocksControlNote
								note={ __(
									'Shows the hamburger menu on tablets (768px–1024px).',
									'ablocks'
								) }
							/>

							<ABlocksSelectControl
								label={ __(
									'Mobile Menu Position',
									'ablocks'
								) }
								options={ [
									{
										label: __(
											'Below Header',
											'ablocks'
										),
										value: 'below-header',
									},
									{
										label: __(
											'Overlay Header',
											'ablocks'
										),
										value: 'overlay-header',
									},
								] }
								attributeName="mobileMenuPosition"
								attributeValue={ mobileMenuPosition }
								setAttributes={ setAttributes }
							/>

							<ABlocksSelectControl
								label={ __(
									'Sub-menu Trigger (desktop)',
									'ablocks'
								) }
								options={ [
									{
										label: __( 'Hover', 'ablocks' ),
										value: 'hover',
									},
									{
										label: __( 'Click', 'ablocks' ),
										value: 'click',
									},
								] }
								attributeName="subMenuTrigger"
								attributeValue={ subMenuTrigger }
								setAttributes={ setAttributes }
							/>
						</React.Fragment>
					</ABlocksPanelBody>
					{ isHamburgerVisible && (
						<ABlocksPanelBody
							title={ __( 'Mobile Hamburger', 'ablocks' ) }
							initialOpen={ false }
						>
							<ContentStyleTabs
								content={
									<>
										<ABlocksAlignmentControl
											label={ __(
												'Alignment',
												'ablocks'
											) }
											attributeName="hamburgerAlignment"
											attributeValue={
												hamburgerAlignment
											}
											isResponsive={ false }
											setAttributes={ setAttributes }
											isInline={ false }
											options={ [
												{
													label: __( 'Left', 'ablocks' ),
													value: 'left',
													icon: 'left',
												},
												{
													label: __( 'Center', 'ablocks' ),
													value: 'center',
													icon: 'center',
												},
												{
													label: __( 'Right', 'ablocks' ),
													value: 'right',
													icon: 'right',
												},
											] }
										/>
										<ABlocksRangeControl
											label={ __(
												'Hamburger Width',
												'ablocks'
											) }
											isResponsive={ false }
											min={ 0 }
											max={ 100 }
											attributeName="hamburgerWidth"
											attributeValue={ hamburgerWidth }
											hasUnit={ true }
											setAttributes={ setAttributes }
											isInline={ false }
											attributeDefaultValue={
												hamburgerWidthDefaultAttributeValue
											}
										/>
										<ABlocksRangeControl
											label={ __(
												'Hamburger Height',
												'ablocks'
											) }
											isResponsive={ false }
											min={ 0 }
											max={ 100 }
											hasUnit={ true }
											attributeName="hamburgerHeight"
											attributeValue={ hamburgerHeight }
											setAttributes={ setAttributes }
											isInline={ false }
											attributeDefaultValue={
												hamburgerHeightDefaultAttributeValue
											}
										/>
									</>
								}
								style={
									<>
										<ABlocksColorControl
											label={ __( 'Color', 'ablocks' ) }
											attributeName="hamburgerColor"
											attributeValue={ hamburgerColor }
											setAttributes={ setAttributes }
										/>
										<ABlocksColorControl
											label={ __(
												'Background',
												'ablocks'
											) }
											isGradient={ true }
											attributeName="hamburgerBackground"
											attributeValue={
												hamburgerBackground
											}
											setAttributes={ setAttributes }
										/>
										<ABlocksDimensions
											label={ __( 'Padding', 'ablocks' ) }
											isResponsive={ true }
											attributeName="hamburgerPadding"
											attributeValue={ hamburgerPadding }
											setAttributes={ setAttributes }
										/>
										<ControlLabel
											label={ __( 'Border', 'ablocks' ) }
											isResponsive={ false }
										/>
										<ABlocksBorderControl
											attributeName="hamburgerBorder"
											attributeValue={ hamburgerBorder }
											setAttributes={ setAttributes }
										/>
									</>
								}
							/>
						</ABlocksPanelBody>
					) }

					<ABlocksPanelBody
						title={ __( 'Menu Item', 'ablocks' ) }
						initialOpen={ false }
					>
						<>
							<ABlocksTypography
								label={ __( 'Typography', 'ablocks' ) }
								attributeName="menuItemTypography"
								attributeValue={ menuItemTypography }
								setAttributes={ setAttributes }
								isResponsive={ true }
								attributes={ attributes }
							/>
							<Separator />
							<ControlLabel
								label={ __( 'Color', 'ablocks' ) }
								isResponsive={ false }
							/>
							<NormalHoverTabs
								normal={
									<>
										<ABlocksColorControl
											label={ __( 'Color', 'ablocks' ) }
											attributeName="menuItemTextColor"
											attributeValue={ menuItemTextColor }
											setAttributes={ setAttributes }
										/>
										<ABlocksColorControl
											label={ __(
												'Background',
												'ablocks'
											) }
											isGradient={ true }
											attributeName="menuItemBackground"
											attributeValue={
												menuItemBackground
											}
											setAttributes={ setAttributes }
										/>
									</>
								}
								hover={
									<>
										<ABlocksColorControl
											label={ __( 'Color', 'ablocks' ) }
											attributeName="menuItemTextColorH"
											attributeValue={
												menuItemTextColorH
											}
											setAttributes={ setAttributes }
										/>
										<ABlocksColorControl
											label={ __(
												'Background',
												'ablocks'
											) }
											isGradient={ true }
											attributeName="menuItemBackgroundH"
											attributeValue={
												menuItemBackgroundH
											}
											setAttributes={ setAttributes }
										/>
										<ABlocksRangeControl
											label={ __(
												'Transition Duration',
												'ablocks'
											) }
											min={ 0 }
											max={ 5 }
											step={ 0.01 }
											hasUnit={ false }
											isInline={ false }
											isResponsive={ false }
											attributeValue={
												attributes?.menuItemTransition ||
												0
											}
											attributeName={
												'menuItemTransition'
											}
											setAttributes={ setAttributes }
										/>
									</>
								}
							/>

							<Separator />
							<ControlLabel
								label={ __( 'Border', 'ablocks' ) }
								isResponsive={ false }
							/>
							<ABlocksBorderControl
								attributeName="menuItemBorder"
								attributeValue={ menuItemBorder }
								setAttributes={ setAttributes }
							/>
							<Separator />
							<ABlocksDimensions
								label={ __( 'Padding', 'ablocks' ) }
								isResponsive={ true }
								attributeName="menuItemPadding"
								attributeValue={ menuItemPadding }
								setAttributes={ setAttributes }
							/>
							<ABlocksDimensions
								label={ __( 'Margin', 'ablocks' ) }
								isResponsive={ true }
								attributeName="menuItemMargin"
								attributeValue={ menuItemMargin }
								setAttributes={ setAttributes }
							/>
						</>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						title={ __( 'Menu Responsive', 'ablocks' ) }
						initialOpen={ false }
					>
						<ABlocksColorControl
							label={ __( 'Color', 'ablocks' ) }
							isGradient={ true }
							attributeName="menuResponsiveTextColor"
							attributeValue={ menuResponsiveTextColor }
							setAttributes={ setAttributes }
						/>
						<ABlocksColorControl
							label={ __( 'Background', 'ablocks' ) }
							isGradient={ true }
							attributeName="menuResponsiveBackground"
							attributeValue={ menuResponsiveBackground }
							setAttributes={ setAttributes }
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						title={ __( 'Sub Menu Responsive', 'ablocks' ) }
						initialOpen={ false }
					>
						<ABlocksColorControl
							label={ __( 'Color', 'ablocks' ) }
							isGradient={ true }
							attributeName="subMenuResponsiveColor"
							attributeValue={ subMenuResponsiveColor }
							setAttributes={ setAttributes }
						/>
						<ABlocksColorControl
							label={ __( 'Background', 'ablocks' ) }
							isGradient={ true }
							attributeName="subMenuResponsiveBg"
							attributeValue={ subMenuResponsiveBg }
							setAttributes={ setAttributes }
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						title={ __( 'Submenu Style', 'ablocks' ) }
						initialOpen={ false }
					>
						<ContentStyleTabs
							content={
								<React.Fragment>
									<ABlocksRangeControl
										label={ __( 'Width', 'ablocks' ) }
										min={ 50 }
										max={ 500 }
										hasUnit={ true }
										isInline={ false }
										isResponsive={ true }
										attributeName="subMenuWidth"
										attributeValue={ subMenuWidth }
										setAttributes={ setAttributes }
										attributeDefaultValue={
											subMenuWidthDefaultValueAttribute
										}
										autoSyncRange={ true }
									/>
								</React.Fragment>
							}
							style={
								<React.Fragment>
									<ControlLabel
										label={ __( 'Color', 'ablocks' ) }
										isResponsive={ false }
									/>
									<NormalHoverTabs
										normal={
											<>
												<ABlocksColorControl
													label={ __(
														'Color',
														'ablocks'
													) }
													attributeName="subMenuItemTextColor"
													attributeValue={
														subMenuItemTextColor
													}
													setAttributes={
														setAttributes
													}
												/>
												<ABlocksColorControl
													label={ __(
														'Background',
														'ablocks'
													) }
													isGradient={ true }
													attributeName="subMenuItemBackground"
													attributeValue={
														subMenuItemBackground
													}
													setAttributes={
														setAttributes
													}
												/>
											</>
										}
										hover={
											<>
												<ABlocksColorControl
													label={ __(
														'Color',
														'ablocks'
													) }
													attributeName="subMenuItemTextColorH"
													attributeValue={
														subMenuItemTextColorH
													}
													setAttributes={
														setAttributes
													}
												/>
												<ABlocksColorControl
													label={ __(
														'Background',
														'ablocks'
													) }
													isGradient={ true }
													attributeName="subMenuItemBackgroundH"
													attributeValue={
														subMenuItemBackgroundH
													}
													setAttributes={
														setAttributes
													}
												/>
												<ABlocksRangeControl
													label={ __(
														'Transition Duration',
														'ablocks'
													) }
													min={ 0 }
													max={ 5 }
													step={ 0.01 }
													hasUnit={ false }
													isInline={ false }
													isResponsive={ false }
													attributeValue={
														attributes?.subMenuItemTransition ||
														0
													}
													attributeName={
														'subMenuItemTransition'
													}
													setAttributes={
														setAttributes
													}
												/>
											</>
										}
									/>

									<ABlocksBoxShadowControl
										label={ __( 'Box shadow', 'ablocks' ) }
										attributeValue={ subMenuBoxShadow }
										setAttributes={ setAttributes }
										attributeName="subMenuBoxShadow"
									/>
									<ControlLabel
										label={ __( 'Border', 'ablocks' ) }
										isResponsive={ false }
									/>
									<ABlocksBorderControl
										attributeName="subMenuBorder"
										attributeValue={ subMenuBorder }
										setAttributes={ setAttributes }
									/>
									<Separator />
									<ABlocksDimensions
										label={ __( 'Padding', 'ablocks' ) }
										isResponsive={ true }
										attributeName="subMenuPadding"
										attributeValue={ subMenuPadding }
										setAttributes={ setAttributes }
									/>
								</React.Fragment>
							}
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						title={ __( 'Menu Active Style', 'ablocks' ) }
						initialOpen={ false }
					>
						<ABlocksColorControl
							label={ __( 'Color', 'ablocks' ) }
							isGradient={ true }
							attributeName="menuActveColor"
							attributeValue={ menuActveColor }
							setAttributes={ setAttributes }
						/>
						<ABlocksColorControl
							label={ __( 'Background', 'ablocks' ) }
							isGradient={ true }
							attributeName="menuActveColorBg"
							attributeValue={ menuActveColorBg }
							setAttributes={ setAttributes }
						/>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
