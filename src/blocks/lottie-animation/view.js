import ABlocksLottie from './lottie';
import initOnce from '@Utils/init-once';

function initializeLottieAnimation() {
	initOnce(
		document.querySelectorAll( '.ablocks-lottie-container' ),
		( element ) => {
			new ABlocksLottie( element, true );
		},
		'ablocksLottieViewInit'
	);
}

document.addEventListener( 'DOMContentLoaded', () => {
	initializeLottieAnimation();
} );
