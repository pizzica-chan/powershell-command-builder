/*
 * PowerShell からもよく使う、Windows のプログラム（.exe）と、ほかのツールの説明。
 * 引数の付け方はプログラムごとに違うので、全体の紹介と、よく使う形の説明だけを書く。
 *
 * 1 行の形式
 *   名前 | 変更が起きるか（r 変更が見つからない、c 変更あり、m 場合による） | 紹介
 *   > 正規表現 | 変更が起きるか | 引数がこの形のときの説明      すぐ上のプログラムのもの。先に合ったものを使う。{1} は正規表現の 1 つ目の ()、{1|2} は 1 つ目か 2 つ目の ()
 */
(function (root) {
  'use strict';

  const TEXT = `
    ipconfig | r | IP アドレスなどのネットワークの設定を出す
    > ^[/-]all\\b | r | ネットワークの設定を、MAC アドレスや DNS サーバーまで詳しく出す
    > ^[/-]release | c | 自動で受け取った IP アドレスを解放する（通信が切れる）
    > ^[/-]renew | c | IP アドレスを受け取り直す
    > ^[/-]flushdns | c | DNS キャッシュを消す
    > ^[/-]displaydns | r | DNS キャッシュを出す
    ping | r | 相手に ping を送り、つながるかを調べる
    > -t\\b.*?([\\w.:-]*[\\w])$ | r | {1} に ping を送り続ける（Ctrl+C で止める）
    > -t\\b | r | 相手に ping を送り続ける（Ctrl+C で止める）
    > (?:^|\\s)-n\\s+(\\d+)\\s+(?:.*\\s)?([^\\s/-]\\S*)$|(?:^|\\s)([^\\s/-]\\S*)\\s+-n\\s+(\\d+)$ | r | {2|3} に ping を {1|4} 回送り、つながるかを調べる
    > (?:^|\\s)([^\\s/-]\\S*\\.\\S+|localhost|::1)$|^([^\\s/-]\\S*)(?:\\s+-\\w.*)?$ | r | {1|2} に ping を送り、つながるかを調べる
    tracert | r | 相手までの経路を調べる
    > (?:^|\\s)([^\\s/-]\\S*)$ | r | {1} までの経路を調べる
    pathping | r | 相手までの経路と、パケットの損失率を調べる
    nslookup | r | 名前から IP アドレスを調べる（DNS）
    > ^-type=(\\w+)\\s+(\\S+) | r | {2} の {1} の記録を調べる（DNS）
    > ^([^\\s-]\\S*)\\s+(\\S+)$ | r | {1} の IP アドレスを、DNS サーバー {2} に聞く
    > ^([^\\s-]\\S*)$ | r | {1} の IP アドレスを調べる（DNS）
    netstat | r | 通信の接続の一覧を出す
    > (?=.*-\\w*[ab]).*-\\w*o | r | 通信の接続と待ち受けているポートを、使っているプロセス ID と一緒に出す
    arp | r | IP アドレスと MAC アドレスの対応を出す
    > ^[/-]d\\b | c | IP アドレスと MAC アドレスの対応を消す
    > ^[/-]s\\b | c | IP アドレスと MAC アドレスの対応を足す
    route | m | 通信の経路を調べるか、変える
    > ^print\\b | r | 通信の経路の一覧を出す
    > \\b(?:add|delete|change)\\b | c | 通信の経路を変える
    netsh | m | ネットワークの設定を調べるか、変える
    > advfirewall\\s+set\\s+\\S+\\s+state\\s+off | c | Windows のファイアウォールを止める
    > advfirewall\\s+set\\s+\\S+\\s+state\\s+on | c | Windows のファイアウォールを使うようにする
    > advfirewall\\s+firewall\\s+add | c | ファイアウォールに規則を足す
    > advfirewall\\s+firewall\\s+delete | c | ファイアウォールの規則を消す
    > wlan\\s+show\\s+profiles? | r | 保存してある Wi-Fi の接続先を出す
    > winsock\\s+reset | c | 通信の土台の設定（Winsock）を初めの状態に戻す
    > \\bshow\\b | r | ネットワークの設定を出す
    > \\b(?:set|add|delete|reset|connect|disconnect)\\b | c | ネットワークの設定を変える
    sudo | m | 続くコマンドを、管理者として動かす（Windows 11 24H2 以降で、設定で有効にしたときだけ使える）
    hostname | r | パソコンの名前を出す
    whoami | r | 今のユーザーの名前を出す
    > ^[/-]all | r | 今のユーザーの名前、入っているグループ、持っている権限を出す
    > ^[/-]groups | r | 今のユーザーが入っているグループを出す
    > ^[/-]priv | r | 今のユーザーが持っている権限を出す
    systeminfo | r | OS、メモリ、更新プログラムなどの情報をまとめて出す
    tasklist | r | 動いているプロセスの一覧を出す
    taskkill | c | プロセスを止める
    > (?=.*[/-]f\\b)(?=.*[/-]im\\s+(\\S+)) | c | {1} という名前のプロセスを、すべて強制的に止める
    > (?=.*[/-]f\\b)(?=.*[/-]pid\\s+(\\S+)) | c | ID が {1} のプロセスを、強制的に止める
    > [/-]im\\s+(\\S+) | c | {1} という名前のプロセスを、すべて止める
    > [/-]pid\\s+(\\S+) | c | ID が {1} のプロセスを止める
    shutdown | m | パソコンの電源を切るか、再起動する
    > (?=.*[/-]r\\b).*[/-]t\\s+0*([1-9]\\d*) | c | {1} 秒後に、パソコンを再起動する
    > (?=.*[/-]s\\b).*[/-]t\\s+0*([1-9]\\d*) | c | {1} 秒後に、パソコンの電源を切る
    > ^[/-]a\\b | c | 予約したシャットダウンを取り消す
    > [/-](?:r|g|fw|o)\\b.*[/-]t\\s+0+(?:\\s|$)|[/-]t\\s+0+\\b.*[/-](?:r|g)\\b | c | すぐに、パソコンを再起動する
    > [/-]s\\b.*[/-]t\\s+0+(?:\\s|$)|[/-]t\\s+0+\\b.*[/-]s\\b|[/-]p\\b | c | すぐに、パソコンの電源を切る
    > [/-](?:r|g)\\b | c | 少し待ってから（ふつうは 30 秒後）、パソコンを再起動する
    > [/-]s\\b | c | 少し待ってから（ふつうは 30 秒後）、パソコンの電源を切る
    > [/-]o\\b | c | 起動のしかたを選ぶ画面を出して、再起動する
    > [/-]l\\b | c | サインアウトする
    > [/-]h\\b | c | 休止状態にする
    logoff | c | サインアウトする
    robocopy | c | フォルダーを丸ごとコピーする
    > [/-]l\\b | r | コピーせずに、何がコピーされるかだけを出す
    > [/-]mir\\b | c | コピー先を、コピー元と同じ中身にする（コピー元にないものは、コピー先から消える）
    > [/-]move?\\b | c | フォルダーの中身を移す（コピー元からは消える）
    > [/-]e\\b | c | フォルダーを、中のフォルダーも含めてコピーする
    xcopy | c | ファイルやフォルダーをコピーする
    > [/-]l\\b | r | コピーせずに、何がコピーされるかだけを出す
    icacls | m | ファイルやフォルダーのアクセス権を調べるか、変える
    > [/-](?:grant|deny|remove|inheritance|reset|setowner|restore|setintegritylevel)\\b | c | ファイルやフォルダーのアクセス権を変える
    > [/-]save\\b | c | アクセス権をファイルに保存する
    > ^(?:\\S+|"[^"]*"|'[^']*')$ | r | {0} のアクセス権を出す
    takeown | c | ファイルやフォルダーの所有者を、自分にする
    > [/-]f\\s+(\\S+) | c | {1} の所有者を、自分にする
    attrib | m | ファイルの属性（読み取り専用や隠しファイルなど）を調べるか、変える
    > [+-][rashi]\\b | c | ファイルの属性を変える
    cipher | m | ファイルの暗号化を調べるか、変える
    compact | m | ファイルの圧縮を調べるか、変える
    fsutil | m | ファイルシステムの細かい情報を調べるか、変える
    mklink | c | リンクを作る（cmd だけの命令なので、PowerShell では cmd /c mklink と書く）
    > ^[/-]d\\s+(\\S+)\\s+(\\S+)$ | c | フォルダー {2} へのシンボリックリンク {1} を作る（cmd だけの命令なので、PowerShell では cmd /c mklink と書く）
    chkdsk | m | ドライブに問題がないかを調べる
    > [/-]scan\\b | m | 使っているまま、ドライブに問題がないかを調べる
    > [/-][frbx]\\b | c | ドライブを調べて、問題を直す
    diskpart | m | ディスクの分け方を変える画面を開く
    format.com | c | ドライブをフォーマットする（中身はすべて消える）
    sfc | m | Windows のファイルが壊れていないかを調べる
    > [/-]scannow | c | Windows のファイルを調べて、壊れていれば直す
    > [/-]verifyonly | r | Windows のファイルを調べるだけで、直さない
    dism | m | Windows のコンポーネントや機能を調べるか、直す
    > [/-]restorehealth | c | Windows のコンポーネントを調べて、壊れていれば直す
    > [/-](?:checkhealth|scanhealth|get-\\w+) | r | Windows のコンポーネントや機能を調べる
    > [/-](?:enable-feature|disable-feature|add-\\w+|remove-\\w+|cleanup-image) | c | Windows のコンポーネントや機能を変える
    sc.exe | m | サービスを調べるか、変える
    > ^(?:\\\\\\\\\\S+\\s+)?(?:query|queryex|qc|qdescription|qfailure)\\b | r | サービスの状態や設定を出す
    > ^(?:\\\\\\\\\\S+\\s+)?start\\s+(\\S+) | c | サービス {1} を始める
    > ^(?:\\\\\\\\\\S+\\s+)?stop\\s+(\\S+) | c | サービス {1} を止める
    > ^(?:\\\\\\\\\\S+\\s+)?delete\\s+(\\S+) | c | サービス {1} を消す
    > ^(?:\\\\\\\\\\S+\\s+)?create\\s+(\\S+) | c | サービス {1} を作る
    > ^(?:\\\\\\\\\\S+\\s+)?config\\s+(\\S+) | c | サービス {1} の設定を変える
    net | m | ユーザー、共有フォルダー、サービスなどを調べるか、変える
    > ^use\\b.*[/-]delete | c | 共有フォルダーとのつなぎを切る
    > ^use\\s+(?:\\S+\\s+)?\\\\ | c | 共有フォルダーにつなぐ
    > ^use$ | r | つないでいる共有フォルダーの一覧を出す
    > ^start\\s+(.+)$ | c | サービス {1} を始める
    > ^start$ | r | 動いているサービスの一覧を出す
    > ^stop\\s+(.+)$ | c | サービス {1} を止める
    > ^user\\b.*[/-]add | c | ユーザーを作る
    > ^user\\b.*[/-]delete | c | ユーザーを消す
    > ^user\\s+\\S+$|^user$ | r | ユーザーの情報を出す
    > ^localgroup\\b.*[/-]add | c | グループにユーザーを入れるか、グループを作る
    > ^localgroup\\b.*[/-]delete | c | グループからユーザーを外すか、グループを消す
    > ^localgroup\\b | r | グループの情報を出す
    > ^(?:view|share|session|accounts|statistics|time)$ | r | 共有フォルダーや接続などの情報を出す
    reg | m | レジストリを調べるか、変える
    > ^query\\b | r | レジストリの値を出す
    > ^delete\\b | c | レジストリのキーや値を消す
    > ^add\\b | c | レジストリにキーや値を足す
    > ^import\\b | c | ファイルの中身を、レジストリに取り込む
    > ^export\\b | c | レジストリの中身を、ファイルに書き出す
    regedit | m | レジストリを直す画面を開く
    regsvr32 | c | DLL を登録する
    rm.exe | c | ファイルを消す（Git や Linux のプログラム）
    > ^--(?:help|version)$ | r | 使い方や版を出す
    > ^(?:-\\S+\\s+)*(?:-\\w*[rR]\\w*|--recursive)\\s+(?:-\\S+\\s+)*(\\S.*)$ | c | {1} を、中のものごと消す
    > ^(?:-\\S+\\s+)*([^\\s-].*)$ | c | {1} を消す
    mshta | m | HTML で書いたアプリ（HTA）を動かす
    > ^(https?:\\S+) | m | {1} から HTML で書いたアプリ（HTA）を取ってきて動かす
    > ^([^\\s:]+\\.hta|[A-Za-z]:\\S+\\.hta) | m | HTML で書いたアプリ {1} を動かす
    cscript | m | VBScript や JScript のスクリプトを動かし、結果を文字で出す
    > (?:^|\\s)([^\\s/-]\\S*\\.(?:vbs|vbe|js|jse|wsf))(?=\\s|$) | m | スクリプト {1} を動かし、結果を文字で出す
    wscript | m | VBScript や JScript のスクリプトを動かす
    > (?:^|\\s)([^\\s/-]\\S*\\.(?:vbs|vbe|js|jse|wsf))(?=\\s|$) | m | スクリプト {1} を動かす
    schtasks | m | タスクスケジューラのタスクを調べるか、変える
    > [/-]query\\b | r | タスクの一覧を出す
    > [/-]create\\b | c | タスクを登録する
    > [/-]delete\\b | c | タスクを消す
    > [/-]run\\b | c | タスクを今すぐ動かす
    > [/-]end\\b | c | 実行中のタスクを止める
    > [/-]change\\b | c | タスクの内容を変える
    wevtutil | m | イベントログを調べるか、変える
    > ^(?:qe|query-events|el|enum-logs|gl|get-log|gli)\\b | r | イベントログを読む
    > ^(?:cl|clear-log)\\b | c | イベントログの記録をすべて消す
    gpupdate | c | グループポリシー（組織で決めた設定）を取り込み直す
    gpresult | r | 適用されているグループポリシー（組織で決めた設定）を出す
    bcdedit | m | Windows の起動の設定を調べるか、変える
    powercfg | m | 電源の設定を調べるか、変える
    > [/-](?:list|l|query|q|getactivescheme|a|availablesleepstates|lastwake|requests)\\b | r | 電源の設定を出す
    > [/-](?:batteryreport|energy|sleepstudy)\\b | c | 電池や電源の使い方を調べて、ファイルに書き出す
    manage-bde | m | BitLocker（ドライブの暗号化）を調べるか、変える
    > ^-status | r | BitLocker（ドライブの暗号化）の状態を出す
    vssadmin | m | シャドウコピー（ドライブのバックアップ）を調べるか、変える
    > ^list\\b | r | シャドウコピー（ドライブのバックアップ）の一覧を出す
    > ^delete\\b | c | シャドウコピー（ドライブのバックアップ）を消す
    cmdkey | m | 保存してあるユーザー名とパスワードを調べるか、変える
    > [/-]list | r | 保存してあるユーザー名とパスワードの一覧を出す（パスワードは出ない）
    > [/-](?:add|generic|delete) | c | 保存してあるユーザー名とパスワードを変える
    certutil | m | 証明書を調べるか、ファイルのハッシュ値などを計算する
    > ^-hashfile | r | ファイルのハッシュ値を計算する
    > ^(?:-\\S+\\s+)*-(?:urlcache|verifyctl)\\s+(?:.*\\s)?delete\\b | c | 取ってきたものの控え（キャッシュ）を消す
    > ^(?:-\\S+\\s+)*-(?:urlcache|verifyctl)\\s+(?:-\\S+\\s+)*(["']?https?:\\S+)\\s+([^\\s-]\\S*) | c | {1} を取ってきて、{2} に保存する
    > ^(?:-\\S+\\s+)*-(?:urlcache|verifyctl)\\s+(?:-\\S+\\s+)*(["']?https?:\\S+) | c | {1} を取ってきて、保存する
    > ^(?:-\\S+\\s+)*-urlcache\\b | r | 取ってきたものの控え（キャッシュ）の一覧を出す
    > ^(?:-\\S+\\s+)*-encode(?:hex)?\\s+(?:-\\S+\\s+)*(\\S+)\\s+(\\S+) | c | {1} を文字に変えて、{2} に保存する
    > ^(?:-\\S+\\s+)*-decode(?:hex)?\\s+(?:-\\S+\\s+)*(\\S+)\\s+(\\S+) | c | 文字に変えてある {1} をもとに戻して、{2} に保存する
    > ^(?:-\\S+\\s+)*-(?:encode|decode)(?:hex)?\\b | c | ファイルを変換して、保存する
    bitsadmin | m | Windows の裏の通信（BITS）で、ファイルを取ってくるか、送る
    > ^[/-]transfer\\s+(?:"[^"]*"|\\S+)\\s+(?:.*\\s)?[/-]upload\\s+(?:.*\\s)?(["']?https?:\\S+)\\s+(\\S+) | c | {2} を {1} に送る
    > ^[/-]transfer\\s+(?:"[^"]*"|\\S+)\\s+(?:.*?\\s)??(["']?https?:\\S+)\\s+(\\S+) | c | {1} を取ってきて、{2} に保存する
    > ^[/-](?:list|info|monitor|get\\w+)\\b | r | 裏の通信（BITS）の仕事の様子を出す
    > ^[/-](?:create|addfile|resume|suspend|complete|cancel|reset|set\\w+|transfer)\\b | c | 裏の通信（BITS）の仕事を作るか、変える
    msiexec | c | アプリ（.msi）を入れるか、消す
    > [/-]i\\s+(\\S+).*[/-](?:qn|quiet)\\b | c | アプリ {1} を、画面を出さずに入れる
    > [/-]i\\s+(\\S+) | c | アプリ {1} を入れる
    > [/-](?:x|uninstall)\\s*(\\S+) | c | アプリ {1} を消す
    winget | m | アプリを探すか、入れるか、消す
    > ^(?:upgrade|update)\\b.*--all\\b | c | 入っているアプリを、すべて新しくする
    > ^(?:install|add)\\s+(?:.*(?:--id|-e|--exact)\\s+)?([^\\s-]\\S*) | c | アプリ {1} を入れる
    > ^(?:uninstall|remove|rm)\\s+(?:.*(?:--id|-e|--exact)\\s+)?([^\\s-]\\S*) | c | アプリ {1} を消す
    > ^search\\s+(.+)$ | r | {1} という言葉でアプリを探す
    > ^(?:search|list|show|source\\s+list|--version|-v)\\b | r | アプリの情報を出す
    > ^(?:install|add)\\b | c | アプリを入れる
    > ^(?:upgrade|update)\\s+\\S | c | アプリを新しくする
    > ^(?:upgrade|update)$ | r | 新しくできるアプリの一覧を出す
    > ^(?:uninstall|remove|rm)\\b | c | アプリを消す
    > ^export\\b | c | 入っているアプリの一覧を、ファイルに書き出す
    > ^import\\b | c | ファイルに書いてあるアプリを、まとめて入れる
    choco | m | アプリを探すか、入れるか、消す（Chocolatey）
    > ^install\\s+([^\\s-]\\S*) | c | アプリ {1} を入れる（Chocolatey）
    > ^upgrade\\s+([^\\s-]\\S*) | c | アプリ {1} を新しくする（Chocolatey）
    > ^uninstall\\s+([^\\s-]\\S*) | c | アプリ {1} を消す（Chocolatey）
    > ^(?:list|search|info|outdated)\\b | r | アプリの情報を出す（Chocolatey）
    > ^(?:install|upgrade|uninstall)\\b | c | アプリを入れるか、新しくするか、消す（Chocolatey）
    scoop | m | アプリを探すか、入れるか、消す（Scoop）
    > ^(?:list|search|info|status)\\b | r | アプリの情報を出す（Scoop）
    > ^install\\s+([^\\s-]\\S*) | c | アプリ {1} を入れる（Scoop）
    > ^uninstall\\s+([^\\s-]\\S*) | c | アプリ {1} を消す（Scoop）
    bash | m | Linux のシェル（bash）を動かす
    > ^--(?:version|help)$ | r | 版や使い方を出す
    > ^(?:-\\S+\\s+)*-\\w*c\\s+(\\S.*)$ | m | Linux のシェル（bash）で {1} を動かす
    > ^([^\\s-]\\S*) | m | Linux のシェル（bash）で、スクリプト {1} を動かす
    sh | m | Linux のシェル（sh）を動かす
    > ^--(?:version|help)$ | r | 版や使い方を出す
    > ^(?:-\\S+\\s+)*-\\w*c\\s+(\\S.*)$ | m | Linux のシェル（sh）で {1} を動かす
    > ^([^\\s-]\\S*) | m | Linux のシェル（sh）で、スクリプト {1} を動かす
    zsh | m | Linux のシェル（zsh）を動かす
    > ^--(?:version|help)$ | r | 版や使い方を出す
    > ^(?:-\\S+\\s+)*-\\w*c\\s+(\\S.*)$ | m | Linux のシェル（zsh）で {1} を動かす
    > ^([^\\s-]\\S*) | m | Linux のシェル（zsh）で、スクリプト {1} を動かす
    wsl | m | Windows の中で Linux を動かす
    > ^(?:-l|--list|--status|--version)\\b | r | 入っている Linux の一覧や状態を出す
    > ^--install\\b | c | Windows の中で動く Linux を入れる
    > ^--shutdown\\b|^--terminate\\b|^-t\\b | c | 動いている Linux を止める
    > ^--unregister\\b | c | 入れてある Linux を、中のファイルごと消す
    > ^--update\\b | c | Linux を動かす仕組みを新しくする
    cmd | m | コマンドプロンプト（cmd）の命令を動かす
    powershell | m | Windows PowerShell 5.1 を動かす
    pwsh | m | PowerShell 7 を動かす
    explorer | r | エクスプローラーでフォルダーを開く
    > ^([^\\s-]\\S*)$ | r | {1} をエクスプローラーで開く
    notepad | r | メモ帳で開く
    > ^([^\\s-]\\S*)$ | r | {1} をメモ帳で開く
    code | r | Visual Studio Code で開く
    > ^([^\\s-]\\S*)$ | r | {1} を Visual Studio Code で開く
    > --(?:un)?install-extension | c | Visual Studio Code の拡張機能を入れるか、消す
    mstsc | r | リモートデスクトップで別のパソコンにつなぐ
    clip | c | 受け取ったものを、クリップボードに入れる
    findstr | r | 文字を含む行を探す
    find.exe | r | 文字を含む行を探す
    sort.exe | r | 行を並べ替える
    > [/-]o(?:utput)?\\s+(\\S+) | c | 行を並べ替えて、{1} に書き込む
    where.exe | r | プログラムのファイルがある場所を調べる
    > ^(\\w[\\w.*-]*)$ | r | プログラム {1} のファイルがある場所を調べる
    fc.exe | r | 2 つのファイルを比べる
    tree.com | r | フォルダーの中を、木の形で出す
    more.com | r | 1 画面ずつ出す
    timeout | r | 指定した秒数だけ待つ
    > ^(?:[/-]t\\s+)?(\\d+) | r | {1} 秒待つ
    msinfo32 | r | システム情報の画面を開く
    quser | r | サインインしているユーザーの一覧を出す
    query | r | サインインしているユーザーやセッションの一覧を出す
    driverquery | r | 入っているドライバーの一覧を出す
    w32tm | m | 時刻の同期の状態を調べるか、同期する
    > [/-]query | r | 時刻の同期の状態を出す
    > [/-](?:resync|config|register|unregister) | c | 時刻を同期するか、同期の設定を変える
    tzutil | m | タイムゾーンを調べるか、変える
    > [/-][gl]\\b | r | タイムゾーンを出す
    > [/-]s\\b | c | タイムゾーンを変える
    curl.exe | m | URL に要求を送り、返ってきたものを出す
    > (?:^|\\s)(?:-\\w*[oO]\\b|--output\\b|--remote-name\\b) | c | URL の中身を、ファイルに保存する
    > (?:^|\\s)(?:-X\\s*(?:POST|PUT|PATCH|DELETE)|--request\\s+(?:POST|PUT|PATCH|DELETE)|-d\\b|--data\\S*|-F\\b|-T\\b) | c | URL にデータを送る
    > (?:^|\\s)(?:-\\w*I|--head)\\b | r | URL の中身は受け取らず、応答のヘッダーだけを出す
    > ^(?:-[sSiLkvIf]+\\s+)*['"]?https?://\\S+$ | r | URL の中身を取ってきて、画面に出す
    tar | m | ファイルをまとめるか、取り出す
    > ^(?:-?\\w*t\\w*f?|--list\\b) | r | まとめたファイルの中身の一覧を出す
    > ^(?:-?\\w*x|--extract\\b) | c | まとめたファイルから取り出す
    > ^(?:-?\\w*c|--create\\b) | c | ファイルを 1 つにまとめる
    ssh | m | 別のパソコンに入って操作する
    > ^(?:-(?:p|i|l|L|R|D|J|o)\\s*\\S+\\s+|-[A-Za-z]+\\s+)*([^\\s-]\\S*)$ | m | {1} に入って操作する（SSH）
    > ^([^\\s-]\\S*)\\s+(.+)$ | m | {1} に入って、{2} を動かす（SSH）
    ssh-keygen | c | SSH の鍵を作る
    scp | c | 別のパソコンとのあいだで、ファイルをコピーする
    > (?:^|\\s)([^\\s-]\\S*)\\s+(\\S+)$ | c | {1} を {2} にコピーする（SSH）
    sftp | m | 別のパソコンとのあいだで、ファイルをやり取りする
    git | m | ファイルの変更の履歴を管理する
    > ^(?:-C\\s+\\S+\\s+)?status\\b | r | 変えたファイルと、次のコミットに含めるファイルを出す
    > ^(?:-C\\s+\\S+\\s+)?log\\b | r | コミットの履歴を出す
    > ^(?:-C\\s+\\S+\\s+)?diff\\b | r | 変えた所を出す
    > ^(?:-C\\s+\\S+\\s+)?blame\\b | r | 行ごとに、いつだれが変えたかを出す
    > ^(?:-C\\s+\\S+\\s+)?config\\s+(?:--\\w+\\s+)*(?:--list|-l|--get\\b.*|[\\w.]+)$ | r | Git の設定を出す
    > ^(?:-C\\s+\\S+\\s+)?(?:status|log|diff|show|blame|shortlog|describe|rev-parse|ls-files|ls-remote|grep|reflog|cat-file|remote\\s+-v|--version|help)\\b | r | 変更の状態や履歴を出す
    > ^(?:-C\\s+\\S+\\s+)?(?:branch|tag|remote|stash\\s+list)(?:\\s+(?:-a|-r|-v|-vv|--list))*$ | r | ブランチなどの一覧を出す
    > ^(?:-C\\s+\\S+\\s+)?clone\\b | c | リポジトリを丸ごと取ってきて、コピーを作る
    > ^(?:-C\\s+\\S+\\s+)?pull\\b | c | リモートの変更を取り込む
    > ^(?:-C\\s+\\S+\\s+)?push\\b | c | ローカルの変更を、リモートに送る
    > ^(?:-C\\s+\\S+\\s+)?fetch\\b | c | リモートの変更を、ローカルのファイルはそのままにして受け取る
    > ^(?:-C\\s+\\S+\\s+)?add\\b | c | 次のコミットに含める変更を選ぶ
    > ^(?:-C\\s+\\S+\\s+)?commit\\b | c | 変更を記録する
    > ^(?:-C\\s+\\S+\\s+)?(?:checkout|switch)\\b | c | ブランチを切り替えるか、ファイルを戻す
    > ^(?:-C\\s+\\S+\\s+)?reset\\b.*--hard | c | コミットしていない変更を捨てて、前の状態に戻す
    > ^(?:-C\\s+\\S+\\s+)?config\\b | c | Git の設定を変える
    > ^(?:-C\\s+\\S+\\s+)?init\\b | c | リポジトリを作る
    > ^(?:-C\\s+\\S+\\s+)?restore\\b.*--staged | c | 次のコミットに含める変更から外す（ファイルはそのまま）
    > ^(?:-C\\s+\\S+\\s+)?restore\\b | c | コミットしていない変更を捨てて、前の状態に戻す
    > ^(?:-C\\s+\\S+\\s+)?reset\\b | c | 今のコミットか、コミットに含める変更を、前の状態に戻す
    > ^(?:-C\\s+\\S+\\s+)?clean\\b.*\\s-\\w*n | r | 消えるファイルの一覧を出すだけで、消さない
    > ^(?:-C\\s+\\S+\\s+)?clean\\b | c | Git で管理していないファイルを消す
    > ^(?:-C\\s+\\S+\\s+)?stash(?:\\s+(?:push|save)\\b.*)?$ | c | コミットしていない変更を、いったんしまう
    > ^(?:-C\\s+\\S+\\s+)?stash\\s+(?:pop|apply)\\b | c | しまっておいた変更を戻す
    > ^(?:-C\\s+\\S+\\s+)?stash\\s+(?:drop|clear)\\b | c | しまっておいた変更を消す
    > ^(?:-C\\s+\\S+\\s+)?merge\\b | c | ほかのブランチの変更を取り込む
    > ^(?:-C\\s+\\S+\\s+)?rebase\\b | c | 自分のコミットを、ほかのブランチの先に付け直す
    > ^(?:-C\\s+\\S+\\s+)?cherry-pick\\b | c | 選んだコミットの変更だけを取り込む
    > ^(?:-C\\s+\\S+\\s+)?revert\\b | c | 選んだコミットを打ち消すコミットを作る
    > ^(?:-C\\s+\\S+\\s+)?rm\\b | c | ファイルを消して、次のコミットに含める
    > ^(?:-C\\s+\\S+\\s+)?mv\\b | c | ファイルの名前や場所を変えて、次のコミットに含める
    > ^(?:-C\\s+\\S+\\s+)?branch\\s+.*-\\w*[dD]\\b | c | ブランチを消す
    > ^(?:-C\\s+\\S+\\s+)?branch\\b | c | ブランチを作るか、名前などを変える
    > ^(?:-C\\s+\\S+\\s+)?(?:tag|remote|submodule|worktree)\\b | c | タグやリモートなどの設定を変える
    gh | m | GitHub を操作する
    docker | m | コンテナを動かす、調べる、消すなどする
    > ^compose\\s+(?:\\S+\\s+)*?up\\b | c | compose.yaml に書いてあるコンテナを、まとめて動かす
    > ^compose\\s+(?:\\S+\\s+)*?down\\b | c | compose.yaml に書いてあるコンテナを、まとめて止めて消す
    > ^build\\b | c | Dockerfile から、イメージを作る
    > ^pull\\s+(\\S+)$ | c | イメージ {1} を取ってくる
    > ^push\\s+(\\S+)$ | c | イメージ {1} を送る
    > ^login\\b(?=.*--password-stdin).*\\s([^\\s-]\\S*)$ | c | 受け取ったパスワードで、イメージの置き場所 {1} にログインする
    > ^login\\b | c | イメージの置き場所にログインする
    > ^logout\\b | c | イメージの置き場所からログアウトする
    > ^run\\b | c | イメージから新しいコンテナを作って、動かす
    > ^exec\\b | m | 動いているコンテナの中で、コマンドを動かす
    > ^(?:container\\s+)?stop\\b | c | コンテナを止める
    > ^(?:container\\s+)?(?:start|restart)\\b | c | コンテナを動かす
    > ^(?:ps|images|logs|inspect|stats|top|version|info|port|history|search|container\\s+ls|image\\s+ls|volume\\s+ls|network\\s+ls|compose\\s+(?:ps|logs|config))\\b | r | コンテナやイメージの情報を出す
    > ^network\\s+rm\\s+(\\S+)$ | c | コンテナのネットワーク {1} を消す
    > ^network\\s+(?:rm|prune)\\b | c | コンテナのネットワークを消す
    > ^volume\\s+rm\\s+(\\S+)$ | c | コンテナのデータの置き場所（ボリューム）{1} を消す
    > ^(?:rm|rmi|system\\s+prune|volume\\s+rm|image\\s+prune|container\\s+prune|volume\\s+prune)\\b | c | コンテナやイメージなどを消す
    > ^(?:run|start|stop|restart|kill|pull|push|build|exec|compose|cp|tag|create|load|save)\\b | c | コンテナを動かすなどの操作をする
    kubectl | m | Kubernetes を操作する
    > ^(?:apply|create|replace|patch|edit|scale|set|label|annotate|rollout\\s+(?:restart|undo))\\b | c | Kubernetes の中身を変える
    > ^exec\\b | m | 動いているコンテナの中で、コマンドを動かす
    > ^port-forward\\b | m | このパソコンのポートを、Kubernetes の中につなぐ（Ctrl+C で止める）
    > ^rollout\\s+(?:status|history)\\b | r | 入れ替えの進み具合を出す
    > ^delete\\b | c | Kubernetes の中のものを消す
    > ^(?:get|describe|logs|top|version|explain|cluster-info|api-resources)\\b | r | Kubernetes の状態を出す
    terraform | m | サーバーなどの構成を、ファイルに書いたとおりにする
    > ^apply\\b | c | ファイルに書いたとおりに、サーバーなどを作るか変える
    > ^destroy\\b | c | ファイルに書いてあるサーバーなどを、すべて消す
    > ^init\\b | c | 使い始める準備をする（必要な部品を取ってくる）
    > ^plan\\b.*-out | c | 構成の変わる所を出して、ファイルに保存する
    > ^(?:plan|show|output|validate|version|providers)\\b | r | 構成の変わる所を出すなど、調べるだけのことをする
    az | m | Azure を操作する
    aws | m | AWS を操作する
    node | m | JavaScript を動かす（Node.js）
    > ^(?:-v|--version)$ | r | Node.js の版を出す
    > ^([^\\s-]\\S*) | m | JavaScript のファイル {1} を動かす（Node.js）
    npm | m | JavaScript のパッケージを管理する
    > ^(?:ls|list|view|info|outdated|audit$|search|why|explain|--version|-v)\\b | r | JavaScript のパッケージの情報を出す
    > ^(?:run|run-script)\\s+(\\S+) | m | package.json に書いてある手順 {1} を動かす
    > ^(test|start|stop)\\b | m | package.json に書いてある手順 {1} を動かす
    > ^init\\b | c | package.json を作る
    > ^(?:install|i|add)\\s+(?:-\\S+\\s+)*([^\\s-]\\S*)$ | c | JavaScript のパッケージ {1} を入れる
    > ^(?:uninstall|remove|rm)\\s+(?:-\\S+\\s+)*([^\\s-]\\S*)$ | c | JavaScript のパッケージ {1} を消す
    > ^(?:install|i|add|ci)\\b(?!.*\\s[^\\s-]) | c | package.json に書いてあるパッケージを、すべて入れる
    > ^(?:install|i|add|uninstall|remove|rm|ci|update|up|upgrade)\\b | c | JavaScript のパッケージを入れるか、新しくするか、消す
    > ^(?:audit\\s+fix)\\b | c | 問題の見つかった JavaScript のパッケージを、直した版に変える
    > ^publish\\b | c | 作ったパッケージを公開する
    > ^exec\\b | m | JavaScript のパッケージのコマンドを動かす
    npx | m | JavaScript のパッケージを、入れずに動かす
    > ^(?:-y\\s+|--yes\\s+)?([^\\s-]\\S*) | m | JavaScript のパッケージ {1} を、入れずに動かす
    yarn | m | JavaScript のパッケージを管理する
    > ^(?:ls|list|view|info|outdated|audit$|search|why|explain|--version|-v)\\b | r | JavaScript のパッケージの情報を出す
    > ^(?:run|run-script)\\s+(\\S+) | m | package.json に書いてある手順 {1} を動かす
    > ^(test|start|stop)\\b | m | package.json に書いてある手順 {1} を動かす
    > ^init\\b | c | package.json を作る
    > ^(?:add|install)\\s+(?:-\\S+\\s+)*([^\\s-]\\S*)$ | c | JavaScript のパッケージ {1} を入れる
    > ^(?:remove)\\s+(?:-\\S+\\s+)*([^\\s-]\\S*)$ | c | JavaScript のパッケージ {1} を消す
    > ^(?:add|install|ci)\\b(?!.*\\s[^\\s-]) | c | package.json に書いてあるパッケージを、すべて入れる
    > ^(?:add|install|remove|ci|update|up|upgrade)\\b | c | JavaScript のパッケージを入れるか、新しくするか、消す
    > ^$ | c | package.json に書いてあるパッケージを、すべて入れる
    pnpm | m | JavaScript のパッケージを管理する
    > ^(?:ls|list|view|info|outdated|audit$|search|why|explain|--version|-v)\\b | r | JavaScript のパッケージの情報を出す
    > ^(?:run|run-script)\\s+(\\S+) | m | package.json に書いてある手順 {1} を動かす
    > ^(test|start|stop)\\b | m | package.json に書いてある手順 {1} を動かす
    > ^init\\b | c | package.json を作る
    > ^(?:install|i|add)\\s+(?:-\\S+\\s+)*([^\\s-]\\S*)$ | c | JavaScript のパッケージ {1} を入れる
    > ^(?:remove|rm|uninstall)\\s+(?:-\\S+\\s+)*([^\\s-]\\S*)$ | c | JavaScript のパッケージ {1} を消す
    > ^(?:install|i|add|ci)\\b(?!.*\\s[^\\s-]) | c | package.json に書いてあるパッケージを、すべて入れる
    > ^(?:install|i|add|remove|rm|uninstall|ci|update|up|upgrade)\\b | c | JavaScript のパッケージを入れるか、新しくするか、消す
    python | m | Python を動かす
    > ^-m\\s+venv\\s+(\\S+)$ | c | Python の仮想環境（このフォルダー専用の環境）を {1} に作る
    > ^-m\\s+pip\\s+(?:list|show|freeze|check)\\b | r | Python のパッケージの情報を出す
    > ^-m\\s+pip\\s+(?:install|uninstall)\\b | c | Python のパッケージを入れるか、消す
    > ^-m\\s+http\\.server\\b | m | 今いるフォルダーの中を、ブラウザで見られるようにする（ほかのパソコンからも見えることがある）
    > ^-m\\s+(\\S+) | m | Python のモジュール {1} を動かす
    > ^-c\\b | m | 書いた Python のコードを動かす
    > ^([^\\s-]\\S*) | m | Python のスクリプト {1} を動かす
    > ^(?:--version|-V)$ | r | Python の版を出す
    perl | m | Perl を動かす
    > ^(?:-v|--version)$ | r | Perl の版を出す
    > (?:^|\\s)-[a-zA-Z]*[eE]\\s | m | 書いた Perl のコードを動かす
    > ^([^\\s-]\\S*) | m | Perl のスクリプト {1} を動かす
    ruby | m | Ruby を動かす
    > ^(?:-v|--version)$ | r | Ruby の版を出す
    > (?:^|\\s)-[a-zA-Z]*e\\s | m | 書いた Ruby のコードを動かす
    > ^([^\\s-]\\S*) | m | Ruby のスクリプト {1} を動かす
    php | m | PHP を動かす
    > ^(?:-v|--version)$ | r | PHP の版を出す
    > (?:^|\\s)-r\\s | m | 書いた PHP のコードを動かす
    > ^([^\\s-]\\S*) | m | PHP のスクリプト {1} を動かす
    ncat | m | ネットワークの相手と、文字やデータを直にやり取りする
    nc | m | ネットワークの相手と、文字やデータを直にやり取りする
    py | m | Python を動かす
    > ^(?:-0p?|--list(?:-paths)?)$ | r | 入っている Python の一覧を出す
    > ^(?:-[\\d.]+\\s+)?([^\\s-]\\S*) | m | Python のスクリプト {1} を動かす
    pip | m | Python のパッケージを管理する
    > ^install\\s+(?:.*\\s)?(?:-r|--requirement)\\s+(\\S+) | c | {1} に書いてある Python のパッケージを、すべて入れる
    > ^install\\s+(?:-U|--upgrade)\\s+(\\S+)$ | c | Python のパッケージ {1} を新しくする
    > ^install\\s+([^\\s-]\\S*)$ | c | Python のパッケージ {1} を入れる
    > ^uninstall\\s+(?:-y\\s+)?([^\\s-]\\S*)$ | c | Python のパッケージ {1} を消す
    > ^(?:list|show|freeze|check|--version)\\b | r | Python のパッケージの情報を出す
    > ^(?:install|uninstall)\\b | c | Python のパッケージを入れるか、消す
    dotnet | m | .NET のアプリを作る、動かすなどする
    > ^build\\b | c | .NET のプログラムをビルドする
    > ^run\\b | m | .NET のプログラムをビルドして、動かす
    > ^test\\b | m | .NET のプログラムのテストを動かす
    > ^publish\\b | c | .NET のプログラムを、配れる形にまとめる
    > ^new\\s+([^\\s-]\\S*) | c | .NET のプログラムのひな形 {1} を作る
    > ^restore\\b | c | 使っているパッケージを取ってくる
    > ^clean\\b | c | ビルドでできたファイルを消す
    > ^tool\\s+(?:install|update|uninstall)\\b | c | .NET の道具を入れるか、新しくするか、消す
    > ^add\\s+(?:\\S+\\s+)?package\\s+(\\S+) | c | 使うパッケージに {1} を足す
    > ^(?:--version|--info|--list-sdks|--list-runtimes)\\b | r | .NET の版を出す
    java | m | Java のプログラムを動かす
    > ^-?-version$ | r | Java の版を出す
    > ^(?:-\\S+\\s+)*-jar\\s+(\\S+) | m | Java のプログラム {1} を動かす
    mvn | m | Java のプログラムをビルドする（Maven）
    gradle | m | Java のプログラムをビルドする（Gradle）
    msbuild | m | Visual Studio のプロジェクトをビルドする
    nuget | m | .NET のパッケージを管理する
    sqlcmd | m | SQL Server に SQL を送る
    mysql | m | MySQL に SQL を送る
    psql | m | PostgreSQL に SQL を送る
    mariadb | m | MariaDB に SQL を送る
    sqlite3 | m | SQLite のデータベースのファイルに SQL を送る
    redis-cli | m | Redis に命令を送る
    valkey-cli | m | Valkey に命令を送る
    ffmpeg | c | 動画や音声を変換する
    > ^-(?:version|h|help|formats|codecs|encoders|decoders)\\b | r | ffmpeg の版や、使えるものの一覧を出す
    > ^-i\\s+(?:"[^"]*"|\\S+)$ | r | 動画や音声の情報を出す
    7z | m | ファイルを圧縮するか、展開する
    > ^[lt]\\b | r | 圧縮したファイルの中身の一覧を出すか、壊れていないかを調べる
    > ^[axeud]\\b | c | ファイルを圧縮するか、展開する
    openssl | m | 証明書や鍵を作るか、調べる
    > ^version\\b | r | openssl の版を出す
    make | m | 決めた手順でビルドする
    calc | r | 電卓を開く
    control | r | コントロールパネルを開く
    taskmgr | r | タスクマネージャーを開く
    services.msc | r | サービスの画面を開く
    devmgmt.msc | r | デバイスマネージャーを開く
    eventvwr | r | イベントビューアーを開く
    winver | r | Windows の版を出す
    mspaint | r | ペイントを開く
    start.exe | m | アプリを開く
    subst | m | フォルダーに、ドライブの文字を付ける
    > ^$ | r | 文字を付けたフォルダーの一覧を出す
    > [/-]d\\b | c | 付けたドライブの文字を外す
    > ^\\S+\\s+\\S | c | フォルダーに、ドライブの文字を付ける
    net1 | m | ユーザー、共有フォルダー、サービスなどを調べるか、変える
    nltest | m | ドメインとのつながりを調べる
    dsregcmd | m | 会社のアカウントとのつながりを調べるか、変える
    > [/-]status | r | 会社のアカウントとのつながりを出す
    iisreset | c | Web サーバー（IIS）を再起動する
    rundll32 | m | DLL の中の機能を動かす
    wmic | m | Windows の管理情報を調べるか、変える（非推奨の古いツール）
    Describe | r | テストのまとまりを書く（Pester）
    > ^(?:-Name\\s+)?("[^"]*"|'[^']*') | r | テストのまとまり {1} を書く（Pester）
    Context | r | テストの中の、条件ごとのまとまりを書く（Pester）
    > ^(?:-Name\\s+)?("[^"]*"|'[^']*') | r | 条件ごとのまとまり {1} を書く（Pester）
    It | m | テストを 1 つ書く（Pester）
    > ^(?:-Name\\s+)?("[^"]*"|'[^']*') | m | テスト {1} を書く（Pester）
    Should | r | 受け取った値が、書いた条件に合うかを確かめる（Pester）
    > ^-Not\\s+-(?:Be|BeExactly)\\s+(.+)$ | r | 受け取った値が {1} と違うかを確かめる（Pester）
    > ^-(?:Be|BeExactly)\\s+(.+)$ | r | 受け取った値が {1} と同じかを確かめる（Pester）
    > ^-BeTrue$ | r | 受け取った値が True かを確かめる（Pester）
    > ^-BeFalse$ | r | 受け取った値が False かを確かめる（Pester）
    > ^-Not\\s+-BeNullOrEmpty$ | r | 受け取った値が空ではないかを確かめる（Pester）
    > ^-BeNullOrEmpty$ | r | 受け取った値が空かを確かめる（Pester）
    > ^-(?:Match|MatchExactly)\\s+(.+)$ | r | 受け取った値が正規表現 {1} に合うかを確かめる（Pester）
    > ^-Not\\s+-Throw | r | 渡した { } を動かして、エラーが起きないかを確かめる（Pester）
    > ^-Throw | r | 渡した { } を動かして、エラーが起きるかを確かめる（Pester）
    > ^-Exist$ | r | 受け取った場所にファイルなどがあるかを確かめる（Pester）
    BeforeAll | r | テストのまとまりのはじめに、1 度だけすることを書く（Pester）
    AfterAll | r | テストのまとまりの終わりに、1 度だけすることを書く（Pester）
    BeforeEach | r | テスト 1 つごとに、はじめにすることを書く（Pester）
    AfterEach | r | テスト 1 つごとに、終わりにすることを書く（Pester）
    Mock | r | テストのあいだだけ、コマンドの代わりに { } の中を動かす（Pester）
    > ^(?:-CommandName\\s+)?([\\w-]+) | r | テストのあいだだけ、コマンド {1} の代わりに { } の中を動かす（Pester）
    vim | m | vim で開いて書き換える
    nvim | m | Neovim で開いて書き換える
    msg | c | 使っている人の画面にメッセージを出す
    change | m | リモートデスクトップの設定を調べるか、変える
    label | c | ドライブの名前を変える
    defrag | m | ドライブを調べるか、最適化する
    expand | c | .cab ファイルを展開する
    waitfor | r | ほかのパソコンからの信号を待つ
    ftp | m | 別のパソコンとのあいだで、ファイルをやり取りする
    telnet | r | 相手のポートにつないで、文字をやり取りする
    getmac | r | MAC アドレスを出す
    oh-my-posh | m | 入力の行の見た目を変える
  `;

  const { NATIVE } = root.CmdletDict;
  let last = null;
  for (const l of TEXT.split('\n').map((x) => x.trim()).filter(Boolean)) {
    if (l.startsWith('> ')) {
      const m = /^> (.+) \| ([rcms]) \| (.+)$/.exec(l);
      if (!m) throw new Error(`書き方が違います: ${l}`);
      // checkout.hidden や checkout-index は、checkout ではない
      last.forms.push({ re: new RegExp(m[1].startsWith('^') ? m[1].replace(/(?<=[a-z)])\\b/g, '(?![\\w.-])') : m[1], 'i'), effect: m[2], text: m[3] });
      continue;
    }
    const [name, effect, sum] = l.split(' | ');
    last = { name, effect, sum, forms: [] };
    NATIVE.set(name.toLowerCase(), last);
  }

  NATIVE.set('python3', { ...NATIVE.get('python'), name: 'python3' });

  // 名前（.exe などの拡張子はあってもなくてもよい）から探す。PowerShell の別名と同じ名前は、.exe まで書いたときだけ
  function nativeOf(name) {
    const low = name.toLowerCase().replace(/^.*[\\/]/, '');
    return NATIVE.get(low) || NATIVE.get(low.replace(/\.(?:exe|com|cmd|bat)$/, '')) || NATIVE.get(`${low}.exe`) || NATIVE.get(`${low}.com`) || null;
  }
  const spot = (t) => (t === '.' ? '今いるフォルダー' : `\u0001${t.replace(/^(['"])(.*)\1$/, '$2')}\u0002`);
  // args は、引数を書いたままつないだもの
  function nativeForm(info, args) {
    for (const f of info.forms) {
      const m = f.re.exec(args);
      if (m) return { effect: f.effect, text: f.text.replace(/\{(\d)(?:\|(\d))?\}/g, (_, k, l) => spot(m[Number(k)] || m[Number(l)] || '')) };
    }
    return { effect: info.effect, text: info.sum };
  }
  Object.assign(root.CmdletDict, { nativeOf, nativeForm });
}(typeof window === 'undefined' ? globalThis : window));
