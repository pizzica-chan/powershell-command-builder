/*
 * 構文木をたどって、コマンドの一覧を作り、別名、引数、パイプで渡ってくるものの種類を調べる。
 * 日本語の説明（explain.js）、変更が起きるかの判定（effect.js）、注意（danger.js）、組み立て（builder.js）のどれも、ここの結果を使う
 */
(function (root) {
  'use strict';
  const { parse, kidsOf } = root.PsParse;
  const Bind = root.CmdletBind;
  const Dict = root.CmdletDict;
  const Net = root.NetText;

  // パスやファイルとして書いてある名前（.\a.ps1、C:\x.exe、~/a）
  const isPath = (name) => /^(?:\.{1,2}[\\/]|~[\\/]|[A-Za-z]:|[\\/]|\\\\)/.test(name) || /[\\/]/.test(name);
  // 値が書いたまま決まる文字列。変数などが入っていれば null
  function literal(v) {
    if (!v) return null;
    if (v.type === 'string' && !(v.parts && v.parts.some((p) => p.type !== 'text'))) return v.value;
    if (v.type === 'number') return v.text;
    if (v.type === 'paren' || v.type === 'cast') { const x = only(v.type === 'cast' ? v.child : v.inner); return x ? literal(x) : null; }
    return null;
  }
  // コマンドのない、式だけの文から、その式を取り出す
  function only(p) {
    if (!p) return null;
    if (p.type === 'pipeline') return p.elems.length === 1 && p.elems[0].type === 'cmdexpr' && !p.elems[0].redirs.length ? p.elems[0].expr : null;
    if (Array.isArray(p)) return p.length === 1 ? only(p[0]) : null;
    if (p.type === 'body' || p.type === 'block') return p.named && p.named.length ? null : only(p.body);
    return p;
  }
  // ( ) を外す
  function bare(v) {
    let x = v;
    while (x && x.type === 'paren') { const y = only(x.inner); if (!y) return x; x = y; }
    return x;
  }

  const BUILT_IN = { mkdir: ['New-Item', ['ItemType', 'Directory']], help: ['Get-Help'], 'cd..': ['Set-Location', ['Path', '..']], 'cd\\': ['Set-Location', ['Path', '\\']] };

  // 1 度だけ、決まった値を入れている変数。値が分かれば、書いたのと同じように判断できる
  // texts は文字列、truths は $true と $false と $null、blocks は { }
  function knownText(ast) {
    const texts = new Map();
    const truths = new Map();
    const blocks = new Map();
    const often = new Set();
    const seen = new Set();
    const drop = (n) => { if (n) often.add(String(n).toLowerCase()); };
    root.PsParse.walk(ast, (x) => {
      if (x.type === 'assign') {
        let left = x.left;
        while (left && left.type === 'cast') left = left.child;
        for (const l of left && left.type === 'array' ? left.items : [left]) {
          if (!l || l.type !== 'var') continue;
          const low = l.name.toLowerCase();
          const y = x.op === '=' && left === l && x.right && x.right.type === 'pipeline' ? bare(only(x.right)) : null;
          if (seen.has(low) || !y) { drop(low); seen.add(low); continue; }
          seen.add(low);
          const t = truthOf(y);
          if (y.type === 'scriptblock') blocks.set(low, y);
          else if (t !== undefined && literal(y) === null) truths.set(low, t);
          else if (literal(y) !== null) texts.set(low, literal(y));
          else drop(low);
        }
      } else if (x.type === 'parameter' && x.name) drop(x.name.name);
      else if (x.type === 'foreach' && x.name) drop(x.name.name);
      else if (x.type === 'unary' && /^(?:\+\+|--)$/.test(x.op) && x.child && x.child.type === 'var') drop(x.child.name);
    });
    for (const n of often) for (const m of [texts, truths, blocks]) m.delete(n);
    return { texts, truths, blocks };
  }
  // $true、$false、$null、数の、True か False か。決まらなければ undefined
  function truthOf(v) {
    const y = v && bare(v);
    if (!y) return undefined;
    if (y.type === 'var' && !y.scope && /^(?:true|false|null)$/i.test(y.name)) return /^true$/i.test(y.name);
    if (y.type === 'number') return Number(y.text) !== 0;
    if (y.type === 'unary' && /^(?:!|-?not)$/i.test(y.op)) { const t = truthOf(y.child); return t === undefined ? t : !t; }
    return undefined;
  }

  function analyze(src) {
    const tree = parse(src);
    const commands = [];
    const byNode = new Map(); // 構文木の command → commands の 1 つ
    const kinds = new Map(); // 式 → 中身の種類（NetText.PROPS の名前）
    const funcs = new Map(); // この入力で作った関数の名前（小文字） → 構文木
    const aliases = new Map(); // この入力で付けた別名
    const vars = new Map(); // 変数の名前（小文字） → 最後に入れたものの種類
    const assigned = new Set();
    const gone = new Set(); // この入力で消した別名
    const known = knownText(tree.ast); // 1 度だけ、決まった値を入れている変数

    (function find(x) {
      if (x.type === 'function' && x.kind !== 'class') funcs.set(String(x.name).toLowerCase().replace(/^(?:global|script|local|private):/, ''), x);
      for (const k of kidsOf(x)) find(k);
    }(tree.ast));

    // 書いてある文字列か、決まった文字列を入れた変数の中身。分からなければ null
    const text = (v) => { const y = v && bare(v); return !v ? null : literal(v) !== null ? literal(v) : y && y.type === 'var' && !y.scope && known.texts.has(y.name.toLowerCase()) ? known.texts.get(y.name.toLowerCase()) : null; };
    // 値のない引数（スイッチ）と、True か False を書く引数の値。true、false、決まらなければ undefined。引数がなければ false
    const truth = (b) => {
      if (!b) return false;
      if (!b.value) return true;
      const y = bare(b.value);
      const t = truthOf(y);
      if (t !== undefined) return t;
      if (y && y.type === 'string') return /^(?:true|1)$/i.test(literal(y) || '') ? true : /^(?:false|0)$/i.test(literal(y) || '') ? false : undefined;
      return y && y.type === 'var' && !y.scope && known.truths.has(y.name.toLowerCase()) ? known.truths.get(y.name.toLowerCase()) : undefined;
    };

    // コマンドの名前を調べる
    function resolve(node) {
      const n = node.name;
      // & $cmd のように、決まった文字列を入れた変数で動かすときは、その中身で調べる
      const word = n && n.type === 'string' ? literal(n) : n && node.inv ? text(n) : null;
      const out = { node, start: node.start, end: node.end, nameNode: n, word, kind: 'dynamic', name: '', alias: null, spec: null, info: null, native: null, bind: null, func: null, parent: null, pipe: null, at: 0, piped: false };
      if (node.inv === '.' && word !== null) out.dot = true;
      if (n && n.type === 'scriptblock') { out.kind = 'block'; return out; }
      if (word === null || word === '') return out;
      let name = word;
      const low = name.toLowerCase();
      if (funcs.has(low)) { out.kind = 'function'; out.func = funcs.get(low); out.name = out.func.name; return out; }
      if (aliases.has(low)) { out.alias = { to: aliases.get(low), own: true }; name = aliases.get(low); }
      // 別名の別名も、たどる
      for (let k = 0; k < 9 && out.alias && aliases.has(name.toLowerCase()); k++) name = aliases.get(name.toLowerCase());
      const std = gone.has(low) ? null : Bind.aliases.get(out.alias ? name.toLowerCase() : low);
      if (std) { if (!out.alias) out.alias = std; name = std.to; }
      if (out.alias && out.alias.own && funcs.has(name.toLowerCase())) { out.kind = 'function'; out.func = funcs.get(name.toLowerCase()); out.name = out.func.name; return out; }
      // PowerShell に組み込まれている関数
      const made = BUILT_IN[name.toLowerCase()];
      if (made) { if (!out.alias || name.toLowerCase() !== out.alias.to.toLowerCase()) out.builtIn = name; name = made[0]; }
      // Microsoft.PowerShell.Management\Get-Item の形
      const part = /^[\w.]+\\([\w-]+)$/.exec(name);
      if (part && Bind.specOf(part[1])) name = part[1];
      out.name = name;
      out.spec = Bind.specOf(name);
      if (!out.spec && /^[a-z]+$/i.test(name) && Bind.specOf(`Get-${name}`) && !Dict.nativeOf(name)) { out.short = true; name = `Get-${name}`; out.name = name; out.spec = Bind.specOf(name); }
      if (out.spec) {
        out.kind = 'cmdlet';
        out.name = out.spec.name;
        out.info = Dict.infoOf(out.name);
        out.bind = Bind.bind(out.spec, node.args);
        out.help = out.bind.unknown.some((u) => u.node.name === '?');
        // curl や sc のように、5.1 だけの別名。引数がプログラムのものなら、プログラムとして読む
        if (std && std.only === '5' && Dict.nativeOf(`${low}.exe`) && (out.bind.unknown.length || (low === 'sc' && Dict.nativeForm(Dict.nativeOf('sc.exe'), src.slice(n.end, node.end).trim()).text !== Dict.nativeOf('sc.exe').sum))) {
          return { ...out, kind: 'native', native: Dict.nativeOf(`${low}.exe`), name: low, alias: null, alias5: out.name, exe: true, spec: null, info: null, bind: null };
        }
        if (made && made[1]) {
          const at = n.end;
          const [k, v] = made[1];
          out.bind.bound.push({ param: out.spec.params.find((p) => p.name === k), value: { type: 'string', kind: 'bare', value: v, start: at, end: at }, node: null, arg: n, hidden: true });
        }
        return out;
      }
      out.native = Dict.nativeOf(name);
      if (out.native) { out.kind = 'native'; return out; }
      out.kind = isPath(name) || /\.(?:ps1|exe|bat|cmd|com|msc|vbs|lnk|msi|cpl)$/i.test(name) ? 'file' : 'unknown';
      return out;
    }

    const textOf = (x) => (x ? src.slice(x.start, x.end) : '');

    // 式の中身の種類
    function kindOf(x, ctx) {
      if (!x) return '';
      switch (x.type) {
        case 'var': {
          const low = x.name.toLowerCase();
          if (low === '_' || low === 'psitem') return ctx.item || '';
          if (low === 'error') return 'error';
          return vars.get(low) || '';
        }
        case 'paren': return kindOf(x.inner, ctx);
        case 'subexpr': case 'arrayexpr': return x.body && x.body.length === 1 ? kindOf(x.body[0], ctx) : '';
        case 'pipeline': return pipeKind(x, ctx);
        case 'cast': return /datetime/i.test(x.to.name) ? 'date' : kindOf(x.child, ctx);
        case 'index': return kindOf(x.target, ctx);
        case 'member': {
          const p = x.name.type === 'string' ? String(x.name.value).toLowerCase() : '';
          if (x.static && x.target.type === 'type' && /datetime/i.test(x.target.name)) return 'date';
          if (/^(?:last\w*time|creationtime|starttime|date|timecreated|timegenerated|lastlogon|lastlogondate|passwordlastset|whencreated|whenchanged)$/.test(p)) return 'date';
          if (p === 'directory' || p === 'parent') return 'file';
          if (p === 'group') return kindOf(x.target, ctx);
          return '';
        }
        case 'call': {
          const p = x.name.type === 'string' ? String(x.name.value) : '';
          if (/^Add(?:Days|Hours|Minutes|Seconds|Months|Years|Milliseconds)$/i.test(p)) return 'date';
          return '';
        }
        default: return '';
      }
    }
    function pipeKind(p, ctx) {
      let kind = '';
      for (const e of p.elems || []) {
        if (e.type === 'cmdexpr') { kind = kindOf(e.expr, ctx); continue; }
        const c = byNode.get(e) || resolve(e);
        const low = c.name.toLowerCase();
        if (Net.OUTPUT[low]) kind = Net.OUTPUT[low];
        else if (low === 'foreach-object' || (low === 'select-object' && c.bind.get('ExpandProperty'))) kind = '';
        else if (!Net.SAME.has(low)) kind = '';
      }
      return kind;
    }

    // ctx: { item: $_ の中身の種類, parent: 外側のコマンド, inFunc }
    function visit(x, ctx) {
      if (Array.isArray(x)) { for (const y of x) visit(y, ctx); return; }
      if (!x) return;
      switch (x.type) {
        case 'pipeline': {
          let kind = '';
          let before = null;
          x.elems.forEach((e, k) => {
            const sub = { ...ctx, piped: k > 0 };
            if (e.type !== 'command') {
              visit(e, ctx);
              kind = kindOf(e.expr, ctx);
              before = e;
              return;
            }
            const c = resolve(e);
            c.parent = ctx.parent || null;
            c.func0 = ctx.func || null;
            c.pipe = x;
            c.at = k;
            c.piped = k > 0;
            c.before = before;
            c.getKind = kind;
            c.last = k === x.elems.length - 1;
            // 関数は、作る前には呼び出せない
            if (c.kind === 'function' && !ctx.func && c.func.start > c.start) c.early = true;
            commands.push(c);
            byNode.set(e, c);
            before = c;
            const low = c.name.toLowerCase();
            // $_ の中身になるもの。Where-Object などの { } の中では、渡ってきたもの
            const item = c.piped ? kind : '';
            const inner = { ...sub, parent: c, item: item || (c.kind === 'cmdlet' && /^(?:invoke-command|start-job)$/.test(low) ? '' : ctx.item) };
            if (e.name && e.name.type !== 'string') visit(e.name, inner);
            // Get-ADUser -Filter { Name -like 'a*' } の { } は、コマンドではなく条件の文字列
            const asText = c.bind && c.spec.module === 'ActiveDirectory' && c.bind.get('Filter');
            for (const a of e.args) if (!asText || a !== asText.value) visit(a, inner);
            for (const r of e.redirs) visit(r, inner);
            if (/^(?:set|new)-alias$/.test(low) && c.bind) {
              const n = c.bind.get('Name');
              const v = c.bind.get('Value');
              if (n && v && literal(n.value) && literal(v.value)) { aliases.set(literal(n.value).toLowerCase(), literal(v.value)); gone.delete(literal(n.value).toLowerCase()); }
            }
            if (/^remove-(?:alias|item)$/.test(low) && c.bind) {
              const v = literal((c.bind.get('Name') || c.bind.get('Path') || c.bind.get('LiteralPath') || {}).value);
              const m = v && (low === 'remove-alias' ? [v, v] : /^alias:[\\/]?(.+)$/i.exec(v));
              if (m) { gone.add(m[1].toLowerCase()); aliases.delete(m[1].toLowerCase()); }
            }
            for (const name of ['OutVariable', 'PipelineVariable']) { const o = c.bind && c.bind.get(name); if (o && literal(o.value)) assigned.add(literal(o.value).replace(/^\+/, '').toLowerCase()); }
            if (Net.OUTPUT[low]) kind = Net.OUTPUT[low];
            else if (low === 'foreach-object' || (low === 'select-object' && c.bind.get('ExpandProperty'))) kind = '';
            else if (!Net.SAME.has(low)) kind = '';
          });
          return;
        }
        case 'assign': {
          visit(x.right, ctx);
          let left = x.left;
          while (left && (left.type === 'cast' || left.type === 'attrarg')) left = left.child || left.value;
          if (left && left.type === 'var') {
            assigned.add(left.name.toLowerCase());
            if (left.scope.toLowerCase() !== 'env') vars.set(left.name.toLowerCase(), x.op === '=' ? kindOf(x.right, ctx) : vars.get(left.name.toLowerCase()) || '');
          }
          visit(x.left, ctx);
          return;
        }
        case 'foreach': {
          visit(x.list, ctx);
          if (x.name) {
            vars.set(x.name.name.toLowerCase(), kindOf(x.list, ctx));
            assigned.add(x.name.name.toLowerCase());
          }
          visit(x.body, ctx);
          return;
        }
        case 'function': {
          const inner = { item: '', parent: null, func: x };
          for (const p of x.params || []) visit(p, inner);
          visit(x.body, inner);
          return;
        }
        case 'try': {
          visit(x.body, ctx);
          for (const c of x.catches) visit(c, { ...ctx, item: 'error' });
          visit(x.final, ctx);
          return;
        }
        case 'member': case 'call': case 'index':
          kinds.set(x, kindOf(x.target, ctx));
          break;
        case 'var':
          kinds.set(x, kindOf(x, ctx));
          break;
        default:
      }
      for (const k of kidsOf(x)) visit(k, ctx);
    }
    visit(tree.ast, { item: '', parent: null, func: null });
    commands.sort((a, b) => a.start - b.start || b.end - a.end);

    // コマンドの中で直に使っている { } の中か
    // True か False だけが入る変数（[switch] と [bool] を付けたものと、$true、$false、Test-Path などの結果を入れたもの）
    const flags = new Set([...src.matchAll(/\[(?:switch|bool|boolean)\]\s*\$(\w+)|\$(\w+)\s*=\s*(?:\$(?:true|false)\b|Test-Path\b|[^\n;]*(?:-Quiet|\.(?:TcpTestSucceeded|Success|Exists|HasExited))\s*(?=[;\n}]|$))/gi)].map((m) => (m[1] || m[2]).toLowerCase()));
    return { src, tree, flags, text, truth, blocks: known.blocks, ast: tree.ast, commands, byNode, kinds, funcs, vars, assigned, textOf };
  }

  root.CmdletAnalyze = { analyze, literal, only, bare, isPath };
}(typeof window === 'undefined' ? globalThis : window));
