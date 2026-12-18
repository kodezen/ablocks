import ABlocksAnimation from './blocks-common/animation';

import './../assets/scss/blocks-common.scss';
function ABlocksAnimationInit() {
	const animationElements = document.querySelectorAll( '.ablocks-invisible' );
	if ( animationElements?.length ) {
		animationElements.forEach( ( element ) => {
			new ABlocksAnimation( element );
		} );
	}
}

// Initialize counters when the DOM is fully loaded
document.addEventListener( 'DOMContentLoaded', () => {
	ABlocksAnimationInit();
} );
