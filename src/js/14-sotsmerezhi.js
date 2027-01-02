/* Соцмережі: лише безплатний трафік. Головне продажі й робота команди; охоплення й переходи відкриваються в панелі */
/* робота команди: лише мережі, які ведемо окремо; Facebook і Threads наповнює авторепост. Нуль стоїть і там, де лічильника ще немає (слово Ігоря 27.12) */
var SOCP=[['Instagram',['Reels','Карусель','Пост','Сторіс'],'var(--c-profit)'],['TikTok',['Ролик'],'var(--sc-tt)'],['Pinterest',['Пін'],'var(--sc-pi)'],['YouTube',['Shorts','Відео'],'var(--sc-yt)']];
function socCol(n){var c=SOCP.filter(function(x){return x[0]===n})[0];return c?c[2]:n==='Facebook'?'var(--sc-fb)':'var(--mute)'}
function socPub(K){return SOCP.map(function(c){var k=K[c[0]]||{},L=c[1].concat(Object.keys(k).filter(function(x){return c[1].indexOf(x)<0&&k[x]>0})).map(function(x){return {n:x,v:k[x]||0}});return {n:c[0],c:c[2],L:L,v:L.reduce(function(s,x){return s+x.v},0)}})}
function socPack(B,r){if(!B||B.err||!r)return null;var free=function(x){return x.paid!=='платно'},o={tot:0,orders:0,posts:0};
  (B.sales||[]).filter(free).forEach(function(x){o.tot+=+x.sales_net_pln||0;o.orders+=+x.orders||0});
  o.P=((B.instagram||{}).posts||[]).filter(function(p){return p.posted_day>=r.from&&p.posted_day<=r.to}).sort(function(a,b){return a.posted_day<b.posted_day?1:-1});
  o.K={};(B.published||[]).forEach(function(x){if(x.month>=ym(r.from)&&x.month<=ym(r.to)){var n=o.K[x.network]=o.K[x.network]||{};n[x.kind]=(n[x.kind]||0)+(+x.count||0)}});
  /* джерело підключено пізніше за початок періоду: без рядків число невідоме («—»), з рядками неповне («12+») */
  o.N=socPub(o.K);o.N.forEach(function(x){if(socFrom(B,x.n)>r.from){if(x.v)x.part=true;else x.na=true}});o.posts=o.N.reduce(function(s,x){return s+x.v},0);return o}
function socFrom(B,n){var x=(B.published_sources||[]).filter(function(x){return x.network===n&&x.connected})[0];return x&&x.data_from||''}
function socNum(x,v){return x.na||x.part&&!v?'—':num(v)+(x.part?'+':'')}
function socNet(x){return x.network?(/^Instagram або Facebook/.test(x.network)?'Невідомо':x.network):(x.origin==='Meta'?'Instagram і Facebook':x.origin)}
/* квадратики по днях, той самий блок, що «Дні тижня» на «Продажах»: 15 тижнів, вибраний місяць яскравий (Ігор 27.12) */
function socWeeks(r){var wd=function(d){return (new Date(d+'T00:00:00').getDay()+6)%7},e=addDays(r.to,6-wd(r.to)),st=addDays(e,-104);if(st<D.meta.dataFrom)st=addDays(D.meta.dataFrom,-wd(D.meta.dataFrom));return {from:st,to:e}}
function socHeat(w,r,val,f,col,lo){var A=[],d,k,mx=1,V={},pm='';for(d=w.from;d<=w.to;d=addDays(d,1)){A.push(d);V[d]=val(d);if(V[d].v>mx)mx=V[d].v}
  var W=A.length/7,h='<div class="hmw"><div class="hm" style="--heat:'+col+';grid-template-columns:26px repeat('+W+',minmax(0,1fr))"><b></b>';
  for(k=0;k<W;k++){var m=ym(A[k*7+3]);h+='<em>'+(m!==pm&&k<W-1&&!(k===0&&A[17]&&ym(A[17])!==m)?cap(mShort(m).split(' ')[0]):'')+'</em>';pm=m}
  ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].forEach(function(n,j){h+='<b>'+n+'</b>';for(k=0;k<W;k++){d=A[k*7+j];var x=V[d];h+=d<lo||d>D.meta.current.to?'<i class="no"></i>':'<i class="'+(inR(d,r)?'in':'')+'" style="--v:'+(x.v>0?(18+82*Math.pow(x.v/mx,.7)).toFixed(0):0)+'%"'+tipAttr(dmy(d),x.S.filter(function(z){return z[1]>0||z[1]===null}).map(function(z){return [z[0],z[1]===null?'немає даних':f(z[1]),z[2]]}).concat(x.v||x.S.some(function(z){return z[1]===null})?[]:[['',f(0),'']]))+'></i>'}});
  return h+'</div></div>'}
