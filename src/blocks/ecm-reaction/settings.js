import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksPanelBody from '@Components/panel-body';
import { __ } from '@wordpress/i18n';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksTypography from '@Controls/typography';
import ABlocksTextStroke from '@Controls/textStroke';
import ABlocksTextShadow from '@Controls/textShadow';
import ABlocksColorControl from '@Controls/color';
import NormalHoverTabs from '@Components/normal-hover-tabs';
import ABlocksRangeControl from '@Controls/range';
import ABlocksAlignmentControl from '@Controls/alignment';
import ABlocksBorderControl from '@Controls/border';
import ControlLabel from '@Components/control-label';
import ContentStyleTabs from '@Components/content-style-tabs';
import ABlocksTextControl from '@Controls/text';
import ABlocksDimensions from '@Controls/dimensions';
import ABlocksBoxShadowControl from '@Controls/box-shadow';
import ABlocksSelectControl from '@Controls/select';
import Separator from '@Components/separator';
import { useSelect } from '@wordpress/data';
import {
	iconSizeAttributeValue as iconSizeDefaultAttributeValue,
	itemGapAttributeValue as itemGapDefaultAttributeValue,
} from './attributes';
import {
	justifyOptions,
} from './helper';
import ABlocksToggleControl from '@Controls/toggleButton';
import GetDeviceType from '@Utils/get-device-type';

const propTypes = {};

export default function Settings(props) {
	const { attributes, setAttributes } = props;
	const {
		justificationAlign,
		titleTypography,
		activeTitleTypography,
		iconSize,
		itemGap,
		showTitle,
		border,
		activeBorder,
		fillColor,
		iconColor,
		titleColor,
		bgColor,
		activeFillColor,
		activeIconColor,
		activeTitleColor,
		activeBGColor,
	} = attributes;
	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={attributes}
					setAttributes={setAttributes}
				>
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Reaction', 'ablocks')}
					>
						<ContentStyleTabs
							content={
								<>
									<ABlocksAlignmentControl
										label={__('Alignment', 'ablocks')}
										attributeName="justificationAlign"
										attributeValue={justificationAlign}
										setAttributes={setAttributes}
										options={[
											{
												label: __( 'left', 'ablocks' ),
												value: 'flex-start',
												icon: 'left',
											},
											{
												label: __( 'center', 'ablocks' ),
												value: 'center',
												icon: 'center',
											},
											{
												label: __( 'right', 'ablocks' ),
												value: 'flex-end',
												icon: 'right',
											},
										]
										}
										isInline={false}
									/>
									<ABlocksToggleControl
										label={__('Show Title', 'ablocks')}
										attributeValue={showTitle}
										setAttributes={setAttributes}
										attributeName="showTitle"
										isResponsive={false}
									/>
									<ABlocksRangeControl
										label={__('Icon Size', 'ablocks')}
										isResponsive={true}
										hasUnit={true}
										attributeName="iconSize"
										attributeValue={iconSize}
										setAttributes={setAttributes}
										unitOptions={[
											{ value: 'px', label: 'px' },
											{ value: 'rem', label: 'rem' },
											{ value: 'em', label: 'em' },
										]}
										min={0}
										max={50}
										step={1}
										isInline={false}
										attributeDefaultValue={
											iconSizeDefaultAttributeValue
										}
									/>
									<ABlocksRangeControl
										label={__('Item Gap', 'ablocks')}
										isResponsive={true}
										hasUnit={true}
										attributeName="itemGap"
										attributeValue={itemGap}
										setAttributes={setAttributes}
										unitOptions={[
											{ value: 'px', label: 'px' },
											{ value: 'rem', label: 'rem' },
											{ value: 'em', label: 'em' },
										]}
										min={0}
										max={50}
										step={1}
										isInline={false}
										attributeDefaultValue={
											itemGapDefaultAttributeValue
										}
									/>
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={__('Color', 'ablocks')}
										attributeName="titleColor"
										attributeValue={titleColor}
										setAttributes={setAttributes}
									/>
									<ABlocksColorControl
										label={__('BG Color', 'ablocks')}
										attributeName="bgColor"
										attributeValue={bgColor}
										setAttributes={setAttributes}
									/>
									<ABlocksColorControl
										label={__(
											'Icon BG Color',
											'ablocks'
										)}
										attributeName="iconColor"
										attributeValue={iconColor}
										setAttributes={setAttributes}
									/>
									<ABlocksColorControl
										label={__(
											'Icon Fill Color',
											'ablocks'
										)}
										attributeName="fillColor"
										attributeValue={fillColor}
										setAttributes={setAttributes}
									/>
									<ABlocksTypography
										label={__('Typography', 'ablocks')}
										attributeName="titleTypography"
										attributeValue={titleTypography}
										setAttributes={setAttributes}
										isResponsive={true}
										attributes={attributes}
									/>
									<ControlLabel
										label={ __( 'Border', 'ablocks' ) }
										isResponsive={false}
										isHeader={true}
									/>
									<ABlocksBorderControl
										attributeName="border"
										attributeValue={border}
										setAttributes={setAttributes}
									/>
								</>
							}
						/>
					</ABlocksPanelBody>

					{ /* Price Settings Tab */}
					<ABlocksPanelBody
						initialOpen={false}
						title={__('Active Reaction Style', 'ablocks')}
					>
						<>
							<ABlocksColorControl
								label={__('Title Color', 'ablocks')}
								attributeName="activeTitleColor"
								attributeValue={activeTitleColor}
								setAttributes={setAttributes}
							/>
							<ABlocksColorControl
								label={__('active BG Color', 'ablocks')}
								attributeName="activeBGColor"
								attributeValue={activeBGColor}
								setAttributes={setAttributes}
							/>
							<ABlocksColorControl
								label={__('Fill Color', 'ablocks')}
								attributeName="activeFillColor"
								attributeValue={activeFillColor}
								setAttributes={setAttributes}
							/>
							<ABlocksColorControl
								label={__('Icon Color', 'ablocks')}
								attributeName="activeIconColor"
								attributeValue={activeIconColor}
								setAttributes={setAttributes}
							/>
							<ABlocksTypography
								label={__('Typography', 'ablocks')}
								attributeName="activeTitleTypography"
								attributeValue={activeTitleTypography}
								setAttributes={setAttributes}
								isResponsive={true}
								attributes={attributes}
							/>
							<ControlLabel
								label={ __( 'Border', 'ablocks' ) }
								isResponsive={false}
								isHeader={true}
							/>
							<ABlocksBorderControl
								attributeName="activeBorder"
								attributeValue={activeBorder}
								setAttributes={setAttributes}
							/>
						</>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
