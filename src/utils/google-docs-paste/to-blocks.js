/**
 * Normalized document HTML in, aBlocks blocks out.
 *
 * Headings and paragraphs both become `ablocks/atomic-text`, which is exactly
 * what that block is for — one semantic tag, no wrapper — so a pasted document
 * lands as editable aBlocks content rather than core blocks the rest of the
 * plugin's controls cannot style.
 *
 * Where there is no atomic block for something, the classic aBlocks block is
 * used rather than a core one — a list becomes `ablocks/lists`, and a table the
 * `ablocks/table` family, whose cells hold blocks so the text inside them is
 * `ablocks/atomic-text` like everywhere else. `ablocks.googleDocs.listBlock`
 * and `ablocks.googleDocs.tableBlock` swap either choice for its core
 * equivalent.
 *
 * Every block name goes through `create()` first. Any of these can be switched
 * off from the Blocks screen, and `createBlock()` answers an unregistered name
 * by recursing into `core/missing` — which, if that is not registered either,
 * never terminates and takes the editor down with it. So nothing is created
 * without checking, and each kind of content has a chain of fallbacks ending in
 * plain text, which cannot be turned off.
 */

import { createBlock, getBlockType } from '@wordpress/blocks';
import { applyFilters } from '@wordpress/hooks';
import { isEmptyNode } from './normalize';

export const TEXT_BLOCK = 'ablocks/atomic-text';
export const IMAGE_BLOCK = 'ablocks/atomic-image';

const HEADINGS = [ 'H1', 'H2', 'H3', 'H4', 'H5', 'H6' ];

/**
 * Create a block, or nothing if that block type is not available here.
 *
 * @param {string}   name       Block name.
 * @param {Object}   attributes Block attributes.
 * @param {Object[]} inner      Inner blocks.
 * @return {Object|null} The block, or null when the type is not registered.
 */
function create( name, attributes = {}, inner = [] ) {
	if ( ! getBlockType( name ) ) {
		return null;
	}
	return createBlock( name, attributes, inner );
}

/**
 * Try each candidate in turn and return the first block that can be built.
 *
 * @param {Array} candidates `[ name, attributes, inner ]` tuples, best first.
 * @return {Object|null} The first block that could be created.
 */
function createFirst( candidates ) {
	for ( const [ name, attributes, inner ] of candidates ) {
		const block = create( name, attributes, inner );
		if ( block ) {
			return block;
		}
	}
	return null;
}

/**
 * The inline HTML of a block-level node, ready for RichText.
 *
 * @param {Element} node Block-level element.
 * @return {string} Inline markup.
 */
function inlineContent( node ) {
	return ( node.innerHTML || '' ).replace( /\u00a0/g, ' ' ).trim();
}

/**
 * Docs bolds heading text as well as tagging it as a heading, so a heading
 * arrives wrapped in `<strong>` from end to end. The tag already carries the
 * weight; keeping the bold leaves every heading with a stray format to strip by
 * hand.
 *
 * @param {string} content Inline markup.
 * @return {string} Markup without a whole-content bold wrapper.
 */
function stripBlanketBold( content ) {
	const match = /^<strong>([\s\S]*)<\/strong>$/.exec( content );
	if ( ! match || match[ 1 ].includes( '<strong>' ) ) {
		return content;
	}
	return match[ 1 ];
}

/**
 * Whether inline markup shows the reader anything.
 *
 * A Docs blank line can arrive as `<br>` (often inside a `<span>`) rather than
 * a lone non-breaking space. Kept, it became an Atomic Text with no visible text,
 * which the editor draws as nothing but its selection outline: a bare bar under
 * the paragraph above it.
 *
 * @param {string} content Inline markup.
 * @return {boolean} True when there is text or embedded media.
 */
function hasVisibleContent( content ) {
	if ( /<(img|svg|iframe|video|audio)\b/i.test( content ) ) {
		return true;
	}
	return (
		'' !==
		content
			.replace( /<[^>]*>/g, '' )
			.replace( /&nbsp;|\u00a0/g, ' ' )
			.trim()
	);
}

/**
 * @param {string} tag     Semantic tag for the block.
 * @param {string} content Inline markup.
 * @return {Object|null} A text block, or null when there is nothing to say.
 */
function textBlock( tag, content ) {
	if ( ! content || ! hasVisibleContent( content ) ) {
		return null;
	}

	const isHeading = /^h[1-6]$/.test( tag );

	return createFirst( [
		[ TEXT_BLOCK, { tag, content } ],
		isHeading
			? [ 'ablocks/heading', { heading: content, headingTag: tag } ]
			: [ 'ablocks/paragraph', { paragraph: content } ],
		isHeading
			? [ 'core/heading', { content, level: Number( tag.slice( 1 ) ) } ]
			: [ 'core/paragraph', { content } ],
	] );
}

