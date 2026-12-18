/**
 * The on-canvas quick action every classic aBlocks block gets from
 * `@Components/block-container/quickEdit` — the outline the block wears while
 * it is hovered or selected, plus the add / grab / delete bar in its corner.
 *
 * Atomic blocks cannot render it the way classic blocks do. A classic block
 * puts the control inside its own wrapper `<div>`; an atomic block renders
 * exactly ONE element — a leaf IS the `<img>` / `<svg>` / RichText (an `<img>`
 * cannot even have children), and a container's only child list is the user's
 * own inner blocks, so an injected node would land inside their flex/grid.
 *
 * So the control rides an `overlay`-placed Popover anchored to the block — the
 * same mechanism Gutenberg's own block popovers use — which lands a box of
 * exactly the block's size on top of it from outside its DOM. The markup and
 * the stylesheet are the classic ones, unchanged: same wrap, same modifiers,
 * same buttons, so the two controls are one control (see the "Atomic blocks"
 * section of `assets/scss/editor/quick-action-and-editor-control.scss`).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Draggable, Popover } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock, getBlockType } from '@wordpress/blocks';
import classNames from 'classnames';

const STORE = 'core/block-editor';

// The control is portalled out of the block, so moving the pointer from the
// block onto a button fires the block's `mouseout` BEFORE the button's
// `mouseover`. Hiding on the spot unmounts the control in that gap and the
// click never lands, so the hide waits for the pointer to arrive.
const HIDE_DELAY = 150;

// How long the canvas has to stay still before a scroll counts as over.
const SCROLL_SETTLE = 150;

/**
 * One scroll tracker per canvas document, shared by every atomic block on it.
 *
 * Each atomic block used to add its own capture `scroll` listener and keep its
 * own `isScrolling` state, so a single wheel gesture flipped that state — and
 * re-rendered the whole block, inspector tree and preview CSS included — on
 * EVERY atomic block on the page, twice (once when the scroll started, once
 * when it settled). On a real page that is hundreds of blocks: the main thread
 * stalled mid-scroll, the canvas stuttered, and every outline, handle and "+"
 * button (Gutenberg's own block toolbar with them) was painted where the block
 * used to be until the work finished. Only a hovered block or a control that
 * is actually showing has anything to do when the canvas scrolls, so only
 * those subscribe; everything else is left alone.
 */
const scrollTrackers = new WeakMap();

function getScrollTracker( doc ) {
	let tracker = scrollTrackers.get( doc );
	if ( tracker ) {
		return tracker;
	}

	tracker = {
		scrolling: false,
		timer: null,
		frame: null,
		users: 0,
		listeners: new Set(),
	};
	const notify = () =>
		tracker.listeners.forEach( ( listener ) =>
			listener( tracker.scrolling )
		);
	const cancelPending = () => {
		clearTimeout( tracker.timer );
		window.cancelAnimationFrame( tracker.frame );
	};

	tracker.onScroll = () => {
		tracker.scrolling = true;
		cancelPending();
		tracker.timer = setTimeout( () => {
			// Wait for Popover to reposition before making it visible again.
			tracker.frame = window.requestAnimationFrame( () => {
				tracker.frame = window.requestAnimationFrame( () => {
					tracker.scrolling = false;
					notify();
				} );
			} );
		}, SCROLL_SETTLE );
		notify();
	};
	tracker.reset = () => {
		cancelPending();
		tracker.scrolling = false;
	};

	scrollTrackers.set( doc, tracker );
	return tracker;
}

/**
 * Keeps the document's single scroll listener attached while anyone needs it.
 *
 * Every atomic block retains it for as long as it is mounted — one listener
 * for the page that only updates a flag, so a control that mounts in the
 * middle of a scroll already knows the canvas is moving.
 *
 * @param {Document} doc Canvas document.
 * @return {Function} Release callback.
 */
function retainScrollTracker( doc ) {
	const tracker = getScrollTracker( doc );
	if ( 0 === tracker.users++ ) {
		doc.addEventListener( 'scroll', tracker.onScroll, true );
	}
	return () => {
		if ( 0 === --tracker.users ) {
			doc.removeEventListener( 'scroll', tracker.onScroll, true );
			tracker.reset();
		}
	};
}

