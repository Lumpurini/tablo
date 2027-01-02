/* ---------- Заробіток: фільтр каналу, ціни й націнка, «що, якщо змінити ціну» ---------- */
function ueChs(){var m={},o=[];((UE&&UE.channels)||[]).forEach(function(x){if(!m[x.channel]){m[x.channel]=1;o.push([String(x.channel),x.channel_name])}});return o}
function ueFl(key){var L=ueChs();if(S[key]&&!L.some(function(x){return x[0]===S[key]}))S[key]='';var cur=L.filter(function(x){return x[0]===S[key]})[0];return dd('Канал',cur?cur[1]:'усі',[{t:'Усі канали',on:!S[key],set:key+'='}].concat(L.map(function(x){return {t:x[1],on:S[key]===x[0],set:key+'='+x[0]}})))}
var UEWAIT=function(){return '<div class="card"><div class="mut">'+(UEerr?'Не вдалося отримати дані. Оновіть сторінку за хвилину.':'Завантаження даних…')+'</div></div>'};
function pageUnit2(){ueLoad();if(!UE)return pageUnit();GX=ueFl('uc');var fl='';if(!S.uc)return pageUnit();
  var o=UE,f=function(x){return String(x.channel)===S.uc},h;UE=Object.assign({},o,{channels:o.channels.filter(f),rows:o.rows.filter(f)});
  try{h=pageUnit()}finally{UE=o}return fl+h}
function prAgg(R,key){var by={};R.forEach(function(x){var u=+x.units||0;if(!(u>0))return;var k=x[key],o=by[k]||(by[k]={k:k,ch:x.channel_name,sku:x.sku,nm:x.product_name,u:0,s:0,cu:0,c:0,cs:0});
    o.u+=u;o.s+=+x.sale_net_pln||0;var cu=u-(+x.cost_missing_units||0);if(cu>0&&+x.cost_pln>0){o.cu+=cu;o.c+=+x.cost_pln;o.cs+=(+x.sale_net_pln||0)*cu/u}});
  return Object.keys(by).map(function(k){var o=by[k];o.price=o.u?o.s/o.u:null;o.cost=o.cu?o.c/o.cu:null;o.mk=o.c>0?(o.cs-o.c)/o.c*100:null;return o})}
function zl2(v){return v==null?'—':nf(v,v<100?1:0)+(' '+CUR)}
function prBar(lab,o,mx,col,extra){var w=o.price?Math.max(1.5,o.price/mx*100):0,cw=o.cost&&o.price?Math.min(100,o.cost/o.price*100):0;
  return '<div class="kb"'+tipAttr(lab,[['Середня ціна продажу',zl2(o.price),col],['Собівартість штуки',zl2(o.cost),'var(--q41)'],['Націнка',o.mk==null?'—':nf(o.mk,0)+' %',''],['Продано',num(o.u)+' шт','']])+'><div class="kbh"><span class="kbl">'+esc(lab)+'</span><b>'+zl2(o.price)+' <span class="mut" style="font-weight:400">· собівартість '+zl2(o.cost)+' · націнка '+(o.mk==null?'—':nf(o.mk,0)+' %')+(extra||'')+'</span></b></div><span class="kbt"><span style="display:flex;height:100%;width:'+w.toFixed(1)+'%"><i style="display:block;width:'+cw.toFixed(1)+'%;background:var(--q41)"></i><i style="display:block;flex:1;background:'+col+'"></i></span></span></div>'}
function pr30(){var t=D.meta.current.to;return {from:addDays(t,-29),to:t}}
function prCh(f){var r=pr30();return CH_ORDER.map(function(c){var a=agg(r,function(x){return x.channel===c&&(!f||f(x))});if(!(a.units>0))return null;var wc=a.net-a.nocost,cs=wc-a.gp;
  return {ch:c,u:a.units,price:a.net/a.units,cost:wc>0?cs/(a.units*wc/a.net):null,mk:wc>0&&cs>0?a.gp/cs*100:null}}).filter(Boolean)}
