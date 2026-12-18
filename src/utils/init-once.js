/**
 * Run an initializer exactly once per element, guarding against double
 * initialization. Frontend `view.js` scripts init blocks on DOMContentLoaded by
 * scanning the DOM and instantiating a handler per element; if that init ever
 * runs twice (duplicate script include, element matched twice, template rendered
 * more than once) the handler binds its event listeners twice — e.g. a form
 * submitting twice and sending two emails.
 *
 * Marking each element with a data flag makes the init idempotent regardless of
 * why it re-runs.
 *
 * @param {NodeList|Array|Element} elements One element or a NodeList/array.
 * @param {Function}               fn       Called once per not-yet-initialized element.
 * @param {string}                 key      Dataset flag name (camelCase, block-specific).
 */
export default function initOnce( elements, fn, key = 'ablocksInitialized' ) {
	if ( ! elements ) {
		return;
	}
	const list =
		typeof elements.forEach === 'function' ? elements : [ elements ];
	list.forEach( ( el ) => {
		if ( ! el || ! el.dataset || el.dataset[ key ] ) {
			return;
		}
		el.dataset[ key ] = '1';
		fn( el );
	} );
}
