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
  if(!c)return sChannels().map(function(x){return {name:chName(x),color:CH_COLOR[x]||'var(--q41)',set:'fc='+x,m:function(rr){return sMeas(rr,x,null)}}});
  if(!src){var mp=MP.indexOf(c)>=0;return sSources(c,r,q).map(function(k,i){return {name:k,color:mp?(i?'var(--q2)':'var(--q24)'):RPAL[i%RPAL.length],set:'fs='+k,m:function(rr){return sMeas(rr,c,k)}}})}
  return [{name:src,color:CH_COLOR[c]||'var(--q2)',m:function(rr){return sMeas(rr,c,src)}}]}
function sScope(){var a=[];if(S.ft)a.push(S.ft==='brand'?'брендові продажі':S.ft==='demand'?'продажі на попиті':'');if(S.fc)a.push(chName(S.fc));if(S.fs)a.push(S.fs);return a.filter(Boolean).join(' · ')||'усі продажі'}
function sProducts(r){var c=S.fc,src=S.fs,f=sRowF(c,src),m={};
  D.daily.forEach(function(x){if(!inR(x.d,r)||!x.sku||!f(x))return;var o=m[x.sku]||(m[x.sku]={sku:x.sku,net:0,units:0});o.net+=v(x.net);o.units+=+x.units||0});
  var a=Object.keys(m).map(function(k){return m[k]});
  if(c&&MP.indexOf(c)>=0&&src)a.forEach(function(o){var ad=adItem(o.sku,r,c),pn=Math.min(ad.sales,Math.max(o.net,0)),pu=Math.min(ad.units,o.units);if(src==='Без реклами'){o.net-=pn;o.units-=pu}else{o.net=pn;o.units=pu}});
  return a.filter(function(o){return o.net>0||o.units>0}).sort(function(x,y){return y.net-x.net})}
