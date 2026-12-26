/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/menu-child-mega/full-width.js"
/*!**************************************************!*\
  !*** ./src/blocks/menu-child-mega/full-width.js ***!
  \**************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FULL_WIDTH_CLASS: () => (/* binding */ FULL_WIDTH_CLASS),
/* harmony export */   clearFullWidthMegaMenu: () => (/* binding */ clearFullWidthMegaMenu),
/* harmony export */   fitFullWidthMegaMenu: () => (/* binding */ fitFullWidthMegaMenu)
/* harmony export */ });
/**
 * Full-width mega menu panels.
 *
 * The panel is absolutely positioned against whatever positioned ancestor the
 * header happens to have, so CSS alone cannot know how far that box sits from
 * the window edge. This measures the panel and stores, in custom properties
 * that style.css applies to .ablocks-menu-child-mega--full-width:
 *
 * - --ablocks-mega-menu-left / -width: where the panel goes (the window,
 *   less the panel's own horizontal margins).
 * - --ablocks-mega-menu-inner-width: its width inside the borders, which the
 *   Content Width gutters are worked out from (styling.js).
 * - --ablocks-mega-menu-content-left / -right: the gutters that line the
 *   content up with the menu's container, used when Content Width is empty.
 *
 * Without them the panel keeps the default left: 0 / width: 100% and no gutters.
 */

const FULL_WIDTH_CLASS = 'ablocks-menu-child-mega--full-width';
const PROPERTIES = ['--ablocks-mega-menu-left', '--ablocks-mega-menu-width', '--ablocks-mega-menu-inner-width', '--ablocks-mega-menu-content-left', '--ablocks-mega-menu-content-right'];
const clearFullWidthMegaMenu = panel => {
  PROPERTIES.forEach(property => panel?.style.removeProperty(property));
};
const px = value => parseFloat(value) || 0;

/**
 * The box the content lines up with by default: the content box of the
 * element that holds the menu (a header row, a boxed container, a theme
 * layout wrapper…).
 *
 * @param {HTMLElement} panel The .ablocks-menu-child-mega element.
 */
const getMenuContainerBox = panel => {
  const holder = panel.closest('.ablocks-block--menu')?.parentElement;
  if (!holder) {
    return null;
  }
  const style = holder.ownerDocument.defaultView.getComputedStyle(holder);
  const rect = holder.getBoundingClientRect();
  return {
    left: rect.left + px(style.borderLeftWidth) + px(style.paddingLeft),
    right: rect.right - px(style.borderRightWidth) - px(style.paddingRight)
  };
};

/**
 * Places a full-width panel.
 *
 * @param {HTMLElement} panel The .ablocks-menu-child-mega element.
 * @return {?{contentWidth: number}} The width the panel's content gets, or
 * null when the panel is not a full-width dropdown here.
 */
