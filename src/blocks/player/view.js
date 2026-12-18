import ABlocksPlayer from './player';
import initOnce from '@Utils/init-once';

function initializePlayer() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--player' ),
		( element ) => {
			new ABlocksPlayer( element, false );
		},
		'ablocksPlayerInit'
	);
}
document.addEventListener( 'DOMContentLoaded', () => {
	initializePlayer();
} );
