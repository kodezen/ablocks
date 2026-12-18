import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
import InspectorTabs from '@Components/inspector-tabs';
import { PanelBody } from '@wordpress/components';
import './style.css';
import './editor.scss';
import ABlocksButtonGroupControl from '@Components/button-group';
import { __ } from '@wordpress/i18n';
import ContentStyleTabs from '@Components/content-style-tabs';
import ABlocksIconUploader from '@Controls/icon-upload';
import ABlocksIconStyleSettings from '@Controls/icon-upload/settings';
import ABlocksRangeControl from '@Controls/range';
import ABlocksColorControl from '@Controls/color';
import ABlocksSelectControl from '@Controls/select';
import ABlocksToggleControl from '@Controls/toggleButton';
import ABlocksTypography from '@Controls/typography';
import GetDeviceType from '@Utils/get-device-type';
import ABlocksDimensions from '@Controls/dimensions';
import ABlocksBorderControl from '@Controls/border';
import ControlLabel from '@Components/control-label';
import {
	thickness as thicknessDefaultAttributeValue,
	iconSize as iconSizeDefaultAttributeValue,
	itemGap as itemGapDefaultAttributeValue,
	lineContentGap as lineContentGapDefaultAttributeValue,
} from './attributes';
import { contentPositionOptions, dateAlignmentOptions } from './helper';
import { isHorizontalTimeline } from './styling';
import { dateOptions } from '@Utils/helper.js';

