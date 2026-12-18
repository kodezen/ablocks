/**
 * Drag-to-reorder for the inspector's repeatable lists.
 *
 * Order is not cosmetic for any of these: CSS applies transforms in sequence
 * (translate-then-rotate is not rotate-then-translate), shadows and filters
 * paint in order, and animations run in the order they are listed. So the lists
 * need reordering, not just add and remove.
 *
 * Built on the browser's own drag events rather than react-beautiful-dnd, which
 * the rest of the plugin uses. RBD drags did not start in this panel and the
 * cause was never pinned down — it positions the dragged node with
 * `position: fixed`, keeps a global state machine keyed by context, and the
 * Effects panel mounts five of those contexts side by side. Native drag has
 * none of that: no clone to be clipped, no cross-context bookkeeping, and it
 * keeps working wherever the row is rendered. The public API is unchanged, so
 * the effect and animation lists did not have to move.
 *
 * `draggable` sits on the ROW but is only armed while the grip is held, so the
 * drag image is the whole row while the grip stays the only handle. Arrow keys
 * on the grip reorder too — a drag-only control is unusable by keyboard.
 */
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';

/**
 * Move an item within a list, returning a new array.
 *
 * @param {Array}  list Items.
 * @param {number} from Source index.
 * @param {number} to   Destination index.
 * @return {Array} Reordered items.
 */
export const moveItem = ( list, from, to ) => {
	const next = [ ...list ];
	const [ item ] = next.splice( from, 1 );
	next.splice( to, 0, item );
	return next;
};

/**
 * A vertical sortable list.
 *
 * `renderItem` receives the drag-handle props so the caller decides what the
 * grip is — the whole row, or a dedicated handle.
 *
 * @param {Object}   root0             Props.
 * @param {string}   root0.id          Unique list id, used for the item keys.
 * @param {Array}    root0.items       Items to render.
 * @param {Function} root0.onReorder   Called with the reordered array.
 * @param {Function} root0.renderItem  `( item, index, handleProps ) => node`.
 * @param {Function} root0.onDragStart Optional; fired when a drag begins.
 * @param {Function} root0.getId       Optional stable id per item; defaults to
 *                                     the index, which is fine for lists whose
 *                                     items carry no identity of their own.
 * @return {JSX.Element} The list.
 */
export default function SortableList( {
	id,
	items = [],
	onReorder,
	renderItem,
	onDragStart,
	getId,
} ) {
	// `armed` is the row the grip has authorised to drag; `from`/`over` track a
	// drag in progress.
	const [ armed, setArmed ] = useState( null );
	const [ from, setFrom ] = useState( null );
	const [ over, setOver ] = useState( null );

	const itemId = ( item, index ) =>
		getId ? `${ id }-${ getId( item, index ) }` : `${ id }-${ index }`;

	const reset = () => {
		setArmed( null );
		setFrom( null );
		setOver( null );
	};

	const commit = ( to ) => {
		if ( from !== null && to !== null && from !== to ) {
			onReorder( moveItem( items, from, to ) );
		}
		reset();
	};

	const moveBy = ( index, delta ) => {
		const to = index + delta;
		if ( to < 0 || to >= items.length ) {
			return;
		}
		onReorder( moveItem( items, index, to ) );
	};

	const handleProps = ( index ) => ( {
		role: 'button',
		tabIndex: 0,
		'aria-label': __( 'Reorder', 'ablocks' ),
		// Arming on pointer-down is what keeps the grip the only handle while
		// the row supplies the drag image.
		onMouseDown: () => setArmed( index ),
		onMouseUp: () => setArmed( null ),
		onKeyDown: ( event ) => {
			if ( event.key === 'ArrowUp' ) {
				event.preventDefault();
				moveBy( index, -1 );
			} else if ( event.key === 'ArrowDown' ) {
				event.preventDefault();
				moveBy( index, 1 );
			}
		},
	} );

	const rowProps = ( index ) => ( {
		draggable: armed === index,
		onDragStart: ( event ) => {
			// The editor listens for drags of its own; this one is ours.
			event.stopPropagation();
			event.dataTransfer.effectAllowed = 'move';
			// Firefox starts no drag at all unless some data is set.
			event.dataTransfer.setData( 'text/plain', String( index ) );
			setFrom( index );
			if ( onDragStart ) {
				onDragStart();
			}
		},
		onDragOver: ( event ) => {
			if ( from === null ) {
				return;
			}
			// Without preventDefault the browser refuses the drop.
			event.preventDefault();
			event.dataTransfer.dropEffect = 'move';
			setOver( index );
		},
		onDrop: ( event ) => {
			event.preventDefault();
			event.stopPropagation();
			commit( index );
		},
		onDragEnd: ( event ) => {
			event.stopPropagation();
			reset();
		},
	} );

	return (
		<div className="ablocks-sortable">
			{ items.map( ( item, index ) => (
				<div
					key={ itemId( item, index ) }
					className={ [
						'ablocks-sortable__item',
						from === index ? 'is-dragging' : '',
						over === index && from !== index ? 'is-over' : '',
					]
						.filter( Boolean )
						.join( ' ' ) }
					{ ...rowProps( index ) }
				>
					{ renderItem( item, index, handleProps( index ) ) }
				</div>
			) ) }
		</div>
	);
}
