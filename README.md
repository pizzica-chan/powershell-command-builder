# PowerShellコマンドビルダー（仮の名前）

PowerShell のコマンドを画面で組み立て、内容を日本語で説明する静的 Web サイトです。コマンドやスクリプトを貼り付けて意味を確かめることも、項目を選んで新しく組み立てることもできます。

公開先：https://powershell-command-builder.kitchen1217.workers.dev/

コマンドは実行しません。入力した内容をサーバーに送る処理もありません。

## 使い方

ファイル一式を Web サーバーに置き、`index.html` を開きます。ビルドは要りません。`index.html` をファイルのまま開いても使えます。

1 つの HTML ファイルにまとめるときは、次のどちらかを使います。中身は同じです。

- 公開したサイトの右上の「ローカル版をダウンロード」
- `node tools/build/single.js 出力するファイル`

## 機能

- 「コマンド」の欄：コマンドを貼り付けるか、直接書きます。種類ごとに色を分け、書き方の誤りと、存在しないコマンドや引数を知らせます。`PS C:\>` が付いたまま貼り付けたときは、取り除くボタンを出します
- Tab キーでの補完：コマンド、引数、引数の値の候補を、説明を付けて出します。スマートフォンでは「候補」のボタンを使います。スクリプトの欄では、`else` や `catch` などの構文の言葉、その中で作った関数と引数、変数、別名も候補に出し、行の頭の Tab と、行を選んだときの Tab、Shift+Tab は字下げに使います
- 「意味」の欄：実行すると何が起きるかを順に並べた要約（ひとことで）と、引数や式ごとの説明（詳しく）を出します
- 「変更あり」の表示：ファイルや設定を変えるかどうかと、変わる所を出します。変数の代入や `Set-Location` のように、閉じれば元に戻るものは「PowerShellの中だけ変わる」と分けます
- 注意の表示：元に戻せない操作、影響を確かめてから行う操作（ファイルの上書きや、中身の分からないスクリプトを動かすことも含む）、思ったとおりに動かないことが多い書き方（`"$a.Name"`、`if ($a = 1)`、`Format-Table | Export-Csv` など）を知らせます
- 5.1 と 7 の違い：片方だけで使えるコマンド、引数、書き方と、文字コードの違いを知らせます
- 「組み立てる」の欄：コマンドを目的の言葉（圧縮、ポートなど）か Linux のコマンドの名前で探して選び、引数を選んで値を入れると、上のコマンドが書き換わります。`Where-Object` の条件は、項目、比べ方、値を選んで作れます。パイプでのつなぎと、ファイルへの書き込みもボタンで付けられます
- 使用例：コマンドと引数にマウスを乗せたとき、「組み立てる」の欄、Tab キーの候補に、実際に書く形の例と、変更が起きるか、危険かの印を出します。「組み立てる」の欄では、「例」を押すと、その引数の例が開きます。例を選ぶと、確認のあとで上のコマンドと入れ替わります
- 「スクリプト」のタブ：`.ps1` の中身を貼り付けると、動く順番を図にして説明します。例には、AWS CLI を使うもの（S3 へのバックアップ、EC2 の起動と停止など）もあります

書きかけの内容は、タブを閉じるまでブラウザの中に残します。

## 対象

Windows PowerShell 5.1 と PowerShell 7 です。

- 日本語の説明があるコマンド：752。ファイル、文字列、CSV と JSON、プロセス、サービス、イベントログ、レジストリ、ネットワーク、ユーザー、Active Directory、ディスク、印刷、Windows のイメージ、タスク スケジューラ、リモート操作、モジュールの管理など
- 引数の名前と型を調べられるコマンド：1061
- Windows のプログラム（`ipconfig`、`robocopy`、`winget` など）と、よく使うツール（`git`、`docker` など）：151。紹介と、よく使う形の説明だけです
- AWS CLI（`aws`）：S3、EC2、ECS、SSM などの、よく使う操作 66 と、`wait` の 40。オプションごとの説明、変更が起きるか、エラーになる書き方も出します。ほかの操作は、名前（`describe-` や `delete-` など）から、調べるだけか変えるかを決めます

説明のないコマンドと引数は「詳しい説明は、まだありません」と出し、意味を推測しません。ActiveDirectory など、別に入れるモジュールは入っていません。

