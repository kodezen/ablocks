/**
 * Markdown syntax tree → aBlocks blocks.
 *
 *   heading, paragraph   → ablocks/atomic-text (tag h1–h6 / p)
 *   list                 → ablocks/atomic-list (ul / ol, `start` kept)
 *   image                → ablocks/atomic-image (alt, and the link of a linked image)
 *   thematic break       → ablocks/atomic-divider
 *   table                → ablocks/table › table-header / table-body › table-row ›
 *                          table-cell › ablocks/atomic-text, with column alignment
 *   fenced code          → ablocks/code-highlighter (aBlocks Pro), language kept
 *   blockquote           → core/quote holding the converted children
 *
 * Only attributes the blocks actually register are written (block.json is the
 * contract; the tests hold this file to it). Every block goes through
 * `factory.create()`, which answers null for a block type that is not
 * registered — any aBlocks block can be switched off from the Blocks screen —
 * and each kind of content then falls back to the nearest core block, ending in
 * plain paragraphs, so a paste never loses text because a block is disabled.
 *
 * Atomic List keeps its items in one flat array, so a nested list cannot live
 * inside its parent item. Instead the parent list is split around it: items
 * before, the sub-list (indented one step further, with the next marker style),
 * then the remaining items as a list whose numbering carries on. Order, text,
 * numbering and the visual hierarchy all survive; each piece is an ordinary,
 * editable Atomic List.
 */

import { createBlock, getBlockType } from '@wordpress/blocks';
import parseMarkdown from './parse';
import { renderInline, renderInlineSegments } from './inline';
import { safeImageUrl, safeLinkUrl, escapeHTML } from './url';

export const TEXT_BLOCK = 'ablocks/atomic-text';
export const LIST_BLOCK = 'ablocks/atomic-list';
export const IMAGE_BLOCK = 'ablocks/atomic-image';
export const DIVIDER_BLOCK = 'ablocks/atomic-divider';
// Registered by aBlocks Pro.
export const CODE_BLOCK = 'ablocks/code-highlighter';

/**
 * The Code Highlighter keeps its `code` attribute with `&`, `<` and `>`
 * entity-encoded, and decodes it when it renders and saves (see its
 * settings.js `encodeCodeValue`); store pasted code the same way, so it looks
 * exactly like code typed into the block.
 *
 * @param {string} text Raw code.
 * @return {string} Attribute value.
 */
export const encodeHighlighterCode = ( text ) =>
	String( text )
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );

// Common fence tags → the Prism language id the block highlights with.
const LANGUAGE_ALIASES = {
	js: 'javascript',
	mjs: 'javascript',
	cjs: 'javascript',
	node: 'javascript',
	es6: 'javascript',
	ts: 'typescript',
	mts: 'typescript',
	cts: 'typescript',
	htm: 'html',
	xhtml: 'html',
	vue: 'html',
	svelte: 'html',
	svg: 'xml',
	py: 'python',
	py3: 'python',
	python3: 'python',
	rb: 'ruby',
	sh: 'bash',
	shell: 'bash',
	zsh: 'bash',
	console: 'bash',
	terminal: 'bash',
	ps1: 'powershell',
	pwsh: 'powershell',
	'c++': 'cpp',
	cc: 'cpp',
	cxx: 'cpp',
	hpp: 'cpp',
	h: 'c',
	'c#': 'csharp',
	cs: 'csharp',
	kt: 'kotlin',
	kts: 'kotlin',
	rs: 'rust',
	golang: 'go',
	yml: 'yaml',
	md: 'markdown',
	jsonc: 'json',
	json5: 'json',
	mysql: 'sql',
	postgres: 'sql',
	postgresql: 'sql',
	sqlite: 'sql',
	dockerfile: 'docker',
	txt: 'plaintext',
	text: 'plaintext',
	plain: 'plaintext',
	none: 'plaintext',
	nohighlight: 'plaintext',
};

