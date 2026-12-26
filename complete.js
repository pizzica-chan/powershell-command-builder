/* Tab キーでの補完の候補を探す。complete(src, at) が { items, prefix, common, note, start } を返す */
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
  const result = (start, prefix, items, note = '') => {
    const all = common(items.map((x) => x.text));
    return { start, prefix, items, note: items.length ? note : note || 'ここに入れられる候補はありません', common: all.length > prefix.length ? all : prefix };
  };

  function commands(start, word) {
    const low = word.toLowerCase();
    const items = [];
    for (const i of Dict.INFO.values()) if (i.name.toLowerCase().startsWith(low)) items.push({ show: i.name, text: i.name, desc: i.sum, tail: ' ', rank: 0 });
    if (low.length > 1) {
      for (const n of Bind.names()) if (!Dict.infoOf(n) && n.toLowerCase().startsWith(low)) items.push({ show: n, text: n, desc: root.CmdletExplain.byVerb(n), tail: ' ', rank: 2 });
      for (const [n, x] of Dict.NATIVE) if (n.startsWith(low)) items.push({ show: n, text: n, desc: x.sum, tail: ' ', rank: 1 });
      // Proc のように、名詞だけを打ったとき
      if (!items.length && !/-/.test(low)) for (const i of Dict.INFO.values()) if (i.name.toLowerCase().includes(low)) items.push({ show: i.name, text: i.name, desc: i.sum, tail: ' ', rank: 3 });
    }
    for (const [n, x] of Bind.aliases) if (low && n.startsWith(low) && Dict.infoOf(x.to)) items.push({ show: n, text: n, desc: `${q(x.to)} の別名。${Dict.infoOf(x.to).sum}`, tail: ' ', rank: 1 });
    items.sort((a, b) => a.rank - b.rank || a.show.localeCompare(b.show));
    const r = result(start, word, items);
    if (items.some((x) => !x.text.toLowerCase().startsWith(low))) r.common = word;
    return r;
  }

  function complete(src, at) {
    const head = src.slice(0, at);
    const word = /[^\s|;(){}=,"']*$/.exec(head)[0];
    const start = at - word.length;
    // 変数
    const v = /\$(\{?)([\w:]*)$/.exec(head);
    const now = root.CmdletExplain.explain(src);
    const { a } = now;
    if (v) {
      const low = v[2].toLowerCase();
      const env = low.startsWith('env:');
      const items = [];
      if (env) for (const [n, t] of Net.ENV) { if (`env:${n}`.startsWith(low)) items.push({ show: `$env:${n.toUpperCase()}`, text: `$env:${n.toUpperCase()}`, desc: t, tail: '' }); } else {
        const seen = new Set();
        for (const m of src.matchAll(/\$([A-Za-z]\w*)\b(?!:)/g)) { const n = m[1]; if (m.index !== v.index && n.toLowerCase().startsWith(low) && !seen.has(n.toLowerCase()) && !Net.VARS.has(n.toLowerCase())) { seen.add(n.toLowerCase()); items.push({ show: `$${n}`, text: `$${n}`, desc: 'この入力で使っている変数', tail: '' }); } }
        for (const [n, t] of Net.VARS) if (n.startsWith(low) && /^\w/.test(n)) items.push({ show: `$${n}`, text: `$${n}`, desc: t, tail: '' });
        if (!low) items.push({ show: '$env:', text: '$env:', desc: '環境変数', tail: '' });
      }
      return result(v.index, v[0], items);
    }
    const c = a.commands.filter((x) => x.nameNode && x.start <= at && at <= Math.max(x.end, x.start) + (/\s$/.test(head) ? /\s*$/.exec(head)[0].length : 0) && !/[|;{}(]\s*$/.test(head)).pop() || null;
    // 項目の名前（$_.Le）
    const m = /(\$[\w:]+|\))\.(\w*)$/.exec(head);
    if (m) {
      const low = m[2].toLowerCase();
      let kind = '';
      for (const [x, k] of a.kinds) if (x.type === 'member' && x.target.end === at - m[2].length - 1) kind = k;
      if (!kind && m[1] === '$_') { const p = a.commands.filter((x) => x.start <= at && at <= x.end && x.getKind).pop(); kind = p ? p.getKind : ''; }
      const items = [...(Net.PROPS[kind] || new Map())].filter(([n]) => n.startsWith(low)).map(([n, t]) => { const name = proper(n, kind); return { show: name, text: name, desc: t, tail: '' }; });
      if (!kind) items.push(...[...Net.METHODS.entries()].filter(([n]) => n.startsWith(low) && /^(?:to|trim|split|replace|sub|add|starts|ends|contains|index|pad)/.test(n)).map(([n]) => ({ show: `${METHOD[n] || n}()`, text: `${METHOD[n] || n}(`, desc: '', tail: '' })));
      return result(at - m[2].length, m[2], items);
    }
    if (!c || (c.nameNode && at <= c.nameNode.end)) return commands(start, word);
    if (c.kind !== 'cmdlet') return result(at, '', [], c.kind === 'native' ? `${c.word} の引数の候補は出せません` : '');
    const { spec, bind } = c;
    if (/^-/.test(word)) {
      const low = word.slice(1).toLowerCase();
      const used = new Set(bind.bound.filter((b) => b.param && !(b.node && b.node.start === start)).map((b) => b.param));
      const items = spec.params.filter((p) => p.name.toLowerCase().startsWith(low) && !used.has(p))
        .map((p) => ({ show: `-${p.name}`, text: `-${p.name}`, desc: short(Dict.paramText(c.name, p.name)), tail: ' ', rank: p.common ? 1 : 0 })).sort((x, y) => x.rank - y.rank || x.show.localeCompare(y.show));
      return result(start, word, items);
    }
    // 値の候補
    const b = bind.bound.find((x) => x.param && ((x.value && x.value.start <= at && at <= x.value.end) || (!x.value && x.node && !x.param.sw && x.node.end < at)));
    const p = b && b.param;
    const low = word.toLowerCase();
    const T = (p && (Dict.CHOICES[p.kind] || Dict.CHOICES[p.name])) || {};
    const values = p ? (p.values.length ? p.values : p.kind === 'B' ? ['$true', '$false'] : Object.keys(T)) : [];
    if (values.length) {
      return result(start, word, values.filter((x) => x.toLowerCase().startsWith(low)).map((x) => ({ show: x, text: x, desc: T[x] || '', tail: ' ' })));
    }
    if (p && /Property$|^GroupBy$/.test(p.name) && c.getKind) return result(start, word, [...Net.PROPS[c.getKind]].filter(([n]) => n.startsWith(low)).map(([n, t]) => ({ show: proper(n, c.getKind), text: proper(n, c.getKind), desc: t, tail: '' })));
    if (p && p.name === 'Name' && /^(?:Get-Help|Get-Command)$/.test(c.name)) return commands(start, word);
    if (!word && !p) {
      const used = new Set(bind.bound.map((x) => x.param));
      return result(at, '', spec.params.filter((x) => !x.common && !used.has(x) && Dict.paramText(c.name, x.name)).map((x) => ({ show: `-${x.name}`, text: `-${x.name}`, desc: short(Dict.paramText(c.name, x.name)), tail: ' ' })));
    }
    return result(at, '', [], p ? `-${p.name} の値を書く所です。候補はありません` : '');
  }
  const short = (t) => (t || '').replace(/ ?\{v\} ?/g, '…');
  // 大文字と小文字を、もとの書き方に戻す
  const CASE = 'Name FullName BaseName Extension Length LastWriteTime CreationTime LastAccessTime Directory DirectoryName PSIsContainer Attributes Mode IsReadOnly Exists Parent LinkType Target VersionInfo ProcessName Id CPU WS WorkingSet WorkingSet64 PM VM Handles StartTime Path Company MainWindowTitle Responding UserName HasExited ExitCode Threads SessionId DisplayName Status StartType DependentServices ServicesDependedOn LocalAddress LocalPort RemoteAddress RemotePort State OwningProcess TimeCreated TimeGenerated EventID Level LevelDisplayName EntryType ProviderName Source Message LogName MachineName Filename LineNumber Line Matches Pattern Count Group Sum Average Maximum Minimum Lines Words Characters CommandType ModuleName Version Definition Parameters StatusCode Content Headers Links RawContent Year Month Day Hour Minute Second DayOfWeek DayOfYear Date TimeOfDay Ticks DriveLetter FileSystemLabel FileSystem Size SizeRemaining HealthStatus Used Free MacAddress LinkSpeed InterfaceDescription ifIndex Enabled LastLogon SID Description Exception InvocationInfo CategoryInfo ScriptStackTrace TargetObject ErrorDetails Key Value Keys Values'.split(' ');
  const proper = (n) => CASE.find((x) => x.toLowerCase() === n) || n;
  const METHOD = Object.fromEntries('ToString ToUpper ToLower Trim TrimStart TrimEnd Split Replace Substring StartsWith EndsWith Contains ContainsKey IndexOf PadLeft PadRight AddDays AddHours AddMinutes AddMonths AddYears AddSeconds AddRange Add'.split(' ').map((x) => [x.toLowerCase(), x]));

  root.CommandComplete = { complete, proper };
}(typeof window === 'undefined' ? globalThis : window));
