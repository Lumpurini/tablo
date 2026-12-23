#!/usr/bin/env python3
"""ОСНОВНЕ табло (з 09.12.2026): index.html (світла), night.html (темна), teal.html (темна бірюзова).
Бере classic.html, накладає зміни нижче (tools/nova.js, tools/nova.css) і збирає у фірмовому стилі.
Стара версія stara*.html прибрана 09.12.2026 (тепер переадресація). Згенеровані файли руками не правити.
Запуск із кореня репозиторію: python3 tools/build_nova.py"""
import io, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import build_brand as B

s = B.SRC['classic.html']

def R(a, b, n=1):
    global s
    assert s.count(a) >= 1, 'немає: ' + a[:70]
    s = s.replace(a, b, n)

JS = io.open(os.path.join(os.path.dirname(__file__), 'nova.js'), encoding='utf-8').read()
CSS = io.open(os.path.join(os.path.dirname(__file__), 'nova.css'), encoding='utf-8').read()

# стан і адреса
# Воронка: без плашки «Ринок», без кільця оплат, плитки з порівнянням
R("var h=periodSeg('fp',S.fp,fnFind)+(/europe/i.test(mc)?MKT:'<div class=\"sub\" style=\"margin:0 0 14px\">Інтернет-магазин lumpurini.com, '+geo+'</div>');", "var h='';")
R("""  var pm=P.payment_methods||[],a2=pm.length?ring(pm.map(function(x){return {name:PAY_UA[x.payment_method]||x.payment_method,value:+x.orders||0,tl:'Замовлень',tv:num(x.orders)}}),num(P.shopify_orders),'замовлень'):'<div class="mut">Замовлень за період не було.</div>';
  h+='<div class="grid ftop">'+(ga?kpi('Зайшли на сайт',num(all.steps[0].users),'','людей за період'):'')+
    kpi('Кинуті оформлення',num(ab.count),'','на суму '+num(ab.total_pln)+' zł · без перевірочних покупок команди')+
    '<div class="card rmini"><div class="kl">Покупки за способами оплати</div>'+a2+'</div></div>';""", "  h+=fnTiles(P,all,ga,ab);")
# Соцмережі: без картки «Як читати»
R("""  if((M.notes||[]).length)h+='<div style="height:16px"></div><div class="card"><h3>Як читати</h3><ul class="howl">'+M.notes.map(function(n){return '<li>'+esc(n)+'</li>'}).join('')+'</ul></div>';""", "")
# Версія скриптів у посиланні: браузер не візьме стару копію з кешу після оновлення
import hashlib as _h
def _v(f): return _h.md5(open(f,'rb').read()).hexdigest()[:8]
for _f in ('data.js','europe-map.js','calc-core.js','calc.js'):
    R('<script src="./%s"></script>' % _f, '<script src="./%s?v=%s"></script>' % (_f, _v(_f)))
R("euc:'',ue:''};", "euc:'',ue:'',gp:'prev',gf:'',gt:'',cmp:'m',cg:'w7',cpl:'',cx:'',ft:'',fc:'',fs:'',alo:'',uc:'',wp:'',wc:'',wx:'0',wu:''};")
R("'card='+encodeURIComponent(S.card||'')].join('&')}",
  "'gp='+(S.gp||''),'cg='+(S.cg||''),'cpl='+encodeURIComponent(S.cpl||''),'gf='+(S.gf||''),'gt='+(S.gt||''),'cmp='+(S.cmp||''),'ft='+(S.ft||''),'fc='+encodeURIComponent(S.fc||''),'fs='+encodeURIComponent(S.fs||''),'uc='+(S.uc||''),'wp='+encodeURIComponent(S.wp||''),'wc='+(S.wc||''),'wx='+(S.wx||''),'wu='+(S.wu||''),'card='+encodeURIComponent(S.card||'')].join('&')}")

