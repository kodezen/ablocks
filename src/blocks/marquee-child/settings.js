import React from 'react';
import { __ } from '@wordpress/i18n';
import SelectParentBlockButton from '@Components/select-parent-block';
import { InspectorControls } from '@wordpress/block-editor';
import ABlocksPanelBody from '@Components/panel-body';
import ABlocksSelectControl from '@Controls/select';
import ABlocksRangeControl from '@Controls/range';
import { getResponsiveValue } from '@Utils/helper';
import getDeviceType from '@Utils/get-device-type';
import { getAttributeDefaultValue } from '@Global/width/helper';
const propTypes = {};

// Edits the item's existing `_width` attribute (the one the Advanced Width
// control uses, already printed by the global wrapper CSS on both editor and
// frontend). A percentage is measured against the visible marquee box, not the
// track the item sits in (see styling.js). "Full Width" is left out: one item
// as wide as the marquee is better set as 100%.
const itemWidthTypeOptions = [
	{ value: 'default', label: __( 'Default', 'ablocks' ) },
	{ value: 'custom', label: __( 'Custom', 'ablocks' ) },
];
const itemWidthUnitOptions = [
	{ value: 'px', label: 'px' },
	{ value: '%', label: '%' },
	{ value: 'em', label: 'em' },
	{ value: 'rem', label: 'rem' },
	{ value: 'vw', label: 'vw' },
];
const widthDefaultValue = getAttributeDefaultValue( true );

export default function Settings( props ) {
	const { attributes, setAttributes } = props;
	const { _width = {} } = attributes;
	const deviceType = getDeviceType();

	const isCustomWidth =
		getResponsiveValue( _width, 'widthType', deviceType ) === 'custom';
	// A unit equal to the attribute default ('%') isn't stored, so resolve it
	// against the defaults.
	const isPercentUnit =
		getResponsiveValue(
			{ ...widthDefaultValue, ..._width },
			'customWidthUnit',
			deviceType
		) === '%';

	const hasCustomWidthType = ( width ) =>
		Object.keys( width || {} ).some(
			( key ) =>
				key.startsWith( 'widthType' ) && width[ key ] === 'custom'
		);

	// `_width.customWidthUnit` defaults to '%'. Keep px as the starting unit
	// when Custom is first chosen (as before % was offered); a unit the user
	// picks afterwards, % included, is kept.
	const setWidthAttributes = ( newAttributes ) => {
		const width = newAttributes?._width;
		if (
			width &&
			! hasCustomWidthType( _width ) &&
			hasCustomWidthType( width ) &&
			( ! width.customWidthUnit || width.customWidthUnit === '%' )
		) {
			setAttributes( {
				_width: { ...width, customWidthUnit: 'px' },
			} );
			return;
		}
		setAttributes( newAttributes );
	};

	return (
		<InspectorControls>
			<ABlocksPanelBody>
				<div className="ablocks-modal-triger">
					<div className="ablocks-modal-triger-area">
						<p className="ablocks-modal-triger-area__title">
							{ __( 'Explore Marquee Options', 'ablocks' ) }
						</p>
						<span className="ablocks-modal-triger-area__title--des">
							{ __(
								'Marquee blocks settings for customizing marquee effortlessly.',
								'ablocks'
							) }
						</span>
					</div>
					<SelectParentBlockButton clientId={ props?.clientId } />
				</div>
			</ABlocksPanelBody>
			<ABlocksPanelBody
				title={ __( 'Layout', 'ablocks' ) }
				initialOpen={ true }
			>
				<ABlocksSelectControl
					label={ __( 'Width', 'ablocks' ) }
					isResponsive={ true }
					options={ itemWidthTypeOptions }
					attributeName="_width"
					attributeObjectKey="widthType"
					attributeValue={ _width }
					setAttributes={ setWidthAttributes }
				/>
				{ isCustomWidth && (
					<ABlocksRangeControl
						label={ __( 'Custom Width', 'ablocks' ) }
						isResponsive={ true }
						isInline={ false }
						hasUnit={ true }
						unitOptions={ itemWidthUnitOptions }
						unitDefaultValue="px"
						min={ 0 }
						max={ isPercentUnit ? 100 : 1000 }
						attributeName="_width"
						attributeObjectKey="customWidth"
						attributeValue={ _width }
						attributeDefaultValue={ widthDefaultValue }
						setAttributes={ setWidthAttributes }
						autoSyncRange={ true }
					/>
				) }
				<p className="components-base-control__help">
					{ __(
						'Sets the width of this marquee item. Keep the blocks inside it at their default width to avoid extra space between items.',
						'ablocks'
					) }
				</p>
			</ABlocksPanelBody>
		</InspectorControls>
	);
}

Settings.propTypes = propTypes;
