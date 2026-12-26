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
/*!********************************!*\
  !*** ./src/blocks/map/view.js ***!
  \********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");
/* eslint-disable no-undef */

document.addEventListener('DOMContentLoaded', function () {
  if (window?.ABlocksGlobal && window?.ABlocksGlobal?.is_gutenberg_editor) {
    return;
  }
  const MapBlockRender = (element, Settings) => {
    const iconHeight = Settings.iconHeight;
    const iconWidth = Settings.iconWidth;
    const OSM = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const GM = 'https://maps.googleapis.com/maps/vt?pb=!1m5!1m4!1i{z}!2i{x}!3i{y}!4i256!2m3!1e0!2sm!3i349018013!3m9!2sen-US!3sUS!5e18!12m1!1e47!12m3!1e37!2m1!1ssmartmaps!4e0';
    const GM_SATELLITE = 'https://maps.googleapis.com/maps/vt?lyrs=s&x={x}&y={y}&z={z}&key=YOUR_API_KEY';
    const cities = L.layerGroup();
    Settings.mapMarkerList.forEach(function (item) {
      let popupHTML = '';
      if (item.title !== '') {
        popupHTML += '<h6>' + item.title + '</h6>';
      }
      if (item.content !== '') {
        popupHTML += '<p>' + item.content + '</p>';
      }
      if (item.iconType === 'custom') {
        const LeafIcon = L.Icon.extend({
          options: {
            iconSize: [item.customIconWidth, item.customIconHeight],
            popupAnchor: [0, -15]
          }
        });
        const icon = new LeafIcon({
          iconUrl: item.customIconUrl
        });
        if (item.title !== '' || item.content !== '') {
          L.marker([item.lat, item.lng], {
            icon
          }).bindPopup(popupHTML).addTo(cities);
        } else {
          L.marker([item.lat, item.lng], {
            icon
          }).addTo(cities);
        }
      } else if (item.title !== '' || item.content !== '') {
        L.marker([item.lat, item.lng], {
          icon: new L.Icon({
            iconUrl: Settings?.defaultMarkerIcon,
            iconSize: [iconWidth, iconHeight],
            popupAnchor: [0, -15]
          })
        }).bindPopup(popupHTML).addTo(cities);
      } else {
        L.marker([item.lat, item.lng], {
          icon: new L.Icon({
            iconUrl: Settings?.defaultMarkerIcon,
            iconSize: [iconWidth, iconHeight],
            popupAnchor: [0, -15]
          })
        }).addTo(cities);
      }
    });
    const GMType = Settings.mapType === 'OSM' ? OSM : GM;
    const mapType = Settings.mapType === 'GM_SATELLITE' ? GM_SATELLITE : GMType;
    const grayscale = L.tileLayer(mapType, {
      id: 'mapbox/light-v9'
    });
    const config = {
      zoom: Settings.mapZoom,
      zoomControl: false,
      layers: [grayscale, cities],
      scrollWheelZoom: Settings.scrollWheelZoom,
      dragging: !L.Browser.mobile,
      tap: !L.Browser.mobile
    };
    if (Settings.mapMarkerList.length && Settings.mapMarkerList[Settings.centerIndex]) {
      config.center = [Settings.mapMarkerList[Settings.centerIndex].lat, Settings.mapMarkerList[Settings.centerIndex].lng];
    }
    const map = L.map(element, config);

    // Add the fullscreen control
    map.addControl(new L.Control.Fullscreen({
      position: 'topleft'
    }));

    // Add zoom control
    L.control.zoom({
      position: 'topright'
    }).addTo(map);
  };
  const mapBlockWrapper = document.querySelectorAll('.ablocks-map-block');
  // Guard against double init — Leaflet throws if a map is initialized on an
  // already-initialized container.
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_0__["default"])(mapBlockWrapper, element => {
    MapBlockRender(element, JSON.parse(element.getAttribute('data-settings')));
  }, 'ablocksMapInit');
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map