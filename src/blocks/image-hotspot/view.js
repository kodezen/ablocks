import ABImageHotspot from './image-hotspot';
import initOnce from '@Utils/init-once';

function initialImageHotspot() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--image-hotspot' ),
		( element ) => {
			new ABImageHotspot( element );
		},
		'ablocksHotspotInit'
	);
}

document.addEventListener( 'DOMContentLoaded', () => {
	initialImageHotspot();
} );