// Languages in the Prism bundle aBlocks ships (assets/library/prism/prism.js);
// the Code Highlighter's own options are all among them.
const PRISM_LANGUAGES = new Set(
	(
		'plaintext javascript typescript jsx tsx html xml css scss sass less ' +
		'php python java c cpp csharp ruby swift go kotlin r perl scala lua rust ' +
		'dart sql json yaml toml ini bash powershell batch markdown graphql ' +
		'docker nginx apacheconf diff git haskell elixir erlang clojure groovy ' +
		'objectivec matlab julia fsharp ocaml vbnet twig latex makefile regex ' +
		'http csv solidity zig nim crystal'
	).split( ' ' )
);

/**
 * @param {string} lang Fence info-string language, as written.
 * @return {string} Code Highlighter `language` value; `plaintext` when none or
 *                  unknown, so the block never tries to load a missing grammar.
 */
export function codeLanguage( lang ) {
	const key = String( lang || '' ).toLowerCase();
	const id = LANGUAGE_ALIASES[ key ] || key;
	return PRISM_LANGUAGES.has( id ) ? id : 'plaintext';
}
export const TABLE_BLOCKS = {
	table: 'ablocks/table',
	header: 'ablocks/table-header',
	body: 'ablocks/table-body',
	row: 'ablocks/table-row',
	cell: 'ablocks/table-cell',
};

/** Indent per nesting level, matching Atomic List's own 1.5em default. */
const INDENT_STEP_EM = 1.5;
const NESTED_BULLETS = [ '', 'circle', 'square' ];

/**
 * The block factory used in the editor: real blocks, null for unknown types.
 *
 * `createBlock()` answers an unregistered name by recursing into
 * `core/missing`, which never terminates if that is missing too — so nothing
 * is created without checking first.
 */
export const editorFactory = {
	has: ( name ) => !! getBlockType( name ),
	create: ( name, attributes = {}, inner = [] ) =>
		getBlockType( name ) ? createBlock( name, attributes, inner ) : null,
};

/**
 * Whether inline HTML shows the reader anything.
 *
 * @param {string} html Inline HTML.
 * @return {boolean} True when there is text.
 */
function hasVisibleContent( html ) {
	return (
		'' !==
		String( html )
			.replace( /<br>/g, '' )
			.replace( /<[^>]*>/g, '' )
			.replace( /&nbsp;|\u00a0/g, ' ' )
			.trim()
	);
}

/**
 * Converter bound to one factory and one document's link definitions.
 *
 * @param {Object} factory `{ has( name ), create( name, attributes, inner ) }`.
 * @param {Object} refs    Link reference definitions.
 * @return {Function} Node list → blocks.
 */