function prTile(o){var col=CH_COLOR[o.ch]||'var(--q2)',mx=Math.max(o.price,o.cost||0)||1;function bar(l,v,c,cls){return '<div class="kb'+(cls||'')+'"><div class="kbh"><span class="kbl">'+l+'</span><b>'+money(v)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(v||0)/mx*100).toFixed(1)+'%;background:'+c+'"></i></span></div>'}
  return '<div class="card rk rkp"><div class="kl">'+esc(o.ch==='Amazon'?'Amazon DE':chName(o.ch))+'</div><div class="kv">'+money(o.price)+(o.mk!=null?' <span class="pill up">націнка '+nf(o.mk,0)+' %</span>':'')+'</div><div class="kbs">'+bar('Ціна',o.price,col)+(o.cost!=null?bar('Собівартість',o.cost,'var(--c-prev)',' prev'):'')+'</div><div class="ks">продано '+num(o.u)+' шт</div></div>'}
/* Ціни й націнка (Ігор 27.12): звичайні ціни з BaseLinker по п'яти каналах, заробіток після всіх витрат каналу у % від собівартості останньої партії.
   Правило порад: Юніт-економіка 27.12. Ціни ЄС на перевірці, комісія TikTok Shop невідома: там порад немає. */
var PL=null,PLbusy=0,PLerr=0,MPc='',MPm=null;
var MP5=[{k:'allegro',f:'allegro_pln',n:'Allegro',c:'Allegro'},{k:'shop',f:'shop_pln',n:'Shopify PL',c:SHOP},{k:'tiktok',f:'tiktok_pln',n:'TikTok Shop',c:'TikTok Shop'},{k:'amazon',f:'amazon_eur',n:'Amazon DE',c:'Amazon',eu:1},{k:'eu',f:'eu_eur',n:'Shopify EU',c:SHOP,eu:1,ring:1}];
function plLoad(){if(PL||PLbusy||PLerr||!window.__tabloPriceList)return;PLbusy=1;window.__tabloPriceList().then(function(b){PL=b;PLbusy=0;render()}).catch(function(){PLbusy=0;PLerr=1;render()})}
function mpM(v,c){return prM(v,c.eu?'eu':'')}
/* у ЄС доставку сайту оплачує покупець: сума без ПДВ = тариф + (оплата покупця − тариф) з бази */
function prPaid(f){return f&&f.best_pln!=null&&f.customer_pays_minus_tariff_pln!=null?+f.best_pln+ +f.customer_pays_minus_tariff_pln:0}
function mpBuild(){var b=prBase();if(MPm&&MPm.b===b&&MPm.p===PL)return MPm;
  var X=b.aux,A={},R=[];b.rows.allegro.concat(b.rows.shop).forEach(function(w){A[w.key]=w});
  var kn=0,kc=0,hn=0,hs=0;b.rows.allegro.forEach(function(w){if(w.o.kc!=null){kc+=w.o.kc;kn++}});b.rows.allegro.concat(b.rows.shop).forEach(function(w){if(w.o.hand>0){hs+=w.o.hand;hn++}});kc=kn?kc/kn:null;var hav=hn?hs/hn:0;
  PL.rows.forEach(function(i){var cost=+i.cost_last_batch_pln||null,r={sku:i.sku,nm:pname(i.sku),cost:cost,site:+i.site_pln||null,ch:{}},F=X.F[i.sku]||{};
    MP5.forEach(function(c){var p=+i[c.f]||null,w={ch:c.eu?'eu':c.k,c:c,sku:i.sku,cur:p,vat:c.eu?PRV.DE:PRV.PL,L:null,min:null,pc:null,e:null,est:c.k!=='allegro'},a=A[c.k+'|'+i.sku],o=null,pl=F.PL&&F.PL.best_pln!=null?+F.PL.best_pln:null,de=F.DE&&F.DE.best_pln!=null?+F.DE.best_pln:null,g=1+w.vat;
      if(c.k==='allegro'||c.k==='shop'){o=a?Object.assign({},a.o):{r:X.ret(c.k),ads:0,tar:0,fix:c.k==='shop'?PRA.payFix:0,kc:c.k==='shop'?PRA.pay*g:null,kp:0,del:pl,hand:hav,paid:0};
        if(o.kc==null&&kc!=null){o.kc=kc;w.est=true}if(o.del==null){o.del=pl;w.est=true}if(!o.hand)o.hand=hav}
      else if(c.k==='tiktok')o={r:X.rAll,ads:PRA.ads,tar:0,fix:0,kc:PRA.tt*g,kp:0,del:pl,hand:hav,paid:0};
      else if(c.eu)o={r:X.rAll,ads:PRA.ads,tar:0,fix:c.k==='eu'?PRA.payFix:0,kc:(c.k==='amazon'?PRA.amz:PRA.pay)*g,kp:0,del:de,hand:hav,paid:c.k==='eu'?prPaid(F.DE):0,ret:c.k==='amazon'?PRA.amzRet*PRA.fx:0};
      if(o&&cost&&o.kc!=null&&o.del!=null){o.cost=cost;o.ads=PRA.ads;o.tar=0;w.o=o;w.L=prLine(o);w.min=prMin(w.L,cost,PRA.min,w.vat);if(w.min!=null&&c.eu){w.min=0;Object.keys(PRN).forEach(function(cc){var q=F[cc];if(!q||q.best_pln==null)return;var g2=1+PRV[cc],m=prMin(prLine(Object.assign({},o,{del:+q.best_pln,paid:c.k==='eu'?prPaid(q):0,kc:o.kc/g*g2})),cost,PRA.min,PRV[cc])/PRA.fx;if(m>w.min){w.min=m;w.cc=cc}})}if(p){w.e=prEarn(w,p);w.pc=w.e/cost}}
      r.ch[c.k]=w});
    R.push(r)});
  return MPm={b:b,p:PL,R:R}}
