/*
 * 構文木をたどって、コマンドの一覧を作り、別名、引数、パイプで渡ってくるものの種類を調べる。
 * 日本語の説明（explain.js）、変更が起きるかの判定（effect.js）、注意（danger.js）、組み立て（builder.js）のどれも、ここの結果を使う
 */
(function (root) {
  'use strict';
  const { parse, partsOf } = root.PsParse;
  const Bind = root.CmdletBind;
  const Dict = root.CmdletDict;
  const Net = root.NetText;

  // パスやファイルとして書いてある名前（.\a.ps1、C:\x.exe、~/a）
  const isPath = (name) => /^(?:\.{1,2}[\\/]|~[\\/]|[A-Za-z]:|[\\/]|\\\\)/.test(name) || /[\\/]/.test(name);
  // 値が書いたまま決まる文字列。変数などが入っていれば null
  function literal(v) {
    if (!v) return null;
    if (v.type === 'string' && !(v.parts && v.parts.some((p) => p.type !== 'text'))) return v.value;
    if (v.type === 'number') return v.text;
    if (v.type === 'paren' || v.type === 'cast') { const x = only(v.type === 'cast' ? v.child : v.inner); return x ? literal(x) : null; }
    return null;
  }
  // コマンドのない、式だけの文から、その式を取り出す
  function only(p) {
    if (!p) return null;
    if (p.type === 'pipeline') return p.elems.length === 1 && p.elems[0].type === 'cmdexpr' && !p.elems[0].redirs.length ? p.elems[0].expr : null;
    if (Array.isArray(p)) return p.length === 1 ? only(p[0]) : null;
    if (p.type === 'body' || p.type === 'block') return p.named && p.named.length ? null : only(p.body);
    return p;
  }
  // ( ) を外す
  function bare(v) {
    let x = v;
    while (x && x.type === 'paren') { const y = only(x.inner); if (!y) return x; x = y; }
    return x;
  }

  const BUILT_IN = { mkdir: ['New-Item', ['ItemType', 'Directory']], help: ['Get-Help'], 'cd..': ['Set-Location', ['Path', '..']], 'cd\\': ['Set-Location', ['Path', '\\']] };

  // $a.b[0] の $a
  const rootVar = (x) => { let y = x; while (y && /^(?:cast|member|index|call)$/.test(y.type)) y = y.type === 'cast' ? y.child : y.target; return y && y.type === 'var' ? y : null; };
  // 値の中に、動かさずに入れてある { }（{ }、@({ })、@{ a = { } }）
  function blocksIn(v, out = []) {
    const y = v && bare(v);
    if (!y) return out;
    if (y.type === 'scriptblock') out.push(y);
    else if (y.type === 'cast') blocksIn(y.child, out);
    else if (y.type === 'array') for (const k of y.items) blocksIn(k, out);
    else if (y.type === 'arrayexpr') for (const k of y.body) blocksIn(only(k), out);
    else if (y.type === 'hash') for (const k of y.pairs) blocksIn(only(k.value), out);
    return out;
  }
  // 外側の変数が見えない所で { } を動かすコマンド
  const APART = /^(?:invoke-command|icm|start-job|sajb|start-threadjob|register-\w+|(?:.*[\\/])?(?:powershell|pwsh)(?:\.exe)?|inlinescript)$/i;

  /*
   * 変数に入れた値を調べる。
   *   find(v)    変数 v に入れた値 { node, sure }。sure は、v を使うときに、必ずその値が入っているか。
   *              あとで入れるもの、条件や関数の中で入れるものは、入っていないことがあるので、sure にしない
   *   hashOf(v)  @v の中身 { sure, pairs, maybe }。あとから足したり消したりしたものも数える。maybe は、入っているかもしれないもの
   *   clashes()  エラーになって、何も変わらない所 { at, name, ordered }。name は、もう入っている名前。ordered は、写せない [ordered] のもの
   *   sums       名前と値の組をつなぐ + → つなぐものの一覧
   *   stores     変数の名前 → 入れてある { }。stored は、その { } の一覧
   */
  function knownVars(ast) {
    const writes = new Map(); // 変数の名前 → 値を入れている所の一覧 { node, at, plus }
    const edits = []; // 名前と値の組を、あとから変えている所 { name, at, pairs, gone, fresh }。fresh は、同じ名前がもうあると、エラーになって何も変わらないもの
    const same = []; // $q = $p のように、同じ中身を指すもの [q, p, how]。$q = $p.Clone() は、写しなので how は 'copy'。$q = $a + $p は、$a が空なら $p と同じものになるので 'either'
    const passed = new Set(); // 関数やコマンドに、そのまま渡している変数
    const often = new Set(); // 何が入るか決まらない変数
    const touched = new Set(); // 中身の一部を変えるか、ほかに渡しているかもしれない変数
    const stores = new Map();
    const sums = new Map(); // 名前と値の組をつなぐ + と、つなぐものの一覧
    const stored = new Set();
    const parents = new Map();
    const wild = []; // どの変数を変えるか分からないもの
    const left = new Set(); // 値を入れる側に書いてある変数
    const plain = new Set(); // 中身を変えないと分かっている使い方
    const drop = (n) => { if (n) often.add(String(n).toLowerCase()); };
    const add = (name, x) => { const low = name.toLowerCase(); const w = { ...x, name: low }; const l = writes.get(low); if (l) l.push(w); else writes.set(low, [w]); };
    const nameOf = (v) => { const y = v && bare(v); return y && y.type === 'string' ? literal(y) : null; };
    // [ordered]@{ } の中の @{ }
    const inHash = (h) => { let y = h; while (y && y.type === 'cast' && /^(?:ordered|hashtable|(?:system\.)?collections\.hashtable)$/i.test(y.to.name || '')) y = bare(y.child); return y; };
    const pairsOf = (x) => { const h = inHash(x); return (h && h.type === 'hash' ? h.pairs.map((p) => ({ name: literal(p.key), value: p.value ? only(p.value) : null })) : null); };
    // $p.Clone() の $p
    const copied = (y) => (y && y.type === 'call' && !y.static && !y.args.length && y.target.type === 'var' && !y.target.scope && /^clone$/i.test(nameOf(y.name) || '') ? y.target : null);
    // @{ } + $p のように、名前と値の組をつなぐものか。左の端が @{ } と分かっているものだけ。右の端までの、つなぐものの一覧
    const tableVar = (y) => { const l = y.type === 'var' && !y.scope && writes.get(y.name.toLowerCase()); return Boolean(l && l.every((w) => w.table || w.plus)); };
    const isOne = (y) => Boolean(pairsOf(y) || (copied(y) && tableVar(copied(y))) || tableVar(y));
    const isPlus = (y) => y.type === 'binary' && y.op === '+';
    const headOf = (x) => { let y = x; while (isPlus(y)) y = bare(y.left); return y; };
    const isTable = (y) => isOne(headOf(y));
    const terms = (x) => {
      const out = [];
      const rest = [x];
      while (rest.length) { const y = rest.pop(); if (isPlus(y)) rest.push(bare(y.right), bare(y.left)); else out.push(y); }
      return out;
    };
    const summed = (y) => (y && isPlus(y) && isTable(y) && terms(y).every((t) => pairsOf(t) || copied(t) || (t.type === 'var' && !t.scope && !t.splat)) ? terms(y) : null);
    // ($a = $p).WhatIf = … や $a = $b = $p のように、入れたものを、さらに使うか
    const reused = (parent) => !(parent && /^(?:script|block|scriptblock|subexpr|arrayexpr|for|foreach|while|dowhile|if|function|try|switch)$/.test(parent.type));
    // Set-Variable 名前 値。範囲が決まらないときや、ほかの引数があるときは、決まらないものとする
    const a0 = (v) => (v && bare(v).type === 'number' ? bare(v).text : '');
    function setter(x) {
      const spec = Bind.specOf('Set-Variable');
      const b = Bind.bind(spec, x.args);
      const n = b.get('Name') && nameOf(b.get('Name').value);
      const v = b.get('Value') && b.get('Value').value;
      const scope = b.get('Scope') ? nameOf(b.get('Scope').value) || a0(b.get('Scope').value) : 'local';
      const known = b.bound.every((x) => x.param && /^(?:Name|Value|Force|Scope)$/.test(x.param.name)) && /^(?:local|0|script|global)$/i.test(scope);
      return n && v && !b.unknown.length && !b.splat && known ? { name: n, node: v, wide: /^(?:script|global)$/i.test(scope) } : null;
    }
    root.PsParse.walk(ast, (x, parent) => {
      parents.set(x, parent);
      if (x.type === 'assign') {
        let to = x.left;
        while (to && to.type === 'cast') to = to.child;
        const value = x.right && x.right.type === 'pipeline' ? only(x.right) : null;
        const holder = rootVar(to);
        const blocks = blocksIn(value);
        if (holder && blocks.length) { const low = holder.name.toLowerCase(); stores.set(low, [...(stores.get(low) || []), ...blocks]); for (const b of blocks) stored.add(b); }
        if (holder) left.add(holder);
        for (const l of to && to.type === 'array' ? to.items : [to]) {
          if (!l) continue;
          if (l.type !== 'var') {
            const r = rootVar(l);
            if (!r) continue;
            const key = l.target === r && nameOf(l.type === 'member' ? l.name : l.type === 'index' ? l.index : null);
            if (key) { plain.add(r); edits.push({ name: r.name.toLowerCase(), at: x, pairs: [{ name: key, value: x.op === '=' ? value : null }] }); } else touched.add(r.name.toLowerCase());
            continue;
          }
          if (l.scope.toLowerCase() === 'env') continue;
          if (l.scope.toLowerCase() === 'variable') { drop(l.name); continue; }
          left.add(l);
          if (reused(parent)) touched.add(l.name.toLowerCase());
          const more = x.op === '+=' && to === l && value && pairsOf(bare(value));
          // @{ $n = 1 } のように、名前が決まらないものがあれば、何が入ったかは分からない
          if (more && more.some((p) => p.name === null)) { touched.add(l.name.toLowerCase()); add(l.name, { node: null, at: x, plus: true }); continue; }
          if (more) { edits.push({ name: l.name.toLowerCase(), at: x, pairs: more, fresh: true }); add(l.name, { node: null, at: x, plus: true }); continue; }
          const from = to === l && value && x.op === '=' ? bare(value) : null;
          const twin = from && copied(from);
          // $r = @{ } + $p と、$r += $p
          const extra = x.op === '+=' && to === l && value && !l.scope && tableVar(l) ? bare(value) : null;
          const sum = from ? summed(from) : extra && extra.type === 'var' && !extra.scope && !extra.splat ? [l, extra] : null;
          if (sum) {
            if (from) sums.set(from, sum);
            const head = Boolean(pairsOf(sum[0]) || copied(sum[0]));
            for (const t of sum) {
              const y = copied(t) || (t.type === 'var' ? t : null);
              if (!y) continue;
              if (t !== l) plain.add(y);
              if (y.name.toLowerCase() !== l.name.toLowerCase()) same.push([l.name.toLowerCase(), y.name.toLowerCase(), head || copied(t) ? 'copy' : 'either']);
            }
          }
          if (twin) same.push([l.name.toLowerCase(), twin.name.toLowerCase(), 'copy']);
          if (from && from.type === 'var') { same.push([l.name.toLowerCase(), from.name.toLowerCase()]); if (!reused(parent)) plain.add(from); }
          add(l.name, { node: x.op === '=' && to === l ? value : null, sum, table: Boolean(sum || (from && isTable(from))), at: x, wide: /^(?:script|global)$/i.test(l.scope) });
        }
      } else if (x.type === 'parameter' && x.name) drop(x.name.name);
      else if (x.type === 'foreach' && x.name) drop(x.name.name);
      else if (x.type === 'unary' && /^(?:\+\+|--)$/.test(x.op) && x.child && x.child.type === 'var') drop(x.child.name);
      else if (x.type === 'cast' && /^ref$/i.test(x.to.name || '') && x.child && x.child.type === 'var') drop(x.child.name);
      else if (x.type === 'call' && !x.static && x.target.type === 'var' && /^(?:add|remove|clear|contains\w*|clone)$/i.test(nameOf(x.name) || '')) {
        // $p.Add('Recurse', $true) と $p.Remove('WhatIf')
        const how = nameOf(x.name).toLowerCase();
        const key = nameOf(x.args[0]);
        const low = x.target.name.toLowerCase();
        if (/^cont|^clone/.test(how) || how === 'clear' || key) plain.add(x.target);
        if (how === 'add' && key) edits.push({ name: low, at: x, pairs: [{ name: key, value: x.args[1] || null }], fresh: true });
        else if (how === 'remove' && key) edits.push({ name: low, at: x, pairs: [], gone: key.toLowerCase() });
        else if (how === 'clear') edits.push({ name: low, at: x, pairs: [], gone: '*' });
      } else if (x.type === 'member' && !x.static && /^(?:psvariable|invokecommand)$/i.test(nameOf(x.name) || '')) {
        // $ExecutionContext.SessionState.PSVariable.Set('a', 1) と、InvokeCommand.InvokeScript(…)
        const how = parent && parent.type === 'call' && parent.target === x ? String(nameOf(parent.name) || '').toLowerCase() : '';
        const n = how && parent.args.length ? nameOf(parent.args[0]) : null;
        if (/^psvariable$/i.test(nameOf(x.name)) ? !/^getvalue$/.test(how) : !/^(?:expandstring|getcommand|getcommands|getcmdlet|getcmdlets|newscriptblock)$/.test(how)) { if (n && /^(?:set|remove|get)$/.test(how)) drop(n); else wild.push(x); }
      } else if (x.type === 'command') {
        const name = String(literal(x.name) || '').toLowerCase();
        if ((x.inv === '.' && !(x.name && x.name.type === 'scriptblock')) || /^(?:invoke-expression|iex)$/.test(name)) wild.push(x);
        const set = /^(?:(?:set|new|clear|remove)-variable|sv|nv|clv|rv)$/.test(name);
        // Get-Variable で取り出したものは、.Value に入れると、もとの変数が変わる。値を読むだけのときと、画面に出すだけのときは除く
        if (/^(?:get-variable|gv)$/.test(name)) {
          let up = parent;
          let from = x;
          while (up && /^(?:pipeline|cmdexpr|paren)$/.test(up.type) && !(up.type === 'pipeline' && up.elems.length > 1)) { from = up; up = parents.get(up); }
          const reads = up && up.type === 'member' && up.target === from && /^value$/i.test(nameOf(up.name) || '') && !(parents.get(up) && parents.get(up).type === 'assign' && parents.get(up).left === up);
          const shows = up && (/^(?:script|block|scriptblock)$/.test(up.type) || (up.type === 'pipeline' && up.elems.slice(up.elems.indexOf(from) + 1).every((y) => /^(?:format-\w+|f[tl]|out-\w+|select-object|select|sort-object|sort|where-object|where|\?)$/i.test(String(literal(y.name) || '')))));
          if (!reads && !shows && !x.args.some((y) => y.type === 'param' && /^val/i.test(y.name))) {
            const names = x.args.filter((y) => y.type !== 'param').flatMap((y) => (y.type === 'array' ? y.items : [y])).map(nameOf);
            if (names.length && names.every((n) => n && !/[*?[]/.test(n))) names.forEach(drop); else wild.push(x);
          }
        }
        // variable: に移ったあとは、名前だけで変数を変えられる
        if (/^(?:set-location|push-location|cd|sl|chdir|pushd)$/.test(name) && x.args.some((y) => /^variable:/i.test(nameOf(y) || ''))) wild.push(x);
        const made = /^(?:(?:set|new)-variable|sv|nv)$/.test(name) && !(parent && parent.type === 'pipeline' && parent.elems[0] !== x) ? setter(x) : null;
        if (made) { add(made.name, { node: made.node, at: x, wide: made.wide }); return; }
        x.args.forEach((y, k) => {
          const v = y.type === 'param' ? y.value || x.args[k + 1] : y;
          if (v && v.type === 'var' && !v.splat) passed.add(v.name.toLowerCase());
          // -OutVariable a と、Set-Variable a。どの変数か分からなければ、すべてを疑う
          if (y.type === 'param' && /^(?:\w+variable|ov|ev|wv|iv|pv)$/i.test(y.name)) drop(String(nameOf(v) || '').replace(/^\+/, ''));
          else if (set && y.type !== 'param') { if (nameOf(y) === null) wild.push(x); else drop(nameOf(y)); }
          const path = nameOf(v);
          if (path && /^variable:/i.test(path)) drop(path.replace(/^variable:[\\/]?/i, ''));
        });
      }
    });
    root.PsParse.walk(ast, (x, parent) => {
      if (x.type !== 'var' || x.splat || left.has(x) || plain.has(x)) return;
      // $p.Count や $p.Keys は、読むだけ
      if (parent && parent.type === 'member' && parent.target === x) return;
      touched.add(x.name.toLowerCase());
    });

    const inside = (x, y) => x.start <= y.start && y.end <= x.end;
    // . { } の中は、外側と同じ範囲で動く
    const dotted = (x) => { const p = x && x.type === 'scriptblock' && parents.get(x); return Boolean(p && p.type === 'command' && p.inv === '.' && p.name === x); };
    // & { } の中は、すぐに動くが、入れた変数は外からは見えない
    const called = (x) => { const p = x && x.type === 'scriptblock' && parents.get(x); return Boolean(p && p.type === 'command' && p.inv === '&' && p.name === x); };
    // 何度も調べるので、上にあるもののうち関係するものだけを、所ごとに覚えておく
    const upper = (pick) => {
      const done = new Map();
      return (y) => {
        if (!done.has(y)) { const l = []; for (let x = parents.get(y); x; x = parents.get(x)) if (pick(x)) l.push(x); done.set(y, l); }
        return done.get(y);
      };
    };
    const NEUTRAL = /^(?:pipeline|cmdexpr|command|paren|assign|subexpr|arrayexpr|cast)$/;
    const PARTLY = (x) => parents.get(x) && x.end !== undefined && !NEUTRAL.test(x.type) && !dotted(x) && !dotted(parents.get(x));
    const rooms = upper((x) => x.type === 'function' || called(x));
    const doors = upper((x) => /^(?:function|scriptblock)$/.test(x.type) && !dotted(x));
    const gates = upper(PARTLY);
    const openGates = upper((x) => PARTLY(x) && !called(x) && !called(parents.get(x)));
    const loops = upper((x) => (/^(?:function|scriptblock)$/.test(x.type) && !dotted(x)) || /^(?:foreach|for|while|dowhile)$/.test(x.type));
    // Start-Job などの { }。外の変数は見えない
    const jobs = upper((x) => {
      if (x.type !== 'scriptblock') return false;
      let c = parents.get(x);
      while (c && c.type !== 'command') c = c.type === 'param' ? parents.get(c) : null;
      return Boolean(c && (APART.test(String(literal(c.name) || '')) || c.args.some((y) => y.type === 'param' && /^pa/i.test(y.name))));
    });
    // 使う所を含まない関数や & { } の中で入れた値は、外からは見えない
    const local = (at, use) => rooms(at).some((x) => !inside(x, use));
    // 使う所を含まない関数や { } の中か。いつ動くかは、書いてある順番では決まらない
    const apart = (at, use) => doors(at).some((x) => !inside(x, use));
    // 値を入れたあとに、必ず通る所か。through なら、& { } の中も、必ず通る所とみなす（変数ではなく、変数の中身を変えるとき）
    function sure(at, use, through = false) {
      if (use.start < at.end || !parents.has(use)) return false;
      if ((through ? openGates : gates)(at).some((x) => !inside(x, use)) || jobs(use).some((x) => !inside(x, at))) return false;
      return !wild.some((x) => (x.start >= at.end || apart(x, use)) && x.start < use.start && !inside(x, use));
    }
    // 使う所より後ろに書いてあっても、使う前に通ることがあるか。繰り返しや、あとで呼び出す { } と関数の中で使うとき
    function again(at, use, first) {
      if (!loops(use).length) return false;
      for (let x = parents.get(use); x; x = parents.get(x)) {
        if (inside(x, first)) return false;
        if (/^(?:function|scriptblock)$/.test(x.type) && !dotted(x)) return true;
        if (/^(?:foreach|for|while|dowhile)$/.test(x.type) && inside(x, at)) return true;
      }
      return false;
    }
    // use の所で変数に入っている値。いちばん後ろの、必ず通る所のもの
    function last(low, use) {
      const list = (writes.get(low) || []).filter((w) => !w.plus && (w.wide || !local(w.at, use)));
      const base = list.filter((w) => sure(w.at, use)).pop();
      if (!base) return list.length === 1 && list[0].node ? { node: list[0].node, at: list[0].at, sure: false } : null;
      const clear = list.every((w) => w === base || (w.wide && apart(w.at, use) ? false : w.at.end <= base.at.start || (w.at.start >= use.end && !again(w.at, use, base.at))));
      return clear && base.node ? { ...base, sure: true } : null;
    }
    function find(v) {
      const low = v.name.toLowerCase();
      if (v.scope || often.has(low)) return null;
      const w = last(low, v);
      if (!w || (writes.get(low) || []).some((x) => x.plus)) return null;
      return { node: w.node, sure: w.sure && !(inHash(bare(w.node)).type === 'hash' && (touched.has(low) || editsOf.has(low))) };
    }
    const editsOf = new Map(); // 変数の名前 → edits のうち、その変数のもの
    for (const e of edits) { const l = editsOf.get(e.name); if (l) l.push(e); else editsOf.set(e.name, [e]); }
    const key = (p) => p.name.toLowerCase();
    // 変数に入れたあとに、必ず通る所で変えているか
    const followed = new Map();
    const follows = (e) => { if (!followed.has(e)) followed.set(e, sure(writes.get(e.name)[0].at, e.at, true)); return followed.get(e); };
    // $q = $p でつながった変数は、同じ中身を指すことがある。その組ごとに、使う所によらないことを、まとめておく
    function grouping(same) {
      const roots = new Map();
      const rootOf = (n) => { let r = n; while (roots.has(r)) r = roots.get(r); while (roots.has(n)) { const up = roots.get(n); roots.set(n, r); n = up; } return r; };
      for (const [x, y] of same) { const [i, j] = [rootOf(x), rootOf(y)]; if (i !== j) roots.set(i, j); }
      const members = new Map();
      const links = new Map();
      for (const l of same) {
        const r = rootOf(l[0]);
        if (!members.has(r)) { members.set(r, new Set()); links.set(r, []); }
        members.get(r).add(l[0]).add(l[1]);
        links.get(r).push(l);
      }
      const groups = new Map();
      return (low) => { const root = rootOf(low); if (!groups.has(root)) groups.set(root, group(low, members.get(root), links.get(root))); return groups.get(root); };
    }
    const groupOf = grouping(same.filter(([, , how]) => how !== 'copy'));
    // 写しも、同じ組に入れたもの。写しの中身を調べるときに使う
    const familyOf = same.some(([, , how]) => how === 'copy') ? grouping(same) : groupOf;
    function group(low, linked, links) {
      const names = linked || new Set([low]);
      const all = [...names];
      const own = all.flatMap((n) => writes.get(n) || []).sort((x, y) => x.at.start - y.at.start);
      const list = names.size > 1 ? edits.filter((e) => names.has(e.name)) : editsOf.get(low) || [];
      const handed = all.some((n) => passed.has(n));
      const g = {
        names,
        list,
        // 関数に渡していれば、関数の中で変えることもある
        lent: handed ? edits.filter((e) => names.has(e.name) || rooms(e.at).length) : null,
        single: names.size > 1 && all.every((n) => !often.has(n) && (writes.get(n) || []).length === 1 && !writes.get(n)[0].wide) && links.every(([x, y, how]) => !how && sure(writes.get(y)[0].at, writes.get(x)[0].at)), // どの名前にも 1 度しか入れていなくて、$q = $p は、$p に入れたあとにある
        writes: own,
        loose: all.filter((n) => touched.has(n) || often.has(n)),
        flatWrites: own.every((w) => !gates(w.at).length),
        flat: list.every((e) => !doors(e.at).length && !openGates(e.at).length) && !(handed && edits.some((e) => !names.has(e.name) && rooms(e.at).length)),
        tracks: new Map(),
        clashes: new Map(),
        // 上から順に、必ず通る所だけで変えているか
        steady: own.every((w) => !gates(w.at).length && !w.wide) && !all.some((n) => often.has(n) || touched.has(n)),
      };
      return g;
    }
    // l は始まる順。v より前に始まるものの数と、そのうちいちばん後ろの終わり
    const ends = new Map();
    function before(l, v) {
      if (!ends.has(l)) { let m = -1; ends.set(l, l.map((x) => (m = Math.max(m, x.at.end)))); }
      let [i, j] = [0, l.length];
      while (i < j) { const k = (i + j) >> 1; if (l[k].at.start < v.end) i = k + 1; else j = k; }
      return { count: i, end: i ? ends.get(l)[i - 1] : -1 };
    }
    // 中身を 1 つ変える。real は、必ずそうなるもの
    function change({ now, maybe }, e, real) {
      const doubt = (p) => { const l = maybe.get(key(p)); if (l) l.push(p); else maybe.set(key(p), [p]); };
      const hit = e.gone === '*' ? [...now.keys()] : [...(e.gone ? [e.gone] : []), ...e.pairs.map(key)];
      const taken = e.fresh && e.pairs.some((p) => now.has(key(p)));
      if (real && taken) return;
      if (real && !(e.fresh && e.pairs.some((p) => maybe.has(key(p))))) {
        if (e.gone === '*') maybe.clear();
        for (const n of hit) { now.delete(n); maybe.delete(n); }
        for (const p of e.pairs) if (p.value) now.set(key(p), p); else doubt(p);
        return;
      }
      // 変わるかもしれないものは、もとの値も、変えたあとの値も、入っているかもしれないものにする
      for (const n of hit) if (now.has(n)) { doubt(now.get(n)); now.delete(n); }
      e.pairs.forEach(doubt);
    }
    // 変数がどの @{ } を指しているかを、上から順にたどる。使う所は上から順に調べるので、前の続きから進める
    const copy = (box) => ({ ...box, now: new Map(box.now), maybe: new Map([...box.maybe].map(([k, l]) => [k, [...l]])) });
    // エラーになって、何も変わらない所
    const clash = (g, e, p) => { if (!g.walk.lost) g.clashes.set(e.at, { at: e.at, name: p && p.name, ordered: !p }); };
    // x が、今指しているもの。@{ } と写しは、新しいもの。[ordered] のものは、写せずにエラーになる
    function boxOf(vars, x) {
      const twin = copied(x);
      if (twin) { const from = vars.get(twin.name.toLowerCase()); return from && !from.ordered ? copy(from) : null; }
      if (x.type === 'var') return x.scope ? null : vars.get(x.name.toLowerCase()) || null;
      const pairs = pairsOf(x);
      return pairs && pairs.every((p) => p.name !== null && p.value) ? { now: new Map(pairs.map((p) => [key(p), p])), maybe: new Map(), ordered: x.type === 'cast' && /^ordered$/i.test(x.to.name || '') } : null;
    }
    function clashes() {
      const out = new Map();
      if (wild.length) return [];
      for (const low of writes.keys()) {
        const f = familyOf(low);
        if (often.has(low) || out.has(f)) continue;
        if (f.flat && f.steady) trace(f, { start: Infinity, end: Infinity, name: low });
        out.set(f, [...f.clashes.values()]);
      }
      return [...out.values()].flat();
    }
    function trace(g, v) {
      if (!g.events) g.events = [...g.writes.filter((w) => !w.plus), ...g.list].sort((x, y) => x.at.start - y.at.start);
      const { count, end } = before(g.events, v);
      if (end > v.start) return undefined;
      if (!g.walk || g.walk.count > count) g.walk = { vars: new Map(), count: 0 };
      const { vars } = g.walk;
      for (; g.walk.count < count; g.walk.count++) {
        const e = g.events[g.walk.count];
        if (e.pairs) {
          let box = vars.get(e.name);
          if (!box) continue;
          // 同じ名前がもうあると、エラーになって、何も変わらない。あるかどうか決まらないときは、ここから先はたどれない
          const again = e.fresh && e.pairs.find((p) => box.now.has(key(p)));
          if (again) { clash(g, e, again); continue; }
          if (e.fresh && e.pairs.some((p) => box.maybe.has(key(p)))) g.walk.lost = true;
          // $p += @{ } は、新しいものを作って入れ直す。$q = $p の $q は、もとのまま
          if (e.at.type === 'assign' && e.fresh) { box = copy(box); vars.set(e.name, box); }
          change(box, e, true);
          continue;
        }
        const h = e.node && bare(e.node);
        if (e.sum) {
          const boxes = e.sum.map((t) => boxOf(vars, t));
          // 名前と値の組と決まらないものがあると、$r が、つないだものの 1 つと同じものになることもある
          if (boxes.some((b) => !b)) { if (!pairsOf(e.sum[0]) && !copied(e.sum[0])) g.walk.lost = true; vars.set(e.name, null); continue; }
          const out = copy(boxes[0]);
          let fails = null;
          for (const b of boxes.slice(1)) {
            fails = fails || [...b.now.values()].find((p) => out.now.has(key(p)));
            if ([...b.now.keys(), ...b.maybe.keys()].some((k) => out.maybe.has(k)) || [...b.maybe.keys()].some((k) => out.now.has(k))) g.walk.lost = true;
            for (const [k, p] of b.now) out.now.set(k, p);
            for (const [k, l] of b.maybe) out.maybe.set(k, [...l]);
          }
          // 同じ名前があると、エラーになって、何も入らない
          if (fails) clash(g, e, fails); else vars.set(e.name, out);
          continue;
        }
        const twin = h && copied(h) && vars.get(copied(h).name.toLowerCase());
        if (twin && twin.ordered) { clash(g, e, null); continue; }
        const box = h && boxOf(vars, h);
        vars.set(e.name, box || null);
      }
      return g.walk.lost ? undefined : vars.get(v.name.toLowerCase());
    }
    function hashOf(v) {
      const low = v.name.toLowerCase();
      if (v.scope || often.has(low)) return null;
      let g = groupOf(low);
      // 書いてある順番のとおりに動く所か
      const plain = !loops(v).length && !jobs(v).length && !wild.length && parents.has(v);
      for (const f of plain ? new Set([familyOf(low), g]) : []) {
        const box = f.flat && f.steady && trace(f, v);
        if (box) return { sure: true, pairs: [...box.now.values()], maybe: [...box.maybe.values()].flat() };
      }
      let w = last(low, v);
      // $q = $p の $q は、$p の中身を見る
      for (let k = 0; w && k < 5 && (bare(w.node).type === 'var' || copied(bare(w.node))); k++) { const twin = copied(bare(w.node)); if (twin) g = familyOf(low); const y = twin || bare(w.node); const next = !y.scope && !often.has(y.name.toLowerCase()) ? last(y.name.toLowerCase(), y) : null; w = next && { ...next, sure: next.sure && w.sure && !twin, from: y.name.toLowerCase() }; }
      if (!w) return null;
      const h = bare(w.node);
      const pairs = pairsOf(h);
      if (!pairs) {
        // @('C:\', 'x') は、順番に渡す値になる
        const items = h.type === 'array' ? h.items : h.type === 'arrayexpr' ? h.body.flatMap((s) => { const y = only(s); return y && y.type === 'array' ? y.items : [y]; }) : h.type === 'string' ? [h] : null;
        return items && items.every(Boolean) && !w.from ? { sure: w.sure && !touched.has(low), pairs: [], maybe: [], items } : null;
      }
      if (pairs.some((p) => p.name === null || !p.value)) return null;
      const { names } = g;
      const own = (e) => e.name === low && !w.from;
      // $q = $p のあとは、どれも同じ中身を指すか。v より後ろで入れるものは、まだ関係がない
      let one = g.single;
      if (one && plain && g.flatWrites) one = before(g.writes, v).end <= v.start;
      else if (one) one = g.writes.every((x) => sure(x.at, v) || (x.at.start >= v.end && !loops(v).length));
      const fresh = () => ({ now: new Map(pairs.map((p) => [key(p), p])), maybe: new Map(), count: 0 }); // now は必ず入っているもの、maybe は入っているかもしれないもの（名前 → 値の一覧）
      let state;
      const past = plain && g.flat ? before(g.list, v) : null;
      if (past && past.end <= v.start) {
        // 上から順に動くだけなら、前に使った所の続きから調べる
        const id = `${w.at.start} ${w.from ? '' : low} ${one}`;
        state = g.tracks.get(id);
        if (!state || state.count > past.count) { state = fresh(); g.tracks.set(id, state); }
        for (; state.count < past.count; state.count++) {
          const e = g.list[state.count];
          if (!own(e) || e.at.end > w.at.start) change(state, e, own(e) || (one && follows(e)));
        }
      } else {
        state = fresh();
        const remade = new Map();
        const hidden = (n) => { if (!remade.has(n)) remade.set(n, (writes.get(n) || []).some((x) => local(x.at, v))); return remade.get(n); };
        for (const e of g.lent ? g.lent.filter((x) => names.has(x.name) || local(x.at, v)) : g.list) {
          const passes = sure(e.at, v, true);
          // & { } の中で同じ名前の変数を作り直していれば、別のもの
          const away = !names.has(e.name) || (apart(e.at, v) && (!passes || hidden(e.name)));
          if (own(e) && !away && e.at.end <= w.at.start) continue;
          if (!away && e.at.start >= v.end && !again(e.at, v, w.at)) continue;
          change(state, e, passes && !away && (own(e) || (one && follows(e))));
        }
      }
      const loose = !w.sure || touched.has(low) || g.loose.some((n) => n !== low);
      return { sure: !loose, pairs: [...state.now.values()], maybe: [...state.maybe.values()].flat() };
    }
    // 同じ所を何度も調べるので、結果を覚えておく
    const once = (f) => { const done = new Map(); return (v) => { if (!done.has(v)) done.set(v, f(v)); return done.get(v); }; };
    return { find: once(find), hashOf: once(hashOf), clashes, sums, stores, stored, left };
  }

  // 日時の入っている項目
  const DATED = /^(?:last\w*time|creationtime|starttime|date|timecreated|timegenerated|lastlogon|lastlogondate|passwordlastset|whencreated|whenchanged)$/i;
  // { } の中を、別のスコープにせずに動かすコマンド
  const SAME_SCOPE = /^(?:foreach-object|where-object|measure-command)$/;
  function analyze(src) {
    const tree = parse(src);
    const commands = [];
    const byNode = new Map(); // 構文木の command → commands の 1 つ
    const kinds = new Map(); // 式 → 中身の種類（NetText.PROPS の名前）
    const funcs = new Map(); // この入力で作った関数の名前（小文字） → 構文木
    const aliases = new Map(); // この入力で付けた別名
    const vars = new Map(); // 変数の名前（小文字） → 最後に入れたものの種類
    const assigned = new Set();
    const gone = new Set(); // この入力で消した別名
    const known = knownVars(tree.ast);

    (function find(x) {
      if (x.type === 'function' && x.kind !== 'class') funcs.set(String(x.name).toLowerCase().replace(/^(?:global|script|local|private):/, ''), x);
      for (const k of partsOf(x)) find(k);
    }(tree.ast));

    // 書いたまま決まる文字列。決まった値を入れた変数と、+ などでつないだものも読む。分からなければ null。
    // loose は、変数に、まだ値が入っていないかもしれないときも読む
    function constant(v, loose, depth = 0) {
      const y = v && bare(v);
      if (!y || depth > 20) return null;
      const go = (x) => constant(x, loose, depth + 1);
      const t = literal(y);
      if (t !== null) return t;
      switch (y.type) {
        case 'var': { const k = known.find(y); return k && (k.sure || loose) ? go(k.node) : null; }
        case 'string': {
          const parts = (y.parts || []).map((p) => (p.type === 'text' ? p.value : go(p.type === 'subexpr' ? only(p.body) : p)));
          return parts.includes(null) ? null : parts.join('');
        }
        case 'cast': return /^string$/i.test(y.to.name || '') ? go(y.child) : null;
        case 'unary': { const l = /join$/i.test(y.op) ? items(y.child, go) : [null]; return l.includes(null) ? null : l.join(''); }
        case 'call': {
          const how = y.name.type === 'string' ? y.name.value.toLowerCase() : '';
          const l = (y.args || []).flatMap((x) => items(x, go));
          if (l.includes(null)) return null;
          if (y.static) return !/^(?:system\.)?string$/i.test(y.target.name || '') ? null : how === 'concat' ? l.join('') : how === 'join' && l.length ? l.slice(1).join(l[0]) : how === 'format' && l.length ? format(l[0], l.slice(1)) : null;
          const t = how === 'replace' && l.length === 2 && l[0] ? go(y.target) : null;
          return t === null ? null : t.split(l[0]).join(l[1]);
        }
        case 'binary': {
          const op = y.op.toLowerCase().replace(/^-/, '');
          if (op === '+') { const l = go(y.left); const r = go(y.right); return l === null || r === null || bare(y.left).type === 'number' ? null : l + r; }
          if (op === 'join') { const l = items(y.left, go); const r = go(y.right); return l.includes(null) || r === null ? null : l.join(r); }
          if (op === 'f') { const l = go(y.left); const r = items(y.right, go); return l === null || r.includes(null) ? null : format(l, r); }
          if (/^[ic]?replace$/.test(op)) {
            const l = go(y.left);
            const [from, to = ''] = items(y.right, go);
            // 正規表現の記号が入っていないときだけ読む
            if (l === null || from === null || to === null || !from || /[$]/.test(to) || /(?:^|[^\\])(?:\\\\)*[.^$*+?()[\]{}|]|\\[A-Za-z0-9]|\\$/.test(from)) return null;
            return l.replace(new RegExp(from.replace(/\\([^\\])/g, '$1').replace(/\\\\/g, '\\').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), op === 'creplace' ? 'g' : 'gi'), () => to);
          }
          return null;
        }
        default: return null;
      }
    }
    // 並べた値を、1 つずつにする
    function items(x, go) {
      const z = bare(x);
      const list = z.type === 'array' ? z.items : z.type === 'arrayexpr' ? z.body.flatMap((s) => { const y = only(s); return y && y.type === 'array' ? y.items : [y]; }) : [z];
      return list.map((y) => (y ? go(y) : null));
    }
    const format = (l, r) => (/\{(?!\d+\})|\}\}/.test(l) || (l.match(/\d+(?=\})/g) || []).some((n) => !(n in r)) ? null : l.replace(/\{(\d+)\}/g, (_, n) => r[n]));
    const text = (v) => constant(v, false);
    const guess = (v) => constant(v, true);
    // $true、$false、$null、数の、True か False か。決まらなければ undefined
    function truthOf(v, depth = 0) {
      const y = v && bare(v);
      if (!y || depth > 20) return undefined;
      if (y.type === 'var' && !y.scope && /^(?:true|false|null)$/i.test(y.name)) return /^true$/i.test(y.name);
      if (y.type === 'var') { const k = known.find(y); return k && k.sure ? truthOf(k.node, depth + 1) : undefined; }
      if (y.type === 'number') return Number(y.text) !== 0;
      if (y.type === 'cast' && /^(?:bool|switch|boolean)$/i.test(y.to.name || '')) return truthOf(y.child, depth + 1);
      if (y.type === 'unary' && /^(?:!|-?not)$/i.test(y.op)) { const t = truthOf(y.child, depth + 1); return t === undefined ? t : !t; }
      return undefined;
    }
    // 値のない引数（スイッチ）と、True か False を書く引数の値。true、false、決まらなければ undefined。引数がなければ false
    const truth = (b) => {
      if (!b) return false;
      if (!b.value) return true;
      const t = truthOf(b.value);
      const y = bare(b.value);
      // スイッチに文字列を渡すと、エラーになる
      if (t !== undefined || !y || y.type !== 'string' || (b.param && b.param.sw)) return t;
      return /^(?:true|1)$/i.test(literal(y) || '') ? true : /^(?:false|0)$/i.test(literal(y) || '') ? false : undefined;
    };
    // 変数に入れた式。分からなければ null
    const valueOf = (v) => { const k = known.find(v); return k && k.node; };
    // コマンドの名前を調べる
    function resolve(node) {
      const n = node.name;
      // & $cmd のように、決まった文字列を入れた変数で動かすときは、その中身で調べる
      const word = n && n.type === 'string' && literal(n) !== null ? literal(n) : n && node.inv ? guess(n) : null;
      const out = { node, start: node.start, end: node.end, nameNode: n, word, kind: 'dynamic', name: '', alias: null, spec: null, info: null, native: null, bind: null, func: null, parent: null, pipe: null, at: 0, piped: false };
      // 変数に、まだ値が入っていないかもしれない
      if (word !== null && node.inv && text(n) === null) out.vague = true;
      if (node.inv === '.' && word !== null) out.dot = true;
      if (n && n.type === 'scriptblock') { out.kind = 'block'; return out; }
      if (word === null || word === '') return out;
      let name = word;
      const low = name.toLowerCase();
      if (funcs.has(low)) { out.kind = 'function'; out.func = funcs.get(low); out.name = out.func.name; return out; }
      if (aliases.has(low)) { out.alias = { to: aliases.get(low), own: true }; name = aliases.get(low); }
      // 別名の別名も、たどる
      for (let k = 0; k < 9 && out.alias && aliases.has(name.toLowerCase()); k++) name = aliases.get(name.toLowerCase());
      const std = gone.has(low) ? null : Bind.aliases.get(out.alias ? name.toLowerCase() : low);
      if (std) { if (!out.alias) out.alias = std; name = std.to; }
      if (out.alias && out.alias.own && funcs.has(name.toLowerCase())) { out.kind = 'function'; out.func = funcs.get(name.toLowerCase()); out.name = out.func.name; return out; }
      // PowerShell に組み込まれている関数
      const made = BUILT_IN[name.toLowerCase()];
      if (made) { if (!out.alias || name.toLowerCase() !== out.alias.to.toLowerCase()) out.builtIn = name; name = made[0]; }
      // Microsoft.PowerShell.Management\Get-Item の形
      const part = /^[\w.]+\\([\w-]+)$/.exec(name);
      if (part && Bind.specOf(part[1])) name = part[1];
      out.name = name;
      out.spec = Bind.specOf(name);
      if (!out.spec && /^[a-z]+$/i.test(name) && Bind.specOf(`Get-${name}`) && !Dict.nativeOf(name)) { out.short = true; name = `Get-${name}`; out.name = name; out.spec = Bind.specOf(name); }
      if (out.spec) {
        out.kind = 'cmdlet';
        out.name = out.spec.name;
        out.info = Dict.infoOf(out.name);
        out.bind = Bind.bind(out.spec, node.args, known.hashOf);
        out.help = out.bind.unknown.some((u) => u.node.name === '?');
        // curl や sc のように、5.1 だけの別名。引数がプログラムのものなら、プログラムとして読む
        if (std && std.only === '5' && Dict.nativeOf(`${low}.exe`) && (out.bind.unknown.length || (low === 'sc' && Dict.nativeForm(Dict.nativeOf('sc.exe'), src.slice(n.end, node.end).trim()).text !== Dict.nativeOf('sc.exe').sum))) {
          return { ...out, kind: 'native', native: Dict.nativeOf(`${low}.exe`), name: low, alias: null, alias5: out.name, exe: true, spec: null, info: null, bind: null };
        }
        if (made && made[1]) {
          const at = n.end;
          const [k, v] = made[1];
          out.bind.bound.push({ param: out.spec.params.find((p) => p.name === k), value: { type: 'string', kind: 'bare', value: v, start: at, end: at }, node: null, arg: n, hidden: true });
        }
        return out;
      }
      out.native = Dict.nativeOf(name);
      if (out.native) { out.kind = 'native'; return out; }
      out.kind = isPath(name) || /\.(?:ps1|exe|bat|cmd|com|msc|vbs|lnk|msi|cpl)$/i.test(name) ? 'file' : 'unknown';
      return out;
    }

    const textOf = (x) => (x ? src.slice(x.start, x.end) : '');

    // 式の中身の種類
    function kindOf(x, ctx) {
      if (!x) return '';
      switch (x.type) {
        case 'var': {
          const low = x.name.toLowerCase();
          if (low === '_' || low === 'psitem') return ctx.item || '';
          if (low === 'error') return 'error';
          if (/^(?:null|true|false)$/.test(low)) return 'none';
          return vars.get(low) || '';
        }
        case 'string': return 'string';
        case 'number': case 'type': return 'none';
        case 'hash': { const l = x.pairs.map((p) => literal(p.key)); return l.some((n) => n === null || /[#|+]/.test(n)) ? 'hash' : `hash#${l.join('|')}`; }
        case 'paren': return kindOf(x.inner, ctx);
        case 'array': return mixed(x.items, ctx);
        case 'subexpr': case 'arrayexpr': return mixed(x.body || [], ctx);
        case 'assign': return kindOf(x.right, ctx);
        case 'pipeline': return pipeKind(x, ctx);
        case 'cast': {
          const own = Net.kindOfType(x.to.name);
          const inner = own === undefined ? kindOf(x.child, ctx) : own;
          return /^(?:system\.management\.automation\.)?ps(?:custom)?object$/i.test(x.to.name || '') ? inner.replace(/^hash(?=#)/, '') : inner;
        }
        // $h['a'] や 'abc'[0] は、もとのものとは別のもの
        case 'index': { const k = kindOf(x.target, ctx); return /^(?:hash|string)/.test(k) ? '' : k; }
        case 'binary': {
          const op = x.op.toLowerCase().replace(/^-/, '').replace(/^[ci](?=replace|split|join)/, '');
          if (op === '+') {
            // 長くつないでも、呼び出しが深くならないように、左から順に見る
            const l = root.PsParse.chainOf(x, (y) => y.op === '+');
            const first = kindOf(l[0].left, ctx);
            return first === 'string' || l.length > 50 ? first : l.reduce((k, y) => Net.eitherKind(k, kindOf(y.right, ctx)), first);
          }
          return /^(?:join|replace|split|f)$/.test(op) ? 'string' : /^(?:[-*/%]|\.\.)$/.test(op) ? 'none' : '';
        }
        case 'unary': return /(?:join|split)$/i.test(x.op) ? 'string' : '';
        case 'member': {
          const p = x.name.type === 'string' ? String(x.name.value).toLowerCase() : '';
          if (x.static && x.target.type === 'type' && /datetime/i.test(x.target.name)) return 'date';
          if (DATED.test(p)) return 'date';
          if (p === 'directory' || p === 'parent') return 'file';
          if (p === 'group') return kindOf(x.target, ctx);
          return '';
        }
        case 'call': {
          const p = x.name.type === 'string' ? String(x.name.value) : '';
          if (/^Add(?:Days|Hours|Minutes|Seconds|Months|Years|Milliseconds)$/i.test(p)) return 'date';
          return '';
        }
        default: return '';
      }
    }
    // 並べたものの種類。1 つでも分からなければ、分からない
    const mixed = (l, ctx) => (l.length > 50 ? '' : l.reduce((k, y) => Net.eitherKind(kindOf(y, ctx), k), undefined) ?? 'none');
    // 項目の値の種類
    const propKind = (name, kind) => (DATED.test(name) ? 'date' : /^(?:directory|parent)$/i.test(name) ? 'file' : /(?:^|\+)file\b/.test(kind) && /^(?:name|fullname|basename|extension|directoryname)$/i.test(name) ? 'string' : '');
    // c が次に渡すものの種類。kind は、受け取るものの種類
    function nextKind(c, kind) {
      const low = c.name.toLowerCase();
      if (c.kind !== 'cmdlet') return '';
      if (low === 'get-childitem' && truth(c.bind.get('Name')) === true) return 'string';
      if (low === 'get-content') return c.bind.get('AsByteStream') || (c.bind.get('Encoding') && !/^(?!byte$)\w+$/i.test(literal(c.bind.get('Encoding').value) || '')) ? '' : 'string';
      if (Net.OUTPUT[low]) return Net.OUTPUT[low];
      if (low === 'select-object') {
        const one = c.bind.get('ExpandProperty');
        if (one) { const n = literal(one.value); return n === null ? '' : propKind(n, kind); }
        const list = c.bind.get('Property');
        const drop = c.bind.get('ExcludeProperty');
        // 計算して作る項目 @{ Name = …; Expression = … } の名前
        const nameOf = (y) => {
          const z = bare(y);
          if (z.type !== 'hash') return literal(z);
          const p = z.pairs.find((e) => /^(?:n|na|nam|name|l|la|lab|labe|label)$/i.test(literal(e.key) || ''));
          const v = p && only(p.value);
          return v ? literal(v) : null;
        };
        const l = (b) => { const y = b && b.value && bare(b.value); return !y ? [] : (y.type === 'array' ? y.items : [y]).map(nameOf); };
        if (!list && !drop) return kind;
        return Net.pickKind(kind, list ? l(list) : ['*'], l(drop));
      }
      return low !== 'foreach-object' && Net.SAME.has(low) ? kind : '';
    }
    function pipeKind(p, ctx) {
      let kind = '';
      for (const e of p.elems || []) kind = e.type === 'cmdexpr' ? kindOf(e.expr, ctx) : nextKind(byNode.get(e) || resolve(e), kind);
      return kind;
    }

    // 変数に入っているものの種類を変える。{ } の中だけで変えたものは、出るときに戻せるように、前の値を覚えておく
    const frames = [];
    const typed = new Map(); // [string]$x のように、型を決めた変数
    function setVar(name, kind, wide = false) {
      const low = name.toLowerCase();
      const k = typed.has(low) ? typed.get(low) : kind;
      if (wide) for (const f of frames) f.set(low, k);
      else if (frames.length && !frames[frames.length - 1].has(low)) frames[frames.length - 1].set(low, vars.get(low));
      vars.set(low, k);
    }
    const back = (f) => { for (const [n, k] of f) if (k === undefined) vars.delete(n); else vars.set(n, k); };
    // 別のスコープになる { } の中。変えた変数は、外では変わらない
    function apart(run) { frames.push(new Map()); run(); back(frames.pop()); }
    // どれかだけが動く { }。whole は、必ずどれか 1 つが動くもの
    function branches(runs, whole) {
      const ends = runs.map((run) => { const f = new Map(); frames.push(f); run(); frames.pop(); const end = new Map([...f.keys()].map((n) => [n, vars.get(n)])); back(f); return end; });
      for (const n of new Set(ends.flatMap((e) => [...e.keys()]))) {
        const all = [...(whole ? [] : [vars.get(n)]), ...ends.map((e) => (e.has(n) ? e.get(n) : vars.get(n)))];
        setVar(n, all.reduce((x, y) => Net.eitherKind(x, y)));
      }
    }

    const open = new Set(); // 別のスコープにならずに動く { }
    // ctx: { item: $_ の中身の種類, parent: 外側のコマンド, inFunc }
    function visit(x, ctx) {
      if (Array.isArray(x)) { for (const y of x) visit(y, ctx); return; }
      if (!x) return;
      switch (x.type) {
        case 'pipeline': {
          let kind = '';
          let before = null;
          x.elems.forEach((e, k) => {
            const sub = { ...ctx, piped: k > 0 };
            if (e.type !== 'command') {
              visit(e, ctx);
              kind = kindOf(e.expr, ctx);
              before = e;
              return;
            }
            const c = resolve(e);
            c.parent = ctx.parent || null;
            c.func0 = ctx.func || null;
            c.pipe = x;
            c.at = k;
            c.piped = k > 0;
            c.before = before;
            c.getKind = kind;
            c.last = k === x.elems.length - 1;
            // 関数は、作る前には呼び出せない
            if (c.kind === 'function' && !ctx.func && c.func.start > c.start) c.early = true;
            commands.push(c);
            byNode.set(e, c);
            before = c;
            const low = c.name.toLowerCase();
            // $_ の中身になるもの。Where-Object などの { } の中では、渡ってきたもの
            const item = c.piped ? kind : '';
            const inner = { ...sub, parent: c, item: item || (c.kind === 'cmdlet' && /^(?:invoke-command|start-job)$/.test(low) ? '' : ctx.item) };
            if (c.kind === 'block' ? e.inv === '.' : SAME_SCOPE.test(low)) for (const y of [e.name, ...e.args, ...e.args.map((z) => z.value)]) if (y && y.type === 'scriptblock') open.add(y);
            if (e.name && e.name.type !== 'string') visit(e.name, inner);
            // Get-ADUser -Filter { Name -like 'a*' } の { } は、コマンドではなく条件の文字列
            const asText = c.bind && c.spec.module === 'ActiveDirectory' && c.bind.get('Filter');
            for (const a of e.args) if (!asText || a !== asText.value) visit(a, inner);
            for (const r of e.redirs) visit(r, inner);
            if (/^(?:set|new)-alias$/.test(low) && c.bind) {
              const n = c.bind.get('Name');
              const v = c.bind.get('Value');
              if (n && v && literal(n.value) && literal(v.value)) { aliases.set(literal(n.value).toLowerCase(), literal(v.value)); gone.delete(literal(n.value).toLowerCase()); }
            }
            if (/^remove-(?:alias|item)$/.test(low) && c.bind) {
              const v = literal((c.bind.get('Name') || c.bind.get('Path') || c.bind.get('LiteralPath') || {}).value);
              const m = v && (low === 'remove-alias' ? [v, v] : /^alias:[\\/]?(.+)$/i.exec(v));
              if (m) { gone.add(m[1].toLowerCase()); aliases.delete(m[1].toLowerCase()); }
            }
            for (const name of ['OutVariable', 'PipelineVariable']) { const o = c.bind && c.bind.get(name); if (o && literal(o.value)) assigned.add(literal(o.value).replace(/^\+/, '').toLowerCase()); }
            if (c.kind === 'cmdlet' && /^(?:set|new|remove|clear)-variable$/.test(low) && (c.bind.get('Name') || {}).value) {
              const v = bare(c.bind.get('Name').value);
              const to = c.bind.get('Value');
              const wide = c.bind.get('Scope') && /^(?:script|global)$/i.test(literal(c.bind.get('Scope').value) || '');
              for (const y of v.type === 'array' ? v.items : [v]) if (y && literal(y)) { if (/^r/.test(low)) typed.delete(literal(y).toLowerCase()); setVar(literal(y), to && to.value && /^(?:set|new)/.test(low) ? kindOf(to.value, ctx) : 'none', wide); }
            }
            kind = nextKind(c, kind);
          });
          return;
        }
        case 'assign': {
          visit(x.right, ctx);
          const put = (y, kind) => {
            let left = y;
            let own;
            for (; left && (left.type === 'cast' || left.type === 'attrarg'); left = left.child || left.value) if (left.type === 'cast' && own === undefined) own = Net.kindOfType(left.to.name);
            if (!left || left.type !== 'var') return;
            const low = left.name.toLowerCase();
            assigned.add(low);
            if (left.scope.toLowerCase() === 'env') return;
            if (own !== undefined) typed.set(low, own);
            const now = vars.get(low);
            setVar(low, x.op === '=' ? kind : x.op === '+=' && now !== 'string' && now !== 'hash' ? Net.eitherKind(now, kind) : now || '', /^(?:script|global)$/i.test(left.scope));
          };
          if (x.left.type === 'array') {
            // $a, $b = 1, 2 は、順に入る
            const from = bare(x.right.type === 'pipeline' ? only(x.right) || x.right : x.right);
            const each = from.type === 'array' && from.items.length === x.left.items.length ? from.items : null;
            x.left.items.forEach((y, k) => put(y, kindOf(each ? each[k] : x.right, ctx)));
          } else put(x.left, kindOf(x.right, ctx));
          visit(x.left, ctx);
          return;
        }
        case 'foreach': {
          visit(x.list, ctx);
          if (x.name) {
            setVar(x.name.name, kindOf(x.list, ctx));
            assigned.add(x.name.name.toLowerCase());
          }
          branches([() => visit(x.body, ctx)], false);
          return;
        }
        case 'function': {
          const inner = { item: '', parent: null, func: x };
          apart(() => { for (const p of x.params || []) visit(p, inner); visit(x.body, inner); });
          return;
        }
        case 'scriptblock':
          if (open.has(x)) break;
          apart(() => { for (const k of partsOf(x)) visit(k, ctx); });
          return;
        case 'parameter': {
          for (const k of partsOf(x)) visit(k, ctx);
          const type = (x.attrs || []).filter((t) => t.type === 'type' && (!t.args || !t.args.length)).map((t) => Net.kindOfType(t.name)).filter((k) => k !== undefined).pop();
          if (x.name && x.name.name && (type !== undefined || x.value)) setVar(x.name.name, type !== undefined ? type : kindOf(x.value, ctx));
          return;
        }
        case 'if': {
          for (const c of x.clauses) visit(c.cond, ctx);
          const runs = x.clauses.map((c) => () => visit(c.body, ctx));
          branches(x.otherwise ? [...runs, () => visit(x.otherwise, ctx)] : runs, Boolean(x.otherwise));
          return;
        }
        case 'switch': case 'while': case 'for':
          branches([() => { for (const k of partsOf(x)) visit(k, ctx); }], false);
          return;
        case 'try': {
          visit(x.body, ctx);
          branches(x.catches.map((c) => () => visit(c, { ...ctx, item: 'error' })), false);
          visit(x.final, ctx);
          return;
        }
        case 'member': case 'call': case 'index':
          kinds.set(x, kindOf(x.target, ctx));
          break;
        case 'var':
          kinds.set(x, kindOf(x, ctx));
          break;
        default:
      }
      for (const k of partsOf(x)) visit(k, ctx);
    }
    visit(tree.ast, { item: '', parent: null, func: null });
    commands.sort((a, b) => a.start - b.start || b.end - a.end);

    // コマンドの中で直に使っている { } の中か
    // True か False だけが入る変数（[switch] と [bool] を付けたものと、$true、$false、Test-Path などの結果を入れたもの）
    const flags = new Set([...src.matchAll(/\[(?:switch|bool|boolean)\]\s*\$(\w+)|\$(\w+)\s*=\s*(?:\$(?:true|false)\b|Test-Path\b|[^\n;]*(?:-Quiet|\.(?:TcpTestSucceeded|Success|Exists|HasExited))\s*(?=[;\n}]|$))/gi)].map((m) => (m[1] || m[2]).toLowerCase()));
    return { src, tree, flags, text, guess, truth, valueOf, clashes: known.clashes, sums: known.sums, stores: known.stores, stored: known.stored, left: known.left, ast: tree.ast, commands, byNode, kinds, funcs, vars, assigned, textOf };
  }

  root.CmdletAnalyze = { analyze, literal, only, bare, isPath };
}(typeof window === 'undefined' ? globalThis : window));
