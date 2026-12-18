import ablocksToggle from './toggle';
import initOnce from '@Utils/init-once';

function initializeToggle() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--toggle' ),
		( element ) => {
			ablocksToggle( element );
		},
		'ablocksToggleInit'
	);
}

// Initialize when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	initializeToggle();
} );
