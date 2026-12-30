/*
 * bash や wsl で動かす Linux のコマンドの判定（unix-say.js）を、Linux 版の見本（tools/test/cases.tsv）と比べる。
 *   node tools/unix/compare.js [表示する数]
 * Linux 版が「変更あり」か「場合による」とするのに、こちらが「変更は見つからず」とするものを並べる。逆の向き（こちらのほうが慎重）は、数だけを出す
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
require('../test/load.js').load();

const near = ['linux-command-builder', 'Linux-Command-Builder'].map((d) => path.join(__dirname, '..', '..', '..', d)).find((d) => fs.existsSync(path.join(d, 'effect.js'))) || process.env.LINUX_APP;
if (!near) { process.stderr.write('隣のフォルダーに Linux 版がありません\n'); process.exit(1); }
const RANK = { read: 0, shell: 0, maybe: 2, change: 3 };
const count = { 同じ: 0, 慎重: 0, 見落とし: 0 };
const missed = [];
for (const line of fs.readFileSync(path.join(near, 'tools/test/cases.tsv'), 'utf8').split('\n').filter(Boolean)) {
  const [raw, want] = line.split('\t');
  const src = raw.replace(/\\\\n|\\n/g, (m) => (m.length === 3 ? '\\n' : '\n'));
  // aws は aws.js で読む
  if (!(want in RANK) || /^aws\b/.test(src)) continue;
  const { level } = globalThis.CmdletUnixSay.explain(src);
  if (RANK[level] === RANK[want]) count.同じ++;
  else if (RANK[level] === 0) { count.見落とし++; missed.push(`${want}: ${raw}`); } else count.慎重++;
}
for (const m of missed.slice(0, Number(process.argv[2]) || 40)) process.stdout.write(`${m}\n`);
process.stdout.write(`${JSON.stringify(count)}\n`);
