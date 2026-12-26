/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/tabs/tabs.js"
/*!*********************************!*\
  !*** ./src/blocks/tabs/tabs.js ***!
  \*********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
class ABlocksTabs {
  constructor(element, editor = true, settings = {}) {
    this.tabs = element;
    this.tabsHeight = this.tabs.getBoundingClientRect().height;
    this.tabsTopHeight = this.tabs.getBoundingClientRect().top + window.scrollY;
    const dataSettings = this.getDataSettings();
    this.autoChangeInterval = null;
    this.editor = editor;
    this.progressInterval = null;
    this.settings = {
      ...this.getDefaultSettings(),
      ...dataSettings,
      ...settings
    };
    this.elements = this.getElements();
    this.eventListeners = [];
    this.bindEvents();
    this.defaultActiveTab();
    // Check if we are in the frontend, and only then start the auto change
    if (this.editor === false && this.settings.autoChange) {
      this.startAutoChange();
    }
    if (this.editor === false && this.settings.scrollChange && this.settings.tabMenuPosition !== 'top' && this.settings.tabMenuPosition !== 'bottom') {
      this.startScrollChange();
    }
    window.addEventListener('beforeunload', () => {
      this.stopAutoChange();
    });
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
  }
  getDefaultSettings() {
    return {
      selectors: {
        tabTitle: '.ablocks-block-tabs__tab',
        tabContent: '.ablocks-block--tabs-child',
        progressBar: '.ablocks-block-tabs__progressbar',
        tabBody: '.ablocks-block-tabs__body'
      },
      classes: {
        activeTitle: 'ablocks-block-tabs__tab--active',
        activeContent: 'has-child-selected'
      },
      toggleSelf: true,
      hidePrevious: true,
      autoExpand: true,
      initialOpen: 0,
      autoChange: false,
      activeDuration: 10000,
      enableHoverSwitch: false,
      heightTransitionDuration: 250
    };
  }
  getDataSettings() {
    return {
      initialOpen: parseInt(this.tabs.getAttribute('data-initial-open')) || 0,
      autoChange: this.tabs.getAttribute('data-enable-auto-change') === 'true',
      scrollChange: this.tabs.getAttribute('data-enable-scroll-change') === 'true',
      enableHoverSwitch: this.tabs.getAttribute('data-enable-hover-switch') === 'true',
      tabMenuPosition: this.tabs.getAttribute('data-tab-menu-position'),
      activeDuration: parseInt(this.tabs.getAttribute('data-tab-active-duration')) || 10000
    };
  }
  getElements() {
    const {
      tabTitle,
      tabContent
    } = this.settings.selectors;
    return {
      tabTitles: this.queryElements(tabTitle),
      tabContents: this.queryElements(tabContent)
    };
  }

  // Only this block's own elements. A Tabs block placed inside a tab's content
  // has the same classes, so a plain descendant query would also return its
  // titles and panels: clicking an inner tab then switched the outer one.
  queryElements(selector) {
    return Array.from(this.tabs.querySelectorAll(selector)).filter(element => element.closest('.ablocks-block-tabs') === this.tabs);
  }
  bindEvents() {
    this.elements.tabTitles.forEach(tabTitle => {
      const tabIndex = tabTitle.getAttribute('data-tab');
      if (this.settings.enableHoverSwitch) {
        const hoverHandler = () => {
          this.changeActiveTab(tabIndex, true);
        };
        tabTitle.addEventListener('mouseenter', hoverHandler);
        this.eventListeners.push({
          element: tabTitle,
          handler: hoverHandler
        });
      } else {
        const clickHandler = event => {
          event.preventDefault();
          this.changeActiveTab(tabIndex, true);
        };
        tabTitle.addEventListener('click', clickHandler);
        this.eventListeners.push({
          element: tabTitle,
          handler: clickHandler
        });
      }
    });
  }

  // keepTitleInPlace: pin the interacted tab title to its viewport position,
  // so a height change of the tab body can't move it away from the pointer.
  changeActiveTab(tabIndex, keepTitleInPlace = false) {
    const isActive = this.isActiveTab(tabIndex);
    if (!isActive) {
      const tabTitle = keepTitleInPlace ? this.elements.tabTitles.find(tab => tab.getAttribute('data-tab') === tabIndex) : null;
      const titleTop = tabTitle ? tabTitle.getBoundingClientRect().top : null;
      const body = this.queryElements(this.settings.selectors.tabBody)[0];
      // Current (possibly mid-transition) height to animate from.
      const fromHeight = body ? body.getBoundingClientRect().height : 0;
      this.resetBodyHeight(body);
      this.deactivateAllTabs();
      this.activateTab(tabIndex);
      this.animateBodyHeight(body, fromHeight);
      if (tabTitle) {
        this.keepInViewport(tabTitle, titleTop);
      }
      if (this.editor === false && this.settings.autoChange) {
        clearInterval(this.autoChangeInterval);
        this.startAutoChange();
      }
    }
  }

  // Transition the body from its previous height to the new tab's height
  // instead of snapping, so content below the tabs doesn't jump.
  animateBodyHeight(body, fromHeight) {
    if (!body || !fromHeight) {
      return;
    }
    const view = this.tabs.ownerDocument.defaultView;
    const toHeight = body.getBoundingClientRect().height;
    if (Math.abs(toHeight - fromHeight) < 1 || view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    body.style.boxSizing = 'border-box';
    body.style.overflow = 'hidden';
    body.style.height = `${fromHeight}px`;
    // Force a reflow so the start height is committed before transitioning.
    body.getBoundingClientRect();
    body.style.transition = `height ${this.settings.heightTransitionDuration}ms ease`;
    body.style.height = `${toHeight}px`;
    const onEnd = event => {
      if (event && event.target !== body) {
        return;
      }
      this.resetBodyHeight(body);
    };
    this.bodyTransitionEnd = onEnd;
    body.addEventListener('transitionend', onEnd);
    // Fallback in case transitionend doesn't fire (e.g. hidden tab).
    this.bodyTransitionTimeout = setTimeout(onEnd, this.settings.heightTransitionDuration + 50);
  }
  resetBodyHeight(body) {
    if (!body) {
      return;
    }
    clearTimeout(this.bodyTransitionTimeout);
    if (this.bodyTransitionEnd) {
      body.removeEventListener('transitionend', this.bodyTransitionEnd);
      this.bodyTransitionEnd = null;
    }
    body.style.transition = '';
    body.style.height = '';
    body.style.overflow = '';
    body.style.boxSizing = '';
  }

  // Re-pin the element every frame while the body height transitions (the
  // title moves with it when the menu sits below/after the body). Browser
  // scroll anchoring is suspended meanwhile, as it would shift the page by
  // the height delta and fight the pinning.
  keepInViewport(element, previousTop) {
    const doc = this.tabs.ownerDocument;
    const view = doc.defaultView;
    const root = doc.documentElement;
    this.stopKeepInViewport();
    this.pinnedOverflowAnchor = root.style.overflowAnchor;
    root.style.overflowAnchor = 'none';
    const pin = () => {
      const shift = element.getBoundingClientRect().top - previousTop;
      if (Math.abs(shift) >= 1) {
        view.scrollBy(0, shift);
      }
      this.pinFrame = view.requestAnimationFrame(pin);
    };
    // Let the user take over scrolling immediately.
    this.stopPinOnScroll = () => this.stopKeepInViewport();
    view.addEventListener('wheel', this.stopPinOnScroll, {
      passive: true
    });
    view.addEventListener('touchstart', this.stopPinOnScroll, {
      passive: true
    });
    this.pinTimeout = setTimeout(() => this.stopKeepInViewport(), this.settings.heightTransitionDuration + 100);
    pin();
  }
  stopKeepInViewport() {
    if (!this.stopPinOnScroll) {
      return;
    }
    const doc = this.tabs.ownerDocument;
    const view = doc.defaultView;
    view.cancelAnimationFrame(this.pinFrame);
    clearTimeout(this.pinTimeout);
    view.removeEventListener('wheel', this.stopPinOnScroll);
    view.removeEventListener('touchstart', this.stopPinOnScroll);
    this.stopPinOnScroll = null;
    doc.documentElement.style.overflowAnchor = this.pinnedOverflowAnchor;
  }
  isActiveTab(tabIndex) {
    const {
      activeTitle
    } = this.settings.classes;
    const tabTitle = this.elements.tabTitles.find(tab => tab.getAttribute('data-tab') === tabIndex);
    return tabTitle && tabTitle.classList.contains(activeTitle);
  }
  deactivateAllTabs() {
    this.elements.tabTitles.forEach(tabTitle => {
      const tabIndex = tabTitle.getAttribute('data-tab');
      this.deactivateTab(tabIndex);
    });
  }
  deactivateTab(tabIndex) {
    const {
      activeTitle,
      activeContent
    } = this.settings.classes;
    const tabTitle = this.elements.tabTitles.find(tab => tab.getAttribute('data-tab') === tabIndex);
    const tabContent = this.elements.tabContents.find(tab => tab.getAttribute('data-tab-id') === tabIndex);
    if (tabTitle) {
      tabTitle.classList.remove(activeTitle);
    }
    if (tabContent) {
      tabContent.classList.remove(activeContent);
      tabContent.style.display = 'none';
    }
  }
  activateTab(tabIndex) {
    if (tabIndex === null) {
      return;
    }
    const {
      activeTitle,
      activeContent
    } = this.settings.classes;
    const tabTitle = this.elements.tabTitles.find(tab => tab.getAttribute('data-tab') === tabIndex);
    this.deactivateAllTabs();
    const tabContent = this.elements.tabContents[tabIndex];
    const progressBar = this.elements.tabTitles[tabIndex].querySelector(this.settings.selectors.progressBar);
    if (tabTitle) {
      tabTitle.classList.add(activeTitle);
    }
    if (tabTitle) {
      tabContent.classList.add(activeContent);
      tabContent.style.display = 'block';
    }
    this.startProgressBar(progressBar);
  }
  removeListeners() {
    this.stopKeepInViewport();
    this.eventListeners.forEach(({
      element,
      handler
    }) => {
      element.removeEventListener('click', handler);
      element.removeEventListener('mouseenter', handler);
    });
    this.eventListeners = [];
  }
  defaultActiveTab() {
    const {
      initialOpen
    } = this.settings;
    const {
      activeTitle,
      activeContent
    } = this.settings.classes;
    const checkActiveTitle = this.elements.tabTitles.findIndex(tab => tab.classList.contains(activeTitle));
    const checkActiveContent = this.elements.tabContents.findIndex(tab => tab.classList.contains(activeContent));
    if (initialOpen > 0 && checkActiveTitle === -1 || initialOpen > 0 && checkActiveContent === -1) {
      this.activateTab((initialOpen - 1).toString());
    }
  }
  // Add this method to handle progress bar animation
  startProgressBar(progressBar) {
    if (!progressBar) {
      return;
    }
    clearInterval(this.progressInterval);
    progressBar.style.width = `0%`;
    let progress = 0;
    this.progressInterval = setInterval(() => {
      progress += 1;
      progressBar.style.width = `${progress}%`;
      if (progress >= 100) {
        clearInterval(this.progressInterval);
      }
    }, this.settings.activeDuration / 100);
  }
  startAutoChange() {
    this.autoChangeInterval = setInterval(() => {
      const activeTabIndex = this.getActiveTabIndex();
      const nextTabIndex = (activeTabIndex + 1) % this.elements.tabTitles.length;
      this.changeActiveTab(nextTabIndex.toString());
    }, this.settings.activeDuration);
  }
  startScrollChange() {
    const onScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight;
      let activatedTabIndex = null;
      this.elements.tabTitles.forEach((tabTitle, index) => {
        const tabTop = tabTitle.getBoundingClientRect().top + window.scrollY;
        if (scrollPosition > tabTop) {
          activatedTabIndex = index;
        }
      });
      if (activatedTabIndex !== null) {
        this.changeActiveTab(activatedTabIndex.toString());
      }
    };
    window.addEventListener('scroll', onScroll);
    this.eventListeners.push({
      element: window,
      handler: onScroll
    });
  }
  getActiveTabIndex() {
    const {
      activeTitle
    } = this.settings.classes;
    const activeTab = this.elements.tabTitles.findIndex(tab => tab.classList.contains(activeTitle));
    return activeTab !== -1 ? activeTab : 0;
  }
  stopAutoChange() {
    if (this.autoChangeInterval) {
      clearInterval(this.autoChangeInterval);
      this.autoChangeInterval = null;
    }
  }
  handleVisibilityChange() {
    if (document.hidden) {
      this.stopAutoChange();
    } else if (this.editor === false && this.settings.autoChange) {
      this.startAutoChange();
    }
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ABlocksTabs);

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
/*!*********************************!*\
  !*** ./src/blocks/tabs/view.js ***!
  \*********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _tabs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./tabs */ "./src/blocks/tabs/tabs.js");
/* harmony import */ var _Utils_init_once__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @Utils/init-once */ "./src/utils/init-once.js");


function initializeTabs() {
  (0,_Utils_init_once__WEBPACK_IMPORTED_MODULE_1__["default"])(document.querySelectorAll('.ablocks-block-tabs'), element => {
    new _tabs__WEBPACK_IMPORTED_MODULE_0__["default"](element, false);
  }, 'ablocksTabsInit');
}
document.addEventListener('DOMContentLoaded', () => {
  initializeTabs();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map