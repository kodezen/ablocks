/**
 * Inline Markdown → RichText-ready HTML.
 *
 * The output is built, never passed through: every character of the source is
 * either escaped as text or turned into one of a closed set of tags this file
 * writes itself — `strong`, `em`, `s`, `code`, `a href` and `br`. Raw HTML in
 * the Markdown is shown as text (except `<br>`, which tables written by AI
 * tools use for line breaks inside a cell), so nothing a paste contains can
 * reach post content as markup the author did not see.
 *
 * Emphasis follows the CommonMark delimiter-run rules (left/right flanking, the
 * intraword `_` rule, the "multiple of three" rule), which is what decides
 * `snake_case_names` and `2*3*4` stay as typed while `**bold**` does not.
 * Strikethrough is GFM's `~~double tilde~~`.
 *
 * Images cannot live inside a text block, so they come back as separate
 * segments for the caller to lay out as image blocks. Where that is impossible
 * (inside emphasis, a heading, a list item) they degrade to a link to the image
 * — the URL and the alt text survive, nothing is lost.
 */

import { safeLinkUrl, safeImageUrl, escapeHTML, escapeAttribute } from './url';

const ASCII_PUNCTUATION = /[!-\/:-@\[-`{-~]/;
const UNICODE_PUNCTUATION = /[\p{P}\p{S}]/u;
const WHITESPACE = /\s/u;
const WORD_CHAR = /[\p{L}\p{N}]/u;
const ENTITY = /&(?:#\d{1,7}|#x[0-9a-f]{1,6}|[a-z][a-z0-9]{1,31});/iy;
const BARE_URL = /(?:https?:\/\/|www\.)[^\s<>]+/iy;
const AUTOLINK = /<([a-z][a-z0-9+.-]{1,31}:[^\s<>]*)>/iy;
const EMAIL_AUTOLINK =
	/<([^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+)>/y;
const LINE_BREAK_TAG = /<br\s*\/?>/iy;

/** How deep `[a [b [c]]]` and friends may nest before being read as text. */
const MAX_DEPTH = 8;

const isWhitespace = ( ch ) => ! ch || WHITESPACE.test( ch );
const isPunctuation = ( ch ) => !! ch && UNICODE_PUNCTUATION.test( ch );

/**
 * Normalize a link reference label the way CommonMark matches them.
 *
 * @param {string} label Label text.
 * @return {string} Case-folded, whitespace-collapsed label.
 */
export function normalizeLabel( label ) {
	return String( label ).trim().replace( /\s+/g, ' ' ).toLowerCase();
}

/**
 * Remove backslash escapes, as CommonMark does inside destinations and titles.
 *
 * @param {string} value Raw text.
 * @return {string} Unescaped text.
 */
function unescapeMarkdown( value ) {
	return value.replace( /\\([!-\/:-@\[-`{-~])/g, '$1' );
}

/**
 * Plain text of some inline Markdown — for alt text, which cannot hold markup.
 *
 * @param {string} source Inline Markdown.
 * @return {string} The words without the syntax.
 */
