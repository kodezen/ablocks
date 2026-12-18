/**
 * Block-level Markdown → a small syntax tree.
 *
 * Covers CommonMark's block structure plus the GFM pieces people actually
 * paste: tables, task lists and strikethrough (the last in `inline.js`). The
 * tree is plain data — no DOM, no WordPress — so it can be converted to blocks,
 * tested, or reused elsewhere without dragging the editor along.
 *
 * Node shapes:
 *
 *     { type: 'heading',    level: 1-6, text }
 *     { type: 'paragraph',  text }                       // text = inline Markdown
 *     { type: 'code',       lang, text }                 // text = raw, unescaped
 *     { type: 'blockquote', children: [ …nodes ] }
 *     { type: 'list',       ordered, start, items: [ { text, task, children } ] }
 *     { type: 'table',      align: [ ''|'left'|'center'|'right' ], header: [ text ], rows: [ [ text ] ] }
 *     { type: 'hr' }
 *
 * Deliberate departures, all in the direction of keeping what was pasted:
 *
 * - Indented (four-space) code blocks are not recognised. Pasted prose is
 *   indented for all sorts of reasons, and reading it as code would hide the
 *   words in a code block; fenced code is what every modern tool emits.
 * - A nested list is recognised by being indented further than its parent's
 *   marker, not by reaching the parent's content column. Two-space nesting
 *   under `1.` is how most people and tools write it, even though strict
 *   CommonMark would read it as a sibling.
 * - A table row with more cells than the header keeps the extras, joined into
 *   its last cell, rather than dropping them as GFM does.
 * - Nesting past `MAX_DEPTH` is kept as paragraph text rather than parsed.
 */

export const MAX_DEPTH = 12;

const FENCE_OPEN = /^( {0,3})(`{3,}|~{3,})[ \t]*([^\s`]*)[^`]*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/;
export const HR =
	/^ {0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const QUOTE = /^ {0,3}> ?/;
const LIST_ITEM = /^( *)(?:([-*+])|(\d{1,9})([.)]))(?=[ \t]|$)([ \t]*)(.*)$/;
const DELIMITER_ROW =
	/^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const REFERENCE_DEFINITION =
	/^ {0,3}\[([^\]^][^\]]*)\]:[ \t]*<?([^\s>]+)>?(?:[ \t]+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?[ \t]*$/;

const isBlank = ( line ) => ! line || ! line.trim();
const indentOf = ( line ) => line.length - line.replace( /^ +/, '' ).length;

/**
 * @param {string} line Line.
 * @return {Object|null} List-item details, or null.
 */
export function matchListItem( line ) {
	const m = LIST_ITEM.exec( line );
	if ( ! m ) {
		return null;
	}
	const indent = m[ 1 ].length;
	const marker = m[ 2 ] || m[ 3 ] + m[ 4 ];
	const spaces = m[ 5 ].length;
	// More than four spaces after the marker would be indented code inside the
	// item; that content starts one space in.
	const gap = spaces === 0 || spaces > 4 ? 1 : spaces;
	return {
		indent,
		ordered: ! m[ 2 ],
		number: m[ 3 ] ? parseInt( m[ 3 ], 10 ) : 1,
		content: spaces > 4 ? m[ 5 ].slice( 1 ) + m[ 6 ] : m[ 6 ],
		contentOffset: indent + marker.length + gap,
	};
}

/**
 * @param {string} line Line.
 * @return {Object|null} Opening fence details, or null.
 */
export function matchFence( line ) {
	const m = FENCE_OPEN.exec( line );
	if ( ! m ) {
		return null;
	}
	// A backtick fence's info string cannot contain backticks (that would be
	// inline code); a tilde fence's can.
	if (
		m[ 2 ][ 0 ] === '`' &&
		line.slice( m[ 0 ].indexOf( m[ 2 ] ) + m[ 2 ].length ).includes( '`' )
	) {
		return null;
	}
	return { indent: m[ 1 ].length, fence: m[ 2 ], info: m[ 3 ] || '' };
}

