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

/***/ "./src/blocks/form-builder/form-builder.js"
/*!*************************************************!*\
  !*** ./src/blocks/form-builder/form-builder.js ***!
  \*************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _Utils_fetch_api__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @Utils/fetch-api */ "./src/utils/fetch-api.js");
/* harmony import */ var _field_validation__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./field-validation */ "./src/blocks/form-builder/field-validation.js");


class FormBuilder {
  constructor(element) {
    this.form = element?.querySelector('form.ablocks-form-builder');
    this.formParent = this.form?.parentNode;
    this.submitButtonDiv = element?.querySelector('.ablocks-form-builder__submit-button');
    this.submitButton = this.form.querySelector('button[type="submit"]');
    this.submitButtonContent = this.submitButton?.innerHTML;
    this.isSubmitting = false;
    this.init();
  }
  init() {
    this.feedbackContainer = this.formParent.querySelector('.ablocks-block--form-builder__feedback-message');
    this.feedbackContainer.style.display = 'none';
    this.form.addEventListener('submit', this.handleSubmit.bind(this));
  }
  async handleSubmit(event) {
    event.preventDefault();
    this.submitButton = this.form.querySelector('button[type="submit"]');
    this.submitButtonContent = this.submitButton?.innerHTML;
    if (!this.submitButton) {
      return;
    }
    // 🚫 Prevent multiple submissions
    if (this.isSubmitting) {
      return;
    }
    this.isSubmitting = true;
    this.submitButton.disabled = true;
    const hasError = this.validateFields();
    if (!hasError) {
      try {
        this.setLoadingState(true);
        const formData = new FormData(this.form);
        this.collectCheckedOptionsText(formData);
        const formType = formData.get('action').replace('ablocks/form_builder_', '').replace('_handler', '');
        formData.delete('security');
        formData.delete('action');
        const cleanedFormData = new FormData();
        const fieldCounts = {};
        for (const [key, value] of formData.entries()) {
          if (key.endsWith('[]')) {
            const baseName = key.slice(0, -2);
            const index = fieldCounts[baseName] || 0;
            cleanedFormData.append(`${baseName}[${index}]`, value);
            fieldCounts[baseName] = index + 1;
          } else if (!cleanedFormData.has(key)) {
            cleanedFormData.append(key, value);
          }
        }
        const response = await _Utils_fetch_api__WEBPACK_IMPORTED_MODULE_0__["default"].post(window.ABlocksGlobal?.namespace + `form-builder/${formType}`, cleanedFormData);
        this.handleResponse(response);
      } catch (error) {
        if (error.response) {
          this.handleResponse(error.response);
        } else {
          this.showFeedbackMessage('An error occurred. Please try again.', 'error');
        }
      } finally {
        this.setLoadingState(false);
        this.isSubmitting = false;
        this.submitButton.disabled = false;
      }
    } else {
      // validation failed → unlock
      this.isSubmitting = false;
      this.submitButton.disabled = false;
    }
  }
  collectFieldLabels(formData) {
    const fields = this.form.querySelectorAll('.ablocks-form-builder__field');
    fields.forEach(field => {
      const inputs = field.querySelectorAll('input, textarea, select');
      const label = field.querySelector('.ablocks-form-builder__label');
      inputs.forEach(input => {
        if (input && input.name) {
          let labelText = '';
          const inputType = input.tagName.toLowerCase();
          if (label && label.textContent.trim()) {
            labelText = label.textContent.trim();
          } else if (input.placeholder) {
            labelText = input.placeholder;
          } else {
            labelText = input.name;
          }
          formData.append(`${input.name}_label`, labelText);
          formData.append(`${input.name}_inputType`, inputType);
        }
      });
    });
  }
  validateFields() {
    const invalidFields = (0,_field_validation__WEBPACK_IMPORTED_MODULE_1__.validateFields)(this.form, message => this.showFeedbackMessage(message, 'error'));
    return invalidFields.length > 0;
  }

