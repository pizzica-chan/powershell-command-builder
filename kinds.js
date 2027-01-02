/*
 * 1 文字ごとの種類（コマンド、引数、変数、文字列など）を調べる。色分けと、マウスを乗せたときの表示に使う。
 *   tokens(now)          { start, end, label, color, text } の一覧。あとのもののほうが内側
 *   kindAt(now, i)       i 文字目にあるもの
 *   kindOf(list, text, range)   入力の中にある text の種類
 */
(function (root) {
  'use strict';
  const { walk } = root.PsParse;
  const Net = root.NetText;
  const Dict = root.CmdletDict;

  // 使用例。引数なら、その引数を使うもの。今の入力と同じものは出さない
  function usage(now, c, at) {
    const U = root.CommandUsages;
    const own = now.src.slice(c.start, c.end);
    const not = now.src.trim();
    let example = '';
    if (!at) [example = ''] = U.of(c, own, not);
    else if (c.kind === 'native') [example = ''] = U.ofFlag(c, own, now.src.slice(at.start, at.end), not);
    else {
      const b = c.bind && c.bind.bound.find((x) => x.node === at && x.param);
      if (b) example = (U.ofParam(c, b.param, not)[0] || { cmd: '' }).cmd;
    }
    return example ? { example, level: U.levelOf(example), say: U.textOf(example) } : {};
  }

  const memo = new WeakMap();
  function tokens(now) {
    if (memo.has(now)) return memo.get(now);
    const { a } = now;
    const out = [];
    const later = [];
    const add = (start, end, label, color, text = '') => { if (end > start) out.push({ start, end, label, color, text });  };
    // 例は、マウスを乗せたものだけ読めばよいので、使うときに探す
    const sample = (t, c, at) => { if (t) t.use = [c, at]; };
    // 引数の説明は「詳しく」と同じ文を出す
    const texts = new Map();
    (function each(rows) { for (const r of rows) { if (r.kind === 'opt' && !texts.has(r.start)) texts.set(r.start, r.text); each(r.kids); } }(now.rows));

    if (a) {
      walk(a.ast, (x, parent) => {
        switch (x.type) {
          case 'command': {
            const c = a.byNode.get(x);
            if (!c || !c.nameNode || c.nameNode.type !== 'string') return;
            const LABEL = { cmdlet: 'コマンド', native: 'プログラム', function: '自分で作った関数', file: /\.ps1$/i.test(c.name) ? 'スクリプト' : 'プログラム', unknown: 'コマンド' };
            const alias = c.alias ? `\u0001${c.name}\u0002 の別名。` : '';
            const sum = c.info ? c.info.sum : c.native ? c.native.sum : c.kind === 'unknown' ? 'このツールの辞書にない' : c.kind === 'cmdlet' ? root.CmdletExplain.byVerb(c.name) : '';
            add(c.nameNode.start, c.nameNode.end, LABEL[c.kind] || 'コマンド', 'cmd', `${alias}${sum}`);
            sample(out[out.length - 1], c, null);
            if (x.inv) add(x.start, x.start + 1, '記号', 'op', x.inv === '&' ? '文字列や変数に入った名前のコマンドを動かす' : 'スクリプトを、今の PowerShell の中で動かす');
            break;
          }
          case 'param': add(x.start, x.nameEnd || x.end, parent && parent.type === 'command' && (a.byNode.get(parent) || {}).kind === 'native' ? 'オプション' : '引数', 'opt', texts.get(x.start) || ''); if (parent && a.byNode.get(parent)) sample(out[out.length - 1], a.byNode.get(parent), x); break;
          case 'dashdash': add(x.start, x.end, '引数', 'opt', 'ここから後ろは、そのまま渡す'); break;
          case 'string': {
            // コマンドや項目の名前は、別に塗る
            if (parent && (parent.name === x && /^(?:command|member|call)$/.test(parent.type))) break;
            // ハッシュテーブルの、= の左
            if (parent && parent.type === 'pair' && parent.key === x) { add(x.start, x.end, '名前', 'sub', '= の右の値に付ける名前'); break; }
            const c = x.kind === 'bare';
            const call = c && /^\/\w/.test(x.value) && parent && a.byNode.get(parent);
            add(x.start, x.end, x.here ? '何行にもわたる文字列' : c ? '値' : '文字列', 'val', c ? '' : x.kind === 'single' ? '書いたとおりの文字になる' : (x.parts || []).some((p) => p.type !== 'text') ? '中の変数などは、値に置き換わる' : '');
            // robocopy の /MIR のように、/ で始まるオプション
            if (call && call.kind === 'native') sample(out[out.length - 1], call, x);
            break;
          }
          case 'number': add(x.start, x.end, '数', 'val'); break;
          case 'var': {
            const low = x.name.toLowerCase();
            const env = x.scope.toLowerCase() === 'env';
            const t = env ? Net.ENV.get(low) : a.assigned.has(low) ? '' : Net.VARS.get(low);
            add(x.start, x.end, env ? '環境変数' : t ? '自動変数' : '変数', 'var', t || '');
            break;
          }
          case 'type': add(x.start, x.end, '型', 'sub', Net.typeText(x.name || '')); break;
          case 'member': case 'call': {
            if (!x.name || x.name.type !== 'string') break;
            const name = x.name.value;
            const call = x.type === 'call';
            const t = call ? '' : a.phrase.propText(name, a.kinds.get(x));
            later.push([x.name.start, x.name.end, call ? 'メソッド' : '項目', 'sub', t || (call ? '付いている機能を呼び出す' : '')]);
            break;
          }
          case 'redir': add(x.start, x.target ? x.target.start : x.end, '出力の行き先', 'redir', x.op === '>>' ? 'ファイルの終わりに書き足す' : x.op === '>' ? 'ファイルに書き込む' : ''); break;
          default:
        }
        return undefined;
      });
      for (const o of now.operators) add(o.start, o.end, '記号', 'op', OPS[o.text.toLowerCase()] || OPS[o.text.toLowerCase().replace(/^-[ci]/, '-')] || '');
      for (const k of now.keywords) add(k.start, k.end, 'キーワード', 'key', WORDS[k.text.toLowerCase()] || '');
      // 項目の名前は、文字列としても読んでいるので、あとから上書きする
      for (const t of later) add(...t);
    }
    for (const c of now.comments) add(c.start, c.end, 'コメント', 'comment', '動かない、メモ書き');
    memo.set(now, out);
    return out;
  }
  const OPS = {
    '|': '左の結果を、右に渡す', '=': '右の値を入れる', '+=': '右の値を足す', '-=': '右の値を引く', '-eq': '同じ', '-ne': '違う', '-gt': 'より大きい', '-ge': '以上', '-lt': 'より小さい', '-le': '以下', '-like': '* などを使った形に合う', '-notlike': '* などを使った形に合わない', '-match': '正規表現に合う。大文字と小文字は区別せず、合った所は $Matches に入る', '-notmatch': '正規表現に合わない',
    '-contains': '左の配列の中に、右の値がある', '-notcontains': '左の配列の中に、右の値がない', '-in': '右の配列の中に、左の値がある', '-notin': '右の配列の中に、左の値がない', '-and': '左と右の両方が合う。左が合わなければ、右は調べない', '-or': '左と右のどちらかが合う。左が合えば、右は調べない', '-xor': '左と右の片方だけが合う', '-not': '逆にする', '!': '逆にする', '-replace': '正規表現に合う所を置き換える', '-split': '正規表現に合う所で分ける', '-join': 'つないで 1 つの文字列にする', '-f': '左の {0} などの所に、右の値を入れる', '-is': '左が、右の型', '-isnot': '左が、右の型ではない', '-as': '右の型にする',
    '..': '連続した数を作る', '&&': '左がうまくいったら、右を動かす', '||': '左がうまくいかなかったら、右を動かす', '??': '左が空なら、右を使う', '??=': '空なら、右の値を入れる', '++': '1 増やす', '--': '1 減らす', '?': '条件に合うかで、2 つの値のどちらかを選ぶ', ',': '値を並べて、配列にする', '%': '割った余り',
  };
  const WORDS = { if: '条件に合うとき', elseif: 'そうではなく、次の条件に合うとき', else: 'どれにも合わないとき', foreach: '1 つずつ取り出して繰り返す', in: '取り出す元をこの後ろに書く', for: '決めた回数などを繰り返す', while: '条件に合うあいだ繰り返す', do: 'まず動かしてから、条件を見る', until: '条件に合うようになるまで', switch: '値で分かれる', default: 'どれでもないとき', try: 'エラーに備えて動かす', catch: 'エラーが起きたとき', finally: 'エラーがあってもなくても、最後に', function: '関数を作る', filter: '1 つずつ受け取る関数を作る', param: '受け取る引数を決める', return: '呼び出したほうに戻る', exit: 'スクリプトを終える', throw: 'エラーを起こす', break: '繰り返しを抜ける', continue: '次の回に進む', begin: 'はじめに 1 度だけ', process: '1 つごとに', end: '最後に 1 度だけ', class: '新しい型を作る', enum: '選べる値の一覧を作る', using: '読み込む', trap: 'エラーが起きたとき' };

  function kindAt(now, i) {
    let best = null;
    for (const t of tokens(now)) if (t.start <= i && i < t.end && (!best || t.end - t.start <= best.end - best.start)) best = t;
    return best && best.use ? { ...best, ...usage(now, ...best.use) } : best;
  }
  // range があれば、その範囲にあるものを先に探す
  function kindOf(list, text, range = null) {
    for (const now of list) {
      const same = tokens(now).filter((x) => now.src.slice(x.start, x.end) === text);
      const t = (range && same.find((x) => x.start >= range[0] && x.end <= range[1])) || same[0];
      if (t) return t;
      if (Dict.infoOf(text)) return { start: 0, end: 0, label: 'コマンド', color: 'cmd', text: Dict.infoOf(text).sum };
    }
    return null;
  }
  root.CommandKinds = { WORDS, tokens, kindAt, kindOf };
}(typeof window === 'undefined' ? globalThis : window));
