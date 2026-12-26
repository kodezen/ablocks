/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/countdown/countDown.js"
/*!*******************************************!*\
  !*** ./src/blocks/countdown/countDown.js ***!
  \*******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
const activeTimers = new Map();
function ABlocksCountDown(element) {
  if (!element) {
    return;
  }
  const blockId = element.getAttribute('data-block-id') || element.className;

  // Clear any existing interval for this block
  if (activeTimers.has(blockId)) {
    clearInterval(activeTimers.get(blockId));
    activeTimers.delete(blockId);
  }
  const isEvergreen = element.getAttribute('data-evergreen') === 'true';
  const evergreenDays = parseInt(element.getAttribute('data-evergreen-days') || '0', 10);
  const evergreenHours = parseInt(element.getAttribute('data-evergreen-hours') || '0', 10);
  const evergreenMinutes = parseInt(element.getAttribute('data-evergreen-minutes') || '0', 10);
  const evergreenRestart = element.getAttribute('data-evergreen-restart') === 'true';
  const evergreenVersion = element.getAttribute('data-evergreen-version') || '';
  const storageKey = 'ablocks_evergreen_' + blockId;
  const versionKey = 'ablocks_evergreen_version_' + blockId;
  const getEvergreenTargetTime = () => {
    const storedVersion = localStorage.getItem(versionKey);
    if (storedVersion !== evergreenVersion) {
      localStorage.removeItem(storageKey);
      localStorage.setItem(versionKey, evergreenVersion);
    }
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed)) {
        if (parsed > Date.now()) {
          return parsed;
        }
        if (!evergreenRestart) {
          return parsed;
        }
      }
    }
    const duration = (evergreenDays * 24 * 60 * 60 + evergreenHours * 60 * 60 + evergreenMinutes * 60) * 1000;
    const newTarget = Date.now() + duration;
    localStorage.setItem(storageKey, newTarget.toString());
    localStorage.setItem(versionKey, evergreenVersion);
    return newTarget;
  };
  const getTargetTime = () => {
    if (isEvergreen) {
      return getEvergreenTargetTime();
    }
    return new Date(element.getAttribute('data-target-time')).getTime();
  };
  const getElements = () => ({
    day: element.querySelector('.ablocks-countdown__item--day .ablocks-countdown-value'),
    hour: element.querySelector('.ablocks-countdown__item--hour .ablocks-countdown-value'),
    minute: element.querySelector('.ablocks-countdown__item--minute .ablocks-countdown-value'),
    second: element.querySelector('.ablocks-countdown__item--second .ablocks-countdown-value')
  });
  const setDisplayValues = (day, hour, minute, second) => {
    const els = getElements();
    if (els.day) els.day.innerHTML = day;
    if (els.hour) els.hour.innerHTML = hour;
    if (els.minute) els.minute.innerHTML = minute;
    if (els.second) els.second.innerHTML = second;
  };
  const updateUI = () => {
    try {
      const targetTime = getTargetTime();
      const timeDifference = targetTime - Date.now();
      if (timeDifference <= 0) {
        clearInterval(activeTimers.get(blockId));
        activeTimers.delete(blockId);
        setDisplayValues('00', '00', '00', '00');
        if (isEvergreen && evergreenRestart) {
          localStorage.removeItem(storageKey);
          const restartTimer = setInterval(updateUI, 1000);
          activeTimers.set(blockId, restartTimer);
        }
        return;
      }
      const second = Math.floor(timeDifference / 1000 % 60).toString().padStart(2, '0');
      const minute = Math.floor(timeDifference / (1000 * 60) % 60).toString().padStart(2, '0');
      const hour = Math.floor(timeDifference / (1000 * 60 * 60) % 24).toString().padStart(2, '0');
      const day = Math.floor(timeDifference / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
      setDisplayValues(day, hour, minute, second);
    } catch (error) {
      // eslint-disable-next-line
      console.error(error);
    }
  };
  updateUI();
  const timer = setInterval(updateUI, 1000);
  activeTimers.set(blockId, timer);
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ABlocksCountDown);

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
/*!**************************************!*\
  !*** ./src/blocks/countdown/view.js ***!
  \**************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _countDown__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./countDown */ "./src/blocks/countdown/countDown.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");


function initializeCountdown() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_1__["default"])(document.querySelectorAll('.ablocks-block--countdown'), element => {
    (0,_countDown__WEBPACK_IMPORTED_MODULE_0__["default"])(element, true);
  }, 'ablocksCountdownInit');
}
document.addEventListener('DOMContentLoaded', () => {
  initializeCountdown();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map