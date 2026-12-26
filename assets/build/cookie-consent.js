/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/cookie-consent/frontend.scss"
/*!******************************************!*\
  !*** ./src/cookie-consent/frontend.scss ***!
  \******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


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
  !*** ./src/cookie-consent/index.js ***!
  \*************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _frontend_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./frontend.scss */ "./src/cookie-consent/frontend.scss");
/**
 * The client half of the cookie-consent addon.
 *
 * The server renders one document for every visitor — banner included, hidden —
 * because a page cache stores one document per URL and a PHP-side branch on the
 * consent cookie would serve the first visitor's choice to everyone behind
 * them. So all of the deciding happens here.
 *
 * Deliberately vanilla and dependency-free. This script runs on every page view
 * of the site, it has to run before the visitor can do anything meaningful, and
 * it is the one script a consent manager must never gate — so it should be a
 * couple of kilobytes, not a framework.
 */

const config = window.ABlocksConsentConfig || {};
const ROOT_ID = 'ablocks-consent';
const PREFS_ID = 'ablocks-consent-prefs';
const EVENT = 'ablocks/consent/change';

// What Tab can land on inside the preferences dialog. Kept here rather than
// inline so the trap and the initial focus agree on what counts.
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/* -------------------------------------------------------------------------- */
/* Cookie                                                                     */
/* -------------------------------------------------------------------------- */

const readCookie = name => {
  const found = document.cookie.split(';').map(part => part.trim()).find(part => part.indexOf(name + '=') === 0);
  return found ? found.slice(name.length + 1) : null;
};
const writeCookie = (name, value, days) => {
  // A null lifetime means a session cookie — no `expires` at all, so the
  // browser drops it when it closes. That is the right shape for "asked and
  // not answered": it stops the nagging for this visit without pretending a
  // decision was made that outlives it.
  const expires = null === days ? '' : '; expires=' + new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();

  // `Lax` rather than `Strict`: a visitor arriving from a search result or a
  // newsletter must not be asked again because they came through a link.
  document.cookie = name + '=' + encodeURIComponent(value) + expires + '; path=/; SameSite=Lax' + (window.location.protocol === 'https:' ? '; Secure' : '');
};

/**
 * The marker that says the banner was closed without being answered.
 *
 * Deliberately a second cookie rather than a flag on the consent cookie. The
 * consent cookie means "this is what they decided", and everything that reads
 * it treats it that way; a dismissal is the absence of a decision, and writing
 * it into the same place would make every reader have to know the difference.
 *
 * @return {string} Cookie name.
 */
const dismissCookie = () => config.cookie + '_dismissed';
const isDismissed = () => '1' === readCookie(dismissCookie());
const markDismissed = () => writeCookie(dismissCookie(), '1', config.dismissDays > 0 ? config.dismissDays : null);
const clearDismissed = () => {
  if (isDismissed()) {
    writeCookie(dismissCookie(), '', -1);
  }
};

/**
 * A random, opaque id. It identifies a decision, not a person — which is the
 * whole reason the stored record can be useful without being a visitor log.
 *
 * @return {string} The id.
 */
