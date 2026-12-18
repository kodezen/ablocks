/**
 * Turning Google's markup back into HTML.
 *
 * Docs exports no semantics. Bold is `<span style="font-weight:700">`, italic is
 * an inline style, and every link is rewritten to point at a google.com redirect
 * carrying the real destination in a query parameter. Left alone, that produces
 * blocks full of dead styling and links that route a reader through Google on
 * the way to their own site.
 *
 * This module reads the styling Docs emits, restores the tag it stands for, and
 * throws the styling away — so what reaches the block builder is plain
 * `<strong>` / `<em>` / `<a href="…">` that RichText understands.
 */

const KEEP_ATTRIBUTES = {
	A: [ 'href' ],
	// Docs writes the picture's description into `title`, not `alt`, so dropping
	// `title` would throw away the only text there is to name the file and fill
	// the alt attribute with.
	IMG: [ 'src', 'alt', 'title', 'width', 'height' ],
	TD: [ 'colspan', 'rowspan' ],
	TH: [ 'colspan', 'rowspan' ],
};

const DROP_ELEMENTS = [ 'style', 'script', 'meta', 'link', 'title' ];

/**
 * Move an element's children into its place and remove it.
 *
 * @param {Element} node Element to dissolve.
 */
function unwrap( node ) {
	const parent = node.parentNode;
	if ( ! parent ) {
		return;
	}
	while ( node.firstChild ) {
		parent.insertBefore( node.firstChild, node );
	}
	parent.removeChild( node );
}

/**
 * Wrap everything inside an element in a new tag.
 *
 * @param {Element} node    Element whose children move.
 * @param {string}  tagName Tag to put them in.
 */
function wrapChildren( node, tagName ) {
	const wrapper = node.ownerDocument.createElement( tagName );
	while ( node.firstChild ) {
		wrapper.appendChild( node.firstChild );
	}
	node.appendChild( wrapper );
}

/**
 * Read a declaration out of an inline style string.
 *
 * @param {string} style    Value of a `style` attribute.
 * @param {string} property Property to read.
 * @return {string} Lowercased value, or an empty string.
 */
function styleValue( style, property ) {
	const match = new RegExp(
		`(?:^|;)\\s*${ property }\\s*:\\s*([^;]+)`,
		'i'
	).exec( style );
	return match ? match[ 1 ].trim().toLowerCase() : '';
}

/**
 * The semantic tags an inline style stands for, outermost first.
 *
 * @param {Element} node Element carrying the style.
 * @return {string[]} Tag names to wrap the content in.
 */
function tagsForStyle( node ) {
	const style = node.getAttribute( 'style' ) || '';
	if ( ! style ) {
		return [];
	}

	const tags = [];
	const weight = styleValue( style, 'font-weight' );

	if (
		'bold' === weight ||
		'bolder' === weight ||
		parseInt( weight, 10 ) >= 600
	) {
		tags.push( 'strong' );
	}

	if ( 'italic' === styleValue( style, 'font-style' ) ) {
		tags.push( 'em' );
	}

	const decoration =
		styleValue( style, 'text-decoration' ) +
		' ' +
		styleValue( style, 'text-decoration-line' );

	// Docs underlines link text through the same property it uses for a real
	// underline, so inside an `<a>` the underline is the link's own styling and
	// marking it up would just add a redundant tag.
	if ( decoration.includes( 'underline' ) && ! node.closest( 'a' ) ) {
		tags.push( 'u' );
	}

	if ( decoration.includes( 'line-through' ) ) {
		tags.push( 's' );
	}

	const align = styleValue( style, 'vertical-align' );
	if ( 'super' === align ) {
		tags.push( 'sup' );
	} else if ( 'sub' === align ) {
		tags.push( 'sub' );
	}

	const family = styleValue( style, 'font-family' );
	if (
		family.includes( 'courier' ) ||
		family.includes( 'mono' ) ||
		family.includes( 'consolas' )
	) {
		tags.push( 'code' );
	}

	return tags;
}

/**
 * Recover the real destination from a Google redirect link.
 *
 * Docs rewrites `https://example.com` to
 * `https://www.google.com/url?q=https%3A%2F%2Fexample.com&sa=D&source=editors…`.
 * Published as-is, every outbound link on the page would bounce through Google.
 *
 * @param {string} href Link target as pasted.
 * @return {string} The destination the author actually wrote.
 */
