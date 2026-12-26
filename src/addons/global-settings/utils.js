import { __ } from '@wordpress/i18n';

export const normalizeValue = ( value ) => {
	if ( typeof value === 'string' && ! isNaN( value ) && value !== '' ) {
		return Number( value );
	}
	return value;
};

export const deepEqual = ( obj1, obj2 ) => {
	obj1 = normalizeValue( obj1 );
	obj2 = normalizeValue( obj2 );

	if ( obj1 === obj2 ) {
		return true;
	}
	if ( ! obj1 || ! obj2 ) {
		return false;
	}
	if ( typeof obj1 !== typeof obj2 ) {
		return false;
	}

	if ( Array.isArray( obj1 ) && Array.isArray( obj2 ) ) {
		if ( obj1.length !== obj2.length ) {
			return false;
		}
		for ( let i = 0; i < obj1.length; i++ ) {
			if ( ! deepEqual( obj1[ i ], obj2[ i ] ) ) {
				return false;
			}
		}
		return true;
	}

	if ( typeof obj1 === 'object' ) {
		const keys1 = Object.keys( obj1 );
		const keys2 = Object.keys( obj2 );
		if ( keys1.length !== keys2.length ) {
			return false;
		}

		for ( const key of keys1 ) {
			if ( ! keys2.includes( key ) ) {
				return false;
			}
			if ( ! deepEqual( obj1[ key ], obj2[ key ] ) ) {
				return false;
			}
		}
		return true;
	}

	return obj1 === obj2;
};

export const useHeaderSaveButton = (
	hasChanges,
	isSubmitting,
	handleSubmit
) => {
	const insertSaveButton = () => {
		const header = document.querySelector(
			'.interface-complementary-area-header__title'
		);
		if ( ! header ) {
			return;
		}

		let saveBtn = header.querySelector( '.header-save-btn' );
		if ( ! saveBtn ) {
			saveBtn = document.createElement( 'button' );
			saveBtn.className = 'header-save-btn save-button-header';
			saveBtn.style.cssText = '';
			saveBtn.onclick = handleSubmit;
			header.appendChild( saveBtn );
		}

		saveBtn.className = `header-save-btn save-button-header ${
			hasChanges ? 'enabled' : 'disabled'
		}`;
		saveBtn.textContent = isSubmitting
			? __( 'Saving…', 'ablocks' )
			: __( 'Save Changes', 'ablocks' );
		saveBtn.disabled = ! hasChanges || isSubmitting;
	};

	return insertSaveButton;
};
