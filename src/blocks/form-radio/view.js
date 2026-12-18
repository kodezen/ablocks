import ablocksInput from './input';
import initOnce from '@Utils/init-once';

// Initialize ablocksInput for each radio field, once per element.
function initializeInput() {
	initOnce(
		document.querySelectorAll( '.ablocks-form-builder__radio-field' ),
		( element ) => {
			ablocksInput( element );
		},
		'ablocksRadioFieldInit'
	);
}

// Initialize Input when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	initializeInput();
} );
