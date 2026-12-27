/*
 * AWS CLI（aws）の辞書。引数の名前と種類は、AWS CLI 1.46 から取り出したもの（logs tail、sso、configure sso などは、AWS CLI 2 にある）。
 *
 * サービス 操作 | 変更が起きるか（dict/base.js の r、c、m。s は、--dryrun が付いていなければ c） | 文
 *   文の {引数} は値、{@1} は 1 つ目の値に置き換わる。[引数:…] は付いているときだけ、[!引数:…] は付いていないときだけ残る
 *   {move}、{where}、{session} は aws.js で作る
 * > 書ける引数。後ろの記号は、- が値なし（-- は --no-名前 もある）、* が値をいくつでも、? が値を省ける、+ が何度でも書ける、! がないとエラー
 *   @2 は、名前を付けずに書く値の数。= のあとは、ほかの操作と同じもの
 */
(function (root) {
  'use strict';

  const OPS = String.raw`
    s3 ls | r | [@1:{where}][!@1:S3 のバケット（入れ物）の一覧を出す]
    > @1 recursive- page-size human-readable- summarize- request-payer? bucket-name-prefix bucket-region
    s3 cp | s | {move}
    > @2! dryrun- quiet- include+ exclude+ acl follow-symlinks-- no-guess-mime-type- sse? sse-c? sse-c-key sse-kms-key-id sse-c-copy-source? sse-c-copy-source-key storage-class grants* website-redirect content-type cache-control content-disposition content-encoding content-language expires source-region only-show-errors- no-progress- page-size ignore-glacier-warnings- force-glacier-transfer- request-payer? checksum-mode checksum-algorithm metadata metadata-directive expected-size recursive- case-conflict
    s3 mv | s | {move}
    > = s3 cp validate-same-s3-paths-
    s3 sync | s | {move}
    > = s3 cp delete- exact-timestamps- size-only-
    s3 rm | c | {@1} を消す[recursive:（中のものすべて）]
    > @1! dryrun- quiet- recursive- request-payer? include+ exclude+ only-show-errors- page-size
    s3 mb | c | {@1} というバケットを作る
    > @1! tags+
    s3 rb | c | {@1} というバケットを消す[force:（中のファイルごと）]
    > @1! force-
    s3 presign | r | {@1} を、[expires-in:{expires-in} 秒の間だけ][!expires-in:1 時間だけ]誰でも開ける URL を出す
    > @1! expires-in
    s3 website | c | {@1} を、Web サイトとして公開する設定にする
    > @1! index-document error-document
    sts get-caller-identity | r | 今つないでいる AWS のアカウントと、ユーザーかロールの情報を出す
    sts assume-role | r | ロール {role-arn} として操作するための、しばらくの間だけ使えるキーを出す
    > role-arn! role-session-name! policy-arns* policy duration-seconds tags* transitive-tag-keys* external-id serial-number token-code source-identity provided-contexts*
    ec2 describe-instances | r | [filters:{filters} の ]EC2 のサーバー[instance-ids: {instance-ids} ]の情報を出す
    > instance-ids* include-managed-resources-- dry-run-- filters* next-token max-results
    ec2 describe-security-groups | r | [filters:{filters} の ]セキュリティグループ（通信を許すルール）[group-ids: {group-ids} ]の情報を出す
    > group-ids* group-names* next-token max-results dry-run-- filters*
    ec2 describe-regions | r | 使える地域（リージョン）の一覧を出す
    > region-names* all-regions-- dry-run-- filters*
    ec2 describe-vpcs | r | [filters:{filters} の ]VPC（仮想のネットワーク）[vpc-ids: {vpc-ids} ]の情報を出す
    > filters* vpc-ids* next-token max-results dry-run--
    ec2 describe-subnets | r | [filters:{filters} の ]サブネット[subnet-ids: {subnet-ids} ]の情報を出す
    > filters* subnet-ids* next-token max-results dry-run--
    ec2 describe-volumes | r | [filters:{filters} の ]ボリューム（ディスク）[volume-ids: {volume-ids} ]の情報を出す
    > volume-ids* include-managed-resources-- dry-run-- filters* next-token max-results
    ec2 describe-images | r | [filters:{filters} の ]イメージ（AMI）[image-ids: {image-ids} ]の情報を出す
    > executable-users* image-ids* owners* include-deprecated-- include-disabled-- max-results next-token dry-run-- filters*
    ec2 start-instances | c | EC2 のサーバー {instance-ids} を起動する
    > instance-ids*! additional-info dry-run--
    ec2 stop-instances | c | EC2 のサーバー {instance-ids} を止める
    > instance-ids*! hibernate-- skip-os-shutdown-- dry-run-- force--
    ec2 reboot-instances | c | EC2 のサーバー {instance-ids} を再起動する
    > instance-ids*! dry-run--
    ec2 terminate-instances | c | EC2 のサーバー {instance-ids} を消す
    > instance-ids*! force-- skip-os-shutdown-- dry-run--
    ec2 run-instances | c | EC2 のサーバーを、[image-id:{image-id} から][count: {count} 台]新しく作って動かす
    > block-device-mappings* image-id instance-type ipv6-address-count ipv6-addresses* kernel-id key-name monitoring placement ramdisk-id security-group-ids* security-groups* subnet-id user-data elastic-gpu-specification* elastic-inference-accelerators* tag-specifications* launch-template instance-market-options credit-specification cpu-options capacity-reservation-specification hibernation-options license-specifications* metadata-options enclave-options private-dns-name-options maintenance-options disable-api-stop-- enable-primary-ipv6-- network-performance-options operator secondary-interfaces* dry-run-- disable-api-termination- instance-initiated-shutdown-behavior private-ip-address client-token additional-info network-interfaces* iam-instance-profile ebs-optimized-- enable-api-termination- count secondary-private-ip-addresses secondary-private-ip-address-count associate-public-ip-address--
    ecs list-clusters | r | ECS のクラスターの一覧を出す
    > next-token max-results
    ecs list-services | r | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の]サービスの一覧を出す
    > cluster next-token max-results launch-type scheduling-strategy resource-management-type
    ecs describe-services | r | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の]サービス {services} の情報を出す
    > cluster services*! include*
    ecs list-tasks | r | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の][service-name:サービス {service-name} の]タスク（コンテナの組）の一覧を出す
    > cluster container-instance family next-token max-results started-by service-name desired-status launch-type daemon-name
    ecs describe-tasks | r | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の]タスク {tasks} の情報を出す
    > cluster tasks*! include*
    ecs update-service | c | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の]サービス {service} を、[task-definition:タスク定義 {task-definition} で、][desired-count:{desired-count} 個動かすように変える][!desired-count:[force-new-deployment:[!task-definition:設定はそのままで、]新しく動かし直す][!force-new-deployment:変える]]
    > cluster service! desired-count task-definition capacity-provider-strategy* deployment-configuration availability-zone-rebalancing network-configuration placement-constraints* placement-strategy* platform-version force-new-deployment-- health-check-grace-period-seconds deployment-controller enable-execute-command- enable-ecs-managed-tags-- load-balancers* propagate-tags service-registries* service-connect-configuration volume-configurations* vpc-lattice-configurations* monitoring disable-execute-command-
    ecs stop-task | c | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の]タスク {task} を止める
    > cluster task! reason
    ecs run-task | c | [cluster:ECS のクラスター {cluster} で][!cluster:ECS で]、タスク定義 {task-definition} のタスクを[count: {count} 個]動かす
    > capacity-provider-strategy* cluster count enable-ecs-managed-tags-- enable-execute-command- group launch-type network-configuration overrides placement-constraints* placement-strategy* platform-version propagate-tags reference-id started-by tags* task-definition! client-token volume-configurations* disable-execute-command-
    ecs execute-command | m | [cluster:ECS のクラスター {cluster} の][!cluster:ECS の]タスク {task} の中で {command} を動かす
    > cluster container command! interactive-! task! non-interactive-
    ecr get-login-password | r | ECR（コンテナのイメージの置き場所）にログインするための、しばらくの間だけ使えるパスワードを出す
    ecr describe-repositories | r | ECR のリポジトリ[repository-names: {repository-names} の情報][!repository-names:の一覧]を出す
    > registry-id repository-names* next-token max-results
    ecr create-repository | c | ECR にリポジトリ {repository-name} を作る
    > registry-id repository-name! tags* image-tag-mutability image-tag-mutability-exclusion-filters* image-scanning-configuration encryption-configuration
    ecr list-images | r | ECR のリポジトリ {repository-name} にあるイメージの一覧を出す
    > registry-id repository-name! next-token max-results filter
    ssm start-session | m | {session}
    > target! document-name reason parameters
    ssm get-parameter | r | パラメータストアに保存した {name} の値を出す
    > name! with-decryption--
    ssm put-parameter | c | パラメータストアの {name} に、値を保存する[overwrite:（もうあれば置き換える）]
    > name! description value! type key-id overwrite-- allowed-pattern tags* tier policies data-type
    ssm get-parameters-by-path | r | パラメータストアに保存した、{path} の下の値を出す
    > path! recursive-- parameter-filters* with-decryption-- max-results next-token
    ssm send-command | c | [targets:{targets} の]サーバー[instance-ids: {instance-ids} ]で、{sent}
    > instance-ids* targets* document-name! document-version document-hash document-hash-type timeout-seconds comment parameters output-s3-region output-s3-bucket-name output-s3-key-prefix max-concurrency max-errors service-role-arn notification-config cloud-watch-output-config alarm-configuration
    ssm describe-instance-information | r | Systems Manager で操作できるサーバーの一覧を出す
    > instance-information-filter-list* filters* max-results next-token
    rds describe-db-instances | r | RDS のデータベース[db-instance-identifier: {db-instance-identifier} ]の情報を出す
    > db-instance-identifier filters* max-records marker
    rds describe-db-clusters | r | RDS のクラスター[db-cluster-identifier: {db-cluster-identifier} ]の情報を出す
    > db-cluster-identifier filters* max-records marker include-shared--
    rds start-db-instance | c | RDS のデータベース {db-instance-identifier} を起動する
    > db-instance-identifier!
    rds stop-db-instance | c | RDS のデータベース {db-instance-identifier} を止める
    > db-instance-identifier! db-snapshot-identifier
    elasticache describe-cache-clusters | r | ElastiCache のクラスター[cache-cluster-id: {cache-cluster-id} ]の情報を出す
    > cache-cluster-id max-records marker show-cache-node-info-- show-cache-clusters-not-in-replication-groups--
    elasticache describe-replication-groups | r | ElastiCache のレプリケーショングループ（主と複製の組）[replication-group-id: {replication-group-id} ]の情報を出す
    > replication-group-id max-records marker
    lambda list-functions | r | Lambda の関数の一覧を出す
    > master-region function-version marker
    lambda invoke | m | Lambda の関数 {function-name} を動かして、結果をファイル {@1} に書く
    > @1! function-name! invocation-type log-type client-context durable-execution-name payload qualifier tenant-id
    logs tail | r | ロググループ {@1} の[since:、{since} 前からの]ログを出す[follow:（出たものを、続けて出す。Ctrl+C で終わる）]
    > @1! follow- since filter-pattern format log-stream-names* log-stream-name-prefix
    logs describe-log-groups | r | CloudWatch Logs のロググループの一覧を出す
    > account-identifiers* log-group-name-prefix log-group-name-pattern next-token limit include-linked-accounts-- log-group-class log-group-identifiers*
    logs filter-log-events | r | [log-group-name:ロググループ {log-group-name} の][filter-pattern:、{filter-pattern} に合う]ログを出す
    > log-group-name log-group-identifier log-stream-names* log-stream-name-prefix start-time end-time filter-pattern next-token limit start-from-head-- interleaved-- unmask--
    secretsmanager get-secret-value | r | Secrets Manager に保存した {secret-id} の値を出す
    > secret-id! version-id version-stage
    secretsmanager list-secrets | r | Secrets Manager に保存したものの一覧を出す
    > include-planned-deletion-- max-results next-token filters* sort-order sort-by
    cloudfront create-invalidation | c | CloudFront の {distribution-id} に残っている[paths: {paths} の]キャッシュを消す
    > distribution-id! invalidation-batch paths*
    cloudformation describe-stacks | r | CloudFormation のスタック[stack-name: {stack-name} ]の情報を出す
    > stack-name next-token
    cloudformation delete-stack | c | CloudFormation のスタック {stack-name} を、作ったものごと消す
    > stack-name! retain-resources* role-arn client-request-token deletion-mode deployment-config
    sso login | c | AWS に、ブラウザーでログインする
    sso logout | c | AWS からログアウトする
    configure | c | キーや地域など、AWS CLI の設定を決める
    configure list | r | 今の AWS CLI の設定を出す
    configure list-profiles | r | 設定の名前（プロファイル）の一覧を出す
    configure get | r | AWS CLI の設定 {@1} の値を出す
    > @1!
    configure set | c | AWS CLI の設定 {@1} を {@2} にする
    > @2!
    configure sso | c | ブラウザーでログインする設定（SSO）を作る
  `;

  // 引数の説明。{v} は値。値の後ろの { } は、決まった値の説明
  const OPTIONS = `
    region | 地域（リージョン）{v} の中で行う
    profile | 設定の {v} を使ってつなぐ
    output | {v} で出す | json=JSON;text=タブで区切った文字;table=表;yaml=YAML（AWS CLI 2 だけ）;yaml-stream=少しずつ出す YAML（AWS CLI 2 だけ）;off=何も出さない形（AWS CLI 2 だけ）
    query | 結果から {v} の部分だけを取り出す
    endpoint-url | 接続先を {v} にする
    no-cli-pager | 1 画面ずつではなく、すべてを一度に出す（AWS CLI 2 だけ）
    no-paginate | 続きを取りに行かず、最初の 1 ページだけを出す
    no-sign-request | 認証をせずにつなぐ
    no-verify-ssl | サーバーの証明書を確かめない
    debug | 途中でしていることも、細かく出す
    color | 色を付けるかを {v} にする
    ca-bundle | 証明書のファイル {v} を使う
    cli-read-timeout | 返事を {v} 秒まで待つ
    cli-connect-timeout | つながるのを {v} 秒まで待つ
    cli-binary-format | バイナリの値の書き方を {v} にする（AWS CLI 2 だけ）
    cli-input-json | 引数の代わりに、JSON の {v} で渡す
    version | 版を出す
    max-items | {v} 件までにする
    max-results | 1 回に {v} 件ずつ受け取る
    page-size | 1 回に {v} 件ずつ受け取る
    dry-run | 実際にはせずに、できる権限があるかだけを確かめる
    dryrun | 実際にはせずに、何をするかだけを出す
    recursive | 中のフォルダーも、すべて対象にする
    human-readable | 大きさを、KiB や MiB の形で出す
    summarize | 最後に、数と大きさの合計を出す
    exclude | {v} に合うものを除く
    include | 除いたもののうち、{v} に合うものは含める
    delete | 元にないものを、先から消す
    exact-timestamps | S3 から取ってくるとき、大きさが同じでも、日時が違えば取ってくる
    size-only | 日時は見ずに、大きさが違うものだけを変わったとみなす
    acl | 見える範囲を {v} にする
    storage-class | 保存の種類を {v} にする
    sse | サーバーの側で暗号化して保存する
    content-type | 中身の種類を {v} とする
    cache-control | キャッシュのルールを {v} にする | no-cache=「使う前に、毎回、変わっていないかを確かめる」;no-store=「どこにも残さない」
    quiet | 何も出さない
    only-show-errors | エラーだけを出す
    no-progress | 進み具合を出さない
    no-follow-symlinks | シンボリックリンクの先をたどらない
    force | 確かめずに進める
    expires-in | URL を使えるのを {v} 秒の間にする
    filters | {f} のものだけにする
    instance-ids | 対象のサーバーの ID。{v}
    group-ids | 対象のセキュリティグループの ID。{v}
    image-ids | 対象のイメージの ID。{v}
    volume-ids | 対象のボリュームの ID。{v}
    vpc-ids | 対象の VPC の ID。{v}
    subnet-ids | 対象のサブネットの ID。{v}
    image-id | もとにするイメージを {v} にする
    instance-type | サーバーの種類（大きさ）を {v} にする
    hibernate | メモリの中身を残して止める（休止）
    cluster | ECS のクラスター {v} の中で行う
    service | 対象のサービス。{v}
    services | 対象のサービス。{v}
    service-name | サービス {v} のものだけにする
    task | 対象のタスク。{v}
    tasks | 対象のタスク。{v}
    task-definition | タスク定義（動かすものの設定）を {v} にする
    force-new-deployment | 設定が同じでも、新しく動かし直す
    desired-count | 動かす数を {v} にする
    launch-type | 動かす場所の種類を {v} にする
    container | コンテナ {v} を選ぶ
    interactive | 続けて文字を入れられるようにする
    command | 動かすコマンド。{v}
    reason | 理由として {v} を残す
    repository-name | 対象のリポジトリ。{v}
    repository-names | 対象のリポジトリ。{v}
    target | つなぐサーバー。{v}
    document-name | どうつなぐか、何をするかを決めたもの（ドキュメント）。{v}
    parameters | ドキュメントに渡す値。{v}
    targets | {f} のものを対象にする
    name | 対象の名前。{v}
    value | 値を {v} にする
    type | 種類を {v} にする | String=文字;SecureString=暗号化する文字;StringList=文字の一覧
    path | {v} の下を対象にする
    overwrite | もうあれば置き換える
    with-decryption | 暗号化した値を、元に戻して出す
    db-instance-identifier | 対象のデータベース。{v}
    db-cluster-identifier | 対象のクラスター。{v}
    cache-cluster-id | 対象のクラスター。{v}
    replication-group-id | 対象のレプリケーショングループ。{v}
    show-cache-node-info | ノードごとの接続先も出す
    function-name | 動かす関数。{v}
    payload | 関数に {v} を渡す
    log-group-name | 対象のロググループ。{v}
    log-group-name-prefix | 名前が {v} で始まるものだけにする
    filter-pattern | {v} に合うものだけにする
    since | {v} 前からのものにする
    follow | 新しく出たログを、続けて出す
    secret-id | 対象の名前。{v}
    distribution-id | 対象の配信の設定。{v}
    paths | 対象の場所。{v}
    stack-name | 対象のスタック。{v}
    role-arn | 使うロール。{v}
    role-session-name | 記録に残す名前を {v} にする
    count | 数を {v} にする
  `;

  // どの操作にも書けるもの
  const GLOBAL = 'ca-bundle cli-connect-timeout cli-read-timeout color debug- endpoint-url no-paginate- no-sign-request- no-verify-ssl- output profile query region v2-debug- version- no-cli-pager- cli-binary-format cli-auto-prompt--';
  const COMMON = 'cli-input-json generate-cli-skeleton? starting-token page-size max-items';

  const SERVICES = `
    s3 S3（ファイルの置き場所）
    s3api S3（ファイルの置き場所）
    ec2 EC2（仮想のサーバー）
    ecs ECS（コンテナを動かすサービス）
    eks EKS（Kubernetes を動かすサービス）
    ecr ECR（コンテナのイメージの置き場所）
    ssm Systems Manager
    logs CloudWatch Logs
    cloudwatch CloudWatch
    cloudfront CloudFront
    cloudformation CloudFormation
    rds RDS（データベース）
    dynamodb DynamoDB
    elasticache ElastiCache
    elbv2 ロードバランサー
    lambda Lambda（関数）
    iam IAM（ユーザーと権限）
    sts STS（しばらくの間だけ使えるキー）
    secretsmanager Secrets Manager
    route53 Route 53（DNS）
    sns SNS
    sqs SQS
  `;

  // AWS CLI 2.44 にあるサービスの名前のすべて。書き間違いを知らせるのに使う
  const NAMES = `
    abuse-signal accessanalyzer account account-access account-access-runtime acm acm-pca agent-discovery agent-registry agent-registry-control
    agent-toolkit aiops amp amplify amplifybackend amplifygen3 amplifygen3-api amplifyuibuilder apigateway apigatewaymanagementapi apigatewayv2 apiportal
    appconfig appconfigcloudextension appconfigdata appfabric appflow appintegrations application-autoscaling application-insights application-signals
    applicationcostprofiler appmesh appmonetization apprunner appstream appsync arc-region-switch arc-zonal-shift artifact assurance athena auditmanager
    autoscaling autoscaling-plans b2bi backup backup-external backup-gateway backupsearch batch bcm-dashboards bcm-data-exports bcm-pricing-calculator
    bcm-recommended-actions bedrock bedrock-agent bedrock-agent-runtime bedrock-agentcore bedrock-agentcore-control bedrock-data-automation
    bedrock-data-automation-runtime bedrock-runtime billing billingconductor braket budgets ce chatbot chime chime-sdk-identity chime-sdk-media-pipelines
    chime-sdk-meetings chime-sdk-messaging chime-sdk-voice cleanrooms cleanroomsml cli-dev cloud9 cloudcontrol clouddirectory cloudextensions
    cloudformation cloudfront cloudfront-keyvaluestore cloudhsm cloudhsmv2 cloudsearch cloudsearchdomain cloudtrail cloudtrail-data cloudwatch
    cloudwatchomni coda coda-access codeartifact codebuild codecatalyst codecommit codeconnections codeguru-reviewer codeguru-security codeguruprofiler
    codepipeline codestar-connections codestar-notifications cognito-identity cognito-idp cognito-sync comprehend comprehendmedical compute-optimizer
    compute-optimizer-automation configservice configure connect connect-contact-lens connectcampaigns connectcampaignsv2 connectcases connecthealth
    connectparticipant connectscheduling context continuum controlcatalog controltower cost-optimization-hub credentialbroker credentialbroker-control cur
    customer-profiles databrew dataexchange datapipeline datasync datazone dax ddb deadline deploy detective devicefarm devops-agent devops-guru
    directconnect discovery dlm dms docdb docdb-elastic drs ds ds-data dsql dynamodb dynamodbstreams ebs ec2 ec2-instance-connect ecr ecr-public ecs efs
    eks eks-auth elasticache elasticbeanstalk elb elb-proxy elbv2 elementalinference emr emr-containers emr-serverless endusermessaging entityresolution
    es events eventsv2 evs firehose fis fms forecast forecastquery frauddetector freetier fsx gamelift gameliftstreams geo-maps geo-places geo-routes
    glacier globalaccelerator glue grafana greengrass greengrassv2 groundstation guardduty health healthlake history iam iam-toolbox identitystore
    imagebuilder importexport inspector inspector-scan inspector2 interconnect internetmonitor invoicing iot iot-data iot-jobs-data
    iot-managed-integrations iotdeviceadvisor iotfleetwise iotsecuretunneling iotsitewise iotthingsgraph iottwinmaker iotwireless ivs ivs-realtime ivschat
    kafka kafkaconnect kendra kendra-ranking keyspaces keyspacesstreams kinesis kinesis-video-archived-media kinesis-video-media kinesis-video-signaling
    kinesis-video-webrtc-storage kinesisanalytics kinesisanalyticsv2 kinesisvideo kms lakeformation lambda lambda-core lambda-microvms lambda-web
    launch-wizard lex-models lex-runtime lexv2-models lexv2-runtime license-manager license-manager-linux-subscriptions license-manager-user-subscriptions
    lightsail location login logout logs lookoutequipment m2 machinelearning macie2 mailmanager managedblockchain managedblockchain-query
    marketplace-agreement marketplace-catalog marketplace-deployment marketplace-discovery marketplace-entitlement marketplace-reporting
    marketplacecommerceanalytics mediaconnect mediaconvert medialive mediapackage mediapackage-vod mediapackagev2 mediastore mediastore-data mediatailor
    medical-imaging memorydb meteringmarketplace mgh mgn migration-hub-refactor-spaces migrationhub-config migrationhuborchestrator migrationhubstrategy
    mpa mq mturk mwaa mwaa-serverless neptune neptune-graph neptunedata network-firewall network-security-manager networkflowmonitor networkmanager
    networkmonitor notifications notificationscontacts nova-act oam observabilityadmin odb omics opensearch opensearchmemory opensearchserverless
    organizations osis outposts partnercentral-account partnercentral-analytics partnercentral-benefits partnercentral-channel partnercentral-marketing
    partnercentral-revenue-measurement partnercentral-selling payment-cryptography payment-cryptography-data payments pca-connector-ad pca-connector-scep
    pcs personalize personalize-events personalize-runtime pi pinpoint pinpoint-email pinpoint-sms-voice pinpoint-sms-voice-v2 pipes polly pricing
    pricing-plan-manager proton qapps qbusiness qconnect quicksight ram rbin rds rds-data redshift redshift-data redshift-serverless rekognition
    repostspace resiliencehub resiliencehubv2 resource-explorer-2 resource-groups resourcegroupstaggingapi rolesanywhere route53 route53-recovery-cluster
    route53-recovery-control-config route53-recovery-readiness route53domains route53globalresolver route53profiles route53resolver rtbfabric rum s3 s3api
    s3control s3files s3outposts s3tables s3vectors sagemaker sagemaker-a2i-runtime sagemaker-edge sagemaker-featurestore-runtime
    sagemaker-gateway-runtime sagemaker-geospatial sagemaker-inference-router-runtime sagemaker-metrics sagemaker-runtime sagemakerjobruntime
    sagemakertrainingsessionruntime savingsplans scheduler schemas sdb secretsmanager security-ir securityagent securityhub securitylake serverlessrepo
    service-quotas servicecatalog servicecatalog-appregistry servicediscovery ses sesv2 shield signer signer-data signin signup simpledbv2
    snow-device-management snowball sns socialmessaging sqs ssm ssm-contacts ssm-guiconnect ssm-incidents ssm-quicksetup ssm-sap sso sso-admin sso-oidc
    startups stepfunctions storagegateway sts supplychain support support-app supportauthz sustainability swf synthetics taxsettings textract
    timestream-influxdb timestream-query timestream-write transcribe transfer translate trustedadvisor update uxc verifiedpermissions voice-id vpc-lattice
    waf waf-regional wafv2 wellarchitected wickr wisdom workdocs workmail workmailmessageflow workspaces workspaces-instances workspaces-thin-client
    workspaces-web xray
  `;

  // wait の操作。引数、対象の名前、どうなるまでか、あきらめるまでの秒数（書かなければ 600）
  const WAIT = `
    ec2 instance-exists | instance-ids | サーバー | ができる | 200
    ec2 instance-running | instance-ids | サーバー | が動き出す
    ec2 instance-status-ok | instance-ids | サーバー | が、動作の検査に通る
    ec2 system-status-ok | instance-ids | サーバー | の土台のシステムが、検査に通る
    ec2 instance-stopped | instance-ids | サーバー | が止まる
    ec2 instance-terminated | instance-ids | サーバー | が消える
    ec2 password-data-available | instance-id | サーバー | のパスワードを受け取れるようになる
    ec2 spot-instance-request-fulfilled | spot-instance-request-ids | スポットインスタンスの申し込み | が通る
    ec2 image-exists | image-ids | イメージ | ができる
    ec2 image-available | image-ids | イメージ | を使えるようになる
    ec2 store-image-task-complete | image-ids | イメージ | を S3 に保存し終わる | 200
    ec2 snapshot-completed | snapshot-ids | スナップショット | ができあがる
    ec2 snapshot-imported | import-task-ids | スナップショットの取り込み | が終わる
    ec2 volume-available | volume-ids | ボリューム | を使えるようになる
    ec2 volume-in-use | volume-ids | ボリューム | がサーバーにつながる
    ec2 volume-deleted | volume-ids | ボリューム | が消える
    ec2 vpc-exists | vpc-ids | VPC | ができる | 5
    ec2 vpc-available | vpc-ids | VPC | を使えるようになる
    ec2 subnet-available | subnet-ids | サブネット | を使えるようになる
    ec2 security-group-exists | group-ids | セキュリティグループ | ができる | 30
    ec2 network-interface-available | network-interface-ids | ネットワークインターフェース | を使えるようになる | 200
    ec2 internet-gateway-exists | internet-gateway-ids | インターネットゲートウェイ | ができる | 30
    ec2 nat-gateway-available | nat-gateway-ids | NAT ゲートウェイ | を使えるようになる
    ec2 nat-gateway-deleted | nat-gateway-ids | NAT ゲートウェイ | が消える
    ec2 customer-gateway-available | customer-gateway-ids | カスタマーゲートウェイ | を使えるようになる
    ec2 vpn-connection-available | vpn-connection-ids | VPN 接続 | を使えるようになる
    ec2 vpn-connection-deleted | vpn-connection-ids | VPN 接続 | が消える
    ec2 vpc-peering-connection-exists | vpc-peering-connection-ids | VPC どうしの接続 | ができる
    ec2 vpc-peering-connection-deleted | vpc-peering-connection-ids | VPC どうしの接続 | が消える
    ec2 key-pair-exists | key-names | キーペア | ができる | 30
    ec2 conversion-task-completed | conversion-task-ids | 変換の作業 | が終わる
    ec2 conversion-task-cancelled | conversion-task-ids | 変換の作業 | が取り消される
    ec2 conversion-task-deleted | conversion-task-ids | 変換の作業 | が消える
    ec2 export-task-completed | export-task-ids | 書き出しの作業 | が終わる
    ec2 export-task-cancelled | export-task-ids | 書き出しの作業 | が取り消される
    ec2 bundle-task-complete | bundle-ids | まとめる作業 | が終わる
    ecs services-stable | services | サービス | の入れ替えが終わって、落ち着く
    ecs services-inactive | services | サービス | が消える
    ecs tasks-running | tasks | タスク | が動き出す
    ecs tasks-stopped | tasks | タスク | が止まる
  `;

  const lines = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
  // name-- instance-ids*! などを、名前 → { name, kind, need } にする。kind は flag、one、many、maybe
  function optionsOf(text, into = new Map()) {
    for (const w of text.split(' ').filter((x) => x && !/^[@=]/.test(x))) {
      const m = /^([a-z0-9-]*[a-z0-9])(--|-|\*|\?|\+)?(!)?$/.exec(w);
      if (!m) throw new Error(`書き方が違います: ${w}`);
      const kind = { '-': 'flag', '--': 'flag', '*': 'many', '?': 'maybe', '+': 'filter' }[m[2]] || 'one';
      into.set(m[1], { name: m[1], kind, need: Boolean(m[3]) });
      if (m[2] === '--') into.set(`no-${m[1]}`, { name: `no-${m[1]}`, kind: 'flag', need: false });
    }
    return into;
  }
  const ops = new Map();
  let last = null;
  for (const l of lines(OPS)) {
    if (l.startsWith('> ')) {
      last.raw = l.slice(2);
      const same = /^= (\S+ \S+)/.exec(last.raw);
      const base = same && ops.get(same[1]);
      last.options = optionsOf(same ? last.raw.slice(same[0].length) : last.raw, new Map(base ? base.options : []));
      const n = /^@(\d)(!)?/.exec(last.raw);
      last.count = n ? Number(n[1]) : base ? base.count : 0;
      last.need = n ? Boolean(n[2]) : Boolean(base && base.need);
      if (same) for (const x of last.options.keys()) if (x === 'expected-size' || (x === 'recursive' && last.key === 's3 sync')) last.options.delete(x);
      continue;
    }
    const [key, effect, text] = l.split(' | ');
    last = { key, effect, text, options: new Map(), count: 0, need: false };
    ops.set(key, last);
  }
  const common = optionsOf(COMMON);
  for (const o of ops.values()) if (!/^(?:s3|configure|sso) ?/.test(o.key)) for (const [k, v] of common) if (!o.options.has(k)) o.options.set(k, v);
  const texts = new Map(lines(OPTIONS).map((l) => { const [name, text, values] = l.split(' | '); return [name, { text, values: new Map((values || '').split(';').filter(Boolean).map((v) => [v.slice(0, v.indexOf('=')), v.slice(v.indexOf('=') + 1)])) }]; }));
  const waits = new Map(lines(WAIT).map((l) => { const [key, option, what, until, seconds] = l.split(' | '); return [key, { option, what, until, seconds: Number(seconds || 600) }]; }));
  const services = new Map(lines(SERVICES).map((l) => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)]));
  Object.assign(root.CmdletDict, { aws: { ops, global: optionsOf(GLOBAL), texts, waits, services, names: new Set([...services.keys(), ...[...ops.keys()].map((k) => k.split(' ')[0]), ...NAMES.split(/\s+/).filter(Boolean)]) } });
}(typeof window === 'undefined' ? globalThis : window));
