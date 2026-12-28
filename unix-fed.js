/*
 * Linux のシェルで、受け取ったもの（パイプ、<、/dev/fd/3 など）や、変数の値が、コマンドとして動くかを調べる。
 * 調べるのは、Linux 版と同じファイル（shell-parse.js、fd-flow.js、var-values.js、fed-run.js）。
 * Linux 版は、コマンドの辞書から「どの言葉が動くか」を決めるが、こちらには辞書がないので、ここで、要るものだけを決めて渡す。
 *
 * check(line, from, x)  line を読んで、動くものを x に知らせる。from は、パイプで前から渡ってくるもの（unix.js の rules と同じ）
 */
(function (root) {
  'use strict';

  const WAYS = 5; // 1 つのコマンドで、値を置き換えて調べる数
  const SHELL = /^(?:bash|sh|zsh|dash|ksh)$/;
  // 後ろに書いたコマンドを動かすもの。値は、オプションのうち、次の言葉を値にするもの
  const VALUED = { sudo: /^-[ughpCTUR]$/, doas: /^-[uC]$/, env: /^-[uC]$/, nice: /^-n$/, ionice: /^-[cnp]$/, timeout: /^-[ks]$/, stdbuf: /^-[ioe]$/, exec: /^-a$/, runuser: /^-[ugGl]$/, chrt: /^-[TPD]$/, xargs: /^-[IinPLsdEa]$/, nohup: null, setsid: null, time: null, command: null, builtin: null, taskset: null, busybox: null, coproc: null };
  // コマンドの前に、オプションではない値を 1 つ書くもの
  const TAKES = { timeout: /^\d+(?:\.\d+)?[smhd]?$/, taskset: /^[\da-fx,-]+$/i, chrt: /^\d+$/ };
  // 次の言葉を値にする、1 文字のオプション
  const OPTIONS = { ssh: 'BbcDEeFIiJLlmOopQRSWw', python: 'cmWX', perl: 'eEI', ruby: 'eIr', node: 'epr', php: 'rdc', at: 'fqt', batch: 'fq', su: 'cgGsw', parallel: 'jaIdN', xargs: 'IELPnsad', read: 'adinNptu' };
  const LONG = { '--null': '-0', '--arg-file': '-a', '--delimiter': '-d', '--command': '-c', '--file': '-f' };

  // ネットの相手から届いたものを出すもの。動かすことは、unix.js が、別に伝える
  const TALKS = /^(?:nc|ncat|netcat|telnet)$/;

  const nameOf = (w) => w.value.replace(/^.*[\\/]/, '').replace(/\.exe$/i, '');

  // 1 つのコマンドの、名前、オプション、そのほかの言葉、中で動くもの。形は、Linux 版の analyze.js が作るものに合わせる
  function infoOf(node, funcs) {
    const info = { node, name: null, nameWord: node.words[0] || null, func: false, items: [], opts: [], operands: [], nested: [] };
    const [first, ...words] = node.words;
    if (!first || first.dynamic) return info;
    if (funcs.has(first.value)) { info.func = true; return info; }
    const name = nameOf(first);
    info.name = name;
    const opt = (key, w = null, value = w && w.value, word = null) => { const o = { type: 'opt', key, value, valueWord: w, word }; info.opts.push(o); info.items.push(o); };
    const nest = (list) => { if (list.length) { const inner = { type: 'simple', assigns: [], words: list, redirs: [], start: list[0].start, end: list[list.length - 1].end }; info.nested.push({ type: 'command', node: inner, info: infoOf(inner, funcs), start: inner.start, end: inner.end }); } };
    const script = (list) => { if (list.length) info.nested.push(scriptOf(info, list, node)); };
    const rest = (k) => { for (const w of words.slice(k)) info.operands.push({ word: w }); };
    if (name in VALUED) {
      let k = 0;
      for (; words[k]; k++) {
        const t = words[k].value;
        if (name === 'env' && /^\w+=/.test(t)) continue;
        const m = /^(--[\w-]+)(?:=([\s\S]*))?$/.exec(t);
        if (m && LONG[m[1]]) { opt(LONG[m[1]], words[k], m[2]); continue; }
        if (!/^-./.test(t)) break;
        // command -v は、名前を調べるだけ
        if (name === 'command' && /^-[vV]/.test(t)) return info;
        if (VALUED[name] && VALUED[name].test(t)) { opt(t, words[k + 1] || null); k++; } else opt(t.slice(0, 2), words[k], t.slice(2) || null);
      }
      if (TAKES[name] && words[k] && TAKES[name].test(words[k].value)) k++;
      nest(words.slice(k));
      return info;
    }
    if (name === 'find') {
      const at = words.findIndex((w) => /^-(?:exec|execdir|ok|okdir)$/.test(w.value));
      const end = words.findIndex((w, k) => k > at && /^[;+]$/.test(w.value));
      if (at >= 0) nest(words.slice(at + 1, end < 0 ? undefined : end));
      return info;
    }
    if (/^(?:eval|source|\.)$/.test(name)) { rest(words[0] && words[0].value === '--' ? 1 : 0); if (name === 'eval') script(info.operands.map((o) => o.word)); return info; }
    if (name === 'trap') { if (words.length > 1 && !/^-/.test(words[0].value)) script(words.slice(0, 1)); rest(0); return info; }
    if (SHELL.test(name)) {
      let k = 0;
      let code = false;
      for (; words[k] && /^[-+]./.test(words[k].value); k++) {
        const t = words[k].value;
        if (t === '--') { k++; break; }
        if (/^--/.test(t)) { opt(t, null, null, words[k]); if (/^--(?:rcfile|init-file)$/.test(t)) k++; continue; }
        const word = words[k];
        const named = /[oO]$/.test(t) && words[k + 1] ? words[++k].value : '';
        if (t[0] === '+') { info.items.push({ type: 'plusoff', word, named }); continue; }
        for (const ch of t.slice(1)) if (ch === 'c') code = true; else opt(`-${ch}`, null, ch === 'o' ? named : null, word);
      }
      if (code) { opt('-c', words[k] || null); script(words.slice(k, k + 1)); k++; }
      rest(k);
      return info;
    }
    // そのほか。値を取る 1 文字のオプションを除いて、残りを並べる
    const valued = OPTIONS[(/^(?:python|perl|ruby|node|php)/.exec(name) || [name])[0]] || '';
    const place = []; // ssh h の h のように、はじめの言葉だけを数えるもの
    for (let k = 0; k < words.length; k++) {
      const w = words[k];
      const long = /^(--[\w-]+)(?:=([\s\S]*))?$/.exec(w.value);
      if (place.length && /^(?:ssh|parallel|python|perl|ruby|node|php)/.test(name) && !(name === 'ssh' && place.length === 1) || !/^-./.test(w.value) || w.dynamic && !/^-/.test(w.text)) { place.push(w); continue; }
      if (w.value === '--') { place.push(...words.slice(k + 1)); break; }
      if (long) { const key = LONG[long[1]] || long[1]; if (long[2] === undefined && LONG[long[1]] && key !== '-0') opt(key, words[++k] || null); else opt(key, w, long[2]); continue; }
      const at = [...w.value.slice(1)].findIndex((ch) => valued.includes(ch));
      for (const ch of w.value.slice(1, at < 0 ? undefined : at + 2)) opt(`-${ch}`);
      if (at >= 0) { const o = info.opts[info.opts.length - 1]; const own = w.value.slice(at + 2); o.valueWord = own ? w : words[++k] || null; o.value = own || (o.valueWord && o.valueWord.value); }
    }
    for (const w of place) info.operands.push({ word: w });
    if (name === 'ssh') script(place.slice(1));
    if (name === 'su') { const o = info.opts.find((x) => x.key === '-c'); if (o && o.valueWord) script([o.valueWord]); }
    if (name === 'parallel') { const at = place.findIndex((w) => /^:::/.test(w.value)); nest(at < 0 ? place : place.slice(0, at)); }
    return info;
  }

  // 引数として渡した、シェルの中身。zsh -c なら zsh、bash -c なら bash の書き方で読む。ssh の先などは、中身から決める
  const inShell = (name, fn) => root.ShellParse.within(name === 'zsh' ? true : /^(?:ssh|su)$/.test(name) ? null : false, fn);
  function scriptOf(info, list, node) {
    const { parse } = root.ShellParse;
    const [word] = list;
    const p = list.length === 1 && word.parts.length === 1 ? word.parts[0] : null;
    const read = () => (p && p.type === 'single' && !p.ansi ? parse(p.value, p.start + 1) : p && p.type === 'double' && !/\\/.test(word.text) ? parse(word.text.slice(1, -1), p.start + 1) : p && p.type === 'text' ? parse(p.value, p.start) : null);
    let got = inShell(info.name, read);
    const detached = !got;
    // 並べて書いたものは、空白でつないで 1 つの文にする
    if (!got) got = inShell(info.name, () => parse(list.map((w) => w.value).join(' '), 0));
    return { type: 'script', ast: got.ast, detached, start: word.start, end: list[list.length - 1].end, word, node };
  }
  // bash <<EOF の中身
  function docIn(info, node) {
    const doc = root.ShellParse.docOf(node);
    let i = info;
    while (i.nested.length === 1 && i.nested[0].type === 'command') i = i.nested[0].info;
    const has = (...keys) => i.opts.some((o) => keys.includes(o.key));
    if (!doc || i.nested.length || !(i.name === 'ssh' ? i.operands.length === 1 && !has('-N', '-f') : SHELL.test(i.name || '') && !has('-c', '-n') && (!i.operands.length || has('-s')))) return;
    const got = inShell(i.name, () => root.ShellParse.parse(doc.body.text, doc.body.start));
    i.nested.push({ type: 'script', ast: got.ast, detached: false, start: doc.body.start, end: doc.body.end });
  }

  // 並んでいるコマンドを、中で動くものまで、すべて集める
  function commandsIn(ast) {
    const { eachSimple, eachFunction } = root.ShellParse;
    const funcs = new Set();
    eachFunction(ast, (f) => { for (const w of f.names || (f.name ? [f.name] : [])) funcs.add(w.value); });
    const infos = new Map();
    const info = (node) => { if (!infos.has(node)) { const i = infoOf(node, funcs); docIn(i, node); infos.set(node, i); } return infos.get(node); };
    const lines = new Map();
    const lineOf = (p) => { if (!lines.has(p)) lines.set(p, p.cmds.map((x) => (x.type === 'simple' ? { node: x, info: info(x) } : null))); return lines.get(p); };
    const out = [];
    const collect = (tree, parent) => eachSimple(tree, (node) => {
      const line = node.pipeline ? lineOf(node.pipeline) : [];
      const own = { node, info: info(node), parent, prev: line[node.pipeIndex - 1] || null, next: line.length > node.pipeIndex + 1, group: line.filter(Boolean) };
      const nest = (i, p) => {
        for (const x of i.nested) {
          if (x.type === 'script') { collect(x.ast, p); continue; }
          const c = { node: x.node, info: x.info, parent: p, prev: null, next: p.next, group: [] };
          out.push(c);
          nest(x.info, c);
        }
      };
      out.push(own);
      nest(own.info, own);
    });
    collect(ast, null);
    return out;
  }

  // ${x:+/} が空になり、消すものがない rm -rf だけになったもの。何も起きない
  const EMPTY = /^\s*(?:sudo\s+)?rm(?:\s+-\S*)+\s*$/;
  const quote = (t) => `'${t.replace(/'/g, "'\\''")}'`;
  // 前から渡ってくるものを、同じものを渡す書き方にして、前に付ける
  const FED = { net: 'curl x', lost: 'cat x' };
  const fedBy = (line, how) => `${how} | {\n${line}\n}`;

  // $cmd のように、囲まずに書いた変数を動かすもので、何が動くか分からないもの。c="ls $x" のように、はじめの言葉が分かれば数えない。
  // read などで受け取ったものは fed-run.js が調べるので、ここでは見ない
  const KNOWN = /^\s*(?:[^\s\u0005]|\u0005\((?:which|command|type|readlink|realpath))/;
  function blind(c, values) {
    const head = c.info.nameWord;
    const p = head && !c.info.name && head.parts[0];
    if (!p || !head.parts.every((x) => x.type === 'param')) return false;
    // bash -c "$c" の $c は、渡す前に置き換わるので、外側で調べている
    if (c.parent && c.parent.info.name !== 'eval' && c.parent.info.nested.some((n) => n.type === 'script' && root.FedRun.whole(c.parent, n, c.node))) return false;
    const v = values().look(p.name, c);
    return v.lost && v.fed !== 'pipe' && !(v.list.length && v.list.every((t) => typeof t !== 'string' || KNOWN.test(t.replace(/[\ue000-\ue007]/g, ''))));
  }

  // read や mapfile、for x in $(…) で値を入れる変数の名前。この値は unix.js では分からない
  function heardIn(commands, src) {
    const names = new Set([...src.matchAll(/(?<![\w-])for\s+([A-Za-z_]\w*)\s+in\b[^;\n]*(?:\$\(|`)/g)].map((m) => m[1]));
    for (const { node, info } of commands) if (/^(?:read|mapfile|readarray)$/.test(info.name || '')) for (const w of node.words.slice(1)) { const m = /^([A-Za-z_]\w*)/.exec(w.value); if (m) names.add(m[1]); }
    return names;
  }
  // rm $f の $f を、受け取った値に置き換えたもの。値がすべて分かるときだけ
  function filled(c, values, names) {
    const uses = (w) => w.dynamic && [...w.text.matchAll(/\$\{?([A-Za-z_]\w*)/g)].some((m) => names.has(m[1]));
    const out = c.node.redirs.filter((r) => r.target && /^&?>/.test(r.op));
    if (!c.info.name || !names.size || !c.node.words.some(uses) && !out.some((r) => uses(r.target))) return [];
    const text = [...c.node.words.map((w) => w.text), ...out.map((r) => `${r.fd === null ? '' : r.fd}${r.op} ${r.target.text}`)].join(' ');
    return values().fill(text, c, true).filter((t) => t !== text && !/\$(?!HOME\b)|`/.test(t)).slice(0, WAYS);
  }

  // x は、注意を足す add、動く文字を読む run、プログラムの中を調べる program、出す文（LOST、STDIN、FEED、NET）、inner は、値を読み直しているところか
  function check(line, from, x) {
    const given = !from || from.far ? [] : from.net ? [FED.net] : [...(from.said || []).map((t) => `printf %s ${quote(t)}`), ...(from.unsaid ? [FED.lost] : [])];
    for (const src of given.length ? given.map((how) => fedBy(line, how)) : [line]) root.ShellParse.within(false, () => {
      const { ast } = root.ShellParse.parse(src);
      const commands = commandsIn(ast);
      const names = heardIn(commands, src);
      let kept = null;
      let now = null; // いま調べているコマンド
      const values = () => { kept = kept || root.VarValues.of([ast], commands); return kept; };
      const fed = root.FedRun.of({ LOST: x.LOST, STDIN: x.STDIN, FEED: x.FEED, NET: x.NET, src, values, program: x.program, inner: () => x.inner, add: (level, node, text) => { if (!(text === x.STDIN && now.prev && TALKS.test(now.prev.info.name || ''))) x.add(level, text); }, run: (node, code) => { if (code.trim() && !EMPTY.test(code)) x.run(code); } });
      // bash -n は、文法を調べるだけで、中のものも動かさない
      const off = new Set();
      for (const c of commands) if (off.has(c.parent) || c.parent && root.ShellParse.isDry(c.parent.info)) off.add(c);
      for (const c of commands) if (!off.has(c) && !root.ShellParse.isDry(c.info) && !c.node.words.some((w) => /^--(?:help|version)$/.test(w.value))) {
        now = c;
        fed.command(c);
        for (const t of filled(c, values, names)) x.run(t);
        if (blind(c, values)) x.add('caution', x.LOST);
      }
    });
  }

  root.CmdletUnixFed = { check };
}(typeof window === 'undefined' ? globalThis : window));
