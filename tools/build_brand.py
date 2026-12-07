#!/usr/bin/env python3
"""Збирає brand.html: те саме табло (index.html) у фірмових кольорах сайту lumpurini.com.
Запуск із кореня репозиторію: python3 tools/build_brand.py
Кольори сайту: текст #3f342e, тло #fdfaf7 / #ffffff, акцент #eb7542, пісочний #bba17e; шрифт Nunito.
Кольори логотипу: бірюзовий #669999, персиковий #f09b77."""
import re, io
src = io.open('index.html', encoding='utf-8').read()

ROOT = (":root{--bg:#fdfaf7;--panel:#ffffff;--panel2:#f8f0e9;--line:#ebe0d6;--grid:#e9ded4;--fg:#3f342e;--mute:#7b6c62;--dim:#a59689;\n"
"--c-allegro:#eb7542;--c-site:#4f8f8f;--c-amazon:#d9a441;--c-ttshop:#d9709b;--c-igd:#9a6f9e;--c-ttd:#6fb0c4;\n"
"--c-free:#4f8f8f;--c-paid:#d9a441;--c-sales:#4f8f8f;--c-profit:#7fa650;--c-spend:#d9534a;--c-units:#9a6f9e;--c-prev:#b9aca1;\n"
"--ok:#4d8a2e;--okbg:rgba(127,166,80,.18);--bad:#c8423a;--badbg:rgba(217,83,74,.13)}")
a = src.index(':root{'); b = src.index('}', src.index('--badbg', a)) + 1
out = src[:a] + ROOT + src[b:]

MAP = {  # темна тема -> фірмова світла
 '#3b82f6':'#4f8f8f', '#2563eb':'#3d7a7a', '#93c5fd':'#3d7a7a', '#8b5cf6':'#9a6f9e', '#c4b5fd':'#7d5482',
 '#22c55e':'#7fa650', '#4ade80':'#4d8a2e', '#f59e0b':'#d9a441', '#fbbf24':'#c2820f', '#fcd34d':'#8a5a06',
 '#eab308':'#d9a441', '#f87171':'#d9534a', '#fca5a5':'#b8392f', '#ef4444':'#d9534a', '#fb7185':'#e08a84',
 '#ec4899':'#d9709b', '#e879f9':'#b98ac4', '#06b6d4':'#6fb0c4', '#14b8a6':'#5fa8a0', '#a3e635':'#9aa86b',
 '#f97316':'#eb7542', '#94a3b8':'#b0a195', '#7f8aa3':'#a59689', '#6f768a':'#a59689', '#9aa1b5':'#7b6c62',
 '#4b5368':'#cdbfb3', '#3b4a6b':'#d8cabe', '#2a3040':'#efe5dc', '#262b38':'#ebe0d6', '#cfd3e0':'#5a4c44',
 '#e8eaf2':'#3f342e', '#0b0d12':'#ffffff', '#14171f':'#ffffff', '#1a1e28':'#f8f0e9', '#202534':'#f8f0e9',
 '#1a1f2c':'#f8f0e9', '#0f1218':'#ffffff', '#64748b':'#b9aca1',
}
head, rest = out[:out.index(ROOT)+len(ROOT)], out[out.index(ROOT)+len(ROOT):]
rest = re.sub(r'#[0-9a-fA-F]{6}\b', lambda m: MAP.get(m.group(0).lower(), m.group(0)), rest)
for k, v in {'rgba(59,130,246,':'rgba(79,143,143,', 'rgba(147,197,253,':'rgba(79,143,143,', 'rgba(248,113,113,':'rgba(217,83,74,',
             'rgba(0,0,0,.5)':'rgba(63,52,46,.16)', 'rgba(0,0,0,.6)':'rgba(63,52,46,.25)', 'rgba(0,0,0,.65)':'rgba(63,52,46,.35)',
             'rgba(0,0,0,.45)':'rgba(63,52,46,.3)', 'rgba(0,0,0,.06)':'rgba(63,52,46,.05)'}.items():
    rest = rest.replace(k, v)
out = head + rest

out = out.replace('family=Onest:wght@400;500;600;700', 'family=Nunito:wght@400;500;600;700;800')
out = out.replace('font-family:Onest,', 'font-family:Nunito,')
out = out.replace('<title>Lumpurini · Табло показників</title>', '<title>Lumpurini · Табло показників (фірмовий стиль)</title>')
br = '<span class="br">Lumpurini<small>Табло показників</small></span>'
assert out.count(br) == 1
out = out.replace(br, '<span class="br"><img class="blogo" src="lumpurini-logo.svg" alt="lumpurini"><small>Табло показників</small></span>')

EXTRA = """
/* фірмовий стиль: округлі форми, як на сайті */
body{font-size:15px}
h1{font-weight:800;letter-spacing:-.01em}
.card{border-radius:18px;box-shadow:0 2px 10px rgba(63,52,46,.06)}
.chip,.tab,.sb{border-radius:999px}
.sb{padding:10px 14px}
.side{background:#fff}
.side .br{font-size:0}.side .br small{font-size:12px}
.blogo{display:block;height:42px;width:auto;margin:2px 0 4px}
.sb.on{background:#fdf0e9;color:#3f342e}.sb.on svg{color:#eb7542}
.tab.on{background:#3f342e;color:#fff}
.tab.now{color:#3d7a7a}.tab.now.on{background:#4f8f8f;color:#fff}
.tab.mon{color:#b8582c}.tab.mon.on{background:#eb7542;color:#fff}
.chip.on{background:#fdf0e9;border-color:#eb7542;color:#3f342e}
.kv{font-weight:800}
.warn{background:#fdf0e9;border-color:#f3c3a8;color:#8a4a22}
.lead2{background:#fdf0e9;border-left-color:#eb7542}.lead2 b{color:#c8423a}
.mkt{background:#eef5f5}.mkt b{color:#2f6f6f}
th{color:var(--mute)}
"""
i = out.index('</style>')
out = out[:i] + EXTRA + out[i:]
io.open('brand.html', 'w', encoding='utf-8').write(out)
print('brand.html', len(out))
