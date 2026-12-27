/* 「やりたいことから例を選ぶ」の一覧。1 行の形式は「したいこと | コマンド」 */
(function (root) {
  'use strict';
  const TEXT = {
    file: String.raw`
      ファイルとフォルダーの一覧を出す | Get-ChildItem
      隠しファイルも含めて一覧を出す | Get-ChildItem -Force
      中のフォルダーまでたどって、ログファイルを探す | Get-ChildItem -Path C:\Logs -Filter *.log -Recurse
      100MB より大きいファイルを、大きい順に 10 個出す | Get-ChildItem -Recurse -File | Where-Object { $_.Length -gt 100MB } | Sort-Object Length -Descending | Select-Object -First 10 FullName, Length
      この 1 日で変わったファイルを探す | Get-ChildItem -Recurse -File | Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-1) }
      30 日より前のログを消す前に、消えるものを確かめる | Get-ChildItem C:\Logs -Filter *.log | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } | Remove-Item -WhatIf
      フォルダーを作る | New-Item -Path C:\work\data -ItemType Directory
      空のファイルを作る（もうあればエラーになる） | New-Item -Path .\memo.txt -ItemType File
      ファイルをコピーする | Copy-Item -Path .\config.json -Destination .\config.bak.json
      フォルダーを中身ごとコピーする | Copy-Item -Path C:\work -Destination D:\backup -Recurse
      ファイルを別のフォルダーに移す | Move-Item -Path .\report.xlsx -Destination D:\archive
      ファイルの名前を変える | Rename-Item -Path .\old.txt -NewName new.txt
      今のフォルダーの .txt を、まとめて .md に変える | Get-ChildItem *.txt | Rename-Item -NewName { $_.Name -replace '\.txt$', '.md' }
      フォルダーを中身ごと消す | Remove-Item -Path C:\work\old -Recurse
      フォルダーの大きさの合計を調べる | Get-ChildItem C:\work -Recurse -File | Measure-Object -Property Length -Sum
      拡張子ごとの個数を数える | Get-ChildItem -Recurse -File | Group-Object Extension | Sort-Object Count -Descending
      ファイルがあるかを調べる | Test-Path -Path .\config.json
      ファイルのハッシュ値を計算する | Get-FileHash .\setup.exe
      フォルダーの中身を zip に圧縮する | Compress-Archive -Path C:\work\* -DestinationPath D:\work.zip
      zip を展開する | Expand-Archive -Path .\data.zip -DestinationPath .\data
      ダウンロードしたファイルのブロックを外す | Unblock-File -Path .\tool.ps1`,
    content: String.raw`
      UTF-8 のファイルの中身を読む | Get-Content .\app.log -Encoding UTF8
      ログの終わりの 20 行を出して、書き足される分も見続ける | Get-Content .\app.log -Tail 20 -Wait
      ファイルから、文字を含む行を探す | Select-String -Path .\app.log -Pattern 'ERROR'
      フォルダーの中のすべてのファイルから、文字を探す | Get-ChildItem -Recurse -Filter *.java | Select-String -Pattern 'TODO'
      ファイルの中の文字を置き換えて、別のファイルに書く | (Get-Content .\config.txt) -replace 'localhost', 'db01' | Set-Content .\config.new.txt -Encoding UTF8
      UTF-8 のファイルの終わりに 1 行書き足す | Add-Content -Path .\memo.txt -Value '終わりました' -Encoding UTF8
      CSV を読んで、条件に合う行だけを出す | Import-Csv .\users.csv | Where-Object { $_.Department -eq '営業' }
      一覧を CSV に書き出す | Get-Service | Select-Object Name, Status, StartType | Export-Csv .\services.csv -NoTypeInformation -Encoding UTF8
      JSON のファイルを読んで、項目を取り出す | (Get-Content .\package.json -Raw | ConvertFrom-Json).version
      ファイルの行数を数える | Get-Content .\app.log | Measure-Object -Line
      2 つのファイルの違いを出す | Compare-Object (Get-Content .\a.txt) (Get-Content .\b.txt)
      クリップボードに入れる | Get-Content .\memo.txt | Set-Clipboard`,
    object: String.raw`
      同じものを 1 つにまとめて並べる | Get-Content .\names.txt | Sort-Object -Unique
      1 つずつ処理する | 1..5 | ForEach-Object { $_ * 2 }
      項目を計算して作る | Get-ChildItem -File | Select-Object Name, @{ Name = 'KB'; Expression = { [math]::Round($_.Length / 1KB, 1) } }
      どんな項目があるかを調べる | Get-Process | Get-Member`,
    data: String.raw`
      今日の日付を 20260131 の形で出す | Get-Date -Format yyyyMMdd
      日付の入ったファイル名を作る | "backup_$(Get-Date -Format yyyyMMdd_HHmmss).zip"
      2 つの日付の間の日数を調べる | (New-TimeSpan -Start 2026-01-01 -End 2026-12-31).Days
      ランダムなパスワードを作る（PowerShell 7.4 から） | -join (1..16 | ForEach-Object { [char](Get-SecureRandom -Minimum 33 -Maximum 127) })
      コマンドにかかる時間を計る | Measure-Command { Get-ChildItem C:\work -Recurse }`,
    process: String.raw`
      起動してから CPU を多く使ったプロセスを 10 個出す | Get-Process | Sort-Object CPU -Descending | Select-Object -First 10
      メモリを多く使っているプロセスを出す | Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Name, Id, WorkingSet64
      同じ名前のプロセスを、すべて止める | Stop-Process -Name notepad
      ポート 8080 を使っているプロセスを調べる | Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Get-Process -Id $_ }
      動いているサービスだけを出す | Get-Service | Where-Object Status -eq Running
      サービスを再起動する | Restart-Service -Name Spooler
      サービスを、パソコンの起動だけでは始まらないようにする | Set-Service -Name Spooler -StartupType Manual
      管理者として Windows PowerShell を開く | Start-Process powershell -Verb RunAs`,
    system: String.raw`
      Windows の版を調べる | Get-ComputerInfo -Property WindowsProductName, OsVersion
      PowerShell の版を調べる | $PSVersionTable.PSVersion
      最後に起動した日時を調べる | (Get-CimInstance Win32_OperatingSystem).LastBootUpTime
      環境変数の一覧を出す | Get-ChildItem Env:
      PATH を 1 行ずつ出す | $env:Path -split ';'
      自分の環境変数を設定して、残す（次に開いた画面から使える） | [Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\java\jdk-21', 'User')
      システムのログから、エラーだけを 20 件出す | Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 2 } -MaxEvents 20
      入っている更新プログラムを、新しい順に出す | Get-HotFix | Sort-Object InstalledOn -Descending
      レジストリの値を読む | Get-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' -Name ProductName
      パソコンを再起動する | Restart-Computer`,
    net: String.raw`
      相手につながるかを調べる | Test-Connection -ComputerName server01 -Count 4
      相手のポートにつながるかを調べる | Test-NetConnection -ComputerName server01 -Port 443
      待ち受けているポートの一覧を出す | Get-NetTCPConnection -State Listen | Sort-Object LocalPort
      IP アドレスを調べる | Get-NetIPAddress -AddressFamily IPv4
      名前から IP アドレスを調べる | Resolve-DnsName example.com
      ファイルをダウンロードする | Invoke-WebRequest -Uri https://example.com/data.zip -OutFile .\data.zip -UseBasicParsing
      Web API を呼んで、結果をデータにする | Invoke-RestMethod -Uri https://api.example.com/users
      JSON を送って Web API を呼ぶ | Invoke-RestMethod -Uri https://api.example.com/users -Method Post -Body (@{ name = 'taro' } | ConvertTo-Json) -ContentType 'application/json'
      ファイアウォールでポートを開ける | New-NetFirewallRule -DisplayName 'Web 8080' -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
      DNS キャッシュを消す | Clear-DnsClientCache`,
    user: String.raw`
      このパソコンのユーザーの一覧を出す | Get-LocalUser
      管理者のグループに入っている人を調べる | Get-LocalGroupMember -Group Administrators
      自分だけ、自分で作ったスクリプトを動かせるようにする | Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
      フォルダーのアクセス権を調べる | (Get-Acl C:\work).Access`,
    disk: String.raw`
      ドライブの空きを調べる | Get-Volume
      C ドライブの空きを GB で出す | [math]::Round((Get-PSDrive C).Free / 1GB, 1)
      すべてのドライブのごみ箱を空にする | Clear-RecycleBin`,
    task: String.raw`
      毎日 3 時にスクリプトを動かす | Register-ScheduledTask -TaskName Backup -Trigger (New-ScheduledTaskTrigger -Daily -At 3am) -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-File C:\work\backup.ps1')
      実行中のタスクを調べる | Get-ScheduledTask | Where-Object State -eq Running
      時間のかかることをバックグラウンドで動かす | Start-Job -ScriptBlock { Get-ChildItem C:\ -Recurse } -Name scan`,
    remote: String.raw`
      別のパソコンでコマンドを動かす | Invoke-Command -ComputerName server01 -ScriptBlock { Get-Service Spooler }
      別のパソコンに入って操作する | Enter-PSSession -ComputerName server01`,
    package: String.raw`
      アプリを探す | winget search git
      アプリを入れる | winget install Git.Git
      モジュールを自分用に入れる | Install-Module -Name Pester -Scope CurrentUser
      入っているモジュールを調べる | Get-Module -ListAvailable`,
    shell: String.raw`
      コマンドの使い方の例を見る | Get-Help Get-ChildItem -Examples
      名前からコマンドを探す | Get-Command *service*
      別名のもとのコマンドを調べる | Get-Alias ls
      画面に出たものを記録する | Start-Transcript -Path .\log.txt`,
  };
  root.CommandExamples = Object.entries(TEXT).flatMap(([cat, text]) => text.trim().split('\n').map((l) => { const k = l.indexOf(' | '); return { cat, name: l.slice(0, k).trim(), cmd: l.slice(k + 3).trim() }; }));
}(typeof window === 'undefined' ? globalThis : window));
