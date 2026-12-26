/*
 * 「組み立てる」の欄での選択を、コマンドの文字列の書き換えにする。どの関数も { text, at } を返す（at はカーソルの位置）
 */
(function (root) {
  'use strict';
  const { literal } = root.CmdletAnalyze;

  // ---------- 値の書き方 ----------

  // 引用符がなくても、1 つの値として読まれる文字だけか
  const PLAIN = /^(?![-@#>&|])[^\s"'`$(){};,|&<>#]+$/;
  const isExpr = (v) => /^(?:\$|\(|@[({]|\{|\[|["'])/.test(v);
  const single = (v) => `'${v.replace(/'/g, "''")}'`;
  function oneValue(t) {
    const { ast, errors } = root.PsParse.parse(`x -y ${t}`);
    const e = ast.body.length === 1 && ast.body[0].type === 'pipeline' && ast.body[0].elems.length === 1 && ast.body[0].elems[0];
    return !errors.length && e && e.type === 'command' && !e.redirs.length && e.args.length === 2;
  }
  // 欄に入れた文字 v を、コマンドに書く形にする
  function write(p, v) {
    const t = v.trim();
    if (!t) return "''";
    if (p.kind === 'b') return /^\{/.test(t) || /^\$\w+$/.test(t) ? t : `{ ${t} }`;
    // 式は、1 つの値として読まれなければ ( ) で囲む
    if (isExpr(t)) return oneValue(t) ? t : oneValue(`(${t})`) ? `(${t})` : t;
    if (p.kind === 'h' || p.kind === 'n' || p.kind === 'B') return p.kind === 'B' && /^(?:true|false)$/i.test(t) ? `$${t.toLowerCase()}` : /\s/.test(t) ? `(${t})` : t;
    // a, b のように並べた値
    if (p.list && /,/.test(t)) return t.split(',').map((x) => x.trim()).filter(Boolean).map((x) => (PLAIN.test(x) || isExpr(x) ? x : single(x))).join(', ');
    return PLAIN.test(v) ? v : single(v);
  }
  // コマンドに書いてある値を、欄に出す形にする
  function shown(p, node, src) {
    if (!node) return '';
    const raw = src.slice(node.start, node.end);
    if (p.kind === 'b' && node.type === 'scriptblock') return raw.replace(/^\{\s*/, '').replace(/\s*\}$/, '');
    if (node.type === 'string' && !node.here) { const t = literal(node); if (t !== null && write(p, t) !== "''" && !isExpr(t)) return t; }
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

  const JOIN = { '|': ' | ', ';': '; ', '\n': '\n', '&&': ' && ' };
  // c のパイプの後ろに、次のコマンドを足す
  function append(src, c, how, text) {
    const end = how === '|' ? c.node.end : c.pipe.end;
    return put(src, end, end, JOIN[how] + text);
  }
  // c を、前後のパイプの記号ごと消す
  function removeCommand(src, c) {
    const { elems, pipes } = c.pipe;
    if (elems.length > 1) {
      const k = c.at;
      const start = k ? pipes[k - 1].start : c.node.start;
      const end = k ? c.node.end : elems[1].start;
      const from = k ? /\s*$/.exec(src.slice(0, start))[0].length : 0;
      return { text: src.slice(0, start - from) + src.slice(end), at: start - from };
    }
    let end = c.pipe.end;
    const m = /^[ \t]*(?:;[ \t]*|\n)/.exec(src.slice(end));
    if (m) end += m[0].length;
    let { start } = c.pipe;
    if (!m && !src.slice(end).trim()) start -= /(?:[ \t]*;)?\s*$/.exec(src.slice(0, start))[0].length;
    return { text: src.slice(0, start) + src.slice(end), at: start };
  }
  // 結果の行き先を書く。target が空なら外す
  function setRedir(src, c, op, target) {
    const old = c.node.redirs.find((r) => (r.op === '>' || r.op === '>>') && !r.from);
    const text = target ? ` ${op} ${write({ kind: '', list: false }, target)}` : '';
    if (old) { const from = /\s*$/.exec(src.slice(0, old.start))[0].length; return put(src, old.start - from, old.end, text); }
    return put(src, c.node.end, c.node.end, text);
  }

  root.CommandBuilder = { write, shown, setName, addParam, setParam, removeParam, append, removeCommand, setRedir, tail };
}(typeof window === 'undefined' ? globalThis : window));
