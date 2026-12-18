import React, { useEffect, useState } from 'react';
import {
	sendFormData,
	getDefaultData,
	findIndivisualEmailDetails,
} from '../../../helper';
import { __ } from '@wordpress/i18n';
import FormFieldWithAction from '../../Components/FormFieldWithAction';
import ABlocksSelectControl from '@Controls/select';

export default function MailchimpAction( { attributes, setAttributes } ) {
	const {
		mailchimpOption,
		mailchimpApiKey,
		mailchimpListId,
		mailchimpTags,
		showDoubleOpt,
		childDetails,
		mailchimpListIdOptions,
		formActions,
		mapEmailOptions,
		mapOtherOptions,
		mailchimpgroupsOptions,
		mailchimpgroupSelects,
		mailchimpValidateApi,
		mailchimpMapSelects,
		mailchimpEmailSelects,
	} = attributes;

	const [ isOpen, setIsOpen ] = useState( true );

	const currentOption = mailchimpOption || 'default';
	const defaultId = 'ablocks-mailchimp-api-default';
	const customId = 'ablocks-mailchimp-api-custom';
	const hasActiveConnection =
		currentOption === 'custom' ? mailchimpApiKey !== '' : true;

	useEffect( () => {
		if ( formActions.includes( 'mailchimp' ) ) {
			getDefaultData( 'mailchimp', setAttributes, attributes );
		}
	}, [ mailchimpOption ] );

	useEffect( () => {
		if ( currentOption === 'custom' && mailchimpApiKey === '' ) {
			return;
		}
		if (
			mailchimpListId !== 'default' &&
			( mailchimpMapSelects === 'default' ||
				mailchimpMapSelects === undefined )
		) {
			findIndivisualEmailDetails(
				'mailchimp',
				currentOption === 'custom' ? mailchimpApiKey : undefined,
				mailchimpListId,
				setAttributes,
				attributes
			);
		}
	}, [ mailchimpListId, currentOption, mailchimpApiKey ] );

	useEffect( () => {
		if ( currentOption === 'custom' && mailchimpApiKey !== '' ) {
			sendFormData(
				'mailchimp',
				mailchimpApiKey,
				setAttributes,
				attributes
			);
		}
	}, [ currentOption, mailchimpApiKey ] );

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
		<div className="ablocks-form-builder__mailchimp ablocks-form-builder__mailchimp--panel">
			<div className="ablocks-form-builder__mailchimp__panel">
				<button
					type="button"
					className={ `ablocks-form-builder__mailchimp__panel-header ${
						isOpen ? 'is-open' : 'is-collapsed'
					}` }
					onClick={ () => setIsOpen( ( v ) => ! v ) }
					aria-expanded={ isOpen }
				>
					<h3 className="ablocks-form-builder__mailchimp__panel-title">
						{ __( 'Mailchimp', 'ablocks' ) }
					</h3>
					<span
						className="ablocks-form-builder__mailchimp__panel-chevron"
						aria-hidden="true"
					/>
				</button>

				<div
					className="ablocks-form-builder__mailchimp__panel-body"
					hidden={ ! isOpen }
				>
					<div className="ablocks-form-builder__mailchimp__option-list">
						<div className="ablocks-form-builder__mailchimp__option">
							<input
								id={ defaultId }
								className="ablocks-form-builder__mailchimp__option-radio"
								type="radio"
								name="mailchimpApiMode"
								checked={ currentOption === 'default' }
								onChange={ () =>
									setAttributes( {
										mailchimpOption: 'default',
									} )
								}
							/>
							<label htmlFor={ defaultId }>
								<div className="ablocks-form-builder__mailchimp__option-title">
									{ __( 'Default API Key', 'ablocks' ) }
								</div>
								<div className="ablocks-form-builder__mailchimp__option-desc">
									{ __( 'Lorem ipsum dorem', 'ablocks' ) }
								</div>
							</label>
						</div>

						<div className="ablocks-form-builder__mailchimp__option">
							<input
								id={ customId }
								className="ablocks-form-builder__mailchimp__option-radio"
								type="radio"
								name="mailchimpApiMode"
								checked={ currentOption === 'custom' }
								onChange={ () =>
									setAttributes( { mailchimpOption: 'custom' } )
								}
							/>
							<label htmlFor={ customId }>
								<div className="ablocks-form-builder__mailchimp__option-title">
									{ __( 'Custom API Key', 'ablocks' ) }
								</div>
								<div className="ablocks-form-builder__mailchimp__option-desc">
									{ __(
										'Add a custom API key for this Mailchimp integration',
										'ablocks'
									) }
								</div>
							</label>
						</div>
					</div>

					{ currentOption === 'custom' && (
						<div className="ablocks-form-builder__mailchimp__api-card">
							<FormFieldWithAction
								label={ __( 'Custom API Key', 'ablocks' ) }
								type="text"
								value={ mailchimpApiKey }
								onChange={ ( e ) =>
									setAttributes( {
										mailchimpApiKey: e.target.value,
									} )
								}
								placeholder={ __(
									'Enter mailchimp API key',
									'ablocks'
								) }
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						</div>
					) }

					{ hasActiveConnection &&
						( currentOption === 'default' ? (
							<div className="ablocks-form-builder__mailchimp__api-card">
								<div className="ablocks-form-builder__mailchimp__audience">
									<FormFieldWithAction
										label={ __( 'Audience', 'ablocks' ) }
										type="select"
										value={ mailchimpListId }
										onChange={ ( e ) =>
											setAttributes( {
												mailchimpListId: e.target.value,
											} )
										}
										options={ mailchimpListIdOptions }
										attributes={ attributes }
										setAttributes={ setAttributes }
									/>
								</div>

								{ mailchimpListId !== 'default' &&
									mailchimpValidateApi && (
										<>
											<FormFieldWithAction
												label={ __( 'Group', 'ablocks' ) }
												type="select"
												selectMultiple={ true }
												value={ mailchimpgroupSelects }
												onChange={ ( e ) =>
													setAttributes( {
														mailchimpgroupSelects: Array.from(
															e.target.selectedOptions,
															( opt ) => opt.value
														),
													} )
												}
												options={ mailchimpgroupsOptions }
												attributes={ attributes }
												setAttributes={ setAttributes }
											/>

											<FormFieldWithAction
												label={ __( 'Tags', 'ablocks' ) }
												type="textarea"
												value={ mailchimpTags }
												onChange={ ( e ) =>
													setAttributes( {
														mailchimpTags: e.target.value,
													} )
												}
												placeholder={ __(
													'Add comma separated tags',
													'ablocks'
												) }
												attributes={ attributes }
												setAttributes={ setAttributes }
											/>

											<div className="ablocks-form-builder-form-group">
												<label className="ablocks-form-builder-form-label">
													<input
														type="checkbox"
														checked={ showDoubleOpt }
														onChange={ ( e ) =>
															setAttributes( {
																showDoubleOpt:
																	e.target.checked,
															} )
														}
													/>
													{ __( 'Double Opt-in', 'ablocks' ) }
												</label>
											</div>

											<div className="field-map-section">
												<h4 className="field-map-title">
													{ __( 'Field Map', 'ablocks' ) }
												</h4>
												<hr className="field-map-divider" />
												<FormFieldWithAction
													label={ __( 'Email', 'ablocks' ) }
													type="select"
													value={ mailchimpEmailSelects }
													onChange={ ( e ) =>
														setAttributes( {
															mailchimpEmailSelects:
																e.target.value,
														} )
													}
													options={ mapEmailOptions }
													attributes={ attributes }
													setAttributes={ setAttributes }
												/>
												{ attributes?.mailchimpMapFields &&
													attributes?.mailchimpMapSelects &&
													attributes.mailchimpMapFields.map(
														( field, fieldIndex ) => {
															const value =
																mailchimpMapSelects?.[
																	field.tag
																] || '';
															return (
																<ABlocksSelectControl
																	key={ fieldIndex }
																	label={ field.name }
																	isResponsive={ false }
																	className="ablocks-form-builder-form-group ablocks-form-builder-form-group--select"
																	attributeValue={ value }
																	options={ mapOtherOptions }
																	onChangeHandler={ ( selected ) =>
																		setAttributes( {
																			...attributes,
																			mailchimpMapSelects: {
																				...attributes.mailchimpMapSelects,
																				[ field.tag ]:
																					selected,
																			},
																		} )
																	}
																/>
															);
														}
													) }
											</div>
										</>
									) }
							</div>
						) : (
							<>
								<div className="ablocks-form-builder__mailchimp__audience">
									<FormFieldWithAction
										label={ __( 'Audience', 'ablocks' ) }
										type="select"
										value={ mailchimpListId }
										onChange={ ( e ) =>
											setAttributes( {
												mailchimpListId: e.target.value,
											} )
										}
										options={ mailchimpListIdOptions }
										attributes={ attributes }
										setAttributes={ setAttributes }
									/>
								</div>

								{ mailchimpListId !== 'default' &&
									mailchimpValidateApi && (
										<>
											<FormFieldWithAction
												label={ __( 'Group', 'ablocks' ) }
												type="select"
												selectMultiple={ true }
												value={ mailchimpgroupSelects }
												onChange={ ( e ) =>
													setAttributes( {
														mailchimpgroupSelects: Array.from(
															e.target.selectedOptions,
															( opt ) => opt.value
														),
													} )
												}
												options={ mailchimpgroupsOptions }
												attributes={ attributes }
												setAttributes={ setAttributes }
											/>

											<FormFieldWithAction
												label={ __( 'Tags', 'ablocks' ) }
												type="textarea"
												value={ mailchimpTags }
												onChange={ ( e ) =>
													setAttributes( {
														mailchimpTags: e.target.value,
													} )
												}
												placeholder={ __(
													'Add comma separated tags',
													'ablocks'
												) }
												attributes={ attributes }
												setAttributes={ setAttributes }
											/>

											<div className="ablocks-form-builder-form-group">
												<label className="ablocks-form-builder-form-label">
													<input
														type="checkbox"
														checked={ showDoubleOpt }
														onChange={ ( e ) =>
															setAttributes( {
																showDoubleOpt:
																	e.target.checked,
															} )
														}
													/>
													{ __( 'Double Opt-in', 'ablocks' ) }
												</label>
											</div>

											<div className="field-map-section">
												<h4 className="field-map-title">
													{ __( 'Field Map', 'ablocks' ) }
												</h4>
												<hr className="field-map-divider" />
												<FormFieldWithAction
													label={ __( 'Email', 'ablocks' ) }
													type="select"
													value={ mailchimpEmailSelects }
													onChange={ ( e ) =>
														setAttributes( {
															mailchimpEmailSelects:
																e.target.value,
														} )
													}
													options={ mapEmailOptions }
													attributes={ attributes }
													setAttributes={ setAttributes }
												/>
												{ attributes?.mailchimpMapFields &&
													attributes?.mailchimpMapSelects &&
													attributes.mailchimpMapFields.map(
														( field, fieldIndex ) => {
															const value =
																mailchimpMapSelects?.[
																	field.tag
																] || '';
															return (
																<ABlocksSelectControl
																	key={ fieldIndex }
																	label={ field.name }
																	isResponsive={ false }
																	className="ablocks-form-builder-form-group ablocks-form-builder-form-group--select"
																	attributeValue={ value }
																	options={ mapOtherOptions }
																	onChangeHandler={ ( selected ) =>
																		setAttributes( {
																			...attributes,
																			mailchimpMapSelects: {
																				...attributes.mailchimpMapSelects,
																				[ field.tag ]:
																					selected,
																			},
																		} )
																	}
																/>
															);
														}
													) }
											</div>
										</>
									) }
							</>
						) ) }
				</div>
			</div>
		</div>
	);
}
