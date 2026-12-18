import ABlocksTabs from './tabs';
import initOnce from '@Utils/init-once';

function initializeTabs() {
	initOnce(
		document.querySelectorAll( '.ablocks-block-tabs' ),
		( element ) => {
			new ABlocksTabs( element, false );
		},
		'ablocksTabsInit'
	);
}
document.addEventListener( 'DOMContentLoaded', () => {
	initializeTabs();
} );
