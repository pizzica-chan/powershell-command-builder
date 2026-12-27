/*
 * コマンドの引数を、cmdlets-data.js の表と照らし合わせて、どの引数の値なのかを決める。
 * PowerShell と同じように、名前は途中まででもよく、名前を省いた値は順番で決まる
 */
(function (root) {
  'use strict';

  const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const DATA = root.CmdletData;

  // どのコマンドでも使える引数
  const COMMON = [
    ['Verbose', 'S', 'vb'], ['Debug', 'S', 'db'], ['ErrorAction', 'ActionPreference', 'ea'], ['WarningAction', 'ActionPreference', 'wa'], ['InformationAction', 'ActionPreference', 'infa'], ['ProgressAction', 'ActionPreference', 'proga', '7'],
    ['ErrorVariable', '', 'ev'], ['WarningVariable', '', 'wv'], ['InformationVariable', '', 'iv'], ['OutVariable', '', 'ov'], ['OutBuffer', 'n', 'ob'], ['PipelineVariable', '', 'pv'],
  ];
  const ACTIONS = ['SilentlyContinue', 'Stop', 'Continue', 'Inquire', 'Ignore', 'Suspend', 'Break'];
  /** @returns {any} */
  function param(name, type, spec, aliases, values, only) {
    const sets = new Map();
    for (const m of (spec || '*').matchAll(/([a-zA-Z*])(\d*)(!?)(~?)(\+?)/g)) sets.set(m[1], { pos: m[2] === '' ? -1 : Number(m[2]), must: m[3] === '!', pipe: m[4] === '~', rest: m[5] === '+' });
    return { name, type: type || '', kind: (type || '').replace('[]', ''), list: /\[\]$/.test(type || ''), sw: type === 'S', sets, aliases: aliases ? aliases.split(' ') : [], values: values ? values.split(' ') : [], only: only || '', common: false };
  }

  // 5.1 の一覧に足すもの。はじめの 3 つは 7 だけで使え、BigEndianUTF32 は 5.1 でも使える
  const ENCODINGS7 = ['utf8BOM', 'utf8NoBOM', 'ansi', 'BigEndianUTF32'];
  const ENCODINGS = ['UTF8', ...ENCODINGS7.slice(0, 2), 'Default', ENCODINGS7[2], 'ASCII', 'Unicode', 'BigEndianUnicode', 'UTF32', 'BigEndianUTF32', 'OEM', 'UTF7'];
  // 7 では、文字コードの名前（shift_jis など）も書ける
  const ENCODING_NAME = /^(?:shift_?jis|sjis|x-sjis|csshiftjis|shift-jis|euc-jp|latin1|iso8859-\d+|unicodefffe|iso-[\w-]+|windows-\d+|us-ascii|utf-\w+|gb\w+|big5|ks_\w+|\d{3,5})$/i;

  const specs = new Map();
  const byLower = new Map(Object.keys(DATA).map((k) => [k.toLowerCase(), k]));
  // コマンドの表。なければ null
  function specOf(name) {
    const key = byLower.get(name.toLowerCase());
    if (!key) return null;
    if (!specs.has(key)) {
      const [module, flags, count, text] = DATA[key];
      const params = text ? text.split(',').map((x) => param(...x.split('|'))) : [];
      const loose = !/^M\./.test(module) && !params.some((p) => [...p.sets.values()].some((s) => s.pos >= 0));
      // もとの一覧にあるのは 5.1 の文字コードだけなので、7 で増えたものも足す
      if (flags.includes('7')) for (const p of params) if (p.kind === 'e' && (p.values.length || p.only === '7')) p.values = [...new Set([...ENCODINGS, ...p.values])].filter((v) => p.only !== '7' || !/^(?:String|Unknown|Byte)$/.test(v));
      if (flags.includes('s')) for (const [n, a] of [['WhatIf', 'wi'], ['Confirm', 'cf']]) params.push({ ...param(n, 'S', '', a), common: true });
      for (const [n, t, a, only] of COMMON) params.push({ ...param(n, t, '', a, t === 'ActionPreference' ? ACTIONS.join(' ') : '', only), common: true });
      specs.set(key, { name: key, module: module.replace(/^M\./, 'Microsoft.PowerShell.'), five: flags.includes('5'), seven: flags.includes('7'), win: flags.includes('w'), should: flags.includes('s'), sets: LETTERS.slice(0, count).split(''), params, loose });
    }
    return specs.get(key);
  }

  const aliases = new Map(root.CmdletAliases.split(',').map((x) => { const [k, to, only] = x.split(' '); return [k, { to, only: only || '' }]; }));

  const DYNAMIC = /^(?:Attributes|Directory|File|Hidden|ReadOnly|System|FollowSymlink|Delimiter|Wait|Raw|Encoding|Stream|AsByteStream|CodeSigningCert|DocumentEncryptionCert|SSLServerAuthentication|DnsName|Eku|ExpiringInDays|NoNewline)$/;
  // 名前（途中まででもよい）に合う引数。2 つ以上に合えば、その一覧
  const found = new WeakMap(); // spec → 調べた名前 → 結果
  function find(spec, name) {
    const low = name.toLowerCase();
    if (!found.has(spec)) found.set(spec, new Map());
    const done = found.get(spec);
    // 打つたびに増え続けないようにする
    if (done.size > 20000) done.clear();
    if (!done.has(low)) done.set(low, lookup(spec, low));
    return done.get(low);
  }
  function lookup(spec, low) {
    const exact = spec.params.filter((p) => p.name.toLowerCase() === low || p.aliases.some((a) => a.toLowerCase() === low));
    if (exact.length) return [exact.find((p) => p.name.toLowerCase() === low) || exact[0]];
    const own = spec.params.filter((p) => p.name.toLowerCase().startsWith(low) || p.aliases.some((a) => a.toLowerCase().startsWith(low)));
    // -File や -FollowSymlink のように、場所の種類で増える引数は、もとからある引数に合わないときだけ調べる。-Fo は -Force になる
    const fixed = own.length > 1 && /^(?:Get|Set|Add|Clear)-(?:ChildItem|Item|Content)$/.test(spec.name) ? own.filter((p) => !DYNAMIC.test(p.name)) : [];
    return fixed.length ? fixed : own;
  }

  const FEW = 5; // 1 つのコマンドで、@p の中の当てはまらない名前を知らせる数
  const isScript = (v) => v && v.type === 'scriptblock';
  // 値が、その型として受け取れるかの見当。決められないものは、受け取れるとみなす
  function fits(p, v) {
    if (p.kind === 'b') return isScript(v) || v.type !== 'string';
    if (p.kind === 'n' && v.type === 'string' && v.kind === 'bare') return /^[-+]?(?:\d|\.\d|0x)/.test(v.value) || Boolean(v.parts);
    if (p.kind === 'n' && isScript(v)) return false;
    if (p.kind === 'h' && v.type === 'string') return false;
    if (p.kind === 'Guid' && v.type === 'string' && !v.parts) return /^\{?[0-9a-f]{8}-/i.test(v.value);
    if (p.kind === '' && isScript(v)) return false;
    return true;
  }

  /**
   * command の引数を割り当てる。
   * splatted は、@p の中身を { sure, pairs, maybe, items } で返す関数。中身が決まっていれば、書いたのと同じように割り当てる（hidden と from が付く）。items は、順番に渡す値
   * maybe   @p で付くかもしれない引数の名前と値。$p の中身が決まらないときのもの
   * bound   { param, value（なければ null）, node（名前を書いた所。順番で決まったものは null）, arg }
   * unknown 当てはまる引数がないもの { node, reason: 'name' | 'many' | 'extra' | 'value', near }
   */
  function bind(spec, args, splatted = null) {
    const bound = [];
    const unknown = [];
    const loose = [];
    let splat = false;
    const spread = [];
    const maybe = [];
    const origin = new Map(); // @a で渡した値 → その @a
    let rest = false;
    for (let k = 0; k < args.length; k++) {
      const a = args[k];
      if (a.type === 'dashdash') { rest = true; continue; }
      if (a.type === 'var' && a.splat) {
        const p = splatted && splatted(a);
        if (p) maybe.push(...p.maybe);
        if (p && p.sure) { spread.push([a, p.pairs]); if (p.maybe.length) splat = true; for (const v of p.items || []) { loose.push(v); origin.set(v, a); } } else { splat = true; if (p) maybe.push(...p.pairs); }
        bound.push({ param: null, splat: true, value: a, node: null, arg: a });
        continue;
      }
      if (a.type !== 'param' || rest) { loose.push(a); continue; }
      const hits = find(spec, a.name);
      if (hits.length !== 1) {
        const next = args[k + 1];
        unknown.push({ node: a, reason: hits.length ? 'many' : 'name', near: hits.length ? hits.map((p) => p.name) : nearest(spec, a.name) });
        // 値らしいものが続いていれば、いっしょに飛ばす
        if (!a.colon && next && next.type !== 'param' && next.type !== 'dashdash') { unknown[unknown.length - 1].value = next; k++; }
        continue;
      }
      const p = hits[0];
      if (bound.some((b) => b.param === p)) { unknown.push({ node: a, reason: 'twice', near: [p.name] }); if (!p.sw && !a.colon && args[k + 1] && args[k + 1].type !== 'param') k++; continue; }
      if (p.sw) { bound.push({ param: p, value: a.value, node: a, arg: a }); continue; }
      if (a.colon) { bound.push({ param: p, value: a.value, node: a, arg: a }); continue; }
      const next = args[k + 1];
      if (next && next.type !== 'param' && next.type !== 'dashdash' && !(next.type === 'var' && next.splat)) { bound.push({ param: p, value: next, node: a, arg: a }); k++; } else if (next && next.type === 'param' && /^(?:\d|\.)/.test(next.name)) { bound.push({ param: p, value: next, node: a, arg: a }); k++; } else { bound.push({ param: p, value: null, node: a, arg: a }); unknown.push({ node: a, reason: 'value', near: [p.name] }); }
    }

    // コマンドに書いた引数のほうが、@p の中身より強い
    for (const [arg, pairs] of spread) for (const { name, value } of pairs) {
      const [p, more] = find(spec, name);
      if (p && !more && !bound.some((b) => b.param === p)) bound.push({ param: p, value, node: null, arg, hidden: true, from: arg });
      else if ((!p || more) && unknown.filter((u) => u.reason === 'splat').length < FEW) unknown.push({ node: arg, reason: 'splat', near: p ? [] : nearest(spec, name), name });
    }
    // 書いた名前から、使える引数の組を絞る
    const all = spec.sets.length ? spec.sets : ['*'];
    const allows = (p, s) => p.sets.has('*') || p.sets.has(s);
    const at = (p, s) => p.sets.get(s) || p.sets.get('*');
    let sets = all.filter((s) => bound.every((b) => !b.param || allows(b.param, s)));
    const clash = !sets.length;
    if (clash) sets = all;

    // 名前を省いた値を、順番で割り当てる。組ごとに試して、いちばんよく合うものを選ぶ
    // 5.1 と 7 で引数の違うコマンドは、どちらか片方の引数だけで考える。どちらでも合うなら 7 のほう
    const used = new Set(bound.map((b) => b.param && b.param.only).filter(Boolean));
    const versions = used.size === 1 ? [...used] : ['7', '5'];
    const tryAll = (list) => {
      let best = null;
      for (const version of versions) for (const s of list) {
        const taken = new Set(bound.map((b) => b.param));
        const slots = spec.params.filter((p) => !taken.has(p) && allows(p, s) && at(p, s).pos >= 0 && (!p.only || p.only === version)).sort((x, y) => at(x, s).pos - at(y, s).pos);
        const got = [];
        const left = [];
        let from = slots.length ? at(slots[0], s).pos : 0;
        for (const v of loose) {
          const p = slots[0];
          if (!p) {
            // 残りの値をすべて受け取る引数（Write-Host a b や、ForEach-Object { } { }）
            const more = spec.params.find((x) => allows(x, s) && at(x, s).rest);
            if (more) got.push({ p: more, v }); else left.push(v);
            continue;
          }
          slots.shift();
          got.push({ p, v, bad: !fits(p, v) });
        }
        if (!loose.length) from = 0;
        const need = spec.params.filter((p) => allows(p, s) && at(p, s).must && (!p.only || p.only === version) && !taken.has(p) && ![...taken].some((t) => t && (t.aliases.includes(p.name) || p.aliases.includes(t.name))) && !got.some((g) => g.p === p));
        const cost = (version === '5' ? 0.5 : 0) + left.length * 100 + got.filter((g) => g.bad).length * 50 + from * 10 + need.length;
        if (!best || cost < best.cost) best = { s, got, left, need: version === '5' && spec.five && spec.seven ? [] : need, cost }; // 7 の引数の組の情報を使っているので、5.1 で足りないものは決められない
      }
      return best;
    };
    const best = tryAll(sets);
    for (const g of best.got) { const from = origin.get(g.v); bound.push({ param: g.p, value: g.v, node: null, arg: from || g.v, bad: g.bad, ...(from ? { hidden: true, from } : {}) }); }
    for (const v of best.left) unknown.push(origin.has(v) ? { node: origin.get(v), reason: 'splat', near: [], value: v, name: '' } : { node: v, reason: 'extra', near: [] });
    bound.sort((a, b) => a.arg.start - b.arg.start);
    const get = (name) => bound.find((b) => b.param && b.param.name === name) || null;
    return { spec, bound, unknown, splat, maybe: maybe.flatMap(({ name, value }) => { const [p, more] = find(spec, name); return p && !more && !get(p.name) ? [{ param: p, value }] : []; }), set: best.s, need: splat || clash ? [] : best.need, clash, get };
  }

  // 打ち間違いとみられる名前の候補
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, k) => [k]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let x = 1; x <= a.length; x++) for (let y = 1; y <= b.length; y++) d[x][y] = Math.min(d[x - 1][y] + 1, d[x][y - 1] + 1, d[x - 1][y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function closest(name, list) {
    const low = name.toLowerCase();
    const most = Math.max(1, Math.floor(low.length / 4));
    // 長さの差が大きいものは、比べるまでもない
    return list.filter((x) => Math.abs(x.length - low.length) <= most).map((x) => [x, distance(low, x.toLowerCase())]).filter(([, k]) => k <= most).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([x]) => x);
  }
  const nearest = (spec, name) => closest(name, spec.params.map((p) => p.name));

  root.CmdletBind = { specOf, bind, find, aliases, closest, names: () => Object.keys(DATA), ENCODINGS7, ENCODING_NAME };
}(typeof window === 'undefined' ? globalThis : window));
