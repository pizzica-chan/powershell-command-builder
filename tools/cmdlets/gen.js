/*
 * コマンドの引数の表（cmdlets-data.js）を作る。
 *
 * 使い方: node tools/cmdlets/gen.js <meta7.json> <PowerShell-Docs> <PSScriptAnalyzer>
 *   meta7.json         reflect.ps1 で、本物の PowerShell 7 から書き出したもの
 *   PowerShell-Docs    https://github.com/MicrosoftDocs/PowerShell-Docs
 *   PSScriptAnalyzer   https://github.com/PowerShell/PSScriptAnalyzer（Windows PowerShell 5.1 の引数の一覧が入っている）
 *
 * 使うのは、名前、型、書ける順番、値の候補だけ。公式の説明の文は使っていない
 */
'use strict';
const fs = require('fs');
const path = require('path');

const [metaFile, docsDir, pssaDir] = process.argv.slice(2);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));

const COMMON = new Set('Verbose Debug ErrorAction WarningAction InformationAction ProgressAction ErrorVariable WarningVariable InformationVariable OutVariable OutBuffer PipelineVariable'.split(' '));
// Windows のモジュールのうち、入れるもの
const MODULES = 'NetTCPIP NetAdapter DnsClient netsecurity SmbShare ScheduledTasks Storage Defender Appx Dism PrintManagement BitLocker BitsTransfer PnpDevice NetConnection International VpnClient PKI WindowsUpdate ServerManager TrustedPlatformModule SecureBoot PackageManagement PowerShellGet NetDiagnostics Microsoft.PowerShell.Archive'.split(' ');

// Required の欄。ConnectionURI は WSMan: ドライブのときだけの引数なので、いつも必須とはしない（呼び出し側で外す）。
// 「True (A, B), False (C)」のように、引数の組ごとに違うことがある
function required(text, set) {
  for (const [, yes, sets] of text.matchAll(/(True|False)\s*\(([^)]*)\)/gi)) if (sets.split(/,\s*/).includes(set)) return /^t/i.test(yes);
  return /^True/i.test(text) && !text.includes('(');
}

/** name → { module, five, seven, def, params: { name → { type, aliases, sets: { set → { pos, m, vp } }, values, five, seven } } } */
const all = new Map();
const lower = new Map();
function cmdOf(name, module) {
  const key = name.toLowerCase();
  if (!lower.has(key)) { lower.set(key, name); all.set(name, { module, five: false, seven: false, def: '', win: true, params: {} }); }
  return all.get(lower.get(key));
}
function paramOf(c, name) {
  const key = Object.keys(c.params).find((k) => k.toLowerCase() === name.toLowerCase()) || name;
  return (c.params[key] = c.params[key] || { type: '', aliases: [], sets: null, values: [], five: false, seven: false });
}

// ---------- 本物の PowerShell 7 ----------

const meta = readJson(metaFile);
for (const [name, x] of Object.entries(meta.cmds)) {
  if (!/^[A-Za-z]+-[A-Za-z0-9]+$/.test(name)) continue;
  const c = cmdOf(name, x.module);
  c.seven = true;
  c.win = false;
  c.def = x.def || '';
  for (const [p, v] of Object.entries(x.params)) {
    if (COMMON.has(p)) continue;
    const q = paramOf(c, p);
    Object.assign(q, { type: v.type, aliases: [].concat(v.aliases || []), sets: Object.fromEntries(Object.entries(v.sets).map(([k, s]) => [k, { pos: s.pos, m: s.m, vp: s.vp, vr: s.vr }])), values: [].concat(v.values || []), seven: true });
  }
}

// ---------- 公式の文書（引数ごとの表） ----------

