// Linux のシェルで動くものの注意が、unix.txt に書いたとおりに出るかを調べる
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./load.js');
load();

const { rules, LOST } = globalThis.CmdletUnix;
const list = fs.readFileSync(path.join(__dirname, 'unix.txt'), 'utf8').split('\n').slice(1).filter(Boolean);
let bad = 0;
for (const line of list) {
  const found = rules(line.slice(2).replace(/⏎/g, '\n'));
  const got = found.some((w) => w.level === 'danger') ? 'd' : found.some((w) => w.text === LOST) ? '?' : found.length ? 'c' : '0';
  if (got === line[0]) continue;
  bad++;
  process.stdout.write(`${got} になる: ${line}\n`);
}
process.stdout.write(`${list.length} 件、違うもの ${bad} 件\n`);
process.exitCode = bad ? 1 : 0;
