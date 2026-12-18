import ablocksCarousel from './carousel';
import initOnce from '@Utils/init-once';

// Initialize each carousel once per element.
function ABlocksCarouselInit() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--carousel' ),
		( element ) => {
			ablocksCarousel( element, true );
		},
		'ablocksCarouselInit'
	);
}

// Initialize when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	ABlocksCarouselInit();
} );