/**
 * @param {Element} node An `<img>` that has already been through media intake.
 * @return {Object|null} An image block, or null when the image was dropped.
 */
function imageBlock( node ) {
	const src = node.getAttribute( 'src' ) || '';

	// Media intake blanks the source of anything it could not import. A `data:`
	// URI left in place would be written into post content verbatim, so an image
	// without a real URL is dropped rather than embedded.
	if ( ! src || src.startsWith( 'data:' ) ) {
		return null;
	}

	const alt = node.getAttribute( 'alt' ) || '';
	const id = parseInt( node.getAttribute( 'data-ablocks-id' ), 10 ) || 0;

	const atomic = { src, alt };
	if ( id ) {
		atomic.imageId = id;
	}

	const link = node.closest( 'a' );
	if ( link && link.getAttribute( 'href' ) ) {
		atomic.link = {
			url: link.getAttribute( 'href' ),
			newTab: false,
			noFollow: false,
		};
	}

	return createFirst( [
		[ IMAGE_BLOCK, atomic ],
		[
			'ablocks/image',
			{ imgUrl: src, imgId: id ? String( id ) : '', altText: alt },
		],
		[ 'core/image', { url: src, alt, id: id || undefined } ],
	] );
}

/**
 * Build one list.
 *
 * `ablocks/lists` holds its items in a flat array, so a sub-list cannot live
 * inside its parent item the way `<ul>` nests. Rather than drop those items,
 * each sub-list becomes a list block of its own directly after the parent —
 * the text survives and reads in order, only the indent is lost.
 *
 * @param {Element} node `<ul>` or `<ol>`.
 * @return {Object[]} The list block, followed by any sub-lists.
 */
function listBlock( node ) {
	const ordered = 'OL' === node.tagName;
	const nested = [];

	const entries = Array.from( node.children )
		.filter( ( child ) => 'LI' === child.tagName )
		.map( ( item ) => {
			Array.from( item.children )
				.filter(
					( child ) =>
						'UL' === child.tagName || 'OL' === child.tagName
				)
				.forEach( ( child ) => nested.push( ...listBlock( child ) ) );

			// Take the item's own text without the sub-list's text coming along.
			const clone = item.cloneNode( true );
			Array.from( clone.querySelectorAll( 'ul, ol' ) ).forEach(
				( child ) => child.remove()
			);

			return inlineContent( clone );
		} )
		.filter( Boolean );

	if ( ! entries.length ) {
		return nested;
	}

	const blockName = applyFilters(
		'ablocks.googleDocs.listBlock',
		'ablocks/lists',
		{ ordered }
	);

	const list = create( blockName, {
		markerType: ordered ? 'number' : 'disc',
		lists: entries.map( ( text, index ) => ( {
			id: index,
			text,
			link: {
				linkDestination: '',
				href: '',
				lightbox: '',
				linkTarget: '',
				rel: '',
				noFollow: '',
				keyValue: '',
				linkClass: '',
			},
			iconColor: '',
			textColor: '',
			markerColor: '',
			isOpen: false,
		} ) ),
	} );

	if ( list ) {
		return [ list, ...nested ];
	}

	// `ablocks/lists` switched off. `core/list` is the only other block that
	// keeps these as a list rather than a run of paragraphs.
	const items = entries
		.map( ( text ) => create( 'core/list-item', { content: text } ) )
		.filter( Boolean );

	const coreList = items.length
		? create( 'core/list', { ordered }, items )
		: null;

	if ( coreList ) {
		return [ coreList, ...nested ];
	}

	return [
		...entries.map( ( text ) => textBlock( 'p', text ) ).filter( Boolean ),
		...nested,
	];
}

/**
 * Whether a row reads as a header.
 *
 * Docs emits no `<thead>` and no `<th>` — a header row in a Docs table is a
 * normal row whose every cell is bold, which is also how a writer makes one.
 * Requiring an explicit `<th>` would therefore mean no pasted table ever gets a
 * header; going by the bold is what actually matches the documents people write.
 *
 * @param {Element} row `<tr>`.
 * @return {boolean} True when the row should become the table header.
 */
