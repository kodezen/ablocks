import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksPanelBody from '@Components/panel-body';
import { __ } from '@wordpress/i18n';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksTextControl from '@Controls/text';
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
		padding,
		buttonBackgroundH,
		buttonColorH,
		buttonBorder,
		buttonBackground,
		buttonColor,
		buttonTypography,
		buttonAlignment,
		badgeSize,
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
								'Upvote Text',
								'ablocks'
							)}
							attributeName="text"
							attributeValue={text}
							setAttributes={setAttributes}
							disableDynamicContent={false}
						/>

					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={false}
						title={__('Upvote Button Style', 'ablocks')}
					>
						<ABlocksAlignmentControl
							label={__('Alignment', 'ablocks')}
							attributeName="buttonAlignment"
							attributeValue={buttonAlignment}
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
										attributeValue={padding}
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
							attributeValue={buttonBorder}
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
						initialOpen={false}
						title={__('Badge Style', 'ablocks')}
					>
						<ABlocksRangeControl
							label={__('Badge Size', 'ablocks')}
							min={0}
							max={100}
							isInline={false}
							hasUnit={true}
							attributeName={'badgeSize'}
							attributeValue={badgeSize || 0}
							setAttributes={setAttributes}
						/>
						<ABlocksColorControl
							label={__('Fill Color', 'ablocks')}
							attributeValue={attributes?.badgeFillColor}
							attributeName="badgeFillColor"
							setAttributes={setAttributes}
						/>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