function pageSocial(){var okP=shownM().concat([curM(),'q3','y']);if(okP.indexOf(S.sp)<0)S.sp=closed().slice(-1)[0];var p=S.sp,r=pRange(p);socLoad(p);var B=SOC[p],h=periodSeg('sp',p);
  var qr=pPrev(p),pk=qr&&qr.from>='2026-09-01'?'prev:'+qr.from+qr.to:null;if(pk)socLoad(pk,qr);
  if(!B)return h+'<div class="card"><div class="mut">Завантаження даних…</div></div>';
  if(B.err)return h+'<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  var a=socPack(B,r),b=pk?socPack(SOC[pk],qr):null,an=p==='q3'?'3 місяці':p==='y'?'Рік':cap(mName(p)),bn=qr?(p==='q3'?'Попередні':cap(mName(prevOf(p)))):'',C1='var(--q2)',C2='var(--q37)',C3='var(--c-units)';
  function t(l,k,f,c){return ringKpi({l:l,a:a[k],b:b?b[k]:null,fmt:f,col:c,an:an,bn:bn,sub:''})}
  h+='<div class="grid rks g3">'+t('Продажі із соцмереж','tot',zl,C1)+t('Замовлення із соцмереж','orders',num,C3)+t('Публікації','posts',num,C2)+'</div>';
  var G={};['Instagram','Facebook','TikTok','Pinterest','YouTube'].forEach(function(n){G[n]={n:n,v:0,o:0}});var O=B.free_orders||[];
  O.forEach(function(x){var k=socNet(x);G[k]=G[k]||{n:k,v:0,o:0};G[k].v+=+x.sales_net_pln||0;G[k].o++});
  var src=Object.keys(G).map(function(k){return G[k]}),one=p!=='q3'&&p!=='y',T=[];
  /* крок графіків за фільтром: один місяць по днях, довший період по місяцях */
  if(!one)for(var m=ym(r.from);m<=ym(r.to);m=addM(m,1))T.push({k:m,l:p==='y'?cap(mShort(m).split(' ')[0]):cap(mName(m)),t:cap(mName(m))});
  var w=one?socWeeks(r):null,wk=one?'w:'+w.from+w.to:null;if(one)socLoad(wk,{from:w.from<D.meta.dataFrom?D.meta.dataFrom:w.from,to:w.to>D.meta.current.to?D.meta.current.to:w.to});var X=one?SOC[wk]:null,wait='<div class="mut">'+(X&&X.err?'Не вдалося отримати дані.':'Завантаження даних…')+'</div>';if(X&&X.err)X=null;
  var by=one?'по днях':'по місяцях',key=function(x){return one?x:x.slice(0,7)};
  var cols=function(V,f){var mx=Math.max.apply(null,V.map(function(x){return x.v||0}).concat([1]));return '<div class="scm'+(V.length>6?' m12':'')+'">'+V.map(function(x,i){var q=x.v==null?'—':V.length>6?num(Math.round(x.v)):f(x.v);
    return '<div'+tipAttr(x.t,(x.S||[]).filter(function(z){return z[1]>0||z[1]===null}).map(function(z){return [z[0],z[1]===null?'немає даних':f(z[1]),z[2]]}).concat(x.v?[]:[['',x.v==null?'немає даних':f(0),'']]))+'><b>'+q+'</b><span>'+(x.S||[]).slice().reverse().map(function(z){return z[1]>0?'<i style="height:'+Math.max(3,z[1]/mx*100).toFixed(1)+'%;background:'+z[2]+'"></i>':''}).join('')+'</span><em>'+esc(x.l)+'</em></div>'}).join('')+'</div>'};
  var sSum=function(L,k){var N=src.map(function(n){return n.n});L.forEach(function(o){if(N.indexOf(socNet(o))<0)N.push(socNet(o))});var S1=N.map(function(n){return [n,L.reduce(function(s,o){return s+(key(o.day)===k&&socNet(o)===n?+o.sales_net_pln||0:0)},0),socCol(n)]});return {S:S1,v:S1.reduce(function(s,z){return s+z[1]},0)}};
  var pSum=function(L,k){var K={};L.forEach(function(y){if((one?y.day:y.month)===k){var n=K[y.network]=K[y.network]||{};n[y.kind]=(n[y.kind]||0)+(+y.count||0)}});var N=socPub(K);var st=one?k:k+'-01';return {S:N.map(function(n){return [n.n,!n.v&&socFrom(B,n.n)>st?null:n.v,n.c]}),v:N.reduce(function(s,n){return s+n.v},0)}};
  var sales=T.map(function(x){return Object.assign({l:x.l,t:x.t},sSum(O,x.k))});
  h+='<div class="socr">'+card('Продажі за джерелами','',cols(src.map(function(x){return {l:x.n,t:x.n+' · '+num(x.o)+' '+plu(x.o,'замовлення','замовлення','замовлень'),v:x.v,S:[[x.n,x.v,socCol(x.n)]]}}),zl))+card('Продажі '+by,'',!one?cols(sales,zl):X?socHeat(w,r,function(d){return sSum(X.free_orders||[],d)},zl,C1,D.meta.dataFrom):wait)+'</div>';
  var df=(B.published_sources||[]).filter(function(x){return x.connected&&x.data_from}).map(function(x){return x.data_from}).sort()[0];
  var pubs=T.map(function(x){return Object.assign({l:x.l,t:x.t},df&&x.k<key(df)?{v:null}:pSum(B.published||[],x.k))});
  h+='<div class="socr">'+card('Що опублікували','','<div class="scn">'+a.N.map(function(x){return '<div><span class="scnh"><i style="background:'+x.c+'"></i>'+x.n+'</span><b>'+socNum(x,x.v)+'</b>'+(x.n==='Instagram'?x.L:[]).map(function(k){return '<p><span>'+esc(k.n)+'</span><em>'+num(k.v)+'</em></p>'}).join('')+'</div>'}).join('')+'</div>')+card('Публікації '+by,'',!one?cols(pubs,num):X?socHeat(w,r,function(d){return pSum(X.published_days||[],d)},num,C2,df||D.meta.dataFrom):wait)+'</div>';
  var V=(B.visits||[]).filter(function(x){return x.paid!=='платно'&&+x.sessions>0}),I=(B.instagram||{}).account;
  var to='<h3>Замовлення</h3>'+(O.length?'<table class="pnt scp"><tr><th>Дата</th><th>Звідки</th><th class="r">Сума</th></tr>'+O.map(function(x){return '<tr><td>'+dmy(x.day)+'</td><td>'+esc(socNet(x))+'</td><td class="r"><b>'+zl(x.sales_net_pln)+'</b></td></tr>'}).join('')+'</table>':'<div class="mut">За цей період замовлень із соцмереж не було.</div>');
  var tv='<div style="height:20px"></div><h3>Переходи на сайт</h3>'+(V.length?'<table class="pnt"><tr><th>Звідки</th><th class="r">Перейшли</th><th class="r">У кошик</th><th class="r">Купили</th></tr>'+V.map(function(x){return '<tr><td>'+esc(x.network)+'</td><td class="r"><b>'+num(x.sessions)+'</b></td><td class="r">'+num(x.cart_sessions)+'</td><td class="r">'+num(x.purchase_sessions)+'</td></tr>'}).join('')+'</table>':'<div class="mut">Переходів за цей період не видно.</div>');
  h+='<div class="card tbx" data-tb="Продажі із соцмереж|Замовлення із соцмереж|Продажі за джерелами|Продажі по днях|Продажі по місяцях">'+to+tv+'</div>';
  h+='<div class="card tbx" data-tb="Публікації|Що опублікували|Публікації по днях|Публікації по місяцях"><h3>Публікації</h3><table class="pnt scp"><tr><th>Мережа</th><th>Тип</th><th class="r">Кількість</th></tr>'+a.N.map(function(x){return x.L.map(function(k){return '<tr><td>'+x.n+'</td><td>'+esc(k.n)+'</td><td class="r"><b>'+socNum(x,k.v)+'</b></td></tr>'}).join('')}).join('')+'</table>'+a.N.filter(function(x){return x.na||x.part}).map(function(x){return '<div class="mut" style="margin-top:10px">'+x.n+': повні дані з '+dmy(socFrom(B,x.n))+'</div>'}).join('')+'<div style="height:20px"></div><h3>Охоплення в Instagram</h3>'+(a.P.length?'<table class="pnt scp"><tr><th>Дата</th><th>Публікація</th><th class="r">Охоплення</th></tr>'+a.P.map(function(x){return '<tr><td>'+dmy(x.posted_day)+'</td><td><a class="scl" href="'+esc(x.permalink)+'" target="_blank" rel="noopener">'+esc(x.kind)+' ↗</a><div class="mut">'+esc(x.caption_short||'')+'</div></td><td class="r"><b>'+num(x.reach)+'</b></td></tr>'}).join('')+'</table>':'<div class="mut">За цей період даних про охоплення немає.</div>')+(I?'<div class="mut" style="margin-top:14px">Підписників зараз '+num(I.followers)+'</div>':'')+'</div>';
  return h}
