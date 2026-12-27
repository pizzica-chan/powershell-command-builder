/* コマンドの紹介と、要約の文。書き方は base.js の冒頭 */
(function (root) {
  'use strict';
  const { add } = root.CmdletDict;

  add('file', `
    Get-ChildItem | r | {Path|LiteralPath~受け取った場所:今いる場所} の中にある[Filter: {Filter} に合う][Include: {Include} に合う][Hidden:隠し][Directory&!File:フォルダー][File&!Directory:ファイル][!Directory&!File:ファイルとフォルダー][Directory&File:ファイルとフォルダー]の[Name:名前だけの]一覧を出す[Force:（隠しファイルも）][Recurse:（中のフォルダーの中も、すべてたどる）][Depth&!Recurse:（中のフォルダーも {Depth} 段までたどる）][Exclude:。{Exclude} は除く] | ファイルとフォルダーの一覧を出す
    Get-Item | r | {Path|LiteralPath~受け取ったもの} の[Stream:中の、別の記録（ストリーム）{Stream} の]情報を取り出す | ファイルやフォルダーそのものの情報を取り出す
    New-Item | c | [ItemType=Directory:フォルダー ][ItemType=File:ファイル ][ItemType=SymbolicLink:シンボリックリンク ][ItemType=Junction:ジャンクション（フォルダーへのリンク） ][ItemType=HardLink:ハードリンク ][Path:{Path} ][Name&Path:の中に ][Name:{Name} ]を[Value&ItemType=SymbolicLink|ItemType=Junction|ItemType=HardLink: {Value} を指すように]作る[Value&!ItemType=SymbolicLink&!ItemType=Junction&!ItemType=HardLink:（中身は {Value}）][Force&!ItemType=Directory:（途中のフォルダーも作る。同じ名前のファイルは、作り直す）][Force&ItemType=Directory:（途中のフォルダーも作る。もうあれば、そのまま使う）] | ファイルやフォルダーを作る
    Copy-Item | c | {Path|LiteralPath~受け取ったファイル} を[Destination: {Destination} に]コピーする[Recurse:（中のものも、すべて）][ToSession:（別のパソコンへ）][FromSession:（別のパソコンから）] | ファイルやフォルダーをコピーする
    Move-Item | c | {Path|LiteralPath~受け取ったファイル} を[Destination: {Destination} に]移す[Force:（移す先に同じ名前のファイルがあれば、置き換える）] | ファイルやフォルダーを移す
    Remove-Item | c | {Path|LiteralPath~受け取ったもの} [Include:の中の {Include} ]を消す[Recurse:（中のものも、すべて）][Force:（隠しファイルと読み取り専用のファイルも）][Exclude:。{Exclude} は残す] | ファイルやフォルダーを消す
    Rename-Item | c | {Path|LiteralPath~受け取ったファイル} の名前を[NewName: {NewName} に]変える | ファイルやフォルダーの名前を変える
    Set-Item | c | {Path|LiteralPath~受け取ったもの} の値を[Value: {Value} に]変える | 環境変数や別名などの値を変える
    Clear-Item | c | {Path|LiteralPath~受け取ったもの} の中身を空にする（ものは残す） | 環境変数や変数などの中身を空にする
    Invoke-Item | m | {Path|LiteralPath~受け取ったファイル} を、決まっているアプリで開く | ファイルを、決まっているアプリで開く
    Test-Path | r | {Path|LiteralPath~受け取った場所} [!IsValid:が][PathType=Leaf&!IsValid:ファイルとして][PathType=Container&!IsValid:フォルダーとして][!IsValid:あるかを調べる][IsValid:の書き方が、場所として正しいかを調べる（あるかは調べない）][Include:（{Include} に合うものだけを見る）][Exclude:（{Exclude} は数えない）] | ファイルやフォルダーがあるかを調べる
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
    Get-PSDrive | r | [Name|LiteralName:ドライブ {Name|LiteralName} の情報][!Name&!LiteralName:使えるドライブ（C: や、環境変数の Env: など）の一覧]を出す[PSProvider:（種類は {PSProvider}）] | 使えるドライブの一覧を出す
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
    Import-Csv | r | {Path|LiteralPath~受け取ったファイル} を CSV として読み、1 行ずつデータにする[Delimiter:（区切りは {Delimiter}）][Header:（列の名前は {Header}）] | CSV ファイルを読む
    Export-Csv | c | {InputObject~受け取ったもの} を CSV にして {Path|LiteralPath} に[Append:書き足す][!Append:書き込む][Delimiter:（区切りは {Delimiter}）] | CSV ファイルに書き込む
    ConvertFrom-Csv | r | {InputObject~受け取った文字} を CSV として読み、データにする | CSV の文字を、データにする
    ConvertTo-Csv | r | {InputObject~受け取ったもの} を CSV の文字にする | データを CSV の文字にする
    ConvertFrom-Json | r | {InputObject~受け取った文字} を JSON として読み、データにする[AsHashtable:（ハッシュテーブルで返す）] | JSON の文字を、データにする
    ConvertTo-Json | r | {InputObject~受け取ったもの} を JSON の文字にする[Depth:（入れ子は {Depth} 段まで）][!Depth:（入れ子は 2 段まで）][Compress:（改行を入れない）] | データを JSON の文字にする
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
    Get-FormatData | r | [TypeName:型 {TypeName} の、]表示の形の設定を取り出す | 型ごとの、表示の形の設定を取り出す
    Update-FormatData | s | 表示の形の設定を[AppendPath|PrependPath: {AppendPath|PrependPath} から]読み込む | 表示の形の設定を読み込む
    Export-FormatData | c | 表示の形の設定を {Path|LiteralPath} に保存する | 表示の形の設定を、ファイルに保存する
    Export-Alias | c | 別名（短い名前）の一覧を {Path|LiteralPath} に保存する | 別名の一覧を、ファイルに保存する
    Import-Alias | s | 別名（短い名前）を {Path|LiteralPath} から読み込む | ファイルに保存した別名を読み込む
    Show-Markdown | r | {Path|LiteralPath|InputObject~受け取ったもの} の Markdown を、見やすい形で画面に出す[UseBrowser:（ブラウザーで開く）] | Markdown を、見やすい形で画面に出す
    Get-MarkdownOption | r | Markdown を画面に出すときの色などの設定を出す
    Set-MarkdownOption | s | Markdown を画面に出すときの色などの設定を変える
    ConvertTo-CliXml | r | {InputObject~受け取ったもの} を、あとで元のデータに戻せる XML にする | データを、あとで元に戻せる XML にする
    ConvertFrom-CliXml | r | {InputObject~受け取った文字} の XML を、元のデータに戻す | ConvertTo-CliXml で作った XML を、元のデータに戻す
  `);

  add('object', `
    Where-Object | r | 受け取ったものから、[FilterScript:{FilterScript} もの]だけを残す | 条件に合うものだけを残す
    ForEach-Object | i | 受け取ったものを 1 つずつ[Parallel:、同時に][MemberName:、{MemberName} にする][!MemberName:処理する] | 1 つずつ処理する
    Select-Object | r | {InputObject~受け取ったもの}[Property|ExpandProperty&First:のはじめの {First} 個][Property|ExpandProperty&Last:の終わりの {Last} 個]から[Property&!ExpandProperty:、{Property} だけ][ExpandProperty:、{ExpandProperty} の中身だけ][!Property&!ExpandProperty&First:、はじめの {First} 個][!Property&!ExpandProperty&Last:、終わりの {Last} 個][!Property&!ExpandProperty&!First&!Last&Index:、番号 {Index} のもの（はじめが 0）][!Property&!ExpandProperty&!First&!Last&!Index&Skip:、はじめの {Skip} 個を除いた残り][!Property&!ExpandProperty&!First&!Last&!Index&!Skip&SkipLast:、終わりの {SkipLast} 個を除いた残り][!Property&!ExpandProperty&!First&!Last&!Index&!Skip&!SkipLast&SkipIndex:、番号 {SkipIndex} のもの（はじめが 0）を除いた残り][!Property&!ExpandProperty&!First&!Last&!Index&!Skip&!SkipLast&!SkipIndex:、すべての項目]を取り出す[Property&ExpandProperty:（{Property} も付ける）][Skip&First:（はじめの {Skip} 個は飛ばす）][SkipLast&Property|ExpandProperty|First|Last|Index|Skip:（終わりの {SkipLast} 個は飛ばす）][Unique:（同じものは 1 つにする[!CaseInsensitive:。大文字と小文字は区別する]）] | 項目や個数を選んで取り出す
    Sort-Object | r | {InputObject~受け取ったもの}を[Property:、{Property} の][Descending:大きい順に][!Descending:小さい順に]並べ替える[Unique:（同じものは 1 つにする）][Top:（先頭の {Top} 個だけ）][Bottom:（末尾の {Bottom} 個だけ）] | 並べ替える
    Group-Object | r | {InputObject~受け取ったもの}を[Property:、{Property} が同じものごとに][!Property:同じものごとに]まとめて、個数を数える[AsHashTable:（ハッシュテーブルで返す）] | 同じものごとにまとめる
    Measure-Object | r | {InputObject~受け取ったもの}の[Property: {Property} の][Sum&!AllStats:合計、][Average&!AllStats:平均、][Maximum&!AllStats:最大、][Minimum&!AllStats:最小、][Line:行数、][Word:単語の数、][Character:文字の数、][StandardDeviation&!AllStats:標準偏差、][AllStats:合計、平均、最大、最小、標準偏差、]個数を求める | 個数、合計、平均、行数などを求める
    Get-Unique | r | {InputObject~受け取ったもの}から、続いている同じものを 1 つにする（先に並べ替えておく[!CaseInsensitive:。大文字と小文字は区別する]） | 続いている同じものを 1 つにする
    Tee-Object | c | {InputObject~受け取ったもの}を[FilePath|LiteralPath: {FilePath|LiteralPath} に書き込み][Variable:変数 {Variable} に入れ]ながら、次にも渡す | ファイルか変数に残しながら、次にも渡す
    Get-Member | r | {InputObject~受け取ったもの}が持つ[!Name&!MemberType:項目（プロパティ）と、できること（メソッド）][!Name&MemberType:項目やメソッドのうち、種類が {MemberType} のもの][Name:項目やメソッドのうち、{Name}][Name&MemberType:（種類は {MemberType}）]の一覧を出す[Static:（型そのものが持つもの）] | 持っている項目とメソッドの一覧を出す
    Add-Member | s | {InputObject~受け取ったもの}に項目[NotePropertyName: {NotePropertyName} ][Name: {Name} ]を足す | データに項目を足す
    New-Object | r | {TypeName|ComObject} のオブジェクトを作る | .NET や COM のオブジェクトを作る
    Update-List | m | {InputObject~受け取ったもの}[Property: の {Property} ]のリストの中身を変える[Add:（{Add} を足す）][Remove:（{Remove} を取り除く）][Replace:（{Replace} に置き換える）] | リストに足したり、取り除いたりする
  `);

  add('data', `
    Get-Date | r | [Date:{Date}][UnixTimeSeconds:1970 年 1 月 1 日（世界標準時）から {UnixTimeSeconds} 秒たった日時][!Date&!UnixTimeSeconds:今の日時][Year|Month|Day|Hour|Minute|Second:を、][Year:{Year} 年][Month:{Month} 月][Day:{Day} 日][Hour:{Hour} 時][Minute:{Minute} 分][Second:{Second} 秒][Year|Month|Day|Hour|Minute|Second:に替えて][!Year&!Month&!Day&!Hour&!Minute&!Second:を][Format: {Format} の形の文字で][UFormat: {UFormat} の形の文字で][Date&!Format&!UFormat:日時として][Date&!Format&!UFormat:読む][!Date|Format|UFormat:取り出す][AsUTC:（世界標準時で）][DisplayHint:（画面に出すのは {DisplayHint} の部分）] | 今の日時を取り出す
    Set-Date | c | パソコンの時計を {Date|Adjust~受け取った日時} に合わせる | パソコンの時計を合わせる
    New-TimeSpan | r | [Start|End:{Start:今} から {End:今} までの長さ][!Start&!End&Days:{Days} 日][!Start&!End&Hours:{Hours} 時間][!Start&!End&Minutes:{Minutes} 分][!Start&!End&Seconds:{Seconds} 秒][!Start&!End:の長さの時間]を[Start|End:求める][!Start&!End:作る] | 時間の長さを作る。2 つの日時の差も求められる
    Get-Random | r | [Minimum|Maximum:{Minimum:0} 以上 {Maximum:2147483647} 未満の数を][InputObject:{InputObject} から][~:受け取ったものから][!Minimum&!Maximum&!InputObject&!~:0 以上の数を][Count:、{Count} 個][!Shuffle:ランダムに選ぶ][Shuffle:、ランダムな順にすべて取り出す] | ランダムに選ぶ
    Get-SecureRandom | r | [InputObject:{InputObject} から、][~:受け取ったものから、][Minimum|Maximum:{Minimum:0} 以上 {Maximum:2147483647} 未満の、][!InputObject&!~:推測されにくい乱数を作る][InputObject|~:推測されにくい乱数で選ぶ][Count:（{Count} 個）] | 推測されにくい乱数を作る
    New-Guid | r | 重ならない ID（GUID）を新しく作る
    Out-String | r | {InputObject~受け取ったもの}を、画面に出すときの形の文字列にする[Stream:（1 行ずつ）] | 画面に出すときの形の文字列にする
    Join-String | r | {InputObject~受け取ったもの}を[Separator: {Separator} で]つないで、1 つの文字列にする | つないで 1 つの文字列にする
    ConvertTo-SecureString | r | {String~受け取った文字} を、暗号化した文字列（SecureString）にする | 文字を、暗号化した文字列にする
    ConvertFrom-SecureString | r | {SecureString~受け取ったもの} を、[AsPlainText:そのまま読める文字][!AsPlainText:保存できる形の文字]にする | 暗号化した文字列を、保存できる文字にする
    Measure-Command | i | {Expression} にかかる時間を計る | かかる時間を計る
    ConvertFrom-Markdown | r | {Path|LiteralPath|InputObject~受け取ったもの} の Markdown を HTML などにする | Markdown を HTML などにする
    ConvertFrom-String | r | {InputObject~受け取った文字} を[Delimiter: {Delimiter} で]区切って、項目を持つデータにする（Windows PowerShell 5.1 だけ） | 文字を区切って、項目を持つデータにする
    Convert-String | r | {InputObject~受け取った文字} を、例[Example: {Example} ]のとおりの形に変える（Windows PowerShell 5.1 だけ） | 文字を、例のとおりの形に変える
    ConvertFrom-SddlString | r | {Sddl~受け取った文字} のアクセス権の記号（SDDL）を、読める形にする | アクセス権の記号（SDDL）を、読める形にする
    Import-LocalizedData | r | 使っている言語に合う文の一覧[FileName: {FileName} ]を読む[BindingVariable:（変数 {BindingVariable} に入れる）] | 使っている言語に合う文の一覧を、ファイルから読む
  `);

  add('out', `
    Write-Output | r | {InputObject~受け取ったもの} を次に渡す（渡す先がなければ、画面に出る） | 値を次に渡す。渡す先がなければ画面に出る
    Write-Host | r | [Object:{Object} を画面に出す][~&!Object:受け取ったものを画面に出す][!~&!Object&!NoNewline:改行だけを画面に出す][!~&!Object&NoNewline:何も出さない][ForegroundColor:（文字の色は {ForegroundColor}）][Object&NoNewline:（改行しない）] | 画面に文字を出す
    Write-Error | r | エラーとして {Message|Exception|ErrorRecord~受け取った文字} を出す | エラーを出す
    Write-Warning | r | 警告として {Message~受け取った文字} を出す | 警告を出す
    Write-Verbose | r | 詳しい経過として {Message~受け取った文字} を出す[!Verbose:（-Verbose を付けて動かしたときだけ見える）] | 詳しい経過を出す（ふだんは見えない）
    Write-Debug | r | 調査用に {Message~受け取った文字} を出す[!Debug:（-Debug を付けて動かしたときだけ見える）] | 調査用の文を出す（ふだんは見えない）
    Write-Information | r | お知らせとして {MessageData} を出す | お知らせを出す
    Write-Progress | r | [!Completed:進み具合を「{Activity}」[PercentComplete:（{PercentComplete}%）]として画面に出す][Completed:進み具合「{Activity}」の表示を消す] | 進み具合を画面に出す
    Read-Host | r | [Prompt:{Prompt} と出して、]キーボードからの入力を待つ[AsSecureString:（打った文字は隠す）][MaskInput:（打った文字は隠す）] | キーボードからの入力を待つ
    Out-Host | r | {InputObject~受け取ったもの}を画面に出す[Paging:（1 画面ずつ）] | 画面に出す
    Out-Null | r | {InputObject~受け取ったもの}を捨てて、画面に出さない | 結果を捨てて、画面に出さない
    Out-GridView | r | {InputObject~受け取ったもの}を、並べ替えや絞り込みのできる別の画面に出す[PassThru:（選んだものを次に渡す）][OutputMode:（選んだものを次に渡す）] | 並べ替えや絞り込みのできる別の画面に出す
    Out-Printer | c | {InputObject~受け取ったもの}を[Name:プリンター {Name} で][!Name:既定のプリンターで]印刷する | 印刷する
    Out-Default | r | {InputObject~受け取ったもの}を、既定の形式で画面に出す | 既定の形式で画面に出す
    Format-Table | r | {InputObject~受け取ったもの}を[Property:、{Property} の]表の形で出す[GroupBy:（{GroupBy} が変わるごとに表を分ける）][Wrap:（長い文字は折り返す）][HideTableHeaders:（見出しは出さない）] | 表の形で出す
    Format-List | r | {InputObject~受け取ったもの}を[Property:、{Property} だけ]「項目 : 値」の形で縦に並べて出す | 「項目 : 値」の形で縦に並べて出す
    Format-Wide | r | {InputObject~受け取ったもの}の[Property: {Property} ][!Property:名前]だけを、横に並べて出す[Column:（{Column} 列）] | 名前だけを横に並べて出す
    Format-Custom | r | {InputObject~受け取ったもの}を、中の入れ子までそのままの形で出す | 中の入れ子までそのままの形で出す
    Clear-Host | s | 画面を消してきれいにする
    Get-Host | r | 使っている PowerShell の画面の情報を出す
    Show-Command | r | [Name:{Name} の]引数を入れる画面を開く | 引数を入れて実行できる画面を開く
    Start-Transcript | c | 画面に出たものを[Path|LiteralPath: {Path|LiteralPath} に][!Path&!LiteralPath:ファイルに]記録し始める[Append:（書き足す）] | 画面に出たものの記録を始める
    Stop-Transcript | c | 画面の記録を終える
  `);

  add('process', `
    Get-Process | r | [ComputerName:{ComputerName} で]動いているプロセス[Name: {Name} ][Id:（ID は {Id}）]の一覧を出す[IncludeUserName:（動かしているユーザーも）] | 動いているプロセスの一覧を出す
    Stop-Process | c | プロセス {Name|Id|InputObject~（受け取ったもの）} を止める[Force:（確かめずに）] | プロセスを止める
    Start-Process | m | {FilePath} を[ArgumentList: {ArgumentList} を付けて][Verb=RunAs:管理者として][!Verb:別に][Verb&!Verb=RunAs:、操作 {Verb} で]動かす[Wait:（終わるまで待つ）] | アプリやコマンドを別に動かす
    Wait-Process | r | プロセス {Name|Id|InputObject~（受け取ったもの）} が終わるのを待つ[Timeout:（{Timeout} 秒まで）] | プロセスが終わるのを待つ
    Debug-Process | m | プロセス {Name|Id|InputObject~（受け取ったもの）} にデバッガーをつなぐ | プロセスにデバッガーをつなぐ
    Get-Service | r | [ComputerName:{ComputerName} の][Name|DisplayName:サービス {Name|DisplayName}][!Name&!DisplayName:すべてのサービス]の状態を出す[Exclude:（{Exclude} は除く）] | サービスの状態を出す
    Start-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} を始める | サービスを始める
    Stop-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} を止める[Force:（頼っているほかのサービスも）] | サービスを止める
    Restart-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} をいったん止めて、もう一度始める[Force:（頼っているほかのサービスも）] | サービスを再起動する
    Suspend-Service | c | サービス {Name|DisplayName|InputObject~（受け取ったもの）} を一時停止する | サービスを一時停止する
    Resume-Service | c | 一時停止したサービス {Name|DisplayName|InputObject~（受け取ったもの）} を再開する | 一時停止したサービスを再開する
    Set-Service | c | サービス {Name|InputObject~（受け取ったもの）} の[StartupType:始まり方を {StartupType} に][Status:状態を {Status} に][!StartupType&!Status:設定を]変える | サービスの設定を変える
    New-Service | c | サービス {Name} を作る（動かすのは {BinaryPathName}） | サービスを新しく作る
    Remove-Service | c | サービス {Name|InputObject~（受け取ったもの）} を消す | サービスを消す
    Start-Sleep | r | [Milliseconds:{Milliseconds} ミリ秒][Seconds:{Seconds} 秒][Duration:{Duration} の間]待つ | 決めた時間だけ待つ
    Get-Counter | r | [ComputerName:{ComputerName} の][Counter:{Counter} の][!ListSet:性能の値（CPU の使用率など）を調べる][ListSet:調べられる性能の値の一覧（{ListSet}）を出す][Continuous:（止めるまで続ける）][MaxSamples:（{MaxSamples} 回）] | CPU の使用率などの性能の値を調べる
    Get-Uptime | r | パソコンが起動してからの時間を出す[Since:（起動した日時で）] | パソコンが起動してからの時間を出す
  `);

  add('system', `
    Get-ComputerInfo | r | パソコンの OS や機器の情報を[Property: {Property} だけ][!Property:まとめて]出す | パソコンの OS や機器の情報をまとめて出す
    Get-CimInstance | r | [ComputerName:{ComputerName} の、][ClassName:{ClassName} の][Query:問い合わせ {Query} に合う][InputObject:{InputObject} の、今の]情報を取り出す[Filter:（{Filter} に合うものだけ）][Property:（{Property} だけ）] | Windows の管理情報（CIM / WMI）を取り出す
    Get-CimClass | r | 管理情報（CIM）のクラス[ClassName: {ClassName} ][Namespace:（名前空間は {Namespace}）]を調べる | 管理情報（CIM）のクラスを調べる
    Invoke-CimMethod | c | [ClassName:{ClassName} の][InputObject:{InputObject} の][Query:問い合わせ {Query} に合うものの][~:受け取ったものの]操作 {MethodName} を行う | 管理情報（CIM）の操作を行う
    Set-CimInstance | c | 管理情報 {InputObject|Query~（受け取ったもの）} の値を変える | 管理情報（CIM）の値を変える
    New-CimInstance | c | {ClassName} の管理情報を新しく作る | 管理情報（CIM）を新しく作る
    Remove-CimInstance | c | 管理情報 {InputObject|Query~（受け取ったもの）} を消す | 管理情報（CIM）を消す
    New-CimSession | s | [ComputerName:{ComputerName} と]管理情報を調べるための接続を作る | 管理情報を調べるための接続を作る
    Get-CimSession | r | 管理情報を調べるための接続の一覧を出す
    Remove-CimSession | s | 管理情報を調べるための接続を切る
    Get-WmiObject | r | [ComputerName:{ComputerName} の、][Class:{Class} の][Query:問い合わせ {Query} に合う][!List:情報を取り出す][List:クラスの一覧を出す][Filter:（{Filter} に合うものだけ）]（Windows PowerShell 5.1 だけ。新しくは Get-CimInstance を使う） | Windows の管理情報を取り出す（旧式のコマンド）
    Invoke-WmiMethod | c | [Class|Path:{Class|Path} の]操作 {Name} を行う（Windows PowerShell 5.1 だけ） | 管理情報の操作を行う（旧式のコマンド）
    Restart-Computer | c | [ComputerName:{ComputerName}][!ComputerName:このパソコン]を再起動する[Force:（ほかの人が使っていても、すぐに）] | パソコンを再起動する
    Stop-Computer | c | [ComputerName:{ComputerName}][!ComputerName:このパソコン]の電源を切る[Force:（すぐに）] | パソコンの電源を切る
    Rename-Computer | c | [ComputerName:{ComputerName} の][!ComputerName:パソコンの]名前を {NewName} に変える[Restart:（そのあと再起動する）] | パソコンの名前を変える
    Add-Computer | c | このパソコンを[DomainName:ドメイン {DomainName} ][WorkgroupName:ワークグループ {WorkgroupName} ][!DomainName&!WorkgroupName:ドメインやワークグループ]に入れる | ドメインやワークグループに入れる
    Checkpoint-Computer | c | 復元ポイント「{Description}」を作る | Windows の復元ポイントを作る
    Get-ComputerRestorePoint | r | Windows の復元ポイントの一覧を出す
    Get-EventLog | r | [ComputerName:{ComputerName} の]イベントログ[!List: {LogName} から][Newest:新しい {Newest} 件の][!List:記録を取り出す][List:の種類の一覧を出す][EntryType:（種類は {EntryType}）][Source:（出したのは {Source}）]（Windows PowerShell 5.1 だけ） | イベントログを読む（旧式のコマンド）
    Get-WinEvent | r | [LogName:イベントログ {LogName} の][ProviderName:{ProviderName} が書き込んだ][Path:{Path} の][!LogName&!ProviderName&!Path&!ListLog&!ListProvider:イベントログの][ListLog:イベントログ {ListLog} の設定や大きさ][ListProvider:記録を書き込むプログラム {ListProvider} の情報][!ListLog&!ListProvider:記録][FilterHashtable:のうち、{FilterHashtable} もの]を[MaxEvents&!Oldest:、新しい順に {MaxEvents} 件][MaxEvents&Oldest:、古い順に {MaxEvents} 件]取り出す | イベントログを読む
    Write-EventLog | c | イベントログ {LogName} に {Message} を書き込む（Windows PowerShell 5.1 だけ） | イベントログに書き込む
    New-EventLog | c | イベントログ {LogName} に、書き込む元 {Source} を登録する（Windows PowerShell 5.1 だけ） | イベントログの書き込み元を登録する
    Clear-EventLog | c | イベントログ {LogName} の記録をすべて消す（Windows PowerShell 5.1 だけ） | イベントログの記録をすべて消す
    Get-HotFix | r | 入っている Windows の更新プログラム[Id: {Id} ]の一覧を出す | 入っている Windows の更新プログラムの一覧を出す
    Get-TimeZone | r | [ListAvailable:選べるタイムゾーンの一覧][Name:{Name} に合うタイムゾーン][Id:ID が {Id} のタイムゾーン][!ListAvailable&!Name&!Id:今のタイムゾーン]を出す | タイムゾーンを調べる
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
    Limit-EventLog | c | イベントログ {LogName} の[MaximumSize:大きさの上限を {MaximumSize} に][RetentionDays&MaximumSize:、][RetentionDays:残す日数を {RetentionDays} 日に][OverflowAction&!MaximumSize&!RetentionDays:、上限になったときの動きを {OverflowAction} に][!MaximumSize&!RetentionDays&!OverflowAction:大きさや残し方の決まりを]変える（Windows PowerShell 5.1 だけ） | イベントログの大きさの上限と、残す日数を変える
    Show-EventLog | r | イベントビューアーを開く（Windows PowerShell 5.1 だけ）
    Remove-EventLog | c | イベントログ[LogName: {LogName} ][Source:に書き込むプログラムの登録 {Source} ]を消す（Windows PowerShell 5.1 だけ） | イベントログを消す
    New-WinEvent | c | イベントログに、{ProviderName} の番号 {Id} の記録を書き込む | イベントログに記録を書き込む
    Import-Counter | r | 性能の記録 {Path} を読む（Windows PowerShell 5.1 だけ） | ファイルに保存した、性能の記録を読む
    Export-Counter | c | {InputObject~受け取った性能の値} を {Path} に保存する（Windows PowerShell 5.1 だけ） | 性能の値を、ファイルに保存する
    Get-ControlPanelItem | r | コントロールパネルの項目[Name: {Name} ]の一覧を出す（Windows PowerShell 5.1 だけ） | コントロールパネルの項目の一覧を出す
    Show-ControlPanelItem | r | コントロールパネルの項目 {Name~（受け取ったもの）} を開く（Windows PowerShell 5.1 だけ） | コントロールパネルの項目を開く
    Remove-Computer | c | [ComputerName:{ComputerName} ][!ComputerName:このパソコン]をドメインから外す[Restart:（そのあと再起動する）]（Windows PowerShell 5.1 だけ） | パソコンをドメインから外す
    Test-ComputerSecureChannel | m | このパソコンとドメインの信頼関係が正しいかを調べる[Repair:。壊れていれば直す]（Windows PowerShell 5.1 だけ） | パソコンとドメインの信頼関係が正しいかを調べる
    Reset-ComputerMachinePassword | c | ドメインに登録してある、このパソコンのパスワードを新しくする（Windows PowerShell 5.1 だけ） | ドメインに登録してある、パソコンのパスワードを新しくする
    Enable-ComputerRestore | c | ドライブ {Drive} で、復元ポイントを作れるようにする（Windows PowerShell 5.1 だけ） | 復元ポイントを作れるようにする
    Disable-ComputerRestore | c | ドライブ {Drive} で、復元ポイントを作らないようにする（Windows PowerShell 5.1 だけ） | 復元ポイントを作らないようにする
    Restore-Computer | c | パソコンを、復元ポイント {RestorePoint} の状態に戻す（Windows PowerShell 5.1 だけ） | パソコンを、復元ポイントの状態に戻す
    Get-CimAssociatedInstance | r | {InputObject~受け取ったもの} とつながりのある管理情報[ResultClassName:（{ResultClassName} だけ）]を取り出す | つながりのある管理情報（CIM）を取り出す
    New-CimSessionOption | r | 管理情報（CIM）を調べる接続の、細かい設定を用意する
    Register-CimIndicationEvent | s | [ClassName:{ClassName} の][Query:問い合わせ {Query} の]出来事が起きたときに、知らせを受け取れるようにする[Action:（起きたら、決めたことを動かす）] | 管理情報（CIM）の変化の知らせを受け取れるようにする
    Register-WmiEvent | s | [Class:{Class} の][Query:問い合わせ {Query} の]出来事が起きたときに、知らせを受け取れるようにする[Action:（起きたら、決めたことを動かす）]（Windows PowerShell 5.1 だけ） | 管理情報の変化の知らせを受け取れるようにする（旧式のコマンド）
    Remove-WmiObject | c | 管理情報 {InputObject|Path|Class~（受け取ったもの）} を消す（Windows PowerShell 5.1 だけ） | 管理情報を消す（旧式のコマンド）
    Set-WmiInstance | c | 管理情報 {InputObject|Path|Class~（受け取ったもの）} の値を変えるか、新しく作る（Windows PowerShell 5.1 だけ） | 管理情報の値を変えるか、新しく作る（旧式のコマンド）
    Get-PrinterDriver | r | プリンタードライバー[Name: {Name} ]の一覧を出す | プリンタードライバーの一覧を出す
    Get-PrinterPort | r | プリンターのポート（つなぎ先）[Name: {Name} ]の一覧を出す | プリンターのポート（つなぎ先）の一覧を出す
    Get-PrinterProperty | r | プリンター[PrinterName: {PrinterName} ]の詳しい項目[PropertyName: {PropertyName} ]を出す | プリンターの詳しい項目を出す
    Get-PrintConfiguration | r | プリンター[PrinterName: {PrinterName} ]の印刷の設定（用紙、両面、カラーなど）を出す | 印刷の設定（用紙、両面、カラーなど）を出す
    Add-PrinterDriver | c | プリンタードライバー {Name} を入れる | プリンタードライバーを入れる
    Add-PrinterPort | c | プリンターのポート（つなぎ先）{Name} を作る[PrinterHostAddress:（相手は {PrinterHostAddress}）] | プリンターのポート（つなぎ先）を作る
    Remove-PrinterDriver | c | プリンタードライバー[Name: {Name} ]を消す | プリンタードライバーを消す
    Remove-PrinterPort | c | プリンターのポート（つなぎ先）[Name: {Name} ]を消す | プリンターのポート（つなぎ先）を消す
    Rename-Printer | c | プリンター[Name: {Name} ]の名前を {NewName} に変える | プリンターの名前を変える
    Set-Printer | c | プリンター[Name: {Name} ]の設定を変える[Shared:（共有するかを {Shared} に）][DriverName:（ドライバーを {DriverName} に）][PortName:（ポートを {PortName} に）] | プリンターの設定（共有、ドライバー、ポートなど）を変える
    Set-PrinterProperty | c | プリンター[PrinterName: {PrinterName} ]の項目 {PropertyName} を {Value} に変える | プリンターの詳しい項目を変える
    Set-PrintConfiguration | c | プリンター[PrinterName: {PrinterName} ]の印刷の設定（用紙、両面、カラーなど）を変える | 印刷の設定（用紙、両面、カラーなど）を変える
    Suspend-PrintJob | c | 印刷ジョブ[ID: {ID} ][PrinterName:（プリンターは {PrinterName}）]を一時停止する | 印刷ジョブを一時停止する
    Resume-PrintJob | c | 止めている印刷ジョブ[ID: {ID} ][PrinterName:（プリンターは {PrinterName}）]を再開する | 止めている印刷ジョブを再開する
    Restart-PrintJob | c | 印刷ジョブ[ID: {ID} ][PrinterName:（プリンターは {PrinterName}）]を、はじめからやり直す | 印刷ジョブを、はじめからやり直す
    Get-WinUserLanguageList | r | 自分の言語の一覧（優先する順）を出す
    New-WinUserLanguageList | s | 言語 {Language} を入れた、言語の一覧を作る（設定はまだ変わらない） | 言語の一覧を作る（設定はまだ変わらない）
    Set-WinUserLanguageList | c | 自分の言語の一覧を {LanguageList} に変える（書いていない言語は、一覧から外れる） | 自分の言語の一覧を変える
    Set-Culture | c | 自分の地域の設定（日付や数の書き方）を {CultureInfo~受け取ったもの} に変える | 自分の地域の設定（日付や数の書き方）を変える
    Get-WinHomeLocation | r | 自分の国や地域の設定を出す
    Set-WinHomeLocation | c | 自分の国や地域の設定を、番号 {GeoId} のものに変える | 自分の国や地域の設定を変える
    Set-WinSystemLocale | c | Windows のシステムロケール（Unicode ではない古いアプリで使う言語）を {SystemLocale} に変える | システムロケール（古いアプリで使う言語）を変える
    Get-WinUILanguageOverride | r | 画面の表示に使う言語を、決めて変えているかを出す
    Set-WinUILanguageOverride | c | 画面の表示に使う言語を[Language: {Language} に変える][!Language:決めずに、言語の一覧に合わせる] | 画面の表示に使う言語を変える
    Get-WinDefaultInputMethodOverride | r | いつも使う入力方式（IME など）を、決めて変えているかを出す
    Set-WinDefaultInputMethodOverride | c | いつも使う入力方式（IME など）を[InputTip: {InputTip} に変える][!InputTip:決めずに、言語の一覧に合わせる] | いつも使う入力方式（IME など）を変える
    Get-WinLanguageBarOption | r | 言語バーの設定を出す
    Set-WinLanguageBarOption | c | 言語バーの設定を変える
    Get-WinCultureFromLanguageListOptOut | r | 地域の設定を、言語の一覧に合わせないようにしているかを出す
    Set-WinCultureFromLanguageListOptOut | c | 地域の設定を、言語の一覧に合わせないかを {OptOut} にする | 地域の設定を、言語の一覧に合わせるかを決める
    Get-WinAcceptLanguageFromLanguageListOptOut | r | Web サイトに伝える言語を、言語の一覧に合わせないようにしているかを出す
    Set-WinAcceptLanguageFromLanguageListOptOut | c | Web サイトに伝える言語を、言語の一覧に合わせないかを {OptOut} にする | Web サイトに伝える言語を、言語の一覧に合わせるかを決める
    Get-PnpDeviceProperty | r | デバイス[InstanceId: {InstanceId} ]の詳しい項目[KeyName: {KeyName} ]を出す | デバイスの詳しい項目を出す
    Get-WindowsUpdateLog | c | Windows Update の記録を、読める形にまとめて {LogPath:デスクトップの WindowsUpdate.log} に書き出す | Windows Update の記録を、読める形のファイルに書き出す
    Get-MpThreatCatalog | r | ウイルス対策（Microsoft Defender）が見つけられる脅威[ThreatID: {ThreatID} ]の一覧を出す | ウイルス対策が見つけられる脅威の一覧を出す
    Get-MpThreat | r | このパソコンで見つかった脅威[ThreatID: {ThreatID} ]の記録を出す | このパソコンで見つかった脅威の記録を出す
    Remove-MpThreat | c | このパソコンで動いている脅威（ウイルスなど）を取り除く
    Start-MpWDOScan | c | パソコンを再起動して、Windows が動く前にウイルスを調べる（オフラインスキャン）
    Get-WindowsCapability | r | [Online:今動いている Windows の][Path:イメージ {Path} の]追加の機能（あとから入れられる部品）[Name: {Name} ]の一覧を出す | Windows の追加の機能（あとから入れられる部品）の一覧を出す
    Add-WindowsCapability | c | [Online:今動いている Windows に][Path:イメージ {Path} に]追加の機能[Name: {Name} ]を入れる | Windows の追加の機能を入れる
    Remove-WindowsCapability | c | [Online:今動いている Windows から][Path:イメージ {Path} から]追加の機能[Name: {Name} ]を消す | Windows の追加の機能を消す
    Get-WindowsPackage | r | [Online:今動いている Windows に][Path:イメージ {Path} に]入っているパッケージ（更新プログラムなど）の一覧を出す | 入っているパッケージ（更新プログラムなど）の一覧を出す
    Add-WindowsPackage | c | [Online:今動いている Windows に][Path:イメージ {Path} に]更新プログラムなどのパッケージ[PackagePath: {PackagePath} ]を入れる | 更新プログラムなどのパッケージ（.cab、.msu）を入れる
    Remove-WindowsPackage | c | [Online:今動いている Windows から][Path:イメージ {Path} から]パッケージ[PackageName: {PackageName} ][PackagePath: {PackagePath} ]を消す | 更新プログラムなどのパッケージを消す
    Get-WindowsDriver | r | [Online:今動いている Windows に][Path:イメージ {Path} に]入っているドライバーの一覧を出す[All:（はじめから入っているものも）] | 入っているドライバーの一覧を出す
    Export-WindowsDriver | c | [Online:今動いている Windows の][Path:イメージ {Path} の]あとから入れたドライバーを、すべて {Destination} に書き出す | あとから入れたドライバーを、フォルダーに書き出す
    Add-WindowsDriver | c | イメージ {Path} にドライバー[Driver: {Driver} ]を入れる[Recurse:（中のフォルダーのものも）] | Windows のイメージにドライバーを入れる
    Remove-WindowsDriver | c | イメージ {Path} からドライバー[Driver: {Driver} ]を消す | Windows のイメージからドライバーを消す
    Repair-WindowsImage | m | [Online:今動いている Windows の][Path:イメージ {Path} の]部品が壊れていないかを[RestoreHealth:調べて、直す][!RestoreHealth:調べる] | Windows の部品が壊れていないかを調べて直す
    Get-WindowsImage | r | [ImagePath:{ImagePath} に入っている Windows のイメージ][!ImagePath:今開いている Windows のイメージ]の一覧を出す | Windows のイメージ（.wim など）の情報を出す
    Get-WindowsImageContent | r | イメージ {ImagePath} に入っているファイルの一覧を出す | Windows のイメージに入っているファイルの一覧を出す
    Mount-WindowsImage | c | イメージ[ImagePath: {ImagePath} ]をフォルダー {Path} に[ReadOnly:開く（読むだけ）][!ReadOnly:開いて、中身を変えられるようにする] | Windows のイメージを、フォルダーに開く
    Dismount-WindowsImage | c | {Path} に開いた Windows のイメージを閉じる[Save:（変えた所を保存する）][Discard:（変えた所は捨てる）] | 開いた Windows のイメージを閉じる
    Save-WindowsImage | c | {Path} に開いた Windows のイメージの、変えた所を保存する（開いたまま） | 開いた Windows のイメージの、変えた所を保存する
    New-WindowsImage | c | {CapturePath} の中身から、イメージのファイル {ImagePath} を作る | フォルダーやドライブの中身から、イメージのファイルを作る
    Add-WindowsImage | c | {CapturePath} の中身を、もうあるイメージのファイル {ImagePath} に足す | もうあるイメージのファイルに、中身を足す
    Expand-WindowsImage | c | イメージ {ImagePath} の中身を {ApplyPath} に展開する | Windows のイメージを展開する
    Export-WindowsImage | c | イメージ {SourceImagePath} を、別のファイル {DestinationImagePath} に書き出す | Windows のイメージを、別のファイルに書き出す
    Split-WindowsImage | c | イメージ {ImagePath} を、{FileSize} MB ずつのファイルに分ける | Windows のイメージを、いくつかのファイルに分ける
    Remove-WindowsImage | c | {ImagePath} から、中のイメージ[Name: {Name} ][Index:（{Index} 番）]を消す | ファイルの中の Windows のイメージを消す
    Clear-WindowsCorruptMountPoint | c | 壊れて閉じられなくなったイメージの、残りものを片付ける
    Get-WindowsEdition | r | [Online:今動いている Windows の][Path:イメージ {Path} の]エディション（Home、Pro など）を出す[Target:（変えられる先の一覧）] | Windows のエディション（Home、Pro など）を出す
    Set-WindowsEdition | c | イメージ {Path} を、上のエディション {Edition} に変える | Windows のイメージを、上のエディションに変える
    Set-WindowsProductKey | c | イメージ {Path} のプロダクトキーを {ProductKey} にする | Windows のイメージのプロダクトキーを決める
    Use-WindowsUnattend | c | [Online:今動いている Windows に][Path:イメージ {Path} に]応答ファイル {UnattendPath} の設定を当てはめる | 応答ファイルの設定を、Windows に当てはめる
    Start-OSUninstall | c | 今の Windows を消して、前に入っていた版の Windows に戻す
  `);

  add('net', `
    Test-Connection | r | {ComputerName|TargetName~受け取った相手} に ping を送り、つながるかを調べる[Count:（{Count} 回）][Quiet:（結果は True か False だけ）][TcpPort:（TCP ポート {TcpPort} につながるかを見る）] | ping を送って、つながるかを調べる
    Test-NetConnection | r | {ComputerName:インターネット} に[Port: TCP ポート {Port} で][CommonTCPPort: {CommonTCPPort} のポートで]つながるかを調べる[TraceRoute:（経路も）] | 相手やポートにつながるかを調べる
    Invoke-WebRequest | r | {Uri} に[Method: {Method} の][CustomMethod: {CustomMethod} の]要求を[Body|Form|InFile:、{Body|Form|InFile} を付けて]送り、返ってきたページを受け取る[OutFile:。中身は {OutFile} に保存する] | Web のページやファイルを取ってくる
    Invoke-RestMethod | r | {Uri} に[Method: {Method} の][CustomMethod: {CustomMethod} の]要求を[Body|Form|InFile:、{Body|Form|InFile} を付けて]送り、返ってきた JSON などをデータにする[OutFile:。中身は {OutFile} に保存する] | Web API を呼び、結果をデータにする
    Start-BitsTransfer | c | {Source} を {Destination:今いる場所} に、バックグラウンドで転送する[Asynchronous:（終わるのを待たない）] | 大きなファイルをバックグラウンドで転送する
    Resolve-DnsName | r | {Name~受け取った名前} を DNS で引く[Type:（種類は {Type}）][Server:（{Server} に聞く）] | 名前から IP アドレスなどを調べる（DNS）
    Clear-DnsClientCache | c | DNS キャッシュを消す
    Get-DnsClientCache | r | DNS キャッシュを出す
    Get-DnsClientServerAddress | r | 使っている DNS サーバーの一覧を出す
    Set-DnsClientServerAddress | c | [InterfaceAlias:{InterfaceAlias} の ][InterfaceIndex:番号 {InterfaceIndex} の ]DNS サーバーを[ServerAddresses: {ServerAddresses} に変える][ResetServerAddresses:自動に戻す] | DNS サーバーを変える
    Get-NetIPAddress | r | [~:受け取ったものに]割り当ててある IP アドレス[InterfaceAlias:（{InterfaceAlias}）][AddressFamily:（{AddressFamily}）][IPAddress:（{IPAddress}）]の一覧を出す | IP アドレスの一覧を出す
    New-NetIPAddress | c | [InterfaceAlias:{InterfaceAlias} に ][InterfaceIndex:番号 {InterfaceIndex} に ]IP アドレス {IPAddress} を付ける[PrefixLength:（ネットワークの部分は {PrefixLength} ビット）][DefaultGateway:（外への出口は {DefaultGateway}）] | IP アドレスを付ける
    Remove-NetIPAddress | c | IP アドレス[IPAddress: {IPAddress} ]を外す | IP アドレスを外す
    Set-NetIPInterface | c | [InterfaceAlias:{InterfaceAlias} の ][InterfaceIndex:番号 {InterfaceIndex} の ]IP の設定を変える[Dhcp:（DHCP は {Dhcp}）] | IP の設定（DHCP など）を変える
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
    New-NetFirewallRule | c | ファイアウォールに規則「{DisplayName}」を足す[Action:（動きは {Action}）] | ファイアウォールに規則を足す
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
    Set-NetIPAddress | c | [InterfaceAlias:「{InterfaceAlias}」の][IPAddress:IP アドレス {IPAddress} の][!IPAddress:IP アドレスの]設定を変える[PrefixLength:（サブネットは /{PrefixLength}）] | IP アドレスの設定を変える
    Get-NetIPInterface | r | ネットワークの接続口[InterfaceAlias:「{InterfaceAlias}」]の IP の設定（優先の順や DHCP など）を出す | ネットワークの接続口ごとの、IP の設定を出す
    Set-NetRoute | c | [DestinationPrefix:{DestinationPrefix} への]経路の設定を変える[RouteMetric:（優先の順は {RouteMetric}）] | 経路の設定を変える
    Rename-NetAdapter | c | ネットワークアダプター {Name|InterfaceDescription~（受け取ったもの）} の名前を {NewName} に変える | ネットワークアダプターの名前を変える
    Get-NetAdapterStatistics | r | ネットワークアダプター[Name: {Name} ]が送り受けした量を出す | ネットワークアダプターが送り受けした量を出す
    Set-DnsClient | c | [InterfaceAlias:「{InterfaceAlias}」の]DNS の使い方の設定を変える | DNS の使い方の設定を変える
    Get-SmbConnection | r | つないでいる共有フォルダー[ServerName:（{ServerName}）]の一覧を出す | つないでいる共有フォルダーの一覧を出す
    Set-SmbShare | c | 共有フォルダー {Name~（受け取ったもの）} の設定を変える | 共有フォルダーの設定を変える
    Get-SmbShareAccess | r | 共有フォルダー {Name~（受け取ったもの）} を使える人の一覧を出す | 共有フォルダーを使える人の一覧を出す
    Grant-SmbShareAccess | c | 共有フォルダー {Name~（受け取ったもの）} を、{AccountName} が使えるようにする[AccessRight:（{AccessRight}）] | 共有フォルダーを使える人を足す
    Revoke-SmbShareAccess | c | 共有フォルダー {Name~（受け取ったもの）} を、{AccountName} が使えないようにする | 共有フォルダーを使える人から外す
    Add-VpnConnection | c | VPN の接続 {Name} （相手は {ServerAddress}）を足す | VPN の接続を足す
    Remove-VpnConnection | c | VPN の接続 {Name~（受け取ったもの）} を消す | VPN の接続を消す
    Get-DnsClient | r | ネットワークアダプター[InterfaceAlias: {InterfaceAlias} ]ごとの、DNS の設定（接続のサフィックスなど）を出す | アダプターごとの DNS の設定を出す
    Get-DnsClientGlobalSetting | r | パソコン全体の DNS の設定（サフィックスを探す順番など）を出す
    Set-DnsClientGlobalSetting | c | パソコン全体の DNS の設定を変える[SuffixSearchList:（サフィックスを探す順番を {SuffixSearchList} に）] | パソコン全体の DNS の設定を変える
    Register-DnsClient | c | このパソコンの名前と IP アドレスを、DNS サーバーに登録し直す
    Get-BitsTransfer | r | バックグラウンドの転送（BITS）[Name: {Name} ][AllUsers:（すべてのユーザーのもの）]の一覧を出す | バックグラウンドの転送（BITS）の一覧を出す
    Add-BitsFile | c | バックグラウンドの転送に、ファイル {Source} を足す[Destination:（保存先は {Destination}）] | バックグラウンドの転送に、ファイルを足す
    Set-BitsTransfer | c | バックグラウンドの転送の設定を変える[Priority:（優先度を {Priority} に）] | バックグラウンドの転送の設定を変える
    Suspend-BitsTransfer | c | バックグラウンドの転送を一時停止する
    Resume-BitsTransfer | c | 止まっているバックグラウンドの転送を再開する[Asynchronous:（終わるのを待たない）] | 止まっているバックグラウンドの転送を再開する
    Complete-BitsTransfer | c | 終わったバックグラウンドの転送を片付けて、受け取ったファイルを使えるようにする
    Remove-BitsTransfer | c | バックグラウンドの転送を取り消す（途中までのファイルも消える） | バックグラウンドの転送を取り消す
    Close-SmbSession | c | 共有フォルダーにつないでいる相手[ClientUserName: {ClientUserName} ][ClientComputerName:（{ClientComputerName} から）]の接続を切る | 共有フォルダーにつないでいる相手の接続を切る
    Block-SmbShareAccess | c | 共有フォルダー[Name: {Name} ]に、{AccountName} が入れないようにする | 共有フォルダーに、入れない人を足す
    Unblock-SmbShareAccess | c | 共有フォルダー[Name: {Name} ]の、{AccountName} が入れない設定を消す | 共有フォルダーの、入れない人の設定を消す
    Get-SmbServerConfiguration | r | ファイル共有（SMB）の、共有する側の設定を出す
    Set-SmbServerConfiguration | c | ファイル共有（SMB）の、共有する側の設定を変える[EnableSMB1Protocol:（SMB 1.0 を使うかを {EnableSMB1Protocol} に）] | ファイル共有（SMB）の、共有する側の設定を変える
    Get-SmbClientConfiguration | r | ファイル共有（SMB）の、つなぐ側の設定を出す
    Set-SmbClientConfiguration | c | ファイル共有（SMB）の、つなぐ側の設定を変える
    Get-SmbGlobalMapping | r | すべてのユーザーで使う共有フォルダーの割り当て[LocalPath: {LocalPath} ][RemotePath:（{RemotePath}）]の一覧を出す | すべてのユーザーで使う共有フォルダーの割り当てを出す
    New-SmbGlobalMapping | c | 共有フォルダー {RemotePath} を、すべてのユーザーで使えるように割り当てる[LocalPath:（ドライブは {LocalPath}）] | 共有フォルダーを、すべてのユーザーで使えるように割り当てる
    Remove-SmbGlobalMapping | c | すべてのユーザーで使う共有フォルダーの割り当て[LocalPath: {LocalPath} ][RemotePath:（{RemotePath}）]を消す | すべてのユーザーで使う共有フォルダーの割り当てを消す
    Get-SmbMultichannelConnection | r | ファイル共有（SMB）で、同時に使っている接続の一覧を出す
    Get-SmbServerNetworkInterface | r | ファイル共有（SMB）の、共有する側が使うネットワークアダプターを出す
    Get-SmbClientNetworkInterface | r | ファイル共有（SMB）の、つなぐ側が使うネットワークアダプターを出す
    Get-NetAdapterAdvancedProperty | r | ネットワークアダプター[Name: {Name} ]の詳細設定[DisplayName:（{DisplayName}）]を出す | ネットワークアダプターの詳細設定を出す
    Set-NetAdapterAdvancedProperty | c | ネットワークアダプター[Name: {Name} ]の詳細設定[DisplayName:「{DisplayName}」]を[DisplayValue: {DisplayValue} に][RegistryValue: {RegistryValue} に]変える | ネットワークアダプターの詳細設定を変える
    Reset-NetAdapterAdvancedProperty | c | ネットワークアダプター[Name: {Name} ]の詳細設定[DisplayName:（{DisplayName}）]を、はじめの値に戻す | ネットワークアダプターの詳細設定を、はじめの値に戻す
    Get-NetAdapterBinding | r | ネットワークアダプター[Name: {Name} ]で使うもの（IPv6 やファイル共有など）と、有効かを出す | アダプターで使うもの（IPv6 やファイル共有など）と、有効かを出す
    Enable-NetAdapterBinding | c | ネットワークアダプター[Name: {Name} ]の、通信の機能[ComponentID:（{ComponentID}）][DisplayName:（{DisplayName}）]を使うようにする | アダプターで、IPv6 やファイル共有などを使うようにする
    Disable-NetAdapterBinding | c | ネットワークアダプター[Name: {Name} ]の、通信の機能[ComponentID:（{ComponentID}）][DisplayName:（{DisplayName}）]を使わないようにする | アダプターで、IPv6 やファイル共有などを使わないようにする
    Set-NetAdapterBinding | c | ネットワークアダプター[Name: {Name} ]の、通信の機能[ComponentID:（{ComponentID}）][DisplayName:（{DisplayName}）]を使うかを {Enabled} にする | アダプターで、IPv6 やファイル共有などを使うかを変える
    Set-NetAdapter | c | ネットワークアダプター[Name: {Name} ]の設定を変える[MacAddress:（MAC アドレスを {MacAddress} に）][VlanID:（VLAN を {VlanID} に）] | ネットワークアダプターの設定（MAC アドレス、VLAN）を変える
    Get-NetAdapterHardwareInfo | r | ネットワークアダプター[Name: {Name} ]の部品の情報（つないである所など）を出す | ネットワークアダプターの部品の情報を出す
    Get-NetAdapterPowerManagement | r | ネットワークアダプター[Name: {Name} ]の、電源の管理の設定を出す | ネットワークアダプターの、電源の管理の設定を出す
    Enable-NetAdapterPowerManagement | c | ネットワークアダプター[Name: {Name} ]の、電源の管理の機能を有効にする | ネットワークアダプターの、電源の管理の機能を有効にする
    Disable-NetAdapterPowerManagement | c | ネットワークアダプター[Name: {Name} ]の、電源の管理の機能を無効にする | ネットワークアダプターの、電源の管理の機能を無効にする
    Set-NetAdapterPowerManagement | c | ネットワークアダプター[Name: {Name} ]の、電源の管理の設定を変える | ネットワークアダプターの、電源の管理の設定を変える
    Get-NetFirewallAddressFilter | r | ファイアウォールの規則の、IP アドレスの条件を出す
    Get-NetFirewallApplicationFilter | r | ファイアウォールの規則の、プログラムの条件[Program:（{Program}）]を出す | ファイアウォールの規則の、プログラムの条件を出す
    Get-NetFirewallServiceFilter | r | ファイアウォールの規則の、サービスの条件[Service:（{Service}）]を出す | ファイアウォールの規則の、サービスの条件を出す
    Get-NetFirewallInterfaceFilter | r | ファイアウォールの規則の、ネットワークアダプターの条件を出す
    Set-NetFirewallAddressFilter | c | ファイアウォールの規則の、IP アドレスの条件を変える[RemoteAddress:（相手を {RemoteAddress} に）] | ファイアウォールの規則の、IP アドレスの条件を変える
    Set-NetFirewallPortFilter | c | ファイアウォールの規則の、ポートの条件を変える[LocalPort:（このパソコンのポートを {LocalPort} に）][RemotePort:（相手のポートを {RemotePort} に）] | ファイアウォールの規則の、ポートの条件を変える
    Set-NetFirewallApplicationFilter | c | ファイアウォールの規則の、プログラムの条件を変える[Program:（{Program} に）] | ファイアウォールの規則の、プログラムの条件を変える
    Copy-NetFirewallRule | c | ファイアウォールの規則[Name: {Name} ][DisplayName:「{DisplayName}」]をコピーする | ファイアウォールの規則をコピーする
    Rename-NetFirewallRule | c | ファイアウォールの規則[Name: {Name} ][DisplayName:「{DisplayName}」]の名前を {NewName} に変える | ファイアウォールの規則の名前（内部のもの）を変える
    Show-NetFirewallRule | r | ファイアウォールの規則を、ポートなどの条件もいっしょに、すべて出す
    Find-NetRoute | r | 相手 {RemoteIPAddress} に送るときに使う経路と、自分側のアドレスを調べる | 相手に送るときに使う経路を調べる
    New-NetNeighbor | c | 近くの機器の IP アドレス {IPAddress} と MAC アドレス[LinkLayerAddress: {LinkLayerAddress} ]の組（ARP の表）を足す | 近くの機器の IP アドレスと MAC アドレスの組（ARP の表）を足す
    Set-NetNeighbor | c | 近くの機器[IPAddress: {IPAddress} ]の MAC アドレスの記録（ARP の表）を変える | 近くの機器の MAC アドレスの記録（ARP の表）を変える
    Remove-NetNeighbor | c | 近くの機器[IPAddress: {IPAddress} ]の MAC アドレスの記録（ARP の表）を消す | 近くの機器の MAC アドレスの記録（ARP の表）を消す
    Set-VpnConnection | c | VPN の接続 {Name} の設定を変える[ServerAddress:（サーバーを {ServerAddress} に）][SplitTunneling:（社内などへの通信だけを VPN に通すかを {SplitTunneling} に）] | VPN の接続の設定を変える
    Add-VpnConnectionRoute | c | VPN の接続 {ConnectionName} に、{DestinationPrefix} への経路を足す | VPN の接続に、経路を足す
    Remove-VpnConnectionRoute | c | VPN の接続 {ConnectionName} から、{DestinationPrefix} への経路を消す | VPN の接続から、経路を消す
    Get-VpnConnectionTrigger | r | VPN の接続 {ConnectionName} が、自動でつながる条件を出す | VPN が自動でつながる条件を出す
    Add-VpnConnectionTriggerApplication | c | アプリ {ApplicationID} を動かしたら、VPN の接続 {ConnectionName} が自動でつながるようにする | アプリを動かしたら、VPN が自動でつながるようにする
    Remove-VpnConnectionTriggerApplication | c | VPN の接続 {ConnectionName} が自動でつながる条件から、アプリ {ApplicationID} を外す | VPN が自動でつながる条件から、アプリを外す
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
    New-SelfSignedCertificate | c | 自己署名証明書（ほかの人には信用されない、テストなどに使う証明書）[DnsName:を {DnsName} 用に][!DnsName:を]作る | 自己署名証明書を作る（テストなどに使う）
    Import-Certificate | c | 証明書 {FilePath} を取り込む[CertStoreLocation:（入れる所は {CertStoreLocation}）] | 証明書を取り込む
    Export-Certificate | c | 証明書 {Cert~（受け取ったもの）} を {FilePath} に書き出す | 証明書を書き出す
    Import-PfxCertificate | c | 秘密鍵の入った証明書 {FilePath} を取り込む[CertStoreLocation:（入れる所は {CertStoreLocation}）] | 秘密鍵の入った証明書を取り込む
    Export-PfxCertificate | c | 証明書を、秘密鍵ごと {FilePath} に書き出す | 証明書を、秘密鍵ごと書き出す
    Set-LocalGroup | c | グループ {Name|SID|InputObject~（受け取ったもの）} の説明を[Description: {Description} に]変える | グループの説明を変える
    Rename-LocalGroup | c | グループ {Name|SID|InputObject~（受け取ったもの）} の名前を {NewName} に変える | グループの名前を変える
    Get-PfxCertificate | r | 証明書ファイル {FilePath|LiteralPath~（受け取ったもの）} の情報を取り出す | 証明書ファイルの情報を取り出す
    Protect-CmsMessage | m | {Content|Path|LiteralPath~受け取ったもの} を、{To} だけが読めるように暗号化する[OutFile:（{OutFile} に保存する）] | 証明書を使って、文を暗号化する
    Unprotect-CmsMessage | r | {Content|Path|LiteralPath|EventLogRecord~受け取ったもの} の暗号を、証明書を使って元に戻す | 証明書を使って、暗号化した文を元に戻す
    Get-CmsMessage | r | {Content|Path|LiteralPath~受け取ったもの} が、だれに向けて暗号化してあるかを調べる | 暗号化した文の宛先を調べる
    New-FileCatalog | c | {Path} のファイルが変わっていないかをあとで確かめるための記録を、{CatalogFilePath} に作る | ファイルが変わっていないかを、あとで確かめるための記録を作る
    Test-FileCatalog | r | {Path} のファイルが、記録 {CatalogFilePath} を作ったときから変わっていないかを調べる | ファイルが、記録を作ったときから変わっていないかを調べる
    Add-MpPreference | c | Windows のウイルス対策（Defender）の設定に足す[ExclusionPath:（{ExclusionPath} を調べない場所にする）][ExclusionProcess:（{ExclusionProcess} が開くファイルを調べない）][ExclusionExtension:（拡張子 {ExclusionExtension} を調べない）] | ウイルス対策（Defender）の設定に足す
    Remove-MpPreference | c | Windows のウイルス対策（Defender）の設定から取り除く[ExclusionPath:（{ExclusionPath} を、また調べるようにする）] | ウイルス対策（Defender）の設定から取り除く
    Get-Tpm | r | パソコンの TPM（暗号のかぎを入れておく部品）の状態を出す
    Clear-Tpm | c | TPM（暗号のかぎを入れておく部品）をはじめの状態に戻す（中のかぎは消える）
    Initialize-Tpm | c | TPM（暗号のかぎを入れておく部品）を使えるように準備する
    Unblock-Tpm | c | 間違えすぎてロックされた TPM（暗号のかぎを入れておく部品）の、ロックを外す
    Enable-TpmAutoProvisioning | c | TPM を、Windows が自動で準備するようにする
    Disable-TpmAutoProvisioning | c | TPM を、Windows が自動で準備しないようにする[OnlyForNextRestart:（次の再起動のときだけ）] | TPM を、Windows が自動で準備しないようにする
    Confirm-SecureBootUEFI | r | セキュアブート（正しい Windows だけを起動する仕組み）が有効かを調べる
    Get-SecureBootPolicy | r | セキュアブートの決まりの、識別子と版を出す
    Get-SecureBootUEFI | r | セキュアブートの設定 {Name} を、パソコンの UEFI から読む[OutputFilePath:（{OutputFilePath} に保存する）] | セキュアブートの設定を、パソコンの UEFI から読む
    Get-PfxData | r | 証明書のファイル（.pfx）{FilePath} の中身を、入れずに調べる | 証明書のファイル（.pfx）の中身を、入れずに調べる
    Test-Certificate | r | 証明書 {Cert~（受け取ったもの）} が正しいかを調べる[DNSName:（サーバーの名前は {DNSName}）] | 証明書が正しいかを調べる
    Get-Certificate | c | 証明書を、証明書を出すサーバーに頼んで受け取る[Template:（ひな形は {Template}）] | 証明書を、証明書を出すサーバーに頼んで受け取る
  `);

  add('disk', `
    Get-Volume | r | ドライブ[DriveLetter: {DriveLetter} ]の大きさと空きを出す | ドライブの大きさと空きを出す
    Get-Disk | r | ディスク[Number: {Number} ]の一覧を出す | ディスクの一覧を出す
    Get-Partition | r | パーティション[PartitionNumber: {PartitionNumber} ][DiskNumber:（ディスク {DiskNumber}）][DriveLetter:（ドライブ {DriveLetter}）]の一覧を出す | パーティションの一覧を出す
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
    Get-BitLockerVolume | r | [MountPoint:ドライブ {MountPoint} の ]BitLocker（ドライブの暗号化）の状態を出す | BitLocker（ドライブの暗号化）の状態を出す
    Clear-RecycleBin | c | [DriveLetter:ドライブ {DriveLetter} の]ごみ箱を空にする[Force:（確かめずに）] | ごみ箱を空にする
    Set-Partition | c | [DriveLetter:ドライブ {DriveLetter} の][DiskNumber:ディスク {DiskNumber} の]パーティション[PartitionNumber: {PartitionNumber} ]の設定を変える[NewDriveLetter:（ドライブ文字を {NewDriveLetter} にする）] | パーティションの設定（ドライブ文字など）を変える
    Set-Volume | c | [DriveLetter:ドライブ {DriveLetter} の][!DriveLetter:ボリュームの][NewFileSystemLabel:名前を {NewFileSystemLabel} に][!NewFileSystemLabel:設定を]変える | ドライブの名前などを変える
    Get-VirtualDisk | r | 記憶域スペースの仮想ディスク[FriendlyName: {FriendlyName} ]の一覧を出す | 記憶域スペースの仮想ディスクの一覧を出す
    Get-StorageSubSystem | r | 記憶域（ディスクをまとめて管理するもの）[FriendlyName: {FriendlyName} ]の一覧を出す | 記憶域（ディスクをまとめて管理するもの）の一覧を出す
    Enable-BitLocker | c | ドライブ {MountPoint~（受け取ったもの）} の暗号化（BitLocker）を始める | ドライブの暗号化（BitLocker）を始める
    Disable-BitLocker | c | ドライブ {MountPoint~（受け取ったもの）} の暗号化（BitLocker）をやめて、元に戻す | ドライブの暗号化（BitLocker）をやめる
    Suspend-BitLocker | c | ドライブ {MountPoint~（受け取ったもの）} の BitLocker の保護を、一時的に止める[RebootCount:（再起動 {RebootCount} 回まで。0 は、再開するまでという意味）][!RebootCount:（次の再起動まで）] | BitLocker の保護を、一時的に止める
    Resume-BitLocker | c | ドライブ {MountPoint~（受け取ったもの）} の、止めていた BitLocker の保護を再開する | 止めていた BitLocker の保護を再開する
    Lock-BitLocker | c | 暗号化したドライブ {MountPoint~（受け取ったもの）} を、読めないようにロックする[ForceDismount:（使っている途中でも）] | 暗号化したドライブを、読めないようにロックする
    Unlock-BitLocker | c | 暗号化したドライブ {MountPoint~（受け取ったもの）} のロックを外して、読めるようにする | 暗号化したドライブのロックを外す
    Add-BitLockerKeyProtector | c | ドライブ {MountPoint~（受け取ったもの）} に、BitLocker のロックの外し方（パスワード、回復パスワードなど）を足す | BitLocker のロックの外し方を足す
    Remove-BitLockerKeyProtector | c | ドライブ {MountPoint~（受け取ったもの）} の、BitLocker のロックの外し方 {KeyProtectorId} を消す | BitLocker のロックの外し方を消す
    Backup-BitLockerKeyProtector | c | ドライブ {MountPoint~（受け取ったもの）} の、BitLocker の回復の情報を Active Directory に保存する | BitLocker の回復の情報を、Active Directory に保存する
    BackupToAAD-BitLockerKeyProtector | c | ドライブ {MountPoint~（受け取ったもの）} の、BitLocker の回復の情報を Microsoft Entra ID に保存する | BitLocker の回復の情報を、Microsoft Entra ID に保存する
    Enable-BitLockerAutoUnlock | c | データ用のドライブ {MountPoint~（受け取ったもの）} のロックが、自動で外れるようにする | データ用のドライブのロックが、自動で外れるようにする
    Disable-BitLockerAutoUnlock | c | データ用のドライブ {MountPoint~（受け取ったもの）} のロックが、自動では外れないようにする | データ用のドライブのロックが、自動では外れないようにする
    Clear-BitLockerAutoUnlock | c | このパソコンにある、BitLocker のロックを自動で外すためのかぎを、すべて消す
    Get-DiskImage | r | ISO や仮想ディスクのファイル[ImagePath: {ImagePath} ]の情報（ドライブとして使っているかなど）を出す | ISO や仮想ディスクのファイルの情報を出す
    Get-PartitionSupportedSize | r | パーティション[DriveLetter:（ドライブ {DriveLetter}）]を、どの大きさまで変えられるかを調べる | パーティションを、どの大きさまで変えられるかを調べる
    Add-PartitionAccessPath | c | パーティションに、ドライブ文字やフォルダー[AccessPath: {AccessPath} ]を割り当てる[AssignDriveLetter:（空いている文字を自動で）] | パーティションに、ドライブ文字やフォルダーを割り当てる
    Remove-PartitionAccessPath | c | パーティション[DriveLetter:（ドライブ {DriveLetter}）]の、ドライブ文字やフォルダーの割り当て[AccessPath: {AccessPath} ]を外す（中身は残る） | パーティションの、ドライブ文字やフォルダーの割り当てを外す
    New-Volume | c | [DiskNumber:ディスク {DiskNumber} に、][StoragePoolFriendlyName:記憶域プール {StoragePoolFriendlyName} に、]「{FriendlyName}」という名前のボリュームを作って、フォーマットする | ボリュームを作って、フォーマットする
    Get-SupportedFileSystems | r | ドライブ[DriveLetter: {DriveLetter} ]で選べるファイルシステム（NTFS など）を出す | ドライブで選べるファイルシステム（NTFS など）を出す
    Get-SupportedClusterSizes | r | ドライブ[DriveLetter: {DriveLetter} ]を {FileSystem} でフォーマットするときに選べる、アロケーションユニットサイズを出す | フォーマットするときに選べる、アロケーションユニットサイズを出す
    Debug-Volume | r | ドライブ[DriveLetter: {DriveLetter} ]の問題を調べて、直し方を出す | ドライブの問題を調べて、直し方を出す
    Write-VolumeCache | c | ドライブ[DriveLetter: {DriveLetter} ]への、まだ書き終えていない分を、ディスクに書き出す | まだ書き終えていない分を、ディスクに書き出す
    Get-StorageReliabilityCounter | r | 物理ディスクの、傷み具合の目安（温度、エラーの数、使った時間など）を出す
    Reset-StorageReliabilityCounter | c | 物理ディスクの、傷み具合の目安の数を、はじめに戻す
    Get-StorageJob | r | 時間のかかるディスクの処理（修復など）[Name: {Name} ]の進み具合を出す | 時間のかかるディスクの処理（修復など）の進み具合を出す
    Update-Disk | c | ディスク[Number: {Number} ]の情報を読み直す | ディスクの情報を読み直す
    Update-HostStorageCache | c | ディスクの情報を読み直す（つなぎ直したディスクなどを見つける） | ディスクの情報を、すべて読み直す
    Get-StoragePool | r | 記憶域プール（いくつかの物理ディスクをまとめたもの）[FriendlyName: {FriendlyName} ]の一覧を出す | 記憶域プール（いくつかの物理ディスクをまとめたもの）の一覧を出す
    New-StoragePool | c | 物理ディスク {PhysicalDisks} をまとめて、記憶域プール {FriendlyName} を作る | 物理ディスクをまとめて、記憶域プールを作る
    Remove-StoragePool | c | 記憶域プール[FriendlyName: {FriendlyName} ]を、中の仮想ディスクごと消す | 記憶域プールを、中の仮想ディスクごと消す
    Optimize-StoragePool | c | 記憶域プール[FriendlyName: {FriendlyName} ]の中身を、ディスクの間で均等に並べ直す | 記憶域プールの中身を、ディスクの間で均等に並べ直す
    Add-PhysicalDisk | c | 記憶域プール[StoragePoolFriendlyName: {StoragePoolFriendlyName} ]に、物理ディスク {PhysicalDisks} を足す | 記憶域プールに、物理ディスクを足す
    Remove-PhysicalDisk | c | 記憶域プール[StoragePoolFriendlyName: {StoragePoolFriendlyName} ]から、物理ディスク {PhysicalDisks} を外す | 記憶域プールから、物理ディスクを外す
    Set-PhysicalDisk | c | 物理ディスク[FriendlyName: {FriendlyName} ]の設定を変える[Usage:（使い方を {Usage} に）][MediaType:（種類を {MediaType} に）] | 物理ディスクの設定を変える
    Reset-PhysicalDisk | c | 物理ディスク[FriendlyName: {FriendlyName} ]の状態をはじめに戻す（記憶域プールのデータは消える） | 物理ディスクの状態をはじめに戻す（記憶域プールのデータは消える）
    Enable-PhysicalDiskIdentification | c | 物理ディスク[FriendlyName: {FriendlyName} ]の場所を知らせるランプを点ける | 物理ディスクの場所を知らせるランプを点ける
    Disable-PhysicalDiskIdentification | c | 物理ディスク[FriendlyName: {FriendlyName} ]の場所を知らせるランプを消す | 物理ディスクの場所を知らせるランプを消す
    New-VirtualDisk | c | 記憶域プール[StoragePoolFriendlyName: {StoragePoolFriendlyName} ]に、仮想ディスク[FriendlyName: {FriendlyName} ]を作る[Size:（大きさは {Size}）] | 記憶域プールに、仮想ディスクを作る
    Remove-VirtualDisk | c | 仮想ディスク[FriendlyName: {FriendlyName} ]を、中身ごと消す | 仮想ディスクを、中身ごと消す
    Resize-VirtualDisk | c | 仮想ディスク[FriendlyName: {FriendlyName} ]の大きさを {Size} に変える | 仮想ディスクの大きさを変える
    Repair-VirtualDisk | c | 仮想ディスク[FriendlyName: {FriendlyName} ]を直す（傷んだ分を作り直す） | 仮想ディスクを直す
    Connect-VirtualDisk | c | 仮想ディスク[FriendlyName: {FriendlyName} ]をつないで、使えるようにする | 仮想ディスクをつないで、使えるようにする
    Disconnect-VirtualDisk | c | 仮想ディスク[FriendlyName: {FriendlyName} ]を切り離して、使えなくする（中身は残る） | 仮想ディスクを切り離す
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
    Get-ScheduledJob | r | 登録した、決まった日時に動くジョブ[Name: {Name} ][Id: {Id} ]の一覧を出す（Windows PowerShell 5.1 だけ） | 登録した、決まった日時に動くジョブの一覧を出す
    Set-ScheduledJob | c | 決まった日時に動くジョブ {Name|InputObject~（受け取ったもの）} の設定を変える[ClearExecutionHistory:（動いた記録を消す）]（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブの設定を変える
    Unregister-ScheduledJob | c | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} を消す（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブを消す
    Enable-ScheduledJob | c | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} を有効にする（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブを有効にする
    Disable-ScheduledJob | c | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} を無効にする（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブを無効にする
    Get-ScheduledJobOption | r | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} の、細かい設定を出す（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブの、細かい設定を出す
    Set-ScheduledJobOption | c | 決まった日時に動くジョブの、細かい設定 {InputObject~（受け取ったもの）} を変える（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブの、細かい設定を変える
    New-ScheduledJobOption | r | 決まった日時に動くジョブの、細かい設定を用意する（Windows PowerShell 5.1 だけ） | 決まった日時に動くジョブの、細かい設定を用意する
    New-JobTrigger | r | ジョブを動かすタイミング（[Daily:毎日][Weekly:毎週][Once:1 回だけ][AtLogOn:サインインしたとき][AtStartup:起動したとき][DaysOfWeek:、{DaysOfWeek}][At:、{At}]）を用意する（Windows PowerShell 5.1 だけ） | ジョブを動かすタイミングを用意する
    Get-JobTrigger | r | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} を動かすタイミングを出す（Windows PowerShell 5.1 だけ） | ジョブを動かすタイミングを出す
    Add-JobTrigger | c | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} に、動かすタイミング {Trigger} を足す（Windows PowerShell 5.1 だけ） | ジョブに、動かすタイミングを足す
    Set-JobTrigger | c | ジョブを動かすタイミング {InputObject~（受け取ったもの）} を変える（Windows PowerShell 5.1 だけ） | ジョブを動かすタイミングを変える
    Remove-JobTrigger | c | 決まった日時に動くジョブ {Name|Id|InputObject~（受け取ったもの）} から、動かすタイミングを消す（Windows PowerShell 5.1 だけ） | ジョブから、動かすタイミングを消す
    Enable-JobTrigger | c | ジョブを動かすタイミング {InputObject~（受け取ったもの）} を有効にする（Windows PowerShell 5.1 だけ） | ジョブを動かすタイミングを有効にする
    Disable-JobTrigger | c | ジョブを動かすタイミング {InputObject~（受け取ったもの）} を無効にする（Windows PowerShell 5.1 だけ） | ジョブを動かすタイミングを無効にする
    Suspend-Job | c | ワークフローのジョブ {Name|Id|Job~（受け取ったもの）} を一時的に止める（Windows PowerShell 5.1 だけ） | ワークフローのジョブを一時的に止める
    Resume-Job | m | 一時的に止めたジョブ {Name|Id|Job~（受け取ったもの）} を再び動かす（Windows PowerShell 5.1 だけ） | 一時的に止めたジョブを再び動かす
    Debug-Job | r | ジョブ {Name|Id|Job~（受け取ったもの）} の中に入って、1 行ずつ調べる | ジョブの中に入って、1 行ずつ調べる
    Export-ScheduledTask | r | タスク[TaskName: {TaskName} ]の内容を XML で出す | タスクの内容を XML で出す
    New-ScheduledTask | r | タスク（動かすもの、タイミングなどをまとめたもの）を用意する
  `);

  add('remote', `
    Invoke-Command | i | [ComputerName:{ComputerName} で][Session:接続 {Session} の先で][HostName:{HostName} で][VMName|VMId:仮想マシン {VMName|VMId} で][ContainerId:コンテナー {ContainerId} で][ScriptBlock|FilePath:{ScriptBlock|FilePath} を動かす][AsJob:（バックグラウンドで）] | 別のパソコンでコマンドを動かす
    Enter-PSSession | m | [ComputerName:{ComputerName} ][HostName:{HostName} ][Session:接続 {Session} の先][VMName|VMId:仮想マシン {VMName|VMId} ][ContainerId:コンテナー {ContainerId} ]に入って、続きのコマンドをそこで打てるようにする | 別のパソコンに入って操作する
    Exit-PSSession | s | 入っていた別のパソコンから戻る
    New-PSSession | s | [ComputerName:{ComputerName} ][HostName:{HostName} ][ConnectionUri:{ConnectionUri} ][VMName|VMId:仮想マシン {VMName|VMId} ][ContainerId:コンテナー {ContainerId} ][ComputerName|HostName|ConnectionUri|VMName|VMId|ContainerId:と、][!ComputerName&!HostName&!ConnectionUri&!VMName&!VMId&!ContainerId:このパソコンに、]続けて使える接続[Name: {Name} ]を作る | 別のパソコンとの接続を作る
    Get-PSSession | r | [ComputerName:{ComputerName} との][!ComputerName:別のパソコンとの]接続[Name: {Name} ][Id: {Id} ]の一覧を出す | 別のパソコンとの接続の一覧を出す
    Remove-PSSession | s | 別のパソコンとの接続 {Session|Name|Id|ComputerName~（受け取ったもの）} を切る | 別のパソコンとの接続を切る
    Disconnect-PSSession | s | 接続 {Session|Name|Id~（受け取ったもの）} を、動いているものを残したまま離れる | 接続から、動いているものを残したまま離れる
    Connect-PSSession | s | [ComputerName:{ComputerName} の、][Name|Id|Session:離れていた接続 {Name|Id|Session} ][!Name&!Id&!Session:離れていた接続]につなぎ直す | 離れていた接続につなぎ直す
    Enable-PSRemoting | c | このパソコンを、別のパソコンから操作できるようにする[Force:（確かめずに）] | 別のパソコンから操作できるようにする
    Disable-PSRemoting | c | このパソコンを、別のパソコンから操作できないようにする
    New-PSSessionOption | r | 別のパソコンにつなぐときの細かい設定を用意する
    Test-WSMan | r | [ComputerName:{ComputerName} が][!ComputerName:このパソコンが]リモート操作を受け付けているかを調べる | リモート操作を受け付けているかを調べる
    Receive-PSSession | r | 離れていた接続 {Name|Id|Session|InstanceId~（受け取ったもの）} につなぎ直して、結果を受け取る | 離れていた接続につなぎ直して、結果を受け取る
    Export-PSSession | c | 接続 {Session} の先のコマンドを、モジュール {OutputModule} として保存する | 別のパソコンのコマンドを、モジュールとして保存する
    Import-PSSession | s | 接続 {Session} の先のコマンドを、このパソコンでも呼べるようにする[Prefix:（名前に {Prefix} を付ける）] | 別のパソコンのコマンドを、このパソコンでも呼べるようにする
    Get-PSSessionConfiguration | r | 別のパソコンから入れる口（セッション構成）[Name: {Name} ]の一覧を出す | 別のパソコンから入れる口（セッション構成）の一覧を出す
    Register-PSSessionConfiguration | c | 別のパソコンから入れる口（セッション構成）{Name} を作る[Path:（設定は {Path} から）] | 別のパソコンから入れる口（セッション構成）を作る
    Set-PSSessionConfiguration | c | 別のパソコンから入れる口（セッション構成）{Name} の設定を変える | 別のパソコンから入れる口（セッション構成）の設定を変える
    Unregister-PSSessionConfiguration | c | 別のパソコンから入れる口（セッション構成）{Name~（受け取ったもの）} を消す | 別のパソコンから入れる口（セッション構成）を消す
    Enable-PSSessionConfiguration | c | 別のパソコンから入れる口（セッション構成）[Name: {Name} ]を使えるようにする | 別のパソコンから入れる口（セッション構成）を使えるようにする
    Disable-PSSessionConfiguration | c | 別のパソコンから入れる口（セッション構成）[Name: {Name} ]を使えないようにする | 別のパソコンから入れる口（セッション構成）を使えないようにする
    New-PSSessionConfigurationFile | c | セッション構成の設定ファイル {Path} を作る | セッション構成の設定ファイルを作る
    Test-PSSessionConfigurationFile | r | セッション構成の設定ファイル {Path} が正しいかを調べる | セッション構成の設定ファイルが正しいかを調べる
    Get-PSSessionCapability | r | セッション構成 {ConfigurationName} で、{Username} が使えるコマンドを調べる | セッション構成で、あるユーザーが使えるコマンドを調べる
    New-PSRoleCapabilityFile | c | 使えるコマンドを絞る設定ファイル {Path} を作る | 使えるコマンドを絞る設定ファイルを作る
    New-PSTransportOption | r | セッション構成の、時間や数の上限の設定を用意する
    Enable-WSManCredSSP | c | [Role=Client:{DelegateComputer} に、自分のパスワードを渡せるようにする（CredSSP）][Role=Server:つないできた人のパスワードを、このパソコンが受け取れるようにする（CredSSP）][!Role:パスワードを渡す認証（CredSSP）を使えるようにする] | つなぐ先にパスワードを渡す認証（CredSSP）を使えるようにする
    Disable-WSManCredSSP | c | つなぐ先にパスワードを渡す認証（CredSSP）を使えないようにする[Role:（{Role} の側）] | つなぐ先にパスワードを渡す認証（CredSSP）を使えないようにする
    Get-WSManCredSSP | r | つなぐ先にパスワードを渡す認証（CredSSP）の設定を出す
    Set-WSManQuickConfig | c | このパソコンで、別のパソコンからのリモート操作（WinRM）を使えるようにする
    Connect-WSMan | s | {ComputerName|ConnectionURI:このパソコン} のリモート操作（WinRM）の設定を、WSMan: ドライブで見られるようにする | 別のパソコンの WinRM の設定を、WSMan: ドライブで見られるようにする
    Disconnect-WSMan | s | {ComputerName:このパソコン} の WinRM の設定を見るための接続を切る | WinRM の設定を見るための接続を切る
    Get-WSManInstance | r | [ComputerName:{ComputerName} の]{ResourceURI} の情報を取り出す | WinRM で管理情報を取り出す
    Set-WSManInstance | c | [ComputerName:{ComputerName} の]{ResourceURI} の値を変える | WinRM で管理情報の値を変える
    New-WSManInstance | c | [ComputerName:{ComputerName} に]{ResourceURI} を新しく作る | WinRM で管理情報を新しく作る
    Remove-WSManInstance | c | [ComputerName:{ComputerName} の]{ResourceURI} を消す | WinRM で管理情報を消す
    Invoke-WSManAction | c | [ComputerName:{ComputerName} の]{ResourceURI} の操作 {Action} を行う | WinRM で管理情報の操作を行う
    New-WSManSessionOption | r | WinRM でつなぐときの、細かい設定を用意する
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
    Get-PSRepository | r | モジュールの取得先[Name: {Name} ]の一覧を出す | モジュールの取得先の一覧を出す
    Set-PSRepository | c | モジュールの取得先 {Name} の設定を変える[InstallationPolicy:（{InstallationPolicy} に）] | モジュールの取得先の設定を変える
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
    Test-ModuleManifest | r | モジュールの説明ファイル {Path~（受け取ったもの）} が正しいかを調べる | モジュールの説明ファイルが正しいかを調べる
    Find-Script | r | 公開されているスクリプトから[Name: {Name} を]探す | 公開されているスクリプトを探す
    Update-Script | c | 入れたスクリプト[Name: {Name} ][!Name:のすべて]を新しくする | 入れたスクリプトを新しくする
    Register-PSRepository | c | モジュールの取得先[Name: {Name} ]を足す[SourceLocation:（場所は {SourceLocation}）] | モジュールの取得先を足す
    Unregister-PSRepository | c | モジュールの取得先 {Name~（受け取ったもの）} を外す | モジュールの取得先を外す
    Get-PSResourceRepository | r | モジュールやスクリプトの取得先[Name: {Name} ]の一覧を出す | モジュールやスクリプトの取得先の一覧を出す
    Register-PSResourceRepository | c | モジュールやスクリプトの取得先[Name: {Name} ]を足す[Uri:（場所は {Uri}）] | モジュールやスクリプトの取得先を足す
    Get-PackageSource | r | パッケージの取得先[Name: {Name} ]の一覧を出す | パッケージの取得先の一覧を出す
    Register-PackageSource | c | パッケージの取得先[Name: {Name} ]を足す[Location:（場所は {Location}）] | パッケージの取得先を足す
    Save-Package | c | パッケージ {Name|InputObject~（受け取ったもの）} を、入れずに[Path: {Path} に]保存する | パッケージを、入れずに保存する
    Add-PSSnapin | s | 拡張（旧式のコマンド）{Name} を使えるようにする（Windows PowerShell 5.1 だけ） | 拡張（旧式のコマンド）を使えるようにする
    Remove-PSSnapin | s | 拡張（旧式のコマンド）{Name~（受け取ったもの）} を外す（Windows PowerShell 5.1 だけ） | 拡張（旧式のコマンド）を外す
    Get-InstalledScript | r | Install-Script で入れたスクリプト[Name: {Name} ]の一覧を出す | 入れたスクリプトの一覧を出す
    Uninstall-Script | c | 入れたスクリプト {Name|InputObject~（受け取ったもの）} を消す | 入れたスクリプトを消す
    Save-Script | c | 公開されているスクリプト {Name|InputObject~（受け取ったもの）} を、入れずに {Path|LiteralPath} に保存する | 公開されているスクリプトを、入れずに保存する
    Publish-Script | c | スクリプト {Path|LiteralPath} を公開する | スクリプトを公開する
    New-ScriptFileInfo | c | 公開するときに要る情報（版、作者など）を付けた、スクリプトのファイル[Path: {Path} ]を作る | 公開するときに要る情報を付けた、スクリプトのファイルを作る
    Update-ScriptFileInfo | c | スクリプト {Path|LiteralPath} の、公開するときに要る情報（版、作者など）を書き直す | スクリプトの、公開するときに要る情報を書き直す
    Test-ScriptFileInfo | r | スクリプト {Path|LiteralPath} の、公開するときに要る情報が正しいかを調べる | スクリプトの、公開するときに要る情報が正しいかを調べる
    Update-ModuleManifest | c | モジュールの説明ファイル {Path} を書き直す | モジュールの説明ファイルを書き直す
    Find-Command | r | 公開されているモジュールから、コマンド[Name: {Name} ]を探す | 公開されているモジュールから、コマンドを探す
    Find-DscResource | r | 公開されているモジュールから、DSC のリソース[Name: {Name} ]を探す | 公開されているモジュールから、DSC のリソースを探す
    Get-PackageProvider | r | パッケージプロバイダー（パッケージの入手方法）[Name: {Name} ]の一覧を出す[ListAvailable:（読み込んでいないものも）] | パッケージの入手方法（プロバイダー）の一覧を出す
    Find-PackageProvider | r | 入れられるパッケージプロバイダー（パッケージの入手方法）[Name: {Name} ]を探す | 入れられるパッケージの入手方法（プロバイダー）を探す
    Import-PackageProvider | s | パッケージプロバイダー（パッケージの入手方法）{Name} を読み込む | パッケージの入手方法（プロバイダー）を読み込む
    Set-PackageSource | c | パッケージの取得先[Name: {Name} ]の設定を変える[Trusted:（信頼するものにする）] | パッケージの取得先の設定を変える
    Unregister-PackageSource | c | パッケージの取得先[Source: {Source} ]を外す | パッケージの取得先を外す
    Save-PSResource | c | モジュールやスクリプト {Name|InputObject~（受け取ったもの）} を、入れずに[Path: {Path} に]保存する | モジュールやスクリプトを、入れずに保存する（新しい方式）
    Publish-PSResource | c | モジュールやスクリプト[Path: {Path} ]を公開する[Repository:（公開先は {Repository}）] | モジュールやスクリプトを公開する（新しい方式）
    Compress-PSResource | c | モジュールやスクリプト {Path} を、公開用のファイル（.nupkg）にまとめて {DestinationPath} に置く | モジュールやスクリプトを、公開用のファイル（.nupkg）にまとめる
    Set-PSResourceRepository | c | モジュールやスクリプトの取得先[Name: {Name} ]の設定を変える[Trusted:（信頼するものにする）][Priority:（優先度を {Priority} に）] | モジュールやスクリプトの取得先の設定を変える
    Unregister-PSResourceRepository | c | モジュールやスクリプトの取得先 {Name~（受け取ったもの）} を外す | モジュールやスクリプトの取得先を外す
    Reset-PSResourceRepository | c | モジュールやスクリプトの取得先を、はじめの状態（PSGallery だけ）に戻す
    Import-PSGetRepository | c | 古い方式（PowerShellGet）で登録した取得先を、新しい方式でも使えるようにする
    Get-PSScriptFileInfo | r | スクリプト {Path} の、公開するときに要る情報（版、作者など）を読む | スクリプトの、公開するときに要る情報を読む
    New-PSScriptFileInfo | c | 公開するときに要る情報（版、作者など）を付けた、スクリプトのファイル {Path} を作る | 公開するときに要る情報を付けた、スクリプトのファイルを作る（新しい方式）
    Test-PSScriptFileInfo | r | スクリプト {Path} の、公開するときに要る情報が正しいかを調べる | スクリプトの、公開するときに要る情報が正しいかを調べる（新しい方式）
    Update-PSScriptFileInfo | c | スクリプト {Path} の、公開するときに要る情報（版、作者など）を書き直す | スクリプトの、公開するときに要る情報を書き直す（新しい方式）
    Update-PSModuleManifest | c | モジュールの説明ファイル {Path} を書き直す | モジュールの説明ファイルを書き直す（新しい方式）
    Get-AppxPackageManifest | r | ストアアプリ {Package~（受け取ったもの）} の説明ファイル（マニフェスト）を読む | ストアアプリの説明ファイルを読む
    Get-AppxLastError | r | 最後に、ストアアプリを入れるのに失敗したときのエラーを出す
    Get-AppxLog | r | ストアアプリを入れたときの記録を出す[All:（すべて）] | ストアアプリを入れたときの記録を出す
    Move-AppxPackage | c | ストアアプリ {Package~（受け取ったもの）} を、別のドライブ（{Volume}）に移す | ストアアプリを、別のドライブに移す
    Get-AppxVolume | r | ストアアプリを入れられるドライブの一覧を出す
    Get-AppxDefaultVolume | r | ストアアプリを入れる、いつものドライブを出す
    Set-AppxDefaultVolume | c | ストアアプリを入れる、いつものドライブを {Volume~受け取ったもの} に変える | ストアアプリを入れる、いつものドライブを変える
    Get-AppxProvisionedPackage | r | [Online:今動いている Windows で、][Path:イメージ {Path} で、]新しいユーザーに自動で入るストアアプリの一覧を出す | 新しいユーザーに自動で入るストアアプリの一覧を出す
    Add-AppxProvisionedPackage | c | [Online:今動いている Windows で、][Path:イメージ {Path} で、]ストアアプリ[PackagePath: {PackagePath} ]が、新しいユーザーに自動で入るようにする | ストアアプリが、新しいユーザーに自動で入るようにする
    Remove-AppxProvisionedPackage | c | [Online:今動いている Windows で、][Path:イメージ {Path} で、]ストアアプリ[PackageName: {PackageName} ]が、新しいユーザーに自動では入らないようにする[AllUsers:（今いるユーザーのものも消す）] | ストアアプリが、新しいユーザーに自動では入らないようにする
  `);

  add('shell', `
    Get-Help | r | [Name:{Name} の][Parameter:引数 {Parameter} の]説明を出す[Examples:（使い方の例だけ）][Full:（すべて）][Detailed:（詳しく）][Online:（ブラウザーで開く）] | コマンドの説明を出す
    Update-Help | c | [Module:モジュール {Module} の]説明の文書を新しくする[SourcePath:（{SourcePath} から）] | 説明の文書を新しくする
    Get-Command | r | [!Syntax:使える]コマンド[Name: {Name} ][Verb:（動詞が {Verb}）][Noun:（名詞が {Noun}）][Module:（モジュール {Module} の）][CommandType:（種類は {CommandType}）][ParameterName:（引数 {ParameterName} を持つもの）][Syntax:の書き方（引数の並び）を出す][!Syntax:を調べる] | 使えるコマンドを調べる
    Get-Alias | r | 別名（短い名前）[Name: {Name} ][Definition:（{Definition} のもの）]の一覧を出す | 別名の一覧を出す
    Set-Alias | s | {Name} という短い名前で {Value} を呼べるようにする | 短い名前を付ける
    New-Alias | s | {Name} という短い名前で {Value} を呼べるようにする | 新しく短い名前を付ける
    Remove-Alias | s | 短い名前 {Name~（受け取ったもの）} をなくす | 短い名前をなくす
    Get-Variable | r | 変数[Name: {Name} ]の一覧を出す[ValueOnly:（値だけ）] | 変数の一覧を出す
    Set-Variable | s | 変数 {Name}[~: に受け取ったものを入れる][!~&Value: に {Value} を入れる][!~&!Value&Option|Visibility|Description: の設定を変える][!~&!Value&!Option&!Visibility&!Description: がなければ、空で作る][Scope:（{Scope} の範囲で）] | 変数に値を入れる
    New-Variable | s | 変数 {Name} [Value:（値は {Value}）]を作る[Option:（{Option}）] | 変数を作る
    Remove-Variable | s | 変数 {Name} を消す | 変数を消す
    Clear-Variable | s | 変数 {Name} の中身を空にする | 変数の中身を空にする
    Get-History | r | 前に打ったコマンド[Id:（番号 {Id}）]の一覧を出す[Count:（{Count} 件）] | 前に打ったコマンドの一覧を出す
    Invoke-History | m | 前に打ったコマンド[Id: {Id} ]をもう一度動かす | 前に打ったコマンドをもう一度動かす
    Clear-History | s | [Id:番号 {Id} の][CommandLine:{CommandLine} に合う][Count&Newest:新しいほうから {Count} 個の、][Count&!Newest:古いほうから {Count} 個の、]前に打ったコマンドの記録を消す | 前に打ったコマンドの記録を消す
    Invoke-Expression | m | {Command~受け取った文字} を、PowerShell のコマンドとして動かす | 文字列を、コマンドとして動かす
    Get-Verb | r | コマンドの名前に使う動詞の一覧を出す
    Get-PSCallStack | r | 今、どの関数の中にいるかを出す
    Get-Error | r | [Newest:新しい {Newest} 件の][!Newest:いちばん新しい]エラーを詳しく出す | 起きたエラーを詳しく出す
    Set-StrictMode | s | [Off:書き方の確認をやめる][Version:書き方の確認を厳しくする（版は {Version}）] | 書き方の確認を厳しくする
    Add-Type | s | [TypeDefinition:C# などで書いた型を使えるようにする][AssemblyName:{AssemblyName} を読み込んで、中の型を使えるようにする][Path|LiteralPath:{Path|LiteralPath} を読み込んで、中の型を使えるようにする][MemberDefinition:Windows の機能を呼べるようにする] | .NET の部品を読み込んで、使えるようにする
    Set-PSDebug | s | スクリプトを 1 行ずつ追跡する設定を変える[Off:（やめる）] | スクリプトを 1 行ずつ追跡する設定を変える
    Set-PSBreakpoint | s | [Script:{Script} の][Line: {Line} 行目に][Variable:変数 {Variable} に][Command:コマンド {Command} に]ブレークポイント（途中で止まる所）を設定する | ブレークポイント（途中で止まる所）を設定する
    Get-PSBreakpoint | r | 設定してあるブレークポイント[Id:（番号 {Id}）][Script:（{Script} の）][Command:（コマンド {Command} の）][Variable:（変数 {Variable} の）][Type:（種類は {Type}）]の一覧を出す | 設定してあるブレークポイントの一覧を出す
    Remove-PSBreakpoint | s | [Id:番号 {Id} の][Breakpoint:{Breakpoint} の][~:受け取った]ブレークポイントを消す | 設定してあるブレークポイントを消す
    Wait-Debugger | r | ここでいったん止めて、調べられるようにする
    Export-ModuleMember | s | モジュールの外から使えるものを決める[Function:（関数は {Function}）][Alias:（別名は {Alias}）][Variable:（変数は {Variable}）][Cmdlet:（コマンドは {Cmdlet}）] | モジュールの外から使えるものを決める
    Set-PSReadLineOption | s | 入力のしかた（色や補完など）の設定を変える
    Get-PSReadLineOption | r | 入力のしかた（色や補完など）の設定を出す
    Set-PSReadLineKeyHandler | s | キー {Chord} を押したときの動きを決める[Function:（{Function}）] | キーを押したときの動きを決める
    Get-PSReadLineKeyHandler | r | キーごとの動きの一覧を出す
    Register-ObjectEvent | s | {InputObject} の {EventName} が起きたときに、決めたことを動かす | 何かが起きたときに動かすものを決める
    Unregister-Event | s | 何かが起きたときに動かす設定をやめる
    Wait-Event | r | 登録した出来事[SourceIdentifier: {SourceIdentifier} ]が起きるのを待つ[Timeout:（{Timeout} 秒まで）] | 登録した出来事が起きるのを待つ
    Get-Event | r | 起きた出来事[SourceIdentifier: {SourceIdentifier} ]の一覧を出す | 起きた出来事の一覧を出す
    Get-TypeData | r | 型[TypeName: {TypeName} ]に足した項目の一覧を出す | 型に足した項目の一覧を出す
    Update-TypeData | s | [TypeName:型 {TypeName} ][!TypeName:型]に項目を足す[AppendPath|PrependPath:（{AppendPath|PrependPath} から読む）] | 型に項目を足す
    Get-PSProvider | r | [PSProvider:{PSProvider} の情報][!PSProvider:ドライブとして開けるもの（ファイル、レジストリ、環境変数など）の一覧]を出す | ドライブとして開けるものの一覧を出す
    Get-PSSnapin | r | 読み込んである拡張（旧式のコマンド）の一覧を出す（Windows PowerShell 5.1 だけ）
    Trace-Command | i | {Expression} が中でどう動くかの記録を出す | 中でどう動くかの記録を出す
    New-Module | s | 関数などを、その場でモジュール[Name: {Name} ]にまとめる | 関数などを、その場でモジュールにまとめる
    Get-ExperimentalFeature | r | 試しに入っている新しい機能の一覧を出す
    Switch-Process | m | 今の PowerShell を、ほかのコマンドに置き換える（Windows では使えない）
    Save-Help | c | [Module:モジュール {Module} の]新しい説明の文書を、{DestinationPath|LiteralPath} に保存する | 新しい説明の文書を、ほかのパソコンで使えるように保存する
    Register-ArgumentCompleter | s | [CommandName:{CommandName} の][ParameterName:引数 {ParameterName} の]入力の候補（Tab キーで出るもの）を決める | 入力の候補（Tab キーで出るもの）を決める
    Enable-PSBreakpoint | s | ブレークポイント {Id|Breakpoint~（受け取ったもの）} を有効にする | ブレークポイントを有効にする
    Disable-PSBreakpoint | s | ブレークポイント {Id|Breakpoint~（受け取ったもの）} を、消さずに無効にする | ブレークポイントを、消さずに無効にする
    Register-EngineEvent | s | 出来事 {SourceIdentifier} が起きたときに、[Action:決めたことを動かす][!Action:知らせを受け取れるようにする] | PowerShell の終了などが起きたときに動かすものを決める
    New-Event | s | 出来事 {SourceIdentifier} を起こす | 出来事を起こす
    Remove-Event | s | 起きた出来事 {SourceIdentifier|EventIdentifier~（受け取ったもの）} を一覧から消す | 起きた出来事を一覧から消す
    Get-EventSubscriber | r | 出来事が起きたときに動かす設定[SourceIdentifier: {SourceIdentifier} ]の一覧を出す | 出来事が起きたときに動かす設定の一覧を出す
    Add-History | s | {InputObject~受け取ったもの} を、打ったコマンドの記録に足す | 打ったコマンドの記録に足す
    Remove-TypeData | s | 型[TypeName: {TypeName} ][TypeData: {TypeData} ][~:（受け取ったもの）]に足した項目を消す | 型に足した項目を消す
    Remove-PSReadLineKeyHandler | s | キー {Chord} に決めた動きをやめる | キーに決めた動きをやめる
    Enable-ExperimentalFeature | c | 試しに入っている機能 {Name~（受け取ったもの）} を、次に開いたときから使えるようにする | 試しに入っている機能を使えるようにする
    Disable-ExperimentalFeature | c | 試しに入っている機能 {Name~（受け取ったもの）} を、次に開いたときから使わないようにする | 試しに入っている機能を使わないようにする
    Get-PSSubsystem | r | PowerShell の中で働いている部品[Kind:（種類は {Kind}）]の一覧を出す | PowerShell の中で働いている部品の一覧を出す
    Get-TraceSource | r | 動きの記録をとれる PowerShell の部品[Name: {Name} ]の一覧を出す | 動きの記録をとれる PowerShell の部品の一覧を出す
    Set-TraceSource | s | PowerShell の部品 {Name} の、動きの記録のとり方を変える | PowerShell の部品の、動きの記録のとり方を変える
    Get-Runspace | r | PowerShell の中の実行の場（コマンドを動かす場所）[Name: {Name} ][Id: {Id} ]の一覧を出す | PowerShell の中の実行の場の一覧を出す
    Get-RunspaceDebug | r | 実行の場ごとの、デバッグの設定を出す
    Enable-RunspaceDebug | s | 実行の場 {RunspaceName|Runspace|RunspaceId~（受け取ったもの）} を、デバッグできるようにする | 実行の場を、デバッグできるようにする
    Disable-RunspaceDebug | s | 実行の場 {RunspaceName|Runspace|RunspaceId~（受け取ったもの）} を、デバッグできないようにする | 実行の場を、デバッグできないようにする
    Get-PSHostProcessInfo | r | 動いている PowerShell [Name:{Name} ][Id:（ID は {Id}）]の一覧を出す | 動いている PowerShell の一覧を出す
    Enter-PSHostProcess | m | 動いている別の PowerShell [Id:（ID は {Id}）][Name:（{Name}）][CustomPipeName:（入口の名前は {CustomPipeName}）]の中に入る | 動いている別の PowerShell の中に入る
    Exit-PSHostProcess | s | 入っていた別の PowerShell から戻る
    Export-Console | c | 今の拡張（旧式のコマンド）の設定を[Path: {Path} に]保存する（Windows PowerShell 5.1 だけ） | 今の拡張（旧式のコマンド）の設定を保存する
    New-WebServiceProxy | r | Web サービス {Uri} の機能を呼び出せるようにする（Windows PowerShell 5.1 だけ） | Web サービス（SOAP）の機能を呼び出せるようにする
    Start-Transaction | s | まとめて確定するか取り消せる変更（トランザクション）を始める（Windows PowerShell 5.1 だけ）
    Complete-Transaction | c | トランザクションの中の変更を確定する（Windows PowerShell 5.1 だけ）
    Undo-Transaction | s | トランザクションの中の変更を取り消す（Windows PowerShell 5.1 だけ）
    Get-Transaction | r | 今のトランザクションの状態を出す（Windows PowerShell 5.1 だけ）
    Use-Transaction | m | {TransactedScript} を、今のトランザクションの中で動かす（Windows PowerShell 5.1 だけ） | スクリプトを、今のトランザクションの中で動かす
    Debug-Runspace | m | 別の実行空間[Id:（番号 {Id}）][Name:（{Name}）]で動いているスクリプトを、止めながら調べる | 別の実行空間で動いているスクリプトを、止めながら調べる
  `);

  // Active Directory（会社などで、ユーザーとパソコンをまとめて管理するもの）
  add('ad', `
    Get-ADUser | r | Active Directory から、[Identity:ユーザー {Identity} の情報を出す][Filter:{Filter}ユーザーを探す][LDAPFilter:{LDAPFilter} に合うユーザーを探す][~&!Identity:受け取ったユーザーの情報を出す][Properties:（ふだん出ない項目 {Properties} も出す）][SearchBase:（探すのは {SearchBase} の下）] | Active Directory のユーザーを探す
    New-ADUser | c | Active Directory に、ユーザー {Name} を作る[Path:（場所は {Path}）][Enabled:（はじめから使えるかは {Enabled}）] | Active Directory にユーザーを作る
    Set-ADUser | c | Active Directory のユーザー {Identity|Instance~（受け取ったもの）} の情報を変える | Active Directory のユーザーの情報を変える
    Remove-ADUser | c | Active Directory から、ユーザー {Identity~（受け取ったもの）} を消す | Active Directory のユーザーを消す
    Get-ADGroup | r | Active Directory から、[Identity:グループ {Identity} の情報を出す][Filter:{Filter}グループを探す][LDAPFilter:{LDAPFilter} に合うグループを探す][~&!Identity:受け取ったグループの情報を出す][Properties:（ふだん出ない項目 {Properties} も出す）] | Active Directory のグループを探す
    Get-ADGroupMember | r | Active Directory のグループ {Identity~（受け取ったもの）} に入っているものの一覧を出す[Recursive:（グループの中のグループもたどる）] | Active Directory のグループに入っているものの一覧を出す
    Get-ADPrincipalGroupMembership | r | {Identity~受け取ったもの} が入っている、Active Directory のグループの一覧を出す | ユーザーなどが入っているグループの一覧を出す
    Add-ADGroupMember | c | Active Directory のグループ {Identity~（受け取ったもの）} に {Members} を入れる | Active Directory のグループにユーザーなどを入れる
    Remove-ADGroupMember | c | Active Directory のグループ {Identity~（受け取ったもの）} から {Members} を外す | Active Directory のグループからユーザーなどを外す
    New-ADGroup | c | Active Directory に、グループ {Name} を作る[GroupScope:（使える範囲は {GroupScope}）] | Active Directory にグループを作る
    Remove-ADGroup | c | Active Directory から、グループ {Identity~（受け取ったもの）} を消す | Active Directory のグループを消す
    Get-ADComputer | r | Active Directory から、[Identity:パソコン {Identity} の情報を出す][Filter:{Filter}パソコンを探す][LDAPFilter:{LDAPFilter} に合うパソコンを探す][~&!Identity:受け取ったパソコンの情報を出す][Properties:（ふだん出ない項目 {Properties} も出す）][SearchBase:（探すのは {SearchBase} の下）] | Active Directory のパソコンを探す
    Remove-ADComputer | c | Active Directory から、パソコン {Identity~（受け取ったもの）} を消す | Active Directory のパソコンを消す
    Get-ADOrganizationalUnit | r | Active Directory から、[Identity:OU（まとまり） {Identity} の情報を出す][Filter:{Filter} OU（まとまり）を探す][LDAPFilter:{LDAPFilter} に合う OU（まとまり）を探す][~&!Identity:受け取った OU（まとまり）の情報を出す] | Active Directory の OU（ユーザーなどを入れるまとまり）を探す
    Get-ADObject | r | Active Directory から、[Identity:{Identity} の情報を出す][Filter:{Filter}ものを探す][LDAPFilter:{LDAPFilter} に合うものを探す][~&!Identity:受け取ったものの情報を出す][IncludeDeletedObjects:（消したものも）] | Active Directory の中のものを、種類を問わず探す
    Move-ADObject | c | Active Directory の {Identity~受け取ったもの} を {TargetPath} の下に移す | Active Directory の中のものを、別の場所に移す
    Get-ADDomain | r | [Identity:ドメイン {Identity} ][!Identity:今のドメイン（Active Directory の範囲）]の情報を出す | ドメイン（Active Directory の範囲）の情報を出す
    Search-ADAccount | r | Active Directory から、[AccountDisabled:使えないようにしてある][LockedOut:ロックされた][AccountExpired:期限の切れた][AccountExpiring:もうすぐ期限の切れる][AccountInactive:しばらく使っていない][PasswordExpired:パスワードの期限が切れた][PasswordNeverExpires:パスワードに期限のない][UsersOnly:ユーザー][ComputersOnly:パソコン][!UsersOnly&!ComputersOnly:アカウント]を探す | 使っていないなど、手入れの要るアカウントを探す
    Enable-ADAccount | c | Active Directory のアカウント {Identity~（受け取ったもの）} を使えるようにする | Active Directory のアカウントを使えるようにする
    Disable-ADAccount | c | Active Directory のアカウント {Identity~（受け取ったもの）} を使えないようにする | Active Directory のアカウントを使えないようにする
    Unlock-ADAccount | c | Active Directory のアカウント {Identity~（受け取ったもの）} のロックを外す | Active Directory のアカウントのロックを外す
    Set-ADAccountPassword | c | Active Directory のアカウント {Identity~（受け取ったもの）} のパスワードを変える[Reset:（前のパスワードなしで）] | Active Directory のアカウントのパスワードを変える
  `);
}(typeof window === 'undefined' ? globalThis : window));
