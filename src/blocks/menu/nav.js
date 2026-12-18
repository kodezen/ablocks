import {
	FULL_WIDTH_CLASS,
	fitFullWidthMegaMenu,
} from '../menu-child-mega/full-width';

class ABlocksNav {
	constructor( element, isFrontend = false ) {
		this.element = element;
		const menuDevice = element?.getAttribute( 'data-menu-device' );
		this.menuDevice = menuDevice;
		this.mobileMenuPosition =
			element?.getAttribute( 'data-mobile-menu-position' ) ||
			'below-header';
		this.menu = element?.querySelector( `.ablocks-menu-${ menuDevice }` );
		// Must run before the cloneNode() below: the clone (the mobile/tablet
		// panel) copies classes but not listeners, so marking after it would
		// leave the panel without the active item.
		this.markCurrentMenuItems( isFrontend );
		this.newMenu = this.menu?.cloneNode( true );
		this.mainMenu = this.newMenu?.querySelector( '.ablocks-main-menu' );
		this.initMenuTriggers( isFrontend );
		this.initMenuItems( isFrontend );
		this.initDesktopClickTrigger( isFrontend );
		this.initFullWidthMegaMenus( isFrontend );
		this.editorDiv = document?.querySelector(
			'.interface-navigable-region.interface-interface-skeleton__content'
		);
		this.menuLists = this.element.querySelectorAll(
			'.ablocks-block--menu-item'
		);
	}
	/**
	 * Mark the menu items whose own link points to the current page as active.
	 * The click handler only lives in memory, so a same-tab link click would
	 * otherwise lose the active state when the linked page loads. Frontend only.
	 *
	 * @param {boolean} isFrontend Whether the menu is rendered on the frontend.
	 */
	markCurrentMenuItems( isFrontend ) {
		if ( ! isFrontend || ! this.element ) {
			return;
		}

		const current = window.location;
		const trimSlash = ( path ) => path.replace( /\/+$/, '' );

		this.element
			.querySelectorAll( '.ablocks-block--menu-item' )
			.forEach( ( item ) => {
				// The item's own label link (not a link inside its panel).
				const link = Array.from( item.children ).find( ( child ) =>
					child.classList?.contains( 'ablocks-menu-item__link' )
				);
				const href = link?.getAttribute( 'href' )?.trim();
				if (
					! href ||
					href.startsWith( '#' ) ||
					! /^https?:$/.test( link.protocol )
				) {
					return;
				}

				if (
					link.origin === current.origin &&
					trimSlash( link.pathname ) ===
						trimSlash( current.pathname ) &&
					link.search === current.search &&
					( ! link.hash || link.hash === current.hash )
				) {
					item.classList.add( 'ablocks-block--menu-item-active' );
				}
			} );
	}

	initMenuTriggers( isFrontend ) {
		const toggleButton = this.element?.querySelector(
			`.ablocks-menu-${ this.menuDevice }__trigger`
		);
		this.toggleButton = toggleButton;
		toggleButton?.addEventListener( 'click', () =>
			this.toggleMenu( isFrontend )
		);
	}

	initMenuItems( isFrontend ) {
		if ( ! isFrontend || ! this.mainMenu ) {
			return;
		}

		const menuItems =
			this.mainMenu?.querySelectorAll( '.ablocks-menu-item' );
		menuItems.forEach( ( menuItem ) => {
			menuItem?.addEventListener( 'click', ( event ) => {
				event.stopPropagation();
				this.toggleMenuItem( menuItem, event );
			} );
		} );
	}

	toggleMenuItem( menuItem, event ) {
		if ( ! event.target.closest( '.ablocks-menu-child-mega' ) ) {
			menuItem.classList.toggle( 'ablocks-sub-menu--active' );
		}
	}

	toggleMenu = ( isFrontend ) => {
		const newMenu = this.newMenu;
		if ( ! isFrontend ) {
			this.menu.classList.toggle(
				`ablocks-menu-${ this.menuDevice }--active`
			);
		}
		newMenu.style.position = 'absolute';

		if ( this.mobileMenuPosition === 'overlay-header' ) {
			// Legacy placement: anchor to the trigger button's own box.
			const toggleButtonRect = this.toggleButton.getBoundingClientRect();
			newMenu.style.top = `${
				toggleButtonRect.bottom + window.scrollY
			}px`;
			newMenu.style.right = `${
				window.innerWidth - toggleButtonRect.right
			}px`;
		} else {
			// Default placement: anchor to the bottom of the row containing
			// the trigger (the block's parent element) so the panel opens
			// below the whole header instead of over taller siblings (e.g. a
			// logo) sharing the same row. Falls back to the trigger button if
			// the block has no parent at toggle time.
			const anchorElement =
				this.element?.parentElement || this.toggleButton;
			const anchorRect = anchorElement.getBoundingClientRect();
			newMenu.style.top = `${ anchorRect.bottom + window.scrollY }px`;
		}

		newMenu.classList.add( 'ablocks-menu--outside' );
		newMenu?.classList.toggle(
			`ablocks-menu-${ this.menuDevice }--active`
		);
		if ( isFrontend ) {
			document.body.appendChild( newMenu );
		}
	};

	toggleSubMenu( subMenu ) {
		subMenu.classList.toggle( 'ablocks-menu-child-sub--active' );
	}

