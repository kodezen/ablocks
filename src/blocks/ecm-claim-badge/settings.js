import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksPanelBody from '@Components/panel-body';
import { __ } from '@wordpress/i18n';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksTypography from '@Controls/typography';
import ABlocksColorControl from '@Controls/color';
import NormalHoverTabs from '@Components/normal-hover-tabs';
import ABlocksRangeControl from '@Controls/range';
import ABlocksTextControl from '@Controls/text';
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
		buttonBorder,
		text,
		padding,
		buttonBackground,
		buttonBackgroundH,
		buttonColor,
		buttonColorH,
		buttonWidth,
		textColor,
		buttonAlignment,
		textTypography,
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
						title={__('Button Setting', 'ablocks')}
					>
						<ABlocksTextControl
							label={__('Badge Text', 'ablocks')}
							attributeName="text"
							attributeValue={text}
							setAttributes={setAttributes}
						/>
						<ABlocksColorControl
							label={__('Badge Fill Color', 'ablocks')}
							attributeValue={attributes?.badgeFillColor}
							attributeName="badgeFillColor"
							setAttributes={setAttributes}
						/>
						<ABlocksTypography
							label={__('Text Typo', 'ablocks')}
							attributeName="textTypography"
							attributeValue={textTypography}
							setAttributes={setAttributes}
							isResponsive={true}
							attributes={attributes}
						/>
						<ABlocksRangeControl
							label={__('Text Gap', 'ablocks')}
							min={0}
							max={100}
							isInline={false}
							isResponsive={true}
							attributeName={'textGap'}
							attributeValue={attributes?.textGap ?? 0}
							hasUnit={true}
							setAttributes={setAttributes}
						/>

						<ABlocksRangeControl
							label={__('Badge Icon Size', 'ablocks')}
							min={0}
							max={400}
							isInline={false}
							isResponsive={true}
							attributeName={'bandageHeight'}
							attributeValue={attributes?.bandageHeight ?? 0}
							hasUnit={true}
							setAttributes={setAttributes}
						/>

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
							]}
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
										label={__('Badge Background', 'ablocks')}
										attributeValue={buttonBackground}
										attributeName="buttonBackground"
										setAttributes={setAttributes}
									/>
									<ABlocksColorControl
										label={__('Text Color', 'ablocks')}
										attributeValue={textColor}
										attributeName="textColor"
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
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
