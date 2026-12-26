/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/loop-builder/loop.js"
/*!*****************************************!*\
  !*** ./src/blocks/loop-builder/loop.js ***!
  \*****************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _Utils_fetch_api__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/fetch-api */ "./src/utils/fetch-api.js");


class LoopBuilder {
  constructor(element, options = {}) {
    if (element.dataset.initialized === 'true') {
      return;
    }
    this.element = element;
    this.filterButtons = element.querySelectorAll('.ablocks-loop-term-filter');
    this.loadMoreButton = element.querySelector('.ablocks-loop-load-more__text');
    this.noMoreText = this.loadMoreButton?.dataset?.noItemText || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('No more items.', 'ablocks');
    this.loadMoreText = this.loadMoreButton?.dataset?.moreButtonText || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Show More', 'ablocks');
    const activeFilter = element.querySelector('.ablocks-loop-term-filter--active');
    this.loadMorePostId = parseInt(this.loadMoreButton?.dataset?.postId) || parseInt(activeFilter?.dataset?.postId) || window.ablocks_current_post_id || 0;
    this.termId = options.termId || null;
    this.taxonomy = options.taxonomy || null;
    this.currentPage = options.currentPage || 1;
    this.isLoading = false;
    this.lastTermId = null;
    // added archive
    this.is_archive = this.loadMoreButton?.dataset?.isArchive === 'true' || false;
    this.archive_post_type = this.loadMoreButton?.dataset?.archivePostType || null;
    this.blockId = this.getBlockId(element);
    this.attachEvents();
    element.dataset.initialized = 'true';
  }
  getBlockId(element) {
    return [...element.classList].find(c => c.startsWith('ablocks-block-') && c.length > 20)?.replace('ablocks-block-', '') || null;
  }
  attachEvents() {
    this.filterButtons.forEach(btn => {
      btn.removeEventListener('click', this.handleFilterClick);
      btn.addEventListener('click', this.handleFilterClick);
    });
    if (this.loadMoreButton) {
      this.loadMoreButton.removeEventListener('click', this.handleLoadMoreClick);
      this.loadMoreButton.addEventListener('click', this.handleLoadMoreClick);
    }
  }
  handleFilterClick = async e => {
    if (this.isLoading) {
      return;
    }
    this.isLoading = true;
    const clicked = e.currentTarget;
    const originalHTML = clicked.innerHTML;
    // Hold the button's size while the spinner replaces its label. Pin the
    // border box as-is: subtracting padding broke under border-box sizing
    // and squeezed the label onto two lines.
    const rect = clicked.getBoundingClientRect();
    clicked.style.boxSizing = 'border-box';
    clicked.style.width = rect.width + 'px';
    clicked.style.height = rect.height + 'px';
    clicked.innerHTML = '<span class="ablocks-loop-loading-spinner"></span>';
    this.filterButtons.forEach(btn => btn.classList.remove('ablocks-loop-term-filter--active'));
    clicked.classList.add('ablocks-loop-term-filter--active');
    this.taxonomy = clicked.dataset.taxonomy || null;
    this.termId = parseInt(clicked.dataset.termId);
    this.loadMorePostId = parseInt(clicked.dataset.postId) || window.ablocks_current_post_id;
    window.ablocks_current_post_id = this.loadMorePostId;
    this.currentPage = 1;
    // added archive
    window.ablocks_is_archive = clicked.dataset.isArchive === 'true' || window.ablocks_is_archive;
    window.ablocks_archive_post_type = clicked.dataset.archivePostType || window.ablocks_archive_post_type;
    const beforeItemsCount = this.lastTermId === this.termId ? document.querySelectorAll(`.ablocks-block-${this.blockId} .ablocks-loop-template-item`).length : 0;
    this.lastTermId = this.termId;
    try {
      await this.fetchContent(beforeItemsCount);
    } finally {
      clicked.innerHTML = originalHTML;
      clicked.style.removeProperty('box-sizing');
      clicked.style.removeProperty('width');
      clicked.style.removeProperty('height');
      this.isLoading = false;
    }
  };
  loadingState() {
    if (this.loadMoreButton) {
      this.loadMoreButton.innerText = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Loading…', 'ablocks');
      this.loadMoreButton.style.pointerEvents = 'none';
      this.loadMoreButton.style.opacity = '0.6';
    }
  }
  resetLoadingState() {
    if (this.loadMoreButton) {
      this.loadMoreButton.innerText = this.loadMoreText;
      this.loadMoreButton.style.pointerEvents = 'auto';
      this.loadMoreButton.style.opacity = '1';
    }
    this.isLoading = false;
  }
  handleLoadMoreClick = () => {
    if (this.isLoading) {
      return;
    }
    this.isLoading = true;
    this.loadingState();
    const active = this.element.querySelector('.ablocks-loop-term-filter--active');
    if (active) {
      this.termId = parseInt(active.dataset.termId) || null;
      this.taxonomy = active.dataset.taxonomy || null;
      const postId = parseInt(active.dataset.postId);
      if (postId) {
        this.loadMorePostId = postId;
        window.ablocks_current_post_id = postId;
      }
    }
    // Load More term id
    if (!this.termId) {
      if (window.ablocks_current_term_id !== this.loadMoreButton?.dataset?.termId) {
        window.ablocks_current_term_id = this.loadMoreButton?.dataset?.termId;
      }
      this.termId = this.loadMoreButton?.dataset?.termId || window.ablocks_current_term_id;
    }
    window.ablocks_current_post_id = this.loadMorePostId || window.ablocks_current_post_id;
    this.currentPage++;
    // added archive
    window.ablocks_is_archive = this.loadMoreButton?.dataset?.isArchive === 'true' || window.ablocks_is_archive;
    window.ablocks_archive_post_type = this.loadMoreButton?.dataset?.archivePostType || window.ablocks_archive_post_type;
    const beforeItems = document.querySelectorAll(`.ablocks-block-${this.blockId} .ablocks-loop-template-item`).length;
    this.fetchContent(beforeItems);
  };
  async fetchContent(beforeItems = 0) {
    const payload = {
      loop_builder_block_id: this.blockId,
      loop_template_block_id: this.getBlockId(this.element.parentElement?.querySelector('.ablocks-block--loop-template')),
      taxonomy: this.taxonomy,
      term_id: parseInt(this.termId),
      post_id: parseInt(window.ablocks_current_post_id),
      page: parseInt(this.currentPage),
      // added archive
      is_archive: window?.ablocks_is_archive ? true : false,
      archive_post_type: window.ablocks_archive_post_type
    };
    try {
      const res = await _Utils_fetch_api__WEBPACK_IMPORTED_MODULE_1__["default"].get(window.ABlocksGlobal?.namespace + 'loop-builder', payload);
      const html = res?.data?.data?.html;
      if (html) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        this.element.replaceWith(...tempDiv.childNodes);
        const newLoopBuilder = document.querySelector(`.ablocks-block-${this.blockId}.ablocks-block--loop-builder`);
        if (newLoopBuilder) {
          const afterItems = document.querySelectorAll(`.ablocks-block-${this.blockId} .ablocks-loop-template-item`).length;
          const newLoadMoreText = newLoopBuilder.querySelector('.ablocks-loop-load-more__text');
          if (newLoadMoreText && window.ablocks_current_post_id) {
            newLoadMoreText.dataset.postId = window.ablocks_current_post_id;
            newLoadMoreText.innerText = afterItems <= beforeItems ? this.noMoreText : this.loadMoreText;
          }
          new LoopBuilder(newLoopBuilder, {
            currentPage: this.currentPage,
            termId: this.termId,
            taxonomy: this.taxonomy,
            // added archive
            is_archive: this.is_archive,
            archive_post_type: this.archive_post_type
          });
        }
      }
    } catch (err) {
      console.error('LoopBuilder error:', err);
    } finally {
      this.resetLoadingState();
    }
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LoopBuilder);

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
/*!*****************************************!*\
  !*** ./src/blocks/loop-builder/view.js ***!
  \*****************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _loop__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./loop */ "./src/blocks/loop-builder/loop.js");

document.addEventListener('DOMContentLoaded', () => {
  const loopBuilders = document.querySelectorAll('.ablocks-block--loop-builder');
  loopBuilders.forEach(element => {
    new _loop__WEBPACK_IMPORTED_MODULE_0__["default"](element);
  });
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map