/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/atomic-shared/view.js"
/*!******************************************!*\
  !*** ./src/blocks/atomic-shared/view.js ***!
  \******************************************/
() {

/**
 * Frontend runtime for Atomic Text interactions.
 *
 * scrollIn: reveal the element (add `ablocks-in-view`, which triggers the CSS
 * animation) when it enters the viewport. Robust by design:
 *  - The hidden state is gated on `ablocks-anim-ready`, added by JS — so with
 *    JS disabled the content is never hidden.
 *  - Elements already in view on load are revealed immediately via
 *    getBoundingClientRect (not dependent on an IntersectionObserver callback).
 *  - IntersectionObserver handles below-the-fold reveal, with a scroll/resize
 *    fallback and a safety timeout so content is never left invisible.
 *
 * click: toggles `ablocks-anim-active` (with a reflow) so it replays each click.
 * Page-load and hover triggers are pure CSS and need no JS.
 */
(function () {
  const inViewport = function (el) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    return r.top < vh && r.bottom > 0 && r.height > 0;
  };
  const setupScroll = function (el) {
    const reveal = function () {
      el.classList.add('ablocks-in-view');
    };

    // Enable the hidden state only now that JS runs (no-JS stays visible).
    el.classList.add('ablocks-anim-ready');
    if (inViewport(el)) {
      reveal();
      return;
    }
    let done = false;
    const finish = function () {
      if (done) {
        return;
      }
      done = true;
      reveal();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (observer) {
        observer.disconnect();
      }
      clearTimeout(safety);
    };
    const onScroll = function () {
      if (inViewport(el)) {
        finish();
      }
    };
    let observer = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            finish();
          }
        });
      }, {
        threshold: 0
      });
      observer.observe(el);
    }
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    window.addEventListener('resize', onScroll, {
      passive: true
    });
    // Safety net: never leave content hidden.
    const safety = setTimeout(finish, 4000);
  };

  // scrollOn: scrub a paused reference-duration animation by scroll position.
  const setupScrollOn = function (el) {
    const REF = 1000; // must match SCROLL_REF_MS / the CSS duration
    const start = parseFloat(el.getAttribute('data-ablocks-scroll-start'));
    const end = parseFloat(el.getAttribute('data-ablocks-scroll-end'));
    const s = isNaN(start) ? 85 : start;
    const e = isNaN(end) ? 15 : end;
    const denom = s - e || 1;
    let ticking = false;
    const apply = function () {
      ticking = false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const topPct = r.top / vh * 100;
      let p = (s - topPct) / denom;
      if (p < 0) {
        p = 0;
      }
      if (p > 1) {
        p = 1;
      }
      el.style.animationDelay = -p * REF + 'ms';
    };
    const onScroll = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(apply);
      }
    };
    apply();
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    window.addEventListener('resize', onScroll, {
      passive: true
    });
  };
  const run = function () {
    document.querySelectorAll('.ablocks-anim-scroll[data-ablocks-scroll]').forEach(setupScroll);
    document.querySelectorAll('[data-ablocks-scrollon]').forEach(setupScrollOn);
    document.querySelectorAll('[data-ablocks-click]').forEach(function (el) {
      el.addEventListener('click', function () {
        el.classList.remove('ablocks-anim-active');
        void el.offsetWidth; // reflow to restart the animation
        el.classList.add('ablocks-anim-active');
      });
    });
  };
  if (document.readyState !== 'loading') {
    run();
  } else {
    document.addEventListener('DOMContentLoaded', run);
  }
})();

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
// This entry needs to be wrapped in an IIFE because it needs to be in strict mode.
(() => {
"use strict";
/*!******************************************!*\
  !*** ./src/blocks/atomic-player/view.js ***!
  \******************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _Blocks_atomic_shared_view__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @Blocks/atomic-shared/view */ "./src/blocks/atomic-shared/view.js");
/* harmony import */ var _Blocks_atomic_shared_view__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_Blocks_atomic_shared_view__WEBPACK_IMPORTED_MODULE_0__);


/**
 * YouTube click-to-load: swap the poster facade for the real embed. The embed
 * URL already asks for autoplay, so the visitor's click starts the video.
 */
const ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
const play = facade => {
  const src = facade.getAttribute('data-src');
  if (!src || !/^https:\/\/www\.youtube(-nocookie)?\.com\/embed\//.test(src)) {
    return;
  }
  const iframe = document.createElement('iframe');
  iframe.className = 'ablocks-atomic-player__media';
  iframe.src = src;
  iframe.title = facade.getAttribute('data-title') || '';
  iframe.allow = ALLOW;
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  facade.replaceWith(iframe);
  iframe.focus();
};
document.addEventListener('click', event => {
  const facade = event.target.closest?.('.ablocks-atomic-player__facade');
  if (facade) {
    event.preventDefault();
    play(facade);
  }
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map