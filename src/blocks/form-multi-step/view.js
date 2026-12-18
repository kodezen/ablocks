import ABlockFormMultiStep from './multiForm';
import initOnce from '@Utils/init-once';

function initializeMultiStep() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--form-multi-step' ),
		( element ) => {
			new ABlockFormMultiStep( element, false );
		},
		'ablocksMultiStepInit'
	);
}

// Initialize when the DOM is fully loaded (guarded against double init).
document.addEventListener( 'DOMContentLoaded', () => {
	initializeMultiStep();
} );
