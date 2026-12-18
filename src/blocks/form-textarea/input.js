import { __ } from '@wordpress/i18n';

function ablocksInput( element ) {
	const input = element?.querySelector(
		'.ablocks-form-builder__field__text'
	);
	const checkRequired = element?.getAttribute( 'data-required' );

	// Use the saved Error Message attribute (rendered into the DOM), falling
	// back to the localized default when no custom message was set.
	const requiredErrorMsg =
		element
			?.querySelector( '.ablocks-block-error-msg' )
			?.textContent?.trim() || __( 'This field is required', 'ablocks' );

	if ( input && checkRequired === 'true' ) {
		input.addEventListener( 'focusout', () => {
			if ( input.value.trim() === '' ) {
				element.classList.add( 'error-msg' );
				const errorDiv = element.querySelector(
					'.ablocks-block-error-msg'
				);
				if ( errorDiv ) {
					errorDiv.textContent = requiredErrorMsg;
				}
			}
		} );
	}
	input?.addEventListener( 'input', () => {
		if ( input.value.trim() !== '' ) {
			element.classList.remove( 'error-msg' );
		}
	} );
}

export default ablocksInput;