function readDoc(file, version) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const title = (/^title: (.+)$/m.exec(text) || [])[1];
  if (!title || !/^[A-Za-z]+-[A-Za-z0-9]+$/.test(title)) return;
  const module = (/^Module Name: (.+)$/m.exec(text) || [])[1] || '';
  const c = cmdOf(title, module);
  const before = c[version];
  c[version] = true;
  const syntax = (/^## SYNTAX\n([\s\S]*?)^## /m.exec(text) || [])[1] || '';
  const def = (/^### (.+?) \(Default\)/m.exec(syntax) || [])[1];
  if (!c.def && def && def !== '__AllParameterSets') c.def = def;
  const names = [...syntax.matchAll(/^### (.+?)(?: \(Default\))?$/gm)].map((m) => m[1]);
  for (const m of text.matchAll(/^### -([\w]+)[^\n]*\n([\s\S]*?)(?=^### |^## |$(?![\s\S]))/gm)) {
    const name = m[1];
    if (COMMON.has(name)) continue;
    const q = paramOf(c, name);
    q[version] = true;
    const blocks = [...m[2].matchAll(/^```yaml\n([\s\S]*?)^```/gm)].map((b) => b[1]);
    if (q.sets && version === 'five' && before) continue;
    if (q.sets && c.seven && !c.win && version === 'seven') continue; // 本物から取ったものを優先する
    const sets = q.sets && !q.fromReal ? q.sets : {};
    for (const b of blocks) {
      const f = (k) => ((new RegExp(`^${k}:[ \\t]*(.*)$`, 'm').exec(b) || [])[1] || '').trim();
      if (!q.type) q.type = f('Type').replace(/^<|>$/g, '');
      for (const a of f('Aliases').split(/,\s*/)) if (a && a !== 'none' && a !== 'None' && !q.aliases.includes(a)) q.aliases.push(a);
      const vals = f('Accepted values').split(/,\s*/).filter((x) => x && !/\s/.test(x));
      if (vals.length && !q.values.length) q.values = vals;
      const pos = /^\d+$/.test(f('Position')) ? Number(f('Position')) : -1;
      for (const s of f('Parameter Sets').split(/,\s*/)) {
        const key = !s || s === '(All)' ? '__AllParameterSets' : s;
        if (!sets[key]) sets[key] = { pos, m: name !== 'ConnectionURI' && required(f('Required'), s), vp: /ByValue/.test(f('Accept pipeline input')) };
      }
    }
    if (Object.keys(sets).length) q.sets = sets;
  }
  c.setNames = [...new Set([...(c.setNames || []), ...names])];
}
const DOCS = { seven: '7.6', five: '5.1' };
for (const [version, dir] of Object.entries(DOCS)) {
  const base = path.join(docsDir, 'reference', dir);
  for (const mod of fs.readdirSync(base)) {
    if (/ISE|Workflow|Operation\.Validation|PSDiagnostics|ODataUtils/.test(mod)) continue;
    const d = path.join(base, mod);
    if (fs.statSync(d).isDirectory()) for (const f of fs.readdirSync(d)) if (f.endsWith('.md')) readDoc(path.join(d, f), version);
  }
}

// ---------- Windows PowerShell 5.1 の一覧 ----------

const PROFILES = path.join(pssaDir, 'PSCompatibilityCollector', 'profiles');
const five = readJson(path.join(PROFILES, 'win-8_x64_10.0.17763.0_5.1.17763.316_x64_4.0.30319.42000_framework.json')).Runtime.Modules;
const seven = readJson(path.join(PROFILES, 'win-8_x64_10.0.17763.0_7.0.0_x64_3.1.2_core.json')).Runtime.Modules;
const aliases5 = {};
for (const [name, versions] of Object.entries(five)) {
  const m = Object.values(versions)[0];
  const inside = MODULES.includes(name);
  if (inside || /^(?:Microsoft\.PowerShell|CimCmdlets)/.test(name)) Object.assign(aliases5, m.Aliases || {});
  const in7 = seven[name] ? { ...Object.values(seven[name])[0].Cmdlets, ...Object.values(seven[name])[0].Functions } : {};
  for (const [cn, x] of Object.entries({ ...m.Cmdlets, ...m.Functions })) {
    if (!/^[A-Z][A-Za-z]+-[A-Za-z0-9]+$/.test(cn)) continue;
    const known = lower.has(cn.toLowerCase());
    if (!inside && !known) continue;
    const c = cmdOf(cn, name);
    c.five = true;
    if (inside && !c.seven && in7[cn]) c.seven = true;
    if (!c.def) c.def = x.DefaultParameterSet || '';
    const back = {};
    for (const [a, p] of Object.entries(x.ParameterAliases || {})) (back[p] = back[p] || []).push(a);
    for (const [pn, v] of Object.entries(x.Parameters || {})) {
      if (COMMON.has(pn) || /^(?:UseTransaction)$/.test(pn)) continue;
      const q = paramOf(c, pn);
      q.five = true;
      if (inside && in7[cn] && in7[cn].Parameters && in7[cn].Parameters[pn]) q.seven = true;
      if (!q.type) q.type = v.Type;
      for (const a of back[pn] || []) if (!q.aliases.some((b) => b.toLowerCase() === a.toLowerCase())) q.aliases.push(a);
      if (!q.sets) q.sets = Object.fromEntries(Object.entries(v.ParameterSets || { __AllParameterSets: { Position: -1 } }).map(([k, s]) => [k, { pos: s.Position === undefined ? 0 : Math.max(-1, s.Position), m: (s.Flags || []).includes('Mandatory'), vp: (s.Flags || []).includes('ValueFromPipeline') }]));
    }
  }
}

// ---------- 手で書いた分（extra.txt） ----------

let mod = '';
const choices = {};
for (const l of fs.readFileSync(path.join(__dirname, 'extra.txt'), 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('#')) continue;
  const [mark, ...rest] = l.split(' ');
  if (mark === '@') { mod = rest[0]; continue; }
  if (mark === '?') { choices[rest[0]] = rest.slice(1); continue; }
  if (mark === '%') {
    const q = (all.get(rest[0]) || { params: {} }).params[rest[1]];
    if (!q) continue; // その版にない引数
    q.values = rest.slice(2);
    continue;
  }
  if (mark === '=') {
    const [, pos, must, pipe] = /^(\d+)(!?)(~?)$/.exec(rest[2]);
    const q = (all.get(rest[0]) || { params: {} }).params[rest[1]];
    if (!q) throw new Error(`引数がありません: ${l}`);
    q.sets = q.sets && !q.sets.__AllParameterSets ? q.sets : { __AllParameterSets: { pos: -1 } };
    for (const v of Object.values(q.sets)) Object.assign(v, { pos: Number(pos), m: v.m || Boolean(must), vp: v.vp || Boolean(pipe) });
    continue;
  }
  const fresh = !all.has(mark);
  const c = cmdOf(mark, mod);
  if (fresh) { c.five = c.seven = true; c.lines = 0; }
  const set = `Set${++c.lines}`;
  let pos = 0;
  for (const m of l.slice(mark.length).matchAll(/(\[?)(\[)?-(\w+)(\])?(?: <([^>]+?)(~?)>)?/g)) {
    const [, open, inner, pn, close, type, pipe] = m;
    const named = !type || !close; // [-Name] <型> と [[-Name] <型>] は、順番で書ける
    const q = paramOf(c, pn);
    q.five = q.seven = true;
    q.type = type || 'switch';
    if (choices[type]) q.values = choices[type];
    q.sets = { ...q.sets, [set]: { pos: named ? -1 : pos++, m: named ? !open : !inner, vp: Boolean(pipe) } };
  }
  if (c.lines === 1) c.def = set;
}
// どの組でも同じなら、まとめる
for (const c of all.values()) {
  if (!c.lines) continue;
  for (const q of Object.values(c.params)) {
    const l = Object.values(q.sets);
    if (l.length === c.lines && l.every((x) => JSON.stringify(x) === JSON.stringify(l[0]))) q.sets = { __AllParameterSets: l[0] };
  }
}

// ---------- 書き出す ----------

const SHORT = [
  [/^System\.Management\.Automation\.SwitchParameter$|^switch$/i, 'S'], [/^System\.String$|^string$/i, ''], [/^System\.U?Int(?:16|32|64)$|^System\.(?:Double|Byte|Single|Decimal)$/, 'n'],
  [/^System\.Management\.Automation\.ScriptBlock$/, 'b'], [/^System\.Collections\.(?:Hashtable|IDictionary)$/, 'h'], [/^System\.DateTime$/, 'd'], [/^System\.TimeSpan$/, 't'],
  [/^(?:Int32)$/, 'n'], [/^Hashtable$/, 'h'], [/^DateTime$/, 'd'], [/^TimeSpan$/, 't'], [/^Boolean$/, 'B'],
  [/^System\.Boolean$/, 'B'], [/PSCredential$/, 'c'], [/^System\.(?:Object|Management\.Automation\.PSObject)$/, 'o'], [/^System\.Uri$/, 'u'], [/^System\.Text\.Encoding$|Encoding$/, 'e'], [/SecureString$/, 'z'],
];
function typeOf(t) {
  let s = (t || '').replace(/^System\.Nullable`1\[\[?([\w.+]+).*$/, '$1').replace(/`\d.*$/, '');
  const list = /\[\]$/.test(s);
  if (list) s = s.slice(0, -2);
  const hit = SHORT.find(([re]) => re.test(s));
  return `${hit ? hit[1] : s.split(/[.+]/).pop()}${list ? '[]' : ''}`;
}
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const out = [];
let count = 0;
for (const name of [...all.keys()].sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1))) {
  const c = all.get(name);
  const sets = [...new Set(Object.values(c.params).flatMap((p) => Object.keys(p.sets || {})))].filter((s) => s !== '__AllParameterSets');
  sets.sort((a, b) => (b === c.def) - (a === c.def));
  const letter = (s) => (s === '__AllParameterSets' ? '*' : LETTERS[sets.indexOf(s)]);
  const list = [];
  let should = false;
  for (const [pn, p] of Object.entries(c.params)) {
    if (pn === 'WhatIf') { should = true; continue; }
    if (pn === 'Confirm' && c.params.WhatIf) continue;
    const spec = Object.entries(p.sets || { __AllParameterSets: { pos: -1 } }).filter(([s]) => s === '__AllParameterSets' || sets.includes(s)).map(([s, v]) => `${letter(s)}${v.pos >= 0 ? v.pos : ''}${v.m ? '!' : ''}${v.vp ? '~' : ''}${v.vr ? '+' : ''}`).join('');
    // ファイルの場所が決めて足す引数で、7 で増えたもの
    const only = pn === 'FollowSymlink' ? '7' : c.five && c.seven ? (p.five && p.seven ? '' : p.five ? '5' : p.seven ? '7' : '') : '';
    const f = [pn, typeOf(p.type), spec === '*' ? '' : spec, p.aliases.filter((a) => a.toLowerCase() !== pn.toLowerCase()).join(' '), p.values.length > 60 ? '' : p.values.join(' '), only];
    while (f.length > 1 && f[f.length - 1] === '') f.pop();
    list.push(f.join('|'));
  }
  const module = c.module.replace(/^Microsoft\.PowerShell\./, 'M.');
  out.push(`${JSON.stringify(name)}: ${JSON.stringify([module, `${c.five ? '5' : ''}${c.seven ? '7' : ''}${c.win ? 'w' : ''}${should ? 's' : ''}`, sets.length, list.join(',')])},`);
  count++;
}
const al = {};
const note = (name, to, version) => { const k = name.toLowerCase(); al[k] = al[k] || { to }; al[k][version] = true; };
for (const [k, v] of Object.entries(aliases5)) note(k, v, 'five');
// aliases7.txt は、PowerShell 7 のソースから取り出した、はじめからある別名（Windows だけのものも入っている）
for (const l of fs.readFileSync(path.join(__dirname, 'aliases7.txt'), 'utf8').trim().split('\n')) note(l.split(' ')[0], l.split(' ')[1], 'seven');
for (const [k, v] of Object.entries(meta.aliases)) note(k, v, 'seven');
const aliasText = Object.entries(al).filter(([, v]) => v.to).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k} ${v.to}${v.five && v.seven ? '' : v.five ? ' 5' : ' 7'}`).join(',');
fs.writeFileSync(path.join(__dirname, '..', '..', 'cmdlets-data.js'), `/*
 * コマンドの引数の表。tools/cmdlets/gen.js で作るので、手では直さない。
 *   名前: [モジュール（M. は Microsoft.PowerShell.）, 使える版（5、7、w は Windows だけ、s は -WhatIf と -Confirm が使える）, 引数の組の数, 引数の一覧]
 *   引数は「名前|型|組と順番|別名|値の候補|使える版」。
 *   型は、S がスイッチ、空が文字列、n が数、b がスクリプトブロック、h がハッシュテーブル、d が日時、t が時間、B が真偽、c が資格情報、o が何でも、u が URL、e が文字コード、z が暗号化した文字列。[] は、いくつも書ける
 *   組は、* がどの組でも、a からが組の番号（a が既定。z の次は A）。数字は名前を省いたときの順番、! は必ず要る、~ はパイプで受け取れる、+ は残りの値をすべて受け取る
 */
(function (root) {
  'use strict';
  root.CmdletAliases = ${JSON.stringify(aliasText)};
  root.CmdletData = {
${out.join('\n')}
  };
}(typeof window === 'undefined' ? globalThis : window));
`);
console.log(count, 'コマンド', Object.keys(al).length, '別名');
