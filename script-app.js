/* 「スクリプト」のタブの動き */
(function () {
  'use strict';
  /** @type {(id: string) => any} */
  const $ = (id) => document.getElementById(id);
  const { h, rich, esc, toast, copy, EFFECTS, effectBadge, tokenKinds, badMarks, paintText, setSubs, subMarks } = window.Dom;
  const { shiftMarks } = window.Own;
  const { explain, fixPrompt } = window.CmdletExplain;
  const STORE = 'powershell-command-builder-script';

  let now = explain('');
  let act = null;
  let chosen = null; // 図で選んでいる範囲
  let timer = 0;

  const view = h('div', { class: 'editor-view script-view', 'aria-hidden': 'true' });
  const input = h('textarea', { spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', 'aria-label': 'スクリプト', placeholder: 'ここに .ps1 の中身を貼り付ける' });

  // 長い行を折り返すか。選んだほうを、次に開いたときも使う
  const WRAP = `${window.Own.ID}-script-wrap`;
  let wrap = true;
  try { wrap = localStorage.getItem(WRAP) !== 'off'; } catch (_) { /* 読めないブラウザでは、いつも折り返しで始める */ }
  function setWrap(on) {
    wrap = on;
    $('script-wrap').checked = on;
    const pane = $('script-editors');
    pane.classList.toggle('nowrap', !on);
    pane.scrollLeft = 0;
    if (completer) completer.close();
    lines(input.value);
  }

  // 1 文字ごとの色の名前。painted は、それを作ったときのスクリプト
  let marks = [];
  let painted = '';
  function paint() {
    const src = input.value;
    const kind = tokenKinds(now, src.length);
    const bad = badMarks(now.errors, src.length);
    const sub = subMarks(now.subs, src.length);
    marks = kind.map((k, i) => [k && `tok-${k}`, sub[i], bad[i] && 'err'].filter(Boolean).join(' '));
    painted = src;
    lines(src);
  }
  // 解析し直す前に、打った文字だけを先に出す。色は、変わった所の前と後ろのものをそのまま使う
  function paintSoon() {
    const src = input.value;
    marks = shiftMarks(marks, painted, src);
    painted = src;
    chosen = null;
    lines(src);
    // 下のまとめと図は、まだ前のスクリプトのもの
    $('tab-script').classList.add('pending');
    const head = $('script-summary').querySelector('h2');
    if (head) head.textContent = 'まとめ（読み直し中…）';
  }
  function lines(src) {
    let at = 0;
    view.innerHTML = src.split('\n').map((l) => {
      const from = at;
      at += l.length + 1;
      const hl = chosen && chosen.start < at && from < chosen.end;
      return `<div class="ln${hl ? ' hl' : ''}">${l ? paintText(l, (i) => marks[from + i]) : esc(' ')}</div>`;
    }).join('');
    // 高さを測るあいだに欄が短くなると、表示が先頭へ動くので、見ていた所に戻す
    const pane = $('script-editors');
    const [top, side, y] = [pane.scrollTop, pane.scrollLeft, window.scrollY];
    input.style.height = 'auto';
    // 折り返さないときは、いちばん長い行に合わせて広げる。欄が横に動く（style.css の nowrap）
    input.style.width = '';
    if (!wrap) {
      // 欄の幅より短いときに、横のスクロールバーが出ないように、中身だけの幅を測る
      input.style.minWidth = '0';
      input.style.width = '0';
      input.style.width = `${input.scrollWidth + 24}px`;
      input.style.minWidth = '';
      if (pane.scrollLeft !== side) pane.scrollLeft = side;
    }
    input.style.height = `${input.scrollHeight + 2}px`;
    if (pane.scrollTop !== top) pane.scrollTop = top;
    if (window.scrollY !== y) window.scrollTo(window.scrollX, y);
  }
  // 打っている行が、欄の外に出ないようにする。欄の高さが伸びる前に、ブラウザが合わせた位置では足りないことがある
  function follow() {
    if (document.activeElement !== input || input.selectionStart !== input.selectionEnd) return;
    const pane = $('script-editors');
    const line = view.children[lineOf(input.selectionStart) - 1];
    if (!line || line.offsetHeight > pane.clientHeight) return;
    const GAP = 8; // 入力欄の内側の余白
    if (line.offsetTop + line.offsetHeight + GAP > pane.scrollTop + pane.clientHeight) pane.scrollTop = line.offsetTop + line.offsetHeight + GAP - pane.clientHeight;
    else if (line.offsetTop < pane.scrollTop) pane.scrollTop = line.offsetTop;
  }
  const lineOf = (i) => input.value.slice(0, i).split('\n').length;
  // スクリプトの中の場所を見せる
  function jump(range) {
    if (timer) {
      // まだ読み直していなければ、先に読み直し、打った分だけずらした所を見せる
      const old = now.src;
      render();
      const src = input.value;
      const most = Math.min(old.length, src.length);
      let a = 0;
      while (a < most && old[a] === src[a]) a++;
      let b = 0;
      while (b < most - a && old[old.length - 1 - b] === src[src.length - 1 - b]) b++;
      const move = (i) => (i <= a ? i : i >= old.length - b ? i + src.length - old.length : a);
      jump({ start: move(range.start), end: move(range.end) });
      return;
    }
    chosen = range;
    paint();
    const line = view.children[lineOf(range.start) - 1];
    const pane = $('script-editors');
    if (line) pane.scrollTop = Math.max(0, line.offsetTop - 40);
  }

  // ---------- Tab キーでの補完 ----------

  let completer = null;
  // カーソルのある行の、画面の中での上と下。長くて折り返した行では、カーソルのある段
  function caretLine(at) {
    const line = view.children[lineOf(at) - 1];
    if (!line) return view.getBoundingClientRect();
    let rest = at - input.value.lastIndexOf('\n', at - 1) - 1;
    const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    while (rest > 0 && walk.nextNode()) {
      const node = walk.currentNode;
      if (rest > node.length) { rest -= node.length; continue; }
      const range = document.createRange();
      range.setStart(node, rest - 1);
      range.setEnd(node, rest);
      const spots = range.getClientRects();
      if (spots.length) return spots[spots.length - 1];
      break;
    }
    return line.getBoundingClientRect();
  }
  // 一覧を、カーソルのある行のすぐ下に出す。下が狭ければ縮め、それでも足りなければ、上に出す
  function placeList(box, list, at) {
    const GAP = 4;
    const host = $('script-area').getBoundingClientRect();
    const seen = window.visualViewport;
    const top = seen ? seen.offsetTop : 0;
    const bottom = top + (seen ? seen.height : window.innerHeight);
    const line = caretLine(at);
    // 巻いて見えなくなった行のときは、入力欄か画面の端に合わせる
    const inside = (y) => Math.max(host.top, top, Math.min(y, host.bottom, bottom));
    const from = inside(line.top);
    const to = inside(line.bottom);
    list.style.maxHeight = '';
    const under = bottom - to - GAP * 2;
    const over = from - top - GAP * 2;
    // 下に、候補が 5 つほど並ぶだけの高さがあれば、縮めて下に出す
    const up = box.offsetHeight > under && under < 240 && over > under;
    const room = up ? over : under;
    if (box.offsetHeight > room) list.style.maxHeight = `${Math.max(90, room - (box.offsetHeight - list.offsetHeight))}px`;
    box.style.top = up ? 'auto' : `${to - host.top + GAP}px`;
    box.style.bottom = up ? `${host.bottom - from + GAP}px` : 'auto';
  }

  function facts(title, cls, list) {
    if (!list.length) return null;
    return h('details', { class: `facts ${cls}`, open: list.length <= 6 }, h('summary', { text: `${title}（${list.length}）` }),
      h('ul', {}, list.map((x) => h('li', {}, h('button', { type: 'button', class: 'jump-row', onclick: () => jump(x) }, h('span', { class: 'line-no', text: `${lineOf(x.start)} 行目` }), h('span', { html: rich(x.text) }))))));
  }
  function summary() {
    const { a } = now;
    const e = now.effect;
    const params = a.ast.params || [];
    const changes = a.commands.filter((c) => a.effect.own(c).level === 'change').map((c) => ({ start: c.start, end: c.end, text: a.effect.own(c).what[0] || '' }));
    // 同じ注意が何か所にもあるときは、すべての場所を出す
    const places = (level) => now.warnings.filter((w) => w.level === level).flatMap((w) => [w, ...w.also].map((x) => ({ start: x.start, end: x.end, text: w.text }))).sort((x, y) => x.start - y.start);
    $('script-summary').replaceChildren(
      h('h2', { text: 'まとめ' }),
      e ? h('div', { class: 'effect' }, effectBadge(e.level), h('span', { text: EFFECTS[e.level][1] })) : '',
      h('dl', {}, ...(params.length ? [h('dt', { text: '受け取る引数' }), h('dd', { html: params.map((p) => `<code>${esc(a.textOf(p.name))}</code>`).join('、') })] : []),
        ...(a.funcs.size ? [h('dt', { text: '作っている関数' }), h('dd', { html: [...a.funcs.values()].map((f) => `<code>${esc(f.name)}</code>`).join('、') })] : []),
        h('dt', { text: '使っているコマンド' }), h('dd', { text: `${new Set(a.commands.map((c) => c.name).filter(Boolean)).size} 種類` })),
      ...[facts('危険な操作', 'danger', places('danger')), facts('注意', 'caution', places('caution')), facts('変更する所', 'change', changes), facts('書き方で気を付けること', '', places('pitfall')),
        now.warnings.some((w) => w.fix === 'hidden') && h('p', {}, h('button', { type: 'button', text: '見えない文字を消す', onclick: () => set(window.ShellScan.dropHidden(input.value), '見えない文字を取り除きました') }))].filter(Boolean));
  }

  function render() {
    clearTimeout(timer);
    timer = 0;
    $('tab-script').classList.remove('pending');
    // 説明の中でコードの始まりと終わりに使う文字は、入力にあれば空白として読む
    try { now = explain(input.value.replace(/[\u0001\u0002]/g, ' ')); } catch (e) {
      console.error(e);
      now = { ...explain(''), src: input.value, errors: [{ message: 'このツールの不具合で、説明を出せませんでした', start: 0, end: 0, incomplete: false }] };
    }
    setSubs('script', [now]);
    chosen = null;
    paint();
    const empty = !input.value.trim();
    $('script-empty').hidden = !empty;
    $('script-result').hidden = empty;
    const e = now.errors.find((x) => !x.incomplete);
    const el = $('script-error');
    el.hidden = !e;
    el.innerHTML = e ? `${lineOf(e.start)} 行目: ${rich(e.message)}` : '';
    if (!empty) {
      summary();
      $('script-flow').replaceChildren(window.FlowApp.draw(now, {
        pick: (box, s) => { for (const x of document.querySelectorAll('.chosen')) x.classList.remove('chosen'); box.classList.add('chosen'); jump(s); },
        open: (text) => { if (timer) { render(); toast('スクリプトを読み直しました。もう一度押してください'); } else act.openCommand(text); },
      }));
    }
    try { sessionStorage.setItem(STORE, input.value); } catch (_) { /* 残せなくても使える */ }
  }
  // text に入れ替える。message があれば、前のものに戻せる知らせを出す
  function set(text, message = '') {
    const old = input.value;
    clearTimeout(timer);
    if (completer) completer.close();
    input.value = fixPrompt(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
    render();
    $('script-editors').scrollTop = 0;
    if (message && old.trim() && old !== input.value && !window.ScriptExamples.some((y) => y.text === old)) toast(message, () => set(old));
  }
  let reading = 0;

  async function readFile(file) {
    if (!file) return;
    if (file.size > 1024 * 1024) { toast('1MB より大きいファイルは読み込めません'); return; }
    const turn = ++reading;
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Windows で作ったファイルは、UTF-8 ではなく Shift_JIS や UTF-16 のことがある
    const kind = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8';
    // 続けて選んだときに、前のファイルがあとから出てこないようにする
    if (turn !== reading) return;
    let text;
    try { text = new TextDecoder(kind, { fatal: true }).decode(bytes); } catch (_) { text = new TextDecoder('shift_jis').decode(bytes); }
    set(text, `${file.name} を読み込みました`);
  }

  function start(options) {
    act = options;
    const editor = h('div', { class: 'editor script-editor' }, view, input);
    $('script-editors').append(editor);
    input.addEventListener('input', () => {
      clearTimeout(timer);
      // 長いスクリプトでは、打つたびに図を描き直すと重いので、手が止まってから描く
      if (input.value.length > 4000) {
        // 文字は透明にして、下の色付きの層で見せているので、文字だけは先に出す
        paintSoon();
        timer = window.setTimeout(render, 300);
      } else render();
      follow();
    });
    completer = window.CompleteApp.start({ input, button: $('script-complete'), id: 'script-list', host: $('script-area'), place: placeList, script: true });
    for (const id of ['script-examples', 'script-examples-empty']) $(id).append(...window.ScriptExamples.map((x) => h('button', { type: 'button', class: 'chip', style: 'font-family: inherit', text: x.name, onclick: () => set(x.text, '例を入れました') })));
    setWrap(wrap);
    $('script-wrap').addEventListener('change', (e) => {
      setWrap(e.target.checked);
      try { if (wrap) localStorage.removeItem(WRAP); else localStorage.setItem(WRAP, 'off'); } catch (_) { /* 保存できなくても、開いている間は切り替わる */ }
    });
    $('script-open').addEventListener('click', () => $('script-file').click());
    $('script-file').addEventListener('change', (e) => { readFile(e.target.files[0]); e.target.value = ''; });
    $('script-copy').addEventListener('click', () => { if (input.value.trim()) copy(input.value, 'コピーしました'); else toast('スクリプトがありません'); });
    $('script-clear').addEventListener('click', () => { const old = input.value; if (!old) return; set(''); toast('スクリプトを消しました', () => set(old)); });
    const main = $('tab-script');
    // ファイルではなく文字を落としたときは、ブラウザの動きのまま、入力欄に入れる
    const files = (e) => [...(e.dataTransfer ? e.dataTransfer.types : [])].includes('Files');
    main.addEventListener('dragover', (e) => { if (!files(e)) return; e.preventDefault(); main.classList.add('dropping'); });
    main.addEventListener('dragleave', (e) => { if (!main.contains(e.relatedTarget)) main.classList.remove('dropping'); });
    main.addEventListener('drop', (e) => { if (!files(e)) return; e.preventDefault(); main.classList.remove('dropping'); if (e.dataTransfer.files.length) readFile(e.dataTransfer.files[0]); });
    window.addEventListener('pagehide', () => { if (timer) render(); });
    window.KindApp.watch(main, (t) => {
      if (t === input) return now.src === input.value ? { el: view, base: 0, now } : null;
      const c = t.closest('code');
      const kind = c && window.CommandKinds.kindOf([now], c.textContent);
      return kind ? { el: c, kind } : null;
    });
    let saved = null;
    try { saved = sessionStorage.getItem(STORE); } catch (_) { /* 空で始める */ }
    input.value = saved || '';
    render();
  }

  window.ScriptApp = { start, open: (text) => set(text, '前のスクリプトと入れ替えました'), shown: () => (timer ? render() : paint()) };
})();
