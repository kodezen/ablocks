// The v2 save always wrapped the item in `<a class="ablocks-advance-list-item-link">`.
// When the text contained an inline link, the browser's HTML parser (used by the
// `html` attribute source) split the nested anchor and injected a clone of the
// wrapper at the start of the text on every read, which broke block validation.
const WRAPPER_CLONE = '<a class="ablocks-advance-list-item-link"[^>]*>([\\s\\S]*?)<\\/a>';

// Undo the single clone added by the latest parse so the legacy save matches the stored HTML.
export const stripLeadingWrapperClone = ( value ) => {
	if ( typeof value !== 'string' ) {
		return value;
	}
	return value.replace( new RegExp( '^' + WRAPPER_CLONE ), '$1' );
};

// Remove every injected clone, keeping any content it wrapped.
export const unwrapWrapperClones = ( value ) => {
	if ( typeof value !== 'string' ) {
		return value;
	}
	return value.replace( new RegExp( WRAPPER_CLONE, 'g' ), '$1' );
};
