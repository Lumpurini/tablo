# Проба нового вигляду: справжній код Платформи (teal/index) + знімок даних + skin.css/skin.js → один приватний артефакт з двома темами
import re,io,base64,sys
LIVE=sys.argv[1:2]==['live']  # жива Платформа: тема за часом доби, як і раніше
PROBA=LIVE or sys.argv[1:2]==['proba']
R='/home/user/tablo/';rd=lambda f:io.open(f,encoding='utf-8').read()
A=rd(R+'tools/skin/src-teal.html').split('\n');B=rd(R+'tools/skin/src-index.html').split('\n')
tok=re.compile(r'(#[0-9a-fA-F]{3,8}\b|rgba?\([0-9., %]*\))');N=lambda s:tok.sub('#',s)
import difflib
V={};out=[]
for op,a0,a1,b0,b1 in difflib.SequenceMatcher(None,[N(x) for x in A],[N(x) for x in B],autojunk=False).get_opcodes():
    if op!='equal': out+=A[a0:a1];continue
    for x,y in zip(A[a0:a1],B[b0:b1]):
        p=tok.split(x);q=tok.split(y)
        if not x.startswith(':root{') and not x.startswith('--'):
            for i in range(1,len(p),2):
                if p[i]!=q[i]: k=(p[i],q[i]);V.setdefault(k,'--q%d'%len(V));p[i]='var(%s)'%V[k]
        out.append(''.join(p))
t='\n'.join(out)
def sub(a,b):
    global t
    assert t.count(a)>=1,a[:60]
    t=t.replace(a,b,1)
