/*
 * Linux のコマンドの短い説明と、変更が起きるか。tools/unix/gen.js が Linux 版の辞書から作るので、直接は直さない。
 * 1 行は、名前=ほかの名前 | 変更が起きるか | 説明 | オプション。字下げした行は、上のコマンドの中のもの（git の pull など）
 *   変更が起きるか: r 見つからない、s 今のシェルの中だけ、m 場合による、c 変わる、n 中のコマンドで決まる。3 文字なら、引数が 0 個、1 個、2 個以上のとき
 *   オプション: 付けると答えが変わるものを「m:-f -o」のように書く。c: は、= の後ろに何が変わるかも書く。v: は、後ろの語を値として取るもの。t: は、答えを変えないが、することを書くもの。+r: と +c: は、はじめの引数がその語のときの答え
 */
(function (root) {
  'use strict';
  root.CmdletDict.unixLines = String.raw`
ls=dir | r | ファイルとフォルダーの一覧を表示する | t:-r --reverse=並び順を逆にする | v:-I --ignore --sort --time --time-style --indicator-style --format -w --width -T --tabsize --quoting-style --hide --block-size
ll | r | ファイルとフォルダーの一覧を、詳しい情報付きで表示する（ls -l に付けた別名） | t:-r --reverse=並び順を逆にする | v:-I --ignore --sort --time --time-style --indicator-style --format -w --width -T --tabsize --quoting-style --hide --block-size
la | r | 隠しファイルも含めて、ファイルとフォルダーの一覧を表示する（ls -A に付けた別名） | t:-r --reverse=並び順を逆にする | v:-I --ignore --sort --time --time-style --indicator-style --format -w --width -T --tabsize --quoting-style --hide --block-size
cp | c | ファイルやフォルダーをコピーする | v:-t --target-directory -S --suffix --sparse --no-preserve
mv | c | ファイルやフォルダーを移動する。名前も変えられる | v:-S --suffix -t --target-directory
rm | c | ファイルを消す（ごみ箱には入らない）
mkdir | c | フォルダーを作る | v:-m --mode
rmdir | c | 空のフォルダーを消す（中身があると消さない）
ln | c | ファイルを指すリンクを作る | v:-t --target-directory -S --suffix
touch | c | ファイルの日時を今にする。ファイルがなければ、空のファイルを作る | v:-d --date -t -r --reference --time
file | r | 中身を調べて、ファイルの種類を表示する | c:-C --compile=判定の一覧のファイルを作り直す | t:-z --uncompress=圧縮したファイルの中も調べる | v:-f --files-from -e --exclude --exclude-quiet -F --separator -m --magic-file -P --parameter
stat | r | ファイルの大きさ、権限、日時などの詳しい情報を表示する | v:-c --format --printf --cached
chmod | ccm | ファイルの権限（読み、書き、実行）を変える | c:--reference={v} と同じ権限にする | v:--reference
chown | c | ファイルの所有者とグループを変える | v:--reference --from
chgrp | c | ファイルのグループを変える | v:--reference
tree | r | フォルダーの中身を木の形で表示する | c:-o=結果を {v} に書き込む | v:-L -I -P -o
du | r | ファイルとフォルダーが使っているディスクの量を表示する | v:-d --max-depth --exclude -t --threshold -B --block-size -X --exclude-from --files0-from --time-style
df | r | ファイルシステムごとの空き容量を表示する | v:-t --type -x --exclude-type -B --block-size
mktemp | c | ほかと重ならない名前の、一時ファイルを作る | r:-u --dry-run | v:-p
basename | r | パスから、最後の名前だけを取り出す | v:-s --suffix
dirname | r | パスから、最後の名前を除いたフォルダーの部分を取り出す
realpath | r | シンボリックリンクや .. をなくした、本当の絶対パスを表示する | v:--relative-to
readlink | r | シンボリックリンクが指している先を表示する
truncate | c | ファイルの大きさを、指定した大きさに縮めるか広げる | v:-s --size -r --reference
shred | c | ファイルを繰り返し上書きして、中身を復元しにくくする | v:-n --iterations
find | r | 条件に合うファイルやフォルダーを、中のフォルダーまでたどって探す | c:-delete=見つけたものを消す | c:-fprint=見つけたものの名前を {v} に書き込む | c:-fls=見つけたものを ls -dils の形式で {v} に書き込む | c:-fprintf=見つけたものを、このあとに書く形で {v} に書き込む | c:-fprint0=見つけたものの名前を、ヌル文字で区切って {v} に書き込む | v:-name -iname -type -mtime -mmin -size -maxdepth -exec -printf -path -wholename -ipath -iwholename -regex -iregex -regextype -user -group -perm -newer -newermt -newerct -newerat -newerBt -atime -ctime -amin -cmin -links -inum -samefile -mindepth -execdir -ok -okdir -fprint -D -uid -gid -xtype -fls -fprintf -fprint0 -used -lname -ilname -context -anewer -cnewer -fstype -files0-from
locate=plocate | r | あらかじめ作ってある一覧から、名前にその文字を含むファイルを探す | v:-l --limit -r --regexp
which | r | コマンドの実行ファイルがある場所を表示する
whereis | r | コマンドの実行ファイル、ソース、マニュアルの場所を表示する
tar | m | いくつものファイルを 1 つのファイル（アーカイブ）にまとめる。または、取り出す | c:-x --extract --get=アーカイブから取り出す | c:-r --append=アーカイブの最後に加える（圧縮したアーカイブには使えない） | c:-u --update=アーカイブの中のものより新しいファイルだけを加える | c:-A --catenate --concatenate=アーカイブに、別のアーカイブをつなげる | c:--delete=アーカイブから消す | t:-Z --compress --uncompress=古い方式（.Z）で圧縮や展開をする | t:-W --verify=書き込んだあとで、正しいか確かめる | m:-c --create -t --list -d --diff --compare | +r:list diff which snapshots stats | +c:rm push pull up | v:-f --file -C --directory --exclude --strip-components -T --files-from -X --exclude-from -I --use-compress-program -g --listed-incremental -N --newer --after-date --owner --group -F --info-script --new-volume-script -H --format -K --starting-file -L --tape-length -V --label -b --blocking-factor --record-size --xattrs-include --xattrs-exclude --transform --xform --exclude-ignore --exclude-ignore-recursive --exclude-tag --exclude-tag-all --exclude-tag-under --add-file --sort --mode --mtime --owner-map --group-map --newer-mtime --suffix --to-command --checkpoint-action --quoting-style --index-file --warning --level --rsh-command --rmt-command --pax-option
bsdtar | m | ファイルをアーカイブにまとめる。または、取り出す。zip や 7z、ISO なども取り出せる（macOS の tar と同じもの） | c:-x --extract=アーカイブから取り出す | c:-r --append=アーカイブの最後に加える（圧縮したアーカイブには使えない） | c:-u --update=アーカイブの中のものより新しいファイルだけを加える | t:-Z --compress --uncompress=古い方式（.Z）で圧縮する | m:-c --create -t --list | +r:snapshots stats | +c:rm push pull up | v:-f --file -C --cd --directory --exclude --include --strip-components -T -I --files-from -X --exclude-from -s --format --options --passphrase --use-compress-program -b --block-size --uid --gid --uname --gname --newer --newer-mtime --newer-than --newer-mtime-than --older --older-mtime --older-than --older-mtime-than
gzip | rcc | ファイルを gzip（.gz）で圧縮する | t:-d --decompress --uncompress=圧縮したファイルを元に戻す | r:-c --stdout --to-stdout -l --list -t --test | v:-S --suffix
gunzip | rcc | gzip（.gz）で圧縮したファイルを元に戻す | t:-d --decompress --uncompress=圧縮したファイルを元に戻す | r:-c --stdout --to-stdout -l --list -t --test | v:-S --suffix
zcat | r | gzip（.gz）で圧縮したファイルの中身を、展開して表示する
bzip2 | rcc | ファイルを bzip2（.bz2）で圧縮する | t:-d --decompress=圧縮したファイルを元に戻す | r:-c --stdout -t --test
bunzip2 | rcc | bzip2（.bz2）で圧縮したファイルを元に戻す | t:-d --decompress=元に戻す（書かなくても同じ） | r:-c --stdout
xz | rcc | ファイルを xz（.xz）で圧縮する | t:-d --decompress --uncompress=圧縮したファイルを元に戻す | t:-C --check=壊れていないかを確かめる値（チェックサム）の方式を {v} にする（crc32、sha256 など） | r:-c --stdout --to-stdout -l --list -t --test --info-memory -H --long-help | v:-T --threads --block-size -C --check -F --format -M --memlimit --memory --memlimit-compress --memlimit-decompress -S --suffix
unxz | rcc | xz（.xz）で圧縮したファイルを元に戻す | r:-c --stdout
zip | c | ファイルを zip（.zip）にまとめて圧縮する | cmc:-T --test | m:-sf --show-files | v:-x --exclude -P --password -s --split-size -i --include -O --output-file -Z --compression-method -b --temp-path -ds --dot-size -lf --logfile-path -n --suffixes -t --from-date -tt --before-date -UN --unicode -TT --unzip-command
unzip | c | zip（.zip）の中身を取り出す | r:-l -t -p -c -z -Z | m:-v | v:-d -P -x -O -I
zstd | rcc | ファイルを zstd（.zst）で圧縮する | c:-o=結果を {v} に書き込む | c:--train=書いたファイルから、辞書を作る | t:-d --decompress --uncompress=圧縮したファイルを元に戻す | t:-C --check=壊れていないかを確かめる値（チェックサム）を付ける（書かなくても同じ） | r:-c --stdout -t --test -l --list -b | v:-o -T -D --filelist --format -M --memory --output-dir-flat --output-dir-mirror --patch-from --maxdict
install | c | ファイルをコピーして、同時に権限と所有者も決める（cp と chmod と chown をまとめて行う） | v:-m --mode -o --owner -g --group -t --target-directory
rename | c | たくさんのファイルの名前をまとめて変える（Ubuntu などでは s/前/後/ の形式で書く） | r:-n --nono
mkfifo | c | 名前の付いたパイプ（プロセスどうしでデータを渡すためのファイル）を作る | v:-m --mode
fallocate | c | 中身を書かずに、決まった大きさの領域を確保して、ファイルを作る | v:-l --length -o --offset
ncdu | m | 画面で中をたどりながら、容量を使っている場所を調べる（q で終わる） | c:-o=調べた結果を {v} に書き込む | r:-r -f | v:--exclude -o -f
updatedb | c | locate で使う、ファイルの名前の一覧を新しくする
cat | r | ファイルの中身をそのまま表示する。いくつか指定すると、つなげて表示する
tac | r | ファイルの中身を最後の行から逆の順に表示する | v:-s --separator
nl | r | 行番号を付けて表示する | v:-b --body-numbering -w --number-width -s --number-separator -v --starting-line-number
less | r | ファイルの中身を、1 画面ずつ見る（q で終わる。/ で検索する） | v:-p --pattern -x --tabs -j --jump-target -P --prompt -t --tag -T --tag-file -y --max-forw-scroll -h --max-back-scroll -z --window -b --buffers -o --log-file -O --LOG-FILE -# --shift --wheel-lines --header --line-num-width --lesskey-file --lesskey-src --rscroll --intr
more | r | ファイルの中身を、1 画面ずつ表示する | v:-n --lines
head | r | ファイルの最初の部分を表示する（指定しないと 10 行） | v:-n --lines -c --bytes
tail | r | ファイルの最後の部分を表示する（指定しないと 10 行） | v:-n --lines -c --bytes -s --sleep-interval --pid --max-unchanged-stats
wc | r | 行、単語、バイトの数を数える | v:--files0-from --total
grep | r | パターンに合う行を探して表示する | v:-A --after-context -B --before-context -C --context --include --exclude --exclude-dir -e --regexp -f --file -m --max-count --binary-files -D --devices -d --directories --exclude-from --group-separator --label
egrep | r | 拡張正規表現のパターンに合う行を探して表示する（grep -E と同じ。今は grep -E を使う） | v:-A --after-context -B --before-context -C --context --include --exclude --exclude-dir -e --regexp -f --file -m --max-count --binary-files -D --devices -d --directories --exclude-from --group-separator --label
fgrep | r | その文字を含む行を探して表示する（grep -F と同じ。今は grep -F を使う） | v:-A --after-context -B --before-context -C --context --include --exclude --exclude-dir -e --regexp -f --file -m --max-count --binary-files -D --devices -d --directories --exclude-from --group-separator --label
zgrep | r | gzip で圧縮したファイルの中から、パターンに合う行を探して表示する | v:-A --after-context -B --before-context -C --context --include --exclude --exclude-dir -e --regexp -f --file -m --max-count --binary-files -D --devices -d --directories --exclude-from --group-separator --label
sed | rmm | 1 行ずつ、置き換えや削除などの編集をして出力する | c:-i --in-place=結果を表示する代わりに、ファイルを直接書き換える（.bak のように続けて書くと、元のファイルをその名前で残す） | r:-e --expression | m:-f --file | +r:info view inspect version check validate verify which export | v:-e --expression -f --file -l --line-length
awk=gawk,mawk,nawk | r | 各行を列に分けて、選んだ列や計算の結果を表示する | m:-f --file | v:-F --field-separator -v --assign -f --file -i --include
sort | r | 行を並べ替える | c:-o --output=結果を {v} に書き込む（読むファイルと同じでもよい） | t:-r --reverse=逆の順（大きいものや、あとの文字から先）に並べる | t:-c --check=並べ替えずに、並んでいるかどうかを調べる | m:--compress-program | v:-k --key -t --field-separator -o --output -S --buffer-size -T --temporary-directory --parallel --sort --files0-from --random-source --compress-program --batch-size
uniq | rrc | 続いている同じ行を 1 つにまとめる（離れた所の同じ行はまとめないので、先に sort で並べる） | v:-f --skip-fields -s --skip-chars -w --check-chars
cut | r | 各行から、決まった列や文字だけを取り出す | v:-d --delimiter -f --fields -c --characters -b --bytes --output-delimiter
tr | r | 文字を別の文字に置き換える。または、消す（ファイルは指定できず、標準入力から読む）
paste | r | いくつものファイルの同じ行を横につなげる | v:-d --delimiters
join | r | 2 つのファイルから、共通の列が同じ行をつなげる（先に、その列で並べ替えておく） | v:-t -1 -2 -a -v -o -e
column | r | 列をそろえて、表の形で表示する | v:-s --separator -o --output-separator -N --table-columns
tee | rcc | 標準入力の内容を画面に出しながら、ファイルにも書き込む
xargs | rnn | 標準入力から読んだ値を引数にして、コマンドを実行する | v:-I -n --max-args -P --max-procs -d --delimiter -L -a --arg-file -s --max-chars -E --process-slot-var
diff | r | 2 つのファイルの違いを行ごとに表示する | v:-U -I --ignore-matching-lines -x --exclude -W --width --label --tabsize -F --show-function-line -D --ifdef -S --starting-file -X --exclude-from --from-file --to-file --line-format --horizon-lines --palette
cmp | r | 2 つのファイルを 1 バイトずつ比べて、最初に違う所を表示する | v:-n --bytes
comm | r | 並べ替え済みの 2 つのファイルを比べて、片方だけにある行と、両方にある行を 3 列で表示する
patch | c | diff で作った違い（パッチ）を、ファイルに当てはめる | t:-R --reverse=逆向きに当てはめる（当てたパッチを取り消す） | m:--dry-run | v:-p --strip -i --input -d --directory -o --output
split | c | 1 つのファイルをいくつかのファイルに分ける | n:--filter | v:-l --lines -b --bytes -n --number -a --suffix-length -C --line-bytes --additional-suffix --filter
factor | r | 数を素因数分解する
seq | r | 続いた数を、1 行に 1 つずつ表示する | v:-s --separator -f --format
rev | r | 各行の文字を逆の順にする
shuf | r | 行をランダムな順に並べ替える | c:-o --output=結果を {v} に書き込む | v:-n --head-count -i --input-range -o --output --random-source
fold | r | 長い行を、決まった幅で折り返す | v:-w --width
od | r | ファイルの中身を 8 進数などで表示する | v:-t --format -A --address-radix --endian -N --read-bytes -j --skip-bytes
xxd | rrc | ファイルの中身を 16 進数で表示する | v:-l -len -s -c -cols -g
base64 | r | データを Base64 の文字に変える | t:-d --decode=Base64 の文字を元のデータに戻す | v:-w --wrap
md5sum | r | ファイルの MD5 のハッシュ値（中身が同じかを確かめるための値）を表示する | t:-c --check=ハッシュ値を書いたファイルを読み、ファイルの中身が合っているか確かめる
sha1sum | r | ファイルの SHA-1 のハッシュ値（中身が同じかを確かめるための値）を表示する | t:-c --check=ハッシュ値を書いたファイルを読み、ファイルの中身が合っているか確かめる
sha256sum | r | ファイルの SHA-256 のハッシュ値（中身が同じかを確かめるための値）を表示する | t:-c --check=ハッシュ値を書いたファイルを読み、ファイルの中身が合っているか確かめる
sha512sum | r | ファイルの SHA-512 のハッシュ値（中身が同じかを確かめるための値）を表示する | t:-c --check=ハッシュ値を書いたファイルを読み、ファイルの中身が合っているか確かめる
jq | r | JSON から、必要な部分を取り出したり、別の JSON に組み替えたりする | v:--arg --argjson --slurpfile --rawfile --indent
printf | r | 書式（%s など）に値を当てはめて表示する（最後に改行は付かない） | v:-v
echo | r | 文字を表示する
iconv | r | 文字コードを変える | c:-o --output=結果を {v} に書き込む | v:-f --from-code -t --to-code -o --output
nkf | r | 日本語の文字コードと改行を変える | c:--overwrite=結果で元のファイルを書き換える（{v} を付けた名前で、元のものを残す） | c:--in-place=結果で元のファイルを、日時も変えて書き換える（{v} を付けた名前で、元のものを残す）
dos2unix | c | 改行を Windows 形式（CRLF）から Linux 形式（LF）に変える（ファイルを直接書き換える） | r:-i --info
unix2dos | c | 改行を Linux 形式（LF）から Windows 形式（CRLF）に変える（ファイルを直接書き換える）
expand | r | タブを空白に変えて出力する | v:-t --tabs
unexpand | r | 空白をタブに変えて出力する | v:-t --tabs
fmt | r | 文章を、決まった幅で折り返し直して出力する | v:-w --width
strings | r | プログラムなどのファイルから、読める文字だけを取り出して表示する | v:-n --bytes -t --radix -e --encoding
hexdump=hd | r | ファイルの中身を 16 進数で表示する | v:-n --length -s --skip -e --format
cksum | r | ファイルが壊れていないか確かめるための値（CRC）と大きさを表示する | t:-c --check=ファイルに書いた値と比べる | v:-a --algorithm
sha224sum=sha384sum,b2sum | r | ファイルが同じか、壊れていないかを確かめるための値を計算する | t:-c --check=ファイルに書いた値と比べる
csplit | c | ファイルを、決まった行やパターンの所で分ける | v:-f --prefix -n --digits
numfmt | r | 数を見やすい単位（K や M）に変える。または、単位の付いた数を元に戻す | v:--to --from --field -d --delimiter --suffix
envsubst | r | 文章の中の $変数 を環境変数の値に置き換えて出力する
xmllint | r | XML の書き方の誤りを調べる。整えたり、値を取り出したりもする | c:--output=結果を {v} に書き込む | v:--xpath --schema --dtdvalid --output --encode
parallel | mnn | 受け取った行ごとに、コマンドを同時にいくつも動かす | r:--dry-run --minversion | v:-j --jobs -n --max-args --halt --minversion --joblog -a --arg-file -C --colsep
pv | r | パイプを流れるデータの量と速さを表示する | c:-P --pidfile=自分のプロセスの番号を {v} に書き込む | v:-s --size -L --rate-limit -N --name -A --last-written -F --format -D --delay-start -i --interval -m --average-rate-window -w --width -H --height -B --buffer-size -Z --error-skip-block -d --watchfd -R --remote -P --pidfile
sdiff | r | 2 つのファイルを左右に並べて、違いを見る | c:-o --output=選びながら 1 つにまとめて、{v} に書き込む | v:-w --width -o --output
diff3 | r | 3 つのファイルを比べる | v:-L --label
zdiff | r | gzip で圧縮したファイルどうしを展開せずに比べる
rg | r | フォルダーの中のファイルから、パターンに合う行を速く探す（ripgrep） | m:--pre | v:-t --type -g --glob -A --after-context -B --before-context -C --context -e --regexp -r --replace -f --file --pre --pre-glob -E --encoding --engine -m --max-count -j --threads --iglob --ignore-file --max-depth --max-filesize -T --type-not --type-add --color --colors --context-separator -M --max-columns --sort --sortr
fd=fdfind | r | 名前からファイルを速く探す（find より書き方が短い） | mnn:-x --exec -X --exec-batch | v:-t --type -e --extension -d --max-depth -E --exclude --and --max-results --min-depth --exact-depth --ignore-file -c --color -j --threads -S --size --changed-within --newer --change-newer-than --changed-before --older --change-older-than -o --owner --base-directory --search-path --path-separator --batch-size
zless=zmore | r | gzip で圧縮したファイルの中身を、展開せずに 1 画面ずつ表示する
bzcat | r | bzip2 で圧縮したファイルの中身を展開して出力する
xzcat | r | xz で圧縮したファイルの中身を展開して出力する
7z=7za | rmm | 7z や zip などのアーカイブを作る。または、展開する | m:-p -mx= | +r:version | v:-o -mx= -t
cpio | c | ファイルの一覧を受け取って、アーカイブを作る。または、取り出す | m:-o --create -t --list | v:-H --format --block-size -C --io-size -E --pattern-file -F --file -I -O -R --owner
ps | rmm | 動いているプロセスの一覧を表示する | +r:status show info get view inspect search version check validate verify diff logs log describe outdated snapshots stats sources services dump export | v:-u -U U --user -p p --pid -o o --format --sort -C -t t --tty --ppid
top | r | CPU やメモリを使っているプロセスの一覧を、更新しながら表示し続ける（q で終わる） | v:-n -d -u -U -p -o -e --scale-task-mem -E --scale-summary-mem
pgrep | r | 名前などの条件に合うプロセスの番号を表示する | v:-u --euid -P --parent -t --terminal -d --delimiter -G --group -U --uid -g --pgroup -s --session -r --runstates -O --older -F --pidfile --ns --nslist --cgroup
pstree | r | プロセスの親子の関係を木の形で表示する | v:-H --highlight-pid
pkill | c | 名前などの条件に合うプロセスに、シグナルを送る（指定しないと終了を求める） | v:-u --euid --signal -P --parent -t --terminal -G --group -U --uid -g --pgroup -s --session -r --runstates -O --older -F --pidfile -q --queue --ns --nslist --cgroup
kill | c | プロセスにシグナルを送る（指定しないと終了を求める） | r:-l --list -L --table | v:-s --signal -n -q --queue
killall | c | 名前が同じプロセスのすべてに、シグナルを送る（指定しないと終了を求める） | v:-s --signal -u --user
nohup | c | ログアウトしても終わらないようにして、コマンドを実行する
nice | rnn | 優先度を変えて、コマンドを実行する | v:-n --adjustment
ionice | rnn | ディスクの読み書きの優先度を変えて、コマンドを実行する | n:-c --class -n --classdata | r:-p --pid | v:-c --class -n --classdata -p --pid
gosu=su-exec | rrn | ユーザーを変えて、コマンドを実行する（コンテナの中でよく使う）
setpriv | rnn | ユーザーや権限を変えて、コマンドを実行する | v:--reuid --regid --ruid --euid --rgid --egid --groups --inh-caps --ambient-caps --bounding-set --pdeathsig --securebits --selinux-label --apparmor-profile
timeout | n | 決まった時間を過ぎたら終わらせることにして、コマンドを実行する | v:-s --signal -k --kill-after
watch | n | 同じコマンドを繰り返し実行して、結果を画面に表示し続ける（Ctrl+C で終わる） | v:-n --interval
time | m | コマンドを実行して、かかった時間を表示する | +r:ls info diff which | +c:rm install init cp write | v:-f --format -o --output
free | r | メモリの使用量と空きを表示する | v:-s --seconds -c --count
uptime | r | 起動してからの時間と、負荷の平均を表示する
vmstat | r | メモリ、ディスク、CPU の様子を表示する | v:-S --unit
lsof | r | 開いているファイルやポートと、それを使っているプロセスを表示する | v:-p -u -c +D +d -d +c
fuser | r | ファイルやポートを使っているプロセスの番号を表示する | c:-k --kill=使っているプロセスを終わらせる | v:-n --namespace
jobs | r | このシェルのジョブ（裏で動いているコマンドと、止めているコマンド）の一覧を表示する
fg | s | ジョブ（裏で動いているコマンドや、止めているコマンド）を、手前（端末で操作できる状態）で動かす
bg | s | 止めているジョブ（コマンド）を、裏で動かし続ける
disown | s | ジョブ（裏で動いているコマンド）をシェルの管理から外す（シェルを終えても終わらないようにする）
wait | s | ジョブ（裏で動いているコマンド）が終わるまで待つ
sleep | r | 決まった時間だけ待つ
systemctl | rmm | systemd のサービスを、起動、停止、再起動したり、状態を調べたりする | t:--reverse=list-dependencies で、それを必要としているものを表示する | v:-t --type --state -n --lines -H --host -p --property --root -s --signal --job-mode -P -o --output -M --machine --check-inhibitors --message --when --kill-whom --kill-who --kill-value --what --preset-mode --boot-loader-entry --reboot-argument --image --drop-in --timestamp --legend
 status | r | 今の状態と、最近のログを表示する
 start | c | 起動する
 stop | c | 停止する
 restart | c | 停止してから起動し直す（止まっていれば起動する）
 reload | c | 止めずに、設定を読み直させる
 reload-or-restart | c | できれば止めずに設定を読み直させ、できなければ起動し直す
 try-restart | c | 動いているときだけ、起動し直す
 enable | c | パソコンの起動のときに、自動で起動するようにする（今は起動しない）
 disable | c | パソコンの起動のときに、自動で起動しないようにする（今は止めない）
 mask | c | どんな方法でも起動できないようにする
 unmask | c | mask を取り消す
 is-active | r | 動いているかを調べる
 is-enabled | r | 自動で起動する設定かを調べる
 is-failed | r | 失敗しているかを調べる
 daemon-reload | c | サービスの設定ファイルを変えたあとで、systemd に読み直させる
 list-units | r | 読み込まれているサービスなどの一覧を表示する
 list-unit-files | r | 入っているサービスなどの設定ファイルと、自動で起動するかの一覧を表示する
 list-timers | r | タイマーの一覧を、次に動く順に表示する
 list-sockets | r | 待ち受けているソケットの一覧を表示する
 list-jobs | r | 待っているか、実行中の作業の一覧を表示する
 is-system-running | r | パソコンの起動が終わって、正しく動いているかを調べる
 show-environment | r | systemd がサービスに渡す環境変数の一覧を表示する
 set-environment | c | systemd がサービスに渡す環境変数を決める
 unset-environment | c | systemd がサービスに渡す環境変数を消す
 import-environment | c | 今のシェルの環境変数を、systemd がサービスに渡すものに加える
 daemon-reexec | c | systemd そのものを動かし直す（サービスは止まらない）
 try-reload-or-restart | c | 動いているときだけ、設定を読み直させるか、起動し直す
 reenable | c | 自動で起動する設定を、いったん外してから付け直す
 preset | c | 自動で起動するかを、はじめに決めてあった設定に戻す
 set-property | c | メモリや CPU の上限などの設定を変える
 help | r | マニュアルを表示する
 halt | c | パソコンを止める（電源は切らない）
 hibernate | c | メモリの中身をディスクに書いて、パソコンの電源を切る（休止）
 hybrid-sleep | c | メモリの中身をディスクにも書いて、パソコンをスリープさせる
 rescue | c | 管理のための最小限の状態（レスキューモード）に切り替える
 emergency | c | 非常用の、いちばん小さい状態に切り替える
 default | c | 通常の状態（既定のターゲット）に切り替える
 list-dependencies | r | 必要としているほかのサービスを木の形で表示する
 cat | r | 設定ファイルの中身を表示する
 edit | c | 設定を上書きするファイルを作って、エディターで編集する
 show | r | 設定や状態の項目をすべて表示する
 reset-failed | c | 失敗した記録を消す
 kill | c | プロセスにシグナルを送る
 poweroff | c | パソコンの電源を切る
 reboot | c | パソコンを再起動する
 suspend | c | パソコンをスリープさせる
 get-default | r | 起動したときの状態（ターゲット）を表示する
 set-default | c | 起動したときの状態（ターゲット）を変える
 isolate | c | 指定したターゲットに切り替え、ほかを止める
 clean | c | サービスが使っていたファイル（キャッシュや状態など）を消す | v:--what
 freeze | c | サービスのプロセスを一時的に動かなくする
 thaw | c | freeze で動かなくしたサービスを元に戻す
 revert | c | サービスの設定を、はじめに入っていたものに戻す
 soft-reboot | c | カーネル（OS の中心）はそのままで、ほかをすべて起動し直す
 whoami | r | プロセスがどのサービスのものかを表示する
journalctl | r | systemd が集めたログを表示する | c:--vacuum-size=古いログを消して、{v} より小さくする | c:--vacuum-time={v} より古いログを消す | c:--vacuum-files=古いログのファイルを消して、{v} 個までにする | c:--rotate=今のログのファイルを閉じて、新しいファイルに切り替える | c:--flush=メモリの上（/run）にためているログを、ディスク（/var）に移す | c:--sync=まだ書いていないログを、ディスクに書き終える | c:--relinquish-var=これからのログを、ディスク（/var）ではなくメモリの上（/run）に書く | c:--smart-relinquish-var=/var が別のファイルシステムのときだけ、--relinquish-var と同じことをする | c:--cursor-file=前の続きから表示して、終わりの位置を {v} に書き込む | c:--setup-keys=改ざんを確かめるための鍵を作る | c:--update-catalog=メッセージの説明の一覧を作り直す | t:-r --reverse=新しいものから順に表示する | t:--verify=ログのファイルが壊れていないかを調べる | v:-u --unit -p --priority -S --since -U --until -g --grep -o --output -t --identifier --vacuum-size --vacuum-time --vacuum-files -F --field -D --directory --file --root --image -M --machine --namespace --user-unit --facility -c --cursor --after-cursor --cursor-file --output-fields --interval --verify-key
service | m | サービスを、起動、停止、再起動したり、状態を調べたりする（systemd より前からある書き方） | rrm:--status-all
shutdown | c | パソコンの電源を切る（時刻を書かないと 1 分後）
reboot | c | パソコンを再起動する
poweroff | c | パソコンの電源を切る
halt | c | OS を止める（電源は切らず、入ったままにする）
crontab | c | 決まった日時に動かすコマンドの予定（cron）を登録する | r:-l | v:-u
at | c | 決まった日時に 1 回だけ、コマンドを動かす予定を入れる | r:-l -c | v:-f -q -t
dmesg | r | カーネルのメッセージを表示する | c:-n --console-level={v} より大事なメッセージだけを、つないだ画面（コンソール）に出すようにする | c:-D --console-off=画面（コンソール）に、メッセージを出さないようにする | c:-E --console-on=画面（コンソール）に、メッセージを出すようにする | c:-C --clear=メッセージを消す | c:-c --read-clear=表示したあとで、メッセージを消す | t:-x --decode=種類と重要度を、読める形で付ける | v:-l --level -n --console-level
sudo | n | 管理者（root）として、コマンドを実行する | c:-e --edit=実行する代わりに、ファイルを編集する（sudoedit と同じ） | mmn:-i --login -s --shell | r:-l --list | smn:-k --reset-timestamp -K --remove-timestamp -v --validate | v:-u --user -g --group -C --close-from -D --chdir -R --chroot -h --host -p --prompt -r --role -t --type -T --command-timeout -U --other-user
su | m | 別のユーザーに切り替える（指定しないと root） | n:-c --command --session-command | v:-c --command -s --shell -g --group -G --supp-group --session-command -w --whitelist-environment
useradd | c | ユーザーを作る | v:-s --shell -G --groups -g --gid -d --home-dir -u --uid -c --comment -e --expiredate -p --password -k --skel -b --base-dir -f --inactive -K --key -R --root -P --prefix -Z --selinux-user
usermod | c | ユーザーの設定を変える | v:-G --groups -s --shell -g --gid -d --home -l --login -u --uid -c --comment -e --expiredate -f --inactive -p --password -v --add-subuids -V --del-subuids -w --add-subgids -W --del-subgids -R --root -P --prefix -Z --selinux-user
userdel | c | ユーザーを消す | v:-R --root -P --prefix
groupadd | c | グループを作る | v:-g --gid -K --key -p --password -U --users -R --root -P --prefix
groupdel | c | グループを消す
passwd | c | パスワードを変える（ユーザーを書かないと自分の） | r:-S --status | v:-i --inactive -n --mindays -x --maxdays -w --warndays -r --repository -R --root
chage | c | パスワードの期限を表示する。または、変える | r:-l --list | v:-M --maxdays -m --mindays -W --warndays -E --expiredate -d --lastday -I --inactive
id | r | ユーザーとグループの番号と名前を表示する
getenforce | r | SELinux（アクセスを厳しく制限する仕組み）が、有効になっているかを表示する
setenforce | c | SELinux の制限を次に起動するまで切り替える（1 で制限する、0 で記録だけにする）
groups | r | 入っているグループの名前を表示する
whoami | r | 今のユーザーの名前を表示する
who | r | 今ログインしている人の一覧を表示する
w | r | ログインしている人と、その人が何を動かしているかを表示する
last | r | ログインとログアウトの記録を新しい順に表示する | v:-n --limit -f --file -s --since -t --until -p --present --time-format
setfacl | c | ファイルに、細かい権限（ACL）を付ける | v:-m --modify -x --remove
getfacl | r | ファイルに付いている細かい権限（ACL）を表示する
mount | rcc | ディスクなどを、フォルダーにマウントする（つなげて使えるようにする。引数がないと、今の一覧を表示する） | c:-a --all=/etc/fstab に書いてあるものをすべてマウントする | c:-L --label=ラベルが {v} のものをマウントする | c:-U --uuid=UUID が {v} のものをマウントする | c:-m --mkdir=マウントする場所がなければ作る（権限は {v}） | c:--source=マウントする機器を {v} にする | c:--target=マウントする場所を {v} にする | r:-f --fake | v:-t --types -o --options -L --label -U --uuid -N --namespace -O --test-opts -T --fstab --source --target --target-prefix --options-mode
umount | c | マウントしたディスクなどを外す
lsblk | r | ディスクとパーティションの一覧を表示する | v:-o --output
blkid | r | ディスクの UUID やファイルシステムの種類を表示する | v:-s --match-tag -o --output -U --uuid -L --label
fdisk | m | ディスクのパーティションを対話しながら変える | r:-l --list -x --list-details
mkfs | c | ディスクにファイルシステムを作る（中のデータは消える） | v:-t --type
mkfs.ext4 | c | ディスクに ext4 のファイルシステムを作る（中のデータは消える） | r:-n | v:-L -m
mkfs.ext3 | c | ディスクに ext3 のファイルシステムを作る（中のデータは消える） | r:-n | v:-L -m
mkfs.xfs | c | ディスクに XFS のファイルシステムを作る（中のデータは消える） | r:-N -V | v:-L -b -d -i -l -m -n -r -s
mkswap | c | ディスクやファイルを、スワップ（メモリの代わりに使う場所）として使えるようにする（中のデータは消える） | v:-L --label
swapon | rcc | スワップ（メモリの代わりに使う場所）を使い始める | c:-a --all=/etc/fstab に書いてあるものをすべて使い始める | r:-s --summary --show
swapoff | c | スワップを使うのをやめる
dd | rcr | データを、入力（if=）から出力（of=）へ、決まった大きさずつ、そのままコピーする | c:of={v} に書き込む | v:if of bs count status conv skip seek ibs obs cbs iseek oseek iflag oflag
fsck | c | ファイルシステムを調べて直す（マウントしたまま使わない） | r:-N -n | v:-t
sync | r | メモリにためてある書き込みをディスクに書き終える
parted | m | ディスクのパーティションを変える | rrm:-l --list
wipefs | r | ディスクに残っている、ファイルシステムなどの署名（種類を見分けるための情報）を表示する。または、消す | c:-a --all=見つけた印をすべて消す | c:-o --offset={v} の位置にある印だけを消す | v:-t --types -o --offset -O --output
apt | m | Debian や Ubuntu で、パッケージ（ソフトウェア）を入れたり、新しくしたり、消したりする | v:-t --target-release --default-release -c --config-file -o --option -P --build-profiles -a --host-architecture --error-on
 update | c | 入れられるパッケージの一覧を、最新のものに取り直す（入っているパッケージは新しくしない）
 upgrade | c | 入っているパッケージを、すべて新しくする（今あるパッケージは消さない）
 install | c | パッケージを入れる（もう入っていれば新しくする）
 remove | c | パッケージを消す（設定ファイルは残す）
 purge | c | パッケージを設定ファイルも含めて消す
 autoremove | c | 自動で入ったもののうち、もう不要なパッケージを消す
 clean | c | ダウンロードしたパッケージのファイルを消す
 autoclean | c | ダウンロードしたパッケージのファイルのうち、もう手に入らない古いものを消す
 download | c | パッケージのファイルを、今いるフォルダーにダウンロードする
 full-upgrade | c | 入っているパッケージをすべて新しくする（必要なときは、今あるパッケージを消すこともある）
 search | r | 名前や説明から、パッケージを探す
 show | r | パッケージの詳しい情報を表示する
 list | r | パッケージの一覧を表示する
 depends | r | 必要としているパッケージを表示する
 rdepends | r | このパッケージを必要としているものを表示する
 policy | r | 入っている版と、入れられる版を表示する
 edit-sources | c | リポジトリの設定を編集する
 reinstall | c | 入っているパッケージを、もう一度入れ直す
 build-dep | c | パッケージを作るのに必要なものを入れる
 source | c | パッケージのソースコードを取ってくる
 changelog | r | パッケージの変更の記録を表示する
 showsrc | r | ソースコードのパッケージの情報を表示する
apt-get | m | Debian や Ubuntu で、パッケージ（ソフトウェア）を入れたり、新しくしたり、消したりする（スクリプト向け） | v:-t --target-release --default-release -c --config-file -o --option -P --build-profiles -a --host-architecture --error-on
 update | c | 入れられるパッケージの一覧を、最新のものに取り直す（入っているパッケージは新しくしない）
 upgrade | c | 入っているパッケージを、すべて新しくする（今あるパッケージは消さない）
 install | c | パッケージを入れる（もう入っていれば新しくする）
 remove | c | パッケージを消す（設定ファイルは残す）
 purge | c | パッケージを設定ファイルも含めて消す
 autoremove | c | 自動で入ったもののうち、もう不要なパッケージを消す
 clean | c | ダウンロードしたパッケージのファイルを消す
 autoclean | c | ダウンロードしたパッケージのファイルのうち、もう手に入らない古いものを消す
 download | c | パッケージのファイルを、今いるフォルダーにダウンロードする
 dist-upgrade | c | 入っているパッケージをすべて新しくする（必要なときは、今あるパッケージを消すこともある）
 source | c | パッケージのソースをダウンロードする
 build-dep | c | パッケージを作るのに必要なものを入れる
 check | r | 足りないものがないか調べる
apt-mark | m | パッケージに、今の版のままにする（hold）などの指定を付ける
 hold | c | パッケージに、今の版のままにする（hold）指定を付ける（まとめて新しくするときも変えない）
 unhold | c | 今の版のままにする（hold）指定を外す
 showhold | r | 今の版のままにする（hold）指定を付けたパッケージの一覧を表示する
 auto | c | ほかのパッケージのために入ったもの、という記録を付ける（autoremove で消えることがある）
 manual | c | 自分で入れたもの、という記録を付ける（autoremove で消えなくなる）
 showauto | r | ほかのパッケージのために入ったものの一覧を表示する
 showmanual | r | 自分で入れたものの一覧を表示する
apt-cache | rmm | パッケージの一覧の情報を調べる
 search | r | 名前や説明から、パッケージを探す
 show | r | パッケージの詳しい情報を表示する
 policy | r | 入っている版と、入れられる版を表示する
 depends | r | 必要としているパッケージを表示する
 rdepends | r | このパッケージを必要としているものを表示する
 madison | r | パッケージの、選べる版の一覧を表示する
 showpkg | r | パッケージの、版とほかのパッケージとのつながりを表示する
 showsrc | r | ソースコードのパッケージの情報を表示する
 pkgnames | r | パッケージの名前をすべて表示する
 stats | r | パッケージの一覧の、数などを表示する
dpkg | m | Debian や Ubuntu のパッケージのファイル（.deb）を、直接入れたり、調べたり、消したりする | c:-i --install=.deb のファイルを入れる | c:-r --remove=パッケージを消す（設定ファイルは残す） | c:-P --purge=パッケージを設定ファイルも含めて消す | c:-x --extract=.deb のファイルの中身を、指定した場所に取り出す | c:--configure=途中になっている設定を終える | c:--unpack=.deb のファイルを、設定はせずに置くところまで進める | c:--add-architecture={v} の CPU 用のパッケージも入れられるようにする | c:--set-selections=パッケージの選択を、受け取った一覧のとおりにする | c:--triggers-only=ほかのパッケージから頼まれた、残っている作業だけをする | c:--clear-avail=入れられるパッケージの記録を消す | c:--clear-selections=入れるか消すかの印を、すべて「消す」にする | c:--forget-old-unavail=入っていなくて、もう手に入らないパッケージの記録を消す | c:--remove-architecture={v} 用のパッケージを使わないようにする | c:-A --record-avail=.deb のファイルを、入れられるパッケージの記録に加える | c:-b --build=フォルダーから .deb を作る | c:-e --control=.deb のファイルから、管理用のファイルを取り出す | c:-X --vextract=.deb のファイルから、名前を表示しながら中身を取り出す | t:-V --verify=入れたときから、ファイルが変わっていないか調べる | m:-l --list -L --listfiles -S --search -s --status -c --contents -I --info -V --verify -C --audit --print-architecture --print-foreign-architectures --validate-version --dry-run --no-act --simulate --get-selections --compare-versions --force-help --yet-to-unpack -p --print-avail --fsys-tarfile -f --field | v:--add-architecture --abort-after --admindir --root --instdir --ignore-depends --log --path-exclude --path-include --pre-invoke --post-invoke --remove-architecture --status-fd --verify-format
dnf | m | RHEL や Fedora などで、パッケージ（ソフトウェア）を入れたり、新しくしたり、消したりする | v:--enablerepo --disablerepo -x --exclude --excludepkgs --installroot --advisory --sec-severity --secseverity --cve --bz --color --comment -c --config -d --debuglevel -e --errorlevel --destdir --downloaddir --disableexcludes --disableexcludepkgs --disableplugin --enableplugin --forcearch -R --randomwait --releasever --repo --repoid --repofrompath --setopt --rpmverbosity
 install=in | c | パッケージを入れる
 update=upgrade,up | c | 入っているパッケージを新しくする（名前を書かないと、すべて）
 remove=erase,rm | c | パッケージを消す
 search=se | r | 名前や説明から、パッケージを探す
 info | r | パッケージの詳しい情報を表示する
 list=ls | r | パッケージの一覧を表示する
 provides=whatprovides,prov | r | ファイルやコマンドを含むパッケージを探す
 check-update | r | 新しくできるパッケージがあるか調べる
 repolist | r | リポジトリの一覧を表示する
 clean | c | ためてある情報を消す
 makecache | c | パッケージの一覧をダウンロードする
 history=hist | rmm | これまでに入れたり消したりした記録を表示する | +r:list info version
 autoremove | c | 自動で入ったもののうち、もう不要なパッケージを消す
 reinstall=rei | c | パッケージを入れ直す
 downgrade=dg | c | パッケージを古い版に戻す
 group=grp | rmm | パッケージの集まりを、まとめて入れたり、調べたり、消したりする | +r:list info version | +c:remove install update upgrade
 groupinstall | c | パッケージの集まりを入れる
 groupremove=grouperase | c | パッケージの集まりを、まとめて消す
 groupupdate=groupupgrade | c | パッケージの集まりを、まとめて新しくする
 grouplist | r | パッケージの集まりの一覧を表示する
 groupinfo | r | パッケージの集まりに入っているものを表示する
 module | m | モジュール（版を選べるパッケージの集まり）を、調べたり、使う版を選んだりする | +r:list info version | +c:remove install update upgrade enable disable reset
 repoquery | r | パッケージの情報を条件を付けて調べる
yum | m | RHEL や CentOS などで、パッケージ（ソフトウェア）を入れたり、新しくしたり、消したりする（新しい版では dnf と同じ） | v:--enablerepo --disablerepo -x --exclude --excludepkgs --installroot --advisory --sec-severity --secseverity --cve --bz --color --comment -c --config -d --debuglevel -e --errorlevel --destdir --downloaddir --disableexcludes --disableexcludepkgs --disableplugin --enableplugin --forcearch -R --randomwait --releasever --repo --repoid --repofrompath --setopt --rpmverbosity
 install=in | c | パッケージを入れる
 update=upgrade,up | c | 入っているパッケージを新しくする（名前を書かないと、すべて）
 remove=erase,rm | c | パッケージを消す
 search=se | r | 名前や説明から、パッケージを探す
 info | r | パッケージの詳しい情報を表示する
 list=ls | r | パッケージの一覧を表示する
 provides=whatprovides,prov | r | ファイルやコマンドを含むパッケージを探す
 check-update | r | 新しくできるパッケージがあるか調べる
 repolist | r | リポジトリの一覧を表示する
 clean | c | ためてある情報を消す
 makecache | c | パッケージの一覧をダウンロードする
 history=hist | rmm | これまでに入れたり消したりした記録を表示する | +r:list info version
 autoremove | c | 自動で入ったもののうち、もう不要なパッケージを消す
 reinstall=rei | c | パッケージを入れ直す
 downgrade=dg | c | パッケージを古い版に戻す
 group=grp | rmm | パッケージの集まりを、まとめて入れたり、調べたり、消したりする | +r:list info version | +c:remove install update upgrade
 groupinstall | c | パッケージの集まりを入れる
 groupremove=grouperase | c | パッケージの集まりを、まとめて消す
 groupupdate=groupupgrade | c | パッケージの集まりを、まとめて新しくする
 grouplist | r | パッケージの集まりの一覧を表示する
 groupinfo | r | パッケージの集まりに入っているものを表示する
 module | m | モジュール（版を選べるパッケージの集まり）を、調べたり、使う版を選んだりする | +r:list info version | +c:remove install update upgrade enable disable reset
 repoquery | r | パッケージの情報を条件を付けて調べる
rpm | m | RHEL や Fedora などの、パッケージのファイル（.rpm）を、直接入れたり、調べたり、消したりする | c:-i --install=パッケージを入れる（-q と一緒のときは、詳しい情報を表示する） | c:-U --upgrade=パッケージを新しくする（なければ入れる） | c:-e --erase=パッケージを消す | c:-F --freshen=もう入っているものだけを新しくする | c:--import=署名を確かめるための鍵を取り込む | t:-V --verify=入れたときから、ファイルが変わっていないか調べる | r:-q --query -V --verify -K --checksig --test -E --eval --showrc | v:--qf --queryformat -E --eval --macros -g --group --specfile --whatprovides --whatrequires --whatconflicts --whatobsoletes --whatrecommends --whatsuggests --dbpath --root -D --define --undefine --rcfile --pipe --excludepath --prefix --relocate
curl | r | URL のデータを取ってくる。または、送る | c:-o --output=結果を画面の代わりに {v} に書き込む | c:-O --remote-name=URL の最後の名前のファイルに書き込む | c:-d --data --data-ascii={v} を送る（メソッドは POST になる。@ で始めると、そのファイルの中身を送る） | c:-F --form=フォームの項目 {v} を送る（@ で始まる値はファイルを送る） | c:-c --cookie-jar=受け取ったクッキーを {v} に書き込む | c:-D --dump-header=受け取ったヘッダーを {v} に書き込む | c:-T --upload-file={v} を送る | c:--data-raw={v} を送る（@ を特別に扱わない） | c:--data-binary={v} を改行なども変えずに送る | c:--data-urlencode={v} を、URL で使える形に変えて送る | c:--json={v} を JSON として送る | c:--trace=やり取りの中身を、16 進数も付けてすべて {v} に書き込む（- なら画面） | c:--trace-ascii=やり取りの中身をすべて、文字だけで {v} に書き込む（- なら画面） | c:--stderr=エラーを {v} に書き込む | c:-Q --quote=FTP や SFTP のサーバーに、命令 {v} を送る | c:--etag-save=中身の目印（ETag）を {v} に書き込む | c:--remote-name-all=すべての URL を、同じ名前のファイルに保存する | c:--hsts=HTTPS だけでつなぐ相手の記録（HSTS）を {v} に書き込む（前の記録があれば、読んで使う） | c:--alt-svc=別のつなぎ先の記録（Alt-Svc）を {v} に書き込む（前の記録があれば、読んで使う） | c:--libcurl=同じことをする C のプログラムを {v} に書き込む | m:-X --request -K --config | v:-o --output -X --request -H --header -d --data --data-ascii -u --user -F --form -A --user-agent -b --cookie -c --cookie-jar -D --dump-header -e --referer -x --proxy -m --max-time -w --write-out -C --continue-at -T --upload-file -K --config -E --cert --key --cacert --data-raw --data-binary --data-urlencode --json --connect-timeout --retry --resolve --limit-rate --trace --trace-ascii --trace-config --stderr --tls-max --ciphers --tls13-ciphers --curves --pinnedpubkey --capath --crlfile --cert-type --key-type --pass --pubkey --hostpubsha256 --hostpubmd5 --oauth2-bearer --aws-sigv4 --netrc-file --login-options -P --ftp-port -Q --quote --ftp-method -r --range -z --time-cond --etag-save --etag-compare --output-dir --create-file-mode --max-filesize --max-redirs --request-target --url --url-query --keepalive-time --expect100-timeout --form-string --retry-delay --retry-max-time --rate -y --speed-time -Y --speed-limit --parallel-max --interface --local-port --connect-to --unix-socket --abstract-unix-socket --dns-servers --dns-interface --doh-url --happy-eyeballs-timeout-ms --hsts --alt-svc --noproxy -U --proxy-user --preproxy --proxy-header --proxy-cacert --proxy-cert --proxy-key --proxy1.0 --socks4 --socks4a --socks5 --socks5-hostname --proto --proto-default --proto-redir --mail-from --mail-rcpt --mail-auth --libcurl --variable --engine --delegation -t --telnet-option --tftp-blksize
wget | c | URL のファイルをダウンロードする | m:--spider | v:-O --output-document -P --directory-prefix -i --input-file -l --level -o --output-file -t --tries -T --timeout -w --wait -A --accept -R --reject -U --user-agent --user --password --header --limit-rate --post-data -a --append-output -e --execute -B --base -D --domains --exclude-domains -I --include-directories -X --exclude-directories --accept-regex --reject-regex --follow-tags --ignore-tags --cut-dirs --default-page --restrict-file-names --backups --start-pos -Q --quota --connect-timeout --read-timeout --dns-timeout --waitretry --retry-on-http-error --max-redirect --bind-address --prefer-family --load-cookies --save-cookies --referer --http-user --http-password --proxy-user --proxy-password --method --body-data --body-file --post-file --compression --ca-certificate --ca-directory --certificate --private-key --crl-file --ciphers --secure-protocol --progress --report-speed --config --rejected-log --ftp-user --ftp-password --local-encoding --remote-encoding --warc-file
ssh | mmn | 別のパソコンに安全につないで、操作する | mmn:-N | m:-G -O -Q | r:-V | v:-i -o -F -J -c -p -L -l -R -D -E -W -O -S -B -b -e -I -m -P -Q -w
scp | c | 別のパソコンとの間で、ファイルをコピーする | v:-i -o -F -J -c -P -l -D -S -X
sftp | m | 別のパソコンにつないで、ファイルを送ったり受け取ったりする（対話しながら使う） | v:-i -o -F -J -c -P -b -l
ssh-keygen | c | ssh で使う鍵の組を作る | r:-l -y -F | v:-t -b -f -C -N -R -F -m -E
ssh-copy-id | c | 自分の公開鍵を別のパソコンに登録する（次からパスワードなしでつなげる） | r:-n | v:-p -o
ssh-add | c | 秘密鍵を、認証エージェント（鍵を覚えておくもの）に登録する | r:-l -L | v:-t
rsync | c | 違う所だけを送って、フォルダーやファイルを同じ内容にする | m:-n --dry-run | v:--exclude -e --rsh --exclude-from --include --bwlimit --info --backup-dir --link-dest --chmod --chown --rsync-path --port -@ --modify-window -B --block-size -M --remote-option -T --temp-dir -f --filter --partial-dir --files-from --include-from --max-delete --max-size --min-size --compare-dest --copy-dest --usermap --groupmap --out-format --log-file --log-file-format --password-file --timeout --contimeout --stop-after --stop-at --sockopts --address --config --checksum-choice --cc --compress-choice --zc --compress-level --zl --skip-compress --suffix --write-batch --only-write-batch --read-batch --iconv --outbuf --stderr --debug --max-alloc --protocol --checksum-seed --copy-as
ping | r | 相手のパソコンに届くかと、返事が来るまでの時間を調べる（Ctrl+C で終わる） | v:-c -i -W -w -s -I -M -t
traceroute | r | 相手のパソコンまでに通る機器を順に表示する | v:-m -p -w -q
tracepath | r | 相手のパソコンまでに通る機器を順に表示する（管理者でなくても使える） | v:-m
ip | rmm | ネットワークの設定を表示する。または、変える | m:-c -color -b -batch | v:-n -netns -b -batch
 address=addr,a,ad | rmm | IP アドレス | +r:show list ls version | +c:delete add up down
 link=l,li | rmm | ネットワークインターフェース（eth0 など、通信の出入り口） | +r:show list ls version | +c:delete add set up down
 route=r,ro | rmm | 経路（どこへ送るか） | +r:show list ls get version | +c:delete add up down
 neighbour=neighbor,neigh,n | rmm | 近くのパソコンの IP アドレスと MAC アドレスの対応 | +r:show list ls get version | +c:delete add up down
 rule=ru | rmm | 経路を選ぶルール | +r:show list ls version | +c:delete add up down
 netns | rmm | ネットワークの名前空間 | +r:show list ls version | +c:delete add set attach
 monitor | rmm | ネットワークの設定の変化 | +r:version stats
 maddress=maddr | rmm | マルチキャスト（決まった相手の集まりに送る通信）のアドレス | +r:show list ls version | +c:delete add up down
 tunnel=tunl | rmm | トンネル（ほかのネットワークの中を通す、仮の線） | +r:show list ls version | +c:delete add up down
 tuntap=tap | rmm | VPN などで使う、仮のインターフェース（tun、tap） | +r:show list ls version | +c:delete add up down
 nexthop | rmm | 経路の次の送り先（nexthop） | +r:show list ls get version | +c:delete add up down
 mroute | rmm | マルチキャストの経路 | +r:show list ls version | +c:up down
 mrule | rmm | マルチキャストの経路を選ぶルール | +r:show list ls version | +c:delete add up down
 addrlabel | rmm | IPv6 で自分のアドレスを選ぶときの目印 | +r:show list ls version | +c:delete add up down
 token | rmm | IPv6 アドレスの、自動で決まる後ろ半分 | +r:show list ls get version | +c:delete set up down
 ntable=ntbl | rmm | 近くのパソコンの表の、覚えておく時間や数の設定 | +r:show list ls version | +c:up down
 tcp_metrics=tcpmetrics | rmm | 相手ごとに覚えている、TCP の速さや遅れの記録 | +r:show list ls version | +c:delete up down
 netconf | rmm | インターフェースごとの、転送などの設定 | +r:show list ls version | +c:up down
 stats | rmm | インターフェースの統計 | +r:show version | +c:set up down
 xfrm | rmm | IPsec（通信の暗号化）の鍵や規則 | +r:version
 vrf | rmm | 仮のルーター（VRF） | +r:show list ls version
 l2tp | rmm | L2TP のトンネル | +r:show version
 fou | rmm | UDP に包んで送る通信（FOU、GUE）の受け口 | +r:show version | +c:delete add up down
 macsec | rmm | MACsec（線の上での暗号化） | +r:show version | +c:delete add set up down
 mptcp | rmm | MPTCP（いくつかの経路を使う TCP） | +r:version
 sr | rmm | 経路を細かく決めて送る仕組み（SRv6）の設定 | +r:version
 ila | rmm | アドレスの付け替え（ILA） | +r:list ls version | +c:delete add up down
 ioam | rmm | 通り道の記録（IOAM）の設定 | +r:version
ss | r | ネットワークの接続と、待ち受けているポートを表示する | c:-K --kill=合った接続を無理に切る
netstat | r | ネットワークの接続や経路を表示する（古いコマンド。今は ss や ip を使う）
ifconfig | rrc | ネットワークインターフェースの設定を表示する。または、変える（古いコマンド。今は ip を使う）
dig | r | DNS に問い合わせて、名前や IP アドレスを調べる | v:-x -t -p -f
nslookup | r | DNS に問い合わせて、名前や IP アドレスを調べる | v:-type -query
host | r | DNS に問い合わせて、名前や IP アドレスを調べる | v:-t -W
nc=netcat | m | TCP や UDP で、つないだり待ち受けたりして、データをやり取りする | m:-z | v:-w -p -x -e -c -o -g -G
ncat | m | TCP や UDP で、つないだり待ち受けたりして、データをやり取りする（nmap に付いてくる nc） | c:-o --output=やり取りした中身を {v} にも書き込む | c:-x --hex-dump=やり取りした中身を、16 進数で {v} にも書き込む | r:-z | v:-p --source-port -w --wait -i --idle-timeout -e --exec -c --sh-exec -s --source -m --max-conns -d --delay -o --output -x --hex-dump --allow --deny --proxy --proxy-type --proxy-auth --ssl-cert --ssl-key --lua-exec --allowfile --denyfile --proxy-dns --ssl-trustfile --ssl-ciphers --ssl-servername --ssl-alpn -g -G
telnet | m | 相手のパソコンのポートにつなぐ（暗号化しない。つながるかを調べるのによく使う）
tcpdump | r | 流れているパケットを表示する（管理者の権限が必要） | c:-w=表示する代わりに、{v} に書き込む | m:-z | v:-i --interface -c -w -r -s --snapshot-length -C -W -G -B --buffer-size -Q --direction -y --linktype -j --time-stamp-type --time-stamp-precision -F -T -V -Z --relinquish-privileges -z
route | rmm | 通信の経路の一覧を表示する。または、変える（古いコマンド。今は ip route を使う） | r:-V --version | +r:version | +c:add
hostname | rcc | このパソコンの名前を表示する。または、変える
hostnamectl | rmm | このパソコンの名前などを表示する。または、変える | +r:status version
ufw | m | ファイアウォール（通信を通すか止めるかの設定）のルールを、加えたり消したりする | rmm:--dry-run | +r:status show version | +c:reload delete enable disable allow deny reset
firewall-cmd | m | RHEL などのファイアウォール（通信を通すか止めるかの設定）を、調べたり変えたりする | c:--add-port={v} の通信を通す | c:--add-service={v} の通信を通す | c:--remove-port={v} の通信を通さなくする | c:--remove-service={v} の通信を通さなくする | c:--reload=残る設定を読み直して、今の動きにする | c:--add-rich-rule=細かい条件のルール {v} を加える | c:--add-source={v} からの通信をこのゾーンで扱う | c:--complete-reload=はじめから読み直す（今の接続が切れることがある） | c:--runtime-to-permanent=今の動きの設定を、再起動しても残る設定として保存する | c:--reset-to-defaults=設定を導入した直後の状態に戻す | c:--set-default-zone=既定のゾーンを {v} にする | c:--new-zone=ゾーン {v} を作る | c:--delete-zone=ゾーン {v} を消す | c:--new-service=サービス {v} を作る | c:--delete-service=サービス {v} を消す | c:--add-interface=ネットワークの機器 {v} をゾーンに入れる | c:--change-interface=ネットワークの機器 {v} の入るゾーンを変える | c:--remove-interface=ネットワークの機器 {v} をゾーンから外す | c:--change-source=送り元 {v} の入るゾーンを変える | c:--remove-source=送り元 {v} をゾーンから外す | c:--remove-rich-rule=細かい条件のルール {v} を消す | c:--add-forward-port={v} のとおりに、ほかのポートやパソコンへ送る | c:--remove-forward-port={v} の、ほかのポートやパソコンへ送る設定を消す | c:--add-masquerade=中のパソコンの通信をこのパソコンのアドレスに変えて外へ出す | c:--remove-masquerade=中のパソコンの通信のアドレスを変えるのをやめる | c:--add-protocol=プロトコル {v} を通す | c:--remove-protocol=プロトコル {v} を通さなくする | c:--add-icmp-block=ICMP の {v} を通さなくする | c:--remove-icmp-block=ICMP の {v} を通すようにする | c:--set-log-denied=断った通信のうち、記録するものを {v} にする | c:--panic-on=すべての通信を止める | c:--panic-off=すべての通信を止めるのをやめる | r:--list-all --state --list-ports --list-services --get-active-zones --get-default-zone --check-config --get-zones --get-services --get-zone-of-interface --get-zone-of-source --list-all-zones --list-interfaces --list-sources --list-rich-rules --list-forward-ports --list-protocols --list-source-ports --list-icmp-blocks --info-zone --info-service --query-interface --query-source --query-port --query-service --query-rich-rule --query-forward-port --query-masquerade --get-icmptypes --get-log-denied --query-panic | v:--add-port --add-service --remove-port --remove-service --zone --add-rich-rule --add-source --timeout --set-default-zone --get-zone-of-interface --get-zone-of-source --info-zone --info-service --new-zone --delete-zone --new-service --delete-service --service --add-interface --change-interface --remove-interface --query-interface --change-source --remove-source --query-source --query-port --query-service --remove-rich-rule --query-rich-rule --add-forward-port --remove-forward-port --query-forward-port --add-protocol --remove-protocol --add-icmp-block --remove-icmp-block --set-log-denied
iptables | m | Linux のファイアウォールの、通信を通すか止めるかのルールを、調べたり変えたりする | c:-A --append=チェーン {v} の最後に、ルールを加える | c:-I --insert=チェーン {v} の最初（または、続けて書いた番号の所）に、ルールを入れる | c:-D --delete=チェーン {v} から、ルールを消す | c:-F --flush=ルールをすべて消す | c:-P --policy=チェーン {v} の、どのルールにも合わないときの動作を決める | c:-N --new-chain=チェーン {v} を作る | c:-X --delete-chain=空のチェーンを消す | c:-Z --zero=数えた量を 0 に戻す | r:-L --list -S --list-rules | v:-A --append -I --insert -D --delete -p --protocol -s --source -d --destination -j --jump -i --in-interface -o --out-interface -t --table -P --policy -m --match -N --new-chain
ip6tables | m | Linux の IPv6 のファイアウォールのルールを、調べたり変えたりする | c:-A --append=チェーン {v} の最後に、ルールを加える | c:-I --insert=チェーン {v} の最初（または、続けて書いた番号の所）に、ルールを入れる | c:-D --delete=チェーン {v} から、ルールを消す | c:-F --flush=ルールをすべて消す | c:-P --policy=チェーン {v} の、どのルールにも合わないときの動作を決める | c:-N --new-chain=チェーン {v} を作る | c:-X --delete-chain=空のチェーンを消す | c:-Z --zero=数えた量を 0 に戻す | r:-L --list -S --list-rules | v:-A --append -I --insert -D --delete -p --protocol -s --source -d --destination -j --jump -i --in-interface -o --out-interface -t --table -P --policy -m --match -N --new-chain
iptables-save | r | Linux のファイアウォールのルールを、あとで戻せる形で表示する | c:-f --file={v} に書き込む | v:-t --table -f --file
iptables-restore | c | Linux のファイアウォールのルールを、iptables-save で書き出したものに置き換える（標準入力から読む） | r:-t --test | v:-T --table
ip6tables-save | r | Linux の IPv6 のファイアウォールのルールを、あとで戻せる形で表示する | c:-f --file={v} に書き込む | v:-t --table -f --file
ip6tables-restore | c | Linux の IPv6 のファイアウォールのルールを、ip6tables-save で書き出したものに置き換える（標準入力から読む） | r:-t --test | v:-T --table
whois | r | ドメインや IP アドレスの登録の情報を調べる | v:-h
mail=mailx | mcc | このパソコンに届いたメールを読む。宛先を書くと、メールを送る | v:-s -c -b -u -a
ftp | m | FTP でファイルをやり取りする（暗号化されない。今は sftp を使う）
sshfs | c | SSH で、離れたパソコンのフォルダーを手元にマウントする | v:-p -o
sshpass | rnn | SSH のパスワードを自動で入れて、コマンドを実行する | v:-p -f
dhclient | c | DHCP で IP アドレスを取り直す
git | rmm | ファイルの変更を記録（コミット）し、前の状態に戻したり、ほかの人の変更と合わせたりする | v:-C -c --git-dir --work-tree
 init | c | 今いるフォルダー（または指定した場所）を、git で管理できるようにする | v:-b --initial-branch --template --separate-git-dir --object-format
 clone | c | リポジトリを手元にまるごとコピーする | v:-b --branch --depth -o --origin --filter --shallow-since --shallow-exclude -j --jobs --reference --reference-if-able -c --config --template --separate-git-dir
 status | r | 変更したファイルを、ステージしたもの（次のコミットに入るもの）と、まだのものに分けて表示する
 add | c | 変更をステージする（次のコミットに入れる） | r:-n --dry-run | v:--chmod --pathspec-from-file
 commit | c | ステージした変更を 1 つの記録（コミット）にする | r:--dry-run --short --porcelain | v:-m --message -F --file -C --reuse-message --author --date --fixup -c --reedit-message --squash --trailer -t --template --cleanup
 push | c | 手元のコミットをリモート（GitHub など）に送る | r:-n --dry-run | v:-o --push-option --recurse-submodules --repo --receive-pack --exec
 pull | c | リモートの新しいコミットを取ってきて、今のブランチに合わせる | r:--dry-run | v:-s --strategy -X --strategy-option -j --jobs --depth --deepen
 fetch | c | リモートの新しいコミットを取ってくる（今のブランチは変えない） | r:--dry-run | v:--depth -j --jobs --deepen --shallow-since --shallow-exclude --filter --refmap
 checkout | c | ブランチを切り替える。または、ファイルを元に戻す | v:-b -B --orphan --conflict --pathspec-from-file
 switch | c | ブランチを切り替える | v:-c --create -C --force-create --orphan --conflict
 restore | c | ファイルの変更を捨てて、元に戻す | v:-s --source --conflict --pathspec-from-file
 branch | rcc | ブランチの一覧を表示する。または、作ったり消したりする | c:-d --delete=ブランチを消す（まだマージしていないものは消さない） | c:-D=ブランチをマージしていなくても消す | c:-m --move=ブランチの名前を変える | c:-u --set-upstream-to=相手のブランチを {v} にする | c:-f --force=もうあるブランチを別のコミットに付け替える | c:-M=ブランチの名前を同じ名前があっても変える | c:-c --copy=ブランチを、設定や記録も一緒にコピーする | c:-C=ブランチを、同じ名前があってもコピーする | c:-t --track=元にしたブランチを、送ったり取ったりする相手として覚える | c:--unset-upstream=覚えている相手を消す | c:--edit-description=ブランチの説明を、エディターで書く | r:-a --all -r --remotes --show-current --merged -l --list --contains --no-contains --no-merged --points-at | v:-u --set-upstream-to --points-at --sort --format
 merge | c | 別のブランチの変更を今のブランチにマージする | v:-m -X --strategy-option -F --file -s --strategy
 rebase | c | 今のブランチのコミットを別のコミットの後ろに付け直す（リベース） | v:--onto -x --exec -s --strategy -X --strategy-option --empty
 log | r | コミットの履歴を表示する | c:--output=結果を {v} に書き込む | t:--reverse=古い順に表示する | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:-n --max-count --author --grep --since --after --until --before -S -G --format -L --date --glob --exclude --skip --committer --min-parents --max-parents --decorate-refs --decorate-refs-exclude --encoding --diff-merges -U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 diff | r | 変更の中身を表示する | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:-U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 show | r | コミットなどの中身を表示する | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:--decorate-refs --decorate-refs-exclude --format --date --encoding --diff-merges -L --glob --exclude --skip --author --grep --since --after --until --before --committer --min-parents --max-parents -U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 reset | c | 今のブランチの位置を戻す。または、ステージした（git add した）ものを外す | v:--pathspec-from-file
 revert | c | コミットの変更を打ち消す、新しいコミットを作る | v:-m --mainline --strategy -X --strategy-option
 cherry-pick | c | 別のコミットの変更を今のブランチにも取り込む | v:-m --mainline --strategy -X --strategy-option
 stash | cmm | 作業中の変更を、スタッシュに退避する（あとで戻せる） | v:-m --message
  push | c | 作業中の変更を、スタッシュに退避する（あとで戻せる） | v:-m --message --pathspec-from-file
  pop | c | スタッシュに退避した変更を戻し、退避の記録を消す
  apply | c | スタッシュに退避した変更を戻す（退避の記録は残す）
  list | r | スタッシュに退避した変更の一覧を表示する
  show | r | スタッシュに退避した変更の内容を表示する | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:-U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
  drop | c | スタッシュに退避した変更を、1 つ捨てる
  clear | c | スタッシュに退避した変更をすべて捨てる
 remote | rmm | リモート（push や fetch の相手）の一覧を表示する
  add | c | リモートを加える | v:-t -m --mirror
  remove=rm | c | リモートを外す
  set-url | c | リモートの URL を変える
  rename | c | リモートの名前を変える
  show | r | リモートの情報を表示する
  prune | c | リモートで消えたブランチの記録を消す | r:-n --dry-run
  update | c | すべてのリモートから、新しいコミットを取ってくる
  set-head | c | リモートの中心のブランチの、手元の記録を変える
  set-branches | c | 取ってくるブランチを決める
  get-url | r | リモートの URL を表示する
 tag | rcc | タグ（コミットに付ける目印）の一覧を表示する。または、付ける | c:-a --annotate=説明や日時の付いたタグにする | c:-m --message=タグの説明を {v} にする | c:-d --delete=タグを消す | c:-f --force=もうあるタグを付け替える | c:-s --sign=電子署名の付いたタグにする | c:-u --local-user=鍵 {v} で、電子署名の付いたタグにする | c:-F --file=説明を {v} から読む | t:-v --verify=タグの電子署名が正しいかを確かめる | r:-l --list -n -v --verify --contains --no-contains --merged --no-merged --points-at | v:-m --message -u --local-user -F --file --sort --format
 clean | m | まだ追跡していない（git add したことのない）ファイルを消す（元に戻せない） | c:-f --force=本当に消す（付けないと消さない設定が多い） | c:-i --interactive=選びながら消す | r:-n --dry-run | v:-e --exclude
 rm | c | ファイルを消し、消したことをステージする（次のコミットに入れる） | r:-n --dry-run | v:--pathspec-from-file
 mv | c | ファイルの名前や場所を変え、ステージする（次のコミットに入れる） | r:-n --dry-run
 config | rrm | 設定を表示する。または、変える | r:-l --list --get --get-all --get-regexp --get-urlmatch | cmm:--unset -e --edit --add --replace-all --unset-all --rename-section --remove-section | v:--type -f --file --blob --default
 blame | r | ファイルの各行を、最後に変えたコミットと人を表示する | t:--reverse=後ろではなく先に進んで、その行が最後に残っていたコミットを表示する | v:-L --date --since --ignore-rev --ignore-revs-file --abbrev
 grep | r | 管理しているファイルの中から、パターンに合う行を探す | v:-e -f -A --after-context -B --before-context -C --context -m --max-count --max-depth --threads
 hash-object | r | ファイルの中身から、Git が付ける番号（ハッシュ値）を計算して表示する | c:-w=計算した中身を、リポジトリにも保存する | v:-t --path
 diff-index | r | コミットと、作業中のファイルなどの違いを表示する（スクリプト向け） | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:-U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 update-index | c | ステージの記録（インデックス）を、直接変える | v:--chmod --cacheinfo --index-version
 symbolic-ref | rrc | 今のブランチの名前など、ほかの名前を指す名前を読む。または、変える | c:-d --delete=名前を消す | v:-m
 ls-tree | r | コミットの中にあるファイルの一覧を表示する | v:--format
 cat-file | r | Git が保存しているものの中身や種類を表示する | v:--path
 for-each-ref | r | ブランチやタグを、決めた形式で一覧にする | v:--format --sort --count --points-at --exclude
 show-ref | r | ブランチやタグが指すコミットの番号を一覧で表示する | t:--verify=名前を省かずに書いたものだけを調べる
 merge-base | r | 2 つのブランチが分かれた所のコミットを調べる
 rev-list | r | コミットの番号を新しい順に一覧で表示する | t:--reverse=古い順に表示する | v:--since --after --until --before -n --max-count --glob --exclude --skip --author --grep --committer --min-parents --max-parents
 ls-remote | r | リモートにあるブランチとタグの一覧を、取ってこずに表示する | m:--upload-pack | v:--sort --upload-pack
 check-ignore | r | .gitignore で無視しているファイルかを調べる
 count-objects | r | Git が保存しているものの数と、使っている量を表示する
 reflog | rmm | ブランチの位置が変わった記録を表示する（消したコミットを探すときに使う） | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export | +c:delete | v:-n --max-count --date --expire
 rev-parse | r | ブランチの名前などをコミットの番号に変えて表示する | t:--verify=1 つの名前が正しいか確かめる | v:--default --prefix --glob --exclude --disambiguate --path-format --git-path
 submodule | rmm | サブモジュール（中に入れた別のリポジトリ）を、加えたり、新しくしたり、状態を調べたりする | +r:status version | +c:add update init
 worktree | rmm | 1 つのリポジトリで、作業する場所をいくつも使う
  add | c | 作業する場所を加える | v:-b -B
  list | r | 作業する場所の一覧を表示する
  remove | c | 作業する場所を消す
  prune | c | なくなった場所の記録を消す | r:-n --dry-run
 bisect | rmm | 不具合が入ったコミットを、半分ずつ絞り込んで探す
  start | c | 不具合が入ったコミットを、半分ずつ絞り込んで探し始める | v:--term-new --term-bad --term-old --term-good
  good | c | 今のコミットには不具合がないと伝えて、次に進む
  bad | c | 今のコミットには不具合があると伝えて、次に進む
  old | c | 今のコミットは変わる前だと伝えて、次に進む
  new | c | 今のコミットは変わったあとだと伝えて、次に進む
  skip | c | 今のコミットは試せないので、飛ばす
  reset | c | 探すのをやめて、元のブランチに戻る
  run | c | コマンドが成功するか失敗するかで、不具合が入ったコミットを自動で探す
  log | r | これまでに試したコミットの記録を表示する
  replay | c | 保存した記録のとおりに、やり直す
  visualize=view | r | まだ疑わしいコミットの一覧を見る
  terms | r | 今使っている、good と bad に当たる言葉を表示する
  next | c | 次に試すコミットに切り替える
 describe | r | いちばん近いタグを使って、コミットに分かりやすい名前を付けて表示する | v:--abbrev --match --exclude --candidates
 ls-files | r | 管理しているファイルの一覧を表示する | v:-x --exclude -X --exclude-from --exclude-per-directory --format
 apply | c | 変更を書いたファイル（パッチ）を、作業中のファイルに当てる | t:--check=実際には当てずに、当てられるかだけを調べる | t:-R --reverse=逆向きに当てる（変更を取り消す） | r:--check --stat | m:--numstat --summary | v:--whitespace -p --exclude --include --directory
 am | c | メールの形のパッチ（format-patch で作ったもの）を当てて、コミットする | v:--whitespace --directory --exclude --include --patch-format --empty
 format-patch | c | コミットを 1 つずつ、メールの形のパッチのファイルにする | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | m:--stdout | v:-o --output-directory -v --reroll-count --start-number --suffix --subject-prefix --to --cc --in-reply-to --add-header --signature --signature-file --base --interdiff --range-diff -U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 gc | c | リポジトリの中を整理して、小さくする
 fsck | r | リポジトリの中が壊れていないかを調べる | c:--lost-found=どこからも使われていないものを、.git/lost-found に書き出す
 mergetool | c | ぶつかった所を、マージのためのツールを開いて直す | v:-t --tool
 difftool | r | 変更の中身を、比べるためのツールを開いて見る | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:-t --tool -x --extcmd -U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 cherry | r | まだ相手のブランチに入っていないコミットを調べる
 range-diff | r | 2 つのコミットの並びを比べて、違いを表示する | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:--creation-factor -U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 whatchanged | r | コミットの履歴を、変えたファイルと一緒に表示する | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:--glob --exclude --skip --author --grep --since --after --until --before --committer --min-parents --max-parents --decorate-refs --decorate-refs-exclude --format --date --encoding --diff-merges -L -U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 notes | rmm | コミットに付けたメモを、表示したり、加えたり、消したりする | +r:show list version | +c:remove add copy | v:-m --ref
 sparse-checkout | rmm | 作業する場所に、リポジトリの一部だけを出しておく | +r:list version | +c:add set disable init clean
 filter-branch | c | ブランチの履歴のすべてのコミットを、コマンドを動かしながら作り直す | v:--tree-filter --index-filter --msg-filter --env-filter --subdirectory-filter
 bundle | cmm | 履歴を 1 つのファイルにまとめて、ネットワークなしで渡せるようにする | +r:version verify | +c:create
 maintenance | cmm | リポジトリの手入れ（整理など）をする | +r:version | +c:start stop run | v:--task
 prune | c | どこからも使われていないものを、リポジトリの中から消す | r:-n --dry-run | v:--expire
 repack | c | リポジトリの中のものを、まとめ直して小さくする | v:--window --depth --window-memory --threads --max-pack-size
 pack-refs | c | ブランチやタグの記録を 1 つのファイルにまとめる
 update-ref | c | ブランチなどの名前が指すコミットを、直接変える | v:-m
 commit-tree | c | ファイルの一覧（ツリー）から、コミットを直接作る（スクリプト向け） | v:-p -m -F
 write-tree | c | ステージしたものから、ファイルの一覧（ツリー）を作る（スクリプト向け） | v:--prefix
 read-tree | c | ファイルの一覧（ツリー）を、ステージしたものとして読み込む（スクリプト向け） | v:--prefix
 checkout-index | c | ステージした（git add した）中身を、ファイルに書き出す（スクリプト向け） | v:--prefix --stage
 merge-file | c | 3 つのファイルを比べて、両方の変更を 1 つ目のファイルに合わせる | r:-p --stdout | v:-L --marker-size
 diff-tree | r | 2 つのコミットなどの違いを表示する（スクリプト向け） | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:--diff-filter -U --unified -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 diff-files | r | 作業中のファイルと、ステージした（git add した）ものの違いを表示する（スクリプト向け） | c:--output=結果を {v} に書き込む | t:--check=衝突の目印（<<<<<<< など）や行末の空白が残っていないかを調べる | v:-U --unified --diff-filter -I --ignore-matching-lines --word-diff-regex --color-moved-ws --ws-error-highlight --diff-algorithm --anchored --src-prefix --dst-prefix --line-prefix --inter-hunk-context --output -O --find-object -l
 name-rev | r | コミットの番号を、ブランチやタグを使った名前で表示する | v:--refs --exclude
 verify-commit | r | コミットの電子署名を確かめる
 verify-tag | r | タグの電子署名を確かめる
 stripspace | r | 受け取った文から、余分な空白と空の行を除いて出力する
 interpret-trailers | r | コミットの説明の最後にある「名前: 値」の行を読む。または、足す | c:--in-place=ファイルを直接書き換える | v:--trailer --where --if-exists --if-missing
 rerere | cmm | ぶつかった所をどう直したかを覚えて、次に同じことが起きたときに使う | +r:status version diff
 var | r | git が使う値（作者の名前や、使うエディターなど）を表示する
 help | r | git の使い方を表示する
 lfs | rmm | 大きなファイルを別の場所に置いて管理する（Git LFS） | +r:status version logs | +c:install uninstall update push pull
 archive | r | コミットの時のファイルを 1 つのファイルにまとめる | c:-o --output={v} に書き込む | v:-o --output --format --prefix --remote --add-file --mtime
 shortlog | r | コミットの履歴を作者ごとにまとめて表示する | v:--group --glob --exclude --skip --author --grep --since --after --until --before --committer --min-parents --max-parents
docker=podman,nerdctl | rmm | コンテナ（アプリを動かすための、分けられた環境）を、作ったり、動かしたり、止めたりする | v:-H --host -c --context --connection --url -n --namespace
 run | c | イメージから新しいコンテナを作って、動かす | v:--name -p --publish -v --volume -e --env -w --workdir -u --user --network --restart --env-file --entrypoint -h --hostname -m --memory --cpus --mount -l --label --link --add-host --pull --platform --cap-add --gpus --shm-size -a --attach --blkio-weight --cap-drop --cgroup-parent --cidfile --cpu-shares --cpuset-cpus --cpu-period --cpu-quota --detach-keys --device --device-read-bps --device-write-bps --device-read-iops --device-write-iops --dns --dns-search --dns-option --domainname --expose --group-add --ip --ip6 --ipc --label-file --log-driver --log-opt --mac-address --memory-reservation --memory-swap --memory-swappiness --network-alias --oom-score-adj --pid --pids-limit --security-opt --stop-signal --stop-timeout --storage-opt --sysctl --tmpfs --ulimit --userns --uts --volume-driver --volumes-from
 exec | mmn | 動いているコンテナの中で、コマンドを実行する | v:-u --user -e --env -w --workdir
 ps | r | コンテナの一覧を表示する（指定しないと、動いているものだけ） | v:-f --filter -n --last --format
 logs | r | コンテナが出力したログを表示する | v:-n --tail --since --until
 stop | c | コンテナを止める | v:-t --timeout --time
 start | c | 止まっているコンテナを動かす
 port | r | コンテナのポートが、このパソコンのどのポートにつながっているかを表示する
 diff | r | コンテナの中で、作ったり変えたり消したりしたファイルの一覧を表示する
 wait | r | コンテナが止まるまで待って、終了コードを表示する
 pause | c | コンテナの中のプロセスを、すべて一時的に止める
 unpause | c | pause で止めたコンテナを、また動かす
 restart | c | コンテナを起動し直す | v:-t --timeout --time
 kill | c | コンテナをすぐに強制的に終わらせる | v:-s --signal
 rm | c | コンテナを消す
 images | r | 手元にあるイメージの一覧を表示する | v:-f --filter --format
 rmi | c | イメージを消す
 pull | c | イメージをレジストリ（Docker Hub など）から取ってくる | v:--platform
 push | c | イメージをレジストリ（Docker Hub など）に送る
 build | c | Dockerfile から、イメージを作る | t:--check=作らずに、Dockerfile の書き方に、よくない所がないかを調べる | r:--check | v:-t --tag -f --file --build-arg --target --platform
 tag | c | イメージに、別の名前を付ける
 cp | c | コンテナと手元の間で、ファイルをコピーする
 inspect | r | コンテナやイメージの詳しい情報を、JSON で表示する | v:-f --format
 stats | r | コンテナが使っている CPU やメモリの量を表示し続ける（Ctrl+C で終わる） | v:--format
 top | r | コンテナの中で動いているプロセスを表示する
 attach | m | 動いているコンテナに、画面をつなぐ
 login | c | レジストリにログインする | v:-u --username -p --password
 logout | c | レジストリからログアウトする
 info | r | Docker の設定や状態を表示する
 version | r | Docker の版を表示する
 rename | c | コンテナの名前を変える
 commit | c | コンテナの今の状態から、イメージを作る | v:-m --message
 save | r | イメージを 1 つのファイルに書き出す | c:-o --output={v} に書き込む | v:-o --output
 load | c | save で書き出したファイルから、イメージを読み込む | v:-i --input
 history | r | イメージがどう作られたかを表示する
 container | rmm | コンテナを、調べたり、作って動かしたり、消したりする
  ls=ps,list | r | コンテナの一覧を表示する（指定しないと、動いているものだけ） | v:-f --filter -n --last --format
  run | c | イメージから新しいコンテナを作って、動かす | v:--name -p --publish -v --volume -e --env -w --workdir -u --user --network --restart --env-file --entrypoint -h --hostname -m --memory --cpus --mount -l --label --link --add-host --pull --platform --cap-add --gpus --shm-size -a --attach --blkio-weight --cap-drop --cgroup-parent --cidfile --cpu-shares --cpuset-cpus --cpu-period --cpu-quota --detach-keys --device --device-read-bps --device-write-bps --device-read-iops --device-write-iops --dns --dns-search --dns-option --domainname --expose --group-add --ip --ip6 --ipc --label-file --log-driver --log-opt --mac-address --memory-reservation --memory-swap --memory-swappiness --network-alias --oom-score-adj --pid --pids-limit --security-opt --stop-signal --stop-timeout --storage-opt --sysctl --tmpfs --ulimit --userns --uts --volume-driver --volumes-from
  exec | mmn | 動いているコンテナの中で、コマンドを実行する | v:-u --user -e --env -w --workdir
  logs | r | コンテナが出力したログを表示する | v:-n --tail --since --until
  stop | c | コンテナを止める | v:-t --timeout --time
  rm=remove | c | コンテナを消す
  prune | c | 止まっているコンテナをすべて消す
  start | c | 止まっているコンテナを動かす
  restart | c | コンテナを起動し直す | v:-t --timeout --time
  kill | c | コンテナをすぐに強制的に終わらせる | v:-s --signal
  inspect | r | コンテナやイメージの詳しい情報を、JSON で表示する | v:-f --format
  top | r | コンテナの中で動いているプロセスを表示する
  stats | r | コンテナが使っている CPU やメモリの量を表示し続ける（Ctrl+C で終わる） | v:--format
  cp | c | コンテナと手元の間で、ファイルをコピーする
  pause | c | コンテナの中のプロセスを、すべて一時的に止める
  unpause | c | pause で止めたコンテナを、また動かす
  rename | c | コンテナの名前を変える
  attach | m | 動いているコンテナに、画面をつなぐ
  commit | c | コンテナの今の状態から、イメージを作る | v:-m --message
  diff | r | コンテナの中で、作ったり変えたり消したりしたファイルの一覧を表示する
  port | r | コンテナのポートが、このパソコンのどのポートにつながっているかを表示する
  update | c | コンテナの、使えるメモリなどの上限を変える | v:-m --memory --cpus --pids-limit --restart --memory-swap -c --cpu-shares
  wait | r | コンテナが止まるまで待って、終了コードを表示する
  create | m | イメージから新しいコンテナを作る（まだ動かさない） | v:--name -p --publish -v --volume -e --env -w --workdir -u --user --network --restart --env-file --entrypoint -h --hostname -m --memory --cpus --mount -l --label --link --add-host --pull --platform --cap-add --gpus --shm-size -a --attach --blkio-weight --cap-drop --cgroup-parent --cidfile --cpu-shares --cpuset-cpus --cpu-period --cpu-quota --device --device-read-bps --device-write-bps --device-read-iops --device-write-iops --dns --dns-search --dns-option --domainname --expose --group-add --ip --ip6 --ipc --label-file --log-driver --log-opt --mac-address --memory-reservation --memory-swap --memory-swappiness --network-alias --oom-score-adj --pid --pids-limit --security-opt --stop-signal --stop-timeout --storage-opt --sysctl --tmpfs --ulimit --userns --uts --volume-driver --volumes-from
  export | m | コンテナの中のファイルを tar の形式にまとめて書き出す | v:-o --output
 image | rmm | イメージを、調べたり、作ったり、消したりする
  ls=list | r | 手元にあるイメージの一覧を表示する | v:-f --filter --format
  rm=remove | c | イメージを消す
  build | c | Dockerfile から、イメージを作る | t:--check=作らずに、Dockerfile の書き方に、よくない所がないかを調べる | r:--check | v:-t --tag -f --file --build-arg --target --platform
  prune | c | 使われていない、名前のないイメージを消す | v:--filter
  inspect | r | コンテナやイメージの詳しい情報を、JSON で表示する | v:-f --format
  pull | c | イメージをレジストリ（Docker Hub など）から取ってくる | v:--platform
  push | c | イメージをレジストリ（Docker Hub など）に送る
  tag | c | イメージに、別の名前を付ける
  history | r | イメージがどう作られたかを表示する
  save | r | イメージを 1 つのファイルに書き出す | c:-o --output={v} に書き込む | v:-o --output
  load | c | save で書き出したファイルから、イメージを読み込む | v:-i --input
  import | m | export で書き出したファイルなどから、イメージを作る | v:-m --message -c --change
 volume | rmm | ボリューム（データを残しておく場所）を、調べたり、作ったり、消したりする
  ls=list | r | ボリュームの一覧を表示する
  create | c | ボリュームを作る
  rm=remove | c | ボリュームを中のデータごと消す
  inspect | r | ボリュームの詳しい情報を表示する
  prune | c | 使われていない、名前のないボリュームを、中のデータごと消す
 network | rmm | コンテナをつなぐネットワークを、調べたり、作ったり、消したりする
  ls=list | r | ネットワークの一覧を表示する
  create | c | ネットワークを作る | v:-d --driver --subnet
  rm=remove | c | ネットワークを消す
  inspect | r | ネットワークの詳しい情報を表示する
  connect | c | コンテナをネットワークにつなぐ
  disconnect | c | コンテナをネットワークから外す
  prune | c | 使われていないネットワークをすべて消す
 system | rmm | Docker 全体の使用量や情報を調べたり、使っていないものを消したりする
  df | r | Docker が使っているディスクの量を表示する
  prune | c | 使われていないコンテナ、ネットワーク、名前のないイメージなどを、まとめて消す
  info | r | Docker の設定や状態を表示する
  events | r | Docker で起きたこと（コンテナの開始や停止など）を、起きるたびに表示する（Ctrl+C で終わる） | v:--since --until -f --filter --format
 update | c | コンテナの、使えるメモリなどの上限を変える | v:-m --memory --cpus --pids-limit --restart --memory-swap -c --cpu-shares
 context | rmm | 接続先（どの Docker を操作するか）を、調べたり、切り替えたりする
  show | r | 今使っている接続先の名前を表示する
  ls=list | r | 接続先の一覧を表示する
  use | c | 接続先を切り替える
  inspect | r | 接続先の詳しい情報を表示する
 buildx | rmm | 新しい仕組み（BuildKit）でイメージを作る。ほかの種類の CPU 向けにも作れる
  build=b | c | Dockerfile から、イメージを作る | t:--check=作らずに、Dockerfile の書き方に、よくない所がないかを調べる | r:--check | v:-t --tag -f --file --build-arg --target --platform --cache-from --cache-to --builder --progress --secret -o --output
  ls=list | r | 作る環境の一覧を表示する
  create | c | 作る環境を加える | v:--name --driver
  use | c | 使う環境を切り替える
  inspect | r | 作る環境の詳しい情報を表示する
  rm | c | 作る環境を消す
  prune | c | 途中の結果（キャッシュ）を消す
  bake | c | ファイルに書いたとおりに、いくつものイメージをまとめて作る | r:--print | v:-f --file
 compose | rmm | 設定ファイル（compose.yaml）に書いた、いくつものコンテナをまとめて動かしたり、止めたりする | v:-f --file -p --project-name --profile --env-file --project-directory
  run | c | サービスのコンテナを新しく作って、1 回だけコマンドを動かす | r:--dry-run | v:-e --env --entrypoint --name -p --publish -u --user -v --volume -w --workdir
  cp | c | サービスのコンテナと手元の間で、ファイルをコピーする | r:--dry-run
  ls | r | 動いているプロジェクト（コンテナをまとめる単位）の一覧を表示する
  top | r | コンテナの中で動いているプロセスを表示する
  images | r | 使っているイメージの一覧を表示する
  rm | c | 止まっているコンテナを消す | r:--dry-run
  kill | c | コンテナを強制的に終わらせる | r:--dry-run | v:-s --signal
  up | c | コンテナを作って、まとめて動かす | r:--dry-run
  down | c | コンテナを止めて消す。ネットワークも消す | r:--dry-run | v:--rmi
  ps | r | コンテナの一覧を表示する
  logs | r | ログを表示する | v:-n --tail
  exec | mmn | 動いているサービスの中で、コマンドを実行する | v:-u --user
  build | c | イメージを作る | r:--dry-run
  stop | c | コンテナを止める（消さない） | r:--dry-run
  start | c | 止めたコンテナを動かす | r:--dry-run
  restart | c | コンテナを起動し直す | r:--dry-run
  pull | c | イメージを取ってくる | r:--dry-run
  config | r | 設定ファイルを読んで、最後の形式を表示する
 create | c | イメージから新しいコンテナを作る（まだ動かさない） | v:--name -p --publish -v --volume -e --env -w --workdir -u --user --network --restart --env-file --entrypoint -h --hostname -m --memory --cpus --mount -l --label --link --add-host --pull --platform --cap-add --gpus --shm-size -a --attach --blkio-weight --cap-drop --cgroup-parent --cidfile --cpu-shares --cpuset-cpus --cpu-period --cpu-quota --device --device-read-bps --device-write-bps --device-read-iops --device-write-iops --dns --dns-search --dns-option --domainname --expose --group-add --ip --ip6 --ipc --label-file --log-driver --log-opt --mac-address --memory-reservation --memory-swap --memory-swappiness --network-alias --oom-score-adj --pid --pids-limit --security-opt --stop-signal --stop-timeout --storage-opt --sysctl --tmpfs --ulimit --userns --uts --volume-driver --volumes-from
 export | r | コンテナの中のファイルを tar の形式にまとめて書き出す | c:-o --output={v} に書き込む | v:-o --output
 import | c | export で書き出したファイルなどから、イメージを作る | v:-m --message -c --change
 events | r | Docker で起きたこと（コンテナの開始や停止など）を、起きるたびに表示する（Ctrl+C で終わる） | v:--since --until -f --filter --format
 search | r | Docker Hub から、イメージを探す | v:-f --filter --limit --format
 swarm | m | いくつものパソコンを、Swarm（1 つの大きな Docker のように使う仕組み）に加えたり、外したりする
  init | c | このパソコンを新しい Swarm の管理役にする | v:--advertise-addr
  join | c | このパソコンを Swarm に加える | v:--token
  leave | c | このパソコンを Swarm から外す
  join-token | r | Swarm に加わるためのトークンを表示する | c:--rotate=新しいトークンに変える
 service | m | Swarm で動かすサービスを、調べたり、作ったり、消したりする
  ls=list | r | サービスの一覧を表示する | v:-f --filter
  ps | r | サービスのコンテナがどのパソコンで動いているかを表示する | v:-f --filter
  inspect | r | サービスの詳しい情報を表示する
  logs | r | サービスの出力（ログ）を表示する | v:-n --tail
  rm=remove | c | サービスを消す
  rollback | c | サービスを、1 つ前の設定に戻す
  scale | c | サービスのコンテナの数を変える
 node | m | Swarm に入っているパソコンを、調べたり、設定を変えたり、外したりする
  ls=list | r | Swarm に入っているパソコンの一覧を表示する | v:-f --filter
  ps | r | パソコンで動いているサービスのコンテナを表示する
  inspect | r | パソコンの詳しい情報を表示する
  rm=remove | c | パソコンを Swarm から外す
 stack | m | 設定ファイルに書いたサービスを Swarm でまとめて扱う
  deploy=up | c | 設定ファイルに書いたサービスをまとめて動かす。または、新しくする | v:-c --compose-file
  ls=list | r | スタック（サービスをまとめたもの）の一覧を表示する
  ps | r | スタック（サービスをまとめたもの）の中のコンテナを表示する
  services | r | スタック（サービスをまとめたもの）の中のサービスを表示する
  rm=remove,down | c | スタック（サービスをまとめたもの）のサービスをすべて消す
openssl | rmm | 証明書や鍵を作ったり、中身を調べたりする。ファイルの暗号化もできる
 x509 | r | 証明書の中身を表示する。または、形を変える | c:-out={v} に書き込む | v:-in -CA -CAkey -extfile -extensions -signkey -key -out -inform -outform -checkend -ext -days
 req | r | 証明書の要求（CSR）を作る。または、中身を表示する | c:-newkey=新しい鍵を {v} の種類で作る | c:-keyout=秘密鍵を {v} に書き込む | c:-out=結果を {v} に書き込む | v:-newkey -keyout -out -days -key -in -subj -config -addext
 s_client | r | TLS（https など）でサーバーにつないで、証明書などを調べる | c:-msgfile=-msg や -trace の結果を {v} に書き込む | c:-sess_out=セッションの情報を {v} に書き込む | c:-keylogfile=暗号を解くための鍵を {v} に書き足す（Wireshark などで使う） | v:-connect -servername -starttls -CAfile -host -port -proxy -unix -cert -key -cert_chain -pass -verify -verify_hostname -verify_ip -CApath -CRL -msgfile -psk -psk_identity -cipher -ciphersuites -curves -groups -sigalgs -alpn -sess_out -sess_in -keylogfile -min_protocol -max_protocol
 rand | r | 予測できない、ランダムなデータを作る | c:-out={v} に書き込む | v:-out
 genrsa | r | RSA の秘密鍵を作る | c:-out={v} に書き込む | v:-out
 enc | r | ファイルを、パスワードや鍵で暗号化する。または、元に戻す | c:-out={v} に書き込む | v:-in -out -iter -pass -k -K -iv
 dgst=sha256,sha1,sha512,md5 | r | ファイルのハッシュ値（中身が同じかを確かめるための値）を表示する | c:-out={v} に書き込む | v:-sign -verify -signature -hmac -out
 pkcs12 | r | 証明書と秘密鍵をまとめたファイル（.p12、.pfx）を作る。または、中身を取り出す | c:-out={v} に書き込む | v:-in -out -inkey -certfile -name -passin -passout
 rsa=ec,pkey | r | 鍵の中身を表示する。または、形を変える | c:-out={v} に書き込む | v:-in -out -passin -passout -inform -outform
 genpkey | r | 秘密鍵を作る | c:-out={v} に書き込む | v:-algorithm -out -pkeyopt -pass
 ecparam | r | 楕円曲線の鍵の設定を、作ったり、調べたりする | c:-out={v} に書き込む | v:-name -out
 pkcs8 | r | 秘密鍵を PKCS#8 の形式に変える | c:-out={v} に書き込む | v:-in -out -inform -outform
 verify | r | 証明書が、信頼できる認証局から出たものかを確かめる | v:-CAfile -untrusted -CApath
 passwd | r | パスワードを、保存に使うハッシュ値に変えて表示する | v:-salt
 crl | r | 証明書を取り消した一覧（CRL）の中身を表示する | c:-out={v} に書き込む | v:-in -inform -out
 ca | c | 小さな認証局として、証明書を出したり取り消したりする | v:-in -out -config -revoke -days -extensions
 ciphers | r | 使える暗号の組み合わせの一覧を表示する
 speed | r | 暗号の計算の速さを測る | v:-seconds -multi -evp
 dhparam | r | 鍵の交換（DH）に使う数を作る | c:-out={v} に書き込む | v:-out -in
 rehash | c | 証明書を置いたフォルダーに、探すときに使う名前のリンクを作り直す
 s_server | c | TLS（https など）の試験用のサーバーを動かす | v:-accept -cert -key
 version | r | 版を表示する
make | m | Makefile に書いた手順で、プログラムなどを作る | r:-n --just-print --dry-run --recon | v:-f --file --makefile -C --directory
strace | rnn | コマンドが OS に頼んだ処理（システムコール）を表示する | c:-o --output=結果を {v} に書き込む | n:-q --quiet -y --decode-fds | v:-p --attach -e -o --output -s --string-limit -E --env -P --trace-path -S --summary-sort-by -u --user -a --columns --trace --signal --status --inject --fault
cd | s | 今いるフォルダーを移る
pwd | r | 今いるフォルダーの場所を表示する
export | rss | 変数を、このあと動かすコマンドにも渡す（環境変数にする）
source=. | m | ファイルに書いたコマンドを今のシェルで実行する（中で決めた変数や設定が、終わったあとも残る）
bash=sh,dash,zsh,ksh,mksh,ash | m | シェルを動かす。または、スクリプトを実行する | n:-c | r:-n | v:-c -o --emulate
set | rss | シェルの動き方の設定を変える（引数がないと、変数の一覧を表示する） | s:-e -u -x -f -n -v -a -C -E -T -m -h -b -B -H -P -p -t -k -o
unset | s | 変数や関数を消す
alias | rmm | コマンドに、別の短い名前を付ける（引数がないと、一覧を表示する） | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export
unalias | s | alias で付けた別の名前を消す
history | r | これまでに打ったコマンドの一覧を表示する | c:-a=新しく打った分を履歴のファイルに書き足す | c:-w=今の一覧を履歴のファイルに書き込む | s:-c -d -r | v:-d
env | rmn | 環境変数を表示する。または、環境変数を変えてコマンドを実行する | n:-S --split-string | v:-u --unset -C --chdir -S --split-string
printenv | r | 環境変数を表示する
read | s | 1 行読んで、変数に入れる | v:-p -t -a -n -N -i -d -u
test | r | 条件が成り立つかを調べる
[ | r | 条件が成り立つかを調べる
exit | s | シェルやスクリプトを終える
return | s | 関数を終えて、呼んだ所に戻る
break | s | 繰り返しを途中でやめる
continue | s | 今の回の残りを飛ばして、次の回に進む
shift | s | スクリプトの引数を、1 つずつ前にずらす
exec | snn | 今のシェルを別のコマンドに置き換える（元のシェルには戻らない） | v:-a
eval | mnn | 文字列を、もう一度シェルのコマンドとして読んで実行する
true=: | r | 何もせずに、成功として終わる
false | r | 何もせずに、失敗として終わる
trap | rss | シグナル（Ctrl+C など）を受け取ったときや、スクリプトが終わるときに、実行するコマンドを登録する | r:-p -l
umask | rss | 新しく作るファイルの権限を決める値（umask）を表示する。または、変える
ulimit | rss | このシェルから動かすコマンドが使える量の上限を表示する。または、変える
type | r | 名前が組み込みの機能か、別名か、ファイルかを調べる
busybox | n | 1 つのプログラムにまとめた、小さな ls や sh などを動かす | c:--install=入っているコマンドの名前で、リンクを作る | r:--list --list-full --help
command | rnn | 別名や関数を使わずに、コマンドを実行する | r:-v -V
local | s | 関数の中だけで使う変数を作る
declare=typeset | rss | 変数の種類を決めて作る。または、変数の一覧を表示する | r:-F -p -f
readonly | rss | 変数をあとから変えられないようにする
let | s | 計算をして、結果を変数に入れる
man | r | コマンドのマニュアルを表示する | m:-P --pager | v:--config-file -C -e --extension -L --locale -M --manpath -P --pager -r --prompt -R --recode -E --encoding -S -s --sections
clear | r | 画面を消す
date | rmm | 今の日時を表示する。または、変える | c:-s --set=パソコンの日時を {v} に変える | v:-d --date -s --set -r --reference -f --file --rfc-3339
cal | r | カレンダーを表示する
uname | r | OS の名前や版などを表示する
nproc | r | 使える CPU の数を表示する | v:--ignore
yes | r | 同じ文字（指定しないと y）を、止めるまで表示し続ける
expr | r | 計算や文字列の比較をして、結果を表示する
bc | r | 入力に書いた式を計算して、結果を表示する（小数や大きな数も使える）
tmux | m | 1 つの端末で、いくつもの画面を使う。つなぎ直しても続きから使える | rmm:-V | v:-L -S -f
 new-session=new | mnn | 新しいセッションを始める | v:-s -n -t -x -y -f -c -e -F
 attach-session=attach,a,at | r | 動いているセッションにつなぎ直す | v:-t -c -f
 detach-client=detach | r | セッションを動かしたまま、画面から離れる | v:-s -t -E
 list-sessions=ls | r | セッションの一覧を表示する | v:-F -f
 list-windows=lsw | r | ウィンドウの一覧を表示する | v:-t -F -f
 list-panes=lsp | r | ペイン（分けた画面）の一覧を表示する | v:-t -F -f
 list-clients=lsc | r | つないでいる端末の一覧を表示する | v:-t -F -f
 list-keys=lsk | r | キーの割り当ての一覧を表示する | v:-T -P
 list-commands=lscm | r | tmux のコマンドの一覧を表示する | v:-F
 has-session=has | r | セッションがあるかを調べる（終了コードで返す） | v:-t
 kill-session | c | セッションを終える | v:-t
 kill-server | c | すべてのセッションを終える（中で動いているコマンドも終わる）
 kill-window=killw | c | ウィンドウを閉じる（中で動いているコマンドも終わる） | v:-t
 kill-pane=killp | c | ペイン（分けた画面）を閉じる（中で動いているコマンドも終わる） | v:-t
 new-window=neww | mnn | 新しいウィンドウを作る | v:-n -t -c -e -F
 split-window=splitw | mnn | 画面を分けて、新しいペインを作る | v:-t -l -p -c -e -F
 send-keys=send | m | 動いているペインに、キーを打ったのと同じ入力を送る | v:-t -N -c
 capture-pane=capturep | c | ペインに出ている文字を取り出す | r:-p | v:-t -S -E -b
 select-window=selectw | r | 使うウィンドウを切り替える | v:-t
 select-pane=selectp | r | 使うペインを切り替える | v:-t -T
 next-window=next | r | 次のウィンドウに切り替える | v:-t
 previous-window=prev | r | 前の番号のウィンドウに切り替える | v:-t
 last-window=last | r | 前に使っていたウィンドウに切り替える | v:-t
 last-pane=lastp | r | 前に使っていたペインに移る | v:-t
 switch-client=switchc | r | つないでいるセッションを切り替える | v:-t -c -T
 rename-session=rename | c | セッションの名前を変える | v:-t
 rename-window=renamew | c | ウィンドウの名前を変える | v:-t
 resize-pane=resizep | c | ペインの大きさを変える | v:-t -x -y
 resize-window=resizew | c | ウィンドウの大きさを変える | v:-t -x -y
 select-layout=selectl | c | ペインの並べ方を変える | v:-t
 swap-pane=swapp | c | 2 つのペインを入れ替える | v:-s -t
 swap-window=swapw | c | 2 つのウィンドウを入れ替える | v:-s -t
 move-window=movew | c | ウィンドウを、別の番号やセッションに移す | v:-s -t
 break-pane=breakp | c | ペインを、別のウィンドウに分ける | v:-s -t -n -F
 join-pane=joinp,move-pane,movep | c | ペインを、別のウィンドウの中に移す | v:-s -t -l
 respawn-pane=respawnp | mnn | ペインの中のコマンドを、もう一度動かす | v:-t -c -e
 pipe-pane=pipep | cnn | ペインに出る文字を、コマンドにも渡し続ける。コマンドを書かなければ、やめる | v:-t
 run-shell=run | n | 画面を開かずに、コマンドを実行する | v:-t -d -c
 if-shell=if | m | コマンドが成功したときだけ、tmux の操作をする | v:-t
 set-option=set | s | 動いている tmux の設定を変える | v:-t
 set-window-option=setw | s | ウィンドウの設定を変える | v:-t
 show-options=show | r | tmux の設定を表示する | v:-t
 bind-key=bind | s | キーに、tmux の操作を割り当てる | v:-T -N
 unbind-key=unbind | s | キーの割り当てを外す | v:-T
 source-file=source | s | 設定のファイルを読んで、動いている tmux に反映する | v:-t
 display-message=display | r | 画面の下に、短い文を出す | v:-t -d -F -c
 set-environment=setenv | s | 新しく作るペインに渡す環境変数を決める | v:-t
 show-environment=showenv | r | 新しく作るペインに渡す環境変数を表示する | v:-t
 show-buffer=showb | r | tmux でコピーした文字を表示する | v:-b
 list-buffers=lsb | r | tmux でコピーした文字の一覧を表示する | v:-F -f
 save-buffer=saveb | c | tmux でコピーした文字を、ファイルに書き込む | v:-b
 load-buffer=loadb | c | ファイルの中身を、tmux の置き場所（バッファ）に入れる | v:-b -t
 set-buffer=setb | c | 文字を、tmux の置き場所（バッファ）に入れる | v:-b -n -t
 paste-buffer=pasteb | m | tmux でコピーした文字を、ペインに貼り付ける | v:-t -b -s
 clear-history=clearhist | c | ペインの、上に流れた記録を消す | v:-t
 wait-for=wait | r | 合図が来るまで待つ。または、合図を送る
 start-server=start | c | セッションを作らずに、tmux のサーバーだけを動かす
 choose-tree | r | セッションやウィンドウの一覧から、使うものを選ぶ | v:-t -F -f -O -K
 copy-mode | r | 上に流れた文字を見たり、コピーしたりする状態にする | v:-t -s
nano | m | ファイルを端末の中のエディターで開いて編集する | m:-v --view -z --listsyntaxes | v:-T --tabsize -C --backupdir -f --rcfile -Y --syntax -r --fill -o --operatingdir -s --speller
vi=vim | m | ファイルを端末の中のエディターで開いて編集する | v:-c --cmd -u -S
logger | c | システムのログに、文を書き込む | v:-t --tag -p --priority
whatis | r | コマンドの説明を 1 行で表示する
apropos | r | コマンドの説明から、言葉に合うものを探す | v:-s --sections
info | r | 詳しいマニュアル（info）を表示する（q で終わる）
arch | r | CPU の種類（x86_64 など）を表示する
tty | r | 今使っている端末の名前を表示する
logname | r | ログインしたユーザーの名前を表示する
logout | s | ログインしたシェルを終わる
hash | rss | シェルが覚えているコマンドの場所を表示する。または、忘れさせる | s:-r -d -p | r:-t -l | v:-p
builtin | rnn | 同じ名前の関数があっても、シェルの組み込みコマンドを使う
getopts | s | スクリプトに渡されたオプションを、1 つずつ読む
shopt | r | bash の細かい動き方の設定を表示する。または、切り替える | s:-s -u
getopt | r | スクリプトに渡されたオプションを、扱いやすい順番に並べ直して表示する | v:-o --options -l --longoptions --long -n --name -s --shell
mapfile=readarray | s | 入力を 1 行ずつ読んで、配列に入れる | v:-n -s -d -u -O -C -c
compgen | r | 条件に合う言葉の一覧を作って表示する（Tab キーで続きを補う仕組みで使う） | v:-W -A -F -G -X -P -S
complete | rss | Tab キーで続きを補うときの動きをコマンドごとに決める | r:-p | s:-r -D -E | v:-F -W -o -C -A
pushd | s | 今いる場所を覚えてから、別のフォルダーに移る（popd で戻る）
popd | s | pushd で覚えた前の場所に戻る
dirs | r | pushd で覚えた場所の一覧を表示する | s:-c
tput | r | 端末の色や位置を変える文字を出力する。大きさも調べられる | v:-T
stty | rss | 端末の設定を表示する。または、変える
reset | r | 乱れた端末の表示を元に戻す
script | c | 端末の画面に出たものをファイルに記録する（exit で終わる） | v:-c --command
screen | mnn | 接続が切れても残る画面を使う（tmux と同じ役目） | c:-wipe=もう動いていない画面の記録を片付ける | m:-r -x -X -R -RR -Q | r:-ls -list -v | v:-S -p -t -c -h -s -T -e
gpg | m | ファイルを暗号化する。署名したり、確かめたりもする | c:-c --symmetric=パスワードで暗号化する | c:-e --encrypt=相手の公開鍵で暗号化する | c:-s --sign=署名する | c:--import=鍵を取り込む | c:-o --output=結果を {v} に書き込む | c:-b --detach-sign=署名だけを、元のファイルとは別に作る | c:--gen-key --full-generate-key=鍵を作る | c:--clear-sign --clearsign=文章を読める形のまま、署名を付ける | c:--store=暗号化せずに、GPG 形式にまとめる | c:--delete-keys --delete-key=公開鍵を消す | c:--delete-secret-keys --delete-secret-key=秘密鍵を消す | c:--delete-secret-and-public-key --delete-secret-and-public-keys=秘密鍵と公開鍵の両方を消す | c:--quick-generate-key --quick-gen-key=質問を減らして、鍵を作る | c:--generate-key=鍵を作る | c:--full-gen-key=細かい所まで聞かれながら、鍵を作る | c:--edit-key=鍵の期限や信用の度合いを画面で変える | c:--sign-key=相手の公開鍵に署名する | c:--lsign-key=相手の公開鍵に、外へ出さない署名をする | c:--change-passphrase --passwd=秘密鍵のパスワードを変える | c:--recv-keys --receive-keys=鍵のサーバーから、公開鍵を取り込む | c:--send-keys=鍵のサーバーに、公開鍵を送る | c:--refresh-keys=持っている公開鍵を鍵のサーバーで新しくする | c:--fetch-keys=URL から公開鍵を取り込む | c:--import-ownertrust=信用の度合いの記録を取り込む | c:--update-trustdb=信用の度合いを聞きながら、記録を新しくする | c:--check-trustdb=信用の記録を聞かずに新しくする | c:--enarmor=テキスト形式（ASCII armor）に変える | t:-d --decrypt=暗号を元に戻す | t:--verify=署名を確かめる | m:-d --decrypt --verify -k --list-keys --list-public-keys -K --list-secret-keys --export --dearmor --fingerprint --show-keys --check-signatures --check-sigs --list-packets --export-secret-keys --export-secret-subkeys --export-ssh-key --generate-revocation --gen-revoke --export-ownertrust --print-md --card-status | v:-r --recipient -o --output -u --local-user --default-key -R --hidden-recipient --export-ssh-key --keyserver --print-md --keyring --homedir --trust-model --pinentry-mode --keyid-format --passphrase --passphrase-file --passphrase-fd --cipher-algo --digest-algo --compress-algo -z --compress-level --status-fd --status-file --logger-file --log-file
docker-compose | rmm | 設定ファイル（compose.yaml）に書いた、いくつものコンテナをまとめて動かしたり、止めたりする | v:-f --file -p --project-name --profile --env-file --project-directory
 run | c | サービスのコンテナを新しく作って、1 回だけコマンドを動かす | r:--dry-run | v:-e --env --entrypoint --name -p --publish -u --user -v --volume -w --workdir
 cp | c | サービスのコンテナと手元の間で、ファイルをコピーする | r:--dry-run
 ls | r | 動いているプロジェクト（コンテナをまとめる単位）の一覧を表示する
 top | r | コンテナの中で動いているプロセスを表示する
 images | r | 使っているイメージの一覧を表示する
 rm | c | 止まっているコンテナを消す | r:--dry-run
 kill | c | コンテナを強制的に終わらせる | r:--dry-run | v:-s --signal
 up | c | コンテナを作って、まとめて動かす | r:--dry-run
 down | c | コンテナを止めて消す。ネットワークも消す | r:--dry-run | v:--rmi
 ps | r | コンテナの一覧を表示する
 logs | r | ログを表示する | v:-n --tail
 exec | mmn | 動いているサービスの中で、コマンドを実行する | v:-u --user
 build | c | イメージを作る | r:--dry-run
 stop | c | コンテナを止める（消さない） | r:--dry-run
 start | c | 止めたコンテナを動かす | r:--dry-run
 restart | c | コンテナを起動し直す | r:--dry-run
 pull | c | イメージを取ってくる | r:--dry-run
 config | r | 設定ファイルを読んで、最後の形式を表示する
mysql=mariadb | m | MySQL につないで、SQL を実行する | r:-V --version | m:--print-defaults | v:-u --user -h --host -P --port -S --socket --protocol --default-character-set --defaults-file --defaults-extra-file --login-path -e --execute -D --database --bind-address --connect-timeout --defaults-group-suffix --delimiter --init-command --max-allowed-packet --prompt --select-limit --tee --tls-version --default-auth --compression-algorithms
mysqldump | r | MySQL のデータを、元に戻すための SQL として書き出す | c:-r --result-file=結果を {v} に書き込む | c:--delete-source-logs --delete-master-logs=書き出したあとで、元のサーバーの変更の記録（バイナリログ）を消す | c:-F --flush-logs=始める前に、サーバーのログを新しいファイルに切り替える | c:--log-error=警告とエラーを {v} に書き足す | c:-T --tab=テーブルごとに、作り方の .sql と中身の .txt を {v} に作る | v:-u --user -h --host -P --port -S --socket --protocol --default-character-set --defaults-file --defaults-extra-file --login-path -r --result-file -w --where --ignore-table --set-gtid-purged --bind-address --compatible --fields-terminated-by --fields-enclosed-by --fields-optionally-enclosed-by --fields-escaped-by --lines-terminated-by --ignore-error --log-error --max-allowed-packet -T --tab
redis-cli | m | Redis につないで、Redis のコマンドを実行する | c:--rdb=サーバーのデータを RDB 形式で取ってきて、{v} に書き込む | m:--scan --bigkeys --memkeys --hotkeys --stat --latency --latency-history | r:--version | +r:info get dump | +c:set copy | v:-h -p -a --pass --user -n --pattern -r -i -s -u --rdb --eval --cacert --cert --key --sni
valkey-cli | m | Valkey につないで、Valkey のコマンドを実行する | c:--rdb=サーバーのデータを RDB 形式で取ってきて、{v} に書き込む | m:--scan --bigkeys --memkeys --hotkeys --stat --latency --latency-history | r:--version | +r:info get dump | +c:set copy | v:-h -p -a --pass --user -n --pattern -r -i -s -u --rdb --eval --cacert --cert --key --sni --count
mysqladmin | m | MySQL のサーバーの状態を調べたり、止めたり、データベースを作ったりする | r:-V --version | v:-u --user -h --host -P --port -S --socket --protocol --default-character-set --defaults-file --defaults-extra-file --login-path -i --sleep -c --count
psql | m | PostgreSQL につないで、SQL を実行する | m:-l --list | r:-V --version | v:-h --host -p --port -U --username -d --dbname -c --command -f --file -o --output -v --set --variable -F --field-separator -R --record-separator -P --pset -L --log-file
pg_dump | r | PostgreSQL のデータベースを 1 つ、あとで戻せる形で書き出す | c:-f --file=結果を {v} に書き込む | v:-h --host -p --port -U --username -d --dbname -f --file -F --format -t --table -n --schema -N --exclude-schema -j --jobs --role -T --exclude-table --exclude-table-data -Z --compress -E --encoding
pg_dumpall | r | PostgreSQL のすべてのデータベースをユーザーなどの情報も含めて SQL として書き出す | c:-f --file=結果を {v} に書き込む | v:-h --host -p --port -U --username -f --file --exclude-database
pg_restore | r | pg_dump で書き出したファイル（SQL のテキストの形のほか）から、PostgreSQL のデータを戻す | c:-d --dbname=データベース {v} に戻す | c:-f --file=データベースに入れる代わりに、SQL として {v} に書き込む | v:-h --host -p --port -U --username -d --dbname -f --file -F --format -t --table -n --schema -N --exclude-schema -j --jobs --role -L --use-list -I --index
createdb | c | PostgreSQL のデータベースを作る | r:-V --version | v:-h --host -p --port -U --username -O --owner -E --encoding -T --template -l --locale
dropdb | c | PostgreSQL のデータベースを中のデータごと消す | r:-V --version | v:-h --host -p --port -U --username
pg_isready | r | PostgreSQL が接続を受け付けているかを調べる | v:-h --host -p --port -d --dbname -U --username -t --timeout
sqlite3 | m | SQLite のデータベース（1 つのファイル）を開いて、SQL を実行する | m:-readonly | r:-version | v:-separator -cmd -nullvalue -init
exp=expdp | c | Oracle Database のデータをファイルに書き出す
imp=impdp | c | ファイルに書き出したデータを Oracle Database に入れる
sqlldr | c | ファイルのデータを Oracle Database のテーブルにまとめて入れる（SQL*Loader）
sqlplus | m | Oracle Database につないで、SQL を実行する（SQL*Plus） | r:-V -v -VERSION -version -H -h -HELP -help | v:-M -m -MARKUP -markup -R -r -RESTRICT -restrict -C -c -COMPATIBILITY -compatibility
mongosh=mongo | m | MongoDB につないで、JavaScript の形のコマンドを実行する | r:--version | v:--host --port -u --username --authenticationDatabase --authenticationMechanism --eval -f --file --tlsCAFile --tlsCertificateKeyFile
mongodump | c | MongoDB のデータを、あとで戻せる形で書き出す | r:--version | v:--host -h --port -u --username --authenticationDatabase --authenticationMechanism --uri --config -d --db -c --collection -j --numParallelCollections -o --out -q --query --excludeCollection
mongoexport | r | MongoDB のコレクションの中身を、JSON や CSV で書き出す | c:-o --out={v} に書き出す（指定しないと標準出力） | v:--host -h --port -u --username --authenticationDatabase --authenticationMechanism --uri --config -d --db -c --collection -o --out -q --query -f --fields --type --queryFile --fieldFile --jsonFormat --sort --limit --skip
mongoimport | c | JSON や CSV のファイルの中身を、MongoDB のコレクションに入れる | r:--version | v:--host -h --port -u --username --authenticationDatabase --authenticationMechanism --uri --config -d --db -c --collection --file --type -f --fields --fieldFile --mode --upsertFields -j --numInsertionWorkers
mongorestore | c | mongodump で書き出したデータを MongoDB に戻す | r:--version --dryRun | v:--host -h --port -u --username --authenticationDatabase --authenticationMechanism --uri --config -d --db -c --collection -j --numParallelCollections --nsInclude --nsExclude --nsFrom --nsTo --dir
mysqlimport | c | ファイルのデータを MySQL のテーブルに入れる（ファイルの名前がテーブルの名前になる） | v:-u --user -h --host -P --port -S --socket --protocol --default-character-set --defaults-file --defaults-extra-file --login-path --fields-terminated-by --ignore-lines -c --columns
mysqlbinlog | r | MySQL の変更の記録（バイナリログ）を、読める形で表示する | c:-r --result-file=結果を {v} に書き込む | v:--start-datetime --stop-datetime -d --database -j --start-position --stop-position --base64-output -r --result-file -h --host -u --user
mysqlcheck | r | MySQL のテーブルを調べる。または、直す | c:-a --analyze=速く探すための統計を取り直す | c:-o --optimize=すき間を詰める | c:-r --repair=直す | t:-c --check=壊れていないかを調べる（書かなくても同じ） | v:-u --user -h --host -P --port -S --socket --protocol --default-character-set --defaults-file --defaults-extra-file --login-path
redis-server | c | Redis のサーバーを動かす | r:-v --version | v:--port --daemonize --requirepass --maxmemory
redis-benchmark | c | Redis の速さを測る（つないだサーバーにデータを書き込む） | v:-h -p -c -n -t -d -a -P
lsnrctl | m | Oracle Database の接続を受け付ける部分（リスナー）を、動かしたり、止めたり、状態を調べたりする | +r:status show version services | +c:start stop reload
tnsping | r | Oracle Database のリスナーに届くかを調べる
java | m | Java のプログラムを動かす | r:-version --version | v:-jar -cp -classpath --class-path -Xmx -Xms -D -XX: -Xss -Xmn -Xlog: -javaagent: -agentlib: -verbose: -m --module -p --module-path --add-opens
jps | r | 動いている Java のプログラムの一覧をプロセスの番号と一緒に表示する
jstack | r | 動いている Java のすべてのスレッドが今どこを実行しているか（スレッドダンプ）を表示する
jmap | r | 動いている Java の、ヒープ（メモリの中のデータ）を調べる | c:-dump:=ヒープの中身をファイルに書き出す（{v}） | v:-dump: -histo:
jstat | r | 動いている Java の、ガベージコレクションなどの統計を表示する | v:-h
jinfo | r | 動いている Java の設定を表示する。または、変える | m:-flag | v:-flag
jcmd | rrm | 動いている Java に命令を送って、スレッドやメモリの状態を調べる | m:-f | v:-f
mvn | m | Maven で、Java のプログラムを作る（ビルドする） | r:-v --version | +c:install clean | v:-D --define -P --activate-profiles -pl --projects -f --file -s --settings -T --threads -rf --resume-from
npm | rmm | Node.js のパッケージを入れたり、package.json に書いたコマンドを動かしたりする | v:-C --prefix --registry --userconfig --cache --loglevel
 install=i,add | c | パッケージを入れる（名前を書かないと、package.json に書いてあるものをすべて入れる） | r:--dry-run | v:--omit -w --workspace
 ci | c | package-lock.json に書いてあるとおりの版で、パッケージをすべて入れ直す | r:--dry-run | v:--omit -w --workspace
 uninstall=remove,rm,un | c | パッケージを消す | r:--dry-run | v:-w --workspace
 update=up,upgrade | c | パッケージを package.json の範囲でいちばん新しい版にする | r:--dry-run | v:-w --workspace
 run=run-script | rmm | package.json に書いてあるスクリプトを動かす | v:-w --workspace
 start | m | package.json の start のスクリプトを動かす
 test=t | m | package.json の test のスクリプトを動かす
 list=ls | r | 入っているパッケージの一覧を表示する | v:--depth
 outdated | r | 新しい版が出ているパッケージを表示する
 audit | rmm | 入っているパッケージに、既知の脆弱性がないかを調べる | cmm:--fix | +r:version | v:--omit --audit-level
 init=create | c | package.json を作る
 exec=x | m | パッケージのコマンドを動かす（なければ取ってくる） | v:-c --call --package
 link=ln | c | 手元で作っているパッケージを、ほかから使えるようにつなげる
 publish | c | 今いるフォルダーのパッケージを、誰でも使えるように公開する | r:--dry-run | v:--access --tag --otp
 unpublish | c | 公開したパッケージを取り下げる | r:--dry-run
 pack | c | 公開するときと同じ形のファイル（.tgz）にまとめる | r:--dry-run | v:--pack-destination
 version | rcc | package.json の版を上げて、コミットとタグを作る | v:-m --message
 config=c | rmm | npm の設定を表示する。または、変える | +r:list ls get version | +c:delete set | v:--location
 cache | cmm | npm のキャッシュ（取ってきて残しているファイル）を、確かめたり、消したりする | +r:ls version | +c:add clean
 prune | c | package.json に書いていないパッケージを消す | r:--dry-run | v:--omit
 dedupe=ddp | c | 重なって入っているパッケージをまとめる | r:--dry-run
 rebuild=rb | c | 入っているパッケージの、ビルドが必要な部分を作り直す
 search | r | 公開されているパッケージを探す
 explain=why | r | パッケージが、どうして入っているのかを表示する
 root | r | パッケージが入る場所（node_modules）を表示する
 prefix | r | package.json のあるフォルダーを表示する
 login=adduser | c | npm の公開先にログインする | v:--registry
 logout | c | npm の公開先からログアウトする | v:--registry
 whoami | r | ログインしている npm のユーザー名を表示する
 fund | r | 入っているパッケージの、寄付の受け付け先を表示する
 doctor | r | npm が正しく使える状態かを調べる
 ping | r | npm の公開先につながるかを調べる
 stop | m | package.json の stop のスクリプトを動かす
 restart | m | package.json の stop、restart、start のスクリプトを順に動かす
 help | r | npm の使い方を表示する
 view=info,show | r | 公開されているパッケージの情報を表示する
 dist-tag | rmm | 公開したパッケージの版に付けるタグ（latest など）を、調べたり、付けたり、外したりする | +r:list ls version | +c:remove rm add set
 owner | rmm | パッケージを公開できる人を、調べたり、加えたり、外したりする | +r:list ls version | +c:remove rm add
 deprecate | c | 公開した版に、もう使わないでほしいという案内を付ける
 pkg | cmm | package.json の値を調べる。または、変える | +r:get version | +c:delete set
 get | r | 設定の値を表示する
 set | c | 設定の値を変える
 diff | r | パッケージの版どうしの違いを表示する | v:--diff
 query | r | 条件に合う、入れたパッケージを表示する
npx | m | Node.js のパッケージのコマンドを動かす（入っていなければ、取ってきて動かす） | v:-p --package -c --call
node=nodejs | m | Node.js で JavaScript を動かす | t:-c --check=動かさずに、書き方の誤りだけを調べる | r:-v --version -c --check | v:-e --eval -p --print -r --require --max-old-space-size
svn | rmm | Subversion（SVN）で、ファイルの変更を記録し、サーバーとやり取りする | v:--username --password --trust-server-cert-failures --config-dir --config-option
 log | r | 変更の履歴を表示する | m:--diff-cmd | v:-r --revision --diff-cmd -l --limit --search -c --change
 diff=di | r | 変更の中身を表示する | m:--diff-cmd | v:-r --revision --diff-cmd -c --change --old --new -x --extensions
 blame=praise,annotate,ann | r | 行ごとに、最後に変えたリビジョンと人を表示する | v:-r --revision
 info | r | 作業している場所の URL や、リビジョンの番号を表示する | v:-r --revision --show-item
 status=stat,st | r | 変更したファイルの一覧を表示する
 update=up | c | サーバーの変更を手元に取り込む | v:-r --revision --diff3-cmd --accept --set-depth
 checkout=co | c | サーバーから、手元に一式を取ってくる | v:-r --revision --depth
 commit=ci | c | 手元の変更をサーバーに送って記録する | v:-m --message -F --file --editor-cmd
 add | c | ファイルを管理の対象に加える（次の commit で送られる） | v:--depth
 delete=del,remove,rm | c | ファイルを消して、管理の対象からも外す | v:-m --message -F --file --editor-cmd
 revert | c | 手元の変更を捨てて、取ってきたときの状態に戻す
 cat | r | サーバーにあるファイルの中身を表示する | v:-r --revision
 list=ls | r | サーバーにあるファイルの一覧を表示する | v:-r --revision
 switch=sw | c | 手元の作業を別のブランチの URL に切り替える | v:-r --revision --diff3-cmd
 merge | c | 別のブランチの変更を手元に取り込む | r:--dry-run | v:-r --revision --diff3-cmd -c --change --accept
 resolve | c | ぶつかった所を直したことにする | v:--accept
 copy=cp | c | コピーする（ブランチやタグを作るときにも使う） | v:-r --revision -m --message -F --file --editor-cmd
 move=mv,rename,ren | c | 移動する。名前も変えられる | v:-m --message -F --file --editor-cmd
 export | c | 管理用の情報を付けずに、一式を書き出す | v:-r --revision
 cleanup | c | 途中で止まった操作の後始末をして、ロックを外す
 propset=pset,ps | c | ファイルやフォルダーに、設定（属性）を付ける | v:-F --file -r --revision
 propget=pget,pg | r | 属性の値を表示する | v:-r --revision
 proplist=plist,pl | r | 付いている属性の一覧を表示する
 propdel=pdel,pd | c | 属性を消す
 propedit=pedit,pe | c | 属性の値をエディターで編集する | v:-m --message -F --file --editor-cmd
 import | c | 手元のファイル一式をリポジトリに初めて入れる | v:-m --message -F --file --editor-cmd
 mkdir | c | 記録するフォルダーを作る | v:-m --message -F --file --editor-cmd
 lock | c | ほかの人が変えられないように、ファイルにロックをかける | v:-m --message
 unlock | c | ファイルのロックを外す
 relocate | c | リポジトリの URL が変わったときに、手元の記録を新しい URL に直す
 changelist=cl | c | 変えたファイルに、変更リスト（まとめてコミットするためのグループ）の名前を付ける
 upgrade | c | 手元の記録を新しい形に直す
 patch | c | パッチのファイルの変更を手元のファイルに加える | r:--dry-run | v:--strip
 mergeinfo | r | どのリビジョンがマージしてあるかを表示する | v:--show-revs
 help | r | 使い方を表示する
kubectl | rmm | Kubernetes（コンテナをまとめて動かす仕組み）の状態を調べたり、設定を変えたりする | v:-n --namespace --context --kubeconfig --cluster --user --as -s --server --request-timeout --token
 get | r | Pod やサービスなどの一覧を表示する | v:-o --output -l --selector --sort-by --field-selector -L --label-columns -f --filename
 describe | r | Pod などの詳しい状態と、起きたこと（イベント）を表示する | v:-l --selector -f --filename
 logs | r | コンテナが出力したログを表示する | v:--tail -c --container --since --since-time -l --selector
 exec | m | 動いているコンテナの中で、コマンドを実行する | v:-c --container
 apply | c | 設定ファイルのとおりに、作ったり変えたりする | r:--dry-run | v:-f --filename -k --kustomize -o --output -l --selector
 create | c | 新しいもの（Pod など）を作る | r:--dry-run | v:-f --filename -o --output --image --from-literal --from-file --from-env-file --docker-server --docker-username --docker-password --cert --key --tcp --schedule --replicas
 delete | c | Kubernetes にあるものを消す | r:--dry-run | v:-f --filename -k --kustomize -l --selector --grace-period -o --output
 edit | c | 今の設定をエディターで開いて変える | v:-f --filename
 scale | c | 動かす数を変える | r:--dry-run | v:--replicas --current-replicas -l --selector -f --filename -o --output
 rollout | rmm | デプロイの進み具合を見たり、やり直したりする
  status | r | 入れ替えの進み具合を終わるまで表示する | v:--timeout
  restart | c | Pod を順に作り直す | v:-l --selector -f --filename
  undo | c | 前の状態に戻す | r:--dry-run | v:--to-revision -o --output
  history | r | これまでの状態の一覧を表示する | v:--revision
  pause | c | 入れ替えを一時的に止める
  resume | c | 止めた入れ替えを再開する
 port-forward | m | 手元のポートを Pod やサービスのポートにつなぐ | v:--address
 cp | c | コンテナと手元の間で、ファイルをコピーする | v:-c --container
 top | rmm | CPU とメモリの使用量を表示する
  pod=pods,po | r | Pod ごとの CPU とメモリの使用量を表示する | v:-l --selector --sort-by
  node=nodes,no | r | ノード（パソコン）ごとの CPU とメモリの使用量を表示する | v:--sort-by
 config | rmm | 接続先の設定を、調べたり、切り替えたり、変えたりする
  view | r | 接続先の設定を表示する | v:-o --output
  current-context | r | 今使っている接続先の名前を表示する
  get-contexts | r | 接続先の一覧を表示する | v:-o --output
  use-context=use | c | 接続先を切り替える
  set-context | c | 接続先の設定を変える
  get-clusters | r | 設定に書いてあるクラスターの一覧を表示する
  get-users | r | 設定に書いてあるユーザーの一覧を表示する
  set | c | 設定の値を変える
  unset | c | 設定の値を消す
  rename-context | c | 接続先の設定の名前を変える
  delete-context | c | 接続先の設定を消す
  delete-cluster | c | 設定から、クラスターの情報を消す
  delete-user | c | 設定から、ユーザーの情報を消す
  set-cluster | c | 設定に、クラスターの情報を書き込む | v:--server --certificate-authority
  set-credentials | c | 設定に、ユーザーの情報を書き込む | v:--token --client-certificate --client-key
 explain | r | 設定ファイルに書ける項目の説明を表示する
 events | r | 起きたこと（イベント）の一覧を表示する | v:--types --for
 set | rmm | 設定の一部を変える
  image | c | 使うイメージを変える | r:--dry-run | v:-o --output
  env | c | 環境変数を変える | r:--list --dry-run | v:--from -o --output
  resources | c | 使える CPU やメモリの量を変える | r:--dry-run | v:--limits --requests -o --output
 run | c | イメージから Pod を 1 つ作って動かす | r:--dry-run | v:--image --restart --env -o --output
 expose | c | Pod などをサービスとしてつなげるようにする | r:--dry-run | v:--port --target-port --type --name -f --filename -o --output
 label | c | ラベルを付ける。または、外す（名前のあとに - ） | r:--dry-run | v:-l --selector -o --output
 annotate | c | 注釈を付ける。または、外す（名前のあとに - ） | r:--dry-run | v:-l --selector -o --output
 patch | c | 設定の一部を書き換える | r:--dry-run | v:-p --patch --patch-file --type -f --filename -o --output
 cordon | c | パソコン（ノード）に、新しい Pod を置かないようにする
 uncordon | c | パソコン（ノード）に、また Pod を置けるようにする
 drain | c | パソコン（ノード）から、動いている Pod をほかへ移す | r:--dry-run | v:--grace-period --timeout
 taint | c | パソコン（ノード）に、置いてよい Pod を選ぶ条件（taint）を付ける | r:--dry-run | v:-l --selector -o --output
 wait | r | 決めた状態になるまで待つ | v:--for --timeout -l --selector -f --filename
 autoscale | c | 忙しさに合わせて、動かす数を自動で変えるようにする | r:--dry-run | v:--min --max --cpu-percent -f --filename -o --output
 auth | rmm | 自分に何をする権限があるかなどを調べる
  can-i | r | 自分に、その操作の権限があるかを調べる | v:--as
  whoami | r | 今のユーザーを表示する
 diff | r | 設定ファイルと、今動いている状態の違いを表示する | v:-f --filename -k --kustomize
 cluster-info | r | クラスターの場所を表示する
 api-resources | r | 扱えるものの種類の一覧を表示する
 completion | r | Tab キーで続きを補うための設定を出力する
 version | r | 版を表示する | v:-o --output
 replace | c | 今あるものを、ファイルに書いた内容に置き換える | r:--dry-run | v:-f --filename -k --kustomize
 debug | c | 調べるためのコンテナを Pod に足すか、新しく作る | v:--image --target --copy-to
 proxy | r | 手元のパソコンから、Kubernetes の API を使えるようにする（Ctrl+C で終わる） | v:-p --port --address --accept-hosts
 attach | m | 動いているコンテナに、画面をつなぐ | v:-c --container
 api-versions | r | クラスターで使える API の版の一覧を表示する
 kustomize | r | kustomization.yaml から作った設定を表示する | c:-o --output={v} に書き込む | v:-o --output
 options | r | どのサブコマンドでも使えるオプションの一覧を表示する
 certificate | m | 証明書を出してほしいという要求（CSR）を、認めたり、断ったりする
  approve | c | 証明書の要求（CSR）を認める
  deny | c | 証明書の要求（CSR）を断る
 plugin | rmm | kubectl に足したコマンド（プラグイン）を調べる
  list | r | kubectl に足したコマンドの一覧を表示する
javac | c | Java のソースをコンパイルする | r:-version --version | v:-d -cp -classpath --class-path -encoding --release -source --source -target --target
jar | c | JAR のファイルを作る。または、中身を見る | r:-t --list | v:-f --file -m --manifest -e --main-class -C
keytool | c | Java で使う鍵と証明書のファイル（キーストア）を、作ったり、調べたり、変えたりする | r:-list -printcert | m:-exportcert -export -certreq | v:-keystore -alias -file -storepass -keypass -storetype -keyalg -keysize -validity -dname -sslserver
gradle | m | Gradle で、Java などのプログラムを作る（ビルドする） | r:-m --dry-run -v --version | +c:build clean | v:-x --exclude-task -p --project-dir -D --system-prop -P --project-prop --tests
gcc=cc,g++,c++,clang,clang++ | c | C や C++（g++、clang++）のソースをコンパイルする | m:-fsyntax-only -M -MM -dumpversion -dumpfullversion -dumpmachine -E | r:--version | v:-o -l -I -L -D -W -Wno- -U -f -fno- -fsanitize= -march= -mtune= -include -x -std=
python3=python | m | Python のプログラムを動かす | r:-V --version | v:-c -m
perl | m | Perl のプログラムを動かす | c:-i=ファイルを直接書き換える（.bak のように書くと、元のファイルを残す） | r:-c -v | v:-e -E
php | m | PHP のプログラムを動かす | r:-l -v --version -i -m --ini -s --syntax-highlight -w --strip --rf --rfunction --rc --rclass --re --rextension --ri --rextinfo | v:-r -S -t -d -b --bindpath -c --php-ini -f --file -B --process-begin -R --process-code -F --process-file -E --process-end -z --zend-extension --rf --rfunction --rc --rclass --re --rextension --ri --rextinfo
yarn | cmm | Node.js のパッケージを入れたり、package.json に書いたコマンドを動かしたりする（npm と同じ役目） | r:-v --version | +r:list info outdated | +c:remove add install upgrade init
ldd | r | プログラムが使う共有ライブラリの一覧と場所を表示する
sshd | c | SSH のサーバーを動かして、離れた所からの接続を受け付ける | m:-t -T -G | r:-V | v:-C -f -p -E -o -h -c -g -u
nginx | c | Web サーバー nginx を動かす。または、止めたり、設定を調べたりする | r:-t -T -v -V | v:-s -c -g -p
apachectl=apache2ctl,httpd | cmm | Web サーバー Apache を、動かしたり、止めたり、設定を調べたりする | rmm:-t -S -M -V | r:-v | +r:status version | +c:start stop restart | v:-k -f
aws-emulator | c | AWS の代わりになるもの（AWS Emulator）を、このパソコンの中で動かす | r:-h --help -v --version | v:-p --port -b --bind -t --telemetry -a --auth --idle-timeout
terraform=tofu | m | 設定のファイルのとおりに、クラウドなどの環境を作る | v:-chdir
 init | c | 使う部品（プロバイダーなど）を取ってきて、使えるようにする | v:-backend-config -input
 plan | r | 実際には変えずに、何が変わるかを表示する | c:-out=変える内容（プラン）を {v} に保存する（apply に渡せる） | c:-generate-config-out=取り込むものの設定を {v} に作る | v:-out -generate-config-out -var -var-file -target -replace -refresh -parallelism -lock -lock-timeout -input
 apply | c | 設定のファイルのとおりに、環境を変える | v:-var -var-file -target -replace -refresh -parallelism -lock -lock-timeout -input
 destroy | c | 作ったものをすべて消す | v:-var -var-file -target -replace -refresh -parallelism -lock -lock-timeout -input
 fmt | c | 設定のファイルの字下げなどをそろえる（ファイルを直接書き換える） | r:-check
 validate | r | 設定のファイルに誤りがないかを調べる
 show | r | 今の記録か、保存した計画の中身を表示する
 output | r | 出力として決めた値を表示する
 import | c | すでにあるものを Terraform で扱えるように記録に加える | v:-var -var-file -target -replace -refresh -parallelism -lock -lock-timeout -input
 state | m | 環境の記録（state）を、調べたり、書き換えたりする
  list | r | 記録にあるものの一覧を表示する
  show | r | 記録にあるものの詳しい情報を表示する
  mv | c | 記録の中での名前を変える
  rm | c | 記録から外す（実際のものは消えない）
  pull | r | 記録の中身を表示する
  push | c | 手元の記録を置き場所に書き込む
  replace-provider | c | 記録の中の、プロバイダーの名前を置き換える
 workspace | m | 環境（ワークスペース）を切り替える
  list | r | 環境の一覧を表示する
  show | r | 今の環境の名前を表示する
  select | c | 環境を切り替える
  new | c | 環境を作って切り替える
  delete | c | 環境を消す
 version | r | 版を表示する
 refresh | c | 記録（state）を、今の実際の状態に合わせる（今は apply -refresh-only を使う） | v:-target -var -var-file
 console | r | 式を打つと、結果を表示する画面を開く | v:-var -var-file
 graph | r | 設定に書いたもののつながりを、図にするための形式（DOT）で表示する | v:-type
 get | c | 設定で使っているモジュール（部品）を取ってくる
 taint | c | リソースに、次の apply で作り直す（taint）指定を付ける
 untaint | c | リソースから、作り直す（taint）指定を外す
 providers | rmm | 設定で使っているプロバイダー（AWS などを操作する部品）を表示する
  lock | c | プロバイダーの確認用の値を記録のファイルに書き込む | v:-platform
  schema | r | プロバイダーで書ける設定の一覧を表示する
  mirror | c | プロバイダーを手元のフォルダーに取ってくる
 force-unlock | c | ほかの人がロック（ほかの人が作業中という記録）を、無理に外す
 login | c | Terraform Cloud などにログインして、トークンを保存する
 logout | c | 保存したトークンを消す
 test | m | テストのファイルに書いた確認を動かす（実際にものを作って確かめ、終わったら消すこともある） | v:-filter
helm | m | Kubernetes に、アプリをまとめて入れる | v:-n --namespace --kube-context --kubeconfig
 install | c | アプリを入れる | r:--dry-run | v:-f --values --set --set-string --set-file --set-json --version --repo --timeout --description -o --output
 upgrade | c | 入れたアプリを新しくする | r:--dry-run | v:--history-max -f --values --set --set-string --set-file --set-json --version --repo --timeout --description -o --output
 uninstall=delete,del,un | c | 入れたアプリを消す | r:--dry-run
 rollback | c | アプリを前の状態に戻す | r:--dry-run | v:--timeout
 list=ls | r | 入れたアプリの一覧を表示する | v:-o --output
 status | r | 入れたアプリの様子を表示する
 history | r | 入れたり新しくしたりした記録を表示する
 template | r | 実際には入れずに、作られる設定のファイルを表示する | v:-f --values --set --set-string --set-file --set-json --version --repo -s --show-only
 lint | r | チャートに誤りがないかを調べる | v:-f --values
 repo | m | チャートを取ってくるリポジトリを、調べたり、加えたり、外したりする
  add | c | 場所を加える
  update | c | リポジトリから、チャートの一覧を取り直す
  list | r | チャートを取ってくるリポジトリの一覧を表示する
  remove | c | チャートを取ってくるリポジトリを外す
 search | m | チャートを探す
  repo | r | 加えてあるリポジトリから、チャートを探す
  hub | r | 公開されている一覧から探す
 version | r | 版を表示する
 get | rmm | 入れたリリースの情報を表示する
  values | r | 入れたときの設定の値を表示する | v:--revision -o --output
  manifest | r | 入れたときに作られた、Kubernetes の設定を表示する | v:--revision
  notes | r | 入れたあとに出る案内を、もう一度表示する
  hooks | r | 決まったときに動かすものの設定を表示する
  all | r | リリースの情報をすべて表示する
 show=inspect | rmm | チャート（アプリを入れるための設定をまとめたパッケージ）の情報を表示する
  values | r | チャートで決められる値の一覧を表示する | v:--version
  chart | r | チャートの名前や版などを表示する | v:--version
  readme | r | チャートの説明書を表示する | v:--version
  all | r | チャートの情報をすべて表示する | v:--version
 pull=fetch | c | チャートを手元に取ってくる | v:--version -d --destination
 create | c | 新しいチャートのひな形を作る
 package | c | チャートを 1 つのファイルにまとめる | v:-d --destination --version
 push | c | まとめたチャートをリポジトリに送る
 dependency=dep,dependencies | m | チャートが使っている、ほかのチャートを調べたり、取ってきたりする
  list=ls | r | 使っているチャートの一覧を表示する
  update=up | c | 使っているチャートを取ってきて、記録を新しくする
  build | c | 記録のとおりに、使っているチャートを取ってくる
 test | m | リリースに付いているテストを動かす
 env | r | helm が使う設定の場所などを表示する
gh | m | GitHub のプルリクエストや issue などを、調べたり、作ったり、変えたりする
 auth | m | GitHub にログインしたり、ログインの状態を調べたりする
  login | c | GitHub にログインする | v:-h --hostname
  status | r | ログインの状態を表示する
  logout | c | ログアウトする
  token | r | 使っているトークンを表示する
 repo | m | リポジトリを、調べたり、取ってきたり、作ったり、消したりする
  clone | c | リポジトリを手元にコピーする
  create | c | リポジトリを作る | v:--source -d --description -r --remote
  view | r | リポジトリの説明を表示する | v:--json -q --jq -t --template -b --branch
  list | r | リポジトリの一覧を表示する | v:-L --limit --json
  fork | c | リポジトリをフォークする（自分の GitHub にコピーを作る）
  delete | c | リポジトリを消す
  edit | c | リポジトリの設定を変える | v:-d --description --default-branch --visibility
  rename | c | リポジトリの名前を変える | v:-R --repo
  sync | c | フォークしたリポジトリなどを元のリポジトリに合わせて新しくする | v:-b --branch
  archive | c | リポジトリを読むだけの状態にする
 pr | m | プルリクエストを、調べたり、作ったり、マージしたりする
  create | c | プルリクエストを作る | v:-B --base -H --head -r --reviewer -t --title -b --body -F --body-file -l --label -a --assignee -m --milestone -p --project -R --repo
  list | r | プルリクエストの一覧を表示する | v:-s --state -L --limit -l --label -A --author -a --assignee -S --search -B --base -H --head --json -q --jq -t --template -R --repo
  view | r | プルリクエストの内容を表示する | v:--json -q --jq -t --template -R --repo
  diff | r | プルリクエストで変わる所を表示する | v:-R --repo
  checkout | c | プルリクエストのブランチに、手元を切り替える | v:-b --branch -R --repo
  checks | r | プルリクエストの自動の確認（CI）の結果を表示する | v:-R --repo
  merge | c | プルリクエストを取り込む | v:-R --repo
  review | c | プルリクエストに、確認の結果を付ける | v:-b --body -R --repo
  comment | c | プルリクエストにコメントを付ける | v:-b --body -F --body-file -R --repo
  close | c | プルリクエストを取り込まずに閉じる | v:-R --repo
  status | r | 自分に関係するプルリクエストの様子を表示する
  edit | c | プルリクエストの題名や説明などを変える | v:-t --title -b --body --add-label --add-reviewer -B --base
  ready | c | 下書きのプルリクエストを、確認してもらえる状態にする
  reopen | c | 閉じたプルリクエストを、もう一度開く
 issue | m | Issue（課題）を、調べたり、作ったり、閉じたりする
  create | c | 課題を作る | v:-t --title -b --body -F --body-file -l --label -a --assignee -m --milestone -p --project -R --repo
  list | r | 課題の一覧を表示する | v:-s --state -L --limit -l --label -A --author -a --assignee -S --search --json -q --jq -t --template -R --repo
  view | r | 課題の内容を表示する | v:--json -q --jq -t --template -R --repo
  close | c | 課題を閉じる | v:-c --comment -R --repo
  comment | c | 課題にコメントを付ける | v:-b --body -F --body-file -R --repo
  edit | c | Issue の題名や説明などを変える | v:-t --title -b --body --add-label --add-assignee
  reopen | c | 閉じた Issue を、もう一度開く
  delete | c | Issue を消す
  status | r | 自分に関係のある Issue を表示する
 run | m | ワークフロー（GitHub Actions の自動の処理）の実行を、調べたり、やり直したり、止めたりする
  list | r | ワークフローの実行の一覧を表示する | v:-L --limit -w --workflow -b --branch -s --status --json -q --jq -t --template -R --repo
  view | r | ワークフローの結果を表示する | v:-j --job --json -q --jq -t --template -R --repo
  watch | r | ワークフローが終わるまで、様子を表示し続ける | v:-i --interval -R --repo
  rerun | c | ワークフローをもう 1 回動かす | v:-R --repo
  cancel | c | ワークフローを途中で止める | v:-R --repo
  download | c | ワークフローで作ったファイルを取ってくる | v:-n --name -D --dir -R --repo
 workflow | m | ワークフロー（自動の処理）の一覧を調べたり、動かしたりする
  list | r | 設定の一覧を表示する | v:-R --repo
  run | c | ワークフローを手動で始める | v:-r --ref -f --raw-field -R --repo
 release | m | リリース（配る版）を、調べたり、作ったり、取ってきたりする
  create | c | 配る版を作る | v:-t --title -n --notes -F --notes-file --target -R --repo
  list | r | 配る版の一覧を表示する | v:-R --repo
  view | r | 配る版の内容を表示する | v:-R --repo
  download | c | 配っているファイルを取ってくる | v:-p --pattern -D --dir -R --repo
  edit | c | リリースの説明などを変える
  upload | c | リリースに、ファイルを付ける
  delete | c | リリースを消す
 api | r | GitHub の API を直接使う | c:-f --raw-field=文字の値 {v} を送る | c:-F --field=値 {v} を送る（数や true はその種類として送る） | c:--input=送る中身を {v} から読む | m:-X --method | v:-X --method -f --raw-field -F --field -H --header -q --jq --input
 browse | r | リポジトリをブラウザで開く | v:-R --repo
 status | r | 自分に関係のある Issue やプルリクエストなどを表示する
 secret | m | GitHub Actions で使うシークレット（隠しておく値）を、調べたり、決めたり、消したりする
  list=ls | r | 隠しておく値の、名前の一覧を表示する
  set | c | 隠しておく値を保存する | v:-b --body -e --env -R --repo
  delete=remove | c | 隠しておく値を消す
 variable | m | GitHub Actions で使う変数を、調べたり、決めたり、消したりする
  list=ls | r | 値の一覧を表示する
  set | c | 値を保存する | v:-b --body
  delete=remove | c | 値を消す
 gist | m | Gist（短いメモやコードの置き場所）を、調べたり、作ったり、変えたりする
  create=new | c | Gist を作る | v:-d --desc
  list=ls | r | 自分の Gist の一覧を表示する
  view | r | Gist の中身を表示する
  edit | c | Gist を編集する
  delete | c | Gist を消す
pidof | r | 名前からプロセスの番号を調べる | v:-o
renice | c | 動いているプロセスの優先度を変える | v:-n --priority --relative
pmap | r | プロセスのメモリの使い方を領域ごとに表示する
pwdx | r | プロセスが作業しているフォルダーを表示する
htop | r | CPU やメモリの使用量をプロセスごとに見る（top より見やすく、矢印キーで操作できる。q で終わる） | v:-p --pid -s --sort-key -d --delay
iostat | r | CPU の使用率と、ディスクの読み書きの量を表示する
mpstat | r | CPU の使用率を詳しく表示する | v:-P -I
sar | r | パソコンの動き（CPU、メモリ、通信など）の記録を表示する | c:-o=記録を {v} に書き込む | v:-n -f -s -e -P -o
pidstat | r | プロセスごとの CPU やメモリ、読み書きの量を表示する | v:-p -C
iotop | r | ディスクの読み書きが多いプロセスを、表示を更新しながら見る | v:-n --iter -d --delay -p --pid -u --user
setsid | rnn | 端末から切り離して、コマンドを実行する
taskset | mmn | コマンドやプロセスを、決まった番号の CPU だけで動かす | rrc:-p --pid
ipcs | r | プロセスどうしで共有しているメモリなどの一覧を表示する
lslocks | r | ファイルのロックの一覧と、持っているプロセスを表示する | v:-p --pid -o --output
lscpu | r | CPU の種類と数を表示する
lspci | r | つながっている PCI の機器（グラフィックやネットワークの部品など）の一覧を表示する | v:-s
lsusb | r | つながっている USB の機器の一覧を表示する | v:-s -d
lsmod | r | 読み込まれているカーネルモジュール（OS の部品）の一覧を表示する
modprobe | c | カーネルモジュール（OS の部品）を、必要なほかの部品も含めて読み込む。または、外す | r:-n --dry-run --show
dmidecode | r | パソコンの機種やシリアル番号、メモリの構成を表示する | v:-t --type -s --string
sysctl | rmm | カーネル（OS の中心）の設定を表示する。または、変える | c:-p --load=ファイルに書いた設定を読み込む（指定しないと /etc/sysctl.conf） | c:--system=決まった場所にある設定のファイルをすべて読み込む | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export
getconf | r | システムの決まった値（1 ページの大きさや CPU の数など）を表示する
locale | r | 言語と地域の設定（LANG など）を表示する
lsb_release | r | Linux の種類（Ubuntu など）と版を表示する
systemd-analyze | rmm | パソコンの起動にかかった時間を調べる
 time | r | パソコンの起動にかかった時間を表示する
 blame | r | 起動に時間がかかったサービスを長い順に表示する
 critical-chain | r | 起動を待たせていたサービスのつながりを表示する
 calendar | r | タイマーの日時の書き方を解釈して、次に動く日時を表示する | v:--iterations
 verify | r | サービスの設定ファイルの誤りを調べる
 security | r | サービスの守りの強さを調べる
 plot | r | 起動のときに、何がいつ動いたかを図（SVG）で出力する
 dot | r | サービスのつながりを、図にするための形式で出力する
 dump | r | サービスなどの状態を、すべて詳しく表示する
 unit-paths | r | サービスの設定ファイルを探す場所の一覧を表示する
 unit-files | r | サービスの設定ファイルの一覧を表示する
 cat-config | r | 設定ファイルの中身を、足した分も合わせて表示する
 timestamp | r | 日時の書き方を解釈して、ほかの形式でも表示する
 timespan | r | 時間の長さの書き方を解釈して、ほかの形式でも表示する
 condition | r | 設定ファイルに書く条件が、今のパソコンで成り立つかを調べる
 exit-status | r | 終了コードの意味の一覧を表示する
 syscall-filter | r | サービスに許すシステムコール（OS に頼む処理）のグループの一覧を表示する
timedatectl | rmm | 日時、タイムゾーン、時刻合わせの設定を表示する。または、変える
 status | r | 日時とタイムゾーンの設定を表示する
 show | r | 日時の設定を項目ごとに表示する
 list-timezones | r | 使えるタイムゾーンの一覧を表示する
 set-timezone | c | タイムゾーンを変える
 set-time | c | 日時を変える
 set-ntp | c | 時刻の自動合わせを入れるか切る
 timesync-status | r | 時刻合わせの状態を表示する
loginctl | rmm | ログインしている人の情報（セッション）を表示する。または、セッションを終わらせるなどの操作をする
 list-sessions | r | ログインの一覧を表示する
 list-users | r | ログインしているユーザーの一覧を表示する
 session-status | r | ログインの詳しい状態を表示する
 show-session | r | ログインの情報を項目ごとに表示する
 show-user | r | ユーザーの情報を項目ごとに表示する
 enable-linger | c | ログアウトしていても、ユーザーのサービスが動くようにする
 disable-linger | c | ログアウトしたら、ユーザーのサービスを終わらせるようにする
 terminate-session | c | ログインを終わらせる
 terminate-user | c | ユーザーのログインをすべて終わらせる
localectl | rmm | 言語とキーボードの設定を表示する。または、変える
 status | r | 言語とキーボードの設定を表示する
 list-locales | r | 使える言語の設定の一覧を表示する
 set-locale | c | 言語の設定を変える
 list-keymaps | r | キーボードの配列の一覧を表示する
 set-keymap | c | キーボードの配列を変える
logrotate | c | ログのファイルを、決めた間隔や大きさで切り替える | r:-d --debug | v:-s --state
atq | r | at で入れた予定の一覧を表示する | v:-q
atrm | c | at で入れた予定を消す
chkconfig | rrc | パソコンの起動のときに、どのサービスを自動で起動するかを変える。または、調べる（古いコマンド。今は systemctl を使う） | c:--add=サービスを管理の対象に加える | c:--del=サービスを管理の対象から外す | r:--list | v:--level
runlevel | r | パソコンのランレベル（通常の起動、保守用の起動などの状態）を表示する（古いコマンド）
mtr | r | 相手までの経路と、途中の遅れや失われた割合を調べ続ける（q で終わる） | v:-c --report-cycles -P --port -i --interval -F --filename --displaymode -o --order -y --ipinfo -s --psize -B --bitpattern -G --gracetime -Q --tos -I --interface -a --address -f --first-ttl -m --max-ttl -U --max-unknown -L --localport -Z --timeout -M --mark
arp | r | 同じネットワークの機器の、IP アドレスと MAC アドレスの対応を表示する（古いコマンド。今は ip neigh を使う） | c:-d --delete=対応を消す | c:-s --set=対応を手で加える（IP アドレスのあとに MAC アドレスを書く） | v:-i --device
nmap | r | 相手のパソコンで開いているポートを調べる（許可のある相手だけに使う） | c:-oN=結果を {v} にも書き込む | c:-oX=結果を XML で {v} にも書き込む | c:--script-updatedb=確認用のスクリプトの一覧を新しくする | c:-oG=結果を grep で探しやすい形で {v} に書き込む | c:-oA=結果を 3 つの形式で、{v} で始まる名前のファイルに書き込む | c:--resume=途中で止まったものを、結果のファイル {v} から続ける | v:-p -oN -oX -iL --exclude --excludefile --script --script-args --dns-servers --top-ports --version-intensity --max-retries --host-timeout --scan-delay --min-rate --max-rate -e -S -g --source-port -oG -oA --resume
ethtool | r | ネットワークインターフェース（通信の出入り口になる機器）の速さや、つながっているかを表示する | c:-K --features --offload=機器に任せる処理を変える（tso off なら、送るデータを分ける処理を任せない） | c:-s --change=速さなどの設定を変える（speed 100 duplex full なら、100 Mbps の全二重） | c:-A --pause=流れを一時止める仕組み（フロー制御）の設定を変える | c:-C --coalesce=割り込みをまとめる設定を変える | c:-G --set-ring=送り待ちと受け取り待ちをためる場所の大きさを変える | c:-L --set-channels=送り受けの列の数を変える | c:-E --change-eeprom=機器に書き込まれているデータ（EEPROM）を書き換える | c:-N -U --config-nfc --config-ntuple=受け取ったデータを振り分ける決まりを変える | c:-X --set-rxfh-indir --rxfh=受け取ったデータを、どの列に分けるかの表を変える | c:-f --flash=機器の中のソフトウェア（ファームウェア）を書き換える | c:-r --negotiate=つなぐ速さを、相手と決め直す（少しの間、通信が切れる） | c:--set-eee=電力を抑える仕組み（EEE）の設定を変える | c:--set-priv-flags=ドライバーだけの設定を変える | c:--set-fec=誤りを直す仕組み（FEC）の設定を変える | c:--reset=機器の決めた部分を、初めの状態に戻す | m:-t --test -Q --per-queue
nmcli | rmm | NetworkManager で、ネットワークの設定を表示する。または、変える | v:-f --fields
 general=g | rmm | 全体の状態を表示する | +r:status version log
 networking=n | rmm | ネットワーク全体を使えるかを表示する。または、使えるようにするか止める | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export
 radio=r | rmm | 無線の状態を表示する。または、入れるか切る | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export
 connection=con,c | rmm | 接続の設定を表示する。または、変える
  show=s | r | 接続の設定の一覧を表示する
  up | c | 接続を始める
  down | c | 接続を切る
  modify=mod | c | 接続の設定を変える
  add | c | 接続の設定を作る
  delete=del | c | 接続の設定を消す
  reload | c | 設定のファイルを読み直す
  load | c | 設定のファイルを読み込む
  edit | c | 接続の設定を、対話しながら変える
  clone | c | 接続の設定を複製する
  monitor | r | 接続の変化を表示し続ける
  import | c | VPN などの設定のファイルを取り込む
  export | rrc | VPN などの接続の設定を、ファイルに書き出す
 device=dev,d | rmm | ネットワークインターフェースの状態を表示する。または、操作する
  status=s | r | ネットワークインターフェースの一覧と状態を表示する
  show | r | ネットワークインターフェースの詳しい情報を表示する
  connect | c | インターフェースを使い始める
  disconnect | c | インターフェースを切る
  reapply | c | 変えた設定を、つないだまま反映する
  modify | c | 今の接続の設定を、保存せずに変える
  delete | c | 仮のインターフェース（ブリッジなど）を消す
  set | c | インターフェースを NetworkManager で扱うかなどを決める
  monitor | r | インターフェースの変化を表示し続ける
  wifi | rmm | 無線の接続先の一覧を表示する。または、つなぐ | +r:show list ls version
 monitor | r | NetworkManager の状態の変化を、表示し続ける
 agent | m | パスワードなどを聞かれたときに、この端末で答えられるようにする | +r:version
iperf3 | r | 2 台のパソコンの間の、通信の速さを測る | c:-I --pidfile=プロセスの番号を {v} に書き込む | c:--logfile=結果を {v} に書き込む | t:-R --reverse=相手から受け取る向きを測る | v:-c --client -p --port -t --time -P --parallel -b --bitrate -i --interval -f --format -I --pidfile -F --file -A --affinity -B --bind --bind-dev --logfile --idle-timeout --connect-timeout -n --bytes -k --blockcount -l --length --cport -w --window -M --set-mss -S --tos -O --omit -T --title -C --congestion
resolvectl | rmm | 名前の調べ方（DNS）の設定を表示する。または、名前を調べる
 status | r | 使っている DNS サーバーなどの設定を表示する
 query | r | 名前や IP アドレスを調べる
 flush-caches | c | 覚えている名前の結果を消す
 statistics | r | 調べた回数などの統計を表示する
 dns | rrc | インターフェースごとの DNS サーバーを表示する。または、変える
 domain | rrc | インターフェースごとの、短い名前に補うドメインを表示する。または、変える
 default-route | rrc | インターフェースを、ほかに当てはまらない名前を調べるのに使うかを表示する。または、変える
 llmnr | rrc | 近くのパソコンの名前を LLMNR で調べるかを表示する。または、変える
 mdns | rrc | 近くのパソコンの名前を mDNS（.local）で調べるかを表示する。または、変える
 dnssec | rrc | 答えの電子署名（DNSSEC）を確かめるかを表示する。または、変える
 dnsovertls | rrc | DNS の通信を暗号化するかを表示する。または、変える
 revert | c | インターフェースの DNS の設定を、初期状態に戻す
 reset-statistics | c | 調べた回数などの統計を 0 に戻す
 reset-server-features | c | DNS サーバーが何に対応しているかの記録を消して、調べ直す
 monitor | r | 名前を調べる様子を表示し続ける
getent | r | ユーザー、グループ、ホスト名などを、/etc のファイルや DNS など、システムの設定どおりの場所から調べて表示する | v:-s --service
socat | m | 2 つの接続先（ポート、ファイル、コマンドなど）をつないで、データを流す | v:-T
ab | r | Web サーバーに要求をたくさん送って、速さを測る | c:-p={v} の中身を POST で送る | v:-n -c -t -H -p -T -A -C -s
nft | cmm | パケットを通すか止めるかのルールを、調べたり変えたりする（iptables の新しい形） | t:-c --check=変えずに、書き方だけを調べる | rmm:-c --check | +r:list version describe | +c:set reset | v:-f --file
ssh-agent | c | SSH の鍵を覚えておくプログラムを動かす | v:-t
ssh-keyscan | r | 相手の SSH サーバーの公開鍵を集めて表示する（known_hosts に加えるときに使う） | v:-t -p -T -f
visudo | m | sudo の設定ファイル（/etc/sudoers）を、書き方を確かめながら編集する | t:-c --check=編集せずに、書き方の誤りだけを調べる | r:-c --check | v:-f --file
users | r | ログインしているユーザーの名前を表示する
lastlog | r | ユーザーごとに、最後にログインした日時を表示する | v:-u --user -t --time -b --before
lastb | r | 失敗したログインの記録を新しい順に表示する | v:-n --limit
gpasswd | c | グループに入るユーザーを変える | v:-a --add -d --delete -A --administrators -M --members
newgrp | s | 今のグループを切り替えて、新しいシェルを動かす
chsh | c | ログインしたときに動くシェルを変える | v:-s --shell
chroot | mmn | 別のフォルダーをいちばん上（/）とみなして、コマンドを実行する | v:--userspec --groups
sestatus | r | SELinux（アクセスを厳しく制限する仕組み）の状態を詳しく表示する
restorecon | c | ファイルの SELinux ラベル（アクセスの制限に使う情報）を、決まった値に戻す | r:-n
chcon | c | ファイルの SELinux ラベル（アクセスの制限に使う情報）を変える | v:-t --type --reference -u --user
findmnt | r | マウントしているものの一覧を木の形で表示する | t:--verify=/etc/fstab の書き方の誤りを調べる | v:-t --types -T --target -o --output -d --direction -M --mountpoint -N --task -O --options -S --source -w --timeout -F --tab-file
pvs | r | LVM で使っているディスク（物理ボリューム）の一覧を表示する | v:-S --select -o --options --units
vgs | r | LVM のボリュームグループ（ディスクをまとめたもの）の一覧を表示する | v:-S --select -o --options --units
lvs | r | LVM の論理ボリューム（ボリュームグループから切り出した領域）の一覧を表示する | v:-S --select -o --options --units
pvcreate | c | ディスクを LVM で使えるようにする | r:-t --test
vgcreate | c | ディスクをまとめて、LVM のボリュームグループを作る | r:-t --test | v:-s --physicalextentsize
vgextend | c | LVM のボリュームグループ（ディスクをまとめたもの）に、ディスクを加える | r:-t --test
lvcreate | c | LVM のボリュームグループ（ディスクをまとめたもの）から、論理ボリューム（使う領域）を切り出す | r:-t --test | v:-L --size -l --extents -n --name
lvextend | c | LVM の論理ボリューム（切り出した領域）を広げる | r:-t --test | v:-L --size -l --extents
lvremove | c | LVM の論理ボリューム（切り出した領域）を中のデータごと消す | r:-t --test
resize2fs | c | ext4 などのファイルシステムの大きさを変える（大きさを書かないと、領域いっぱいに広げる） | r:-P
xfs_growfs | c | XFS のファイルシステムを広げる | r:-n | v:-D
tune2fs | c | ext4 などのファイルシステムの設定を表示する。または、変える | m:-l | v:-L -c -i -m -U -O -o -e -E -r -C -T -u -g
mdadm | c | ソフトウェア RAID（複数のディスクを 1 つにまとめたもの）を、作ったり、調べたりする | r:-D --detail -E --examine -Q --query -F --monitor --follow --wait-clean | v:-l --level -n --raid-devices -x --spare-devices
smartctl | r | ディスクの健康の状態を調べる | c:-t --test={v}を始める | c:-s --smart=健康を調べる仕組み（SMART）を {v} | c:-o --offlineauto=決まった間隔での検査を {v} | c:-S --saveauto=値を自動で保存することを {v} | v:-t --test -l --log -d --device -s --smart -o --offlineauto -S --saveauto
losetup | rcc | ファイルをディスクのように使えるようにする | c:-d --detach={v} を切り離す | c:-D --detach-all=使っているものをすべて切り離す | c:-c --set-capacity={v} の大きさを、ファイルに合わせて読み直す | r:-a --all -l --list -j --associated | v:-d --detach -j --associated -O --output -o --offset --sizelimit -c --set-capacity
partprobe | c | パーティションの変更を OS に知らせる | r:-d --dry-run
cryptsetup | cmm | ディスクを暗号化する。暗号化したディスクを、使えるように開いたり、閉じたりもする | +r:status version | +c:create remove | v:-d --key-file --token-id --key-description -S --key-slot --type -c --cipher -s --key-size -h --hash --header --label
chattr | c | ファイルの特別な属性を変える（i を付けると、管理者でも変えたり消したりできなくなる）
lsattr | r | ファイルの特別な属性を表示する
snap | rmm | snap 形式のソフトウェアを、入れたり、新しくしたり、消したりする
 find | r | ソフトウェアを探す
 info | r | ソフトウェアの情報を表示する
 install | c | ソフトウェアを入れる | v:--channel
 remove | c | ソフトウェアを消す
 refresh | c | ソフトウェアを新しくする | r:--list
 list | r | 入っているソフトウェアの一覧を表示する
 revert | c | 1 つ前の版に戻す
 services | r | 動かしているサービスの一覧を表示する
 connections | r | アプリが使える権限のつながりを表示する
 connect | c | アプリに、権限を使えるようにする
 disconnect | c | アプリから、権限を外す
 enable | c | 止めていたアプリを使えるようにする
 disable | c | アプリを消さずに、使えなくする
 start | c | アプリのサービスを起動する
 stop | c | アプリのサービスを止める
 restart | c | アプリのサービスを起動し直す
 logs | r | アプリのサービスのログを表示する | v:-n
 get | r | アプリの設定を表示する
 set | c | アプリの設定を変える
 changes | r | 最近行った変更の一覧を表示する
 version | r | snap の版を表示する
apk | rmm | Alpine Linux（小さいコンテナでよく使う）のパッケージを、入れたり、新しくしたり、消したりする
 add | c | パッケージを入れる | v:-t --virtual
 del | c | パッケージを消す
 update | c | パッケージの一覧を新しくする
 upgrade | c | 入っているパッケージを新しくする
 search | r | パッケージを探す
 info | r | 入っているパッケージの情報を表示する
pip=pip3 | rmm | Python のパッケージを、入れたり、調べたり、消したりする
 install | c | パッケージを入れる | m:--dry-run | v:-r --requirement -e --editable -t --target -i --index-url --cert --extra-index-url -f --find-links --proxy --timeout --root --src --log --exists-action
 uninstall | c | パッケージを消す | v:-r --requirement
 list | r | 入っているパッケージの一覧を表示する | v:--format
 freeze | r | 入っているパッケージを requirements.txt に書ける形で表示する
 show | r | パッケージの情報を表示する
 check | r | パッケージの組み合わせに問題がないかを調べる
 download | c | パッケージを入れずに、ファイルだけを取ってくる | v:-d --dest -r --requirement
 config | cmm | pip の設定を、調べたり、変えたりする | +r:list get version | +c:set
 cache | cmm | pip のキャッシュ（取ってきて残しているファイル）を、調べたり、消したりする | +r:list info version | +c:remove purge
 wheel | c | パッケージを、入れる前の形式（wheel）のファイルにする | v:-w --wheel-dir -r --requirement
 index | rmm | パッケージの公開されている版を調べる | +r:version
 hash | r | ファイルの確認用の値を表示する | v:-a --algorithm
 inspect | r | 入っているパッケージの詳しい情報を、JSON で表示する
update-alternatives=alternatives | c | 同じ役目のコマンドが複数あるとき（java など）、どれを使うかを決める | r:--display --list --query --get-selections | v:--config --display --list --set --install --auto --query --remove --remove-all --slave
dpkg-query | r | 入っているパッケージの情報を表示する（Debian、Ubuntu） | v:-f --showformat
add-apt-repository | c | パッケージの配布元（リポジトリ）を加える（Ubuntu）
flock | ssn | ロックを取ってから、コマンドを実行する（同じロックを使うほかのコマンドとは、同時に動かない。二重起動を防げる） | n:-c --command | v:-w --wait --timeout -c --command -E --conflict-exit-code
run-parts | m | フォルダーの中のスクリプトを名前の順にすべて実行する | t:--reverse=逆の順に実行する | r:--test --list | v:--regex -a --arg -u --umask
start-stop-daemon | c | デーモン（裏で動き続けるプログラム）を起動したり止めたりする（Debian 系の起動スクリプトで使う） | r:-T --status -t --test | v:-x --exec -p --pidfile -n --name -u --user -a --startas -c --chuid -d --chdir -s --signal -R --retry -N --nicelevel
ts | r | 受け取った行の先頭に、日時を付ける
sponge | rcc | 入力をすべて読み終わってから、ファイルに書き込む（読んでいるファイルにそのまま書き戻せる）
stdbuf | n | 出力をバッファにためずに流すようにして、コマンドを実行する | v:-i --input -o --output -e --error
inotifywait | r | ファイルが変わるのを待つ | c:-o --outfile=結果を {v} に書く | v:-e --event -t --timeout --format --timefmt --exclude --include -o --outfile
expect | m | パスワードなどを聞いてくる対話式のコマンドに、書いておいた答えを自動で入力する | v:-c -f
dialog=whiptail | r | 端末に、選んだり入力したりする画面を出す | v:--title --backtitle
autossh | m | SSH の接続を見張って、切れたらつなぎ直す | r:-V | v:-M
nsenter | mnn | 動いているプロセス（コンテナなど）と同じ環境の中で、コマンドを実行する | n:-m --mount -n --net -p --pid -u --uts -i --ipc -U --user -C --cgroup -r --root -w --wd | v:-t --target
systemd-run | mnn | コマンドを systemd のサービスとして実行する | v:-u --unit -p --property --on-calendar --on-active --on-boot --on-startup --on-unit-active --on-unit-inactive --uid --gid -E --setenv --working-directory --description
systemd-cgtop | r | サービスごとの、CPU とメモリの使用量を見る（q で終わる） | v:--order -n --iterations -d --delay --depth
coredumpctl | rmm | 異常終了したプロセスの記録（コアダンプ）を調べる | t:-r --reverse=新しいものから順に表示する | v:-S --since -U --until
 list | r | 異常終了の一覧を表示する
 info | r | 異常終了の詳しい情報を表示する
 dump | r | 記録（コアダンプ）の中身を取り出す | c:-o --output={v} に書き込む | v:-o --output
 debug=gdb | m | 記録をデバッガーで開いて調べる
supervisorctl | m | Supervisor で動かしているプログラムを、起動、停止、再起動したり、状態を調べたりする | v:-c --configuration -s --serverurl -u --username -p --password
 status | r | プログラムの状態を表示する
 start | c | プログラムを起動する
 stop | c | プログラムを止める
 restart | c | プログラムを起動し直す（設定のファイルは読み直さない）
 reread | r | 動いているものは変えずに、変わった設定を読んで、違いを表示する
 update | c | 変わった設定を読んで、関係するプログラムを起動し直す
 tail | r | プログラムのログの終わりを表示する
 reload | c | Supervisor を起動し直す
sendmail | c | 標準入力から受け取ったメールを送る（件名などのヘッダーも入力に書く） | v:-f -F
postqueue | r | Postfix で、送るのを待っているメールを調べる | c:-f=待っているメールをすぐに送り直す | c:-i=メール {v} をすぐに送り直す | c:-s={v} 宛てのメールをすぐに送り直す | v:-i -s
postsuper | c | Postfix で、送るのを待っているメールを消したり、止めたりする | v:-d -h -H -r
getcap | r | プログラムに付けた特別な権限を表示する
setcap | c | プログラムに、管理者の権限の一部だけを付ける | r:-v | v:-n
groupmod | c | グループの設定を変える | v:-n --new-name -g --gid
vipw=vigr | c | ユーザーやグループの一覧のファイルを、安全にエディターで開いて変える
getfattr | r | ファイルに付けた追加の属性を表示する | v:-n --name -m --match
setfattr | c | ファイルに、追加の属性を付ける | v:-n --name -v --value -x --remove
e2fsck | c | ext4 などのファイルシステムに誤りがないかを調べて、直す | r:-n | v:-C -b
badblocks | r | ディスクの壊れた場所を探す | c:-n=中身を残したまま、書き込みも試す | c:-w=書き込んで調べる（中のデータはすべて消える） | c:-o=結果を {v} に書き込む | v:-b -o
sfdisk | c | ディスクのパーティション（区画）を、スクリプトから変える | r:-l --list -d --dump -J --json -n --no-act -s --show-size | v:-N
hdparm | r | ディスクの設定を見る。または、変える | c:-y=すぐに休ませる | c:-Y=すぐに深く休ませる | c:-S=使わないときに休むまでの時間を {v} にする（0 で休まない） | c:-z=パーティションの表を読み直す | c:--security-set-pass=パスワードを {v} にして、ディスクに鍵をかける | c:--security-unlock=パスワード {v} で、ディスクの鍵を開ける | c:--security-disable=パスワード {v} を使って、鍵をかける設定をやめる | c:--security-erase=パスワード {v} を使って、ディスクの中のデータをすべて消す | c:--security-erase-enhanced=パスワード {v} を使って、ディスクの中のデータをより念入りにすべて消す | c:--security-freeze=起動し直すまで、鍵の設定を変えられないようにする | m:-B -W -a -A -M -r | v:-S --user-master --security-set-pass --security-unlock --security-disable --security-erase --security-erase-enhanced
growpart | c | ディスクのパーティション（区画）を、空いている所まで広げる | r:-N --dry-run | v:-u --update
pigz | rcc | gzip と同じ形で、CPU をいくつも使って速く圧縮する | t:-d --decompress --uncompress=元に戻す | r:-c --stdout --to-stdout -l --list -t --test | v:-p --processes
lz4 | rcc | とても速く圧縮する。または、元に戻す（.lz4） | t:-d --decompress --uncompress=元に戻す | m:-c --stdout --to-stdout | r:-t --test
unrar | m | RAR のファイルを展開する | +r:version | v:-p
ar | m | ファイルを 1 つにまとめた書庫（.a や .deb）を、作ったり、中身を見たり、取り出したりする | +r:status list get inspect validate outdated snapshots stats dump export | +c:reload remove rm add disable build run down deny
dpkg-deb | r | Debian のパッケージのファイル（.deb）を作る。または、中身を見る | c:-b --build=フォルダーから .deb を作る | c:-x --extract=中のファイルを取り出す | c:-X --vextract=中のファイルを名前を表示しながら取り出す | c:-e --control=パッケージの情報のファイルを取り出す | c:-R --raw-extract=中のファイルと情報のファイルを取り出す | v:-Z
pr | r | 文を印刷しやすいように、見出しとページの区切りを付けて表示する | v:-l --length -h --header --pages -w --width -o --indent
tsort | r | 「A は B より先」という組を読んで、その順番を守るように並べ替える
ptx | r | 文の中の語を見出しにして、前後の文と一緒に並べた索引を作る | v:-w --width -i --ignore-file -o --only-file
look | r | 並べ替えてあるファイルから、決まった文字で始まる行を探す（ファイルがなければ英単語の一覧から探す） | v:-t --terminate
col | r | 重ね書きや逆送りの制御文字を取り除いて、普通の文にする（man の出力を保存するときなど）
colrm | r | 受け取った行から、決まった位置の文字を取り除く
sum | r | ファイルの確認用の番号（古い方式）と大きさを表示する
base32 | r | データを Base32 の文字に変える。または、元に戻す | t:-d --decode=元のデータに戻す | v:-w --wrap
basenc | r | データを、選んだ方式の文字に変える。または、元に戻す | t:-d --decode=元のデータに戻す | v:-w --wrap
ed=red | m | ファイルを 1 行ずつの命令で編集する、昔からあるエディター | v:-p --prompt
m4 | m | 文の中のマクロ（名前を付けた置き換え）を、決めた文字に置き換えて出力する | v:-D --define -U --undefine -I --include
uuencode | r | ファイルを、メールなどで送れる文字に変えて出力する
uudecode | c | uuencode で文字にしたものを、元のファイルに戻す | v:-o --output-file
zegrep | r | gzip で圧縮したファイルの中から、拡張正規表現に合う行を探して表示する | v:-e -A -B -C
zfgrep | r | gzip で圧縮したファイルの中から、決まった文字のある行を探して表示する | v:-e -A -B -C
bzgrep | r | bzip2 で圧縮したファイルの中から、パターンに合う行を探して表示する | v:-e -A -B -C
bzegrep | r | bzip2 で圧縮したファイルの中から、拡張正規表現に合う行を探して表示する | v:-e -A -B -C
bzfgrep | r | bzip2 で圧縮したファイルの中から、決まった文字のある行を探して表示する | v:-e -A -B -C
xzgrep | r | xz で圧縮したファイルの中から、パターンに合う行を探して表示する | v:-e -A -B -C
xzegrep | r | xz で圧縮したファイルの中から、拡張正規表現に合う行を探して表示する | v:-e -A -B -C
xzfgrep | r | xz で圧縮したファイルの中から、決まった文字のある行を探して表示する | v:-e -A -B -C
zstdgrep | r | zstd で圧縮したファイルの中から、パターンに合う行を探して表示する | v:-e -A -B -C
bzless=bzmore | r | bzip2 で圧縮したファイルの中身を、展開せずに 1 画面ずつ表示する
xzless=xzmore | r | xz で圧縮したファイルの中身を、展開せずに 1 画面ずつ表示する
zstdless | r | zstd で圧縮したファイルの中身を、展開せずに 1 画面ずつ表示する
bzdiff | r | bzip2 で圧縮したファイルどうしの、中身の違いを表示する
xzdiff | r | xz で圧縮したファイルどうしの、中身の違いを表示する
zcmp | r | gzip で圧縮したファイルどうしの、中身が同じかを調べる
zstdcat | r | zstd で圧縮したファイルの中身を展開して出力する
unzstd | rcc | zstd（.zst）で圧縮したファイルを元に戻す | c:-o=結果を {v} に書き込む | r:-c --stdout | v:-o
brotli | rcc | ファイルを brotli（.br）で圧縮する。または、元に戻す | c:-o --output=結果を {v} に書き込む | t:-d --decompress=圧縮したファイルを元に戻す | r:-c --stdout -t --test | v:-o --output -q --quality -w --lgwin -S --suffix
unlz4 | rcc | lz4（.lz4）で圧縮したファイルを元に戻す | m:-c --stdout --to-stdout | r:-t --test
lz4cat | r | lz4 で圧縮したファイルの中身を展開して出力する
unbrotli | rcc | brotli（.br）で圧縮したファイルを元に戻す | c:-o --output=結果を {v} に書き込む | r:-c --stdout | v:-o --output
brcat | r | brotli で圧縮したファイルの中身を展開して出力する
compress | rcc | ファイルを古い方式（.Z）で圧縮する | r:-c -b | v:-b
uncompress | rcc | 古い方式（.Z）などで圧縮したファイルを元に戻す | r:-c
lzma | rcc | ファイルを lzma（.lzma）で圧縮する | t:-d --decompress --uncompress=元に戻す | r:-c --stdout --to-stdout
unlzma | rcc | lzma（.lzma）で圧縮したファイルを元に戻す | r:-c --stdout --to-stdout
lzcat | r | lzma で圧縮したファイルの中身を展開して出力する
zipinfo | r | zip のファイルの中身の一覧を、詳しく表示する | v:-x
bwrap | rnn | 見えるファイルやネットワークを限った場所（サンドボックス）を作って、その中でコマンドを実行する（bubblewrap） | rrn:--bind --ro-bind --bind-try --ro-bind-try --dev-bind --dev-bind-try --bind-fd --ro-bind-fd --file --bind-data --ro-bind-data --symlink --chmod --setenv | r:--overlay --version | v:--bind --ro-bind --tmpfs --bind-try --ro-bind-try --dev-bind --dev-bind-try --bind-fd --ro-bind-fd --remount-ro --overlay-src --overlay --tmp-overlay --ro-overlay --proc --dev --mqueue --dir --file --bind-data --ro-bind-data --symlink --chmod --perms --size --userns --userns2 --pidns --uid --gid --hostname --chdir --setenv --unsetenv --lock-file --cap-add --cap-drop --seccomp --add-seccomp-fd --exec-label --file-label --args --argv0 --sync-fd --block-fd --userns-block-fd --info-fd --json-status-fd
firejail | mnn | 見えるファイルやネットワークを限った場所（サンドボックス）を作って、その中でコマンドを実行する | c:--shutdown=サンドボックス {v} を終わらせる | r:--list --tree --top --netstats --version | v:--net --profile --read-only --whitelist --blacklist --read-write --noblacklist --nowhitelist --bind --tmpfs --private-bin --private-etc --chroot --caps.drop --caps.keep --dns --ip --hostname --name --env --rmenv --timeout --nice --cpu --join --shutdown
zipgrep | r | zip のファイルの中のファイルから、パターンに合う行を探す
pax | r | ファイルをまとめたもの（アーカイブ）を作る。または、取り出す | c:-r=アーカイブから取り出す | v:-f -x -s
vdir | r | フォルダーの中身を、詳しく一覧で表示する（ls -l -b と同じ） | t:-r --reverse=逆の順（大きいものや、あとの文字から先）に並べる
dircolors | r | ls の色の設定を、シェルで読み込める形で表示する
link | c | ファイルに、もう 1 つの名前（ハードリンク）を付ける
unlink | c | ファイルを 1 つだけ消す
mknod | c | 機器を表す特別なファイルや、名前付きパイプを作る | v:-m --mode
pathchk | r | ファイルの名前が、使える長さと文字に収まっているかを調べる
mountpoint | r | フォルダーに、ディスクなどがマウントしてあるかを調べる
namei | r | 場所の途中のフォルダーやリンクを 1 つずつ順に表示する（どこで権限が足りないかを調べるときに使う）
hardlink | c | 中身が同じファイルを探して、1 つの実体を共有するようにまとめる（ハードリンクにする） | r:-n --dry-run | v:-s --minimum-size -x --exclude
wall | c | ログインしている全員の画面に、文を表示する | v:-t --timeout -g --group
write | c | ログインしているユーザーの画面に、文を送る（Ctrl+D で終わる）
mesg | rss | ほかのユーザーからの文を、自分の画面に出すかを調べる。または、変える
talk | c | ほかのユーザーと、画面を上下に分けて文字で話す
pinky | r | ログインしているユーザーの一覧や情報を表示する（finger の簡単なもの）
tabs | r | 端末のタブの幅を変える | v:-T
scriptreplay | r | script で記録した画面の動きを、同じ速さで再生する | v:-t --timing -s --typescript -d --divisor -m --maxdelay
hwclock | r | パソコンに付いている時計（電源を切っても進む時計）の日時を表示する。または、変える | c:-s --hctosys=OS の時計を、パソコンの時計に合わせる | c:-w --systohc=パソコンの時計を、OS の時計に合わせる | c:--set=パソコンの時計を --date の日時に変える | c:--adjust=時計のずれを直す | v:--date -f --rtc
ncal | r | カレンダーを、曜日を縦に並べて表示する | v:-A -B -m
tzselect | r | 設定は変えずに、質問に答えて、住んでいる場所のタイムゾーンの名前を調べる | v:-n -c
zdump | r | タイムゾーンごとの今の時刻や、時差の変わる日時を表示する | v:-c
ntpdate | c | NTP サーバーに合わせて、時計を 1 回だけ直す | r:-q -d -v | v:-t
ntpq | m | 時刻合わせをする ntpd に、つながっているサーバーなどの状態を聞く | r:-p --peers | v:-c --command
ntpd | c | NTP サーバーに合わせて、時計を合わせ続けるサーバーを動かす | v:-c -p -u
chronyd | c | NTP サーバーに合わせて、時計を合わせ続けるサーバーを動かす | r:-Q -v --version | v:-f -u
chronyc | m | 時刻合わせをする chronyd に、状態を聞いたり命令したりする | +r:version sources | +c:delete allow deny | v:-h -p
adduser | c | ユーザーを作る（Debian と Ubuntu では、質問に答えながら進める） | v:--ingroup --home --shell --uid --gid --gecos --comment
deluser | c | ユーザーを消す（Debian と Ubuntu） | v:--backup-to
addgroup | c | グループを作る（Debian と Ubuntu） | v:--gid
delgroup | c | グループを消す（Debian と Ubuntu）
chpasswd | c | 「ユーザー:パスワード」の行を読んで、まとめてパスワードを変える | v:-c --crypt-method -s --sha-rounds -R --root
newusers | c | 一覧のファイルを読んで、ユーザーをまとめて作る
chfn | c | ユーザーの名前や電話番号などの情報を変える | v:-f --full-name -r --room -w --work-phone -h --home-phone -o --other
pwck | m | ユーザーの一覧のファイル（/etc/passwd と /etc/shadow）に、おかしい所がないかを調べる | r:-r --read-only
grpck | m | グループの一覧のファイル（/etc/group と /etc/gshadow）に、おかしい所がないかを調べる | r:-r --read-only
pwconv | c | パスワードを /etc/passwd から /etc/shadow に移す
pwunconv | c | パスワードを /etc/shadow から /etc/passwd に戻して、/etc/shadow を消す
grpconv | c | グループのパスワードを /etc/group から /etc/gshadow に移す
grpunconv | c | グループのパスワードを /etc/gshadow から /etc/group に戻して、/etc/gshadow を消す
faillog | r | ログインに失敗した回数の記録を表示する。または、変える | c:-r --reset=失敗した回数を 0 に戻す | c:-m --maximum={v} 回失敗したら使えなくする（0 なら、何回失敗しても使える） | c:-l --lock-secs=失敗したあと {v} 秒の間は使えなくする | v:-u --user -m --maximum -l --lock-secs -t --time
faillock | r | ログインに失敗した記録（使えなくなったユーザー）を表示する。または、元に戻す | c:--reset=記録を消して、使えるように戻す | v:--user --dir
login | m | ユーザーを確かめて、ログインする | v:-f -h
nologin | r | ログインを断る文を出して、すぐに終わる（ログインさせないユーザーのシェルにする）
sg | mmn | 別のグループとして、コマンドを実行する | n:-c | v:-c
sudoedit | m | 管理者の権限が必要なファイルを、エディターで開いて編集する | v:-u --user -g --group
runuser | m | 別のユーザーとして、コマンドを実行する（管理者だけが使えて、パスワードを聞かない） | mnn:-u --user | n:-c --command | v:-u --user -c --command -s --shell -g --group -G --supp-group
pkexec | mnn | 別のユーザー（普通は管理者）として、コマンドを実行する。画面で許可を聞く | v:--user
doas | mnn | 管理者など、別のユーザーとしてコマンドを実行する（sudo より簡単な仕組み） | rnn:-C | v:-u -C
mkpasswd | r | パスワードを、/etc/shadow に書ける形に暗号化して表示する | v:-m --method -S --salt -R --rounds
batch | c | パソコンの負荷が下がったら動かすコマンドを予約する（コマンドは標準入力から読む）
anacron | m | いつも動いているとは限らないパソコンで、日ごとや週ごとの作業を抜けなく動かす | r:-T | v:-t -S
chrt | mmn | リアルタイムの優先度（ほかより先に CPU を使わせる順番）を調べる。または、変えてコマンドを実行する | rrc:-p --pid | r:-m --max
prlimit | rnn | プロセスが使える量の上限（開けるファイルの数など）を表示する。または、変える | r:-p --pid | n:-n --nofile -u --nproc -c --core -l --memlock -s --stack -v --as -f --fsize -t --cpu | v:-p --pid -o --output
fakeroot | mnn | 管理者になったつもりの環境を作って、その中でコマンドを実行する（パッケージを作るときなどに使う。本当の管理者にはならない） | c:-s=終わるときに、持ち主などの記録を {v} に残す | v:-s -i -l --lib --faked -b
eatmydata | rnn | ディスクに書き終わるのを待たせずに、コマンドを速く実行する（途中で電源が切れると、書いたものを失うことがある）
chronic | rnn | コマンドを実行して、失敗したときだけ、その出力を表示する
xvfb-run | rnn | 画面のないパソコンで、見えない仮の画面を用意して、コマンドを実行する | c:-e --error-file=エラーを {v} に残す | v:-s --server-args -n --server-num -e --error-file -f --auth-file -w --wait
dbus-run-session | rnn | D-Bus（アプリどうしが連絡に使う仕組み）を新しく用意して、コマンドを実行する | v:--config-file --dbus-daemon
lsns | r | 名前空間（コンテナなどで、プロセスやネットワークを分ける仕組み）の一覧を表示する | v:-t --type -p --task -o --output
unshare | mnn | 名前空間（プロセスやネットワークを、ほかから見えないように分ける仕組み）を新しく作って、その中でコマンドを実行する | n:-m --mount -n --net -p --pid -U --user -u --uts -i --ipc -C --cgroup
ipcrm | c | プロセスどうしが共有しているメモリなどを消す | v:-m --shmem-id -s --semaphore-id -q --queue-id -M --shmem-key -S --semaphore-key -Q --queue-key
lsipc | r | プロセスどうしが共有しているメモリなどの、使用量と上限を表示する | v:-i --id
lsmem | r | パソコンに付いているメモリの範囲と、使える状態かを表示する | v:-o --output
lslogins | r | このパソコンのユーザーの一覧と、最後にログインした日時などを表示する | v:-l --logins -g --groups -o --output
slabtop | r | カーネル（OS の中心）が使っているメモリの内訳を見続ける（q で終わる） | v:-d --delay -s --sort
tload | r | パソコンの負荷の移り変わりを、端末にグラフで表示する | v:-d --delay -s --scale
pidwait | r | 名前などに合うプロセスが終わるまで待つ | v:-u --euid
insmod | c | カーネルモジュール（OS の部品）のファイルを読み込む（必要なほかの部品は読み込まない）
rmmod | c | 読み込まれているカーネルモジュール（OS の部品）を外す
modinfo | r | カーネルモジュール（OS の部品）の説明や設定できる項目を表示する | v:-F --field -k
depmod | c | カーネルモジュール（OS の部品）どうしの、どれがどれを必要とするかの一覧を作り直す | r:-n --dry-run --show | v:-b --basedir -F --filesyms
udevadm | rmm | 機器がつながったときの動き（udev）を、調べたり、もう一度行わせたりする
 info | r | 機器の情報を表示する | v:-q --query -n --name -p --path
 monitor | r | 機器がつながったり外れたりする様子を表示し続ける | v:-s --subsystem-match
 control | c | udev のサービスに命令する | v:-l --log-level
 trigger | c | つながっている機器について、もう一度知らせを出して、規則を当て直す | r:-n --dry-run | v:-s --subsystem-match -c --action
 settle | r | 出ている知らせの処理が、すべて終わるまで待つ | v:-t --timeout -E --exit-if-exists
 test | r | 実際にはせずに、機器にどの規則が当たるかを試す | v:-a --action
lshw | r | パソコンの部品（CPU、メモリ、ディスク、ネットワークなど）を詳しく一覧で表示する | v:-class -C
lsscsi | r | つながっているディスクなど（SCSI の機器）の一覧を表示する
init=telinit | c | パソコンのランレベル（通常の起動、保守用の起動、停止などの状態）を切り替える
update-rc.d | ccm | サービスを、起動したときに自動で動かすかを決める（Debian 系の古い仕組み）
systemd-cat | cnn | コマンドの出力を、systemd のログ（journalctl で見るもの）に記録する | v:-t --identifier -p --priority --stderr-priority --level-prefix
systemd-cgls | r | サービスごとに動いているプロセスを、木の形で表示する | v:-u --unit --user-unit
systemd-tmpfiles | c | 設定に合わせて、一時ファイルを作ったり、古いものを消したりする | v:--prefix
systemd-detect-virt | r | 仮想マシンやコンテナの中で動いているかを調べる
systemd-escape | r | 文字を、systemd のサービスの名前に使える形に変える | v:--suffix --template
systemd-inhibit | rnn | コマンドを動かしている間、パソコンが止まったり眠ったりしないようにする | v:--what --who --why --mode
networkctl | rmm | systemd が受け持つネットワークの状態を表示する。または、つないだり切ったりする
 list | r | ネットワークインターフェースの一覧を表示する
 status | r | ネットワークの状態を詳しく表示する
 up | c | ネットワークインターフェースを使えるようにする
 down | c | ネットワークインターフェースを止める
 renew | c | IP アドレスの割り当てを取り直す
 reload | c | 設定のファイルを読み直す
 reconfigure | c | 設定を当て直す
 delete | c | 仮のインターフェースを消す
 lldp | r | 隣の機器の一覧を表示する
grub-install=grub2-install | c | ディスクに、OS を起動するためのプログラム（GRUB）を入れる | v:--target --efi-directory --bootloader-id --boot-directory
grub-mkconfig=grub2-mkconfig | r | 起動の画面（GRUB）の設定を、/etc/default/grub などから作る | c:-o --output=結果を {v} に書き込む（指定しないと画面に出す） | v:-o --output
update-grub | c | 起動の画面（GRUB）の設定を作り直す（Debian 系）
update-initramfs | c | initramfs（起動のはじめに使う、小さなファイルシステム）を作り直す（Debian 系） | v:-k -b
mkinitramfs | c | initramfs（起動のはじめに使う、小さなファイルシステム）を作る | v:-o -c -d
dracut | c | initramfs（起動のはじめに使う、小さなファイルシステム）を作る（Red Hat 系） | v:--kver -a --add --add-drivers
ldconfig | c | 共有ライブラリの一覧（どのファイルを使うかの記録）を作り直す | r:-p --print-cache | v:-f -C -r
localedef | c | 言語と地域の設定（ロケール）を作る | r:--list-archive | v:-i --inputfile -f --charmap
help | r | bash に組み込まれているコマンドの使い方を表示する
enable | rss | bash の組み込みコマンドを使えるようにする。または、使えないようにする | s:-f -d | v:-f
fc | m | 前に実行したコマンドを、エディターで直してから実行し直す | r:-l | v:-e
caller | r | 今の関数を呼んだ場所（行番号とファイル）を表示する（スクリプトの不具合を調べるときに使う）
times | r | シェルと、そこから動かしたコマンドが使った CPU の時間を表示する
suspend | s | 今のシェルを一時的に止める（止めた側から fg で戻る）
bind | rss | キーを押したときの動きを決める。または、一覧を表示する | s:-x -f -u -r | v:-x -f -q -u -r -m
compopt | s | Tab キーでの補い方の設定を変える | v:-o +o
runcon | rrn | SELinux ラベル（アクセスの制限に使う情報）を変えて、コマンドを実行する | rnn:-t --type -u --user -r --role -l --range -c --compute | v:-t --type -u --user -r --role -l --range
hostid | r | このパソコンに付いた番号を 16 進数で表示する
lpr | c | ファイルを印刷する | v:-P -# -o -T -H
lpq | r | 印刷を待っているものの一覧を表示する | v:-P -h
lprm | c | 印刷を待っているものを取り消す | v:-P -h
lpc | rmm | プリンターの状態を表示する。または、印刷を止めたり再開したりする | +r:status version | +c:start stop restart enable disable up down clean
lp | c | ファイルを印刷する。または、待っているものの設定を変える | v:-d -n -o -P -t -q -i -H
lpstat | r | プリンターと、印刷を待っているものの状態を表示する | v:-W
cancel | c | 印刷を待っているものを取り消す | v:-u
cupsenable | c | 止まっているプリンターを動かす
cupsdisable | c | プリンターを止める（受け付けは続ける） | v:-r
cupsaccept | c | プリンターで、印刷を受け付けるようにする
cupsreject | c | プリンターで、印刷を受け付けないようにする | v:-r
lpadmin | c | プリンターを登録する。または、設定を変える | v:-p -v -m -x -d -o -D -L -P -c -r -u
lpinfo | r | 使えるプリンターのつなぎ先や、機種の一覧を表示する
lpoptions | r | 印刷の設定を表示する。または、変える | c:-o=設定 {v} を付ける | c:-d=自分の既定のプリンターを {v} にする | c:-r=設定 {v} を外す | c:-x=プリンター {v} の設定をすべて消す | v:-p -o -d -r -x
mailq | r | 送るのを待っているメールの一覧を表示する
newaliases | c | メールの転送先の一覧（/etc/aliases）を読み直して、使えるようにする
postfix | cmm | メールのサーバー Postfix を、動かしたり、止めたり、設定を読み直させたりする | +r:status version check | +c:start stop reload | v:-c
postconf | rmm | Postfix の設定を表示する。または、変える | c:-e=設定を書き換える（設定=値 を続けて書く） | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export | v:-c
postmap | c | Postfix が読む一覧のファイルを、速く探せる形（.db など）に変える | r:-q -s | v:-q -d
exim=exim4 | c | メールのサーバー Exim を動かす。宛先を書くと、受け取った文を送る | r:-bp -bpc -bt -Mvh -Mvb -bV
quota | r | ディスクを使える量の上限と、今の使用量を表示する
edquota | m | ディスクを使える量の上限を、エディターで開いて変える | v:-p --prototype -f --filesystem
setquota | c | ディスクを使える量の上限を決める | v:-p --prototype
repquota | r | ディスクの上限と使用量を、全員分まとめて表示する
quotaon | c | ディスクを使える量の上限（クォータ）を有効にする | r:-p --print-state
quotaoff | c | ディスクを使える量の上限（クォータ）を無効にする | r:-p --print-state
quotacheck | c | ディスクの使用量を調べて、上限のための記録を作る
mke2fs=mkfs.ext2 | c | ディスクに ext2、ext3、ext4 のファイルシステムを作る（中のデータは消える） | r:-n | v:-t -L -b -m -O -U
mkfs.vfat=mkfs.fat,mkfs.msdos | c | ディスクに FAT のファイルシステムを作る（中のデータは消える） | v:-F -n -s -S -i
mkfs.btrfs | c | ディスクに Btrfs のファイルシステムを作る（中のデータは消える） | v:-L --label -d --data -m --metadata
btrfs | rmm | Btrfs のファイルシステムの状態を調べたり、サブボリュームやスナップショットを作ったり消したりする
 filesystem=fi | rmm | ファイルシステム全体を調べたり、操作したりする
  show | r | Btrfs のファイルシステムの一覧を表示する
  df | r | 種類ごとの使用量を表示する
  usage | r | 使用量を詳しく表示する
  resize | c | 大きさを変える
  defragment=defrag | c | ばらばらになったファイルをまとめ直す
 subvolume=sub | rmm | サブボリューム（ファイルシステムの中を分けた領域）を、調べたり、作ったり、消したりする
  list | r | サブボリュームの一覧を表示する
  create | c | サブボリュームを作る
  delete=del | c | サブボリュームを消す
  snapshot=snap | c | スナップショット（今の状態をそのまま残したもの）を作る
  show | r | サブボリュームの情報を表示する
 scrub | rmm | データが壊れていないかを調べて、直す
  start | c | データが壊れていないかの検査を始める
  status | r | 検査の進み具合を表示する
  cancel | c | 検査をやめる
 balance | rmm | データの置き場所を配り直す
  start | c | データの置き場所を配り直す
  status | r | 配り直しの進み具合を表示する
  cancel | c | 配り直しをやめる
 device | rmm | ディスクを足したり外したりする
  add | c | ディスクを足す
  remove=delete | c | ディスクを外す
  scan | c | Btrfs のディスクを探して、カーネル（OS の中心）に知らせる
  stats | r | ディスクの誤りの数を表示する
 check | r | ファイルシステムに誤りがないかを調べる | c:--repair=直す（かえって壊れることがある）
dumpe2fs | r | ext4 などのファイルシステムの設定を詳しく表示する
debugfs | r | ext4 などのファイルシステムの中を、命令で直接調べる | m:-w | v:-R -f
e2label | rrc | ext4 などのファイルシステムのラベルを表示する。または、変える
filefrag | r | ファイルが、ディスクの中でいくつに分かれているかを表示する
xfs_repair | c | XFS のファイルシステムを直す（マウントしたまま使わない） | r:-n | v:-l -m
xfs_info | r | XFS のファイルシステムの設定を表示する
xfs_admin | r | XFS のファイルシステムのラベルなどを表示する。または、変える | c:-L=ラベルを {v} にする | c:-U=見分けるための番号（UUID）を {v} にする（generate で新しく作る） | v:-L -U
xfs_db | r | XFS のファイルシステムの中を、命令で直接調べる | m:-x | v:-c
xfs_fsr | c | XFS で、ばらばらになったファイルをまとめ直す | v:-t -p
xfs_metadump | c | XFS の管理の情報だけを、調べるためのファイルに書き出す
xfs_freeze | c | XFS のファイルシステムへの書き込みを一時的に止める。または、再開する
fstrim | c | SSD に、使っていない場所を知らせて速さを保つ | r:-n --dry-run | v:-m --minimum
blockdev | r | ディスクの大きさや設定を調べる。または、変える | c:--setro=読み取り専用にする | c:--setrw=書き込めるようにする | c:--rereadpt=パーティションの表を読み直す | c:--setra=先読みの量を {v} にする | v:--setra
blkdiscard | c | SSD などの中身を、まとめて捨てる（データは消える） | v:-o --offset -l --length
findfs | r | ラベルや UUID から、ディスクの名前を探す
swaplabel | r | スワップの領域のラベルや UUID を表示する。または、変える | c:-L --label=ラベルを {v} にする | c:-U --uuid=見分けるための番号（UUID）を {v} にする | v:-L --label -U --uuid
zramctl | r | メモリの中に作る、圧縮したディスク（zram）を調べる。または、設定する | c:-f --find=空いているものを探す | c:-s --size=大きさを {v} にする | c:-r --reset=引数のものを元に戻す | v:-s --size -a --algorithm -t --streams -o --output
cfdisk | m | ディスクのパーティション（区画）を、画面の一覧から選んで変える | r:-r --read-only
gdisk | m | GPT 形式のディスクのパーティション（区画）を、質問に答えながら変える | r:-l
sgdisk | r | GPT 形式のディスクのパーティション（区画）を、スクリプトから変える | c:-n --new=パーティション {v} を作る | c:-d --delete={v} 番のパーティションを消す | c:-t --typecode=パーティションの種類を {v} にする | c:-c --change-name=パーティションの名前を {v} にする | c:-Z --zap-all=パーティションの情報をすべて消す | c:-z --zap=GPT の情報を消す | c:-o --clear=パーティションを空にする | c:-b --backup=パーティションの情報を {v} に書き出す | c:-l --load-backup=パーティションの情報を {v} から戻す | c:-R --replicate=パーティションの情報を {v} にコピーする | c:-G --randomize-guids=見分けるための番号を新しくする | c:-N --largest-new=空いている所すべてを使って {v} 番のパーティションを作る | t:-v --verify=問題がないかを調べる | v:-n --new -d --delete -t --typecode -c --change-name -i --info -b --backup -l --load-backup -R --replicate -N --largest-new
eject | c | CD や USB などの機器を取り出す | r:-n --noop | v:-i --manualeject
genisoimage=mkisofs | r | フォルダーから、CD や DVD 用のファイル（ISO）を作る | c:-o={v} に書き込む | v:-o -V -b -c -boot-load-size
pvdisplay | r | LVM のディスク（物理ボリューム）を、詳しく表示する | v:--units
vgdisplay | r | LVM のボリュームグループ（ディスクをまとめたもの）を、詳しく表示する | v:--units
lvdisplay | r | LVM の論理ボリューム（切り出した領域）を、詳しく表示する | v:--units
pvscan | r | LVM のディスク（物理ボリューム）を探して、一覧で表示する | c:--cache=見つけたものを記録する
vgscan | r | LVM のボリュームグループ（ディスクをまとめたもの）を探して、一覧で表示する | c:--mknodes=足りない機器のファイルを作る
lvscan | r | LVM の論理ボリューム（切り出した領域）を探して、一覧で表示する
lvreduce | c | LVM の論理ボリューム（切り出した領域）を小さくする（中のデータを失うことがある） | r:-t --test | v:-L --size -l --extents
lvresize | c | LVM の論理ボリューム（切り出した領域）の大きさを変える | r:-t --test | v:-L --size -l --extents
lvrename | c | LVM の論理ボリューム（切り出した領域）の名前を変える | r:-t --test
vgrename | c | LVM のボリュームグループの名前を変える | r:-t --test
lvchange | c | LVM の論理ボリューム（切り出した領域）の設定を変える | r:-t --test | v:-a --activate -p --permission
vgchange | c | LVM のボリュームグループの設定を変える | r:-t --test | v:-a --activate
vgreduce | c | LVM のボリュームグループから、ディスクを外す | r:-t --test
vgremove | c | LVM のボリュームグループを消す | r:-t --test
pvremove | c | ディスクから LVM の情報（ラベル）を消して、LVM で使わないようにする | r:-t --test
pvresize | c | ディスクの大きさが変わったことを LVM に知らせる | r:-t --test | v:--setphysicalvolumesize
pvmove | c | LVM で、ディスクの中のデータを別のディスクに移す | r:-t --test | v:-n --name -i --interval
dmsetup | cmm | LVM や暗号化の土台になる、仮のディスク（device mapper）を、調べたり、作ったり、消したりする | +r:status ls info version | +c:reload create remove
exportfs | rcc | NFS で共有しているフォルダーの一覧を表示する。または、変える | c:-a=設定のファイルにあるものすべてに対して行う | c:-r=設定のファイルを読み直して、共有し直す | c:-u=共有をやめる | c:-o=設定 {v} を付けて共有する | c:-f=カーネルの記録を消して、作り直す | r:-s | v:-o
showmount | r | NFS サーバーが共有しているものや、使っている相手を表示する
rpcinfo | r | RPC（NFS などの土台）で動いているサービスの一覧を表示する
mount.nfs=mount.nfs4 | c | NFS で共有されているフォルダーを、手元のフォルダーにマウントする | r:-f | v:-o
mount.cifs | c | Windows の共有フォルダーを、手元のフォルダーにマウントする | v:-o
smbclient | m | Windows の共有フォルダーにつないで、ファイルを送り受けする | r:-L --list | v:-L --list -U --user -c --command -p --port -W --workgroup -I --ip-address -D --directory -m --max-protocol
smbpasswd | c | ファイル共有（Samba）のパスワードを変える | v:-r -U
testparm | r | ファイル共有（Samba）の設定に、誤りがないかを調べる | v:--parameter-name
dpkg-reconfigure | c | 入っているパッケージの設定の質問を、もう一度出す（Debian 系） | v:-p --priority -f --frontend
dpkg-divert | c | パッケージのファイルを別の名前に移して、上書きされないようにする（Debian 系） | r:--list --test --listpackage --truename | v:--divert --package --admindir
apt-file | rmm | まだ入れていないものも含めて、ファイルがどのパッケージに入っているかを調べる
 search=find | r | ファイルが入っているパッケージを探す
 list=show | r | パッケージに入っているファイルの一覧を表示する
 update | c | 探すための一覧を新しくする
aptitude | m | パッケージを、入れたり、新しくしたり、消したりする（Debian 系。引数なしで、選んで操作する画面を開く） | rmm:-s --simulate
 install | c | パッケージを入れる | r:-s --simulate
 remove | c | パッケージを消す（設定は残す） | r:-s --simulate
 purge | c | パッケージを設定も含めて消す | r:-s --simulate
 update | c | パッケージの一覧を新しくする
 safe-upgrade | c | 入っているパッケージを、ほかを消さない範囲で新しくする | r:-s --simulate
 full-upgrade | c | 入っているパッケージを、必要ならほかを消してでも新しくする | r:-s --simulate
 search | r | パッケージを探す
 show | r | パッケージの情報を表示する
 why | r | なぜそのパッケージが必要なのかを表示する
 clean | c | 取ってきたパッケージのファイルを消す
 autoclean | c | 古くなったパッケージのファイルを消す
 hold | c | パッケージを、新しくしないように止めておく
 unhold | c | 新しくしない設定を外す
debsums | r | 入れたパッケージのファイルが、あとから変わっていないかを調べる（Debian 系）
rpm2cpio | r | rpm のファイルから、中身のファイルを取り出せる形（cpio）で出力する
yumdownloader | c | パッケージを入れずに、rpm のファイルだけを取ってくる（Red Hat 系） | r:--url --urls | v:--destdir
repoquery | r | まだ入れていないものも含めて、パッケージの情報を調べる（Red Hat 系） | v:-f --file --whatprovides --whatrequires
yum-config-manager | r | パッケージの配布元（リポジトリ）の設定を表示する。または、変える（Red Hat 系） | c:--enable=引数の場所を使うようにする | c:--disable=引数の場所を使わないようにする | c:--add-repo=場所 {v} を加える | c:--save=変えた設定を残す | c:--setopt=設定 {v} を変える | v:--add-repo --setopt
needs-restarting | r | 新しくしたあと、動かし直す必要のあるプロセスを表示する（Red Hat 系）
zypper | rmm | パッケージを入れたり、新しくしたりする（SUSE、openSUSE）
 install=in | c | パッケージを入れる | r:-D --dry-run
 remove=rm | c | パッケージを消す | r:-D --dry-run
 update=up | c | 入っているパッケージを新しくする | r:-D --dry-run
 dist-upgrade=dup | c | 全体を、取ってくる場所の版に合わせて新しくする | r:-D --dry-run
 refresh=ref | c | パッケージの一覧を新しくする
 search=se | r | パッケージを探す
 info=if | r | パッケージの情報を表示する
 repos=lr | r | 取ってくる場所の一覧を表示する
 addrepo=ar | c | 取ってくる場所を加える
 removerepo=rr | c | 取ってくる場所を消す
 list-updates=lu | r | 新しくできるパッケージの一覧を表示する
 patch | c | 必要な修正をすべて当てる | r:-D --dry-run
 clean=cc | c | 取ってきたものを消す
 what-provides=wp | r | 名前やファイルを持っているパッケージを探す
 packages=pa | r | パッケージの一覧を表示する
 ps | r | 新しくしたあと、動かし直す必要のあるプロセスを表示する
rpmbuild | c | rpm のパッケージを作る | v:--define --target
pacman | r | パッケージを入れたり、新しくしたりする（Arch Linux） | c:-S --sync=パッケージを入れる。または、探す | c:-R --remove=パッケージを消す | c:-U --upgrade=手元のファイルから入れる
ifup | c | ネットワークインターフェースを、設定のファイルに合わせて使えるようにする | r:-n --no-act | v:-i --interfaces
ifdown | c | ネットワークインターフェースを止める | r:-n --no-act | v:-i --interfaces
ping6 | r | IPv6 で、相手のパソコンと通信できるかを確かめる | v:-c -i -I -W -s
traceroute6 | r | IPv6 で、相手のパソコンまでに通る機器を順に表示する | v:-m -w -q
tracepath6 | r | IPv6 で、相手のパソコンまでに通る機器を順に表示する | v:-m
arping | r | 同じネットワークの中に相手がいるかを、ARP で確かめる（ping が止められていても分かる） | v:-c -I -w
fping | r | たくさんの相手に、まとめて ping を送る | v:-c --count -f --file -t --timeout -r --retry
nmtui | m | ネットワークの設定を、端末の画面から選んで変える（NetworkManager）
tc | rrm | 通信の速さや遅れ（送る順番のルール）を調べる。または、変える | rmm:-c -color | rrc:-s -stats -statistics -d -details -p -pretty -j -json -n -net -netns -force | m:-b -batch | v:-n -net -netns -b -batch
bridge | rrm | 仮のスイッチ（ブリッジ）の状態を表示する。または、変える | rrc:-s -stats -statistics -d -details -j -json -n -net -netns -o -oneline -t -timestamp -force | rmm:-c -color | m:-b -batch | v:-n -net -netns -b -batch
brctl | cmm | 仮のスイッチ（ブリッジ）を、作ったり、消したり、状態を調べたりする（古いコマンド。今は ip と bridge を使う） | +r:show version
nstat | r | ネットワークの細かい統計（送り直しや捨てた数など）を表示する | c:-n --nooutput=表示せずに、記録だけを新しくする | c:-r --reset=記録を消す
nsupdate | c | DNS サーバーの登録を、命令で書き換える | v:-k -y
named-checkconf | r | DNS サーバー BIND の設定に、書き方の誤りがないかを調べる | v:-t
named-checkzone | r | DNS のゾーンのファイルに、誤りがないかを調べる | c:-o=読み取った中身を {v} に書き込む | v:-o
rndc | cmm | 動いている DNS サーバー BIND に命令する | +r:status version | +c:stop reload | v:-s -c -k -p
iftop | r | 通信の量を、相手ごとに見続ける（q で終わる） | v:-i -f -F -s
tshark | r | ネットワークを流れる通信を取り込んで、内容を表示する（Wireshark の端末版） | c:-w=取り込んだものを {v} に書き込む | v:-i -r -w -f -Y -c -T -e -a -z
certbot | cmm | Let’s Encrypt の証明書を取って、設定する | t:--expand=もうある証明書に、名前を加えて作り直す | rmm:--dry-run | v:-d --domain --domains -w --webroot-path -m --email -c --config --preferred-challenges --preferred-chain --key-type --rsa-key-size --http-01-port --pre-hook --post-hook --deploy-hook --manual-auth-hook --manual-cleanup-hook --dns-cloudflare-credentials --server --config-dir --logs-dir --cert-name
 certonly | c | 証明書だけを取る（サーバーの設定は変えない） | t:--expand=もうある証明書に、名前を加えて作り直す | r:--dry-run | v:-d --domain --domains -w --webroot-path -m --email -c --config --preferred-challenges --preferred-chain --key-type --rsa-key-size --http-01-port --pre-hook --post-hook --deploy-hook --manual-auth-hook --manual-cleanup-hook --dns-cloudflare-credentials --server --config-dir --logs-dir --cert-name
 renew | c | 期限の近い証明書を取り直す | t:--expand=もうある証明書に、名前を加えて作り直す | r:--dry-run | v:-d --domain --domains -w --webroot-path -m --email -c --config --preferred-challenges --preferred-chain --key-type --rsa-key-size --http-01-port --pre-hook --post-hook --deploy-hook --manual-auth-hook --manual-cleanup-hook --dns-cloudflare-credentials --server --config-dir --logs-dir --cert-name
 certificates | r | 取った証明書の一覧と期限を表示する
 revoke | c | 証明書を使えなくする | v:--cert-name --cert-path
 delete | c | 証明書を手元から消す | v:--cert-name
 install | c | 取ってある証明書を、サーバーに設定する | t:--expand=もうある証明書に、名前を加えて作り直す | v:-d --domain --domains -w --webroot-path -m --email -c --config --preferred-challenges --preferred-chain --key-type --rsa-key-size --http-01-port --pre-hook --post-hook --deploy-hook --manual-auth-hook --manual-cleanup-hook --dns-cloudflare-credentials --server --config-dir --logs-dir
a2ensite | c | Apache のサイトの設定を使うようにする（Debian 系。あとで Apache に読み直させる）
a2dissite | c | Apache のサイトの設定を使わないようにする（Debian 系。あとで Apache に読み直させる）
a2enmod | c | Apache の追加の機能（モジュール）を使うようにする（Debian 系。あとで Apache に読み直させる）
a2dismod | c | Apache の追加の機能（モジュール）を使わないようにする（Debian 系。あとで Apache に読み直させる）
a2enconf | c | Apache の設定のファイルを使うようにする（Debian 系。あとで Apache に読み直させる）
a2disconf | c | Apache の設定のファイルを使わないようにする（Debian 系。あとで Apache に読み直させる）
w3m | r | Web のページを、端末の中で文字だけで表示する | v:-T -cols
lynx | r | Web のページを、端末の中で文字だけで表示する
links=elinks | r | Web のページを、端末の中で文字だけで表示する
startx | c | グラフィカルな画面（X）を始める
xinit | c | グラフィカルな画面（X）と、はじめのプログラムを動かす
xhost | rcc | グラフィカルな画面（X）を使ってよい相手を表示する。または、変える
xauth | m | グラフィカルな画面（X）を使うための鍵を、調べたり、加えたり、消したりする | +r:list info version | +c:remove add | v:-f
xwininfo | r | 選んだウィンドウの位置や大きさを表示する | v:-id -name
xdpyinfo | r | グラフィカルな画面（X）の大きさや、使える機能を表示する | v:-display -ext
xrandr | r | 画面の大きさや並び方を表示する。または、変える | c:--output=画面 {v} に対して行う | c:--mode=大きさを {v}（1920x1080 など）にする | c:--auto=合う大きさで使えるようにする | c:--rotate=向きを「{v}」にする | c:-s=画面の大きさを {v} にする（古い書き方） | v:--output --mode --rate --left-of --right-of --above --below --same-as --rotate -s
xset | c | グラフィカルな画面（X）の、キーの繰り返しや画面を消すまでの時間などを変える | r:-q
xclip | c | 受け取った文字を、クリップボードに入れる | r:-o -out | v:-selection -sel
xsel | r | 受け取った文字を、クリップボードに入れる | c:-i --input=中身を入れる | c:-c --clear=中身を消す | c:-a --append=後ろに書き足す
wl-copy | c | 受け取った文字を、クリップボードに入れる（Wayland） | v:-t --type
wl-paste | r | クリップボードの中身を出力する（Wayland） | v:-t --type
xdg-open | m | ファイルや URL を、既定のアプリで開く
sensors | r | パソコンの温度やファンの速さを表示する
ex | m | ファイルを、vi の命令（: で始まるもの）で編集する | v:-c
emacs | m | エディター Emacs でファイルを開いて編集する
ctags | c | ソースコードから、関数などの場所の一覧（tags）を作る | m:-x | v:-f -o --exclude --languages
flex=lex | c | 文字列を単語に切り分けるプログラム（字句解析）を、ルールを書いたファイルから作る | m:-t --stdout | v:-o --outfile
bison=yacc | c | 文の構造を調べるプログラム（構文解析）を、文法を書いたファイルから作る | v:-o --output
nm | r | プログラムやライブラリの中の、関数や変数の名前の一覧を表示する
objdump | r | プログラムやライブラリの中身を、詳しく表示する | v:-j --section -m --architecture -M --disassembler-options
readelf | r | プログラムやライブラリ（ELF 形式）の情報を表示する
strip | c | プログラムから、動かすのに不要な名前などの情報を取り除いて小さくする | v:-o
ltrace | rnn | プログラムが呼び出すライブラリの関数を、順に表示する | c:-o=結果を {v} に書き込む | v:-p -e -o
gdb | m | プログラムを止めながら動かして、不具合を調べる | v:-p -pid --pid -ex -x -c -core
cmake | c | CMakeLists.txt から、プログラムを作る手順（Makefile など）を用意する。作るのと、入れるのもできる | v:-S -B -D -G --build --install --target -t --config --prefix --preset
gettext | r | プログラムの文を、使う人の言語に訳したものにして表示する | v:-d --domain
ngettext | r | プログラムの文を、数に合う形（単数か複数）で、使う人の言語に訳して表示する | v:-d --domain
ruby | m | Ruby のプログラムを動かす | c:-i=ファイルを直接書き換える（.bak のように書くと、元のファイルを残す） | m:-v --version | r:-c | v:-e -r -I
msgfmt | c | 訳の一覧（.po）を、プログラムが読む形式（.mo）に変える | t:-c --check=書き方の誤りも調べる | v:-o --output-file
xgettext | c | ソースコードから、訳の必要な文を取り出して一覧（.pot）を作る | v:-o --output -L --language -d --default-domain -f --files-from --from-code
virsh | m | 仮想マシン（KVM など）を、起動したり、止めたり、状態を調べたりする | rmm:-r --readonly | +r:list version | +c:start create reset | v:--condition --timeout -c --connect --mode --nodeset --storage --description --diskspec --source --pool --format --mac --model --driver --subdriver --targetbus --cache
getsebool | r | SELinux の細かい許可の設定が、有効かを表示する
setsebool | c | SELinux の細かい許可の設定を、有効か無効に切り替える
semanage | m | SELinux のポリシー（アクセスを許すルール）を調べる。または、変える
 port | rcc | ポートの番号に付ける種類を調べる。または、変える | c:-D --deleteall=自分で変えたものをすべて消す | r:-l --list | v:-t --type -p --proto
 fcontext | rcc | ファイルの場所に付ける種類を調べる。または、変える | c:-D --deleteall=自分で変えたものをすべて消す | r:-l --list | v:-t --type -e --equal
 boolean | rcc | 細かい許可の設定を調べる。または、変える | c:-D --deleteall=自分で変えたものをすべて消す | r:-l --list
 login | rcc | ログインするユーザーの割り当てを調べる。または、変える | c:-D --deleteall=自分で変えたものをすべて消す | r:-l --list | v:-s --seuser -r --range
 user | rcc | SELinux のユーザーを調べる。または、変える | c:-D --deleteall=自分で変えたものをすべて消す | r:-l --list | v:-R --roles -r --range
 permissive | rcc | 記録だけにする種類を調べる。または、変える | c:-D --deleteall=自分で変えたものをすべて消す | r:-l --list
ausearch | r | 監査の記録（誰が何をしたか）から、条件に合うものを探す | v:-m --message -ts --start -te --end -k --key -ua --uid-all -c --comm -f --file -p --pid -sv --success
aureport | r | 監査の記録（誰が何をしたか）を、まとめて表示する | v:-ts --start -te --end
auditctl | c | 監査（誰が何をしたかの記録）のルールを調べる。または、変える | r:-l -s | v:-w -p -k -a -W -F -S -e -R
audit2allow | r | SELinux で断られた記録から、許可するルール（ポリシー）を作る | c:-M=読み込めるファイル {v}.pp を作る | v:-M -i --input -m --module
aa-status | r | AppArmor（プログラムごとの制限）の状態を表示する
aa-enforce | c | AppArmor の制限を、プログラムに対して有効にする | v:-d --dir
aa-complain | c | AppArmor の制限を、記録するだけにする | v:-d --dir
fail2ban-client | cmm | fail2ban（ログインに何度も失敗する相手の通信を止める仕組み）の状態を調べたり、設定を変えたりする | rmm:-t --test | +r:status get version | +c:start stop restart reload add set | v:-c
gpg-agent | c | GPG の鍵のパスワードを、しばらく覚えておくプログラムを動かす | v:--default-cache-ttl
fzf | r | 受け取った行の一覧から、文字を打って絞り込みながら選ぶ | t:--reverse=上から並べる | v:-q --query --preview --height -f --filter -d --delimiter -n --nth
bat=batcat | r | ファイルの中身を、行番号と色を付けて表示する | m:--pager | v:-l --language -r --line-range --paging --pager --style --theme -H --highlight-line
entr | mnn | 一覧で受け取ったファイルが変わるたびに、コマンドを実行する
dc | rmm | 数を先に書く順番（逆ポーランド記法）の式を計算して、結果を表示する | m:-f --file | v:-e --expression -f --file
units | r | 長さや重さなどを、別の単位に換算する
rfkill | rmm | 無線（Wi-Fi や Bluetooth）を、使えるか止めてあるかを表示する。または、切り替える | v:-o --output
 list | r | 無線の機器の一覧と、止めてあるかを表示する
 block | c | 無線を止める
 unblock | c | 止めてある無線を、また使えるようにする
 event | r | 無線の状態が変わるたびに表示する
ipmitool | c | パソコンの管理用の部品（BMC）につないで、電源や温度などを調べたり、操作したりする | v:-H -U -P -I -f -L
fwupdmgr | rmm | パソコンや機器のファームウェア（部品に入っているソフト）を調べたり、新しくしたりする
 get-devices | r | ファームウェアを持つ機器の一覧を表示する
 get-updates=get-upgrades | r | 新しくできるファームウェアの一覧を表示する
 refresh | c | 新しいファームウェアの一覧を取ってくる
 update=upgrade | c | ファームウェアを、いちばん新しい版にする
 install | c | ファイルのファームウェアを、機器に入れる
 downgrade | c | ファームウェアを、前の版に戻す
 reinstall | c | ファームウェアの今の版を、入れ直す
 get-history | r | ファームウェアを新しくした記録を表示する
 get-remotes | r | ファームウェアを取ってくる先の一覧を表示する
 security | r | ファームウェアの守りが、どのくらい固いかを表示する
flashrom | r | BIOS などが入っているチップの中身を、読んだり書き換えたりする | c:-r --read=チップの中身を読んで {v} に保存する | c:-w --write=チップの中身を {v} で書き換える | c:-E --erase=チップの中身をすべて消す | c:-o --output=記録を {v} に書き込む | t:-v --verify=チップの中身が {v} と同じかを確かめる | v:-p --programmer -r --read -w --write -v --verify -c --chip -l --layout -i --image -o --output
efibootmgr | r | パソコンが起動するものの一覧と順番（UEFI の設定）を表示する。または、変える | c:-o --bootorder=起動する順番を {v} にする | c:-n --bootnext=次の 1 回だけ、番号 {v} のものを起動する | c:-B --delete-bootnum=-b の番号のものを、一覧から消す | c:-c --create=新しく作って、順番のはじめに加える | c:-C --create-only=新しく作って、順番には加えない | c:-a --active=-b のものを使うようにする | c:-A --inactive=-b のものを使わないようにする | c:-N --delete-bootnext=次の 1 回だけの指定をやめる | c:-O --delete-bootorder=起動する順番の設定を消す | c:-D --remove-dups=同じものを順番から省く | c:-t --timeout=選ぶ画面で {v} 秒待つ | c:-T --delete-timeout=待つ秒数の設定を消す | v:-o --bootorder -n --bootnext -b --bootnum -d --disk -p --part -L --label -l --loader -t --timeout
kexec | c | BIOS などの起動の手順を通らずに、別のカーネルに切り替える | v:--initrd --command-line --append
mokutil | r | セキュアブート（起動するプログラムが本物かを確かめる仕組み）の状態を表示する。または、変える | c:-i --import=鍵 {v} を、次に起動したときに登録するようにする | c:-d --delete=鍵 {v} を、次に起動したときに消すようにする | c:--revoke-import=登録の予定を取り消す | c:--revoke-delete=消す予定を取り消す | c:-X --reset=登録した鍵を、次に起動したときに、すべて消すようにする | c:-x --export=登録してある鍵を、ファイルに書き出す | c:-p --password=鍵を登録するときのパスワードを決める | c:-c --clear-password=鍵を登録するときのパスワードを消す | c:--disable-validation=次に起動したときから、本物かを確かめないようにする | c:--enable-validation=次に起動したときから、本物かを確かめるようにする | v:-i --import -d --delete -t --test-key
lsinitramfs | r | 起動のときに使う小さなシステム（initramfs）に入っているファイルの一覧を表示する（Debian 系）
dkms | rmm | カーネルを新しくするたびに作り直すモジュール（ドライバーなど）を管理する
 status | r | モジュールの一覧と状態を表示する | v:-m -v -k
 add | c | モジュールを、管理するものに加える | v:-m -v -k
 build | c | モジュールを、カーネルに合わせて作る | v:-m -v -k
 install | c | モジュールを、カーネルに入れる | v:-m -v -k
 uninstall | c | モジュールを、カーネルから外す | v:-m -v -k
 remove | c | モジュールを、管理するものから外す | v:-m -v -k
 autoinstall | c | 今のカーネルに要るモジュールを、まとめて作って入れる | v:-m -v -k
kmod | rmm | カーネルモジュール（OS の部品）を調べる
 list | r | 読み込まれているカーネルモジュールの一覧を表示する
 static-nodes | r | モジュールが使う機器のファイルの一覧を表示する | c:-o --output=結果を {v} に書き込む | v:-o --output -f --format
 help | r | 使い方を表示する
nvme | rmm | NVMe のディスク（SSD）を調べたり、操作したりする
 list | r | つながっている NVMe のディスクの一覧を表示する | v:-o --output-format
 list-subsys | r | NVMe のディスクと、つながり方の一覧を表示する | v:-o --output-format
 id-ctrl | r | ディスクの型番や、できることを表示する | v:-n --namespace-id -o --output-format
 id-ns | r | 領域の大きさや、使い方を表示する | v:-n --namespace-id -o --output-format
 list-ns | r | ディスクの中の領域の番号を表示する | v:-n --namespace-id -o --output-format
 smart-log | r | ディスクの温度や、使った量、残りの寿命の目安を表示する | v:-n --namespace-id -o --output-format
 error-log | r | ディスクのエラーの記録を表示する | v:-e --log-entries -n --namespace-id -o --output-format
 fw-log | r | ディスクに入っているファームウェアの版を表示する | v:-n --namespace-id -o --output-format
 format | c | 領域の中身をすべて消して、使い始めの状態にする | v:-s --ses -l --lbaf -n --namespace-id -o --output-format
 sanitize | c | ディスクの中身を、元に戻せないように、すべて消す | v:-a --sanact -n --namespace-id -o --output-format
 sanitize-log | r | 中身を消す処理の、進み具合を表示する | v:-n --namespace-id -o --output-format
 create-ns | c | ディスクの中に、新しい領域を作る | v:-n --namespace-id -o --output-format
 delete-ns | c | ディスクの中の領域を、データごと消す | v:-n --namespace-id -o --output-format
 write-zeroes | c | ディスクの決めた所を、0 で埋める | v:-s --start-block -c --block-count -n --namespace-id -o --output-format
 flush | c | ディスクの中にためてある書き込みを、書き終えさせる | v:-n --namespace-id -o --output-format
 reset | c | ディスクを動かし直す（データは残る）
 fw-download | c | 新しいファームウェアを、ディスクに送る（まだ切り替えない） | v:-f --fw -n --namespace-id -o --output-format
 fw-commit=fw-activate | c | 送ったファームウェアを使うようにする | v:-s --slot -a --action -n --namespace-id -o --output-format
 version | r | nvme コマンドの版を表示する
ddrescue | c | 壊れかけたディスクの中身を、読める所から先にコピーする | t:-R --reverse=後ろから読む | v:-r --retry-passes -b --sector-size -c --cluster-size -i --input-position -o --output-position -s --size -T --timeout
partclone.ext2=partclone.ext3,partclone.ext4,partclone.extfs,partclone.btrfs,partclone.xfs,partclone.ntfs,partclone.fat,partclone.fat12,partclone.fat16,partclone.fat32,partclone.vfat,partclone.exfat,partclone.f2fs,partclone.hfsp,partclone.hfsplus,partclone.reiserfs,partclone.jfs,partclone.minix,partclone.nilfs2,partclone.reiser4,partclone.ufs,partclone.vmfs,partclone.apfs | r | パーティションの、使っている所だけをコピーする | c:-o --output={v} に書き込む | c:-O --overwrite={v} に書き込む（あれば上書きする） | c:-L --logfile=記録を {v} に書き込む | v:-s --source -o --output -O --overwrite -L --logfile
partclone.restore | c | partclone で保存したファイルから、パーティションに戻す | v:-s --source -o --output -O --overwrite -L --logfile
partclone.info=partclone.chkimg | r | partclone で保存したファイルの中身を調べる | c:-L --logfile=記録を {v} に書き込む | v:-s --source -L --logfile
testdisk | m | 消えたパーティションを探したり、起動できなくなったディスクを直したりする（画面で選んで操作する）
photorec | c | ディスクから、消えた写真やファイルを探して取り出す（画面で選んで操作する）
ntfsfix | c | Windows のファイルシステム（NTFS）の、よくある誤りを直す | r:-n --no-action
exfatlabel | rrc | exFAT のディスクの名前（ラベル）を表示する。または、付ける | c:-i=名前ではなく、番号を相手にする
fatlabel=dosfslabel | rrc | FAT のディスクの名前（ラベル）を表示する。または、付ける | c:-i --volume-id=名前ではなく、番号を相手にする | c:-r --reset=名前や番号を、初めの状態に戻す
make-bcache | c | 遅いディスクを、速いディスク（SSD など）で速くするための準備をする
bcache | rmm | 遅いディスクを、速いディスク（SSD など）で速くする仕組みを使う
 make | c | ディスクを bcache で使えるようにする
 show | r | bcache で使っているディスクの一覧を表示する
 register | c | ディスクを bcache に知らせて、使い始める
 unregister | c | ディスクを bcache で使うのをやめる
 attach | c | 元のディスクに、キャッシュをつなぐ
 detach | c | 元のディスクから、キャッシュを外す
mkfs.ntfs=mkntfs | c | ディスクに NTFS（Windows）のファイルシステムを作る | r:-n --no-action | v:-L --label -c --cluster-size
mkfs.exfat | c | ディスクに exFAT のファイルシステムを作る | v:-n -L --volume-label -c --cluster-size
fsck.exfat | c | exFAT のファイルシステムに誤りがないかを調べて、直す | r:-n --repair-no
aa-teardown | c | 読み込んである AppArmor（プログラムにできることを絞る仕組み）の設定を、すべて外す
aa-disable | c | プログラムの AppArmor の設定を、使わないようにする | v:-d --dir
aa-audit | c | プログラムの、AppArmor が許した操作も記録するようにする | v:-d --dir
aa-enabled | r | AppArmor が使える状態かを調べる
aa-unconfined | r | 通信を待ち受けているのに、AppArmor で守られていないプログラムを表示する
aa-genprof | c | プログラムを動かした記録から、AppArmor の設定を作る | v:-d --dir -f --file
aa-logprof | c | AppArmor が止めた記録を見ながら、設定を直す | v:-d --dir -f --file -m --mark
apparmor_parser | c | AppArmor の設定を、カーネルに読み込む | r:-Q --skip-kernel-load
update-ca-certificates | c | 信用する認証局の証明書の一覧を作り直す（Debian 系。/usr/local/share/ca-certificates に置いた .crt も加える）
update-ca-trust | c | 信用する認証局の証明書の一覧を作り直す（Red Hat 系。/etc/pki/ca-trust/source/anchors に置いたものも加える）
kinit | c | Kerberos（会社などで、1 回のログインでいくつものサービスを使う仕組み）にログインする | v:-t -l -r -c
klist | r | Kerberos のログインの記録と、期限を表示する
kdestroy | c | Kerberos のログインの記録を消す（ログアウトする） | v:-c
netplan | rmm | ネットワークの設定（/etc/netplan の YAML）を使う（Ubuntu）
 apply | c | ネットワークの設定を、今すぐ反映する
 try | c | ネットワークの設定を試しに反映して、確かめなければ元に戻す | v:--timeout --config-file
 generate | c | ネットワークの設定から、systemd-networkd などの設定のファイルを作る（まだ反映しない）
 get | r | ネットワークの設定を、まとめて表示する
 set | c | ネットワークの設定を書き換える（まだ反映しない） | v:--origin-hint
 status | r | ネットワークの今の状態を表示する | v:-f --format
ipset | c | iptables で使う、IP アドレスなどの集まりを管理する | v:-o -output
ninja | c | build.ninja に書いた手順で、プログラムを作る | r:-n | v:-C -j -t -f -k -l -d
pkg-config=pkgconf | r | ライブラリを使うために、gcc などに渡すオプションを表示する | v:--variable --atleast-version
virtualenv | c | Python の仮想環境（パッケージを分けて入れる場所）を作る | v:-p --python --prompt
pipx | rmm | Python で作ったコマンドを、1 つずつ分けた場所に入れる
 install | c | パッケージを分けた場所に入れて、コマンドを使えるようにする | v:--python
 upgrade | c | パッケージを新しくする
 upgrade-all | c | pipx で入れたものを、すべて新しくする
 uninstall | c | パッケージを消す
 uninstall-all | c | pipx で入れたものを、すべて消す
 inject | c | 入れてあるものに、別のパッケージを足す
 list | r | pipx で入れたものの一覧を表示する
 ensurepath | c | 入れたコマンドが動くように、PATH の設定をシェルの設定ファイルに書く
uuidgen | r | 重ならない番号（UUID）を作って表示する | v:-n --namespace -N --name
numactl | rnn | 使う CPU とメモリの組（NUMA ノード）を決めて、コマンドを実行する | v:-N --cpunodebind -m --membind -i --interleave -C --physcpubind -p --preferred
nvidia-smi | r | NVIDIA の GPU の状態（使用率、メモリ、温度、使っているプロセス）を表示する | c:-f --filename=結果を {v} に書き込む | c:-pm --persistence-mode=使っていないときも、すぐに使える状態に{v} | c:-pl --power-limit=使う電力を {v} ワットまでにする | c:-r --gpu-reset=GPU を動かし直す | c:-c --compute-mode=計算に使えるプロセスの決まりを {v} にする | v:-l --loop -i --id --query-gpu --query-compute-apps --format -d --display -f --filename -pm --persistence-mode -pl --power-limit -c --compute-mode
qemu-img | rmm | 仮想マシンのディスク（イメージのファイル）を作ったり、変えたりする
 create | c | 仮想マシンのディスクを作る | v:-f -b -F -o
 info | r | 仮想マシンのディスクの、形式や大きさを表示する | v:-f --output
 convert | c | 仮想マシンのディスクを、別の形式に変えてコピーする | v:-f -O -o
 resize | c | 仮想マシンのディスクの大きさを変える | v:-f
 check | r | 仮想マシンのディスクに誤りがないかを調べる | c:-r={v}を直す | v:-r -f
 snapshot | r | 仮想マシンのディスクの、スナップショット（ある時点の記録）を扱う | c:-c={v} という名前で取る | c:-a={v} の時点に戻す | c:-d={v} を消す | v:-c -a -d
fc-list | r | 入っているフォントの一覧を表示する | v:-f --format
fc-cache | c | フォントの一覧（すばやく探すための記録）を作り直す
createuser | c | PostgreSQL に、ユーザー（ロール）を作る | v:-h --host -p --port -U --username
dropuser | c | PostgreSQL から、ユーザー（ロール）を消す | v:-h --host -p --port -U --username
clamscan | r | ウイルスが入っていないかを調べる | c:--remove=見つかったものを消す | c:--move=見つかったものを {v} に移す | c:--copy=見つかったものを {v} にコピーする | c:-l --log=記録を {v} に書き込む | v:--move --copy -l --log --exclude --exclude-dir -d --database
gcloud | rmm | Google Cloud のサーバーや設定を、調べたり、作ったり、変えたりする | +r:info version | +c:init | v:--project --zone --region --format --filter --limit --account --machine-type --image --num-nodes
az | rmm | Microsoft Azure のサーバーや設定を、調べたり、作ったり、変えたりする | +r:version | +c:upgrade | v:-g --resource-group -n --name -o --output -s --subscription -l --location --query --ids --image
gsutil | rmm | Google Cloud Storage（ファイルの置き場所）の中を調べたり、ファイルをコピーしたり、消したりする | v:-o
 ls | r | 置き場所やファイルの一覧を表示する
 cat | r | ファイルの中身を表示する
 du | r | 大きさを表示する
 stat | r | ファイルの情報を表示する
 cp | c | ファイルをコピーする | v:-z -a
 mv | c | ファイルを移す
 rsync | c | 2 つの場所の中身を、同じにする | r:-n | v:-x
 rm | c | ファイルを消す
 mb | c | 新しい置き場所（バケット）を作る | v:-l -c -p
 rb | c | 空の置き場所（バケット）を消す
 acl=iam,defacl | cmm | だれが見られるかを、調べたり変えたりする | +r:get | +c:start stop restart reload create delete remove rm add set install uninstall update upgrade apply enable disable init build run push pull copy cp put write import attach detach up down allow deny reset clean purge
 lifecycle=versioning,cors,logging,web | cmm | 置き場所の設定を、調べたり変えたりする | +r:get | +c:start stop restart reload create delete remove rm add set install uninstall update upgrade apply enable disable init build run push pull copy cp put write import attach detach up down allow deny reset clean purge
pulumi | rmm | プログラムに書いたとおりに、クラウドのものを作ったり、変えたり、消したりする | v:-s --stack -C --cwd
 up=update | c | 今の設定のとおりに、クラウドのものを作ったり変えたりする | v:--target
 preview=pre | r | 何が変わるかだけを表示する
 destroy | c | この設定で作ったものを、すべて消す | v:--target
 refresh | c | 記録を、クラウドの今の様子に合わせる
 new | c | 新しいプロジェクトを作る
 stack | rcc | 環境（スタック）を、調べたり、作ったり、消したりする
 config | rmm | 設定の値を、調べたり、決めたりする | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export | +c:rm set cp
 login=logout | c | 記録の置き場所に、ログインする。または、ログアウトする
 logs | r | クラウドのもののログを表示する
cdk | rmm | プログラムに書いたとおりに、AWS のものを作ったり、変えたり、消したりする | v:--profile -c --context
 deploy | c | 今の設定のとおりに、AWS のものを作ったり変えたりする | v:--require-approval
 destroy | c | 作ったものをまとめて消す
 diff | r | 今あるものと、設定の違いを表示する
 synth=synthesize | c | AWS に渡す設定（テンプレート）を作って表示する
 list=ls | r | まとまり（スタック）の一覧を表示する
 init | c | 新しいプロジェクトを作る | v:-l --language
 bootstrap | c | AWS に、CDK を使うための準備をする
sam | rmm | AWS の Lambda などのアプリを、作ったり、手元で試したり、公開したりする | v:--profile --region
 init | c | 新しいアプリのひな形を作る | v:-r --runtime -n --name
 build | c | アプリを、公開できる形に作る | v:--stack-name -t --template-file --template
 deploy | c | アプリを AWS に公開する | v:--stack-name -t --template-file --template --capabilities
 delete | c | 公開したアプリを、作ったものごと消す | v:--stack-name -t --template-file --template
 validate | r | 設定に誤りがないかを調べる | v:--stack-name -t --template-file --template
 logs | r | アプリのログを表示する | v:--stack-name -t --template-file --template -n --name
 local | m | アプリを手元で動かして試す | v:-e --event -p --port
 sync | c | 手元の変更を、AWS のアプリにすぐに写す | v:--stack-name -t --template-file --template
kustomize | rmm | Kubernetes の設定ファイルを、環境ごとの違いを重ねて作る
 build | r | 違いを重ねた設定を作って表示する | c:-o --output=結果を {v} に書き込む | v:-o --output
 edit | c | 設定ファイル（kustomization.yaml）を書き換える
 create | c | 設定ファイル（kustomization.yaml）を作る | v:--resources
 version | r | 版を表示する
firebase | rcc | Firebase（Google のアプリ用のサービス）に、アプリを公開したり、設定を変えたりする | v:--only -P --project --except -m --message --token
vercel | c | Vercel に、ウェブサイトやアプリを公開する | v:--token -e --env
netlify=ntl | rcc | Netlify に、ウェブサイトを公開する | v:-d --dir -m --message -s --site
fly=flyctl | rcm | Fly.io に、アプリを公開したり、設定を変えたりする | rcc:-a --app -c --config -y --yes --remote-only | v:-a --app -c --config
buildah | rcc | コンテナのイメージを作る | v:-t --tag -f --file --build-arg
cosign | rcc | コンテナのイメージなどに署名を付けたり、署名を確かめたりする | v:--key --certificate-identity --certificate-oidc-issuer -a --annotations
qm | rcc | Proxmox の仮想マシンを、作ったり、動かしたり、消したりする | v:--name --memory
pct | rcc | Proxmox のコンテナを、作ったり、動かしたり、消したりする | v:--name --memory
lxc=incus | rcm | LXD のコンテナや仮想マシンを、作ったり、動かしたり、消したりする | rcc:-f --force -c --config -p --profile --vm | v:-c --config -p --profile
kopia | rmm | ファイルを暗号化して、変わった分だけバックアップする | +r:show list diff | +c:start stop restart reload create delete remove rm add set install uninstall update upgrade apply enable disable init build run push pull copy cp put write import attach detach up down allow deny reset clean purge | v:--path -p --password
duckdb | m | DuckDB（1 つのファイルに入るデータベース。CSV なども調べられる）を開いて、SQL を実行する | r:-readonly | v:-c -init
clickhouse-client | m | ClickHouse（大量のデータを速く集計するデータベース）につないで、SQL を実行する | v:-q --query -h --host -d --database --port -u --user -f --format
consul | rcm | Consul（サービスの場所や設定の値を、みんなで共有する仕組み）を、動かしたり、調べたりする | rcc:-recurse -dev -server -config-dir -http-addr -token | v:-config-dir -http-addr -token
brew | rmm | Homebrew で、パッケージ（ソフトウェア）を入れたり、新しくしたり、消したりする
 --prefix=--cellar,--repository,--cache | r | Homebrew が入れたものの置き場所を表示する
 install | c | パッケージを入れる | r:-n --dry-run
 uninstall=remove,rm | c | パッケージを消す
 upgrade | c | 入っているものを、すべて新しくする | r:-n --dry-run
 update=up | c | Homebrew と、入れられるパッケージの一覧を新しくする（入っているパッケージは新しくしない）
 list=ls | r | 入っているパッケージの一覧を表示する
 search | r | パッケージを探す
 info | r | パッケージの情報を表示する
 outdated | r | 新しくできるパッケージの一覧を表示する
 cleanup | c | 古い版と、使い終わったダウンロードを消す | r:-n --dry-run | v:--prune
 autoremove | c | 自動で入ったもののうち、もう不要なものを消す | r:-n --dry-run
 doctor | r | Homebrew の状態に、おかしい所がないかを調べる
 tap | rcc | パッケージの配布元を加える（書かないと、一覧を表示する）
 untap | c | パッケージの配布元を外す
 services | rcc | 裏で動かすサービスを、調べたり、動かしたり、止めたりする
 bundle | c | Brewfile に書いたものを、まとめて入れる | v:--file
 pin=unpin,link,unlink | c | パッケージの版を固定したり、使えるようにつないだりする
 deps | r | パッケージに必要なものを表示する
code | m | Visual Studio Code で、ファイルやフォルダーを開く | c:--install-extension=拡張機能 {v} を入れる | c:--uninstall-extension=拡張機能 {v} を消す | r:--list-extensions -v --version | v:--install-extension --uninstall-extension
bazel=bazelisk | rmm | BUILD に書いた手順で、プログラムを作ったり、テストしたりする
 build | c | プログラムを作る | v:-c --compilation_mode --config -j --jobs
 test | m | テストを動かす | v:--test_output -c --compilation_mode --test_filter
 run | m | プログラムを作って動かす | v:-c --compilation_mode
 query | r | 作るものの、つながりを調べる | v:--output
 clean | c | 作ったものを消す
 info | r | 使っている場所や設定を表示する
 shutdown | c | 裏で動いている Bazel を終わらせる
jest | m | JavaScript のテストを動かす（Jest） | v:-t --testNamePattern -c --config
black | rcc | Python のソースコードの形を整える | t:--check=直さずに、直す所があるかだけを調べる | r:--check --diff -c --code | v:-l --line-length -t --target-version -c --code --exclude
ruff | rmm | Python のソースコードの誤りを調べたり、形を整えたりする | v:--config
 check | r | Python のコードに誤りがないかを調べる | c:--fix=直せるものは直す | v:--select --ignore --output-format
 format | c | Python のコードの形を整える | t:--check=直さずに、直す所があるかだけを調べる | r:--check --diff | v:--line-length
 rule=config,linter,version | r | 決まりや設定の説明を表示する
 clean | c | 調べた結果の記録を消す
gofmt | r | Go のソースコードの形を整えて表示する | c:-w=結果を、元のファイルに書き込む | v:-r
vite | m | ウェブの画面を、直すたびにすぐ見られる形で動かす | +c:build | v:-p --port -c --config -m --mode --outDir
next | m | Next.js のアプリを、作ったり、動かしたりする | +r:info | +c:build | v:-p --port -H --hostname
flutter | rcc | Flutter で、スマートフォンなどのアプリを作ったり、動かしたりする | v:-d --device-id
hugo | c | Markdown の文章などから、ウェブサイトを作る（public に置く） | v:-d --destination -s --source -p --port --bind -t --theme -b --baseURL
mkdocs | rcc | Markdown の文章から、説明書のサイトを作る | v:-a --dev-addr -d --site-dir -f --config-file
grpcurl | rrm | gRPC のサービスを、呼んだり調べたりする（curl の gRPC 版） | v:-d -H -proto -import-path -cacert
perf | rmm | プログラムやカーネルの、時間のかかっている所を調べる
 stat | rnn | CPU の使われ方などの数を表示する | c:-o --output=結果を {v} に書き込む | v:-p --pid -e --event -o --output -C --cpu -t --tid -r --repeat
 record | c | どこに時間がかかったかを記録する | v:-p --pid -e --event -o --output -C --cpu -t --tid -F --freq --call-graph
 trace | rnn | カーネルへの頼みごとを表示する | c:-o --output=結果を {v} に書き込む | v:-p --pid -e --event -o --output -C --cpu -t --tid
 top | r | 時間のかかっている所を、表示し続ける | c:-o --output=結果を {v} に書き込む | v:-p --pid -e --event -o --output -C --cpu -t --tid
 report | r | 記録から、時間のかかった所を多い順に表示する | v:-i --input --sort
 script | r | 記録の中身を、1 つずつ表示する | v:-i --input
 annotate | r | 記録から、時間のかかった所を命令ごとに表示する | v:-i --input
 list | r | 調べられるものの一覧を表示する
meson | rcc | meson.build に書いた手順で、プログラムを作る準備をしたり、作ったりする | v:-C -D --buildtype --prefix -j
eza=exa | r | ファイルとフォルダーの一覧を色を付けて表示する（ls の代わり） | t:-r --reverse=逆の順（大きいものや、あとの文字から先）に並べる | v:-L --level -s --sort
duf | r | ディスクの使用量と空きを見やすい表で表示する（df の代わり） | v:--only --hide
dust | r | どのフォルダーが大きいかを棒の図で表示する（du の代わり） | t:-r --reverse=逆の順（大きいものや、あとの文字から先）に並べる | v:-d --depth -n --number-of-lines
btop | r | CPU、メモリ、ネットワーク、プロセスの様子を、図で見る（q で終わる）
glances | r | CPU、メモリ、ディスク、ネットワークの様子を、1 つの画面で見る（q で終わる） | v:-t --time
ag | r | フォルダーの中のファイルから、パターンに合う行を、とても速く探す | m:--pager | v:-g -A --after -B --before -C --context --pager
flatpak | rmm | どの Linux でも同じように動く形のアプリ（Flatpak）を、入れたり、動かしたり、消したりする
 install | c | アプリを入れる
 uninstall=remove | c | アプリを消す
 update=upgrade | c | 入っているアプリをすべて新しくする | v:--commit
 run | m | アプリを動かす | v:--command --branch --filesystem --nofilesystem --share --unshare --socket --env
 list | r | 入っているアプリと部品の一覧を表示する | v:--columns
 search | r | アプリを探す | v:--columns
 info | r | 入っているアプリの情報を表示する
 remotes | r | 配布元の一覧を表示する
 remote-add | c | 配布元を加える
 remote-delete | c | 配布元を外す
 remote-ls | r | 配布元にあるアプリの一覧を表示する
 override | c | アプリに許す権限を変える | r:--show | v:--filesystem --nofilesystem --env --socket --share --unshare
 ps | r | 動いているアプリの一覧を表示する | v:--columns
 kill | c | 動いているアプリを終わらせる
 history | r | 入れたり消したりした記録を表示する
 repair | c | 入っているアプリが壊れていないかを調べて、直す | r:--dry-run
 mask | rcc | アプリを新しくしないようにする
zoxide | rmm | よく行くフォルダーを覚えて、名前の一部だけで移れるようにする | +r:version | +c:remove add import | v:--exclude --cmd --hook
hyperfine | m | コマンドを何回も動かして、かかる時間を比べる | v:-w --warmup -r --runs -p --prepare -s --setup -c --cleanup --export-markdown
tldr | r | コマンドの使い方を例だけの短い説明で表示する | c:-u --update=手元の説明を新しくする
direnv | rmm | フォルダーに入ったときに、そこの .envrc に書いた環境変数を読み込む | +r:status version export | +c:reload allow deny
yq | r | YAML から、決めた所を取り出す。書き換えることもできる | c:-i --inplace=結果で、元のファイルを書き換える | v:-o --output-format -p --input-format
jo | r | 名前=値 の並びから、JSON を作って表示する
mlr | rmm | CSV や JSON を、列の名前を使って絞り込んだり、集計したり、別の形式に変えたりする | cmm:-I | +r:version
pandoc | r | 文書の形式（Markdown、HTML、Word など）を変える | c:-o --output={v} に書き込む | v:-f --from -t --to -o --output
shellcheck | r | シェルスクリプトの、間違えやすい書き方を探す | v:-s --shell -e --exclude -S --severity -f --format
shfmt | r | シェルスクリプトの字下げなどを整える | c:-w=結果で、元のファイルを書き換える | v:-i
ffmpeg | rcc | 動画や音声の形式を変えたり、一部を切り出したりする | v:-i -ss -t -to -c -codec -c:v -vcodec -c:a -acodec -crf -r -vf -af -b:v -b:a -f -map -preset -loglevel
ffprobe | r | 動画や音声のファイルの、長さや圧縮の方式などを調べる | v:-i -v -show_entries -of -print_format
convert=magick | c | 画像の形式や大きさを変える（ImageMagick） | v:-resize -quality -crop -rotate -density -background -gravity -colorspace
identify | r | 画像の形式、大きさ、色の数などを表示する（ImageMagick） | v:-format
exiftool | r | 写真などに入っている、撮った日時や場所などの情報を表示する。書き換えることもできる | c:-all=すべての情報を {v} にする（空なら、すべて消す） | c:-overwrite_original=元のファイルを残さずに書き換える | v:-all
yt-dlp | c | 動画のサイトから、動画や音声を取ってくる | m:-F --list-formats | v:-f --format -o --output --audio-format
aria2c | c | いくつもの接続を使って、ファイルを速く取ってくる | v:-x --max-connection-per-server -s --split -d --dir -o --out -i --input-file
go | rmm | Go のプログラムを作ったり、動かしたりする
 run | m | Go のプログラムをその場で作って動かす
 build | c | Go のプログラムを作る | v:-o -ldflags
 test | m | Go のテストを動かす | v:-run -bench -count
 get | c | 使うパッケージを加える。または、版を変える
 install | c | Go のプログラムを作って、使う場所に入れる
 mod | m | 使うパッケージの一覧（go.mod）を、作ったり、整えたり、調べたりする
  init | c | go.mod を作る
  tidy | c | go.mod を、実際に使っているものにそろえる
  download | c | 使うパッケージを取ってくる
  graph | r | パッケージのつながりを表示する
  vendor | c | 使うパッケージを vendor フォルダーにコピーする
  why | r | そのパッケージがなぜ必要かを表示する
  verify | r | 取ってきたパッケージが変わっていないかを確かめる
 fmt | c | Go のソースコードの形を整える
 vet | r | Go のソースコードの、間違えやすい書き方を探す
 env | r | Go の設定を表示する | c:-w=設定を変える
 version | r | Go の版を表示する
 list | r | パッケージの一覧を表示する
 clean | c | 作ったものを消す
 generate | m | ソースコードに書いてある、コードを作るコマンドを動かす
 doc | r | パッケージや関数の説明を表示する
 work | cmm | いくつものモジュールをまとめて扱う設定（go.work）を変える | +r:version | +c:init
 tool | m | Go に付いているツールを動かす
cargo | rmm | Rust のプログラムを作ったり、使うパッケージを加えたりする
 build=b | c | Rust のプログラムを作る | v:-p --package --features --target --target-dir --manifest-path --profile -j --jobs --bin --example
 run=r | m | Rust のプログラムを作って動かす | v:-p --package --features --target --target-dir --manifest-path --profile -j --jobs --bin --example
 test=t | m | Rust のテストを動かす | v:-p --package --features --target --target-dir --manifest-path --profile -j --jobs
 check=c | c | プログラムは作らずに、誤りがないかだけを調べる | v:-p --package --features --target --target-dir --manifest-path --profile -j --jobs
 clippy | c | 間違えやすい書き方を探す | v:-p --package --features --target --target-dir --manifest-path --profile -j --jobs
 fmt | c | ソースコードの形を整える | t:--check=直さずに、直す所があるかだけを調べる | r:--check
 add | c | 使うパッケージを加える | v:-F --features
 remove=rm | c | 使うパッケージから外す
 install | c | プログラムを作って、使う場所に入れる | v:--path
 uninstall | c | 入れたプログラムを消す
 update | c | 使うパッケージの版の記録（Cargo.lock）を新しくする
 new | c | 新しいプロジェクトを作る
 init | c | 今いるフォルダーを Rust のプロジェクトにする
 clean | c | 作ったものを消す
 doc | c | 説明書を作る
 tree | r | 使っているパッケージのつながりを、木の形で表示する
 search | r | パッケージを探す
 bench | m | 速さの計測を動かす
 publish | c | パッケージを誰でも使えるように公開する | r:--dry-run
rustc | c | Rust のソースコードから、プログラムを作る | r:-V --version | v:-o
javap | r | Java のクラスファイルに、どんなメソッドがあるかを表示する | v:-cp -classpath
jshell | m | Java を、1 行ずつ打って試せるようにする | v:--class-path
jdeps | r | Java のプログラムが使っている、パッケージやモジュールを調べる | v:-cp -classpath
ant | m | build.xml に書いた手順で、Java のプログラムなどを作る | r:-p -projecthelp -version | v:-f -buildfile
pnpm | rmm | Node.js のパッケージを入れたり、package.json に書いたコマンドを動かしたりする（npm よりディスクを使わない） | v:-C --dir --filter
 install=i | c | package.json に書いてあるパッケージをすべて入れる
 add=a | c | パッケージを入れて、package.json に書く
 remove=rm,uninstall | c | パッケージを消して、package.json からも外す
 run | m | package.json のスクリプトを動かす
 update | c | パッケージを新しくする
 outdated | r | 新しい版のあるパッケージを表示する
 list=ls | r | 入っているパッケージの一覧を表示する
 exec | m | パッケージに入っているコマンドを動かす
 dlx | m | パッケージを入れずに、その中のコマンドを動かす
 test=t | m | package.json のテストを動かす
 dev | m | package.json のスクリプト dev を動かす
 build | m | package.json のスクリプト build を動かす
 start | m | package.json のスクリプト start を動かす
bun | m | JavaScript や TypeScript を動かす。パッケージを入れることもできる | r:-v --version
 install=i | c | package.json に書いてあるパッケージをすべて入れる
 add=a | c | パッケージを入れて、package.json に書く
 remove=rm,uninstall | c | パッケージを消して、package.json からも外す
 run | m | package.json のスクリプトを動かす
 update | c | パッケージを新しくする
 outdated | r | 新しい版のあるパッケージを表示する
 x | m | パッケージを入れずに、その中のコマンドを動かす
 test | m | テストを動かす
 build | c | いくつものファイルを 1 つにまとめる | v:--outdir --outfile
 init | c | 新しいプロジェクトの package.json などを作る
 create | c | ひな形から、新しいプロジェクトを作る
lua=lua5.1,lua5.2,lua5.3,lua5.4,luajit | m | Lua のプログラムを動かす | v:-e
tclsh=wish | m | Tcl のプログラムを動かす
julia | m | Julia のプログラムを動かす | v:-e --eval
guile | m | Scheme のプログラムを動かす | v:-c
ocaml | m | OCaml のプログラムを動かす | v:-e
sbcl | m | Common Lisp のプログラムを動かす | v:--eval
clisp | m | Common Lisp のプログラムを動かす | v:-x
ghci | m | Haskell のプログラムを動かす | v:-e
octave | m | Octave のプログラムを動かす | v:--eval
swipl | m | Prolog のプログラムを動かす
pypy=pypy3,jython,micropython | m | Python のプログラムを動かす | v:-c
jruby | m | Ruby のプログラムを動かす | v:-e
irb | m | Ruby のプログラムを動かす
qjs | m | JavaScript のプログラムを動かす | v:-e --eval
js=mujs | m | JavaScript のプログラムを動かす
ts-node | m | TypeScript のプログラムを動かす | v:-e --eval
elixir=iex | m | Elixir のプログラムを動かす | v:-e
erl=escript | m | Erlang のプログラムを動かす
scala | m | Scala のプログラムを動かす | v:-e
groovy=groovysh | m | Groovy のプログラムを動かす | v:-e
racket | m | Racket のプログラムを動かす | v:-e --eval
swift | m | Swift のプログラムを動かす | v:-e
clojure=clj | m | Clojure のプログラムを動かす
psysh | m | PHP のプログラムを動かす
osascript | m | AppleScript のプログラムを動かす | v:-e
R=Rscript | m | R のプログラムを動かす | v:-e
gnuplot | m | gnuplot（グラフを描く道具） のプログラムを動かす | v:-e
fish | m | fish のプログラムを動かす | v:-c --command
csh=tcsh | m | csh のプログラムを動かす | v:-c
pwsh=powershell | m | PowerShell のプログラムを動かす | v:-c -Command
nu | m | Nushell のプログラムを動かす | v:-c --commands
elvish | m | Elvish のプログラムを動かす | v:-c
xonsh | m | xonsh のプログラムを動かす | v:-c
zig | rmm | Zig のプログラムを作ったり、動かしたりする。C と C++ もコンパイルできる
 build | m | build.zig に書いてある手順で作る | r:-l --list-steps | v:--build-file -p --prefix
 run | m | Zig のプログラムをその場で作って動かす | v:-O -target -mcpu -l -I -L --name
 test | m | Zig のテストを動かす | v:-O -target -mcpu -l -I -L --name
 build-exe | c | ソースコードから、プログラムを作る | v:-O -target -mcpu -l -I -L --name
 build-lib | c | ソースコードから、ライブラリーを作る | v:-O -target -mcpu -l -I -L --name
 build-obj | c | ソースコードから、つなぎ合わせる前のファイルを作る | v:-O -target -mcpu -l -I -L --name
 cc=c++ | c | C や C++ のソースコードをコンパイルする（clang と同じオプションが使える） | v:-o -target
 init | c | 今いるフォルダーに、Zig のプロジェクトを作る
 fetch | c | 使うパッケージを取ってくる
 fmt | c | Zig のソースコードの形を整える | t:--check=直さずに、直す所があるかだけを調べる | r:--check
 ast-check | r | Zig のソースコードに、書き方の誤りがないかを調べる
 translate-c | r | C のソースコードを、Zig に書き直して表示する
 env | r | Zig が使う場所と版を表示する
 targets | r | 作れる機種の一覧を表示する
 version | r | Zig の版を表示する
deno | rmm | JavaScript や TypeScript を、許したことだけができる形で動かす
 run | m | JavaScript や TypeScript のファイルを動かす
 test | m | テストを動かす
 fmt | c | ソースコードの形を整える | t:--check=直さずに、直す所があるかだけを調べる | r:--check
 lint | r | 間違えやすい書き方を探す
 check | r | 動かさずに、型の誤りだけを調べる
 task | m | deno.json に書いた作業を動かす
 install | c | プログラムやパッケージを入れる
 repl | m | 1 行ずつ打って試せるようにする
uv | rmm | Python のパッケージや環境を、とても速く入れたり作ったりする
 pip | m | pip と同じ操作をする
  install | c | パッケージを入れる | v:-r --requirement -e --editable
  uninstall | c | パッケージを消す
  list | r | 入っているパッケージの一覧を表示する
  freeze | r | 入っているパッケージと版を requirements.txt の形式で表示する
  compile | r | 必要なパッケージの版をすべて決めて表示する | c:-o --output-file={v} に書き込む | v:-o --output-file
 venv | c | Python の、ほかと分けた環境を作る | v:-p --python
 run | m | プロジェクトの環境で、コマンドを動かす | v:--with -p --python
 add | c | 使うパッケージを加える
 remove | c | 使うパッケージから外す
 sync | c | 環境を記録のとおりにそろえる
 lock | c | 使うパッケージの版の記録（uv.lock）を作る
 init | c | 新しいプロジェクトを作る
 python | m | Python そのものを、調べたり、入れたり、使う版を決めたりする
  install | c | Python を入れる
  list | r | 使える Python の一覧を表示する
  pin | c | このプロジェクトで使う Python の版を決める
 tool | m | Python で作られたコマンドを、入れたり、動かしたり、調べたりする
  install | c | ツールを入れる
  run | m | ツールを入れずに動かす
  list | r | 入れたツールの一覧を表示する
poetry | rmm | Python のプロジェクトで使うパッケージを、入れたり、加えたり、消したりする | v:-C --directory
 install | c | 記録のとおりに、パッケージをすべて入れる | v:--only --without --with
 add | c | 使うパッケージを加える | v:-G --group
 remove | c | 使うパッケージから外す
 run | m | プロジェクトの環境で、コマンドを動かす
 update | c | 使うパッケージを新しくする
 lock | c | 使うパッケージの版の記録（poetry.lock）を作る
 show | r | 使っているパッケージの一覧を表示する
 build | c | 配るためのファイルを作る
 publish | c | パッケージを誰でも使えるように公開する
 shell | m | プロジェクトの環境で、シェルを開く
 new | c | 新しいプロジェクトを作る
 init | c | 今いるフォルダーに、pyproject.toml を作る
conda=mamba | rmm | Python などのパッケージを入れる。ほかと分けた環境も作れる
 create | c | 新しい環境を作る | v:-n --name -c --channel -f --file
 activate | s | 環境を今のシェルで使えるようにする
 deactivate | s | 環境を使うのをやめる
 install | c | パッケージを入れる | v:-n --name -c --channel
 remove=uninstall | c | パッケージや環境を消す | v:-n --name
 update=upgrade | c | パッケージを新しくする | v:-n --name
 list | r | 入っているパッケージの一覧を表示する | v:-n --name
 search | r | パッケージを探す
 info | r | conda の設定や状態を表示する
 env | m | 環境を、調べたり、作ったり、消したりする
  list | r | 環境の一覧を表示する
  create | c | ファイルに書いたとおりに、環境を作る | v:-f --file -n --name
  export | r | 環境の中身を、ファイルに書ける形で表示する | v:-n --name
  remove | c | 環境を消す | v:-n --name
  update | c | 環境をファイルに書いたとおりにそろえる | v:-f --file
 clean | c | 取っておいたファイルを消す
 init | c | シェルの設定に、conda を使うための行を書き加える
pyenv=rbenv | rmm | Python や Ruby の、いくつもの版を切り替えて使う | +r:version which | +c:install uninstall update
nvm | rmm | Node.js の、いくつもの版を切り替えて使う | +r:list ls version which | +c:install uninstall
gem | rmm | Ruby のパッケージ（gem）を、入れたり、調べたり、消したりする | +r:list info search version check outdated which sources | +c:install uninstall update build push up clean | v:-v --version
bundle=bundler | cmm | Gemfile に書いた Ruby のパッケージをまとめて入れる。入れたものを使ってコマンドも動かせる | c:--path={v} に入れる | c:-j --jobs=同時に {v} 個まで入れる | +r:show list info version check outdated | +c:remove add install update init up clean | v:--path -j --jobs
composer | rmm | PHP のパッケージを入れたり、新しくしたり、消したりする | +r:status show list search version check validate outdated | +c:create remove install update upgrade init
valgrind | n | プログラムを動かしながら、メモリの使い方の誤りを探す | c:--log-file=結果を {v} に書き込む | v:--leak-check --tool --track-origins --log-file
ansible | m | いくつものパソコンで、同じ操作をまとめてする | t:-C --check=実際には変えずに、どうなるかだけを調べる | r:--list-hosts -C --check | v:-m --module-name -a --args -i --inventory -u --user -e --extra-vars -l --limit -f --forks --private-key --key-file --vault-password-file
ansible-playbook | c | 手順書（プレイブック）に書いたとおりに、いくつものパソコンを設定する | t:-C --check=実際には変えずに、どうなるかだけを調べる | r:--list-tasks --list-hosts --syntax-check -C --check | v:-t --tags --skip-tags --start-at-task -i --inventory -u --user -e --extra-vars -l --limit -f --forks --private-key --key-file --vault-password-file
ansible-vault | rmm | Ansible で使う、パスワードなどを書いたファイルを暗号化する | +r:view version | +c:create | v:--vault-password-file
ansible-galaxy | cmm | Ansible の部品を取ってくる | +r:list info search version | +c:delete remove install init import | v:-r --role-file -p --roles-path
vagrant | rmm | 設定ファイル（Vagrantfile）から、仮想マシンを作って使う | +r:status version validate | +c:reload init push up
minikube | rmm | 手元のパソコンで、小さな Kubernetes を動かす | +r:status version logs | +c:start stop delete cp | v:--driver --cpus --memory
kind | rmm | コンテナの中で、試すための Kubernetes を動かす | +r:version | v:--name --config --image
k9s | m | Kubernetes の様子を端末の画面で見ながら、Pod を消すなどの操作もする | r:--readonly | v:-n --namespace --context
kubectx | rcc | Kubernetes の接続先の一覧を表示する。または、切り替える
kubens | rcc | Kubernetes の名前空間の一覧を表示する。または、切り替える
stern | r | Kubernetes の、いくつもの Pod のログをまとめて表示し続ける | v:-n --namespace -s --since --tail -l --selector -c --container
trivy | r | コンテナのイメージなどに、既知の脆弱性がないかを調べる | c:-o --output=結果を {v} に書き込む | v:--severity -f --format -o --output --exit-code
skopeo | rmm | コンテナのイメージを、取ってこずに調べる。または、別のレジストリ（保管場所）へコピーする | +r:inspect version | +c:delete copy | v:--src-tls-verify --dest-tls-verify
pm2 | rmm | Node.js などのプログラムを、落ちても起動し直しながら動かし続ける | +r:status show list ls info get version logs describe | +c:start stop restart reload delete set install uninstall update init reset | v:--name -n -i --instances --lines
etcdctl | rmm | etcd（Kubernetes などが使う、キーと値のデータベース）の値を、読んだり、書いたり、消したりする | +r:get version | +c:put | v:--endpoints --cacert --cert --key -w --write-out
vault | rmm | HashiCorp Vault（パスワードなどの保管庫）の値を、読んだり、書いたり、消したりする | +r:status list version | +c:delete enable disable put write | v:-address -namespace -ns -format -field -mount -version -versions -cas -method -path -policy -ttl -period -increment -explicit-max-ttl -default-lease-ttl -max-lease-ttl -description -accessor -wrap-ttl -key-shares -key-threshold -config -ca-cert -plugin
mosh | m | 切れにくい形で、別のパソコンにログインする（ssh の代わり） | v:--ssh -p --port
wg | rmm | WireGuard（暗号化した通信路）の様子を表示する。または、設定する | +r:show version | +c:remove set
wg-quick | rmm | WireGuard（暗号化した通信路）を、設定ファイルのとおりにつなぐ。または、切る | +r:version | +c:up down
rclone | rmm | S3 や Google ドライブなどのクラウドのストレージと、ファイルをやり取りする | +r:ls version check | +c:delete copy purge | v:--transfers --exclude --include
restic | rmm | ファイルを暗号化して、変わった分だけバックアップする | m:--password-command | +r:list ls version check diff snapshots stats dump | +c:init copy | v:-r --repo -o --option --password-command -t --target --password-file --exclude --tag --keep-daily --keep-weekly --keep-monthly --keep-yearly --keep-within --keep-last --max-age
tig | r | Git の履歴や変更を端末の画面で見る（q で終わる）
lazygit | m | Git の操作を端末の画面でメニューから選んでする | v:-p --path
lazydocker | m | Docker の様子を端末の画面で見ながら、コンテナを止めるなどの操作もする
memcached | m | データをメモリに置いて速く返すサーバー memcached を動かす | v:-m --memory-limit -p --port -u --user -l --listen -c --conn-limit
zfs | rmm | ZFS の領域（データセット）やスナップショットを、作ったり、調べたり、消したりする
 list=ls | r | データセット（ZFS の領域）の一覧を表示する | v:-t -o -d -s -S
 create | c | データセット（ZFS の領域）を作る | r:-n | v:-o -V
 destroy | c | ZFS の領域やスナップショットを消す | r:-n
 snapshot=snap | c | スナップショット（今の状態をそのまま残したもの）を取る | v:-o
 rollback | c | スナップショットを取った時の状態に戻す
 clone | c | スナップショットをもとに、書き込める領域を作る | v:-o
 promote | c | clone で作った領域を、もとの領域に頼らないものにする
 rename | c | ZFS の領域やスナップショットの名前を変える
 get | r | ZFS の設定の値を表示する | v:-o -s -t
 set | c | ZFS の設定を変える
 inherit | c | ZFS の設定を、上の領域から受け継ぐように戻す
 mount | rcc | マウントしている ZFS の領域の一覧を表示する | c:-a=マウントできるものを、すべてマウントする | v:-o
 unmount=umount | c | ZFS の領域を外す
 send | r | スナップショットの中身を、ほかへ送れる形で標準出力に出す | v:-i -I
 receive=recv | c | zfs send で出したものを受け取って、領域を作る | r:-n
 diff | r | スナップショットからあとに変わったファイルを表示する
 load-key | c | 暗号化した ZFS の領域の鍵を読み込む
zpool | rmm | ZFS のプール（いくつものディスクをまとめた置き場所）を、作ったり、調べたり、変えたりする
 status | r | ZFS のプールの状態と、エラーがないかを表示する
 list=ls | r | ZFS のプールの一覧と、空きを表示する | v:-o
 iostat | r | ZFS のプールの読み書きの量を表示する
 create | c | ディスクをまとめて、ZFS のプールを作る（ディスクの中のデータは消える） | r:-n | v:-o -O -m -R
 destroy | c | ZFS のプールを、中のデータごと消す
 add | c | ZFS のプールに、ディスクを加えて広げる | r:-n
 attach | c | ZFS のプールのディスクに、同じ中身を持つディスクを加える（ミラーにする）
 detach | c | ミラーから、ディスクを外す
 replace | c | ZFS のプールのディスクを取り替える
 remove | c | ZFS のプールから、ディスクを外す | r:-n
 scrub | c | ZFS のプールのデータが壊れていないかを、すべて読んで確かめる（壊れていれば直す）
 import | rcc | つないだディスクから、取り込める ZFS のプールを探して表示する | c:-a=見つかったものを、すべて使えるようにする | v:-d -R -o
 export | c | ZFS のプールを、ほかのマシンに移せるように切り離す
 get | r | ZFS のプールの設定の値を表示する | v:-o
 set | c | ZFS のプールの設定を変える
 history | r | ZFS のプールに対して実行したコマンドの記録を表示する
 clear | c | ZFS のプールの、エラーの数を 0 に戻す
 offline | c | ZFS のプールのディスクを、一時的に使わないようにする
 online | c | ZFS のプールのディスクを、また使うようにする
 trim | c | SSD に、ZFS のプールで使っていない所を知らせる
 upgrade | rcc | 新しい機能を使えるようにできる ZFS のプールを表示する | c:-a=すべてのプールに対して行う
borg | rmm | 同じ中身を 1 つにまとめて、変わった分だけバックアップする（BorgBackup） | m:--rsh | v:--lock-wait --rsh -r --repo
 init | c | バックアップの置き場所（リポジトリ）を作る | v:-e --encryption
 create | c | バックアップを取る | r:-n --dry-run | v:-e --exclude -C --compression --exclude-from
 extract | c | バックアップの中身を、今いるフォルダーに取り出す | r:-n --dry-run | v:--strip-components -e --exclude
 list | r | バックアップの一覧を表示する | v:--format --last
 info | r | バックアップの大きさなどを表示する
 prune | c | 古いバックアップを、残す数を決めて消す | r:-n --dry-run | v:-d --keep-daily -w --keep-weekly -m --keep-monthly -y --keep-yearly -H --keep-hourly --keep-last --keep-within -a --glob-archives -P --prefix
 delete | c | バックアップを消す | r:-n --dry-run
 compact | c | 消したバックアップの分の場所を空ける
 check | r | バックアップが壊れていないかを確かめる | c:--repair=壊れている所を直す
 mount | c | バックアップを、ファイルとして見られるようにマウントする
 umount | c | マウントしたバックアップを外す
 diff | r | 2 つのバックアップの違いを表示する
 rename | c | バックアップの名前を変える
 break-lock | c | 前の処理が残した、置き場所のロックを外す（ほかに使っていないときだけ）
notify-send | r | デスクトップに、お知らせを出す | v:-u --urgency -t --expire-time -i --icon -a --app-name -c --category
http=https | rmm | URL とデータをやり取りして、結果を見やすく表示する（HTTPie） | c:-d --download=返事をファイルに保存する | c:-o --output=返事を {v} に書き込む | t:--verify=サーバーの証明書を確かめるかを決める（no なら確かめない） | r:--offline | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export | v:-a --auth -o --output -p --print --verify --timeout -A --auth-type
dotnet | rmm | .NET（C# など）のプログラムを、作ったり、動かしたりする | r:--version
 new | c | ひな形から、新しいプロジェクトを作る | v:-n --name -o --output -f --framework
 run | m | 今いるフォルダーの .NET のプログラムを、作ってから動かす | v:-c --configuration -o --output -f --framework -r --runtime -v --verbosity --project --launch-profile
 build | c | .NET のプログラムを作る（ビルドする） | v:-c --configuration -o --output -f --framework -r --runtime -v --verbosity
 test | m | .NET のテストを動かす | v:-c --configuration -o --output -f --framework -r --runtime -v --verbosity --filter -l --logger
 publish | c | .NET のプログラムを、配れる形にまとめる | v:-c --configuration -o --output -f --framework -r --runtime -v --verbosity
 restore | c | 使うパッケージを取ってくる | v:-v --verbosity
 pack | c | .NET のプログラムを、NuGet のパッケージにまとめる | v:-c --configuration -o --output -f --framework -r --runtime -v --verbosity --version-suffix
 format | c | ソースコードの書き方をそろえる | r:--verify-no-changes | v:--include --exclude --severity
 nuget | cmm | NuGet のパッケージを公開したり、取ってくる先を変えたりする | +r:version verify | +c:delete push | v:-s --source -k --api-key -n --name
 remove | c | プロジェクトから、パッケージや、ほかのプロジェクトを外す
 list | r | プロジェクトが使っている、パッケージや、ほかのプロジェクトの一覧を表示する
 sln | rmm | まとめ（ソリューション）に入れるプロジェクトを表示する。または、加えたり外したりする | +r:status show list ls info get view inspect search version check validate verify diff logs log describe outdated which snapshots stats sources services dump export | +c:remove add
 workload | rmm | スマホや Web などの、作るものに合わせた追加の部品を、入れたり調べたりする | +r:list search version | +c:install uninstall update clean
 dev-certs | c | 開発で使う HTTPS の証明書を扱う | t:-c --check=あるかだけを調べる | m:-c --check | v:--export-path -p --password
 user-secrets | rmm | 開発で使う秘密の設定を、ソースコードの外に保存する | +r:list version | +c:remove set init
 msbuild | c | MSBuild（ビルドの仕組み）を、じかに動かす
 vstest | m | ビルドしてあるテストを動かす
 build-server | cmm | 裏で動いている、ビルドのためのサーバーを止める | +r:version
 help | r | 使い方を表示する
 store | c | よく使うライブラリを、いくつものプログラムで共有する置き場所に入れておく | v:-m --manifest -r --runtime -f --framework -o --output -w --working-dir
 fsi | m | F# を 1 行ずつ打って、すぐに動かす | v:--use --load --reference
 clean | c | 作ったもの（ビルドの結果）を消す | v:-c --configuration -o --output -f --framework -r --runtime -v --verbosity
 watch | m | ファイルが変わるたびに、作り直して動かす | v:--project
 add | c | プロジェクトに、パッケージや、ほかのプロジェクトを加える | v:-v --version
 tool | cmm | .NET の道具を、入れたり、消したり、一覧にしたりする | +r:list search version | +c:install uninstall update | v:--version
 ef | c | データベースの表の作り方の履歴（Entity Framework）を扱う | v:--project
pytest=py.test | m | Python のテストを動かす | m:--collect-only | v:-k -m --maxfail -n --tb --durations --junitxml
tsc | c | TypeScript のソースを調べて、JavaScript に変える | m:--noEmit --showConfig | r:-v --version | v:-p --project --outDir --outFile --rootDir --target --module
eslint | r | JavaScript などのソースに、間違いのもとになる書き方がないかを調べる | c:--fix=直せるものは、ファイルを書き換えて直す | c:-o --output-file=結果を {v} に書き込む | c:--cache=前の結果を .eslintcache に残しておき、変わったファイルだけを調べる | c:--cache-location=前の結果を {v} に残す | c:--init=質問に答えながら、設定を作る | v:--ext -c --config --max-warnings -f --format -o --output-file --cache-location
prettier | r | ソースの書き方をそろえて表示する | c:-w --write=ファイルを書き換える | t:-c --check=書き換えずに、そろっているかを調べる | v:--config --ignore-path
`;
}(typeof window === 'undefined' ? globalThis : window));