function mpZ(pc){return pc==null?'n':pc<0?'r':pc<PRA.min-.0005?'y':'g'}
function mpPill(pc){return pc==null?'':'<span class="pill '+({r:'down',y:'wa',g:'up'})[mpZ(pc)]+'">'+(pc<0?'−':'')+nf(Math.abs(pc)*100,0)+' %</span>'}
function mpOk(){return UE&&COST&&!COST.err&&DT&&ST&&PL}
function mpDot(c){return '<i class="mqd'+(c.ring?' o':'')+'" style="--k:'+CH_COLOR[c.c]+'"></i>'}
function mpRows(R){var C=MP5.filter(function(c){return R.some(function(r){return r.ch[c.k].pc!=null})});if(MPc&&!C.some(function(c){return c.k===MPc}))MPc='';var V=C.filter(function(c){return !MPc||c.k===MPc});
  var L=R.map(function(r){var P=V.map(function(c){return r.ch[c.k]}).filter(function(w){return w.pc!=null}).sort(function(a,b){return a.pc-b.pc});return {r:r,P:P}}).filter(function(x){return x.P.length}).sort(function(a,b){return a.P[0].pc-b.P[0].pc}),lo=0,hi=.6;
  L.forEach(function(x){lo=Math.min(lo,x.P[0].pc);hi=Math.max(hi,x.P[x.P.length-1].pc)});var s=function(v){return ((v-lo)/(hi-lo)*100).toFixed(2)+'%'};
  var f='<div class="seg mqf"><button type="button" data-mp="" class="'+(MPc?'':'on')+'">Усі</button>'+C.map(function(c){return '<button type="button" data-mp="'+c.k+'" class="'+(MPc===c.k?'on':'')+'">'+mpDot(c)+c.n+'</button>'}).join('')+'</div>';
  return '<div class="card"><div class="mqh"><h3>Націнка по товарах</h3>'+f+'</div><div class="hb mql'+(MPc?'':' all')+'"><div class="mqr mqx"><span></span><span class="mqg"><em style="left:'+s(0)+'">0</em><em style="left:'+s(PRA.min)+'">50 %</em></span>'+(MPc?'<span></span>':'')+'</div>'+L.map(function(x){
    return '<div class="mqr" data-pn="w:p|'+esc(x.r.sku)+'" tabindex="0"><span><b>'+esc(x.r.nm)+'</b></span><span class="mqg" style="--a:'+s(0)+';--b:'+s(PRA.min)+'"><u style="left:'+s(PRA.min)+'"></u>'+x.P.map(function(w){return '<i class="mqd'+(w.c.ring?' o':'')+'" style="--k:'+CH_COLOR[w.c.c]+';left:'+s(w.pc)+'"'+tipAttr(w.c.n,[['Ціна',mpM(w.cur,w.c),''],['Заробіток зі штуки',prM(w.e),''],['Націнка',nf(w.pc*100,0)+' %','']])+'></i>'}).join('')+'</span>'+(MPc?'<span class="mqv">'+mpPill(x.P[0].pc)+'</span>':'')+'</div>'}).join('')+'</div></div>'}
