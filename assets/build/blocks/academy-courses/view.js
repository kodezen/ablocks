/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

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
/*!********************************************!*\
  !*** ./src/blocks/academy-courses/view.js ***!
  \********************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");

const LAYOUTS = ['grid', 'list'];

// Remember a visitor's choice for the session, so paging keeps the layout.
const storageKey = element => `ablocks-academy-courses-layout-${element.dataset.blockId || ''}`;
function setLayout(element, layout) {
  LAYOUTS.forEach(item => element.classList.toggle(`ablocks-academy-courses--${item}`, item === layout));
  element.dataset.layout = layout;
  element.querySelectorAll('.ablocks-academy-courses__layout-button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.layout === layout)));
}
function initializeLayoutSwitcher() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_0__["default"])(document.querySelectorAll('.ablocks-academy-courses'), element => {
    const buttons = element.querySelectorAll('.ablocks-academy-courses__layout-button');
    if (!buttons.length) {
      return;
    }
    try {
      const saved = window.sessionStorage.getItem(storageKey(element));
      if (LAYOUTS.includes(saved)) {
        setLayout(element, saved);
      }
    } catch (e) {}
    buttons.forEach(button => button.addEventListener('click', () => {
      const layout = button.dataset.layout;
      if (!LAYOUTS.includes(layout)) {
        return;
      }
      setLayout(element, layout);
      try {
        window.sessionStorage.setItem(storageKey(element), layout);
      } catch (e) {}
    }));
  }, 'ablocksAcademyCoursesInit');
}
document.addEventListener('DOMContentLoaded', () => {
  initializeLayoutSwitcher();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map