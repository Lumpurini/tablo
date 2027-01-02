/* Вкладка «Акції» (23.12): кроки 1–6 з розділу 11 логіки, розрахунок за розділом 12 методики. Лише пробна сторінка: нічого не пише й не відправляє.
   Акція завжди для одного каналу, звичайна ціна береться з цього самого каналу. Знижка перемикачем із кроком 5 % (Ігор 23.12).
   PMA.clear: нижня межа розпродажу (частка від собівартості). null, доки Ігор її не затвердив; тоді діє звичайна акційна межа. */
var PMA={clear:null,step:5,max:25,def:10},PMS=null,PMst='goods',PMtm=0;
var PMCH=[['allegro','Allegro'],['shop','Shopify PL'],['amz','Amazon DE'],['eus','Shopify EU']],PMG=[['traffic','Продаж і трафік'],['clear','Розпродаж']],PMM=[['disc','Знижка'],['gift','Подарунок'],['one',('Другий товар за 1 '+CUR)],['set','Комплект'],['ship','Безкоштовна доставка']],PMF=[['own','Ми'],['mkt','Майданчик'],['co','Спільно']];
function pmGet(){if(!PMS){try{PMS=JSON.parse(localStorage.getItem('tabloPrPromo')||'null')}catch(e){}if(!PMS||!PMS.sel)PMS={goal:'traffic',ch:'allegro',cc:'DE',mech:'disc',fund:'own',sel:{}}}return PMS}
function pmSave(){try{localStorage.setItem('tabloPrPromo',JSON.stringify(PMS))}catch(e){}}
function pmN(L,k){return (L.filter(function(x){return x[0]===k})[0]||['',''])[1]}
function pmLow(){var P=pmGet();return P.goal==='clear'&&PMA.clear!=null?PMA.clear:PRA.promo}
function pmEu(){return pmGet().ch==='amz'||pmGet().ch==='eus'}
function pmTwo(){var m=pmGet().mech;return m==='set'||m==='one'}
/* рядки обраного каналу в одному вигляді: звичайна ціна, складові заробітку, валюта */
function pmRows(){var P=pmGet(),R=prBuild().rows,cc=P.ch==='amz'?'DE':P.cc,wh=P.ch==='amz'?'Amazon':'Shopify EU';
  if(!pmEu())return R[P.ch].filter(function(w){return w.L}).map(function(w){return {sku:w.sku,c:'',cur:w.cur,o:w.o,vat:w.vat,fx:1,pace:w.pace,st:w.st}});
  return R.eu.map(function(w){var e=w.E.filter(function(x){return x.cc===cc&&x.w===wh})[0];return e&&{sku:w.sku,c:'eu',cur:null,o:e.o,vat:e.vat,fx:PRA.fx,pace:null,st:w.st}}).filter(Boolean)}
/* економіка рядка разом із механікою. null, доки бракує ціни, другого товару чи доплати за доставку */
function pmE(w){var P=pmGet(),o=Object.assign({},w.o),two=pmTwo(),x=null;if(!w.cur)return null;
  if(two||P.mech==='gift'){if(!P.item||P.extra==null||P.extra==='')return null;x=pmRows().filter(function(q){return q.sku===P.item})[0];if(!x||!x.o.cost||two&&!x.cur)return null;o.cost+=x.o.cost;o.del+=+P.extra*w.fx}
  if(P.mech==='ship')o.paid=0;
  var ref=w.cur+(two?x.cur:0),L=prLine(o),L0=prLine(Object.assign({},o,{cost:0})),nv=function(p){return p*w.fx/(1+w.vat)},sh=P.mech!=='disc'||P.fund==='own'?0:P.fund==='mkt'?1:(+P.share||0)/100,own=function(z){var b=prLine(z.o);return b.a*nv(z.cur)+b.b};
  /* доплата майданчика: частина різниці між звичайною й акційною ціною */
  if(sh)[L,L0].forEach(function(z){z.a-=sh;z.b+=sh*nv(ref)});
  return {ref:ref,cost:o.cost,earn0:own(w)+(two?own(x):0),earn:function(p){return L.a*nv(p)+L.b},min:function(s){var m=prMin(L,o.cost,s,w.vat);return m>0?m/w.fx:null},floor:Math.max(0,prMin(L0,0,0,w.vat)||0)/w.fx}}
