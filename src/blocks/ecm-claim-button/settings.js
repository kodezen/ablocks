import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksTextControl from '@Controls/text';
import ABlocksPanelBody from '@Components/panel-body';
import { __ } from '@wordpress/i18n';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksTypography from '@Controls/typography';
import ABlocksColorControl from '@Controls/color';
import NormalHoverTabs from '@Components/normal-hover-tabs';
import ABlocksRangeControl from '@Controls/range';
import ABlocksAlignmentControl from '@Controls/alignment';
import ABlocksBorderControl from '@Controls/border';
import ControlLabel from '@Components/control-label';
import ABlocksDimensions from '@Controls/dimensions';
import ABlocksBoxShadowControl from '@Controls/box-shadow';
import Separator from '@Components/separator';

const propTypes = {};

export default function Settings(props) {
	const { attributes, setAttributes } = props;
	const {
		text,
		buttonBorder,
		padding,
		buttonBackground,
		buttonBackgroundH,
		buttonColor,
		buttonColorH,
		buttonTypography,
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
						title={__('Content', 'ablocks')}
					>

						<ABlocksTextControl
							label={__(
								'Claim Button Text',
								'ablocks'
							)}
							attributeName="text"
							attributeValue={text}
							setAttributes={setAttributes}
							disableDynamicContent={false}
						/>

						<ABlocksAlignmentControl
							label={__('Alignment', 'ablocks')}
							attributeName="listAlignment"
							attributeValue={attributes?.listAlignment}
							setAttributes={setAttributes}
							options={[
								{ label: __( 'left', 'ablocks' ), value: 'flex-start', icon: 'left' },
								{ label: __( 'center', 'ablocks' ), value: 'center', icon: 'center' },
								{ label: __( 'right', 'ablocks' ), value: 'flex-end', icon: 'right' },
							]}
							isInline={false}
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={false}
						title={__('Button Style', 'ablocks')}
					>
						<ABlocksTypography
							label={__('Typography', 'ablocks')}
							attributeName="buttonTypography"
							attributeValue={buttonTypography}
							setAttributes={setAttributes}
							isResponsive={true}
							attributes={attributes}
						/>
						<Separator />
						<ControlLabel
							label={ __( 'Color', 'ablocks' ) }
							isHeader={true}
							isResponsive={false}
						/>
						<NormalHoverTabs
							normal={
								<>
									<ABlocksColorControl
										label={__('Background', 'ablocks')}
										attributeValue={buttonBackground}
										attributeName="buttonBackground"
										setAttributes={setAttributes}
									/>
									<ABlocksColorControl
										label={__('Color', 'ablocks')}
										attributeValue={buttonColor}
										attributeName="buttonColor"
										setAttributes={setAttributes}
									/>
									<Separator />
									<ControlLabel
										label={ __( 'Padding', 'ablocks' ) }
										isHeader={true}
										isResponsive={false}
									/>
									<ABlocksDimensions
										label={__('Padding', 'ablocks')}
										isResponsive={true}
										attributeName="padding"
										attributeValue={padding || {}}
										setAttributes={setAttributes}
									/>
								</>
							}
							hover={
								<>
									<ABlocksColorControl
										label={__(
											'Background Hover',
											'ablocks'
										)}
										attributeValue={buttonBackgroundH}
										attributeName="buttonBackgroundH"
										setAttributes={setAttributes}
									/>
									<ABlocksColorControl
										label={__('Color Hover', 'ablocks')}
										attributeValue={buttonColorH}
										attributeName="buttonColorH"
										setAttributes={setAttributes}
									/>
								</>
							}
						/>
						<Separator />
						<ControlLabel
							label={ __( 'Border', 'ablocks' ) }
							isResponsive={false}
							isHeader={true}
						/>
						<ABlocksBorderControl
							attributeName="buttonBorder"
							attributeValue={buttonBorder || {}}
							setAttributes={setAttributes}
						/>
						<Separator />
						<ControlLabel
							label={ __( 'Box shadow', 'ablocks' ) }
							isHeader={true}
							isResponsive={false}
						/>
						<ABlocksBoxShadowControl
							label={__('Box shadow', 'ablocks')}
							attributeName="boxShadow"
							attributeValue={attributes?.boxShadow}
							setAttributes={setAttributes}
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Pending Badge', 'ablocks')}
					>
						<ABlocksColorControl
							label={__('Fill Color', 'ablocks')}
							attributeValue={attributes?.pendingBadgeFillColor}
							attributeName="pendingBadgeFillColor"
							setAttributes={setAttributes}
						/>
						<Separator />
						<ABlocksRangeControl
							label={__('Size', 'ablocks')}
							attributeName="pendingBadgeSize"
							attributeValue={attributes?.pendingBadgeSize || 0}
							setAttributes={setAttributes}
							isResponsive={true}
							hasUnit={true}
							isInline={false}
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Confirmation Badge', 'ablocks')}
					>
						<ABlocksColorControl
							label={__('Fill Color', 'ablocks')}
							attributeValue={attributes?.confirmationBandageFillColor}
							attributeName="confirmationBandageFillColor"
							setAttributes={setAttributes}
						/>
						<Separator />
						<ABlocksRangeControl
							label={__('Size', 'ablocks')}
							attributeName="confirmationBandageSize"
							attributeValue={attributes?.confirmationBandageSize || 0}
							setAttributes={setAttributes}
							isResponsive={true}
							hasUnit={true}
							isInline={false}
						/>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
