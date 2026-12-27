// 途中まで打ったものや、文字の欠けたものを渡しても、説明の処理が例外を出さないかを確かめる
'use strict';
const { load } = require('./load.js');
load();
const list = [...globalThis.CommandExamples.map((x) => x.cmd), ...globalThis.ScriptExamples.map((x) => x.text)];
let seed = Number(process.argv[2]) || 1;
const rand = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
const PARTS = ['|', '||', '&&', '&', ';', '(', ')', '{', '}', '[', ']', '$', '@', '$(', '@(', '@{', '"', "'", '`', ',', '.', '::', '-', '=', '>', '2>&1', '%', '?', '#', '\n', ' ', 'if', 'foreach', 'function', '@"\n', '--%', '..', '!'];
const until = Date.now() + (Number(process.argv[3]) || 20) * 1000;
const failed = new Map();
let n = 0;
let slow = 0;
while (Date.now() < until) {
  let s = list[rand(list.length)];
  for (let k = rand(3) + 1; k; k--) {
    const at = rand(s.length + 1);
    const how = rand(4);
    if (how === 0) s = s.slice(0, at);
    else if (how === 1) s = s.slice(0, at) + s.slice(at + 1 + rand(4));
    else s = s.slice(0, at) + PARTS[rand(PARTS.length)] + s.slice(at);
  }
  n++;
  const from = Date.now();
  try {
    const r = globalThis.CmdletExplain.explain(s);
    const text = JSON.stringify([r.steps, r.rows, r.errors, r.warnings], (k, v) => (['cmd', 'node', 'effect'].includes(k) ? undefined : v));
    if (/undefined|\[object|NaN/.test(text)) throw new Error(`文に undefined などが入った: ${/.{0,60}(?:undefined|\[object|NaN).{0,30}/.exec(text)[0]}`);
    const c = r.commands[rand(r.commands.length || 1)];
    if (c) globalThis.CommandComplete.complete(s, rand(s.length + 1));
  } catch (e) {
    const key = `${e.message} ${(e.stack.split('\n')[1] || '').trim()}`;
    if (!failed.has(key)) failed.set(key, s);
  }
  slow = Math.max(slow, Date.now() - from);
}
// 長くつないだ式。例外が出ないことと、時間が長さの 2 乗で伸びないことを見る
const LONG = {
  '+': ['$x = $a', ' + $b'], '+（文字列）': ["$x = 'a'", " + 'b'"], '+（かっこの中）': ["Get-Item ('a'", " + 'b'", ')'], '+（名前と値の組）': ['$p = @{}', ' + $q', '; Get-Item @p'],
  '*': ['$x = 1', ' * 2'], '-and': ['if ($a', ' -and $b', ') { 1 }'], '-and と -or': ['ls | ? { $_.Name', ' -and $b -or $c', ' }'], '-xor': ['if ($a', ' -xor $b', ') { 1 }'], '-eq $true': ['if ($a', ' -eq $true', ') { 1 }'],
  '-replace': ['$x = $a', " -replace 'a','b'"], '..': ['$x = 1', '..2'], '??': ['$x = $a', ' ?? $b'], '-f': ['$x = $a', ' -f 1'],
  項目: ['$x = $a', '.b'], '.Replace()': ['$x = $a', ".Replace('a','b')"], '[ ]': ['$x = $a', '[0]'],
};
for (const [name, [head, part, tail = '']] of Object.entries(LONG)) {
  for (const count of [100, 1500, 10000]) {
    const from = Date.now();
    try { globalThis.CmdletExplain.explain(head + part.repeat(count) + tail); } catch (e) { failed.set(`${name} を ${count} 個: ${e.message}`, head + part); break; }
    if (Date.now() - from > 3000) { failed.set(`${name} を ${count} 個: ${Date.now() - from} ms かかる`, head + part); break; }
  }
}
for (const [k, s] of [...failed].slice(0, 20)) process.stdout.write(`${k}\n   ${JSON.stringify(s).slice(0, 300)}\n`);
process.stdout.write(`${n} 件、例外 ${failed.size} 種類、最も遅いもの ${slow} ms\n`);
process.exitCode = failed.size ? 1 : 0;
