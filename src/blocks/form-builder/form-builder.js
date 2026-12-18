import FetchAPI from '@Utils/fetch-api';
import { validateFields as validateFormFields } from './field-validation';
class FormBuilder {
	constructor( element ) {
		this.form = element?.querySelector( 'form.ablocks-form-builder' );
		this.formParent = this.form?.parentNode;

		this.submitButtonDiv = element?.querySelector(
			'.ablocks-form-builder__submit-button'
		);
		this.submitButton = this.form.querySelector( 'button[type="submit"]' );
		this.submitButtonContent = this.submitButton?.innerHTML;
		this.isSubmitting = false;
		this.init();
	}

	init() {
		this.feedbackContainer = this.formParent.querySelector(
			'.ablocks-block--form-builder__feedback-message'
		);
		this.feedbackContainer.style.display = 'none';

		this.form.addEventListener( 'submit', this.handleSubmit.bind( this ) );
	}
	async handleSubmit( event ) {
		event.preventDefault();
		this.submitButton = this.form.querySelector( 'button[type="submit"]' );
		this.submitButtonContent = this.submitButton?.innerHTML;
		if ( ! this.submitButton ) {
			return;
		}
		// 🚫 Prevent multiple submissions
		if ( this.isSubmitting ) {
			return;
		}

		this.isSubmitting = true;
		this.submitButton.disabled = true;

		const hasError = this.validateFields();

		if ( ! hasError ) {
			try {
				this.setLoadingState( true );

				const formData = new FormData( this.form );

				this.collectCheckedOptionsText( formData );

				const formType = formData
					.get( 'action' )
					.replace( 'ablocks/form_builder_', '' )
					.replace( '_handler', '' );

				formData.delete( 'security' );
				formData.delete( 'action' );

				const cleanedFormData = new FormData();
				const fieldCounts = {};

				for ( const [ key, value ] of formData.entries() ) {
					if ( key.endsWith( '[]' ) ) {
						const baseName = key.slice( 0, -2 );
						const index = fieldCounts[ baseName ] || 0;

						cleanedFormData.append(
							`${ baseName }[${ index }]`,
							value
						);
						fieldCounts[ baseName ] = index + 1;
					} else if ( ! cleanedFormData.has( key ) ) {
						cleanedFormData.append( key, value );
					}
				}

				const response = await FetchAPI.post(
					window.ABlocksGlobal?.namespace +
						`form-builder/${ formType }`,
					cleanedFormData
				);

				this.handleResponse( response );
			} catch ( error ) {
				if ( error.response ) {
					this.handleResponse( error.response );
				} else {
					this.showFeedbackMessage(
						'An error occurred. Please try again.',
						'error'
					);
				}
			} finally {
				this.setLoadingState( false );
				this.isSubmitting = false;
				this.submitButton.disabled = false;
			}
		} else {
			// validation failed → unlock
			this.isSubmitting = false;
			this.submitButton.disabled = false;
		}
	}

	collectFieldLabels( formData ) {
		const fields = this.form.querySelectorAll(
			'.ablocks-form-builder__field'
		);

		fields.forEach( ( field ) => {
			const inputs = field.querySelectorAll( 'input, textarea, select' );
			const label = field.querySelector( '.ablocks-form-builder__label' );

			inputs.forEach( ( input ) => {
				if ( input && input.name ) {
					let labelText = '';
					const inputType = input.tagName.toLowerCase();

					if ( label && label.textContent.trim() ) {
						labelText = label.textContent.trim();
					} else if ( input.placeholder ) {
						labelText = input.placeholder;
					} else {
						labelText = input.name;
					}

					formData.append( `${ input.name }_label`, labelText );
					formData.append( `${ input.name }_inputType`, inputType );
				}
			} );
		} );
	}

	validateFields() {
		const invalidFields = validateFormFields( this.form, ( message ) =>
			this.showFeedbackMessage( message, 'error' )
		);
		return invalidFields.length > 0;
	}

