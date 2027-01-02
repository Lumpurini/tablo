#!/usr/bin/env bash
# Публікація живої сторінки: збірка → перевірка → main. Без успішної перевірки нічого не відправляє.
# bash publish.sh "що змінено"      Відкотити: git revert <номер зміни>, потім git push origin HEAD:main
set -euo pipefail
cd "$(dirname "$0")"; [ -n "${1:-}" ] || { echo 'Напишіть, що змінено'; exit 1; }
python3 build.py; node check/check.js & A=$!; node check/zakryte.js & B=$!; node check/vkhid.js; wait $A; wait $B
git fetch -q origin main; git merge-base --is-ancestor origin/main HEAD || { echo 'У main є новіші зміни: спершу злийте їх'; exit 1; }
git add -A; git status --short; git commit -qm "Жива Платформа: $1${2:+

$2}"; git push -q origin HEAD:main; git rev-parse HEAD
