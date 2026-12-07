#!/usr/bin/env python3
"""Збирає основне табло у фірмовому стилі з вихідного файла classic.html:
index.html (денна версія) і night.html (нічна). Запуск із кореня репозиторію: python3 tools/build_brand.py.
index.html і night.html руками НЕ правити: усі зміни робити в classic.html і перезбирати.
Нічна версія вмикається сама о 17:00, денна о 07:00 за Києвом; ручний вибір діє до наступного перемикання.
Кольори сайту lumpurini.com: текст #3f342e, тло #fdfaf7 / #ffffff, акцент #eb7542, пісочний #bba17e; шрифт Nunito.
Кольори логотипу: бірюзовий #669999, персиковий #f09b77. Скруглення лишаються як в основній версії."""
import re, io
SRC = {'classic.html': io.open('classic.html', encoding='utf-8').read()}
import os
if os.path.exists('classic-menu.html'):
    SRC['classic-menu.html'] = io.open('classic-menu.html', encoding='utf-8').read()

DAY = dict(
 file='index.html', name='day', logo='lumpurini-logo.svg', other=('night.html', 'Нічна версія', 'night'),
 root=(":root{--bg:#fdfaf7;--panel:#ffffff;--panel2:#f8f0e9;--line:#ebe0d6;--grid:#e9ded4;--fg:#3f342e;--mute:#7b6c62;--dim:#a59689;\n"
  "--c-allegro:#eb7542;--c-site:#4f8f8f;--c-amazon:#d9a441;--c-ttshop:#d9709b;--c-igd:#9a6f9e;--c-ttd:#6fb0c4;\n"
  "--c-free:#4f8f8f;--c-paid:#d9a441;--c-sales:#4f8f8f;--c-profit:#7fa650;--c-spend:#d9534a;--c-units:#9a6f9e;--c-prev:#b9aca1;\n"
  "--ok:#4d8a2e;--okbg:rgba(127,166,80,.18);--bad:#c8423a;--badbg:rgba(217,83,74,.13)}"),
 map={
  '#3b82f6':'#4f8f8f', '#2563eb':'#3d7a7a', '#93c5fd':'#3d7a7a', '#8b5cf6':'#9a6f9e', '#c4b5fd':'#7d5482',
  '#22c55e':'#7fa650', '#4ade80':'#4d8a2e', '#f59e0b':'#d9a441', '#fbbf24':'#c2820f', '#fcd34d':'#8a5a06',
  '#eab308':'#d9a441', '#f87171':'#d9534a', '#fca5a5':'#b8392f', '#ef4444':'#d9534a', '#fb7185':'#e08a84',
  '#ec4899':'#d9709b', '#e879f9':'#b98ac4', '#06b6d4':'#6fb0c4', '#14b8a6':'#5fa8a0', '#a3e635':'#9aa86b',
  '#f97316':'#eb7542', '#94a3b8':'#b0a195', '#7f8aa3':'#a59689', '#6f768a':'#a59689', '#9aa1b5':'#7b6c62',
  '#4b5368':'#cdbfb3', '#3b4a6b':'#d8cabe', '#2a3040':'#efe5dc', '#262b38':'#ebe0d6', '#cfd3e0':'#5a4c44',
  '#e8eaf2':'#3f342e', '#0b0d12':'#ffffff', '#14171f':'#ffffff', '#1a1e28':'#f8f0e9', '#202534':'#f8f0e9',
  '#1a1f2c':'#f8f0e9', '#0f1218':'#ffffff', '#64748b':'#b9aca1'},
 rgba={'rgba(59,130,246,':'rgba(79,143,143,', 'rgba(147,197,253,':'rgba(79,143,143,', 'rgba(248,113,113,':'rgba(217,83,74,',
  'rgba(0,0,0,.5)':'rgba(63,52,46,.16)', 'rgba(0,0,0,.6)':'rgba(63,52,46,.25)', 'rgba(0,0,0,.65)':'rgba(63,52,46,.35)',
  'rgba(0,0,0,.45)':'rgba(63,52,46,.3)', 'rgba(0,0,0,.06)':'rgba(63,52,46,.05)'},
 extra="""
.card{box-shadow:0 2px 10px rgba(63,52,46,.06)}
.side{background:#fff}
.sb.on{background:#fdf0e9;color:#3f342e}.sb.on svg{color:#eb7542}
.tab.on{background:#3f342e;color:#fff}
.tab.now{color:#3d7a7a}.tab.now.on{background:#4f8f8f;color:#fff}
.tab.mon{color:#b8582c}.tab.mon.on{background:#eb7542;color:#fff}
.chip.on{background:#fdf0e9;border-color:#eb7542;color:#3f342e}
.warn{background:#fdf0e9;border-color:#f3c3a8;color:#8a4a22}
.lead2{background:#fdf0e9;border-left-color:#eb7542}.lead2 b{color:#c8423a}
.mkt{background:#eef5f5}.mkt b{color:#2f6f6f}
.blogo{height:50px;margin:-4px 0 -4px -6px}
""")