# меню
a = s.index("var TABS=[['home'"); b = s.index("var SOON={")
s = s[:a] + """var TABS=[['alr','Тривоги','alr',0],['sales','Продажі','sal',0],
  ['acq','Залучення покупців','acq',0,1],['cre','Meta','acq',0,0,'Креативи'],['crt','TikTok','acq',0,0,'Креативи'],
  ['adsm','Реклама','acq',0],['gads','Google','acq',0,0,'Реклама:'],['aalg','Allegro','acq',0,0,'Реклама:'],['aamz','Amazon','acq',0,0,'Реклама:'],['agpt','ChatGPT','acq',0,0,'Реклама:'],
  ['free','Інші джерела','acq',0],['soc','Соцмережі','acq',0,1],
  ['funnel','Воронка сайту','acq',0],['adal','Реклама: де горить','acq',0,1],
  ['abc','ABC-аналіз','tov',0],['stock','Замовлення зараз','tov',0],['soon','Скоро закінчиться','tov',0],['surplus','Надлишок','tov',0],
  ['goods','Юніт-економіка','unit',0],['price','Ціни й націнка','unit',0],['whatif','Симулятор ціни','unit',0],['cost','Собівартість','unit',0],
  ['deliv','Доставка','dlv',0],['thr','Тест порогу 300 zł','dlv',0,1],['ret','Повернення','dlv',0],
  ['europe','Європа','eur',0],
  ['calc','Калькулятор собівартості','act',0],['ctest','Тест калькулятора','act',0,1],['cnova','Новий калькулятор собівартості','act',0,1],['prices','Ціни','act',0,1],['order','Замовлення товару','act',0],['cbat','Партії','act',0,1],['cwac','Середня собівартість','act',0,1],['csku','Товари','act',0,1],['cord','Замовлення й оплати','act',0,1],['csup','Постачальники','act',0,1],
  ['admin','Огляд','adm',0],['people','Люди й доступи','adm',0],['acts','Права на дії','adm',0],['ajr','Журнал','adm',0],['aint','Інтеграції','adm',0],['abot','Боти','adm',0],['adoc','Скіли й документи','adm',0],
  ['cab','Мої дії й патерни','cab',0,1],['cabd','Що показувати','cab',0,1],['cabp','Про що сповіщати','cab',0,1],['cabv','Вигляд','cab',0,1]];
""" + s[b:]
a = s.index("  var SECS=[["); b = s.index("\n", a)
s = s[:a] + "  IC.sal=IC.eco;IC.acq=IC.adv;IC.eur=IC.chan;var SECS=[['sal','Продажі','sales'],['acq','Залучення покупців','acq'],['tov','Товар','abc'],['unit','Заробіток','goods'],['dlv','Доставка','deliv'],['eur','Європа','europe'],['alr','Тривоги','alr']];IC.act=IC.act||IC.cost;IC.adm=IC.adm||'<svg viewBox=\"0 0 24 24\"><path d=\"M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z\"/><path d=\"M9 12l2 2 4-4\"/></svg>';if(window.TABLO_USER&&TABLO_USER.admin)SECS.push(['adm','Адмін-панель','admin']);" + s[b:]
R("'<span>'+x[1]+(SOON[x[0]]?'<small class=\"soon\">у розробці</small>':'')+'</span></button>';",
  "'<span>'+x[1]+(SOON[x[0]]?'<small class=\"soon\">у розробці</small>':'')+(x[0]==='alr'&&alrN()?'<small class=\"abadge\">'+alrN()+'</small>':'')+'</span></button>';")
