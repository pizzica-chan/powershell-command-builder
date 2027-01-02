/* 「コマンド」と「スクリプト」の欄での、Tab キーでの補完の動き。候補は complete.js が探す */
(function () {
  'use strict';

  const { h, rich, isTouch, usageBadge } = window.Dom;
  const { complete, strings } = window.CommandComplete;
  // 一度に並べる数。残りは、一覧の終わりまで動いたときに足す
  const MAX = 200;

  const INDENT = '    ';

  /**
   * host は、一覧を置く所。place は、一覧を出したあとに、場所を合わせる。
   * script は、行の頭の Tab で字下げをして、書き換えを、ブラウザの「元に戻す」で戻せるようにするか
   * @param {{ input: HTMLTextAreaElement, button: HTMLElement, id?: string, host?: HTMLElement, place?: (box: HTMLElement, list: HTMLElement, at: number) => void, script?: boolean }} options
   */
  function start({ input, button, id = 'complete', host = input.parentElement, place, script = false }) {
    /** @type {{ r: any, at: number, pick: number } | null} */
    let open = null;
    // この欄で打ったりカーソルを動かしたりしたあとだけ、Tab を補完に使う。
    // Tab で通り過ぎるときと、Esc を押したあとは、次の欄へ移る、普通の動きにする
    let ready = false;
    let writing = false;

    const count = h('p', { class: 'complete-count', role: 'status' });
    const list = h('ul', { class: 'complete-list', id: `${id}-list`, role: 'listbox', 'aria-label': '候補' });
    // 選んでいる候補の使用例
    const usage = h('p', { class: 'complete-usage', hidden: true });
    const foot = h('p', { class: 'complete-foot' });
    const box = h('div', { class: 'complete', hidden: true }, count, list, usage, foot);
    host.append(box);
    if (place) {
      const again = () => { if (open) place(box, list, open.at); };
      input.closest('.script-editors').addEventListener('scroll', again);
      window.addEventListener('resize', again);
      // スマートフォンでキーボードが出たり、画面を動かしたりしたとき
      if (window.visualViewport) for (const k of ['resize', 'scroll']) window.visualViewport.addEventListener(k, again);
    }
    input.setAttribute('aria-controls', list.id);
    input.setAttribute('aria-autocomplete', 'list');
    // 押しても、入力欄を選んだままにする
    box.addEventListener('mousedown', (e) => e.preventDefault());

    function close() {
      if (!open) return;
      open = null;
      box.hidden = true;
      input.removeAttribute('aria-activedescendant');
    }

    /** @param {any} r @param {number} at */
    function show(r, at) {
      open = { r, at, pick: -1 };
      const { items } = r;
      usage.hidden = true;
      count.textContent = items.length ? `候補 ${items.length} 件${items.length > MAX ? '（続けて打つと絞れます）' : ''}` : r.note;
      list.replaceChildren();
      more();
      list.hidden = !items.length;
      list.scrollTop = 0;
      foot.textContent = `${items.length && r.note ? `${r.note}。` : ''}${isTouch() ? (items.length ? '押すと入ります' : '') : items.length ? 'Tab か ↑↓ で選んで、Enter で入れます。Esc で閉じます' : 'Esc を押してから Tab を押すと、次の欄へ移れます'}`;
      foot.hidden = !foot.textContent;
      box.hidden = false;
      if (place) place(box, list, at);
      input.removeAttribute('aria-activedescendant');
    }

    // 続きの候補を、一覧の終わりに足す
    function more() {
      const from = list.children.length;
      list.append(...open.r.items.slice(from, from + MAX).map((x, k) => h('li', { id: `${id}-${from + k}`, role: 'option', 'aria-selected': 'false', 'aria-setsize': open.r.items.length, 'aria-posinset': from + k + 1, onclick: () => choose(from + k) },
        h('code', { text: x.show }), h('span', { html: rich(x.desc) }))));
    }
    list.addEventListener('scroll', () => { if (open && list.scrollTop + list.clientHeight > list.scrollHeight - 200) more(); });

    /** @param {number} step */
    function move(step) {
      const rows = list.children;
      if (!rows.length) return;
      if (open.pick >= 0) rows[open.pick].setAttribute('aria-selected', 'false');
      if (step > 0 && open.pick === rows.length - 1) more();
      open.pick = open.pick < 0 ? (step > 0 ? 0 : rows.length - 1) : (open.pick + step + rows.length) % rows.length;
      const row = rows[open.pick];
      const { usage: about } = open.r.items[open.pick];
      const example = about ? about() : '';
      usage.replaceChildren(...(example ? [h('span', { text: '例' }), h('code', { text: example }), usageBadge(window.CommandUsages.levelOf(example))].filter(Boolean) : []));
      usage.hidden = !example;
      row.setAttribute('aria-selected', 'true');
      if (row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', row.id);
    }

    /** @param {number} from @param {number} to @param {string} text */
    function write(from, to, text) {
      writing = true;
      let done = false;
      if (script) {
        input.focus({ preventScroll: true });
        // はじめの、変わらない文字は入れ直さない。「元に戻す」のあと、打った所が選ばれたままにならない
        let k = 0;
        while (k < to - from && k < text.length && input.value[from + k] === text[k]) k++;
        input.setSelectionRange(from + k, to);
        // 非推奨の方法だが、「元に戻す」で戻せる形で入れるには、これしかない
        const rest = text.slice(k);
        if (!rest && from + k === to) done = true;
        else try { done = rest ? document.execCommand('insertText', false, rest) : document.execCommand('delete'); } catch (_) { /* 下の方法で入れる */ }
      }
      if (!done) {
        input.setRangeText(text, from, to, 'end');
        input.dispatchEvent(new CustomEvent('input', { detail: 'complete' }));
      }
      writing = false;
    }
    // 選んでいる行を、まとめて字下げするか、戻す
    /** @param {boolean} back */
    function shift(back) {
      const { value, selectionStart: a, selectionEnd: b } = input;
      const from = value.lastIndexOf('\n', a - 1) + 1;
      // 行の頭まで選んでいるとき、その行は入れない
      const last = value.indexOf('\n', value[b - 1] === '\n' ? b - 1 : b);
      const to = last < 0 ? value.length : last;
      const old = value.slice(from, to);
      // 文字列の中の行は、中身が変わってしまうので動かさない。ヒア文字列の終わりの '@ も、行の頭でないと働かない
      const keep = strings(value);
      let at = from;
      const text = old.split('\n').map((l) => {
        const here = at;
        at += l.length + 1;
        if (keep.some(([x, y]) => x < here && here < y)) return l;
        return back ? l.replace(/^(?: {1,4}|\t)/, '') : /\S/.test(l) ? INDENT + l : l;
      }).join('\n');
      // 変わるものがなければ、選んでいる所も、そのままにする
      if (text === old) return;
      write(from, to, text);
      input.setSelectionRange(from, from + text.length);
    }
    // 候補の 1 つを入れる。chosen は、一覧から選んだか。1 つに決まって入れるときは、後ろに続く文字のうち、入れる文字と重なるものだけを置き換える
    /** @param {any} r @param {any} x @param {boolean} chosen */
    function put(r, x, chosen) {
      const at = input.selectionStart;
      const rest = input.value.slice(at, r.end);
      const same = x.text.length - rest.length >= at - r.start && x.text.toLowerCase().endsWith(rest.toLowerCase());
      const end = Math.max(chosen || same ? r.end : at, input.selectionEnd);
      const next = input.value[end] || '';
      // すぐ後ろに空白があるときは、足さずに、その先へ進む。残した文字の前には、空白を足さない
      const skip = x.tail === ' ' && next === ' ' ? 1 : 0;
      write(r.start, end, x.text + (skip || (end < r.end) ? '' : x.tail));
      if (skip) input.setSelectionRange(input.selectionStart + 1, input.selectionStart + 1);
    }
    /** @param {number} k */
    function choose(k) {
      const { r } = open;
      close();
      put(r, r.items[k], true);
      input.focus({ preventScroll: true });
    }

    const look = () => complete(input.value, input.selectionStart);
    // ボタンで開いたときは、候補が 1 つでも、入れる前に見せる
    /** @param {boolean} [ask] */
    function run(ask = false) {
      const at = input.selectionStart;
      const r = look();
      if (r.items.length === 1 && !ask) { put(r, r.items[0], false); return; }
      if (r.items.length > 1 && r.end === at && input.selectionEnd === at && r.common.length > r.prefix.length) {
        write(r.start, at, r.common);
        show(look(), input.selectionStart);
      } else show(r, at);
    }

    input.addEventListener('keydown', (e) => {
      // 日本語を変換しているあいだは、何もしない（Safari では、確定のときのキーだけ isComposing にならず、229 になる）
      if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Tab') {
        // まだ何も選んでいないときの Shift+Tab は、前の欄へ移る、普通の動きにする
        if (open && open.r.items.length && !(e.shiftKey && open.pick < 0)) { e.preventDefault(); move(e.shiftKey ? -1 : 1); return; }
        if (script && ready && input.selectionStart !== input.selectionEnd) { e.preventDefault(); close(); shift(e.shiftKey); return; }
        if (e.shiftKey || !ready || (!script && !input.value.trim()) || input.selectionStart !== input.selectionEnd) { close(); return; }
        e.preventDefault();
        const at = input.selectionStart;
        // 文字列の中で字下げすると、中身が変わってしまう。1 文字入れて読むと、閉じていない文字列の中かどうかも分かる
        const inString = () => strings(`${input.value.slice(0, at)}x${input.value.slice(at)}`).some(([x, y]) => x < at && at < y);
        if (script && /(?:^|\n)[ \t]*$/.test(input.value.slice(0, at)) && !inString()) { close(); write(at, at, INDENT); return; }
        run();
      } else if (e.key === 'Escape') {
        if (open) { e.preventDefault(); close(); }
        ready = false;
      } else if (open && open.r.items.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        move(e.key === 'ArrowDown' ? 1 : -1);
      } else if (e.key === 'Enter' && open && open.pick >= 0) {
        e.preventDefault();
        choose(open.pick);
      } else if (e.key !== 'Shift') ready = true;
    });
    input.addEventListener('pointerdown', () => { ready = true; });
    input.addEventListener('input', () => {
      ready = true;
      if (writing || !open) return;
      // 一覧を出したまま続けて打つと、絞り込む
      const r = look();
      if (r.items.length && (r.prefix || r.start === open.r.start)) show(r, input.selectionStart); else close();
    });
    document.addEventListener('selectionchange', () => { if (open && document.activeElement === input && input.selectionStart !== open.at) close(); });
    input.addEventListener('blur', () => { ready = false; close(); });
    button.addEventListener('mousedown', (e) => e.preventDefault());
    button.addEventListener('click', () => {
      const shown = Boolean(open);
      input.focus({ preventScroll: true });
      if (shown) close(); else run(true);
    });
    return { close };
  }

  window.CompleteApp = { start };
})();
