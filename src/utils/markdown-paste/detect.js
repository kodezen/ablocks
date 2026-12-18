/**
 * Is this paste Markdown?
 *
 * Getting this wrong in the "yes" direction is the expensive mistake: a line
 * of ordinary text turned into blocks, or a web page's carefully structured
 * HTML thrown away in favour of its plain-text shadow. So the bar is evidence
 * of Markdown *block* structure — a `#` heading, a pipe table, a fenced code
 * block, a run of list items — and inline-only syntax (`**bold**`) is only
 * enough when there is no HTML to prefer and the paste is more than a single
 * paragraph (one paragraph is left to RichText, which pastes inline).
 *
 * Which clipboard flavour to read: browsers never write Markdown syntax into
 * the `text/plain` of a rendered page, so when `text/plain` carries Markdown
 * block structure the source was a Markdown editor (VS Code, Notion, Obsidian,
 * Typora, an AI chat's copy button) and the Markdown is the author's real
 * document — even when there is HTML alongside. The exception is HTML that
 * shows the Markdown *literally* inside `<pre>`: that is a code sample on a
 * web page, and core's handling of it as code is the right answer.
 *
 * Everything here is pure string work so it can run on every paste for free
 * and be tested without an editor.
 */

import {
	toLines,
	matchHeading,
	matchFence,
	matchListItem,
	isTableStart,
	HR,
} from './parse';

/** Pastes longer than this are left to core, untouched. */
export const MAX_MARKDOWN_LENGTH = 1000000;

const SERIALIZED_BLOCK = /<!--\s*wp:/;
const GOOGLE_DOCS = 'docs-internal-guid-';
const RICH_HTML =
	/<(?:h[1-6]|ul|ol|li|table|blockquote|pre|img|strong|b|em|i|a|code|hr|s|del|strike)\b/i;
const QUOTE = /^ {0,3}>/;
const IMAGE_LINE = /^!\[[^\]]*\]\(\s*\S+[^)]*\)$/;

const INLINE_PATTERNS = [
	/\*\*[^*\s](?:[^*]*[^*\s])?\*\*/, // **bold**
	/(?:^|[^\w])__[^_\s](?:[^_]*[^_\s])?__(?![\w])/, // __bold__
	/~~[^~\s](?:[^~]*[^~\s])?~~/, // ~~strike~~
	/\[[^\]\n]+\]\(\s*(?:https?:\/\/|mailto:|\/|#|\.\.?\/)[^)\s]*(?:\s+"[^"]*")?\s*\)/, // [text](url)
	/`[^`\n]+`/, // `code`
	/(?:^|[\s(])\*[^*\s](?:[^*\n]*[^*\s])?\*(?=[\s).,!?:;]|$)/, // *italic*
];

/**
 * Count the Markdown signals in a piece of text.
 *
 * @param {string} text Text.
 * @return {{strong: number, block: number, inline: number, paragraphs: number}} Signal counts.
 */
export function scoreMarkdown( text ) {
	const lines = toLines( text );
	const score = { strong: 0, block: 0, inline: 0, paragraphs: 0 };
	let fence = null;
	let inParagraph = false;

	for ( let i = 0; i < lines.length; i++ ) {
		const line = lines[ i ];

		if ( fence ) {
			const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec( line );
			if (
				close &&
				close[ 1 ][ 0 ] === fence[ 0 ] &&
				close[ 1 ].length >= fence.length
			) {
				// Only a fence that closes is evidence; ``` mid-sentence is not.
				score.strong++;
				fence = null;
			}
			continue;
		}

		if ( ! line.trim() ) {
			inParagraph = false;
			continue;
		}
		if ( ! inParagraph ) {
			score.paragraphs++;
			inParagraph = true;
		}

		const open = matchFence( line );
		if ( open ) {
			fence = open.fence;
			continue;
		}

		const heading = matchHeading( line );
		if ( heading && heading.text ) {
			score.strong++;
			continue;
		}
		if ( isTableStart( lines, i ) ) {
			score.strong++;
			i++;
			continue;
		}
		if ( IMAGE_LINE.test( line.trim() ) ) {
			score.strong++;
			continue;
		}
		if ( HR.test( line ) ) {
			score.block++;
			continue;
		}
		const item = matchListItem( line );
		if ( ( item && item.content.trim() ) || QUOTE.test( line ) ) {
			score.block++;
		}
		if ( INLINE_PATTERNS.some( ( pattern ) => pattern.test( line ) ) ) {
			score.inline++;
		}
	}

	return score;
}