function pagePrice(){chLoad();ueLoad();costLoad();dtLoad();stLoad();plLoad();
  if(PLerr||UEerr||DTerr||STerr||COST&&COST.err)return '<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  if(!mpOk())return '<div class="card"><div class="mut">'+(window.__tabloPriceList?'Завантаження даних…':('Ціни з '+CFG.ops+' ще підключаємо.'))+'</div></div>';
  MP5.forEach(function(c){c.n=CHP[c.f]||c.n});var R=mpBuild().R;return mpNote()+'<div class="mqb"><button type="button" class="cbb" data-pn="w:all">Ціни по всіх каналах</button></div>'+mpRows(R)}
/* Плашка стоїть, доки Антон не впорядкує ціни в BaseLinker (Ігор 27.12). Коли впорядкує: MPBAD=0 */
var MPBAD=1;
function mpNote(){return '<div class="mqz'+(MPBAD?' bad':'')+'">'+(MPBAD?'<b>Цим цінам поки вірити не можна</b><span>У цінах безлад. Антон наводить лад, після цього плашку знімемо.</span>':'')+('<span>Ціни беремо з '+CFG.ops+'. Які стоять там, такі мають бути в усіх каналах.</span></div>')}
function mpTitle(id){return id.charAt(0)==='p'?esc(pname(id.slice(2))):'Ціни по всіх каналах'}
function mpP(w,c){return w.cur?'<b>'+mpM(w.cur,c)+'</b>':'<span class="mut">—</span>'}
function mpOne(r){return '<div class="card"><h3>Ціни по каналах</h3><div class="tw"><table class="mqtb"><tr><th>Канал</th><th>Ціна</th><th>Заробіток зі штуки</th><th>Націнка</th></tr>'+MP5.map(function(c){var w=r.ch[c.k],no='<span class="mut">—</span>';return '<tr><td>'+mpDot(c)+' '+c.n+'</td><td>'+mpP(w,c)+'</td><td>'+(w.pc==null?no:prM(w.e))+'</td><td>'+(w.pc==null?no:mpPill(w.pc))+'</td></tr>'}).join('')+'</table></div></div>'}
function mpBody(id){if(!mpOk())return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';var R=mpBuild().R.slice(),r;
  if(id.charAt(0)!=='p'){R.sort(function(a,b){return a.nm.localeCompare(b.nm,'uk')});
    return mpNote()+'<div class="card mqw"><div class="mqm">'+R.map(function(r){return '<div data-pn="w:p|'+esc(r.sku)+'"><h4>'+esc(r.nm)+'</h4>'+MP5.map(function(c){return '<p><span>'+mpDot(c)+' '+c.n+'</span>'+mpP(r.ch[c.k],c)+'</p>'}).join('')+'</div>'}).join('')+'</div><div class="tw"><table class="mqtb mqp"><tr><th>Товар</th>'+MP5.map(function(c){return '<th>'+mpDot(c)+' '+c.n+'</th>'}).join('')+'</tr>'+R.map(function(r){return '<tr class="go" data-pn="w:p|'+esc(r.sku)+'"><td>'+esc(r.nm)+'</td>'+MP5.map(function(c){return '<td>'+mpP(r.ch[c.k],c)+'</td>'}).join('')+'</tr>'}).join('')+'</table></div></div>'}
  r=R.filter(function(x){return x.sku===id.slice(2)})[0];if(!r)return '<div class="card"><div class="mut">Немає даних.</div></div>';
  return '<div class="card"><div class="kl">Собівартість</div><div class="kv">'+prM(r.cost)+'</div></div><div style="height:16px"></div>'+mpOne(r)+'<div style="height:16px"></div><button type="button" class="cbtn" data-go="card=p:'+esc(r.sku)+'">Картка товару</button>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-mp]');if(!b)return;MPc=b.getAttribute('data-mp');render()});
