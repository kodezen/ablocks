import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import ABlocksSelectControl from '@Controls/select';
import './styles.scss';
import { ationTypes } from '../../helper';
const ActionAfterSubmiton = ( { attributes, setAttributes } ) => {
	const { formActions, formName, formType, customForm } = attributes;
	useEffect( () => {
		if ( attributes?.formType === 'custom' ) {
			if ( attributes?.formName !== '' ) {
				setAttributes( {
					formType: formName,
				} );
			} else {
				setAttributes( {
					formType: 'custom',
				} );
			}
		}
	}, [ formName ] );
	useEffect( () => {
		if ( attributes?.formType === 'custom' ) {
			setAttributes( {
				customForm: true,
			} );
		}
	}, [ attributes.formType ] );
	const checkFormAction =
		formType === 'contact' ||
		formType === 'subscription' ||
		formType === 'multi-step' ||
		customForm
			? true
			: false;
	return (
		<div className="ablocks-form-builder-action-after-submition">
			{ checkFormAction && (
				<div className="ablocks-form-builder-action-after-submition__action-types-section">
					<ABlocksSelectControl
						label={ __( 'Action Types', 'ablocks' ) }
						className="ablocks-form-builder-action-after-submition__action-types-select"
						isMulti
						options={ ationTypes }
						attributeName="formActions"
						attributeValue={ formActions || [] }
						setAttributes={ setAttributes }
					/>
				</div>
			) }
		</div>
	);
};

export default ActionAfterSubmiton;