  // Collect text of checked options for checkboxes and radio buttons
  collectCheckedOptionsText(data) {
    const fields = this.form.querySelectorAll('.ablocks-form-builder__field');
    fields.forEach(field => {
      const checkboxGroup = field.querySelectorAll('.ablocks-form-builder__radio-option');
      const radioGroup = field.querySelectorAll('input[type="radio"]');

      // Collect text for checked checkbox options
      if (checkboxGroup.length > 0) {
        const checkedOptionsText = [];
        checkboxGroup.forEach(option => {
          if (option.classList.contains('checked')) {
            checkedOptionsText.push(option.innerText.trim());
          }
        });
        if (checkedOptionsText.length > 0) {
          const checkboxName = field.querySelector('input[type="checkbox"]')?.name;
          if (checkboxName) {
            data[checkboxName] = checkedOptionsText.join(', ');
          }
        }
      }

      // Collect text for checked radio options
      if (radioGroup.length > 0) {
        const selectedRadio = Array.from(radioGroup).find(radio => radio.checked);
        if (selectedRadio) {
          const radioName = selectedRadio.name;
          const radioText = selectedRadio.parentElement.innerText.trim(); // Assuming text is in the parent element
          data[radioName] = radioText;
        }
      }
    });
  }
  setLoadingState(isLoading) {
    if (!this.submitButton) {
      return;
    }
    if (isLoading) {
      // Emptying the button would collapse it to its padding, so pin
      // the size it has now. Measured on every submit (not cached once)
      // so a resize or another breakpoint between submits is respected.
      this.submitButton.style.width = `${this.submitButton.offsetWidth}px`;
      this.submitButton.style.height = `${this.submitButton.offsetHeight}px`;
      this.submitButton.disabled = true;
      this.submitButton.innerHTML = ''; // Clear the text and icon
      this.submitButton.classList.add('loading');
      this.submitButton.setAttribute('aria-busy', 'true');
    } else {
      this.submitButton.disabled = false;
      this.submitButton.style.width = '';
      this.submitButton.style.height = '';
      this.submitButton.innerHTML = this.submitButtonContent; // Restore the text and icon
      this.submitButton.classList.remove('loading');
      this.submitButton.removeAttribute('aria-busy');
    }
  }
  handleResponse(response) {
    const success = response?.data?.success;
    const message = success ? response?.data?.data?.confirmationNotice : response?.data?.data?.message;
    const afterFormSubmission = response?.data?.data?.afterFormSubmission;
    const confirmationType = response?.data?.data?.confirmationType;
    const feedbackType = success ? 'success' : 'error';
    const feedbackMessage = message;
    const redirect_url = response?.data?.data?.redirect_url;
    const newTab = response?.data?.data?.link_target;
    const formType = response?.data?.data?.formType;
    if (confirmationType === 'success' || newTab) {
      this.showFeedbackMessage(feedbackMessage, feedbackType);
    }
    if (success && redirect_url && confirmationType === 'redirect') {
      if (newTab) {
        // Open the URL in a new tab if newTab is true
        this.form.reset();
        window.open(redirect_url, '_blank');
        if (afterFormSubmission === 'hide') {
          this.form.style.display = 'none';
        }
        if (formType === 'login' || formType === 'registration') {
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        }
      } else if (formType === 'login' || formType === 'registration') {
        this.showFeedbackMessage(feedbackMessage, feedbackType);
        setTimeout(() => {
          window.location.href = redirect_url;
        }, 2000);
      } else {
        window.location.href = redirect_url;
      }
    } else if (success === true && afterFormSubmission === 'reset') {
      this.form.reset();
      // Reload page for login/registration forms
      if (formType === 'login' || formType === 'registration') {
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setTimeout(() => {
          this.feedbackContainer.style.display = 'none';
        }, 20000);
      }
    } else if (success === true && afterFormSubmission === 'hide') {
      this.form.reset();
      this.form.style.display = 'none';
      setTimeout(() => {
        this.form.style.display = 'flex';
        this.feedbackContainer.style.display = 'none';
      }, 20000);
    }
  }
  showFeedbackMessage(message, type) {
    this.feedbackContainer.style.display = 'block';
    this.feedbackContainer.innerHTML = `<p class="${type}-msg">${message}</p>`;
    this.feedbackContainer.className = 'ablocks-block--form-builder__feedback-message'; // Reset classes
    this.feedbackContainer.classList.add('ablocks-block--form-builder__' + type);
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (FormBuilder);

/***/ },

/***/ "./src/utils/fetch-api.js"
/*!********************************!*\
  !*** ./src/utils/fetch-api.js ***!
  \********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
const FetchAPI = {
  baseURL: window.ABlocksGlobal?.rest_url,
  async request(url, {
    method = 'GET',
    params = {},
    data = null,
    headers = {}
  } = {}) {
    let fullUrl = `${this.baseURL}${url}`;
    if (Object.keys(params).length) {
      const query = new URLSearchParams(params).toString();
      fullUrl += `?${query}`;
    }
    const options = {
      method,
      headers: {
        'X-WP-Nonce': window.ABlocksGlobal?.nonce,
        ...headers
      },
      credentials: 'same-origin'
    };
    if (method !== 'GET' && data) {
      if (data instanceof FormData) {
        options.body = data;
      } else {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(data);
      }
    }
    const response = await fetch(fullUrl, options);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    return {
      data: await response.json()
    };
  },
  get(url, params = {}, options = {}) {
    return this.request(url, {
      method: 'GET',
      params,
      ...options
    });
  },
  post(url, data = {}, options = {}) {
    return this.request(url, {
      method: 'POST',
      data,
      ...options
    });
  },
  delete(url, data = {}, options = {}) {
    return this.request(url, {
      method: 'DELETE',
      data,
      ...options
    });
  },
  put(url, data = {}, options = {}) {
    return this.request(url, {
      method: 'PUT',
      data,
      ...options
    });
  },
  patch(url, data = {}, options = {}) {
    return this.request(url, {
      method: 'PATCH',
      data,
      ...options
    });
  }
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (FetchAPI);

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
/*!*****************************************!*\
  !*** ./src/blocks/form-builder/view.js ***!
  \*****************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _form_builder__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./form-builder */ "./src/blocks/form-builder/form-builder.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");


function initializeForms() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_1__["default"])(document.querySelectorAll('.ablocks-block--form-builder'), formBlock => {
    new _form_builder__WEBPACK_IMPORTED_MODULE_0__["default"](formBlock);
  }, 'ablocksFormBuilderInit');
}

// Initialize forms when the DOM is fully loaded (guarded against double init so
// the submit handler is never bound twice — which would submit the form twice).
document.addEventListener('DOMContentLoaded', initializeForms);
})();

/******/ })()
;
//# sourceMappingURL=view.js.map