/* ціна по каналах у картці товару */
var _cardProduct=cardProduct;cardProduct=function(sku){var h=_cardProduct(sku),C=prCh(function(x){return x.sku===sku});
  var blk=card('Ціна сьогодні по каналах','Середня ціна штуки без ПДВ за останні 30 днів',C.length?'<div class="grid rks g3" style="margin:0">'+C.map(prTile).join('')+'</div>':'<div class="mut">За останні 30 днів продажів не було.</div>');
  if(window.__tabloPriceList){ueLoad();costLoad();dtLoad();stLoad();plLoad();var pr=mpOk()&&mpBuild().R.filter(function(x){return x.sku===sku})[0];if(pr)blk=mpOne(pr)}
  h=h.replace('data-go="tab=mgoods"','data-go="tab='+(S.from&&S.from!=='mgoods'?S.from:'abc')+'"');
  var i=h.indexOf('<div class="row">');return i<0?h+blk:h.slice(0,i)+'<div style="margin-bottom:16px">'+blk+'</div>'+h.slice(i)};
function simBase(sku,ch){var m3=shownM(),o={u:0,ua:0,s:0,cost:0,comm:0,del:0,hand:0,ret:0,earn:0};/* del = доставка за наш рахунок: плата перевізнику мінус оплата покупця */
  (UE.rows||[]).forEach(function(x){if(x.sku!==sku||m3.indexOf(String(x.month).slice(0,7))<0)return;if(ch&&String(x.channel)!==ch)return;var u=+x.units||0;o.ua+=u;if(!(u>0)||+x.units_full<u)return;
    o.u+=u;o.s+=+x.sale_net_pln||0;o.cost+=+x.cost_pln||0;o.comm+=(+x.commission_pln||0)+(+x.payment_fee_pln||0);o.del+=(+x.delivery_pln||0)-(+x.delivery_paid_pln||0);o.hand+=(+x.handling_pln||0);o.ret-=+x.return_adjust_pln||0;o.earn+=+x.earn_pln||0});
  if(!(o.u>0)||!(o.s>0))return ch?simPlan(sku,ch):null;var u=o.u;
  /* темп продажу: як на «Запасах» (продано за 30 днів ÷ дні в наявності), бо середнє за 3 місяці занижує товари, яких не було на складі (Ігор 12.12) */
  var perM=Math.round(o.ua/Math.max(1,m3.length)),si=ST&&(ST.items||[]).filter(function(x){return x.sku===sku})[0],pd=si?(si.perDayInStock!=null?+si.perDayInStock:+si.pace):NaN;
  if(pd>0){var uaAll=0;(UE.rows||[]).forEach(function(x){if(x.sku===sku&&m3.indexOf(String(x.month).slice(0,7))>=0)uaAll+=+x.units||0});perM=Math.round(pd*30.4*(ch&&uaAll>0?o.ua/uaAll:1))}
  var b={p:o.s/u,cost:o.cost/u,comm:o.comm/u,del:o.del/u,hand:o.hand/u,ret:o.ret/u,earn:o.earn/u,perM:Math.max(1,perM)};b.other=b.p-b.cost-b.comm-b.del-b.hand-b.ret-b.earn;return simAds(b)}
/* немає продажів із відомими витратами: ціна з BaseLinker, витрати за тарифами, графік для 10 штук */
function simPlan(sku,ch){var r=window.__tabloPriceList&&mpOk()?mpBuild().R.filter(function(x){return x.sku===sku})[0]:null,w=r&&r.ch[ch];if(!w||!w.L||!w.cur)return null;
  var o=w.o,p=prNet(w,w.cur),b={p:p,cost:o.cost,comm:o.kc*p+(o.fix||0),del:o.del-(o.paid||0),hand:o.hand,earn:(w.L.a+o.ads)*p+w.L.b,perM:10,other:0,plan:1};b.ret=b.p-b.cost-b.comm-b.del-b.hand-b.earn;return simAds(b)}
