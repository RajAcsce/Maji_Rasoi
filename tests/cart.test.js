'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const INDEX_HTML_PATH = path.join(ROOT_DIR, 'index.html');
const SCRIPT_JS_PATH = path.join(ROOT_DIR, 'script.js');

const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
const scriptSource = fs.readFileSync(SCRIPT_JS_PATH, 'utf8');

/**
 * Lightweight DOM + localStorage harness tailored to exercise real script.js
 * initialization, menu card rendering, cart state persistence, and UI syncing.
 */
function createAppTestEnv(options = {}) {
  const initialStorage = options.initialStorage || {};
  const storageMap = new Map(Object.entries(initialStorage));

  const localStorage = {
    getItem(key) {
      return storageMap.has(key) ? storageMap.get(key) : null;
    },
    setItem(key, val) {
      storageMap.set(String(key), String(val));
    },
    removeItem(key) {
      storageMap.delete(key);
    },
    clear() {
      storageMap.clear();
    }
  };

  class FakeClassList {
    constructor(el) {
      this.el = el;
      this.set = new Set();
    }
    syncFromAttr() {
      this.set = new Set(String(this.el._className || '').split(/\s+/).filter(Boolean));
    }
    syncToAttr() {
      this.el._className = Array.from(this.set).join(' ');
    }
    add(...tokens) {
      tokens.forEach((t) => t && this.set.add(t));
      this.syncToAttr();
    }
    remove(...tokens) {
      tokens.forEach((t) => this.set.delete(t));
      this.syncToAttr();
    }
    toggle(token, force) {
      const has = this.set.has(token);
      const next = force === undefined ? !has : Boolean(force);
      if (next) this.set.add(token);
      else this.set.delete(token);
      this.syncToAttr();
      return next;
    }
    contains(token) {
      return this.set.has(token);
    }
  }

  class FakeElement {
    constructor(tagName = 'div', id = '') {
      this.tagName = String(tagName).toUpperCase();
      this._id = id;
      this._className = '';
      this.classList = new FakeClassList(this);
      this.attributes = {};
      this.dataset = {};
      this.style = {};
      this.children = [];
      this.parentElement = null;
      this.listeners = {};
      this.value = '';
      this.disabled = false;
      this._textContent = '';
      this._innerHTML = '';
    }
    get id() {
      return this._id;
    }
    set id(val) {
      this._id = String(val);
    }
    get className() {
      return this._className;
    }
    set className(val) {
      this._className = String(val);
      this.classList.syncFromAttr();
    }
    get textContent() {
      return this._textContent;
    }
    set textContent(val) {
      this._textContent = String(val === undefined || val === null ? '' : val);
    }
    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(val) {
      this._innerHTML = String(val === undefined || val === null ? '' : val);
      parseHtmlSubtreeIntoElement(this, this._innerHTML);
    }
    setAttribute(name, val) {
      this.attributes[name] = String(val);
      if (name === 'id') this.id = String(val);
      if (name === 'class') this.className = String(val);
    }
    getAttribute(name) {
      if (name === 'id') return this._id;
      if (name === 'class') return this._className;
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    }
    removeAttribute(name) {
      delete this.attributes[name];
      if (name === 'disabled') this.disabled = false;
    }
    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentElement = null;
      }
      return child;
    }
    addEventListener(event, fn) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    }
    click() {
      if (this.disabled) return;
      if (this.onclick) {
        this.onclick({ target: this, preventDefault() {} });
      }
      const handlers = this.listeners.click || [];
      handlers.forEach((fn) => fn({ target: this, preventDefault() {} }));
    }
    querySelector(selector) {
      return queryAllFrom([this], selector)[0] || null;
    }
    querySelectorAll(selector) {
      return queryAllFrom([this], selector);
    }
    focus() {}
    reset() {}
  }

  function parseHtmlSubtreeIntoElement(rootEl, html) {
    rootEl.children = [];
    // Collect elements with id="..." in order from rendered template strings (cards & cart rows)
    const tagRegex = /<(button|span|div|strong|p|article|h3|img)\b([^>]*)>/gi;
    let match;
    while ((match = tagRegex.exec(html)) !== null) {
      const tag = match[1];
      const attrs = match[2] || '';
      const child = new FakeElement(tag);
      const idMatch = attrs.match(/\bid\s*=\s*"([^"]*)"/i);
      if (idMatch) child.id = idMatch[1];
      const classMatch = attrs.match(/\bclass\s*=\s*"([^"]*)"/i);
      if (classMatch) child.className = classMatch[1];
      const onclickMatch = attrs.match(/\bonclick\s*=\s*"([^"]*)"/i);
      if (onclickMatch) child.attributes.onclick = onclickMatch[1];
      if (/\bdisabled\b/i.test(attrs)) child.disabled = true;

      // Extract inner text for leaf spans/buttons/strongs so .textContent asserts work cleanly
      const rest = html.slice(match.index + match[0].length);
      const closeIdx = rest.search(new RegExp(`</${tag}>`, 'i'));
      if (closeIdx >= 0) {
        const inner = rest.slice(0, closeIdx).replace(/<[^>]+>/g, '').trim();
        child._textContent = inner;
      }
      if (child.attributes.onclick) {
        const expr = child.attributes.onclick;
        child.onclick = () => vm.runInContext(expr, context);
      }
      rootEl.appendChild(child);
    }
  }

  function collectAllDescendants(roots) {
    const out = [];
    function walk(node) {
      for (const ch of node.children) {
        out.push(ch);
        walk(ch);
      }
    }
    roots.forEach(walk);
    return out;
  }

  function queryAllFrom(roots, selector) {
    const all = collectAllDescendants(roots);
    if (selector.startsWith('#')) {
      const id = selector.slice(1);
      return all.filter((el) => el.id === id);
    }
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      return all.filter((el) => el.classList.contains(cls));
    }
    return [];
  }

  const elementsById = new Map();
  const rootContainer = new FakeElement('body', 'body');

  function registerElement(tagName, id, defaultText = '', defaultStyle = {}) {
    const el = new FakeElement(tagName, id);
    el.textContent = defaultText;
    Object.assign(el.style, defaultStyle);
    elementsById.set(id, el);
    rootContainer.appendChild(el);
    return el;
  }

  // Register elements matching index.html (with initial values read directly from index.html!)
  function extractInitialText(id) {
    const re = new RegExp(`id="${id}"[^>]*>([^<]*)<`);
    const m = indexHtml.match(re);
    return m ? m[1].trim() : '';
  }

  registerElement('div', 'customer-gate', '', { display: 'flex' });
  registerElement('div', 'main-content', '', { display: 'none' });
  registerElement('span', 'visitor-counter-val', 'Loading...');
  registerElement('button', 'header-cart-btn');
  registerElement('span', 'header-cart-count', extractInitialText('header-cart-count'));
  registerElement('aside', 'sticky-cart-bar', '', { display: 'none' });
  registerElement('span', 'cart-count-badge', extractInitialText('cart-count-badge'));
  registerElement('strong', 'cart-total-amount', extractInitialText('cart-total-amount'));
  registerElement('span', 'cart-location-text', extractInitialText('cart-location-text'));
  registerElement('a', 'cart-whatsapp-checkout-btn');
  registerElement('button', 'btn-view-cart-modal');
  registerElement('div', 'cart-drawer-modal', '', { display: 'none' });
  registerElement('div', 'cart-drawer-backdrop');
  registerElement('button', 'close-cart-modal-btn');
  registerElement('button', 'close-cart-modal-action-btn');
  registerElement('div', 'cart-items-list');
  registerElement('strong', 'cart-modal-total-count', extractInitialText('cart-modal-total-count'));
  registerElement('strong', 'cart-modal-grand-total', extractInitialText('cart-modal-grand-total'));
  registerElement('a', 'cart-modal-whatsapp-btn');
  registerElement('input', 'delivery-area-input').value = 'Whitefield';
  registerElement('input', 'cart-modal-location-input').value = 'Whitefield';
  registerElement('div', 'menu-grid');
  registerElement('div', 'menu-loading');
  registerElement('div', 'menu-error');
  registerElement('div', 'menu-empty');
  registerElement('div', 'toast-container');

  // Helper to resolve dynamically created elements inside #menu-grid and #cart-items-list
  function findElementById(id) {
    if (elementsById.has(id)) return elementsById.get(id);
    const dynamicContainers = [
      elementsById.get('menu-grid'),
      elementsById.get('cart-items-list')
    ].filter(Boolean);
    const found = collectAllDescendants(dynamicContainers).find((el) => el.id === id);
    return found || null;
  }

  const domListeners = {};
  const document = {
    getElementById: findElementById,
    querySelectorAll(sel) {
      return queryAllFrom([rootContainer], sel);
    },
    querySelector(sel) {
      return queryAllFrom([rootContainer], sel)[0] || null;
    },
    createElement(tag) {
      return new FakeElement(tag);
    },
    addEventListener(evt, cb) {
      if (!domListeners[evt]) domListeners[evt] = [];
      domListeners[evt].push(cb);
    }
  };

  // Mock fetch to simulate failing spreadsheet network so FALLBACK_DATA.menu loads deterministically,
  // or optionally return custom Google Sheet menu payload when supplied.
  const mockFetch = async () => {
    throw new Error('Offline test fetch - fallback to menu defaults');
  };

  const sandbox = {
    window: null,
    document,
    localStorage,
    navigator: { userAgent: 'node-test' },
    fetch: mockFetch,
    location: { reload() {} },
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    console: {
      log: () => {},
      warn: () => {},
      error: (...args) => console.error(...args)
    }
  };
  sandbox.window = sandbox;
  sandbox.window.MMR = {};
  sandbox.window.scrollTo = () => {};

  const context = vm.createContext(sandbox);
  vm.runInContext(scriptSource, context);

  // Trigger DOMContentLoaded
  async function triggerDomReady() {
    const cbs = domListeners.DOMContentLoaded || [];
    for (const cb of cbs) {
      await cb();
    }
    // Wait for async loadMenu() triggered inside loadMainApplication()
    await new Promise((resolve) => setImmediate(resolve));
    await new Promise((resolve) => setImmediate(resolve));
  }

  return {
    window: sandbox,
    document,
    localStorage,
    elementsById,
    triggerDomReady,
    getCartStorage() {
      const raw = localStorage.getItem('mmr_cart');
      return raw ? JSON.parse(raw) : null;
    },
    getCountsSnapshot() {
      return {
        headerBadge: document.getElementById('header-cart-count').textContent,
        stickyBadge: document.getElementById('cart-count-badge').textContent,
        modalTotalCount: document.getElementById('cart-modal-total-count').textContent,
        stickyBarDisplay: document.getElementById('sticky-cart-bar').style.display
      };
    }
  };
}