/**
 * Calls `listener( isScrolling )` on every scroll of `doc` and once more when
 * the scroll settles.
 *
 * @param {Document} doc      Canvas document.
 * @param {Function} listener Receives true while scrolling, false once settled.
 * @return {Function} Unsubscribe callback.
 */
function subscribeToScroll( doc, listener ) {
	const release = retainScrollTracker( doc );
	const tracker = getScrollTracker( doc );
	tracker.listeners.add( listener );
	return () => {
		tracker.listeners.delete( listener );
		release();
	};
}

/**
 * Whether the canvas document is scrolling right now.
 *
 * @param {Document} doc Canvas document.
 * @return {boolean} True from the first scroll event until it settles.
 */
function useDocumentScrolling( doc ) {
	const [ scrolling, setScrolling ] = useState(
		() => getScrollTracker( doc ).scrolling
	);

	useEffect( () => {
		// It may have started or settled between render and this effect.
		setScrolling( getScrollTracker( doc ).scrolling );
		return subscribeToScroll( doc, setScrolling );
	}, [ doc ] );

	return scrolling;
}

/**
 * WordPress marks an open modal by putting `modal-open` on `<body>` — the media
 * library does it from `wp.media.view.Modal`, and every `@wordpress/components`
 * `Modal` does it through its default `bodyOpenClassName`. It is the one signal
 * both share.
 */
const MODAL_BODY_CLASS = 'modal-open';

function isModalShowing() {
	return document.body.classList.contains( MODAL_BODY_CLASS );
}

/**
 * Whether a modal is covering the editor.
 *
 * The control is a Popover, so it renders through a portal in the admin
 * document rather than inside the canvas, and the popover layer sits above the
 * media modal. Selecting an atomic image and opening the media library
 * therefore painted the block's outline and its add/grab/delete bar on top of
 * the modal, over the upload area.
 *
 * Hiding on `isSelected` alone would not do: opening the media library from a
 * block leaves that block selected the whole time the modal is up.
 *
 * Belongs to the control rather than to `AtomicQuickActions`, which every
 * atomic block mounts — one observer while a control is showing, not one per
 * block on the page.
 *
 * @return {boolean} True while a modal is open.
 */
function useModalShowing() {
	const [ showing, setShowing ] = useState( isModalShowing );

	useEffect( () => {
		const sync = () => setShowing( isModalShowing() );

		// The class can already be there — a modal can open in the same tick
		// that mounts this.
		sync();

		const observer = new window.MutationObserver( sync );
		observer.observe( document.body, {
			attributes: true,
			attributeFilter: [ 'class' ],
		} );

		return () => observer.disconnect();
	}, [] );

	return showing;
}

/**
 * Wires a block up to its quick action.
 *
 * The returned `blockProps` are meant to be spread into the block's own
 * `useBlockProps()` call: `ref` gives the popover its anchor element, and the
 * hover handlers drive visibility — the same hover-or-selected rule the
 * classic control gets from CSS. `mouseover`/`mouseout` are used rather than
 * `mouseenter`/`mouseleave` because they bubble, which lets an inner atomic
 * block stop the event and keep every atomic ancestor under the pointer from
 * showing a control of its own at the same time.
 *
 * @param {Object}  root0             Options.
 * @param {string}  root0.clientId    Block client id.
 * @param {string}  root0.name        Block name, e.g. `ablocks/atomic-div`.
 * @param {boolean} root0.isSelected  Whether the block is selected.
 * @param {boolean} root0.isContainer Container block (div/flex/grid) or leaf.
 * @return {{blockProps: Object, quickActions: Object}} Props for
 * `useBlockProps()` and for `<AtomicQuickActions />`.
 */