/* заробіток скрізь після реклами: та сама частка від ціни, що й у «Ціни й націнка» (рішення 12.11) */
function simAds(b){b.ads=PRA.ads*b.p;b.earn-=b.ads;return b}
function simAt(b,x){var k=1+x/100,p=b.p*k,cm=b.comm*k,ad=b.ads*k,e=p-b.cost-cm-ad-b.del-b.hand-b.ret-b.other;return {p:p,cost:b.cost,comm:cm,ads:ad,del:b.del,hand:b.hand,ret:b.ret,other:b.other,earn:e,need:e>0&&b.earn>0?b.perM*b.earn/e:null}}
var SIMP=[['Собівартість','cost','var(--q41)'],['Комісія каналу','comm','var(--q24)'],['Реклама','ads','#5fa8d3'],['Доставка за наш рахунок','del','var(--q10)'],['Склад','hand','var(--q4)'],['Повернення','ret','var(--q42)'],['Інше','other','var(--q38)'],['Лишається','earn','var(--q37)']];
function sg(v,d){return (v>0?'+':v<0?'−':'')+nf(Math.abs(v),d||0)}
function simT(l,a,b,fmt,sub,neutral){var d=b?(a-b)/Math.abs(b)*100:0,cl=neutral||Math.abs(d)<0.5?'na':d>0?'up':'down';
  return '<div class="card sk"><div class="kl">'+l+'</div><div class="skv">'+fmt(a)+(b!=null&&Math.abs(d)>=0.5?' <span class="pill '+cl+'">'+sg(d)+' %</span>':'')+'</div><div class="ks">'+sub+'</div></div>'}
function simUnits(){return S.wu!==''&&S.wu!=null&&!isNaN(+S.wu)?+S.wu:null}
function simTiles(b,x){var n=simAt(b,x),pc=function(v){return nf(v,v<20?1:0)+' шт'};
  return simT('Ціна штуки без ПДВ',n.p,b.p,zl2,'зараз '+zl2(b.p),true)+
    simT('Заробіток зі штуки',n.earn,b.earn,zl2,n.earn<=0?'за такої ціни — продаж у мінус':'зараз '+zl2(b.earn))+
    (n.need==null?simT('Скільки штук продавати на місяць',0,null,function(){return 'неможливо'},'за такої ціни той самий заробіток неможливий'):simT(b.plan?'Скільки штук продати замість 10':'Скільки штук продавати на місяць',n.need,b.perM,pc,'щоб заробити стільки ж, як зараз: '+zl(b.earn*b.perM)+' · зараз продаємо '+pc(b.perM)+' (темп за 30 днів у наявності)',true))}
function simNeed(b,x){var n=simAt(b,x);return n.need==null?'за такої ціни той самий заробіток неможливий':'щоб заробити стільки ж, як зараз, треба '+nf(n.need,n.need<20?1:0)+' шт'}
function simBars(b,x){var n=simAt(b,x),mx=Math.max(b.p,n.p)||1;
  function row(l,o){var segs=SIMP.map(function(q){var v=Math.max(0,o[q[1]]);return v>0?'<i'+tipAttr(q[0],[[q[0],zl2(o[q[1]]),q[2]]])+' style="width:'+(v/mx*100).toFixed(2)+'%;background:'+q[2]+'"></i>':''}).join('');
    return '<div class="kb"><div class="kbh"><span class="kbl">'+l+' · '+zl2(o.p)+'</span><b>лишається '+zl2(o.earn)+'</b></div><span class="kbt simk">'+segs+'</span></div>'}
  return row('Зараз',Object.assign({p:b.p},b))+row('Нова ціна',n)+legend(SIMP.map(function(q){return {name:q[0],color:q[2]}}))}
var SIMB=null,SIMK='';
var SIMV=[-30,-20,-10,0,10,20,30];
function simVol(b,x){var n=simAt(b,x),ref=b.earn*b.perM,P=SIMV.map(function(k){var u=Math.max(0,Math.round(b.perM*(1+k/100)));return {k:k,u:u,e:n.earn*u}}),mx=Math.max.apply(null,P.map(function(o){return o.e}).concat([ref,1])),mn=Math.min.apply(null,P.map(function(o){return o.e}).concat([0])),H=150,sc=function(v){return (v-mn)/(mx-mn)*H};
  var cols=P.map(function(o){var up=o.e>=ref-0.5,h=Math.max(2,sc(o.e)-sc(0)),d=ref?(o.e-ref)/ref*100:0;
    return '<div class="svc'+(o.k===0?' now':'')+'"'+tipAttr('Продамо '+o.u+' шт',[['Заробіток за місяць',zl(o.e),up?'var(--q37)':'var(--q10)'],['Зараз',zl(ref),''],['Різниця',sg(o.e-ref)+(' '+CUR),'']])+'><span class="svv">'+short(o.e)+'</span><span class="svb" style="height:'+h.toFixed(1)+'px;background:'+(up?'var(--q37)':'var(--q10)')+'"></span><span class="svu">'+o.u+' шт</span><span class="svk">'+(o.k?sg(o.k)+' %':'як зараз')+'</span></div>'}).join('');
  return '<div class="svw"><div class="svr" style="bottom:'+(sc(ref)+40).toFixed(1)+'px"></div><div class="svg2" style="height:'+(H+60)+'px">'+cols+'</div></div>'}