export function resolveDocsHref( href ) {
	if ( ! href ) {
		return '';
	}

	try {
		const url = new URL( href, window.location.href );
		const isRedirect =
			/(^|\.)google\.[a-z.]+$/i.test( url.hostname ) &&
			'/url' === url.pathname;

		if ( isRedirect ) {
			const target =
				url.searchParams.get( 'q' ) || url.searchParams.get( 'url' );
			if ( target ) {
				return target;
			}
		}
	} catch ( e ) {
		return href;
	}

	return href;
}

/**
 * Whether an element carries nothing a reader would see.
 *
 * @param {Element} node Element to test.
 * @return {boolean} True when it can be dropped.
 */
export function isEmptyNode( node ) {
	if ( node.querySelector( 'img, hr, iframe' ) ) {
		return false;
	}
	// A Docs paragraph break is a paragraph holding one non-breaking space, or
	// \u2014 for a blank line the author typed \u2014 `<p><br></p>`. A `<br>` used to
	// count as content here, so that second form became an empty text block:
	// one blank line plus a block gap either side of it, where every other
	// blank line in the document is already just the block gap. A break next
	// to real text is unaffected, since the text alone keeps the node.
	return '' === ( node.textContent || '' ).replace( /\u00a0/g, ' ' ).trim();
}

/**
 * Rewrite a parsed Docs document into semantic HTML, in place.
 *
 * @param {HTMLElement} root Element whose children are the pasted content.
 * @return {HTMLElement} The same element, normalized.
 */
export default function normalizeGoogleDocs( root ) {
	const doc = root.ownerDocument;

	DROP_ELEMENTS.forEach( ( tag ) => {
		root.querySelectorAll( tag ).forEach( ( node ) => node.remove() );
	} );

	// Docs marks a page break with a hidden rule. It is layout, not content.
	root.querySelectorAll( 'hr' ).forEach( ( node ) => {
		const style = node.getAttribute( 'style' ) || '';
		if (
			styleValue( style, 'display' ) === 'none' ||
			style.includes( 'page-break' )
		) {
			node.remove();
		}
	} );

	// Snapshot first: the loop unwraps elements as it goes, but their children
	// stay in the tree, so every element still gets its turn.
	const elements = Array.from( root.querySelectorAll( '*' ) );

	elements.forEach( ( node ) => {
		if ( ! node.isConnected ) {
			return;
		}

		if ( 'A' === node.tagName ) {
			const href = resolveDocsHref( node.getAttribute( 'href' ) );
			if ( href ) {
				node.setAttribute( 'href', href );
			} else {
				unwrap( node );
				return;
			}
		}

		tagsForStyle( node ).forEach( ( tag ) => wrapChildren( node, tag ) );

		// `<span>` and Docs' `font-weight:normal` `<b>` wrapper only ever
		// carried styling; with that read off, they are noise.
		if ( 'SPAN' === node.tagName ) {
			unwrap( node );
			return;
		}

		if (
			'B' === node.tagName &&
			'normal' ===
				styleValue( node.getAttribute( 'style' ) || '', 'font-weight' )
		) {
			unwrap( node );
			return;
		}

		const keep = KEEP_ATTRIBUTES[ node.tagName ] || [];
		Array.from( node.attributes ).forEach( ( attribute ) => {
			if ( ! keep.includes( attribute.name.toLowerCase() ) ) {
				node.removeAttribute( attribute.name );
			}
		} );
	} );

	// Docs nests a paragraph inside every list item — including items that also
	// hold a sub-list, where an early version of this only unwrapped the lone
	// case and left `<p>` inside the item's text. A list item is one line of
	// text wherever it ends up, so the paragraph never survives.
	root.querySelectorAll( 'li > p' ).forEach( unwrap );

	// Merge the runs Docs splits a sentence into — `<strong>a</strong>` followed
	// by `<strong>b</strong>` is one phrase, and RichText round-trips it better
	// as one tag.
	root.querySelectorAll( 'strong, em, u, s, code' ).forEach( ( node ) => {
		let next = node.nextSibling;
		while (
			next &&
			next.nodeType === doc.ELEMENT_NODE &&
			next.tagName === node.tagName
		) {
			while ( next.firstChild ) {
				node.appendChild( next.firstChild );
			}
			const after = next.nextSibling;
			next.remove();
			next = after;
		}
	} );

	return root;
}
