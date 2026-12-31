/*
 * 動かす前に知っておいたほうがよいこと。
 *   danger 取り返しがつかない / caution 影響を確かめてから動かす / pitfall 思ったとおりに動かないかもしれない書き方
 */
(function (root) {
  'use strict';
  const { literal, only, bare } = root.CmdletAnalyze;
  const { base } = root.CmdletPhrase;
  const { walk } = root.PsParse;
  const q = (s) => `\u0001${s}\u0002`;

  const HIVE = /^(?:HK\w+:|Registry::)/i;
  const { HIDDEN } = root.CmdletShellCall;
  const OVER = '同じ名前のファイルがもうあると、もとの中身は消えて、元に戻せません';

  const GONE = 'アプリが消えます。アプリの設定やデータも、消えることがあります';
  const LATER = 'サインインや起動のたびに、自動で動くようになります。動かすものが合っているかを確かめてください';
  const OPEN = 'ほかのパソコンから、このパソコンにつなげるようになります。つなぐ相手が決まっているなら、相手のアドレスを絞ると安心です';
  const HALT = '始まり方を「無効」にすると、手で始めることもできなくなります。Windows やアプリが使っているサービスではないかを、先に確かめてください';
  const RUN_KEY = /\\CurrentVersion\\Run(?:Once)?(?:["'\\]|\s|$)/i;
  // インターネットから取ってきたファイルを動かすとき。読めるものと、読めないもの
  const FROM_NET = 'ダウンロードしたファイルを、中身を見ずに動かします。先にエディターなどで中身を見て、何をするものかを確かめてください';
  const APP_FROM_NET = 'ダウンロードしたアプリを、そのまま動かします。先に、作った相手と、署名やハッシュ値を確かめてください';
  const HEAD = '同じ名前のファイルがもうあると、もとの中身は先頭から上書きされて、元に戻せません。短く書いたときは、もとの中身の残りが後ろに残ります';

  const { SHELL, LANG, BOTH, rules, words: unixWords } = root.CmdletUnix;
  // wsl の、Linux のコマンドより前に書くオプション
  const WSL = /^(?:(?:-e|--exec|--|~|(?:-d|--distribution|-u|--user|--cd|--shell-type)\s+\S+)\s+)*/;

  // プログラムで取ってくるときの、保存先のファイル。取ってこなければ null
  function netCopy(n, args) {
    const list = (args.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((t) => t.replace(/^(["'])(.*)\1$/, '$2'));
    const at = list.findIndex((t) => /^(?:https?|ftp):\/\//i.test(t));
    if (at < 0) return null;
    const url = list[at].replace(/[?#].*$/, '').replace(/^.*\//, '');
    const value = (re) => { const k = list.findIndex((t) => re.test(t)); return k < 0 ? null : list[k + 1] || ''; };
    if (n === 'certutil') return /(?:^|\s)[/-](?:urlcache|verifyctl)\b/i.test(args) && !/\bdelete\b/i.test(list[at + 1] || '') ? list[at + 1] || url : null;
    if (n === 'bitsadmin') return /(?:^|\s)[/-](?:transfer|addfile)\b/i.test(args) && !/[/-]upload\b/i.test(args) ? list[at + 1] || null : null;
    if (n === 'curl' || n === 'curl.exe') return value(/^(?:-\w*o|--output)$/) ?? (/(?:^|\s)(?:-[a-zA-Z]*O[a-zA-Z]*|--remote-name)(?=\s|$)/.test(args) ? url : null);
    if (n === 'wget' || n === 'wget.exe') return value(/^(?:-\w*O|--output-document)$/) ?? url;
    return null;
  }

  // Windows のプログラムの注意。args は、名前の後ろの文字列。list は、bash などの後ろを 1 語ずつに分けたもの（unix.js）
  // before は、パイプで渡ってくるもの（received）
  function nativeRules(n, args, list, before = null) {
    const out = [];
    const add = (level, text) => out.push({ level, text });
    if (/^(?:python3?|py|node|perl|ruby|wscript|cscript)$/.test(n) && /\.(?:py|m?js|pl|rb|vbs|vbe|wsf|jse)(?=[\s"']|$)/i.test(args)) add('caution', HIDDEN);
    if (n === 'mshta' && args.trim()) add('caution', /https?:/i.test(args) ? 'ネット上のファイルを取ってきて、中身を確かめないまま動かします' : HIDDEN);
    if (n === 'regsvr32' && /[/-]i:\s*["']?https?:/i.test(args)) add('caution', 'ネット上のファイルを取ってきて、中身を確かめないまま動かします');
    else if ((n === 'rundll32' || n === 'regsvr32') && args.trim() && !/^\s*["']?(?:\S*\\)?(?:user32|shell32|powrprof|printui|dfshim)(?:\.dll)?["']?\s*,\s*(?:LockWorkStation|Control_RunDLL|SetSuspendState|PrintUIEntry)/i.test(args)) add('caution', HIDDEN);
    if (n === 'rm.exe') out.push(...rules(`rm ${args}`));
    if (SHELL.test(n) || BOTH.test(n) || (list && LANG.test(n))) out.push(...(list ? unixWords([{ text: n }, ...list], before) : rules(`${n} ${args}`)));
    if (n === 'wsl' && !/^\s*-(?:l|-list|-status|-version|-install|-shutdown|t|-terminate|-unregister|-update|-help|s|-set-\S+|-import|-export|-mount|-unmount)\b/.test(args)) out.push(...rules(args.replace(WSL, ''), before));
    if (n === 'format.com' || n === 'diskpart') add('danger', 'ドライブやディスクの中身がすべて消えることがあり、元に戻せません');
    if (n === 'netsh' && /advfirewall\s+set\s+\S+\s+state\s+off/i.test(args)) add('danger', 'ファイアウォールが切れて、外からの通信を防げなくなります');
    if (n === 'reg' && /^delete\b/i.test(args)) add('danger', 'レジストリのキーや値を消します。元に戻せません。先に reg export でバックアップを取ると安心です');
    if (/^(?:winget|choco|scoop)$/.test(n) && /^(?:uninstall|remove|rm)\s+\S/i.test(args) && !/--(?:what-if|noop)\b/i.test(args)) add('caution', GONE);
    if (n === 'msiexec' && /[/-](?:x|uninstall)\b/i.test(args)) add('caution', GONE);
    if (n === 'schtasks' && /[/-]create\b/i.test(args) && /[/-]sc\s+["']?on(?:logon|start)\b/i.test(args)) add('caution', LATER);
    if (n === 'reg' && /^add\b/i.test(args) && RUN_KEY.test(args)) add('caution', LATER);
    if (n === 'sc.exe' && /(?:^|\s)config\s+\S+.*\bstart=\s*["']?disabled\b/i.test(args)) add('caution', HALT);
    if (n === 'netsh' && /advfirewall\s+firewall\s+add\s+rule\b/i.test(args) && /\bdir=in\b/i.test(args) && /\baction=allow\b/i.test(args) && !/\bremoteip=(?!any\b)/i.test(args)) add('caution', OPEN);
    const saved = netCopy(n, args);
    if (saved && !/^(?:-|nul|\/dev\/null)$/i.test(saved)) add('caution', OVER);
    if (n === 'logoff' || (n === 'shutdown' && /[/-]l\b/i.test(args))) add('caution', '保存していない作業は消えます');
    if (n === 'shutdown' && /[/-][srp]\b/i.test(args)) add('caution', '保存していない作業は消えます');
    if (n === 'taskkill') add('caution', 'そのアプリで保存していない作業は消えます');
    if (n === 'robocopy' && /[/-]mir\b|[/-]purge\b/i.test(args) && !/[/-]l\b/i.test(args)) add('danger', `コピー元にないファイルは、コピー先から消えます。先に ${q('/L')} を付けて動かすと、何が起きるかを確かめられます`);
    if (n === 'vssadmin' && /^delete\b/i.test(args)) add('danger', 'シャドウコピーが消えて、前の状態に戻せなくなります');
    if (n === 'wsl' && /--unregister\b/i.test(args)) add('danger', 'その Linux の中のファイルが、すべて消えます');
    if (n === 'cipher' && /[/-]w\b/i.test(args)) add('caution', '消したファイルを、元に戻せなくなります');
    if (n === 'reg' && /^(?:add|import|restore)\b/i.test(args)) add('caution', 'レジストリの値を変えます。値を間違えると Windows やアプリが動かなくなることがあります。先に今の値をメモしておくと安心です');
    if (n === 'wevtutil' && /^(?:cl|clear-log)\b/i.test(args)) add('danger', '消した記録は、元に戻せません');
    if (n === 'schtasks' && /[/-]delete\b/i.test(args)) add('caution', '消したものは、元に戻せません。要るときは、作り直すことになります');
    if (n === 'net' && /^localgroup\s+"?administrators"?\s+.*\/add\b/i.test(args)) add('caution', '管理者の権限を渡します。パソコンのすべてを変えられるようになるので、相手が合っているかを確かめてください');
    if (n === 'net' && /^user\s+\S+\s+(?![/*])\S+/i.test(args)) add('caution', 'パスワードが、そのまま読める形でスクリプトや履歴に残ります');
    return out;
  }

  function check(r) {
    const { a, src } = r;
    const P = a.phrase;
    const out = [];
    const add = (level, x, text, more) => out.push({ level, text, start: x.start, end: x.end, ...more });
    const val = (c, ...names) => { for (const n of names) { const b = c.bind && c.bind.get(n); if (b) return b.value; } return null; };
    // 変数で決めるものは、付いているとみなす
    // @p の中身で付くかもしれない引数も、付いているとみなす
    const has = (c, n) => Boolean(c.bind) && (a.truth(c.bind.get(n)) !== false || c.bind.maybe.some((b) => b.param.name === n && a.truth(b) !== false));
    const text = (v) => a.text(v);
    const isVar = (v, re) => v && v.type === 'var' && re.test(v.name);

    for (const c of a.commands) {
      const n = c.name.toLowerCase();
      if (c.kind === 'native') { native(c); continue; }
      if (c.kind !== 'cmdlet' || c.help) continue;
      const dry = a.truth(c.bind.get('WhatIf')) === true;
      if (!dry) cmdlet(c, n);
      style(c, n);
    }

    // cmd の %名前% は、PowerShell では値に変わらない。レジストリに書く値や、cmd に渡す文字列では正しい
    for (const c of a.commands) {
      const stop = c.kind === 'cmdlet' && c.node.args.find((y) => a.textOf(y) === '--%');
      if (stop) add('pitfall', stop, `${q('--%')} は、Windows のプログラムに渡すときの書き方です。${q(c.name)} では、${q('--%')} という文字が、そのまま値として渡ります`);
      if (c.node.args.some((y) => y.verbatim) || /^(?:new|set)-itemproperty$|^(?:cmd|reg|setx|schtasks|wsl)(?:\.exe)?$/i.test(c.name)) continue;
      for (const y of [c.nameNode, ...c.node.args]) {
        const t = y && y.type === 'string' && a.textOf(y);
        const m = t && /%(path|temp|tmp|userprofile|appdata|localappdata|programfiles|programdata|windir|systemroot|systemdrive|computername|username|userdomain|homepath|homedrive|public|allusersprofile)%/i.exec(t);
        if (m) add('pitfall', y, `${q(m[0])} は cmd の書き方で、PowerShell では値に変わりません。${q(`$env:${m[1]}`)} と書きます`);
        else if (y !== c.nameNode && c.kind === 'cmdlet' && y.kind === 'bare' && /^--[A-Za-z]/.test(t) && c.bind.spec.params.some((p) => p.name.toLowerCase().startsWith(t.slice(2).toLowerCase()))) add('pitfall', y, `PowerShell の引数は、${q('-')} を 1 つだけ付けます。${q(t)} は引数にならず、ただの文字として渡ります`);
      }
      // 空白のある場所を囲まずに書くと、空白の前までがコマンドになる
      const first = c.node.args[0];
      if (/^[A-Za-z]:\\(?:.*\\)?Program$/i.test(c.name) && first && /^Files/i.test(a.textOf(first))) add('pitfall', c.node, `空白のある場所は、引用符で囲み、前に ${q('&')} を付けます。このままでは、${q(c.name)} を動かそうとします`);
    }
    walk(a.ast, (x) => {
      if (x.type !== 'pipeline' || x.elems.length !== 1 || x.elems[0].type !== 'cmdexpr') return;
      const e = x.elems[0].expr;
      if (e && e.type === 'string' && /^(?:[A-Za-z]:|\.{0,2})[\\/].*\.(?:exe|bat|cmd|ps1|com|msi)$/i.test(e.value || '')) add('pitfall', e, `引用符で囲んだだけでは、文字列が出るだけで動きません。動かすなら、前に ${q('&')} を付けます`);
    });

    function cmdlet(c, n) {
      const x = c.node;
      if (n === 'remove-item') {
        const v = val(c, 'Path', 'LiteralPath');
        const t = text(v);
        const src0 = v ? a.textOf(v) : '';
        if (t !== null && /^(?:env|variable|alias|function):/i.test(t)) return;
        const reg = t !== null && /^(?:HK\w+:|Registry::)/i.test(t);
        if (reg) add('danger', x, `レジストリのキーを消します。Windows やアプリが動かなくなることがあり、元に戻せません。先に ${q('reg export')} でバックアップを取ると安心です`);
        else if (t !== null && /^(?:[A-Za-z]:[\\/]?\*?|[\\/]\*?|~[\\/]?\*?|\*)$/.test(t) && (has(c, 'Recurse') || /\*/.test(t))) add('danger', x, `${t === '*' ? '今いる場所' : q(t)} の中のものを、まとめて消します。ごみ箱には入らず、元に戻せません`);
        else if (has(c, 'Recurse') || (v ? up(c, v) : up(c))) add('danger', x, `フォルダーの中のものも、すべて消します。ごみ箱には入らず、元に戻せません。先に ${q('-WhatIf')} を付けて動かすと、消えるものを確かめられます`);
        else add('caution', x, `消したものはごみ箱に入らず、元に戻せません。先に ${q('-WhatIf')} を付けて動かすと、消えるものを確かめられます`);
        const m = /^"?(\$\{?[\w:.]+\}?)[\\/]/.exec(src0);
        const rest = m && src0.slice(m[0].length).replace(/"$/, '');
        if (m && t === null && has(c, 'Recurse') && !/^\$(?:env:|HOME|PWD)/i.test(m[1])) add('caution', v, /^\*?$/.test(rest) ? `変数 ${q(m[1])} が空だと、ドライブの直下のものから、すべて消えます。先に、空ではないことを確かめてください` : `変数 ${q(m[1])} が空だと、ドライブの直下の ${q(rest)} を消すことになります。先に、空ではないことを確かめてください`);
      }
      if (/^(?:format-volume|clear-disk|remove-partition)$/.test(n)) add('danger', x, 'ドライブやディスクの中身がすべて消えて、元に戻せません。番号や文字が合っているかを、もう一度確かめてください');
      if (n === 'initialize-disk') add('caution', x, 'まだ使っていないディスクに使うコマンドです。番号が合っているかを、もう一度確かめてください');
      if (n === 'restore-computer') add('caution', x, 'パソコンが再起動します。復元ポイントを作ったあとに入れたアプリや設定は、なくなります');
      if (n === 'remove-storagepool' || n === 'remove-virtualdisk') add('danger', x, '中のデータがすべて消えて、元に戻せません。名前が合っているかを、もう一度確かめてください');
      if (n === 'reset-physicaldisk') add('danger', x, 'そのディスクにある、記憶域プールの設定とデータが消えて、元に戻せません。番号や名前が合っているかを、もう一度確かめてください');
      if (n === 'new-volume' && c.bind.bound.some((b) => b.param && /^Disk/.test(b.param.name))) add('caution', x, 'ディスクを使えるようにして、パーティションを作り、フォーマットします。まだ使っていないディスクかを、もう一度確かめてください');
      if (n === 'clear-tpm') add('danger', x, 'TPM に入っているかぎが消えます。BitLocker を使っているドライブは、回復パスワードがないと開けなくなることがあります。先に回復パスワードを控えておきます');
      if (n === 'remove-bitlockerkeyprotector') add('caution', x, '消した外し方では、ドライブを開けなくなります。ほかの外し方（回復パスワードなど）が残っているかを、先に確かめてください');
      if (n === 'clear-bitlockerautounlock') add('caution', x, 'データ用のドライブは、使うたびにロックを外すことになります。先に、パスワードや回復パスワードが分かるかを確かめてください');
      if (n === 'suspend-bitlocker') add('caution', x, `止めている間は、ディスクを取り出した人が中身を読めるようになります。終わったら ${q('Resume-BitLocker')} で再開します`);
      if (n === 'start-osuninstall') add('danger', x, '前の Windows に戻ります。上げたあとに入れたアプリや、変えた設定はなくなります');
      if (n === 'start-mpwdoscan') add('caution', x, 'すぐにパソコンが再起動します。保存していない作業は消えます');
      if (n === 'remove-windowsimage') add('caution', x, 'ファイルの中のイメージが消えます。ほかにないイメージなら、先にファイルを写しておきます');
      if (n === 'dismount-windowsimage' && has(c, 'Discard')) add('caution', x, 'イメージに加えた変更は、すべてなくなります');
      if (n === 'remove-bitstransfer') add('caution', x, `受け取り終わったファイルも消えます。残すなら ${q('Complete-BitsTransfer')} を使います`);
      if (n === 'set-smbserverconfiguration' && /^\$?true$/i.test(a.textOf(val(c, 'EnableSMB1Protocol')) || '')) add('danger', x, 'SMB 1.0 は古くて安全ではなく、ウイルスが広がるのに使われたことがあります。ほかに方法がないときだけにします');
      if (n === 'set-smbclientconfiguration' && /^\$?true$/i.test(a.textOf(val(c, 'EnableInsecureGuestLogons')) || '')) add('caution', x, 'にせのサーバーにつながっても、気づけなくなります');
      if (n === 'set-winuserlanguagelist' && !/\$/.test(a.textOf(val(c, 'LanguageList')) || '$')) add('caution', x, '書いていない言語と、その入力方式は、一覧から外れます。今の一覧に足すなら、Get-WinUserLanguageList で受け取ったものに足してから渡します');
      if (n === 'set-winsystemlocale') add('pitfall', x, '管理者の権限が要り、再起動したあとに変わります');
      if (n === 'set-winuilanguageoverride') add('pitfall', x, 'サインインし直したあとに変わります');
      if (n === 'set-culture') add('pitfall', x, '今の PowerShell では変わりません。次に開いた PowerShell から変わります');
      if (n === 'disable-bitlocker') add('caution', x, 'ドライブの暗号化がなくなり、ディスクを取り出した人が中身を読めるようになります');
      if (/^(?:add|set)-mppreference$/.test(n) && c.bind.bound.some((b) => b.param && /^Exclusion/.test(b.param.name))) add('caution', x, '調べないものを増やすと、そこにあるウイルスを見つけられなくなります');
      if (n === 'clear-history') add('pitfall', x, '消えるのは、今の PowerShell の中の記録だけです。↑ キーや Ctrl+R で出てくる記録は、PSReadLine がファイルに残しているので消えません');
      if (n === 'compress-archive' && !has(c, 'Force') && !has(c, 'Update')) add('pitfall', x, `同じ名前の zip がもうあると、エラーで止まります。作り直すなら ${q('-Force')}、足すなら ${q('-Update')} を付けます`);
      if (n === 'expand-archive' && !has(c, 'Force')) add('pitfall', x, `展開する所に同じ名前のファイルがあると、エラーになります。上書きしてよければ ${q('-Force')} を付けます`);
      if (n === 'install-module' && !has(c, 'Force')) add('pitfall', x, '信頼済みにしていない取得先（はじめは PSGallery も）から入れるときは、続けるかを聞かれて、そこで止まります');
      if (n === 'remove-smbmapping') add('caution', x, 'ネットワークドライブが使えなくなります。開いているファイルがあれば、先に閉じておきます');
      if (n === 'clear-recyclebin') add('caution', x, 'ごみ箱の中のものは、元に戻せなくなります');
      if (/^(?:clear|remove)-eventlog$/.test(n)) add('danger', x, '消した記録は、元に戻せません');
      if (/^(?:stop|restart)-computer$/.test(n)) add('caution', x, `保存していない作業は消えます${has(c, 'Force') ? '。ほかの人が使っていても止まります' : ''}`);
      if (n === 'stop-process') {
        const all = c.piped && c.before && c.before.name === 'Get-Process' && !c.before.node.args.length;
        if (all || text(val(c, 'Name')) === '*') add('danger', x, 'すべてのプロセスを止めようとします。Windows が動かなくなり、保存していない作業も消えます');
        else add('caution', x, `そのアプリで保存していない作業は消えます${val(c, 'Name') ? '。同じ名前のプロセスは、すべて止まります' : ''}`);
      }
      if (/^(?:stop|restart|suspend)-service$/.test(n)) add('caution', x, 'このサービスを使っているアプリや人に影響します');
      if (/^(?:remove-localuser|remove-service|remove-smbshare|unregister-scheduledtask|remove-printer|remove-netfirewallrule|remove-aduser|remove-adgroup|remove-adcomputer|remove-localgroup)$/.test(n)) add('caution', x, '消したものは、元に戻せません。要るときは、作り直すことになります');
      more(c, n, x);
      if (n === 'set-executionpolicy') {
        const t = text(val(c, 'ExecutionPolicy')) || '';
        const s = text(val(c, 'Scope')) || '';
        if (/^(?:bypass|unrestricted)$/i.test(t) && !/^process$/i.test(s)) add('caution', x, `知らないスクリプトも動くようになります。1 回だけなら ${q('-Scope Process')} を付けると、この PowerShell を閉じたときに元に戻ります`);
        add('pitfall', x, `会社や学校のパソコンでは、組織の決まり（グループポリシー）が優先されて、変えても効かないことがあります。${q('Get-ExecutionPolicy -List')} で確かめられます`);
        if (!s) add('pitfall', x, `${q('-Scope')} を書かないと、パソコン全体の設定になり、管理者の権限が要ります。自分だけなら ${q('-Scope CurrentUser')} を付けます`);
      }
      if (n === 'invoke-webrequest' && !has(c, 'UseBasicParsing')) add('pitfall', x, `Windows PowerShell 5.1 では、${q('-UseBasicParsing')} を付けないと、ページのスクリプトが動くことがあります。2025 年 12 月の更新からは、続けるかを聞かれて、そこで止まります`);
      if (n === 'copy-item' && !c.piped && !has(c, 'Recurse')) {
        const from = val(c, 'Path', 'LiteralPath');
        const t = text(from) || '';
        if (t && !/[*?]/.test(t) && !/\.[^\\/]*$|[\\/]$/.test(t) && /[\\/]/.test(t)) add('pitfall', from, `${q(t)} がフォルダーのときは、中身はコピーされません。中身もコピーするなら ${q('-Recurse')} を付けます`);
      }
      if (n === 'foreach-object' && c.bind.get('ThrottleLimit') && !c.bind.get('Parallel')) add('pitfall', x, `${q('-ThrottleLimit')} は、${q('-Parallel')} と一緒のときだけ使えます。このままではエラーになります`);
      if (n === 'invoke-expression') {
        const net = r.commands.some((k) => /^Invoke-(?:WebRequest|RestMethod)$/.test(k.name) && ((k.start >= c.start && k.end <= c.end) || k.pipe === c.pipe)) || /\.DownloadString\(/i.test(a.src.slice(c.pipe ? c.pipe.start : c.start, c.end)) || (() => { const v = a.src.slice(c.nameNode.end, c.end).match(/^\s*\$(\w+)\s*$/); return Boolean(v) && new RegExp(`\\$${v[1]}\\s*=[^\\n;]*(?:DownloadString|Invoke-WebRequest|Invoke-RestMethod|\\b(?:iwr|irm|curl|wget)\\b)`, 'i').test(a.src); })();
        if (net) add('danger', x, 'インターネットから受け取ったものを、中身を見ずにそのまま動かします。先にファイルに保存して、中身を読んでから動かすと安全です');
        else if (!inner(c, x)) add('caution', x, '文字列をそのままコマンドとして動かします。外から受け取った文字が混ざると、思わぬコマンドが動くことがあります');
      }
      if (n === 'set-netfirewallprofile' && /^(?:\$?false)$/i.test(text(val(c, 'Enabled')) || a.textOf(val(c, 'Enabled')))) add('danger', x, 'ファイアウォールが切れて、外からの通信を防げなくなります');
      if (/^(?:set|new|remove|clear)-itemproperty$/.test(n) && /^(?:HK\w+:|Registry::)/i.test(text(val(c, 'Path', 'LiteralPath')) || '')) add('caution', x, 'レジストリの値を変えます。値を間違えると Windows やアプリが動かなくなることがあります。先に今の値をメモしておくと安心です');
      if (/^(?:set|new)-itemproperty$/.test(n) && RUN_KEY.test(text(val(c, 'Path', 'LiteralPath')) || '')) add('caution', x, LATER);
      // 登録したタスクが、あとで動かすもの
      if (n === 'new-scheduledtaskaction') later(root.CmdletShellCall.ofTask(c, a), x);
      if (/^(?:invoke-command|start-job|start-threadjob)$/.test(n) && c.bind.get('FilePath')) add('caution', x, HIDDEN);
      if (overwrites(c, n)) add('caution', x, OVER);
      if (n === 'new-object') opened(P.openingBy(c), x);
      if (/^(?:copy|move)-item$/.test(n) && (has(c, 'Force') || (n === 'copy-item' && /[^\\/.]\.\w+$/.test(text(val(c, 'Destination')) || ''))) && !HIVE.test(text(val(c, 'Path', 'LiteralPath')) || '')) add('caution', x, `${n === 'copy-item' ? 'コピー先' : '移す先'}に同じ名前のファイルがあると、聞かずに上書きします。もとの中身は、元に戻せません`);
      if (n === 'copy-item' && has(c, 'Recurse')) {
        const [from, to] = [text(val(c, 'Path', 'LiteralPath')), text(val(c, 'Destination'))];
        if (from && to && !/[*?]/.test(from) && !/[\\/]$/.test(to)) add('pitfall', x, `${q(to)} がもうあるときは、その中に ${q(from.replace(/[\\/]+$/, '').replace(/^.*[\\/]/, '') || from)} というフォルダーができます。ないときは、${q(to)} がコピーしたフォルダーになります。中身だけをコピーするなら ${q(`${from.replace(/[\\/]+$/, '')}\\*`)} と書きます`);
      }
      if (n === 'move-item' && /^(?:env|variable|alias|function):/i.test(text(val(c, 'Path', 'LiteralPath')) || '')) add('pitfall', x, `${q('Move-Item')} は、環境変数や変数などには使えず、エラーになります。名前を変えるなら ${q('Rename-Item')} を使います`);
      if (n === 'invoke-item') {
        const t = text(val(c, 'Path', 'LiteralPath')) || '';
        if (/^https?:/i.test(t)) add('pitfall', x, `${q('Invoke-Item')} は、ネット上のものを開けず、エラーになります。ブラウザで開くなら ${q('Start-Process')} を使います`);
        // .ps1 は、動かさずにエディターで開く
        else if (root.CmdletShellCall.SCRIPT.test(t) && !/\.psm?1$/i.test(t)) add('caution', x, HIDDEN);
      }
      if (n === 'start-process') {
        if (!inner(c, x) && root.CmdletShellCall.SCRIPT.test(a.guess(val(c, 'FilePath')) || '')) add('caution', x, HIDDEN);
        // Start-Process mshta -ArgumentList … のように、プログラムを別に動かすとき
        const named = (a.guess(val(c, 'FilePath')) || '');
        const app = inner(c, x) || /^rm$/i.test(named) ? null : root.CmdletDict.nativeOf(named.replace(/^.*[\\/]/, ''));
        const list = bare(val(c, 'ArgumentList'));
        if (app) for (const w of nativeRules(app.name, (list ? (list.type === 'array' ? list.items : [list]) : []).map((y) => a.guess(y) ?? a.textOf(y)).join(' '))) add(w.level, x, w.text);
        // del や Get-Process は、プログラムではないので、別には動かせない
        const what = text(val(c, 'FilePath')) || '';
        if (/^[\w-]+$/.test(what) && !app && (root.CmdletShellCall.isInner(what) || root.CmdletBind.aliases.has(what.toLowerCase()) || root.CmdletBind.specOf(what))) {
          if (/^(?:rm|rmdir)$/i.test(what) && list) add('caution', x, `${q(what)} は PowerShell の別名で、プログラムではないので、ふつうの Windows ではエラーになります。Git や Linux の ${q(what)} があると、それが動いて、消したものは元に戻せません`);
          else add('pitfall', x, `${q(what)} は、${root.CmdletBind.specOf(what) ? 'PowerShell のコマンド' : root.CmdletShellCall.isInner(what) ? 'cmd の中だけにあるコマンド' : 'PowerShell の別名'}で、プログラムではないので、${q('Start-Process')} では動かせず、エラーになります`);
        }
        if (/^runas$/i.test(text(val(c, 'Verb')) || '')) add('caution', x, '管理者の権限で動くので、パソコンのすべてを変えられます。動かすものが合っているかを確かめてください');
      }
      if (n === 'set-mppreference' && c.bind.bound.some((b) => b.param && /^Disable/.test(b.param.name) && a.truth(b) !== false)) add('danger', x, 'ウイルス対策の一部が切れます');
      if (/^(?:disable|restart)-netadapter$/.test(n)) add('caution', x, 'ネットワークが切れます。遠隔操作しているときは、つながらなくなります');
      if (n === 'convertto-securestring' && has(c, 'AsPlainText') && text(val(c, 'String')) !== null) add('caution', x, 'パスワードが、そのまま読める形でスクリプトや履歴に残ります');
      // 読んでいるファイルに、同じパイプで書き込む
      if (/^(?:set-content|add-content|out-file|export-csv)$/.test(n) && c.piped) same(c, text(val(c, 'Path', 'LiteralPath', 'FilePath')), x);
      if (/^(?:invoke-command|enter-pssession|stop-computer|restart-computer)$/.test(n)) { const v = val(c, 'ComputerName'); if (v && bare(v).type === 'array') add('caution', v, '書いてあるパソコンの、すべてで動きます'); }
    }
    // ファイルを開くもの。もとの中身が消えるか、上書きされるときに知らせる
    function opened(o, x) {
      if (o && o.over) add('caution', x, o.over === 'head' ? HEAD : OVER);
      return Boolean(o && o.over);
    }
    // もうあるファイルの中身を、なくしてしまう書き込みか
    function overwrites(c, n) {
      if (!/^(?:set-content|out-file|export-csv|export-clixml|tee-object|invoke-webrequest|invoke-restmethod)$/.test(n) || has(c, 'Append') || has(c, 'NoClobber')) return false;
      const to = /^invoke-/.test(n) ? val(c, 'OutFile') : val(c, 'Path', 'LiteralPath', 'FilePath');
      if (!to) return false;
      const t = text(to) || '';
      return !/^(?:env|variable|alias|function|HK\w+):|^(?:nul|\$null)$/i.test(t);
    }
    // あとで動くものの注意。まだ動いていないことを書き添える
    function later(run, x) {
      if (run) for (const w of run.inner.warnings) if (w.level !== 'pitfall') add(w.level, x, `${w.text}（登録したタスクが動いたときの注意です）`);
    }
    // 文字列で渡したコマンドの中身の注意も、いっしょに出す
    function inner(c, x) {
      const run = root.CmdletShellCall.ofText(c, a);
      if (!run) return false;
      for (const w of run.inner.warnings) add(w.level, x, w.text);
      return true;
    }
    // パイプで渡ってくるものが、フォルダーの中をたどって集めた、絞り込んでいないものか
    function source(c, name) {
      const list = c.pipe.elems.slice(0, c.at).map((e) => a.byNode.get(e));
      const from = list.findIndex((k) => k && k.name === name);
      return from < 0 || list.slice(from + 1).some((k) => !k || !/^(?:Sort-Object|Select-Object)$/.test(k.name) || k.bind.get('First') || k.bind.get('Last') || k.bind.get('Skip')) ? null : list[from];
    }
    // ForEach-Object { } の中なら、その ForEach-Object に渡ってくるものを見る
    function up(c, v) {
      const at = v ? c.parent : c;
      if (v && !(at && at.name === 'ForEach-Object' && at.piped && /^\$(?:_|PSItem)(?:\.(?:FullName|PSPath))?$/i.test(a.textOf(v)))) return false;
      const g = at.piped && source(at, 'Get-ChildItem');
      return Boolean(g && has(g, 'Recurse') && !['Filter', 'Include', 'Exclude', 'Depth'].some((k) => g.bind.get(k)) && !/[*?[].*\.\w|\*\w|\w\*/.test(text(val(g, 'Path')) || ''));
    }
    function more(c, n, x) {
      const path = text(val(c, 'Path', 'LiteralPath')) || '';
      const admin = (v) => /^(?:Administrators|S-1-5-32-544)$/i.test(text(v) || '');
      if (n === 'clear-content') add('caution', x, `ファイルの中身が空になり、元に戻せません`);
      if (n === 'clear-item' && HIVE.test(path)) add('caution', x, `レジストリのキーの中の値が、すべて消えます。元に戻せません。先に ${q('reg export')} でバックアップを取ると安心です`);
      if (n === 'new-item' && has(c, 'Force')) {
        if (HIVE.test(path)) add('caution', x, `同じ名前のキーがあると、中の値を消して作り直します。元に戻せません`);
        else if (!/^(?:directory|junction|symboliclink|hardlink)$/i.test(text(val(c, 'ItemType')) || '') && !c.builtIn) add('caution', x, `同じ名前のファイルがあると、中身が消えます。元に戻せません`);
      }
      if (n === 'set-service' && /^disabled$/i.test(text(val(c, 'StartupType')) || '')) add('caution', x, HALT);
      if ((n === 'new-scheduledtasktrigger' || n === 'new-jobtrigger') && (has(c, 'AtLogOn') || has(c, 'AtStartup'))) add('caution', x, LATER);
      // 書かなければ、外からの通信を通す規則になる
      if (n === 'new-netfirewallrule' && !/^outbound$/i.test(text(val(c, 'Direction')) || '') && !/^(?:block|notconfigured)$/i.test(text(val(c, 'Action')) || '') && !/^false$/i.test(text(val(c, 'Enabled')) || '') && /^(?:any)?$/i.test(val(c, 'RemoteAddress') ? text(val(c, 'RemoteAddress')) || '…' : '')) add('caution', x, OPEN);
      if (n === 'enable-psremoting') add('caution', x, 'ほかのパソコンから、このパソコンを操作できるようになります。ファイアウォールの設定も変わります');
      if (n === 'add-localgroupmember' && (admin(val(c, 'Group')) || admin(val(c, 'SID')))) add('caution', x, '管理者の権限を渡します。パソコンのすべてを変えられるようになるので、相手が合っているかを確かめてください');
      if (/^disable-windowsoptionalfeature$|^uninstall-windowsfeature$/.test(n)) add('caution', x, 'その機能を使っているアプリが動かなくなることがあります。戻すときは、有効にし直して、再起動が要ることもあります');
      if (/^(?:uninstall-package|remove-appxpackage)$/.test(n) || (n === 'remove-appxprovisionedpackage' && has(c, 'AllUsers'))) add('caution', x, GONE);
      if (/^(?:remove-ciminstance|remove-wmiobject|remove-netipaddress|remove-netroute)$/.test(n)) add('caution', x, /^remove-net/.test(n) ? 'ネットワークにつながらなくなることがあります。先に今の設定をメモしておくと安心です' : `消したものは、元に戻せません`);
    }
    function same(c, name, x) {
      if (!name) return;
      const read = r.commands.find((k) => k.pipe === c.pipe && k.at < c.at && /^(?:Get-Content|Import-Csv)$/.test(k.name) && (text(val(k, 'Path', 'LiteralPath')) || '').toLowerCase() === name.toLowerCase());
      if (read && c.bind && (c.name === 'Add-Content' || has(c, 'Append'))) add('danger', x, `読んでいるのと同じファイル ${q(name)} に書き足そうとしています。書き足した分もまた読むので、終わらずにファイルが大きくなり続けることがあります。${q(`(${a.textOf(read.node)})`)} のように ${q('( )')} で囲むと、すべて読み終えてから書き足します`);
      else if (read) add('danger', x, `読んでいるのと同じファイル ${q(name)} に書き込もうとしています。エラーになるか、中身が空になります。${q(`(${a.textOf(read.node)})`)} のように ${q('( )')} で囲むと、すべて読み終えてから書き込みます`);
    }

    // powershell -Command "…" の "…" か。中の変数の書き方は、native で別に案内する
    const inShellCall = (x) => a.commands.some((c) => c.kind === 'native' && c.node.args.includes(x) && (root.CmdletShellCall.of(c, a) || {}).lost);

    // bash などに渡す 1 語。中身が決まらないものは、lost
    function shellWord(y) {
      const t = a.guess(y);
      const raw = a.textOf(y);
      const whole = /^(["'])[\s\S]*\1$/.test(raw);
      const other = !/^(?:string|number|param|dashdash|array)$/.test(y.type);
      return { text: t ?? (whole ? raw.slice(1, -1) : raw), quoted: whole || other, lost: t === null && other };
    }
    // パイプで前から渡ってくるもの。said は決まっている文字、unsaid は分からないか、net はインターネットから取ってきたものか
    function received(c) {
      const [first] = c.pipe.elems;
      const said = c.at === 1 && first.type === 'cmdexpr' ? a.guess(first.expr) : null;
      const from = c.pipe.elems.slice(0, c.at).map((e) => a.byNode.get(e)).find(Boolean);
      const known = typeof said === 'string';
      return { said: known ? [said] : [], unsaid: !known, far: Boolean(from) && /^(?:nc|ncat)(?:\.exe)?$/i.test(from.name), net: Boolean(from) && (/^wsl(?:\.exe)?$/i.test(from.name) && /\b(?:curl|wget)\s/.test(a.textOf(from.node)) || /^(?:invoke-webrequest|invoke-restmethod|curl(?:\.exe)?|wget(?:\.exe)?)$/i.test(from.name)) };
    }
    // wsl に渡す 1 語。$c に入れた 'rm -rf a' は、1 語のまま渡る
    function wslWord(y, k) {
      const t = y.type === 'string' ? null : a.guess(y);
      return t === null || t === undefined ? a.textOf(y) : k && y.type === 'var' && /\s/.test(t) ? `'${t.replace(/'/g, "'\\''")}'` : t;
    }
    function native(c) {
      const words = c.node.args.length ? src.slice(c.node.args[0].start, c.node.args[c.node.args.length - 1].end) : '';
      const n = c.native.name;
      const x = c.node;
      const other = root.CmdletShellCall.of(c, a);
      if (other && other.inner) for (const w of other.inner.warnings) add(w.level, x, w.text);
      if (other && other.warnings) for (const w of other.warnings) add(w.level, w.at || x, w.text);
      const list = c.node.args.map(shellWord);
      // パイプで受け取る文字
      const before = c.at > 0 ? received(c) : null;
      if (other && other.stdin) {
        if (before && before.net) add('danger', x, 'インターネットから受け取ったものを、中身を見ずにそのまま動かします。先にファイルに保存して、中身を読んでから動かすと安全です');
        else add('caution', x, '受け取った文字を、そのままコマンドとして動かします。先に中身を読んで、確かめてから動かします');
      }
      if (other && other.vague) {
        const { node, near } = other.vague;
        const name = q(`-${node.name}`);
        const list = near.map((t) => q(`-${t}`)).join('、');
        add('pitfall', node, near.length > 1 ? `${name} だけでは、どれか決まらず、動きません（${list}）` : near.length ? `${name} は短すぎて、動きません。${list} と書きます` : `${q(c.name)} に ${name} という引数はなく、このままでは動きません`);
      }
      if (other && other.encoded) add('caution', x, '何をするかが見た目では分からない書き方です。出どころの分からないものは、動かす前に中身を確かめます');
      if (other && other.lost) add('pitfall', x, `${q('" "')} の中の ${q(other.lost[0])} は、渡す前に、今の PowerShell での値（ふつうは空）に置き換わります。${q("' '")} で囲むか、${q('{ }')} で書きます`);
      if (c.alias5) add('pitfall', c.nameNode, `Windows PowerShell 5.1 では、${q(c.name)} は ${q(c.alias5)} の別名なので、この書き方では動きません。${q(`${c.name}.exe`)} と書くと、5.1 でも 7 でも同じように動きます`);
      for (const w of nativeRules(n, n === 'wsl' ? c.node.args.map(wslWord).join(' ') : words, list, before)) add(w.level, x, w.text);
      // schtasks /create /tr "…" の、タスクで動かすもの
      if (n === 'schtasks' && /[/-]create\b/i.test(words)) {
        const k = c.node.args.findIndex((y) => /^[/-]tr$/i.test(a.textOf(y)));
        const line = k >= 0 && c.node.args[k + 1] && a.guess(c.node.args[k + 1]);
        if (line) later(root.CmdletShellCall.task(line.replace(/\\"/g, '"')), x);
      }
      if (n === 'winget' && /^(?:install|add|upgrade|update)\s+\S/i.test(words) && !/--accept-package-agreements/i.test(words)) add('pitfall', x, `使うための条件があるアプリや、はじめて使うときは、同意するかを聞かれて、そこで止まります。聞かれずに進めるなら、条件を読んだうえで ${q('--accept-package-agreements --accept-source-agreements')} を付けます`);
      if (n === 'wmic') add('pitfall', x, `新しい Windows には入っていないことがあります。${q('Get-CimInstance')} で同じことができます`);
    }

    // 思ったとおりに動かないかもしれない書き方
    function style(c, n) {
      const x = c.node;
      const next = c.pipe.elems[c.at + 1];
      const nc = next && a.byNode.get(next);
      if (/^format-(?:table|list|wide|custom)$/.test(n) && nc && !/^(?:Out-(?:File|String|Host|Printer|Default|Null)|Tee-Object)$/.test(nc.name)) add('pitfall', x, `${q(c.name)} の結果は、表示用のデータに変わっているので、${q(nc.name || 'あとのコマンド')} では正しく使えません。項目を選ぶだけなら ${q('Select-Object')} を使います`);
      if (/^write-(?:host|output)$/.test(n)) {
        const plus = c.node.args.find((y) => y.type === 'string' && y.kind === 'bare' && y.value === '+');
        if (plus) add('pitfall', plus, `この ${q('+')} は足し算やつなぎにはならず、${q('+')} という文字のまま出ます。つないで出すなら、全体を ${q('( )')} で囲みます`);
      }
      if (n === 'write-host' && nc && c.last === false) add('pitfall', x, `${q('Write-Host')} は画面に出すだけで、次には何も渡しません。渡すなら ${q('Write-Output')} を使います`);
      if (n === 'get-childitem' && (c.bind.get('Include') || c.bind.get('Exclude')) && c.bind.get('Include') && !has(c, 'Recurse') && !/\*/.test(text(val(c, 'Path')) || '')) add('pitfall', x, `${q('-Include')} は、${q('-Recurse')} を付けるか、場所の終わりに ${q('\\*')} を書かないと、何も見つけません。${q('-Filter')} なら、そのままで絞り込めます`);
      if (n === 'get-childitem' && has(c, 'File') && has(c, 'Directory')) add('pitfall', x, `${q('-File')} と ${q('-Directory')} をいっしょに付けると、どちらにも合うものがなく、何も出ません。両方を出すなら、どちらも付けません`);
      if (n === 'where-object') {
        // CSV から読んだ値は文字列なので、数と比べても文字の順になる
        const from = c.pipe.elems.slice(0, c.at).map((e) => a.byNode.get(e)).filter((k) => k && !/^(?:Where-Object|Sort-Object|Select-Object)$/.test(k.name)).pop();
        if (from && /^(?:Import-Csv|ConvertFrom-Csv)$/.test(from.name)) {
          const num = (v) => v && v.type === 'number';
          const warn = (at, op, name) => add('pitfall', at, `CSV から読んだ値は文字列なので、${q(`-${op}`)} は数ではなく、文字の順で比べます（${q('9')} は ${q('10')} より大きくなる）。数として比べるなら ${q(`{ [int]$_.${name} -${op} … }`)} のように書きます`);
          const f = c.bind.get('FilterScript');
          const p = c.bind.get('Property');
          const o = c.bind.bound.find((b) => b.param && /^(?:GT|GE|LT|LE)$/i.test(b.param.name));
          if (p && o && c.bind.get('Value') && num(c.bind.get('Value').value)) warn(x, o.param.name.toLowerCase(), text(p.value) || '項目');
          else if (f && f.value) walk(f.value, (y) => { if (y.type === 'binary' && /^[ic]?(?:gt|ge|lt|le)$/i.test(y.op) && y.left.type === 'member' && P.isIt(y.left.target) && num(only(y.right) || y.right)) warn(y, y.op.toLowerCase(), y.left.name.value || '項目'); });
        }
        const f = c.bind.get('FilterScript');
        const y = f && f.value && f.value.type === 'scriptblock' ? only(f.value.body) : null;
        if (f && f.value && f.value.type === 'scriptblock' && !/\$(?:_|PSItem)\b/i.test(a.textOf(f.value))) {
          const e = f.value.body.body[0];
          if (e && e.type === 'pipeline' && e.elems[0].type === 'command') add('pitfall', f.value, `項目の名前の前に ${q('$_.')} が要ります。${q(`$_.${a.textOf(e.elems[0].name || e.elems[0])}`)} のように書きます`);
        }
        if (y && y.type === 'array') add('pitfall', f.value, '条件の中の「,」は、「かつ」の意味にはなりません。-and でつなぎます');
      }
      if (c.alias && c.alias.only === '5' && /^(?:trcm|npssc|ipsn|epsn)$/i.test(c.word)) add('pitfall', c.nameNode, `${q(c.word)} という別名は、Windows PowerShell 5.1 だけにあります。PowerShell 7 では ${q(c.name)} と書きます`);
      if (c.alias && c.alias.only === '5' && /^(?:curl|wget|sc|sort)$/i.test(c.word)) add('pitfall', c.nameNode, c.word.toLowerCase() === 'sc' ? `Windows PowerShell 5.1 では ${q('Set-Content')} の別名、PowerShell 7 ではサービスを調べる ${q('sc.exe')} になります` : `Windows PowerShell 5.1 では ${q(c.name)} の別名ですが、PowerShell 7 では本物の ${q(`${c.word}.exe`)} が動きます。引数の書き方が違うので、どちらかを名前で書くと確かです`);
      if (/^get-(?:wmiobject|ciminstance)$/.test(n) && /^win32_product$/i.test(text(val(c, 'ClassName', 'Class')) || '')) add('caution', x, `${q('Win32_Product')} は、調べるだけで、入っているアプリの確認と修復が始まることがあり、時間もかかります。アプリの一覧を見るだけなら、レジストリの ${q('Uninstall')} のキーか ${q('Get-Package')} を使います`);
      // 文字コードの名前の、5.1 と 7 での違い
      const coded = c.bind.bound.find((b) => b.param && b.param.kind === 'e' && b.value && literal(b.value) !== null);
      if (coded && c.spec.five && c.spec.seven) {
        const v = literal(coded.value);
        if (coded.value.type === 'string' && /^\d+$/.test(v)) add('pitfall', coded.arg || x, `文字コードの番号は、引用符で囲まずに ${q(`-Encoding ${v}`)} と書きます。囲むとエラーになります`);
        if (root.CmdletBind.ENCODINGS7.slice(0, 3).some((e) => e.toLowerCase() === v.toLowerCase()) || root.CmdletBind.ENCODING_NAME.test(v)) add('pitfall', coded.arg || x, `文字コードの ${q(v)} は、PowerShell 7 だけで使えます。Windows PowerShell 5.1 ではエラーになります${/^utf8bom$/i.test(v) ? `。5.1 では ${q('UTF8')} と書くと、同じ BOM 付きの UTF-8 になります` : ''}`);
        if (/^default$/i.test(v)) add('pitfall', coded.arg || x, `文字コードの ${q('Default')} は、Windows PowerShell 5.1 では Shift_JIS、PowerShell 7 では UTF-8 になります`);
        if (/^byte$/i.test(v)) add('pitfall', coded.arg || x, `文字コードの ${q('Byte')} は、Windows PowerShell 5.1 だけで使えます。PowerShell 7 では ${q('-AsByteStream')} と書きます`);
      }
      // 5.1 での文字コード
      const appends = has(c, 'Append') || n === 'add-content';
      const csv = /\.csv$/i.test(text(val(c, 'Path', 'FilePath', 'LiteralPath')) || '');
      if (coded && csv && /^utf8(?:NoBOM)?$/i.test(literal(coded.value)) && /^(?:export-csv|set-content|out-file)$/.test(n) && !appends) add('pitfall', coded.arg || x, `PowerShell 7 では BOM が付かないので、Excel で開くと日本語が文字化けすることがあります。Excel で開くなら、7 では ${q('utf8BOM')} と書きます`);
      if (/^(?:set-content|add-content|out-file|export-csv|get-content|import-csv)$/.test(n) && !c.bind.get('Encoding') && !/^(?:env|variable|alias|function):/i.test(text(val(c, 'Path', 'LiteralPath')) || '')) {
        const enc = { 'out-file': 'UTF-16', 'set-content': 'Shift_JIS', 'add-content': 'Shift_JIS', 'export-csv': 'ASCII（日本語は「?」になる）', 'get-content': 'Shift_JIS', 'import-csv': 'UTF-8' }[n];
        if (n === 'import-csv') add('pitfall', x, `UTF-8 のファイルとして読みます。Excel で保存した CSV などの Shift_JIS のファイルは文字化けするので、Windows PowerShell 5.1 では ${q('-Encoding Default')}、PowerShell 7 では ${q('-Encoding 932')} を付けます`);
        else if (appends) add('pitfall', x, `書き足す文字コードは、${n === 'export-csv' ? '' : `PowerShell 7 では UTF-8、Windows PowerShell 5.1 では ${n === 'add-content' ? 'Shift_JIS' : 'UTF-16'} です`}${n === 'export-csv' ? 'UTF-8 です' : ''}${n === 'out-file' ? '' : '（BOM のあるファイルなら、それに合わせます）'}。もとのファイルと違うと文字化けするので、${q('-Encoding')} で同じものを書きます`);
        else if (n === 'export-csv') add('pitfall', x, `Windows PowerShell 5.1 では、日本語が「?」になります。${q('-Encoding UTF8')} を付けると、日本語も書けます`);
        else if (n === 'get-content') { if (/[^\x00-\x7f]/.test(src)) add('pitfall', x, `Windows PowerShell 5.1 では、${enc} として読みます。UTF-8 のファイルなら ${q('-Encoding UTF8')} を付けないと、日本語が文字化けします`); } else add('pitfall', x, `書き込む文字コードは、PowerShell 7 では UTF-8、Windows PowerShell 5.1 では ${enc} です。そろえるなら ${q('-Encoding UTF8')} を付けます`);
      }
      if (n === 'export-csv' && !has(c, 'NoTypeInformation')) add('pitfall', x, `Windows PowerShell 5.1 では、1 行目に型の名前（${q('#TYPE …')}）が入ります。要らなければ ${q('-NoTypeInformation')} を付けます`);
      if (n === 'select-object' && c.bind.get('Property') && nc && /^(?:Stop|Remove|Restart)-/.test(nc.name)) add('pitfall', x, '項目だけを取り出した結果は、もとのプロセスやファイルそのものではないので、次のコマンドで使えないことがあります。操作のあとに取り出します');
      if (c.spec.seven && !c.spec.five && a.core(c)) add('pitfall', c.nameNode, `${q(c.name)} は PowerShell 7 だけのコマンドです。Windows PowerShell 5.1 では動きません`);
      if (c.spec.five && !c.spec.seven && a.core(c)) add('pitfall', c.nameNode, `${q(c.name)} は Windows PowerShell 5.1 だけのコマンドです。PowerShell 7 にはありません${{ 'Get-WmiObject': '。Get-CimInstance を使います', 'Get-EventLog': '。Get-WinEvent を使います', 'Invoke-WmiMethod': '。Invoke-CimMethod を使います' }[c.name] || ''}`);
      for (const b of c.bind.bound) if (b.param && b.param.only === '7' && c.spec.five && a.core(c) && !a.both(b.param, c)) add('pitfall', b.arg, `${q(`-${b.param.name}`)} は PowerShell 7 だけで使えます。Windows PowerShell 5.1 ではエラーになります`);
      for (const b of c.bind.bound) if (b.param && b.param.only === '5' && b.node && c.spec.seven && a.core(c) && !a.both(b.param, c)) add('pitfall', b.arg, `${q(`-${b.param.name}`)} は Windows PowerShell 5.1 だけで使えます。PowerShell 7 ではエラーになります`);
      if (c.bind.need.length && !c.piped && !c.help) {
        const need = c.bind.need.filter((p) => p.name !== 'InputObject' && (n !== 'new-item' || p.name === 'Path')).map((p) => q(`-${p.name}`));
        if (need.length && !c.bind.unknown.length) add('pitfall', x, `${need.join('、')} を書いていないので、動かすと入力を求められます`, { need: true });
      }
    }

    for (const c of a.commands) {
      const first = c.node.args[0];
      if (c.nameNode && first && first.type === 'paren' && first.start === c.nameNode.end && (c.kind === 'function' || c.kind === 'cmdlet')) add('pitfall', first, `PowerShell では、コマンドの引数を ${q('( )')} で囲みません。${only(first.inner) && only(first.inner).type === 'array' ? `${q('( , )')} は、1 つの配列として渡ります。` : ''}${q(`${c.word} 値1 値2`)} のように、空白で区切って並べます`);
    }

    // [scriptblock] を付けて受け取った変数か
    const blockParam = (v) => new RegExp(`\\[scriptblock\\]\\s*\\$${v.name}\\b`, 'i').test(src);
    // すべてのプロセスを止める形と、.NET で消す形
    const everything = (c) => { const g = c.piped && source(c, 'Get-Process'); return Boolean(g && !g.node.args.length); };
    const KILL = ['すべてのプロセスを止めようとします。Windows が動かなくなり、保存していない作業も消えます', 'そのアプリで保存していない作業は消えます'];
    for (const c of a.commands) {
      const m = c.name === 'ForEach-Object' && c.bind.get('MemberName');
      if (m && /^delete$/i.test(text(m.value) || '') && c.piped) add('caution', c.node, '消したものはごみ箱に入らず、元に戻せません');
      if ((c.kind === 'file' || c.kind === 'dynamic') && root.CmdletShellCall.SCRIPT.test(c.name || (c.nameNode && a.textOf(c.nameNode).replace(/["']$/, '')) || '')) add('caution', c.node, HIDDEN);
      // 何が動くか、書いてあるものからは分からない形。{ } を入れた変数は除く
      const v = c.nameNode && bare(c.nameNode);
      if ((c.kind === 'dynamic' || c.vague) && v && v.type === 'var' && c.node.inv === '&' && !a.stores.has(v.name.toLowerCase()) && !blockParam(v)) add('caution', c.node, `${q(a.textOf(c.nameNode))} に何が入っているかで、動くコマンドが変わります。中身を確かめてから動かします`);
      if (m && /^kill$/i.test(text(m.value) || '')) add(everything(c) ? 'danger' : 'caution', c.node, KILL[everything(c) ? 0 : 1]);
      if (c.early) add('pitfall', c.nameNode, `関数 ${q(c.name)} は、作るより前では使えません。${q('function')} を、呼び出すより上に書きます`);
      const b = c.bind && c.bind.bound.find((k) => k.param && k.param.kind === '' && k.param.name !== 'InputObject' && k.value && bare(k.value) && bare(k.value).type === 'hash');
      if (b && b.param.kind === '') add('pitfall', b.value, `${q('@{ }')} は、ここでは 1 つの値として渡ります。引数をまとめて渡すなら、変数に入れてから ${q(`${c.word} @変数の名前`)} と書きます`);
    }
    walk(a.ast, (x) => {
      if (x.type !== 'call' || x.name.type !== 'string') return;
      const name = x.name.value.toLowerCase();
      const type = x.static && x.target.type === 'type' ? x.target.name.replace(/^System\./i, '').toLowerCase() : '';
      if (type === 'io.directory' && name === 'delete' && a.truth({ value: x.args[1] || { type: 'var', name: 'false', scope: '' } }) !== false) add('danger', x, 'フォルダーを、中のものごと消します。ごみ箱には入らず、元に戻せません');
      else if (opened(P.openingOf(x), x)) return;
      else if (!type && name === 'createtext' && !x.args.length) add('caution', x, OVER);
      else if (type === 'io.file' && (/^(?:writeall\w+|create|createtext)$/.test(name) || (/^(?:copy|move)$/.test(name) && x.args[2] && a.truth({ value: x.args[2] }) !== false))) add('caution', x, OVER);
      else if (/^io\.(?:file|directory)$/.test(type) && name === 'delete') add('caution', x, '消したものはごみ箱に入らず、元に戻せません');
      if (!type && name === 'kill' && !x.args.length) {
        const c = a.commands.find((k) => k.name === 'ForEach-Object' && k.start <= x.start && x.end <= k.end && P.isIt(x.target));
        const every = Boolean(c && everything(c));
        add(every ? 'danger' : 'caution', x, KILL[every ? 0 : 1]);
      }
    });

    // 名前がもうあるのに足す所と、写せないものを写す所。エラーになって、何も変わらない
    for (const { at, name, ordered } of a.clashes()) {
      const v = at.type === 'assign' ? at.left : at.target;
      if (ordered) add('pitfall', at, `${q('[ordered]')} のものには ${q('Clone()')} がなく、エラーになって、${q(a.textOf(v))} は変わりません。写すなら ${q(`[ordered]@{} + ${a.textOf(at.right).replace(/\.Clone\(\)$/i, '')}`)} と書きます`);
      else if (at.type === 'assign' && at.op === '=') add('pitfall', at, `つなぐものの両方に ${q(name)} があるので、エラーになって、${q(a.textOf(v))} は変わりません。先に片方から取り除くか、写しを作ってから 1 つずつ入れます`);
      else add('pitfall', at, `${q(a.textOf(v))} には ${q(name)} がもう入っているので、エラーになって、何も変わりません。値を変えるなら ${q(`${a.textOf(v)}['${name}'] = …`)} と書きます`);
    }

    const mistaken = new Set(); // 「より大きい」のつもりで書いた >
    let coding = false;
    walk(a.ast, (x) => {
      if (x.type === 'binary') {
        const op = base(x.op);
        const l = bare(x.left);
        const rr = bare(x.right);
        // -shl と -shr は、公式の優先順位の表では比較より後だが、実際には同じ強さで、左から順に計算する
        const under = x.left.type === 'binary' ? base(x.left.op) : '';
        const SHIFT = /^sh[lr]$/;
        const SAME = /^(?:eq|ne|gt|ge|lt|le|(?:not)?(?:like|match|contains|in)|is|isnot|replace|split|join|as)$/;
        if ((SHIFT.test(op) && SAME.test(under)) || (SAME.test(op) && SHIFT.test(under))) add('pitfall', x, `${q(`-${under}`)} と ${q(`-${op}`)} は同じ強さなので、左から順に、${q(`(${a.textOf(x.left)})`)} を先に計算します。公式の優先順位の表とは違う動きなので、${q('( )')} を付けて書くほうが確かです`);
        if ((op === 'eq' || op === 'ne') && isVar(rr, /^null$/i) && l.type === 'var' && !isVar(l, /^(?:_|psitem|null|true|false)$/i)) add('pitfall', x, `${q('$null')} は左に書くほうが確かです（${q(`$null -${op} ${a.textOf(x.left)}`)}）。右に書くと、左が配列のときに、比べる代わりに絞り込みになります`);
        if (/^(?:not)?contains$/.test(op) && l.type === 'string') add('pitfall', x, `${q(`-${x.op}`)} は、配列の中に同じものがあるかを調べます。文字列の一部を探すなら ${q('-like "*文字*"')} か ${q('-match')} を使います`);
        if (/^(?:not)?like$/.test(op) && rr.type === 'string' && !(rr.parts || []).some((p) => p.type !== 'text') && !/[*?[]/.test(rr.value)) add('pitfall', x, `${q(`-${x.op}`)} の右に ${q('*')} がないので、全体が同じときだけ合います。一部を探すなら ${q(`"*${rr.value}*"`)} と書きます`);
      }
      if (x.type === 'cmdexpr' && x.redirs.length && cond(x)) x.redirs.forEach((r) => mistaken.add(r));
      if (x.type === 'cmdexpr' && x.redirs.length && cond(x)) add('pitfall', x, `${q('>')} は「より大きい」ではなく、ファイルへの書き込みになります。大きさを比べるなら ${q(x.redirs[0].op === '<' ? '-lt' : '-gt')} を使います`);
      if (x.type === 'binary' && x.op === '..' && [x.left, x.right].every((v) => /^\D$/.test(literal(v) || ''))) add('pitfall', x, `${q('..')} で文字を並べられるのは、PowerShell 7 だけです。Windows PowerShell 5.1 ではエラーになります`);
      if (x.type === 'var' && /[^?]\?$/.test(x.name) && !/^\$\{/.test(a.textOf(x)) && /^(?:\.[A-Za-z_]|\[)/.test(src.slice(x.end))) add('pitfall', x, `${q(a.textOf(x))} までが変数の名前として読まれます。空かもしれない値の項目を取り出すなら、${q(`\${${x.name.slice(0, -1)}}?${src[x.end]}…`)} のように ${q('{ }')} で囲みます`);
      if (x.type === 'string' && x.kind === 'double' && x.parts && !inShellCall(x)) {
        x.parts.forEach((p, k) => {
          const t = x.parts[k + 1];
          const m = p.type === 'var' && t && t.type === 'text' && /^(\.[A-Za-z]\w*|\[[^\]]+\])/.exec(t.value);
          if (!m || /^\$\{/.test(a.textOf(p)) || /^(?:\.\w+)*\.(?:txt|log|csv|json|xml|ps1|psm1|zip|bak|html?|js|css|md|exe|dll|msi|jpe?g|png|gif|pdf|xlsx?|docx?|pptx?|ini|conf|ya?ml|sql|bat|cmd|old|tmp|dat|db|psd1|ps1xml|evtx|etl|reg|inf|vbs|msc|lnk|cs|java|jar|class|py|rb|go|sh|iso|vhdx?|cab|msu|cer|crt|pfx|pem|key|rtf|svg|ico|mp[34]|wav|tar|gz|7z|rar|out|err|lock|config|cfg|env|toml|xsd|xslt?|nupkg|csproj|sln|dmp|bin|part|new|orig|local|com|net|org|jp|co|io)$/i.test(/^(?:\.\w+)*/.exec(t.value)[0])) return;
          const v = a.textOf(p);
          add('pitfall', { start: p.start, end: p.end + m[1].length }, `文字列の中では ${q(v)} だけが値に置き換わり、${q(m[1])} は文字のまま残ります。項目の値を入れるなら ${q(`$(${v}${m[1]})`)} と書きます`, { fix: 'sub' });
        });
      }
      // 文字コードの説明は、何か所に書いてあっても 1 回だけにする
      if (x.type === 'redir' && /^>>?$/.test(x.op) && !x.from && x.target && !coding && !isVar(bare(x.target), /^null$/i) && !mistaken.has(x)) {
        coding = true;
        add('pitfall', x, `${q(x.op)} で書くと、Windows PowerShell 5.1 では UTF-16 になります（PowerShell 7 では UTF-8）。そろえるなら、${q(x.op === '>' ? '| Set-Content' : '| Add-Content')} に ${q('-Encoding UTF8')} を付けて書きます`);
      }
      if (x.type === 'redir' && x.op === '>' && x.target && !(isVar(bare(x.target), /^null$/i)) && !mistaken.has(x)) add('caution', x, OVER);
      if (x.type === 'redir' && x.op === '>' && !(isVar(bare(x.target), /^null$/i))) {
        const p = a.commands.find((c) => c.node.redirs.includes(x));
        if (p) same({ pipe: p.pipe, at: p.at + 1 }, text(x.target), x);
      }
    });
    // 手前で取ってきたファイルを、そのまま動かすもの。中身が分からないことの注意の代わりに出す
    function fromNet() {
      const keyOf = (t) => (t ? t.replace(/^(["'])([\s\S]*)\1$/, '$2').replace(/\//g, '\\').replace(/^\.\\/, '').toLowerCase() : '');
      const say = (v) => (v ? a.guess(v) ?? text(v) ?? a.textOf(v) : '');
      const last = (url) => (/^https?:\/\//i.test(url) ? url.replace(/[?#].*$/, '').replace(/^.*\//, '') : '');
      const got = []; // { key, at, dir }
      const keep = (name, at, dir = false) => { if (keyOf(name)) got.push({ key: keyOf(name), at, dir }); };
      const words = (c) => c.node.args.map(say);
      for (const c of a.commands) {
        const n = c.name.toLowerCase();
        if (/^invoke-(?:webrequest|restmethod)$/.test(n) && c.bind) keep(say(val(c, 'OutFile')), c.node.end);
        else if (n === 'start-bitstransfer') keep(val(c, 'Destination') ? say(val(c, 'Destination')) : last(say(val(c, 'Source'))), c.node.end);
        else if (c.kind === 'native') keep(netCopy(c.native.name, words(c).join(' ')), c.node.end);
        // 取ってきた zip を展開した所
        else if (n === 'expand-archive' && got.some((g) => g.at <= c.node.start && !g.dir && g.key === keyOf(say(val(c, 'Path', 'LiteralPath'))))) keep(val(c, 'DestinationPath') ? say(val(c, 'DestinationPath')) : say(val(c, 'Path', 'LiteralPath')).replace(/\.zip$/i, ''), c.node.end, true);
      }
      walk(a.ast, (x) => { if (Array.isArray(x.args) && x.name && /^downloadfile(?:async|taskasync)?$/i.test(x.name.value || '') && x.args[1]) keep(say(x.args[1]), x.end); });
      if (!got.length) return;
      const from = (t, at) => { const k = keyOf(t); return Boolean(k) && got.some((g) => g.at <= at && (g.dir ? k.startsWith(`${g.key}\\`) : g.key === k)); };
      for (const c of a.commands) {
        const n = c.name.toLowerCase();
        const list = [];
        if (c.nameNode && !/^(?:cmdlet|function|block)$/.test(c.kind)) list.push(say(c.nameNode));
        if (/^(?:start-process|invoke-command|start-job)$/.test(n)) list.push(say(val(c, 'FilePath')));
        if (/^(?:invoke-item|add-appxpackage)$/.test(n)) list.push(say(val(c, 'Path', 'LiteralPath')));
        if (n === 'import-module') list.push(say(val(c, 'Name')));
        if (c.kind === 'native' && /^(?:cmd|powershell|pwsh|bash|sh|wsl|python3?|py|node|perl|ruby|[wc]script|mshta|msiexec|regsvr32|rundll32)$/.test(c.native.name)) list.push(...words(c));
        const hit = list.find((t) => t && from(t, c.node.start));
        if (!hit) continue;
        for (let k = out.length - 1; k >= 0; k--) if ((out[k].text === HIDDEN || /に何が入っているかで、動くコマンドが変わります/.test(out[k].text)) && out[k].start >= c.node.start && out[k].end <= c.node.end) out.splice(k, 1);
        add('caution', c.node, /\.(?:exe|msi|msix\w*|appx\w*|dll|scr|com|cpl)$/i.test(hit) ? APP_FROM_NET : FROM_NET);
      }
    }
    // 条件の中に書いてあるか
    function cond(e) {
      let hit = false;
      walk(a.ast, (x) => {
        const list = x.type === 'if' ? x.clauses.map((c) => c.cond.inner) : x.type === 'while' || x.type === 'dowhile' ? [x.cond.inner || x.cond] : [];
        if (list.some((p) => p && p.type === 'pipeline' && p.elems.includes(e))) hit = true;
        if (x.type === 'command') { const c = a.byNode.get(x); const f = c && c.name === 'Where-Object' && c.bind.get('FilterScript'); if (f && f.value && f.value.type === 'scriptblock' && f.value.body.body.some((s) => s.type === 'pipeline' && s.elems.includes(e))) hit = true; }
      });
      return hit;
    }
    // 値を変えられない変数
    walk(a.ast, (x) => {
      const names = x.type === 'assign' ? (x.left.type === 'array' ? x.left.items : [x.left]) : x.type === 'foreach' || x.type === 'parameter' ? [x.name] : [];
      for (let v of names) {
        while (v && v.type === 'cast') v = v.child;
        if (!v || v.type !== 'var' || v.scope) continue;
        if (/^(?:home|pid|host|pshome|shellid|executioncontext|true|false|psversiontable|psculture|psuiculture)$/i.test(v.name)) { add('danger', v, `${q(`$${v.name}`)} は PowerShell がはじめから使っている変数で、中身を変えられません。ここでエラーになります。別の名前にします`); out[out.length - 1].idle = true; }
        else if (/^(?:psedition|iswindows|islinux|ismacos|iscoreclr|enabledexperimentalfeatures)$/i.test(v.name)) add('pitfall', v, `${q(`$${v.name}`)} は、PowerShell 7 でははじめからある変数で、中身を変えられず、エラーになります。別の名前にします`);
        else if (/^(?:input|args|matches|event|sender|this|_|psitem|error)$/i.test(v.name) && x.type !== 'parameter') add('pitfall', v, `${q(`$${v.name}`)} は PowerShell が自動で値を入れる変数なので、入れた値が途中で変わったり、使えなかったりします。別の名前にすると確かです`);
      }
    });
    // if ($x = 1)
    walk(a.ast, (x) => {
      if (x.type !== 'if') return;
      for (const c of x.clauses) { const p = c.cond.inner; if (p && p.type === 'assign' && p.op === '=' && p.right.type === 'pipeline' && only(p.right) && literal(only(p.right)) !== null) add('pitfall', p, `${q('=')} は、比べるのではなく、値を入れる記号です。比べるなら ${q('-eq')} を使います`); }
    });
    fromNet();
    for (const s of a.tree.seven) add('pitfall', s, `${s.text}${/\u0002$/.test(s.text) ? ' ' : ''}は、PowerShell 7 だけで使えます。Windows PowerShell 5.1 では${s.plain ? '、エラーにならずに、バッククォートの後ろの文字がそのまま出ます' : 'エラーになります'}`);
    for (const t of a.tree.traps) add('pitfall', t, t.message || t.text);
    const hidden = root.ShellScan.hiddenIn(src, 'PowerShell ');
    if (hidden) out.push(hidden);

    // 呼び出していない関数や、変数に入れただけの { } の中の操作は、この入力だけでは動かない。idle は、動かないので、変更が起きるかの判定（explain.js）に入れない印
    const idle = [...[...a.funcs.values()].filter((f) => f.body).map((f) => [f, f.body, `関数 ${q(f.name)} を動かしたときの注意です`]), ...[...a.stored].map((b) => [b, b, '{ } の中を動かしたときの注意です'])].filter(([x]) => !a.effect.entered.has(x));
    for (const w of out) {
      const f = w.level !== 'pitfall' && idle.find(([, x]) => x.start <= w.start && w.end <= x.end);
      if (f) Object.assign(w, { text: `${w.text}（${f[2]}。この入力では、まだ動きません）`, idle: true });
    }

    // 同じ文は 1 回だけ。ほかの場所は also に入れる。重いものから出す
    const seen = new Map();
    for (const w of out) if (seen.has(w.text)) seen.get(w.text).also.push({ start: w.start, end: w.end }); else { w.also = []; seen.set(w.text, w); }
    const RANK = { danger: 0, caution: 1, pitfall: 2 };
    return [...seen.values()].sort((x, y) => RANK[x.level] - RANK[y.level] || x.start - y.start);
  }

  root.CmdletDanger = { check, nativeRules };
}(typeof window === 'undefined' ? globalThis : window));