function simUp(){if(!SIMB)return;var px=document.querySelector('input[data-sim="p"]');if(!px)return;var x=+px.value;
  document.getElementById('simv').textContent=sg(x)+' %';document.getElementById('simT').innerHTML=simTiles(SIMB,x);document.getElementById('simB').innerHTML=simBars(SIMB,x);document.getElementById('simV').innerHTML=simVol(SIMB,x)}
document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('input[data-sim]'))simUp()});
/* повернення движка в нуль: кнопка або подвійний клік по блоку (Ігор 12.12) */
function simZero(){var px=document.querySelector('input[data-sim="p"]');if(!px)return;px.value=0;simUp();S.wx='0';history.replaceState(null,'',toHash())}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-simz]'))simZero()});
document.addEventListener('dblclick',function(e){if(e.target.closest&&e.target.closest('.simc')){var g=getSelection&&getSelection();if(g&&g.removeAllRanges)g.removeAllRanges();simZero()}});
document.addEventListener('change',function(e){var r=e.target.closest&&e.target.closest('input[data-sim]');if(!r)return;S.wx=r.value;history.replaceState(null,'',toHash())});
/* вибір товару: стрілки по черзі й список із пошуком, у рядку ціна й заробіток зі штуки (Ігор 27.12) */
function simPick(sku){var n=SIML.length,i=SIML.indexOf(sku),ar=function(d,t){return '<button type="button" class="wfa" data-set="wp='+SIML[(i+d+n)%n]+'" title="'+t+'" aria-label="'+t+'"><svg viewBox="0 0 24 24"><path d="'+(d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg></button>'};
  return '<div class="wfp">'+ar(-1,'Попередній товар')+'<div class="dd"><button class="ddb" type="button" data-dd="1"><b>'+esc(pname(sku))+'</b><i class="ddc"></i></button><div class="ddm wfm"><input class="wfq" type="search" placeholder="Знайти товар" aria-label="Знайти товар" autocomplete="off"><div class="wfh"><span></span><span>Без ПДВ</span><span>Заробіток</span></div><div class="wfl">'+SIML.map(function(k){var b=simBase(k,S.wc);return '<button type="button" class="wfi'+(k===sku?' on':'')+'" data-set="wp='+k+'"><span>'+esc(pname(k))+'</span>'+(b?'<span>'+nf(b.p,0)+(' '+CUR+'</span><b class="')+(b.earn<0?'badn':'')+'">'+nf(b.earn,0)+(' '+CUR+'</b>'):'<span></span><span class="mut">немає</span>')+'</button>'}).join('')+'</div></div></div>'+ar(1,'Наступний товар')+'</div>'}
document.addEventListener('input',function(e){var q=e.target;if(!q.classList||!q.classList.contains('wfq'))return;var t=q.value.trim().toLowerCase();Array.prototype.forEach.call(q.parentNode.querySelectorAll('.wfi'),function(b){b.hidden=t&&(b.firstChild.textContent+' '+b.getAttribute('data-set')).toLowerCase().indexOf(t)<0})});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.wfp [data-dd]');if(!b)return;var q=b.parentNode.querySelector('.wfq'),o=b.parentNode.querySelector('.wfi.on');if(!b.parentNode.classList.contains('open'))return;if(o)o.parentNode.scrollTop=o.offsetTop-o.parentNode.offsetTop-60;if(matchMedia('(min-width:821px)').matches)q.focus({preventScroll:true})},true);
document.addEventListener('keydown',function(e){var q=e.target;if(!q.classList||!q.classList.contains('wfq'))return;if(e.key==='Escape')q.closest('.dd').classList.remove('open');else if(e.key==='Enter'){var f=q.parentNode.querySelector('.wfi:not([hidden])');if(f)f.click()}});
function simBlock(sku,chs){var cc=chs.filter(function(c){return c[0]===S.wc})[0],b=simBase(sku,S.wc);if(!b)return '';SIMB=b;
  var x=+S.wx;if(!(x>=-30&&x<=30)||isNaN(x))x=0;
  var h='<div class="wfr">'+(S.card?'':simPick(sku))+dd('Канал',cc?cc[1]:'усі',[{t:'Усі канали',on:!S.wc,set:'wc='}].concat(chs.map(function(c){return {t:c[1],on:S.wc===c[0],set:'wc='+c[0]}})))+(S.card?'':'<button type="button" class="cbtn sm" data-go="card=p:'+esc(sku)+'">Картка товару</button>')+'</div>';
  h+='<div class="card simc"><div class="simr"><div class="siml">Ціна <b id="simv">'+sg(x)+' %</b><button type="button" class="simz" data-simz="1" title="Повернути поточну ціну" aria-label="Повернути поточну ціну"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg></button></div><div class="simsl"><button type="button" class="simst" data-simst="-1" title="Мінус 1 %" aria-label="Мінус 1 %">−</button><input type="range" min="-30" max="30" step="1" value="'+x+'" data-sim="p" title="від −30 до +30 %"><button type="button" class="simst" data-simst="1" title="Плюс 1 %" aria-label="Плюс 1 %">+</button></div></div></div>';
  h+='<div class="grid rks g3 simg" id="simT">'+simTiles(b,x)+'</div>';
  h+='<div class="row simrow">'+card(b.plan?('Заробіток з 10 штук, '+CUR):('Заробіток за місяць, '+CUR),'За нової ціни. Пунктир — скільки заробляємо зараз: '+zl(b.earn*b.perM)+'. Зелене — більше, червоне — менше','<div id="simV">'+simVol(b,x)+'</div>')+card('Куди йдуть гроші зі штуки','Зараз і за новою ціною','<div id="simB">'+simBars(b,x)+'</div>')+'</div>';
  return h}
var SIML=[];
function simList(){var m3=shownM(),tot={};(UE.rows||[]).forEach(function(x){if(m3.indexOf(String(x.month).slice(0,7))>=0&&+x.units_full>0)tot[x.sku]=(tot[x.sku]||0)+(+x.sale_net_pln||0)});SIML=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a]});return SIML}
function simChs(sku){var L=MP5.map(function(c){return [c.k,CHP[c.f]||c.n]}),k=L.map(function(c){return c[0]});ueChs().forEach(function(c){if(k.indexOf(c[0])<0&&!/^(amazon|tiktok)/.test(c[0]))L.push(c)});return L.filter(function(c){return simBase(sku,c[0])})}
function simNeedData(){if(!window.__tabloPriceList)return;costLoad();dtLoad();plLoad()}
/* канал із посилання ще не порахований: чекаємо на ціни, а не скидаємо його */
function simWait(chs){return !!(S.wc&&!chs.some(function(c){return c[0]===S.wc})&&window.__tabloPriceList&&!mpOk()&&!(PLerr||DTerr||STerr||COST&&COST.err))}
function pageWhatIf(){ueLoad();stLoad();simNeedData();if(!UE||!ST&&!STerr&&window.__tabloStock)return UEWAIT();var L=simList();if(!L.length)return '<div class="card"><div class="mut">Немає товарів, де відомі всі витрати.</div></div>';
  if(L.indexOf(S.wp)<0)S.wp=L[0];var chs=simChs(S.wp);if(simWait(chs))return UEWAIT();if(S.wc&&!chs.some(function(c){return c[0]===S.wc}))S.wc='';return simBlock(S.wp,chs)}
var _cardProduct2=cardProduct;cardProduct=function(sku){var h=_cardProduct2(sku);ueLoad();stLoad();simNeedData();if(!UE||!ST&&!STerr&&window.__tabloStock)return h;simList();var chs=simChs(sku);if(!simBase(sku,'')){if(!chs.length)return h;if(!S.wc)S.wc=chs[0][0]}
  if(simWait(chs))return h;if(S.wc&&!chs.some(function(c){return c[0]===S.wc}))S.wc='';var blk='<h3 class="simh3">Симулятор ціни</h3>'+simBlock(sku,chs);
  var i=h.indexOf('<div class="row">');return i<0?h+blk:h.slice(0,i)+blk+'<div style="height:16px"></div>'+h.slice(i)};

