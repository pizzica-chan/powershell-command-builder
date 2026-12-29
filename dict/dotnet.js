/* 式で使うもの（自動変数、項目の名前、型、メソッド）の説明 */
(function (root) {
  'use strict';

  const table = (text) => new Map(text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [k, ...v] = l.split(' | '); return [k.toLowerCase(), v.length > 1 ? v : v[0]]; }));

  // 自動変数
  const VARS = table(`
    _ | パイプで渡ってきた、今見ているもの
    PSItem | パイプで渡ってきた、今見ているもの（$_ と同じ）
    null | 何もない（空）
    true | 正しい（True）
    false | 正しくない（False）
    ? | 直前のコマンドがうまくいったか
    $ | 直前に打った行の、最後の語
    ^ | 直前に打った行の、最初の語
    args | 名前を付けずに渡された引数の一覧
    input | パイプで受け取ったもの
    Error | 起きたエラーの一覧（新しい順）
    HOME | ホームフォルダーの場所
    PWD | 今いる場所
    PID | この PowerShell のプロセス ID
    PROFILE | 起動したときに読む設定ファイルの場所
    PSHOME | PowerShell の入っている場所
    PSScriptRoot | このスクリプトのあるフォルダー
    PSCommandPath | このスクリプトのファイルの場所
    PSVersionTable | PowerShell の版の情報
    PSCulture | 今の地域の設定
    PSUICulture | 今の表示言語
    PSCmdlet | 動いているコマンド自身
    PSBoundParameters | 渡された引数の一覧
    MyInvocation | どう呼ばれたかの情報
    LASTEXITCODE | 直前に動かしたプログラムの終了コード（0 なら成功）
    Matches | -match で見つかった部分
    OFS | 配列を文字にするときの区切り
    Host | 使っている PowerShell の画面
    ExecutionContext | PowerShell の中の仕組み
    ErrorActionPreference | エラーが起きたときの動きの既定
    WarningPreference | 警告が出たときの動きの既定
    VerbosePreference | 詳しい経過を出すかの既定
    DebugPreference | 調査用の文を出すかの既定
    InformationPreference | お知らせを出すかの既定
    ProgressPreference | 進み具合を出すかの既定
    ConfirmPreference | 確かめるかの既定
    WhatIfPreference | 試すだけにするかの既定
    IsWindows | Windows で動いているか
    IsLinux | Linux で動いているか
    IsMacOS | macOS で動いているか
    this | このオブジェクト自身
    foreach | 今の繰り返し
    switch | 今の switch
    StackTrace | 直前のエラーが起きた所
    PSDefaultParameterValues | 引数の既定の値
    OutputEncoding | 外部プログラムに渡すときの文字コード
    FormatEnumerationLimit | 表で、中の値をいくつまで出すか
    ENV | 環境変数
  `);

  const ENV = table(`
    PATH | コマンドを探すフォルダーの一覧
    USERNAME | サインインしているユーザーの名前
    USERPROFILE | ユーザーのフォルダーの場所
    COMPUTERNAME | パソコンの名前
    TEMP | 一時ファイルの置き場所
    TMP | 一時ファイルの置き場所
    APPDATA | アプリの設定の置き場所
    LOCALAPPDATA | このパソコンだけの、アプリの設定の置き場所
    PROGRAMFILES | アプリの入っているフォルダー
    PROGRAMDATA | 全員で使う、アプリのデータの置き場所
    SYSTEMROOT | Windows のフォルダー
    WINDIR | Windows のフォルダー
    SYSTEMDRIVE | Windows の入っているドライブ
    HOMEDRIVE | ホームフォルダーのあるドライブ
    HOMEPATH | ホームフォルダーの、ドライブより後ろ
    USERDOMAIN | ユーザーのドメイン
    PSMODULEPATH | モジュールを探すフォルダーの一覧
    PROCESSOR_ARCHITECTURE | CPU の種類
    NUMBER_OF_PROCESSORS | CPU の数
    PATHEXT | プログラムとして動かす拡張子の一覧
    OS | OS の名前
    LANG | 言語の設定
  `);

  // 項目の意味。前のコマンドが返すものの種類ごと
  const PROPS = {
    file: table(`
      Name | 名前
      FullName | 場所と名前
      BaseName | 拡張子を除いた名前
      Extension | 拡張子
      Length | 大きさ
      LastWriteTime | 更新日時
      CreationTime | 作成日時
      LastAccessTime | 最後に読まれた日時
      Directory | 入っているフォルダー
      DirectoryName | 入っているフォルダーの場所
      PSIsContainer | フォルダーか
      Attributes | 属性
      Mode | 種類と属性
      IsReadOnly | 読み取り専用か
      Exists | あるか
      Parent | 親のフォルダー
      LinkType | リンクの種類
      Target | リンクの先
      VersionInfo | 版の情報
    `),
    process: table(`
      Name | 名前
      ProcessName | 名前
      Id | プロセス ID
      CPU | 使った CPU の時間
      WS | 使っているメモリ
      WorkingSet | 使っているメモリ
      WorkingSet64 | 使っているメモリ
      PM | 割り当てたメモリ
      VM | 仮想メモリ
      Handles | 開いているハンドルの数
      StartTime | 始まった日時
      Path | プログラムの場所
      Company | 作った会社
      MainWindowTitle | 画面の題名
      Responding | 応答しているか
      UserName | 動かしているユーザー
      HasExited | 終わっているか
      ExitCode | 終了コード
      Threads | スレッド
      SessionId | セッション ID
    `),
    service: table(`
      Name | サービスの名前
      DisplayName | 表示名
      Status | 状態
      StartType | 始まり方
      DependentServices | このサービスに頼っているサービス
      ServicesDependedOn | このサービスが必要としているサービス
    `),
    tcp: table(`
      LocalAddress | ローカルの IP アドレス
      LocalPort | ローカルポート
      RemoteAddress | リモートの IP アドレス
      RemotePort | リモートポート
      State | 状態
      OwningProcess | 使っているプロセス ID
      CreationTime | 始まった日時
    `),
    event: table(`
      TimeCreated | 起きた日時
      TimeGenerated | 起きた日時
      Id | イベント ID
      EventID | イベント ID
      Level | レベルの番号
      LevelDisplayName | レベル
      EntryType | 種類
      ProviderName | 書き込んだ元
      Source | 書き込んだ元
      Message | 文
      LogName | ログの名前
      MachineName | パソコンの名前
    `),
    match: table(`
      Path | 見つかったファイル
      Filename | 見つかったファイルの名前
      LineNumber | 行の番号
      Line | 見つかった行
      Matches | 見つかった部分
      Pattern | 探したもの
    `),
    group: table(`
      Name | まとめた値
      Count | 個数
      Group | まとめられたもの
    `),
    measure: table(`
      Count | 個数
      Sum | 合計
      Average | 平均
      Maximum | 最大
      Minimum | 最小
      Lines | 行数
      Words | 単語の数
      Characters | 文字の数
      StandardDeviation | 標準偏差
    `),
    command: table(`
      Name | 名前
      CommandType | 種類
      Source | 入っているモジュール
      ModuleName | 入っているモジュール
      Version | 版
      Definition | 中身
      Parameters | 引数
    `),
    web: table(`
      StatusCode | 結果の番号（200 など）
      Content | 中身
      Headers | ヘッダー
      Links | リンク
      RawContent | 受け取ったままの中身
    `),
    date: table(`
      Year | 年
      Month | 月
      Day | 日
      Hour | 時
      Minute | 分
      Second | 秒
      DayOfWeek | 曜日
      DayOfYear | 1 年の何日目か
      Date | 日付（時刻は 0 時）
      TimeOfDay | 時刻
      Ticks | 細かい時刻の数
    `),
    volume: table(`
      DriveLetter | ドライブの文字
      FileSystemLabel | ドライブの名前
      FileSystem | 形式
      Size | 大きさ
      SizeRemaining | 空き
      HealthStatus | 状態
      Used | 使っている量
      Free | 空き
    `),
    adapter: table(`
      Name | 名前
      Status | 状態
      MacAddress | MAC アドレス
      LinkSpeed | 速さ
      InterfaceDescription | 機器の説明
      ifIndex | 番号
    `),
    hotfix: table(`
      HotFixID | 更新プログラムの番号（KB…）
      InstalledOn | 入れた日時
      InstalledBy | 入れたユーザー
      Description | 種類
    `),
    task: table(`
      TaskName | タスクの名前
      TaskPath | タスクのフォルダー
      State | 状態
      LastRunTime | 最後に動いた日時
      NextRunTime | 次に動く日時
      LastTaskResult | 最後に動いたときの結果
    `),
    user: table(`
      Name | 名前
      Enabled | 使えるか
      LastLogon | 最後にサインインした日時
      FullName | 氏名などの表示名
      SID | ID（SID）
      Description | 説明
    `),
    ad: table(`
      Name | 名前
      DisplayName | 表示名
      SamAccountName | ログオン名
      UserPrincipalName | サインインに使う名前（UPN）
      DistinguishedName | Active Directory の中の場所
      GivenName | 名
      Surname | 姓
      Enabled | 使えるか
      LockedOut | ロックされているか
      LastLogonDate | 最後にサインインした日時
      PasswordLastSet | 最後にパスワードを変えた日時
      PasswordNeverExpires | パスワードに期限がないか
      PasswordExpired | パスワードの期限が切れているか
      EmailAddress | メールアドレス
      Mail | メールアドレス
      Department | 部署
      Title | 役職
      Description | 説明
      MemberOf | 入っているグループ
      Manager | 上司
      OperatingSystem | OS の名前
      IPv4Address | IP アドレス
      ObjectClass | 種類
      whenCreated | 作った日時
      whenChanged | 変えた日時
      SID | ID（SID）
    `),
    error: table(`
      Exception | エラーの中身
      Message | エラーの文
      InvocationInfo | 起きた所の情報
      CategoryInfo | エラーの分類
      ScriptStackTrace | 起きた所までの道筋
      TargetObject | エラーの対象
      ErrorDetails | 詳しい文
    `),
    string: table(`
      Length | 文字の数
    `),
    hash: table(`
      Keys | 名前の一覧
      Values | 値の一覧
      Count | 組の数
    `),
    any: table(`
      Name | 名前
      Count | 個数
      Length | 長さ
      Key | 名前
      Value | 値
      Keys | 名前の一覧
      Values | 値の一覧
    `),
  };
  const OUTPUT = {
    'get-childitem': 'file', 'get-item': 'file', 'new-item': 'file', 'copy-item': 'file', 'move-item': 'file', 'rename-item': 'file', 'get-process': 'process', 'start-process': 'process', 'get-service': 'service', 'start-service': 'service', 'stop-service': 'service', 'restart-service': 'service',
    'get-nettcpconnection': 'tcp', 'get-netudpendpoint': 'tcp', 'get-winevent': 'event', 'get-eventlog': 'event', 'select-string': 'match', 'group-object': 'group', 'measure-object': 'measure', 'get-command': 'command', 'invoke-webrequest': 'web', 'get-date': 'date',
    'get-aduser': 'ad', 'get-adcomputer': 'ad', 'get-adgroup': 'ad', 'get-adgroupmember': 'ad', 'get-adobject': 'ad', 'get-adprincipalgroupmembership': 'ad', 'search-adaccount': 'ad',
    'get-volume': 'volume', 'get-psdrive': 'volume', 'get-netadapter': 'adapter', 'get-localuser': 'user', 'get-localgroup': 'user', 'get-hotfix': 'hotfix', 'get-scheduledtask': 'task', 'get-scheduledtaskinfo': 'task',
  };
  // 受け取ったものを、同じ種類のまま渡すコマンド
  const SAME = new Set(['where-object', 'sort-object', 'select-object', 'tee-object', 'get-unique', 'foreach-object']);

  // 中身の種類の書き方
  //   file              PROPS の名前。none は、項目も、文字列のメソッドもないもの。空は、分からないもの
  //   file#Name|Size    Select-Object などで、項目を選んだもの。[pscustomobject]@{ } は、#Name|Size
  //   file+process      どちらか
  const cutKind = (kind) => (kind || '').split('+').map((x) => { const [base, names] = x.split('#'); return { base, names: names === undefined ? null : names.split('|').filter(Boolean) }; });
  // 使える項目。名前（小文字） → 説明（なければ空）
  const propsBy = new Map();
  function propsOf(kind) {
    if (!propsBy.has(kind)) {
      const out = new Map();
      const put = (n, t) => { if (!out.get(n)) out.set(n, t); };
      for (const { base, names } of cutKind(kind)) {
        if (names) for (const n of names) put(n.toLowerCase(), (PROPS[base === 'hash' || !PROPS[base] ? 'any' : base].get(n.toLowerCase())) || '');
        if ((!names || base === 'hash') && PROPS[base]) for (const [n, t] of PROPS[base]) put(n, t);
      }
      if (propsBy.size > 2000) propsBy.clear();
      propsBy.set(kind, out);
    }
    return propsBy.get(kind);
  }
  // 項目の名前の、書いたとおりの大文字と小文字。決まっていなければ null
  function nameIn(kind, low) {
    for (const { names } of cutKind(kind)) for (const n of names || []) if (n.toLowerCase() === low && n !== low) return n;
    return null;
  }
  // どちらになるか決まらないとき。片方がまだ決まっていなければ、もう片方にする。分からないものが混じると、分からない
  function eitherKind(x, y) {
    if (x === y || y === undefined || y === 'none') return x;
    if (x === undefined || x === 'none') return y;
    if (!x || !y) return '';
    const all = [...new Set([...x.split('+'), ...y.split('+')])];
    return all.length > 4 ? '' : all.join('+');
  }
  // 項目を選んだあとの種類。names は、選んだ名前（* も使える）
  function pickKind(kind, names, without = []) {
    if (names.some((n) => typeof n !== 'string' || /[#|+]/.test(n))) return '';
    const wild = (n) => new RegExp(`^${n.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, 'i');
    const all = [...propsOf(kind).keys()].map((n) => nameIn(kind, n) || n);
    if (names.some((n) => /[*?]/.test(n)) && !all.length) return '';
    const out = new Map();
    for (const n of names) for (const m of /[*?]/.test(n) ? all.filter((x) => wild(n).test(x)) : [n]) if (!out.has(m.toLowerCase()) && !without.some((w) => typeof w === 'string' && wild(w).test(m))) out.set(m.toLowerCase(), m);
    const [first, ...rest] = cutKind(kind);
    return `${rest.length || first.base === 'hash' || first.base === 'none' ? '' : first.base}#${[...out.values()].join('|')}`;
  }
  // 型の名前から決まる種類。決まらなければ undefined
  function kindOfType(name) {
    const t = typeKey(String(name || '').replace(/\[\]$/, ''));
    if (/^(?:string|char)$/.test(t)) return 'string';
    if (/^(?:s?byte|u?int(?:16|32|64)?|u?short|u?long|double|float|single|decimal|bigint|bool|boolean|switch|management\.automation\.switchparameter|guid|regex|scriptblock|void)$/.test(t)) return 'none';
    if (/^(?:datetime|datetimeoffset)$/.test(t)) return 'date';
    if (/^io\.(?:fileinfo|directoryinfo|filesysteminfo)$/.test(t)) return 'file';
    if (t === 'diagnostics.process') return 'process';
    if (t === 'serviceprocess.servicecontroller') return 'service';
    if (/^(?:hashtable|collections\.hashtable|collections\.idictionary)$/.test(t)) return 'hash';
    return undefined;
  }

  // 型。よく使うものだけ
  const TYPES = table(`
    string | 文字列
    int | 整数
    int32 | 整数
    long | 大きな整数
    int64 | 大きな整数
    double | 小数
    float | 小数
    decimal | 桁の正確な小数
    bool | True か False
    switch | 付けるか付けないかだけの引数
    char | 1 文字
    byte | 0 から 255 の数
    array | 配列
    hashtable | ハッシュテーブル
    ordered | 順番を保つハッシュテーブル
    pscustomobject | 項目を持つデータ
    psobject | 何でも入るもの
    object | 何でも入るもの
    datetime | 日時
    timespan | 時間の長さ
    regex | 正規表現
    xml | XML
    guid | 重ならない ID（GUID）
    version | 版の番号
    uri | URL
    ipaddress | IP アドレス
    scriptblock | あとで動かすコマンド
    securestring | 暗号化した文字列
    pscredential | ユーザー名とパスワード
    void | 何も返さない（結果を捨てる）
    math | 計算
    system.io.fileinfo | ファイル
    system.io.directoryinfo | フォルダー
    mailaddress | メールアドレス
    ref | 変数そのもの
    type | 型
    system.exception | エラー
  `);

  // 型に付いているメソッド（::）。1 つ目が判定（r 変更が見つからない、s 中だけ、c 変更あり）、2 つ目が説明。{1} は引数、{*} はすべて
  const STATIC = table(`
    math::round | r | {1} を[2:、小数点以下 {2} 桁で]丸める[!2:（ちょうど半分のときは、偶数のほうに）]
    math::floor | r | {1} の小数点以下を切り捨てる
    math::ceiling | r | {1} の小数点以下を切り上げる
    math::truncate | r | {1} の小数点以下を取り除く
    math::abs | r | {1} の絶対値を求める
    math::max | r | {1} と {2} の大きいほうを選ぶ
    math::min | r | {1} と {2} の小さいほうを選ぶ
    math::pow | r | {1} の {2} 乗を求める
    math::sqrt | r | {1} の平方根を求める
    math::log | r | {1} の対数を求める
    math::sign | r | {1} が正か負かを調べる
    string::isnullorempty | r | {1} が空かを調べる
    string::isnullorwhitespace | r | {1} が空か、空白だけかを調べる
    string::join | r | {2+} を {1} でつないで、1 つの文字列にする
    string::format | r | [2:{2+} を、]{1} の形に当てはめる
    string::concat | r | {*} をつなぐ
    string::compare | r | {1} と {2} を比べる
    datetime::now | r | 今の日時
    datetime::utcnow | r | 今の日時（世界標準時）
    datetime::today | r | 今日の日付
    datetime::parse | r | {1} を日時として読む
    datetime::parseexact | r | {1} を {2} の形の日時として読む
    datetime::daysinmonth | r | {1} 年 {2} 月の日数を調べる
    datetime::isleapyear | r | {1} 年がうるう年かを調べる
    timespan::fromseconds | r | {1} 秒の長さ
    timespan::fromminutes | r | {1} 分の長さ
    timespan::fromhours | r | {1} 時間の長さ
    timespan::fromdays | r | {1} 日の長さ
    guid::newguid | r | 重ならない ID を新しく作る
    guid::empty | r | 空の ID
    environment::getenvironmentvariable | r | 環境変数 {1} [2:（範囲は {2}）]の値を取り出す
    environment::setenvironmentvariable | c | 環境変数 {1} を[2=null:消す][!2=null: {2} にする][3:（範囲は {3}）][!3:（この PowerShell の中だけ）][2=null&!3:。PowerShell 7.5 からは消えずに、中身が空になる]
    environment::getfolderpath | r | 特別なフォルダー {1} の場所を調べる
    environment::newline | r | 改行
    runtime.interopservices.marshal::securestringtobstr | s | 暗号化した文字列 {1} を、読める形でメモリに置く
    runtime.interopservices.marshal::ptrtostringauto | r | メモリに置いた文字列 {1} を取り出す
    runtime.interopservices.marshal::ptrtostringbstr | r | メモリに置いた文字列 {1} を取り出す
    runtime.interopservices.marshal::zerofreebstr | s | メモリに置いた文字列 {1} を消す
    runtime.interopservices.marshal::releasecomobject | s | {1} を使い終わったことにする
    environment::machinename | r | パソコンの名前
    environment::username | r | ユーザーの名前
    environment::osversion | r | OS の版
    environment::processorcount | r | CPU の数
    environment::currentdirectory | r | .NET での今いる場所
    environment::exit | s | PowerShell を終える[1:（終了コードは {1}）]
    io.path::combine | r | {*} をつないで、1 つの場所にする
    io.path::getfilename | r | {1} のファイル名の部分を取り出す
    io.path::getfilenamewithoutextension | r | {1} の、拡張子を除いたファイル名を取り出す
    io.path::getextension | r | {1} の拡張子を取り出す
    io.path::getdirectoryname | r | {1} のフォルダーの部分を取り出す
    io.path::getfullpath | r | {1} を、絶対パスにする
    io.path::gettemppath | r | 一時ファイルの置き場所を調べる
    io.path::gettempfilename | c | 一時ファイルを作る
    io.path::changeextension | r | {1} の拡張子を {2} に替えた名前を作る
    io.path::getrandomfilename | r | ランダムな名前を作る
    io.path::ispathrooted | r | {1} が、ドライブからの場所かを調べる
    io.file::exists | r | ファイル {1} があるかを調べる
    io.file::readalltext | r | {1} の中身を、1 つの文字列として読む
    io.file::readalllines | r | {1} の中身を、行ごとに読む
    io.file::readlines | r | {1} の中身を、1 行ずつ読む
    io.file::readallbytes | r | {1} の中身を、バイトの並びとして読む
    io.file::writealltext | c | {1} に {2} を[3:、{3} で]書き込む（もとの中身は消える）
    io.file::writealllines | c | {1} に {2} を[3:、{3} で] 1 行ずつ書き込む（もとの中身は消える）
    io.file::writeallbytes | c | {1} に、バイトの並びを書き込む（もとの中身は消える）
    io.file::appendalltext | c | {1} の終わりに {2} を[3:、{3} で]書き足す
    io.file::appendalllines | c | {1} の終わりに {2} を 1 行ずつ書き足す
    io.file::copy | c | {1} を {2} にコピーする[3:（{3} が True なら、同じ名前があれば上書きする）][!3:（同じ名前があればエラーになる）]
    io.file::move | c | {1} を {2} に移す[3:（{3} が True なら、同じ名前があれば上書きする）][!3:（同じ名前があればエラーになる）]
    io.file::replace | c | {2} の中身を {1} のものに置き換えて、{1} をなくす（もとの中身は {3} に残す）
    io.file::createtext | c | ファイル {1} を作って、書き込めるように開く（もとの中身は消える）
    io.file::delete | c | ファイル {1} を消す
    io.file::create | c | ファイル {1} を作る（同じ名前があれば空にする）
    io.file::opentext | r | {1} を、文字として読むために開く
    io.file::appendtext | c | {1} の終わりに、文字を書き足すために開く（なければ作る）
    io.file::openread | r | {1} を読むために開く
    io.file::openwrite | c | {1} を、書き込むために開く（もとの中身は、先頭から上書きする。なければ作る）
    io.file::getlastwritetime | r | {1} の更新日時を調べる
    io.file::setlastwritetime | c | {1} の更新日時を {2} に変える
    io.directory::exists | r | フォルダー {1} があるかを調べる
    io.directory::createdirectory | c | フォルダー {1} を作る
    io.directory::delete | c | フォルダー {1} を消す
    io.directory::move | c | フォルダー {1} を {2} に移す
    io.directory::getfiles | r | {1} の中のファイルの一覧を取り出す
    io.directory::getdirectories | r | {1} の中のフォルダーの一覧を取り出す
    io.directory::enumeratefiles | r | {1} の中のファイルを、1 つずつ取り出す
    io.directory::setcurrentdirectory | s | .NET での今いる場所を {1} に移す
    convert::toint32 | r | {1} を整数にする
    convert::toint64 | r | {1} を大きな整数にする
    convert::tostring | r | {1} を文字列にする[2:（{2} 進数で）]
    convert::todouble | r | {1} を小数にする
    convert::todatetime | r | {1} を日時にする
    convert::toboolean | r | {1} を True か False にする
    convert::tobase64string | r | {1} を Base64 の文字にする
    convert::frombase64string | r | Base64 の文字 {1} を、もとのバイトの並びに戻す
    text.encoding::utf8 | r | 文字コード UTF-8
    text.encoding::ascii | r | 文字コード ASCII
    text.encoding::unicode | r | 文字コード UTF-16
    text.encoding::default | r | 既定の文字コード
    text.encoding::getencoding | r | 文字コード {1}
    regex::match | r | {1} から、正規表現 {2} に合う所を探す
    regex::matches | r | {1} から、正規表現 {2} に合う所をすべて探す
    regex::replace | r | {1} の、正規表現 {2} に合う所を {3} に置き換える
    regex::ismatch | r | {1} が、正規表現 {2} に合うかを調べる
    regex::split | r | {1} を、正規表現 {2} に合う所で分ける
    regex::escape | r | {1} を、正規表現で文字のまま使えるようにする
    int::parse | r | {1} を整数にする
    int::tryparse | s | {1} が整数として読めるかを調べる[2:。読めたら、その数を {2} に入れる]
    int::maxvalue | r | 整数で表せる、いちばん大きな数
    double::parse | r | {1} を小数にする
    console::writeline | r | [1:{1} を画面に出す][!1:空の行を画面に出す]
    console::write | r | {1} を、改行せずに画面に出す
    console::readline | r | キーボードからの入力を待つ
    console::readkey | r | キーが押されるのを待つ
    console::beep | r | 音を鳴らす
    console::outputencoding | r | 外部プログラムの出力を読むときの文字コード
    console::inputencoding | r | 入力の文字コード
    console::title | r | 画面の題名
    net.dns::gethostname | r | このパソコンの名前を調べる
    net.dns::gethostaddresses | r | {1} の IP アドレスを調べる
    net.dns::gethostentry | r | {1} の名前と IP アドレスを調べる
    net.servicepointmanager::securityprotocol | r | 使う暗号化通信（TLS）の版
    net.securityprotocoltype::tls12 | r | TLS 1.2
    net.securityprotocoltype::tls13 | r | TLS 1.3
    web.httputility::urlencode | r | {1} を、URL で使える文字にする
    web.httputility::urldecode | r | URL の文字 {1} を、もとの文字に戻す
    uri::escapedatastring | r | {1} を、URL で使える文字にする
    uri::unescapedatastring | r | URL の文字 {1} を、もとの文字に戻す
    gc::collect | r | 使われていないメモリを解放する
    gc::waitforpendingfinalizers | r | 使われていないものの後片付けが終わるのを待つ
    activator::createinstance | r | {1} を新しく作る
    diagnostics.stopwatch::startnew | r | 時間の計測を始める
    diagnostics.process::getcurrentprocess | r | 今のプロセスの情報を取り出す
    diagnostics.process::start | m | {1} を動かす
    security.principal.windowsidentity::getcurrent | r | 今のユーザーの情報を取り出す
    security.principal.windowsbuiltinrole::administrator | r | 管理者
    io.compression.zipfile::extracttodirectory | c | zip {1} を {2} に展開する
    io.compression.zipfile::createfromdirectory | c | {1} を zip {2} に圧縮する
    io.compression.zipfile::openread | r | zip {1} を読むために開く
    windows.forms.messagebox::show | r | 小さな画面に {1} と出す
    array::reverse | s | {1} の並びを逆にする
    array::sort | s | {1} を並べ替える
    array::indexof | r | {1} の中で、{2} が何番目かを調べる
    enum::getnames | r | {1} で選べる名前の一覧を取り出す
    enum::getvalues | r | {1} で選べる値の一覧を取り出す
    pscustomobject::new | r | 新しいデータを作る
    dbnull::value | r | データベースの空の値
    char::isdigit | r | {1} が数字かを調べる
    char::isletter | r | {1} が文字かを調べる
  `);

  // 値に付いているメソッド。{0} は値そのもの
  const METHODS = table(`
    CreateText | c | {0} を空にして、文字を書き込むために開く
    AppendText | c | {0} の終わりに、文字を書き足すために開く（なければ作る）
    OpenText | r | {0} を、文字として読むために開く
    OpenRead | r | {0} を読むために開く
    Clone | r | {0} の写しを作る
    ToString | r | {0} を[1: {1} の形の]文字列にする
    ToUpper | r | {0} を大文字にする
    ToLower | r | {0} を小文字にする
    Trim | r | {0} の前後の[1:、{1} に入っている文字を][!1:空白を]取り除く
    TrimStart | r | {0} のはじめの[1:、{1} に入っている文字を][!1:空白を]取り除く
    TrimEnd | r | {0} の終わりの[1:、{1} に入っている文字を][!1:空白を]取り除く
    Split | r | {0} を[1: {1} で][!1:空白で]分ける
    Replace | r | {0} の中の {1} を {2} に置き換える（大文字と小文字を区別する）
    Substring | r | {0} の {1} 文字目（0 から数える）から[2: {2} 文字][!2:後ろ]を取り出す
    IndexOf | r | {0} の中で、{1} がはじめに出てくる位置を調べる
    LastIndexOf | r | {0} の中で、{1} が最後に出てくる位置を調べる
    StartsWith | r | {0} が {1} で始まるかを調べる（大文字と小文字を区別する）
    EndsWith | r | {0} が {1} で終わるかを調べる（大文字と小文字を区別する）
    Contains | r | {0} に {1} が入っているかを調べる
    ContainsKey | r | {0} に {1} という名前があるかを調べる
    ContainsValue | r | {0} に {1} という値があるかを調べる
    PadLeft | r | {0} の左を[2: {2} で][!2:空白で]埋めて、{1} 文字にする
    PadRight | r | {0} の右を[2: {2} で][!2:空白で]埋めて、{1} 文字にする
    Insert | r | {0} の {1} 番目に {2} を入れる
    ToCharArray | r | {0} を 1 文字ずつに分ける
    ToInt32 | r | {0} を整数にする
    AddYears | r | {0} の {1} 年後を求める
    AddMonths | r | {0} の {1} か月後を求める
    AddDays | r | {0} の {1} 日後を求める
    AddHours | r | {0} の {1} 時間後を求める
    AddMinutes | r | {0} の {1} 分後を求める
    AddSeconds | r | {0} の {1} 秒後を求める
    AddMilliseconds | r | {0} の {1} ミリ秒後を求める
    Subtract | r | {0} から {1} を引く
    ToUniversalTime | r | {0} を世界標準時にする
    ToLocalTime | r | {0} をこの場所の時刻にする
    ToShortDateString | r | {0} を短い日付の文字にする
    ToLongDateString | r | {0} を長い日付の文字にする
    ToShortTimeString | r | {0} を短い時刻の文字にする
    GetType | r | {0} の型を調べる
    Equals | r | {0} が {1} と同じかを調べる
    CompareTo | r | {0} を {1} と比べる
    GetEnumerator | r | {0} の中身を 1 つずつ取り出せるようにする
    ToArray | r | {0} を配列にする
    GetHashCode | r | {0} を見分けるための数を求める（文字列では、PowerShell 7 は動かすたびに違う数になる）
    GetBytes | r | {1} を、{0} のバイトの並びにする
    GetString | r | バイトの並び {1} を、{0} の文字に戻す
    Match | r | {1} から、{0} に合う所を探す
    Matches | r | {1} から、{0} に合う所をすべて探す
    IsMatch | r | {1} が {0} に合うかを調べる
    Add | s | {0} に {*} を足す
    AddRange | s | {0} に {1} の中身をすべて足す
    Remove | s | {0} から {*} を取り除く
    RemoveAt | s | {0} の {1} 番目を取り除く
    Clear | s | {0} の中身を空にする
    Reverse | s | {0} の並びを逆にする
    Enqueue | s | {0} の列の後ろに {1} を足す
    Dequeue | s | {0} の列の先頭を取り出す
    Push | s | {0} の上に {1} を積む
    Pop | s | {0} のいちばん上を取り出す
    Peek | r | {0} の先頭を、取り出さずに見る
    ForEach | i | {0} の 1 つずつに {1} をする
    Where | r | {0} から、{1} に合うものを選ぶ
    Invoke | m | {0} を動かす
    Open | m | [1:{0} で {1} ][!1:{0} ]を開く
    Close | s | {0} を閉じる
    Dispose | s | {0} を破棄する
    Stop | s | {0} を止める
    Start | m | {0} を始める
    Restart | s | {0} を始め直す
    Uninstall | c | {0} をパソコンから消す（アンインストール）
    CreateShortcut | r | ショートカット {1} を用意する
    CreateCommand | r | {0} に送る命令を用意する
    WaitForStatus | r | {0} が {1} になるまで待つ[2:（長くても {2}）]
    AddAccessRule | s | {0} に、アクセス権の決まり {1} を足す
    SetAccessRule | s | {0} のアクセス権の決まりを {1} に変える
    RemoveAccessRule | s | {0} から、アクセス権の決まり {1} を外す
    SetAccessRuleProtection | s | {0} が、親のフォルダーのアクセス権を受け継ぐかを変える
    WaitForExit | r | {0} が終わるのを待つ
    CloseMainWindow | c | {0} の画面を閉じるように伝える
    Kill | c | {0} を止める
    Delete | c | {0} を消す
    MoveTo | c | {0} を {1} に移す
    CopyTo | c | {0} を {1} にコピーする
    Save | c | {0} を[1: {1} に]保存する
    Refresh | r | {0} の情報を新しくする
    ShowDialog | r | {0} の画面を出して、閉じられるまで待つ
    ReadLine | r | {0} から 1 行読む
    ReadToEnd | r | {0} を最後まで読む
    Append | s | {0} の終わりに {1} を足す
    AppendLine | s | {0} の終わりに[1: {1} と]改行を足す
    AppendFormat | s | {0} の終わりに、{1} に値を入れたものを足す
    WriteLine | m | {0} に {1} を 1 行書く
    Write | m | {0} に {1} を書く
    Flush | m | {0} にたまっている分を書き出す
    DownloadFile | c | {1} を {2} に保存する
    DownloadString | r | {1} の中身を文字列で受け取る
    GetNetworkCredential | r | {0} のユーザー名とパスワードを、読める形で取り出す
    Quit | m | {0} を終える
    ExecuteReader | m | SQL を動かして、結果を 1 行ずつ読めるようにする
    ExecuteNonQuery | m | SQL を動かす
    IsInRole | r | {0} に {1} の権限があるかを調べる
    Format | r | {0} の形にする
    Sort | s | {0} を並べ替える
  `);

  const typeKey = (name) => String(typeof name === 'string' ? name : '').replace(/^System\./i, '').replace(/\s+/g, '').toLowerCase();
  const TYPE_ALIAS = { 'int32': 'int', 'text.regularexpressions.regex': 'regex', 'io.file': 'io.file', 'security.cryptography.x509certificates': '' };
  function staticOf(type, name) {
    const t = typeKey(type);
    return STATIC.get(`${TYPE_ALIAS[t] || t}::${name.toLowerCase()}`) || null;
  }
  function typeText(name) {
    const m = /^(.+?)\[\]$/.exec(name.trim());
    if (m) { const t = typeText(m[1]); return t ? `${t}の並び` : ''; }
    return TYPES.get(name.trim().toLowerCase()) || TYPES.get(typeKey(name)) || '';
  }

  root.NetText = { VARS, ENV, PROPS, OUTPUT, SAME, TYPES, METHODS, staticOf, typeText, typeKey, propsOf, nameIn, eitherKind, pickKind, kindOfType };
}(typeof window === 'undefined' ? globalThis : window));
