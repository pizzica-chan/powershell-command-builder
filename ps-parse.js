/*
 * PowerShell の文を読んで木にする。
 * 入力の途中でも画面を動かせるように、誤りがあっても止まらず、読めた所までの木と誤りの一覧を返す。
 *
 * 文字の区切り方は、文の始まり、式の中、コマンドの引数で変わる（PowerShell の決まり）。
 * コマンドの引数では、a.txt や C:\work のように、引用符がなくても文字列になる。
 *
 * 木の部品（どれも start と end に、入力の中の位置を持つ）
 *   block     params、attrs、named（begin / process / end など）、body（文の並び）
 *   文        pipeline chain assign if switch foreach for while dowhile function try trap data class enum using
 *             return exit throw break continue
 *   pipeline  elems に、command か cmdexpr（式）が並ぶ
 *   式        string number var binary unary ternary array arrayexpr subexpr paren hash scriptblock type cast
 *             member call index
 */
(function (root) {
  'use strict';

  const DASH = /[-\u2013\u2014\u2015]/;
  const SQ = /['\u2018\u2019\u201a\u201b]/;
  const DQ = /["\u201c\u201d\u201e]/;
  const BLANK = /[ \t\f\v\u00a0\u0085\u3000\u2000-\u200a\u202f\u205f\u1680]/;
  const LETTER = /[\p{L}\p{Nl}_]/u;
  const WORD = /[\p{L}\p{Nd}\p{Nl}_]/u;
  // コマンドの引数で、必ず次の語が始まる文字
  const FORCE = /^$|[\s\u0085\0&(),;{}|]/;
  const AFTER_NUMBER = /^$|[\s\u0085\0&(),;{}|!#%*+\-./<=>\]]/;
  const NUMBER = /^(?:0x[0-9a-f]+(?:ul|us|uy|lu|l|s|y|u|n)?|0b[01]+(?:ul|us|uy|l|s|y|u|n)?|(?:\d+(?:\.(?!\.)\d*)?|\.\d+)(?:e[+-]?\d+)?(?:ul|us|uy|l|s|y|u|n|d)?)(?:kb|mb|gb|tb|pb)?/i;

  const KEYWORDS = new Set('begin break catch class configuration continue data define do dynamicparam else elseif end enum exit filter finally for foreach from function hidden if in param process return static switch throw trap try until using var while clean parallel sequence inlinescript workflow'.split(' '));
  const STATEMENTS = new Set('if switch foreach for while do function filter workflow configuration try trap data class enum using return exit throw break continue'.split(' '));
  const BLOCKS = new Set(['begin', 'process', 'end', 'dynamicparam', 'clean']);

  // 2 つの値の間に書く演算子と、結び付きの強さ
  const LEVEL = {};
  const level = (n, names, cased) => { for (const x of names.split(' ')) { LEVEL[x] = n; if (cased) { LEVEL[`i${x}`] = n; LEVEL[`c${x}`] = n; } } };
  level(1, 'and or xor');
  level(2, 'band bor bxor');
  level(5, 'eq ne gt ge lt le like notlike match notmatch replace split contains notcontains in notin', true);
  // -shl と -shr は、比較と同じ強さで、足し算より弱い
  level(5, 'is isnot as join shl shr');
  level(12, 'f');
  const UNARY = new Set(['not', 'bnot', 'join', 'split', 'isplit', 'csplit']);
  const SEVEN = { '&&': '`&&` と `||` でのつなぎ', '?:': '`条件 ? 値 : 値` の書き方', '??': '`??` と `??=`', '?.': '`?.` と `?[]`', back: '最後の `&`（裏で動かす）', esc: '文字列の中の `\u0060e`', uni: '文字列の中の `\u0060u{ }`', clean: '`clean` のブロック' };

  const MAX_DEPTH = 200;
  // $a.b.c.d … と続けて書ける数
  const MAX_MEMBERS = 500;
  const dash = (c) => c !== '' && DASH.test(c);
  const isSq = (c) => c !== '' && SQ.test(c);
  const isDq = (c) => c !== '' && DQ.test(c);
  const force = (c) => FORCE.test(c);
  const letter = (c) => c !== '' && LETTER.test(c);
  const word = (c) => c !== '' && WORD.test(c);
  const code = (s) => `\u0001${s}\u0002`;

  const ESCAPES = { 0: '\0', a: '\x07', b: '\b', e: '\x1b', f: '\f', n: '\n', r: '\r', t: '\t', v: '\v' };

  function parse(src) {
    let i = 0;
    let depth = 0;
    let inWorkflow = false;
    const n = src.length;
    const errors = [];
    const comments = [];
    const keywords = [];
    const operators = [];
    const traps = []; // 誤りではないが、思ったとおりに動かない書き方
    const seven = new Map(); // PowerShell 7 からの書き方と、その位置

    const at = (k = 0) => (i + k < n ? src[i + k] : '');
    const starts = (s) => src.startsWith(s, i);
    const error = (message, start, end, incomplete = false) => {
      // 読むのをやめたあとは、( などが閉じていないことになるが、本当の誤りではない
      if (errors.length && errors[errors.length - 1].stop) return;
      // 同じ所の誤りを重ねて出さない
      if (errors.some((e) => e.start === start && (e.incomplete === incomplete || e.message === message))) return;
      errors.push({ message, start, end: Math.max(end, start), incomplete });
    };
    const node = (type, start, props) => ({ type, start, end: i, ...props });
    const newer = (key, start, end) => { if (!seven.has(key)) seven.set(key, { text: SEVEN[key], start, end }); };
    const op = (start, end, text) => { operators.push({ start, end, text }); };

    // ---------- 空白、コメント、改行 ----------

    const isNewline = (c) => c === '\n' || c === '\r';
    function newlineAt(k) { return src[k] === '\r' && src[k + 1] === '\n' ? 2 : isNewline(src[k]) ? 1 : 0; }

    function lineComment() {
      const start = i;
      while (i < n && !isNewline(src[i])) i++;
      if (!comments.some((x) => x.start === start)) comments.push({ type: 'comment', text: src.slice(start, i), start, end: i });
    }
    function blockComment() {
      const start = i;
      const end = src.indexOf('#>', i + 2);
      i = end < 0 ? n : end + 2;
      if (end < 0) error(`${code('<#')} で始まるコメントが閉じていません。${code('#>')} が必要です`, start, start + 2, true);
      if (!comments.some((x) => x.start === start)) comments.push({ type: 'comment', block: true, text: src.slice(start, i), start, end: i });
    }
    // 同じ行の空白とコメントを飛ばす。行末の ` は、次の行に続く印
    function ws() {
      for (;;) {
        const c = at();
        if (c === '') return;
        if (BLANK.test(c)) i++;
        else if (c === '`' && newlineAt(i + 1)) i += 1 + newlineAt(i + 1);
        else if (c === '`' && at(1) !== '' && BLANK.test(at(1))) {
          // ` のあとに空白があると、次の行に続かない
          let k = i + 1;
          while (k < n && BLANK.test(src[k])) k++;
          if (newlineAt(k) && !traps.some((x) => x.start === i)) traps.push({ text: `行の終わりの ${code('`')} のあとに空白があるので、次の行に続きません。空白を消してください`, start: i, end: k });
          i += 2;
        } else if (c === '#') { lineComment(); return; } else if (c === '<' && at(1) === '#') blockComment();
        else return;
      }
    }
    // 改行も飛ばす
    function nl() {
      for (;;) {
        ws();
        const k = newlineAt(i);
        if (!k) return;
        i += k;
      }
    }

    // ---------- 語 ----------

    // 位置 i から、キーワードになりうる語を読む。進めない
    function peekWord() {
      let k = i;
      if (!letter(src[k] || '')) return '';
      while (k < n && word(src[k])) k++;
      return src.slice(i, k);
    }
    // 文の始まりに書いたキーワード。if.txt のように続く文字があれば、キーワードではない
    function keywordHere(set) {
      const w = peekWord();
      const low = w.toLowerCase();
      if (!w || !set.has(low) || !force(at(w.length))) return '';
      return low;
    }
    function takeKeyword(w) {
      keywords.push({ start: i, end: i + w.length, text: w });
      i += w.length;
    }
    function nextIs(w) {
      const got = peekWord().toLowerCase();
      return got === w && (force(at(w.length)) || !word(at(w.length)));
    }

    function expect(ch, what, open) {
      if (at() === ch) { i++; return true; }
      const eof = i >= n;
      error(eof ? `${what}が閉じていません。${code(ch)} が必要です` : `ここに ${code(ch)} が必要です`, eof && open !== undefined ? open : i, eof && open !== undefined ? open + 1 : i + 1, eof);
      return false;
    }

    // ---------- 文字列 ----------

    function escape() { // ` のあと。i は ` の次
      const c = at();
      i++;
      if (c === 'u' && at() === '{') {
        const m = /^\{([0-9a-fA-F]{1,6})\}/.exec(src.slice(i, i + 9));
        if (m) { newer('uni', i - 2, i + m[0].length); i += m[0].length; try { return String.fromCodePoint(parseInt(m[1], 16)); } catch (_) { return ''; } }
      }
      if (c === 'e') newer('esc', i - 2, i);
      return c in ESCAPES ? ESCAPES[c] : c;
    }

    function singleString() {
      const start = i;
      i++;
      let value = '';
      for (;;) {
        if (i >= n) { error(`${code("'")} で始まる文字列が閉じていません`, start, start + 1, true); return node('string', start, { kind: 'single', value, parts: null, open: true }); }
        if (isSq(at())) {
          if (isSq(at(1))) { value += at(); i += 2; continue; }
          i++;
          return node('string', start, { kind: 'single', value, parts: null });
        }
        value += at();
        i++;
      }
    }

    // 文字列の中の $ から始まるもの。変数か $( ) なら部品を返す。ただの $ なら null
    function dollar(inString) {
      const start = i;
      if (at(1) === '(') return subexpr();
      const v = variable(false, inString);
      if (!v) i = start;
      return v;
    }

    function doubleString() {
      const start = i;
      i++;
      const parts = [];
      let value = '';
      const text = (s) => { value += s; const last = parts[parts.length - 1]; if (last && last.type === 'text') { last.value += s; last.end = i; } else parts.push({ type: 'text', value: s, start: i - 1, end: i }); };
      for (;;) {
        const c = at();
        if (c === '') { error(`${code('"')} で始まる文字列が閉じていません`, start, start + 1, true); return node('string', start, { kind: 'double', value, parts, open: true }); }
        if (isDq(c)) {
          if (isDq(at(1))) { i += 2; text(c); continue; }
          i++;
          return node('string', start, { kind: 'double', value, parts });
        }
        if (c === '`') { i++; if (i < n) { const x = escape(); text(x); } continue; }
        if (c === '$') {
          const p = dollar(true);
          if (p) { parts.push(p); value += src.slice(p.start, p.end); continue; }
        }
        i++;
        text(c);
      }
    }

    function hereString() {
      const start = i;
      const single = isSq(at(1));
      i += 2;
      while (BLANK.test(at()) && at() !== '') i++;
      if (!newlineAt(i)) {
        error(`${code(single ? "@'" : '@"')} のあとは、すぐに改行してください。中身は次の行から書きます`, start, i + 1, i >= n);
        while (i < n && !isNewline(src[i])) i++;
        return node('string', start, { kind: single ? 'single' : 'double', here: true, value: '', parts: single ? null : [], open: true });
      }
      i += newlineAt(i);
      const from = i;
      const parts = [];
      const closing = (k) => (single ? isSq(src[k] || '') : isDq(src[k] || '')) && src[k + 1] === '@';
      let textFrom = i;
      const flush = (to) => { if (to > textFrom) parts.push({ type: 'text', value: src.slice(textFrom, to), start: textFrom, end: to }); };
      let line = true;
      for (;;) {
        if (i >= n) {
          const m = /^[ \t]+['"]@/m.exec(src.slice(from));
          error(m ? `終わりの ${code(single ? "'@" : '"@')} は、行のいちばん前に書いてください。前に空白があると、終わりになりません` : `${code(single ? "@'" : '@"')} で始まる文字列が閉じていません。行のはじめに ${code(single ? "'@" : '"@')} が必要です`, start, start + 2, true);
          flush(n);
          return node('string', start, { kind: single ? 'single' : 'double', here: true, value: src.slice(from, n), parts: single ? null : parts, open: true });
        }
        if (line && closing(i)) {
          const end = i > from ? i - (src[i - 1] === '\n' && src[i - 2] === '\r' ? 2 : 1) : i;
          const value = src.slice(from, Math.max(from, end));
          flush(i);
          i += 2;
          return node('string', start, { kind: single ? 'single' : 'double', here: true, value, parts: single ? null : parts });
        }
        line = false;
        const k = newlineAt(i);
        if (k) { i += k; line = true; continue; }
        if (!single && at() === '`') { i += Math.min(2, n - i); if (isNewline(src[i - 1])) line = true; continue; }
        if (!single && at() === '$') {
          const s = i;
          const p = dollar(true);
          if (p) { flushTo(s); parts.push(p); textFrom = i; continue; }
        }
        i++;
      }
      function flushTo(k) { flush(k); }
    }

    // $ か @ から始まる変数。変数でなければ null
    function variable(splat, inString) {
      const start = i;
      i++;
      if (!splat && at() === '{') {
        i++;
        let name = '';
        while (i < n && at() !== '}') {
          if (at() === '`') { i++; if (i < n) name += escape(); } else { name += at(); i++; }
        }
        if (i >= n) error(`${code('${')} が閉じていません。${code('}')} が必要です`, start, start + 2, true);
        else i++;
        if (!name) error('変数の名前がありません', start, i);
        return makeVar(name, start, true, false);
      }
      const c = at();
      if (c === '$' || c === '?' || c === '^') {
        if (splat) return null;
        i++;
        return makeVar(c, start, false, false);
      }
      if (!word(c) && c !== ':') return null;
      let name = '';
      while (i < n) {
        const x = at();
        if (word(x) || x === '?') { name += x; i++; } else if (x === ':') {
          if (at(1) === ':') break;
          name += x;
          i++;
        } else break;
      }
      if (/:$/.test(name)) {
        error(inString ? `${code(`$${name}`)} の ${code(':')} が、変数の名前の一部として読まれます。${code(`\${${name.slice(0, -1)}}:`)} と書いてください` : `${code(`$${name}`)} のあとに、変数の名前が必要です`, start, i, i >= n && !inString);
      }
      return makeVar(name, start, false, splat);
    }
    function makeVar(name, start, braces, splat) {
      const m = /^([^:]+):(.+)$/s.exec(name);
      return node('var', start, { name: m ? m[2] : name, scope: m ? m[1] : '', full: name, braces, splat });
    }

    // ---------- 数 ----------

    // 位置 i の数。続く文字によっては数ではなくなる
    function numberHere(inCommand) {
      const sign = (at() === '+' || dash(at())) ? 1 : 0;
      const m = NUMBER.exec(src.slice(i + sign, i + sign + 80));
      if (!m) return null;
      const end = i + sign + m[0].length;
      const next = src[end] || '';
      if (inCommand ? !force(next) : !(AFTER_NUMBER.test(next) || next === '?' || next === ':' || dash(next))) return null;
      const start = i;
      i = end;
      return node('number', start, { text: src.slice(start, end) });
    }

    // ---------- コマンドの引数の、引用符のない語 ----------

    function generic(start = i) {
      const parts = [];
      let value = '';
      let quoted = false;
      let from = i;
      const flush = (to) => { if (to > from) parts.push({ type: 'text', value: src.slice(from, to), start: from, end: to }); };
      while (i < n && !force(at())) {
        const c = at();
        if (c === '`') {
          if (newlineAt(i + 1)) break;
          i++;
          if (i < n) value += escape();
        } else if (isSq(c)) { const s = singleString(); value += s.value; quoted = true; } else if (isDq(c)) {
          flush(i);
          const s = doubleString();
          value += s.value;
          quoted = true;
          parts.push(...s.parts);
          from = i;
        } else if (c === '$') {
          const s = i;
          const p = dollar(true);
          if (p) { flush(s); parts.push(p); value += src.slice(p.start, p.end); from = i; } else { value += c; i++; }
        } else { value += c; i++; }
      }
      flush(i);
      return node('string', start, { kind: 'bare', value, parts: parts.some((p) => p.type !== 'text') ? parts : null, quoted });
    }

    // ---------- 式 ----------

    function deep(fn) {
      if (depth > MAX_DEPTH) {
        error('入れ子が深すぎるので、ここから先は読めません', i, n);
        errors[errors.length - 1].stop = true;
        i = n;
        return node('string', i, { kind: 'bare', value: '', parts: null, missing: true });
      }
      depth++;
      try { return fn(); } finally { depth--; }
    }

    // 2 つの値の間にある演算子。なければ null。進めない
    function binaryHere() {
      const c = at();
      if (dash(c)) {
        const m = /^[a-z]+/i.exec(src.slice(i + 1, i + 14));
        if (m) {
          const name = m[0].toLowerCase();
          return LEVEL[name] && !word(src[i + 1 + m[0].length] || '') ? { name, level: LEVEL[name], len: m[0].length + 1 } : null;
        }
        if (dash(at(1)) || at(1) === '=') return null;
        return { name: '-', level: 9, len: 1 };
      }
      if (c === '+') return at(1) === '+' || at(1) === '=' ? null : { name: '+', level: 9, len: 1 };
      if (c === '*' || c === '/' || c === '%') return at(1) === '=' || (c === '*' && at(1) === '>') ? null : { name: c, level: 10, len: 1 };
      if (c === '.' && at(1) === '.') return { name: '..', level: 13, len: 2 };
      if (c === '?' && at(1) === '?' && at(2) !== '=') return { name: '??', level: 7, len: 2 };
      return null;
    }

    function expression() {
      return deep(() => {
        const start = i;
        const cond = binary(0);
        if (!cond) return null;
        const save = i;
        nlIfTernary();
        if (at() === '?' && !(at(1) === '?' || at(1) === '.' || at(1) === '[')) {
          newer('?:', i, i + 1);
          op(i, i + 1, '?');
          i++;
          nl();
          const yes = expression() || missing('値');
          nl();
          if (at() !== ':') { error(`${code('?')} に対応する ${code(':')} がありません`, i, i + 1, i >= n); return node('ternary', start, { cond, yes, no: null }); }
          op(i, i + 1, ':');
          i++;
          nl();
          const no = expression() || missing('値');
          return node('ternary', start, { cond, yes, no });
        }
        i = save;
        return cond;
      });
    }
    function nlIfTernary() { ws(); }

    function binary(min) {
      const start = i;
      let left = arrayLiteral();
      if (!left) return null;
      for (;;) {
        const save = i;
        ws();
        const o = binaryHere();
        if (!o || o.level <= min) { i = save; return left; }
        const opStart = i;
        i += o.len;
        op(opStart, i, src.slice(opStart, i));
        if (o.name === '??') newer('??', opStart, i);
        nl();
        const right = binary(o.level) || missing(`${code(src.slice(opStart, opStart + o.len))} の右側の値`);
        left = node('binary', start, { op: o.name, opStart, opEnd: opStart + o.len, left, right });
      }
    }

    function missing(what) {
      const eof = i >= n;
      error(`${what}がありません`, eof ? n : i, eof ? n : i + 1, eof);
      return node('string', i, { kind: 'bare', value: '', parts: null, missing: true });
    }

    function arrayLiteral() {
      const start = i;
      const first = unary();
      if (!first) return null;
      const items = [first];
      for (;;) {
        const save = i;
        ws();
        if (at() !== ',') { i = save; break; }
        op(i, i + 1, ',');
        i++;
        nl();
        const x = unary();
        if (!x) { items.push(missing(`${code(',')} のあとの値`)); break; }
        items.push(x);
      }
      return items.length > 1 ? node('array', start, { items }) : first;
    }

    function unary() {
      return deep(() => {
        const start = i;
        const c = at();
        if (c === '') return null;
        if (c === '!') {
          i++;
          op(start, i, '!');
          nl();
          const child = unary() || missing(`${code('!')} のあとの値`);
          return node('unary', start, { op: 'not', child });
        }
        if (c === ',') {
          i++;
          op(start, i, ',');
          nl();
          const child = unary() || missing(`${code(',')} のあとの値`);
          return node('unary', start, { op: ',', child });
        }
        if (c === '+' || dash(c)) {
          const m = dash(c) && /^[a-z]+/i.exec(src.slice(i + 1, i + 10));
          if (m) {
            const name = m[0].toLowerCase();
            if (!UNARY.has(name) || word(at(1 + m[0].length))) return null;
            i += 1 + m[0].length;
            op(start, i, src.slice(start, i));
            nl();
            const child = unary() || missing(`${code(src.slice(start, start + 1 + m[0].length))} のあとの値`);
            return node('unary', start, { op: name, child });
          }
          const twice = c === '+' ? at(1) === '+' : dash(at(1));
          if (!twice && /[\d.]/.test(at(1))) { const x = numberHere(false); if (x) return postfix(x); }
          i += twice ? 2 : 1;
          op(start, i, src.slice(start, i));
          if (!twice || !isNewline(at())) nl();
          const child = unary() || missing(`${code(src.slice(start, start + (twice ? 2 : 1)))} のあとの値`);
          return node('unary', start, { op: `${twice ? '++' : ''}`.replace('++', c === '+' ? '++' : '--') || (c === '+' ? '+' : '-'), child, prefix: twice });
        }
        const x = primary(false);
        if (!x) return null;
        // ++ と -- は、値のすぐあとに書く
        const save = i;
        ws();
        if ((starts('++') || (dash(at()) && dash(at(1)))) && x.type !== 'number' && x.type !== 'string') {
          const s = i;
          i += 2;
          op(s, i, src.slice(s, i));
          return node('unary', start, { op: src[s] === '+' ? '++' : '--', child: x, post: true });
        }
        i = save;
        return x;
      });
    }

    function subexpr() { // $( か @(
      const start = i;
      const array = at() === '@';
      i += 2;
      const body = statements(')');
      expect(')', array ? `${code('@(')} ` : `${code('$(')} `, start);
      return node(array ? 'arrayexpr' : 'subexpr', start, { body });
    }
    function paren() {
      const start = i;
      i++;
      nl();
      let inner = null;
      if (at() === ')') error(`${code('( )')} の中が空です`, start, i + 1);
      else if (i < n) inner = assignment();
      nl();
      if (!expect(')', `${code('(')} `, start) && i < n) skipTo(')');
      return node('paren', start, { inner });
    }
    // 対になる閉じかっこの所まで飛ばす
    function skipTo(close) {
      let d = 0;
      while (i < n) {
        const c = at();
        if (c === close && !d) { i++; return; }
        if (c === '(' || c === '{') d++;
        else if (c === ')' || c === '}') { if (!d) return; d--; } else if (isSq(c)) { singleString(); continue; }
        i++;
      }
    }
    function scriptBlock() {
      const start = i;
      i++;
      const body = block('}');
      expect('}', `${code('{')} `, start);
      return node('scriptblock', start, { body });
    }

    function hash() {
      const start = i;
      i += 2;
      const pairs = [];
      for (;;) {
        separators();
        if (at() === '}' || i >= n) break;
        const from = i;
        const key = hashKey();
        if (!key) { error(`${code('@{ }')} の中は、${code('名前 = 値')} の形で書きます`, i, i + 1); skipTo('}'); return node('hash', start, { pairs }); }
        ws();
        if (at() !== '=') {
          error(`${code(src.slice(key.start, key.end))} のあとに ${code('=')} が必要です`, i < n ? i : key.start, i < n ? i + 1 : key.end, i >= n);
          pairs.push(node('pair', from, { key, value: null }));
          if (i >= n) break;
          while (i < n && !isNewline(at()) && at() !== ';' && at() !== '}') i++;
          continue;
        }
        op(i, i + 1, '=');
        i++;
        nl();
        const had = errors.length;
        const value = statement(true) || missing(`${code(`${src.slice(key.start, key.end)} =`)} のあとの値`);
        // @{ a = 1, b = 2 } のように、「,」で区切っている
        if (value && errors.length > had && /,\s*$/.test(src.slice(value.start, i)) && /^[\w"']+\s*=/.test(src.slice(i))) {
          errors.length = had;
          const comma = src.lastIndexOf(',', i);
          error(`${code('@{ }')} の中の区切りは、${code(',')} ではなく ${code(';')} か改行です`, comma, comma + 1);
          pairs.push(node('pair', from, { key, value }));
          continue;
        }
        pairs.push(node('pair', from, { key, value }));
        ws();
        if (at() !== '}' && at() !== ';' && !isNewline(at()) && i < n) {
          error(at() === ',' ? `${code('@{ }')} の中の区切りは、${code(',')} ではなく ${code(';')} か改行です` : `ここで ${code('@{ }')} の項目を区切ってください。区切りは ${code(';')} か改行です`, i, i + 1);
          while (i < n && !isNewline(at()) && at() !== ';' && at() !== '}') i++;
        }
      }
      expect('}', `${code('@{')} `, start);
      return node('hash', start, { pairs });
    }
    function hashKey() {
      const c = at();
      if (letter(c)) {
        const start = i;
        while (word(at())) i++;
        return node('string', start, { kind: 'bare', value: src.slice(start, i), parts: null, key: true });
      }
      return unary();
    }

    // [ ] の中の、型の名前
    function typeName() {
      const start = i;
      i++;
      nl();
      const from = i;
      let d = 0;
      while (i < n) {
        const c = at();
        if (c === '[') d++;
        else if (c === ']') { if (!d) break; d--; } else if (c === '(' || c === ';' || c === '{' || c === '}' || c === '$' || isNewline(c)) break;
        else if (isSq(c) || isDq(c)) break;
        i++;
      }
      const name = src.slice(from, i).trim();
      let args = null;
      if (at() === '(') { // 属性
        const open = i;
        i++;
        args = [];
        for (;;) {
          nl();
          if (at() === ')' || i >= n) break;
          const s = i;
          const w = /^([\p{L}_][\p{L}\p{Nd}_]*)[ \t]*(=(?!=))?/u.exec(src.slice(i, i + 80));
          if (w) {
            i += w[1].length;
            const nameEnd = i;
            ws();
            if (at() === '=') { i++; nl(); const v = expressionNoComma() || missing('値'); args.push(node('attrarg', s, { name: w[1], nameEnd, value: v })); } else args.push(node('attrarg', s, { name: w[1], nameEnd, value: null }));
          } else {
            const v = expressionNoComma();
            if (!v) break;
            args.push(v);
          }
          nl();
          if (at() !== ',') break;
          i++;
        }
        nl();
        if (!expect(')', `${code('(')} `, open) && i < n) skipTo(')');
        nl();
      }
      const open = start;
      if (at() === ']') i++;
      else error(i >= n ? `${code('[')} が閉じていません。${code(']')} が必要です` : `型の名前の終わりに ${code(']')} が必要です`, i >= n ? open : i, i >= n ? open + 1 : i + 1, i >= n);
      if (!name) error('型の名前がありません', start, i, i >= n);
      else if (/[<>*?|&%!]/.test(name)) error(`${code(name)} は、型の名前として正しくありません`, from, from + name.length);
      return node('type', start, { name, args });
    }
    // 呼び出しの引数では、, が引数の区切りになる
    function expressionNoComma() {
      return deep(() => {
        const start = i;
        const go = (min) => {
          const from = i;
          let left = unary();
          if (!left) return null;
          for (;;) {
            const save = i;
            ws();
            const o = binaryHere();
            if (!o || o.level <= min) { i = save; return left; }
            const opStart = i;
            i += o.len;
            op(opStart, i, src.slice(opStart, i));
            if (o.name === '??') newer('??', opStart, i);
            nl();
            const right = go(o.level) || missing(`${code(src.slice(opStart, opStart + o.len))} の右側の値`);
            left = node('binary', from, { op: o.name, opStart, opEnd: opStart + o.len, left, right });
          }
        };
        const cond = go(0);
        if (!cond) return null;
        const save = i;
        ws();
        if (at() === '?' && !(at(1) === '?' || at(1) === '.' || at(1) === '[')) {
          newer('?:', i, i + 1);
          op(i, i + 1, '?');
          i++;
          nl();
          const yes = expressionNoComma() || missing('値');
          nl();
          if (at() === ':') { op(i, i + 1, ':'); i++; nl(); } else error(`${code('?')} に対応する ${code(':')} がありません`, i, i + 1, i >= n);
          const no = expressionNoComma() || missing('値');
          return node('ternary', start, { cond, yes, no });
        }
        i = save;
        return cond;
      });
    }

    // 1 つの値。inCommand は、コマンドの引数として書いてあるか
    function primary(inCommand) {
      const c = at();
      const start = i;
      let x = null;
      if (c === '$') {
        if (at(1) === '(') x = subexpr();
        else {
          x = variable(false, false);
          if (!x) { i = start; if (inCommand) return generic(); i++; error(`${code('$')} のあとに、変数の名前が必要です`, start, i, i >= n); return node('var', start, { name: '', scope: '', full: '', braces: false, splat: false }); }
          if (x.end > start && inCommand && !force(at()) && at() !== '.' && at() !== '[' && at() !== '=' && !starts('::') && !(at() === '?' && (at(1) === '.' || at(1) === '['))) {
            i = start;
            return generic();
          }
        }
      } else if (c === '@') {
        const d = at(1);
        if (d === '(') x = subexpr();
        else if (d === '{') x = hash();
        else if (isSq(d) || isDq(d)) x = hereString();
        else if (word(d)) { x = variable(true, false); if (!inCommand) error(`${code(src.slice(start, i))} のように ${code('@')} を付けた変数は、コマンドの引数にだけ書けます。値として使うときは ${code(`$${x.full}`)} と書いてください`, start, i); return x; } else { i++; error(`${code('@')} だけでは使えません`, start, i, i >= n); return node('string', start, { kind: 'bare', value: '@', parts: null }); }
      } else if (c === '(') x = paren();
      else if (c === '{') x = scriptBlock();
      else if (isSq(c)) x = singleString();
      else if (isDq(c)) x = doubleString();
      else if (c === '[' && !inCommand) return typeExpression();
      else if (/[\d.]/.test(c)) x = numberHere(inCommand);
      if (!x) return null;
      return postfix(x, inCommand);
    }

    // [int]$x や [IO.File]::ReadAllText( )
    function typeExpression() {
      const start = i;
      const t = typeName();
      const save = i;
      if (starts('::') || at() === '.') return postfix(t, false);
      ws();
      if (t.args) nl();
      // 型のあとに値があれば、その型への変換
      const c = at();
      const more = c !== '' && !isNewline(c) && (c === '$' || c === '@' || c === '(' || c === '[' || c === '{' || isSq(c) || isDq(c) || /\d/.test(c) || (c === '.' && /\d/.test(at(1))) || (dash(c) && !binaryHere()) || (dash(c) && /[\d(.$]/.test(at(1))) || (c === '+' && /[\d+]/.test(at(1))) || c === '!');
      if (more) {
        const child = unary();
        if (child) return node('cast', start, { to: t, child });
      }
      i = save;
      if (t.args) {
        nl();
        const child = at() === '$' || at() === '[' ? unary() : null;
        if (child) return node('cast', start, { to: t, child });
        i = save;
      }
      return postfix(t, false);
    }

    function argsList() { // i は ( の所
      const open = i;
      i++;
      const args = [];
      for (;;) {
        nl();
        if (at() === ')' || i >= n) break;
        const a = expressionNoComma();
        if (!a) { missing('引数'); skipTo(')'); return args; }
        args.push(a);
        nl();
        if (at() !== ',') break;
        i++;
        nl();
        if (at() === ')') { missing(`${code(',')} のあとの引数`); break; }
      }
      if (!expect(')', `${code('(')} `, open) && i < n) skipTo(')');
      return args;
    }

    // 値のあとに続く .名前 と [番号] と ( )
    function postfix(x, inCommand) {
      const { start } = x;
      for (let count = 0; ; count++) {
        let k = i;
        while (starts('<#')) blockComment();
        const c = at();
        if (count >= MAX_MEMBERS && (c === '.' || c === '[' || c === ':' || c === '?')) {
          error(`${code('.')} や ${code('[ ]')} が続きすぎるので、ここから先は読めません`, i, n);
          i = n;
          return x;
        }
        let mark = '';
        if (c === '.' && at(1) !== '.') mark = '.';
        else if (starts('::')) mark = '::';
        else if (c === '?' && at(1) === '.' && !/\d/.test(at(2))) mark = '?.';
        else if (c === '[' || (c === '?' && at(1) === '[')) {
          const q = c === '?';
          if (q) { newer('?.', i, i + 2); i++; }
          const open = i;
          i++;
          nl();
          const index = expression() || missing('番号や名前');
          nl();
          if (at() === ']') i++;
          else error(i >= n ? `${code('[')} が閉じていません。${code(']')} が必要です` : `ここに ${code(']')} が必要です`, i >= n ? open : i, i >= n ? open + 1 : i + 1, i >= n);
          x = node('index', start, { target: x, index, safe: q });
          continue;
        } else { i = k; return x; }
        const after = at(mark.length);
        if (inCommand && (after === '' || /\s/.test(after))) { i = k; return x; }
        if (mark === '?.') newer('?.', i, i + 2);
        i += mark.length;
        nl();
        const from = i;
        let name = null;
        const d = at();
        if (letter(d) || (d === '#' && letter(at(1)))) { i++; while (word(at())) i++; name = node('string', from, { kind: 'bare', value: src.slice(from, i), parts: null }); } else if (d === '$' || d === '(' || isSq(d) || isDq(d) || d === '{') name = d === '$' ? (at(1) === '(' ? subexpr() : variable(false, false)) : d === '(' ? paren() : d === '{' ? scriptBlock() : isSq(d) ? singleString() : doubleString();
        else if (/\d/.test(d)) { while (/[\w]/.test(at())) i++; name = node('string', from, { kind: 'bare', value: src.slice(from, i), parts: null }); }
        if (!name) { name = missing(`${code(mark)} のあとの名前`); return node('member', start, { target: x, name, static: mark === '::', safe: mark === '?.' }); }
        k = i;
        // $x.OfType[int]() のように、型を渡す呼び出し
        let types = null;
        const g = at() === '[' && /^\[[\w.,\s[\]]+\]\(/.exec(src.slice(i, i + 200));
        if (g) { types = g[0].slice(1, -2); i += g[0].length - 1; }
        if (at() === '(') x = node('call', start, { target: x, name, static: mark === '::', safe: mark === '?.', types, args: argsList() });
        else if (at() === '{') { const b = scriptBlock(); x = node('call', start, { target: x, name, static: mark === '::', safe: mark === '?.', types, args: [b] }); } else x = node('member', start, { target: x, name, static: mark === '::', safe: mark === '?.' });
        x.end = i;
      }
    }

    // ---------- コマンド ----------

    // 引数を読むときに、そこで終わる文字
    const ends = () => { const c = at(); return c === '' || isNewline(c) || c === ';' || c === '|' || c === '&' || c === ')' || c === '}'; };
    // 次のコマンドを書く所で、何も書かずに終わっているか。& { } は、コマンドの始まり
    const none = () => ends() && !(at() === '&' && at(1) !== '&');

    // 書き込み先（> や 2>&1）。なければ null
    function redirection() {
      const m = /^(?:([1-6*]?)(>>?)(?:&([0-9]))?|<(?!#))/.exec(src.slice(i, i + 5));
      if (!m) return null;
      const start = i;
      if (m[0] === '<') {
        i++;
        error(`${code('<')} での入力は、PowerShell では使えません。${code('Get-Content ファイル | コマンド')} と書いてください`, start, i);
        ws();
        if (!ends()) argument(false);
        return node('redir', start, { op: '<', from: '', target: null });
      }
      const from = m[1] || '';
      if (m[3] !== undefined && m[2] === '>') {
        i += m[0].length;
        if (m[3] !== '1' && m[3] !== '2') error(`${code(m[0])} とは書けません。まとめる先は ${code('1')} だけです`, start, i);
        else if (m[3] === '2' || from === '1' || from === '') error(`${code(m[0])} は使えません。まとめる先は ${code('1')} だけです`, start, i);
        return node('redir', start, { op: '>&', from, to: m[3], target: null });
      }
      i += from.length + m[2].length;
      const opEnd = i;
      ws();
      if (ends() || at() === ',') { const eof = i >= n; error(`${code(src.slice(start, opEnd))} のあとに、書き込み先のファイルが必要です`, start, opEnd, eof || isNewline(at())); return { ...node('redir', start, { op: m[2], from, target: null }), end: opEnd }; }
      const target = argument(false);
      return node('redir', start, { op: m[2], from, target });
    }

    // 引数を 1 つ読む。, でつないだものは、まとめて 1 つの引数になる
    function argument(list = true) {
      const start = i;
      const one = () => {
        const c = at();
        if (c === '-' || dash(c)) return numberHere(true) || generic();
        if (c === '.') {
          if (/\d/.test(at(1))) { const x = numberHere(true); if (x) return x; }
          return generic();
        }
        if (c === '$' || c === '@' || c === '(' || c === '{' || isSq(c) || isDq(c)) {
          const x = primary(true);
          return x || generic();
        }
        if (/\d/.test(c)) return primary(true) || generic();
        if (c === '+') return numberHere(true) || generic();
        return generic();
      };
      const first = one();
      if (!list) return first;
      const items = [first];
      for (;;) {
        const save = i;
        ws();
        if (at() !== ',') { i = save; break; }
        op(i, i + 1, ',');
        i++;
        nl();
        if (ends()) { items.push(missing(`${code(',')} のあとの値`)); break; }
        items.push(one());
      }
      return items.length > 1 ? node('array', start, { items }) : first;
    }

    function parameterHere() {
      if (!dash(at())) return null;
      const m = /^[\p{L}_?]/u.exec(at(1));
      if (!m) return null;
      const start = i;
      let k = i + 1;
      while (k < n) {
        const c = src[k];
        if (c === ':' || /[\s{}();,|&.[]/.test(c) || BLANK.test(c)) break;
        if (isSq(c) || isDq(c)) return null;
        k++;
      }
      const name = src.slice(i + 1, k);
      i = k;
      const colon = src[k] === ':';
      if (colon) i++;
      return node('param', start, { name, nameEnd: k, colon, value: null });
    }

    function command() {
      const start = i;
      let inv = null;
      if (at() === '&' || (at() === '.' && force(at(1))) || (at() === '.' && /[$"'({]/.test(at(1)))) {
        inv = at();
        op(i, i + 1, inv);
        i++;
        ws();
        if (ends()) { error(`${code(inv)} のあとに、動かすコマンドの名前が必要です`, start, start + 1, i >= n); return node('command', start, { inv, name: null, args: [], redirs: [] }); }
      }
      let name;
      const c = at();
      if (inv && (c === '$' || c === '(' || c === '{' || c === '@' || isSq(c) || isDq(c))) name = primary(true) || generic();
      else {
        name = generic();
        // [ や = だけの所など、語にならない文字で止まらないようにする
        if (name.end === name.start) { i++; name = node('string', start, { kind: 'bare', value: src.slice(start, i), parts: null }); }
      }
      const args = [];
      const redirs = [];
      let end = i;
      let dashdash = false;
      for (;;) {
        ws();
        if (ends()) break;
        const s = i;
        const r = redirection();
        if (r) { redirs.push(r); end = i; continue; }
        if (at() === ',') { error(`${code(',')} の前に値がありません`, i, i + 1); i++; nl(); end = i; continue; }
        if (dash(at()) && dash(at(1)) && force(at(2)) && !dashdash) { i += 2; dashdash = true; args.push(node('dashdash', s, {})); end = i; continue; }
        if (!dashdash) {
          const p = parameterHere();
          if (p) {
            if (p.colon) {
              ws();
              if (ends()) error(`${code(src.slice(p.start, p.end))} のあとに、値が必要です`, p.start, p.end, i >= n);
              else if (at() !== ',') { p.value = argument(); p.end = i; }
            }
            args.push(p);
            end = i;
            continue;
          }
        }
        const a = argument();
        args.push(a);
        end = i;
        if (a.kind === 'bare' && a.value === '--%') {
          ws();
          const from = i;
          // 改行か、引用符の外の | と && と || まで
          for (let quoted = false; i < n && !isNewline(at()); i++) {
            if (at() === '"') quoted = !quoted;
            else if (!quoted && (at() === '|' || (at() === '&' && at(1) === '&'))) break;
          }
          while (i > from && /\s/.test(src[i - 1])) i--;
          if (i > from) args.push(node('string', from, { kind: 'bare', value: src.slice(from, i), parts: null, verbatim: true }));
          end = i;
          break;
        }
        if (i === s) { i++; end = i; }
      }
      i = end;
      return node('command', start, { inv, name, args, redirs });
    }

    // パイプの 1 つ分が、式で始まるか
    function startsExpression() {
      const c = at();
      const d = at(1);
      if (c === '$' || c === '(' || c === '{' || c === '[' || c === ',' || c === '!' || isSq(c) || isDq(c)) return true;
      if (c === '@') return true;
      if (c === '+') return !letter(d);
      if (dash(c)) {
        const m = /^[a-z]+/i.exec(src.slice(i + 1, i + 10));
        if (m) return UNARY.has(m[0].toLowerCase()) && !word(at(1 + m[0].length));
        return d !== '';
      }
      if (/\d/.test(c) || (c === '.' && /\d/.test(d))) { const s = i; const x = numberHere(false); i = s; return Boolean(x); }
      return false;
    }

    function pipelineElement() {
      const start = i;
      if (!startsExpression()) return command();
      const expr = expression();
      if (!expr) return command();
      const redirs = [];
      for (;;) {
        const save = i;
        ws();
        const r = /^(?:[1-6*]?>|<(?!#))/.test(src.slice(i, i + 2)) ? redirection() : null;
        if (!r) { i = save; break; }
        redirs.push(r);
      }
      return node('cmdexpr', start, { expr, redirs });
    }

    function pipeline() {
      const start = i;
      const elems = [pipelineElement()];
      const pipes = [];
      for (;;) {
        const save = i;
        ws();
        // 7 では、次の行の先頭に | を書いてもつながる
        const here = i;
        if (isNewline(at())) { nl(); if (at() !== '|' || at(1) === '|') { i = save; break; } }
        if (at() !== '|' || at(1) === '|') { i = save; break; }
        if (here !== i) seven.set('pipe', seven.get('pipe') || { text: '行のはじめに `|` を書く形', start: i, end: i + 1 });
        pipes.push({ start: i, end: i + 1 });
        op(i, i + 1, '|');
        i++;
        nl();
        if (at() === '|') { error(`${code('|')} が続いています。間にコマンドが必要です`, i, i + 1); while (at() === '|') { i++; nl(); } }
        if (none()) { const eof = i >= n; error(`${code('|')} のあとに、コマンドが必要です`, pipes[pipes.length - 1].start, pipes[pipes.length - 1].end, eof); break; }
        const x = pipelineElement();
        if (x.type === 'cmdexpr') error(`${code('|')} のあとには、値や式ではなく、コマンドを書きます。1 つずつ処理するときは ${code('ForEach-Object { }')} を使います`, x.start, x.end);
        elems.push(x);
      }
      return node('pipeline', start, { elems, pipes });
    }

    // && と || でつないだもの、最後の &
    function pipelineChain() {
      const lead = /^(?:&&|\|\|?)/.exec(src.slice(i, i + 2));
      if (lead) {
        const from = i;
        while (at() === '|' || (at() === '&' && at(1) === '&')) { i += at() === '&' ? 2 : 1; nl(); }
        error(`${code(lead[0])} の前に、コマンドが必要です`, from, from + lead[0].length, i >= n);
        if (none()) return node('pipeline', from, { elems: [], pipes: [] });
      }
      const start = i;
      const first = pipeline();
      const parts = [first];
      const ops = [];
      for (;;) {
        const save = i;
        ws();
        const two = src.slice(i, i + 2);
        if (two !== '&&' && two !== '||') { i = save; break; }
        ops.push({ text: two, start: i, end: i + 2 });
        op(i, i + 2, two);
        newer('&&', i, i + 2);
        i += 2;
        nl();
        if (none()) { error(`${code(two)} のあとに、コマンドが必要です`, ops[ops.length - 1].start, ops[ops.length - 1].end, i >= n); break; }
        parts.push(pipeline());
      }
      const save = i;
      ws();
      let background = false;
      if (at() === '&' && at(1) !== '&') { newer('back', i, i + 1); op(i, i + 1, '&'); i++; background = true; } else i = save;
      if (parts.length === 1) { if (background) { first.background = true; first.end = i; } return first; }
      return node('chain', start, { parts, ops, background });
    }

    // ---------- 文 ----------

    function separators() {
      for (;;) {
        nl();
        if (at() !== ';') return;
        i++;
      }
    }

    const ASSIGN = /^(?:=|\+=|[-\u2013\u2014\u2015]=|\*=|\/=|%=|\?\?=)/;

    // 文の並び。close まで
    function statements(close) {
      const list = [];
      for (;;) {
        separators();
        if (i >= n || at() === close) return list;
        const from = i;
        if (at() === ')' || at() === '}') {
          error(`対になる ${code(at() === ')' ? '(' : '{')} のない ${code(at())} があります`, i, i + 1);
          if (close) return list;
          i++;
          continue;
        }
        const s = statement();
        if (s) list.push(s);
        ws();
        if (i < n && !isNewline(at()) && at() !== ';' && at() !== close) {
          // 関数やブロックのあとは、改行しなくても次の文を書ける
          const free = s && (s.background || /^(?:if|switch|foreach|for|while|function|try|trap|class|enum|data|param)$/.test(s.type));
          if (!free) {
            if (at() === ')' || at() === '}') continue;
            const m = /^\S{1,20}/.exec(src.slice(i));
            unexpected(m ? m[0] : at(), s);
            while (i < n && !isNewline(at()) && at() !== ';' && at() !== close && at() !== '}' && at() !== ')') { const c = at(); if (isSq(c)) singleString(); else if (isDq(c)) doubleString(); else if (c === '{') scriptBlock(); else if (c === '(') paren(); else i++; }
          }
        }
        if (i === from) i++;
      }
    }
    // 式のあとに、続けて書けないものがあるとき
    function unexpected(text, s) {
      const e = s && s.type === 'pipeline' && s.elems.length && s.elems[s.elems.length - 1].type === 'cmdexpr' ? s.elems[s.elems.length - 1].expr : null;
      const t = /^[^\s,;()|{}]+/.exec(text);
      const shown = t ? t[0] : text[0];
      if (e && e.type === 'string' && s.elems.length === 1 && !s.elems[0].redirs.length) error(`引用符で囲んだ名前のコマンドを動かすときは、前に ${code('&')} を付けます`, e.start, i + shown.length);
      else if (/^(?:==|!=|<|>=?)$/.test(shown) || /^=/.test(shown)) error(`${code(shown)} は、ここでは使えません。比べるときは ${code('-eq')} や ${code('-lt')} などを使います`, i, i + shown.length);
      else error(`${code(shown)} が、ここにあるのは正しくありません。前との間に、演算子や区切りが必要です`, i, i + shown.length);
    }

    // braceless は、@{ } の値として読むとき
    function statement(asValue = false) {
      return deep(() => {
        const start = i;
        const c = at();
        if (c === '') return null;
        // ループの名前
        if (c === ':' && letter(at(1))) {
          const m = /^:([\p{L}\p{Nd}_]+)/u.exec(src.slice(i, i + 80));
          i += m[0].length;
          keywords.push({ start, end: i, text: m[0] });
          nl();
          const s = statement();
          if (s && /^(?:foreach|for|while|dowhile|switch)$/.test(s.type)) { s.label = m[1]; s.start = start; }
          return s;
        }
        // [属性()] のあとの param や class
        if (c === '[') {
          const save = i;
          const e0 = errors.length;
          const attrs = [];
          while (at() === '[') { attrs.push(typeName()); nl(); }
          const w = keywordHere(new Set(['param', 'class', 'enum', 'function']));
          if (w === 'class' || w === 'enum') { const s = keywordStatement(w); s.attrs = attrs; s.start = start; return s; }
          errors.length = e0;
          i = save;
        }
        const w = keywordHere(STATEMENTS);
        if (w && !(asValue && /^(?:function|filter|class|enum|using|configuration|workflow|return|exit|throw|break|continue|trap)$/.test(w))) return keywordStatement(w);
        const lost = keywordHere(new Set(['else', 'elseif', 'catch', 'finally', 'until']));
        if (lost) {
          const need = { else: 'if', elseif: 'if', catch: 'try', finally: 'try', until: 'do' }[lost];
          error(`対になる ${code(need)} のない ${code(lost)} があります`, i, i + lost.length);
          takeKeyword(lost);
          ws();
          if (at() === '(') paren();
          nl();
          return at() === '{' ? { ...scriptBlock(), type: 'scriptblock' } && null : null;
        }
        return assignment();
      });
    }
    // パイプか、代入
    function assignment() {
      return deep(() => {
        const start = i;
        const p = pipelineChain();
        if (p.type === 'pipeline' && p.elems.length === 1 && p.elems[0].type === 'cmdexpr' && !p.elems[0].redirs.length) {
          const save = i;
          ws();
          const m = ASSIGN.exec(src.slice(i, i + 3));
          if (m && !(m[0] === '=' && at(1) === '=')) {
            const left = p.elems[0].expr;
            const opStart = i;
            if (m[0] === '??=') newer('??', i, i + 3);
            i += m[0].length;
            op(opStart, i, m[0]);
            if (!assignable(left)) error(`${code(src.slice(left.start, left.end))} には、値を入れられません。${code('=')} の左側には変数などを書きます。比べるときは ${code('-eq')} を使います`, left.start, opStart + m[0].length);
            nl();
            const right = i < n && at() !== ')' && at() !== '}' && at() !== ';' ? statement(true) : null;
            if (!right) missing(`${code(`${src.slice(left.start, left.end)} ${m[0]}`)} のあとの値`);
            return node('assign', start, { left, op: DASH.test(m[0][0]) ? '-=' : m[0], opStart, opEnd: opStart + m[0].length, right });
          }
          i = save;
        }
        return p;
      });
    }
    function assignable(x) {
      if (x.type === 'var') return !x.splat;
      if (x.type === 'member' || x.type === 'index') return true;
      if (x.type === 'cast') return assignable(x.child);
      if (x.type === 'array') return x.items.every(assignable);
      if (x.type === 'paren') return Boolean(x.inner && x.inner.type === 'pipeline' && x.inner.elems.length === 1 && x.inner.elems[0].type === 'cmdexpr' && assignable(x.inner.elems[0].expr));
      return false;
    }

    // { 文 } の中身
    function braces(what) {
      nl();
      const start = i;
      if (at() !== '{') { error(`${what} のあとに、${code('{ }')} が必要です`, i < n ? i : Math.max(0, n - 1), i < n ? i + 1 : n, i >= n); return node('body', start, { body: [], none: true }); }
      i++;
      const body = statements('}');
      expect('}', `${code('{')} `, start);
      return node('body', start, { body });
    }
    // 条件がまだ書かれていないとき
    const noCondition = () => ({ inner: node('string', i, { kind: 'bare', value: '', parts: null, missing: true }), start: i, end: i });
    // ( 条件 )
    function condition(what) {
      nl();
      const start = i;
      if (at() !== '(') { error(`${code(what)} のあとに、${code('(条件)')} が必要です`, i < n ? i : Math.max(0, n - 1), i < n ? i + 1 : n, i >= n); return noCondition(); }
      i++;
      nl();
      let inner = null;
      if (at() === ')') error(`${code(what)} の条件がありません`, start, i + 1);
      else if (i < n) {
        inner = assignment(); // if ($x = Get-Item …) のように、代入も書ける
        nl();
      }
      if (at() !== ')' && i < n) {
        const m = /^\S{1,20}/.exec(src.slice(i));
        unexpected(m[0], inner);
        skipTo(')');
      } else expect(')', `${code('(')} `, start);
      return { inner: inner || noCondition().inner, start, end: i };
    }

    // カンマで区切った、引数の宣言
    function parameters(open) {
      const list = [];
      for (;;) {
        nl();
        if (at() === ')' || i >= n) break;
        const start = i;
        const attrs = [];
        while (at() === '[') { attrs.push(typeName()); nl(); }
        if (at() !== '$') { error('ここには、受け取る引数の名前（$ で始まる）が必要です', i, i + 1, i >= n); skipTo(')'); return list; }
        const name = variable(false, false);
        if (!name) { i++; error('引数の名前がありません', start, i); break; }
        let value = null;
        nl();
        if (at() === '=') { op(i, i + 1, '='); i++; nl(); value = expressionNoComma() || missing(`${code(`$${name.name} =`)} のあとの値`); nl(); }
        list.push({ ...node('parameter', start, { name, attrs, value }), end: value ? value.end : name.end });
        if (at() !== ',') break;
        i++;
        nl();
        if (at() === ')') { error(`${code(',')} のあとに、引数がありません`, i, i + 1); break; }
      }
      if (!expect(')', `${code('(')} `, open) && i < n) skipTo(')');
      return list;
    }

    // スクリプト全体か、関数や { } の中身
    function block(close) {
      const start = i;
      let params = null;
      let attrs = [];
      const using = [];
      const named = [];
      for (;;) {
        separators();
        if (keywordHere(new Set(['using'])) && !close) { using.push(keywordStatement('using')); continue; }
        break;
      }
      // 属性と param
      const save = i;
      const e0 = errors.length;
      const c0 = comments.length;
      while (at() === '[') { attrs.push(typeName()); nl(); }
      if (keywordHere(new Set(['param'])) || (/^param$/i.test(peekWord()) && at(5) === '(')) {
        const s = i;
        takeKeyword('param');
        nl();
        if (at() === '(') { const open = i; i++; params = parameters(open); } else error(`${code('param')} のあとに ${code('( )')} が必要です`, s, s + 5, i >= n);
        params = Object.assign(params || [], { start: s, end: i });
      } else { i = save; errors.length = e0; comments.length = Math.max(c0, comments.length); attrs = []; }
      separators();
      const w = keywordHere(BLOCKS);
      if (w) {
        for (;;) {
          separators();
          const k = keywordHere(BLOCKS);
          if (!k) break;
          const s = i;
          takeKeyword(k);
          if (k === 'clean') newer('clean', s, i);
          const b = braces(code(k));
          named.push({ type: 'named', kind: k, body: b.body, start: s, end: i });
        }
        separators();
        if (i < n && at() !== close) {
          error(`${code(named[0].kind)} などのブロックを使うときは、その外に文を書けません`, i, i + 1);
          const rest = statements(close);
          return node('block', start, { params, attrs, using, named, body: rest });
        }
        return node('block', start, { params, attrs, using, named, body: [] });
      }
      const body = statements(close);
      return node('block', start, { params, attrs, using, named, body });
    }

    function functionRule(w) {
      const start = i;
      takeKeyword(w);
      ws();
      const from = i;
      while (i < n && !/[\s(){};,|&]/.test(at())) i++;
      const name = src.slice(from, i);
      if (!name) error('関数の名前がありません', start, start + w.length, i >= n);
      const nameNode = { type: 'string', kind: 'bare', value: name, start: from, end: i };
      nl();
      let own = null;
      if (at() === '(') { const open = i; i++; own = parameters(open); nl(); }
      if (at() !== '{') { error(`関数 ${code(name)} の中身の ${code('{ }')} がありません`, i < n ? i : start, i < n ? i + 1 : n, i >= n); return node('function', start, { kind: w, name, nameNode, params: own || [], body: null }); }
      const open = i;
      i++;
      const body = block('}');
      expect('}', `関数 ${code(name)} の ${code('{')} `, open);
      return node('function', start, { kind: w, name, nameNode, params: own || body.params || [], body });
    }

    function keywordStatement(w) {
      const start = i;
      switch (w) {
        case 'workflow': case 'configuration': {
          const outer = inWorkflow;
          inWorkflow = true;
          const f = functionRule(w);
          inWorkflow = outer;
          if (w === 'workflow') traps.push({ start, end: start + w.length, text: `${code('workflow')} は Windows PowerShell 5.1 だけで使えます。PowerShell 7 ではエラーになります` });
          if (w === 'configuration') traps.push({ start, end: start + w.length, text: `${code('configuration')} は、Windows PowerShell 5.1 の DSC（パソコンの設定をそろえるしくみ）の書き方です。PowerShell 7 では、${code('PSDesiredStateConfiguration')} を別に入れないと動きません` });
          return f;
        }
        case 'function': case 'filter': return functionRule(w);
        case 'if': {
          takeKeyword(w);
          const clauses = [];
          const cond = condition('if');
          clauses.push({ cond, body: braces(code('if')), start });
          let otherwise = null;
          for (;;) {
            const save = i;
            nl();
            if (nextIs('elseif')) {
              const s = i;
              takeKeyword('elseif');
              const c = condition('elseif');
              clauses.push({ cond: c, body: braces(code('elseif')), start: s });
            } else if (nextIs('else')) {
              takeKeyword('else');
              nl();
              if (nextIs('if')) error(`${code('else if')} ではなく、続けて ${code('elseif')} と書きます`, i - 5, i + 2);
              otherwise = braces(code('else'));
              break;
            } else { i = save; break; }
          }
          return node('if', start, { clauses, otherwise });
        }
        case 'while': {
          takeKeyword(w);
          const cond = condition('while');
          return node('while', start, { cond, body: braces(code('while')) });
        }
        case 'do': {
          takeKeyword(w);
          const body = braces(code('do'));
          nl();
          const until = nextIs('until');
          if (!until && !nextIs('while')) { error(`${code('do { }')} のあとに、${code('while (条件)')} か ${code('until (条件)')} が必要です`, start, start + 2, i >= n); return node('dowhile', start, { body, cond: noCondition(), until: false }); }
          takeKeyword(until ? 'until' : 'while');
          return node('dowhile', start, { body, cond: condition(until ? 'until' : 'while'), until });
        }
        case 'for': {
          takeKeyword(w);
          nl();
          const open = i;
          if (at() !== '(') { error(`${code('for')} のあとに ${code('(はじめ; 条件; 1 回ごと)')} が必要です`, start, start + 3, i >= n); return node('for', start, { init: null, cond: null, step: null, body: braces(code('for')) }); }
          i++;
          const part = () => { nl(); if (at() === ';' || at() === ')' || i >= n) return null; const s = statement(true); ws(); return s; };
          const init = part();
          nl();
          if (at() === ';') i++;
          const cond = part();
          nl();
          if (at() === ';') i++;
          const step = part();
          nl();
          if (!expect(')', `${code('(')} `, open) && i < n) skipTo(')');
          return node('for', start, { init, cond, step, body: braces(code('for')) });
        }
        case 'foreach': {
          takeKeyword(w);
          ws();
          let parallel = false;
          while (dash(at()) && letter(at(1))) { const p = parameterHere(); if (/^parallel$/i.test(p.name)) parallel = p; else argument(); ws(); }
          if (parallel && !inWorkflow) error(`${code('foreach -Parallel')} は、Windows PowerShell 5.1 の ${code('workflow')} の中でだけ使えます。PowerShell 7 で同時に動かすなら ${code('値 | ForEach-Object -Parallel { }')} です`, parallel.start, parallel.end);
          parallel = Boolean(parallel);
          nl();
          if (at() !== '(') {
            // foreach { } は、パイプの中でだけ使える ForEach-Object の別名
            error(`${code('foreach')} のあとに ${code('($名前 in 値)')} が必要です`, i < n ? i : start, i < n ? i + 1 : start + 7, i >= n);
            return node('foreach', start, { name: null, list: null, parallel, body: at() === '{' ? braces(code('foreach')) : { body: [], start: i, end: i } });
          }
          const open = i;
          i++;
          nl();
          const name = at() === '$' ? variable(false, false) : null;
          if (!name) error(`${code('foreach (')} のあとに、変数の名前が必要です`, i, i + 1, i >= n);
          nl();
          let list = null;
          if (nextIs('in')) {
            takeKeyword('in');
            nl();
            if (at() === ')' || i >= n) missing(`${code('in')} のあとの値`);
            else list = pipelineChain();
          } else if (name) error(`${code(`$${name.full}`)} のあとに ${code('in')} が必要です`, i < n ? i : name.start, i < n ? i + 1 : name.end, i >= n);
          nl();
          if (at() !== ')' && i < n) { error(`ここに ${code(')')} が必要です`, i, i + 1); skipTo(')'); } else expect(')', `${code('(')} `, open);
          return node('foreach', start, { name, list, parallel, body: braces(code('foreach')) });
        }
        case 'switch': {
          takeKeyword(w);
          ws();
          const flags = [];
          let file = null;
          while (dash(at()) && letter(at(1))) {
            const p = parameterHere();
            flags.push(p);
            ws();
            const flag = ['regex', 'wildcard', 'exact', 'casesensitive', 'file'].find((f) => f.startsWith(p.name.toLowerCase()));
            if (flag === 'file') { file = p.value = argument(false); ws(); } else if (/^parallel$/i.test(p.name)) error(`${code('switch -Parallel')} は、Windows PowerShell 5.1 の ${code('workflow')} の中でだけ使えます`, p.start, p.end);
            else if (!flag) error(`${code(`-${p.name}`)} は ${code('switch')} では使えません`, p.start, p.end);
          }
          nl();
          let value = null;
          if (!file || at() === '(') { const c = condition('switch'); value = c && c.inner; }
          nl();
          const open = i;
          const cases = [];
          let other = null;
          if (at() !== '{') { error(`${code('switch')} の中身の ${code('{ }')} がありません`, i < n ? i : start, i < n ? i + 1 : n, i >= n); return node('switch', start, { flags, value, file, cases, other }); }
          i++;
          for (;;) {
            separators();
            if (at() === '}' || i >= n) break;
            const s = i;
            const def = nextIs('default') && /^default\s*\{/i.test(src.slice(i));
            const test = def ? (takeKeyword('default'), null) : argument(false);
            if (i === s) { error(`${code('switch')} の中は、${code('値 { すること }')} の形で書きます`, i, i + 1); skipTo('}'); i--; break; }
            const body = braces(def ? code('default') : code(src.slice(s, i)));
            if (def) other = { ...body, start: s };
            else cases.push({ test, body, start: s, end: i });
            if (body.none) { while (i < n && !isNewline(at()) && at() !== '}') i++; }
          }
          expect('}', `${code('{')} `, open);
          return node('switch', start, { flags, value, file, cases, other });
        }
        case 'try': {
          takeKeyword(w);
          const body = braces(code('try'));
          const catches = [];
          let final = null;
          for (;;) {
            const save = i;
            nl();
            if (nextIs('catch') && !final) {
              const s = i;
              takeKeyword('catch');
              nl();
              const types = [];
              while (at() === '[') { types.push(typeName()); nl(); if (at() === ',') { i++; nl(); } }
              catches.push({ types, body: braces(code('catch')), start: s, end: i });
              catches[catches.length - 1].end = i;
            } else if (nextIs('finally') && !final) { takeKeyword('finally'); final = braces(code('finally')); } else { i = save; break; }
          }
          if (!catches.length && !final) error(`${code('try { }')} のあとに、${code('catch { }')} か ${code('finally { }')} が必要です`, start, start + 3, i >= n || !src.slice(i).trim());
          return node('try', start, { body, catches, final });
        }
        case 'trap': {
          takeKeyword(w);
          nl();
          const to = at() === '[' ? typeName() : null;
          return node('trap', start, { to, body: braces(code('trap')) });
        }
        case 'data': {
          takeKeyword(w);
          ws();
          let name = '';
          if (letter(at())) { const s = i; while (word(at())) i++; name = src.slice(s, i); ws(); }
          while (dash(at()) && letter(at(1))) { parameterHere(); ws(); if (at() !== '{') argument(); ws(); }
          return node('data', start, { name, body: braces(code('data')) });
        }
        case 'class': case 'enum': return typeRule(w);
        case 'using': {
          takeKeyword(w);
          ws();
          const kind = peekWord().toLowerCase();
          if (!/^(?:namespace|module|assembly)$/.test(kind)) { error(`${code('using')} のあとに書けるのは、${code('namespace')}、${code('module')}、${code('assembly')} です`, start, i + kind.length, i >= n); return node('using', start, { kind: '', value: null }); }
          takeKeyword(kind);
          ws();
          const value = ends() ? null : argument(false);
          if (!value) error(`${code(`using ${kind}`)} のあとに、名前が必要です`, start, i, i >= n);
          return node('using', start, { kind, value });
        }
        case 'break': case 'continue': {
          takeKeyword(w);
          const end = i;
          ws();
          let to = null;
          if (!ends()) to = argument(false); else i = end;
          return node(w, start, { to, label: to ? src.slice(to.start, to.end) : '' });
        }
        default: { // return exit throw
          takeKeyword(w);
          const end = i;
          ws();
          let value = null;
          if (!none()) value = pipelineChain();
          else i = end;
          return node(w, start, { value });
        }
      }
    }

    function typeRule(w) {
      const start = i;
      takeKeyword(w);
      ws();
      const s = i;
      while (word(at())) i++;
      const name = src.slice(s, i);
      if (!name) error(`${code(w)} の名前がありません`, start, start + w.length, i >= n);
      ws();
      const bases = [];
      nl();
      if (at() === ':') { i++; for (;;) { nl(); const f = i; while (i < n && !/[\s,{]/.test(at())) i++; bases.push(src.slice(f, i)); nl(); if (at() !== ',') break; i++; } }
      nl();
      const members = [];
      const open = i;
      if (at() !== '{') { error(`${code(`${w} ${name}`)} の中身の ${code('{ }')} がありません`, i < n ? i : start, i < n ? i + 1 : n, i >= n); return node(w, start, { name, bases, members }); }
      i++;
      for (;;) {
        separators();
        if (at() === '}' || i >= n) break;
        const from = i;
        if (w === 'enum') {
          while (word(at())) i++;
          const label = src.slice(from, i);
          let value = null;
          ws();
          if (at() === '=') { i++; nl(); value = expression(); }
          if (!label) { error('ここには、選べる値の名前を書きます', i, i + 1); skipTo('}'); i--; break; }
          members.push(node('enumvalue', from, { name: label, value }));
        } else {
          const attrs = [];
          const mods = [];
          for (;;) {
            if (at() === '[') { attrs.push(typeName()); nl(); continue; }
            if (nextIs('static') || nextIs('hidden')) { const k = peekWord(); mods.push(k.toLowerCase()); takeKeyword(k); nl(); continue; }
            break;
          }
          if (at() === '$') {
            const v = variable(false, false);
            let value = null;
            ws();
            if (at() === '=') { i++; nl(); value = expression(); }
            members.push(node('property', from, { name: v ? v.name : '', attrs, mods, value }));
          } else if (letter(at())) {
            const f = i;
            while (word(at())) i++;
            const method = src.slice(f, i);
            nl();
            if (at() !== '(') { error(`${code(method)} のあとに ${code('( )')} が必要です`, i, i + 1, i >= n); skipTo('}'); i--; break; }
            const o = i;
            i++;
            const params = parameters(o);
            let base = null;
            nl();
            if (at() === ':') { i++; nl(); if (/^base/i.test(peekWord())) i += 4; ws(); if (at() === '(') base = argsList(); nl(); }
            const b = i;
            let body = null;
            if (at() === '{') { i++; body = block('}'); expect('}', `${code('{')} `, b); } else error(`${code(method)} の中身の ${code('{ }')} がありません`, i, i + 1, i >= n);
            members.push(node('method', from, { name: method, attrs, mods, params, base, body }));
          } else { error('クラスの中には、変数（プロパティ）か、メソッドを書きます', i, i + 1); skipTo('}'); i--; break; }
        }
        ws();
        if (i === from) i++;
      }
      expect('}', `${code('{')} `, open);
      return node(w, start, { name, bases, members });
    }

    const ast = block('');
    ast.start = 0;
    ast.end = n;
    errors.sort((a, b) => a.start - b.start);
    return { ast, errors, traps, comments, keywords, operators, seven: [...seven].map(([key, x]) => ({ ...x, plain: key === 'esc' || key === 'uni', text: x.text.replace(/`(`?[^`]+)`/g, (_, t) => code(t)) })) };
  }

  // ---------- 木をたどる ----------

  // 子の部品を順に返す
  const isNode = (x) => x && typeof x === 'object' && typeof x.start === 'number';
  function kidsOf(x) {
    const out = [];
    const push = (v) => {
      if (Array.isArray(v)) { for (const y of v) push(y); } else if (isNode(v)) out.push(v);
    };
    for (const k of Object.keys(x)) {
      // 関数に書いた引数は、中身の param と同じものを指すことがある
      if (k === 'params' && x.type === 'function' && x.body && x.body.params === x.params) continue;
      push(x[k]);
    }
    return out;
  }
  // $a + $b + $c + … は、左の中に左が入っていく。長いと、関数の呼び出しを重ねてたどれないので、続きを配列にする
  /** 左の端から外へ向かう、演算子の一覧。same を渡すと、それに合う間だけ */
  function chainOf(x, same = () => true) {
    const out = [];
    for (let y = x; y && y.type === 'binary' && same(y); y = y.left) out.push(y);
    return out.reverse();
  }
  /** 子の部品。演算子でつないだものは、つないだもの全部を左から順に返す */
  function partsOf(x) {
    if (x.type !== 'binary') return kidsOf(x);
    const l = chainOf(x);
    return [l[0].left, ...l.map((y) => y.right)].filter(isNode);
  }
  function walk(x, fn, parent = null) {
    const rest = [[x, parent]];
    while (rest.length) {
      const [y, p] = rest.pop();
      if (fn(y, p) === false) continue;
      const kids = kidsOf(y);
      for (let k = kids.length - 1; k >= 0; k--) rest.push([kids[k], y]);
    }
  }

  root.PsParse = { parse, walk, kidsOf, partsOf, chainOf, KEYWORDS };
}(typeof window === 'undefined' ? globalThis : window));
