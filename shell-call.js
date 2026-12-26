/*
 * PowerShell や cmd を、別に動かす書き方（powershell -File a.ps1、pwsh -Command "…"、cmd /c …）を読む。
 *
 * of(c, a) は、c（analyze.js のコマンド）がこの形なら次のものを返す。違えば null
 *   text    1 つの文
 *   effect  変更が起きるか（dict/base.js の r、s、c、m）
 *   what    変わることの文
 *   inner   中で動かすコマンドを読んだ結果（explain.js の結果。書いていないか、決まらなければ null）
 *   at      inner のもとになった範囲
 *   rows    引数ごとの { start, end, text }
 *   encoded 読めない形（-EncodedCommand）で渡しているか
 *   lost    渡す前に置き換わってしまう変数（"…$_…"）
 */
(function (root) {
  'use strict';

  const q = (s) => `\u0001${s}\u0002`;
  // 名前、短い書き方、値をとるか、説明
  const OPTIONS = [
    ['File', 'f', 1, 'スクリプト {v} を動かす。後ろは、スクリプトに渡す引数'],
    ['Command', 'c', 1, 'ここから後ろを、コマンドとして動かす'],
    ['CommandWithArgs', 'cwa', 1, 'コマンド {v} を動かす。後ろは、コマンドに渡す引数（$args に入る）'],
    ['EncodedCommand', 'e ec en enc', 1, '読めない形（Base64）に変えたコマンドを、もとに戻して動かす'],
    ['ExecutionPolicy', 'ex ep', 1, 'スクリプトを動かしてよいかの決まりを、この 1 回だけ {v} にする'],
    ['WindowStyle', 'w', 1, 'ウィンドウの出し方を {v} にする'],
    ['WorkingDirectory', 'wd wo', 1, '{v} から始める'],
    ['ConfigurationName', 'config', 1, '接続の設定 {v} で始める'],
    ['InputFormat', 'inp if', 1, '受け取るデータの形を {v} にする'],
    ['OutputFormat', 'o of', 1, '出すデータの形を {v} にする'],
    ['Version', 'v', 0, 'PowerShell の版を出す'],
    ['NoProfile', 'nop', 0, '起動したときに読む設定ファイル（プロファイル）を読まない'],
    ['NoLogo', 'nol', 0, 'はじめの案内の文を出さない'],
    ['NoExit', 'noe', 0, '終わっても閉じず、続けて使えるようにする'],
    ['NonInteractive', 'noni', 0, '途中で入力を求めない'],
    ['Interactive', 'i', 0, '続けて使えるように開く'],
    ['Login', 'l', 0, 'ログインしたときの設定を読む（Linux と macOS）'],
    ['Sta', '', 0, '画面の部品を使える動かし方（STA）にする'],
    ['Mta', '', 0, 'もう 1 つの動かし方（MTA）にする'],
    ['Help', 'h ?', 0, '使い方を出す'],
  ];
  function optionOf(name) {
    const low = name.toLowerCase();
    return OPTIONS.find((o) => o[0].toLowerCase() === low || o[1].split(' ').includes(low)) || OPTIONS.find((o) => low.length > 1 && o[0].toLowerCase().startsWith(low)) || null;
  }
  function decode(text) {
    try {
      const s = root.atob(text);
      let out = '';
      for (let k = 0; k + 1 < s.length; k += 2) out += String.fromCharCode(s.charCodeAt(k) + s.charCodeAt(k + 1) * 256);
      return /^[\s\x20-\x7e\u3000-\u9fff\uff00-\uffef]+$/.test(out) ? out : '';
    } catch { return ''; }
  }

  const cache = new WeakMap();
  function of(c, a) {
    if (!c.native || !/^(?:powershell|pwsh|cmd)$/.test(c.native.name) || !c.node.args.length) return null;
    if (!cache.has(c)) cache.set(c, c.native.name === 'cmd' ? cmd(c, a) : shell(c, a));
    return cache.get(c);
  }

  function cmd(c, a) {
    const { args } = c.node;
    const k = args.findIndex((x) => /^\/[ck]$/i.test(a.textOf(x)));
    if (k < 0 || !args[k + 1]) return null;
    const from = { start: args[k + 1].start, end: args[args.length - 1].end };
    const one = args.length === k + 2 ? root.CmdletAnalyze.literal(args[k + 1]) : null;
    const text = q(one === null ? a.src.slice(from.start, from.end) : one);
    const stay = /k$/i.test(a.textOf(args[k]));
    const line = `コマンドプロンプト（cmd）で ${text} を動かす${stay ? '（終わっても閉じない）' : ''}`;
    return { text: line, effect: 'm', what: line, inner: null, at: null, lost: null, rows: [...args.slice(0, k).map((x) => ({ start: x.start, end: x.end, text: 'オプション' })), { start: args[k].start, end: args[k].end, text: stay ? '後ろの命令を動かしたあとも、閉じずに残る' : '後ろの命令を動かして、終わる' }, { ...from, text: 'コマンドプロンプトで動かす命令' }] };
  }

  function shell(c, a) {
    const { literal } = root.CmdletAnalyze;
    const name = c.native.name === 'pwsh' ? 'PowerShell 7' : 'Windows PowerShell 5.1';
    const { args } = c.node;
    const rows = [];
    const more = [];
    let script = null; // -File の値
    let from = null; // -Command の範囲
    let source = null; // 中で動かすコマンド
    let lost = null;
    let block = null;
    let info = '';
    let encoded = false;
    for (let k = 0; k < args.length; k++) {
      const x = args[k];
      const raw = a.textOf(x);
      const m = x.type === 'param' ? [raw, x.name] : /^\/(\w+)$/.exec(raw);
      let o = m && optionOf(m[1]);
      if (m && !o) { rows.push({ start: x.start, end: x.end, text: 'オプション' }); continue; }
      // 名前を書かないと、5.1 は -Command、7 は -File とみなす
      const bare = !o;
      if (bare) o = optionOf(c.native.name === 'pwsh' && x.type !== 'scriptblock' ? 'File' : 'Command');
      const five = o[0] === 'Version' && c.native.name === 'powershell' && args[k + 1] && /^\d/.test(a.textOf(args[k + 1]));
      const v = bare ? x : o[2] || five ? x.value || args[k + 1] : null;
      if (o[0] === 'Command') {
        if (!bare) rows.push({ start: x.start, end: x.end, text: o[3] });
        if (!v) break;
        from = { start: v.start, end: args[args.length - 1].end };
        const alone = v === args[args.length - 1];
        if (alone && v.type === 'scriptblock') block = v;
        else source = alone && v.type === 'string' && v.kind !== 'bare' ? literal(v) : a.src.slice(from.start, from.end);
        if (source === null) lost = /\$(?:_|PSItem)\b/i.exec(a.textOf(v));
        rows.push({ ...from, text: '動かすコマンド' });
        break;
      }
      const text = o[3].replace('{v}', () => (v ? q(literal(v) === null ? a.textOf(v) : literal(v)) : '…'));
      rows.push({ start: x.start, end: v ? v.end : x.end, text: five ? `PowerShell ${q(a.textOf(v))} の動きに合わせて動かす` : text });
      if (v && v !== x && v !== x.value) k++;
      if (o[0] === 'File') {
        script = v;
        for (const y of args.slice(k + 1)) rows.push({ start: y.start, end: y.end, text: 'スクリプトに渡す引数' });
        break;
      }
      if (o[0] === 'CommandWithArgs' && v) {
        source = literal(v);
        from = { start: v.start, end: v.end };
        for (const y of args.slice(k + 1)) rows.push({ start: y.start, end: y.end, text: 'コマンドに渡す引数' });
        break;
      }
      if (o[0] === 'EncodedCommand' && v) { encoded = true; source = decode(literal(v) || ''); from = { start: v.start, end: v.end }; }
      if (o[0] === 'ExecutionPolicy' && v) more.push(`実行ポリシーは、この 1 回だけ ${q(literal(v) || a.textOf(v))}`);
      if (o[0] === 'WindowStyle' && /^h/i.test(literal(v) || '')) more.push('ウィンドウは出さない');
      if (o[0] === 'NoExit') more.push('終わっても閉じない');
      if (/^(?:Version|Help)$/.test(o[0]) && !five) info = o[0] === 'Help' ? `${name} の使い方を出す` : `${name} の版を出す`;
    }
    const tail = more.map((t) => `（${t}）`).join('');
    const base = { rows, lost, encoded, inner: null, at: null, block };
    if (info) return { ...base, text: info, effect: 'r', what: '' };
    if (script) { const text = `${name} で、スクリプト ${q(literal(script) || a.textOf(script))} を動かす${tail}`; return { ...base, text, effect: 'm', what: text }; }
    if (block) return { ...base, text: `${name} で、次のコマンドを動かす${tail}`, effect: 'r', what: '' };
    if (source) {
      const inner = root.CmdletExplain.explain(source);
      const e = inner.effect || { level: 'maybe', what: [] };
      return { ...base, text: `${name} で、次のコマンドを動かす${tail}`, effect: { read: 'r', shell: 'r', maybe: 'm', change: 'c' }[e.level], what: `${name} で、${e.what.join('、')}`, inner, at: from };
    }
    if (from) { const text = `${name} で ${q(a.src.slice(from.start, from.end))} を動かす${tail}`; return { ...base, text, effect: 'm', what: text }; }
    const text = `${name} を開く${tail}`;
    return { ...base, text, effect: 'm', what: text };
  }

  root.CmdletShellCall = { of };
}(typeof window === 'undefined' ? globalThis : window));
