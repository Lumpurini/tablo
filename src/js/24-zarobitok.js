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
function pagePrice(){var C=prCh();if(!C.length)return '<div class="card"><div class="mut">За останні 30 днів продажів не було.</div></div>';
  var h='<div class="grid rks g3">'+C.map(prTile).join('')+'</div>',r=pr30(),by={};
  D.daily.forEach(function(x){if(!inR(x.d,r)||!x.sku)return;var o=by[x.sku]||(by[x.sku]={sku:x.sku,c:{},net:0});o.net+=v(x.net);var k=o.c[x.channel]||(o.c[x.channel]={n:0,u:0,cn:0,gp:0});k.n+=v(x.net);k.u+=+x.units||0;if(x.cost){k.cn+=v(x.net);k.gp+=v(x.net)-v(x.cost)}});
  var P=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return b.net-a.net}),chs=C.map(function(o){return o.ch});
  var t='<div class="tw"><table><tr><th>Товар</th>'+chs.map(function(c){return '<th>'+esc(c==='Amazon'?'Amazon DE':chName(c))+'</th>'}).join('')+'<th>Націнка</th></tr>'+P.map(function(o){var cn=0,gp=0;chs.forEach(function(c){var k=o.c[c];if(k){cn+=k.cn;gp+=k.gp}});
    return '<tr class="go" data-go="card=p:'+esc(o.sku)+'"><td>'+esc(pname(o.sku))+'</td>'+chs.map(function(c){var k=o.c[c];return '<td>'+(k&&k.u?money(k.n/k.u):'<span class="mut">—</span>')+'</td>'}).join('')+'<td>'+(cn>gp&&gp?nf(gp/(cn-gp)*100,0)+' %':'—')+'</td></tr>'}).join('')+'</table></div>';
  var M=P.map(function(o){var cn=0,gp=0;chs.forEach(function(c){var k=o.c[c];if(k){cn+=k.cn;gp+=k.gp}});return {sku:o.sku,m:cn>gp&&gp?gp/(cn-gp)*100:null,net:o.net}}).filter(function(x){return x.m!=null}).sort(function(a,b){return a.m-b.m});
  var tn=0,tg=0;P.forEach(function(o){chs.forEach(function(c){var k=o.c[c];if(k){tn+=k.cn;tg+=k.gp}})});var avg=tn>tg&&tg?tg/(tn-tg)*100:null,mx=Math.max.apply(null,M.map(function(x){return x.m}).concat([avg||0,1]));
  var bars2=M.length?'<div class="hb">'+M.map(function(x){var lo=avg!=null&&x.m<avg;return '<div class="hbr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(pname(x.sku))+'</b></span><span class="hbt"><i style="width:'+(x.m/mx*100).toFixed(1)+'%;background:'+(lo?'var(--h2)':'var(--c-sales)')+'"></i>'+(avg!=null?'<u style="left:'+(avg/mx*100).toFixed(1)+'%"></u>':'')+'</span><span class="hbv"><b>'+nf(x.m,0)+' %</b> <span class="mut">· '+money(x.net)+'</span></span></div>'}).join('')+'</div>':'<div class="mut">Немає товарів із відомою собівартістю.</div>';
  h+='<div style="height:16px"></div>'+card('Націнка по товарах','Валовий прибуток до собівартості за останні 30 днів, усі канали. Найнижча зверху. Риска — середня по компанії'+(avg!=null?' '+nf(avg,0)+' %':'')+'; жовті нижче за неї. Праворуч — продажі товару без ПДВ.',bars2);
  return h+'<div style="height:16px"></div>'+tbx('Націнка по товарах|'+C.map(function(o){return esc(chName(o.ch))}).join('|'),'Ціни по товарах',t,'Середня ціна штуки без ПДВ за останні 30 днів.')}
/* ціна по каналах у картці товару */
var _cardProduct=cardProduct;cardProduct=function(sku){var h=_cardProduct(sku),C=prCh(function(x){return x.sku===sku});
  var blk=card('Ціна сьогодні по каналах','Середня ціна штуки без ПДВ за останні 30 днів',C.length?'<div class="grid rks g3" style="margin:0">'+C.map(prTile).join('')+'</div>':'<div class="mut">За останні 30 днів продажів не було.</div>');
  h=h.replace('data-go="tab=mgoods"','data-go="tab='+(S.from&&S.from!=='mgoods'?S.from:'abc')+'"');
  var i=h.indexOf('<div class="row">');return i<0?h+blk:h.slice(0,i)+'<div style="margin-bottom:16px">'+blk+'</div>'+h.slice(i)};
function simBase(sku,ch){var m3=shownM(),o={u:0,ua:0,s:0,cost:0,comm:0,del:0,hand:0,ret:0,earn:0};/* del = доставка за наш рахунок: плата перевізнику мінус оплата покупця */
  (UE.rows||[]).forEach(function(x){if(x.sku!==sku||m3.indexOf(String(x.month).slice(0,7))<0)return;if(ch&&String(x.channel)!==ch)return;var u=+x.units||0;o.ua+=u;if(!(u>0)||+x.units_full<u)return;
    o.u+=u;o.s+=+x.sale_net_pln||0;o.cost+=+x.cost_pln||0;o.comm+=(+x.commission_pln||0)+(+x.payment_fee_pln||0);o.del+=(+x.delivery_pln||0)-(+x.delivery_paid_pln||0);o.hand+=(+x.handling_pln||0);o.ret-=+x.return_adjust_pln||0;o.earn+=+x.earn_pln||0});
  if(!(o.u>0)||!(o.s>0))return null;var u=o.u;
  /* темп продажу: як на «Запасах» (продано за 30 днів ÷ дні в наявності), бо середнє за 3 місяці занижує товари, яких не було на складі (Ігор 12.12) */
  var perM=Math.round(o.ua/Math.max(1,m3.length)),si=ST&&(ST.items||[]).filter(function(x){return x.sku===sku})[0],pd=si?(si.perDayInStock!=null?+si.perDayInStock:+si.pace):NaN;
  if(pd>0){var uaAll=0;(UE.rows||[]).forEach(function(x){if(x.sku===sku&&m3.indexOf(String(x.month).slice(0,7))>=0)uaAll+=+x.units||0});perM=Math.round(pd*30.4*(ch&&uaAll>0?o.ua/uaAll:1))}
  var b={p:o.s/u,cost:o.cost/u,comm:o.comm/u,del:o.del/u,hand:o.hand/u,ret:o.ret/u,earn:o.earn/u,perM:Math.max(1,perM)};b.other=b.p-b.cost-b.comm-b.del-b.hand-b.ret-b.earn;return b}
function simAt(b,x){var k=1+x/100,p=b.p*k,cm=b.comm*k,e=p-b.cost-cm-b.del-b.hand-b.ret-b.other;return {p:p,cost:b.cost,comm:cm,del:b.del,hand:b.hand,ret:b.ret,other:b.other,earn:e,need:e>0&&b.earn>0?b.perM*b.earn/e:null}}
var SIMP=[['Собівартість','cost','var(--q41)'],['Комісія каналу','comm','var(--q24)'],['Доставка за наш рахунок','del','var(--q10)'],['Склад','hand','var(--q4)'],['Повернення','ret','var(--q42)'],['Інше','other','var(--q38)'],['Лишається','earn','var(--q37)']];
function sg(v,d){return (v>0?'+':v<0?'−':'')+nf(Math.abs(v),d||0)}
function simT(l,a,b,fmt,sub,neutral){var d=b?(a-b)/Math.abs(b)*100:0,cl=neutral||Math.abs(d)<0.5?'na':d>0?'up':'down';
  return '<div class="card sk"><div class="kl">'+l+'</div><div class="skv">'+fmt(a)+(b!=null&&Math.abs(d)>=0.5?' <span class="pill '+cl+'">'+sg(d)+' %</span>':'')+'</div><div class="ks">'+sub+'</div></div>'}
function simUnits(){return S.wu!==''&&S.wu!=null&&!isNaN(+S.wu)?+S.wu:null}
function simTiles(b,x){var n=simAt(b,x),pc=function(v){return nf(v,v<20?1:0)+' шт'};
  return simT('Ціна штуки без ПДВ',n.p,b.p,zl2,'зараз '+zl2(b.p),true)+
    simT('Заробіток зі штуки',n.earn,b.earn,zl2,n.earn<=0?'за такої ціни — продаж у мінус':'зараз '+zl2(b.earn)+' · до реклами')+
    (n.need==null?simT('Скільки штук продавати на місяць',0,null,function(){return 'неможливо'},'за такої ціни той самий заробіток неможливий'):simT('Скільки штук продавати на місяць',n.need,b.perM,pc,'щоб заробити стільки ж, як зараз: '+zl(b.earn*b.perM)+' · зараз продаємо '+pc(b.perM)+' (темп за 30 днів у наявності)',true))}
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
  h+='<div class="row simrow">'+card(('Заробіток за місяць, '+CUR),'За нової ціни. Пунктир — скільки заробляємо зараз: '+zl(b.earn*b.perM)+'. Зелене — більше, червоне — менше','<div id="simV">'+simVol(b,x)+'</div>')+card('Куди йдуть гроші зі штуки','Зараз і за новою ціною','<div id="simB">'+simBars(b,x)+'</div>')+'</div>';
  return h}