i=t.index("<script>(function(){var ME='teal'");j=t.index('</script>',i)+9
t=t[:i]+"<script>try{document.documentElement.setAttribute('data-rt',localStorage.getItem('rt2')==='light'?'light':'teal')}catch(e){}</script>"+t[j:]
if LIVE:
    a="<script>try{document.documentElement.setAttribute('data-rt',localStorage.getItem('rt2')==='light'?'light':'teal')}catch(e){}</script>";assert a in t
    t=t.replace(a,'''<script>(function(){var H=document.documentElement;
function hour(){var z=['Europe/Kyiv','Europe/Kiev'];for(var i=0;i<z.length;i++){try{return +new Intl.DateTimeFormat('en-GB',{timeZone:z[i],hour:'2-digit',hour12:false}).format(new Date())%24}catch(e){}}return new Date().getHours()}
function byTime(){var h=hour();return (h>=16||h<7)?'night':'day'}
function want(){var w=byTime(),r=w;try{var o=JSON.parse(localStorage.getItem('tabloTheme')||'null');if(o&&o.per===w&&Date.now()-o.t<13*36e5&&o.v)r=o.v}catch(e){}return r==='day'?'light':'teal'}
function put(){var v=want();if(H.getAttribute('data-rt')===v)return;H.setAttribute('data-rt',v);Array.prototype.forEach.call(document.querySelectorAll('.rsw button'),function(q){q.classList.toggle('on',q.getAttribute('data-rt')===v)})}
put();setInterval(put,60000);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-rt]');if(!b)return;try{localStorage.setItem('tabloTheme',JSON.stringify({v:b.getAttribute('data-rt')==='light'?'day':'teal',per:byTime(),t:Date.now()}))}catch(x){}},true)})();</script>''',1)
for f in() if PROBA else('scrooge.png','scrooge-w1.png','scrooge-w2.png'): t=t.replace('src="%s"'%f,'src="data:image/png;base64,%s"'%base64.b64encode(open(R+f,'rb').read()).decode())
if not PROBA: t=re.sub(r'<link rel="(icon|apple-touch-icon)"[^>]*>','',t)
if not PROBA: t=re.sub(r'<script src="\./data\.js[^"]*"></script>',lambda m:'<script>'+rd('snap.js')+'</script>',t)
if not PROBA: t=re.sub(r'<script src="\./europe-map\.js[^"]*"></script>',lambda m:'<script>'+rd(R+'europe-map.js')+'</script>',t)
for f in(() if PROBA else ('calc-core.js','calc.js')): t=re.sub(r'<script src="\./%s[^"]*"></script>\n?'%re.escape(f),'',t)
PAL={'#6fbdb6':('#6fbdb6','#2b9a91'),'#a3c773':('#a9c97a','#83a356'),'#e3b85c':('#ffc857','#e0a62e'),'#f0c96a':('#ffc857','#c98a12'),'#ee7d72':('#ff7f6f','#dc5a4c'),'#e58fb2':('#ff86b3','#d9608f'),'#b993bd':('#b79bff','#8360d6'),'#8cc6d8':('#6fa8ff','#3f7be0'),'#7fc4bb':('#6fbdb6','#2b9a91'),'#172526':('#0c1718','#ffffff')}
V2={v:PAL.get(k[0],k) for k,v in V.items()}
for x,y in(('#5a9a94','var(--c-sales)'),('#e0a43a','var(--h2)'),('#e07a5f','var(--h4)'),('#d97706','var(--h2)'),('#e04f4f','var(--h4)')): t=t.replace(x,y)
q=':root{'+''.join('%s:%s;'%(v,k[0]) for v,k in V2.items())+'}:root[data-rt=light]{'+''.join('%s:%s;'%(v,k[1]) for v,k in V2.items())+'}\n'
k=t.rindex('</style>');t=t[:k]+q+rd('skin.css')+rd('els.css')+(rd('aud.css')+rd('soc.css')+rd('good.css')+rd('hlp.css') if PROBA and not LIVE else '')+t[k:]
if not PROBA: sub('{cab:pageCab,','{el1:pageEl1,el2:pageEl2,cab:pageCab,')
i=t.index('/* ПРОБА 2 (Ігор 18.12): анімація');j=t.index('</script>',i);t=t[:i]+rd(R+'tools/anim.js').rstrip()+'\n\n})();\n'+t[j:]
i=t.index("function cabLook(){");j=t.index("return '<div class=\"card\"><h3>Тема</h3>",i);k=t.index('</a>\'}).join',j)
t=t[:i]+"function cabLook(){var me=document.documentElement.getAttribute('data-rt');var T=[['light','Світла','#fdfaf7','#2b9a91'],['teal','Бірюзова','#172526','#6fbdb6']];"+t[j:k].replace('<a href="#" data-theme=','<button type="button" data-rt=')+"</button>'}).join"+t[k+len("</a>'}).join"):]
sub('window.__tabloDebug=function()',rd('skin.js')+('' if PROBA else rd('demo.js'))+rd('els.js')+rd('all.js')+rd('alr.js')+rd('fb.js')+(rd('aud.js')+rd('soc.js')+rd('good.js')+rd('hlp-oai.js')+rd('hlp-goo.js')+rd('hlp.js')+rd('fest.js') if PROBA and not LIVE else '')+'\nwindow.__tabloDebug=function()')
t,nn=re.subn(r'<span class="sclg"><img class="scd" src="([^"]*)" alt="">.*?</span></span></span>',lambda m:'<span class="sclg"><span class="scb"><img src="\'+esc(CFG.brand.logo)+\'" alt=""></span><span class="sct">\'+esc(CFG.brand.word)+\'<em>\'+esc(CFG.brand.word2)+\'</em></span></span></span>',t);assert nn>=1
t=t.replace('</title>','</title><link href="https://fonts.googleapis.com/css2?family=Onest:wght@300;400;500;600;700&display=swap" rel="stylesheet">',1) if PROBA else re.sub(r'<title>.*?</title>','<title>Платформа, новий вигляд</title><meta name="claude:search" content="Проба нового вигляду сторінок продажів і юніт-економіки: ті самі показники й фільтри, стовпчики порівняння за місяцями, теплова карта днів тижня, бірюзова й світла теми."><link href="https://fonts.googleapis.com/css2?family=Onest:wght@300;400;500;600;700&display=swap" rel="stylesheet">',t,1)
t=t.replace("var a=document.getElementById('app');if(!a||!D)return;sw(a)","var a=document.getElementById('app');if(!a||!D)return;a.toggleAttribute('data-g',S.tab==='goods');sw(a)")
io.open('live.html' if LIVE else 'proba.html' if PROBA else 'index.html','w',encoding='utf-8').write(t);print(len(t),len(V),re.findall(r'(?:src|href)="(?!data:|#|https://fonts)[^"\']{3,60}"',t)[:6])

import os
if PROBA: sys.exit()
for f,n,q in(('hrafiky','Нові елементи: графіки','el1'),('elementy','Нові елементи: кнопки, календар, таблиці','el2'),('tablytsia','Нові елементи: звичайна таблиця','goods')):
    os.makedirs(f,exist_ok=True);u=re.sub(r'<title>.*?</title>','<title>%s</title>'%n,t,1)
    h="'#tab=goods&gp=prev&pn='+encodeURIComponent('y:Заробіток з продажу')" if q=='goods' else "'#tab=%s'"%q
    a='<script>try{document.documentElement.setAttribute';assert a in u
    u=u.replace(a,"<script>if(location.hash.length<2)history.replaceState(null,'',location.pathname+location.search+"+h+")</script>\n"+a,1)
    io.open(f+'/index.html','w',encoding='utf-8').write(u)
