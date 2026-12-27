// アプリ全体を 1 つの HTML ファイルにまとめる。画面の「ローカル版をダウンロード」と同じ処理を使う。
// 使い方: node tools/build/single.js 出力するファイル
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const out = process.argv[2];
if (!out) throw new Error('出力するファイルの名前を書いてください');

globalThis.window = globalThis;
for (const f of ['own.js', 'local-html.js']) require(path.join(root, f));
const html = read('index.html');
const files = Object.fromEntries(window.LocalHtml.filesIn(html).map((f) => [f, read(f)]));
fs.writeFileSync(out, window.LocalHtml.build(html, files));
process.stdout.write(`${out} (${Math.round(fs.statSync(out).size / 1024)} KB)\n`);