export function useQuickActions( {
	clientId,
	name,
	isSelected,
	isContainer = false,
} ) {
const [ anchor, setAnchor ] = useState( null );
const [ isHovered, setIsHovered ] = useState( false );
const hideTimer = useRef();

const hover = useMemo(
	() => ( {
		show: () => {
			clearTimeout( hideTimer.current );
			setIsHovered( true );
		},

		hide: () => {
			clearTimeout( hideTimer.current );

			hideTimer.current = setTimeout(
				() => setIsHovered( false ),
				HIDE_DELAY
			);
		},

		hideImmediately: () => {
			clearTimeout( hideTimer.current );
			setIsHovered( false );
		},
	} ),
	[]
);

useEffect( () => () => clearTimeout( hideTimer.current ), [] );

// The page's one scroll listener (see getScrollTracker) — no state here, so a
// scroll does not re-render this block.
useEffect( () => {
	const doc = anchor?.ownerDocument;
	if ( ! doc ) {
		return;
	}
	return retainScrollTracker( doc );
}, [ anchor ] );

// A hover does not survive a scroll: the block moves out from under the
// pointer. Only a hovered block listens for it.
useEffect( () => {
	const doc = anchor?.ownerDocument;
	if ( ! doc || ! isHovered ) {
		return;
	}
	return subscribeToScroll( doc, ( scrolling ) => {
		if ( scrolling ) {
			hover.hideImmediately();
		}
	} );
}, [ anchor, isHovered, hover ] );

// blockProps
const blockProps = useMemo(
	() => ( {
		ref: setAnchor,
		onMouseOver: () => hover.show(),
		onMouseOut: () => hover.hide(),
	} ),
	[ hover ]
);

	// Deliberately NOT stopPropagation. `mouseover`/`mouseout` bubble, and
	// swallowing them here meant a container whose area is fully covered by its
	// own children never learned it was hovered — so its control, the one
	// carrying "Select block", never appeared. With the sidebar (and list view)
	// closed that control is the only way in, which is what made a Div or Flex
	// wrapping other blocks so hard to select. Letting the events bubble shows
	// each ancestor container its own control; they do not collide, because the
	// stylesheet already anchors a container's buttons to its top-LEFT corner
	// and a leaf block's to its top-right.

	return {
		blockProps,
		quickActions: {
			clientId,
			name,
			anchor,
			isContainer,
			isVisible: !! anchor && ( isHovered || !! isSelected ),
			onShow: hover.show,
			onHide: hover.hide,
		},
	};
}

/**
 * The quick action control itself.
 *
 * Everything — the store subscription included — stays unmounted until the
 * block is hovered or selected, so a page holding hundreds of atomic blocks
 * pays for one control, not for all of them.
 *
 * @param {Object} props From `useQuickActions()`.
 * @return {JSX.Element|null} The control, or nothing when it is not showing.
 */
export default function AtomicQuickActions( props ) {
	if ( ! props.isVisible || ! props.anchor ) {
		return null;
	}
	return <QuickActionsControl { ...props } />;
}

