import React, { useEffect, useState, useRef } from 'react';
import classNames from 'classnames';
import RenderIcon from '@Controls/icon-upload/render-icon';
import RenderContainer from '@Components/block-container/render2';
import { BlockControls, useInnerBlocksProps } from '@wordpress/block-editor';
import { setRoles, TOOLBAR_ALIGNMENT_OPTIONS } from './helper';
import ABlocksToolbarAlignment from '@Toolbar/alignment';
import metadata from './block.json';
import { useDispatch, select, subscribe, useSelect } from '@wordpress/data';
import {
	flattenContainers,
	getDuplicateFieldNames,
	getEmptyFieldNames,
} from './inner-data';
import { FORM_ALLOWED_BLOCKS } from './allowed-blocks';
import { makeRequest } from '@Utils/helper';

function generateShortUniqueName() {
	// Generates a short unique identifier, e.g., "field-5f2b9"
	return `field-${ Math.floor( Math.random() * 1000 ) + 1 }`;
}
export default function Render( props ) {
	const { attributes, setAttributes, isSelected, clientId } = props;
	const {
		block_id,
		dir,
		formType,
		alignment,
		buttonSize,
		buttonText,
		buttonShowIcon,
		buttonIconPosition,
		loginRedirect,
		registerRedirect,
		postId,
		link,
		navigatorAccess,
		forgetPasswordLabel,
		loginLabel,
		registerLabel,
		navigatorIcon,
		showErrorDemo,
		showSuccessDemo,
		homeLabel,
		navigatorIconShow,
		email_template_id,
	} = attributes;
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const [ isUserInsertion, setIsUserInsertion ] = useState( false );
	const fieldCounterRef = useRef( 1 );
	const previousInnerBlocks = useRef(
		flattenContainers( select( 'core/block-editor' ).getBlocks( clientId ) )
	);
	const innerBlocks = useSelect(
		( selected ) => selected( 'core/block-editor' ).getBlocks( clientId ),
		[ clientId ]
	);
	// found duplicate block
	const uniqueDuplicates = getDuplicateFieldNames( innerBlocks );
	const emptyFieldNames = getEmptyFieldNames( innerBlocks );

	useEffect( () => {
		const combined = flattenContainers( innerBlocks ).map( ( child ) => ( {
			name: child.attributes.name,
			inputType: child.attributes.inputType,
		} ) );
		setAttributes( {
			childDetails: combined,
		} );
	}, [ innerBlocks ] );

	const dispatch = useDispatch();

	useEffect( () => {
		const currentPostId = wp.data
			.select( 'core/editor' )
			.getCurrentPostId();
		setAttributes( {
			postId: currentPostId,
		} );
		if ( formType === 'registration' ) {
			setRoles( setAttributes );
		}
		if ( email_template_id === '' ) {
			setAttributes( {
				email_template_id: `ablocks-form-email-template-UnId${
					Math.floor( Math.random() * 11500 ) + 133
				}`,
			} );
		}
	}, [] );

	// Handle block duplication - generate new email_template_id for duplicated blocks
	useEffect( () => {
		const allBlocks = select( 'core/block-editor' ).getBlocks();
		const formBuilderBlocks = allBlocks.filter(
			( block ) => block.name === 'ablocks/form-builder'
		);
		const duplicateIds = formBuilderBlocks
			.map( ( block ) => block.attributes.email_template_id )
			.filter( ( id ) => id && id !== '' );
		const hasDuplicate =
			duplicateIds.filter( ( id ) => id === email_template_id ).length >
			1;

		// Handle duplicate blocks OR check if email_template_id has existing data
		if ( hasDuplicate && email_template_id ) {
			// Case 1: Duplicate blocks detected - generate new ID and copy data
			const handleDuplicateBlock = async () => {
				try {
					// Check if templates exist for current email_template_id
					const getPayload = {
						action: 'ablocks/get_templates',
						email_template_id,
						isSubscription: formType === 'subscription',
					};
					const response = await makeRequest( getPayload );

					// Generate new template ID
					const newTemplateId = `ablocks-form-email-template-UnId${
						Math.floor( Math.random() * 11500 ) + 133
					}`;

					// If API response is successful and has data, copy it
					if (
						response?.data?.success &&
						response?.data?.data &&
						Object.keys( response.data.data ).length > 0
					) {
						const templates = response.data.data;
						for ( const slug in templates ) {
							const templateData = templates[ slug ];
							const savePayload = {
								action: 'ablocks/update_template',
								email_template_id: newTemplateId,
								slug,
								...templateData,
							};
							await makeRequest( savePayload );
						}
					}

					// Update block with new template ID
					setAttributes( { email_template_id: newTemplateId } );
				} catch ( error ) {
					console.error( 'Error handling duplicate block:', error );
					const newTemplateId = `ablocks-form-email-template-UnId${
						Math.floor( Math.random() * 11500 ) + 133
					}`;
					setAttributes( { email_template_id: newTemplateId } );
				}
			};

			handleDuplicateBlock();
		} else if ( email_template_id ) {
			// Case 2: Check if email_template_id has existing data
			const checkExistingTemplates = async () => {
				try {
					const getPayload = {
						action: 'ablocks/get_templates',
						email_template_id,
						isSubscription: formType === 'subscription',
					};
					const response = await makeRequest( getPayload );

					// If API is successful and has data, generate new ID and copy
					if (
						response?.data?.success &&
						response?.data?.data &&
						Object.keys( response.data.data ).length > 0
					) {
						const newTemplateId = `ablocks-form-email-template-UnId${
							Math.floor( Math.random() * 11500 ) + 133
						}`;

						// Copy existing templates to new ID
						const templates = response.data.data;
						for ( const slug in templates ) {
							const templateData = templates[ slug ];
							const savePayload = {
								action: 'ablocks/update_template',
								email_template_id: newTemplateId,
								slug,
								...templateData,
							};
							await makeRequest( savePayload );
						}

						// Update block with new template ID
						setAttributes( { email_template_id: newTemplateId } );
					}
				} catch ( error ) {
					console.error(
						'Error checking existing templates:',
						error
					);
				}
			};

			checkExistingTemplates();
		}
	}, [ block_id ] );

	useEffect( () => {
		const unsubscribe = subscribe( () => {
			const currentInnerBlocks = flattenContainers(
				select( 'core/block-editor' ).getBlocks( clientId )
			);
			const hasNewBlocks =
				currentInnerBlocks.length > previousInnerBlocks.current.length;

			if ( hasNewBlocks ) {
				setIsUserInsertion( true );
			}
		} );

		return () => unsubscribe(); // Cleanup on unmount
	}, [ clientId ] );

	useEffect( () => {
		if ( ! isUserInsertion ) {
			return;
		}

		const currentInnerBlocks = flattenContainers(
			select( 'core/block-editor' ).getBlocks( clientId )
		);
		const newInnerBlocks = currentInnerBlocks.filter(
			( block ) =>
				! previousInnerBlocks.current.some(
					( prevBlock ) => prevBlock.clientId === block.clientId
				)
		);

		newInnerBlocks.forEach( ( block ) => {
			if ( FORM_ALLOWED_BLOCKS.includes( block.name ) ) {
				const uniqueName = generateShortUniqueName();
				let updatedAttributes;
				if (
					block.name === 'ablocks/form-checkbox' ||
					block.name === 'ablocks/form-radio'
				) {
					updatedAttributes = {
						name: 'MulSe' + uniqueName,
						inputType: 'checkbox',
					};
				} else {
					updatedAttributes = {
						name: uniqueName,
						inputType: 'Text',
					};
				}

				dispatch( 'core/block-editor' ).updateBlockAttributes(
					block.clientId,
					updatedAttributes
				);
				fieldCounterRef.current++;
			}
		} );

		previousInnerBlocks.current = currentInnerBlocks;
		setIsUserInsertion( false ); // Reset the flag after handling
	}, [ isUserInsertion ] );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'ablocks-form-builder__fields' },
		{
			allowedBlocks: FORM_ALLOWED_BLOCKS,
		}
	);
	const FormType =
		[ 'login', 'registration', 'forget_password' ].indexOf( formType ) !==
		-1
			? formType
			: 'submit';
	const changeChildAttribute = () => {
		const childBlocks = flattenContainers(
			select( 'core/block-editor' ).getBlocks( clientId )
		);
		if ( childBlocks.length > 0 ) {
			childBlocks.forEach( ( childBlock ) => {
				const childBlockId = childBlock.clientId;
				updateBlockAttributes( childBlockId, {
					formType,
					submitButtonText: buttonText,
					submitButtonSize: buttonSize,
				} );
			} );
		}
	};
	useEffect( () => {
		if ( isSelected ) {
			changeChildAttribute();
		}
	}, [ attributes, isSelected ] );

	// delete  form email templates on block delete
	useEffect( () => {
		return () => {
			const checkEditor =
				select( 'core/block-editor' ).getBlock( clientId );
			if ( ! checkEditor ) {
				const deleteEmailTemplates = async () => {
					try {
						const payload = {
							action: 'ablocks/remove_templates',
							email_template_id,
						};
						const response = await makeRequest( payload );
					} catch ( error ) {
						console.error( 'Error removing templates:', error );
					}
				};
				deleteEmailTemplates();
			}
		};
	}, [ block_id, clientId, email_template_id ] );

	return (
		<React.Fragment>
			<BlockControls>
				<ABlocksToolbarAlignment
					attributeValue={ alignment }
					setAttributes={ setAttributes }
					options={ TOOLBAR_ALIGNMENT_OPTIONS }
				/>
			</BlockControls>
			<RenderContainer
				blockId={ block_id }
				name={ metadata.name }
				attributes={ attributes }
			>
				{ uniqueDuplicates.length > 0 && (
					<div className="ablocks-form-builder-duplicatedname">
						⚠️ Some field name are duplicated: "
						{ uniqueDuplicates.join( ', ' ) }" . Please make each
						field name unique to avoid conflicts.
					</div>
				) }
				{ emptyFieldNames.length > 0 && (
					<div className="ablocks-form-builder-duplicatedname">
						⚠️ Some field "Name" are empty. Please provide a name
						its Requried ! .
					</div>
				) }
				<form
					id={ `ablocks-form-builder-${ block_id }` }
					className="ablocks-form-builder"
					method="post"
				>
					<input type="hidden" name="security" value="" />
					<input
						type="hidden"
						name="action"
						value={ `ablocks/form_builder_${ FormType }_handler` }
					/>
					<input
						type="hidden"
						name="current_post_id"
						value={ postId }
					/>
					<input type="hidden" name="block_id" value={ block_id } />
					{ loginRedirect === true || registerRedirect === true ? (
						<input
							type="hidden"
							name="redirect_url"
							value={ link?.href }
						/>
					) : null }
					<div { ...innerBlocksProps }></div>
					{ formType !== 'multi-step' && (
						<button
							className={ classNames(
								'ablocks-form-builder__submit-button',
								`ablocks-form-builder__submit-button--${ buttonSize }`,
								{
									'ablocks-form-builder__submit-button--has-icon':
										buttonShowIcon,
								}
							) }
							type="button"
						>
							{ buttonShowIcon &&
								buttonIconPosition !== 'right' && (
									<RenderIcon
										attributePrefix="buttonIcon"
										attributes={ attributes }
									/>
								) }
							{ buttonText }
							{ buttonShowIcon &&
								buttonIconPosition === 'right' && (
									<RenderIcon
										attributePrefix="buttonIcon"
										attributes={ attributes }
									/>
								) }
						</button>
					) }
				</form>
				{ ( showSuccessDemo || showErrorDemo ) && (
					<div
						className={ `ablocks-block--form-builder__feedback-message ablocks-block--form-builder__${
							showErrorDemo ? 'error' : 'success'
						}` }
					>
						<p
							className={ `${
								showErrorDemo ? 'error' : 'success'
							}-msg` }
						>
							{ showErrorDemo
								? `Oops!  Something went wrong while submitting the form. Please try again later.`
								: `Congratulations! Your form has been submitted successfully!` }
						</p>
					</div>
				) }
				{ navigatorAccess && (
					<div className="ablocks-block--form-builder__navigator">
						{ formType === 'login' && (
							<div className="ablocks-block--form-builder__navigator-redirect-page">
								{ /* eslint-disable-next-line */ }
								<a href="#">{ registerLabel }</a>|
								{ /* eslint-disable-next-line */ }
								<a href="#">{ forgetPasswordLabel }</a>
							</div>
						) }
						{ ( formType === 'registration' ||
							formType === 'forget_password' ) && (
							<div className="ablocks-block--form-builder__navigator-redirect-page">
								{ /* eslint-disable-next-line */ }
								<a href="#">{ loginLabel }</a>
							</div>
						) }
						{ ( formType === 'registration' ||
							formType === 'forget_password' ||
							formType === 'login' ) && (
							<div className="ablocks-block--form-builder__navigator-home-page">
								{ /* eslint-disable-next-line */ }
								<a href="#">
									{ navigatorIconShow && (
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox={ navigatorIcon.viewBox }
											className="ablocks-svg-icon ablocks-block--form-builder__arrow-icon"
										>
											<path
												d={ navigatorIcon.path }
											></path>
										</svg>
									) }

									{ homeLabel }
								</a>
							</div>
						) }
					</div>
				) }
			</RenderContainer>
		</React.Fragment>
	);
}