function makeConverter( factory, refs ) {
	const createFirst = ( candidates ) => {
		for ( const [ name, attributes, inner ] of candidates ) {
			const block = factory.create( name, attributes, inner );
			if ( block ) {
				return block;
			}
		}
		return null;
	};

	const inline = ( source ) => renderInline( source, { refs } );

	/**
	 * @param {string}  tag        p, h1–h6.
	 * @param {string}  content    Inline HTML.
	 * @param {boolean} allowEmpty Build the block even with no text (table cells).
	 * @return {Object|null} Text block.
	 */
	const textBlock = ( tag, content, allowEmpty = false ) => {
		if ( ! allowEmpty && ! hasVisibleContent( content ) ) {
			return null;
		}
		const heading = /^h([1-6])$/.exec( tag );
		return createFirst( [
			[ TEXT_BLOCK, { tag, content } ],
			heading
				? [ 'core/heading', { content, level: Number( heading[ 1 ] ) } ]
				: [ 'core/paragraph', { content } ],
		] );
	};

	/**
	 * @param {Object} image `{ src, alt, href }` from the inline renderer.
	 * @return {Object|null} Image block, or the alt text when the source is refused.
	 */
	const imageBlock = ( image ) => {
		const src = safeImageUrl( image.src );
		if ( ! src ) {
			// An unsafe or `data:` source is dropped; its description is not.
			return image.alt ? textBlock( 'p', escapeHTML( image.alt ) ) : null;
		}
		const href = image.href ? safeLinkUrl( image.href ) : '';

		const atomic = { src, alt: image.alt || '' };
		if ( href ) {
			atomic.link = { url: href, newTab: false, noFollow: false };
		}

		const core = { url: src, alt: image.alt || '' };
		if ( href ) {
			core.href = href;
			core.linkDestination = 'custom';
		}

		return createFirst( [
			[ IMAGE_BLOCK, atomic ],
			[ 'core/image', core ],
		] );
	};

	/**
	 * Inline content as text and image blocks — a paragraph or a table cell.
	 *
	 * @param {string} source Inline Markdown.
	 * @return {Object[]} Blocks.
	 */
	const flowBlocks = ( source ) =>
		renderInlineSegments( source, { refs } )
			.map( ( segment ) =>
				segment.type === 'image'
					? imageBlock( segment )
					: textBlock(
							'p',
							segment.html
								.trim()
								.replace( /^(?:<br>\s*)+|(?:\s*<br>)+$/g, '' )
					  )
			)
			.filter( Boolean );

	const codeBlock = ( node ) => {
		const escaped = escapeHTML( node.text );
		const code = { content: escaped };
		if ( node.lang && factory.has( 'core/code' ) ) {
			code.className = `language-${ node.lang.toLowerCase() }`;
		}
		return createFirst( [
			[
				CODE_BLOCK,
				{
					code: encodeHighlighterCode( node.text ),
					language: codeLanguage( node.lang ),
				},
			],
			// Only when the Code Highlighter is unavailable (aBlocks Pro
			// inactive, or the block switched off): keep the code as code.
			[ 'core/code', code ],
			[ 'core/preformatted', { content: escaped } ],
			[
				TEXT_BLOCK,
				{
					tag: 'p',
					content: `<code>${ escaped.replace(
						/\n/g,
						'<br>'
					) }</code>`,
				},
			],
			[ 'core/paragraph', { content: escaped.replace( /\n/g, '<br>' ) } ],
		] );
	};

	const dividerBlock = () =>
		createFirst( [
			[ DIVIDER_BLOCK, {} ],
			[ 'core/separator', {} ],
		] );

	/**
	 * A list item's own text: its first paragraph, plus any further
	 * paragraphs and code it holds, as line breaks — an Atomic List item is
	 * one line of rich text.
	 *
	 * @param {Object} item List item node.
	 * @return {string} Inline HTML.
	 */
	const itemContent = ( item ) => {
		const parts = [];
		if ( item.text ) {
			parts.push( inline( item.text ) );
		}
		item.children.forEach( ( child ) => {
			if ( child.type === 'paragraph' || child.type === 'heading' ) {
				parts.push( inline( child.text ) );
			} else if ( child.type === 'code' ) {
				parts.push(
					`<code>${ escapeHTML( child.text ).replace(
						/\n/g,
						'<br>'
					) }</code>`
				);
			}
		} );
		const html = parts.filter( Boolean ).join( '<br>' );
		if ( item.task ) {
			return `${ item.task === 'done' ? '☑' : '☐' } ${ html }`.trim();
		}
		return html;
	};

	/**
	 * Children that cannot be folded into the item's line.
	 *
	 * @param {Object} item List item node.
	 * @return {Object[]} Child nodes to lay out as blocks after the item.
	 */
	const itemBlockChildren = ( item ) =>
		item.children.filter(
			( child ) =>
				! [ 'paragraph', 'heading', 'code' ].includes( child.type )
		);

	const atomicList = ( ordered, start, contents, level ) => {
		const attributes = {
			listType: ordered ? 'ol' : 'ul',
			items: contents.map( ( content ) => ( { content, marker: '' } ) ),
		};
		if ( ordered && start !== 1 ) {
			attributes.start = start;
		}
		if ( ! ordered && level > 0 ) {
			attributes.markerType =
				NESTED_BULLETS[ Math.min( level, NESTED_BULLETS.length - 1 ) ];
		}
		if ( level > 0 ) {
			attributes.styles = {
				v: 3,
				'': {
					indent: {
						value: INDENT_STEP_EM * ( level + 1 ),
						valueUnit: 'em',
					},
				},
			};
		}
		return factory.create( LIST_BLOCK, attributes );
	};

	const atomicListBlocks = ( node, level ) => {
		const out = [];
		let pending = [];
		let pendingStart = node.start;
		let number = node.start;

		const flush = () => {
			if ( pending.length ) {
				const list = atomicList(
					node.ordered,
					pendingStart,
					pending,
					level
				);
				if ( list ) {
					out.push( list );
				}
				pending = [];
			}
		};

		node.items.forEach( ( item ) => {
			if ( ! pending.length ) {
				pendingStart = number;
			}
			pending.push( itemContent( item ) );
			number++;

			const after = itemBlockChildren( item );
			if ( after.length ) {
				flush();
				after.forEach( ( child ) => {
					out.push(
						...( child.type === 'list'
							? atomicListBlocks( child, level + 1 )
							: convert( [ child ] ) )
					);
				} );
			}
		} );

		flush();
		return out;
	};

	/**
	 * Fallback with Atomic List off: core/list nests natively.
	 *
	 * @param {Object} node List node.
	 * @return {Object|null} A core/list, or null when it is unavailable.
	 */
	const coreList = ( node ) => {
		const items = node.items
			.map( ( item ) => {
				const nested = itemBlockChildren( item )
					.filter( ( child ) => child.type === 'list' )
					.map( coreList )
					.filter( Boolean );
				return factory.create(
					'core/list-item',
					{ content: itemContent( item ) },
					nested
				);
			} )
			.filter( Boolean );
		if ( ! items.length ) {
			return null;
		}
		const attributes = { ordered: node.ordered };
		if ( node.ordered && node.start !== 1 ) {
			attributes.start = node.start;
		}
		return factory.create( 'core/list', attributes, items );
	};

	/**
	 * Last resort: one paragraph per item, nesting shown by indentation marks.
	 *
	 * @param {Object} node  List node.
	 * @param {number} level Nesting level.
	 * @return {Object[]} Paragraph blocks.
	 */
	const listAsParagraphs = ( node, level ) => {
		const out = [];
		node.items.forEach( ( item, index ) => {
			const marker = node.ordered ? `${ node.start + index }.` : '•';
			const block = textBlock(
				'p',
				`${ '\u00a0\u00a0'.repeat( level ) }${ marker } ${ itemContent(
					item
				) }`
			);
			if ( block ) {
				out.push( block );
			}
			itemBlockChildren( item ).forEach( ( child ) => {
				out.push(
					...( child.type === 'list'
						? listAsParagraphs( child, level + 1 )
						: convert( [ child ] ) )
				);
			} );
		} );
		return out;
	};

	const listBlocks = ( node ) => {
		if ( factory.has( LIST_BLOCK ) ) {
			return atomicListBlocks( node, 0 );
		}
		const list = coreList( node );
		return list ? [ list ] : listAsParagraphs( node, 0 );
	};

	const cellAttributes = ( tagName, align ) => {
		const attributes = { tagName };
		if ( align ) {
			attributes.textAlignment = {
				value: align,
				valueTablet: '',
				valueMobile: '',
			};
		}
		return attributes;
	};

	const tableCell = ( source, tagName, align ) => {
		let inner = flowBlocks( source );
		if ( ! inner.length ) {
			// Every cell gets something to click into, even an empty one.
			inner = [ textBlock( 'p', '', true ) ].filter( Boolean );
		}
		return factory.create(
			TABLE_BLOCKS.cell,
			cellAttributes( tagName, align ),
			inner
		);
	};

	const tableRow = ( cells, tagName, align ) => {
		const built = cells
			.map( ( source, index ) =>
				tableCell( source, tagName, align[ index ] )
			)
			.filter( Boolean );
		return built.length
			? factory.create( TABLE_BLOCKS.row, {}, built )
			: null;
	};

	const aBlocksTable = ( node, hasHeader ) => {
		if (
			! Object.values( TABLE_BLOCKS ).every( ( name ) =>
				factory.has( name )
			)
		) {
			return null;
		}
		const sections = [];
		if ( hasHeader ) {
			const row = tableRow( node.header, 'th', node.align );
			if ( row ) {
				sections.push(
					factory.create( TABLE_BLOCKS.header, {}, [ row ] )
				);
			}
		}
		const rows = node.rows
			.map( ( cells ) => tableRow( cells, 'td', node.align ) )
			.filter( Boolean );
		if ( rows.length ) {
			sections.push( factory.create( TABLE_BLOCKS.body, {}, rows ) );
		}
		const kept = sections.filter( Boolean );
		if ( ! kept.length ) {
			return null;
		}
		return factory.create(
			TABLE_BLOCKS.table,
			{ tableCreated: true, isHeader: hasHeader },
			kept
		);
	};

	const coreTable = ( node, hasHeader ) => {
		const cells = ( row, tag ) =>
			row.map( ( source, index ) => {
				const cell = { content: inline( source ), tag };
				if ( node.align[ index ] ) {
					cell.align = node.align[ index ];
				}
				return cell;
			} );
		return factory.create( 'core/table', {
			head: hasHeader ? [ { cells: cells( node.header, 'th' ) } ] : [],
			body: node.rows.map( ( row ) => ( { cells: cells( row, 'td' ) } ) ),
			foot: [],
		} );
	};

	const tableBlocks = ( node ) => {
		// A GFM table always has a header row; one left entirely blank is a
		// table written without one.
		const hasHeader = node.header.some( ( cell ) => cell.trim() );
		if ( ! hasHeader && ! node.rows.length ) {
			return [];
		}
		const table =
			aBlocksTable( node, hasHeader ) || coreTable( node, hasHeader );
		if ( table ) {
			return [ table ];
		}
		return [ ...( hasHeader ? [ node.header ] : [] ), ...node.rows ]
			.map( ( row ) => textBlock( 'p', row.map( inline ).join( ' | ' ) ) )
			.filter( Boolean );
	};

	const quoteBlocks = ( node ) => {
		const inner = convert( node.children );
		if ( ! inner.length ) {
			return [];
		}
		const quote = factory.create( 'core/quote', {}, inner );
		return quote ? [ quote ] : inner;
	};

	function convert( nodes ) {
		const out = [];
		nodes.forEach( ( node ) => {
			switch ( node.type ) {
				case 'heading':
					out.push(
						textBlock( `h${ node.level }`, inline( node.text ) )
					);
					break;
				case 'paragraph':
					out.push( ...flowBlocks( node.text ) );
					break;
				case 'list':
					out.push( ...listBlocks( node ) );
					break;
				case 'table':
					out.push( ...tableBlocks( node ) );
					break;
				case 'code':
					out.push( codeBlock( node ) );
					break;
				case 'blockquote':
					out.push( ...quoteBlocks( node ) );
					break;
				case 'hr':
					out.push( dividerBlock() );
					break;
			}
		} );
		return out.filter( Boolean );
	}

	return convert;
}

/**
 * Convert a parsed tree.
 *
 * @param {Object[]} nodes   Block nodes from `parseMarkdown()`.
 * @param {Object}   refs    Link reference definitions.
 * @param {Object}   factory Block factory; the editor's by default.
 * @return {Object[]} Blocks.
 */
export function astToBlocks( nodes, refs = {}, factory = editorFactory ) {
	return makeConverter( factory, refs )( nodes );
}

/**
 * Convert a Markdown document into blocks.
 *
 * @param {string} markdown Markdown.
 * @param {Object} factory  Block factory; the editor's by default.
 * @return {Object[]} Blocks, in document order.
 */
export default function markdownToBlocks( markdown, factory = editorFactory ) {
	const { blocks, refs } = parseMarkdown( markdown );
	return astToBlocks( blocks, refs, factory );
}
