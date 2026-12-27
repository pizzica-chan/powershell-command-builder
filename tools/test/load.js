// index.html に書いた順に、画面を持たないファイルを Node.js に読み込む
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const SCREEN = /^(?:own|dom|app|local-html|.*-app)\.js$/;
function load() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const [, name] of html.matchAll(/<script src="([^"]+)"/g)) if (!SCREEN.test(name)) require(path.join(ROOT, name));
}
module.exports = { load, ROOT };