/**
 * @param {string}  text     Plain text.
 * @param {boolean} richHTML Whether structured HTML came with it.
 * @return {boolean} Whether the text should be converted as Markdown.
 */
export function looksLikeMarkdown( text, richHTML = false ) {
	if ( typeof text !== 'string' || ! text.trim() ) {
		return false;
	}
	const { strong, block, inline, paragraphs } = scoreMarkdown( text );

	if ( strong > 0 || block >= 2 ) {
		return true;
	}
	if ( richHTML ) {
		// The HTML already carries any inline formatting; prefer it.
		return false;
	}
	if ( block === 1 && inline > 0 ) {
		return true;
	}
	return inline > 0 && paragraphs > 1;
}

/**
 * The visible text of some HTML, roughly — enough to look for Markdown syntax
 * in it without building a DOM.
 *
 * @param {string} html HTML.
 * @return {string} Text.
 */
function textOfHTML( html ) {
	return html
		.replace( /<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, '\n' )
		.replace( /<[^>]*>/g, '' )
		.replace( /&lt;/g, '<' )
		.replace( /&gt;/g, '>' )
		.replace( /&quot;/g, '"' )
		.replace( /&#39;/g, "'" )
		.replace( /&nbsp;/g, ' ' )
		.replace( /&amp;/g, '&' );
}

const collapse = ( text ) => text.replace( /\s+/g, ' ' ).trim();

/**
 * Decide whether a paste is ours.
 *
 * @param {Object}  clipboard                Clipboard contents.
 * @param {string}  clipboard.html           `text/html`.
 * @param {string}  clipboard.plainText      `text/plain`.
 * @param {boolean} clipboard.isRichTextCopy The editor's own copy marker.
 * @param {number}  clipboard.fileCount      Files on the clipboard.
 * @return {boolean} Whether to convert `plainText` as Markdown.
 */
export function shouldConvertPaste( {
	html = '',
	plainText = '',
	isRichTextCopy = false,
	fileCount = 0,
} = {} ) {
	if ( typeof plainText !== 'string' || ! plainText.trim() ) {
		return false;
	}
	// Text copied from inside the editor round-trips through core already.
	if ( isRichTextCopy ) {
		return false;
	}
	if ( plainText.length > MAX_MARKDOWN_LENGTH ) {
		return false;
	}
	// Whole copied blocks: core restores them exactly.
	if ( SERIALIZED_BLOCK.test( html ) || SERIALIZED_BLOCK.test( plainText ) ) {
		return false;
	}
	// Google Docs has its own converter (utils/google-docs-paste).
	if ( html && html.includes( GOOGLE_DOCS ) ) {
		return false;
	}
	// A screenshot or file with a caption: core's media handling owns it.
	if ( fileCount > 0 && ! html ) {
		return false;
	}

	const richHTML = !! html && RICH_HTML.test( html );

	// Markdown shown as a code sample on a web page: the HTML displays the very
	// characters of the plain text — syntax and all — inside `<pre>`. (A
	// Markdown editor's HTML is the *rendered* document instead, so its text
	// differs from the Markdown and this does not fire.)
	if (
		richHTML &&
		/<pre[\s>]/i.test( html ) &&
		collapse( textOfHTML( html ) ).includes( collapse( plainText ) )
	) {
		return false;
	}

	return looksLikeMarkdown( plainText, richHTML );
}