var SIML=[];
function simList(){var m3=shownM(),tot={};(UE.rows||[]).forEach(function(x){if(m3.indexOf(String(x.month).slice(0,7))>=0&&+x.units_full>0)tot[x.sku]=(tot[x.sku]||0)+(+x.sale_net_pln||0)});SIML=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a]});return SIML}
function simChs(sku){return ueChs().filter(function(c){return simBase(sku,c[0])}).map(function(c){return [c[0],c[0]==='shop'?'Shopify':c[1]]})}
function pageWhatIf(){ueLoad();stLoad();if(!UE||!ST&&!STerr&&window.__tabloStock)return UEWAIT();var L=simList();if(!L.length)return '<div class="card"><div class="mut">Немає товарів, де відомі всі витрати.</div></div>';
  if(L.indexOf(S.wp)<0)S.wp=L[0];var chs=simChs(S.wp);if(S.wc&&!chs.some(function(c){return c[0]===S.wc}))S.wc='';return simBlock(S.wp,chs)}
var _cardProduct2=cardProduct;cardProduct=function(sku){var h=_cardProduct2(sku);ueLoad();stLoad();if(!UE||!ST&&!STerr&&window.__tabloStock)return h;simList();var chs=simChs(sku);if(!simBase(sku,'')&&!chs.length)return h;
  if(S.wc&&!chs.some(function(c){return c[0]===S.wc}))S.wc='';var blk='<h3 class="simh3">Симулятор ціни</h3>'+simBlock(sku,chs);
  var i=h.indexOf('<div class="row">');return i<0?h+blk:h.slice(0,i)+blk+'<div style="height:16px"></div>'+h.slice(i)};

