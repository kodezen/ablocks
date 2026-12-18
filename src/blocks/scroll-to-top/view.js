import ScrollToTop from './scroll';
import initOnce from '@Utils/init-once';

document.addEventListener( 'DOMContentLoaded', () => {
	initOnce(
		document.querySelectorAll( '.ablocks-block--scroll-to-top' ),
		( element ) => {
			new ScrollToTop( element, true );
		},
		'ablocksScrollTopInit'
	);
} );
