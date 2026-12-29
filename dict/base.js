/*
 * コマンドの説明の入れ物と、短い書き方で書いた表を読む処理。
 *
 * add('file', `…`) の 1 行の形式
 *   Get-ChildItem ls | r | 要約の文の形 | 短い紹介（省くと、要約の文の形から作る）
 *   2 つ目の欄は、変更が起きるか。r 変更が見つからない、s PowerShell の中だけ、c 変更あり、m 場合による、i 中で動くもので決まる
 *   要約の文の形
 *     {Path}            引数の値。{Path|LiteralPath} は、書いてあるほう。{Path:今いる場所} は、書いていないとき
 *     {Path~受け取ったファイル:今いる場所}   パイプで受け取っているときは、~ のあと
 *     [Recurse:中も]     引数を書いたときだけ出す。[!Recurse:…] は書いていないとき。[File&!Name:…] はその両方
 *     [~:…] [!~:…]      パイプで受け取っているとき、いないとき
 *   sum（組み立てる欄の一覧に出す文）は、4 つ目の欄に書く
 *
 * params(`…`) は、引数の説明。{v} は値に置き換わる。
 *   Recurse | 中のフォルダーの中も、すべてたどる
 *   Get-Random.Count | {v} 個を選ぶ              コマンドごとに違うもの
 *   Get-Content,Import-Csv.Path | …            いくつかのコマンドに同じもの
 */
(function (root) {
  'use strict';

  const CATEGORIES = [
    ['file', 'ファイルとフォルダー'],
    ['content', '中身の読み書き'],
    ['object', 'パイプで加工する'],
    ['data', '文字、日付、データの形'],
    ['out', '表示と入力'],
    ['process', 'プロセスとサービス'],
    ['system', 'パソコンの情報と設定'],
    ['net', 'ネットワーク'],
    ['user', 'ユーザーと権限'],
    ['ad', '会社のユーザーとパソコン（Active Directory）'],
    ['disk', 'ディスク'],
    ['task', 'タスクとジョブ'],
    ['remote', '別のパソコンで動かす'],
    ['package', 'アプリとモジュール'],
    ['shell', 'PowerShell の機能'],
  ];

  const INFO = new Map(); // 名前（小文字） → { name, cat, effect, say, sum }
  const PARAMS = new Map(); // 引数の名前（小文字） → 説明
  const OWN = new Map(); // コマンド.引数（小文字） → 説明

  function plain(say) {
    let s = say;
    for (let k = 0; k < 4; k++) s = s.replace(/\[(!?[\w~]+(?:&!?[\w~]+)*):([^[\]]*)\]/g, (_, cond, text) => (cond.split('&').every((c) => c.startsWith('!')) ? text : ''));
    return s.replace(/\{([^{}]*)\}/g, (_, x) => { const m = /:(.*)$/.exec(x); return m ? m[1] : /~([^:]*)/.test(x) ? /~([^:]*)/.exec(x)[1] : ''; }).replace(/\u0001|\u0002/g, '').replace(/^[ 、をのにで]+/, '').replace(/ {2,}/g, ' ').trim();
  }
  function lines(text) { return text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//')); }

  function add(cat, text) {
    for (const l of lines(text)) {
      const [name, effect, say, sum] = l.split(' | ').map((x) => x.trim());
      if (!say) throw new Error(`書き方が違います: ${l}`);
      if (INFO.has(name.toLowerCase())) throw new Error(`2 度書いています: ${name}`);
      INFO.set(name.toLowerCase(), { name, cat, effect, say, sum: sum || plain(say) });
    }
  }
  function params(text) {
    for (const l of lines(text)) {
      const k = l.indexOf(' | ');
      if (k < 0) throw new Error(`書き方が違います: ${l}`);
      const desc = l.slice(k + 3).trim();
      for (const name of l.slice(0, k).split(' ')) {
        const m = /^(.+)\.(\w+)$/.exec(name);
        const [map, keys] = m ? [OWN, m[1].split(',').map((c) => `${c}.${m[2]}`)] : [PARAMS, [name]];
        for (const key of keys) {
          if (map.has(key.toLowerCase())) throw new Error(`2 度書いています: ${key}`);
          map.set(key.toLowerCase(), desc);
        }
      }
    }
  }
  const infoOf = (name) => INFO.get(name.toLowerCase()) || null;
  // 引数の説明。なければ空
  // 調べるコマンドでは絞り込みになる名前も、作るコマンドでは付ける名前、ほかのコマンドでは対象を選ぶ名前になる
  function paramText(cmd, name) {
    const own = OWN.get(`${cmd}.${name}`.toLowerCase());
    if (own) return own;
    const t = PARAMS.get(name.toLowerCase()) || '';
    if (t !== '名前を {v} に絞る' || /^(?:Get|Find|Search|Test|Resolve|Show|Measure)-/i.test(cmd)) return t;
    return /^(?:New|Register)-/i.test(cmd) ? '名前を {v} にする' : '名前が {v} のものを対象にする';
  }

  root.CmdletDict = { CATEGORIES, INFO, PARAMS, OWN, add, params, infoOf, paramText, NATIVE: new Map() };
}(typeof window === 'undefined' ? globalThis : window));
