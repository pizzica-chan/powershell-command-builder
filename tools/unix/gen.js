/*
 * Linux 版の辞書から、dict/unix.js（コマンドごとの短い説明と、変更が起きるか）を作る。
 *   node tools/unix/gen.js            隣のフォルダーの Linux 版から作り直す
 *   node tools/unix/gen.js --check    今のファイルが、作り直したものと同じかを調べる
 *
 * 変更が起きるかの決まりは、Linux 版の effect.js に関数で書いてある。ここでは、いろいろな引数とオプションを渡して、返ってきた答えだけを表にする。
 * 引数の中身によって答えが変わるものは、「場合による」にする
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(__dirname, '..', '..', 'dict', 'unix.js');
const FROM = ['linux-command-builder', 'Linux-Command-Builder'].map((d) => path.join(__dirname, '..', '..', '..', d)).find((d) => fs.existsSync(path.join(d, 'effect.js'))) || process.env.LINUX_APP;
if (!FROM) { process.stderr.write('隣のフォルダーに Linux 版がありません\n'); process.exit(1); }
require(path.join(FROM, 'tools/test/load.js'));
const { CommandDict, CommandEffect, CommandList } = globalThis;

// 引数の見本。どれでも同じ答えなら、引数の中身によらないとみなす
const ARGS = ['x', 'set', 'get', 'show', 'delete', 's/a/b/w f', 'k=v', 'of=f', 'off', 'add', 'POST', '+%F', '1', '/etc/x', 'https://a.b/c', 'SELECT 1', 'DROP TABLE t'];
// はじめの引数がこれなら、することがはっきりするかもしれないもの
const VERBS = 'status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export start stop restart reload create delete remove rm add set install uninstall update upgrade apply enable disable init build run push pull copy cp put write import attach detach up down allow deny reset clean purge'.split(' ');
const VALUES = ['x', '1', 'POST', 'GET', 'delete', 'DROP TABLE t', 'SELECT 1', 'k=v']; // - と /dev/null は、書き込まないことが分かっているので、使う側（unix-say.js）で外す
const RANK = { read: 0, shell: 1, maybe: 2, change: 3 };
const LETTER = { read: 'r', shell: 's', maybe: 'm', change: 'c', inner: 'n' };
const reword = (t) => t.replace(/ディレクトリ/g, 'フォルダー').replace(/(?<!仮想|その|ほかの)マシン/g, 'パソコン');
const quote = (t) => (/^[\w./:=+%-]+$/.test(t) ? t : `'${t}'`);

const known = new Map();
function effectOf(words) {
  const line = words.join(' ');
  if (!known.has(line)) {
    let level = 'maybe';
    try {
      CommandList.read(line, ({ commands }) => {
        const [c] = commands;
        if (!c) return;
        // エラーになって動かない書き方からは、何も分からない
        const r = c.dead ? null : CommandEffect.ofCommand(c);
        level = c.dead ? 'dead' : r === null ? 'inner' : r.level;
      }, false);
    } catch { level = 'maybe'; }
    known.set(line, level);
  }
  return known.get(line);
}
// 動かない書き方を除いて、答えをまとめる。どれも同じならその答え、違うものが混ざれば「場合による」にする
function all(list) {
  const got = [...new Set(list.map(effectOf))].filter((x) => x !== 'dead');
  if (!got.length) return null;
  if (got.length === 1) return got[0];
  return 'maybe';
}
// 名前だけのもの（dd の of=）と、-- で始まるものは、= で値をつなぐ
const join = (key, v) => (/^--|^\w/.test(key) ? [`${key}=${quote(v)}`] : [key, quote(v)]);
const valuesOf = (o) => (o.arg.choices ? o.arg.choices.map((c) => c.value) : VALUES);
const TAILS = [[], ['x'], ['x', 'y']];
function lineOf(spec, names) {
  const base = names;
  const none = all([base]);
  const one = all(ARGS.map((x) => [...base, quote(x)]));
  const two = all([...ARGS.map((x) => [...base, quote(x), 'y']), ...ARGS.slice(0, 5).map((x) => [...base, 'y', quote(x)])]);
  const sure = [none, one, two].filter(Boolean);
  const normal = [0, 1, 2].map((n) => [none, one, two][n] || sure[0] || 'maybe');
  // 1 個のときに言葉で変わるなら、2 個でも変わりうる（nmcli radio off と nmcli radio wifi off）。試した言葉では、違いが出なかっただけ
  if (normal[1] === 'maybe' && RANK[normal[2]] < RANK.maybe) normal[2] = 'maybe';
  // オプションごとに、付けたときの答え（引数が 0 個、1 個、2 個のとき）。付けないときと違うものだけを残す
  const marks = new Map();
  const loose = [];
  for (const o of spec.optList) {
    const key = o.names[0];
    const forms = !o.arg ? [[key]] : valuesOf(o).map((v) => join(key, v));
    const few = forms.slice(0, 3).flatMap((f) => ARGS.map((x) => [...base, ...f, quote(x)]));
    const got = TAILS.map((t) => all([...forms.map((f) => [...base, ...f, ...t]), ...(t.length === 1 ? few : t.length === 2 ? few.map((x) => [...x, 'y']) : [])]));
    const full = got.map((g, k) => g || got.find(Boolean) || normal[k]);
    if (full.some((g, k) => g !== normal[k])) marks.set(o, full); else loose.push(o);
  }
  // 見るだけにするオプション（--dry-run など）は、ほかのオプションと一緒に書いても見るだけのときだけ、そう書く
  for (const [o, full] of marks) {
    if (!full.some((g, k) => RANK[g] < RANK[normal[k]])) continue;
    const spoiled = loose.some((p) => TAILS.some((t) => { const e = effectOf([...base, ...(o.arg ? join(o.names[0], valuesOf(o)[0]) : [o.names[0]]), ...(p.arg ? join(p.names[0], valuesOf(p)[0]) : [p.names[0]]), ...t]); return e !== 'dead' && RANK[e] > RANK[full[t.length]]; }));
    if (spoiled) marks.set(o, full.map((g) => (RANK[g] < 2 ? 'maybe' : g)));
  }
  const short = (l) => l.map((x) => LETTER[x]).join('').replace(/^(.)\1\1$/, '$1');
  // いつも変わるようになるものは、何が変わるかも書く
  const said = [...marks].filter(([o, l]) => short(l) === 'c' && o.desc).map(([o]) => `c:${o.names.join(' ')}=${reword(o.desc)}`);
  const verbs = { r: [], c: [] };
  if (normal[1] === 'maybe') for (const v of VERBS) { const l = LETTER[all([[...base, v], [...base, v, 'x'], [...base, v, 'x', 'y']])]; if (l && verbs[l] && (l === 'c') === (VERBS.indexOf(v) >= VERBS.indexOf('start')) && !(spec.subMap && spec.subMap.has(v))) verbs[l].push(v); }
  // 向きを変えるオプション（base64 の -d など）は、答えが同じでも、することを書く
  const turns = spec.optList.filter((o) => o.desc && !(marks.has(o) && short(marks.get(o)) === 'c') && o.names.some((n) => /^--(?:decode|decompress|uncompress|expand|reverse|revert|check|verify|decrypt)$/.test(n))).map((o) => `t:${o.names.join(' ')}=${reword(o.desc)}`);
  const groups = new Map();
  for (const [o, l] of marks) if (!(short(l) === 'c' && o.desc)) groups.set(short(l), [...(groups.get(short(l)) || []), ...o.names]);
  const valued = spec.optList.filter((o) => o.arg && !o.arg.optional).flatMap((o) => o.names).join(' ');
  return [names[names.length - 1], short(normal), reword(CommandDict.sumOf(spec) || ''), ...said, ...turns, ...[...groups].map(([l, ns]) => `${l}:${ns.join(' ')}`), ...['r', 'c'].map((l) => (verbs[l].length ? `+${l}:${verbs[l].join(' ')}` : '')), valued ? `v:${valued}` : ''].filter((x, k) => k < 3 || x).map((x) => x.replace(/ \| /g, ' ／ ')).join(' | ');
}

const lines = [];
const seen = new Set();
// 名前のほかの書き方は、= の後ろに並べる。中のコマンド（git の pull など）は、字下げして続ける
function walk(spec, names, list) {
  seen.add(spec);
  const own = names[names.length - 1];
  const others = [...new Set(list)].filter((x) => x !== own);
  lines.push(`${' '.repeat(names.length - 1)}${lineOf(spec, names).replace(own, () => (others.length ? `${own}=${others.join(',')}` : own))}`);
  if (!spec.subMap) return;
  const groups = new Map();
  for (const [n, s] of spec.subMap) groups.set(s, [...(groups.get(s) || []), n]);
  for (const [s, ns] of groups) if (!seen.has(s)) walk(s, [...names, ns.includes(s.name) ? s.name : ns[0]], ns);
}
const tops = new Map();
for (const [n, s] of CommandDict.COMMANDS) if (n !== 'aws' && !s.zsh) tops.set(s, [...(tops.get(s) || []), n]);
for (const [s, ns] of tops) walk(s, [ns.includes(s.name) ? s.name : ns[0]], ns);

const code = `/*
 * Linux のコマンドの短い説明と、変更が起きるか。tools/unix/gen.js が Linux 版の辞書から作るので、直接は直さない。
 * 1 行は、名前=ほかの名前 | 変更が起きるか | 説明 | オプション。字下げした行は、上のコマンドの中のもの（git の pull など）
 *   変更が起きるか: r 見つからない、s 今のシェルの中だけ、m 場合による、c 変わる、n 中のコマンドで決まる。3 文字なら、引数が 0 個、1 個、2 個以上のとき
 *   オプション: 付けると答えが変わるものを「m:-f -o」のように書く。c: は、= の後ろに何が変わるかも書く。v: は、後ろの語を値として取るもの。t: は、答えを変えないが、することを書くもの。+r: と +c: は、はじめの引数がその語のときの答え
 */
(function (root) {
  'use strict';
  root.CmdletDict.unixLines = String.raw\`
${lines.join('\n').replace(/`/g, "'").replace(/\$\{/g, '$ {')}
\`;
}(typeof window === 'undefined' ? globalThis : window));
`;
if (process.argv.includes('--check')) {
  const same = fs.readFileSync(OUT, 'utf8') === code;
  process.stdout.write(same ? '同じ\n' : 'dict/unix.js が、Linux 版の辞書とずれています。node tools/unix/gen.js で作り直します\n');
  process.exitCode = same ? 0 : 1;
} else {
  fs.writeFileSync(OUT, code);
  process.stdout.write(`${lines.length} 行、${Math.round(Buffer.byteLength(code) / 1024)} KB\n`);
}
