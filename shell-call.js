/*
 * PowerShell や cmd を、別に動かす書き方（powershell -File a.ps1、pwsh -Command "…"、cmd /c …）を読む。
 *
 * bash -c "…" と wsl … の中身は unix-say.js で、aws は aws.js で読む。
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
    ['CommandWithArgs', 'commandw cwa', 1, 'コマンド {v} を動かす。後ろは、コマンドに渡す引数（$args に入る）'],
    ['EncodedCommand', 'e ec en enc', 1, '読めない形（Base64）に変えたコマンドを、もとに戻して動かす'],
    ['ExecutionPolicy', 'ex ep', 1, 'スクリプトを動かしてよいかの決まりを、この 1 回だけ {v} にする'],
    ['WindowStyle', 'w', 1, 'ウィンドウの出し方を {v} にする'],
    ['WorkingDirectory', 'wo wd', 1, '{v} から始める'],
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
  // -NoP のように、途中まで書いた名前。どこまで縮めてよいかは決まっていて、短すぎると動かない（-Con や -No）。表の 2 つ目のはじめが、いちばん短い形
  function optionOf(name) {
    const low = name.toLowerCase();
    return OPTIONS.find(([full, short]) => full.toLowerCase() === low || short.split(' ').includes(low)) || OPTIONS.find(([full, short]) => short && full.toLowerCase().startsWith(low) && low.startsWith(short.split(' ')[0])) || null;
  }
  function decode(text) {
    try {
      const s = root.atob(text);
      let out = '';
      for (let k = 0; k + 1 < s.length; k += 2) out += String.fromCharCode(s.charCodeAt(k) + s.charCodeAt(k + 1) * 256);
      return /^[\s\x20-\x7e\u3000-\u9fff\uff00-\uffef]+$/.test(out) ? out : '';
    } catch { return ''; }
  }

  // cmd に組み込まれている命令。名前 | 変更が起きるか | 説明 | 注意の重さと文
  const CMD = {
    del: ['c', (o, t) => `${t} を${/\/s\b/i.test(o) ? '、中のフォルダーのものまで' : ''}消す`, (o) => (/\/s\b/i.test(o) ? ['danger', 'フォルダーの中のファイルを、中のフォルダーのものまで消します。ごみ箱には入らず、元に戻せません'] : ['caution', '消したファイルはごみ箱に入らず、元に戻せません'])],
    rd: ['c', (o, t) => `フォルダー ${t} を${/\/s\b/i.test(o) ? '、中のものごと' : ''}消す`, (o) => (/\/s\b/i.test(o) ? ['danger', 'フォルダーを、中のものごと消します。ごみ箱には入らず、元に戻せません'] : null)],
    copy: ['c', () => 'ファイルをコピーする'], move: ['c', () => 'ファイルを移す'], ren: ['c', () => '名前を変える'], md: ['c', (o, t) => `フォルダー ${t} を作る`], mklink: ['c', () => 'リンクを作る'],
    dir: ['r', () => 'ファイルとフォルダーの一覧を出す'], type: ['r', (o, t) => `${t} の中身を出す`], echo: ['r', () => '文字を出す'], ver: ['r', () => 'Windows の版を出す'], vol: ['r', () => 'ドライブの名前を出す'], cd: ['r', () => 'フォルダーを移る'], cls: ['r', () => '画面を消してきれいにする'], pause: ['r', () => 'キーが押されるまで待つ'], set: ['r', () => '環境変数を出すか、変える（その cmd の中だけ）'], exit: ['r', () => '終わる'], assoc: ['m', () => '拡張子とアプリの関係を出すか、変える'], ftype: ['m', () => '開くアプリを出すか、変える'],
  };
  Object.assign(CMD, { erase: CMD.del, rmdir: CMD.rd, rename: CMD.ren, mkdir: CMD.md, chdir: CMD.cd });
  const LETTER = { read: 'r', shell: 'r', maybe: 'm', change: 'c' };
  const LINUX = /^(?:bash|sh|zsh)$/;
  // wsl そのものの設定や、一覧を出すもの。後ろは Linux のコマンドではない
  const WSL_OWN = /^--?(?:l|list|status|version|install|shutdown|t|terminate|unregister|update|help|s|set-\S+|import\S*|export|mount|unmount|manage|system|uninstall|debug-shell)$/;
  // 説明の項目を、中のものまで 1 行にする
  const whole = (s) => `${s.text}${s.kids.length ? `（${s.kids.map(whole).join('。')}）` : ''}`;
  // cmd の 1 行を、& と && と || と | で分けて、1 つずつ調べる
  const SCRIPT = /\.(?:ps1|psm1|bat|cmd|vbs|vbe|js|jse|wsf|hta|sh)$/i;
  const HIDDEN = '動かすファイルの中身は、ここからは分かりません。何をするかを読んで、確かめてから動かします';
  // start の、題名とオプション
  const START = /^(?:"[^"]*"\s+)?(?:\/(?:d\s*(?:"[^"]*"|\S+)|(?:node|affinity)\s+\S+|\w+)\s+)*/i;
  function cmdLine(line, depth = 0) {
    const parts = [''];
    let quoted = false;
    for (let k = 0; k < line.length; k++) {
      const ch = line[k];
      if (ch === '^' && !quoted) { parts[parts.length - 1] += line[k + 1] || ''; k++; continue; }
      if (ch === '"') quoted = !quoted;
      if (!quoted && (ch === '|' || (ch === '&' && line[k - 1] !== '>'))) { if (parts[parts.length - 1]) parts.push(''); } else parts[parts.length - 1] += ch;
    }
    return parts.map((p) => p.trim().replace(/^@?\(?\s*/, '')).filter(Boolean).map((p) => {
      const m = /^"([^"]+)"|^[^\s/"]+/.exec(p);
      if (!m) return { effect: 'm', text: '', warnings: [] };
      const name = (m[1] || m[0]).toLowerCase();
      const rest = p.slice(m[0].length).trim();
      const writes = /(?:^|[^>\d&])\d?>{1,2}\s*(?!nul\b|&)(\S+)/i.exec(rest);
      const target = (rest.replace(/\d?>{1,2}.*$/, '').match(/"[^"]*"|[^\s"]+/g) || []).filter((x) => !/^\//.test(x)).map((x) => q(x)).join('、') || '…';
      const own = Object.prototype.hasOwnProperty.call(CMD, name) ? CMD[name] : null;
      let out;
      // start と call は、後ろに書いたものを動かす
      const [next] = /^(?:start|call)$/.test(name) && depth < 5 ? cmdLine(name === 'start' ? rest.replace(START, '') : rest, depth + 1) : [];
      if (next && next.known) out = { ...next };
      else if (SCRIPT.test(name)) out = { effect: 'm', text: `スクリプト ${q(m[1] || m[0])} を動かす`, warnings: [{ level: 'caution', text: HIDDEN }], known: true };
      else if (own) {
        const w = own[2] && own[2](rest);
        out = { effect: own[0], text: own[1](rest, target), warnings: w ? [{ level: w[0], text: w[1] }] : [] };
      } else {
        const native = root.CmdletDict.nativeOf(name);
        // cmd の中から、また PowerShell や cmd を動かす
        const cloud = native && native.name === 'aws' ? root.CmdletAws.ofLine(rest.replace(/\d?>{1,2}.*$/, '')) : null;
        const again = native && /^(?:cmd|powershell|pwsh|wsl|bash|sh|zsh)$/.test(native.name) ? root.CmdletExplain.explain(p) : null;
        const e = again && again.effect && again.commands[0] && again.effect;
        const f = !e && native && !/^(?:cmd|powershell|pwsh)$/.test(native.name) ? root.CmdletDict.nativeForm(native, rest) : null;
        out = cloud || (e ? { effect: LETTER[e.level], text: again.steps.map(whole).join('。'), warnings: again.warnings.filter((w) => w.level !== 'pitfall') } : f ? { effect: f.effect, text: f.text, warnings: root.CmdletDanger.nativeRules(native.name, rest) } : { effect: 'm', text: '', warnings: [] });
      }
      if (out.known === undefined) out.known = Boolean(own || out.text);
      if (writes) { out.effect = 'c'; out.text = `${out.text ? `${out.text}、` : ''}結果を ${q(writes[1])} に書き込む`; }
      return out;
    });
  }

  const cache = new WeakMap();
  // 決まった文字列をコマンドとして動かす形（Invoke-Expression "…"、Start-Process cmd -ArgumentList "/c …"）。{ inner, code }
  function ofText(c, a) {
    if (c.kind !== 'cmdlet' || !/^(?:Invoke-Expression|Start-Process)$/.test(c.name)) return null;
    if (!cache.has(c)) {
      cache.set(c, null);
      const get = (n) => c.bind.get(n) && c.bind.get(n).value;
      let code = null;
      if (c.name === 'Invoke-Expression') {
        code = a.guess(get('Command'));
        // 'コマンド' | iex
        const e = c.piped && c.at === 1 && c.pipe.elems[0];
        if (!get('Command') && e && e.type === 'cmdexpr') code = a.guess(e.expr);
      } else {
        const file = a.guess(get('FilePath'));
        const v = root.CmdletAnalyze.bare(get('ArgumentList'));
        const list = !v ? [] : v.type === 'array' ? v.items : [v];
        const words = list.map((x) => a.guess(x));
        if (file && words.length && !words.includes(null) && /^(?:.*[\\/])?(?:cmd|powershell|pwsh)(?:\.exe)?$/i.test(file)) code = `${file.replace(/^.*[\\/]/, '')} ${words.join(' ')}`;
      }
      if (code && code.trim()) cache.set(c, { code, inner: root.CmdletExplain.explain(code) });
    }
    return cache.get(c);
  }
  // New-ScheduledTaskAction に書いた、タスクで動かすコマンド
  function ofTask(c, a) {
    if (c.kind !== 'cmdlet' || c.name !== 'New-ScheduledTaskAction') return null;
    if (!cache.has(c)) {
      const get = (n) => (c.bind.get(n) ? a.guess(c.bind.get(n).value) : '');
      const [file, args] = [get('Execute'), get('Argument')];
      cache.set(c, file && args !== null ? task(`${file} ${args}`) : null);
    }
    return cache.get(c);
  }
  // タスクスケジューラが動かすコマンド。中身を読めるのは、PowerShell と cmd と、スクリプトのファイル
  function task(line) {
    const m = /^(?:"([^"]+)"|(\S+))\s*([\s\S]*)$/.exec(line.trim());
    if (!m) return null;
    const file = m[1] || m[2];
    const shell = /^(?:.*[\\/])?(cmd|powershell|pwsh)(?:\.exe)?$/i.exec(file);
    const code = shell && m[3] ? `${shell[1]} ${m[3]}` : SCRIPT.test(file) ? `& '${file.replace(/'/g, "''")}'` : '';
    return code ? { code, inner: root.CmdletExplain.explain(code) } : null;
  }
  function of(c, a) {
    if (c.native && c.native.name === 'aws') return root.CmdletAws.of(c, a);
    if (!c.native || !(/^(?:powershell|pwsh|cmd|wsl)$/.test(c.native.name) || LINUX.test(c.native.name)) || !c.node.args.length) return null;
    if (!cache.has(c)) cache.set(c, c.native.name === 'cmd' ? cmd(c, a) : c.native.name === 'wsl' ? wsl(c, a) : LINUX.test(c.native.name) ? linux(c, a) : shell(c, a));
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
    // cmd /c "…" の外側の " " は、cmd が外す
    const list = cmdLine(one === null ? a.src.slice(from.start, from.end) : one.replace(/^"(.*)"$/, '$1'));
    const said = list.map((x) => x.text).filter(Boolean);
    const line = `コマンドプロンプト（cmd）で ${text} を動かす${said.length ? `（${said.slice(0, 4).join('。')}）` : ''}${stay ? '（終わっても閉じない）' : ''}`;
    const effect = ['c', 'm', 'r'].find((e) => list.some((x) => x.effect === e)) || 'm';
    return { text: line, effect, what: effect === 'r' ? '' : line, warnings: list.flatMap((x) => x.warnings), inner: null, at: null, lost: null, rows: [...args.slice(0, k).map((x) => ({ start: x.start, end: x.end, text: 'オプション' })), { start: args[k].start, end: args[k].end, text: stay ? '後ろの命令を動かしたあとも、閉じずに残る' : '後ろの命令を動かして、終わる' }, { ...from, text: 'コマンドプロンプトで動かす命令' }] };
  }

  // bash -c "…"。-c のない bash a.sh や、値の分からないものは null で、辞書（dict/native.js）の説明になる
  function linux(c, a) {
    const { args } = c.node;
    const words = args.map((x) => (x.type === 'param' ? a.textOf(x) : a.guess(x)));
    let k = 0;
    let flag = -1;
    for (; k < args.length && /^[-+]./.test(words[k] || '') && words[k] !== '--'; k++) {
      if (/^-[a-zA-Z]*c[a-zA-Z]*$/.test(words[k])) flag = k;
      // -o と -O は、後ろに設定の名前を取る
      if (/^[-+][a-zA-Z]*[oO]$/.test(words[k]) || /^--(?:rcfile|init-file|emulate)$/.test(words[k])) k += 1;
    }
    if (words[k] === '--') k += 1;
    if (flag < 0 || !args[k]) return null;
    // "rm -rf $dir" のように、値の分からない変数が混ざるものは、変数のまま、bash の書き方として読む
    if (typeof words[k] !== 'string') { const m = /^"([^`]*)"$/.exec(a.textOf(args[k])); words[k] = m && !/\$[({]|""/.test(m[1]) && !/^\s*\$[\w:]+/.test(m[1]) ? m[1] : null; }
    if (words[k] === null || !words[k].trim()) return null;
    const name = c.native.name;
    const range = (x) => ({ start: x.start, end: x.end });
    const rows = args.map((x, j) => ({ ...range(x), text: j === flag ? '後ろの文字列を、コマンドとして動かす' : j < k ? 'オプション' : j === k ? '動かすコマンド' : `動かすコマンドの中で ${q(`$${j - k - 1}`)} になる値` }));
    if (words.slice(0, k).some((w) => /^-[a-zA-Z]*n[a-zA-Z]*$/.test(w))) return { text: `Linux のシェル（${name}）で、書き方が正しいかだけを調べる（コマンドは動かさない）`, effect: 'r', what: '', inner: null, at: null, rows, lost: null };
    return within(`Linux のシェル（${name}）`, words[k], range(args[k]), rows, name === 'zsh');
  }
  // wsl ls -la のように、後ろに Linux のコマンドを書いたもの
  const WSL_HOW = [
    [/^(?:-d|--distribution)$/, 2, '動かす Linux の名前'], [/^(?:-u|--user)$/, 2, '動かすユーザー'], [/^--cd$/, 2, 'はじめのフォルダー'], [/^--shell-type$/, 2, 'シェルの始め方'],
    [/^~$/, 1, 'ホームフォルダーから始める'], [/^(?:-e|--exec)$/, 1, 'シェルを通さずに、後ろのコマンドを動かす'], [/^--$/, 1, 'ここから後ろは、Linux のコマンド'],
  ];
  function wsl(c, a) {
    const { args } = c.node;
    const words = args.map((x) => a.textOf(x));
    if (WSL_OWN.test(words[0])) return null;
    const rows = [];
    let k = 0;
    for (let how; k < args.length && (how = WSL_HOW.find((x) => x[0].test(words[k]))); k += how[1]) rows.push({ start: args[k].start, end: (args[k + how[1] - 1] || args[k]).end, text: how[2] });
    if (k >= args.length) return null;
    const at = { start: args[k].start, end: args[args.length - 1].end };
    const line = args.slice(k).map((x) => { const t = x.type === 'string' || x.type === 'param' ? null : a.guess(x); return typeof t === 'string' ? t : a.textOf(x); }).join(' ');
    return within('Windows の中の Linux（WSL）', line, at, [...rows, { ...at, text: '動かすコマンド' }]);
  }
  function within(where, line, at, rows, zsh = false) {
    const r = root.CmdletUnixSay.explain(line, zsh || null);
    const text = `${where}で、次のコマンドを動かす`;
    const warnings = r.error ? [{ level: 'pitfall', text: `${where}に渡すコマンドは、このままではエラーになります（${r.error}）` }] : [];
    return { text, effect: r.error ? 'm' : LETTER[r.level], what: r.error ? text : `${where}で、${r.what.join('、')}`, inner: r.steps.length ? { steps: r.steps, warnings: [] } : null, at, rows, warnings, lost: null };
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
    let vague = null; // 途中まで書いた名前が、2 つ以上に合うもの
    let block = null;
    let info = '';
    let encoded = false;
    let stdin = false; // 動かすコマンドを、パイプで受け取る
    for (let k = 0; k < args.length; k++) {
      const x = args[k];
      const raw = a.textOf(x);
      const m = x.type === 'param' ? [raw, x.name] : /^\/(\w+)$/.exec(raw);
      let o = m && optionOf(m[1]);
      if (m && !o) { if (!vague && x.type === 'param') vague = { node: x, near: OPTIONS.map((p) => p[0]).filter((p) => p.toLowerCase().startsWith(m[1].toLowerCase())) }; rows.push({ start: x.start, end: x.end, text: 'オプション' }); continue; }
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
        else source = alone && ((v.type === 'string' && v.kind !== 'bare') || v.type === 'var' || v.type === 'paren') ? a.guess(v) : a.src.slice(from.start, from.end);
        if (source !== null && source.trim() === '-') { source = null; stdin = true; }
        if (source === null) lost = /\$(?:_|PSItem)\b/i.exec(a.textOf(v));
        rows.push({ ...from, text: '動かすコマンド' });
        break;
      }
      const text = o[3].replace('{v}', () => (v ? q(literal(v) === null ? a.textOf(v) : literal(v)) : '…'));
      rows.push({ start: x.start, end: v ? v.end : x.end, text: five ? `PowerShell ${q(a.textOf(v))} の動きに合わせて動かす` : text });
      if (v && v !== x && v !== x.value) k++;
      if (o[0] === 'File' && v && literal(v) === '-') { stdin = true; break; }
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
    const base = { rows, lost, vague, encoded, inner: null, at: null, block };
    if (info) return { ...base, text: info, effect: 'r', what: '' };
    if (script) { const text = `${name} で、スクリプト ${q(literal(script) || a.textOf(script))} を動かす${tail}`; return { ...base, text, effect: 'm', what: text, warnings: [{ level: 'caution', text: HIDDEN }] }; }
    if (stdin) { const text = `${name} で、受け取った文字を、コマンドとして動かす${tail}`; return { ...base, text, effect: 'm', what: text, stdin }; }
    if (block) return { ...base, text: `${name} で、次のコマンドを動かす${tail}`, effect: 'r', what: '' };
    if (source) {
      const inner = root.CmdletExplain.explain(source);
      const e = inner.effect || { level: 'maybe', what: [] };
      return { ...base, text: `${name} で、次のコマンドを動かす${tail}`, effect: LETTER[e.level], what: `${name} で、${e.what.join('、')}`, inner, at: from };
    }
    if (from) { const text = `${name} で ${q(a.src.slice(from.start, from.end))} を動かす${tail}`; return { ...base, text, effect: 'm', what: text }; }
    const text = `${name} を開く${tail}`;
    return { ...base, text, effect: 'm', what: text };
  }

  // cmd の中だけにあるコマンドか
  const isInner = (name) => Object.prototype.hasOwnProperty.call(CMD, String(name).toLowerCase());
  root.CmdletShellCall = { isInner, of, ofText, ofTask, task, SCRIPT, HIDDEN };
}(typeof window === 'undefined' ? globalThis : window));
