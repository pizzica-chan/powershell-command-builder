/* コマンドの紹介と、要約の文。書き方は base.js の冒頭 */
(function (root) {
  'use strict';
  const { add } = root.CmdletDict;

  add('file', `
    Get-ChildItem | r | {Path|LiteralPath~受け取った場所:今いる場所} の中にある[Filter: {Filter} に合う][Include: {Include} に合う][Hidden:隠し][Directory&!File:フォルダー][File&!Directory:ファイル][!Directory&!File:ファイルとフォルダー]の[Name:名前だけの]一覧を出す[Force:（隠しファイルも）][Recurse:（中のフォルダーの中も、すべてたどる）][Depth&!Recurse:（中のフォルダーも {Depth} 段までたどる）][Exclude:。{Exclude} は除く] | ファイルとフォルダーの一覧を出す
    Get-Item | r | {Path|LiteralPath~受け取ったもの} の情報を取り出す | ファイルやフォルダーそのものの情報を取り出す
    New-Item | c | [ItemType=Directory:フォルダー ][ItemType=File:ファイル ][ItemType=SymbolicLink:シンボリックリンク ][ItemType=Junction:ジャンクション（フォルダーへのリンク） ][ItemType=HardLink:ハードリンク ][Path:{Path} ][Name&Path:の中に ][Name:{Name} ]を[Value: {Value} を指すように]作る[Force:（途中のフォルダーも作る。同じ名前のファイルは、中身を空にして作り直す）] | ファイルやフォルダーを作る
    Copy-Item | c | {Path|LiteralPath~受け取ったファイル} を[Destination: {Destination} に]コピーする[Recurse:（中のものも、すべて）][ToSession:（別のパソコンへ）][FromSession:（別のパソコンから）] | ファイルやフォルダーをコピーする
    Move-Item | c | {Path|LiteralPath~受け取ったファイル} を[Destination: {Destination} に]移す[Force:（移す先に同じ名前のファイルがあれば、置き換える）] | ファイルやフォルダーを移す
    Remove-Item | c | {Path|LiteralPath~受け取ったもの} [Include:の中の {Include} ]を消す[Recurse:（中のものも、すべて）][Force:（隠しファイルと読み取り専用のファイルも）][Exclude:。{Exclude} は残す] | ファイルやフォルダーを消す
    Rename-Item | c | {Path|LiteralPath~受け取ったファイル} の名前を[NewName: {NewName} に]変える | ファイルやフォルダーの名前を変える
    Set-Item | c | {Path|LiteralPath~受け取ったもの} の値を[Value: {Value} に]変える | 環境変数や別名などの値を変える
    Clear-Item | c | {Path|LiteralPath~受け取ったもの} の中身を空にする（ものは残す） | 環境変数や変数などの中身を空にする
    Invoke-Item | m | {Path|LiteralPath~受け取ったファイル} を、決まっているアプリで開く | ファイルを、決まっているアプリで開く
    Test-Path | r | {Path|LiteralPath~受け取った場所} が[PathType=Leaf:ファイルとして][PathType=Container:フォルダーとして]あるかを調べる[IsValid:（あるかではなく、場所の書き方が正しいかを見る）] | ファイルやフォルダーがあるかを調べる
    Resolve-Path | r | {Path|LiteralPath~受け取った場所} を、絶対パスにする[Relative:のではなく、今いる場所からの相対パスにする] | 場所を、絶対パスにする
    Convert-Path | r | {Path|LiteralPath~受け取った場所} を、Windows での場所の文字列にする | PowerShell での場所を、Windows での場所にする
    Join-Path | r | {Path~受け取った場所} と {ChildPath} [AdditionalChildPath:と {AdditionalChildPath} ]をつないで、1 つの場所にする | フォルダーとファイルの名前をつないで、1 つの場所にする
    Split-Path | r | {Path|LiteralPath~受け取った場所} の[Leaf:ファイル名の部分][LeafBase:拡張子を除いたファイル名][Extension:拡張子][Qualifier:ドライブの部分][NoQualifier:ドライブより後ろ][!Leaf&!LeafBase&!Extension&!Qualifier&!NoQualifier&!IsAbsolute:親のフォルダー][IsAbsolute:書き方が、ドライブからの場所か]を取り出す | 場所の文字列から、フォルダーやファイル名の部分を取り出す
    Get-ItemProperty | r | {Path|LiteralPath~受け取ったもの} の[Name: {Name} の]値を取り出す | レジストリの値や、ファイルの属性を取り出す
    Get-ItemPropertyValue | r | {Path|LiteralPath~受け取ったもの} の {Name} の値だけを取り出す | レジストリの値などを、値だけで取り出す
    Set-ItemProperty | c | {Path|LiteralPath~受け取ったもの} の {Name} を[Value: {Value} に]変える | レジストリの値や、ファイルの属性を変える
    New-ItemProperty | c | {Path|LiteralPath} に、値 {Name} [Value:（{Value}）]を作る | レジストリに新しい値を作る
    Remove-ItemProperty | c | {Path|LiteralPath~受け取ったもの} の値 {Name} を消す | レジストリの値などを消す
    Clear-ItemProperty | c | {Path|LiteralPath~受け取ったもの} の値 {Name} を空にする | レジストリの値などを空にする
    Rename-ItemProperty | c | {Path|LiteralPath} の値 {Name} の名前を {NewName} に変える | レジストリの値の名前を変える
    Copy-ItemProperty | c | {Path|LiteralPath~受け取ったもの} の値 {Name} を {Destination} にコピーする | レジストリの値などをコピーする
    Move-ItemProperty | c | {Path|LiteralPath~受け取ったもの} の値 {Name} を {Destination} に移す | レジストリの値などを移す
    Get-Location | r | 今いる場所を出す
    Set-Location | s | 今いる場所を {Path|LiteralPath~受け取った場所:ホームフォルダー} に移す | 今いる場所を移す
    Push-Location | s | 今いる場所を記録して[Path|LiteralPath:、{Path|LiteralPath} に移る][!Path&!LiteralPath:おく] | 今いる場所を記録してから移動する
    Pop-Location | s | Push-Location で記録した場所に戻る
    Compress-Archive | c | {Path|LiteralPath~受け取ったファイル} を {DestinationPath} に zip で圧縮する[Update:（もうある zip に、足すか入れ替える）][Force:（同じ名前の zip があれば上書きする）] | ファイルを zip に圧縮する
    Expand-Archive | c | {Path|LiteralPath~受け取った zip} を {DestinationPath:今いる場所} に展開する[Force:（同じ名前のファイルは上書きする）] | zip を展開する
    Get-FileHash | r | {Path|LiteralPath~受け取ったファイル} のハッシュ値（{Algorithm:SHA256}）を計算する | ファイルのハッシュ値を計算する
    Unblock-File | c | {Path|LiteralPath~受け取ったファイル} の「インターネットから入手した」印を外して、動かせるようにする | ダウンロードしたファイルのブロックを外す
    Get-PSDrive | r | [Name|LiteralName:ドライブ {Name|LiteralName} の情報][!Name&!LiteralName:使えるドライブ（C: や、環境変数の Env: など）の一覧]を出す | 使えるドライブの一覧を出す
    New-PSDrive | m | {Name} という名前のドライブを、{Root} につなぐ[Persist:（Windows のネットワークドライブとして残る）] | ドライブを作って、共有フォルダーなどにつなぐ
    Remove-PSDrive | m | ドライブ {Name|LiteralName~受け取ったもの} を外す | ドライブを外す
    New-TemporaryFile | c | 一時ファイルを新しく作る
  `);

  add('content', `
    Get-Content | r | {Path|LiteralPath~受け取ったファイル} の中身を[TotalCount:、はじめの {TotalCount} 行だけ][Tail:、終わりの {Tail} 行だけ][Raw:、1 つの文字列として]読む[Wait:（そのまま待ち、書き足された分も出し続ける）] | ファイルの中身を読む
    Set-Content | c | {Path|LiteralPath} に {Value~受け取ったもの} を書き込む（もとの中身は消える） | ファイルに書き込む（もとの中身は消える）
    Add-Content | c | {Path|LiteralPath} の終わりに {Value~受け取ったもの} を書き足す | ファイルの終わりに書き足す
    Clear-Content | c | {Path|LiteralPath~受け取ったファイル} の中身を空にする（ファイルは残す） | ファイルの中身を空にする
    Out-File | c | {InputObject~受け取ったもの} を {FilePath|LiteralPath} に[Append:書き足す][!Append:書き込む（もとの中身は消える）] | 画面に出す形のまま、ファイルに書き込む
    Select-String | r | {Path|LiteralPath|InputObject~受け取ったもの} から[NotMatch:、{Pattern} に合わない行][!NotMatch: {Pattern} に合う行]を探す[SimpleMatch:（正規表現ではなく、書いた文字のまま探す）][AllMatches:（1 行に何度あっても、すべて）][List:（ファイルごとに、はじめの 1 つだけ）] | ファイルの中や、受け取った文字から、合う行を探す
    Import-Csv | r | {Path|LiteralPath~受け取ったファイル} を CSV として読み、1 行ずつデータにする[Delimiter:（区切りは {Delimiter}）] | CSV ファイルを読む
    Export-Csv | c | {InputObject~受け取ったもの} を CSV にして {Path|LiteralPath} に[Append:書き足す][!Append:書き込む][Delimiter:（区切りは {Delimiter}）] | CSV ファイルに書き込む
    ConvertFrom-Csv | r | {InputObject~受け取った文字} を CSV として読み、データにする | CSV の文字を、データにする
    ConvertTo-Csv | r | {InputObject~受け取ったもの} を CSV の文字にする | データを CSV の文字にする
    ConvertFrom-Json | r | {InputObject~受け取った文字} を JSON として読み、データにする[AsHashtable:（ハッシュテーブルで返す）] | JSON の文字を、データにする
    ConvertTo-Json | r | {InputObject~受け取ったもの} を JSON の文字にする[Depth:（入れ子は {Depth} 段まで）][Compress:（改行を入れない）] | データを JSON の文字にする
    Test-Json | r | {Json~受け取った文字} が、JSON として正しいかを調べる | JSON として正しいかを調べる
    ConvertTo-Html | r | {InputObject~受け取ったもの} を HTML の表にする | データを HTML の表にする
    ConvertTo-Xml | r | {InputObject~受け取ったもの} を XML にする | データを XML にする
    Select-Xml | r | {Path|LiteralPath|Xml|Content~受け取ったもの} の XML から、{XPath} に合う所を探す | XML の中を探す
    Export-Clixml | c | {InputObject~受け取ったもの} を、型ごと {Path|LiteralPath} に保存する（Import-Clixml で戻せる） | データを、型ごとファイルに保存する
    Import-Clixml | r | {Path|LiteralPath~受け取ったファイル} から、Export-Clixml で保存したデータを読む | Export-Clixml で保存したデータを読む
    ConvertFrom-StringData | r | {StringData~受け取った文字} の「名前=値」の行を、ハッシュテーブルにする | 「名前=値」の行を、ハッシュテーブルにする
    Import-PowerShellDataFile | r | {Path|LiteralPath~受け取ったファイル} の .psd1 を読む | 設定などを書いた .psd1 を読む
    Get-Clipboard | r | クリップボードの中身を取り出す
    Set-Clipboard | c | {Value|Path|LiteralPath~受け取ったもの} をクリップボードに入れる | クリップボードに入れる
    Format-Hex | r | {Path|LiteralPath|InputObject~受け取ったもの} の中身を 16 進数で出す | 中身を 16 進数で出す
    Compare-Object | r | {ReferenceObject} と {DifferenceObject~受け取ったもの} を[Property:、{Property} で]比べて、違う所を出す[IncludeEqual:（同じものも出す）][ExcludeDifferent:（違うものは出さない）] | 2 つの一覧を比べる
  `);

  add('object', `
    Where-Object | r | 受け取ったものから、[FilterScript:{FilterScript} もの]だけを残す | 条件に合うものだけを残す
    ForEach-Object | i | 受け取ったものを 1 つずつ[Parallel:、同時に][MemberName:、{MemberName} にする][!MemberName:処理する] | 1 つずつ処理する
    Select-Object | r | {InputObject~受け取ったもの}[Property|ExpandProperty&First:のはじめの {First} 個][Property|ExpandProperty&Last:の終わりの {Last} 個]から[Property:、{Property} だけ][ExpandProperty:、{ExpandProperty} の中身だけ][!Property&!ExpandProperty&First:、はじめの {First} 個][!Property&!ExpandProperty&Last:、終わりの {Last} 個][!Property&!ExpandProperty&!First&!Last&Index:、{Index} 番目][!Property&!ExpandProperty&!First&!Last&!Index&Skip:、{Skip} 個飛ばした残り]を取り出す[Skip&First:（はじめの {Skip} 個は飛ばす）][SkipLast:（終わりの {SkipLast} 個は飛ばす）][Unique:（同じものは 1 つにする）] | 項目や個数を選んで取り出す
    Sort-Object | r | {InputObject~受け取ったもの}を[Property:、{Property} の][Descending:大きい順に][!Descending:小さい順に]並べ替える[Unique:（同じものは 1 つにする）][Top:（先頭の {Top} 個だけ）][Bottom:（末尾の {Bottom} 個だけ）] | 並べ替える
    Group-Object | r | {InputObject~受け取ったもの}を[Property:、{Property} が同じものごとに][!Property:同じものごとに]まとめて、個数を数える[AsHashTable:（ハッシュテーブルで返す）] | 同じものごとにまとめる
    Measure-Object | r | {InputObject~受け取ったもの}の[Property: {Property} の][Sum:合計、][Average:平均、][Maximum:最大、][Minimum:最小、][Line:行数、][Word:単語の数、][Character:文字の数、]個数を求める | 個数、合計、平均、行数などを求める
    Get-Unique | r | {InputObject~受け取ったもの}から、続いている同じものを 1 つにする（先に並べ替えておく） | 続いている同じものを 1 つにする
    Tee-Object | c | {InputObject~受け取ったもの}を[FilePath|LiteralPath: {FilePath|LiteralPath} に書き込み][Variable:変数 {Variable} に入れ]ながら、次にも渡す | ファイルか変数に残しながら、次にも渡す
    Get-Member | r | {InputObject~受け取ったもの}が持つ項目（プロパティ）と、できること（メソッド）の一覧を出す | 持っている項目とメソッドの一覧を出す
    Add-Member | s | {InputObject~受け取ったもの}に項目[NotePropertyName: {NotePropertyName} ][Name: {Name} ]を足す | データに項目を足す
    New-Object | r | {TypeName|ComObject} のオブジェクトを作る | .NET や COM のオブジェクトを作る
  `);

  add('data', `
    Get-Date | r | [Date:{Date}][!Date:今の日時]を[Format: {Format} の形の文字で][UFormat: {UFormat} の形の文字で]取り出す[AsUTC:（世界標準時で）] | 今の日時を取り出す
    Set-Date | c | パソコンの時計を {Date|Adjust~受け取った日時} に合わせる | パソコンの時計を合わせる
    New-TimeSpan | r | [Start|End:{Start:今} から {End:今} までの長さ][!Start&!End:時間の長さ]を求める | 時間の長さを作る。2 つの日時の差も求められる
    Get-Random | r | [Minimum|Maximum:{Minimum:0} 以上 {Maximum:とても大きな数} 未満の数を][InputObject:{InputObject} から][~:受け取ったものから][!Minimum&!Maximum&!InputObject&!~:0 以上の数を][Count:、{Count} 個]ランダムに選ぶ | ランダムに選ぶ
    Get-SecureRandom | r | 推測されにくい乱数を作る
    New-Guid | r | 重ならない ID（GUID）を新しく作る
    Out-String | r | {InputObject~受け取ったもの}を、画面に出すときの形の文字列にする[Stream:（1 行ずつ）] | 画面に出すときの形の文字列にする
    Join-String | r | {InputObject~受け取ったもの}を[Separator: {Separator} で]つないで、1 つの文字列にする | つないで 1 つの文字列にする
    ConvertTo-SecureString | r | {String~受け取った文字} を、暗号化した文字列（SecureString）にする | 文字を、暗号化した文字列にする
    ConvertFrom-SecureString | r | {SecureString~受け取ったもの} を、[AsPlainText:そのまま読める文字][!AsPlainText:保存できる形の文字]にする | 暗号化した文字列を、保存できる文字にする
    Measure-Command | i | {Expression} にかかる時間を計る | かかる時間を計る
    ConvertFrom-Markdown | r | {Path|LiteralPath|InputObject~受け取ったもの} の Markdown を HTML などにする | Markdown を HTML などにする
  `);

  add('out', `
    Write-Output | r | {InputObject~受け取ったもの} を次に渡す（渡す先がなければ、画面に出る） | 値を次に渡す。渡す先がなければ画面に出る
    Write-Host | r | [Object:{Object}][!Object:改行だけ]を画面に出す[ForegroundColor:（文字の色は {ForegroundColor}）][NoNewline:（改行しない）] | 画面に文字を出す
    Write-Error | r | エラーとして {Message|Exception|ErrorRecord~受け取った文字} を出す | エラーを出す
    Write-Warning | r | 警告として {Message~受け取った文字} を出す | 警告を出す
    Write-Verbose | r | 詳しい経過として {Message~受け取った文字} を出す（-Verbose を付けて動かしたときだけ見える） | 詳しい経過を出す（ふだんは見えない）
    Write-Debug | r | 調査用に {Message~受け取った文字} を出す（-Debug を付けて動かしたときだけ見える） | 調査用の文を出す（ふだんは見えない）
    Write-Information | r | お知らせとして {MessageData} を出す | お知らせを出す
    Write-Progress | r | 進み具合を「{Activity}」[PercentComplete:（{PercentComplete}%）]として画面に出す[Completed:のをやめる] | 進み具合を画面に出す
    Read-Host | r | [Prompt:{Prompt} と出して、]キーボードからの入力を待つ[AsSecureString:（打った文字は隠す）][MaskInput:（打った文字は隠す）] | キーボードからの入力を待つ
    Out-Host | r | {InputObject~受け取ったもの}を画面に出す[Paging:（1 画面ずつ）] | 画面に出す
    Out-Null | r | {InputObject~受け取ったもの}を捨てて、画面に出さない | 結果を捨てて、画面に出さない
    Out-GridView | r | {InputObject~受け取ったもの}を、並べ替えや絞り込みのできる別の画面に出す[PassThru:（選んだものを次に渡す）][OutputMode:（選んだものを次に渡す）] | 並べ替えや絞り込みのできる別の画面に出す
    Out-Printer | c | {InputObject~受け取ったもの}を[Name:プリンター {Name} で][!Name:既定のプリンターで]印刷する | 印刷する
    Out-Default | r | {InputObject~受け取ったもの}を、既定の形式で画面に出す | 既定の形式で画面に出す
    Format-Table | r | {InputObject~受け取ったもの}を[Property:、{Property} の]表の形で出す | 表の形で出す
    Format-List | r | {InputObject~受け取ったもの}を[Property: {Property} だけ]「項目 : 値」の形で縦に並べて出す | 「項目 : 値」の形で縦に並べて出す
    Format-Wide | r | {InputObject~受け取ったもの}の[Property: {Property} ][!Property:名前]だけを、横に並べて出す[Column:（{Column} 列）] | 名前だけを横に並べて出す
    Format-Custom | r | {InputObject~受け取ったもの}を、中の入れ子までそのままの形で出す | 中の入れ子までそのままの形で出す
    Clear-Host | s | 画面を消してきれいにする
    Get-Host | r | 使っている PowerShell の画面の情報を出す
    Show-Command | r | [Name:{Name} の]引数を入れる画面を開く | 引数を入れて実行できる画面を開く
    Start-Transcript | c | 画面に出たものを[Path|LiteralPath: {Path|LiteralPath} に][!Path&!LiteralPath:ファイルに]記録し始める[Append:（書き足す）] | 画面に出たものの記録を始める
    Stop-Transcript | c | 画面の記録を終える
  `);

  add('process', `
    Get-Process | r | 動いているプロセス[Name: {Name} ][Id:（ID は {Id}）]の一覧を出す[IncludeUserName:（動かしているユーザーも）] | 動いているプロセスの一覧を出す
    Stop-Process | c | プロセス {Name|Id|InputObject~（受け取ったもの）} を止める[Force:（確かめずに）] | プロセスを止める
    Start-Process | m | {FilePath} を[ArgumentList: {ArgumentList} を付けて][Verb=RunAs:管理者として][!Verb:別に]動かす[Wait:（終わるまで待つ）] | アプリやコマンドを別に動かす
    Wait-Process | r | プロセス {Name|Id|InputObject~（受け取ったもの）} が終わるのを待つ[Timeout:（{Timeout} 秒まで）] | プロセスが終わるのを待つ
    Debug-Process | m | プロセス {Name|Id|InputObject~（受け取ったもの）} にデバッガーをつなぐ | プロセスにデバッガーをつなぐ
    Get-Service | r | [Name|DisplayName:サービス {Name|DisplayName}][!Name&!DisplayName:すべてのサービス]の状態を出す | サービスの状態を出す
    Start-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} を始める | サービスを始める
    Stop-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} を止める[Force:（頼っているほかのサービスも）] | サービスを止める
    Restart-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} をいったん止めて、もう一度始める[Force:（頼っているほかのサービスも）] | サービスを再起動する
    Suspend-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} を一時停止する | サービスを一時停止する
    Resume-Service | c | 一時停止したサービス {Name|DisplayName|InputObject~（受け取ったもの）} を再開する | 一時停止したサービスを再開する
    Set-Service | c | サービス {Name|InputObject~（受け取ったもの）} の[StartupType:始まり方を {StartupType} に][Status:状態を {Status} に][!StartupType&!Status:設定を]変える | サービスの設定を変える
    New-Service | c | サービス {Name} を作る（動かすのは {BinaryPathName}） | サービスを新しく作る
    Remove-Service | c | サービス {Name|InputObject~（受け取ったもの）} を消す | サービスを消す
    Start-Sleep | r | [Milliseconds:{Milliseconds} ミリ秒][Seconds:{Seconds} 秒][Duration:{Duration} の間]待つ | 決めた時間だけ待つ
    Get-Counter | r | [Counter:{Counter} の]性能の値（CPU の使用率など）を調べる[Continuous:（止めるまで続ける）] | CPU の使用率などの性能の値を調べる
  `);

  add('system', `
    Get-ComputerInfo | r | パソコンの OS や機器の情報を[Property: {Property} だけ][!Property:まとめて]出す | パソコンの OS や機器の情報をまとめて出す
    Get-CimInstance | r | [ClassName|Query:{ClassName|Query} の][ComputerName:{ComputerName} の]情報を取り出す[Filter:（{Filter} に合うものだけ）] | Windows の管理情報（CIM / WMI）を取り出す
    Get-CimClass | r | 管理情報（CIM）のクラス[ClassName: {ClassName} ]を調べる | 管理情報（CIM）のクラスを調べる
    Invoke-CimMethod | c | [ClassName:{ClassName} の][InputObject:{InputObject} の][~:受け取ったものの]操作 {MethodName} を行う | 管理情報（CIM）の操作を行う
    Set-CimInstance | c | 管理情報 {InputObject|Query~（受け取ったもの）} の値を変える | 管理情報（CIM）の値を変える
    New-CimInstance | c | {ClassName} の管理情報を新しく作る | 管理情報（CIM）を新しく作る
    Remove-CimInstance | c | 管理情報 {InputObject|Query~（受け取ったもの）} を消す | 管理情報（CIM）を消す
    New-CimSession | s | [ComputerName:{ComputerName} と]管理情報を調べるための接続を作る | 管理情報を調べるための接続を作る
    Get-CimSession | r | 管理情報を調べるための接続の一覧を出す
    Remove-CimSession | s | 管理情報を調べるための接続を切る
    Get-WmiObject | r | [Class|Query:{Class|Query} の]情報を取り出す（Windows PowerShell 5.1 だけ。新しくは Get-CimInstance を使う） | Windows の管理情報を取り出す（旧式のコマンド）
    Invoke-WmiMethod | c | [Class:{Class} の]操作 {Name} を行う（Windows PowerShell 5.1 だけ） | 管理情報の操作を行う（旧式のコマンド）
    Restart-Computer | c | [ComputerName:{ComputerName}][!ComputerName:このパソコン]を再起動する[Force:（ほかの人が使っていても、すぐに）] | パソコンを再起動する
    Stop-Computer | c | [ComputerName:{ComputerName}][!ComputerName:このパソコン]の電源を切る[Force:（すぐに）] | パソコンの電源を切る
    Rename-Computer | c | パソコンの名前を {NewName} に変える | パソコンの名前を変える
    Add-Computer | c | このパソコンを[DomainName:ドメイン {DomainName} ][WorkgroupName:ワークグループ {WorkgroupName} ]に入れる | ドメインやワークグループに入れる
    Checkpoint-Computer | c | 復元ポイント「{Description}」を作る | Windows の復元ポイントを作る
    Get-ComputerRestorePoint | r | Windows の復元ポイントの一覧を出す
    Get-EventLog | r | イベントログ {LogName} から[Newest:新しい {Newest} 件の]記録を取り出す（Windows PowerShell 5.1 だけ） | イベントログを読む（旧式のコマンド）
    Get-WinEvent | r | [LogName:イベントログ {LogName} の][ProviderName:{ProviderName} が書き込んだ][Path:{Path} の][!LogName&!ProviderName&!Path&!ListLog:イベントログの][ListLog:イベントログ {ListLog} の設定や大きさ][!ListLog:記録][FilterHashtable:のうち、{FilterHashtable} もの]を[MaxEvents:、新しい順に {MaxEvents} 件]取り出す | イベントログを読む
    Write-EventLog | c | イベントログ {LogName} に {Message} を書き込む（Windows PowerShell 5.1 だけ） | イベントログに書き込む
    New-EventLog | c | イベントログ {LogName} に、書き込む元 {Source} を登録する（Windows PowerShell 5.1 だけ） | イベントログの書き込み元を登録する
    Clear-EventLog | c | イベントログ {LogName} の記録をすべて消す（Windows PowerShell 5.1 だけ） | イベントログの記録をすべて消す
    Get-HotFix | r | 入っている Windows の更新プログラム[Id: {Id} ]の一覧を出す | 入っている Windows の更新プログラムの一覧を出す
    Get-TimeZone | r | [ListAvailable:選べるタイムゾーンの一覧][!ListAvailable:今のタイムゾーン]を出す | タイムゾーンを調べる
    Set-TimeZone | c | タイムゾーンを {Id|Name~受け取ったもの} に変える | タイムゾーンを変える
    Get-Culture | r | 今の地域の設定（日付や数の書き方）を出す
    Get-UICulture | r | 今の表示言語を出す
    Get-WinSystemLocale | r | Windows のシステムロケールを出す
    Get-WindowsOptionalFeature | r | Windows の機能[FeatureName: {FeatureName} ]が有効かを調べる[Online:（今動いている Windows で）] | Windows の機能が有効かを調べる
    Enable-WindowsOptionalFeature | c | Windows の機能 {FeatureName} を有効にする[All:（必要なほかの機能も）] | Windows の機能を有効にする
    Disable-WindowsOptionalFeature | c | Windows の機能 {FeatureName} を無効にする | Windows の機能を無効にする
    Get-WindowsFeature | r | サーバーの役割と機能[Name: {Name} ]の一覧を出す（Windows Server だけ） | サーバーの役割と機能の一覧を出す
    Install-WindowsFeature | c | サーバーの役割や機能 {Name} を入れる（Windows Server だけ） | サーバーの役割や機能を入れる
    Uninstall-WindowsFeature | c | サーバーの役割や機能 {Name} を外す（Windows Server だけ） | サーバーの役割や機能を外す
    Get-PnpDevice | r | 接続されているデバイス[FriendlyName: {FriendlyName} ][Class:（種類は {Class}）]の一覧を出す | 接続されているデバイスの一覧を出す
    Enable-PnpDevice | c | デバイス {InstanceId|InputObject~（受け取ったもの）} を有効にする | デバイスを有効にする
    Disable-PnpDevice | c | デバイス {InstanceId|InputObject~（受け取ったもの）} を無効にする | デバイスを無効にする
    Get-Printer | r | プリンター[Name: {Name} ]の一覧を出す | プリンターの一覧を出す
    Add-Printer | c | プリンター[Name: {Name} ][ConnectionName: {ConnectionName} ]を足す | プリンターを足す
    Remove-Printer | c | プリンター {Name|InputObject~（受け取ったもの）} を消す | プリンターを消す
    Get-PrintJob | r | プリンター[PrinterName: {PrinterName} ]の印刷待ちの一覧を出す | 印刷待ちの一覧を出す
    Remove-PrintJob | c | 印刷待ち[ID:の {ID} ]を取り消す | 印刷待ちを取り消す
    Get-MpComputerStatus | r | ウイルス対策（Microsoft Defender）の状態を出す
    Get-MpPreference | r | ウイルス対策（Microsoft Defender）の設定を出す
    Set-MpPreference | c | ウイルス対策（Microsoft Defender）の設定を変える
    Start-MpScan | m | ウイルスのスキャン[ScanType:（{ScanType}）]を始める | ウイルスのスキャンを始める
    Update-MpSignature | c | ウイルス対策の定義を新しくする
    Get-MpThreatDetection | r | ウイルス対策が見つけたものの記録を出す
  `);

  add('net', `
    Test-Connection | r | {ComputerName|TargetName~受け取った相手} に ping を送り、つながるかを調べる[Count:（{Count} 回）][Quiet:（結果は True か False だけ）][TcpPort:（TCP ポート {TcpPort} につながるかを見る）] | ping を送って、つながるかを調べる
    Test-NetConnection | r | {ComputerName:インターネット} に[Port: TCP ポート {Port} で][CommonTCPPort: {CommonTCPPort} のポートで]つながるかを調べる[TraceRoute:（経路も）] | 相手やポートにつながるかを調べる
    Invoke-WebRequest | r | {Uri} に[Method: {Method} の]要求を送り、返ってきたページを受け取る[OutFile:。中身は {OutFile} に保存する] | Web のページやファイルを取ってくる
    Invoke-RestMethod | r | {Uri} に[Method: {Method} の]要求を送り、返ってきた JSON などをデータにする[OutFile:。中身は {OutFile} に保存する] | Web API を呼び、結果をデータにする
    Start-BitsTransfer | c | {Source} を {Destination:今いる場所} に、バックグラウンドで転送する[Asynchronous:（終わるのを待たない）] | 大きなファイルをバックグラウンドで転送する
    Resolve-DnsName | r | {Name~受け取った名前} を DNS で引く[Type:（種類は {Type}）][Server:（{Server} に聞く）] | 名前から IP アドレスなどを調べる（DNS）
    Clear-DnsClientCache | c | DNS キャッシュを消す
    Get-DnsClientCache | r | DNS キャッシュを出す
    Get-DnsClientServerAddress | r | 使っている DNS サーバーの一覧を出す
    Set-DnsClientServerAddress | c | [InterfaceAlias:{InterfaceAlias} の][InterfaceIndex:番号 {InterfaceIndex} の]DNS サーバーを[ServerAddresses: {ServerAddresses} に変える][ResetServerAddresses:自動に戻す] | DNS サーバーを変える
    Get-NetIPAddress | r | 割り当ててある IP アドレス[InterfaceAlias:（{InterfaceAlias}）][AddressFamily:（{AddressFamily}）]の一覧を出す | IP アドレスの一覧を出す
    New-NetIPAddress | c | [InterfaceAlias:{InterfaceAlias} に ][InterfaceIndex:番号 {InterfaceIndex} に ]IP アドレス {IPAddress} を付ける | IP アドレスを付ける
    Remove-NetIPAddress | c | IP アドレス[IPAddress: {IPAddress} ]を外す | IP アドレスを外す
    Set-NetIPInterface | c | [InterfaceAlias:{InterfaceAlias} の][InterfaceIndex:番号 {InterfaceIndex} の]IP の設定を変える[Dhcp:（DHCP は {Dhcp}）] | IP の設定（DHCP など）を変える
    Get-NetIPConfiguration | r | IP アドレス、ゲートウェイ、DNS サーバーをまとめて出す[Detailed:（詳しく）] | IP の設定をまとめて出す
    Get-NetAdapter | r | ネットワークアダプター[Name: {Name} ]の一覧を出す | ネットワークアダプターの一覧を出す
    Enable-NetAdapter | c | ネットワークアダプター {Name~（受け取ったもの）} を有効にする | ネットワークアダプターを有効にする
    Disable-NetAdapter | c | ネットワークアダプター {Name~（受け取ったもの）} を無効にする | ネットワークアダプターを無効にする
    Restart-NetAdapter | c | ネットワークアダプター {Name~（受け取ったもの）} をいったん切って、つなぎ直す | ネットワークアダプターをつなぎ直す
    Get-NetTCPConnection | r | TCP の接続[LocalPort:（ローカルポートが {LocalPort}）][RemotePort:（リモートポートが {RemotePort}）][State:（状態が {State}）][OwningProcess:（プロセス {OwningProcess}）]の一覧を出す | TCP の接続と、待ち受けているポートの一覧を出す
    Get-NetUDPEndpoint | r | UDP で待ち受けているポート[LocalPort: {LocalPort} ]の一覧を出す | UDP で待ち受けているポートの一覧を出す
    Get-NetRoute | r | 通信の経路の一覧[DestinationPrefix:（{DestinationPrefix} あて）]を出す | 通信の経路の一覧を出す
    New-NetRoute | c | {DestinationPrefix} あての経路[NextHop:（{NextHop} を通る）]を足す | 通信の経路を足す
    Remove-NetRoute | c | 経路[DestinationPrefix:（{DestinationPrefix} あて）]を消す | 通信の経路を消す
    Get-NetNeighbor | r | 同じネットワークアダプターの IP アドレスと MAC アドレスの対応（ARP）を出す
    Get-NetConnectionProfile | r | つながっているネットワークの種類（プライベートかパブリックか）を出す
    Set-NetConnectionProfile | c | つながっているネットワークの種類を[NetworkCategory: {NetworkCategory} に]変える | ネットワークの種類を変える
    Get-NetFirewallRule | r | ファイアウォールの規則[DisplayName: {DisplayName} ][Name: {Name} ]の一覧を出す[Enabled:（有効かは {Enabled}）] | ファイアウォールの規則の一覧を出す
    New-NetFirewallRule | c | ファイアウォールに規則「{DisplayName}」を足す[Action:（{Action}）] | ファイアウォールに規則を足す
    Set-NetFirewallRule | c | ファイアウォールの規則[DisplayName: {DisplayName} ][Name: {Name} ]を変える | ファイアウォールの規則を変える
    Enable-NetFirewallRule | c | ファイアウォールの規則[DisplayName: {DisplayName} ][Name: {Name} ][DisplayGroup:のグループ {DisplayGroup} ]を有効にする | ファイアウォールの規則を有効にする
    Disable-NetFirewallRule | c | ファイアウォールの規則[DisplayName: {DisplayName} ][Name: {Name} ][DisplayGroup:のグループ {DisplayGroup} ]を無効にする | ファイアウォールの規則を無効にする
    Remove-NetFirewallRule | c | ファイアウォールの規則[DisplayName: {DisplayName} ][Name: {Name} ]を消す | ファイアウォールの規則を消す
    Get-NetFirewallProfile | r | ファイアウォールの全体の設定を出す
    Set-NetFirewallProfile | c | ファイアウォールの全体の設定を変える[Enabled:（有効かを {Enabled} に）] | ファイアウォールの全体の設定を変える
    Get-NetFirewallPortFilter | r | ファイアウォールの規則の、ポートの条件を出す
    Get-SmbShare | r | 共有フォルダー[Name: {Name} ]の一覧を出す | 共有フォルダーの一覧を出す
    New-SmbShare | c | {Path} を、{Name} という名前で共有する | フォルダーを共有する
    Remove-SmbShare | c | 共有フォルダー {Name~（受け取ったもの）} の共有をやめる | フォルダーの共有をやめる
    Get-SmbSession | r | このパソコンの共有フォルダーにつないでいる人の一覧を出す
    Get-SmbOpenFile | r | 共有フォルダーで開かれているファイルの一覧を出す
    Close-SmbOpenFile | c | 共有フォルダーで開かれているファイルを閉じさせる
    Get-SmbMapping | r | つないでいる共有フォルダー（ネットワークドライブ）の一覧を出す
    New-SmbMapping | c | 共有フォルダー {RemotePath} を[LocalPath: {LocalPath} に]つなぐ | 共有フォルダーをドライブにつなぐ
    Remove-SmbMapping | c | 共有フォルダー[RemotePath: {RemotePath} ][LocalPath: {LocalPath} ]とのつなぎを切る | 共有フォルダーとのつなぎを切る
    Send-MailMessage | c | {To} にメール「{Subject}」を送る（今は使わないように言われている古い機能） | メールを送る（古い機能）
    Get-VpnConnection | r | VPN の接続の設定[Name: {Name} ]を出す | VPN の接続の設定を出す
  `);

  add('user', `
    Get-LocalUser | r | このパソコンのユーザー[Name: {Name} ]の一覧を出す | このパソコンのユーザーの一覧を出す
    New-LocalUser | c | ユーザー {Name} を作る[NoPassword:（パスワードなし）] | ユーザーを作る
    Set-LocalUser | c | ユーザー {Name|InputObject~（受け取ったもの）} の[Password:パスワード][!Password:設定]を変える | ユーザーの設定やパスワードを変える
    Remove-LocalUser | c | ユーザー {Name|InputObject~（受け取ったもの）} を消す | ユーザーを消す
    Enable-LocalUser | c | ユーザー {Name|InputObject~（受け取ったもの）} を使えるようにする | ユーザーを使えるようにする
    Disable-LocalUser | c | ユーザー {Name|InputObject~（受け取ったもの）} を使えないようにする | ユーザーを使えないようにする
    Rename-LocalUser | c | ユーザー {Name|InputObject~（受け取ったもの）} の名前を {NewName} に変える | ユーザーの名前を変える
    Get-LocalGroup | r | このパソコンのグループ[Name: {Name} ]の一覧を出す | このパソコンのグループの一覧を出す
    New-LocalGroup | c | グループ {Name} を作る | グループを作る
    Remove-LocalGroup | c | グループ {Name|InputObject~（受け取ったもの）} を消す | グループを消す
    Get-LocalGroupMember | r | グループ {Group|Name} に入っている人の一覧を出す | グループに入っている人の一覧を出す
    Add-LocalGroupMember | c | グループ {Group|Name} に {Member~受け取ったユーザー} を入れる | グループにユーザーを入れる
    Remove-LocalGroupMember | c | グループ {Group|Name} から {Member~受け取ったユーザー} を外す | グループからユーザーを外す
    Get-Acl | r | {Path|LiteralPath|InputObject~受け取ったもの:今いる場所} のアクセス権を出す | ファイルやフォルダーのアクセス権を出す
    Set-Acl | c | {Path|LiteralPath|InputObject~受け取ったもの} のアクセス権を {AclObject} に変える | ファイルやフォルダーのアクセス権を変える
    Get-Credential | r | ユーザー名とパスワードを聞く[UserName:（ユーザー名は {UserName}）][Credential:（ユーザー名は {Credential}）] | ユーザー名とパスワードを聞く
    Get-ExecutionPolicy | r | スクリプトを動かしてよいかの設定（実行ポリシー）を出す[List:（決めている所ごとに）] | 実行ポリシーを出す
    Set-ExecutionPolicy | c | スクリプトを動かしてよいかの設定（実行ポリシー）を {ExecutionPolicy} に変える[Scope:（{Scope} だけ）] | 実行ポリシーを変える
    Get-AuthenticodeSignature | r | {FilePath|LiteralPath~受け取ったファイル} の署名を調べる | ファイルの署名を調べる
    Set-AuthenticodeSignature | c | {FilePath|LiteralPath~受け取ったファイル} に署名を付ける | ファイルに署名を付ける
    New-SelfSignedCertificate | c | テスト用の証明書[DnsName:（{DnsName}）]を作る | テスト用の証明書を作る
    Import-Certificate | c | 証明書 {FilePath} を取り込む | 証明書を取り込む
    Export-Certificate | c | 証明書 {Cert~（受け取ったもの）} を {FilePath} に書き出す | 証明書を書き出す
    Import-PfxCertificate | c | 秘密鍵の入った証明書 {FilePath} を取り込む | 秘密鍵の入った証明書を取り込む
    Export-PfxCertificate | c | 証明書を、秘密鍵ごと {FilePath} に書き出す | 証明書を、秘密鍵ごと書き出す
  `);

  add('disk', `
    Get-Volume | r | ドライブ[DriveLetter: {DriveLetter} ]の大きさと空きを出す | ドライブの大きさと空きを出す
    Get-Disk | r | ディスク[Number: {Number} ]の一覧を出す | ディスクの一覧を出す
    Get-Partition | r | パーティション[DiskNumber:（ディスク {DiskNumber}）][DriveLetter:（ドライブ {DriveLetter}）]の一覧を出す | パーティションの一覧を出す
    Get-PhysicalDisk | r | 物理ディスクの種類（SSD か HDD か）と状態を出す
    New-Partition | c | ディスク[DiskNumber: {DiskNumber} ]にパーティションを作る | パーティションを作る
    Remove-Partition | c | パーティション[DriveLetter:（ドライブ {DriveLetter}）][PartitionNumber: {PartitionNumber} ]を、中身ごと消す | パーティションを、中身ごと消す
    Resize-Partition | c | パーティション[DriveLetter:（ドライブ {DriveLetter}）]の大きさを {Size} に変える | パーティションの大きさを変える
    Format-Volume | c | ドライブ[DriveLetter: {DriveLetter} ]をフォーマットする（中身はすべて消える） | ドライブをフォーマットする（中身はすべて消える）
    Initialize-Disk | c | 新しいディスク[Number: {Number} ]を使えるように準備する | 新しいディスクを使えるように準備する
    Clear-Disk | c | ディスク[Number: {Number} ]の中身をすべて消す | ディスクの中身をすべて消す
    Set-Disk | c | ディスク[Number: {Number} ]の設定を変える | ディスクの設定を変える
    Repair-Volume | m | ドライブ[DriveLetter: {DriveLetter} ]を[Scan:調べる][!Scan:調べて直す] | ドライブを調べて直す
    Optimize-Volume | c | ドライブ[DriveLetter: {DriveLetter} ]を最適化する | ドライブを最適化する
    Mount-DiskImage | c | {ImagePath} をドライブとして使えるようにする | ISO などをドライブとして使えるようにする
    Dismount-DiskImage | c | {ImagePath} をドライブから外す | ISO などをドライブから外す
    Get-BitLockerVolume | r | BitLocker（ドライブの暗号化）の状態を出す
    Clear-RecycleBin | c | [DriveLetter:ドライブ {DriveLetter} の]ごみ箱を空にする[Force:（確かめずに）] | ごみ箱を空にする
  `);

  add('task', `
    Get-ScheduledTask | r | タスクスケジューラのタスク[TaskName: {TaskName} ][TaskPath:（{TaskPath}）]の一覧を出す | タスクスケジューラのタスクの一覧を出す
    Get-ScheduledTaskInfo | r | タスク[TaskName: {TaskName} ]が前にいつ動いたかと、次にいつ動くかを出す | タスクの、前に動いた日時と次の日時を出す
    Register-ScheduledTask | c | タスクスケジューラに、タスク {TaskName} を登録する | タスクスケジューラにタスクを登録する
    Unregister-ScheduledTask | c | タスクスケジューラから、タスク[TaskName: {TaskName} ]を消す | タスクを消す
    Start-ScheduledTask | m | タスク[TaskName: {TaskName} ]を今すぐ動かす | タスクを今すぐ動かす
    Stop-ScheduledTask | c | 実行中のタスク[TaskName: {TaskName} ]を止める | 実行中のタスクを止める
    Enable-ScheduledTask | c | タスク[TaskName: {TaskName} ]を有効にする | タスクを有効にする
    Disable-ScheduledTask | c | タスク[TaskName: {TaskName} ]を無効にする | タスクを無効にする
    Set-ScheduledTask | c | タスク[TaskName: {TaskName} ]の内容を変える | タスクの内容を変える
    New-ScheduledTaskAction | r | タスクで動かすもの（{Execute}[Argument: {Argument}]）を用意する | タスクで動かすものを用意する
    New-ScheduledTaskTrigger | r | タスクを動かすタイミング（[Daily:毎日][Weekly:毎週][Once:1 回だけ][AtLogOn:サインインしたとき][AtStartup:起動したとき][At: {At}]）を用意する | タスクを動かすタイミングを用意する
    New-ScheduledTaskPrincipal | r | タスクを動かすユーザーの設定を用意する
    New-ScheduledTaskSettingsSet | r | タスクの細かい設定を用意する
    Start-Job | i | [ScriptBlock|FilePath:{ScriptBlock|FilePath} を、]バックグラウンドで動かし始める[Name:（名前は {Name}）] | バックグラウンドで動かし始める（ジョブ）
    Start-ThreadJob | i | [ScriptBlock|FilePath:{ScriptBlock|FilePath} を、]同じプロセスの中で、バックグラウンドで動かし始める[Name:（名前は {Name}）] | スレッドのジョブとして、バックグラウンドで動かし始める
    Get-Job | r | バックグラウンドで動かしているもの（ジョブ）[Name: {Name} ][Id: {Id} ]の一覧を出す | ジョブの一覧を出す
    Receive-Job | r | ジョブ {Name|Id|Job~（受け取ったもの）} が出した結果を受け取る[Wait:（終わるまで待つ）][Keep:（結果を消さずに残す）] | ジョブの結果を受け取る
    Wait-Job | r | ジョブ {Name|Id|Job~（受け取ったもの）} が終わるのを待つ[Timeout:（{Timeout} 秒まで）][Any:（どれか 1 つでも）] | ジョブが終わるのを待つ
    Stop-Job | c | ジョブ {Name|Id|Job~（受け取ったもの）} を止める | ジョブを止める
    Remove-Job | s | ジョブ {Name|Id|Job~（受け取ったもの）} を一覧から消す[Force:（動いていても）] | ジョブを一覧から消す
    Register-ScheduledJob | c | 決まった日時に動くジョブ {Name} を登録する（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブを登録する
    Get-ScheduledJob | r | 登録した、決まった日時に動くジョブの一覧を出す（Windows PowerShell 5.1 だけ）
  `);

  add('remote', `
    Invoke-Command | i | [ComputerName:{ComputerName} で][Session:接続 {Session} の先で][HostName:{HostName} で][VMName:仮想マシン {VMName} で][ScriptBlock|FilePath:{ScriptBlock|FilePath} を動かす][AsJob:（バックグラウンドで）] | 別のパソコンでコマンドを動かす
    Enter-PSSession | m | [ComputerName:{ComputerName} ][HostName:{HostName} ][Session:接続 {Session} の先]に入って、続きのコマンドをそこで打てるようにする | 別のパソコンに入って操作する
    Exit-PSSession | s | 入っていた別のパソコンから戻る
    New-PSSession | s | [ComputerName:{ComputerName} ][HostName:{HostName} ]と、続けて使える接続を作る | 別のパソコンとの接続を作る
    Get-PSSession | r | 別のパソコンとの接続の一覧を出す
    Remove-PSSession | s | 別のパソコンとの接続 {Session|Name|Id|ComputerName~（受け取ったもの）} を切る | 別のパソコンとの接続を切る
    Disconnect-PSSession | s | 接続 {Session|Name|Id~（受け取ったもの）} を、動いているものを残したまま離れる | 接続から、動いているものを残したまま離れる
    Connect-PSSession | s | 離れていた接続につなぎ直す
    Enable-PSRemoting | c | このパソコンを、別のパソコンから操作できるようにする[Force:（確かめずに）] | 別のパソコンから操作できるようにする
    Disable-PSRemoting | c | このパソコンを、別のパソコンから操作できないようにする
    New-PSSessionOption | r | 別のパソコンにつなぐときの細かい設定を用意する
    Test-WSMan | r | [ComputerName:{ComputerName} が][!ComputerName:このパソコンが]リモート操作を受け付けているかを調べる | リモート操作を受け付けているかを調べる
  `);

  add('package', `
    Find-Module | r | 公開されているモジュールから[Name: {Name} を]探す | 公開されているモジュールを探す
    Install-Module | c | モジュール {Name|InputObject~（受け取ったもの）} を入れる[Scope:（{Scope} 用に）] | モジュールを入れる
    Update-Module | c | [Name:モジュール {Name}][!Name:入れたモジュールのすべて]を新しくする | モジュールを新しくする
    Uninstall-Module | c | モジュール {Name|InputObject~（受け取ったもの）} を消す | モジュールを消す
    Get-InstalledModule | r | Install-Module で入れたモジュール[Name: {Name} ]の一覧を出す | 入れたモジュールの一覧を出す
    Save-Module | c | モジュール {Name|InputObject~（受け取ったもの）} を、入れずに {Path|LiteralPath} に保存する | モジュールを、入れずに保存する
    Install-Script | c | 公開されているスクリプト {Name|InputObject~（受け取ったもの）} を入れる | 公開されているスクリプトを入れる
    Publish-Module | c | モジュール[Name: {Name} ][Path: {Path} ]を公開する | モジュールを公開する
    Get-PSRepository | r | モジュールを取得先の一覧を出す
    Set-PSRepository | c | モジュールを取得先 {Name} の設定を変える[InstallationPolicy:（{InstallationPolicy} に）] | モジュールを取得先の設定を変える
    Install-PSResource | c | モジュールやスクリプト {Name|InputObject~（受け取ったもの）} を入れる[Scope:（{Scope} 用に）] | モジュールやスクリプトを入れる（新しい方式）
    Find-PSResource | r | 公開されているモジュールやスクリプトから[Name: {Name} を]探す | モジュールやスクリプトを探す（新しい方式）
    Update-PSResource | c | [Name:{Name}][!Name:入れたもののすべて]を新しくする | モジュールやスクリプトを新しくする（新しい方式）
    Uninstall-PSResource | c | モジュールやスクリプト {Name|InputObject~（受け取ったもの）} を消す | モジュールやスクリプトを消す（新しい方式）
    Get-InstalledPSResource | r | 入れたモジュールやスクリプト[Name: {Name} ]の一覧を出す | 入れたモジュールやスクリプトの一覧を出す（新しい方式）
    Get-Module | r | [ListAvailable:パソコンに入っている][!ListAvailable:読み込んである]モジュール[Name: {Name} ]の一覧を出す | モジュールの一覧を出す
    Import-Module | s | モジュール {Name|Assembly|ModuleInfo~（受け取ったもの）} を読み込む[Force:（もう読み込んであっても、読み直す）] | モジュールを読み込む
    Remove-Module | s | 読み込んだモジュール {Name|ModuleInfo~（受け取ったもの）} を外す（パソコンからは消えない） | 読み込んだモジュールを外す
    New-ModuleManifest | c | モジュールの説明ファイル {Path} を作る | モジュールの説明ファイルを作る
    Get-Package | r | 入っているアプリやパッケージ[Name: {Name} ]の一覧を出す | 入っているアプリやパッケージの一覧を出す
    Find-Package | r | パッケージ[Name: {Name} ]を探す | パッケージを探す
    Install-Package | c | パッケージ {Name|InputObject~（受け取ったもの）} を入れる | パッケージを入れる
    Uninstall-Package | c | パッケージ {Name|InputObject~（受け取ったもの）} を消す | パッケージを消す
    Install-PackageProvider | c | パッケージプロバイダー {Name} を入れる | パッケージの入手方法（プロバイダー）を足す
    Get-AppxPackage | r | [AllUsers:すべてのユーザーの][!AllUsers:自分の]ストアアプリ[Name: {Name} ]の一覧を出す | ストアアプリの一覧を出す
    Add-AppxPackage | c | ストアアプリ {Path|MainPackage} を入れる | ストアアプリを入れる
    Remove-AppxPackage | c | ストアアプリ {Package~（受け取ったもの）} を消す | ストアアプリを消す
  `);

  add('shell', `
    Get-Help | r | [Name:{Name} の]説明を出す[Examples:（使い方の例だけ）][Full:（すべて）][Detailed:（詳しく）][Online:（ブラウザーで開く）] | コマンドの説明を出す
    Update-Help | c | 説明の文書を新しくする
    Get-Command | r | 使えるコマンド[Name: {Name} ][Verb:（動詞が {Verb}）][Noun:（名詞が {Noun}）][Module:（モジュール {Module} の）]を調べる | 使えるコマンドを調べる
    Get-Alias | r | 別名（短い名前）[Name: {Name} ][Definition:（{Definition} のもの）]の一覧を出す | 別名の一覧を出す
    Set-Alias | s | {Name} という短い名前で {Value} を呼べるようにする | 短い名前を付ける
    New-Alias | s | {Name} という短い名前で {Value} を呼べるようにする | 新しく短い名前を付ける
    Remove-Alias | s | 短い名前 {Name~（受け取ったもの）} をなくす | 短い名前をなくす
    Get-Variable | r | 変数[Name: {Name} ]の一覧を出す[ValueOnly:（値だけ）] | 変数の一覧を出す
    Set-Variable | s | 変数 {Name} に {Value~受け取ったもの} を入れる[Scope:（{Scope} の範囲で）] | 変数に値を入れる
    New-Variable | s | 変数 {Name} [Value:（値は {Value}）]を作る[Option:（{Option}）] | 変数を作る
    Remove-Variable | s | 変数 {Name} を消す | 変数を消す
    Clear-Variable | s | 変数 {Name} の中身を空にする | 変数の中身を空にする
    Get-History | r | 前に打ったコマンドの一覧を出す[Count:（{Count} 件）] | 前に打ったコマンドの一覧を出す
    Invoke-History | m | 前に打ったコマンド[Id: {Id} ]をもう一度動かす | 前に打ったコマンドをもう一度動かす
    Clear-History | s | 前に打ったコマンドの記録を消す
    Invoke-Expression | m | {Command~受け取った文字} を、PowerShell のコマンドとして動かす | 文字列を、コマンドとして動かす
    Get-Verb | r | コマンドの名前に使う動詞の一覧を出す
    Get-PSCallStack | r | 今、どの関数の中にいるかを出す
    Get-Error | r | [Newest:新しい {Newest} 件の][!Newest:いちばん新しい]エラーを詳しく出す | 起きたエラーを詳しく出す
    Set-StrictMode | s | [Off:書き方の確認をやめる][Version:書き方の確認を厳しくする（版は {Version}）] | 書き方の確認を厳しくする
    Add-Type | s | [TypeDefinition:C# などで書いた型を使えるようにする][AssemblyName:{AssemblyName} を読み込んで、中の型を使えるようにする][Path|LiteralPath:{Path|LiteralPath} を読み込んで、中の型を使えるようにする][MemberDefinition:Windows の機能を呼べるようにする] | .NET の部品を読み込んで、使えるようにする
    Set-PSDebug | s | スクリプトを 1 行ずつ追跡する設定を変える[Off:（やめる）] | スクリプトを 1 行ずつ追跡する設定を変える
    Set-PSBreakpoint | s | [Script:{Script} の][Line: {Line} 行目に][Variable:変数 {Variable} に][Command:コマンド {Command} に]ブレークポイント（途中で止まる所）を設定する | ブレークポイント（途中で止まる所）を設定する
    Get-PSBreakpoint | r | 設定してあるブレークポイントの一覧を出す
    Remove-PSBreakpoint | s | 設定してあるブレークポイントを消す
    Wait-Debugger | r | ここでいったん止めて、調べられるようにする
    Export-ModuleMember | s | モジュールの外から使えるものを決める[Function:（関数は {Function}）] | モジュールの外から使えるものを決める
    Set-PSReadLineOption | s | 入力のしかた（色や補完など）の設定を変える
    Get-PSReadLineOption | r | 入力のしかた（色や補完など）の設定を出す
    Set-PSReadLineKeyHandler | s | キー {Chord} を押したときの動きを決める[Function:（{Function}）] | キーを押したときの動きを決める
    Get-PSReadLineKeyHandler | r | キーごとの動きの一覧を出す
    Register-ObjectEvent | s | {InputObject} の {EventName} が起きたときに、決めたことを動かす | 何かが起きたときに動かすものを決める
    Unregister-Event | s | 何かが起きたときに動かす設定をやめる
    Wait-Event | r | 登録した出来事が起きるのを待つ
    Get-Event | r | 起きた出来事の一覧を出す
    Get-TypeData | r | 型に足した項目の一覧を出す
    Update-TypeData | s | 型に項目を足す
    Get-PSProvider | r | ドライブとして開けるもの（ファイル、レジストリ、環境変数など）の一覧を出す
    Get-PSSnapin | r | 読み込んである拡張（旧式のコマンド）の一覧を出す（Windows PowerShell 5.1 だけ）
    Trace-Command | i | {Expression} が中でどう動くかの記録を出す | 中でどう動くかの記録を出す
    New-Module | s | 関数などを、その場でモジュールにまとめる
    Get-ExperimentalFeature | r | 試しに入っている新しい機能の一覧を出す
    Switch-Process | m | 今の PowerShell を、ほかのコマンドに置き換える（Windows では使えない）
  `);
}(typeof window === 'undefined' ? globalThis : window));