NIGHT = dict(
 file='night.html', name='night', logo='lumpurini-logo-light.svg', other=('./', 'Денна версія', 'day'),
 root=(":root{--bg:#2b231f;--panel:#352c27;--panel2:#41362f;--line:#4f423a;--grid:#55473e;--fg:#f6ede5;--mute:#c4b4a7;--dim:#958478;\n"
  "--c-allegro:#f08a5c;--c-site:#7fbcbc;--c-amazon:#e3b85c;--c-ttshop:#e58fb2;--c-igd:#b993bd;--c-ttd:#8cc6d8;\n"
  "--c-free:#7fbcbc;--c-paid:#e3b85c;--c-sales:#7fbcbc;--c-profit:#a3c773;--c-spend:#ee7d72;--c-units:#b993bd;--c-prev:#857469;\n"
  "--ok:#b4d889;--okbg:rgba(163,199,115,.18);--bad:#f39489;--badbg:rgba(238,125,114,.18)}"),
 map={
  '#3b82f6':'#5fa3a3', '#2563eb':'#4f8f8f', '#93c5fd':'#9ed0d0', '#8b5cf6':'#b993bd', '#c4b5fd':'#d6b8d9',
  '#22c55e':'#a3c773', '#4ade80':'#b4d889', '#f59e0b':'#e3b85c', '#fbbf24':'#f0c96a', '#fcd34d':'#f3d58c',
  '#eab308':'#e3b85c', '#f87171':'#ee7d72', '#fca5a5':'#f7b0a8', '#ef4444':'#ee7d72', '#fb7185':'#f0a09a',
  '#ec4899':'#e58fb2', '#e879f9':'#cfa6d8', '#06b6d4':'#8cc6d8', '#14b8a6':'#7fc4bb', '#a3e635':'#bccb8a',
  '#f97316':'#f08a5c', '#94a3b8':'#a89789', '#7f8aa3':'#958478', '#6f768a':'#958478', '#9aa1b5':'#c4b4a7',
  '#4b5368':'#6d5c51', '#3b4a6b':'#6d5c51', '#2a3040':'#4a3d35', '#262b38':'#4f423a', '#cfd3e0':'#e3d6cb',
  '#e8eaf2':'#f6ede5', '#0b0d12':'#2b231f', '#14171f':'#352c27', '#1a1e28':'#41362f', '#202534':'#41362f',
  '#1a1f2c':'#41362f', '#0f1218':'#2b231f', '#64748b':'#857469'},
 rgba={'rgba(59,130,246,':'rgba(127,188,188,', 'rgba(147,197,253,':'rgba(127,188,188,', 'rgba(248,113,113,':'rgba(238,125,114,'},
 extra="""
.sb.on{background:#41362f;color:#f6ede5}.sb.on svg{color:#f08a5c}
.tab.on{background:#f6ede5;color:#2b231f}
.tab.now{color:#9ed0d0}.tab.now.on{background:#5fa3a3;color:#1f2b2b}
.tab.mon{color:#f3a57f}.tab.mon.on{background:#f08a5c;color:#2b231f}
.chip.on{background:#41362f;border-color:#f08a5c;color:#f6ede5}
.warn{background:rgba(240,138,92,.12);border-color:rgba(240,138,92,.4);color:#f6c3a6}
.lead2{background:rgba(240,138,92,.1);border-left-color:#f08a5c}.lead2 b{color:#f7b0a8}
.mkt{background:rgba(127,188,188,.12)}.mkt b{color:#9ed0d0}
""")