function pmNear(x){var u=pr89(x),d=pr89(x,1);return x-d<u-x?d:u}
function pmAt(e,d){return d?pmNear(e.ref*(1-d/100)):e.ref}
function pmMin(){return pmGet().mech==='disc'?PMA.step:0}
function pmD(s){return s.d==null?(pmGet().mech==='disc'?PMA.def:0):Math.max(pmMin(),Math.min(PMA.max,s.d))}
function pmPick(w,e){var s=pmGet().sel[w.sku];if(!s||!e)return null;if(pmGet().mech==='one')return w.cur+1;return +s.p>0?+s.p:pmAt(e,pmD(s))}
function pmX(e,p){var b=e.earn(p);return e.earn0>0&&b>0?e.earn0/b:null}
function pmXt(e,p){var x=pmX(e,p);return x!=null?'×'+nf(x,x<10?1:0):e.earn(p)<=0?'не окупиться':'—'}
function pmDays(){var P=pmGet();return P.from&&P.to&&P.to>=P.from?Math.round((Date.parse(P.to)-Date.parse(P.from))/864e5)+1:0}
function pmLies(w){return !!(w.st&&(w.st.zone==='surplus'||w.st.zone==='clearance'))}
function pmScarce(w){return !!(w.st&&(w.st.action==='raise_price'||w.st.endsBeforeArrival)&&+w.st.stock>0)}
function pmSel(){var S0=pmGet().sel;return pmRows().filter(function(w){return S0[w.sku]&&w.cur})}
function pmCheck(w,e,p){var o={bad:[],need:[],appr:0,warn:[]},P=pmGet(),pc;if(!e){o.need.push('Заповніть умови');return o}
  pc=e.earn(p)/e.cost;if(p<e.floor-.005)o.bad.push('Нижче дна '+prM(e.floor,w.c));else if(pc<pmLow()-.0005){if(P.goal==='clear')o.bad.push(PMA.clear==null?'Межу розпродажу ще не затверджено':'Нижче межі розпродажу');else o.appr=1}
  if(P.mech==='disc'&&p>=e.ref)o.bad.push('Це не знижка');if(pmScarce(w))o.warn.push('Товару бракує');return o}