R("var on=sec===x[0]||(sec==='act'&&x[0]==='cost');", "var on=sec===x[0]||(sec==='act'&&x[0]===(S.tab==='order'?'tov':'unit'));")
R("if(t[5]&&t[5]!==g0){g0=t[5];b+=", "if(t[5]&&t[5]!==g0){g0=t[5];if(!/:$/.test(t[5]))b+=")
R("if(tt[5])bc.push(tt[5]);", "if(tt[5])bc.push(tt[5].replace(/:$/,''));")
# Розбір Impeccable 21.12: «Куди йдуть 100 zł» — одна смуга на 100 % з цифрами замість стовпчиків
R("""  var wf=fk.length?bars({cats:fk,fmt:function(v){return nf(v,1)+' zł'},w:640,h:300,series:parts.map(function(pp){return {name:pp[0],color:pp[2],values:fk.map(function(n){var o=full[n];return 100*(+o[pp[1]]||0)/o.sale_net_pln})}})}):'<div class="mut">Немає замовлень, де відомі всі витрати.</div>';""",
  """  var wf=fk.length?'<div class="u100">'+fk.map(function(n){var o=full[n],V=parts.map(function(pp){return 100*(+o[pp[1]]||0)/o.sale_net_pln});return '<div class="u1"><div class="u1h"><b>'+esc(n)+'</b><span class="mut">продаж '+zl(o.sale_net_pln)+'</span></div><div class="u1b">'+parts.map(function(pp,i){return V[i]>0?'<i style="width:'+V[i].toFixed(2)+'%;background:'+pp[2]+'"></i>':''}).join('')+'</div><div class="u1l">'+parts.map(function(pp,i){return Math.abs(V[i])<.05?'':'<span><i style="background:'+pp[2]+'"></i>'+pp[0]+'<b>'+nf(V[i],1)+' zł</b></span>'}).join('')+'</div></div>'}).join('')+'</div>':'<div class="mut">Немає замовлень, де відомі всі витрати.</div>';""")
R("Доставка за наш рахунок — плата перевізнику мінус доставка, яку оплатив покупець. Наведіть на стовпчик, щоб побачити кожну витрату.", "Доставка за наш рахунок — плата перевізнику мінус доставка, яку оплатив покупець.")
R("if(x[0]==='adv'&&(S.tab==='cre'", "if(x[0]==='acq'&&(crTab()")
R("return k0==='s'?'chan':k0==='c'?'adv':(k0==='b'||k0==='o')?'cost':'unit'}", "return k0==='s'?'sal':k0==='c'?'acq':(k0==='b'||k0==='o')?'act':'tov'}")
R("return t?t[2]:'eco'}", "return t?t[2]:(/^c(bat|wac|sku|ord|sup)$/.test(S.tab)?'unit':'sal')}")
R("if(sec==='cost'||sec==='adm'", "if(S.tab==='cost'||sec==='act'||sec==='adm'||sec==='cab'")
R("if(S.tab==='funnel')bc.push(chName(SHOP));", "")

