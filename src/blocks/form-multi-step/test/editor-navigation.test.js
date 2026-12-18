/* eslint-env jest, browser */
/**
 * Multi-Step Form in the block editor: the step indicators switch the canvas
 * to that step with no validation, keep editor-only state out of the saved
 * attributes, and follow the block selection.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { clampStep, getStepIndexForSelection } from '../editor-context';

// Fake block-editor store the mocked useSelect reads from.
const store = {
	order: [ 'step-a', 'step-b', 'step-c' ],
	selected: null,
	parents: {},
};
const editorSelectors = {
	getSelectedBlockClientId: () => store.selected,
	getBlockOrder: () => store.order,
	getBlockCount: () => store.order.length,
	getBlockParents: ( id ) => store.parents[ id ] || [],
	getBlockIndex: ( id ) => store.order.indexOf( id ),
};

jest.mock( '@wordpress/data', () => ( {
	useSelect: ( mapSelect ) => mapSelect( () => editorSelectors ),
} ) );

// Inner blocks: render each step block as a real child component so the
// editor context flows into it, as Gutenberg does.
jest.mock(
	'@wordpress/block-editor',
	() => {
		const ReactLib = require( 'react' );
		return {
			BlockControls: () => null,
			InnerBlocks: { ButtonBlockAppender: () => null },
			useInnerBlocksProps: ( props, options ) => {
				if ( options && options.template ) {
					const ChildRender =
						require( '../../form-multi-step-child/render' ).default;
					return {
						...props,
						children: store.order.map( ( id ) =>
							ReactLib.createElement( ChildRender, {
								key: id,
								clientId: id,
								attributes: { block_id: id, alignment: '' },
								setAttributes: () => {},
							} )
						),
					};
				}
				return { ...props, 'data-step-id': 'inner' };
			},
		};
	},
	{ virtual: true }
);

jest.mock(
	'@Components/block-container/childRender',
	() =>
		( { children } ) =>
			require( 'react' ).createElement( 'div', null, children ),
	{ virtual: true }
);
jest.mock( '@Toolbar/alignment', () => () => null, { virtual: true } );
jest.mock( '@wordpress/icons', () => ( {} ) );

const Render = require( '../render' ).default;

let container;
let root;
const setAttributes = jest.fn();

const attributes = {
	block_id: 'multi',
	alignment: '',
	steps: [
		{ id: 1, value: 'One' },
		{ id: 2, value: 'Two' },
		{ id: 3, value: 'Three' },
	],
	submitButtonText: 'Send it',
	submitButtonSize: 'default',
};

const render = () =>
	act( () => {
		root.render(
			React.createElement( Render, {
				attributes,
				setAttributes,
				clientId: 'multi',
			} )
		);
	} );

const indicators = () =>
	Array.from(
		container.querySelectorAll( '.ablocks-form-multi-step__step' )
	);
const wrappers = () =>
	Array.from(
		container.querySelectorAll( '.ablocks-form-multi-step__step-wrapper' )
	);
const shownStep = () =>
	Array.from(
		container.querySelectorAll( '.ablocks-form-multi-step-child' )
	).findIndex( ( el ) =>
		el.classList.contains( 'ablocks-form-multi-step-child--active' )
	);
const nextButton = () =>
	container.querySelector( '.ablocks-form-multi-step__next-btn' );
const backButton = () =>
	container.querySelector( '.ablocks-form-multi-step__prev-btn' );
const click = ( el ) => act( () => el.click() );

beforeAll( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
} );

beforeEach( () => {
	store.order = [ 'step-a', 'step-b', 'step-c' ];
	store.selected = null;
	store.parents = {};
	setAttributes.mockClear();
	container = document.createElement( 'div' );
	document.body.appendChild( container );
	root = createRoot( container );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
} );

describe( 'editor step indicators', () => {
	test( 'start on step 1 with the first indicator current', () => {
		expect( shownStep() ).toBe( 0 );
		expect( indicators()[ 0 ].getAttribute( 'aria-current' ) ).toBe(
			'step'
		);
		expect( backButton().style.display ).toBe( 'none' );
	} );

	test( 'clicking any indicator switches step without validation', () => {
		// Nothing is filled in and nothing is required-checked: jump to 3.
		click( indicators()[ 2 ] );
		expect( shownStep() ).toBe( 2 );
		expect( wrappers().map( ( w ) => w.className ) ).toEqual( [
			'ablocks-form-multi-step__step-wrapper ablocks-form-multi-step__step--completed',
			'ablocks-form-multi-step__step-wrapper ablocks-form-multi-step__step--completed',
			'ablocks-form-multi-step__step-wrapper ablocks-form-multi-step__step--active',
		] );
		expect( nextButton().textContent ).toBe( 'Send it' );

		click( indicators()[ 0 ] );
		expect( shownStep() ).toBe( 0 );
		expect( wrappers()[ 1 ].className ).toBe(
			'ablocks-form-multi-step__step-wrapper'
		);
	} );

	test( 'indicators are native buttons, so Tab/Enter/Space work inside Gutenberg', () => {
		// Gutenberg only lets Tab move between form elements inside a block;
		// a div role="button" would tab out of the block.
		indicators().forEach( ( el ) => {
			expect( el.tagName ).toBe( 'BUTTON' );
			expect( el.getAttribute( 'type' ) ).toBe( 'button' );
			expect( el.hasAttribute( 'role' ) ).toBe( false );
			expect( el.querySelector( 'div' ) ).toBeNull();
		} );
	} );

	test( 'Next and Back move freely and never touch attributes', () => {
		click( nextButton() );
		expect( shownStep() ).toBe( 1 );
		click( nextButton() );
		expect( shownStep() ).toBe( 2 );
		// Last step: Next shows the submit text and stays put.
		click( nextButton() );
		expect( shownStep() ).toBe( 2 );
		click( backButton() );
		expect( shownStep() ).toBe( 1 );
		click( indicators()[ 2 ] );
		expect( setAttributes ).not.toHaveBeenCalled();
	} );

	test( 'selecting a block inside another step shows that step', () => {
		store.selected = 'field-in-c';
		store.parents[ 'field-in-c' ] = [ 'form', 'multi', 'step-c' ];
		render();
		expect( shownStep() ).toBe( 2 );
		// Selecting the multi-step block itself keeps the current step.
		store.selected = 'multi';
		render();
		expect( shownStep() ).toBe( 2 );
	} );

	test( 'removing the shown step falls back to the last remaining one', () => {
		click( indicators()[ 2 ] );
		store.order = [ 'step-a', 'step-b' ];
		attributes.steps = attributes.steps.slice( 0, 2 );
		render();
		expect( shownStep() ).toBe( 1 );
		attributes.steps = [
			{ id: 1, value: 'One' },
			{ id: 2, value: 'Two' },
			{ id: 3, value: 'Three' },
		];
	} );
} );

describe( 'editor-context helpers', () => {
	test( 'getStepIndexForSelection', () => {
		const order = [ 'a', 'b' ];
		expect( getStepIndexForSelection( order, null ) ).toBe( -1 );
		expect( getStepIndexForSelection( order, 'b' ) ).toBe( 1 );
		expect( getStepIndexForSelection( order, 'x', [ 'p', 'a' ] ) ).toBe(
			0
		);
		expect( getStepIndexForSelection( order, 'x', [ 'p' ] ) ).toBe( -1 );
	} );

	test( 'clampStep', () => {
		expect( clampStep( 5, 3 ) ).toBe( 2 );
		expect( clampStep( -1, 3 ) ).toBe( 0 );
		expect( clampStep( 1, 0 ) ).toBe( 0 );
	} );
} );
