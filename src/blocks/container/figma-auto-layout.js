/**
 * Map a parsed Figma frame (see `parseAutoLayout` in @Utils/figma-paster) onto
 * Container attributes.
 *
 * Only the active device's keys are written and every other key of an object
 * attribute is kept, so pasting on Tablet never touches the Desktop or Mobile
 * values. Only the selected container is patched, never its inner blocks.
 */

const UNITS = {
	containerWidth: [ 'px', '%', 'em', 'rem', 'vw' ],
	containerContentWidth: [ 'px', '%', 'em', 'rem', 'vw' ],
	minimumHeight: [ 'px', 'em', 'rem', 'vh' ],
	gap: [ 'px', '%', 'em', 'rem', 'vw' ],
};

// The grid layout's Justify control has no space-* options.
const GRID_JUSTIFY = {
	'flex-start': 'start',
	center: 'center',
	'flex-end': 'end',
};

// The attribute this container's Width / Content Width control edits; a
// full-width root container has none.
const getWidthAttributeName = ( { isRootContainer, containerWidthType } ) => {
	if ( ! isRootContainer || containerWidthType === 'custom' ) {
		return 'containerWidth';
	}
	return ( containerWidthType || 'boxed' ) === 'boxed'
		? 'containerContentWidth'
		: null;
};

/**
 * Build the setAttributes() patch for a parsed Figma frame.
 *
 * @param {Object} parsed     `{ layout, size, padding }` from parseAutoLayout.
 * @param {Object} attributes Current container attributes.
 * @param {string} device     Device suffix ('' | 'Tablet' | 'Mobile' | ...).
 * @return {Object} Attributes patch; empty when there is nothing to apply.
 */
export const getAutoLayoutAttributes = (
	parsed,
	attributes = {},
	device = ''
) => {
	const patch = {};
	const { layout, size, padding } = parsed || {};

	const set = ( name, values ) => {
		patch[ name ] = {
			...( patch[ name ] || attributes[ name ] ),
			...values,
		};
	};
	const setValue = ( name, value ) =>
		value && set( name, { [ 'value' + device ]: value } );
	const setLength = ( name, key, length ) =>
		length &&
		UNITS[ name ]?.includes( length.unit ) &&
		set( name, {
			[ key + device ]: length.value,
			[ key + 'Unit' + device ]: length.unit,
		} );

	if ( layout ) {
		const isGrid = attributes.layout === 'grid';
		setValue( 'dir', ! isGrid && layout[ 'flex-direction' ] );
		setValue(
			'justification',
			isGrid
				? GRID_JUSTIFY[ layout[ 'justify-content' ] ]
				: layout[ 'justify-content' ]
		);
		setValue( 'alignment', layout[ 'align-items' ] );
		setValue( 'wrapping', layout[ 'flex-wrap' ] );
		setLength( 'gap', 'rowGap', layout.rowGap );
		setLength( 'gap', 'columnGap', layout.columnGap );
	}

	if ( size ) {
		setLength( getWidthAttributeName( attributes ), 'value', size.width );
		setLength( 'minimumHeight', 'value', size.minHeight );
	}

	if ( padding ) {
		const { unit, common, top, right, bottom, left } = padding;
		const sides =
			common !== undefined ? { common } : { top, right, bottom, left };
		const values = {
			[ 'isLinked' + device ]: common !== undefined,
			[ 'unit' + device ]: unit,
		};
		Object.keys( sides ).forEach( ( key ) => {
			values[ key + device ] = sides[ key ] ?? '';
		} );
		set( '_padding', values );
	}

	return patch;
};