/* кольори за правилами Юніт-економіки: від 50 % зелене, 40–50 % жовте, нижче 40 % помаранчеве, у мінус червоне */
function pmPill(pc){return pc==null?'':'<span class="pill '+(pc<0?'down':pc<PRA.promo-.0005?'or':pc<PRA.min-.0005?'wa':'up')+'">'+nf(pc*100,0)+' %</span>'}
function pmEr(e,p){var x=e.earn(p);return (x<-.5?'−':'')+prM(Math.abs(x))+' '+pmPill(x/e.cost)}
function pmOpt(L,v){return L.map(function(x){return '<option value="'+esc(x[0])+'"'+(x[0]===v?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')}
function pmFl(l,h){return '<label class="cnf"><span>'+l+'</span>'+h+'</label>'}
function pmS(k,L){return '<select class="orin cni" data-pmf="'+k+'">'+pmOpt(L,pmGet()[k])+'</select>'}
function pmI(k,t,x){var v=pmGet()[k];return '<input class="orin cni" type="'+t+'" data-pmf="'+k+'" value="'+esc(v==null?'':v)+'"'+(x||'')+'>'}
function pmCond(){var P=pmGet(),it=pmTwo()||P.mech==='gift';return '<div class="card"><div class="cnfg pmf">'+pmFl('Канал',pmS('ch',PMCH))+(P.ch==='eus'?pmFl('Країна',pmS('cc',Object.keys(PRN).map(function(c){return [c,PRN[c]]}))):'')+pmFl('Мета',pmS('goal',PMG))+pmFl('Механіка',pmS('mech',PMM))+
    (it?pmFl(P.mech==='gift'?'Що даруємо':'Другий товар','<select class="orin cni" data-pmf="item">'+pmOpt([['','Виберіть']].concat(pmRows().map(function(w){return [w.sku,pname(w.sku)]})),P.item||'')+'</select>')+pmFl('Доплата за доставку, '+(pmEu()?'€':CUR),pmI('extra','number',' min="0" step="1"')):'')+
    (P.mech==='disc'?pmFl('Хто платить',pmS('fund',PMF))+(P.fund==='co'?pmFl('Частка майданчика, %',pmI('share','number',' min="0" max="100" step="5"')):''):'')+pmFl('Від',pmI('from','date'))+pmFl('До',pmI('to','date',P.from?' min="'+esc(P.from)+'"':''))+'</div></div><div style="height:16px"></div>'}
function pmGoods(){var P=pmGet(),L=pmRows(),cl=P.goal==='clear',n=pmSel().length;
  if(pmEu())return pmCond()+'<div class="card"><h3>Ціни '+(P.ch==='amz'?'Amazon':'Shopify EU')+' ще не отримано</h3><div class="mut">Акцію порахуємо, коли Платформа почне отримувати ціни цього каналу.</div></div>';
  L.sort(function(a,b){var x=cl?(pmLies(b)-pmLies(a))||((b.st&&+b.st.monthsOfStock)||0)-((a.st&&+a.st.monthsOfStock)||0):(b.pace||0)-(a.pace||0);return x||(a.sku<b.sku?-1:1)});
  var G=cl?[['Лежить на складі',L.filter(pmLies)],['Решта',L.filter(function(w){return !pmLies(w)})]]:[['',L]];
  return pmCond()+'<div class="card"><div class="tw"><table class="ort prt"><tr><th></th><th class="pmh">Товар</th><th>На складі</th><th>Вистачить</th><th>Звичайна ціна</th><th>Заробіток зі штуки</th></tr>'+(G.map(function(g){return g[1].length?(g[0]?'<tr class="orgz"><td colspan="6">'+g[0]+' · '+num(g[1].length)+'</td></tr>':'')+g[1].map(function(w){var L1=prLine(w.o),e=L1.a*w.cur/(1+w.vat)+L1.b,s=w.st,ms=s&&s.monthsOfStock!=null?+s.monthsOfStock:null;
      return '<tr class="prr'+(P.sel[w.sku]?' pmon':'')+'"><td class="pmc"><input type="checkbox" data-pmk="'+esc(w.sku)+'"'+(P.sel[w.sku]?' checked':'')+' aria-label="'+esc(pname(w.sku))+'"></td><td class="orn"><b>'+esc(pname(w.sku))+'</b></td><td>'+(s?num(+s.stock||0)+' шт':'—')+'</td><td>'+(ms==null?'—':(ms<2?nf(ms*30,0)+' дн.':nf(ms,0)+' міс.'))+(pmScarce(w)?' <span class="pill wa">бракує</span>':'')+'</td><td>'+prM(w.cur)+'</td><td>'+prM(e)+' '+pmPill(e/w.o.cost)+'</td></tr>'}).join(''):''}).join('')||'<tr><td colspan="6" class="mut">Немає товарів із даними для цього каналу.</td></tr>')+'</table></div>'+
    '<div class="ctnx prn"><span class="mut">Вибрано: '+num(n)+'</span><button type="button" class="cbb" data-pm="st:vars"'+(n?'':' disabled')+'>Знижки →</button></div></div>'}
function pmF(l,v){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b></div>'}
function plur(n,F){var a=n%10,b=n%100;return a===1&&b!==11?F[0]:a>1&&a<5&&(b<12||b>14)?F[1]:F[2]}
function pmSum(){var L=pmSel(),d=pmDays()||30,a=0,b=0,un=0,ok=L.length>0,m=function(v){return (v<-.5?'−':'')+prM(Math.abs(v))};
  L.forEach(function(w){var e=pmE(w),p=e&&pmPick(w,e);if(p==null){ok=false;return}var q=w.pace/30*d,x=pmX(e,p);a+=e.earn0*q;b+=e.earn(p)*q;if(x!=null)un+=q*x;else if(q)un=NaN});
  var per=' за '+num(d)+' '+plur(d,['день','дні','днів']);
  return '<div class="card"><div class="opg" style="margin-top:0">'+pmF('Заробіток'+per+' без акції',ok?m(a):'—')+pmF('З акцією, якщо продажі не зростуть',ok?m(b):'—')+pmF('Продати, щоб не втратити',ok?(isNaN(un)?'не окупиться':num(Math.ceil(un-1e-6))+' шт'):'—')+'</div></div><div style="height:16px"></div>'}
function pmStep(k,d,lab){return '<span class="pms"><button type="button" data-pm="-:'+esc(k)+'" aria-label="Менша знижка: '+esc(lab)+'"'+(d!=null&&d<=pmMin()?' disabled':'')+'>−</button><b>'+(d==null?'різна':(d?'−':'')+num(d)+' %')+'</b><button type="button" data-pm="+:'+esc(k)+'" aria-label="Більша знижка: '+esc(lab)+'"'+(d!=null&&d>=PMA.max?' disabled':'')+'>+</button></span>'}
function pmVarsHtml(){var P=pmGet(),L=pmSel(),one=P.mech==='one',D=L.map(function(w){var s=P.sel[w.sku];return +s.p>0?null:pmD(s)}),same=D.length&&D.every(function(x){return x===D[0]})?D[0]:null;if(!L.length)return pmNone();
  return pmSum()+'<div class="card">'+(one?'':'<div class="pmall"><span>Знижка для всіх</span>'+pmStep('*',same,'усі товари')+'</div>')+'<div class="tw"><table class="ort prt pmt"><tr><th>Товар</th><th>'+(pmTwo()?'Обидва окремо':'Звичайна ціна')+'</th>'+(one?'':'<th>Знижка</th>')+'<th>Ціна в акції</th><th>Заробіток</th><th>Продажі мають зрости</th></tr>'+L.map(function(w){var e=pmE(w),s=P.sel[w.sku],p=pmPick(w,e),k=esc(w.sku);
    return '<tr class="prr"><td class="orn" data-pn="m:p|'+k+'" tabindex="0"><b>'+esc(pname(w.sku))+'</b></td>'+(e?'<td>'+prM(e.ref,w.c)+'</td>'+(one?'':'<td>'+(+s.p>0?'<span class="mut">своя ціна</span> <button type="button" class="cbtn sm" data-pm="own0:'+k+'">Скинути</button>':pmStep(w.sku,pmD(s),pname(w.sku)))+'</td>')+
      '<td>'+(one?prM(p,w.c):'<input class="orin prin" type="number" min="0" step="1" inputmode="numeric" data-pmo="'+k+'" aria-label="Ціна в акції: '+esc(pname(w.sku))+'" value="'+Math.round(p)+'">')+'</td><td id="pmo_'+k+'">'+pmEr(e,p)+'</td><td id="pmx_'+k+'"><b>'+pmXt(e,p)+'</b></td>':'<td colspan="'+(one?4:5)+'" class="mut">Виберіть другий товар і впишіть доплату за доставку</td>')+'</tr>'}).join('')+'</table></div>'+
    '<div class="ctnx prn"><button type="button" class="cbtn" data-pm="st:goods">← Товари</button><button type="button" class="cbb" data-pm="st:check">Перевірка →</button></div></div>'}
function pmNone(){return '<div class="card"><h3>Товари ще не вибрано</h3><button type="button" class="cbtn" data-pm="st:goods">← Товари</button></div>'}
function pmCheckHtml(){var P=pmGet(),L=pmSel(),bad=0,need=0,ap=0,D=pmDays();if(!L.length)return pmNone();
  var rows=L.map(function(w){var e=pmE(w),p=pmPick(w,e),c=pmCheck(w,e,p),t=c.bad.concat(c.need,c.warn);if(c.bad.length)bad++;else if(c.need.length)need++;else if(c.appr)ap++;
    return '<tr class="prr"><td class="orn" data-pn="m:p|'+esc(w.sku)+'" tabindex="0"><b>'+esc(pname(w.sku))+'</b>'+(t.length?'<span class="mut">'+t.map(esc).join('. ')+'</span>':'')+'</td><td>'+(e?prM(e.ref,w.c):'—')+'</td><td><b>'+(e?prM(p,w.c):'—')+'</b></td><td>'+(e?pmEr(e,p):'—')+'</td><td>'+(c.bad.length?'<span class="pill down">не можна</span>':c.need.length?'<span class="pill wa">заповніть</span>':c.appr?'<span class="pill wa">на погодження</span>':'<span class="pill up">готово</span>')+'</td><td><button type="button" class="cbtn sm" data-pm="un:'+esc(w.sku)+'">Прибрати</button></td></tr>'}).join('');
  return pmSum()+'<div class="card"><h3>'+pmN(PMM,P.mech)+' · '+pmN(PMCH,P.ch)+(D?' · '+dm(P.from)+' – '+dm(P.to):'')+'</h3><div class="tw"><table class="ort prt"><tr><th>Товар</th><th>'+(pmTwo()?'Обидва окремо':'Звичайна ціна')+'</th><th>В акції</th><th>Заробіток</th><th>Стан</th><th></th></tr>'+rows+'</table></div>'+
    '<ul class="pmq">'+(D?'':'<li class="wa">Впишіть дати акції на кроці «Товари»</li>')+'<li class="na">Чи не накладається на іншу акцію, поки не перевіряємо</li></ul>'+
    '<div class="ctnx prn"><button type="button" class="cbtn" data-pm="st:vars">← Знижки</button><button type="button" class="cbb" data-pm="go"'+(bad||need||!D?' disabled':'')+'>'+(ap?'Передати на погодження':'Підтвердити акцію')+'</button></div></div>'}
/* панель товару в акції: усі кроки знижки й межі */
function pmBody(sku){var w=pmRows().filter(function(x){return x.sku===sku})[0],e=w&&pmE(w);if(!e)return '<div class="card"><div class="mut">Немає даних.</div></div>';var p=pmPick(w,e),st=[0];for(var d=PMA.step;d<=PMA.max;d+=PMA.step)st.push(d);
  return '<div class="card"><h3>Кроки знижки</h3><div class="tw"><table class="pnt"><tr><th>Знижка</th><th class="r">Ціна</th><th class="r">Заробіток</th><th class="r">Продажі мають зрости</th></tr>'+st.map(function(d){var q=pmAt(e,d);return '<tr'+(q===p?' class="on"':'')+'><td>'+(d?'−'+d+' %':'без знижки')+'</td><td class="r">'+prM(q,w.c)+'</td><td class="r">'+pmEr(e,q)+'</td><td class="r">'+pmXt(e,q)+'</td></tr>'}).join('')+'</table></div></div><div style="height:16px"></div>'+
    '<div class="card"><h3>Межі ціни</h3><table class="pnt"><tbody><tr><td>Мінімальна, 50 %</td><td class="r">'+prM(e.min(PRA.min),w.c)+'</td></tr><tr><td>Акційна, 40 %</td><td class="r">'+prM(e.min(PRA.promo),w.c)+'</td></tr><tr><td>Без прибутку</td><td class="r">'+prM(e.min(0),w.c)+'</td></tr>'+(e.floor>0?'<tr><td>Дно: далі не вистачає навіть на доставку й комісію</td><td class="r">'+prM(e.floor,w.c)+'</td></tr>':'')+'</tbody></table></div>'}
function pagePromo(){return PMst==='goods'?pmGoods():PMst==='vars'?pmVarsHtml():pmCheckHtml()}
function pmSteps(){var n=pmSel().length;return '<div class="seg">'+[['goods','Товари'+(n?' · '+n:'')],['vars','Знижки'],['check','Перевірка']].map(function(v){return '<button type="button" data-pm="st:'+v[0]+'" class="'+(PMst===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pm]');if(!b||b.disabled)return;var v=b.getAttribute('data-pm'),i=v.indexOf(':'),a=i<0?v:v.slice(0,i),k=i<0?'':v.slice(i+1),P=pmGet();clearTimeout(PMtm);
  if(a==='st'){PMst=k;render();window.scrollTo(0,0);return}
  if(a==='un')delete P.sel[k];else if(a==='own0')P.sel[k]={d:PMA.def};
  else if(a==='+'||a==='-'){(k==='*'?pmSel().map(function(w){return w.sku}):[k]).forEach(function(s){var d=pmD(P.sel[s])+(a==='+'?1:-1)*PMA.step;P.sel[s]={d:Math.max(pmMin(),Math.min(PMA.max,d))}})}
  else if(a==='go'){orAsk('На тестовій сторінці акції не запускаються','У робочій версії ви одним підтвердженням погоджуєте і початок, і повернення звичайної ціни. Акція запишеться в базу акцій, а Тетяна отримає коротке повідомлення в Slack.','','Зрозуміло',function(){});return}
  var lb=b.getAttribute('aria-label');pmSave();render();if(lb){var f=Array.prototype.filter.call(document.querySelectorAll('#app [data-pm]'),function(x){return x.getAttribute('data-pm')===v})[0];if(f)f.focus()}});
document.addEventListener('input',function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute('data-pmo'))return;var k=t.getAttribute('data-pmo'),w=pmSel().filter(function(x){return x.sku===k})[0],c=document.getElementById('pmo_'+k),x=document.getElementById('pmx_'+k),z=w&&pmE(w);if(z&&c&&+t.value>0){c.innerHTML=pmEr(z,+t.value);x.innerHTML='<b>'+pmXt(z,+t.value)+'</b>'}});
document.addEventListener('change',function(e){var t=e.target,P=pmGet(),A=['data-pmf','data-pmk','data-pmo'],k;if(!t.hasAttribute)return;var q=A.filter(function(n){return t.hasAttribute(n)})[0];if(!q)return;k=t.getAttribute(q);
  if(q==='data-pmf'){P[k]=t.value;if(k==='mech'||k==='ch')Object.keys(P.sel).forEach(function(s){P.sel[s]={}})}
  else if(q==='data-pmk'){if(t.checked)P.sel[k]={};else delete P.sel[k]}
  else P.sel[k]=+t.value>0?{p:+t.value}:{};
  pmSave();clearTimeout(PMtm);PMtm=setTimeout(function(){var f=document.activeElement,n=f&&f.hasAttribute&&A.filter(function(z){return f.hasAttribute(z)})[0],y=n&&f.getAttribute(n);render();if(n){var g=document.querySelector('['+n+'="'+y+'"]');if(g)g.focus()}},150)});
/* «Як рахуємо»: правила порад простими словами (текст Юніт-економіки 23.12) і чесно, що з них уже працює */
function prRules(){function c(t,L){return '<div class="card"><h3>'+t+'</h3><ul class="pmr">'+L.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div><div style="height:16px"></div>'}
  return c('Головна межа',['З кожного продажу після всіх витрат має лишатися щонайменше половина собівартості. Ціна, за якої лишається рівно половина, це нижня межа.','В акції межа нижча: 40 % собівартості.','Витрати: комісія, доставка, склад, реклама, повернення.'])+
    c('Радимо підняти',['Ціна нижча за межу.','Товар закінчиться раніше, ніж приїде нова партія. Крок '+nf(PRA.step*100,0)+' %.','Приходить дорожча партія або подорожчала доставка. <span class="pill na">ще не працює</span>'])+
    c('Радимо знизити',['Товару на складі на багато місяців, а заробіток вищий за межу. Крок '+nf(PRA.step*100,0)+' %, але не нижче межі.'])+
    c('Нічого не радимо',['У решті випадків. Без причини ціну не чіпаємо частіше ніж раз на тиждень.'])+
    c('Кольори',['<span class="pill up">50 %</span> і більше: добре','<span class="pill wa">40 %</span> до 50 %: можна в акції','<span class="pill or">30 %</span> нижче 40 %: лише розпродаж','<span class="pill down">−5 %</span> продаж у мінус'])+
    c('Звідки цифри зараз',['Звичайна ціна: середня за 30 днів у цьому самому каналі. Її замінить отримана ціна каналу.','Собівартість: середня. Має бути остання партія.','Для ЄС поточних цін ще немає, тому показуємо лише межу.','Нові ціни закінчуємо на 8 або 9.'])}
var _pageStockO=pageStock;pageStock=function(){var h=_pageStockO.apply(this,arguments);if(S.tab==='stock'&&myaHas('order'))h='<div class="cbar orgo"><span></span><div class="cbtns"><button class="cbtn pri" data-go="tab=order">Замовлення товару →</button></div></div>'+h;return h};

