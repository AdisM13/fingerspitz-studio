const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const flashData = JSON.parse(read('flash.json'));
const snapshot = Array.isArray(flashData) ? flashData : flashData.designs;

class Element {
  constructor() {
    this.events = {};
    this.children = [];
    this.attributes = {};
    this.hidden = true;
    const classes = new Set();
    this.classList = {
      add: value => classes.add(value),
      remove: value => classes.delete(value),
      contains: value => classes.has(value),
      toggle: (value, enabled) => enabled ? classes.add(value) : classes.delete(value)
    };
  }
  setAttribute(name, value) { this.attributes[name] = value; }
  getAttribute(name) { return this.attributes[name]; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(name, fn) { this.events[name] = fn; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  querySelector(selector) { return this.query[selector]; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus() { this.focused = true; }
}

function setup(protocol, fetchFn) {
  const window = { location: { protocol } };
  const menu = new Element();
  menu.setAttribute('aria-expanded', 'false');
  const nav = new Element();
  const grid = new Element();
  const legacyGrid = new Element();
  const note = new Element();
  const dialog = new Element();
  const image = new Element();
  const title = new Element();
  const close = new Element();
  const controls = new Element();
  const previous = new Element();
  const next = new Element();
  const count = new Element();
  dialog.query = { img: image, '#dialog-title': title, '.close': close,
    '.flash-controls': controls, '.flash-prev': previous, '.flash-next': next, output: count };
  const legacyModal = new Element();
  const legacyImage = new Element();
  const legacyClose = new Element();
  const nodes = {
    '.menu-toggle': menu, '#navigation': nav, '#flash-grid': grid,
    '#flash-dialog': dialog, '#flash-preview-note': note,
    flashGrid: legacyGrid, flashModal: legacyModal, modalImage: legacyImage,
    modalClose: legacyClose, 'flash-preview-note': note
  };
  const document = {
    events: {},
    body: { style: {} },
    querySelector: selector => nodes[selector],
    getElementById: id => nodes[id],
    createElement: () => new Element(),
    addEventListener(name, fn) { this.events[name] = fn; }
  };
  const context = vm.createContext({ window, document, fetch: fetchFn });
  vm.runInContext(read('js/flash-preview.js'), context);
  vm.runInContext(read('js/flash-source.js'), context);
  return { context, window, document, menu, nav, grid, legacyGrid, note, dialog, image, close, controls, previous, next, count, legacyModal, legacyImage, legacyClose };
}

test('local preview matches all current flash entries and needs no fetch', async () => {
  const env = setup('file:', () => { throw new Error('Local files cannot be fetched'); });
  const entries = await env.window.FingerspitzFlash.load();
  assert.deepEqual(JSON.parse(JSON.stringify(entries)), snapshot);
  vm.runInContext(read('js/home.js'), env.context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(env.grid.children.length, snapshot.length);
  assert.equal(env.note.hidden, false);
  env.grid.children[0].events.click();
  assert.equal(env.dialog.open, true);
  assert.equal(env.image.src, snapshot[0].image);
  assert.equal(env.controls.hidden, false);
  assert.equal(env.count.textContent, `1 / ${snapshot.length}`);
  env.next.events.click();
  assert.equal(env.image.src, snapshot[1].image);
  env.previous.events.click();
  assert.equal(env.image.src, snapshot[0].image);
  let prevented = false;
  env.document.events.keydown({ key: 'ArrowLeft', preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(env.image.src, snapshot[snapshot.length - 1].image);
  env.close.events.click();
  assert.equal(env.dialog.open, false);
  env.menu.events.click();
  assert.equal(env.menu.getAttribute('aria-expanded'), 'true');
  env.nav.events.click({ target: { closest: () => true } });
  assert.equal(env.menu.getAttribute('aria-expanded'), 'false');
  env.menu.events.click();
  env.document.events.click({ target: { closest: () => null } });
  assert.equal(env.menu.getAttribute('aria-expanded'), 'false');
});

test('navigation indicates the section currently in view', async () => {
  const env = setup('file:', () => { throw new Error('Unexpected fetch'); });
  const ids = ['home', 'flash', 'booking', 'aftercare', 'faq'];
  const sections = ids.map(id => { const section = new Element(); section.id = id; return section; });
  sections[0].classList.add('hero');
  const links = ids.map(id => { const link = new Element(); link.setAttribute('href', `#${id}`); return link; });
  env.nav.querySelectorAll = () => links;
  const query = env.document.querySelector;
  env.document.querySelector = selector => selector === '.hero' ? sections[0] : query(selector);
  const getById = env.document.getElementById;
  env.document.getElementById = id => sections.find(section => section.id === id) || getById(id);
  let observer;
  class Observer {
    constructor(callback) { this.callback = callback; this.observed = []; observer = this; }
    observe(section) { this.observed.push(section); }
  }
  env.window.IntersectionObserver = Observer;
  env.context.IntersectionObserver = Observer;
  vm.runInContext(read('js/home.js'), env.context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(observer.observed.length, 5);
  observer.callback([{ isIntersecting: true, intersectionRatio: 0.5, target: sections[1] }]);
  assert.equal(links[1].getAttribute('aria-current'), 'location');
  observer.callback([{ isIntersecting: true, intersectionRatio: 0.5, target: sections[2] }]);
  assert.equal(links[1].getAttribute('aria-current'), undefined);
  assert.equal(links[2].getAttribute('aria-current'), 'location');
});

test('hosted site uses current collection rather than the local snapshot', async () => {
  const fresh = [{ image: 'img/flash/new.jpg', name: 'New design' }];
  const env = setup('https:', async (url, options) => {
    assert.equal(url, 'flash.json');
    assert.equal(options.cache, 'no-store');
    return { ok: true, json: async () => ({ designs: fresh }) };
  });
  vm.runInContext(read('js/home.js'), env.context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(env.grid.children.length, 1);
  env.grid.children[0].events.click();
  assert.equal(env.image.src, fresh[0].image);
  assert.equal(env.controls.hidden, true);
  assert.equal(env.note.hidden, true);
});

test('flash loader accepts the former format and the CMS format', async () => {
  const old = setup('https:', async () => ({ ok: true, json: async () => snapshot }));
  const current = setup('https:', async () => ({ ok: true, json: async () => ({ designs: snapshot }) }));
  assert.deepEqual(JSON.parse(JSON.stringify(await old.window.FingerspitzFlash.load())), snapshot);
  assert.deepEqual(JSON.parse(JSON.stringify(await current.window.FingerspitzFlash.load())), snapshot);
});

test('older flash page opens and closes a design using local data', async () => {
  const env = setup('file:', () => { throw new Error('Unexpected fetch'); });
  vm.runInContext(read('js/main.js'), env.context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(env.legacyGrid.children.length, snapshot.length);
  env.legacyGrid.children[0].events.click();
  assert.equal(env.legacyModal.classList.contains('show'), true);
  assert.equal(env.legacyImage.src, snapshot[0].image);
  env.legacyClose.events.click();
  assert.equal(env.legacyModal.classList.contains('show'), false);
  assert.equal(env.legacyGrid.children[0].focused, true);
});

test('hosted failures do not show potentially outdated flash designs', async () => {
  const env = setup('https:', async () => { throw new Error('network unavailable'); });
  vm.runInContext(read('js/home.js'), env.context);
  await new Promise(resolve => setImmediate(resolve));
  const message = env.grid.children[0];
  assert.match(message.children[0], /could not be loaded/);
  assert.equal(message.children[1].href, 'https://www.instagram.com/fingerspitzstudio/');
});

test('an empty live collection shows an empty state and invalid data is rejected', async () => {
  const empty = setup('https:', async () => ({ ok: true, json: async () => [] }));
  vm.runInContext(read('js/home.js'), empty.context);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(empty.grid.textContent, 'No flash designs are currently available.');
  const invalid = setup('https:', async () => ({ ok: true, json: async () => ({}) }));
  await assert.rejects(invalid.window.FingerspitzFlash.load(), /Invalid flash collection/);
});

test('local images, scripts and page links referenced by all public HTML files exist', () => {
  for (const file of ['index.html', 'flash.html', 'booking.html', 'tatPrep.html', 'faq.html']) {
    for (const match of read(file).matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) {
      const url = match[1];
      if (!url || url.startsWith('#') || /^(?:https?:|mailto:|tel:|\/)/i.test(url)) continue;
      const target = decodeURIComponent(url.split(/[?#]/)[0]);
      assert.ok(fs.existsSync(path.join(root, target)), `${file}: missing ${target}`);
    }
  }
  for (const design of snapshot) assert.ok(fs.existsSync(path.join(root, design.image)), design.image);
});
