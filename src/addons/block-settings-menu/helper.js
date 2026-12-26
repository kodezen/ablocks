import { __ } from '@wordpress/i18n';
import { dispatch, select } from '@wordpress/data';
import blocksAttributesObjects from '@Utils/blocksAttributes';
import {
	ATOMIC_STYLES_KEY,
	buildAtomicPaste,
	isAtomicBlock,
	pickAtomicStyles,
} from './atomic-styles';
import {
	isColorLocked,
	isCustomColorValue,
	isTypographyLocked,
	isTypographyValue,
} from '@Utils/design-lock';

/**
 * Drop the properties the design system lock owns from a pasted style set.
 *
 * Pasting styles is the obvious way around a locked picker, so a locked property
 * is left completely alone here — neither written from the copied block nor
 * cleared on the target. Global references pass through: they stay inside the
 * design system, and pasting one over a stray literal is an improvement.
 *
 * @param {Object} blockStyles      Styles about to be applied.
 * @param {Object} targetAttributes The block being pasted onto.
 * @return {Object} The styles that are allowed through.
 */
const applyDesignLock = ( blockStyles, targetAttributes = {} ) => {
	const typographyLocked = isTypographyLocked();
	const colorLocked = isColorLocked();

	if ( ! typographyLocked && ! colorLocked ) {
		return blockStyles;
	}

	const allowed = { ...blockStyles };

	for ( const key of Object.keys( allowed ) ) {
		const incoming = allowed[ key ];
		const current = targetAttributes[ key ];

		if (
			typographyLocked &&
			( isTypographyValue( incoming ) || isTypographyValue( current ) )
		) {
			delete allowed[ key ];
			continue;
		}

		if (
			colorLocked &&
			( isCustomColorValue( incoming ) || isCustomColorValue( current ) )
		) {
			delete allowed[ key ];
		}
	}

	return allowed;
};

export const stylesCopyHandler = () => {
	const selectedBlockData =
		select( 'core/block-editor' ).getSelectedBlock() || {};

	const { name = '', attributes = {} } = selectedBlockData;
	const regex = /^ablocks\//;
	if ( ! regex.test( name ) ) {
		return;
	}
	const stylesToCopy = JSON.parse(
		localStorage.getItem( 'aBlocksCopyPasteStyles' ) || '{}'
	);

	// The atomic blocks share one style schema, so they share one slot too.
	if ( isAtomicBlock( name ) ) {
		stylesToCopy[ ATOMIC_STYLES_KEY ] = pickAtomicStyles( attributes );
		localStorage.setItem(
			'aBlocksCopyPasteStyles',
			JSON.stringify( stylesToCopy )
		);
		return;
	}

	const blockKey = name.replace( regex, '' );
	stylesToCopy[ blockKey ] = {};
	const selectedBlockAttributesObjects =
		blocksAttributesObjects?.[ blockKey ];
	for ( const key in attributes ) {
		if ( selectedBlockAttributesObjects?.[ key ]?.copyStyle ) {
			stylesToCopy[ blockKey ][ key ] = attributes[ key ];
		}
	}

	const stringifiedStylesToCopy = JSON.stringify( stylesToCopy );

	localStorage.setItem( 'aBlocksCopyPasteStyles', stringifiedStylesToCopy );
};

export const stylesPasteHandler = () => {
	const selectedBlockData =
		select( 'core/block-editor' ).getSelectedBlock() || {};

	const { name = '' } = selectedBlockData;
	const regex = /^ablocks\//;
	if ( ! regex.test( name ) ) {
		return;
	}
	const storedStyles = JSON.parse(
		localStorage.getItem( 'aBlocksCopyPasteStyles' ) || '{}'
	);

	// Atomic styles paste onto any atomic block, and only onto atomic blocks:
	// the classic blocks keep their looks in unrelated attributes, so there is
	// nothing meaningful to carry across in either direction.
	if ( isAtomicBlock( name ) ) {
		const atomicStyles = storedStyles[ ATOMIC_STYLES_KEY ];
		if ( ! atomicStyles ) {
			dispatch( 'core/notices' )?.createWarningNotice?.(
				__(
					'Copy styles from an atomic block first. Styles from other blocks cannot be pasted here.',
					'ablocks'
				),
				{ type: 'snackbar' }
			);
			return false;
		}
		const { clientId, attributes } = selectedBlockData;
		dispatch( 'core/block-editor' ).updateBlockAttributes(
			clientId,
			applyDesignLock( buildAtomicPaste( atomicStyles ), attributes )
		);
		return;
	}

	const blockKey = name.replace( regex, '' );
	const blockStyles = storedStyles[ blockKey ];

	if ( ! blockStyles ) {
		return false;
	}

	const { clientId, attributes } = selectedBlockData;
	const selectedBlockAttributesObjects =
		blocksAttributesObjects?.[ blockKey ];

	for ( const key in attributes ) {
		if (
			selectedBlockAttributesObjects?.[ key ]?.copyStyle &&
			! blockStyles?.[ key ]
		) {
			blockStyles[ key ] = undefined;
		}
	}

	dispatch( 'core/block-editor' ).updateBlockAttributes(
		clientId,
		applyDesignLock( blockStyles, attributes )
	);
};
