export const createCustomItem = ( existingItems = [] ) => {
	// Generate unique label
	const customItems = existingItems.filter(
		( item ) => ! item.is_system && item.label.startsWith( 'Custom' )
	);
	const nextNumber = customItems.length + 1;
	const label = `Custom ${ nextNumber }`;

	return {
		id: `custom_${ Date.now() }`,
		label,
		value: '',
		is_system: false,
	};
};

// Typography

export const createCustomTypographyItem = ( existingItems = [] ) => {
	// Generate unique label
	const customItems = existingItems.filter(
		( item ) => ! item.is_system && item.label.startsWith( 'Custom' )
	);
	const nextNumber = customItems.length + 1;
	const label = `Custom ${ nextNumber }`;

	return {
		id: `custom_${ Date.now() }_${ Math.random()
			.toString( 36 )
			.substr( 2, 9 ) }`,
		label,
		value: {
			fontFamily: '',
			weight: '400',
			transform: '',
			style: '',
			decoration: '',
			fontSize: '',
			fontSizeUnit: 'px',
			lineHeight: '',
			lineHeightUnit: 'px',
			letterSpacing: '',
			letterSpacingUnit: 'px',
			wordSpacing: '',
			wordSpacingUnit: 'px',
			fontSizeTablet: '',
			fontSizeMobile: '',
			fontSizeUnitTablet: 'px',
			fontSizeUnitMobile: 'px',
			lineHeightTablet: '',
			lineHeightMobile: '',
			lineHeightUnitTablet: 'px',
			lineHeightUnitMobile: 'px',
			letterSpacingTablet: '',
			letterSpacingMobile: '',
			letterSpacingUnitTablet: 'px',
			letterSpacingUnitMobile: 'px',
			wordSpacingTablet: '',
			wordSpacingMobile: '',
			wordSpacingUnitTablet: 'px',
			wordSpacingUnitMobile: 'px',
		},
		is_system: false,
	};
};

export const cleanTypographyValue = ( value ) => {
	if ( ! value || typeof value !== 'object' ) {
		return value;
	}

	const cleaned = {};

	// Priority order: camelCase over lowercase
	const propertyMap = {
		fontFamily: [ 'fontFamily', 'fontfamily' ],
		fontSize: [ 'fontSize', 'fontsize' ],
		fontSizeUnit: [ 'fontSizeUnit', 'fontsizeunit' ],
		lineHeight: [ 'lineHeight', 'lineheight' ],
		lineHeightUnit: [ 'lineHeightUnit', 'lineheightunit' ],
		letterSpacing: [ 'letterSpacing', 'letterspacing' ],
		letterSpacingUnit: [ 'letterSpacingUnit', 'letterspacingunit' ],
		wordSpacing: [ 'wordSpacing', 'wordspacing' ],
		wordSpacingUnit: [ 'wordSpacingUnit', 'wordspacingunit' ],
		weight: [ 'weight' ],
	};

	// Copy non-conflicting properties first
	Object.keys( value ).forEach( ( key ) => {
		if ( ! Object.values( propertyMap ).flat().includes( key ) ) {
			cleaned[ key ] = value[ key ];
		}
	} );

	// Handle conflicting properties with priority
	Object.entries( propertyMap ).forEach( ( [ camelKey, variants ] ) => {
		for ( const variant of variants ) {
			if ( value[ variant ] !== undefined && value[ variant ] !== '' ) {
				cleaned[ camelKey ] = value[ variant ];
				break;
			}
		}
	} );

	// Convert numeric properties to numbers
	const numericProps = [
		'fontSize',
		'lineHeight',
		'letterSpacing',
		'wordSpacing',
	];
	numericProps.forEach( ( prop ) => {
		if ( cleaned[ prop ] && ! isNaN( cleaned[ prop ] ) ) {
			cleaned[ prop ] = Number( cleaned[ prop ] );
		}
	} );

	if ( cleaned.weight && ! isNaN( cleaned.weight ) ) {
		cleaned.weight = String( cleaned.weight );
	}

	return cleaned;
};
