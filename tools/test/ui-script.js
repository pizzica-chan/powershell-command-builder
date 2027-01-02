/*
 * 「スクリプト」のタブの補完と字下げを、本物のブラウザ（Chromium）で確かめる。PC と iPhone の大きさで調べる。
 * 使い方: node tools/test/ui-script.js [撮った画面を置くフォルダー]（playwright が要る）
 */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, devices } = require('playwright');

const PAGE = pathToFileURL(path.join(__dirname, '..', '..', 'index.html')).href;
const shots = process.argv[2];
let bad = 0;
let count = 0;
const is = (what, got, want) => { count++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`違う: ${what}\n  結果   ${JSON.stringify(got)}\n  正しくは ${JSON.stringify(want)}`); } };

async function open(browser, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(PAGE);
  await page.locator('input[name="tab"][value="script"]').evaluate((x) => x.click());
  const input = page.locator('#script-editors textarea');
  const box = page.locator('#script-area .complete');
  return {
    context, page, errors, input, box,
    // ^ がカーソル。2 つあれば、その間を選ぶ。打つか押すかしたあとと同じにするため、Shift 以外のキーを 1 つ送る
    async put(text, ready = true) {
      await input.evaluate((el, t) => {
        const a = t.indexOf('^');
        const b = t.lastIndexOf('^');
        el.value = t.replace(/\^/g, '');
        el.dispatchEvent(new Event('input'));
        el.blur();
        el.focus();
        el.setSelectionRange(a, b > a ? b - 1 : a);
      }, text);
      if (ready) await input.evaluate((el) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'F13' })));
    },
    read: () => input.evaluate((el) => { const { value: v, selectionStart: a, selectionEnd: b } = el; return a === b ? `${v.slice(0, a)}^${v.slice(a)}` : `${v.slice(0, a)}^${v.slice(a, b)}^${v.slice(b)}`; }),
    key: (k) => page.keyboard.press(k),
    shown: () => box.isVisible(),
    rows: () => box.locator('li code').allTextContents(),
    here: () => page.evaluate(() => document.activeElement.id || document.activeElement.tagName),
    // 一覧と、カーソルのある行と、見えている画面の、上と下
    async places() {
      return page.evaluate(() => {
        const r = (el) => { const x = el.getBoundingClientRect(); return [x.top, x.bottom]; };
        const el = document.querySelector('#script-editors textarea');
        const line = document.querySelectorAll('.script-view .ln')[el.value.slice(0, el.selectionStart).split('\n').length - 1];
        return { box: r(document.querySelector('#script-area .complete')), line: r(line), screen: window.innerHeight };
      });
    },
  };
}

