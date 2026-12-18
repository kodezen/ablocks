/* eslint-env jest, browser */
/**
 * Multi-step form: clickable step indicators must navigate between steps
 * without letting the visitor skip required fields, and Next/Back must keep
 * working.
 */
import ABlockFormMultiStep from '../multiForm';
import { validateField } from '../../form-builder/field-validation';

const field = ( name, required = true ) => `
	<div class="ablocks-form-builder__field" data-required="${ required }">
		<label class="ablocks-form-builder__label">${ name }</label>
		<input class="ablocks-form-builder__input" name="${ name }" />
	</div>`;

const markup = ( steps ) => `
	<div class="ablocks-block--form-multi-step">
		<form>
			<div class="ablocks-form-multi-step" data-step="${
				steps.length
			}" data-submit-text="Send">
				<div class="ablocks-form-multi-step__progress">
					${ steps
						.map(
							( s, i ) => `
						<div class="ablocks-form-multi-step__step-wrapper">
							<div class="ablocks-form-multi-step__step ">
								<div class="ablocks-form-multi-step__step-number">${ i + 1 }</div>
								<span class="ablocks-form-multi-step__step-title">Step ${ i + 1 }</span>
							</div>
							<div class="ablocks-form-multi-step__divider">&gt;</div>
						</div>`
						)
						.join( '' ) }
				</div>
				<div>
					${ steps
						.map(
							( fields ) =>
								`<div class="ablocks-form-multi-step-child">${ fields }</div>`
						)
						.join( '' ) }
				</div>
			</div>
			<div class="ablocks-form-multi-step__btns">
				<button class="ablocks-form-multi-step__prev-btn">Back</button>
				<button class="ablocks-form-multi-step__next-btn ablocks-form-builder__submit-button">Next</button>
			</div>
		</form>
	</div>`;

const setup = ( steps ) => {
	document.body.innerHTML = markup( steps );
	const element = document.querySelector( '.ablocks-block--form-multi-step' );
	const instance = new ABlockFormMultiStep( element, false );
	const indicators = Array.from(
		element.querySelectorAll( '.ablocks-form-multi-step__step' )
	);
	const wrappers = Array.from(
		element.querySelectorAll( '.ablocks-form-multi-step__step-wrapper' )
	);
	const children = Array.from(
		element.querySelectorAll( '.ablocks-form-multi-step-child' )
	);
	const activeIndex = () =>
		children.findIndex( ( c ) =>
			c.classList.contains( 'ablocks-form-multi-step-child--active' )
		);
	const fill = ( name, value = 'x' ) => {
		element.querySelector( `[name="${ name }"]` ).value = value;
	};
	return { element, instance, indicators, wrappers, activeIndex, fill };
};

const press = ( el, key ) =>
	el.dispatchEvent(
		new KeyboardEvent( 'keydown', { key, bubbles: true, cancelable: true } )
	);

