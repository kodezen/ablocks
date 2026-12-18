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
	button_width as buttonButtonAttribute,
	boxWidth as boxWidthAttribute,
	elementGapAttribute,
} from './attributes';
import ABlocksToggleControl from '@Controls/toggleButton';
import GetDeviceType from '@Utils/get-device-type';

const propTypes = {};
import { gap as gapDefaultAttributeValue } from './attributes';

export default function Settings( props ) {
	const { attributes, setAttributes } = props;
	const {
		reactionUlStyle,
		reactionAlignment,
		reacTitleTypography,
		reacListTypography,
		textShadow,
		textStroke,
		gap,
		reacTitleColor,
		reacListColor,
		nobookmarksColor,
		nobookmarksTypography,
	} = attributes;
	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
				>
					<ABlocksPanelBody
						initialOpen={ true }
						title={ __( 'Reaction List Title', 'ablocks' ) }
					>
						<ContentStyleTabs
							content={
								<>
									<ABlocksAlignmentControl
										label={ __( 'Alignment', 'ablocks' ) }
										attributeName="reactionAlignment"
										options={ [
											{
												value: 'start',
												label: __( 'start', 'ablocks' ),
												icon: 'align-left',
											},
											{
												value: 'center',
												label: __( 'Center', 'ablocks' ),
												icon: 'align-center',
											},
											{
												value: 'end',
												label: __( 'end', 'ablocks' ),
												icon: 'align-right',
											},
										] }
										attributeValue={ reactionAlignment }
										setAttributes={ setAttributes }
										isInline={ false }
									/>
									
									<ABlocksSelectControl
										label={ __( 'List Type', 'ablocks' ) }
										options={ [
											{
												label: __( 'Default', 'ablocks' ),
												value: 'Disc',
											},
											{
												label: __( 'Circle', 'ablocks' ),
												value: 'circle',
											},
											{
												label: __( 'Square', 'ablocks' ),
												value: 'square',
											},
											{
												label: __( 'Decimal', 'ablocks' ),
												value: 'decimal',
											},
											{
												label: __( 'Decimal Leading Zero', 'ablocks' ),
												value: 'decimal-leading-zero',
											},
											{
												label: __( 'Lower Alpha', 'ablocks' ),
												value: 'lower-alpha',
											},
											{
												label: __( 'Upper Alpha', 'ablocks' ),
												value: 'upper-alpha',
											},
											{
												label: __( 'Lower Roman', 'ablocks' ),
												value: 'lower-roman',
											},
											{
												label: __( 'Upper Roman', 'ablocks' ),
												value: 'upper-roman',
											},
											{ label: __( 'None', 'ablocks' ), value: 'none' },
										] }
										isSearch={ true }
										attributeName="reactionUlStyle"
										attributeValue={ reactionUlStyle }
										setAttributes={ setAttributes }
									/>
								</>
							}
							style={
								<>
									<ABlocksColorControl
										label={ __( 'Color', 'ablocks' ) }
										attributeName="reacTitleColor"
										attributeValue={ reacTitleColor }
										setAttributes={ setAttributes }
									/>
									<ABlocksTypography
										label={ __( 'Typography', 'ablocks' ) }
										attributeName="reacTitleTypography"
										attributeValue={ reacTitleTypography }
										setAttributes={ setAttributes }
										isResponsive={ true }
										attributes={ attributes }
									/>
								</>
							}
						/>
					</ABlocksPanelBody>

					{ /* Price Settings Tab */ }
					<ABlocksPanelBody
						initialOpen={ false }
						title={ __( 'Reaction List Style', 'ablocks' ) }
					>
						<>
							<ABlocksColorControl
								label={ __( 'Color', 'ablocks' ) }
								attributeName="reacListColor"
								attributeValue={ reacListColor }
								setAttributes={ setAttributes }
							/>
							<ABlocksTypography
								label={ __( 'Typography', 'ablocks' ) }
								attributeName="reacListTypography"
								attributeValue={ reacListTypography }
								setAttributes={ setAttributes }
								isResponsive={ true }
								attributes={ attributes }
							/>
						</>
					</ABlocksPanelBody>
	                <ABlocksPanelBody
						initialOpen={ false }
						title={ __( 'No bookmarks exist Style', 'ablocks' ) }
					>
						<>
							<ABlocksColorControl
								label={ __( 'Color', 'ablocks' ) }
								attributeName="nobookmarksColor"
								attributeValue={ nobookmarksColor }
								setAttributes={ setAttributes }
							/>
							<ABlocksTypography
								label={ __( 'Typography', 'ablocks' ) }
								attributeName="nobookmarksTypography"
								attributeValue={ nobookmarksTypography }
								setAttributes={ setAttributes }
								isResponsive={ true }
								attributes={ attributes }
							/>
						</>
					</ABlocksPanelBody>					
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
