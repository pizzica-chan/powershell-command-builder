/*
 * bash -c "…" や wsl … で動かす、Linux のコマンドの説明。コマンドごとの短い説明と、変更が起きるかの決まりは dict/unix.js にある。
 *
 * explain(line, zsh) は、次のものを返す
 *   steps   説明の項目（explain.js の steps と同じ形）
 *   level   変更が起きるか（read、shell、maybe、change）
 *   what    変わることの文の一覧
 *   error   書き方が正しくないときの、その説明
 */
(function (root) {
  'use strict';

  const q = (s) => `\u0001${s}\u0002`;
  const NAMES = { r: 'read', s: 'shell', m: 'maybe', c: 'change', n: 'inner' };
  const RANK = { read: 0, inner: 0, shell: 1, maybe: 2, change: 3 };
  const LONGEST = 90;
  const clip = (t) => { const s = t.replace(/\s+/g, ' ').trim(); return q(s.length > LONGEST ? `${s.slice(0, LONGEST)}…` : s); };

  // ---------- 表 ----------
  let table = null;
  const three = (t) => (t.length === 1 ? [t, t, t] : [...t]).map((x) => NAMES[x]);
  function rowOf(line) {
    const [names, level, sum, ...rest] = line.trim().split(' | ');
    const [name, more = ''] = names.split(/(?<=.)=/);
    const row = { names: [name, ...more.split(',').filter(Boolean)], level: three(level), sum, marks: new Map(), valued: new Set(), known: new Set(), verbs: new Map(), turns: new Map(), kids: new Map() };
    for (const f of rest) {
      const [, key, body] = /^(\+?\w+):([\s\S]*)$/.exec(f);
      if (key[0] === '+') { for (const w of body.split(' ')) row.verbs.set(w, NAMES[key[1]]); continue; }
      // -o --output=説明 の = は、オプションの名前の後ろにある、はじめのもの
      const cut = /^[ct]$/.test(key) ? body.indexOf('=') : -1;
      const list = (cut < 0 ? body : body.slice(0, cut)).split(' ');
      if (key === 'v') for (const o of list) row.valued.add(o);
      else if (key === 't') for (const o of list) row.turns.set(o, body.slice(cut + 1));
      else for (const o of list) row.marks.set(o, { level: three(key), text: cut < 0 ? '' : body.slice(cut + 1) });
      for (const o of list) row.known.add(o);
    }
    return row;
  }
  function rows() {
    if (table) return table;
    table = new Map();
    const stack = [];
    for (const l of root.CmdletDict.unixLines.split('\n').filter((x) => x.trim())) {
      const depth = /^ */.exec(l)[0].length;
      const row = rowOf(l);
      for (const n of row.names) (depth ? stack[depth - 1].kids : table).set(n, row);
      stack[depth] = row;
    }
    return table;
  }

  // ---------- 1 つのコマンド ----------
  const nowhere = (v) => v === '-' || root.ShellScan.NOWHERE.test(v);
  /** 名前の後ろの語を、オプションと、ほかの引数に分ける。中のコマンド（git の pull など）があれば、そこへ進む */
  function split(row, words, info) {
    const opts = [];
    const args = [];
    let at = row;
    // 中のコマンドより前に書いたオプションは、値を取るかがコマンドごとに違うので、Linux 版と同じ読み取り（command-info.js）の結果を使う
    const last = info.items.filter((i) => i.type === 'sub').pop();
    const cut = last ? words.indexOf(last.word) : -1;
    if (cut >= 0) {
      let kid = row;
      for (const s of info.path) kid = kid && kid.kids.get(s.name);
      if (kid) {
        at = kid;
        for (const o of info.opts) if (o.end <= last.start) opts.push({ name: o.name, value: o.value, word: o.word });
        for (const o of info.operands) if (o.end <= last.start) args.push(o.word);
        words = words.slice(cut + 1);
      }
    }
    let end = false;
    for (let k = 0; k < words.length; k++) {
      const w = words[k];
      const v = w.value;
      if (end || !/^-./.test(v)) {
        const key = !end && /^(\w+)=/.exec(v);
        if (key && at.known.has(key[1])) opts.push({ name: key[1], value: v.slice(key[0].length), word: w });
        else if (!end && !args.length && at.kids.has(v)) at = at.kids.get(v);
        else args.push(w);
        continue;
      }
      // find は、-- のあとにも -delete などの条件を書く
      if (v === '--') { end = row.names[0] !== 'find'; continue; }
      const colon = /^-\w+:/.exec(v);
      if (colon && at.known.has(colon[0])) { opts.push({ name: colon[0], value: v.slice(colon[0].length), word: w }); continue; }
      const eq = /^(--?[^=]+)=([\s\S]*)$/.exec(v);
      if (eq && (/^--/.test(v) || at.known.has(eq[1]))) { opts.push({ name: eq[1], value: eq[2], word: w }); continue; }
      const next = () => { k += 1; return words[k] ? words[k].value : ''; };
      if (/^--/.test(v) || v.length === 2 || at.known.has(v)) { opts.push({ name: v, value: at.valued.has(v) ? next() : null, word: w }); continue; }
      // -xzf のように、続けて書いたもの
      for (let j = 1; j < v.length && (j === 1 || (/[A-Za-z]/.test(v[j]) && !w.dynamic)); j++) {
        const name = `-${v[j]}`;
        const takes = at.valued.has(name);
        opts.push({ name, value: takes ? v.slice(j + 1) || next() : null, word: w });
        if (takes) break;
      }
    }
    // npm の --dry は --dry-run、--dry-run=false は付けないのと同じ。--dry-run false の false は、引数ではない
    const said = info.items.filter((i) => i.type === 'opt');
    const of = (/** @type {any} */ o) => said.find((i) => i.word === o.word && (i.name === o.name || said.filter((j) => j.word === o.word).length === 1));
    return {
      row: at,
      opts: opts.filter((o) => !(of(o) || {}).off && !(of(o) || {}).undone && !/^false$/i.test(o.value || '')).map((o) => ({ ...o, name: (of(o) || {}).full || o.name })),
      args: args.filter((w) => !said.some((i) => i.apart && w.start > i.start && w.end <= i.end)),
    };
  }
  const worst = (list) => list.reduce((x, y) => (RANK[y] > RANK[x] ? y : x));

  // 引数の中身まで見て決めるもの。表の答えを、もっとはっきりさせる。決まらなければ null
  const OWN = {
    tar({ has, get, args }) {
      const file = get('-f', '--file');
      if (has('-I', '--use-compress-program', '--checkpoint-action', '--to-command', '-F', '--info-script')) return ['maybe', ''];
      if (has('-t', '--list')) return ['read', 'アーカイブの中身の一覧を表示する'];
      if (has('-c', '--create')) return file === null || nowhere(file) ? ['read', 'ファイルをアーカイブにまとめて、出力する'] : ['change', 'ファイルをアーカイブにまとめる'];
      if (has('-x', '--extract', '--get')) return has('-O', '--to-stdout') ? ['read', 'アーカイブの中身を、取り出さずに出力する'] : ['change', 'アーカイブから取り出す'];
      return args.length ? null : ['maybe', ''];
    },
    sed({ has, args, opts }) {
      const given = opts.filter((o) => /^(?:-e|--expression)$/.test(o.name)).map((o) => o.value);
      if (has('-f', '--file') && !has('-i', '--in-place')) return ['maybe', ''];
      if (has('-i', '--in-place') || (!given.length && (!args.length || args[0].dynamic))) return null;
      const r = root.ShellScan.sedScan(given.length ? given.join('\n') : args[0].value, { extended: has('-E', '-r', '--regexp-extended') });
      const to = r.opened.filter((f) => !nowhere(f));
      // 書き方の誤りで止まるときも、w で開いたファイルは、先に空になる
      if (r.why) return to.length ? ['change', `書き方に誤りがあって止まる。${to.map(q).join('、')} の中身は消える`] : ['maybe', ''];
      if (r.runs.length) return ['maybe', ''];
      return to.length ? ['change', `1 行ずつ編集をして出力し、${to.map(q).join('、')} にも書き込む`] : ['read', ''];
    },
    // command -v は、場所を調べるだけ
    command: ({ has }) => (has('-v', '-V') ? ['read', 'コマンドの場所などを、動かさずに表示する'] : null),
    awk({ has, get, args }) {
      if (get('-i', '--include') === 'inplace') return ['change', '各行を列に分けて選んだり計算したりした結果で、ファイルを書き換える'];
      if (has('-f', '--file') || !args.length) return null;
      if (/`|\$\(/.test(args[0].text) && /^"/.test(args[0].text)) return ['maybe', ''];
      // 文字列と正規表現の中は見ない。print … > "f" は書き込み、| と system は、別のコマンドを動かす
      const code = args[0].value.replace(/"(?:\\[\s\S]|[^"\\])*"/g, (t) => (/^"\/dev\/(?:std(?:out|err)|null)"$/.test(t) ? '#' : '""')).replace(/(^|[(,;{!~&|\s])\/(?:\\[\s\S]|[^/\\\n])+\//g, '$1 ');
      if (/\bprintf?\b[^;}\n]*?>>?(?!=)\s*(?!#)/.test(code.replace(/\([^()]*\)/g, ''))) return ['change', '各行を列に分けて、選んだ列や計算の結果をファイルに書き込む'];
      return /\bsystem\s*\(|(?<!\|)\|(?!\|)/.test(code) ? ['maybe', ''] : null;
    },
    http({ args, opts }) {
      if (opts.some((o) => /^(?:-[do]|--(?:download|output))$/.test(o.name))) return null;
      return /^(?:POST|PUT|PATCH|DELETE)$/i.test(args.length ? args[0].value : '') || (!/^(?:GET|HEAD|OPTIONS)$/i.test(args.length ? args[0].value : '') && args.slice(1).some((w) => /^[^=:]+(?::?=(?!=)|@)/.test(w.value))) ? ['change', ''] : null;
    },
    less: ({ has }) => (has('-o', '-O', '--log-file', '--LOG-FILE') ? ['change', '受け取ったものを 1 画面ずつ見せながら、ファイルにも書き込む'] : null),
    chmod: ({ args }) => (args.length > 1 ? ['change', ''] : null),
    bash: ({ has }) => (has('-c') && !has('-n') ? ['inner', '新しいシェルで、次のコマンドを動かす'] : null),
    date: ({ args, opts }) => (!opts.some((o) => /^(?:-s|--set)$/.test(o.name)) && args.every((w) => /^\+/.test(w.value)) ? ['read', '今の日時を表示する'] : null),
    kill: ({ has, get }) => (has('-0') || get('-s') === '0' ? ['read', 'プロセスが動いているかを調べる'] : null),
    config: ({ args, opts, up }) => (up !== 'git' || opts.some((o) => !/^--(?:global|local|system|worktree|file|type|bool|int|path)$|^-f$/.test(o.name)) ? null : args.length === 1 && /\./.test(args[0].value) ? ['read', '設定を表示する'] : args.length === 2 && /\./.test(args[0].value) ? ['change', '設定を変える'] : /^(?:get|list)$/.test(args.length ? args[0].value : '') ? ['read', '設定を表示する'] : null),
    curl: ({ get, opts }) => (/^(?:GET|HEAD)$/i.test(get('-X', '--request') || '') && !opts.some((o) => /^(?:-[oOdFTcD]|--(?:output|remote-name|data.*|form|upload-file|json|cookie-jar|dump-header))$/.test(o.name)) ? ['read', ''] : null),
  };

  /** @returns {{ level: string, text: string }} */
  function about(c, src) {
    const { node, info } = c;
    if (!node.words.length) return node.assigns.length ? { level: 'shell', text: `変数に値を入れる（${clip(src.slice(node.start, node.end))}）` } : { level: 'read', text: '' };
    const head = info.nameWord;
    if (!head || head.dynamic) return { level: 'maybe', text: `変数や、ほかのコマンドの結果で決まるコマンドを動かす（${clip(src.slice(node.start, node.end))}）` };
    const code = clip(shown(c, src));
    if (info.func) return { level: 'read', text: `${code} で、この中で作った関数を動かす` };
    const name = info.name || head.value;
    const top = rows().get(name) || rows().get(name.replace(/^.*\//, ''));
    if (!top) return { level: 'maybe', text: /\//.test(name) ? `${code} で、スクリプトかプログラムを動かす` : `${code} を動かす（このツールの辞書にないコマンド）` };
    let words = node.words.slice(node.words.indexOf(head) + 1);
    // tar xzf のように、- を省いた書き方
    if (top.names[0] === 'tar' && words[0] && /^[a-zA-Z]+$/.test(words[0].value)) {
      // 値は、書いた順に後ろの語から取る
      const loose = [...words[0].value].map((x) => ({ value: `-${x}`, dynamic: false }));
      const rest = words.slice(1);
      words = [...loose.flatMap((x) => (top.valued.has(x.value) && rest.length ? [x, rest.shift()] : [x])), ...rest];
    }
    const { row, opts, args } = split(top, words, info);
    if (info.spec ? root.CommandDict.onlyTells(info) : opts.some((o) => /^--(?:help|version)$/.test(o.name))) return { level: 'read', text: `${code} で、使い方や版を表示する` };
    // xargs は、読んだ値を、引数に足す
    const n = Math.min(args.length + (c.parent && /^(?:xargs|parallel)$/.test(c.parent.info.name || '') ? 1 : 0), 2);
    const base = (args.length && row.verbs.get(args[0].value)) || row.level[n];
    const own = OWN[row.names[0]] && (row === top || row.names[0] === 'config') ? OWN[row.names[0]]({ has: (...l) => opts.some((o) => l.includes(o.name)), get: (...l) => { const o = opts.find((x) => l.includes(x.name)); return o ? o.value : null; }, args, opts, up: top.names[0] }) : null;
    let level = base;
    const said = [];
    if (own) [level] = own;
    else {
      const got = opts.map((o) => ({ o, m: row.marks.get(o.name) })).filter((x) => x.m).map(({ o, m }) => ({ o, m, level: m.level[n] === 'change' && base !== 'change' && o.value !== null && nowhere(o.value) ? base : m.level[n] }));
      const up = got.filter((x) => RANK[x.level] > RANK[base] || (x.level === 'change' && x.m.text));
      const down = got.filter((x) => RANK[x.level] < RANK[base] || (x.level === 'inner' && base !== 'inner'));
      level = up.length ? worst(up.map((x) => x.level)) : down.length ? down[0].level : base;
      for (const x of up) if (x.m.text && x.level === 'change') said.push(x.m.text.replace(/\{v\}/g, () => (x.o.value ? q(x.o.value) : '…')));
    }
    if (!own || !own[1]) for (const o of opts) if (row.turns.has(o.name)) said.push(row.turns.get(o.name));
    // 中のコマンドで決まるもの。中が読めなければ、決められない
    if (level === 'inner') level = info.nested.length ? 'read' : 'maybe';
    if (RANK[level] < RANK.maybe && hidden(c, src, args, row)) level = 'maybe';
    level = started(c, level, said);
    const sum = own && own[1] ? own[1] : row.sum;
    return { level, text: `${code} で、${[sum, ...said].filter(Boolean).join('。')}` };
  }
  // borg --rsh=x のように、途中で動かすプログラムで決まるもの。どれを動かすかは、注意と同じ所（risk-rules.js の programs）から読む
  function started(c, level, said) {
    const { node, info } = c;
    if (root.CommandDict.trialOf(info)) return level;
    for (const { written, text, edits, same } of root.RiskRules.programs({ name: info.name, info, node, sub: info.path.map((s) => s.name).join(' '), words: info.operands.map((o) => o.word) })) {
      // エディターは、書き換えるときだけ動く。ssh は、つなぐために使うだけ
      if (!same && (level === 'change' || edits || /^\s*(?:\S*\/)?(?:ssh|rsh)(?:\s|$)/.test(text))) continue;
      const own = explain(text);
      const inner = own.error ? 'maybe' : own.level;
      if (same) level = inner;
      else if (RANK[inner] >= RANK.maybe && RANK[inner] > RANK[level]) { level = inner; said.push(`途中で ${clip(written)} を動かす`); }
    }
    return level;
  }
  // 環境変数で、別のプログラムを動かすもの（PAGER=x git log）
  const HOOK = /^(?:\w*PAGER|\w*EDITOR|VISUAL|LESSOPEN|LESSCLOSE|GIT_(?:SSH|SSH_COMMAND|EXTERNAL_DIFF|ASKPASS|PROXY_COMMAND)|KUBECTL_EXTERNAL_DIFF|SSH_ASKPASS|RSYNC_RSH|TAR_OPTIONS|LD_PRELOAD|BASH_ENV|ENV|PERL5OPT|PYTHONSTARTUP|NODE_OPTIONS)$/;
  /** 変数に入れたオプションや、環境変数で、することが変わるか */
  function hidden(c, src, args, row) {
    if (c.node.assigns.some((x) => HOOK.test(/^\w*/.exec(x.text || src.slice(x.start, x.end))[0]))) return true;
    if (/^(?:env|sudo|doas|nice|timeout)$/.test(c.info.name) && c.node.words.some((w) => HOOK.test(w.value.split('=')[0]) && /=/.test(w.value))) return true;
    if (c.info.name === 'ssh' && /(?:Local|Proxy|KnownHosts)Command/i.test(c.node.words.map((w) => w.value).join(' '))) return true;
    if (c.info.name === 'eval') return args.some((w) => w.dynamic);
    // o=-delete; find . $o
    return [...row.marks.values()].some((m) => m.level.some((l) => RANK[l] > 1)) && args.some((w) => { const m = /^"?\$\{?(\w+)/.exec(w.text); return m && new RegExp(`(?:^|[\\s;&(])${m[1]}(?:=\\(?["']?(?:\\$\\{\\w+:?-)?-|\\s+in\\s[^;\\n]*\\s-)`).test(src); });
  }
  // sudo rm a の sudo のように、後ろが中のコマンドなら、その手前まで
  function shown(c, src) {
    const { node, info } = c;
    const inside = info.nested.find((x) => x.type === 'command' && x.end === node.words[node.words.length - 1].end);
    const start = (info.nameWord || node).start;
    return src.slice(start, inside && inside.start > start ? inside.start : node.words[node.words.length - 1].end);
  }

  // ---------- 全体 ----------
  const WRITE = /^(?:>|>>|>\||&>|&>>|>&|<>)$/;
  /** @returns {string[]} */
  const writesOf = (redirs) => (redirs || []).filter((r) => WRITE.test(r.op) && r.target && !(/^>&$/.test(r.op) && /^(?:\d+-?|-)$/.test(r.target.value)) && !nowhere(r.target.value)).map((r) => (/>>/.test(r.op) ? `${q(r.target.value)} の終わりに書き足す` : `結果を ${q(r.target.value)} に書き込む`));

  function explain(line, zsh = null) {
    let out = null;
    root.CommandList.read(line, ({ asts, commands }) => { out = read(asts, commands, line); }, zsh);
    const { errors } = root.ShellParse.parse(line, 0, zsh);
    return { ...out, error: errors.length ? errors[0].message : '' };
  }
  function read(asts, commands, src) {
    const levels = [];
    const add = (level, text) => levels.push({ level, text });
    const step = (text, more = {}) => ({ text, link: '', kind: 'do', kids: [], start: 0, end: 0, ...more });
    const byNode = new Map(commands.map((c) => [c.node, c]));
    // いちばん内側で囲んでいるコマンドの下に置く。sudo や $( ) の中のもの
    const kidsOf = new Map(commands.map((c) => [c, []]));
    const alone = [];
    for (const c of commands) {
      let up = c.parent && kidsOf.has(c.parent) ? c.parent : null;
      for (const d of commands) if (d !== c && d.node.start <= c.node.start && d.node.end >= c.node.end && !(d.node.start === c.node.start && d.node.end === c.node.end) && (!up || d.node.end - d.node.start < up.node.end - up.node.start)) up = d;
      if (up) kidsOf.get(up).push(c); else alone.push(c);
    }
    const done = new Set();
    const within = []; // 今読んでいる関数の名前
    function one(c) {
      if (done.has(c)) return null;
      done.add(c);
      const kids = kidsOf.get(c).map(one).filter(Boolean);
      const e = about(c, src);
      // 自分を呼ぶ関数は、いつ終わるか分からない
      if (c.info.func && within.includes(c.info.name)) e.level = 'maybe';
      const writes = writesOf(c.node.redirs);
      // 引数の誤りで動かないもの。> の先のファイルと、sed の w で開いたファイルは、それでも空になる
      const why = c.dead === 'fail' && !/書き方に誤りがあって/.test(e.text) ? root.CommandDict.failOf(c.info).replace(/ディレクトリ/g, 'フォルダー') : '';
      if (why) [e.level, e.text] = ['read', `${clip(shown(c, src))} は、${why}`];
      const text = [e.text, ...writes].filter(Boolean).join('。');
      if (!c.dead || c.dead === 'fail') add(writes.length ? 'change' : e.level, text);
      return text || kids.length ? step(text || clip(src.slice(c.node.start, c.node.end)), { kids }) : null;
    }
    // まとまりの中で、中身（bodies）の外にあるコマンド。for x in $(ls) の ls など
    const around = (n, bodies) => alone.filter((c) => c.node.start >= n.start && c.node.end <= n.end && !bodies.some((b) => b && c.node.start >= b.start && c.node.end <= b.end)).map(one).filter(Boolean);
    const script = (s) => {
      const list = [];
      let link = '';
      for (const it of s ? s.items : []) {
        const [first, ...rest] = pipe(it.node);
        if (first) list.push({ ...first, link: link || first.link }, ...rest);
        const op = it.op ? it.op.text : '';
        link = op === '&&' ? 'うまくいったら、' : op === '||' ? 'うまくいかなかったら、' : '';
      }
      return list;
    };
    const pipe = (p) => p.cmds.flatMap((n, k) => node(n).map((s, j) => (k && !j ? { ...s, link: '出たものを受け取って、' } : s)));
    function node(n) {
      if (n.type === 'simple') { const c = byNode.get(n); const s = c && one(c); return s ? [s] : []; }
      const writes = writesOf(n.redirs);
      const list = block(n);
      if (writes.length) { add('change', writes.join('、')); list.push(step(writes.join('、'))); }
      return list;
    }
    function block(n) {
      const group = (text, kids) => step(text, { kind: 'group', kids });
      switch (n.type) {
        case 'if': return [
          ...n.clauses.flatMap((x, k) => { const cond = script(x.cond); return [step(k ? 'そうでなくて、次がうまくいったら' : '次がうまくいったら', { kind: 'if', kids: [...cond, ...script(x.body).map((s, j) => (j ? s : { ...s, link: 'そのとき、' }))] })]; }),
          ...(n.otherwise ? [step('どれでもなければ', { kind: 'if', kids: script(n.otherwise) })] : []),
        ];
        case 'for': case 'cfor': { const before = around(n, [n.body]); return [step(n.type === 'for' && n.name ? `${q(n.name.text)} に 1 つずつ入れて、繰り返す` : '条件が成り立つ間、繰り返す', { kind: 'loop', kids: [...before, ...script(n.body)] })]; }
        case 'loop': return [step(n.kind === 'until' ? '条件のコマンドがうまくいくまで、繰り返す' : '条件のコマンドがうまくいく間、繰り返す', { kind: 'loop', kids: [...script(n.cond), ...script(n.body)] })];
        case 'case': return [step(`${q(n.word ? n.word.text : '')} の値で分かれる`, { kind: 'if', kids: n.items.map((x) => group(`${x.patterns.map((p) => q(p.text)).join('、')} のとき`, script(x.body))) })];
        case 'func': { const name = n.name && n.name.text ? n.name.text : String(n.name || ''); add('shell', ''); within.push(name); const kids = node(n.body); within.pop(); return [group(`関数 ${q(name)} を作る`, kids)]; }
        case 'group': case 'subshell': return script(n.body);
        case 'cond': return [step(`条件が成り立つかを調べる（${clip(src.slice(n.start, n.end))}）`, { kids: around(n, []) })];
        case 'arithcmd': add('shell', ''); return [step(`計算をする（${clip(src.slice(n.start, n.end))}）`, { kids: around(n, []) })];
        default: add('maybe', clip(src.slice(n.start, n.end))); return around(n, []);
      }
    }
    const steps = asts.flatMap(script);
    // どこにも入らなかったもの
    for (const c of alone) { const s = one(c); if (s) steps.push(s); }
    const level = levels.length ? worst(levels.map((x) => x.level)) : 'read';
    return { steps, level, what: [...new Set(levels.filter((x) => x.level === level).map((x) => x.text).filter(Boolean))] };
  }

  root.CmdletUnixSay = { explain, rows };
}(typeof window === 'undefined' ? globalThis : window));
