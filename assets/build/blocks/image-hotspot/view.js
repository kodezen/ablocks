/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/image-hotspot/image-hotspot.js"
/*!***************************************************!*\
  !*** ./src/blocks/image-hotspot/image-hotspot.js ***!
  \***************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
class ABImageHotspot {
  constructor(element) {
    if (!element) {
      return;
    }
    this.element = element;
    this.tooltipContent = this.element.querySelector('.ablocks-image-hotspot__tooltip-content');
    this.pins = this.element.querySelectorAll('.ablocks-image-hotspot__pin');
    this.activeTooltipIndex = null;
    if (!this.tooltipContent || !this.pins.length) {
      return;
    }
    this.tooltipContent.style.display = 'none';
    this.initPins();
  }

  // Initialize pins with event listeners
  initPins() {
    this.pins.forEach((pin, index) => {
      const trigger = pin.dataset.trigger;
      this.updatePinPosition(pin);
      if (trigger === 'onClick') {
        pin.addEventListener('click', () => this.handleTooltip(index, pin));
      } else {
        pin.addEventListener('mouseover', () => this.handleTooltip(index, pin));
      }
    });
    window.addEventListener('resize', () => {
      this.pins.forEach(pin => this.updatePinPosition(pin));
      if (this.activeTooltipIndex !== null) {
        const activePin = this.pins[this.activeTooltipIndex];
        if (activePin) {
          this.updateTooltipPosition(activePin);
        }
      }
    });
  }
  getResponsiveAxis(pin) {
    const w = window.innerWidth;
    const xData = JSON.parse(pin.dataset.xaxis);
    const yData = JSON.parse(pin.dataset.yaxis);
    const xAxis = w <= 480 ? xData.mobile ?? xData.tablet ?? xData.desktop : w <= 800 ? xData.tablet ?? xData.desktop : xData.desktop;
    const yAxis = w <= 480 ? yData.mobile ?? yData.tablet ?? yData.desktop : w <= 800 ? yData.tablet ?? yData.desktop : yData.desktop;
    return {
      xAxis,
      yAxis
    };
  }
  updatePinPosition(pin) {
    const {
      xAxis,
      yAxis
    } = this.getResponsiveAxis(pin);
    pin.style.left = `${xAxis}%`;
    pin.style.top = `${yAxis}%`;
  }
  updateTooltipPosition(pin) {
    const {
      xAxis,
      yAxis
    } = this.getResponsiveAxis(pin);
    let newLeft = parseFloat(xAxis);
    let newTop = parseFloat(yAxis);
    this.tooltipContent.style.left = `${newLeft}%`;
    this.tooltipContent.style.top = `${newTop}%`;
    this.tooltipContent.style.display = 'block';
    const tooltipRect = this.tooltipContent.getBoundingClientRect();
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    if (tooltipRect.left < 0) {
      newLeft = 5;
    } else if (tooltipRect.right > screenWidth) {
      newLeft = 95;
    }
    if (tooltipRect.top < 0) {
      newTop = 5;
    } else if (tooltipRect.bottom > screenHeight) {
      newTop = 95;
    }
    //now all will all position responsive so no need this out auto adjustment desk to tab mob value
    // this.tooltipContent.style.left = `${ newLeft }%`;
    // this.tooltipContent.style.top = `${ newTop }%`;
  }

  // Handle the tooltip display logic
  handleTooltip(tooltipIndex, pin) {
    const hotspotChildElement = this.element.querySelectorAll('.ablocks-block--image-hotspot-child');
    if (!hotspotChildElement) {
      return;
    }
    const closeIcon = this.tooltipContent.querySelector('.ablocks-icon.ablocks-icon--close');
    closeIcon.addEventListener('click', () => {
      this.tooltipContent.style.display = 'none';
    });
    if (this.activeTooltipIndex !== null) {
      const activeChildContainer = hotspotChildElement[this.activeTooltipIndex]?.children[0];
      if (activeChildContainer) {
        activeChildContainer.classList.remove('ablocks-image-hotspot__tooltip--active');
        this.tooltipContent.style.display = 'none';
      }
    }
    this.activeTooltipIndex = tooltipIndex;
    const childContainer = hotspotChildElement[tooltipIndex]?.children[0];
    if (childContainer) {
      childContainer.classList.add('ablocks-image-hotspot__tooltip--active');
      this.updateTooltipPosition(pin);
    }
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ABImageHotspot);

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
/*!******************************************!*\
  !*** ./src/blocks/image-hotspot/view.js ***!
  \******************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _image_hotspot__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./image-hotspot */ "./src/blocks/image-hotspot/image-hotspot.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");


function initialImageHotspot() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_1__["default"])(document.querySelectorAll('.ablocks-block--image-hotspot'), element => {
    new _image_hotspot__WEBPACK_IMPORTED_MODULE_0__["default"](element);
  }, 'ablocksHotspotInit');
}
document.addEventListener('DOMContentLoaded', () => {
  initialImageHotspot();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map