/*
 * Tab キーでの補完の候補を探す。complete(src, at) が { items, prefix, common, note, start, end } を返す。候補は start から end までと置き換える。
 *   items  { show 一覧に出す形, text 入れる文字, desc 説明, tail 後ろに付ける文字, usage 使用例を返す関数（あれば） }。自分で作った関数や変数を先に並べる
 *   note   候補がないときに、ここに何を書くかを伝える文
 * 長いスクリプトでも遅くならないように、全体は構文の木にするだけにして、説明まで作るのは、カーソルの所に関わるものだけを残した、短いもの（shorten）だけにする
 */
(function (root) {
  'use strict';
  const Dict = root.CmdletDict;
  const Bind = root.CmdletBind;
  const Net = root.NetText;

  const q = (s) => `\u0001${s}\u0002`;
  function common(list) {
    if (!list.length) return '';
    let s = list[0];
    for (const x of list) { let k = 0; while (k < s.length && k < x.length && s[k].toLowerCase() === x[k].toLowerCase()) k++; s = s.slice(0, k); }
    return s;
  }
  // note は、候補がないときに見せる文。hint は、候補があるときにも見せる文
  const result = (start, prefix, items, note = '', hint = '') => {
    const all = common(items.map((x) => x.text));
    return { start, prefix, items, note: items.length ? hint : hint || note || 'ここに入れられる候補はありません', common: all.length > prefix.length ? all : prefix };
  };

  // 選んだときに出す使用例。探すのは、選んだときまで待つ
  const sampleOf = (name, kind) => () => root.CommandUsages.of({ name, kind })[0] || '';
  function commands(start, word) {
    const low = word.toLowerCase();
    const items = [];
    for (const i of Dict.INFO.values()) if (i.name.toLowerCase().startsWith(low)) items.push({ show: i.name, text: i.name, desc: i.sum, usage: sampleOf(i.name, 'cmdlet'), tail: ' ', rank: 0 });
    if (low.length > 1) {
      for (const n of Bind.names()) if (!Dict.infoOf(n) && n.toLowerCase().startsWith(low)) items.push({ show: n, text: n, desc: root.CmdletExplain.byVerb(n), tail: ' ', rank: 2 });
      for (const [n, x] of Dict.NATIVE) if (n.startsWith(low)) items.push({ show: n, text: n, desc: x.sum, usage: sampleOf(n, 'native'), tail: ' ', rank: 1 });
      // Proc のように、名詞だけを打ったとき
      if (!items.length && !/-/.test(low)) for (const i of Dict.INFO.values()) if (i.name.toLowerCase().includes(low)) items.push({ show: i.name, text: i.name, desc: i.sum, usage: sampleOf(i.name, 'cmdlet'), tail: ' ', rank: 3 });
    }
    for (const [n, x] of Bind.aliases) if (low && n.startsWith(low) && Dict.infoOf(x.to)) items.push({ show: n, text: n, desc: `${q(x.to)} の別名${x.only === '5' ? '（Windows PowerShell 5.1 だけ）' : x.only ? `（PowerShell ${x.only} だけ）` : ''}。${Dict.infoOf(x.to).sum}`, tail: ' ', rank: 1 });
    items.sort((a, b) => a.rank - b.rank || a.show.localeCompare(b.show));
    const r = result(start, word, items);
    if (items.some((x) => !x.text.toLowerCase().startsWith(low))) r.common = word;
    return r;
  }

  // ---------- カーソルのある所を、構文の木から決める ----------

  // カーソルの所に入れて、そこを 1 つの語として読ませるための文字
  const MARK = 'zqzqz';
  // { } の中を、別のスコープにせずに動かすコマンド
  const SAME_SCOPE = /^(?:%|foreach|foreach-object|\?|where|where-object|measure-command)$/i;
  const SET_ALIAS = /^(?:set-alias|sal|new-alias|nal)$/i;

  // 全体を読んで、カーソルの所までの道筋（path）と、作った関数、変数、別名を集める
  function survey(src, at) {
    const full = src.slice(0, at) + MARK + src.slice(at);
    const tree = root.PsParse.parse(full);
    const s = { src, at, full, tree, path: [], scope: null, before: null, funcs: [], vars: [], aliases: [], assigns: [] };
    const has = (x) => x.start <= at && at + MARK.length <= x.end;
    const top = { up: null, func: false };
    s.scope = top;
    const rest = [[tree.ast, null, top, null]];
    while (rest.length) {
      const [x, parent, scope, soft] = rest.pop();
      const here = has(x);
      if (here) { if (x.type && x.type !== 'text') s.path.push(x); s.scope = scope; }
      // すぐ前で終わっているもの。いちばん外側のものを残す
      else if (x.type && x.type !== 'param' && x.end <= at && (!s.before || x.end > s.before.end)) s.before = x;
      let inner = scope;
      if (x.type === 'assign' && !here) noteAssign(s, x, scope, soft);
      if (x.type === 'function') { s.funcs.push({ node: x, scope }); inner = { up: scope, func: true }; }
      else if (x.type === 'method') inner = { up: scope, func: true };
      else if (x.type === 'scriptblock' && !(parent && parent.type === 'command' && parent.name && (parent.inv === '.' || SAME_SCOPE.test(parent.name.value)))) inner = { up: scope, func: false };
      else if (x.type === 'var' && !here) s.vars.push({ node: x, parent, scope });
      else if (x.type === 'command' && !here && x.name && x.name.type === 'string') { noteAlias(s, x, scope); noteVariable(s, x, scope, soft); }
      if (here && inner !== scope) s.scope = inner;
      // 文字列の中の $名前 は、使っているもの。書き間違いかもしれないので、候補の元にはしない
      if (x.type === 'string' && !here) continue;
      const kids = root.PsParse.kidsOf(x);
      for (let k = kids.length - 1; k >= 0; k--) if (!(x.type === 'string' && kids[k].type === 'var' && !has(kids[k]))) rest.push([kids[k], x, inner, maybeOf(x, kids[k], soft, has)]);
    }
    return s;
  }
  // x の中の kid が、動かないかもしれない { } なら { node, up }。カーソルを含むものは、もう動いている
  function maybeOf(x, kid, soft, has) {
    if (!/^(?:if|switch|while|for|foreach|try)$/.test(x.type) || has(kid)) return soft;
    if (x.type === 'if' ? false : x.type === 'try' ? !(x.catches || []).includes(kid) : x.type === 'switch' ? kid === x.value : kid !== x.body) return soft;
    return { node: x, part: kid, up: soft };
  }
  // 変数に入れている所。{ start, end, names, scope, soft 動かないかもしれない所, whole 前の値と関係なく入れるか, typed 型を決めているか, clear 消しているか }
  function noteAssign(s, x, scope, soft) {
    let l = x.left;
    let typed = false;
    for (; l.type === 'cast' && l.child; l = l.child) typed = true;
    const vars = (l.type === 'array' ? l.items || [] : [l]).filter((v) => v.type === 'var' && v.name);
    if (vars.length) s.assigns.push({ start: x.start, end: x.end, names: vars.map((v) => v.name.toLowerCase()), scope: vars.some((v) => /^(?:script|global)$/i.test(v.scope)) ? null : scope, soft, whole: x.op === '=', typed });
  }
  // Set-Variable などで入れるか、消すコマンド
  function noteVariable(s, x, scope, soft) {
    const m = /^(?:(set-variable|sv|set|new-variable|nv)|remove-variable|rv|clear-variable|clv)$/i.exec(x.name.value);
    if (!m) return;
    const got = {};
    const loose = [];
    for (let k = 0; k < x.args.length; k++) {
      const y = x.args[k];
      if (y.type !== 'param') { loose.push(y); continue; }
      const p = ['Name', 'Value', 'Scope'].find((n) => n.toLowerCase().startsWith(y.name.toLowerCase()));
      if (p) got[p] = y.value || x.args[++k];
    }
    const name = got.Name || loose[0];
    const text = (y) => (y && y.type === 'string' && !y.parts ? y.value.toLowerCase() : '');
    const names = (name && name.type === 'array' ? name.items : [name]).map(text).filter(Boolean);
    if (names.length) s.assigns.push({ start: x.start, end: x.end, names, scope: /^(?:script|global)$/.test(text(got.Scope)) ? null : scope, soft, whole: true, typed: false, clear: !m[1] });
  }
  // 別名を付けるか、消すコマンド
  function noteAlias(s, x, scope) {
    const name = x.name.value.toLowerCase();
    const text = (y) => (y && y.type === 'string' && !y.parts ? y.value : null);
    if (SET_ALIAS.test(name)) {
      const got = {};
      const loose = [];
      for (let k = 0; k < x.args.length; k++) {
        const y = x.args[k];
        if (y.type !== 'param') { loose.push(text(y)); continue; }
        const p = ['Name', 'Value', 'Scope', 'Description', 'Option'].find((n) => n.toLowerCase().startsWith(y.name.toLowerCase()));
        if (p) got[p] = text(y.value || x.args[++k]);
      }
      const n = got.Name || loose.shift();
      const to = got.Value || loose.shift();
      if (n && to) s.aliases.push({ name: n, to, scope: /^(?:global|script)$/i.test(got.Scope || '') ? null : scope, end: x.end });
    } else if (/^(?:remove-alias|remove-item|ri|rm|del)$/.test(name)) for (const y of x.args) {
      const m = /^(?:alias:\\?)?([^\\:]+)$/i.exec(text(y) || '');
      if (m && (name === 'remove-alias' || /^alias:/i.test(text(y)))) s.aliases.push({ name: m[1], to: null, scope, end: x.end });
    }
  }
  // そこで作ったもの（scope と、作り終えた所 end）が、カーソルの所で働くか。
  // 関数の中は、呼ばれたときに動くので、外側で作ったものは後ろにあってもよい
  function works(s, scope, end) {
    if (!scope) return end <= s.at;
    let later = false;
    for (let y = s.scope; y; y = y.up) {
      if (y === scope) return later || end <= s.at;
      if (y.func) later = true;
    }
    return false;
  }

  // global: などを除いた、関数の名前
  const bare = (node) => node.name.replace(/^(?:global|script|local|private):/i, '');
  // 自分で作った関数。同じ名前は、後ろで作ったものになる
  function ownFunctions(s) {
    const out = new Map();
    for (const { node, scope } of s.funcs) if (node.name && !/^(?:class|enum)$/.test(node.kind) && node.body && works(s, /^(?:global|script):/i.test(node.name) ? null : scope, node.end)) out.set(bare(node).toLowerCase(), node);
    return out;
  }
  // 自分で付けた別名。to が null のものは、消してある
  function ownAliases(s) {
    const out = new Map();
    for (const x of s.aliases.slice().sort((x, y) => x.end - y.end)) if (works(s, x.scope, x.end)) out.set(x.name.toLowerCase(), x);
    return out;
  }

  // 関数の引数。{ name, sw, type, values, must, value, aliases, place 名前を省いたときの順番（省けなければ -1） }
  function paramsOf(node) {
    const list = node.params && node.params.length ? node.params : (node.body && node.body.params) || [];
    const given = (t, n) => { const y = t && t.args.find((z) => z.type === 'attrarg' && z.name.toLowerCase() === n); return y ? (y.value ? textOf(y.value) : '$true') : ''; };
    const textOf = (y) => (y.type === 'number' ? y.text : y.type === 'var' ? `$${y.name.toLowerCase()}` : '');
    // 順番を書いた引数があると、書いていない引数は、名前を省けない
    const binding = attrOf(node.body, 'cmdletbinding');
    const ordered = list.some((p) => given(attrOf(p, 'parameter'), 'position'));
    const all = list.map((p) => {
      const attrs = (p.attrs || []).filter((t) => t.type === 'type');
      const type = attrs.filter((t) => !t.args || !t.args.length).map((t) => t.name).pop() || '';
      const set = attrOf(p, 'validateset');
      const other = attrOf(p, 'alias');
      const place = given(attrOf(p, 'parameter'), 'position');
      return {
        name: p.name.name, type, sw: /^switch$|^(?:system\.management\.automation\.)?switchparameter$/i.test(type),
        values: set ? set.args.filter((y) => y.type === 'string' && !y.parts || y.type === 'string' && y.parts.every((z) => z.type === 'text')).map((y) => y.value) : /^bool(?:ean)?$/i.test(type) ? ['$true', '$false'] : [],
        must: /^(?:\$true|1)$/.test(given(attrOf(p, 'parameter'), 'mandatory')),
        value: p.value ? p.value : null,
        aliases: other ? other.args.filter((y) => y.type === 'string').map((y) => y.value) : [],
        place: ordered ? (place ? Number(place) : -1) : 0,
      };
    }).filter((p) => p.name);
    if (!ordered && given(binding, 'positionalbinding') === '$false') for (const p of all) p.place = -1;
    return all;
  }
  const attrOf = (x, n) => (x && x.attrs || []).map((t) => (t.args ? t : { ...t, args: [] })).find((t) => t.type === 'type' && t.name.toLowerCase() === n) || null;
  // [CmdletBinding()] か [Parameter()] を付けた関数で使える、どのコマンドにも共通の引数
  function commonOf(node) {
    const list = node.params && node.params.length ? node.params : (node.body && node.body.params) || [];
    const binding = attrOf(node.body, 'cmdletbinding');
    if (!binding && !list.some((p) => attrOf(p, 'parameter'))) return [];
    const should = binding && binding.args.some((y) => y.type === 'attrarg' && /^supportsshouldprocess$/i.test(y.name) && !(y.value && y.value.type === 'var' && /^false$/i.test(y.value.name)));
    return Bind.specOf('Stop-Process').params.filter((p) => (/^(?:WhatIf|Confirm)$/.test(p.name) ? should : p.common))
      .map((p) => ({ name: p.name, sw: p.sw, type: '', values: p.values, must: false, value: null, aliases: p.aliases, place: -1, common: true, desc: short(Dict.paramText('Stop-Process', p.name)) }));
  }

  // ---------- 構文の言葉 ----------

  const ANY = 'if foreach for while do switch try function return throw exit param( trap class enum filter using begin process end'.split(' ');
  const VALUE = 'if foreach for while do switch try'.split(' ');
  function keyword(w) {
    const n = w.replace('(', '');
    return { show: n, text: w, desc: root.CommandKinds.WORDS[n] || '', tail: w.endsWith('(') || /^(?:break|continue)$/.test(w) ? '' : ' ' };
  }
  const USING = [['namespace', '型の名前の前を、省いて書けるようにする'], ['module', 'モジュールを、クラスも使える形で読み込む'], ['assembly', '.NET の部品（.dll）を読み込む']];
  const SWITCHES = [['-Regex', '正規表現で比べる'], ['-Wildcard', '* や ? を使った形で比べる'], ['-Exact', '同じものかどうかで比べる（書かないときと同じ）'], ['-CaseSensitive', '大文字と小文字を区別する'], ['-File', 'ファイルを 1 行ずつ読んで比べる']];
  const BRACE = (n) => `${q(n)} の続きの ${q('{ }')} を書く所です`;
  const unfinished = (x) => {
    if (x.type === 'if') return x.clauses.some((c) => c.body && c.body.none) || (x.otherwise && x.otherwise.none);
    if (x.type === 'try') return (x.body && x.body.none) || (x.catches || []).some((c) => c.body && c.body.none) || (x.final && x.final.none);
    if (x.type === 'function') return !x.body;
    if (x.type === 'switch') return !x.cases;
    return /^(?:while|for|foreach|trap)$/.test(x.type) && x.body && x.body.none;
  };

  // コマンドの名前を書く所。node は、カーソルの語を名前とするコマンド
  function atCommand(s, start, word) {
    const { path } = s;
    const node = path[path.length - 2];
    const pipe = path[path.length - 3];
    const holder = path[path.length - 4];
    const list = holder && Array.isArray(holder.body) ? holder.body : null;
    const k = list ? list.indexOf(pipe) : -1;
    const plain = !node.inv && pipe && pipe.elems && pipe.elems[0] === node;
    let words = [];
    if (plain && k >= 0) {
      const prev = k > 0 ? list[k - 1] : null;
      const gap = prev ? blank(s, prev.end, node.start) : '';
      if (prev && unfinished(prev) && !/[;\n]/.test(gap)) return result(start, word, [], BRACE({ if: prev.otherwise ? 'else' : 'if', dowhile: 'do' }[prev.type] || prev.kind || prev.type));
      const joined = prev && /^\s*$/.test(gap);
      const inLoop = path.some((x) => /^(?:foreach|for|while|dowhile|switch)$/.test(x.type));
      // 関数、スクリプト、{ } の、いちばんはじめだけに書けるもの
      const first = holder.type === 'block' && list.slice(0, k).every((x) => x.type === 'pipeline' && x.elems.length === 1 && x.elems[0].type === 'cmdexpr' && x.elems[0].expr.type === 'type');
      const inFunc = path.some((x, i) => (x.type === 'function' || x.type === 'scriptblock') && path[i + 1] === holder);
      const topLevel = holder === s.tree.ast;
      if (joined && prev.type === 'if' && !prev.otherwise) words.push('elseif', 'else');
      if (joined && prev.type === 'try' && !prev.final) {
        words.push('catch', 'finally');
        // catch も finally もない try は、エラーになる
        if (!(prev.catches || []).length) return result(start, word, words.map(keyword).filter((x) => x.show.startsWith(word.toLowerCase())), '', `${q('try { }')} のあとには、${q('catch { }')} か ${q('finally { }')} を書きます`);
      }
      words.push(...ANY.filter((w) => {
        if (w === 'param(') return first && !(holder.params && holder.params.length);
        if (/^(?:begin|process|end)$/.test(w)) return inFunc && k === 0;
        if (/^(?:class|enum)$/.test(w)) return topLevel;
        if (w === 'using') return topLevel && k === 0;
        return true;
      }));
      if (inLoop) words.push('break', 'continue');
    } else if (plain && holder && holder.type === 'assign' && holder.right === pipe) words = VALUE;
    const low = word.toLowerCase();
    if (low.startsWith('-')) return operators(start, word, UNARY);
    const funcs = ownFunctions(s);
    const aliases = ownAliases(s);
    const own = [];
    // 別名は、関数より先に働く
    for (const [n, f] of funcs) if (n.startsWith(low) && !(aliases.has(n) ? aliases.get(n).to : Bind.aliases.has(n))) {
      const names = paramsOf(f).map((p) => q(`-${p.name}`));
      own.push({ show: bare(f), text: bare(f), desc: `この入力で作った関数${names.length ? `。引数は ${names.slice(0, 5).join('、')}${names.length > 5 ? ' など' : ''}` : ''}`, tail: ' ' });
    }
    for (const [n, x] of aliases) if (x.to && n.startsWith(low)) own.push({ show: x.name, text: x.name, desc: `この入力で付けた ${q(x.to)} の別名`, tail: ' ' });
    const mine = new Set(own.map((x) => x.show.toLowerCase()));
    const r = commands(start, word);
    const items = [...own.sort((x, y) => x.show.localeCompare(y.show)), ...words.filter((w) => w.startsWith(low)).map(keyword), ...r.items.filter((x) => !mine.has(x.show.toLowerCase()) && !(aliases.has(x.show.toLowerCase()) && !aliases.get(x.show.toLowerCase()).to))];
    // 名詞だけを打って見つかったものは、ほかに候補がないときだけ出す
    const near = items.filter((x) => x.text.toLowerCase().startsWith(low));
    if (near.length) return result(start, word, near);
    return { ...result(start, word, items), common: word };
  }
  // 2 つの間に書いてあるもの。コメントは除く
  function blank(s, from, to) {
    let t = s.full.slice(from, to);
    for (const c of s.tree.comments) if (c.start >= from && c.end <= to) t = t.replace(s.full.slice(c.start, c.end), '');
    return t;
  }

  const OPERATORS = [['-eq', '同じ'], ['-ne', '違う'], ['-gt', 'より大きい'], ['-ge', '以上'], ['-lt', 'より小さい'], ['-le', '以下'], ['-like', '* や ? を使った形に合う'], ['-notlike', '* や ? を使った形に合わない'], ['-match', '正規表現に合う'], ['-notmatch', '正規表現に合わない'], ['-contains', '左の一覧に、右の値がある'], ['-notcontains', '左の一覧に、右の値がない'], ['-in', '右の一覧に、左の値がある'], ['-notin', '右の一覧に、左の値がない'], ['-and', 'どちらも合う'], ['-or', 'どちらかが合う'], ['-xor', 'どちらか片方だけが合う'], ['-not', '合わないとき（右の値を反対にする）'], ['-is', '右の型の値'], ['-isnot', '右の型ではない値'], ['-as', '右の型に変える（変えられなければ空）'], ['-replace', '正規表現に合う所を置き換える'], ['-split', '区切りで分ける'], ['-join', '1 つの文字列につなぐ'], ['-f', '左の {0} などに、右の値を入れる'], ['-band', 'ビットごとの AND'], ['-bor', 'ビットごとの OR']];
  const UNARY = /^-(?:not|join|split)$/;
  // 大文字と小文字を区別するもの（-ceq など）は、c まで打ったときに出す
  function operators(start, word, only = null) {
    const low = word.toLowerCase();
    const exact = OPERATORS.filter(([n]) => /^-(?:eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|replace|split)$/.test(n)).map(([n, t]) => [`-c${n.slice(1)}`, `${t}（大文字と小文字を区別する）`]);
    return result(start, word, [...OPERATORS, ...(/^-c/.test(low) ? exact : [])].filter(([n]) => n.startsWith(low) && (!only || only.test(n)) && (only || n !== '-not')).map(([n, t]) => ({ show: n, text: n, desc: t, tail: ' ' })), 'その名前の演算子はありません');
  }

  // ---------- 変数 ----------

  const SCOPES = { 'env:': '環境変数', 'script:': 'スクリプト全体で使う変数', 'global:': 'PowerShell 全体で使う変数', 'local:': '今の場所だけで使う変数', 'using:': '別に動かす { } の外の変数を、中で使う' };
  // sign は $ か @（まとめて渡す形）。typed は、名前の打った所まで
  function variables(s, start, sign, brace, typed) {
    const low = typed.toLowerCase();
    const m = /^(\w+:)(.*)$/.exec(low);
    const prefix = m ? m[1] : '';
    const key = m ? m[2] : low;
    const found = new Map();
    const put = (name, desc) => { const id = name.toLowerCase(); if (!found.has(id)) found.set(id, { name, desc }); };
    const WHO = { parameter: '受け取る引数', foreach: '繰り返しで、1 つずつ入る変数' };
    const list = s.vars.filter(({ node }) => node.name && !(node.scope ? false : Net.VARS.has(node.name.toLowerCase())));
    const seen = (v) => {
      for (let y = s.scope; y; y = y.up) if (y === v.scope) return true;
      return false;
    };
    const what = (v) => WHO[v.parent && v.parent.name === v.node ? v.parent.type : ''] || 'この入力で使っている変数';
    const top = (v) => { let y = v.scope; while (y.up && !y.func) y = y.up; return !y.func; };
    const wanted = (v) => {
      const scope = v.node.scope.toLowerCase();
      if (!prefix) return !scope && seen(v);
      if (prefix === 'env:') return scope === 'env';
      if (prefix === 'script:') return scope === 'script' || (!scope && top(v));
      if (prefix === 'global:') return scope === 'global';
      return /^(?:using|local|private):$/.test(prefix) && !scope && seen(v);
    };
    // 値を入れている所や、引数に書いた所を先に見て、説明に使う
    for (const v of [...list.filter((x) => what(x) !== WHO[''] && WHO[x.parent && x.parent.type] && x.parent.name === x.node), ...list]) if (wanted(v) && v.node.name.toLowerCase().startsWith(key)) put((m ? typed.slice(0, prefix.length) : '') + v.node.name, what(v));
    // $script:名前 は、名前だけを打ったときにも出す
    if (!prefix && sign === '$') for (const v of list) if (/^(?:script|global)$/i.test(v.node.scope) && [v.node.full, v.node.name].some((n) => n.toLowerCase().startsWith(key))) put(v.node.full, 'この入力で使っている変数');
    const own = [...found.values()].sort((x, y) => x.name.localeCompare(y.name));
    const more = [];
    if (sign === '$') {
      if (prefix === 'env:') { for (const [n, t] of Net.ENV) if (n.startsWith(key)) more.push({ name: `$env:${n.toUpperCase()}`.slice(1), desc: t }); }
      else if (!prefix) {
        for (const [n, t] of Net.VARS) if (n.startsWith(low) && /^\w/.test(n) && !Object.hasOwn(SCOPES, `${n}:`)) more.push({ name: n, desc: t });
        for (const [n, t] of Object.entries(SCOPES)) if (n.startsWith(low)) more.push({ name: n, desc: t });
      }
    }
    // " " の中で、すぐ後ろに : や文字が続くときは、${名前} の形にする
    const quoted = s.path.some((x) => x.type === 'string' && x.kind === 'double');
    const shape = (n) => (sign === '@' ? `@${n}` : (brace && !n.endsWith(':')) || !/^[\w:]+$/.test(n) || (quoted && !n.includes(':') && s.src[s.at + restOf(s.src, s.at, `$${typed}`).length] === ':') ? `\${${n}}` : brace ? `\${${n}` : `$${n}`);
    const names = new Set();
    const items = [...own, ...more].filter((x) => !names.has(x.name.toLowerCase()) && names.add(x.name.toLowerCase())).map((x) => ({ show: shape(x.name), text: shape(x.name), desc: x.desc, tail: '' }));
    const r = result(start, s.src.slice(start, s.at), items, sign === '@' ? `${q('@名前')} は、引数をまとめて入れた変数を渡す形です。ここで使える変数はありません` : '');
    if (items.some((x) => !x.text.toLowerCase().startsWith(r.prefix.toLowerCase()))) r.common = r.prefix;
    return r;
  }

  // ---------- 引数 ----------

  // 自分で作った関数の引数と、その値
  function ownArguments(s, node, func, deep, start, word) {
    const params = [...paramsOf(func), ...commonOf(func)];
    const args = node.args || [];
    const k = args.findIndex((y) => y.start <= s.at && s.at + MARK.length <= y.end);
    const find = (n) => { const low = n.toLowerCase(); const l = params.filter((p) => [p.name, ...p.aliases].some((y) => y.toLowerCase().startsWith(low))); return l.find((p) => [p.name, ...p.aliases].some((y) => y.toLowerCase() === low)) || (l.length === 1 ? l[0] : null); };
    const used = new Set();
    let next = null; // 1 つ前に書いた、値を待っている引数
    let loose = 0;
    args.forEach((y, i) => {
      if (i === k) return;
      if (y.type === 'param') { const p = find(y.name); if (p) used.add(p); if (i < k) next = p && !p.sw && !y.value ? p : null; } else if (i < k) { if (!next) loose++; next = null; }
    });
    const inValue = deep.type !== 'param' || (args[k].type === 'param' && args[k].value);
    const describe = (p) => p.desc || [p.must ? '必ず要る' : '', p.sw ? '付けるか付けないかだけの引数' : p.type ? `型は ${q(p.type)}` : '', p.value ? `書かなければ ${q(s.full.slice(p.value.start, p.value.end).replace(/\s+/g, ' ').slice(0, 40))}` : ''].filter(Boolean).join('。') || 'この入力で作った関数の引数';
    const names = (low, all = true) => params.filter((p) => !used.has(p) && (all || !p.common) && `-${p.name}`.toLowerCase().startsWith(low)).map((p) => ({ show: `-${p.name}`, text: `-${p.name}`, desc: describe(p), tail: ' ' }));
    if (!inValue) return result(start, word, names(word.toLowerCase()), 'この関数に、その名前の引数はありません');
    const p = args[k].type === 'param' ? find(args[k].name) : next || params.filter((x) => !x.sw && x.place >= 0 && !used.has(x)).sort((x, y) => x.place - y.place)[loose];
    const quote = deep.type === 'string' && /^(?:single|double)$/.test(deep.kind) ? s.full[deep.start] : '';
    const from = quote ? deep.start + 1 : args[k].type === 'param' && args[k].value ? args[k].nameEnd + 1 : start;
    const typed = s.src.slice(from, s.at);
    const closed = quote && deep.end - 1 > s.at && s.full[deep.end - 1] === quote;
    const values = p ? p.values.filter((v) => v.toLowerCase().startsWith(typed.toLowerCase())).map((v) => ({ show: v, text: quote || /^[\w$.-]+$/.test(v) ? v : `'${v.replace(/'/g, "''")}'`, desc: '', tail: quote ? (closed ? '' : `${quote} `) : ' ' })) : [];
    const free = !word && !next && !quote && args[k].type !== 'param'; // 値も、引数の名前も書ける所
    if (values.length) return result(from, typed, free ? [...values, ...names('-', false)] : values);
    if (free) return result(start, '', names('-', false), 'この関数に、書ける引数は残っていません');
    return result(s.at, '', [], p ? `${q(`-${p.name}`)} の値を書く所です。候補はありません` : 'この関数の引数の値を書く所です');
  }

  // カーソルの所に関わるものだけを残した、短い文字列を作る。{ text, at }
  // 外側の if や foreach、catch などの形は残す。中身の種類を決める、変数に入れている所も残す
  function shorten(s) {
    const { path, full, at } = s;
    const FAR = 20;
    const LONG = 200;
    const cuts = [];
    const cut = (start, end) => { if (end > start) cuts.push({ start, end }); };
    const on = new Set(path);
    // カーソルを含まないものの中で、長い { } の中身を消す
    const thin = (list) => {
      const rest = [...list];
      while (rest.length) {
        const y = rest.pop();
        if (on.has(y) || (y.type && y.end - y.start < LONG)) continue;
        if (/^(?:body|scriptblock|hash)$/.test(y.type)) { const open = full.indexOf('{', y.start) + 1; if (open && open < y.end) cut(open, full[y.end - 1] === '}' ? y.end - 1 : y.end); } else rest.push(...root.PsParse.kidsOf(y));
      }
    };
    path.forEach((x, i) => {
      const next = path[i + 1];
      if (!next) return;
      const near = new Set();
      for (const list of [x.body, x.pairs, x.elems]) if (Array.isArray(list) && list.includes(next)) {
        const k = list.indexOf(next);
        const far = list === x.elems ? FAR : 0;
        // パイプラインの前のほうは、渡ってくるものの種類を決めるので残す
        if (k > far) cut(list[0].start, far ? list[k - far].start : next.start);
        if (k < list.length - 1) cut(next.end, list[list.length - 1].end);
        for (const y of list) if (!far || k - list.indexOf(y) > far || list.indexOf(y) > k) near.add(y);
      }
      thin(root.PsParse.kidsOf(x).filter((y) => !near.has(y)));
    });
    // 残した所に出てくる変数に、カーソルより前で最後に入れている所を探す。その中の変数も、同じように探す
    const last = new Map();
    for (const x of s.assigns.sort((y, z) => y.end - z.end)) if (x.end <= at && x.end - x.start < 2000 && works(s, x.scope, x.end)) for (const n of x.names) last.set(n, [...(last.get(n) || []), x]);
    const keep = new Set();
    // if のすべての { } で入れているもの。前に入れたものは、もう残っていない
    const whole = (list, x) => {
      const { node, up } = x.soft;
      if (up || node.type !== 'if' || !node.otherwise) return null;
      const all = list.filter((y) => y.soft && y.soft.node === node);
      return [...node.clauses, node.otherwise].every((p) => all.some((y) => y.soft.part === p && y.whole)) ? all : null;
    };
    const wanted = (text) => { for (const m of text.matchAll(/[$@]\{?(?:\w+:)?(\w+)/g)) {
      const list = last.get(m[1].toLowerCase()) || [];
      const add = (x) => { keep.add(x); if (!x.clear) wanted(full.slice(x.start, x.end)); };
      let k = list.length - 1;
      for (; k >= 0 && !keep.has(list[k]) && keep.size < 50; k--) {
        const x = list[k];
        const all = x.soft && whole(list, x);
        for (const y of all || [x]) if (!keep.has(y)) add(y);
        // += などと、動かないかもしれない所は、その前に入れたものも要る
        if (all || (x.whole && !x.soft)) break;
      }
      // [string]$x = … のように決めた型は、あとから入れるものにも働く
      const t = list.slice(0, Math.max(k, 0)).filter((x) => x.typed || x.clear).pop();
      if (t && !t.clear && !keep.has(t) && keep.size < 50) add(t);
    } };
    // 残したものを、動く条件が分かる形で書く
    const written = (list) => {
      const done = new Set();
      const text = (x) => `${full.slice(x.start, x.end)}\n`;
      return list.map((x) => {
        if (done.has(x)) return '';
        if (!x.soft) return text(x);
        const { node, up } = x.soft;
        const same = !up && node.type === 'if' ? list.filter((y) => y.soft && y.soft.node === node) : [x];
        same.forEach((y) => done.add(y));
        if (same.length === 1 && same[0] === x && !(node.type === 'if' && !up)) return `if (1) { ${text(x)} }\n`;
        const part = (p) => `{ ${same.filter((y) => y.soft.part === p).map(text).join('')} }`;
        return `${node.clauses.map((c) => `if (1) ${part(c)}`).join(' else')}${node.otherwise ? ` else ${part(node.otherwise)}` : ''}\n`;
      }).join('');
    };
    cuts.sort((x, y) => x.start - y.start || y.end - x.end);
    let from = 0;
    for (const c of cuts) if (c.start >= from) { wanted(full.slice(from, c.start)); from = c.end; }
    wanted(full.slice(from));
    const edits = [{ start: at, end: at + MARK.length, text: '' }];
    const kept = [...keep].sort((x, y) => x.start - y.start);
    for (const c of cuts) edits.push({ ...c, text: written(kept.filter((x) => c.start <= x.start && x.end <= c.end)) });
    // 自分で付けた別名は、もとの名前に直す
    const aliases = ownAliases(s);
    for (const x of path) if (x.type === 'pipeline') for (const y of x.elems) if (y.type === 'command' && y.name && y.name.type === 'string') { const o = aliases.get(y.name.value.toLowerCase()); if (o && o.to) edits.push({ start: y.name.start, end: y.name.end, text: o.to }); }
    let text = '';
    let here = 0;
    let done = 0;
    for (const e of edits.sort((x, y) => x.start - y.start || y.end - x.end)) {
      if (e.start < done) continue;
      text += full.slice(done, e.start);
      if (e.start === at) here = text.length;
      text += e.text;
      done = e.end;
    }
    return { text: text + full.slice(done), at: here };
  }
  // 短くしたものを読んで、候補を探す
  function near(s) {
    const x = shorten(s);
    const r = candidates(x.text, x.at, root.CmdletExplain.explain(x.text));
    return { ...r, start: s.at - (x.at - r.start) };
  }

  // ---------- まとめ ----------

  // カーソルの語の、残りの文字
  function restOf(src, at, prefix) {
    const after = src.slice(at, at + 300);
    if (/^\$\{/.test(prefix)) return /^[^{}\n]*\}/.test(after) ? /^[\w:]*\}?/.exec(after)[0] : /^\w*/.exec(after)[0];
    if (/^[$@]/.test(prefix)) return (/^\$\w*$/.test(prefix) && /^\w*:\w/.test(after) && Object.keys(SCOPES).includes(`${prefix.slice(1)}${/^\w*:/.exec(after)[0]}`.toLowerCase()) ? /^\w*:\w*/ : /^\w*/).exec(after)[0];
    return prefix ? /^[^\s|;(){}=,"'`$.:]*/.exec(after)[0] : '';
  }

  function complete(src, at) {
    const r = find(survey(src, at));
    return { ...r, end: at + restOf(src, at, r.prefix ? src.slice(r.start, at) : '').length };
  }
  function find(s) {
    const { src, at, path, tree } = s;
    const head = src.slice(Math.max(0, src.lastIndexOf('\n', at - 1) + 1), at);
    if (tree.comments.some((x) => x.start < at && at < x.end)) return result(at, '', [], 'コメントの中には、候補を出しません');
    const deep = path[path.length - 1];
    const up = path[path.length - 2];
    if (deep.type === 'var') {
      if (up && up.type === 'parameter' && up.name === deep) return result(at, '', [], '受け取る引数の名前を書く所です');
      const text = src.slice(deep.start, at);
      const brace = /^\$\{/.test(text);
      return variables(s, deep.start, text[0], brace, text.slice(brace ? 2 : 1));
    }
    if (deep.verbatim) return result(at, '', [], `${q('--%')} の後ろは、書いたままコマンドに渡します。候補は出せません`);
    const command = path.map((x) => x.type).lastIndexOf('command');
    const word = /[^\s|;(){}=,"']*$/.exec(head)[0];
    const start = at - word.length;
    const str = [...path].reverse().find((x) => x.type === 'string');
    const quoted = str && str.kind !== 'bare' && deep === str;
    // カーソルのすぐ前（空白は除く）で閉じたもの
    const shut = /([)}\]])[ \t]*[^\s|;(){}=,"'[\]]*$/.exec(head);
    if (shut && !quoted) {
      const pos = at - (head.length - shut.index);
      if (tree.errors.some((e) => e.start === pos && /対になる/.test(e.message))) return result(at, '', [], `この ${q(shut[1])} に対応する ${q(shut[1] === ')' ? '(' : shut[1] === '}' ? '{' : '[')} がありません。先に、${q(shut[1])} を消すか、始まりを足します`);
      if (head.endsWith(shut[1])) return result(at, '', [], shut[1] === ')' ? `${q(')')} のすぐ後ろです。${q('.')} で項目を取り出すか、空白を空けて、演算子や ${q('|')}、${q('{ }')} などを書きます` : `${q(shut[1])} のすぐ後ろです。空白か改行を入れてから、続きを書きます`);
    }
    const using = /^\s*using\s+(\w*)$/i.exec(head);
    if (using && !quoted) return result(at - using[1].length, using[1], USING.filter(([n]) => n.startsWith(using[1].toLowerCase())).map(([n, t]) => ({ show: n, text: n, desc: t, tail: ' ' })));
    const flag = /\bswitch\s+(?:-\w+\s+)*(-\w*)$/i.exec(head);
    if (flag && !quoted) return result(at - flag[1].length, flag[1], SWITCHES.filter(([n]) => n.toLowerCase().startsWith(flag[1].toLowerCase())).map(([n, t]) => ({ show: n, text: n, desc: t, tail: ' ' })));
    // foreach ($x in …) の in
    const each = /\bforeach\s*(?:-parallel\s*)?\(\s*\$[\w:]+\s+(\w*)$/i.exec(head);
    if (each && !quoted && (!deep.list || deep.type !== 'foreach')) return result(at - each[1].length, each[1], ['in'].filter((w) => w.startsWith(each[1].toLowerCase())).map(keyword), `${q('in')} を書く所です`);
    if (deep.type === 'string' && up) {
      if (up.type === 'command' && up.name === deep && !quoted) return atCommand(s, start, word);
      if (up.type === 'member' || up.type === 'call') { if (up.name === deep) return near(s); }
      if (up.type === 'pair' && up.key === deep) return result(at, '', [], `${q('名前 = 値')} の、名前を書く所です`);
      if (up.type === 'function') return result(at, '', [], '作る関数の名前を書く所です');
      if (up.type === 'switch') return result(start, word, 'default'.startsWith(word.toLowerCase()) && !quoted ? [keyword('default')] : [], '比べる値を書く所です。文字は引用符で囲みます');
    }
    if (command >= 0 && path.slice(command + 1).every((x) => /^(?:param|array|string)$/.test(x.type))) {
      const c = path[command];
      const name = c.name && c.name.type === 'string' ? c.name.value.toLowerCase() : '';
      const alias = ownAliases(s).get(name);
      const func = ownFunctions(s).get(alias && alias.to ? alias.to.toLowerCase() : name);
      if (func && (alias || !Bind.aliases.has(name))) return ownArguments(s, c, func, deep, start, word);
      return near(s);
    }
    if (quoted) return result(at, '', [], '文字列の中には、候補を出しません');
    if (path.some((x) => /^(?:type|attrarg)$/.test(x.type)) || /\[[\w.]*$/.test(head)) return result(at, '', [], `型の名前（${q('string')}、${q('int')} など）や、番号を書く所です`);
    if (path.length && path[path.length - 1].type === 'class') return result(at, '', [], 'クラスの中身（項目やメソッド）を書く所です。候補は出せません');
    // ---- ここから下は、文として読めなかった所 ----
    const { before } = s;
    const gap = before ? blank(s, before.end, start) : '\n';
    if (before && /^\s*$/.test(gap)) {
      const loop = outer(s, before, 'dowhile');
      if (loop && loop.cond && loop.cond.inner && loop.cond.inner.missing) return result(start, word, ['while', 'until'].filter((w) => w.startsWith(word.toLowerCase())).map(keyword), '', `${q('do { }')} のあとには、${q('while (条件)')} か ${q('until (条件)')} を書きます`);
    }
    // 値を書く所の - は、-not などの、右の値だけを使う演算子
    if (/^-/.test(word)) return operators(start, word, /(?:[=,(!]|\s-[a-z]+)\s*$/i.test(head.slice(0, head.length - word.length)) ? UNARY : null);
    if (/(?:[=+*/%<,([]|\s-\w+)\s*$/.test(head.slice(0, head.length - word.length))) return result(at, '', [], `値を書く所です。文字は引用符で囲み、コマンドの結果は ${q('( )')} で囲みます`);
    return result(at, '', [], `ここで文は終わっています。続けるなら、演算子（${q('-eq')} など）か ${q('|')} を、別の文にするなら、${q(';')} か改行を先に書きます`);
  }
  // 字下げしてはいけない範囲（文字列の中）。ヒア文字列の終わりの '@ は、行の頭に書かないと働かない
  function strings(src) {
    const out = [];
    root.PsParse.walk(root.PsParse.parse(src).ast, (x) => { if (x.type !== 'string') return true; if (x.kind !== 'bare') out.push([x.start, x.end]); return false; });
    return out;
  }
  // before で終わっている、type の文
  function outer(s, before, type) {
    let found = null;
    root.PsParse.walk(s.tree.ast, (x) => { if (x.start > before.end || x.end < before.start) return false; if (x.type === type && x.end >= before.start && x.end <= s.at) found = x; return true; });
    return found;
  }

  // ---------- 1 つのパイプラインの中での候補 ----------

  // at を含む、いちばん内側の文字列。文字列の中の $( ) の中なら null
  function stringAt(ast, at) {
    let found = null;
    (function go(x) {
      if (Array.isArray(x)) { x.forEach(go); return; }
      if (!x || typeof x !== 'object' || (x.type && !(x.start < at && at <= x.end))) return;
      if (x.type === 'string' && x.kind !== 'bare') found = x;
      else if (x.type === 'subexpr' && at > x.start + 1) found = null;
      for (const v of Object.values(x)) if (v && typeof v === 'object') go(v);
    }(ast));
    return found;
  }

  function candidates(src, at, now) {
    const head = src.slice(0, at);
    const { a } = now;
    if (a.tree.comments.some((x) => x.start < at && (x.block ? at < x.end : at <= x.end))) return result(at, '', [], 'コメントの中には、候補を出しません');
    const str = stringAt(a.ast, at);
    const quote = str && !str.here ? src[str.start] : '';
    const closed = quote && str.end > str.start + 1 && src[str.end - 1] === quote;
    // 閉じた文字列の、すぐ後ろにカーソルがある
    const inside = str && !(closed && at === str.end) && !(str.here && at === str.end);
    let word = /[^\s|;(){}=,"']*$/.exec(head)[0];
    let start = at - word.length;
    const c = a.commands.filter((x) => x.nameNode && x.start <= at && at <= Math.max(x.end, x.start) + (/\s$/.test(head) ? /\s*$/.exec(head)[0].length : 0) && !/[|;{}(]\s*$/.test(head)).pop() || null;
    // 項目の名前（$_.Le）
    const m = /(\$[\w:]+|[)\]])\.(\w*)$/.exec(head);
    if (m && !inside) {
      const low = m[2].toLowerCase();
      let kind = '';
      for (const [x, k] of a.kinds) if (x.type === 'member' && x.target.end === at - m[2].length - 1) kind = k;
      if (!kind && m[1] === '$_') { const p = a.commands.filter((x) => x.start <= at && at <= x.end && x.getKind).pop(); kind = p ? p.getKind : ''; }
      const items = propItems(kind, low);
      // 種類が分からないときは、何にでも使える ToString() だけを出す。打ち始めたら、文字列のメソッドも、文字列のときのものとして出す
      const text = kind.split('+').includes('string');
      if (!kind || text) items.push(...[...Net.METHODS.keys()].filter((n) => n.startsWith(low) && (text ? /^(?:to(?!string)|trim|split|replace|sub|starts|ends|contains$|index|pad)/ : low ? /^(?:to|trim|split|replace|sub|add|starts|ends|contains|index|pad)/ : /^tostring$/).test(n)).map((n) => ({ show: `${METHOD[n] || n}()`, text: `${METHOD[n] || n}(`, desc: text || /^(?:tostring|add|contains|index)/.test(n) ? '' : '文字列のときに使える', tail: '' })));
      if (/(?:^|\+)hash/.test(kind)) items.push(...['Add', 'Remove', 'Clear', 'Clone', 'ContainsKey'].filter((n) => n.toLowerCase().startsWith(low)).map((n) => ({ show: `${n}()`, text: `${n}(`, desc: '', tail: '' })));
      return { ...result(at - m[2].length, m[2], items), ...(!kind && !low ? { note: '中身の種類が分からないので、項目の名前は出せません。打ち始めると、よく使うメソッドを出します' } : {}) };
    }
    if (!inside && (!c || (c.nameNode && at <= c.nameNode.end))) return commands(start, word);
    if (!c) return result(at, '', []);
    if (c.kind !== 'cmdlet') return result(at, '', [], c.kind === 'native' ? `${c.word} の引数の候補は出せません` : '');
    const { spec, bind } = c;
    // -Encoding:UTF8 の形
    const colon = !inside && /^-\w+:/.exec(word);
    if (colon) { word = word.slice(colon[0].length); start = at - word.length; }
    if (/^-/.test(word) && !colon && !inside) {
      const low = word.slice(1).toLowerCase();
      const used = new Set(bind.bound.filter((b) => b.param && !(b.node && b.node.start === start) && !(b.value && b.value.start === start)).map((b) => b.param));
      const items = spec.params.filter((p) => p.name.toLowerCase().startsWith(low) && !used.has(p))
        .map((p) => ({ show: `-${p.name}`, text: `-${p.name}`, desc: short(Dict.paramText(c.name, p.name)), usage: () => (root.CommandUsages.ofParam(c, p)[0] || { cmd: '' }).cmd, tail: ' ', rank: p.common ? 1 : 0 })).sort((x, y) => x.rank - y.rank || x.show.localeCompare(y.show));
      return result(start, word, items);
    }
    // 値の候補
    const b = bind.bound.find((x) => x.param && ((x.value && x.value.start <= at && at <= x.value.end) || (!x.value && x.node && (colon ? x.node.start === start - colon[0].length : !x.param.sw && x.node.end < at))));
    const p = b && b.param;
    const low = word.toLowerCase();
    const T = (p && (Dict.CHOICES[p.kind] || Dict.CHOICES[p.name])) || {};
    const values = p ? (p.values.length ? p.values : p.kind === 'B' || p.sw ? ['$true', '$false'] : Object.keys(T)) : [];
    if (values.length) {
      return result(start, word, values.filter((x) => x.toLowerCase().startsWith(low)).map((x) => ({ show: x, text: x, desc: T[x] || '', tail: inside ? (closed ? '' : `${quote} `) : ' ' })));
    }
    if (p && /Property$|^GroupBy$/.test(p.name) && c.getKind && !(inside && (str.here || (str.parts || []).some((x) => x.type !== 'text')))) return result(start, word, propItems(c.getKind, low).map((x) => (inside ? { ...x, text: x.show, tail: closed ? '' : quote } : x)));
    if (inside) return result(at, '', [], '文字列の中には、候補を出しません');
    if (p && p.name === 'Name' && /^(?:Get-Help|Get-Command)$/.test(c.name)) return commands(start, word);
    if (!word && !p) {
      const used = new Set(bind.bound.map((x) => x.param));
      return result(at, '', spec.params.filter((x) => !x.common && !used.has(x) && Dict.paramText(c.name, x.name)).map((x) => ({ show: `-${x.name}`, text: `-${x.name}`, desc: short(Dict.paramText(c.name, x.name)), usage: () => (root.CommandUsages.ofParam(c, x)[0] || { cmd: '' }).cmd, tail: ' ' })));
    }
    return result(at, '', [], p ? `-${p.name} の値を書く所です。候補はありません` : '');
  }
  // 項目の名前の候補。空白などの入った名前は、引用符で囲む
  const propItems = (kind, low) => [...Net.propsOf(kind)].filter(([n]) => n.startsWith(low)).map(([n, t]) => { const name = proper(n, kind); return { show: name, text: /^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) ? name : `'${name.replace(/'/g, "''")}'`, desc: t || 'この入力で付けた項目の名前', tail: '' }; });
  const short = (t) => (t || '').replace(/ ?\{v\} ?/g, '…');
  // 大文字と小文字を、もとの書き方に戻す
  const CASE = 'Name FullName BaseName Extension Length LastWriteTime CreationTime LastAccessTime Directory DirectoryName PSIsContainer Attributes Mode IsReadOnly Exists Parent LinkType Target VersionInfo ProcessName Id CPU WS WorkingSet WorkingSet64 PM VM Handles StartTime Path Company MainWindowTitle Responding UserName HasExited ExitCode Threads SessionId DisplayName Status StartType DependentServices ServicesDependedOn LocalAddress LocalPort RemoteAddress RemotePort State OwningProcess TimeCreated TimeGenerated EventID Level LevelDisplayName EntryType ProviderName Source Message LogName MachineName Filename LineNumber Line Matches Pattern Count Group Sum Average Maximum Minimum Lines Words Characters CommandType ModuleName Version Definition Parameters StatusCode Content Headers Links RawContent Year Month Day Hour Minute Second DayOfWeek DayOfYear Date TimeOfDay Ticks DriveLetter FileSystemLabel FileSystem Size SizeRemaining HealthStatus Used Free MacAddress LinkSpeed InterfaceDescription ifIndex Enabled LastLogon SID Description Exception InvocationInfo CategoryInfo ScriptStackTrace TargetObject ErrorDetails Key Value Keys Values'.split(' ');
  const proper = (n, kind = '') => Net.nameIn(kind, n) || CASE.find((x) => x.toLowerCase() === n) || n;
  const METHOD = Object.fromEntries('ToString ToUpper ToLower Trim TrimStart TrimEnd Split Replace Substring StartsWith EndsWith Contains ContainsKey IndexOf PadLeft PadRight AddDays AddHours AddMinutes AddMonths AddYears AddSeconds AddRange Add'.split(' ').map((x) => [x.toLowerCase(), x]));

  root.CommandComplete = { complete, strings, proper };
}(typeof window === 'undefined' ? globalThis : window));
