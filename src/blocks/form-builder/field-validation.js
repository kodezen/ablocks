/**
 * Validation for a single `.ablocks-form-builder__field`, shared by the form
 * submit handler (form-builder.js) and the multi-step navigation
 * (form-multi-step/multiForm.js) so both apply exactly the same rules.
 *
 * @param {HTMLElement} field Field wrapper element.
 * @return {{valid: boolean, message: string}} `message` is set only for
 *                                              checkbox-group count errors.
 */
export function validateField( field ) {
	const isRequired = field.getAttribute( 'data-required' ) === 'true';
	const input = field.querySelector( 'input, textarea' );
	const select = field.querySelector( 'select' );
	const checkbox = field.querySelector( 'input[type="checkbox"]' );
	const radio = field.querySelector( 'input[type="radio"]' );
	const checkboxGroup = field.querySelectorAll(
		'.ablocks-form-builder__radio-option'
	);
	const radioButtonChecked = field.querySelector(
		'input[type="radio"]:checked'
	);
	let valid = true;
	let message = '';

	if ( checkboxGroup.length >= 1 ) {
		const minimumValue = parseInt(
			field.getAttribute( 'data-minimum-value' )
		);
		const maximumValue = parseInt(
			field.getAttribute( 'data-maximum-value' )
		);
		const checkedCount = Array.from( checkboxGroup ).filter( ( option ) =>
			option.classList.contains( 'checked' )
		).length;

		if ( minimumValue > checkedCount && isRequired ) {
			valid = false;
			message = `At Least Select ${ minimumValue } Value`;
		} else if ( maximumValue < checkedCount && isRequired ) {
			valid = false;
			message = `Never Select More Than ${ maximumValue } Value`;
		} else if ( isRequired && checkedCount < 1 ) {
			valid = false;
			message = `Checkbox Field Are Required`;
		}
	}

	if ( isRequired ) {
		if ( checkbox && checkboxGroup.length === 0 && ! checkbox.checked ) {
			// Only a single checkbox; groups are counted above.
			valid = false;
		} else if ( radio && ! radioButtonChecked ) {
			valid = false;
		} else if ( input && input.value.trim() === '' ) {
			valid = false;
		} else if ( select && select.value === '' ) {
			valid = false;
		}
	}

	return { valid, message };
}

/**
 * Validate every field inside `container`, flagging each invalid one with the
 * `error-msg` class (and clearing it from valid ones).
 *
 * @param {HTMLElement} container Element holding the fields.
 * @param {Function}    [onError] Called with each checkbox-group message.
 * @return {HTMLElement[]} The invalid fields, in document order.
 */
export function validateFields( container, onError ) {
	const invalid = [];
	container
		.querySelectorAll( '.ablocks-form-builder__field' )
		.forEach( ( field ) => {
			const { valid, message } = validateField( field );
			if ( message && onError ) {
				onError( message );
			}
			field.classList.toggle( 'error-msg', ! valid );
			if ( ! valid ) {
				invalid.push( field );
			}
		} );
	return invalid;
}
