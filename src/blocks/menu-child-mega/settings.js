import React from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import ABlocksRangeControl from '@Controls/range';
import ABlocksToggleControl from '@Controls/toggleButton';
import ABlocksColorControl from '@Controls/color';
import ABlocksBorderControl from '@Controls/border';
import ABlocksDimensions from '@Controls/dimensions';
import ControlLabel from '@Components/control-label';
import Separator from '@Components/separator';
import ABlocksControlNote from '@Components/ABlocksControlNote';
import ABlocksPanelBody from '@Components/panel-body';
import GetDeviceType from '@Utils/get-device-type';
import SelectParentBlockButton from '@Components/select-parent-block';
const propTypes = {};
const defaultProps = {};
import {
	width as widthDefaultValueAttribute,
	positionX as positionXDefaultValueAttribute,
	contentWidth as contentWidthDefaultValueAttribute,
} from './attributes';
import {
	getMaxValueForUnit,
	getMinValueForUnit,
	PositionGetMaxValueForUnit,
	getPositionMinValueForUnit,
} from './helper';

export default function Settings( props ) {
	const { attributes, setAttributes, layout } = props;
	const {
		fullWidth,
		contentWidth,
		positionX,
		width,
		height,
		background,
		border,
		padding,
		margin,
	} = attributes;

	const deviceType = GetDeviceType();
	const widthUnit = width[ 'valueUnit' + deviceType ] || '%';
	const positionXUnit = positionX[ 'valueUnit' + deviceType ] || '%';
	const contentWidthUnit = contentWidth?.[ 'valueUnit' + deviceType ] || 'px';
	// Measured in the canvas by full-width.js (content box of the panel).
	const actualContentWidth = fullWidth && layout ? layout.contentWidth : null;
	// The range control cannot be emptied by clearing its input, so emptying
	// Content Width (back to lining up with the menu's container, or to the
	// wider device's value) needs its own action.
	const hasContentWidth =
		contentWidth?.[ 'value' + deviceType ] !== '' &&
		contentWidth?.[ 'value' + deviceType ] !== undefined;
	const resetContentWidth = () =>
		setAttributes( {
			contentWidth: {
				...contentWidth,
				[ 'value' + deviceType ]: '',
				[ 'valueUnit' + deviceType ]: deviceType ? '' : 'px',
			},
		} );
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
				<ABlocksPanelBody
					title={ __( 'Mega Menu', 'ablocks' ) }
					initialOpen={ true }
				>
					<ABlocksToggleControl
						label={ __( 'Full Width', 'ablocks' ) }
						isResponsive={ false }
						attributeName="fullWidth"
						attributeValue={ fullWidth }
						setAttributes={ setAttributes }
					/>
					{ fullWidth ? (
						<>
							<ABlocksRangeControl
								label={ __( 'Content Width', 'ablocks' ) }
								min={ 0 }
								max={ getMaxValueForUnit( contentWidthUnit ) }
								hasUnit={ true }
								unitOptions={ [
									{ value: 'px', label: 'px' },
									{ value: '%', label: '%' },
									{ value: 'vw', label: 'vw' },
								] }
								isInline={ false }
								isResponsive={ true }
								attributeName="contentWidth"
								attributeValue={ contentWidth }
								setAttributes={ setAttributes }
								attributeDefaultValue={
									contentWidthDefaultValueAttribute
								}
							/>
							<div
								className="ablocks-menu-child-mega__content-width-meta"
								style={ {
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'space-between',
									gap: '8px',
									marginBottom: '12px',
								} }
							>
								{ actualContentWidth !== null && (
									<span className="ablocks-control-field-description ablocks-menu-child-mega__actual-width">
										{ sprintf(
											/* translators: %s: width in pixels */
											__(
												'Actual width: %spx',
												'ablocks'
											),
											Math.round( actualContentWidth )
										) }
									</span>
								) }
								{ hasContentWidth && (
									<Button
										variant="link"
										className="ablocks-menu-child-mega__content-width-reset"
										onClick={ resetContentWidth }
									>
										{ __( 'Reset', 'ablocks' ) }
									</Button>
								) }
							</div>
							<ABlocksControlNote
								note={ __(
									"The panel spans the full window width. Its content stays within Content Width, or lines up with the menu's container when Content Width is empty. Use Panel Style › Background to color the whole width.",
									'ablocks'
								) }
							/>
						</>
					) : (
						<ABlocksRangeControl
							label={ __( 'Width', 'ablocks' ) }
							min={ getMinValueForUnit( widthUnit ) }
							max={ getMaxValueForUnit( widthUnit ) }
							unitValue={ width }
							hasUnit={ true }
							isInline={ false }
							isResponsive={ true }
							attributeName="width"
							attributeValue={ width }
							setAttributes={ setAttributes }
							attributeDefaultValue={ widthDefaultValueAttribute }
						/>
					) }
					<ABlocksRangeControl
						label={ __( 'height', 'ablocks' ) }
						min={ 0 }
						max={ 1000 }
						unitValue={ width }
						unitOptions={ [
							{
								value: 'px',
								label: 'px',
							},
							{
								value: 'em',
								label: 'em',
							},
							{
								value: 'rem',
								label: 'rem',
							},
							{
								value: 'vw',
								label: 'vw',
							},
						] }
						hasUnit={ true }
						isInline={ false }
						isResponsive={ true }
						attributeName="height"
						attributeValue={ height }
						setAttributes={ setAttributes }
					/>
					{ ! fullWidth && (
						<ABlocksRangeControl
							label={ __( 'PositionX', 'ablocks' ) }
							min={ getPositionMinValueForUnit( positionXUnit ) }
							max={ PositionGetMaxValueForUnit( positionXUnit ) }
							unitValue={ positionX }
							hasUnit={ true }
							isInline={ false }
							isResponsive={ true }
							attributeName="positionX"
							attributeValue={ positionX }
							setAttributes={ setAttributes }
							attributeDefaultValue={
								positionXDefaultValueAttribute
							}
						/>
					) }
				</ABlocksPanelBody>
				<ABlocksPanelBody
					title={ __( 'Panel Style', 'ablocks' ) }
					initialOpen={ false }
				>
					<ABlocksColorControl
						label={ __( 'Background', 'ablocks' ) }
						isGradient={ true }
						attributeName="background"
						attributeValue={ background }
						setAttributes={ setAttributes }
					/>
					<Separator />
					<ControlLabel
						label={ __( 'Border', 'ablocks' ) }
						isResponsive={ false }
					/>
					<ABlocksBorderControl
						attributeName="border"
						attributeValue={ border }
						setAttributes={ setAttributes }
					/>
					<Separator />
					<ABlocksDimensions
						label={ __( 'Padding', 'ablocks' ) }
						isResponsive={ true }
						attributeName="padding"
						attributeValue={ padding }
						setAttributes={ setAttributes }
					/>
					<ABlocksDimensions
						label={ __( 'Margin', 'ablocks' ) }
						isResponsive={ true }
						attributeName="margin"
						attributeValue={ margin }
						setAttributes={ setAttributes }
					/>
				</ABlocksPanelBody>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
Settings.defaultProps = defaultProps;
