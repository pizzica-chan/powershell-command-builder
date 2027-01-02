/*
 * 使用例（usages.js）が、正しく読めるかを確かめる。
 *   node tools/test/usages.js          書いた例をすべて調べる
 *   node tools/test/usages.js --todo   説明はあるのに例のない引数を並べる
 */
'use strict';
require('./load.js').load();
const { explain } = globalThis.CmdletExplain;
const Dict = globalThis.CmdletDict;
const U = globalThis.CommandUsages;
let bad = 0;
const wrong = (what, why) => { bad++; console.log(`違う: ${what}\n   ${String(why).replace(/[\u0001\u0002]/g, '`')}`); };
const is = (what, got, want) => { if (got !== want) wrong(what, `結果 ${got}\n   正解 ${want}`); };

const seen = new Set();
const covered = new Set();
for (const raw of U.LIST.split('\n')) {
  if (!raw || raw.startsWith('# ')) continue;
  if (seen.has(raw)) wrong(raw, '同じ行が 2 つある');
  seen.add(raw);
  const m = /^@(\S+) (.*)$/.exec(raw);
  const cmd = m ? m[2] : raw;
  const now = explain(cmd);
  for (const e of now.errors) wrong(raw, e.text || e.message);
  const c = m ? now.commands.find((x) => x.name.toLowerCase() === m[1].toLowerCase()) : now.commands[0];
  if (!c || !/^(?:cmdlet|native)$/.test(c.kind)) { wrong(raw, '辞書にないコマンド'); continue; }
  for (const x of now.commands) {
    if (!x.bind) continue;
    if (x.bind.unknown.length) wrong(raw, `${x.name} にない引数か、受け取る引数のない値`);
    if (x.bind.clash) wrong(raw, `${x.name} の、一緒に使えない引数`);
    if (x.bind.need.length && !x.piped) wrong(raw, `${x.name} に、要る引数がない`);
  }
  const u = U.usageOf(cmd, m ? m[1] : c.name);
  if (!u) { wrong(raw, 'どのコマンドの例にもならない'); continue; }
  if (!u.text || /undefined|\[object/.test(u.text)) wrong(raw, `要約がおかしい: ${u.text}`);
  // コピーして使う人のために、パスワードをコマンドに書く例は出さない
  if (now.warnings.some((w) => /パスワードが、そのまま読める形でスクリプト|パスワードをコマンドに書くと/.test(w.text))) wrong(raw, 'パスワードをコマンドに書いている');
  if (u.level === 'danger' && now.effect.level === 'read') wrong(raw, '変更は見つからないのに、危険と出る');
  for (const p of u.opts) covered.add(`${c.name} ${p}`);
}

// 説明のあるコマンドには、どれも例がある
const todo = [];
let all = 0;
for (const i of Dict.INFO.values()) {
  if (!U.of({ name: i.name, kind: 'cmdlet' }).length) wrong(i.name, '例がない');
  const spec = explain(i.name).commands[0].spec;
  const none = (spec ? spec.params : []).filter((p) => !p.common && Dict.paramText(i.name, p.name) && ++all && !covered.has(`${i.name} ${p.name}`)).map((p) => p.name);
  if (none.length) todo.push(`${i.name} ${none.join(' ')}`);
}

const first = (src) => explain(src).commands[0];
const param = (c, name) => c.spec.params.find((p) => p.name === name);
const ps = first('Get-ChildItem -Recurse');
is('引数の例には、その引数がある', U.ofParam(ps, param(ps, 'Filter')).every((u) => / -Filter /.test(u.cmd)), true);
is('今の入力と同じ例は出さない', U.ofParam(ps, param(ps, 'Recurse'), 'Get-ChildItem -Recurse').some((u) => u.cmd === 'Get-ChildItem -Recurse'), false);
is('どのコマンドにもある引数は、ほかのコマンドの例を借りる', U.ofParam(first('Clear-DnsClientCache'), param(first('Clear-DnsClientCache'), 'Verbose')).length > 0, true);
is('サブコマンドが同じ例だけを出す', U.some(first('git commit'), 'git commit', 9).every((u) => u.cmd.startsWith('git commit')), true);
is('git だけなら、違うサブコマンドを並べる', new Set(U.some(first('git'), 'git', 5).map((u) => u.cmd.split(' ')[1])).size, 5);
is('/ のオプションは、大文字と小文字を区別しない', U.ofFlag(first('robocopy a b /mir'), 'robocopy a b /mir', '/mir')[0], 'robocopy C:\\work D:\\backup /MIR');
for (const [cmd, level] of [['Remove-Item -Path C:\\work\\old -Recurse', 'danger'], ['Clear-Tpm', 'danger'], ['Get-ChildItem -Recurse', 'read'], ['New-Item -Path .\\memo.txt -ItemType File', 'change']]) is(`判定: ${cmd}`, U.levelOf(cmd), level);
const tip = globalThis.CommandKinds.kindAt(explain('Remove-Item a -WhatIf'), 15);
is('マウスを乗せた引数の例', / -WhatIf/.test(tip.example), true);
is('-Attributes は + と ! でつなげる', explain("Get-ChildItem -Attributes Directory+!Hidden").errors.length, 0);
is('-Attributes の値の間違いは知らせる', explain('Get-ChildItem -Attributes Directory+Foo').errors.length, 1);

if (process.argv[2] === '--todo') console.log(todo.join('\n'));
console.log(`例 ${seen.size} 行。説明のある引数のうち、例のあるもの ${all - todo.reduce((n, l) => n + l.split(' ').length - 1, 0)} / ${all}`);
console.log(bad ? `${bad} 件が違う` : 'すべて正しく読める');
process.exitCode = bad ? 1 : 0;
