/* ===== ПРОБНА ВЕРСІЯ: наскрізний період, продажі з фільтрами, тривоги ===== */
var GBAR={sales:1,goods:1,abc:1,funnel:1,soc:1,europe:1},GNOTE='';
function gLast(){return closed().slice(-1)[0]||curM()}
function gRange(){var p=S.gp||'prev',c=D.meta.current;
  if(p==='cur')return c;if(p==='q3')return pRange('q3');
  if(p==='y'){var f=c.to.slice(0,4)+'-01-01';if(f<D.meta.dataFrom)f=D.meta.dataFrom;return {from:f,to:c.to}}
  if(p==='c'&&S.gf&&S.gt){var a=S.gf<S.gt?S.gf:S.gt,b=S.gf<S.gt?S.gt:S.gf;if(a<D.meta.dataFrom)a=D.meta.dataFrom;if(b>c.to)b=c.to;if(a>b)a=b;return {from:a,to:b}}
  return mRange(gLast())}
function gDays(r){return Math.round((new Date(r.to+'T00:00:00')-new Date(r.from+'T00:00:00'))/864e5)+1}
function gPrev(){var p=S.gp||'prev',q=null;
  if(p==='cur')q=D.meta.previous;else if(p==='q3')q=pPrev('q3');else if(p==='y')q=null;
  else if(p==='c'){var r=gRange(),n=gDays(r);q={from:addDays(r.from,-n),to:addDays(r.from,-1)}}
  else{var pm=prevOf(gLast());q=pm?mRange(pm):null}
  return q&&q.from>=D.meta.dataFrom?q:null}
