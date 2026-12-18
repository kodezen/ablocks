/**
 * The style-hash deprecation shared by every atomic block.
 *
 * save() stamps `ablocks-s-{hash}` into the markup, and the hash is taken over
 * the compiled rules — media queries included. Those queries come from the
 * site's breakpoint settings, so the same stored styles hash differently on a
 * site with other breakpoints, or on the same site after its breakpoints
 * change. Any block with a responsive value then fails validation and the
 * editor offers "Attempt Block Recovery": copying a design from one site and
 * pasting it into another did exactly that.
 *
 * Nothing else in the markup depends on the site, so a block whose markup
 * differs ONLY in that class is not invalid — it is stale. This entry re-renders
 * the current save() with the class the markup was saved with; when that
 * matches, the block loads as valid and the next save writes the current hash.
 * The front end already serves stale markup the current class
 * (`AtomicStyles::refresh_style_class()`), so the page renders the same in the
 * meantime.
 *
 * Gutenberg only consults a deprecation after the current save() has rejected
 * the markup, so valid content never reaches this.
 */
import { SAVED_STYLE_CLASS_ATTR } from './hash';

/**
 * @param {Object}   metadata The block's block.json.
 * @param {Function} save     The block's current save().
 * @return {Object} A deprecation entry.
 */
export default function styleHashDeprecation( metadata, save ) {
	return {
		// Both are dropped from the block type for a deprecation and fall back
		// to their defaults otherwise — which would add `wp-block-*` classes
		// and the apiVersion 1 prop pass, and never match.
		apiVersion: metadata.apiVersion,
		supports: metadata.supports,
		attributes: {
			...metadata.attributes,
			[ SAVED_STYLE_CLASS_ATTR ]: {
				type: 'string',
				source: 'attribute',
				// Only one element per block carries the hash, and inner blocks
				// are not part of a block's own markup, so the first match is it.
				selector: '[class*="ablocks-s-"]',
				attribute: 'class',
				default: '',
			},
		},
		save,
		migrate: ( { [ SAVED_STYLE_CLASS_ATTR ]: omit, ...attributes } ) =>
			attributes,
	};
}
