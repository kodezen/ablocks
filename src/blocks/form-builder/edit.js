import React, { useEffect, useMemo } from 'react';
import Settings from './settings';
import Render from './render';
import CSSGenerator from '@Utils/css-generator';
import { useSelect } from '@wordpress/data';
import { VariationPicker } from './variationPicker';
import CSSGenerator2 from '@Utils/css-generator2';
import {
	getWrapperCSS as getIconWrapperCSS,
	getWrapperHoverCSS as getIconWrapperHoverCSS,
	getElementImageCSS as getIconElementImageCSS,
	getElementImageHoverCSS as getIconElementImageHoverCSS,
} from '@Controls/icon-upload/helper';
import {
	getRowColumnDisplayCss,
	getLabelCSS,
	getHelperTextCSS,
	getInputPlaceholderCSS,
	getInputCSS,
	getInputHoverCSS,
	getFieldCSS,
	getSubmitButtonCSS,
	getSubmitButtonHoverCSS,
	getSubmitButtonIconLayoutCSS,
	getSubmitButtonIconCSS,
	getAlignmentButtonCSS,
	getChildBlockPositionCSS,
	getMultiStepAppenderRemove,
	getInputFocusCSS,
	getIconPositionCSS,
	getNevigetorCSS,
	getNavigatorSpacingCSS,
	getErrorStylesCSS,
	getSuccessStylesCSS,
	getSuccessErrorCommonStylesCSS,
} from './styling';

