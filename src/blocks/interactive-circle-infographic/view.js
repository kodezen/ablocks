import ablocksInteractiveJs from './frontend.js';
import initOnce from '@Utils/init-once';

function initializeInteractiveCircle() {
	initOnce(
		document.querySelectorAll(
			'.ablocks-block--interactive-circle-infographic'
		),
		( element ) => {
			ablocksInteractiveJs( element );
		},
		'ablocksCircleInfographicInit'
	);
}

// Initialize when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	initializeInteractiveCircle();
} );
