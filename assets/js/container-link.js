/**
 * aBlocks — Linked Container clicks (frontend).
 *
 * A linked Container renders its link as an overlay <a> beneath its content, so
 * nested blocks never end up inside an anchor and keep their hover states,
 * text selection and own controls. That content also covers the overlay, so a
 * click on it is handed to the overlay here. The overlay stays a real link, and
 * clicking it keeps its target, rel, modifier-key and keyboard behaviour.
 */
( function () {
	'use strict';

	var CONTAINER =
		'.ablocks-block--container.ablocks-block--container-has-link-overlay';
	var OVERLAY_CLASS = 'ablocks-block-container__link-overlay';

	// Anything with its own action keeps it. The blocks listed drive their
	// controls from plain elements, so the markup alone does not reveal them.
	var INTERACTIVE = [
		'a[href]:not([href="#"])',
		'button',
		'input',
		'select',
		'textarea',
		'label',
		'summary',
		'audio',
		'video[controls]',
		'iframe',
		'object',
		'embed',
		'[contenteditable]',
		'[onclick]',
		'[tabindex]:not([tabindex="-1"])',
		'[role="button"]',
		'[role="link"]',
		'[role="tab"]',
		'[role="menuitem"]',
		'[role="checkbox"]',
		'[role="radio"]',
		'[role="switch"]',
		'[role="option"]',
		'[role="slider"]',
		'[role="combobox"]',
		'[role="textbox"]',
		'.ablocks-block--accordion',
		'.ablocks-block--tabs',
		'.ablocks-block--carousel',
		'.ablocks-block--menu',
		'.ablocks-block--modal',
		'.ablocks-block--image-hotspot',
		'.ablocks-block--interactive-circle-infographic',
		'.ablocks-block--coupon',
		'.ablocks-block--filterable-cards',
		'.ablocks-block--loop-builder',
		'.ablocks-block--lottie-animation',
		'.ablocks-block--news-ticker',
		'.ablocks-block--notice',
		'.ablocks-block--player',
		'.ablocks-block--scroll-to-top',
		'.ablocks-block--search',
		'.ablocks-block--social-shares',
		'.ablocks-block--table-of-content',
		'[class*="ablocks-block--form"]',
		'[class*="ablocks-block--academy"]',
	].join( ',' );

	function getOverlay( container ) {
		var children = container.children;
		for ( var i = 0; i < children.length; i++ ) {
			if ( children[ i ].classList.contains( OVERLAY_CLASS ) ) {
				return children[ i ];
			}
		}
		return null;
	}

	document.addEventListener( 'click', function ( event ) {
		var target = event.target;
		if ( event.defaultPrevented || ! target || ! target.closest ) {
			return;
		}

		var container = target.closest( CONTAINER );
		if ( ! container ) {
			return;
		}

		// An interactive ancestor outside this Container (a linked Container in
		// a tab panel, say) says nothing about this click.
		var interactive = target.closest( INTERACTIVE );
		if ( interactive && container.contains( interactive ) ) {
			return;
		}

		// The end of a drag-select, not a click on the link.
		var selection = window.getSelection ? window.getSelection() : null;
		if ( selection && ! selection.isCollapsed ) {
			return;
		}

		var overlay = getOverlay( container );
		if ( ! overlay || ! overlay.hasAttribute( 'href' ) ) {
			return;
		}

		// A placeholder link inside the box (href="#") must not also jump the page.
		event.preventDefault();

		overlay.dispatchEvent(
			new window.MouseEvent( 'click', {
				bubbles: true,
				cancelable: true,
				view: window,
				ctrlKey: event.ctrlKey,
				shiftKey: event.shiftKey,
				altKey: event.altKey,
				metaKey: event.metaKey,
			} )
		);
	} );
} )();
