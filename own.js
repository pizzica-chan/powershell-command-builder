/*
 * PowerShell 版だけの決まり。
 * dom.js、kind-app.js、local-html.js、style.css は Linux 版と同じ中身のファイルなので、違うところをここと own.css に書く
 */
(function () {
  'use strict';

  /** コマンドを解析した結果 now から、文字の種類を塗る。paint は、始まりから終わりまでに種類（tok- のあとに付ける名前）を付ける関数
   * @param {any} now @param {(start: number, end: number, kind: string) => void} paint */
  function paintKinds(now, paint) {
    // 外側から塗って、内側のもので上書きする
    for (const t of window.CommandKinds.tokens(now).slice().sort((a, b) => a.start - b.start || b.end - a.end)) paint(t.start, t.end, t.color);
  }

  // 解析し直す前に、打った文字だけを先に出すときの印。変わった所の前と後ろは、前の印をそのまま使う。新しい文字は、何になるか分からないので、印を付けない
  /** @param {string[]} marks @param {string} old marks を作ったときの文字 @param {string} src @returns {string[]} */
  function shiftMarks(marks, old, src) {
    const most = Math.min(src.length, old.length);
    let a = 0;
    while (a < most && src[a] === old[a]) a++;
    let b = 0;
    while (b < most - a && src[src.length - 1 - b] === old[old.length - 1 - b]) b++;
    return [...marks.slice(0, a), ...new Array(src.length - a - b).fill(''), ...marks.slice(old.length - b)];
  }

  window.Own = {
    // ローカル版のファイルの名前と、ブラウザに保存するときの名前のはじめに使う
    ID: 'powershell-command-builder',
    // コマンド置換の始まりの記号
    SUBS: /\$\(/,
    SHELL: ['PowerShellの中だけ変わる', '今いる場所や変数など、今の PowerShell の中だけが変わります。閉じると元に戻ります。'],
    paintKinds,
    shiftMarks,
  };
})();
