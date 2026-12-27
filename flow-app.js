/* スクリプトの流れの図。explain.js の steps を、箱と枝に並べる */
(function () {
  'use strict';
  const { h, rich, stepList, effectBadge } = window.Dom;

  /**
   * @param {any} now  explain の結果
   * @param {{ pick: (el: HTMLElement, s: any) => void, open: (text: string) => void }} act
   */
  function draw(now, act) {
    const placesOf = (w) => [w, ...w.also];
    const shown = new Set(); // 図の中に出した注意の場所
    const text = (s) => h('span', { html: `${s.link ? `<span class="step-link">${rich(s.link)}</span>` : ''}${rich(s.text)}` });
    const code = (s) => {
      const src = now.src.slice(s.start, s.end);
      return h('div', { class: 'code-row' }, h('code', { class: 'code', text: src }), h('button', { type: 'button', class: 'link-button detail', text: '詳しく', onclick: (e) => { e.stopPropagation(); act.open(src); } }));
    };
    const pickable = (el, s) => {
      el.classList.add('pickable');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      const go = (e) => { if (e.target.closest('button')) return; e.stopPropagation(); act.pick(el, s); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); go(e); } });
      return el;
    };
    // 続きの文を、パイプでつながった 1 つの箱にまとめる
    function groups(steps) {
      const out = [];
      for (const s of steps) {
        const simple = /^(?:do|keep|note)$/.test(s.kind) || (s.kind === 'loop' && s.cmd);
        const p = out[out.length - 1];
        const same = simple && p && p.simple && (s.cmd && p.pipe && s.cmd.pipe === p.pipe || s.kind === 'keep' || (p.pipe && !s.cmd && s.start >= p.pipe.start && s.end <= p.pipe.end));
        if (same) { p.steps.push(s); p.start = Math.min(p.start, s.start); p.end = Math.max(p.end, s.end); if (!p.pipe && s.cmd) p.pipe = s.cmd.pipe; } else out.push({ simple, steps: [s], start: s.start, end: s.end, pipe: s.cmd ? s.cmd.pipe : null });
      }
      return out;
    }
    const levels = (s) => { const all = []; (function go(x) { if (x.cmd) all.push(now.a.effect.own(x.cmd).level); x.kids.forEach(go); }(s)); return all; };
    const badge = (s) => (s.cmd ? effectBadge(now.a.effect.own(s.cmd).level) : null);
    function box(g) {
      const change = g.steps.some((s) => levels(s).includes('change'));
      const end = g.steps.some((s) => /^(?:ここを抜けて|スクリプトを終える)|終了コードにして終わる|を返して、ここを抜ける|止める$/.test(s.text) && !s.cmd);
      const warn = now.warnings.filter((w) => w.level !== 'pitfall' && placesOf(w).some((x) => x.start >= g.start && x.end <= g.end));
      for (const w of warn) for (const x of placesOf(w)) if (x.start >= g.start && x.end <= g.end) shown.add(x);
      const el = h('div', { class: `node box${change ? ' change' : ''}${end ? ' ends' : ''}` },
        h('div', { class: 'say' }, stepList(g.steps, (x) => x, badge)), g.steps[0].kind === 'note' && !g.pipe ? null : code(g),
        ...warn.map((w) => h('div', { class: `alert ${w.level}` }, h('span', { class: 'alert-label', text: window.Dom.LEVELS[w.level] }), h('div', { html: rich(w.text) }))));
      return pickable(el, g);
    }
    const flow = (steps) => h('div', { class: 'flow' }, groups(steps).map((g) => (g.simple ? box(g) : node(g.steps[0]))));
    function branch(s, no) {
      return h('div', { class: `branch${no ? ' no' : ''}${s.kids.length ? '' : ' idle'}` }, h('div', { class: 'branch-head' }, h('span', { class: 'pill', html: rich(s.text) })), s.kids.length ? flow(s.kids) : h('p', { class: 'skip', text: '何もしない' }));
    }
    function node(s) {
      switch (s.kind) {
        case 'if1': {
          const el = h('div', { class: 'node fork' }, pickable(h('div', { class: 'ask' }, h('div', { class: 'ask-head' }, h('span', { class: 'mark', text: '？' }), h('span', { html: rich(`${s.text}だけ`) }))), { start: s.start, end: s.start + 2 }),
            h('div', { class: 'branches' }, h('div', { class: 'branch' }, flow(s.kids))));
          return el;
        }
        case 'if': case 'try':
          return h('div', { class: 'node fork' }, pickable(h('div', { class: 'ask' }, h('div', { class: 'ask-head' }, h('span', { class: 'mark', text: s.kind === 'try' ? '！' : '？' }), text(s))), s),
            h('div', { class: 'branches' }, (s.kids[0] && s.kids[0].kind === 'case' ? s.kids : [{ ...s, text: 'エラーが起きたら' }]).map((k) => branch(k, /^(?:そうではない|どれでもない|エラーがあっても)/.test(k.text)))));
        case 'loop':
          return h('div', { class: 'node area loop' }, pickable(h('div', { class: 'loop-head' }, h('span', { class: 'mark', text: '↻' }), text(s)), { start: s.start, end: s.end }), flow(s.kids));
        case 'def':
          return h('details', { class: 'node func', open: false }, h('summary', {}, text(s), ' ', h('button', { type: 'button', class: 'link-button', text: '場所を見る', onclick: (e) => { e.preventDefault(); act.pick(e.target.closest('.func'), { start: s.start, end: s.start + 1 }); } })), s.kids.length ? flow(s.kids) : null);
        default:
          return h('div', { class: 'node area' }, pickable(h('p', { class: 'area-head', html: rich(s.text) }), { start: s.start, end: s.start + 1 }), flow(s.kids));
      }
    }
    const body = flow(now.steps);
    // 条件の中や、いくつもの箱にまたがる注意は、どの箱にも入らないので、図の前に出す
    const rest = now.warnings.filter((w) => w.level !== 'pitfall').flatMap((w) => placesOf(w).filter((x) => !shown.has(x)).map((x) => ({ level: w.level, text: w.text, start: x.start, end: x.end })));
    return h('div', {}, ...rest.map((w) => pickable(h('div', { class: `alert ${w.level}` }, h('span', { class: 'alert-label', text: window.Dom.LEVELS[w.level] }), h('div', { html: rich(w.text) })), w)), h('div', { class: 'flow-start', text: 'はじめ' }), body, h('div', { class: 'flow-end', text: 'おわり' }));
  }

  window.FlowApp = { draw };
})();