export default function Edit( props ) {
	const { isSelected, attributes, setAttributes, clientId } = props;
	const { block_id } = attributes;
	useEffect( () => {
		if ( ! block_id || block_id !== clientId ) {
			setAttributes( {
				block_id: clientId,
			} );
		}
		// Save Version
		if ( ! attributes?.blockVersion ) {
			setAttributes( { blockVersion: 2 } );
		}
	}, [ block_id, clientId ] );

	// eslint-disable-next-line
	const { blockParents } = useSelect( ( select ) => {
		const coreBlockEditor = select( 'core/block-editor' );
		return {
			blockParents: coreBlockEditor?.getBlockParents( clientId ),
			hasChildBlocks:
				coreBlockEditor?.getBlockOrder( clientId ).length > 0,
		};
	} );
	const generatedCSS = useMemo( () => {
		let cssGenerator = null;
		if ( cssGenerator ) {
			if (
				attributes?.blockVersion === 2 &&
				! ( cssGenerator instanceof CSSGenerator2 )
			) {
				cssGenerator = new CSSGenerator2( attributes, clientId ); // Create new instance of v2 if needed
			} else if (
				attributes?.blockVersion !== 2 &&
				! ( cssGenerator instanceof CSSGenerator )
			) {
				cssGenerator = new CSSGenerator( attributes, clientId ); // Create new instance of v1 if needed
			}
		} else {
			// No instance, so create the correct one based on version
			if ( attributes?.blockVersion === 2 ) {
				cssGenerator = new CSSGenerator2( attributes, clientId );
			} else {
				cssGenerator = new CSSGenerator( attributes, clientId );
			}
		}

		if ( cssGenerator === null ) {
			return '';
		}
		const customStyles = ( builder ) =>
			typeof cssGenerator.customDeviceMap === 'function'
				? cssGenerator.customDeviceMap( builder )
				: {};

		cssGenerator.addClassStyles(
			'{{WRAPPER}} > .ablocks-block-container > .ablocks-form-builder',
			getRowColumnDisplayCss( attributes ),
			getRowColumnDisplayCss( attributes, 'Tablet' ),
			getRowColumnDisplayCss( attributes, 'Mobile' ),
			customStyles( ( device ) => getRowColumnDisplayCss( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__field',
			getFieldCSS( attributes ),
			getFieldCSS( attributes, 'Tablet' ),
			getFieldCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getFieldCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__label',
			getLabelCSS( attributes ),
			getLabelCSS( attributes, 'Tablet' ),
			getLabelCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getLabelCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__helper-text',
			getHelperTextCSS( attributes ),
			getHelperTextCSS( attributes, 'Tablet' ),
			getHelperTextCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getHelperTextCSS( attributes, device ) )
		);

		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__input , {{WRAPPER}} .ablocks-form-builder__select , {{WRAPPER}} .ablocks-form-builder-datepicker-input , {{WRAPPER}} .ablocks-form-builder-timepicker-input ',
			getInputCSS( attributes ),
			getInputCSS( attributes, 'Tablet' ),
			getInputCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getInputCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__input:hover, {{WRAPPER}} .ablocks-form-builder__select:hover',
			getInputHoverCSS( attributes ),
			getInputHoverCSS( attributes, 'Tablet' ),
			getInputHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getInputHoverCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__input:focus, {{WRAPPER}} .ablocks-form-builder__select:focus',
			getInputFocusCSS( attributes ),
			getInputFocusCSS( attributes, 'Tablet' ),
			getInputFocusCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getInputFocusCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__input::placeholder',
			getInputPlaceholderCSS( attributes ),
			getInputPlaceholderCSS( attributes, 'Tablet' ),
			getInputPlaceholderCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getInputPlaceholderCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__input-icon,{{WRAPPER}} .ablocks-form-builder__input-toggle-password',
			getIconPositionCSS( attributes ),
			getIconPositionCSS( attributes, 'Tablet' ),
			getIconPositionCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getIconPositionCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__submit-button',
			getAlignmentButtonCSS( attributes ),
			getAlignmentButtonCSS( attributes, 'Tablet' ),
			getAlignmentButtonCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getAlignmentButtonCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__submit-button',
			getSubmitButtonCSS( attributes ),
			getSubmitButtonCSS( attributes, 'Tablet' ),
			getSubmitButtonCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSubmitButtonCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__submit-button:hover',
			getSubmitButtonHoverCSS( attributes ),
			getSubmitButtonHoverCSS( attributes, 'Tablet' ),
			getSubmitButtonHoverCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSubmitButtonHoverCSS( attributes, device ) )
		);
		if ( attributes?.buttonShowIcon && attributes?.formType !== 'multi-step' ) {
			const button = '{{WRAPPER}} .ablocks-form-builder__submit-button';
			const icon = `${ button } .ablocks-icon-wrap`;
			const hoverIcon = `${ button }:hover .ablocks-icon-wrap`;
			const withPrefix = ( builder ) => ( args, device ) =>
				builder( args, device, 'buttonIcon' );
			[
				[
					'{{WRAPPER}} .ablocks-form-builder__submit-button--has-icon',
					getSubmitButtonIconLayoutCSS,
				],
				[ icon, withPrefix( getIconWrapperCSS ) ],
				[ hoverIcon, withPrefix( getIconWrapperHoverCSS ) ],
				[ `${ icon } svg.ablocks-svg-icon`, getSubmitButtonIconCSS ],
				[
					`${ icon } img.ablocks-image-icon`,
					withPrefix( getIconElementImageCSS ),
				],
				[
					`${ hoverIcon } svg.ablocks-svg-icon, ${ hoverIcon } img.ablocks-image-icon`,
					withPrefix( getIconElementImageHoverCSS ),
				],
			].forEach( ( [ selector, builder ] ) => {
				cssGenerator.addClassStyles(
					selector,
					builder( attributes, '' ),
					builder( attributes, 'Tablet' ),
					builder( attributes, 'Mobile' ),
					customStyles( ( device ) => builder( attributes, device ) )
				);
			} );
		}
		// The form's own rows: a Container lays out its blocks itself.
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .block-editor-block-list__layout:where(:not([data-type="ablocks/container"] *))',
			getChildBlockPositionCSS( attributes ),
			getChildBlockPositionCSS( attributes, 'Tablet' ),
			getChildBlockPositionCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getChildBlockPositionCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-form-builder__fields.block-editor-block-list__layout > .block-list-appender',
			getMultiStepAppenderRemove( attributes ),
			getMultiStepAppenderRemove( attributes, 'Tablet' ),
			getMultiStepAppenderRemove( attributes, 'Mobile' ),
			customStyles( ( device ) => getMultiStepAppenderRemove( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--form-builder__navigator',
			getNevigetorCSS( attributes ),
			getNevigetorCSS( attributes, 'Tablet' ),
			getNevigetorCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getNevigetorCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--form-builder__navigator-redirect-page',
			getNavigatorSpacingCSS( attributes ),
			getNavigatorSpacingCSS( attributes, 'Tablet' ),
			getNavigatorSpacingCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getNavigatorSpacingCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--form-builder__error',
			getErrorStylesCSS( attributes ),
			getErrorStylesCSS( attributes, 'Tablet' ),
			getErrorStylesCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getErrorStylesCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--form-builder__success',
			getSuccessStylesCSS( attributes ),
			getSuccessStylesCSS( attributes, 'Tablet' ),
			getSuccessStylesCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSuccessStylesCSS( attributes, device ) )
		);
		cssGenerator.addClassStyles(
			'{{WRAPPER}} .ablocks-block--form-builder__feedback-message',
			getSuccessErrorCommonStylesCSS( attributes ),
			getSuccessErrorCommonStylesCSS( attributes, 'Tablet' ),
			getSuccessErrorCommonStylesCSS( attributes, 'Mobile' ),
			customStyles( ( device ) => getSuccessErrorCommonStylesCSS( attributes, device ) )
		);

		return cssGenerator.generateCSS();
	}, [ attributes ] );
	// Generate CSS

	if ( attributes.variationSelected ) {
		return <VariationPicker { ...props } />;
	}

	return (
		<>
			<style>{ generatedCSS }</style>
			{ isSelected && <Settings { ...props } /> }
			<Render { ...props } />
		</>
	);
}
