// Run after changing flash.json to update the preview used when opening HTML files directly.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'flash.json'), 'utf8'));
const designs = Array.isArray(data) ? data : data && data.designs;
if (!Array.isArray(designs)) throw new Error('flash.json must contain a designs list');
const output = '// Snapshot for opening the HTML directly. The hosted site always reads flash.json.\n' +
  'window.fingerspitzFlashPreview = ' + JSON.stringify(designs, null, 2) + ';\n';
fs.writeFileSync(path.join(root, 'js', 'flash-preview.js'), output);