	toggleMegaMenu( megaMenu, event ) {
		if ( ! event.target.closest( '.ablocks-menu-child-mega--active' ) ) {
			megaMenu.classList.toggle( 'ablocks-menu-child-mega--active' );
		}
	}
	handleListClick( event ) {
		const button = event.target.closest( '.ablocks-block--menu-item' );
		if ( ! button ) {
			return;
		}
		this.menuLists.forEach( ( el ) =>
			el.classList.remove( 'ablocks-block--menu-item-active' )
		);
		button.classList.add( 'ablocks-block--menu-item-active' );
	}
	init() {
		this.menuLists.forEach( ( button ) => {
			button.addEventListener( 'click', ( e ) => {
				this.handleListClick( e );
			} );
		} );
	}

	/**
	 * Open sub-menus / mega-menus on click instead of hover, when the menu opts
	 * in via data-submenu-trigger="click". Frontend only; hover mode is untouched.
	 */
	initDesktopClickTrigger( isFrontend ) {
		if (
			! isFrontend ||
			this.element?.getAttribute( 'data-submenu-trigger' ) !== 'click'
		) {
			return;
		}

		const root = this.element;
		this.clickItems = [];

		root.querySelectorAll( '.ablocks-menu-item' ).forEach( ( item ) => {
			// Only items that actually own a sub-menu / mega-menu panel.
			const hasPanel = Array.from( item.children ).some(
				( child ) =>
					child.classList &&
					( child.classList.contains( 'ablocks-menu-child-sub' ) ||
						child.classList.contains( 'ablocks-menu-child-mega' ) )
			);
			if ( ! hasPanel ) {
				return;
			}

			// The item's own label link (not a link inside its panel).
			const link = Array.from(
				item.querySelectorAll( '.ablocks-menu-item__link, a' )
			).find( ( el ) => el.closest( '.ablocks-menu-item' ) === item );
			if ( ! link ) {
				return;
			}

			this.clickItems.push( item );
			link.setAttribute( 'aria-haspopup', 'true' );
			link.setAttribute( 'aria-expanded', 'false' );

			const openSubmenu = ( event ) => {
				// Parent with a panel opens the panel instead of navigating.
				event.preventDefault();
				event.stopPropagation();
				const willOpen = ! item.classList.contains(
					'ablocks-submenu-open'
				);
				this.closeSiblingSubmenus( item );
				item.classList.toggle( 'ablocks-submenu-open', willOpen );
				link.setAttribute( 'aria-expanded', String( willOpen ) );
			};

			link.addEventListener( 'click', openSubmenu );

			// The dropdown icon is a sibling of the link (not a descendant),
			// so it needs the SAME handler bound directly to receive clicks.
			const dropdownIcon = Array.from( item.children ).find(
				( child ) =>
					child.classList &&
					child.classList.contains(
						'ablocks-menu-item__dropdown-icon'
					)
			);
			dropdownIcon?.addEventListener( 'click', openSubmenu );
		} );

		if ( ! this.clickItems.length ) {
			return;
		}

		// Close when clicking outside the menu.
		document.addEventListener( 'click', ( event ) => {
			if ( ! root.contains( event.target ) ) {
				this.closeAllSubmenus();
			}
		} );

		// Close on Escape.
		root.addEventListener( 'keydown', ( event ) => {
			if ( event.key === 'Escape' ) {
				this.closeAllSubmenus();
			}
		} );
	}

	/**
	 * Stretch full-width mega menus to the window edges. Measured again before
	 * each opening, since the header can move after load (fonts, sticky
	 * headers), and on resize. Frontend only; the editor measures in render.js.
	 *
	 * @param {boolean} isFrontend Whether the menu is rendered on the frontend.
	 */
	initFullWidthMegaMenus( isFrontend ) {
		if ( ! isFrontend || ! this.element ) {
			return;
		}
		const panels = this.element.querySelectorAll(
			`.${ FULL_WIDTH_CLASS }`
		);
		if ( ! panels.length ) {
			return;
		}

		const fitAll = () => panels.forEach( fitFullWidthMegaMenu );
		panels.forEach( ( panel ) => {
			const fit = () => fitFullWidthMegaMenu( panel );
			panel.parentElement?.addEventListener( 'pointerenter', fit );
			panel.parentElement?.addEventListener( 'focusin', fit );
		} );

		let frame = 0;
		window.addEventListener( 'resize', () => {
			window.cancelAnimationFrame( frame );
			frame = window.requestAnimationFrame( fitAll );
		} );
		window.addEventListener( 'load', fitAll );
		fitAll();
	}

	closeSubmenu( item ) {
		item.classList.remove( 'ablocks-submenu-open' );
		const link = Array.from(
			item.querySelectorAll( '.ablocks-menu-item__link, a' )
		).find( ( el ) => el.closest( '.ablocks-menu-item' ) === item );
		link?.setAttribute( 'aria-expanded', 'false' );
	}

	closeSiblingSubmenus( item ) {
		const parentList = item.parentElement;
		if ( ! parentList ) {
			return;
		}
		Array.from( parentList.children ).forEach( ( sibling ) => {
			if (
				sibling !== item &&
				sibling.classList?.contains( 'ablocks-submenu-open' )
			) {
				this.closeSubmenu( sibling );
			}
		} );
	}

	closeAllSubmenus() {
		( this.clickItems || [] ).forEach( ( item ) =>
			this.closeSubmenu( item )
		);
	}
}

export default ABlocksNav;
