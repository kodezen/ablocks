import React from 'react';
import { __ } from '@wordpress/i18n';
import ABlocksPanelBody from '@Components/panel-body';
import InspectorTabs from '@Components/inspector-tabs';
import ABlocksToggleControl from '@Controls/toggleButton';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksSelectControl from '@Controls/select';
import ABlocksRangeControl from '@Controls/range';

import getDeviceType from '@Utils/get-device-type';
import { getUnit } from '@Controls/range/helper';
import { marqueeDirectionOptions, isVerticalDirection } from './helper';
import { marqueeHeight as marqueeHeightAttribute } from './attributes';

const propTypes = {};

export default function Settings( props ) {
	const { attributes, setAttributes } = props;
	const {
		pauseOnHover,
		marqueeDirection,
		marqueeSpeed,
		loop,
		loopCount,
		gap,
		enableShadow,
		marqueeHeight,
	} = attributes;

	const deviceType = getDeviceType();
	const heightUnit =
		getUnit( {
			attributeValue: marqueeHeight,
			attributeObjectKey: 'value',
			unitDefaultValue: 'px',
			device: deviceType,
		} ) || 'px';

	return (
		<React.Fragment>
			<InspectorControls>
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
					docs_url={
						'https://ablocks.pro/docs/ablocks-marquee-block/'
					}
				>
					<ABlocksPanelBody
						title={ __( 'Marquee', 'ablocks' ) }
						initialOpen={ true }
					>
						<ABlocksSelectControl
							label={ __( 'Marquee Direction', 'ablocks' ) }
							options={ marqueeDirectionOptions }
							isSearch={ false }
							attributeName="marqueeDirection"
							attributeValue={ marqueeDirection }
							setAttributes={ setAttributes }
							isInline={ false }
						/>
						{ isVerticalDirection( marqueeDirection ) && (
							<ABlocksRangeControl
								label={ __( 'Height', 'ablocks' ) }
								attributeName="marqueeHeight"
								attributeObjectKey="value"
								attributeValue={ marqueeHeight }
								setAttributes={ setAttributes }
								isResponsive={ true }
								isInline={ false }
								hasUnit={ true }
								unitOptions={ [
									{ value: 'px', label: 'px' },
									{ value: 'vh', label: 'vh' },
									{ value: 'em', label: 'em' },
									{ value: 'rem', label: 'rem' },
								] }
								min={ 0 }
								max={ heightUnit === 'px' ? 1000 : 100 }
								attributeDefaultValue={ marqueeHeightAttribute }
								autoSyncRange={ true }
							/>
						) }
						<ABlocksRangeControl
							label={ __( 'Gap', 'ablocks' ) }
							attributeName="gap"
							attributeValue={ gap }
							setAttributes={ setAttributes }
							isResponsive={ true }
							min={ 0 }
							max={ 100 }
							step={ 1 }
							isInline={ false }
							autoSyncRange={ true }
						/>
						<ABlocksToggleControl
							label={ __( 'Pause On Hover', 'ablocks' ) }
							attributeName="pauseOnHover"
							attributeValue={ pauseOnHover }
							setAttributes={ setAttributes }
							isResponsive={ false }
							allowDeselect={ false }
						/>
						<ABlocksToggleControl
							label={ __( 'Enable Shadow', 'ablocks' ) }
							attributeName="enableShadow"
							attributeValue={ enableShadow }
							setAttributes={ setAttributes }
							isResponsive={ false }
							allowDeselect={ false }
						/>
						<u
							style={ {
								paddingBottom: '20px',
								display: 'block',
							} }
						>
							<i>
								{ __(
									'These feature will only works in frontend',
									'ablocks'
								) }
							</i>
						</u>
						<ABlocksToggleControl
							label={ __( 'Loop', 'ablocks' ) }
							attributeName="loop"
							attributeValue={ loop }
							setAttributes={ setAttributes }
							isResponsive={ false }
							allowDeselect={ false }
						/>
						{ loop && (
							<ABlocksRangeControl
								label={ __( 'Loop Count', 'ablocks' ) }
								attributeName="loopCount"
								attributeValue={ loopCount }
								setAttributes={ setAttributes }
								min={ 1 }
								max={ 200 }
								step={ 1 }
								isInline={ false }
								isResponsive={ false }
							/>
						) }
						<ABlocksRangeControl
							label={ __(
								'Speed (Fast To Slow)(ms)',
								'ablocks'
							) }
							attributeName="marqueeSpeed"
							attributeValue={ marqueeSpeed }
							setAttributes={ setAttributes }
							min={ 0 }
							max={ 50 }
							step={ 1 }
							isInline={ false }
							isResponsive={ false }
						/>
					</ABlocksPanelBody>
				</InspectorTabs>
			</InspectorControls>
		</React.Fragment>
	);
}

Settings.propTypes = propTypes;
