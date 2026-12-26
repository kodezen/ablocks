import { useEffect, useCallback } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { registerPlugin } from '@wordpress/plugins';
import debounce from 'just-debounce-it';

const BlockIdPlugin = () => {
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const blocks = useSelect(
		( select ) => select( 'core/block-editor' ).getBlocks(),
		[]
	);
	const isSavingPost = useSelect( ( select ) =>
		select( 'core/editor' ).isSavingPost()
	);

	// Recursive function to update block_id only if necessary
	const updateBlockIdRecursively = useCallback(
		( block ) => {
			if ( block.name.startsWith( 'ablocks/' ) ) {
				// Check if block_id already exists and matches the clientId to avoid unnecessary updates
				if (
					! block.attributes.block_id ||
					block.attributes.block_id !== block.clientId
				) {
					updateBlockAttributes( block.clientId, {
						block_id: block.clientId,
					} );
				}
			}

			// Handle innerBlocks recursively
			if ( block.innerBlocks && block.innerBlocks.length > 0 ) {
				block.innerBlocks.forEach( updateBlockIdRecursively );
			}
		},
		[ updateBlockAttributes ]
	);

	// Debounced version of the function to avoid multiple updates in quick succession
	const debouncedUpdate = useCallback(
		debounce( () => {
			blocks.forEach( ( block ) => updateBlockIdRecursively( block ) );
		}, 1000 ), // 1000ms debounce
		[ blocks, updateBlockIdRecursively ]
	);

	useEffect( () => {
		if ( isSavingPost ) {
			debouncedUpdate();
		}
	}, [ isSavingPost, debouncedUpdate ] );

	return null;
};

// Register the plugin
registerPlugin( 'ablocks-block-id-plugin', {
	render: BlockIdPlugin,
} );
