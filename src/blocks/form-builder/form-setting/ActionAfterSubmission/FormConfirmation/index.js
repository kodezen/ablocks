import React, { useState } from 'react';
import FormFieldWithAction from '../../Components/FormFieldWithAction';
import { getAllFieldNames, GenericTagsRemoveAllData } from '../../helper';
import { __ } from '@wordpress/i18n';
import Tooltip from '@Components/tooltip';
import { is_pro } from '@Utils/helper';
import ABlocksSelectControl from '@Controls/select';
const FormConfirmation = ( {
	attributes,
	setAttributes,
	childAttributes,
	innerBlockDetails = [],
} ) => {
	const { link, confirmationType } = attributes;
	const currentConfirmationType = confirmationType || 'success';
	const [ isOpen, setIsOpen ] = useState( true );
	const showConfirmationMessageSettings =
		currentConfirmationType === 'success' ||
		( currentConfirmationType === 'redirect' && !! link?.linkTarget );
	const handleTargetToggle = ( e ) => {
		const isChecked = e.target.checked;
		setAttributes( {
			link: { ...link, linkTarget: isChecked },
		} );
	};
	const successId = 'ablocks-confirmation-type-success';
	const redirectId = 'ablocks-confirmation-type-redirect';
	const openNewWindowId = 'ablocks-confirmation-open-new-window';
	const confirmationMessageSettings = (
		<div className="ablocks-form-builder__confirmation__message-card">
			<FormFieldWithAction
				label={ __( 'Confirmation message', 'ablocks' ) }
				type="textarea"
				value={ attributes?.confirmationNotice }
				onChange={ ( e ) =>
					setAttributes( {
						confirmationNotice: e.target.value,
					} )
				}
				showAction={ true }
				genericTags={ GenericTagsRemoveAllData }
				formTags={ getAllFieldNames(
					childAttributes,
					innerBlockDetails
				) }
				attributes={ attributes }
				setAttributes={ setAttributes }
				targetKey="confirmationNotice"
				notice={ __(
					'This message will be displayed to users after successful form submission',
					'ablocks'
				) }
				rows={ 4 }
			/>

			<div className="ablocks-form-builder__confirmation__after-row">
				<div className="ablocks-form-builder__confirmation__after-text">
					<div className="ablocks-form-builder__confirmation__after-title">
						{ __( 'After form submission', 'ablocks' ) }
					</div>
					<div className="ablocks-form-builder__confirmation__after-desc">
						{ __(
							'Show or hide the form after submission',
							'ablocks'
						) }
					</div>
				</div>
				<ABlocksSelectControl
					label=""
					isResponsive={ false }
					className="ablocks-form-builder__confirmation__after-select"
					attributeValue={ attributes?.afterFormSubmission || 'hide' }
					options={ [
						{
							label: __( 'Hide Form', 'ablocks' ),
							value: 'hide',
						},
						{
							label: __( 'Reset Form', 'ablocks' ),
							value: 'reset',
						},
					] }
					onChangeHandler={ ( afterFormSubmission ) =>
						setAttributes( { afterFormSubmission } )
					}
				/>
			</div>
		</div>
	);
	const redirectLabel = (
		<div
			className={ `ablocks-form-builder__confirmation__option ${
				currentConfirmationType === 'redirect' ? 'is-active' : ''
			}` }
		>
			<input
				id={ redirectId }
				className="ablocks-form-builder__confirmation__option-radio"
				type="radio"
				name="confirmationType"
				disabled={ ! is_pro }
				checked={ currentConfirmationType === 'redirect' }
				onChange={ () =>
					setAttributes( { confirmationType: 'redirect' } )
				}
			/>
			<label
				htmlFor={ redirectId }
				className="ablocks-form-builder__confirmation__option-content"
			>
				<div className="ablocks-form-builder__confirmation__option-title">
					<span>{ __( 'Redirect', 'ablocks' ) }</span>
					{ ! is_pro && (
						<span className="ablocks-form-builder__confirmation__pro-badge">
							{ __( 'Pro', 'ablocks' ) }
						</span>
					) }
				</div>
				<div className="ablocks-form-builder__confirmation__option-desc">
					{ __(
						'Send users to a different page after submission',
						'ablocks'
					) }
				</div>
			</label>
		</div>
	);
	return (
		<div className="ablocks-form-builder__confirmation ablocks-form-builder__confirmation--panel">
			<div className="ablocks-form-builder__confirmation__panel">
				<button
					type="button"
					className={ `ablocks-form-builder__confirmation__panel-header ${
						isOpen ? 'is-open' : 'is-collapsed'
					}` }
					onClick={ () => setIsOpen( ( v ) => ! v ) }
					aria-expanded={ isOpen }
				>
					<h3 className="ablocks-form-builder__confirmation__panel-title">
						{ __( 'Form Confirmation', 'ablocks' ) }
					</h3>
					<span
						className="ablocks-form-builder__confirmation__panel-chevron"
						aria-hidden="true"
					/>
				</button>

				<div
					className="ablocks-form-builder__confirmation__panel-body"
					hidden={ ! isOpen }
				>
					<div className="ablocks-form-builder__confirmation__option-list">
						<div
							className={ `ablocks-form-builder__confirmation__option ${
								currentConfirmationType === 'success'
									? 'is-active'
									: ''
							}` }
						>
							<input
								id={ successId }
								className="ablocks-form-builder__confirmation__option-radio"
								type="radio"
								name="confirmationType"
								checked={
									currentConfirmationType === 'success'
								}
								onChange={ () =>
									setAttributes( {
										confirmationType: 'success',
									} )
								}
							/>
							<label
								htmlFor={ successId }
								className="ablocks-form-builder__confirmation__option-content"
							>
								<div className="ablocks-form-builder__confirmation__option-title">
									{ __( 'Success message', 'ablocks' ) }
								</div>
								<div className="ablocks-form-builder__confirmation__option-desc">
									{ __(
										'Show a confirmation message on the current page',
										'ablocks'
									) }
								</div>
							</label>
						</div>

						{ ! is_pro ? (
							<Tooltip
								tooltipText={ __(
									'This feature requires Pro activation.',
									'ablocks'
								) }
								position="top"
							>
								{ redirectLabel }
							</Tooltip>
						) : (
							redirectLabel
						) }
						</div>

						{ currentConfirmationType === 'redirect' && (
							<div className="ablocks-form-builder__confirmation__redirect">
								<FormFieldWithAction
									label={ __( 'Custom URL', 'ablocks' ) }
									type="url"
									value={ link?.href || '' }
									onChange={ ( e ) =>
										setAttributes( {
											link: {
												...link,
												href: e.target.value,
											},
										} )
									}
									placeholder="https://example.com"
									attributes={ attributes }
									setAttributes={ setAttributes }
								/>
								<div className="ablocks-form-builder-form-group ablocks-form-builder__confirmation__open-new-window">
									<input
										id={ openNewWindowId }
										type="checkbox"
										checked={ !! link?.linkTarget }
										onChange={ handleTargetToggle }
									/>
									<label
										htmlFor={ openNewWindowId }
										className="ablocks-form-builder-form-label"
									>
										{ __( 'Open in new window', 'ablocks' ) }
									</label>
								</div>

								{ !! link?.linkTarget &&
									confirmationMessageSettings }
							</div>
						) }

						{ currentConfirmationType === 'success' &&
							showConfirmationMessageSettings &&
							confirmationMessageSettings }
					</div>
				</div>
			</div>
		);
};

export default FormConfirmation;