const Settings = ( { attributes, setAttributes } ) => {
	const {
		arrowAlignment,
		contentPosition,
		iconColor,
		thicknessColor,
		dateFormat,
		contentBackgroundColor,
		showDate,
		showDateTablet,
		showDateMobile,
		dateColor,
		dateTypography,
		contentPadding,
		datePadding,
		dateAlign,
		dateBackground,
		connectorAnimationColor,
		showAnimation,
	} = attributes;
	const deviceType = GetDeviceType();
	const isHorizontal = isHorizontalTimeline( attributes );
	// Date visibility is stored per built-in device in showDate,
	// showDateTablet and showDateMobile.
	const dateDevice = [ '', 'Tablet', 'Mobile' ].includes( deviceType )
		? deviceType
		: null;
	const isDateShownOnAnyDevice =
		showDate !== false ||
		showDateTablet !== false ||
		showDateMobile !== false;

	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
					docs_url={
						'https://ablocks.pro/docs/ablocks-content-timeline-block/'
					}
				>
					<PanelBody
						title={ __( 'Content Timeline', 'ablocks' ) }
						initialOpen
					>
						<ContentStyleTabs
							content={
								<>
									{ /* Icon buttons with tooltips (same group and
										icons as the other alignment controls). The
										group sends '' when the active button is
										clicked again; ignore it so a position
										always stays selected. */ }
									<div className="ablocks-content-timeline-settings__button-group">
										<ABlocksButtonGroupControl
											isResponsive={ false }
											allowDeselect={ false }
											label={ __(
												'Content Position',
												'ablocks'
											) }
											options={ contentPositionOptions }
											attributeName="contentPosition"
											attributeValue={ contentPosition }
											setAttributes={ setAttributes }
											onChangeHandler={ ( value ) =>
												value &&
												setAttributes( {
													contentPosition: value,
												} )
											}
										/>
									</div>
									<div className="ablocks-content-timeline-settings__button-group ablocks-content-timeline-settings__button-group--arrow-alignment">
										<ABlocksButtonGroupControl
											isResponsive={ false }
											allowDeselect={ false }
											label={ __(
												'Arrow Alignment',
												'ablocks'
											) }
											options={ [
												{
													label: isHorizontal
														? __( 'Start', 'ablocks' )
														: __( 'Top', 'ablocks' ),
													value: 'top',
												},
												{
													label: __(
														'Center',
														'ablocks'
													),
													value: 'center',
												},
												{
													label: isHorizontal
														? __( 'End', 'ablocks' )
														: __( 'Bottom', 'ablocks' ),
													value: 'bottom',
												},
											] }
											attributeName="arrowAlignment"
											attributeValue={ arrowAlignment }
											setAttributes={ setAttributes }
											onChangeHandler={ ( value ) =>
												value &&
												setAttributes( {
													arrowAlignment: value,
												} )
											}
										/>
									</div>
									{ dateDevice !== null && (
										<ABlocksToggleControl
											isResponsive={ true }
											label={ __(
												'Show Date',
												'ablocks'
											) }
											attributeName={ `showDate${ dateDevice }` }
											attributeValue={
												attributes[
													`showDate${ dateDevice }`
												] !== false
											}
											setAttributes={ setAttributes }
											onChangeHandler={ (
												isEnabled
											) =>
												setAttributes( {
													[ `showDate${ dateDevice }` ]:
														isEnabled,
												} )
											}
										/>
									) }
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={ __( 'Background', 'ablocks' ) }
										attributeName="contentBackgroundColor"
										attributeValue={
											contentBackgroundColor
										}
										setAttributes={ setAttributes }
									/>
									<ABlocksRangeControl
										label={ __( 'Item Gap', 'ablocks' ) }
										attributeName="itemGap"
										attributeObjectKey="value"
										attributeValue={ attributes?.itemGap }
										setAttributes={ setAttributes }
										hasUnit={ true }
										step={ 1 }
										min={ 0 }
										max={ 100 }
										unitOptions={ [
											{ value: 'px', label: 'px' },
											{ value: '%', label: '%' },
											{ value: 'rem', label: 'rem' },
											{ value: 'em', label: 'em' },
										] }
										isInline={ false }
										attributeDefaultValue={
											itemGapDefaultAttributeValue
										}
									/>
									<ABlocksRangeControl
										label={ __(
											'Line to Content Gap',
											'ablocks'
										) }
										attributeName="lineContentGap"
										attributeObjectKey="value"
										attributeValue={
											attributes?.lineContentGap
										}
										setAttributes={ setAttributes }
										hasUnit={ true }
										isResponsive={ true }
										step={ 1 }
										min={ 0 }
										max={ 100 }
										unitOptions={ [
											{ value: 'px', label: 'px' },
											{ value: 'rem', label: 'rem' },
											{ value: 'em', label: 'em' },
										] }
										isInline={ false }
										attributeDefaultValue={
											lineContentGapDefaultAttributeValue
										}
									/>
									<ABlocksDimensions
										label={ __( 'Padding', 'ablocks' ) }
										isResponsive={ true }
										attributeName="contentPadding"
										attributeValue={ contentPadding }
										setAttributes={ setAttributes }
									/>
								</>
							}
						/>
					</PanelBody>
					{ isDateShownOnAnyDevice && (
						<PanelBody
							title={ __( 'Date', 'ablocks' ) }
							initialOpen={ false }
						>
							<ContentStyleTabs
								content={
									<>
										<ABlocksSelectControl
											label={ __(
												'Date Format',
												'ablocks'
											) }
											options={ dateOptions }
											attributeValue={ dateFormat }
											attributeName="dateFormat"
											setAttributes={ setAttributes }
											allowDeselect={ false }
											isResponsive={ false }
										/>
										{ deviceType === 'Mobile' && (
											<ABlocksButtonGroupControl
												isResponsive={ false }
												isInline
												label={ __(
													'Date Alignment',
													'ablocks'
												) }
												options={ dateAlignmentOptions }
												attributeName="dateAlign"
												attributeValue={ dateAlign }
												setAttributes={ setAttributes }
											/>
										) }
									</>
								}
								style={
									<>
										<ABlocksTypography
											label={ __(
												'Date Typography',
												'ablocks'
											) }
											attributeName="dateTypography"
											attributeValue={ dateTypography }
											setAttributes={ setAttributes }
											isResponsive
											attributes={ attributes }
										/>
										<ABlocksColorControl
											label={ __(
												'Date Color',
												'ablocks'
											) }
											attributeName="dateColor"
											attributeValue={ dateColor }
											setAttributes={ setAttributes }
										/>
										{ deviceType === 'Mobile' && (
											<>
												<ABlocksColorControl
													label={ __(
														'Date Background',
														'ablocks'
													) }
													attributeName="dateBackground"
													attributeValue={
														dateBackground
													}
													setAttributes={
														setAttributes
													}
												/>
												<ABlocksDimensions
													label={ __(
														'Padding',
														'ablocks'
													) }
													isResponsive={ true }
													attributeName="datePadding"
													attributeValue={
														datePadding
													}
													setAttributes={
														setAttributes
													}
												/>
												<ControlLabel
													label={ __(
														'Border',
														'ablocks'
													) }
													isResponsive={ true }
													isHeader={ true }
												/>
												<ABlocksBorderControl
													attributeName="dateBorder"
													attributeValue={
														attributes?.dateBorder
													}
													setAttributes={
														setAttributes
													}
												/>
											</>
										) }
									</>
								}
							/>
						</PanelBody>
					) }
					<PanelBody
						title={ __( 'Connectors', 'ablocks' ) }
						initialOpen={ false }
					>
						<ContentStyleTabs
							content={
								<>
									<ABlocksIconUploader
										label={ __( 'Icon', 'ablocks' ) }
										attributePrefix="contentTimeLineIcon"
										attributes={ attributes }
										setAttributes={ setAttributes }
										legacySupport={ true }
										imageSupport={ true }
										viewSupport={ true }
										recolorSupport={ true }
									/>
									<ABlocksRangeControl
										label={ __( 'Icon Size', 'ablocks' ) }
										min={ 0 }
										max={ 100 }
										step={ 1 }
										isInline={ false }
										isResponsive={ true }
										hasUnit={ true }
										attributeName="iconSize"
										attributeValue={ attributes?.iconSize }
										setAttributes={ setAttributes }
										attributeDefaultValue={
											iconSizeDefaultAttributeValue
										}
									/>
									<ABlocksRangeControl
										label={ __(
											'Connector Thickness',
											'ablocks'
										) }
										min={ 1 }
										max={ 10 }
										isInline={ false }
										isResponsive={ false }
										attributeName="thickness"
										attributeValue={ attributes?.thickness }
										setAttributes={ setAttributes }
										attributeDefaultValue={
											thicknessDefaultAttributeValue
										}
									/>
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={ __(
											'Connector Color',
											'ablocks'
										) }
										attributeName="thicknessColor"
										attributeValue={ thicknessColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksToggleControl
										isResponsive={ false }
										label={ __(
											'Show Animation',
											'ablocks'
										) }
										attributeValue={ showAnimation }
										setAttributes={ setAttributes }
										attributeName="showAnimation"
									/>
									{ showAnimation && (
										<>
											<ABlocksColorControl
												label={ __(
													'Connector Animation Color',
													'ablocks'
												) }
												attributeName="connectorAnimationColor"
												attributeValue={
													connectorAnimationColor
												}
												setAttributes={ setAttributes }
											/>										</>
									) }

									<ABlocksColorControl
										label={ __( 'Icon Color', 'ablocks' ) }
										attributeName="iconColor"
										attributeValue={ iconColor }
										setAttributes={ setAttributes }
									/>
									{ /* Icon Color above is the glyph colour. */ }
									<ABlocksIconStyleSettings
										attributePrefix="contentTimeLineIcon"
										attributes={ attributes }
										setAttributes={ setAttributes }
										isHoverColor={ true }
										primaryColorSupport={ false }
									/>
								</>
							}
						/>
					</PanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
};

export default Settings;
