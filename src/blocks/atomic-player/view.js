import '@Blocks/atomic-shared/view';

/**
 * YouTube click-to-load: swap the poster facade for the real embed. The embed
 * URL already asks for autoplay, so the visitor's click starts the video.
 */
const ALLOW =
	'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

const play = ( facade ) => {
	const src = facade.getAttribute( 'data-src' );
	if (
		! src ||
		! /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\//.test( src )
	) {
		return;
	}
	const iframe = document.createElement( 'iframe' );
	iframe.className = 'ablocks-atomic-player__media';
	iframe.src = src;
	iframe.title = facade.getAttribute( 'data-title' ) || '';
	iframe.allow = ALLOW;
	iframe.allowFullscreen = true;
	iframe.referrerPolicy = 'strict-origin-when-cross-origin';
	facade.replaceWith( iframe );
	iframe.focus();
};

document.addEventListener( 'click', ( event ) => {
	const facade = event.target.closest?.( '.ablocks-atomic-player__facade' );
	if ( facade ) {
		event.preventDefault();
		play( facade );
	}
} );