const fitFullWidthMegaMenu = panel => {
  const doc = panel?.ownerDocument;
  const view = doc?.defaultView;
  if (!view) {
    return null;
  }
  const style = view.getComputedStyle(panel);
  // Inside the hamburger panel the mega menu is static and already fills
  // the panel; a hidden (display: none) panel has nothing to measure.
  if (style.position !== 'absolute' || !panel.getClientRects().length) {
    clearFullWidthMegaMenu(panel);
    return null;
  }

  // The editor canvas when it is not an iframe, the viewport otherwise.
  const canvas = panel.closest('.editor-styles-wrapper');
  const bounds = canvas ? {
    left: canvas.getBoundingClientRect().left + canvas.clientLeft,
    width: canvas.clientWidth
  } : {
    left: 0,
    width: doc.documentElement.clientWidth
  };

  // The panel's own horizontal margins inset it from the window edges.
  const marginLeft = px(style.marginLeft);
  const marginRight = px(style.marginRight);
  const left = bounds.left + marginLeft;
  const width = Math.max(0, bounds.width - marginLeft - marginRight);

  // Shifting `left` by the distance between the panel's edge and the target
  // edge lines them up, whatever the containing block or transform.
  const currentLeft = px(style.left);
  const offset = panel.getBoundingClientRect().left - left;
  const borderLeft = px(style.borderLeftWidth);
  const borderRight = px(style.borderRightWidth);
  const innerLeft = left + borderLeft;
  const innerRight = left + width - borderRight;
  const box = getMenuContainerBox(panel);
  const contentLeft = box ? Math.max(0, Math.min(box.left, innerRight) - innerLeft) : 0;
  const contentRight = box ? Math.max(0, innerRight - Math.max(box.right, innerLeft)) : 0;
  panel.style.setProperty('--ablocks-mega-menu-left', `${currentLeft - offset}px`);
  panel.style.setProperty('--ablocks-mega-menu-width', `${width}px`);
  panel.style.setProperty('--ablocks-mega-menu-inner-width', `${innerRight - innerLeft}px`);
  panel.style.setProperty('--ablocks-mega-menu-content-left', `${contentLeft}px`);
  panel.style.setProperty('--ablocks-mega-menu-content-right', `${contentRight}px`);

  // The padding resolves against the variables set above: the gutters plus
  // the panel's own padding. What is left is the width the content gets.
  const resolved = view.getComputedStyle(panel);
  return {
    contentWidth: Math.max(0, innerRight - innerLeft - px(resolved.paddingLeft) - px(resolved.paddingRight))
  };
};

/***/ },

/***/ "./src/blocks/menu/nav.js"
/*!********************************!*\
  !*** ./src/blocks/menu/nav.js ***!
  \********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _menu_child_mega_full_width__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../menu-child-mega/full-width */ "./src/blocks/menu-child-mega/full-width.js");

