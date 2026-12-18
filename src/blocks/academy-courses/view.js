import initOnce from '@Utils/init-once';

const LAYOUTS = [ 'grid', 'list' ];

// Remember a visitor's choice for the session, so paging keeps the layout.
const storageKey = ( element ) =>
	`ablocks-academy-courses-layout-${ element.dataset.blockId || '' }`;

function setLayout( element, layout ) {
	LAYOUTS.forEach( ( item ) =>
		element.classList.toggle(
			`ablocks-academy-courses--${ item }`,
			item === layout
		)
	);
	element.dataset.layout = layout;
	element
		.querySelectorAll( '.ablocks-academy-courses__layout-button' )
		.forEach( ( button ) =>
			button.setAttribute(
				'aria-pressed',
				String( button.dataset.layout === layout )
			)
		);
}

function initializeLayoutSwitcher() {
	initOnce(
		document.querySelectorAll( '.ablocks-academy-courses' ),
		( element ) => {
			const buttons = element.querySelectorAll(
				'.ablocks-academy-courses__layout-button'
			);
			if ( ! buttons.length ) {
				return;
			}
			try {
				const saved = window.sessionStorage.getItem(
					storageKey( element )
				);
				if ( LAYOUTS.includes( saved ) ) {
					setLayout( element, saved );
				}
			} catch ( e ) {}
			buttons.forEach( ( button ) =>
				button.addEventListener( 'click', () => {
					const layout = button.dataset.layout;
					if ( ! LAYOUTS.includes( layout ) ) {
						return;
					}
					setLayout( element, layout );
					try {
						window.sessionStorage.setItem(
							storageKey( element ),
							layout
						);
					} catch ( e ) {}
				} )
			);
		},
		'ablocksAcademyCoursesInit'
	);
}

document.addEventListener( 'DOMContentLoaded', () => {
	initializeLayoutSwitcher();
} );
