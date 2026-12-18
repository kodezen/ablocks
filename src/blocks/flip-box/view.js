import ablocksFlipBox from './flip-box';
import initOnce from '@Utils/init-once';

function initializeFlipBox() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--flip-box' ),
		( element ) => {
			ablocksFlipBox( element );
		},
		'ablocksFlipBoxInit'
	);
}

document.addEventListener( 'DOMContentLoaded', () => {
	initializeFlipBox();
} );
