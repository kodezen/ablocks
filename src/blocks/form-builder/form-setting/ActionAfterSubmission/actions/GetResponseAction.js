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

export default function GetResponseAction( { attributes, setAttributes } ) {
	const {
		formActions,
		mapOtherOptions,
		mailerliteApiKey,
		mapEmailOptions,
		getResponseOption,
		getResponseApiKey,
		getResponseValidateApi,
		getResponseListIdOptions,
		getResponseListId,
		getResponseMapSelects,
		childDetails,
	} = attributes;
	//for get default value of mailchimp,mailerlite,drip,getResponse and convertkit
	useEffect( () => {
		if ( formActions.includes( 'getResponse' ) ) {
			getDefaultData( 'getresponse', setAttributes, attributes );
		}
	}, [ formActions, getResponseOption ] );
	//indivisual details of emails server
	useEffect( () => {
		if (
			getResponseListId !== 'default' &&
			( getResponseMapSelects === 'default' ||
				getResponseMapSelects === undefined )
		) {
			findIndivisualEmailDetails(
				'getresponse',
				mailerliteApiKey,
				getResponseListId,
				setAttributes,
				attributes
			);
		}
	}, [ getResponseListId ] );
	useEffect( () => {
		if ( getResponseApiKey !== '' ) {
			sendFormData(
				'getresponse',
				getResponseApiKey,
				setAttributes,
				attributes
			);
		}
	}, [ getResponseApiKey ] );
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
				label: child.name?.toUpperCase() || __( 'Default Label', 'ablocks' ), // Default if name is missing
				value: child.name || 'default-value', // Default value if name is missing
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
				value={ getResponseOption }
				onChange={ ( e ) =>
					setAttributes( { getResponseOption: e.target.value } )
				}
				options={ emailOptions }
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			{ getResponseOption === 'custom' && (
				<FormFieldWithAction
					label={ __( 'Custom Api Key', 'ablocks' ) }
					type="text"
					value={ getResponseApiKey }
					onChange={ ( e ) =>
						setAttributes( { getResponseApiKey: e.target.value } )
					}
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
			{ ( getResponseOption === 'default' ||
				getResponseApiKey !== '' ) && (
				<>
					<FormFieldWithAction
						label={ __( 'List', 'ablocks' ) }
						type="select"
						value={ getResponseListId }
						onChange={ ( e ) =>
							setAttributes( {
								getResponseListId: e.target.value,
							} )
						}
						options={ getResponseListIdOptions }
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
					{ getResponseListId !== 'default' &&
						getResponseValidateApi === true && (
							<>
								<FormFieldWithAction
									label={ __( 'Day Of Cycle', 'ablocks' ) }
									type="number"
									value={
										attributes?.getResponseDayCycle || ''
									}
									onChange={ ( e ) =>
										setAttributes( {
											getResponseDayCycle:
												parseInt(
													e.target.value,
													10
												) || 0,
										} )
									}
									attributes={ attributes }
									setAttributes={ setAttributes }
								/>
								<div className="getresponse-section__field-map-group">
									<label className="getresponse-section__label">
										{ __( 'Field Mapping', 'ablocks' ) }
									</label>
									<hr className="getresponse-section__divider" />
									{ attributes?.getResponseMapFields &&
										attributes?.getResponseMapSelects &&
										attributes?.getResponseMapFields.map(
											( field, fieldIndex ) => {
												const value =
													getResponseMapSelects?.[
														field.key
													];
												return (
													<div
														key={ fieldIndex }
														className="ablocks-form-builder-form-group"
													>
														<label className="ablocks-form-builder-form-label">
															{ field.name }
														</label>
														<ABlocksSelectControl
															label=""
															isResponsive={
																false
															}
															className="ablocks-form-builder-form-select-control ablocks-form-builder-form-select-control--map"
															attributeValue={
																value || ''
															}
															options={
																field.customFieldId ===
																'email'
																	? mapEmailOptions
																	: mapOtherOptions
															}
															onChangeHandler={ (
																selected
															) =>
																setAttributes( {
																	...attributes,
																	getResponseMapSelects:
																		{
																			...attributes.getResponseMapSelects,
																			[ field.customFieldId ]:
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
							</>
						) }
				</>
			) }
		</div>
	);
}