function sSeg(lab,key,cur,items){return '<div><span class="navl">'+lab+'</span><div class="seg segm">'+items.map(function(x){return '<button data-set="'+key+'='+esc(x[0])+'" class="'+((cur||'')===x[0]?'on':'')+'">'+esc(x[1])+'</button>'}).join('')+'</div></div>'}
function pageSales(){var r=gRange(),q=gPrev(),c=S.fc,src=S.fs,all={from:D.meta.dataFrom,to:D.meta.current.to};
  var has=sChannels(),srcs=c?sSources(c,all,null):[],chl=function(x){return x==='Amazon'?'Amazon DE':chName(x)};
  GX=dd('Тип',S.ft==='brand'?'брендові':S.ft==='demand'?'на попиті':'усі',[['','Усі'],['brand','Брендові'],['demand','На попиті']].map(function(x){return {t:x[1],on:(S.ft||'')===x[0],set:'ft='+x[0]}}))+
    dd('Канал',c?chl(c):'усі',[{t:'Усі канали',on:!c,set:'fc='}].concat(CH_ORDER.map(function(x){var no=has.indexOf(x)<0;return {t:chl(x),s:no?'немає даних':'',dim:no,on:c===x,set:'fc='+x}})))+
    dd('Джерело',src||'увесь канал',[{t:'Увесь канал',on:!src,set:'fs='}].concat(srcs.map(function(x){return {t:x,on:src===x,set:'fs='+x}})),{dis:!c||!srcs.length});
  var h='';
  var a=sMeas(r,c,src),b=q?sMeas(q,c,src):null,an=S[PK()]==='c'?gSpan(r):gLab(),bn=q?gSpan(q):'',sc=sScope();
  function tile(l,x,y,fmt,col,sub,neutral){return b?ringKpi({l:l,a:x,b:y,fmt:fmt,col:col,an:an,bn:bn,sub:sub,neutral:neutral}):kpi(l,fmt(x),'',sub)}
  var ordT=a.orders==null?tile('Штук',a.units,b&&b.units,num,'var(--q4)','для поділу «з рекламою / без» замовлень не рахуємо'):tile('Замовлень',a.orders,b&&b.orders,num,'var(--q4)','середній чек '+(a.orders?money(a.net/a.orders):'—'));
  h+='<div class="grid rks g3">'+tile('Продажі без ПДВ',a.net,b&&b.net,money,'var(--q2)',sc)+ordT+
    tile('Валовий після реклами',a.after,b&&b.after,money,'var(--q37)',a.spend>0?'реклама '+money(a.spend):'реклами за період не було')+'</div>';
  var dims=sDims(r,q),bk=sBuckets(r),ser=dims.map(function(d){return {name:d.name,color:d.color,values:bk.b.map(function(x){return d.m(x).net})}});
  if(ser.length>6){var rest=ser.slice(5),o={name:'Інші',color:'var(--q41)',values:bk.b.map(function(_,i){return rest.reduce(function(s,x){return s+x.values[i]},0)})};ser=ser.slice(0,5).concat([o])}
  var ch=ser.length?bars({cats:bk.b.map(function(x,i){return bk.b.length>16&&i%2?'':x.lab}),tips:bk.b.map(function(x){return x.tip}),series:ser,w:1200,h:300}):'<div class="mut">За цей період продажів не було.</div>';
  var chart=card('Продажі '+bk.w,'Без ПДВ',ch);
  var br='';
  if(dims.length&&dims[0].set){var rows=dims.map(function(d){return {d:d,a:d.m(r),b:q?d.m(q):null}}).filter(function(x){return x.a.net||x.a.spend||(x.b&&x.b.net)}).sort(function(x,y){return y.a.net-x.a.net}),mx=Math.max.apply(null,rows.map(function(x){return x.a.net}).concat([1])),tot=rows.reduce(function(s,x){return s+x.a.net},0);
    br=card(c?'Джерела: '+esc(chName(c)):'Канали',c?'Звідки прийшли покупці. Натисніть на джерело, щоб побачити лише його':'Натисніть на канал, щоб побачити лише його',
      rows.length?'<div class="socp">'+rows.map(function(x){return '<div class="kb" data-set="'+esc(x.d.set)+'"'+tipAttr(x.d.name,[['Продажі',money(x.a.net),x.d.color],['Реклама',x.a.spend?money(x.a.spend):'—',''],['Попередній період',x.b?money(x.b.net):'—','']])+'><div class="kbh"><span class="kbl">'+esc(x.d.name)+'</span><b>'+money(x.a.net)+' <span class="mut" style="font-weight:400">· '+pct(tot?x.a.net/tot:null)+'</span>'+(x.b?' '+delta(x.a.net,x.b.net):'')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,x.a.net)/mx*100).toFixed(1)+'%;background:'+x.d.color+'"></i></span></div>'}).join('')+'</div>':'<div class="mut">За цей період продажів не було.</div>')}
  h+=chart+(br?'<div style="height:16px"></div>'+br:'');
  var P=sProducts(r),pm=Math.max.apply(null,P.map(function(o){return o.net}).concat([1])),pt=P.reduce(function(s,o){return s+o.net},0),top=S.sgall?P:P.slice(0,10);
  h+='<div style="height:16px"></div>'+fold('sales_goods','Товари',(S.sgall?'Усі за продажами':'Перші 10 за продажами')+' · '+sc+(P.length>10?' · усього '+num(P.length)+' товарів':''),top.length?'<div class="socp">'+top.map(function(o){return '<div class="kb" data-go="card=p:'+esc(o.sku)+'"><div class="kbh"><span class="kbl">'+esc(pname(o.sku))+'</span><b>'+money(o.net)+' <span class="mut" style="font-weight:400">· '+num(o.units)+' шт · '+pct(pt?o.net/pt:null)+'</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,o.net/pm*100).toFixed(1)+'%;background:var(--c-sales)"></i></span></div>'}).join('')+'</div>'+(P.length>10?'<button type="button" class="almore" data-set="sgall='+(S.sgall?'':'1')+'">'+(S.sgall?'Згорнути':'Показати всі товари ('+num(P.length)+')')+'</button>':''):'<div class="mut">За цей період продажів не було.</div>');
  return h}

/* ---------- Європа: продажі й доставка однією сторінкою ---------- */
function pageEu2(){return pageEurope()+'<div style="height:16px"></div>'+'<button class="card thrl" data-go="tab=deu"><span>Доставка в Європу</span></button>'}