describe( 'multi-step indicators', () => {
	test( 'indicators get button semantics and the first is current', () => {
		const { indicators, wrappers } = setup( [
			field( 'a' ),
			field( 'b' ),
			field( 'c' ),
		] );
		indicators.forEach( ( step ) =>
			expect( step.getAttribute( 'role' ) ).toBe( 'button' )
		);
		expect( indicators[ 0 ].getAttribute( 'aria-current' ) ).toBe( 'step' );
		// No indicator is ever disabled; validation decides on click.
		indicators.forEach( ( step ) => {
			expect( step.tabIndex ).toBe( 0 );
			expect( step.hasAttribute( 'aria-disabled' ) ).toBe( false );
		} );
		expect(
			wrappers[ 0 ]
				.querySelector( '.ablocks-form-multi-step__divider' )
				.getAttribute( 'aria-hidden' )
		).toBe( 'true' );
	} );

	test( 'clicking the next indicator is blocked while required fields are empty', () => {
		const { indicators, activeIndex, element } = setup( [
			field( 'a' ),
			field( 'b' ),
		] );
		indicators[ 1 ].click();
		expect( activeIndex() ).toBe( 0 );
		expect(
			element
				.querySelector( '[name="a"]' )
				.closest( '.ablocks-form-builder__field' )
				.classList.contains( 'error-msg' )
		).toBe( true );
		expect( document.activeElement ).toBe(
			element.querySelector( '[name="a"]' )
		);
	} );

	test( 'clicking the next indicator advances once the step is valid', () => {
		const { indicators, activeIndex, fill, wrappers } = setup( [
			field( 'a' ),
			field( 'b' ),
			field( 'c' ),
		] );
		fill( 'a' );
		indicators[ 1 ].click();
		expect( activeIndex() ).toBe( 1 );
		expect(
			wrappers[ 0 ].classList.contains(
				'ablocks-form-multi-step__step--completed'
			)
		).toBe( true );
		expect(
			wrappers[ 1 ].classList.contains(
				'ablocks-form-multi-step__step--active'
			)
		).toBe( true );
	} );

	test( 'an unvisited later step is clickable when the steps before it are valid', () => {
		// Steps 1 and 2 have nothing required (as in the reported form), so
		// step 4 can be opened straight from step 1.
		const { indicators, activeIndex, wrappers } = setup( [
			field( 'a', false ),
			field( 'b', false ),
			field( 'c', false ),
			field( 'd' ),
		] );
		indicators[ 3 ].click();
		expect( activeIndex() ).toBe( 3 );
		[ 0, 1, 2 ].forEach( ( i ) =>
			expect(
				wrappers[ i ].classList.contains(
					'ablocks-form-multi-step__step--completed'
				)
			).toBe( true )
		);
		expect( indicators[ 3 ].getAttribute( 'aria-current' ) ).toBe( 'step' );
		// Every earlier step stays clickable.
		indicators[ 1 ].click();
		expect( activeIndex() ).toBe( 1 );
	} );

	test( 'jumping ahead stops on the first unvisited step with an empty required field', () => {
		const { indicators, activeIndex, fill, element } = setup( [
			field( 'a' ),
			field( 'b' ),
			field( 'c' ),
		] );
		fill( 'a' );
		indicators[ 2 ].click();
		expect( activeIndex() ).toBe( 1 );
		expect(
			element
				.querySelector( '[name="b"]' )
				.closest( '.ablocks-form-builder__field' )
				.classList.contains( 'error-msg' )
		).toBe( true );
		expect( document.activeElement ).toBe(
			element.querySelector( '[name="b"]' )
		);
	} );

	test( 'keyboard can jump to any later step under the same rules', () => {
		const { indicators, activeIndex, fill } = setup( [
			field( 'a', false ),
			field( 'b' ),
			field( 'c' ),
		] );
		press( indicators[ 2 ], 'Enter' );
		expect( activeIndex() ).toBe( 1 );
		fill( 'b' );
		press( indicators[ 2 ], ' ' );
		expect( activeIndex() ).toBe( 2 );
	} );

	test( 'going back is always allowed and forward re-validates every step in between', () => {
		const { indicators, activeIndex, fill, element } = setup( [
			field( 'a' ),
			field( 'b' ),
			field( 'c' ),
		] );
		fill( 'a' );
		indicators[ 1 ].click();
		fill( 'b' );
		indicators[ 2 ].click();
		expect( activeIndex() ).toBe( 2 );

		indicators[ 0 ].click();
		expect( activeIndex() ).toBe( 0 );

		// Clear step 2, then try to jump from step 1 straight to step 3:
		// step 1 passes, step 2 fails, so we land on step 2 with its error.
		fill( 'b', '' );
		indicators[ 2 ].click();
		expect( activeIndex() ).toBe( 1 );
		expect(
			element
				.querySelector( '[name="b"]' )
				.closest( '.ablocks-form-builder__field' )
				.classList.contains( 'error-msg' )
		).toBe( true );
	} );

	test( 'Enter and Space activate an indicator; other keys do not', () => {
		const { indicators, activeIndex, fill } = setup( [
			field( 'a' ),
			field( 'b' ),
			field( 'c' ),
		] );
		fill( 'a' );
		press( indicators[ 1 ], 'Tab' );
		expect( activeIndex() ).toBe( 0 );
		press( indicators[ 1 ], 'Enter' );
		expect( activeIndex() ).toBe( 1 );
		press( indicators[ 0 ], ' ' );
		expect( activeIndex() ).toBe( 0 );
	} );

	test( 'Next/Back still work and the last step shows the submit text', () => {
		const { element, activeIndex, fill } = setup( [
			field( 'a' ),
			field( 'b' ),
		] );
		const next = element.querySelector(
			'.ablocks-form-multi-step__next-btn'
		);
		const prev = element.querySelector(
			'.ablocks-form-multi-step__prev-btn'
		);
		next.click();
		expect( activeIndex() ).toBe( 0 );
		fill( 'a' );
		next.click();
		expect( activeIndex() ).toBe( 1 );
		expect( next.innerText ).toBe( 'Send' );
		prev.click();
		expect( activeIndex() ).toBe( 0 );
	} );

	test( 'only invalid fields are flagged, not every field after the first error', () => {
		const { element, fill } = setup( [
			field( 'a' ) + field( 'b' ) + field( 'c', false ),
			field( 'd' ),
		] );
		fill( 'b' );
		element.querySelector( '.ablocks-form-multi-step__next-btn' ).click();
		const flagged = Array.from(
			element.querySelectorAll( '.ablocks-form-builder__field.error-msg' )
		).map( ( f ) => f.querySelector( 'input' ).name );
		expect( flagged ).toEqual( [ 'a' ] );
	} );

	test( 'the editor instance does not make indicators interactive', () => {
		document.body.innerHTML = markup( [ field( 'a' ), field( 'b' ) ] );
		const element = document.querySelector(
			'.ablocks-block--form-multi-step'
		);
		// eslint-disable-next-line no-new
		new ABlockFormMultiStep( element, true );
		expect(
			element.querySelector( '.ablocks-form-multi-step__step[role]' )
		).toBeNull();
	} );
} );

