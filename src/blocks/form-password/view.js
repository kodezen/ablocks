import ablocksInput from './input';
import initOnce from '@Utils/init-once';

// Initialize ablocksInput for each field, once per element.
function initializeInput() {
	initOnce(
		document.querySelectorAll( '.ablocks-form-builder__field' ),
		( element ) => {
			ablocksInput( element );
		},
		'ablocksPasswordFieldInit'
	);
}

// Initialize Input when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	initializeInput();
} );
