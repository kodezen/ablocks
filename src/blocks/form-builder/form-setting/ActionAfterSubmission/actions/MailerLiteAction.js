import React, { useEffect } from 'react';
import {
	emailOptions,
	sendFormData,
	getDefaultData,
	findIndivisualEmailDetails,
} from '../../../helper';
import FormFieldWithAction from '../../Components/FormFieldWithAction';
import { __ } from '@wordpress/i18n';
import ABlocksSelectControl from '@Controls/select';

export default function MailerLiteAction( { attributes, setAttributes } ) {
	const {
		formActions,
		mapOtherOptions,
		mailerliteOption,
		mailerliteApiKey,
		mailerliteValidateApi,
		mailerliteGroupId,
		mailerliteGroupIdOptions,
		mailerliteMapSelects,
		mapEmailOptions,
		allowReSubscribe,
		childDetails,
	} = attributes;

	useEffect( () => {
		if ( formActions.includes( 'mailerlite' ) ) {
			getDefaultData( 'mailerlite', setAttributes, attributes );
		}
	}, [ mailerliteOption, formActions ] );
	useEffect( () => {
		if (
			mailerliteGroupId !== 'default' &&
			( mailerliteMapSelects === 'default' ||
				mailerliteMapSelects === undefined )
		) {
			findIndivisualEmailDetails(
				'mailerlite',
				mailerliteApiKey,
				mailerliteGroupId,
				setAttributes,
				attributes
			);
		}
	}, [ mailerliteGroupId ] );
	useEffect( () => {
		if ( mailerliteApiKey !== '' ) {
			sendFormData(
				'mailerlite',
				mailerliteApiKey,
				setAttributes,
				attributes
			);
		}
	}, [ mailerliteApiKey ] );
	useEffect( () => {
		const checkEmail = childDetails.filter( ( child ) =>
			child.inputType?.toLowerCase().includes( 'email' )
		);
		if ( checkEmail.length !== 0 ) {
			setAttributes( {
				mapEmailOptions: [
					{ label: __( 'None', 'ablocks' ), value: 'default' },
					{ label: __( 'Email', 'ablocks' ), value: 'email' },
				],
			} );
		}
		if ( Array.isArray( childDetails ) && childDetails.length !== 0 ) {
			const newChildDetails = childDetails.map( ( child ) => ( {
				label: child.name?.toUpperCase() || __( 'Default Label', 'ablocks' ),
				value: child.name || 'default-value',
			} ) );
			newChildDetails.push( { label: __( 'None', 'ablocks' ), value: 'default' } );
			setAttributes( {
				mapOtherOptions: [ ...newChildDetails ],
			} );
		}
	}, [ childDetails ] );
	return (
		<div className="ablock-form-builder-actions-wrapper">
			<FormFieldWithAction
				label={ __( 'Api Key', 'ablocks' ) }
				type="select"
				value={ mailerliteOption }
				onChange={ ( e ) =>
					setAttributes( { mailerliteOption: e.target.value } )
				}
				options={ emailOptions }
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			{ mailerliteOption === 'custom' && (
				<FormFieldWithAction
					label={ __( 'Custom Api Key', 'ablocks' ) }
					type="text"
					value={ mailerliteApiKey }
					onChange={ ( e ) =>
						setAttributes( { mailerliteApiKey: e.target.value } )
					}
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ ( mailerliteOption === 'default' || mailerliteApiKey !== '' ) && (
				<>
					<FormFieldWithAction
						label={ __( 'Group', 'ablocks' ) }
						type="select"
						value={ mailerliteGroupId }
						onChange={ ( e ) =>
							setAttributes( {
								mailerliteGroupId: e.target.value,
							} )
						}
						options={ mailerliteGroupIdOptions }
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
					{ mailerliteGroupId !== 'default' &&
						mailerliteValidateApi === true && (
							<>
								<div className="mailerlite-section__field-map-group">
									<label className="mailerlite-section__label">
										{ __( 'Field Map', 'ablocks' ) }
									</label>
									<hr className="mailerlite-section__divider" />
									{ attributes?.mailerliteMapFields &&
										attributes?.mailerliteMapSelects &&
										attributes?.mailerliteMapFields.map(
											( field, fieldIndex ) => {
												const value =
													mailerliteMapSelects?.[
														field.key
													] || '';
												return (
													<div
														key={ fieldIndex }
														className="mailerlite-section__field-group"
													>
														<ABlocksSelectControl
															label={ field.title }
															isResponsive={
																false
															}
															className="ablocks-form-builder-form-group"
															attributeValue={
																value
															}
															options={
																field.key ===
																'email'
																	? mapEmailOptions
																	: mapOtherOptions
															}
															onChangeHandler={ (
																selected
															) =>
																setAttributes( {
																	...attributes,
																	mailerliteMapSelects:
																		{
																			...attributes.mailerliteMapSelects,
																			[ field.key ]:
																				selected ||
																				null,
																		},
																} )
															}
														/>
													</div>
												);
											}
										) }
								</div>
								<div className="mailerlite-section__toggle-group">
									<label className="mailerlite-section__toggle-label">
										<input
											type="checkbox"
											checked={ !! allowReSubscribe }
											onChange={ ( e ) =>
												setAttributes( {
													allowReSubscribe:
														e.target.checked,
												} )
											}
										/>
										{ __(
											'Allow Re-Subscribe',
											'ablocks'
										) }
									</label>
								</div>
							</>
						) }
				</>
			) }
		</div>
	);
}
