/*
 * 入力を日本語で説明する。explain(src) が、画面に出すものをまとめて返す。
 *   steps 「ひとことで」。{ text, link, kind, kids, start, end }  kind は flow.js が図の形を決めるのに使う
 *   rows  「詳しく」。  { src, text, note, kind, kids, start, end }
 */
(function (root) {
  'use strict';
  const { analyze, literal, only, bare } = root.CmdletAnalyze;
  const { make, codeOf, tidy, base } = root.CmdletPhrase;
  const Bind = root.CmdletBind;
  const Dict = root.CmdletDict;
  const Net = root.NetText;
  const q = (s) => `\u0001${s}\u0002`;

  // コマンドの名前に使う動詞。詳しい説明のないコマンドで使う
  const VERBS = {
    Get: ['を取り出す', 'の情報を取り出す'], Set: ['の設定を変える'], New: ['を新しく作る'], Remove: ['を消す'], Add: ['を足す'], Clear: ['を空にする'], Start: ['を始める'], Stop: ['を止める'], Restart: ['を再起動する'], Test: ['を調べる'], Enable: ['を有効にする'], Disable: ['を無効にする'],
    Import: ['を取り込む'], Export: ['を書き出す'], Update: ['を新しくする'], Install: ['を入れる'], Uninstall: ['を外す'], Find: ['を探す'], Search: ['を探す'], Show: ['を画面に出す'], Copy: ['をコピーする'], Move: ['を移す'], Rename: ['の名前を変える'], Reset: ['を初期状態に戻す'], Register: ['を登録する'], Unregister: ['の登録を消す'],
    Connect: ['につなぐ'], Disconnect: ['との接続を切る'], Invoke: ['を実行する'], Send: ['を送る'], Receive: ['を受け取る'], Wait: ['を待つ'], Mount: ['を使えるようにする'], Dismount: ['を外す'], Backup: ['をバックアップする'], Restore: ['をバックアップから戻す'], Repair: ['を直す'], Resolve: ['を調べて決める'], Lock: ['をロックする'], Unlock: ['のロックを外す'], Grant: ['を許可する'], Revoke: ['の許可を取り消す'], Block: ['をブロックする'], Unblock: ['のブロックを外す'], Suspend: ['を一時停止する'], Resume: ['を再開する'], Save: ['を保存する'], Open: ['を開く'], Close: ['を閉じる'], Write: ['を書き出す'], Read: ['を読む'], Out: ['に出す'], Measure: ['を計る'], Compare: ['を比べる'], Convert: ['を変換する'], ConvertTo: ['に変換する'], ConvertFrom: ['から変換する'], Enter: ['に入る'], Exit: ['から出る'], Publish: ['を公開する'], Optimize: ['を最適化する'], Initialize: ['を使えるように準備する'], Debug: ['を調べる'], Join: ['に加える'], Merge: ['を 1 つにまとめる'], Split: ['を分ける'], Sync: ['をそろえる'], Trace: ['を追跡する'], Watch: ['を監視する'], Undo: ['を元に戻す'], Limit: ['を制限する'], Protect: ['を保護する'], Unprotect: ['の保護を外す'], Expand: ['を展開する'], Compress: ['を圧縮する'], Push: ['を積む'], Pop: ['を取り出す'], Request: ['を頼む'], Submit: ['を出す'], Approve: ['を認める'], Deny: ['を断る'], Complete: ['を終わらせる'], Confirm: ['を確かめる'], Assert: ['を確かめる'], Build: ['を組み立てる'], Deploy: ['を配る'], Checkpoint: ['の復元ポイントを作る'], Edit: ['を書き換える'], Format: ['の形を整える'], Group: ['をまとめる'], Hide: ['を隠す'], Ping: ['に ping を送る'], Redo: ['をやり直す'], Select: ['を選ぶ'], Skip: ['を飛ばす'], Step: ['を進める'], Switch: ['を切り替える'], Use: ['を使う'], Sort: ['を並べ替える'], Where: ['を絞り込む'],
  };
  function byVerb(name) {
    const m = /^([A-Za-z]+)-(\w+)$/.exec(name);
    const v = m && VERBS[Object.keys(VERBS).find((k) => k.toLowerCase() === m[1].toLowerCase())];
    return v ? `${q(m[2])} ${v[v.length - 1]}` : '';
  }

  // Linux などのコマンドを打ったときの案内
  const UNIX = {
    grep: ['Select-String', '文字を含む行を探す'], touch: ['New-Item', '空のファイルを作る'], which: ['Get-Command', 'コマンドの場所を調べる'], head: ['Select-Object -First 10', 'はじめの 10 個だけを取り出す'], tail: ['Get-Content -Tail 10', 'ファイルの終わりの 10 行を読む'], wc: ['Measure-Object -Line', '行数を数える'],
    sed: ['-replace', '文字を置き換える'], awk: ['ForEach-Object', '1 行ずつ処理する'], df: ['Get-PSDrive', 'ドライブの空きを調べる'], du: ['Get-ChildItem -Recurse | Measure-Object Length -Sum', '大きさの合計を求める'], top: ['Get-Process | Sort-Object CPU -Descending', 'CPU を使っているプロセスを出す'], htop: ['Get-Process', 'プロセスの一覧を出す'],
    chmod: ['icacls', 'アクセス権を変える'], chown: ['icacls /setowner', '所有者を変える'], export: ['$env:名前 = 値', '環境変数を変える'], unset: ['Remove-Item Env:名前', '環境変数を消す'], ifconfig: ['Get-NetIPAddress', 'IP アドレスの一覧を出す'], ss: ['Get-NetTCPConnection', '接続の一覧を出す'], lsof: ['Get-NetTCPConnection', '接続の一覧を出す'],
    pkill: ['Stop-Process -Name', '名前でプロセスを止める'], killall: ['Stop-Process -Name', '名前でプロセスを止める'], uniq: ['Get-Unique', '続いている同じものを 1 つにする'], cut: ['ForEach-Object { $_.Split()[0] }', '区切って一部を取り出す'], xargs: ['ForEach-Object', '1 つずつ処理する'], unzip: ['Expand-Archive', 'zip を展開する'], zip: ['Compress-Archive', 'zip に圧縮する'], ln: ['New-Item -ItemType SymbolicLink', 'リンクを作る'], nohup: ['Start-Job', 'バックグラウンドで動かす'], source: ['. .\\名前.ps1', 'スクリプトを今の PowerShell で読み込む'], uname: ['Get-ComputerInfo', 'OS の情報を出す'], md5sum: ['Get-FileHash -Algorithm MD5', 'ハッシュ値を計算する'], sha256sum: ['Get-FileHash', 'ハッシュ値を計算する'], date: ['Get-Date', '今の日時を取り出す'], free: ['Get-CimInstance Win32_OperatingSystem', 'メモリの空きを調べる'], systemctl: ['Get-Service', 'サービスの状態を調べる'], service: ['Get-Service', 'サービスの状態を調べる'], crontab: ['Get-ScheduledTask', 'タスクを調べる'], apt: ['winget', 'アプリを入れる'], yum: ['winget', 'アプリを入れる'], brew: ['winget', 'アプリを入れる'], alias: ['Set-Alias', '短い名前を付ける'], printf: ['-f', '形を決めて文字にする'], stat: ['Get-Item', 'ファイルの情報を取り出す'], basename: ['Split-Path -Leaf', 'ファイル名を取り出す'], dirname: ['Split-Path', '親のフォルダーを取り出す'], realpath: ['Resolve-Path', '絶対パスを調べる'], env: ['Get-ChildItem Env:', '環境変数の一覧を出す'], printenv: ['Get-ChildItem Env:', '環境変数の一覧を出す'], read: ['Read-Host', '入力を待つ'], seq: ['1..10', '連続した数を作る'], less: ['Out-Host -Paging', '1 画面ずつ出す'], nano: ['notepad', 'メモ帳で開く'], vi: ['notepad', 'メモ帳で開く'], dig: ['Resolve-DnsName', 'DNS で調べる'],
  };

  const NUM = { kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4, pb: 1024 ** 5 };
  // 書いてあれば、要約の文でも触れる引数（小文字）
  const EXTRA = new Set(('filter include exclude excludeproperty casesensitive state status direction action localaddress remoteaddress localport remoteport protocol program service nexthop physical '
    + 'restart windowstyle workingdirectory redirectstandardoutput redirectstandarderror redirectstandardinput nonewwindow context quiet attributes readonly system computername filterxpath filterxml before after message '
    + 'wait any repeat traceroute command hasmoredata append noelement asbytestream stream enabled group olderthan newerthan outputdirectory dependentservices requiredservices module startuptype delay newname '
    + 'filesystem newfilesystemlabel size usemaximumsize driveletter assigndriveletter certstorelocation standarddeviation allstats shuffle eventid entrytype source from smtpserver cc bcc attachments '
    + 'disabled passwordneverexpires fullname fullaccess changeaccess readaccess persistent skiplast nonewline readcount removedata partitionstyle dnsonly tcponly norestart includeallsubfeature includemanagementtools '
    + 'encoding headers contenttype asarray enumsasstrings escapehandling noheader usequotes quotefields stable culture '
    + 'location friendlyname serialnumber filesystemlabel processname sessionid owningprocess clientcomputername clientusername includehidden sourceidentifier type').split(' '));
  const ITEMS = { file: 'ファイルやフォルダー', process: 'プロセス', service: 'サービス', tcp: '接続', event: 'イベントの記録', match: '見つかった行', group: 'まとめたもの', measure: '数えた結果', command: 'コマンド', web: '返ってきたもの', date: '日時', volume: 'ドライブ', adapter: 'ネットワークアダプター', user: 'ユーザー', error: '起きたエラー' };

  // 画面からそのまま貼り付けたときに付いてくる、PS C:\> のような印
  const PROMPT = /^(?:PS(?: [^>\n]*)?>+ ?|>> )/gm;
  const fixPrompt = (s) => s.replace(PROMPT, '');

  function explain(input) {
    const prompts = [...input.matchAll(PROMPT)];
    // 印を空白に置き換えて読む。長さが同じなので、位置はそのまま使える
    const src = prompts.length ? input.replace(PROMPT, (m) => ' '.repeat(m.length)) : input;
    const a = analyze(src);
    const P = make(a);
    a.phrase = P;
    a.say = say;
    a.valueText = P.value;
    const errors = a.tree.errors.slice();
    const effect = root.CmdletEffect.make(a, P);
    a.effect = effect;
    const { code, noun, verb, cond } = P;

    // ---------- 要約の文 ----------

    // 「する」を「して」に。文を 1 つにつなぐのに使う
    const te = (t) => t.replace(/(?:（[^（）]*）)?$/, (tail) => `\u0003${tail}`).replace(/する\u0003/, 'して\u0003').replace(/([作取切送割戻削残計測])る\u0003/, '$1って\u0003').replace(/減らす\u0003/, '減らして\u0003').replace(/([すくぐむぶつう])\u0003/, (_, c) => `${{ す: 'して', く: 'いて', ぐ: 'いで', む: 'んで', ぶ: 'んで', つ: 'って', う: 'って' }[c]}\u0003`).replace(/る\u0003/, 'て\u0003').replace('\u0003', '');

    // -Recurse:$x のように、変数で決めるスイッチは、付けたとも付けていないとも言えない。extras で別に書く
    const unsure = (b) => Boolean(b && b.param && b.param.sw && b.value && a.truth(b) === undefined);
    const on = (b) => b && !(b.param.sw && b.value && a.truth(b) !== true);
    function render(text, c) {
      const get = (n) => { const b = c.bind.get(n); return on(b) ? b : null; };
      const test = (atom) => {
        const not = atom.startsWith('!');
        const k = not ? atom.slice(1) : atom;
        let r;
        if (k === '~') r = c.piped;
        else {
          const m = /^(\w+)=(.+)$/.exec(k);
          const b = get(m ? m[1] : k);
          r = m ? Boolean(b && b.value && choice(b, m[2])) : Boolean(b);
        }
        return r !== not;
      };
      // Directory は Dir でも、数でもよいが、書いた文字だけで比べる
      const choice = (b, v) => String(literal(b.value) || '').toLowerCase() === v.toLowerCase();
      let s = text;
      for (let k = 0; k < 5; k++) s = s.replace(/\[([!\w~=|&]+):([^[\]]*)\]/g, (_, conds, t) => (conds.split('&').every((x) => x.split('|').some(test)) ? t : ''));
      return tidy(s.replace(/\{([^{}]*)\}/g, (_, x) => {
        const m = /^([\w|]+)(?:~([^:]*))?(?::(.*))?$/.exec(x);
        if (!m) return x;
        const b = m[1].split('|').map(get).find(Boolean);
        if (b) return P.value(b, c);
        if (c.piped && m[2]) return m[2];
        if (m[3] !== undefined) return m[3];
        if (c.bind.splat) return 'まとめて渡した引数';
        if (!c.piped && m[1].split('|').some((n) => c.bind.need.some((p) => p.name === n))) return '…';
        return m[2] && !c.piped ? m[2] : '…';
      }));
    }
    const shellOf = (c) => root.CmdletShellCall.of(c, a);
    const native = (c) => shellOf(c) || Dict.nativeForm(c.native, c.node.args.length ? src.slice(c.node.args[0].start, c.node.args[c.node.args.length - 1].end) : '');
    // 条件を、-Property と -GT などに分けて書いたもの
    function simpleWhere(c) {
      const p = c.bind.get('Property');
      if (!p || !p.value) return '';
      const op = c.bind.bound.find((b) => b.param && b.param.sw && !b.param.common && /^(?:C)?(?:Not)?(?:EQ|NE|GT|GE|LT|LE|Like|Match|Contains|In|Is|IsNot)$|^Not$/i.test(b.param.name));
      const v = c.bind.get('Value');
      const name = literal(p.value);
      if (name === null) return '';
      const fake = (o) => {
        const left = { type: 'member', target: { type: 'var', name: '_', scope: '', full: '_' }, name: { type: 'string', kind: 'bare', value: name }, start: p.value.start, end: p.value.end };
        a.kinds.set(left, c.getKind || '');
        return o && v && v.value ? { type: 'binary', op: o, left, right: v.value, start: p.value.start, end: v.value.end } : left;
      };
      const o = op && op.param.name.toLowerCase();
      return cond(!o || o === 'not' ? fake('') : fake(o), o === 'not');
    }

    // 要約の文の形に入っていない引数のうち、対象や結果が大きく変わるものを、文の終わりに（ ）で足す
    function extras(c) {
      const more = [];
      for (const b of c.bind.bound) {
        const p = b.param;
        if (unsure(b) && !/^(?:Verbose|Debug|Confirm)$/.test(p.name)) {
          const t = Dict.paramText(c.info.name, p.name).replace(/（[^（）]*）$/, '');
          if (t) more.push(`${noun(b.value)} が True なら、${t}`);
          continue;
        }
        if (p && p.kind === 'b' && b.value && b.value.type === 'scriptblock') continue;
        if (!p || p.common || !(b.node || b.from) || !EXTRA.has(p.name.toLowerCase()) || new RegExp(`\\b${p.name}\\b`).test(c.info.say)) continue;
        if (p.sw ? !on(b) : !b.value) continue;
        const pair = p.name === 'Context' && bare(b.value).type === 'array' ? bare(b.value).items : null;
        if (pair && pair.length === 2) { more.push(`前の ${noun(pair[0])} 行と、後の ${noun(pair[1])} 行も出す`); continue; }
        const text = Dict.paramText(c.info.name, p.name).replace(/（.*）/g, '');
        if (!text) continue;
        more.push(text.replace('{v}', () => (p.sw ? '' : noun(b.value)))
          .replace(/ものを除く$/, 'ものは除く').replace(/名前を除く$/, '名前は除く').replace(/ものを(?:出す|対象にする)$/, 'もの').replace(/だけ(?:を出す|にする)$/, 'だけ').replace(/ものにする$/, 'もの').replace(/^([^、]+)を (.+?) ?にする$/, '$1は $2'));
      }
      return more.slice(0, 4).map((x) => `（${tidy(x)}）`).join('');
    }

    // コマンド 1 つの文
    // 受け取る引数のない値。1 つでもあると、コマンドは動かない
    const surplus = (c) => (c.spec.loose || c.spec.module === 'PackageManagement' || (c.name === 'ForEach-Object' && !c.bind.get('Parallel')) ? [] : c.bind.unknown.filter((u) => u.reason === 'extra' && !u.node.verbatim));
    function say(c) {
      const t = sayPlain(c);
      const [extra] = c.kind === 'cmdlet' && c.info && !c.help && !cmdHint(c) ? surplus(c) : [];
      return extra ? `${t}（${code(extra.node)} を受け取る引数がないので、エラーになり、動かない）`.replace(/）（/, '。') : t;
    }
    function sayPlain(c) {
      switch (c.kind) {
        case 'cmdlet': {
          const low = c.name.toLowerCase();
          if (!c.info) return byVerb(c.name) || `${q(c.name)} を動かす`;
          let t;
          if (c.help) return `${q(c.name)} の説明を出す`;
          const foreign = cmdHint(c);
          if (foreign) return `${q(foreign[0])} をする（${foreign[3] || 'cmd'} の書き方なので、このままでは動かない）`;
          const splat = c.bind.splat && c.bind.bound.length === 1;
          if (splat) return `${c.info.sum}（引数は ${code(c.bind.bound[0].value)} の中身）`;
          if (low === 'where-object') {
            const w = simpleWhere(c);
            t = w ? tidy(`受け取ったものから、${w}ものだけを残す`) : render(c.info.say, c);
          } else if (low === 'foreach-object' && c.bind.get('MemberName') && c.bind.get('MemberName').value) {
            const name = literal(c.bind.get('MemberName').value);
            const m = name !== null && Net.METHODS.get(name.toLowerCase());
            t = name === null ? render(c.info.say, c) : (m || /^(?:Get|To|Set|Add|Remove|Close|Dispose|Kill|Delete)[A-Z]/.test(name)) && !P.propText(name, c.getKind) ? (m && /^\{0\} を/.test(m[1]) && !/\{[1-9]/.test(m[1]) ? m[1].replace(/^\{0\} を ?/, '受け取ったものを、1 つずつ') : `受け取ったもの 1 つずつに、${q(name)} をする`) : `受け取ったもの 1 つずつから、${P.propName(name, c.getKind)} を取り出す`;
          } else t = render(c.info.say, c);
          // 要る引数がまだないときは、短い説明にする
          if (!t.trim() || /^[をのに]|（）/.test(t)) t = c.info.sum;
          t = t.replace(/から、すべての項目、(.+)だけを取り出す/, 'の、すべての項目と、$1を取り出す').replace(/(?:を|から)、すべての項目(?:だけ)?を?/, 'の、すべての項目を');
          // 日時で並べるときは、大きい小さいではなく、新しい古いと書く
          if (low === 'sort-object') t = t.replace(/の(大きい|小さい)順の(?:大きい|小さい)順/, 'の$1順').replace(/(、[^、]*日時[^、]*の)(大きい|小さい)順/, (_, head, w) => `${head}${w === '大きい' ? '新しい' : '古い'}順`);
          // *.txt のように名前の形を書いたときは、「の中にある」ではない
          if (low === 'get-childitem') {
            const b = c.bind.get('Path') || c.bind.get('LiteralPath');
            const v = b && a.text(b.value);
            const d = v && /^(\w+):[\\/]?$/.exec(v);
            const D = { env: '環境変数', variable: '変数', alias: '別名', function: '関数' };
            if (d && D[d[1].toLowerCase()]) t = `${D[d[1].toLowerCase()]}の一覧を出す`;
            else if (v && /^(?:HK\w+:|Registry::)/i.test(v)) t = t.replace('ファイルとフォルダー', 'レジストリのキー').replace('中のフォルダーの中も', '中のキーの中も');
            else if (v && /^Cert:/i.test(v)) t = t.replace('ファイルとフォルダー', '証明書');
            else if (v && /^WSMan:/i.test(v)) t = t.replace('ファイルとフォルダー', 'リモート操作（WinRM）の設定');
            if (on(c.bind.get('File')) && on(c.bind.get('Directory'))) t = 'ファイルでもありフォルダーでもあるものを探す（そのようなものはないので、何も出ない）';
            if (b && b.value && /[*?][^\\/]*$/.test(v || (b.value.type === 'string' ? a.textOf(b.value).replace(/["']$/, '') : ''))) t = t.replace('の中にある', 'に合う');
          }
          // レジストリのキーは、どれもフォルダーと同じ扱いになる
          if (low === 'test-path') {
            const b = c.bind.get('Path') || c.bind.get('LiteralPath');
            if (/^(?:HK\w+:|Registry::)/i.test((b && a.text(b.value)) || '')) t = t.replace(/ がファイルとしてあるかを調べる/, ' がファイルとしてあるかを調べる（レジストリのキーはフォルダーと同じ扱いなので、いつも False）').replace('フォルダーとしてあるか', 'レジストリのキーとしてあるか').replace(/ があるかを調べる/, ' というレジストリのキーがあるかを調べる');
          }
          // Env:PATH などは、ファイルではなく変数など
          if (low === 'get-item') {
            const b = c.bind.get('Path') || c.bind.get('LiteralPath');
            const m = /^(env|variable|alias|function):[\\/]?(.+)$/i.exec((b && a.text(b.value)) || '');
            if (m) t = `${{ env: '環境変数', variable: '変数', alias: '別名', function: '関数' }[m[1].toLowerCase()]} ${q(m[2])} を取り出す`;
          }
          if (low === 'new-item' || low === 'remove-item') {
            const b = c.bind.get('Path') || c.bind.get('LiteralPath');
            if (/^(?:HK\w+:|Registry::)/i.test((b && a.text(b.value)) || '')) t = low === 'new-item' ? `レジストリのキー ${t.replace('途中のフォルダーも作る。同じ名前のファイルは、作り直す', '途中のキーも作る。もうあれば、中の値を消して作り直す')}` : `レジストリのキー ${t.replace('中のものも', '中のキーも').replace(/。?隠しファイルと読み取り専用のファイルも/, '').replace('（）', '')}`;
          }
          t = t.replace('、個数を求める', 'と、個数を求める').replace(/(?=（Windows PowerShell 5\.1 だけ[^（）]*）$)|$/, () => extras(c));
          if (low === 'start-process') {
            const f = c.bind.get('FilePath') && a.text(c.bind.get('FilePath').value);
            if (f && !c.bind.get('ArgumentList') && !c.bind.get('Verb')) {
              if (/^https?:/i.test(f)) t = t.replace('を別に動かす', 'をブラウザで開く');
              else if (/\.(?:txt|csv|log|html?|pdf|docx?|xlsx?|pptx?|png|jpe?g|gif|zip|xml|json|md)$|[\\/]$|^\.{1,2}$/i.test(f)) t = t.replace('を別に動かす', 'を、決まっているアプリで開く');
            }
          }
          const o = low === 'new-object' && P.openingBy(c);
          if (o) t = o.text;
          // --% より後ろは、引数の名前も含めて、1 つの文字列になる
          const stop = c.node.args.findIndex((x) => a.textOf(x) === '--%');
          if (stop >= 0) { const after = c.node.args.slice(stop).map((x) => q(a.textOf(x))); t = `${c.info.sum.split('。')[0]}（${stop ? `${q(src.slice(c.node.args[0].start, c.node.args[stop - 1].end))} を付けて、` : ''}${after.join(' と ')} を${after.length > 1 ? '、どちらも' : ''}ただの文字として受け取る）`; }
          if (on(c.bind.get('NoClobber'))) t = t.replace('もとの中身は消える', 'もうあれば、書き込まずにエラーになる');
          // 名前を { } で決めるとき
          if (low === 'rename-item' && c.bind.get('NewName') && c.bind.get('NewName').value && c.bind.get('NewName').value.type === 'scriptblock') t = t.replace(/ を \u0001[^\u0002]*\u0002 に変える/, ' を、次のように決めたものに変える').replace(/名前を \u0001[^\u0002]*\u0002 に変える/, '名前を、次のように決めたものに変える');
          const w = c.bind.get('WhatIf');
          return on(w) ? `次のことを、実際にはせず、何が起きるかだけを出す: ${t}` : t;
        }
        case 'native': return native(c).text;
        case 'function': return `この入力で作った関数 ${q(c.name)} を動かす${c.early ? '（まだ作っていないので、エラーになる）' : ''}`;
        case 'block': return '{ } の中を動かす';
        case 'file': {
          const n = noun(c.nameNode);
          if (c.dot) return `スクリプト ${n} を、今の PowerShell の中で動かす（中の変数や関数が残る）`;
          return /\.ps1$/i.test(c.name) ? `スクリプト ${n} を動かす` : `${n} を動かす`;
        }
        case 'unknown': return /[^\x21-\x7e]/.test(c.name) ? `${q(c.name)} というコマンドは見つからず、エラーになる` : `${q(c.name)} を動かす`;
        default: {
          if (!c.nameNode) return '動かす';
          const n = c.nameNode.type === 'string' && noun(c.nameNode);
          if (n && /\.ps1['"]?$/i.test(a.textOf(c.nameNode))) return c.dot ? `スクリプト ${n} を、今の PowerShell の中で動かす（中の変数や関数が残る）` : `スクリプト ${n} を動かす`;
          if (n && /\.(?:exe|bat|cmd|com)['"]?$/i.test(a.textOf(c.nameNode))) return `${n} を動かす`;
          return `${noun(c.nameNode)} に入っているコマンドを動かす`;
        }
      }
    }

    // ---------- ひとことで ----------

    const step = (x, text, more = {}) => ({ text: tidy(text), link: '', kind: 'do', kids: [], start: x.start, end: x.end, ...more });
    const stepsOf = (list) => list.flatMap((x) => {
      const out = statement(x);
      // :outer foreach … のように、名前を付けた繰り返し
      if (x.label && /^(?:foreach|for|while|dowhile|switch)$/.test(x.type) && out.length) out[out.length - 1].text += `（${q(x.label)} と名付ける）`;
      return out;
    });

    // 値の中にあるコマンドを、先に動くものとして並べる
    function inner(x, out = []) {
      if (!x) return out;
      if (x.type === 'scriptblock' || x.type === 'command' || P.isNow(x)) return out;
      if (x.type === 'pipeline' && x.elems.some((e) => e.type === 'command')) { out.push(...pipeline(x).map((s, k) => (k ? s : { ...s, link: '先に、' }))); return out; }
      for (const k of root.PsParse.partsOf(x)) inner(k, out);
      return out;
    }

    function commandStep(e) {
      const c = a.byNode.get(e);
      const kids = [];
      if (e.name && e.name.type !== 'string' && e.name.type !== 'scriptblock') inner(e.name, kids);
      for (const x of e.args) inner(x.type === 'param' ? x.value : x, kids);
      let text = say(c);
      const s = step(e, text, { cmd: c, kids });
      if (c.kind === 'block') s.kids.push(...stepsOf(blockBody(e.name.body)));
      const other = c.kind === 'native' && shellOf(c);
      if (other && other.block) s.kids.push(...stepsOf(blockBody(other.block.body)));
      // 文字列で渡したコマンドは、別に読んだもの。入力欄の範囲は、その文字列の全体にする
      const place = (x) => ({ ...x, start: other.at.start, end: other.at.end, cmd: undefined, own: undefined, kids: x.kids.map(place) });
      if (other && other.inner) s.kids.push(...other.inner.steps.map(place));
      const run = root.CmdletShellCall.ofText(c, a) || root.CmdletShellCall.ofTask(c, a);
      if (run) { const put = (x) => ({ ...x, start: e.start, end: e.end, cmd: undefined, own: undefined, kids: x.kids.map(put) }); s.kids.push(...run.inner.steps.map(put)); }
      // 辞書にないコマンドや関数に { } を渡しているときも、中身を出す
      if (c.kind !== 'cmdlet' && !other) for (const y of e.args) { const v = y.type === 'param' ? y.value : y; if (v && v.type === 'scriptblock') s.kids.push(...stepsOf(blockBody(v.body))); }
      if (c.kind === 'cmdlet') {
        const low = c.name.toLowerCase();
        const NAMES = { Begin: 'はじめに 1 度だけ', End: '最後に 1 度だけ' };
        const blocks = /^(?:where|sort|measure|group)-object$/.test(low) ? [] : c.bind.bound.filter((b) => b.param && b.value && b.value.type === 'scriptblock' && !/^Filter(?:Script)?$/.test(b.param.name));
        // ForEach-Object { はじめ } { 途中 } { 最後 }
        const loose = low === 'foreach-object' ? blocks.filter((b) => b.param.name === 'Process' || b.param.name === 'RemainingScripts') : [];
        blocks.forEach((b) => {
          const at = loose.indexOf(b);
          let label = NAMES[b.param.name] || '';
          if (loose.length > 1) label = at === 0 ? NAMES.Begin : at === loose.length - 1 && loose.length > 2 ? NAMES.End : '';
          if (label) s.kids.push(step(b.value, label, { kind: 'group', kids: stepsOf(blockBody(b.value.body)) }));
          else s.kids.push(...stepsOf(blockBody(b.value.body)));
        });
        if (low === 'foreach-object') s.kind = 'loop';
        // 条件の中でコマンドを使っているとき
        const w = low === 'where-object' && c.bind.get('FilterScript');
        if (w && w.value && w.value.type === 'scriptblock') inner({ type: 'list', list: w.value.body.body }, s.kids);
      }
      for (const r of e.redirs) { inner(r.target, s.kids); const t = redirText(r); if (t) s.after = [...(s.after || []), step(r, t)]; }
      return s;
    }
    // begin、process、end に分けて書いてあれば、それぞれをまとまりにする。end だけのときは、分けていないのと同じ
    const blockBody = (b) => {
      if (!b) return [];
      const named = b.named || [];
      const flat = named.length === 1 && /^end$/i.test(named[0].kind);
      return [...b.body, ...named.map((n) => ({ ...n, type: flat ? 'body' : 'phase', body: n.body.body || n.body }))];
    };

    function redirText(r) {
      const FROM = { '': '結果', '1': '結果', '2': 'エラー', '3': '警告', '4': '詳しい経過', '5': '調査用の文', '6': 'お知らせ', '*': '出るものすべて' };
      const from = FROM[r.from || ''] || '結果';
      if (r.op === '>&') return `${from}を、${FROM[literal(r.target) || r.to || '1'] || '結果'}と同じ所に出す`;
      if (r.op === '<') return '';
      if (!r.target) return `${from}をファイルに${r.op === '>>' ? '書き足す' : '書き込む'}`;
      const t = bare(r.target);
      if (t && t.type === 'var' && /^null$/i.test(t.name)) return `${from}を捨てて、画面に出さない`;
      return `${from}を ${noun(r.target)} に${r.op === '>>' ? '書き足す' : '書き込む（もとの中身は消える）'}`;
    }

    // 式だけの文。next は、パイプの続きがあるとき
    function exprStep(e, next) {
      const x = e.expr;
      const y = bare(x);
      const kids = inner(x);
      let text;
      const v = verb(x);
      // [void]… は、結果を捨てる
      if (!next && y.type === 'cast' && /^void$/i.test(y.to.name || '')) {
        const c = bare(y.child);
        const run = only(y.child) || c;
        if (run.type === 'call') return step(e, `${te(verb(run))}、結果を捨てる`, { kids: inner(run) });
        return step(e, kids.length ? 'その結果を捨てる' : `${noun(y.child)} を捨てる`, kids.length ? { before: kids.map((s) => ({ ...s, link: '' })) } : {});
      }
      if (y.type === 'unary' && /^(?:\+\+|--)$/.test(y.op)) text = v;
      else if (next) text = v && !(y.type === 'binary' && y.op === '..') ? `${te(v)}、次に渡す` : y.type === 'binary' ? `${v}` : `${noun(x)} を${y.type === 'array' || y.type === 'arrayexpr' || (y.type === 'binary' && y.op === '..') ? '、1 つずつ' : ''}次に渡す`;
      else if (y.type === 'scriptblock') text = '{ } の中身を、動かさずにそのまま出す';
      else if (y.type === 'call') text = v;
      else text = v && y.type !== 'cast' ? `${te(v)}、結果を出す` : `${noun(x)} を出す`;
      return step(e, text, { kids: kids.length && !(x.type === 'paren' && kids.length === 1 && !v) ? kids : kids });
    }

    function pipeline(p, tail) {
      const out = p.elems.flatMap((e, k) => {
        if (e.type === 'command') { const s = commandStep(e); const { after = [] } = s; delete s.after; return [s, ...after]; }
        const s = exprStep(e, k < p.elems.length - 1);
        const { before = [] } = s;
        delete s.before;
        return [...before, s, ...e.redirs.map((r) => step(r, redirText(r))).filter((r) => r.text)];
      });
      if (p.background) out.push(step(p, 'ここまでを、バックグラウンドで動かす（ジョブになる）', { kind: 'note' }));
      if (tail) out.push(tail);
      return out;
    }

    const OPS = { '+=': 'を足す', '-=': 'を引く', '*=': 'を掛ける', '/=': 'で割る', '%=': 'で割った余りにする', '??=': '' };
    const leftName = (x) => {
      let left = x;
      let type = '';
      while (left && left.type === 'cast') { type = type || Net.typeText(left.to.name); left = left.child; }
      if (left.type === 'var') return [left.scope.toLowerCase() === 'env' ? `環境変数 ${code(left)}` : `変数 ${code(left)}`, type];
      if (left.type === 'array') return [left.items.map((i) => leftName(i)[0].replace(/^変数 /, '')).join('、').replace(/^/, '変数 '), type];
      return [noun(left), type];
    };
    function assignStep(x) {
      const [name, type] = leftName(x.left);
      const as = type ? `（${type}${/[A-Za-z0-9]$/.test(type) ? ' ' : ''}として）` : '';
      if (!x.right) return [step(x, `${name} に値を入れる${as}`)];
      if (x.right.type === 'assign') { const kids = assignStep(x.right); return [...kids, step(x, `同じ値を${name} に入れる${as}`)]; }
      const y = x.right.type === 'pipeline' ? only(x.right) : null;
      if (x.op === '=' && /^変数 \u0001\$null\u0002$/i.test(name)) {
        const v = y && verb(y);
        return y ? [step(x, v ? `${te(v)}、結果を捨てる` : `${noun(y)} を捨てる`, { kids: inner(y) })] : [...statement(x.right), step({ start: x.start, end: x.opEnd }, 'その結果を捨てる', { kind: 'keep' })];
      }
      if (x.right.type !== 'pipeline') {
        // $x = if (…) { … } のような形
        const kids = statement(x.right);
        return [step(x, `次の結果を${name} に入れる${as}`, { kids })];
      }
      const put = (what) => {
        let left = x.left;
        while (left.type === 'cast') left = left.child;
        if (x.op === '=' && left.type === 'member' && left.static && !/^\u0001/.test(name)) return `${name} を ${what.replace(/^文字コード /, /文字コード$/.test(name) ? '' : '文字コード ')} にする`;
        const pref = x.op === '=' && left.type === 'var' && /^(?:error|warning|verbose|debug|information|progress)(?:action)?preference$/i.test(left.name) && only(x.right) && literal(only(x.right));
        if (pref) {
          const how = Object.entries(Dict.CHOICES.ActionPreference).find(([k]) => k.toLowerCase() === pref.toLowerCase());
          return `${Net.VARS.get(left.name.toLowerCase()).replace(/を出すかの既定$/, 'を出すとき').replace(/の動きの既定$/, '')}の動きを、ここから後ろでは ${what} に変える${how ? `（${how[1].replace(/（.*$/, '')}）` : ''}`;
        }
        if (x.op === '=') return `${name} に ${what} を入れる${as}`;
        if (x.op === '??=') return `${name} が空なら、${what} を入れる`;
        return `${name} に ${what} ${OPS[x.op] || 'を足す'}`.replace(/ に (?=.* (?:で割る|で割った余りにする|を掛ける|を引く)$)/, x.op === '-=' ? ' から ' : ' を ').replace(/を \u0001([^\u0002]*)\u0002 を掛ける$/, `に ${q('$1')} を掛ける`);
      };
      if (y) {
        const v = verb(y);
        const kids = inner(y);
        const b = bare(y);
        if (v && !(b.type === 'binary' && b.op === '..') && !(b.type === 'call' && P.noun(b).startsWith('今から')) && x.op === '=') {
          const plus = b.type === 'binary' && !a.sums.has(b) && /^[-+*/%]$/.test(b.op) && !b.right.missing && !/つなぐ$/.test(v);
          return [step(x, plus ? `${code(b)} を計算して、${name} に入れる${as}` : `${te(v)}、${name} に入れる${as}`, { kids })];
        }
        return [step(x, tidy(put(noun(y))), { kids })];
      }
      const list = pipeline(x.right);
      // 値を用意するだけのコマンドなら、1 行にまとめる
      if (x.op === '=' && list.length === 1 && !list[0].kids.length && list[0].cmd && /^(?:New-Object|New-Guid|New-TimeSpan|Join-Path|Split-Path|Resolve-Path|Convert-Path|Get-Date|Get-Location|Get-Random|Read-Host|ConvertTo-SecureString)$/.test(list[0].cmd.name)) return [{ ...list[0], text: tidy(`${te(list[0].text)}、${name} に入れる${as}`), start: x.start, end: x.end }];
      const what = x.op === '=' ? `結果を${name} に入れる${as}` : `結果を${name} に足す`;
      // コマンド 1 つなら、1 行にまとめる
      return [...list, step({ start: x.start, end: x.opEnd }, what, { kind: 'keep' })];
    }

    const body = (b) => stepsOf(b.body);
    const ifText = (c) => tidy(`${cond(c)}とき`);

    /** @returns {any[]} */
    function statement(x) {
      switch (x.type) {
        case 'pipeline': return pipeline(x);
        case 'assign': return assignStep(x);
        case 'chain': return x.parts.flatMap((p, k) => {
          const list = statement(p);
          if (k && list[0]) list[0] = { ...list[0], link: x.ops[k - 1].text === '&&' ? 'うまくいったら、' : 'うまくいかなかったら、' };
          return list;
        });
        case 'if': {
          const kids = x.clauses.map((c, k) => step({ start: c.cond.inner.start, end: c.cond.inner.end }, `${k ? 'そうではなく、' : ''}${ifText(c.cond.inner)}`, { kind: 'case', kids: [...inner(c.cond.inner).filter((s) => !(s.cmd && /^(?:Test-Path|Get-Command)$/.test(s.cmd.name))), ...body(c.body)], own: c.cond.inner }));
          if (x.otherwise) kids.push(step(x.otherwise, 'どれでもないとき', { kind: 'case', kids: body(x.otherwise) }));
          if (kids.length === 2 && x.otherwise) kids[1].text = 'そうではないとき';
          if (kids.length === 1) return [{ ...kids[0], kind: 'if1', start: x.start, end: x.end }];
          return [step(x, '条件で分かれる', { kind: 'if', kids })];
        }
        case 'switch': {
          const v = switchOn(x);
          const how = ['regex', 'wildcard'].filter((n) => (x.flags || []).some((f) => f.name && n.startsWith(f.name.toLowerCase())));
          const kids = x.cases.map((c) => {
            const t = c.test;
            const d = t.type === 'string' && t.kind === 'bare' && /^default$/i.test(t.value);
            const text = d ? 'どれでもないとき' : t.type === 'scriptblock' ? ifText(t.body) : `${how.includes('regex') ? '正規表現 ' : ''}${noun(t)} ${how.includes('regex') ? 'に合うとき' : how.includes('wildcard') ? 'の形に合うとき' : 'のとき'}`;
            return step(c, tidy(text), { kind: 'case', kids: body(c.body) });
          });
          if (x.other) kids.push(step(x.other, 'どれでもないとき', { kind: 'case', kids: body(x.other) }));
          return [step(x, `${v} の値で分かれる`, { kind: 'if', kids })];
        }
        case 'foreach': {
          const cmds = inner(x.list);
          const what = cmds.length ? 'その結果' : noun(only(x.list) || x.list) || '…';
          const loop = step(x, tidy(`${what}を 1 つずつ ${code(x.name)} に入れて、次のことを繰り返す`), { kind: 'loop', kids: body(x.body) });
          if (!cmds.length) loop.text = tidy(`${what} を 1 つずつ ${code(x.name)} に入れて、次のことを繰り返す`);
          return [...cmds.map((s) => ({ ...s, link: '' })), loop];
        }
        case 'for': {
          const init = x.init ? code(x.init) : '';
          return [step(x, tidy(`${init ? `${init} から始めて、` : ''}${x.cond ? `${cond(x.cond)}あいだ` : '止めるまで'}繰り返す${x.step ? `（1 回ごとに ${code(x.step)}）` : ''}`), { kind: 'loop', kids: body(x.body) })];
        }
        case 'while': {
          const c = x.cond.inner || x.cond;
          const always = /^\s*\$true\s*$/i.test(a.textOf(c)) || /^1$/.test(a.textOf(c));
          return [step(x, always ? 'break などで抜けるまで、ずっと繰り返す' : tidy(`${cond(c)}あいだ、繰り返す`), { kind: 'loop', kids: [...inner(c), ...body(x.body)] })];
        }
        case 'dowhile': {
          const c = x.cond.inner || x.cond;
          return [step(x, tidy(x.until ? `まず動かして、${cond(c)}ようになるまで繰り返す` : `まず動かして、${cond(c)}あいだ繰り返す`).replace(/のように?なるまで/, 'になるまで').replace(/ないようになるまで/, 'なくなるまで').replace(/同じようになるまで/, '同じになるまで').replace(/(大き|小さ|新し|古)いようになるまで/, '$1くなるまで').replace('なるようになるまで', 'なるまで'), { kind: 'loop', kids: [...body(x.body), ...inner(c)] })];
        }
        case 'function': {
          const params = (x.params || (x.body && x.body.params) || []).map((p) => p.name).filter(Boolean);
          return [step(x, `${{ filter: 'フィルター', configuration: '設定（DSC）', workflow: 'ワークフロー' }[x.kind] || '関数'} ${q(x.name)} を作る${params.length ? `（受け取る引数は ${params.map((p) => code(p)).join('、')}）` : ''}`, { kind: 'def', kids: stepsOf(blockBody(x.body)) })];
        }
        case 'try': {
          const kids = [step(x.body, 'まず、次のことをする', { kind: 'case', kids: body(x.body) })];
          for (const c of x.catches) kids.push(step(c, c.types && c.types.length ? `${c.types.map((t) => code(t)).join('、')} のエラーが起きたら` : 'エラーが起きたら', { kind: 'case', kids: body(c.body) }));
          if (x.final) kids.push(step(x.final, 'エラーがあってもなくても、最後に', { kind: 'case', kids: body(x.final) }));
          return [step(x, 'エラーに備えて動かす', { kind: 'try', kids })];
        }
        case 'trap': return [step(x, 'エラーが起きたら、次のことをする', { kind: 'try', kids: body(x.body) })];
        case 'data': return [step(x, 'データだけを書く部分', { kind: 'group', kids: body(x.body) })];
        case 'class': return [step(x, `新しい型 ${q(x.name)} を作る`, { kind: 'def' })];
        case 'enum': return [step(x, `選べる値の一覧 ${q(x.name)} を作る`, { kind: 'def' })];
        case 'using': return [step(x, /^namespace$/i.test(x.kind) ? `${x.value ? code(x.value) : ''} の中の型を、短い名前で書けるようにする` : `${x.value ? code(x.value) : ''} を読み込む`)];
        case 'return': return backWith(x, 'を返して、ここを抜ける', 'ここを抜けて、呼び出したほうに戻る');
        case 'exit': return backWith(x, 'を終了コードにして終わる', 'スクリプトを終える');
        case 'throw': return backWith(x, 'というエラーを起こして、止める', 'エラーを起こして、止める');
        case 'break': return [step(x, x.label ? `${q(x.label)} と名付けた繰り返しを抜ける` : '繰り返しや switch を抜ける')];
        case 'continue': return [step(x, x.label ? `${q(x.label)} と名付けた繰り返しの、次の回に進む` : 'この回の残りを飛ばして、次の回に進む')];
        case 'body': case 'block': return stepsOf(x.body);
        case 'phase': {
          const text = { begin: 'はじめに 1 度だけ、次のことをする', process: 'パイプで受け取ったもの 1 つごとに、次のことをする', end: '最後に 1 度だけ、次のことをする', dynamicparam: '引数を、動かすときに決める', clean: '終わりに必ず、次のことをする' }[String(x.kind).toLowerCase()];
          return x.body.length ? [step(x, text, { kind: 'group', kids: stepsOf(x.body) })] : [];
        }
        default: return [step(x, `${code(x)} を動かす`)];
      }
    }
    // switch が見る値。-File なら、ファイルの 1 行ずつ
    const switchOn = (x) => (x.file ? `ファイル ${noun(x.file)} の 1 行ずつ` : cleanCond(x.value));
    const cleanCond = (v) => { if (!v) return '（まだ書いていない）'; const p = v.inner || v; const y = only(p); return y ? noun(y) : code(p); };
    function backWith(x, some, none) {
      if (!x.value) return [step(x, none)];
      const y = x.value.type === 'pipeline' ? only(x.value) : x.value;
      if (y) { const v = verb(y); const b = bare(y); return [step(x, v && !(b.type === 'call' && /^今から/.test(P.noun(b))) && b.type !== 'cast' ? `${code(y)} の結果${some}` : `${noun(y)} ${some}`, { kids: inner(y) })]; }
      return [...pipeline(x.value), step(x, `その結果${some}`)];
    }

    // ---------- 詳しく ----------

    const row = (x, text, more = {}) => ({ src: src.slice(x.start, x.end), text: tidy(text), note: '', kind: 'arg', kids: [], start: x.start, end: x.end, ...more });

    function commandRows(e) {
      const c = a.byNode.get(e);
      const n = e.name;
      const out = [];
      const nameEnd = n ? n.end : e.start + 1;
      const head = row({ start: e.start, end: nameEnd }, '', { kind: 'cmd' });
      out.push(head);
      const notes = [];
      if (e.inv === '&') notes.push(`${q('&')} は、文字列や変数に入った名前のコマンドを動かす印`);
      if (c.alias) notes.push(c.alias.own ? `この入力で付けた ${q(c.name)} の別名` : `${q(c.name)} の別名${c.alias.only === '5' ? '（Windows PowerShell 5.1 だけ）' : ''}`);
      if (c.builtIn) notes.push(`中で ${q(c.name)} を使う、PowerShell に組み込まれている関数`);
      if (c.exe) notes.push(`Windows PowerShell 5.1 では ${q(c.alias5)} の別名になるので、${q(`${c.word}.exe`)} と書くと確か`);
      if (c.short) notes.push(`${q(c.name)} の ${q('Get-')} を省いた書き方`);
      if (n && n.type !== 'string') head.kids.push(...exprRows(n));
      if (c.kind === 'cmdlet') {
        head.text = c.info ? c.info.sum : byVerb(c.name) || 'コマンド';
        if (!c.info) notes.push(`モジュール ${q(c.spec.module)} のコマンド。詳しい説明は、まだありません`);
        head.kids.push(...bindRows(c));
      } else if (c.kind === 'native') {
        head.text = c.native.sum;
        const f = native(c);
        if (f.text !== c.native.sum) notes.push(f.text);
        const other = shellOf(c);
        head.kids.push(...(other ? other.rows.map((r) => row(r, r.text, { kind: /^[-/]/.test(src.slice(r.start, r.end)) ? 'opt' : 'arg' })) : plainRows(e)));
      } else {
        head.text = { function: 'この入力で作った関数', block: '{ } の中を動かす', file: /\.ps1$/i.test(c.name) ? 'スクリプト' : 'プログラム', dynamic: '変数や式の中身を、コマンドとして動かす', unknown: 'このツールの辞書にないコマンド' }[c.kind];
        if (c.kind === 'unknown') { head.kind = 'unknown'; const v = byVerb(c.name); if (v) notes.push(`名前からすると、${v}コマンド`); }
        if (c.kind === 'function') head.kids.push(...funcRows(c));
        else head.kids.push(...plainRows(e));
      }
      head.note = notes.join('。');
      for (const r of e.redirs) out.push(row(r, redirText(r), { kind: 'redir', kids: exprRows(r.target) }));
      return out;
    }
    function plainRows(e) {
      return e.args.map((x) => {
        if (x.type === 'param') return row(x, x.value ? '名前の付いた引数' : 'オプション', { kind: 'opt', kids: x.value ? exprRows(x.value) : [] });
        if (x.type === 'dashdash') return row(x, 'ここから後ろは、すべてそのまま渡す', { kind: 'opt' });
        return row(x, /^[-/]/.test(a.textOf(x)) ? 'オプション' : '渡す値', { kind: /^[-/]/.test(a.textOf(x)) ? 'opt' : 'arg', kids: exprRows(x) });
      });
    }
    function funcRows(c) {
      const params = (c.func.params && c.func.params.length ? c.func.params : (c.func.body && c.func.body.params) || []);
      let at = 0;
      const out = [];
      const args = c.node.args;
      for (let k = 0; k < args.length; k++) {
        const x = args[k];
        if (x.type === 'param') {
          const p = params.find((y) => y.name.name.toLowerCase().startsWith(x.name.toLowerCase()));
          const sw = p && (p.attrs || []).some((t) => /^switch$/i.test(t.name || ''));
          const v = x.value || (!sw && args[k + 1] && args[k + 1].type !== 'param' ? args[++k] : null);
          out.push(row({ start: x.start, end: v ? v.end : x.end }, p ? (v ? `引数 ${code(p.name)} に ${noun(v)} を渡す` : `引数 ${code(p.name)} を付ける`) : 'オプション', { kind: 'opt', kids: v ? exprRows(v) : [] }));
        } else {
          const p = params[at++];
          out.push(row(x, p ? `引数 ${code(p.name)} に渡す値` : '渡す値', { kids: exprRows(x) }));
        }
      }
      return out;
    }

    // 引数の値についての補足
    function valueNote(b, c) {
      const t = literal(b.value);
      const p = b.param;
      const out = [];
      const choices = Dict.CHOICES[p.kind] || (p.name === 'PathType' ? Dict.CHOICES.PathType : p.name === 'ItemType' ? Dict.CHOICES.ItemType : p.name === 'StartupType' ? Dict.CHOICES.StartupType : p.name === 'ExecutionPolicy' ? Dict.CHOICES.ExecutionPolicy : null);
      if (choices && t) { const k = Object.keys(choices).find((x) => x.toLowerCase() === t.toLowerCase()); if (k) out.push(`${q(k)} は、${choices[k]}`); }
      if (p.name === 'Format' && t && /^Get-Date$/.test(c.name)) { const d = root.CmdletFormat && root.CmdletFormat.date(t); if (d) out.push(`今なら ${q(d)} のようになる`); }
      if (/^(?:Path|FilePath|Include|Exclude|Filter|Name|DestinationPath)$/.test(p.name) && t && /[*?]/.test(t)) out.push(wild(t));
      if (p.only === '7' && c.spec.five && core(c)) out.push('PowerShell 7 だけで使える');
      if (p.only === '5' && core(c) && !both(p, c)) out.push('Windows PowerShell 5.1 だけで使える');
      return out.filter(Boolean).join('。');
    }
    // 5.1 と 7 で違うのは、PowerShell と一緒に入っているモジュールだけ
    const core = (c) => /^(?:Microsoft\.PowerShell\.(?!LocalAccounts)|PSScheduledJob|PSWorkflow|ISE)/.test(c.spec.module);
    // 片方の版では別名になっている引数は、どちらでも使える
    const both = (p, c) => c.spec.params.some((x) => x !== p && (x.aliases.includes(p.name) || p.aliases.includes(x.name)));
    a.core = core;
    a.foreign = cmdHint;
    a.both = both;
    const wild = (t) => [/\*/.test(t) && `${q('*')} は、どんな文字の並びにも合う`, /\?/.test(t) && `${q('?')} は、どれか 1 文字に合う`].filter(Boolean).join('。');

    // Where-Object の -GT などは、辞書になくても説明を作る
    function whereText(name) {
      const m = /^(C?)((?:Not)?(?:EQ|NE|GT|GE|LT|LE|Like|Match|Contains|In|Is|IsNot))$/i.exec(name);
      if (!m) return '';
      const T = { eq: '右の値と同じものを残す', ne: '右の値と違うものを残す', gt: '右の値より大きいものを残す', ge: '右の値以上のものを残す', lt: '右の値より小さいものを残す', le: '右の値以下のものを残す', like: '右の形に合うものを残す', notlike: '右の形に合わないものを残す', match: '右の正規表現に合うものを残す', notmatch: '右の正規表現に合わないものを残す', contains: '中に右の値があるものを残す', notcontains: '中に右の値がないものを残す', in: '右の値のどれかと同じものを残す', notin: '右の値のどれとも違うものを残す', is: '右の型のものを残す', isnot: '右の型ではないものを残す' }[m[2].toLowerCase()];
      return T ? `${T}${m[1] ? '（大文字と小文字を区別する）' : ''}` : '';
    }

    function bindRows(c) {
      const out = [];
      const foreign = cmdHint(c);
      const odd = (foreign && foreign[5]) || [];
      const oddRow = (x) => row(x, odd.includes(x) ? `${foreign[3] || 'cmd'} の書き方${/^[-/]/.test(a.textOf(x)) ? 'のオプション' : ''}。PowerShell では使えない` : '渡す値', { kind: odd.includes(x) ? 'unknown' : 'arg' });
      for (const b of c.bind.bound) {
        if (b.hidden) continue;
        if (odd.length && !b.node) { out.push(oddRow(b.value)); continue; }
        if (b.splat) { out.push(row(b.value, '変数に入れておいた引数を、まとめて渡す', { note: `${q('@')} を付けると、ハッシュテーブルの名前と値が、そのまま引数になる`, kids: c.bind.bound.filter((x) => x.from === b.value).map((x) => row(x.value, tidy((Dict.paramText(c.name, x.param.name) || `${q(`-${x.param.name}`)} を {v} にする`).replace(/\{v\}/g, () => P.value(x, c))), { src: `-${x.param.name}` })) })); continue; }
        const p = b.param;
        const v = b.value;
        const at = { start: b.node ? b.node.start : v.start, end: v ? v.end : b.node.end };
        const text = (c.name === 'Where-Object' && whereText(p.name)) || Dict.paramText(c.name, p.name);
        const notes = [];
        const full = b.node && b.node.name.toLowerCase() !== p.name.toLowerCase();
        if (full) notes.push(p.aliases.some((x) => x.toLowerCase() === b.node.name.toLowerCase()) ? `${q(`-${p.name}`)} の別名` : `${q(`-${p.name}`)} を縮めた書き方`);
        if (!b.node) notes.push(`${q(`-${p.name}`)} を省いた書き方`);
        const cut = v ? P.value(b, c) : '…';
        let t = text ? tidy(text.replace(/\{v\}/g, () => (v ? cut : '…'))) : v ? tidy(`${q(`-${p.name}`)} を ${cut} にする（詳しい説明は、まだありません）`) : `${q(`-${p.name}`)} を付ける（詳しい説明は、まだありません）`;
        if (p.name === 'FilterScript' && v && v.type === 'scriptblock') t = tidy(`${cond(v.body)}ものを残す`);
        else if (p.kind === 'b' && v && v.type === 'scriptblock') t = (text || '{ } の中を動かす').replace(/\{v\}/g, '{ } の中');
        if (v && p.kind === 'h' && /^Filter/.test(p.name)) t = tidy(`${cut}ものに絞る${/（[^（）]*）$/.exec(text) ? /（[^（）]*）$/.exec(text)[0] : ''}`);
        if (unsure(b)) t = `${noun(v)} が True なら、${t}`;
        if (p.sw && v && a.truth(b) === false) t = p.name === 'Confirm' ? '確かめずに行う' : !text ? `${q(`-${p.name}`)} をオフにする` : `「${t.replace(/（[^（）]*）$/, '')}」をオフにする`;
        const note = v ? valueNote(b, c) : p.only === '7' && c.spec.five ? 'PowerShell 7 だけで使える' : p.only === '5' ? 'Windows PowerShell 5.1 だけで使える' : '';
        if (note) notes.push(note);
        const kids = !v || (p.name === 'Filter' && v.type === 'scriptblock') ? [] : v.type === 'scriptblock' ? blockRows(v.body) : exprRows(v, { quiet: true, level: p.kind === 'h', prop: /Property$|^GroupBy$/.test(p.name) ? c.getKind || ' ' : '' });
        out.push(row(at, t, { kind: b.node ? 'opt' : 'arg', note: notes.join('。'), kids }));
      }
      for (const u of c.bind.unknown) {
        if (/^(?:value|twice|splat)$/.test(u.reason)) continue;
        if (u.node.name === '?') { out.push(row(u.node, '動かさずに、コマンドの説明を出す', { kind: 'opt' })); continue; }
        if (odd.length && u.reason === 'extra') { out.push(oddRow(u.node)); continue; }
        const end = u.value ? u.value.end : u.node.end;
        out.push(row({ start: u.node.start, end }, u.reason === 'extra' ? '余っている値' : u.reason === 'many' ? `どの引数のことか決められません（${u.near.slice(0, 5).map((n) => q(`-${n}`)).join('、')}）` : `${q(c.name)} にない引数`, { kind: 'unknown' }));
      }
      return out.sort((x, y) => x.start - y.start);
    }
    const blockRows = (b) => [...paramRows(b), ...b.body.flatMap(rowsOf), ...(b.named || []).flatMap((n) => [row({ start: n.start, end: Math.min(n.start + String(n.kind).length, n.end) }, { begin: 'はじめに 1 度だけ動く所', process: 'パイプで渡ってきたもの 1 つごとに動く所', end: '最後に 1 度だけ動く所', dynamicparam: '引数を、動かすときに決める所', clean: '終わりに必ず動く、後片付けの所' }[String(n.kind).toLowerCase()] || '', { kind: 'op', kids: (n.body.body || n.body).flatMap(rowsOf) })])];
    function paramRows(b, list) {
      return ((list || (b && b.params)) || []).filter((p) => p && p.name).map((p) => {
        const types = (p.attrs || []).filter((t) => !t.args).map((t) => Net.typeText(t.name || '')).filter(Boolean);
        const must = (p.attrs || []).some((t) => /^Parameter$/i.test(t.name || '') && /mandatory(?!\s*=\s*\$false)/i.test(a.textOf(t)));
        return row(p, `引数 ${code(p.name)} を受け取る${types.length ? `（${types.join('、')}）` : ''}${must ? '。省けない' : ''}${p.value ? `。書かなければ ${noun(p.value)}` : ''}`, { kind: 'expand', kids: p.value ? exprRows(p.value) : [] });
      });
    }

    const LOGIC = { and: '左と右の両方が合うとき（左が合わなければ、右は調べない）', or: '左と右のどちらかが合うとき（左が合えば、右は調べない）', xor: '左と右の片方だけが合うとき', not: '続く条件の逆', '!': '続く条件の逆' };
    const isRegex = (op) => /^(?:not)?match$|^replace$|^split$/.test(op);
    function regexNote(t) {
      const out = [];
      const add = (re, s) => { if (re.test(t) && out.length < 5) out.push(s); };
      add(/^\^/, `${q('^')} は、はじめ`);
      add(/(?:^|[^\\])\$$/, `${q('$')} は、終わり`);
      add(/\\d/, `${q('\\d')} は、数字`);
      add(/\\s/, `${q('\\s')} は、空白`);
      add(/\\w/, `${q('\\w')} は、文字（日本語も含む）か数字か _`);
      add(/\\\./, `${q('\\.')} は、点そのもの`);
      // [+.] のように、[ ] の中では、記号もただの文字になる
      const out2 = t.replace(/\[(?:\\.|[^\]\\])*\]/g, '');
      add(/(?:^|[^\\])\.\*/, `${q('.*')} は、何文字でも`);
      if (/(?:^|[^\\])\+/.test(out2)) add(/\+/, `${q('+')} は、前のものの 1 回以上の繰り返し`);
      add(/(?:^|[^\\])\[[^\]]+\]/, `${q('[ ]')} は、中のどれか 1 文字`);
      add(/(?:^|[^\\])\|/, `${q('|')} は、どちらか`);
      return out.join('、');
    }

    const LONG = 30;
    const MANY = 200;
    // 長く並べたものは、はじめのほうだけの行にする
    const some = (l, f, what) => (l.length > MANY ? [...l.slice(0, LONG).flatMap(f), row({ start: l[LONG].start, end: l[l.length - 1].end }, `同じように、あと ${l.length - LONG} 個の${what}が続く`)] : l.flatMap(f));
    // 式の中の、説明の要る所を並べる
    function exprRows(x, o = {}) {
      if (!x) return [];
      const go = (y) => exprRows(y, { ...o, quiet: false });
      switch (x.type) {
        case 'var': {
          const low = x.name.toLowerCase();
          const scope = x.scope.toLowerCase();
          if (scope === 'env') { const t = Net.ENV.get(low); return [row(x, t ? `環境変数 ${q(x.name)}（${t}）` : `環境変数 ${q(x.name)} の値`, { kind: 'expand' })]; }
          if (/^(?:_|psitem)$/.test(low)) { const k = a.kinds.get(x); return [row(x, `パイプで渡ってきた、今見ているもの${ITEMS[k] ? `（${ITEMS[k]}）` : ''}`, { kind: 'expand' })]; }
          const t = Net.VARS.get(low);
          if (t && !a.assigned.has(low)) return [row(x, t, { kind: 'expand' })];
          const S = { script: 'このスクリプト全体で使う変数', global: 'どこからでも使える変数', using: '外側の変数を、別の所で動く { } の中に持ち込む', local: 'ここだけの変数', private: 'ここだけの変数', function: '関数', variable: '変数', alias: '別名' };
          return [row(x, S[scope] ? `${S[scope]} ${q(x.name)}` : `変数 ${q(x.name)} の値`, { kind: 'expand' })];
        }
        case 'number': {
          const m = /^([-+]?[\d.]+)(kb|mb|gb|tb|pb)$/i.exec(x.text);
          return m ? [row(x, `${(Number(m[1]) * NUM[m[2].toLowerCase()]).toLocaleString('en-US')} バイト`, { kind: 'arg' })] : [];
        }
        case 'string': {
          if (o.prop && literal(x) !== null) { const t = P.propText(literal(x), o.prop.trim()); return t ? [row(x, `${t}の項目`, { kind: 'arg' })] : []; }
          const parts = (x.parts || []).filter((p) => p.type !== 'text');
          const kids = some(parts, (p) => go(p), '値');
          if (x.kind === 'bare' || o.quiet) return kids;
          if (x.here) return [row(x, `何行にもわたる文字列${x.kind === 'single' ? '（中の $ は、そのままの文字）' : ''}`, { kids })];
          return [row(x, parts.length ? '文字列。中の変数などは、値に置き換わる' : '文字列', { kids })];
        }
        case 'member': {
          const name = x.name.type === 'string' ? x.name.value : null;
          if (x.static && x.target.type === 'type') return [row(x, name !== null && Net.staticOf(x.target.name || '', name) ? Net.staticOf(x.target.name, name)[1] : `${P.typeName(x.target.name)} の ${code(x.name)}`)];
          const p = name !== null ? P.propText(name, a.kinds.get(x)) : '';
          const t = bare(x.target);
          const inside = t.type === 'var' && !/^(?:_|psitem)$/i.test(t.name) && !Net.VARS.has(t.name.toLowerCase()) ? [] : go(x.target).filter((r) => !P.isIt(t));
          return [row(x, P.isIt(t) ? `今見ているものの${p ? `、${p}` : ` ${code(x.name)}`}` : p ? `${noun(x.target)} の、${p}` : `${noun(x.target)} の ${code(x.name)}`, { kids: inside, note: x.safe ? `${q('?.')} は、左が空なら何もしない（PowerShell 7 だけ）` : '' })];
        }
        case 'call': {
          const m = P.methodOf(x);
          const t = bare(x.target);
          return [row(x, m ? (P.verb(x) || m.text) : verb(x), { kids: [...(x.static || t.type === 'var' ? [] : go(x.target)), ...x.args.flatMap(go)] })];
        }
        case 'index': return [row(x, noun(x), { note: x.index.type === 'number' ? '番号は 0 から数える' : '', kids: [...(bare(x.target).type === 'var' ? [] : go(x.target)), ...(x.index.type === 'string' || x.index.type === 'number' ? [] : go(x.index))] })];
        case 'binary': {
          const opOf = (y) => base(y.op.replace(/^-/, ''));
          const op = opOf(x);
          if (LOGIC[op]) {
            const l = root.PsParse.chainOf(x, (y) => LOGIC[opOf(y)]);
            // 長くつないだものは、はじめのほうだけを並べる
            const few = l.length > MANY ? l.slice(0, LONG) : l;
            const rest = l.length > few.length ? [row({ start: l[LONG].opStart, end: x.end }, `同じように、あと ${l.length - LONG} 個の条件が続く`, { kind: 'op' })] : [];
            return [...go(l[0].left), ...few.flatMap((y) => [row({ start: y.opStart, end: y.opEnd }, LOGIC[opOf(y)], { kind: 'op' }), ...go(y.right)]), ...rest];
          }
          const isCmp = /^(?:eq|ne|gt|ge|lt|le|(?:not)?(?:like|match|contains|in)|is|isnot)$/.test(op);
          // 長くつないだものは、途中までの段を並べず、つないだものだけを並べる
          const steps = root.PsParse.chainOf(x, (y) => !LOGIC[opOf(y)]);
          const long = steps.length > LONG;
          const sides = (long ? [steps[0].left, ...steps.map((y) => y.right)] : [x.left, x.right]).flatMap((y) => { const z = bare(y); return (z.type === 'member' && P.isIt(bare(z.target))) || (z.type === 'var' && !/^_$/.test(z.name)) || z.type === 'string' || z.type === 'type' ? (z.type === 'string' ? go(z).flatMap((r) => r.kids) : []) : go(y); });
          const patternOf = (y) => (isRegex(opOf(y)) ? literal(y.right.type === 'array' ? y.right.items[0] : y.right) : null);
          const t = patternOf(x);
          if (long && steps.every((y) => opOf(y) === 'replace')) return [row(x, verb(x), { kids: [...go(steps[0].left).filter((r) => r.kind !== 'expand'), ...some(steps.map((y) => ({ y, start: y.opStart, end: y.end })), ({ y, start, end }) => [row({ start, end }, P.replacing(y), { note: patternOf(y) ? regexNote(patternOf(y)) : '' })], '置き換え')] })];
          const l = /like$/.test(op) ? literal(x.right) : null;
          return [row(x, isCmp && !/から、.*ものだけを取り出す$/.test(verb(x)) ? cond(x).replace(/の$/, '') : verb(x) || noun(x), { note: t ? [regexNote(t), /^(?:not)?match$/.test(op) && /[a-z]/i.test(t.replace(/\\./g, '')) && !/^-?c/i.test(x.op) ? '大文字と小文字は区別しない' : '', op === 'match' && bare(x.left).type !== 'array' ? `見つかった部分は ${q('$Matches')} に入る` : ''].filter(Boolean).join('。') : l ? wild(l) : '', kids: sides })];
        }
        case 'unary': {
          if (LOGIC[x.op.toLowerCase()]) return [row({ start: x.start, end: x.child.start }, LOGIC[x.op.toLowerCase()], { kind: 'op' }), ...go(x.child)];
          const v = verb(x);
          return v ? [row(x, v, { kids: go(x.child).filter((r) => r.kind !== 'expand') })] : go(x.child);
        }
        case 'ternary': return [row(x, verb(x), { kids: [...go(x.cond), ...go(x.yes), ...go(x.no)] })];
        case 'array': return some(x.items, (y) => exprRows(y, o), '値');
        case 'arrayexpr': return x.body.length ? [...(o.quiet ? [] : [row({ start: x.start, end: x.start + 2 }, '中の結果を、必ず配列にする', { kind: 'op' })]), ...x.body.flatMap(rowsOf)] : [row(x, '空の配列')];
        case 'subexpr': return [row({ start: x.start, end: x.end }, '中を動かした結果に置き換わる', { kind: 'expand', kids: x.body.flatMap(rowsOf) })];
        case 'paren': return only(x.inner) ? go(only(x.inner)) : rowsOf(x.inner);
        case 'hash': return some(x.pairs, (p) => {
          const v = only(p.value);
          const k = literal(p.key);
          return [row(p, `${code(p.key)} は ${v ? noun(v) + (o.level ? P.levelOf(p.key, v) : '') : code(p.value)}`, { kids: v ? go(v).filter((r) => r.kids.length || r.kind === 'expand' || v.type === 'scriptblock') : rowsOf(p.value), hashKey: k })];
        }, '組');
        case 'scriptblock': return [row(x, 'あとで動かすコマンド', { kids: blockRows(x.body) })];
        case 'type': return [row(x, Net.typeText(x.name) ? `${Net.typeText(x.name)}の型` : '型')];
        case 'cast': {
          const t = Net.typeText(x.to.name || '');
          const kids = go(x.child);
          return [row(x.to, /^(?:void)$/i.test(x.to.name) ? '結果を捨てて、画面に出さない' : /^pscustomobject$/i.test(x.to.name) ? '項目を持つデータにする' : /^ordered$/i.test(x.to.name) ? '書いた順番を保つ' : t ? `${t}として使う` : `${q(x.to.name)} の型にする`, { kind: 'op' }), ...kids];
        }
        case 'pipeline': return rowsOf(x);
        case 'param': return x.value ? go(x.value) : [];
        default: return root.PsParse.kidsOf(x).flatMap(go);
      }
    }

    const KEY = {
      if: '条件に合うときだけ動かす', foreach: '1 つずつ取り出して繰り返す', for: '決めた回数などを繰り返す', while: '条件に合うあいだ繰り返す', dowhile: 'まず動かしてから、条件を見て繰り返す', switch: '値で分かれる', try: 'エラーに備えて動かす', trap: 'エラーが起きたら動かす', function: '関数を作る', class: '新しい型を作る', enum: '選べる値の一覧を作る', return: '呼び出したほうに戻る', exit: 'スクリプトを終える', throw: 'エラーを起こして止める', break: '繰り返しを抜ける', continue: '次の回に進む', data: 'データだけを書く部分', using: '読み込む',
    };
    const word = (x, w, text, kids) => row({ start: x.start, end: x.start + w.length }, text, { kind: 'op', kids });
    function rowsOf(x) {
      if (!x || !x.type) return [];
      switch (x.type) {
        case 'pipeline': {
          const out = [];
          x.elems.forEach((e, k) => {
            if (k) out.push(row(x.pipes[k - 1], '左の結果を、右のコマンドに渡す', { kind: 'op' }));
            if (e.type === 'command') out.push(...commandRows(e));
            else {
              const r = exprRows(e.expr);
              out.push(...(r.length ? r : [row(e.expr, `${noun(e.expr)}`)]));
              for (const z of e.redirs) out.push(row(z, redirText(z), { kind: 'redir', kids: exprRows(z.target) }));
            }
          });
          return out;
        }
        case 'chain': return x.parts.flatMap((p, k) => [...(k ? [row(x.ops[k - 1], x.ops[k - 1].text === '&&' ? '左がうまくいったときだけ、右を動かす' : '左がうまくいかなかったときだけ、右を動かす', { kind: 'op', note: 'PowerShell 7 だけで使える' })] : []), ...rowsOf(p)]);
        case 'assign': {
          const [name, type] = leftName(x.left);
          const T = { '=': '右の結果を入れる', '+=': '右の結果を足す', '-=': '右の値を引く', '*=': '右の値を掛ける', '/=': '右の値で割る', '%=': '右の値で割った余りにする', '??=': '空なら、右の値を入れる' };
          let left = x.left;
          while (left.type === 'cast') left = left.child;
          const env = left.type === 'var' && left.scope.toLowerCase() === 'env' ? Net.ENV.get(left.name.toLowerCase()) : '';
          return [row({ start: x.start, end: x.opEnd }, `${name} に、${T[x.op] || '右の結果を入れる'}${type ? `（${type}として）` : ''}`, { kind: 'expand', note: env || '' }), ...rowsOf(x.right)];
        }
        case 'if': return [...x.clauses.flatMap((c, k) => [row({ start: k ? c.start || c.cond.inner.start : x.start, end: c.cond.inner.end }, tidy(`${k ? 'そうではなく、' : ''}${cond(c.cond.inner)}とき、次の { } の中を動かす`), { kind: 'op', kids: [...condRows(c.cond.inner), ...c.body.body.flatMap(rowsOf)] })]), ...(x.otherwise ? [row({ start: x.otherwise.start, end: Math.min(x.otherwise.start + 1, x.otherwise.end) }, 'どの条件にも合わないときに動かす', { kind: 'op', src: 'else', kids: x.otherwise.body.flatMap(rowsOf) })] : [])];
        case 'foreach': return [word(x, 'foreach', `${code(x.name)} に 1 つずつ入れて、{ } の中を繰り返す`, [...rowsOf(x.list), ...x.body.body.flatMap(rowsOf)])];
        case 'while': case 'dowhile': return [word(x, x.type === 'while' ? 'while' : 'do', KEY[x.type], [...condRows(x.cond.inner || x.cond), ...x.body.body.flatMap(rowsOf)])];
        case 'for': return [word(x, 'for', KEY.for, [...[x.init, x.cond, x.step].flatMap((y) => rowsOf(y)), ...x.body.body.flatMap(rowsOf)])];
        case 'switch': {
          const has = (name) => (x.flags || []).some((f) => String(f.name || f) && name.startsWith(String(f.name || f).toLowerCase()));
          const how = has('regex') ? 'に合うとき' : has('wildcard') ? 'の形に合うとき' : 'のとき';
          const cases = [...x.cases.map((c) => row(c.test, c.test.type === 'scriptblock' ? ifText(c.test.body) : `${noun(c.test)} ${how}`, { kind: 'op', kids: c.body.body.flatMap(rowsOf) })),
            ...(x.other ? [row({ start: x.other.start, end: x.other.start + 'default'.length }, 'どれでもないとき', { kind: 'op', kids: x.other.body.flatMap(rowsOf) })] : [])];
          return [word(x, 'switch', `${switchOn(x)} の値で分かれる`, [...(x.value ? condRows(x.value.inner || x.value) : []), ...cases.sort((p, q) => p.start - q.start)])];
        }
        case 'try': return [word(x, 'try', 'エラーが起きるかもしれないことを動かす', x.body.body.flatMap(rowsOf)), ...x.catches.map((c) => word(c, 'catch', 'エラーが起きたときに動かす', c.body.body.flatMap(rowsOf))), ...(x.final ? [row({ start: x.final.start, end: Math.min(x.final.start + 1, x.final.end) }, 'エラーがあってもなくても、最後に動かす', { kind: 'op', src: 'finally', kids: x.final.body.flatMap(rowsOf) })] : [])];
        case 'function': return [row({ start: x.start, end: x.nameNode ? x.nameNode.end : x.end }, `${{ filter: 'フィルター', configuration: '設定（DSC）', workflow: 'ワークフロー' }[x.kind] || '関数'} ${q(x.name)} を作る`, { kind: 'op', kids: [...paramRows(null, x.params && x.params.length ? x.params : x.body && x.body.params), ...(x.body ? blockRows({ ...x.body, params: [] }) : [])] })];
        case 'return': case 'exit': case 'throw': return [word(x, x.type, KEY[x.type], x.value ? (x.value.type === 'pipeline' ? rowsOf(x.value) : exprRows(x.value)) : [])];
        case 'break': case 'continue': return [word(x, x.type, KEY[x.type], [])];
        case 'body': case 'block': return x.body.flatMap(rowsOf);
        case 'class': case 'enum': case 'using': case 'data': case 'trap': return [word(x, x.type, KEY[x.type] || '', [])];
        default: return exprRows(x);
      }
    }
    const condRows = (p) => rowsOf(p);

    // ---------- 動かない書き方 ----------

    const say2 = (text, x, more = {}) => errors.push({ message: text, start: x.start, end: x.end, incomplete: false, ...more });
    for (const c of a.commands) {
      if (c.kind === 'unknown') {
        const low = c.name.toLowerCase();
        const u = UNIX[low];
        const near = Bind.closest(c.name, [...Dict.INFO.values()].map((i) => i.name));
        const end = c.nameNode.end;
        const ascii = /^[\x21-\x7e]+$/.test(c.name);
        const typing = ascii && end === src.length && c.node.args.length === 0;
        if (u) say2(`${q(c.name)} は Linux などのコマンドで、Windows にはふつう入っていません。${u[1]}なら ${q(u[0])} です`, c.nameNode, { incomplete: false, unix: true });
        else if (near.length) {
          // Get-MyCommand のように、形の正しい名前は、自分で作ったコマンドかもしれない
          const [v, noun0 = ''] = c.name.split('-');
          const typo = !byVerb(c.name) || near.some((n) => n.toLowerCase().startsWith(`${v.toLowerCase()}-`) && Math.abs(n.length - v.length - 1 - noun0.length) <= 1);
          say2(`${q(c.name)} というコマンドは見つかりません。${near.map(q).join(' か ')} ではありませんか`, c.nameNode, { incomplete: typing || !typo, near });
        }
        else if (byVerb(c.name)) say2(`${q(c.name)} は、このツールの辞書にありません。モジュールを入れて使うコマンドなら動きますが、詳しい説明は出せません`, c.nameNode, { incomplete: true });
        else say2(`${q(c.name)} というコマンドは見つかりません${ascii ? '。自分で入れたプログラムなら動きますが、説明は出せません' : ''}`, c.nameNode, { incomplete: ascii, missing: true });
      }
      if (c.kind !== 'cmdlet') continue;
      const cmd = cmdHint(c);
      if (cmd) { say2(`${q(cmd[0])} は ${cmd[3] || 'cmd'} の書き方です。PowerShell で${cmd[1]}`, cmd[2], { fix: 'cmd' }); continue; }
      for (const u of c.bind.unknown) {
        const last = u.node.end === src.length;
        const name = u.node.name;
        if (name === '?') continue;
        // 取得先（プロバイダー）によって、引数が増える
        if (c.spec.module === 'PackageManagement') continue;
        const unix = u.reason !== 'extra' && (c.alias || c.builtIn) && unixHint(c, name);
        if (unix) say2(`${q(`${c.word} -${name}`)} は Linux の書き方です。PowerShell では ${q(unix)} です`, u.node, { incomplete: last && u.reason === 'many' });
        else if (u.reason === 'name') {
          const near = u.near.length ? `。${u.near.map((n) => q(`-${n}`)).join(' か ')} ではありませんか` : '';
          if (c.spec.params.length === c.spec.params.filter((p) => p.common).length && !c.info) continue;
          say2(`${q(c.name)} に ${q(`-${name}`)} という引数はありません${near}`, u.node, { incomplete: last, near: u.near });
        } else if (u.reason === 'many') say2(`${q(`-${name}`)} だけでは、どの引数か決まりません（${u.near.slice(0, 5).map((n) => q(`-${n}`)).join('、')}${u.near.length > 5 ? ' など' : ''}）`, u.node, { incomplete: last });
        else if (u.reason === 'twice') say2(`${q(`-${u.near[0]}`)} を 2 回書いています`, u.node);
        else if (u.reason === 'value') say2(`${q(`-${u.near[0]}`)} のあとに、値が要ります`, u.node, { incomplete: last || /^\s*$/.test(src.slice(u.node.end)) });
        else if (u.reason === 'splat') { if (u.name) say2(`${code(u.node)} の中の ${q(u.name)} は、${q(c.name)} の引数にありません${u.near.length ? `。${u.near.map(q).join(' か ')} ではありませんか` : ''}`, u.node); else say2(`${code(u.node)} の中の ${code(u.value)} を受け取る引数がありません`, u.node); }
        else if (u.reason === 'extra' && c.spec.loose) continue;
        else if (u.reason === 'extra' && u.node.type === 'scriptblock' && c.name === 'ForEach-Object' && !c.bind.get('Parallel') && ['ThrottleLimit', 'TimeoutSeconds', 'AsJob'].some((n) => c.bind.get(n))) {
          const names = ['ThrottleLimit', 'TimeoutSeconds', 'AsJob'].filter((n) => c.bind.get(n)).map((n) => q(`-${n}`)).join('、');
          say2(`${names} は ${q('-Parallel')} と一緒に使う引数なので、このままではエラーになります。${q('-Parallel { … }')} と書きます`, u.node);
        }
        else if (u.reason === 'extra') say2(`${code(u.node)} を受け取る引数がありません${u.node.type === 'string' ? `。空白を含む値なら、${q('"')} か ${q("'")} で囲みます` : ''}`, u.node);
      }
      for (const b of c.bind.bound) if (b.param && b.param.sw && b.value && !b.hidden && (bare(b.value) || {}).type === 'string') say2(`${q(`-${b.param.name}:`)} に書けるのは、${q('$true')} か ${q('$false')} です`, b.value);
      if (c.bind.clash) say2(`${q(c.name)} では、${c.bind.bound.filter((b) => b.param && !b.param.common && !b.param.sets.has('*')).map((b) => q(`-${b.param.name}`)).join(' と ')} を一緒に使えません`, c.node);
      for (const b of c.bind.bound) {
        if (!b.param || !b.value || b.hidden) continue;
        const t = literal(b.value);
        // -Attributes Directory+!Hidden のように、いくつもの値を + と , でつなぎ、! で打ち消せるもの
        if (t !== null && b.param.name === 'Attributes' && t.split(/[+,]/).every((x) => b.param.values.some((v) => v.toLowerCase() === x.trim().replace(/^!/, '').toLowerCase()))) continue;
        if (t !== null && b.param.values.length && !b.param.common && !(b.param.kind === 'e' && c.spec.seven && root.CmdletBind.ENCODING_NAME.test(t)) && b.value.type === 'string' && !b.param.values.some((v) => v.toLowerCase() === t.toLowerCase()) && !/^\d+$/.test(t) && !/[,*]/.test(t)) {
          const hits = b.param.values.filter((v) => v.toLowerCase().startsWith(t.toLowerCase()));
          if (hits.length !== 1) say2(`${q(`-${b.param.name}`)} に ${q(t)} は使えません。使えるのは ${b.param.values.slice(0, 8).map(q).join('、')}${b.param.values.length > 8 ? ' など' : ' '}です`, b.value, { incomplete: b.value.end === src.length });
        }
        if (t !== null && b.bad && b.param.kind === 'n') say2(`${q(`-${b.param.name}`)} には、数を書きます`, b.value);
      }
    }
    // 同じ名前は 2 回書けない
    root.PsParse.walk(a.ast, (x) => {
      if (x.type !== 'hash') return;
      const seen = new Set();
      for (const p of x.pairs) { const t = literal(p.key); if (t === null) continue; if (seen.has(t.toLowerCase())) say2(`${q('@{ }')} の中に、${q(t)} を 2 回書いています`, p.key); seen.add(t.toLowerCase()); }
    });
    // dir /s や kill -9 のような、cmd や Linux でのオプション
    // cmd の start の書き方。start ["題名"] [/オプション] 動かすもの 引数 …
    function startHint(c) {
      const START = { wait: '-Wait', w: '-Wait', b: '-NoNewWindow', min: '-WindowStyle Minimized', max: '-WindowStyle Maximized', d: '-WorkingDirectory' };
      const args = c.node.args;
      const str = (x) => x && x.type === 'string';
      const isOpt = (x) => str(x) && x.kind === 'bare' && /^\/(?:wait|w|b|min|max|d|i|low|normal|high|realtime|abovenormal|belownormal|separate|shared)$/i.test(x.value);
      const program = (x) => str(x) && !/^\w+:\/\//.test(literal(x) || '') && (/\.(?:exe|com|bat|cmd|msi)$/i.test(literal(x) || '') || Boolean(Dict.nativeOf(literal(x) || '')));
      const inner = (x) => str(x) && x.kind === 'bare' && root.CmdletShellCall.isInner(x.value);
      const opts = [];
      const extra = [];
      let title = null;
      let dir = null;
      let k = 0;
      for (; k < args.length; k++) {
        const x = args[k];
        if (isOpt(x)) { opts.push(x); if (/^\/d$/i.test(x.value) && args[k + 1]) { k++; dir = args[k]; } continue; }
        // はじめの " " は、窓の題名。パスやプログラムの名前なら、動かすものとみなす
        const next = args[k + 1];
        if (!title && str(x) && x.kind !== 'bare' && next && !/[\\/]|\.\w{2,4}$/.test(x.value || '') && !Dict.nativeOf(x.value || '') && (!x.value || opts.length || isOpt(next) || inner(next) || program(next))) { title = x; continue; }
        break;
      }
      const target = args[k];
      if (!target || !(title || opts.length || inner(target))) return null;
      const odd = [...(title ? [title] : []), ...opts];
      const rest = src.slice(target.start, args[args.length - 1].end);
      const label = `start ${src.slice(args[0].start, (inner(target) ? target : args[k - 1]).end)}`;
      if (inner(target)) return [label, `は ${q(`cmd /c ${rest}`)} です（${q('start')} は ${q('Start-Process')} の別名で、${q(target.value)} は cmd の中だけにあるコマンドです）`, target, '', `cmd /c ${rest}`, odd];
      // 動かすものより後ろは、まとめて -ArgumentList に渡す
      const tail = args.slice(k + 1);
      const words = tail.length ? src.slice(tail[0].start, tail[tail.length - 1].end) : '';
      for (const x of opts) { const t = START[x.value.slice(1).toLowerCase()]; if (t && !extra.includes(t)) extra.push(t === '-WorkingDirectory' ? `${t} ${dir ? a.textOf(dir) : ''}` : t); }
      const known = opts.every((x) => START[x.value.slice(1).toLowerCase()]) && args.every(str) && !/[$`]/.test(words);
      const text = ['Start-Process', a.textOf(target), ...(words ? [`-ArgumentList '${words.replace(/'/g, "''")}'`] : []), ...extra].join(' ');
      const why = title ? `。このままでは、${q(a.textOf(title))} を、窓の題名ではなく、動かすものとして読みます` : '';
      return [label, `は ${q(known ? text : ['Start-Process 動かすもの', ...extra].join(' '))} です${why}`, title || opts[0], '', known ? text : '', odd];
    }
    function cmdHint(c) {
      if (!c.alias) return null;
      const w = String(c.word).toLowerCase();
      const sig = w === 'kill' && c.node.args[0] && /^-(?:1|2|9|15|SIG\w+|HUP|INT|KILL|TERM)$/i.exec(a.textOf(c.node.args[0]));
      if (sig) {
        const ids = c.node.args.slice(1).map((x) => a.textOf(x));
        // -9 は、聞かずに止める。Stop-Process は、ほかの人のプロセスのときに聞いてくるので、-Force を付ける
        const force = /^-(?:9|(?:SIG)?KILL)$/i.test(sig[0]) ? ' -Force' : '';
        return [`kill ${sig[0]}`, `は ${q(`Stop-Process -Id 番号${force}`)} です`, c.node.args[0], 'Linux', ids.length && ids.every((x) => /^\d+$/.test(x)) ? `Stop-Process -Id ${ids.join(', ')}${force}` : '', [c.node.args[0]]];
      }
      if (w === 'start') return startHint(c);
      const H = {
        dir: { s: 'Get-ChildItem -Recurse', b: 'Get-ChildItem -Name', a: 'Get-ChildItem -Force', ad: 'Get-ChildItem -Directory', 'a:d': 'Get-ChildItem -Directory', od: 'Get-ChildItem | Sort-Object LastWriteTime', 'o:d': 'Get-ChildItem | Sort-Object LastWriteTime', w: 'Get-ChildItem | Format-Wide' },
        del: { s: 'Remove-Item -Recurse', f: 'Remove-Item -Force', q: 'Remove-Item' }, rd: { s: 'Remove-Item -Recurse', q: 'Remove-Item -Recurse' },
        copy: { y: 'Copy-Item', v: 'Copy-Item' }, move: { y: 'Move-Item' }, cd: { d: 'Set-Location' },
      };
      H.erase = H.del;
      H.rmdir = H.rd;
      H.chdir = H.cd;
      if (w === 'set') {
        const [x, y] = c.node.args;
        const t = x && x.type === 'string' && x.kind === 'bare' ? x.value : '';
        const m = /^([A-Za-z_]\w*)=(.*)$/.exec(t);
        if (m) return [`set ${t}`, `環境変数に値を入れるなら ${q(`$env:${m[1]} = ${/%\w+%/.test(m[2]) ? `"${m[2].replace(/%(\w+)%/g, '$env:$1')}"` : `'${m[2].replace(/'/g, "''")}'`}`)} です`, c.node, '', !y && !m[2].includes('%') ? `$env:${m[1]} = '${m[2].replace(/'/g, "''")}'` : '', [x]];
        if (/^\/p$/i.test(t) && y) return ['set /p', `キーボードからの入力を変数に入れるなら ${q('$名前 = Read-Host')} です`, x];
        if (/^\/a$/i.test(t) && y) return ['set /a', `計算した結果を変数に入れるなら ${q('$名前 = 式')} です`, x];
        return null;
      }
      if (!H[w]) return null;
      const opts = c.node.args.filter((x) => x.type === 'string' && x.kind === 'bare' && /^\/[a-z]/i.test(x.value) && H[w][x.value.slice(1).toLowerCase()]);
      if (!opts.length) return null;
      const all = [...new Set(opts.map((x) => H[w][x.value.slice(1).toLowerCase()]))];
      // いくつも付けたときは、足す引数をまとめる
      const [head] = all[0].split(' ');
      const plain = all.every((t) => !t.includes('|'));
      const text = plain ? [head, ...new Set(all.flatMap((t) => t.split(' ').slice(1)))].join(' ') : all[0];
      // 組み立ての欄で、PowerShell の書き方に直すときの文
      const rest = c.node.args.filter((x) => !opts.includes(x)).map((x) => a.textOf(x));
      return [`${c.word} ${opts.map((x) => x.value).join(' ')}`, `は ${q(text)} です`, opts[0], '', text.replace(/^\S+/, (n) => [n, ...rest].join(' ')), opts];
    }
    // ls -la のような、Linux でのオプション
    function unixHint(c, name) {
      const H = {
        ls: { la: 'Get-ChildItem -Force', al: 'Get-ChildItem -Force', l: 'Get-ChildItem', a: 'Get-ChildItem -Force', lh: 'Get-ChildItem', ltr: 'Get-ChildItem | Sort-Object LastWriteTime', lt: 'Get-ChildItem | Sort-Object LastWriteTime -Descending', lah: 'Get-ChildItem -Force', R: 'Get-ChildItem -Recurse' },
        rm: { rf: 'Remove-Item -Recurse -Force', fr: 'Remove-Item -Recurse -Force' }, cp: { rf: 'Copy-Item -Recurse -Force', a: 'Copy-Item -Recurse' }, ps: { ef: 'Get-Process', aux: 'Get-Process' }, mkdir: { p: 'mkdir' }, cat: { n: 'Get-Content' }, kill: { 9: 'Stop-Process -Force' }, sort: { r: 'Sort-Object -Descending', n: 'Sort-Object' }, dir: { s: 'Get-ChildItem -Recurse' },
        curl: { X: 'Invoke-WebRequest -Method', H: 'Invoke-WebRequest -Headers', o: 'Invoke-WebRequest -OutFile', L: 'Invoke-WebRequest', s: 'Invoke-WebRequest', sSL: 'Invoke-WebRequest', fsSL: 'Invoke-WebRequest', d: 'Invoke-WebRequest -Body' },
      }[String(c.word).toLowerCase()];
      return (H && H[name]) || '';
    }

    if (prompts.length) {
      const [m] = prompts;
      errors.push({ message: `${q(m[0].trim())} は、PowerShell の画面に出ている印で、コマンドではありません。このままでは動きません。印を除いた部分を説明しています`, start: m.index, end: m.index + m[0].trimEnd().length, incomplete: false, fix: 'prompt' });
    }

    const list = a.ast.body.concat((a.ast.named || []).map((n) => ({ ...n, type: 'body', body: n.body.body || n.body })));
    let steps = [];
    let rows = [];
    const top = [...(a.ast.params && a.ast.params.length ? [step({ start: a.ast.params[0].start, end: a.ast.params[a.ast.params.length - 1].end }, `引数 ${a.ast.params.map((p) => code(p.name)).join('、')} を受け取る`, { kind: 'note' })] : [])];
    // #Requires は、メモ書きではなく、動かす前に確かめる条件
    const needs = new Set(a.tree.comments.filter((c) => !c.block && /^#requires\s+-/i.test(c.text) && !src.slice(c.start ? src.lastIndexOf('\n', c.start - 1) + 1 : 0, c.start).trim()));
    const need = (c) => {
      const out = [];
      const has = (re) => re.exec(c.text);
      const v = has(/-Version\s+([\d.]+)/i);
      const m = has(/-Modules?\s+(.+?)(?=\s+-\w|$)/i);
      const e = has(/-PSEdition\s+(\w+)/i);
      if (v) out.push(`PowerShell の版が ${q(v[1])} 以上の`);
      if (e) out.push(/^core$/i.test(e[1]) ? 'PowerShell 6 か 7 の' : 'Windows PowerShell の');
      if (has(/-RunAs/i)) out.push('管理者として動かしている');
      if (m) out.push(`モジュール ${q(m[1].trim())} が入っている`);
      return out.length ? `${out.map((t, k) => (k < out.length - 1 ? t.replace(/の$/, '') : t)).join('、かつ、')}ときだけ動く。そうでなければ、はじめる前に止まる` : '動かすための条件を書く行';
    };
    steps = [...[...needs].map((c) => step(c, need(c), { kind: 'note' })), ...top, ...(a.ast.using || []).flatMap(statement), ...stepsOf(blockBody(a.ast))];
    rows = [...(a.ast.using || []).flatMap(rowsOf), ...paramRows(a.ast), ...list.flatMap(rowsOf)];
    rows.push(...a.tree.comments.map((c) => (needs.has(c) ? row(c, need(c), { kind: 'op' }) : row(c, 'メモ書き（コメント）。動かない', { kind: 'comment' }))));
    rows.sort((x, y) => x.start - y.start);
    errors.sort((x, y) => Number(x.incomplete) - Number(y.incomplete) || x.start - y.start);

    const out = { src: input, a, steps, rows, errors, commands: a.commands, keywords: a.tree.keywords, operators: a.tree.operators, comments: a.tree.comments, seven: a.tree.seven, effect: effect.summary(), warnings: [], subs: subsOf(a.ast) };
    shortCode(steps);
    const depthOf = depthIn(out.subs);
    markSubs(steps, depthOf, 0);
    markSubs(rows, depthOf, 0);
    // 構文の誤りがあって、読めない所があれば、変更は見つからないとは言えない
    if (out.effect && /^(?:read|shell)$/.test(out.effect.level) && a.tree.errors.length) out.effect = null;
    if (root.CmdletDanger) out.warnings = root.CmdletDanger.check(out);
    out.effect = root.RiskRules.doubt(out.effect, out.warnings.filter((w) => !w.idle));
    return out;
  }

  // 文の中に書いてあるコードが長いものは、はじめだけにする
  const LONG_CODE = 300;
  function shortCode(steps) {
    for (const x of steps) {
      if (x.text.length > LONG_CODE) x.text = x.text.replace(/\u0001([^\u0002]*)\u0002/g, (all, t) => (t.length > LONG_CODE ? `\u0001${t.slice(0, LONG_CODE - 1)}…\u0002` : all));
      if (x.kids) shortCode(x.kids);
    }
  }

  // $( ) の範囲と、入れ子の深さ
  function subsOf(ast) {
    const out = [];
    root.PsParse.walk(ast, (x) => { if (x.type === 'subexpr') out.push({ start: x.start, end: x.end, depth: 1, open: 2, close: 1 }); });
    out.sort((x, y) => x.start - y.start || y.end - x.end);
    const open = []; // 今の所を囲んでいるもの
    for (const s of out) {
      while (open.length && open[open.length - 1].end <= s.start) open.pop();
      s.depth += open.length;
      open.push(s);
    }
    return out;
  }
  // 範囲を囲む $( ) の数を返す関数。subs は、はじまる順に並べたもの
  function depthIn(subs) {
    const up = []; // 1 つ外側の番号
    const open = [];
    subs.forEach((s, k) => {
      while (open.length && subs[open[open.length - 1]].end <= s.start) open.pop();
      up[k] = open.length ? open[open.length - 1] : -1;
      open.push(k);
    });
    return (x) => {
      // x より前ではじまる、最後のもの
      let [low, high] = [0, subs.length];
      while (low < high) { const mid = (low + high) >> 1; if (subs[mid].start < x.start) low = mid + 1; else high = mid; }
      let k = low - 1;
      while (k >= 0 && subs[k].end <= x.end) k = up[k];
      return k < 0 ? 0 : subs[k].depth;
    };
  }
  // $( ) の中のコマンドの説明に、入れ子の深さを付ける。画面では、入力欄の範囲と同じ色にする
  function markSubs(list, depthOf, outer) {
    for (const x of list) {
      const depth = depthOf(x);
      if (depth > outer) x.sub = depth;
      if (x.kids) markSubs(x.kids, depthOf, depth);
    }
  }

  root.CmdletExplain = { explain, fixPrompt, VERBS, byVerb, UNIX, codeOf };
}(typeof window === 'undefined' ? globalThis : window));
