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
    InputObject | {v} を対象にする（ふつうは、パイプで受け取る）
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
    Find-Package,Install-Package,Save-Package,Uninstall-Package,Get-Package.Source | 取得先を {v} にする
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
    Write-Output.InputObject | 次に渡すものを {v} にする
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
    Where-Object.Property | {v} で決める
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
    Invoke-WebRequest,Invoke-RestMethod.UseBasicParsing | Internet Explorer の機能を使わずに読む（5.1 で、ページのスクリプトが動かないようにする。7 では書かなくてよい）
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
    Set-ExecutionPolicy,Get-ExecutionPolicy.Scope | 決める範囲を {v} にする（Process は今の画面と、そこから動かした PowerShell だけ、CurrentUser は自分だけ、LocalMachine はパソコン全体）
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

  // ---------- 使う場面の少ないもの ----------
  params(`
    GPOSession | 開いてあるグループポリシーの接続 {v} の中で行う
    Get-NetFirewallRule,New-NetFirewallRule,Set-NetFirewallRule,Enable-NetFirewallRule,Disable-NetFirewallRule,Remove-NetFirewallRule.Owner | 規則の持ち主を {v}（SID）にする
    EdgeTraversalPolicy | NAT などの内側に、外から届いた通信を受け入れるかを {v} にする
    LooseSourceMapping | 送り元が違っても、同じやり取りとして受け入れるかを {v} にする
    LocalOnlyMapping | ローカルのアドレスを通る通信だけに当てはめるかを {v} にする
    PrimaryStatus | 規則の状態が {v} のものにする
    PolicyStoreSource | 規則の保存元の名前が {v} のものにする
    PolicyStoreSourceType | 規則の保存元の種類が {v} のものにする
    TracePolicyStore | 規則がどこから来たものかも調べる
    AssociatedNetFirewallAddressFilter | IP アドレスの条件 {v} を持つ規則にする
    AssociatedNetFirewallApplicationFilter | アプリの条件 {v} を持つ規則にする
    AssociatedNetFirewallInterfaceFilter | ネットワークアダプターの条件 {v} を持つ規則にする
    AssociatedNetFirewallInterfaceTypeFilter | ネットワークアダプターの種類の条件 {v} を持つ規則にする
    AssociatedNetFirewallPortFilter | ポートの条件 {v} を持つ規則にする
    AssociatedNetFirewallSecurityFilter | 認証や暗号化の条件 {v} を持つ規則にする
    AssociatedNetFirewallServiceFilter | サービスの条件 {v} を持つ規則にする
    AssociatedNetFirewallProfile | ネットワークの種類の設定 {v} に付いた規則にする
    AssociatedNetFirewallRule | 規則 {v} に付いているものにする
    AssociatedNetIPsecRule | IPsec の規則 {v} に付いているものにする
    Get-NetFirewallProfile.AssociatedNetIPsecMainModeRule | IPsec のメインモードの規則 {v} に付いているものにする
    DynamicTarget | Wi-Fi Direct での印刷など、{v} の通信だけに当てはめる
    New-NetFirewallRule,Set-NetFirewallRule.Package | ストアアプリの SID が {v} の通信に当てはめる
    New-NetFirewallRule,Set-NetFirewallRule.Platform | 規則を使う Windows の版を {v} にする
    IcmpType | ICMP の種類を {v} にする
    InterfaceType | ネットワークアダプターの種類（有線、無線など）を {v} にする
    LocalUser | このパソコンの、{v} のユーザーの通信に当てはめる
    RemoteUser | 相手側の、{v} のユーザーの通信に当てはめる
    RemoteMachine | 相手のパソコンが {v} の通信に当てはめる
    New-NetFirewallRule,Set-NetFirewallRule.Encryption | 暗号化を必須にするかを {v} にする
    OverrideBlockRules | ほかの規則がブロックする通信も許可するかを {v} にする
    Set-NetFirewallRule.NewDisplayName | 新しい表示名を {v} にする
    Set-NetFirewallProfile.DefaultInboundAction | どの規則にも合わない、入ってくる通信を {v} にする
    Set-NetFirewallProfile.DefaultOutboundAction | どの規則にも合わない、出ていく通信を {v} にする
    Set-NetFirewallProfile.AllowInboundRules | 受信を許可する規則を使うかを {v} にする
    Set-NetFirewallProfile.AllowLocalFirewallRules | グループポリシーのほかに、このパソコンの規則も使うかを {v} にする
    Set-NetFirewallProfile.AllowLocalIPsecRules | グループポリシーのほかに、このパソコンの IPsec の規則も使うかを {v} にする
    Set-NetFirewallProfile.AllowUserApps | ユーザーが追加したアプリの規則を使うかを {v} にする
    Set-NetFirewallProfile.AllowUserPorts | ユーザーが追加したポートの規則を使うかを {v} にする
    Set-NetFirewallProfile.AllowUnicastResponseToMulticast | 一斉に送った通信への返事を受け取るかを {v} にする
    Set-NetFirewallProfile.NotifyOnListen | アプリの受信をブロックしたときに、画面で知らせるかを {v} にする
    Set-NetFirewallProfile.EnableStealthModeForIPsec | IPsec で守った通信にも、ポートの存在を隠すしくみを使うかを {v} にする
    Set-NetFirewallProfile.LogFileName | ログのファイルを {v} にする
    Set-NetFirewallProfile.LogMaxSizeKilobytes | ログの大きさを {v} KB までにする
    Set-NetFirewallProfile.LogAllowed | 許可した通信をログに書くかを {v} にする
    Set-NetFirewallProfile.LogBlocked | ブロックした通信をログに書くかを {v} にする
    Set-NetFirewallProfile.LogIgnored | 無視した通信をログに書くかを {v} にする
    Set-NetFirewallProfile.DisabledInterfaceAliases | ファイアウォールを使わないネットワークアダプターを {v} にする

    Enable-PSRemoting.SkipNetworkProfileCheck | ネットワークの種類がパブリックでも有効にする
    Test-WSMan.ApplicationName | 接続先の URL の、サーバー名のあとの部分を {v} にする（書かなければ WSMAN）
    New-Item.ConnectionURI | WSMan ドライブに作る接続の宛先を {v} にする
    New-Item.OptionSet | WSMan ドライブに作る接続の設定の組を {v} にする
    New-Item,Invoke-Command,Enter-PSSession,New-PSSession,Get-PSSession,Connect-PSSession.ApplicationName | 接続先の URL の、サーバー名のあとの部分を {v} にする（書かなければ WSMAN）
    ConnectionUri | 接続先の URL を {v} にする
    VMId | Hyper-V の仮想マシンを、ID の {v} で選ぶ
    VMName | Hyper-V の仮想マシン {v} で行う
    ContainerId | コンテナ {v} の中で行う
    Subsystem | SSH のサブシステムの名前を {v} にする（書かなければ powershell）
    SSHTransport | SSH でつなぐ
    SSHConnection | SSH でつなぐ相手の一覧を {v} にする（HostName などのハッシュテーブル）
    ConnectingTimeout | つながるまで {v} ミリ秒待つ
    Invoke-Command.SessionName | 切り離したまま残す接続の名前を {v} にする
    Invoke-Command.JobName | バックグラウンドのジョブの名前を {v} にする
    Invoke-Command.NoNewScope | 中で作った変数が、外にも残るようにする
    Invoke-Command.RemoteDebug | 相手のパソコンで、デバッグしながら動かす
    Disconnect-PSSession.IdleTimeoutSec | 切り離した接続を、{v} 秒残す
    Disconnect-PSSession,New-PSSessionOption.OutputBufferingMode | 切り離している間に出力がたまりきったときの動きを {v} にする（Block は止めて待つ、Drop は古いものから捨てる）
    New-PSSessionOption.SkipCACheck | 証明書の発行元を確かめない
    New-PSSessionOption.SkipCNCheck | 証明書の名前が相手と同じかを確かめない
    New-PSSessionOption.SkipRevocationCheck | 証明書が取り消されていないかを確かめない
    New-PSSessionOption.ApplicationArguments | 相手に渡す値を {v} にする（相手側では $PSSenderInfo で読む）
    New-PSSessionOption.CancelTimeout | Ctrl+C で止めるときに、{v} ミリ秒待つ
    New-PSSessionOption.IdleTimeout | 使わない接続を、{v} ミリ秒残す
    New-PSSessionOption.OpenTimeout | つながるまで {v} ミリ秒待つ
    New-PSSessionOption.OperationTimeout | 1 つの操作を {v} ミリ秒待つ
    New-PSSessionOption.IncludePortInSPN | Kerberos の認証で使うサービスの名前に、ポート番号も入れる
    New-PSSessionOption.MaxConnectionRetryCount | つながらないときに、{v} 回までやり直す
    New-PSSessionOption.MaximumReceivedDataSizePerCommand | 1 つのコマンドで受け取る量を {v} バイトまでにする
    New-PSSessionOption.MaximumReceivedObjectSize | 受け取るもの 1 つの大きさを {v} バイトまでにする
    New-PSSessionOption.MaximumRedirection | 別の宛先へのリダイレクトを {v} 回までたどる
    New-PSSessionOption.NoCompression | 通信を圧縮しない
    New-PSSessionOption.NoEncryption | 通信を暗号化しない
    New-PSSessionOption.NoMachineProfile | 相手側のユーザーのプロファイルを読み込まない（早くつながるが、そのユーザーの環境変数などは使えない）
    New-PSSessionOption.ProxyAccessType | プロキシの決め方を {v} にする
    New-PSSessionOption,Start-BitsTransfer.ProxyAuthentication | プロキシの認証の方法を {v} にする
    New-PSSessionOption.UICulture | 相手側の表示の言語を {v} にする
    New-PSSessionOption.UseUTF16 | 通信の文字コードを、UTF-8 ではなく UTF-16 にする
    ResourceUri | 管理情報の種類を、URI の {v} で決める
    QueryDialect | 問い合わせの文の書き方を {v} にする（ふつうは WQL）
    Impersonation | 相手側で、自分の権限をどこまで使わせるかを {v} にする
    WsmanAuthentication | WinRM でつなぐときの認証の方法を {v} にする
    DcomAuthentication | DCOM でつなぐときの認証の強さを {v} にする
    Get-WmiObject,Invoke-WmiMethod.Authority | 認証に使うドメインや方法を {v} にする
    Get-WmiObject,Invoke-WmiMethod.EnableAllPrivileges | 自分の持つ権限を、すべて有効にして行う
    Get-WmiObject,Invoke-WmiMethod.Locale | 使う言語を {v} にする
    Get-WmiObject.DirectRead | 親の種類などを調べずに、直接読む
    Amended | 説明の文など、言語ごとに違う情報も出す
    Get-CimClass.MethodName | 操作 {v} を持つ種類にする
    Get-CimClass.PropertyName | 項目 {v} を持つ種類にする
    Get-CimClass.QualifierName | 修飾子 {v} を持つ種類にする
    Get-CimInstance.Shallow | 指定した種類だけを取り出し、その下の種類は含めない
    CimClass | 管理情報の種類（Get-CimClass の結果）を {v} にする
    New-CimInstance.ClientOnly | 相手側には作らず、この PowerShell の中だけに作る
    New-CimSession.SkipTestConnection | つながるかを先に確かめない
    CimResourceUri | 相手のパソコンのモジュールの場所を、URI の {v} で決める
    CimNamespace | 相手のパソコンでモジュールを探す名前空間を {v} にする
    PSSession | 接続 {v} の先のモジュールを対象にする

    Get-WindowsOptionalFeature,Enable-WindowsOptionalFeature,Disable-WindowsOptionalFeature,Get-WindowsFeature,Install-WindowsFeature,Uninstall-WindowsFeature.LogPath | ログのファイルを {v} にする
    LogLevel | ログの詳しさを {v} にする
    WindowsDirectory | イメージの中の Windows フォルダーを {v} にする
    SystemDrive | 起動に使うファイルのあるドライブを {v} にする
    ScratchDirectory | 作業用のフォルダーを {v} にする
    Vhd | 仮想ハードディスクのファイル {v} の中の Windows を対象にする
    Get-WindowsOptionalFeature,Enable-WindowsOptionalFeature,Disable-WindowsOptionalFeature.PackageName | 機能の入っているパッケージを {v} にする
    Get-WindowsOptionalFeature.PackagePath | 機能の入っている .cab ファイルなどを {v} にする
    Enable-WindowsOptionalFeature.LimitAccess | 必要なファイルを、Windows Update から取ってこない
    Disable-WindowsOptionalFeature.Remove | 機能のファイルも消す（もう一度使うときは、取ってくる必要がある）
    Uninstall-WindowsFeature.Remove | 機能のファイルも消す（もう一度使うときは、取ってくる必要がある）
    Install-WindowsFeature.ConfigurationFilePath | 入れる機能を書いた XML ファイルを {v} にする

    ValidLifetime | 使える期間が {v} のものにする
    PreferredLifetime | 優先して使う期間が {v} のものにする
    New-NetIPAddress,New-NetRoute,Set-NetIPAddress,Set-NetRoute.ValidLifetime | 使える期間を {v} にする
    New-NetIPAddress,New-NetRoute,Set-NetIPAddress,Set-NetRoute.PreferredLifetime | 優先して使う期間を {v} にする
    IncludeAllCompartments | 既定ではないネットワークの区画（コンパートメント）も対象にする
    Get-NetIPConfiguration.AllCompartments | すべてのネットワークの区画（コンパートメント）を対象にする
    CompartmentId | ネットワークの区画（コンパートメント）の番号を {v} にする
    AssociatedIPInterface | IP の設定 {v} に付いているものにする
    SkipAsSource | 送り元のアドレスとして使わないかを {v} にする
    PrefixOrigin | ネットワーク部の決まり方が {v} のものにする（手動、DHCP など）
    SuffixOrigin | ホスト部の決まり方が {v} のものにする（手動、DHCP など）
    AddressState | アドレスの状態が {v} のものにする
    Get-NetRoute,Remove-NetRoute.InterfaceMetric | ネットワークアダプターの優先度の値が {v} のものにする
    Set-NetIPInterface.InterfaceMetric | ネットワークアダプターの優先度の値を {v} にする（小さいほうを先に使う）
    RouteMetric | 経路の優先度の値が {v} のものにする
    New-NetRoute,Set-NetRoute,Add-VpnConnectionRoute.RouteMetric | 経路の優先度の値を {v} にする（小さいほうを先に使う）
    New-NetRoute,Set-NetRoute.Publish | 経路をほかの機器に知らせるかを {v} にする
    Get-NetRoute,Remove-NetRoute.Publish | ほかの機器に知らせるかどうかの設定が {v} の経路だけを対象にする
    New-NetNeighbor,Set-NetNeighbor.State | 状態を {v} にする
    New-NetIPsecRule,Set-NetIPsecRule.User | 通信するユーザーが {v} のときに当てはまる規則にする
    Get-NetNeighbor.LinkLayerAddress | MAC アドレスが {v} のものにする
    Get-NetTCPConnection.AppliedSetting | TCP の設定の組が {v} のものにする
    Get-NetTCPConnection.OffloadState | 処理をネットワークアダプターに任せているかが {v} のものにする
    Get-NetTCPConnection,Get-NetUDPEndpoint.CreationTime | 始まった日時が {v} のものにする
    Get-NetConnectionProfile.NetworkCategory | ネットワークの種類が {v} のものにする
    Set-NetConnectionProfile.NetworkCategory | ネットワークの種類を {v} にする（Private は信頼できる、Public は外の場所）
    IPv4Connectivity | IPv4 でつながる範囲が {v} のものにする
    IPv6Connectivity | IPv6 でつながる範囲が {v} のものにする
    Set-DnsClientServerAddress.Validate | 設定した DNS サーバーが使えるかを確かめる
    Set-NetIPInterface.ReachableTime | 相手がいるとみなす時間が {v} ミリ秒のものにする
    Set-NetIPInterface.NeighborDiscoverySupported | 近くの機器を探すしくみ（近隣探索）を使えるかが {v} のものにする
    Set-NetIPInterface.Forwarding | 届いた通信を、ほかのアダプターに転送するかを {v} にする
    Set-NetIPInterface.ClampMss | 転送する TCP のパケットの大きさを抑えるかを {v} にする
    Set-NetIPInterface.Advertising | ルーターとして、まわりの機器に知らせるかを {v} にする
    Set-NetIPInterface.NlMtuBytes | 1 回に送る大きさ（MTU）を {v} バイトまでにする
    Set-NetIPInterface.NeighborUnreachabilityDetection | 近くの機器に届かなくなったことを調べるかを {v} にする
    Set-NetIPInterface.BaseReachableTimeMs | 近くの機器がいるとみなす時間の、もとになる値を {v} ミリ秒にする
    Set-NetIPInterface.RetransmitTimeMs | 近くの機器への問い合わせを、{v} ミリ秒ごとに送り直す
    Set-NetIPInterface.DadTransmits | アドレスの重なりを調べる問い合わせを、{v} 回送る
    Set-NetIPInterface.DadRetransmitTimeMs | アドレスの重なりを調べる問い合わせを、{v} ミリ秒ごとに送る
    Set-NetIPInterface.RouterDiscovery | ルーターを自動で探すかを {v} にする
    Set-NetIPInterface.ManagedAddressConfiguration | アドレスを DHCP などから受け取るかを {v} にする
    Set-NetIPInterface.OtherStatefulConfiguration | アドレスのほかの設定を DHCP などから受け取るかを {v} にする
    Set-NetIPInterface.WeakHostSend | ほかのアダプターのアドレスを、送り元にして送れるかを {v} にする
    Set-NetIPInterface.WeakHostReceive | ほかのアダプターのアドレスあての通信も受け取るかを {v} にする
    Set-NetIPInterface.IgnoreDefaultRoutes | 既定の経路を、自動では足さないかを {v} にする
    Set-NetIPInterface.AdvertisedRouterLifetime | 知らせる既定の経路の期間を {v} にする
    Set-NetIPInterface.AdvertiseDefaultRoute | 既定のルーターとして知らせるかを {v} にする
    Set-NetIPInterface.CurrentHopLimit | 通れるルーターの数を {v} 台までにする
    Set-NetIPInterface.ForceArpNdWolPattern | ARP などの通信でパソコンを起こすかを {v} にする
    Set-NetIPInterface.DirectedMacWolPattern | 自分の MAC アドレスあての通信でパソコンを起こすかを {v} にする
    Set-NetIPInterface.EcnMarking | 混み具合を知らせる印（ECN）の付け方を {v} にする
    Set-NetIPInterface.AutomaticMetric | 優先度の値を、速さから自動で決めるかを {v} にする
    Get-DnsClientCache.Entry | 名前が {v} のものにする
    Get-DnsClientCache.Section | 返事の中の区分が {v} のものにする
    Get-DnsClientCache.TimeToLive | 残り時間が {v} 秒のものにする
    Get-DnsClientCache.DataLength | データの長さが {v} のものにする
    Get-DnsClientCache.Data | データが {v} のものにする
    Resolve-DnsName.CacheOnly | このパソコンの DNS キャッシュだけで調べる
    Resolve-DnsName.DnssecOk | DNSSEC の署名の情報も求める
    Resolve-DnsName.DnssecCd | DNSSEC の検証をしないように、サーバーに頼む
    Resolve-DnsName.LlmnrNetbiosOnly | DNS を使わず、LLMNR と NetBIOS だけで調べる
    Resolve-DnsName.LlmnrFallback | DNS で見つからなければ、LLMNR でも調べる
    Resolve-DnsName.LlmnrOnly | LLMNR だけで調べる
    Resolve-DnsName.NetbiosFallback | DNS で見つからなければ、NetBIOS でも調べる
    Resolve-DnsName.NoIdn | 日本語などのドメイン名を、英数字の形に変えずに調べる
    Resolve-DnsName.NoRecursion | 聞いたサーバーに、ほかのサーバーへ問い合わせさせない
    Resolve-DnsName.QuickTimeout | 待つ時間を短くする
    Resolve-DnsName.TcpOnly | UDP を使わず、TCP だけで聞く
    Test-Connection.Ping | ping で調べる（ふつうは、書かなくてもこうなる）
    Test-Connection.ResolveDestination | 相手の名前を DNS で調べて出す
    Test-Connection.MaxHops | 通るルーターを {v} 台までにする
    Test-Connection.BufferSize | 1 回に送る大きさを {v} バイトにする
    Test-Connection.TimeToLive | 通れるルーターの数（TTL）を {v} にする
    Test-Connection.DontFragment | 途中で分割しないように印を付けて送る
    Test-Connection.MtuSize | 相手まで分割せずに送れる大きさ（MTU）を調べる
    Test-NetConnection.Hops | 経路を {v} 台までたどる
    Test-NetConnection.DiagnoseRouting | どの経路とアダプターを使うかを調べる
    Test-NetConnection.ConstrainSourceAddress | 送り元の IP アドレスを {v} にして調べる
    Test-NetConnection.ConstrainInterface | 番号が {v} のネットワークアダプターを使って調べる
    Get-VpnConnection.AllUserConnection | すべてのユーザーで使う接続を出す

    HttpVersion | HTTP の版を {v} にする
    SslProtocol | 使える TLS の版を {v} にする
    OperationTimeoutSeconds | 途中で {v} 秒データが来なければ、やめる
    SkipHeaderValidation | ヘッダーの書き方が正しいかを確かめずに送る
    AllowInsecureRedirect | HTTPS から HTTP へのリダイレクトも許す
    PreserveAuthorizationOnRedirect | リダイレクト先にも、認証の情報（Authorization ヘッダー）を送る
    PreserveHttpMethodOnRedirect | リダイレクト先にも、同じ種類の要求（POST など）を送る
    UnixSocket | ネットワークの代わりに、Unix ソケット {v} につなぐ
    ProxyUseDefaultCredentials | プロキシの認証に、今のユーザーを使う
    TransferEncoding | 送る中身の区切り方や圧縮（Transfer-Encoding）を {v} にする
    Invoke-WebRequest,Invoke-RestMethod.Certificate | クライアント証明書を {v} にする
    Invoke-RestMethod.MaximumFollowRelLink | 続きのページを {v} 回までたどる
    Start-BitsTransfer.HttpMethod | HTTP の要求の種類を {v} にする
    Start-BitsTransfer.TransferPolicy | 従量制の回線などで送り受けしてよいかを {v} にする
    Start-BitsTransfer.UseStoredCredential | 保存してある認証の情報を使う相手を {v} にする
    Start-BitsTransfer.ProxyBypass | プロキシを使わない宛先を {v} にする
    Start-BitsTransfer.ProxyList | 使うプロキシの一覧を {v} にする
    Start-BitsTransfer.ProxyUsage | プロキシの決め方を {v} にする
    Start-BitsTransfer.RetryInterval | 失敗したら、{v} 秒あけてやり直す
    Start-BitsTransfer.RetryTimeout | {v} 秒続けて失敗したら、あきらめる
    Start-BitsTransfer.Suspended | 止めた状態で作る（Resume-BitsTransfer で始める）
    Start-BitsTransfer.TransferType | 向きを {v} にする（Download か Upload など）
    Send-MailMessage.DeliveryNotificationOption | 届いたかの知らせを受け取る条件を {v} にする
    Send-MailMessage.ReplyTo | 返信の宛先を {v} にする

    ScopeName | クラスターの共有の名前の範囲を {v} にする
    SmbInstance | SMB の種類を {v} にする（ふつうの共有は Default）
    ContinuouslyAvailable | クラスターで切り替わっても使い続けられるようにするかを {v} にする
    FolderEnumerationMode | 開けないファイルを一覧に出さないかを {v} にする（AccessBased は出さない）
    CachingMode | オフラインで使うための保存の方法を {v} にする
    LeasingMode | 開いたファイルを相手側にためておく方法を {v} にする
    ConcurrentUserLimit | 同時に使える人数を {v} 人までにする（0 なら制限なし）
    EncryptData | 通信を暗号化するかを {v} にする
    New-SmbShare.SecurityDescriptor | アクセス権を、SDDL の {v} で決める
    New-SmbShare.Temporary | Windows を再起動すると消える共有にする
    CATimeout | 切り替わったときに、つなぎ直しを {v} 秒待つ
    Get-SmbShare.Scoped | クラスターの範囲が付いているかが {v} のものにする
    Get-SmbShare.Special | 管理用の特別な共有（C$ など）かが {v} のものにする
    Get-SmbShare.ShareState | 共有の状態が {v} のものにする
    Get-SmbShare.AvailabilityType | 使い続けられるしくみの種類が {v} のものにする
    Get-SmbSession,Get-SmbOpenFile,Close-SmbOpenFile.SessionId | 接続の番号を {v} にする
    ClientComputerName | つないでいるパソコンを {v} にする
    ClientUserName | つないでいるユーザーを {v} にする
    ClusterNodeName | クラスターの中のサーバーを {v} にする
    Get-SmbOpenFile,Close-SmbOpenFile.FileId | 開いているファイルの番号を {v} にする
    New-SmbMapping.SaveCredentials | ユーザー名とパスワードを保存する
    New-SmbMapping.HomeFolder | 自分のホームフォルダーにつなぐ
    New-SmbMapping.RequireIntegrity | 改ざんを防ぐ署名を必須にするかを {v} にする
    New-SmbMapping.RequirePrivacy | 暗号化を必須にするかを {v} にする
    New-SmbMapping.UseWriteThrough | 書き込みを、ためずにすぐ書き込むかを {v} にする
    Remove-SmbMapping.UpdateProfile | 次のサインインでも、つながないようにする

    Get-PnpDevice.FriendlyName | 名前が {v} の機器にする
    FriendlyName | 表示用の名前を {v} にする
    Get-Disk,Get-PhysicalDisk.SerialNumber | シリアル番号が {v} のものにする
    Get-Partition,New-Partition,Remove-Partition,Resize-Partition.Offset | 始まりの位置（バイト）を {v} にする
    DiskId | ディスクの内部の番号を {v} にする
    Get-Volume,Get-Disk,Format-Volume.Partition | パーティション {v} のものにする
    StorageSubSystem | 記憶域のシステムを {v} にする
    StorageNode | クラスターの中のサーバーを {v} にする
    Get-Disk,Get-PhysicalDisk,Initialize-Disk.VirtualDisk | 仮想ディスク {v} のものにする
    Get-Partition.Volume | ボリューム {v} のものにする
    StoragePool | 記憶域プール {v} のものにする
    StorageJob | 記憶域の作業 {v} に関係するものにする
    StorageType | ファイルの種類を {v} にする（ISO、VHD、VHDX）
    Set-Disk.Guid | ディスクの GUID を {v} にする
    Set-Disk.IsOffline | オフラインにするかを {v} にする
    Set-Disk.IsReadOnly | 読み取り専用にするかを {v} にする
    Set-Disk.Signature | MBR のディスクの署名を {v} にする
    Get-Disk.iSCSISession | iSCSI のセッション {v} のものにする
    Get-Disk.iSCSIConnection | iSCSI の接続 {v} のものにする
    Get-Partition.Disk | ディスク {v} のものにする
    Clear-Disk.RemoveOEM | メーカーの回復用のパーティションも消す
    Clear-Disk.Sanitize | 元に戻せないように、機器の機能で完全に消す
    Dismount-DiskImage.DevicePath | 外すイメージの、機器としての場所を {v} にする
    Mount-DiskImage.Access | 開き方を {v} にする（ReadOnly は読むだけ、ReadWrite は書き込みもできる）
    Mount-DiskImage.NoDriveLetter | ドライブの文字を付けない
    New-Partition.DiskPath | ディスクの場所を {v} にする
    New-Partition.Alignment | 始まりの位置を {v} バイトの倍数にそろえる
    New-Partition.MbrType | MBR のディスクでの種類を {v} にする
    New-Partition.GptType | GPT のディスクでの種類を、GUID の {v} にする
    New-Partition.IsHidden | 隠しパーティションにする
    New-Partition.IsActive | Windows を起動できるパーティションにする（MBR のディスク）
    Format-Volume.AllocationUnitSize | 書き込みの単位（クラスター）を {v} バイトにする
    Format-Volume.Compress | ファイルを圧縮して保存するようにする
    Format-Volume.ShortFileNameSupport | 古い形の短い名前（8.3 形式）も付けるかを {v} にする
    Format-Volume.SetIntegrityStreams | 壊れていないかを確かめる情報を付けるかを {v} にする（ReFS）
    Format-Volume.UseLargeFRS | ファイルの管理情報の場所を大きく取る（とても大きなファイルや細切れのファイル向け）
    Format-Volume.DisableHeatGathering | よく使う場所の記録を取らない
    Format-Volume.IsDAX | 不揮発性メモリを直接読み書きする形にするかを {v} にする
    Get-Volume.DiskImage | ディスクイメージ {v} のものにする
    Get-Volume.StorageFileServer | 記憶域のファイルサーバー {v} のものにする
    Get-Volume.FileShare | 共有 {v} のあるものにする
    Get-PhysicalDisk.StorageEnclosure | 筐体（エンクロージャ） {v} の中のものにする
    Get-PhysicalDisk.StorageScaleUnit | スケールユニット {v} の中のものにする
    Get-PhysicalDisk.StorageChassis | シャーシ {v} の中のものにする
    Get-PhysicalDisk.StorageRack | ラック {v} の中のものにする
    Get-PhysicalDisk.StorageSite | 設置場所 {v} の中のものにする
    Get-PhysicalDisk.VirtualRangeMin | 仮想ディスクの、{v} の位置から後ろを受け持つものにする
    Get-PhysicalDisk.VirtualRangeMax | 仮想ディスクの、{v} の位置までを受け持つものにする
    Get-PhysicalDisk.HasAllocations | 使われている所があるかが {v} のものにする
    Get-PhysicalDisk.SelectedForUse | データの置き場所に選ばれているかが {v} のものにする
    Get-PhysicalDisk.NoRedundancy | 予備のないデータが入っているものにする
    Get-PhysicalDisk.HasMetadata | 記憶域プールの管理情報が入っているものにする
    Get-PhysicalDisk.PhysicallyConnected | そのサーバーに直接つながっているものにする
    Get-PhysicalDisk.Usage | 使いみちが {v} のものにする
    Get-PhysicalDisk.Manufacturer | メーカーが {v} のものにする
    Get-PhysicalDisk.Model | 型番が {v} のものにする
    Get-PhysicalDisk.CanPool | 記憶域プールに入れられるかが {v} のものにする
    Get-PhysicalDisk.HealthStatus | 正常かどうかの状態が {v} のものにする
    Optimize-Volume.ReTrim | SSD に、使っていない場所を知らせる（トリム）
    Optimize-Volume.Analyze | 調べるだけで、最適化はしない
    Optimize-Volume.Defrag | ばらばらになったデータを並べ直す（デフラグ）
    Optimize-Volume.SlabConsolidate | 仮想ディスクの割り当て単位（スラブ）をまとめる
    Optimize-Volume.TierOptimize | よく使うデータを、速いディスクに移す
    Optimize-Volume.NormalPriority | 優先度を下げずに、ふつうの速さで行う
    Repair-Volume.OfflineScanAndFix | ドライブをいったん使えなくして、調べて直す
    Repair-Volume.SpotFix | 前に調べて見つかった問題だけを、短い時間で直す
    Get-BitLockerVolume.MountPoint | ドライブを {v} にする
    Checkpoint-Computer.RestorePointType | 復元ポイントの種類を {v} にする
    Get-ComputerRestorePoint.LastStatus | 最後の復元がうまくいったかを出す
    Get-ComputerRestorePoint.RestorePoint | 復元ポイントの番号を {v} にする

    New-ScheduledTaskPrincipal.UserId | 動かすユーザーを {v} にする
    New-ScheduledTaskPrincipal.GroupId | 動かすグループを {v} にする
    New-ScheduledTaskPrincipal.LogonType | サインインの方法を {v} にする（Interactive は、サインインしている間だけ動く）
    New-ScheduledTaskPrincipal.ProcessTokenSidType | プロセスに付ける SID の種類を {v} にする
    New-ScheduledTaskPrincipal.RequiredPrivilege | 必要な特権を {v} にする
    New-ScheduledTaskTrigger.RandomDelay | 最大 {v} までの間で、始まりをランダムに遅らせる
    New-ScheduledTaskTrigger.User | サインインを待つユーザーを {v} にする
    New-ScheduledTaskSettingsSet.DisallowDemandStart | 手動では動かせないようにする
    New-ScheduledTaskSettingsSet.DisallowHardTerminate | 強制終了できないようにする
    New-ScheduledTaskSettingsSet.Compatibility | タスクスケジューラの版を {v} に合わせる
    New-ScheduledTaskSettingsSet.DeleteExpiredTaskAfter | 期限が切れてから {v} たったら、タスクを消す
    New-ScheduledTaskSettingsSet.AllowStartIfOnBatteries | バッテリーで動いているときも始める
    New-ScheduledTaskSettingsSet.DontStopIfGoingOnBatteries | バッテリーに切り替わっても止めない
    New-ScheduledTaskSettingsSet.Disable | 無効にした状態で作る
    New-ScheduledTaskSettingsSet.Hidden | タスクスケジューラの画面では、隠しタスクにする
    New-ScheduledTaskSettingsSet.RunOnlyIfIdle | パソコンを使っていないときだけ動かす
    New-ScheduledTaskSettingsSet.IdleDuration | 使っていない時間が {v} 続いたら動かす
    New-ScheduledTaskSettingsSet.IdleWaitTimeout | 使っていない状態になるまで、{v} 待つ
    New-ScheduledTaskSettingsSet.DontStopOnIdleEnd | パソコンを使い始めても止めない
    New-ScheduledTaskSettingsSet.RestartOnIdle | また使っていない状態になったら、動かし直す
    New-ScheduledTaskSettingsSet.RunOnlyIfNetworkAvailable | ネットワークにつながっているときだけ動かす
    New-ScheduledTaskSettingsSet.NetworkId | つながっているかを調べるネットワークの ID を {v} にする
    New-ScheduledTaskSettingsSet.NetworkName | つながっているかを調べるネットワークの名前を {v} にする
    New-ScheduledTaskSettingsSet.DisallowStartOnRemoteAppSession | リモートのアプリのセッションでは始めない
    New-ScheduledTaskSettingsSet.StartWhenAvailable | 決めた時刻に動かせなかったら、あとで動かす
    New-ScheduledTaskSettingsSet.WakeToRun | スリープ中なら、パソコンを起こして動かす
    New-ScheduledTaskSettingsSet.ExecutionTimeLimit | {v} たっても終わらなければ止める（書かなければ 3 日）
    New-ScheduledTaskSettingsSet.MultipleInstances | 前の回がまだ動いているときの動きを {v} にする（IgnoreNew は始めない、Queue は終わるのを待つ、Parallel は同時に動かす）
    New-ScheduledTaskSettingsSet.RestartCount | 失敗したら、{v} 回までやり直す
    New-ScheduledTaskSettingsSet.RestartInterval | 失敗したら、{v} あけてやり直す
    New-ScheduledTaskSettingsSet.MaintenanceExclusive | 自動メンテナンスのときは、ほかのタスクと同時に動かさない
    New-ScheduledTaskSettingsSet.MaintenancePeriod | 自動メンテナンスで、{v} ごとに 1 回動かす
    New-ScheduledTaskSettingsSet.MaintenanceDeadline | {v} たっても自動メンテナンスで終わっていなければ、緊急のメンテナンスで動かす
    New-ScheduledTaskSettingsSet.Priority | 優先度を {v} にする（0 がいちばん高く、10 がいちばん低い。書かなければ 7）
    Register-ScheduledTask.Xml | タスクの内容を、XML の {v} で決める
    Register-ScheduledJob.MaxResultCount | 結果を {v} 回分まで残す
    Register-ScheduledJob.RunEvery | {v} ごとに動かす
    Register-ScheduledJob.RunNow | 登録したら、すぐに 1 回動かす
    Register-ScheduledJob.ScheduledJobOption | 細かい設定を {v} にする
    RunAs32 | 32 ビットの PowerShell で動かす
    Start-Job.DefinitionName | 登録してあるジョブの名前を {v} にする
    Start-Job.DefinitionPath | 登録してあるジョブの場所を {v} にする
    Start-Job.PSVersion | 動かす PowerShell の版を {v} にする
    Start-ThreadJob.StreamingHost | 画面への出力の渡し先を {v} にする
    Get-Job,Remove-Job.Command | 動かしているコマンドが {v} のジョブにする
    Get-Job.IncludeChildJob | 中の子ジョブも出す
    Get-Job.ChildJobState | 子ジョブの状態が {v} のものにする
    Get-Job.HasMoreData | まだ受け取っていない結果があるかが {v} のものにする
    Receive-Job.Location | {v} で動いたジョブの結果だけを受け取る
    Receive-Job.NoRecurse | 子ジョブの結果は受け取らない
    Receive-Job.WriteEvents | 待っている間に、ジョブの状態の変化も出す
    Receive-Job.WriteJobInResults | 結果の前に、ジョブの情報も出す

    Find-Module,Find-Package,Install-Package.Command | コマンド {v} が入っているものにする
    Includes | 入っているものの種類が {v} のものにする
    DscResource | DSC のリソース {v} が入っているものにする
    RoleCapability | 役割の定義（ロール機能） {v} が入っているものにする
    PackageManagementProvider | パッケージを管理するしくみを {v} にする
    ForceBootstrap | 必要な管理のしくみがなければ、聞かずに入れる
    NoPathUpdate | 入れた場所を PATH に足さない
    PublishLocation | モジュールを公開する宛先を {v} にする
    ScriptSourceLocation | スクリプトを取ってくる宛先を {v} にする
    ScriptPublishLocation | スクリプトを公開する宛先を {v} にする
    Set-PSRepository.SourceLocation | モジュールを取ってくる宛先を {v} にする
    SkipDependencyCheck | 必要なほかのモジュールがあるかを確かめない
    AdditionalArguments | インストーラーに渡す引数を {v} にする
    IncludeWindowsInstaller | Windows インストーラー（.msi）で入れたものも対象にする
    IncludeSystemComponent | 一覧に出ないシステム用のものも対象にする
    InstallUpdate | 更新プログラムとして入れたものも対象にする
    TemporaryPath | 作業用のフォルダーを {v} にする
    AuthenticodeCheck | 署名を確かめてから入れる
    Find-PSResource.CommandName | コマンド {v} が入っているものにする
    Find-PSResource.DscResourceName | DSC のリソース {v} が入っているものにする
    Install-PSResource.Reinstall | もう入っていても、入れ直す
    Install-PSResource.RequiredResourceFile | 入れるものの一覧を書いたファイルを {v} にする
    Install-PSResource.RequiredResource | 入れるものの一覧を {v}（ハッシュテーブルか JSON）にする
    Publish-Module.NuGetApiKey | 公開先の API キーを {v} にする
    Publish-Module.FormatVersion | モジュールの形式の版を {v} にする
    Publish-Module,New-ModuleManifest.Tags | 検索のためのタグを {v} にする
    ReleaseNotes | 変更の内容を {v} にする
    LicenseUri | 使用許諾のページを {v} にする
    IconUri | アイコンの画像の URL を {v} にする
    ProjectUri | プロジェクトのページを {v} にする
    Add-AppxPackage.DependencyPath | 必要なほかのパッケージの場所を {v} にする
    Add-AppxPackage.RequiredContentGroupOnly | 動かすのに必要な中身だけを入れる
    Add-AppxPackage.Register | フォルダーにあるアプリを、コピーせずに登録する
    Add-AppxPackage.RegisterByFamilyName | パソコンに入っているアプリを、名前で登録する
    Add-AppxPackage.AppInstallerFile | .appinstaller ファイルを使って入れる
    Add-AppxPackage.Stage | 登録はせず、ファイルだけを置く
    Add-AppxPackage.MainPackage | 中心になるパッケージを {v} にする
    Add-AppxPackage.DependencyPackages | 必要なほかのパッケージを {v} にする
    Add-AppxPackage.DisableDevelopmentMode | 開発用ではなく、ふつうのアプリとして登録し直す
    Add-AppxPackage.ForceApplicationShutdown | そのアプリや、関係するアプリが動いていたら閉じる
    Add-AppxPackage.ForceTargetApplicationShutdown | そのアプリが動いていたら閉じる
    Add-AppxPackage.ForceUpdateFromAnyVersion | 古い版にも入れ替えられるようにする
    Add-AppxPackage.InstallAllResources | 使わない言語などのファイルも、すべて入れる
    Add-AppxPackage.Update | 入っているアプリに足す形で入れる
    Add-AppxPackage.ExternalPackages | 外部にあるパッケージを {v} にする
    Add-AppxPackage.OptionalPackages | 追加のパッケージの名前を {v} にする
    Add-AppxPackage.RelatedPackages | 関係するパッケージの場所を {v} にする
    Get-AppxPackage,Add-AppxPackage.Volume | アプリを置くドライブを {v} にする
    Get-AppxPackage,Remove-AppxPackage.User | ユーザーを {v} にする
    Get-AppxPackage.PackageTypeFilter | パッケージの種類が {v} のものにする
    Get-AppxPackage.Publisher | 発行元が {v} のものにする
    Remove-AppxPackage.Package | 消すアプリのパッケージの名前を {v} にする
    Remove-AppxPackage.PreserveApplicationData | アプリのデータは残す

    PSProvider | ドライブの種類（プロバイダー）を {v} にする
    LiteralName | 名前を {v} にする（* なども、ただの文字として読む）
    CodeSigningCert | コードに署名できる証明書だけにする（Cert ドライブ）
    DocumentEncryptionCert | 文書を暗号化できる証明書だけにする（Cert ドライブ）
    Eku | 使いみち（EKU）に {v} を含む証明書だけにする（Cert ドライブ）
    ExpiringInDays | {v} 日以内に期限が切れる証明書だけにする（Cert ドライブ）
    SSLServerAuthentication | Web サーバー用の証明書だけにする（Cert ドライブ）
    Remove-Item.DeleteKey | 証明書の秘密鍵も消す（Cert ドライブ）
    Get-Location.PSDrive | ドライブ {v} の中での、今の場所を出す
    Get-Location.Stack | Push-Location で覚えた場所の一覧を出す
    Resolve-Path.RelativeBasePath | 相対パスのもとになる場所を {v} にする
    Get-FileHash.InputStream | 計算するもとを、ストリームの {v} にする
    Get-Clipboard.TextFormatType | 文字の種類を {v} にする
    Set-Clipboard.AsOSC52 | SSH の先から、つなぐ元のパソコンのクリップボードに入れる（OSC52 に対応した端末で使える）
    Set-Clipboard.AsHtml | HTML として入れる
    Switch-Process.WithCommand | 入れ替えて動かすコマンドを {v} にする
    Start-Process.LoadUserProfile | -Credential のユーザーのプロファイルも読み込む
    Start-Process.UseNewEnvironment | 今の PowerShell で変えた環境変数を渡さず、もとの環境変数で動かす
    Wait-Process.Any | どれか 1 つが終わったら、待つのをやめる
    Set-Service,New-Service.SecurityDescriptorSddl | サービスのアクセス権を、SDDL の {v} で決める
    Set-Acl.ClearCentralAccessPolicy | 集約型アクセスポリシーを外す
    Set-Acl.CentralAccessPolicy | 集約型アクセスポリシーを {v} にする
    Get-Acl.AllCentralAccessPolicies | 使える集約型アクセスポリシーの情報も出す
    Add-Computer.Server | つなぐドメインコントローラーを {v} にする
    Add-Computer.UnjoinDomainCredential | 今のドメインから抜けるときのユーザーを {v} にする
    Add-Computer.Unsecure | 安全でない接続でドメインに入れる
    LocalCredential | 相手のパソコンにつなぐユーザーを {v} にする
    Rename-Computer.DomainCredential | ドメインにつなぐユーザーを {v} にする
    Set-LocalUser.UserMayChangePassword | 本人がパスワードを変えられるかを {v} にする
    Get-EventLog.AsBaseObject | もとの形（System.Diagnostics.EventLogEntry）のまま返す
    Get-EventLog.Index | 記録の番号を {v} にする
    Write-EventLog.EventId | イベントの番号を {v} にする
    Write-EventLog.Category | イベントの分類の番号を {v} にする
    Write-EventLog.RawData | 一緒に記録するデータを {v}（バイトの並び）にする
    New-EventLog.CategoryResourceFile | 分類の名前が入ったファイルを {v} にする
    New-EventLog.MessageResourceFile | メッセージの文が入ったファイルを {v} にする
    New-EventLog.ParameterResourceFile | メッセージに入れる文字が入ったファイルを {v} にする

    Add-Printer.ConnectionName | 共有プリンターの場所を {v} にする
    Add-Printer.Comment | コメントを {v} にする
    Add-Printer.Location | 置き場所の説明を {v} にする
    Add-Printer.Datatype | 印刷データの形式を {v} にする
    Add-Printer.DriverName | ドライバーを {v} にする
    Add-Printer.PortName | ポートを {v} にする
    Add-Printer.StartTime | 使える時間の始まりを、0 時からの {v} 分後にする
    Add-Printer.UntilTime | 使える時間の終わりを、0 時からの {v} 分後にする
    Add-Printer.KeepPrintedJobs | 印刷したものを、消さずに残す
    Add-Printer.SeparatorPageFile | 印刷の間にはさむ仕切りのページを {v} にする
    Add-Printer.Shared | ネットワークで共有する
    Add-Printer.ShareName | 共有する名前を {v} にする
    Add-Printer.PermissionSDDL | アクセス権を、SDDL の {v} で決める
    Add-Printer.PrintProcessor | 印刷データの処理のしかた（プリントプロセッサ）を {v} にする
    Add-Printer.Published | Active Directory に載せる
    Add-Printer.RenderingMode | 印刷データを作る側を {v} にする（SSR はサーバー、CSR は印刷する側）
    Add-Printer.DisableBranchOfficeLogging | 支社から直接印刷するときの記録を取らない
    Add-Printer.BranchOfficeOfflineLogSizeMB | 支社から直接印刷するときの記録を {v} MB までにする
    Add-Printer.WorkflowPolicy | 印刷の前後にアプリを動かすかを {v} にする
    Add-Printer.DeviceURL | プリンターの URL を {v} にする
    Add-Printer.DeviceUUID | プリンターの UUID を {v} にする
    PrinterObject | プリンターを {v}（Get-Printer の結果）にする

    Get-AuthenticodeSignature,Set-AuthenticodeSignature.Content | ファイルの代わりに、中身のバイトの並び {v} を使う
    SourcePathOrExtension | 中身の種類を決めるファイル名か拡張子を {v} にする
    Set-AuthenticodeSignature.Certificate | 署名に使う証明書を {v} にする
    Set-AuthenticodeSignature.IncludeChain | 署名に含める証明書の範囲を {v} にする
    Set-AuthenticodeSignature.TimestampServer | 署名した時刻を証明するサーバーを {v} にする
    HashAlgorithm | ハッシュの計算の方法を {v} にする
    Export-PfxCertificate.NoProperties | 表示名などの追加の情報を入れない
    Export-PfxCertificate.CryptoAlgorithmOption | 暗号化の方法を {v} にする
    Export-PfxCertificate.ChainOption | 発行元の証明書も含めるかを {v} にする
    Export-PfxCertificate.ProtectTo | パスワードなしで開けるユーザーやグループを {v} にする
    Export-PfxCertificate.PFXData | 書き出すもとを {v}（Get-PfxData の結果）にする
    Import-PfxCertificate.Exportable | あとで秘密鍵も書き出せるようにする
    Import-PfxCertificate.ProtectPrivateKey | 秘密鍵の守り方を {v} にする
    New-SelfSignedCertificate.NotBefore | 使い始める日時を {v} にする
    New-SelfSignedCertificate.SerialNumber | シリアル番号を {v} にする
    New-SelfSignedCertificate.SecurityDescriptor | 秘密鍵のアクセス権を {v} にする
    New-SelfSignedCertificate.TextExtension | 拡張の項目を、文字列の {v} で足す
    New-SelfSignedCertificate.Extension | 拡張の項目を {v} にする
    New-SelfSignedCertificate.HardwareKeyUsage | ハードウェアでの鍵の使いみちを {v} にする
    New-SelfSignedCertificate.KeyUsageProperty | 秘密鍵でできることを {v} にする
    New-SelfSignedCertificate.KeyUsage | 証明書の使いみちを {v} にする
    New-SelfSignedCertificate.KeyProtection | 秘密鍵を使うときの確認の強さを {v} にする
    New-SelfSignedCertificate.KeyExportPolicy | 秘密鍵を書き出せるかを {v} にする
    New-SelfSignedCertificate.KeyLength | 鍵の長さを {v} ビットにする
    New-SelfSignedCertificate.KeyAlgorithm | 鍵の方式を {v} にする
    New-SelfSignedCertificate.SmimeCapabilities | メールの暗号化（S/MIME）で使える方式の情報を入れる
    New-SelfSignedCertificate.ExistingKey | 新しく作らず、もうある鍵を使う
    New-SelfSignedCertificate.KeyLocation | 鍵を置く場所を {v} にする
    New-SelfSignedCertificate.SignerReader | 署名する証明書の入った、スマートカードの読み取り機を {v} にする
    New-SelfSignedCertificate.Reader | 鍵を置く、スマートカードの読み取り機を {v} にする
    New-SelfSignedCertificate.SignerPin | 署名する証明書の PIN を {v} にする
    New-SelfSignedCertificate.Pin | 鍵の PIN を {v} にする
    New-SelfSignedCertificate.KeyDescription | 鍵の説明を {v} にする
    New-SelfSignedCertificate.KeyFriendlyName | 鍵の表示名を {v} にする
    New-SelfSignedCertificate.Container | 鍵の入れ物の名前を {v} にする
    New-SelfSignedCertificate.Provider | 鍵を作るしくみ（プロバイダー）を {v} にする
    New-SelfSignedCertificate.CurveExport | 楕円曲線の情報の書き方を {v} にする
    New-SelfSignedCertificate.KeySpec | 古い方式での鍵の種類を {v} にする
    New-SelfSignedCertificate.SuppressOid | 入れない拡張の項目を {v} にする
    New-SelfSignedCertificate.AlternateSignatureAlgorithm | 署名を、PKCS#1 v2.1 の方式（RSASSA-PSS）にする
    New-SelfSignedCertificate.TestRoot | テスト用のルート証明書で署名する
    New-SelfSignedCertificate.Signer | 署名する証明書を {v} にする
    New-SelfSignedCertificate.CloneCert | もとにする証明書を {v} にする

    Get-Member.View | 出す範囲を {v} にする（Extended は後から足されたもの、Adapted は .NET のもの、Base はもとの型のもの）
    Format-Table,Format-List,Format-Wide,Format-Custom.View | 出し方の決まり（ビュー）を {v} にする
    ShowError | 表示の途中で起きたエラーを、エラーとして出す
    DisplayError | 表示の途中でエラーになった項目に、#ERR と出す
    Expand | 一覧を持つものの出し方を {v} にする（EnumOnly は中身だけ、CoreOnly は全体だけ、Both は両方）
    Format-Custom.Depth | 中の項目を {v} 段まで出す
    ConvertTo-Xml,Export-Clixml.Depth | 入れ子を {v} 段まで書く
    Format-Hex.Offset | はじめの {v} バイトを飛ばす
    Write-Information.Tags | 文に付けるタグを {v} にする
    CaseInsensitive | 大文字と小文字を区別せずに、同じものを 1 つにする
    Get-Unique.OnType | 種類ごとに 1 つだけ出す
    SecondValue | 2 つ目の値を {v} にする（ScriptProperty では、値を入れるときの処理）
    Add-Member.NotePropertyMembers | 足す項目を {v}（ハッシュテーブル）にする
    Get-Date,Set-Date.DisplayHint | 画面に出す部分を {v} にする（Date は日付、Time は時刻、DateTime は両方）
    Get-Date.Millisecond | ミリ秒を {v} にする
    Set-Date.Date | 日時を {v} にする
    Set-Date.Adjust | 今の日時から {v} ずらす
    Measure-Command.Expression | {v} にかかる時間を計る
    Trace-Command.Expression | {v} を動かして、記録を取る
    Trace-Command.Command | コマンド {v} を動かして、記録を取る
    Trace-Command.ListenerOption | 記録の 1 行ごとに、{v} の情報も付ける
    Trace-Command.Debugger | 記録をデバッガーに送る
    Trace-Command.PSHost | 記録を画面に出す
    New-Guid.Empty | すべて 0 の GUID を作る
    Join-String.FormatString | 1 つずつ {v} の形にしてからつなぐ（{0} に値が入る）
    Get-Culture.NoUserOverrides | ユーザーが変えた書き方を使わず、もとの地域の設定を出す
    Import-PowerShellDataFile.SkipLimitCheck | 大きさの制限を外す（中身を信頼できるファイルだけに使う）
    Import-Clixml.IncludeTotalCount | はじめに、全部の個数も出す
    Import-Clixml.Skip | はじめの {v} 個を飛ばす
    Import-Clixml.First | はじめの {v} 個だけにする
    ConvertFrom-Json.DateKind | 日時の読み方を {v} にする
    ConvertTo-Json.EscapeHandling | 特別な文字の書き方を {v} にする（EscapeNonAscii は、日本語などを \\u の形にする）
    ConvertFrom-Markdown.AsVT100EncodedString | 端末で色や太字が付く文字列にする
    ConvertFrom-StringData.StringData | もとの文字列を {v} にする
    ConvertFrom-SecureString.SecureString | もとの暗号化した文字列を {v} にする
    ConvertTo-SecureString.String | もとの文字列を {v} にする
    ConvertTo-Html.PreContent | 表の前に {v} を入れる
    ConvertTo-Html.PostContent | 表の後ろに {v} を入れる
    ConvertTo-Html.Meta | meta タグを {v} にする
    ConvertTo-Html.Charset | ページの文字コードを {v} にする
    ConvertTo-Html.Transitional | 文書の種類を XHTML Transitional にする
    ConvertTo-Xml.As | 結果の形を {v} にする（String は文字列、Stream は文字列の配列、Document は XML）
    Select-Xml.Content | 探すもとの XML の文字列を {v} にする
    Select-Xml.Xml | 探すもとの XML を {v} にする
    Test-Json.Json | 確かめる JSON の文字列を {v} にする
    Test-Json.Schema | 形の決まり（JSON スキーマ）を {v} にする
    Test-Json.SchemaFile | 形の決まり（JSON スキーマ）のファイルを {v} にする
    Test-Json.FetchExternalReference | スキーマの中に書いた外部の URL も読みに行く
    Compare-Object.SyncWindow | 前後 {v} 個までの範囲で、同じものを探す
    ForEach-Object.UseNewRunspace | 1 つごとに、新しい実行環境を作る（-Parallel のとき）
    Write-Error.Exception | もとになる例外を {v} にする
    Write-Error.ErrorRecord | エラーの情報を {v} にする
    Write-Error.TargetObject | エラーの起きた相手を {v} にする
    Write-Error.RecommendedAction | すすめる直し方を {v} にする
    Write-Error.CategoryActivity | エラーの起きた作業を {v} にする
    Write-Error.CategoryReason | エラーの理由を {v} にする
    Write-Error.CategoryTargetName | エラーの起きた相手の名前を {v} にする
    Write-Error.CategoryTargetType | エラーの起きた相手の種類を {v} にする
    Write-Progress.SourceId | 進み具合の出どころの番号を {v} にする
    Out-Default.Transcript | 記録（トランスクリプト）だけに出す
    Start-Transcript.IncludeInvocationHeader | コマンドを動かした時刻も記録する
    Start-Transcript.UseMinimalHeader | はじめに書く情報を短くする
    Where-Object.CEQ | 同じもの（大文字と小文字を区別する）
    Where-Object.CNE | 違うもの（大文字と小文字を区別する）
    Where-Object.CGT | より大きいもの（大文字と小文字を区別する）
    Where-Object.CGE | 以上のもの（大文字と小文字を区別する）
    Where-Object.CLT | より小さいもの（大文字と小文字を区別する）
    Where-Object.CLE | 以下のもの（大文字と小文字を区別する）
    Where-Object.CLike | * などを使った形に合うもの（大文字と小文字を区別する）
    Where-Object.CNotLike | * などを使った形に合わないもの（大文字と小文字を区別する）
    Where-Object.CMatch | 正規表現に合うもの（大文字と小文字を区別する）
    Where-Object.CNotMatch | 正規表現に合わないもの（大文字と小文字を区別する）
    Where-Object.CContains | その値を含むもの（大文字と小文字を区別する）
    Where-Object.CNotContains | その値を含まないもの（大文字と小文字を区別する）
    Where-Object.CIn | 一覧のどれかと同じもの（大文字と小文字を区別する）
    Where-Object.CNotIn | 一覧のどれとも違うもの（大文字と小文字を区別する）

    Get-Help.Category | 種類を {v} に絞る
    Get-Help.Component | 関係する製品などを {v} に絞る
    Get-Help.Functionality | できることを {v} に絞る
    Get-Help.Role | 使う人の役割を {v} に絞る
    Update-Help.SourcePath | ヘルプのファイルを取ってくる場所を {v} にする
    Update-Help.UseDefaultCredentials | 今のユーザーとして認証する
    FullyQualifiedModule | モジュールを、名前と版の組の {v} で決める
    Get-Command.ExcludeModule | モジュール {v} のコマンドを除く
    Get-Command.ShowCommandInfo | コマンドの情報を、ほかのプログラムで使いやすい形で出す
    Get-Command.ListImported | 今読み込んであるコマンドだけを出す
    Get-Command.ParameterType | {v} の型の引数を持つものにする
    Get-Command.UseFuzzyMatching | 打ち間違いがあっても、似た名前を探す
    Get-Command.FuzzyMinimumDistance | 似た名前を探すときに、違ってよい文字の数を {v} にする
    Get-Command.UseAbbreviationExpansion | 大文字の部分をつないだ省略形（i-psdf など）で探す
    Get-Module.PSEdition | {v} 版の PowerShell で使えるものにする（Desktop は 5.1、Core は 7）
    Get-Module.Refresh | 覚えてある一覧を使わず、調べ直す
    Import-Module.Assembly | 読み込むアセンブリを {v} にする
    AsCustomObject | モジュールの代わりに、中の関数をメソッドに持つオブジェクトを返す
    New-Module.ReturnResult | モジュールではなく、中を動かした結果を返す
    Get-PSSnapin.Registered | 登録してあるが、読み込んでいないものを出す
    Show-Command.ErrorPopup | エラーを、別の小さな画面に出す
    Show-Command.Height | 画面の高さを {v} にする
    Show-Command.NoCommonParameter | どのコマンドでも使える引数の欄を出さない
    Clear-History.CommandLine | 履歴から {v} に合うものを消す
    Visibility | モジュールの外から見えるかを {v} にする
    Get-PSBreakpoint.Command | コマンド {v} に付けたものにする
    Set-PSBreakpoint.Column | {v} 文字目で止める
    Remove-PSBreakpoint.Breakpoint | 消すブレークポイントを {v} にする
    Register-ObjectEvent.SupportEvent | この登録を、一覧に出さない
    Register-ObjectEvent.Forward | 起きた出来事を、つないでいるもとのパソコンに送る
    Register-ObjectEvent.MaxTriggerCount | {v} 回起きたら、待つのをやめる
    Get-Event.EventIdentifier | 出来事の番号を {v} にする
    Unregister-Event.SubscriptionId | 登録の番号を {v} にする
    Get-PSReadLineKeyHandler.Bound | 割り当ててあるキーを出す
    Get-PSReadLineKeyHandler.Unbound | 割り当てていない動きを出す
    Set-PSReadLineKeyHandler.BriefDescription | 短い説明を {v} にする
    Set-PSReadLineKeyHandler.ViMode | vi 風の操作の、{v} のモードで使う割り当てにする
    Set-PSReadLineOption.ContinuationPrompt | 2 行目からの行の先頭に {v} を出す
    Set-PSReadLineOption.HistoryNoDuplicates | 履歴をさかのぼるときに、同じものを 1 回だけ出す
    Set-PSReadLineOption.AddToHistoryHandler | 履歴に残すかを {v} で決める
    Set-PSReadLineOption.CommandValidationHandler | 動かす前に、入力を {v} で確かめる
    Set-PSReadLineOption.HistorySearchCursorMovesToEnd | 履歴を探したあと、カーソルを行の終わりに置く
    Set-PSReadLineOption.MaximumHistoryCount | 履歴を {v} 個まで残す
    Set-PSReadLineOption.MaximumKillRingCount | 切り取った文字を {v} 個まで覚えておく
    Set-PSReadLineOption.ShowToolTips | 補完の候補の説明も出す
    Set-PSReadLineOption.ExtraPromptLineCount | プロンプトに使う行を {v} 行増やす
    Set-PSReadLineOption.DingTone | 知らせる音の高さを {v} ヘルツにする
    Set-PSReadLineOption.DingDuration | 知らせる音の長さを {v} ミリ秒にする
    Set-PSReadLineOption.BellStyle | 間違いの知らせ方を {v} にする（None は何もしない、Audible は音、Visual は画面）
    Set-PSReadLineOption.CompletionQueryItems | 補完の候補が {v} 個を超えたら、全部出すかを聞く
    Set-PSReadLineOption.WordDelimiters | 単語の区切りにする文字を {v} にする
    Set-PSReadLineOption.HistorySearchCaseSensitive | 履歴を探すときに、大文字と小文字を区別する
    Set-PSReadLineOption.HistorySaveStyle | 履歴をファイルに書くときを {v} にする
    Set-PSReadLineOption.HistorySavePath | 履歴のファイルを {v} にする
    Set-PSReadLineOption.AnsiEscapeTimeout | 貼り付けなどの続きの文字を {v} ミリ秒待つ
    Set-PSReadLineOption.PromptText | 書き方に誤りがあるときに色を変える、プロンプトの部分を {v} にする
    Set-PSReadLineOption.ViModeIndicator | vi 風の操作で、今のモードの見せ方を {v} にする
    Set-PSReadLineOption.ViModeChangeHandler | vi 風の操作でモードが変わったときに {v} を動かす
    Set-PSReadLineOption.Colors | 入力の色を {v}（ハッシュテーブル）にする
    Set-PSReadLineOption.TerminateOrphanedConsoleApps | 親のプロセスが終わって残ったコンソールのアプリを止める
    Set-PSReadLineOption.EnableScreenReaderMode | 画面を読み上げるソフトに合わせた動きにする
    Update-MpSignature.UpdateSource | 定義ファイルを取ってくる場所を {v} にする
    Get-MpThreatDetection.ThreatID | 見つかったウイルスなどの番号を {v} にする

    Add-Type.UsingNamespace | はじめに読み込む名前空間を {v} にする
    Add-Type.Language | 書いた言語を {v} にする
    Add-Type.ReferencedAssemblies | 使うほかのアセンブリを {v} にする
    Add-Type.OutputAssembly | 作った型を、ファイル {v} に保存する
    Add-Type.OutputType | 保存する形を {v} にする（Library は DLL、ConsoleApplication は画面で動くプログラム）
    Add-Type.IgnoreWarnings | コンパイラーの警告を無視する
    Add-Type.CompilerOptions | コンパイラーに渡す引数を {v} にする
    Add-Type.CodeDomProvider | コンパイルするしくみを {v} にする
    Add-Type.CompilerParameters | コンパイラーの設定を {v} にする
    Update-TypeData.TypeConverter | 型の変換に使う型を {v} にする
    Update-TypeData.TypeAdapter | 項目を読み替える型を {v} にする
    Update-TypeData.SerializationMethod | 別の PowerShell に渡すときの変換の方法を {v} にする
    Update-TypeData.TargetTypeForDeserialization | 受け取った側で戻す型を {v} にする
    Update-TypeData.SerializationDepth | 別の PowerShell に渡すときに、中の項目を {v} 段まで変換する
    Update-TypeData.DefaultDisplayProperty | Format-Wide で出す項目を {v} にする
    Update-TypeData.InheritPropertySerializationSet | 渡す項目の一覧を、親の型から引き継ぐかを {v} にする
    Update-TypeData.StringSerializationSource | 文字列にするときに使う項目を {v} にする
    Update-TypeData.DefaultDisplayPropertySet | ふつうに画面に出す項目を {v} にする
    Update-TypeData.DefaultKeyPropertySet | まとめるときや並べるときに使う項目を {v} にする
    Update-TypeData.PropertySerializationSet | 別の PowerShell に渡す項目を {v} にする
    Update-TypeData.TypeData | 足す型の情報を {v} にする
    Update-TypeData.AppendPath | 型の情報のファイル {v} を、もとからあるものの後に読む
    Update-TypeData.PrependPath | 型の情報のファイル {v} を、もとからあるものより先に読む

    New-ModuleManifest.NestedModules | 一緒に読み込むモジュールを {v} にする
    New-ModuleManifest.Guid | モジュールを見分ける GUID を {v} にする
    New-ModuleManifest.Author | 作者を {v} にする
    New-ModuleManifest.CompanyName | 会社の名前を {v} にする
    New-ModuleManifest.Copyright | 著作権の表示を {v} にする
    New-ModuleManifest.RootModule | 中心になるファイルを {v} にする
    New-ModuleManifest.ModuleVersion | モジュールの版を {v} にする
    New-ModuleManifest.ProcessorArchitecture | 使える CPU の種類を {v} にする
    New-ModuleManifest.PowerShellVersion | 必要な PowerShell の版を {v} 以上にする
    New-ModuleManifest.ClrVersion | 必要な CLR（.NET の実行環境）の版を {v} 以上にする
    New-ModuleManifest.DotNetFrameworkVersion | 必要な .NET Framework の版を {v} 以上にする
    New-ModuleManifest.PowerShellHostName | 使える PowerShell の画面のプログラムを {v} にする
    New-ModuleManifest.PowerShellHostVersion | 使える PowerShell の画面のプログラムの版を {v} 以上にする
    New-ModuleManifest.RequiredModules | 先に読み込んでおく必要のあるモジュールを {v} にする
    New-ModuleManifest.TypesToProcess | 一緒に読み込む型の情報のファイルを {v} にする
    New-ModuleManifest.FormatsToProcess | 一緒に読み込む表示の形のファイルを {v} にする
    New-ModuleManifest.ScriptsToProcess | 読み込むときに動かすスクリプトを {v} にする
    New-ModuleManifest.RequiredAssemblies | 必要なアセンブリを {v} にする
    New-ModuleManifest.FileList | 含まれるファイルの一覧を {v} にする
    New-ModuleManifest.ModuleList | 含まれるモジュールの一覧を {v} にする
    New-ModuleManifest.FunctionsToExport | 外から使える関数を {v} にする
    New-ModuleManifest.AliasesToExport | 外から使える別名を {v} にする
    New-ModuleManifest.VariablesToExport | 外から使える変数を {v} にする
    New-ModuleManifest.CmdletsToExport | 外から使えるコマンドレットを {v} にする
    New-ModuleManifest.DscResourcesToExport | 外から使える DSC のリソースを {v} にする
    New-ModuleManifest.CompatiblePSEditions | 使える PowerShell の種類を {v} にする（Desktop は 5.1、Core は 7）
    New-ModuleManifest.PrivateData | モジュールに渡すデータを {v} にする
    New-ModuleManifest.RequireLicenseAcceptance | 入れるときに、使用許諾への同意を求める
    New-ModuleManifest.ExternalModuleDependencies | 自動では入らない、必要なモジュールを {v} にする
    New-ModuleManifest.HelpInfoUri | ヘルプの更新元を {v} にする
    New-ModuleManifest.DefaultCommandPrefix | コマンドの名詞の前に付ける文字を {v} にする

    Set-MpPreference.ExclusionExtension | ウイルスを調べない拡張子を {v} にする
    Set-MpPreference.ExclusionProcess | {v} のプロセスが開いたファイルを、調べないようにする
    Set-MpPreference.RealTimeScanDirection | リアルタイム保護で調べる向きを {v} にする
    Set-MpPreference.QuarantinePurgeItemsAfterDelay | 隔離したものを {v} 日で消す（0 なら消さない）
    Set-MpPreference.RemediationScheduleDay | 駆除を終わらせるためのスキャンの曜日を {v} にする
    Set-MpPreference.RemediationScheduleTime | 駆除を終わらせるためのスキャンの時刻を {v} にする
    Set-MpPreference.ReportingAdditionalActionTimeOut | 追加の操作が必要な検出を、{v} 分で解決済みにする
    Set-MpPreference.ReportingCriticalFailureTimeOut | 重大な失敗になった検出の状態を、{v} 分で変える
    Set-MpPreference.ReportingNonCriticalTimeOut | 重大ではない失敗になった検出を、{v} 分で解決済みにする
    Set-MpPreference.ScanAvgCPULoadFactor | スキャンで使う CPU を {v}% くらいまでにする
    Set-MpPreference.CheckForSignaturesBeforeRunningScan | スキャンの前に、新しい定義ファイルがあるかを確かめるかを {v} にする
    Set-MpPreference.ScanPurgeItemsAfterDelay | スキャンの履歴を {v} 日で消す（0 なら消さない）
    Set-MpPreference.ScanOnlyIfIdleEnabled | 定期スキャンを、パソコンを使っていないときだけ行うかを {v} にする
    Set-MpPreference.ScanParameters | 定期スキャンの種類を {v} にする
    Set-MpPreference.ScanScheduleDay | 定期スキャンの曜日を {v} にする
    Set-MpPreference.ScanScheduleQuickScanTime | 毎日のクイックスキャンの時刻を {v} にする
    Set-MpPreference.ScanScheduleTime | 定期スキャンの時刻を {v} にする
    Set-MpPreference.SignatureFirstAuGracePeriod | 入れた直後の {v} 分は、定義ファイルが更新できていれば、自動の更新をやめる
    Set-MpPreference.SignatureAuGracePeriod | {v} 分以内に定義ファイルが更新できていれば、自動の更新をやめる
    Set-MpPreference.SignatureDefinitionUpdateFileSharesSources | 定義ファイルを取ってくる共有フォルダーを {v} にする
    Set-MpPreference.SignatureDisableUpdateOnStartupWithoutEngine | 検出エンジンがないとき、起動時の定義ファイルの更新をしないかを {v} にする
    Set-MpPreference.SignatureFallbackOrder | 定義ファイルを取ってくる場所の順番を {v} にする
    Set-MpPreference.SignatureScheduleDay | 定義ファイルの更新を確かめる曜日を {v} にする
    Set-MpPreference.SignatureScheduleTime | 定義ファイルの更新を確かめる時刻を {v} にする
    Set-MpPreference.SignatureUpdateCatchupInterval | 定義ファイルの更新を逃したら、{v} 日後にやり直す
    Set-MpPreference.SignatureUpdateInterval | {v} 時間ごとに、定義ファイルの更新を確かめる
    Set-MpPreference.MAPSReporting | Microsoft のクラウド保護に参加するかを {v} にする
    Set-MpPreference.SubmitSamplesConsent | 疑わしいファイルを Microsoft に送る決まりを {v} にする
    Set-MpPreference.DisableAutoExclusions | サーバーの役割に合わせた自動の除外をやめるかを {v} にする
    Set-MpPreference.DisablePrivacyMode | 今の Windows では働かない、古い設定（履歴を管理者のほかにも見せるか）を {v} にする
    Set-MpPreference.RandomizeScheduleTaskTimes | 定期スキャンなどの時刻を、少しランダムにずらすかを {v} にする
    Set-MpPreference.DisableBehaviorMonitoring | プログラムの動きの監視を止めるかを {v} にする
    Set-MpPreference.DisableIntrusionPreventionSystem | ネットワークからの攻撃を防ぐしくみを止めるかを {v} にする
    Set-MpPreference.DisableIOAVProtection | ダウンロードしたファイルと添付ファイルを調べるのをやめるかを {v} にする
    Set-MpPreference.DisableScriptScanning | スクリプトを調べるのをやめるかを {v} にする
    Set-MpPreference.DisableArchiveScanning | zip などの中を調べるのをやめるかを {v} にする
    Set-MpPreference.DisableCatchupFullScan | 逃したフルスキャンをあとで行うのをやめるかを {v} にする
    Set-MpPreference.DisableCatchupQuickScan | 逃したクイックスキャンをあとで行うのをやめるかを {v} にする
    Set-MpPreference.DisableEmailScanning | メールのファイルの中を調べるのをやめるかを {v} にする
    Set-MpPreference.DisableRemovableDriveScanning | フルスキャンで、USB メモリなどを調べるのをやめるかを {v} にする
    Set-MpPreference.DisableRestorePoint | 復元ポイントを調べるのをやめるかを {v} にする
    Set-MpPreference.DisableScanningMappedNetworkDrivesForFullScan | フルスキャンで、ネットワークドライブを調べるのをやめるかを {v} にする
    Set-MpPreference.DisableScanningNetworkFiles | ネットワーク上のファイルを調べるのをやめるかを {v} にする
    Set-MpPreference.UILockdown | ウイルス対策の画面を、使えなくするかを {v} にする
    Set-MpPreference.ThreatIDDefaultAction_Ids | 動きを決めておくウイルスなどの番号を {v} にする
    Set-MpPreference.ThreatIDDefaultAction_Actions | 番号で選んだウイルスなどを見つけたときの動きを {v} にする
    Set-MpPreference.UnknownThreatDefaultAction | 危険度の分からないものを見つけたときの動きを {v} にする
    Set-MpPreference.LowThreatDefaultAction | 危険度が低いものを見つけたときの動きを {v} にする
    Set-MpPreference.ModerateThreatDefaultAction | 危険度が中くらいのものを見つけたときの動きを {v} にする
    Set-MpPreference.HighThreatDefaultAction | 危険度が高いものを見つけたときの動きを {v} にする
    Set-MpPreference.SevereThreatDefaultAction | 危険度がとても高いものを見つけたときの動きを {v} にする
    Set-MpPreference.DisableBlockAtFirstSeen | はじめて見つかった怪しいファイルを、すぐにブロックするしくみを止めるかを {v} にする
    Set-MpPreference.PUAProtection | 望ましくない可能性のあるアプリ（PUA）への動きを {v} にする
    Set-MpPreference.CloudBlockLevel | クラウドの判定でブロックする強さを {v} にする
    Set-MpPreference.CloudExtendedTimeout | 怪しいファイルを止めて、クラウドの判定を待つ時間を {v} 秒延ばす
    Set-MpPreference.EnableNetworkProtection | 危険なサイトへの接続を防ぐしくみを {v} にする
    Set-MpPreference.EnableControlledFolderAccess | 大事なフォルダーの書き換えを防ぐしくみを {v} にする
    Set-MpPreference.AttackSurfaceReductionOnlyExclusions | 攻撃を防ぐ規則（ASR）を当てはめないファイルやフォルダーを {v} にする
    Set-MpPreference.ControlledFolderAccessAllowedApplications | 守っているフォルダーを書き換えてよいアプリを {v} にする
    Set-MpPreference.ControlledFolderAccessProtectedFolders | もとから守っているフォルダーのほかに、守るフォルダーを {v} にする
    Set-MpPreference.AttackSurfaceReductionRules_Ids | 攻撃を防ぐ規則（ASR）を、ID の {v} で選ぶ
    Set-MpPreference.AttackSurfaceReductionRules_Actions | 選んだ規則（ASR）の動きを {v} にする
    Set-MpPreference.EnableLowCpuPriority | 定期スキャンの CPU の優先度を下げるかを {v} にする

    // 接続の設定、ジョブ、証明書などの、使う人の少ないコマンドの引数
    ApplicationName | つなぎ先の口の名前を {v} にする（ふつうは変えない）
    OptionSet | 操作に渡す細かい指定を {v} にする
    NoServiceRestart | リモート操作のサービス（WinRM）を、自動では再起動しない
    SelectorSet | 選ぶ条件を {v} にする
    ModulesToImport | はじめに読み込むモジュールを {v} にする
    AppDomainName | アプリケーションドメインを {v} にする
    Forward | 起きた出来事を、このパソコンに送る
    MaxTriggerCount | {v} 回起きたら、動かすのをやめる
    SupportEvent | 一覧に出さない登録にする
    Content | 対象の文を {v} にする
    CommandName | 対象のコマンドを {v} にする
    SecurityDescriptorSddl | 使える人の決まり（SDDL の形）を {v} にする
    ValueSet | 入れる値を {v} にする
    RunspaceName RunspaceId | 実行の場を {v} にする
    RunspaceInstanceId | 実行の場の ID を {v} にする
    ProcessName | 対象のプロセスを {v} にする
    PowerShellVersion | PowerShell {v} 向けのものにする
    CanonicalName | 項目の正式な名前を {v} にする
    Server | 相手のドメインコントローラーを {v} にする
    Drive | 対象のドライブを {v} にする
    NoEncryption | 暗号化しない
    ProxyAuthentication | プロキシでの確認のしかたを {v} にする
    SkipCACheck | 証明書の発行元を確かめない
    SkipCNCheck | 証明書の名前が、相手の名前と同じかを確かめない
    SkipRevocationCheck | 証明書が取り消されていないかを確かめない
    Authority | 確認のしかたと、確認する所を {v} にする
    EnableAllPrivileges | 使える権限をすべて使う
    Locale | 言語を {v} にする
    AccountName | ユーザーやグループを {v} にする
    AllUserConnection | すべてのユーザーの接続を対象にする
    Protect-CmsMessage.To | {v} の証明書で暗号化する（この証明書を持つ人だけが読める）
    Unprotect-CmsMessage.To | 元に戻すのに使う証明書を {v} にする
    CatalogFilePath | 記録のファイルを {v} にする
    Add-MpPreference.ExclusionPath | {v} を、調べない場所に足す
    Remove-MpPreference.ExclusionPath | {v} を、調べない場所から外す
    Add-MpPreference.ExclusionExtension | 拡張子 {v} を、調べないものに足す
    Remove-MpPreference.ExclusionExtension | 拡張子 {v} を、調べないものから外す
    Add-MpPreference.ExclusionProcess | {v} が開くファイルを、調べないものに足す
    Remove-MpPreference.ExclusionProcess | {v} が開くファイルを、調べないものから外す
    ThreatIDDefaultAction_Ids | 扱いを決めておくウイルスなどの番号を {v} にする
    ThreatIDDefaultAction_Actions | 見つけたときの動きを {v} にする
    AttackSurfaceReductionOnlyExclusions | 攻撃を受けにくくする規則から外すものを {v} にする
    AttackSurfaceReductionRules_Ids | 攻撃を受けにくくする規則の番号を {v} にする
    AttackSurfaceReductionRules_Actions | 規則に合ったときの動きを {v} にする
    ControlledFolderAccessAllowedApplications | 守っているフォルダーを変えてよいアプリを {v} にする
    ControlledFolderAccessProtectedFolders | 守るフォルダーを {v} にする
    UnknownThreatDefaultAction LowThreatDefaultAction ModerateThreatDefaultAction HighThreatDefaultAction SevereThreatDefaultAction | この危険の段階で見つけたときの動きを、初めの設定に戻す
    HealthStatus | 状態が {v} のものにする
    Disk | 対象のディスクを {v} にする
    MaskingSet | 使える相手の設定が {v} のものにする
    InitiatorId | つなぐ側の ID が {v} のものにする
    TargetPort | つながれる側の口が {v} のものにする
    TargetPortal | つながれる側の入口が {v} のものにする
    InitiatorPort | つなぐ側の口が {v} のものにする
    MountPoint | 対象のドライブを {v} にする
    ContinueIfGoingOnBattery | 途中でバッテリーに切り替わっても続ける
    DoNotAllowDemandStart | 手で動かせないようにする
    HideInTaskScheduler | タスクスケジューラの一覧に出さない
    IdleDuration | パソコンを使っていない時間が {v} 続いたら動かす
    IdleTimeout | 使っていない状態になるのを待つのは {v} までにする
    Set-ScheduledJobOption,New-ScheduledJobOption.MultipleInstancePolicy | 前の分がまだ動いているときの動きを {v} にする
    RequireNetwork | ネットワークにつながっているときだけ動かす
    RestartOnIdleResume | また使っていない状態になったら、動かし直す
    RunElevated | 管理者として動かす
    StartIfIdle | パソコンを使っていないときだけ動かす
    StartIfOnBattery | バッテリーのときも動かす
    StopIfGoingOffIdle | パソコンを使い始めたら止める
    WakeToRun | 時刻になったら、スリープを解いて動かす
    At | 日時を {v} にする
    AtLogOn | サインインしたときに動かす
    AtStartup | 起動したときに動かす
    Daily | 毎日動かす
    DaysInterval | {v} 日ごとに動かす
    DaysOfWeek | 曜日を {v} にする
    Once | 1 回だけ動かす
    RandomDelay | {v} までの間で、ばらばらに遅らせる
    RepeatIndefinitely | いつまでも繰り返す
    RepetitionDuration | 繰り返す期間を {v} にする
    RepetitionInterval | 繰り返す間隔を {v} にする
    User | {v} がサインインしたときに動かす
    Weekly | 毎週動かす
    WeeksInterval | {v} 週ごとに動かす
    TriggerId | タイミングの番号を {v} にする
    BreakAll | すぐに止めて調べ始める
    Export-PSSession,Import-PSSession.CommandType | 種類が {v} のコマンドだけにする
    FormatTypeName | 表示の形も使う型を {v} にする
    Certificate | 署名に使う証明書を {v} にする
    AccessMode | 使える人の範囲を {v} にする
    ApplicationBase | 部品（.dll）を置いてある場所を {v} にする
    Register-PSSessionConfiguration,Set-PSSessionConfiguration.AssemblyName | 部品（.dll）の名前を {v} にする
    ConfigurationTypeName | 設定に使う型を {v} にする
    MaximumReceivedDataSizePerCommandMB | 1 つのコマンドで受け取る量は {v} MB までにする
    MaximumReceivedObjectSizeMB | 1 つのデータの大きさは {v} MB までにする
    PSVersion | つないだ先で使う PowerShell を {v} にする
    RunAsCredential | つないだ先で動かすユーザーを {v} にする
    SessionTypeOption | 種類ごとの細かい設定を {v} にする
    ShowSecurityDescriptorUI | 使える人を決める画面を出す
    StartupScript | つながったときに動かすスクリプトを {v} にする
    ThreadApartmentState | スレッドの種類を {v} にする
    ThreadOptions | スレッドの使い方を {v} にする
    TransportOption | 時間や数の上限の設定を {v} にする
    UseSharedProcess | 同じユーザーのつなぎ先を、1 つのプロセスにまとめる
    SessionType | はじめから使えるコマンドの範囲を {v} にする
    SkipNetworkProfileCheck | 公共のネットワークにつながっていても行う
    Guid | 見分けるための ID を {v} にする
    Author | 作った人を {v} にする
    CompanyName | 会社名を {v} にする
    Copyright | 著作権の表記を {v} にする
    ScriptsToProcess | はじめに動かすスクリプトを {v} にする
    VisibleAliases | 使える別名を {v} にする
    VisibleCmdlets | 使えるコマンドを {v} にする
    VisibleFunctions | 使える関数を {v} にする
    VisibleExternalCommands | 使える外部のコマンドを {v} にする
    VisibleProviders | 使えるドライブの種類を {v} にする
    AliasDefinitions | 用意しておく別名を {v} にする
    FunctionDefinitions | 用意しておく関数を {v} にする
    VariableDefinitions | 用意しておく変数を {v} にする
    EnvironmentVariables | 用意しておく環境変数を {v} にする
    TypesToProcess | 読み込む型の設定ファイル（.ps1xml）を {v} にする
    FormatsToProcess | 読み込む表示の形の設定ファイル（.ps1xml）を {v} にする
    AssembliesToLoad | 読み込む部品（.dll）を {v} にする
    Role | {v} の側にする（Client はつなぐ側、Server はつながれる側）
    Dialect | 条件の書き方の種類を {v} にする
    Fragment | 一部だけなら、その場所を {v} にする
    Find-Script,Save-Package.Command | コマンド {v} が入っているものにする
    Register-PSResourceRepository.Uri | 取得先の場所を {v} にする
    New-WebServiceProxy.Uri | Web サービスの場所を {v} にする
    Trusted | 信用する取得先にする（入れるときに確かめられない）
    Location | 取得先の場所を {v} にする
    Breakpoint | 対象のブレークポイントを {v} にする
    Process | 対象のプロセスを {v} にする
    AppendPath | {v} を、もとの設定の後に読む
    PrependPath | {v} を、もとの設定より先に読む
    IncludeScriptBlock | 設定の中のスクリプトも保存する
    Export-Alias.As | 保存する形を {v} にする
    UseBrowser | ブラウザーで開く
    Header1Color Header2Color Header3Color Header4Color Header5Color Header6Color | この段の見出しの色を {v} にする
    Code | コードの色を {v} にする
    ImageAltTextForegroundColor | 画像の代わりの文の色を {v} にする
    LinkForegroundColor | リンクの色を {v} にする
    ItalicsForegroundColor | 斜体の色を {v} にする
    BoldForegroundColor | 太字の色を {v} にする
    Theme | 色の組を {v} にする
    ConvertTo-CliXml.Depth | 入れ子は {v} 段までにする
    Add | {v} を足す
    Remove | {v} を取り除く
    Replace | 中身を {v} に置き換える
    IncludeExtent | もとの文字の位置の情報も付ける
    PropertyNames | 区切ったものに付ける項目の名前を {v} にする
    TemplateContent | 区切り方の見本を {v} にする
    TemplateFile | 区切り方の見本を書いたファイルを {v} にする
    UpdateTemplate | 学んだことを、見本のファイルに書き足す
    Example | 見本を {v} にする（「変える前=変えた後」の形）
    Sddl | 調べる文字を {v} にする
    BindingVariable | 読んだものを変数 {v} に入れる
    BaseDirectory | 言語ごとのフォルダーがある場所を {v} にする
    FileName | ファイルの名前を {v} にする
    SupportedCommand | 中で使ってよいコマンドを {v} にする
    Since | 起動してからの時間ではなく、起動した日時を出す
    MaximumSize | 大きさの上限を {v} にする
    OverflowAction | 上限になったときの動きを {v} にする
    RetentionDays | 残す日数を、少なくとも {v} 日にする
    Payload | 記録に入れる値を {v} にする
    Import-Counter.Counter | {v} だけを読む
    Import-Counter.ListSet | {v} の種類だけを調べる
    EndTime | {v} までのものにする
    StartTime | {v} からのものにする
    Import-Counter.MaxSamples | {v} 回分までにする
    Summary | 1 回ごとの値ではなく、全体のまとめを出す
    Circular | 大きさの上限になったら、古いものから上書きする
    FileFormat | ファイルの形を {v} にする
    MaxSize | 大きさは {v} MB までにする
    Category | 分類が {v} のものにする
    UnjoinDomainCredential | ドメインから外すときに使うユーザーを {v} にする
    WorkgroupName | 外したあとに入るワークグループを {v} にする
    Repair | 壊れていれば直す
    RestorePoint | 復元ポイントの番号を {v} にする
    Association | つながりの種類を {v} にする
    KeyOnly | 見分けるための項目だけを取り出す
    ResultClassName | 種類が {v} のものだけにする
    EncodePortInServicePrincipalName | サービスの名前（SPN）にポート番号を入れる
    HttpPrefix | 場所の終わりに付ける部分を {v} にする
    MaxEnvelopeSizeKB | 1 回にやり取りする大きさは {v} KB までにする
    PacketIntegrity | やり取りの途中で変えられていないかを確かめる
    PacketPrivacy | やり取りを暗号化する
    ProxyCertificateThumbprint | プロキシで使う証明書の番号（拇印）を {v} にする
    ProxyType | プロキシの決め方を {v} にする
    Set-WmiInstance.Arguments | 変える項目と値を {v} にする
    PutType | 作るか変えるかを {v} にする
    Forwarding | 届いたものを、ほかの接続口に回すかを {v} にする
    ClampMss | 送る単位（MSS）を小さく合わせるかを {v} にする
    Advertising | 自分が通り道であることを知らせるかを {v} にする
    NlMtuBytes | 1 回に送る大きさの上限（MTU）を {v} バイトにする
    InterfaceMetric | 優先の順を {v} にする（小さいほうを先に使う）
    NeighborUnreachabilityDetection | 近くの相手につながらなくなったのを見つけるかを {v} にする
    BaseReachableTimeMs ReachableTimeMs | 近くの相手につながるとみなす時間を {v} ミリ秒にする
    RetransmitTimeMs | 近くの相手への問い合わせを送り直す間隔を {v} ミリ秒にする
    DadTransmits | アドレスの重なりを確かめる回数を {v} にする
    DadRetransmitTimeMs | アドレスの重なりを確かめる間隔を {v} ミリ秒にする
    RouterDiscovery | ルーターを自動で見つけるかを {v} にする
    ManagedAddressConfiguration | アドレスを DHCP で受け取るかを {v} にする
    OtherStatefulConfiguration | アドレスのほかの設定を DHCP で受け取るかを {v} にする
    WeakHostSend | ほかの接続口のアドレスでも送るかを {v} にする
    WeakHostReceive | ほかの接続口のアドレス宛てでも受け取るかを {v} にする
    IgnoreDefaultRoutes | 既定の経路を使わないかを {v} にする
    AdvertisedRouterLifetime | ルーターとして知らせる有効な時間を {v} にする
    AdvertiseDefaultRoute | 既定の経路として知らせるかを {v} にする
    CurrentHopLimit | 通り抜けられるルーターの数は {v} までにする
    ForceArpNdWolPattern DirectedMacWolPattern | ネットワークから起こす合図の設定を {v} にする
    EcnMarking | 混み具合を知らせる印（ECN）を {v} にする
    Dhcp | DHCP（アドレスの自動取得）を {v} にする
    ConnectionState | つながり具合が {v} のものにする
    AutomaticMetric | 優先の順を自動で決めるかを {v} にする
    NeighborDiscoverySupported | 近くの相手を見つける機能があるかを {v} にする
    AssociatedRoute | 経路 {v} につながるものにする
    AssociatedIPAddress | IP アドレス {v} につながるものにする
    AssociatedNeighbor | 近くの相手 {v} につながるものにする
    AssociatedAdapter | ネットワークアダプター {v} につながるものにする
    Publish | 経路をほかに知らせるかを {v} にする
    ConnectionSpecificSuffix | 名前の後に補うドメインを {v} にする
    RegisterThisConnectionsAddress | この接続のアドレスを DNS に登録するかを {v} にする
    UseSuffixWhenRegistering | 登録するときに、補うドメインも使うかを {v} にする
    ResetConnectionSpecificSuffix | 名前の後に補うドメインの設定を、初めの状態に戻す
    ServerName | 相手のパソコンを {v} にする
    SecurityDescriptor | 使える人の決まりを {v} にする
    AccessRight | できることを {v} にする
    ServerAddress | 相手の場所を {v} にする
    TunnelType | VPN の種類を {v} にする
    RememberCredential | ユーザー名とパスワードを覚えておく
    Add-VpnConnection.SplitTunneling | 社内などへの通信だけを VPN に通す
    SplitTunneling | 社内などへの通信だけを VPN に通すかを {v} にする（$false なら、すべての通信を通す）
    L2tpPsk | L2TP で使う、前もって決めたかぎを {v} にする
    UseWinlogonCredential | Windows にサインインしたときのユーザーでつなぐ
    ServerList | 相手の候補を {v} にする
    DnsSuffix | 補うドメインを {v} にする
    IdleDisconnectSeconds | 使わないまま {v} 秒たったら切る
    EapConfigXmlStream | 確認のしかた（EAP）の設定を {v} にする
    AuthenticationMethod | 確認のしかたを {v} にする
    EncryptionLevel | 暗号化の決まりを {v} にする
    MachineCertificateIssuerFilter | 使う証明書の発行元を {v} にする
    MachineCertificateEKUFilter | 使う証明書の用途を {v} にする
    PlugInApplicationID | 使う VPN アプリを {v} にする
    CustomConfiguration | VPN アプリに渡す設定を {v} にする
    NoPromptForPassword | パスワードを聞かない
    Protect-CmsMessage.OutFile | 暗号化したものを {v} に保存する
    EventLogRecord | イベントログの記録 {v} の中の暗号を元に戻す
    IncludeContext | 暗号の前後の文も出す
    CatalogVersion | 記録の形の版を {v} にする（2.0 のほうが安全）
    FilesToSkip | 調べないファイルを {v} にする
    Set-Partition.IsReadOnly | 書き込めないようにするかを {v} にする
    NoDefaultDriveLetter | ドライブ文字を自動で付けないかを {v} にする
    IsActive | 起動に使うパーティションにするかを {v} にする
    IsHidden | 隠すかを {v} にする
    IsShadowCopy | シャドウコピー用にするかを {v} にする
    IsDAX | メモリに近い速さで使う形（DAX）にするかを {v} にする
    MbrType GptType | パーティションの種類を {v} にする
    Offset | 始まりの位置を {v} バイトにする
    IsOffline | 使えない状態にするかを {v} にする
    NewDriveLetter | ドライブ文字を {v} にする
    NewFileSystemLabel | ドライブの名前を {v} にする
    DedupMode | 重複をまとめる使い方を {v} にする
    Get-VirtualDisk.Usage | 使い道が {v} のものにする
    New-StoragePool,New-StorageSubsystemVirtualDisk,New-VirtualDisk,Set-StoragePool,Set-VirtualDisk.OtherUsageDescription | 使い道の説明を {v} にする
    OtherUsageDescription | 使い道の説明が {v} のものにする
    IsSnapshot | スナップショットかを {v} にする
    PhysicalDisk | 物理ディスク {v} を使うものにする
    StorageEnclosure | ディスクの入れ物が {v} のものにする
    StorageScaleUnit StorageChassis StorageRack | 置き場所が {v} のものにする
    StorageTier | 速さの段が {v} のものにする
    SourceVirtualDisk | コピー元の仮想ディスクが {v} のものにする
    TargetVirtualDisk | コピー先の仮想ディスクが {v} のものにする
    PhysicalRangeMin | 範囲の始まりを {v} にする
    PhysicalRangeMax | 範囲の終わりを {v} にする
    NoRedundancy | 予備を持たないものだけにする
    AssociatedObjects | つながりのあるものも調べる
    Manufacturer | メーカーが {v} のものにする
    Model | 型番が {v} のものにする
    StorageProvider | 管理しているプログラムが {v} のものにする
    VirtualDisk | 仮想ディスク {v} につながるものにする
    OffloadDataTransferSetting | コピーをディスク側に任せる設定が {v} のものにする
    Partition | パーティション {v} につながるものにする
    Volume | ボリューム {v} につながるものにする
    FileServer | ファイルサーバー {v} につながるものにする
    StorageFaultDomain | 置き場所の区切り {v} につながるものにする
    EncryptionMethod | 暗号の方式を {v} にする
    HardwareEncryption | ディスクが持つ暗号化の機能を使う
    SkipHardwareTest | 始める前の、機械の確認を省く
    UsedSpaceOnly | 使っている部分だけを暗号化する
    PasswordProtector | パスワードで開けるようにする
    RecoveryPasswordProtector | 回復用の番号（48 桁）で開けるようにする
    RecoveryPassword | 回復用の番号を {v} にする
    StartupKeyProtector | USB メモリなどに入れたかぎで開けるようにする
    StartupKeyPath | 起動用のかぎを置く場所を {v} にする
    AdAccountOrGroupProtector | ドメインのユーザーやグループで開けるようにする
    AdAccountOrGroup | 開けるユーザーやグループを {v} にする
    TpmAndPinAndStartupKeyProtector | TPM と PIN とかぎの、3 つがそろうと開くようにする
    Pin | PIN を {v} にする
    TpmAndPinProtector | TPM と PIN の両方で開くようにする
    TpmAndStartupKeyProtector | TPM とかぎの両方で開くようにする
    TpmProtector | パソコンの TPM で、自動で開くようにする
    RecoveryKeyProtector | 回復用のかぎのファイルで開けるようにする
    RecoveryKeyPath | 回復用のかぎを置く場所を {v} にする
    ClearExecutionHistory | 動いた記録と、残してある結果を消す
    MaxResultCount | 結果を残すのは {v} 回分までにする
    RunEvery | {v} ごとに動かす
    RunNow | すぐに 1 回動かす
    ScheduledJobOption | 細かい設定を {v} にする
    JobName | 結果を受け取るジョブの名前を {v} にする
    OutTarget | 結果の受け取り方を {v} にする
    OutputModule | 保存するモジュールの名前か場所を {v} にする
    Import-PSSession.Prefix | コマンドの名前に {v} を付ける
    DisableNameChecking | 名前の付け方の注意を出さない
    ProcessorArchitecture | 32 ビットか 64 ビットかを {v} にする
    SchemaVersion | 設定ファイルの形の版を {v} にする
    TranscriptDirectory | 画面の記録を置く場所を {v} にする
    RunAsVirtualAccount | 一時的に作る管理者のユーザーで動かす
    RunAsVirtualAccountGroups | 一時的に作るユーザーを入れるグループを {v} にする
    MountUserDrive | つないだ人ごとの置き場所（User: ドライブ）を用意する
    UserDriveMaximumSize | つないだ人ごとの置き場所は {v} バイトまでにする
    GroupManagedServiceAccount | 動かすのに使うサービス用のユーザーを {v} にする
    RoleDefinitions | グループごとに使えるコマンドの決まりを {v} にする
    RequiredGroups | つなげるのに必要なグループを {v} にする
    LanguageMode | 使える PowerShell の書き方の範囲を {v} にする
    New-PSSessionConfigurationFile.ExecutionPolicy | スクリプトを動かせる決まりを {v} にする
    MaxIdleTimeoutSec | 使わない接続を残せるのは {v} 秒までにする
    ProcessIdleTimeoutSec | つながりがなくなったプロセスを残すのは {v} 秒までにする
    MaxSessions | 接続は、合わせて {v} までにする
    MaxConcurrentCommandsPerSession | 1 つの接続で同時に動かせるコマンドは {v} までにする
    MaxSessionsPerUser | 1 人がつなげる数は {v} までにする
    MaxMemoryPerSessionMB | 1 つの接続で使えるメモリは {v} MB までにする
    MaxProcessesPerSession | 1 つの接続で動かせるプロセスは {v} までにする
    MaxConcurrentUsers | 同時に使える人は {v} 人までにする
    New-PSTransportOption.IdleTimeoutSec | 返事がないまま接続を残すのは {v} 秒までにする
    New-PSTransportOption.OutputBufferingMode | 離れているあいだに、ためる場所がいっぱいになったときの動きを {v} にする
    DelegateComputer | パスワードを渡してよい相手を {v} にする
    Associations | つながりそのものの情報を取り出す
    BasePropertiesOnly | もとの種類が持つ項目だけを取り出す
    Enumerate | 当てはまるものをすべて取り出す
    ReturnType | 返すものの形を {v} にする
    Shallow | もとの種類のものだけを取り出す
    New-WSManSessionOption.OperationTimeout | 待つ時間は {v} ミリ秒までにする
    ProxyAccessType | プロキシの決め方を {v} にする
    SPNPort | サービスの名前（SPN）に付けるポート番号を {v} にする
    UseUTF16 | UTF-8 ではなく UTF-16 で送る
    SourceLocation | モジュールを取ってくる場所を {v} にする
    Default | 標準の取得先（PowerShell ギャラリー）を足す
    InstallationPolicy | 信用するかどうかを {v} にする
    PSGallery | 標準の取得先（PowerShell ギャラリー）を足す
    ApiVersion | 取得先とのやり取りの形を {v} にする
    CredentialInfo | 取得先のパスワードを置いてある場所を {v} にする
    Save-Help.DestinationPath | 保存するフォルダーを {v} にする
    Save-Help.UseDefaultCredentials | 今のユーザーでつなぐ
    Register-ArgumentCompleter.ParameterName | 対象の引数を {v} にする
    Native | PowerShell のコマンドではなく、外部のコマンドの候補にする
    NativeFallback | 候補の決まりがない外部のコマンドすべてに使う
    Sender | 起こしたものを {v} にする
    EventArguments | 出来事に付ける値を {v} にする
    EventIdentifier | 出来事の番号を {v} にする
    SubscriptionId | 登録の番号を {v} にする
    TypeData | 対象の型の設定を {v} にする
    ViMode | vi の {v} モードのときのものにする
    Kind | 種類を {v} にする
    SubsystemType | 種類の型を {v} にする
    ListenerOption | 記録に付ける情報を {v} にする
    Debugger | デバッガーにも送る
    Set-TraceSource.PSHost | 画面にも出す
    RemoveListener | {v} への記録をやめる
    RemoveFileListener | ファイル {v} への記録をやめる
    HostProcessInfo | 入る先を {v} にする
    CustomPipeName | 入口の名前を {v} にする
    UseDefaultCredential | 今のユーザーでつなぐ
    Independent | 今のトランザクションとは別に始める
    RollbackPreference | 自動で取り消す条件を {v} にする
    TransactedScript | 中で動かすものを {v} にする
    UICulture | 言語を {v} にする
  `);

  // 値の候補の説明（ErrorAction など）

  // ---------- Active Directory ----------
  params(`
    AuthType | サインインの方法を {v} にする
    Get-ADUser,Set-ADUser,Remove-ADUser.Identity | 対象のユーザーを {v} にする（ログオン名など）
    Get-ADGroup,Get-ADGroupMember,Add-ADGroupMember,Remove-ADGroupMember,Remove-ADGroup.Identity | 対象のグループを {v} にする
    Get-ADComputer,Remove-ADComputer.Identity | 対象のパソコンを {v} にする
    Get-ADDomain.Identity | 対象のドメインを {v} にする
    Identity | 対象を {v} にする
    ResultPageSize | サーバーから 1 度に受け取る数を {v} にする
    ResultSetSize | 出す数を {v} までにする
    SearchBase | 探し始める所を {v} にする（Active Directory の中の場所）
    SearchScope | 探す深さを {v} にする（Base はその所だけ、OneLevel はすぐ下だけ、Subtree は下のすべて）
    Get-ADUser,Get-ADGroup,Get-ADComputer,Get-ADOrganizationalUnit,Get-ADObject.Properties | ふだんは出ない項目 {v} も出す（* なら、すべて）
    Get-ADUser,Get-ADGroup,Get-ADComputer,Get-ADOrganizationalUnit,Get-ADObject.Filter | {v} に合うものだけにする（* なら、すべて）
    LDAPFilter | LDAP の書き方で書いた条件 {v} に合うものだけにする
    HomePage | ホームページを {v} にする
    New-ADUser,New-ADGroup.Instance | {v} と同じ設定で作る
    Set-ADUser.Instance | 書き換えたユーザー {v} の中身を、そのまま反映する
    SamAccountName | ログオン名を {v} にする
    AccountExpirationDate | アカウントの期限を {v} にする
    AccountNotDelegated | ほかのサーバーに、このユーザーの代わりをさせないかを {v} にする
    AllowReversiblePasswordEncryption | パスワードを、もとに戻せる形で保存するかを {v} にする
    AuthenticationPolicy | サインインの決まりを {v} にする
    AuthenticationPolicySilo | サインインの決まりをまとめたものを {v} にする
    CannotChangePassword | 本人がパスワードを変えられないようにするかを {v} にする
    New-ADUser,Set-ADUser.Certificates | 証明書を {v} にする
    ChangePasswordAtLogon | 次のサインインでパスワードを変えさせるかを {v} にする
    City | 市区町村を {v} にする
    New-ADUser,Set-ADUser.Company | 会社名を {v} にする
    CompoundIdentitySupported | パソコンの情報も合わせた認証を使えるかを {v} にする
    Country | 国を {v} にする（2 文字のコード）
    Department | 部署を {v} にする
    Division | 部門を {v} にする
    EmailAddress | メールアドレスを {v} にする
    EmployeeID | 社員 ID を {v} にする
    EmployeeNumber | 社員番号を {v} にする
    Fax | FAX 番号を {v} にする
    GivenName | 名（ファーストネーム）を {v} にする
    HomeDirectory | ホームフォルダーを {v} にする
    HomeDrive | ホームフォルダーにつなぐドライブを {v} にする
    HomePhone | 自宅の電話番号を {v} にする
    Initials | イニシャルを {v} にする
    KerberosEncryptionType | 認証（Kerberos）で使える暗号の種類を {v} にする
    LogonWorkstations | サインインできるパソコンを {v} だけにする
    Manager | 上司を {v} にする
    MobilePhone | 携帯電話の番号を {v} にする
    Office | 勤務先の場所を {v} にする
    OfficePhone | 会社の電話番号を {v} にする
    New-ADUser,Set-ADUser.Organization | 組織名を {v} にする
    OtherAttributes | 専用の引数がない項目も、{v} のとおりに入れる
    OtherName | ミドルネームなどを {v} にする
    PasswordNotRequired | パスワードなしを許すかを {v} にする
    POBox | 私書箱を {v} にする
    PostalCode | 郵便番号を {v} にする
    PrincipalsAllowedToDelegateToAccount | このアカウントに対して、ほかのユーザーの代わりができるものを {v} にする
    ProfilePath | ユーザーの設定（プロファイル）の場所を {v} にする
    New-ADUser,Set-ADUser.ScriptPath | サインインしたときに動かすスクリプトを {v} にする
    ServicePrincipalNames | サービスを見分ける名前（SPN）を {v} にする
    SmartcardLogonRequired | スマートカードでのサインインを必須にするかを {v} にする
    New-ADUser,Set-ADUser.State | 都道府県を {v} にする
    StreetAddress | 番地などの住所を {v} にする
    Surname | 姓を {v} にする
    New-ADUser,Set-ADUser.Title | 役職を {v} にする
    New-ADUser,Set-ADUser.Description | 説明を {v} にする
    New-ADUser,Set-ADUser.Enabled | アカウントを使えるようにするかを {v} にする
    New-ADUser,Set-ADUser.PasswordNeverExpires | パスワードの期限をなくすかを {v} にする
    New-ADUser.Name | 名前を {v} にする
    New-ADGroup.Name | 名前を {v} にする
    New-ADUser,New-ADGroup.Path | 作る場所を {v} にする（Active Directory の中の場所）
    New-ADUser.Type | 作るものの種類を {v} にする
    New-ADGroup.Description | 説明を {v} にする
    TrustedForDelegation | ほかのユーザーの代わりに、ほかのサーバーへ入れるようにするかを {v} にする
    UserPrincipalName | サインインに使う、メールアドレスのような名前（UPN）を {v} にする
    Add-ADGroupMember.Members | {v} をグループに入れる
    Remove-ADGroupMember.Members | {v} をグループから外す
    DisablePermissiveModify | もう入っているものを入れたときなどに、エラーにする
    AccountPassword | はじめのパスワードを {v} にする
    Set-ADUser.Clear | 項目 {v} の中身を消す
    Set-ADUser.Add | {v} の値を、項目に足す
    Set-ADUser.Remove | {v} の値を、項目から取り除く
    Set-ADUser.Replace | 項目の値を {v} に置き換える
    ShowMemberTimeToLive | グループに入っている期限も出す
    Get-ADGroupMember.Recursive | グループの中に入っているグループもたどって、ユーザーなどを出す
    ResourceContextPartition | 調べるグループのある範囲を {v} にする
    ResourceContextServer | 調べるグループのあるドメインを {v} にする
    MemberTimeToLive | {v} が過ぎたら、グループから自動で外す
    GroupCategory | グループの種類を {v} にする（Security は権限を付けられる、Distribution はメールの宛先だけ）
    GroupScope | グループを使える範囲を {v} にする
    ManagedBy | 管理する人を {v} にする
    IncludeDeletedObjects | 消したものも出す
    Move-ADObject.TargetPath | 移す先を {v} にする
    TargetServer | 移す先のサーバーを {v} にする
    Get-ADDomain.Current | {v} のドメインにする（LocalComputer はこのパソコン、LoggedOnUser は今のユーザー）
    AccountDisabled | 使えないようにしてあるものを探す
    LockedOut | ロックされたものを探す
    AccountExpired | 期限の切れたものを探す
    AccountExpiring | もうすぐ期限の切れるものを探す
    AccountInactive | しばらくサインインしていないものを探す
    PasswordExpired | パスワードの期限が切れたものを探す
    Search-ADAccount.PasswordNeverExpires | パスワードに期限のないものを探す
    ComputersOnly | パソコンだけを探す
    UsersOnly | ユーザーだけを探す
    Clear-History.Newest | 古いほうからではなく、新しいほうから消す
    Clear-History.Count | {v} 個だけ消す（ふつうは古いほうから）
    Enable-BitLocker.Service | このパソコンのサービスのアカウントで開けられるようにする
    New-Service,New-CimSession,Add-Printer,New-NetFirewallRule,New-SmbShare,Add-VpnConnection,Add-Member,Register-ScheduledJob,New-PSSession,Register-PSSessionConfiguration,Register-PSRepository,Register-PSResourceRepository,Register-PackageSource,New-Module,Add-Type,Add-PrinterPort,Add-WindowsImage.Name | 名前を {v} にする
    New-NetAdapterAdvancedProperty.Name | 名前が {v} のものを対象にする
    Add-PrinterDriver,Add-WindowsCapability,Import-PackageProvider.Name | 対象は {v}
    Invoke-WmiMethod.Name | メソッド {v} を動かす
    Resolve-DnsName.Name | 調べるのは {v}
    Set-TimeZone.Name | タイムゾーンの名前を {v} にする
    Set-NetConnectionProfile,Set-NetFirewallRule,Set-NetFirewallProfile,Rename-NetAdapter,Set-SmbShare,Set-LocalUser,Rename-LocalUser,Add-LocalGroupMember,Set-LocalGroup,Rename-LocalGroup,Set-ScheduledJob,Add-JobTrigger,Set-PSSessionConfiguration,Set-PSRepository,Set-TraceSource.Name | 名前が {v} のものを対象にする
    Install-WindowsFeature,Install-Script,Publish-Module,Install-PSResource,Install-Package,Install-PackageProvider,Save-Package,Add-PSSnapin.Name | 対象は {v}
    Enter-PSSession,Enter-PSHostProcess.Name | 名前が {v} のものに入る
    Get-EventLog.Source | 書き込んだ元が {v} のものにする
    New-EventLog,Write-EventLog.Source | 書き込む元の名前を {v} にする
    Remove-EventLog.Source | 書き込む元の登録 {v} を外す
    Enable-WindowsOptionalFeature,Install-WindowsFeature.Source | 入れるファイルを {v} から取る
    Test-Connection.Source | {v} から送る
    Start-BitsTransfer.Source | {v} を取ってくるか、送る
    Install-PackageProvider.Source | 入手先を {v} にする
    Get-Package,Find-Package,Install-Package,Uninstall-Package,Get-PackageSource,Register-PackageSource,Save-Package.ProviderName | パッケージの種類（NuGet など）を {v} にする
    Get-PnpDevice,Get-DnsClientCache,Get-NetFirewallRule,Enable-NetFirewallRule,Disable-NetFirewallRule,Remove-NetFirewallRule.Status | 状態が {v} のものにする
    Copy-Item,Move-Item.Destination | {v} に入れる（もうあるフォルダーならその中に、なければその名前で）
    Search-ADAccount.DateTime | {v} を境に探す
    Search-ADAccount.TimeSpan | {v} の長さで探す（使っていない期間や、期限までの残り）
    Set-ADAccountPassword.NewPassword | 新しいパスワードを {v} にする
    OldPassword | 今のパスワードとして {v} を渡す
    Set-ADAccountPassword.Reset | 今のパスワードなしで、新しいものに変える（管理者用）
    // ---------- 印刷、言語、Windows のイメージ、BitLocker、記憶域プールなど ----------
    Get-WindowsCapability,Add-WindowsCapability,Remove-WindowsCapability,Get-WindowsPackage,Add-WindowsPackage,Remove-WindowsPackage,Get-WindowsDriver,Export-WindowsDriver,Add-WindowsDriver,Remove-WindowsDriver,Repair-WindowsImage,Get-WindowsImage,Get-WindowsImageContent,Mount-WindowsImage,Dismount-WindowsImage,Save-WindowsImage,New-WindowsImage,Add-WindowsImage,Expand-WindowsImage,Export-WindowsImage,Split-WindowsImage,Remove-WindowsImage,Clear-WindowsCorruptMountPoint,Get-WindowsEdition,Set-WindowsEdition,Set-WindowsProductKey,Use-WindowsUnattend,Start-OSUninstall,Get-AppxProvisionedPackage,Add-AppxProvisionedPackage,Remove-AppxProvisionedPackage.LogPath | ログのファイルを {v} にする
    Get-WindowsCapability,Add-WindowsCapability,Remove-WindowsCapability,Get-WindowsPackage,Add-WindowsPackage,Remove-WindowsPackage,Get-WindowsDriver,Export-WindowsDriver,Add-WindowsDriver,Remove-WindowsDriver,Repair-WindowsImage,Get-WindowsEdition,Set-WindowsEdition,Set-WindowsProductKey,Use-WindowsUnattend,Start-OSUninstall,Get-AppxProvisionedPackage,Add-AppxProvisionedPackage,Remove-AppxProvisionedPackage.Path | イメージを開いてあるフォルダー（または Windows の入ったドライブ）を {v} にする
    Get-WindowsCapability,Add-WindowsCapability,Repair-WindowsImage.LimitAccess | 必要なファイルを、Windows Update から取ってこない
    Mount-WindowsImage.Path | イメージを開くフォルダーを {v} にする（空のフォルダー）
    Dismount-WindowsImage,Save-WindowsImage.Path | イメージを開いてあるフォルダーを {v} にする
    Dismount-WindowsImage,Save-WindowsImage.Append | もとのイメージに上書きせず、別のイメージとして足す
    Mount-WindowsImage,Dismount-WindowsImage,Save-WindowsImage,New-WindowsImage,Add-WindowsImage,Expand-WindowsImage,Export-WindowsImage,Remove-WindowsImage,Split-WindowsImage.CheckIntegrity | イメージのファイルが壊れていないかを確かめる
    Get-WindowsImage,Get-WindowsImageContent,Mount-WindowsImage,Expand-WindowsImage,Remove-WindowsImage.Index | ファイルの中の {v} 番のイメージにする
    Get-WindowsPackage,Remove-WindowsPackage.PackagePath | パッケージのファイル（.cab など）を {v} にする
    Add-WindowsPackage.PackagePath | 入れるパッケージのファイル（.cab、.msu）やフォルダーを {v} にする
    Get-WindowsPackage,Remove-WindowsPackage.PackageName | パッケージの名前を {v} にする
    Add-WindowsPackage.IgnoreCheck | このパソコンに合うものかを確かめない
    Add-WindowsPackage.PreventPending | 終わっていない処理があるときは、入れない
    Add-WindowsCapability,Repair-WindowsImage.Source | 必要なファイルを {v} から取る
    Get-WindowsDriver.All | はじめから Windows に入っているドライバーも出す
    Get-WindowsDriver.Driver | {v} のドライバーを詳しく出す（.inf のファイルか、oem1.inf のような名前）
    Add-WindowsDriver.Driver | 入れるドライバーの .inf のファイルやフォルダーを {v} にする
    Remove-WindowsDriver.Driver | 消すドライバーを {v} にする（oem1.inf のような名前）
    Add-WindowsDriver.ForceUnsigned | 64 ビット版の Windows に、署名のないドライバーも入れる
    Export-WindowsDriver.Destination | 書き出すフォルダーを {v} にする
    Repair-WindowsImage.CheckHealth | 壊れているという印が付いているかだけを、すぐに調べる
    Repair-WindowsImage.ScanHealth | 壊れていないかを、くわしく調べる（数分かかる）
    Repair-WindowsImage.RestoreHealth | 壊れていないかをくわしく調べて、自動で直す（数分かかる）
    Get-WindowsImage.Mounted | 今、フォルダーに開いてあるイメージの一覧を出す
    Mount-WindowsImage.Remount | 使えなくなった、開いてあるイメージを開き直す
    Mount-WindowsImage.ReadOnly | 読むだけにする（変えた所は保存できない）
    Mount-WindowsImage.Optimize | はじめに読む量を減らして、早く開く
    Dismount-WindowsImage.Discard | 変えた所を、保存せずに捨てる
    Dismount-WindowsImage.Save | 変えた所を、イメージに保存する
    New-WindowsImage,Add-WindowsImage.CapturePath | イメージにするフォルダーやドライブを {v} にする
    New-WindowsImage,Add-WindowsImage.ConfigFilePath | イメージに入れないものなどを書いた設定ファイルを {v} にする
    New-WindowsImage.Name | イメージの名前を {v} にする
    New-WindowsImage,Export-WindowsImage.CompressionType | 圧縮のしかたを {v} にする
    New-WindowsImage,Add-WindowsImage,Export-WindowsImage.Setbootable | 起動できるイメージ（Windows PE）という印を付ける
    New-WindowsImage,Add-WindowsImage,Expand-WindowsImage.Verify | ファイルのエラーと重なりがないかを確かめる
    Expand-WindowsImage.ApplyPath | 展開する先を {v} にする
    Expand-WindowsImage.Compact | ファイルを圧縮したまま展開して、使う容量を減らす
    Expand-WindowsImage,Export-WindowsImage.SplitImageFilePattern | 分けたイメージのファイル（.swm）の名前の形を {v} にする
    Export-WindowsImage.SourceImagePath | もとのイメージのファイルを {v} にする
    Export-WindowsImage.SourceIndex | もとのファイルの中の {v} 番のイメージにする
    Export-WindowsImage.SourceName | もとのファイルの中の、名前が {v} のイメージにする
    Export-WindowsImage.DestinationImagePath | 書き出すファイルを {v} にする
    Export-WindowsImage.DestinationName | 書き出すイメージの名前を {v} にする
    Split-WindowsImage.SplitImagePath | 分けたファイルの名前を {v} にする（2 つ目からは番号が付く）
    Split-WindowsImage.FileSize | 1 つのファイルの大きさを {v} MB までにする
    Get-WindowsEdition.Target | 変えられる先のエディションの一覧を出す
    Set-WindowsEdition.Edition | 変える先のエディションを {v} にする
    Set-WindowsProductKey.ProductKey | プロダクトキーを {v} にする
    Use-WindowsUnattend.UnattendPath | 応答ファイル（.xml）を {v} にする
    Remove-AppxProvisionedPackage.PackageName | パッケージの名前を {v} にする（Get-AppxProvisionedPackage で出る PackageName）
    Remove-AppxProvisionedPackage.AllUsers | もう入っている、すべてのユーザーのアプリも消す
    Add-AppxProvisionedPackage.PackagePath | 入れるアプリのファイル（.appx、.msix など）を {v} にする
    Add-AppxProvisionedPackage.FolderPath | アプリのファイルを展開してあるフォルダーを {v} にする
    Add-AppxProvisionedPackage.DependencyPackagePath | アプリに必要な、ほかのパッケージのファイルを {v} にする
    Add-AppxProvisionedPackage.LicensePath | ライセンスのファイル（.xml）を {v} にする
    Add-AppxProvisionedPackage.SkipLicense | ライセンスのファイルなしで入れる
    Get-PrinterDriver,Add-PrinterDriver,Remove-PrinterDriver.PrinterEnvironment | ドライバーの対象の Windows を {v} にする（"Windows x64" など）
    Add-PrinterDriver.InfPath | ドライバーの .inf のファイルを {v} にする
    Remove-PrinterDriver.RemoveFromDriverStore | Windows の中に取ってあるドライバーのファイルも消す
    Add-PrinterPort.HostName | つなぎ先のパソコンの名前を {v} にする
    Add-PrinterPort.PrinterHostAddress | プリンターの IP アドレスや名前を {v} にする
    Add-PrinterPort.PortNumber | TCP のポート番号を {v} にする
    Add-PrinterPort.SNMP | SNMP（機器の状態を調べる仕組み）で使う番号を {v} にする
    Add-PrinterPort.SNMPCommunity | SNMP の合言葉（コミュニティ名）を {v} にする
    Add-PrinterPort.LprHostAddress | LPR でつなぐプリンターの IP アドレスや名前を {v} にする
    Add-PrinterPort.LprQueueName | LPR のキューの名前を {v} にする
    Get-PrinterProperty,Set-PrinterProperty.PropertyName | 項目を {v} にする
    Set-Printer.Location | プリンターの置き場所の説明を {v} にする
    Set-Printer.StartTime | 使える時間の始まりを、0 時からの {v} 分後にする
    Set-Printer.Shared | ネットワークで共有するかを {v} にする
    Set-Printer.Published | Active Directory に載せるかを {v} にする
    Set-Printer.KeepPrintedJobs | 印刷したものを、消さずに残すかを {v} にする
    Set-Printer.DisableBranchOfficeLogging | 支社から直接印刷するときの記録を、取らないかを {v} にする
    Set-PrintConfiguration.Collate | 部単位で印刷するかを {v} にする
    Set-PrintConfiguration.Color | カラーで印刷するかを {v} にする
    Set-PrintConfiguration.DuplexingMode | 両面印刷を {v} にする
    Set-PrintConfiguration.PaperSize | 用紙の大きさを {v} にする
    Set-PrintConfiguration.PrintTicketXml | 印刷の設定をまとめて書いた XML を {v} にする
    New-WinUserLanguageList.Language | 言語を {v} にする（ja-JP など）
    Set-WinUILanguageOverride.Language | 言語を {v} にする（ja-JP など）
    Set-WinUserLanguageList.LanguageList | 言語を {v} にする（先に書いたものを優先する）
    Set-Culture.CultureInfo | 地域の設定を {v} にする（ja-JP など）
    Set-WinHomeLocation.GeoId | 国や地域の番号を {v} にする（日本は 122）
    Set-WinSystemLocale.SystemLocale | システムロケールを {v} にする（ja-JP など）
    Set-WinDefaultInputMethodOverride.InputTip | 入力方式を {v} にする
    Set-WinCultureFromLanguageListOptOut,Set-WinAcceptLanguageFromLanguageListOptOut.OptOut | 言語の一覧に合わせないかを {v} にする
    Set-WinLanguageBarOption.UseLegacySwitchMode | アプリごとに、別の入力方式を使えるようにする
    Set-WinLanguageBarOption.UseLegacyLanguageBar | デスクトップの言語バーを使う
    Get-PnpDeviceProperty.KeyName | 項目の名前を {v} にする
    Get-WindowsUpdateLog.ETLPath | もとの記録（.etl）のファイルやフォルダーを {v} にする
    Get-WindowsUpdateLog.LogPath | 書き出すファイルを {v} にする
    Get-WindowsUpdateLog.ProcessingType | 途中で作る一時ファイルの形を {v} にする
    Get-WindowsUpdateLog.ForceFlush | まだ書いていない記録も書き出させる（Windows Update のサービスが止まる）
    Get-MpThreatCatalog,Get-MpThreat.ThreatID | 脅威の番号を {v} にする
    Set-DnsClientGlobalSetting.SuffixSearchList | 短い名前の後に補うドメインを、順番に {v} にする
    Set-DnsClientGlobalSetting.UseDevolution | ドメインを、上の階層にさかのぼって探すかを {v} にする
    Set-DnsClientGlobalSetting.DevolutionLevel | 上の階層を、残りが {v} 段になるまで探す
    Add-BitsFile,Set-BitsTransfer,Suspend-BitsTransfer,Resume-BitsTransfer,Complete-BitsTransfer,Remove-BitsTransfer.BitsJob | 対象の転送を {v}（Get-BitsTransfer の結果）にする
    Get-BitsTransfer.JobId | 転送の番号を {v} にする
    Get-BitsTransfer.AllUsers | すべてのユーザーの転送を出す（管理者の権限が要る）
    Add-BitsFile.Destination | 保存先を {v} にする
    Set-BitsTransfer.SetOwnerToCurrentUser | 転送の持ち主を、自分に変える
    Resume-BitsTransfer.Asynchronous | 終わるのを待たずに、バックグラウンドで続ける
    Get-SmbMultichannelConnection.IncludeNotSelected | 使っていない接続も出す
    New-SmbGlobalMapping.FullAccess | 使える人を {v} にする
    New-SmbGlobalMapping.DenyAccess | 使えない人を {v} にする
    New-SmbGlobalMapping.Persistent | Windows を再起動しても残すかを {v} にする
    Set-SmbServerConfiguration.EnableSMB1Protocol | 古くて安全ではない SMB 1.0 を使えるようにするかを {v} にする
    Set-SmbServerConfiguration.EnableSMB2Protocol | SMB 2 と 3 を使えるようにするかを {v} にする
    Set-SmbServerConfiguration.AuditSmb1Access | SMB 1.0 でつながれたことを、記録するかを {v} にする
    Set-SmbServerConfiguration,Set-SmbClientConfiguration.EnableSecuritySignature | 改ざんを防ぐ署名を使えるようにするかを {v} にする
    Set-SmbServerConfiguration,Set-SmbClientConfiguration.RequireSecuritySignature | 改ざんを防ぐ署名を必須にするかを {v} にする
    Set-SmbServerConfiguration,Set-SmbClientConfiguration.EnableMultiChannel | いくつかの接続を同時に使うかを {v} にする
    Set-SmbServerConfiguration.EncryptData | 通信を暗号化するかを {v} にする
    Set-SmbServerConfiguration.RejectUnencryptedAccess | 暗号化できない相手を断るかを {v} にする
    Set-SmbServerConfiguration.AutoDisconnectTimeout | 使わないまま {v} 分たった接続を切る
    Set-SmbServerConfiguration.AutoShareServer | サーバー版の Windows で、管理用の共有（C$ など）を自動で作るかを {v} にする
    Set-SmbServerConfiguration.AutoShareWorkstation | サーバー版ではない Windows で、管理用の共有（C$ など）を自動で作るかを {v} にする
    Set-SmbServerConfiguration.AnnounceServer | ネットワークの一覧に、このパソコンを知らせるかを {v} にする
    Set-SmbServerConfiguration.ServerHidden | ネットワークの一覧に、このパソコンを出さないかを {v} にする
    Set-SmbClientConfiguration.EnableInsecureGuestLogons | パスワードのないゲストとして、つなぐのを許すかを {v} にする（安全ではない）
    Get-NetAdapterBinding,Enable-NetAdapterBinding,Disable-NetAdapterBinding,Set-NetAdapterBinding.ComponentID | 使うものを、内部の名前 {v} で選ぶ（IPv6 は ms_tcpip6）
    Get-NetAdapterBinding,Enable-NetAdapterBinding,Disable-NetAdapterBinding,Set-NetAdapterBinding.DisplayName | 使うものを、表示名 {v} で選ぶ
    Get-NetAdapterBinding,Enable-NetAdapterBinding,Disable-NetAdapterBinding,Set-NetAdapterBinding.AllBindings | 画面には出ないものも対象にする
    Set-NetAdapterBinding.Enabled | 使うかを {v} にする
    Get-NetAdapterAdvancedProperty,Set-NetAdapterAdvancedProperty,Reset-NetAdapterAdvancedProperty.DisplayName | 詳細設定の項目を、表示名 {v} で選ぶ
    Get-NetAdapterAdvancedProperty,Set-NetAdapterAdvancedProperty.RegistryKeyword | 詳細設定の項目を、レジストリでの名前 {v} で選ぶ
    Get-NetAdapterAdvancedProperty,Set-NetAdapterAdvancedProperty.AllProperties | 画面には出ない項目も対象にする
    Set-NetAdapterAdvancedProperty.DisplayValue | 値を、画面での表示の {v} にする
    Set-NetAdapterAdvancedProperty.RegistryValue | 値を、レジストリでの値の {v} にする
    Set-NetAdapterAdvancedProperty,Reset-NetAdapterAdvancedProperty,Set-NetAdapter,Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement,Set-NetAdapterPowerManagement.NoRestart | アダプターを再起動しない（再起動するまで、変えた設定は使われない）
    Set-NetAdapter.VlanID | VLAN の番号を {v} にする
    Set-NetAdapter.MacAddress | MAC アドレスを {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.WakeOnMagicPacket | 起動の合図（マジックパケット）が届いたらパソコンを起こす機能を対象にする
    Set-NetAdapterPowerManagement.WakeOnMagicPacket | 起動の合図（マジックパケット）が届いたらパソコンを起こす機能を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.WakeOnPattern | 決まった形の通信が届いたらパソコンを起こす機能を対象にする
    Set-NetAdapterPowerManagement.WakeOnPattern | 決まった形の通信が届いたらパソコンを起こす機能を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.SelectiveSuspend | 使っていないときに、アダプターを省電力にする機能を対象にする
    Set-NetAdapterPowerManagement.SelectiveSuspend | 使っていないときに、アダプターを省電力にする機能を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.DeviceSleepOnDisconnect | つながっていないときに、アダプターを眠らせる機能を対象にする
    Set-NetAdapterPowerManagement.DeviceSleepOnDisconnect | つながっていないときに、アダプターを眠らせる機能を {v} にする
    Get-NetFirewallApplicationFilter.Package | ストアアプリの SID が {v} の条件にする
    Get-NetFirewallAddressFilter,Get-NetFirewallApplicationFilter,Get-NetFirewallServiceFilter,Get-NetFirewallInterfaceFilter.All | すべての規則の条件を出す
    Copy-NetFirewallRule.NewPolicyStore | コピー先の設定の置き場所を {v} にする
    Copy-NetFirewallRule.NewName | コピーした規則の、内部の名前を {v} にする
    Rename-NetFirewallRule.NewName | 新しい内部の名前を {v} にする（表示名は変わらない）
    Find-NetRoute.RemoteIPAddress | 相手の IP アドレスを {v} にする
    Find-NetRoute.LocalIPAddress | 自分側の IP アドレスを {v} にする
    New-NetNeighbor,Set-NetNeighbor.LinkLayerAddress | MAC アドレスを {v} にする
    Remove-NetNeighbor.LinkLayerAddress | MAC アドレスが {v} のものにする
    Add-VpnConnectionRoute,Remove-VpnConnectionRoute,Get-VpnConnectionTrigger,Add-VpnConnectionTriggerApplication,Remove-VpnConnectionTriggerApplication.ConnectionName | VPN の接続の名前を {v} にする
    Add-VpnConnectionTriggerApplication,Remove-VpnConnectionTriggerApplication.ApplicationID | アプリを {v} にする（ストアアプリはパッケージファミリ名、ほかは .exe の場所）
    Clear-Tpm,Unblock-Tpm.OwnerAuthorization | TPM の持ち主だと確かめる値を {v} にする
    Clear-Tpm,Unblock-Tpm.File | TPM の持ち主だと確かめる値の入ったファイルを {v} にする
    Initialize-Tpm.AllowClear | 準備に必要なら、TPM の中身を消してよいことにする
    Initialize-Tpm.AllowPhysicalPresence | 準備に必要なら、起動のときにパソコンの前での操作を求めてよいことにする
    Disable-TpmAutoProvisioning.OnlyForNextRestart | 次の再起動のときだけにする
    Get-SecureBootUEFI.Name | 読む設定を {v} にする（PK、KEK、db、dbx など）
    Get-SecureBootUEFI.OutputFilePath | 読んだものを {v} に保存する
    Get-PfxData.Password | .pfx のパスワードを {v} にする
    Test-Certificate.DNSName | サーバーの名前 {v} に使える証明書かも調べる
    Test-Certificate.EKU | 使いみち（EKU）{v} に使える証明書かも調べる
    Test-Certificate.User | パソコンではなく、今のユーザーの設定で調べる
    Test-Certificate.Policy | 調べ方の決まりを {v} にする
    Test-Certificate.AllowUntrustedRoot | おおもとの証明書が信頼済みでなくても、正しいとみなす
    Get-Certificate.Template | 証明書のひな形を {v} にする
    Get-Certificate.SubjectName | 証明書のサブジェクト名を {v} にする
    Get-Certificate.Url | 頼むサーバーの場所を {v} にする
    Get-Certificate.Request | 前に頼んで、まだ受け取っていないもの {v} を受け取る
    Suspend-BitLocker.RebootCount | {v} 回再起動したら、保護を再開する（0 なら、Resume-BitLocker を使うまで止めたまま）
    Lock-BitLocker.ForceDismount | 使っているアプリがあっても、ロックする
    Remove-BitLockerKeyProtector,Backup-BitLockerKeyProtector,BackupToAAD-BitLockerKeyProtector.KeyProtectorId | ロックの外し方の ID を {v} にする（Get-BitLockerVolume の KeyProtector で分かる）
    Unlock-BitLocker.AdAccountOrGroup | ドメインの、自分のユーザーで外す
    Add-BitLockerKeyProtector.Service | このパソコンのサービスのアカウントで開けられるようにする
    Get-DiskImage.DevicePath | イメージの、機器としての場所を {v} にする
    Get-DiskImage.Volume | ボリューム {v} のもとのファイルにする
    Add-PartitionAccessPath,Remove-PartitionAccessPath.AccessPath | ドライブ文字（"E:"）やフォルダーを {v} にする
    Add-PartitionAccessPath.AssignDriveLetter | 空いているドライブ文字を、自動で割り当てる
    New-Volume.AccessPath | ドライブ文字（"E:"）や、つなぐフォルダーを {v} にする
    New-Volume.FriendlyName | ボリュームの名前を {v} にする
    New-Volume.DriveLetter | 割り当てるドライブ文字を {v} にする
    New-Volume.StoragePool | 記憶域プール {v} に作る
    New-Volume.Disk | ディスク {v} に作る
    New-Volume.DiskPath | 作るディスクの場所を {v} にする
    New-Volume.DiskUniqueId | 作るディスクの内部の番号を {v} にする
    New-Volume,Get-SupportedClusterSizes.FileSystem | ファイルシステムを {v} にする
    New-Volume,New-VirtualDisk.AllocationUnitSize | 書き込みの単位を {v} バイトにする
    New-Volume,Add-PhysicalDisk,Remove-PhysicalDisk,New-VirtualDisk.StoragePoolFriendlyName | 記憶域プールを、表示用の名前 {v} で選ぶ
    New-Volume,Add-PhysicalDisk,Remove-PhysicalDisk,New-VirtualDisk.StoragePoolName | 記憶域プールを、名前 {v} で選ぶ
    New-Volume,Add-PhysicalDisk,Remove-PhysicalDisk,New-VirtualDisk.StoragePoolUniqueId | 記憶域プールを、内部の番号 {v} で選ぶ
    New-Volume,New-VirtualDisk.ResiliencySettingName | データの守り方を {v} にする（Simple は守りなし、Mirror は写しを持つ、Parity は計算で直せる）
    New-Volume,New-VirtualDisk.ProvisioningType | 容量の取り方を {v} にする（Thin は使った分だけ、Fixed ははじめに全部）
    New-Volume,New-VirtualDisk.PhysicalDiskRedundancy | 物理ディスクが {v} 台壊れても、データが残るようにする
    New-Volume,New-VirtualDisk.NumberOfDataCopies | データを {v} 個ずつ持つ
    New-Volume,New-VirtualDisk.NumberOfColumns | 書き込みを {v} 台のディスクに分ける
    New-Volume,New-VirtualDisk.UseMaximumSize | 作れる、いちばん大きな大きさにする
    New-Volume,New-VirtualDisk.MediaType | 使うディスクの種類（SSD か HDD か）を {v} にする
    Set-PhysicalDisk.MediaType | ディスクの種類（SSD か HDD か）を {v} として扱う
    New-Volume,New-VirtualDisk.WriteCacheSize | 書き込みを一時的にためる所の大きさを {v} にする
    Set-PhysicalDisk,Add-PhysicalDisk.Usage | ディスクの使い道を {v} にする（HotSpare は予備、Retired は使うのをやめる）
    New-StoragePool,Add-PhysicalDisk,Remove-PhysicalDisk.PhysicalDisks | 物理ディスクを {v}（Get-PhysicalDisk の結果）にする
    New-VirtualDisk.PhysicalDisksToUse | 使う物理ディスクを {v}（Get-PhysicalDisk の結果）にする
    Add-PhysicalDisk,Remove-PhysicalDisk.StoragePool | 記憶域プールを {v} にする
    Add-PhysicalDisk,Remove-PhysicalDisk.VirtualDisk | 仮想ディスクを {v} にする
    Add-PhysicalDisk,Remove-PhysicalDisk.VirtualDiskFriendlyName | 仮想ディスクを、表示用の名前 {v} で選ぶ
    New-StoragePool.StorageSubSystemFriendlyName | 作る先の記憶域のシステムを、表示用の名前 {v} で選ぶ
    New-StoragePool.StorageSubSystemName | 作る先の記憶域のシステムを、名前 {v} で選ぶ
    New-StoragePool.StorageSubSystemUniqueId | 作る先の記憶域のシステムを、内部の番号 {v} で選ぶ
    Set-PhysicalDisk.NewFriendlyName | 新しい表示用の名前を {v} にする
    Get-StoragePool.IsPrimordial | まだどのプールにも入れていないディスクの集まりかが {v} のものにする
    Get-StorageJob.JobState | 処理の状態が {v} のものにする
    Get-StoragePool,Remove-StoragePool,Optimize-StoragePool,Set-PhysicalDisk,Reset-PhysicalDisk,Enable-PhysicalDiskIdentification,Disable-PhysicalDiskIdentification,Remove-VirtualDisk,Resize-VirtualDisk,Repair-VirtualDisk,Connect-VirtualDisk,Disconnect-VirtualDisk,Update-Disk.FriendlyName | 表示用の名前が {v} のものを対象にする
    Get-StorageReliabilityCounter,Reset-StorageReliabilityCounter.PhysicalDisk | 物理ディスクを {v} にする
    New-ScriptFileInfo,Update-ScriptFileInfo,New-PSScriptFileInfo,Update-PSScriptFileInfo.RequiredModules | スクリプトに必要なモジュールを {v} にする
    New-ScriptFileInfo,Update-ScriptFileInfo,New-PSScriptFileInfo,Update-PSScriptFileInfo.ExternalModuleDependencies | 自動では入らない、必要なモジュールを {v} にする
    New-ScriptFileInfo,Update-ScriptFileInfo,New-PSScriptFileInfo,Update-PSScriptFileInfo.RequiredScripts | 必要なほかのスクリプトを {v} にする
    New-ScriptFileInfo,Update-ScriptFileInfo,New-PSScriptFileInfo,Update-PSScriptFileInfo.ExternalScriptDependencies | 自動では入らない、必要なほかのスクリプトを {v} にする
    New-ScriptFileInfo,Update-ScriptFileInfo,New-PSScriptFileInfo,Update-PSScriptFileInfo.Tags | 検索のためのタグを {v} にする
    New-PSScriptFileInfo,Update-PSScriptFileInfo.PrivateData | スクリプトに付けておくデータを {v} にする
    Update-PSScriptFileInfo.RemoveSignature | 付いている署名を外す
    Update-PSModuleManifest.Prerelease | 正式な公開の前の版だと分かる文字（beta など）を {v} にする
    Find-Command,Find-DscResource.ModuleName | モジュールを {v} にする
    Publish-Script,Publish-PSResource.Repository | 公開先を {v} にする
    Publish-PSResource.ApiKey | 公開先の API キーを {v} にする
    Publish-PSResource.SkipDependenciesCheck | 必要なほかのモジュールが公開先にあるかを確かめない
    Publish-PSResource,Compress-PSResource.SkipModuleManifestValidate | モジュールの説明ファイルが正しいかを確かめない
    Publish-PSResource.DestinationPath | 作った公開用のファイル（.nupkg）を {v} にも置く
    Compress-PSResource.DestinationPath | 作ったファイルを置くフォルダーを {v} にする
    Publish-PSResource.NupkgPath | もう作ってある公開用のファイル（.nupkg）の {v} を公開する
    Save-PSResource.AsNupkg | 展開せずに、もとのファイル（.nupkg）のまま保存する
    Save-PSResource.IncludeXml | 版などの情報のファイルも保存する
    Save-PSResource.Quiet | 進み具合を出さない
    Save-PSResource.SkipDependencyCheck | 必要なほかのモジュールは、保存しない
    Save-PSResource.AuthenticodeCheck | 署名を確かめてから保存する
    Set-PSResourceRepository.Uri | 取得先の場所を {v} にする
    Set-PackageSource.NewLocation | 新しい取得先の場所を {v} にする
    Set-PackageSource,Unregister-PackageSource.ProviderName | パッケージを管理するしくみを {v} にする
    Find-PackageProvider.Source | 探す所を {v} にする
    Find-PackageProvider.IncludeDependencies | 必要なほかのものも出す
    Unregister-PackageSource.Source | 外す取得先を {v} にする
    Get-AppxPackageManifest,Move-AppxPackage.Package | アプリのパッケージの名前を {v} にする
    Get-AppxPackageManifest.User | ユーザー {v} に入っているアプリにする
    Get-AppxLog.ActivityId | 処理の番号が {v} の記録にする
    Get-AppxLog.All | すべての記録を出す
    Get-AppxVolume.Path | ドライブを {v} にする
    Get-AppxVolume.Online | 今使えるものだけにする
    Get-AppxVolume.Offline | 今は使えないものだけにする
    Move-AppxPackage.Volume | 移す先のドライブを {v} にする
    Set-AppxDefaultVolume.Volume | ドライブを {v} にする
    Set-Printer.Comment | コメントを {v} にする
    Set-Printer.Datatype | 印刷データの形式を {v} にする
    Set-Printer.DriverName | ドライバーを {v} にする
    Set-Printer.UntilTime | 使える時間の終わりを、0 時からの {v} 分後にする
    Set-Printer.PermissionSDDL | アクセス権を、SDDL の {v} で決める
    Set-Printer.PortName | ポートを {v} にする
    Set-Printer.PrintProcessor | 印刷データの処理のしかた（プリントプロセッサ）を {v} にする
    Set-Printer.RenderingMode | 印刷データを作る側を {v} にする（SSR はサーバー、CSR は印刷する側）
    Set-Printer.SeparatorPageFile | 印刷の間にはさむ仕切りのページを {v} にする
    Set-Printer.ShareName | 共有する名前を {v} にする
    Set-Printer.BranchOfficeOfflineLogSizeMB | 支社から直接印刷するときの記録を {v} MB までにする
    Set-Printer.WorkflowPolicy | 印刷の前後にアプリを動かすかを {v} にする
    Update-ModuleManifest.NestedModules | 一緒に読み込むモジュールを {v} にする
    Update-ModuleManifest.RootModule | 中心になるファイルを {v} にする
    Update-ModuleManifest.ModuleVersion | モジュールの版を {v} にする
    Update-ModuleManifest.CompatiblePSEditions | 使える PowerShell の種類を {v} にする（Desktop は 5.1、Core は 7）
    Update-ModuleManifest.ClrVersion | 必要な CLR（.NET の実行環境）の版を {v} 以上にする
    Update-ModuleManifest.DotNetFrameworkVersion | 必要な .NET Framework の版を {v} 以上にする
    Update-ModuleManifest.PowerShellHostName | 使える PowerShell の画面のプログラムを {v} にする
    Update-ModuleManifest.PowerShellHostVersion | 使える PowerShell の画面のプログラムの版を {v} 以上にする
    Update-ModuleManifest.RequiredModules | 先に読み込んでおく必要のあるモジュールを {v} にする
    Update-ModuleManifest.RequiredAssemblies | 必要なアセンブリを {v} にする
    Update-ModuleManifest.FileList | 含まれるファイルの一覧を {v} にする
    Update-ModuleManifest.ModuleList | 含まれるモジュールの一覧を {v} にする
    Update-ModuleManifest.FunctionsToExport | 外から使える関数を {v} にする
    Update-ModuleManifest.AliasesToExport | 外から使える別名を {v} にする
    Update-ModuleManifest.VariablesToExport | 外から使える変数を {v} にする
    Update-ModuleManifest.CmdletsToExport | 外から使えるコマンドレットを {v} にする
    Update-ModuleManifest.DscResourcesToExport | 外から使える DSC のリソースを {v} にする
    Update-ModuleManifest.PrivateData | モジュールに渡すデータを {v} にする
    Update-ModuleManifest.Tags | 検索のためのタグを {v} にする
    Update-ModuleManifest.HelpInfoUri | ヘルプの更新元を {v} にする
    Update-ModuleManifest.DefaultCommandPrefix | コマンドの名詞の前に付ける文字を {v} にする
    Update-ModuleManifest.ExternalModuleDependencies | 自動では入らない、必要なモジュールを {v} にする
    Update-PSModuleManifest.NestedModules | 一緒に読み込むモジュールを {v} にする
    Update-PSModuleManifest.RootModule | 中心になるファイルを {v} にする
    Update-PSModuleManifest.ModuleVersion | モジュールの版を {v} にする
    Update-PSModuleManifest.CompatiblePSEditions | 使える PowerShell の種類を {v} にする（Desktop は 5.1、Core は 7）
    Update-PSModuleManifest.ClrVersion | 必要な CLR（.NET の実行環境）の版を {v} 以上にする
    Update-PSModuleManifest.DotNetFrameworkVersion | 必要な .NET Framework の版を {v} 以上にする
    Update-PSModuleManifest.PowerShellHostName | 使える PowerShell の画面のプログラムを {v} にする
    Update-PSModuleManifest.PowerShellHostVersion | 使える PowerShell の画面のプログラムの版を {v} 以上にする
    Update-PSModuleManifest.RequiredModules | 先に読み込んでおく必要のあるモジュールを {v} にする
    Update-PSModuleManifest.RequiredAssemblies | 必要なアセンブリを {v} にする
    Update-PSModuleManifest.FileList | 含まれるファイルの一覧を {v} にする
    Update-PSModuleManifest.ModuleList | 含まれるモジュールの一覧を {v} にする
    Update-PSModuleManifest.FunctionsToExport | 外から使える関数を {v} にする
    Update-PSModuleManifest.AliasesToExport | 外から使える別名を {v} にする
    Update-PSModuleManifest.VariablesToExport | 外から使える変数を {v} にする
    Update-PSModuleManifest.CmdletsToExport | 外から使えるコマンドレットを {v} にする
    Update-PSModuleManifest.DscResourcesToExport | 外から使える DSC のリソースを {v} にする
    Update-PSModuleManifest.Tags | 検索のためのタグを {v} にする
    Update-PSModuleManifest.HelpInfoUri | ヘルプの更新元を {v} にする
    Update-PSModuleManifest.DefaultCommandPrefix | コマンドの名詞の前に付ける文字を {v} にする
    Update-PSModuleManifest.ExternalModuleDependencies | 自動では入らない、必要なモジュールを {v} にする
    Update-PSModuleManifest.RequireLicenseAcceptance | 入れるときに、使用許諾への同意を求める
    Update-PSModuleManifest.PrivateData | モジュールに渡すデータを {v} にする
    Set-BitsTransfer.HttpMethod | HTTP の要求の種類を {v} にする
    Set-BitsTransfer.RetryInterval | 失敗したら、{v} 秒あけてやり直す
    Set-BitsTransfer.RetryTimeout | {v} 秒続けて失敗したら、あきらめる
    Set-BitsTransfer.TransferPolicy | 従量制の回線などで送り受けしてよいかを {v} にする
    Set-BitsTransfer.UseStoredCredential | 保存してある認証の情報を使う相手を {v} にする
    Set-BitsTransfer.ProxyUsage | プロキシの決め方を {v} にする
    Set-BitsTransfer.ProxyList | 使うプロキシの一覧を {v} にする
    Set-BitsTransfer.ProxyBypass | プロキシを使わない宛先を {v} にする
    New-SmbGlobalMapping.RequireIntegrity | 改ざんを防ぐ署名を必須にするかを {v} にする
    New-SmbGlobalMapping.RequirePrivacy | 暗号化を必須にするかを {v} にする
    New-SmbGlobalMapping.UseWriteThrough | 書き込みを、ためずにすぐ書き込むかを {v} にする
    Copy-NetFirewallRule.Owner | 規則の持ち主を {v}（SID）にする
    Rename-NetFirewallRule.Owner | 規則の持ち主を {v}（SID）にする
    Set-NetFirewallApplicationFilter.Package | ストアアプリの SID が {v} の通信に当てはめる
    Close-SmbSession.SessionId | 接続の番号を {v} にする
    Publish-Script.NuGetApiKey | 公開先の API キーを {v} にする
    Get-StoragePool.Usage | 使い道が {v} のものにする
    Get-NetFirewallAddressFilter.AssociatedNetIPsecMainModeRule | IPsec のメインモードの規則 {v} に付いているものにする
    Save-Script,Save-PSResource.Path | 保存するフォルダーを {v} にする
    Publish-Script,Publish-PSResource,Compress-PSResource.Path | もとのファイルやフォルダーを {v} にする
    New-ScriptFileInfo,Update-ScriptFileInfo,Test-ScriptFileInfo,New-PSScriptFileInfo,Update-PSScriptFileInfo,Test-PSScriptFileInfo,Get-PSScriptFileInfo.Path | スクリプトのファイルを {v} にする
    Add-PrinterPort.LprByteCounting | LPR で送る前に、データの大きさを数える
    Add-WindowsCapability.Recipe | レシピ（Recipe）として {v} を渡す（公式の説明には、中身の説明がない）
    Add-WindowsDriver.BasicDriverObject | 入れるドライバーを {v}（Get-WindowsDriver の一覧の 1 つ）にする
    Add-WindowsDriver.AdvancedDriverObject | 入れるドライバーを {v}（Get-WindowsDriver -Driver の結果）にする
    New-WindowsImage,Add-WindowsImage,Expand-WindowsImage.NoRpFix | リンク（再解析ポイント）の行き先を直すのをやめる
    New-WindowsImage,Add-WindowsImage,Expand-WindowsImage,Export-WindowsImage.WIMBoot | WIMBoot（イメージから直に動かす、Windows 8.1 だけのしくみ）の形にする
    Expand-WindowsImage.ConfirmTrustedFile | 信頼できるイメージかを確かめる（Windows PE だけ）
    Set-SmbServerConfiguration.AnnounceComment | ネットワークの一覧に出す、このパソコンの説明を {v} にする
    Set-SmbServerConfiguration.AsynchronousCredits | 1 つの接続で、終わるのを待たずに受け付ける要求の数を、{v} までにする
    Set-SmbServerConfiguration.CachedOpenLimit | 閉じたあとも、開いたまま取っておくファイルの数を、{v} までにする
    Set-SmbServerConfiguration.DurableHandleV2TimeoutInSeconds | 接続が切れたとき、開いていたファイルを {v} 秒の間、開いたままにしておく
    Set-SmbServerConfiguration.EnableAuthenticateUserSharing | 認証したユーザーでの共有（authenticate user sharing）を使うかを {v} にする
    Set-SmbServerConfiguration.EnableDownlevelTimewarp | 古い版の SMB の相手にも、以前のバージョンのファイルを見せるかを {v} にする
    Set-SmbServerConfiguration.EnableForcedLogoff | 使ってよい時間を過ぎたユーザーの接続を、切るかを {v} にする
    Set-SmbServerConfiguration.EnableLeasing | 相手が、ファイルの中身を手元にためておくしくみ（リース）を使えるようにするかを {v} にする
    Set-SmbServerConfiguration.EnableOplocks | 相手が、ファイルの中身を手元にためておく、古くからのしくみ（oplock）を使えるようにするかを {v} にする
    Set-SmbServerConfiguration.EnableStrictNameChecking | このパソコンの名前ではない名前でつないできた相手を、断るかを {v} にする
    Set-SmbServerConfiguration.IrpStackSize | 要求を処理するときに使う場所（IRP スタック）の大きさを {v} にする
    Set-SmbServerConfiguration.KeepAliveTime | つながっているかを確かめる間隔を {v} にする
    Set-SmbServerConfiguration.MaxChannelPerSession | 1 つのセッションで使う接続の数を、{v} までにする
    Set-SmbServerConfiguration.MaxMpxCount | 1 つの相手から、同時に受け付ける要求の数を、{v} までにする
    Set-SmbServerConfiguration.MaxSessionPerConnection | 1 つの接続で使えるセッションの数を、{v} までにする
    Set-SmbServerConfiguration.MaxThreadsPerQueue | 要求の列 1 つを処理するスレッドの数を、{v} までにする
    Set-SmbServerConfiguration.MaxWorkItems | 要求を受け取る場所（ワークアイテム）の数を、{v} までにする
    Set-SmbServerConfiguration.NullSessionPipes | 名前もパスワードもない相手が使える、名前付きパイプを {v} にする（安全ではない）
    Set-SmbServerConfiguration.NullSessionShares | 名前もパスワードもない相手が使える、共有を {v} にする（安全ではない）
    Set-SmbServerConfiguration.OplockBreakWait | 手元にためるのをやめるよう頼んだ相手の返事を、{v} 秒まで待つ
    Set-SmbServerConfiguration.PendingClientTimeoutInSeconds | つないだまま認証が終わらない相手を、{v} 秒まで待つ
    Set-SmbServerConfiguration.Smb2CreditsMax | 相手が同時に送ってよい要求の数を、多くても {v} にする
    Set-SmbServerConfiguration.Smb2CreditsMin | 相手が同時に送ってよい要求の数を、少なくとも {v} にする
    Set-SmbServerConfiguration.SmbServerNameHardeningLevel | 相手がつなごうとした先の名前（SPN）を確かめる強さを {v} にする（0 は確かめない、1 は送られてきたら確かめる、2 は必ず確かめる）
    Set-SmbServerConfiguration.TreatHostAsStableStorage | ディスクに書き終わる前でも、保存できたとみなすかを {v} にする（急に電源が切れると、消えることがある）
    Set-SmbServerConfiguration.ValidateAliasNotCircular | サーバーの別名を作るとき、別名がぐるぐる回っていないかを確かめるかを {v} にする
    Set-SmbServerConfiguration.ValidateShareScope | 共有を作るとき、置き場所の名前（スコープ）があるかを確かめるかを {v} にする
    Set-SmbServerConfiguration.ValidateShareScopeNotAliased | 共有を作るとき、置き場所の名前（スコープ）が別名ではないかを確かめるかを {v} にする
    Set-SmbServerConfiguration.ValidateTargetName | サーバーの別名を作るとき、指している先があるかを確かめるかを {v} にする
    Set-SmbClientConfiguration.ConnectionCountPerRssNetworkInterface | RSS（受け取る処理を CPU に分けるしくみ）を使えるアダプター 1 つで使う接続の数を {v} にする
    Set-SmbClientConfiguration.DirectoryCacheEntriesMax | 手元に覚えておくフォルダーの一覧の数を、{v} までにする
    Set-SmbClientConfiguration.DirectoryCacheEntrySizeMax | 手元に覚えておくフォルダーの一覧 1 つの大きさを、{v} までにする
    Set-SmbClientConfiguration.DirectoryCacheLifetime | フォルダーの一覧を、手元に {v} 秒の間、覚えておく
    Set-SmbClientConfiguration.DormantFileLimit | アプリが閉じたあとも、開いたまま取っておくファイルの数を、{v} までにする
    Set-SmbClientConfiguration.EnableBandwidthThrottling | 遅れの大きい回線で、送り受けの量を抑えるかを {v} にする
    Set-SmbClientConfiguration.EnableByteRangeLockingOnReadOnlyFiles | 読み取り専用で開いたファイルでも、一部だけのロックを使えるようにするかを {v} にする
    Set-SmbClientConfiguration.EnableLargeMtu | 1 回に送り受けする量を大きくするかを {v} にする
    Set-SmbClientConfiguration.EnableLoadBalanceScaleOut | 何台かで動くファイルサーバー（スケールアウト）への接続を、分けるかを {v} にする
    Set-SmbClientConfiguration.ExtendedSessionTimeout | 時間のかかる要求の返事を、{v} 秒まで待つ
    Set-SmbClientConfiguration.FileInfoCacheEntriesMax | 手元に覚えておくファイルの情報の数を、{v} までにする
    Set-SmbClientConfiguration.FileInfoCacheLifetime | ファイルの情報を、手元に {v} 秒の間、覚えておく
    Set-SmbClientConfiguration.FileNotFoundCacheEntriesMax | 「ファイルがない」と覚えておく数を、{v} までにする
    Set-SmbClientConfiguration.FileNotFoundCacheLifetime | 「ファイルがない」ことを、手元に {v} 秒の間、覚えておく
    Set-SmbClientConfiguration.KeepConn | 使わないまま {v} 秒たった接続を切る
    Set-SmbClientConfiguration.MaxCmds | 返事を待たずに送る要求の数を、{v} までにする
    Set-SmbClientConfiguration.MaximumConnectionCountPerServer | 1 台のサーバーにつなぐ接続の数を、{v} までにする
    Set-SmbClientConfiguration.OplocksDisabled | ファイルの中身を手元にためておくしくみ（oplock）を、使わないかを {v} にする
    Set-SmbClientConfiguration.SessionTimeout | サーバーの返事を、{v} 秒まで待つ
    Set-SmbClientConfiguration.UseOpportunisticLocking | ファイルの中身を手元にためておくしくみ（oplock）を使うかを {v} にする
    Set-SmbClientConfiguration.WindowSizeThreshold | いくつかの接続を同時に使いはじめる、送り受けの量の目安を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.ArpOffload | パソコンが眠っている間、アドレスの問い合わせ（ARP）に、アダプターが代わりに答える機能を対象にする
    Set-NetAdapterPowerManagement.ArpOffload | パソコンが眠っている間、アドレスの問い合わせ（ARP）に、アダプターが代わりに答える機能を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.NSOffload | パソコンが眠っている間、IPv6 のアドレスの問い合わせ（NS）に、アダプターが代わりに答える機能を対象にする
    Set-NetAdapterPowerManagement.NSOffload | パソコンが眠っている間、IPv6 のアドレスの問い合わせ（NS）に、アダプターが代わりに答える機能を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.RsnRekeyOffload | パソコンが眠っている間、無線 LAN の暗号のかぎの更新を、アダプターが代わりにする機能を対象にする
    Set-NetAdapterPowerManagement.RsnRekeyOffload | パソコンが眠っている間、無線 LAN の暗号のかぎの更新を、アダプターが代わりにする機能を {v} にする
    Enable-NetAdapterPowerManagement,Disable-NetAdapterPowerManagement.D0PacketCoalescing | 届いた通信をまとめて知らせて、CPU を起こす回数を減らす機能を対象にする
    Set-NetAdapterPowerManagement.D0PacketCoalescing | 届いた通信をまとめて知らせて、CPU を起こす回数を減らす機能を {v} にする
    Copy-NetFirewallRule.NewGPOSession | コピー先を、読み込んであるグループポリシー {v}（Open-NetGPO の結果）にする
    Set-VpnConnection.ThirdPartyVpn | Windows のものではない、アプリの VPN の設定を変える
    Get-Certificate.ConnectionBroker | リモートデスクトップの接続ブローカーを {v} にする
    New-Volume,New-VirtualDisk.NumberOfGroups | データを分けて置く組の数を {v} にする
    New-Volume,New-VirtualDisk.StorageFaultDomainsToUse | 使う物理ディスクやサーバーなどを {v}（Get-StorageFaultDomain の結果）にする
    New-Volume.StorageFaultDomainsToUseFriendlyNames | 使う物理ディスクやサーバーなどを、名前 {v} で選ぶ
    New-Volume,New-VirtualDisk.StorageTiers | 使う階層（速いディスクと大きいディスクを分けたもの）を {v}（Get-StorageTier の結果）にする
    New-Volume.StorageTierFriendlyNames | 使う階層（速いディスクと大きいディスクを分けたもの）を、名前 {v} で選ぶ
    New-Volume,New-VirtualDisk.StorageTierSizes | 階層ごとの大きさを、順に {v} にする
    New-Volume.ReadCacheSize | 読み取りのキャッシュの大きさを {v} にする
    New-VirtualDisk.ReadCacheSize | 読み取りのキャッシュの大きさを {v} にする（今は使えない）
    Get-StoragePool.ResiliencySetting | 壊れたときの備え方の設定 {v}（Get-ResiliencySetting の結果）があるものにする
    New-StoragePool,New-VirtualDisk.Usage | 使い道を {v} にする
    New-StoragePool.ProvisioningTypeDefault | 中に作る仮想ディスクの、書かなかったときの容量の取り方を {v} にする（Thin は使った分だけ、Fixed ははじめに全部）
    New-StoragePool.MediaTypeDefault | 中のディスクの、書かなかったときの種類を {v} にする
    New-StoragePool.EnclosureAwareDefault | 書かなかったときに、データの写しを、別のディスクの箱（エンクロージャ）に分けて置くかを {v} にする
    New-StoragePool.FaultDomainAwarenessDefault | 書かなかったときに、どの単位で壊れても大丈夫にするかを {v} にする
    New-StoragePool.ResiliencySettingNameDefault | 書かなかったときの、壊れたときの備え方を {v} にする（Mirror は写しを持つ、Parity は計算で戻せるようにする、Simple は備えなし）
    New-StoragePool.LogicalSectorSizeDefault | 書かなかったときの、論理セクターの大きさを {v} バイトにする（512 か 4096）
    New-StoragePool.WriteCacheSizeDefault | 書かなかったときの、書き込みのキャッシュの大きさを {v} にする
    New-StoragePool.AutoWriteCacheSize | 書き込みのキャッシュの大きさを、自動で決めるかを {v} にする
    New-VirtualDisk.AutoWriteCacheSize | 書き込みのキャッシュの大きさを、自動で決める
    New-VirtualDisk.IsEnclosureAware | データの写しを、別のディスクの箱（エンクロージャ）に分けて置くかを {v} にする
    New-VirtualDisk.FaultDomainAwareness | どの単位で壊れても大丈夫にするかを {v} にする
    New-VirtualDisk.ColumnIsolation | データを分けて書く列を、どの単位で別々にするかを {v} にする
    New-VirtualDisk.AutoNumberOfColumns | データを分けて書く列の数を、自動で決める
    New-VirtualDisk.Interleave | 1 台のディスクに続けて書く量を {v} バイトにする
    Add-PhysicalDisk,Remove-PhysicalDisk.VirtualDiskName | 対象の仮想ディスクを、内部の名前 {v} で選ぶ
    Add-PhysicalDisk,Remove-PhysicalDisk.VirtualDiskUniqueId | 対象の仮想ディスクを、ID {v} で選ぶ
    Set-PhysicalDisk.StorageEnclosureId | ディスクの入っている箱（エンクロージャ）の ID を {v} にする
    Set-PhysicalDisk.StorageScaleUnitId | ディスクの入っているサーバーのまとまり（スケールユニット）の ID を {v} にする
    Connect-VirtualDisk,Disconnect-VirtualDisk.StorageNodeName | つなぐパソコンを {v} にする
    Update-ModuleManifest.PackageManagementProviders | モジュールに入っている、パッケージの取得元のしくみ（プロバイダー）を {v} にする
    Publish-PSResource.ModulePrefix | 公開先での名前の前に、{v} を付ける
    Add-AppxProvisionedPackage.OptionalPackagePath | 一緒に入れる、追加のパッケージを {v} にする
    Add-AppxProvisionedPackage.CustomDataPath | アプリに渡すデータのファイルを {v} にする（Custom.dat という名前で保存される）
    Add-AppxProvisionedPackage.Regions | アプリを使える国や地域を {v} にする（all はすべて。国の記号は ; で区切る）
    Update-ModuleManifest,Update-PSModuleManifest.Path | モジュールの説明ファイル（.psd1）を {v} にする
  `);

  root.CmdletDict.CHOICES = {
    ActionPreference: { SilentlyContinue: 'メッセージを出さずに続ける', Stop: 'そこで止める（try / catch で受け取れる）', Continue: 'メッセージを出して続ける（ふつうの動き）', Inquire: '続けるかを聞く', Ignore: 'なかったことにして続ける（記録にも残さない）', Suspend: 'いったん止める（ワークフローだけ）', Break: 'デバッガーで止める' },
    ExecutionPolicy: { RemoteSigned: '自分で作ったものは動く。インターネットから入手したものは、署名か、ブロックの解除（Unblock-File）が要る', Unrestricted: 'すべて動く。インターネットから入手したものは、動かす前に聞かれる', Restricted: 'スクリプトを動かせない（1 つずつ打つコマンドは動く）', AllSigned: '自分で作ったものにも、署名が要る', Bypass: '何も聞かれずに、すべて動く', Undefined: 'この範囲の設定を消す（ほかの範囲の設定か、既定が使われる）', Default: 'Restricted と同じ値で、スクリプトを動かせなくなる（公式の説明では、Windows Server だけは RemoteSigned）' },
    e: { UTF8: 'UTF-8（Windows PowerShell 5.1 では BOM という印が付き、PowerShell 7 では付かない）', String: 'UTF-16（Unicode と同じ）', Unknown: 'UTF-16（Unicode と同じ）', utf8BOM: 'UTF-8 で、BOM という印を付ける。Excel で開く CSV に向く（PowerShell 7 だけ）', utf8NoBOM: 'UTF-8 で、BOM という印を付けない（PowerShell 7 だけ）', Default: 'Windows PowerShell 5.1 では Shift_JIS、PowerShell 7 では UTF-8', ansi: 'Windows の昔からの文字コード（日本語では Shift_JIS。PowerShell 7.4 から）', ASCII: '半角の英数字と記号だけ（日本語は ? になる）', Unicode: 'UTF-16', BigEndianUnicode: 'UTF-16（ビッグエンディアン）', UTF32: 'UTF-32', BigEndianUTF32: 'UTF-32（ビッグエンディアン）', OEM: 'コマンドプロンプトの文字コード（日本語では Shift_JIS）', UTF7: 'UTF-7（古い形）', Byte: 'バイトのまま（Windows PowerShell 5.1 だけ）' },
    ItemType: { Directory: 'フォルダー', File: 'ファイル', SymbolicLink: 'シンボリックリンク', Junction: 'ジャンクション（フォルダーへのリンク）', HardLink: 'ハードリンク' },
    PathType: { Leaf: 'ファイル（レジストリのキーには、いつも当てはまらない）', Container: 'フォルダー（レジストリではキー）', Any: 'どちらでも' },
    StartupType: { Automatic: '自動で始まる', AutomaticDelayedStart: '自動で始まる（少し遅れて）', Manual: '自分で始めるか、ほかのサービスやアプリに呼ばれたときに始まる', Disabled: '始められない' },
  };
}(typeof window === 'undefined' ? globalThis : window));