COMMON = """
/* фірмовий стиль Lumpurini */
h1{font-weight:800;letter-spacing:-.01em}
.kv{font-weight:800}
.side .br{font-size:0}.side .br small{font-size:12px}
.blogo{display:block;height:42px;width:auto;margin:2px 0 4px}
.thsw{display:block;margin:10px 4px 0;padding:8px 10px;border:1px solid var(--line);border-radius:8px;color:var(--mute);text-decoration:none;font-size:13px;text-align:center}
.thsw:hover{color:var(--fg);background:var(--panel2)}
body.min .thsw{display:none}
th{color:var(--mute)}
"""

AUTO = r"""(function(){var ME='__ME__',FILE={day:'__DAY__',night:'__NIGHT__'};
function kyivHour(){var z=['Europe/Kyiv','Europe/Kiev'];for(var i=0;i<z.length;i++){try{return +new Intl.DateTimeFormat('en-GB',{timeZone:z[i],hour:'2-digit',hour12:false}).format(new Date())%24}catch(e){}}return new Date().getHours()}
function byTime(){var h=kyivHour();return (h>=17||h<7)?'night':'day'}
function want(){var w=byTime();try{var o=JSON.parse(localStorage.getItem('tabloTheme')||'null');if(o&&o.per===w&&Date.now()-o.t<13*36e5)return o.v}catch(e){}return w}
function check(){var w=want();if(w!==ME)location.replace(FILE[w]+location.hash)}
check();setInterval(check,60000);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.thsw');if(!a)return;e.preventDefault();var v=a.getAttribute('data-theme');try{localStorage.setItem('tabloTheme',JSON.stringify({v:v,per:byTime(),t:Date.now()}))}catch(x){}location.replace(FILE[v]+location.hash)});
})();"""

def build(t, src='classic.html', files=('./', 'night.html')):
    src = SRC[src]
    a = src.index(':root{'); b = src.index('}', src.index('--badbg', a)) + 1
    head, rest = src[:a] + t['root'], src[b:]
    rest = re.sub(r'#[0-9a-fA-F]{6}\b', lambda m: t['map'].get(m.group(0).lower(), m.group(0)), rest)
    for k, v in t['rgba'].items():
        rest = rest.replace(k, v)
    out = head + rest
    out = out.replace('family=Onest:wght@400;500;600;700', 'family=Nunito:wght@400;500;600;700;800')
    out = out.replace('font-family:Onest,', 'font-family:Nunito,')
    out = out.replace('<title>Lumpurini · Табло показників</title>', '<title>Lumpurini · Табло показників</title>')
    br = '<span class="br">Lumpurini<small>Табло показників</small></span>'
    assert out.count(br) == 1
    out = out.replace(br, '<span class="br"><img class="blogo" src="%s" alt="lumpurini"><small>Табло показників</small></span>' % t['logo'])
    # перемикач день/ніч: ручний вибір запам'ятовується до наступного перемикання за часом
    ft = '<div class="ft">'
    assert out.count(ft) == 1, out.count(ft)
    sw = '<a class="thsw" href="%s" data-theme="%s">%s</a>' % (t['other'][0], t['other'][2], t['other'][1])
    out = out.replace(ft, sw + ft)
    auto = AUTO.replace('__ME__', t['name']).replace('__DAY__', files[0]).replace('__NIGHT__', files[1])
    h = out.index('<meta name="viewport"')
    out = out[:h] + '<script>' + auto + '</script>\n' + out[h:]
    out = out.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- ЗГЕНЕРОВАНО з classic.html командою python3 tools/build_brand.py. Не правити руками. -->', 1)
    i = out.index('</style>')
    out = out[:i] + COMMON + t['extra'] + out[i:]
    io.open(t['file'], 'w', encoding='utf-8').write(out)
    print(t['file'], len(out))

for t in (DAY, NIGHT):
    build(t)

# Пробна версія з новим меню (07.12.2026): вихідний файл classic-menu.html -> menu.html (денна) і menu-night.html (нічна).
if 'classic-menu.html' in SRC:
    for t in (dict(DAY, file='menu.html', other=('menu-night.html', 'Нічна версія', 'night')),
              dict(NIGHT, file='menu-night.html', other=('menu.html', 'Денна версія', 'day'))):
        build(t, 'classic-menu.html', ('menu.html', 'menu-night.html'))

STUB = '<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Lumpurini · Табло показників</title><script>location.replace("%s"+location.hash)</script></head><body><a href="%s">Табло показників</a></body></html>\n'
for f, to in (('brand.html', './'), ('brand-night.html', 'night.html')):
    io.open(f, 'w', encoding='utf-8').write(STUB % (to, to))
