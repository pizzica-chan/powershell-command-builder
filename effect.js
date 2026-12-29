/*
 * 実行すると何かが変わるかを判定する。
 *   read 変更は見つからず / shell PowerShell の中だけ変わる / maybe 場合による / change 変更あり
 */
(function (root) {
  'use strict';
  const Dict = root.CmdletDict;
  const { literal, only, bare } = root.CmdletAnalyze;
  const { kidsOf } = root.PsParse;

  const ORDER = ['read', 'shell', 'maybe', 'change'];
  const NAMES = { r: 'read', s: 'shell', m: 'maybe', c: 'change' };
  const worst = (a, b) => (ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b);

  // 説明のないコマンドは、名前の動詞から決める（動詞の意味は決まっている）
  const READ_VERBS = /^(?:Get|Test|Find|Show|Measure|Compare|Search|Select|Read|Resolve|Convert|ConvertTo|ConvertFrom|Format|Group|Sort|Join|Split|Watch|Trace|Wait|Out|Write)-/i;
  const SHELL_VERBS = /^(?:Import|New)-(?:Module|Variable|Alias|PSSession\w*|Object)$|^(?:Enter|Exit)-/i;

  function make(a, P) {
    const say = (c) => P.tidy(a.say(c));
    // 変数で決めるスイッチは、値が分からないので、付いていないものとみなす
    const isOn = (b) => a.truth(b) === true;

    // PowerShell の中だけの場所（環境変数、変数、別名、関数）か
    function inShell(c) {
      const b = c.bind && (c.bind.get('Path') || c.bind.get('LiteralPath'));
      const t = b && literal(b.value);
      return Boolean(t && /^(?:env|variable|alias|function):/i.test(t));
    }

    // コマンド 1 つ。{ level, what: 変わることの文 }
    function own(c) {
      const r = known(c);
      // 変数の中身がまだ決まっていないかもしれないときは、変更なしとは言い切れない
      return c.vague && /^(?:read|shell)$/.test(r.level) && c.kind !== 'block' ? { level: 'maybe', what: [say(c)] } : r;
    }
    function known(c) {
      const out = (level, text) => ({ level, what: text && level !== 'read' ? [text] : [] });
      switch (c.kind) {
        case 'cmdlet': {
          const low = c.name.toLowerCase();
          const get = (n) => c.bind.get(n);
          if (c.spec.should && isOn(get('WhatIf'))) return out('read');
          if (c.help) return out('read');
          const info = c.info;
          if (!info) {
            if (READ_VERBS.test(c.name)) return out('read');
            if (SHELL_VERBS.test(c.name)) return out('shell', say(c));
            return out('change', say(c));
          }
          if (low === 'tee-object') return get('Variable') ? out('shell', say(c)) : out('change', say(c));
          if ((low === 'invoke-webrequest' || low === 'invoke-restmethod')) {
            const m = get('Method') && literal(get('Method').value);
            if (get('OutFile')) return out('change', say(c));
            if (get('CustomMethod')) return /^(?:get|head|options)$/i.test(literal(get('CustomMethod').value) || '') ? out('read') : out('maybe', `${say(c)}（送った先で何かが変わることがある）`);
            if (get('Method') ? !/^(?:get|head|options|trace|default)$/i.test(m || '') : get('Body') || get('Form') || get('InFile')) return out('maybe', `${say(c)}（送った先で何かが変わることがある）`);
            return out('read');
          }
          if (low === 'invoke-cimmethod' && get('MethodName') && /^(?:Get|Is|Find|Query)[A-Z]/.test(literal(get('MethodName').value) || '')) return out('read');
          if (info.effect === 'c' && inShell(c) && /-(?:Item|Content|ItemProperty)$/.test(c.name) && c.name !== 'Copy-Item') return out('shell', say(c));
          // -Scope Process なら、この PowerShell の中だけ
          if (low === 'set-executionpolicy' && get('Scope') && /^process$/i.test(a.text(get('Scope').value) || '')) return out('shell', say(c));
          const run = root.CmdletShellCall.ofText(c, a);
          if (run) {
            const e = run.inner.effect;
            return !e ? out('maybe', say(c)) : { level: e.level, what: e.level === 'read' ? [] : e.what.length ? [e.what.join('、')] : [say(c)] };
          }
          const opened = low === 'new-object' && P.openingBy(c);
          if (opened) return out(NAMES[opened.effect], opened.text);
          if (low === 'new-object' && get('ComObject')) return out('maybe', say(c));
          if (low === 'remove-psdrive' || low === 'new-psdrive') return isOn(get('Persist')) ? out('change', say(c)) : out('shell', say(c));
          if (low === 'get-securebootuefi' && get('OutputFilePath')) return out('change', say(c));
          if (low === 'repair-volume' && isOn(get('Scan'))) return out('read');
          // 直すのは -RestoreHealth のときだけ。スプラットで渡すものは分からない
          if (low === 'repair-windowsimage' && !(c.bind && c.bind.splat)) return get('RestoreHealth') ? isOn(get('RestoreHealth')) ? out('change', say(c)) : out('maybe', say(c)) : get('CheckHealth') || get('ScanHealth') ? out('read') : out('maybe', say(c));
          if (low === 'foreach-object') {
            const m = get('MemberName');
            if (m && literal(m.value)) {
              const e = root.NetText.METHODS.get(literal(m.value).toLowerCase());
              if (e && e[0] !== 'r' && !(e[0] === 's' && /^(?:add|remove|clear|sort|reverse)$/i.test(literal(m.value)))) return out(NAMES[e[0]], `受け取ったもの 1 つずつに \u0001${literal(m.value)}\u0002 をする`);
            }
            return out('read');
          }
          if (info.effect === 'i') {
            const b = ['ScriptBlock', 'Expression', 'FilePath'].map(get).find(Boolean);
            // 中のコマンドは別に判定するので、{ } を直に書いてあれば、ここでは変更なしにする
            return !b || (b.value && b.value.type === 'scriptblock') ? out('read') : out('maybe', say(c));
          }
          return out(NAMES[info.effect], say(c));
        }
        case 'native': {
          const other = root.CmdletShellCall.of(c, a);
          if (other) return out(NAMES[other.effect], other.what);
          const f = Dict.nativeForm(c.native, a.src.slice(c.node.args.length ? c.node.args[0].start : c.end, c.node.args.length ? c.node.args[c.node.args.length - 1].end : c.end));
          return out(NAMES[f.effect], f.text);
        }
        case 'function': case 'block': return out('read');
        case 'unknown': return /[^\x21-\x7e]/.test(c.name) ? out('read') : out('maybe', say(c));
        default: return out('maybe', say(c));
      }
    }

    const entered = new Set(); // 中身が動くと分かった、関数と、変数に入れた { }
    // コマンドではない所（書き込み、.NET の呼び出し、変数）の変更
    function parts(x, out, inFunc) {
      // 変数に入れた { } は、入れただけでは中身が動かない。& $sb のように、変数を使ったときに数える
      if (x.type === 'scriptblock' && a.stored.has(x) && !inFunc.has(x)) return;
      if (x.type === 'function' || x.type === 'class') {
        // 関数は、作るだけでは中身が動かない
        out.push({ level: 'shell', text: x.kind === 'class' ? '' : `${{ filter: 'フィルター', configuration: '設定（DSC）', workflow: 'ワークフロー' }[x.kind] || '関数'} \u0001${x.name}\u0002 を作る`.replace('） ', '）') });
        return;
      }
      if (x.type === 'command') {
        const c = a.byNode.get(x);
        if (c) {
          const r = own(c);
          out.push({ level: r.level, text: r.what[0] || '', c });
          // 作る前に呼び出した関数は、動かない
          if (c.func && !c.early && c.func.body && !inFunc.has(c.func)) { entered.add(c.func); parts(c.func.body, out, new Set([...inFunc, c.func])); }
        }
      }
      if (x.type === 'redir' && x.op.startsWith('>') && x.op !== '>&') {
        const t = bare(x.target);
        if (!(t && t.type === 'var' && /^null$/i.test(t.name))) out.push({ level: 'change', text: !x.target ? 'ファイルに書き込む' : x.op === '>>' ? `${P.noun(x.target)} の終わりに書き足す` : `${P.noun(x.target)} に書き込む（もとの中身は消える）` });
      }
      if (x.type === 'var' && x.scope.toLowerCase() !== 'env' && !a.left.has(x) && a.stores.has(x.name.toLowerCase())) {
        for (const b of a.stores.get(x.name.toLowerCase())) if (!inFunc.has(b)) { entered.add(b); for (const k of kidsOf(b)) parts(k, out, new Set([...inFunc, b])); }
        return;
      }
      // 出来事が起きたときに動く { }
      if (x.type === 'command') {
        const c = a.byNode.get(x);
        const act = c && /^Register-\w+Event$/.test(c.name) && c.bind && c.bind.get('Action');
        if (act && act.value && act.value.type === 'scriptblock') {
          const inner = [];
          for (const k of kidsOf(act.value)) parts(k, inner, inFunc);
          out.push(...inner.map((p) => (p.level === 'change' ? { ...p, level: 'maybe', text: p.text && `出来事が起きるたびに、${p.text}` } : p)));
          for (const k of kidsOf(x)) if (k !== act.value && !(k.type === 'param' && k.value === act.value)) parts(k, out, inFunc);
          return;
        }
      }
      if (x.type === 'enum' || x.type === 'exit') out.push({ level: 'shell', text: '', quiet: true });
      if (x.type === 'assign') {
        let left = x.left;
        while (left && left.type === 'cast') left = left.child;
        const v = left && left.type === 'var';
        // ファイルの日時や属性は、項目に値を入れると、ファイルのほうも変わる
        if (left && left.type === 'member' && left.name.type === 'string' && /^(?:LastWriteTime|CreationTime|LastAccessTime)(?:Utc)?$|^(?:IsReadOnly|Attributes)$/i.test(left.name.value)) { out.push({ level: 'change', text: `${P.noun(left)} を変える` }); for (const k of kidsOf(x)) parts(k, out, inFunc); return; }
        out.push({ level: 'shell', text: v && left.scope.toLowerCase() === 'env' ? `環境変数 \u0001${a.textOf(left)}\u0002 を変える（この PowerShell と、ここから動かすプログラムの中だけ）` : '', quiet: true });
      }
      if (x.type === 'unary' && /^(?:\+\+|--)$/.test(x.op)) out.push({ level: 'shell', text: '', quiet: true });
      if (x.type === 'call') {
        const m = P.methodOf(x);
        const name = x.name.type === 'string' ? x.name.value : '';
        if (m) {
          let level = NAMES[m.effect] || 'read';
          // 環境変数は、範囲を書かなければ、この PowerShell の中だけ
          if (/^SetEnvironmentVariable$/i.test(name) && (x.args.length < 3 || /process/i.test(a.textOf(x.args[2])))) level = 'shell';
          if (level !== 'read') out.push({ level, text: level === 'shell' ? '' : m.text });
        } else if (!/^(?:get|is|to|has|find|compare|equals|parse|tryparse|new)/i.test(name)) out.push({ level: 'maybe', text: P.verb(x) });
      }
      for (const k of root.PsParse.partsOf(x)) parts(k, out, inFunc);
    }

    function total(list) {
      let level = 'read';
      for (const p of list) level = worst(level, p.level);
      const pick = (l) => [...new Set(list.filter((p) => p.level === l && p.text).map((p) => p.text))];
      return { level, what: level === 'read' ? [] : pick(level), also: level === 'change' ? pick('maybe') : [] };
    }
    // 入力の全体
    function summary() {
      const out = [];
      for (const k of kidsOf(a.ast)) parts(k, out, new Set());
      if (!out.length && !kidsOf(a.ast).length) return null;
      return total(out);
    }
    // 構文木の一部
    function of(x) {
      const out = [];
      parts(x, out, new Set());
      return total(out);
    }
    return { summary, of, own, entered };
  }

  root.CmdletEffect = { make, worst, ORDER };
}(typeof window === 'undefined' ? globalThis : window));