var TABS=[['alr','Тривоги','alr',0],['sales','Продажі','sal',0],
  ['acq','Залучення покупців','acq',0,1],['cre','Meta','acq',0,0,'Креативи'],['crt','TikTok','acq',0,0,'Креативи'],
  ['adsm','Реклама','acq',0],['gads','Google','acq',0,0,'Реклама:'],['aalg','Allegro','acq',0,0,'Реклама:'],['aamz','Amazon','acq',0,0,'Реклама:'],['agpt','ChatGPT','acq',0,0,'Реклама:'],
  ['free','Інші джерела','acq',0],['soc','Соцмережі','acq',0,1],
  ['funnel','Воронка сайту','acq',0],['adal','Реклама: де горить','acq',0,1],
  ['abc','ABC-аналіз','tov',0],['stock','Замовлення зараз','tov',0],['soon','Скоро закінчиться','tov',0],['surplus','Надлишок','tov',0],
  ['goods','Юніт-економіка','unit',0],['price','Ціни й націнка','unit',0],['whatif','Симулятор ціни','unit',0],['cost','Собівартість','unit',0],
  ['deliv','Доставка','dlv',0],['thr',('Тест порогу 300 '+CUR),'dlv',0,1],['ret','Повернення','dlv',0],
  ['europe','Європа','eur',0],['nfin','New Finmap','nfn',0,1],
  ['calc','Калькулятор собівартості','act',0],['ctest','Тест калькулятора','act',0,1],['cnova','Новий калькулятор собівартості','act',0,1],['prices','Ціноутворення','act',0,1],['order','Замовлення товару','act',0],['cbat','Партії','act',0,1],['cwac','Середня собівартість','act',0,1],['csku','Товари','act',0,1],['cord','Замовлення й оплати','act',0,1],['csup','Постачальники','act',0,1],
  ['admin','Огляд','adm',0],['people','Люди й доступи','adm',0],['acts','Права на дії','adm',0],['ajr','Журнал','adm',0],['aint','Інтеграції','adm',0],['abot','Боти','adm',0],['adoc','Скіли й документи','adm',0],
  ['cab','Застосунки й патерни','cab',0,1],['cabd','Що показувати','cab',0,1],['cabp','Про що сповіщати','cab',0,1],['cabv','Вигляд','cab',0,1]];
