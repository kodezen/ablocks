import ABlocksNav from './nav';
function initializeMenu() {
	const menuElements = document.querySelectorAll( '.ablocks-block--menu' );
	menuElements.forEach( ( element ) => {
		const nav = new ABlocksNav( element, true );
		nav.init();
	} );
}

// Initialize counters when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	initializeMenu();
} );