class ABlocksNav {
  constructor(element, isFrontend = false) {
    this.element = element;
    const menuDevice = element?.getAttribute('data-menu-device');
    this.menuDevice = menuDevice;
    this.mobileMenuPosition = element?.getAttribute('data-mobile-menu-position') || 'below-header';
    this.menu = element?.querySelector(`.ablocks-menu-${menuDevice}`);
    // Must run before the cloneNode() below: the clone (the mobile/tablet
    // panel) copies classes but not listeners, so marking after it would
    // leave the panel without the active item.
    this.markCurrentMenuItems(isFrontend);
    this.newMenu = this.menu?.cloneNode(true);
    this.mainMenu = this.newMenu?.querySelector('.ablocks-main-menu');
    this.initMenuTriggers(isFrontend);
    this.initMenuItems(isFrontend);
    this.initDesktopClickTrigger(isFrontend);
    this.initFullWidthMegaMenus(isFrontend);
    this.editorDiv = document?.querySelector('.interface-navigable-region.interface-interface-skeleton__content');
    this.menuLists = this.element.querySelectorAll('.ablocks-block--menu-item');
  }
  /**
   * Mark the menu items whose own link points to the current page as active.
   * The click handler only lives in memory, so a same-tab link click would
   * otherwise lose the active state when the linked page loads. Frontend only.
   *
   * @param {boolean} isFrontend Whether the menu is rendered on the frontend.
   */
  markCurrentMenuItems(isFrontend) {
    if (!isFrontend || !this.element) {
      return;
    }
    const current = window.location;
    const trimSlash = path => path.replace(/\/+$/, '');
    this.element.querySelectorAll('.ablocks-block--menu-item').forEach(item => {
      // The item's own label link (not a link inside its panel).
      const link = Array.from(item.children).find(child => child.classList?.contains('ablocks-menu-item__link'));
      const href = link?.getAttribute('href')?.trim();
      if (!href || href.startsWith('#') || !/^https?:$/.test(link.protocol)) {
        return;
      }
      if (link.origin === current.origin && trimSlash(link.pathname) === trimSlash(current.pathname) && link.search === current.search && (!link.hash || link.hash === current.hash)) {
        item.classList.add('ablocks-block--menu-item-active');
      }
    });
  }
  initMenuTriggers(isFrontend) {
    const toggleButton = this.element?.querySelector(`.ablocks-menu-${this.menuDevice}__trigger`);
    this.toggleButton = toggleButton;
    toggleButton?.addEventListener('click', () => this.toggleMenu(isFrontend));
  }
  initMenuItems(isFrontend) {
    if (!isFrontend || !this.mainMenu) {
      return;
    }
    const menuItems = this.mainMenu?.querySelectorAll('.ablocks-menu-item');
    menuItems.forEach(menuItem => {
      menuItem?.addEventListener('click', event => {
        event.stopPropagation();
        this.toggleMenuItem(menuItem, event);
      });
    });
  }
  toggleMenuItem(menuItem, event) {
    if (!event.target.closest('.ablocks-menu-child-mega')) {
      menuItem.classList.toggle('ablocks-sub-menu--active');
    }
  }
  toggleMenu = isFrontend => {
    const newMenu = this.newMenu;
    if (!isFrontend) {
      this.menu.classList.toggle(`ablocks-menu-${this.menuDevice}--active`);
    }
    newMenu.style.position = 'absolute';
    if (this.mobileMenuPosition === 'overlay-header') {
      // Legacy placement: anchor to the trigger button's own box.
      const toggleButtonRect = this.toggleButton.getBoundingClientRect();
      newMenu.style.top = `${toggleButtonRect.bottom + window.scrollY}px`;
      newMenu.style.right = `${window.innerWidth - toggleButtonRect.right}px`;
    } else {
      // Default placement: anchor to the bottom of the row containing
      // the trigger (the block's parent element) so the panel opens
      // below the whole header instead of over taller siblings (e.g. a
      // logo) sharing the same row. Falls back to the trigger button if
      // the block has no parent at toggle time.
      const anchorElement = this.element?.parentElement || this.toggleButton;
      const anchorRect = anchorElement.getBoundingClientRect();
      newMenu.style.top = `${anchorRect.bottom + window.scrollY}px`;
    }
    newMenu.classList.add('ablocks-menu--outside');
    newMenu?.classList.toggle(`ablocks-menu-${this.menuDevice}--active`);
    if (isFrontend) {
      document.body.appendChild(newMenu);
    }
  };
  toggleSubMenu(subMenu) {
    subMenu.classList.toggle('ablocks-menu-child-sub--active');
  }
  toggleMegaMenu(megaMenu, event) {
    if (!event.target.closest('.ablocks-menu-child-mega--active')) {
      megaMenu.classList.toggle('ablocks-menu-child-mega--active');
    }
  }
  handleListClick(event) {
    const button = event.target.closest('.ablocks-block--menu-item');
    if (!button) {
      return;
    }
    this.menuLists.forEach(el => el.classList.remove('ablocks-block--menu-item-active'));
    button.classList.add('ablocks-block--menu-item-active');
  }
  init() {
    this.menuLists.forEach(button => {
      button.addEventListener('click', e => {
        this.handleListClick(e);
      });
    });
  }

