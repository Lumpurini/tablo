#!/usr/bin/env python3
"""Збірка сторінки: src/storinka.html + src/css/*.css + src/js/*.js за порядком номерів → один html-файл.
python3 build.py            зібрати index.html
python3 build.py <файл>     зібрати в інший файл
python3 build.py --check    лише перевірити, що index.html відповідає src/
Код у src/js це шматки ОДНІЄЇ функції: разом вони складаються в один <script>, окремо не запускаються."""
import glob, hashlib, io, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: io.open(os.path.join(ROOT, p), encoding='utf-8', newline='').read()
join = lambda d, e: ''.join(rd(p) for p in sorted(glob.glob(os.path.join(ROOT, 'src', d, '*.' + e))))

def build():
    t = rd('src/storinka.html')
    # ?v= рахується з вмісту файла, щоб браузер не тримав стару версію
    t = re.sub(r'src="\./([\w.-]+\.js)\?v=\{\{v\}\}"', lambda m: 'src="./%s?v=%s"' % (m.group(1), hashlib.md5(rd(m.group(1)).encode('utf-8')).hexdigest()[:8]), t)
    return t.replace('{{css}}', join('css', 'css'), 1).replace('{{js}}', join('js', 'js'), 1)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['--check']:
        ok = rd('index.html') == build()
        print('index.html відповідає src/' if ok else 'index.html НЕ відповідає src/: запустіть python3 build.py')
        sys.exit(0 if ok else 1)
    out = a[0] if a else os.path.join(ROOT, 'index.html')
    io.open(out, 'w', encoding='utf-8', newline='').write(build())
    print('зібрано', out)
