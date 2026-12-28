/*
 * Linux のシェル（bash など）で動くものの注意。
 *
 * rules(line, from)  「rm -rf a && ls」のような文字列を読んで、注意の { level, text } の一覧を返す
 * words(list, from)  もう 1 語ずつに分けてあるもの（{ text, quoted, lost }）を読む。lost は、中身がここからは分からないもの
 * from は、パイプで前から渡ってくるもの
 */
(function (root) {
  'use strict';

  const SHELL = /^(?:bash|sh|zsh|dash|ksh)(?:\.exe)?$/;
  const { HIDDEN } = root.CmdletShellCall;
  // /dev/null や端末からは、ファイルに書いたコマンドを読まない
  const QUIET = /^\/dev\/(?:null|tty|pts\/\d+)$/;
  // 標準入力を、ファイルの名前で書いたもの。bash /dev/stdin は、bash だけのときと同じものを読む
  const ZERO = /^(?:\/dev\/(?:stdin|fd\/0)|\/proc\/self\/fd\/0)$/;
  const SAME = /^\/dev\/(?:stdin|fd\/0)$/; // もとの標準入力のまま。cat f | bash < /dev/stdin は、パイプから受け取る
  const { bare, slice, change } = root.ShellText;
  const { program, awk, sed, codeAt, fromInput, LANG, LOST, STDIN, DIR, FILE, REMOTE } = root.CmdletUnixCode;
  const NET = 'インターネットから受け取ったものを、中身を見ずにそのまま動かします。先にファイルに保存して、中身を読んでから動かすと安全です';
  const FOUND = '見つかったものを、まとめて消します。ごみ箱には入らず、元に戻せません';
  const DISK = 'ディスクの中身がすべて消えることがあり、元に戻せません';
  const OVER = '同じ名前のファイルがもうあると、もとの中身は消えて、元に戻せません';
  const SYSTEM = 'Linux が動くのに要るものを、変えるか消します。ログインできなくなったり、動かなくなったりすることがあります';
  const KERNEL = '動いている Linux の設定を、その場で変えます。値を間違えると、動きが遅くなったり、止まったりすることがあります';
  const GIVEN = /(?:^|[\\/\s])(?:(?:ba|z|da|k|a|c|tc|fi)?sh|cmd|powershell|pwsh)(?:\.exe)?(?=\s|$)|^\$\{?SHELL\b/i;
  const FEED = '受け取った文字を、そのままプログラムとして動かします。先に中身を読んで、確かめてから動かします';
  const OWNER = 'Linux が動くのに要るものの持ち主や権限を変えます。ログインや sudo ができなくなったり、ほかの人に中身を見られたり書き換えられたりすることがあります';
  const TAKE = 'システムの、同じ名前のファイルを上書きします。Linux が動くのに要るものも、置き換わることがあります。先に、中身の一覧（tar -tf、unzip -l、7z l）を確かめます';
  const EMPTIED = 'システムやログインの設定のファイルです。今の中身は、すべて消えます。行を足すだけなら、>> か tee -a を使います。書き換えるなら、先に控えを取ります';
  const NEARLY = 'ほとんどの行が消え、ほかの人やプログラムが書いた行もなくなります。先に控えを取ります';
  const WHOLE = '丸ごと置き換わり、ほかの人やプログラムが書いた行は消えます。先に控えを取ります';
  const LOGIN = 'ほかの人が書き換えられるので、SSH のサーバーは、鍵でのログインを断るようになります。フォルダーなら 700、ファイルなら 600 にします';
  const KEY = 'ほかの人が読めるので、ssh は、この鍵を使わなくなります。600 にします';
  const NOTMINE = '持ち主が、そのホームのユーザーでも root でもなくなります。SSH のサーバーは、鍵でのログインを断るようになります';
  const DEEP = 5; // 中で動かすものを、たどる深さ
  const MOST = 5; // 変数の値の候補を、いくつまで調べるか
  const MANY = 3000; // 中で動かすものを、いくつまで調べるか

  // /etc//passwd や /etc/./passwd や /etc/../etc/passwd を、/etc/passwd にそろえる
  function tidy(path) {
    if (!/^\//.test(path) || !/\/\/|\/\.\.?(?:\/|$)/.test(path)) return path;
    const out = [];
    for (const p of path.split('/')) if (p === '..') out.pop(); else if (p && p !== '.') out.push(p);
    return `/${out.join('/')}${/\/\.{0,2}$/.test(path) && out.length ? '/' : ''}`;
  }
  const isDisk = (t) => /^\/dev\/(?:sd|hd|vd|xvd|nvme|mmcblk|disk|mapper\/|md|dm-|loop)/.test(tidy(t));
  // 書き換えたり消したりすると、ログインできなくなったり、起動しなくなったりするファイル。/etc の中でも、ふつうの設定は含めない
  const isVital = (t) => /^\/(?:etc\/(?:(?:passwd|shadow|group|gshadow|fstab|crypttab|sudoers|ld\.so\.(?:preload|conf)|nsswitch\.conf|inittab|ssh\/sshd_config|default\/grub)\*?|(?:sudoers|pam|ssh\/sshd_config)\.d\/.+)|boot\/.+|(?:usr\/)?(?:lib\w*\/(?:.*\/)?(?:libc|ld-linux)[-.\w]*|s?bin\/(?:bash|sh|sudo|su|login|init|systemd|mount|ls|cp|mv|rm))|proc\/sysrq-trigger)$/.test(tidy(t));
  // 丸ごと移したり、中の権限を変えたりすると、動かなくなるフォルダー
  const isVitalDir = (t) => /^\/(?:\*|(?:bin|boot|dev|etc|lib\w*|proc|root|run|sbin|sys|usr|var|usr\/(?:s?bin|lib\w*)|etc\/(?:ssh|(?:sudoers|pam)\.d))(?:\/\*?)?)?$/.test(tidy(t));
  // 中身を、ほかの人に見せないもの
  const isSecret = (t) => /^\/etc\/(?:g?shadow|sudoers)/.test(tidy(t));

  // ほかのものも書き込んでいることが多く、上書きすると困るもの
  const isShared = (t) => /^(?:\/etc\/(?:hosts|crontab|exports|environment|profile)|\/var\/spool\/cron\/(?:crontabs\/)?[^/]+|(?:~|\/root|\/home\/[^/]+|\$HOME|\$\{HOME\})\/\.ssh\/authorized_keys)$/.test(tidy(t));
  // ほかの人が書けると、SSH のサーバーが鍵を使わなくなるもの（sshd_config の StrictModes）。1 つ目は、ホームのフォルダー
  const HOME = /^(~|\/root|\/home\/[^/]+|\$HOME|\$\{HOME\})(?:\/|\/\.ssh\/?|\/\.ssh\/authorized_keys)?$/;
  // 誰でも読めないと、ログインや ls で名前を引けなくなるもの
  const isPublic = (t) => /^\/etc\/(?:passwd|group|nsswitch\.conf|ld\.so\.conf)$|^\/(?:usr\/)?(?:lib|s?bin)/.test(tidy(t));
  // 要る人が読めなくなるか、ほかの人が書けるか読めるようになる、権限の指定か
  function wrongMode(mode, path) {
    if (/^[0-7]+$/.test(mode)) {
      const n = parseInt(mode, 8);
      return Boolean(n & 0o22) || (isSecret(path) && Boolean(n & 4)) || (!(n & 0o400) && !/shadow/.test(path)) || (isPublic(path) && !(n & 4));
    }
    return mode.split(',').some((part) => [...part.matchAll(/([ugoa]*)((?:[-+=][rwxXstugo]*)+)/g)].some(([, who, acts]) => [...acts.matchAll(/([-+=])([rwxXstugo]*)/g)].some(([, op, bits]) => {
      // だれかを書かない +w は、umask の分が除かれて、ふつうは持ち主だけになる
      if (op !== '-' && /w/.test(bits) && /[goa]/.test(who)) return true;
      if (op !== '-' && /r/.test(bits) && isSecret(path) && (!who || /[oa]/.test(who))) return true;
      return isPublic(path) && (!who || /[oa]/.test(who)) && (op === '-' ? /r/.test(bits) : op === '=' && !/[rugo]/.test(bits));
    })));
  }

  // $( )、` `、<( ) の終わり。文字の中の ) は数えない
  function close(s, k) {
    let deep = 1;
    for (; k < s.length; k++) {
      const ch = s[k];
      if (ch === '\\') k++;
      else if (ch === "'") { const e = s.indexOf("'", k + 1); if (e < 0) return s.length; k = e; }
      else if (ch === '(') deep++;
      else if (ch === ')' && !--deep) return k;
    }
    return s.length;
  }

  // $'…' の中の \n や \x41 を、もとの文字に戻す
  const NAMED = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', e: '\x1b', E: '\x1b', f: '\f', v: '\v' };
  const unescape = (s) => s.replace(/\\(?:x([0-9a-fA-F]{1,2})|u([0-9a-fA-F]{1,4})|([0-7]{1,3})|([\s\S]))/g, (m, x, u, o, ch) => (ch ? NAMED[ch] || ch : String.fromCharCode(x || u ? parseInt(x || u, 16) : parseInt(o, 8))));
  // ' ' の中や \ の後ろの $ と ` は、置き換わらない。mark では、別の文字にしておく
  const shut = (s) => s.replace(/\$/g, '\u0003').replace(/`/g, '\u0004');
  // 出力の分からない $(cat f) の中の空白は \u0005 にして、値の区切りと間違えないようにする
  const show = (s) => s.replace(/\u0003/g, () => '$').replace(/\u0004/g, '`').replace(/\u0005/g, ' ');

  // ほかの番号と同じ所につなぐものなら、その番号。<&3 と < /dev/fd/3 は 3、< /dev/stdin は 0。ほかは null
  const linkOf = (e) => {
    if (e.copy !== undefined) return e.copy.replace(/(.)-$/, '$1');
    const m = e.word && !e.here && /^(?:\/dev\/(?:(stdin)|fd\/(\d+))|\/proc\/self\/fd\/(\d+))$/.exec(e.word.text);
    return m ? m[1] ? '0' : String(Number(m[2] || m[3])) : null;
  };

  // 1 行を、; や && や | で分ける。[{ words, writes, reads, here, doc, inner, piped, op }]
  // inputs は受け取る入力を、書いた順に並べたもの。words は 1 語ずつの { text, mark, quoted, open, items, subs }。open は、囲まずに書いた変数があるか。items は a=(b c) の中身。subs は、その語に書いた $( ) の中身
  // writes は > で書くファイル、reads は < のファイル、here は <<< の文字、doc は << の中身、inner は $( ) などの中身、op は前の区切り
  function split(line) {
    const list = [];
    let one;
    let word = null;
    let within = 0; // ( の深さ
    const docs = []; // << の、終わりの印を待っているもの
    const start = (piped, op) => { one = { words: [], writes: [], inputs: [], inner: [], piped, op }; list.push(one); };
    const put = (s, mark = s) => { word = word || { text: '', mark: '', quoted: false, open: false }; word.text += s; word.mark += mark; };
    const note = (s) => { word.subs = [...(word.subs || []), s]; };
    let error = false; // 2> のように、エラーだけを書くか
    let io3 = ''; // 3< f の 3。標準入力なら空
    let to = null; // > の後ろの、ファイルの名前を待っているとき
    const end = () => {
      if (!word) return;
      // (exec 3< f) や (ls; bash) の ) は、ファイルやコマンドの名前ではない。case の a) は、そのまま残す
      const label = !to && ((one.op === ';;' && !one.words.length) || (one.words.some((w) => w.text === 'case') && !one.words.some((w) => /\)$/.test(w.text))));
      const shuts = /[^()]\)$/.test(word.mark) && !/\(/.test(word.mark) && !label && within > 0;
      if (!word.quoted && word.text === '(') within++;
      if (!word.quoted && word.text === ')' && within > 0 && (!/^(?:;;|\|)$/.test(one.op) || (one.op === '|' && one.words.some((w) => w.text === '('))) && !one.words.some((w) => w.text === 'case')) word.shut = true;
      if (shuts || word.shut) within--;
      if (shuts) { word.text = word.text.slice(0, -1); word.mark = word.mark.slice(0, -1); }
      if (to === '<' || to === '<<<') {
        const own = one.inner[one.inner.length - 1];
        one.inputs.push({ fd: io3 || '0', here: to === '<<<' ? word : null, word, files: to === '<' && word.text === '$( )' && own && own.file ? [own] : [] });
        if (!io3 && !(to === '<' && SAME.test(word.text))) one[to === '<' ? 'reads' : 'here'] = word;
      }
      else if (to) one.writes.push({ text: word.text, mark: word.mark, quoted: word.quoted, subs: word.subs, more: to === '>>', error });
      else one.words.push(word);
      if (shuts) one.words.push({ text: ')', mark: ')', quoted: false, open: false, shut: true });
      to = null;
      word = null;
    };
    // 改行の後ろに並ぶ、<< の中身を読む。返すのは、最後に読んだ位置
    const body = (k) => {
      for (const d of docs.splice(0)) {
        const lines = [];
        for (;;) {
          if (k >= line.length) break;
          let e = line.indexOf('\n', k + 1);
          if (e < 0) e = line.length;
          const l = d.tabs ? line.slice(k + 1, e).replace(/^\t+/, '') : line.slice(k + 1, e);
          k = e;
          if (l === d.until) break;
          lines.push(l);
        }
        const text = lines.join('\n');
        d.input.doc = { text: d.raw ? text : text.replace(/\\([$`\\])/g, '$1'), mark: d.raw ? shut(text) : text.replace(/\\([$`\\])/g, (m, ch) => shut(ch)) };
        if (d.input.fd === '0') d.one.doc = d.input.doc;
        if (!d.raw) for (let i = 0; i < text.length; i++) { if (text[i] === '\\') i++; else if (text.startsWith('$(', i) && text[i + 2] !== '(') { const e = close(text, i + 2); d.one.inner.push({ text: text.slice(i + 2, e) }); i = e; } }
      }
      return k;
    };
    start(false, '');
    for (let k = 0; k < line.length; k++) {
      const ch = line[k];
      const sub = /^(?:\$\((?!\()|[<>]\()/.exec(line.slice(k, k + 3));
      // $((1 + 2)) と ((i < 3)) は、計算。中の < や ; は、記号ではない
      const sum = !to && (line.startsWith('$((', k) ? 3 : line.startsWith('((', k) && !word ? 2 : 0);
      if (sum) {
        const e = close(line, k + sum) + 1;
        if (line[e] === ')') {
          const inside = line.slice(k + sum, e - 1);
          for (let i = inside.indexOf('$('); i >= 0; i = inside.indexOf('$(', i + 2)) if (inside[i + 2] !== '(') one.inner.push({ text: inside.slice(i + 2, close(inside, i + 2)) });
          put(line.slice(k, e + 1), shut(line.slice(k, e + 1)));
          if (sum === 2) word.quoted = true;
          k = e;
          continue;
        }
      }
      if (ch === '\\') { const c = line[++k] || ''; if (c !== '\n') put(c, shut(c)); continue; }
      if (sub) { const e = close(line, k + 2); one.inner.push({ text: line.slice(k + 2, e), file: ch === '<' }); put('$( )'); note(ch === '$' ? line.slice(k + 2, e) : null); k = e; continue; }
      if (ch === '`') { let e = line.indexOf('`', k + 1); if (e < 0) e = line.length; one.inner.push({ text: line.slice(k + 1, e) }); put('$( )'); note(line.slice(k + 1, e)); k = e; continue; }
      if (ch === "'" || (ch === '$' && line[k + 1] === "'")) {
        const ansi = ch === '$';
        if (ansi) k++;
        let e = k + 1;
        while (e < line.length && line[e] !== "'") e += ansi && line[e] === '\\' ? 2 : 1;
        const whole = !word;
        const s = ansi ? unescape(line.slice(k + 1, e)) : line.slice(k + 1, e);
        put(s, shut(s));
        word.quoted = whole;
        k = e;
        continue;
      }
      if (ch === '"') {
        const whole = !word;
        put('');
        for (k++; k < line.length && line[k] !== '"'; k++) {
          if (line[k] === '\\' && /["\\$`]/.test(line[k + 1] || '')) { k++; put(line[k], shut(line[k])); }
          else if (line[k] === '$' && line[k + 1] === '(' && line[k + 2] !== '(') { const e = close(line, k + 2); one.inner.push({ text: line.slice(k + 2, e) }); put(line.slice(k, e + 1)); note(line.slice(k + 2, e)); k = e; }
          else if (line[k] === '`') { let e = line.indexOf('`', k + 1); if (e < 0) e = line.length; one.inner.push({ text: line.slice(k + 1, e) }); put(line.slice(k, e + 1)); note(line.slice(k + 1, e)); k = e; }
          else put(line[k]);
        }
        word.quoted = whole;
        continue;
      }
      if (ch === '#' && !word) { const e = line.indexOf('\n', k); k = e < 0 ? line.length : e - 1; continue; }
      // cmds=(rm -rf /)
      if (ch === '(' && word && /^\w+\+?=$/.test(word.text)) {
        const e = close(line, k + 1);
        const parts = split(line.slice(k + 1, e));
        word.items = parts.flatMap((x) => x.words);
        one.inner.push(...parts.flatMap((x) => x.inner));
        put(line.slice(k, e + 1), '');
        k = e;
        continue;
      }
      // (cd a; ls) の、くっつけて書いた (
      if (ch === '(' && !word && !to) { put(ch); end(); continue; }
      const io = /^(?:<>|&>>?|>>|>\||>&|>|<)(?!\()/.exec(line.slice(k, k + 4));
      if (io) {
        // 2> や 2>&1 の番号。番号どうしをつなぐものは、ファイルに書かない
        // {fd}< f は、空いている番号で開いて、その番号を変数 fd に入れる
        const fd = word && (/^\d+$/.test(word.text) || io[0][0] === '<' && /^\{[A-Za-z_]\w*\}$/.test(word.text)) ? word.text : '';
        if (fd) word = null;
        end();
        error = Boolean(fd) && fd !== '1';
        const same = /^>&(?:\d|-)/.exec(line.slice(k));
        if (same) { k += same[0].length - 1; continue; }
        // read x <&3 は、番号 3 から受け取る
        const copy = /^<&[ \t]*(\d+-?|-|"?\$(?:\w+|\{\w+(?:\[0\])?\})"?-?)/.exec(line.slice(k, k + 80));
        if (copy) { one.inputs.push({ fd: fd || '0', copy: copy[1] }); k += copy[0].length - 1; continue; }
        io3 = fd === '0' ? '' : fd;
        if (line.startsWith('<<<', k)) { to = '<<<'; k += 2; continue; }
        const doc = /^<<(-?)[ \t]*(\\?)(?:'([^'\n]*)'|"([^"\n]*)"|([^\s;&|<>()'"]+))/.exec(line.slice(k));
        if (doc) { const input = { fd: io3 || '0', doc: null }; one.inputs.push(input); docs.push({ one, input, tabs: Boolean(doc[1]), raw: Boolean(doc[2]) || doc[5] === undefined, until: doc[3] ?? doc[4] ?? doc[5] }); k += doc[0].length - 1; continue; }
        if (/^<<+/.test(line.slice(k))) { k += /^<<+-?/.exec(line.slice(k))[0].length - 1; continue; }
        // <> f は、読み書きの両方ができるように開くだけで、中身は消えない
        to = io[0] === '<' || (io[0] === '<>' && !io3) ? '<' : io[0] === '<>' ? '>>' : /..>$|^>>$/.test(io[0]) ? '>>' : '>';
        k += io[0].length - 1;
        continue;
      }
      // $IFS は、囲まずに書くと、空白と同じ区切りになる
      const ifs = /^\$(?:IFS(?!\w)(?:\$\d)?|\{IFS\b[^}]*\})/.exec(line.slice(k, k + 40));
      if (ifs) { end(); k += ifs[0].length - 1; continue; }
      // ${a[@]} や ${a:-b c} は、} までを 1 つとして読む
      const brace = /^\$\{[^{}'"`\n]*\}/.exec(line.slice(k, k + 200));
      if (brace) { put(brace[0]); word.open = true; k += brace[0].length - 1; continue; }
      if (/\s/.test(ch) && ch !== '\n') { end(); continue; }
      const cut = /^(?:&&|\|\||;;?|\n|\|&?|&)/.exec(line.slice(k, k + 2));
      if (cut) {
        end();
        if (ch === '\n' && docs.length) k = body(k); else k += cut[0].length - 1;
        start(/^\|&?$/.test(cut[0]), cut[0]);
        continue;
      }
      put(ch);
      if (ch === '$') word.open = true;
    }
    end();
    return list;
  }

  // ----- 変数の値 -----
  // vars は、名前から { list, lost, out } への表。list は値の候補（text か、( ) で並べた items）、lost は決まらない値にもなるか、out は export したか
  // '@' は、関数やスクリプトに渡した引数の全部、'1' から '9' は、その 1 つずつ。ref は、declare -n で付けた別の名前が指すもの
  // declare -A m の m は { map: 名前の一覧 } にして、要素は m[x] という名前の別の変数として持つ。map の lost は、分からない名前の要素もあるか
  // $c、${c}、${a[@]}、${a[0]}、${m[x]}、${!c}、${c:1:2}、${c/a/b}、${c:-ls}
  const NAME = /\$(?:(\d|[A-Za-z_]\w*|[@*])|\{(!?)(\w+|[@*])(?:\[([^[\]{}]+)\])?((?::?[-=+?]|[:#%/^,@])[^{}]*)?\})/g;
  const ONE = new RegExp(`^${NAME.source}$`);
  const DEFAULT = /^(:?)([-=+?])([\s\S]*)$/;
  const ALL = /^[@*]$/;
  // NAME に合ったものの、値を引くときの名前。c、m[x]、m[$k]。番号の一覧の ${!m[@]} は !m
  const idOf = (m) => (ALL.test(m[1] || m[3]) ? '@' : m[1] ? m[1] : m[2] && ALL.test(m[4] || '') ? `!${m[3]}` : m[4] === undefined || ALL.test(m[4]) || /^-?\d+$/.test(m[4]) ? m[3] : `${m[3]}[${bare(m[4])}]`);
  const namesIn = (mark) => [...(mark || '').matchAll(NAME)].flatMap((m) => [idOf(m), ...(/\$/.test(m[5] || '') ? namesIn(m[5]) : [])]);
  const made = (t) => ({ text: t, mark: shut(t), quoted: true });
  // その 1 つ分の値。{ text } か { items }。分からなければ null。m は、NAME に合ったもの
  function part(m, values) {
    // ${a[@]:$n} の $n も、値にする
    const rest = /\$/.test(m[5] || '') && !DEFAULT.test(m[5]) ? fillText(m[5], values) : m[5] || '';
    const id = idOf(m);
    const place = id === m[3] ? m[4] : undefined;
    let v = values.get(id);
    // declare -A の配列は、[ ] を書かなければ空になる
    if (v && v.map && m[4] === undefined) v = { text: '' };
    // ${!r} は、r に入っている名前の変数の値
    if (m[2] && id[0] !== '!') v = v && !v.items && m[4] === undefined ? values.get(v.text) : null;
    if (!v) return null;
    const all = ALL.test(m[4] || '') || id === '@';
    if (place !== undefined && !all) { const items = v.items || [v]; const k = Number(place); v = { text: (items[k < 0 ? items.length + k : k] || { text: '' }).text }; }
    const test = DEFAULT.exec(rest);
    if (test) {
      const none = !flat(v);
      const other = /[$`]/.test(test[3]) ? null : { text: bare(test[3]) };
      return test[2] === '+' ? (none ? v : other) : none && test[2] !== '?' ? other : v;
    }
    if (!rest) return v;
    // ${c@P} は、値の中の変数も置き換える
    if (rest === '@P' && /[$`]/.test(flat(v))) {
      if (/\\/.test(flat(v))) return null;
      const again = (t) => fillText(t, values).replace(/\u0003/g, () => '$').replace(/\u0004/g, '`');
      return v.items && all ? { items: v.items.map((w) => made(again(w.text))) } : { text: again(flat(v)) };
    }
    if (!v.items || !all) { const t = change(flat(v), rest); return t === null ? null : { text: t }; }
    const range = slice(rest);
    if (range) {
      const from = range.from < 0 ? v.items.length + range.from : range.from;
      return from < 0 || (range.size || 0) < 0 ? null : { items: v.items.slice(from, range.size === null ? undefined : from + range.size) };
    }
    const done = v.items.map((w) => change(w.text, rest));
    return done.some((t) => t === null) ? null : { items: done.map(made) };
  }
  // 変数を、候補の値に置き換えたもの。候補がいくつかあれば、組み合わせを MOST 個まで。values は名前から値への表
  // declare -n r=c の r を、指している c に直す。r[0] は c[0] になる
  function aim(id, vars) {
    let t = id;
    for (let n = 0; n < 5; n++) {
      const m = /^(\w+)(\[[\s\S]*)?$/.exec(t);
      const v = m && vars.get(m[1]);
      if (!v || !v.ref) return t;
      t = v.ref + (/\[/.test(v.ref) ? '' : m[2] || '');
    }
    return t;
  }
  // 名前から、その値の候補。m[x] や、declare -A の配列の全部もそろえる
  function lookUp(given, vars) {
    const id = aim(given, vars);
    const m = /^(!?)(\w+)(?:\[([\s\S]*)\])?$/.exec(id);
    const v = vars.get(m ? m[2] : id);
    if (!m || !v || (!m[1] && m[3] === undefined && !v.map)) return v;
    const one = (list, lost) => ({ list, lost, out: false });
    if (m[1]) return v.map ? one([{ items: v.map.filter((k) => !/[$`]/.test(k)).map(made) }], v.lost) : null;
    const has = (k) => (v.map.includes(k) && vars.get(`${m[2]}[${k}]`)) || one([{ text: '' }], v.lost);
    // 要素は、書いた順に並ぶとは限らない
    if (m[3] === undefined) {
      const items = v.map.flatMap((k) => has(k).list.slice(0, 1).map((x) => made(flat(x))));
      return one((items.length ? items : [null]).slice(0, MOST).map((x, i) => ({ map: true, items: x ? [...items.slice(i), ...items.slice(0, i)] : [] })), v.lost || v.map.length > MOST || v.map.some((k) => has(k).lost));
    }
    const every = v.map ? v.map.map(has) : v.list.flatMap((x) => (x.items || [x]).map((w) => one([{ text: w.text }], true)));
    const got = [];
    for (const values of /\$/.test(m[3]) ? choices([m[3]], vars) : [new Map()]) {
      const key = show(values ? fillText(m[3], values) : m[3]);
      const at = v.map || /^\d+$/.test(key) ? key : (vars.get(key) && !vars.get(key).lost && vars.get(key).list.length === 1 ? flat(vars.get(key).list[0]) : '$');
      // どの要素か分からなければ、どれも候補にする
      if (/[$`]/.test(at)) got.push(...every.map((x) => ({ ...x, lost: true })), one([], true));
      else if (v.map) got.push(has(at));
      else got.push(one(v.list.map((x) => ({ text: ((x.items || [x])[Number(at)] || { text: '' }).text })), v.lost));
    }
    return got.length ? got.reduce(both) : null;
  }
  function choices(marks, vars) {
    let list = [new Map()];
    const each = []; // 組み合わせが多いときに、どの値も 1 回は入るようにするためのもの
    let lost = false;
    const sure = new Map(); // 値の決まっているものだけを入れたもの
    const names = marks.flatMap(namesIn);
    // ${!r} の指す先
    for (const m of marks.flatMap((x) => [...(x || '').matchAll(NAME)])) if (m[2]) for (const x of (vars.get(m[3]) || { list: [] }).list) if (!x.items) names.push(x.text);
    // ${c@P} の値の中の変数
    for (const m of marks.flatMap((x) => [...(x || '').matchAll(NAME)])) if (m[5] === '@P') for (const x of (lookUp(idOf(m), vars) || { list: [] }).list) names.push(...namesIn(flat(x)));
    for (const name of new Set(names)) {
      // ${c:-ls} は、c に何も入っていなければ ls になる
      const v = lookUp(name, vars) || (marks.some((x) => [...(x || '').matchAll(NAME)].some((m) => m[3] === name && /^:?[-=]/.test(m[5] || ''))) ? { list: [{ text: '' }], lost: true } : null);
      if (!v || !v.list.length) continue;
      if (v.lost) lost = true; else sure.set(name, v.list[0]);
      each.push([name, v.list]);
      list = list.flatMap((m) => v.list.map((x) => new Map([...m, [name, x]]))).slice(0, MOST + 1);
    }
    if (list.length > MOST) list = Array.from({ length: MOST }, (_, i) => new Map(each.map(([name, l]) => [name, l[i % l.length]])));
    if (!list[0].size) return [null];
    return lost ? [...list, sure.size ? sure : null] : list;
  }
  const flat = (v) => (v.items ? v.items.map((w) => w.text).join(' ') : v.text);
  const fillText = (mark, values) => mark.replace(NAME, (...m) => { const v = part(m, values); return v ? shut(flat(v)) : m[0]; });
  function fillWord(w, values) {
    if (!w || w.mark === undefined || !namesIn(w.mark).some((n) => values.has(n))) return [w];
    const alone = ONE.exec(w.mark);
    const v = alone && part(alone, values);
    // "${a[*]}" は、空白でつないで 1 つの言葉になる
    if (v && v.items) return w.quoted && !w.open && (alone[4] || alone[3] || alone[1]) === '*' ? [{ ...w, text: flat(v), mark: shut(flat(v)) }] : v.items;
    const mark = fillText(w.mark, values);
    if (!w.open || /^\w+\+?=/.test(w.mark)) return [{ ...w, text: show(mark), mark }];
    // 囲まずに書いた変数は、値の中の空白で分かれる
    return mark.split(/\s+/).filter(Boolean).map((t) => ({ text: show(t), mark: t, quoted: false, open: false, filled: true }));
  }
  function fillOne(one, values) {
    const first = (w) => { const mark = w && w.mark !== undefined ? fillText(w.mark, values) : ''; return w && w.mark !== undefined ? { ...w, text: show(mark), mark } : w; };
    // case の *"$x"*) は、比べるだけのもの
    return { ...one, words: one.words.flatMap((w, i) => (!i && one.words[1] && /^\(?[^()]+\)$/.test(w.mark || '') ? [w] : fillWord(w, values))), writes: one.writes.map(first), reads: first(one.reads), here: first(one.here), doc: first(one.doc) };
  }
  // {rm,ls} や r{m,s} や {1..3} を、広がったあとの言葉にする
  function widen(w) {
    if (w.quoted || w.items || /[$`]/.test(w.mark || '$')) return [w];
    const m = /^([^{}]*)\{([^{}]*,[^{}]*|-?\d+\.\.-?\d+)\}([\s\S]*)$/.exec(w.mark);
    if (!m) return [w];
    const range = /^(-?\d+)\.\.(-?\d+)$/.exec(m[2]);
    const [a, b] = range ? [Number(range[1]), Number(range[2])] : [0, 0];
    if (Math.abs(a - b) > 100) return [w];
    const list = range ? Array.from({ length: Math.abs(a - b) + 1 }, (_, k) => String(a < b ? a + k : a - k)) : m[2].split(',');
    return list.flatMap((t) => { const mark = m[1] + t + m[3]; return mark ? widen({ ...w, text: show(mark), mark }) : []; });
  }
  // その語の $( ) を、出力される文字に置き換えたもの。{ mark, lost } の候補。出力が分からないものは、書いてあるとおりに残して、lost にする
  function plug(w, vars, deep = 0) {
    let all = [{ mark: '', rest: w.mark, lost: false }];
    for (const s of w.subs || []) {
      const said = s === null || deep > 2 ? null : echoes(s, vars, deep + 1);
      const hole = shut(`$(${s === null ? ' ' : s})`).replace(/\s/g, '\u0005');
      all = all.flatMap((x) => {
        const found = [`$(${s})`, `\`${s}\``, '$( )'].map((t) => [x.rest.indexOf(t), t.length]).filter(([at]) => at >= 0).sort((p, q) => p[0] - q[0])[0];
        if (!found) return [x];
        const [at, size] = found;
        // $x$(echo m) の $x と、後ろの文字がつながって、別の名前にならないようにする
        const lead = (x.mark + x.rest.slice(0, at)).replace(/(?<!\$)\$([A-Za-z_]\w*)$/, '${$1}');
        return (said || [null]).map((t) => ({ mark: lead + (t === null ? hole : shut(t.replace(/\n+$/, ''))), rest: x.rest.slice(at + size), lost: x.lost || t === null }));
      }).slice(0, MOST);
    }
    return all.map((x) => ({ mark: x.mark + x.rest, lost: x.lost }));
  }
  // 並んだ語の $( ) のうち、出力が分かるものを、その文字に置き換えたものの候補。r$(echo m) は rm になる
  function plugOne(one, vars) {
    let ones = [one];
    const change = (key, i, w) => {
      const list = w && w.subs ? plug(w, vars).filter((x) => !x.lost) : [];
      if (!list.length) return;
      // 囲まずに書いたものは、出力の空白で分かれる
      const words = (mark) => (key !== 'words' || w.quoted || /["']/.test(w.text) ? [mark] : mark.split(/\s+/).filter(Boolean)).map((m) => ({ ...w, mark: m, text: show(m), subs: undefined }));
      ones = ones.flatMap((o) => list.map(({ mark }) => ({ ...o, [key]: Array.isArray(o[key]) ? o[key].flatMap((y) => (y === w ? words(mark) : [y])) : words(mark)[0] }))).slice(0, MOST);
    };
    one.words.forEach((w, i) => change('words', i, w));
    one.writes.forEach((w, i) => change('writes', i, w));
    if (one.reads) change('reads', 0, one.reads);
    return ones;
  }
  // ファイルなどから読んだ文字を、そのまま出すものか。cat f など
  const READ = /^(?:.*\/)?(?:cat|tac|head|tail|sed|[gmn]?awk|[ef]?grep|cut|tr|jq|yq|sort|uniq|base64|base32|xxd|rev|tee|zcat|gunzip|gzip|openssl|envsubst|echo|printf|ssh|nc|ncat|python[\d.]*|node|perl|ruby|php)$/;
  const passes = (line) => { const parts = split(line).filter((x) => x.words.length || x.reads); const end = parts[parts.length - 1]; return Boolean(end) && (end.words.length ? READ.test(end.words[0].text) : true); };
  // head や tac のように、受け取った行を、選んだり並べ替えたりして出すだけのもの。受け取った文字から、出す文字を作る関数を返す。ほかは null
  function through(name, args) {
    const plain = args.join(' ');
    const lines = (/** @type {(l: string[]) => string[]} */ f) => (/** @type {string} */ t) => f(t.replace(/\n$/, '').split('\n')).join('\n');
    if (name === 'cat' && args.every((t) => t === '-') || name === 'tee' && args.every((t) => t === '-a' || !/^-/.test(t))) return (t) => t;
    if (name === 'tac' && !plain) return lines((l) => l.reverse());
    if (name === 'uniq' && !plain) return lines((l) => l.filter((x, i) => !i || x !== l[i - 1]));
    if (name === 'sort' && /^(?:-[ur]+)?$/.test(plain)) return lines((l) => { const all = (/u/.test(plain) ? [...new Set(l)] : l).sort(); return /r/.test(plain) ? all.reverse() : all; });
    if (name === 'sponge' && !plain) return (t) => t;
    if (name === 'rev' && !plain) return lines((l) => l.map((x) => [...x].reverse().join('')));
    // xargs echo は、語を空白 1 つでつなぐ
    // xargs -0 echo は、\0 で区切るので、改行もそのまま残る
    if (name === 'xargs' && /^(?:-0|--null)(?: echo)?$/.test(plain)) return (t) => (t.includes('\0') ? null : `${t.replace(/\n$/, '')}\n\n`);
    if (name === 'xargs' && /^(?:echo)?$/.test(plain)) return (t) => (/["'\\\0]/.test(t) ? null : t.trim().split(/\s+/).join(' '));
    if (name === 'cut') {
      const c = /^-[cb] ?([\d,-]+)$/.exec(plain);
      const f = /^(?:-d ?([^\\]) )?-f ?([\d,-]+)(?: -d ?([^\\]))?$/.exec(plain);
      const spans = ((c || f || [])[c ? 1 : 2] || '').split(',').map((x) => /^(?:(\d+)|(\d*)-(\d*))$/.exec(x));
      if (!c && !f || spans.some((x) => !x || x[0] === '-')) return null;
      const pick = (l) => l.filter((_, i) => spans.some((x) => x && (x[1] ? i + 1 === Number(x[1]) : i + 1 >= Number(x[2] || 1) && i + 1 <= Number(x[3] || Infinity))));
      const by = f ? f[1] || f[3] || '\t' : '';
      const cuts = lines((l) => l.map((x) => (by && !x.includes(by) ? x : pick(by ? x.split(by) : [...x]).join(by))));
      // GNU の cut -c は、文字ではなくバイトで数えるので、日本語などは読まない
      return (t) => (c && /[^\x00-\x7f]/.test(t) ? null : cuts(t));
    }
    if (name === 'sed') {
      // 1d、2,3p、$!d、p;p のように、行の番号で選んで、出すか、消すか、終わるもの
      const m = /^(-n |-ne |-n -e |-e )?([^ ].*)$/.exec(plain);
      const quiet = Boolean(m && /n/.test(m[1] || ''));
      const steps = (m ? m[2] : '').split(';').map((t) => /^ *(?:([1-9]\d*|\$)(?:,([1-9]\d*|\$))?)? *(!?) *([pdq]) *$/.exec(t));
      // 2,3p の範囲は、前の d で飛ばされた行からは始まらない
      if (steps.includes(null) || steps.length > 1 && steps.some((x) => x && x[2])) return null;
      const run = lines((l) => {
        const out = [];
        const at = (t) => (t === '$' ? l.length : Number(t));
        for (let k = 1; k <= l.length; k++) {
          let drop = false;
          let stop = false;
          for (const x of steps) {
            if (!x || (!x[1] || (x[2] ? k >= at(x[1]) && k <= Math.max(at(x[1]), at(x[2])) : k === at(x[1]))) === Boolean(x[3])) continue;
            if (x[4] === 'p') out.push(l[k - 1]); else { drop = x[4] === 'd'; stop = !drop; break; }
          }
          if (!drop && !quiet) out.push(l[k - 1]);
          if (stop) break;
        }
        return out;
      });
      // p;p をいくつも通すと、行が倍々に増える
      return (t) => (t.length > 10000 ? null : run(t));
    }
    if (/^[gmn]?awk$/.test(name)) {
      const m = /^(?:-F ?([^\s\\|.*+?^$()[\]{}]) )?(?:(?:(END) ?|NR ?(==|!=|<=|>=|<|>) ?(\d+) ?)?\{ ?print(?: ?\$(\d+|NF))? ?;? ?\}|NR ?(==|!=|<=|>=|<|>) ?(\d+)|1)$/.exec(plain);
      const cells = (x) => (m && m[1] ? x.split(m[1]) : x.split(/\s+/).filter(Boolean));
      if (!m) return null;
      const n = Number(m[4] || m[7]);
      const fits = (k) => ({ '==': k === n, '!=': k !== n, '<=': k <= n, '>=': k >= n, '<': k < n, '>': k > n })[m[3] || m[6] || ''] !== false;
      // END のときの $0 は、最後の行のまま
      return lines((l) => (m[2] ? l.slice(-1) : l.filter((_, i) => fits(i + 1))).map((x) => (!m[5] || m[5] === '0' ? x : m[5] === 'NF' ? cells(x).pop() || '' : cells(x)[Number(m[5]) - 1] || '')));
    }
    const n = /^(?:(?:-n ?|--lines=|-)(\d+))?$/.exec(plain);
    if (n && name === 'head') return lines((l) => l.slice(0, Number(n[1] || 10)));
    if (n && name === 'tail') return lines((l) => l.slice(Math.max(0, l.length - Number(n[1] || 10))));
    return null;
  }
  // echo a | head -1 のように、後ろがどれも、受け取ったものを出すだけのときの、出す文字を作る関数。ほかは null
  function passing([one, ...rest]) {
    if (!one) return null;
    const steps = rest.map((x) => (x.piped && !x.writes.length && !x.reads && !x.here && !x.doc && !x.inner.length && !x.words.some((w) => /[$`]/.test(w.mark || '')) ? through(x.words[0].text, x.words.slice(1).map((w) => w.text)) : null));
    return steps.includes(null) ? null : (t) => steps.reduce((a, f) => (a === null ? null : f(a)), t);
  }
  // パイプのいちばん前が、ファイルなどから読んだ文字を出すものか。find や ls のように、名前を並べただけのものは除く。vars は、echo $x の x を引くためのもの
  function loads(one, vars) {
    if (!one) return false;
    if (!one.words.length) return Boolean(one.reads);
    const name = one.words[0].text.replace(/^.*\//, '');
    if (!/^(?:echo|printf)$/.test(name)) return READ.test(name) || /^(?:curl|wget)$/.test(name);
    const marks = one.words.map((x) => x.mark);
    return choices(marks, vars).some((v) => (v ? fillOne(one, v).words.map((x) => x.mark) : marks).some((t) => /[$`]/.test(t || '')));
  }
  // $(echo "$x") の出る文字の候補。分からなければ null
  function echoes(line, vars, deep) {
    const parts = split(line).filter((x) => x.words.length);
    const pass = passing(parts);
    if (!pass) return null;
    let ones = [parts[0]];
    parts[0].words.forEach((w, i) => { if (w.subs) ones = ones.flatMap((one) => plug(w, vars, deep).filter((x) => !x.lost).map(({ mark }) => ({ ...one, words: one.words.map((y, k) => (k === i ? { ...y, mark, text: show(mark), subs: undefined } : y)) }))).slice(0, MOST); });
    if (!ones.length) return null;
    const out = ones.flatMap((one) => choices([...one.words, one.here, one.doc].map((x) => (x ? x.mark : '')), vars).map((values) => saidBy(values ? fillOne(one, values) : one)));
    return out.includes(null) ? null : [...new Set(out.map(pass))].filter((x, i, all) => !all.includes(null)).slice(0, MOST);
  }
  // while read x; do "$x"; done < f のように、ファイルから読んだ言葉か
  function handed(w, vars) {
    const m = ONE.exec(w.mark || '');
    const v = m && !m[2] && !m[5] ? lookUp(idOf(m), vars) : null;
    return Boolean(v && v.from);
  }
  // $c の値の、はじめの言葉は分かっているか。c="ls $x" など
  const known = (v) => /^\s*(?:[^\s$`]+(?:\s|$)|\$\(\u0005*(?:which|command|type|readlink|realpath)\u0005)/.test(flat(v));
  function partly(w, vars) {
    const m = ONE.exec(w.mark || '');
    const v = m && !m[2] && !m[5] ? lookUp(idOf(m), vars) : null;
    return Boolean(v && v.part && v.list.length);
  }
  // name=値 の値。決まらなければ、lost だけになる。分からない変数は、$x のまま残す
  function valueOf(w, vars) {
    const got = { list: [], lost: false, out: false };
    if (!w.items && w.subs) {
      for (const x of plug(w, vars)) { const v = valueOf({ mark: x.mark }, vars); got.list.push(...v.list); got.lost = got.lost || v.lost || x.lost; }
      got.list.length = Math.min(got.list.length, MOST);
      got.part = got.lost && got.list.every(known);
      return got;
    }
    if (w.items && w.items.some((x) => x.subs)) {
      // 囲まずに書いた $( ) は、出力の空白で分かれる
      const items = w.items.flatMap((x) => {
        if (!x.subs) return [x];
        const list = plug(x, vars);
        if (list.length > 1 || list[0].lost) got.lost = true;
        const { mark } = list[0];
        return (x.quoted ? [mark] : mark.split(/\s+/).filter(Boolean)).map((m) => ({ text: show(m), mark: m, quoted: x.quoted, open: x.open }));
      });
      const v = valueOf({ ...w, items }, vars);
      return { ...v, lost: v.lost || got.lost };
    }
    const text = w.mark.slice(w.mark.indexOf('=') + 1);
    const marks = w.items ? w.items.map((x) => x.mark) : [text];
    for (const values of choices(marks, vars)) {
      const done = marks.map((m) => (values ? fillText(m, values) : m));
      const left = done.map((m) => m.replace(/\$(?:\w+|\{\w+\})/g, (t) => { if (!/^\$\{?HOME\}?$/.test(t)) got.lost = true; return shut(t); }));
      if (left.some((m) => /[$`]/.test(m) || m.length > 10000)) { got.lost = true; got.none = true; continue; }
      got.list.push(w.items ? { items: values ? w.items.flatMap((x) => fillWord(x, values)) : w.items } : { text: left[0].replace(/\u0003/g, () => '$').replace(/\u0004/g, '`') });
    }
    got.part = got.lost && !got.none && got.list.length > 0 && got.list.every(known);
    return got;
  }
  // どちらになるか分からない 2 つの表を合わせる
  function merge(a, b) {
    const out = new Map();
    for (const name of new Set([...a.keys(), ...b.keys()])) {
      const [x, y] = [a.get(name), b.get(name)];
      out.set(name, x === y ? x : x && y ? both(x, y) : { ...(x || y), lost: true });
    }
    return out;
  }
  function both(x, y) {
    const list = [...x.list];
    for (const v of y.list) if (!list.some((u) => flat(u) === flat(v))) list.push(v);
    return { list: list.slice(0, MOST), lost: x.lost || y.lost || list.length > MOST, out: x.out || y.out, from: x.from || y.from, ...(x.ref !== undefined && x.ref === y.ref ? { ref: x.ref } : {}), ...(x.map || y.map ? { map: [...new Set([...(x.map || []), ...(y.map || [])])] } : {}) };
  }
  // 関数を作る所の、f() { の後ろの位置。関数でなければ 0
  function headerOf(words) {
    const t = words.slice(0, 5).map((w) => (w.quoted ? '' : w.text));
    let k = t[0] === 'function' ? 2 : /^[\w-]+\(\)\{?$/.test(t[0]) ? 1 : /^[\w-]+$/.test(t[0]) && t[1] === '(' && /^\)/.test(t[2] || '') ? 3 : 0;
    if (k && t[k] === '()') k++;
    if (k && t[k] === '{') k++;
    return k;
  }
  // 関数や set -- に渡した引数を、'@' と '1' から '9' に入れる。from は、値を引く表
  function setArgs(words, vars, from) {
    const all = words.flatMap(widen);
    const lists = choices(all.map((w) => w.mark || ''), from).map((values) => (values ? all.flatMap((w) => fillWord(w, values)) : all));
    // 決まらない $x が残った言葉は、囲んだものと同じに扱う
    const rows = lists.map((l) => l.map((w) => ({ text: w.text, mark: w.mark === undefined ? shut(w.text) : w.mark, quoted: true })));
    putArgs(rows, rows.some((l) => l.some((w) => /[$`]/.test(w.mark))), vars);
  }
  function putArgs(rows, lost, vars) {
    const empty = new Map();
    vars.set('@', { list: rows.map((items) => ({ items })), lost, out: false });
    for (let k = 0; k < 9; k++) vars.set(String(k + 1), rows.length ? rows.map((l) => (l[k] ? valueOf({ mark: `=${l[k].mark}` }, empty) : { list: [{ text: '' }], lost: false, out: false })).reduce(both) : { list: [], lost: true, out: false });
  }
  const isArg = (n) => /^[@\d]/.test(n);
  const PUT = /^(\w+)(\[(?:[^[\]]|\[[^\]]*\])*\])?(\+?)=/; // c=、c+=、a[0]=
  const POINTS = /^[A-Za-z_]\w*(?:\[[^\]]+\])?$/;
  const DECLARE = /^(?:export|declare|typeset|local|readonly)$/;
  // その 1 つのコマンドで入る変数を、vars に入れる。前から順に読む
  function assign(one, vars) {
    const words = one.words.filter((w) => w.mark !== undefined);
    let k = headerOf(words);
    // case $x in a) c=1 の、a) の後ろから
    if (words[0] && words[0].text === 'case') k = words.findIndex((w) => /\)$/.test(w.text)) + 1;
    else if (words[1] && !words[0].quoted && /^[^()]+\)$/.test(words[0].text)) k = 1;
    while (words[k] && !words[k].quoted && /^(?:then|do|else|if|elif|while|until|!|\(|\{)$/.test(words[k].text)) k++;
    const name = words[k] ? words[k].text : '';
    const lose = (n) => vars.set(aim(n, vars).replace(/\[[\s\S]*$/, ''), { list: [], lost: true, out: false });
    // a=($(echo 'rm -rf b')) と a=([0]=rm [1]=b) を、並べて書いたものにする
    const listed = (w) => {
      if (!w.items) return w;
      const items = w.items.flatMap(widen).flatMap((x) => {
        const inner = one.inner.filter((y) => !y.file);
        const said = /^\$\([\s\S]*\)$/.test(x.mark) && !x.quoted && inner.length === 1 ? echoed(inner[0].text) : null;
        return said === null ? [x] : said.trim().split(/\s+/).map((t) => ({ text: t, mark: shut(t), quoted: false }));
      });
      const places = items.map((x) => /^\[(\d+)\]=/.exec(x.mark));
      if (!items.length || !places.every((m, i) => m && Number(m[1]) === i)) return { ...w, items };
      return { ...w, items: items.map((x, i) => ({ ...x, text: x.text.slice(places[i][0].length), mark: x.mark.slice(places[i][0].length) })) };
    };
    // declare -A m のあとの、m=([x]=rm [y]=ls)、m=(x rm y ls)、m+=(…)、m[x]=rm
    const setMap = (m, w, old, local) => {
      let map = m[2] || m[3] ? old.map : [];
      let lost = m[2] || m[3] ? old.lost : false;
      const add = (key, value, more) => {
        const known = choices([key], vars);
        const id = known.length === 1 && known[0] ? fillText(key, known[0]) : key;
        if (/[$`]/.test(id)) lost = true;
        const name = `${m[1]}[${show(id)}]`;
        const v = valueOf({ mark: `=${value}` }, vars);
        const was = more && map.includes(show(id)) && vars.get(name);
        vars.set(name, { ...(was ? { ...v, lost: v.lost || was.lost, list: was.list.flatMap((x) => v.list.map((y) => ({ text: flat(x) + y.text }))).slice(0, MOST) } : v), local: local || Boolean(old.local) });
        if (!map.includes(show(id))) map = [...map, show(id)];
      };
      if (m[2]) add(bare(m[2].slice(1, -1)), w.mark.slice(m[0].length), m[3]);
      else if (w.items) {
        const keyed = w.items.map((x) => /^\[([^\]]*)\]=([\s\S]*)$/.exec(x.mark));
        if (keyed.every(Boolean)) for (const x of keyed) add(x[1], x[2], false);
        else if (keyed.some(Boolean)) lost = true;
        else for (let i = 0; i < w.items.length; i += 2) add(w.items[i].mark, w.items[i + 1] ? w.items[i + 1].mark : '', false);
      }
      vars.set(m[1], { ...old, map, lost, local: local || Boolean(old.local) });
    };
    const set = (given, out, local = false) => {
      let w = listed(given);
      let m = PUT.exec(w.mark);
      const link = m && !local && vars.get(m[1]);
      if (link && link.ref === '') { const v = valueOf(w, vars); if (!v.lost && v.list.length === 1 && POINTS.test(flat(v.list[0]))) vars.set(m[1], { ...link, ref: flat(v.list[0]) }); return; }
      if (link && link.ref) { w = { ...w, mark: aim(m[1] + (m[2] || ''), vars) + w.mark.slice(m[1].length + (m[2] || '').length) }; m = PUT.exec(w.mark); if (!m) return; }
      if (!m) { const v = out && vars.get(w.text); if (v) vars.set(w.text, { ...v, out }); return; }
      const v = valueOf(w, vars);
      const old = vars.get(m[1]);
      if (old && old.map) { setMap(m, w, old, local); return; }
      if (m[2]) {
        // a[0]=rm のように、番号で 1 つだけを入れ替えるもの
        const items = old ? !old.lost && old.list.length === 1 && !old.gap && old.list[0].items : [];
        const named = vars.get(m[2].replace(/^\[\$?|\]$/g, ''));
        const place = m[2] === `[\${#${m[1]}[@]}]` && items ? items.length : named && !named.lost && named.list.length === 1 && !named.list[0].items ? Number(named.list[0].text) : /^\[-?\d+\]$/.test(m[2]) ? Number(m[2].slice(1, -1)) : NaN;
        const at = place < 0 && items ? items.length + place : place;
        if (!(at >= 0) || !items || at > items.length || v.lost || v.list.length !== 1 || v.list[0].items) { lose(m[1]); return; }
        vars.set(m[1], { lost: false, out: false, ...old, list: [{ items: Object.assign([...items], { [at]: made((m[3] && items[at] ? items[at].text : '') + v.list[0].text) }) }] });
        return;
      }
      if (m[3]) {
        if (old && (old.lost || old.list.length !== 1) || v.list.length !== 1 || v.lost && old && old.items) { lose(m[1]); return; }
        const [x, y] = [old ? old.list[0] : { text: '' }, v.list[0]];
        if (old || y.items) v.list = [x.items || y.items ? { items: [...(x.items || [{ text: x.text, mark: shut(x.text), quoted: false }]), ...(y.items || [])] } : { text: x.text + y.text }];
      }
      vars.set(m[1], { ...v, out: out || Boolean(old && old.out), local });
    };
    // declare -n r=c の r は、c の別の名前になる。指すものが分からなければ、値も分からない
    if (/^(?:declare|typeset|local)$/.test(name) && words.slice(k + 1).some((w) => /^-\w*n/.test(w.text))) {
      for (const w of words.slice(k + 1)) {
        const m = /^(\w+)(=)?/.exec(w.mark);
        if (!m) continue;
        const v = m[2] ? valueOf(w, vars) : null;
        const to = v && !v.lost && v.list.length === 1 ? flat(v.list[0]) : '';
        const own = { list: [], lost: true, out: false, local: true };
        vars.set(m[1], !m[2] ? { ...own, ref: '' } : POINTS.test(to) && to.replace(/\[.*$/, '') !== m[1] ? { ...own, ref: to } : own);
      }
      return;
    }
    if (DECLARE.test(name) && words.some((w) => /^-\w*A/.test(w.text))) for (const w of words.slice(k + 1)) {
      const m = /^(\w+)(?:=|$)/.exec(w.text);
      const old = m && vars.get(m[1]);
      if (m && !(old && old.map && !/=/.test(w.text))) vars.set(m[1], { list: [], lost: !/=/.test(w.text), out: false, map: [], local: name !== 'export' && name !== 'readonly' });
    }
    if (DECLARE.test(name)) { for (const w of words.slice(k + 1)) if (!/^-/.test(w.text)) set(w, name === 'export' || words.some((x) => /^-\w*x/.test(x.text)), /^(?:local|declare|typeset)$/.test(name)); return; }
    // set -- rm -rf / と shift
    if (name === 'set' && words[k + 1] && (words[k + 1].text === '--' || !/^[-+]/.test(words[k + 1].text))) { setArgs(words.slice(words[k + 1].text === '--' ? k + 2 : k + 1), vars, vars); return; }
    if (name === 'shift' && vars.get('@')) {
      const v = vars.get('@');
      const n = words[k + 1] ? Number(words[k + 1].text) : 1;
      if (n >= 0) putArgs(v.list.map((x) => x.items.slice(n)), v.lost, vars); else putArgs([], true, vars);
      return;
    }
    // ((c=1)) と let c=1 は、数だけが入る
    if (name === 'let' || /^\(\(/.test(name)) { for (const w of words.slice(k)) for (const m of w.text.matchAll(/([A-Za-z_]\w*)\s*(?:[-+*/%]?=(?!=)|\+\+|--)/g)) vars.set(m[1], { list: [{ text: '0' }], lost: false, out: false }); return; }
    // read a <<< 'rm -rf b' と、read -ra a <<< 'rm -rf b'
    if (name === 'read' && one.here && !/[$`]/.test(one.here.mark || '') && words.slice(k + 1).filter((w) => !/^-/.test(w.text)).length === 1 && words.slice(k + 1).every((w) => /^(?:-r?a?|\w+)$/.test(w.text))) {
      const said = one.here.text.trim().split('\n')[0];
      const many = words.slice(k + 1).some((w) => /^-r?a$/.test(w.text));
      vars.set(words[words.length - 1].text, { list: [many ? { items: said.split(/\s+/).map((t) => ({ text: t, mark: shut(t), quoted: false })) } : { text: said }], lost: false, out: false });
      return;
    }
    if (name === 'unset') {
      for (const w of words.slice(k + 1)) {
        const own = /^(\w+)\[([^\]]+)\]$/.exec(w.text);
        const from = own && vars.get(own[1]);
        if (from && from.map) { vars.set(own[1], { ...from, map: from.map.filter((x) => x !== own[2]) }); continue; }
        const m = /^(\w+)(?:\[(\d+)\])?$/.exec(w.text);
        const old = m && vars.get(m[1]);
        if (!m || words.some((x) => /^-\w*[fn]/.test(x.text))) continue;
        if (m[2] === undefined) vars.set(m[1], { list: [{ text: '' }], lost: false, out: false });
        else if (old && !old.lost && old.list.length === 1 && old.list[0].items && !old.gap) vars.set(m[1], { ...old, gap: true, list: [{ items: old.list[0].items.filter((x, i) => i !== Number(m[2])) }] });
        else lose(m[1]);
      }
      return;
    }
    if (/^(?:read|mapfile|readarray|getopts)$/.test(name)) { for (const w of words.slice(k + 1)) if (/^[A-Za-z_]\w*$/.test(w.text)) { lose(w.text); if (name === 'read' && words.slice(k + 1).some((x) => /^-[a-z]*a$/.test(x.text))) vars.set(w.text, { ...vars.get(w.text), from: true }); } return; }
    if (name === 'printf' && words[k + 1] && words[k + 1].text === '-v' && words[k + 2]) {
      const rest = words.slice(k + 3);
      const said = rest.length && !rest.some((w) => /[$`]/.test(w.mark)) ? printed(rest.map((w) => w.text)) : null;
      if (said === null || !/^\w+$/.test(words[k + 2].text)) lose(words[k + 2].text.replace(/\[.*$/, '')); else vars.set(words[k + 2].text, { list: [{ text: said.replace(/\\n/g, '\n') }], lost: false, out: false });
      return;
    }
    // for x in a b c
    if (/^(?:for|select)$/.test(name) && words[k + 1]) {
      const got = { list: [], lost: false, out: false };
      // for x; do は、for x in "$@"; do と同じ
      const from = words[k + 2] && words[k + 2].text === 'in' ? words.slice(k + 3).flatMap(widen) : [{ text: '$@', mark: '$@', quoted: true }];
      for (const values of choices(from.map((w) => w.mark), vars)) for (const w of values ? from.flatMap((x) => fillWord(x, values)) : from) {
        if (/[$`]/.test(w.mark)) { got.lost = true; if (w.subs && w.subs.some((s) => s !== null && passes(s))) got.from = true; } else if (got.list.length < MOST) got.list.push({ text: w.text });
      }
      if (!from.length) got.lost = true;
      vars.set(aim(words[k + 1].text, vars), got);
      return;
    }
    // 後ろにコマンドがあれば、そのコマンドだけに渡る
    if (words.slice(k).every((w) => PUT.test(w.mark))) for (const w of words.slice(k)) set(w, false);
  }
  // 並んだコマンドを前から順に見て、変数の値がどう変わるかを追う。enter は、そのコマンドを動かすときの変数を返す。
  // leave は、動かしたあとの変数（now）を受け取る。if の中などで変わったものは、抜けたあとでは、変わっていないこともある
  const OPENS = /^(?:if|for|while|until|select|case)$/;
  const SHUTS = /^(?:fi|done|esac)$/;
  // given は、この並びに前から渡ってくるもの。何も渡らなければ null
  function flow(list, first, given = null) {
    // 端末や /dev/null のように、ファイルに書いたものを受け取らないと分かっているもの。どこにつないだか分からないものは null で、これとは分ける
    const CALM = { calm: true };
    let vars = first;
    const stack = []; // { kind, from, ends, whole }。from は始まりでの変数、ends は分かれ道ごとの終わりでの変数、whole は必ずどれかを通るか
    const funcs = new Map(); // 関数の名前から、その中で入れる変数への表
    let chain = null; // a && c=1 の、a の前での変数
    let turned = {}; // exec 3< f のように、開いたままの番号と、その入力（split の inputs の 1 つ）
    let opened = new Map(); // exec {fd}< f や coproc で番号を入れたときの、その変数の値
    const copied = new Map(); // fd=${COPROC[0]} や g=$fd のように、番号を写した変数と、その番号
    // read -u $fd の $fd が指す番号。exec {fd}< f で開いたものは {fd}
    const fdOf = (t, near, plus = false) => {
      const m = /^"?\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)(?:\[0\])?\})"?$/.exec(t);
      const number = (v) => (/^\d+$/.test(v) || plus && /^\+\d+$/.test(v) ? String(Number(v)) : '');
      if (!m) return number(t);
      const name = m[1] || m[2];
      const own = `{${name}}`;
      if (near.some((x) => x.inputs.some((e) => e.fd === own))) return own;
      const v = vars.get(name);
      // exec {fd}< f のあとに fd=9 と入れ直したら、9 番になる
      if (own in turned && (v === opened.get(own) || !v || v.lost)) return own;
      const copy = copied.get(name);
      if (copy && (copy.v === v || !v || v.lost)) return copy.door;
      return v && !v.lost && v.list.length === 1 ? number(v.list[0].text || '') : '';
    };
    // i 番目のコマンドが、番号 fd で受け取る入力。near は、その入力を書いた所を、内側から順に並べたもの。リダイレクトは左から順に効くので、後ろから見る
    const origin = (near, i, fd) => {
      const from = near.filter(Boolean);
      let at = fdOf(fd, from, true);
      let soft = null;
      for (const x of from) for (const e of [...x.inputs].reverse()) {
        if (e.fd !== at) continue;
        const to = linkOf(e);
        if (to === null) return e;
        if (to === '-') return CALM;
        // /dev/fd/3 の 3 番が見つからなければ、中身の分からないファイルとして扱う
        if (e.word && to !== '0') soft = e;
        at = fdOf(to, from);
      }
      return at === '0' ? pipeOf(i) : at in turned ? turned[at] : soft;
    };
    // 標準入力。パイプの後ろにあるもの、exec < f で開いたもの、cat f | { …; } のように囲みが受け取っているものの順
    const pipeOf = (i) => {
      if (list[i].piped) return { pipe: i };
      if ('0' in turned) return turned[0];
      const s = [...stack].reverse().find((x) => x.pipe !== undefined);
      return s ? { pipe: s.pipe } : given ? { given } : CALM;
    };
    // i 番目を囲むものの、終わりに書いた入力。{ bash; } < f の < f
    const outside = (i) => {
      const got = [];
      let deep = 0;
      for (let e = i + 1; e < list.length && e < i + NEAR && got.length < stack.length; e++) {
        const w = list[e].words.filter((x) => !x.quoted).map((x) => x.text);
        if (w.some((t) => OPENS.test(t)) || /^[{(]$/.test(w[0] || '')) deep++;
        if ((SHUTS.test(w[0] || '') || w[0] === '}' || /^[^(]*\)$/.test(w[w.length - 1] || '')) && --deep < 0) { got.push(list[e]); deep = 0; }
      }
      return got;
    };
    // その入力が、ダウンロードしたものか
    const online = (o) => Boolean(o.given && o.given.net) || (o.co ? [o.co] : o.pipe !== undefined ? chainOf(o.pipe) : []).some((x) => x.words[0] && /^(?:.*\/)?(?:curl|wget)$/.test(x.words[0].text)) || Boolean(o.files && o.files.some((x) => fetches(x.text)));
    const chainOf = (i) => { let k = i; while (k > 0 && list[k].piped) k--; return list.slice(k, i); };
    // その入力が、ファイルなどから読んだものか
    const loaded = (o) => {
      if (o.calm) return false;
      if (o.given) return Boolean(o.given.net || (o.given.files || []).length);
      if (o.co) return loads(o.co, vars);
      if (o.pipe !== undefined) return loads(chainOf(o.pipe)[0], vars);
      if (o.here) return (o.here.subs || []).some((s) => s !== null && loads(split(s)[0], vars));
      if (!o.word) return false;
      return o.files.length ? o.files.some((x) => loads(split(x.text)[0], vars)) : true;
    };
    // その入力の文字。分からなければ null
    const saidIn = (o) => {
      if (o.calm || o.given) return null;
      if (o.co) return o.co.inner.length ? null : saidBy(o.co);
      if (o.pipe !== undefined) { const parts = chainOf(o.pipe); const pass = passing(parts); const said = pass && !parts[0].inner.length ? saidBy(parts[0]) : null; return said === null ? null : pass(said); }
      const own = o.here || o.doc;
      if (own) {
        // 3<<< "$(echo rm)" も、中身が分かれば読む
        const [one, more] = own.subs ? plug(own, vars) : [{ mark: own.mark || '', lost: false }];
        return !one || more || one.lost || /[$`]/.test(one.mark) ? null : show(one.mark).replace(/\n$/, '');
      }
      return o.files && o.files.length ? echoed(o.files[0].text) : null;
    };
    // read のオプションと、受け取る変数の名前。plain は、行をそのまま受け取るか
    const readArgs = (words, lines = false) => {
      const got = { fd: '0', names: [], plain: true, array: lines };
      let into = '';
      for (let k = 0; k < words.length; k++) {
        const m = /^-([a-zA-Z]+)([\s\S]*)$/.exec(words[k].text);
        if (!m) {
          // read a[0] は、配列の 1 つに入れる
          const item = /^([A-Za-z_]\w*)(\[[^\]]+\])?$/.exec(words[k].text);
          if (item) { got.names.push(item[1]); if (item[2]) got.plain = false; }
          continue;
        }
        const at = m[1].search(lines ? /[dnOsuCc]/ : /[apdinNtu]/);
        if (at < 0) continue;
        const rest = m[1].slice(at + 1) + m[2];
        if (!lines && m[1][at] === 'a') { got.array = true; into = rest || (words[++k] || { text: '' }).text; continue; }
        if (m[1][at] === 'u') got.fd = rest || (words[k + 1] || { text: '' }).text; else if (!/[pti]/.test(m[1][at])) got.plain = false;
        if (!rest) k++;
      }
      if (into) got.names.unshift(into);
      if (lines && !got.names.length) got.names.push('MAPFILE');
      if (got.array) got.names.length = Math.min(got.names.length, 1);
      return got;
    };
    // 番号が、どこにつながっているか分からないときも、ファイルから読んだものとして扱う
    const strange = (o, fd) => !o && /^\+?\d+$|\$/.test(fd);
    const top = () => stack[stack.length - 1] || {};
    const open = (kind, i) => {
      stack.push({ kind, from: vars, ends: [], whole: false, pipe: list[i].piped ? i : undefined, turned, opened });
      turned = { ...turned };
      opened = new Map(opened);
      if (list[i].piped) delete turned[0];
    };
    // 別のシェルで開いた番号は、外に残らない
    const close = (i) => {
      const s = stack.pop();
      if (s.kind === 'sub' || s.pipe !== undefined || (list[i + 1] && (list[i + 1].op === '&' || list[i + 1].piped))) ({ turned, opened } = s);
      return s;
    };
    // 並んだものの中で入れる値を、すべて候補に足したもの。繰り返しと関数の中には、後ろで入れた値も届く
    const all = (ones) => {
      const got = new Map(vars);
      for (const x of ones) {
        const put = new Map();
        assign(x, { get: (n) => put.get(n) || got.get(n), set: (n, v) => put.set(n, v) });
        for (const [n, v] of put) got.set(n, got.has(n) ? both(got.get(n), v) : { ...v, lost: true });
      }
      return got;
    };
    let ever = null;
    // i 番目から始まる囲みの、終わりの位置
    const last = (i) => {
      let deep = 0;
      for (let e = i; e < list.length; e++) {
        const w = list[e].words.filter((x) => !x.quoted).map((x) => x.text);
        if (w.some((t) => OPENS.test(t))) deep++;
        if (SHUTS.test(w[0] || '') && !--deep) return e;
      }
      return list.length;
    };
    const enter = (one, i) => {
      const w = one.words.filter((x) => !x.quoted).map((x) => x.text);
      const lead = w[0] || '';
      if (chain && one.op !== '&&') { vars = merge(chain, vars); chain = null; }
      if (/^(?:&&|\|\|)$/.test(one.op) && !chain) chain = vars;
      if (SHUTS.test(lead) && stack.length) {
        const s = close(i);
        vars = [...s.ends, ...(s.whole ? [] : [s.from])].reduce(merge, vars);
        // cat f | while read x の x は、外に残らない
        if (s.taken) { vars = new Map(vars); for (const n of s.taken) if (s.from.has(n)) vars.set(n, s.from.get(n)); else vars.delete(n); }
      }
      if ((/^(?:else|elif)$/.test(lead) || one.op === ';;') && stack.length) { top().ends.push(vars); vars = top().from; if (lead === 'else') top().whole = true; }
      if (lead === '}' && top().kind === 'func') {
        const s = close(i);
        funcs.set(s.name, new Map([...vars].filter(([n, v]) => v !== s.start.get(n) && !v.local && !isArg(n))));
        vars = s.from;
      }
      // { …; } & の中も、別のシェルで動く
      if (lead === '}' && top().kind === 'group') { const s = close(i); if (list[i + 1] && (list[i + 1].op === '&' || list[i + 1].piped)) vars = s.from; }
      // f() の次の行に書いた { は、関数の始まり
      if (lead === '{') { if (top().kind === 'func' && top().waits) top().waits = false; else open('group', i); }
      // bash <&3 は、前に exec 3<<< … などで開いたものを受け取る。cat f | { bash; } や { bash; } < f は、囲みが受け取ったものを受け取る
      const link = one.inputs.some((e) => e.fd === '0' && linkOf(e) !== null);
      // curl … | { bash; } < f の bash は、囲みがつなぎ直した f を受け取る
      const heads = one.piped && /^[{(]$/.test(lead) && one.words.length > 1 && !one.inputs.some((e) => e.fd === '0');
      const outer = heads ? origin([one, ...outside(i)], i, '0') : null;
      const moved = heads && !(outer && outer.pipe !== undefined);
      if ((link || moved || (!one.piped && !one.inputs.some((e) => e.fd === '0') && (stack.length || '0' in turned || (given && i)))) && one.words.some((x) => (link || moved) && /^(?:xargs|tee|tac|head|tail|sed|[gmn]?awk|[ef]?grep|cut|tr|sort|uniq|source|\.|ssh)$/.test(x.text) || /^(?:.*\/)?(?:cat|bash|sh|zsh|dash|ksh|python[\d.]*|node|perl|ruby|php)$/.test(x.text))) {
        const from = origin([one, ...outside(i)], i, '0');
        if (link || moved || !from || !from.calm || '0' in turned) {
          const said = from ? saidIn(from) : null;
          const file = Boolean(from && from.word && !from.here && !from.files.length);
          one.here = undefined;
          one.doc = said === null ? undefined : { text: said, mark: shut(said) };
          one.reads = file ? from.word : undefined;
          one.cut = Boolean(from && from.calm); // 端末など
          one.vague = said === null && !file && !one.cut && { said: [], unsaid: true, net: Boolean(from) && online(from) };
        }
      }
      // while read x; do …; done <<< rm と、echo rm | while read x で受け取る行
      if (/^(?:while|until)$/.test(lead) && w.includes('read')) {
        const own = readArgs(one.words.slice(one.words.findIndex((x) => x.text === 'read') + 1));
        const from = origin([one, list[last(i)]], i, own.fd);
        const said = from ? saidIn(from) : null;
        if (said === null && (from ? loaded(from) : strange(from, own.fd))) one.taken = own.names;
        if (said !== null && own.names.length && own.plain) one.got = { names: own.names, array: own.array, lines: said.split('\n').slice(0, MOST), whole: w.includes('IFS=') };
      }
      // exec 3< f; read -u 3 x と、read x < f。read x <<< rm は、assign で読む
      const first = one.words[head(one.words)];
      if (first && /^(?:read|mapfile|readarray)$/.test(first.text) && !one.piped && !/^(?:while|until)$/.test(lead)) {
        const many = first.text !== 'read';
        const own = readArgs(one.words.slice(one.words.indexOf(first) + 1), many);
        const from = origin([one], i, own.fd);
        const said = from && (many || !(from.here && from.here === one.here)) ? saidIn(from) : null;
        if (said !== null && own.names.length && own.plain) one.got = many ? { names: own.names, all: said.split('\n') } : { names: own.names, array: own.array, lines: said.split('\n').slice(0, one.inputs.includes(from) ? 1 : MOST), whole: w.includes('IFS=') };
        else if (from ? loaded(from) : strange(from, own.fd)) one.taken = own.names;
      }
      const at = headerOf(one.words);
      const kind = w.find((t, k) => OPENS.test(t) && w.slice(0, k).every((u) => /^(?:then|do|else|!|\{|\()$/.test(u)));
      if (at) {
        open('func', i);
        ever = ever || all(list);
        vars = new Map([...vars, ...ever].filter(([n]) => !isArg(n)));
        Object.assign(top(), { waits: !/\{$/.test(one.words[at - 1].text), start: vars, name: (lead === 'function' ? w[1] || '' : lead).replace(/\(.*$/, '') });
      } else if (kind) {
        open(kind, i);
        if (kind === 'for') { const at = one.words.findIndex((x) => x.text === 'in'); top().whole = at >= 0 && one.words.slice(at + 1).some((x) => !/[$`]/.test(x.mark || '')); }
        if (!/^(?:if|case)$/.test(kind)) vars = all(list.slice(i + 1, last(i)));
      }
      // case の (a) は、別のシェルではない
      if (lead === '(' && !(top().kind === 'case' && one.words.slice(1, 3).some((x) => /\)$/.test(x.text)))) open('sub', i);
      return vars;
    };
    const leave = (one, i, now) => {
      // パイプの中で入れたものは、外に残らない
      // & を付けて動かすものも、別のシェルで動く
      const apart = one.piped || (one.words[0] && one.words[0].text === 'coproc') || Boolean(list[i + 1] && (list[i + 1].piped || list[i + 1].op === '&'));
      const copies = one.words[0] && (DECLARE.test(one.words[0].text) || one.words.every((w) => PUT.test(w.mark || ''))) ? one.words.map((w) => /^(\w+)=([\s\S]*)$/.exec(w.mark || '')).filter(Boolean).map((m) => [m[1], fdOf(m[2], [])]) : [];
      if (!apart || one.got) { vars = new Map(now); assign(one, vars); }
      for (const [n, door] of copies) if (door[0] === '{') copied.set(n, { door, v: vars.get(n) }); else copied.delete(n);
      if (one.taken) { vars = new Map(vars); for (const n of one.taken) vars.set(n, { ...(vars.get(n) || { list: [], out: false }), lost: true, from: true }); if (one.piped) top().taken = one.taken; }
      const bare = one.words.filter((w) => w.quoted || !/^(?:\(+|\{|then|do|else|\))$/.test(w.text));
      if (bare.length === 1 && /^exec\)?$/.test(bare[0].text) && (!apart || (/^[({]/.test(one.words[0].text) && !(list[i + 1] && list[i + 1].piped)))) {
        for (const e of one.inputs) {
          const to = linkOf(e);
          const from = to === null ? '' : fdOf(to, [one]);
          turned[e.fd] = to === null ? e.word && !e.here && QUIET.test(e.word.text) ? CALM : e : to === '-' ? CALM : (from === '0' ? pipeOf(i) : turned[from]) || (e.word && to !== '0' ? e : null);
          if (e.copy !== undefined && from && from !== e.fd && to !== e.copy) turned[from] = CALM;
          opened.set(e.fd, vars.get(e.fd.slice(1, -1)));
        }
      }
      // coproc cat f と coproc name { cat f; } の出すものは、${COPROC[0]} や ${name[0]} の番号から読める
      if (one.words[0] && one.words[0].text === 'coproc' && one.words[1]) {
        const at = one.words.findIndex((w) => !w.quoted && /^[{(]$/.test(w.text));
        const name = at === 2 ? one.words[1].text : 'COPROC';
        turned[`{${name}}`] = { co: { ...one, words: one.words.slice(at > 0 && at < 3 ? at + 1 : 1) } };
        opened.set(`{${name}}`, vars.get(name));
      }
      if (one.got) one.got.names.forEach((n, k, all) => vars.set(n, { lost: false, out: false, list: one.got.all ? [{ items: one.got.all.map(made) }] : one.got.lines.map((l) => { const t = one.got.whole ? [l] : l.trim().split(/\s+/); return one.got.array ? { items: t.map(made) } : { text: k < all.length - 1 ? t[k] || '' : t.slice(k).join(' ') }; }) }));
      const called = one.words[head(one.words)];
      const puts = called && !(one.sim && !apart) && (!apart || (one.piped && !(list[i + 1] && list[i + 1].piped))) && funcs.get(called.text);
      if (puts && puts.size) vars = merge(vars, new Map([...vars, ...puts]));
      // "$1" のように、何が動くか分からないものは、どの関数かもしれない
      if (one.any && !apart) for (const x of funcs.values()) if (x.size) vars = merge(vars, new Map([...vars, ...x]));
      if (called && called.text === 'break') { const loop = [...stack].reverse().find((s) => /^(?:for|while|until|select)$/.test(s.kind)); if (loop) loop.ends.push(vars); }
      const tail = one.words[one.words.length - 1];
      if (tail && !tail.quoted && /\)$/.test(tail.text) && top().kind === 'sub') vars = close(i).from;
    };
    return { enter, leave, vars: () => vars };
  }
  // 後ろのコマンドだけに渡る c=値 と、export したもの
  function given(words, vars) {
    const out = new Map([...vars].filter(([, v]) => v.out));
    for (const w of words) if (w.mark !== undefined && /^\w+=/.test(w.mark)) out.set(w.mark.slice(0, w.mark.indexOf('=')), { ...valueOf(w, vars), out: true });
    return out;
  }

  // 前に付くもの（sudo や、名前=値、then など）を除いた、動くものの位置
  const VALUED = { sudo: /^-[ughpCTU]$/, nice: /^-n$/, env: /^-[uC]$/, timeout: /^-[ks]$/, ionice: /^-[cnp]$/, xargs: /^-[IinPLsdEa]$/, doas: /^-[uC]$/, runuser: /^-[ugGl]$/, chrt: /^-[TPD]$/ };
  // 後ろのコマンドの前に、オプションではない値を 1 つ書くもの（時間、使う CPU、優先度）
  const TAKES = { timeout: /^\d+(?:\.\d+)?[smhd]?$/, taskset: /^[\da-fx,-]+$/i, chrt: /^\d+$/ };
  function head(words) {
    let k = 0;
    let lead = '';
    const plain = (w) => w && !w.quoted;
    while (words[k]) {
      const t = words[k].text;
      if (plain(words[k]) && /^(?:sudo|doas|time|nohup|exec|command|builtin|env|nice|ionice|timeout|setsid|stdbuf|xargs|taskset|chrt|runuser|busybox|then|do|else|if|elif|while|until|!|\(+|\{|coproc)$/.test(t)) { lead = t; k++; continue; }
      if (plain(words[k]) && /^\w+=/.test(t)) { k++; continue; }
      if (lead && /^-/.test(t)) { k += VALUED[lead] && VALUED[lead].test(t) ? 2 : 1; continue; }
      if (TAKES[lead] && TAKES[lead].test(t)) { k++; lead = ''; continue; }
      if (plain(words[k]) && words[k + 1] && words[k + 1].text === '(' && words[k + 2] && /^\)/.test(words[k + 2].text)) { k += 3; continue; }
      // 関数を作るところ、case の分かれ目
      if (t === 'function' && words[k + 1]) { k += 2; continue; }
      if (plain(words[k]) && /^[\w-]+\(\)\{?$/.test(t)) { k++; continue; }
      if (t === 'case') { const e = words.findIndex((w, i) => i > k && /\)$/.test(w.text)); k = e < 0 ? words.length : e + 1; continue; }
      if (plain(words[k]) && !k && /^\(?[^()]+\)$/.test(t) && words[1]) { k++; continue; }
      break;
    }
    return k;
  }

  // c は、add（見つけた注意を足す関数）、vars（変数の値）、depth（何段目の中か）、left（中で動かすものを、あといくつ調べるか）
  // funcs は、作ってある関数（名前から { name, body, ran } への表）、calls は、いま中を調べている関数の名前
  const STEPS = 3000; // 関数を呼んだ所で、中のコマンドを調べ直す数。使い切ったら、関数の中は、引数の分からないものとして 1 回だけ調べる
  const NEAR = 500; // そのうち、1 か所の呼び出しで使える数
  const fresh = () => {
    const out = [];
    const add = (level, t) => { if (!out.some((w) => w.text === t)) out.push({ level, text: t }); };
    return { out, c: { add, vars: new Map(), depth: 0, left: { n: MANY, steps: STEPS, near: NEAR, over: false }, funcs: new Map(), calls: [] } };
  };
  // from は、パイプで前から渡ってくるもの（said は決まっている文字の一覧、unsaid は分からないか、net はインターネットから取ってきたものか）
  function rules(line, from = null) {
    const { out, c } = fresh();
    text(line, c, from);
    return out;
  }
  function words(list, from = null) {
    const { out, c } = fresh();
    command({ words: list, writes: [], inner: [], piped: Boolean(from) }, from, c);
    return out;
  }
  // 1 段中を調べるときの c。vars を渡さなければ、変数は何も引き継がない
  const down = (c, vars) => ({ ...c, depth: c.depth + 1, vars: vars || new Map() });

  function text(line, c, from = null) {
    const { add } = c;
    if (c.depth > DEEP) { add('caution', LOST); return; }
    if (/(\w+|:)\s*\(\)\s*\{\s*\1\s*\|\s*\1\s*&/.test(line)) add('danger', '自分を呼び続けて増えていき、パソコンが動かなくなります。電源を切るまで、止められないことがあります');
    play(split(line), c, from);
  }
  // i 番目で作る関数の、中身のコマンドと、終わりの } の位置。( ) で囲んだ関数などは null
  function bodyOf(list, i) {
    const k = headerOf(list[i].words);
    if (!k) return null;
    const lead = (one) => { const w = one.words[0]; return w && !w.quoted ? w.text : ''; };
    const opened = /\{$/.test(list[i].words[k - 1].text);
    let from = i;
    if (!opened) { from = i + 1; while (list[from] && !list[from].words.length) from++; if (!list[from] || lead(list[from]) !== '{') return null; }
    const body = [{ ...list[from], words: list[from].words.slice(opened ? k : 1) }];
    let deep = 1;
    for (let e = from + 1; e < list.length; e++) {
      const at = headerOf(list[e].words);
      if (lead(list[e]) === '}' && !--deep) return { body, end: e };
      if (at ? /\{$/.test(list[e].words[at - 1].text) : list[e].words.find((w) => w.quoted || !/^(?:then|do|else|!)$/.test(w.text))?.text === '{') deep++;
      body.push(list[e]);
    }
    return null;
  }
  // 並んだコマンドを、前から順に調べる
  function play(list, c, from) {
    const at = flow(list, c.vars, from || null);
    // それぞれの名前を、何番目で動かしているか。$( ) の中に書いたものも数える
    const used = new Map();
    const use = (t, i) => used.set(t, [...used.get(t) || [], i]);
    const defs = new Map();
    list.forEach((one, i) => { if (headerOf(one.words)) defs.set(i, null); });
    if (defs.size) list.forEach((one, i) => { const w = one.words[head(one.words)]; if (w) use(w.text, i); for (const x of one.inner) for (const t of x.text.split(/[^\w-]+/)) use(t, i); });
    let skip = null; // 呼んだ所で中を調べる関数の、中身を通っているところか
    const later = [];
    const inspect = (one, i, vars, now, before) => {
      const seen = [];
      for (const each of plugOne(one, vars)) for (const values of choices([...each.words, ...each.writes, each.reads, each.here, each.doc].map((x) => (x ? x.mark : '')), vars)) {
        const x = values ? fillOne(each, values) : { ...each };
        // ${c@P} は、値の中の $( ) を動かす
        for (const w of values ? one.words : []) for (const m of (w.mark || '').matchAll(NAME)) if (m[5] === '@P') {
          const v = part(Object.assign([...m], { 5: '' }), values);
          for (const b of v ? flat(v).matchAll(/\$\(((?:[^()]|\([^()]*\))*)\)|`([^`]*)`/g) : []) text(b[1] || b[2] || '', down(c, vars));
        }
        command(x, one.piped || !i ? before : null, { ...c, vars: now, many: seen.length > 0 });
        seen.push(x);
        const w = x.words[head(x.words)];
        if (w && w.text !== '$( )' && !w.subs && /^\$/.test(w.mark || '')) one.any = true;
      }
      one.sim = seen.some((x) => x.sim);
      return together(seen);
    };
    let before = from;
    let ended = null; // 1 つ前のコマンドが出したもの
    const rings = []; // 囲みごとの、中でダウンロードしているか（net）と、中のコマンドが 1 続きのパイプだけか（one）。{ curl …; } | bash
    list.forEach((one, i) => {
      const vars = at.enter(one, i);
      const now = new Map(vars);
      if (skip && i > skip.end) skip = null;
      if (!skip && defs.has(i)) {
        const got = bodyOf(list, i);
        const name = one.words[one.words[0].text === 'function' ? 1 : 0].text.replace(/\(.*$/, '');
        if (got) {
          const fn = { name, body: got.body, ran: false };
          c.funcs.set(name, fn);
          // 呼ぶ所が見えていれば、中身は、呼んだ所で調べる。呼ばれなかったときだけ、あとで調べる
          if ((used.get(name) || []).some((n) => n < i || n > got.end)) { skip = { fn, end: got.end, items: [] }; later.push(skip); }
        } else c.funcs.delete(name);
      }
      if (skip) skip.items.push([one, i, vars, now]); else before = inspect(one, i, vars, now, before);
      const inner = ended;
      const lead = one.words[0] && !one.words[0].quoted ? one.words[0].text : '';
      const ends = /^(?:fi|done|esac|\})$/.test(lead) || (one.words.length > 0 && /^[^(]*\)$/.test(one.words[one.words.length - 1].mark || ''));
      if (/^(?:if|for|while|until|select|case|\{|\()$/.test(lead)) rings.push({ net: false, one: /^[{(]$/.test(lead) });
      else if (rings.length && !one.piped && lead !== '}') rings[rings.length - 1].one = false;
      if (before && before.net) for (const r of rings) r.net = true;
      if (ends && rings.length) {
        const ring = rings.pop();
        // { echo …; } | bash は、中のコマンドが出したものを渡す
        if (lead === '}' && ring.one && before && inner && !one.writes.length) before = { ...inner, net: ring.net };
        else if (before) { if (ring.net) before.net = true; if (!ring.one) before.unsaid = true; }
      }
      ended = before;
      at.leave(one, i, now);
    });
    for (const { fn, items } of later) if (!fn.ran || c.left.over) { let b = null; for (const x of items) b = inspect(...x, b); }
    // eval の中で入れたものは、外にも残る
    if (c.keep) c.keep(at.vars());
  }
  // 変数の値ごとに調べた結果を、次のコマンドに渡すために 1 つにまとめる
  function together(seen) {
    if (seen.length === 1) return seen[0];
    const any = (k) => seen.some((x) => x[k]);
    return { net: any('net'), far: any('far'), shell: any('shell'), ran: any('ran'), unsaid: any('unsaid'), said: seen.flatMap((x) => x.said || []), files: seen.flatMap((x) => x.files || []) };
  }

  // 関数を、渡した引数と、呼んだときの変数で調べる。中で変えた変数は、外にも残る
  function call(fn, list, k, before, c) {
    // 自分を呼び続けるものは、2 回までにする
    if (c.calls.length > 8 || c.calls.filter((n) => n === fn.name).length > 1) return;
    fn.ran = true;
    if (!c.calls.length) c.left.near = NEAR;
    const vars = new Map(c.vars);
    const own = new Set(); // c=値 f の c は、f の中だけの値
    for (const w of list.slice(0, k)) { const m = PUT.exec(w.mark || ''); if (m && !m[2]) { vars.set(m[1], valueOf(w, c.vars)); own.add(m[1]); } }
    setArgs(list.slice(k + 1), vars, c.vars);
    const start = new Map(vars);
    // 必ず exit するものは、呼んだあとに何も残さない
    let deep = 0;
    const ends = fn.body.some((x) => {
      const t = x.words.filter((w) => !w.quoted).map((w) => w.text);
      if (SHUTS.test(t[0] || '') || t[0] === '}') deep--;
      if (t.some((u) => OPENS.test(u)) || t[0] === '{' || headerOf(x.words)) deep++;
      return !deep && t[0] === 'exit' && !/^(?:&&|\|\||\|&?)$/.test(x.op || '');
    });
    const keep = (after) => {
      if (ends) return;
      for (const [n, v] of after) if (v !== start.get(n) && !v.local && !isArg(n) && !own.has(n)) c.vars.set(n, c.many && c.vars.has(n) ? both(c.vars.get(n), v) : v);
    };
    play(fn.body.map((x) => ({ ...x, taken: undefined, got: undefined, sim: undefined, any: undefined })), { ...c, calls: [...c.calls, fn.name], vars, keep }, before);
  }

  // そのコマンドが受け取るもの。bash < f や bash <&3 のように、つなぎ直していれば、パイプの前から来るものは届かない
  function received(one, before) {
    const own = one.doc || one.here;
    if (own) return { said: [own.text] };
    if (one.reads) return QUIET.test(one.reads.text) ? null : { said: [], unsaid: true, files: [one.reads.text], net: one.reads.text === '$( )' && one.inner.some((x) => x.file && fetches(x.text)) };
    return one.cut ? null : one.vague || before;
  }
  function command(one, from, c) {
    const before = received(one, from);
    const { add } = c;
    const tail = one.words[one.words.length - 1];
    if (tail && one.words.length > 1 && tail.shut && one.words[one.words.length - 2].text !== '(') one.words = one.words.slice(0, -1);
    if (c.calls.length && (c.left.steps-- <= 0 || c.left.near-- <= 0)) { c.left.over = true; return; }
    if (c.depth > DEEP || (c.depth && !c.calls.length && c.left.n-- <= 0)) { add('caution', LOST); return; }
    const list = one.words;
    for (const x of one.inner) text(x.text, down(c, new Map(c.vars)));
    // シェルの入り口と出口を、ネットの相手につなぐもの。bash -i >& /dev/tcp/…
    const far = [...one.writes.map((w) => w.text), one.reads ? one.reads.text : ''].some((t) => /^\/dev\/(?:tcp|udp)\//.test(t));
    for (const w of one.writes) write(w, add);
    const k = head(list);
    if (!list[k]) return;
    const lead = list.slice(0, k).map((w) => w.text);
    // command -v rm や sudo -l rm は、名前や許可を調べるだけで、後ろのものは動かない
    if (lead.some((t, i) => (lead[i - 1] === 'command' && /^-[vV]+$/.test(t)) || (lead[i - 1] === 'sudo' && /^(?:-l+|--list)$/.test(t)))) return;
    // env -S 'rm x' は、1 つの文字列を分けて動かす
    if (lead.includes('env') && /^(?:-[a-zA-Z]*S|--split-string)$/.test(lead[k - 1])) { text(list.slice(k).map((w) => w.text).join(' '), down(c, c.vars)); return; }
    if (list[k].lost) { add('caution', LOST); return; }
    // c=$(which rm); $c の $c は、$(which rm) と書いたのと同じ
    const held = !list[k].quoted && !one.inner.length && /^\$\((?!\()([\s\S]*)\)$/.exec(list[k].text);
    if (held) { command({ ...one, words: [{ text: '$( )', mark: '$( )', quoted: false }, ...list.slice(k + 1)], writes: [], inner: [{ text: held[1] }] }, before, down(c, c.vars)); return; }
    const args = list.slice(k + 1);
    const name = list[k].text.replace(/^[({]+/, '').replace(/^.*[\\/]/, '').replace(/\.exe$/i, '');
    const has = (re) => args.some((w) => re.test(w.text));
    const plain = args.filter((w) => !/^-/.test(w.text)).map((w) => w.text.replace(/\)+$/, ''));
    const flag = (c, long) => has(new RegExp(`^(?:-[A-Za-z]*${c}[A-Za-z]*${long ? `|--${long}` : ''})$`));
    one.net = /^(?:curl|wget)$/.test(name) || Boolean(before && before.net);
    if (has(/^--(?:help|version)$/)) return;
    // 次のコマンドに渡る文字。echo 'rm -rf a' | bash の rm -rf a。分からなければ unsaid
    one.said = [];
    if (/^(?:echo|printf|print)$/.test(name) && args.length && !args.some((w) => w.lost || /\$\(|`/.test(w.mark || ''))) {
      const rest = args.map((w) => w.text).filter((t, i) => i || !/^-[neE]+$/.test(t));
      const said = name === 'printf' ? printed(rest) : rest.join(' ');
      if (said !== null) one.said.push(said.replace(/\\n/g, '\n'));
    } else if (name === 'cat' && !plain.length && (one.doc || one.here)) one.said.push((one.doc || one.here).text);
    else if (name === 'tee' && before) one.said.push(...(before.said || []));
    else if (before && before.said && before.said.length && !one.reads && !one.doc && !one.here && !args.some((w) => w.lost || /[$`]/.test(w.mark || ''))) {
      // echo … | cat | bash のように、受け取った行を選んだり並べ替えたりして、出すだけのもの
      const pass = through(name, args.map((w) => w.text));
      if (pass) one.said.push(...before.said.map(pass).filter((t) => t !== null));
    }
    one.unsaid = !one.said.length;
    const fn = c.funcs.get(list[k].text);
    if (fn && lead.every((t) => /^(?:then|do|else|if|elif|while|until|!|time|\(+|\{|\w+\+?=[\s\S]*)$/.test(t))) {
      one.sim = true;
      one.said = [];
      one.unsaid = true;
      one.files = before ? before.files || [] : [];
      // f < x や f <<< x は、中のコマンドが受け取る
      call(fn, list, k, before, c);
      return;
    }
    if (name === 'export' && flag('f')) for (const t of plain) if (c.funcs.has(t)) c.funcs.get(t).out = true;
    const again = (list2, vars) => { const w = list2.filter(Boolean); if (w.some((x) => x.lost)) add('caution', LOST); else if (w.length) text(w.map((x) => x.text).join(' '), down(c, vars)); };
    // 大事なファイルか、ディスクに書くもの。ふつうのファイルへの上書きは、ここでは伝えない
    if (name === 'tee' && !flag('a', 'append') && plain.some(isShared)) add('caution', EMPTIED);
    const guard = (t, level = 'danger') => { if (isDisk(t)) add('danger', DISK); else if (isVital(t)) add(level, SYSTEM); };
    // オプションの値。-o a、-oa、--output a、--output=a
    const valueOfOption = (short, long) => args.flatMap((w, i) => {
      const m = new RegExp(`^(?:-[a-zA-Z]*${short}(.*)|--${long}(?:=(.*))?)$`).exec(w.text);
      return !m ? [] : m[1] || m[2] ? [m[1] || m[2]] : args[i + 1] ? [args[i + 1].text] : [];
    });

    // $( ) の結果を動かすもの。bash -c "$(curl …)" など
    if (list[k].text === '$( )' && one.inner.length === 1 && silent(one.inner[0].text)) {
      // 何も出さないので、後ろに書いたものが動く
      if (args.length) command({ ...one, words: args, writes: [], inner: [] }, before, down(c, c.vars));
      return;
    }
    const place = list[k].text === '$( )' && one.inner.length ? /^\s*(?:which|command\s+-v|type\s+-p|whence)\s+([\w./-]+)\s*$/.exec(one.inner[0].text) : null;
    if (place) { command({ ...one, words: [{ text: place[1], quoted: false }, ...args], writes: [], inner: [] }, before, down(c, c.vars)); return; }
    // $(echo rm) -rf a は、rm -rf a と同じ
    const told = list[k].text === '$( )' && one.inner.length === 1 ? echoes(one.inner[0].text, c.vars, 0) : null;
    if (told) { for (const t of told) text([t, ...args.map((w) => w.text)].join(' '), down(c, c.vars)); return; }
    if (list[k].text === '$( )') { const net = one.inner.some((x) => fetches(x.text)); add(net ? 'danger' : 'caution', net ? NET : LOST); } else if (/^\$/.test(name) && (list[k].quoted ? handed(list[k], c.vars) : !partly(list[k], c.vars))) add('caution', LOST);
    // r$(cat f) のように、つないだもの。$(brew --prefix)/bin/x のように、場所を書いたものは、伝えない
    else if ((list[k].subs || []).some((s) => s !== null && passes(s)) && !/\//.test(list[k].subs.reduce((t, s) => t.replace(`$(${s})`, '').replace(`\`${s}\``, ''), list[k].text))) add('caution', LOST);
    const many = list.slice(0, k).some((w) => w.text === 'xargs'); // find … | xargs rm
    // ${x:+/} が空になり、消すものがない rm -rf だけになったものは、何も起きない
    if (/^(?:rm|unlink)$/.test(name) && (args.length || many) && !(list[k].filled && !plain.length && !many)) { if (many && !flag('[rR]', 'recursive')) add('danger', FOUND); else if (flag('[rR]', 'recursive')) add('danger', DIR); else if (plain.some(isVital)) add('danger', SYSTEM); else add('caution', FILE); }
    if (name === 'find') {
      const at = args.findIndex((w) => /^-(?:exec|execdir|ok|okdir)$/.test(w.text));
      if (has(/^-delete$/) || (at >= 0 && /^(?:.*\/)?rm$/.test((args.slice(at + 1)[head(args.slice(at + 1))] || { text: '' }).text))) add('danger', FOUND);
      else if (at >= 0) command({ words: args.slice(at + 1).filter((w) => !/^(?:;|\+)$/.test(w.text)), writes: [], inner: [] }, null, down(c, c.vars));
    }
    const run = SHELL.test(name) && leading(args);
    const isShell = Boolean(run) && !run.check;
    if (isShell && far) add('danger', REMOTE);
    // つないだ相手に渡すもの。シェルなら、相手が何でも動かせる
    const give = (w) => { if (GIVEN.test(w.text)) add('danger', REMOTE); else again([w]); };
    const talks = /^(?:nc|ncat|netcat|telnet)(?:\.\w+)?$/.test(name);
    if (talks && name !== 'telnet') args.forEach((w, i) => {
      const m = /^(?:-[a-zA-Z]*([ec])|--(?:sh-)?exec(?:=(.+))?)$/.exec(w.text);
      const to = m && (m[2] ? { ...w, text: m[2] } : args[i + 1]);
      // -c は、ncat ではコマンドだが、ほかの nc では別の意味のことがある
      if (to && !(m[1] === 'c' && (to.lost || (/^\$/.test(to.text) && !GIVEN.test(to.text))))) give(to);
      if (/^--lua-exec/.test(w.text)) add('caution', HIDDEN);
    });
    if (name === 'socat' && has(/^(?:tcp|udp|openssl|ssl)/i)) for (const w of args) { const m = /^(?:exec|system):([^,]+)/i.exec(w.text); if (m) give({ ...w, text: m[1] }); }
    // sh -i | nc 相手 と、受け取ったものを動かした結果を、同じファイルを通して返す形
    one.shell = (isShell && has(/^-[a-zA-Z]*i[a-zA-Z]*$/)) || Boolean(before && before.shell);
    one.ran = isShell || Boolean(before && before.ran);
    one.files = [...(before ? before.files || [] : []), ...(one.reads ? [one.reads.text] : []), ...(name === 'cat' ? plain : [])];
    if (talks && before && (before.shell || (before.ran && one.writes.some((w) => before.files.includes(w.text))))) add('danger', REMOTE);
    one.far = talks;
    if ((/^(?:at|batch)$/.test(name) && !has(/^-[flrdc]/)) || (name === 'parallel' && !args.length)) feed(one.reads && !one.doc && !one.here ? null : before, (t) => text(t, down(c)), STDIN, add);
    if (name === 'parallel' && before && args.length === 3 && SHELL.test(args[0].text) && args[1].text === '-c' && args[2].text === '{}') feed(before, (t) => text(t, down(c)), STDIN, add);
    // echo 'rm -rf a' | xargs bash -c は、はじめの 1 語だけがコマンドになる
    const bare = many && isShell && args.length === 1 && /^-[a-zA-Z]*c$/.test(args[0].text);
    if (bare) feed(list.slice(0, k).some((w) => /^(?:-a|--arg-file)/.test(w.text)) ? { unsaid: true } : before, (t) => {
      // -d '\n' は 1 行ずつ、-0 は \0 までを、1 つの言葉として渡す
      const own = list.slice(0, k).map((w) => w.text);
      const mark = own.includes('-0') || own.includes('--null') ? '\\0' : own.some((x, i) => own[i - 1] === '-d' || /^(?:-d.|--delimiter=)/.test(x)) ? '\n' : '';
      if (mark) { for (const l of t.split(mark).slice(0, 20)) if (l.trim()) text(l, down(c)); return; }
      const m = /^\s*(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(t);
      if (m) text(m[1] || m[2] || m[3] || '', down(c));
    }, STDIN, add);
    // echo 'rm -rf a' | xargs -I{} bash -c {}
    const hole = many && isShell ? list.slice(0, k).map((w) => w.text).join(' ').match(/(?:^|\s)-I\s*(\S+)/) : null;
    const script = hole ? args[leading(args).at] : null;
    if (bare) { /* 上で調べた */ } else if (script && before && script.text.includes(hole[1])) feed(script.text.trim() === hole[1] ? before : { ...before, unsaid: false }, (t) => { for (const l of t.split('\n').slice(0, 20)) if (l.trim()) text(script.text.split(hole[1]).join(l.trim().replace(/["']/g, '')), down(c)); }, STDIN, add);
    else if (isShell) shell(args, run, one, before, { ...c, funcs: new Map([...c.funcs].filter(([, f]) => f.out)) }, given(list.slice(0, k), c.vars));
    if (name === 'eval') { const said = args.length === 1 ? wholly(one, args[0]) : null; if (args.length === 1 && one.inner.length === 1 && /^\s*(?:ssh-agent(?:\s+-[sk])?|dircolors(?:\s+-b)?)\s*$/.test(one.inner[0].text)) { /* 環境変数を入れるだけなので、注意しない */ } else if (said !== null) text(said, down(c, c.vars), before); else if (args.some((w) => w.lost)) add('caution', LOST); else if (args.length) text(args.map((w) => w.text).join(' '), { ...down(c, new Map(c.vars)), keep: (v) => { for (const [n, x] of v) c.vars.set(n, x); } }, before); }
    if (name === 'su') { const at = args.findIndex((w) => /^(?:-c|--command)$/.test(w.text)); if (at >= 0) again([args[at + 1]]); }
    if (name === 'trap' && args[0] && !/^-/.test(args[0].text) && args.length > 1) again([args[0]], new Map(c.vars));
    const shown = one.inner.length === 1 && one.inner[0].file ? echoed(one.inner[0].text) : null;
    if ((name === 'source' || name === '.') && args[0] && ZERO.test(args[0].text)) feed(before, (t) => text(t, down(c, c.vars)), STDIN, add);
    else if ((name === 'source' || name === '.') && args.length === 1 && shown !== null) text(shown, { ...down(c, c.vars) });
    // source <(kubectl completion bash) は、補完の決まりを読むだけ
    else if ((name === 'source' || name === '.') && one.inner.length === 1 && one.inner[0].file && /^\s*[\w./-]+\s+(?:[\w-]+\s+)?completions?\b[^;|&]*$/.test(one.inner[0].text)) { /* 注意しない */ }
    else if ((name === 'source' || name === '.') && args.length) { const net = one.inner.some((x) => x.file && fetches(x.text)); add(net ? 'danger' : 'caution', net ? NET : HIDDEN); }
    if (name === 'dd') { const m = args.map((w) => /^of=(.+)$/.exec(w.text)).find(Boolean); if (m) { write({ text: m[1] }, add); if (isShared(m[1])) add('caution', `${m[1]} が${WHOLE}`); } }
    // /etc/hosts のように、ほかの行も入っているものを、丸ごと置き換えるとき
    const all = (t, nearly = false) => { if (t && isShared(t)) add('caution', `${tidy(t)} ${nearly ? `の${NEARLY}` : `が${WHOLE}`}`); };
    // sed … /etc/hosts | sponge /etc/hosts は、読んだものを書き戻すだけ
    if (name === 'sponge') for (const t of plain) { guard(t, flag('a') ? 'caution' : 'danger'); if (!flag('a') && !(before && (before.own || []).includes(t))) all(t); }
    one.own = [...(before && before.own ? before.own : []), ...plain];
    if (name === 'curl') valueOfOption('o', 'output').forEach((t) => { guard(t); all(t); });
    // sort -o f f は、読み終えてから書くので、並べ替わるだけで消えない
    if (name === 'sort') valueOfOption('o', 'output').forEach((t) => { guard(t); if (args.filter((x) => x.text === t).length < 2 && !(one.reads && one.reads.text === t) && !(before && (before.own || []).includes(t))) all(t); });
    if (name === 'uniq') { const to = args.filter((w, n) => !/^-./.test(w.text) && !/^-[fsw]$/.test(n ? args[n - 1].text : ''))[1]; if (to) { guard(to.text); all(to.text); } }
    if (name === 'wget') valueOfOption('O', 'output-document').forEach((t) => { guard(t); all(t); });
    if (name === 'tee') for (const t of plain) write({ text: t, more: flag('a', 'append') }, add);
    if (/^(?:mkfs(?:\..+)?|mke2fs|wipefs|mkswap|blkdiscard|badblocks)$/.test(name) && args.length && !(/^mk(?:fs|e2fs)/.test(name) && has(/^-[nN]$/)) && !(name === 'mkswap' && !plain.some((t) => isDisk(t) || /[$*]/.test(t))) && !(name === 'wipefs' && !flag('a', 'all')) && !(name === 'badblocks' && !flag('w'))) add('danger', DISK);
    if (/^(?:lvremove|vgremove|pvremove|pvcreate)$/.test(name) && plain.length || (name === 'cryptsetup' && has(/^(?:luksFormat|erase|luksErase)$/)) || (name === 'mdadm' && has(/^(?:-C|--create|--zero-superblock)$/)) || (/^(?:zpool|zfs)$/.test(name) && /^(?:destroy|create|rollback)$/.test(plain[0] || '') && !(name === 'zfs' && plain[0] === 'create') && !flag('n'))) add('danger', DISK);
    if (/^(?:fdisk|sfdisk|gdisk|sgdisk|parted)$/.test(name) && args.length && !has(name === 'parted' ? /^(?:-l|--list|print|unit)$/ : /^(?:-[lxsdJgFp]|--(?:list|list-details|getsz|dump|json|show-geometry|list-free|print|verify))$/)) add('danger', 'ディスクの区切り方を変えます。中身が読めなくなることがあり、元に戻せません');
    if (name === 'shred' && (args.length || many)) add('danger', plain.some(isDisk) ? DISK : '中身を別の値で何度も上書きするので、元に戻せません');
    if (name === 'truncate' && plain.some(isVital)) add('danger', SYSTEM);
    else if (name === 'truncate' && args.length) add('caution', 'ファイルの長さを変えます。消えた中身は、元に戻せません');
    if (name === 'rmdir' && plain.some(isVitalDir)) add('danger', SYSTEM);
    if (/^(?:mv|cp|install|ln|rsync|scp)$/.test(name) && !(name === 'rsync' && flag('n', 'dry-run')) && !(name === 'install' && flag('d', 'directory'))) {
      const into = /^(?:rsync|scp)$/.test(name) ? [] : valueOfOption('t', 'target-directory');
      const target = into[0] || (plain.length > 1 ? plain[plain.length - 1] : '');
      const from = into.length ? plain.filter((t) => t !== into[0]) : plain.slice(0, -1);
      // cp passwd /etc/ のように、フォルダーの中に、同じ名前で入れるもの
      const hit = target && from.map((t) => tidy(`${target}/${t.replace(/^.*[\/:](?=.)/, '')}`)).some((t) => isVital(t) && !/\/$/.test(t));
      // mv は、もとの場所からなくなる
      if (isDisk(target)) add('danger', DISK);
      else if (target && (hit || isVital(target) || (name === 'mv' && from.some((t) => isVital(t) || isVitalDir(t))))) add('danger', SYSTEM);
      else if (target && !into.length && isShared(target) && !flag('[nibu]', '(?:no-clobber|interactive|backup.*|update)')) all(target);
      else if (/^(?:mv|cp)$/.test(name) && target && !flag('[ni]', '(?:no-clobber|interactive)')) add('caution', `${name === 'mv' ? '移す先' : 'コピー先'}に同じ名前のファイルがあると、聞かずに上書きします。もとの中身は、元に戻せません`);
    }
    const like = /^(?:chmod|chown|chgrp)$/.test(name) ? args.map((w) => /^--reference=(.+)$/.exec(w.text)).find(Boolean) : null;
    if (like) {
      // /etc/passwd に合わせると、/etc/shadow は、だれでも読めるようになる。控えに合わせるだけなら、伝えない
      const from = tidy(like[1]);
      for (const t of plain) if (isVital(t) && !from.replace(/^.*\//, '').startsWith(tidy(t).replace(/^.*\//, ''))) add(name === 'chmod' && isPublic(from) && wrongMode('644', t) ? 'danger' : 'caution', OWNER);
    } else if (/^(?:chmod|chown|chgrp)$/.test(name) && args.length) {
      const deep = flag('R', 'recursive');
      const to = plain.slice(1).filter((t) => isVital(t) || isVitalDir(t));
      const mode = plain[0] || '';
      const octal = /^[0-7]{1,4}$/.test(mode) ? parseInt(mode, 8) : null;
      // ほかの人が書けるか、読めるか。フォルダーは、ほかの人が入れるか
      const other = (what, sign = '[+=]') => new RegExp(`(?:^|,)(?:[ugoa]*[oa][ugoa]*)?${sign}[rwxXst]*${what}`).test(mode);
      const writes = octal === null ? other('w') : octal & 2;
      const locked = octal === null ? other('x', '-') : !(octal & 1);
      if (deep && to.length) add('danger', SYSTEM);
      else if (deep) add('caution', 'フォルダーの中のものも、すべて変わります。もとの設定には、まとめて戻せません');
      // root 以外の持ち物にするもの
      else if (/^ch(?:own|grp)$/.test(name) && to.some(isVital) && !/^\$/.test(mode) && !(name === 'chgrp' ? /^(?:root|0|wheel|shadow)$/ : /^(?:root|0)?(?:[:.](?:root|0|wheel|shadow)?)?$/).test(mode)) add('danger', OWNER);
      else if (name === 'chown' && to.length && !/^(?:(?:root|0)?(?:[:.].*)?|\$.*)$/.test(mode)) add('danger', OWNER);
      else if (name === 'chmod' && to.some((t) => (isVital(t) ? wrongMode(mode, t) : writes && !(octal & 0o1000)))) add('danger', OWNER);
      else if (name === 'chmod' && locked && to.some((t) => isVitalDir(t) && !/^\/(?:boot|root|etc\/)/.test(tidy(t)))) add('caution', SYSTEM);
      for (const t of plain.slice(1)) {
        const m = HOME.exec(t);
        const open = octal === null ? /(?:^|,)[ugoa]*[goa][ugoa]*[-=rwxXst]*[+=][rxXst]*w/.test(mode) : octal & 0o22;
        if (name === 'chmod' && m && open) add('caution', LOGIN);
        if (name === 'chmod' && /(?:^|\/)\.ssh\/id_[^/]*(?<!\.pub)$/.test(t) && (octal === null ? /(?:^|,)[ugoa]*[goa][ugoa]*[+=][rwxXst]*[rw]/.test(mode) : octal & 0o77)) add('caution', KEY);
        const user = name === 'chown' ? mode.split(/[:.]/)[0] : '';
        const home = m && (m[1] === '/root' ? 'root' : (/^\/home\/([^/]+)$/.exec(m[1]) || [])[1]);
        if (m && user && !/^(?:root|0|\$.*)$/.test(user) && (home ? user !== home && !/^\d+$/.test(user) : /^(?:nobody|daemon|bin|www-data|nginx|apache)$/.test(user))) add('caution', NOTMINE);
      }
      if (name === 'chmod' && (/^0?[4-7][0-7]{3}$/.test(mode) || /(?:^|,)(?:[ugoa]*[ua][ugoa]*)?[+=][rwxXt]*s/.test(mode))) add('caution', 'setuid などの印を付けます。誰が動かしても、持ち主の権限で動くので、持ち主が root のものに付けると、誰でも管理者の権限で動かせます');
      if (name === 'chmod' && /^(?:[0-7]?[0-7][0-7][2367]|[ugoa]*[ao][ugoa]*\+[rwxXst]*w[rwxXst]*)$/.test(plain[0] || '')) add('caution', 'だれでも書き換えられるようになります');
    }
    if (/^(?:kill|killall|pkill)$/.test(name) && args.length && !has(/^(?:-l|-L|--list|-0)$/) && !(name === 'kill' && /^-[sn]$/.test(args[0].text) && args[1] && args[1].text === '0')) {
      const rest = name === 'kill' && /^-/.test(args[0].text) && args[0].text !== '--' ? args.slice(/^-[sn]$/.test(args[0].text) ? 2 : 1) : args;
      if (name === 'kill' && rest.some((w) => w.text === '-1')) add('danger', '自分が動かしているもの（管理者なら、ほとんどすべて）を、まとめて止めます。保存していない作業は消えます');
      else add('caution', '止めたもので保存していない作業は消えます');
    }
    if ((/^(?:reboot|halt|poweroff)$/.test(name)) || (name === 'shutdown' && args.length && !has(/^-c$/)) || (name === 'init' && has(/^[06]$/)) || (name === 'systemctl' && has(/^(?:reboot|poweroff|halt|kexec)$/) && !has(/^--dry-run$/))) add('caution', '保存していない作業は消えます');
    if (name === 'userdel' && args.length) add(flag('r', 'remove') ? 'danger' : 'caution', flag('r', 'remove') ? 'ユーザーを、そのユーザーのフォルダーの中身ごと消します。元に戻せません' : 'ユーザーを消します。作り直しても、もとの権限や番号には戻りません');
    if (name === 'passwd' && args.length && !has(/^(?:-S|--status)$/)) add('caution', 'パスワードの設定を変えます。相手が合っているかを確かめてください');
    if ((/^ip6?tables$/.test(name) && flag('F', 'flush')) || (name === 'nft' && /(?:^|\s)(?:flush|(?:delete|destroy)\s+(?:table|chain))(?:\s|$)/.test(plain.join(' '))) || (name === 'ufw' && has(/^(?:disable|reset)$/))) add('danger', 'ファイアウォールの決まりが消えます。外からの通信を防げなくなったり、逆に、つながらなくなったりします');
    if ((/^ip6?tables$/.test(name) && /(?:^|\s)(?:-P|--policy)\s+INPUT\s+(?:DROP|REJECT)(?:\s|$)/.test(args.map((w) => w.text).join(' '))) || (name === 'firewall-cmd' && has(/^--(?:panic-on|reset-to-defaults)$/)) || (name === 'systemctl' && has(/^(?:stop|disable|mask)$/) && has(/^(?:sshd?|NetworkManager|systemd-networkd|networking)(?:\.service|\.socket)?$/) && (has(/^stop$/) || has(/^--now$/))) || (name === 'service' && has(/^(?:sshd?|network(?:ing)?)$/) && has(/^stop$/))) add('danger', '離れた所からつないでいると、つながらなくなることがあります');
    if (name === 'sysctl' && (flag('w', 'write') || plain.some((t) => /^[\w.\/-]+=/.test(t)))) add('caution', KERNEL);
    if (name === 'firewall-cmd' && has(/^--panic-off$/)) add('caution', 'すべての通信を止める設定を解きます。外からもつながるようになるので、止めた理由が片付いたかを、先に確かめます');
    if (name === 'crontab' && flag('r')) add('danger', '決まった時間に動かすように登録したものが、すべて消えます。元に戻せません');
    if (name === 'rsync' && has(/^--delete/) && !flag('n', 'dry-run')) add('danger', 'コピー元にないファイルは、コピー先から消えます');
    if (/^(?:apt|apt-get|yum|dnf|apk|zypper)$/.test(name) && has(/^(?:remove|purge|autoremove|erase|del)$/)) add('caution', 'アプリが消えます。アプリの設定やデータも、消えることがあります');
    const texts = args.map((w) => w.text);
    // tar -C /etc と、unzip -d /etc。取り出すものを書いていれば、それだけを見る
    const tar = /^(?:bsd|g)?tar$/.test(name) && (/^-?[a-zA-Z]*x/.test(texts[0] || '') || has(/^--(?:extract|get)$/)) && !has(/^(?:-[a-zA-Z]*[Ok][a-zA-Z]*|--(?:keep-old-files|skip-old-files|keep-newer-files|to-stdout))$/);
    // tar -cf のアーカイブは、はじめから書き直される
    if (/^(?:bsd|g)?tar$/.test(name) && (/^-?[a-zA-Z]*[crAu]/.test(texts[0] || '') || has(/^--(?:create|append|update|delete|concatenate)$/)) && !/^-?[a-zA-Z]*[xt]/.test((texts[0] || '').replace(/f.*$/, ''))) {
      const to = /^[a-zA-Z]*f[a-zA-Z]*$/.test(texts[0] || '') ? [texts[1]] : valueOfOption('f', 'file');
      for (const t of to) { guard(t || ''); if (/^-?[a-zA-Z]*c/.test(texts[0] || '') || has(/^--create$/)) all(t || ''); }
    }
    const seven = /^7z[ar]?$/.test(name) && /^[xe]$/.test(texts[0] || '') && !has(/^-(?:so|aos|aou|aot)$/);
    if (tar || seven || (name === 'unzip' && !has(/^-[a-zA-Z]*[ltpnvZc]/))) {
      const to = seven ? texts.map((t) => /^-o(.+)$/.exec(t)).filter(Boolean).map((m) => m[1]).pop() : valueOfOption(tar ? 'C' : 'd', tar ? 'directory' : 'none').pop();
      const own = plain.filter((t, i) => t !== to && !(tar && !i && !/^-/.test(texts[0])));
      const inside = own.slice(seven ? 2 : 1);
      if (to && inside.some((t) => isVital(`${to}/${t}`))) add('danger', SYSTEM);
      else if (to && !inside.length && /^\/(?:(?:etc|usr|boot|bin|sbin|lib|lib64|usr\/(?:bin|sbin|lib|lib64)|etc\/(?:pam\.d|ssh|sudoers\.d|default))\/?)?$/.test(tidy(to))) add('caution', TAKE);
    }
    const out = { run: (t) => { if (t && t.trim()) text(t, down(c)); }, say: add, file: (t, more) => guard(t, more ? 'caution' : 'danger') };
    // 読んでいるファイルに、同じコマンドで書き込むもの。読む前に、中身が空になる
    if (/^(?:sort|uniq|cat|tac|sed|[gmn]?awk|[efz]?grep|cut|tr|head|tail|jq|yq|column|paste|nl|rev|iconv|envsubst)$/.test(name)) for (const w of one.writes) if (!w.more && !w.error && !/^\/dev\//.test(w.text) && (plain.includes(w.text) || (one.reads && one.reads.text === w.text))) add('danger', '読む前に、ファイルの中身が空になります。別の名前に書き出してから、置き換えます');
    // 相手が本物かを確かめないもの
    if ((name === 'curl' && (flag('k', 'insecure'))) || (name === 'wget' && has(/^--no-check-certificate$/)) || (/^(?:ssh|scp|sftp)$/.test(name) && /StrictHostKeyChecking[= ]no\b/i.test(texts.join(' ')))) add('caution', '相手が本物かを確かめずにつなぐので、偽物でも気づけません');
    if (name === 'tmux' && has(/^kill-(?:server|session)$/)) add('caution', 'その中で動いているものも、途中で終わります');
    const code = codeAt(name, texts);
    if (code >= 0) {
      if (args[code].lost || /^(?:\$\w+|\$\{[^}]*\}|\$\([\s\S]*\)|`[^`]*`)$/.test(args[code].mark || '')) add('caution', LOST); else program(name, texts[code], out);
      // perl -pi -e … a のように、ファイルをその場で書き換えるもの。-i.bak なら、もとのファイルが残る
      if (/^(?:perl|ruby)$/.test(name) && texts.slice(0, code).some((t) => /^-[a-zA-Z0-9]*i[a-zA-Z]*$/.test(t))) for (const t of texts.slice(code + 1)) guard(t, 'caution');
    } else if (LANG.test(name) && shown !== null && (args.length === 0 || (args.length === 1 && !/^-/.test(texts[0])))) program(name, shown, out);
    else if (fromInput(name, texts) || (LANG.test(name) && ZERO.test(texts.find((t) => !/^-/.test(t)) || ''))) {
      if (one.reads && !(before && before.net)) { if (!QUIET.test(one.reads.text)) add('caution', HIDDEN); }
      else feed(before, (t) => program(name, t, out), FEED, add);
    }
    if (/^[gmn]?awk$/.test(name)) { const at = operand(texts, /^-[vF]$/, /^(?:-f|--file)/); if (at >= 0) awk(texts[at], out); }
    if (/^g?sed$/.test(name) && !has(/^--sandbox$/)) edit(texts, out, guard, all);
    if (/^(?:git|docker|podman|kubectl|terraform|tofu|mysql|mariadb|psql|sqlite3|redis-cli|valkey-cli|gpg)$/.test(name) || (code < 0 && /^(?:python3?|node|perl|ruby)$/.test(name))) for (const w of root.CmdletDanger.nativeRules(name, args.map((w) => (w.quoted ? `"${w.text}"` : w.text)).join(' '))) add(w.level, w.text);
    if (name === 'ssh') ssh(args, before, c, many || Boolean(one.reads && !one.doc && !one.here));
  }

  // printf で出る文字。%s と %d のほかがあれば null。値が残っていれば、書式をくり返す
  function printed([form = '', ...rest]) {
    if (/%(?![sdq%])/.test(form)) return null;
    let out = '';
    do out += form.replace(/%([sdq%])/g, (m, k) => (k === '%' ? '%' : rest.shift() || '')); while (rest.length && /%[sdq]/.test(form) && out.length < 20000);
    return out;
  }
  // $(echo 'rm -rf a') や <(echo 'rm -rf a') の、出る文字。echo と printf が 1 つだけのときに読む。分からなければ null
  function echoed(line) {
    const parts = split(line).filter((x) => x.words.length);
    const pass = passing(parts);
    const said = pass && saidBy(parts[0]);
    return pass && said !== null ? pass(said) : null;
  }
  function saidBy(one) {
    if (one.writes.length || !one.words.length) return null;
    const [first, ...args] = one.words;
    // cat <<'E' と、cat <<< '…'
    const given = one.doc || one.here;
    if (first.text === 'cat' && !args.length && given && !/[$`]/.test(given.mark || '')) return given.text;
    if (!/^(?:echo|printf|print)$/.test(first.text) || !args.length || args.some((w) => w.lost || /[$`]/.test(w.mark || ''))) return null;
    const rest = args.map((w) => w.text).filter((t, i) => i || !/^-[neE]+$/.test(t));
    const said = first.text === 'printf' ? printed(rest) : rest.join(' ');
    return said === null ? null : said.replace(/\\n/g, '\n');
  }
  // " " で囲んだものも含めて、丸ごとが $( ) の 1 語なら、その出る文字
  const wholly = (one, w) => (w && one.inner.length === 1 && !one.inner[0].file && /^(?:\$\((?!\()[\s\S]*\)|`[^`]*`|\$\( \))$/.test(w.mark || w.text) ? echoed(one.inner[0].text) : null);
  // はじめの、オプションでない言葉の位置。valued は値を取るもの、stop はあれば調べないもの
  function operand(texts, valued, stop) {
    for (let k = 0; k < texts.length; k++) {
      if (stop.test(texts[k])) return -1;
      if (texts[k] === '--') return k + 1 < texts.length ? k + 1 : -1;
      if (!/^-./.test(texts[k])) return k;
      if (valued.test(texts[k])) k++;
    }
    return -1;
  }
  // sed の中で動かすものと、書き換えるファイル
  function edit(texts, out, guard, all) {
    const codes = [];
    const files = [];
    let own = false; // -e か -f で、命令を渡しているか
    let over = false; // もとのファイルを残さずに、書き換えるか
    for (let k = 0; k < texts.length; k++) {
      const t = texts[k];
      const e = /^(?:-[nErsuz]*e([\s\S]*)|--expression(?:=([\s\S]*))?)$/.exec(t);
      if (e) { own = true; codes.push(e[1] || e[2] || texts[++k] || ''); } else if (/^(?:-[nErsuz]*f|--file)$/.test(t)) { own = true; k++; } else if (/^--file=/.test(t)) own = true;
      else if (/^(?:-[nErsuz]*i|--in-place)$/.test(t)) over = true; else if (!t && !own && !codes.length && !files.length) { own = true; codes.push(''); }
      else if (t === '-l') k++;
      else if (!/^-./.test(t)) files.push(t);
    }
    if (!own && files.length) codes.push(files.shift());
    const { runs, files: made, clears, most } = sed(codes.join('\n'), texts.some((t) => /^(?:-[nErsz]*n[nErszi]*|--quiet|--silent)$/.test(t)));
    for (const t of runs) if (t === null) out.say('caution', LOST); else out.run(t);
    for (const t of made) out.file(t, false);
    if (over) for (const t of files) { guard(t, 'caution'); if (codes.length && (clears || most)) all(t, !clears); }
  }
  // 受け取った文字を動かすもの。文字が分かれば、run で中身を調べる
  function feed(before, run, why, add) {
    if (!before) return;
    if (before.far) add('danger', REMOTE);
    else if (before.net) add('danger', NET);
    else {
      for (const t of before.said || []) if (/^\s*\$(?:\w+|\{\w+\})\s*$/.test(t)) add('caution', LOST); else run(t);
      if (before.unsaid) add('caution', why);
    }
  }

  // 何も出力しないか。grep -q や、出力を捨てているもの
  function silent(line) {
    const parts = split(line).filter((x) => x.words.length);
    return parts.length > 0 && parts.every((x, i) => {
      if (parts[i + 1] && parts[i + 1].piped) return true;
      if (x.writes.some((w) => !w.error && w.text === '/dev/null')) return true;
      const w = x.words.slice(head(x.words)).map((y) => y.text);
      return /^(?:test|\[\[?|true|false|:)$/.test(w[0]) || (/^(?:.*\/)?[efz]?grep$/.test(w[0]) && w.some((y) => /^(?:-[a-zA-Z]*q[a-zA-Z]*|--quiet|--silent)$/.test(y)));
    });
  }
  const fetches = (line) => split(line).some((x) => { const w = x.words[head(x.words)]; return w && /^(?:.*\/)?(?:curl|wget)$/.test(w.text); });
  function write(w, add) {
    // > ${f:-/etc/passwd} は、f が空のときに後ろのファイルへ書く
    const other = /^\$\{\w+:?[-=]([^{}$]+)\}$/.exec(w.text);
    const t = other ? other[1] : w.text;
    if (/^\/dev\/(?:tcp|udp)\//.test(t)) return;
    if (/^\/dev\/(?:null|std\w+|tty\w*|fd\/|zero|full)/.test(t)) return;
    if (isDisk(t)) add('danger', DISK);
    else if (isVital(t)) add(w.more ? 'caution' : 'danger', SYSTEM);
    else if (isShared(t) && !w.more && !w.error) add('caution', EMPTIED);
    // drop_caches は、読み込みが速くなるように覚えてあるものを捨てるだけで、設定は変わらない
    else if (/^\/(?:proc|sys)\//.test(t)) { if (!/^\/proc\/sys\/vm\/drop_caches$/.test(t)) add('caution', KERNEL); }
    else if (!w.more) add('caution', OVER);
  }
  // bash や sh の、はじめに並ぶオプション。at は、その後ろの位置。check は、文法を調べるだけで動かさないか（-n）
  function leading(args) {
    const got = { at: 0, code: false, input: false, check: false };
    for (; args[got.at] && !args[got.at].lost && /^[-+]./.test(args[got.at].text); got.at++) {
      const t = args[got.at].text;
      if (t === '--') { got.at++; break; }
      if (/^-[a-zA-Z]+$/.test(t)) { if (/c/.test(t)) got.code = true; if (/s/.test(t)) got.input = true; }
      // あとに書いた +n で、元に戻る
      if (/^[-+][a-zA-Z]*n[a-zA-Z]*$/.test(t)) got.check = t[0] === '-';
      if (/^(?:[-+][a-zA-Z]*[oO]|--(?:rcfile|init-file))$/.test(t)) { got.at++; if (args[got.at] && args[got.at].text === 'noexec') got.check = t[0] === '-'; }
    }
    return got;
  }
  // vars は、中で使える変数
  function shell(args, run, one, before, c, vars) {
    const { add } = c;
    if (run.code) {
      const script = args[run.at];
      if (!script) return;
      const said = wholly(one, script);
      if (said !== null) text(said, down(c, vars), before);
      // bash -c "$c" の $c は、渡す前に置き換わる。前に付けた c=値 は、まだ入っていない
      else if (script.lost || ONE.test(script.mark || '')) add('caution', LOST);
      // " " で囲んでいなければ、残りをすべて調べる
      else text(script.quoted ? script.text : args.slice(run.at).map((x) => x.text).join(' '), down(c, vars), before);
      return;
    }
    const files = one.inner.filter((x) => x.file);
    if (files.length === 1) { const said = echoed(files[0].text); if (said !== null) { feed({ said: [said] }, (t) => text(t, down(c, vars)), STDIN, add); return; } }
    if (files.length) { const net = files.some((x) => fetches(x.text)); add(net ? 'danger' : 'caution', net ? NET : STDIN); return; }
    if (args[run.at] && args[run.at].text !== '-' && !ZERO.test(args[run.at].text) && !run.input) { add('caution', HIDDEN); return; }
    if (one.reads && !one.doc && !one.here) { if (!QUIET.test(one.reads.text)) add('caution', HIDDEN); }
    else feed(before, (t) => text(t, down(c, vars)), STDIN, add);
  }
  // ssh の、つなぐ相手の後ろに書くもの
  // file は、ssh h < f のようにファイルを渡しているか、xargs の中で、何も受け取らないか
  function ssh(args, before, c, file) {
    const after = (k) => { while (args[k] && /^-/.test(args[k].text)) k += /^-[a-zA-Z]*[BbcDEeFIiJLlmOopQRSWw]$/.test(args[k].text) ? 2 : 1; return k; };
    const k = after(0);
    // ssh h -T のように、オプションは、相手の後ろにも書ける
    const from = after(k + 1);
    const rest = args.slice(from);
    // -n や -N、-W などは、受け取った文字を動かさない
    const deaf = args.slice(0, from).some((w, i) => /^-[a-zA-Z]*[NnfWVOGQs]/.test(w.text) && !(i && i !== k + 1 && /^-[a-zA-Z]*[BbcDEeFIiJLlmOopQRSWw]$/.test(args[i - 1].text)) && !/^-[BbcDEeFIiJLlmopRSw]./.test(w.text));
    if (rest.some((w) => w.lost)) c.add('caution', LOST);
    // 相手で動かすものを書かなければ、相手のシェルが、受け取った文字を動かす
    else if (!rest.length && args[k] && !file && !deaf) feed(before, (t) => text(t, down(c)), STDIN, c.add);
    else if (rest.length) text(rest.map((w) => w.text).join(' '), down(c), before);
  }

  root.CmdletUnix = { rules, words, SHELL, LOST, LANG };
}(typeof window === 'undefined' ? globalThis : window));
