import ABlocksCountDown from './countDown';
import initOnce from '@Utils/init-once';

function initializeCountdown() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--countdown' ),
		( element ) => {
			ABlocksCountDown( element, true );
		},
		'ablocksCountdownInit'
	);
}

document.addEventListener( 'DOMContentLoaded', () => {
	initializeCountdown();
} );
