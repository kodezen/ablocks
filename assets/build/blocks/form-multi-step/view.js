/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/form-builder/field-validation.js"
/*!*****************************************************!*\
  !*** ./src/blocks/form-builder/field-validation.js ***!
  \*****************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   validateField: () => (/* binding */ validateField),
/* harmony export */   validateFields: () => (/* binding */ validateFields)
/* harmony export */ });
/**
 * Validation for a single `.ablocks-form-builder__field`, shared by the form
 * submit handler (form-builder.js) and the multi-step navigation
 * (form-multi-step/multiForm.js) so both apply exactly the same rules.
 *
 * @param {HTMLElement} field Field wrapper element.
 * @return {{valid: boolean, message: string}} `message` is set only for
 *                                              checkbox-group count errors.
 */
function validateField(field) {
  const isRequired = field.getAttribute('data-required') === 'true';
  const input = field.querySelector('input, textarea');
  const select = field.querySelector('select');
  const checkbox = field.querySelector('input[type="checkbox"]');
  const radio = field.querySelector('input[type="radio"]');
  const checkboxGroup = field.querySelectorAll('.ablocks-form-builder__radio-option');
  const radioButtonChecked = field.querySelector('input[type="radio"]:checked');
  let valid = true;
  let message = '';
  if (checkboxGroup.length >= 1) {
    const minimumValue = parseInt(field.getAttribute('data-minimum-value'));
    const maximumValue = parseInt(field.getAttribute('data-maximum-value'));
    const checkedCount = Array.from(checkboxGroup).filter(option => option.classList.contains('checked')).length;
    if (minimumValue > checkedCount && isRequired) {
      valid = false;
      message = `At Least Select ${minimumValue} Value`;
    } else if (maximumValue < checkedCount && isRequired) {
      valid = false;
      message = `Never Select More Than ${maximumValue} Value`;
    } else if (isRequired && checkedCount < 1) {
      valid = false;
      message = `Checkbox Field Are Required`;
    }
  }
  if (isRequired) {
    if (checkbox && checkboxGroup.length === 0 && !checkbox.checked) {
      // Only a single checkbox; groups are counted above.
      valid = false;
    } else if (radio && !radioButtonChecked) {
      valid = false;
    } else if (input && input.value.trim() === '') {
      valid = false;
    } else if (select && select.value === '') {
      valid = false;
    }
  }
  return {
    valid,
    message
  };
}

/**
 * Validate every field inside `container`, flagging each invalid one with the
 * `error-msg` class (and clearing it from valid ones).
 *
 * @param {HTMLElement} container Element holding the fields.
 * @param {Function}    [onError] Called with each checkbox-group message.
 * @return {HTMLElement[]} The invalid fields, in document order.
 */
function validateFields(container, onError) {
  const invalid = [];
  container.querySelectorAll('.ablocks-form-builder__field').forEach(field => {
    const {
      valid,
      message
    } = validateField(field);
    if (message && onError) {
      onError(message);
    }
    field.classList.toggle('error-msg', !valid);
    if (!valid) {
      invalid.push(field);
    }
  });
  return invalid;
}

/***/ },

/***/ "./src/blocks/form-multi-step/multiForm.js"
/*!*************************************************!*\
  !*** ./src/blocks/form-multi-step/multiForm.js ***!
  \*************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _form_builder_field_validation__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../form-builder/field-validation */ "./src/blocks/form-builder/field-validation.js");


