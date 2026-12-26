/* 画面の動き。コマンドの解析は explain.js、書き換えは builder.js がする */
(function () {
  'use strict';

  // 前の版の index.html と組み合わさったときは動かさない。そのときは index.html の最後の所が読み込み直す
  const PAGE = '1';
  if (document.documentElement.dataset.page !== PAGE) return;

  /** @type {(id: string) => any} */
  const $ = (id) => document.getElementById(id);
  const { explain, fixPrompt } = window.CmdletExplain;
  const Dict = window.CmdletDict;
  const Net = window.NetText;
  const B = window.CommandBuilder;
  const EXAMPLES = window.CommandExamples;
  const { esc, rich, h, touch, toast, copy, EFFECTS, effectBadge, tokenKinds, badMarks, setSubs, subMarks, paintText, stepList, rowList, alertEls } = window.Dom;
  const { CATEGORIES } = Dict;

  const inputEl = $('command');
  const viewEl = $('command-view');
  const board = $('board');
  const buildEl = $('build');
  /** @type {(name: string) => NodeListOf<HTMLInputElement>} */
  const radios = (name) => document.querySelectorAll(`input[name="${name}"]`);

  let now = explain(''); // 今のコマンドを解析したもの
  let current = null; // 組み立てる欄で選んでいるコマンド（now.commands の 1 つ）
  let picker = null; // コマンドを選ぶ欄を開いているとき { mode, query, cat }
  let hover = null; // 説明の項目に対応する範囲

  // ---------- 元に戻す ----------

  // 組み立てる欄からの書き換えは入力欄を選ばずに行う（選ぶと、スマートフォンでキーボードが出る）。
  // その書き換えはブラウザの「元に戻す」では戻せないので、手で打った分も含めて、ここで覚えておく
  const past = { list: [{ text: '', at: 0 }], i: 0, kind: '', time: 0 };
  const GROUP_MS = 800;
  const MAX_PAST = 300;

  function remember(text, at, kind) {
    if (past.list[past.i].text === text) return;
    const t = Date.now();
    // 続けて打った文字は 1 回で戻せるようにまとめる
    const join = kind && kind === past.kind && t - past.time < GROUP_MS && past.i > 0 && past.i === past.list.length - 1;
    past.list.length = past.i + 1;
    if (join) past.list[past.i] = { text, at };
    else past.list.push({ text, at });
    if (past.list.length > MAX_PAST) past.list.shift();
    past.i = past.list.length - 1;
    past.kind = kind;
    past.time = t;
    showPast();
  }
  function showPast() {
    $('undo').disabled = past.i === 0;
    $('redo').disabled = past.i === past.list.length - 1;
  }
  function travel(step) {
    const to = past.list[past.i + step];
    if (!to) return;
    past.i += step;
    past.kind = '';
    write(to.text, to.at);
    showPast();
    picker = null;
    update();
    selectAt(to.at);
    renderBuild();
  }
  function write(text, at) {
    inputEl.value = text;
    if (at !== undefined) inputEl.setSelectionRange(at, at);
  }

  // ---------- 入力欄の色分け ----------

  function renderView() {
    const src = inputEl.value;
    const n = src.length;
    const kind = tokenKinds(now, n);
    const bad = badMarks(now.errors, n);
    const sub = subMarks(now.subs, n);
    const name = current && current.nameNode && now.commands.length > 1 ? current.nameNode : null;
    viewEl.innerHTML = paintText(src, (i) => [
      kind[i] && `tok-${kind[i]}`,
      sub[i],
      hover && i >= hover[0] && i < hover[1] && 'hl',
      name && i >= name.start && i < name.end && 'sel',
      bad[i] && 'err',
    ].filter(Boolean).join(' '));
  }
  function setHover(range) {
    hover = range;
    renderView();
  }

  function autosize() {
    const y = window.scrollY;
    inputEl.style.height = 'auto';
    inputEl.style.height = `${inputEl.scrollHeight + inputEl.offsetHeight - inputEl.clientHeight}px`;
    // 高さを測るあいだにページが短くなり、下のほうを見ていると表示が上に動くことがあるので戻す
    if (window.scrollY !== y) window.scrollTo(window.scrollX, y);
  }
  // コマンドの欄が画面の高さの半分を超えたら、画面の上に固定しない（固定すると、下の欄がほとんど見えなくなる）
  const MAX_DOCK_RATIO = 0.5;
  function fitDock() {
    /** @type {HTMLElement} */
    const dock = document.querySelector('.command-dock');
    const tall = dock.offsetHeight > document.documentElement.clientHeight * MAX_DOCK_RATIO;
    dock.classList.toggle('tall', tall);
    // 横に並べた「意味」の欄も、組み立てる欄をスクロールしている間は、コマンドの欄のすぐ下に残す
    board.style.setProperty('--dock', tall ? '0px' : `${dock.offsetHeight}px`);
  }

  // ---------- 意味 ----------

  // 上の入力欄の対応する部分に、色を付けられるようにする
  function linked(el, start, end) {
    el.dataset.start = start;
    el.dataset.end = end;
    el.tabIndex = 0;
    el.addEventListener('mouseenter', () => { if (!touch) setHover([start, end]); });
    el.addEventListener('mouseleave', () => { if (!touch) setHover(null); });
    el.addEventListener('focus', () => setHover([start, end]));
    el.addEventListener('blur', () => setHover(null));
    return el;
  }

  function renderEffect() {
    const r = now.effect;
    const box = $('effect');
    const badge = $('effect-badge');
    box.hidden = !r;
    badge.hidden = !r;
    if (!r) return;
    const [name, text] = EFFECTS[r.level];
    badge.className = `badge ${r.level}`;
    badge.textContent = name;
    const list = [...r.what, ...(r.also || []).map((w) => `場合による: ${w}`)];
    // コマンドが 1 つで、変わることが「ひとことで」に書いてあるときは、同じ文を 2 回出さない
    if (r.level === 'change' && list.length === 1 && now.steps.length === 1 && !now.steps[0].kids.length && now.steps[0].text.startsWith(list[0])) {
      box.replaceChildren(effectBadge(r.level), h('span', { text: '実行すると、下の「ひとことで」に書いた変更が起きることがあります。' }));
      return;
    }
    box.replaceChildren(effectBadge(r.level), h('span', { text }), ...(list.length ? [h('ul', {}, list.map((w) => h('li', { html: rich(w) })))] : []));
  }
  // 「ひとことで」の 1 つの項目に付ける印。コマンドが 1 つだけのときは、上の表示と同じなので付けない
  function stepBadge(s) {
    if (!s.cmd || now.commands.length < 2) return null;
    return effectBadge(now.a.effect.own(s.cmd).level);
  }

  function renderAlerts() {
    const box = $('alerts');
    // 出ている印だけ、意味を書く
    const MEANS = { danger: '「危険」は、消えたものを戻せないなど、取り返しがつかない操作です', caution: '「注意」は、影響を確かめてから動かしてほしい操作です', pitfall: '「書き方」は、思ったとおりに動かないかもしれない書き方です' };
    const means = Object.entries(MEANS).filter(([k]) => now.warnings.some((w) => w.level === k)).map(([, t]) => t);
    const fix = (w) => (w.fix === 'sub' ? h('div', {}, h('button', {
      type: 'button',
      text: '$( ) で囲む',
      onclick: () => { const src = inputEl.value; commit({ text: `${src.slice(0, w.start)}$(${src.slice(w.start, w.end)})${src.slice(w.end)}`, at: w.end + 3 }); },
    })) : null);
    box.replaceChildren(...alertEls(now.warnings, (el, start, end) => {
      el.addEventListener('mouseenter', () => { if (!touch) setHover([start, end]); });
      el.addEventListener('mouseleave', () => { if (!touch) setHover(null); });
    }, fix));
    if (means.length) box.append(h('p', { class: 'hint', text: `${means.join('。')}。` }));
    const badge = $('alert-badge');
    const danger = now.warnings.filter((w) => w.level === 'danger').length;
    badge.hidden = !now.warnings.length;
    badge.classList.toggle('danger', danger > 0);
    badge.textContent = danger ? `危険な操作 ${danger} 件` : `注意 ${now.warnings.length} 件`;
  }

  function renderMeaning() {
    const empty = !inputEl.value.trim();
    $('meaning-empty').hidden = !empty;
    $('meaning-body').hidden = empty;
    renderEffect();
    renderAlerts();
    $('summary').replaceChildren(stepList(now.steps, linked, stepBadge));
    $('tree').replaceChildren(rowList(now.rows, linked));
  }
  function renderError() {
    const list = now.errors;
    const el = $('error');
    // 書いている途中の誤りより、書き直しの要る誤りを先に見せる
    const e = list.find((x) => !x.incomplete) || list[0];
    el.hidden = !e;
    el.classList.toggle('soft', Boolean(e && e.incomplete));
    el.innerHTML = e ? rich(e.message) : '';
    $('has-prompt').hidden = !list.some((x) => x.fix === 'prompt');
  }

  // 入力欄のカーソルの位置にある項目に、印を付ける
  function markCurrentRow() {
    const at = document.activeElement === inputEl ? inputEl.selectionStart : -1;
    let best = null;
    for (const el of $('tree').querySelectorAll('.row')) {
      el.classList.remove('current');
      const s = Number(el.dataset.start);
      if (at >= s && at <= Number(el.dataset.end) && el.dataset.start !== undefined && at > -1) best = el;
    }
    if (best) best.classList.add('current');
  }

  // ---------- 書き換え ----------

  // 解析する。思わぬ誤りが起きたときも、画面が前の説明のまま止まらないようにする
  /** @param {string} text */
  function read(text) {
    try {
      return explain(text);
    } catch (e) {
      console.error(e);
      return { ...explain(''), src: text, errors: [{ message: 'このツールの不具合で、説明を出せませんでした。書き方を少し変えると、出せることがあります', start: 0, end: 0, incomplete: false }] };
    }
  }
  // 解析し直して、組み立てる欄のほかを描き直す
  function update() {
    // 前の知らせの「元に戻す」が残っていると、何を戻すのかが分からなくなる
    for (const b of document.querySelectorAll('.toast button')) b.parentElement.remove();
    const k = current ? now.commands.indexOf(current) : -1;
    now = read(inputEl.value);
    setSubs('command', [now]);
    current = now.commands[k] && editable(now.commands[k]) ? now.commands[k] : editableCommands()[0] || null;
    hover = null;
    renderView();
    autosize();
    renderError();
    $('looks-script').hidden = !looksScript(inputEl.value);
    renderMeaning();
    markCurrentRow();
    keep();
  }
  const editable = (c) => c.nameNode && c.nameNode.type === 'string' && c.word !== null;
  const editableCommands = () => now.commands.filter(editable);
  // 位置 at にあるコマンドのうち、いちばん内側のものを選ぶ
  function selectAt(at) {
    const list = editableCommands().filter((c) => c.start <= at && at <= c.end);
    if (list.length) current = list[list.length - 1];
  }

  // builder.js の結果を入力欄に入れる
  // typing は組み立てる欄の入力欄で文字を打っているとき。打っている入力欄を作り直すと、変換中の文字が消えるので、欄は描き直さない
  /** @param {any} result @param {{ typing?: boolean, select?: number }} [options] */
  function commit(result, { typing = false, select } = {}) {
    write(result.text, result.at === undefined ? result.text.length : result.at);
    remember(result.text, inputEl.selectionStart, typing ? 'form' : '');
    update();
    if (select !== undefined) selectAt(select);
    renderView();
    if (typing) dirty = true;
    else renderBuild();
  }

  // ---------- 組み立てる ----------

  // 打っているあいだに書き換えた分を、入力欄から離れたときに描き直す。
  // ボタンを押している途中で描き直すと、押したことが伝わらないので、指やマウスが離れるまで待つ
  let dirty = false;
  let pressing = false;
  document.addEventListener('pointerdown', () => { pressing = true; }, true);
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => { setTimeout(() => { pressing = false; refresh(); }, 150); }, true);
  function refresh() {
    if (!dirty || pressing) return;
    const a = document.activeElement;
    if (a && buildEl.contains(a) && a.matches('input[type="text"]')) return;
    renderBuild();
  }
  buildEl.addEventListener('focusout', () => setTimeout(refresh, 0));

  const waiting = new Set(); // 値を入れるために開いてあるだけで、まだコマンドに入っていない引数
  const custom = new Set(); // 候補から選ばずに、自分で書いている引数
  const moreOpen = new Set(); // 開いてある「ほかの引数」
  let filter = { text: '', prop: '', op: '-eq', value: '' }; // 「条件を作る」に入れてあるもの
  let last = '';

  // 描き直す前に選んでいた入力欄を、描き直したあとも選んだままにする
  function renderBuild() {
    dirty = false;
    /** @type {any} */
    const a = document.activeElement;
    const key = a && buildEl.contains(a) ? a.dataset.key : null;
    const range = key && a.matches('input[type="text"], input[type="search"]') ? [a.selectionStart, a.selectionEnd] : null;
    const id = current ? `${now.commands.indexOf(current)} ${current.name}` : '';
    if (id !== last) { waiting.clear(); custom.clear(); filter = { text: '', prop: '', op: '-eq', value: '' }; last = id; }
    const list = editableCommands();
    buildEl.replaceChildren(...(picker || !list.length ? [pickerPanel(list)] : [chainPanel(list), commandPanel(current), linkPanel(current)]).filter(Boolean));
    if (key) focusKey(key, range);
  }
  function focusKey(key, range) {
    const el = [...buildEl.querySelectorAll('[data-key]')].find((x) => x.dataset.key === key);
    if (!el) return;
    el.focus({ preventScroll: !range });
    if (range && el.setSelectionRange) el.setSelectionRange(range[0], range[1]);
  }

  // ---- 書いてあるコマンドの一覧 ----

  function chainPanel(list) {
    if (list.length < 2) return null;
    const chips = [];
    list.forEach((c, k) => {
      if (k) {
        const p = list[k - 1];
        const op = c.pipe === p.pipe && c.at === p.at + 1 ? '|' : p.start <= c.start && c.end <= p.end ? '›' : /\n/.test(inputEl.value.slice(p.end, c.start)) ? '↵' : '…';
        chips.push(h('span', { class: 'joint', text: op }));
      }
      chips.push(h('button', {
        type: 'button', class: 'chip', text: c.word, 'aria-pressed': String(c === current), 'data-key': `chain ${k}`,
        onclick: () => { current = c; renderView(); renderBuild(); },
      }));
    });
    return h('div', { class: 'chips chain', role: 'group', 'aria-label': '組み立てるコマンドを選ぶ' }, chips);
  }

  // ---- 選んでいるコマンド ----

  const short = (t) => (t || '').replace(/ ?\{v\} ?/g, '…');
  function commandPanel(c) {
    const box = h('div', {});
    const sum = c.info ? c.info.sum : c.native ? c.native.sum : c.kind === 'cmdlet' ? window.CmdletExplain.byVerb(c.name) : '';
    const alias = c.alias ? `<code>${esc(c.name)}</code> の別名。` : '';
    box.append(h('div', { class: 'now-command' },
      h('p', { class: 'now-name', html: `<code>${esc(c.word)}</code> ${alias}${rich(sum)}` }),
      h('div', { class: 'now-tools' },
        c.alias && !c.alias.own ? h('button', { type: 'button', text: `${c.name} と書く`, title: '別名を、もとの名前に書き換える', 'data-key': 'full', onclick: () => commit(B.setName(inputEl.value, current, current.name), { select: current.start }) }) : null,
        h('button', { type: 'button', text: 'ほかのコマンドに替える', 'data-key': 'replace', onclick: () => openPicker('replace') }),
        h('button', { type: 'button', text: 'このコマンドを消す', 'data-key': 'remove', onclick: () => commit(B.removeCommand(inputEl.value, current)) }))));
    if (c.kind !== 'cmdlet') {
      box.append(h('p', { class: 'hint', text: { function: 'この入力の中で作った関数です。引数は上の欄で書き換えてください。', native: 'Windows のプログラムは、項目を選んで組み立てられません。引数は上の欄で書き換えてください。' }[c.kind] || 'このコマンドは、このツールの辞書にありません。上の欄で書き換えてください。' }));
      return box;
    }
    box.append(...whereForm(c), ...paramFields(c));
    return box;
  }

  // 引数を、よく使うもの、ほかのもの、どのコマンドにもあるものに分ける
  function groups(c) {
    const { spec } = c;
    // 要約の文に出てくる引数は、よく使うもの
    const main = new Set(c.info ? [...c.info.say.matchAll(/[A-Za-z]\w+/g)].map((m) => m[0]) : []);
    const pos = (p) => Math.min(...[...p.sets.values()].map((s) => (s.pos < 0 ? 99 : s.pos)));
    // Where-Object の -GT や -Like のように、どれか 1 つを選ぶ引数が多いときは、ほかのものに入れる
    const need = (p) => [...p.sets.values()].some((s) => s.must);
    const modes = spec.params.filter((p) => p.sw && need(p)).length;
    const must = (p) => need(p) && !(p.sw && modes > 3);
    const usual = [];
    const rest = [];
    const common = [];
    for (const p of spec.params) {
      const text = short(Dict.paramText(c.name, p.name));
      if (p.common) common.push(p);
      else if (p.name === 'InputObject' && c.piped) continue;
      else if (main.has(p.name) || pos(p) === 0 || must(p) || (spec.params.length < 12 && text)) usual.push(p);
      else rest.push(p);
    }
    usual.sort((x, y) => pos(x) - pos(y) || Number(x.sw) - Number(y.sw));
    rest.sort((x, y) => Number(!Dict.paramText(c.name, x.name)) - Number(!Dict.paramText(c.name, y.name)));
    // 試すだけにする引数は、変更のあるコマンドでは先に見せる
    if (spec.should) for (const n of ['WhatIf', 'Confirm']) { const k = common.findIndex((p) => p.name === n); if (k >= 0) usual.push(...common.splice(k, 1)); }
    return { usual, rest, common };
  }

  function paramFields(c) {
    const { usual, rest, common } = groups(c);
    const more = (id, title, list) => {
      if (!list.length) return null;
      const used = list.filter((p) => c.bind.get(p.name));
      const body = h('div', { class: 'options' });
      const fill = (text) => {
        const w = norm(text);
        body.replaceChildren(...list.filter((p) => !w || norm(`${p.name} ${Dict.paramText(c.name, p.name)}`).includes(w)).map((p) => paramRow(c, p)));
      };
      fill('');
      const box = h('details', { class: 'more', open: moreOpen.has(id) || used.length > 0 },
        h('summary', { text: `${title}（${list.length}）` }),
        list.length > 12 ? h('input', { type: 'search', class: 'more-filter', placeholder: '引数を探す', 'aria-label': '引数を探す', oninput: (e) => fill(e.target.value) }) : null, body);
      box.addEventListener('toggle', () => { if (box.open) moreOpen.add(id); else moreOpen.delete(id); });
      return box;
    };
    return [
      usual.length ? h('h3', { text: '引数' }) : null,
      usual.length ? h('div', { class: 'options' }, usual.map((p) => paramRow(c, p))) : null,
      more('rest', 'ほかの引数', rest), more('common', 'どのコマンドでも使える引数', common),
    ].filter(Boolean);
  }

  const HINT = { n: '例: 10', b: '例: $_.Length -gt 1MB', h: "例: @{ Name = '値' }", d: '例: 2026-01-31', u: '例: https://example.com/', t: '例: 00:10:00' };
  const NAME_HINT = { Path: '例: C:\\work', LiteralPath: '例: C:\\work', FilePath: '例: .\\out.txt', Destination: '例: D:\\backup', Filter: '例: *.log', Include: '例: *.log', Exclude: '例: *.tmp', ComputerName: '例: server01', Pattern: '例: ERROR', Encoding: '例: UTF8', Property: '例: Name, Length' };

  function paramRow(c, p) {
    const key = `param ${p.name}`;
    const b = c.bind.get(p.name);
    const b0 = b && b.hidden ? null : b;
    const open = Boolean(b0) || waiting.has(key);
    const text = short(Dict.paramText(c.name, p.name)) || '詳しい説明は、まだありません';
    const only = p.only === '7' && now.a.core(c) && !now.a.both(p, c) ? '（PowerShell 7 だけ）' : p.only === '5' && now.a.core(c) && !now.a.both(p, c) ? '（Windows PowerShell 5.1 だけ）' : '';
    const must = c.bind.need.includes(p) && !c.piped;
    const other = b0 ? [] : B.rivals(c, p);
    const box = h('div', { class: `option${b0 ? ' on' : ''}` },
      h('label', { class: 'option-head' },
        h('input', {
          type: 'checkbox', checked: open, 'data-key': key,
          onchange: (e) => {
            // 値を打ったあと、欄を描き直す前に押されることがあるので、今の入力から調べ直す
            const was = bindNow(p);
            if (!e.target.checked) { waiting.delete(key); custom.delete(key); if (was) commit(B.removeParam(inputEl.value, current, was), { select: current.start }); else renderBuild(); return; }
            if (p.sw) { commit(addNew(p, null), { select: c.start }); return; }
            waiting.add(key);
            renderBuild();
            focusKey(`${key} value`);
          },
        }),
        h('span', {}, h('span', { class: 'option-name', text: `-${p.name}` }), h('span', { class: 'option-desc', html: rich(`${text}${only}`) }), must ? h('span', { class: 'tag', text: '必須' }) : null, !b0 && other.length ? h('span', { class: 'tag', text: `選ぶと ${other.map((x) => `-${x.param.name}`).join('、')} は外れる` }) : null)));
    if (open && !p.sw) box.append(h('div', { class: 'field-row' }, valueInput(c, p, b0, key)), ...propChips(c, p, b0));
    return box;
  }
  // 一緒に使えない引数があれば、代わりに外してから足す
  function addNew(p, v) {
    const out = B.rivals(current, p);
    if (!out.length) return B.addParam(inputEl.value, current, p, v);
    const r = B.dropRivals(inputEl.value, current, p);
    toast(`-${p.name} と一緒に使えない ${[...new Set(out.map((b) => `-${b.param.name}`))].join('、')} を外しました`, () => travel(-1));
    return B.addParam(r.text, r.c, p, v);
  }
  const bindNow = (p) => { const b = current.bind.get(p.name); return b && !b.hidden ? b : null; };
  function apply(p, v, typing) {
    const at = current.start;
    const b = bindNow(p);
    if (v.trim() === '') { if (b) { waiting.add(`param ${p.name}`); commit(B.removeParam(inputEl.value, current, b), { typing, select: at }); } return; }
    commit(b && b.value ? B.setParam(inputEl.value, current, b, v) : b ? { text: `${inputEl.value.slice(0, b.node.end)} ${B.write(p, v)}${inputEl.value.slice(b.node.end)}`, at: b.node.end + 1 + B.write(p, v).length } : addNew(p, v), { typing, select: at });
  }
  function valueInput(c, p, b, key) {
    const shown = b && b.value ? B.shown(p, b.value, inputEl.value) : '';
    const words = p.values.length ? p.values : p.kind === 'B' ? ['$true', '$false'] : Object.keys(Dict.CHOICES[p.kind] || Dict.CHOICES[p.name] || {});
    const known = words.find((w) => w.toLowerCase() === shown.toLowerCase());
    if (words.length && words.length <= 60 && !p.list && !custom.has(key) && (!shown || known)) {
      const T = Dict.CHOICES[p.kind] || Dict.CHOICES[p.name] || {};
      const OWN = '\u0000';
      return h('select', {
        'data-key': `${key} value`, 'aria-label': `-${p.name} の値`,
        onchange: (e) => { if (e.target.value === OWN) { custom.add(key); renderBuild(); focusKey(`${key} value`); return; } apply(p, e.target.value, false); },
      }, h('option', { value: '', disabled: Boolean(shown), text: '選んでください' }), words.map((w) => h('option', { value: w, text: T[w] ? `${w}：${T[w]}` : w, selected: w === known })), h('option', { value: OWN, text: 'ほかの値を書く' }));
    }
    let before = shown;
    return h('input', {
      type: 'text', 'data-key': `${key} value`, 'aria-label': `-${p.name} の値`, value: shown, placeholder: NAME_HINT[p.name] || HINT[p.kind] || (words.length ? `例: ${words[0]}` : '値'),
      spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
      oninput: (e) => { if (e.target.value === before) return; before = e.target.value; apply(p, before, true); },
      onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); },
    });
  }
  // 前のコマンドが返すものから、選べる項目の名前を並べる
  const propsOf = (kind) => [...(Net.PROPS[kind] || new Map())].map(([n, t]) => [window.CommandComplete.proper(n), t]);
  function propChips(c, p, b) {
    if (!/^(?:Property|ExpandProperty|GroupBy)$/.test(p.name) || !c.getKind) return [];
    const names = () => { const x = bindNow(p); return (x && x.value ? B.shown(p, x.value, inputEl.value) : '').split(',').map((v) => v.trim()).filter(Boolean); };
    const have = b ? names() : [];
    return [h('div', { class: 'chips prop-chips' }, propsOf(c.getKind).slice(0, 14).map(([n, t]) => {
      const on = have.some((x) => x.toLowerCase() === n.toLowerCase());
      return h('button', {
        type: 'button', class: 'chip', 'aria-pressed': String(on), title: n, text: t, 'data-key': `prop ${p.name} ${n}`,
        onclick: () => { const list = names(); const had = list.some((x) => x.toLowerCase() === n.toLowerCase()); apply(p, (had ? list.filter((x) => x.toLowerCase() !== n.toLowerCase()) : p.list ? [...list, n] : [n]).join(', '), false); },
      });
    }))];
  }

  // ---- 条件を作る（Where-Object） ----

  const COMPARES = [['-eq', 'と同じ'], ['-ne', 'と違う'], ['-gt', 'より大きい（日時なら、より後）'], ['-ge', '以上'], ['-lt', 'より小さい（日時なら、より前）'], ['-le', '以下'], ['-like', 'の形に合う（* を使える）'], ['-notlike', 'の形に合わない'], ['-match', 'に合う（正規表現）'], ['-notmatch', 'に合わない（正規表現）']];
  function whereForm(c) {
    if (c.name !== 'Where-Object') return [];
    const props = propsOf(c.getKind);
    if (!filter.prop && props.length) filter.prop = props[0][0];
    const b = c.bind.get('FilterScript');
    const simple = c.bind.get('Property');
    const old = b && b.value && b.value.type === 'scriptblock' ? B.shown({ kind: 'b' }, b.value, inputEl.value) : '';
    const text = () => {
      const v = filter.value.trim();
      const plain = /^(?:\$|\(|\[|["'])/.test(v) || /^-?[\d.]+(?:kb|mb|gb|tb)?$/i.test(v);
      return v && filter.prop ? `$_.${filter.prop} ${filter.op} ${plain ? v : `'${v.replace(/'/g, "''")}'`}` : '';
    };
    const put = (join) => {
      const c = current;
      const b = c.bind.get('FilterScript');
      const old = b && b.value && b.value.type === 'scriptblock' ? B.shown({ kind: 'b' }, b.value, inputEl.value) : '';
      const t = text();
      if (!t) { toast('項目と値を入れてください'); return; }
      const all = join && old ? `${old} ${join} ${t}` : t;
      const src = inputEl.value;
      if (simple && !b) {
        // Where-Object Status -eq Running の形は、{ } の形に書き換える
        const { args } = c.node;
        commit({ text: `${src.slice(0, args[0].start)}{ ${all} }${src.slice(args[args.length - 1].end)}`, at: args[0].start + all.length + 4 }, { select: c.start });
      } else if (b && b.value) commit({ text: `${src.slice(0, b.value.start)}{ ${all} }${src.slice(b.value.end)}`, at: b.value.start + all.length + 4 }, { select: c.start });
      else commit({ text: `${src.slice(0, B.tail(c))} { ${all} }${src.slice(B.tail(c))}`, at: B.tail(c) + all.length + 5 }, { select: c.start });
    };
    return [h('h3', { text: '条件を作る' }), h('div', { class: 'where-form' },
      props.length
        ? h('select', { 'aria-label': '項目', 'data-key': 'where prop', onchange: (e) => { filter.prop = e.target.value; } }, props.map(([n, t]) => h('option', { value: n, text: `${t}（${n}）`, selected: n === filter.prop })))
        : h('input', { type: 'text', 'aria-label': '項目', 'data-key': 'where prop', placeholder: '項目（例: Name）', value: filter.prop, spellcheck: 'false', autocapitalize: 'off', oninput: (e) => { filter.prop = e.target.value.trim(); } }),
      h('span', { class: 'where-ga', text: 'が' }),
      h('input', { type: 'text', 'aria-label': '比べる値', 'data-key': 'where value', placeholder: '値（例: 100MB）', value: filter.value, spellcheck: 'false', autocapitalize: 'off', oninput: (e) => { filter.value = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) put(''); } }),
      h('select', { 'aria-label': '比べ方', 'data-key': 'where op', onchange: (e) => { filter.op = e.target.value; } }, COMPARES.map(([v, t]) => h('option', { value: v, text: `${t}  ${v}`, selected: v === filter.op })))),
    h('div', { class: 'now-tools' },
      h('button', { type: 'button', text: old || simple ? 'この条件に替える' : 'この条件を入れる', 'data-key': 'where put', onclick: () => put('') }),
      old ? h('button', { type: 'button', text: '「かつ」で足す', 'data-key': 'where and', onclick: () => put('-and') }) : null,
      old ? h('button', { type: 'button', text: '「または」で足す', 'data-key': 'where or', onclick: () => put('-or') }) : null)];
  }

  // ---- 次につなぐ ----

  function linkPanel(c) {
    const out = c.node.redirs.find((r) => (r.op === '>' || r.op === '>>') && !r.from);
    const fileKey = 'redir';
    const link = (how, text) => h('button', { type: 'button', text, 'data-key': `link ${how}`, onclick: () => openPicker(how) });
    const isNull = out && /^\$null$/i.test(inputEl.value.slice(out.target.start, out.target.end));
    return h('div', { class: 'link-panel' },
      h('h3', { text: '結果の行き先' }),
      out ? h('div', { class: 'field-row' },
        h('span', { class: 'value-name', text: isNull ? '捨てる（$null）' : out.op === '>>' ? '書き足すファイル' : '書き込むファイル' }),
        isNull ? null : h('input', { type: 'text', 'data-key': fileKey, 'aria-label': 'ファイル', value: B.shown({ kind: '' }, out.target, inputEl.value), spellcheck: 'false', autocapitalize: 'off', oninput: (e) => { if (e.target.value.trim()) commit(B.setRedir(inputEl.value, current, out.op, e.target.value), { typing: true, select: c.start }); } }),
        h('button', { type: 'button', class: 'icon-button', text: '✕', 'aria-label': '行き先を外す', onclick: () => commit(B.setRedir(inputEl.value, current, '>', ''), { select: c.start }) }))
        : h('div', { class: 'now-tools', style: 'margin-top: 0' },
          h('button', { type: 'button', text: 'ファイルに書き込む（>）', 'data-key': 'to file', onclick: () => { commit(B.setRedir(inputEl.value, current, '>', 'out.txt'), { select: c.start }); focusKey(fileKey, [0, 7]); } }),
          h('button', { type: 'button', text: 'ファイルに書き足す（>>）', 'data-key': 'to file2', onclick: () => { commit(B.setRedir(inputEl.value, current, '>>', 'out.txt'), { select: c.start }); focusKey(fileKey, [0, 7]); } }),
          h('button', { type: 'button', text: '画面に出さない（> $null）', 'data-key': 'to null', onclick: () => commit(B.setRedir(inputEl.value, current, '>', '$null'), { select: c.start }) })),
      h('h3', { text: '次につなぐ' }),
      h('div', { class: 'now-tools', style: 'margin-top: 0' }, link('|', '結果を次のコマンドに渡す（|）'), link('\n', '次の行で、別のコマンドを動かす')));
  }

  // ---- コマンドを選ぶ ----

  const POPULAR = ['Get-ChildItem', 'Copy-Item', 'Move-Item', 'Remove-Item', 'New-Item', 'Get-Content', 'Set-Content', 'Select-String', 'Get-Process', 'Stop-Process', 'Get-Service', 'Restart-Service', 'Get-Date', 'Test-NetConnection', 'Get-NetTCPConnection', 'Invoke-WebRequest', 'Invoke-RestMethod', 'Get-WinEvent', 'Import-Csv', 'Compress-Archive', 'Invoke-Command', 'Get-Help'];
  const FILTERS = ['Where-Object', 'Sort-Object', 'Select-Object', 'ForEach-Object', 'Measure-Object', 'Group-Object', 'Select-String', 'Format-Table', 'Format-List', 'Export-Csv', 'ConvertTo-Json', 'Set-Content', 'Out-File', 'Tee-Object', 'Out-GridView', 'Set-Clipboard', 'Get-Member', 'Remove-Item', 'Copy-Item', 'Stop-Process', 'Out-Null'];
  const TITLES = { new: 'コマンドを選ぶ', replace: '替えるコマンドを選ぶ', '|': '結果を渡す、次のコマンドを選ぶ', '\n': '次の行で動かすコマンドを選ぶ' };

  // 長い一覧の下のほうを押して中身が替わったとき、組み立てる欄の始まりが見えるように、上へ動かす
  function showBuildTop() {
    const dock = document.querySelector('.command-dock').getBoundingClientRect();
    const gap = buildEl.getBoundingClientRect().top - Math.max(0, dock.bottom) - 12;
    if (gap < 0) window.scrollBy(0, gap);
  }
  function openPicker(mode) {
    picker = { mode, query: '', cat: '' };
    renderBuild();
    showBuildTop();
    // スマートフォンでは、キーボードが出て一覧が隠れるので、探す欄を自動では選ばない
    if (!touch) focusKey('pick');
  }

  // 同じ意味の、別の言い方でも見つかるようにする
  const SYNONYMS = [
    ['フォルダ', 'フォルダー', 'ディレクトリ'], ['削除', '消す', '消去'], ['検索', '探す', '調べる'], ['解凍', '展開'], ['停止', '止める', '終了', '強制終了'], ['表示', '見る', '出す'], ['ダウンロード', '取ってくる'], ['置換', '置き換え'],
    ['ソート', '並べ替え', '並べる'], ['作成', '作る'], ['変更', '変える'], ['容量', '空き', '大きさ', 'サイズ'], ['権限', 'アクセス権', 'パーミッション'], ['比較', '比べる', '違い'], ['移動', '移す'], ['複製', 'コピー'], ['接続', 'つなぐ', 'つなが'], ['重複', '同じもの'],
    ['タスク', 'タスク', 'スケジュール'], ['ジョブ', 'バックグラウンドで'], ['リモート', '別のパソコン'], ['インストール', '入れる'], ['アンインストール', '消す'], ['絞り込み', 'フィルター', '条件に合う'], ['合計', '集計', '個数'], ['ログ', 'イベントログ', '記録'], ['再起動', 'もう一度始める'], ['圧縮', 'zip'],
  ];
  const norm = (s) => s.toLowerCase().normalize('NFKC');
  function wordsOf(query) {
    return norm(query).split(/\s+/).filter(Boolean).map((w) => [w, ...SYNONYMS.filter((g) => g.includes(w)).flat().filter((x) => x !== w)]);
  }
  function score(words, name, main, more) {
    let total = 0;
    for (const alts of words) {
      let best = 0;
      for (const w of alts) {
        if (name === w) best = Math.max(best, 100);
        else if (name.startsWith(w)) best = Math.max(best, 50);
        else if (name.includes(w)) best = Math.max(best, 20);
        if (main.includes(w)) best = Math.max(best, 30);
        else if (more && more.includes(w)) best = Math.max(best, 5);
      }
      if (!best) return 0;
      total += best;
    }
    return total;
  }
  const infos = [...Dict.INFO.values()];
  const shortNames = new Map();
  for (const [n, x] of window.CmdletBind.aliases) shortNames.set(x.to, [...(shortNames.get(x.to) || []), n]);
  const moreText = new Map();
  // 別名と引数の説明も、探す対象にする
  function moreOf(i) {
    if (!moreText.has(i)) { const s = window.CmdletBind.specOf(i.name); moreText.set(i, norm([...(shortNames.get(i.name) || []), ...(s ? s.params.filter((p) => !p.common).map((p) => `${p.name} ${Dict.paramText(i.name, p.name)}`) : [])].join('\n'))); }
    return moreText.get(i);
  }
  function search(query) {
    const words = wordsOf(query);
    const q = norm(query.trim());
    // 同じくらい合うものは、よく使うコマンドを先に出す
    const usual = (i) => (POPULAR.includes(i.name) || FILTERS.includes(i.name) ? 4 : 0) + ((shortNames.get(i.name) || []).includes(q) ? 100 : 0);
    const commands = infos.map((i) => { const p = score(words, norm(i.name), norm(i.sum), moreOf(i)); return { i, p: p && p + usual(i) }; }).filter((x) => x.p).sort((a, b) => b.p - a.p).map((x) => x.i);
    const examples = EXAMPLES.map((x) => ({ x, p: score(words, norm(x.cmd.split(' ')[0]), norm(x.name), norm(x.cmd)) })).filter((x) => x.p).sort((a, b) => b.p - a.p).map((x) => x.x);
    // grep などの Linux のコマンドの名前でも、同じことのできるコマンドを出す
    const unix = window.CmdletExplain.UNIX[q];
    const same = unix ? [...unix[0].matchAll(/[A-Z][a-z]+-[A-Z]\w+/g)].map((m) => Dict.infoOf(m[0])).filter(Boolean) : [];
    return { commands: [...same, ...commands.filter((i) => !same.includes(i))], examples };
  }

  function choose(name) {
    const src = inputEl.value;
    const mode = picker ? picker.mode : 'new';
    let r;
    if (mode === 'replace') r = B.changeCommand(src, current, name);
    else if (mode === 'new' || !current) { const t = src.trimEnd(); r = { text: t ? `${t}\n${name}` : name }; } else r = B.append(src, current, mode, name);
    if (r.at === undefined) r.at = r.text.length;
    picker = null;
    commit(r, { select: r.at });
    showBuildTop();
  }
  function chooseExample(x) {
    const before = past.i;
    picker = null;
    closeExamples();
    commit({ text: x.cmd, at: 0 }, { select: 0 });
    setView('meaning');
    showBuildTop();
    toast(`「${x.name}」の例を入れました`, () => travel(before - past.i));
  }

  const LEVEL = { r: 'read', s: 'shell', c: 'change', m: 'maybe', i: 'maybe' };
  const exampleLevels = new Map();
  function exampleLevel(x) {
    if (!exampleLevels.has(x)) exampleLevels.set(x, explain(x.cmd).effect.level);
    return exampleLevels.get(x);
  }
  const exampleButton = (x) => h('button', { type: 'button', class: 'pick example', onclick: () => chooseExample(x) }, h('span', {}, `${x.name} `, effectBadge(exampleLevel(x))), h('code', { text: x.cmd }));
  const section = (title, items) => (items.length ? [h('h3', { text: title }), h('div', { class: 'pick-list' }, items)] : []);

  // 例を選ぶ画面。例が多いので、探す欄と分類で絞り込めるようにする
  const examplesEl = $('examples');
  let exampleCat = '';
  function fillExamples() {
    const q = $('examples-query').value.trim();
    const found = q ? search(q).examples : EXAMPLES;
    const list = found.filter((x) => (!exampleCat || x.cat === exampleCat) && (!$('examples-read').checked || exampleLevel(x) === 'read'));
    for (const b of $('examples-cats').children) b.setAttribute('aria-pressed', String(b.dataset.cat === exampleCat));
    // 探したときは近いものから、探していないときは分類ごとに並べる
    const parts = q ? section(`${list.length} 件`, list.map(exampleButton)) : CATEGORIES.flatMap(([id, name]) => section(name, list.filter((x) => x.cat === id).map(exampleButton)));
    $('examples-list').replaceChildren(...parts, ...(list.length ? [] : [h('p', { class: 'hint', text: '見つかりません。別の言葉で探すか、分類の選択を外してください。' })]));
    $('examples-list').scrollTop = 0;
  }
  function openExamples(query, cat) {
    $('examples-query').value = query || '';
    exampleCat = cat || '';
    fillExamples();
    if (examplesEl.showModal) examplesEl.showModal(); else examplesEl.setAttribute('open', '');
    (touch ? $('examples-close') : $('examples-query')).focus();
  }
  function closeExamples() {
    if (examplesEl.close) examplesEl.close(); else examplesEl.removeAttribute('open');
  }

  function pickerPanel(list) {
    if (!picker) picker = { mode: 'new', query: '', cat: '' };
    if (picker.mode !== 'new' && !list.length) picker.mode = 'new';
    const { mode } = picker;
    const results = h('div', {});
    const button = (i) => h('button', { type: 'button', class: 'pick', onclick: () => choose(i.name) }, h('code', { text: i.name }), h('span', { html: rich(`${i.sum} `) }, effectBadge(LEVEL[i.effect])));
    const fill = () => {
      const q = picker.query.trim();
      let commands;
      let examples = [];
      let title = 'コマンド';
      if (q) ({ commands, examples } = search(q));
      else if (picker.cat) {
        commands = infos.filter((i) => i.cat === picker.cat);
        examples = EXAMPLES.filter((x) => x.cat === picker.cat);
      } else {
        title = mode === '|' ? 'よくつなぐコマンド' : 'よく使うコマンド';
        commands = (mode === '|' ? FILTERS : POPULAR).map((n) => Dict.infoOf(n));
      }
      // 例はコマンドをまるごと入れ替えるので、つなぐときには出さない
      if (mode !== 'new') examples = [];
      const FEW = 6;
      const rest = examples.length - FEW;
      results.replaceChildren(
        ...section('やりたいこと', examples.slice(0, rest > 1 ? FEW : examples.length).map(exampleButton)),
        ...(rest > 1 ? [h('button', { type: 'button', class: 'link-button', text: `ほかの例も見る（あと ${rest} 件）`, onclick: () => openExamples(picker.query, picker.cat) })] : []),
        ...section(title, commands.slice(0, q ? 30 : 300).map(button)));
      if (!commands.length && !examples.length) results.append(h('p', { class: 'hint', text: '見つかりません。別の言葉で探すか、上の欄にコマンドを直接書いてください。' }));
      for (const b of cats.querySelectorAll('.chip')) b.setAttribute('aria-pressed', String(!q && b.dataset.cat === picker.cat));
    };
    const cats = h('div', { class: 'chips cats', role: 'group', 'aria-label': '分類' }, CATEGORIES.map(([id, name]) => h('button', {
      type: 'button', class: 'chip', text: name, 'data-cat': id,
      onclick: () => { picker.cat = picker.cat === id && !picker.query ? '' : id; picker.query = ''; box.querySelector('input').value = ''; fill(); },
    })));
    const box = h('div', { class: 'picker' },
      h('div', { class: 'card-head' }, h('h3', { style: 'margin: 0', text: TITLES[mode] }), list.length ? h('div', { class: 'head-tools' }, h('button', { type: 'button', class: 'head-button', text: 'やめる', onclick: () => { picker = null; renderBuild(); } })) : null),
      h('input', { type: 'search', 'data-key': 'pick', value: picker.query, placeholder: 'したいことや、コマンドの名前で探す（例: 圧縮、ポート、ls）', 'aria-label': 'コマンドを探す', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', oninput: (e) => { picker.query = e.target.value; fill(); } }),
      cats, results);
    fill();
    return box;
  }

  // ---------- 共有 URL と、書きかけの保存 ----------

  // コマンドにはパスワードなどが入ることがあるので、アドレス欄には自動で入れず、「共有」を押したときだけ URL にする。
  // 読み込み直しても消えないように、このタブを閉じるまでの間だけ、ブラウザの中に残す
  const STORE = 'powershell-command-builder';
  function keep() {
    try { sessionStorage.setItem(STORE, inputEl.value); } catch (_) {
      // 大きすぎて残せないとき。前に残した古いものが、開き直したときに出てこないように消す
      try { sessionStorage.removeItem(STORE); } catch (_e) { /* 保存できないブラウザでも、使い続けられる */ }
    }
    if (location.hash) try { history.replaceState(null, '', location.href.split('#')[0]); } catch (_) { /* 上と同じ */ }
  }
  function kept() {
    try { return sessionStorage.getItem(STORE); } catch (_) { return null; }
  }
  function fromHash() {
    const v = new URLSearchParams(location.hash.slice(1)).get('c');
    return v ? v.replace(/\r\n?/g, '\n') : null;
  }
  function shareUrl() {
    // 最後が . や * などの記号だと、チャットやメールに貼ったとき、そこがリンクから外れることがあるので、% の書き方にする
    const hash = new URLSearchParams({ c: inputEl.value }).toString().replace(/[-._*]$/, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
    return `${location.href.split('#')[0]}#${hash}`;
  }

  // ---------- 準備 ----------

  function setView(view) {
    board.dataset.view = view;
    for (const r of radios('view')) r.checked = r.value === view;
  }

  const TAB = 'powershell-command-builder-tab';
  function showTab(tab) {
    $('tab-command').hidden = tab !== 'command';
    $('tab-script').hidden = tab !== 'script';
    document.body.classList.toggle('wide', tab === 'script');
    for (const r of radios('tab')) r.checked = r.value === tab;
    try { sessionStorage.setItem(TAB, tab); } catch (_) { /* 覚えられなくても困らない */ }
    if (tab === 'script') window.ScriptApp.shown();
    else { autosize(); fitDock(); }
  }
  let scriptTop = 0; // 「スクリプト」のタブで見ていた高さ
  function openFromScript(text) {
    scriptTop = window.scrollY;
    showTab('command');
    $('back-to-script').hidden = false;
    picker = null;
    commit({ text, at: 0 });
    setView('meaning');
    window.scrollTo(0, 0);
  }
  function setupTabs() {
    for (const r of radios('tab')) r.addEventListener('change', () => { $('back-to-script').hidden = true; showTab(r.value); });
    $('back-to-script').addEventListener('click', () => { $('back-to-script').hidden = true; showTab('script'); window.scrollTo(0, scriptTop); });
    $('to-script').addEventListener('click', () => { window.ScriptApp.open(inputEl.value); showTab('script'); window.scrollTo(0, 0); });
    window.ScriptApp.start({ openCommand: openFromScript });
  }
  // 「コマンド」の欄に、スクリプトを丸ごと貼り付けたと思われるか
  function looksScript(text) {
    return text.split('\n').length >= 8 && now.steps.some((s) => s.kind !== 'do' && s.kind !== 'keep');
  }

  function setupInput() {
    inputEl.addEventListener('input', (e) => {
      // 補完で入れた分は、手で打った分とは別に戻せるようにする
      remember(inputEl.value, inputEl.selectionStart, e.detail === 'complete' ? '' : 'type');
      picker = null;
      update();
      selectAt(inputEl.selectionStart);
      renderView();
      renderBuild();
    });
    // 画面からコピーしたときの、行の先頭の PS C:\> を外す
    inputEl.addEventListener('paste', (e) => {
      const raw = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
      const text = raw.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
      const plain = inputEl.selectionStart === 0 || inputEl.value[inputEl.selectionStart - 1] === '\n' ? fixPrompt(text) : text;
      if (plain === raw) return;
      e.preventDefault();
      inputEl.setRangeText(plain, inputEl.selectionStart, inputEl.selectionEnd, 'end');
      inputEl.dispatchEvent(new Event('input'));
      if (plain !== text) toast('行の先頭の「PS …>」は、PowerShell の画面に出ている印なので外しました');
    });
    inputEl.addEventListener('beforeinput', (e) => {
      if (e.inputType === 'historyUndo') { e.preventDefault(); travel(-1); }
      if (e.inputType === 'historyRedo') { e.preventDefault(); travel(1); }
    });
    document.addEventListener('keydown', (e) => {
      // ほかのタブでは、ブラウザの「元に戻す」のままにする
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing || $('tab-command').hidden) return;
      const t = /** @type {any} */ (e.target);
      // 組み立てる欄の入力欄ではその欄の中の文字を戻す、ブラウザの動きのままにする
      if (t !== inputEl && t.matches && t.matches('input[type="text"], input[type="search"]')) return;
      const k = e.key.toLowerCase();
      const step = k === 'z' ? (e.shiftKey ? 1 : -1) : k === 'y' ? 1 : 0;
      if (!step) return;
      e.preventDefault();
      travel(step);
    });
    // カーソルを動かしたら、その位置のコマンドを組み立てる欄に出す
    document.addEventListener('selectionchange', () => {
      if (document.activeElement !== inputEl) return;
      markCurrentRow();
      if (picker) return;
      const before = current;
      selectAt(inputEl.selectionStart);
      if (current !== before) { renderView(); renderBuild(); }
    });
    inputEl.addEventListener('blur', markCurrentRow);
    if (window.ResizeObserver) {
      let width = 0;
      new ResizeObserver(() => { if (inputEl.clientWidth !== width) { width = inputEl.clientWidth; autosize(); } }).observe(inputEl);
      new ResizeObserver(fitDock).observe(document.querySelector('.command-dock'));
    }
    window.addEventListener('resize', fitDock);
  }

  function setupTools() {
    $('undo').addEventListener('click', () => travel(-1));
    $('redo').addEventListener('click', () => travel(1));
    $('fix-prompt').addEventListener('click', () => { const t = fixPrompt(inputEl.value); commit({ text: t, at: 0 }); });
    $('examples-cats').append(...CATEGORIES.filter(([id]) => EXAMPLES.some((x) => x.cat === id)).map(([id, name]) => h('button', {
      type: 'button', class: 'chip', text: name, 'data-cat': id, onclick: () => { exampleCat = exampleCat === id ? '' : id; fillExamples(); },
    })));
    $('examples-open').addEventListener('click', () => openExamples());
    $('examples-close').addEventListener('click', closeExamples);
    $('examples-query').addEventListener('input', fillExamples);
    $('examples-read').addEventListener('change', fillExamples);
    // 外側の暗い所を押したら閉じる
    examplesEl.addEventListener('click', (e) => { if (e.target === examplesEl) closeExamples(); });
    $('copy').addEventListener('click', () => {
      if (!inputEl.value.trim()) { toast('コマンドがありません'); return; }
      copy(inputEl.value, now.warnings.some((w) => w.level === 'danger') ? 'コピーしました。危険な操作が入っているので、実行する前に「意味」の注意を確かめてください' : 'コピーしました');
    });
    // ファイルのまま開いたときや、ほかのページの中に表示しているときは、URL を渡しても相手が開けない
    let framed = true;
    try { framed = window.top !== window; } catch (_) { /* 別のサイトの中 */ }
    $('copy-link').hidden = framed || !/^https?:$/.test(location.protocol);
    $('copy-link').addEventListener('click', () => {
      if (!inputEl.value.trim()) { toast('コマンドがありません'); return; }
      copy(shareUrl(), '共有 URL をコピーしました。コマンドがそのまま入っているので、パスワードなどがないか確かめてから送ってください');
    });
    $('clear').addEventListener('click', () => {
      if (!inputEl.value) return;
      const before = past.i;
      picker = null;
      commit({ text: '', at: 0 });
      setView('build');
      toast('コマンドを消しました', () => travel(before - past.i));
    });
    $('effect-badge').addEventListener('click', () => { setView('meaning'); $('effect').scrollIntoView({ block: 'center' }); });
    $('alert-badge').addEventListener('click', () => { setView('meaning'); $('alerts').scrollIntoView({ block: 'center' }); });
    for (const r of radios('view')) r.addEventListener('change', () => setView(r.value));
  }

  function setupDownload() {
    const btn = $('download-local');
    btn.hidden = !window.LocalHtml.available();
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await window.LocalHtml.download();
      } catch (e) {
        console.error(e);
        toast('ダウンロードできませんでした。通信の状態を確かめてください');
      }
      btn.disabled = false;
    });
  }

  function load(text) {
    write(text, 0);
    past.list = [{ text, at: 0 }];
    past.i = 0;
    showPast();
    picker = null;
    update();
    renderBuild();
  }

  // マウスを乗せた所の種類。説明の文の中の短いコードは、同じ文字を入力の中から探して調べる
  /** @param {Element} t */
  function kindSpot(t) {
    if (t === inputEl) return now.src === inputEl.value ? { el: viewEl, base: 0, now } : null;
    if (!$('meaning-body').contains(t)) return null;
    const src = t.closest('.src');
    if (src) {
      const { start, end } = /** @type {HTMLElement} */ (src.closest('.row')).dataset;
      if (start === undefined) return null;
      if (now.src.slice(Number(start), Number(end)) === src.textContent) return { el: src, base: Number(start), now };
      const kind = window.CommandKinds.kindAt(now, Number(start));
      return kind && { el: src, kind };
    }
    const code = t.closest('code');
    const kind = code && window.CommandKinds.kindOf([now], code.textContent);
    return kind ? { el: code, kind } : null;
  }

  setupInput();
  window.KindApp.watch($('tab-command'), kindSpot);
  window.CompleteApp.start({ input: inputEl, button: $('complete-open') });
  setupTools();
  setupTabs();
  // 開いているタブのアドレス欄に共有 URL を貼ったときは、ページが読み込み直されないので、ここで読み込む
  window.addEventListener('hashchange', () => { const t = fromHash(); if (t !== null) { load(t); showTab('command'); } });
  const first = fromHash();
  const saved = kept();
  load(first !== null ? first : saved !== null ? saved : EXAMPLES[3].cmd);
  if (!inputEl.value) setView('build');
  setupDownload();
  let tab = null;
  try { tab = sessionStorage.getItem(TAB); } catch (_) { /* 既定のタブを開く */ }
  showTab(first === null && tab === 'script' ? tab : 'command');
  document.documentElement.dataset.ready = '1';
})();