const newConsentId = () => {
  const bytes = new Uint8Array(16);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Parse one cookie's contents into a decision, or null.
 *
 * @param {string} name Cookie name.
 * @return {Object|null} The decision.
 */
const parseConsent = name => {
  const raw = name ? readCookie(name) : null;
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch (e) {
    return null;
  }
};

/**
 * Carry a decision across a cookie rename.
 *
 * Renaming the consent cookie in settings would otherwise make every decision
 * already given unreadable: the banner would come back for the entire
 * audience, and the old cookie would sit in their browser until its own
 * expiry with nothing left that reads it. So the server remembers the previous
 * name for one hop, and the first page view after a rename moves the decision
 * over and expires the old one.
 *
 * @return {Object|null} The decision, if one was carried across.
 */
const adoptRenamedCookie = () => {
  const saved = parseConsent(config.cookiePrev);
  if (!saved) {
    return null;
  }
  writeCookie(config.cookie, JSON.stringify(saved), config.days);
  // Expire the old one rather than leaving it behind: a stale consent cookie
  // nothing reads is exactly the kind of thing a consent manager should not
  // be leaving in people's browsers.
  writeCookie(config.cookiePrev, '', -1);
  return saved;
};

/**
 * The stored decision, or null when there is nothing usable.
 *
 * A decision made against an older policy version does not count. That is the
 * point of the version: when what is being consented to changes, the previous
 * agreement is no longer an agreement to this.
 *
 * @return {Object|null} The decision.
 */
const readConsent = () => {
  const saved = parseConsent(config.cookie) || (config.cookiePrev ? adoptRenamedCookie() : null);
  if (!saved) {
    return null;
  }

  // Compared as numbers: a cookie written by an earlier build may hold the
  // version as a string, and a strict mismatch there would silently re-ask
  // every returning visitor.
  if (Number(saved.v) !== Number(config.version) || !Array.isArray(saved.c)) {
    return null;
  }
  if (config.reconsentDays > 0 && saved.t) {
    const age = (Date.now() / 1000 - saved.t) / 86400;
    if (age > config.reconsentDays) {
      return null;
    }
  }
  return saved;
};

/* -------------------------------------------------------------------------- */
/* Applying a decision                                                        */
/* -------------------------------------------------------------------------- */

const lockedSlugs = () => (config.categories || []).filter(category => category.locked).map(category => category.slug);
const refusableSlugs = () => (config.categories || []).filter(category => !category.locked).map(category => category.slug);

/**
 * Whether the browser is sending Global Privacy Control.
 *
 * @return {boolean} True when GPC is on and the site honours it.
 */
const gpcActive = () => !!config.respectGpc && window.navigator.globalPrivacyControl === true;

/**
 * What "Accept all" grants.
 *
 * Under GPC the visitor has already refused having their data sold or
 * shared, which is what marketing is. A blanket Accept does not override a
 * signal they set deliberately; ticking Marketing in the preferences, or
 * allowing one embed, still does — that is a specific choice.
 *
 * @return {Array} Category slugs.
 */
const acceptAllSlugs = () => refusableSlugs().filter(slug => !(gpcActive() && slug === 'marketing'));

/**
 * Delete one cookie wherever it may have been set.
 *
 * A tag sets its cookie on whatever domain it chooses — the bare host, the
 * registrable domain with a leading dot — and a cookie is only removed by
 * naming the same domain and path it was written with. So every candidate
 * is tried.
 *
 * @param {string} name Cookie name.
 */
const expireCookie = name => {
  const parts = window.location.hostname.split('.');
  const domains = [''];
  for (let i = 0; i < parts.length - 1; i++) {
    const domain = parts.slice(i).join('.');
    domains.push(domain, '.' + domain);
  }
  domains.forEach(domain => {
    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (domain ? '; domain=' + domain : '');
  });
};

/**
 * Remove what a withdrawn category left behind.
 *
 * @param {Array} slugs Categories that were granted and now are not.
 */
const purgeCookies = slugs => {
  const patterns = [];
  (config.categories || []).forEach(category => {
    if (slugs.indexOf(category.slug) > -1) {
      (category.cookies || []).forEach(name => patterns.push(name));
    }
  });
  if (!patterns.length) {
    return;
  }
  const present = document.cookie.split(';').map(part => part.split('=')[0].trim()).filter(Boolean);
  present.forEach(name => {
    const hit = patterns.some(pattern => pattern.slice(-1) === '*' ? name.indexOf(pattern.slice(0, -1)) === 0 : name === pattern);
    if (hit) {
      expireCookie(name);
    }
  });
};

/**
 * Turn a gated `<script type="text/plain">` back into a running script.
 *
 * Replaced in place rather than appended to the body, so a tag that was
 * written into `<head>` for a reason still runs from `<head>`, and relative
 * order between released scripts is the order the author wrote.
 *
 * @param {HTMLScriptElement} node The gated script.
 */
const release = node => {
  const script = document.createElement('script');
  Array.from(node.attributes).forEach(attribute => {
    if (attribute.name === 'type' || attribute.name === 'data-ablocks-consent' || attribute.name === 'data-ablocks-type') {
      return;
    }
    script.setAttribute(attribute.name, attribute.value);
  });
  const originalType = node.getAttribute('data-ablocks-type');
  // `module` is not interchangeable with a classic script, so a type that was
  // there before gating has to come back.
  if (originalType && originalType !== 'text/plain') {
    script.type = originalType;
  }
  if (!script.src) {
    script.text = node.textContent;
  } else {
    // Dynamically created scripts default to async, which would let a tag
    // overtake one it depends on. This restores document order.
    script.async = false;
  }
  node.parentNode.insertBefore(script, node);
  node.parentNode.removeChild(node);
  return script;
};

/**
 * Give an element back the source that was taken from it.
 *
 * Used for tracking pixels, which were left in place with `src` renamed. There
 * is nothing to rebuild — the element never moved and never had anything else
 * changed, so restoring the attribute is the entire operation.
 *
 * @param {Element} node The gated element.
 */
const restoreSrc = node => {
  const src = node.getAttribute('data-ablocks-src');
  node.removeAttribute('data-ablocks-src');
  node.removeAttribute('data-ablocks-consent');
  if (src) {
    node.setAttribute('src', src);
  }
};

/**
 * Put the original embed back where its consent card is standing.
 *
 * The markup comes back verbatim from the attribute it was parked in, so what
 * the author wrote is what runs — no attempt is made to rebuild an iframe from
 * remembered parts, which is where this would otherwise start losing
 * `allowfullscreen`, titles and loading hints.
 *
 * @param {Element} node The placeholder.
 */
const restoreEmbed = node => {
  const html = node.getAttribute('data-ablocks-embed-html');
  if (!html || !node.parentNode) {
    return;
  }
  const template = document.createElement('template');
  template.innerHTML = html;
  node.parentNode.replaceChild(template.content, node);
};

/**
 * Release everything whose category is now granted.
 *
 * Three shapes, one rule. Scripts were neutralised by their type, pixels by
 * their source, embeds by being replaced outright — and each goes back the way
 * it came.
 *
 * @param {Array} granted Granted category slugs.
 */
const releaseScripts = granted => {
  const allowed = node => granted.indexOf(node.getAttribute('data-ablocks-consent')) > -1;

  // One at a time, in document order. A released external script loads
  // asynchronously while a released inline one runs the moment it is
  // inserted, so releasing them all at once would run `lib.init()` before
  // `lib.js` has arrived. Each external script is waited for — briefly, so
  // one slow host cannot hold the rest back forever — before the next.
  const queue = Array.from(document.querySelectorAll('script[type="text/plain"][data-ablocks-consent]')).filter(allowed);
  const next = () => {
    const node = queue.shift();
    if (!node || !node.parentNode) {
      if (queue.length) {
        next();
      }
      return;
    }
    const script = release(node);
    if (!script || !script.src) {
      next();
      return;
    }
    let done = false;
    const proceed = () => {
      if (!done) {
        done = true;
        next();
      }
    };
    script.addEventListener('load', proceed);
    script.addEventListener('error', proceed);
    window.setTimeout(proceed, 3000);
  };
  next();
  Array.from(document.querySelectorAll('[data-ablocks-consent][data-ablocks-src]')).forEach(node => {
    if (allowed(node)) {
      restoreSrc(node);
    }
  });
  Array.from(document.querySelectorAll('.ablocks-consent-embed[data-ablocks-consent]')).forEach(node => {
    if (allowed(node)) {
      restoreEmbed(node);
    }
  });
};

/**
 * Tell Google what changed.
 *
 * The denied defaults were already set inline in `<head>`, before any tag
 * loaded — that ordering is the part that matters, and it is not this script's
 * job. All that is left here is the update.
 *
 * @param {Array} granted Granted category slugs.
 */
const updateConsentMode = granted => {
  if (!config.consentMode || typeof window.gtag !== 'function') {
    return;
  }
  const signals = config.signals || {};
  const update = {};
  Object.keys(signals).forEach(category => {
    const state = granted.indexOf(category) > -1 ? 'granted' : 'denied';
    signals[category].forEach(signal => {
      update[signal] = state;
    });
  });

  // The block in <head> already reads the cookie and sends an update, so on a
  // page view where nothing has changed this would be an identical second
  // push. Harmless to Google, but a `consent update` is a signal other tags
  // can key off, and sending the same one twice is noise.
  const serialised = JSON.stringify(update);
  if (Object.keys(update).length && serialised !== JSON.stringify(window.ABlocksConsentSignals || null)) {
    window.gtag('consent', 'update', update);

    // Redaction was switched on in <head> alongside the denied defaults.
    // It is wanted only while ads are refused: left on after a grant it
    // would quietly degrade the very reporting the visitor agreed to.
    if (config.consentModeAds && update.ad_storage) {
      window.gtag('set', 'ads_data_redaction', update.ad_storage !== 'granted');
    }
    window.ABlocksConsentSignals = update;
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'ablocks_consent_update',
    ablocksConsent: granted.join(',')
  });
};

