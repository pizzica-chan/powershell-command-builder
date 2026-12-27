/* 「スクリプト」のタブの例 */
(function (root) {
  'use strict';
  root.ScriptExamples = [
    { name: '古いログを片付ける', file: 'clean-log.ps1', text: String.raw`# 30 日より前のログを zip にまとめてから消す
param(
    [Parameter(Mandatory)]
    [string]$LogDir,
    [ValidateRange(1, 3650)]
    [int]$Days = 30
)

$limit = (Get-Date).AddDays(-$Days)
$old = Get-ChildItem -Path $LogDir -Filter *.log -File | Where-Object { $_.LastWriteTime -lt $limit }

if ($old.Count -eq 0) {
    Write-Host '片付けるログはありません'
    exit 0
}

$zip = Join-Path $LogDir "log_$(Get-Date -Format yyyyMMdd_HHmmss).zip"
try {
    $old | Compress-Archive -DestinationPath $zip -ErrorAction Stop
    $old | Remove-Item -ErrorAction Stop
    Write-Host "$($old.Count) 個のログを $zip にまとめました"
} catch {
    Write-Error "途中で止まりました: $_"
    exit 1
}
` },
    { name: 'サービスを監視する', file: 'watch-service.ps1', text: String.raw`# 止まっているサービスを見つけたら、始め直す
$names = 'Spooler', 'W32Time'

foreach ($name in $names) {
    $service = Get-Service -Name $name -ErrorAction SilentlyContinue
    if ($null -eq $service) {
        Write-Warning "$name は入っていません"
        continue
    }
    if ($service.Status -ne 'Running') {
        try {
            Start-Service -Name $name -ErrorAction Stop
            $text = "$name を始めました"
        } catch {
            $text = "$name を始められませんでした: $_"
        }
        # PowerShell 7 と Windows PowerShell 5.1 のどちらで動かしても、同じ文字コードで書き足す
        # 前からあるログが Shift_JIS だと、文字コードが混ざって読めなくなるので、新しいファイルに書く
        Add-Content -Path .\service.log -Value "$(Get-Date) $text" -Encoding UTF8
    } else {
        Write-Host "$name は動いています"
    }
}
` },
    { name: '大きなファイルを一覧にする', file: 'big-files.ps1', text: String.raw`function Get-SizeText {
    param([long]$Size)
    if ($Size -ge 1GB) { return '{0:N1} GB' -f ($Size / 1GB) }
    return '{0:N1} MB' -f ($Size / 1MB)
}

$target = Read-Host '調べるフォルダー'
if (-not (Test-Path $target -PathType Container)) {
    throw "$target が見つかりません"
}

# 見る権利のないフォルダーは、飛ばして続ける
# CSV は、Windows PowerShell 5.1 では BOM 付き、PowerShell 7 では BOM なしの UTF-8 になる
# BOM がないと Excel で文字化けすることがあるので、PowerShell 7 では最後を -Encoding utf8BOM にする
Get-ChildItem -Path $target -Recurse -File -ErrorAction SilentlyContinue |
    Sort-Object Length -Descending |
    Select-Object -First 20 |
    ForEach-Object {
        [pscustomobject]@{
            サイズ   = Get-SizeText $_.Length
            更新日時 = $_.LastWriteTime
            場所     = $_.FullName
        }
    } |
    Export-Csv -Path .\big-files.csv -NoTypeInformation -Encoding UTF8
` },
    { name: 'サーバーにつながるまで待つ', file: 'wait-server.ps1', text: String.raw`param([string]$Server = 'db01', [int]$Port = 3306)

$count = 0
do {
    $ok = Test-NetConnection -ComputerName $Server -Port $Port -InformationLevel Quiet
    if (-not $ok) {
        $count++
        if ($count -ge 10) {
            Write-Error "$Server につながりません"
            exit 1
        }
        Start-Sleep -Seconds 5
    }
} until ($ok)

Write-Host "$Server につながりました"
` },
  ];
}(typeof window === 'undefined' ? globalThis : window));
