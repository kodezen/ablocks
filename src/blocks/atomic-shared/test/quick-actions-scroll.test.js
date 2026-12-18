/* eslint-env jest, browser */
/**
 * Scrolling the canvas must not re-render atomic blocks that show no control.
 *
 * Every atomic block mounts `useQuickActions()`. It used to give each block its
 * own scroll listener and `isScrolling` state, so one wheel gesture re-rendered
 * every atomic block on the page twice; on a real page the main thread stalled
 * mid-scroll and the outlines, handles and "+" buttons were painted where the
 * blocks used to be. Only a hovered block, or a control that is showing, has
 * anything to do when the canvas scrolls.
 */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import AtomicQuickActions, { useQuickActions } from '../quick-actions';

jest.mock( '@wordpress/components', () => ( {
	Popover: ( { children, style } ) => (
		<div className="qa-popover" style={ style }>
			{ children }
		</div>
	),
	Draggable: ( { children } ) => children( {} ),
} ) );
jest.mock( '@wordpress/data', () => ( {
	useSelect: () => ( { rootClientId: 'root', index: 0 } ),
	useDispatch: () => ( {} ),
} ) );
jest.mock( '@wordpress/blocks', () => ( {
	createBlock: jest.fn(),
	getBlockType: () => ( { title: 'Div' } ),
} ) );

global.IS_REACT_ACT_ENVIRONMENT = true;

const renders = {};

function Probe( { id, isSelected = false } ) {
	renders[ id ] = ( renders[ id ] || 0 ) + 1;
	const { blockProps, quickActions } = useQuickActions( {
		clientId: id,
		name: 'ablocks/atomic-div',
		isSelected,
		isContainer: true,
	} );
	return (
		<div data-probe={ id } { ...blockProps }>
			<AtomicQuickActions { ...quickActions } />
		</div>
	);
}

const scroll = () =>
	act( () => {
		document.dispatchEvent( new window.Event( 'scroll' ) );
	} );
// Past SCROLL_SETTLE plus the two animation frames that follow it.
const settle = () =>
	act( () => {
		jest.advanceTimersByTime( 400 );
	} );
const popoverOf = ( id ) =>
	document.querySelector( `[data-probe="${ id }"] .qa-popover` );

describe( 'atomic quick action while the canvas scrolls', () => {
	let container;
	let root;

	const mount = ( children ) => {
		act( () => {
			root.render( children );
		} );
	};

	beforeEach( () => {
		jest.useFakeTimers();
		Object.keys( renders ).forEach( ( key ) => delete renders[ key ] );
		container = document.createElement( 'div' );
		document.body.appendChild( container );
		root = createRoot( container );
	} );

	afterEach( () => {
		act( () => root.unmount() );
		container.remove();
		jest.useRealTimers();
	} );

	it( 'does not re-render blocks that are neither hovered nor selected', () => {
		const ids = Array.from( { length: 40 }, ( _, i ) => `b${ i }` );
		mount(
			<>
				{ ids.map( ( id ) => (
					<Probe key={ id } id={ id } />
				) ) }
			</>
		);
		const before = { ...renders };

		scroll();
		scroll();
		scroll();
		settle();

		expect( renders ).toEqual( before );
	} );

	it( 'hides a selected block’s control while scrolling, then shows it again', () => {
		mount(
			<>
				<Probe id="selected" isSelected />
				<Probe id="idle" />
			</>
		);
		expect( popoverOf( 'selected' ).style.visibility ).toBe( '' );
		const idleRenders = renders.idle;

		scroll();
		expect( popoverOf( 'selected' ).style.visibility ).toBe( 'hidden' );

		scroll();
		act( () => {
			jest.advanceTimersByTime( 100 );
		} );
		// Still moving: the settle timer restarts on every scroll event.
		expect( popoverOf( 'selected' ).style.visibility ).toBe( 'hidden' );

		settle();
		expect( popoverOf( 'selected' ).style.visibility ).toBe( '' );
		expect( renders.idle ).toBe( idleRenders );
	} );

	it( 'drops a hover when the canvas scrolls', () => {
		mount( <Probe id="hovered" /> );
		const el = document.querySelector( '[data-probe="hovered"]' );

		act( () => {
			el.dispatchEvent(
				new window.MouseEvent( 'mouseover', { bubbles: true } )
			);
		} );
		expect( popoverOf( 'hovered' ) ).not.toBeNull();

		scroll();
		expect( popoverOf( 'hovered' ) ).toBeNull();
	} );

	it( 'keeps a control hidden when it appears in the middle of a scroll', () => {
		mount( <Probe id="late" /> );
		scroll();

		// The canvas moved a block under a still pointer.
		const el = document.querySelector( '[data-probe="late"]' );
		act( () => {
			el.dispatchEvent(
				new window.MouseEvent( 'mouseover', { bubbles: true } )
			);
		} );
		expect( popoverOf( 'late' ).style.visibility ).toBe( 'hidden' );
	} );
} );