function readsAsHeader( row ) {
	const cells = Array.from( row.children ).filter(
		( cell ) => 'TD' === cell.tagName || 'TH' === cell.tagName
	);

	if ( ! cells.length ) {
		return false;
	}

	if ( cells.every( ( cell ) => 'TH' === cell.tagName ) ) {
		return true;
	}

	return cells.every( ( cell ) => {
		const text = ( cell.textContent || '' ).trim();
		if ( ! text ) {
			return false;
		}
		const bold = Array.from( cell.querySelectorAll( 'strong' ) )
			.map( ( bolded ) => bolded.textContent || '' )
			.join( '' )
			.trim();
		return bold === text;
	} );
}

/**
 * A table cell's text as inline markup.
 *
 * Docs wraps every cell's text in a paragraph, and a `core/table` cell is a
 * single RichText that cannot hold one — the tags would be stripped and the
 * lines would run together. Paragraphs are flattened to line breaks so a
 * multi-line cell still reads as multiple lines.
 *
 * @param {Element} cell `<td>` or `<th>`.
 * @return {string} Inline markup.
 */
function cellContent( cell ) {
	// A cell can hold a nested table or list, which a RichText cannot represent
	// and which would break the block if written into one. Those keep their
	// words and lose their shape.
	if ( cell.querySelector( 'table, ul, ol, dl, hr, img, figure' ) ) {
		return ( cell.textContent || '' ).replace( /\s+/g, ' ' ).trim();
	}

	const blocks = Array.from( cell.children ).filter( ( child ) =>
		[ 'P', 'DIV' ].includes( child.tagName )
	);

	if ( ! blocks.length ) {
		return inlineContent( cell );
	}

	return blocks.map( inlineContent ).filter( Boolean ).join( '<br>' );
}

/**
 * @param {Element} row      `<tr>`.
 * @param {boolean} isHeader Whether this row is the table header.
 * @return {Object[]} `core/table` cell descriptors.
 */
function coreTableCells( row, isHeader ) {
	return Array.from( row.children )
		.filter( ( cell ) => 'TD' === cell.tagName || 'TH' === cell.tagName )
		.map( ( cell ) => {
			// A header row is recognised BY its cells being bold, and `<th>`
			// renders bold on its own, so the format has done its job and
			// would only be a stray one to strip by hand.
			const content = cellContent( cell );

			const descriptor = {
				content: isHeader ? stripBlanketBold( content ) : content,
				tag: isHeader ? 'th' : 'td',
			};

			if ( isHeader ) {
				descriptor.scope = 'col';
			}

			// core/table carries these as strings, so a span is kept rather
			// than silently collapsing the row.
			const colspan = parseInt( cell.getAttribute( 'colspan' ), 10 );
			const rowspan = parseInt( cell.getAttribute( 'rowspan' ), 10 );
			if ( colspan > 1 ) {
				descriptor.colspan = String( colspan );
			}
			if ( rowspan > 1 ) {
				descriptor.rowspan = String( rowspan );
			}

			return descriptor;
		} );
}

/**
 * @param {Element[]} rows      `<tr>` elements.
 * @param {boolean}   hasHeader Whether the first row is a header.
 * @return {Object|null} A `core/table`, or null when the block is unavailable.
 */
function coreTable( rows, hasHeader ) {
	const body = ( hasHeader ? rows.slice( 1 ) : rows ).map( ( row ) => ( {
		cells: coreTableCells( row, false ),
	} ) );

	return create( 'core/table', {
		head: hasHeader ? [ { cells: coreTableCells( rows[ 0 ], true ) } ] : [],
		body,
		foot: [],
	} );
}

/**
 * A table cell's content as blocks.
 *
 * An `ablocks/table-cell` holds blocks, so the cell's paragraphs become
 * `ablocks/atomic-text` like text everywhere else. An empty cell still gets one,
 * so every cell is something the writer can click into.
 *
 * @param {Element} cell     `<td>` or `<th>`.
 * @param {boolean} isHeader Whether this cell is in the header row.
 * @return {Object[]} Blocks for the cell.
 */
function aBlocksTableCellBlocks( cell, isHeader ) {
	const inner = blocksFromChildren( cell ).map( ( block ) => {
		// A header row is recognised BY its cells being bold, and the header
		// renders as `<th>` on its own band, so the format has done its job and
		// would only be a stray one to strip by hand.
		if ( ! isHeader || TEXT_BLOCK !== block.name ) {
			return block;
		}

		const content = stripBlanketBold( block.attributes?.content || '' );
		if ( content === block.attributes?.content ) {
			return block;
		}

		return (
			create(
				TEXT_BLOCK,
				{ ...block.attributes, content },
				block.innerBlocks
			) || block
		);
	} );

	if ( inner.length ) {
		return inner;
	}

	return [ create( TEXT_BLOCK, { tag: 'p', content: '' } ) ].filter(
		Boolean
	);
}

