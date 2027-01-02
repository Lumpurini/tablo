#!/usr/bin/env bash
# Публікація ТЕСТОВОЇ сторінки з гілки claude/nova: збірка → перевірка → гілка → proba-kreatyvy.html у main. Живу сторінку не чіпає.
# bash publish-proba.sh "що змінено" ["рядки підпису"]
set -euo pipefail
cd "$(dirname "$0")"; [ -n "${1:-}" ] || { echo 'Напишіть, що змінено'; exit 1; }; T="${2:+

$2}"
python3 build.py; node check/check.js & A=$!; node check/zakryte.js & B=$!; node check/vkhid.js; wait $A; wait $B
git add -A; git diff --cached --quiet || git commit -qm "$1$T"; git push -q origin HEAD:claude/nova
P=$(mktemp -d)/pub; git fetch -q origin main; git worktree add -q --detach "$P" FETCH_HEAD; trap 'git worktree remove --force "$P"' EXIT
L=$(md5sum < "$P/index.html")
python3 - "$P" <<'P'
import sys,re,hashlib,io
p=sys.argv[1];h=lambda s:hashlib.md5(s.encode()).hexdigest()[:8];rd=lambda f:io.open(f,encoding='utf-8',newline='').read()
def one(s,a,b):assert s.count(a)==1,a;return s.replace(a,b+a)
d=rd('data.js')
if 'createBatch' not in d:d=one(d,"    reply: function (o) { return fbCall(","    createBatch: function (o) { return fbCall('action_feedback_create_batch', { p_items: o.items, p_batch: o.batch }); },\n")
if '__tabloSolomiia' not in d:raise SystemExit('у data.js немає Соломії: злийте main')
s,n=re.subn(r'src="\./data\.js\?v=\w+"','src="./data-proba.js?v=%s"'%h(d),rd('index.html'));assert n==1
w=lambda f,t:io.open(p+'/'+f,'w',encoding='utf-8',newline='').write(t)
w('data-proba.js',d);w('proba-kreatyvy.html',s);w('proba-kreatyvy-night.html',s)
P
[ "$L" = "$(md5sum < "$P/index.html")" ]
cd "$P"; git add -A; git status --short; git diff --cached --quiet || git commit -qm "Пробна сторінка: $1$T"; git push -q origin HEAD:main; git rev-parse HEAD
