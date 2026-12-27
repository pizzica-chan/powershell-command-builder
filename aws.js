/*
 * AWS CLI（aws）の書き方を読む。辞書は dict/aws.js。
 *
 * of(c, a) は、c（analyze.js のコマンド）が aws なら、shell-call.js の of と同じ形のものを返す
 *   text     1 つの文
 *   effect   変更が起きるか（dict/base.js の r、c、m）
 *   what     変わることの文
 *   rows     引数ごとの { start, end, text }
 *   warnings 注意の { level, text, at }。at は範囲（なければ、コマンド全体）
 * ofLine(line) は、cmd の中などに書いた「aws …」の、aws より後ろの文字列を読む
 */
(function (root) {
  'use strict';

  const { ops, global, texts, waits, services, names } = root.CmdletDict.aws;
  const q = (s) => `\u0001${s}\u0002`;
  const OUTPUTS = /^(?:json|text|table|yaml|yaml-stream|off)$/;
  // 結果に、人に見せてはいけないものが入る操作。2 つ目は、それを付けたときだけ入るオプション
  const SECRET = {
    'secretsmanager get-secret-value': ['保存した値（パスワードなど）'],
    'secretsmanager batch-get-secret-value': ['保存した値（パスワードなど）'],
    'secretsmanager get-random-password': ['作ったパスワード'],
    'iam create-access-key': ['新しく作った秘密のアクセスキー（見られるのは、このときだけ）'],
    'iam create-service-specific-credential': ['新しく作ったパスワード'],
    'iam reset-service-specific-credential': ['新しく作ったパスワード'],
    'configure export-credentials': ['今使っている秘密のアクセスキー'],
    'sts assume-role': ['しばらく使えるキー'],
    'sts assume-role-with-saml': ['しばらく使えるキー'],
    'sts assume-role-with-web-identity': ['しばらく使えるキー'],
    'sts get-session-token': ['しばらく使えるキー'],
    'sts get-federation-token': ['しばらく使えるキー'],
    'sso get-role-credentials': ['しばらく使えるキー'],
    'cognito-identity get-credentials-for-identity': ['しばらく使えるキー'],
    'ec2 create-key-pair': ['秘密鍵（受け取れるのは、このときだけ）'],
    'lightsail create-key-pair': ['秘密鍵（受け取れるのは、このときだけ）'],
    'lightsail download-default-key-pair': ['秘密鍵'],
    'acm export-certificate': ['証明書の秘密鍵'],
    'ec2 get-password-data': ['Windows の管理者のパスワード', 'priv-launch-key'],
    'kms decrypt': ['暗号を解いた中身（base64 の形）'],
    'kms generate-data-key': ['暗号化していないキー'],
    'kms generate-data-key-pair': ['暗号化していないキー'],
    'ecr get-login-password': ['ログインのパスワード'],
    'ecr get-authorization-token': ['ログインに使うトークン'],
    'codeartifact get-authorization-token': ['ログインに使うトークン'],
    'eks get-token': ['ログインに使うトークン'],
    'rds generate-db-auth-token': ['データベースにログインするためのトークン'],
    'redshift get-cluster-credentials': ['データベースのパスワード'],
    'redshift get-cluster-credentials-with-iam': ['データベースのパスワード'],
  };
  const isOption = (t) => Boolean(t) && /^--[a-z]/.test(t.s);

  // 変数などで決まる所は、\uE000番号\uE000 にして、書いてある文字と分ける
  const HOLE = /\uE000(\d+)\uE000/g;
  function token(x, a) {
    const parts = [];
    const hole = (y) => `\uE000${parts.push({ text: a.textOf(y), node: y, known: a.guess(y) }) - 1}\uE000`;
    const shape = (y) => {
      if (y.type === 'array') return y.items.map(shape).join(',');
      if (y.type === 'number') return y.text;
      if (y.type === 'dashdash' || y.type === 'param') return a.textOf(y);
      if (y.type !== 'string') return hole(y);
      return y.parts ? y.parts.map((p) => (p.type === 'text' ? p.value : hole(p))).join('') : y.value;
    };
    return { node: x, start: x.start, end: x.end, s: shape(x), parts, open: x.type === 'var' && x.splat, raw: a.textOf(x), as: /`/.test(a.textOf(x)) ? a.textOf(x).replace(/^"([\s\S]*)"$/, '$1') : null };
  }
  const fixed = (t) => !t.parts.length;
  // 変数の値まで分かっているときの文字。分からなければ null
  const known = (t) => (t.parts.every((p) => p.known !== null) ? t.s.replace(HOLE, (_, n) => t.parts[n].known) : null);
  const show = (t, s = t.s) => q(s === t.s && t.as ? t.as : s.replace(HOLE, (_, n) => t.parts[n].text));

  // Name=tag:Env,Values=dev（ssm では Key=…）の形の条件を、読める文にする
  function condition(t) {
    const m = /^(?:Name|Key)=([^,]+),Values=(.+)$/.exec(t.s);
    if (!m) return `条件 ${show(t)}`;
    const tag = /^tag:(.+)$/.exec(m[1]);
    return `${tag ? `タグ ${show(t, tag[1])}` : m[1] === 'instance-state-name' ? '状態' : m[1] === 'InstanceIds' ? 'インスタンスの ID' : show(t, m[1])} が ${m[2].split(',').map((v) => show(t, v)).join(' か ')}`;
  }
  const conditions = (list) => list.map((t, k) => condition(t) + (k < list.length - 1 ? 'で' : '')).join('、');

  // ---------- 引数を分ける ----------

  function read(list) {
    const r = { service: null, op: null, wait: null, spec: null, args: [], opts: [], words: [], open: list.some((t) => t.open) };
    const find = (name) => {
      const own = r.spec && r.spec.options;
      if (own && own.has(name)) return own.get(name);
      if (global.has(name)) return global.get(name);
      // 1 つに決まるところまでなら、短く書ける
      const near = own ? [...own.keys()].filter((k) => k.startsWith(name)) : [];
      return near.length === 1 ? own.get(near[0]) : null;
    };
    for (let k = 0; k < list.length; k++) {
      const t = list[k];
      const m = /^--([a-z][a-z0-9-]*)(?:=([\s\S]*))?$/.exec(t.s);
      if (t.open) continue;
      if (m) {
        const spec = find(m[1]) || { name: m[1], kind: 'unknown' };
        const o = { name: spec.name, written: `--${m[1]}`, spec, at: t, values: [], end: t.end, bare: false, eaten: null };
        const take = () => { k++; o.values.push(list[k]); o.end = list[k].end; };
        if (m[2] !== undefined) o.values.push({ ...t, s: m[2] });
        else if (spec.kind === 'one') { if (list[k + 1] && !isOption(list[k + 1])) take(); else o.bare = true; }
        else if (spec.kind === 'filter') {
          // --exclude と --include は、次にあるものが -- で始まっていても、値として受け取る
          if (list[k + 1]) { if (isOption(list[k + 1])) o.eaten = list[k + 1]; take(); } else o.bare = true;
        } else if (spec.kind === 'maybe') { if (list[k + 1] && !isOption(list[k + 1])) take(); }
        else if (spec.kind !== 'flag') while (list[k + 1] && !isOption(list[k + 1]) && !list[k + 1].open) take();
        r.opts.push(o);
      } else if (!r.service) { r.service = t; r.spec = ops.get(t.s) || null; }
      else if (!r.op) {
        r.op = t;
        r.spec = ops.get(`${r.service.s} ${t.s}`) || null;
        if (t.s === 'wait') r.spec = null;
      } else if (r.op.s === 'wait' && !r.wait) {
        r.wait = t;
        const w = waits.get(`${r.service.s} ${t.s}`);
        const ecs = r.service.s === 'ecs';
        if (w) r.spec = { key: 'wait', effect: 'r', count: 0, options: new Map([[w.option, { name: w.option, kind: /s$/.test(w.option) ? 'many' : 'one', need: ecs }], ...(ecs ? [['cluster', { name: 'cluster', kind: 'one' }]] : [['filters', { name: 'filters', kind: 'many' }]])]), text: '' };
      } else r.args.push(t);
    }
    return r;
  }

  // ---------- 文にする ----------

  function describe(list, hint) {
    const r = read(list);
    const warnings = [];
    const add = (level, text, at) => { const w = { level, text, at }; warnings.push(w); return w; };
    let secret = null; // 結果に秘密の値が入ることの注意
    const get = (name) => r.opts.find((o) => o.name === name) || null;
    const values = (name) => r.opts.filter((o) => o.name === name).flatMap((o) => o.values);
    const joined = (l) => (l.length ? l.map((t) => show(t)).join('、') : '…');
    const isS3 = (t) => {
      const k = known(t);
      if (k !== null) return /^s3:\/\//.test(k);
      const first = /^\uE000(\d+)\uE000/.exec(t.s);
      if (!first) return /^s3:\/\//.test(t.s);
      const v = hint(t.parts[first[1]]);
      return v ? /^s3:\/\//.test(v) : undefined;
    };
    const service = r.service && fixed(r.service) ? r.service.s : '';
    const op = r.op && fixed(r.op) ? r.op.s : '';
    const label = services.get(service) || (service && q(service));
    const { spec } = r;
    const key = spec ? spec.key : `${service} ${op}`;

    // ----- エラーになるもの -----
    function failure() {
      const bare = r.opts.find((o) => o.bare);
      if (bare) return [`${q(bare.written)} の値がない`, bare.at];
      const empty = r.opts.find((o) => o.name === 'output' && o.values[0] && o.values[0].s === '');
      if (empty) return [`${q('--output')} の値が空な`, empty.at];
      const out = values('output').find((t) => known(t) !== null && !OUTPUTS.test(known(t)));
      if (out) return [`${q(known(out))} という形式はない`, out];
      if (!spec) return null;
      if (key === 's3 sync' && r.opts.some((o) => o.written === '--recursive')) return [`${q('sync')} に ${q('--recursive')} はない（付けなくても、中のフォルダーまで含む）`, r.opts.find((o) => o.written === '--recursive').at];
      const places = r.args.filter((t) => t.s !== '-');
      if (/^s3 (?:cp|mv|sync|rm|mb|rb)$/.test(key) && r.args.length === spec.count && places.length && places.every((t) => isS3(t) === false)) return [`${spec.count > 1 ? '元と先のどちらにも' : `${show(places[0])} の前に`} ${q('s3://')} がない`, places[0]];
      if (key === 's3 ls' && r.args[0] && /^(?:\.{1,2}(?:[\\/]|$)|~|[A-Za-z]:|\\)/.test(r.args[0].s)) return [`${show(r.args[0])} は手元の場所で、S3 のバケットの名前ではない`, r.args[0]];
      if (key === 'ssm start-session') { const f = session().fail; if (f) return f; }
      const extra = r.args.slice(spec.count).find(fixed);
      if (extra && !r.open) return [`余分な値 ${show(extra)} がある`, extra];
      // 変数の中に、引数がまとめて入っているかもしれないとき
      if (r.open || r.args.some((t) => t.node && t.node.type !== 'string') || get('cli-input-json') || get('generate-cli-skeleton')) return null;
      const need = [...spec.options.values()].find((o) => o.need && !get(o.name));
      if (need) return [`${q(`--${need.name}`)} がない`, r.wait || r.op];
      if (spec.need && r.args.length < spec.count) return [/^s3 /.test(key) ? `${spec.count > 1 && r.args.length ? '先の' : ''}場所がない` : '値が足りない', r.op];
      return null;
    }

    // ----- ssm start-session -----
    // --parameters の値を読む。host=a,portNumber=80 の形か、JSON。読めなければ null
    function parameters(t) {
      const got = new Map();
      if (!t || /^(?:file|fileb|https?):\/\//.test(t.s)) return null;
      const s = t.s.trim();
      if (s[0] === '{') {
        try { for (const [k, v] of Object.entries(JSON.parse(s))) got.set(k, String([v].flat()[0])); } catch { return null; }
        return { got, twice: null };
      }
      let twice = null;
      for (const part of s ? s.split(',') : []) {
        const m = /^\s*(\w+)=\[?(["']?)(.*?)\2\]?$/.exec(part);
        if (!m) return null;
        if (got.has(m[1])) twice = twice || m[1];
        got.set(m[1], m[3]);
      }
      return { got, twice };
    }
    function session() {
      const [target] = values('target');
      const [doc] = values('document-name');
      const [given] = values('parameters');
      const p = parameters(given);
      const who = target ? show(target) : '…';
      const forward = doc && /^AWS-StartPortForwardingSession(ToRemoteHost)?$/.exec(doc.s);
      const plain = `SSH を使わずに、${who} につないで${doc ? `、${show(doc)} の決まりで使う` : '操作する'}`;
      if (given && given.s.trim() === '') return { text: plain, fail: [`${q('--parameters')} の値が空な`, given] };
      if (!p) return { text: plain, fail: null };
      if (p.twice) return { text: plain, fail: [`${q('--parameters')} に ${q(p.twice)} が 2 回ある`, given] };
      const empty = [...p.got].find(([, v]) => v === '');
      if (empty) return { text: plain, fail: [`${q('--parameters')} の ${q(empty[0])} の値が空な`, given] };
      const v = (k) => (p.got.has(k) ? show(given, p.got.get(k)) : '');
      if (!forward || !v('portNumber') || (forward[1] && !v('host'))) return { text: plain, fail: null };
      const from = v('localPortNumber') ? `手元のポート ${v('localPortNumber')}` : '手元の空いているポート';
      return { text: `${from} を、${forward[1] ? `${who} を通して、${v('host')}` : who} のポート ${v('portNumber')} につなぐ`, more: 'Ctrl+C で終わる', fail: null };
    }

    // 結果に入る、人に見せてはいけないもの
    function secrets() {
      const [made, only] = SECRET[key] || [];
      const what = made && (!only || get(only)) ? made
        : key === 'configure get' && r.args.some((t) => /(?:^|\.)aws_secret_access_key$/.test(t.s)) ? '秘密のアクセスキー'
        : key === 'configure get' && r.args.some((t) => /(?:^|\.)aws_session_token$/.test(t.s)) ? 'つなぐときに使うトークン'
        : /^ssm get-parameters?(?:-by-path)?$/.test(key) && get('with-decryption') && !/^--no-/.test(get('with-decryption').written) ? '暗号化して保存した値' : '';
      if (what) secret = add('caution', `結果には、${what}が、そのまま読める形で入っています。画面やログに残さないようにします`);
      if (key === 's3 presign') add('caution', `URL を知っている人は、${values('expires-in').length ? `${joined(values('expires-in'))} 秒` : '1 時間'}たつまで、誰でも開けます。画面やログに残さず、渡す相手にだけ送ります`);
    }

    // ----- ssm send-command -----
    // 動かすコマンドの一覧。ファイルに書いてあるときや、読めない形なら null
    function commandsOf(t) {
      const s = t && known(t);
      if (!s || /^(?:file|fileb|https?):\/\//.test(s)) return null;
      if (/^\s*\{/.test(s)) {
        // 中の " に \ を付けた書き方も読む
        for (const x of [s, s.replace(/\\"/g, '"')]) try { const l = JSON.parse(x).commands; if (l) return [l].flat().map(String); } catch { /* 読めない形 */ }
        return null;
      }
      const m = /(?:^|,)\s*commands=([\s\S]*)$/.exec(s);
      if (!m) return null;
      const body = m[1].replace(/,\s*(?:workingDirectory|executionTimeout)=[\s\S]*$/, '').trim().replace(/^\[([\s\S]*)\]$/, '$1');
      const list = (body.match(/(?:"(?:\\.|[^"\\])*"|'[^']*'|[^,"'])+/g) || []).map((x) => x.trim().replace(/^(["'])([\s\S]*)\1$/, '$2')).filter(Boolean);
      return list.length ? list : null;
    }
    const DOC = { 'AWS-RunShellScript': 'シェルのコマンド', 'AWS-RunPowerShellScript': 'PowerShell のコマンド' };
    function sent() {
      const [doc] = values('document-name');
      const [given] = values('parameters');
      const list = commandsOf(given);
      const kind = doc && DOC[doc.s];
      const what = list ? `${list.slice(0, 3).map(q).join('、')}${list.length > 3 ? ` など ${list.length} 個` : ''}` : '';
      return kind ? `${kind}${what ? ` ${what} ` : ''}を動かす` : `ドキュメント ${doc ? show(doc) : '…'} のコマンド${what ? ` ${what} ` : ''}を動かす`;
    }
    // 向こうで動くコマンドの注意
    function remote() {
      if (key === 'ecs execute-command') { const [t] = values('command'); if (t) inside(known(t) === null ? null : [known(t)], t); }
      if (key !== 'ssm send-command') return;
      const [doc] = values('document-name');
      const [given] = values('parameters');
      if (!doc || !given || !DOC[doc.s]) return;
      const list = commandsOf(given);
      if (doc.s === 'AWS-RunPowerShellScript' && list) { for (const w of root.CmdletExplain.explain(list.join('\n')).warnings) if (w.level !== 'pitfall') add(w.level, w.text, given); } else inside(list, given);
    }
    function inside(list, at) {
      const seen = new Set();
      if (!list) add('caution', root.CmdletUnix.LOST, at);
      else for (const w of root.CmdletUnix.rules(list.join('\n'))) if (!seen.has(w.text) && seen.add(w.text)) add(w.level, w.text, at);
    }

    // ----- s3 -----
    function move() {
      const [from, to] = r.args;
      let [a, b] = [from && isS3(from), to && isS3(to)];
      // どちらかは S3 なので、片方が手元と分かれば、もう片方は S3
      if (a === false && b === undefined) b = true;
      if (b === false && a === undefined) a = true;
      const place = (t, s3) => (t ? (t.s === '.' ? '今いるフォルダー' : `${s3 ? 'S3 の ' : ''}${show(t)}`) : '…');
      const act = a === b || a === undefined || b === undefined ? 'コピーする' : b ? '送る' : '取ってくる';
      if (to && to.s === '-') return `${place(from, true)} の中身を出す`;
      const src = from && from.s === '-' ? '受け取ったもの' : place(from, a);
      const dst = place(to, b);
      if (key === 's3 sync') return `${src} の中の、新しいものと変わったものを、${dst} に${act}${get('delete') ? '。元にないものは、先から消す' : ''}`;
      return `${src}${get('recursive') ? ' の中のものすべて' : ''} を、${dst} に${key === 's3 mv' ? '移す' : act}`.replace('すべて を', 'すべてを').replace('もの を', 'ものを').replace('フォルダー を', 'フォルダーを');
    }
    function where() {
      const [t] = r.args;
      const m = /^(?:s3:\/\/)?([^/]*)(?:\/([\s\S]*))?$/.exec(t.s);
      const all = get('recursive') ? '、フォルダーの中まですべて' : '';
      if (!m[1]) return 'S3 のバケット（入れ物）の一覧を出す';
      if (m[2] === undefined && !fixed(t)) return `S3 の ${show(t)} の一覧を${all}出す`;
      // / で終わらない場所は、フォルダーの中ではなく、名前がそれで始まるものになる
      return `S3 の ${show(t)} ${!m[2] || /\/$/.test(m[2]) ? 'の中' : 'で始まるもの'}の一覧を${all}出す`;
    }

    function render(text) {
      const has = (n) => (n[0] === '@' ? r.args.length >= Number(n[1]) : Boolean(get(n)));
      let s = text;
      for (let k = 0; k < 4; k++) s = s.replace(/\[(!?)([@\w-]+):([^[\]]*)\]/g, (_, no, n, t) => (has(n) === !no ? t : ''));
      return s.replace(/\{([@\w-]+)\}/g, (_, n) => {
        if (n === 'move') return move();
        if (n === 'where') return where();
        if (n === 'session') return session().text;
        if (n === 'filters' || n === 'targets') return conditions(values(n));
        if (n === 'sent') return sent();
        if (n[0] === '@') { const t = r.args[Number(n[1]) - 1]; return t ? `${/^s3 /.test(key) ? 'S3 の ' : ''}${show(t)}`.replace('S3 の S3 の', 'S3 の') : '…'; }
        return joined(values(n));
      });
    }

    function waiting() {
      const w = waits.get(`${service} ${r.wait.s}`);
      if (!w) return { text: `${label} が、決めた状態（${r.wait ? show(r.wait) : '…'}）になるまで待つ`, more: '' };
      const [min, sec] = [Math.floor(w.seconds / 60), w.seconds % 60];
      const ids = values(w.option);
      const who = ids.length ? `${w.what} ${joined(ids)} ` : get('filters') ? `${conditions(values('filters'))} の${w.what}` : w.what;
      return { text: `${get('cluster') ? `ECS のクラスター ${joined(values('cluster'))} の` : service === 'ecs' ? 'ECS の' : 'EC2 の'}${/^[A-Z]/.test(who) ? ' ' : ''}${who}${w.until}まで待つ`, more: `${min ? `${min} 分` : ''}${min && sec ? ' ' : ''}${sec ? `${sec} 秒` : ''}たっても終わらなければ、失敗になる` };
    }

    // 辞書にない操作は、名前のはじめの言葉で決める
    function byName() {
      if (/^(?:describe|list|get|batch-get|head|search|lookup|filter)-/.test(op)) return op === 'get-object' ? 'c' : 'r';
      return /^(?:create|delete|batch-delete|put|batch-write|update|modify|remove|terminate|start|stop|reboot|attach|detach|associate|disassociate|register|deregister|tag|untag|copy|restore|reset|enable|disable|set|add|authorize|revoke|send|publish|cancel|abort|complete|import|upload|allocate|release|purge|replace|rotate|run)-/.test(op) ? 'c' : 'm';
    }

    const more = [];
    let text;
    let effect;
    if (!r.service) {
      effect = get('version') || !list.length ? 'r' : 'm';
      text = get('version') ? 'AWS CLI の版を出す' : list.length ? 'AWS を操作する' : 'AWS CLI の、短い使い方を出す';
    } else if ([r.service, r.op, r.wait, ...r.args].some((t) => t && t.s === 'help')) { text = 'AWS CLI の使い方を出す'; effect = 'r'; }
    else if (op === 'wait' && r.wait) { const w = waiting(); text = w.text; if (w.more) more.push(w.more); effect = 'r'; }
    else if (spec) { text = render(spec.text); effect = spec.effect === 's' ? 'c' : spec.effect; }
    else if (service && op) { effect = byName(); text = `AWS の ${label} で、${q(op)} を動かす`.replace('） で', '）で'); more.push(...{ r: ['調べるだけ'], c: op === 'get-object' ? ['取ってきたものを、ファイルに書く'] : ['AWS の中のものを変える'], m: [] }[effect]); }
    else { text = service ? `AWS の ${label} を操作する`.replace('） を', '）を') : 'AWS を操作する'; effect = 'm'; }

    const tail = /（([^（）]*)）$/.exec(text);
    if (tail && !/\u0002?）$/.test(tail[1])) { more.unshift(tail[1]); text = text.slice(0, tail.index); }
    if (key === 'ssm start-session' && session().more) more.push(session().more);
    if (/^s3 /.test(key)) {
      if (values('exclude').length) more.push(`${joined(values('exclude'))} は除く`);
      if (values('include').length) more.push(`${joined(values('include'))} は含める`);
      if (get('cache-control')) more.push(`キャッシュは ${joined(values('cache-control'))}`);
      if (get('acl')) more.push(`見える範囲は ${joined(values('acl'))}`);
      if (get('storage-class')) more.push(`保存の種類は ${joined(values('storage-class'))}`);
    }
    if (values('region').length) more.push(`地域は ${joined(values('region'))}`);
    if (values('profile').length) more.push(`設定は ${joined(values('profile'))}`);
    if (values('query').length) more.push(`${joined(values('query'))} の部分だけ`);
    const dry = get('dryrun') || get('dry-run');
    if (dry && effect !== 'r') { text = dry.name === 'dryrun' ? `次のことを、実際にはせず、何が起きるかだけを出す: ${text}` : `次のことを、実際にはせず、できる権限があるかだけを確かめる: ${text}`; effect = 'r'; }
    if (get('generate-cli-skeleton')) { text = '引数のひな形を出す'; effect = 'r'; more.length = 0; }
    if (more.length) text += `（${more.join('。')}）`;

    const fail = failure();
    if (fail) {
      const why = `${fail[0]}ので、エラーになり、何もしません`;
      add('pitfall', why, fail[1]);
      text = `${fail[0]}ので、エラーになり、何もしない`;
      effect = 'r';
    }

    // ----- 注意 -----
    if (effect === 'c') {
      const DRY = `先に ${q('--dryrun')} を付けて動かすと、何が起きるかを確かめられます`;
      if (key === 's3 rm') add(get('recursive') ? 'danger' : 'caution', get('recursive') ? `その中のものが、すべて消えます。${DRY}` : 'S3 から消したものは、バケットに前の版を残す設定がなければ、元に戻せません');
      if (key === 's3 sync' && get('delete')) add('caution', `元にないものは、先から消えます。元の場所を間違えると、先のものがすべて消えることもあります。${DRY}`);
      if (key === 's3 mv' && get('recursive')) add('caution', `元のものは、移したあとで消えます。${DRY}`);
      if (key === 's3 rb' && get('force')) add('danger', 'バケットの中のファイルも、すべて消えます');
      if (/^s3 (?:cp|mv|sync)$/.test(key) && values('acl').some((t) => /^public-/.test(t.s))) add('danger', 'インターネットの誰からでも読めるようになります');
      if (key === 'ec2 stop-instances') add('caution', '止めている間は使えません。起動し直すと、公開の IP アドレスが変わることがあります。一時的なディスク（インスタンスストア）の中身は消えます');
      if (key === 'ec2 terminate-instances') add('danger', `消したサーバーは、元に戻せません。止めるだけなら ${q('stop-instances')} を使います`);
      if (key === 'ecs update-service' && values('desired-count').some((t) => t.s === '0')) add('caution', '動かす数が 0 になるので、サービスが止まります');
      if (key === 'cloudformation delete-stack') add('danger', 'スタックで作ったものが、まとめて消えます');
      else if (/^(?:batch-)?delete-/.test(op)) add('caution', '消したものは、元に戻せないことがあります。対象が合っているかを、先に確かめます');
    }
    if (!fail && !dry) remote();
    if (!fail) secrets();
    // --payload は、AWS CLI 2 では base64 として読まれる
    const [payload] = key === 'lambda invoke' && !get('cli-binary-format') && !fail ? values('payload') : [];
    if (payload && !/^fileb:\/\//.test(payload.s)) {
      const k = known(payload);
      if (k === null || /^file:/.test(k) || k.length % 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(k)) add('pitfall', `AWS CLI 2 では、${q('--payload')} ${/^file:/.test(k || '') ? 'に渡したファイルの中身は base64 として読まれます。中身が JSON のままだと' : 'の値は base64 として読まれます。JSON をそのまま書くと'}、エラーになります。${q('--cli-binary-format raw-in-base64-out')} を付けるか、${/^file:/.test(k || '') ? '' : 'ファイルに書いて '}${q('fileb://ファイル')} の形で渡します`, payload);
    }
    if (service && !names.has(service) && !fail) add('pitfall', `${q(service)} という名前のサービスは、AWS CLI 2.44 にはありません。書き間違いなら、エラーになります`, r.service);
    const all = root.CmdletDict.aws.all.get(service);
    if (all && op && op !== 'help' && !spec && !all.has(op) && !fail) add('pitfall', `${q(service)} に ${q(op)} という操作は、AWS CLI 2.44 にはありません。書き間違いなら、エラーになります`, r.op);
    if (get('no-verify-ssl')) add('caution', '相手が本物の AWS かを確かめずにつなぎます', get('no-verify-ssl').at);
    for (const o of r.opts) {
      if (o.eaten) add('pitfall', `${q(o.written)} の値がないので、次の ${show(o.eaten)} が値になります。${show(o.eaten)} は効きません${o.eaten.s === '--dryrun' ? '。確かめるだけのつもりでも、本当に実行されます' : ''}`, o.at);
      for (const t of o.values) if (o.spec.kind === 'many' && /(?:ids|names|services|tasks)$/.test(o.name) && /,/.test(t.s) && !/=/.test(t.s)) add('pitfall', `${q(',')} でつなぐと、全体が 1 つの値として渡ります。空白で区切って並べます`, t);
    }
    if (/^s3 (?:ls|cp|mv|rm|sync)$/.test(key)) for (const t of r.args) if (/^s3:\/\/.*[*?[]/.test(t.s)) add('pitfall', `S3 の場所に書いた ${q('*')} や ${q('?')} は、名前の一部として読まれ、いろいろな名前に合う印にはなりません。${op === 'ls' ? `${show(t, t.s.replace(/[*?[][\s\S]*$/, ''))} とだけ書くと、それで始まるものが出ます` : `フォルダーを書いて、${op === 'sync' ? '' : `${q('--recursive')} と `}${q("--exclude '*' --include '形'")} を付けます`}`, t);

    if (/^s3 (?:cp|mv|sync)$/.test(key)) for (const t of r.args) if (isS3(t) === false && /[*?]/.test(t.s)) add('pitfall', `手元の場所に書いた ${q('*')} や ${q('?')} は、AWS CLI では、いろいろな名前に合う印になりません（Windows では、そういう名前のファイルを探して、エラーになります）。フォルダーを書いて、${op === 'sync' ? '' : `${q('--recursive')} と `}${q("--exclude '*' --include '形'")} を付けます`, t);

    return { r, text, effect, warnings, secret, key, values, conditions, joined };
  }

  // ---------- 引数ごとの説明 ----------

  function rowsOf(d) {
    const { r, key } = d;
    const rows = [];
    const add = (t, text) => t && rows.push({ start: t.start, end: t.end, text });
    add(r.service, services.has(r.service && r.service.s) ? `使うサービス。${services.get(r.service.s)}` : '使うサービス');
    add(r.op, 'すること');
    add(r.wait, '待つこと');
    r.args.forEach((t, k) => add(t, /^s3 (?:cp|mv|sync)$/.test(key) ? ['もとの場所', '先の場所'][k] || '余分な値' : /^s3 /.test(key) ? (k ? '余分な値' : 'S3 の場所') : key === 'lambda invoke' ? '結果を書くファイル' : '渡す値'));
    for (const o of r.opts) {
      const info = texts.get(o.name);
      const one = o.values.length === 1 && known(o.values[0]);
      const v = info && info.values.has(one) ? info.values.get(one) : d.joined(o.values);
      let text = info ? info.text.replace('{v}', () => v).replace('{f}', () => (o.values.length ? d.conditions(o.values) : '…')) : `オプション${o.values.length ? `。値は ${v}` : ''}`;
      if (info && !/\{[vf]\}/.test(info.text) && o.values.length) text += `（${v}）`;
      if (/に合うもの(?:を除く|は含める)$/.test(text) && o.eaten) text = `値がないので、${v} が値になる`;
      rows.push({ start: o.at.start, end: Math.max(o.end, o.at.end), text });
    }
    return rows.sort((a, b) => a.start - b.start);
  }

  // PowerShell から渡すときに、書いたとおりに渡らないもの
  function passing(list, key) {
    const out = [];
    const FILE = `JSON なら、ファイルに書いて ${q(key === 'lambda invoke' ? 'fileb://ファイル' : 'file://ファイル')} の形で渡すと、どの版でも同じになります`;
    for (const t of list) {
      const x = t.node;
      const inner = x.type === 'array' ? x.items : [];
      if (inner.some((y) => y.type !== 'string' || y.parts || y.kind !== 'bare' || y.quoted)) out.push({ level: 'pitfall', at: t, text: `PowerShell 7.3 以降では、${q(',')} でつないだものは、変数や引用符も書いたままの文字で渡ります。${q('" "')} で全体を囲みます` });
      if (x.type !== 'string') continue;
      const lone = /(?:^|[^\\])"/.test(t.s);
      if (lone) out.push({ level: 'pitfall', at: t, text: `Windows PowerShell 5.1 と PowerShell 7.2 まででは、値の中の ${q('"')} が消えて渡ります。7.3 以降では、そのまま渡ります。${FILE}` });
      else if (/\\"/.test(t.s)) out.push({ level: 'pitfall', at: t, text: `PowerShell 7.3 以降では、${q('\\"')} の ${q('\\')} もそのまま渡ります。7.2 までの書き方です。${FILE}` });
      if (x.kind !== 'single' && !x.here && /\[\??[^\]]*`/.test(t.raw)) out.push({ level: 'pitfall', at: t, text: `${q('`')} は、${q('" "')} の中や、囲まずに書いた所では、PowerShell の記号として読まれて消えます。${q("' '")} で囲みます` });
    }
    return out;
  }

  // 引数の、書かなかったときの値（param の $Bucket = 's3://…'）
  const defaults = new WeakMap();
  function hintOf(a) {
    if (!defaults.has(a)) {
      const map = new Map();
      root.PsParse.walk(a.ast, (x) => { if (x.type === 'parameter' && x.value) { const v = a.guess(x.value); if (v !== null) map.set(x.name.name.toLowerCase(), v); } });
      defaults.set(a, map);
    }
    return (p) => (p.known !== null ? p.known : p.node.type === 'var' ? defaults.get(a).get(p.node.name.toLowerCase()) : null);
  }

  // 変数に入れているか、次のコマンドに渡しているもの。画面には出ない
  const kept = new WeakMap();
  function hidden(c, a) {
    if (!c.last || c.node.redirs.some((x) => x.type === 'redir' && x.target && (!x.from || x.from === '1' || x.from === '*'))) return true;
    if (!kept.has(a)) {
      const set = new Set();
      root.PsParse.walk(a.ast, (x) => { if (x.type === 'assign') set.add(x.right); });
      kept.set(a, set);
    }
    return kept.get(a).has(c.pipe);
  }

  const cache = new WeakMap();
  function of(c, a) {
    if (!c.native || c.native.name !== 'aws') return null;
    if (!cache.has(c)) {
      const list = c.node.args.map((x) => token(x, a));
      const d = describe(list, hintOf(a));
      cache.set(c, { text: d.text, effect: d.effect, what: d.effect === 'r' ? '' : d.text, rows: rowsOf(d), warnings: [...d.warnings.filter((w) => w !== d.secret || !hidden(c, a)), ...passing(list, d.key)], inner: null, at: null, block: null, lost: null });
    }
    return cache.get(c);
  }
  function ofLine(line) {
    const list = [...line.matchAll(/(?:"[^"]*"|[^\s"])+/g)].map((m) => ({ s: m[0].replace(/"/g, ''), raw: m[0], start: m.index, end: m.index + m[0].length, parts: [], open: false }));
    const d = describe(list, () => null);
    return { text: d.text, effect: d.effect, warnings: d.warnings.map(({ level, text }) => ({ level, text })) };
  }
  root.CmdletAws = { of, ofLine };
}(typeof window === 'undefined' ? globalThis : window));
