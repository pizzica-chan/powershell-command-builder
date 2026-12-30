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
        # UTF-8 で書き足す。新しくできるファイルは、Windows PowerShell 5.1 では BOM 付き、PowerShell 7 では BOM なしになる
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
    { name: 'AWS: S3 へのバックアップ', file: 's3-backup.ps1', text: String.raw`# フォルダーを 1 つの zip にまとめて、S3 に保存する
param(
    [Parameter(Mandatory)]
    [string]$Source,
    # バケットの場所（例）。自分のものに変える
    [string]$Bucket = 's3://example-backup'
)

$ErrorActionPreference = 'Stop'

# aws のような外のコマンドは、失敗しても、スクリプトを止めない。終了コードを見て止める
function Assert-Success {
    param([string]$What)
    if ($LASTEXITCODE -ne 0) { throw "$What に失敗しました（終了コード $LASTEXITCODE）" }
}

$name = "$([Environment]::MachineName)_$(Get-Date -Format yyyyMMdd_HHmmss).zip"
$zip = Join-Path ([IO.Path]::GetTempPath()) $name

try {
    # 隠しファイルは入らない。1 つで 2 GB を超えるファイルがあると、まとめられない
    Compress-Archive -Path $Source -DestinationPath $zip -ErrorAction Stop

    aws s3 cp $zip "$Bucket/daily/$name"
    Assert-Success 'S3 への保存'

    # 保存できたかを確かめる（なければ、終了コードが 0 以外になる）
    aws s3 ls "$Bucket/daily/$name" --human-readable
    Assert-Success '保存できたかの確認'
    Write-Host "保存しました: $Bucket/daily/$name"
} finally {
    # 途中で失敗しても、手元の一時ファイルは消す
    if (Test-Path $zip) { Remove-Item $zip }
}
` },
    { name: 'AWS: S3 に画面を置く', file: 's3-site.ps1', text: String.raw`# 作った画面のファイルを、S3 に置く
# -Publish を付けないと、何が変わるかを見せるだけ
param(
    [switch]$Publish,
    # バケットの場所（例）。自分のものに変える
    [string]$Bucket = 's3://example-site'
)

$ErrorActionPreference = 'Stop'

# aws のような外のコマンドは、失敗しても、スクリプトを止めない。終了コードを見て止める
function Assert-Success {
    param([string]$What)
    if ($LASTEXITCODE -ne 0) { throw "$What に失敗しました（終了コード $LASTEXITCODE）" }
}

Push-Location $PSScriptRoot
try {
    npm ci
    Assert-Success '部品の用意'
    npm run build
    Assert-Success '画面の組み立て'

    if (-not $Publish) {
        aws s3 sync ./dist $Bucket --delete --dryrun
        Assert-Success '変わるものの確認'
        Write-Host 'これでよければ、-Publish を付けて動かしてください'
        return
    }

    # 先に部品を置き、index.html は最後に置く
    aws s3 sync ./dist $Bucket --exclude index.html
    Assert-Success '部品の保存'
    aws s3 cp ./dist/index.html "$Bucket/index.html" --cache-control no-cache
    Assert-Success 'index.html の保存'

    # もう使わないファイルを消す
    aws s3 sync ./dist $Bucket --delete
    Assert-Success '使わないファイルの片付け'
    Write-Host '公開しました'
} finally {
    Pop-Location
}
` },
    { name: 'AWS: EC2 の起動と停止', file: 'ec2-power.ps1', text: String.raw`# Env というタグの値が同じサーバー（EC2）を、まとめて起動したり、止めたりする
# 地域（リージョン）は、aws configure で決めたものになる
param(
    [Parameter(Mandatory)]
    [ValidateSet('start', 'stop')]
    [string]$Action,
    [string]$EnvName = 'dev'
)

$ErrorActionPreference = 'Stop'

# aws のような外のコマンドは、失敗しても、スクリプトを止めない。終了コードを見て止める
function Assert-Success {
    param([string]$What)
    if ($LASTEXITCODE -ne 0) { throw "$What に失敗しました（終了コード $LASTEXITCODE）" }
}

# タグと状態が合うサーバーを調べる。起動や停止の途中のものは、入らない
$state = if ($Action -eq 'start') { 'stopped' } else { 'running' }
$json = aws ec2 describe-instances --filters "Name=tag:Env,Values=$EnvName" "Name=instance-state-name,Values=$state" --output json
Assert-Success 'サーバーの一覧の取得'

$result = $json | ConvertFrom-Json
$servers = @($result.Reservations | ForEach-Object { $_.Instances })
if ($servers.Count -eq 0) {
    Write-Host "$EnvName に、いま $Action できるサーバーはありません"
    return
}

# 先に、対象を見せる
Write-Host "$Action するサーバー:"
foreach ($server in $servers) {
    $nameTag = $server.Tags | Where-Object { $_.Key -eq 'Name' }
    Write-Host "  $($server.InstanceId) $($nameTag.Value)"
}

# 配列は、1 つずつ分かれて aws に渡る
$ids = $servers.InstanceId
if ($Action -eq 'start') {
    aws ec2 start-instances --instance-ids $ids
    Assert-Success 'サーバーの起動'
} else {
    $answer = Read-Host '本当に止めますか? [y/N]'
    if ($answer -ne 'y') {
        Write-Host 'やめました'
        return
    }
    aws ec2 stop-instances --instance-ids $ids
    Assert-Success 'サーバーの停止'
}
` },
    { name: 'AWS: ECS の入れ替え', file: 'ecs-deploy.ps1', text: String.raw`# Docker のイメージを作って ECR に送り、ECS のサービスを新しくする
#
# 前もって、次のものを作っておく
#   - ECR のリポジトリ（$Repository の名前）
#   - ECS のクラスターとサービス
#   - サービスのタスク定義。イメージに、ECR の場所/リポジトリ:latest を書いたもの
#     （ほかのタグを書いていると、動かし直しても古いイメージのままになる）
param(
    # 地域と、それぞれの名前（例）。自分のものに変える
    [string]$Region = 'ap-northeast-1',
    [string]$Cluster = 'app-cluster',
    [string]$Service = 'web',
    [string]$Repository = 'web'
)

$ErrorActionPreference = 'Stop'

# aws のような外のコマンドは、失敗しても、スクリプトを止めない。終了コードを見て止める
function Assert-Success {
    param([string]$What)
    if ($LASTEXITCODE -ne 0) { throw "$What に失敗しました（終了コード $LASTEXITCODE）" }
}

# 今つないでいるアカウントの番号から、ECR の場所を決める
$account = aws sts get-caller-identity --query Account --output text
Assert-Success 'アカウントの確認'
$registry = '{0}.dkr.ecr.{1}.amazonaws.com' -f $account, $Region
$image = "$registry/$($Repository):latest"

$password = aws ecr get-login-password --region $Region
Assert-Success 'ECR のパスワードの取得'
$password | docker login --username AWS --password-stdin $registry
Assert-Success 'ECR へのログイン'

docker build -t $image $PSScriptRoot
Assert-Success 'イメージの作成'
docker push $image
Assert-Success 'イメージの送信'

# 設定はそのままで、新しいイメージで動かし直す
aws ecs update-service --region $Region --cluster $Cluster --service $Service --force-new-deployment --query service.serviceName --output text
Assert-Success 'サービスの更新'

# 入れ替えが終わるまで待つ（10 分たっても終わらなければ、失敗になる）
aws ecs wait services-stable --region $Region --cluster $Cluster --services $Service
Assert-Success '入れ替えの待ち合わせ'
Write-Host '入れ替えが終わりました'
` },
    { name: 'AWS: ポートフォワード', file: 'db-tunnel.ps1', text: String.raw`# 手元のポートを、AWS の中のデータベース（RDS）につなぐ（ポートフォワード）
# つないでいる間は、localhost のそのポートが、データベースの入口になる。Ctrl+C で終わる
# 地域（リージョン）は、aws configure で決めたものになる
#
# 踏み台のサーバーには、SSM Agent と、Systems Manager を使うための IAM ロールが要る
param(
    [ValidateRange(1, 65535)]
    [int]$LocalPort = 15432,
    # 踏み台のサーバー（EC2）と、データベースの名前（例）。自分のものに変える
    [string]$Bastion = 'bastion',
    [string]$Database = 'app-db',
    # データベースのポート（PostgreSQL は 5432、MySQL は 3306）
    [ValidateRange(1, 65535)]
    [int]$DatabasePort = 5432
)

$ErrorActionPreference = 'Stop'

# aws のような外のコマンドは、失敗しても、スクリプトを止めない。終了コードを見て止める
function Assert-Success {
    param([string]$What)
    if ($LASTEXITCODE -ne 0) { throw "$What に失敗しました（終了コード $LASTEXITCODE）" }
}

# つなぐのに使う、AWS の追加の道具
if (-not (Get-Command session-manager-plugin -ErrorAction SilentlyContinue)) {
    throw 'session-manager-plugin を入れてください'
}

# 動いている踏み台の ID を、名前から調べる（何台もあれば、はじめの 1 台を使う）
$target = aws ec2 describe-instances --filters "Name=tag:Name,Values=$Bastion" "Name=instance-state-name,Values=running" --query 'Reservations[0].Instances[0].InstanceId' --output text
Assert-Success '踏み台の確認'
if ($target -eq 'None') { throw "動いている踏み台 $Bastion が見つかりません" }

# データベースの場所を調べる
$endpoint = aws rds describe-db-instances --db-instance-identifier $Database --query 'DBInstances[0].Endpoint.Address' --output text
Assert-Success 'データベースの確認'

Write-Host "localhost:$LocalPort を、$target を通して、$($endpoint):$DatabasePort につなぎます"
# JSON で書くと、Windows PowerShell 5.1 では中の " が消えるので、名前=値 の形で渡す
aws ssm start-session --target $target --document-name AWS-StartPortForwardingSessionToRemoteHost --parameters "host=$endpoint,portNumber=$DatabasePort,localPortNumber=$LocalPort"
Assert-Success 'データベースへの接続'
` },
  ];
}(typeof window === 'undefined' ? globalThis : window));