/**
 * @param {Element} row      `<tr>`.
 * @param {boolean} isHeader Whether this row is the table header.
 * @return {Object|null} An `ablocks/table-row`, or null if that block is gone.
 */
function aBlocksTableRow( row, isHeader ) {
	const cells = Array.from( row.children )
		.filter( ( cell ) => 'TD' === cell.tagName || 'TH' === cell.tagName )
		.map( ( cell ) => {
			const attributes = {
				tagName: isHeader || 'TH' === cell.tagName ? 'th' : 'td',
			};

			const colSpan = parseInt( cell.getAttribute( 'colspan' ), 10 );
			const rowSpan = parseInt( cell.getAttribute( 'rowspan' ), 10 );
			if ( colSpan > 1 ) {
				attributes.colSpan = colSpan;
			}
			if ( rowSpan > 1 ) {
				attributes.rowSpan = rowSpan;
			}

			return create(
				'ablocks/table-cell',
				attributes,
				aBlocksTableCellBlocks( cell, isHeader )
			);
		} )
		.filter( Boolean );

	if ( ! cells.length ) {
		return null;
	}

	return create( 'ablocks/table-row', {}, cells );
}

/**
 * A table as the `ablocks/table` family, for when `core/table` is unavailable.
 *
 * @param {Element[]} rows      `<tr>` elements.
 * @param {boolean}   hasHeader Whether the first row is a header.
 * @return {Object|null} An `ablocks/table`, or null.
 */
function aBlocksTable( rows, hasHeader ) {
	const sections = [];

	if ( hasHeader ) {
		const headerRow = aBlocksTableRow( rows[ 0 ], true );
		if ( headerRow ) {
			const header = create( 'ablocks/table-header', {}, [ headerRow ] );
			if ( header ) {
				sections.push( header );
			}
		}
	}

	const bodyRows = ( hasHeader ? rows.slice( 1 ) : rows )
		.map( ( row ) => aBlocksTableRow( row, false ) )
		.filter( Boolean );

	if ( bodyRows.length ) {
		const body = create( 'ablocks/table-body', {}, bodyRows );
		if ( body ) {
			sections.push( body );
		}
	}

	if ( ! sections.length ) {
		return null;
	}

	return create(
		'ablocks/table',
		{ tableCreated: true, isHeader: hasHeader },
		sections
	);
}

/**
 * Build a table.
 *
 * Like everything else, a table becomes an aBlocks block: `ablocks/table` with
 * its header, body, rows and cells, and `ablocks/atomic-text` for the text
 * inside each cell, so the whole grid carries the plugin's own styling
 * controls. `ablocks.googleDocs.tableBlock` swaps in `core/table` for anyone
 * who would rather have one block holding the whole grid, and that is also the
 * fallback when the aBlocks table family is switched off.
 *
 * @param {Element} node `<table>`.
 * @return {Object|Object[]|null} A table block, a fallback, or null.
 */
function tableBlock( node ) {
	const rows = Array.from( node.querySelectorAll( 'tr' ) );
	if ( ! rows.length ) {
		return null;
	}

	// A single-row table is the row itself, not a header with nothing under it.
	const hasHeader = rows.length > 1 && readsAsHeader( rows[ 0 ] );

	const preferred = applyFilters(
		'ablocks.googleDocs.tableBlock',
		'ablocks/table',
		{ hasHeader }
	);

	const order =
		'core/table' === preferred
			? [ coreTable, aBlocksTable ]
			: [ aBlocksTable, coreTable ];

	for ( const build of order ) {
		const table = build( rows, hasHeader );
		if ( table ) {
			return table;
		}
	}

	// Last resort: keep the words, lose the grid.
	return rows
		.map( ( row ) => textBlock( 'p', inlineContent( row ) ) )
		.filter( Boolean );
}

/**
 * Elements that can never live inside a paragraph.
 *
 * A `<table>` written into a `<p>` is not merely untidy — the HTML parser closes
 * the paragraph before it, so the DOM the browser builds can never match the
 * string that was saved. The block fails validation on the next load and the
 * reader gets "Block contains unexpected or invalid content" where their table
 * should be.
 */
const BLOCK_LEVEL =
	'table, ul, ol, dl, h1, h2, h3, h4, h5, h6, hr, p, div, blockquote, figure, pre, section, article, img, iframe';