# сторінки
R("function hNote(){", "function hNote(){return '';")
R("sec==='adm'?'Люди й доступи':'Дії'", "sec==='cab'?'Мій кабінет':sec==='adm'?'Адмін-панель':'Дії'")
R("cbat:pageCost,cwac:pageCost,csku:pageCost,cord:pageCost,csup:pageCost,actin:pageAct,actfix:pageAct", "order:pageOrder,calc:pageCalc,ctest:pageCalcTest,cnova:pageCalcNew,prices:pagePrices,acts:pageActs,admin:pageAdmin,ajr:pageAjr,aint:pageAint,abot:pageAbot,adoc:pageAdoc,cabd:pageCab,cabp:pageCab,cabv:pageCab,cbat:pageCalc,cwac:pageCalc,csku:pageCalc,cord:pageCalc,csup:pageCalc")
R("body=(ck==='b'||ck==='o')?pageCost():", "body=(ck==='b'||ck==='o')?pageCalc():")
R("(canCalc()?'<div class=\"cbtns\"><button class=\"cbtn pri\" data-go=\"tab=actin\">+ Прихід</button><button class=\"cbtn\" data-go=\"tab=actfix\">Корекція</button></div>':'')", "(myaHas('calc')?'<div class=\"cbtns\"><button class=\"cbtn pri\" data-go=\"tab=calc\">Калькулятор собівартості →</button></div>':'')")
R("AK=ADM.d.actions_known||[]", "AK=[]")
R("'<button data-auth=\"out\">Вийти</button>", "'<button data-go=\"tab=cab\">Мій кабінет</button><button data-auth=\"out\">Вийти</button>")
R("(u.admin?'<button data-go=\"tab=people\">Люди й доступи</button>':'')", "''")
R("sd+='<div class=\"ft\"><span class=\"navl\">Валюта</span>", "if(0)sd+='<div class=\"ft\"><span class=\"navl\">Валюта</span>")
R("else body={alr:pageAlerts,europe:pageEurope,", "else body={cab:pageCab,thr:pageThr,alr:pageAlr4,adal:pageAlerts,sales:pageSales,abc:pageUnit2,europe:pageEu2,whatif:pageWhatIf,")
R("goods:pageUnit,", "goods:pageUnit2,")
R("return '<div class=\"kb\"><div class=\"kbh\"><span class=\"kbl\">'+esc(o.nm)+'</span><b>'+(o.sold?", "return '<div class=\"kb\" data-go=\"card=p:'+esc(o.k)+'\" style=\"cursor:pointer\"><div class=\"kbh\"><span class=\"kbl\">'+esc(o.nm)+abcArr(o)+'</span><b>'+(o.sold?")
# стрілка поточного місяця біля зони
R("cum+=e;ZN[o.z].n++;ZN[o.z].s+=e});", "cum+=e;ZN[o.z].n++;ZN[o.z].s+=e});abcCur(all,RW,p);")

R("price:pageSoon,", "price:pagePrice,")
R("deliv:pageSoon,", "deliv:pageDeliv2,")
R("cre:pageCreatives,", "cre:pageCre2,crt:pageCre2,acq:pageAcq,adsm:pageAdsm,free:pageFree,gads:pageSoon,aalg:pageSoon,aamz:pageSoon,agpt:pageSoon,")
R("function render(){if(!D)return;", "function render(){if(!D)return;novaPre();")
R("+head+'</div></div>'+body}", "+head+'</div></div>'+(GBAR[S.tab]&&!S.card?gBar():'')+body}")
R("  if(S.tab==='months')return X;", "  return '';")
# перемикач періоду на сторінках прибираємо: він один, згори
R("function periodSeg(key,cur,ok,withCur){", "function periodSeg(key,cur,ok,withCur){return '';")
# ABC окремою сторінкою в «Товарі»
R("  h+='<div style=\"height:16px\"></div>'+card('Хто годує компанію: ABC-аналіз',", "  if(S.tab==='abc')return card('Хто годує компанію: ABC-аналіз',")
a = s.index("  if(S.tab==='abc')return card('Хто годує компанію: ABC-аналіз',"); b = s.index("\n", a)
assert s[b-1] == ';'
R("g+='<g class=\"hit\"'+tipAttr(c+(o.fade", "g+='<g class=\"hit\"'+tipAttr((o.tips?o.tips[i]:c)+(o.fade")
# назви в SOON
R("price:'Тут будуть ціни по каналах продажу і все, що на них впливає.'", "price0:'',gads:'Тут буде реклама Google: пошук і товарні оголошення.',aalg:'Тут буде реклама всередині Allegro.',aamz:'Тут буде реклама всередині Amazon.',agpt:'Тут буде реклама в ChatGPT.'")
R("deliv:'Тут будуть показники доставки замовлень.'", "deliv0:''")
R("dlv:'Доставка і повернення.'", "dlv0:''")

a = s.index("var SB={min:false,open:false};")
s = s[:a] + JS + "\n" + s[a:]
i = s.index('</style>')
s = s[:i] + CSS + s[i:]

B.SRC['nova'] = s