/**
 * @param {Array} granted Granted category slugs.
 */
const apply = granted => {
  releaseScripts(granted);
  updateConsentMode(granted);

  // A CSS/JS hook for anything the site wants to do itself — showing a
  // placeholder in place of a blocked embed, most usefully.
  const root = document.documentElement;
  (config.categories || []).forEach(category => {
    root.classList.toggle('ablocks-consent-' + category.slug, granted.indexOf(category.slug) > -1);
  });
  root.classList.add('ablocks-consent-decided');
  document.dispatchEvent(new CustomEvent(EVENT, {
    detail: {
      granted
    }
  }));
};

/* -------------------------------------------------------------------------- */
/* Recording                                                                  */
/* -------------------------------------------------------------------------- */

const record = (consentId, granted, decision) => {
  if (!config.record || !config.endpoint) {
    return;
  }
  const payload = JSON.stringify({
    consent_id: consentId,
    categories: granted,
    decision,
    page_url: window.location.pathname
  });

  // `keepalive` so a decision made on the way out of the page still arrives.
  // A failure here is not surfaced: the visitor's choice is already in their
  // cookie and already applied, and nothing they do next depends on this.
  try {
    window.fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: payload,
      keepalive: true
    });
  } catch (e) {}
};

/* -------------------------------------------------------------------------- */
/* UI                                                                         */
/* -------------------------------------------------------------------------- */