class ABlockFormMultiStep {
  constructor(element, editor = false) {
    const multiStepWrapper = element.querySelector('.ablocks-form-multi-step');
    const totalSteps = multiStepWrapper.getAttribute('data-step');
    this.totalSteps = totalSteps;
    this.submitText = multiStepWrapper.dataset.submitText || 'Submit';
    this.editor = editor;
    this.childElements = element.querySelectorAll('.ablocks-form-multi-step-child');
    this.formStepsBtn = element?.querySelectorAll('.ablocks-form-multi-step__step-wrapper');
    const currentActive = 0;
    this.currentActive = currentActive;
    const prevButton = element?.querySelector('.ablocks-form-multi-step__prev-btn');
    this.prevButton = prevButton;
    if (prevButton) {
      // Saved without a type, so it would default to "submit".
      prevButton.type = 'button';
    }
    const nextButton = this.resolveNextButton(element);
    this.nextButton = nextButton;
    if (!editor) {
      this.initStepIndicators();
    }
    this.handleCurrentActive(currentActive);
    prevButton?.addEventListener('click', () => this.handlePrevClick(currentActive));
    nextButton?.addEventListener('click', () => this.handleNextClick(currentActive));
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
  resolveNextButton(element) {
    const buttons = Array.from(element?.querySelectorAll('.ablocks-form-multi-step__next-btn') || []);
    const nextButton = buttons.find(button => button.classList.contains('ablocks-form-builder__submit-button')) || buttons[0] || null;
    buttons.filter(button => button !== nextButton).forEach(button => button.remove());
    return nextButton;
  }

  /**
   * Make the "1 > 2 > 3" progress indicators work as step buttons (mouse
   * and keyboard). The saved markup is plain divs, so the button semantics
   * are added here rather than in save.js, which keeps existing posts valid.
   */
  initStepIndicators() {
    this.formStepsBtn?.forEach((wrapper, index) => {
      const step = wrapper.querySelector('.ablocks-form-multi-step__step');
      if (!step) {
        return;
      }
      step.setAttribute('role', 'button');
      wrapper.querySelector('.ablocks-form-multi-step__divider')?.setAttribute('aria-hidden', 'true');
      step.addEventListener('click', () => this.goToStep(index));
      step.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.goToStep(index);
        }
      });
    });
  }

  /**
   * Validate the fields of one step, flagging invalid ones.
   *
   * @param {number} index Zero-based step index.
   * @return {HTMLElement[]} Invalid fields.
   */
  validateStep(index) {
    const child = this.childElements[index];
    return child ? (0,_form_builder_field_validation__WEBPACK_IMPORTED_MODULE_1__.validateFields)(child) : [];
  }
  focusFirstInvalid(fields) {
    if (this.editor || !fields.length) {
      return;
    }
    fields[0].querySelector('input:not([type="hidden"]), textarea, select')?.focus();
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
  goToStep(target) {
    if (target === this.currentActive) {
      return true;
    }
    if (target < 0 || target >= this.childElements.length) {
      return false;
    }
    for (let index = this.currentActive; index < target; index++) {
      const invalid = this.validateStep(index);
      if (invalid.length) {
        if (index !== this.currentActive) {
          this.currentActive = index;
          this.handleCurrentActive(index);
        }
        this.focusFirstInvalid(invalid);
        return false;
      }
    }
    this.currentActive = target;
    this.handleCurrentActive(target);
    return true;
  }
  handleCurrentActive = function (currentActive) {
    if (Number(this.totalSteps) === 1 || this.currentActive + 1 === Number(this.totalSteps)) {
      this.nextButton.type = 'button';
      this.nextButton.innerText = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Submit', 'ablocks');
      this.nextButton.innerText = this.submitText;
    } else {
      this.nextButton.innerText = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Next 🡢', 'ablocks');
      this.nextButton.type = 'button'; // Ensure it remains a regular button
    }
    if (currentActive === 0 && this.prevButton) {
      this.prevButton.style.display = 'none';
    } else if (currentActive > 0 && this.prevButton) {
      this.prevButton.style.display = 'block';
    }
    this.formStepsBtn?.forEach((wrapper, index) => {
      wrapper.classList.toggle('ablocks-form-multi-step__step--active', index === currentActive);
      wrapper.classList.toggle('ablocks-form-multi-step__step--completed', index < currentActive);
      const step = wrapper.querySelector('.ablocks-form-multi-step__step[role="button"]');
      if (!step) {
        return;
      }
      step.tabIndex = 0;
      if (index === currentActive) {
        step.setAttribute('aria-current', 'step');
      } else {
        step.removeAttribute('aria-current');
      }
    });
    this.childElements?.forEach(element => element.classList.remove('ablocks-form-multi-step-child--active'));
    this.childElements[currentActive]?.classList.add('ablocks-form-multi-step-child--active');
  };
  updateSubmitText = function (submitText) {
    this.submitText = submitText || 'Submit';
    this.handleCurrentActive(this.currentActive);
  };
  handlePrevClick = function () {
    this.currentActive -= 1;
    this.handleCurrentActive(this.currentActive);
  };
  handleNextClick = function () {
    if (this.currentActive + 1 >= Number(this.totalSteps)) {
      if (this.editor === false) {
        this.nextButton.type = 'submit';
      }
      return;
    }
    const invalid = this.validateStep(this.currentActive);
    if (invalid.length) {
      // Prevent advancing if the inputs are invalid
      this.focusFirstInvalid(invalid);
      return;
    }
    this.currentActive += 1;
    this.handleCurrentActive(this.currentActive);
  };
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ABlockFormMultiStep);

/***/ },

/***/ "./src/utils/init-once.js"
/*!********************************!*\
  !*** ./src/utils/init-once.js ***!
  \********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ initOnce)
/* harmony export */ });
/**
 * Run an initializer exactly once per element, guarding against double
 * initialization. Frontend `view.js` scripts init blocks on DOMContentLoaded by
 * scanning the DOM and instantiating a handler per element; if that init ever
 * runs twice (duplicate script include, element matched twice, template rendered
 * more than once) the handler binds its event listeners twice — e.g. a form
 * submitting twice and sending two emails.
 *
 * Marking each element with a data flag makes the init idempotent regardless of
 * why it re-runs.
 *
 * @param {NodeList|Array|Element} elements One element or a NodeList/array.
 * @param {Function}               fn       Called once per not-yet-initialized element.
 * @param {string}                 key      Dataset flag name (camelCase, block-specific).
 */
function initOnce(elements, fn, key = 'ablocksInitialized') {
  if (!elements) {
    return;
  }
  const list = typeof elements.forEach === 'function' ? elements : [elements];
  list.forEach(el => {
    if (!el || !el.dataset || el.dataset[key]) {
      return;
    }
    el.dataset[key] = '1';
    fn(el);
  });
}

/***/ },

/***/ "@wordpress/i18n"
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["i18n"];

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!********************************************!*\
  !*** ./src/blocks/form-multi-step/view.js ***!
  \********************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _multiForm__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./multiForm */ "./src/blocks/form-multi-step/multiForm.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");


function initializeMultiStep() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_1__["default"])(document.querySelectorAll('.ablocks-block--form-multi-step'), element => {
    new _multiForm__WEBPACK_IMPORTED_MODULE_0__["default"](element, false);
  }, 'ablocksMultiStepInit');
}

// Initialize when the DOM is fully loaded (guarded against double init).
document.addEventListener('DOMContentLoaded', () => {
  initializeMultiStep();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map