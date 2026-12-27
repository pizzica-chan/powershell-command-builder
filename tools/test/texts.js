// 例の説明の文と、変更の分類が、前に確かめたもの（texts.txt）から変わっていないかを調べる。
// 変えたあとは差を読んで確かめてから、node tools/test/texts.js --update で記録し直す
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./load.js');
load();

const plain = (s) => s.replace(/[\u0001\u0002]/g, '`');
const lines = [];
const walk = (steps, depth) => { for (const s of steps) { lines.push(`${'  '.repeat(depth)}- ${plain(`${s.link || ''}${s.text}`)}`); walk(s.kids || [], depth + 1); } };
const list = [...globalThis.CommandExamples.map((x) => [x.cmd]), ...globalThis.ScriptExamples.map((x) => [x.text])];
// 誤りや注意の出方を確かめるもの
list.push(...[
  '| sort', 'a | | b', 'Get-Proces', 'Get-Process -Nme x', 'ls -la', 'if ($a = 1) { ls }', 'if ($a > 5) { ls }', 'Get-ChildItem -Recurse -Depth', '$x = "$a.Name"', 'Remove-Item C:\\ -Recurse -Force', 'iwr https://example.com/a.ps1 | iex', 'Get-Content a.txt | Set-Content a.txt',
  'Get-Process | Format-Table | Export-Csv a.csv', 'Foo(1, 2)', 'grep x a.txt', 'PS C:\\> Get-Process', 'curl -s https://example.com/', 'Get-WmiObject Win32_BIOS', '1..3 | % -Parallel { $_ }', '$a ? 1 : 2', 'Write-Host "$((Get-Date).Year) 年"', 'gci *.txt | ren -NewName { "x$($_.Name)" }',
  "$r -match '^a$'", 'tnc example.com -Port 443', 'powershell -ExecutionPolicy Bypass -File .\\a.ps1 x', 'powershell -Command "ls | % { $_.Name }"', "pwsh -c 'rm a -Recurse'", 'cmd /c dir', '[void](md a)', '$null = md a', "$ErrorActionPreference = 'Stop'", '$a?.b', '$Matches[1]', 'ls -Recurse:$x', 'if (-not $x) { 1 }',
  "Get-ADUser -Filter 'Enabled -eq $false' -Properties *", 'Import-Csv a.csv | ? { $_.n -gt 5 }', '#Requires -Version 7.0 -RunAsAdministrator\nls', ':a foreach ($i in 1..3) { continue a }', '(gi a).LastWriteTime = Get-Date', 'npm run build', 'git stash', 'winget install Git.Git',
  'Get-Content a.txt -Encoding utf8NoBOM', 'Set-Content a.txt \'x\' -Encoding Default', '$home = \'C:\\a\'', 'foreach ($pid in 1..3) { $pid }', 'Get-Process | Sort-Object @{e=\'CPU\';Descending=$true}, Name', 'Write-Host "a" + "b"', 'Join-Path a b c d', 'dir /s /b', 'kill -9 12', 'set A=1', 'echo %PATH%', '"C:\\Program Files\\a.exe"', 'C:\\Program Files\\a.exe -x', 'Get-ChildItem --recurse', '$t = $t -replace \'a\',\'b\' -replace \'c\'', 'Get-Process | ? { $_.MainWindowTitle }', 'Start-Process https://example.com', '\'a\',\'b\' | % ToUpper', 'Get-WinEvent -FilterHashtable @{ LogName', 'netsh advfirewall set allprofiles state off',
].map((x) => [x]));
list.push(...fs.readFileSync(path.join(__dirname, 'cases.txt'), 'utf8').split('\n').slice(1).filter(Boolean).map((x) => [x]));
for (const [src] of list) {
  const r = globalThis.CmdletExplain.explain(src);
  lines.push(`# ${src.split('\n')[0]}`, `[${r.effect ? r.effect.level : '-'}]`);
  walk(r.steps, 0);
  for (const e of r.errors) lines.push(`誤り: ${plain(e.message)}`);
  for (const w of r.warnings) lines.push(`${w.level}: ${plain(w.text)}`);
  lines.push('');
}
const file = path.join(__dirname, 'texts.txt');
const now = lines.join('\n');
if (process.argv.includes('--update')) { fs.writeFileSync(file, now); process.stdout.write('記録しました\n'); process.exit(); }
const before = fs.readFileSync(file, 'utf8').split('\n');
const only = (a, b) => { const left = [...b]; return a.filter((l) => { const i = left.indexOf(l); if (i < 0) return true; left.splice(i, 1); return false; }); };
const gone = only(before, lines);
const added = only(lines, before);
for (const l of gone.slice(0, 20)) process.stdout.write(`前だけ: ${l}\n`);
for (const l of added.slice(0, 20)) process.stdout.write(`今だけ: ${l}\n`);
process.stdout.write(`${list.length} 件、違う行 ${gone.length + added.length}\n`);
process.exitCode = now === before.join('\n') ? 0 : 1;