	// Collect text of checked options for checkboxes and radio buttons
	collectCheckedOptionsText( data ) {
		const fields = this.form.querySelectorAll(
			'.ablocks-form-builder__field'
		);
		fields.forEach( ( field ) => {
			const checkboxGroup = field.querySelectorAll(
				'.ablocks-form-builder__radio-option'
			);
			const radioGroup = field.querySelectorAll( 'input[type="radio"]' );

			// Collect text for checked checkbox options
			if ( checkboxGroup.length > 0 ) {
				const checkedOptionsText = [];
				checkboxGroup.forEach( ( option ) => {
					if ( option.classList.contains( 'checked' ) ) {
						checkedOptionsText.push( option.innerText.trim() );
					}
				} );

				if ( checkedOptionsText.length > 0 ) {
					const checkboxName = field.querySelector(
						'input[type="checkbox"]'
					)?.name;
					if ( checkboxName ) {
						data[ checkboxName ] = checkedOptionsText.join( ', ' );
					}
				}
			}

			// Collect text for checked radio options
			if ( radioGroup.length > 0 ) {
				const selectedRadio = Array.from( radioGroup ).find(
					( radio ) => radio.checked
				);
				if ( selectedRadio ) {
					const radioName = selectedRadio.name;
					const radioText =
						selectedRadio.parentElement.innerText.trim(); // Assuming text is in the parent element
					data[ radioName ] = radioText;
				}
			}
		} );
	}
	setLoadingState( isLoading ) {
		if ( ! this.submitButton ) {
			return;
		}
		if ( isLoading ) {
			// Emptying the button would collapse it to its padding, so pin
			// the size it has now. Measured on every submit (not cached once)
			// so a resize or another breakpoint between submits is respected.
			this.submitButton.style.width = `${ this.submitButton.offsetWidth }px`;
			this.submitButton.style.height = `${ this.submitButton.offsetHeight }px`;
			this.submitButton.disabled = true;
			this.submitButton.innerHTML = ''; // Clear the text and icon
			this.submitButton.classList.add( 'loading' );
			this.submitButton.setAttribute( 'aria-busy', 'true' );
		} else {
			this.submitButton.disabled = false;
			this.submitButton.style.width = '';
			this.submitButton.style.height = '';
			this.submitButton.innerHTML = this.submitButtonContent; // Restore the text and icon
			this.submitButton.classList.remove( 'loading' );
			this.submitButton.removeAttribute( 'aria-busy' );
		}
	}

	handleResponse( response ) {
		const success = response?.data?.success;
		const message = success
			? response?.data?.data?.confirmationNotice
			: response?.data?.data?.message;
		const afterFormSubmission = response?.data?.data?.afterFormSubmission;
		const confirmationType = response?.data?.data?.confirmationType;
		const feedbackType = success ? 'success' : 'error';
		const feedbackMessage = message;
		const redirect_url = response?.data?.data?.redirect_url;
		const newTab = response?.data?.data?.link_target;
		const formType = response?.data?.data?.formType;
		if ( confirmationType === 'success' || newTab ) {
			this.showFeedbackMessage( feedbackMessage, feedbackType );
		}
		if ( success && redirect_url && confirmationType === 'redirect' ) {
			if ( newTab ) {
				// Open the URL in a new tab if newTab is true
				this.form.reset();
				window.open( redirect_url, '_blank' );
				if ( afterFormSubmission === 'hide' ) {
					this.form.style.display = 'none';
				}
				if ( formType === 'login' || formType === 'registration' ) {
					setTimeout( () => {
						window.location.reload();
					}, 2000 );
				}
			} else if ( formType === 'login' || formType === 'registration' ) {
				this.showFeedbackMessage( feedbackMessage, feedbackType );
				setTimeout( () => {
					window.location.href = redirect_url;
				}, 2000 );
			} else {
				window.location.href = redirect_url;
			}
		} else if ( success === true && afterFormSubmission === 'reset' ) {
			this.form.reset();
			// Reload page for login/registration forms
			if ( formType === 'login' || formType === 'registration' ) {
				setTimeout( () => {
					window.location.reload();
				}, 2000 );
			} else {
				setTimeout( () => {
					this.feedbackContainer.style.display = 'none';
				}, 20000 );
			}
		} else if ( success === true && afterFormSubmission === 'hide' ) {
			this.form.reset();
			this.form.style.display = 'none';
			setTimeout( () => {
				this.form.style.display = 'flex';
				this.feedbackContainer.style.display = 'none';
			}, 20000 );
		}
	}

	showFeedbackMessage( message, type ) {
		this.feedbackContainer.style.display = 'block';

		this.feedbackContainer.innerHTML = `<p class="${ type }-msg">${ message }</p>`;
		this.feedbackContainer.className =
			'ablocks-block--form-builder__feedback-message'; // Reset classes
		this.feedbackContainer.classList.add(
			'ablocks-block--form-builder__' + type
		);
	}
}

export default FormBuilder;
