/*
 * コマンドと引数の使用例。マウスを乗せたときの説明、「組み立てる」の欄、Tab キーの候補で使う。Linux 版にも、同じ名前で別の中身のファイルがある。
 * LIST には、実行できる形のコマンドだけを 1 行に 1 つ書く。どの引数の例かは、bind.js で読んで決める。
 *   - 先に書いたものから使う。引数の例には、ほかの引数がいちばん少ないものを選ぶ
 *   - 行の頭にないコマンドの例にするときは、頭に @名前 を付ける（@Sort-Object Get-Process | Sort-Object CPU）
 *   - # で始まる行は見出し
 *   - \ は \\ と書く
 * 説明は書かない。explain.js が作る要約を使う。足したら node tools/test/usages.js で、正しく読めるかを確かめる
 */
(function (root) {
  'use strict';

  const LIST = `
# ファイルとフォルダー
Get-ChildItem -Path C:\\Logs
Get-ChildItem -Path C:\\Logs -Filter *.log
Get-ChildItem -Recurse
Get-ChildItem -Force
Get-ChildItem -File
Get-ChildItem -Directory
Get-ChildItem -Recurse -Depth 2
Get-ChildItem -Path C:\\work -Recurse -Include *.txt, *.md
Get-ChildItem -Path C:\\work\\* -Include *.txt
Get-ChildItem -Exclude *.tmp
Get-ChildItem -Name
Get-ChildItem -Hidden
Get-ChildItem -ReadOnly
Get-ChildItem -System
Get-ChildItem -LiteralPath 'C:\\work\\[old]'
Get-ChildItem -Attributes Hidden
Get-ChildItem -Attributes Directory+Hidden
Get-ChildItem -Recurse -FollowSymlink
Get-ChildItem -Path Cert:\\CurrentUser\\My
Get-ChildItem -Path Cert:\\CurrentUser\\My -CodeSigningCert
Get-ChildItem -Path Cert:\\LocalMachine\\My -SSLServerAuthentication
Get-ChildItem -Path Cert:\\LocalMachine\\My -ExpiringInDays 30
Get-ChildItem -Path Cert:\\LocalMachine\\My -DnsName example.com
Get-ChildItem -Path Cert:\\CurrentUser\\My -DocumentEncryptionCert
Get-Item -Path .\\config.json
Get-Item -Path C:\\work\\*
Get-Item -LiteralPath 'C:\\work\\[old].txt'
Get-Item -Path .\\setup.exe -Stream *
Get-Item -Path .\\.git -Force
Get-Item -Path C:\\work\\* -Filter *.log
Get-Item -Path C:\\work\\* -Include *.log
Get-Item -Path C:\\work\\* -Exclude *.tmp
Get-Item -Path Cert:\\CurrentUser\\My\\* -CodeSigningCert
New-Item -Path C:\\work\\data -ItemType Directory
New-Item -Path .\\memo.txt -ItemType File
New-Item -Path .\\memo.txt -ItemType File -Value 'はじめの行'
New-Item -Path C:\\work -Name memo.txt -ItemType File
New-Item -Path C:\\work\\data -ItemType Directory -Force
New-Item -Path C:\\current -ItemType SymbolicLink -Value C:\\app\\v2
New-Item -Path C:\\current -ItemType Junction -Value C:\\app\\v2
Copy-Item -Path .\\config.json -Destination .\\config.bak.json
Copy-Item -Path C:\\work -Destination D:\\backup -Recurse
Copy-Item -Path .\\config.json -Destination D:\\backup -Force
Copy-Item -Path C:\\work\\* -Destination D:\\backup -Filter *.txt
Copy-Item -Path C:\\work\\* -Destination D:\\backup -Include *.txt, *.md
Copy-Item -Path C:\\work\\* -Destination D:\\backup -Exclude *.tmp
Copy-Item -LiteralPath 'C:\\work\\[old].txt' -Destination D:\\backup
Copy-Item -Path .\\config.json -Destination D:\\backup -PassThru
Copy-Item -Path C:\\work -Destination D:\\backup -Recurse -Container:$false
Copy-Item -Path .\\app.zip -Destination C:\\temp -ToSession $session
Copy-Item -Path C:\\Logs\\app.log -Destination .\\ -FromSession $session
Move-Item -Path .\\report.xlsx -Destination D:\\archive
Move-Item -Path C:\\Logs\\*.log -Destination D:\\archive
Move-Item -Path .\\report.xlsx -Destination D:\\archive -Force
Move-Item -LiteralPath 'C:\\work\\[old].txt' -Destination D:\\archive
Move-Item -Path C:\\work\\* -Destination D:\\archive -Filter *.log
Move-Item -Path C:\\work\\* -Destination D:\\archive -Include *.log, *.txt
Move-Item -Path C:\\work\\* -Destination D:\\archive -Exclude *.tmp
Move-Item -Path .\\report.xlsx -Destination D:\\archive -PassThru
Remove-Item -Path .\\old.txt
Remove-Item -Path .\\*.tmp -WhatIf
Remove-Item -Path C:\\work\\old -Recurse
Remove-Item -Path .\\old.txt -Force
Remove-Item -Path .\\old.txt -Confirm
Remove-Item -Path C:\\work\\* -Include *.tmp, *.bak
Remove-Item -Path C:\\work\\* -Exclude *.txt
Remove-Item -Path C:\\work\\* -Filter *.tmp
Remove-Item -LiteralPath 'C:\\work\\[old].txt'
Remove-Item -Path .\\setup.exe -Stream Zone.Identifier
Rename-Item -Path .\\old.txt -NewName new.txt
Rename-Item -LiteralPath '.\\[old].txt' -NewName old.txt
Rename-Item -Path .\\old.txt -NewName new.txt -Force
Rename-Item -Path .\\old.txt -NewName new.txt -PassThru
@Rename-Item Get-ChildItem *.txt | Rename-Item -NewName { $_.Name -replace '\\.txt$', '.md' }
Set-Item -Path Env:APP_MODE -Value test
Set-Item -Path Env:APP_MODE -Value test -PassThru
Set-Item -LiteralPath Env:APP_MODE -Value test
Set-Item -Path HKCU:\\Software\\MyApp -Value 'はじめの値'
Clear-Item -Path Env:APP_MODE
Clear-Item -LiteralPath Env:APP_MODE
Invoke-Item -Path .\\report.xlsx
Invoke-Item -Path .
Invoke-Item -LiteralPath '.\\[old].txt'
Test-Path -Path .\\config.json
Test-Path -Path C:\\work -PathType Container
Test-Path -Path .\\config.json -PathType Leaf
Test-Path -Path C:\\work\\* -Include *.log
Test-Path -Path C:\\work\\* -Exclude *.tmp
Test-Path -Path C:\\work\\* -Filter *.log
Test-Path -LiteralPath 'C:\\work\\[old].txt'
Test-Path -Path 'C:\\work\\a.txt' -IsValid
Test-Path -Path .\\app.log -NewerThan 2026-01-01
Test-Path -Path .\\app.log -OlderThan 2026-01-01
Resolve-Path -Path .\\src
Resolve-Path -Path C:\\work\\src -Relative
Resolve-Path -LiteralPath '.\\[old]'
Resolve-Path -Path C:\\work\\src -Relative -RelativeBasePath C:\\work
Convert-Path -Path .\\src
Convert-Path -LiteralPath '.\\[old]'
Join-Path -Path C:\\work -ChildPath data
Join-Path -Path C:\\work -ChildPath data -AdditionalChildPath logs, app.log
Join-Path -Path C:\\work -ChildPath *.txt -Resolve
Split-Path -Path C:\\work\\a.txt
Split-Path -Path C:\\work\\a.txt -Parent
Split-Path -Path C:\\work\\a.txt -Leaf
Split-Path -Path C:\\work\\a.txt -LeafBase
Split-Path -Path C:\\work\\a.txt -Extension
Split-Path -Path C:\\work\\a.txt -Qualifier
Split-Path -Path C:\\work\\a.txt -NoQualifier
Split-Path -Path .\\a.txt -IsAbsolute
Split-Path -Path C:\\work\\*.txt -Leaf -Resolve
Split-Path -LiteralPath 'C:\\work\\[old].txt'
Get-ItemProperty -Path .\\app.log
Get-ItemProperty -Path HKCU:\\Environment
Get-ItemProperty -Path HKCU:\\Environment -Name Path
Get-ItemProperty -LiteralPath HKCU:\\Environment
Get-ItemPropertyValue -Path HKCU:\\Environment -Name Path
Get-ItemPropertyValue -LiteralPath HKCU:\\Environment -Name Path
Set-ItemProperty -Path .\\memo.txt -Name IsReadOnly -Value $true
Set-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -Value 1
Set-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -Value 1 -Type DWord
Set-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -Value 1 -PassThru
Set-ItemProperty -LiteralPath '.\\[old].txt' -Name IsReadOnly -Value $true
New-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -Value 1
New-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -Value 1 -PropertyType DWord
New-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -Value 1 -Force
New-ItemProperty -LiteralPath HKCU:\\Software\\MyApp -Name Mode -Value 1
Remove-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode
Remove-ItemProperty -LiteralPath HKCU:\\Software\\MyApp -Name Mode
Clear-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode
Clear-ItemProperty -LiteralPath HKCU:\\Software\\MyApp -Name Mode
Rename-ItemProperty -Path HKCU:\\Software\\MyApp -Name Mode -NewName RunMode
Rename-ItemProperty -LiteralPath HKCU:\\Software\\MyApp -Name Mode -NewName RunMode
Copy-ItemProperty -Path HKCU:\\Software\\MyApp -Destination HKCU:\\Software\\MyApp2 -Name Mode
Copy-ItemProperty -LiteralPath HKCU:\\Software\\MyApp -Destination HKCU:\\Software\\MyApp2 -Name Mode
Move-ItemProperty -Path HKCU:\\Software\\MyApp -Destination HKCU:\\Software\\MyApp2 -Name Mode
Move-ItemProperty -LiteralPath HKCU:\\Software\\MyApp -Destination HKCU:\\Software\\MyApp2 -Name Mode
Get-Location
Get-Location -PSDrive C
Get-Location -PSProvider FileSystem
Get-Location -Stack
Get-Location -StackName work
Set-Location -Path C:\\work
Set-Location -Path ..
Set-Location -LiteralPath 'C:\\work\\[old]'
Set-Location -Path C:\\work -PassThru
Push-Location -Path C:\\work
Push-Location -LiteralPath 'C:\\work\\[old]'
Push-Location -Path C:\\work -StackName work
Push-Location -Path C:\\work -PassThru
Pop-Location
Pop-Location -StackName work
Pop-Location -PassThru
Compress-Archive -Path C:\\work\\* -DestinationPath D:\\work.zip
Compress-Archive -Path C:\\work\\* -DestinationPath D:\\work.zip -Force
Compress-Archive -Path .\\new.txt -DestinationPath D:\\work.zip -Update
Compress-Archive -Path C:\\work\\* -DestinationPath D:\\work.zip -CompressionLevel Fastest
Compress-Archive -LiteralPath 'C:\\work\\[old]' -DestinationPath D:\\old.zip
Expand-Archive -Path .\\data.zip
Expand-Archive -Path .\\data.zip -DestinationPath .\\data
Expand-Archive -Path .\\data.zip -DestinationPath .\\data -Force
Expand-Archive -LiteralPath '.\\[old].zip' -DestinationPath .\\old
Get-FileHash -Path .\\setup.exe
Get-FileHash -Path .\\setup.exe -Algorithm SHA512
Get-FileHash -LiteralPath '.\\[old].zip'
Unblock-File -Path .\\tool.ps1
Unblock-File -LiteralPath '.\\[old].ps1'
Get-PSDrive
Get-PSDrive -Name C
Get-PSDrive -PSProvider FileSystem
New-PSDrive -Name Z -PSProvider FileSystem -Root \\\\server01\\share
New-PSDrive -Name Z -PSProvider FileSystem -Root \\\\server01\\share -Persist
New-PSDrive -Name Z -PSProvider FileSystem -Root \\\\server01\\share -Credential $cred
New-PSDrive -Name HKU -PSProvider Registry -Root HKEY_USERS
New-PSDrive -Name Z -PSProvider FileSystem -Root \\\\server01\\share -Description '共有'
Remove-PSDrive -Name Z
Remove-PSDrive -Name Z -Force
Remove-PSDrive -Name Z -PSProvider FileSystem
Remove-PSDrive -LiteralName Z
New-TemporaryFile
# 中身の読み書き
Get-Content -Path .\\app.log
Get-Content -Path .\\app.log -Encoding UTF8
Get-Content -Path .\\app.log -Tail 20
Get-Content -Path .\\app.log -Tail 20 -Wait
Get-Content -Path .\\app.log -TotalCount 10
Get-Content -Path .\\package.json -Raw
Get-Content -LiteralPath '.\\[old].txt'
Get-Content -Path C:\\Logs\\* -Include *.log
Get-Content -Path C:\\Logs\\* -Exclude *.tmp
Get-Content -Path C:\\Logs\\* -Filter *.log
Get-Content -Path .\\data.txt -Delimiter ';'
Get-Content -Path .\\app.log -ReadCount 100
Get-Content -Path .\\logo.png -AsByteStream -TotalCount 8
Get-Content -Path .\\setup.exe -Stream Zone.Identifier
Set-Content -Path .\\memo.txt -Value 'こんにちは'
Set-Content -Path .\\memo.txt -Value 'こんにちは' -Encoding UTF8
Set-Content -Path .\\version.txt -Value '1.0.0' -NoNewline
Set-Content -Path .\\memo.txt -Value 'こんにちは' -Force
Set-Content -Path .\\memo.txt -Value 'こんにちは' -PassThru
Set-Content -LiteralPath '.\\[old].txt' -Value 'こんにちは'
Set-Content -Path .\\data.bin -Value 1, 2, 3 -AsByteStream
@Set-Content Get-Process | Out-String | Set-Content -Path .\\process.txt
Add-Content -Path .\\memo.txt -Value '終わりました'
Add-Content -Path .\\memo.txt -Value '終わりました' -Encoding UTF8
Add-Content -Path .\\memo.txt -Value '続き' -NoNewline
Add-Content -Path .\\memo.txt -Value '終わりました' -Force
Add-Content -Path .\\memo.txt -Value '終わりました' -PassThru
Add-Content -LiteralPath '.\\[old].txt' -Value '終わりました'
Clear-Content -Path .\\app.log
Clear-Content -LiteralPath '.\\[old].log'
Clear-Content -Path C:\\Logs\\* -Include *.log
Clear-Content -Path C:\\Logs\\* -Exclude *.txt
Clear-Content -Path C:\\Logs\\* -Filter *.log
Clear-Content -Path .\\app.log -Force
@Out-File Get-Process | Out-File -FilePath .\\process.txt
@Out-File Get-Process | Out-File -FilePath .\\process.txt -Append
@Out-File Get-Process | Out-File -FilePath .\\process.txt -Encoding utf8
@Out-File Get-Process | Out-File -FilePath .\\process.txt -NoClobber
@Out-File Get-Process | Out-File -FilePath .\\process.txt -Width 200
@Out-File Get-Process | Out-File -FilePath .\\process.txt -Force
@Out-File 'abc' | Out-File -FilePath .\\memo.txt -NoNewline
@Out-File Get-Process | Out-File -LiteralPath '.\\[old].txt'
Out-File -FilePath .\\memo.txt -InputObject 'こんにちは'
Select-String -Path .\\app.log -Pattern 'ERROR'
Select-String -Path .\\app.log -Pattern 'ERROR' -Context 2, 3
Select-String -Path .\\app.log -Pattern 'a.b' -SimpleMatch
Select-String -Path .\\app.log -Pattern 'Error' -CaseSensitive
Select-String -Path .\\app.log -Pattern 'DEBUG' -NotMatch
Select-String -Path .\\*.log -Pattern 'ERROR' -List
Select-String -Path .\\app.log -Pattern 'ERROR' -Quiet
Select-String -Path .\\app.log -Pattern '\\d+' -AllMatches
Select-String -Path .\\app.log -Pattern 'ERROR' -Raw
Select-String -Path .\\app.log -Pattern '失敗' -Encoding UTF8
Select-String -Path .\\app.log -Pattern 'ERROR' -NoEmphasis
Select-String -Path C:\\Logs\\* -Pattern 'ERROR' -Include *.log
Select-String -Path C:\\Logs\\* -Pattern 'ERROR' -Exclude *.tmp
Select-String -LiteralPath '.\\[old].log' -Pattern 'ERROR'
Select-String -InputObject 'a=1' -Pattern 'a'
@Select-String Get-ChildItem -Recurse -Filter *.java | Select-String -Pattern 'TODO'
Import-Csv -Path .\\users.csv
Import-Csv -Path .\\users.csv -Encoding UTF8
Import-Csv -Path .\\users.tsv -Delimiter ';'
Import-Csv -Path .\\users.csv -Header Name, Age
Import-Csv -Path .\\users.csv -UseCulture
Import-Csv -LiteralPath '.\\[old].csv'
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -NoTypeInformation
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -Encoding UTF8
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -Append
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -Delimiter ';'
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -Force
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -NoClobber
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -UseCulture
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -UseQuotes AsNeeded
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -QuoteFields Name
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -NoHeader
@Export-Csv Get-Service | Export-Csv -Path .\\services.csv -IncludeTypeInformation
@Export-Csv Get-Service | Export-Csv -LiteralPath '.\\[old].csv' -NoTypeInformation
@ConvertFrom-Csv Get-Content .\\users.csv | ConvertFrom-Csv
@ConvertFrom-Csv Get-Content .\\users.csv | ConvertFrom-Csv -Delimiter ';'
@ConvertFrom-Csv Get-Content .\\users.csv | ConvertFrom-Csv -Header Name, Age
@ConvertFrom-Csv Get-Content .\\users.csv | ConvertFrom-Csv -UseCulture
@ConvertTo-Csv Get-Service | ConvertTo-Csv -NoTypeInformation
@ConvertTo-Csv Get-Service | ConvertTo-Csv -Delimiter ';'
@ConvertTo-Csv Get-Service | ConvertTo-Csv -UseCulture
@ConvertTo-Csv Get-Service | ConvertTo-Csv -UseQuotes AsNeeded
@ConvertTo-Csv Get-Service | ConvertTo-Csv -QuoteFields Name
@ConvertTo-Csv Get-Service | ConvertTo-Csv -NoHeader
@ConvertFrom-Json Get-Content .\\package.json -Raw | ConvertFrom-Json
@ConvertFrom-Json Get-Content .\\package.json -Raw | ConvertFrom-Json -AsHashtable
@ConvertFrom-Json Get-Content .\\package.json -Raw | ConvertFrom-Json -Depth 50
@ConvertFrom-Json '[1, 2]' | ConvertFrom-Json -NoEnumerate
@ConvertFrom-Json Get-Content .\\log.json -Raw | ConvertFrom-Json -DateKind Utc
ConvertFrom-Json -InputObject '{ "a": 1 }'
@ConvertTo-Json @{ name = 'app'; port = 8080 } | ConvertTo-Json
@ConvertTo-Json $data | ConvertTo-Json -Depth 5
@ConvertTo-Json $data | ConvertTo-Json -Compress
@ConvertTo-Json Get-Service | ConvertTo-Json -EnumsAsStrings
@ConvertTo-Json Get-Date | ConvertTo-Json -AsArray
@ConvertTo-Json $data | ConvertTo-Json -EscapeHandling EscapeNonAscii
ConvertTo-Json -InputObject @(1, 2)
Test-Json -Json '{ "a": 1 }'
Test-Json -Path .\\package.json
Test-Json -LiteralPath '.\\[old].json'
Test-Json -Path .\\data.json -SchemaFile .\\schema.json
Test-Json -Json '{ "a": 1 }' -Schema '{ "type": "object" }'
Test-Json -Path .\\data.json -Options AllowTrailingCommas
@ConvertTo-Html Get-Service | ConvertTo-Html -Property Name, Status
@ConvertTo-Html Get-Service | ConvertTo-Html -Title 'サービス'
@ConvertTo-Html Get-Service | ConvertTo-Html -Fragment
@ConvertTo-Html Get-Service | ConvertTo-Html -As List
@ConvertTo-Html Get-Service | ConvertTo-Html -Head '<title>サービス</title>'
@ConvertTo-Html Get-Service | ConvertTo-Html -Body '<h1>サービス</h1>'
@ConvertTo-Html Get-Service | ConvertTo-Html -CssUri style.css
@ConvertTo-Html Get-Service | ConvertTo-Html -PreContent '<h1>サービス</h1>'
@ConvertTo-Html Get-Service | ConvertTo-Html -PostContent '<p>終わり</p>'
@ConvertTo-Html Get-Service | ConvertTo-Html -Charset utf-8
@ConvertTo-Xml Get-Process | ConvertTo-Xml -As String
@ConvertTo-Xml Get-Process | ConvertTo-Xml -NoTypeInformation
@ConvertTo-Xml Get-Process | ConvertTo-Xml -Depth 2
Select-Xml -Path .\\pom.xml -XPath '//version'
Select-Xml -LiteralPath '.\\[old].xml' -XPath '//version'
Select-Xml -Content '<a><b>1</b></a>' -XPath '//b'
Select-Xml -Xml $xml -XPath '//version'
Select-Xml -Path .\\pom.xml -XPath '//m:version' -Namespace @{ m = 'http://maven.apache.org/POM/4.0.0' }
@Export-Clixml Get-Process | Export-Clixml -Path .\\process.xml
@Export-Clixml Get-Process | Export-Clixml -Path .\\process.xml -Depth 3
@Export-Clixml Get-Process | Export-Clixml -Path .\\process.xml -Force
@Export-Clixml Get-Process | Export-Clixml -Path .\\process.xml -NoClobber
@Export-Clixml Get-Process | Export-Clixml -Path .\\process.xml -Encoding UTF8
@Export-Clixml Get-Process | Export-Clixml -LiteralPath '.\\[old].xml'
Import-Clixml -Path .\\process.xml
Import-Clixml -LiteralPath '.\\[old].xml'
Import-Clixml -Path .\\process.xml -First 10
Import-Clixml -Path .\\process.xml -Skip 10
ConvertFrom-StringData -StringData 'name=app'
ConvertFrom-StringData -StringData 'name:app' -Delimiter ':'
Import-PowerShellDataFile -Path .\\config.psd1
Import-PowerShellDataFile -LiteralPath '.\\[old].psd1'
Get-Clipboard
Get-Clipboard -Raw
Get-Clipboard -Format FileDropList
Set-Clipboard -Value 'こんにちは'
Set-Clipboard -Value '続き' -Append
Set-Clipboard -Path .\\report.xlsx
Set-Clipboard -LiteralPath '.\\[old].txt'
@Set-Clipboard Get-Content .\\memo.txt | Set-Clipboard
Format-Hex -Path .\\logo.png
Format-Hex -Path .\\logo.png -Count 16
Format-Hex -Path .\\logo.png -Offset 16 -Count 16
Format-Hex -LiteralPath '.\\[old].bin'
Format-Hex -InputObject 'あ' -Encoding UTF8
Compare-Object -ReferenceObject (Get-Content .\\a.txt) -DifferenceObject (Get-Content .\\b.txt)
Compare-Object -ReferenceObject (Get-Content .\\a.txt) -DifferenceObject (Get-Content .\\b.txt) -IncludeEqual
Compare-Object -ReferenceObject (Get-Content .\\a.txt) -DifferenceObject (Get-Content .\\b.txt) -IncludeEqual -ExcludeDifferent
Compare-Object -ReferenceObject (Get-Content .\\a.txt) -DifferenceObject (Get-Content .\\b.txt) -CaseSensitive
Compare-Object -ReferenceObject (Get-Content .\\a.txt) -DifferenceObject (Get-Content .\\b.txt) -PassThru
Compare-Object -ReferenceObject (Get-Content .\\a.txt) -DifferenceObject (Get-Content .\\b.txt) -SyncWindow 0
Compare-Object -ReferenceObject (Get-ChildItem C:\\a) -DifferenceObject (Get-ChildItem C:\\b) -Property Name, Length
Get-FormatData -TypeName System.Diagnostics.Process
Get-FormatData -TypeName System.Diagnostics.Process -PowerShellVersion 5.1
Update-FormatData -PrependPath .\\my.format.ps1xml
Update-FormatData -AppendPath .\\my.format.ps1xml
@Export-FormatData Get-FormatData -TypeName System.Diagnostics.Process | Export-FormatData -Path .\\process.ps1xml
@Export-FormatData Get-FormatData -TypeName System.Diagnostics.Process | Export-FormatData -Path .\\process.ps1xml -IncludeScriptBlock
@Export-FormatData Get-FormatData -TypeName System.Diagnostics.Process | Export-FormatData -Path .\\process.ps1xml -Force
@Export-FormatData Get-FormatData -TypeName System.Diagnostics.Process | Export-FormatData -LiteralPath .\\process.ps1xml
Export-Alias -Path .\\alias.csv
Export-Alias -Path .\\alias.ps1 -As Script
Export-Alias -Path .\\alias.csv -Name ll
Export-Alias -Path .\\alias.csv -Append
Export-Alias -Path .\\alias.csv -NoClobber
Export-Alias -LiteralPath .\\alias.csv
Import-Alias -Path .\\alias.csv
Import-Alias -Path .\\alias.csv -Force
Import-Alias -Path .\\alias.csv -Scope Global
Import-Alias -LiteralPath .\\alias.csv
Show-Markdown -Path .\\README.md
Show-Markdown -Path .\\README.md -UseBrowser
Show-Markdown -LiteralPath '.\\[old].md'
@Show-Markdown '# 見出し' | Show-Markdown
Get-MarkdownOption
Set-MarkdownOption -Theme Dark
ConvertTo-CliXml -InputObject $data
ConvertTo-CliXml -InputObject $data -Depth 3
ConvertFrom-CliXml -InputObject $text
# パイプで加工する
@Where-Object Get-Process | Where-Object { $_.CPU -gt 100 }
@Where-Object Get-Process | Where-Object -FilterScript { $_.CPU -gt 100 -and $_.Name -ne 'Idle' }
@Where-Object Get-Process | Where-Object -Property CPU -GT -Value 100
@Where-Object Get-Process | Where-Object CPU -GE 100
@Where-Object Get-Process | Where-Object CPU -LT 1
@Where-Object Get-Process | Where-Object CPU -LE 1
@Where-Object Get-Service | Where-Object Status -EQ Running
@Where-Object Get-Service | Where-Object Status -NE Running
@Where-Object Get-Service | Where-Object Name -Like win*
@Where-Object Get-Service | Where-Object Name -NotLike win*
@Where-Object Get-Service | Where-Object Name -Match '^win'
@Where-Object Get-Service | Where-Object Name -NotMatch '^win'
@Where-Object Get-Service | Where-Object Name -In Spooler, BITS
@Where-Object Get-Service | Where-Object Name -NotIn Spooler, BITS
@Where-Object Get-Service | Where-Object Name -CEQ Spooler
@Where-Object Get-Service | Where-Object Name -CLike Win*
@Where-Object Get-Service | Where-Object Name -CMatch '^Win'
@Where-Object Get-Process | Where-Object -Not MainWindowTitle
@Where-Object Get-ADUser -Filter * -Properties MemberOf | Where-Object MemberOf -Contains $groupDn
@Where-Object Get-ADUser -Filter * -Properties MemberOf | Where-Object MemberOf -NotContains $groupDn
@Where-Object Get-ChildItem | Where-Object PSIsContainer -Is [bool]
@ForEach-Object 1..5 | ForEach-Object { $_ * 2 }
@ForEach-Object 'a', 'b' | ForEach-Object -Process { $_.ToUpper() }
@ForEach-Object 1..5 | ForEach-Object -Begin { $sum = 0 } -Process { $sum += $_ } -End { $sum }
@ForEach-Object 'a', 'b' | ForEach-Object -MemberName ToUpper
@ForEach-Object 'a-b', 'c-d' | ForEach-Object -MemberName Split -ArgumentList '-'
@ForEach-Object 1..10 | ForEach-Object -Parallel { Start-Sleep 1; $_ }
@ForEach-Object 1..10 | ForEach-Object -Parallel { Start-Sleep 1; $_ } -ThrottleLimit 3
@ForEach-Object 1..10 | ForEach-Object -Parallel { Start-Sleep 1; $_ } -TimeoutSeconds 30
@ForEach-Object 1..10 | ForEach-Object -Parallel { Start-Sleep 1; $_ } -AsJob
@Select-Object Get-Process | Select-Object -First 5
@Select-Object Get-Process | Select-Object -Last 5
@Select-Object Get-Process | Select-Object -Property Name, Id
@Select-Object Get-Process | Select-Object -Skip 5
@Select-Object Get-Process | Select-Object -SkipLast 5
@Select-Object Get-Process | Select-Object -ExpandProperty Name
@Select-Object Get-Process | Select-Object -Property ProcessName -Unique
@Select-Object 'a', 'A' | Select-Object -Unique -CaseInsensitive
@Select-Object Get-Process | Select-Object -Index 0, 2
@Select-Object Get-Process | Select-Object -SkipIndex 0
@Select-Object Get-Process | Select-Object -Property * -ExcludeProperty Path
@Select-Object Get-ChildItem -File | Select-Object Name, @{ Name = 'KB'; Expression = { [math]::Round($_.Length / 1KB, 1) } }
@Sort-Object Get-ChildItem -File | Sort-Object -Property Length
@Sort-Object Get-ChildItem -File | Sort-Object Length -Descending
@Sort-Object Get-Content .\\names.txt | Sort-Object -Unique
@Sort-Object Get-Process | Sort-Object CPU -Top 5
@Sort-Object Get-Process | Sort-Object CPU -Bottom 5
@Sort-Object Get-Content .\\names.txt | Sort-Object -CaseSensitive
@Sort-Object Get-Process | Sort-Object Name -Stable
@Sort-Object Get-Content .\\names.txt | Sort-Object -Culture ja-JP
@Group-Object Get-ChildItem -File | Group-Object -Property Extension
@Group-Object Get-ChildItem -File | Group-Object Extension -NoElement
@Group-Object Get-Process | Group-Object Name -AsHashTable
@Group-Object Get-Service | Group-Object Status -AsHashTable -AsString
@Group-Object Get-Content .\\names.txt | Group-Object -CaseSensitive
@Measure-Object Get-ChildItem | Measure-Object
@Measure-Object Get-ChildItem -File | Measure-Object -Property Length -Sum
@Measure-Object Get-ChildItem -File | Measure-Object -Property Length -Average
@Measure-Object Get-ChildItem -File | Measure-Object -Property Length -Maximum
@Measure-Object Get-ChildItem -File | Measure-Object -Property Length -Minimum
@Measure-Object Get-ChildItem -File | Measure-Object -Property Length -StandardDeviation
@Measure-Object Get-ChildItem -File | Measure-Object -Property Length -AllStats
@Measure-Object Get-Content .\\memo.txt | Measure-Object -Line
@Measure-Object Get-Content .\\memo.txt | Measure-Object -Word
@Measure-Object Get-Content .\\memo.txt | Measure-Object -Character
@Measure-Object Get-Content .\\memo.txt | Measure-Object -Character -IgnoreWhiteSpace
@Get-Unique Get-Content .\\names.txt | Sort-Object | Get-Unique
@Get-Unique Get-Content .\\names.txt | Sort-Object | Get-Unique -CaseInsensitive
@Get-Unique 1, 1, 2 | Get-Unique -AsString
@Get-Unique Get-ChildItem | Sort-Object { $_.GetType() } | Get-Unique -OnType
@Tee-Object Get-Process | Tee-Object -FilePath .\\process.txt
@Tee-Object Get-Process | Tee-Object -FilePath .\\process.txt -Append
@Tee-Object Get-Process | Tee-Object -Variable processes
@Tee-Object Get-Process | Tee-Object -LiteralPath '.\\[old].txt'
@Tee-Object Get-Process | Tee-Object -FilePath .\\process.txt -Encoding utf8
@Get-Member Get-Process | Get-Member
@Get-Member Get-Process | Get-Member -MemberType Property
@Get-Member Get-Process | Get-Member -Name Start*
@Get-Member Get-Process | Get-Member -View Extended
@Get-Member Get-Process | Get-Member -Force
@Get-Member [datetime] | Get-Member -Static
Get-Member -InputObject $data
@Add-Member $user | Add-Member -NotePropertyName Age -NotePropertyValue 20
@Add-Member $user | Add-Member -NotePropertyMembers @{ Age = 20; City = '東京' }
@Add-Member $user | Add-Member -MemberType NoteProperty -Name Age -Value 20
@Add-Member $user | Add-Member -MemberType NoteProperty -Name Age -Value 20 -Force
@Add-Member $user | Add-Member -NotePropertyName Age -NotePropertyValue 20 -PassThru
@Add-Member $user | Add-Member -TypeName MyApp.User
Add-Member -InputObject $user -NotePropertyName Age -NotePropertyValue 20
New-Object -TypeName System.Collections.ArrayList
New-Object -TypeName System.Version -ArgumentList '1.2.3'
New-Object -TypeName PSObject -Property @{ Name = 'a'; Age = 20 }
New-Object -ComObject Shell.Application
New-Object -ComObject Shell.Application -Strict
Update-List -InputObject $list -Add 'c'
Update-List -InputObject $list -Remove 'a'
Update-List -InputObject $list -Replace 'x', 'y'
@Update-List $item | Update-List -Property Tags -Add 'c'
# 文字、日付、データの形
Get-Date
Get-Date -Format yyyyMMdd
Get-Date -UFormat %Y-%m-%d
Get-Date -Date 2026-01-31
Get-Date -Year 2026 -Month 1 -Day 31
Get-Date -Year 2030
Get-Date -Month 1
Get-Date -Day 1
Get-Date -Hour 9 -Minute 30
Get-Date -Hour 0 -Minute 0 -Second 0
Get-Date -DisplayHint Date
Get-Date -UnixTimeSeconds 1767225600
Get-Date -AsUTC
Get-Date -Millisecond 0
Set-Date -Date '2026-01-31 09:00'
Set-Date -Adjust 00:05:00
New-TimeSpan -Start 2026-01-01 -End 2026-12-31
New-TimeSpan -End 2026-12-31
New-TimeSpan -Days 7
New-TimeSpan -Hours 1 -Minutes 30
New-TimeSpan -Minutes 30
New-TimeSpan -Seconds 90
New-TimeSpan -Milliseconds 500
Get-Random
Get-Random -Minimum 1 -Maximum 7
Get-Random -Maximum 100
Get-Random -InputObject 1, 2, 3
Get-Random -InputObject (1..49) -Count 6
Get-Random -InputObject (1..10) -Shuffle
Get-Random -Maximum 100 -SetSeed 1
Get-SecureRandom
Get-SecureRandom -Maximum 100
Get-SecureRandom -Minimum 1 -Maximum 7
Get-SecureRandom -InputObject (1..49) -Count 6
Get-SecureRandom -InputObject (1..10) -Shuffle
New-Guid
New-Guid -Empty
New-Guid -InputObject 'd61bbeca-0186-48fa-90e1-ff7aa5d33e2d'
@Out-String Get-Process | Out-String
@Out-String Get-Process | Out-String -Stream
@Out-String Get-Process | Out-String -Width 200
@Out-String Get-Process | Out-String -NoNewline
Out-String -InputObject $data
@Join-String 1..5 | Join-String -Separator ', '
@Join-String Get-ChildItem | Join-String -Property Name -Separator ', '
@Join-String 'a', 'b' | Join-String -SingleQuote -Separator ', '
@Join-String 'a', 'b' | Join-String -DoubleQuote -Separator ', '
@Join-String 1..5 | Join-String -Separator ', ' -OutputPrefix '[' -OutputSuffix ']'
@Join-String 1..5 | Join-String -Separator ', ' -FormatString '{0:d3}'
@Join-String 1..5 | Join-String -UseCulture
ConvertTo-SecureString -String $text -AsPlainText -Force
ConvertTo-SecureString -String $encrypted
ConvertTo-SecureString -String $encrypted -Key $key
ConvertFrom-SecureString -SecureString $password
ConvertFrom-SecureString -SecureString $password -AsPlainText
ConvertFrom-SecureString -SecureString $password -Key $key
Measure-Command { Get-ChildItem C:\\work -Recurse }
Measure-Command -Expression { Start-Sleep 1 }
ConvertFrom-Markdown -Path .\\README.md
ConvertFrom-Markdown -LiteralPath '.\\[old].md'
ConvertFrom-Markdown -InputObject '# 見出し'
ConvertFrom-Markdown -Path .\\README.md -AsVT100EncodedString
ConvertFrom-String -InputObject 'a,b,c' -Delimiter ','
ConvertFrom-String -InputObject 'taro 20' -PropertyNames Name, Age
@ConvertFrom-String Get-Content .\\log.txt | ConvertFrom-String -TemplateFile .\\template.txt
@Convert-String 'Yamada Taro' | Convert-String -Example 'Suzuki Jiro=J. Suzuki'
ConvertFrom-SddlString -Sddl $acl.Sddl
ConvertFrom-SddlString -Sddl $acl.Sddl -Type FileSystemRights
Import-LocalizedData -BindingVariable messages
Import-LocalizedData -BindingVariable messages -UICulture ja-JP
Import-LocalizedData -BindingVariable messages -FileName messages.psd1
Import-LocalizedData -BindingVariable messages -BaseDirectory .\\lang
# 表示と入力
Write-Output 'こんにちは'
Write-Output -InputObject 1, 2, 3
Write-Output -InputObject 1, 2, 3 -NoEnumerate
Write-Host 'こんにちは'
Write-Host -Object '成功' -ForegroundColor Green
Write-Host -Object '注意' -BackgroundColor Yellow
Write-Host -Object '処理中…' -NoNewline
Write-Host -Object 1, 2, 3 -Separator ', '
Write-Error -Message 'ファイルがありません'
Write-Error -Message 'ファイルがありません' -Category ObjectNotFound
Write-Error -Message 'ファイルがありません' -ErrorId FileMissing
Write-Error -Message 'ファイルがありません' -TargetObject $path
Write-Error -Message 'ファイルがありません' -RecommendedAction 'パスを確かめてください'
Write-Error -Exception $exception
Write-Error -ErrorRecord $errorRecord
Write-Warning -Message '空き容量が少なくなっています'
Write-Verbose -Message 'ファイルを読んでいます'
Write-Verbose -Message 'ファイルを読んでいます' -Verbose
Write-Debug -Message '変数 x は 1'
Write-Information -MessageData '始めました'
Write-Information -MessageData '始めました' -Tags start
Write-Information -MessageData '始めました' -InformationAction Continue
Write-Progress -Activity 'コピー中' -PercentComplete 50
Write-Progress -Activity 'コピー中' -Status '3 / 10 個' -PercentComplete 30
Write-Progress -Activity 'コピー中' -Completed
Write-Progress -Activity 'コピー中' -CurrentOperation 'a.txt'
Write-Progress -Activity 'コピー中' -SecondsRemaining 60
Write-Progress -Activity '中の処理' -Id 2 -ParentId 1
Read-Host -Prompt '名前'
Read-Host -Prompt 'パスワード' -AsSecureString
Read-Host -Prompt 'パスワード' -MaskInput
@Out-Host Get-Process | Out-Host
@Out-Host Get-Process | Out-Host -Paging
@Out-Null New-Item -Path C:\\work\\data -ItemType Directory | Out-Null
@Out-GridView Get-Process | Out-GridView
@Out-GridView Get-Process | Out-GridView -Title 'プロセス'
@Out-GridView Get-Process | Out-GridView -PassThru
@Out-GridView Get-Process | Out-GridView -OutputMode Single
@Out-GridView Get-Process | Out-GridView -Wait
@Out-Printer Get-Content .\\memo.txt | Out-Printer
@Out-Printer Get-Content .\\memo.txt | Out-Printer -Name 'Microsoft Print to PDF'
@Out-Default Get-Process | Out-Default
@Format-Table Get-Process | Format-Table -AutoSize
@Format-Table Get-Process | Format-Table -Property Name, Id
@Format-Table Get-Process | Format-Table -Property Name, Path -Wrap
@Format-Table Get-Process | Format-Table -HideTableHeaders
@Format-Table Get-Service | Sort-Object Status | Format-Table -GroupBy Status
@Format-Table Get-Process | Format-Table -View StartTime
@Format-Table Get-Process | Format-Table -RepeatHeader
@Format-List Get-Process -Name explorer | Format-List
@Format-List Get-Process -Name explorer | Format-List -Property *
@Format-List Get-Process -Name explorer | Format-List -Property Name, Path
@Format-List Get-Service | Sort-Object Status | Format-List -GroupBy Status
@Format-List $Error[0] | Format-List -Force
@Format-Wide Get-ChildItem | Format-Wide
@Format-Wide Get-ChildItem | Format-Wide -Column 4
@Format-Wide Get-ChildItem | Format-Wide -AutoSize
@Format-Wide Get-Process | Format-Wide -Property Id
@Format-Custom Get-Process -Name explorer | Format-Custom -Property Name, Modules
@Format-Custom Get-Date | Format-Custom -Depth 1
Clear-Host
Get-Host
Show-Command
Show-Command -Name Get-ChildItem
Show-Command -Name Get-ChildItem -PassThru
Show-Command -Name Get-ChildItem -NoCommonParameter
Start-Transcript
Start-Transcript -Path .\\log.txt
Start-Transcript -Path .\\log.txt -Append
Start-Transcript -OutputDirectory C:\\Logs
Start-Transcript -LiteralPath '.\\[old].txt'
Start-Transcript -Path .\\log.txt -NoClobber
Start-Transcript -Path .\\log.txt -Force
Start-Transcript -Path .\\log.txt -IncludeInvocationHeader
Start-Transcript -Path .\\log.txt -UseMinimalHeader
Stop-Transcript
# プロセスとサービス
Get-Process
Get-Process -Name chrome
Get-Process -Id 1234
Get-Process -IncludeUserName
Get-Process -Name chrome -Module
Get-Process -Name chrome -FileVersionInfo
Get-Process -ComputerName server01
Stop-Process -Name notepad
Stop-Process -Id 1234
Stop-Process -Id 1234 -Force
Stop-Process -Id 1234 -PassThru
Stop-Process -Name notepad -WhatIf
Start-Process -FilePath notepad.exe
Start-Process -FilePath notepad.exe -ArgumentList .\\memo.txt
Start-Process -FilePath powershell.exe -Verb RunAs
Start-Process -FilePath .\\setup.exe -Wait
Start-Process -FilePath .\\setup.exe -PassThru
Start-Process -FilePath .\\tool.exe -WorkingDirectory C:\\work
Start-Process -FilePath .\\tool.exe -WindowStyle Hidden
Start-Process -FilePath .\\tool.exe -NoNewWindow
Start-Process -FilePath .\\tool.exe -RedirectStandardOutput .\\out.txt
Start-Process -FilePath .\\tool.exe -RedirectStandardError .\\err.txt
Start-Process -FilePath .\\tool.exe -Credential $cred
Wait-Process -Name notepad
Wait-Process -Id 1234
Wait-Process -Name notepad -Timeout 60
Debug-Process -Name myapp
Debug-Process -Id 1234
Get-Service
Get-Service -Name Spooler
Get-Service -Name win*
Get-Service -DisplayName '*Update*'
Get-Service -Name win* -Exclude WinRM
Get-Service -Name Spooler -DependentServices
Get-Service -Name Spooler -RequiredServices
Get-Service -Name Spooler -ComputerName server01
Start-Service -Name Spooler
Start-Service -DisplayName 'Print Spooler'
Start-Service -Name Spooler -PassThru
Stop-Service -Name Spooler
Stop-Service -DisplayName 'Print Spooler'
Stop-Service -Name Spooler -Force
Stop-Service -Name Spooler -NoWait
Stop-Service -Name Spooler -PassThru
Restart-Service -Name Spooler
Restart-Service -DisplayName 'Print Spooler'
Restart-Service -Name Spooler -Force
Restart-Service -Name Spooler -PassThru
Suspend-Service -Name LanmanServer
Suspend-Service -DisplayName 'Server'
Resume-Service -Name LanmanServer
Resume-Service -DisplayName 'Server'
Set-Service -Name Spooler -StartupType Automatic
Set-Service -Name Spooler -StartupType Disabled
Set-Service -Name Spooler -Status Running
Set-Service -Name MyApp -DisplayName 'マイアプリ'
Set-Service -Name MyApp -Description '社内用のサービス'
Set-Service -Name MyApp -Credential $cred
New-Service -Name MyApp -BinaryPathName C:\\app\\myapp.exe
New-Service -Name MyApp -BinaryPathName C:\\app\\myapp.exe -StartupType Automatic
New-Service -Name MyApp -BinaryPathName C:\\app\\myapp.exe -DisplayName 'マイアプリ'
New-Service -Name MyApp -BinaryPathName C:\\app\\myapp.exe -Description '社内用のサービス'
New-Service -Name MyApp -BinaryPathName C:\\app\\myapp.exe -Credential $cred
New-Service -Name MyApp -BinaryPathName C:\\app\\myapp.exe -DependsOn Spooler
Remove-Service -Name MyApp
Start-Sleep -Seconds 5
Start-Sleep -Milliseconds 500
Start-Sleep -Duration 00:01:00
Get-Counter -Counter '\\Processor(_Total)\\% Processor Time'
Get-Counter -Counter '\\Memory\\Available MBytes' -MaxSamples 5
Get-Counter -Counter '\\Memory\\Available MBytes' -SampleInterval 5 -MaxSamples 5
Get-Counter -Counter '\\Memory\\Available MBytes' -Continuous
Get-Counter -ListSet Memory
Get-Counter -Counter '\\Memory\\Available MBytes' -ComputerName server01
Get-Uptime
Get-Uptime -Since
# パソコンの情報と設定
Get-ComputerInfo
Get-ComputerInfo -Property OsName, OsVersion
Get-CimInstance -ClassName Win32_OperatingSystem
Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType = 3'
Get-CimInstance -ClassName Win32_Process -Property Name, ProcessId
Get-CimInstance -ClassName Win32_BIOS -ComputerName server01
Get-CimInstance -ClassName Win32_BIOS -CimSession $session
Get-CimInstance -Query 'SELECT * FROM Win32_Share'
Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct
Get-CimClass -ClassName Win32_*Disk*
Get-CimClass -Namespace root/SecurityCenter2
Get-CimClass -ClassName Win32_Process -CimSession $session
Get-CimClass -ClassName Win32_* -MethodName Create
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = 'notepad.exe' }
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = 'notepad.exe' } -CimSession $session
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = 'notepad.exe' } -ComputerName server01
Invoke-CimMethod -Query "SELECT * FROM Win32_Process WHERE Name = 'notepad.exe'" -MethodName Terminate
@Invoke-CimMethod Get-CimInstance Win32_Process -Filter "Name = 'notepad.exe'" | Invoke-CimMethod -MethodName Terminate
@Set-CimInstance Get-CimInstance Win32_Volume -Filter "DriveLetter = 'D:'" | Set-CimInstance -Property @{ Label = 'DATA' }
Set-CimInstance -Query "SELECT * FROM Win32_Volume WHERE DriveLetter = 'D:'" -Property @{ Label = 'DATA' }
New-CimInstance -ClassName Win32_Environment -Property @{ Name = 'APP_MODE'; VariableValue = 'test'; UserName = 'PC\\user' }
@Remove-CimInstance Get-CimInstance Win32_UserProfile -Filter "LocalPath = 'C:\\\\Users\\\\old'" | Remove-CimInstance
Remove-CimInstance -Query "SELECT * FROM Win32_Environment WHERE Name = 'APP_MODE'"
New-CimSession -ComputerName server01
New-CimSession -ComputerName server01 -Credential $cred
New-CimSession -ComputerName server01 -Name work
Get-CimSession
Get-CimSession -ComputerName server01
Get-CimSession -Id 1
Get-CimSession -Name work
Remove-CimSession -ComputerName server01
Remove-CimSession -CimSession $session
Remove-CimSession -Id 1
Remove-CimSession -Name work
Get-WmiObject -Class Win32_OperatingSystem
Get-WmiObject -Class Win32_LogicalDisk -Filter 'DriveType = 3'
Get-WmiObject -Class Win32_BIOS -ComputerName server01
Get-WmiObject -Query 'SELECT * FROM Win32_Share'
Get-WmiObject -List
Get-WmiObject -Namespace root\\SecurityCenter2 -Class AntiVirusProduct
Invoke-WmiMethod -Class Win32_Process -Name Create -ArgumentList notepad.exe
Invoke-WmiMethod -Path "Win32_Service.Name='Spooler'" -Name StopService
Restart-Computer
Restart-Computer -ComputerName server01
Restart-Computer -Force
Restart-Computer -ComputerName server01 -Wait -For PowerShell
Restart-Computer -ComputerName server01 -Credential $cred
Stop-Computer
Stop-Computer -ComputerName server01
Stop-Computer -Force
Rename-Computer -NewName PC-01
Rename-Computer -NewName PC-01 -Restart
Rename-Computer -ComputerName server01 -NewName server02
Rename-Computer -NewName PC-01 -DomainCredential $cred
Add-Computer -DomainName example.local -Credential $cred
Add-Computer -DomainName example.local -Credential $cred -Restart
Add-Computer -WorkgroupName WORKGROUP
Add-Computer -DomainName example.local -Credential $cred -OUPath 'OU=PC,DC=example,DC=local'
Checkpoint-Computer -Description '更新の前'
Checkpoint-Computer -Description '更新の前' -RestorePointType MODIFY_SETTINGS
Get-ComputerRestorePoint
Get-ComputerRestorePoint -RestorePoint 10
Get-ComputerRestorePoint -LastStatus
Get-EventLog -LogName System -Newest 20
Get-EventLog -LogName System -EntryType Error
Get-EventLog -LogName Application -Source MyApp
Get-EventLog -List
Get-EventLog -LogName System -ComputerName server01 -Newest 20
Get-EventLog -LogName System -After 2026-01-01
Get-EventLog -LogName System -Before 2026-01-31
Get-EventLog -LogName System -InstanceId 7036
Get-EventLog -LogName System -Message '*停止*'
Get-WinEvent -LogName System -MaxEvents 20
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 2 } -MaxEvents 20
Get-WinEvent -ListLog *
Get-WinEvent -ListProvider *PowerShell*
Get-WinEvent -ProviderName Microsoft-Windows-WindowsUpdateClient
Get-WinEvent -Path .\\system.evtx
Get-WinEvent -Path .\\system.evtx -Oldest
Get-WinEvent -LogName System -FilterXPath '*[System[EventID=1074]]'
Get-WinEvent -FilterXml $query
Get-WinEvent -LogName System -MaxEvents 20 -ComputerName server01
Write-EventLog -LogName Application -Source MyApp -EventId 1 -Message '始めました'
Write-EventLog -LogName Application -Source MyApp -EventId 2 -EntryType Error -Message '失敗しました'
New-EventLog -LogName Application -Source MyApp
Clear-EventLog -LogName Application
Limit-EventLog -LogName Application -MaximumSize 64MB
Limit-EventLog -LogName Application -OverflowAction OverwriteAsNeeded
Limit-EventLog -LogName Application -OverflowAction OverwriteOlder -RetentionDays 30
Show-EventLog
Show-EventLog -ComputerName server01
Remove-EventLog -LogName MyAppLog
Remove-EventLog -Source MyApp
New-WinEvent -ProviderName Microsoft-Windows-PowerShell -Id 45090 -Payload 'Workflow', 'Running'
Import-Counter -Path .\\perf.blg
Import-Counter -Path .\\perf.blg -ListSet Memory
@Export-Counter Get-Counter -MaxSamples 5 | Export-Counter -Path .\\perf.blg
@Export-Counter Get-Counter -MaxSamples 5 | Export-Counter -Path .\\perf.csv -FileFormat CSV
Get-HotFix
Get-HotFix -Id KB5034441
Get-HotFix -ComputerName server01
Get-TimeZone
Get-TimeZone -ListAvailable
Get-TimeZone -Id 'Tokyo Standard Time'
Get-TimeZone -Name '*Tokyo*'
Set-TimeZone -Id 'Tokyo Standard Time'
Set-TimeZone -Name 'Tokyo Standard Time'
Get-Culture
Get-Culture -Name ja-JP
Get-Culture -ListAvailable
Get-UICulture
Get-WinSystemLocale
Get-ControlPanelItem
Get-ControlPanelItem -Name '*Program*'
Get-ControlPanelItem -CanonicalName Microsoft.ProgramsAndFeatures
Show-ControlPanelItem -Name 'Programs and Features'
Show-ControlPanelItem -CanonicalName Microsoft.ProgramsAndFeatures
Remove-Computer -UnjoinDomainCredential $cred
Remove-Computer -UnjoinDomainCredential $cred -Restart
Remove-Computer -ComputerName server01 -UnjoinDomainCredential $cred
Test-ComputerSecureChannel
Test-ComputerSecureChannel -Repair
Test-ComputerSecureChannel -Repair -Credential $cred
Reset-ComputerMachinePassword
Reset-ComputerMachinePassword -Server dc01 -Credential $cred
Enable-ComputerRestore -Drive 'C:\\'
Disable-ComputerRestore -Drive 'C:\\'
Restore-Computer -RestorePoint 10
@Get-CimAssociatedInstance Get-CimInstance Win32_LogicalDisk | Get-CimAssociatedInstance -ResultClassName Win32_DiskPartition
New-CimSessionOption -Protocol Dcom
Register-CimIndicationEvent -ClassName Win32_ProcessStartTrace -SourceIdentifier ProcessStarted
Register-CimIndicationEvent -ClassName Win32_ProcessStartTrace -Action { Write-Host '始まりました' }
Register-CimIndicationEvent -Query 'SELECT * FROM Win32_ProcessStartTrace' -SourceIdentifier ProcessStarted
Register-WmiEvent -Class Win32_ProcessStartTrace -SourceIdentifier ProcessStarted
Register-WmiEvent -Class Win32_ProcessStartTrace -Action { Write-Host '始まりました' }
Register-WmiEvent -Query 'SELECT * FROM Win32_ProcessStartTrace' -SourceIdentifier ProcessStarted
@Remove-WmiObject Get-WmiObject Win32_Environment -Filter "Name = 'APP_MODE'" | Remove-WmiObject
Set-WmiInstance -Class Win32_Environment -Arguments @{ Name = 'APP_MODE'; VariableValue = 'test'; UserName = 'PC\\user' }
Get-WindowsOptionalFeature -Online
Get-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All
Get-WindowsOptionalFeature -Path C:\\mount
Enable-WindowsOptionalFeature -Online -FeatureName TelnetClient
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All
Enable-WindowsOptionalFeature -Online -FeatureName TelnetClient -NoRestart
Enable-WindowsOptionalFeature -Path C:\\mount -FeatureName TelnetClient
Disable-WindowsOptionalFeature -Online -FeatureName TelnetClient
Disable-WindowsOptionalFeature -Online -FeatureName TelnetClient -NoRestart
Disable-WindowsOptionalFeature -Online -FeatureName TelnetClient -Remove
Disable-WindowsOptionalFeature -Path C:\\mount -FeatureName TelnetClient
Get-WindowsFeature
Get-WindowsFeature -Name Web-*
Install-WindowsFeature -Name Web-Server
Install-WindowsFeature -Name Web-Server -IncludeManagementTools
Install-WindowsFeature -Name Web-Server -IncludeAllSubFeature
Install-WindowsFeature -Name Web-Server -Restart
Uninstall-WindowsFeature -Name Web-Server
Uninstall-WindowsFeature -Name Web-Server -Restart
Uninstall-WindowsFeature -Name Web-Server -Remove
Get-PnpDevice
Get-PnpDevice -Class Camera
Get-PnpDevice -FriendlyName '*Bluetooth*'
Get-PnpDevice -InstanceId 'USB\\*'
Get-PnpDevice -PresentOnly
Get-PnpDevice -Status Error
Enable-PnpDevice -InstanceId $device.InstanceId
Disable-PnpDevice -InstanceId $device.InstanceId
Get-PnpDeviceProperty -InstanceId $device.InstanceId
Get-PnpDeviceProperty -InstanceId $device.InstanceId -KeyName DEVPKEY_Device_DriverVersion
Get-Printer
Get-Printer -Name '*PDF*'
Get-Printer -ComputerName print01
Add-Printer -ConnectionName \\\\print01\\office
Add-Printer -Name office -DriverName 'Generic / Text Only' -PortName IP_192.168.1.50
Remove-Printer -Name office
Rename-Printer -Name office -NewName office-2f
Set-Printer -Name office -DriverName 'Generic / Text Only'
Set-Printer -Name office -PortName IP_192.168.1.50
Set-Printer -Name office -Shared $true -ShareName office
Get-PrinterDriver
Get-PrinterDriver -Name '*PDF*'
Get-PrinterPort
Get-PrinterPort -Name IP_*
Get-PrinterProperty -PrinterName office
Get-PrinterProperty -PrinterName office -PropertyName 'Config:DuplexUnit'
Set-PrinterProperty -PrinterName office -PropertyName 'Config:DuplexUnit' -Value TRUE
Get-PrintConfiguration -PrinterName office
Set-PrintConfiguration -PrinterName office -DuplexingMode TwoSidedLongEdge
Set-PrintConfiguration -PrinterName office -Color $false
Set-PrintConfiguration -PrinterName office -PaperSize A4
Add-PrinterDriver -Name 'Generic / Text Only'
Add-PrinterPort -Name IP_192.168.1.50 -PrinterHostAddress 192.168.1.50
Remove-PrinterDriver -Name 'Generic / Text Only'
Remove-PrinterPort -Name IP_192.168.1.50
Get-PrintJob -PrinterName office
Remove-PrintJob -PrinterName office -ID 3
Suspend-PrintJob -PrinterName office -ID 3
Resume-PrintJob -PrinterName office -ID 3
Restart-PrintJob -PrinterName office -ID 3
Get-WinUserLanguageList
New-WinUserLanguageList -Language ja-JP
Set-WinUserLanguageList -LanguageList ja-JP, en-US
Set-WinUserLanguageList -LanguageList ja-JP, en-US -Force
Set-Culture -CultureInfo ja-JP
Get-WinHomeLocation
Set-WinHomeLocation -GeoId 122
Set-WinSystemLocale -SystemLocale ja-JP
Get-WinUILanguageOverride
Set-WinUILanguageOverride -Language ja-JP
Get-WinDefaultInputMethodOverride
Set-WinDefaultInputMethodOverride -InputTip '0411:{03B5835F-F03C-411B-9CE2-AA23E1171E36}{A76C93D9-5523-4E90-AAFA-4DB112F9AC76}'
Get-WinLanguageBarOption
Set-WinLanguageBarOption -UseLegacyLanguageBar
Get-WinCultureFromLanguageListOptOut
Set-WinCultureFromLanguageListOptOut -OptOut $true
Get-WinAcceptLanguageFromLanguageListOptOut
Set-WinAcceptLanguageFromLanguageListOptOut -OptOut $true
Get-WindowsUpdateLog
Get-WindowsUpdateLog -LogPath .\\update.log
Get-MpComputerStatus
Get-MpPreference
Set-MpPreference -ScanScheduleDay Everyday
Set-MpPreference -DisableRealtimeMonitoring $false
Start-MpScan -ScanType QuickScan
Start-MpScan -ScanType CustomScan -ScanPath C:\\work
Update-MpSignature
Get-MpThreatDetection
Get-MpThreatCatalog -ThreatID 2147519003
Get-MpThreat
Get-MpThreat -ThreatID 2147519003
Remove-MpThreat
Start-MpWDOScan
Get-WindowsCapability -Online
Get-WindowsCapability -Online -Name OpenSSH*
Get-WindowsCapability -Path C:\\mount
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Add-WindowsCapability -Path C:\\mount -Name OpenSSH.Server~~~~0.0.1.0
Remove-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Remove-WindowsCapability -Path C:\\mount -Name OpenSSH.Server~~~~0.0.1.0
Get-WindowsPackage -Online
Get-WindowsPackage -Path C:\\mount
Add-WindowsPackage -Online -PackagePath C:\\temp\\update.cab
Add-WindowsPackage -Path C:\\mount -PackagePath C:\\temp\\update.cab
Remove-WindowsPackage -Online -PackagePath C:\\temp\\update.cab
Remove-WindowsPackage -Online -PackageName $package.PackageName
Get-WindowsDriver -Online
Get-WindowsDriver -Online -All
Get-WindowsDriver -Path C:\\mount
Export-WindowsDriver -Online -Destination D:\\drivers
Export-WindowsDriver -Path C:\\mount -Destination D:\\drivers
Add-WindowsDriver -Path C:\\mount -Driver D:\\drivers\\net.inf
Add-WindowsDriver -Path C:\\mount -Driver D:\\drivers -Recurse
Remove-WindowsDriver -Path C:\\mount -Driver oem1.inf
Repair-WindowsImage -Online -ScanHealth
Repair-WindowsImage -Online -CheckHealth
Repair-WindowsImage -Online -RestoreHealth
Repair-WindowsImage -Path C:\\mount -RestoreHealth
Get-WindowsImage -ImagePath D:\\install.wim
Get-WindowsImage -ImagePath D:\\install.wim -Index 1
Get-WindowsImage -ImagePath D:\\install.wim -Name 'Windows 11 Pro'
Get-WindowsImage -Mounted
Get-WindowsImageContent -ImagePath D:\\install.wim -Index 1
Get-WindowsImageContent -ImagePath D:\\install.wim -Name 'Windows 11 Pro'
Mount-WindowsImage -ImagePath D:\\install.wim -Index 1 -Path C:\\mount
Mount-WindowsImage -ImagePath D:\\install.wim -Name 'Windows 11 Pro' -Path C:\\mount
Mount-WindowsImage -ImagePath D:\\install.wim -Index 1 -Path C:\\mount -ReadOnly
Mount-WindowsImage -Path C:\\mount -Remount
Dismount-WindowsImage -Path C:\\mount -Save
Dismount-WindowsImage -Path C:\\mount -Discard
Save-WindowsImage -Path C:\\mount
New-WindowsImage -ImagePath D:\\data.wim -CapturePath C:\\work -Name work
Add-WindowsImage -ImagePath D:\\data.wim -CapturePath C:\\work2 -Name work2
Expand-WindowsImage -ImagePath D:\\install.wim -Index 1 -ApplyPath E:\\
Expand-WindowsImage -ImagePath D:\\install.wim -Name 'Windows 11 Pro' -ApplyPath E:\\
Export-WindowsImage -SourceImagePath D:\\install.wim -SourceIndex 1 -DestinationImagePath D:\\pro.wim
Export-WindowsImage -SourceImagePath D:\\install.wim -SourceName 'Windows 11 Pro' -DestinationImagePath D:\\pro.wim
Split-WindowsImage -ImagePath D:\\install.wim -SplitImagePath D:\\install.swm -FileSize 4000
Remove-WindowsImage -ImagePath D:\\install.wim -Index 2
Remove-WindowsImage -ImagePath D:\\install.wim -Name 'Windows 11 Home'
Clear-WindowsCorruptMountPoint
Get-WindowsEdition -Online
Get-WindowsEdition -Online -Target
Get-WindowsEdition -Path C:\\mount
Set-WindowsEdition -Path C:\\mount -Edition Professional
Set-WindowsProductKey -Path C:\\mount -ProductKey $key
Use-WindowsUnattend -Path C:\\mount -UnattendPath .\\unattend.xml
Use-WindowsUnattend -Online -UnattendPath .\\unattend.xml
Start-OSUninstall -Online
# ネットワーク
Test-Connection -TargetName example.com
Test-Connection -TargetName example.com -Count 1
Test-Connection -TargetName example.com -Quiet
Test-Connection -TargetName example.com -Repeat
Test-Connection -TargetName example.com -Traceroute
Test-Connection -TargetName example.com -TcpPort 443
Test-Connection -TargetName example.com -MtuSize
Test-Connection -TargetName example.com -TimeoutSeconds 2
Test-Connection -TargetName example.com -IPv4
Test-Connection -ComputerName server01 -Count 1
Test-Connection -ComputerName server01 -Source server02
Test-Connection -TargetName example.com -Delay 2
Test-NetConnection -ComputerName example.com
Test-NetConnection -ComputerName example.com -Port 443
Test-NetConnection -ComputerName example.com -TraceRoute
Test-NetConnection -ComputerName server01 -CommonTCPPort RDP
Test-NetConnection -ComputerName example.com -InformationLevel Detailed
Invoke-WebRequest -Uri https://example.com/ -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/file.zip -OutFile .\\file.zip -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -Method Head -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/api -Method Post -Body @{ name = 'a' } -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/api -Headers @{ Accept = 'application/json' } -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/upload -Method Post -Form @{ file = Get-Item .\\a.txt }
Invoke-WebRequest -Uri https://example.com/upload -Method Put -InFile .\\a.txt -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -CustomMethod PROPFIND
Invoke-WebRequest -Uri https://example.com/ -NoProxy
Invoke-WebRequest -Uri https://example.com/ -Proxy http://proxy.example.com:8080 -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -TimeoutSec 10 -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -Credential $cred -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/login -SessionVariable web -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/home -WebSession $web -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -UserAgent 'Mozilla/5.0' -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -MaximumRedirection 0 -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/api -Method Post -Body '{ "a": 1 }' -ContentType application/json -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/big.zip -OutFile .\\big.zip -Resume
Invoke-WebRequest -Uri https://example.com/file.zip -OutFile .\\file.zip -PassThru -UseBasicParsing
Invoke-WebRequest -Uri https://example.com/ -SkipHttpErrorCheck
Invoke-WebRequest -Uri https://localhost:8443/ -SkipCertificateCheck
Invoke-WebRequest -Uri https://example.com/ -MaximumRetryCount 3 -RetryIntervalSec 5
Invoke-RestMethod -Uri https://api.example.com/items
Invoke-RestMethod -Uri https://api.example.com/items -Method Delete
Invoke-RestMethod -Uri https://api.example.com/items -Method Post -Body '{ "a": 1 }' -ContentType application/json
Invoke-RestMethod -Uri https://api.example.com/items -Headers @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri https://api.example.com/items -OutFile .\\items.json
Invoke-RestMethod -Uri https://api.example.com/items -Method Put -InFile .\\items.json
Invoke-RestMethod -Uri https://api.example.com/upload -Method Post -Form @{ file = Get-Item .\\a.txt }
Invoke-RestMethod -Uri https://api.example.com/items -CustomMethod QUERY
Invoke-RestMethod -Uri https://api.example.com/items -NoProxy
Invoke-RestMethod -Uri https://api.example.com/items -Proxy http://proxy.example.com:8080
Invoke-RestMethod -Uri https://api.example.com/items -TimeoutSec 10
Invoke-RestMethod -Uri https://api.example.com/items -Credential $cred
Invoke-RestMethod -Uri https://api.example.com/items -Authentication Bearer -Token $token
Invoke-RestMethod -Uri https://api.example.com/items -FollowRelLink
Invoke-RestMethod -Uri https://api.example.com/items -StatusCodeVariable code
Invoke-RestMethod -Uri https://api.example.com/items -ResponseHeadersVariable headers
Invoke-RestMethod -Uri https://localhost:8443/items -SkipCertificateCheck
Start-BitsTransfer -Source https://example.com/file.zip -Destination C:\\temp\\file.zip
Start-BitsTransfer -Source https://example.com/file.zip -Destination C:\\temp\\file.zip -Asynchronous
Start-BitsTransfer -Source https://example.com/file.zip -Destination C:\\temp\\file.zip -Priority Low
Start-BitsTransfer -Source https://example.com/file.zip -Destination C:\\temp\\file.zip -DisplayName work
Get-BitsTransfer
Get-BitsTransfer -Name work
Get-BitsTransfer -AllUsers
Add-BitsFile -BitsJob $job -Source https://example.com/b.zip -Destination C:\\temp\\b.zip
Set-BitsTransfer -BitsJob $job -Priority High
Suspend-BitsTransfer -BitsJob $job
Resume-BitsTransfer -BitsJob $job
Resume-BitsTransfer -BitsJob $job -Asynchronous
Complete-BitsTransfer -BitsJob $job
Remove-BitsTransfer -BitsJob $job
Resolve-DnsName -Name example.com
Resolve-DnsName -Name example.com -Type MX
Resolve-DnsName -Name example.com -Server 8.8.8.8
Resolve-DnsName -Name example.com -DnsOnly
Clear-DnsClientCache
Get-DnsClientCache
Get-DnsClientCache -Entry example.com
Get-DnsClientServerAddress
Get-DnsClientServerAddress -InterfaceAlias Wi-Fi
Get-DnsClientServerAddress -AddressFamily IPv4
Set-DnsClientServerAddress -InterfaceAlias Wi-Fi -ServerAddresses 8.8.8.8, 8.8.4.4
Set-DnsClientServerAddress -InterfaceAlias Wi-Fi -ResetServerAddresses
Set-DnsClientServerAddress -InterfaceIndex 12 -ServerAddresses 8.8.8.8
Get-DnsClient
Get-DnsClient -InterfaceAlias Wi-Fi
Set-DnsClient -InterfaceAlias Wi-Fi -ConnectionSpecificSuffix example.local
Set-DnsClient -InterfaceIndex 12 -RegisterThisConnectionsAddress $false
Get-DnsClientGlobalSetting
Set-DnsClientGlobalSetting -SuffixSearchList example.local, example.com
Register-DnsClient
Get-NetIPAddress
Get-NetIPAddress -AddressFamily IPv4
Get-NetIPAddress -InterfaceAlias Wi-Fi
Get-NetIPAddress -IPAddress 192.168.1.10
New-NetIPAddress -InterfaceAlias Ethernet -IPAddress 192.168.1.10 -PrefixLength 24 -DefaultGateway 192.168.1.1
New-NetIPAddress -InterfaceIndex 12 -IPAddress 192.168.1.10 -PrefixLength 24
Set-NetIPAddress -IPAddress 192.168.1.10 -PrefixLength 24
Set-NetIPAddress -InterfaceAlias Ethernet -PrefixLength 24
Remove-NetIPAddress -IPAddress 192.168.1.10
Get-NetIPInterface
Get-NetIPInterface -InterfaceAlias Wi-Fi
Set-NetIPInterface -InterfaceAlias Ethernet -Dhcp Enabled
Set-NetIPInterface -InterfaceIndex 12 -InterfaceMetric 10
Get-NetIPConfiguration
Get-NetIPConfiguration -InterfaceAlias Wi-Fi
Get-NetIPConfiguration -InterfaceIndex 12
Get-NetIPConfiguration -Detailed
Get-NetIPConfiguration -All
Get-NetAdapter
Get-NetAdapter -Name Wi-Fi
Get-NetAdapter -Physical
Get-NetAdapter -InterfaceDescription '*Intel*'
Get-NetAdapter -InterfaceIndex 12
Enable-NetAdapter -Name Wi-Fi
Enable-NetAdapter -InterfaceDescription '*Intel*'
Disable-NetAdapter -Name Wi-Fi
Disable-NetAdapter -InterfaceDescription '*Intel*'
Restart-NetAdapter -Name Wi-Fi
Restart-NetAdapter -InterfaceDescription '*Intel*'
Rename-NetAdapter -Name Ethernet -NewName LAN
Rename-NetAdapter -InterfaceDescription '*Intel*' -NewName LAN
Set-NetAdapter -Name Ethernet -VlanID 10
Set-NetAdapter -Name Ethernet -MacAddress 00-10-18-57-1B-0D
Set-NetAdapter -InterfaceDescription '*Intel*' -VlanID 10
Get-NetAdapterStatistics
Get-NetAdapterStatistics -Name Wi-Fi
Get-NetAdapterStatistics -InterfaceDescription '*Intel*'
Get-NetAdapterAdvancedProperty -Name Ethernet
Get-NetAdapterAdvancedProperty -Name Ethernet -DisplayName '*Speed*'
Get-NetAdapterAdvancedProperty -Name Ethernet -RegistryKeyword '*SpeedDuplex'
Set-NetAdapterAdvancedProperty -Name Ethernet -DisplayName 'Jumbo Packet' -DisplayValue Disabled
Set-NetAdapterAdvancedProperty -Name Ethernet -RegistryKeyword '*JumboPacket' -RegistryValue 1514
Reset-NetAdapterAdvancedProperty -Name Ethernet -DisplayName '*'
Get-NetAdapterBinding -Name Ethernet
Get-NetAdapterBinding -InterfaceDescription '*Intel*'
Enable-NetAdapterBinding -Name Ethernet -ComponentID ms_tcpip6
Enable-NetAdapterBinding -Name Ethernet -DisplayName '*TCP/IPv6*'
Disable-NetAdapterBinding -Name Ethernet -ComponentID ms_tcpip6
Disable-NetAdapterBinding -Name Ethernet -DisplayName '*TCP/IPv6*'
Set-NetAdapterBinding -Name Ethernet -ComponentID ms_tcpip6 -Enabled $false
Set-NetAdapterBinding -Name Ethernet -DisplayName '*TCP/IPv6*' -Enabled $false
Get-NetAdapterHardwareInfo
Get-NetAdapterHardwareInfo -Name Ethernet
Get-NetAdapterPowerManagement
Get-NetAdapterPowerManagement -Name Ethernet
Enable-NetAdapterPowerManagement -Name Ethernet
Enable-NetAdapterPowerManagement -Name Ethernet -WakeOnMagicPacket
Disable-NetAdapterPowerManagement -Name Ethernet
Set-NetAdapterPowerManagement -Name Ethernet -WakeOnMagicPacket Enabled
Get-NetTCPConnection
Get-NetTCPConnection -State Listen
Get-NetTCPConnection -LocalPort 8080
Get-NetTCPConnection -RemotePort 443
Get-NetTCPConnection -LocalAddress 127.0.0.1
Get-NetTCPConnection -OwningProcess 1234
Get-NetTCPConnection -RemoteAddress 192.168.1.10
Get-NetUDPEndpoint
Get-NetUDPEndpoint -LocalPort 53
Get-NetUDPEndpoint -LocalAddress 127.0.0.1
Get-NetRoute
Get-NetRoute -DestinationPrefix 0.0.0.0/0
Get-NetRoute -AddressFamily IPv4
New-NetRoute -DestinationPrefix 10.0.0.0/8 -InterfaceAlias Ethernet -NextHop 192.168.1.1
New-NetRoute -DestinationPrefix 10.0.0.0/8 -InterfaceIndex 12 -NextHop 192.168.1.1
Set-NetRoute -DestinationPrefix 10.0.0.0/8 -RouteMetric 10
Remove-NetRoute -DestinationPrefix 10.0.0.0/8
Find-NetRoute -RemoteIPAddress 8.8.8.8
Get-NetNeighbor
Get-NetNeighbor -IPAddress 192.168.1.1
New-NetNeighbor -InterfaceAlias Ethernet -IPAddress 192.168.1.20 -LinkLayerAddress 00-10-18-57-1B-0D
New-NetNeighbor -InterfaceIndex 12 -IPAddress 192.168.1.20 -LinkLayerAddress 00-10-18-57-1B-0D
Set-NetNeighbor -IPAddress 192.168.1.20 -LinkLayerAddress 00-10-18-57-1B-0D
Remove-NetNeighbor -IPAddress 192.168.1.20
Get-NetConnectionProfile
Get-NetConnectionProfile -InterfaceAlias Wi-Fi
Set-NetConnectionProfile -InterfaceAlias Wi-Fi -NetworkCategory Private
Get-NetFirewallRule -DisplayName '*Remote Desktop*'
Get-NetFirewallRule -Enabled True -Direction Inbound
Get-NetFirewallRule -Enabled True
Get-NetFirewallRule -Name 'OpenSSH-Server-In-TCP'
Get-NetFirewallRule -DisplayGroup 'Remote Desktop'
@Get-NetFirewallRule Get-NetFirewallPortFilter | Where-Object LocalPort -EQ 3389 | Get-NetFirewallRule
New-NetFirewallRule -DisplayName 'Web 8080' -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
New-NetFirewallRule -DisplayName 'App' -Direction Inbound -Program C:\\app\\myapp.exe -Action Allow
New-NetFirewallRule -DisplayName 'App の通信を止める' -Direction Outbound -Program C:\\app\\myapp.exe -Action Block
New-NetFirewallRule -DisplayName 'Web 8080' -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress 192.168.1.0/24 -Action Allow
New-NetFirewallRule -DisplayName 'Web 8080' -Direction Inbound -Protocol TCP -LocalPort 8080 -Profile Private -Action Allow
Set-NetFirewallRule -DisplayName 'Web 8080' -Enabled False
Set-NetFirewallRule -DisplayName 'Web 8080' -RemoteAddress 192.168.1.0/24
Set-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -Profile Private
Enable-NetFirewallRule -DisplayName 'Web 8080'
Enable-NetFirewallRule -DisplayGroup 'Remote Desktop'
Enable-NetFirewallRule -Name 'OpenSSH-Server-In-TCP'
Disable-NetFirewallRule -DisplayName 'Web 8080'
Disable-NetFirewallRule -DisplayGroup 'Remote Desktop'
Disable-NetFirewallRule -Name 'OpenSSH-Server-In-TCP'
Remove-NetFirewallRule -DisplayName 'Web 8080'
Remove-NetFirewallRule -Name 'OpenSSH-Server-In-TCP'
Copy-NetFirewallRule -DisplayName 'Web 8080' -NewName Web8080-2
Copy-NetFirewallRule -Name Web8080 -NewName Web8080-2
Rename-NetFirewallRule -DisplayName 'Web 8080' -NewName Web8080
Rename-NetFirewallRule -Name Web8080 -NewName Web8080-old
Show-NetFirewallRule
Get-NetFirewallProfile
Get-NetFirewallProfile -Name Public
Set-NetFirewallProfile -Name Public -Enabled True
Set-NetFirewallProfile -Name Public -DefaultInboundAction Block
Set-NetFirewallProfile -All -Enabled True
@Get-NetFirewallPortFilter Get-NetFirewallRule -DisplayName 'Web 8080' | Get-NetFirewallPortFilter
Get-NetFirewallPortFilter -Protocol TCP
@Get-NetFirewallAddressFilter Get-NetFirewallRule -DisplayName 'Web 8080' | Get-NetFirewallAddressFilter
Get-NetFirewallAddressFilter -AssociatedNetFirewallRule $rule
Get-NetFirewallApplicationFilter -Program C:\\app\\myapp.exe
@Get-NetFirewallApplicationFilter Get-NetFirewallRule -DisplayName 'App' | Get-NetFirewallApplicationFilter
Get-NetFirewallServiceFilter -Service Spooler
@Get-NetFirewallInterfaceFilter Get-NetFirewallRule -DisplayName 'Web 8080' | Get-NetFirewallInterfaceFilter
@Set-NetFirewallAddressFilter Get-NetFirewallRule -DisplayName 'Web 8080' | Get-NetFirewallAddressFilter | Set-NetFirewallAddressFilter -RemoteAddress 192.168.1.0/24
@Set-NetFirewallPortFilter Get-NetFirewallRule -DisplayName 'Web 8080' | Get-NetFirewallPortFilter | Set-NetFirewallPortFilter -LocalPort 8081
@Set-NetFirewallPortFilter Get-NetFirewallRule -DisplayName 'Web 8080' | Get-NetFirewallPortFilter | Set-NetFirewallPortFilter -RemotePort Any
@Set-NetFirewallApplicationFilter Get-NetFirewallRule -DisplayName 'App' | Get-NetFirewallApplicationFilter | Set-NetFirewallApplicationFilter -Program C:\\app\\myapp2.exe
Get-SmbShare
Get-SmbShare -Name public
New-SmbShare -Name public -Path C:\\public
New-SmbShare -Name public -Path C:\\public -ReadAccess Everyone
New-SmbShare -Name public -Path C:\\public -FullAccess Administrators
New-SmbShare -Name public -Path C:\\public -ChangeAccess 'EXAMPLE\\sales'
Set-SmbShare -Name public -Description '全員用'
Set-SmbShare -Name public -FolderEnumerationMode AccessBased
Remove-SmbShare -Name public
Remove-SmbShare -Name public -Force
Get-SmbSession
Close-SmbSession -ClientUserName 'EXAMPLE\\taro'
Close-SmbSession -ClientComputerName 192.168.1.20
Get-SmbOpenFile
@Close-SmbOpenFile Get-SmbOpenFile | Where-Object Path -Like *.xlsx | Close-SmbOpenFile
Close-SmbOpenFile -FileId 4415226380557
Get-SmbMapping
New-SmbMapping -LocalPath Z: -RemotePath \\\\server01\\share
New-SmbMapping -LocalPath Z: -RemotePath \\\\server01\\share -Persistent $true
Remove-SmbMapping -LocalPath Z:
Remove-SmbMapping -RemotePath \\\\server01\\share
Get-SmbGlobalMapping
Get-SmbGlobalMapping -LocalPath Z:
Get-SmbGlobalMapping -RemotePath \\\\server01\\share
New-SmbGlobalMapping -LocalPath Z: -RemotePath \\\\server01\\share -Credential $cred
Remove-SmbGlobalMapping -LocalPath Z:
Remove-SmbGlobalMapping -RemotePath \\\\server01\\share
Get-SmbConnection
Get-SmbConnection -ServerName server01
Get-SmbShareAccess -Name public
Grant-SmbShareAccess -Name public -AccountName 'EXAMPLE\\sales' -AccessRight Read
Revoke-SmbShareAccess -Name public -AccountName Everyone
Block-SmbShareAccess -Name public -AccountName 'EXAMPLE\\guest'
Unblock-SmbShareAccess -Name public -AccountName 'EXAMPLE\\guest'
Get-SmbServerConfiguration
Set-SmbServerConfiguration -EnableSMB1Protocol $false
Set-SmbServerConfiguration -EncryptData $true
Get-SmbClientConfiguration
Set-SmbClientConfiguration -RequireSecuritySignature $true
Get-SmbMultichannelConnection
Get-SmbServerNetworkInterface
Get-SmbClientNetworkInterface
Send-MailMessage -From a@example.com -To b@example.com -Subject '報告' -Body '終わりました' -SmtpServer smtp.example.com
Send-MailMessage -From a@example.com -To b@example.com -Subject '報告' -SmtpServer smtp.example.com -Attachments .\\report.xlsx
Send-MailMessage -From a@example.com -To b@example.com -Subject '報告' -SmtpServer smtp.example.com -Encoding UTF8
Send-MailMessage -From a@example.com -To b@example.com -Subject '報告' -SmtpServer smtp.example.com -Port 587 -UseSsl -Credential $cred
Send-MailMessage -From a@example.com -To b@example.com -Cc c@example.com -Subject '報告' -SmtpServer smtp.example.com
Get-VpnConnection
Get-VpnConnection -Name office
Get-VpnConnection -AllUserConnection
Add-VpnConnection -Name office -ServerAddress vpn.example.com
Add-VpnConnection -Name office -ServerAddress vpn.example.com -TunnelType Ikev2
Add-VpnConnection -Name office -ServerAddress vpn.example.com -SplitTunneling
Set-VpnConnection -Name office -ServerAddress vpn2.example.com
Set-VpnConnection -Name office -SplitTunneling $true
Remove-VpnConnection -Name office
Remove-VpnConnection -Name office -Force
Add-VpnConnectionRoute -ConnectionName office -DestinationPrefix 10.0.0.0/8
Remove-VpnConnectionRoute -ConnectionName office -DestinationPrefix 10.0.0.0/8
Get-VpnConnectionTrigger -ConnectionName office
Add-VpnConnectionTriggerApplication -ConnectionName office -ApplicationID C:\\app\\myapp.exe
Remove-VpnConnectionTriggerApplication -ConnectionName office -ApplicationID C:\\app\\myapp.exe
# ユーザーと権限
Get-LocalUser
Get-LocalUser -Name taro
Get-LocalUser -SID S-1-5-21-1004336348-1177238915-682003330-1001
New-LocalUser -Name taro -Password $password
New-LocalUser -Name kiosk -NoPassword
New-LocalUser -Name taro -Password $password -FullName '山田 太郎'
New-LocalUser -Name taro -Password $password -Description '営業'
New-LocalUser -Name taro -Password $password -PasswordNeverExpires
New-LocalUser -Name taro -Password $password -AccountExpires 2026-12-31
Set-LocalUser -Name taro -Password $password
Set-LocalUser -Name taro -FullName '山田 太郎'
Set-LocalUser -Name taro -Description '営業'
Set-LocalUser -Name taro -PasswordNeverExpires $true
Remove-LocalUser -Name taro
Enable-LocalUser -Name taro
Disable-LocalUser -Name taro
Rename-LocalUser -Name taro -NewName jiro
Get-LocalGroup
Get-LocalGroup -Name Administrators
Get-LocalGroup -SID S-1-5-32-544
New-LocalGroup -Name dev
New-LocalGroup -Name dev -Description '開発'
Set-LocalGroup -Name dev -Description '開発'
Rename-LocalGroup -Name dev -NewName developers
Remove-LocalGroup -Name dev
Get-LocalGroupMember -Group Administrators
Get-LocalGroupMember -Name Administrators
Get-LocalGroupMember -Group Administrators -Member 'PC\\taro'
Get-LocalGroupMember -SID S-1-5-32-544
Add-LocalGroupMember -Group Administrators -Member 'EXAMPLE\\taro'
Add-LocalGroupMember -Name Administrators -Member 'EXAMPLE\\taro'
Add-LocalGroupMember -SID S-1-5-32-544 -Member 'EXAMPLE\\taro'
Remove-LocalGroupMember -Group Administrators -Member 'EXAMPLE\\taro'
Remove-LocalGroupMember -Name Administrators -Member 'EXAMPLE\\taro'
Remove-LocalGroupMember -SID S-1-5-32-544 -Member 'EXAMPLE\\taro'
Get-Acl -Path C:\\work
Get-Acl -LiteralPath 'C:\\work\\[old]'
Get-Acl -Path C:\\work -Audit
Set-Acl -Path C:\\work\\b -AclObject (Get-Acl C:\\work\\a)
Set-Acl -LiteralPath 'C:\\work\\[old]' -AclObject (Get-Acl C:\\work\\a)
Get-Credential
Get-Credential -Credential 'EXAMPLE\\taro'
Get-Credential -UserName 'EXAMPLE\\taro' -Message 'パスワードを入れてください'
Get-ExecutionPolicy
Get-ExecutionPolicy -List
Get-ExecutionPolicy -Scope CurrentUser
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process -Force
Get-AuthenticodeSignature -FilePath .\\setup.exe
Get-AuthenticodeSignature -LiteralPath '.\\[old].ps1'
Get-AuthenticodeSignature -SourcePathOrExtension .ps1 -Content $bytes
Set-AuthenticodeSignature -FilePath .\\tool.ps1 -Certificate $cert
Set-AuthenticodeSignature -LiteralPath '.\\[old].ps1' -Certificate $cert
Set-AuthenticodeSignature -FilePath .\\tool.ps1 -Certificate $cert -TimestampServer http://timestamp.digicert.com
New-SelfSignedCertificate -DnsName localhost
New-SelfSignedCertificate -DnsName localhost -CertStoreLocation Cert:\\CurrentUser\\My
New-SelfSignedCertificate -Subject 'CN=Test' -Type CodeSigningCert
New-SelfSignedCertificate -DnsName localhost -NotAfter 2030-01-01
Import-Certificate -FilePath .\\ca.cer -CertStoreLocation Cert:\\LocalMachine\\Root
Export-Certificate -Cert $cert -FilePath .\\cert.cer
Export-Certificate -Cert $cert -FilePath .\\cert.p7b -Type P7B
Import-PfxCertificate -FilePath .\\cert.pfx -CertStoreLocation Cert:\\CurrentUser\\My -Password $password
Import-PfxCertificate -FilePath .\\cert.pfx -CertStoreLocation Cert:\\CurrentUser\\My
Import-PfxCertificate -FilePath .\\cert.pfx -CertStoreLocation Cert:\\CurrentUser\\My -Exportable
Export-PfxCertificate -Cert $cert -FilePath .\\cert.pfx -Password $password
Export-PfxCertificate -PFXData $pfx -FilePath .\\cert.pfx -Password $password
Get-PfxCertificate -FilePath .\\cert.pfx
Get-PfxCertificate -LiteralPath '.\\[old].pfx'
Get-PfxData -FilePath .\\cert.pfx -Password $password
Protect-CmsMessage -To .\\cert.cer -Content '秘密の文'
Protect-CmsMessage -To .\\cert.cer -Path .\\memo.txt
Protect-CmsMessage -To .\\cert.cer -LiteralPath '.\\[old].txt'
Protect-CmsMessage -To .\\cert.cer -Path .\\memo.txt -OutFile .\\memo.cms
Unprotect-CmsMessage -Path .\\memo.cms
Unprotect-CmsMessage -Content $text
Unprotect-CmsMessage -LiteralPath '.\\[old].cms'
Get-CmsMessage -Path .\\memo.cms
Get-CmsMessage -Content $text
Get-CmsMessage -LiteralPath '.\\[old].cms'
New-FileCatalog -Path C:\\app -CatalogFilePath .\\app.cat
New-FileCatalog -Path C:\\app -CatalogFilePath .\\app.cat -CatalogVersion 2.0
Test-FileCatalog -Path C:\\app -CatalogFilePath .\\app.cat
Test-FileCatalog -Path C:\\app -CatalogFilePath .\\app.cat -Detailed
Add-MpPreference -ExclusionPath C:\\work\\build
Add-MpPreference -ExclusionExtension .log
Add-MpPreference -ExclusionProcess C:\\app\\myapp.exe
Remove-MpPreference -ExclusionPath C:\\work\\build
Get-Tpm
Clear-Tpm
Initialize-Tpm
Unblock-Tpm
Enable-TpmAutoProvisioning
Disable-TpmAutoProvisioning
Disable-TpmAutoProvisioning -OnlyForNextRestart
Confirm-SecureBootUEFI
Get-SecureBootPolicy
Get-SecureBootUEFI -Name db
Get-SecureBootUEFI -Name db -OutputFilePath .\\db.bin
Test-Certificate -Cert $cert
Test-Certificate -Cert $cert -DNSName example.com
Test-Certificate -Cert $cert -Policy SSL
Get-Certificate -Template WebServer -DnsName web01.example.local -CertStoreLocation Cert:\\LocalMachine\\My
# 会社のユーザーとパソコン
Get-ADUser -Identity taro
Get-ADUser -Filter *
Get-ADUser -Filter 'Enabled -eq $false'
Get-ADUser -Identity taro -Properties *
Get-ADUser -Identity taro -Properties Department, Title
Get-ADUser -Filter * -SearchBase 'OU=Sales,DC=example,DC=local'
Get-ADUser -LDAPFilter '(mail=*)'
Get-ADUser -Filter * -SearchBase 'OU=Sales,DC=example,DC=local' -SearchScope OneLevel
Get-ADUser -Identity taro -Server dc01
New-ADUser -Name taro
New-ADUser -Name taro -SamAccountName taro -AccountPassword $password -Enabled $true
New-ADUser -Name taro -Path 'OU=Sales,DC=example,DC=local'
New-ADUser -Name taro -Department '営業' -Title '主任'
Set-ADUser -Identity taro -Department '営業'
Set-ADUser -Identity taro -Title '主任'
Set-ADUser -Identity taro -Replace @{ extensionAttribute1 = 'a' }
Set-ADUser -Identity taro -Clear telephoneNumber
Set-ADUser -Identity taro -ChangePasswordAtLogon $true
Remove-ADUser -Identity taro
Remove-ADUser -Identity taro -WhatIf
Get-ADGroup -Identity sales
Get-ADGroup -Filter "Name -like 'sales*'"
Get-ADGroup -Identity sales -Properties *
Get-ADGroup -LDAPFilter '(name=sales*)'
Get-ADGroupMember -Identity sales
Get-ADGroupMember -Identity sales -Recursive
Get-ADPrincipalGroupMembership -Identity taro
Add-ADGroupMember -Identity sales -Members taro, hanako
Remove-ADGroupMember -Identity sales -Members taro
New-ADGroup -Name sales -GroupScope Global
New-ADGroup -Name sales -GroupScope Global -Path 'OU=Groups,DC=example,DC=local'
Remove-ADGroup -Identity sales
Get-ADComputer -Identity PC-01
Get-ADComputer -Filter *
Get-ADComputer -Identity PC-01 -Properties LastLogonDate
Get-ADComputer -Filter * -SearchBase 'OU=PC,DC=example,DC=local'
Get-ADComputer -LDAPFilter '(operatingSystem=*Server*)'
Remove-ADComputer -Identity PC-01
Get-ADOrganizationalUnit -Filter *
Get-ADOrganizationalUnit -Identity 'OU=Sales,DC=example,DC=local'
Get-ADOrganizationalUnit -LDAPFilter '(name=Sales)'
Get-ADObject -Filter "Name -like 'sales*'"
Get-ADObject -Identity 'CN=taro,OU=Sales,DC=example,DC=local'
Get-ADObject -Filter 'isDeleted -eq $true' -IncludeDeletedObjects
Get-ADObject -LDAPFilter '(objectClass=contact)'
Move-ADObject -Identity 'CN=taro,OU=Sales,DC=example,DC=local' -TargetPath 'OU=Dev,DC=example,DC=local'
Get-ADDomain
Get-ADDomain -Identity example.local
Search-ADAccount -LockedOut
Search-ADAccount -AccountDisabled
Search-ADAccount -AccountDisabled -UsersOnly
Search-ADAccount -AccountDisabled -ComputersOnly
Search-ADAccount -AccountExpired
Search-ADAccount -AccountExpiring -TimeSpan 30.00:00:00
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00
Search-ADAccount -PasswordExpired
Search-ADAccount -PasswordNeverExpires
Enable-ADAccount -Identity taro
Disable-ADAccount -Identity taro
Unlock-ADAccount -Identity taro
Set-ADAccountPassword -Identity taro -NewPassword $password -Reset
Set-ADAccountPassword -Identity taro -OldPassword $old -NewPassword $new
# ディスク
Get-Volume
Get-Volume -DriveLetter C
Get-Disk
Get-Disk -Number 1
Get-Partition
Get-Partition -DiskNumber 1
Get-Partition -DriveLetter C
Get-Partition -DiskNumber 1 -PartitionNumber 2
Get-PhysicalDisk
Get-PhysicalDisk -FriendlyName '*SSD*'
New-Partition -DiskNumber 1 -UseMaximumSize -AssignDriveLetter
New-Partition -DiskNumber 1 -Size 100GB -DriveLetter E
Remove-Partition -DriveLetter E
Remove-Partition -DiskNumber 1 -PartitionNumber 2
Resize-Partition -DriveLetter E -Size 50GB
Resize-Partition -DiskNumber 1 -PartitionNumber 2 -Size 50GB
Set-Partition -DriveLetter E -NewDriveLetter F
Set-Partition -DiskNumber 1 -PartitionNumber 2 -NewDriveLetter F
Get-PartitionSupportedSize -DriveLetter E
Get-PartitionSupportedSize -DiskNumber 1 -PartitionNumber 2
Add-PartitionAccessPath -DiskNumber 1 -PartitionNumber 2 -AccessPath C:\\mount\\data
Add-PartitionAccessPath -DiskNumber 1 -PartitionNumber 2 -AssignDriveLetter
Remove-PartitionAccessPath -DiskNumber 1 -PartitionNumber 2 -AccessPath C:\\mount\\data
Format-Volume -DriveLetter E -FileSystem NTFS
Format-Volume -DriveLetter E -FileSystem NTFS -NewFileSystemLabel DATA
Format-Volume -DriveLetter E -FileSystem NTFS -Full
Format-Volume -FileSystemLabel OLD -FileSystem NTFS
Initialize-Disk -Number 1
Initialize-Disk -Number 1 -PartitionStyle GPT
Clear-Disk -Number 1 -RemoveData
Clear-Disk -Number 1 -RemoveData -RemoveOEM
Set-Disk -Number 1 -IsOffline $false
Set-Disk -Number 1 -IsReadOnly $false
Update-Disk -Number 1
Set-Volume -DriveLetter E -NewFileSystemLabel DATA
Set-Volume -FileSystemLabel OLD -NewFileSystemLabel DATA
Repair-Volume -DriveLetter C -Scan
Repair-Volume -DriveLetter C -SpotFix
Repair-Volume -DriveLetter E -OfflineScanAndFix
Optimize-Volume -DriveLetter C
Optimize-Volume -DriveLetter C -ReTrim
Optimize-Volume -DriveLetter D -Defrag
Optimize-Volume -DriveLetter D -Analyze
Debug-Volume -DriveLetter C
Write-VolumeCache -DriveLetter C
Get-SupportedFileSystems -DriveLetter E
Get-SupportedClusterSizes -DriveLetter E -FileSystem NTFS
New-Volume -DiskNumber 1 -FriendlyName DATA
New-Volume -DiskNumber 1 -FriendlyName DATA -DriveLetter E -FileSystem NTFS
New-Volume -StoragePoolFriendlyName Pool1 -FriendlyName DATA -Size 100GB
Mount-DiskImage -ImagePath C:\\iso\\win.iso
Mount-DiskImage -ImagePath C:\\vhd\\data.vhdx -Access ReadOnly
Dismount-DiskImage -ImagePath C:\\iso\\win.iso
Get-DiskImage -ImagePath C:\\iso\\win.iso
Get-DiskImage -DevicePath \\\\.\\CDROM1
Dismount-DiskImage -DevicePath \\\\.\\CDROM1
Clear-RecycleBin
Clear-RecycleBin -DriveLetter D
Clear-RecycleBin -Force
Get-BitLockerVolume
Get-BitLockerVolume -MountPoint C:
Enable-BitLocker -MountPoint C: -EncryptionMethod XtsAes256 -RecoveryPasswordProtector
Enable-BitLocker -MountPoint D: -PasswordProtector -Password $password
Enable-BitLocker -MountPoint C: -UsedSpaceOnly -TpmProtector
Disable-BitLocker -MountPoint D:
Suspend-BitLocker -MountPoint C:
Suspend-BitLocker -MountPoint C: -RebootCount 1
Resume-BitLocker -MountPoint C:
Lock-BitLocker -MountPoint D:
Lock-BitLocker -MountPoint D: -ForceDismount
Unlock-BitLocker -MountPoint D: -Password $password
Unlock-BitLocker -MountPoint D: -RecoveryPassword $recovery
Add-BitLockerKeyProtector -MountPoint C: -RecoveryPasswordProtector
Remove-BitLockerKeyProtector -MountPoint C: -KeyProtectorId $id
Backup-BitLockerKeyProtector -MountPoint C: -KeyProtectorId $id
BackupToAAD-BitLockerKeyProtector -MountPoint C: -KeyProtectorId $id
Enable-BitLockerAutoUnlock -MountPoint D:
Disable-BitLockerAutoUnlock -MountPoint D:
Clear-BitLockerAutoUnlock
@Get-StorageReliabilityCounter Get-PhysicalDisk | Get-StorageReliabilityCounter
Get-StorageReliabilityCounter -PhysicalDisk $disk
@Reset-StorageReliabilityCounter Get-PhysicalDisk | Reset-StorageReliabilityCounter
Reset-StorageReliabilityCounter -PhysicalDisk $disk
Get-StorageJob
Get-StorageJob -Name Repair
Update-HostStorageCache
Get-StorageSubSystem
Get-StorageSubSystem -FriendlyName 'Windows Storage*'
Get-StoragePool
Get-StoragePool -FriendlyName Pool1
New-StoragePool -FriendlyName Pool1 -StorageSubSystemFriendlyName 'Windows Storage*' -PhysicalDisks $disks
Remove-StoragePool -FriendlyName Pool1
Optimize-StoragePool -FriendlyName Pool1
Add-PhysicalDisk -StoragePoolFriendlyName Pool1 -PhysicalDisks $disks
Remove-PhysicalDisk -StoragePoolFriendlyName Pool1 -PhysicalDisks $disks
Set-PhysicalDisk -FriendlyName Disk1 -Usage Retired
Set-PhysicalDisk -FriendlyName Disk1 -MediaType SSD
Reset-PhysicalDisk -FriendlyName Disk1
Enable-PhysicalDiskIdentification -FriendlyName Disk1
Disable-PhysicalDiskIdentification -FriendlyName Disk1
Get-VirtualDisk
Get-VirtualDisk -FriendlyName VDisk1
New-VirtualDisk -StoragePoolFriendlyName Pool1 -FriendlyName VDisk1 -Size 500GB
New-VirtualDisk -StoragePoolFriendlyName Pool1 -FriendlyName VDisk1 -Size 500GB -ResiliencySettingName Mirror
Remove-VirtualDisk -FriendlyName VDisk1
Resize-VirtualDisk -FriendlyName VDisk1 -Size 1TB
Repair-VirtualDisk -FriendlyName VDisk1
Connect-VirtualDisk -FriendlyName VDisk1
Disconnect-VirtualDisk -FriendlyName VDisk1
# タスクとジョブ
Get-ScheduledTask
Get-ScheduledTask -TaskName backup
Get-ScheduledTask -TaskPath '\\Microsoft\\Windows\\Defrag\\'
Get-ScheduledTaskInfo -TaskName backup
Register-ScheduledTask -TaskName backup -Action $action -Trigger $trigger
Register-ScheduledTask -TaskName backup -Action $action -Trigger $trigger -User SYSTEM
Register-ScheduledTask -TaskName backup -Action $action -Trigger $trigger -RunLevel Highest
Register-ScheduledTask -TaskName backup -Action $action -Trigger $trigger -Description '毎日のバックアップ'
Register-ScheduledTask -TaskName backup -Action $action -Trigger $trigger -Force
Register-ScheduledTask -TaskName backup -Xml (Get-Content .\\backup.xml -Raw)
Register-ScheduledTask -TaskName backup -InputObject $task
Unregister-ScheduledTask -TaskName backup
Unregister-ScheduledTask -TaskName backup -Confirm:$false
Start-ScheduledTask -TaskName backup
Stop-ScheduledTask -TaskName backup
Enable-ScheduledTask -TaskName backup
Disable-ScheduledTask -TaskName backup
Set-ScheduledTask -TaskName backup -Trigger $trigger
Set-ScheduledTask -TaskName backup -Action $action
Export-ScheduledTask -TaskName backup
New-ScheduledTask -Action $action -Trigger $trigger
New-ScheduledTaskAction -Execute notepad.exe
New-ScheduledTaskAction -Execute powershell.exe -Argument '-File C:\\work\\backup.ps1'
New-ScheduledTaskAction -Execute C:\\app\\myapp.exe -WorkingDirectory C:\\app
New-ScheduledTaskTrigger -Daily -At 9:00
New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 9:00
New-ScheduledTaskTrigger -Once -At '2026-01-31 09:00'
New-ScheduledTaskTrigger -AtLogOn
New-ScheduledTaskTrigger -AtStartup
New-ScheduledTaskTrigger -Once -At 9:00 -RepetitionInterval 01:00:00
New-ScheduledTaskTrigger -Daily -DaysInterval 3 -At 9:00
New-ScheduledTaskPrincipal -UserId SYSTEM -RunLevel Highest
New-ScheduledTaskPrincipal -GroupId Administrators
New-ScheduledTaskSettingsSet -StartWhenAvailable
New-ScheduledTaskSettingsSet -ExecutionTimeLimit 01:00:00
New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries
Start-Job { Get-ChildItem C:\\work -Recurse }
Start-Job -ScriptBlock { Get-ChildItem C:\\work -Recurse } -Name list
Start-Job -FilePath .\\backup.ps1
Start-Job -LiteralPath '.\\[old].ps1'
Start-Job -ScriptBlock { param($x) Get-ChildItem $x } -ArgumentList C:\\work
Start-Job -DefinitionName backup
Start-ThreadJob -ScriptBlock { Start-Sleep 5; 'done' }
Start-ThreadJob -FilePath .\\backup.ps1
Start-ThreadJob -ScriptBlock { Start-Sleep 5 } -Name wait
Start-ThreadJob -ScriptBlock { Start-Sleep 5 } -ThrottleLimit 3
Get-Job
Get-Job -Name list
Get-Job -Id 1
Get-Job -State Running
Receive-Job -Name list
Receive-Job -Id 1
Receive-Job -Job $job
Receive-Job -Name list -Keep
Receive-Job -Name list -Wait
Receive-Job -Name list -Wait -AutoRemoveJob
Wait-Job -Name list
Wait-Job -Id 1
Wait-Job -Job $job
Wait-Job -Job $jobs -Any
Wait-Job -Name list -Timeout 60
Wait-Job -State Running
Stop-Job -Name list
Stop-Job -Id 1
Stop-Job -Job $job
Stop-Job -State Running
Remove-Job -Name list
Remove-Job -Id 1
Remove-Job -Job $job
Remove-Job -Name list -Force
Remove-Job -State Completed
Debug-Job -Name list
Debug-Job -Id 1
Debug-Job -Job $job
Suspend-Job -Name flow
Suspend-Job -Id 1
Suspend-Job -Job $job
Suspend-Job -State Running
Resume-Job -Name flow
Resume-Job -Id 1
Resume-Job -Job $job
Resume-Job -State Suspended
Register-ScheduledJob -Name backup -ScriptBlock { Copy-Item C:\\work D:\\backup -Recurse } -Trigger $trigger
Register-ScheduledJob -Name backup -FilePath C:\\work\\backup.ps1 -Trigger $trigger
Get-ScheduledJob
Get-ScheduledJob -Name backup
Get-ScheduledJob -Id 1
Set-ScheduledJob -InputObject $scheduled -Name backup2
Set-ScheduledJob -InputObject $scheduled -ClearExecutionHistory
Unregister-ScheduledJob -Name backup
Unregister-ScheduledJob -Id 1
Enable-ScheduledJob -Name backup
Enable-ScheduledJob -Id 1
Disable-ScheduledJob -Name backup
Disable-ScheduledJob -Id 1
Get-ScheduledJobOption -Name backup
Get-ScheduledJobOption -Id 1
@Set-ScheduledJobOption Get-ScheduledJobOption -Name backup | Set-ScheduledJobOption -WakeToRun
New-ScheduledJobOption -RunElevated
New-ScheduledJobOption -WakeToRun
New-JobTrigger -Daily -At 9:00
New-JobTrigger -Weekly -DaysOfWeek Monday -At 9:00
New-JobTrigger -Once -At '2026-01-31 09:00'
New-JobTrigger -AtLogOn
New-JobTrigger -AtStartup
Get-JobTrigger -Name backup
Get-JobTrigger -Id 1
Add-JobTrigger -Name backup -Trigger $trigger
Add-JobTrigger -Id 1 -Trigger $trigger
@Set-JobTrigger Get-JobTrigger -Name backup | Set-JobTrigger -At 10:00
Remove-JobTrigger -Name backup
Remove-JobTrigger -Id 1
@Enable-JobTrigger Get-JobTrigger -Name backup | Enable-JobTrigger
@Disable-JobTrigger Get-JobTrigger -Name backup | Disable-JobTrigger
# 別のパソコンで動かす
Invoke-Command -ComputerName server01 -ScriptBlock { Get-Service }
Invoke-Command -ComputerName server01, server02 -ScriptBlock { hostname }
Invoke-Command -ComputerName server01 -FilePath .\\check.ps1
Invoke-Command -Session $session -ScriptBlock { Get-Service }
Invoke-Command -ComputerName server01 -ScriptBlock { Get-Service } -Credential $cred
Invoke-Command -ComputerName server01 -ScriptBlock { Get-ChildItem C:\\ -Recurse } -AsJob
Invoke-Command -ComputerName server01 -ScriptBlock { param($x) Get-Service $x } -ArgumentList Spooler
Invoke-Command -HostName server01 -UserName taro -ScriptBlock { Get-Process }
Invoke-Command -VMName vm01 -Credential $cred -ScriptBlock { Get-Service }
Invoke-Command -ContainerId $id -ScriptBlock { Get-Process }
Invoke-Command -ScriptBlock { Get-Date }
Invoke-Command -ComputerName server01 -ScriptBlock { Get-Service } -ThrottleLimit 5
Enter-PSSession -ComputerName server01
Enter-PSSession -ComputerName server01 -Credential $cred
Enter-PSSession -Session $session
Enter-PSSession -Id 1
Enter-PSSession -HostName server01 -UserName taro
Enter-PSSession -VMName vm01 -Credential $cred
Enter-PSSession -ContainerId $id
Exit-PSSession
New-PSSession -ComputerName server01
New-PSSession -ComputerName server01 -Credential $cred
New-PSSession -ComputerName server01 -Name work
New-PSSession -UseWindowsPowerShell
New-PSSession -HostName server01 -UserName taro
New-PSSession -VMName vm01 -Credential $cred
New-PSSession -ContainerId $id
New-PSSession -ConfigurationName Microsoft.Exchange -ConnectionUri https://mail.example.com/PowerShell/
Get-PSSession
Get-PSSession -ComputerName server01
Get-PSSession -Name work
Get-PSSession -Id 1
Remove-PSSession -Session $session
Remove-PSSession -Id 1
Remove-PSSession -Name work
Remove-PSSession -ComputerName server01
Disconnect-PSSession -Name work
Disconnect-PSSession -Id 1
Disconnect-PSSession -Session $session
Connect-PSSession -ComputerName server01
Connect-PSSession -Name work
Connect-PSSession -Id 1
Connect-PSSession -Session $session
Receive-PSSession -Session $session
Receive-PSSession -Name work
Receive-PSSession -Id 1
Receive-PSSession -ComputerName server01 -Name work
Export-PSSession -Session $session -OutputModule server01
Import-PSSession -Session $session
Import-PSSession -Session $session -Prefix Remote
Import-PSSession -Session $session -Module ActiveDirectory
Enable-PSRemoting
Enable-PSRemoting -Force
Enable-PSRemoting -SkipNetworkProfileCheck
Disable-PSRemoting
Disable-PSRemoting -Force
New-PSSessionOption -IdleTimeout 3600000
New-PSSessionOption -SkipCACheck -SkipCNCheck
New-PSTransportOption -MaxIdleTimeoutSec 3600
Test-WSMan
Test-WSMan -ComputerName server01
Test-WSMan -ComputerName server01 -UseSSL
Connect-WSMan -ComputerName server01
Connect-WSMan -ConnectionURI http://server01:5985/wsman
Disconnect-WSMan -ComputerName server01
Get-WSManInstance -ResourceURI winrm/config
Get-WSManInstance -ResourceURI winrm/config/listener -Enumerate
Get-WSManInstance -ResourceURI winrm/config -ComputerName server01
Set-WSManInstance -ResourceURI winrm/config -ValueSet @{ MaxTimeoutms = '120000' }
Set-WSManInstance -ResourceURI winrm/config -ComputerName server01 -ValueSet @{ MaxTimeoutms = '120000' }
New-WSManInstance -ResourceURI winrm/config/listener -SelectorSet @{ Transport = 'HTTPS'; Address = '*' } -ValueSet @{ CertificateThumbprint = $thumb }
Remove-WSManInstance -ResourceURI winrm/config/listener -SelectorSet @{ Transport = 'HTTPS'; Address = '*' }
Remove-WSManInstance -ResourceURI winrm/config/listener -SelectorSet @{ Transport = 'HTTPS'; Address = '*' } -ComputerName server01
Invoke-WSManAction -Action StartService -ResourceURI wmicimv2/Win32_Service -SelectorSet @{ Name = 'Spooler' }
Invoke-WSManAction -Action StartService -ResourceURI wmicimv2/Win32_Service -SelectorSet @{ Name = 'Spooler' } -ComputerName server01
New-WSManSessionOption -OperationTimeout 60000
Set-WSManQuickConfig
Set-WSManQuickConfig -UseSSL
Get-WSManCredSSP
Enable-WSManCredSSP -Role Client -DelegateComputer *.example.local
Enable-WSManCredSSP -Role Server
Disable-WSManCredSSP -Role Client
Get-PSSessionConfiguration
Get-PSSessionConfiguration -Name Microsoft.PowerShell
Register-PSSessionConfiguration -Name support -Path .\\support.pssc
Register-PSSessionConfiguration -Name support -StartupScript C:\\work\\start.ps1
Set-PSSessionConfiguration -Name support -Path .\\support.pssc
Set-PSSessionConfiguration -Name support -ShowSecurityDescriptorUI
Unregister-PSSessionConfiguration -Name support
Enable-PSSessionConfiguration -Name support
Disable-PSSessionConfiguration -Name support
New-PSSessionConfigurationFile -Path .\\support.pssc
New-PSSessionConfigurationFile -Path .\\support.pssc -SessionType RestrictedRemoteServer
Test-PSSessionConfigurationFile -Path .\\support.pssc
Get-PSSessionCapability -ConfigurationName support -Username 'EXAMPLE\\taro'
New-PSRoleCapabilityFile -Path .\\support.psrc
New-PSRoleCapabilityFile -Path .\\support.psrc -VisibleCmdlets Restart-Service
# アプリとモジュール
Find-Module -Name Pester
Find-Module -Name Az.* -Repository PSGallery
Find-Module -Name Pester -AllVersions
Find-Module -Tag json
Install-Module -Name Pester
Install-Module -Name Pester -Scope CurrentUser
Install-Module -Name Pester -RequiredVersion 5.5.0
Install-Module -Name Pester -MinimumVersion 5.0.0
Install-Module -Name Pester -Force
Install-Module -Name Pester -Repository PSGallery
Install-Module -Name Az -AllowClobber
Install-Module -Name Pester -SkipPublisherCheck
Update-Module
Update-Module -Name Pester
Update-Module -Name Pester -RequiredVersion 5.5.0
Uninstall-Module -Name Pester
Uninstall-Module -Name Pester -AllVersions
Uninstall-Module -Name Pester -RequiredVersion 5.5.0
Get-InstalledModule
Get-InstalledModule -Name Pester
Get-InstalledModule -Name Pester -AllVersions
Save-Module -Name Pester -Path C:\\modules
Save-Module -Name Pester -LiteralPath C:\\modules
Install-Script -Name Get-WindowsAutopilotInfo
Install-Script -Name Get-WindowsAutopilotInfo -Scope CurrentUser
Publish-Module -Path C:\\modules\\MyModule -NuGetApiKey $key
Publish-Module -Name MyModule -NuGetApiKey $key
Publish-Module -Path C:\\modules\\MyModule -Repository Local
Get-PSRepository
Get-PSRepository -Name PSGallery
Set-PSRepository -Name PSGallery -InstallationPolicy Trusted
Register-PSRepository -Name Local -SourceLocation \\\\server01\\modules
Register-PSRepository -Default
Unregister-PSRepository -Name Local
Install-PSResource -Name Pester
Install-PSResource -Name Pester -Version '[5.0, 6.0)'
Install-PSResource -Name Pester -Scope AllUsers
Install-PSResource -RequiredResourceFile .\\modules.psd1
Install-PSResource -RequiredResource @{ Pester = @{ version = '5.5.0' } }
Install-PSResource -Name Pester -Prerelease
Install-PSResource -Name Pester -TrustRepository
Install-PSResource -Name Pester -Reinstall
Find-PSResource -Name Pester
Find-PSResource -Name Pester -Version *
Find-PSResource -CommandName Invoke-Pester
Find-PSResource -DscResourceName WindowsFeature
Find-PSResource -Tag json
Update-PSResource
Update-PSResource -Name Pester
Uninstall-PSResource -Name Pester
Uninstall-PSResource -Name Pester -Version 5.5.0
Get-InstalledPSResource
Get-InstalledPSResource -Name Pester
Save-PSResource -Name Pester -Path C:\\modules
Publish-PSResource -Path C:\\modules\\MyModule -ApiKey $key
Publish-PSResource -Path C:\\modules\\MyModule -Repository Local
Publish-PSResource -NupkgPath .\\MyModule.1.0.0.nupkg -ApiKey $key
Compress-PSResource -Path C:\\modules\\MyModule -DestinationPath C:\\packages
Get-PSResourceRepository
Get-PSResourceRepository -Name PSGallery
Register-PSResourceRepository -Name Local -Uri C:\\packages
Register-PSResourceRepository -PSGallery
Register-PSResourceRepository -Name Local -Uri C:\\packages -Trusted
Set-PSResourceRepository -Name PSGallery -Trusted
Set-PSResourceRepository -Name Local -Priority 10
Unregister-PSResourceRepository -Name Local
Reset-PSResourceRepository
Import-PSGetRepository
Get-PSScriptFileInfo -Path .\\tool.ps1
New-PSScriptFileInfo -Path .\\tool.ps1 -Description '便利な道具'
Test-PSScriptFileInfo -Path .\\tool.ps1
Update-PSScriptFileInfo -Path .\\tool.ps1 -Version 1.1.0
Update-PSModuleManifest -Path .\\MyModule.psd1 -ModuleVersion 1.1.0
Get-Module
Get-Module -Name Pester
Get-Module -ListAvailable
Get-Module -ListAvailable -PSSession $session
Get-Module -ListAvailable -CimSession $cim
Get-Module -All
Import-Module -Name ActiveDirectory
Import-Module -Name .\\MyModule.psm1 -Force
Import-Module -Name ActiveDirectory -PSSession $session
Import-Module -Name AppLocker -UseWindowsPowerShell
Import-Module -Name Pester -MinimumVersion 5.0
Import-Module -Name Pester -RequiredVersion 5.5.0
Import-Module -Name ActiveDirectory -PassThru
Import-Module -Name MyModule -Prefix My
Import-Module -Name MyModule -Function Get-Thing
Import-Module -Assembly $assembly
Import-Module -FullyQualifiedName @{ ModuleName = 'Pester'; ModuleVersion = '5.0' }
Remove-Module -Name MyModule
Remove-Module -Name MyModule -Force
New-ModuleManifest -Path .\\MyModule.psd1
New-ModuleManifest -Path .\\MyModule.psd1 -RootModule MyModule.psm1
New-ModuleManifest -Path .\\MyModule.psd1 -ModuleVersion 1.0.0
Test-ModuleManifest -Path .\\MyModule.psd1
Update-ModuleManifest -Path .\\MyModule.psd1 -ModuleVersion 1.1.0
Get-Package
Get-Package -Name '*Chrome*'
Get-Package -ProviderName msi
Find-Package -Name Newtonsoft.Json
Find-Package -Name Newtonsoft.Json -AllVersions
Find-Package -Name Newtonsoft.Json -Source nuget.org
Install-Package -Name Newtonsoft.Json -Source nuget.org
Install-Package -Name Newtonsoft.Json -RequiredVersion 13.0.3
Uninstall-Package -Name Newtonsoft.Json
Save-Package -Name Newtonsoft.Json -Path .\\packages
Get-PackageSource
Get-PackageSource -Name nuget.org
Register-PackageSource -Name nuget.org -Location https://api.nuget.org/v3/index.json -ProviderName NuGet
Set-PackageSource -Name nuget.org -Trusted
Unregister-PackageSource -Source nuget.org
Install-PackageProvider -Name NuGet
Install-PackageProvider -Name NuGet -Force
Install-PackageProvider -Name NuGet -MinimumVersion 2.8.5.201
Get-PackageProvider
Get-PackageProvider -Name NuGet
Get-PackageProvider -ListAvailable
Find-PackageProvider
Find-PackageProvider -Name NuGet
Import-PackageProvider -Name NuGet
Find-Script -Name Get-WindowsAutopilotInfo
Update-Script -Name Get-WindowsAutopilotInfo
Get-InstalledScript
Get-InstalledScript -Name Get-WindowsAutopilotInfo
Uninstall-Script -Name Get-WindowsAutopilotInfo
Save-Script -Name Get-WindowsAutopilotInfo -Path C:\\scripts
Save-Script -Name Get-WindowsAutopilotInfo -LiteralPath C:\\scripts
Publish-Script -Path .\\tool.ps1 -NuGetApiKey $key
Publish-Script -LiteralPath .\\tool.ps1 -NuGetApiKey $key
New-ScriptFileInfo -Path .\\tool.ps1 -Description '便利な道具'
Update-ScriptFileInfo -Path .\\tool.ps1 -Version 1.1.0
Update-ScriptFileInfo -LiteralPath .\\tool.ps1 -Version 1.1.0
Test-ScriptFileInfo -Path .\\tool.ps1
Test-ScriptFileInfo -LiteralPath .\\tool.ps1
Find-Command -Name Invoke-Pester
Find-DscResource -Name xWebsite
Add-PSSnapin -Name Microsoft.Exchange.Management.PowerShell.SnapIn
Remove-PSSnapin -Name Microsoft.Exchange.Management.PowerShell.SnapIn
Get-AppxPackage
Get-AppxPackage -Name '*Calculator*'
Get-AppxPackage -AllUsers
Add-AppxPackage -Path .\\app.msix
Add-AppxPackage -Path .\\app.msix -DependencyPath .\\lib.appx
Add-AppxPackage -Path .\\AppxManifest.xml -Register
Add-AppxPackage -MainPackage $package.PackageFamilyName -RegisterByFamilyName
Remove-AppxPackage -Package $package.PackageFullName
Remove-AppxPackage -Package $package.PackageFullName -AllUsers
@Remove-AppxPackage Get-AppxPackage '*Solitaire*' | Remove-AppxPackage
Get-AppxPackageManifest -Package $package.PackageFullName
Get-AppxLastError
Get-AppxLog
Get-AppxLog -All
Move-AppxPackage -Package $package.PackageFullName -Volume D:\\
Get-AppxVolume
Get-AppxVolume -Path D:\\
Get-AppxDefaultVolume
Set-AppxDefaultVolume -Volume D:\\
Get-AppxProvisionedPackage -Online
Get-AppxProvisionedPackage -Path C:\\mount
Add-AppxProvisionedPackage -Online -PackagePath .\\app.msix -SkipLicense
Add-AppxProvisionedPackage -Path C:\\mount -PackagePath .\\app.msix -SkipLicense
Remove-AppxProvisionedPackage -Online -PackageName $package.PackageName
Remove-AppxProvisionedPackage -Online -PackageName $package.PackageName -AllUsers
Remove-AppxProvisionedPackage -Path C:\\mount -PackageName $package.PackageName
# PowerShell の機能
Get-Help Get-ChildItem
Get-Help -Name Get-ChildItem -Examples
Get-Help -Name Get-ChildItem -Full
Get-Help -Name Get-ChildItem -Detailed
Get-Help -Name Get-ChildItem -Online
Get-Help -Name Get-ChildItem -Parameter Filter
Get-Help -Name Get-ChildItem -ShowWindow
Update-Help
Update-Help -Module Microsoft.PowerShell.Management
Update-Help -SourcePath \\\\server01\\help
Update-Help -UICulture en-US
Update-Help -Force
Save-Help -DestinationPath \\\\server01\\help
Save-Help -LiteralPath \\\\server01\\help
Save-Help -DestinationPath \\\\server01\\help -Module Microsoft.PowerShell.Management
Get-Command -Name *Item*
Get-Command -Verb Get
Get-Command -Noun Service
Get-Command -Module Microsoft.PowerShell.Management
Get-Command -Name git -CommandType Application
Get-Command -Name Get-ChildItem -Syntax
Get-Command -ParameterName ComputerName
Get-Command -Name python -All
Get-Alias
Get-Alias -Name ls
Get-Alias -Definition Get-ChildItem
Set-Alias -Name np -Value notepad.exe
Set-Alias -Name np -Value notepad.exe -Scope Global
Set-Alias -Name np -Value notepad.exe -Option ReadOnly
New-Alias -Name np -Value notepad.exe
New-Alias -Name np -Value notepad.exe -Force
Remove-Alias -Name np
Get-Variable
Get-Variable -Name PSVersionTable
Get-Variable -Name HOME -ValueOnly
Get-Variable -Scope Global
Set-Variable -Name count -Value 10
Set-Variable -Name limit -Value 10 -Option ReadOnly
Set-Variable -Name mode -Value test -Scope Global
Set-Variable -Name limit -Value 10 -Description '上限'
Set-Variable -Name limit -Value 10 -Visibility Private
New-Variable -Name count -Value 10
New-Variable -Name limit -Value 10 -Option Constant
New-Variable -Name count -Value 10 -Force
Remove-Variable -Name count
Clear-Variable -Name count
Get-History
Get-History -Count 10
Get-History -Id 5
Invoke-History
Invoke-History -Id 5
Clear-History
Clear-History -Id 5
Clear-History -Count 5 -Newest
Clear-History -Count 5
Clear-History -CommandLine '*password*'
Add-History -InputObject $history
Invoke-Expression -Command 'Get-Date'
Get-Verb
Get-Verb -Verb Get
Get-Verb -Group Data
Get-PSCallStack
Get-Error
Get-Error -Newest 3
Set-StrictMode -Version Latest
Set-StrictMode -Version 3.0
Set-StrictMode -Off
Add-Type -AssemblyName System.Windows.Forms
Add-Type -Path .\\MyLibrary.dll
Add-Type -LiteralPath .\\MyLibrary.dll
Add-Type -TypeDefinition 'public class Hello { public static int One() { return 1; } }'
Add-Type -Namespace Win32 -Name User32 -MemberDefinition $signature
Set-PSDebug -Trace 1
Set-PSDebug -Off
Set-PSDebug -Step
Set-PSDebug -Strict
Set-PSBreakpoint -Script .\\tool.ps1 -Line 10
Set-PSBreakpoint -Script .\\tool.ps1 -Variable count
Set-PSBreakpoint -Command Get-Item
Set-PSBreakpoint -Script .\\tool.ps1 -Line 10 -Action { Write-Host $x }
Get-PSBreakpoint
Get-PSBreakpoint -Script .\\tool.ps1
Get-PSBreakpoint -Id 1
Get-PSBreakpoint -Variable count
Get-PSBreakpoint -Command Get-Item
Get-PSBreakpoint -Type Line
Remove-PSBreakpoint -Id 1
@Remove-PSBreakpoint Get-PSBreakpoint | Remove-PSBreakpoint
Enable-PSBreakpoint -Id 1
Disable-PSBreakpoint -Id 1
Wait-Debugger
Export-ModuleMember -Function Get-Thing
Export-ModuleMember -Function Get-Thing -Alias gt
Export-ModuleMember -Variable count
Export-ModuleMember -Cmdlet Get-Item
Set-PSReadLineOption -PredictionSource History
Set-PSReadLineOption -EditMode Emacs
Set-PSReadLineOption -BellStyle None
Set-PSReadLineOption -PredictionViewStyle ListView
Get-PSReadLineOption
Set-PSReadLineKeyHandler -Chord Tab -Function MenuComplete
Set-PSReadLineKeyHandler -Chord UpArrow -Function HistorySearchBackward
Set-PSReadLineKeyHandler -Chord Ctrl+g -ScriptBlock { git status }
Get-PSReadLineKeyHandler
Get-PSReadLineKeyHandler -Chord Tab
Remove-PSReadLineKeyHandler -Chord Ctrl+g
Register-ObjectEvent -InputObject $watcher -EventName Created -Action { Write-Host $Event.SourceEventArgs.FullPath }
Register-ObjectEvent -InputObject $timer -EventName Elapsed -SourceIdentifier tick
Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action { Write-Host '終わります' }
Unregister-Event -SourceIdentifier tick
Unregister-Event -SubscriptionId 1
Wait-Event -SourceIdentifier tick
Wait-Event -SourceIdentifier tick -Timeout 60
Get-Event
Get-Event -SourceIdentifier tick
Get-Event -EventIdentifier 1
New-Event -SourceIdentifier done -MessageData '終わりました'
New-Event -SourceIdentifier done
Remove-Event -SourceIdentifier tick
Remove-Event -EventIdentifier 1
Get-EventSubscriber
Get-EventSubscriber -SourceIdentifier tick
Get-EventSubscriber -SubscriptionId 1
Get-TypeData -TypeName System.Array
Update-TypeData -TypeName System.String -MemberName Size -MemberType ScriptProperty -Value { $this.Length }
Update-TypeData -AppendPath .\\my.types.ps1xml
Update-TypeData -PrependPath .\\my.types.ps1xml
Remove-TypeData -TypeName System.Array
Remove-TypeData -Path .\\my.types.ps1xml
Get-PSProvider
Get-PSProvider -PSProvider FileSystem
Get-PSSnapin
Get-PSSnapin -Name Microsoft.PowerShell.*
Trace-Command -Name ParameterBinding -Expression { Get-Item C:\\ } -PSHost
Trace-Command -Name ParameterBinding -Command Get-Item -ArgumentList C:\\ -PSHost
New-Module -ScriptBlock { function Get-Hello { 'hello' } }
New-Module -Name Hello -ScriptBlock { function Get-Hello { 'hello' } }
Get-ExperimentalFeature
Get-ExperimentalFeature -Name PSNativeWindowsTildeExpansion
Enable-ExperimentalFeature -Name PSNativeWindowsTildeExpansion
Disable-ExperimentalFeature -Name PSNativeWindowsTildeExpansion
Register-ArgumentCompleter -CommandName Get-Thing -ParameterName Name -ScriptBlock { 'a', 'b' }
Register-ArgumentCompleter -Native -CommandName winget -ScriptBlock { param($word) winget complete --word $word }
Get-PSSubsystem -Kind CommandPredictor
Get-TraceSource
Get-TraceSource -Name ParameterBinding
Set-TraceSource -Name ParameterBinding -Option All -PSHost
Get-Runspace
Get-Runspace -Id 1
Get-Runspace -Name Runspace1
Get-RunspaceDebug
Get-RunspaceDebug -RunspaceName Runspace1
Get-RunspaceDebug -RunspaceId 1
Enable-RunspaceDebug -RunspaceName Runspace1
Enable-RunspaceDebug -RunspaceId 1
Disable-RunspaceDebug -RunspaceName Runspace1
Disable-RunspaceDebug -RunspaceId 1
Debug-Runspace -Id 2
Debug-Runspace -Name Runspace2
Get-PSHostProcessInfo
Get-PSHostProcessInfo -Name pwsh
Get-PSHostProcessInfo -Id 1234
Enter-PSHostProcess -Id 1234
Enter-PSHostProcess -Name pwsh
Exit-PSHostProcess
Export-Console -Path .\\my.psc1
New-WebServiceProxy -Uri http://server01/service.asmx?wsdl
Start-Transaction
Complete-Transaction
Undo-Transaction
Get-Transaction
Use-Transaction -TransactedScript { $tx.Append('a') } -UseTransaction
Switch-Process -WithCommand pwsh, -NoProfile
# どのコマンドでも使える引数。@* の行は、それぞれのコマンドに例のない引数に使う
Get-Item -Path .\\a.txt -ErrorAction SilentlyContinue
Get-Item -Path .\\a.txt -ErrorVariable err
Get-Process -OutVariable processes
Get-Process -OutBuffer 100
Get-Process -PipelineVariable p
Copy-Item -Path C:\\work -Destination D:\\backup -Recurse -Verbose
Invoke-WebRequest -Uri https://example.com/ -Debug -UseBasicParsing
Stop-Service -Name Spooler -WarningAction SilentlyContinue
Stop-Service -Name Spooler -WarningVariable warn
Invoke-Command -ComputerName server01 -ScriptBlock { Write-Information 'a' } -InformationVariable info
Invoke-WebRequest -Uri https://example.com/big.zip -OutFile .\\big.zip -ProgressAction SilentlyContinue -UseBasicParsing
# Windows のプログラム
ipconfig
ipconfig /all
ipconfig /release
ipconfig /renew
ipconfig /flushdns
ipconfig /displaydns
ping example.com
ping -n 10 example.com
ping -t example.com
tracert example.com
tracert -d example.com
pathping example.com
nslookup example.com
nslookup example.com 8.8.8.8
nslookup -type=MX example.com
netstat -ano
arp -a
arp -d 192.168.1.10
route print
route add 10.0.0.0 mask 255.0.0.0 192.168.1.1
route delete 10.0.0.0
netsh wlan show profiles
netsh wlan show interfaces
netsh interface ip show config
netsh advfirewall show allprofiles
netsh winsock reset
sudo netstat -ab
hostname
whoami
whoami /groups
whoami /priv
whoami /all
systeminfo
systeminfo /fo csv
tasklist
tasklist /svc
tasklist /fi "imagename eq notepad.exe"
taskkill /pid 1234
taskkill /im notepad.exe
taskkill /im notepad.exe /f
taskkill /pid 1234 /t /f
shutdown /s /t 0
shutdown /r /t 0
shutdown /r /t 600
shutdown /a
shutdown /l
shutdown /h
logoff
logoff 2
robocopy C:\\work D:\\backup /E
robocopy C:\\work D:\\backup /E /L
robocopy C:\\work D:\\backup /MIR
robocopy C:\\work D:\\backup *.txt /S
robocopy C:\\work D:\\backup /E /XD node_modules
robocopy C:\\work D:\\backup /E /R:1 /W:1
robocopy C:\\work D:\\backup /E /LOG:robocopy.log
robocopy C:\\work D:\\backup /E /MT:16
robocopy C:\\work D:\\backup /E /MOVE
xcopy C:\\work D:\\backup /E /I
xcopy C:\\work D:\\backup /E /I /Y
icacls C:\\work
icacls C:\\work /grant 'taro:(OI)(CI)M'
icacls C:\\work /remove taro
icacls C:\\work /reset /T
takeown /f C:\\work\\a.txt
takeown /f C:\\work /r
attrib C:\\work\\a.txt
attrib +r C:\\work\\a.txt
attrib -h C:\\work\\a.txt
cipher /c C:\\work\\a.txt
cipher /e C:\\work
compact C:\\work\\a.txt
compact /c /s:C:\\work
fsutil fsinfo drives
fsutil volume diskfree C:
mklink /D C:\\current C:\\app\\v2
chkdsk C:
chkdsk D: /f
chkdsk D: /r
diskpart
diskpart /s script.txt
format.com E: /fs:ntfs /q
sfc /scannow
sfc /verifyonly
dism /online /cleanup-image /checkhealth
dism /online /cleanup-image /scanhealth
dism /online /cleanup-image /restorehealth
dism /online /get-features
sc.exe query spooler
sc.exe qc spooler
sc.exe start spooler
sc.exe stop spooler
sc.exe config spooler start= auto
sc.exe delete MyService
net user
net user taro
net user taro /active:no
net localgroup Administrators
net localgroup Administrators taro /add
net share
net use
net use Z: \\\\server\\share
net use Z: /delete
net start
net start spooler
net stop spooler
reg query HKCU\\Software\\MyApp
reg query HKCU\\Software\\MyApp /s
reg add HKCU\\Software\\MyApp /v Name /t REG_SZ /d test
reg delete HKCU\\Software\\MyApp /v Name
reg export HKCU\\Software\\MyApp myapp.reg
reg import myapp.reg
regedit
regsvr32 mylib.dll
regsvr32 /u mylib.dll
cscript script.vbs
cscript //nologo script.vbs
wscript script.vbs
schtasks /query
schtasks /query /tn Backup /v /fo list
schtasks /create /tn Backup /tr C:\\work\\backup.bat /sc daily /st 03:00
schtasks /run /tn Backup
schtasks /end /tn Backup
schtasks /delete /tn Backup
wevtutil el
wevtutil qe System /c:10 /rd:true /f:text
wevtutil cl Application
gpupdate
gpupdate /force
gpresult /r
gpresult /h report.html
bcdedit
bcdedit /enum
powercfg /list
powercfg /batteryreport
powercfg /setactive SCHEME_BALANCED
powercfg /hibernate off
manage-bde -status
manage-bde -status C:
vssadmin list shadows
vssadmin delete shadows /for=C: /oldest
cmdkey /list
cmdkey /delete:server01
certutil -hashfile setup.exe SHA256
certutil -encode a.bin a.txt
certutil -decode a.txt a.bin
certutil -dump server.cer
bitsadmin /list
bitsadmin /list /allusers
msiexec /i app.msi
msiexec /i app.msi /qn
msiexec /x app.msi
winget search vscode
winget install --id Git.Git -e
winget list
winget upgrade
winget upgrade --all
winget upgrade --id Git.Git
winget uninstall --id Git.Git
winget show --id Git.Git
winget export -o packages.json
winget import -i packages.json
choco search nodejs
choco install nodejs -y
choco upgrade all -y
choco uninstall nodejs
choco list
scoop search nodejs
scoop install nodejs
scoop update *
scoop uninstall nodejs
wsl
wsl --list --verbose
wsl --install
wsl --install -d Ubuntu
wsl --shutdown
wsl --update
wsl --terminate Ubuntu
wsl -d Ubuntu
wsl ls -l
wsl --unregister Ubuntu
bash -c 'ls -l'
bash script.sh
sh -c 'ls -l'
sh script.sh
cmd /c dir
cmd /c "mklink /D C:\\current C:\\app\\v2"
powershell -NoProfile -File .\\script.ps1
powershell -NoProfile -Command Get-Date
powershell -ExecutionPolicy Bypass -File .\\script.ps1
pwsh -NoProfile -File .\\script.ps1
pwsh -NoProfile -Command Get-Date
pwsh -Version
explorer .
explorer C:\\work
notepad memo.txt
code .
code memo.txt
code --diff a.txt b.txt
mstsc /v:server01
@clip Get-Process | clip
findstr error app.log
findstr /i error app.log
findstr /s /i error *.log
findstr /n error app.log
sort.exe names.txt
sort.exe names.txt /r
sort.exe names.txt /o sorted.txt
where.exe git
where.exe /r C:\\work memo.txt
fc.exe a.txt b.txt
fc.exe /b a.bin b.bin
tree.com C:\\work
tree.com C:\\work /f
timeout /t 10
timeout /t 10 /nobreak
msinfo32
quser
quser /server:server01
query user
query session
driverquery
driverquery /v
w32tm /query /status
w32tm /resync
tzutil /g
tzutil /l
tzutil /s 'Tokyo Standard Time'
subst
subst X: C:\\work
subst X: /d
nltest /dsgetdc:example.com
dsregcmd /status
iisreset
iisreset /status
wmic os get caption
calc
control
taskmgr
services.msc
devmgmt.msc
eventvwr
winver
mspaint
msg * 'あと 10 分で再起動します'
label D: BACKUP
defrag C: /A
defrag C: /O
expand a.cab -F:* C:\\work
getmac
getmac /v
ftp ftp.example.com
telnet example.com 80
curl.exe https://example.com/
curl.exe -I https://example.com/
curl.exe -L -o file.zip https://example.com/file.zip
curl.exe -s https://example.com/api
tar -tf data.zip
tar -xf data.zip
tar -xf data.zip -C C:\\work
tar -czf backup.tar.gz C:\\work
tar -a -cf backup.zip C:\\work
ssh user@server
ssh -p 2222 user@server
ssh user@server hostname
ssh -L 8080:localhost:80 user@server
ssh-keygen -t ed25519
ssh-keygen -t ed25519 -C user@example.com
scp a.txt user@server:/tmp/
scp user@server:/tmp/a.txt .
scp -r data user@server:/tmp/
sftp user@server
python --version
python script.py
python -m venv .venv
python -m http.server 8000
python -m pip install requests
py script.py
py -3.12 script.py
py --list
node --version
node app.js
node --watch app.js
java -version
java -jar app.jar
mvn clean package
mvn test
gradle build
gradle test
msbuild MyApp.sln
msbuild MyApp.sln /p:Configuration=Release
nuget restore MyApp.sln
sqlcmd -S localhost -E
sqlcmd -S localhost -E -i script.sql
sqlcmd -S localhost -E -d MyDb -Q 'SELECT 1'
mysql -u app -p
mysql -u app -p mydb
mariadb -u app -p
psql -U app -d mydb
psql -h db.example.com -U app -d mydb
sqlite3 app.db
redis-cli ping
ffmpeg -i in.mov out.mp4
ffmpeg -i in.mp4 -vn out.mp3
7z a data.7z C:\\work
7z x data.7z
7z x data.7z -oC:\\work
7z l data.7z
openssl version
openssl x509 -in server.crt -noout -text
openssl x509 -in server.crt -noout -enddate
make
make build
az login
az account show
az group list
az group list --output table
az vm list --output table
az vm start --resource-group web --name vm1
az vm stop --resource-group web --name vm1
Describe -Name '足し算' -Fixture { It '1 + 1 は 2' { 1 + 1 | Should -Be 2 } }
vim memo.txt
nvim memo.txt
# pip
pip install requests
pip install -r requirements.txt
pip uninstall requests
pip uninstall -y requests
pip list
pip list -o
pip show requests
pip download requests
pip wheel -r requirements.txt -w wheels
pip hash package.whl
pip config list
pip cache dir
pip index versions requests
# git
git init
git init -b main
git clone https://github.com/git/git.git
git clone -b develop https://example.com/app.git
git clone --depth 1 https://example.com/app.git app
git status
git status -sb
git add README.md
git add -A
git add -p
git add -u
git commit -m '誤字を直す'
git commit -am '誤字を直す'
git commit --amend --no-edit
git commit --fixup a1b2c3d
git push
git push -u origin main
git push --force-with-lease
git push -f origin topic
git pull
git pull -r
git pull --ff-only
git pull origin main
git fetch
git fetch --prune
git fetch --all
git checkout main
git checkout -b topic
git switch main
git switch -c topic
git switch -
git restore README.md
git restore --staged README.md
git branch
git branch -a
git branch -d topic
git branch -D topic
git merge topic
git merge --no-ff topic
git merge --squash topic
git merge --abort
git rebase main
git rebase --continue
git rebase --abort
git rebase --skip
git log --oneline --graph --all
git log -n 5
git log -p README.md
git log --stat
git diff
git diff --staged
git diff main topic
git diff -w
git show HEAD
git show --stat HEAD
git reset README.md
git reset --hard origin/main
git revert a1b2c3d
git revert --no-edit a1b2c3d
git cherry-pick a1b2c3d
git cherry-pick -x a1b2c3d
git cherry-pick -n a1b2c3d
git cherry-pick --abort
git stash
git stash -u
git stash push -m '作業中'
git stash pop
git stash list
git remote -v
git remote add origin https://example.com/app.git
git remote remove origin
git remote show origin
git remote get-url origin
git remote prune origin
git remote set-url origin https://example.com/new.git
git remote rename origin upstream
git tag v1.0
git tag -a v1.0 -m '最初の版'
git tag -d v1.0
git rm old.txt
git rm --cached secret.env
git rm -r old_dir
git mv old.txt new.txt
git config --global user.name 'Taro'
git config -l
git blame app.py
git blame -w app.py
git grep TODO
git grep -n TODO
git grep -il todo
git clean -n
git clean -fd
git reflog
git hash-object README.md
git diff-index --cached HEAD
git diff-index --quiet HEAD
git update-index --refresh
git update-index --assume-unchanged config.yml
git update-index --no-assume-unchanged config.yml
git symbolic-ref HEAD
git ls-files
git ls-tree HEAD
git ls-tree -r --name-only HEAD
git cat-file -p HEAD
git cat-file -t a1b2c3d
git for-each-ref refs/heads
git show-ref main
git show-ref --verify -q refs/heads/main
git merge-base main topic
git rev-parse HEAD
git rev-parse --abbrev-ref HEAD
git rev-list --count HEAD
git rev-list -n 1 main
git ls-remote origin
git ls-remote --heads origin
git check-ignore -v app.log
git count-objects -vH
git worktree add ../hotfix main
git worktree remove ../hotfix
git worktree list
git bisect start HEAD v1.0
git bisect good v1.0
git bisect bad
git bisect old a1b2c3d
git bisect skip a1b2c3d
git bisect replay bisect.log
git submodule update --init --recursive
git apply fix.patch
git apply --stat fix.patch
git apply --index fix.patch
git apply --check fix.patch
git am fix.patch
git am -3 fix.patch
git am --continue
git am --skip
git format-patch -3
git archive --format=tar.gz -o app.tar.gz HEAD
git describe --tags
git shortlog -sn
git fsck
git fsck --lost-found
git gc
git mergetool
git mergetool -t vimdiff
git difftool main topic
git difftool -d --staged
git difftool -t vimdiff
git whatchanged main..topic
git filter-branch --tree-filter 'rm -f secret.env' HEAD
git prune -n
git repack -a -d
git update-ref refs/heads/topic a1b2c3d
git commit-tree a1b2c3d -m '最初のコミット'
git read-tree HEAD
git checkout-index -a
git merge-file mine.txt base.txt yours.txt
git diff-tree -r HEAD
git diff-files --name-only
git name-rev a1b2c3d
git verify-commit HEAD
git verify-tag v1.0
git var GIT_EDITOR
git interpret-trailers message.txt
# docker
docker run hello-world
docker run -it --rm ubuntu bash
docker run -d --name web -p 8080:80 nginx
docker ps
docker ps -a
docker ps -q
docker exec -it web bash
docker exec -u root web id
docker exec -w /app web ls
docker logs web
docker logs -f --tail 100 web
docker logs --since 1h web
docker stop web
docker start web
docker restart web
docker kill web
docker pause web
docker unpause web
docker wait web
docker port web
docker diff web
docker top web
docker attach web
docker rm web
docker inspect web
docker rm -f web
docker rm -v web
docker images
docker images -a
docker images -q
docker rmi app:1.0
docker rmi -f app:1.0
docker pull nginx:1.27
docker push registry.example.com/app:1.0
docker build -t app:1.0 .
docker build -f docker/Dockerfile -t app:1.0 .
docker build --no-cache -t app:1.0 .
docker tag app:1.0 registry.example.com/app:1.0
docker stats
docker stats --no-stream
docker login registry.example.com
docker logout registry.example.com
docker rename web web-old
docker commit web app:test
docker save -o app.tar app:1.0
docker load -i app.tar
docker history app:1.0
docker update -m 512m --cpus 2 web
docker update --restart=always web
docker update --pids-limit 100 web
docker create --name web -p 8080:80 nginx
docker create -it --rm alpine
docker create -v ./data:/data -e APP_ENV=prod -w /app app:1.0
docker export -o web.tar web
docker import web.tar app:imported
docker events --since 1h
docker events --since 1h --until 10m
docker events -f container=web
docker search nginx
docker search --limit 5 nginx
docker search -f is-official=true nginx
docker container ls
docker container ls -a
docker container ls -q
docker container prune
docker container rename web web-old
docker container commit web app:test
docker image ls
docker image ls -a
docker image ls -q
docker image rm -f app:1.0
docker image prune -a
docker image import web.tar app:imported
docker volume create data
docker volume rm data
docker volume inspect data
docker volume prune -a
docker network ls
docker network create app-net
docker network rm app-net
docker network inspect app-net
docker network connect app-net web
docker network disconnect app-net web
docker system df
docker system prune
docker system prune -a --volumes
docker system events --since 1h
docker system events --since 1h --until 10m -f container=web
docker context use prod
docker context inspect prod
docker buildx build -t app:1.0 --push .
docker buildx build -t app:1.0 --load .
docker buildx build -f docker/Dockerfile --no-cache --build-arg VERSION=1.0 .
docker buildx create --name builder
docker buildx use builder
docker buildx inspect builder
docker buildx rm builder
docker buildx bake web
docker compose up -d
docker compose up --build
docker compose down
docker compose down -v
docker compose ps
docker compose logs -f web
docker compose build web
docker compose stop web
docker compose start web
docker compose restart web
docker compose pull web
docker compose top web
docker compose images web
docker compose rm web
docker compose kill web
docker compose exec web bash
docker compose run --rm web bash
docker compose run -d -P web
docker compose cp web:/app/log.txt .
docker compose config
docker compose -f compose.prod.yml up -d
docker swarm init --advertise-addr 192.168.0.10
docker swarm join --token SWMTKN-1-abc 192.168.0.10:2377
docker swarm leave -f
docker swarm join-token worker
docker service ls
docker service ls -f name=web
docker service ps web
docker service rollback web
docker service rm web
docker service ps -f desired-state=running web
docker service inspect --pretty web
docker service logs -f web
docker service logs -n 100 web
docker service scale web=3
docker node ls
docker node ls -f role=worker
docker node ps node1
docker node inspect --pretty node1
docker node rm node1
docker stack deploy -c compose.yml app
docker stack ps app
docker stack services app
docker stack rm app
# kubectl
kubectl get pods
kubectl get pods -A
kubectl get pods -n app -o wide
kubectl describe pod web-1
kubectl describe pods -A
kubectl describe -f app.yaml
kubectl logs web-1
kubectl logs -f web-1 -c app
kubectl logs --previous web-1
kubectl apply -f app.yaml
kubectl apply -R -f manifests/
kubectl apply -f app.yaml -l app=web
kubectl create -f app.yaml
kubectl create namespace dev
kubectl create deployment web --image=nginx
kubectl delete pod web-1
kubectl delete -f app.yaml
kubectl delete pods --all
kubectl edit deployment web
kubectl edit -f app.yaml
kubectl scale deployment web --replicas=3
kubectl scale -f app.yaml --replicas=3
kubectl scale deployment -l app=web --replicas=3
kubectl rollout status deployment/web
kubectl rollout restart deployment/web
kubectl rollout restart -f app.yaml
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web -o yaml
kubectl rollout history deployment/web
kubectl port-forward svc/web 8080:80
kubectl port-forward --address 0.0.0.0 pod/web-1 8080:80
kubectl cp web-1:/app/log.txt log.txt
kubectl cp web-1:/app/log.txt log.txt -c app
kubectl top nodes
kubectl top pod
kubectl top pod -l app=web --containers
kubectl config view --minify
kubectl config view --raw -o json
kubectl config get-contexts
kubectl config get-contexts -o name
kubectl config use-context prod
kubectl config set-context --current --namespace=dev
kubectl config set clusters.dev.server https://10.0.0.5:6443
kubectl config unset current-context
kubectl config rename-context old new
kubectl config delete-context dev
kubectl config delete-cluster dev
kubectl config delete-user dev
kubectl config set-cluster dev --server=https://10.0.0.5:6443
kubectl config set-credentials bob --token=abc
kubectl events -A
kubectl set image deployment/web web=nginx:1.27
kubectl set image deployment --all web=nginx:1.27 -o yaml
kubectl set env deployment/web APP_ENV=prod
kubectl set env deployment/web APP_ENV=prod -o yaml
kubectl set resources deployment/web --limits=cpu=500m -o yaml
kubectl run web --image=nginx
kubectl expose deployment web --port=80
kubectl expose -f app.yaml --port=80
kubectl label pod web-1 env=dev
kubectl label pods -l app=web env=dev -o yaml
kubectl annotate pod web-1 note='調査中'
kubectl annotate pods -l app=web note=test -o yaml
kubectl cordon node1
kubectl uncordon node1
kubectl drain node1
kubectl taint nodes node1 dedicated=db:NoSchedule
kubectl taint nodes -l role=db dedicated=db:NoSchedule -o yaml
kubectl wait --for=condition=Ready pod/web-1 --timeout=60s
kubectl wait --for=delete -f app.yaml
kubectl autoscale deployment web --min=2 --max=5
kubectl autoscale -f app.yaml --max=5 -o yaml
kubectl diff -f app.yaml
kubectl version
kubectl version -o json
kubectl replace -f app.yaml
kubectl replace --force -f app.yaml
kubectl replace --dry-run=server -f app.yaml
kubectl debug web-1 -it --image=busybox --target=app
kubectl proxy
kubectl proxy -p 8001
kubectl attach web-1 -it
kubectl attach web-1 -c app
kubectl explain pod.spec
kubectl certificate approve csr-1
kubectl certificate deny csr-1
# terraform
terraform init
terraform init -upgrade
terraform -chdir=infra plan
terraform plan
terraform apply
terraform apply plan.tfplan
terraform destroy
terraform destroy -target=aws_instance.web
terraform fmt -recursive
terraform fmt -check -diff
terraform validate
terraform show
terraform show -json plan.tfplan
terraform output
terraform output -json
terraform import aws_instance.web i-0123456789
terraform import -var-file=prod.tfvars -var='env=prod' aws_instance.web i-0123456789
terraform state list
terraform state show aws_instance.web
terraform state mv aws_instance.web aws_instance.app
terraform state rm aws_instance.web
terraform state push terraform.tfstate
terraform state replace-provider hashicorp/aws registry.example.com/aws
terraform workspace new dev
terraform workspace select dev
terraform workspace delete dev
terraform refresh -target=aws_instance.web
terraform refresh -var='env=dev' -var-file=dev.tfvars
terraform console -var='env=dev'
terraform get -update
terraform taint aws_instance.web
terraform untaint aws_instance.web
terraform providers lock -platform=linux_amd64
terraform providers schema -json
terraform providers mirror ./mirror
terraform logout app.terraform.io
terraform test -filter=tests/web.tftest.hcl
# aws
aws --region ap-northeast-1 ec2 describe-instances
aws --profile dev sts get-caller-identity
aws configure
aws configure --profile dev
aws configure set region ap-northeast-1
aws configure get region
aws sso login
aws s3 ls
aws s3 ls s3://my-bucket/ --recursive --human-readable --summarize
aws s3 cp app.zip s3://my-bucket/
aws s3 cp s3://my-bucket/logs/ logs/ --recursive
aws s3 mv old.txt s3://my-bucket/
aws s3 sync dist/ s3://my-bucket/
aws s3 sync dist/ s3://my-bucket/ --delete --dryrun
aws s3 rm s3://my-bucket/old.txt
aws s3 rm s3://my-bucket/logs/ --recursive --dryrun
aws s3 mb s3://my-bucket
aws s3 rb s3://my-bucket
aws s3 presign s3://my-bucket/report.pdf --expires-in 3600
aws sts get-caller-identity
aws ec2 describe-instances
aws ec2 start-instances --instance-ids i-0123456789abcdef0
aws ec2 stop-instances --instance-ids i-0123456789abcdef0
aws ec2 reboot-instances --instance-ids i-0123456789abcdef0
aws ec2 describe-security-groups --group-ids sg-0123456789abcdef0
aws ec2 wait instance-exists --instance-ids i-0123456789abcdef0
aws ec2 wait instance-running --instance-ids i-0123456789abcdef0
aws ec2 wait instance-stopped --instance-ids i-0123456789abcdef0
aws ec2 wait instance-status-ok --instance-ids i-0123456789abcdef0
aws ec2 wait system-status-ok --instance-ids i-0123456789abcdef0
aws ec2 wait instance-terminated --instance-ids i-0123456789abcdef0
aws ec2 wait image-exists --image-ids ami-0123456789abcdef0
aws ec2 wait image-available --image-ids ami-0123456789abcdef0
aws ec2 wait snapshot-completed --snapshot-ids snap-0123456789abcdef0
aws ec2 wait volume-available --volume-ids vol-0123456789abcdef0
aws ec2 wait volume-in-use --volume-ids vol-0123456789abcdef0
aws ec2 wait volume-deleted --volume-ids vol-0123456789abcdef0
aws ec2 wait vpc-exists --vpc-ids vpc-0123456789abcdef0
aws ec2 wait vpc-available --vpc-ids vpc-0123456789abcdef0
aws ec2 wait subnet-available --subnet-ids subnet-0123456789abcdef0
aws ec2 wait security-group-exists --group-ids sg-0123456789abcdef0
aws ec2 wait nat-gateway-available --nat-gateway-ids nat-0123456789abcdef0
aws ec2 wait nat-gateway-deleted --nat-gateway-ids nat-0123456789abcdef0
aws ec2 wait network-interface-available --network-interface-ids eni-0123456789abcdef0
aws ec2 wait internet-gateway-exists --internet-gateway-ids igw-0123456789abcdef0
aws ec2 wait key-pair-exists --key-names mykey
aws cloudformation deploy --template-file app.yaml --stack-name app
aws cloudformation deploy --template-file app.yaml --stack-name app --parameter-overrides Env=prod --capabilities CAPABILITY_IAM
aws cloudformation package --template-file app.yaml --s3-bucket my-bucket --output-template-file out.yaml
aws ssm start-session --target i-0123456789abcdef0
aws ssm send-command --document-name AWS-RunShellScript --instance-ids i-0123456789abcdef0 --parameters commands=uptime
aws ssm get-parameter --name /app/db/password --with-decryption
aws ssm put-parameter --name /app/env --value prod --type String --overwrite
aws logs tail /ecs/app --follow --since 1h
aws logs tail /ecs/app --filter-pattern ERROR
aws logs describe-log-groups --log-group-name-prefix /ecs/
aws ecs list-services --cluster app
aws ecs describe-services --cluster app --services web
aws ecs list-tasks --cluster app --service-name web
aws ecs describe-tasks --cluster app --tasks 0123456789abcdef
aws ecs execute-command --cluster app --task 0123456789abcdef --container web --interactive --command /bin/sh
aws ecs update-service --cluster app --service web --force-new-deployment
aws ecs update-service --cluster app --service web --desired-count 3
aws ecs wait services-stable --cluster app --services web
aws ecs wait services-inactive --cluster app --services web
aws ecs wait tasks-running --cluster app --tasks 0123456789abcdef
aws ecs wait tasks-stopped --cluster app --tasks 0123456789abcdef
aws rds describe-db-instances --db-instance-identifier mydb
aws rds describe-db-clusters --db-cluster-identifier mydb
aws elasticache describe-cache-clusters --cache-cluster-id mycache --show-cache-node-info
aws elasticache describe-replication-groups --replication-group-id mycache
aws secretsmanager get-secret-value --secret-id app/db
# docker
docker image inspect nginx:1.27
docker container export -o web.tar web
# git
git fetch -t
git revert -n a1b2c3d
git stash -m '作業中'
git stash push -u
git remote update origin
git remote set-head origin -a
git remote set-branches origin main
git clean -fdx
git config --unset user.name
git ls-remote --tags origin
git reflog -n 20
git rev-parse --short HEAD
git worktree add -b hotfix ../hotfix main
git bisect reset main
git format-patch origin/main -o patches/
git gc --aggressive --prune=now
git fsck --full
git cherry -v origin/main
git range-diff main...topic
git notes add -m '確認済み' HEAD
git sparse-checkout set src
git bundle create app.bundle main
git maintenance run
git help commit
# kubectl
kubectl rollout restart deployment -l app=web
kubectl rollout undo deployment/web --to-revision=2
kubectl rollout pause deployment/web
kubectl rollout resume deployment/web
kubectl top pod -A --sort-by=memory
kubectl run web --image=nginx -o yaml --dry-run=client
kubectl expose deployment web --port=80 --target-port=8080
kubectl drain node1 --ignore-daemonsets --delete-emptydir-data
kubectl wait --for=delete pod -l app=web
kubectl auth can-i create pods
kubectl kustomize overlays/prod
# terraform
terraform force-unlock -force 0123-4567
terraform login app.terraform.io
# npm
npm install
npm install express
npm install --save-dev typescript
npm ci
npm run build
npm test
npm update lodash
npm update -g npm
npm list
npm list -g --depth=0
npm init
npm init -y
npm outdated
npm audit
npm pack
npm rebuild node-sass
npm search express
npm explain lodash
npm prefix -g
npm fund lodash
npm help install
npm owner ls my-package
npm get registry
npm set registry=https://registry.example.com/
npm query ':outdated'
npm uninstall lodash
# npx
npx create-react-app web
npx -y prettier --check .
# pnpm
pnpm install
pnpm add express
pnpm add -D typescript
pnpm remove lodash
pnpm update lodash
pnpm run build
pnpm dlx create-vite web
# yarn
yarn add express
yarn install
# perl
perl -pe 's/old/new/g' data.txt
perl -i.bak -pe 's/old/new/g' data.txt
# ruby
ruby app.rb
ruby -e 'puts 1 + 1'
# php
php app.php
php -l index.php
# dotnet
dotnet new console -o App
dotnet build
dotnet run
dotnet test
dotnet publish -c Release
dotnet publish --self-contained -r linux-x64
dotnet restore App.csproj
dotnet format --verify-no-changes
dotnet add package Newtonsoft.Json
dotnet add package Newtonsoft.Json -v 13.0.3
dotnet remove package Newtonsoft.Json
dotnet list package --outdated
dotnet nuget push app.nupkg -k KEY -s https://api.nuget.org/v3/index.json
dotnet clean App.csproj
dotnet watch run
dotnet msbuild App.csproj
dotnet dev-certs https --clean
# gh
gh auth login
gh repo clone cli/cli
gh repo create my-app --private
gh repo create my-app --public --source=. --push
gh repo view cli/cli
gh repo view -w
gh repo list cli
gh repo list -L 50
gh repo fork owner/app
gh repo sync owner/app
gh repo archive owner/app
gh repo edit owner/app
gh repo delete owner/app
gh repo rename new-name
gh pr create --fill
gh pr create -t 'ログインを直す' -b '説明'
gh pr list
gh pr list -A bob
gh pr view 12
gh pr view 12 -c
gh pr diff 12
gh pr checkout 12
gh pr checks 12
gh pr review 12
gh pr comment 12
gh pr close 12
gh pr ready 12
gh pr reopen 12
gh pr merge 12
gh pr diff -R cli/cli
gh pr checkout -R cli/cli
gh pr checks -R cli/cli
gh pr review -R cli/cli
gh pr comment -R cli/cli
gh pr close -R cli/cli
gh pr merge -R cli/cli
gh pr edit 12 -t '新しい題名' -b '新しい説明'
gh issue create -t '動かない' -b '手順'
gh issue create -F body.md -l bug
gh issue list
gh issue list -L 50 -A bob
gh issue view 5
gh issue view 5 -c
gh issue close 5
gh issue comment 5
gh issue reopen 5
gh issue delete 5
gh issue close 5 -R cli/cli
gh issue comment 5 -R cli/cli
gh issue edit 5 -t '新しい題名' -b '新しい説明'
gh run list
gh run list -L 5 -b main
gh run view 1234567890
gh run view 1234567890 --log
gh run watch 1234567890 -R cli/cli
gh run rerun 1234567890 -R cli/cli
gh run cancel 1234567890 -R cli/cli
gh run download 1234567890 -R cli/cli
gh run rerun 1234567890 --failed
gh workflow list
gh workflow list -R cli/cli
gh workflow run ci.yml
gh workflow run ci.yml -R owner/app
gh release create v1.0
gh release create v1.0 app.zip -t 'v1.0' -n '最初の版'
gh release list -R cli/cli
gh release view v1.0
gh release view v1.0 -w
gh release download v1.0
gh release download -R cli/cli
gh release edit v1.0
gh release upload v1.0 app.zip
gh release delete v1.0
gh api repos/cli/cli
gh api -X POST repos/owner/app/issues -f title='動かない'
gh browse
gh browse 12
gh secret set API_KEY
gh variable set API_KEY
gh variable set API_KEY -b value
gh secret delete API_KEY
gh variable delete API_KEY
gh gist create a.txt
gh gist create -p -d '例' a.txt
gh gist view 0123456789abcdef
gh gist edit 0123456789abcdef
gh gist delete 0123456789abcdef
# npm
npm ci --omit=dev
npm uninstall -g yarn
npm link my-package
npm publish --access public
npm publish --dry-run
npm publish --tag beta
npm version patch
npm config get registry
npm cache verify
npm root -g
npm view express version
npm pkg get version
# pnpm
pnpm exec prettier .
# dotnet
dotnet --version
dotnet --info
dotnet new webapi -n Api
dotnet run --project Api
dotnet pack App.csproj
dotnet sln add Api/Api.csproj
dotnet workload list
dotnet dev-certs https --trust
dotnet user-secrets set ApiKey secret
dotnet tool install -g dotnet-ef
dotnet ef database update
`;

  const Dict = root.CmdletDict;
  const low = (s) => s.toLowerCase();
  // curl と curl.exe のように、書き方が違っても同じプログラムになる名前
  const keyOf = (name) => { const n = Dict.nativeOf(name); return low(n ? n.name : name); };

  let index = null;
  // 例の行を、コマンドの名前ごとに分ける。読むのは、使うときまで待つ
  function lines() {
    if (index) return index;
    index = new Map();
    for (const raw of LIST.split('\n')) {
      if (!raw || raw.startsWith('# ')) continue;
      const m = /^@(\S+) (.*)$/.exec(raw);
      const cmd = m ? m[2] : raw;
      const key = keyOf(m ? m[1] : cmd.split(' ')[0]);
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(cmd);
    }
    return index;
  }

  const read = new Map();
  // 1 つの行を読んだ結果。level は、変更が起きるか。「危険」の注意が出るものは danger
  function look(cmd) {
    if (!read.has(cmd)) {
      const now = root.CmdletExplain.explain(cmd);
      read.set(cmd, { commands: now.commands, level: now.warnings.some((w) => w.level === 'danger') ? 'danger' : now.effect.level, text: now.steps.map((s) => s.text).join('。') });
    }
    return read.get(cmd);
  }
  const levelOf = (cmd) => look(cmd).level;
  // 例が何をするかの説明
  const textOf = (cmd) => look(cmd).text;
  // name のコマンドに書いてある引数の名前
  function usageOf(cmd, name) {
    const { commands, level, text } = look(cmd);
    const c = commands.find((x) => keyOf(x.name) === keyOf(name));
    return c ? { cmd, level, text, opts: new Set(c.bind ? c.bind.bound.filter((b) => b.param && !b.hidden).map((b) => b.param.name) : []) } : null;
  }

  // ほかの入力で作った関数や、辞書にないコマンドには出さない
  const ours = (c) => c && (c.kind === 'cmdlet' || c.kind === 'native');
  // プログラムに渡したものの並び
  const wordsOf = (src) => src.trim().split(/\s+/).slice(1);

  /** コマンドの例。git commit のようなものは、書いてある所まで同じ例だけを出す。not は、出さないもの（今の入力と同じもの） */
  function of(c, src = '', not = '') {
    if (!ours(c)) return [];
    const all = (lines().get(keyOf(c.name)) || []).filter((x) => x !== not);
    if (c.kind !== 'native') return all;
    const have = wordsOf(src);
    const same = (cmd) => { const w = wordsOf(cmd); let k = 0; while (k < w.length && k < have.length && low(w[k]) === low(have[k]) && !/^[-/]/.test(w[k])) k++; return k; };
    const best = Math.max(0, ...all.map(same));
    return best ? all.filter((x) => same(x) === best) : all;
  }
  /** 「組み立てる」の欄に出す例。git とだけ書いたときは、サブコマンドの違うものを並べる */
  function some(c, src, max) {
    let list = of(c, src);
    if (c.kind === 'native' && !wordsOf(src).length) { const seen = new Set(); const fresh = list.filter((x) => { const k = wordsOf(x)[0] || ''; return !seen.has(k) && seen.add(k); }); list = [...fresh, ...list.filter((x) => !fresh.includes(x))]; }
    return list.slice(0, max).map((x) => usageOf(x, c.name)).filter(Boolean);
  }

  const shared = new Map();
  /** 引数の例。ほかの引数が少ないものから並べる。-WhatIf のように、どのコマンドにもある引数は、そのコマンドの例がなければ、ほかのコマンドのものを出す */
  function ofParam(c, p, not = '') {
    if (!c || c.kind !== 'cmdlet') return [];
    const pick = (list) => list.filter((u) => u && u.cmd !== not && u.opts.has(p.name)).sort((a, b) => a.opts.size - b.opts.size);
    const own = pick((lines().get(keyOf(c.name)) || []).map((x) => usageOf(x, c.name)));
    if (own.length || !p.common) return own;
    if (!shared.has(p.name)) {
      const re = new RegExp(` -${p.name}(?![\\w-])`, 'i');
      shared.set(p.name, pick([...lines()].flatMap(([key, list]) => list.filter((x) => re.test(x)).slice(0, 3).map((x) => usageOf(x, key)))));
    }
    return pick(shared.get(p.name));
  }
  /** プログラムのオプションの例。同じサブコマンドのものだけを出す */
  function ofFlag(c, src, flag, not = '') {
    const all = c && c.kind === 'native' ? lines().get(keyOf(c.name)) || [] : [];
    const sub = low(wordsOf(src)[0] || '');
    // robocopy の 1 つめのように、ただの値なら、サブコマンドとは見ない
    const head = /^[a-z]/.test(sub) && all.some((x) => low(wordsOf(x)[0] || '') === sub) ? sub : '';
    // git の -a と -A は違うものだが、/mir と /MIR は同じ
    const name = (w) => { const t = w.replace(/[:=].*$/, ''); return t.startsWith('/') ? low(t) : t; };
    return all.filter((x) => x !== not && (!head || low(wordsOf(x)[0] || '') === head) && wordsOf(x).some((w) => name(w) === name(flag)));
  }

  root.CommandUsages = { of, some, ofParam, ofFlag, levelOf, textOf, usageOf, LIST };
}(typeof window === 'undefined' ? globalThis : window));
