/**
 * The single prop -> CSS descriptor for the atomic style system (JS side).
 *
 * This is the mirror of `includes/classes/styles-schema.php`. Both compilers
 * read their descriptor instead of keeping their own prop lists, so the editor
 * preview and the frontend cannot drift on which props exist, what CSS property
 * each maps to, or what order they emit in. Adding a style prop means one entry
 * here and one in the PHP mirror — nothing else enumerates props.
 *
 * The array order IS the canonical emission order, and it must stay identical
 * to the PHP side: it is what makes a block's style hash reproducible between
 * the editor (which writes the class at save time) and the front end (which
 * emits the matching rule).
 *
 * `kind` is one of:
 *   typography - the `typography` object
 *   color      - a scalar colour value
 *   scalar     - a scalar emitted as-is
 *   range      - an aBlocks Range object ({ value, valueUnit }) -> "<value><unit>"
 *   border     - the border group (width/style/colour/radius + its fallbacks)
 *   dimensions - padding / margin, compiled by the Dimensions control helper
 *   effect     - a repeatable list, compiled by effects.js
 *   overlay    - background overlay layers, compiled by background.js
 *   clip       - background-clip plus its -webkit- companion
 */

/**
 * The border group's members, in emission order. Mirrors
 * StylesSchema::BORDER_MEMBERS.
 *
 * The per-side widths and per-corner radii are optional overrides on top of the
 * uniform value — a block that sets none of them compiles exactly as it did
 * before they existed, which matters because the style class is a hash of
 * compiled output.
 */
export const BORDER_SIDES = [ 'Top', 'Right', 'Bottom', 'Left' ];

/** Corner prop suffix -> CSS property, in CSS shorthand order. */
export const BORDER_CORNERS = [
	[ 'TopLeft', 'border-top-left-radius' ],
	[ 'TopRight', 'border-top-right-radius' ],
	[ 'BottomRight', 'border-bottom-right-radius' ],
	[ 'BottomLeft', 'border-bottom-left-radius' ],
];

export const BORDER_MEMBERS = [
	'borderWidth',
	...BORDER_SIDES.map( ( side ) => 'borderWidth' + side ),
	'borderStyle',
	'borderColor',
	'borderRadius',
	...BORDER_CORNERS.map( ( [ corner ] ) => 'borderRadius' + corner ),
];