async function keys(t, what) {
  const press = async (name, before, k, after) => { await t.put(before); for (const x of [].concat(k)) await t.key(x); is(`${what}: ${name}`, await t.read(), after); };
  // 字下げ
  await press('行の頭の Tab', 'if ($a) {\n^\n}', 'Tab', 'if ($a) {\n    ^\n}');
  await press('空の欄の Tab', '^', 'Tab', '    ^');
  await press('選んだ行の Tab', 'a\n^b\n\n  c^\nd', 'Tab', 'a\n^    b\n\n      c^\nd');
  await press('次の行の頭まで選んだとき', '^a\n^b', 'Tab', '^    a^\nb');
  await press('Shift+Tab', '^    a\n  b\n\tc\n      d^', 'Shift+Tab', '^a\nb\nc\n  d^');
  await press('空白だけの行を戻す', '^    ^', 'Shift+Tab', '^');
  await press('戻すものがないとき', 'a^b\nc^d', 'Shift+Tab', 'a^b\nc^d');
  await press('ヒア文字列の中は動かさない', "^$a = @'\n  x\n'@\nb^", 'Tab', "^    $a = @'\n  x\n'@\n    b^");
  await press('ヒア文字列の中は戻さない', '^    $a = @"\n    x\n"@\n    b^', 'Shift+Tab', '^$a = @"\n    x\n"@\nb^');
  await press('ヒア文字列の中の行の頭', "$a = @'\n^x\n'@", ['Tab', 'Escape'], "$a = @'\n^x\n'@");
  await press('ヒア文字列の終わりの前', '$a = @"\nx\n^"@', ['Tab', 'Escape'], '$a = @"\nx\n^"@');
  await press('何行にもわたる文字列の中の行の頭', "$a = 'x\n^y'", ['Tab', 'Escape'], "$a = 'x\n^y'");
  await press('閉じていない文字列の中の行の頭', "$a = @'\nx\n^", ['Tab', 'Escape'], "$a = @'\nx\n^");
  await press('文字列のすぐ後ろの行の頭', "$a = 'x\ny'\n^", 'Tab', "$a = 'x\ny'\n    ^");
  // 補完
  await press('1 つに決まる', 'Get-ChildItem -Rec^', 'Tab', 'Get-ChildItem -Recurse ^');
  await press('後ろに空白があるとき', 'Get-ChildI^ -Recurse', 'Tab', 'Get-ChildItem ^ -Recurse'.replace(' ^ ', ' ^'));
  await press('語の途中', 'Get-ChildI^tem', 'Tab', 'Get-ChildItem ^');
  await press('後ろに別の文字が続くとき', 'Get-ChildI^abc', 'Tab', 'Get-ChildItem^abc');
  await press('変数の後ろに文字が続くとき', '$name1 = 1\n$nam^.Length', 'Tab', '$name1 = 1\n$name1^.Length');
  await press('一覧から選ぶ', 'if ($a) { b }\nels^', ['Tab', 'Tab', 'Tab', 'Enter'], 'if ($a) { b }\nelse ^');
  await press('矢印で選ぶ', 'if ($a) { b }\nels^', ['Tab', 'ArrowDown', 'Enter'], 'if ($a) { b }\nelseif ^');
  // 元に戻す
  await t.put('');
  await t.page.keyboard.type('Get-ChildItem -Rec');
  await t.key('Tab');
  is(`${what}: 打ったあとの補完`, await t.read(), 'Get-ChildItem -Recurse ^');
  await t.key('Control+z');
  is(`${what}: 元に戻す`, await t.read(), 'Get-ChildItem -Rec^');
  await t.key('Control+Shift+z');
  is(`${what}: やり直す`, (await t.read()).replace('^', ''), 'Get-ChildItem -Recurse ');
  await t.put('^a\nb^');
  await t.key('Tab');
  await t.key('Control+z');
  is(`${what}: 字下げを元に戻す`, (await t.read()).replace(/\^/g, ''), 'a\nb');
  // 空にするとき、打ったものと同じときも、履歴が切れない
  await t.put('');
  await t.page.keyboard.type('    ');
  await t.key('Control+a');
  await t.key('Shift+Tab');
  const empty = await t.read();
  await t.key('Control+z');
  is(`${what}: 空にしたあと元に戻す`, [empty, (await t.read()).replace(/\^/g, '')], ['^', '    ']);
  await t.put('');
  await t.page.keyboard.type('$a1 = 1; $a1');
  await t.key('Tab');
  await t.key('Control+z');
  is(`${what}: 変わらない補完のあと元に戻す`, (await t.read()).replace(/\^/g, '') !== '$a1 = 1; $a1', true);
  // Tab で次の欄へ移る
  await t.put('Get-Ch^', false);
  await t.key('Tab');
  is(`${what}: 通り過ぎる Tab`, [await t.read(), await t.here() !== 'TEXTAREA'], ['Get-Ch^', true]);
  await t.put('G^');
  await t.key('Tab');
  is(`${what}: 一覧が出る`, [await t.shown(), await t.here()], [true, 'TEXTAREA']);
  await t.key('Escape');
  is(`${what}: Esc で閉じる`, [await t.shown(), await t.here()], [false, 'TEXTAREA']);
  await t.key('Tab');
  is(`${what}: Esc のあとの Tab`, [await t.read(), await t.here() !== 'TEXTAREA'], ['G^', true]);
  await t.put('^');
  await t.key('Shift+Tab');
  is(`${what}: 選んでいないときの Shift+Tab`, await t.here() !== 'TEXTAREA', true);
  // 日本語を変換しているあいだ
  for (const how of [{ isComposing: true }, { keyCode: 229 }]) {
    await t.put('Get-ChildItem -Rec^');
    const stopped = await t.input.evaluate((el, x) => !el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, ...x })), how);
    is(`${what}: 変換中 ${JSON.stringify(how)}`, [stopped, await t.read(), await t.shown()], [false, 'Get-ChildItem -Rec^', false]);
  }
}

