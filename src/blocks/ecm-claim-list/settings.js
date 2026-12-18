import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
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
import ContentStyleTabs from '@Components/content-style-tabs';
import ABlocksTextControl from '@Controls/text';
import ABlocksDimensions from '@Controls/dimensions';
import ABlocksBoxShadowControl from '@Controls/box-shadow';
import ABlocksTextShadow from '@Controls/textShadow';
import ABlocksTextStroke from '@Controls/textStroke';
import ABlocksSelectControl from '@Controls/select';
import Separator from '@Components/separator';
import { useSelect } from '@wordpress/data';
import {
	button_width as buttonButtonAttribute,
	boxWidth as boxWidthAttribute,
	elementGapAttribute,
} from './attributes';
import ABlocksToggleControl from '@Controls/toggleButton';
import GetDeviceType from '@Utils/get-device-type';

const propTypes = {};

export default function Settings(props) {
	const { attributes, setAttributes } = props;
	const {
		listWidth,
		listAlignment,
		listBackground,
		listPadding,
		listBorder,
		listBoxShadow
	} = attributes;

	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={attributes}
					setAttributes={setAttributes}
				>
					{ /* General Settings Tab */}
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Content', 'ablocks')}
					>
						<ContentStyleTabs
							content={
								<>
									<ABlocksTextControl
										label={__('Not Found Text', 'ablocks')}
										attributeName="not_found_text"
										attributeValue={attributes?.not_found_text}
										setAttributes={setAttributes}
									/>
									<ABlocksSelectControl
										label={__('List Style', 'ablocks')}
										attributeName="listStyle"
										attributeValue={attributes?.listStyle}
										setAttributes={setAttributes}
										options={[
											{ label: __( 'None', 'ablocks' ), value: 'none' },
											{ label: __( 'Disc', 'ablocks' ), value: 'disc' },
											{ label: __( 'Circle', 'ablocks' ), value: 'circle' },
											{ label: __( 'Square', 'ablocks' ), value: 'square' },
										]}
									/>

									<ABlocksRangeControl
										label={__('Width', 'ablocks')}
										min={0}
										max={100}
										isInline={false}
										isResponsive={true}
										attributeName={'listWidth'}
										attributeValue={listWidth}
										hasUnit={true}
										setAttributes={setAttributes}
									/>
									<ABlocksAlignmentControl
										label={__('Alignment', 'ablocks')}
										attributeName="listAlignment"
										attributeValue={listAlignment}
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
										label={ __( 'Padding', 'ablocks' ) }
										isHeader={true}
										isResponsive={false}
									/>
									<ABlocksDimensions
										label={__('List Padding', 'ablocks')}
										isResponsive={true}
										attributeName="listPadding"
										attributeValue={listPadding}
										setAttributes={setAttributes}
									/>
									<Separator />
									<ControlLabel
										label={ __( 'Border', 'ablocks' ) }
										isResponsive={false}
										isHeader={true}
									/>
									<ABlocksBorderControl
										attributeName="listBorder"
										attributeValue={listBorder}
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
										attributeName="listBoxShadow"
										attributeValue={listBoxShadow}
										setAttributes={setAttributes}
									/>
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={__('Background', 'ablocks')}
										attributeValue={listBackground}
										attributeName="listBackground"
										setAttributes={setAttributes}
									/>
								</>
							}
						/>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Content Title', 'ablocks')}
					>
						<>
							<ABlocksColorControl
								label={__('Color', 'ablocks')}
								attributeName="titleColor"
								attributeValue={attributes?.titleColor}
								setAttributes={setAttributes}
							/>
							<ABlocksTypography
								label={__(
									'Typography',
									'ablocks'
								)}
								attributeName="titleTypography"
								attributeValue={attributes?.titleTypography}
								setAttributes={setAttributes}
								isResponsive={true}
								attributes={attributes}
							/>
							<ABlocksTextShadow
								label={__(
									'Text Shadow',
									'ablocks'
								)}
								attributeName="titleTextShadow"
								attributeValue={attributes?.titleTextShadow}
								setAttributes={setAttributes}
								isResponsive={false}
							/>
							<ABlocksTextStroke
								label={__(
									'Text Stroke',
									'ablocks'
								)}
								attributeName="titleTextStroke"
								attributeValue={attributes?.titleTextStroke || ''}
								setAttributes={setAttributes}
								isResponsive={true}
							/>
						</>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Content Descriptions', 'ablocks')}
					>
						<>
							<ABlocksColorControl
								label={__('Color', 'ablocks')}
								attributeName="desColor"
								attributeValue={attributes?.desColor}
								setAttributes={setAttributes}
							/>
							<ABlocksTypography
								label={__(
									'Typography',
									'ablocks'
								)}
								attributeName="desTypography"
								attributeValue={attributes?.desTypography}
								setAttributes={setAttributes}
								isResponsive={true}
								attributes={attributes}
							/>
							<ABlocksTextShadow
								label={__(
									'Text Shadow',
									'ablocks'
								)}
								attributeName="desTextShadow"
								attributeValue={attributes?.desTextShadow}
								setAttributes={setAttributes}
								isResponsive={false}
							/>
							<ABlocksTextStroke
								label={__(
									'Text Stroke',
									'ablocks'
								)}
								attributeName="desTextStroke"
								attributeValue={attributes?.desTextStroke || ''}
								setAttributes={setAttributes}
								isResponsive={true}
							/>
						</>
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={true}
						title={__('Not Found Text', 'ablocks')}
					>
						<>
						<ABlocksAlignmentControl
								label={__('Alignment', 'ablocks')}
								attributeName="notFoundAlignment"
								attributeValue={attributes?.notFoundAlignment}
								setAttributes={setAttributes}
								options={[
									{
										label: __( 'left', 'ablocks' ),
										value: 'left',
										icon: 'left',
									},
									{
										label: __( 'center', 'ablocks' ),
										value: 'center',
										icon: 'center',
									},
									{
										label: __( 'right', 'ablocks' ),
										value: 'right',
										icon: 'right',
									},
								]}
								isInline={false}
						/>
							<ABlocksColorControl
								label={__('Color', 'ablocks')}
								attributeName="notFoundColor"
								attributeValue={attributes?.notFoundColor}
								setAttributes={setAttributes}
							/>
							<ABlocksTypography
								label={__(
									'Typography',
									'ablocks'
								)}
								attributeName="notFoundTypography"
								attributeValue={attributes?.notFoundTypography}
								setAttributes={setAttributes}
								isResponsive={true}
								attributes={attributes}
							/>
						</>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