class Banner {
  constructor(root) {
    this.root = root;
    this.panel = root.querySelector('.ablocks-consent__panel');
    this.main = root.querySelector('.ablocks-consent__main');

    // The preferences are either a second panel inside the banner or a
    // dialog of their own. The server prints one shape or the other, never
    // both, so the presence of the dialog is the whole of the question.
    this.prefsModal = document.getElementById(PREFS_ID);
    this.prefs = (this.prefsModal || root).querySelector('.ablocks-consent__prefs');
    this.reopenButton = document.querySelector('.ablocks-consent-reopen');

    // Set while the dialog is open with no banner behind it — a visitor
    // who came back through the floating button rather than one who has
    // not answered yet. Closing has to put back what it took away.
    this.standalone = false;
    this.lastFocus = null;
    this.onModalKeydown = this.onModalKeydown.bind(this);
    this.bind();
  }
  bind() {
    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-ablocks-consent-action]');
      if (!trigger) {
        return;
      }
      event.preventDefault();
      this.act(trigger.getAttribute('data-ablocks-consent-action'), trigger);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') {
        return;
      }
      if (this.prefsOpen()) {
        this.closePrefs();
        return;
      }
      // Escape backs out of the banner only where a close button is
      // offered anyway. Without one, dismissing without choosing is not
      // one of the options, and a key that silently made it one would be
      // a worse version of the button.
      if (config.canClose && !this.root.hidden) {
        this.dismiss();
      }
    });
  }

  /**
   * Keep Tab inside the dialog while it is open.
   *
   * Only in modal mode. The inline panel is part of the banner and part of
   * the page's own tab order, and trapping there would strand the visitor.
   *
   * @param {KeyboardEvent} event The key press.
   */
  onModalKeydown(event) {
    if (event.key !== 'Tab' || !this.prefsModal || this.prefsModal.hidden) {
      return;
    }
    const focusable = Array.from(this.prefsModal.querySelectorAll(FOCUSABLE)).filter(node => node.offsetParent !== null);
    if (!focusable.length) {
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.prefsModal.ownerDocument.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
  act(action, trigger) {
    if (action === 'accept') {
      this.decide(acceptAllSlugs(), 'accept_all');
    } else if (action === 'reject') {
      this.decide([], 'reject_all');
    } else if (action === 'save') {
      this.decide(this.checkedCategories(), 'save');
    } else if (action === 'settings') {
      this.showPrefs();
    } else if (action === 'close-banner') {
      this.dismiss();
    } else if (action === 'close-prefs') {
      // Leaving the preferences is not a decision, so nothing is written
      // and the banner is still there to be answered.
      this.closePrefs();
    } else if (action === 'toggle-category') {
      this.toggleCategory(trigger);
    } else if (action === 'open') {
      this.open();
    } else if (action === 'load-embed') {
      // This one embed, this once. Nothing is written: the visitor asked
      // to see a video, which is not the same as agreeing to be tracked
      // on every page from now on, and recording it as though it were
      // would be the plugin putting words in their mouth.
      const card = trigger.closest('.ablocks-consent-embed');
      if (card) {
        restoreEmbed(card);
      }
    } else if (action === 'allow-embeds') {
      this.allowCategory(trigger);
    }
  }

  /**
   * Grant the category one embed belongs to, keeping every other answer.
   *
   * "Always allow YouTube" is a decision about marketing and nothing else,
   * so it is folded into whatever was already agreed rather than replacing
   * it — a visitor who had accepted analytics does not lose it by clicking
   * play.
   *
   * @param {HTMLElement} trigger The button inside the placeholder.
   */
  allowCategory(trigger) {
    const card = trigger.closest('.ablocks-consent-embed');
    if (!card) {
      return;
    }
    const category = card.getAttribute('data-ablocks-consent');
    const existing = readConsent();
    const granted = (existing && existing.c ? existing.c : []).slice();
    if (granted.indexOf(category) === -1) {
      granted.push(category);
    }
    this.decide(granted, 'embed_allow');
  }

  /**
   * Expand or collapse one category's description and cookie table.
   *
   * @param {HTMLElement} button The disclosure button.
   */
  toggleCategory(button) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) {
      return;
    }
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', open ? 'false' : 'true');
    panel.hidden = open;
    const item = button.closest('.ablocks-consent__cat');
    if (item) {
      item.classList.toggle('is-open', !open);
    }
  }
  checkedCategories() {
    return Array.from(this.prefs.querySelectorAll('[data-ablocks-consent-category]')).filter(input => input.checked).map(input => input.getAttribute('data-ablocks-consent-category'));
  }
  syncToggles(granted) {
    Array.from(this.prefs.querySelectorAll('[data-ablocks-consent-category]')).forEach(input => {
      input.checked = granted.indexOf(input.getAttribute('data-ablocks-consent-category')) > -1;
    });
  }
  decide(categories, decision) {
    const existing = readConsent();
    const consentId = existing && existing.id ? existing.id : newConsentId();
    const granted = lockedSlugs().concat(categories.filter(slug => refusableSlugs().indexOf(slug) > -1));
    writeCookie(config.cookie, JSON.stringify({
      id: consentId,
      v: Number(config.version),
      c: granted,
      t: Math.floor(Date.now() / 1000)
    }), config.days);

    // The question has been answered, so the "not answered yet" marker is
    // not just redundant, it is wrong. Leaving a stale cookie behind that
    // nothing reads is exactly what a consent manager should not do.
    clearDismissed();
    record(consentId, granted, decision);

    // A category taken back after it was granted. Its scripts are already
    // running on this page and nothing can unload them, and the cookies
    // they wrote would keep identifying the visitor on the next one. So
    // the cookies go, and the page reloads — the gating then holds the
    // scripts back the way it would for anyone who never agreed.
    const before = existing && existing.c ? existing.c : [];
    const withdrawn = before.filter(slug => granted.indexOf(slug) === -1 && refusableSlugs().indexOf(slug) > -1);
    if (withdrawn.length) {
      purgeCookies(withdrawn);
      this.hide();
      // Long enough for the record request to leave; `keepalive` lets
      // it finish after the page has gone.
      window.setTimeout(() => window.location.reload(), 150);
      return;
    }
    apply(granted);
    this.hide();
  }
  prefsOpen() {
    return this.prefsModal ? !this.prefsModal.hidden : !this.prefs.hidden;
  }

  /**
   * Close the preferences without deciding anything.
   *
   * @param {boolean} restoreFocus Whether to put focus back where it was.
   *                               False when the whole banner is going away
   *                               anyway, which would otherwise send focus to
   *                               a button that is about to be hidden.
   */
  closePrefs(restoreFocus = true) {
    // Read once and cleared here: `hide()` clears it before calling in, so
    // a decision that closes the whole banner does not also run the
    // teardown below and fight it over the floating button.
    const standalone = this.standalone;
    this.standalone = false;
    if (this.prefsModal) {
      this.prefsModal.classList.remove('is-visible');
      window.setTimeout(() => {
        this.prefsModal.hidden = true;
      }, 220);
      document.removeEventListener('keydown', this.onModalKeydown);
      if (restoreFocus && this.lastFocus && this.lastFocus.focus) {
        this.lastFocus.focus();
      }
      this.lastFocus = null;
    } else {
      this.prefs.hidden = true;
      this.main.hidden = false;
    }
    this.root.classList.remove('is-prefs-open');
    if (!standalone) {
      return;
    }

    // Nothing was behind the panel: the visitor came back through the
    // floating button to change something they had already decided. An
    // inline panel had to borrow the banner to appear at all, so the
    // banner goes with it — closing must not re-ask a question that has
    // been answered.
    if (!this.prefsModal) {
      this.root.classList.remove('is-visible');
      window.setTimeout(() => {
        this.root.hidden = true;
      }, 220);
    }
    if (this.reopenButton && config.reopen) {
      this.reopenButton.hidden = false;
    }
  }
  showPrefs() {
    const saved = readConsent();
    this.syncToggles(saved ? saved.c : []);
    if (this.prefsModal) {
      // The banner is deliberately left where it is. It is what the
      // visitor opened this from, and taking it away would make closing
      // the dialog look like the question had been withdrawn.
      this.lastFocus = this.prefsModal.ownerDocument.activeElement;
      this.prefsModal.hidden = false;
      window.requestAnimationFrame(() => {
        this.prefsModal.classList.add('is-visible');
      });
      document.addEventListener('keydown', this.onModalKeydown);
    } else {
      this.main.hidden = true;
      this.prefs.hidden = false;
    }
    this.root.classList.add('is-prefs-open');
    this.focusPrefs();
  }

  /**
   * Land focus somewhere sensible inside the preferences.
   *
   * The close button first: it is the way out, and a dialog that opens with
   * focus on a consent toggle reads as an invitation to flip it.
   */
  focusPrefs() {
    const target = this.prefs.querySelector('.ablocks-consent__close') || this.prefs.querySelector('[data-ablocks-consent-category]');
    if (target) {
      target.focus();
    }
  }
  show() {
    this.root.hidden = false;
    // The class is what the CSS transition keys off; setting it in the same
    // frame as `hidden = false` would mean no transition at all.
    window.requestAnimationFrame(() => {
      this.root.classList.add('is-visible');
    });
    if (this.reopenButton) {
      this.reopenButton.hidden = true;
    }
  }
  hide() {
    // Cleared before closing so the close does not also try to restore the
    // floating button; the line below owns that.
    this.standalone = false;

    // A dialog is its own element and has to be dismissed now, so it fades
    // alongside the banner rather than hanging there after it.
    if (this.prefsModal) {
      this.closePrefs(false);
    }
    this.root.classList.remove('is-visible');
    window.setTimeout(() => {
      this.root.hidden = true;
      // Inline preferences are inside the banner, so they are reset only
      // once it is out of sight. Doing it now would play the swap back
      // to the notice in front of the visitor who just answered it.
      if (!this.prefsModal) {
        this.closePrefs(false);
      }
    }, 220);
    if (this.reopenButton && config.reopen) {
      this.reopenButton.hidden = false;
    }
  }

  /**
   * Close the banner without answering it.
   *
   * This is not consent and it is not stored as consent. Under `dismiss`
   * nothing is granted, nothing is released and no record is written — a
   * short-lived marker just stops the banner being put in front of the
   * visitor again for now, and the floating button stays as the way back.
   * Under `reject` the same non-answer is written down as the refusal it
   * amounts to, so it survives the session.
   *
   * Either way every refusable category stays blocked, which is the only
   * reading of "did not accept" that an opt-in regime allows.
   */
  dismiss() {
    if ('reject' === config.closeAction) {
      this.decide([], 'reject_all');
      return;
    }
    markDismissed();
    this.hide();
  }

  /**
   * Reopening always lands on the preferences: someone who comes back is
   *  coming back to change something, not to read the banner again.
   */
  open() {
    // Opened with nothing else on screen — through the floating button, or
    // the shortcode on a page the visitor has already answered on. Closing
    // then has to return to that, which `closePrefs()` reads this for.
    this.standalone = this.root.hidden;

    // A dialog stands on its own. An inline panel is part of the banner and
    // has nowhere else to be, so the banner comes up to carry it — showing
    // the panel, never the notice.
    if (this.prefsModal && this.standalone) {
      if (this.reopenButton) {
        this.reopenButton.hidden = true;
      }
    } else {
      this.show();
    }
    this.showPrefs();
  }
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Borrow the page's heading font when the theme did not declare one.
 *
 * A block theme names its heading font in theme.json and the server prints it.
 * A classic theme only has it in its stylesheet, so the one reliable answer is
 * whatever a heading on this page actually renders with.
 *
 * @param {HTMLElement} root The banner.
 */
