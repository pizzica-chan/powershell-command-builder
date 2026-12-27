// 組み立ての欄での操作（引数を足す、値を変える、外す）を、辞書のすべてのコマンドと引数で試す
'use strict';
const { load } = require('./load.js');
load();
const { CmdletExplain: E, CommandBuilder: B, CmdletDict: D, CmdletAnalyze, CmdletBind } = globalThis;

// 引数の種類ごとの、試す値
const SAMPLES = { n: '10', '': 'abc', b: '$_.Length -gt 1', h: '@{ a = 1 }', d: '2026-01-31', t: '00:10:00', B: '$true', u: 'https://example.com/', c: '$cred', o: 'abc', z: '$sec', e: 'UTF8' };
const HARD = ['C:\\Program Files\\a', "it's", 'a;b', '[x]', 'a,b', '-x', '#a', '100%', 'a|b', '日本語 名', '$x', '"a $b"', '@x', '(1)', 'a`b'];
const same = (a, b) => a.replace(/\s*,\s*/g, ',') === b.replace(/\s*,\s*/g, ',');
const problems = [];
const built = [];
let n = 0;
for (const { name: base } of D.INFO.values()) {
  const c = E.explain(base).commands[0];
  for (const p of c.spec.params) {
    if (p.name === 'InputObject') continue;
    const value = p.sw ? null : p.values[0] || SAMPLES[p.kind] || '$x';
    const check = (text, v) => {
      n++;
      const r = E.explain(text);
      const c2 = r.commands[0];
      const b = c2.bind.get(p.name);
      const wrong = r.errors.find((e) => !e.incomplete);
      if (wrong || !b) problems.push(`${text} : ${wrong ? wrong.message : '引数として読めない'}`);
      else if (v !== null && !same(B.shown(p, b.value, text), v)) problems.push(`${text} : 欄に ${v} ではなく ${B.shown(p, b.value, text)} と出る`);
      else { built.push(text); return { c2, b }; }
      return null;
    };
    const { text } = B.addParam(base, c, p, value);
    const got = check(text, value);
    if (!got) continue;
    const back = B.removeParam(text, got.c2, got.b).text;
    if (back !== base) problems.push(`${text} から外すと ${back} になる`);
    if (value !== null && p.kind === '' && !p.values.length && !p.common) for (const v of HARD) check(B.setParam(text, got.c2, got.b, v).text, v);
  }
}
// 一緒に使えない引数は、代わりに外れるか
for (const { name: base } of D.INFO.values()) {
  const own = E.explain(base).commands[0].spec.params.filter((p) => !p.common && !p.sets.has('*'));
  for (const p of own.slice(0, 12)) for (const q of own.slice(0, 12)) {
    if (p === q) continue;
    n++;
    const val = (x) => (x.sw ? null : x.values[0] || SAMPLES[x.kind] || '$x');
    const first = B.addParam(base, E.explain(base).commands[0], p, val(p)).text;
    const c = CmdletAnalyze.analyze(first).commands[0];
    const r = B.dropRivals(first, c, q);
    const { text } = B.addParam(r.text, r.c, q, val(q));
    if (CmdletAnalyze.analyze(text).commands[0].bind.clash) problems.push(`${first} に -${q.name} を足すと ${text} : 一緒に使えない`);
  }
}
// 説明のあるコマンドの引数には、どれも説明があるか
for (const { name } of D.INFO.values()) for (const p of (CmdletBind.specOf(name) || { params: [] }).params) {
  n++;
  if (!p.common && !D.paramText(name, p.name)) problems.push(`${name} の -${p.name} に、説明がない`);
}
if (process.argv[2]) require('node:fs').writeFileSync(process.argv[2], JSON.stringify(built.map((src) => ({ src }))));
for (const p of [...new Set(problems)].slice(0, 40)) process.stdout.write(`${p.replace(/[\u0001\u0002]/g, '`')}\n`);
process.stdout.write(`${n} 件、問題 ${problems.length} 件\n`);
process.exitCode = problems.length ? 1 : 0;
