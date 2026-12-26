import React, { useEffect } from 'react';
import GlobalColorSettings from './globalColor';
import GlobalTypographySettings from './globalTypography';
import { Formik, Form } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import {
	FetchSettings,
	updateSettings,
} from '../../dashboard/redux/Slices/settingsSlice';
import { __ } from '@wordpress/i18n';
import GlobalThemeStyle from './globalThemeStyle';
import ContentStyleTabs from '@Components/content-style-tabs';
import Separator from '@Components/separator';
import { deepEqual, useHeaderSaveButton } from './utils';
import { settings } from '@Utils/helper';

const FormInner = () => {
	const settings_data = useSelector( ( state ) => state.settings );
	const dispatch = useDispatch();

	useEffect( () => {
		if ( ! settings_data?.data ) {
			dispatch( FetchSettings() );
		}
	}, [] );

	const onSubmit = async ( values, actions ) => {
		try {
			await dispatch( updateSettings( { values } ) ).unwrap();

			const editorDispatch = wp.data.dispatch( 'core/editor' );
			if ( editorDispatch?.savePost ) {
				await editorDispatch.savePost();
			}
			await dispatch( FetchSettings() ).unwrap();
			setTimeout( () => {
				window.location.reload();
			}, 100 );
		} catch ( error ) {
			actions.setSubmitting( false );
		}
	};

	return (
		<Formik
			initialValues={ {
				global_body_text_color: '',
				global_body_typography: {},
				global_body_paragraph_space: {},
				global_link_color: '',
				global_link_typography: {},
				global_link_hover_color: '',
				global_link_hover_typography: {},
				global_h1_color: '',
				global_h1_typography: {},
				global_h2_color: '',
				global_h2_typography: {},
				global_h3_color: '',
				global_h3_typography: {},
				global_h4_color: '',
				global_h4_typography: {},
				global_h5_color: '',
				global_h5_typography: {},
				global_h6_color: '',
				global_h6_typography: {},
				...settings_data?.data,
				global_color: settings.global_color,
				global_typography: settings.global_typography,
				global_font_family_fallback:
					settings.global_font_family_fallback,
			} }
			onSubmit={ onSubmit }
			enableReinitialize={ true }
		>
			{ ( { handleSubmit, isSubmitting, values, initialValues } ) => {
				const hasChanges = ! deepEqual( values, initialValues );
				const insertSaveButton = useHeaderSaveButton(
					hasChanges,
					isSubmitting,
					handleSubmit
				);

				useEffect( () => {
					const handleClick = ( e ) => {
						if ( ! hasChanges ) {
							return;
						}
						const target = e.target.closest( 'button' );
						if (
							target &&
							( target.getAttribute( 'aria-controls' ) ===
								'edit-post:block' ||
								target.getAttribute( 'aria-label' ) ===
									'Settings' )
						) {
							e.preventDefault();
							e.stopPropagation();
							alert(
								__(
									'Please save your global changes first.',
									'ablocks'
								)
							);
						}
					};
					document.addEventListener( 'click', handleClick, true );
					return () =>
						document.removeEventListener(
							'click',
							handleClick,
							true
						);
				}, [ hasChanges ] );

				// Window lock functionality - Lock editor top bar and content area
				useEffect( () => {
					if ( hasChanges ) {
						const elements = [
							'.interface-navigable-region.interface-interface-skeleton__header[aria-label="Editor top bar"]',
							'.interface-navigable-region.interface-interface-skeleton__content[aria-label="Editor content"]',
						];

						const overlays = elements
							.map( ( selector ) => {
								const element =
									document.querySelector( selector );
								if ( ! element ) {
									return null;
								}

								const overlay = document.createElement( 'div' );
								overlay.className =
									'ablocks-window-lock-overlay';
								overlay.addEventListener(
									'click',
									( e ) => {
										e.preventDefault();
										e.stopPropagation();
										alert(
											__(
												'Please save your global changes first.',
												'ablocks'
											)
										);
									},
									true
								);

								element.classList.add(
									'ablocks-locked-element'
								);
								element.appendChild( overlay );
								return { element, overlay };
							} )
							.filter( Boolean );

						return () => {
							overlays.forEach( ( { element, overlay } ) => {
								overlay.remove();
								element.classList.remove(
									'ablocks-locked-element'
								);
							} );
						};
					}
				}, [ hasChanges ] );

				useEffect( () => {
					insertSaveButton();
					const interval = setInterval( insertSaveButton, 100 );
					return () => {
						clearInterval( interval );
						document.querySelector( '.header-save-btn' )?.remove();
					};
				}, [
					hasChanges,
					isSubmitting,
					handleSubmit,
					insertSaveButton,
				] );

				return (
					<Form className="ablocks-global-settings">
						<ContentStyleTabs
							content={
								<>
									<GlobalColorSettings />
									<Separator />
									<GlobalTypographySettings />
								</>
							}
							style={ <GlobalThemeStyle /> }
							firstTabLabel={ __( 'Design System', 'ablocks' ) }
							secondTabLabel={ __( 'Theme Style', 'ablocks' ) }
						/>
					</Form>
				);
			} }
		</Formik>
	);
};

export default FormInner;