/**
 * Whether an element is one of those, or is wrapping one.
 *
 * Docs wraps its images in a `<span>`, and a stray wrapper can turn up around
 * anything else too, so a node counts as block-level when it merely contains
 * one.
 *
 * @param {Node} node Node to test.
 * @return {boolean} True when it cannot be folded into a paragraph.
 */
function holdsBlockLevel( node ) {
	if ( node.nodeType !== 1 ) {
		return false;
	}
	return node.matches( BLOCK_LEVEL ) || !! node.querySelector( BLOCK_LEVEL );
}

/**
 * Split a container that mixes running text with block-level content, so
 * neither ends up nested inside the other.
 *
 * The text between two block-level elements becomes its own paragraph, and each
 * block-level element is mapped on its own terms — an image becomes an image
 * block, a table a table block, and so on.
 *
 * @param {Element} node Element holding a mix of the two.
 * @return {Object[]} Blocks in document order.
 */
function splitMixedContent( node ) {
	const blocks = [];
	const buffer = node.ownerDocument.createElement( 'p' );

	const flush = () => {
		const block = textBlock( 'p', inlineContent( buffer ) );
		if ( block ) {
			blocks.push( block );
		}
		buffer.innerHTML = '';
	};

	Array.from( node.childNodes ).forEach( ( child ) => {
		if ( ! holdsBlockLevel( child ) ) {
			buffer.appendChild( child.cloneNode( true ) );
			return;
		}

		flush();

		// A wrapper around block-level content is not itself content: step
		// through it rather than mapping the wrapper.
		blocks.push(
			...( child.matches( BLOCK_LEVEL )
				? blocksFromNode( child )
				: splitMixedContent( child ) )
		);
	} );

	flush();

	return blocks;
}

/**
 * Map one block-level element.
 *
 * @param {Element} node Element to convert.
 * @return {Object[]} Zero or more blocks.
 */
function blocksFromNode( node ) {
	const { tagName } = node;

	if ( HEADINGS.includes( tagName ) ) {
		return [
			textBlock(
				tagName.toLowerCase(),
				stripBlanketBold( inlineContent( node ) )
			),
		].filter( Boolean );
	}

	if ( 'IMG' === tagName ) {
		return [ imageBlock( node ) ].filter( Boolean );
	}

	if ( 'UL' === tagName || 'OL' === tagName ) {
		return listBlock( node );
	}

	if ( 'TABLE' === tagName ) {
		return [ tableBlock( node ) ].flat().filter( Boolean );
	}

	if ( 'HR' === tagName ) {
		return [
			createFirst( [ [ 'ablocks/divider' ], [ 'core/separator' ] ] ),
		].filter( Boolean );
	}

	// Docs never emits `<blockquote>`, but a paste that has passed through
	// another editor might. Its children are already block-level, so recursing
	// keeps the text rather than dropping the element wholesale.
	if (
		'BLOCKQUOTE' === tagName ||
		'SECTION' === tagName ||
		'ARTICLE' === tagName ||
		'FIGURE' === tagName
	) {
		return blocksFromChildren( node );
	}

	// A paragraph, a wrapper div, or something unrecognised. Anything
	// block-level inside it has to come out first; what is left is text.
	if ( node.querySelector( BLOCK_LEVEL ) ) {
		return splitMixedContent( node );
	}

	if ( isEmptyNode( node ) ) {
		return [];
	}

	return [ textBlock( 'p', inlineContent( node ) ) ].filter( Boolean );
}

/**
 * Map every child of a container, gathering loose text into paragraphs.
 *
 * @param {Element} parent Container element.
 * @return {Object[]} Blocks in document order.
 */
function blocksFromChildren( parent ) {
	const blocks = [];
	let text = '';

	const flushText = () => {
		const trimmed = text.replace( /\u00a0/g, ' ' ).trim();
		text = '';
		if ( trimmed ) {
			const block = textBlock( 'p', trimmed );
			if ( block ) {
				blocks.push( block );
			}
		}
	};

	Array.from( parent.childNodes ).forEach( ( child ) => {
		if ( child.nodeType === 3 ) {
			text += child.textContent;
			return;
		}
		if ( child.nodeType !== 1 ) {
			return;
		}
		flushText();
		blocks.push( ...blocksFromNode( child ) );
	} );

	flushText();

	return blocks;
}

/**
 * @param {HTMLElement} root Normalized document root.
 * @return {Object[]} Blocks ready to insert.
 */
export default function toBlocks( root ) {
	return blocksFromChildren( root );
}