function gLab(){var p=S.gp||'prev';return p==='cur'?'Цей місяць':p==='q3'?'3 місяці':p==='y'?'Цей рік':p==='c'?'Вибрані дати':cap(mName(gLast()))}
function gSpan(r){return r.from===r.to?dmy(r.from):dm(r.from)+' – '+dmy(r.to)}
function gBar(){var p=S.gp||'prev',r=gRange(),q=gPrev(),c=D.meta.current;
  var it=[['cur','Цей місяць'],['prev','Минулий місяць'],['q3','3 місяці'],['y','Цей рік']];
  var h='<div class="gbar"><div class="seg segm">'+it.map(function(x){return '<button data-set="gp='+x[0]+'" class="'+(p===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
  h+='<span class="gds"><input type="date" data-gd="f" value="'+r.from+'" min="'+D.meta.dataFrom+'" max="'+c.to+'"> – <input type="date" data-gd="t" value="'+r.to+'" min="'+D.meta.dataFrom+'" max="'+c.to+'"></span>';
  if(S.tab==='sales')h+=q?'<button class="gch'+(S.cmp!=='0'?' on':'')+'" data-set="cmp='+(S.cmp!=='0'?'0':'1')+'">Порівняти з: '+gSpan(q)+'</button>':'<span class="gds">порівняти нема з чим: раніших даних немає</span>';
  return h+'</div>'}
document.addEventListener('change',function(e){var i=e.target.closest&&e.target.closest('input[data-gd]');if(!i||!i.value)return;var r=gRange();S.gf=i.dataset.gd==='f'?i.value:r.from;S.gt=i.dataset.gd==='t'?i.value:r.to;S.gp='c';history.replaceState(null,'',toHash());render()});
/* перед кожним малюванням: старі адреси, старі ключі періоду, перевірка фільтрів, дані для тривог */
function novaPre(){GNOTE='';
  if(!S.card&&['home','months','msources','ads','mgoods','econ'].indexOf(S.tab)>=0)S.tab='sales';
  var p=S.gp||'prev',l=gLast(),k=p==='cur'?curM():p==='q3'?'q3':p==='y'?'y':l,hasCur=S.tab==='goods'||S.tab==='abc';
  if(GBAR[S.tab]&&S.tab!=='sales'){
    if(p==='c'){k=l;GNOTE='Довільні дати на цій сторінці ще не працюють: показано '+mName(l)+'.'}
    else if(p==='cur'&&!hasCur){k=l;GNOTE='Поточного місяця на цій сторінці ще немає: показано '+mName(l)+'.'}
    else if(p==='y')GNOTE='«Цей рік» тут — останні 12 місяців.'}
  if(k===curM()&&!hasCur)k=l;
  S.m=S.ue=S.ep=S.fp=S.sp=k;
  if(S.fc&&sChannels().indexOf(S.fc)<0)S.fc=null;if(!S.fc)S.fs=null;
  if(S.fs&&sSources(S.fc,{from:D.meta.dataFrom,to:D.meta.current.to},null).indexOf(S.fs)<0)S.fs=null;
  alLoad();stLoad();ueLoad();euLoad('q3',pRange('q3'))}

/* ---------- Продажі: один дашборд, фільтри тип → канал → джерело ---------- */
function sTy(x){if(!S.ft)return true;var d=dirOf(x);return (d==='demand'?'demand':d==='none'?'none':'brand')===S.ft}
function sAdTy(x){if(!S.ft)return true;var mp=MP.indexOf(x.channel)>=0,dem=mp||x.source==='Пошук'||x.source==='AI-помічники';return (S.ft==='demand')===dem}
function sChannels(){var s={};D.daily.forEach(function(x){if(sTy(x))s[x.channel]=1});return channels().filter(function(c){return s[c]})}
function sRowF(c,src){var mp=c&&MP.indexOf(c)>=0;return function(x){if(c&&x.channel!==c)return false;if(!sTy(x))return false;if(src&&!mp&&srcLabel(x)!==src)return false;return true}}
function sAdF(c,src){var mp=c&&MP.indexOf(c)>=0,m=src&&!mp?src.match(/^(.+): реклама$/):null;return function(x){if(c&&x.channel!==c)return false;if(!sAdTy(x))return false;if(src&&!mp&&(!m||x.source!==m[1]))return false;return true}}
function sMeas(r,c,src){var f=sRowF(c,src),a=agg(r,f),ad=ads(r,sAdF(c,src)),o={net:a.net,gp:a.gp,units:a.units,orders:orders(r,f),spend:ad.spend};
  if(c&&MP.indexOf(c)>=0&&src){var pn=Math.min(ad.sales,Math.max(a.net,0)),pu=Math.min(ad.units,a.units),k=a.net>0?pn/a.net:0;
    if(src==='Без реклами'){o.net=a.net-pn;o.units=a.units-pu;o.gp=a.gp*(1-k);o.spend=0}else{o.net=pn;o.units=pu;o.gp=a.gp*k}o.orders=null}
  o.after=o.gp-o.spend;return o}
function sSources(c,r,q){if(!c)return [];if(MP.indexOf(c)>=0)return ['Реклама '+c,'Без реклами'];var k={};
  D.daily.forEach(function(x){if(x.channel===c&&sTy(x)&&(inR(x.d,r)||(q&&inR(x.d,q))))k[srcLabel(x)]=1});
  D.adsDaily.forEach(function(x){if(x.channel===c&&sAdTy(x)&&inR(x.d,r))k[x.source+': реклама']=1});
  return Object.keys(k).sort(function(a,b){return sMeas(r,c,b).net-sMeas(r,c,a).net})}
function sBuckets(r){var n=gDays(r),o=[],d;
  if(n<=31){for(d=r.from;d<=r.to;d=addDays(d,1))o.push({from:d,to:d,lab:String(+d.slice(8)),tip:dmy(d)});return {b:o,w:'по днях'}}
  if(n<=125){for(d=r.from;d<=r.to;d=addDays(d,7)){var e=addDays(d,6);if(e>r.to)e=r.to;o.push({from:d,to:e,lab:dm(d),tip:dm(d)+' – '+dm(e)})}return {b:o,w:'по тижнях'}}
  var m=ym(r.from);while(m<=ym(r.to)){var x=mRange(m);o.push({from:x.from<r.from?r.from:x.from,to:x.to>r.to?r.to:x.to,lab:mShort(m),tip:cap(mName(m))});m=addM(m,1)}return {b:o,w:'по місяцях'}}
function sDims(r,q){var c=S.fc,src=S.fs;
  if(!c)return sChannels().map(function(x){return {name:chName(x),color:CH_COLOR[x]||'#94a3b8',set:'fc='+x,m:function(rr){return sMeas(rr,x,null)}}});
  if(!src){var mp=MP.indexOf(c)>=0;return sSources(c,r,q).map(function(k,i){return {name:k,color:mp?(i?'#3b82f6':'#f59e0b'):RPAL[i%RPAL.length],set:'fs='+k,m:function(rr){return sMeas(rr,c,k)}}})}
  return [{name:src,color:CH_COLOR[c]||'#3b82f6',m:function(rr){return sMeas(rr,c,src)}}]}
function sScope(){var a=[];if(S.ft)a.push(S.ft==='brand'?'брендові продажі':S.ft==='demand'?'продажі на попиті':'');if(S.fc)a.push(chName(S.fc));if(S.fs)a.push(S.fs);return a.filter(Boolean).join(' · ')||'усі продажі'}
function sProducts(r){var c=S.fc,src=S.fs,f=sRowF(c,src),m={};
  D.daily.forEach(function(x){if(!inR(x.d,r)||!x.sku||!f(x))return;var o=m[x.sku]||(m[x.sku]={sku:x.sku,net:0,units:0});o.net+=v(x.net);o.units+=+x.units||0});
  var a=Object.keys(m).map(function(k){return m[k]});
  if(c&&MP.indexOf(c)>=0&&src)a.forEach(function(o){var ad=adItem(o.sku,r,c),pn=Math.min(ad.sales,Math.max(o.net,0)),pu=Math.min(ad.units,o.units);if(src==='Без реклами'){o.net-=pn;o.units-=pu}else{o.net=pn;o.units=pu}});
  return a.filter(function(o){return o.net>0||o.units>0}).sort(function(x,y){return y.net-x.net})}
function sSeg(lab,key,cur,items){return '<div><span class="navl">'+lab+'</span><div class="seg segm">'+items.map(function(x){return '<button data-set="'+key+'='+esc(x[0])+'" class="'+((cur||'')===x[0]?'on':'')+'">'+esc(x[1])+'</button>'}).join('')+'</div></div>'}
function pageSales(){var r=gRange(),q=S.cmp!=='0'?gPrev():null,c=S.fc,src=S.fs,all={from:D.meta.dataFrom,to:D.meta.current.to};
  var h='<div class="sfl">'+sSeg('Тип','ft',S.ft,[['','Усі'],['brand','Брендові'],['demand','На попиті']])+
    sSeg('Канал','fc',c,[['','Усі канали']].concat(sChannels().map(function(x){return [x,chName(x)]})))+
    (c?sSeg('Джерело','fs',src,[['','Увесь канал']].concat(sSources(c,all,null).map(function(x){return [x,x]}))):'')+'</div>';
  var a=sMeas(r,c,src),b=q?sMeas(q,c,src):null,an=gLab(),bn='Попередній період',sc=sScope();
  function tile(l,x,y,fmt,col,sub,neutral){return b?ringKpi({l:l,a:x,b:y,fmt:fmt,col:col,an:an,bn:bn,sub:sub,neutral:neutral}):kpi(l,fmt(x),'',sub)}
  var ordT=a.orders==null?tile('Штук',a.units,b&&b.units,num,'#8b5cf6','для поділу «з рекламою / без» замовлень не рахуємо'):tile('Замовлень',a.orders,b&&b.orders,num,'#8b5cf6',num(a.units)+' шт · середній чек '+(a.orders?money(a.net/a.orders):'—'));
  h+='<div class="grid rks">'+tile('Продажі без ПДВ',a.net,b&&b.net,money,'#3b82f6',sc)+ordT+
    tile('Прибуток після реклами',a.after,b&&b.after,money,'#22c55e','продажі мінус собівартість і реклама')+
    tile('Витрати на рекламу',a.spend,b&&b.spend,money,'#ef4444',a.spend>0?'продажі ÷ реклама: '+coef(a.net,a.spend):'реклами за період не було',true)+'</div>';
  var dims=sDims(r,q),bk=sBuckets(r),ser=dims.map(function(d){return {name:d.name,color:d.color,values:bk.b.map(function(x){return d.m(x).net})}});
  if(ser.length>6){var rest=ser.slice(5),o={name:'Інші',color:'#94a3b8',values:bk.b.map(function(_,i){return rest.reduce(function(s,x){return s+x.values[i]},0)})};ser=ser.slice(0,5).concat([o])}
  var ch=ser.length?bars({cats:bk.b.map(function(x,i){return bk.b.length>16&&i%2?'':x.lab}),tips:bk.b.map(function(x){return x.tip}),series:ser,w:640,h:300}):'<div class="mut">За цей період продажів не було.</div>';
  var chart=card('Продажі '+bk.w,'Без ПДВ · '+sc+' · '+gSpan(r),ch);
  var br='';
  if(dims.length&&dims[0].set){var rows=dims.map(function(d){return {d:d,a:d.m(r),b:q?d.m(q):null}}).filter(function(x){return x.a.net||x.a.spend||(x.b&&x.b.net)}).sort(function(x,y){return y.a.net-x.a.net}),mx=Math.max.apply(null,rows.map(function(x){return x.a.net}).concat([1])),tot=rows.reduce(function(s,x){return s+x.a.net},0);
    br=card(c?'Джерела: '+esc(chName(c)):'Канали',c?'Звідки прийшли покупці. Натисніть на джерело, щоб побачити лише його':'Натисніть на канал, щоб побачити лише його',
      rows.length?'<div class="socp">'+rows.map(function(x){return '<div class="kb" data-set="'+esc(x.d.set)+'"'+tipAttr(x.d.name,[['Продажі',money(x.a.net),x.d.color],['Реклама',x.a.spend?money(x.a.spend):'—',''],['Попередній період',x.b?money(x.b.net):'—','']])+'><div class="kbh"><span class="kbl">'+esc(x.d.name)+'</span><b>'+money(x.a.net)+' <span class="mut" style="font-weight:400">· '+pct(tot?x.a.net/tot:null)+(x.a.spend>0?' · реклама '+money(x.a.spend):'')+'</span>'+(x.b?' '+delta(x.a.net,x.b.net):'')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,x.a.net)/mx*100).toFixed(1)+'%;background:'+x.d.color+'"></i></span></div>'}).join('')+'</div>':'<div class="mut">За цей період продажів не було.</div>')}
  h+='<div class="row">'+chart+br+'</div>';
  var P=sProducts(r),pm=Math.max.apply(null,P.map(function(o){return o.net}).concat([1])),pt=P.reduce(function(s,o){return s+o.net},0),top=P.slice(0,10);
  h+=card('Товари','Перші 10 за продажами · '+sc+(P.length>10?' · усього '+num(P.length)+' товарів':''),top.length?'<div class="socp">'+top.map(function(o){return '<div class="kb" data-go="card=p:'+esc(o.sku)+'"><div class="kbh"><span class="kbl">'+esc(pname(o.sku))+'</span><b>'+money(o.net)+' <span class="mut" style="font-weight:400">· '+num(o.units)+' шт · '+pct(pt?o.net/pt:null)+'</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,o.net/pm*100).toFixed(1)+'%;background:#3b82f6"></i></span></div>'}).join('')+'</div>':'<div class="mut">За цей період продажів не було.</div>',
    r.from<=ARCH_TO?'До 16.08 — архів: продажі є, а джерел покупців немає.':'');
  return h}

/* ---------- Європа: продажі й доставка однією сторінкою ---------- */
function pageEu2(){return pageEurope()+'<div class="h2" style="margin:26px 0 12px">Доставка в Європу</div>'+pageDelEu()}

/* ---------- Тривоги: список того, що спрацювало сьогодні ---------- */
var ALRULES=[['Товар закінчується','залишку не вистачить до наступного приходу або товару вже немає'],['Товар лежить','залишку більше ніж на 300 днів продажу'],['Реклама без продажів','оголошення чи пропозиція витратили гроші й не дали жодного продажу за вікно каналу'],['Дорога доставка в Європу','доставка з\'їдає більше порогу від продажу в країні за 3 місяці'],['Товар падає','заробіток з продажу за останній закритий місяць менший за половину від позаминулого']];
function alrList(){var L=[];
  if(ST&&ST.items){ST.items.filter(function(i){return i.endsSoon&&(+i.sold30>0||+i.sold90>0)}).forEach(function(i){var z=!(+i.stock>0);
      L.push({sev:z?2:1,money:0,t:(i.name||i.title||i.sku)+': '+(z?'товару немає':'закінчується'),x:z?'залишок 0 шт'+(i.noIncoming?', приходу не заплановано':', чекаємо прихід'):'залишок '+num(i.stock)+' шт, вистачить приблизно до '+dm(i.endsOn30||i.endsOn),v:num(i.stock)+' шт',vs:'залишок',go:'tab=soon',g:'Товар'})});
    var T=ST.totals||{};if(+T.surplusCount>0)L.push({sev:1,money:+T.surplusValuePln||0,t:'Товар лежить: '+num(T.surplusCount)+' товарів',x:'запасу більше ніж на 300 днів продажу',v:zl(T.surplusValuePln),vs:'у запасі',go:'tab=surplus',g:'Товар'})}
  if(AL&&AL.channels)AL.channels.forEach(function(c){var t=c.totals||{};if(!(+t.burned_pln>0))return;
    L.push({sev:c.color==='red'?2:1,money:+t.burned_pln,t:'Реклама '+c.channel+': витрати без продажів',x:nf(t.burned_pct||0,0)+' % витрат каналу за '+alWin(c),v:zl(t.burned_pln),vs:'спалено',go:'tab=adal',g:'Залучення покупців'})});
  var E=EUD.q3;if(E&&!E.err){var thr=+(E.meta||{}).delivery_share_pct||30;(E.countries||[]).forEach(function(c){if(c.cc==='PL'||c.cc==='RU'||c.cc==='BY')return;var s=euShare(c);if(s==null||s*100<=thr)return;
      L.push({sev:s>=1?2:1,money:+c.delivery_known_pln||0,t:(c.country||c.cc)+': доставка '+nf(s*100,0)+' % від продажу',x:'поріг '+nf(thr,0)+' %, за 3 місяці, '+euKnown(+c.delivery_known_orders,+c.orders),v:zl(c.delivery_known_pln),vs:'на доставку',go:'tab=europe',g:'Європа'})})}
  if(UE&&UE.rows){var m3=shownM(),by={},SO={};(UE.stock_months||[]).forEach(function(x){SO[x.sku+'|'+String(x.month).slice(0,7)]=x});
    UE.rows.forEach(function(x){var m=String(x.month).slice(0,7);if(m3.indexOf(m)<0)return;var o=by[x.sku]||(by[x.sku]={sku:x.sku,nm:x.product_name,v:{}});o.v[m]=(o.v[m]||0)+(+x.earn_pln||0)});
    if(m3.length===3)Object.keys(by).forEach(function(k){var o=by[k],a=o.v[m3[0]]||0,b=o.v[m3[2]]||0,so=SO[k+'|'+m3[2]];if(!(a>=300)||b>=a/2)return;if(so&&+so.stockout_days>=so.days_known/2)return;
      L.push({sev:1,money:a-b,t:(pinfo(k).big||o.nm)+': заробіток упав на '+nf((a-b)/a*100,0)+' %',x:cap(mName(m3[0]))+' '+zl(a)+', '+mName(m3[2])+' '+zl(b),v:'−'+zl(a-b),vs:'за місяць',go:'tab=goods',g:'Заробіток'})})}
  return L.sort(function(a,b){return (b.sev-a.sev)||(b.money-a.money)})}
function pageAlr2(){var L=alrList(),wait=!ST||!AL||!UE||!EUD.q3;
  var body=L.length?'<div class="alst">'+L.map(function(a){return '<div class="alr" data-go="'+a.go+'"><span class="ald" style="background:'+(a.sev>1?'#ef4444':'#f59e0b')+'"></span><div class="alx"><b>'+esc(a.t)+'</b><span>'+esc(a.x)+'</span></div><div class="alm">'+a.v+'<small>'+a.vs+'</small></div><span class="alg">'+a.g+' →</span></div>'}).join('')+'</div>':'<div class="mut">'+(wait?'Завантаження даних…':'Усе спокійно: жодне правило сьогодні не спрацювало.')+'</div>';
  var h=card('Що потребує уваги сьогодні',L.length?'Спрацювало '+num(L.length)+'. Згори найтерміновіше, далі за сумою. Натисніть на рядок, щоб перейти до подробиць'+(wait?' · частина даних ще завантажується':''):'',body);
  h+='<div style="height:16px"></div><div class="card"><h3>Що ми перевіряємо</h3><div class="desc">Тривога з\'являється сама, коли правило спрацювало на сьогоднішніх даних, і зникає, коли причини більше немає</div><ul class="howl">'+ALRULES.map(function(x){return '<li><b>'+x[0]+':</b> '+x[1]+'.</li>'}).join('')+'</ul></div>';
  return h}