## ファイル

| ファイル | 役割 |
|---|---|
| `ps-parse.js` | PowerShell の構文を読んで木にする。読めない所は誤りとして返し、残りを読み続ける |
| `cmdlets-data.js` | コマンドの引数の名前、型、順番、別名。`tools/cmdlets/gen.js` で作るので、直接は直さない。もとになる一覧にないものは `tools/cmdlets/extra.txt` に書く |
| `dict/` | 日本語の説明。`cmdlets.js` はコマンド、`params.js` は引数、`dotnet.js` は変数、項目、.NET のメソッド、`native.js` は Windows のプログラム、`aws.js` は AWS CLI。`unix.js` は Linux のコマンドで、Linux 版の辞書から `tools/unix/gen.js` で作るので、直接は直さない |
| `bind.js` | コマンドに書いた値が、どの引数に入るかを PowerShell と同じ決まりで決める |
| `analyze.js` | 木から、コマンド、関数、パイプで渡るものの種類を調べる |
| `aws.js` | `aws …` のオプションと値を読んで、文を作る。注意は `aws-check.js` で調べ、PowerShell からの渡し方の注意だけを足す |
| `shell-call.js` | `powershell -File …`、`cmd /c …`、タスクで動かすもののように、別に動かす書き方を読む |
| `phrase.js`、`explain.js` | 日本語の説明の文を作る |
| `effect.js` | 変更が起きるかを決める |
| `shell-text.js` | シェルの `${c#a}` や `${c:1:2}` のように、変数の値の一部を取り出したり書き換えたりする形を読む。Linux 版と同じファイル |
| `shell-parse.js`、`jumps.js`、`fd-flow.js`、`file-acts.js`、`var-values.js`、`memo.js`、`guards.js`、`alias-scope.js`、`fed-run.js`、`near-files.js`、`program-files.js` | Linux のシェルの構文を読み、受け取ったものや変数の値が、コマンドとして動くかを調べる。Linux 版と同じファイル |
| `commands/aws.js` | AWS CLI のサービスと操作の名前の一覧。Linux 版と同じファイル |
| `commands/base.js`、`commands/brief.js` | Linux のコマンドの辞書のうち、注意を調べるのに要る分だけ。Linux 版の `tools/test/brief.js` が作るので、直接は直さない。Linux 版と同じファイル |
| `command-info.js`、`command-list.js`、`shell-scan.js` | 集めたコマンドのオプションと値を、辞書と照らし合わせて読む。見えない文字も `shell-scan.js` で見つける。Linux 版と同じファイル |
| `risk.js`、`risk-rules.js`、`inner-run.js`、`temp-dir.js`、`aws-check.js`、`commands/aws-options.js` | `rm`、`git`、`docker` などのコマンドごとの注意。`inner-run.js` は、`python3 -c` や `awk` に渡したプログラムの中を調べる。Linux 版と同じファイル |
| `unix-own.js` | 上の注意に、こちらだけで足すもの（上書き、中身の見えないスクリプトなど） |
| `unix.js` | PowerShell に書いた `bash -c …`、`wsl …`、`git …` などを、上のファイルにつなぐ。言葉も「フォルダー」などに言い換える |
| `unix-say.js` | `bash -c …` と `wsl …` で動かす Linux のコマンドの説明と、変更が起きるかの判定。`dict/unix.js` を使う |
| `danger.js` | 注意を出す |
| `usages.js` | コマンドと引数の使用例。コマンドだけを 1 行に 1 つ書き、どの引数の例か、説明、印は、読んだ結果から決める |
| `builder.js`、`complete.js`、`kinds.js` | 組み立て、補完、文字の種類 |
| `app.js`、`script-app.js`、`flow-app.js` など | 画面 |
| `dom.js`、`kind-app.js`、`local-html.js`、`style.css` | [Linux 版](https://github.com/pizzica-chan/linux-command-builder)と同じ中身にした、画面のファイル |
| `own.js`、`own.css` | 同じ中身のファイルから使う、こちらだけの決まりと見た目 |
| `tools/shared/` | Linux 版への横展開の漏れを見つける道具 |

入力欄の文字列だけがもとのデータで、説明も組み立ての欄も、毎回そこから作り直します。

## 説明を直すとき

コマンドの説明は `dict/cmdlets.js` の 1 行です。書き方は `dict/base.js` の冒頭にあります。引数の説明は `dict/params.js` に書きます。

直したあとに、次を実行します。`ui-script.js` と `screen.js` のほかは、Node.js だけで動きます。

```
node tools/test/texts.js
node tools/test/usages.js
node tools/test/edit.js
node tools/test/complete.js
node tools/test/ui-script.js
node tools/test/build.js
node tools/test/robust.js
node tools/shared/warnings.js
node tools/shared/fd-bash.js
node tools/shared/split-shell.js
node tools/shared/mixes.js
node tools/shared/files.js
node tools/shared/screen.js
```

- `texts.js` は、例と `cases.txt` の説明の文が前と変わっていないかを調べます。意図して変えたときは、出た差を読んでから `--update` を付けて記録し直します
- `edit.js` は、組み立ての欄での書き換えと補完の結果が、決めたとおりかを調べます
- `complete.js` は、出した候補を入れると、そのコマンドの引数や値として読めるかを、辞書のすべてのコマンドで調べます。長いスクリプトで遅くならないかも見ます（`--time` で、かかった時間を出します）
- `ui-script.js` は、スクリプトの欄の補完と字下げを、本物のブラウザで調べます。[Playwright](https://playwright.dev/) が要ります
- `build.js` は、辞書のすべてのコマンドと引数で、組み立ての欄の操作を試します。ファイル名を付けると、組み立てたコマンドを JSON で書き出すので、本物の PowerShell の構文解析に渡して確かめられます
- `robust.js` は、途中まで打ったものや文字の欠けたものを渡して、例外が出ないかを調べます。`+` などで 1 万個つないだ式も試します
- `warnings.js` は、`tools/shared/warnings.txt` の入力に、書いてある重さと種類の注意が出るかを調べます。Linux 版と同じ表を使います
- `fd-bash.js` は、Linux のシェルのつなぎ方を自動で組み合わせて本物の bash で動かし、受け取ったものが動くときだけ注意が出るかを比べます。Linux 版と同じテストです
- `split-shell.js` は、変数の値がいくつの言葉に分かれるかを、本物の bash と zsh に比べます。Linux 版と同じテストです
- `mixes.js` は、変数が 2 つ以上あるとき、値の組み合わせをすべて調べているかを、1 つずつ値を書いた行の注意と比べます。Linux 版と同じテストです
- `files.js` は、Linux 版と同じ中身にしたファイルが、ずれていないかを調べます。Linux 版が隣のフォルダーになければ、GitHub の main と比べます
- `screen.js` は、同じ中身にした画面のファイルが、こちらで動くかを調べます。[jsdom](https://github.com/jsdom/jsdom) が要ります

## Linux 版への横展開

Linux 版の辞書が変わったら、Linux 版を隣のフォルダーに置いて `node tools/unix/gen.js` を動かし、`dict/unix.js` を作り直します。`node tools/unix/compare.js` で、判定を Linux 版の見本と比べられます。

注意を足したり直したりしたときは、`tools/shared/warnings.txt` に試す入力と出るはずの注意を 1 行足し、Linux 版を隣のフォルダーに置いて `node tools/shared/warnings.js --both` を動かします。もう片方で「違う」と出た行が、横展開の漏れです。直すか、違いの列に理由か「未対応」を書いたら、`node tools/shared/files.js --copy` で表を写します。未対応の一覧は `--todo` で見られます。

`tools/shared/files.txt` に並べたファイルは、両方で同じ中身にします。片方だけの違いは `own.js`、`own.css`、`tools/shared/app.js` に書きます。直したら `node tools/shared/files.js --copy` で写し、両方で `screen.js` と `all.js` を動かして、両方を push します。

どちらかに push すると、GitHub Actions が、そのアプリのテスト（`node tools/shared/all.js`）と、もう片方の main とのずれを調べます（`.github/workflows/test.yml`）。同じ中身のファイルを変えたら、両方を 10 分以内に続けて push してください。順番はどちらが先でもかまいません。間に合わずに落ちたときは、もう片方を push してから、落ちた実行を GitHub の画面でやり直します（Re-run jobs）。`ui-script.js` と `screen.js` は、ここでは動かないので、手元で動かします。
