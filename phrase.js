/*
 * 式や値を、日本語の言い方にする。
 *   noun   「`$x` の個数」のような、名前の形
 *   verb   「`$x` を大文字にする」のような、動きの形
 *   cond   「大きさが `1MB` より大きい」のような、「とき」や「もの」の前に置ける形
 * コードの部分は \u0001 と \u0002 で囲む（dom.js の rich が色を付ける）
 */
(function (root) {
  'use strict';
  // [型]::名前 の型の名前。$x::名前 のように、型を式で書いたときは空
  const typeOf = (x) => (x.target && x.target.type === 'type' && typeof x.target.name === 'string' ? x.target.name : '');
  const Net = root.NetText;
  const Dict = root.CmdletDict;
  const { literal, only, bare } = root.CmdletAnalyze;

  const q = (s) => `\u0001${s}\u0002`;
  const LEVELS = { 1: '重大', 2: 'エラー', 3: '警告', 4: '情報', 5: '詳細' };
  const MAX = 60;
  const codeOf = (text) => {
    const s = text.replace(/\s*\n\s*/g, ' ').trim();
    return `\u0001${s.length > MAX ? `${s.slice(0, MAX - 1)}…` : s}\u0002`;
  };
  // 日本語どうしの間と、かっこや読点のそばの空白を取る
  const JA = '\\u3000-\\u30ff\\u4e00-\\u9fff\\uff01-\\uff60々';
  // コードと日本語の間には、空白を 1 つ置く。かっこや読点のそばには置かない
  const JA_GAP = new RegExp(`([${JA}]) +(?=[${JA}])`, 'g');
  const smooth = (s) => s.replace(/ {2,}/g, ' ')
    .replace(/\u0002(?=[\u3041-\u30ff\u4e00-\u9fff])/g, '\u0002 ').replace(/([\u3041-\u30ff\u4e00-\u9fff])\u0001/g, '$1 \u0001')
    .replace(JA_GAP, '$1')
    .replace(/ +(?=[（）、。」])/g, '').replace(/([（、。「）]) +/g, '$1').replace(/）（/g, '。').trim();
  // `…` の中は、書いたとおりに残す
  const tidy = (s) => {
    const keep = [];
    return smooth(s.replace(/\u0001([^\u0002]*)\u0002/g, (_, x) => `\u0001${keep.push(x) - 1}\u0002`)).replace(/\u0001(\d+)\u0002/g, (_, n) => `\u0001${keep[n]}\u0002`);
  };

  // 比べる演算子。[合うとき, 合わないとき]
  const COMPARE = {
    eq: ['が {b} と同じ', 'が {b} と違う'],
    ne: ['が {b} と違う', 'が {b} と同じ'],
    gt: ['が {b} より大きい', 'が {b} 以下の'],
    ge: ['が {b} 以上の', 'が {b} より小さい'],
    lt: ['が {b} より小さい', 'が {b} 以上の'],
    le: ['が {b} 以下の', 'が {b} より大きい'],
    like: ['が {b} の形に合う', 'が {b} の形に合わない'],
    notlike: ['が {b} の形に合わない', 'が {b} の形に合う'],
    match: ['が正規表現 {b} に合う', 'が正規表現 {b} に合わない'],
    notmatch: ['が正規表現 {b} に合わない', 'が正規表現 {b} に合う'],
    contains: ['の中に {b} がある', 'の中に {b} がない'],
    notcontains: ['の中に {b} がない', 'の中に {b} がある'],
    in: ['が {b} のどれかと同じ', 'が {b} のどれとも違う'],
    notin: ['が {b} のどれとも違う', 'が {b} のどれかと同じ'],
    is: ['が {b} 型の', 'が {b} 型ではない'],
    isnot: ['が {b} 型ではない', 'が {b} 型の'],
  };
  // 日時を比べるとき
  const DATE = {
    gt: ['が {b} より後の', 'が {b} 以前の'],
    ge: ['が {b} 以降の', 'が {b} より前の'],
    lt: ['が {b} より前の', 'が {b} 以降の'],
    le: ['が {b} 以前の', 'が {b} より後の'],
  };
  // True か False の項目
  const BOOL = {
    psiscontainer: ['フォルダーである', 'フォルダーではない'],
    isreadonly: ['読み取り専用の', '読み取り専用ではない'],
    exists: ['ある', 'ない'],
    hasexited: ['終わっている', '終わっていない'],
    enabled: ['使えるようになっている', '使えないようになっている'],
    responding: ['応答している', '応答していない'],
    iswindows: ['Windows で動いている', 'Windows ではない所で動いている'],
    islinux: ['Linux で動いている', 'Linux ではない所で動いている'],
    ismacos: ['macOS で動いている', 'macOS ではない所で動いている'],
  };
  const base = (op) => op.toLowerCase().replace(/^[ci](?=(?:not)?(?:eq|ne|gt|ge|lt|le|like|match|contains|in|replace|split)$)/, '');
  const caseNote = (op) => (/^c(?:not)?(?:eq|ne|gt|ge|lt|le|like|match|contains|in)$/i.test(op) && op.toLowerCase() !== 'contains' ? '（大文字と小文字を区別して）' : '');

  // a は analyze.js の結果
  function make(a) {
    const code = (x) => (x ? codeOf(a.textOf(x)) : '…');

    const isIt = (x) => x && x.type === 'var' && /^(?:_|psitem)$/i.test(x.name);
    // 項目の名前の意味。kind は、項目を持つものの種類
    function propText(name, kind) {
      const low = String(name).toLowerCase();
      const all = Net.propsOf(kind || '');
      return all.get(low) || (!all.size ? Net.PROPS.any.get(low) || '' : low === 'count' ? '個数' : '');
    }
    const propName = (name, kind) => { const t = propText(name, kind); return t ? `${t}（\u0001${name}\u0002）` : `\u0001${name}\u0002`; };

    function member(x) {
      const name = x.name.type === 'string' ? x.name.value : null;
      if (name === null) return code(x);
      if (x.static) {
        const s = Net.staticOf(typeOf(x), name);
        return s ? s[1] : code(x);
      }
      if (x.target.type === 'var' && /^matches$/i.test(x.target.name) && !/^(?:count|keys|values)$/i.test(name)) return `正規表現の、\u0001${name}\u0002 と名付けた ( ) に合った部分（${code(x)}）`;
      const kind = a.kinds.get(x) || '';
      const p = propText(name, kind);
      if (isIt(x.target)) return p ? `${p}（${code(x)}）` : code(x);
      if (!p) return code(x);
      const t = bare(x.target);
      if (x.target.type === 'paren' && t.type === 'paren') return code(x);
      if (t.type === 'var' || (t.type === 'member' && isIt(t.target))) return `${noun(t)} の${p}（\u0001${name}\u0002）`;
      return `${code(t)} の${p}（\u0001${name}\u0002）`;
    }

    const list = (items, f = noun) => (f === noun && items.length > 2 && items.every((i) => bare(i).type === 'hash') ? `名前と値の組 ${items.length} 個` : items.length <= 4 ? items.map(f).join('、') : `${items.slice(0, 3).map(f).join('、')} など ${items.length} 個`);

    // (Get-Date) や [datetime]::Now
    function isNow(x) {
      const p = x && (x.type === 'paren' ? x.inner : x.type === 'subexpr' && x.body.length === 1 ? x.body[0] : null);
      if (p && p.type === 'pipeline' && p.elems.length === 1 && p.elems[0].type === 'command') {
        const c = a.byNode.get(p.elems[0]);
        return c && c.name === 'Get-Date' && !p.elems[0].args.length;
      }
      return x && x.type === 'member' && x.static && /^(?:system\.)?datetime$/i.test(typeOf(x)) && /^now$/i.test(x.name.value || '');
    }
    const UNITS = { years: '年', months: 'か月', days: '日', hours: '時間', minutes: '分', seconds: '秒', milliseconds: 'ミリ秒' };
    // (Get-Date).AddDays(-7) を「今から 7 日前」に
    function shifted(x) {
      if (x.type !== 'call' || x.static || x.args.length !== 1 || x.name.type !== 'string') return '';
      const m = /^add(\w+)$/i.exec(x.name.value);
      const unit = m && UNITS[m[1].toLowerCase()];
      if (!unit) return '';
      const v = bare(x.args[0]);
      const minus = v.type === 'unary' && v.op === '-' ? v.child : null;
      const text = (v.type === 'number' ? v.text : minus && minus.type === 'number' ? `-${minus.text}` : '').trim();
      const from = isNow(x.target) ? '今' : isNow(only(x.target) || {}) ? '今' : noun(x.target);
      if (text) return `${from}から ${text.replace(/^-/, '')} ${unit}${text.startsWith('-') ? '前' : '後'}`;
      if (minus) return `${from}から ${noun(minus)} ${unit}前`;
      return `${from}から ${noun(v)} ${unit}後`;
    }

    function indexText(x) {
      const k = literal(x.index);
      const t = noun(x.target);
      if (x.target.type === 'var' && x.index.type === 'number' && /^(?:args|error)$/i.test(x.target.name)) {
        const n = Number(a.textOf(x.index));
        return /^args$/i.test(x.target.name) ? `渡された引数の ${n + 1} 番目（${code(x)}）` : n ? `${n + 1} つ前のエラー（${code(x)}）` : `直前のエラー（${code(x)}）`;
      }
      if (x.target.type === 'var' && /^matches$/i.test(x.target.name)) {
        if (/^\d+$/.test(a.textOf(x.index))) return Number(a.textOf(x.index)) === 0 ? `正規表現に合った部分（${code(x)}）` : `正規表現の ${Number(a.textOf(x.index))} 番目の ( ) に合った部分（${code(x)}）`;
        if (k !== null) return `正規表現の、\u0001${k}\u0002 と名付けた ( ) に合った部分（${code(x)}）`;
      }
      if (x.index.type === 'number' || (x.index.type === 'unary' && x.index.op === '-' && x.index.child.type === 'number')) {
        const n = Number(a.textOf(x.index).replace(/\s/g, ''));
        if (n === 0) return `${t} の先頭`;
        if (n === -1) return `${t} の最後`;
        if (n > 0) return `${t} の ${n + 1} 番目`;
        return `${t} の、後ろから ${-n} 番目`;
      }
      if (k !== null) return `${t} の ${code(x.index)} の値`;
      const ends = x.index.type === 'binary' && x.index.op === '..' ? [x.index.left, x.index.right].map((e) => a.textOf(e).trim()) : [];
      if (ends.length && ends.every((e) => /^-\d+$/.test(e))) return `${t} の、後ろから ${ends[0].slice(1)} 番目から ${ends[1].slice(1)} 番目まで`;
      if (x.index.type === 'binary' && x.index.op === '..') return `${t} の ${code(x.index)} 番目（0 から数える）`;
      return `${t} の ${code(x.index)} の所`;
    }

    // 中へたどりすぎたら、そこから先は、書いたままを返す
    const MAX_DEEP = 200;
    // これより長くつないだ条件や置き換えは、はじめの FEW 個だけを文にする
    const MANY = 30;
    const FEW = 3;
    let deep = 0;
    function shallow(x, fn) {
      if (deep > MAX_DEEP) return code(x);
      deep++;
      try { return fn(); } finally { deep--; }
    }
    function noun(x) {
      if (x && x.missing) return '（まだ書いていない値）';
      return x ? shallow(x, () => nounOf(x)) : '';
    }
    function nounOf(x) {
      switch (x.type) {
        case 'var': return /^lastexitcode$/i.test(x.name) ? `直前に動かしたプログラムの終了コード（${code(x)}）` : code(x);
        case 'member': return member(x);
        case 'index': return indexText(x);
        case 'paren': {
          if (isNow(x)) return '今の日時';
          const y = only(x.inner);
          if (!y) return code(x);
          return y.type === 'binary' && y.op !== '..' ? code(x) : noun(y);
        }
        case 'subexpr': { const y = only(x.body); return y && y.type !== 'binary' ? noun(y) : code(x); }
        case 'arrayexpr': {
          if (!x.body.length) return '空の配列';
          const y = only(x.body);
          return y ? noun(y) : x.body.every((s) => only(s)) ? list(x.body.map((s) => only(s))) : code(x);
        }
        case 'array': return list(x.items);
        case 'hash': return hash(x);
        case 'call': return shifted(x) || code(x);
        case 'type': { const t = Net.typeText(x.name); return t ? `${t}（${code(x)}）` : code(x); }
        case 'cast': {
          const name = x.to.name || '';
          const inside = noun(x.child);
          if (/^pscustomobject$/i.test(name) && bare(x.child).type !== 'hash') return `${inside} をもとにした、項目を持つデータ`;
          if (/^(?:ordered|pscustomobject)$/i.test(name)) return inside.replace(/^名前と値の組/, name.toLowerCase() === 'ordered' ? '順番を保った、名前と値の組' : '次の項目を持つデータ');
          const t = Net.typeText(name);
          return t ? `${inside}（${t}として）` : code(x);
        }
        case 'binary':
          if (x.op === '..') return `${noun(x.left)} から ${noun(x.right)} までの${letters(x) ? '文字' : '数'}`;
          return code(x);
        case 'pipeline': { const y = only(x); return y ? noun(y) : code(x); }
        default: return code(x);
      }
    }
    function hash(x) {
      if (!x.pairs.length) return '空のハッシュテーブル';
      const keys = x.pairs.map((p) => code(p.key));
      return `名前と値の組（${keys.length <= 4 ? keys.join('、') : `${keys.slice(0, 3).join('、')} など ${keys.length} 個`}）`;
    }

    // METHODS と STATIC の文の形に、値を当てはめる
    function fill(text, target, args) {
      let s = text;
      for (let k = 0; k < 3; k++) s = s.replace(/\[(!?)(\d)(=null)?(?:&!(\d))?:([^[\]]*)\]/g, (_, not, n, nul, no, t) => (Boolean(nul ? args[n - 1] && isNull(bare(args[n - 1])) : args[n - 1]) !== Boolean(not) && !(no && args[no - 1]) ? t : ''));
      return tidy(s.replace(/\{(\d|\*|2\+)\}/g, (_, n) => (n === '2+' ? list(args.slice(1)) || '…' : n === '*' ? list(args) : n === '0' ? target : args[n - 1] ? noun(args[n - 1]) : '…')));
    }
    // ファイルを書き込むために開くもの。over は、もとの中身が消えるか
    // ファイルの名前ではなく、もう開いてあるもの（ストリーム）か。分からない変数は、名前で見当を付ける
    function isStream(v, depth = 0) {
      const y = v && bare(v);
      if (!y || depth > 5 || a.guess(y) !== null) return false;
      const STREAM = /stream$/i;
      if (y.type === 'cast') return STREAM.test(y.to.name || '') || (!/^(?:system\.)?string$/i.test(y.to.name || '') && isStream(y.child, depth + 1));
      if (y.type === 'var') { const w = a.valueOf(y); return w ? isStream(w, depth + 1) : /(?:stream|^(?:fs|ms|ns))$/i.test(y.name); }
      if (y.type === 'member') return STREAM.test(literal(y.name) || '');
      if (y.type === 'call') {
        const n = String(literal(y.name) || '').toLowerCase();
        return y.static ? (n === 'new' ? STREAM.test(typeOf(y)) : /^(?:System\.)?IO\.File$/i.test(typeOf(y)) && /^(?:open|openread|openwrite|create)$/.test(n)) : /stream$|^open(?:read|write)?$|^create$/.test(n);
      }
      const c = y.type === 'command' && a.byNode.get(y);
      const t = c && c.name === 'New-Object' && c.bind.get('TypeName');
      return Boolean(t && STREAM.test(a.text(t.value) || ''));
    }
    function opening(typeName0, name, args) {
      const type = String(typeName0 || '').replace(/^System\./i, '').toLowerCase();
      if (!args.length) return null;
      const file = noun(args[0]);
      if (type === 'io.file' && name === 'openwrite') return { effect: 'c', over: 'head', text: `${file} を、書き込むために開く（もとの中身は、先頭から上書きする。なければ作る）` };
      if (type === 'io.streamwriter' && name === 'new') {
        if (isStream(args[0])) return { effect: 'm', over: false, text: `${file} に、文字を書き込めるようにする` };
        const more = args[1] && a.truth({ value: args[1] });
        return more === true ? { effect: 'c', over: false, text: `${file} の終わりに書き足すために開く` } : { effect: 'c', over: true, text: `${file} を、書き込むために開く（もとの中身は消える）` };
      }
      if (!(type === 'io.filestream' && name === 'new') && !(type === 'io.file' && name === 'open')) return null;
      const word = (v) => { const y = v && bare(v); return y ? (y.type === 'member' && y.static ? literal(y.name) : a.text(y)) || '' : ''; };
      const mode = word(args[1]).toLowerCase();
      if (/^(?:create|truncate)$/.test(mode)) return { effect: 'c', over: true, text: `${file} を、書き込むために開く（もとの中身は消える）` };
      if (mode === 'append') return { effect: 'c', over: false, text: `${file} の終わりに書き足すために開く` };
      if (/^open(?:orcreate)?$/.test(mode) && /^write$/i.test(word(args[2]))) return { effect: 'c', over: 'head', text: `${file} を、書き込むために開く（もとの中身は、先頭から上書きする${mode === 'open' ? '' : '。なければ作る'}）` };
      if (/^(?:createnew|openorcreate)$/.test(mode)) return { effect: 'c', over: false, text: mode === 'createnew' ? `ファイル ${file} を新しく作って開く（もうあればエラーになる）` : `${file} を開く（なければ作る）` };
      return { effect: /^read$/i.test(word(args[2])) ? 'r' : 'm', over: false, text: `${file} を開く` };
    }
    // メソッドの呼び出し x が、ファイルを開くものなら、その内容。(Get-Item a.txt).Open('Create') のような形も読む
    function openingOf(x) {
      if (x.name.type !== 'string') return null;
      const name = x.name.value.toLowerCase();
      const args = x.args || [];
      if (x.static) return x.target.type === 'type' ? opening(typeOf(x), name, args) : null;
      return name === 'openwrite' || (name === 'open' && args[0] && /^(?:create|createnew|open|openorcreate|truncate|append)$/i.test(a.text(args[0]) || '')) ? opening('IO.File', name, [x.target, ...args]) : null;
    }
    // New-Object で、ファイルを開くもの
    function openingBy(c) {
      const [t, v] = ['TypeName', 'ArgumentList'].map((n) => c.bind.get(n) && c.bind.get(n).value);
      if (!t || !v) return null;
      return opening(a.text(t), 'new', bare(v).type === 'array' ? bare(v).items : [bare(v)]);
    }
    function methodOf(x) {
      const name = x.name.type === 'string' ? x.name.value : null;
      if (name === null) return null;
      const o = openingOf(x);
      if (o) return o;
      if (x.static) {
        const s = Net.staticOf(typeOf(x), name);
        // 2 つ目より後ろが \ や C: から始まると、Combine はその前を捨てる
        let args = x.args || [];
        // [ref]$null は、読めた数を捨てる
        if (/^tryparse$/i.test(name) && args[1] && bare(args[1]).type === 'cast') args = isNull(bare(bare(args[1]).child)) ? [args[0]] : [args[0], bare(args[1]).child];
        const cut = /^combine$/i.test(name) && args.length > 1 ? args.reduce((k, v, i) => (i && /^(?:[\\/]|[A-Za-z]:)/.test(a.text(v) || '') ? i : k), 0) : 0;
        if (cut) return { effect: s[0], text: `${noun(args[cut])} が${/^[\\/]/.test(a.text(args[cut])) ? ` ${q(a.text(args[cut])[0])} ` : 'ドライブ'}から始まるので、その前は捨てて、${cut < args.length - 1 ? `${args.slice(cut).map(noun).join('、')} をつなぐ` : 'そのまま使う'}` };
        if (s) return { effect: s[0], text: fill(s[1], '', args) };
        if (/^new$/i.test(name)) return { effect: 'r', text: `${typeOf(x) ? typeName(typeOf(x)) : noun(x.target)} を新しく作る` };
        return null;
      }
      // 引数のある Clone は、写しを作るものとは限らない（リポジトリを取ってくるなど）
      if (/^clone$/i.test(name) && x.args && x.args.length) return null;
      const m = Net.METHODS.get(name.toLowerCase());
      // (…).Where({ 条件 })
      if (/^where$/i.test(name) && x.args && x.args[0] && bare(x.args[0]).type === 'scriptblock') return { effect: m[0], text: `${noun(x.target)} から、${cond(bare(x.args[0]).body)}ものを選ぶ` };
      // 文字列の Remove は、位置で取り除く
      if (/^remove$/i.test(name) && x.args && x.args[0] && bare(x.args[0]).type === 'number' && (x.args[1] ? bare(x.args[1]).type === 'number' : bare(x.target).type === 'string')) return { effect: 'r', text: `${noun(x.target)} の ${noun(x.args[0])} 文字目（0 から数える）から${x.args[1] ? ` ${noun(x.args[1])} 文字` : '後ろ'}を取り除く` };
      // 文字列の Contains は大文字と小文字を区別する。-like や -match とは違う
      const strict = /^contains$/i.test(name) && x.args && x.args[0] && /[a-z]/i.test(literal(bare(x.args[0])) || '') && (stringy(x.target) || bare(x.target).type === 'member' || typeof a.text(x.target) === 'string');
      return m ? { effect: m[0], text: fill(m[1], noun(x.target), x.args || []) + (strict ? '（大文字と小文字を区別する）' : '') } : null;
    }
    const typeName = (name) => { const t = Net.typeText(name || ''); return t ? `${t}（\u0001[${name}]\u0002）` : `\u0001${name}\u0002`; };

    const isReplace = (y) => y.type === 'binary' && base(y.op) === 'replace';
    // 正規表現 … に合う所を … に置き換える
    function replacing(y) {
      const p = y.right.type === 'array' ? y.right.items : [y.right];
      return `正規表現 ${noun(p[0])} に合う所を${p[1] ? ` ${noun(p[1])} に置き換える` : 'すべて取り除く'}${/^c/i.test(y.op) ? '（大文字と小文字を区別して）' : ''}`;
    }
    // -replace を続けて書いたもの
    function replaced(x) {
      const steps = [];
      let from = x;
      for (; isReplace(bare(from)); from = bare(from).left) steps.push(replacing(bare(from)));
      steps.reverse();
      const count = steps.length;
      if (count > MANY) steps.length = FEW;
      const last = steps.pop();
      const to = [...steps.map((t) => t.replace(/(置き換え|取り除い?)[くる](（[^（）]*）)?$/, (_, w, n) => `${w === '取り除' ? '取り除い' : w}て${n || ''}`)), last];
      return `${noun(from)} の、${to.join('、さらに、')}${count > MANY ? `（など、${count} 回の置き換えを続けて行う）` : ''}`;
    }

    // 計算の演算子。文の形
    function verb(x) {
      const y = bare(x);
      if (y.type === 'call') {
        const s = shifted(y);
        if (s) return `${s}の日時を求める`;
        const m = methodOf(y);
        if (m) return m.text;
        return y.static && typeOf(y) ? `${typeName(typeOf(y))} の ${code(y.name)} を呼び出す` : `${noun(y.target)} の ${code(y.name)} を呼び出す`;
      }
      if (y.type === 'binary') {
        const op = base(y.op);
        const cs = y.op.toLowerCase() !== op && /^c/i.test(y.op) ? '（大文字と小文字を区別して）' : '';
        const l = noun(y.left);
        const r = noun(y.right);
        switch (op) {
          case 'replace': {
            return replaced(y);
          }
          case 'split': {
            // 右は、区切り、多くても何個か、読み方の順
            const [by, max, how] = y.right.type === 'array' ? y.right.items : [y.right];
            const plain = how && /simplematch/i.test(literal(how) || '');
            const word = max && literal(max) !== null && !/^\d+$/.test(a.textOf(max)) && !/^-?\d+$/.test(literal(max));
            return `${l} を、${bare(by).type === 'scriptblock' ? '{ } の条件に合う文字' : plain ? `文字 ${noun(by)}` : `正規表現 ${noun(by)} に合う所`}${plain || bare(by).type === 'scriptblock' ? 'の所' : ''}で分ける${word ? `（2 つ目には個数を書くので、${noun(max)} ではエラーになる）` : max && a.textOf(max) !== '0' ? `（多くても ${noun(max)} 個まで）` : ''}${cs}`;
          }
          case 'join': return `${l} を ${r} でつないで、1 つの文字列にする`;
          case 'f': {
            const n = y.right.type === 'array' ? y.right.items.length : 1;
            const spots = [...new Set(((literal(y.left) === null ? a.textOf(y.left) : literal(y.left)).match(/\{(\d+)[^{}]*\}/g) || []))];
            const several = bare(y.right).type === 'call' || bare(y.right).type === 'var';
            return n === 1 && spots.length === 1 ? `${l} の \u0001${spots[0]}\u0002 の所に、${r} を入れる` : `${l} の {0} などの所に、${r} を${n > 1 || several ? '順に' : ''}入れる`;
          }
          case 'as': return `${l} を ${r} にする（できなければ空になる）`;
          // 左が数なら、右が文字列でも足し算になる
          case '+': if (a.sums && a.sums.has(y)) {
            const [h, ...rest] = a.sums.get(y);
            const empty = /^(?:\[ordered\])?@\{\s*\}$/i.exec(a.textOf(h));
            return empty && rest.length === 1 ? `${noun(rest[0])} の写しを${/^\[/.test(empty[0]) ? '、順番を保つ形で' : ''}作る` : `${(empty ? rest : [h, ...rest]).map(noun).join('と、')}を、1 つに合わせる`;
          }
            if (y.right.missing) return `${l} と、${r}を計算する`; return stringy(y.left) || (stringy(y.right) && bare(y.left).type !== 'number') ? `${chain(y).map(noun).join(' と ')} をつなぐ` : `${code(y)} を計算する`;
          case '-': case '*': case '/': case '%':
            if (y.right.missing) return `${l} と、${r}を計算する`;
            return `${code(y)} を計算する${op === '%' ? '（% は割った余り）' : ''}`;
          case 'band': case 'bor': case 'bxor': case 'shl': case 'shr': return `${code(y)} をビットごとに計算する`;
          case '??': return `${l} が空（\u0001$null\u0002）なら ${r} を、そうでなければ ${l} を使う`;
          case '..': return `${l} から ${r} までの${letters(y) ? '文字' : '数'}を順に作る`;
          default: {
            const some = bare(y.left);
            if (/^(?:array|arrayexpr)$/.test(some.type) || (some.type === 'binary' && some.op === '..')) { const t = cond(y); if (/ の中に、.*ものがある$/.test(t)) return t.replace(/ の中に、(.*)ものがある$/, ' から、$1ものだけを取り出す'); }
            return `${cond(y).replace(/の$/, '')}かを調べる`;
          }
        }
      }
      if (y.type === 'unary') {
        const op = y.op.toLowerCase();
        if (op === '++') return `${noun(y.child)} を 1 増やす`;
        if (op === '--') return `${noun(y.child)} を 1 減らす`;
        if (op === 'not' || op === '!') return `${cond(y).replace(/の$/, '')}かを調べる`;
        if (/join$/.test(op)) return `${noun(y.child)} を、間に何も入れずにつないで、1 つの文字列にする`;
        if (/split$/.test(op)) return `${noun(y.child)} を、空白で分ける`;
      }
      if (y.type === 'ternary') return `${cond(y.cond)}ときは ${noun(y.yes)}、そうでなければ ${noun(y.no)} にする`;
      if (y.type === 'cast' && bare(y.child).type === 'call') return `${verb(y.child)}。結果は${Net.typeText(y.to.name) || code(y.to)}にする`;
      return '';
    }
    // 'a'..'z' のような、文字の並び
    const letters = (x) => [x.left, x.right].every((v) => /^\D$/.test(literal(bare(v)) || ''));
    const stringy = (x) => chain(x).some((y) => bare(y).type === 'string');
    // + でつないだものを、左から順に
    function chain(x) {
      const out = [];
      const rest = [x];
      while (rest.length) { const z = rest.pop(); const y = bare(z); if (y.type === 'binary' && y.op === '+') rest.push(y.right, y.left); else out.push(z); }
      return out;
    }

    // 条件。no が真なら、合わないときの言い方。「とき」や「もの」が続く形で返す
    function cond(x, no = false) {
      if (x && x.missing) return '（まだ書いていない条件）に合う';
      if (!x) return '';
      return deep > MAX_DEEP ? `${code(x)} が ${no ? 'False' : 'True'} になる` : shallow(x, () => condOf(x, no));
    }
    function condOf(x, no) {
      const k = no ? 1 : 0;
      if (x.type === 'pipeline' || x.type === 'block' || x.type === 'body') {
        const y = only(x);
        if (y) return cond(y, no);
        const p = x.type === 'pipeline' ? x : x.body && x.body.length === 1 ? x.body[0] : null;
        if (p && p.type === 'pipeline' && p.elems.length === 1 && p.elems[0].type === 'command') {
          const c = a.byNode.get(p.elems[0]);
          if (c && c.name === 'Test-Path' && c.bind) {
            const v = c.bind.get('Path') || c.bind.get('LiteralPath');
            const t = c.bind.get('PathType');
            if (v && v.value) return `${/^leaf$/i.test(literal(t && t.value) || '') ? 'ファイル ' : /^container$/i.test(literal(t && t.value) || '') ? 'フォルダー ' : ''}${noun(v.value)} が${no ? 'ない' : 'ある'}`;
          }
          if (c && c.name === 'Get-Command' && c.bind && c.bind.get('Name')) return `コマンド ${noun(c.bind.get('Name').value)} が${no ? '見つからない' : '見つかる'}`;
        }
        const last = p && p.type === 'pipeline' && p.elems[p.elems.length - 1];
        const lc = last && last.type === 'command' && a.byNode.get(last);
        // True か False を返すコマンド。ほかは、結果があるかどうかで決まる
        const asks = !lc || /^(?:Test|Confirm)-/i.test(lc.name) || (lc.bind && ['Quiet', 'Contains', 'Match'].some((n) => lc.bind.get(n)));
        if (lc && lc.name === 'Read-Host') return `打ち込まれた文字が空${no ? 'の' : 'ではない'}`;
        if (lc && lc.name === 'Compare-Object') return `${code(x)} で、違いが${no ? '見つからない' : '見つかる'}`;
        if (!asks) return `${code(x)} の結果が${no ? '空か False の' : '空でも False でもない'}`;
        return `${code(x)} の結果が ${no ? 'False' : 'True'} になる`;
      }
      if (x.type === 'paren') { const y = only(x.inner); return cond(y || x.inner, no); }
      if (x.type === 'unary' && /^(?:-?not|!)$/i.test(x.op)) return cond(x.child, !no);
      if (x.type === 'binary') {
        const raw = x.op.toLowerCase().replace(/^-/, '');
        const op = base(raw);
        const opOf = (y) => base(y.op.toLowerCase().replace(/^-/, ''));
        if (op === 'and' || op === 'or') {
          const all = root.PsParse.chainOf(x, (y) => /^(?:and|or)$/.test(opOf(y)));
          // 長くつないだものは、はじめのいくつかだけを書く
          const l = all.length > MANY ? all.slice(0, FEW - 1) : all;
          const more = all.length > MANY ? `、など、${all.length + 1} 個の条件の${all.some((y) => opOf(y) !== opOf(all[0])) ? '組み合わせ' : (opOf(x) === 'and') !== no ? 'すべて' : 'どれか'}に合う` : '';
          const out = [wrap(l[0].left, opOf(l[0]), no)];
          let opens = 0;
          l.forEach((y, k) => {
            out.push(out.pop().replace(/の$/, ''));
            if (k && opOf(l[k - 1]) !== opOf(y)) { opens++; out.push('」という'); }
            out.push((opOf(y) === 'and') !== no ? '、かつ、' : '、または、', wrap(y.right, opOf(y), no));
          });
          return '「'.repeat(opens) + (more ? out.join('').replace(/の$/, '') + more : out.join(''));
        }
        if (op === 'xor' && root.PsParse.chainOf(x, (y) => opOf(y) === 'xor').length > 3) return `${code(x)} が ${no ? 'False' : 'True'} になる`;
        if (op === 'xor') return `「${cond(x.left, false).replace(/の$/, '')}」と「${cond(x.right, false).replace(/の$/, '')}」の${no ? '両方か、どちらでもない' : '片方だけが当てはまる'}`;
        const right = bare(x.right);
        if ((op === 'eq' || op === 'ne') && (isNull(right) || isNull(bare(x.left)))) {
          const other = isNull(right) ? x.left : x.right;
          return `${noun(other)} が空（\u0001$null\u0002）${(op === 'eq') !== no ? 'の' : 'ではない'}`;
        }
        if ((op === 'eq' || op === 'ne') && right.type === 'var' && /^(?:true|false)$/i.test(right.name)) return cond(x.left, ((op === 'eq') === /^true$/i.test(right.name)) === no);
        if ((op === 'eq' || op === 'ne') && right.type === 'string' && right.value === '' && !right.parts && !right.missing) return `${noun(x.left)} が空の文字列${(op === 'eq') !== no ? 'の' : 'ではない'}`;
        // 左が配列なら、True か False ではなく、合うものだけが残る。条件では、残ったものがあるかを見る
        const many = bare(x.left);
        if ((many.type === 'array' || many.type === 'arrayexpr' || (many.type === 'binary' && many.op === '..')) && COMPARE[op] && !/^(?:not)?(?:contains|in)$|^is/.test(op)) return `${noun(x.left)} の中に、${COMPARE[op][0].replace(/^が ?/, '').replace('{b}', () => noun(x.right)).replace(/の$/, '')}ものが${no ? 'ない' : 'ある'}`;
        const lk = a.kinds.get(many) || '';
        const dated = DATE[op] && (isDate(x.left) || isDate(x.right) || lk === 'date');
        const form = (dated ? DATE : COMPARE)[op];
        if (form) return tidy(`${noun(x.left)} ${form[k].replace('{b}', () => (op === 'is' || op === 'isnot' ? (right.type === 'type' ? Net.typeText(right.name) || code(right) : noun(right)) : noun(x.right)))}`).replace(/ (?=[がの])/, ' ') + caseNote(raw);
        return `${code(x)} が ${no ? 'False' : 'True'} になる`;
      }
      if (x.type === 'member' && x.name.type === 'string') {
        const b = BOOL[String(x.name.value).toLowerCase()];
        if (b) return isIt(x.target) ? b[k] : `${noun(x.target)} が${b[k]}`;
        if (/^(?:count|length)$/i.test(x.name.value)) return `${noun(x)} が 0 ${no ? 'の' : 'ではない'}`;
        // True か False ではない項目は、空かどうかで決まる
        const p = propText(x.name.value, a.kinds.get(x) || '');
        if (p && !/か$/.test(p)) return `${noun(x)} が空${no ? 'の' : 'ではない'}`;
      }
      if (x.type === 'var') {
        const low = x.name.toLowerCase();
        if (low === 'true') return no ? 'いつも合わない' : 'いつも合う';
        if (low === 'false') return no ? 'いつも合う' : 'いつも合わない';
        if (low === '?') return `直前のコマンドが${no ? 'うまくいかなかった' : 'うまくいった'}`;
        if (BOOL[low]) return BOOL[low][k];
      }
      if (x.type === 'call' && x.name.type === 'string') {
        const n = x.name.value.toLowerCase();
        if (n === 'isinrole' && /administrator/i.test(a.textOf(x.args[0]))) return `管理者として動いて${no ? 'いない' : 'いる'}`;
        if (/^should(?:process|continue)$/.test(n)) return n === 'shouldprocess' ? `実行してよい（${q('-WhatIf')} が付いて${no ? 'いるか、確かめて断られた' : 'いなくて、確かめたときも「はい」だった'}）`.replace('してよい', no ? 'しない' : 'してよい') : `確かめて、${no ? '断られた' : '「はい」だった'}`;
        const t = noun(x.target);
        if (!x.static && /^(?:trim|trimstart|trimend|toupper|tolower|tostring|substring)$/.test(n)) return `${noun(x)} が空${no ? 'の' : 'ではない'}`;
        const v = x.args[0] ? noun(x.args[0]) : '';
        if (x.static && n === 'isnullorempty') return `${v} が空${no ? 'ではない' : 'の'}`;
        if (x.static && n === 'isnullorwhitespace') return `${v} が空か空白だけ${no ? 'ではない' : 'の'}`;
        if (!x.static && v) {
          if (n === 'contains') return `${t} の中に ${v} が${no ? 'ない' : 'ある'}`;
          if (n === 'containskey') return `${t} に ${v} という名前が${no ? 'ない' : 'ある'}`;
          if (n === 'startswith') return `${t} が ${v} で${no ? '始まらない' : '始まる'}`;
          if (n === 'endswith') return `${t} が ${v} で${no ? '終わらない' : '終わる'}`;
        }
        if (/^(?:exists)$/.test(n) && x.static) return `${v} が${no ? 'ない' : 'ある'}`;
      }
      // 変数だけを条件にしたとき。何が入っているか分からないので、False とみなされるもの（空、0）も書く
      if (x.type === 'var' && !a.flags.has(x.name.toLowerCase())) return no ? `${noun(x)} が空か 0 か False の` : `${noun(x)} が空でも 0 でも False でもない`;
      return `${noun(x)} が ${no ? 'False' : 'True'} になる`;
    }
    // 「かつ」と「または」が混ざるときは、かっこで囲む
    function wrap(x, op, no) {
      const y = bare(x);
      const t = cond(x, no);
      return y.type === 'binary' && /^-?(?:and|or)$/i.test(y.op) && base(y.op.replace(/^-/, '')) !== op ? `「${t.replace(/の$/, '')}」という` : t;
    }
    const isNull = (x) => x && x.type === 'var' && /^null$/i.test(x.name);
    function isDate(x) {
      const y = bare(x);
      if (isNow(x) || isNow(y)) return true;
      if (y.type === 'call' && shifted(y)) return true;
      if (y.type === 'cast') return /datetime/i.test(y.to.name);
      if (y.type === 'member' && y.name.type === 'string') return /^(?:last\w*time|creationtime|starttime|date|timecreated|timegenerated|lastlogon|lastlogondate|passwordlastset|whencreated|whenchanged|now|today)$/i.test(y.name.value);
      return y.type === 'var' && a.vars.get(y.name.toLowerCase()) === 'date';
    }

    // ---------- コマンドの引数の値 ----------

    // Active Directory の -Filter。項目の名前に $_. を付けて、Where-Object の条件と同じように読む
    function adFilter(v) {
      const y = bare(v);
      const text = y.type === 'scriptblock' ? a.textOf(y).slice(1, -1) : y.type === 'string' ? y.kind === 'double' ? a.textOf(y).slice(1, -1) : y.value : null;
      if (text !== null && text.trim() === '*') return 'すべての';
      if (text === null || !/\s-\w/.test(text)) return `${noun(v)} に合う`;
      const sub = root.CmdletAnalyze.analyze(text.replace(/(^|[\s(])([A-Za-z][\w-]*)(?=\s+-(?:eq|ne|like|notlike|gt|ge|lt|le|approx)\b)/gi, '$1$_.$2'));
      const y2 = !sub.tree.errors.length && only(sub.ast);
      if (!y2) return `${noun(v)} に合う`;
      for (const k of sub.kinds.keys()) if (k.type === 'member' && isIt(k.target)) sub.kinds.set(k, 'ad');
      return make(sub).cond(y2).replace(/\u0001\$_\.([\w-]+)\u0002/g, '\u0001$1\u0002');
    }

    const PROPS = /^(?:Property|ExpandProperty|ExcludeProperty|GroupBy)$/;
    // 計算して作る項目 @{ n='名前'; e={ 式 } }
    function calc(x) {
      const of = (re) => { const p = x.pairs.find((q) => q.key.type === 'string' && re.test(q.key.value)); return p ? p.value : null; };
      const n = of(/^[nl]/i);
      const yes = (re) => { const v = of(re); return v ? !/^\$false$/i.test(a.textOf(v)) : null; };
      const down = yes(/^desc/i);
      const up = yes(/^asc/i);
      return { name: n && literal(only(n)), order: down === null && up === null ? '' : down || up === false ? '大きい' : '小さい', expr: of(/^e/i) && only(of(/^e/i)), format: of(/^f/i) };
    }
    // b は bind の 1 つ。c はコマンド
    // イベントログの記録の重さは、番号で書く
    const levelOf = (key, v) => { const t = /^level$/i.test(literal(key) || '') && LEVELS[a.textOf(only(v) || v)]; return t ? `（${t}）` : ''; };
    function value(b, c) {
      const p = b.param;
      const v = b.value;
      if (!v) return '…';
      if (p.name === 'FilterScript' && v.type === 'scriptblock') return cond(v.body);
      if (p.kind === 'b' && v.type === 'scriptblock') return '次のコマンド';
      if (p.name === 'Properties' && literal(v) === '*') return 'すべて';
      if (p.name === 'Filter' && c.spec && c.spec.module === 'ActiveDirectory') return adFilter(v);
      if (p.kind === 'h' && /^Filter/.test(p.name)) {
        const h = bare(v);
        if (h.type !== 'hash' || !h.pairs.length) return `${noun(v)} に合う`;
        const one = (x) => { const y = bare(only(x.value) || x.value) || {}; const say = (z) => noun(z) + levelOf(x.key, z); return `${code(x.key)} が ${y.type === 'array' && y.items.length <= 4 ? y.items.map(say).join(' か ') : x.value ? say(x.value) : '（まだ書いていない値）'}`; };
        return h.pairs.length <= 4 ? `${h.pairs.map(one).join('、')} の` : `${h.pairs.slice(0, 3).map(one).join('、')} など、${h.pairs.length} 個の条件に合う`;
      }
      if (PROPS.test(p.name)) {
        const items = bare(v).type === 'array' ? bare(v).items : [v];
        // Sort-Object で、順を書いた項目があれば、ほかの項目の順も書く
        const mixed = c.name === 'Sort-Object' && items.some((i) => i.type === 'hash' && calc(i).order);
        const order = c.bind && c.bind.get('Descending') ? '大きい' : '小さい';
        const f = (i) => (mixed && !(i.type === 'hash' && calc(i).order) ? `${one(i)} の${order}順` : one(i));
        const one = (i) => {
          const t = literal(i);
          if (i.type === 'hash') {
            const h = calc(i);
            const y = h.expr && (h.expr.type === 'scriptblock' ? only(h.expr.body) : literal(h.expr) === null && h.expr);
            const what = h.name ? `計算して作る項目 \u0001${h.name}\u0002` : h.expr && literal(h.expr) !== null ? propName(literal(h.expr), c.getKind) : y ? noun(y) : '計算した値';
            // Sort-Object では、項目ごとに順を変えられる
            return `${what}${c.name === 'Sort-Object' && h.order ? ` の${h.order}順` : ''}`;
          }
          if (i.type === 'scriptblock') { const y = only(i.body); return y ? noun(y) : '計算した値'; }
          return t !== null && !/[*?]/.test(t) ? propName(t, c.getKind) : t === '*' ? 'すべての項目' : noun(i);
        };
        return list(items, f);
      }
      if (b.hidden && !b.from) return codeOf(v.value);
      // 残りの値をすべて受け取る引数（Write-Host a b）に、空白で区切って並べた値
      const more = p.kind === 'b' ? [] : c.bind.bound.filter((x) => x.param === p && x !== b);
      if (more.length && c.bind.bound.find((x) => x.param === p) === b) return list([v, ...more.map((x) => x.value)], noun);
      if (/^(?:Path|LiteralPath|FilePath)$/.test(p.name) && /^\.{1,2}[\\/]?$/.test(literal(v) || '')) return /^\.\./.test(literal(v)) ? '1 つ上のフォルダー' : '今いるフォルダー';
      if (v.type === 'param' || bare(v).type === 'member') return isNow(v) ? noun(v) : code(v);
      return noun(v);
    }

    return { code, noun, verb, cond, member, propName, propText, methodOf, openingOf, openingBy, replacing, value, calc, isNow, levelOf, tidy, list, typeName, isIt, hash };
  }

  root.CmdletPhrase = { make, codeOf, tidy, base };
}(typeof window === 'undefined' ? globalThis : window));
