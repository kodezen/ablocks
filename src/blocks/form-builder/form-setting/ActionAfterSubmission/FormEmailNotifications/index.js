import FormFieldWithAction from '../../Components/FormFieldWithAction';
import {
	getAllFieldNames,
	subjectGenericTags,
	emailGenericTags,
	GenericTagsRemoveAllData,
} from '../../helper';
import { makeRequest } from '@Utils/helper';
import { __ } from '@wordpress/i18n';
import { useState, useEffect, useCallback } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { Modal, Button } from '@wordpress/components';
import BlockEditor from '@Components/block-editor';
import ActionButton from '../../Components/ActionButton';
import ABlocksSelectControl from '@Controls/select';
import Preloader from '../../../../../dashboard/dashboardComponents/Loader/Preloader';

const FormEmailNotifications = ( {
	attributes,
	setAttributes,
	childAttributes,
	innerBlockDetails = [],
} ) => {
	const [ templates, setTemplates ] = useState( [] );
	const [ slugData, setSlugData ] = useState( [] );
	const [ editingTemplate, setEditingTemplate ] = useState( null );
	const [ isOpen, setIsOpen ] = useState( true );
	const [ showCcBcc, setShowCcBcc ] = useState( false );
	const [ isTemplatesLoading, setIsTemplatesLoading ] = useState( false );
	const [ hasLoadedTemplates, setHasLoadedTemplates ] = useState( false );
	const [ templatePendingDelete, setTemplatePendingDelete ] =
		useState( null );
	const { createNotice } = useDispatch( 'core/notices' );

	// Define slug constants
	const emailOneSlug = 'AttributeEmailOne';
	const emailTwoSlug = 'AttributeEmailTwo';
	const { email_template_id } = attributes;
	const isSubscription = attributes.formType === 'subscription';

	// API Functions
	const getTemplates = useCallback( async () => {
		if ( ! email_template_id ) {
			setTemplates( [] );
			setSlugData( [] );
			setHasLoadedTemplates( true );
			return;
		}

		setIsTemplatesLoading( true );

		try {
			const payload = {
				action: 'ablocks/get_templates',
				email_template_id,
				isSubscription,
			};
			const response = await makeRequest( payload );

			const apiResponse = response?.data;
			if ( apiResponse && apiResponse.success && apiResponse.data ) {
				const templatesArray = Object.keys( apiResponse.data ).map(
					( slug ) => {
						const template = {
							slug,
							...apiResponse.data[ slug ],
						};
						return template;
					}
				);
				setTemplates( templatesArray );
				// Extract slugs for checking
				const slugs = templatesArray.map(
					( template ) => template.slug
				);
				setSlugData( slugs );
			} else {
				setTemplates( [] );
				setSlugData( [] );
			}
		} catch ( error ) {
			setTemplates( [] );
			setSlugData( [] );
		} finally {
			setIsTemplatesLoading( false );
			setHasLoadedTemplates( true );
		}
	}, [ email_template_id, isSubscription ] );

	const saveTemplate = useCallback(
		async ( templateData ) => {
			// Validate required fields
			if ( ! templateData.to || templateData.to.trim() === '' ) {
				createNotice(
					'error',
					__(
						'Please enter a valid "To" email address before saving the template.',
						'ablocks'
					),
					{ type: 'snackbar' }
				);
				return;
			}

			try {
				const payload = {
					action: 'ablocks/update_template',
					email_template_id,
					...templateData,
				};
				const response = await makeRequest( payload );

				if ( response?.data?.success ) {
					// Reset attributes to make defaults after template creation
					if ( templateData.slug === 'AttributeEmailOne' ) {
						setAttributes( {
							emailOneSubject: 'New message',
							emailOneTo: '',
							emailOneFormName: 'Local Name',
							emailOneFormEmail: '',
							emailOneMessage: '{all-fields}',
							emailOneReplyTo: '',
							emailOneCc: '',
							emailOneBcc: '',
							emailOneType: 'HTML',
							formActions: [ 'submission' ],
						} );
					}
					if ( templateData.slug === 'AttributeEmailTwo' ) {
						setAttributes( {
							emailTwoSubject: 'New message',
							emailTwoTo: '',
							emailTwoFormName: 'Local Name',
							emailTwoFormEmail: '',
							emailTwoMessage: '{all-fields}',
							emailTwoReplyTo: '',
							emailTwoCc: '',
							emailTwoBcc: '',
							emailTwoType: 'HTML',
							formActions: [ 'submission' ],
						} );
					}
					setEditingTemplate( null );
					getTemplates();
				}
			} catch ( error ) {
				// noop
			}
		},
		[ createNotice, email_template_id, getTemplates, setAttributes ]
	);

	const deleteTemplate = useCallback(
		async ( slug ) => {
			try {
				const payload = {
					action: 'ablocks/delete_template',
					email_template_id,
					slug,
				};

				const response = await makeRequest( payload );

				if ( response?.data?.success ) {
					if ( editingTemplate && editingTemplate.slug === slug ) {
						setEditingTemplate( null );
					}
					getTemplates();
				}
			} catch ( error ) {
				// noop
			}
		},
		[ editingTemplate, email_template_id, getTemplates ]
	);

	// UI Actions
	const addNewTemplate = () => {
		const newTemplate = {
			slug: 'template-' + Date.now(),
			subject: 'New Form Submission-{form_title}',
			from: window.ABlocksGlobal?.form_builder?.admin_email || '',
			from_name: window.ABlocksGlobal?.form_builder?.site_title || '',
			to: '',
			body: '{all-fields}',
			reply_to: window.ABlocksGlobal?.form_builder?.admin_email || '',
			cc: '',
			bcc: '',
			format: 'html',
			status: true,
		};
		setShowCcBcc( false );
		setEditingTemplate( newTemplate );
	};

	const editTemplate = ( template ) => {
		setShowCcBcc( !! ( template?.cc || template?.bcc ) );
		setEditingTemplate( { ...template } );
	};

	const cancelEdit = () => {
		setShowCcBcc( false );
		setEditingTemplate( null );
	};

	// Create templates from existing email attributes
	const createTemplatesFromAttributes = useCallback( () => {
		const templatesToSave = [];

		// Check emailOne data
		if (
			( attributes.emailOneSubject !== 'New message' ||
				attributes.emailOneTo !== '' ||
				attributes.emailOneFormName !== 'Local Name' ||
				attributes.emailOneFormEmail !== '' ||
				attributes.emailOneMessage !== '{all-fields}' ||
				attributes.emailOneReplyTo !== '' ||
				attributes.emailOneCc !== '' ||
				attributes.emailOneBcc !== '' ||
				attributes.emailOneType !== 'HTML' ) &&
			! slugData.includes( emailOneSlug )
		) {
			templatesToSave.push( {
				slug: 'AttributeEmailOne',
				subject: attributes.emailOneSubject || 'New message',
				from: attributes.emailOneFormEmail || '',
				from_name: attributes.emailOneFormName || '',
				to: attributes.emailOneTo || 'info1@example.com',
				body: attributes.emailOneMessage || '{all-fields}',
				reply_to: attributes.emailOneReplyTo || '',
				cc: attributes.emailOneCc || '',
				bcc: attributes.emailOneBcc || '',
				format: attributes.emailOneType?.toLowerCase() || 'html',
				status: true,
			} );
		}

		// Check emailTwo data
		if (
			( attributes.emailTwoSubject !== 'New message' ||
				attributes.emailTwoTo !== '' ||
				attributes.emailTwoFormName !== 'Local Name' ||
				attributes.emailTwoFormEmail !== '' ||
				attributes.emailTwoMessage !== '{all-fields}' ||
				attributes.emailTwoReplyTo !== '' ||
				attributes.emailTwoCc !== '' ||
				attributes.emailTwoBcc !== '' ||
				attributes.emailTwoType !== 'HTML' ) &&
			! slugData.includes( emailTwoSlug )
		) {
			templatesToSave.push( {
				slug: 'AttributeEmailTwo',
				subject: attributes.emailTwoSubject || 'New message',
				from: attributes.emailTwoFormEmail || '',
				from_name: attributes.emailTwoFormName || '',
				to: attributes.emailTwoTo || 'info2@example.com',
				body: attributes.emailTwoMessage || '{all-fields}',
				reply_to: attributes.emailTwoReplyTo || '',
				cc: attributes.emailTwoCc || '',
				bcc: attributes.emailTwoBcc || '',
				format: attributes.emailTwoType?.toLowerCase() || 'html',
				status: true,
			} );
		}
		// Save templates if any exist
		if ( templatesToSave.length > 0 ) {
			templatesToSave.forEach( ( template ) => saveTemplate( template ) );
		}
	}, [ attributes, emailOneSlug, emailTwoSlug, saveTemplate, slugData ] );

	// Load old attribute data
	useEffect( () => {
		if ( ! hasLoadedTemplates || isTemplatesLoading ) {
			return;
		}

		if (
			! slugData.includes( emailTwoSlug ) ||
			! slugData.includes( emailOneSlug )
		) {
			createTemplatesFromAttributes();
		}
	}, [
		createTemplatesFromAttributes,
		emailOneSlug,
		emailTwoSlug,
		hasLoadedTemplates,
		isTemplatesLoading,
		slugData,
	] );
	// Load templates on mount
	useEffect( () => {
		getTemplates();
	}, [ getTemplates ] );

	const hasTemplates = templates.length > 0;
	const isEditingExistingTemplate =
		!! editingTemplate &&
		templates.some( ( template ) => template.slug === editingTemplate.slug );

	return (
		<>
			{ templatePendingDelete && (
				<Modal
					title={ __( 'Delete template', 'ablocks' ) }
					onRequestClose={ () => setTemplatePendingDelete( null ) }
					className="ablocks-form-builder__email-notifications__delete-modal"
				>
					<p>
						{ __(
							'Are you sure you want to delete this template?',
							'ablocks'
						) }
					</p>
					<div className="ablocks-form-builder__email-notifications__delete-actions">
						<Button
							variant="secondary"
							onClick={ () => setTemplatePendingDelete( null ) }
						>
							{ __( 'Cancel', 'ablocks' ) }
						</Button>
						<Button
							variant="primary"
							isDestructive
							onClick={ async () => {
								await deleteTemplate(
									templatePendingDelete.slug
								);
								setTemplatePendingDelete( null );
							} }
						>
							{ __( 'Delete', 'ablocks' ) }
						</Button>
					</div>
				</Modal>
			) }

			<div className="ablocks-form-builder__email-notifications ablocks-form-builder__email-notifications--panel">
				<div className="ablocks-form-builder__email-notifications__panel">
					{ editingTemplate ? (
						<div className="ablocks-form-builder__email-notifications__config-header">
							<button
								type="button"
								className="ablocks-form-builder__email-notifications__back"
								onClick={ cancelEdit }
								aria-label={ __( 'Back', 'ablocks' ) }
							>
								<span
									className="dashicons dashicons-arrow-left-alt2"
									aria-hidden="true"
								/>
							</button>
							<h3 className="ablocks-form-builder__email-notifications__panel-title">
								{ __( 'Email Configuration', 'ablocks' ) }
							</h3>
						</div>
					) : (
						<button
							type="button"
							className={ `ablocks-form-builder__email-notifications__panel-header ${
								isOpen ? 'is-open' : 'is-collapsed'
							}` }
							onClick={ () => setIsOpen( ( v ) => ! v ) }
							aria-expanded={ isOpen }
						>
							<h3 className="ablocks-form-builder__email-notifications__panel-title">
								{ __( 'Email notifications', 'ablocks' ) }
							</h3>
							<span
								className="ablocks-form-builder__email-notifications__panel-chevron"
								aria-hidden="true"
							/>
						</button>
					) }

					<div
						className="ablocks-form-builder__email-notifications__panel-body"
						hidden={ ! editingTemplate && ! isOpen }
					>
						{ /* Template Editor */ }
						{ editingTemplate && (
							<div className="ablocks-form-builder__email-notifications__editor">
								<div className="ablocks-form-builder__email-notifications__editor-body">
									<div className="ablocks-form-builder__email-notifications__grid">
									<FormFieldWithAction
										label={ __(
											'From name',
										'ablocks'
									) }
									type="text"
									value={
										editingTemplate.from_name || ''
									}
										onChange={ ( e ) =>
											setEditingTemplate( {
												...editingTemplate,
												from_name: e.target.value,
											} )
										}
										showAction={ true }
										formTags={ getAllFieldNames(
											childAttributes,
											innerBlockDetails
										) }
										genericTags={ GenericTagsRemoveAllData }
										attributes={ {
											...attributes,
											from_name:
												editingTemplate.from_name,
										} }
										setAttributes={ ( newAttrs ) =>
											setEditingTemplate(
												( prev ) => ( {
													...prev,
													from_name:
														newAttrs.from_name,
												} )
											)
										}
										targetKey="from_name"
									/>
										<div className="ablocks-form-builder__email-notifications__send-as">
											<ABlocksSelectControl
												label={ __( 'Send as', 'ablocks' ) }
												isResponsive={ false }
												className="ablocks-form-builder__email-notifications__send-as-select"
												options={ [
													{
														label: __(
															'HTML',
															'ablocks'
														),
														value: 'html',
													},
													{
														label: __(
															'Plain',
															'ablocks'
														),
														value: 'plain',
													},
												] }
												attributeValue={
													editingTemplate.format ||
													'html'
												}
												onChangeHandler={ ( format ) =>
													setEditingTemplate(
														( prev ) => ( {
															...prev,
															format,
														} )
													)
												}
											/>
										</div>
									</div>

									<div className="ablocks-form-builder__email-notifications__card">
										<div className="ablocks-form-builder__email-notifications__from-email">
											<button
												type="button"
												className="ablocks-form-builder__email-notifications__ccbcc-toggle"
												onClick={ () =>
													setShowCcBcc( ( v ) => ! v )
												}
											>
												{ __( 'Cc', 'ablocks' ) }{ ' ' }
												{ __( 'Bcc', 'ablocks' ) }
											</button>
											<FormFieldWithAction
												label={ __(
													'From email',
													'ablocks'
												) }
												type="email"
												value={
													editingTemplate.from || ''
												}
												onChange={ ( e ) =>
													setEditingTemplate( {
														...editingTemplate,
														from: e.target.value,
													} )
												}
												showAction={ true }
												formTags={ getAllFieldNames(
													childAttributes,
													innerBlockDetails,
													true
												) }
												genericTags={ emailGenericTags }
												attributes={ {
													...attributes,
													from: editingTemplate.from,
												} }
												setAttributes={ ( newAttrs ) =>
													setEditingTemplate(
														( prev ) => ( {
															...prev,
															from: newAttrs.from,
														} )
													)
												}
												targetKey="from"
												notice={ __(
													'Notifications can use only one From Email so please enter a single address.',
													'ablocks'
												) }
											/>
										</div>

										{ showCcBcc && (
											<div className="ablocks-form-builder__email-notifications__ccbcc">
												<FormFieldWithAction
													label={ __( 'Cc', 'ablocks' ) }
													type="email"
													value={
														editingTemplate.cc || ''
													}
													onChange={ ( e ) =>
														setEditingTemplate(
															( prev ) => ( {
																...prev,
																cc: e.target
																	.value,
															} )
														)
													}
													showAction={ true }
													formTags={ getAllFieldNames(
														childAttributes,
														innerBlockDetails,
														true
													) }
													genericTags={
														emailGenericTags
													}
													attributes={ {
														...attributes,
														cc: editingTemplate.cc,
													} }
													setAttributes={ (
														newAttrs
													) =>
														setEditingTemplate(
															( prev ) => ( {
																...prev,
																cc: newAttrs.cc,
															} )
														)
													}
													targetKey="cc"
													notice={ __( 'Comma separated values are also accepted.', 'ablocks' ) }
												/>
												<FormFieldWithAction
													label={ __( 'Bcc', 'ablocks' ) }
													type="email"
													value={
														editingTemplate.bcc ||
														''
													}
													onChange={ ( e ) =>
														setEditingTemplate(
															( prev ) => ( {
																...prev,
																bcc: e.target
																	.value,
															} )
														)
													}
													showAction={ true }
													formTags={ getAllFieldNames(
														childAttributes,
														innerBlockDetails,
														true
													) }
													genericTags={
														emailGenericTags
													}
													attributes={ {
														...attributes,
														bcc: editingTemplate.bcc,
													} }
													setAttributes={ (
														newAttrs
													) =>
														setEditingTemplate(
															( prev ) => ( {
																...prev,
																bcc: newAttrs.bcc,
															} )
														)
													}
													targetKey="bcc"
													notice={ __( 'Comma separated values are also accepted.', 'ablocks' ) }
												/>
											</div>
										) }

										<FormFieldWithAction
											label={ __( 'Subject', 'ablocks' ) }
											type="text"
											value={
												editingTemplate.subject || ''
											}
											onChange={ ( e ) =>
												setEditingTemplate( {
													...editingTemplate,
													subject: e.target.value,
												} )
											}
											showAction={ true }
											formTags={ getAllFieldNames(
												childAttributes,
												innerBlockDetails
											) }
											genericTags={ GenericTagsRemoveAllData }
											attributes={ {
												...attributes,
												subject:
													editingTemplate.subject,
											} }
											setAttributes={ ( newAttrs ) =>
												setEditingTemplate(
													( prev ) => ( {
														...prev,
														subject:
															newAttrs.subject,
													} )
												)
											}
											targetKey="subject"
										/>

										<div className="ablocks-form-builder-form-group">
											<div className="ablocks-form-builder-editor-label">
												<div className="ablocks-form-builder-form-label">
													{ __( 'Message', 'ablocks' ) }
												</div>
												<ActionButton
													formTags={ getAllFieldNames(
														childAttributes,
														innerBlockDetails
													) }
													genericTags={
														subjectGenericTags
													}
													attributes={ {
														...attributes,
														body: editingTemplate.body,
													} }
													setAttributes={ (
														newAttrs
													) =>
														setEditingTemplate(
															( prev ) => ( {
																...prev,
																body: newAttrs.body,
															} )
														)
													}
													targetKey="body"
													isQuillEditor={ true }
												/>
											</div>
											<BlockEditor
												key={ `editor-message-${ editingTemplate.slug }` }
												defaultValue={
													editingTemplate.body || ''
												}
												saveValueHandler={ (
													value
												) => {
													setEditingTemplate(
														( prev ) => ( {
															...prev,
															body: value,
														} )
													);
												} }
												suffix={ `formbuilder-message-${ editingTemplate.slug }` }
											/>
										</div>
									</div>

									<div className="ablocks-form-builder__email-notifications__card">
										<FormFieldWithAction
											label={ __( 'To', 'ablocks' ) }
											type="email"
											value={ editingTemplate.to || '' }
											onChange={ ( e ) =>
												setEditingTemplate( {
													...editingTemplate,
													to: e.target.value,
												} )
											}
											showAction={ true }
											formTags={ getAllFieldNames(
												childAttributes,
												innerBlockDetails,
												true
											) }
											genericTags={ emailGenericTags }
											attributes={ {
												...attributes,
												to: editingTemplate.to,
											} }
											setAttributes={ ( newAttrs ) =>
												setEditingTemplate(
													( prev ) => ( {
														...prev,
														to: newAttrs.to,
													} )
												)
											}
											targetKey="to"
											notice={ __( 'Comma separated values are also accepted.', 'ablocks' ) }
										/>
										<FormFieldWithAction
											label={ __( 'Reply-To', 'ablocks' ) }
											type="email"
											value={
												editingTemplate.reply_to || ''
											}
											onChange={ ( e ) =>
												setEditingTemplate(
													( prev ) => ( {
														...prev,
														reply_to:
															e.target.value,
													} )
												)
											}
											showAction={ true }
											formTags={ getAllFieldNames(
												childAttributes,
												innerBlockDetails,
												true
											) }
											genericTags={ emailGenericTags }
											attributes={ {
												...attributes,
												reply_to:
													editingTemplate.reply_to,
											} }
											setAttributes={ ( newAttrs ) =>
												setEditingTemplate(
													( prev ) => ( {
														...prev,
														reply_to:
															newAttrs.reply_to,
													} )
												)
											}
											targetKey="reply_to"
											notice={ __( 'Notifications can use only one Reply-To so please enter a single address.', 'ablocks' ) }
										/>
									</div>
								</div>

								<div className="ablocks-form-builder__email-notifications__editor-footer">
									<button
										type="button"
										className="ablocks-form-builder__email-notifications__save"
										onClick={ () =>
											saveTemplate( editingTemplate )
										}
									>
										{ __(
											isEditingExistingTemplate
												? 'Save Template'
												: 'Create Template',
											'ablocks'
										) }
									</button>
								</div>
							</div>
						) }

						{ ! editingTemplate && (
							<>
								{ /* Templates List */ }
								<div className="ablocks-form-builder__email-templates-list ablocks-form-builder__email-notifications__table">
									<table aria-busy={ isTemplatesLoading }>
										<thead>
											<tr>
												<th>
													{ __( 'Name', 'ablocks' ) }
												</th>
												<th>
													{ __(
														'Subject',
														'ablocks'
													) }
												</th>
												<th>
													{ __(
														'Status',
														'ablocks'
													) }
												</th>
												<th>
													{ __(
														'Action',
														'ablocks'
													) }
												</th>
											</tr>
										</thead>
											<tbody>
												{ isTemplatesLoading ? (
													<tr>
														<td
															colSpan="4"
															className="ablocks-form-builder__email-notifications__loading-cell"
														>
															<div className="kzui-table__loader">
																<Preloader />
															</div>
														</td>
													</tr>
												) : hasTemplates ? (
													templates.map( ( template ) => {
														const isEnabled =
															template.status ===
																true ||
															template.status === 1 ||
															template.status === '1';
														const fromName =
															template.from_name ===
															'{site_name}'
																? window
																		.ABlocksGlobal
																		?.form_builder
																		?.site_title ||
																  template.from_name
																: template.from_name;

														return (
															<tr
																key={
																	template.slug
																}
															>
																<td className="ablocks-form-builder__email-notifications__name">
																	{ fromName ||
																		'\u2014' }
																</td>
																<td className="ablocks-form-builder__email-notifications__subject">
																	{ template.subject ||
																		'\u2014' }
															</td>
															<td className="ablocks-form-builder__email-notifications__status-cell">
																<ABlocksSelectControl
																	label=""
																	isResponsive={
																		false
																	}
																	className={ `ablocks-form-builder__email-notifications__status-select ${
																		isEnabled
																			? 'is-enabled'
																			: 'is-disabled'
																	}` }
																	attributeValue={
																		isEnabled
																			? 'enabled'
																			: 'disabled'
																	}
																	options={ [
																		{
																			label: __(
																				'Enable',
																				'ablocks'
																			),
																			value: 'enabled',
																		},
																		{
																			label: __(
																				'Disable',
																				'ablocks'
																			),
																			value: 'disabled',
																		},
																	] }
																	onChangeHandler={ (
																		value
																	) =>
																		saveTemplate(
																			{
																				...template,
																				status:
																					value ===
																					'enabled',
																			}
																		)
																	}
																/>
															</td>
															<td className="ablocks-form-builder__email-notifications__actions">
																<button
																	type="button"
																	className="ablocks-form-builder__email-notifications__icon-btn"
																	onClick={ () =>
																		editTemplate(
																			template
																		)
																	}
																	title={ __( 'Edit template', 'ablocks' ) }
																>
																	<span className="dashicons dashicons-edit" />
																</button>
																<button
																	type="button"
																	className="ablocks-form-builder__email-notifications__icon-btn is-danger"
																	onClick={ () =>
																		setTemplatePendingDelete(
																			template
																		)
																	}
																	title={ __( 'Delete template', 'ablocks' ) }
																>
																	<span className="dashicons dashicons-trash" />
																</button>
															</td>
														</tr>
													);
												} )
											) : (
												<tr>
													<td colSpan="4">
														<div className="ablocks-form-builder__email-notifications__empty">
															<span className="ablocks-form-builder__email-notifications__empty-icon">
																💬
															</span>
															<strong>
																{ __(
																	'No email templates yet',
																	'ablocks'
																) }
															</strong>
															<span>
																{ __(
																	'Create your first email template to send notifications for form submissions.',
																	'ablocks'
																) }
															</span>
														</div>
													</td>
												</tr>
											) }
										</tbody>
									</table>
								</div>
								<div className="ablocks-form-builder__email-notifications__footer">
									<button
										type="button"
										className="ablocks-form-builder__email-notifications__add-button"
										onClick={ addNewTemplate }
									>
										<span aria-hidden="true">+</span>
										{ __(
											'Add New Email Template',
											'ablocks'
										) }
									</button>
								</div>
							</>
						) }
					</div>
				</div>
			</div>
		</>
	);
};

export default FormEmailNotifications;
