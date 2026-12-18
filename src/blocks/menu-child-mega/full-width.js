/**
 * Full-width mega menu panels.
 *
 * The panel is absolutely positioned against whatever positioned ancestor the
 * header happens to have, so CSS alone cannot know how far that box sits from
 * the window edge. This measures the panel and stores, in custom properties
 * that style.css applies to .ablocks-menu-child-mega--full-width:
 *
 * - --ablocks-mega-menu-left / -width: where the panel goes (the window,
 *   less the panel's own horizontal margins).
 * - --ablocks-mega-menu-inner-width: its width inside the borders, which the
 *   Content Width gutters are worked out from (styling.js).
 * - --ablocks-mega-menu-content-left / -right: the gutters that line the
 *   content up with the menu's container, used when Content Width is empty.
 *
 * Without them the panel keeps the default left: 0 / width: 100% and no gutters.
 */

export const FULL_WIDTH_CLASS = 'ablocks-menu-child-mega--full-width';

const PROPERTIES = [
	'--ablocks-mega-menu-left',
	'--ablocks-mega-menu-width',
	'--ablocks-mega-menu-inner-width',
	'--ablocks-mega-menu-content-left',
	'--ablocks-mega-menu-content-right',
];

export const clearFullWidthMegaMenu = ( panel ) => {
	PROPERTIES.forEach( ( property ) =>
		panel?.style.removeProperty( property )
	);
};

const px = ( value ) => parseFloat( value ) || 0;

/**
 * The box the content lines up with by default: the content box of the
 * element that holds the menu (a header row, a boxed container, a theme
 * layout wrapper…).
 *
 * @param {HTMLElement} panel The .ablocks-menu-child-mega element.
 */
const getMenuContainerBox = ( panel ) => {
	const holder = panel.closest( '.ablocks-block--menu' )?.parentElement;
	if ( ! holder ) {
		return null;
	}
	const style = holder.ownerDocument.defaultView.getComputedStyle( holder );
	const rect = holder.getBoundingClientRect();
	return {
		left: rect.left + px( style.borderLeftWidth ) + px( style.paddingLeft ),
		right:
			rect.right -
			px( style.borderRightWidth ) -
			px( style.paddingRight ),
	};
};

/**
 * Places a full-width panel.
 *
 * @param {HTMLElement} panel The .ablocks-menu-child-mega element.
 * @return {?{contentWidth: number}} The width the panel's content gets, or
 * null when the panel is not a full-width dropdown here.
 */
export const fitFullWidthMegaMenu = ( panel ) => {
	const doc = panel?.ownerDocument;
	const view = doc?.defaultView;
	if ( ! view ) {
		return null;
	}

	const style = view.getComputedStyle( panel );
	// Inside the hamburger panel the mega menu is static and already fills
	// the panel; a hidden (display: none) panel has nothing to measure.
	if ( style.position !== 'absolute' || ! panel.getClientRects().length ) {
		clearFullWidthMegaMenu( panel );
		return null;
	}

	// The editor canvas when it is not an iframe, the viewport otherwise.
	const canvas = panel.closest( '.editor-styles-wrapper' );
	const bounds = canvas
		? {
				left: canvas.getBoundingClientRect().left + canvas.clientLeft,
				width: canvas.clientWidth,
		  }
		: { left: 0, width: doc.documentElement.clientWidth };

	// The panel's own horizontal margins inset it from the window edges.
	const marginLeft = px( style.marginLeft );
	const marginRight = px( style.marginRight );
	const left = bounds.left + marginLeft;
	const width = Math.max( 0, bounds.width - marginLeft - marginRight );

	// Shifting `left` by the distance between the panel's edge and the target
	// edge lines them up, whatever the containing block or transform.
	const currentLeft = px( style.left );
	const offset = panel.getBoundingClientRect().left - left;

	const borderLeft = px( style.borderLeftWidth );
	const borderRight = px( style.borderRightWidth );
	const innerLeft = left + borderLeft;
	const innerRight = left + width - borderRight;

	const box = getMenuContainerBox( panel );
	const contentLeft = box
		? Math.max( 0, Math.min( box.left, innerRight ) - innerLeft )
		: 0;
	const contentRight = box
		? Math.max( 0, innerRight - Math.max( box.right, innerLeft ) )
		: 0;

	panel.style.setProperty(
		'--ablocks-mega-menu-left',
		`${ currentLeft - offset }px`
	);
	panel.style.setProperty( '--ablocks-mega-menu-width', `${ width }px` );
	panel.style.setProperty(
		'--ablocks-mega-menu-inner-width',
		`${ innerRight - innerLeft }px`
	);
	panel.style.setProperty(
		'--ablocks-mega-menu-content-left',
		`${ contentLeft }px`
	);
	panel.style.setProperty(
		'--ablocks-mega-menu-content-right',
		`${ contentRight }px`
	);

	// The padding resolves against the variables set above: the gutters plus
	// the panel's own padding. What is left is the width the content gets.
	const resolved = view.getComputedStyle( panel );
	return {
		contentWidth: Math.max(
			0,
			innerRight -
				innerLeft -
				px( resolved.paddingLeft ) -
				px( resolved.paddingRight )
		),
	};
};