# ---- третя тема: темна бірюзова ----
import copy
T2B = {'#2b231f':'#172526','#352c27':'#1f3132','#41362f':'#29403f','#4f423a':'#34504f','#4a3d35':'#2e4747','#55473e':'#3a5756',
       '#6d5c51':'#4d6a69','#857469':'#5f7d7c','#958478':'#7d9b99','#a89789':'#93aeac','#c4b4a7':'#a9c4c2','#e3d6cb':'#d3e4e2','#f6ede5':'#eef6f5',
       '#7fbcbc':'#8fd3cd','#5fa3a3':'#6fbdb6','#9ed0d0':'#b1e2dd','#1f2b2b':'#10201f'}
def tealize(x):
    for k, v in T2B.items():
        x = x.replace(k, v)
    return x
TEAL = copy.deepcopy(B.NIGHT)
TEAL['root'] = tealize(TEAL['root'])
TEAL['map'] = {k: T2B.get(v, v) for k, v in TEAL['map'].items()}
TEAL['extra'] = tealize(TEAL['extra'])
TEAL['name'] = 'teal'

AUTO3 = r"""(function(){var ME='__ME__',FILE={day:'./',night:'night.html',teal:'teal.html'};
function kyivHour(){var z=['Europe/Kyiv','Europe/Kiev'];for(var i=0;i<z.length;i++){try{return +new Intl.DateTimeFormat('en-GB',{timeZone:z[i],hour:'2-digit',hour12:false}).format(new Date())%24}catch(e){}}return new Date().getHours()}
function byTime(){var h=kyivHour();return (h>=16||h<7)?'night':'day'}
function dark(){try{return localStorage.getItem('tabloDark')==='teal'?'teal':'night'}catch(e){return 'night'}}
function want(){var w=byTime(),r=w==='night'?dark():'day';try{var o=JSON.parse(localStorage.getItem('tabloTheme')||'null');if(o&&o.per===w&&Date.now()-o.t<13*36e5&&FILE[o.v])r=o.v}catch(e){}return r}
function check(){var w=want();if(w!==ME)location.replace(FILE[w]+location.hash)}
check();setInterval(check,60000);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-theme]');if(!a)return;e.preventDefault();var v=a.getAttribute('data-theme');try{if(v!=='day')localStorage.setItem('tabloDark',v);localStorage.setItem('tabloTheme',JSON.stringify({v:v,per:byTime(),t:Date.now()}))}catch(x){}if(v!==ME)location.replace(FILE[v]+location.hash)});
})();"""
PAL = [('day', 'Світла', '#fdfaf7', '#eb7542'), ('night', 'Темна', '#2b231f', '#f08a5c'), ('teal', 'Бірюзова', '#172526', '#8fd3cd')]
def palette(me):
    return '<div class="thp"><span>Тема</span>' + ''.join('<a href="#" data-theme="%s" title="%s" class="%s"><i style="background:%s;border-color:%s"></i></a>' % (k, n, 'on' if k == me else '', bg, ac) for k, n, bg, ac in PAL) + '</div>'