  /**
   * Open sub-menus / mega-menus on click instead of hover, when the menu opts
   * in via data-submenu-trigger="click". Frontend only; hover mode is untouched.
   */
  initDesktopClickTrigger(isFrontend) {
    if (!isFrontend || this.element?.getAttribute('data-submenu-trigger') !== 'click') {
      return;
    }
    const root = this.element;
    this.clickItems = [];
    root.querySelectorAll('.ablocks-menu-item').forEach(item => {
      // Only items that actually own a sub-menu / mega-menu panel.
      const hasPanel = Array.from(item.children).some(child => child.classList && (child.classList.contains('ablocks-menu-child-sub') || child.classList.contains('ablocks-menu-child-mega')));
      if (!hasPanel) {
        return;
      }

      // The item's own label link (not a link inside its panel).
      const link = Array.from(item.querySelectorAll('.ablocks-menu-item__link, a')).find(el => el.closest('.ablocks-menu-item') === item);
      if (!link) {
        return;
      }
      this.clickItems.push(item);
      link.setAttribute('aria-haspopup', 'true');
      link.setAttribute('aria-expanded', 'false');
      const openSubmenu = event => {
        // Parent with a panel opens the panel instead of navigating.
        event.preventDefault();
        event.stopPropagation();
        const willOpen = !item.classList.contains('ablocks-submenu-open');
        this.closeSiblingSubmenus(item);
        item.classList.toggle('ablocks-submenu-open', willOpen);
        link.setAttribute('aria-expanded', String(willOpen));
      };
      link.addEventListener('click', openSubmenu);

      // The dropdown icon is a sibling of the link (not a descendant),
      // so it needs the SAME handler bound directly to receive clicks.
      const dropdownIcon = Array.from(item.children).find(child => child.classList && child.classList.contains('ablocks-menu-item__dropdown-icon'));
      dropdownIcon?.addEventListener('click', openSubmenu);
    });
    if (!this.clickItems.length) {
      return;
    }

    // Close when clicking outside the menu.
    document.addEventListener('click', event => {
      if (!root.contains(event.target)) {
        this.closeAllSubmenus();
      }
    });

    // Close on Escape.
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        this.closeAllSubmenus();
      }
    });
  }

  /**
   * Stretch full-width mega menus to the window edges. Measured again before
   * each opening, since the header can move after load (fonts, sticky
   * headers), and on resize. Frontend only; the editor measures in render.js.
   *
   * @param {boolean} isFrontend Whether the menu is rendered on the frontend.
   */
  initFullWidthMegaMenus(isFrontend) {
    if (!isFrontend || !this.element) {
      return;
    }
    const panels = this.element.querySelectorAll(`.${_menu_child_mega_full_width__WEBPACK_IMPORTED_MODULE_0__.FULL_WIDTH_CLASS}`);
    if (!panels.length) {
      return;
    }
    const fitAll = () => panels.forEach(_menu_child_mega_full_width__WEBPACK_IMPORTED_MODULE_0__.fitFullWidthMegaMenu);
    panels.forEach(panel => {
      const fit = () => (0,_menu_child_mega_full_width__WEBPACK_IMPORTED_MODULE_0__.fitFullWidthMegaMenu)(panel);
      panel.parentElement?.addEventListener('pointerenter', fit);
      panel.parentElement?.addEventListener('focusin', fit);
    });
    let frame = 0;
    window.addEventListener('resize', () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(fitAll);
    });
    window.addEventListener('load', fitAll);
    fitAll();
  }
  closeSubmenu(item) {
    item.classList.remove('ablocks-submenu-open');
    const link = Array.from(item.querySelectorAll('.ablocks-menu-item__link, a')).find(el => el.closest('.ablocks-menu-item') === item);
    link?.setAttribute('aria-expanded', 'false');
  }
  closeSiblingSubmenus(item) {
    const parentList = item.parentElement;
    if (!parentList) {
      return;
    }
    Array.from(parentList.children).forEach(sibling => {
      if (sibling !== item && sibling.classList?.contains('ablocks-submenu-open')) {
        this.closeSubmenu(sibling);
      }
    });
  }
  closeAllSubmenus() {
    (this.clickItems || []).forEach(item => this.closeSubmenu(item));
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ABlocksNav);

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
  !*** ./src/blocks/menu/view.js ***!
  \*********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _nav__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./nav */ "./src/blocks/menu/nav.js");

function initializeMenu() {
  const menuElements = document.querySelectorAll('.ablocks-block--menu');
  menuElements.forEach(element => {
    const nav = new _nav__WEBPACK_IMPORTED_MODULE_0__["default"](element, true);
    nav.init();
  });
}

// Initialize counters when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  initializeMenu();
});
})();

/******/ })()
;
//# sourceMappingURL=view.js.map