function QuickActionsControl( {
	clientId,
	name,
	anchor,
	isContainer,
	onShow,
	onHide,
} ) {
	const modalShowing = useModalShowing();
	// Only a control that is showing tracks the scroll, and hides while the
	// canvas moves — Popover repositions after the fact.
	const isScrolling = useDocumentScrolling( anchor.ownerDocument );
	const [ clipPath, setClipPath ] = useState();

	// The popover is portalled into the ADMIN document, so nothing clips it to
	// the canvas the way the block itself is clipped. Once the block scrolls
	// partly out of the canvas, its outline and button bar kept being drawn over
	// the editor header (and the notices / breadcrumbs around the canvas). Work
	// out the visible canvas area in admin coordinates and clip the popover to
	// it.
	//
	// That is all a classic block's control gets, too: it is a child of the
	// block inside the canvas, so its bar stays on the block's top edge and
	// scrolls out of the canvas with it. The bar is deliberately NOT moved
	// according to the scroll position — doing so made it jump to the other
	// side of the block's edge mid-scroll, which no classic block does.
	useEffect( () => {
		if ( ! anchor ) {
			return;
		}
		const doc = anchor.ownerDocument;
		const view = doc.defaultView;
		const iframe = view?.frameElement;

		const check = () => {
			const anchorRect = anchor.getBoundingClientRect();
			let visible = {
				top: 0,
				left: 0,
				right: window.innerWidth,
				bottom: window.innerHeight,
			};
			let offsetTop = 0;
			let offsetLeft = 0;

			if ( iframe ) {
				// The iframe box is the canvas.
				const frameRect = iframe.getBoundingClientRect();
				visible = {
					top: frameRect.top,
					left: frameRect.left,
					right: frameRect.right,
					bottom: frameRect.bottom,
				};
				offsetTop = frameRect.top;
				offsetLeft = frameRect.left;
			} else {
				// No iframe: the canvas starts under the editor header.
				const header =
					document.querySelector( '.edit-post-header' ) ||
					document.querySelector( '.editor-header' ) ||
					document.querySelector( '#wpadminbar' );
				visible.top = header
					? header.getBoundingClientRect().bottom
					: 60;
			}

			const top = anchorRect.top + offsetTop;
			const bottom = anchorRect.bottom + offsetTop;
			const left = anchorRect.left + offsetLeft;
			const right = anchorRect.right + offsetLeft;

			// Negative insets grow the clip region past the popover box, which
			// the button bar (bottom: 100%) needs. 50px is comfortably more
			// than the bar and the outline ever stick out.
			const inset = ( value ) => Math.round( Math.max( value, -50 ) );
			const next = `inset( ${ inset( visible.top - top ) }px ${ inset(
				right - visible.right
			) }px ${ inset( bottom - visible.bottom ) }px ${ inset(
				visible.left - left
			) }px )`;
			setClipPath( ( prev ) => ( prev === next ? prev : next ) );
		};

		check();
		doc.addEventListener( 'scroll', check, true );
		view.addEventListener( 'resize', check );
		window.addEventListener( 'resize', check );
		return () => {
			doc.removeEventListener( 'scroll', check, true );
			view.removeEventListener( 'resize', check );
			window.removeEventListener( 'resize', check );
		};
	}, [ anchor ] );

	const { rootClientId, index } = useSelect(
		( select ) => ( {
			rootClientId: select( STORE ).getBlockRootClientId( clientId ),
			index: select( STORE ).getBlockIndex( clientId ),
		} ),
		[ clientId ]
	);
	const {
		insertBlock,
		removeBlock,
		selectBlock,
		startDraggingBlocks,
		stopDraggingBlocks,
	} = useDispatch( STORE );
	const isRootBlock = ! rootClientId;

	// The classic control shows the grab icon on a root or container block and
	// the edit icon on anything else, and hides the add/delete buttons on a
	// nested block — all of that is the stylesheet's and this flag's job.
	const grabs = isRootBlock || isContainer;
	const middleName = grabs ? 'drag' : 'edit-two';

	// The buttons are portalled into the ADMIN document and drawn over the
	// block, while the page being edited scrolls inside the canvas iframe. A
	// wheel over them went to a document with nothing to scroll, so on a block
	// small enough for the cluster to cover most of it — an Atomic SVG icon is
	// 24–56px, the cluster 30px — the canvas stopped scrolling under the
	// pointer. Hand the delta to whatever actually scrolls the block.
	const forwardWheel = ( event ) => {
		const doc = anchor?.ownerDocument;
		// Ctrl + wheel is pinch-zoom on a trackpad, not a scroll.
		if ( ! doc || event.ctrlKey ) {
			return;
		}
		const view = doc.defaultView;
		let unit = 1;
		if ( event.deltaMode === 1 ) {
			unit = 16;
		} else if ( event.deltaMode === 2 ) {
			unit = view.innerHeight;
		}
		let scroller = anchor.parentElement;
		while ( scroller && scroller !== doc.body ) {
			const { overflowY } = view.getComputedStyle( scroller );
			if (
				/auto|scroll|overlay/.test( overflowY ) &&
				scroller.scrollHeight > scroller.clientHeight
			) {
				break;
			}
			scroller = scroller.parentElement;
		}
		if ( ! scroller || scroller === doc.body ) {
			scroller = doc.scrollingElement;
		}
		scroller?.scrollBy( {
			left: event.deltaX * unit,
			top: event.deltaY * unit,
		} );
	};

	if ( modalShowing ) {
		return null;
	}

	// The grab icon really drags. Classic blocks draw the same icon with no
	// handler behind it at all (see components/block-container/quickEdit.js),
	// which is what made it read as broken rather than decorative. Gutenberg's
	// own BlockDraggable is not exported from `wp.blockEditor`, but everything
	// it does is public: `Draggable` puts the payload on the dataTransfer under
	// the `wp-blocks` type that block drop zones parse, and the two store
	// actions are what put the editor into its dragging state so those drop
	// zones light up. A plain click still selects, for anyone who reaches for
	// the handle expecting the old behaviour.
	const middleButton = (
		<button
			type="button"
			className={ `ablocks-editor-block-control-button ablocks-editor-block-control-button--${ middleName }` }
			aria-label={
				grabs
					? __( 'Drag block', 'ablocks' )
					: __( 'Select block', 'ablocks' )
			}
			onClick={ () => selectBlock( clientId ) }
		>
			<span
				className={ `ablocks-icon ablocks-icon--${ middleName }` }
			></span>
		</button>
	);

	return (
		<Popover
			anchor={ anchor }
			placement="overlay"
			variant="unstyled"
			className="ablocks-atomic-qa"
			animate={ false }
			focusOnMount={ false }
			flip={ false }
			resize={ false }
			style={ {
				clipPath,
				...( isScrolling && { visibility: 'hidden' } ),
			} }
		>
			<div className="ablocks-atomic-qa__host">
				<div
					className={ classNames(
						'ablocks-editor-block-control-wrap',
						{
							'ablocks-editor-block-control-wrap--root-block':
								isRootBlock,
							'ablocks-editor-block-control-wrap--container-block':
								isContainer,
						}
					) }
				>
					<div
						className="ablocks-editor-block-control-wrap__buttons"
						onMouseOver={ onShow }
						onMouseOut={ onHide }
						onFocus={ onShow }
						onBlur={ onHide }
						onWheel={ forwardWheel }
					>
						<button
							type="button"
							className="ablocks-editor-block-control-button ablocks-editor-block-control-button--add"
							aria-label={ __( 'Add block above', 'ablocks' ) }
							onClick={ () =>
								insertBlock(
									createBlock( name ),
									index,
									rootClientId,
									true
								)
							}
						>
							<span className="ablocks-icon ablocks-icon--add"></span>
						</button>
						{ grabs ? (
							<Draggable
								appendToOwnerDocument
								__experimentalTransferDataType="wp-blocks"
								// Without a drag component, Draggable falls
								// through to `getElementById( elementId )` and
								// calls getBoundingClientRect() on the result.
								// There is no id to give it that would help:
								// the block lives in the canvas iframe while
								// this button lives in the admin document the
								// popover portals into, so the lookup runs in
								// the wrong document and returns null. The
								// TypeError that follows is thrown inside the
								// dragstart handler, and Chromium responds by
								// abandoning the drag — silently, which is
								// exactly how this first shipped: the button
								// carried draggable="true" and did nothing.
								// Supplying a preview takes the other branch,
								// the same one Gutenberg's own block toolbar
								// uses for its handle.
								__experimentalDragComponent={
									<div className="ablocks-atomic-qa__drag-chip">
										<span className="ablocks-icon ablocks-icon--drag" />
										{ getBlockType( name )?.title || '' }
									</div>
								}
								transferData={ {
									type: 'block',
									srcClientIds: [ clientId ],
									srcRootClientId: rootClientId,
								} }
								onDragStart={ () =>
									startDraggingBlocks( [ clientId ] )
								}
								onDragEnd={ () => stopDraggingBlocks() }
							>
								{ ( { onDraggableStart, onDraggableEnd } ) =>
									React.cloneElement( middleButton, {
										draggable: true,
										onDragStart: onDraggableStart,
										onDragEnd: onDraggableEnd,
									} )
								}
							</Draggable>
						) : (
							middleButton
						) }
						<button
							type="button"
							className="ablocks-editor-block-control-button ablocks-editor-block-control-button--delete"
							aria-label={ __( 'Delete block', 'ablocks' ) }
							onClick={ () => removeBlock( clientId ) }
						>
							<span className="ablocks-icon ablocks-icon--delete-two"></span>
						</button>
					</div>
				</div>
			</div>
		</Popover>
	);
}