describe( 'indicator focus styles', () => {
	// jsdom can't paint focus rings, so guard the stylesheet itself.
	const css = require( 'fs' )
		.readFileSync(
			require( 'path' ).resolve(
				__dirname,
				'../../form-builder/style.css'
			),
			'utf8'
		)
		.replace( /\s+/g, ' ' );

	test( 'mouse focus does not get the theme :focus outline', () => {
		expect( css ).toContain(
			'.ablocks-form-multi-step__step:is([role="button"], button):focus:not(:focus-visible) { outline: none; }'
		);
	} );

	test( 'keyboard focus keeps a visible ring', () => {
		expect( css ).toMatch(
			/\.ablocks-form-multi-step__step:is\(\[role="button"\], button\):focus-visible \{ outline: 2px solid currentColor;/
		);
	} );

	test( 'there is no disabled indicator style left', () => {
		expect( css ).not.toContain(
			'.ablocks-form-multi-step__step[aria-disabled'
		);
	} );
} );

describe( 'validateField', () => {
	const make = ( html ) => {
		document.body.innerHTML = html;
		return document.body.firstElementChild;
	};

	test( 'optional empty field is valid', () => {
		expect( validateField( make( field( 'x', false ) ) ).valid ).toBe(
			true
		);
	} );

	test( 'required single checkbox must be checked', () => {
		const el = make(
			'<div class="ablocks-form-builder__field" data-required="true"><input type="checkbox" value="on"></div>'
		);
		expect( validateField( el ).valid ).toBe( false );
		el.querySelector( 'input' ).checked = true;
		expect( validateField( el ).valid ).toBe( true );
	} );

	test( 'checkbox group reports a minimum-count message', () => {
		const el = make( `
			<div class="ablocks-form-builder__field" data-required="true" data-minimum-value="2" data-maximum-value="3">
				<div class="ablocks-form-builder__radio-option checked"><input type="checkbox" value="a"></div>
				<div class="ablocks-form-builder__radio-option"><input type="checkbox" value="b"></div>
			</div>` );
		expect( validateField( el ) ).toEqual( {
			valid: false,
			message: 'At Least Select 2 Value',
		} );
	} );

	test( 'required select needs a value', () => {
		const el = make(
			'<div class="ablocks-form-builder__field" data-required="true"><select><option value="">-</option><option value="1">1</option></select></div>'
		);
		expect( validateField( el ).valid ).toBe( false );
		el.querySelector( 'select' ).value = '1';
		expect( validateField( el ).valid ).toBe( true );
	} );
} );
