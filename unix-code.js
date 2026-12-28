/*
 * 文字列で渡したプログラム（python3 -c "…"、awk '…'、sed '…' など）の中で、コマンドを動かす所と、ファイルに書く所を探す。
 *
 * program(name, code, x)  python、perl、ruby、node、php のプログラム
 * awk(code, x)            awk のプログラム
 * sed(code)               sed の命令。動かすものと書き込み先を { runs, files, clears } で返す。clears は、どの行にも何も残らないか。most は、はじめの何行かしか残らないか
 *
 * x は、見つけたものを渡す先。run(行) はシェルで動かすもの、say(重さ, 文) は注意、file(場所, 書き足すだけか) は書き込み先
 */
(function (root) {
  'use strict';

  const LOST = '動かす中身は、ここからは分かりません。何が動くかを、先に確かめてから動かします';
  const STDIN = '受け取った文字を、そのままコマンドとして動かします。先に中身を読んで、確かめてから動かします';
  const DIR = 'フォルダーを、中のものごと消します。ごみ箱には入らず、元に戻せません';
  const FILE = '消したファイルはごみ箱に入らず、元に戻せません';
  const REMOTE = 'ネットの先の相手が、このマシンでコマンドを動かせるようになります。相手と、することが分かっていないときは、動かしてはいけません';
  const DEEP = 4; // プログラムの中のプログラムを、たどる深さ
  const LONG = 20000; // これより長いものは調べない

  const LANG = /^(python|py|perl|ruby|node|php)[\d.]*$/;
  // すぐ後ろにプログラムを書くオプション
  const CODE = { python: /^-[a-zA-Z]*c$/, py: /^-c$/, perl: /^-[a-zA-Z0-9]*[eE]$/, ruby: /^-[a-zA-Z]*e$/, node: /^(?:-[ep]|-pe|--eval|--print)$/, php: /^-r$/ };
  // 付けても、プログラムを標準入力から読むことが変わらないオプション
  const PLAIN = /^(?:--?|-[uBEIsSObq]+|-[wWT]|--no-warnings|--input-type=\w+)$/;
  /** 後ろに書いたプログラムが、何番目の言葉か。なければ -1 */
  function codeAt(name, args) {
    const own = CODE[(LANG.exec(name) || [])[1]];
    const at = own ? args.findIndex((t) => own.test(t)) : -1;
    return at >= 0 && args[at + 1] !== undefined ? at + 1 : -1;
  }
  const fromInput = (name, args) => LANG.test(name) && args.every((t) => PLAIN.test(t));

  const TEXT = '(?:"(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\'|`(?:\\\\[\\s\\S]|[^`\\\\])*`)';
  const START = new RegExp(`^[fFrRbBuU]{0,2}(${TEXT})`);
  const plain = (s) => s.slice(1, -1).replace(/\\([\s\S])/g, (m, ch) => ({ n: '\n', t: '\t' }[ch] || ch));
  const quote = (w) => (/^[\w./=:@%+,-]+$/.test(w) ? w : `'${w.replace(/'/g, "'\\''")}'`);

  // コメントを空白にしたもの（text）と、さらに文字列の中身も伏せたもの（bare）。どちらも、もとと同じ長さ
  function strip(name, code) {
    const hide = (s, ch) => s.replace(/[^\n]/g, ch);
    // /…/ の中の言葉や引用符は、数えない
    const regex = /^(?:perl|ruby|node|awk)/.test(name) ? '|(?<=(?:^|[=(,~!;{}&|]|\\b(?:if|unless|while|until|and|or|not|split|grep|return|case))\\s*)\\/(?![/*])(?:\\\\.|\\[[^\\]\\n]*\\]|[^/\\n\\\\])+\\/' : '';
    const slashes = /^(?:node|php)/.test(name) ? '|(?<![\\\\:/])\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/' : '';
    const sharp = /^node/.test(name) ? '' : '|(?<![^\\s;{}])#[^\\n]*';
    const tick = /^(?:perl|ruby|node|php)/.test(name) ? '|`(?:\\\\[\\s\\S]|[^`\\\\])*`' : '';
    const re = new RegExp(`'{3}[\\s\\S]*?'{3}|"{3}[\\s\\S]*?"{3}|'(?:\\\\[\\s\\S]|[^'\\\\])*'|"(?:\\\\[\\s\\S]|[^"\\\\])*"${tick}${regex}${slashes}${sharp}`, 'g');
    const isText = (m) => /^["'`]/.test(m);
    return {
      text: code.replace(re, (m) => (isText(m) ? m : hide(m, ' '))),
      bare: code.replace(re, (m) => (isText(m) ? m[0] + hide(m.slice(1, -1), '\u0004') + m[0] : hide(m, ' '))),
    };
  }

  // かっこの中の ("rm -rf /")、(["rm", "-rf", d])、("rm", "-rf", "/") を、シェルの 1 行にする。
  // 変数の所は、中身の分からない "$_v" にする。はじめが文字列でなければ null
  function given(rest) {
    const one = START.exec(rest);
    if (one) {
      const next = rest.slice(one[0].length);
      if (/^\s*(?:[);\n}]|,\s*(?:\w+\s*=|\{|function|\()|$)/.test(next)) return plain(one[1]);
      // "rm -rf " + d や、"rm -rf %s" % d
      if (/^\s*(?:[+%]|\.(?!\w)|\.format\b)/.test(next)) return `${plain(one[1])}$_v`;
    }
    const m = new RegExp(`^([[(]?)\\s*((?:${TEXT}|[\\w.$@]+)(?:\\s*,\\s*(?:${TEXT}|[\\w.$@]+(?!\\s*[=(\\w])))*)\\s*,?\\s*(?:[\\])},;\\n]|$)`).exec(rest);
    if (!m) return null;
    const items = m[2].match(new RegExp(`${TEXT}|[^\\s,]+`, 'g')) || [];
    if (!/^["'`]/.test(items[0] || '')) return null;
    return items.map((t) => (/^["'`]/.test(t) ? quote(plain(t)) : '"$_v"')).join(' ');
  }
  // その名前の関数を呼ぶ所。value は渡した文字列（決まらなければ null）、rest はかっこの後ろ、at はその位置
  function callsOf(code, names) {
    const out = [];
    for (const m of code.bare.matchAll(new RegExp(`(?<![\\w$])(?:${names})(?!\\w)\\s*\\(?\\s*`, 'g'))) {
      const at = m.index + m[0].length;
      const paren = /\(\s*$/.test(m[0]);
      if (!paren && !/^["']/.test(code.bare.slice(at))) continue;
      const rest = code.text.slice(at);
      out.push({ value: given(rest), rest, at });
    }
    return out;
  }

  function program(name, source, x, deep = 0) {
    if (source.length > LONG || deep > DEEP) return;
    const code = strip(name, source);
    const { bare, text } = code;
    if (/\b(?:rmtree|remove_tree|rm_rf|rm_r|remove_entry_secure|remove_dir)\b/.test(bare) || (/\b(?:rmSync|rmdirSync|rm|rmdir)\s*\(/.test(bare) && /\brecursive\b/.test(text))) x.say('danger', DIR);
    else if (/\b(?:unlink(?:Sync)?|rmSync|rmdir(?:Sync)?|removedirs)\b|\b(?:os|File|FileUtils)\.(?:remove|delete|rm)\b/.test(bare)) x.say('caution', FILE);
    const python = /^py/.test(name);
    const node = /^node/.test(name);
    let lost = false;
    for (const c of callsOf(code, `system|popen\\d?|shell_exec|passthru|proc_open|check_output|check_call|Popen|getoutput|getstatusoutput|execSync|(?:subprocess\\.)(?:run|call)${python ? '' : '|exec'}`)) {
      const by = bare.slice(0, c.at);
      // db.exec(…) や /a/.exec(…) は、コマンドではない
      const other = /\bexec\s*\(\s*$/.test(by) && (/[.>]\s*exec\s*\(\s*$/.test(by) || node) && !/child_process/.test(text);
      if (other) continue;
      if (c.value !== null) x.run(c.value); else if (!/^\s*\)/.test(c.rest)) lost = true;
    }
    // os.execv('/bin/rm', ['rm', '-rf', '/']) と、spawn('rm', ['-rf', '/'])。先に動かすもの、次に渡すものを書く
    for (const m of text.matchAll(new RegExp(`(?<![\\w$])(?:(os\\.(?:exec|(?:posix_)?spawn)[a-z]*\\((?:\\s*os\\.P_\\w+\\s*,)?)|(?:spawn|execFile)(?:Sync)?\\()\\s*(${TEXT})\\s*(?:,\\s*([\\s\\S]*))?`, 'g'))) {
      if (bare[m.index] !== text[m.index]) continue;
      const args = (m[3] && given(m[3])) || '';
      x.run(`${quote(plain(m[2]))} ${m[1] ? args.replace(/^\S+\s*/, '') : args}`);
    }
    if (/(?<![\w$])os\.(?:exec|(?:posix_)?spawn)[a-z]*\(\s*[A-Za-z_](?!s\.P_)/.test(bare)) lost = true;
    // perl の system $cmd と、ruby の system cmd。かっこを書かないもの
    if ((/^perl/.test(name) && /(?<![\w$@%&.:>])(?:system|exec)\s+(?!@ARGV\b)[$@]\w/.test(bare)) || (/^ruby/.test(name) && /(?<![\w$@.:])(?:system|exec)[ \t]+(?!(?:if|unless|or|and|do|rescue)\b)[@$]?[a-z_]\w*[ \t]*(?:$|[;\n}])/.test(bare))) lost = true;
    // ` ` と %x( ) と qx( ) は、中身をシェルで動かす
    if (/^(?:perl|ruby|php)/.test(name)) for (const m of text.matchAll(/`((?:\\[\s\S]|[^`\\])*)`|(?:%x|\bqx)\s*(?:\(([^)]*)\)|\{([^}]*)\}|\/([^/]*)\/)/g)) if (bare[m.index] === m[0][0]) {
      // 中の変数は、中身の分からないものとみなす
      const own = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').replace(/#\{[^{}]*\}|\{\$[^{}]*\}|\$\{\w+\}|(?<!\\)[$@][A-Za-z_]\w*/g, '$_v');
      if (/^\s*"?\$_v"?\s*$/.test(own)) lost = true; else x.run(own);
    }
    // 文字列を、もう一度プログラムとして動かすもの
    for (const c of callsOf(code, python ? '(?<!\\.)(?:eval|exec)' : node ? '(?<!\\.)eval|new Function' : '(?<!\\.)eval')) {
      if (c.value !== null) program(name, c.value, x, deep + 1); else if (!/^\s*\)/.test(c.rest)) lost = true;
    }
    if (/^(?:perl|ruby)/.test(name) && /(?<![\w.$])eval\s+[$@]?\w/.test(bare)) lost = true;
    if (lost) x.say('caution', LOST);
    if (/\bsocket\b/i.test(bare) && (/\b(?:dup2|pty|spawn)\b/.test(bare) || /\/bin\/(?:ba)?sh/.test(text))) x.say('danger', REMOTE);
    for (const [path, more] of written(code)) x.file(path, more);
  }
  // プログラムの中で書き換えるファイル。[場所, 書き足すだけか]
  function written(code) {
    const out = [];
    const each = (re, fn) => { for (const m of code.text.matchAll(new RegExp(re, 'g'))) if (code.bare[m.index] === code.text[m.index]) fn(m); };
    each(`\\bopen\\w*\\s*\\(\\s*(${TEXT})\\s*,\\s*(?:mode\\s*=\\s*)?["']([rwaxbt+]+)["']`, (m) => { if (/[wax+]/.test(m[2])) out.push([plain(m[1]), /a/.test(m[2])]); });
    each(`\\b(?:write\\w*|append\\w*|file_put_contents|createWriteStream|truncate\\w*|unlink\\w*|remove|delete|rm\\w*)\\s*\\(\\s*(${TEXT})`, (m) => out.push([plain(m[1]), /^append/.test(m[0])]));
    each(`\\b(?:copy\\w*|cp|rename\\w*|move|mv|replace)\\s*\\([^()]*,\\s*(${TEXT})\\s*\\)`, (m) => out.push([plain(m[1]), false]));
    each(`\\bPath\\s*\\(\\s*(${TEXT})\\s*\\)\\s*\\.\\s*(?:write_\\w+|unlink|rename|replace)`, (m) => out.push([plain(m[1]), false]));
    // perl の open(F, '>', 'a') と open(F, '>a')
    each('\\bopen\\b[^;]*?,\\s*["\'](\\+?>>?)\\s*(?:["\']\\s*,\\s*["\'])?([^"\']+)["\']', (m) => out.push([m[2], m[1] === '>>']));
    return out;
  }

  function awk(source, x) {
    if (source.length > LONG) return;
    const { bare, text } = strip('awk', source);
    const done = new Set();
    // 動かすものを書いた式。"rm " $1 のように、文字列と、中身の分からない変数をつなぐ
    const joined = (from, to, again) => {
      const part = text.slice(from, to).trim();
      if (!part || done.has(part)) return;
      done.add(part);
      // cmd = "date"; cmd | getline のように、変数に入れてあるもの
      if (/^\w+$/.test(part) && !again) {
        const puts = [...bare.matchAll(new RegExp(`(?<![\\w$])${part}\\s*=(?![=~])\\s*([^;\\n}]*)`, 'g'))];
        for (const m of puts) joined(m.index + m[0].length - m[1].length, m.index + m[0].length, true);
        if (puts.length) return;
      }
      if (!/^\(*\s*"/.test(part)) { x.say('caution', LOST); return; }
      x.run(part.replace(/^\(+|\)+$/g, '').replace(/"((?:\\.|[^"\\])*)"|[^"]+/g, (m, s) => (s !== undefined ? plain(m) : m.trim() ? '$_v' : '')));
    };
    for (const m of bare.matchAll(/\bsystem\s*\(/g)) {
      const from = m.index + m[0].length;
      let to = from;
      for (let deep = 1; to < bare.length; to++) if (bare[to] === '(') deep++; else if (bare[to] === ')' && !--deep) break;
      joined(from, to);
    }
    for (const m of bare.matchAll(/([^;{}\n|]*)\|&?\s*getline\b/g)) {
      const to = m.index + m[1].length;
      // while (("ls" | getline x) > 0) なら、閉じていない ( の後ろから
      let from = to;
      for (let deep = 0; from > m.index; from--) { const ch = bare[from - 1]; if (ch === ')') deep++; else if (ch === '(' && --deep < 0) break; }
      joined(from, to);
    }
    for (const m of bare.matchAll(/\bprintf?\b[^;{}\n]*?(\|&?|>>?)\s*("\u0004*")/g)) {
      const to = plain(text.slice(m.index + m[0].length - m[2].length, m.index + m[0].length));
      if (m[1][0] === '>') x.file(to, m[1] === '>>');
      else if (/^\s*(?:.*\/)?(?:bash|sh|zsh|dash|ksh)\s*$/.test(to)) x.say('caution', STDIN);
      else x.run(to);
    }
  }

  // quiet は、-n があるか
  function sed(src, quiet = false) {
    let gone = false; // すべての行を消す d があるか
    let blank = false; // すべての行を空にする z のあとか
    let prints = false;
    let maybe = false; // b や t で、先に進むことがあるか
    let most = false; // N;d や 1!d のように、行の終わりか、選んだ 1 行だけが残るものか
    const FEW = 10; // 残る行が、これまでなら、ほとんど消えるとみなす
    let pulled = true; // 飛ばすことがあるものは、N だけか
    const blocks = []; // { } ごとに、いつも動くか
    const runs = []; // null は、読み込んだ行をそのまま動かすもの
    const files = [];
    let i = 0;
    const eat = (re) => { const m = re.exec(src.slice(i)); if (m) i += m[0].length; return m ? m[0] : ''; };
    // 区切りの文字まで。\ の後ろと、正規表現の [ ] の中は、区切りにならない
    const until = (d, regex) => {
      const from = i;
      for (let set = false; i < src.length; i++) {
        const ch = src[i];
        if (ch === '\\') i++;
        else if (regex && ch === '[' && !set) { set = true; if (/^\^?\]/.test(src.slice(i + 1, i + 3))) i += src[i + 1] === '^' ? 2 : 1; }
        else if (set && ch === ']') set = false;
        else if (ch === d && !set) return src.slice(from, i++);
      }
      return src.slice(from);
    };
    const address = () => {
      if (eat(/^(?:[+~]?\d+(?:~\d+)?|\$)/)) return;
      if (src[i] === '/' || src[i] === '\\') { const d = src[i] === '/' ? '/' : src[++i]; i++; until(d, true); eat(/^[IM]+/); }
    };
    while (i < src.length) {
      for (const ch of eat(/^[\s;{}]+/)) if (ch === '{') blocks.push(true); else if (ch === '}') blocks.pop();
      const from = i;
      address();
      if (eat(/^[ \t]*,[ \t]*/)) address();
      eat(/^[ \t!]*/);
      const where = src.slice(from, i).replace(/[ \t]+/g, '');
      // 1~1、/./、/^/ のように、どの行にも（/./ は、空の行のほかに）合うもの
      const every = /^(?:[01]~1|\/(?:\^|\$|\.|\^?\.\*\$?)\/)$/.test(where);
      const [, first, last] = /^(?:(\d+),\$|1,(\d+)!)$/.exec(where) || [];
      // 2~1 は 2 行目からあと、2~0 は 2 行目だけ、1~5 は 5 行に 1 行を選ぶ。! があれば、選んだ行だけが残る
      const [, start, step, not] = /^(\d+)~(\d+)(!?)$/.exec(where) || [];
      const few = start === undefined ? /^(?:\d+|\$)!$/.test(where) || Number(first) > 1 && Number(first) <= FEW + 1 || Number(last) <= FEW
        : not ? step === '0' || Number(step) >= 5 : step === '1' && Number(start) > 1 && Number(start) <= FEW + 1;
      const all = blocks.every(Boolean) && (every || /^(?:1,\$)?$/.test(where));
      const always = all && !maybe;
      const c = src[i++];
      if (c === undefined) break;
      if (c === '{') { blocks.push(always); continue; }
      if (/[dD]/.test(c) && always && !prints) gone = true;
      if (c === 'd' && !prints && pulled && (all || !maybe && blocks.every(Boolean) && few)) most = true;
      if (c === 'z' && always) blank = true;
      if (/[sGgxyN]/.test(c)) blank = false;
      if (/[btTnqQ]/.test(c)) pulled = false;
      // $!N は、最後の行では動かないので、そこで終わることはない
      if (/[btTnNqQ]/.test(c) && !(c === 'N' && where === '$!')) maybe = true;
      if (/[pPl=aicFrRe]/.test(c)) prints = true;
      if (c === 's' || c === 'y') {
        const d = src[i++];
        const what = until(d, c === 's');
        const to = until(d, false);
        const flags = eat(/^[ \t]*[gpiIMm\d]*(?:e[gpiIMm\d]*)?/);
        if (c === 's' && /[pe]/.test(flags)) prints = true;
        // s/.*// と s/./ /g は、もとの中身をすべて消す
        if (c === 's' && always && !/&|\\\d/.test(to) && (/^\^?\.\*\$?$/.test(what) || (what === '.' && /g/.test(flags))) && !/[\dpe]/.test(flags)) blank = true;
        if (c === 's' && /e/.test(flags)) runs.push(null, /\\\d|(?:^|[^\\])&/.test(to) ? '' : to.replace(/\\([\s\S])/g, '$1'));
        if (c === 's' && src[i] === 'w') { i++; files.push(eat(/^[^\n]*/).trim()); }
      } else if (c === 'w' || c === 'W') files.push(eat(/^[^\n]*/).trim());
      else if (c === 'e') runs.push(eat(/^[^\n]*/).trim() || null);
      else if (/[aic]/.test(c)) eat(/^(?:[^\\\n]|\\[\s\S]|\\$)*/);
      else if (/[rR#]/.test(c)) eat(/^[^\n]*/);
      else if (/[:btTv]/.test(c)) eat(/^[^\n;}]*/);
      else if (/[qQlL]/.test(c)) eat(/^[ \t]*\d*/);
    }
    return { runs, files: files.filter(Boolean), clears: gone || ((quiet || blank) && !prints), most };
  }

  root.CmdletUnixCode = { program, awk, sed, codeAt, fromInput, LANG, LOST, STDIN, DIR, FILE, REMOTE };
}(typeof window === 'undefined' ? globalThis : window));
