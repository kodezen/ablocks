import ABlocksContentTimeline from './content-timeline';

function initializeContentTimeline() {
	const timelineElements = document.querySelectorAll(
		'.ablocks-block--content-timeline'
	);
	timelineElements.forEach( ( element ) => {
		new ABlocksContentTimeline( element, false );
	} );
}
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initializeContentTimeline );
} else {
	initializeContentTimeline();
}
