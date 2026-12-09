#!/usr/bin/env python3
"""Пробна версія табло за новою структурою (nova.html, nova-night.html).
Бере classic.html, накладає зміни нижче і збирає у фірмовому стилі. Основний сайт не зачіпає.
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
R("euc:'',ue:''};", "euc:'',ue:'',gp:'prev',gf:'',gt:'',cmp:'m',ft:'',fc:'',fs:'',alo:'',uc:'',wp:'',wc:'',wx:'0',wu:''};")
R("'card='+encodeURIComponent(S.card||'')].join('&')}",
  "'gp='+(S.gp||''),'gf='+(S.gf||''),'gt='+(S.gt||''),'cmp='+(S.cmp||''),'ft='+(S.ft||''),'fc='+encodeURIComponent(S.fc||''),'fs='+encodeURIComponent(S.fs||''),'uc='+(S.uc||''),'wp='+encodeURIComponent(S.wp||''),'wc='+(S.wc||''),'wx='+(S.wx||''),'wu='+(S.wu||''),'card='+encodeURIComponent(S.card||'')].join('&')}")

# меню
a = s.index("var TABS=[['home'"); b = s.index("var SOON={")
s = s[:a] + """var TABS=[['alr','Тривоги','alr',0],['sales','Продажі','sal',0],
  ['cre','Креативи','acq',0],['funnel','Воронка сайту','acq',0],['soc','Соцмережі','acq',0],['adal','Реклама: де горить','acq',0],
  ['abc','ABC-аналіз','tov',0],['stock','Замовлення зараз','tov',0],['soon','Скоро закінчиться','tov',0],['surplus','Надлишок','tov',0],
  ['goods','Юніт-економіка','unit',0],['price','Ціни й націнка','unit',0],['whatif','Симулятор ціни','unit',0],['cost','Собівартість','unit',0],
  ['deliv','Доставка','dlv',0],['ret','Повернення','dlv',0],
  ['europe','Європа','eur',0],
  ['actin','Прихід','act',0],['actfix','Корекція','act',0],['people','Люди й доступи','adm',0]];
""" + s[b:]
a = s.index("  var SECS=[["); b = s.index("\n", a)
s = s[:a] + "  IC.sal=IC.eco;IC.acq=IC.adv;IC.eur=IC.chan;var SECS=[['sal','Продажі','sales'],['acq','Залучення покупців','cre'],['tov','Товар','abc'],['unit','Заробіток','goods'],['dlv','Доставка','deliv'],['eur','Європа','europe'],['alr','Тривоги','alr']];" + s[b:]
R("'<span>'+x[1]+(SOON[x[0]]?'<small class=\"soon\">у розробці</small>':'')+'</span></button>';",
  "'<span>'+x[1]+(SOON[x[0]]?'<small class=\"soon\">у розробці</small>':'')+(x[0]==='alr'&&alrGroups().length?'<small class=\"abadge\">'+alrGroups().length+'</small>':'')+'</span></button>';")
R("var on=sec===x[0]||(sec==='act'&&x[0]==='cost');", "var on=sec===x[0]||(sec==='act'&&x[0]==='unit');")
R("if(x[0]==='adv'&&(S.tab==='cre'", "if(x[0]==='acq'&&(S.tab==='cre'")
R("return k0==='s'?'chan':k0==='c'?'adv':(k0==='b'||k0==='o')?'cost':'unit'}", "return k0==='s'?'sal':k0==='c'?'acq':(k0==='b'||k0==='o')?'unit':'tov'}")
R("return t?t[2]:'eco'}", "return t?t[2]:(/^c(bat|wac|sku|ord|sup)$/.test(S.tab)?'unit':'sal')}")
R("if(sec==='cost'||sec==='adm'", "if(S.tab==='cost'||/^c(bat|wac|sku|ord|sup)$/.test(S.tab)||sec==='adm'")
R("if(S.tab==='funnel')bc.push(chName(SHOP));", "")

# сторінки
R("function hNote(){", "function hNote(){return '';")
R("else body={alr:pageAlerts,europe:pageEurope,", "else body={alr:pageAlr2,adal:pageAlerts,sales:pageSales,abc:pageUnit,europe:pageEu2,whatif:pageWhatIf,")
R("goods:pageUnit,", "goods:pageUnit2,")
R("return '<div class=\"kb\"><div class=\"kbh\"><span class=\"kbl\">'+esc(o.nm)+'</span><b>'+(o.sold?", "return '<div class=\"kb\" data-go=\"card=p:'+esc(o.k)+'\" style=\"cursor:pointer\"><div class=\"kbh\"><span class=\"kbl\">'+esc(o.nm)+'</span><b>'+(o.sold?")
R("price:pageSoon,", "price:pagePrice,")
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
R("price:'Тут будуть ціни по каналах продажу і все, що на них впливає.'", "price0:''")

a = s.index("var SB={min:false,open:false};")
s = s[:a] + JS + "\n" + s[a:]
i = s.index('</style>')
s = s[:i] + CSS + s[i:]
s = s.replace('<title>Lumpurini · Табло показників</title>', '<title>Lumpurini · Табло показників · проба</title>')

B.SRC['nova'] = s
for t, f, other in ((B.DAY, 'nova.html', ('nova-night.html', 'Нічна версія', 'night')), (B.NIGHT, 'nova-night.html', ('nova.html', 'Денна версія', 'day'))):
    t2 = dict(t); t2['file'] = f; t2['other'] = other
    B.build(t2, src='nova', files=('nova.html', 'nova-night.html'))
