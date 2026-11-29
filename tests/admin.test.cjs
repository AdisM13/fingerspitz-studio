const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'admin', 'start.js'), 'utf8');

function start(protocol) {
  const notice = { hidden: true };
  const error = { hidden: true };
  const appended = [];
  const document = {
    getElementById: id => ({ 'local-notice': notice, 'load-error': error })[id],
    createElement: () => ({}),
    body: { append: element => appended.push(element) }
  };
  vm.runInNewContext(script, { window: { location: { protocol } }, document });
  return { notice, error, appended };
}

test('opening the file directly explains why sign-in is not available', () => {
  const state = start('file:');
  assert.equal(state.notice.hidden, false);
  assert.equal(state.appended.length, 0);
  assert.equal(state.error.hidden, true);
});

test('the hosted panel loads the CMS and shows a useful error if it is unavailable', () => {
  const state = start('https:');
  assert.equal(state.notice.hidden, true);
  assert.equal(state.appended.length, 1);
  assert.equal(state.appended[0].src, 'https://cdn.jsdelivr.net/npm/decap-cms@3.18.0/dist/decap-cms.js');
  state.appended[0].onerror();
  assert.equal(state.error.hidden, false);
});
