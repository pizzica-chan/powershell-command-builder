/*
 * Linux のシェル（bash など）で動くものの注意。
 *
 * rules(line)  「rm -rf a && ls」のような 1 行を読んで、注意の { level, text } の一覧を返す
 * words(list)  もう 1 語ずつに分けてあるもの（{ text, quoted, lost }）を読む。lost は、中身がここからは分からないもの
 */
(function (root) {
  'use strict';

  const SHELL = /^(?:bash|sh|zsh|dash|ksh)(?:\.exe)?$/;
  const { HIDDEN } = root.CmdletShellCall;
  const NET = 'インターネットから受け取ったものを、中身を見ずにそのまま動かします。先にファイルに保存して、中身を読んでから動かすと安全です';
  const STDIN = '受け取った文字を、そのままコマンドとして動かします。先に中身を読んで、確かめてから動かします';
  const LOST = '動かす中身は、ここからは分かりません。何が動くかを、先に確かめてから動かします';
  const DIR = 'フォルダーを、中のものごと消します。ごみ箱には入らず、元に戻せません';
  const FILE = '消したファイルはごみ箱に入らず、元に戻せません';
  const FOUND = '見つかったものを、まとめて消します。ごみ箱には入らず、元に戻せません';
  const DISK = 'ディスクの中身がすべて消えることがあり、元に戻せません';
  const OVER = '同じ名前のファイルがもうあると、もとの中身は消えて、元に戻せません';
  const SYSTEM = 'Linux が動くのに要るものを、変えるか消します。ログインできなくなったり、動かなくなったりすることがあります';
  const KERNEL = '動いている Linux の設定を、その場で変えます。値を間違えると、動きが遅くなったり、止まったりすることがあります';
  const REMOTE = 'ネットの先の相手が、このマシンでコマンドを動かせるようになります。相手と、することが分かっていないときは、動かしてはいけません';
  const GIVEN = /(?:^|[\\/\s])(?:(?:ba|z|da|k|a|c|tc|fi)?sh|cmd|powershell|pwsh)(?:\.exe)?(?=\s|$)|^\$\{?SHELL\b/i;
  const DEEP = 5; // 中で動かすものを、たどる深さ

  const isDisk = (t) => /^\/dev\/(?:sd|hd|vd|xvd|nvme|mmcblk|disk|mapper\/|md|dm-|loop)/.test(t);
  // 書き換えたり消したりすると、ログインできなくなったり、起動しなくなったりするファイル。/etc の中でも、ふつうの設定は含めない
  const isVital = (t) => /^\/(?:etc\/(?:(?:passwd|shadow|group|gshadow|fstab|crypttab|sudoers|ld\.so\.(?:preload|conf)|nsswitch\.conf|inittab|ssh\/sshd_config|default\/grub)\*?|(?:sudoers|pam|ssh\/sshd_config)\.d\/.+)|boot\/.+|(?:usr\/)?(?:lib\w*\/(?:.*\/)?(?:libc|ld-linux)[-.\w]*|s?bin\/(?:bash|sh|sudo|su|login|init|systemd|mount|ls|cp|mv|rm))|proc\/sysrq-trigger)$/.test(t);
  // 丸ごと移したり、中の権限を変えたりすると、動かなくなるフォルダー
  const isVitalDir = (t) => /^\/(?:\*|(?:bin|boot|dev|etc|lib\w*|proc|root|run|sbin|sys|usr|var|usr\/(?:s?bin|lib\w*)|etc\/(?:ssh|(?:sudoers|pam)\.d))(?:\/\*?)?)?$/.test(t);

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

  // 1 行を、; や && や | で分ける。[{ words, writes, inner, piped }]
  // writes は > で書くファイル、inner は $( ) などの中身
  function split(line) {
    const list = [];
    let one;
    let word = null;
    const start = (piped) => { one = { words: [], writes: [], inner: [], piped }; list.push(one); };
    const put = (s) => { word = word || { text: '', quoted: false }; word.text += s; };
    let error = false; // 2> のように、エラーだけを書くか
    let to = null; // > の後ろの、ファイルの名前を待っているとき
    const end = () => {
      if (!word) return;
      if (to) { if (to !== '<') one.writes.push({ text: word.text, more: to === '>>', error }); else one.reads = word.text; to = null; } else one.words.push(word);
      word = null;
    };
    start(false);
    for (let k = 0; k < line.length; k++) {
      const ch = line[k];
      const sub = /^(?:\$\((?!\()|[<>]\()/.exec(line.slice(k, k + 3));
      if (ch === '\\') { put(line[++k] || ''); continue; }
      if (sub) { const e = close(line, k + 2); one.inner.push({ text: line.slice(k + 2, e), file: ch === '<' }); put('$( )'); k = e; continue; }
      if (ch === '`') { let e = line.indexOf('`', k + 1); if (e < 0) e = line.length; one.inner.push({ text: line.slice(k + 1, e) }); put('$( )'); k = e; continue; }
      if (ch === "'") {
        let e = line.indexOf("'", k + 1);
        if (e < 0) e = line.length;
        const whole = !word;
        put(line.slice(k + 1, e));
        word.quoted = whole;
        k = e;
        continue;
      }
      if (ch === '"') {
        const whole = !word;
        put('');
        for (k++; k < line.length && line[k] !== '"'; k++) {
          if (line[k] === '\\' && /["\\$`]/.test(line[k + 1] || '')) put(line[++k]);
          else if (line[k] === '$' && line[k + 1] === '(' && line[k + 2] !== '(') { const e = close(line, k + 2); one.inner.push({ text: line.slice(k + 2, e) }); put(line.slice(k, e + 1)); k = e; }
          else if (line[k] === '`') { let e = line.indexOf('`', k + 1); if (e < 0) e = line.length; one.inner.push({ text: line.slice(k + 1, e) }); put(line.slice(k, e + 1)); k = e; }
          else put(line[k]);
        }
        word.quoted = whole;
        continue;
      }
      if (ch === '#' && !word) { const e = line.indexOf('\n', k); k = e < 0 ? line.length : e - 1; continue; }
      const io = /^(?:&>>?|>>|>\||>&|>|<)(?!\()/.exec(line.slice(k, k + 4));
      if (io) {
        // 2> や 2>&1 の番号。番号どうしをつなぐものは、ファイルに書かない
        const fd = word && /^\d$/.test(word.text) ? word.text : '';
        if (fd) word = null;
        end();
        error = Boolean(fd) && fd !== '1';
        const same = /^>&(?:\d|-)/.exec(line.slice(k));
        if (same) { k += same[0].length - 1; continue; }
        if (/^<<+/.test(line.slice(k))) { k += /^<<+-?/.exec(line.slice(k))[0].length - 1; continue; }
        to = io[0] === '<' ? '<' : /..>$|^>>$/.test(io[0]) ? '>>' : '>';
        k += io[0].length - 1;
        continue;
      }
      // $IFS は、囲まずに書くと、空白と同じ区切りになる
      const ifs = /^\$(?:IFS(?!\w)(?:\$\d)?|\{IFS\b[^}]*\})/.exec(line.slice(k, k + 40));
      if (ifs) { end(); k += ifs[0].length - 1; continue; }
      if (/\s/.test(ch) && ch !== '\n') { end(); continue; }
      const cut = /^(?:&&|\|\||;;?|\n|\|&?|&)/.exec(line.slice(k, k + 2));
      if (cut) { end(); start(/^\|&?$/.test(cut[0])); k += cut[0].length - 1; continue; }
      put(ch);
    }
    end();
    return list;
  }

  // 前に付くもの（sudo や、名前=値、then など）を除いた、動くものの位置
  const VALUED = { sudo: /^-[ughpCTU]$/, nice: /^-n$/, env: /^-[uC]$/, timeout: /^-[ks]$/, ionice: /^-[cnp]$/, xargs: /^-[IinPLsdE]$/, doas: /^-[uC]$/ };
  function head(words) {
    let k = 0;
    let lead = '';
    const plain = (w) => w && !w.quoted;
    while (words[k]) {
      const t = words[k].text;
      if (plain(words[k]) && /^(?:sudo|doas|time|nohup|exec|command|builtin|env|nice|ionice|timeout|setsid|stdbuf|xargs|then|do|else|if|elif|while|until|!|\(+|\{|coproc)$/.test(t)) { lead = t; k++; continue; }
      if (plain(words[k]) && /^\w+=/.test(t)) { k++; continue; }
      if (lead && /^-/.test(t)) { k += VALUED[lead] && VALUED[lead].test(t) ? 2 : 1; continue; }
      if (lead === 'timeout' && /^\d+(?:\.\d+)?[smhd]?$/.test(t)) { k++; lead = ''; continue; }
      // 関数を作るところ、case の分かれ目
      if (t === 'function' && words[k + 1]) { k += 2; continue; }
      if (plain(words[k]) && /^[\w-]+\(\)\{?$/.test(t)) { k++; continue; }
      if (t === 'case') { const e = words.findIndex((w, i) => i > k && /\)$/.test(w.text)); k = e < 0 ? words.length : e + 1; continue; }
      if (plain(words[k]) && !k && /^\(?[^()]+\)$/.test(t) && words[1]) { k++; continue; }
      break;
    }
    return k;
  }

  function rules(line) {
    const out = [];
    const add = (level, text) => { if (!out.some((w) => w.text === text)) out.push({ level, text }); };
    text(line, 0, add);
    return out;
  }
  function words(list) {
    const out = [];
    const add = (level, t) => { if (!out.some((w) => w.text === t)) out.push({ level, text: t }); };
    command({ words: list, writes: [], inner: [], piped: false }, null, 0, add);
    return out;
  }

  function text(line, depth, add) {
    if (depth > DEEP) { add('caution', LOST); return; }
    if (/(\w+|:)\s*\(\)\s*\{\s*\1\s*\|\s*\1\s*&/.test(line)) add('danger', '自分を呼び続けて増えていき、パソコンが動かなくなります。電源を切るまで、止められないことがあります');
    let before = null;
    for (const one of split(line)) {
      command(one, one.piped ? before : null, depth, add);
      before = one;
    }
  }

  function command(one, before, depth, add) {
    if (depth > DEEP) { add('caution', LOST); return; }
    const list = one.words;
    for (const x of one.inner) text(x.text, depth + 1, add);
    // シェルの入り口と出口を、ネットの相手につなぐもの。bash -i >& /dev/tcp/…
    const far = [...one.writes.map((w) => w.text), one.reads || ''].some((t) => /^\/dev\/(?:tcp|udp)\//.test(t));
    for (const w of one.writes) write(w, add);
    const k = head(list);
    if (!list[k]) return;
    if (list[k].lost) { add('caution', LOST); return; }
    const args = list.slice(k + 1);
    const name = list[k].text.replace(/^[({]+/, '').replace(/^.*[\\/]/, '').replace(/\.exe$/i, '');
    const has = (re) => args.some((w) => re.test(w.text));
    const plain = args.filter((w) => !/^-/.test(w.text)).map((w) => w.text.replace(/\)+$/, ''));
    const flag = (c, long) => has(new RegExp(`^(?:-[A-Za-z]*${c}[A-Za-z]*${long ? `|--${long}` : ''})$`));
    one.net = /^(?:curl|wget)$/.test(name) || Boolean(before && before.net);
    if (has(/^--(?:help|version)$/)) return;
    // もとの文字のまま渡るもの。echo 'rm -rf a' | bash の rm -rf a
    one.said = /^(?:echo|printf)$/.test(name) && args.every((w) => !w.lost) ? args.filter((w) => !/^-[neE]+$/.test(w.text)).map((w) => w.text).join(' ') : null;
    const again = (list2) => { const w = list2.filter(Boolean); if (w.some((x) => x.lost)) add('caution', LOST); else if (w.length) text(w.map((x) => x.text).join(' '), depth + 1, add); };

    // $( ) の結果を動かすもの。bash -c "$(curl …)" など
    if (list[k].text === '$( )' && one.inner.length === 1 && silent(one.inner[0].text)) {
      // 何も出さないので、後ろに書いたものが動く
      if (args.length) command({ ...one, words: args, writes: [], inner: [] }, before, depth + 1, add);
      return;
    }
    const place = list[k].text === '$( )' && one.inner.length ? /^\s*(?:which|command\s+-v|type\s+-p|whence)\s+([\w./-]+)\s*$/.exec(one.inner[0].text) : null;
    if (place) { command({ ...one, words: [{ text: place[1], quoted: false }, ...args], writes: [], inner: [] }, before, depth + 1, add); return; }
    if (list[k].text === '$( )') { const net = one.inner.some((x) => fetches(x.text)); add(net ? 'danger' : 'caution', net ? NET : LOST); } else if (/^\$/.test(name) && !list[k].quoted) add('caution', LOST);
    const many = list.slice(0, k).some((w) => w.text === 'xargs'); // find … | xargs rm
    if (name === 'rm' && (args.length || many)) { if (many && !flag('[rR]', 'recursive')) add('danger', FOUND); else if (flag('[rR]', 'recursive')) add('danger', DIR); else if (plain.some(isVital)) add('danger', SYSTEM); else add('caution', FILE); }
    if (name === 'find') {
      const at = args.findIndex((w) => /^-(?:exec|execdir|ok|okdir)$/.test(w.text));
      if (has(/^-delete$/) || (at >= 0 && args[at + 1] && /^(?:.*\/)?rm$/.test(args[at + 1].text))) add('danger', FOUND);
      else if (at >= 0) command({ words: args.slice(at + 1).filter((w) => !/^(?:;|\+)$/.test(w.text)), writes: [], inner: [] }, null, depth + 1, add);
    }
    if (SHELL.test(name) && far) add('danger', REMOTE);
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
    one.shell = (SHELL.test(name) && has(/^-[a-zA-Z]*i[a-zA-Z]*$/)) || Boolean(before && before.shell);
    one.ran = SHELL.test(name) || Boolean(before && before.ran);
    one.files = [...(before ? before.files || [] : []), ...(one.reads ? [one.reads] : []), ...(name === 'cat' ? plain : [])];
    if (talks && before && (before.shell || (before.ran && one.writes.some((w) => before.files.includes(w.text))))) add('danger', REMOTE);
    one.far = talks;
    if (SHELL.test(name)) shell(args, one, before, depth, add);
    if (name === 'eval') again(args);
    if (name === 'su') { const c = args.findIndex((w) => /^(?:-c|--command)$/.test(w.text)); if (c >= 0) again([args[c + 1]]); }
    if (name === 'trap' && args[0] && !/^-/.test(args[0].text) && args.length > 1) again([args[0]]);
    if ((name === 'source' || name === '.') && args.length) add('caution', one.inner.some((x) => x.file && fetches(x.text)) ? NET : HIDDEN);
    if (name === 'dd') { const m = args.map((w) => /^of=(.+)$/.exec(w.text)).find(Boolean); if (m) write({ text: m[1] }, add); }
    if (name === 'tee') for (const t of plain) write({ text: t, more: flag('a', 'append') }, add);
    if (/^(?:mkfs(?:\..+)?|mke2fs|wipefs|mkswap|blkdiscard|badblocks)$/.test(name) && args.length && !(name === 'wipefs' && !flag('a', 'all')) && !(name === 'badblocks' && !flag('w'))) add('danger', DISK);
    if (/^(?:fdisk|sfdisk|gdisk|sgdisk|parted)$/.test(name) && args.length && !has(/^(?:-l|--list|print|-p|--print)$/)) add('danger', 'ディスクの区切り方を変えます。中身が読めなくなることがあり、元に戻せません');
    if (name === 'shred' && args.length) add('danger', plain.some(isDisk) ? DISK : '中身を別の値で何度も上書きするので、元に戻せません');
    if (name === 'truncate' && plain.some(isVital)) add('danger', SYSTEM);
    else if (name === 'truncate' && args.length) add('caution', 'ファイルの長さを変えます。消えた中身は、元に戻せません');
    if (name === 'rmdir' && plain.some(isVitalDir)) add('danger', SYSTEM);
    if (/^(?:mv|cp|install|ln)$/.test(name)) {
      const target = plain[plain.length - 1] || '';
      // mv は、もとの場所からなくなる
      if (isDisk(target)) add('danger', DISK);
      else if (plain.length > 1 && (isVital(target) || (name === 'mv' && plain.slice(0, -1).some((t) => isVital(t) || isVitalDir(t))))) add('danger', SYSTEM);
      else if (/^(?:mv|cp)$/.test(name) && plain.length > 1 && !flag('[ni]', '(?:no-clobber|interactive)')) add('caution', `${name === 'mv' ? '移す先' : 'コピー先'}に同じ名前のファイルがあると、聞かずに上書きします。もとの中身は、元に戻せません`);
    }
    if (/^(?:chmod|chown|chgrp)$/.test(name) && args.length) {
      const deep = flag('R', 'recursive');
      if (deep && plain.slice(1).some((t) => isVital(t) || isVitalDir(t))) add('danger', SYSTEM);
      else if (deep) add('caution', 'フォルダーの中のものも、すべて変わります。もとの設定には、まとめて戻せません');
      else if (plain.slice(1).some((t) => isVital(t) || isVitalDir(t))) add('caution', SYSTEM);
      if (name === 'chmod' && /^(?:[0-7]?[0-7][0-7][2367]|[ugoa]*[ao][ugoa]*\+[rwxXst]*w[rwxXst]*|\+[rwxXst]*w[rwxXst]*)$/.test(plain[0] || '')) add('caution', 'だれでも書き換えられるようになります');
    }
    if (/^(?:kill|killall|pkill)$/.test(name) && args.length && !has(/^(?:-l|-L|--list|-0)$/)) {
      const rest = name === 'kill' && /^-/.test(args[0].text) && args[0].text !== '--' ? args.slice(/^-[sn]$/.test(args[0].text) ? 2 : 1) : args;
      if (name === 'kill' && rest.some((w) => w.text === '-1')) add('danger', '自分が動かしているもの（管理者なら、ほとんどすべて）を、まとめて止めます。保存していない作業は消えます');
      else add('caution', '止めたもので保存していない作業は消えます');
    }
    if ((/^(?:reboot|halt|poweroff)$/.test(name)) || (name === 'shutdown' && args.length && !has(/^-c$/)) || (name === 'init' && has(/^[06]$/)) || (name === 'systemctl' && has(/^(?:reboot|poweroff|halt|kexec)$/))) add('caution', '保存していない作業は消えます');
    if (name === 'userdel' && args.length) add(flag('r', 'remove') ? 'danger' : 'caution', flag('r', 'remove') ? 'ユーザーを、そのユーザーのフォルダーの中身ごと消します。元に戻せません' : 'ユーザーを消します。作り直しても、もとの権限や番号には戻りません');
    if (name === 'passwd' && args.length) add('caution', 'パスワードの設定を変えます。相手が合っているかを確かめてください');
    if ((/^ip6?tables$/.test(name) && flag('[FX]', '(?:flush|delete-chain)')) || (name === 'nft' && has(/^flush$/)) || (name === 'ufw' && has(/^(?:disable|reset)$/))) add('danger', 'ファイアウォールの決まりが消えます。外からの通信を防げなくなったり、逆に、つながらなくなったりします');
    if (name === 'crontab' && flag('r')) add('danger', '決まった時間に動かすように登録したものが、すべて消えます。元に戻せません');
    if (name === 'rsync' && has(/^--delete/) && !flag('n', 'dry-run')) add('danger', 'コピー元にないファイルは、コピー先から消えます');
    if (/^(?:apt|apt-get|yum|dnf|apk|zypper)$/.test(name) && has(/^(?:remove|purge|autoremove|erase|del)$/)) add('caution', 'アプリが消えます。アプリの設定やデータも、消えることがあります');
    const code = codeOf(name, args.map((w) => w.text));
    if (code !== null) script(name, code, depth, add);
    if (/^(?:git|docker|kubectl|python3?|node|perl|ruby)$/.test(name)) for (const w of root.CmdletDanger.nativeRules(name, args.map((x) => x.text).join(' '))) add(w.level, w.text);
    if (name === 'ssh') ssh(args, depth, add);
  }

  // python -c や perl -e の、後ろに書いたプログラム。なければ null
  const CODE = { python: /^-[a-zA-Z]*c$/, py: /^-c$/, perl: /^-[a-zA-Z]*[eE]$/, ruby: /^-[a-zA-Z]*e$/, node: /^(?:-[ep]|-pe|--eval|--print)$/, php: /^-r$/ };
  function codeOf(name, args) {
    const own = CODE[name.replace(/(?<=^(?:python|perl|ruby|php))[\d.]+$/, '')];
    const at = own ? args.findIndex((t) => own.test(t)) : -1;
    return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : null;
  }
  // その中で、ファイルを消すか、コマンドを動かすもの
  function script(name, code, depth, add) {
    // 文字列の中の言葉は、数えない
    const bare = (/^(?:perl|ruby|node)/.test(name) ? code.replace(/(^|[=(,~!\s])\/(?:\\.|[^/\n\\])+\//g, '$1 0') : code).replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, "''");
    if (/\b(?:rmtree|remove_tree|rm_rf|rm_r|remove_entry_secure|remove_dir)\b/.test(bare) || (/\b(?:rmSync|rmdirSync|rm|rmdir)\s*\(/.test(bare) && /\brecursive\b/.test(code))) add('danger', DIR);
    else if (/\b(?:unlink(?:Sync)?|rmSync|rmdir(?:Sync)?|removedirs)\b|\b(?:os|File|FileUtils)\.(?:remove|delete|rm)\b/.test(bare)) add('caution', FILE);
    // 決まった文字列を、シェルのコマンドとして動かすもの。1 語ずつの一覧で渡す形もある
    let found = false;
    const STR = `"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'`;
    const textOf = (t) => t.slice(1, -1).replace(/\\(["'])/g, '$1');
    const listOf = (t) => (t.match(new RegExp(`${STR}|[^\\s,"'][^,"']*`, 'g')) || []).map((x) => (/^["']/.test(x) ? { text: textOf(x), quoted: /\s/.test(x) } : { text: '$x', quoted: false, lost: true }));
    const calls = new RegExp(`\\b(?:system|popen|exec(?:Sync|File|FileSync)?|spawn(?:Sync)?|shell_exec|passthru|check_output|check_call|call|run|Popen|getoutput)\\s*\\(?\\s*(?:[[(]\\s*((?:${STR})[^\\])]*)[\\])]|(${STR})(?:\\s*,\\s*\\[([^\\]]*)\\]|((?:\\s*,\\s*(?:${STR}))+))?)`, 'g');
    for (const m of code.matchAll(calls)) {
      found = true;
      const list = m[1] ? listOf(m[1]) : m[3] !== undefined || m[4] ? [...listOf(m[2]), ...listOf(m[3] || m[4])] : null;
      if (list) command({ words: list, writes: [], inner: [], piped: false }, null, depth + 1, add);
      else text(textOf(m[2]), depth + 1, add);
    }
    if (!found && /\b(?:system|popen|execSync|shell_exec|passthru|check_output|check_call|Popen)\s*\(|\bsubprocess\.(?:run|call)\s*\(/.test(bare)) add('caution', LOST);
    if (/\bsocket\b/i.test(bare) && (/\b(?:dup2|pty|spawn)\b/.test(bare) || /\/bin\/(?:ba)?sh/.test(code))) add('danger', REMOTE);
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
    const t = w.text;
    if (/^\/dev\/(?:tcp|udp)\//.test(t)) return;
    if (/^\/dev\/(?:null|std\w+|tty\w*|fd\/|zero|full)/.test(t)) return;
    if (isDisk(t)) add('danger', DISK);
    else if (isVital(t)) add(w.more ? 'caution' : 'danger', SYSTEM);
    else if (/^\/(?:proc|sys)\//.test(t)) add('caution', KERNEL);
    else if (!w.more) add('caution', OVER);
  }
  // bash や sh の、後ろに書くもの
  function shell(args, one, before, depth, add) {
    const c = args.findIndex((w) => /^-[a-z]*c$/.test(w.text));
    if (c >= 0) {
      const script = args[c + 1];
      if (!script) return;
      if (script.lost) add('caution', LOST);
      // " " で囲んでいなければ、残りをすべて調べる
      else text(script.quoted ? script.text : args.slice(c + 1).map((x) => x.text).join(' '), depth + 1, add);
      return;
    }
    if (one.inner.some((x) => x.file)) { add(one.inner.some((x) => x.file && fetches(x.text)) ? 'danger' : 'caution', one.inner.some((x) => x.file && fetches(x.text)) ? NET : STDIN); return; }
    if (one.reads || args.some((w) => !/^-/.test(w.text) || w.lost)) { if (!args.some((w) => /^-s$/.test(w.text)) || one.reads) { add('caution', HIDDEN); return; } }
    if (!before) return;
    if (before.far) add('danger', REMOTE);
    else if (before.net) add('danger', NET);
    else if (before.said) text(before.said, depth + 1, add);
    else add('caution', STDIN);
  }
  // ssh の、つなぐ相手の後ろに書くもの
  function ssh(args, depth, add) {
    let k = 0;
    while (args[k] && /^-/.test(args[k].text)) k += /^-[bcDEeFIiJLlmOopQRSWw]$/.test(args[k].text) ? 2 : 1;
    const rest = args.slice(k + 1);
    if (rest.some((w) => w.lost)) add('caution', LOST);
    else if (rest.length) text(rest.map((w) => w.text).join(' '), depth + 1, add);
  }

  root.CmdletUnix = { rules, words, SHELL, LOST, CODE };
}(typeof window === 'undefined' ? globalThis : window));
