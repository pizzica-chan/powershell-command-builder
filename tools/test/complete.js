/*
 * Tab キーでの補完（complete.js）を確かめる。
 * 1. 決まった書きかけで、出る候補と、入れたあとの文字列を、書いてある答えと比べる
 * 2. 辞書のすべてのコマンドで、出した候補を入れると、そのコマンドの引数や値として読めるかを調べる
 * 3. cases.txt と例のスクリプトの、どの位置で押しても止まらず、候補が打った文字に合っているかを調べる
 * 4. 長いスクリプトの終わりで、すぐに候補が出るかを調べる
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { load } = require('./load.js');
load();
const { CommandComplete: C, CmdletAnalyze, CmdletBind, CmdletDict } = globalThis;

let bad = 0;
const LIMIT = 30; // 見せる数
let count = 0;
const is = (what, got, want) => {
  count++;
  if (JSON.stringify(got) === JSON.stringify(want)) return;
  if (bad++ < LIMIT) console.log(`違う: ${what}\n  結果   ${JSON.stringify(got)}\n  正しくは ${JSON.stringify(want)}`);
};
// ^ がカーソル。なければ終わり
function at(text) {
  const k = text.includes('^') ? text.indexOf('^') : text.length;
  const src = text.replace('^', '');
  return { src, k, r: C.complete(src, k) };
}
const names = (text, n = 99) => at(text).r.items.slice(0, n).map((x) => x.text);
const note = (text) => at(text).r.note.replace(/[\u0001\u0002]/g, '');
// はじめの候補を入れたあと
function first(text) {
  const { src, r } = at(text);
  const [x] = r.items;
  return x ? src.slice(0, r.start) + x.text + x.tail + src.slice(r.end) : null;
}

// ---------- 1 ----------

const TOOL = "function My-Tool { param([ValidateSet('one','two')][string]$Kind = 'one', [switch]$Fast, [int]$Count) }\n";
for (const [text, want] of [
  // 構文の言葉は、書ける所だけ
  ['if ($a) { b }\nel', ['elseif', 'else', 'elu']], ['if ($a) { b } # c\n\nel', ['elseif', 'else', 'elu']], ['if ($a) { b };el', ['elu']], ['if ($a) { b } else { c }\nel', ['elu']], ['el', ['elu']], ['EL', ['elu']],
  ['try { a }\n', ['catch', 'finally']], ['try { a } c', ['catch']], ['try { a } catch { b }\nfin', ['finally', ...names('fin')]], ['try { a } finally { b }\nfin', names('fin')],
  ['do { a } w', ['while']], ['do { a }\n', ['while', 'until']], ['foreach ($x ', ['in']], ['foreach ($x i', ['in']], ['switch ($x) { d', ['default']], ['using m', ['module']],
  ['param', ['param(']], ['Get-Date\nparam', []], ['function F { para^ }', ['param(']], ['while (1) { br^ }', ['break']], ['gci | thro', []], ['if ($a) { b } thro', ['throw']],
  // 作った関数と、その引数
  [`${TOOL}my-`, ['My-Tool']], [`${TOOL}my-tool -`, ['-Kind', '-Fast', '-Count']], [`${TOOL}My-Tool -Fast -k`, ['-Kind']], [`${TOOL}My-Tool -Kind `, ['one', 'two']], [`${TOOL}My-Tool -Kind 't`, ['two']], [`${TOOL}My-Tool -Kind:t`, ['two']], [`${TOOL}My-Tool t`, ['two']],
  [`${TOOL}My-Tool `, ['one', 'two', '-Kind', '-Fast', '-Count']], ['function F([string]$Path) { }\nF -P', ['-Path']], ['function G { Zz^ }\nfunction Zz-A { }', ['Zz-A']], ['Zz^\nfunction Zz-A { }', []], ['function G { function Zz-A { } }\nZz', []],
  ['& { function Zz-A { } }\nZz', []], ['1 | % { function Zz-A { } }\nZz', ['Zz-A']], ["# function Zz-A { }\n'function Zz-B { }'\n@'\nfunction Zz-C { }\n'@\nZz", []],
  // 共通の引数は、[CmdletBinding()] か [Parameter()] を付けた関数だけ
  ['function F { [CmdletBinding()] param($Abc) }\nF -Verb', ['-Verbose']], ['function F([Parameter(Mandatory)]$Abc) { }\nF -ErrorA', ['-ErrorAction']], ['function F($Abc) { }\nF -Verb', []], ['function F { [CmdletBinding()] param($Abc) }\nF ', ['-Abc']], ['function F { [CmdletBinding()] param($Abc) }\nF -Wh', []],
  ['function F { [CmdletBinding(SupportsShouldProcess)] param($Abc) }\nF -Wh', ['-WhatIf']], ['function F { [CmdletBinding()] param($Abc) }\nF -ErrorAction Sto', ['Stop']],
  // 別の名前と、順番を書いた引数
  ["function F([Alias('Zz')][ValidateSet('a1')]$Abc) { }\nF -Zz ", ['a1']], ["function F([Parameter(Position=1)][ValidateSet('a1')]$A, [Parameter(Position=0)][ValidateSet('b1')]$B) { }\nF ", ['b1', '-A', '-B']], ["function F([Parameter(Position=0)]$A, [ValidateSet('b1')]$B) { }\nF x b", []],
  ['function global:Zz-A { }\nZz', ['Zz-A']], ['function G { function script:Zz-A { } }\nZz', ['Zz-A']], ['. { function Zz-A { } }\nZz', ['Zz-A']],
  ['[CmdletBinding()]\npara', ['param(']], ['function F {\n  [CmdletBinding()]\n  para^\n}', ['param(']], ['switch -W', ['-Wildcard']], ['gci --% -Rec', []],
  // 前の行で変数に入れたものから、中身の種類を決める
  ['$z = gci\n$z | % { $_.FullN^ }', ['FullName']], ['$z = gci\n$z | sort FullN', ['FullName']], ['$z = gci\nforeach ($f in $z) { $f.FullN^ }', ['FullName']], ['$z = gci\nforeach ($f in $z) { $f | select FullN^ }', ['FullName']], ['$y = gci\n$z = $y\nif ($z) { a } else { $z.FullN^ }', ['FullName']],
  ['if ($a) { $z = gci }\nfunction F { $z | % { $_.FullN^ } }', ['FullName']], ['try { a } catch { $_.Exc^ }', ['Exception']], ['$c = "Remove-Item"\n& $c x -Rec', ['-Recurse']], ['gci | % { $n = $_\n $n.FullN^ }', ['FullName']],
  // 中身の種類は、別のスコープや、選んだ項目、型、動かないかもしれない { } まで見る
  ['$z = gci; function F { $z = gps }; $z | sort F', ['FullName']], ['$z = gci; & { $z = gps }; $z | sort F', ['FullName']], ['$z = gci; . { $z = gps }; $z | sort CP', ['CPU']], ['function F { $script:z = gps }; $z | sort CP', ['CPU']],
  ['$z = gci | select Name; $z | sort -Property ', ['Name']], ["gci | select Name, @{ n = 'My Size'; e = { 1 } } | sort -Property ", ['Name', "'My Size'"]], ['gci | select Name, Last* | sort -Property L', ['LastWriteTime', 'LastAccessTime']], ['gci | select * -ExcludeProperty FullName | sort -Property F', []],
  ['gci -Name | sort -Property ', ['Length']], ['[string]$z = gci; $z.Pad', ['PadLeft(', 'PadRight(']], ['[string]$z = 1; $z = gci; $z.F', []], ['param([string]$z) $z.PadL', ['PadLeft(']], ['param($z = (gci)) $z.FullN', ['FullName']],
  ['if ($c) { $z = gps } else { $z = gci }; $z | sort -Property C', ['CPU', 'Company', 'CreationTime']], ['$z = gsv; if ($c) { $z = gps } else { $z = gci }; $z.D', ['Directory', 'DirectoryName']], ['$z = gsv; if ($c) { $z = gps }; $z.D', ['DisplayName', 'DependentServices']], ['if ($c) { $z = gps; $z.D^ } else { $z = gci }', []],
  ['$z = gps; Remove-Variable z; $z.C', []], ['$z = gps; Clear-Variable -Name z; $z.C', []], ['$z = gps; $z[0].CP', ['CPU']], ['Set-Variable z (gps); $z.CP', ['CPU']], ['New-Variable -Name z -Value (gps); $z.CP', ['CPU']], ['$y, $z = (gci), (gps); $z.CP', ['CPU']], ['$z = @(); $z += gps; $z.CP', ['CPU']],
  ['$z = [pscustomobject]@{ Name = 1; Size = 2 }; $z.', ['Name', 'Size']], ['$z = @{ Aa = 1 }; $z.A', ['Aa', 'Add(']], ["gci | select -Property 'FullN^'", ['FullName']], ['gci | select -Property "FullN', ['FullName']], ['gci | select -Property "$a F', []],
  // 種類が分からないときは、何にでも使えるものだけ。打ち始めたら、文字列のものも出す
  ['$z = Get-Something; $z.', ['ToString(']], ['$z = Get-Something; $z.PadL', ['PadLeft(']], ['$z = Get-Content a -Encoding UTF8; $z.Len', ['Length']],
  // 別名は、付けたあとだけ。関数より先に働く
  ['Set-Alias zz Get-ChildItem\nz', ['zz']], ['z^\nSet-Alias zz Get-ChildItem', []], ['function F { Set-Alias zz Get-ChildItem }\nz', []], ['Set-Alias zz Get-ChildItem\nzz -Rec', ['-Recurse']], ['function gi { }\nfunction Zz-A($Abc) { }\nSet-Alias zz Zz-A\nzz -', ['-Abc']], ['New-Alias -Value Get-Item -Name zz; z', ['zz']],
  // 変数。コメントや文字列の中の名前は出さない
  ["# $zz1\n'$zz2'\n\"$zz3\"\n@\"\n$zz4\n\"@\n$zz", []], ['$zz1 = 1\n$ZZ', ['$zz1']], ['$zz1 = 1\n"a $zz^: b"', ['${zz1}']], ['$zz1 = 1\n"a ${zz^}b"', ['${zz1}']], ["$zz1 = 1\n'$zz", []], ['${zz a} = 1\n$zz', ['${zz a}']], ['${zz a} = 1\n${zz', ['${zz a}']],
  ['$zz1 = 1\nfunction F { $script:zz^ }', ['$script:zz1']], ['$script:zz1 = 1\nfunction F { $zz^ }', ['$script:zz1']], ['function F { $zz1 = 1 }\n$zz', []], ['function F($zz1) { $zz^ }', ['$zz1']], ['$zz1 = @{}\nGet-Item @z', ['@zz1']], ['$env:COMPUTERN', ['$env:COMPUTERNAME']], ['"$env:COMPUTERN^"', ['$env:COMPUTERNAME']], ['$scr', ['$script:']], ['$env:ZZ_A = 1\n$env:zz', ['$env:ZZ_A']],
  // 演算子
  ['if ($a -and -n', ['-not']], ['$a -ma', ['-match']], ['$a -cma', ['-cmatch']], ['gci | where { $_.Length -g^ }', ['-gt', '-ge']],
  // コマンドの中
  ['Get-ChildItem -Rec', ['-Recurse']], ['Get-ChildItem `\n  -Rec', ['-Recurse']], ['Get-ChildItem -Path (gi a) -Rec', ['-Recurse']], ['Get-ChildItem |\n  Sort-O', ['Sort-Object']], ['"$(Get-ChildI^)"', ['Get-ChildItem']], ['$x = @(Get-ChildI^)', ['Get-ChildItem']], ['$h = @{ a = Get-ChildI^ }', ['Get-ChildItem']],
  ['gci | % { $_.FullN^ }', ['FullName']], ['$f = Get-Item a\n$f.FullN', ['FullName']], ['foreach ($f in gci) { $f.FullN^ }', ['FullName']], ['class A { [void] Go() { Get-ChildI^ } }', ['Get-ChildItem']],
  // 候補を出さない所
  ['# Get-Ch', []], ['<# Get-Ch^ #>', []], ["'Get-Ch", []], ['ls) ', []], ['ls) Get', []], ['a } Get', []], ['(ls) ', []], ['(ls) Get', []], ['(ls)', []], ['$a = 1 Get', []], ['if ($a) ', []], ['function Get', []], ['param([str', []], ['@{ na^ }', []],
]) is(text, names(text), want);
is('値の所に param は出さない', names('$x = par').includes('param('), false);
for (const [text, want] of [
  ['ls) ', 'この ) に対応する ( がありません'], ['a } Get', 'この } に対応する { がありません'], ['(ls)', ') のすぐ後ろです'], ['(ls) ', 'ここで文は終わっています'], ['(ls) Get', 'ここで文は終わっています'], ['if ($a) ', 'if の続きの { } を書く所です'], ['foreach ($x in $y) Get', 'foreach の続きの { }'], ['try { a } Get', 'try { } のあとには、catch { }'], ['$a -eq ', '値を書く所です'], ['# a', 'コメントの中'],
]) is(`${text} の知らせ`, note(text).startsWith(want), true);
for (const [text, want] of [
  ['Get-Ch^ildItem x', 'Get-ChildItem  x'], [`${TOOL}My-Tool -Kind 't^'`, `${TOOL}My-Tool -Kind 'two'`], ['Get-Content a -Encoding "utf8N', 'Get-Content a -Encoding "utf8NoBOM" '], ['$env:COMP^UTERNAME', '$env:COMPUTERNAME'], ['$zz1 = 1; ${z^z1}', '$zz1 = 1; ${zz1}'], ['gci | sort Full^Name', 'gci | sort FullName'],
]) is(`${text} に入れる`, first(text), want);

// ---------- 2 ----------

const ps = (src) => CmdletAnalyze.analyze(src).commands[0];
for (const name of new Set([...CmdletBind.names(), ...[...CmdletDict.INFO.values()].map((x) => x.name)])) {
  is(`${name} の名前`, names(name.slice(0, -1)).some((x) => x.toLowerCase() === name.toLowerCase()), true);
  const src = `${name} -`;
  const items = C.complete(src, src.length).items;
  const spec = CmdletBind.specOf(name);
  if (!spec) continue;
  is(`${name} の引数の数`, items.length, spec.params.length);
  for (const x of items) {
    const p = spec.params.find((y) => `-${y.name}` === x.text);
    const bound = (s) => ps(s).bind.bound.find((b) => b.param && b.param.name === p.name);
    const b = p && bound(`${name} ${x.text}${x.tail}${p.sw ? '' : 'x'}`);
    is(`${name} に ${x.text} を入れる`, Boolean(b && (p.sw || b.value)), true);
    if (!p || p.sw) continue;
    const before = `${name} ${x.text} `;
    for (const v of C.complete(before, before.length).items) {
      const full = before + v.text;
      const c = bound(full);
      is(`${full}`, c && c.value ? full.slice(c.value.start, c.value.end) : '', v.text);
    }
  }
}

// ---------- 3 ----------

const lines = fs.readFileSync(path.join(__dirname, 'cases.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('//'));
let presses = 0;
function every(src, step) {
  for (let k = 0; k <= src.length; k += step) {
    presses++;
    let r;
    try { r = C.complete(src, k); } catch (e) { is(`${src.slice(0, k)}^${src.slice(k)}`, e.stack.split('\n').slice(0, 2).join(' '), '止まらない'); continue; }
    const typed = src.slice(r.start, k);
    if (r.start > k || r.end < k || r.prefix !== typed || (r.items.length ? r.common.slice(0, typed.length) !== typed && r.common.toLowerCase().slice(0, typed.length) !== typed.toLowerCase() : !r.note)) is(`${src.slice(Math.max(0, k - 80), k)}^${src.slice(k, k + 20)}`, [r.start, k, r.end, r.prefix, r.common, r.note], '打った文字に合う');
  }
}
for (const l of lines) every(l.replace(/\\n/g, '\n'), 3);
for (const x of globalThis.ScriptExamples) every(x.text, 17);

// ---------- 4 ----------

// 決めた時間（ミリ秒）のうちに出るか。遅い機械でも落ちないように、余裕を持たせる
const many = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
for (const [what, src, want] of [
  ['1 万行', `${many(10000, (k) => `$v${k} = Get-Item a${k}\n`)}Get-ChildItem -Rec`, '-Recurse'],
  ['2 万行の関数の中', `function F {\n${many(20000, (k) => `  Get-Item a${k}\n`)}  Get-ChildItem -Rec^\n}`, '-Recurse'],
  ['1 万行の if の中', `if ($a) {\n${many(10000, (k) => `  Get-Item a${k}\n`)}  Get-ChildItem -Rec^\n}`, '-Recurse'],
  ['5 千段のパイプライン', `gci${many(5000, () => ' |\n  where Name')} | Sort-Object -Desc`, '-Descending'],
  ['1 万行の ForEach-Object の中', `gci | % {\n${many(10000, (k) => `  Get-Item a${k}\n`)}  $_.FullN^\n}`, 'FullName'],
  ['1 万個の関数', `${many(10000, (k) => `function Do-Work${k}($Abc${k}) { }\n`)}Do-Work9999 -`, '-Abc9999'],
  ['1 万行の if の、else の中', `$z = gci\nif ($a) {\n${many(10000, (k) => `  Get-Item a${k}\n`)}} else {\n  $z.FullN^\n}`, 'FullName'],
  ['1 万個の代入', `${many(10000, (k) => `$z = Get-Item a${k}\n`)}$z | sort FullN`, 'FullName'],
  ['5 千行の @{ }', `$h = @{\n${many(5000, (k) => `  a${k} = 'x'\n`)}  b = Get-ChildItem -Rec^\n}`, '-Recurse'],
]) {
  const from = Date.now();
  const got = names(src);
  const ms = Date.now() - from;
  is(what, got, [want]);
  is(`${what}の時間（${ms} ミリ秒）`, ms < 2000, true);
  if (process.argv.includes('--time')) console.log(`${what} ${ms} ミリ秒`);
}

console.log(bad ? `違うもの ${bad} 件（${count} 件中）` : `${count} 件と、${presses} か所で、すべて同じ`);
process.exitCode = bad ? 1 : 0;
