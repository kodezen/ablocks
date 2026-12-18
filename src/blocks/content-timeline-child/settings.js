import React from 'react';
import ABlocksTextControl from '@Controls/text';
import { __ } from '@wordpress/i18n';
import SelectParentBlockButton from '@Components/select-parent-block';
import Separator from '@Components/separator';
import { InspectorControls } from '@wordpress/block-editor';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksPanelBody from '@Components/panel-body';
import ABlocksIconUploader from '@Controls/icon-upload';
import ABlocksIconStyleSettings from '@Controls/icon-upload/settings';
import ABlocksRangeControl from '@Controls/range';
import ABlocksColorControl from '@Controls/color';
import ABlocksToggleControl from '@Controls/toggleButton';
import { individualIconSize as individualIconSizeDefaultAttributeValue } from './attributes';
const propTypes = {};
const defaultProps = {};

export default function Settings( props ) {
	const { attributes, setAttributes } = props;
	const { text_date, changeChildIcon } = attributes;
	// The date field is needed while the date shows on any device.
	const isDateShownOnAnyDevice =
		attributes.showDate !== false ||
		attributes.showDateTablet !== false ||
		attributes.showDateMobile !== false;

	return (
		<React.Fragment>
			<InspectorControls>
				<ABlocksPanelBody>
					<div className="ablocks-modal-triger">
						<div className="ablocks-modal-triger-area">
							<p className="ablocks-modal-triger-area__title">
								{ __(
									'Explore Content Timeline Options',
									'ablocks'
								) }
							</p>
							<span className="ablocks-modal-triger-area__title--des">
								{ __(
									'Access content timeline settings to display events in order.',
									'ablocks'
								) }
							</span>
						</div>
						<SelectParentBlockButton clientId={ props?.clientId } />
					</div>
				</ABlocksPanelBody>
				<Separator />
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
					docs_url={
						'https://ablocks.pro/docs/ablocks-content-timeline-block/'
					}
				>
					<ABlocksPanelBody
						title={ __( 'Content Timeline Child', 'ablocks' ) }
						initialOpen={ true }
					>
						{ isDateShownOnAnyDevice && (
							<ABlocksTextControl
								label={ __( 'Date (mm/dd/yyyy)', 'ablocks' ) }
								attributeName="text_date"
								attributeValue={ text_date }
								setAttributes={ setAttributes }
								isInline={ false }
							/>
						) }
						<ABlocksToggleControl
							isResponsive={ false }
							label={ __( 'Change Icon', 'ablocks' ) }
							attributeValue={ changeChildIcon }
							setAttributes={ setAttributes }
							attributeName="changeChildIcon"
						/>
						{ changeChildIcon && (
							<>
								<ABlocksIconUploader
									label={ __( 'Icon', 'ablocks' ) }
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
									attributeName="individualIconSize"
									attributeValue={
										attributes?.individualIconSize
									}
									setAttributes={ setAttributes }
									attributeDefaultValue={
										individualIconSizeDefaultAttributeValue
									}
								/>
							</>
						) }
					</ABlocksPanelBody>
					{ changeChildIcon && (
						<ABlocksPanelBody
							title={ __( 'Icon Style', 'ablocks' ) }
							initialOpen={ false }
						>
							{ /* An empty colour inherits the timeline's Icon Color. */ }
							<ABlocksColorControl
								label={ __( 'Icon Color', 'ablocks' ) }
								attributeName="individualIconColor"
								attributeValue={
									attributes?.individualIconColor
								}
								setAttributes={ setAttributes }
							/>
							<ABlocksIconStyleSettings
								attributes={ attributes }
								setAttributes={ setAttributes }
								isHoverColor={ true }
								primaryColorSupport={ false }
							/>
						</ABlocksPanelBody>
					) }
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
Settings.defaultProps = defaultProps;
