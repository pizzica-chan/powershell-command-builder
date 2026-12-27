/*
 * 「組み立てる」の欄での選択を、コマンドの文字列の書き換えにする。どの関数も { text, at } を返す（at はカーソルの位置）
 */
(function (root) {
  'use strict';
  const { literal } = root.CmdletAnalyze;

  // ---------- 値の書き方 ----------

  // 引用符がなくても、1 つの値として読まれる文字だけか
  const PLAIN = /^(?![-@#>&|])[^\s"'`$(){};,|&<>#]+$/;
  const isExpr = (v) => /^(?:\$|\(|@[({"']|\{|\[|["'])/.test(v);
  const single = (v) => `'${v.replace(/'/g, "''")}'`;
  // t を引数の値として書いたとき、1 つの値になるなら、その構文の木。loose は、書きかけの誤りを許す
  function oneValue(t, loose = false) {
    const { ast, errors, comments } = root.PsParse.parse(`x -y ${t}`);
    const e = ast.body.length === 1 && ast.body[0].type === 'pipeline' && ast.body[0].elems.length === 1 && ast.body[0].elems[0];
    const v = e && e.type === 'command' && !e.redirs.length && e.args.length === 2 && e.args[1];
    return v && v.type !== 'param' && v.start === 5 && v.end === t.length + 5 && !(comments || []).some((c) => c.end >= t.length + 5) && (loose || !errors.length) ? v : null;
  }
  // 引用符とかっこの外の「,」で分ける
  function commas(t) {
    const out = [''];
    let quote = '';
    let depth = 0;
    for (const c of t) {
      if (quote) { if (c === quote) quote = ''; } else if (c === "'" || c === '"') quote = c;
      else if (/[({[]/.test(c)) depth++;
      else if (/[)}\]]/.test(c)) depth--;
      if (c === ',' && !quote && depth <= 0) out.push(''); else out[out.length - 1] += c;
    }
    return out.map((x) => x.trim()).filter(Boolean);
  }
  // 欄に入れた文字 v を、コマンドに書く形にする
  function write(p, v) {
    const t = v.trim();
    if (!t) return "''";
    // 値の欄に書いたものが、別の引数や別のコマンドにならないように、1 つの値にならないものは引用符で囲む
    if (p.kind === 'b') {
      if (/^\$\w+$/.test(t) || (/^\{/.test(t) && oneValue(t, true))) return t;
      // 最後の行がコメントのときは、} までコメントにならないように改行する
      const block = `{ ${t}${/#[^\n]*$/.test(t) ? '\n' : ' '}}`;
      const v = oneValue(block, true);
      return v && v.type === 'scriptblock' ? block : single(t);
    }
    // 式は、1 つの値として読まれなければ ( ) で囲む
    if (isExpr(t) && oneValue(t)) return t;
    if (isExpr(t) && !p.list && oneValue(`(${t})`)) return `(${t})`;
    if (p.kind === 'B' && /^(?:true|false)$/i.test(t)) return `$${t.toLowerCase()}`;
    if (p.kind === 'n' && /^-?(?:\d+\.?\d*|\.\d+|0x[\da-f]+)(?:kb|mb|gb|tb|pb)?$/i.test(t)) return t;
    // a, b のように並べた値
    if (p.list && /,/.test(t)) {
      const all = commas(t).map((x) => (PLAIN.test(x) || (isExpr(x) && oneValue(x)) ? x : single(x))).join(', ');
      if (all && oneValue(all)) return all;
    }
    if (isExpr(t) && oneValue(`(${t})`)) return `(${t})`;
    return PLAIN.test(v) ? v : single(v);
  }
  // コマンドに書いてある値を、欄に出す形にする
  function shown(p, node, src) {
    if (!node) return '';
    const raw = src.slice(node.start, node.end);
    if (p.kind === 'b' && node.type === 'scriptblock') return raw.replace(/^\{\s*/, '').replace(/\s*\}$/, '');
    // 引用符を外して見せるのは、そのまま書き戻しても同じ文字列になるときだけにする
    if (node.type === 'string' && !node.here) {
      const t = literal(node);
      const back = t !== null && t.trim() && oneValue(write(p, t));
      if (back && back.type === 'string' && literal(back) === t) return t;
    }
    return raw;
  }

  // ---------- 書き換え ----------

  const put = (src, start, end, text) => ({ text: src.slice(0, start) + text + src.slice(end), at: start + text.length });
  // 引数を足す位置
  function tail(c) {
    const { args } = c.node;
    return args.length ? Math.max(args[args.length - 1].end, c.nameNode.end) : c.nameNode.end;
  }
  const setName = (src, c, name) => put(src, c.nameNode.start, c.nameNode.end, name);
  // 引数を足す。value が null なら、付けるだけの引数
  function addParam(src, c, p, value) {
    const at = tail(c);
    return put(src, at, at, ` -${p.name}${value === null ? '' : ` ${write(p, value)}`}`);
  }
  // p を足すと一緒に使えなくなる、もう書いてある引数。いちばん少なく外せるものを選ぶ
  function rivals(c, p) {
    if (!c.spec || c.bind.clash || !p.sets.size || p.sets.has('*') || c.bind.bound.some((b) => b.param === p)) return [];
    const out = [...p.sets.keys()].map((s) => c.bind.bound.filter((b) => b.param && !b.param.common && !b.hidden && !b.param.sets.has('*') && !b.param.sets.has(s)));
    return out.reduce((x, y) => (y.length < x.length ? y : x));
  }
  // rivals を外したコマンドの文字列。同じコマンドを、外すたびに読み直す
  function dropRivals(src, c, p) {
    const k = root.CmdletAnalyze.analyze(src).commands.findIndex((x) => x.node.start === c.node.start);
    let text = src;
    let now = c;
    for (let guard = 0; guard < 20; guard++) {
      const [b] = rivals(now, p);
      if (!b) break;
      ({ text } = removeParam(text, now, b));
      now = root.CmdletAnalyze.analyze(text).commands[k];
      if (!now || !now.bind) break;
    }
    return { text, c: now };
  }
  // 別のコマンドに取り替える。同じ名前の引数は残し、新しいコマンドにない引数は外す。lost は、外したものの一覧
  function changeCommand(src, c, name) {
    const spec = root.CmdletBind.specOf(name);
    const args = c.node.args;
    if (!spec || !args.length) return { ...setName(src, c, name), lost: [] };
    const kept = [];
    const used = new Set();
    const cut = (x) => src.slice(x.start, x.end);
    if (c.bind) for (const b of c.bind.bound) {
      if (!b.param || b.hidden) continue;
      const p = spec.params.find((x) => x.name === b.param.name && x.sw === b.param.sw && x.kind === b.param.kind);
      if (!p || (!p.sw && !b.value)) continue;
      const own = [b.node, b.value].filter(Boolean);
      for (const x of args) if (own.some((y) => y.start < x.end && x.start < y.end)) used.add(x);
      // 省いて書いた名前は、新しいコマンドでは別の引数になることがあるので、省かずに書く
      const value = b.value ? cut(b.value) : '';
      kept.push(b.node && !b.value ? cut(b.node).replace(/^-[^:\s]+/, () => `-${p.name}`) : p.sw ? `-${p.name}:${value}` : `-${p.name} ${value}`);
    }
    // 新しいコマンドで一緒に使えない引数があれば、後ろのものから外す
    const make = () => [name, ...kept].join(' ');
    const lost = args.filter((x) => !used.has(x)).map(cut);
    while (kept.length) { const t = root.CmdletAnalyze.analyze(make()).commands[0]; if (t.bind && !t.bind.clash && !t.bind.unknown.length) break; lost.push(kept.pop()); }
    // 引数のあいだに書いてある > などは、後ろに回して残す
    const text = [make(), ...c.node.redirs.filter((r) => r.start < tail(c)).map(cut)].join(' ');
    return { text: src.slice(0, c.nameNode.start) + text + src.slice(tail(c)), at: c.nameNode.start + make().length, lost };
  }
  function setParam(src, c, b, value) { return put(src, b.value.start, b.value.end, write(b.param, value)); }
  // 引数を外す。名前を省いた値を外すと、後ろの値の意味がずれるので、後ろの値には名前を付ける
  function removeParam(src, c, b) {
    const start = b.node ? b.node.start : b.value.start;
    const end = b.value ? b.value.end : b.node.end;
    const later = b.node ? [] : c.bind.bound.filter((x) => !x.node && !x.hidden && x.param && x.value && x.value.start > b.value.start);
    let text = src;
    for (const x of later.sort((p, q) => q.value.start - p.value.start)) text = `${text.slice(0, x.value.start)}-${x.param.name} ${text.slice(x.value.start)}`;
    const from = /[ \t`\n]*$/.exec(text.slice(0, start))[0].length;
    return { text: text.slice(0, start - from) + text.slice(end), at: start - from };
  }

  // c を含む文のうち、いちばん内側のもの。outer なら、いちばん外側のもの
  function statementOf(src, c, outer = false) {
    let best = null;
    (function go(x) {
      if (Array.isArray(x)) { x.forEach(go); return; }
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x.body) && x.type !== 'subexpr' && x.type !== 'arrayexpr') for (const s of x.body) if (s.start <= c.node.start && c.node.end <= s.end && !(outer && best)) best = s;
      for (const [k, v] of Object.entries(x)) if (v && typeof v === 'object' && k !== 'tree') go(v);
    }(root.PsParse.parse(src).ast));
    return best;
  }
  // 書き換えても、ほかの所の読み方が変わらないか。n は、増えるか減るコマンドの数
  function safe(src, text, n) {
    const a = root.CmdletAnalyze.analyze(src);
    const b = root.CmdletAnalyze.analyze(text);
    return b.tree.errors.length <= a.tree.errors.length && b.commands.length === a.commands.length + n;
  }
  // c が { } などの中にあって、内側と外側の文が違うか
  function nested(src, c) {
    const [s, t] = [statementOf(src, c), statementOf(src, c, true)];
    return Boolean(s && t && (s.start !== t.start || s.end !== t.end));
  }
  // c のパイプの後ろか、c を含む文の次の行に、コマンドを足す。how が after なら、いちばん外側の文の次の行。足せない所なら null
  function append(src, c, how, text) {
    if (how === '|') {
      // ファイルに書いた結果は、次のコマンドには渡らない
      if (c.node.redirs.some((r) => !r.from || r.from === '1' || r.from === '*')) return null;
      const r = put(src, c.node.end, c.node.end, ` | ${text}`);
      return safe(src, r.text, 1) ? r : null;
    }
    const s = statementOf(src, c, how === 'after');
    if (!s) return null;
    // { } の中の行にそろえる
    const lead = /(?:^|\n)([ \t]*)$/.exec(src.slice(0, s.start));
    // 行の最後のコメントは、そのままにする
    const end = s.end + /^(?:[ \t]*#[^\n]*)?/.exec(src.slice(s.end))[0].length;
    const r = put(src, end, end, `\n${lead ? lead[1] : ''}${text}`);
    return safe(src, r.text, 1) ? r : null;
  }
  // c を、前後のパイプの記号ごと消す。消すと残りが読めなくなるときは null
  function removeCommand(src, c) {
    const inside = root.CmdletAnalyze.analyze(src).commands.filter((x) => x.node.start >= c.node.start && x.node.end <= c.node.end).length;
    const { elems, pipes } = c.pipe;
    const s = statementOf(src, c);
    let r;
    if (elems.length > 1) {
      const k = c.at;
      const start = k ? pipes[k - 1].start : c.node.start;
      const end = k ? c.node.end : elems[1].start;
      const from = k ? /\s*$/.exec(src.slice(0, start))[0].length : 0;
      r = { text: src.slice(0, start - from) + src.slice(end), at: start - from };
    } else {
      // && のつなぎや、変数に入れる文、条件の中のコマンドは、それだけを消せない
      if (!s || s.start !== c.pipe.start || s.end !== c.pipe.end) return null;
      let { end } = s;
      const m = /^[ \t]*(?:;[ \t]*|\n)/.exec(src.slice(end));
      if (m) end += m[0].length;
      let { start } = s;
      if (!m && !src.slice(end).trim()) start -= /(?:[ \t]*;)?\s*$/.exec(src.slice(0, start))[0].length;
      r = { text: src.slice(0, start) + src.slice(end), at: start };
    }
    return safe(src, r.text, -inside) ? r : null;
  }
  // 結果の行き先を書いてある所（2> などのエラーの行き先は除く）
  const outs = (c) => c.node.redirs.filter((r) => (r.op === '>' || r.op === '>>') && !r.from);
  // 結果の行き先を書く。target が空なら外す
  function setRedir(src, c, op, target) {
    const [old] = outs(c);
    const text = target ? ` ${op} ${write({ kind: '', list: false }, target)}` : '';
    if (old) { const from = /\s*$/.exec(src.slice(0, old.start))[0].length; return put(src, old.start - from, old.end, text); }
    return put(src, c.node.end, c.node.end, text);
  }

  root.CommandBuilder = { write, shown, setName, changeCommand, rivals, dropRivals, addParam, setParam, removeParam, append, nested, removeCommand, setRedir, outs, tail, commas, isExpr, oneValue };
}(typeof window === 'undefined' ? globalThis : window));
