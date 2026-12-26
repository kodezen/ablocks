/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/carousel/carousel.js"
/*!*****************************************!*\
  !*** ./src/blocks/carousel/carousel.js ***!
  \*****************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
const isFilled = val => val !== undefined && val !== null && val !== '';

// Swiper option => [ responsive attribute key, fallback, normaliser ].
const LAYOUT_OPTIONS = {
  slidesPerView: ['slidesPerView', 1, v => parseFloat(v) || 1],
  spaceBetween: ['gap', 0, v => parseFloat(v) || 0],
  slidesPerGroup: ['slidesPerGroup', 1, v => Math.max(1, Math.round(parseFloat(v)) || 1)]
};

/**
 * The site's devices, base (Desktop) first then widest first — the order of
 * `sortDevices()` in `@Utils/helper`, which is too heavy for the view bundle.
 *
 * @return {Array} Devices with numeric `min` / `max` / `width`.
 */
function getDevices() {
  const globals = window.ABlocksGlobal || {};
  const tablet = parseInt(globals.breakpoints?.tablet, 10) || 800;
  const mobile = parseInt(globals.breakpoints?.mobile, 10) || 480;
  const list = globals.responsive_devices?.length ? globals.responsive_devices : [{
    id: 'Desktop',
    suffix: ''
  }, {
    id: 'Tablet',
    suffix: 'Tablet',
    width: tablet,
    max: tablet
  }, {
    id: 'Mobile',
    suffix: 'Mobile',
    width: mobile,
    max: mobile
  }];
  const isBase = d => !d.min && !d.max;
  return list.map(d => ({
    id: d.id,
    suffix: d.suffix || '',
    width: Number(d.width) || 0,
    min: Number(d.min) || 0,
    max: Number(d.max) || 0
  })).sort((a, b) => {
    if (isBase(a) !== isBase(b)) {
      return isBase(a) ? -1 : 1;
    }
    return b.width - a.width || String(a.id).localeCompare(String(b.id));
  });
}

// Whether a device's range applies at `width` (open-ended bounds allowed).
const containsWidth = (device, width) => (!device.min || width >= device.min) && (!device.max || width <= device.max);

/**
 * Swiper breakpoints (min-width keyed) built from every configured device —
 * Tablet, Mobile and custom max-only, min-only or banded breakpoints — so the
 * layout switches at the same widths as the block's responsive CSS.
 *
 * Each threshold uses the device active at that width (the narrowest device
 * containing it, else Desktop). A device without its own value inherits from
 * the wider devices containing its width, then Desktop — the same rule as
 * `getDeviceAncestors()`, so editor and frontend resolve the same values.
 *
 * @param {Object} responsive Responsive attributes keyed as in LAYOUT_OPTIONS.
 * @return {Object} Swiper breakpoints map.
 */
function getSwiperBreakpoints(responsive = {}) {
  const devices = getDevices();
  const base = devices.find(d => !d.min && !d.max) || {
    suffix: ''
  };
  const ranged = devices.filter(d => d.min || d.max);
  const resolveFor = device => {
    const chain = [device];
    if (device !== base) {
      const index = ranged.indexOf(device);
      const width = device.max || device.min;
      for (let i = index - 1; i >= 0; i--) {
        if (containsWidth(ranged[i], width)) {
          chain.push(ranged[i]);
        }
      }
      chain.push(base);
    }
    const options = {};
    Object.entries(LAYOUT_OPTIONS).forEach(([option, [key, fallback, normalise]]) => {
      const owner = chain.find(d => isFilled(responsive[key]?.['value' + d.suffix]));
      options[option] = normalise(owner ? responsive[key]['value' + owner.suffix] : fallback);
    });
    return options;
  };
  const thresholds = new Set([0]);
  ranged.forEach(d => {
    if (d.min) {
      thresholds.add(d.min);
    }
    if (d.max) {
      thresholds.add(d.max + 1);
    }
  });
  const breakpoints = {};
  thresholds.forEach(width => {
    const active = [...ranged].reverse().find(d => containsWidth(d, width)) || base;
    breakpoints[width] = resolveFor(active);
  });
  return breakpoints;
}

