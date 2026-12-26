# tablo
Lumpurini: табло показників.

- `classic.html` — вихідний файл сторінки (і попередній нейтральний дизайн). Усі зміни робити тут.
- `index.html` — жива Платформа з 27.12.2026, обидві теми в одному файлі. Складається командою `python3 tools/skin/build_skin.py live` із `tools/skin/src-teal.html` і `tools/skin/src-index.html` (код сторінок, зібраний `tools/build_nova.py`) + `tools/skin/*.css|js` + `tools/anim.js`. `teal.html` і `night.html` — переадресація. Руками не правити; `build_nova.py` у корені не запускати, бо він перепише `index.html` старим виглядом.
- `stara.html` / `stara-night.html` — попередня версія табло, запасна адреса на 1–2 тижні після переходу (збирається тією ж командою).
- `data.js` — завантаження даних.
