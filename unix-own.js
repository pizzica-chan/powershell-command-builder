/*
 * Linux のコマンドの注意（risk.js）に、PowerShell 版だけで足すもの。
 * PowerShell の説明にそろえて、上書きや、中身の見えないスクリプトも知らせる。Linux 版では、よく書くものなので、出さない
 */
(function (root) {
  'use strict';

  const { HIDDEN } = root.CmdletShellCall;
  const LOST = '動かす中身は、ここからは分かりません。何が動くかを、先に確かめてから動かしてください';
  const OVER = '同じ名前のファイルがもうあると、もとの中身は消えて、元に戻せません';
  const SHELL = /^(?:bash|sh|zsh|dash|ksh)$/;
  const LANG = /^(?:python|py|perl|ruby|node|php)[\d.]*$/;
  // 書いても、もとの中身が消えないか、別の注意（risk.js、inner-run.js）が出る場所
  const APART = /^\/dev\/(?!shm\/)|^\/(?:proc|sys)\//;
  // 標準入力を、ファイルの名前で書いたもの。中身は fed-run.js が調べる
  const DOOR = /^(?:-|\/dev\/(?:stdin|fd\/\d+|null|tty)|\/proc\/self\/fd\/\d+)$/;
  // <( ) と、補完の決まりを読むだけのもの
  const made = (/** @type {any} */ w) => /^[<>=]\(/.test(w.text) || /^"?\$\(/.test(w.text);

  /** @param {any[]} redirs @param {(level: string, node: any, text: string) => void} add */
  const overwrites = (redirs, add) => { for (const r of redirs) if (r.target && !r.broken && (/^(?:>|>\||&>)$/.test(r.op) || root.ShellParse.toBoth(r) && !/[<>]\(/.test(r.target.text)) && !APART.test(r.target.value)) add('caution', r, OVER); };

  // { …; } > f や、done > f のように、まとまりに付けたもの
  /** @param {{ asts: any[], commands: any[], add: any }} x */
  function blocks({ asts, commands, add }) {
    const seen = new Set();
    const go = (/** @type {any} */ n) => {
      if (!n || typeof n !== 'object' || seen.has(n)) return;
      seen.add(n);
      if (n.type && n.type !== 'simple' && Array.isArray(n.redirs)) overwrites(n.redirs, add);
      for (const v of Object.values(n)) go(v);
    };
    for (const n of [...asts, ...commands.flatMap((c) => c.info.nested.map((/** @type {any} */ i) => i.ast))]) go(n);
  }

  /** @param {any} x */
  function own({ c, inside, add, has, words, sub, name, values }) {
    const { info, node } = c;
    const first = words[0];

    // ---------- 中身が見えないもの ----------
    // echo … > f; bash f のように、手前で書いた中身がすべて分かるものは、fed-run.js がその中身を調べる
    const told = first && (!LANG.test(name) || /^(?:python|perl|ruby|node|php)$/.test(root.ShellScan.family(name))) && !inside ? values().stored(first, c) : null;
    if (first && !root.ProgramFiles.checks(info) && !values().origin(first, c) && !(told && (told.dark || told.web || !told.lost && told.list.length)) && (SHELL.test(name) && !has('-c', '-s') && !root.ShellParse.isDry(info) || LANG.test(name) && /\.(?:py|m?js|pl|rb|php)$/i.test(first.value) && !has('-c', '-m', '-e', '-E', '-p', '-r') || /^(?:source|\.)$/.test(name || '')) && !DOOR.test(first.value) && !made(first) && !(first.dynamic && values().ends(null, first))) add('caution', node, HIDDEN);
    // ファイルから読むもの。シェルの bash < f は、fed-run.js が知らせる
    if (LANG.test(name) && !words.length) for (const r of node.redirs) if (r.op === '<' && !r.fd && r.target && !DOOR.test(r.target.value)) add('caution', node, HIDDEN);
    // $cmd や eval "$x" のように、動かすものが、分からない値で決まるもの
    // bash -c "$1" の $1 は、外側で置き換わる。中身の注意は、risk.js の側で出る。中の文字列だけを読み直しているときも、外側の値が見えない
    const lead = inside || c.parent && c.parent.info.nested.some((/** @type {any} */ n) => n.word && /^"/.test(n.word.text)) ? null : name === 'eval' ? words.length === 1 && first : !info.spec && !info.func && node.words[0];
    const used = lead && /^"?\$(?:(\w+)|\{(\w+)\})"?$/.exec(lead.text);
    if (used) {
      const { list, fed } = values().look(used[1] || used[2], c);
      // read などで受け取ったものは、よく書くので、知らせない
      if (!list.length && !fed) add('caution', node, LOST);
    }

    // ---------- 上書き ----------
overwrites(node.redirs, add);
    if (name === 'tee' && !has('-a')) for (const w of words) if (!APART.test(w.value)) add('caution', node, OVER);
    for (const w of name === 'dd' ? node.words : []) { const to = /^of=(.+)$/.exec(w.value); if (to && !APART.test(to[1])) add('caution', w, OVER); }
    if (/^(?:cp|mv)$/.test(name || '') && (words.length > 1 || has('-t')) && !has('-n', '-i')) add('caution', node, `${name === 'mv' ? '移す先' : 'コピー先'}に同じ名前のファイルがあると、聞かずに上書きします。もとの中身は、元に戻せません`);

    // ---------- 止める、変える ----------
    if (name === 'ncat' && node.words.some((/** @type {any} */ w) => /^--lua-exec/.test(w.value))) add('caution', node, HIDDEN);
    if (/^(?:kill|pkill|killall)$/.test(name || '') && node.words.length > 1 && !has('-l', '-L', '--list') && info.signal !== '0' && !info.opts.some((/** @type {any} */ o) => o.value === '0' || o.name === '-0')) add('caution', node, '止めたもので保存していない作業は消えます');
    if (/^(?:chmod|chown|chgrp)$/.test(name || '') && has('-R') && words.length) add('caution', node, 'ディレクトリの中のものも、すべて変わります。もとの設定には、まとめて戻せません');
    if (name === 'passwd' && node.words.length > 1 && !has('-S')) add('caution', node, 'パスワードの設定を変えます。相手が合っているかを確かめてください');
    if (name === 'userdel' && words.length && !has('-r')) add('caution', node, 'ユーザーを消します。作り直しても、もとの権限や番号には戻りません');

    // ---------- git、docker など ----------
    if (name === 'git' && sub === 'push' && !has('-n') && !has('-f') && has('--force-with-lease')) add('caution', node, 'リモートの履歴を書き換えます。ほかの人の変更が増えていれば、止まります');
    if (/^(?:docker|podman)$/.test(name || '') && /^(?:container )?rm$/.test(sub) && has('-f')) add('caution', node, '消したコンテナやデータは、元に戻せません');
    if (name === 'kubectl' && sub === 'delete' && !has('--dry-run', '--all') && !/^(?:ns|namespaces?|pvc?|persistentvolume(?:claim)?s?)\b/.test(first ? first.value : '')) add('caution', node, '消したものは、元に戻せません。要るときは、作り直すことになります');
    // SQL Server の sqlcmd は、Linux 版の辞書にないので、ここで調べる
    if (name === 'sqlcmd') {
      const at = node.words.findIndex((/** @type {any} */ w) => /^-[Qq]/.test(w.value));
      const sql = at < 0 ? '' : node.words[at].value.slice(2) || (node.words[at + 1] || { value: '' }).value;
      for (const part of root.ShellScan.sqlParts(sql, false)) root.CommandRisk.sql(part, (/** @type {string} */ level, /** @type {string} */ text) => add(level, node, text));
    }
  }

  root.CommandRisk.own = own;
  root.CommandRisk.blocks = blocks;
  root.CmdletUnixOwn = { LOST, SHELL, LANG };
})(typeof window !== 'undefined' ? window : globalThis);
