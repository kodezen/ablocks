import React from 'react';
import { __ } from '@wordpress/i18n';
import SelectParentBlockButton from '@Components/select-parent-block';
import Separator from '@Components/separator';
import { InspectorControls } from '@wordpress/block-editor';
import ABlockLinkControl from '@Controls/link-control';
import ABlocksTextControl from '@Controls/text';
import ABlocksPanelBody from '@Components/panel-body';
import ABlocksToggleControl from '@Controls/toggleButton';
import ABlocksSelectControl from '@Controls/select';
import ABlocksRangeControl from '@Controls/range';
import ContentStyleTabs from '@Components/content-style-tabs';
import ABlocksIconUploader from '@Controls/icon-upload';
import ABlocksIconStyleSettings from '@Controls/icon-upload/settings';
import { iconSpace as iconSpaceDefaultAttributeValue } from './attributes';
const propTypes = {};

export default function Settings( props ) {
	const { attributes, setAttributes } = props;

	const { link, label, hasLink, showIcon, iconPosition, iconSpace } =
		attributes;
	return (
		<React.Fragment>
			<InspectorControls>
				<ABlocksPanelBody>
					<div className="ablocks-modal-triger">
						<div className="ablocks-modal-triger-area">
							<p className="ablocks-modal-triger-area__title">
								{ __(
									'Explore Menu Blocks Options',
									'ablocks'
								) }
							</p>
							<span className="ablocks-modal-triger-area__title--des">
								{ __(
									'Access the Menu block setting to customize menus for easy navigation.',
									'ablocks'
								) }
							</span>
						</div>
						<SelectParentBlockButton clientId={ props?.clientId } />
					</div>
				</ABlocksPanelBody>
				<Separator />
				<ABlocksPanelBody
					initialOpen={ true }
					title={ __( 'Menu Item', 'ablocks' ) }
				>
					<React.Fragment>
						<ABlocksTextControl
							label={ __( 'Label', 'ablocks' ) }
							attributeName="label"
							attributeValue={ label }
							setAttributes={ setAttributes }
							isInline={ false }
						/>
						<ABlocksToggleControl
							label={ __( 'Enable Link', 'ablocks' ) }
							attributeValue={ hasLink }
							setAttributes={ setAttributes }
							attributeName="hasLink"
							isResponsive={ false }
						/>
						{ hasLink && (
							<ABlockLinkControl
								label={ __( 'Link', 'ablocks' ) }
								attributeName="link"
								attributeValue={ link }
								setAttributes={ setAttributes }
							/>
						) }
					</React.Fragment>
				</ABlocksPanelBody>
				<ABlocksPanelBody
					initialOpen={ false }
					title={ __( 'Icon', 'ablocks' ) }
				>
					<ABlocksToggleControl
						label={ __( 'Show Icon', 'ablocks' ) }
						attributeValue={ showIcon }
						setAttributes={ setAttributes }
						attributeName="showIcon"
						isResponsive={ false }
					/>
					{ showIcon && (
						<ContentStyleTabs
							content={
								<>
									<ABlocksIconUploader
										label={ __( 'Icon', 'ablocks' ) }
										attributes={ attributes }
										setAttributes={ setAttributes }
									/>
									<ABlocksSelectControl
										label={ __(
											'Icon position',
											'ablocks'
										) }
										options={ [
											{
												label: __(
													'Before',
													'ablocks'
												),
												value: 'left',
											},
											{
												label: __(
													'After',
													'ablocks'
												),
												value: 'right',
											},
										] }
										isResponsive={ false }
										attributeValue={
											iconPosition || 'left'
										}
										attributeName="iconPosition"
										setAttributes={ setAttributes }
									/>
									<ABlocksRangeControl
										label={ __(
											'Icon spacing',
											'ablocks'
										) }
										min={ 0 }
										max={ 100 }
										hasUnit={ true }
										isInline={ false }
										isResponsive={ true }
										attributeName="iconSpace"
										attributeValue={ iconSpace }
										setAttributes={ setAttributes }
										attributeObjectKey="value"
										attributeDefaultValue={
											iconSpaceDefaultAttributeValue
										}
										unitOptions={ [
											{ value: 'px', label: 'px' },
											{ value: 'rem', label: 'rem' },
											{ value: 'em', label: 'em' },
										] }
									/>
								</>
							}
							style={
								<ABlocksIconStyleSettings
									label={ __( 'Icon', 'ablocks' ) }
									attributes={ attributes }
									setAttributes={ setAttributes }
									isHoverColor={ true }
								/>
							}
						/>
					) }
				</ABlocksPanelBody>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