PCSS = """
.thp{display:flex;align-items:center;gap:8px;margin:10px 4px 0;font-size:12px;color:var(--mute)}.thp span{margin-right:auto}
.thp a{display:block;width:26px;height:26px;border-radius:50%;padding:2px;border:2px solid transparent}.thp a.on{border-color:var(--fg)}
.thp i{display:block;width:100%;height:100%;border-radius:50%;border:4px solid}
body.min .thp{display:none}#side .thp,.thp{display:none!important}
.br:has(.sclg){flex:1 1 auto;min-width:0}.sclg{display:flex;align-items:center;gap:6px;margin:-8px 0 -4px -6px}.scd{height:64px;width:auto;flex:0 0 auto}.sclg{width:100%}.scx{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;flex:1 1 auto}.scw1{display:block;height:30.8px;width:auto}.scw2{display:block;height:29.2px;width:auto;margin-top:-7.5px}body.min .scw{display:none}body.min .scd{height:40px}
"""
for t, f, me in ((B.DAY, 'index.html', 'day'), (B.NIGHT, 'night.html', 'night'), (TEAL, 'teal.html', 'teal')):
    t2 = dict(t); t2['file'] = f; t2['other'] = ('./', 'x', 'day'); t2['name'] = me
    B.build(t2, src='nova', files=('./', 'night.html'))
    o = io.open(f, encoding='utf-8').read()
    a1 = o.index('<script>(function(){var ME='); a2 = o.index('})();</script>', a1) + len('})();</script>')
    o = o[:a1] + '<script>' + AUTO3.replace('__ME__', me) + '</script>' + o[a2:]
    sw = '<a class="thsw" href="./" data-theme="day">x</a>'
    assert o.count(sw) == 1
    o = o.replace(sw, palette(me))
    # логотип Scrooge McDuck (картинки від Ігоря 09.12) замість Lumpurini
    lg = '<img class="blogo" src="%s" alt="lumpurini"><small>Табло показників</small>' % t['logo']
    assert o.count(lg) == 1
    o = o.replace(lg, '<span class="sclg"><img class="scd" src="scrooge.png" alt=""><span class="scx"><img class="scw1" src="scrooge-w1.png" alt="Scrooge"><img class="scw2" src="scrooge-w2.png" alt="McDuck"></span></span>')
    o = o.replace('<title>Lumpurini · Табло показників</title>', '<title>Scrooge McDuck · Платформа заробітку грошей</title>')
    # яскравий фавікон (Ігор 21.12: щоб платформу було видно в ряду закладок)
    assert o.count('</head>') == 1
    o = o.replace('</head>', '<link rel="icon" type="image/svg+xml" href="favicon.svg?v=1"><link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png?v=1"><link rel="apple-touch-icon" href="favicon-180.png?v=1">\n</head>')
    i = o.index('</style>'); o = o[:i] + PCSS + o[i:]
    # карта сторінок доступна панелі деталей (сторінка шаром у панелі)
    assert o.count('else body={cab:pageCab,') == 1 and o.count('}[S.tab]();') == 1
    o = o.replace('else body={cab:pageCab,', 'else body=(window.__tabloPages={cab:pageCab,').replace('}[S.tab]();', '})[S.tab]();')
    # анімація появи (Ігор 19.12: м'який варіант) в усіх темах
    ka = 'window.__tabloDebug=function(){return {S:S,months:D&&months()}};\n})();'
    assert o.count(ka) == 1
    o = o.replace(ka, ka[:-6] + io.open('tools/anim.js', encoding='utf-8').read() + '\n})();')
    # Розбір Impeccable 21.12: дрібний сірий текст контрастніший
    o = o.replace('--dim:#a59689', '--dim:#7f7064').replace('--dim:#958478', '--dim:#ad9d90')
    io.open(f, 'w', encoding='utf-8').write(o)
    print('ok', f)

# старі адреси пробної версії ведуть на основні
for f, to in (('nova.html', './'), ('nova-night.html', 'night.html'), ('nova-teal.html', 'teal.html')):
    io.open(f, 'w', encoding='utf-8').write(B.STUB % (to, to))

# ПРОБА анімації появи (Ігор 15.12): anim.html = світла версія + tools/anim.js; основні файли не змінюються
if os.path.exists('tools/anim.js'):
    h = io.open('index.html', encoding='utf-8').read()
    a = io.open('tools/anim.js', encoding='utf-8').read()
    k = 'window.__tabloDebug=function(){return {S:S,months:D&&months()}};\n})();'
    c0 = "function check(){var w=want();if(w!==ME)location.replace(FILE[w]+location.hash)}"
    assert h.count(c0) == 1  # проба не перемикається на нічну тему, інакше анімації не видно
    h = h.replace(c0, "function check(){/* проба анімації: тему не перемикаємо */}")
    io.open('anim.html', 'w', encoding='utf-8').write(h)
    print('ok anim.html')