const adoptHeadingFont = root => {
  if (config.fontSource !== 'heading' || root.style.getPropertyValue('--ablocks-cc-font')) {
    return;
  }
  const heading = Array.from(document.querySelectorAll('h1, h2, h3')).find(node => !node.closest('.ablocks-consent'));
  if (!heading) {
    return;
  }
  const family = window.getComputedStyle(heading).fontFamily;
  [root, document.getElementById(PREFS_ID), document.querySelector('.ablocks-consent-reopen')].forEach(node => {
    if (node) {
      node.style.setProperty('--ablocks-cc-font', family);
    }
  });
};
const boot = () => {
  const root = document.getElementById(ROOT_ID);
  if (!root || !config.cookie) {
    return;
  }
  adoptHeadingFont(root);
  const banner = new Banner(root);
  const saved = readConsent();
  const showReopen = () => {
    if (config.reopen && banner.reopenButton) {
      banner.reopenButton.hidden = false;
    }
  };
  if (saved) {
    apply(saved.c);
    showReopen();
  } else {
    if (config.mode === 'notice') {
      // Notice mode gates nothing, so everything is granted from the
      // start and the banner is there to tell, not to ask.
      apply(lockedSlugs().concat(refusableSlugs()));
    }
    if (isDismissed()) {
      // Closed without an answer. Nothing has been granted and nothing
      // is released — the visitor is simply not asked again until the
      // marker expires, and the way back in is on screen for as long as
      // they might want it.
      showReopen();
    } else {
      window.setTimeout(() => banner.show(), config.delay || 0);
    }
  }
  window.aBlocksConsent = {
    get: () => {
      const current = readConsent();
      return current ? current.c : [];
    },
    has: category => {
      const current = readConsent();
      return !!current && current.c.indexOf(category) > -1;
    },
    open: () => banner.open(),
    dismiss: () => banner.dismiss(),
    acceptAll: () => banner.decide(acceptAllSlugs(), 'accept_all'),
    rejectAll: () => banner.decide([], 'reject_all'),
    withdraw: () => banner.decide([], 'withdraw'),
    onChange: callback => document.addEventListener(EVENT, event => callback(event.detail.granted))
  };
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
})();

/******/ })()
;
//# sourceMappingURL=cookie-consent.js.map