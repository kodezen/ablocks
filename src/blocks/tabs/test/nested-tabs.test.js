/* eslint-env jest, browser */
/**
 * A Tabs block nested in a tab of another Tabs block: each block must only
 * see and drive its own tabs.
 */
import ABlocksTabs from '../tabs';
import { ownTabs, OWN_ONLY } from '../own-selector';

const tabs = ( id, titles, body = [] ) => `
	<div class="ablocks-block-tabs" id="${ id }" data-initial-open="1" data-tab-menu-position="top">
		<ul class="ablocks-block-tabs__tab-panel">
			${ titles
				.map(
					( title, i ) =>
						`<li class="ablocks-block-tabs__tab ablocks-block-tabs__tab-menu" data-tab="${ i }">${ title }</li>`
				)
				.join( '' ) }
		</ul>
		<div class="ablocks-block-tabs__body">
			${ titles
				.map(
					( title, i ) =>
						`<div class="ablocks-block--tabs-child" data-tab-id="${ i }">${ body[ i ] || title + ' content' }</div>`
				)
				.join( '' ) }
		</div>
	</div>`;

const mount = () => {
	document.body.innerHTML = tabs( 'outer', [ 'Main A', 'Main B', 'Main C' ], [
		tabs( 'inner', [ 'Child 1', 'Child 2', 'Child 3' ] ),
	] );
	const outerEl = document.getElementById( 'outer' );
	const innerEl = document.getElementById( 'inner' );
	const outer = new ABlocksTabs( outerEl, false );
	const inner = new ABlocksTabs( innerEl, false );
	const active = ( el ) =>
		Array.from( el.querySelectorAll( ':scope > .ablocks-block-tabs__tab-panel > .ablocks-block-tabs__tab' ) ).map(
			( tab ) => tab.classList.contains( 'ablocks-block-tabs__tab--active' )
		);
	return { outerEl, innerEl, outer, inner, active };
};

beforeAll( () => {
	window.scrollBy = jest.fn();
	window.matchMedia = () => ( { matches: true } );
} );

describe( 'nested Tabs blocks', () => {
	test( 'each block only collects its own titles and panels', () => {
		const { outer, inner } = mount();
		expect( outer.elements.tabTitles ).toHaveLength( 3 );
		expect( outer.elements.tabContents ).toHaveLength( 3 );
		expect( inner.elements.tabTitles ).toHaveLength( 3 );
		expect( inner.elements.tabContents ).toHaveLength( 3 );
		expect(
			outer.elements.tabTitles.some( ( el ) => /Child/.test( el.textContent ) )
		).toBe( false );
	} );

	test( 'clicking an inner tab does not change the outer tab', () => {
		const { outerEl, innerEl, active } = mount();
		const before = active( outerEl );
		innerEl
			.querySelector( '.ablocks-block-tabs__tab[data-tab="1"]' )
			.click();
		expect( active( innerEl ) ).toEqual( [ false, true, false ] );
		expect( active( outerEl ) ).toEqual( before );
	} );

	test( 'clicking an outer tab does not change the inner one', () => {
		const { outerEl, innerEl, active } = mount();
		innerEl.querySelector( '[data-tab="2"]' ).click();
		const inner = active( innerEl );
		outerEl.querySelector( ':scope > .ablocks-block-tabs__tab-panel > [data-tab="1"]' ).click();
		expect( active( outerEl ) ).toEqual( [ false, true, false ] );
		expect( active( innerEl ) ).toEqual( inner );
	} );
} );

describe( 'ownTabs()', () => {
	test( 'keeps a selector to the block, outside any nested block body', () => {
		expect( ownTabs( '{{WRAPPER}} .ablocks-block-tabs__tab' ) ).toBe(
			`{{WRAPPER}} .ablocks-block-tabs__tab${ OWN_ONLY }`
		);
	} );

	test( 'handles lists and trims each part', () => {
		expect( ownTabs( '{{WRAPPER}} .a , {{WRAPPER}} .b:hover' ) ).toBe(
			`{{WRAPPER}} .a${ OWN_ONLY },{{WRAPPER}} .b:hover${ OWN_ONLY }`
		);
	} );

	test( 'adds no specificity', () => {
		expect( OWN_ONLY.startsWith( ':where(' ) ).toBe( true );
	} );
} );
