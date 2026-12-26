/* 引数の説明。書き方は base.js の冒頭。{v} は、書いた値に置き換わる */
(function (root) {
  'use strict';
  const { params } = root.CmdletDict;

  // ---------- どのコマンドでも、だいたい同じ意味のもの ----------
  params(`
    Verbose | 詳しい経過も画面に出す
    Debug | 調査用の文も画面に出す
    ErrorAction | エラーが起きたときの動きを {v} にする
    WarningAction | 警告が出たときの動きを {v} にする
    InformationAction | お知らせが出たときの動きを {v} にする
    ProgressAction | 進み具合の表示の動きを {v} にする
    ErrorVariable | 起きたエラーを、変数 {v} にも入れる
    WarningVariable | 出た警告を、変数 {v} にも入れる
    InformationVariable | 出たお知らせを、変数 {v} にも入れる
    OutVariable | 結果を、変数 {v} にも入れる
    OutBuffer | {v} 個たまるまで待ってから、次に渡す
    PipelineVariable | 今渡しているものを、変数 {v} に入れる（後ろのコマンドで使える）
    WhatIf | 実際にはせず、何が起きるかだけを出す
    Confirm | 実行の前に、1 つずつ確かめる
    Name | 名前を {v} に絞る
    InputObject | 対象にするもの（ふつうは、パイプで受け取る）
    ThrottleLimit | 同時に動かす数を {v} までにする
    CimSession | {v} のパソコンで行う
    AsJob | バックグラウンドで動かす（ジョブにする）
    Force | 確認や制限を飛ばして行う
    PassThru | 処理したものを、次にも渡す（付けないと、何も返さない）
    Path | 場所を {v} にする（* などで、まとめて選べる）
    LiteralPath | 場所を {v} にする（[ ] や * も、ただの文字として読む）
    Credential | {v} のユーザーとして行う
    ComputerName | 相手のパソコンを {v} にする
    UseTransaction | 取り消せるひとまとまり（トランザクション）に入れる。レジストリだけで使える
    Exclude | {v} に合うものを除く
    Include | {v} に合うものだけにする
    Filter | {v} に合うものだけにする
    Id | 番号を {v} にする
    Scope | 範囲を {v} にする
    Description | 説明の文を {v} にする
    Property | 使う項目を {v} にする
    Authentication | 認証の方法を {v} にする
    PolicyStore | 設定の置き場所を {v} にする
    Type | 種類を {v} にする
    InstanceId | 内部の番号を {v} にする
    FilePath | ファイルを {v} にする
    DisplayName | 表示名を {v} にする
    InterfaceAlias | ネットワークアダプターの名前を {v} にする
    InterfaceIndex | ネットワークアダプターの番号を {v} にする
    InterfaceDescription | ネットワークアダプターの説明を {v} にする
    Value | 値を {v} にする
    RequiredVersion | 版を {v} に決める
    MinimumVersion | {v} 以上の版にする
    MaximumVersion | {v} 以下の版にする
    ProxyCredential | プロキシのユーザーを {v} にする
    Proxy | プロキシサーバー {v} を使う
    ArgumentList | 渡す引数を {v} にする
    Encoding | 文字コードを {v} にする
    SID | ユーザーなどの ID（SID）を {v} にする
    CertificateThumbprint | 使う証明書を {v}（拇印）にする
    Port | ポート番号を {v} にする
    Namespace | 名前空間を {v} にする
    AddressFamily | IP の版を {v} にする
    State | 状態が {v} のものにする
    DriveLetter | ドライブを {v} にする
    TaskName | タスクの名前を {v} にする
    TaskPath | タスクスケジューラの中のフォルダーを {v} にする
    NoClobber | 同じ名前のものがもうあれば、上書きしない
    Repository | 取得先を {v} にする
    AllVersions | すべての版を対象にする
    AllowPrerelease Prerelease | 正式な公開の前の版も対象にする
    Delimiter | 区切りの文字を {v} にする
    UseCulture | 区切りに、地域の設定の文字を使う
    OperationTimeoutSec | {v} 秒で、待つのをやめる
    TimeoutSec | {v} 秒で、待つのをやめる
    Session | 接続 {v} を使う
    SessionOption | 接続の細かい設定を {v} にする
    ConfigurationName | 相手の PowerShell の設定を {v} にする
    UseSSL | 暗号化して通信する
    Wait | 終わるまで待つ
    Recurse | 中のフォルダーの中も、すべてたどる
    Append | もとの中身を残して、終わりに書き足す
    Count | {v} 個にする
    UserName | ユーザー名を {v} にする
    Password | パスワードを {v} にする
    Quiet | 結果を、True か False だけで出す
    CaseSensitive | 大文字と小文字を区別する
    Destination | 移す先やコピー先を {v} にする
    NewName | 新しい名前を {v} にする
    NoNewline | 終わりに改行を付けない
    Culture | 地域の書き方を {v} にする
    StackName | 記録しておく場所の名前を {v} にする
    ScriptBlock | {v} を動かす
    Version | 版を {v} にする
    Option | 書き換えられないようにするなどの設定を {v} にする
    AllowRedirection | 別の宛先へのリダイレクトを許す
    Online | 今動いている Windows を対象にする
    FeatureName | 機能の名前を {v} にする
    LocalPort | ローカルポートを {v} にする
    RemotePort | リモートポートを {v} にする
    LocalAddress | ローカルの IP アドレスを {v} にする
    RemoteAddress | リモートの IP アドレスを {v} にする
    OwningProcess | 使っているプロセス ID を {v} にする
    IPAddress | IP アドレスを {v} にする
    PrefixLength | ネットワークの長さを {v} ビットにする（24 なら 255.255.255.0）
    DefaultGateway | デフォルトゲートウェイを {v} にする
    DestinationPrefix | 宛先の範囲を {v} にする
    NextHop | 次の転送先を {v} にする
    Group | グループを {v} にする
    DisplayGroup | 規則のグループを {v} にする
    Enabled | 有効かを {v} にする
    LogName | ログの名前を {v} にする
    Source | もとを {v} にする
    Number | 番号を {v} にする
    DiskNumber | ディスクの番号を {v} にする
    PartitionNumber | パーティションの番号を {v} にする
    FileSystemLabel | ドライブの名前を {v} にする
    Job | ジョブを {v} にする
    AllowClobber | 同じ名前のコマンドがもうあっても入れる
    SkipPublisherCheck | 発行元の確認を飛ばす
    AcceptLicense | 使用許諾に、自動で同意する
    TrustRepository | 取得先を信頼して、確かめずに進める
    Width | 1 行の長さを {v} 文字にする
    NoTypeInformation | 型の名前の行を付けない（PowerShell 7 では、書かなくても付かない）
    IncludeTypeInformation | 型の名前の行を付ける
    Title | 題名を {v} にする
    AsByteStream | 文字ではなく、バイトの並びとして読み書きする
    Raw | 行に分けず、1 つの文字列にする
    GroupBy | {v} が変わるごとに、表を分ける
    AutoSize | 列の幅を、中身に合わせる
    AllUsers | すべてのユーザーを対象にする
    HostName | SSH でつなぐ相手を {v} にする
    KeyFilePath | SSH の秘密鍵を {v} にする
    EnableNetworkAccess | その接続から、さらに別のネットワークの場所にもつなげるようにする
    RunAsAdministrator | 管理者として動かす
    InitializationScript | 始まる前に {v} を動かす
    UseWindowsPowerShell | Windows PowerShell 5.1 のほうで動かす
    SkipEditionCheck | PowerShell 7 に対応していないモジュールも対象にする
    FullyQualifiedName | 名前と版の組で決める
    RunLevel | 権限の強さを {v} にする
    Trigger | 動かすときを {v} にする
    Settings | 細かい設定を {v} にする
    Principal | 動かすユーザーの設定を {v} にする
    AsPlainText | 暗号化していない、そのまま読める文字で渡す
    SecureKey | 暗号化の鍵を {v} にする
    TotalCount | はじめの {v} 行だけにする
    Unique | 同じものを 1 つにする
    MemberName | 項目か、できること {v} を使う
    MemberType | 種類を {v} にする
    TypeName | 型の名前を {v} にする
    ListAvailable | 入っているものを、すべて出す
    ClassName | 管理情報の種類を {v} にする
    Class | 種類を {v} にする
    Query | 問い合わせの文を {v} にする
    Newest | 新しい {v} 件だけにする
    After | {v} より後のものにする
    Before | {v} より前のものにする
    EntryType | 記録の種類を {v} にする
    ProviderName | 書き込んだ元を {v} にする
    StartupType | 始まり方を {v} にする
    IncludeManagementTools | 管理ツールも対象にする
    NoRestart | 再起動が要るときも、すぐには再起動しない
    PrinterName | プリンターを {v} にする
    DnsName | DNS の名前を {v} にする
    LocalPath | ローカルのドライブを {v} にする
    RemotePath | 共有フォルダーの場所を {v} にする
    Member | ユーザーやグループを {v} にする
    AccountExpires | {v} に使えなくなるようにする
    AccountNeverExpires | 期限を付けない
    FullName | 氏名などの表示名を {v} にする
    PasswordNeverExpires | パスワードの期限を付けないかを {v} にする
    CertStoreLocation | 証明書の置き場所を {v} にする
    Cert | 証明書を {v} にする
    Size | 大きさを {v} にする
    ImagePath | イメージのファイルを {v} にする
    PartitionStyle | パーティションの方式を {v} にする
    SourceIdentifier | 付けた名前を {v} にする
    Off | やめる
    Script | スクリプトを {v} にする
    Chord | キーを {v} にする
    Shuffle | すべてを、ランダムな順に並べ替える
    Detailed | 詳しく出す
    Full | すべて出す
    Verb | 動詞を {v} にする
    Noun | 名詞を {v} にする
    Module | モジュールを {v} にする
    Function | 関数を {v} にする
    Cmdlet | コマンドを {v} にする
    Alias | 別名を {v} にする
    Variable | 変数を {v} にする
    Priority | 優先度を {v} にする
    Restart | 終わったら再起動する
    WorkingDirectory | 動かす場所を {v} にする
    Timeout | {v} 秒まで待つ
    IncludeHidden | 隠れているものも対象にする
    IncludeDependencies | 必要なほかのモジュールも出す
    Tag | 付いているタグを {v} に絞る
    Key | 鍵を {v} にする
    Message | 文を {v} にする
    Subject | 件名を {v} にする
    Header | 1 行目の代わりに使う列の名前を {v} にする
    NoHeader | 1 行目の列の名前を書かない
    QuoteFields | 引用符で囲む列を {v} にする
    UseQuotes | 引用符を付けるかを {v} にする
    SkipCertificateCheck | 証明書の確認を飛ばす（危険なので、試すときだけにする）
    ErrorId | エラーの番号を {v} にする
    ObjectId UniqueId | 内部の番号を {v} にする
    MessageData | 渡すデータを {v} にする
    All | すべてを対象にする
    List | 一覧で出す
    Action | 動きを {v} にする
    Status | 状態を {v} にする
    Protocol | 通信の種類を {v} にする
    Direction | 通信の向きを {v} にする
    Profile | 使うネットワークの種類を {v} にする
    Program | アプリを {v} にする
    Service | サービスを {v} にする
    Resolve | 本当にある場所を調べて、その場所にする
    Format | 形を {v} にする
    AsString | 文字列にする
    ModuleInfo | モジュールを {v} にする
    Runspace | 動いている場所を {v} にする
    Options | 設定を {v} にする
    InputFormat | 受け取る形を {v} にする
    TimeoutSeconds | {v} 秒で、待つのをやめる
    Strict | 書き方を厳しく確かめる
    NoWait | 終わるのを待たない
  `);

  // ---------- コマンドごとに違うもの ----------
  params(`
    Get-ChildItem.Depth | たどる深さを {v} 段までにする（0 なら、すぐ下だけ）
    Get-ChildItem.Force | 隠しファイルやシステムファイルも出す
    Get-ChildItem.Directory | フォルダーだけを出す
    Get-ChildItem.File | ファイルだけを出す
    Get-ChildItem.Hidden | 隠しファイルと隠しフォルダーだけを出す
    Get-ChildItem.ReadOnly | 読み取り専用のものだけを出す
    Get-ChildItem.System | システムファイルだけを出す
    Get-ChildItem.Name | 名前だけを、文字列で出す
    Get-ChildItem.Attributes | 属性が {v} のものだけを出す
    Get-ChildItem.FollowSymlink | シンボリックリンクの先もたどる
    Get-ChildItem.Filter | {v} に合う名前だけを出す（-Include より速い）
    Get-ChildItem.Include | {v} に合う名前だけを出す（-Recurse を付けるか、場所の終わりに \\* を付けて使う）
    Get-ChildItem,Copy-Item,Remove-Item.Exclude | {v} に合う名前を除く
    Get-Item.Force | 隠しファイルなども取り出す
    Get-Item,Get-Content,Set-Content,Add-Content,Clear-Content,Remove-Item.Stream | ファイルに付いている代替データストリーム {v} を対象にする
    New-Item.ItemType | 作るものの種類を {v} にする（Directory はフォルダー、File はファイル）
    New-Item.Name | 作るものの名前を {v} にする
    New-Item.Path | 作る場所を {v} にする
    New-Item.Value | 書いておく中身や、リンクの先を {v} にする
    New-Item.Force | 途中のフォルダーがなければ作る。同じ名前のファイルがあれば、中身を空にして作り直す
    Copy-Item.Recurse | フォルダーの中のものも、すべてコピーする
    Copy-Item.Force | コピー先が読み取り専用でも、上書きする
    Copy-Item.Container | フォルダーの形を保ったままコピーする（ふつうは、書かなくてもこうなる）
    Copy-Item.ToSession | 接続 {v} の先のパソコンにコピーする
    Copy-Item.FromSession | 接続 {v} の先のパソコンからコピーする
    Move-Item.Force | 移す先に同じ名前のファイルがあれば、置き換える
    Remove-Item.Recurse | フォルダーの中のものも、すべて消す
    Remove-Item.Force | 隠しファイルや読み取り専用のファイルも消す
    Rename-Item.Force | 隠しファイルや読み取り専用のファイルも対象にする
    Test-Path.PathType | {v} としてあるかを調べる（Leaf はファイル、Container はフォルダー）
    Test-Path.IsValid | あるかではなく、場所の書き方が正しいかを調べる
    Test-Path.OlderThan | {v} より前に更新されたものかを調べる
    Test-Path.NewerThan | {v} より後に更新されたものかを調べる
    Resolve-Path.Relative | 今いる場所からの相対パスで返す
    Join-Path.ChildPath | 後ろにつなぐ名前を {v} にする
    Join-Path.AdditionalChildPath | さらに後ろに {v} をつなぐ
    Split-Path.Leaf | いちばん後ろの名前（ファイル名）を取り出す
    Split-Path.LeafBase | 拡張子を除いたファイル名を取り出す
    Split-Path.Extension | 拡張子を取り出す
    Split-Path.Parent | 親のフォルダーを取り出す（ふつうは、書かなくてもこうなる）
    Split-Path.Qualifier | ドライブの部分（C: など）を取り出す
    Split-Path.NoQualifier | ドライブを除いた部分を取り出す
    Split-Path.IsAbsolute | ドライブからの場所かを調べる
    Get-ItemProperty,Get-ItemPropertyValue,Set-ItemProperty,New-ItemProperty,Remove-ItemProperty,Clear-ItemProperty,Copy-ItemProperty,Move-ItemProperty,Rename-ItemProperty.Name | 値の名前を {v} にする
    New-ItemProperty.PropertyType | 値の種類を {v} にする
    Set-ItemProperty.Type | 値の種類を {v} にする
    Set-Location,Push-Location.Path | 移る先を {v} にする
    Compress-Archive,Expand-Archive.DestinationPath | 作る先を {v} にする
    Compress-Archive.CompressionLevel | 圧縮の強さを {v} にする
    Compress-Archive.Update | もうある zip の中身を、新しいファイルで入れ替える
    Compress-Archive.Force | 同じ名前の zip があれば、上書きする
    Expand-Archive.Force | 同じ名前のファイルがあれば、上書きする
    Get-FileHash.Algorithm | 計算の方法を {v} にする
    New-PSDrive.Root | つなぐ先を {v} にする
    New-PSDrive.PSProvider | つなぐものの種類を {v} にする（共有フォルダーは FileSystem）
    New-PSDrive.Persist | Windows のネットワークドライブとして作る（PowerShell を閉じても残る）
    New-PSDrive,Remove-PSDrive.Name | ドライブの名前を {v} にする

    Get-Content.Tail | 終わりの {v} 行だけを読む
    Get-Content.Wait | 読み終わっても待ち、書き足された分も出し続ける（Ctrl+C で止める）
    Get-Content.ReadCount | {v} 行ずつまとめて渡す（0 なら、すべてを一度に）
    Get-Content.Raw | 行に分けず、全体を 1 つの文字列として読む
    Set-Content,Add-Content.Value | 書き込む中身を {v} にする
    Set-Content,Add-Content,Out-File.Force | 読み取り専用のファイルにも書き込む
    Out-File,Export-Csv,Export-Clixml.NoClobber | 同じ名前のファイルがもうあれば、書き込まない
    Out-File.InputObject | 書き込むものを {v} にする
    Select-String.Pattern | 探すものを {v} にする（正規表現）
    Select-String.SimpleMatch | 正規表現ではなく、書いた文字のまま探す
    Select-String.NotMatch | 合わない行を出す
    Select-String.AllMatches | 1 行の中に何度あっても、すべて取り出す
    Select-String.Context | 前後の {v} 行も出す
    Select-String.List | ファイルごとに、はじめに見つかった 1 つだけを出す
    Select-String.Raw | 見つかった行の文字だけを出す
    Select-String.NoEmphasis | 見つかった所を目立たせない
    Select-String.Path | 探すファイルを {v} にする
    Export-Csv.Path | 書き込むファイルを {v} にする
    Export-Csv.Force | 読み取り専用のファイルにも書き込む
    ConvertTo-Json,ConvertFrom-Json.Depth | 入れ子を {v} 段まで変換する
    ConvertTo-Json.Compress | 改行や空白を入れず、短く書く
    ConvertTo-Json.AsArray | 1 つだけでも、配列の形にする
    ConvertTo-Json.EnumsAsStrings | 選択肢の値を、数ではなく名前で書く
    ConvertFrom-Json.AsHashtable | ハッシュテーブルで返す
    ConvertFrom-Json.NoEnumerate | 配列を、1 つずつに分けず、そのまま返す
    ConvertTo-Html.Head | head の中身を {v} にする
    ConvertTo-Html.Body | body のはじめに {v} を入れる
    ConvertTo-Html.CssUri | スタイルシートを {v} にする
    ConvertTo-Html.Fragment | 表の部分だけを作る
    ConvertTo-Html.As | 並べ方を {v} にする（Table は表、List は縦）
    Select-Xml.XPath | 探す所を {v} にする
    Compare-Object.ReferenceObject | もとになるほうを {v} にする（結果では <= と出る）
    Compare-Object.DifferenceObject | 比べるほうを {v} にする（結果では => と出る）
    Compare-Object.IncludeEqual | 両方にあるものも出す（== と出る）
    Compare-Object.ExcludeDifferent | 違うものを出さない
    Compare-Object.Property | {v} の項目だけで比べる
    Set-Clipboard.Append | もとの中身に続けて入れる

    Where-Object.FilterScript | {v} ものだけを残す
    Where-Object.Property | 項目 {v} で決める
    Where-Object.Value | 比べる値を {v} にする
    Where-Object.EQ | 同じもの
    Where-Object.NE | 違うもの
    Where-Object.GT | より大きいもの
    Where-Object.GE | 以上のもの
    Where-Object.LT | より小さいもの
    Where-Object.LE | 以下のもの
    Where-Object.Like | * などを使った形に合うもの
    Where-Object.NotLike | * などを使った形に合わないもの
    Where-Object.Match | 正規表現に合うもの
    Where-Object.NotMatch | 正規表現に合わないもの
    Where-Object.Contains | その値を含むもの
    Where-Object.NotContains | その値を含まないもの
    Where-Object.In | 一覧のどれかと同じもの
    Where-Object.NotIn | 一覧のどれとも違うもの
    Where-Object.Is | その型のもの
    Where-Object.IsNot | その型ではないもの
    Where-Object.Not | 値がないか、False のもの
    ForEach-Object.Process | 1 つごとに {v}
    ForEach-Object.Begin | はじめに 1 回だけ {v}
    ForEach-Object.End | 終わりに 1 回だけ {v}
    ForEach-Object.RemainingScripts | 続けて {v}
    ForEach-Object.Parallel | 同時に、1 つごとに {v}
    ForEach-Object.ThrottleLimit | 同時に動かす数を {v} までにする（書かなければ 5）
    ForEach-Object.MemberName | それぞれの {v} を取り出すか、動かす
    Select-Object.Property | 取り出す項目を {v} にする
    Select-Object.ExpandProperty | {v} の値だけを取り出す
    Select-Object.ExcludeProperty | {v} の項目を除く
    Select-Object.First | はじめの {v} 個だけにする
    Select-Object.Last | 終わりの {v} 個だけにする
    Select-Object.Skip | はじめの {v} 個を飛ばす
    Select-Object.SkipLast | 終わりの {v} 個を飛ばす
    Select-Object.Index | 番号 {v} のものを取り出す（0 から数える）
    Select-Object.SkipIndex | 番号 {v} のものを飛ばす（0 から数える）
    Select-Object.Wait | 必要な数がそろっても、前のコマンドを止めずに最後まで動かす
    Sort-Object.Property | {v} で並べる
    Sort-Object.Descending | 大きい順にする
    Sort-Object.Top | 並べた先頭の {v} 個だけにする
    Sort-Object.Bottom | 並べた末尾の {v} 個だけにする
    Sort-Object.Stable | 同じ値のものは、もとの順のままにする
    Group-Object.Property | {v} が同じものをまとめる
    Group-Object.NoElement | 中身は出さず、個数だけにする
    Group-Object.AsHashTable | ハッシュテーブルで返す
    Measure-Object.Property | {v} の値で計算する
    Measure-Object.Sum | 合計を求める
    Measure-Object.Average | 平均を求める
    Measure-Object.Maximum | 最大を求める
    Measure-Object.Minimum | 最小を求める
    Measure-Object.StandardDeviation | 標準偏差を求める
    Measure-Object.AllStats | 求められるものを、すべて求める
    Measure-Object.Line | 行数を数える
    Measure-Object.Word | 単語の数を数える
    Measure-Object.Character | 文字の数を数える
    Measure-Object.IgnoreWhiteSpace | 空白を数えない
    Tee-Object.FilePath | {v} に書き込む
    Tee-Object.Variable | 変数 {v} に入れる
    Get-Member.Static | 型そのものが持つものを出す
    Add-Member.NotePropertyName | 足す項目の名前を {v} にする
    Add-Member.NotePropertyValue | 足す項目の値を {v} にする
    New-Object.ComObject | COM オブジェクト {v} を作る
    New-Object.Property | はじめの値を {v} にする
    New-Object.ArgumentList | 作るときに渡す値を {v} にする

    Get-Date.Format | {v} の形の文字にする
    Get-Date.UFormat | {v} の形の文字にする（Linux の date と同じ書き方）
    Get-Date.Date | {v} の日時を使う
    Get-Date.AsUTC | 世界標準時にする
    Get-Date.UnixTimeSeconds | 1970 年からの秒数 {v} を日時にする
    Get-Date.Year | 年を {v} にする
    Get-Date.Month | 月を {v} にする
    Get-Date.Day | 日を {v} にする
    Get-Date.Hour | 時を {v} にする
    Get-Date.Minute | 分を {v} にする
    Get-Date.Second | 秒を {v} にする
    New-TimeSpan.Start | はじまりを {v} にする
    New-TimeSpan.End | おわりを {v} にする
    New-TimeSpan.Days | {v} 日
    New-TimeSpan.Hours | {v} 時間
    New-TimeSpan.Minutes | {v} 分
    New-TimeSpan.Seconds | {v} 秒
    New-TimeSpan.Milliseconds | {v} ミリ秒
    Get-Random,Get-SecureRandom.Minimum | {v} 以上にする
    Get-Random,Get-SecureRandom.Maximum | {v} 未満にする（{v} は入らない）
    Get-Random.SetSeed | いつも同じ結果になるように、乱数のシードを {v} にする
    Out-String.Stream | 全体を 1 つにせず、1 行ずつの文字列にする
    Join-String.Separator | 間に {v} を入れる
    Join-String.OutputPrefix | 先頭に {v} を付ける
    Join-String.OutputSuffix | 終わりに {v} を付ける
    Join-String.SingleQuote | 1 つずつ ' で囲む
    Join-String.DoubleQuote | 1 つずつ " で囲む
    ConvertTo-SecureString.Force | そのまま読める文字から作ることを認める（-AsPlainText といっしょに書く）

    Write-Host.Object | 出すものを {v} にする
    Write-Host.ForegroundColor | 文字の色を {v} にする
    Write-Host.BackgroundColor | 背景の色を {v} にする
    Write-Host.Separator | 間に {v} を入れる
    Write-Output.NoEnumerate | 配列を、1 つずつに分けず、そのまま渡す
    Write-Error.Category | エラーの分類を {v} にする
    Write-Progress.Activity | している作業の名前を {v} にする
    Write-Progress.Status | 今の状況を {v} と出す
    Write-Progress.PercentComplete | 進み具合を {v}% にする
    Write-Progress.SecondsRemaining | 残り時間を {v} 秒と出す
    Write-Progress.CurrentOperation | 今している操作を {v} と出す
    Write-Progress.ParentId | 親の進み具合の番号を {v} にする
    Write-Progress.Completed | 進み具合の表示を消す
    Read-Host.Prompt | 入力の前に {v} と出す
    Read-Host.AsSecureString | 打った文字を * で隠し、暗号化した文字列で受け取る
    Read-Host.MaskInput | 打った文字を * で隠し、ふつうの文字列で受け取る
    Out-Host.Paging | 1 画面ずつ止めながら出す
    Out-GridView.OutputMode | 選べる数を {v} にする（Single は 1 つ、Multiple はいくつでも）
    Out-GridView.PassThru | 選んだものを次に渡す
    Format-Table,Format-List,Format-Wide,Format-Custom.Property | 出す項目を {v} にする
    Format-Table.Wrap | 入りきらない文字を、切らずに折り返す
    Format-Table.HideTableHeaders | 1 行目の項目の名前を出さない
    Format-Table.RepeatHeader | 1 画面ごとに項目の名前を出す
    Format-Wide.Column | {v} 列に並べる
    Start-Transcript.Append | もとの記録に書き足す
    Start-Transcript.OutputDirectory | 記録を置くフォルダーを {v} にする

    Get-Process.Name | 名前が {v} のプロセスにする
    Get-Process.IncludeUserName | 動かしているユーザーも出す（管理者として動かす）
    Get-Process.Module | 読み込んでいる DLL などを出す
    Get-Process.FileVersionInfo | プログラムの版を出す
    Stop-Process,Wait-Process.Name | 名前が {v} のプロセスにする
    Get-Process,Stop-Process,Wait-Process.Id | プロセス ID を {v} にする
    Stop-Process.Force | 確かめずに止める
    Start-Process.FilePath | 動かすものを {v} にする
    Start-Process.ArgumentList | 渡す引数を {v} にする
    Start-Process.Verb | {v} の動きで開く（RunAs は、管理者として動かす）
    Start-Process.WindowStyle | 画面の出し方を {v} にする
    Start-Process.NoNewWindow | 新しい画面を開かず、今の画面で動かす
    Start-Process.RedirectStandardOutput | 出力を {v} に書き込む
    Start-Process.RedirectStandardError | エラーを {v} に書き込む
    Start-Process.RedirectStandardInput | {v} の中身を入力として渡す
    Start-Process.PassThru | 動かしたプロセスの情報を返す
    Start-Process.Environment | 環境変数を {v} にして動かす
    Get-Service.DependentServices | そのサービスに頼っているサービスを出す
    Get-Service.RequiredServices | そのサービスが必要としているサービスを出す
    Get-Service,Start-Service,Stop-Service,Restart-Service,Set-Service.Name | サービスの名前を {v} にする
    Stop-Service,Restart-Service.Force | 頼っているほかのサービスも止める
    New-Service.BinaryPathName | 動かすプログラムを {v} にする
    New-Service.DependsOn | 先に動いている必要のあるサービスを {v} にする
    Start-Sleep.Seconds | {v} 秒待つ
    Start-Sleep.Milliseconds | {v} ミリ秒待つ
    Start-Sleep.Duration | {v} の間待つ
    Get-Counter.Counter | 調べる値を {v} にする
    Get-Counter.SampleInterval | {v} 秒ごとに調べる
    Get-Counter.MaxSamples | {v} 回調べる
    Get-Counter.Continuous | 止めるまで調べ続ける（Ctrl+C で止める）
    Get-Counter.ListSet | 調べられる値の一覧を {v} に絞って出す

    Invoke-CimMethod.MethodName | 操作を {v} にする
    Invoke-CimMethod.Arguments | 操作に渡す値を {v} にする
    Get-CimInstance.KeyOnly | 見分けるための項目だけを取り出す
    Get-WinEvent.FilterHashtable | 条件を {v} にする（ログの名前、番号、日時など）
    Get-WinEvent.MaxEvents | 新しい順に {v} 件だけにする
    Get-WinEvent.FilterXPath | 条件を {v}（XPath）にする
    Get-WinEvent.FilterXml | 条件を {v}（XML）にする
    Get-WinEvent.ListLog | ログの一覧を {v} に絞って出す
    Get-WinEvent.ListProvider | 書き込む元の一覧を {v} に絞って出す
    Get-WinEvent.Oldest | 古い順にする
    Get-WinEvent.Path | 読むログのファイルを {v} にする
    Restart-Computer,Stop-Computer.Force | ほかの人が使っていても、すぐに行う
    Restart-Computer.Wait | 再起動が終わって、つながるようになるまで待つ
    Restart-Computer.For | {v} が使えるようになるまで待つ
    Restart-Computer.Delay | {v} 秒ごとに、使えるようになったかを調べる
    Add-Computer.DomainName | ドメインを {v} にする
    Add-Computer.OUPath | 入れる場所（OU）を {v} にする
    Add-Computer.WorkgroupName | ワークグループを {v} にする
    Install-WindowsFeature.IncludeAllSubFeature | 中の機能も、すべて入れる
    Start-MpScan.ScanType | スキャンの種類を {v} にする
    Start-MpScan.ScanPath | 調べる場所を {v} にする
    Set-MpPreference.ExclusionPath | ウイルスを調べない場所を {v} にする
    Set-MpPreference.DisableRealtimeMonitoring | リアルタイム保護を止めるかを {v} にする
    Get-PnpDevice.PresentOnly | 今つながっているものだけにする

    Test-Connection.Count | {v} 回送る
    Test-Connection.TargetName | 相手を {v} にする
    Test-Connection.TcpPort | ping ではなく、TCP ポート {v} につながるかを調べる
    Test-Connection.Repeat | 止めるまで送り続ける（Ctrl+C で止める）
    Test-Connection.Traceroute | 相手までの経路を調べる
    Test-Connection.Delay | {v} 秒おきに送る
    Test-Connection.IPv4 | IPv4 で調べる
    Test-Connection.IPv6 | IPv6 で調べる
    Test-NetConnection.TraceRoute | 相手までの経路も調べる
    Test-NetConnection.CommonTCPPort | {v} の標準のポートを使う
    Test-NetConnection.InformationLevel | 出す量を {v} にする（Quiet なら True か False だけ）
    Invoke-WebRequest,Invoke-RestMethod.Uri | 宛先を {v} にする
    Invoke-WebRequest,Invoke-RestMethod.Method | 要求の種類を {v} にする
    Invoke-WebRequest,Invoke-RestMethod.CustomMethod | 要求の種類を、自分で決めた {v} にする
    Invoke-WebRequest,Invoke-RestMethod.Body | 送る中身を {v} にする
    Invoke-WebRequest,Invoke-RestMethod.Form | フォームとして {v} を送る
    Invoke-WebRequest,Invoke-RestMethod.Headers | ヘッダーを {v} にする
    Invoke-WebRequest,Invoke-RestMethod.ContentType | 送る中身の種類を {v} にする
    Invoke-WebRequest,Invoke-RestMethod.OutFile | 受け取った中身を {v} に保存する
    Invoke-WebRequest,Invoke-RestMethod.InFile | {v} の中身を送る
    Invoke-WebRequest,Invoke-RestMethod.PassThru | 保存した上で、結果も返す
    Invoke-WebRequest,Invoke-RestMethod.UseBasicParsing | ページの中身を細かく読み解かない（5.1 で、Internet Explorer の機能を使わないようにする。7 では書かなくてよい）
    Invoke-WebRequest,Invoke-RestMethod.UserAgent | User-Agent（ブラウザーの名前）を {v} にする
    Invoke-WebRequest,Invoke-RestMethod.WebSession | 続きのやり取りとして、{v} の Cookie などを使う
    Invoke-WebRequest,Invoke-RestMethod.SessionVariable | Cookie などを、変数 {v} に残す（$ は付けない）
    Invoke-WebRequest,Invoke-RestMethod.UseDefaultCredentials | 今のユーザーとして認証する
    Invoke-WebRequest,Invoke-RestMethod.Token | 認証のトークンを {v} にする
    Invoke-WebRequest,Invoke-RestMethod.MaximumRetryCount | 失敗しても {v} 回までやり直す
    Invoke-WebRequest,Invoke-RestMethod.RetryIntervalSec | {v} 秒あけてやり直す
    Invoke-WebRequest,Invoke-RestMethod.MaximumRedirection | リダイレクトを {v} 回までたどる
    Invoke-WebRequest,Invoke-RestMethod.SkipHttpErrorCheck | 404 などでも、エラーにせず結果を返す
    Invoke-WebRequest,Invoke-RestMethod.DisableKeepAlive | 接続を 1 回ごとに切る
    Invoke-WebRequest,Invoke-RestMethod.Resume | 途中まで受け取ったファイルの続きから受け取る
    Invoke-WebRequest,Invoke-RestMethod.NoProxy | プロキシを使わない
    Invoke-WebRequest,Invoke-RestMethod.ConnectionTimeoutSeconds | つながるまで {v} 秒待つ
    Invoke-WebRequest,Invoke-RestMethod.AllowUnencryptedAuthentication | 暗号化していない通信でも、認証の情報を送る
    Invoke-RestMethod.StatusCodeVariable | 結果の番号（200 など）を、変数 {v} に入れる
    Invoke-RestMethod.ResponseHeadersVariable | 返ってきたヘッダーを、変数 {v} に入れる
    Invoke-RestMethod.FollowRelLink | 続きのページがあれば、たどってすべて取ってくる
    Resolve-DnsName.Server | DNS サーバー {v} に聞く
    Resolve-DnsName.Type | 調べる種類を {v} にする
    Resolve-DnsName.DnsOnly | DNS だけで調べる
    Resolve-DnsName.NoHostsFile | hosts ファイルを見ない
    Set-DnsClientServerAddress.ServerAddresses | DNS サーバーを {v} にする
    Set-DnsClientServerAddress.ResetServerAddresses | 自動で決まる DNS サーバーに戻す
    Set-NetIPInterface.Dhcp | IP アドレスを自動で受け取るか（DHCP）を {v} にする
    New-NetFirewallRule,Set-NetFirewallRule.Action | 当てはまった通信を {v} にする（Allow は許可、Block はブロック）
    New-NetFirewallRule,Set-NetFirewallRule.Direction | {v} の通信を対象にする（Inbound は入ってくる、Outbound は出ていく）
    New-SmbShare.FullAccess | すべてできる人を {v} にする
    New-SmbShare.ChangeAccess | 書き込める人を {v} にする
    New-SmbShare.ReadAccess | 読むだけの人を {v} にする
    New-SmbShare.NoAccess | 入れない人を {v} にする
    New-SmbMapping.Persistent | 次にサインインしたときもつなぐかを {v} にする
    Send-MailMessage.To | 宛先を {v} にする
    Send-MailMessage.From | 差出人を {v} にする
    Send-MailMessage.Cc | CC を {v} にする
    Send-MailMessage.Bcc | BCC を {v} にする
    Send-MailMessage.Body | 本文を {v} にする
    Send-MailMessage.BodyAsHtml | 本文を HTML として送る
    Send-MailMessage.Attachments | {v} を添付する
    Send-MailMessage.SmtpServer | 送るサーバーを {v} にする
    Get-NetAdapter.Physical | 物理的なアダプターだけにする
    Start-BitsTransfer.Asynchronous | 終わるのを待たずに、バックグラウンドで続ける

    New-LocalUser.NoPassword | パスワードなしで作る
    New-LocalUser.PasswordNeverExpires | パスワードの期限を付けない
    New-LocalUser.UserMayNotChangePassword | 本人がパスワードを変えられないようにする
    New-LocalUser.Disabled | 使えない状態で作る
    New-LocalUser,New-LocalGroup.Name | 作る名前を {v} にする
    Set-Acl.AclObject | 新しいアクセス権を {v} にする
    Get-Acl.Audit | 監査の設定も取り出す
    Get-Credential.Message | 聞く画面に {v} と出す
    Set-ExecutionPolicy.ExecutionPolicy | 実行ポリシーを {v} にする
    Set-ExecutionPolicy,Get-ExecutionPolicy.Scope | 決める範囲を {v} にする（Process は今の画面だけ、CurrentUser は自分だけ、LocalMachine はパソコン全体）
    New-SelfSignedCertificate.NotAfter | 期限を {v} にする
    New-SelfSignedCertificate.FriendlyName | 分かりやすい名前を {v} にする

    Format-Volume.FileSystem | 形式を {v} にする
    Format-Volume.NewFileSystemLabel | ドライブの名前を {v} にする
    New-Partition.UseMaximumSize | 空いている分をすべて使う
    New-Partition.AssignDriveLetter | ドライブの文字を自動で割り当てる
    Clear-Disk.RemoveData | 中身があっても消す
    Repair-Volume.Scan | 直さずに調べるだけにする

    New-ScheduledTaskAction.Execute | 動かすプログラムを {v} にする
    New-ScheduledTaskAction.Argument | 渡す引数を {v} にする
    New-ScheduledTaskTrigger.Daily | 毎日にする
    New-ScheduledTaskTrigger.Weekly | 毎週にする
    New-ScheduledTaskTrigger.Once | 1 回だけにする
    New-ScheduledTaskTrigger.At | 時刻を {v} にする
    New-ScheduledTaskTrigger.AtLogOn | サインインしたときにする
    New-ScheduledTaskTrigger.AtStartup | パソコンが起動したときにする
    New-ScheduledTaskTrigger.DaysOfWeek | 曜日を {v} にする
    New-ScheduledTaskTrigger.DaysInterval | {v} 日ごとにする
    New-ScheduledTaskTrigger.WeeksInterval | {v} 週ごとにする
    New-ScheduledTaskTrigger.RepetitionInterval | {v} ごとに繰り返す
    New-ScheduledTaskTrigger.RepetitionDuration | 繰り返す長さを {v} にする
    Register-ScheduledTask,Set-ScheduledTask.Action | 動かすものを {v} にする
    Register-ScheduledTask,Set-ScheduledTask.User | 動かすユーザーを {v} にする
    Register-ScheduledTask.Force | 同じ名前のタスクがあれば、入れ替える
    Unregister-ScheduledTask.Confirm | 消す前に確かめる
    Receive-Job.Keep | 受け取った結果を消さずに残す
    Receive-Job.Wait | 終わるまで待ってから受け取る
    Receive-Job.AutoRemoveJob | 受け取ったら、ジョブを一覧から消す
    Remove-Job.Force | 動いているジョブも消す
    Wait-Job.Any | どれか 1 つが終わったら、待つのをやめる
    Start-Job,Start-ThreadJob,Invoke-Command,Register-ScheduledJob.FilePath | 動かすスクリプトのファイルを {v} にする
    Start-Job,Start-ThreadJob.Name | ジョブの名前を {v} にする
    Invoke-Command.InDisconnectedSession | 始めたら、接続から離れる
    Invoke-Command.HideComputerName | 結果に、相手の名前を付けない

    Install-Module,Install-Script,Install-PSResource.Scope | 入れる範囲を {v} にする（CurrentUser は自分だけ、AllUsers は全員）
    Install-Module,Update-Module.Force | 確かめずに入れる。もうあっても入れ直す
    Set-PSRepository.InstallationPolicy | 信頼するかを {v} にする
    Import-Module.Force | もう読み込んであっても、読み直す
    Import-Module.Prefix | コマンドの名詞の前に {v} を付けて、名前が重ならないようにする
    Import-Module.DisableNameChecking | 名前の付け方の警告を出さない
    Import-Module.Global | どこからでも使えるように読み込む
    Import-Module.Scope | 使える範囲を {v} にする
    Find-Module,Install-Module,Update-Module,Uninstall-Module,Get-Module,Import-Module,Remove-Module,Save-Module.Name | モジュールの名前を {v} にする

    Get-Help.Examples | 使い方の例だけを出す
    Get-Help.Online | ブラウザーで公式の説明を開く
    Get-Help.Parameter | 引数 {v} の説明だけを出す
    Get-Help.ShowWindow | 別の画面に出す
    Get-Help.Name | 調べるコマンドを {v} にする
    Get-Help.Full | すべての説明を出す
    Get-Command.Name | 名前を {v} に絞る
    Get-Command.Syntax | 書き方だけを出す
    Get-Command.CommandType | 種類を {v} に絞る
    Get-Command.ParameterName | {v} という引数のあるものにする
    Get-Command.All | 同じ名前のものを、すべて出す
    Get-Alias.Definition | {v} に付いている別名を出す
    Set-Alias,New-Alias.Name | 短い名前を {v} にする
    Set-Alias,New-Alias.Value | 呼び出すコマンドを {v} にする
    Get-Variable,Set-Variable,New-Variable,Remove-Variable,Clear-Variable.Name | 変数の名前を {v} にする（$ は付けない）
    Get-Variable.ValueOnly | 値だけを出す
    Set-StrictMode.Version | 厳しさを {v} の版に合わせる
    Add-Type.TypeDefinition | 型の中身を {v} で書く
    Add-Type.AssemblyName | アセンブリ（.NET のライブラリ） {v} を読み込む
    Add-Type.MemberDefinition | 使えるようにする中身を {v} で書く
    Invoke-Expression.Command | 動かす文字列を {v} にする
    Update-Help.UICulture | 言語を {v} にする
    Set-PSReadLineOption.PredictionSource | 入力の予測のもとを {v} にする
    Set-PSReadLineOption.PredictionViewStyle | 入力の予測の出し方を {v} にする
    Set-PSReadLineOption.EditMode | キーの割り当てを {v} 風にする
    Set-PSReadLineKeyHandler.Function | 動きを {v} にする
    Set-PSBreakpoint.Line | {v} 行目で止める
    Set-PSBreakpoint.Command | コマンド {v} の所で止める
    Set-PSBreakpoint.Action | 止まる代わりに {v} を動かす
    Set-PSBreakpoint.Mode | 変数を {v} のときに止める
    Set-PSDebug.Trace | 追跡の詳しさを {v} にする
    Set-PSDebug.Step | 1 行ずつ、確かめながら進める
    Register-ObjectEvent.EventName | 待つ出来事を {v} にする
    Register-ObjectEvent.Action | 起きたときに {v} を動かす
  `);

  // 値の候補の説明（ErrorAction など）
  root.CmdletDict.CHOICES = {
    ActionPreference: { SilentlyContinue: 'メッセージを出さずに続ける', Stop: 'そこで止める（try / catch で受け取れる）', Continue: 'メッセージを出して続ける（ふつうの動き）', Inquire: '続けるかを聞く', Ignore: 'なかったことにして続ける（記録にも残さない）', Suspend: 'いったん止める（ワークフローだけ）', Break: 'デバッガーで止める' },
    ExecutionPolicy: { RemoteSigned: 'インターネットから入手したものは、署名が要る', Unrestricted: 'すべて動かせる。入手したものは確かめる', Restricted: 'スクリプトを動かせない', AllSigned: 'すべてに署名が要る', Bypass: '何も確かめずに動かす', Undefined: '決めていない状態に戻す', Default: '既定に戻す' },
    ItemType: { Directory: 'フォルダー', File: 'ファイル', SymbolicLink: 'シンボリックリンク', Junction: 'ジャンクション（フォルダーへのリンク）', HardLink: 'ハードリンク' },
    PathType: { Leaf: 'ファイル', Container: 'フォルダー', Any: 'どちらでも' },
    StartupType: { Automatic: '自動で始まる', AutomaticDelayedStart: '自動で始まる（少し遅れて）', Manual: '必要なときに始まる', Disabled: '始められない' },
  };
}(typeof window === 'undefined' ? globalThis : window));
