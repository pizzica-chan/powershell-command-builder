/*
 * Linux のシェル（bash など）で動くものと、git や docker のような、両方で使うコマンドの注意。
 * 調べるのは、Linux 版と同じファイル（risk.js、inner-run.js など）。ここは、それにつなぐだけ
 *
 * rules(line, from)  「rm -rf a && ls」のような文字列を読んで、注意の { level, text } の一覧を返す
 * words(list, from)  もう 1 語ずつに分けてあるもの（{ text, quoted, lost }）を読む。lost は、中身がここからは分からないもの
 * from は、パイプで前から渡ってくるもの（{ said, unsaid, net, far }）。far は、つないだ相手から届くもの
 */
(function (root) {
  'use strict';

  const { LOST, LANG } = root.CmdletUnixOwn;
  // Windows でも使う、シェルのほかのコマンド。find や sort のように、Windows の別のものと同じ名前のものは入れない
  const BOTH = /^(?:git|docker|docker-compose|podman|kubectl|helm|terraform|tofu|vagrant|virsh|redis-cli|valkey-cli|mysql|mysqladmin|mariadb|psql|pg_restore|dropdb|sqlite3|sqlcmd|mongosh|gpg|svn|gh|rclone|restic|rsync|jmap|ssh|scp|sftp|ncat|nc|socat)$/;

  const quote = (/** @type {string} */ t) => (/^[\w@%+:,.\/=-]+$/.test(t) ? t : `'${t.replace(/'/g, "'\\''")}'`);
  // PowerShell の値で決まる所は、中身の分からない変数にする
  const asWord = (/** @type {any} */ w) => (w.lost ? '"$_v"' : w.quoted ? quote(w.text) : /^[\w@%+:,.\/=*?~-]+$/.test(w.text) ? w.text : quote(w.text));

  // 前から渡ってくるものを、同じ意味の、シェルの書き方にする
  /** @param {any} from */
  const giver = (from) => (!from ? '' : from.far ? 'nc h 1 | ' : from.net ? 'curl https://example.com | ' : from.said && from.said.length ? `printf %s ${from.said.map(quote).join(' ')} | ` : 'received | ');

  // 画面の言葉を、PowerShell 版の言葉にそろえる。` ` の中（コード）はそのまま
  const reword = (/** @type {string} */ t) => t.replace(/\u0001[^\u0002]*\u0002|ディレクトリ|(?<!仮想|その|ほかの)マシン/g, (m) => (m === 'ディレクトリ' ? 'フォルダー' : m === 'マシン' ? 'パソコン' : m));

  /** @param {string} line @param {any} [from] @returns {{ level: string, text: string }[]} */
  function rules(line, from = null) {
    // ( ) で囲まないと、a; b の a にだけ渡ることになる
    const src = from ? `${giver(from)}${/[;&|\n]/.test(line) ? `{ ${line}\n}` : line}` : line;
    return root.CommandRisk.warnings(src).map((/** @type {any} */ w) => ({ level: w.level, text: reword(w.text) }));
  }
  /** @param {any[]} list @param {any} [from] */
  const words = (list, from = null) => rules(list.map(asWord).join(' '), from);

  root.CmdletUnix = { rules, words, SHELL: /^(?:bash|sh|zsh|dash|ksh)(?:\.exe)?$/, BOTH, LOST, LANG };
})(typeof window !== 'undefined' ? window : globalThis);
