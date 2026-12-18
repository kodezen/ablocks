import React from 'react';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksToggleControl from '@Controls/toggleButton';
import ABlocksTextControl from '@Controls/text';
import ABlocksPanelBody from '@Components/panel-body';
import { __ } from '@wordpress/i18n';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksColorControl from '@Controls/color';
import NormalHoverTabs from '@Components/normal-hover-tabs';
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
		upvoteBorder,
		padding,
		upvoteBackgroundH,
		upvoteColorH,
		countAlignment,
		show_label,
		show_icon,
		label_single,
		label_plural,
		wrapper_class,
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
						title={__('Content Setting', 'ablocks')}
					>
						<ABlocksTextControl
							label={__('Wrapper Class', 'ablocks')}
							attributeName="wrapper_class"
							attributeValue={wrapper_class}
							setAttributes={setAttributes}
						/>
						<Separator />
						<ABlocksToggleControl
							label={__('Show Icon', 'ablocks')}
							attributeName="show_icon"
							attributeValue={show_icon}
							setAttributes={setAttributes}
							isResponsive={false}
						/>
						<ABlocksToggleControl
							label={__('Show Label', 'ablocks')}
							attributeName="show_label"
							attributeValue={show_label}
							setAttributes={setAttributes}
							isResponsive={false}
						/>
						{show_label && (
							<>
								<ABlocksTextControl
									label={__('Label (Single)', 'ablocks')}
									attributeName="label_single"
									attributeValue={label_single}
									setAttributes={setAttributes}
								/>
								<ABlocksTextControl
									label={__('Label (Plural)', 'ablocks')}
									attributeName="label_plural"
									attributeValue={label_plural}
									setAttributes={setAttributes}
								/>
							</>
						)}
					</ABlocksPanelBody>
					<ABlocksPanelBody
						initialOpen={false}
						title={__('Upvote Count Setting', 'ablocks')}
					>

						<ABlocksAlignmentControl
							label={__('Alignment', 'ablocks')}
							attributeName="countAlignment"
							attributeValue={countAlignment}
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
						<>
							<ABlocksColorControl
								label={__('Color', 'ablocks')}
								attributeValue={attributes?.upvoteNumberColor}
								attributeName="upvoteNumberColor"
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