export function plainText( source ) {
	return unescapeMarkdown(
		String( source )
			.replace( /!?\[([^\]]*)\]\([^)]*\)/g, '$1' )
			.replace( /(\*\*|__|~~|[*_`])/g, '' )
	)
		.replace( /\s+/g, ' ' )
		.trim();
}

/**
 * Find the `]` that closes the `[` at `start`, skipping escapes, code spans and
 * nested brackets.
 *
 * @param {string} src   Source.
 * @param {number} start Index of the `[`.
 * @return {number} Index of the matching `]`, or -1.
 */
function findClosingBracket( src, start ) {
	let depth = 0;
	for ( let i = start; i < src.length; i++ ) {
		const ch = src[ i ];
		if ( ch === '\\' ) {
			i++;
			continue;
		}
		if ( ch === '`' ) {
			const run = /`+/y;
			run.lastIndex = i;
			const ticks = run.exec( src )[ 0 ];
			const close = findCodeSpanEnd(
				src,
				i + ticks.length,
				ticks.length
			);
			if ( close !== -1 ) {
				i = close + ticks.length - 1;
			} else {
				i += ticks.length - 1;
			}
			continue;
		}
		if ( ch === '[' ) {
			depth++;
		} else if ( ch === ']' ) {
			depth--;
			if ( depth === 0 ) {
				return i;
			}
		}
	}
	return -1;
}

/**
 * @param {string} src   Source.
 * @param {number} from  Index just after the opening backtick run.
 * @param {number} count Length of the opening run.
 * @return {number} Index of a closing run of exactly `count` backticks, or -1.
 */
function findCodeSpanEnd( src, from, count ) {
	let i = from;
	while ( i < src.length ) {
		const next = src.indexOf( '`', i );
		if ( next === -1 ) {
			return -1;
		}
		let end = next;
		while ( src[ end ] === '`' ) {
			end++;
		}
		if ( end - next === count ) {
			return next;
		}
		i = end;
	}
	return -1;
}

/**
 * Parse `(destination "title")` starting at the `(`.
 *
 * @param {string} src   Source.
 * @param {number} start Index of the `(`.
 * @return {{url: string, title: string, end: number}|null} Parsed parts, `end` just past `)`.
 */
function parseInlineDestination( src, start ) {
	let i = start + 1;
	const skipSpace = () => {
		while ( i < src.length && /[ \t\n]/.test( src[ i ] ) ) {
			i++;
		}
	};

	skipSpace();

	let url = '';
	if ( src[ i ] === '<' ) {
		const close = src.indexOf( '>', i );
		if ( close === -1 || src.slice( i, close ).includes( '\n' ) ) {
			return null;
		}
		url = src.slice( i + 1, close );
		i = close + 1;
	} else {
		let depth = 0;
		const begin = i;
		while ( i < src.length ) {
			const ch = src[ i ];
			if ( ch === '\\' && i + 1 < src.length ) {
				i += 2;
				continue;
			}
			if ( /\s/.test( ch ) ) {
				break;
			}
			if ( ch === '(' ) {
				depth++;
				if ( depth > 32 ) {
					return null;
				}
			} else if ( ch === ')' ) {
				if ( depth === 0 ) {
					break;
				}
				depth--;
			}
			i++;
		}
		url = src.slice( begin, i );
	}

	skipSpace();

	let title = '';
	const quote = src[ i ];
	if ( quote === '"' || quote === "'" || quote === '(' ) {
		const closer = quote === '(' ? ')' : quote;
		let j = i + 1;
		while ( j < src.length && src[ j ] !== closer ) {
			if ( src[ j ] === '\\' ) {
				j++;
			}
			j++;
		}
		if ( j >= src.length ) {
			return null;
		}
		title = src.slice( i + 1, j );
		i = j + 1;
		skipSpace();
	}

	if ( src[ i ] !== ')' ) {
		return null;
	}

	return {
		url: unescapeMarkdown( url ),
		title: unescapeMarkdown( title ),
		end: i + 1,
	};
}

/**
 * Tokenize, resolve emphasis and render one run of inline Markdown.
 *
 * @param {string}  src            Inline Markdown.
 * @param {Object}  options        Options.
 * @param {Object}  options.refs   Link reference definitions, by normalized label.
 * @param {boolean} options.inLink Whether this run is the text of a link (no nested links).
 * @param {number}  options.depth  Recursion depth.
 * @return {Object[]} Nodes: `{ t: 'text'|'html'|'delim'|'image', … }`.
 */
function tokenize( src, options ) {
	const { refs = {}, inLink = false, depth = 0 } = options;
	const nodes = [];
	let text = '';

	const flush = () => {
		if ( text ) {
			nodes.push( { t: 'text', v: text } );
			text = '';
		}
	};
	const pushHTML = ( html ) => {
		flush();
		nodes.push( { t: 'html', v: html } );
	};

	let i = 0;
	while ( i < src.length ) {
		const ch = src[ i ];

		// Backslash escape, or a backslash hard break.
		if ( ch === '\\' ) {
			const next = src[ i + 1 ];
			if ( next === '\n' ) {
				pushHTML( '<br>' );
				i += 2;
				continue;
			}
			if ( next && ASCII_PUNCTUATION.test( next ) ) {
				text += next;
				i += 2;
				continue;
			}
			text += ch;
			i++;
			continue;
		}

		// Line ending: two trailing spaces make it a hard break.
		if ( ch === '\n' ) {
			const trailing = /( +)$/.exec( text );
			if ( trailing ) {
				text = text.slice( 0, -trailing[ 1 ].length );
			}
			if ( trailing && trailing[ 1 ].length >= 2 ) {
				pushHTML( '<br>' );
			} else {
				text += ' ';
			}
			i++;
			while ( src[ i ] === ' ' ) {
				i++;
			}
			continue;
		}

		// Code span.
		if ( ch === '`' ) {
			let run = 0;
			while ( src[ i + run ] === '`' ) {
				run++;
			}
			const close = findCodeSpanEnd( src, i + run, run );
			if ( close === -1 ) {
				text += src.slice( i, i + run );
				i += run;
				continue;
			}
			let code = src.slice( i + run, close ).replace( /\n/g, ' ' );
			if (
				code.length > 2 &&
				code[ 0 ] === ' ' &&
				code[ code.length - 1 ] === ' ' &&
				code.trim()
			) {
				code = code.slice( 1, -1 );
			}
			pushHTML( `<code>${ escapeHTML( code ) }</code>` );
			i = close + run;
			continue;
		}

		// Character reference: kept as written, it is already escaped text.
		if ( ch === '&' ) {
			ENTITY.lastIndex = i;
			const entity = ENTITY.exec( src );
			if ( entity ) {
				pushHTML( entity[ 0 ] );
				i += entity[ 0 ].length;
				continue;
			}
		}

		// `<br>`, autolinks; any other `<` is text.
		if ( ch === '<' ) {
			LINE_BREAK_TAG.lastIndex = i;
			const br = LINE_BREAK_TAG.exec( src );
			if ( br ) {
				pushHTML( '<br>' );
				i += br[ 0 ].length;
				continue;
			}
			if ( ! inLink ) {
				AUTOLINK.lastIndex = i;
				const auto = AUTOLINK.exec( src );
				EMAIL_AUTOLINK.lastIndex = i;
				const email = auto ? null : EMAIL_AUTOLINK.exec( src );
				const found = auto || email;
				if ( found ) {
					const href = safeLinkUrl(
						email ? `mailto:${ found[ 1 ] }` : found[ 1 ]
					);
					pushHTML(
						href
							? `<a href="${ escapeAttribute(
									href
							  ) }">${ escapeHTML( found[ 1 ] ) }</a>`
							: escapeHTML( found[ 1 ] )
					);
					i += found[ 0 ].length;
					continue;
				}
			}
		}

		// Image, link.
		if (
			( ch === '[' || ( ch === '!' && src[ i + 1 ] === '[' ) ) &&
			depth < MAX_DEPTH
		) {
			const isImage = ch === '!';
			const open = isImage ? i + 1 : i;
			const parsed =
				isImage || ! inLink ? parseLinkAt( src, open, refs ) : null;
			if ( parsed && ! ( src[ open + 1 ] === '^' && ! isImage ) ) {
				flush();
				if ( isImage ) {
					nodes.push( {
						t: 'image',
						src: parsed.url,
						alt: plainText( parsed.label ),
						title: parsed.title,
						href: '',
					} );
				} else {
					nodes.push( linkNode( parsed, refs, depth ) );
				}
				i = parsed.end;
				continue;
			}
		}

		// Bare URL (GFM autolink extension), only at a word boundary.
		if (
			! inLink &&
			( ch === 'h' || ch === 'H' || ch === 'w' || ch === 'W' ) &&
			! WORD_CHAR.test( src[ i - 1 ] || '' )
		) {
			BARE_URL.lastIndex = i;
			const bare = BARE_URL.exec( src );
			if ( bare ) {
				const url = trimBareUrl( bare[ 0 ] );
				const href = safeLinkUrl(
					/^www\./i.test( url ) ? `http://${ url }` : url
				);
				if ( href && url.length > 4 ) {
					pushHTML(
						`<a href="${ escapeAttribute( href ) }">${ escapeHTML(
							url
						) }</a>`
					);
					i += url.length;
					continue;
				}
			}
		}

		// Emphasis / strikethrough delimiter run.
		if ( ch === '*' || ch === '_' || ch === '~' ) {
			let run = 0;
			while ( src[ i + run ] === ch ) {
				run++;
			}
			const before = i > 0 ? src[ i - 1 ] : '';
			const after = src[ i + run ] || '';
			const left =
				! isWhitespace( after ) &&
				( ! isPunctuation( after ) ||
					isWhitespace( before ) ||
					isPunctuation( before ) );
			const right =
				! isWhitespace( before ) &&
				( ! isPunctuation( before ) ||
					isWhitespace( after ) ||
					isPunctuation( after ) );

			let canOpen = left;
			let canClose = right;
			if ( ch === '_' ) {
				canOpen = left && ( ! right || isPunctuation( before ) );
				canClose = right && ( ! left || isPunctuation( after ) );
			}
			if ( ch === '~' && run !== 2 ) {
				canOpen = false;
				canClose = false;
			}

			flush();
			nodes.push( {
				t: 'delim',
				ch,
				len: run,
				orig: run,
				canOpen,
				canClose,
				opens: [],
				closes: [],
			} );
			i += run;
			continue;
		}

		text += ch;
		i++;
	}

	flush();
	resolveEmphasis( nodes );
	return nodes;
}

/**
 * GFM's trailing-punctuation rule for bare URLs: a sentence's full stop or a
 * closing bracket that was never opened is not part of the URL.
 *
 * @param {string} url Matched URL.
 * @return {string} URL without trailing punctuation.
 */
function trimBareUrl( url ) {
	let out = url;
	for (;;) {
		const last = out[ out.length - 1 ];
		if ( /[?!.,:*_~'"]/.test( last ) ) {
			out = out.slice( 0, -1 );
			continue;
		}
		if ( last === ')' ) {
			const opens = ( out.match( /\(/g ) || [] ).length;
			const closes = ( out.match( /\)/g ) || [] ).length;
			if ( closes > opens ) {
				out = out.slice( 0, -1 );
				continue;
			}
		}
		return out;
	}
}

/**
 * Parse `[label](dest)`, `[label][ref]`, `[label][]` or `[label]` at `open`.
 *
 * @param {string} src  Source.
 * @param {number} open Index of the `[`.
 * @param {Object} refs Reference definitions.
 * @return {{label: string, url: string, title: string, end: number}|null} Parsed link.
 */
function parseLinkAt( src, open, refs ) {
	const close = findClosingBracket( src, open );
	if ( close === -1 ) {
		return null;
	}
	const label = src.slice( open + 1, close );

	if ( src[ close + 1 ] === '(' ) {
		const dest = parseInlineDestination( src, close + 1 );
		if ( dest ) {
			return { label, url: dest.url, title: dest.title, end: dest.end };
		}
	}

	if ( src[ close + 1 ] === '[' ) {
		const refClose = src.indexOf( ']', close + 2 );
		if ( refClose !== -1 ) {
			const ref = src.slice( close + 2, refClose ) || label;
			const def = refs[ normalizeLabel( ref ) ];
			if ( def ) {
				return {
					label,
					url: def.url,
					title: def.title,
					end: refClose + 1,
				};
			}
		}
	}

	const def = refs[ normalizeLabel( label ) ];
	if ( def && label.trim() ) {
		return { label, url: def.url, title: def.title, end: close + 1 };
	}

	return null;
}

/**
 * A link, as a node. A link whose whole text is one image is a linked image —
 * the README badge pattern — and stays an image that carries the link.
 *
 * @param {Object} parsed Parsed link.
 * @param {Object} refs   Reference definitions.
 * @param {number} depth  Recursion depth.
 * @return {Object} Node.
 */
function linkNode( parsed, refs, depth ) {
	const href = safeLinkUrl( parsed.url );
	const inner = tokenize( parsed.label, {
		refs,
		inLink: true,
		depth: depth + 1,
	} );

	const meaningful = inner.filter(
		( node ) => ! ( node.t === 'text' && ! node.v.trim() )
	);
	if ( meaningful.length === 1 && meaningful[ 0 ].t === 'image' ) {
		return { ...meaningful[ 0 ], href };
	}

	const html = renderNodes( inner ).html;
	return {
		t: 'html',
		v: href ? `<a href="${ escapeAttribute( href ) }">${ html }</a>` : html,
	};
}

/**
 * CommonMark's "process emphasis": pair closers with the nearest eligible
 * opener, record the tags each delimiter run emits, and leave what is left
 * over as literal characters.
 *
 * @param {Object[]} nodes Tokenized nodes; delimiter nodes are updated in place.
 */
function resolveEmphasis( nodes ) {
	const delims = nodes.filter( ( node ) => node.t === 'delim' );
	// Lowest index worth searching for an opener, per delimiter character, so a
	// run of unmatched closers stays linear instead of rescanning every time.
	const bottom = { '*': -1, _: -1, '~': -1 };

	for ( let c = 0; c < delims.length; c++ ) {
		const closer = delims[ c ];
		if ( ! closer.canClose ) {
			continue;
		}

		while ( closer.len > 0 ) {
			let openerIndex = -1;
			for ( let o = c - 1; o > bottom[ closer.ch ]; o-- ) {
				const opener = delims[ o ];
				if (
					opener.ch !== closer.ch ||
					! opener.canOpen ||
					opener.len === 0
				) {
					continue;
				}
				// The "multiple of three" rule.
				if (
					closer.ch !== '~' &&
					( opener.canClose || closer.canOpen ) &&
					( opener.orig + closer.orig ) % 3 === 0 &&
					! ( opener.orig % 3 === 0 && closer.orig % 3 === 0 )
				) {
					continue;
				}
				if (
					closer.ch === '~' &&
					( opener.len < 2 || closer.len < 2 )
				) {
					continue;
				}
				openerIndex = o;
				break;
			}

			if ( openerIndex === -1 ) {
				if ( ! closer.canOpen ) {
					bottom[ closer.ch ] = c - 1;
				}
				break;
			}

			const opener = delims[ openerIndex ];
			let used = 1;
			let tag = 'em';
			if ( closer.ch === '~' ) {
				used = 2;
				tag = 's';
			} else if ( opener.len >= 2 && closer.len >= 2 ) {
				used = 2;
				tag = 'strong';
			}

			opener.len -= used;
			closer.len -= used;
			opener.opens.push( tag );
			closer.closes.push( tag );

			// Anything still open between the pair can no longer match across it.
			for ( let k = openerIndex + 1; k < c; k++ ) {
				delims[ k ].canOpen = false;
				delims[ k ].canClose = false;
			}
		}
	}
}

/**
 * Render resolved nodes.
 *
 * @param {Object[]} nodes Nodes from `tokenize()`.
 * @return {{html: string, segments: Object[]}} The whole run as HTML (images as
 *                                              links), and as segments split at
 *                                              every top-level image.
 */
function renderNodes( nodes ) {
	const segments = [];
	let html = '';
	let segment = '';
	let open = 0;

	const emit = ( markup ) => {
		html += markup;
		segment += markup;
	};

	nodes.forEach( ( node ) => {
		if ( node.t === 'text' ) {
			emit( escapeHTML( node.v ) );
			return;
		}
		if ( node.t === 'html' ) {
			emit( node.v );
			return;
		}
		if ( node.t === 'delim' ) {
			node.closes.forEach( ( tag ) => {
				emit( `</${ tag }>` );
				open--;
			} );
			emit( escapeHTML( node.ch.repeat( node.len ) ) );
			[ ...node.opens ].reverse().forEach( ( tag ) => {
				emit( `<${ tag }>` );
				open++;
			} );
			return;
		}
		if ( node.t === 'image' ) {
			const fallback = imageAsLink( node );
			if ( open > 0 ) {
				// Inside emphasis: splitting here would leave unbalanced tags.
				emit( fallback );
				return;
			}
			html += fallback;
			segments.push( { type: 'html', html: segment } );
			segment = '';
			segments.push( {
				type: 'image',
				src: node.src,
				alt: node.alt,
				title: node.title,
				href: node.href,
			} );
		}
	} );

	segments.push( { type: 'html', html: segment } );

	return {
		html,
		segments: segments.filter(
			( part ) => part.type !== 'html' || part.html.trim()
		),
	};
}

/**
 * An image somewhere it cannot be an image block: a link to it, so the URL and
 * description survive.
 *
 * @param {Object} node Image node.
 * @return {string} HTML.
 */
function imageAsLink( node ) {
	const src = safeImageUrl( node.src ) || safeLinkUrl( node.src );
	const label = escapeHTML( node.alt || node.src );
	if ( ! src ) {
		return label;
	}
	return `<a href="${ escapeAttribute( node.href || src ) }">${ label }</a>`;
}

/**
 * Inline Markdown as one HTML string (images become links).
 *
 * @param {string} source  Inline Markdown.
 * @param {Object} options `{ refs }`.
 * @return {string} HTML.
 */
export function renderInline( source, options = {} ) {
	return renderNodes( tokenize( String( source ).trim(), options ) ).html;
}

/**
 * Inline Markdown split into text and image segments.
 *
 * @param {string} source  Inline Markdown.
 * @param {Object} options `{ refs }`.
 * @return {Object[]} `{ type: 'html', html }` and `{ type: 'image', src, alt, title, href }`.
 */
export function renderInlineSegments( source, options = {} ) {
	return renderNodes( tokenize( String( source ).trim(), options ) ).segments;
}
