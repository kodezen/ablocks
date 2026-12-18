import FormBuilder from './form-builder';
import initOnce from '@Utils/init-once';

function initializeForms() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--form-builder' ),
		( formBlock ) => {
			new FormBuilder( formBlock );
		},
		'ablocksFormBuilderInit'
	);
}

// Initialize forms when the DOM is fully loaded (guarded against double init so
// the submit handler is never bound twice — which would submit the form twice).
document.addEventListener( 'DOMContentLoaded', initializeForms );
