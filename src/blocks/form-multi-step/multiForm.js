import { __ } from '@wordpress/i18n';
import { validateFields } from '../form-builder/field-validation';

class ABlockFormMultiStep {
	constructor( element, editor = false ) {
		const multiStepWrapper = element.querySelector(
			'.ablocks-form-multi-step'
		);
		const totalSteps = multiStepWrapper.getAttribute( 'data-step' );
		this.totalSteps = totalSteps;
		this.submitText = multiStepWrapper.dataset.submitText || 'Submit';
		this.editor = editor;
		this.childElements = element.querySelectorAll(
			'.ablocks-form-multi-step-child'
		);
		this.formStepsBtn = element?.querySelectorAll(
			'.ablocks-form-multi-step__step-wrapper'
		);
		const currentActive = 0;
		this.currentActive = currentActive;
		const prevButton = element?.querySelector(
			'.ablocks-form-multi-step__prev-btn'
		);
		this.prevButton = prevButton;
		if ( prevButton ) {
			// Saved without a type, so it would default to "submit".
			prevButton.type = 'button';
		}
		const nextButton = this.resolveNextButton( element );
		this.nextButton = nextButton;
		if ( ! editor ) {
			this.initStepIndicators();
		}
		this.handleCurrentActive( currentActive );

		prevButton?.addEventListener( 'click', () =>
			this.handlePrevClick( currentActive )
		);
		nextButton?.addEventListener( 'click', () =>
			this.handleNextClick( currentActive )
		);
	}

	/**
	 * The single Next/Submit button. Posts saved before the duplicate was
	 * removed from save.js still hold two Next buttons until they are
	 * re-saved: keep the submit-styled one (the one the editor shows) and
	 * drop the others, so only one is ever shown or able to submit.
	 *
	 * @param {HTMLElement} element Multi-step block wrapper.
	 * @return {?HTMLButtonElement} Next button.
	 */
	resolveNextButton( element ) {
		const buttons = Array.from(
			element?.querySelectorAll( '.ablocks-form-multi-step__next-btn' ) ||
				[]
		);
		const nextButton =
			buttons.find( ( button ) =>
				button.classList.contains( 'ablocks-form-builder__submit-button' )
			) ||
			buttons[ 0 ] ||
			null;
		buttons
			.filter( ( button ) => button !== nextButton )
			.forEach( ( button ) => button.remove() );
		return nextButton;
	}

	/**
	 * Make the "1 > 2 > 3" progress indicators work as step buttons (mouse
	 * and keyboard). The saved markup is plain divs, so the button semantics
	 * are added here rather than in save.js, which keeps existing posts valid.
	 */
	initStepIndicators() {
		this.formStepsBtn?.forEach( ( wrapper, index ) => {
			const step = wrapper.querySelector(
				'.ablocks-form-multi-step__step'
			);
			if ( ! step ) {
				return;
			}
			step.setAttribute( 'role', 'button' );
			wrapper
				.querySelector( '.ablocks-form-multi-step__divider' )
				?.setAttribute( 'aria-hidden', 'true' );
			step.addEventListener( 'click', () => this.goToStep( index ) );
			step.addEventListener( 'keydown', ( event ) => {
				if ( event.key === 'Enter' || event.key === ' ' ) {
					event.preventDefault();
					this.goToStep( index );
				}
			} );
		} );
	}

	/**
	 * Validate the fields of one step, flagging invalid ones.
	 *
	 * @param {number} index Zero-based step index.
	 * @return {HTMLElement[]} Invalid fields.
	 */
	validateStep( index ) {
		const child = this.childElements[ index ];
		return child ? validateFields( child ) : [];
	}

	focusFirstInvalid( fields ) {
		if ( this.editor || ! fields.length ) {
			return;
		}
		fields[ 0 ]
			.querySelector( 'input:not([type="hidden"]), textarea, select' )
			?.focus();
	}

	/**
	 * Go to a step from its indicator. Every indicator is clickable: going
	 * back is always allowed, and going forward requires the current step and
	 * every step in between to pass validation, so required fields can't be
	 * skipped. On the first step that fails, stop there and show its errors.
	 *
	 * @param {number} target Zero-based step index.
	 * @return {boolean} Whether the target step was reached.
	 */
	goToStep( target ) {
		if ( target === this.currentActive ) {
			return true;
		}
		if ( target < 0 || target >= this.childElements.length ) {
			return false;
		}
		for ( let index = this.currentActive; index < target; index++ ) {
			const invalid = this.validateStep( index );
			if ( invalid.length ) {
				if ( index !== this.currentActive ) {
					this.currentActive = index;
					this.handleCurrentActive( index );
				}
				this.focusFirstInvalid( invalid );
				return false;
			}
		}
		this.currentActive = target;
		this.handleCurrentActive( target );
		return true;
	}

	handleCurrentActive = function ( currentActive ) {
		if (
			Number( this.totalSteps ) === 1 ||
			this.currentActive + 1 === Number( this.totalSteps )
		) {
			this.nextButton.type = 'button';
			this.nextButton.innerText = __( 'Submit', 'ablocks' );
			this.nextButton.innerText = this.submitText;
		} else {
			this.nextButton.innerText = __( 'Next 🡢', 'ablocks' );
			this.nextButton.type = 'button'; // Ensure it remains a regular button
		}

		if ( currentActive === 0 && this.prevButton ) {
			this.prevButton.style.display = 'none';
		} else if ( currentActive > 0 && this.prevButton ) {
			this.prevButton.style.display = 'block';
		}
		this.formStepsBtn?.forEach( ( wrapper, index ) => {
			wrapper.classList.toggle(
				'ablocks-form-multi-step__step--active',
				index === currentActive
			);
			wrapper.classList.toggle(
				'ablocks-form-multi-step__step--completed',
				index < currentActive
			);
			const step = wrapper.querySelector(
				'.ablocks-form-multi-step__step[role="button"]'
			);
			if ( ! step ) {
				return;
			}
			step.tabIndex = 0;
			if ( index === currentActive ) {
				step.setAttribute( 'aria-current', 'step' );
			} else {
				step.removeAttribute( 'aria-current' );
			}
		} );
		this.childElements?.forEach( ( element ) =>
			element.classList.remove( 'ablocks-form-multi-step-child--active' )
		);
		this.childElements[ currentActive ]?.classList.add(
			'ablocks-form-multi-step-child--active'
		);
	};

	updateSubmitText = function ( submitText ) {
		this.submitText = submitText || 'Submit';
		this.handleCurrentActive( this.currentActive );
	};

	handlePrevClick = function () {
		this.currentActive -= 1;
		this.handleCurrentActive( this.currentActive );
	};
	handleNextClick = function () {
		if ( this.currentActive + 1 >= Number( this.totalSteps ) ) {
			if ( this.editor === false ) {
				this.nextButton.type = 'submit';
			}

			return;
		}

		const invalid = this.validateStep( this.currentActive );
		if ( invalid.length ) {
			// Prevent advancing if the inputs are invalid
			this.focusFirstInvalid( invalid );
			return;
		}
		this.currentActive += 1;
		this.handleCurrentActive( this.currentActive );
	};
}

export default ABlockFormMultiStep;
