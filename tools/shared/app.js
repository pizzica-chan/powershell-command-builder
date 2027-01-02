/*
 * 共有するテスト（warnings.js、files.js）に渡す、PowerShell 版だけの決まり。Linux 版にも、同じ名前で別の中身のファイルがある
 */
'use strict';
require('../test/load.js').load();
const { explain } = globalThis.CmdletExplain;
const { rules } = globalThis.CmdletUnix;

/** 注意の { level, text } の一覧。how が「bash」なら bash -c や wsl で動かす中身として、「同じ」なら PowerShell の入力欄に書いたものとして読む
 * @param {string} how @param {string} src @returns {{ level: string, text: string }[]} */
const warnings = (how, src) => (how === 'bash' ? rules(src) : explain(src).warnings).map((/** @type {any} */ w) => ({ level: w.level, text: w.text.replace(/[\u0001\u0002]/g, '`') }));

module.exports = {
  id: 'powershell',
  warnings,
  // all.js がまとめて動かすもの
  tests: ['tools/shared/fd-bash.js', 'tools/test/build.js', 'tools/test/complete.js', 'tools/test/edit.js', 'tools/test/robust.js', 'tools/test/texts.js', 'tools/test/usages.js'],
  // screen.js が入力して確かめるもの
  sample: { src: 'Remove-Item "$(Get-Location)" -Recurse', shows: ['フォルダー', '変更あり', '危険'], colors: ['tok-cmd', 'tok-opt', 'sub1'] },
  // こちらだけが出すと決めた注意と、その理由。表と比べるときは数えない
  only: [
    [/^ファイルを直接書き換えます/, 'sed -i は、控えを残す書き方の案内を兼ねている'],
    [/聞かずに上書きします|同じ名前のファイルがもうあると/, 'PowerShell の説明に合わせて、上書きも知らせる'],
    [/Windows PowerShell 5\.1/, '5.1 と 7 の違いは、PowerShell だけの話'],
  ],
};
