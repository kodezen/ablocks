/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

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
/*!***********************************!*\
  !*** ./src/blocks/search/view.js ***!
  \***********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _Utils_fetch_api__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/fetch-api */ "./src/utils/fetch-api.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");



document.addEventListener('DOMContentLoaded', () => {
  function initSearchBlock(searchForm) {
    const searchBtn = searchForm.querySelector('.ablocks-block--search-button');
    const searchInput = searchForm.querySelector('.ablocks-block--search-input');
    const buttonContent = searchBtn?.querySelector('.button-content');
    const loadingSpinner = searchBtn?.querySelector('.loading-spinner');
    searchBtn.addEventListener('click', event => {
      if (searchInput.classList.contains('searchbar-input-open')) {
        searchInput.classList.remove('searchbar-input-open');
      } else {
        searchInput.classList.add('searchbar-input-open');
      }
    });
    // Select the result container within the same parent container as the form
    const searchResultContainer = searchForm.closest('.ablocks-block--search-bar')?.querySelector('.ablocks-block--search-result');
    if (searchResultContainer) {
      searchResultContainer.classList.add('ablocks-block--search-empty-result');
    }

    // Manual debounce function
    let debounceTimer;
    const debounceDelay = 1000;
    const debouncedAPICall = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        executeSearch(searchForm, searchInput, searchResultContainer, buttonContent, loadingSpinner);
      }, debounceDelay);
    };
    searchForm.addEventListener('submit', event => {
      event.preventDefault();
      executeSearch(searchForm, searchInput, searchResultContainer, buttonContent, loadingSpinner);
    });
    searchBtn.addEventListener('click', event => {
      event.preventDefault();
      executeSearch(searchForm, searchInput, searchResultContainer, buttonContent, loadingSpinner);
    });
    searchInput.addEventListener('input', debouncedAPICall);
  }
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_2__["default"])(document.querySelectorAll('.ablocks-block--search-form'), form => initSearchBlock(form), 'ablocksSearchInit');
  async function executeSearch(searchForm, searchInput, searchResultContainer, buttonContent, loadingSpinner) {
    const searchQuery = searchInput.value.trim();
    const source = searchForm.querySelector('.ablocks-block--search-source')?.value;
    const current_page_id = searchForm.querySelector('.ablocks-block--search__current-post-id')?.value;
    if (searchQuery === '') {
      searchResultContainer.classList.add('ablocks-block--search-empty-result');
      toggleLoading(false, buttonContent, loadingSpinner);
      return;
    }
    toggleLoading(true, buttonContent, loadingSpinner);
    try {
      const response = await _Utils_fetch_api__WEBPACK_IMPORTED_MODULE_1__["default"].get(window.ABlocksGlobal?.namespace + 'search', {
        searchQuery,
        source,
        current_page_id
      });
      if (response.data.html) {
        searchResultContainer.innerHTML = response.data.html;
        searchResultContainer.classList.remove('ablocks-block--search-empty-result');
      } else {
        searchResultContainer.innerHTML = `<p class="ablocks-block--search-result__list-no-data">${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('No results available for your search', 'ablocks')}</p>`;
        searchResultContainer.classList.remove('ablocks-block--search-empty-result');
      }
    } catch (error) {
      searchResultContainer.innerHTML = `<p class="ablocks-block--search-result__list-no-data">${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('An error occurred during search. Please try again.', 'ablocks')}</p>`;
      searchResultContainer.classList.remove('ablocks-block--search-empty-result');
    } finally {
      toggleLoading(false, buttonContent, loadingSpinner);
    }
  }
  function toggleLoading(isLoading, buttonContent, loadingSpinner) {
    if (isLoading) {
      buttonContent.style.display = 'none';
      loadingSpinner.style.display = 'flex';
      loadingSpinner.style.justifyContent = 'center';
    } else {
      buttonContent.style.display = 'flex';
      loadingSpinner.style.display = 'none';
    }
  }
  document.addEventListener('click', event => {
    const allSearchBars = document.querySelectorAll('.ablocks-block--search-bar');
    allSearchBars.forEach(searchBar => {
      const resultContainer = searchBar.querySelector('.ablocks-block--search-result');
      if (!searchBar.contains(event.target) && resultContainer) {
        resultContainer.classList.add('ablocks-block--search-empty-result');
      }
    });
  });
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map