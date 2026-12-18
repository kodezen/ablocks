/**
 * Keeps aBlocks' attribute housekeeping out of the post's edit history.
 *
 * Every aBlocks block re-syncs `block_id` to its clientId when it mounts, and
 * stamps `blockVersion` when it is missing. The editor hands out a new clientId
 * on every load, so those writes fire even on a post nobody has touched — and as
 * ordinary changes they mark the post as edited: Save lights up, leaving the
 * page warns about unsaved changes, the first Undo reverts them, and an idle tab
 * writes an autosave. Core blocks send writes of this kind through
 * `__unstableMarkNextChangeAsNotPersistent()`; this filter does it once for
 * every aBlocks block instead of in each block's edit.
 *
 * Nothing is lost: the next real edit serialises the current blocks, so the
 * synced ids and stamped versions are saved along with it.
 */
import { useCallback } from '@wordpress/element';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useDispatch, useRegistry } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { addFilter } from '@wordpress/hooks';

/**
 * Whether an attribute update only re-syncs `block_id` to the block's clientId
 * or stamps a `blockVersion` the block does not have yet.
 *
 * @param {Object} next     Attributes passed to setAttributes.
 * @param {Object} current  The block's attributes before the update.
 * @param {string} clientId The block's clientId.
 * @return {boolean} True when every key in the update is housekeeping.
 */
function isHousekeepingUpdate( next, current, clientId ) {
	if ( ! next || typeof next !== 'object' ) {
		return false;
	}

	const keys = Object.keys( next );

	return (
		keys.length > 0 &&
		keys.every( ( key ) => {
			if ( key === 'block_id' ) {
				return (
					next.block_id === clientId && current?.block_id !== clientId
				);
			}
			if ( key === 'blockVersion' ) {
				return !! next.blockVersion && ! current?.blockVersion;
			}
			return false;
		} )
	);
}

const withQuietHousekeeping = createHigherOrderComponent( ( BlockEdit ) => {
	function QuietHousekeeping( props ) {
		const { clientId, setAttributes } = props;
		const registry = useRegistry();
		const { __unstableMarkNextChangeAsNotPersistent } =
			useDispatch( blockEditorStore );

		const quietSetAttributes = useCallback(
			( next ) => {
				const current = registry
					.select( blockEditorStore )
					.getBlockAttributes( clientId );

				if ( isHousekeepingUpdate( next, current, clientId ) ) {
					__unstableMarkNextChangeAsNotPersistent();
				}

				setAttributes( next );
			},
			[
				registry,
				clientId,
				setAttributes,
				__unstableMarkNextChangeAsNotPersistent,
			]
		);

		return <BlockEdit { ...props } setAttributes={ quietSetAttributes } />;
	}

	return ( props ) =>
		props.name?.startsWith( 'ablocks/' ) ? (
			<QuietHousekeeping { ...props } />
		) : (
			<BlockEdit { ...props } />
		);
}, 'withQuietHousekeeping' );

addFilter(
	'editor.BlockEdit',
	'ablocks/block-housekeeping/edit',
	withQuietHousekeeping
);