/**
 * @param {string} line Line.
 * @return {Object|null} `{ level, text }` for an ATX heading, or null.
 */
export function matchHeading( line ) {
	const m = ATX.exec( line );
	if ( ! m ) {
		return null;
	}
	const text = ( m[ 2 ] || '' ).replace( /(?:^|[ \t]+)#+[ \t]*$/, '' ).trim();
	return { level: m[ 1 ].length, text };
}

/**
 * Split a table row into cell sources. Pipes inside code spans and escaped
 * pipes (`\|`) are cell content, not boundaries.
 *
 * @param {string} line Row.
 * @return {string[]} Cell sources, trimmed.
 */
export function splitTableRow( line ) {
	let row = line.trim();
	if ( row.startsWith( '|' ) ) {
		row = row.slice( 1 );
	}
	if ( row.endsWith( '|' ) && ! row.endsWith( '\\|' ) ) {
		row = row.slice( 0, -1 );
	}

	const cells = [];
	let cell = '';
	let codeRun = 0;

	for ( let i = 0; i < row.length; i++ ) {
		const ch = row[ i ];
		if ( ch === '\\' && row[ i + 1 ] === '|' ) {
			cell += '|';
			i++;
			continue;
		}
		if ( ch === '\\' && i + 1 < row.length ) {
			cell += ch + row[ i + 1 ];
			i++;
			continue;
		}
		if ( ch === '`' ) {
			let run = 0;
			while ( row[ i + run ] === '`' ) {
				run++;
			}
			if ( codeRun === 0 ) {
				// Only open a span that actually closes, or a stray backtick
				// would swallow every pipe after it.
				const rest = row.slice( i + run );
				if (
					new RegExp( `(^|[^\`])\`{${ run }}(?!\`)` ).test( rest )
				) {
					codeRun = run;
				}
			} else if ( codeRun === run ) {
				codeRun = 0;
			}
			cell += row.slice( i, i + run );
			i += run - 1;
			continue;
		}
		if ( ch === '|' && codeRun === 0 ) {
			cells.push( cell.trim() );
			cell = '';
			continue;
		}
		cell += ch;
	}
	cells.push( cell.trim() );
	return cells;
}

/**
 * Whether `lines[ i ]` is a table header row with its delimiter row under it.
 *
 * @param {string[]} lines Lines.
 * @param {number}   i     Index.
 * @return {boolean} Whether a GFM table starts here.
 */
export function isTableStart( lines, i ) {
	const header = lines[ i ];
	const delimiter = lines[ i + 1 ];
	if (
		isBlank( header ) ||
		isBlank( delimiter ) ||
		! header.includes( '|' ) ||
		! delimiter.includes( '|' ) ||
		! DELIMITER_ROW.test( delimiter )
	) {
		return false;
	}
	return splitTableRow( header ).length === splitTableRow( delimiter ).length;
}

/**
 * Whether a line begins a block that ends a paragraph (CommonMark's
 * "interrupt a paragraph" rules).
 *
 * @param {string[]} lines Lines.
 * @param {number}   i     Index.
 * @return {boolean} Whether the line interrupts.
 */
function interruptsParagraph( lines, i ) {
	const line = lines[ i ];
	if (
		matchFence( line ) ||
		matchHeading( line ) ||
		HR.test( line ) ||
		QUOTE.test( line )
	) {
		return true;
	}
	const item = matchListItem( line );
	if (
		item &&
		item.indent < 4 &&
		item.content.trim() &&
		( ! item.ordered || item.number === 1 )
	) {
		return true;
	}
	return isTableStart( lines, i );
}

/**
 * Whether a line begins any block (used to end lazy continuations).
 *
 * @param {string} line Line.
 * @return {boolean} Whether the line starts a block.
 */
function startsBlock( line ) {
	return !! (
		matchFence( line ) ||
		matchHeading( line ) ||
		HR.test( line ) ||
		QUOTE.test( line ) ||
		matchListItem( line )
	);
}

/**
 * Remove up to `count` leading spaces.
 *
 * @param {string} line  Line.
 * @param {number} count Spaces to remove.
 * @return {string} Line.
 */
function dedent( line, count ) {
	return line.slice( Math.min( count, indentOf( line ) ) );
}

function parseCode( lines, start ) {
	const open = matchFence( lines[ start ] );
	const body = [];
	let i = start + 1;
	for ( ; i < lines.length; i++ ) {
		const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec( lines[ i ] );
		if (
			close &&
			close[ 1 ][ 0 ] === open.fence[ 0 ] &&
			close[ 1 ].length >= open.fence.length
		) {
			i++;
			break;
		}
		body.push( dedent( lines[ i ], open.indent ) );
	}
	// An unclosed fence runs to the end of the paste, as CommonMark says — the
	// text is kept either way.
	return {
		node: {
			type: 'code',
			// The language is the info string's first word (`js title="x"` →
			// `js`); `{.python}` (Pandoc) is accepted too.
			lang: ( open.info.trim().split( /\s+/ )[ 0 ] || '' )
				.replace( /^\{?\.?|\}$/g, '' )
				.replace( /[^\w+#.-]/g, '' )
				.slice( 0, 32 ),
			text: body.join( '\n' ),
		},
		next: i,
	};
}

function parseBlockquote( lines, start, depth ) {
	const body = [];
	let i = start;
	let lastHadText = false;
	while ( i < lines.length ) {
		const line = lines[ i ];
		if ( QUOTE.test( line ) ) {
			const inner = line.replace( QUOTE, '' );
			body.push( inner );
			lastHadText = ! isBlank( inner ) && ! startsBlock( inner );
			i++;
			continue;
		}
		// Lazy continuation: the next line of a quoted paragraph, without `>`.
		if ( ! isBlank( line ) && lastHadText && ! startsBlock( line ) ) {
			body.push( line );
			i++;
			continue;
		}
		break;
	}
	return {
		node: { type: 'blockquote', children: parseBlocks( body, depth + 1 ) },
		next: i,
	};
}

function parseListItem( body, depth ) {
	let task = null;
	const first = body[ 0 ] || '';
	const checkbox = /^\[([ xX])\](?:[ \t]+|$)/.exec( first );
	if ( checkbox ) {
		task = checkbox[ 1 ] === ' ' ? 'open' : 'done';
		body = [ first.slice( checkbox[ 0 ].length ), ...body.slice( 1 ) ];
	}

	const children = parseBlocks( body, depth + 1 );
	let text = '';
	if ( children[ 0 ]?.type === 'paragraph' ) {
		text = children.shift().text;
	}
	return { text, task, children };
}

function parseList( lines, start, depth ) {
	const head = matchListItem( lines[ start ] );
	const baseIndent = head.indent;
	const items = [];
	let i = start;

	while ( i < lines.length ) {
		const item = matchListItem( lines[ i ] );
		if (
			! item ||
			item.indent > baseIndent + 1 ||
			item.ordered !== head.ordered
		) {
			break;
		}
		// `---` and `* * *` look like items; they are rules.
		if ( HR.test( lines[ i ] ) ) {
			break;
		}

		const raw = [ { line: item.content, indented: false } ];
		let sawBlank = false;
		i++;

		while ( i < lines.length ) {
			const line = lines[ i ];
			if ( isBlank( line ) ) {
				raw.push( { line: '', indented: false } );
				sawBlank = true;
				i++;
				continue;
			}
			const indent = indentOf( line );
			const sibling = matchListItem( line );
			if ( sibling && sibling.indent <= baseIndent + 1 ) {
				break;
			}
			if ( indent > baseIndent + 1 || indent >= item.contentOffset ) {
				raw.push( { line, indented: true } );
				sawBlank = false;
				i++;
				continue;
			}
			if ( ! sawBlank && ! startsBlock( line ) ) {
				raw.push( { line: line.trimStart(), indented: false } );
				i++;
				continue;
			}
			break;
		}

		while ( raw.length > 1 && raw[ raw.length - 1 ].line === '' ) {
			raw.pop();
		}

		// Dedent by the shallowest indented line (capped at the content
		// column), so two-, three- and four-space nesting all come out with
		// the sub-list at column 0 and ITS children still indented.
		const indents = raw
			.filter( ( r ) => r.indented )
			.map( ( r ) => indentOf( r.line ) );
		const by = Math.min(
			item.contentOffset,
			...( indents.length ? indents : [ 0 ] )
		);
		const body = raw.map( ( r ) =>
			r.indented ? dedent( r.line, by ) : r.line
		);

		items.push( parseListItem( body, depth ) );

		// A blank line followed by something that is not an item of this list
		// ends it.
		if ( sawBlank ) {
			let k = i;
			while ( k < lines.length && isBlank( lines[ k ] ) ) {
				k++;
			}
			const next = k < lines.length ? matchListItem( lines[ k ] ) : null;
			if (
				! next ||
				next.indent > baseIndent + 1 ||
				next.ordered !== head.ordered
			) {
				break;
			}
			i = k;
		}
	}

	return {
		node: {
			type: 'list',
			ordered: head.ordered,
			start: head.ordered ? head.number : 1,
			items,
		},
		next: i,
	};
}

function parseTable( lines, start ) {
	const header = splitTableRow( lines[ start ] );
	const columns = header.length;
	const align = splitTableRow( lines[ start + 1 ] ).map( ( cell ) => {
		const left = cell.startsWith( ':' );
		const right = cell.endsWith( ':' );
		if ( left && right ) {
			return 'center';
		}
		if ( right ) {
			return 'right';
		}
		return left ? 'left' : '';
	} );

	const rows = [];
	let i = start + 2;
	while (
		i < lines.length &&
		! isBlank( lines[ i ] ) &&
		! startsBlock( lines[ i ] )
	) {
		const cells = splitTableRow( lines[ i ] );
		if ( cells.length > columns ) {
			cells.splice(
				columns - 1,
				cells.length,
				cells.slice( columns - 1 ).join( ' | ' )
			);
		}
		while ( cells.length < columns ) {
			cells.push( '' );
		}
		rows.push( cells );
		i++;
	}

	return { node: { type: 'table', align, header, rows }, next: i };
}

function parseParagraph( lines, start ) {
	const body = [ lines[ start ] ];
	let i = start + 1;
	while ( i < lines.length && ! isBlank( lines[ i ] ) ) {
		const setext = SETEXT.exec( lines[ i ] );
		if ( setext ) {
			return {
				node: {
					type: 'heading',
					level: setext[ 1 ][ 0 ] === '=' ? 1 : 2,
					text: joinParagraph( body ).replace( /\n/g, ' ' ),
				},
				next: i + 1,
			};
		}
		if ( interruptsParagraph( lines, i ) ) {
			break;
		}
		body.push( lines[ i ] );
		i++;
	}
	return {
		node: { type: 'paragraph', text: joinParagraph( body ) },
		next: i,
	};
}

function joinParagraph( body ) {
	return body
		.map( ( line ) => line.replace( /^[ \t]+/, '' ) )
		.join( '\n' )
		.trimEnd();
}

/**
 * Parse lines into block nodes.
 *
 * @param {string[]} lines Lines.
 * @param {number}   depth Nesting depth.
 * @return {Object[]} Nodes.
 */
export function parseBlocks( lines, depth = 0 ) {
	const nodes = [];

	if ( depth >= MAX_DEPTH ) {
		const text = lines
			.filter( ( line ) => ! isBlank( line ) )
			.map( ( line ) => line.trim() )
			.join( '\n' );
		return text ? [ { type: 'paragraph', text } ] : [];
	}

	let i = 0;
	while ( i < lines.length ) {
		const line = lines[ i ];
		if ( isBlank( line ) ) {
			i++;
			continue;
		}

		let result = null;
		const heading = matchHeading( line );

		if ( matchFence( line ) ) {
			result = parseCode( lines, i );
		} else if ( heading ) {
			result = { node: { type: 'heading', ...heading }, next: i + 1 };
		} else if ( HR.test( line ) ) {
			result = { node: { type: 'hr' }, next: i + 1 };
		} else if ( QUOTE.test( line ) ) {
			result = parseBlockquote( lines, i, depth );
		} else if ( matchListItem( line ) ) {
			result = parseList( lines, i, depth );
		} else if ( isTableStart( lines, i ) ) {
			result = parseTable( lines, i );
		} else {
			result = parseParagraph( lines, i );
		}

		nodes.push( result.node );
		// Every branch consumes at least its first line; guard anyway, so a
		// future edit can never turn this into an infinite loop on a paste.
		i = Math.max( result.next, i + 1 );
	}

	return nodes;
}

/**
 * Normalize line endings, tabs and the byte-order mark.
 *
 * @param {string} source Raw text.
 * @return {string[]} Lines.
 */
export function toLines( source ) {
	// Tabs only matter in the indentation; expand those to 4 columns \u2014 except
	// inside a fenced code block that starts at the left margin, whose lines are
	// source code and keep their tabs exactly. (A fence indented under a list
	// item or quote still has its tabs expanded, since the container's
	// indentation has to be measured through them.)
	let fence = null;
	return String( source )
		.replace( /^\ufeff/, '' )
		.replace( /\r\n?/g, '\n' )
		.split( '\n' )
		.map( ( line ) => {
			if ( fence ) {
				const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec( line );
				if (
					close &&
					close[ 1 ][ 0 ] === fence[ 0 ] &&
					close[ 1 ].length >= fence.length
				) {
					fence = null;
				}
				return line;
			}
			const open = matchFence( line );
			if ( open && open.indent === 0 ) {
				fence = open.fence;
				return line;
			}
			return line.replace( /^[ \t]+/, ( lead ) => {
				let out = '';
				for ( const ch of lead ) {
					out +=
						ch === '\t' ? ' '.repeat( 4 - ( out.length % 4 ) ) : ch;
				}
				return out;
			} );
		} );
}

/**
 * Pull out link reference definitions (`[label]: url "title"`), which render as
 * nothing themselves but give `[text][label]` links their destination.
 *
 * @param {string[]} lines Lines.
 * @return {{lines: string[], refs: Object}} Remaining lines and definitions.
 */
function extractReferences( lines ) {
	const refs = {};
	const kept = [];
	let fence = null;

	lines.forEach( ( line ) => {
		if ( fence ) {
			if (
				new RegExp(
					`^ {0,3}${ fence[ 0 ] === '`' ? '`' : '~' }{${
						fence.length
					},}[ \\t]*$`
				).test( line )
			) {
				fence = null;
			}
			kept.push( line );
			return;
		}
		const open = matchFence( line );
		if ( open ) {
			fence = open.fence;
			kept.push( line );
			return;
		}
		const def = REFERENCE_DEFINITION.exec( line );
		if ( def ) {
			const label = def[ 1 ].trim().replace( /\s+/g, ' ' ).toLowerCase();
			if ( ! refs[ label ] ) {
				refs[ label ] = {
					url: def[ 2 ],
					title: def[ 3 ] || def[ 4 ] || def[ 5 ] || '',
				};
			}
			return;
		}
		kept.push( line );
	} );

	return { lines: kept, refs };
}

/**
 * Parse a Markdown document.
 *
 * @param {string} source Markdown.
 * @return {{blocks: Object[], refs: Object}} Block nodes and link definitions.
 */
export default function parseMarkdown( source ) {
	const { lines, refs } = extractReferences( toLines( source ) );
	return { blocks: parseBlocks( lines, 0 ), refs };
}
