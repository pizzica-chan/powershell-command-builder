/* 「スクリプト」のタブの動き */
(function () {
  'use strict';
  /** @type {(id: string) => any} */
  const $ = (id) => document.getElementById(id);
  const { h, rich, esc, toast, copy, EFFECTS, effectBadge, tokenKinds, badMarks, paintText, setSubs, subMarks } = window.Dom;
  const { explain, fixPrompt } = window.CmdletExplain;
  const STORE = 'powershell-command-builder-script';

  let now = explain('');
  let act = null;
  let chosen = null; // 図で選んでいる範囲
  let timer = 0;

  const view = h('div', { class: 'editor-view script-view', 'aria-hidden': 'true' });
  const input = h('textarea', { spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', 'aria-label': 'スクリプト', placeholder: 'ここに .ps1 の中身を貼り付ける' });

  function paint() {
    const src = input.value;
    const kind = tokenKinds(now, src.length);
    const bad = badMarks(now.errors, src.length);
    const sub = subMarks(now.subs, src.length);
    let at = 0;
    view.innerHTML = src.split('\n').map((l) => {
      const from = at;
      at += l.length + 1;
      const hl = chosen && chosen.start < at && from < chosen.end;
      return `<div class="ln${hl ? ' hl' : ''}">${l ? paintText(l, (i) => [kind[from + i] && `tok-${kind[from + i]}`, sub[from + i], bad[from + i] && 'err'].filter(Boolean).join(' ')) : esc(' ')}</div>`;
    }).join('');
    input.style.height = 'auto';
    input.style.height = `${input.scrollHeight + 2}px`;
  }
  const lineOf = (i) => input.value.slice(0, i).split('\n').length;
  // スクリプトの中の場所を見せる
  function jump(range) {
    chosen = range;
    paint();
    const line = view.children[lineOf(range.start) - 1];
    const pane = $('script-editors');
    if (line) pane.scrollTop = Math.max(0, line.offsetTop - 40);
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
    const line = (w) => ({ start: w.start, end: w.end, text: w.text });
    $('script-summary').replaceChildren(
      h('h2', { text: 'まとめ' }),
      e ? h('div', { class: 'effect' }, effectBadge(e.level), h('span', { text: EFFECTS[e.level][1] })) : '',
      h('dl', {}, ...(params.length ? [h('dt', { text: '受け取る引数' }), h('dd', { html: params.map((p) => `<code>${esc(a.textOf(p.name))}</code>`).join('、') })] : []),
        ...(a.funcs.size ? [h('dt', { text: '作っている関数' }), h('dd', { html: [...a.funcs.values()].map((f) => `<code>${esc(f.name)}</code>`).join('、') })] : []),
        h('dt', { text: '使っているコマンド' }), h('dd', { text: `${new Set(a.commands.map((c) => c.name).filter(Boolean)).size} 種類` })),
      ...[facts('危険な操作', 'danger', now.warnings.filter((w) => w.level === 'danger').map(line)), facts('注意', 'caution', now.warnings.filter((w) => w.level === 'caution').map(line)), facts('変更する所', 'change', changes), facts('書き方で気を付けること', '', now.warnings.filter((w) => w.level === 'pitfall').map(line))].filter(Boolean));
  }

  function render() {
    try { now = explain(input.value); } catch (e) {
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
        open: act.openCommand,
      }));
    }
    try { sessionStorage.setItem(STORE, input.value); } catch (_) { /* 残せなくても使える */ }
  }
  function set(text) {
    input.value = fixPrompt(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
    render();
    $('script-editors').scrollTop = 0;
  }

  async function readFile(file) {
    if (!file) return;
    if (file.size > 1024 * 1024) { toast('1MB より大きいファイルは読み込めません'); return; }
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Windows で作ったファイルは、UTF-8 ではなく Shift_JIS や UTF-16 のことがある
    const kind = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : 'utf-8';
    let text;
    try { text = new TextDecoder(kind, { fatal: true }).decode(bytes); } catch (_) { text = new TextDecoder('shift_jis').decode(bytes); }
    set(text);
  }

  function start(options) {
    act = options;
    const editor = h('div', { class: 'editor script-editor' }, view, input);
    $('script-editors').append(editor);
    input.addEventListener('input', () => {
      clearTimeout(timer);
      // 長いスクリプトでは、打つたびに図を描き直すと重いので、手が止まってから描く
      if (input.value.length > 4000) { now = { ...now, src: input.value }; timer = window.setTimeout(render, 300); } else render();
    });
    for (const id of ['script-examples', 'script-examples-empty']) $(id).append(...window.ScriptExamples.map((x) => h('button', { type: 'button', class: 'chip', style: 'font-family: inherit', text: x.name, onclick: () => { const old = input.value; set(x.text); if (old.trim() && !window.ScriptExamples.some((y) => y.text === old)) toast('例を入れました', () => set(old)); } })));
    $('script-open').addEventListener('click', () => $('script-file').click());
    $('script-file').addEventListener('change', (e) => { readFile(e.target.files[0]); e.target.value = ''; });
    $('script-copy').addEventListener('click', () => { if (input.value.trim()) copy(input.value, 'コピーしました'); else toast('スクリプトがありません'); });
    $('script-clear').addEventListener('click', () => { const old = input.value; if (!old) return; set(''); toast('スクリプトを消しました', () => set(old)); });
    const main = $('tab-script');
    main.addEventListener('dragover', (e) => { e.preventDefault(); main.classList.add('dropping'); });
    main.addEventListener('dragleave', (e) => { if (!main.contains(e.relatedTarget)) main.classList.remove('dropping'); });
    main.addEventListener('drop', (e) => { e.preventDefault(); main.classList.remove('dropping'); if (e.dataTransfer.files.length) readFile(e.dataTransfer.files[0]); });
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

  window.ScriptApp = { start, open: set, shown: () => paint() };
})();