test('First visit with no stored cart data displays count of 0 across all surfaces with no flash', async () => {
  const env = createAppTestEnv();

  // Immediately after script load (before DOMContentLoaded / menu fetch):
  // HTML badges initialize at 0 with zero flash of a non-zero number.
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '0',
    stickyBadge: '0',
    modalTotalCount: '0',
    stickyBarDisplay: 'none'
  });

  // Trigger DOMContentLoaded on first-time visit (gate active, no mmr_cart)
  await env.triggerDomReady();
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '0',
    stickyBadge: '0',
    modalTotalCount: '0',
    stickyBarDisplay: 'none'
  });
  assert.equal(env.getCartStorage(), null);

  // Reload menu directly (simulating post-gate first visit before any user interaction)
  await env.window.MMR.reloadMenu();

  // Every badge/icon/modal count remains 0, and every menu card starts at 0
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '0',
    stickyBadge: '0',
    modalTotalCount: '0',
    stickyBarDisplay: 'none'
  });
  assert.equal(env.document.getElementById('qty-val-fallback_item_0').textContent, '0');
  assert.equal(env.document.getElementById('qty-val-fallback_item_1').textContent, '0');
});

test('Returning visitor keeps existing stored cart contents and sanitizes invalid negative entries', async () => {
  // Stored returning visitor cart with 2 x Dry Fruit Ladoo and 1 x Shahi Besan Ladoo,
  // plus an injected invalid negative entry that must be stripped.
  const env = createAppTestEnv({
    initialStorage: {
      mmr_customer_captured: 'true',
      mmr_cart: JSON.stringify({
        fallback_item_0: 2,
        fallback_item_1: 1,
        fallback_item_2: -5
      })
    }
  });

  await env.triggerDomReady();

  // Total count is 2 + 1 = 3 across header icon badge, sticky cart bar badge, and cart modal
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '3',
    stickyBadge: '3',
    modalTotalCount: '3',
    stickyBarDisplay: 'block'
  });
  assert.equal(env.document.getElementById('qty-val-fallback_item_0').textContent, '2');
  assert.equal(env.document.getElementById('qty-val-fallback_item_1').textContent, '1');
  assert.equal(env.document.getElementById('qty-val-fallback_item_2').textContent, '0');
  assert.equal(env.document.getElementById('cart-modal-grand-total').textContent, '₹740');

  // Ensure negative entries were never kept in storage
  const stored = env.getCartStorage();
  assert.equal(stored.fallback_item_2, undefined);
});

