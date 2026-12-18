import ABlocksAccordion from './accordion';
import initOnce from '@Utils/init-once';

function initializeAccordion() {
	initOnce(
		document.querySelectorAll( '.ablocks-block--accordion' ),
		( element ) => {
			new ABlocksAccordion( element, false );
		},
		'ablocksAccordionInit'
	);
}
document.addEventListener( 'DOMContentLoaded', () => {
	initializeAccordion();
} );