async function list(t, what) {
  // 続けて打つと絞られ、入れ替えると閉じる
  await t.put('Get-C^');
  await t.key('Tab');
  await t.page.keyboard.type('hi');
  is(`${what}: 打って絞る`, await t.rows(), ['Get-ChildItem']);
  await t.page.locator('#script-clear').evaluate((x) => x.click());
  is(`${what}: 消すと閉じる`, await t.shown(), false);
  await t.put('G^');
  await t.key('Tab');
  await t.page.locator('#script-examples button').first().evaluate((x) => x.click());
  is(`${what}: 例を入れると閉じる`, await t.shown(), false);
  // ボタン。候補が 1 つでも、入れる前に見せる
  await t.put('Get-ChildItem -Rec^');
  await t.page.locator('#script-complete').click();
  is(`${what}: ボタンで出す`, [await t.rows(), await t.read()], [['-Recurse'], 'Get-ChildItem -Rec^']);
  await t.box.locator('li').first().click();
  is(`${what}: 押して入れる`, [await t.read(), await t.shown(), await t.here()], ['Get-ChildItem -Recurse ^', false, 'TEXTAREA']);
  // 知らせ
  await t.put('ls) ^');
  await t.key('Tab');
  is(`${what}: 知らせ`, [await t.rows(), /対応する \( がありません/.test((await t.box.textContent()).replace(/[\u0001\u0002]/g, ''))], [[], true]);
}

async function places(t, what, small) {
  const size = t.page.viewportSize();
  const lines = Array.from({ length: 60 }, (_, k) => `Get-Item a${k}`);
  for (const [where, k] of [['はじめ', 0], ['まん中', 30], ['終わり', 59]]) {
    const copy = lines.slice();
    copy[k] = 'G^';
    await t.put(copy.join('\n'));
    await t.input.evaluate((el, n) => { const p = document.getElementById('script-editors'); p.scrollTop = n < 5 ? 0 : document.querySelectorAll('.script-view .ln')[n].offsetTop - p.clientHeight / 2; window.scrollTo(0, 0); }, k);
    await t.key('Tab');
    await t.page.waitForTimeout(50);
    const p = await t.places();
    const near = Math.min(Math.abs(p.box[0] - p.line[1]), Math.abs(p.line[0] - p.box[1]));
    is(`${what}: ${where}の行のそばに出る ${JSON.stringify(p)}`, [near < 12, p.box[0] >= 0, p.box[1] <= p.screen + 1], [true, true, true]);
    if (shots) await t.page.screenshot({ path: path.join(shots, `${what}-${k}.png`) });
    if (k !== 30) continue;
    // キーボードが出て、画面が低くなったとき
    await t.page.setViewportSize({ width: size.width, height: small });
    await t.page.waitForTimeout(100);
    const q = await t.places();
    is(`${what}: 低い画面に合わせ直す ${JSON.stringify(q)}`, [await t.shown(), q.box[1] - q.box[0] > 60, q.box[1] <= q.screen + 1 || q.line[1] > q.screen], [true, true, true]);
    if (shots) await t.page.screenshot({ path: path.join(shots, `${what}-low.png`) });
    await t.page.setViewportSize(size);
    await t.page.waitForTimeout(100);
    // 欄を巻くと、行に付いていく
    const from = await t.places();
    await t.page.evaluate(() => { document.getElementById('script-editors').scrollTop += 40; });
    await t.page.waitForTimeout(100);
    const to = await t.places();
    is(`${what}: 巻くと付いていく`, Math.abs((from.line[0] - to.line[0]) - 40) < 2 && Math.min(Math.abs(to.box[0] - to.line[1]), Math.abs(to.line[0] - to.box[1])) < 12, true);
  }
}

// 使用例と、分かれた先の線
async function usages(t, what) {
  const { page } = t;
  const tab = (v) => page.locator(`input[name="tab"][value="${v}"]`).evaluate((x) => x.click());
  await t.put("switch ($a) { 1 { 'a' } 2 { 'b' } 3 { 'c' } 4 { 'd' } 5 { 'e' } 6 { 'f' } }^");
  await page.waitForTimeout(700);
  // 下の段の線は、上の段の枠に触れない
  const gaps = await page.locator('.branches').first().evaluate((el) => {
    const kids = [...el.children];
    return { rows: el.classList.contains('rows'), ok: kids.every((k) => !k.classList.contains('low') || kids.every((u) => u.offsetTop >= k.offsetTop || u.offsetTop + u.offsetHeight <= k.offsetTop - 18)) };
  });
  is(`${what}: 折り返した段は、左の幹線からつなぐ`, gaps, { rows: true, ok: true });
  await tab('command');
  await page.fill('#command', 'Remove-Item -Path a');
  await page.locator('input[name="view"][value="build"]').evaluate((x) => x.click()).catch(() => {});
  const row = page.locator('#build .option', { hasText: '-Recurse' }).first();
  await row.locator('.usage-button').click();
  is(`${what}: 危険な例に印`, await page.locator('#build .option .usage-list .pick .badge.danger').count() > 0, true);
  if (shots) await page.screenshot({ path: path.join(shots, `${what}-usage.png`) });
  await page.locator('#build .option .usage-list .pick').first().click();
  const held = await page.inputValue('#command');
  if (shots) await page.screenshot({ path: path.join(shots, `${what}-swap.png`) });
  await page.keyboard.press('Escape');
  is(`${what}: 例に替える前に確かめる`, [held, await page.inputValue('#command'), await page.locator('dialog.swap').count()], ['Remove-Item -Path a', 'Remove-Item -Path a', 0]);
  await page.locator('#build .option .usage-list .pick').first().click();
  await page.locator('dialog.swap .swap-go').click();
  is(`${what}: 例を選ぶと入る`, /^Remove-Item .*-Recurse/.test(await page.inputValue('#command')), true);
  is(`${what}: マウスを乗せたときの例に、説明を付ける`, await page.evaluate(() => { const k = window.CommandKinds.kindAt(window.CmdletExplain.explain('Get-ChildItem -Recurse -Path C:\\x'), 0); return [!!k.example, k.say === window.CommandUsages.textOf(k.example), k.say.length > 0]; }), [true, true, true]);
  await page.fill('#command', 'robocopy');
  is(`${what}: プログラムにも例を出す`, await page.locator('#build details.usage .pick').count() > 1, true);
  await tab('script');
}

// 長い行を折り返すかを選べる
async function wraps(t, what) {
  const { page } = t;
  const look = () => page.evaluate(() => {
    const pane = document.getElementById('script-editors');
    const line = document.querySelector('.script-view .ln');
    return { side: pane.scrollWidth > pane.clientWidth, tall: line.offsetHeight > 40, on: document.getElementById('script-wrap').checked };
  });
  const flip = () => page.locator('#script-wrap').evaluate((x) => x.click());
  await t.put(`Write-Host '${'long '.repeat(60)}'^\nGet-Date`);
  await page.waitForTimeout(700);
  is(`${what}: はじめは折り返す`, await look(), { side: false, tall: true, on: true });
  await flip();
  is(`${what}: 折り返さずに、横に動かせる`, await look(), { side: true, tall: false, on: false });
  await t.input.focus();
  await page.keyboard.press('End');
  await page.keyboard.type('x');
  is(`${what}: 打っている所まで横に動く`, await page.evaluate(() => document.getElementById('script-editors').scrollLeft > 0), true);
  if (shots) await page.screenshot({ path: path.join(shots, `${what}-nowrap.png`) });
  await page.reload();
  await page.locator('input[name="tab"][value="script"]').evaluate((x) => x.click());
  is(`${what}: 選んだほうを覚えている`, await look(), { side: true, tall: false, on: false });
  await t.put('Get-Date^');
  is(`${what}: 短い文では、横に動かない`, (await look()).side, false);
  await flip();
}

(async () => {
  const browser = await chromium.launch();
  for (const [what, options, small] of [['PC', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }, 420], ['iPhone', devices['iPhone 13'], 330]]) {
    const t = await open(browser, options);
    await keys(t, what);
    await list(t, what);
    await places(t, what, small);
    await usages(t, what);
    await wraps(t, what);
    is(`${what}: 画面のエラー`, t.errors, []);
    is(`${what}: 横にはみ出さない`, await t.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await t.context.close();
  }
  await browser.close();
  console.log(bad ? `違うもの ${bad} 件（${count} 件中）` : `${count} 件、すべて同じ`);
  process.exitCode = bad ? 1 : 0;
})();