test('Increment (+) and decrement (-) controls update counts cleanly and stop at zero without negative state', async () => {
  const env = createAppTestEnv({
    initialStorage: {
      mmr_customer_captured: 'true'
    }
  });

  await env.triggerDomReady();

  const plusBtn = env.document.getElementById('qty-plus-fallback_item_0');
  const minusBtn = env.document.getElementById('qty-minus-fallback_item_0');
  const cardQty = () => env.document.getElementById('qty-val-fallback_item_0').textContent;

  // Starts at 0
  assert.equal(cardQty(), '0');
  assert.equal(env.getCountsSnapshot().headerBadge, '0');

  // Clicking - when already at 0 keeps everything at 0 and creates no negative storage entry
  minusBtn.click();
  assert.equal(cardQty(), '0');
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '0',
    stickyBadge: '0',
    modalTotalCount: '0',
    stickyBarDisplay: 'none'
  });
  assert.deepEqual(env.getCartStorage(), {});

  // Click + twice: 0 -> 1 -> 2
  plusBtn.click();
  assert.equal(cardQty(), '1');
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '1',
    stickyBadge: '1',
    modalTotalCount: '1',
    stickyBarDisplay: 'block'
  });
  assert.deepEqual(env.getCartStorage(), { fallback_item_0: 1 });

  plusBtn.click();
  assert.equal(cardQty(), '2');
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '2',
    stickyBadge: '2',
    modalTotalCount: '2',
    stickyBarDisplay: 'block'
  });
  assert.deepEqual(env.getCartStorage(), { fallback_item_0: 2 });

  // Open cart modal via header cart button and verify modal count & modal controls stay in sync
  env.document.getElementById('header-cart-btn').click();
  assert.equal(env.document.getElementById('cart-drawer-modal').style.display, 'flex');
  assert.equal(env.document.getElementById('cart-modal-total-count').textContent, '2');

  // Use the cart modal's own - and + buttons
  const cartModalList = env.document.getElementById('cart-items-list');
  const modalBtns = cartModalList.querySelectorAll('.qty-btn');
  assert.equal(modalBtns.length, 2);
  // Decrement in modal: 2 -> 1
  modalBtns[0].click();
  assert.equal(cardQty(), '1');
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '1',
    stickyBadge: '1',
    modalTotalCount: '1',
    stickyBarDisplay: 'block'
  });

  // Decrement from 1 -> 0 via card button, then click - at 0 again
  minusBtn.click();
  assert.equal(cardQty(), '0');
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '0',
    stickyBadge: '0',
    modalTotalCount: '0',
    stickyBarDisplay: 'none'
  });
  assert.deepEqual(env.getCartStorage(), {});

  minusBtn.click();
  assert.equal(cardQty(), '0');
  assert.deepEqual(env.getCountsSnapshot(), {
    headerBadge: '0',
    stickyBadge: '0',
    modalTotalCount: '0',
    stickyBarDisplay: 'none'
  });
  assert.deepEqual(env.getCartStorage(), {});
});