/** Ordered descriptor. Mirrors StylesSchema::props(). */
export const PROPS = [
	{ prop: 'typography', css: '', kind: 'typography' },

	{ prop: 'textColor', css: 'color', kind: 'color' },
	{ prop: 'backgroundColor', css: 'background-color', kind: 'color' },
	{ prop: 'backgroundGradient', css: 'background-image', kind: 'scalar' },
	// Overlay layers expand to background-image + the four positional props at
	// once, so they emit as a group (like border / dimensions).
	{ prop: 'backgroundOverlay', css: '', kind: 'overlay' },

	{ prop: 'border', css: '', kind: 'border' },

	// Size.
	{ prop: 'width', css: 'width', kind: 'range' },
	{ prop: 'maxWidth', css: 'max-width', kind: 'range' },
	{ prop: 'minWidth', css: 'min-width', kind: 'range' },
	{ prop: 'height', css: 'height', kind: 'range' },
	{ prop: 'minHeight', css: 'min-height', kind: 'range' },
	{ prop: 'maxHeight', css: 'max-height', kind: 'range' },
	{ prop: 'aspectRatio', css: 'aspect-ratio', kind: 'scalar' },

	// Gaps.
	{ prop: 'gap', css: 'gap', kind: 'range' },
	{ prop: 'rowGap', css: 'row-gap', kind: 'range' },
	{ prop: 'columnGap', css: 'column-gap', kind: 'range' },
	{ prop: 'strokeWidth', css: 'stroke-width', kind: 'range' },

	// Position offsets.
	{ prop: 'top', css: 'top', kind: 'range' },
	{ prop: 'right', css: 'right', kind: 'range' },
	{ prop: 'bottom', css: 'bottom', kind: 'range' },
	{ prop: 'left', css: 'left', kind: 'range' },
	// Elementor's "Anchor offset": how far above the element an in-page anchor
	// link should stop, so a fixed header does not cover it.
	{ prop: 'anchorOffset', css: 'scroll-margin-top', kind: 'range' },

	// Layout.
	{ prop: 'display', css: 'display', kind: 'scalar' },
	{ prop: 'flexDirection', css: 'flex-direction', kind: 'scalar' },
	{ prop: 'flexWrap', css: 'flex-wrap', kind: 'scalar' },
	{ prop: 'justifyContent', css: 'justify-content', kind: 'scalar' },
	{ prop: 'alignItems', css: 'align-items', kind: 'scalar' },
	{ prop: 'alignContent', css: 'align-content', kind: 'scalar' },
	{
		prop: 'gridTemplateColumns',
		css: 'grid-template-columns',
		kind: 'scalar',
	},
	{ prop: 'gridTemplateRows', css: 'grid-template-rows', kind: 'scalar' },
	{ prop: 'gridAutoFlow', css: 'grid-auto-flow', kind: 'scalar' },
	{ prop: 'gridAutoColumns', css: 'grid-auto-columns', kind: 'scalar' },
	{ prop: 'gridAutoRows', css: 'grid-auto-rows', kind: 'scalar' },

	// Flex-item behaviour (when placed inside an atomic flex/grid parent).
	{ prop: 'flexBasis', css: 'flex-basis', kind: 'scalar' },
	{ prop: 'flexGrow', css: 'flex-grow', kind: 'scalar' },
	{ prop: 'flexShrink', css: 'flex-shrink', kind: 'scalar' },
	{ prop: 'order', css: 'order', kind: 'scalar' },
	{ prop: 'alignSelf', css: 'align-self', kind: 'scalar' },

	// Media (image / svg).
	{ prop: 'objectFit', css: 'object-fit', kind: 'scalar' },
	{ prop: 'objectPosition', css: 'object-position', kind: 'scalar' },
	{ prop: 'overflow', css: 'overflow', kind: 'scalar' },
	{ prop: 'fill', css: 'fill', kind: 'scalar' },
	{ prop: 'stroke', css: 'stroke', kind: 'scalar' },

	{ prop: 'textAlign', css: 'text-align', kind: 'scalar' },

	// Position.
	{ prop: 'position', css: 'position', kind: 'scalar' },
	{ prop: 'zIndex', css: 'z-index', kind: 'scalar' },

	// Effects.
	{ prop: 'transform', css: 'transform', kind: 'effect' },
	{ prop: 'transformOrigin', css: 'transform-origin', kind: 'scalar' },
	{ prop: 'filter', css: 'filter', kind: 'effect' },
	{ prop: 'backdropFilter', css: 'backdrop-filter', kind: 'effect' },
	{ prop: 'mixBlendMode', css: 'mix-blend-mode', kind: 'scalar' },
	// `isolation: isolate` starts a stacking context, which is what confines a
	// CHILD's blend mode to this element instead of letting it blend with
	// whatever the page happens to paint behind it.
	{ prop: 'isolation', css: 'isolation', kind: 'scalar' },
	{ prop: 'opacity', css: 'opacity', kind: 'scalar' },
	{ prop: 'boxShadow', css: 'box-shadow', kind: 'effect' },
	{ prop: 'textShadow', css: 'text-shadow', kind: 'effect' },
	{ prop: 'cursor', css: 'cursor', kind: 'scalar' },
	{ prop: 'transition', css: 'transition', kind: 'effect' },

	// Background (image layer settings; the colour/gradient are above).
	{ prop: 'backgroundRepeat', css: 'background-repeat', kind: 'scalar' },
	{ prop: 'backgroundSize', css: 'background-size', kind: 'scalar' },
	{ prop: 'backgroundPosition', css: 'background-position', kind: 'scalar' },
	{
		prop: 'backgroundAttachment',
		css: 'background-attachment',
		kind: 'scalar',
	},
	// `background-clip: text` needs the -webkit- prefix to paint anywhere but
	// the newest engines, so this kind emits the pair.
	{ prop: 'backgroundClip', css: 'background-clip', kind: 'clip' },

	// Spacing.
	{ prop: 'padding', css: 'padding', kind: 'dimensions' },
	{ prop: 'margin', css: 'margin', kind: 'dimensions' },
];

/**
 * Reorder `[ property, value ]` declaration pairs into canonical order, so both
 * compilers serialise the same declaration set identically.
 *
 * Some descriptor entries expand to CSS properties the descriptor does not name
 * one-by-one (`typography` to font-family/font-size/…, `dimensions` to
 * padding-top/…, the border group to its longhands), so an unnamed property
 * inherits the rank of the last named property before it and stays adjacent to
 * the group that produced it. Compiler output is already in descriptor order,
 * so this is a stable no-op there. Mirrors StylesSchema::canonical_order().
 *
 * @param {Array} pairs `[ property, value ]` tuples in emission order.
 * @return {Array} The same tuples in canonical order.
 */
export const canonicalOrder = ( pairs ) => {
	const rank = {};
	PROPS.forEach( ( entry, i ) => {
		if ( entry.css !== '' ) {
			rank[ entry.css ] = i;
		}
	} );

	let lastRank = 0;
	return ( pairs || [] )
		.map( ( pair, n ) => {
			if ( rank[ pair[ 0 ] ] !== undefined ) {
				lastRank = rank[ pair[ 0 ] ];
			}
			return { rank: lastRank, n, pair };
		} )
		.sort( ( a, b ) => ( a.rank === b.rank ? a.n - b.n : a.rank - b.rank ) )
		.map( ( row ) => row.pair );
};