/**
 * Read a JSON data attribute, tolerating its absence.
 *
 * @param {Element} el   Element holding the attribute.
 * @param {string}  name Attribute name.
 * @return {Object} Parsed value or an empty object.
 */
const readJSON = (el, name) => {
  try {
    return JSON.parse(el?.getAttribute(name)) || {};
  } catch (e) {
    return {};
  }
};

/**
 * Initialise a carousel element.
 *
 * @param {Element} element      Block wrapper.
 * @param {boolean} isFrontend   Frontend (breakpoints, saved options) or editor.
 * @param {Object}  editorLayout Editor only: layout already resolved for the
 *                               device selected in the editor.
 * @return {Object|null} Swiper instance.
 */
function ablocksCarousel(element, isFrontend, editorLayout = {}) {
  if (!element) {
    return null;
  }
  const swiperContainer = element?.querySelector('.ablocks-carousel-swiper');
  const prevButton = element?.querySelector('.ablocks-carousel-navigation__button--prev');
  const nextButton = element?.querySelector('.ablocks-carousel-navigation__button--next');
  const swiperPagination = element?.querySelector('.ablocks-carousel-pagination');
  const swiperOptions = swiperContainer?.getAttribute('data-swiper-options');
  const swiperFrontendOptions = swiperContainer?.getAttribute('data-swiper-frontend-options');
  const responsiveLayout = {
    slidesPerView: readJSON(swiperContainer, 'data-swiper-slides-per-view'),
    gap: readJSON(swiperContainer, 'data-swiper-gap'),
    slidesPerGroup: readJSON(swiperContainer, 'data-swiper-slides-per-group')
  };
  const progressCircle = element?.querySelector('.ablocks-carousel-autoplay-progress svg');
  const progressContent = element?.querySelector('.ablocks-carousel-autoplay-progress span');
  const parsedSwiperOptions = JSON.parse(swiperOptions);
  const parsedSwiperFrontendOptions = JSON.parse(swiperFrontendOptions);
  const newParsedSwiperOptions = {
    navigation: {
      nextEl: nextButton,
      prevEl: prevButton,
      disabledClass: 'ablocks-carousel-navigation__button--disabled'
    },
    pagination: {
      el: swiperPagination,
      clickable: !!parsedSwiperOptions.paginationClickable
    }
  };

  // In the editor, pointer drags inside a slide belong to the blocks in it
  // (selecting, moving, resizing) — they must never swipe the carousel.
  const editorOptions = isFrontend ? {} : {
    allowTouchMove: false,
    simulateTouch: false,
    ...editorLayout
  };
  if (swiperContainer) {
    // eslint-disable-next-line
    const swiperInstance = new Swiper(swiperContainer, {
      observer: true,
      observeParents: true,
      ...editorOptions,
      ...newParsedSwiperOptions,
      ...parsedSwiperFrontendOptions,
      breakpoints: isFrontend && parsedSwiperFrontendOptions?.effect === 'slide' ? getSwiperBreakpoints(responsiveLayout) : {},
      on: {
        autoplayTimeLeft(s, time, progress) {
          if (progressCircle) {
            progressCircle.style.setProperty('--progress', 1 - progress);
          }
          if (progressContent) {
            progressContent.textContent = `${Math.ceil(time / 1000)}s`;
          }
        }
      }
    });
    return swiperInstance;
  }
  return null;
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ablocksCarousel);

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
/*!*************************************!*\
  !*** ./src/blocks/carousel/view.js ***!
  \*************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _carousel__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./carousel */ "./src/blocks/carousel/carousel.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");



// Initialize each carousel once per element.
function ABlocksCarouselInit() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_1__["default"])(document.querySelectorAll('.ablocks-block--carousel'), element => {
    (0,_carousel__WEBPACK_IMPORTED_MODULE_0__["default"])(element, true);
  }, 'ablocksCarouselInit');
}

// Initialize when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  ABlocksCarouselInit();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map