// 組み立ての書き換え（builder.js）と補完（complete.js）が、決めたとおりに動くかを調べる
'use strict';
const { load } = require('./load.js');
load();
const { CommandBuilder: B, CmdletAnalyze, CommandComplete } = globalThis;
let bad = 0;
const same = (what, got, want) => { if (got !== want) { bad++; console.log(`${what}\n  結果   ${JSON.stringify(got)}\n  正しくは ${JSON.stringify(want)}`); } };
const commands = (src) => CmdletAnalyze.analyze(src).commands;

// 値の欄に書いたものは、別の引数や別のコマンドにならない
const write = (cmd, name, v) => B.write(commands(cmd)[0].spec.params.find((p) => p.name === name), v);
for (const [v, want] of [['$a; Remove-Item x', "'$a; Remove-Item x'"], ['"a" -Force', '\'"a" -Force\''], ["'a,b', c", "'a,b', c"], ['a b, c', "'a b', c"], ['$HOME', '$HOME'], ["'$HOME'", "'$HOME'"], ["''", "''"], ['$a + 1', '($a + 1)'], ['x | y', "'x | y'"]]) same(`-Path に ${v}`, write('Get-ChildItem', 'Path', v), want);
for (const [v, want] of [['$_.Length -gt 1', '{ $_.Length -gt 1 }'], ['a }; ls; & {', "'a }; ls; & {'"], ['x # c', '{ x # c\n}']]) same(`条件に ${v}`, write('Where-Object', 'FilterScript', v), want);
// 欄に見せたものを、そのまま書き戻しても変わらない
for (const cmd of ["Get-ChildItem -Path '$HOME'", "Get-ChildItem -Path '(foo)', 'b c'", "Get-ChildItem -Path ''", "Get-ChildItem -Path 'a,b'", "Set-Content -Path a -Value @'\nx\n'@"]) {
  const list = commands(cmd)[0].bind.bound;
  const b = list[list.length - 1];
  same(`${cmd} を書き戻す`, B.setParam(cmd, commands(cmd)[0], b, B.shown(b.param, b.value, cmd)).text, cmd);
}
// 消すと残りが読めなくなるコマンドは消せない
for (const [cmd, k, want] of [['Get-Date && ls', 1, null], ['$x = Get-Date', 0, null], ['if (Get-Date) { ls }', 0, null], ['"$(Get-Date)"', 0, null], ['a; b', 1, 'a'], ['ls | sort | ft', 1, 'ls | ft'], ['ls | ? { Get-Date }', 2, 'ls | ? {  }'], ['ls | % { gi a | ft }', 3, 'ls | % { gi a }']]) { const r = B.removeCommand(cmd, commands(cmd)[k]); same(`${cmd} から消す`, r && r.text, want); }
for (const [cmd, k, how, want] of [['Get-Date && ls', 0, '\n', 'Get-Date && ls\nNew'], ['if (Get-Date) { ls }', 0, '\n', 'if (Get-Date) { ls }\nNew'], ['ls > a.txt', 0, '|', null], ['a # note\nb', 0, '\n', 'a # note\nNew\nb'], ['function F {\n  ls\n}\nF', 0, '\n', 'function F {\n  ls\n  New\n}\nF'], ['function F {\n  ls\n}\nF', 0, 'after', 'function F {\n  ls\n}\nNew\nF']]) { const r = B.append(cmd, commands(cmd)[k], how, 'New'); same(`${cmd} に足す`, r && r.text, want); }
const changed = B.changeCommand('Get-ChildItem -Path a -Unknown foo @b > c.txt', commands('Get-ChildItem -Path a -Unknown foo @b > c.txt')[0], 'Get-Item');
same('取り替える', changed.text, 'Get-Item -Path a > c.txt');
same('外したもの', changed.lost.join(' '), '-Unknown foo @b');

// 補完。| がカーソルで、はじめの候補を入れた結果を比べる
for (const [s, want] of [['Get-Ch|ildItem', 'Get-ChildItem '], ['Get-ChildItem -Pa|th x', 'Get-ChildItem -Path  x'], ['$_ = 1; $env:COMPUTERN|A', '$_ = 1; $env:COMPUTERNAME'], ['$Value = 1; "${Va|}x"', '$Value = 1; "${Value}x"'], ['# Get-Ch|', null], ['"Get-Ch|"', null], ["'$HO|'", null], ['Set-Content a -Encoding:ASC|', 'Set-Content a -Encoding:ASCII '], ["Set-Content a -Encoding 'ASC|", "Set-Content a -Encoding 'ASCII' "]]) {
  const at = s.indexOf('|');
  const src = s.slice(0, at) + s.slice(at + 1);
  const r = CommandComplete.complete(src, at);
  const [x] = r.items;
  same(`${s} の補完`, x ? src.slice(0, r.start) + x.text + x.tail + src.slice(r.end) : null, want);
}
console.log(bad ? `違うもの ${bad} 件` : 'すべて同じ');
process.exitCode = bad ? 1 : 0;