CFG.extra.forEach(function(x){TABS.push([x.key,x.title,x.group||'sal',0])});TABS=TABS.filter(function(t){return CFG.hide.indexOf(t[0])<0});
var SOON={econ:'Тут буде економіка компанії: прибуток, витрати, зарплати.',dlv0:'',deliv0:'',ret:'Тут будуть повернення товарів і їхні причини.',price0:'',gads:'Тут буде реклама Google: пошук і товарні оголошення.',aalg:'Тут буде реклама всередині Allegro.',aamz:'Тут буде реклама всередині Amazon.',agpt:'Тут буде реклама в ChatGPT.'};
var COST=null,COSTbusy=false;function costLoad(){if(COST||COSTbusy)return;if(!window.__tabloCost){COST={err:1};return}COSTbusy=true;window.__tabloCost().then(function(b){COST=b;COSTbusy=false;render()}).catch(function(){COST={err:1};COSTbusy=false;render()})}
function pageCost(){costLoad();var r=pRange('q3'),wac={},sk=[];(D.stock&&D.stock.items||[]).forEach(function(i){if(+i.qty>0){wac[i.sku]=i.value/i.qty;sk.push(i.sku)}});
  var B=COST&&!COST.err?COST:null,bi={};(B&&B.items||[]).forEach(function(x){bi[x.sku]=x;if(sk.indexOf(x.sku)<0)sk.push(x.sku)});
  function pr(sku,c){var o={net:0,gp:0,u:0};D.daily.forEach(function(x){if(x.sku===sku&&x.channel===c&&inR(x.d,r)&&x.cost){o.net+=v(x.net);o.gp+=v(x.net)-v(x.cost);o.u+=+x.units||0}});return o}
  var CHS=[[SHOP,'Shopify'],['Allegro','Allegro']];
  var rows=sk.map(function(s0){var b=bi[s0]||{},cost=wac[s0]!=null?wac[s0]:(+b.unit_cost_pln||null),p0=+b.purchase_pln||0,l0=+b.logistics_pln||0,pu=null,lg=null;if(cost&&p0>0){pu=cost*p0/(p0+l0);lg=cost-pu}
    return {sku:s0,cost:cost,pu:pu,lg:lg,ch:CHS.map(function(c){return pr(s0,c[0])})}}).filter(function(x){return x.cost});
  rows.sort(function(a,b){return (b.ch[0].net+b.ch[1].net)-(a.ch[0].net+a.ch[1].net)});
  var sp=0,sl=0;rows.forEach(function(x){if(x.pu&&x.lg){sp+=x.pu;sl+=x.lg}});
  function mg(c){var a=agg(r,isCh(c));return a.net?a.gp/a.net:null}
  var h='<div class="cbar"><div class="mut">Ціни й маржа — за '+pName('q3')+', без ПДВ. Собівартість — середня по залишку на '+dmy(D.stock&&D.stock.date||'')+'.</div>'+(myaHas('calc')?'<div class="cbtns"><button class="cbtn pri" data-go="tab=calc">Калькулятор собівартості →</button></div>':'')+'</div>';
  h+='<div class="grid">'+kpi('Маржа Shopify',pct(mg(SHOP)),'','валовий прибуток від продажів без ПДВ')+kpi('Маржа Allegro',pct(mg('Allegro')),'','без комісії, доставки й реклами')+
    kpi('Собівартість до закупівлі',sp?'×'+nf((sp+sl)/sp,2):'—','',sp?'доставка й мито — '+pct(sl/(sp+sl))+' собівартості':'чекаємо дані з калькулятора')+'</div>';
  var mx=Math.max.apply(null,rows.map(function(x){return x.cost}))||1;
  function mc(o){if(!o.u)return '<span class="mut">—</span>';var m=o.gp/o.net;return '<div class="cpm"><b>'+zl(o.net/o.u)+'</b><span class="pill '+(m>=0.5?'up':m>=0.35?'na':'down')+'">'+nf(m*100,0)+' %</span></div>'}
  var t='<div class="tw"><table class="costt"><tr><th>Товар</th><th>Закупівля</th><th>Собівартість</th><th>Shopify: ціна<br>і маржа</th><th>Allegro: ціна<br>і маржа</th></tr>';
  rows.forEach(function(x){var w=x.cost/mx*100,wp=x.pu&&x.lg?x.pu/(x.pu+x.lg)*w:w;
    t+='<tr class="fr" data-go="card=p:'+esc(x.sku)+'"><td>'+pcell(x.sku)+'</td><td>'+(x.pu?zl(x.pu):'<span class="mut">—</span>')+'</td>'+
      '<td><b>'+zl(x.cost)+'</b><span class="cmb"><i style="width:'+wp.toFixed(1)+'%;background:var(--c-paid)"></i><i style="width:'+(w-wp).toFixed(1)+'%;background:var(--c-spend)"></i></span></td><td>'+mc(x.ch[0])+'</td><td>'+mc(x.ch[1])+'</td></tr>'});
  t+='</table></div>';
  var K=rows.filter(function(x){return x.pu&&x.lg}).sort(function(a,b){return b.cost/b.pu-a.cost/a.pu}),km=Math.max.apply(null,K.map(function(x){return x.cost}).concat([1]));
  if(K.length)h+='<div style="height:16px"></div>'+card('Де товар дорожчає найбільше','Собівартість штуки: жовте — закупівля, червоне — доставка й мито. Зверху товари, у яких доставка й мито найбільше збільшують ціну закупівлі. Клік відкриває картку товару.',
    '<div class="hb">'+K.map(function(x){return '<div class="hbr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(pname(x.sku))+'</b></span><span class="hbt"><i style="width:'+(x.pu/km*100).toFixed(1)+'%;background:var(--c-paid)"></i><i style="left:'+(x.pu/km*100).toFixed(1)+'%;width:'+(x.lg/km*100).toFixed(1)+'%;background:var(--c-spend);border-radius:0 5px 5px 0"></i></span><span class="hbv"><b>×'+nf(x.cost/x.pu,2)+'</b> <span class="mut">· '+zl(x.cost)+'</span></span></div>'}).join('')+'</div>')+'<div style="height:16px"></div>';
  else h+='<div style="height:16px"></div>'+card('Собівартість штуки','',rows.length?'<div class="hb">'+rows.slice().sort(function(a,b){return b.cost-a.cost}).map(function(x){return '<div class="hbr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(pname(x.sku))+'</b></span><span class="hbt"><i style="width:'+(x.cost/mx*100).toFixed(1)+'%;background:var(--c-paid)"></i></span><span class="hbv"><b>'+zl(x.cost)+'</b></span></div>'}).join('')+'</div>':'<div class="mut">Даних про собівартість ще немає.</div>')+'<div style="height:16px"></div>';
  h+=tbx('Де товар дорожчає найбільше|Собівартість штуки|Собівартість до закупівлі|Маржа Shopify|Маржа Allegro','Собівартість і маржа по товарах',t,'Маржа: частка валового прибутку в ціні без ПДВ, без комісій, доставки й реклами. Зелена від 50 %, червона нижче 35 %. Червоне у смужці собівартості: доставка й мито.'+(B?'':' Закупівлю й доставку покаже калькулятор, коли з’явиться доступ.'));
  return h}
function canCalc(){var u=window.TABLO_USER;return !!(u&&(u.actions||[]).indexOf('calc')>=0)}
