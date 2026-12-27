/* ===== ПРОБНА ВЕРСІЯ: наскрізний період, продажі з фільтрами, тривоги ===== */
var GBAR={cre:'w7 cur prev q3 c',crt:'w7 cur prev q3 c',acq:'cur prev q3 y c',adsm:'cur prev q3 y c',free:'cur prev q3 y c',sales:'cur prev q3 y c',goods:'cur prev q3 y',abc:'cur prev q3 y',funnel:'cur prev q3 y',soc:'prev q3 y',europe:'prev q3 y'},GNOTE='';
var CRCARD=0;function crTab(){return S.tab==='cre'||S.tab==='crt'}
function PK(){return (crTab()&&!S.card)||CRCARD||(S.card&&S.card.charAt(0)==='c')?'cg':'gp'}
function crCardBar(){var t=S.tab;S.tab='cre';CRCARD=1;var h;try{h=gBar()}finally{CRCARD=0;S.tab=t}return h}
var CRUNTIL=null;function crUntil(){return CRUNTIL||addDays(D.meta.current.to,-1)}
function gEff(){var p=S[PK()]||'prev',c=GBAR[S.tab];return !c||c.split(' ').indexOf(p)>=0?p:'prev'}
function gLast(){return closed().slice(-1)[0]||curM()}
function gRange(){var p=S[PK()]||'prev',c=D.meta.current;if(p==='w7'){var u=crUntil();return {from:addDays(u,-6),to:u}}
  if(p==='cur')return c;if(p==='q3')return pRange('q3');
  if(p==='y'){var f=c.to.slice(0,4)+'-01-01';if(f<D.meta.dataFrom)f=D.meta.dataFrom;return {from:f,to:c.to}}
  if(p==='c'&&S.gf&&S.gt){var a=S.gf<S.gt?S.gf:S.gt,b=S.gf<S.gt?S.gt:S.gf;if(a<D.meta.dataFrom)a=D.meta.dataFrom;if(b>c.to)b=c.to;if(a>b)a=b;return {from:a,to:b}}
  return mRange(gLast())}
function gDays(r){return Math.round((new Date(r.to+'T00:00:00')-new Date(r.from+'T00:00:00'))/864e5)+1}
function mLen(m){return new Date(+m.slice(0,4),+m.slice(5,7),0).getDate()}
function shiftD(d,n){var m=ym(d),t=addM(m,n),day=+d.slice(8,10),last=day===mLen(m),k=last?mLen(t):Math.min(day,mLen(t));return t+'-'+(k<10?'0':'')+k}
function gCmp(){var c=S.cmp;return c==='0'?'0':c==='y'?'y':'m'}
function gStep(){return (S[PK()]||'prev')==='q3'?3:1}
function gShift(mode){var p=S[PK()]||'prev';if(mode==='m'&&p==='y')return null;var r=gRange(),n=mode==='y'?-12:-gStep();return {from:shiftD(r.from,n),to:shiftD(r.to,n)}}
function gPrev(mode){mode=mode||gCmp();if(mode==='0')return null;var q=gShift(mode);return q&&q.from>=D.meta.dataFrom?q:null}
function gLab(){var p=S[PK()]||'prev';return p==='w7'?'Останні 7 днів':p==='cur'?'Цей місяць':p==='q3'?'3 місяці':p==='y'?'Цей рік':p==='c'?'Вибрані дати':cap(mName(gLast()))}
function gSpan(r){return r.from===r.to?dmy(r.from):dm(r.from)+' – '+dmy(r.to)}
var GX='';
function dd(lab,val,items,o){o=o||{};var dis=o.dis;
  var m=dis?'':'<div class="ddm'+(o.wide?' wide':'')+'">'+items.map(function(x){return '<button class="ddi'+(x.on?' on':'')+(x.dim?' dim':'')+'"'+(x.dim&&!x.on?' disabled':' data-set="'+esc(x.set)+'"')+'>'+esc(x.t)+(x.s?'<small>'+esc(x.s)+'</small>':'')+'</button>'}).join('')+(o.extra||'')+'</div>';
  return '<div class="dd'+(dis?' dis':'')+'"><button class="ddb" type="button"'+(dis?' disabled':' data-dd="1"')+'><span class="ddl">'+lab+'</span><b>'+esc(val)+'</b><i class="ddc"></i></button>'+m+'</div>'}
var CAL={m:null,a:null};
function calM(m){var f=m+'-01',d0=(new Date(f+'T00:00:00').getDay()+6)%7,n=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),r=gRange(),lo=D.meta.dataFrom,hi=D.meta.current.to,h='<div class="calm"><div class="calt">'+cap(mName(m))+' '+m.slice(0,4)+'</div><div class="calg">'+['пн','вт','ср','чт','пт','сб','нд'].map(function(x){return '<span class="calw">'+x+'</span>'}).join('');
  for(var i=0;i<d0;i++)h+='<span></span>';
  for(var k=1;k<=n;k++){var d=m+'-'+(k<10?'0':'')+k,off=d<lo||d>hi,a=CAL.a,inr=a?d===a:(S[PK()]==='c'&&d>=r.from&&d<=r.to),edge=a?d===a:(S[PK()]==='c'&&(d===r.from||d===r.to));
    h+=off?'<span class="cald off">'+k+'</span>':'<button type="button" class="cald'+(inr?' in':'')+(edge?' edge':'')+'" data-cal="'+d+'">'+k+'</button>'}
  return h+'</div></div>'}
function calHtml(){var lo=ym(D.meta.dataFrom),m=CAL.m||ym(gRange().to);if(addM(m,-1)<lo)m=addM(lo,1);if(m>ym(D.meta.current.to))m=ym(D.meta.current.to);CAL.m=m;var p=addM(m,-1);
  return '<div class="cal"><div class="calh"><button type="button" class="caln" data-caln="-1"'+(p<=lo?' disabled':'')+'>‹</button><span>'+(CAL.a?'Тепер виберіть кінцеву дату':'Виберіть початкову дату')+'</span><button type="button" class="caln" data-caln="1"'+(m>=ym(D.meta.current.to)?' disabled':'')+'>›</button></div><div class="calms">'+calM(p)+calM(m)+'</div></div>'}
function calRedraw(){var c=document.querySelector('.cal');if(c)c.outerHTML=calHtml()}
document.addEventListener('click',function(e){
  var n=e.target.closest('[data-caln]');if(n){e.stopPropagation();CAL.m=addM(CAL.m,+n.dataset.caln);calRedraw();return}
  var c=e.target.closest('[data-cal]');if(c){e.stopPropagation();var d=c.dataset.cal;if(!CAL.a){CAL.a=d;calRedraw();return}
    var a=CAL.a<d?CAL.a:d,b=CAL.a<d?d:CAL.a;CAL.a=null;S.gf=a;S.gt=b;go(PK()+'=c',false);return}
  var b=e.target.closest('[data-dd]');if(b){e.stopPropagation();var w=b.parentNode,op=w.classList.contains('open');document.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open')});if(!op){w.classList.add('open');CAL.a=null;CAL.m=null;calRedraw()}return}
  if(!e.target.closest('.ddm'))document.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open')})},true);
/* коротка назва порівняння (правило Ігоря 21.12: лише потрібні слова) */
var MGEN=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
function cmpShort(cm,q){if(cm==='0')return 'без порівняння';if(!q)return 'немає даних для порівняння';
  var y=+q.from.slice(0,4),m=+q.from.slice(5,7),full=q.from.slice(8)==='01'&&q.to.slice(0,7)===q.from.slice(0,7)&&+q.to.slice(8)===new Date(y,m,0).getDate();
  if(full)return 'проти '+MGEN[m-1]+(y!==new Date().getFullYear()?' '+y:'');
  return 'проти '+dm(q.from)+'–'+dm(q.to)+(q.to.slice(0,4)!==String(new Date().getFullYear())?'.'+q.to.slice(0,4):'')}
function gBar(){var p=gEff(),cap0=GBAR[S.tab].split(' '),r=gRange(),q=gPrev();
  var it=[['w7','Останні 7 днів'],['cur','Цей місяць'],['prev','Минулий місяць'],['q3','3 місяці'],['y','Цей рік']].filter(function(x){return cap0.indexOf(x[0])>=0});
  var val=p==='c'?gSpan(r):(it.filter(function(x){return x[0]===p})[0]||it[0])[1];
  var items=it.map(function(x){return {t:x[1],on:p===x[0],set:PK()+'='+x[0]}});
  var h='<div class="gbar">'+dd('',val,items,{extra:cap0.indexOf('c')>=0?'<div class="ddsep">Свої дати</div>'+calHtml():'',wide:cap0.indexOf('c')>=0});
  var qm=gPrev('m'),qy=gPrev('y'),cm=gCmp(),ml=gStep()>1?'Попередні 3 місяці':'Попередній місяць',okm=(S[PK()]||'prev')!=='y';
  var cre=crTab();if(cre&&GX&&!CRCARD){h+=GX;GX=''}
  if(S.tab==='sales'||cre&&!CRCARD)h+=dd('',cre?(cm==='0'||!q?'без порівняння':'проти '+dm(q.from)+'–'+dm(q.to)):cmpShort(cm,q),(okm?[{t:ml,s:qm?gSpan(qm):'немає даних',dim:!qm,on:cm==='m',set:'cmp=m'}]:[]).concat([{t:'Попередній рік',s:qy?gSpan(qy):'даних ще немає',dim:!qy,on:cm==='y',set:'cmp=y'},{t:'Не порівнювати',on:cm==='0',set:'cmp=0'}]));
  return h+'</div>'+(GX&&!CRCARD?'<div class="gbar">'+GX+'</div>':'')}
document.addEventListener('change',function(e){var i=e.target.closest&&e.target.closest('input[data-gd]');if(!i||!i.value)return;var r=gRange();S.gf=i.dataset.gd==='f'?i.value:r.from;S.gt=i.dataset.gd==='t'?i.value:r.to;S[PK()]='c';history.replaceState(null,'',toHash());render()});
/* перед кожним малюванням: старі адреси, старі ключі періоду, перевірка фільтрів, дані для тривог */
function novaPre(){GNOTE='';GX='';
  if(!S.card&&['home','months','msources','ads','mgoods','econ'].indexOf(S.tab)>=0)S.tab='sales';
  var p=gEff(),l=gLast(),k=p==='cur'?curM():p==='q3'?'q3':p==='y'?'y':l;
  S.m=S.ue=S.ep=S.fp=S.sp=k;
  if(S.fc&&CH_ORDER.indexOf(S.fc)<0)S.fc=null;if(!S.fc)S.fs=null;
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
function pageSales(){var r=gRange(),q=gPrev(),c=S.fc,src=S.fs,all={from:D.meta.dataFrom,to:D.meta.current.to};
  var has=sChannels(),srcs=c?sSources(c,all,null):[],chl=function(x){return x==='Amazon'?'Amazon DE':chName(x)};
  GX=dd('Тип',S.ft==='brand'?'брендові':S.ft==='demand'?'на попиті':'усі',[['','Усі'],['brand','Брендові'],['demand','На попиті']].map(function(x){return {t:x[1],on:(S.ft||'')===x[0],set:'ft='+x[0]}}))+
    dd('Канал',c?chl(c):'усі',[{t:'Усі канали',on:!c,set:'fc='}].concat(CH_ORDER.map(function(x){var no=has.indexOf(x)<0;return {t:chl(x),s:no?'немає даних':'',dim:no,on:c===x,set:'fc='+x}})))+
    dd('Джерело',src||'увесь канал',[{t:'Увесь канал',on:!src,set:'fs='}].concat(srcs.map(function(x){return {t:x,on:src===x,set:'fs='+x}})),{dis:!c||!srcs.length});
  var h='';
  var a=sMeas(r,c,src),b=q?sMeas(q,c,src):null,an=S[PK()]==='c'?gSpan(r):gLab(),bn=q?gSpan(q):'',sc=sScope();
  function tile(l,x,y,fmt,col,sub,neutral){return b?ringKpi({l:l,a:x,b:y,fmt:fmt,col:col,an:an,bn:bn,sub:sub,neutral:neutral}):kpi(l,fmt(x),'',sub)}
  var ordT=a.orders==null?tile('Штук',a.units,b&&b.units,num,'#8b5cf6','для поділу «з рекламою / без» замовлень не рахуємо'):tile('Замовлень',a.orders,b&&b.orders,num,'#8b5cf6','середній чек '+(a.orders?money(a.net/a.orders):'—'));
  h+='<div class="grid rks g3">'+tile('Продажі без ПДВ',a.net,b&&b.net,money,'#3b82f6',sc)+ordT+
    tile('Валовий після реклами',a.after,b&&b.after,money,'#22c55e',a.spend>0?'реклама '+money(a.spend):'реклами за період не було')+'</div>';
  var dims=sDims(r,q),bk=sBuckets(r),ser=dims.map(function(d){return {name:d.name,color:d.color,values:bk.b.map(function(x){return d.m(x).net})}});
  if(ser.length>6){var rest=ser.slice(5),o={name:'Інші',color:'#94a3b8',values:bk.b.map(function(_,i){return rest.reduce(function(s,x){return s+x.values[i]},0)})};ser=ser.slice(0,5).concat([o])}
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

/* ---------- Тривоги: список того, що спрацювало сьогодні ---------- */
var ALRULES=[['Товар закінчується','залишку не вистачить до наступного приходу або товару вже немає'],['Товар лежить','залишку більше ніж на 300 днів продажу'],['Реклама без продажів','оголошення чи пропозиція витратили гроші й не дали жодного продажу за вікно каналу'],['Дорога доставка в Європу','доставка з\'їдає більше порогу від продажу в країні за 3 місяці'],['Товар падає','заробіток з продажу за останній закритий місяць менший за половину від позаминулого']];
function alrList(){var L=[];
  if(ST&&ST.items){ST.items.filter(function(i){return i.endsSoon&&(+i.sold30>0||+i.sold90>0)}).forEach(function(i){var z=!(+i.stock>0);
      L.push({sev:z?2:1,money:0,t:(i.name||i.title||i.sku)+': '+(z?'товару немає':'закінчується'),x:z?'залишок 0 шт'+(i.noIncoming?', приходу не заплановано':', чекаємо прихід'):'залишок '+num(i.stock)+' шт, вистачить приблизно до '+dm(i.endsOn30||i.endsOn),v:num(i.stock)+' шт',vs:'залишок',go:'tab=soon',g:'Товар',ty:'end'})});
    var T=ST.totals||{};if(+T.surplusCount>0)L.push({sev:1,money:+T.surplusValuePln||0,t:'Товар лежить: '+num(T.surplusCount)+' товарів',x:'запасу більше ніж на 300 днів продажу',v:zl(T.surplusValuePln),vs:'у запасі',go:'tab=surplus',g:'Товар',ty:'sur',n:+T.surplusCount})}
  if(AL&&AL.channels)AL.channels.forEach(function(c){var t=c.totals||{};if(!(+t.burned_pln>0))return;
    L.push({sev:c.color==='red'?2:1,money:+t.burned_pln,t:'Реклама '+c.channel+': витрати без продажів',x:nf(t.burned_pct||0,0)+' % витрат каналу за '+alWin(c),v:zl(t.burned_pln),vs:'спалено',go:'tab=adal',g:'Залучення покупців',ty:'ad'})});
  var E=EUD.q3;if(E&&!E.err){var thr=+(E.meta||{}).delivery_share_pct||30;(E.countries||[]).forEach(function(c){if(c.cc==='PL'||c.cc==='RU'||c.cc==='BY')return;var s=euShare(c);if(s==null||s*100<=thr)return;
      L.push({sev:s>=1?2:1,money:+c.delivery_known_pln||0,t:(c.country||c.cc)+': доставка '+nf(s*100,0)+' % від продажу',x:'поріг '+nf(thr,0)+' %, за 3 місяці, '+euKnown(+c.delivery_known_orders,+c.orders),v:zl(c.delivery_known_pln),vs:'на доставку',go:'tab=europe',g:'Європа',ty:'eu'})})}
  if(UE&&UE.rows){var m3=shownM(),by={},SO={};(UE.stock_months||[]).forEach(function(x){SO[x.sku+'|'+String(x.month).slice(0,7)]=x});
    UE.rows.forEach(function(x){var m=String(x.month).slice(0,7);if(m3.indexOf(m)<0)return;var o=by[x.sku]||(by[x.sku]={sku:x.sku,nm:x.product_name,v:{}});o.v[m]=(o.v[m]||0)+(+x.earn_pln||0)});
    if(m3.length===3)Object.keys(by).forEach(function(k){var o=by[k],a=o.v[m3[0]]||0,b=o.v[m3[2]]||0,so=SO[k+'|'+m3[2]];if(!(a>=300)||b>=a/2)return;if(so&&+so.stockout_days>=so.days_known/2)return;
      L.push({sev:1,money:a-b,t:(pinfo(k).big||o.nm)+': заробіток упав на '+nf((a-b)/a*100,0)+' %',x:cap(mName(m3[0]))+' '+zl(a)+', '+mName(m3[2])+' '+zl(b),v:'−'+zl(a-b),vs:'за місяць',go:'card=p:'+k,g:'Картка товару',ty:'drop'})})}
  return L.sort(function(a,b){return (b.sev-a.sev)||(b.money-a.money)})}
function plN(n,f){var a=n%10,b=n%100;return num(n)+' '+(a===1&&b!==11?f[0]:a>=2&&a<=4&&(b<10||b>=20)?f[1]:f[2])}
var ALTY={end:['Товар закінчується',['товар','товари','товарів'],0],sur:['Товар лежить без руху',['товар','товари','товарів'],'у запасі'],ad:['Реклама без продажів',['канал','канали','каналів'],'спалено'],eu:['Дорога доставка в Європу',['країна','країни','країн'],'на доставку'],drop:['Заробіток упав',['товар','товари','товарів'],'менше за місяць']};
function alrGroups(){var G={},o=[];alrList().forEach(function(a){var g=G[a.ty];if(!g){g=G[a.ty]={ty:a.ty,L:[],sev:0,money:0,n:0};o.push(g)}g.L.push(a);g.sev=Math.max(g.sev,a.sev);g.money+=a.money||0;g.n+=a.n||1});
  return o.sort(function(a,b){return (b.sev-a.sev)||(b.money-a.money)})}
function pageAlr2(){var G=alrGroups(),wait=!ST||!AL||!UE||!EUD.q3;
  if(!G.length)return '<div class="card"><div class="mut">'+(wait?'Завантаження даних…':'Усе спокійно: сьогодні тривог немає.')+'</div></div>';
  var sel=null,h='<div class="atl">'+G.map(function(g){var T=ALTY[g.ty],one=g.ty==='sur',open=S.alo===g.ty;if(open)sel=g;
    var big=g.ty==='ad'?zl(g.money):plN(g.n,T[1]);
    var sub=g.ty==='sur'?zl(g.money)+' у запасі':g.ty==='ad'?'без продажів: '+g.L.map(function(a){return a.t.replace(/^Реклама /,'').replace(/:.*$/,'')}).join(', '):g.ty==='eu'?g.L.map(function(a){return a.t.split(':')[0]}).join(', '):g.ty==='drop'?'−'+zl(g.money)+' за місяць':g.L.slice(0,3).map(function(a){return a.t.split(':')[0]}).join(', ')+(g.L.length>3?' та ще '+(g.L.length-3):'');
    return '<div class="card atile'+(open?' on':'')+'" '+(one?'data-go="'+g.L[0].go+'"':'data-set="alo='+(open?'':g.ty)+'"')+'><div class="atk"><span class="atp'+(g.sev>1?' hot':'')+'">'+(g.sev>1?'Горить':'Увага')+'</span>'+T[0]+'</div><div class="atb">'+esc(big)+'</div><div class="ats">'+esc(sub)+'</div><div class="atg">'+(one?'→':open?'▴':'▾')+'</div></div>'}).join('')+'</div>';
  if(sel){h+='<div class="card alin2" id="alin"><h3>'+ALTY[sel.ty][0]+'</h3><div class="alst">'+sel.L.map(function(a){return '<div class="alr" data-go="'+a.go+'"><div class="alx"><b>'+esc(a.t)+'</b><span>'+esc(a.x)+'</span></div><div class="alm">'+a.v+'<small>'+a.vs+'</small></div><span class="alg">'+a.g+' →</span></div>'}).join('')+'</div></div>';
    setTimeout(function(){var e=document.getElementById('alin');if(e){var r=e.getBoundingClientRect();if(r.top>innerHeight-120)e.scrollIntoView({behavior:'smooth',block:'start'})}},30)}
  return h}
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
function zl2(v){return v==null?'—':nf(v,v<100?1:0)+' zł'}
function prBar(lab,o,mx,col,extra){var w=o.price?Math.max(1.5,o.price/mx*100):0,cw=o.cost&&o.price?Math.min(100,o.cost/o.price*100):0;
  return '<div class="kb"'+tipAttr(lab,[['Середня ціна продажу',zl2(o.price),col],['Собівартість штуки',zl2(o.cost),'#94a3b8'],['Націнка',o.mk==null?'—':nf(o.mk,0)+' %',''],['Продано',num(o.u)+' шт','']])+'><div class="kbh"><span class="kbl">'+esc(lab)+'</span><b>'+zl2(o.price)+' <span class="mut" style="font-weight:400">· собівартість '+zl2(o.cost)+' · націнка '+(o.mk==null?'—':nf(o.mk,0)+' %')+(extra||'')+'</span></b></div><span class="kbt"><span style="display:flex;height:100%;width:'+w.toFixed(1)+'%"><i style="display:block;width:'+cw.toFixed(1)+'%;background:#94a3b8"></i><i style="display:block;flex:1;background:'+col+'"></i></span></span></div>'}
function pr30(){var t=D.meta.current.to;return {from:addDays(t,-29),to:t}}
function prCh(f){var r=pr30();return CH_ORDER.map(function(c){var a=agg(r,function(x){return x.channel===c&&(!f||f(x))});if(!(a.units>0))return null;var wc=a.net-a.nocost,cs=wc-a.gp;
  return {ch:c,u:a.units,price:a.net/a.units,cost:wc>0?cs/(a.units*wc/a.net):null,mk:wc>0&&cs>0?a.gp/cs*100:null}}).filter(Boolean)}
function prTile(o){var col=CH_COLOR[o.ch]||'#3b82f6',mx=Math.max(o.price,o.cost||0)||1;function bar(l,v,c,cls){return '<div class="kb'+(cls||'')+'"><div class="kbh"><span class="kbl">'+l+'</span><b>'+money(v)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(v||0)/mx*100).toFixed(1)+'%;background:'+c+'"></i></span></div>'}
  return '<div class="card rk rkp"><div class="kl">'+esc(o.ch==='Amazon'?'Amazon DE':chName(o.ch))+'</div><div class="kv">'+money(o.price)+(o.mk!=null?' <span class="pill up">націнка '+nf(o.mk,0)+' %</span>':'')+'</div><div class="kbs">'+bar('Ціна',o.price,col)+(o.cost!=null?bar('Собівартість',o.cost,'var(--c-prev)',' prev'):'')+'</div><div class="ks">продано '+num(o.u)+' шт</div></div>'}
function pagePrice(){var C=prCh();if(!C.length)return '<div class="card"><div class="mut">За останні 30 днів продажів не було.</div></div>';
  var h='<div class="grid rks g3">'+C.map(prTile).join('')+'</div>',r=pr30(),by={};
  D.daily.forEach(function(x){if(!inR(x.d,r)||!x.sku)return;var o=by[x.sku]||(by[x.sku]={sku:x.sku,c:{},net:0});o.net+=v(x.net);var k=o.c[x.channel]||(o.c[x.channel]={n:0,u:0,cn:0,gp:0});k.n+=v(x.net);k.u+=+x.units||0;if(x.cost){k.cn+=v(x.net);k.gp+=v(x.net)-v(x.cost)}});
  var P=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return b.net-a.net}),chs=C.map(function(o){return o.ch});
  var t='<div class="tw"><table><tr><th>Товар</th>'+chs.map(function(c){return '<th>'+esc(c==='Amazon'?'Amazon DE':chName(c))+'</th>'}).join('')+'<th>Націнка</th></tr>'+P.map(function(o){var cn=0,gp=0;chs.forEach(function(c){var k=o.c[c];if(k){cn+=k.cn;gp+=k.gp}});
    return '<tr class="go" data-go="card=p:'+esc(o.sku)+'"><td>'+esc(pname(o.sku))+'</td>'+chs.map(function(c){var k=o.c[c];return '<td>'+(k&&k.u?money(k.n/k.u):'<span class="mut">—</span>')+'</td>'}).join('')+'<td>'+(cn>gp&&gp?nf(gp/(cn-gp)*100,0)+' %':'—')+'</td></tr>'}).join('')+'</table></div>';
  var M=P.map(function(o){var cn=0,gp=0;chs.forEach(function(c){var k=o.c[c];if(k){cn+=k.cn;gp+=k.gp}});return {sku:o.sku,m:cn>gp&&gp?gp/(cn-gp)*100:null,net:o.net}}).filter(function(x){return x.m!=null}).sort(function(a,b){return a.m-b.m});
  var tn=0,tg=0;P.forEach(function(o){chs.forEach(function(c){var k=o.c[c];if(k){tn+=k.cn;tg+=k.gp}})});var avg=tn>tg&&tg?tg/(tn-tg)*100:null,mx=Math.max.apply(null,M.map(function(x){return x.m}).concat([avg||0,1]));
  var bars2=M.length?'<div class="hb">'+M.map(function(x){var lo=avg!=null&&x.m<avg;return '<div class="hbr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(pname(x.sku))+'</b></span><span class="hbt"><i style="width:'+(x.m/mx*100).toFixed(1)+'%;background:'+(lo?'#e0a43a':'#5a9a94')+'"></i>'+(avg!=null?'<u style="left:'+(avg/mx*100).toFixed(1)+'%"></u>':'')+'</span><span class="hbv"><b>'+nf(x.m,0)+' %</b> <span class="mut">· '+money(x.net)+'</span></span></div>'}).join('')+'</div>':'<div class="mut">Немає товарів із відомою собівартістю.</div>';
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
var SIMP=[['Собівартість','cost','#94a3b8'],['Комісія каналу','comm','#f59e0b'],['Доставка за наш рахунок','del','#ef4444'],['Склад','hand','#8b5cf6'],['Повернення','ret','#64748b'],['Інше','other','#ec4899'],['Лишається','earn','#22c55e']];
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
    return '<div class="svc'+(o.k===0?' now':'')+'"'+tipAttr('Продамо '+o.u+' шт',[['Заробіток за місяць',zl(o.e),up?'#22c55e':'#ef4444'],['Зараз',zl(ref),''],['Різниця',sg(o.e-ref)+' zł','']])+'><span class="svv">'+short(o.e)+'</span><span class="svb" style="height:'+h.toFixed(1)+'px;background:'+(up?'#22c55e':'#ef4444')+'"></span><span class="svu">'+o.u+' шт</span><span class="svk">'+(o.k?sg(o.k)+' %':'як зараз')+'</span></div>'}).join('');
  return '<div class="svw"><div class="svr" style="bottom:'+(sc(ref)+40).toFixed(1)+'px"></div><div class="svg2" style="height:'+(H+60)+'px">'+cols+'</div></div>'}
function simUp(){if(!SIMB)return;var px=document.querySelector('input[data-sim="p"]');if(!px)return;var x=+px.value;
  document.getElementById('simv').textContent=sg(x)+' %';document.getElementById('simT').innerHTML=simTiles(SIMB,x);document.getElementById('simB').innerHTML=simBars(SIMB,x);document.getElementById('simV').innerHTML=simVol(SIMB,x)}
document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('input[data-sim]'))simUp()});
/* повернення движка в нуль: кнопка або подвійний клік по блоку (Ігор 12.12) */
function simZero(){var px=document.querySelector('input[data-sim="p"]');if(!px)return;px.value=0;simUp();S.wx='0';history.replaceState(null,'',toHash())}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-simz]'))simZero()});
document.addEventListener('dblclick',function(e){if(e.target.closest&&e.target.closest('.simc')){var g=getSelection&&getSelection();if(g&&g.removeAllRanges)g.removeAllRanges();simZero()}});
document.addEventListener('change',function(e){var r=e.target.closest&&e.target.closest('input[data-sim]');if(!r)return;S.wx=r.value;history.replaceState(null,'',toHash())});
function simBlock(sku,chs){var cc=chs.filter(function(c){return c[0]===S.wc})[0],b=simBase(sku,S.wc);if(!b)return '';SIMB=b;
  var x=+S.wx;if(!(x>=-30&&x<=30)||isNaN(x))x=0;
  var h='<div class="gbar">'+(S.card?'':dd('Товар',pname(sku),SIML.map(function(k){return {t:pname(k),on:k===sku,set:'wp='+k}}),{wide:true}))+dd('Канал',cc?cc[1]:'усі',[{t:'Усі канали',on:!S.wc,set:'wc='}].concat(chs.map(function(c){return {t:c[1],on:S.wc===c[0],set:'wc='+c[0]}})))+'</div>';
  h+='<div class="card simc"><div class="simr"><div class="siml">Ціна <b id="simv">'+sg(x)+' %</b><button type="button" class="simz" data-simz="1" title="Повернути поточну ціну" aria-label="Повернути поточну ціну"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg></button></div><div class="simsl"><button type="button" class="simst" data-simst="-1" title="Мінус 1 %" aria-label="Мінус 1 %">−</button><input type="range" min="-30" max="30" step="1" value="'+x+'" data-sim="p" title="від −30 до +30 %"><button type="button" class="simst" data-simst="1" title="Плюс 1 %" aria-label="Плюс 1 %">+</button></div></div></div>';
  h+='<div class="grid rks g3 simg" id="simT">'+simTiles(b,x)+'</div>';
  h+='<div class="row simrow">'+card('Заробіток за місяць, якщо продажі зміняться','За нової ціни. Пунктир — скільки заробляємо зараз: '+zl(b.earn*b.perM)+'. Зелене — більше, червоне — менше','<div id="simV">'+simVol(b,x)+'</div>')+card('Куди йдуть гроші зі штуки','Зараз і за новою ціною','<div id="simB">'+simBars(b,x)+'</div>')+'</div>';
  return h}
var SIML=[];
function simList(){var m3=shownM(),tot={};(UE.rows||[]).forEach(function(x){if(m3.indexOf(String(x.month).slice(0,7))>=0&&+x.units_full>0)tot[x.sku]=(tot[x.sku]||0)+(+x.sale_net_pln||0)});SIML=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a]});return SIML}
function simChs(sku){return ueChs().filter(function(c){return simBase(sku,c[0])})}
function pageWhatIf(){ueLoad();if(!UE)return UEWAIT();var L=simList();if(!L.length)return '<div class="card"><div class="mut">Немає товарів, де відомі всі витрати.</div></div>';
  if(L.indexOf(S.wp)<0)S.wp=L[0];var chs=simChs(S.wp);if(S.wc&&!chs.some(function(c){return c[0]===S.wc}))S.wc='';return simBlock(S.wp,chs)}
var _cardProduct2=cardProduct;cardProduct=function(sku){var h=_cardProduct2(sku);ueLoad();if(!UE)return h;simList();var chs=simChs(sku);if(!simBase(sku,'')&&!chs.length)return h;
  if(S.wc&&!chs.some(function(c){return c[0]===S.wc}))S.wc='';var blk='<h3 class="simh3">Симулятор ціни</h3>'+simBlock(sku,chs);
  var i=h.indexOf('<div class="row">');return i<0?h+blk:h.slice(0,i)+blk+'<div style="height:16px"></div>'+h.slice(i)};

/* ---------- Креативи: період згори, платформа, плитки з порівнянням, список смугами ---------- */
var CR2={},CR2busy={};
function cr2Key(r){return r?r.from+'|'+r.to:'def'}
function cr2Load(r){var k=cr2Key(r);if(CR2[k]||CR2busy[k]||!window.__tabloCreatives)return;CR2busy[k]=1;
  window.__tabloCreatives(r&&r.from,r&&r.to).then(function(b){CR2[k]=b;CR2busy[k]=0;if(!CRUNTIL&&b.meta&&b.meta.dataUntil){CRUNTIL=b.meta.dataUntil}render()}).catch(function(){CR2busy[k]=0;CR2[k]={err:1};render()})}
function crPeriodSide(){return ''}
/* Креативи, переробка 18.12 (Ігор): сторінка для Данила. Головна цифра — замовлення; гроші — другий вхід. */
var CGR=[['','По креативах','',''],['p','По товарах','',''],['h','За хуком','hookType','Який хук приносить замовлення'],['s','За сценарієм','scenario','Який сценарій приносить замовлення'],['d','За подачею','delivery','Яка подача приносить замовлення']];
var CTY=[['','Усі'],['VD','Відео'],['ST','Статика'],['KR','Карусель']];
function crType(c){var m=/^([A-Z]{2})-/.exec(c.code||'');return m?m[1]:''}
function crTypeUa(c){var t=crType(c);return t==='VD'?'відео':t==='ST'?'статика':t==='KR'?'карусель':''}
function crHook(c){if(c.pair&&c.cards&&c.cards.length)return c.cards.map(function(k){return crHook({card:k})}).filter(Boolean).join(' + ');var K=c.card;if(!K)return '';var t=String(K.hookUa||K.hookPl||''),m=/^[^.?!]*[.?!]?/.exec(t);t=(m&&m[0].length>8?m[0]:t).trim();return t.length>70?t.slice(0,68)+'…':t}
function crFew(c){var t=c.total||{},a=c.analysis||{};return (+t.orders||0)<3&&((+t.impressions||0)<2000||(+a.daysLive||0)<3)}
function crStop(c){return c.status&&c.status!=='ACTIVE'}
/* Вигорання (дослідження 18.12, орієнтир, не правило): частота > 3 за 7 днів; CTR за останні 7 повних днів упав на 20 %+ проти попередніх 7. Один сигнал — увага, два — «вигорів». */
function crBurn(c){var f=c.frequency&&c.frequency.value!=null?+c.frequency.value:null,D0=(c.days||[]).filter(function(d){return !d.incomplete}),a=D0.slice(-7),b=D0.slice(-14,-7);
  var ctr=function(A){var i=0,k=0;A.forEach(function(d){i+=+d.impressions||0;k+=+d.clicks||0});return i>=1000?k/i:null},ca=ctr(a),cb=b.length===7?ctr(b):null,drop=ca!=null&&cb>0?1-ca/cb:null;
  var n=(f!=null&&f>3?1:0)+(drop!=null&&drop>=0.2?1:0);return {n:n,f:f,drop:drop,est:!!(c.frequency&&c.frequency.estimate)}}
function crBurnTxt(B){var t=[];if(B.f!=null)t.push('одна людина бачила рекламу в середньому '+nf(B.f,1)+' раза за 7 днів'+(B.est?' (оцінка знизу)':''));if(B.drop!=null&&B.drop>=0.2)t.push('кліків на показ стало менше на '+nf(B.drop*100,0)+' % за тиждень');return t.join('; ')}
function plu(n,a,b,c){n=Math.abs(+n||0);var d=n%10,e=n%100;return d===1&&e!==11?a:d>=2&&d<=4&&(e<12||e>14)?b:c}
var CRWK={hook:'hookRate',hold:'holdRate',ctr:'ctr',click:'ctr',cart:'cartRate',checkout:'checkoutRate',purchase:'purchaseRate'};
/* Слабке місце: крок, де креатив найбільше відстає від середнього. Червоне, якщо на кроці ≤ 0,8 від середнього; жовте, якщо нижче середнього. */
function crWeak(c){if(crFew(c))return '';var A=c.analysis||{},P=A.period||{},AS=P.weakStep&&P.weakStep!=='few_data'?P:(A.total||{});if(!AS.weakStep||AS.weakStep==='few_data'||!AS.weakStepUa)return '';
  var va=(AS.vsAvg||{})[CRWK[AS.weakStep]],cl=va==null||va>=1?'':va<=0.8?' bad':' wa';
  return '<span class="st'+cl+'"'+tipAttr('Де креатив втрачає людей',va!=null?[['Проти середнього','×'+nf(va,2),'']]:[],AS.leakSide==='after_click'?'Після кліку: сторінка, ціна, кошик':AS.leakSide==='before_click'?'До кліку: сам креатив':'')+'>слабко: '+esc(AS.weakStepUa)+'</span>'}
function crKat(c){return c.adKind==='каталог'}
function crTags(c,li){var a=c.analysis||{},h='';if(c.pair)h+='<span class="st"'+tipAttr('Пара',[],'Одне оголошення зібране з двох роликів'+(c.pairCodes?' ('+c.pairCodes.join(' і ')+')':'')+'. Цифри спільні, між роликами не діляться')+'>пара</span>';if(c.cardMissing)h+='<span class="st wa">без картки</span>';
  if(crStop(c))h+='<span class="st bad">'+esc(ST_UA[c.status]||'зупинено')+'</span>';
  if(c.ranking&&c.ranking.signal&&(!li||crSigNow(c)))h+=crSig(c);else if(c.ranking&&!c.ranking.signal&&c.ranking.profitMark==='біля нуля')h+='<span class="st">біля нуля</span>';else if(crFew(c)||c.ranking&&c.ranking.smallData)h+='<span class="st">мало даних</span>';else if(a.stateUa&&!(li&&/^(sells_3plus|winner_candidate)$/.test(a.state||'')&&!(+(crRk(c)||{}).orders>=3)))h+='<span class="st'+(/winner|sells/.test(a.state||'')?' on':'')+'">'+esc(a.stateUa)+'</span>';
  return h}
function crDays(c,from,to){return (c.days||[]).filter(function(d){return (!from||d.day>=from)&&(!to||d.day<=to)})}
function crSpark(c,r){var D0=crDays(c,r.from,r.to);if(D0.length<14)return '';var B=[];
  for(var i=D0.length;i>0;i-=7){var g=D0.slice(Math.max(0,i-7),i);B.unshift({o:g.reduce(function(t,d){return t+(+d.orders||0)},0),inc:g.some(function(d){return d.incomplete}),a:g[0].day,b:g[g.length-1].day})}
  var mx=Math.max.apply(null,B.map(function(x){return x.o}))||1,w=Math.max(6,Math.min(14,Math.floor(120/B.length)-2));
  return '<span class="crsp"'+tipAttr('Замовлення по тижнях',B.slice(-8).map(function(x){return [dm(x.a)+'–'+dm(x.b),num(x.o)+(x.inc?' (ще зміниться)':''),'var(--c-units)']}),'')+'>'+B.map(function(x){return '<i class="'+(x.inc?'inc':'')+(x.o?'':' z')+'" style="width:'+w+'px;height:'+(x.o?Math.max(4,Math.round(x.o/mx*26)):2)+'px"></i>'}).join('')+'</span>'}
function crChart(c){var D0=c.days||[];if(!D0.length)return '';var mx=Math.max.apply(null,D0.map(function(d){return +d.orders||0}))||1,inc=D0.filter(function(d){return d.incomplete})[0];
  return '<div class="crcw"><div class="crcb">'+D0.map(function(d){var o=+d.orders||0;return '<span class="'+(d.incomplete?'inc':'')+'"'+tipAttr(dmy(d.day)+(d.incomplete?' · ще зміниться':''),[['Замовлень',num(o),'var(--c-units)'],['Штук',nn(d.units),''],['Витрачено',d.spend==null?'—':nf(+d.spend)+' zł',''],['Кліків',nn(d.clicks),'']],'')+'>'+(o?'<b>'+num(o)+'</b>':'')+'<i class="'+(o?'':'z')+'" style="height:'+(o?Math.max(6,Math.round(o/mx*110)):2)+'px"></i></span>'}).join('')+'</div><div class="crcx"><span>'+dm(D0[0].day)+'</span><span>'+dm(D0[D0.length-1].day)+'</span></div></div>'+(inc?'<div class="note" style="margin-top:8px">Світлі стовпчики (з '+dm(inc.day)+') — дні, за які замовлення ще доходять: цифра зросте.</div>':'')}
/* Два чемпіонати (Ігор 27.12): місця, прибуток і сигнал приходять із бази готовими (creatives[].ranking) */
var CRKAT='Каталог';
function crRk(c,k){return (c.ranking&&c.ranking[k||'period'])||null}
function crPl(v){return v==null?'—':money(S.cur==='eur'&&D.fx?+v/D.fx:+v)}
function crSig(c){var k=c.ranking||{};return k.signal?'<span class="st '+(k.signal==='leader'||k.signal==='profit_low_sales'?'on':'wa')+'">'+esc(k.signalUa||'')+'</span>':''}
function crSigNow(c){var R=crRk(c)||{},s=c.ranking.signal;return s==='leader'?R.rankSales<=3&&R.rankProfit<=3&&R.rankSales>0&&R.profit>0:s==='sells_no_profit'?R.orders>0&&R.profit<0:s==='profit_low_sales'?R.profit>0:true}
function crSee(c,x){var v=+(x||{}).views3s||0,st=/^(ST|KR)-/.test(c.code||'')||!v;return st?num(+(x||{}).impressions||0)+' показів':num(v)+' переглядів'}
function crRkRow(c,mon,both){var x=c.period||{},R=crRk(c),z=!(+R.orders>0),so=z?null:R.rankSales,rp=z?null:R.rankProfit,p=mon?rp:so,q=mon?so:rp,o=+R.orders||0,kat=crKat(c),hk=crHook(c);
  return '<div class="crw rkd'+(mon?' mon':'')+'"'+(kat?'':' data-go="card=c:'+esc(c.key)+'@'+esc(c.platform)+'"')+'><span class="crp'+(p!=null&&p<=3&&(mon?R.profit>0:o>0)?' t3':'')+'">'+(p==null?'—':num(p))+'</span>'+
    (mon?'<span class="crn'+(R.profit<0?' neg':'')+'"><b>'+crPl(R.profit)+'</b><small>'+(R.estimate?'оцінка':'прибуток')+'</small></span>':'<span class="crn'+(o?'':' zero')+'"><b>'+num(o)+'</b><small>замовл.</small></span>')+
    '<span class="crm"><b>'+(kat?CRKAT:esc(crName(c)))+'</b>'+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c,1)+'<small>'+(kat?'товари підставляє '+esc(c.platform):esc(c.product||'товар не визначено'))+(hk?' · «'+esc(hk)+'»':'')+(mon?'':' '+crWeak(c))+'</small></span>'+
    '<span class="crs"><b>'+(mon&&!z?num(o)+' '+plu(o,'замовлення','замовлення','замовлень'):crSee(c,x))+'</b>'+(both&&q!=null?'<span>№ '+num(q)+(mon?' за продажами':' за прибутком')+'</span>':z&&!mon?'<span>витрачено '+crPl(R.spend)+'</span>':'')+'</span></div>'}
/* Абсолютний чемпіонат (Ігор 27.12): сума двох місць, менша краща; за рівної суми вище той, хто приніс більше прибутку */
function crAbsSum(c){var R=crRk(c)||{};return +R.orders>0&&R.rankSales!=null&&R.rankProfit!=null?+R.rankSales+ +R.rankProfit:null}
function crAbsRank(A){var out={},L=A.filter(function(c){return crAbsSum(c)!=null}).sort(function(x,y){return crAbsSum(x)-crAbsSum(y)||(+crRk(y).profit)-(+crRk(x).profit)||(+crRk(y).orders)-(+crRk(x).orders)});L.forEach(function(c,i){out[c.key]=i+1});return {L:L,n:out}}
function crAbsHead(){return '<div class="crah"><span></span><span>Ролик</span><span>Замовлення</span><span>Прибуток</span><span>Сума місць</span><span>Перегляди</span></div>'}
function crAbsRow(c,n){var R=crRk(c)||{},x=c.period||{},o=+R.orders||0,s=crAbsSum(c),see=crSee(c,x).split(' '),un=see.pop();
  return '<div class="crw rkd abs" data-go="card=c:'+esc(c.key)+'@'+esc(c.platform)+'"><span class="crp'+(n&&n<=3?' t3':'')+'">'+(n||'—')+'</span><span class="crm"><b>'+esc(crName(c))+'</b>'+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c,1)+'<small>'+esc(c.product||'товар не визначено')+'</small></span>'+
    '<span class="cabs'+(o?'':' zero')+'"><b>'+num(o)+'</b>'+(s!=null?'<small>№ '+num(R.rankSales)+'</small>':'')+'</span><span class="cabs'+(R.profit<0?' neg':'')+'"><b>'+crPl(R.profit)+'</b>'+(s!=null?'<small>№ '+num(R.rankProfit)+'</small>':'')+'</span><span class="cabs x"><b>'+(s==null?'—':num(s))+'</b></span><span class="cabs x"><b>'+see.join(' ')+'</b>'+(un==='показів'?'<small>показів</small>':'')+'</span></div>'}
function crRkCard(c,mode){var K=c.ranking,T=K&&K.total;if(!T||T.of==null||K.catalog)return '';var o=+T.orders||0,H=K.priceHint,b=function(l,p,v,neg,n){return '<div class="crb"><span>'+l+'</span><b>'+(p==null?'—':'№ '+num(p))+(p==null?'':' <small>із '+num(n||T.of)+'</small>')+'</b><em'+(neg?' class="neg"':'')+'>'+v+'</em></div>'};
  return '<div class="card crrk"><h3>Місце серед роликів '+esc(c.platform)+' із запуску</h3><div class="crbs">'+
    (mode!=='profit'?b('Чемпіонат продажів',T.rankSales,num(o)+' '+plu(o,'замовлення','замовлення','замовлень')+' · '+crSee(c,c.total),0,T.ofSales):'')+
    (mode!=='sales'?b('Чемпіонат прибутку',T.rankProfit,crPl(T.profit)+(K.profitMark==='біля нуля'?' · біля нуля':'')+(T.estimate?' · оцінка':''),T.profit<0):'')+'</div>'+
    (H&&H.breakEvenPrice!=null?'<div class="crsg">'+(1?'<div class="crhp"><span>Ціна, за якої ролик вийде в нуль</span><b>'+crPl(H.priceNow)+' → '+crPl(H.breakEvenPrice)+'</b><small>Це проба: дорожче куплять менше. Спершу звірте з цінами конкурентів.</small></div>':'')+'</div>':'')+'</div><div style="height:16px"></div>'}
function crRow(c,money2){var x=c.period||{},o=+x.orders||0,pr=+(x.profit||{})[S.cur]||0;
  var big=money2?'<span class="crn'+(pr<0?' neg':'')+'"><b>'+mv(x.profit)+'</b><small>валовий</small></span>':'<span class="crn'+(o?'':' zero')+'"><b>'+num(o)+'</b><small>замовл.</small></span>';
  var side=money2?'витрачено '+mv(x.spend)+' · продано '+mv(x.sales)+' · '+num(o)+' зам.':(o?'ціна замовлення '+mv(x.orderCost)+(x.orderCostShare!=null?' <span class="'+(+x.orderCostShare>=0.5?'crhi':'')+'">('+nf(+x.orderCostShare*100,0)+' % ціни товару)</span>':'')+'':'витрачено '+mv(x.spend)),u=c.units&&c.units.period,hk=crHook(c),r0=gRange();
  return '<div class="crw" data-go="card=c:'+esc(c.key)+'@'+esc(c.platform)+'">'+big+'<span class="crm"><b>'+esc(crName(c))+'</b>'+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c)+'<small>'+esc(c.product||'товар не визначено')+(hk?' · «'+esc(hk)+'»':'')+(money2?'':' '+crWeak(c))+'</small></span><span class="crs">'+(money2?'':crSpark(c,r0))+'<span>'+side+'</span></span></div>'}
function pageCre2(){if(!CRUNTIL)cr2Load(null);
  if(!CRUNTIL)return '<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';
  var r=gRange(),q=gPrev();cr2Load(r);if(q)cr2Load(q);var X=CR2[cr2Key(r)],Y=q?CR2[cr2Key(q)]:null;
  S.cpl=S.tab==='crt'?'TikTok':'Meta';GX='';
  if(!X)return '<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';if(X.err)return '<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  var P=X.platforms.filter(function(x){return x.platform===S.cpl})[0];if(!P||!P.hasData)return '<div class="card"><div class="mut">'+esc(S.cpl)+': за цей період даних немає.</div></div>';
  var PY=Y&&!Y.err?Y.platforms.filter(function(x){return x.platform===S.cpl})[0]:null,a=P.period,b=PY&&PY.hasData?PY.period:null,an=S[PK()]==='c'?gSpan(r):gLab(),bn=q?gSpan(q):'';
  var V=function(o,k){return o?+((o[k]||{})[S.cur])||0:null},L=P.learning||{},RM=(X.meta&&X.meta.ranking||{}).mode||'both',hasR=X.creatives.some(function(c){return crRk(c)}),mon=RM==='profit'||RM!=='sales'&&S.cvw==='g',abs=hasR&&RM==='both'&&S.cvw!=='g'&&S.cvw!=='s';
  var act=function(Z){return Z.creatives.filter(function(c){return c.platform===S.cpl&&c.code&&!crKat(c)&&c.period&&(+(c.period.spend||{}).pln>0||+(c.period.sales||{}).pln>0)})};
  var ALL=act(X),ALLY=Y&&!Y.err?act(Y):null,old=X.creatives.filter(function(c){return c.platform===S.cpl&&!c.code&&!crKat(c)&&c.period&&+(c.period.spend||{}).pln>0}),KAT=X.creatives.filter(function(c){return c.platform===S.cpl&&crKat(c)&&c.period&&(+(c.period.spend||{}).pln>0||+c.period.orders>0)});
  var won=function(A){return A.filter(function(c){return +c.period.orders>0}).length};
  function tile(l,k,col,sub,neu){return b?ringKpi({l:l,a:V(a,k),b:V(b,k),fmt:money,col:col,an:an,bn:bn,sub:sub,neutral:neu}):kpi(l,money(V(a,k)),'',sub)}
  function cnt(l,va,vb,col,sub,neu,fmt){fmt=fmt||num;return b&&vb!=null?ringKpi({l:l,a:va,b:vb,fmt:fmt,col:col,an:an,bn:bn,sub:sub,neutral:neu}):kpi(l,fmt(va),'',sub)}
  var lw=L.stage1Until?Math.min(100,L.purchases/L.stage1Until*100):0,oc=function(o){return o&&+o.orders>0?V(o,'spend')/+o.orders:0};
  var h=RM!=='both'?'':'<div class="mtop"><div class="seg">'+(hasR?'<button data-set="cvw=" class="'+(abs?'on':'')+'">Абсолютний</button>':'')+'<button data-set="cvw='+(hasR?'s':'')+'" class="'+(mon||abs?'':'on')+'">'+(hasR?'Продажі':'Креатив')+'</button><button data-set="cvw=g" class="'+(mon?'on':'')+'">'+(hasR?'Прибуток':'Гроші')+'</button></div></div>';
  /* гроші чемпіонату: продано − витрати на товар і доставку − реклама = прибуток; витрати — із заробітку до реклами по замовленнях */
  function crSum(Z,o){if(!Z||Z.err||!o)return null;var k=0,has=false;Z.creatives.forEach(function(c){var R=c.platform===S.cpl&&crRk(c);if(R){has=true;k+=(+R.sales||0)-(+R.earnBeforeAds||0)}});if(!has)return null;
    var f=S.cur==='eur'&&+(o.spend||{}).pln>0?+o.spend.eur/+o.spend.pln:1;k*=f;return {k:k,p:V(o,'sales')-k-V(o,'spend')}}
  var CA=crSum(X,a),CB=b?crSum(Y,b):null;
  function tl2(l,k,col,neu){return CB?ringKpi({l:l,a:CA[k],b:CB[k],fmt:money,col:col,an:an,bn:bn,sub:CB[k]<=0?bn+': '+money(CB[k]):'',neutral:neu}):kpi(l,money(CA[k]),'','')}
  if(mon)h+='<div class="grid rks g4">'+tile('Продано з креативів','sales','#3b82f6','замовлень: '+nn(a.orders))+
    (CA?tl2('Товар, доставка, комісії','k','#8cc6d8',true):tile('Собівартість товарів','goodsCost','#8cc6d8','',true))+tile('Витрачено на креативи','spend','#ef4444',L.purchases!=null?'навчання '+esc(S.cpl)+': '+num(L.purchases)+' із '+num(L.stage1Until)+' покупок<span class="lrn"><i style="width:'+lw.toFixed(1)+'%"></i></span>':'',true)+
    (CA?tl2('Прибуток після реклами','p','#22c55e'):tile('Валовий після реклами','profit','#22c55e',''))+'</div>';
  else if(abs){var AR=crAbsRank(ALL),w1=AR.L[0],ls=ALL.filter(function(c){return (+(crRk(c)||{}).profit||0)<0}).sort(function(x,y){return crRk(x).profit-crRk(y).profit})[0],ach=function(t,c){return c?'<button class="crchip" data-go="card=c:'+esc(c.key)+'@'+esc(c.platform)+'"><small>'+t+'</small><b>'+esc(crName(c))+'</b> '+num(crRk(c).orders)+' замовл. · '+crPl(crRk(c).profit)+'</button>':''};
    h+='<div class="card crtop"><div class="crtb"><b>'+(w1?esc(crName(w1)):'0')+'</b><span>'+(w1?'абсолютний чемпіон: '+num(crRk(w1).orders)+' '+plu(+crRk(w1).orders,'замовлення','замовлення','замовлень')+', прибуток '+crPl(crRk(w1).profit):'роликів із замовленнями, чемпіона ще немає')+'</span></div><div class="crth">'+ach('Друге місце',AR.L[1])+ach('Третє місце',AR.L[2])+ach('Найбільший мінус',ls)+'</div></div><div style="height:16px"></div>'}
  else{var oa=+a.orders||0,best=ALL.filter(function(c){return +c.period.orders>0}).sort(function(x,y){return (+y.period.orders)-(+x.period.orders)})[0],burn=ALL.filter(function(c){return !(+c.period.orders>0)}).sort(function(x,y){return (+(y.period.spend||{}).pln||0)-(+(x.period.spend||{}).pln||0)})[0];
    h+='<div class="card crtop"><div class="crtb"><b>'+num(oa)+'</b><span>'+plu(oa,'замовлення','замовлення','замовлень')+' із креативів '+esc(S.cpl)+(b?' '+delta(oa,+b.orders||0)+' <small class="mut">було '+num(+b.orders||0)+'</small>':'')+'</span></div>'+
      '<div class="crtt"><b>'+num(won(ALL))+'</b> із '+num(ALL.length)+' '+plu(ALL.length,'креативу','креативів','креативів')+' дали замовлення</div><div class="crth">'+
      (best?'<button class="crchip" data-go="card=c:'+esc(best.key)+'@'+esc(best.platform)+'"><small>Найкращий</small><b>'+esc(crName(best))+'</b> '+num(best.period.orders)+' '+plu(+best.period.orders,'замовлення','замовлення','замовлень')+'</button>':'')+
      (burn&&+(burn.period.spend||{}).pln>0?'<button class="crchip" data-go="card=c:'+esc(burn.key)+'@'+esc(burn.platform)+'"><small>Найбільше витрат без замовлень</small><b>'+esc(crName(burn))+'</b> '+mv(burn.period.spend)+'</button>':'')+'</div></div><div style="height:16px"></div>'}
  var ty=S.cty||'',have={};ALL.forEach(function(c){have[crType(c)]=1});
  var L2=ALL.filter(function(c){return !ty||crType(c)===ty});
  var sortF=mon?function(x,y){return (+(y.period.profit||{}).pln||0)-(+(x.period.profit||{}).pln||0)}:function(x,y){return (+y.period.orders||0)-(+x.period.orders||0)||(+(y.period.spend||{}).pln||0)-(+(x.period.spend||{}).pln||0)};
  if(hasR){var sort0=sortF,rkk=mon?'rankProfit':'rankSales';sortF=function(x,y){var f=function(c){var R=crRk(c)||{};return R[rkk]==null||!(+R.orders>0)?1e6:+R[rkk]},v=function(c){return +(crRk(c)||{}).spend||0},p=f(x),q=f(y);return p-q||v(y)-v(x)||sort0(x,y)}}
  var hasK={};ALL.forEach(function(c){(c.card?[c.card]:c.cards||[]).forEach(function(K){['hookType','scenario','delivery'].forEach(function(k){if(K[k])hasK[k]=1})})});
  function grV(c,f){if(c.pair&&c.cards&&c.cards.length){var a=c.cards.map(function(K){return K[f]||''}),same=a.every(function(z){return z===a[0]});return same?a[0]:'Пари з різним значенням'}return (c.card&&c.card[f])||''}
  var gr=S.cgr||'',GD=CGR.filter(function(g){return g[0]===gr})[0]||CGR[0];if(abs||GD[2]&&!hasK[GD[2]]){gr='';GD=CGR[0]}var byP=gr!=='',isP=gr==='p',TOP=10;
  var ctl='<div class="crctl">'+(Object.keys(have).length>1?'<div class="seg">'+CTY.filter(function(t){return !t[0]||have[t[0]]}).map(function(t){return '<button data-set="cty='+t[0]+'" class="'+(ty===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>':'<span></span>')+(abs?'</div>':
    '<div class="seg">'+CGR.filter(function(g){return !g[2]||hasK[g[2]]}).map(function(g){return '<button data-set="cgr='+g[0]+'" class="'+(gr===g[0]?'on':'')+'">'+g[1]+'</button>'}).join('')+'</div></div>');
  var body='';
  if(!L2.length)body='<div class="mut">'+(ALL.length?'Таких креативів за цей період немає.':'За цей період креативи '+esc(S.cpl)+' не показувались.')+'</div>';
  else if(byP){var G={};L2.forEach(function(c){var kv=isP?c.sku:grV(c,GD[2]),k=kv||(c.cardMissing?'—без картки':'—');(G[k]=G[k]||{sku:kv,name:isP?(c.product||'товар не визначено'):(kv||(c.cardMissing?'Немає картки в базі креативів':'Не заповнено в картці')),A:[],o:0,sp:0,pr:0}).A.push(c);G[k].o+=+c.period.orders||0;G[k].sp+=+(c.period.spend||{})[S.cur]||0;G[k].pr+=crRk(c)?+crRk(c).profit||0:+(c.period.profit||{})[S.cur]||0});
    var PL=Object.keys(G).map(function(k){return G[k]}).sort(function(x,y){return mon?y.pr-x.pr:(y.o-x.o||y.sp-x.sp)});
    body=PL.map(function(g){var open=S.cpx===(g.sku||'—'),big=mon?'<span class="crn'+(g.pr<0?' neg':'')+'"><b>'+(hasR?crPl(g.pr):money(g.pr))+'</b><small>'+(hasR?'прибуток':'валовий')+'</small></span>':'<span class="crn'+(g.o?'':' zero')+'"><b>'+num(g.o)+'</b><small>замовл.</small></span>';
      return '<div class="crpg'+(open?' opn':'')+'"><div class="crw" data-set="cpx='+(open?'':esc(g.sku||'—'))+'">'+big+'<span class="crm"><b>'+esc(g.name)+'</b><small>'+num(g.A.length)+' '+plu(g.A.length,'креатив','креативи','креативів')+(isP&&g.sku?' · '+esc(g.sku):!isP?', із замовленнями '+num(g.A.filter(function(c){return +c.period.orders>0}).length):'')+'</small></span><span class="crs">витрачено '+money(g.sp)+' <i class="crch"></i></span></div>'+
        (open?'<div class="crsub">'+g.A.sort(sortF).map(function(c){return crRk(c)?crRkRow(c,mon,RM==='both'):crRow(c,mon)}).join('')+'</div>':'')+'</div>'}).join('')}
  else if(abs){L2.sort(function(x,y){var p=AR.n[x.key]||1e6,q=AR.n[y.key]||1e6,zx=+(crRk(x)||{}).orders>0?0:1,zy=+(crRk(y)||{}).orders>0?0:1;return zx-zy||p-q||(+(crRk(y)||{}).spend||0)-(+(crRk(x)||{}).spend||0)});
    var za=L2.filter(function(c){return !(+(crRk(c)||{}).orders>0)})[0];body=crAbsHead()+L2.map(function(c){return (c===za?'<div class="crz">Ще без продажів</div>':'')+crAbsRow(c,AR.n[c.key])}).join('')}
  else{L2.sort(sortF);var open2=S.cx==='all',sh=open2?L2:L2.slice(0,TOP);
    var z0=hasR?sh.filter(function(c){return !(+(crRk(c)||{}).orders>0)})[0]:null;
    body=sh.map(function(c){return (c===z0?'<div class="crz">Ще без продажів</div>':'')+(crRk(c)?crRkRow(c,mon,RM==='both'):crRow(c,mon))}).join('')+(L2.length>TOP?'<button class="crmore" data-set="cx='+(open2?'':'all')+'">'+(open2?'Згорнути':'Показати всі ('+num(L2.length)+')')+'</button>':'')}
  if(KAT.length&&!ty){var ko=0,ks=0,kp=0;KAT.forEach(function(c){ko+=+c.period.orders||0;ks+=+(c.period.spend||{})[S.cur]||0;kp+=crRk(c)?+crRk(c).profit||0:+(c.period.profit||{})[S.cur]||0});
    body+='<div class="crw crkat">'+(mon?'<span class="crn'+(kp<0?' neg':'')+'"><b>'+(hasR?crPl(kp):money(kp))+'</b><small>'+(hasR?'прибуток':'валовий')+'</small></span>':'<span class="crn'+(ko?'':' zero')+'"><b>'+num(ko)+'</b><small>замовл.</small></span>')+'<span class="crm"><b>Каталог</b><small>Каталожні оголошення: товари підставляє '+esc(S.cpl)+', креативу й картки в них немає</small></span><span class="crs"><span>витрачено '+money(ks)+'</span></span></div>'}
  var anp=(X.meta&&X.meta.adNameProblems||[]).length;if(anp&&!ty)body+='<div class="mut" style="margin-top:10px">Оголошень із порушенням назви: '+num(anp)+'. Їх цифри можуть не потрапити до свого креативу.</div>';
  if(old.length&&!ty)body+='<div class="mut" style="margin-top:10px">Ще '+num(old.length)+' старих оголошень без коду креативу, витрачено '+money(old.reduce(function(t,c){return t+(+(c.period.spend||{})[S.cur]||0)},0))+'.</div>';
  var M=X.meta||{},inc=M.incompleteFrom&&M.incompleteFrom<=r.to;
  h+=card(isP?'Товари з креативами':byP?GD[3]:hasR?(abs?'Абсолютний чемпіонат':mon?'Чемпіонат прибутку':'Чемпіонат продажів'):'Креативи за період',mon?''+(hasR?'Від найбільшого прибутку':'Від найбільшого валового після реклами')+'':'Від найбільшої кількості замовлень. Натисніть рядок, щоб відкрити '+(isP?'креативи товару':byP?'креативи групи':'креатив'),ctl+'<div class="crls'+(mon?' mon':'')+'">'+body+'</div>',inc?'Дні з '+dm(M.incompleteFrom)+' ще неповні: замовлення з креативів доходять із запізненням до трьох днів, цифри за ці дні зростуть.':'');
  return h}
function crFunnel2(c,sc){var x=c[sc]||{},A=(c.analysis||{})[sc]||{},sh=A.shop||{},v=A.vsAvg||{},vid=(c.analysis||{}).isVideo!==false&&crType(c)!=='ST'&&crType(c)!=='KR';
  var st=[['Покази',x.impressions,null,null,'']];
  if(vid)st.push(['Зупинились (3 секунди)',x.views3s,A.hookRate,v.hookRate,'hook'],['Додивились',x.completions,A.holdRate,v.holdRate,'hold']);
  st.push(['Клікнули',x.clicks,A.ctr,v.ctr,'click'],['Поклали в кошик',sh.carts,A.cartRate,v.cartRate,'cart'],['Почали оформлення',sh.checkouts,A.checkoutRate,v.checkoutRate,'checkout'],['Замовлення',x.orders,A.purchaseRate,v.purchaseRate,'purchase']);
  var mx=Math.max.apply(null,st.map(function(s){return +s[1]||0}))||1,weak=A.weakStep||'';
  var h='<div class="fn fn5"><div class="h">Крок</div><div class="h"></div><div class="h r">Кількість</div><div class="h r">Частка від попереднього</div><div class="h r">Проти середнього</div>';
  st.forEach(function(s,i){var n=+s[1]||0,w=n>0?Math.max(2,Math.log(n+1)/Math.log(mx+1)*100):0,last=i===st.length-1,wk=s[4]&&s[4]===weak,va=s[3];
    h+='<div class="'+(last?'fl':'')+'">'+s[0]+(wk?' <span class="st bad">слабке місце</span>':'')+'</div><div><div class="b" style="width:'+w+'%;background:'+(last?'var(--c-units)':'var(--c-sales)')+';opacity:'+(last?1:(1-i*0.1).toFixed(2))+'"></div></div><div class="n'+(last?' fl':'')+'">'+nn(s[1])+'</div><div class="p">'+(s[2]==null?'':nf(s[2]*100,s[2]<0.1?1:0)+' %')+'</div><div class="p">'+(va==null?'':'<span class="pill '+(va>=1.05?'up':va<=0.95?'down':'na')+'">×'+nf(va,2)+'</span>')+'</div>'});
  return h+'</div>'}
function cardCreative(key){var kp=String(key).split('@'),pl0=kp[1]||'';key=kp[0];var r=gRangeFor('cg');cr2Load(r);var X=CR2[cr2Key(r)],back='<div><button class="back" data-go="tab='+(pl0==='TikTok'?'crt':'cre')+'">← До списку креативів</button></div>';
  if(!X)return back+'<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';if(X.err)return back+'<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  var CC=X.creatives.filter(function(z){return z.key===key}),c=CC.filter(function(z){return z.platform===pl0})[0]||CC[0];if(!c)return back+'<div class="card"><div class="mut">Креатив не знайдено за цей період.</div></div>';
  var M=X.meta,A=c.analysis||{},x=c.period||{},t=c.total||{},per=dm(M.from)+'–'+dm(M.to),sc=S.cfs==='period'?'period':'total',AS=A[sc]||{};
  back=back.replace(/tab=cr[et]/,'tab='+(c.platform==='TikTok'?'crt':'cre'));var oth=CC.filter(function(z){return z!==c})[0];
  var h=back+'<div style="margin-bottom:14px"><h1 style="font-size:24px">'+esc(crName(c))+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c)+'</h1><div class="sub">'+(c.sku?'<a class="lnk" data-go="card=p:'+esc(c.sku)+'">'+esc(c.product||c.sku)+'</a>':esc(c.product||'товар не визначено'))+' · '+esc(c.platform)+' · показується з '+dm(c.firstDay)+(A.daysLive!=null?' ('+num(A.daysLive)+' дн.)':'')+(crStop(c)?' · останній показ '+dm(c.lastDay):'')+(oth?' · <a class="lnk" data-go="card=c:'+esc(key)+'@'+esc(oth.platform)+'">цей самий креатив у '+esc(oth.platform)+' →</a>':'')+'</div></div>'+crCardBar()+crRkCard(c,(M.ranking||{}).mode||'both');
  h+='<div class="grid g3">'+kpi('Замовлень за період '+per,'<span class="crbig">'+nn(x.orders)+'</span>','','із запуску: '+nn(t.orders)+(x.cabinetPurchases!=null?' · кабінет '+esc(c.platform)+' показує '+nn(x.cabinetPurchases):''))+
    kpi('Ціна одного замовлення',+x.orders>0?mv(x.orderCost):'—','',x.orderCostShare!=null&&+x.orders>0?'це '+pct(x.orderCostShare)+' від ціни товару':'витрачено '+mv(x.spend)+' за період')+
    kpi('Де креатив втрачає людей',crFew(c)?'<span class="mut" style="font-size:20px">мало даних</span>':esc(AS.weakStepUa||'—'),'',crFew(c)?'висновок буде після 3 днів і 2 000 показів':AS.leakSide==='after_click'?'після кліку: сторінка, ціна, кошик':AS.leakSide==='before_click'?'до кліку: сам креатив':'порівняно з середнім по '+esc(c.platform))+'</div>';
  if((c.days||[]).length)h+='<div style="height:16px"></div>'+card('Замовлення по днях','Із дня запуску. Наведіть на стовпчик, щоб побачити день',crChart(c));
  (c.pair&&c.cards&&c.cards.length?c.cards:c.card?[c.card]:[]).forEach(function(K){var kr=[['Хук',K.hookUa||K.hookPl],['Тип хука',K.hookType],['Сценарій',K.scenario],['Подача',K.delivery],['Акція',K.promo],['Вердикт',K.verdict]].filter(function(z){return z[1]});
    if(kr.length)h+='<div style="height:16px"></div>'+card(c.pair?'Що в ролику '+esc(K.code||''):'Що в креативі',c.pair?'Один із двох роликів пари. Цифри нижче спільні для пари':'З бази креативів у Notion','<div class="crk">'+kr.map(function(z){return '<div><span class="mut">'+z[0]+'</span><b>'+esc(z[1])+'</b></div>'}).join('')+'</div>'+(K.url?'<a class="crmore" style="display:inline-block;text-decoration:none" href="'+esc(K.url)+'" target="_blank" rel="noopener">Картка креативу в Notion</a>':''))});
  if(c.cardMissing)h+='<div style="height:16px"></div><div class="card"><div class="mut">У базі креативів Notion немає картки з кодом '+esc(c.code||'')+', тому хук і сценарій невідомі.</div></div>';
  h+='<div style="height:16px"></div>';
  var sw='<div class="seg" style="margin-bottom:14px"><button data-set="cfs=" class="'+(sc==='total'?'on':'')+'">Із запуску</button><button data-set="cfs=period" class="'+(sc==='period'?'on':'')+'">За період '+per+'</button></div>';
  h+=card('Шлях від показу до замовлення','Скільки людей дійшло до кожного кроку і як це проти середнього по '+esc(c.platform),sw+crFunnel2(c,sc),'«Проти середнього»: ×1,00 — як у середнього креативу, більше — краще, менше — гірше. Кошик і оформлення — із сесій магазину за міткою креативу, замовлення — реальні замовлення сайту. Довжина смуги показує порядок величини, а не точну пропорцію.');
  var rows=[['Витрачено',function(z){return mv(z.spend)}],['Продано з креативів',function(z){return mv(z.sales)}],['Продажів на 1 '+unit()+' реклами',function(z){return rz(z.roas)}],['Собівартість проданих товарів',function(z){return mv(z.goodsCost)}],['Валовий після реклами',function(z){return mv(z.profit)}]].concat(c.ranking?[['Прибуток після реклами, доставки й комісій',function(z){var R=crRk(c,z===t?'total':'period');return R?crPl(R.profit)+(R.estimate?' <span class="mut">оцінка</span>':''):'—'}]]:[]).concat([['Покупок за кабінетом',function(z){return nn(z.cabinetPurchases)}],['Сума покупок за кабінетом',function(z){return mv(z.cabinetValue)}],['Продажів на 1 '+unit()+' за кабінетом',function(z){return rz(z.cabinetRoas)}]]);
  var tb='<div class="tw"><table><tr><th>Показник</th><th>За період '+per+'</th><th>Із запуску</th></tr>'+rows.map(function(q){return '<tr><td>'+q[0]+'</td><td>'+q[1](x)+'</td><td>'+q[1](t)+'</td></tr>'}).join('')+'</table></div>';
  if(c.ads&&c.ads.length)tb+='<h4 style="margin:18px 0 8px">Оголошення цього креативу</h4><div class="tw"><table><tr><th>Оголошення</th><th>Кампанія</th><th>Країна</th><th>Стан</th></tr>'+c.ads.map(function(a){return '<tr><td>'+esc(a.name)+'</td><td style="white-space:normal;text-align:left">'+esc(a.campaign||'—')+'</td><td>'+esc(a.country||'—')+'</td><td>'+esc(ST_UA[a.status]||a.status||'—')+'</td></tr>'}).join('')+'</table></div>';
  h+='<div style="height:16px"></div><details class="crdet"><summary>Гроші й оголошення</summary>'+card('Гроші','Усі суми без ПДВ',tb)+'</details>';
  return h}
function gRangeFor(k){var keep=S.card;S.card=null;var t=S.tab;S.tab='cre';var r=gRange();S.tab=t;S.card=keep;return r}

/* ---------- Воронка: три плитки з порівнянням із попереднім місяцем ---------- */
function fnTiles(P,all,ga,ab){var p=S.fp,mo=!isP(p),pm=mo?prevOf(p):null,Q=pm?fnFind(pm):null;
  function stp(X){var g=X&&(X.groups||[]).filter(function(z){return z.source_group==='all'})[0];return X&&X.ga4_loaded&&g?g.steps:null}
  var qs=stp(Q),an=mo?cap(mName(p)):(p==='q3'?'3 місяці':'Рік'),bn=pm?cap(mName(pm)):'';
  function rk(l,a,b,col,sub,inv){var h=ringKpi({l:l,a:a,b:b,fmt:num,col:col,an:an,bn:bn,sub:sub});return inv?h.replace(/pill (up|down)/,function(m,c){return 'pill '+(c==='up'?'down':'up')}):h}
  return '<div class="grid rks g3">'+(ga?rk('Зайшли на сайт',+all.steps[0].users||0,qs?+qs[0].users||0:null,'#3b82f6','людей за період'):'')+
    rk('Замовлення',+P.shopify_orders||0,Q?+Q.shopify_orders||0:null,'#22c55e',ga&&all.steps[0].users?'купили '+pct((+P.shopify_orders||0)/all.steps[0].users)+' тих, хто зайшов':'')+
    rk('Кинуті оформлення',+(ab.count)||0,Q?+((Q.abandoned||{}).count)||0:null,'#f59e0b','на суму '+num(ab.total_pln)+' zł',1)+'</div>'}

/* ---------- Доставка → Тест порогу 300 zł (база проти тесту; період заданий тестом) ---------- */
var THR=null,THRbusy=0,THRerr=0;
function thrLoad(){if(THR||THRbusy||!window.__tabloThreshold)return;THRbusy=1;window.__tabloThreshold().then(function(b){THR=b;THRbusy=0;render()}).catch(function(){THRbusy=0;THRerr=1;render()})}
function thrBar(lab,val,mx,col,cls,txt){return '<div class="kb'+(cls||'')+'"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+txt+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,val||0)/(mx||1)*100).toFixed(1)+'%;background:'+col+'"></i></span></div>'}
function shiftDay(d,n){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function thrOut(k){var o=(THR.bins_out||{})[k];if(o==null)return '—';if(typeof o==='object')return 'база '+num(+o.base||0)+(+((THR.meta||{}).day_n)>0?', тест '+num(+o.test||0):'');return num(+o)}
function pageThr(){thrLoad();
  if(!THR)return '<div class="card"><div class="mut">'+(!window.__tabloThreshold?'Сторінка оновилась. Перезавантажте її, щоб підтягнути дані.':THRerr?'Не вдалося отримати дані тесту. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
  var M=THR.meta||{},A=THR.test||{},B=THR.base||{},thr=+M.threshold_pln||300,wait=!(+M.day_n>0);
  function sh(d){return d?d.slice(8,10)+'.'+d.slice(5,7):''}
  var h='<div class="thrh"><b>'+(wait?'Тест почався '+sh(M.test_from)+', перші дані будуть '+sh(shiftDay(M.test_from,1))+' вранці':'День '+num(M.day_n)+' із '+num(M.days_total||28))+'</b><span>тест '+sh(M.test_from)+' – '+dmy(M.test_to)+'</span><span>база '+sh(M.base_from)+' – '+dmy(M.base_to)+'</span><span class="pill na">у базі Black Weeks, у тесті Різдво</span></div>';
  var few=!wait&&(+A.orders||0)<30;if(few)h+='<div class="warn">У тесті поки '+plN(+A.orders||0,['замовлення','замовлення','замовлень'])+': відсотки сильно скачуть, тому без червоного й зеленого. Висновок робимо наприкінці тесту.</div>';
  function rk(l,k,fmt,col,sub){if(wait)return kpi(l,fmt(B[k]),'','база '+sh(M.base_from)+' – '+sh(M.base_to)+(sub?' · '+sub:''));return ringKpi({l:l,a:A[k],b:B[k],fmt:fmt,col:col,an:'Тест',bn:'База',sub:sub,neutral:few})}
  function pc(v){return v==null?'—':nf(+v,1)+' %'}
  h+='<div class="thrm">'+rk('Заробіток після доставки на 100 польських сеансів','gp_per_100_sessions',zl,'#22c55e','сеанси польські, без України й входу на «/»'+(wait?'':' · тест: '+num(A.sessions_pl)+' сеансів, '+num(A.orders)+' зам.')+' · база: '+num(B.sessions_pl)+' сеансів, '+num(B.orders)+' зам.')+'</div>';
  h+='<div class="grid rks g3">'+rk('Конверсія: сеанси → замовлення','conv_pct',pc,'#3b82f6',A.conv_checkout_pct!=null?'оформлення → замовлення: тест '+pc(A.conv_checkout_pct)+', база '+pc(B.conv_checkout_pct):'')+rk('Середній чек','avg_check_pln',zl,'#8b5cf6','з ПДВ, як рахує поріг Shopify')+rk('Кошики від '+thr+' zł','carts_300_share',pc,'#f59e0b','частка замовлень')+'</div>';
  // доставка: заплатили покупці / коштувала нам / покриття
  function dparts(X){var n=+X.orders||0,fo=+X.fact_orders||0,f=X.delivery_cost_fact_pln==null?0:+X.delivery_cost_fact_pln,e=+X.delivery_cost_est_pln||0;
    if(!fo||X.delivery_cost_fact_pln==null)return {f:0,e:e,fo:0,n:n};if(fo>=n)return {f:f,e:0,fo:fo,n:n};
    var er=X.delivery_cost_est_rest_pln!=null?+X.delivery_cost_est_rest_pln:e*(1-fo/n);return {f:f,e:er,fo:fo,n:n}}
  var DA=dparts(A),DB=dparts(B),dmx=Math.max(+A.delivery_paid_pln||0,+B.delivery_paid_pln||0,DA.f+DA.e,DB.f+DB.e)||1;
  function dcol(X,D,nm,prev){var cost=D.f+D.e,cov=cost>0?(+X.delivery_paid_pln||0)/cost*100:null,c1=prev?'var(--c-prev)':'#f59e0b';
    var lab='Коштувала нам'+(D.fo===0?' <span class="pill na">оцінка</span>':D.fo<D.n?' <span class="pill na">част. оцінка</span>':'');
    var cb='<div class="kb"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+zl(cost)+'</b></div><span class="kbt thrs">'+(D.f?'<i style="width:'+(D.f/dmx*100).toFixed(1)+'%;background:'+c1+'"></i>':'')+(D.e?'<i class="est" style="width:'+Math.max(1.5,D.e/dmx*100).toFixed(1)+'%;background:'+c1+'"></i>':'')+'</span></div>';
    return '<div class="thrd"><div class="thrt">'+nm+'</div><div class="kbs">'+thrBar('Заплатили покупці',X.delivery_paid_pln,dmx,prev?'var(--c-prev)':'#3b82f6','',zl(+X.delivery_paid_pln||0))+cb+
      thrBar('Покриття',X.delivery_cover_pct!=null?+X.delivery_cover_pct:cov,100,prev?'var(--c-prev)':'#22c55e','',pc(X.delivery_cover_pct!=null?+X.delivery_cover_pct:cov))+'</div>'+
      '<div class="ks">'+(D.fo===0?'за тарифом, фактури Spilnodiia ще немає'+(+X.no_cost_orders?'; без даних про доставку: '+num(X.no_cost_orders)+' зам.':''):D.fo>=D.n?'за фактурою Spilnodiia':'факт за фактурою Spilnodiia для '+num(D.fo)+' із '+num(D.n)+' зам., решта за тарифом (смугасте)')+'</div></div>'}
  h+='<div class="row">'+card('Доставка','Скільки заплатили покупці і скільки доставка коштувала нам, без ПДВ','<div class="thrdw">'+(wait?'':dcol(A,DA,'Тест'))+dcol(B,DB,'База',1)+'</div>');
  // розподіл кошиків біля порогу
  var bn=THR.bins||[],bc='<div class="mut">Замовлень у цьому діапазоні ще немає.</div>';
  if(bn.length){var W=640;bc=bars({w:W,h:260,stacked:false,fmt:num,cats:bn.map(function(b){return num(b.from)}),series:[{name:'База',color:'var(--c-prev)',values:bn.map(function(b){return +b.base||0})}].concat(wait?[]:[{name:'Тест',color:'#3b82f6',values:bn.map(function(b){return +b.test||0})}])});
    var k=bn.filter(function(b){return +b.to<=thr}).length;if(k>0&&k<bn.length){var x=(60+(W-68)/bn.length*k).toFixed(1);bc=bc.replace('</svg>','<line x1="'+x+'" x2="'+x+'" y1="14" y2="226" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4"/><text x="'+(+x+6)+'" y="26" fill="#ef4444" style="font-weight:600">поріг '+thr+' zł</text></svg>')}}
  h+=card('Кошики біля порогу','Кількість замовлень за сумою товарів з ПДВ: від '+num(M.bin_from||200)+' до '+num(M.bin_to||400)+' zł, крок '+num(M.bin_step||25)+' zł'+(THR.bins_out?' · поза межами: менше '+num(M.bin_from||200)+' — '+thrOut('below')+', більше '+num(M.bin_to||400)+' — '+thrOut('above'):''),bc)+'</div>';
  // по тижнях
  var wk=THR.weeks||[];if(wk.length)h+='<div style="height:16px"></div>'+card('По тижнях: заробіток після доставки на 100 сеансів','База проти тесту, тиждень до тижня',ueLines(wk.map(function(w){return 'Тиждень '+w.week}),[{name:'База',color:'var(--c-prev)',values:wk.map(function(w){return w.base==null?null:+w.base})},].concat(wait?[]:[{name:'Тест',color:'#22c55e',values:wk.map(function(w){return w.test==null?null:+w.test})}]),{w:window.innerWidth<820?640:1200,h:260}));

  return h}

/* Доставка (у розробці) + посилання на тест порогу, якого немає в меню */
function dtSpan(meta){var m=String((meta.site_charges||{}).months||'').split(' .. ');return m.length===2?' · '+mName(m[0].slice(0,7))+' – '+mName(m[1].slice(0,7)):''}
function dtFrom(meta){var v=(meta.versions||[]).map(function(x){return x.valid_from}).filter(Boolean).sort();return v.length?dmy(v[v.length-1]):'23.11.2026'}
function dtNote(t){return String(t).replace(/tariff_later\s*=\s*так:\s*/,'').replace(/tariff_later:\s*/,'').replace(/\s*\(dhl_is_estimate\)/,'')}
function pageDeliv2(){return pageSoon()+'<div style="height:16px"></div><button class="card thrl" data-go="tab=thr"><span>Тест порогу 300 zł</span><span class="mut">безкоштовна доставка від 300 zł, сайт, Польща · 09.12 – 05.01 →</span></button>'}

/* ---------- Картка креативу в новому стилі: плитки «за період / із запуску», де втрачаємо, оголошення ---------- */
function crTile(l,a,b,col,sub,fmt){fmt=fmt||mv;var va=a&&a[S.cur]!=null?+a[S.cur]:(typeof a==='number'?a:0),vb=b&&b[S.cur]!=null?+b[S.cur]:(typeof b==='number'?b:0),mx=Math.max(Math.abs(va),Math.abs(vb))||1;
  function bar(lab,v,c,cls,o){return '<div class="kb'+(cls||'')+'"><div class="kbh"><span class="kbl">'+lab+'</span><b'+(v<0?' class="negv"':'')+'>'+fmt(o)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,v)/mx*100).toFixed(1)+'%;background:'+(v<0?'var(--bad)':c)+'"></i></span></div>'}
  return '<div class="card rk"><div class="kl">'+l+'</div><div class="kv'+(va<0?' negv':'')+'">'+fmt(a)+'</div><div class="kbs">'+bar('За період',va,col,'',a)+bar('Із запуску',vb,'var(--c-prev)',' prev',b)+'</div>'+(sub?'<div class="ks">'+sub+'</div>':'')+'</div>'}
var CR_STEP=[['ctr','Клікають'],['hookRate','Зупиняються (3 с)'],['holdRate','Додивляються'],['cartRate','Кладуть у кошик'],['checkoutRate','Починають оформлення'],['purchaseRate','Купують']];
function cardCre2(key){var r=gRangeFor('cg'),X=CR2[cr2Key(r)],back='<div><button class="back" data-go="tab=cre">← До креативів</button></div>';
  if(!X){cr2Load(r);return back+'<div class="card"><div class="mut">Завантаження…</div></div>'}
  if(X.err)return back+'<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  var c=(X.creatives||[]).filter(function(z){return z.key===key})[0];if(!c)return back+'<div class="card"><div class="mut">За цей період креативу немає.</div></div>';
  var P=c.period||{},T=c.total||{},A=c.analysis||{},AT=A.total||{};
  var h=back+'<div style="margin:4px 0 14px"><h1 style="font-size:24px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">'+esc(crName(c))+(c.platform?'<span class="crpl">'+esc(c.platform)+'</span>':'')+stPill(c.status)+(A.stateUa?'<span class="pill na">'+esc(A.stateUa)+'</span>':'')+'</h1><div class="sub">'+esc(c.product||'товар не визначено')+' · '+esc(c.platform)+' · покази '+dmy(c.firstDay)+' – '+dmy(c.lastDay)+(c.price&&c.price[S.cur]!=null?' · ціна '+mv(c.price)+' з ПДВ':'')+'</div></div>';
  h+=gBar();
  h+='<div class="grid rks g3">'+crTile('Витрачено',P.spend,T.spend,'#ef4444','замовлень: '+nn(P.orders)+' за період · '+nn(T.orders)+' із запуску')+
    crTile('Продано з реклами',P.sales,T.sales,'#4f8f8f','на 1 '+unit()+' реклами: '+rz(P.roas)+' за період · '+rz(T.roas)+' із запуску')+
    crTile('Валовий після реклами',P.profit,T.profit,'#7fa650','продажі мінус собівартість і реклама')+'</div>';
  // де втрачаємо: кроки воронки проти середнього по кабінету
  var va=AT.vsAvg||{},st=CR_STEP.filter(function(s){return va[s[0]]!=null}),lk='<div class="mut">Замало даних, щоб порівнювати із середнім.</div>';
  if(st.length){var mx=Math.max(2,Math.max.apply(null,st.map(function(s){return +va[s[0]]})));
    lk='<div class="kbs crv">'+st.map(function(s){var v=+va[s[0]],w=s[0]===AT.weakStep||(AT.weakStepUa&&s[1].toLowerCase().indexOf(AT.weakStepUa)>=0);
      return '<div class="kb"><div class="kbh"><span class="kbl">'+s[1]+(w?' <span class="pill down">слабка ланка</span>':'')+'</span><b>×'+nf(v,2)+'</b></div><span class="kbt crvt"><i style="width:'+Math.max(1.5,v/mx*100).toFixed(1)+'%;background:'+(v>=1?'#7fa650':'#ef4444')+'"></i><em style="left:'+(1/mx*100).toFixed(1)+'%"></em></span></div>'}).join('')+'</div>'}
  h+='<div class="row">'+card('Де втрачаємо покупців','Із запуску, проти середнього по всіх роликах (риска = як у середньому)',lk)+card('Воронка із запуску','Від показу до замовлення',crFunnel(T))+'</div>';
  if(c.ads&&c.ads.length)h+='<div style="height:16px"></div>'+card('Оголошення','',c.ads.map(function(a){return '<div class="cra"><div><b>'+esc(a.name)+'</b><span class="mut">'+esc(a.campaign||'')+(a.country?' · '+esc(a.country):'')+'</span></div>'+stPill(a.status)+'</div>'}).join(''));
  return h}

/* ABC: стрілка «цього місяця вище / нижче» біля зони за вибраний закритий період (правила тривог 09.12) */
var ABCCUR=null;
function abcCur(all,RW,p){ABCCUR=null;var cm=curM();if(p===cm)return;
  var pa=ueAgg(RW,[cm],'sku'),L=all.map(function(o){var x=pa[o.k];return {k:o.k,e:x?Math.max(0,+x.earn_pln||0):0,sold:!!x}});
  var t=L.reduce(function(s,o){return s+o.e},0);if(!(t>0))return;L.sort(function(a,b){return b.e-a.e});var c=0,Z={};
  L.forEach(function(o){var sh=c/t*100;Z[o.k]=(!o.sold||o.e<=0)?'C':sh<70?'A':sh<90?'B':'C';c+=o.e});ABCCUR=Z}
function abcArr(o){if(!ABCCUR||S.tab!=='abc'||!o.z)return '';var z=ABCCUR[o.k];if(!z||z===o.z)return '';var up=z<o.z;
  return ' <span class="abar '+(up?'abu':'abd')+'"'+tipAttr('Цей місяць',[['Зона за вибраний період',o.z,''],['Зона цього місяця',z,'']])+'>'+'<i class="abat"></i>цього місяця '+z+'</span>'}
/* ---------- Тривоги: дані бота тривог (tablo_alerts, Архітектор 2, 09.12) ---------- */
var AL3=null,AL3busy=0,AL3err=0;
function al3Load(){if(AL3||AL3busy||AL3err||!window.__tabloAlertsBot)return;AL3busy=1;window.__tabloAlertsBot().then(function(b){AL3=b;AL3busy=0;render()}).catch(function(){AL3busy=0;AL3err=1;render()})}
function alrN(){if(window.__tabloAlertsBot){al3Load();return AL3?(AL3.rules||[]).filter(function(r){return r.active>0}).length:0}return alrGroups().length}
var AL3GO={'Скоро закінчиться':'tab=soon','Надлишок':'tab=surplus','ABC':'tab=abc&gp=q3','Продажі':'tab=sales','Тривоги реклами':'tab=adal','Юніт-економіка':'tab=goods','Доставка':'tab=deliv','Європа':'tab=europe'};
function al3Row(a){var f=a.facts||{},r=a.rule_code,x='',v='',vs='',go=null,g='';
  function w(o){return o&&o.from?gSpan(o):''}
  if(r==='stock_ends'){x='залишок '+num(f.stock)+' шт · за 30 днів продано '+num(f.sold30)+' шт · '+(f.next_arrival_date?'поставка '+dmy(f.next_arrival_date):'поставки немає');
    if(f.lost_margin_until_arrival_pln_estimate>0){v='≈ '+zl(f.lost_margin_until_arrival_pln_estimate);vs='втратимо до приходу (оцінка)'}else{v=dm(f.ends_on);vs='закінчиться'}go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='price_raise'){x='залишок '+num(f.stock)+' шт · вистачить на '+plN(+f.days_of_stock||0,['день','дні','днів'])+(f.ends_on?' (до '+dm(f.ends_on)+')':'')+' · '+(f.next_arrival_date&&!f.no_incoming?'поставка '+dmy(f.next_arrival_date):'поставки немає')+(f.margin_per_unit_pln!=null?' · маржа штуки '+nf(f.margin_per_unit_pln,0)+' zł':'');
    v=plN(+f.days_at_zero_until_supply||0,['день','дні','днів']);vs='без товару до приходу';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='stock_surplus'){x='залишок '+num(f.stock)+' шт'+(f.incoming_units?' + '+num(f.incoming_units)+' в дорозі':'')+' · вистачить на '+(f.days_of_stock?num(f.days_of_stock)+' днів':'дуже довго')+' · за 90 днів продано '+num(f.sold90)+' шт';v=zl(f.surplus_value_pln);vs='зайвого в запасі';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='sales_falling'){x='за 30 днів '+num(f.units_window)+' шт, раніше в середньому '+nf(f.avg_month_base||0,1)+' шт на місяць';v='−'+nf((1-(+f.ratio||0))*100,0)+' %';vs='темп продажів';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='ad_no_sales'||r==='ad_expensive'){x=(f.channel||'')+(f.product?' · '+f.product:'')+(f.window?' · '+w(f.window):'')+(r==='ad_expensive'?(f.roas!=null?' · ROAS '+nf(f.roas,2):f.ad_share_pct!=null?' · реклама '+nf(f.ad_share_pct,0)+' % продажів':''):'');
    v=zl(f.spend_pln);vs=r==='ad_no_sales'?'витрачено без продажу':'витрачено, продано на '+zl(f.sales_pln);go=f.creative_code?'card=c:'+f.creative_code:'tab=adal';g=f.creative_code?'Картка креативу':'Тривоги реклами'}
  else if(r==='ad_budget'){var b=f.budget||{};x=(f.channel||'')+(b.limit_pct!=null?' · ліміт '+nf(b.limit_pct,0)+' % продажів':'');v=b.spend_pln!=null?zl(b.spend_pln):'';vs='витрачено з 1-го числа';go='tab=adal';g='Тривоги реклами'}
  else if(r==='earn_minus'){x=num(f.units_full)+' шт · продаж '+zl(f.sale_net_full_pln)+' без ПДВ';v=zl(f.earn_full_pln);vs='заробіток за 3 місяці';go='tab=goods';g='Юніт-економіка'}
  else if(r==='delivery_anomaly'){x=dmy(f.order_date)+' · '+(f.delivery_method||'')+' · '+(f.country||'')+' · '+(f.weight_kg!=null?nf(f.weight_kg,1)+' кг':f.weight_group||'');v=nf(f.charge_net_pln,2)+' zł';vs='звичайно '+nf(f.median_pln,2)+' zł · ×'+nf(f.ratio,2);go='tab=deliv';g='Доставка'}
  else if(r==='order_not_shipped'||r==='order_unconfirmed_live'){x=dmy(f.order_date)+' · '+(f.channel_name||f.channel||'')+' · '+(CCN[f.country]||f.country||'')+(f.status_name?' · статус «'+f.status_name+'»':'')+(f.payment_done?' · оплачено':'')+(f.items||f.skus?' · '+(f.items||f.skus):'');v=plN(f.days_waiting||0,['день','дні','днів']);vs=r==='order_not_shipped'?'чекає відправки':'не підтверджено в каналі';go='tab=deliv';g='Доставка'}
  else if(r==='box_check'){var al=f.allegro||{},si=f.site||{},b=f.box||{};x=(al.hit?'Allegro: доплата в '+num(al.surcharged_orders)+' із '+num(al.orders)+' замовлень':'')+(si.hit?(al.hit?' · ':'')+'сайт: '+num(si.over_parcels)+' із '+num(si.parcels)+' посилок дорожче тарифу':'')+(b.length_cm?' · коробка '+[b.length_cm,b.width_cm,b.height_cm].join('×')+' см, '+nf(b.weight_kg||0,1)+' кг':'');v=zl(f.extra_paid_pln);vs='доплатили за коробку';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='box_missing'){x=f.problem||f.reason||'немає габаритів коробки або не влазить у тариф';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='delivery_eu'){x=num(f.delivery_known_orders)+' замовлень із відомою доставкою · поріг '+nf(f.threshold_pct,0)+' %';v=nf(f.delivery_share_pct,0)+' %';vs='доставка від продажу';go='tab=europe';g='Європа'}
  var when=a.closed_at?'закрилось '+dm(a.closed_at)+' · трималось '+plN(a.days_burning||1,['день','дні','днів']):'з '+dm(a.first_seen)+' · '+(a.level==='горить'?'горить ':'триває ')+plN(a.days_burning||1,['день','дні','днів'])+(a.pending_close?' · умови вже немає, знімається':'');
  return '<div class="alr"'+(go?' data-go="'+go+'"':'')+'><div class="alx"><b><span class="atp'+(a.closed_at?' cls':a.level==='горить'?' hot':'')+'">'+(a.closed_at?'Закрилась':a.level==='горить'?'Горить':'Увага')+'</span> '+esc(a.object_name)+(/^ad_/.test(r)&&(f.channel||f.platform)&&String(a.object_name).indexOf(f.channel||f.platform)<0?' <span class="crpl">'+esc(f.channel||f.platform)+'</span>':'')+'</b><span>'+esc(x)+'</span><span class="alw">'+esc(when)+'</span></div><div class="alm">'+esc(v)+'<small>'+esc(vs)+'</small></div>'+(g?'<span class="alg">'+g+' →</span>':'')+'</div>'}
function al3Stones(R){var A=(AL3.abc||{}),f=((AL3.active||[]).filter(function(a){return a.rule_code==='abc_stones'})[0]||{}).facts||A,L=f.stones||(A.items||[]).filter(function(x){return x.zone==='C'&&!x.excluded}),ex=f.excluded||(A.items||[]).filter(function(x){return x.excluded});
  var h='<div class="mut" style="margin-bottom:6px">'+num(f.c_count)+' із '+num(f.counted)+' товарів у зоні C за '+(f.period?gSpan(f.period):'3 закриті місяці')+'. Увага, коли більше '+num(f.warn_share_pct||20)+' %, горить, коли більше '+num(f.fire_share_pct||35)+' %.</div><div class="alst">';
  h+=L.map(function(o){var tr=o.trend==='вище'?' <span class="abar abu"><i class="abat"></i>цього місяця '+o.zone_now+'</span>':o.trend==='нижче'?' <span class="abar abd"><i class="abat"></i>цього місяця '+o.zone_now+'</span>':'';
    return '<div class="alr" data-go="card=p:'+esc(o.sku)+'"><div class="alx"><b>'+esc(o.name)+tr+'</b><span>'+num(o.units)+' шт за 3 місяці · цього місяця '+num(o.units_now)+' шт</span></div><div class="alm">'+zl(o.earn_pln)+'<small>заробіток за 3 місяці</small></div><span class="alg">Картка товару →</span></div>'}).join('')+'</div>';
  if(ex.length)h+='<div class="mut" style="margin-top:10px">Не рахуємо, бо товару більшу частину часу не було на складі: '+ex.map(function(o){return esc(o.name)}).join(', ')+'.</div>';
  return h}
function pageAlr3(){if(!window.__tabloAlertsBot)return pageAlr2();al3Load();
  if(!AL3)return '<div class="card"><div class="mut">'+(AL3err?'Не вдалося отримати тривоги. Оновіть сторінку за хвилину.':'Завантаження тривог…')+'</div></div>';
  var R=(AL3.rules||[]).filter(function(r){return r.enabled!==false}),on=R.filter(function(r){return r.active>0}),off=R.filter(function(r){return !(r.active>0)}),A=AL3.active||[],sel=null;
  if(S.alo&&!on.some(function(r){return r.rule_code===S.alo}))S.alo=null;if(!S.alo&&on.length)S.alo=on[0].rule_code;
  var h='';
  if(!on.length)h+='<div class="card"><div class="mut">Усе спокійно: сьогодні тривог немає.</div></div>';
  else h+='<div class="atl a3">'+on.map(function(r){var open=S.alo===r.rule_code;if(open)sel=r;var st=r.rule_code==='abc_stones';
    var big=st?nf((AL3.abc||{}).c_share_pct||0,0)+' %':num(r.active),sub=st?'товарів у зоні C':(r.fire?num(r.fire)+' горить':'')+(r.fire&&r.warn?' · ':'')+(r.warn?num(r.warn)+' увага':'');
    return '<div class="card atile'+(open?' on':'')+'" data-set="alo='+r.rule_code+'"><div class="atk"><span class="atp'+(r.fire?' hot':'')+'">'+(r.fire?'Горить':'Увага')+'</span>'+esc(r.title)+'</div><div class="atb">'+big+'</div><div class="ats">'+esc(sub)+'</div></div>'}).join('')+'</div>';
  if(sel){var L=A.filter(function(a){return a.rule_code===sel.rule_code}).sort(function(a,b){return (a.level==='горить'?0:1)-(b.level==='горить'?0:1)||(b.days_burning||0)-(a.days_burning||0)});
    var lk=AL3GO[sel.link_section];
    h+='<div class="card alin2" id="alin"><h3>'+esc(sel.title)+(lk?' <a class="all3" data-go="'+lk+'">'+esc(sel.link_section)+' →</a>':'')+'</h3><div class="desc">'+esc(sel.description||'')+'</div>'+(sel.rule_code==='abc_stones'?al3Stones():'<div class="alst">'+L.map(al3Row).join('')+'</div>')+'</div>'}
  var C=AL3.closed||[];
  h+=card('Закрилось за 7 днів','Тривоги, які зникли самі, бо зникла причина',C.length?'<div class="alst">'+C.map(al3Row).join('')+'</div>':'<div class="mut">За останні 7 днів жодна тривога не закрилась.</div>');
  var lc=(AL3.meta||{}).last_check;
  h+='<div class="mut al3f">'+(off.length?'Без тривог: '+off.map(function(r){return esc(r.title)}).join(', ')+'. ':'')+(lc?'Перевірка '+dmy(lc.day)+': нових '+num(lc['new'])+', знято '+num(lc.closed)+'. Бот перевіряє щодня близько 07:00.':'')+'</div>';
  return h}
/* ---------- Статистика використання: один запис на відкриття розділу (без фільтрів і періодів) ---------- */
var USEC={alr:'тривоги',sales:'продажі',cre:'креативи',funnel:'воронка',soc:'соцмережі',adal:'реклама-де-горить',abc:'abc',stock:'замовлення-зараз',soon:'скоро-закінчиться',surplus:'надлишок',goods:'юніт-економіка',price:'ціни',whatif:'симулятор-ціни',cost:'собівартість',deliv:'доставка',thr:'тест-порогу',ret:'повернення',europe:'європа',people:'люди-і-доступи',calc:'калькулятор',order:'замовлення-товару',acts:'права-на-дії',cab:'кабінет',cabd:'кабінет-що-показувати',cabp:'кабінет-сповіщення',cabv:'кабінет-вигляд',admin:'адмін-панель',ajr:'адмін-журнал',aint:'адмін-інтеграції',abot:'адмін-боти',adoc:'адмін-скіли'};
var USE_LAST=null;
function useTrack(){if(!window.__tabloUsage)return;
  if(USE_LAST===null){window.__tabloUsage('вхід',null);USE_LAST=''}
  var c=S.card||'',sec,det={tab:S.tab};
  if(c){sec=c.indexOf('c:')===0?'картка-креативу':c.indexOf('p:')===0?'картка-товару':'картка';det.card=c}
  else sec=USEC[S.tab]||(/^c(bat|wac|sku|ord|sup)$/.test(S.tab)?'калькулятор':S.tab);
  var k=sec+'|'+(c||S.tab);if(k===USE_LAST)return;USE_LAST=k;window.__tabloUsage(sec,det)}
var _novaPre=novaPre;novaPre=function(){_novaPre();try{useTrack()}catch(e){}};
/* ---------- Тривоги кучками: «Головне сьогодні», 5 груп, гроші під загрозою (Ігор 09.12 21:26) ---------- */
var ALG=[['tov','Товар'],['sal','Продажі'],['adv','Реклама'],['unit','Заробіток'],['dlv','Доставка']];
var ALKIND={stock_ends:'недоотримуємо',stock_surplus:'заморожено в запасі',sales_falling:'недоотримуємо',ad_no_sales:'витрачено зайве',ad_expensive:'витрачено зайве',ad_budget:'витрачено зайве',earn_minus:'втрачаємо',delivery_anomaly:'переплата',delivery_eu:'переплата',box_check:'доплата за коробку'};
function alMoney(a){var f=a.facts||{},r=a.rule_code,m=null;
  if(f.money_pln!=null)return {v:+f.money_pln,k:(f.money_kind||ALKIND[r]||'')+(f.money_period?' · '+f.money_period:'')+(f.money_is_estimate?' · оцінка':'')};
  if(r==='stock_ends')m=+f.lost_margin_until_arrival_pln_estimate||null;
  else if(r==='stock_surplus')m=+f.surplus_value_pln||null;
  else if(r==='ad_no_sales')m=+f.spend_pln||null;
  else if(r==='ad_expensive'){var s=+f.spend_pln||0,sl=+f.sales_pln||0;m=f.platform==='allegro'||f.channel==='Allegro'?s-0.10*sl:s-sl/3;if(!(m>0))m=null}
  else if(r==='earn_minus')m=f.earn_full_pln<0?-f.earn_full_pln:null;
  else if(r==='delivery_anomaly')m=f.charge_net_pln!=null&&f.median_pln!=null?Math.max(0,f.charge_net_pln-f.median_pln):null;
  else if(r==='box_check')m=+f.extra_paid_pln||null;
  else if(r==='delivery_eu')m=f.delivery_known_pln!=null?Math.max(0,f.delivery_known_pln-(+f.threshold_pct||30)/100*(+f.sales_net_known_pln||0)):null;
  return m==null?null:{v:m,k:ALKIND[r]||''}}
function alThreat(a){var x=alMoney(a);return x&&a.rule_code!=='stock_surplus'?x.v:0}
/* сума без подвійного рахунку: один товар у кількох правилах рахуємо раз, найбільшою сумою (критик 12.12) */
function alSum(L){var o={},t=0;L.forEach(function(a){var v=alThreat(a);if(!(v>0))return;var k=(a.facts&&a.facts.sku)||a.object_key||a.object_name;if(!(k in o)||v>o[k])o[k]=v});for(var k in o)t+=o[k];return t}
function alSort(a,b){var la=a.level==='горить'?0:1,lb=b.level==='горить'?0:1;if(la!==lb)return la-lb;var ma=alMoney(a),mb=alMoney(b);return ((mb&&mb.v)||0)-((ma&&ma.v)||0)||(b.days_burning||0)-(a.days_burning||0)}
function al4Row(a){var h=al3Row(a),m=alMoney(a);if(!m||!(m.v>0))return h;
  var r=a.rule_code;if(!(a.facts&&a.facts.money_pln!=null)&&(r==='stock_ends'||r==='stock_surplus'||r==='ad_no_sales'))return h;
  return h.replace(/<div class="alm">[\s\S]*?<\/small><\/div>/,'<div class="alm">'+(r==='delivery_anomaly'?nf(m.v,2)+' zł':zl(m.v))+'<small>'+esc(m.k)+'</small></div>')}
function fmtM(v){return v>=1000?zl(v):nf(v,v<100?2:0)+' zł'}
function pageAlr4(){if(!window.__tabloAlertsBot)return pageAlr2();al3Load();
  if(!AL3)return '<div class="card"><div class="mut">'+(AL3err?'Не вдалося отримати тривоги. Оновіть сторінку за хвилину.':'Завантаження тривог…')+'</div></div>';
  var R=(AL3.rules||[]).filter(function(r){return r.enabled!==false}),A=AL3.active||[],RB={};R.forEach(function(r){RB[r.rule_code]=r});
  var G=ALG.map(function(g){var rs=R.filter(function(r){return r.group===g[1]}),L=A.filter(function(a){return RB[a.rule_code]&&RB[a.rule_code].group===g[1]});
    var m=alSum(L);return {c:g[0],t:g[1],rs:rs,L:L,fire:L.filter(function(a){return a.level==='горить'}).length,money:m}});
  var on=G.filter(function(g){return g.L.length}).sort(function(a,b){return (b.fire-a.fire)||(b.money-a.money)}),off=G.filter(function(g){return !g.L.length});
  var h='';
  // головне сьогодні
  var top=A.filter(function(a){return a.level==='горить'&&a.rule_code!=='abc_stones'}).sort(alSort).slice(0,5);
  if(top.length){var tm=alSum(top);
    h+='<div class="card alin2 altop"><h3>Головне сьогодні'+(tm>0?' <span class="mut altm">під загрозою '+zl(tm)+'</span>':'')+'</h3><div class="desc">Тривоги «Горить», найдорожчі першими</div><div class="alst">'+top.map(al4Row).join('')+'</div></div>'}
  if(!on.length)return h+'<div class="card"><div class="mut">Усе спокійно: сьогодні тривог немає.</div></div>';
  if(S.alo&&!on.some(function(g){return g.c===S.alo}))S.alo=null;if(!S.alo)S.alo=on[0].c;var sel=null;
  h+='<div class="atl a3">'+on.map(function(g){var open=S.alo===g.c;if(open)sel=g;var w=g.L.length-g.fire;
    return '<div class="card atile'+(open?' on':'')+'" data-set="alo='+g.c+'"><div class="atk"><span class="atp'+(g.fire?' hot':'')+'">'+(g.fire?'Горить':'Увага')+'</span>'+esc(g.t)+'</div><div class="atb">'+(g.money>0?zl(g.money):num(g.L.length))+'</div><div class="ats">'+(g.money>0?'під загрозою · ':'')+(g.fire?num(g.fire)+' горить':'')+(g.fire&&w?' · ':'')+(w?num(w)+' увага':'')+'</div></div>'}).join('')+'</div>';
  if(sel){var b='';sel.rs.filter(function(r){return r.active>0}).sort(function(a,b){return (b.fire-a.fire)}).forEach(function(r){
      var L=A.filter(function(a){return a.rule_code===r.rule_code}).sort(alSort),all=S.alx===r.rule_code,rm=0;L.forEach(function(a){var x=alMoney(a);if(x)rm+=x.v});
      var lk=AL3GO[r.link_section],st=r.rule_code==='abc_stones';
      b+='<div class="alrh"><b>'+esc(r.title)+'</b> <span class="mut">· '+(st?nf((AL3.abc||{}).c_share_pct||0,0)+' % товарів у зоні C':plN(L.length,['тривога','тривоги','тривог'])+(rm>0?' · '+zl(rm)+' '+(ALKIND[r.rule_code]||'')+(((L[0]||{}).facts||{}).money_period&&L[0].facts.money_period!=='ця посилка'?' '+L[0].facts.money_period:''):''))+'</span>'+(lk?'<a class="all3" data-go="'+lk+'">'+esc(r.link_section)+' →</a>':'')+'</div>';
      if(st){b+=al3Stones();return}
      b+='<div class="alst">'+(all?L:L.slice(0,5)).map(al4Row).join('')+'</div>';
      if(L.length>5)b+='<button type="button" class="almore" data-set="alx='+(all?'':r.rule_code)+'">'+(all?'Згорнути':'Ще '+(L.length-5))+'</button>'});
    h+='<div class="card alin2" id="alin"><h3>'+esc(sel.t)+'</h3>'+b+'</div>'}
  var C=AL3.closed||[];
  h+=card('Закрилось за 7 днів','Тривоги, які зникли самі, бо зникла причина',C.length?'<div class="alst">'+C.sort(alSort).map(al4Row).join('')+'</div>':'<div class="mut">За останні 7 днів жодна тривога не закрилась.</div>');
  var lc=(AL3.meta||{}).last_check,offR=R.filter(function(r){return !(r.active>0)});
  h+='<div class="mut al3f">'+(off.length?'Без тривог: '+off.map(function(g){return g.t}).join(', ')+'. ':'')+(offR.length?'Правила без тривог: '+offR.map(function(r){return esc(r.title)}).join(', ')+'. ':'')+(lc?'Перевірка '+dmy(lc.day)+': нових '+num(lc['new'])+', знято '+num(lc.closed)+'. Бот перевіряє щодня близько 07:00. Суми під загрозою — оцінка, строки в правил різні (до приходу, за 30 днів, за вікно реклами), тож це не втрата за місяць; запас у надлишку в суму не входить.':'')+'</div>';
  return h}
/* ---------- Соцмережі: пости Instagram (частина instagram у tablo_social, з 10.12) ---------- */
function igBlock(B){var I=B&&B.instagram;if(!I||!I.account)return '';var A=I.account,TP=I.totals_period||{},TA=I.totals_all||{},inP=(TP.posts||0)>0;
  var PS=(I.posts||[]).filter(function(p){return inP?p.in_period:true}).sort(function(a,b){return (b.reach||0)-(a.reach||0)});
  var days=I.last_post_day?Math.round((new Date(A.snapshot+'T00:00:00')-new Date(I.last_post_day+'T00:00:00'))/864e5):null;
  function tile(l,v,s,warn){return '<div class="card rk"><div class="kl">'+l+'</div><div class="kv">'+v+'</div><div class="ks'+(warn?' igw':'')+'">'+s+'</div></div>'}
  var fd=A.followers_7d_ago!=null?(A.followers-A.followers_7d_ago):null;
  var h='<div class="h2" style="margin:26px 0 12px">Instagram · @'+esc(A.username)+'</div><div class="grid rks g3">'+
    tile('Підписники',num(A.followers),fd!=null?(fd>=0?'+':'')+num(fd)+' за 7 днів':'приріст за 7 днів буде з '+dm(addDays(I.snapshots_from||A.snapshot,7)))+
    tile('Постів за період',num(TP.posts||0),I.last_post_day?'останній пост '+dmy(I.last_post_day)+(days!=null?' · '+plN(days,['день','дні','днів'])+' тому':''):'постів немає',days!=null&&days>14)+
    tile(inP?'Охоплення постів за період':'Охоплення постів за весь час',num(inP?TP.reach_sum:TA.reach_sum),(inP?num(TP.total_interactions):num(TA.total_interactions))+' реакцій · '+num(inP?TP.posts:TA.posts)+' постів')+'</div>';
  var K=I.by_kind||[],mr=Math.max.apply(null,K.map(function(k){return k.reach_avg||0}).concat([1])),mi=Math.max.apply(null,K.map(function(k){return k.interactions_per_reach_pct||0}).concat([1]));
  var kb='<div class="socp">'+K.map(function(k){return '<div style="display:grid;gap:8px"><div style="font-weight:700">'+esc(k.kind)+' <span class="mut" style="font-weight:400">· '+plN(k.posts,['пост','пости','постів'])+'</span></div>'+
    '<div class="kb"><div class="kbh"><span class="kbl">Середнє охоплення поста</span><b>'+num(k.reach_avg)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(k.reach_avg||0)/mr*100).toFixed(1)+'%;background:var(--c-sales)"></i></span></div>'+
    '<div class="kb"><div class="kbh"><span class="kbl">Реакцій на 100 охоплених</span><b>'+nf(k.interactions_per_reach_pct||0,1)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(k.interactions_per_reach_pct||0)/mi*100).toFixed(1)+'%;background:var(--c-profit)"></i></span></div></div>'}).join('<div style="height:6px"></div>')+'</div>';
  var all=S.igall,L=all?PS:PS.slice(0,5),mx=Math.max.apply(null,PS.map(function(p){return p.reach||0}).concat([1]));
  var pl='<div class="alst">'+L.map(function(p){return '<div class="kb igp"><div class="kbh"><span class="kbl"><span class="igk">'+esc(p.kind)+'</span> '+dmy(p.posted_day)+' · '+esc(p.caption_short||'')+'</span><b>'+num(p.reach)+' <span class="mut" style="font-weight:400">охопл. · '+num(p.total_interactions)+' реакц.</span><a class="iga" href="'+esc(p.permalink)+'" target="_blank" rel="noopener" title="Відкрити в Instagram">↗</a></b></div><span class="kbt"><i style="width:'+Math.max(1.5,(p.reach||0)/mx*100).toFixed(1)+'%;background:var(--c-sales)"></i></span></div>'}).join('')+'</div>'+
    (PS.length>5?'<button type="button" class="almore" data-set="igall='+(all?'':'1')+'">'+(all?'Згорнути':'Показати ще '+(PS.length-5))+'</button>':'');
  h+='<div class="row">'+card('Що заходить краще','За типом поста, усі пости',kb)+card(inP?'Пости за період':'Пости за весь час',inP?'За охопленням':'За період постів не було, тому всі пости за охопленням',PS.length?pl:'<div class="mut">Постів немає.</div>')+'</div>';
  if((I.notes||[]).length)h+='<div class="mut al3f">'+I.notes.map(esc).join(' ')+'</div>';
  return h}
var _pageSocial=pageSocial;pageSocial=function(){var h=_pageSocial();try{h+=igBlock(SOC[S.sp])}catch(e){}return h};
/* ---------- Доставка: рахунок складу проти тарифу, DPD чи DHL, скільки коштує доставка товару в країну (tablo_delivery_tariff, 10.12) ---------- */
var DT=null,DTbusy=0,DTerr=0;
function dtLoad(){if(DT||DTbusy||DTerr||!window.__tabloDelivTariff)return;DTbusy=1;window.__tabloDelivTariff().then(function(b){DT=b;DTbusy=0;render()}).catch(function(){DTbusy=0;DTerr=1;render()})}
var CCN={PL:'Польща',DE:'Німеччина',AT:'Австрія',NL:'Нідерланди',BE:'Бельгія',CZ:'Чехія',SK:'Словаччина',HU:'Угорщина',ES:'Іспанія',FR:'Франція',IT:'Італія',LT:'Литва',EE:'Естонія',LV:'Латвія',RO:'Румунія'};
function z2(v){return v==null?'—':nf(v,2)+' zł'}
function dtBar(l,v,mx,c,r){return '<div class="kb"><div class="kbh"><span class="kbl">'+l+'</span><b>'+(r||z2(v))+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(v||0)/mx*100).toFixed(1)+'%;background:'+c+'"></i></span></div>'}
function pageDeliv2(){var thr='<button class="card thrl" data-go="tab=thr"><span>Тест порогу 300 zł</span><span class="mut">безкоштовна доставка від 300 zł, сайт, Польща · 09.12 – 05.01 →</span></button>';
  if(!window.__tabloDelivTariff)return thr;dtLoad();
  if(!DT)return '<div class="card"><div class="mut">'+(DTerr?'Не вдалося отримати дані доставки. Оновіть сторінку за хвилину.':'Завантаження даних…')+'</div></div><div style="height:16px"></div>'+thr;
  var C=DT.check||{},T=C.totals||{},M=(DT.cheaper||{}).months||[],F=DT.forecast||{},meta=DT.meta||{},th=meta.thresholds||{};
  var sv=M.reduce(function(s,m){return s+Math.max(0,(+m.fact_pln||0)-(+m.best_pln||0))},0),fb=M.reduce(function(s,m){return s+(+m.fact_pln||0)},0);
  var mx1=Math.max(+T.fact_pln||0,+T.tariff_pln||0,1);
  var h='<div class="grid rks g3">'+
    '<div class="card rk"><div class="kl">Рахунок складу за доставку сайту</div><div class="kv">'+zl(T.fact_pln)+'</div><div class="kbs">'+dtBar('Рахунок складу',+T.fact_pln,mx1,'var(--c-sales)',zl(T.fact_pln))+dtBar('За тарифом',+T.tariff_pln,mx1,'var(--c-prev)',zl(T.tariff_pln))+'</div><div class="ks">'+plN(T.orders||0,['посилка','посилки','посилок'])+' сайту'+dtSpan(meta)+((C.orders||[]).some(function(o){return o.tariff_later})?'<br>тариф діє з '+dtFrom(meta)+', тож для старших посилок це орієнтир':'')+'</div></div>'+
    '<div class="card rk"><div class="kl">Дорожче за тариф</div><div class="kv">'+zl(T.over_pln)+'</div><div class="ks">'+plN(T.over_orders||0,['посилка','посилки','посилок'])+' дорожче тарифу більш ніж на '+nf(((th.over_ratio||1.15)-1)*100,0)+' %</div></div>'+
    '<div class="card rk"><div class="kl">Зекономили б з дешевшим перевізником</div><div class="kv">'+zl(sv)+'</div><div class="ks">'+(fb?nf(sv/fb*100,0)+' % від рахунку складу':'')+' · DPD чи DHL за тарифом</div></div></div>';
  // посилки дорожчі за тариф
  var O=(C.orders||[]).filter(function(o){return o.over}).sort(function(a,b){return (b.diff_pln||0)-(a.diff_pln||0)});
  var ol=O.length?'<div class="alst">'+O.map(function(o){var mx=Math.max(+o.fact_pln||0,+o.tariff_pln||0,1);return '<div class="dto"><div class="dtoh"><b>'+esc(pname(String(o.skus||'').split(',')[0])||o.items)+'</b><span class="mut">'+dmy(o.order_date)+' · '+esc(CCN[o.country]||o.country)+' · '+esc(o.carrier_label||'')+' · замовлення '+esc(o.shop_order_id||o.order_id)+'</span></div>'+dtBar('Рахунок складу',+o.fact_pln,mx,'var(--bad)')+dtBar('За тарифом',+o.tariff_pln,mx,'var(--c-prev)')+'</div>'}).join('')+'</div>':'<div class="mut">Усі посилки в межах тарифу.</div>';
  // DPD чи DHL
  var mx2=Math.max.apply(null,M.map(function(m){return Math.max(+m.fact_pln||0,+m.all_dpd_pln||0,+m.all_dhl_pln||0)}).concat([1]));
  var ml='<div class="socp">'+M.map(function(m){return '<div style="display:grid;gap:8px"><div style="font-weight:700">'+cap(mName(m.month))+' <span class="mut" style="font-weight:400">· '+plN(m.orders,['посилка','посилки','посилок'])+'</span></div>'+dtBar('Заплатили складу',+m.fact_pln,mx2,'var(--c-sales)')+dtBar('Якби все DPD',+m.all_dpd_pln,mx2,'#c9a27a')+dtBar('Якби все DHL'+(m.dhl_has_estimates?' (частково оцінка)':''),+m.all_dhl_pln,mx2,'#e0b84a')+dtBar('Кожна посилка дешевшим',+m.best_pln,mx2,'var(--c-profit)')+'</div>'}).join('<div style="height:6px"></div>')+'</div>';
  h+='<div class="row">'+card('Посилки дорожчі за тариф','Рахунок складу проти тарифу на той самий товар і країну',ol)+card('DPD чи DHL','Скільки заплатили б за ті самі посилки',ml)+'</div>';
  // скільки коштує доставка товару в країну
  var cs=F.countries||['PL'];if(!S.dtc||cs.indexOf(S.dtc)<0)S.dtc=cs.indexOf('DE')>=0?'DE':cs[0];
  var R=(F.rows||[]).filter(function(r){return r.country===S.dtc}).sort(function(a,b){return (b.share_of_price_pct||0)-(a.share_of_price_pct||0)});
  var lim=+(DT.europe_threshold||30),all=S.dtall,L=all?R:R.slice(0,8),mx3=Math.max.apply(null,R.map(function(r){return +r.share_of_price_pct||0}).concat([lim,1]));
  var sel=dd('Країна',CCN[S.dtc]||S.dtc,cs.map(function(c){return {t:CCN[c]||c,on:S.dtc===c,set:'dtc='+c}}));
  var fl='<div class="gbar" style="margin:0 0 12px">'+sel+'</div><div class="alst">'+L.map(function(r){var w=+r.share_of_price_pct||0,bad=w>=lim,cp=r.customer_pays_minus_tariff_pln,prob=r.best_pln==null?(r.dpd_problem||r.dhl_problem||'немає тарифу'):'';
      return '<div class="kb" data-dfs="'+esc(r.sku)+'"><div class="kbh"><span class="kbl">'+esc(pname(r.sku)||r.name)+'</span><b>'+(prob?'<span class="mut" style="font-weight:400">'+esc(prob)+'</span>':z2(r.best_pln)+' <span class="mut" style="font-weight:400">· '+esc(r.best_carrier||'')+(r.best_carrier==='DHL'&&r.dhl_is_estimate?' (оцінка)':'')+' · '+nf(w,0)+' % ціни'+(cp!=null?' · '+(cp<0?'доплачуємо '+z2(-cp):'покупець покриває'):'')+'</span>')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,w/mx3*100).toFixed(1)+'%;background:'+(bad?'var(--bad)':'var(--c-sales)')+'"></i></span></div>'}).join('')+'</div>'+
    (R.length>8?'<button type="button" class="almore" data-set="dtall='+(all?'':'1')+'">'+(all?'Згорнути':'Показати ще '+(R.length-8))+'</button>':'');
  h+=card('Скільки коштує доставка товару','Тариф дешевшого перевізника на одну коробку; смуга — частка від ціни товару на сайті без ПДВ'+(S.dtc!=='PL'?'. Покупець у Європі платить '+nf(th.site_eu_delivery_gross_eur||15.95,2)+' € за доставку':''),fl);
  if((F.no_box||[]).length)h+='<div class="mut al3f">Немає габаритів коробки: '+F.no_box.map(function(x){return esc(pname(x.sku||x)||x.name||x)}).join(', ')+'.</div>';
  h+='<div style="height:16px"></div>'+thr;
  h+='<div class="mut al3f">'+(meta.notes||[]).map(function(t){return esc(dtNote(t))}).join(' ')+'</div>';
  return h}
/* «Мій кабінет»: перший крок — анкета-налаштування (Ігор 10–11.12). Движки, усе вимкнено; групою вмикається вся група.
   Значення в базі: дані «показувати»/«не показувати»; патерн «не показувати»/«показувати»/«показувати й надсилати в Slack». */
var CAB=null,CABbusy=0,CABerr=0,CABans={},CABst='',CABK='';
var CV_ON='показувати',CV_OFF='не показувати',CV_SL='показувати й надсилати в Slack';
function cabLoad(){if(CAB||CABbusy||!window.__tabloCabinetLoad)return;CABbusy=1;window.__tabloCabinetLoad().then(function(b){CAB=b;CABans=Object.assign({},b.answers||{});CABbusy=0;render()}).catch(function(){CABbusy=0;CABerr=1;render()})}
var CAB_INTRO='Уявіть, що всі дані для роботи ви отримуєте лише тут. Увімкніть те, що вам справді потрібно.';
function cabGet(k,f){var a=CABans[k]||'';return f==='slack'?a===CV_SL:(a===CV_ON||a===CV_SL)}
function cabSet(i,f,on){var k=i.item_key,sl=cabGet(k,'slack'),sh=cabGet(k,'show');
  if(f==='slack'){sl=on;if(on)sh=true}else{sh=on;if(!on)sl=false}
  CABans[k]=i.kind==='патерн'?(sl?CV_SL:sh?CV_ON:CV_OFF):(sh?CV_ON:CV_OFF)}
function cabTg(attr,on,lab,tip){return '<label class="tg"'+(tip?' title="'+esc(tip)+'"':'')+'><input type="checkbox" '+attr+(on?' checked':'')+'><i></i><span>'+lab+'</span></label>'}
function cabHint(v){return CAB&&CAB.scale_hints&&CAB.scale_hints[v]||''}
function cabCtl(i){var k=esc(i.item_key);
  if(i.kind==='патерн')return cabTg('data-cbk="'+k+'" data-cbf="show"',cabGet(i.item_key,'show'),'На платформі',cabHint(CV_ON))+cabTg('data-cbk="'+k+'" data-cbf="slack"',cabGet(i.item_key,'slack'),'У Slack',cabHint(CV_SL));
  return cabTg('data-cbk="'+k+'" data-cbf="show"',cabGet(i.item_key,'show'),'Показувати',cabHint(CV_ON))}
function cabRow(i){var k=esc(i.item_key),a=CABans[i.item_key]||'';
  if(i.kind==='вільний рядок')return '<div class="cbr cbf"><div class="cbt"><b>'+esc(i.title)+'</b>'+(i.hint?'<span class="mut">'+esc(i.hint)+'</span>':'')+'</div><textarea data-cabt="'+k+'" maxlength="2000" rows="3" placeholder="Напишіть своїми словами">'+esc(a)+'</textarea></div>';
  return '<div class="cbr"><div class="cbt"><span class="cbtt">'+esc(i.title)+'</span>'+(i.hint?'<span class="mut">'+esc(i.hint)+'</span>':'')+'</div><div class="cbc">'+cabCtl(i)+'</div></div>'}
function cabGrpItems(g,kind){return (CAB.items||[]).filter(function(i){return i.grp===g&&i.kind===kind})}
function cabGrpOn(g,kind,f){var L=cabGrpItems(g,kind);return L.length>0&&L.every(function(i){return cabGet(i.item_key,f)})}
function cabGrpHead(g,kind){var a='data-cbg="'+esc(g)+'" data-cbkind="'+esc(kind)+'"';
  return '<div class="cbg"><span>'+esc(g)+'</span><div class="cbc">'+(kind==='патерн'?cabTg(a+' data-cbf="show"',cabGrpOn(g,kind,'show'),'Уся група')+cabTg(a+' data-cbf="slack"',cabGrpOn(g,kind,'slack'),'Уся група в Slack'):cabTg(a+' data-cbf="show"',cabGrpOn(g,kind,'show'),'Уся група'))+'</div></div>'}
function cabSync(){document.querySelectorAll('input[data-cbk]').forEach(function(x){x.checked=cabGet(x.getAttribute('data-cbk'),x.getAttribute('data-cbf'))});
  document.querySelectorAll('input[data-cbg]').forEach(function(x){x.checked=cabGrpOn(x.getAttribute('data-cbg'),x.getAttribute('data-cbkind'),x.getAttribute('data-cbf'))})}
function pageCab(){cabLoad();if(!CAB)return '<div class="card"><div class="mut">'+(CABerr?'Не вдалося відкрити кабінет. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
  var nm=(CAB.person&&CAB.person.full_name)||'';
  var h='<div class="card cbi"><h3>'+(nm?esc(nm.split(' ')[0])+', ':'')+'це ваш кабінет</h3><div class="cbx">'+((CAB.intro&&CAB.intro.length)?CAB.intro.map(function(t){return '<p>'+esc(t)+'</p>'}).join(''):'<p>'+esc(CAB_INTRO)+'</p>')+'</div><div class="cbnote">Поки це лише збір налаштувань: на вигляд платформи й на Slack вони ще не впливають.</div></div>';
  var L=(CAB.items||[]).filter(function(i){return !CABK||i.kind===CABK||(CABK==='патерн'&&i.kind==='вільний рядок')});if(!L.length)return h+'<div class="card"><div class="mut">Анкета ще готується.</div></div>';
  var blk={'дані':['Дані','Що показувати вам на платформі'],'патерн':['Патерни','Що показувати на платформі, а про що ще й писати в Slack']},cur=null,grp=null,body='';
  L.forEach(function(i){var b=i.kind==='вільний рядок'?cur:i.kind;if(b!==cur&&blk[b]){if(cur)body+='</div>';body+='<div class="card cbk"><h3>'+blk[b][0]+'</h3><div class="desc">'+blk[b][1]+'</div>';cur=b;grp=null}
    if(!cur){body+='<div class="card cbk">';cur='дані'}
    if(i.grp&&i.grp!==grp&&i.kind!=='вільний рядок'){body+=cabGrpHead(i.grp,i.kind);grp=i.grp}
    body+=cabRow(i)});
  if(cur)body+='</div>';
  var done=CAB.answered_at?'Ви вже зберігали '+String(CAB.answered_at).slice(8,10)+'.'+String(CAB.answered_at).slice(5,7)+'. Налаштування можна змінити.':'';
  return h+body+'<div class="cbsv"><button class="cbb" data-cabsave>Зберегти</button><span class="mut" id="cabst">'+(CABst||done)+'</span></div>'}
document.addEventListener('change',function(e){var x=e.target;if(!x||!x.matches||!CAB)return;
  if(x.matches('input[data-cbk]')){var k=x.getAttribute('data-cbk'),it=(CAB.items||[]).filter(function(i){return i.item_key===k})[0];if(it)cabSet(it,x.getAttribute('data-cbf'),x.checked);cabSync();return}
  if(x.matches('input[data-cbg]')){cabGrpItems(x.getAttribute('data-cbg'),x.getAttribute('data-cbkind')).forEach(function(i){cabSet(i,x.getAttribute('data-cbf'),x.checked)});cabSync()}});
document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('[data-cabsave]');if(!s||!window.__tabloCabinetSave||!CAB)return;
  var out={};(CAB.items||[]).forEach(function(i){if(i.kind==='вільний рядок')return;var a=CABans[i.item_key];out[i.item_key]=(a===CV_ON||a===CV_SL)?a:CV_OFF});
  (CAB.items||[]).forEach(function(i){if(i.kind==='вільний рядок')out[i.item_key]=String(CABans[i.item_key]||'')});
  document.querySelectorAll('textarea[data-cabt]').forEach(function(t){out[t.getAttribute('data-cabt')]=t.value.trim()});
  var st=document.getElementById('cabst');s.disabled=true;if(st)st.textContent='Зберігаю…';
  window.__tabloCabinetSave(out).then(function(){CABans=Object.assign(CABans,out);PAT=null;CABst=(CAB&&CAB.thanks)||'Дякуємо за відповіді!';CAB.answered_at=new Date().toISOString();s.disabled=false;if(st)st.textContent=CABst})
    .catch(function(){s.disabled=false;if(st)st.textContent='Не вдалося зберегти. Спробуйте ще раз за хвилину.'})});
/* Шар дій (11.12): мої дії, калькулятор як сторінка дії, права (лише Ігор). Договір /mnt/project-files/arkhitektor/dii-kalkulyator-dohovir-2026-12-11.md */
var MYA=null,MYAbusy=0,MYAerr=0,MYAmsg='';
function myaLoad(force){if(MYAbusy||(MYA&&!force)||!window.__tabloMyActions||!window.TABLO_USER)return;MYAbusy=1;window.__tabloMyActions().then(function(b){MYA=b||{mine:[]};MYAbusy=0;render()}).catch(function(){MYAbusy=0;MYAerr=1;MYA={mine:[],err:1};render()})}
function myaHas(k){myaLoad();var m=MYA&&(MYA.mine||[]).filter(function(a){return a.action_key===k})[0];return m?m.level:''}
var CALC_TABS=[['calc','Партії'],['cwac','Середня собівартість'],['csku','Товари'],['cord','Замовлення й оплати'],['csup','Постачальники']];
function pageCalc(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  var lv=myaHas('calc');if(!lv)return '<div class="card"><h3>Немає доступу до калькулятора</h3><div class="mut">Доступ до дій дає Ігор.</div></div>';
  if(S.card&&(S.card.charAt(0)==='b'||S.card.charAt(0)==='o'))return Calc.card(S.card.charAt(0),S.card.slice(2));
  var t=S.tab==='cbat'?'calc':S.tab;
  return '<div class="mtop"><div class="seg segm">'+CALC_TABS.map(function(x){return '<button data-go="tab='+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div><span class="pill na">'+((Calc.level()?Calc.canEdit():lv==='працює')?'ви працюєте':'лише перегляд')+'</span></div>'+Calc.page(t==='calc'?'cbat':t)}
var LVLS=['немає','дивиться','працює'];
function pageActs(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  if(!MYA.can_grant)return '<div class="card"><div class="mut">Права на дії ставлять адміністратори платформи.</div></div>';
  var h='<div class="sub" style="margin:0 0 14px">Хто має доступ до кожної дії. «Працює» — вносить і змінює дані, відповідає за зону. «Дивиться» — бачить усе, нічого не змінює. Зміна діє одразу.</div>';
  if(MYAmsg)h+='<div class="admmsg">'+esc(MYAmsg)+(MYAundo?' <button type="button" class="cbtn" data-agundo="1" style="margin-left:10px">Скасувати</button>':'')+'</div>';
  (MYA.all||[]).forEach(function(a){h+=card(esc(a.title),esc(a.description||''),'<div class="actp">'+(a.people||[]).map(function(p){
      return '<div class="actr"><span class="av">'+avatarSvg(p.email||p.full_name,'')+'</span><div class="actn"><b>'+esc(p.full_name||p.email)+'</b><span class="mut">'+esc(p.email)+'</span></div><div class="seg actl">'+LVLS.map(function(l){return '<button data-agr="'+esc(a.action_key)+'" data-mail="'+esc(p.email)+'" data-lv="'+l+'" class="'+(p.level===l?'on':'')+'">'+l+'</button>'}).join('')+'</div></div>'}).join('')+'</div>'+
      (a.page?'<div style="margin-top:12px"><button class="cbtn" data-go="tab='+esc(a.page)+'">Відкрити →</button></div>':''))+'<div style="height:16px"></div>'});
  return h}
/* «Скасувати» повертає попередній рівень останньої зміни (Ігор 12.12, без таймера) */
var MYAundo=null;
document.addEventListener('click',function(e){var u=e.target.closest&&e.target.closest('[data-agundo]');if(!u||!MYAundo||!window.__tabloActionGrant)return;var x0=MYAundo;MYAundo=null;u.disabled=true;
  window.__tabloActionGrant(x0.mail,x0.key,x0.lv).then(function(){MYAmsg='Скасовано: '+x0.who+' знову «'+x0.lv+'».';MYA=null;myaLoad(true)}).catch(function(x){MYAmsg='Не вдалося скасувати: '+((x&&x.message)||'помилка');render()})});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-agr]');if(!b||!window.__tabloActionGrant)return;if(b.classList.contains('on'))return;
  var on=b.parentNode.querySelector('button.on'),prev=on?on.dataset.lv:'немає',row=b.closest('.actr'),who=row&&row.querySelector('.actn b')?row.querySelector('.actn b').textContent:b.dataset.mail;
  b.parentNode.querySelectorAll('button').forEach(function(x){x.disabled=true});MYAmsg='';MYAundo=null;
  window.__tabloActionGrant(b.dataset.mail,b.dataset.agr,b.dataset.lv).then(function(){MYAmsg='Збережено: '+who+' тепер «'+b.dataset.lv+'».';MYAundo={mail:b.dataset.mail,key:b.dataset.agr,lv:prev,who:who};MYA=null;myaLoad(true)}).catch(function(x){MYAmsg='Не вдалося зберегти: '+((x&&x.message)||'помилка');render()})});
/* Кабінет (Ігор 11.12): головна = «Мої дії» + «Мої патерни»; налаштування окремими сторінками. Договір /mnt/project-files/arkhitektor/kabinet-i-admin-panel-dohovir-2026-12-11.md */
var CABT=[['cab','Мої дії й патерни'],['cabd','Що показувати'],['cabp','Про що сповіщати'],['cabv','Вигляд']];
var PAT=null,PATbusy=0,PATerr=0,PATX='';
function patLoad(){if(PAT||PATbusy||!window.__tabloMyPatterns)return;PATbusy=1;PATerr=0;window.__tabloMyPatterns().then(function(b){PAT=b||{};PATbusy=0;render()}).catch(function(){PATbusy=0;PATerr=1;render()})}
function cabMine(){var L=((MYA&&MYA.mine)||[]).slice();if(window.TABLO_USER&&TABLO_USER.admin&&window.__tabloCalcTest&&L.some(function(a){return a.action_key==='calc'}))L.push({page:'cnova',title:'Новий калькулятор собівартості: по кроках',level:'тест'},{page:'ctest',title:'Калькулятор собівартості: перший тест',level:'тест'});if(window.__tabloPricesTest&&window.TABLO_USER&&TABLO_USER.admin)L.push({page:'prices',title:'Ціни',level:'тест'});if(!L.length)return '';
  return '<div class="card"><h3>Мої дії</h3><div class="myab">'+L.map(function(a){return '<button class="myb" data-go="tab='+esc(a.page)+'"><b>'+esc(a.title)+'</b><span class="pill '+(a.level==='працює'?'up':'na')+'">'+esc(a.level)+'</span><i>→</i></button>'}).join('')+'</div></div><div style="height:16px"></div>'}
function cabPat(){patLoad();if(!PAT)return '<div class="card"><h3>Мої патерни</h3><div class="mut">'+(PATerr?'Не вдалося отримати патерни. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
  var C=PAT.chosen||[];
  if(!PAT.configured||!C.length)return '<div class="card"><h3>Мої патерни</h3><div class="mut" style="margin-bottom:12px">Ви ще не вибрали, про що хочете знати.</div><button class="cbtn pri" data-go="tab=cabp">Вибрати →</button></div>';
  var A=(PAT.items||[]).map(function(x){var y=Object.assign({},x);if(y.days_burning==null)y.days_burning=y.days;return y}),R={},ord=[];
  A.forEach(function(x){if(!R[x.rule_code]){R[x.rule_code]={t:x.title,L:[],f:0,ls:x.link_section};ord.push(x.rule_code)}R[x.rule_code].L.push(x);if(x.level==='горить')R[x.rule_code].f++});
  ord.sort(function(a,b){return (R[b].f>0)-(R[a].f>0)||R[b].f-R[a].f||R[b].L.length-R[a].L.length});
  var nf2=A.filter(function(x){return x.level==='горить'}).length,b='';
  ord.forEach(function(rc){var g=R[rc],L=g.L.sort(alSort),all=PATX===rc,lk=(typeof AL3GO!=='undefined')&&AL3GO[g.ls];
    b+='<div class="alrh"><b>'+esc(g.t)+'</b> <span class="mut">· '+num(L.length)+(g.f?', горить '+num(g.f):'')+'</span>'+(lk?'<a class="all3" data-go="'+lk+'">'+esc(g.ls)+' →</a>':'')+'</div><div class="alst">'+(all?L:L.slice(0,5)).map(al4Row).join('')+'</div>';
    if(L.length>5)b+='<button type="button" class="almore" data-patx="'+(all?'':esc(rc))+'">'+(all?'Згорнути':'Ще '+(L.length-5))+'</button>'});
  var calm=C.filter(function(c){return c.ready!==false&&!(+c.active>0)}),wait=C.filter(function(c){return c.ready===false});
  var ft=(calm.length?'Зараз спокійно: '+calm.map(function(c){return esc(c.title)}).join(', ')+'. ':'')+(wait.length?'Ще не рахуються (дані з’являться пізніше): '+wait.map(function(c){return esc(c.title)}).join(', ')+'.':'');
  return '<div class="card alin2"><h3>Мої патерни'+(A.length?' <span class="mut altm">'+num(A.length)+(nf2?', горить '+num(nf2):'')+'</span>':'')+'</h3><div class="desc">Лише ті, які ви ввімкнули в «Про що сповіщати». Усі разом — у розділі «Тривоги».</div>'+(b||'<div class="mut">Зараз за вашими патернами нічого немає.</div>')+(ft?'<div class="mut al3f" style="margin-top:12px">'+ft+'</div>':'')+'</div>'}
function cabHome(){myaLoad();return cabMine()+cabPat()}
function cabLook(){var p=location.pathname,me=/teal\.html$/.test(p)?'teal':/night\.html$/.test(p)?'night':'day';
  var T=[['day','Світла','#fdfaf7','#eb7542'],['night','Темна','#2b231f','#f08a5c'],['teal','Бірюзова','#172526','#8fd3cd']];
  return '<div class="card"><h3>Тема</h3><div class="desc">Вибір зберігається в цьому браузері. Без вибору вдень світла, увечері темна.</div><div class="lkt">'+T.map(function(t){return '<a href="#" data-theme="'+t[0]+'" class="lkb'+(t[0]===me?' on':'')+'"><i style="background:'+t[2]+';border-color:'+t[3]+'"></i><span>'+t[1]+'</span></a>'}).join('')+'</div></div><div style="height:16px"></div>'+
    '<div class="card"><h3>Валюта</h3><div class="mut">Поки всі суми в злотих. Перемикач на євро повернемо, коли він запрацює.</div></div>'}
var _pageCab=pageCab;pageCab=function(){var t=S.tab,nav='<div class="mtop"><div class="seg segm">'+CABT.map(function(x){return '<button data-go="tab='+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div></div>';
  if(t==='cabv')return nav+cabLook();if(t==='cabd'||t==='cabp'){CABK=t==='cabd'?'дані':'патерн';return nav+(t==='cabd'?'<div class="warn">Запрацює пізніше: зараз ми лише збираємо ваш вибір, сторінки й меню від нього ще не змінюються.</div>':'')+_pageCab()}
  return nav+cabHome()};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-patx]');if(!b)return;PATX=b.getAttribute('data-patx');render()});
document.addEventListener('input',function(e){var x=e.target;if(x&&x.matches&&x.matches('textarea[data-cabt]'))CABans[x.getAttribute('data-cabt')]=x.value});
/* Адмін-панель (Ігор, Тетяна, Андрій: access_me().admin). Вітрини без редагування, крім людей і прав на дії. */
var ADMT=[['people','Люди й доступи','Хто входить на платформу, зона «Економіка»'],['acts','Права на дії','Хто дивиться й хто працює в кожній дії'],['ajr','Журнал','Зміни доступів, права, замовлення; які розділи відкривають'],['aint','Інтеграції','Звідки беруться дані й де слабкі місця'],['abot','Боти','Які боти працюють і коли востаннє вдало'],['adoc','Скіли й документи','Скіли платформи, архітектура, інструкції']];
function pageAdmin(){return '<div class="grid g3 admt">'+ADMT.map(function(x){return '<div class="card atile" data-go="tab='+x[0]+'"><div class="atk">'+esc(x[1])+'</div><div class="mut" style="margin-top:6px">'+esc(x[2])+'</div></div>'}).join('')+'</div>'}
var AJR=null,AJRbusy=0,AJRerr='',AIG=null,AIGbusy=0,AIGerr='';
function ajrLoad(){if(AJR||AJRbusy||!window.__tabloAdminJournal)return;AJRbusy=1;window.__tabloAdminJournal(14).then(function(b){AJR=b||{};AJRbusy=0;render()}).catch(function(x){AJRbusy=0;AJRerr=(x&&x.message)||'помилка';AJR={err:1};render()})}
function aigLoad(){if(AIG||AIGbusy||!window.__tabloAdminIntegr)return;AIGbusy=1;window.__tabloAdminIntegr().then(function(b){AIG=b||{};AIGbusy=0;render()}).catch(function(x){AIGbusy=0;AIGerr=(x&&x.message)||'помилка';AIG={err:1};render()})}
function admWait(o,e){return '<div class="card"><div class="mut">'+(o&&o.err?'Не вдалося відкрити: '+esc(e):'Завантаження…')+'</div></div>'}
function dtm(t){if(!t)return '—';var d=new Date(t);if(isNaN(d))return esc(String(t));return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
/* журнал людською мовою: імена замість пошт, назви дій замість ключів (критик 12.12) */
var JRACT={order:'Замовлення товару',calc:'Калькулятор собівартості'},JRWHAT={user_created:'додано людину',user_disabled:'вимкнено людину',user_enabled:'увімкнено людину','дії: право':''},JRK={order_id:'',status:'стан'};
function pplName(m){if(!m)return '';var P=(ADM.d&&ADM.d.people)||[],l=String(m).toLowerCase();for(var i=0;i<P.length;i++)if(String(P[i].email||'').toLowerCase()===l&&P[i].name)return P[i].name;return m}
function jrDet(d){if(!d)return '';if(typeof d!=='object')return esc(String(d));var o=[];if(d.for)o.push('для '+esc(pplName(d.for)));if(d.action)o.push(esc(JRACT[d.action]||d.action)+(d.level?': '+esc(d.level):''));Object.keys(d).forEach(function(k){if(['for','action','level','order_id'].indexOf(k)<0&&d[k]!=null&&typeof d[k]!=='object')o.push(esc(JRK[k]!=null?JRK[k]:k)+' '+esc(d[k]))});return o.join(' · ')}
function jrWho(w){w=String(w||'');var m=/^(.*?)\s*(\(через Claude\))\s*$/.exec(w);return m?pplName(m[1])+' '+m[2]:pplName(w)}
function pageAjr(){ajrLoad();admLoad();if(!AJR||AJR.err)return admWait(AJR,AJRerr);
  var E=AJR.events||[],U=AJR.usage_by_section||[];
  var t1=E.length?'<div class="tw"><table class="adt"><tr><th>Коли</th><th>Що</th><th>Хто</th><th>Подробиці</th></tr>'+E.map(function(e){return '<tr><td>'+dtm(e.at)+'</td><td><span class="pill na">'+esc(e.kind||'')+'</span> '+esc(e.what in JRWHAT?JRWHAT[e.what]:(e.what||''))+'</td><td>'+esc(jrWho(e.who))+'</td><td>'+jrDet(e.detail)+'</td></tr>'}).join('')+'</table></div>':'<div class="mut">Подій за цей час немає.</div>';
  var t2=U.length?'<div class="tw"><table class="adt"><tr><th>Розділ</th><th>Звідки</th><th>Відкриттів</th><th>Людей</th><th>Востаннє</th></tr>'+U.map(function(u){return '<tr><td>'+esc(u.section)+'</td><td>'+esc(u.via)+'</td><td>'+num(u.opens)+'</td><td>'+num(u.people)+'</td><td>'+dtm(u.last_at)+'</td></tr>'}).join('')+'</table></div>':'<div class="mut">Даних ще немає.</div>';
  return card('Події','За '+num(AJR.days||14)+' днів, нові зверху',t1)+'<div style="height:16px"></div>'+card('Які розділи відкривають','Разом, без розбивки по людях',t2,(AJR.notes||[]).map(esc).join(' '))}
var STRC={'сильна':'up','середня':'wa','слабка':'down'};
function strP(l,v){return v?'<span class="pill '+(STRC[v]||'na')+'">'+l+': '+esc(v)+'</span>':''}
function pageAint(){aigLoad();if(!AIG||AIG.err)return admWait(AIG,AIGerr);
  var I=AIG.integrations||[],G={},ord=[];I.forEach(function(i){var k=i.topic||i.kind||'Інше';if(!G[k]){G[k]=[];ord.push(k)}G[k].push(i)});
  var weak=I.filter(function(i){return i.link_strength==='слабка'||i.data_quality==='слабка'});
  var h=weak.length?'<div class="card adweak"><h3>Слабкі місця · '+num(weak.length)+'</h3><div class="mut">'+weak.map(function(i){return esc(i.name)}).join(', ')+'</div></div><div style="height:16px"></div>':'';
  ord.forEach(function(k){h+=card(esc(cap(k)),plN(G[k].length,['інтеграція','інтеграції','інтеграцій']),'<div class="aig">'+G[k].map(function(i){var f=i.fresh||{},wk=i.link_strength==='слабка'||i.data_quality==='слабка';
      return '<div class="aigr'+(wk?' wk':'')+'"><div class="aigh"><b>'+esc(i.name)+'</b>'+(i.status&&i.status!=='працює'?'<span class="pill na">'+esc(i.status)+'</span>':'')+(i.key_state?'<span class="pill '+(i.key_state==='ключ підключено'?'up':'wa')+'">'+esc(i.key_state)+'</span>':'')+'<span class="aigf'+(f.ok===false?' bad':'')+'">'+(f.ok===false?'збій':f.ok?'працює':'')+(f.last_success?' · вдало '+dtm(f.last_success):'')+'</span></div>'+
        '<div class="aigd">'+esc(i.how_it_works||'')+(i.schedule?' <span class="mut">· '+esc(i.schedule)+'</span>':'')+'</div>'+
        (i.human_process?'<div class="aigd"><span class="mut">Людина:</span> '+esc(i.human_process)+'</div>':'')+
        '<div class="aigp">'+strP('Зв’язок',i.link_strength)+strP('Дані',i.data_quality)+(i.owner?'<span class="mut">відповідає '+esc(i.owner)+'</span>':'')+(i.bot_card_url?'<a href="'+esc(i.bot_card_url)+'" target="_blank" rel="noopener">картка →</a>':'')+'</div>'+(i.note?'<div class="aigd mut">'+esc(i.note)+'</div>':'')+'</div>'}).join('')+'</div>')+'<div style="height:16px"></div>'});
  return h+'<div class="mut al3f">Це вітрина: реєстр веде Інженер, вимкнені інтеграції сюди не потрапляють. Поле для ключів з’явиться окремим кроком.</div>'}
function pageAbot(){aigLoad();if(!AIG||AIG.err)return admWait(AIG,AIGerr);var B=AIG.bots||[];
  return card('Боти',num(B.length)+' у реєстрі','<div class="tw"><table class="adt"><tr><th>Бот</th><th>Стан</th><th>Останній запуск</th><th>Востаннє вдало</th></tr>'+B.map(function(b){return '<tr><td style="text-align:left;white-space:normal">'+esc(b.bot)+'</td><td><span class="pill '+(b.ok?'up':'down')+'">'+(b.ok?'працює':'збій')+'</span></td><td>'+esc(b.last_run||'—')+'</td><td>'+dtm(b.last_success)+'</td></tr>'}).join('')+'</table></div>')}
function pageAdoc(){aigLoad();if(!AIG||AIG.err)return admWait(AIG,AIGerr);var L=AIG.links||{};
  function ls(a){return (a||[]).length?'<div class="adl">'+a.map(function(x){return '<a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.title)+' →</a>'}).join('')+'</div>':'<div class="mut">Поки порожньо.</div>'}
  return card('Скіли','Для Claude у команді',ls(L.skills))+'<div style="height:16px"></div>'+card('Документи','Архітектура й інструкції',ls(L.docs))}
/* Дія «Замовлення товару» (11.12): заміна Google-таблиці Тетяни. Живий перерахунок без звертання до бази.
   Договір /mnt/project-files/arkhitektor/diia-zamovlennya-dohovir-2026-12-11.md; задум /mnt/project-files/zamovlennya/diia-zamovlennya-tovaru-2026-12-11.md */
/* Хвости залишку (Ігор 22.12, «Включить»): договір /mnt/project-files/arkhitektor/pole-khvosty-dohovir-2026-12-22.md. Темп і підказку без днів хвоста рахує база, сторінка лише показує */
var TLbusy='',TLerr='';
function tlD(d){return d?d.slice(8,10)+'.'+d.slice(5,7):''}
function tlR(t){return tlD(t.from)+'–'+tlD(t.to)}
function tlOn(ts){return (ts||[]).filter(function(t){return !t.cancelled})}
function tlPill(ts){var L=tlOn(ts),t=L[L.length-1];return t?' <span class="pill wa tlp" title="Хвіст, перевірте склад і BaseLinker">хвіст '+tlR(t)+'</span>':''}
function tlBase(real,want){return real&&+real!==+want?'<small class="tlbs">за '+num(real)+' днів</small>':''}
/* картка в панелі товару: сам хвіст, темп до і після, зняти чи повернути позначку */
function tlCard(ts,sku,o){if(!(ts||[]).length)return '';var on=tlOn(ts),can=myaHas('order')==='працює'&&!!window.__tabloStockTail;
  return '<div style="height:16px"></div><div class="card tlc"><h3>'+(on.length?'Хвіст, перевірте склад і BaseLinker':'Позначку «хвіст» знято')+'</h3>'+
    ts.map(function(t){return '<div class="tlr"><div><b>'+tlR(t)+'</b> · '+plN(+t.days,['день','дні','днів'])+(t.cancelled?' <span class="mut">· це не хвіст</span>':'<div class="mut">На складі 1–3 штуки, продажів немає</div>')+'</div>'+
      (can?'<button type="button" class="cbtn" data-tl="'+esc(sku)+'|'+esc(t.from)+'|'+(t.cancelled?0:1)+'"'+(TLbusy?' disabled':'')+'>'+(TLbusy===sku+'|'+t.from?'Зберігаю…':t.cancelled?'Повернути позначку':'Це не хвіст')+'</button>':'')+'</div>'}).join('')+
    (on.length&&o.was!=null&&o.now!=null?'<div class="opg"><div class="opf"><span>Темп із цими днями</span><b>'+o.was+'</b><small>шт на '+o.per+'</small></div><div class="opf"><span>Темп без цих днів</span><b>'+o.now+'</b><small>шт на '+o.per+'</small></div></div>':'')+
    (on.length&&o.real&&+o.real!==+o.want?'<div class="note" style="margin-top:12px">Без цих днів даних за '+o.want+' днів замало, тому темп і підказку взято за '+num(o.real)+' днів.</div>':'')+
    (TLerr&&TLerr[0]===sku?'<div class="orwarn" style="margin-top:8px">'+esc(TLerr[1])+'</div>':'')+'</div>'}
function tlReload(){var w=[];
  if(OR&&window.__tabloOrderLoad)w.push(window.__tabloOrderLoad(orCurId()).then(function(b){/* незбережені правки кількостей не чіпаємо */if(ORdirty||ORsaving){OR.items=b.items}else orSet(b)}));
  if(typeof ST!=='undefined'&&ST&&window.__tabloStock)w.push(window.__tabloStock().then(function(b){ST=b}));
  return Promise.all(w)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tl]');if(!b||TLbusy)return;var a=b.getAttribute('data-tl').split('|'),off=a[2]==='1';
  function go(){TLbusy=a[0]+'|'+a[1];TLerr='';render();var saved=0;
    window.__tabloStockTail({sku:a[0],from:a[1],cancelled:off}).then(function(){saved=1;return tlReload()}).then(function(){TLbusy='';render()}).catch(function(x){TLbusy='';TLerr=[a[0],saved?'Збережено, але цифри не оновилися. Оновіть сторінку.':'Не вдалося зберегти: '+((x&&x.message)||'помилка')];render()})}
  if(off)orAsk('Це не хвіст?','Ці дні знову ввійдуть у темп продажу, і підказка зміниться для всіх. Позначку можна повернути.','','Так, це не хвіст',go);else go()});
var OR=null,ORbusy=0,ORerr='',ORq={},ORln={},ORnv=[],ORres=null,ORnote='',ORdirty=0,ORmsg='',ORconf=0,ORsaving=0;
function orLoad(id,force){if(ORbusy||(OR&&!force)||!window.__tabloOrderLoad)return;ORbusy=1;ORerr='';window.__tabloOrderLoad(id||null).then(function(b){orSet(b);ORbusy=0;render()}).catch(function(x){ORbusy=0;ORerr=(x&&x.message)||'помилка';render()})}
function orSet(b){OR=b;ORq={};ORln={};ORnv=[];ORdirty=0;ORconf=0;ORremote='';var o=b&&b.order,st=b&&b.settings||{};
  ORres=o&&o.new_items_reserve_m3!=null?+o.new_items_reserve_m3:Math.round((+st.container_m3||0)*(+st.new_items_share_pct||0))/100;ORnote=o&&o.note||'';
  (o&&o.lines||[]).forEach(function(l){if(l.line_kind==='новинка')ORnv.push({name:l.item_name||'',supplier:l.supplier||'',qty:+l.qty||0,vol:+l.unit_volume_m3||0,note:l.note||''});else if(l.sku){ORq[l.sku]=+l.qty||0;if(l.note)ORln[l.sku]=l.note}});
  /* Ігор 19.12: екран одразу показує, що нарахувала платформа; людина не вносить, а править */
  ORauto=0;if(b&&b.items&&!Object.keys(ORq).length&&(!o||o.status==='чернетка')){orFill();ORauto=1}}
var ORauto=0;
var ORbasis='30';
/* Базис розрахунку (Ігор 19.12): 30 або 90 днів продажів; обидві підказки приходять у пакеті, сторінка сама не рахує */
function orSuf(b){b=b||ORbasis;return b==='30'?'':'_'+b+'d'}
function orF(i,name,b){var v=i[name+orSuf(b)];if(v==null&&(b||ORbasis)==='30')v=i[name+'_30d'];return v}
function orHint(i){return +orF(i,'hint_qty')||0}
function orBases(){var has60=orItems().some(function(i){return i.hint_qty_60d!=null});return has60?['30','60','90']:['30','90']}
/* підказки при наведенні: текст гілки «Товар» 19.12 */
function orBasTip(b){var p30=0,p90=0;orItems().forEach(function(i){p30+=+i.pace_per_day||0;p90+=+i.pace_per_day_90d||0});
  var base='Скільки штук продаємо на день, рахуємо за останні '+b+' днів: продане за цей час ділимо на дні, коли товар був у наявності. Від цього темпу залежить підказка, скільки замовити. ';
  return base+(b==='30'?'Найсвіжіша картина.'+(p90>0&&p30>1.5*p90?' Зараз це святковий пік, тож замовлення виходить завеликим.':''):b==='60'?'Середина між святковим піком і звичайними місяцями.':'Найспокійніша оцінка, найближча до звичайного місяця.')}
function orFill(){ORq={};ORln={};orItems().forEach(function(i){var h=Math.max(0,Math.round(orHint(i)));if(h>0)ORq[i.sku]=h})}
function orEd(){return !!(OR&&OR.can_edit)}
function m3(v){return nf(v||0,v>=10?1:2)+' м³'}
function orItems(){return (OR&&OR.items||[])}
function orPace(i,b){var v=orF(i,'pace_per_day',b);return v==null?null:+v}
function orUnrel(i,b){return !!orF(i,'pace_unreliable',b)}
function orMonths(i,q){var p=orPace(i)||0,have=(+i.stock_units||0)+(+i.incoming_units||0)+(+i.ordered_not_in_notion||0)+(q||0);return p>0?have/(p*30.4):null}
function orCalc(){var st=OR.settings||{},cap=+(OR.order&&OR.order.container_m3)||+st.container_m3||0,g=0,n=0,units=0,by={};
  orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q<=0)return;var v=q*(+i.unit_volume_m3||0);g+=v;units+=q;var s=by[i.supplier]||(by[i.supplier]={p:0,u:0,v:0});s.p++;s.u+=q;s.v+=v});
  ORnv.forEach(function(x){var q=+x.qty||0;if(q<=0)return;var v=q*(+x.vol||0);n+=v;units+=q;var k=x.supplier||'Постачальник не вказаний',s=by[k]||(by[k]={p:0,u:0,v:0});s.p++;s.u+=q;s.v+=v});
  var res=Math.max(0,+ORres||0);return {cap:cap,g:g,n:n,res:res,free:cap-g-n,units:units,by:by}}
function orCont(){var c=orCalc(),ot=OR.order&&OR.order.totals;/* після збереження показуємо цифру бази, щоб на екрані й у Claude була одна */if(ot&&!ORdirty&&!ORauto&&ot.goods_m3!=null&&!(c.n>0))c.g=+ot.goods_m3||0;var st=OR.settings||{},tot=c.g+c.n,sc=Math.max(c.cap,tot)||1,pc=function(v){return (v/sc*100).toFixed(2)+'%'},over=tot-c.cap,free=c.cap-tot,sh=+st.new_items_share_pct||0;
  var bar='<div class="orbar">'+(c.g>0?'<i style="width:'+pc(c.g)+';background:#3b82f6"></i>':'')+(c.n>0?'<i style="width:'+pc(c.n)+';background:#8b5cf6"></i>':'')+(over>0?'<b class="orcap" style="left:'+pc(c.cap)+'"></b>':'')+'</div>';
  function k(l,v,col,sub){return '<div class="ork"><span><i style="background:'+col+'"></i>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
  return '<div class="orkh"><div><div class="kl">Контейнер '+m3(c.cap)+'</div><div class="orbig">'+nf(tot/(c.cap||1)*100,0)+' % заповнено</div></div>'+(over>0?'<div class="orwarn">Переповнення на '+m3(over)+'. Зменште кількість.</div>':'')+'</div>'+bar+
    '<div class="orks">'+k('Заповнено',m3(c.g),'#3b82f6',num(c.units)+' шт')+(c.n>0?k('Новинки',m3(c.n),'#8b5cf6',''):'')+k('Лишилось',over>0?'0 м³':m3(free),'var(--panel2)','')+'</div>'}
function orSup(){var c=orCalc(),L=Object.keys(c.by).map(function(k){return [k,c.by[k]]}).sort(function(a,b){return b[1].v-a[1].v}),mx=Math.max.apply(null,L.map(function(x){return x[1].v}).concat([0.001]));
  if(!L.length)return '<div class="mut">Ще нічого не замовлено.</div>';
  return '<div class="socp">'+L.map(function(x){var s=x[1];return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(orSn(x[0]))+'</span><b>'+m3(s.v)+' <span class="mut" style="font-weight:400">· '+num(s.p)+' поз. · '+num(s.u)+' шт</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,s.v/mx*100).toFixed(1)+'%;background:#3b82f6"></i></span></div>'}).join('')+'</div>'}
function orSn(s){return String(s||'').replace(/\s*(co\.,?\s*ltd\.?|trading|international trade|children products|maternal & child products|baby products|toys)\s*/gi,' ').replace(/\s+/g,' ').trim()||s}
function orWarn(i,q){var st=OR.settings||{},w=+st.stock_warn_months||10;if(!(q>0))return '';var m=orMonths(i,q),g=orGrp(i)==='надлишок',ms=orF(i,'months_of_stock');if(ms==null&&ORbasis!=='30')ms=orMonths(i,0);
  if(i.pace_unknown)return 'темп невідомий, кількість визначте самі';if(m==null)return 'продажів за '+ORbasis+' днів не було';if(!g&&!(m>w))return '';
  return (ms!=null?'запасу вже на '+nf(+ms,+ms<10?1:0)+' міс.':'запасу вже багато')+(m>w?', після замовлення буде '+nf(m,0):'')}
function orRowCells(i){var q=+ORq[i.sku]||0,m=orMonths(i,q),w=orWarn(i,q);
  return {v:q>0?m3(q*(+i.unit_volume_m3||0)):'',m:m==null?'—':nf(m,m<10?1:0),w:w}}
function orQtyCell(i){var q=+ORq[i.sku]||0,h=orHint(i);return q>0?'<b'+(q!==h?' class="ordf" title="Відрізняється від підказки"':'')+'>'+num(q)+'</b>':'<span class="mut">—</span>'}
/* Ігор 19.12: таблиця коротка (товар, залишок, у дорозі, підказка, замовити, об’єм); усе про товар і введення кількості — у панелі праворуч */
function orRow(i){var c=orRowCells(i),k=esc(i.sku),inc=(+i.incoming_units||0),h=orHint(i),sd=orF(i,'sold'),pc=orPace(i);
  return '<tr id="or_'+k+'" class="orr'+(c.w?' orw':'')+'" data-pn="o:'+k+'"><td class="orn"><b>'+esc(i.name||i.sku)+'</b><span class="mut">'+esc(nbh(i.sku))+'</span>'+tlPill(i.tails)+'<span class="orwt" id="orw_'+k+'">'+esc(c.w)+'</span></td><td>'+num(i.stock_units)+'</td><td>'+(inc?num(inc):'<span class="mut">—</span>')+'</td><td>'+(sd==null?'<span class="mut">—</span>':num(sd))+'</td><td>'+(i.pace_unknown?'<span class="mut">невідомий</span>':pc==null?'<span class="mut">—</span>':nf(pc*30.4,pc*30.4<10?1:0)+tlBase(orF(i,'pace_basis_days'),ORbasis)+(orUnrel(i)?' <span class="pill na" title="Товар був у наявності мало днів або продано мало штук, цифра неточна">неточно</span>':''))+'</td><td>'+(h>0?num(h):'<span class="mut">0</span>')+'</td><td id="orq_'+k+'">'+orQtyCell(i)+'</td><td id="orv_'+k+'">'+c.v+'</td></tr>'}
var ORall=0,ORsvT=0;
function orAuto(){clearTimeout(ORsvT);ORsvT=setTimeout(function(){if(!OR||!orEd()||!window.__tabloOrderSave)return;if(ORsaving){orAuto();return}var o=OR.order,st=o&&o.status&&o.status!=='передано'?o.status:'чернетка';ORsaving=1;orStat('Зберігаю…');
  window.__tabloOrderSave(orPayload(st)).then(function(r){ORsaving=0;if(r&&r.order){OR.order=r.order;var os=(OR.orders||[]).filter(function(x){return x.order_id!==r.order.order_id});os.unshift({order_id:r.order.order_id,code:r.order.code,status:r.order.status,updated_at:r.order.updated_at});OR.orders=os}
    ORdirty=0;ORauto=0;var d=new Date();ORmsg='Збережено о '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);orStat(ORmsg);orRefresh();orStat(ORmsg)}).catch(function(x){ORsaving=0;ORmsg='Не вдалося зберегти: '+((x&&x.message)||'помилка');orStat(ORmsg)})},700)}
function orStat(t){['orst','orpst'].forEach(function(id){var e=document.getElementById(id);if(e)e.textContent=t})}
function orCard(sku){var i=orItems().filter(function(x){return x.sku===sku})[0];if(!i)return '<div class="card"><div class="mut">Товар не знайдено.</div></div>';
  var ed=orEd(),k=esc(i.sku),q=+ORq[i.sku]||0,h=orHint(i),inc=+i.incoming_units||0,nin=+i.ordered_not_in_notion||0,seq=orSeq(),ix=seq.indexOf(sku),uv=+i.unit_volume_m3||0,m=orMonths(i,q),m0=orMonths(i,0),w=orWarn(i,q);
  function f(l,v,sub){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
  var nav='<div class="opnav"><button type="button" class="cbtn" data-pn="o:'+esc(seq[ix-1]||'')+'"'+(ix>0?'':' disabled')+'>Попередній товар</button><span class="mut">'+(ix>=0?num(ix+1)+' із '+num(seq.length):'')+'</span><button type="button" class="cbtn" data-pn="o:'+esc(seq[ix+1]||'')+'"'+(ix>=0&&ix<seq.length-1?'':' disabled')+'>Наступний товар</button></div>';
  var hd='<div class="card"><div class="mut">'+esc(nbh(i.sku))+(i.supplier?' · '+esc(orSn(i.supplier)):'')+'</div>'+
    '<div class="opg">'+f('Залишок на складі',num(i.stock_units)+' шт')+f('У дорозі',inc?num(inc)+' шт':'—',inc&&i.incoming_arrival?'прихід '+dmy(String(i.incoming_arrival).slice(0,10)):'')+(nin?f('Замовлено, ще не в Notion',num(nin)+' шт'):'')+f('Запасу зараз',m0==null?'—':nf(m0,m0<10?1:0)+' міс.','разом із тим, що в дорозі')+'</div></div>';
  var rows=orBases().map(function(b){var sold=orF(i,'sold',b),days=orF(i,'in_stock_days',b),pc=orPace(i,b),un=orUnrel(i,b);
    return '<tr'+(b===ORbasis?' class="on"':'')+'><td>'+b+' днів</td><td class="r">'+(sold==null?'—':num(sold)+' шт')+'</td><td class="r">'+(days==null?'—':num(days))+'</td><td class="r">'+(pc==null?'—':nf(pc*30.4,pc*30.4<10?1:0)+' шт'+tlBase(orF(i,'pace_basis_days',b),b))+(un?' <span class="pill na" title="Товар був у наявності мало днів або продано мало штук, темп неточний">неточний</span>':'')+'</td><td class="r">'+num(Math.max(0,Math.round(+orF(i,'hint_qty',b)||0)))+'</td></tr>'}).join('');
  var sales='<div style="height:16px"></div><div class="card"><h3>Як продається товар</h3><div class="desc">Три способи порахувати темп. Виділений рядок — той, що вибрано над таблицею; від нього рахується підказка</div><table class="pnt opt"><thead><tr><th>За останні</th><th class="r">Продано</th><th class="r">Днів у наявності</th><th class="r">У середньому на місяць</th><th class="r">Підказка, шт</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  var ord='<div style="height:16px"></div><div class="card opo"><h3>Замовити</h3><div class="opr">'+(ed?'<button type="button" class="simst" data-opst="-1" aria-label="Мінус">−</button><input class="orin opq" type="number" min="0" step="1" inputmode="numeric" data-opq="'+k+'" value="'+(q>0?q:'')+'" placeholder="0"><button type="button" class="simst" data-opst="1" aria-label="Плюс">+</button><span class="mut">шт</span>'+(h>0?'<button type="button" class="cbtn" data-oph="'+k+'">Підказка: '+num(h)+'</button>':''):'<b class="opbig">'+(q>0?num(q)+' шт':'—')+'</b>')+'</div>'+
    '<div class="opg">'+f('Вистачить на','<span id="opm">'+(m==null?'—':nf(m,m<10?1:0)+' міс.')+'</span>','після цього замовлення')+f('Об’єм рядка','<span id="opv">'+(q>0?m3(q*uv):'—')+'</span>','штука '+nf(uv,3)+' м³')+'</div>'+
    '<div class="orwarn" id="opw"'+(w?'':' style="display:none"')+'>'+esc(w)+'</div>'+
    (ed?'<input class="orwhy on" data-opn="'+k+'" maxlength="500" value="'+esc(ORln[i.sku]||'')+'" placeholder="Примітка: чому стільки (необов’язково)">':(ORln[i.sku]?'<div class="mut">Примітка: '+esc(ORln[i.sku])+'</div>':''))+
    '<div class="mut" id="orpst" style="margin-top:8px;min-height:18px">'+esc(ORsaving?'Зберігаю…':ORmsg||'')+'</div></div>';
  var tb=i.stock_tail&&i.stock_tail['pace_before_'+ORbasis],tn=orPace(i),mo=function(v){v=+v*30.4;return nf(v,v<10?1:0)};
  var tl=tlCard(i.tails,i.sku,{per:'місяць',was:tb==null?null:mo(tb),now:tn==null?null:mo(tn),real:orF(i,'pace_basis_days'),want:ORbasis});
  return nav+hd+tl+ord+sales}
window.__tabloOrCard=orCard;
function orPnUpd(sku){var i=orItems().filter(function(x){return x.sku===sku})[0];if(!i)return;var q=+ORq[sku]||0,m=orMonths(i,q),w=orWarn(i,q),e;
  if(e=document.getElementById('opm'))e.textContent=m==null?'—':nf(m,m<10?1:0)+' міс.';if(e=document.getElementById('opv'))e.textContent=q>0?m3(q*(+i.unit_volume_m3||0)):'—';if(e=document.getElementById('opw')){e.textContent=w;e.style.display=w?'':'none'}
  if(e=document.getElementById('orq_'+sku))e.innerHTML=orQtyCell(i);orRowUpd(sku);orRefresh();ORmsg='';orAuto()}
document.addEventListener('input',function(e){var x=e.target;if(!x||!x.hasAttribute||!OR||!orEd())return;
  if(x.hasAttribute('data-opq')){var k=x.getAttribute('data-opq');ORq[k]=Math.max(0,Math.round(+x.value||0));ORdirty=1;orPnUpd(k);return}
  if(x.hasAttribute('data-opn')){ORln[x.getAttribute('data-opn')]=x.value;ORdirty=1;ORmsg='';orAuto()}});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-opst],[data-oph]');if(!t||!OR||!orEd())return;var inp=document.querySelector('#pnl input[data-opq]');if(!inp)return;var k=inp.getAttribute('data-opq');
  if(t.hasAttribute('data-oph')){var i=orItems().filter(function(x){return x.sku===k})[0];if(!i)return;ORq[k]=orHint(i)}else ORq[k]=Math.max(0,(+ORq[k]||0)+(+t.getAttribute('data-opst')));
  inp.value=ORq[k]>0?ORq[k]:'';ORdirty=1;orPnUpd(k)});
function orGrp(i){if(i.pace_unknown)return 'невідомий';var g=i.item_group;if(ORbasis!=='30')g=orF(i,'item_group')||(orHint(i)>0?'замовляти':(g&&g!=='замовляти'?g:'вистачає'));else if(!g)g=orHint(i)>0?'замовляти':'вистачає';return g==='на вивід'?'надлишок':g}
function orBySup(L){var G={},order=[];L.forEach(function(i){var s=i.supplier||'Постачальник не вказаний';if(!G[s]){G[s]=[];order.push(s)}G[s].push(i)});
  order.sort(function(a,b){return (a==='Постачальник не вказаний')-(b==='Постачальник не вказаний')||a.localeCompare(b)});
  return order.map(function(s){return '<tr class="orgh"><td colspan="8">'+esc(orSn(s))+'</td></tr>'+G[s].slice().sort(function(a,b){return (orPace(b)||0)-(orPace(a)||0)}).map(orRow).join('')}).join('')}
/* порядок товарів, як у таблиці: для кнопок «попередній / наступний» у панелі */
function orSeq(){var o=[];Array.prototype.forEach.call(document.querySelectorAll('#app .ort tr.orr'),function(r){o.push(r.getAttribute('data-pn').slice(2))});return o}
function orTable(){var all=orItems(),th='<tr><th>Товар</th><th>Залишок</th><th>У дорозі</th><th>Продано<br>за '+ORbasis+' днів</th><th>У середньому<br>на місяць</th><th>Підказка</th><th>Замовити</th><th>Об’єм</th></tr>';
  var nO=all.filter(function(i){return orGrp(i)==='замовляти'}).length;
  var sw='<div class="orsw">'+cabTg('data-oall',ORall,'Усі товари')+'<span class="mut">'+(ORall?'показано всі '+num(all.length):'показано ті, що треба замовляти ('+num(nO)+' із '+num(all.length)+'), і ті, де вже внесено кількість')+'</span></div>';
  var body;
  if(!ORall){var un=all.filter(function(i){return orGrp(i)==='невідомий'&&!((+ORq[i.sku]||0)>0)});body=orBySup(all.filter(function(i){return orGrp(i)==='замовляти'||(+ORq[i.sku]||0)>0}))+(un.length?'<tr class="orgz"><td colspan="8">Темп невідомий · '+num(un.length)+'</td></tr>'+orBySup(un):'')}
  else body=[['замовляти','Треба замовляти'],['невідомий','Темп невідомий'],['вистачає','Запасу вистачає'],['надлишок','Надлишок і на вивід']].map(function(g){var L=all.filter(function(i){return orGrp(i)===g[0]});return L.length?'<tr class="orgz"><td colspan="8">'+g[1]+' · '+num(L.length)+'</td></tr>'+orBySup(L):''}).join('');
  return sw+'<div class="tw"><table class="ort">'+th+(body||'<tr><td colspan="8" class="mut">Немає товарів, які треба замовляти.</td></tr>')+'</table></div>'}
function orNew(){var ed=orEd();if(!ed&&!ORnv.length)return '<div class="mut">Новинок у замовленні немає.</div>';
  var h=ORnv.length?'<div class="tw"><table class="ort orn2"><tr><th>Назва</th><th>Постачальник</th><th>Штук</th><th>Об’єм штуки, м³</th><th>Об’єм</th>'+(ed?'<th></th>':'')+'</tr>'+ORnv.map(function(x,n){
    function f(fl,v,t){return ed?'<input class="orin'+(t==='text'?' orwide':'')+'" type="'+t+'" data-onv="'+n+'|'+fl+'" value="'+esc(v==null?'':v)+'"'+(t==='number'?' min="0" step="'+(fl==='vol'?'0.001':'1')+'"':'')+'>':esc(v)}
    return '<tr><td>'+f('name',x.name,'text')+'</td><td>'+f('supplier',x.supplier,'text')+'</td><td>'+f('qty',x.qty||'','number')+'</td><td>'+f('vol',x.vol||'','number')+'</td><td id="ornv_'+n+'">'+m3((+x.qty||0)*(+x.vol||0))+'</td>'+(ed?'<td><button class="cbtn sm" data-odel="'+n+'">Прибрати</button></td>':'')+'</tr>'}).join('')+'</table></div>':'';
  return h+(ed?'<div style="margin-top:10px"><button class="cbtn" data-oadd>+ Новинка</button></div>':'')}
function pageOrder(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  if(!myaHas('order'))return '<div class="card"><h3>Немає доступу до замовлення товару</h3><div class="mut">Доступ до дій дають Ігор і Тетяна Чубар.</div></div>';
  orLoad();if(ORerr&&!OR)return '<div class="card"><div class="mut">Не вдалося відкрити замовлення: '+esc(ORerr)+'</div></div>';if(!OR)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  var o=OR.order,ed=orEd(),os=OR.orders||[];
  var bas='<div class="mtop orbs"><span class="navl">Продажі рахуємо за</span><div class="seg">'+orBases().map(function(b){return '<button data-obasis="'+b+'" class="'+(ORbasis===b?'on':'')+'"'+tipAttr('Базис '+b+' днів',[],orBasTip(b))+'>'+b+' днів</button>'}).join('')+'</div></div>';
  var ld=OR.last_download&&OR.last_download.at?dtm(OR.last_download.at)+(OR.last_download.who?' · '+esc(OR.last_download.who):'')+(OR.last_download.basis?' · базис '+esc(String(OR.last_download.basis))+' днів':''):'';
  var pick=os.length>1||(os.length&&OR.level==='працює')?dd('Замовлення',o?o.code+' · '+o.status:'нове',os.map(function(x){return {t:x.code+' · '+x.status,on:o&&x.order_id===o.order_id,set:'oid='+x.order_id}}).concat(OR.level==='працює'?[{t:'+ Нове замовлення',on:!o,set:'oid=new'}]:[])):'';
  var tp=pick+(o&&o.status!=='чернетка'?'<span class="pill '+(o.status==='передано'?'up':'na')+'">'+esc(o.status)+'</span>':'')+(ed?'':'<span class="pill na">лише перегляд</span>');
  var top=(tp?'<div class="mtop">'+tp+'</div>':'')+
    (ORauto&&!ORdirty?'<div class="note" style="margin:0 0 12px">Кількості розраховані платформою за продажами. Поправте, де потрібно, і збережіть.</div>':'')+
    (ORremote?'<div class="warn">Це замовлення щойно змінено ('+esc(ORremote)+'), поки у вас є незбережені зміни. Можна <button type="button" class="simlnk" data-orel="1">показати нову версію</button> (ваші незбережені зміни зникнуть) або зберегти свої.</div>':'');
  var h=top+'<div class="row orrow"><div class="card orc" id="orC">'+orCont()+'</div><div class="card"><h3>По постачальниках</h3><div class="desc"></div><div id="orS">'+orSup()+'</div></div></div>';
  h+='<div style="height:16px"></div>'+card('Товари','Підказка — скільки радить замовити платформа: потреба на '+nf((OR.settings||{}).cover_months||5,0)+' міс. за темпом продажу мінус залишок і те, що в дорозі.'+(ed?' Натисніть на товар, щоб змінити кількість і побачити подробиці.':''),bas+orTable(),'');
  if(ORnv.length)h+='<div style="height:16px"></div>'+card('Новинки','Входять у той самий контейнер і в підсумок по постачальниках',orNew());
  if(ed||ORnote)h+='<div style="height:16px"></div>'+card('Примітка','',ed?'<textarea class="ornote" data-onote rows="2" maxlength="2000" placeholder="Що важливо знати про це замовлення">'+esc(ORnote)+'</textarea>':'<div>'+esc(ORnote)+'</div>');
  if(ed)h+='<div class="cbsv orsv">'+(ORconf?'<span class="orwarn">Після передачі постачальникам замовлення не можна буде змінити.</span><button class="cbb" data-osave="передано">Так, передати</button><button class="cbtn" data-oconf="0">Скасувати</button>':
      '<button class="cbb" data-osave="'+(o?esc(o.status):'чернетка')+'">Зберегти'+(o&&o.status!=='чернетка'?'':' чернетку')+'</button>'+(o&&o.status==='погоджено'?'':'<button class="cbtn" data-osave="погоджено">Погоджено</button>'))+
    '<span class="mut" id="orst">'+esc(ORsaving?'Зберігаю…':ORmsg||(ORdirty?'Є незбережені зміни':''))+'</span></div>';
  h+='<div class="card orfin"><h3>Що далі з замовленням</h3><div class="orfl">'+
    '<div class="orfi"><button class="cbtn" data-odl="1">Завантажити файл Excel</button><span class="mut">Файл для постачальників англійською: товари, штуки, коробки, об’єм. Замовлення при цьому не змінюється.'+(ld?' Останній раз: '+ld+'.':'')+'</span></div>'+
    (ed?'<div class="orfi"><button class="cbtn" data-oreset="1">Повернути розрахунок платформи</button><span class="mut">Стирає всі ваші правки кількостей і знову ставить підказки платформи. Перед цим буде запит на підтвердження.</span></div>':'')+
    (ed&&window.__tabloOrderSave?'<div class="orfi"><button class="cbtn" data-ofin="1">Закрити й почати нове</button><span class="mut">Коли замовлення передано постачальникам: воно зберігається як передане й більше не змінюється, а на екрані починається наступне. Буде запит на підтвердження.</span></div>':'')+
    '</div>'+(o&&o.updated_at?'<div class="mut" style="margin-top:12px;font-size:13px">'+esc(o.code||'')+' · змінено '+dtm(o.updated_at)+(o.updated_by?' · '+esc(o.updated_by):'')+'</div>':'')+'</div>';
  return h}
function orRefresh(){var c=document.getElementById('orC'),s=document.getElementById('orS');if(c){var a=document.activeElement,isR=a&&a.hasAttribute&&a.hasAttribute('data-ores');if(!isR)c.innerHTML=orCont();else{var t=c.cloneNode(false);t.innerHTML=orCont();c.querySelector('.orbar').outerHTML=t.querySelector('.orbar').outerHTML;c.querySelector('.orks').querySelectorAll('.ork').forEach(function(el,i){if(!el.querySelector('[data-ores]'))el.innerHTML=t.querySelector('.orks').children[i].innerHTML});var kh=c.querySelector('.orkh');if(kh)kh.outerHTML=t.querySelector('.orkh').outerHTML}}
  if(s)s.innerHTML=orSup();var st=document.getElementById('orst');if(st)st.textContent=ORdirty?'Є незбережені зміни':''}
function orRowUpd(sku){var i=orItems().filter(function(x){return x.sku===sku})[0];if(!i)return;var c=orRowCells(i),k=sku;
  var v=document.getElementById('orv_'+k),m=document.getElementById('orm_'+k),w=document.getElementById('orw_'+k),r=document.getElementById('or_'+k);
  if(v)v.textContent=c.v;if(m)m.textContent=c.m;if(w)w.textContent=c.w;if(r)r.classList.toggle('orw',!!c.w);
  var y=document.getElementById('ory_'+k);if(y){var q=+ORq[k]||0;y.classList.toggle('on',q>0);y.classList.toggle('need',!!c.w);y.placeholder=c.w?'Чому стільки? Бажано пояснити':'Чому (необов’язково)'}}
document.addEventListener('input',function(e){var x=e.target;if(!x||!x.getAttribute||!OR)return;
  if(x.hasAttribute('data-oq')){var k=x.getAttribute('data-oq'),v=Math.max(0,Math.round(+x.value||0));ORq[k]=v;ORdirty=1;ORmsg='';orRowUpd(k);orRefresh();return}
  if(x.hasAttribute('data-ores')){ORres=Math.max(0,+x.value||0);ORdirty=1;orRefresh();return}
  if(x.hasAttribute('data-onote')){ORnote=x.value;ORdirty=1;return}
  if(x.hasAttribute('data-oln')){ORln[x.getAttribute('data-oln')]=x.value;ORdirty=1;ORmsg='';return}
  if(x.hasAttribute('data-oall')){ORall=x.checked?1:0;render();return}
  if(x.hasAttribute('data-onv')){var p=x.getAttribute('data-onv').split('|'),it=ORnv[+p[0]];if(!it)return;it[p[1]]=(p[1]==='qty'||p[1]==='vol')?Math.max(0,+x.value||0):x.value;ORdirty=1;var c=document.getElementById('ornv_'+p[0]);if(c)c.textContent=m3((+it.qty||0)*(+it.vol||0));orRefresh()}});
function orPayload(status){var o=OR.order,L=[];orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q>0){var ln={sku:i.sku,qty:q},nt=String(ORln[i.sku]||'').trim();if(nt)ln.note=nt;L.push(ln)}});
  ORnv.forEach(function(x){if((+x.qty||0)>0&&String(x.name||'').trim())L.push({line_kind:'новинка',item_name:String(x.name).trim(),supplier:String(x.supplier||'').trim(),qty:+x.qty,unit_volume_m3:+x.vol||0,note:x.note||''})});
  var p={status:status,note:ORnote||'',lines:L};if(o&&o.order_id)p.order_id=o.order_id;return p}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ohint],[data-oadd],[data-odel],[data-osave],[data-oconf]');if(!t||!OR)return;
  if(t.hasAttribute('data-ohint')){var k=t.getAttribute('data-ohint'),i=orItems().filter(function(x){return x.sku===k})[0];if(!i)return;ORq[k]=orHint(i);ORdirty=1;var f=document.querySelector('input[data-oq="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');if(f)f.value=ORq[k];orRowUpd(k);orRefresh();return}
  if(t.hasAttribute('data-oadd')){ORnv.push({name:'',supplier:'',qty:0,vol:0});ORdirty=1;render();return}
  if(t.hasAttribute('data-odel')){ORnv.splice(+t.getAttribute('data-odel'),1);ORdirty=1;render();return}
  if(t.hasAttribute('data-oconf')){ORconf=t.getAttribute('data-oconf')==='1'?1:0;render();return}
  if(t.hasAttribute('data-osave')&&window.__tabloOrderSave&&!ORsaving){var stt=t.getAttribute('data-osave');ORsaving=1;ORconf=0;render();
    window.__tabloOrderSave(orPayload(stt)).then(function(r){ORsaving=0;var b=Object.assign({},OR,{order:r&&r.order||OR.order});if(r&&r.order){var os=(OR.orders||[]).filter(function(x){return x.order_id!==r.order.order_id});os.unshift({order_id:r.order.order_id,code:r.order.code,status:r.order.status,updated_at:r.order.updated_at});b.orders=os;if(r.order.status==='передано')b.can_edit=false}
      orSet(b);var d=new Date();ORmsg='Збережено о '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);render()})
      .catch(function(x){ORsaving=0;ORmsg='Не вдалося зберегти: '+((x&&x.message)||'помилка');render()})}});
/* «Оновити», автооновлення (чернетку може змінити Claude, поки сторінка відкрита) і «Очистити й почати нове» (18.12) */
var ORremote='';
function orCurId(){return OR&&OR.order&&OR.order.order_id||null}
function orStamp(b){var o=b&&b.order;return o?o.order_id+'|'+(o.updated_at||'')+'|'+(o.status||''):'new|'+((b&&b.orders||[])[0]||{}).order_id}
function orPoll(){if(S.tab!=='order'||S.card||!OR||ORbusy||ORsaving||document.hidden||!window.__tabloOrderLoad)return;var id=orCurId(),was=orStamp(OR);
  window.__tabloOrderLoad(id).then(function(b){if(!OR||ORbusy||ORsaving||orCurId()!==id||orStamp(OR)!==was||orStamp(b)===was)return;var who=(b.order&&b.order.updated_by)||'хтось інший';
    if(ORdirty){ORremote=who;render();return}
    var a=document.activeElement;if(a&&a.matches&&a.matches('input[data-oq],input[data-oln],input[data-onv],textarea[data-onote],input[data-ores]')){ORremote=who;render();return}
    orSet(b);ORremote='';ORmsg='Оновлено: зміни від '+who;render()}).catch(function(){})}
setInterval(orPoll,45000);document.addEventListener('visibilitychange',function(){if(!document.hidden)orPoll()});
/* Ігор 19.12: «Скинути правки» повертає розрахунок платформи; «Завершити й почати нове» з вікном підтвердження; файл замовлення формується на льоту */
function orAsk(title,text,chk,btn,fn){var d=document.createElement('div');d.className='ormd';d.innerHTML='<div class="ormb" role="dialog" aria-modal="true"><h3></h3><p></p>'+(chk?'<label><input type="checkbox"> <span></span></label>':'')+'<div class="ormf"><button type="button" class="cbtn" data-x="0">Скасувати</button><button type="button" class="cbb" data-x="1"'+(chk?' disabled':'')+'></button></div></div>';
  d.querySelector('h3').textContent=title;d.querySelector('p').textContent=text;if(chk)d.querySelector('label span').textContent=chk;var ok=d.querySelector('[data-x="1"]');ok.textContent=btn;
  d.addEventListener('change',function(){ok.disabled=!d.querySelector('input').checked});
  d.addEventListener('click',function(e){var x=e.target.closest('[data-x]');if(!x&&e.target!==d)return;document.body.removeChild(d);if(x&&x.getAttribute('data-x')==='1')fn()});document.body.appendChild(d);d.querySelector('[data-x="0"]').focus()}
function orCrc(u){var c,t=orCrc.t;if(!t){t=orCrc.t=[];for(var n=0;n<256;n++){c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function orZip(files){var enc=new TextEncoder(),parts=[],cen=[],off=0;function le(n,b){var a=[];for(var i=0;i<b;i++)a.push((n>>>(8*i))&255);return a}
  files.forEach(function(f){var nm=enc.encode(f[0]),dt=enc.encode(f[1]),crc=orCrc(dt),hd=[].concat([80,75,3,4],le(20,2),le(0x800,2),le(0,2),le(0,2),le(33,2),le(crc,4),le(dt.length,4),le(dt.length,4),le(nm.length,2),le(0,2));
    parts.push(new Uint8Array(hd),nm,dt);cen.push(new Uint8Array([].concat([80,75,1,2],le(20,2),le(20,2),le(0x800,2),le(0,2),le(0,2),le(33,2),le(crc,4),le(dt.length,4),le(dt.length,4),le(nm.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(off,4))),nm);off+=hd.length+nm.length+dt.length});
  var cs=0;cen.forEach(function(x){cs+=x.length});parts=parts.concat(cen);parts.push(new Uint8Array([].concat([80,75,5,6],le(0,2),le(0,2),le(files.length,2),le(files.length,2),le(cs,4),le(off,4),le(0,2))));
  return new Blob(parts,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function orXlsx(rows){var x=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')};
  var sh='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="24" customWidth="1"/><col min="2" max="2" width="16" customWidth="1"/><col min="3" max="3" width="48" customWidth="1"/><col min="4" max="8" width="15" customWidth="1"/><col min="9" max="9" width="40" customWidth="1"/></cols><sheetData>'+
    rows.map(function(r){return '<row>'+r.map(function(v){return typeof v==='number'&&isFinite(v)?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+x(v)+'</t></is></c>'}).join('')+'</row>'}).join('')+'</sheetData></worksheet>';
  return orZip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Order" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml',sh]])}
function orRowsOut(){var R=[['Supplier','SKU','Item','Qty, pcs','Pcs per carton','Cartons','Unit volume, m3','Total volume, m3','Note']],L=[];
  orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q<=0)return;var pc=+i.pcs_per_carton||0,uv=+i.unit_volume_m3||0;L.push([i.supplier||'',i.sku,i.name_en||i.name||i.sku,q,pc||'',pc?Math.ceil(q/pc):'',uv,Math.round(q*uv*1000)/1000,ORln[i.sku]||''])});
  ORnv.forEach(function(n){if(n.qty>0)L.push([n.supplier||'','',n.name||'',n.qty,'','',n.vol||0,Math.round(n.qty*(n.vol||0)*1000)/1000,n.note||''])});
  L.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:b[7]-a[7]});return R.concat(L)}
window.__tabloOrderRowsOut=orRowsOut;
function orDownload(){var rows=orRowsOut();if(rows.length<2){ORmsg='У замовленні ще немає товарів.';render();return}var o=OR.order,d=new Date(),z=function(n){return (n<10?'0':'')+n},nm='zamovlennia-'+(o&&o.code?String(o.code).replace(/[^0-9A-Za-zА-Яа-яІіЇїЄєҐґ_-]+/g,'-')+'-':'')+d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'.xlsx';
  var a=document.createElement('a');a.href=URL.createObjectURL(orXlsx(rows));a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);document.body.removeChild(a)},500);
  if(window.__tabloOrderDownloaded){var c=orCalc(),L=[];orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q>0)L.push({sku:i.sku,qty:q})});var pl={basis:+ORbasis,lines:L,totals:{positions:L.length,units:c.units,goods_m3:Math.round(c.g*1000)/1000}};if(o&&o.order_id)pl.order_id=o.order_id;
    window.__tabloOrderDownloaded(pl).then(function(r){if(r&&r.last_download&&OR){OR.last_download=r.last_download;render()}}).catch(function(){})}}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-odl],[data-oreset],[data-obasis],[data-ofin]');if(!t||!OR)return;
  if(t.hasAttribute('data-odl')){orDownload();return}
  if(t.hasAttribute('data-obasis')){var nb=t.getAttribute('data-obasis');if(nb===ORbasis)return;ORbasis=nb;if(ORauto&&!ORdirty)orFill();render();return}
  if(t.hasAttribute('data-ofin')){if(ORsaving||ORbusy)return;
    orAsk('Завершити це замовлення й почати нове?','Замовлення буде позначено як передане постачальникам, змінити його вже не можна. Замовлене врахується в наступному розрахунку, і екран покаже новий розрахунок платформи.','Так, із цим замовленням закінчено, переходжу до нового','Завершити й почати нове',function(){
      ORsaving=1;ORmsg='';render();window.__tabloOrderSave(orPayload('передано')).then(function(){ORsaving=0;OR=null;S.oid=null;ORmsg='Замовлення завершено. Нижче новий розрахунок платформи.';orLoad(null,true);render()})
        .catch(function(x){ORsaving=0;ORmsg='Не вдалося завершити: '+((x&&x.message)||'помилка');render()})});return}
  var has=!!(OR.order&&OR.order.order_id);
  orAsk('Скинути правки?','Кількості повернуться до розрахунку платформи. Ваші правки й пояснення до рядків зникнуть.','','Скинути',function(){
    if(!has||!window.__tabloOrderClear){orFill();ORdirty=0;ORauto=1;ORmsg='Правки скинуто.';render();return}
    ORbusy=1;ORmsg='';render();window.__tabloOrderClear().then(function(r){ORbusy=0;ORremote='';if(r&&r.settings){orSet(Object.assign({},r,{order:null,can_edit:(r.level||OR.level)==='працює'}));ORmsg='Правки скинуто.';render()}else{OR=null;ORmsg='Правки скинуто.';orLoad(null,true);render()}})
      .catch(function(x){ORbusy=0;ORmsg='Не вдалося скинути: '+((x&&x.message)||'помилка');render()})})});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-orel],[data-oclear]');if(!t||!OR)return;
  if(t.hasAttribute('data-orel')){if(ORdirty&&!window.confirm('Є незбережені зміни. Оновити без збереження?'))return;var id=orCurId();ORremote='';ORmsg='';orLoad(id,true);render();return}
  if(ORsaving||ORbusy||!window.__tabloOrderClear)return;
  orAsk('Завершити це замовлення й почати нове?','Усі чернетки й попередні замовлення на платформі буде видалено назавжди. Залишиться тільки останнє передане постачальникам замовлення. Повернути видалене не можна.','Так, із цим замовленням закінчено, переходжу до нового','Завершити й почати нове',function(){
  ORbusy=1;ORmsg='';render();
  window.__tabloOrderClear().then(function(r){ORbusy=0;ORremote='';if(r&&r.settings){orSet(Object.assign({},r,{order:null,can_edit:(r.level||OR.level)==='працює'}));ORmsg='Почато нове замовлення'+(r.deleted?': видалено попередніх '+num(r.deleted):'')+'.';render()}else{var m='Очищено'+(r&&r.deleted?': видалено замовлень '+num(r.deleted):'')+'.';OR=null;ORmsg=m;orLoad(null,true);render()}})
    .catch(function(x){ORbusy=0;ORmsg='Не вдалося очистити: '+((x&&x.message)||'помилка');render()})})});
/* вибір замовлення: S.oid не тримаємо в адресі, лише в пам'яті */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-set^="oid="]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();var v=t.getAttribute('data-set').slice(4);
  if(ORdirty&&!window.confirm('Є незбережені зміни. Перейти без збереження?'))return;
  if(v==='new'){var b=Object.assign({},OR,{order:null,can_edit:OR.level==='працює'});orSet(b);render()}else{OR=null;orLoad(+v,true);render()}},true);
/* кнопка «за місцем» на «Замовлення зараз» */
/* «Тест калькулятора», етап 1 (19.12): одне вікно поставки. Договір /mnt/project-files/arkhitektor/kalkulyator-test-paket-dohovir-2026-12-19.md. Сторінка нічого не рахує й не пише. */
var CT=null,CTid='',CTbusy=0,CTerr='',CTlist=null;
function ctLoad(id){if(CTbusy||!window.__tabloCalcTest)return;CTbusy=1;CTerr='';var want=id||'';
  (want?window.__tabloCalcTest.load(want):window.__tabloCalcTest.list()).then(function(b){CTbusy=0;
    if(b&&b.error&&!b.shipments){CTerr=String(b.error);CT=null;render();return}
    if(b&&b.shipments)CTlist=b.shipments;
    if(!want){var L=ctShips(),cl=L.filter(function(x){return /закрит/i.test(x.status||'')}),f=cl.length?cl[cl.length-1]:L[L.length-1];if(f){ctLoad(f.id);return}CTerr='Поставок ще немає';render();return}
    if(b&&b.error){CTerr=String(b.error);render();return}
    CT=b;CTid=want;render()}).catch(function(x){CTbusy=0;CTerr=(x&&x.message)||'помилка';render()})}
function ctShips(){return (CTlist||[]).filter(function(x){return x.kind!=='службовий запис'}).sort(function(a,b){return String(a.date||'')<String(b.date||'')?-1:1})}
var CTS={'зійшлось':['ok','Зійшлось'],'увага':['wr','Увага'],'не зійшлось':['bd','Не зійшлось'],'немає даних':['nd','Немає даних'],'є':['ok','є'],'прочитано':['ok','прочитано'],'немає':['bd','немає'],'є питання':['wr','є питання']};
function ctSt(s){var c=CTS[s]||['nd',s||'—'];return '<span class="cts '+c[0]+'"><i></i>'+esc(c[1])+'</span>'}
function ctN(v,d){return v==null||v===''||isNaN(+v)?'—':nf(+v,d==null?2:d)}
function ctZ(v){return v==null||isNaN(+v)?'—':nf(+v,2)+' zł'}
function ctD(d){return d?dmy(String(d).slice(0,10)):'—'}
function ctVal(c){if(c.value==null&&c.expected==null)return '';var u=c.unit?' '+esc(c.unit):'',fv=function(v){return typeof v==='number'?ctN(v,v%1?2:0):esc(String(v))};
  if(c.value!=null&&c.expected!=null&&c.value===c.expected)return fv(c.value)+u;return (c.value!=null?fv(c.value):'—')+(c.expected!=null?' <span class="mut">проти '+fv(c.expected)+'</span>':'')+u}
function ctSrc(o,L){if(!o)return '';if(typeof o==='string')return '<div class="note" style="margin-top:10px">Джерело: '+esc(o)+'</div>';var K=Object.keys(o).filter(function(k){return o[k]!=null&&o[k]!==''});if(!K.length)return '';
  return '<div style="height:16px"></div><div class="card"><h3>Звідки цифри</h3><table class="pnt"><tbody>'+K.map(function(k){return '<tr><td>'+esc((L&&L[k])||k)+'</td><td class="mut" style="padding-left:14px">'+esc(String(o[k]))+'</td></tr>'}).join('')+'</tbody></table></div>'}
function ctAny(v){if(v==null)return '—';if(typeof v==='number')return ctN(v,Math.abs(v)%1?2:0);if(typeof v==='object')return esc(JSON.stringify(v));return esc(String(v))}
var CTK={article:'Товар',name:'Назва',supplier:'Постачальник',value:'Є',expected:'Очікували',diff:'Різниця',diff_pct:'Різниця, %',diff_pln:'Різниця, zł',text:'Пояснення',unit_cost_pln:'Собівартість шт.',prev_unit_cost_pln:'Попередня',document:'Документ',currency:'Валюта',paid:'Оплачено',invoiced:'За інвойсами',invoices:'За інвойсами',prev_batch:'Попередня поставка',invoice:'Інвойс',exchange_rate:'Курс',rate:'Курс',nbp_rate:'Курс NBP',date:'Дата',payment_date:'Дата оплати',amount:'Сума',amount_pln:'Сума, zł',state:'Стан',cost_type:'Тип витрати',batch:'Поставка',qty:'Кількість',volume_m3:'Об’єм, м³'};
function ctItems(I){if(!I||!I.length)return '';var objs=I.filter(function(x){return x&&typeof x==='object'&&!Array.isArray(x)});
  if(objs.length!==I.length)return '<div style="height:16px"></div><div class="card"><h3>Подробиці</h3>'+I.map(function(x){return '<div class="ctli">'+ctAny(x)+'</div>'}).join('')+'</div>';
  var K=[];objs.forEach(function(o){Object.keys(o).forEach(function(k){if(K.indexOf(k)<0&&o[k]!==null&&typeof o[k]!=='object')K.push(k)})});K=K.slice(0,6);
  return '<div style="height:16px"></div><div class="card"><h3>Подробиці</h3><div class="tw"><table class="pnt"><thead><tr>'+K.map(function(k,i){return '<th'+(i?' class="r"':'')+'>'+esc(CTK[k]||k)+'</th>'}).join('')+'</tr></thead><tbody>'+objs.map(function(o){return '<tr>'+K.map(function(k,i){var v=o[k];return '<td'+(i?' class="r"':'')+'>'+(k==='state'?ctSt(v):k==='article'?esc(pname(String(v))||String(v)):ctAny(v))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div></div>'}
function ctGood(a){return ((CT&&CT.goods)||[]).filter(function(g){return g.article===a})[0]}
function ctGn(g){return g.name||g.name_listing||g.article}
function pageCalcTest(){if(CNct){CNct=0;CT=null;CTerr=''}myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  if(!myaHas('calc'))return '<div class="card"><h3>Немає доступу до калькулятора собівартості</h3><div class="mut">Доступ до дій дають Ігор і Тетяна Чубар.</div></div>';
  if(!window.__tabloCalcTest)return '<div class="card"><div class="mut">Тестовий пакет даних ще не підключено.</div></div>';
  if(!CT&&!CTerr)ctLoad(CTid);
  if(CTerr&&!CT)return '<div class="card"><div class="mut">Не вдалося відкрити поставку: '+esc(CTerr)+'</div></div>';
  if(!CT)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  var H=CT.header||{},C=CT.checks||[],D=CT.documents||[],G=CT.goods||[],X=CT.costs||[],Rz=CT.result||{},L=ctShips(),closed=/закрит/i.test(H.status||'');
  var top='<div class="mtop">'+(L.length>1?dd('Поставка',H.title||H.id,L.map(function(x){return {t:(x.title||x.id)+' · '+ctD(x.date)+(x.missing?' · '+x.missing:''),on:x.id===CTid,set:'ctid='+x.id}})):'<b>'+esc(H.title||H.id||'')+'</b>')+
    '<span class="pill '+(closed?'up':'na')+'">'+esc(H.status||'—')+'</span><span class="mut">прибуття '+ctD(H.date)+(H.suppliers&&H.suppliers.length?' · '+H.suppliers.map(esc).join(', '):'')+'</span><span class="pill na">тест, лише перегляд</span></div>';
  /* смуга перевірок: видна завжди, незійдені першими */
  var ord={'не зійшлось':0,'увага':1,'немає даних':2,'зійшлось':3},Cs=C.slice().sort(function(a,b){return (ord[a.state]==null?2:ord[a.state])-(ord[b.state]==null?2:ord[b.state])}),cnt={};C.forEach(function(c){cnt[c.state]=(cnt[c.state]||0)+1});
  var sum=['не зійшлось','увага','немає даних','зійшлось'].filter(function(s){return cnt[s]}).map(function(s){return ctSt(s)+' <b>'+cnt[s]+'</b>'}).join('<span class="ctsep"></span>');
  var chk='<div class="card ctchk"><div class="cthd"><h3>Перевірки</h3><div class="ctsum">'+sum+'</div></div>'+(function(){var bad=Cs.filter(function(c){return c.state!=='зійшлось'}),ok=Cs.filter(function(c){return c.state==='зійшлось'});
    return (bad.length?'<div class="ctgrid">'+bad.map(function(c){var k=(CTS[c.state]||['nd'])[0];return '<button type="button" class="ctc '+k+'" data-pn="j:v|'+esc(c.key)+'"><span class="ctct"><i></i>'+esc(c.title||c.key)+'</span><span class="ctcv">'+ctVal(c)+'</span></button>'}).join('')+'</div>':'')+
      (ok.length?'<div class="ctok">'+ok.map(function(c){return '<button type="button" class="ctq" data-pn="j:v|'+esc(c.key)+'"><i></i>'+esc(c.title||c.key)+'</button>'}).join('')+'</div>':'')})()+'</div>';
  /* підсумок */
  var res='<div class="grid rks g3" style="margin-top:16px"><div class="card rk"><div class="kl">Собівартість поставки</div><div class="kv">'+ctZ(Rz.total_cost_pln)+'</div><div class="ks">'+nn(Rz.positions)+' позицій · '+nn(Rz.qty)+' шт</div></div>'+
    '<div class="card rk"><div class="kl">Закупівля</div><div class="kv">'+ctZ(Rz.purchase_pln)+'</div><div class="ks">кількість × ціна × курс</div></div>'+
    '<div class="card rk"><div class="kl">Витрати в собівартості</div><div class="kv">'+ctZ(Rz.costs_in_cost_pln)+'</div><div class="ks">'+(Rz.costs_share_pct!=null?ctN(Rz.costs_share_pct,1)+' % до закупівлі · ':'')+'поза собівартістю '+ctZ(Rz.costs_out_pln)+'</div></div></div>';
  /* товари */
  var gt='<div class="tw"><table class="ort ctt"><tr><th>Товар</th><th>Кількість</th><th>Закупівля, zł</th><th>Об’єм штуки, м³<br>пак-лист / каталог</th><th>Собівартість<br>штуки</th><th>Проти<br>попередньої</th></tr>'+G.map(function(g){var p=g.prev,dp=p&&p.diff_pct!=null?+p.diff_pct:null;
    return '<tr class="orr" data-pn="j:g|'+esc(g.article)+'"><td class="orn"><b>'+esc(ctGn(g))+'</b><span class="mut">'+esc(g.article)+(g.supplier?' · '+esc(g.supplier):'')+'</span></td><td>'+nn(g.qty)+'</td><td>'+ctN(g.purchase_pln)+'</td><td>'+ctN(g.unit_volume_pl_m3,3)+' / '+ctN(g.unit_volume_platform_m3,3)+(g.volume_mismatch?' <span class="pill down">розходяться</span>':'')+'</td><td><b>'+ctZ(g.unit_cost_rounded!=null?g.unit_cost_rounded:g.unit_cost_pln)+'</b></td><td>'+(dp==null?'<span class="mut">першa поставка</span>':'<span class="pill '+(Math.abs(dp)>15?'down':'na')+'">'+(dp>0?'+':dp<0?'−':'')+ctN(Math.abs(dp),1)+' %</span>')+'</td></tr>'}).join('')+'</table></div>';
  /* витрати за типом */
  var T={},TO=[];X.forEach(function(x){var k=x.cost_type||'Інше';if(!T[k]){T[k]={k:k,n:0,s:0,inc:x.in_cost,dr:x.driver_effective||x.driver,mm:0};TO.push(T[k])}T[k].n++;T[k].s+=+x.amount_pln||0;if(x.rule_mismatch)T[k].mm++});
  TO.sort(function(a,b){return (b.inc?1:0)-(a.inc?1:0)||b.s-a.s});var DRV={CBM:'за об’ємом','вартість':'за вартістю','шт':'за штуками'};
  var ct='<div class="tw"><table class="ort ctt"><tr><th>Тип витрати</th><th>Рядків</th><th>Сума, zł</th><th>У собівартості</th><th>Як ділиться</th></tr>'+TO.map(function(t){return '<tr class="orr" data-pn="j:t|'+esc(t.k)+'"><td class="orn"><b>'+esc(t.k)+'</b>'+(t.mm?'<span class="pill down">позначка не за правилом типу</span>':'')+'</td><td>'+t.n+'</td><td>'+ctN(t.s)+'</td><td>'+(t.inc?'так':'<span class="mut">ні</span>')+'</td><td>'+(t.inc?esc(DRV[t.dr]||t.dr||'—'):'<span class="mut">—</span>')+'</td></tr>'}).join('')+'</table></div>';
  /* документи */
  var DK={},DO=[];D.forEach(function(d){var k=d.kind||'Документ';if(!DK[k]){DK[k]={k:k,L:[]};DO.push(DK[k])}DK[k].L.push(d)});
  var dc='<div class="ctdocs">'+DO.map(function(g){var bad=g.L.filter(function(d){return d.state==='немає'||d.state==='є питання'}).length;return '<button type="button" class="ctd" data-pn="j:d|'+esc(g.k)+'"><b>'+esc(g.k)+'</b><span class="mut">'+g.L.length+' '+(bad?'· бракує або є питання: '+bad:'· усі є')+'</span>'+ctSt(bad?(g.L.some(function(d){return d.state==='немає'})?'немає':'є питання'):'є')+'</button>'}).join('')+'</div>';
  var all=C.length&&C.every(function(c){return c.state==='зійшлось'||c.state==='увага'});
  var act='<div class="card orfin"><h3>Закрити поставку</h3><div class="orfl"><div class="orfi"><button class="cbtn" disabled>'+(closed?'Поставку закрито':'Закрити поставку')+'</button><span class="mut">'+(closed?'Ця поставка вже закрита'+(H.closed_at?' '+ctD(H.closed_at):'')+'. ':'')+'На тестовій сторінці кнопка не працює: сторінка нічого не записує. У робочій версії вона стане доступною, коли всі перевірки зійдуться'+(all?' (зараз так і є)':'')+', а після закриття з’явиться файл для BaseLinker.</span></div></div></div>';
  return top+chk+res+'<div style="height:16px"></div>'+card('Товари поставки','Натисніть на товар: закупівля, об’єм, розподіл витрат і джерело кожної цифри',gt)+'<div style="height:16px"></div><div class="row">'+card('Витрати поставки','Чи входить у собівартість і як ділиться, визначає тип витрати',ct)+card('Документи поставки','Читання документів з’явиться на другому етапі',dc)+'</div>'+act+
    '<div class="mut al3f">'+esc((CT.meta||{}).stage||'')+((CT.meta||{}).generated_at?' · дані на '+dtm(CT.meta.generated_at):'')+'</div>'}
function ctTitle(id){var i=id.indexOf('|'),ty=id.slice(0,i),k=id.slice(i+1);if(ty==='v'){var c=((CT&&CT.checks)||[]).filter(function(x){return x.key===k})[0];return esc(c?c.title||k:k)}if(ty==='g'){var g=ctGood(k);return esc(g?ctGn(g):k)}return esc(k)}
function ctBody(id){if(!CT)return '';var i=id.indexOf('|'),ty=id.slice(0,i),k=id.slice(i+1),X=CT.costs||[];
  function f(l,v,sub){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
  if(ty==='v'){var c=(CT.checks||[]).filter(function(x){return x.key===k})[0];if(!c)return '';var u=c.unit?' '+esc(c.unit):'';
    return '<div class="card"><div>'+ctSt(c.state)+'</div><div class="opg">'+(c.value!=null?f('Є',(typeof c.value==='number'?ctN(c.value):esc(String(c.value)))+u):'')+(c.expected!=null?f('Має бути',(typeof c.expected==='number'?ctN(c.expected):esc(String(c.expected)))+u):'')+(c.diff_pct!=null?f('Різниця',(c.diff_pct>0?'+':c.diff_pct<0?'−':'')+ctN(Math.abs(c.diff_pct),1)+' %'):'')+(c.tolerance?f('Допуск',esc(String(c.tolerance))):'')+'</div>'+(c.text?'<div class="note" style="margin-top:12px">'+esc(c.text)+'</div>':'')+'</div>'+ctItems(c.items)+ctSrc(c.source)}
  if(ty==='g'){var g=ctGood(k);if(!g)return '';var p=g.prev;
    var h='<div class="card"><div class="mut">'+esc(g.article)+(g.supplier?' · '+esc(g.supplier):'')+'</div><div class="opg">'+f('Собівартість штуки',ctZ(g.unit_cost_rounded!=null?g.unit_cost_rounded:g.unit_cost_pln),'точно '+ctN(g.unit_cost_pln,4))+f('Кількість',nn(g.qty)+' шт')+f('Попередня поставка',p?ctZ(p.unit_cost_pln):'—',p?esc(p.batch||'')+' · '+ctD(p.date)+(p.diff_pct!=null?' · '+(p.diff_pct>0?'+':'')+ctN(p.diff_pct,1)+' %':''):'')+f('Середня після приймання',ctZ(g.avg_after_pln),g.avg_before_pln==null?'попередній залишок продано до приймання':'до приймання '+ctZ(g.avg_before_pln))+'</div></div>';
    h+='<div style="height:16px"></div><div class="card"><h3>З чого складається</h3><table class="pnt"><tbody><tr><td>Закупівля</td><td class="r"><b>'+ctZ(g.purchase_pln)+'</b></td></tr><tr><td class="mut">'+nn(g.qty)+' шт × '+ctN(g.price)+' '+esc(g.currency||'')+' × курс '+ctN(g.exchange_rate,4)+'</td><td class="r mut">інвойс '+esc(g.invoice||'—')+' · оплата '+ctD(g.payment_date)+'</td></tr><tr><td>Витрати постачальника й товару</td><td class="r">'+ctZ(g.supplier_costs_pln)+'</td></tr><tr><td>Витрати всієї поставки</td><td class="r">'+ctZ(g.batch_costs_pln)+'</td></tr><tr><td><b>Разом</b></td><td class="r"><b>'+ctZ(g.total_cost_pln)+'</b></td></tr></tbody></table>'+(g.costs_share_pct!=null?'<div class="note" style="margin-top:10px">Витрати становлять '+ctN(g.costs_share_pct,1)+' % від закупівлі.</div>':'')+'</div>';
    h+='<div style="height:16px"></div><div class="card"><h3>Об’єм</h3><div class="opg">'+f('У поставці',ctN(g.volume_m3)+' м³',esc(g.volume_from||''))+f('Штука за пак-листом',ctN(g.unit_volume_pl_m3,4)+' м³')+f('Штука в каталозі платформи',ctN(g.unit_volume_platform_m3,4)+' м³',g.diff_platform_pct!=null?'різниця '+ctN(g.diff_platform_pct,1)+' %':'')+f('Штука в довіднику калькулятора',ctN(g.unit_volume_calc_ref_m3,4)+' м³',g.diff_calc_ref_pct!=null?'різниця '+ctN(g.diff_calc_ref_pct,1)+' %':'')+'</div>'+(g.volume_mismatch?'<div class="orwarn" style="margin-top:12px">Об’єм штуки за пак-листом і за каталогом розходяться.</div>':'')+'</div>';
    var A=[];X.forEach(function(x){(x.allocation||[]).forEach(function(a){if(a.article===k)A.push({x:x,a:a})})});A.sort(function(m,n){return (+n.a.amount_pln||0)-(+m.a.amount_pln||0)});
    if(A.length)h+='<div style="height:16px"></div><div class="card"><h3>Які витрати лягли на товар</h3><div class="tw"><table class="pnt"><thead><tr><th>Витрата</th><th class="r">Частка</th><th class="r">Сума, zł</th></tr></thead><tbody>'+A.map(function(m){return '<tr><td>'+esc(m.x.cost_type||'')+' <span class="mut">· '+esc(m.x.payee||m.x.document||'')+'</span></td><td class="r mut">'+ctN(m.a.share_pct,1)+' %</td><td class="r">'+ctN(m.a.amount_pln)+'</td></tr>'}).join('')+'</tbody></table></div></div>';
    return h+ctSrc(g.source,{qty:'Кількість',price:'Ціна',exchange_rate:'Курс',volume:'Об’єм',unit_volume_calc_ref:'Об’єм штуки, довідник',unit_volume_platform:'Об’єм штуки, каталог',costs:'Витрати',prev:'Попередня поставка',avg:'Середня собівартість'})}
  if(ty==='t'){var L=X.filter(function(x){return (x.cost_type||'Інше')===k}),rl=(CT.cost_types||[]).filter(function(t){return t.cost_type===k})[0],DRV={CBM:'за об’ємом','вартість':'за вартістю','шт':'за штуками'},s=0;L.forEach(function(x){s+=+x.amount_pln||0});
    var h2='<div class="card"><div class="opg">'+f('Разом',ctZ(s),L.length+' рядків')+f('У собівартості',L[0]&&L[0].in_cost?'так':'ні')+f('Як ділиться',L[0]&&L[0].in_cost?esc(DRV[L[0].driver_effective||L[0].driver]||L[0].driver||'—'):'—')+'</div>'+(rl?'<div class="note" style="margin-top:12px">Правило типу: '+(rl.rule_in_cost==null?'не задано':rl.rule_in_cost?'входить у собівартість, ділиться '+esc(DRV[rl.rule_driver]||rl.rule_driver||''):'у собівартість не входить')+'.</div>':'')+'</div>';
    L.forEach(function(x){h2+='<div style="height:16px"></div><div class="card"><h3>'+esc(x.payee||x.document||'Рядок')+'</h3><div class="desc">'+esc(x.document||'')+' · '+ctD(x.date)+(x.scope_kind?' · '+esc(x.scope_kind)+(x.scope&&x.scope_kind!=='уся поставка'?': '+esc(x.scope_kind==='товар'?(pname(x.scope)||x.scope):x.scope):''):'')+'</div><div class="opg">'+f('Сума',ctZ(x.amount_pln),x.currency&&x.currency!=='PLN'?ctN(x.amount)+' '+esc(x.currency)+' × курс '+ctN(x.exchange_rate,4):'')+(x.attachment?f('Файл','<span style="font-size:13px;font-weight:400;word-break:break-all">'+esc(x.attachment)+'</span>'):'')+'</div>'+(x.rule_mismatch?'<div class="orwarn" style="margin-top:12px">Позначка в рядку не збігається з правилом типу.</div>':'')+(x.comment?'<div class="note" style="margin-top:10px">'+esc(x.comment)+'</div>':'')+
      ((x.allocation||[]).length>1?'<details class="howd" style="margin-top:12px"><summary>Розподіл по товарах</summary><table class="pnt"><tbody>'+x.allocation.map(function(a){var g=ctGood(a.article);return '<tr><td>'+esc(g?ctGn(g):a.article)+'</td><td class="r mut">'+ctN(a.share_pct,1)+' %</td><td class="r">'+ctN(a.amount_pln)+'</td></tr>'}).join('')+'</tbody></table></details>':'')+'</div>'});
    return h2}
  if(ty==='d'){var Dd=(CT.documents||[]).filter(function(d){return (d.kind||'Документ')===k});
    return '<div class="card"><div class="tw"><table class="pnt"><thead><tr><th>Від кого</th><th>Номер</th><th>Дата</th><th class="r">Стан</th></tr></thead><tbody>'+Dd.map(function(d){return '<tr><td>'+esc(d.party||'—')+'</td><td>'+esc(d.number||'—')+(d.attachment?'<div class="mut" style="font-size:12px;word-break:break-all">'+esc(d.attachment)+'</div>':'')+(d.question?'<div class="orwarn" style="margin-top:4px">'+esc(d.question)+'</div>':'')+'</td><td>'+ctD(d.date)+'</td><td class="r">'+ctSt(d.state)+'</td></tr>'}).join('')+'</tbody></table></div><div class="note" style="margin-top:10px">Зараз стан означає лише, що номер і дата документа внесені. Файли платформа почне читати на другому етапі.</div></div>'}
  return ''}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-set^="ctid="]');if(!t)return;var id=t.getAttribute('data-set').slice(5);e.stopPropagation();e.preventDefault();document.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open')});if(id===CTid)return;CT=null;CTerr='';CTid=id;render()},true);
/* Новий калькулятор собівартості (22.12), пробна сторінка, поруч зі старим тестом. Нічого не пише в базу; проба введення живе лише в браузері. Собівартість рахує база.
   Логіка /mnt/project-files/arkhitektor-systemy/kalkulyator-lohika-2026-12-22.md, побажання /mnt/project-files/yunit-ekonomika/pobazhannia-novyi-kalkuliator-2026-12-22.md.
   Правила Ігоря 21–22.12: поточна поставка на видноті й по кроках, архів простим списком, довідники окремо; видно лише те, чого бракує і що не сходиться; закриваємо в день приймання за пак-листами */
var CNv='cur',CNsel='',CNstep='',CNar='',CNref='goods',CNP={},CNB={},CNerr='',CNE={},CNR=null,CNRb=0,CNF=null,CNct=0,CNtm=0,CNL=0;
var CNT={};try{CNT=JSON.parse(localStorage.getItem('tabloCnTry')||'{}')||{}}catch(e){}
function cnSave(){try{localStorage.setItem('tabloCnTry',JSON.stringify(CNT))}catch(e){}}
function cnTry(){var o=CNT[CNsel]||(CNT[CNsel]={inv:[],cost:[],act:{},why:{},a00:''});if(!o.pl)o.pl={};return o}
var CNS=[['inv','Інвойси',['Інвойс постачальника','Підтвердження оплати']],['vol','Об’єм',['Пакувальний лист']],['cost','Витрати',['Рахунок експедитора або послуг','Митна декларація']],['rec','Приймання',['Акт приймання складу']],['fin','Собівартість і закриття',[]]];
var CNDRV={CBM:'за об’ємом','вартість':'за вартістю','шт':'за штуками'};
/* види витрат: чернетка Юніт-економіки 19.12, 21 вид; остання позначка: правило уточнюється */
var CNK=[['Закупівля товару',1,'товар','напряму'],['Додаткові коробки',1,'товари постачальника','за об’ємом',1],['Наліпки від постачальника',1,'товари, яким клеїли','за штуками'],['Забір у постачальника (EXW)',1,'товари постачальника','за об’ємом'],['T1 / DSK',1,'товари постачальника','за об’ємом'],['Фрахт',1,'уся поставка','за об’ємом'],['Порт / THC',1,'уся поставка','за об’ємом'],['Сканування',1,'уся поставка','за об’ємом'],['Страхування вантажу',1,'уся поставка','за вартістю',1],['Брокер і митне оформлення (SAD)',1,'уся поставка','за об’ємом'],['Мито',1,'позиція декларації','за вартістю'],['Розвантаження, перевантаження, палетування',1,'уся поставка','за об’ємом'],['Доставка до складу (остання миля)',1,'уся поставка','за об’ємом'],['Маркування й вкладання інструкцій',1,'товари, яким робили','за штуками'],['Імпортний ПДВ',0],['ПДВ на послуги',0],['Простій, зберігання при затримці',0],['Демередж',0],['Огляд і дорозмитнення затриманого товару',0],['Штрафи',0],['Курсові різниці',0]];
function cnClosed(x){return /закрит/i.test(x&&x.status||'')}
function cnLoadL(){if(CNL||CTlist)return;CNL=1;window.__tabloCalcTest.list().then(function(b){CNL=0;if(b&&b.shipments)CTlist=b.shipments;else CNerr=String(b&&b.error||'порожня відповідь');render()}).catch(function(x){CNL=0;CNerr=(x&&x.message)||'помилка';render()})}
function cnGet(id){if(CNP[id])return CNP[id];if(!CNB[id]){CNB[id]=1;window.__tabloCalcTest.load(id).then(function(b){if(b&&!b.error&&b.goods)CNP[id]=b;else CNP[id]={_err:String(b&&b.error||'порожня відповідь')};render()}).catch(function(x){CNP[id]={_err:(x&&x.message)||'помилка'};render()})}return null}
function cnOpen(){return ctShips().filter(function(x){return !cnClosed(x)&&x.kind==='поставка'})}
/* приклад для кроків: КНТ №2 */
function cnExId(){var L=ctShips().filter(function(x){return cnClosed(x)&&x.kind==='поставка'});return ((L.filter(function(x){return x.title==='КНТ №2'})[0])||L[L.length-1]||{}).id}
function cnEx(m){if(CNE[m])return CNE[m];var S0=cnGet(cnExId());if(!S0)return null;if(S0._err)return S0;var P=JSON.parse(JSON.stringify(S0)),H=P.header;H.status='чернетка';H.closed_at=null;P._ex=m;P._t={e1:'Приклад 1: у дорозі',e2:'Приклад 2: день приймання',e3:'Приклад 3: є проблема'}[m];
  if(m==='e1'){H.acceptance_date=null;H.date=new Date(Date.now()+33*864e5).toISOString().slice(0,10);P.costs=[];P._nc=1;P.documents=(P.documents||[]).filter(function(d){return d.ord<4}).concat([['Рахунок експедитора або послуг',4],['Митна декларація',5],['Акт приймання складу',6]].map(function(k){return {kind:k[0],ord:k[1],state:'немає'}}));P.checks=(P.checks||[]).filter(function(c){return /^volume_|^paid_/.test(c.key)});
    P.goods.forEach(function(g){g.unit_cost_pln=g.unit_cost_rounded=g.avg_after_pln=g.stock_before=null})}
  if(m==='e3'){var g=P.goods.slice().sort(function(a,b){return (+b.volume_m3||0)-(+a.volume_m3||0)})[0];if(g){var add=+g.volume_m3||0,rf=+(g.unit_volume_platform_m3||g.unit_volume_calc_ref_m3)||0;g.volume_m3=add*2;g.unit_volume_pl_m3=(+g.unit_volume_pl_m3||0)*2;g.volume_mismatch=true;g.diff_platform_pct=g.diff_calc_ref_pct=rf?Math.round((g.unit_volume_pl_m3/rf-1)*1000)/10:100;H.pl_volume_m3=Math.round(((+H.pl_volume_m3||0)+add)*100)/100;P._exn=ctGn(g);
      P.checks.forEach(function(c){if(c.key==='volume_forwarder'){c.value=H.pl_volume_m3;c.diff_pct=Math.round((c.value/c.expected-1)*1000)/10;c.state='не зійшлось';c.text='Приклад із вигаданою помилкою.'}
        if(c.key==='volume_container'){c.value=H.pl_volume_m3;c.state=c.value>c.expected?'не зійшлось':c.state}
        if(c.key==='volume_unit_catalog'){c.state='увага';c.items=[{article:g.article,unit_pl:g.unit_volume_pl_m3,platform:g.unit_volume_platform_m3,calc_ref:g.unit_volume_calc_ref_m3}]}})}P._nc=2}
  return CNE[m]=P}
/* долари без дати оплати стоять із курсом 1: це ще не злоті, тому гроші в злотих не показуємо */
function cnNoFx(x){if(x._loc)return x.currency!=='PLN'&&!x.payment_date;return !!x.rate_missing||!!x.currency&&x.currency!=='PLN'&&(!(+x.exchange_rate>0)||(+x.exchange_rate===1&&!x.payment_date))}
function cnNm(P){if(P._t)return P._t;var m=/(?:КНТ|KNT)[_ ]?№?\s*(\d+)/i.exec(P.header&&P.header.comment||''),t=P.header&&P.header.title||'';return m&&!/^КНТ/.test(t)?'КНТ №'+m[1]:t||P.header.id}
function cnUn(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i})}
function cnPct(v){v=+v;return (v>0?'+':v<0?'−':'')+ctN(Math.abs(v),1)+' %'}
function cnArt(P,a){var g=(P.goods||[]).filter(function(x){return x.article===a})[0];return g?ctGn(g):a||'рядок'}
function cnGh(g){return '<td class="orn"><b>'+esc(ctGn(g))+'</b><span class="mut">'+esc(g.article)+'</span></td>'}
function cnTr(g){return '<tr class="orr" data-pn="j:g|'+esc(g.article)+'">'}
function cnDiv(t,n){return '<tr class="orgh"><td colspan="'+n+'">'+t+'</td></tr>'}
function cnDash(v){return v==='—'||v===''?'<span class="mut">—</span>':v}
function cnG(P,a){return (P.goods||[]).filter(function(g){return g.article===a})[0]}
function cnMoney(P){return !P._nc&&!P._loc&&(P.costs||[]).length>0&&!(P.goods||[]).concat(P.costs||[]).some(cnNoFx)}
/* з чого складається собівартість штуки: суми розподілу беремо з пакета бази, сторінка лише складає їх за групами */
function cnComp(P,a){var g=cnG(P,a);if(!g||!(+g.qty>0))return null;var r={'закупівля':+g.purchase_pln||0,'доставка':0,'мито':0,'інше':0};
  (P.costs||[]).forEach(function(x){if(!x.in_cost)return;var k=/^Мито/i.test(x.cost_type||'')?'мито':/^(Фрахт|Остання миля)/i.test(x.cost_type||'')?'доставка':'інше';(x.allocation||[]).forEach(function(q){if(q.article===a)r[k]+=+q.amount_pln||0})});
  Object.keys(r).forEach(function(k){r[k]=r[k]/g.qty});return r}
function cnWhy(P,a){var g=cnG(P,a),p=g&&g.prev;if(!p)return '';var Q=cnGet(p.batch);if(!Q||Q._err)return '';var x=cnComp(P,a),y=cnComp(Q,a);if(!x||!y)return '';
  var u1=+g.unit_volume_pl_m3||0,h=cnG(Q,a),u0=h?+h.unit_volume_pl_m3||(+h.qty>0?(+h.volume_m3||0)/h.qty:0):0;if(u1>0&&u0>0&&Math.abs(u1/u0-1)>0.1)return 'об’єм штуки '+ctN(u0,3)+' → '+ctN(u1,3)+' м³';
  var K=Object.keys(x).sort(function(m,n){return Math.abs(x[n]-y[n])-Math.abs(x[m]-y[m])}),d=x[K[0]]-y[K[0]];return 'найбільше змінилося: '+K[0]+', '+(d>0?'+':'−')+ctN(Math.abs(d))+' zł на штуку'}
/* що бракує (miss) і що не сходиться (bad): lvl 1 не дає закрити, 0 закриваємо з поясненням. Стани рахує база */
function cnIss(P,ro){var R={},G=P.goods||[],X=P.costs||[],D=P.documents||[],H=P.header||{},money=cnMoney(P);CNS.forEach(function(s){R[s[0]]={miss:[],bad:[],unv:[],info:[]}});if(ro)return R;var T=cnTry(),fcs=G.some(function(g){return g.volume_from!=='пак-лист'});
  function no(k){return D.filter(function(d){return d.kind===k&&d.state==='немає'})}
  function miss(s,t,who){R[s].miss.push([t,cnUn(who||[])])}
  function bad(s,lvl,t,key,art,sub){R[s].bad.push({t:t,k:key,lvl:lvl,a:art||'',sub:sub||'',id:key+'|'+(art||t)})}
  if(!G.length)miss('inv','Інвойси постачальників');else if(no('Інвойс постачальника').length)miss('inv','Номер інвойсу',no('Інвойс постачальника').map(function(d){return d.party}));
  var nf1=cnUn(G.filter(cnNoFx).map(function(g){return g.supplier}));if(nf1.length)miss('inv','Дата оплати',nf1);
  var np=no('Підтвердження оплати').map(function(d){return d.party}).filter(function(p){return nf1.indexOf(p)<0});if(np.length)miss('inv','Підтвердження оплати',np);
  if(no('Пакувальний лист').length)miss('vol','Пак-лист',no('Пакувальний лист').map(function(d){return d.party}));
  if(!(+H.forwarder_volume_m3>0))miss('vol','Об’єм за документом експедитора');
  if(no('Рахунок експедитора або послуг').length||(!X.length&&!(P._loc&&T.cost.length)))miss('cost','Рахунок експедитора');if(no('Митна декларація').length)miss('cost','Митна декларація');
  var nf2=cnUn(X.filter(cnNoFx).map(function(x){return x.payee||x.document}));if(nf2.length)miss('cost','Дата оплати',nf2);
  if(!H.acceptance_date)miss('rec','Акт приймання');
  G.forEach(function(g){if(+g.unit_volume_pl_m3>0.6)bad('vol',1,ctGn(g)+': коробка '+ctN(g.unit_volume_pl_m3,3)+' м³, більша за 0,6 м³','volume_present',g.article);
    var q=T.act[g.article];if(q!=null&&q!==''&&+q!==+g.qty)bad('rec',0,ctGn(g)+': за актом '+num(+q)+', за інвойсом '+num(g.qty),'act',g.article)});
  if(H.acceptance_date){var na=G.filter(function(g){return g.accepted_qty==null&&(T.act[g.article]==null||T.act[g.article]==='')}).length;if(na)R.rec.unv.push('Кількість за актом не внесено: '+plN(na,['товар','товари','товарів']))}
  if(X.some(function(x){return /^Мито/i.test(x.cost_type||'')})&&(T.a00==null||T.a00===''))R.cost.unv.push('Мито: суму A00 з декларації не внесено');
  var mt=0;X.forEach(function(x){if(/^Мито/i.test(x.cost_type||''))mt+=+x.amount_pln||0});if(T.a00!==''&&T.a00!=null&&Math.abs(+T.a00-mt)>=0.01)bad('cost',1,'Мито '+ctZ(mt)+', сума A00 у декларації '+ctZ(+T.a00),'a00');
  (P.checks||[]).forEach(function(c){var st=c.state,k=c.key,I=c.items||[];if(st!=='увага'&&st!=='не зійшлось')return;
    if(!money&&/^(unit_cost_vs_prev|cost_share|control_sum|stored_result)$/.test(k))return;
    function each(s,l,fn){if(!I.length||I.length>6){bad(s,l,(c.title||k)+(I.length?': '+plN(I.length,['рядок','рядки','рядків']):''),k);return}I.forEach(function(i){bad(s,l,fn(i),k,i.article||(typeof i==='string'?i:''),k==='unit_cost_vs_prev'?cnWhy(P,i.article):'')})}
    if(fcs&&(k==='volume_forwarder'||k==='volume_container')){if(k==='volume_forwarder')R.vol.info.push('За прогнозом '+ctN(c.value)+' м³, в експедитора '+ctN(c.expected)+' м³ ('+cnPct(c.diff_pct)+')');else if(st==='не зійшлось')R.vol.info.push('За прогнозом у контейнер не вміщається: '+ctN(c.value)+' м³, місткість '+ctN(c.expected,0)+' м³')}
    else if(k==='volume_container'){if(st==='не зійшлось')bad('vol',1,'У контейнер не вміщається: '+ctN(c.value)+' м³, місткість '+ctN(c.expected,0)+' м³',k)}
    else if(k==='volume_forwarder')bad('vol',1,'За пак-листами '+ctN(c.value)+' м³, в експедитора '+ctN(c.expected)+' м³ ('+cnPct(c.diff_pct)+')',k);
    else if(k==='volume_present')each('vol',1,function(i){return cnArt(P,i.article||i)+': об’єму немає ні в пак-листі, ні в довіднику'});
    else if(k==='volume_unit_catalog')each('vol',0,function(i){return cnArt(P,i.article)+': штука '+ctN(i.unit_pl,3)+' м³ за пак-листом, '+ctN(i.platform!=null?i.platform:i.calc_ref,3)+' м³ у довіднику'});
    else if(k==='paid_vs_invoices')I.filter(function(i){return i.state==='не зійшлось'}).forEach(function(i){bad('inv',0,(i.supplier||'')+': оплачено '+ctN(i.paid)+' '+(i.currency||'')+', за інвойсами '+ctN(i.invoices)+' '+(i.currency||''),k)});
    else if(k==='rates'||k==='rates_nbp')['Інвойси','Витрати'].forEach(function(gr){var s=gr==='Витрати'?'cost':'inv',L=I.filter(function(i){return i.group===gr&&!(+i.rate===1)&&(k==='rates_nbp'||!(+i.rate>0))});if(!L.length)return;
      if(L.length>4){bad(s,1,(k==='rates'?'Немає курсу: ':'Курс не збігається з NBP: ')+plN(L.length,['рядок','рядки','рядків']),k);return}
      L.forEach(function(i){bad(s,1,(gr==='Інвойси'?cnArt(P,i.ref):i.ref)+(k==='rates'?': немає курсу':': курс '+ctN(i.rate,4)+', у NBP '+ctN(i.nbp_rate,4)),k,gr==='Інвойси'?i.ref:'')})});
    else if(k==='vat_not_in_cost')each('cost',1,function(i){return 'ПДВ потрапив у собівартість: '+(i.document||'без номера')+', '+ctZ(i.amount_pln)});
    else if(k==='duplicates')each('cost',0,function(i){return 'Схоже, внесено двічі: '+(i.document||'')+', '+(i.cost_type||'')+', '+ctN(i.amount)+' '+(i.currency||'')});
    else if(k==='cost_type_rules')each('cost',0,function(i){return (i.cost_type||'Витрата')+(i.document?', '+i.document:'')+': '+(i.problem||'позначка не за правилом виду')});
    else if(k==='cost_share')each('cost',0,function(i){return cnArt(P,i.article)+': витрати '+ctN(i.share_pct,0)+' % від закупівлі, у поставці зазвичай '+ctN(c.median_pct,0)+' %'});
    else if(k==='unit_cost_vs_prev')each('fin',0,function(i){return cnArt(P,i.article)+': '+ctZ(i.unit_cost_pln)+', минулого разу '+ctZ(i.prev_unit_cost_pln)+' ('+cnPct(i.diff_pct)+')'});
    else bad('fin',1,c.text||c.title||k,k)});
  return R}
function cnBadA(x){var m={};x.bad.forEach(function(b){if(b.a)m[b.a]=b.lvl?'bd':'wr'});return m}
function cnRow(g,m){return '<tr class="orr'+(m[g.article]?' cnr '+m[g.article]:'')+'" data-pn="j:g|'+esc(g.article)+'">'+cnGh(g)}
function cnOpt(L,v,ph){return '<option value="">'+(ph||'—')+'</option>'+L.map(function(o){var k=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return '<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(t)+'</option>'}).join('')}
function cnFl(l,h){return '<label class="cnf"><span>'+l+'</span>'+h+'</label>'}
function cnIn(k,v,t,x){return '<input class="orin cni" type="'+(t||'text')+'" data-cnf="'+k+'" value="'+esc(v==null?'':v)+'"'+(x||'')+'>'}
/* довідники: повний пакет, щойно він буде в базі; доти те, що вже є в пакетах поставок */
function cnCat(){if(CNR&&(CNR.goods||[]).length)return CNR.goods.map(function(g){return Object.assign({ref:g.unit_volume_m3!=null?g.unit_volume_m3:g.unit_volume_calc_ref_m3,pl:g.unit_volume_platform_m3},g)});
  var M={};Object.keys(CNP).forEach(function(b){(CNP[b].goods||[]).forEach(function(g){var o=M[g.article]||(M[g.article]={article:g.article});o.name=o.name||ctGn(g);o.name_listing=o.name_listing||g.name_listing;o.supplier=o.supplier||g.supplier;if(g.unit_volume_calc_ref_m3!=null)o.ref=g.unit_volume_calc_ref_m3;if(g.unit_volume_platform_m3!=null)o.pl=g.unit_volume_platform_m3;if(g.source&&g.source.unit_volume_calc_ref)o.volume_source=g.source.unit_volume_calc_ref})});
  return Object.keys(M).map(function(k){return M[k]}).sort(function(a,b){return String(a.name).localeCompare(String(b.name))})}
function cnSup(){if(CNR&&(CNR.suppliers||[]).length)return CNR.suppliers;var M={};(CTlist||[]).forEach(function(s){(s.suppliers||[]).forEach(function(n){M[n]='постачальник товару'})});Object.keys(CNP).forEach(function(b){(CNP[b].goods||[]).forEach(function(g){if(g.supplier)M[g.supplier]='постачальник товару'});(CNP[b].costs||[]).forEach(function(x){if(x.payee&&!M[x.payee])M[x.payee]='послуги'})});return Object.keys(M).sort().map(function(n){return {name:n,kind:M[n]}})}
/* вставка рядків з Excel: назва або артикул, кількість, ціна */
/* ціна в інвойсі буває з трьома-чотирма знаками: показуємо їх, а не заокруглюємо */
function cnPr(v){var d=(String(Math.round((+v||0)*1e4)/1e4).split('.')[1]||'').length;return ctN(v,Math.max(2,d))}
function cnNum(t,price){t=String(t).replace(/[\s\u00a0$€]/g,'');if(/^\d{1,3}(\.\d{3})+,\d+$/.test(t))t=t.replace(/\./g,'').replace(',','.');else if((price?/^\d{1,3}(,\d{3})+\.\d+$/:/^\d{1,3}(,\d{3})+(\.\d+)?$/).test(t))t=t.replace(/,/g,'');t=t.replace(',','.');return /^\d+(\.\d+)?$/.test(t)?+t:null}
function cnMatch(t){var n=function(x){return String(x||'').toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/g,' ').trim()},q=n(t),best='',bl=0;if(!q)return '';cnCat().forEach(function(g){[g.article,g.name,g.name_listing].forEach(function(v){var m=n(v);if(m&&m.length>2&&((' '+q+' ').indexOf(' '+m+' ')>=0||(q.length>4&&(' '+m+' ').indexOf(' '+q+' ')>=0))&&m.length>bl){best=g.article;bl=m.length}})});return best}
function cnParse(t){return String(t||'').split(/\r?\n/).map(function(l){var C=l.split(/\t|;|\s{2,}|\|/).map(function(c){return c.trim()}).filter(Boolean),N=[],W=[];C.forEach(function(c,i){var v=i?cnNum(c,N.length>0):null;if(v==null)W.push(c);else N.push(v)});if(!W.length||N.length<2)return null;var nm=W.join(' '),box=/extra carton|spare carton|додатков\S* короб|запасн\S* короб/i.test(nm);return {name:nm,qty:N[0],price:N[1],box:box,art:box?'':cnMatch(nm)}}).filter(Boolean)}
function cnFx1(f){return f.cur&&f.cur!=='PLN'&&!f.pay?'<span class="pill wa">немає дати оплати</span>':''}
/* рядки, які не вдалося прочитати, показуємо, а не губимо; заголовок без жодної цифри пропускаємо */
function cnSkip(t){return String(t||'').split(/\r?\n/).filter(function(l,i){return l.trim()&&!(i===0&&!/\d/.test(l))&&!cnParse(l).length})}
function cnInvForm(){var f=CNF;if(!f||f.t!=='inv')return '<button type="button" class="cbtn" data-cn="f:inv">+ Інвойс</button>';
  if(f.src!==f.text){f.rows=cnParse(f.text);f.src=f.text}var L=f.rows||[],s=0,cat=cnCat();L.forEach(function(r){s+=r.qty*r.price});
  return '<div class="cnform"><h4>Новий інвойс <span class="mut">проба, лише у вашому браузері</span></h4><div class="cnfg">'+cnFl('Постачальник','<select class="orin cni" data-cnf="sup">'+cnOpt(cnSup().filter(function(x){return /товар/.test(x.kind||'товар')}).map(function(x){return x.name}),f.sup,'виберіть')+'</select>')+cnFl('Номер',cnIn('num',f.num))+cnFl('Дата',cnIn('date',f.date,'date'))+cnFl('Валюта','<select class="orin cni" data-cnf="cur">'+cnOpt(['USD','EUR','CNY','PLN'],f.cur)+'</select>')+cnFl('Дата оплати',cnIn('pay',f.pay,'date'))+'</div>'+
    cnFl('Рядки з Excel: назва або артикул, кількість, ціна','<textarea class="ornote" rows="4" data-cnf="text" placeholder="Скопіюйте три стовпчики в Excel і вставте сюди">'+esc(f.text||'')+'</textarea>')+
    (L.length?'<div class="tw"><table class="ort ctt"><tr><th>В інвойсі</th><th>Наш товар</th><th>Штук</th><th>Ціна</th><th>Сума</th></tr>'+L.map(function(r,i){return '<tr'+(!r.art&&!r.box?' class="cnr wr"':'')+'><td class="orn">'+esc(r.name)+'</td><td style="text-align:left">'+(r.box?'<span class="pill na">додаткова коробка, не товар</span>':'<select class="orin cni" data-cnr="'+i+'">'+cnOpt([['+','новий товар']].concat(cat.map(function(g){return [g.article,g.name+' · '+g.article]})),r.art,'не впізнано, виберіть')+'</select>')+'</td><td>'+nn(r.qty)+'</td><td>'+cnPr(r.price)+'</td><td>'+ctN(r.qty*r.price)+'</td></tr>'}).join('')+'<tr class="sum"><td>Разом</td><td></td><td></td><td></td><td>'+ctN(s)+' '+esc(f.cur||'')+'</td></tr></table></div>':'')+
    (cnSkip(f.text).length?'<div class="ctpb bd" style="margin-top:12px"><h4>Не прочитано рядків: '+cnSkip(f.text).length+'</h4>'+cnSkip(f.text).map(function(l){return '<div class="ctpl">'+esc(l)+'</div>'}).join('')+'</div>':'')+
    '<div class="cnfb"><button type="button" class="cbb" data-cn="ok:inv">Додати на пробу</button><button type="button" class="cbtn" data-cn="f:">Скасувати</button><span class="orwarn">'+esc(f.err||'')+'</span></div></div>'}
function cnRule(n){var k=CNK.filter(function(x){return x[0]===n})[0];if(!k)return '';return (k[1]?'<span class="pill up">у собівартості</span> '+k[2]+', ділиться '+k[3]:'<span class="pill na">поза собівартістю</span>')+(k[4]?' <span class="pill wa">правило уточнюється</span>':'')}
function cnCostForm(){var f=CNF;if(!f||f.t!=='cost')return '<button type="button" class="cbtn" data-cn="f:cost">+ Витрата</button>';var k=CNK.filter(function(x){return x[0]===f.type})[0];
  return '<div class="cnform"><h4>Нова витрата <span class="mut">проба, лише у вашому браузері</span></h4><div class="cnfg">'+cnFl('Кому платили','<select class="orin cni" data-cnf="sup">'+cnOpt(cnSup().map(function(x){return x.name}),f.sup,'виберіть')+'</select>')+cnFl('Документ',cnIn('num',f.num))+cnFl('Дата оплати',cnIn('pay',f.pay,'date'))+cnFl('Сума',cnIn('sum',f.sum,'number',' min="0" step="0.01"'))+cnFl('Валюта','<select class="orin cni" data-cnf="cur">'+cnOpt(['PLN','USD','EUR'],f.cur)+'</select>')+cnFl('Вид витрати','<select class="orin cni" data-cnf="type">'+cnOpt(CNK.slice(1).map(function(x){return x[0]}),f.type,'виберіть')+'</select>')+
    (k&&/постачальника/.test(k[2]||'')?cnFl('Чиї товари','<select class="orin cni" data-cnf="scope">'+cnOpt(cnSup().filter(function(x){return /товар/.test(x.kind||'')}).map(function(x){return x.name}),f.scope,'виберіть')+'</select>'):'')+'</div>'+(f.type?'<div class="cnrule">'+cnRule(f.type)+'</div>':'')+
    '<div class="cnfb"><button type="button" class="cbb" data-cn="ok:cost">Додати на пробу</button><button type="button" class="cbtn" data-cn="f:">Скасувати</button><span class="orwarn">'+esc(f.err||'')+'</span></div></div>'}
var CNTB={
  inv:function(P,m,ro){var by={},O=[],T=ro?{inv:[]}:cnTry();if(P._loc)P={goods:[]};(P.goods||[]).forEach(function(g){var k=(g.supplier||'—')+'|'+(g.invoice||'');if(!by[k]){by[k]=[];O.push(k)}by[k].push(g)});var pln=(P.goods||[]).length&&!(P.goods||[]).some(cnNoFx),n=pln?6:4;
    return (O.length||T.inv.length?'<div class="tw"><table class="ort ctt"><tr><th>Товар</th><th>Штук</th><th>Ціна</th><th>Сума</th>'+(pln?'<th>Курс</th><th>Закупівля, zł</th>':'')+'</tr>'+O.map(function(k){var L=by[k],g0=L[0],s=0;L.forEach(function(g){s+=(+g.qty||0)*(+g.price||0)});var nof=L.some(cnNoFx);
      return cnDiv('<b>'+esc(g0.supplier||'—')+'</b><span class="mut">'+esc(g0.invoice||'без номера')+(g0.invoice_date?' від '+ctD(g0.invoice_date):'')+(g0.payment_date?' · оплата '+ctD(g0.payment_date):'')+'</span>'+(nof?' <span class="pill wa">немає дати оплати</span>':'')+'<span class="ctgs">'+ctN(s)+' '+esc(g0.currency||'')+'</span>',n)+
        L.map(function(g){return cnRow(g,m)+'<td>'+nn(g.qty)+'</td><td>'+cnPr(g.price)+' '+esc(g.currency||'')+'</td><td>'+ctN((+g.qty||0)*(+g.price||0))+'</td>'+(pln?'<td>'+(g.currency==='PLN'?'<span class="mut">—</span>':ctN(g.exchange_rate,4))+'</td><td>'+ctN(g.purchase_pln)+'</td>':'')+'</tr>'}).join('')}).join('')+
      T.inv.map(function(f,i){var s=0;f.rows.forEach(function(r){s+=r.qty*r.price});return cnDiv('<span class="pill wa">проба</span> <b>'+esc(f.sup)+'</b><span class="mut">'+esc(f.num)+(f.date?' від '+ctD(f.date):'')+(f.pay?' · оплата '+ctD(f.pay):'')+'</span> '+cnFx1(f)+' <button type="button" class="simlnk" data-cn="x:inv|'+i+'">прибрати</button><span class="ctgs">'+ctN(s)+' '+esc(f.cur)+'</span>',n)+f.rows.map(function(r){return '<tr><td class="orn"><b>'+esc(r.box?r.name:r.art==='+'?r.name:cnArtN(r.art))+'</b><span class="mut">'+(r.box?'додаткова коробка':r.art==='+'?'новий товар':esc(r.art))+'</span></td><td>'+nn(r.qty)+'</td><td>'+cnPr(r.price)+' '+esc(f.cur)+'</td><td>'+ctN(r.qty*r.price)+'</td>'+(pln?'<td></td><td></td>':'')+'</tr>'}).join('')}).join('')+'</table></div>':'')+(ro?'':'<div class="cnadd">'+cnInvForm()+'</div>')},
  vol:function(P,m,ro){var T=ro?null:cnTry();var G=(P.goods||[]).slice(),H=P.header||{},fc=G.some(function(g){return g.volume_from!=='пак-лист'}),d=function(g){return g.diff_platform_pct!=null?+g.diff_platform_pct:g.diff_calc_ref_pct!=null?+g.diff_calc_ref_pct:null};if(!G.length)return '';
    if(Object.keys(m).length)G.sort(function(a,b){return Math.abs(d(b)||0)-Math.abs(d(a)||0)});
    return '<div class="opg ctvs"><div class="opf"><span>'+(!fc?'За пак-листами':G.some(function(g){return g.volume_from==='пак-лист'})?'За пак-листами й прогнозом':'За прогнозом')+'</span><b>'+ctN(H.pl_volume_m3)+' м³</b></div><div class="opf"><span>В експедитора</span><b>'+ctN(H.forwarder_volume_m3)+(H.forwarder_volume_m3!=null?' м³':'')+'</b></div></div>'+
      '<div class="tw"><table class="ort ctt"><tr><th>Товар</th><th>Штук</th><th>Об’єм, м³</th><th>За пак-листом,<br>м³ на рядок</th><th>Штука за<br>пак-листом</th><th>Штука в<br>довіднику</th><th>Різниця</th></tr>'+G.map(function(g){var pl=g.volume_from==='пак-лист',rf=g.unit_volume_platform_m3!=null?g.unit_volume_platform_m3:g.unit_volume_calc_ref_m3,df=d(g);
        return cnRow(g,m)+'<td>'+nn(g.qty)+'</td><td>'+(+g.volume_m3>0?ctN(g.volume_m3)+(pl?'':' <span class="pill na" title="Пак-листа ще немає, об’єм узято з довідника">прогноз</span>'):'<span class="pill down">немає</span>')+'</td><td>'+(T&&(!pl||g._tpl)?'<input class="orin cnq" type="number" min="0" step="0.01" inputmode="decimal" data-cnp="'+esc(g.article)+'" value="'+esc(T.pl[g.article]!=null?T.pl[g.article]:'')+'" aria-label="Об’єм рядка за пак-листом, м³">':pl?ctN(g.volume_m3):'<span class="mut">—</span>')+'</td><td>'+cnDash(ctN(g.unit_volume_pl_m3,3))+'</td><td>'+cnDash(ctN(rf,3))+'</td><td>'+(df==null?'<span class="mut">—</span>':g.volume_mismatch?'<span class="pill down">'+cnPct(df)+'</span>':cnPct(df))+'</td></tr>'}).join('')+'</table></div>'},
  cost:function(P,m,ro){var X=P.costs||[],T=ro?{cost:[]}:cnTry(),isM=function(x){return /^Мито/i.test(x.cost_type||'')};
    function row(x){var sc=x.scope_kind&&x.scope_kind!=='уся поставка'?(x.scope_kind==='товар'?cnArt(P,x.scope):x.scope):'';
      return '<tr class="orr" data-pn="j:t|'+esc(x.cost_type||'Інше')+'"><td class="orn"><b>'+esc(x.cost_type||'Інше')+'</b><span class="mut">'+esc([x.payee,x.document].filter(Boolean).join(' · '))+'</span></td><td>'+(sc?esc(sc):'<span class="mut">уся поставка</span>')+'</td><td>'+(x.in_cost?esc(CNDRV[x.driver_effective||x.driver]||x.driver||'—'):'<span class="mut">—</span>')+'</td><td>'+(x.currency&&x.currency!=='PLN'?ctN(x.amount)+' '+esc(x.currency):'<span class="mut">—</span>')+'</td><td>'+(cnNoFx(x)?'<span class="pill wa">немає дати оплати</span>':ctN(x.amount_pln))+'</td></tr>'}
    function trow(f,i){var k=CNK.filter(function(z){return z[0]===f.type})[0]||[];return '<tr><td class="orn"><b>'+esc(f.type)+'</b><span class="mut"><span class="pill wa">проба</span> '+esc([f.sup,f.num].filter(Boolean).join(' · '))+' <button type="button" class="simlnk" data-cn="m:'+i+'">ще рядок цього документа</button> <button type="button" class="simlnk" data-cn="x:cost|'+i+'">прибрати</button></span></td><td>'+(k[1]?esc(f.scope||k[2]):'<span class="mut">—</span>')+'</td><td>'+(k[1]?k[3]:'<span class="mut">—</span>')+'</td><td>'+(f.cur!=='PLN'?ctN(f.sum)+' '+esc(f.cur):'<span class="mut">—</span>')+'</td><td>'+(f.cur==='PLN'?ctN(f.sum):f.pay?'<span class="mut">курс підставить база</span>':'<span class="pill wa">немає дати оплати</span>')+'</td></tr>'}
    function sum(L){var s=0;L.forEach(function(x){s+=+x.amount_pln||0});return L.some(cnNoFx)||!L.length?'':'<span class="ctgs">'+ctZ(s)+'</span>'}
    var isIn=function(f){return (CNK.filter(function(z){return z[0]===f.type})[0]||[])[1]},a=X.filter(function(x){return x.in_cost&&!isM(x)}),d=X.filter(isM),b=X.filter(function(x){return !x.in_cost&&!isM(x)}),ti=T.cost.map(function(f,i){return [f,i]}),t1=ti.filter(function(z){return isIn(z[0])}),t0=ti.filter(function(z){return !isIn(z[0])}),tr=function(z){return trow(z[0],z[1])};
    var h=X.length||ti.length?'<div class="tw"><table class="ort ctt"><tr><th>Витрата</th><th>На що</th><th>Як ділиться</th><th>У валюті</th><th>Сума, zł</th></tr>'+(a.length||t1.length?cnDiv('<b>У собівартості</b>'+sum(a),5)+a.map(row).join('')+t1.map(tr).join(''):'')+(d.length?cnDiv('<b>Мито за позиціями декларації</b>'+sum(d),5)+d.map(row).join(''):'')+(b.length||t0.length?cnDiv('<b>Поза собівартістю</b>'+sum(b),5)+b.map(row).join('')+t0.map(tr).join(''):'')+'</table></div>':'';
    return h+(ro?'':(d.length?'<div class="cnadd">'+cnFl('Сума A00 у декларації, zł','<input class="orin cni" type="number" min="0" step="0.01" data-cna="1" value="'+esc(T.a00==null?'':T.a00)+'">')+'</div>':'')+'<div class="cnadd">'+cnCostForm()+'</div>')},
  rec:function(P,m,ro){var G=P.goods||[],H=P.header||{},T=ro?null:cnTry();if(!G.length)return '';
    return (T&&(T.acc||!H.acceptance_date)?'<div class="cnadd" style="margin:0 0 14px;max-width:220px">'+cnFl('Дата приймання','<input class="orin cni" type="date" data-cnd="1" value="'+esc(T.acc||'')+'">')+'</div>':H.acceptance_date?'<div class="opg ctvs"><div class="opf"><span>Прийнято</span><b>'+ctD(H.acceptance_date)+'</b><small>з цієї дати діє нова собівартість</small></div></div>':'')+
      '<div class="tw"><table class="ort ctt"><tr><th>Товар</th><th>За інвойсом</th><th>За актом</th><th>Залишок перед<br>прийманням</th></tr>'+G.map(function(g){var q=g.accepted_qty;return '<tr'+(m[g.article]?' class="cnr '+m[g.article]+'"':'')+'>'+cnGh(g)+'<td>'+nn(g.qty)+'</td><td>'+(ro?(q==null?'<span class="mut">—</span>':num(q)):'<input class="orin cnq" type="number" min="0" step="1" inputmode="numeric" data-cnq="'+esc(g.article)+'" value="'+esc(T.act[g.article]!=null?T.act[g.article]:q!=null?q:'')+'" aria-label="За актом">')+'</td><td>'+(g.stock_before?num(g.stock_before.qty):'<span class="mut">—</span>')+'</td></tr>'}).join('')+'</table></div>'+
      (G.some(function(g){return g.accepted_qty!=null||(T&&T.act[g.article]!=null)})?'':'<div class="foot">Кількості за актом у даних ще немає.</div>')+
      (G.some(function(g){return g.stock_before})?'':'<div class="foot">'+(H.acceptance_date?'Залишку перед прийманням для цієї поставки в даних немає.':'Залишок перед прийманням з’явиться в день приймання.')+'</div>')},
  fin:function(P,m){var G=P.goods||[],Rz=P.result||{};if(!G.length)return '';if(P._loc)return '<div class="mut">У пробній поставці собівартість не рахується: її рахує база.</div>';if(P._nc===2)return '<div class="mut">У прикладі з помилкою собівартість не перераховано.</div>';if(!cnMoney(P))return '<div class="mut">Собівартість з’явиться, коли будуть витрати, дати оплат і курси.</div>';
    var est=cnIss(P,0).cost.miss.length&&!cnClosed(P.header);
    return (est?'<div style="margin-bottom:10px"><span class="pill wa">оцінка</span> <span class="mut">не всі рахунки внесено</span></div>':'')+'<div class="tw"><table class="ort ctt"><tr><th>Товар</th><th>Закупівля</th><th>Доставка</th><th>Мито</th><th>Інше</th><th>Собівартість<br>штуки, zł</th><th>Минула<br>поставка</th><th>Зміна</th><th>Середня після<br>приймання</th></tr>'+G.map(function(g){var p=g.prev,d=p&&p.diff_pct!=null?+p.diff_pct:null,c=cnComp(P,g.article)||{};
      return cnRow(g,m)+['закупівля','доставка','мито','інше'].map(function(k){return '<td>'+(c[k]?ctN(c[k]):'<span class="mut">—</span>')+'</td>'}).join('')+'<td><b>'+ctN(g.unit_cost_rounded!=null?g.unit_cost_rounded:g.unit_cost_pln)+'</b></td><td>'+(p?ctN(p.unit_cost_pln):'<span class="mut">перша</span>')+'</td><td>'+(d==null?'<span class="mut">—</span>':Math.abs(d)>15?'<span class="pill down">'+cnPct(d)+'</span>':cnPct(d))+'</td><td>'+cnDash(ctN(g.avg_after_pln))+'</td></tr>'}).join('')+'</table></div>'+
      '<div class="opg ctvs" style="margin:14px 0 0"><div class="opf"><span>Закупівля</span><b>'+ctZ(Rz.purchase_pln)+'</b></div><div class="opf"><span>Витрати в собівартості</span><b>'+ctZ(Rz.costs_in_cost_pln)+'</b></div><div class="opf"><span>Разом за поставку</span><b>'+ctZ(Rz.total_cost_pln)+'</b></div></div>'}};
function cnArtN(a){var g=cnCat().filter(function(x){return x.article===a})[0];return g?g.name:a}
function cnDocs(P,st){var K=CNS.filter(function(s){return s[0]===st})[0][2],L=(P.documents||[]).filter(function(d){return K.indexOf(d.kind)>=0});if(!L.length)return '';
  return '<details class="howd cndoc"><summary>Документи кроку: '+L.filter(function(d){return d.state!=='немає'}).length+' із '+L.length+'</summary><table class="pnt"><tbody>'+L.map(function(d){var u=/^https:\/\//.test(d.attachment||'')?d.attachment:'';return '<tr><td>'+esc(d.kind)+(d.party?' <span class="mut">· '+esc(d.party)+'</span>':'')+'</td><td style="white-space:normal;word-break:break-word">'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(d.number||'відкрити')+'</a>':esc(d.number||'')+(d.attachment?' <span class="mut">'+esc(d.attachment)+'</span>':''))+'</td><td class="r">'+(d.date?ctD(d.date):'')+'</td><td class="r">'+(d.state==='немає'?'<span class="pill wa">немає</span>':esc(d.state||''))+'</td></tr>'}).join('')+'</tbody></table></details>'}
function cnHead(P,ar){var H=P.header||{},Rz=P.result||{},n=null;if(H.date)n=Math.round((new Date(String(H.date).slice(0,10)+'T00:00:00Z')-new Date(new Date().toISOString().slice(0,10)+'T00:00:00Z'))/864e5);var fut=!ar&&n>0,nm=cnNm(P);
  return '<div class="cthh"><h2>'+esc(nm)+'</h2>'+(!ar&&!P._ex&&/ТЕСТ|проформ/i.test(H.comment||'')?'<span class="pill wa">проба за проформами</span>':'')+'<span class="mut">'+(H.date?(fut?'прибуде ':'прибуття ')+ctD(H.date):'дати прибуття немає')+(fut?', через '+plN(n,['день','дні','днів']):'')+' · '+plN(+Rz.positions||(P.goods||[]).length,['товар','товари','товарів'])+(Rz.qty!=null?', '+num(Rz.qty)+' шт':'')+(H.id&&H.id!==nm?' · '+esc(H.id):'')+'</span></div>'}
function cnView(P,ro){if(!ro)P=cnAp(P);CT=P;CNct=1;var I=cnIss(P,ro),T=ro?null:cnTry(),keys=CNS.map(function(s){return s[0]});
  /* пояснене більше не тримає крок */
  function left(x){return x.bad.filter(function(b){return b.lvl||!(T.why[b.id]||'').trim()})}
  var open=ro?[]:CNS.filter(function(s){var x=I[s[0]];return x.miss.length||x.unv.length||left(x).length}),st=CNstep||(ro?'fin':(open[0]||CNS[4])[0]),ix=keys.indexOf(st),X=I[st];
  function btn(i){var s=CNS[i],x=I[s[0]],n=x.miss.length,L=ro?[]:left(x),hard=L.some(function(b){return b.lvl}),none=!ro&&((s[0]==='vol'&&!(P.goods||[]).length)||(s[0]==='cost'&&!(P.costs||[]).length&&!T.cost.length)||(s[0]==='rec'&&!(P.header||{}).acceptance_date)),uv=x.unv.length,ok=!ro&&!n&&!uv&&!L.length&&s[0]!=='fin',sub=none?'не почато':[L.length?(hard?'проблема: ':'пояснити: ')+L.length:'',n?'бракує: '+n:'',uv?'не звірено':''].filter(Boolean).join(' · ');
    return '<button type="button" class="ctsb'+(s[0]===st?' on':'')+(ro||none&&!hard?'':hard?' bd':L.length||n||uv?' wr':ok?' ok':'')+'" data-cn="s:'+s[0]+'"'+(s[0]===st?' aria-current="step"':'')+'><i>'+(ok&&!none?'✓':i+1)+'</i><span><b>'+s[1]+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></button>'}
  var nav='<div class="ctnav"><div class="ctph"><div class="kl">Контейнер у дорозі</div><div class="ctsr">'+btn(0)+btn(1)+'</div></div><div class="ctph"><div class="kl">День приймання</div><div class="ctsr">'+btn(2)+btn(3)+btn(4)+'</div></div></div>';
  function pl(b){return '<div class="ctpi"><button type="button" class="ctpl" '+(b.a?'data-pn="j:g|'+esc(b.a)+'"':b.k==='a00'||b.k==='act'?'disabled':'data-pn="j:v|'+esc(b.k)+'"')+'>'+esc(b.t)+(b.sub?' <span class="mut">· '+esc(b.sub)+'</span>':'')+'</button>'+(b.lvl?'':'<input class="orwhy on" maxlength="300" data-cnw="'+esc(b.id)+'" value="'+esc(T.why[b.id]||'')+'" placeholder="Пояснення">')+'</div>'}
  var B1=X.bad.filter(function(b){return b.lvl}),B0=X.bad.filter(function(b){return !b.lvl});
  var pr=(B1.length?'<div class="ctpb bd"><h4>Не дає закрити</h4>'+B1.map(pl).join('')+'</div>':'')+(B0.length?'<div class="ctpb wr"><h4>Закрити можна з поясненням</h4>'+B0.map(pl).join('')+'</div>':'')+
    (X.miss.length?'<div class="ctpb wr"><h4>Бракує</h4>'+X.miss.map(function(q){return '<div class="ctpl">'+esc(q[0])+(q[1].length?': <span class="mut">'+q[1].map(esc).join(', ')+'</span>':'')+'</div>'}).join('')+'</div>':'')+
    (X.unv.length?'<div class="ctpb wr"><h4>Не звірено</h4>'+X.unv.map(function(q){return '<div class="ctpl">'+esc(q)+'</div>'}).join('')+'</div>':'')+(X.info.length?'<div class="ctpb"><h4>Увага</h4>'+X.info.map(function(q){return '<div class="ctpl">'+esc(q)+'</div>'}).join('')+'</div>':'');
  var fin='';if(st==='fin'&&!ro){fin='<div class="ctclose"><button type="button" class="cbb" data-cn="close"'+(open.length?' disabled':'')+'>Закрити поставку</button>'+(open.length?'<span class="mut">Тримає:</span>'+open.map(function(s){var x=I[s[0]],t=[x.miss.length?'бракує '+x.miss.length:'',left(x).length?(left(x).some(function(b){return b.lvl})?'не сходиться ':'пояснити ')+left(x).length:'',x.unv.length?'не звірено':''].filter(Boolean).join(', ');return s[0]==='fin'?'<span>'+t+'</span>':'<button type="button" class="cbtn" data-cn="s:'+s[0]+'">'+s[1]+': '+t+'</button>'}).join(''):'')+'</div>'}
  var nx=ix<4?'<button type="button" class="cbtn" data-cn="s:'+keys[ix+1]+'">Далі: '+CNS[ix+1][1]+' →</button>':'';
  return cnHead(P,ro)+nav+'<div class="card ctst"><h3>'+CNS[ix][1]+'</h3>'+pr+CNTB[st](P,cnBadA(X),ro)+cnDocs(P,st)+fin+'<div class="ctnx">'+(ro?'':'<button type="button" class="simlnk" data-pn="j:a|all">Усі перевірки</button>')+nx+'</div></div>'}
function cnWait(e){return '<div class="card"><div class="mut">'+(e||CNerr?'Не вдалося відкрити: '+esc(e||CNerr):'Завантаження…')+'</div></div>'}
/* проба пак-листа: об’єм рядка, внесений людиною, замінює прогноз; звірки об’єму перераховуємо тут, гроші ні */
function cnVol(P){var G=P.goods||[],H=P.header,s=0,no=[],df=[],pl=0,C=(P.checks||[]).filter(function(c){return !/^volume_/.test(c.key)});G.forEach(function(g){if(+g.volume_m3>0)s+=+g.volume_m3;else no.push(g.article);if(+g.unit_volume_pl_m3>0){pl++;if(g.volume_mismatch)df.push({article:g.article,unit_pl:g.unit_volume_pl_m3,platform:g.unit_volume_platform_m3,calc_ref:g.unit_volume_calc_ref_m3})}});
  s=Math.round(s*100)/100;H.pl_volume_m3=s||null;var f=+H.forwarder_volume_m3||0,d=f&&s?Math.round((s/f-1)*1000)/10:null;
  P.checks=[{key:'volume_forwarder',title:'Об’єм: пак-листи проти експедитора',state:d==null?'немає даних':Math.abs(s/f-1)>0.03?'не зійшлось':'зійшлось',value:s,expected:f||null,unit:'м³',diff_pct:d},{key:'volume_container',title:'Об’єм проти місткості контейнера',state:!s?'немає даних':s>76?'не зійшлось':'зійшлось',value:s,expected:76,unit:'м³'},{key:'volume_present',title:'Об’єм є для кожного товару',state:!G.length?'немає даних':no.length?'не зійшлось':'зійшлось',value:G.length-no.length,expected:G.length,unit:'рядків',items:no},{key:'volume_unit_catalog',title:'Об’єм штуки: пак-лист проти каталогу',state:!pl?'немає даних':df.length?'увага':'зійшлось',value:pl-df.length,expected:pl,unit:'товарів',items:df}].concat(C);return P}
function cnAp(P){var T=cnTry(),K=Object.keys(T.pl).filter(function(a){return +T.pl[a]>0});if(T.acc)P=Object.assign({},P,{header:Object.assign({},P.header,{acceptance_date:T.acc}),documents:(P.documents||[]).map(function(d){return d.kind==='Акт приймання складу'?Object.assign({},d,{state:'є',date:T.acc}):d})});if(!K.length)return P;P=Object.assign({},P,{header:Object.assign({},P.header),goods:(P.goods||[]).map(function(g){var v=+T.pl[g.article]||0;if(!v||!(+g.qty>0))return g;var u=v/g.qty,r=+(g.unit_volume_platform_m3!=null?g.unit_volume_platform_m3:g.unit_volume_calc_ref_m3)||0,d=r?Math.round((u/r-1)*1000)/10:null;return Object.assign({},g,{_tpl:1,volume_m3:v,volume_from:'пак-лист',unit_volume_pl_m3:u,diff_platform_pct:d,diff_calc_ref_pct:d,volume_mismatch:d!=null&&Math.abs(d)>30})})});
  P.documents=(P.documents||[]).map(function(d){return d.kind==='Пакувальний лист'&&P.goods.some(function(g){return g.supplier===d.party})&&P.goods.every(function(g){return g.supplier!==d.party||g.volume_from==='пак-лист'})?Object.assign({},d,{state:'є'}):d});return cnVol(P)}
/* нова поставка на пробу: живе лише в браузері; товари беремо з внесених інвойсів, об’єм із довідника, поки немає пак-листа */
function cnLoc(id){var T=CNT[id];if(!T||!T.ship)return null;var G=[],S={};(T.inv||[]).forEach(function(f){S[f.sup]=1;f.rows.forEach(function(r){if(r.box)return;var a=r.art==='+'?r.name:r.art,c=cnCat().filter(function(x){return x.article===a})[0]||{},o=G.filter(function(g){return g.article===a})[0];if(o){o.qty+=r.qty;if(o.volume_m3)o.volume_m3=c.ref*o.qty;return}
    G.push({_loc:1,article:a,name:c.name||r.name,supplier:f.sup,qty:r.qty,invoice:f.num,invoice_date:f.date,currency:f.cur,price:r.price,payment_date:f.pay||null,volume_m3:+c.ref>0?c.ref*r.qty:null,volume_from:'довідник',unit_volume_calc_ref_m3:c.ref,unit_volume_platform_m3:c.pl})})});
  S=Object.keys(S);function d(k,o,p,st){return {kind:k,ord:o,party:p,state:st}}
  return cnVol({_loc:1,_t:T.ship.nm,header:{id:'',title:T.ship.nm,date:T.ship.date||null,status:'чернетка',forwarder_volume_m3:+T.ship.vol||null},goods:G,costs:[],checks:[],result:{positions:G.length,qty:G.reduce(function(a,g){return a+g.qty},0)},
    documents:T.inv.map(function(f){return Object.assign(d('Інвойс постачальника',1,f.sup,'є'),{number:f.num,date:f.date})}).concat(S.map(function(x){return d('Пакувальний лист',2,x,'немає')}),[d('Рахунок експедитора або послуг',4,'',T.cost.length?'є':'немає'),d('Митна декларація',5,'','немає'),d('Акт приймання складу',6,'','немає')])})}
function cnP(id){return /^n\d/.test(id)?cnLoc(id):/^e\d$/.test(id)?cnEx(id):cnGet(id)}
function cnLeft(x,T){return x.bad.filter(function(b){return b.lvl||!(T.why[b.id]||'').trim()})}
/* усі поставки в роботі: контейнерів у дорозі може бути кілька, найближчий перший */
function cnCard(id){var P=cnP(id);if(!P)return {o:'9',h:'<div class="card cnsh"><div class="mut">Завантаження…</div></div>'};if(P._err)return {o:'9',h:'<div class="card cnsh"><div class="mut">'+esc(P._err)+'</div></div>'};
  var o=CNsel;CNsel=id;P=cnAp(P);var I=cnIss(P,false),T=cnTry(),H=P.header||{},Rz=P.result||{},m=0,b=0,w=0,uv=0,n=H.date?Math.round((new Date(String(H.date).slice(0,10)+'T00:00:00Z')-new Date(new Date().toISOString().slice(0,10)+'T00:00:00Z'))/864e5):null;
  var st=CNS.map(function(s){var x=I[s[0]],L=cnLeft(x,T),hard=L.filter(function(q){return q.lvl}).length,none=(s[0]==='vol'&&!(P.goods||[]).length)||(s[0]==='cost'&&!(P.costs||[]).length&&!T.cost.length)||(s[0]==='rec'&&!H.acceptance_date);m+=x.miss.length;b+=hard;w+=L.length-hard;uv+=x.unv.length;return '<i class="'+(hard?'bd':none?'':L.length||x.miss.length||x.unv.length?'wr':s[0]==='fin'?'':'ok')+'" title="'+esc(s[1])+'"></i>'}).join('');CNsel=o;
  var rec=!!H.acceptance_date,q=[b?'<span class="pill down">проблем: '+b+'</span>':'',w?'<span class="pill wa">пояснити: '+w+'</span>':'',m?'<span class="pill wa">бракує: '+m+'</span>':'',uv?'<span class="pill na">не звірено: '+uv+'</span>':''].filter(Boolean).join(' ');
  return {rec:rec,o:String(H.date||'9'),h:'<button type="button" class="card cnsh" data-cn="e:'+esc(id)+'"><b>'+esc(cnNm(P))+'</b><span class="mut">'+(rec?'прийнято '+ctD(H.acceptance_date):H.date?(n>0?'прибуде '+ctD(H.date)+', через '+plN(n,['день','дні','днів']):n===0?'прибуває сьогодні':'мав прибути '+ctD(H.date)):'дати прибуття немає')+'</span><span class="mut">'+((P.goods||[]).length?plN((P.goods||[]).length,['товар','товари','товарів'])+(Rz.qty?', '+num(Rz.qty)+' шт':''):'товарів ще немає')+(H.forwarder_volume_m3?' · '+ctN(H.forwarder_volume_m3)+' м³':'')+'</span><span class="cnst">'+st+'</span><span class="cnpl">'+(q||'<span class="pill up">можна закривати</span>')+'</span></button>'}}
function cnShipForm(){var f=CNF;if(!f||f.t!=='ship')return '<button type="button" class="cbtn" data-cn="f:ship">+ Нова поставка</button>';
  return '<div class="cnform"><h4>Нова поставка <span class="mut">проба, лише у вашому браузері</span></h4><div class="cnfg">'+cnFl('Назва',cnIn('nm',f.nm,'text',' placeholder="КНТ №4"'))+cnFl('Дата прибуття',cnIn('date',f.date,'date'))+cnFl('Об’єм в експедитора, м³',cnIn('vol',f.vol,'number',' min="0" step="0.01"'))+'</div><div class="cnfb"><button type="button" class="cbb" data-cn="ok:ship">Створити на пробу</button><button type="button" class="cbtn" data-cn="f:">Скасувати</button><span class="orwarn">'+esc(f.err||'')+'</span></div></div>'}
function cnList(){var ex=cnExId(),L=cnOpen().map(function(x){return x.id}).concat(Object.keys(CNT).filter(function(k){return CNT[k]&&CNT[k].ship}),ex?['e1','e2','e3']:[]).map(cnCard);L.sort(function(a,b){return a.o<b.o?-1:a.o>b.o?1:0});
  function g(t,A){return A.length?'<h3 class="cnlh">'+t+' <span class="mut">'+A.length+'</span></h3><div class="cngr">'+A.map(function(c){return c.h}).join('')+'</div>':''}
  return g('У дорозі',L.filter(function(c){return !c.rec}))+g('Приймання',L.filter(function(c){return c.rec}))+'<div class="cnadd">'+cnShipForm()+'</div>'}
function cnCur(){if(CNsel&&/^n\d/.test(CNsel)&&!(CNT[CNsel]&&CNT[CNsel].ship))CNsel='';if(!CNsel)return cnList();
  var sw='<div class="mtop"><button type="button" class="cbtn" data-cn="e:">← Усі поставки в роботі</button></div>',P=cnP(CNsel);if(!P)return sw+cnWait();if(P._err)return sw+cnWait(P._err);
  var T=cnTry(),dirty=P._loc||T.inv.length||T.cost.length||Object.keys(T.act).length||Object.keys(T.why).length||Object.keys(T.pl).length||T.acc||T.a00;
  return sw+(P._exn?'<div class="note" style="margin:0 0 12px">Приклад: об’єм товару «'+esc(P._exn)+'» навмисно подвоєно, справжні дані правильні.</div>':'')+(dirty?'<div class="note" style="margin:0 0 12px">Ваша проба збережена лише в цьому браузері, собівартість її не враховує. <button type="button" class="simlnk" data-cn="wipe">'+(P._loc?'Видалити пробну поставку':'Стерти пробу')+'</button></div>':'')+cnView(P,false)}
function cnArc(){if(CNar){var P=cnGet(CNar);return '<div class="mtop"><button type="button" class="cbtn" data-cn="a:">← Усі поставки</button></div>'+(!P?cnWait():P._err?cnWait(P._err):cnView(P,true))}
  var L=ctShips().filter(cnClosed).reverse();if(!L.length)return '<div class="card"><div class="mut">Закритих поставок ще немає.</div></div>';
  return '<div class="card ctst"><div class="tw"><table class="ort ctt"><tr><th>Поставка</th><th>Прийнято</th><th>Товарів</th><th>Штук</th><th>Собівартість, zł</th></tr>'+L.map(function(x){var P=cnGet(x.id),R=P&&P.result||{};return '<tr class="orr" data-cn="a:'+esc(x.id)+'" tabindex="0" role="button"><td class="orn"><b>'+esc(x.title||x.id)+'</b><span class="mut">'+(x.title&&x.title!==x.id?esc(x.id)+' · ':'')+(x.kind==='коригування'?'коригування · ':'')+(x.suppliers||[]).map(esc).join(', ')+'</span></td><td>'+ctD(x.acceptance_date||x.date)+'</td><td>'+(R.positions!=null?num(R.positions):'<span class="mut">—</span>')+'</td><td>'+nn(x.qty)+'</td><td>'+cnDash(ctN(R.total_cost_pln))+'</td></tr>'}).join('')+'</table></div></div>'}
function cnRefs(){var T=window.__tabloCalcTest;if(T.refs&&!CNR&&!CNRb){CNRb=1;T.refs().then(function(r){CNR=r&&!r.error?r:{};CNRb=0;render()}).catch(function(){CNR={};CNRb=0;render()})}
  ctShips().forEach(function(x){cnGet(x.id)});var body='';
  if(CNref==='goods')body='<div class="tw"><table class="ort ctt"><tr><th>Товар</th><th>Постачальник</th><th>Штука в довіднику<br>калькулятора, м³</th><th>Штука в каталозі<br>Платформи, м³</th></tr>'+cnCat().map(function(g){var df=g.ref!=null&&g.pl!=null&&Math.abs(g.ref/g.pl-1)>0.01;return '<tr class="orr" data-pn="j:r|'+esc(g.article)+'"><td class="orn"><b>'+esc(g.name||g.article)+'</b><span class="mut">'+esc(g.article)+'</span>'+(g.missing?'<span class="orwt">'+esc(g.missing)+'</span>':'')+'</td><td>'+esc(g.supplier||'—')+'</td><td>'+(+g.ref>0?ctN(g.ref,3):'<span class="pill down">немає</span>')+'</td><td>'+(g.pl==null?'<span class="mut">—</span>':df?'<span class="pill down">'+ctN(g.pl,3)+'</span>':ctN(g.pl,3))+'</td></tr>'}).join('')+'</table></div>';
  else if(CNref==='sup')body='<div class="tw"><table class="ort ctt"><tr><th>Назва</th><th>Хто це</th></tr>'+cnSup().map(function(s){return '<tr><td class="orn"><b>'+esc(s.name)+'</b>'+(s.company?'<span class="mut" style="white-space:normal">'+esc(s.company)+'</span>':'')+'</td><td>'+esc(s.kind||'')+'</td></tr>'}).join('')+'</table></div>';
  else body='<div class="tw"><table class="ort ctt"><tr><th>Вид витрати</th><th>У собівартості</th><th>На кого лягає</th><th>Як ділиться</th></tr>'+CNK.map(function(k){return '<tr><td class="orn"><b>'+esc(k[0])+'</b>'+(k[4]?'<span class="pill wa">уточнюється</span>':'')+'</td><td>'+(k[1]?'так':'<span class="mut">ні</span>')+'</td><td>'+(k[2]||'<span class="mut">—</span>')+'</td><td>'+(k[3]||'<span class="mut">—</span>')+'</td></tr>'}).join('')+'</table></div>';
  return '<div class="mtop"><div class="seg">'+[['goods','Товари'],['sup','Постачальники'],['types','Види витрат']].map(function(s){return '<button type="button" data-cn="r:'+s[0]+'" class="'+(CNref===s[0]?'on':'')+'">'+s[1]+'</button>'}).join('')+'</div></div><div class="card ctst">'+body+'</div>'}
function pageCalcNew(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  if(!myaHas('calc'))return '<div class="card"><h3>Немає доступу до калькулятора собівартості</h3><div class="mut">Доступ до дій дають Ігор і Тетяна Чубар.</div></div>';
  if(!window.__tabloCalcTest)return '<div class="card"><div class="mut">Дані калькулятора ще не підключено.</div></div>';
  if(!CTlist){if(!CNerr)cnLoadL();return cnWait()}
  return '<div class="mtop cttop"><div class="seg cnm">'+[['cur','Поставки в роботі'],['arc','Архів'],['ref','Довідники']].map(function(v){return '<button type="button" data-cn="v:'+v[0]+'" class="'+(CNv===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div><span class="pill na">тест, у базу нічого не пишеться</span></div>'+(CNv==='cur'?cnCur():CNv==='ref'?cnRefs():cnArc())}
/* панель: усі перевірки й картка товару з довідника; решта вікон спільні зі старим тестом */
var _ctBody=ctBody,_ctTitle=ctTitle;
ctTitle=function(id){return id==='a|all'?'Усі перевірки':id.slice(0,2)==='r|'?esc(cnArtN(id.slice(2))):_ctTitle(id)};
ctBody=function(id){if(id==='a|all')return '<div class="card"><table class="pnt"><tbody>'+((CT&&CT.checks)||[]).map(function(c){return '<tr class="pnr" data-pn="j:v|'+esc(c.key)+'"><td>'+esc(c.title||c.key)+'</td><td class="r">'+ctVal(c)+'</td><td class="r">'+ctSt(c.state)+'</td></tr>'}).join('')+'</tbody></table></div>';
  if(id.slice(0,2)!=='r|')return _ctBody(id);var g=cnCat().filter(function(x){return x.article===id.slice(2)})[0];if(!g)return '';
  function set(t,v,src,x){return '<h4 class="cnh">'+t+'</h4><div class="cnfg">'+['Довжина, см','Ширина, см','Висота, см'].map(function(l,i){return cnFl(l,'<input class="orin cni" type="number" value="'+esc(x&&x[i]!=null?x[i]:'')+'">')}).join('')+cnFl('Об’єм штуки, м³','<input class="orin cni" type="number" value="'+esc(v==null?'':v)+'">')+cnFl('Дата','<input class="orin cni" type="date">')+'</div>'+(src?'<div class="note">Джерело: '+esc(src)+'</div>':'')}
  return '<div class="card"><div class="mut">'+esc([g.article,g.supplier].filter(Boolean).join(' · '))+'</div>'+set('Дані постачальника',g.ref,g.volume_source,[g.length_cm,g.width_cm,g.height_cm])+set('Заміряно складом',g.measured_volume_m3,'')+(g.pl!=null?'<div class="note" style="margin-top:12px">У каталозі Платформи зараз '+ctN(g.pl,4)+' м³.</div>':'')+'<div class="cnfb"><button type="button" class="cbb" disabled>Зберегти</button><span class="mut">Поля для прикладу, збереження ще немає.</span></div></div>'};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cn]');if(!b||b.disabled)return;var v=b.getAttribute('data-cn'),i=v.indexOf(':'),k=i<0?v:v.slice(0,i),x=i<0?'':v.slice(i+1),T;clearTimeout(CNtm);
  if(k==='close'){orAsk('На тестовій сторінці поставка не закривається','У робочій версії собівартість зафіксується з дати приймання, закриту поставку вже не перераховують, і з’явиться файл для BaseLinker.','','Зрозуміло',function(){});return}
  if(k==='v'){CNv=x;CNsel='';CNar='';CNstep='';CNF=null}else if(k==='e'){CNsel=x;CNstep='';CNF=null}else if(k==='s'){CNstep=x;CNF=null}else if(k==='a'){CNar=x;CNstep=''}else if(k==='r')CNref=x;
  else if(k==='f')CNF=x?{t:x,cur:x==='inv'?'USD':'PLN'}:null;
  else if(k==='m'){var o=cnTry().cost[+x];if(o)CNF={t:'cost',sup:o.sup,num:o.num,pay:o.pay,cur:o.cur}}
  else if(k==='wipe'){if(/^n\d/.test(CNsel)){delete CNT[CNsel];CNsel=''}else delete CNT[CNsel];CNF=null;cnSave()}
  else if(k==='x'){T=cnTry();x=x.split('|');T[x[0]].splice(+x[1],1);cnSave()}
  else if(k==='ok'&&x==='ship'){var h=CNF;h.nm=(h.nm||'').trim();h.err=!h.nm?'Вкажіть назву':'';if(!h.err){CNsel='n'+Date.now();cnTry().ship={nm:h.nm,date:h.date||'',vol:h.vol||''};CNF=null;CNstep='';cnSave()}}
  else if(k==='ok'){var f=CNF;T=cnTry();f.err='';if(x==='inv'){if(f.src!==f.text){f.rows=cnParse(f.text);f.src=f.text}
      f.err=!f.sup?'Виберіть постачальника':!f.num?'Вкажіть номер':!(f.rows||[]).length?'Вставте рядки':cnSkip(f.text).length?'Є непрочитані рядки':f.rows.some(function(r){return !r.box&&!r.art})?'Є невпізнані товари':''}else f.err=!f.sup?'Виберіть, кому платили':!f.num?'Вкажіть документ':!(+f.sum>0)?'Вкажіть суму':!f.type?'Виберіть вид витрати':'';
    if(!f.err){T[x].push(f);CNF=null;cnSave()}}
  if(window.__ctClose)window.__ctClose();render()});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('tr[data-cn]'))e.target.click()});
document.addEventListener('input',function(e){var t=e.target;if(!t.getAttribute)return;var k=t.getAttribute('data-cnf');if(k&&CNF)CNF[k]=t.value});
/* перемальовуємо трохи згодом, щоб клік по кнопці одразу після поля не загубився */
document.addEventListener('change',function(e){var t=e.target;if(!t.hasAttribute)return;var T;if(t.hasAttribute('data-cnf')){if(CNF)CNF[t.getAttribute('data-cnf')]=t.value}
  else if(t.hasAttribute('data-cnr')){if(CNF)CNF.rows[+t.getAttribute('data-cnr')].art=t.value}
  else if(t.hasAttribute('data-cnq')){T=cnTry();if(t.value==='')delete T.act[t.getAttribute('data-cnq')];else T.act[t.getAttribute('data-cnq')]=Math.max(0,Math.round(+t.value||0));cnSave()}
  else if(t.hasAttribute('data-cnp')){T=cnTry();if(+t.value>0)T.pl[t.getAttribute('data-cnp')]=+t.value;else delete T.pl[t.getAttribute('data-cnp')];cnSave()}
  else if(t.hasAttribute('data-cnd')){cnTry().acc=t.value;cnSave()}
  else if(t.hasAttribute('data-cna')){cnTry().a00=t.value;cnSave()}
  else if(t.hasAttribute('data-cnw')){T=cnTry();if(t.value.trim())T.why[t.getAttribute('data-cnw')]=t.value.trim();else delete T.why[t.getAttribute('data-cnw')];cnSave()}
  else return;clearTimeout(CNtm);CNtm=setTimeout(function(){if(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)&&document.activeElement.matches('[data-cnf],[data-cnq],[data-cnp],[data-cna],[data-cnw]')){var a=document.activeElement,q=['data-cnf','data-cnq','data-cnp','data-cna','data-cnw'].filter(function(n){return a.hasAttribute(n)})[0],v=a.getAttribute(q),val=a.value;render();var n=Array.prototype.filter.call(document.querySelectorAll('['+q+']'),function(z){return z.getAttribute(q)===v})[0];if(n){n.value=val;n.focus()}}else render()},250)});
/* Дія «Ціни», чернетка екрана (22.12): лише пробна сторінка. Нічого не пише в базу й нікуди не відправляє; правки живуть у браузері людини.
   Логіка: /mnt/project-files/arkhitektor-systemy/diia-tsiny-lohika-2026-12-22.md, методика: /mnt/project-files/yunit-ekonomika/systema-rozrakhunku-tsin-chernetka-2026-12-22.md */
var PRmo='price',PRc='allegro',PRv='adv',PRT=null,PRtm=0,PRm=null;
var PRCH=[['allegro','Allegro'],['shop','Сайт PL'],['eu','ЄС']],PRV={PL:.23,DE:.19,AT:.20,NL:.21,BE:.21,CZ:.21,SK:.23,HU:.27},PRN={DE:'Німеччина',AT:'Австрія',NL:'Нідерланди',BE:'Бельгія',CZ:'Чехія',SK:'Словаччина',HU:'Угорщина'};
var PRA={fx:4.4,pay:.0195,payFix:1.2,tariff:151.83,amz:.15,amzAds:.2,amzRet:5,step:.05,min:.5,promo:.4,base:.65,mass:5,jump:.2};
function prT(){if(!PRT){try{PRT=JSON.parse(localStorage.getItem('tabloPrTry')||'{}')||{}}catch(e){PRT={}}}return PRT}
function prSave(){try{localStorage.setItem('tabloPrTry',JSON.stringify(PRT||{}))}catch(e){}}
function prM(v,c){return v==null||!isFinite(v)?'—':nf(v,0)+' '+(c==='eu'?'€':'zł')}
function pr89(x,down){var n=down?Math.floor(x+1e-6):Math.ceil(x-1e-6);while(n%10<8)n+=down?-1:1;return n}
/* заробіток = a × ціна без ПДВ + b */
function prLine(o){return {a:(1-o.r)*(1-o.kc-o.kp)-o.ads-o.tar,b:(1-o.r)*(o.paid-o.fix-o.cost-o.del-o.hand)-o.r*(o.del+2*o.hand+o.fix+(o.ret||0))}}
function prMin(L,cost,share,vat){var n=(share*cost-L.b)/L.a;return L.a>0?n*(1+vat):null}
function prBuild(){var m=prBase();if(!m.adv){m.adv=1;['allegro','shop'].forEach(function(c){m.rows[c].forEach(prAdv)})}return m}
/* звичайна ціна: середня з ПДВ за 30 днів у цьому самому каналі; подарунки (майже нульова ціна) не рахуємо */
function prAvg30(c,sku,cost){var n=0,u=0,nm=c==='shop'?SHOP:'Allegro',R=pr30();(D.daily||[]).forEach(function(d){if(d.channel!==nm||d.sku!==sku||!inR(d.d,R))return;var q=+d.units||0,x=v(d.net);if(q>0&&x/q>=.3*(cost||0)){n+=x;u+=q}});return u?n/u:null}
function prBase(){if(PRm&&PRm.u===UE&&PRm.c===COST&&PRm.t===DT&&PRm.s===ST)return PRm;
  var ms=shownM().concat([curM()]),am=ms.slice(-2),inn=function(L){return function(x){return L.indexOf(String(x.month).slice(0,7))>=0}},K={},R={},C={},CO={},SI={},F={},rows={allegro:[],shop:[],eu:[]};
  (UE.channels||[]).filter(inn(am)).forEach(function(x){var o=C[x.channel]||(C[x.channel]={ads:0,net:0});o.ads+=+x.ads_pln||0;o.net+=+x.sale_net_pln||0});
  (UE.rows||[]).filter(inn(ms)).forEach(function(x){var u=+x.units||0,n=+x.sale_net_pln||0;if(!(u>0))return;var q=R[x.channel]||(R[x.channel]={u:0,b:0});q.u+=u;q.b+=+x.returned_units||0;
    if(n/u<.3*(+x.cost_pln||0)/u)return;/* подарунки не псують середню ціну */
    var k=x.channel+'|'+x.sku,o=K[k]||(K[k]={u:0,net:0,com:0,cu:0,cn:0,pro:0,del:0,du:0,hand:0,paid:0,last:null,pace:0});
    o.u+=u;o.net+=n;var cu=u-(+x.commission_missing_units||0),du=u-(+x.delivery_missing_units||0);if(cu>0){o.com+=+x.commission_pln||0;o.cn+=n*cu/u}if(du>0&&x.delivery_pln!=null){o.del+=+x.delivery_pln;o.du+=du}
    o.pro+=+x.promo_pln||0;o.hand+=+x.handling_pln||0;o.paid+=+x.delivery_paid_pln||0;
    var m=String(x.month).slice(0,7);if(!o.last||m>o.last.m)o.last={m:m,p:n/u};if(m===ms[ms.length-2])o.pace=u});
  ((COST&&COST.items)||[]).forEach(function(i){CO[i.sku]=+i.unit_cost_pln||null});((ST&&ST.items)||[]).forEach(function(i){SI[i.sku]=i});
  (((DT&&DT.forecast)||{}).rows||[]).forEach(function(f){(F[f.sku]=F[f.sku]||{})[f.country]=f});
  var ads=function(c){return C[c]&&C[c].net>0?C[c].ads/C[c].net:0},ret=function(c){return R[c]&&R[c].u?R[c].b/R[c].u:0},sk=Object.keys(CO).filter(function(s){return CO[s]});
  var rAll=(function(){var u=0,b=0;Object.keys(R).forEach(function(c){u+=R[c].u;b+=R[c].b});return u?b/u:0})(),shopM=C.shop?C.shop.net/am.length:0;
  sk.forEach(function(s){var h0=null;['allegro','shop'].forEach(function(c){var k=K[c+'|'+s],f=(F[s]||{}).PL;if(!k&&c==='allegro')return;if(!k&&!(f&&f.site_price_net_pln))return;
      var o={cost:CO[s],r:ret(c),ads:ads(c),tar:c==='shop'&&shopM?PRA.tariff/shopM:0,fix:c==='shop'?PRA.payFix:0,kc:c==='shop'?PRA.pay*(1+PRV.PL):k.cn?k.com/k.cn:null,kp:k&&k.net?Math.max(0,k.pro/k.net):0,del:k&&k.du?k.del/k.du:c==='shop'&&f?+f.best_pln:null,hand:k?k.hand/k.u:null,paid:k?k.paid/k.u:0};
      if(o.hand==null)o.hand=h0||0;else h0=h0||o.hand;var w={ch:c,sku:s,key:c+'|'+s,o:o,cur:Math.round((prAvg30(c,s,CO[s])||(k?k.last.p:+f.site_price_net_pln))*(1+PRV.PL)),vat:PRV.PL,pace:k?k.pace:0,st:SI[s]||null,miss:[]};
      if(o.kc==null)w.miss.push('комісії');if(o.del==null)w.miss.push('доставки');if(!w.miss.length){w.L=prLine(o);w.min=prMin(w.L,o.cost,PRA.min,w.vat);w.pmin=prMin(w.L,o.cost,PRA.promo,w.vat)}
      prAdv(w);rows[c].push(w)});
    var E=[];Object.keys(F[s]||{}).forEach(function(cc){var f=F[s][cc];if(!PRN[cc]||!f||f.best_pln==null)return;var g=1+PRV[cc];[['Amazon',{cost:CO[s],r:rAll,ads:PRA.amzAds*g,tar:0,fix:0,kc:PRA.amz*g,kp:0,del:+f.best_pln,hand:h0||0,paid:0,ret:PRA.amzRet*PRA.fx}],['Сайт',{cost:CO[s],r:rAll,ads:ads('shop'),tar:0,fix:PRA.payFix,kc:PRA.pay*g,kp:0,del:+f.best_pln,hand:h0||0,paid:0}]].forEach(function(x){var L=prLine(x[1]);E.push({w:x[0],cc:cc,L:L,o:x[1],vat:PRV[cc],del:+f.best_pln,min:prMin(L,CO[s],PRA.min,PRV[cc])/PRA.fx,pmin:prMin(L,CO[s],PRA.promo,PRV[cc])/PRA.fx})})});
    E=E.filter(function(e){return e.min>0});if(E.length){E.sort(function(a,b){return b.min-a.min});rows.eu.push({ch:'eu',sku:s,key:'eu|'+s,E:E,L:E[0].L,o:E[0].o,vat:E[0].vat,min:E[0].min,pmin:E[0].pmin,cur:null,miss:['поточної ціни'],pace:0,st:SI[s]||null,adv:null})}});
  return PRm={u:UE,c:COST,t:DT,s:ST,rows:rows,ads:{allegro:ads('allegro'),shop:ads('shop')},months:am}}
function prAdv(w){w.adv=null;if(w.miss.length||!w.min)return;var s=w.st,q=s?+s.stock||0:0,n;
  if(w.cur<w.min-.5){w.adv={d:1,p:pr89(w.min),t:'Нижче межі 50 %'};return}
  if(s&&s.action==='raise_price'&&q>0){var up=pr89(w.cur*(1+PRA.step)),dn=pr89(w.cur*(1+PRA.step),1);n=dn>w.cur&&w.cur*(1+PRA.step)-dn<up-w.cur*(1+PRA.step)?dn:up;w.adv={d:1,p:n,t:'Закінчиться '+dm(s.endsOn)+', '+(s.nextArrivalDate?'поставка '+dm(s.nextArrivalDate):'поставки немає'),pre:1};return}
  if(s&&(s.zone==='surplus'||s.zone==='clearance')&&q>0){n=pr89(Math.max(w.min,w.cur*(1-PRA.step)));if(n<w.cur)w.adv={d:-1,p:n,t:'Надлишок'+(s.monthsOfStock?': запасу на '+nf(s.monthsOfStock,0)+' міс.':''),pre:1}}}
function prNet(w,p){return p*(w.ch==='eu'?PRA.fx:1)/(1+w.vat)}
function prEarn(w,p){return w.L&&p>0?w.L.a*prNet(w,p)+w.L.b:null}
function prPc(w,p){var e=prEarn(w,p);return e==null?null:e/w.o.cost}
function prAll(){var r=prBuild().rows;return r.allegro.concat(r.shop,r.eu)}
function prBy(k){return prAll().filter(function(w){return w.key===k})[0]}
/* запобіжники: блок, погодження, попередження */
function prCheck(w,t){var p=+t.p,pc=prPc(w,p),o={block:[],need:[],appr:'',warn:[]};
  if(w.miss.length)o.block.push('Немає '+w.miss.join(' і '));if(!(p>0))o.block.push('Немає нової ціни');if(o.block.length||w.cur==null)return o;
  if(pc<PRA.promo)o.appr='Тетяна';if(pc<PRA.min-.0005){if(!String(t.why||'').trim())o.need.push('причина');if(!t.end)o.need.push('дата завершення')}
  var d=p/w.cur-1;if(Math.abs(d)>PRA.jump&&!t.big)o.need.push('підтвердити зміну на '+(d>0?'+':'−')+nf(Math.abs(d)*100,0)+' %');
  if([8,9].indexOf(Math.round(p)%10)<0)o.warn.push('Закінчення не на 8 або 9');if(d<0)o.warn.push('Найнижча ціна за 30 днів невідома: історію ще не зібрано');
  return o}
function prPack(){var T=prT();return prAll().filter(function(w){var t=T[w.key];return t&&!t.rej&&+t.p>0&&+t.p!==w.cur}).map(function(w){return {w:w,t:T[w.key],c:prCheck(w,T[w.key])}})}
function prPill(pc){return pmPill(pc)}
function prInp(w){var t=prT()[w.key]||{};return '<input class="orin prin" type="number" min="0" step="1" inputmode="numeric" data-prp="'+esc(w.key)+'" aria-label="Нова ціна: '+esc(pname(w.sku))+'" value="'+(t.rej||t.p==null?'':esc(t.p))+'">'}
function prRow(w){var t=prT()[w.key]||{},np=!t.rej&&+t.p>0?+t.p:null,pn=' data-pn="m:'+esc(w.key)+'"',a=w.adv,c=w.ch,e=prEarn(w,w.cur);
  return '<tr class="prr"><td class="orn"'+pn+' tabindex="0"><b>'+esc(pname(w.sku))+'</b>'+(a?'<span class="mut">'+esc(a.t)+'</span>':'')+(t.rej?'<span class="pill na">відхилено</span>':'')+'</td>'+
    (c==='eu'?'<td'+pn+'>'+esc(PRN[w.E[0].cc])+'<span class="tlbs">'+w.E[0].w+'</span></td>':'<td'+pn+'>'+prM(w.cur)+'</td><td'+pn+'>'+(e==null?'<span class="mut">немає '+esc(w.miss.join(' і '))+'</span>':prM(e)+' '+prPill(prPc(w,w.cur)))+'</td>')+
    '<td'+pn+'>'+prM(w.min,c)+'</td>'+(c==='eu'?'':'<td>'+(a?'<button type="button" class="orh" data-pr="ok:'+esc(w.key)+'" title="Поставити цю ціну">'+(a.d>0?'↑ ':'↓ ')+prM(a.p)+'</button>':'<span class="mut">—</span>')+'</td>')+
    '<td>'+prInp(w)+'</td><td id="prw_'+esc(w.key)+'">'+prAfter(w,np)+'</td></tr>'}
function prAfter(w,p){return p?prM(prEarn(w,p))+' '+prPill(prPc(w,p)):'<span class="mut">—</span>'}
function prTable(){var c=PRc,L=prBuild().rows[c].slice(),T=prT();if(!L.length)return '<div class="mut">Немає товарів із даними для цього каналу.</div>';
  var mv=function(w){return w.adv?Math.abs((w.adv.p-w.cur)*(w.pace||.1)):0};L.sort(function(a,b){return c==='eu'?b.min-a.min:mv(b)-mv(a)||b.pace-a.pace});
  var G=c==='eu'?[['',L]]:[['Підняти',L.filter(function(w){return w.adv&&w.adv.d>0})],['Знизити',L.filter(function(w){return w.adv&&w.adv.d<0})]];
  if(c!=='eu'){var rest=L.filter(function(w){return !w.adv});if(PRv==='all')G.push(['Без поради',rest]);else{rest=rest.filter(function(w){return T[w.key]&&+T[w.key].p>0});if(rest.length)G.push(['Ваші зміни',rest])}}
  var th=c==='eu'?'<th>Товар</th><th>Найдорожча<br>країна</th><th>Нижня межа</th><th>Нова ціна, €</th><th>Заробіток після</th>':'<th>Товар</th><th>Звичайна<br>ціна</th><th>Заробіток<br>зі штуки</th><th>Нижня межа</th><th>Порада</th><th>Нова ціна, zł</th><th>Заробіток після</th>',n=c==='eu'?5:7;
  var b=G.map(function(g){return g[1].length?(g[0]?'<tr class="orgz"><td colspan="'+n+'">'+g[0]+' · '+num(g[1].length)+'</td></tr>':'')+g[1].map(prRow).join(''):''}).join('');
  return '<div class="tw"><table class="ort prt"><tr>'+th+'</tr>'+(b||'<tr><td colspan="'+n+'" class="mut">Порад немає.</td></tr>')+'</table></div>'}
function prPackHtml(){var P=prPack();if(!P.length)return '<div class="card"><h3>Змін ще немає</h3><div class="mut">Прийміть пораду або впишіть нову ціну.</div></div>';
  var sk={},bl=0,nd=0,ap=0,dm0=0;P.forEach(function(x){sk[x.w.sku]=1;if(x.c.block.length)bl++;else if(x.c.need.length)nd++;else if(x.c.appr)ap++;if(x.w.cur)dm0+=(prEarn(x.w,+x.t.p)-prEarn(x.w,x.w.cur))*x.w.pace});
  var ns=Object.keys(sk).length,mass=ns>PRA.mass,al=P.filter(function(x){return x.w.ch==='allegro'}).length;
  function f(l,v,s){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'}
  var h='<div class="card"><div class="opg" style="margin-top:0">'+f('Товарів',num(ns))+f('Змін',num(P.length))+f('Заробіток на місяць',(dm0>=0?'+':'−')+prM(Math.abs(dm0)),'якщо продажі не зміняться')+'</div>'+
    (mass?'<div class="ctpb prl"><b>Масова зміна: понад '+PRA.mass+' товарів.</b> Погоджують Ігор і Тетяна.</div>':'')+(al?'<div class="ctpb prl"><b>TikTok Shop теж може змінитися:</b> його ціна рахується від ціни Allegro.</div>':'')+'</div><div style="height:16px"></div>';
  h+='<div class="card"><div class="tw"><table class="ort prt"><tr><th>Товар</th><th>Канал</th><th>Було</th><th>Стане</th><th>Заробіток</th><th>Стан</th><th></th></tr>'+P.map(function(x){var w=x.w,c=x.c,t=x.t,k=esc(w.key),pc=prPc(w,+t.p),low=!c.block.length&&pc<PRA.min-.0005,big=w.cur&&Math.abs(+t.p/w.cur-1)>PRA.jump;
    var st=c.block.length?'<span class="pill down">не можна</span>':c.need.length?'<span class="pill wa">заповніть</span>':c.appr||mass?'<span class="pill wa">на погодження</span>':'<span class="pill up">готово</span>';
    var ex=c.block.concat(c.warn).map(esc).join('. ');
    return '<tr class="prr"><td class="orn" data-pn="m:'+k+'" tabindex="0"><b>'+esc(pname(w.sku))+'</b></td><td>'+PRCH.filter(function(q){return q[0]===w.ch})[0][1]+'</td><td>'+prM(w.cur,w.ch)+'</td><td><b>'+prM(+t.p,w.ch)+'</b></td><td>'+prM(prEarn(w,+t.p))+' '+prPill(pc)+'</td><td>'+st+'</td><td><button type="button" class="cbtn sm" data-pr="del:'+k+'">Прибрати</button></td></tr>'+
      (low||big||ex?'<tr class="prx"><td colspan="7">'+(ex?'<div class="mut">'+ex+'.</div>':'')+(low?'<div class="prf"><label>Чому нижче межі<input class="orin orwide" type="text" data-prw="'+k+'" value="'+esc(t.why||'')+'"></label><label>До якої дати<input class="orin prd" type="date" data-pre="'+k+'" value="'+esc(t.end||'')+'"></label>'+(c.appr?'<span class="mut">Нижче '+nf(PRA.promo*100,0)+' %: погоджує '+c.appr+' <span class="pill na">попередньо</span></span>':'')+'</div>':'')+
        (big?'<label class="prb"><input type="checkbox" data-prg="'+k+'"'+(t.big?' checked':'')+'> Так, саме '+prM(+t.p,w.ch)+' замість '+prM(w.cur,w.ch)+'</label>':'')+'</td></tr>':'')}).join('')+'</table></div>'+
    '<div class="ctnx prn"><span class="mut">'+(bl?'Спершу приберіть рядки, які не можна відправити.':nd?'Заповніть позначені рядки.':'')+'</span><button type="button" class="cbtn" data-pr="wipe">Очистити</button><button type="button" class="cbb" data-pr="send"'+(bl||nd?' disabled':'')+'>'+(ap||mass?'Передати на погодження':'Підтвердити й відправити')+'</button></div></div>';
  return h}
function pagePrices(){if(!window.__tabloPricesTest||!(window.TABLO_USER&&TABLO_USER.admin))return '<div class="card"><h3>Немає доступу до цін</h3><div class="mut">Доступ до цієї дії дає Ігор.</div></div>';
  ueLoad();costLoad();dtLoad();if(typeof stLoad==='function')stLoad();
  if(UEerr||DTerr||COST&&COST.err)return '<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  if(!UE||!COST||!DT||!ST)return '<div class="card"><div class="mut">Завантаження даних…</div></div>';
  var n=prPack().length,pk=PRv==='pack',pr=PRmo==='promo',h='<div class="mtop cttop"><div class="seg">'+[['price','Ціни'],['promo','Акції']].map(function(v){return '<button type="button" data-pr="t:'+v[0]+'" class="'+(PRmo===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>'+(pr?pmSteps():'<div class="seg">'+[['adv','Поради'],['all','Усі товари'],['pack','Пакет змін'+(n?' · '+n:'')]].map(function(v){return '<button type="button" data-pr="v:'+v[0]+'" class="'+(PRv===v[0]?'on':'')+'">'+v[1]+'</button>'}).join('')+'</div>')+
    (pk||pr?'':'<div class="seg">'+PRCH.map(function(c){return '<button type="button" data-pr="c:'+c[0]+'" class="'+(PRc===c[0]?'on':'')+'">'+c[1]+'</button>'}).join('')+'</div>')+'<button type="button" class="cbtn sm prh" data-pn="m:rules">Як рахуємо</button><span class="pill na">тест</span></div>';
  return h+(pr?pagePromo():pk?prPackHtml():'<div class="card">'+prTable()+'</div>')}
function prTitle(k){if(k==='rules')return 'Як рахуємо';return esc(pname(k.slice(k.indexOf('|')+1)))}
function prBody(k){if(k==='rules')return prRules();if(k.slice(0,2)==='p|')return pmBody(k.slice(2));var w=prBy(k);if(!w)return '<div class="card"><div class="mut">Немає даних.</div></div>';var t=prT()[k]||{},np=!t.rej&&+t.p>0?+t.p:null,c=w.ch,a=w.adv,s=w.st,gap='<div style="height:16px"></div>';
  function f(l,v,x){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(x?'<small>'+x+'</small>':'')+'</div>'}
  var sib=prAll().filter(function(x){return x.sku===w.sku}),h='<div class="mtop"><div class="seg">'+sib.map(function(x){return '<button type="button" data-pn="m:'+esc(x.key)+'" class="'+(x===w?'on':'')+'">'+PRCH.filter(function(q){return q[0]===x.ch})[0][1]+'</button>'}).join('')+'</div></div>';
  h+='<div class="card">'+(a?'<h3>'+(a.d>0?'Підняти':'Знизити')+' до '+prM(a.p,c)+'</h3><div class="desc">'+esc(a.t)+(a.pre?'. Крок '+nf(PRA.step*100,0)+' % попередній':'')+'</div>':w.miss.length?'<h3>Поради немає</h3><div class="desc">Бракує '+esc(w.miss.join(' і '))+'</div>':'<h3>Ціна в порядку</h3>')+
    '<div class="opg">'+(c==='eu'?'':f('Звичайна ціна',prM(w.cur),'середня за 30 днів'))+f('Ціна в каналі','—','ще не отримано')+f('Нижня межа',prM(w.min,c),nf(PRA.min*100,0)+' % від собівартості')+f('Акційна межа',prM(w.pmin,c),nf(PRA.promo*100,0)+' %')+(s?f('На складі',num(+s.stock||0)+' шт',s.monthsOfStock!=null?'на '+nf(s.monthsOfStock,1)+' міс.':''):'')+'</div>'+
    '<div class="opr prq"><label>Нова ціна, '+(c==='eu'?'€':'zł')+' '+prInp(w)+'</label>'+(a&&np!==a.p?'<button type="button" class="cbb" data-pr="ok:'+esc(k)+'">Прийняти '+prM(a.p,c)+'</button>':'')+(a&&!t.rej?'<button type="button" class="cbtn" data-pr="rej:'+esc(k)+'">Відхилити</button>':'')+'</div>'+
    (t.rej?'<label class="prf">Чому відхилено<input class="orin orwide" type="text" data-prw="'+esc(k)+'" value="'+esc(t.why||'')+'"></label>':'')+(np?'<div class="note">Перекреслена ціна за правилом: '+prM(pr89(np/PRA.base),c)+'. У канал її не відправляємо, доки не перевірено правило 30 днів.</div>':'')+'</div>'+gap;
  if(c==='eu'){h+='<div class="card"><h3>Нижня межа за країнами</h3><div class="tw"><table class="pnt"><tr><th>Країна</th><th>Канал</th><th class="r">Доставка</th><th class="r">Нижня межа</th>'+(np?'<th class="r">Заробіток</th>':'')+'</tr>'+w.E.map(function(e){var x=e.L.a*np*PRA.fx/(1+e.vat)+e.L.b;return '<tr><td>'+PRN[e.cc]+'</td><td>'+e.w+'</td><td class="r">'+prM(e.del)+'</td><td class="r">'+prM(e.min,'eu')+'</td>'+(np?'<td class="r">'+prM(x)+' '+prPill(x/e.o.cost)+'</td>':'')+'</tr>'}).join('')+'</table></div></div>';return h}
  if(!w.L)return h;
  function col(p){var n=prNet(w,p),o=w.o,e=prEarn(w,p),R=[['Ціна без ПДВ',n],['Собівартість',-o.cost],['Комісія й промо',-(n*(o.kc+o.kp)+o.fix)],['Доставка',-(o.del-o.paid)],['Обробка на складі',-o.hand],['Реклама',-n*o.ads]];if(o.tar)R.push(['Тариф магазину',-n*o.tar]);var sm=R.reduce(function(z,x){return z+x[1]},0);R.push(['Повернення',e-sm]);return R}
  var A=col(w.cur),B=np?col(np):null,ea=prEarn(w,w.cur),eb=np?prEarn(w,np):null;function m(v){return (v<-.5?'−':'')+prM(Math.abs(v))}
  h+='<div class="card"><h3>З чого складається заробіток</h3><div class="tw"><table class="pnt"><tr><th></th><th class="r">'+'Зараз'+', '+prM(w.cur)+'</th>'+(B?'<th class="r">Стане, '+prM(np)+'</th>':'')+'</tr>'+A.map(function(x,i){return '<tr><td>'+x[0]+'</td><td class="r">'+m(x[1])+'</td>'+(B?'<td class="r">'+m(B[i][1])+'</td>':'')+'</tr>'}).join('')+
    '<tr class="on"><td>Лишається зі штуки</td><td class="r">'+m(ea)+' '+prPill(prPc(w,w.cur))+'</td>'+(B?'<td class="r">'+m(eb)+' '+prPill(prPc(w,np))+'</td>':'')+'</tr></table></div></div>'+gap;
  h+='<div class="card"><h3>Прогноз на місяць <span class="pill na">попередньо</span></h3><div class="opg">'+f('Продано за '+mName(shownM().slice(-1)[0]),num(w.pace)+' шт')+f('Заробіток зараз',m(ea*w.pace))+(np?f('За нової ціни',m(eb*w.pace)):'')+'</div><div class="note">Якщо темп продажів не зміниться. Як ціна впливає на продажі, порахуємо, коли назбирається історія цін.</div></div>';
  return h}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pr]');if(!b||b.disabled)return;var v=b.getAttribute('data-pr'),i=v.indexOf(':'),k=i<0?v:v.slice(0,i),x=i<0?'':v.slice(i+1),T=prT(),w;clearTimeout(PRtm);
  if(k==='t')PRmo=x;else if(k==='v')PRv=x;else if(k==='c')PRc=x;else if(k==='ok'){w=prBy(x);if(w&&w.adv)T[x]={p:w.adv.p}}else if(k==='rej')T[x]={rej:1};else if(k==='del')delete T[x];
  else if(k==='wipe'){orAsk('Очистити пакет?','Усі ваші зміни цін на цій сторінці зникнуть.','','Очистити',function(){PRT={};prSave();render()});return}
  else if(k==='send'){orAsk('На тестовій сторінці ціни не відправляються','Перше відправлення планується на сайті PL: там Платформа сама прочитає ціну до й після. Для інших каналів спершу потрібні отримані ціни.','','Зрозуміло',function(){});return}
  prSave();render()});
document.addEventListener('input',function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute('data-prp'))return;var k=t.getAttribute('data-prp'),w=prBy(k),c=document.getElementById('prw_'+k);if(w&&c)c.innerHTML=prAfter(w,+t.value>0?+t.value:null)});
/* перемальовуємо трохи згодом, щоб клік по кнопці одразу після поля не загубився */
document.addEventListener('change',function(e){var t=e.target,T=prT(),k,Q=['data-prp','data-prw','data-pre','data-prg'];if(!t.hasAttribute)return;var q=Q.filter(function(n){return t.hasAttribute(n)})[0];if(!q)return;k=t.getAttribute(q);
  if(q==='data-prp'){if(+t.value>0)T[k]=Object.assign({},T[k],{p:+t.value,rej:0,big:0});else delete T[k]}else{T[k]=T[k]||{};if(q==='data-prw')T[k].why=t.value;else if(q==='data-pre')T[k].end=t.value;else T[k].big=t.checked?1:0}
  prSave();clearTimeout(PRtm);PRtm=setTimeout(function(){var a=document.activeElement,n=a&&a.hasAttribute&&Q.filter(function(z){return a.hasAttribute(z)})[0],y=n&&a.getAttribute(n),val=n&&a.value,inP=n&&!!a.closest('#pnl');render();if(n){var g=Array.prototype.filter.call(document.querySelectorAll('['+n+']'),function(z){return z.getAttribute(n)===y&&!!z.closest('#pnl')===inP})[0];if(g){if(g.type!=='checkbox')g.value=val;g.focus()}}},250)});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('.prr td[data-pn]'))e.target.click()});
/* Вкладка «Акції» (23.12): кроки 1–6 з розділу 11 логіки, розрахунок за розділом 12 методики. Лише пробна сторінка: нічого не пише й не відправляє.
   Акція завжди для одного каналу, звичайна ціна береться з цього самого каналу. Знижка перемикачем із кроком 5 % (Ігор 23.12).
   PMA.clear: нижня межа розпродажу (частка від собівартості). null, доки Ігор її не затвердив; тоді діє звичайна акційна межа. */
var PMA={clear:null,step:5,max:25,def:10},PMS=null,PMst='goods',PMtm=0;
var PMCH=[['allegro','Allegro'],['shop','Сайт PL'],['amz','Amazon DE'],['eus','Сайт ЄС']],PMG=[['traffic','Продаж і трафік'],['clear','Розпродаж']],PMM=[['disc','Знижка'],['gift','Подарунок'],['one','Другий товар за 1 zł'],['set','Комплект'],['ship','Безкоштовна доставка']],PMF=[['own','Ми'],['mkt','Майданчик'],['co','Спільно']];
function pmGet(){if(!PMS){try{PMS=JSON.parse(localStorage.getItem('tabloPrPromo')||'null')}catch(e){}if(!PMS||!PMS.sel)PMS={goal:'traffic',ch:'allegro',cc:'DE',mech:'disc',fund:'own',sel:{}}}return PMS}
function pmSave(){try{localStorage.setItem('tabloPrPromo',JSON.stringify(PMS))}catch(e){}}
function pmN(L,k){return (L.filter(function(x){return x[0]===k})[0]||['',''])[1]}
function pmLow(){var P=pmGet();return P.goal==='clear'&&PMA.clear!=null?PMA.clear:PRA.promo}
function pmEu(){return pmGet().ch==='amz'||pmGet().ch==='eus'}
function pmTwo(){var m=pmGet().mech;return m==='set'||m==='one'}
/* рядки обраного каналу в одному вигляді: звичайна ціна, складові заробітку, валюта */
function pmRows(){var P=pmGet(),R=prBuild().rows,cc=P.ch==='amz'?'DE':P.cc,wh=P.ch==='amz'?'Amazon':'Сайт';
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
    (it?pmFl(P.mech==='gift'?'Що даруємо':'Другий товар','<select class="orin cni" data-pmf="item">'+pmOpt([['','Виберіть']].concat(pmRows().map(function(w){return [w.sku,pname(w.sku)]})),P.item||'')+'</select>')+pmFl('Доплата за доставку, '+(pmEu()?'€':'zł'),pmI('extra','number',' min="0" step="1"')):'')+
    (P.mech==='disc'?pmFl('Хто платить',pmS('fund',PMF))+(P.fund==='co'?pmFl('Частка майданчика, %',pmI('share','number',' min="0" max="100" step="5"')):''):'')+pmFl('Від',pmI('from','date'))+pmFl('До',pmI('to','date',P.from?' min="'+esc(P.from)+'"':''))+'</div></div><div style="height:16px"></div>'}
function pmGoods(){var P=pmGet(),L=pmRows(),cl=P.goal==='clear',n=pmSel().length;
  if(pmEu())return pmCond()+'<div class="card"><h3>Ціни '+(P.ch==='amz'?'Amazon':'сайту ЄС')+' ще не отримано</h3><div class="mut">Акцію порахуємо, коли Платформа почне отримувати ціни цього каналу.</div></div>';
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

/* Патерн «Підняти ціну» на «Скоро закінчиться» (Ігор 11.12): товари з tablo_alerts rule_code = price_raise; на скільки піднімати, платформа не радить */
function soonPat(){al3Load();if(!window.__tabloAlertsBot)return '';
  if(!AL3)return '<div class="card"><h3>Підняти ціну</h3><div class="mut">'+(AL3err?'Не вдалося отримати патерн. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div><div style="height:16px"></div>';
  var L=(AL3.active||[]).filter(function(a){return a.rule_code==='price_raise'}).sort(alSort),rl=(AL3.rules||[]).filter(function(r){return r.rule_code==='price_raise'})[0]||{},m=0;L.forEach(function(a){m+=alThreat(a)});
  var fd=((rl.thresholds||{}).fire_days_left||{}).value;
  return '<div class="card alin2"><h3>Підняти ціну'+(L.length?' <span class="mut altm">'+plN(L.length,['товар','товари','товарів'])+(m>0?' · '+zl(m)+' недоотримуємо до приходу, оцінка':'')+'</span>':'')+'</h3><div class="desc">Товар ще є, але за поточним темпом закінчиться раніше, ніж приїде поставка. Вища ціна сповільнить продаж і дасть більше з кожної штуки. На скільки підняти, вирішує людина.'+(fd?' «Горить» — товару лишилось не більше ніж на '+plN(fd,['день','дні','днів'])+'.':'')+'</div>'+
    (L.length?'<div class="alst">'+L.map(al4Row).join('')+'</div>':'<div class="mut">Зараз таких товарів немає.</div>')+'</div><div style="height:16px"></div>'}
/* «Детальніше» (Ігор 12.12): згорнутий блок; що людина розгорнула, браузер пам'ятає */
var FOLD={};try{FOLD=JSON.parse(localStorage.getItem('tabloFold')||'{}')||{}}catch(e){}
function fold(id,title,desc,body,foot){return '<details class="card fold" data-fold="'+id+'"'+(FOLD[id]?' open':'')+'><summary><span class="fdt"><b>'+title+'</b>'+(desc?'<span class="desc">'+desc+'</span>':'')+'</span><span class="fdm">'+(FOLD[id]?'Згорнути':'Детальніше')+'</span></summary><div class="fdb">'+body+(foot?'<div class="foot">'+foot+'</div>':'')+'</div></details>'}
document.addEventListener('toggle',function(e){var d=e.target;if(!d||!d.matches||!d.matches('details[data-fold]'))return;var id=d.getAttribute('data-fold');if(d.open)FOLD[id]=1;else delete FOLD[id];try{localStorage.setItem('tabloFold',JSON.stringify(FOLD))}catch(x){}var m=d.querySelector('.fdm');if(m)m.textContent=d.open?'Згорнути':'Детальніше'},true);
/* «Скоро закінчиться»: головний блок — шкала часу (Ігор 12.12) */
function soonLine(its,day,arr0,T){if(!its.length)return '<div class="card"><h3>Скільки днів не буде товару</h3><div class="mut">Зараз немає товарів, які закінчаться раніше, ніж приїде новий.</div></div><div style="height:16px"></div>';
  function dd(d){return d?Math.round((new Date(d+'T00:00:00Z')-new Date(day+'T00:00:00Z'))/864e5):null}
  var R=its.map(function(x){var e=+x.stock===0?0:Math.max(0,dd(x.endsOn)||0),a=x.nextArrivalDate?dd(x.nextArrivalDate):dd(arr0),no=!x.nextArrivalDate;return {x:x,e:e,a:a==null?e:Math.max(a,e),no:no}});
  var mx=Math.max.apply(null,R.map(function(r){return r.a}).concat([30]));mx=Math.ceil(mx/30)*30;
  function pc(v){return (v/mx*100).toFixed(2)+'%'}
  var ax='';for(var d=0;d<=mx;d+=30){var dt=new Date(new Date(day+'T00:00:00Z').getTime()+d*864e5).toISOString().slice(0,10);ax+='<span style="left:'+pc(d)+'">'+(d===0?'сьогодні':dt.slice(8,10)+'.'+dt.slice(5,7))+'</span>'}
  var lost=+T.lostMarginUntilArrival||0;
  var b='<div class="tl">'+R.map(function(r){var x=r.x,z=r.a-r.e,nm=x.name||x.title||x.sku;
    return '<div class="tlr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"'+tipAttr(esc(nm),[['Залишок',num(x.stock)+' шт','#5a9a94'],['Закінчиться',+x.stock===0?'вже немає':dmy(x.endsOn),'#5a9a94'],[r.no?'Поставки немає, якщо замовити сьогодні':'Прихід',dmy(r.no?arr0:x.nextArrivalDate),'#e04f4f'],['Втратимо маржі до приходу',x.lostMarginUntilArrival!=null?num(x.lostMarginUntilArrival)+' zł':'—','#e04f4f']])+'><div class="tln"><b>'+esc(nm)+'</b><span>'+(+x.stock===0?'вже немає':'залишок '+num(x.stock)+' шт')+(r.no?' · поставки немає':'')+'</span></div>'+
      '<div class="tlb"><i class="s" style="left:0;width:'+pc(r.e)+'"></i><i class="'+(r.no?'w':'z')+'" style="left:'+pc(r.e)+';width:'+pc(z)+'"></i><i class="a" style="left:'+pc(r.a)+'"></i></div>'+
      '<div class="tlv"><b>'+plN(z,['день','дні','днів'])+'</b>'+(x.lostMarginUntilArrival!=null?num(x.lostMarginUntilArrival)+' zł':'')+'</div></div>'}).join('')+'</div>';
  b+='<div class="tlax"><div></div><div>'+ax+'</div><div></div></div>';
  return '<div class="card"><h3>Скільки днів не буде товару'+(lost>0?' <span class="mut altm">втратимо ≈ '+num(lost)+' zł маржі до приходу</span>':'')+'</h3><div class="desc">Зелене — поки товар є. Червоне — дні без товару до приходу. Штрих — поставки немає: рахуємо до '+dmy(arr0)+', коли приїхав би товар, замовлений сьогодні. Риска — прихід. Клік відкриває картку товару.</div>'+b+'</div><div style="height:16px"></div>'}
/* «Надлишок»: головний блок — смуги товарів за сумою надлишку (Ігор 12.12) */
function surBars(its){var L=its.slice().sort(function(a,b){return (+b.surplusValuePln||0)-(+a.surplusValuePln||0)}),top=L.slice(0,10),mx=Math.max.apply(null,top.map(function(x){return +x.surplusValuePln||0}).concat([1])),rest=L.slice(10).reduce(function(s,x){return s+(+x.surplusValuePln||0)},0);
  if(!top.length)return '';
  return '<div style="height:16px"></div><div class="card"><h3>Де заморожені гроші</h3><div class="desc">Надлишок за собівартістю, найбільші перші. Жовтий підпис — поставка з цим товаром ще їде, надлишок зросте. Клік відкриває картку товару.</div><div class="hb">'+top.map(function(x){var v=+x.surplusValuePln||0,inc=+x.incomingUnits>0;
    return '<div class="hbr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(x.name||x.title||x.sku)+'</b>'+(inc?' <span style="color:#d97706;font-size:12px">+'+num(x.incomingUnits)+' шт їде</span>':'')+'</span><span class="hbt"><i style="width:'+(v/mx*100).toFixed(1)+'%;background:#e07a5f"></i></span><span class="hbv"><b>'+num(v)+' zł</b> <span class="mut">· '+(x.monthsOfStock!=null?nf(+x.monthsOfStock,0)+' міс.':'—')+'</span></span></div>'}).join('')+'</div>'+(rest>0?'<div class="foot">Ще '+plN(L.length-10,['товар','товари','товарів'])+' разом на '+num(rest)+' zł.</div>':'')+'</div><div style="height:16px"></div>'}

/* Критик 12.12: Escape закриває випадні списки й меню; клік по групі тривог прокручує до списку; широкі таблиці з підказкою й закріпленою першою колонкою */
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=document.querySelectorAll('.dd.open');if(o.length){o.forEach(function(x){x.classList.remove('open')});CAL.a=null;return}if(document.body.classList.contains('sopen')&&typeof sideAct==='function')sideAct('close')});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-set^="alo="]');if(!t)return;setTimeout(function(){var l=document.getElementById('alin');if(!l)return;var r=l.getBoundingClientRect();if(r.top>innerHeight*0.6||r.top<0)l.scrollIntoView({behavior:'smooth',block:'start'})},60)});
function twMark(){document.querySelectorAll('.tw').forEach(function(w){var o=w.scrollWidth>w.clientWidth+4;w.classList.toggle('ovf',o);var p=w.previousElementSibling,has=p&&p.classList&&p.classList.contains('twh');if(o&&!has)w.insertAdjacentHTML('beforebegin','<div class="twh">Таблиця ширша за екран: гортайте вбік</div>');else if(!o&&has)p.remove()})}
(function(){var R0=render;render=function(){var r=R0.apply(this,arguments);try{twMark()}catch(e){}return r}})();
addEventListener('resize',function(){clearTimeout(window.__twT);window.__twT=setTimeout(twMark,150)});
/* Ігор 19.12: напис і тінь мають зникати, щойно таблиця вміщається (згорнули меню, розгорнули панель), а не лише після перемальовування */
(function(){if(!window.ResizeObserver)return;var ro=new ResizeObserver(function(){clearTimeout(window.__twT);window.__twT=setTimeout(twMark,60)}),seen=typeof WeakSet==='function'?new WeakSet():null;
  var R0=render;render=function(){var r=R0.apply(this,arguments);try{document.querySelectorAll('.tw').forEach(function(w){if(seen&&seen.has(w))return;if(seen)seen.add(w);ro.observe(w)})}catch(e){}return r};
  var a=document.getElementById('app');if(a)ro.observe(a)})();

/* ---------- Залучення покупців: зведення, реклама, безкоштовне (чернетка 18.12, Ігор) ---------- */
var AQG=[['cre','Креативи','Meta і TikTok: ролики й картинки, які робимо самі','tab=cre','var(--c-paid)'],['adv','Реклама','Google, Allegro, Amazon та інша платна реклама','tab=adsm','var(--c-spend)'],['free','Безкоштовне залучення','Соцмережі без реклами, пошук, прямі заходи на сайт','tab=free','var(--c-free)'],['mp','Маркетплейси без реклами','Покупці, що самі знайшли товар на Allegro чи Amazon','','var(--c-prev)']];
function aqCalc(r){var G={};AQG.forEach(function(g){G[g[0]]={net:0,spend:0,parts:{}}});
  function add(k,n,net,sp){var g=G[k],p=g.parts[n]||(g.parts[n]={net:0,spend:0});g.net+=net;g.spend+=sp;p.net+=net;p.spend+=sp}
  D.daily.forEach(function(d){if(!inR(d.d,r))return;var n=v(d.net),s0=d.source||'',mp=MP.indexOf(d.channel)>=0,soc=s0==='Meta'||s0==='TikTok';
    if(mp)add('mp',chName(d.channel),n,0);else if(d.paid===true)add(soc?'cre':'adv',soc?s0:(s0==='Пошук'?'Google':cap(s0||'інше')),n,0);
    else if(d.channel===SHOP)add('free',soc?'Соцмережі':s0==='Пошук'?'Пошук Google':cap(s0||'не визначено'),n,0);else add('mp',chName(d.channel),n,0)});
  D.adsDaily.forEach(function(x){if(!inR(x.d,r))return;var mp=MP.indexOf(x.channel)>=0,s0=x.source||'',soc=!mp&&(s0==='Meta'||s0==='TikTok'),sp=v(x.spend);
    if(mp){var sl=v(x.sales);add('adv',chName(x.channel),sl,sp);add('mp',chName(x.channel),-sl,0)}else add(soc?'cre':'adv',soc?s0:(s0==='Пошук'?'Google':cap(s0||'інше')),0,sp)});
  var tot=0,sp=0;AQG.forEach(function(g){tot+=G[g[0]].net;sp+=G[g[0]].spend});G.tot=tot;G.sp=sp;return G}
function aqParts(P,withSpend){var K=Object.keys(P).filter(function(n){return Math.abs(P[n].net)>0.5||P[n].spend>0.5}).sort(function(a,b){return P[b].net-P[a].net});return K.slice(0,6).map(function(n){return esc(n)+' '+money(P[n].net)+(withSpend&&P[n].spend>0?' ('+coef(P[n].net,P[n].spend)+')':'')}).join(' · ')+(K.length>6?' · ще '+(K.length-6):'')}
function aqRow(name,sub,go,col,g,gb,tot,parts){var w=tot>0?Math.max(0,g.net)/tot*100:0;
  return '<div class="aqr'+(go?' go':'')+'"'+(go?' data-go="'+go+'"':'')+'><div class="aqn"><b>'+name+(go?' <i class="crch"></i>':'')+'</b><small>'+(parts||sub)+'</small></div>'+
    '<div class="aqv"><b>'+money(g.net)+'</b>'+(gb?delta(g.net,gb.net):'')+'<small>'+nf(w,0)+' % продажів</small></div>'+
    '<div class="aqs">'+(g.spend>0?'<b>'+money(g.spend)+'</b><small>витрачено · продажі ÷ витрати '+coef(g.net,g.spend)+'</small>':'<small>без витрат на рекламу</small>')+'</div>'+
    '<div class="aqb"><i style="width:'+w.toFixed(1)+'%;background:'+col+'"></i></div></div>'}
function aqPer(r){var t=S[PK()]==='c'?gSpan(r):gLab();return t.charAt(0).toLowerCase()+t.slice(1)}
function pageAcq(){GX='';var r=gRange(),q=gPrev(),G=aqCalc(r),B=q?aqCalc(q):null,an=aqPer(r),paid=G.cre.net+G.adv.net,n=alrN();
  var h='<div class="card crtop"><div class="crtb"><b>'+money(G.tot)+'</b><span>продажі без ПДВ'+(B?' '+delta(G.tot,B.tot):'')+'</span></div><div class="crtt">Платне залучення дало <b>'+(G.tot>0?nf(paid/G.tot*100,0):'0')+' %</b> продажів, витрачено <b>'+money(G.sp)+'</b>'+(G.sp>0?' (продажі ÷ витрати '+coef(paid,G.sp)+')':'')+'</div>'+
    (n?'<div class="crth"><button class="crchip" data-go="tab=alr"><small>Потребує уваги</small><b>Тривоги: '+num(n)+'</b> →</button></div>':'')+'</div>';
  h+='<div style="height:16px"></div>'+card('Звідки прийшли покупці','Продажі без ПДВ за джерелом покупця. Натисніть рядок, щоб відкрити розділ','<div class="aql">'+AQG.map(function(g){var x=G[g[0]];return aqRow(g[1],g[2],g[3],g[4],x,B&&B[g[0]],G.tot,aqParts(x.parts,g[0]==='cre'||g[0]==='adv'))}).join('')+'</div>','Замовлення за джерелами база поки не віддає, тому тут продажі. Для Allegro й Amazon продажі з реклами — за даними рекламних кабінетів.');
  return h}
function pageAdsm(){GX='';var r=gRange(),q=gPrev(),G=aqCalc(r).adv,B=q?aqCalc(q).adv:null,P=G.parts,K=Object.keys(P).sort(function(a,b){return P[b].spend-P[a].spend||P[b].net-P[a].net}),n=alrN();
  var h='<div class="card crtop"><div class="crtb"><b>'+money(G.spend)+'</b><span>витрачено на рекламу'+(B?' '+delta(G.spend,B.spend).replace(/pill (up|down)/,'pill na'):'')+'</span></div><div class="crtt">Продано з реклами на <b>'+money(G.net)+'</b>'+(G.spend>0?', продажі ÷ витрати '+coef(G.net,G.spend):'')+'. Креативи Meta й TikTok тут не рахуються, вони в окремому розділі.</div>'+
    (n?'<div class="crth"><button class="crchip" data-go="tab=alr"><small>Де горить</small><b>Тривоги: '+num(n)+'</b> →</button></div>':'')+'</div>';
  h+='<div style="height:16px"></div>'+card('Реклама за каналами','Від найбільших витрат',K.length?'<div class="aql">'+K.map(function(k){return aqRow(esc(k),'','', 'var(--c-spend)',P[k],B&&B.parts[k],G.net,'')}).join('')+'</div>':'<div class="mut">За цей період такої реклами не було.</div>');
  return h}
function pageFree(){GX='';var r=gRange(),q=gPrev(),G=aqCalc(r),B=q?aqCalc(q):null,F=G.free,P=F.parts,K=Object.keys(P).sort(function(a,b){return P[b].net-P[a].net});
  var h='<div class="card crtop"><div class="crtb"><b>'+money(F.net)+'</b><span>продажі сайту без реклами'+(B?' '+delta(F.net,B.free.net):'')+'</span></div><div class="crtt">Це <b>'+(G.tot>0?nf(F.net/G.tot*100,0):'0')+' %</b> усіх продажів. За цих покупців ми не платили рекламі.</div></div>';
  h+='<div style="height:16px"></div>'+card('Інші джерела: звідки прийшли без реклами','Продажі інтернет-магазину без ПДВ',K.length?'<div class="aql">'+K.map(function(k){var soc=k==='Соцмережі';return aqRow(esc(k),'',soc?'tab=soc':'','var(--c-free)',P[k],B&&B.free.parts[k],F.net,soc?'Instagram, Facebook, TikTok без реклами: пости, профіль, посилання':k==='Пошук Google'?'люди самі знайшли нас у пошуку':'')}).join('')+'</div>':'<div class="mut">За цей період таких продажів не було.</div>');
  return h}

/* Чистка стилю (Ігор 19.12: «можна застосувати до всього табло»; скіли unslop і unslop-ui): прибираємо підказки «як читати», стрілки на кнопках, важкий шрифт,
   кольорові смуги збоку, великі літери в дрібних підписах, пунктир сітки. Дані, кольори каналів і розкладка не змінюються. */
(function(){
  var CUT=/^(Натисніть|Наведіть|Клік по|Клікніть|Число всередині|Ширина смуг|Довжина смуги|Від найбільшо|Найнижча зверху|Зверху товари)/;
  function trim(t){if(!t||/</.test(t))return t;var p=String(t).split(/(?<=[.!?])\s+/),k=p.filter(function(x){return !CUT.test(x.trim())});
    var r=k.join(' ').trim();if(k.length===1&&p.length>1)r=r.replace(/\.$/,'');return r}
  /* Друга чистка (Ігор 19.12): без позначки «нове/—», коли порівнювати нема з чим; без рядка «без порівняння»;
     відсоток зміни стоїть праворуч у рядку назви плитки, тому число й смужки сусідніх плиток завжди на одній висоті */
  var d0=delta;delta=function(a,b){return b>0?d0(a,b):''};
  var k0=ringKpi;ringKpi=function(o){var h=k0(o).replace('<div class="ks">без порівняння</div>',''),m=/<span class="pill[^>]*>[^<]*<\/span>(?=<\/div><div class="kbs">)/.exec(h);
    if(m)h=h.replace(m[0],'').replace('<div class="kl">'+o.l+'</div>','<div class="kl"><span>'+o.l+'</span>'+m[0]+'</div>');return h};
  var c0=card;card=function(title,desc,body,foot){return c0(title,trim(desc),body,trim(foot))};
  function pass(){var a=document.getElementById('app');if(!a)return;
    Array.prototype.forEach.call(document.querySelectorAll('#app button, #app a, #side button, #pnl .pnlb button, #pnl .pnlb a'),function(b){var n=b.lastChild;if(n&&n.nodeType===3&&/\s*→\s*$/.test(n.nodeValue)&&n.nodeValue.replace(/\s*→\s*$/,'').trim())n.nodeValue=n.nodeValue.replace(/\s*→\s*$/,'')});
    /* U17: градієнт на стовпчиках → суцільний колір ряду (перший колір градієнта) */
    Array.prototype.forEach.call(document.querySelectorAll('#app svg [fill^="url(#"], #pnl svg [fill^="url(#"]'),function(el){var m=/url\(#([^)]+)\)/.exec(el.getAttribute('fill')),g=m&&document.getElementById(m[1]),s0=g&&g.querySelector('stop');if(s0){var c=s0.getAttribute('stop-color')||s0.style.stopColor;if(c)el.setAttribute('fill',c)}});
    /* «Як читати» згорнуто під одне посилання */
    Array.prototype.forEach.call(a.querySelectorAll('.card>h3'),function(h3){if(!/^Як читати/.test(h3.textContent))return;var c=h3.parentNode,d=document.createElement('details');d.className='howd';var sm=document.createElement('summary');sm.textContent=h3.textContent;d.appendChild(sm);
      while(h3.nextSibling)d.appendChild(h3.nextSibling);c.replaceChild(d,h3);c.classList.add('howc')});
    Array.prototype.forEach.call(a.querySelectorAll('.desc, .foot'),function(d){if(!d.textContent.trim())d.style.display='none'})}
  /* Хлібні крихти робочі (Ігор 19.12): клік по назві розділу чи групи вгорі сторінки веде туди */
  var BCG={'Реклама':'adsm','Креативи':'cre'};
  function crumbs(){var h=document.querySelector('#app .top h1');if(!h)return;
    function dest(t,first){t=t.trim();if(first){var sb=null;Array.prototype.forEach.call(document.querySelectorAll('#side .sb[data-go]'),function(x){if(!sb&&x.getAttribute('title')===t)sb=x});if(sb)return sb.getAttribute('data-go')}
      if(BCG[t]&&TABS.some(function(x){return x[0]===BCG[t]}))return 'tab='+BCG[t];
      var a=TABS.filter(function(x){return x[1]===t})[0]||TABS.filter(function(x){return x[5]&&x[5].replace(/:$/,'')===t})[0];return a?'tab='+a[0]:''}
    var ps=h.querySelectorAll('.bcp');
    if(!ps.length&&S.card&&h.childNodes.length===1&&h.firstChild.nodeType===3){var sp=document.createElement('span');sp.className='bcp';sp.textContent=h.textContent;h.replaceChild(sp,h.firstChild);ps=[sp]}
    Array.prototype.forEach.call(ps,function(x,i){var d=dest(x.textContent,i===0);if(d){x.setAttribute('data-go',d);x.classList.add('bcl');x.setAttribute('role','link');x.setAttribute('tabindex','0')}})}
  document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('bcl'))e.target.click()});
  /* Повзунок: плюс і мінус по краях */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-simst]');if(!b)return;var px=b.parentNode.querySelector('input[type=range]');if(!px)return;
    px.value=Math.max(+px.min,Math.min(+px.max,(+px.value||0)+(+b.getAttribute('data-simst'))*(+px.step||1)));px.dispatchEvent(new Event('input',{bubbles:true}));px.dispatchEvent(new Event('change',{bubbles:true}))});
  var R0=render;render=function(){var r=R0.apply(this,arguments);try{pass();crumbs()}catch(e){}return r};window.__tabloPass=pass;
  /* Вузьке меню: клік по розділу, на якому вже стоїмо, теж розгортає меню (адреса не змінюється, тому перемальовування не було) */
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#side')){document.body.classList.toggle('min',SB.min);document.body.classList.toggle('sopen',SB.open)}});
  /* Правило Ігоря 19.12: будь-який клік поза меню згортає меню, щоб воно не забирало екран */
  document.addEventListener('click',function(e){if(!e.target.closest||e.target.closest('#side,[data-side]'))return;
    if(window.matchMedia('(max-width:820px)').matches){if(SB.open)sideAct('close')}else if(!SB.min){SB.min=true;document.body.classList.add('min')}},true);
})();

/* Принцип Ігоря 19.12 для сторінок даних: на сторінці лишається головне, деталі виїжджають панеллю праворуч (як у Notion).
   Поки працює лише на пробних сторінках proba-* (на живе табло після «публікуй»). У панелі відкриваються:
   картки товару, креативу, каналу; на «Продажах» ще плитки показників. Правило Ігоря 19.12: панель лише там, де даємо докладний розбір
   окремого елемента; блок, який і так зрозумілий на сторінці (напр. «Канали»), у панель не дублюємо.
   Калькулятор, замовлення товару, кабінет і адмін-панель (робочі дії) панель не чіпає. */
(function(){
  /* панель працює на всіх сторінках (публікація 19.12, «Весь чернетку» Ігоря) */
  var PN=null,PNT='',FULL=false,el=null,SEC=[],HIST=[],TAB0=null;
  function box(){if(el)return el;el=document.createElement('aside');el.id='pnl';el.className='pnl';document.body.appendChild(el);return el}
  var KT=[['net','Продажі без ПДВ',money],['orders','Замовлень',num],['after','Валовий після реклами',money]];
  function kpiBody(i){var r=gRange(),q=gPrev(),c=S.fc,src=S.fs,a=sMeas(r,c,src),b=q?sMeas(q,c,src):null,k=KT[i],key=k[0],fmt=k[2];
    function row(l,x,y,f,inv){var d=b&&y>0?delta(x,y):'';if(inv)d=d.replace(/pill (up|down)/,'pill na');return '<tr><td>'+l+'</td><td class="r"><b>'+f(x)+'</b></td>'+(b?'<td class="r mut">'+f(y)+'</td><td class="r">'+d+'</td>':'')+'</tr>'}
    var chk=function(o){return o&&o.orders?o.net/o.orders:0},cf=function(o){return o&&o.spend>0?o.net/o.spend:0};
    var h='<div class="card"><h3>Із чого складається</h3><table class="pnt"><thead><tr><th></th><th class="r">'+esc(gSpan(r))+'</th>'+(b?'<th class="r">'+esc(gSpan(q))+'</th><th></th>':'')+'</tr></thead><tbody>'+
      row('Продажі без ПДВ',a.net,b&&b.net,money)+row('Валовий до реклами',a.gp,b&&b.gp,money)+row('Реклама',a.spend,b&&b.spend,money,1)+row('Валовий після реклами',a.after,b&&b.after,money)+
      row('Продажі ÷ реклама',cf(a),cf(b),function(v){return v?'×'+nf(v,1):'—'})+(a.orders!=null?row('Замовлень',a.orders,b&&b.orders,num)+row('Середній чек',chk(a),chk(b),money):'')+row('Штук',a.units,b&&b.units,num)+'</tbody></table></div>';
    var dims=sDims(r,q),bk=sBuckets(r),ser=dims.map(function(d){return {name:d.name,color:d.color,values:bk.b.map(function(x){return Math.max(0,+d.m(x)[key]||0)})}}).filter(function(s){return s.values.some(function(v){return v>0})});
    if(ser.length>6){var rest=ser.slice(5);ser=ser.slice(0,5).concat([{name:'Інші',color:'#94a3b8',values:bk.b.map(function(_,j){return rest.reduce(function(s,x){return s+x.values[j]},0)})}])}
    if(ser.length)h+='<div style="height:16px"></div><div class="card"><h3>'+k[1]+' '+bk.w+'</h3>'+bars({cats:bk.b.map(function(x,j){return bk.b.length>16&&j%2?'':x.lab}),tips:bk.b.map(function(x){return x.tip}),series:ser,w:900,h:280})+'</div>';
    var rows=dims.map(function(d){return {d:d,a:+d.m(r)[key]||0,b:q?+d.m(q)[key]||0:null}}).filter(function(x){return x.a||x.b}).sort(function(x,y){return y.a-x.a}),mx=Math.max.apply(null,rows.map(function(x){return x.a}).concat([1])),tot=rows.reduce(function(s,x){return s+Math.max(0,x.a)},0);
    if(rows.length>1)h+='<div style="height:16px"></div><div class="card"><h3>'+(c?'За джерелами':'За каналами')+'</h3><div class="socp">'+rows.map(function(x){return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(x.d.name)+'</span><b>'+fmt(x.a)+' <span class="mut" style="font-weight:400">· '+pct(tot?Math.max(0,x.a)/tot:null)+'</span>'+(x.b>0?' '+delta(x.a,x.b):'')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,x.a)/mx*100).toFixed(1)+'%;background:'+x.d.color+'"></i></span></div>'}).join('')+'</div></div>';
    return h}
  /* Залучення: розбір одного джерела (рядок на «Рекламі» чи «Інших джерелах») */
  function aqOf(d){var s0=d.source||'',mp=MP.indexOf(d.channel)>=0,soc=s0==='Meta'||s0==='TikTok';
    if(mp)return ['mp',chName(d.channel)];if(d.paid===true)return [soc?'cre':'adv',soc?s0:(s0==='Пошук'?'Google':cap(s0||'інше'))];
    if(d.channel===SHOP)return ['free',soc?'Соцмережі':s0==='Пошук'?'Пошук Google':cap(s0||'не визначено')];return ['mp',chName(d.channel)]}
  function aqAd(x){var mp=MP.indexOf(x.channel)>=0,s0=x.source||'',soc=!mp&&(s0==='Meta'||s0==='TikTok');return mp?['adv',chName(x.channel),1]:[soc?'cre':'adv',soc?s0:(s0==='Пошук'?'Google':cap(s0||'інше')),0]}
  function aqSum(r,g,n){var o={net:0,spend:0,units:0,sku:{}};
    D.daily.forEach(function(d){if(!inR(d.d,r))return;var k=aqOf(d);if(k[0]!==g||k[1]!==n)return;var x=v(d.net);o.net+=x;o.units+=+d.units||0;if(d.sku){var q=o.sku[d.sku]||(o.sku[d.sku]={net:0,units:0});q.net+=x;q.units+=+d.units||0}});
    D.adsDaily.forEach(function(x){if(!inR(x.d,r))return;var k=aqAd(x);if(k[0]!==g||k[1]!==n)return;o.spend+=v(x.spend);if(k[2]){o.net+=v(x.sales);o.units+=+x.units||0}});return o}
  function aqBody(id){var i=id.indexOf('|'),g=id.slice(0,i),n=id.slice(i+1),r=gRange(),q=gPrev(),a=aqSum(r,g,n),b=q?aqSum(q,g,n):null,col=g==='free'?'var(--c-free)':'var(--c-spend)';
    function row(l,x,y,f,neu){var d=b&&y>0?delta(x,y):'';if(neu)d=d.replace(/pill (up|down)/,'pill na');return '<tr><td>'+l+'</td><td class="r"><b>'+f(x)+'</b></td>'+(b?'<td class="r mut">'+f(y)+'</td><td class="r">'+d+'</td>':'')+'</tr>'}
    var cf=function(o){return o&&o.spend>0?o.net/o.spend:0},cx=function(v){return v?'×'+nf(v,1):'—'},sh=function(o){return o&&o.net>0?o.spend/o.net:0};
    var h='<div class="card"><h3>Підсумок</h3><table class="pnt"><thead><tr><th></th><th class="r">'+esc(gSpan(r))+'</th>'+(b?'<th class="r">'+esc(gSpan(q))+'</th><th></th>':'')+'</tr></thead><tbody>'+
      row('Продажі без ПДВ',a.net,b&&b.net,money)+(a.spend>0||(b&&b.spend>0)?row('Витрачено на рекламу',a.spend,b&&b.spend,money,1)+row('Продажі ÷ витрати',cf(a),cf(b),cx)+row('Реклама від продажів',sh(a),sh(b),function(v){return v?pct(v):'—'},1):'')+row('Штук',a.units,b&&b.units,num)+'</tbody></table></div>';
    var bk=sBuckets(r),sv=bk.b.map(function(x){return Math.max(0,aqSum(x,g,n).net)}),pv=bk.b.map(function(x){return aqSum(x,g,n).spend});
    if(sv.some(function(z){return z>0}))h+='<div style="height:16px"></div><div class="card"><h3>Продажі '+bk.w+'</h3>'+bars({cats:bk.b.map(function(x,j){return bk.b.length>16&&j%2?'':x.lab}),tips:bk.b.map(function(x){return x.tip}),series:[{name:'Продажі без ПДВ',color:col,values:sv}],w:900,h:260})+'</div>';
    if(pv.some(function(z){return z>0}))h+='<div style="height:16px"></div><div class="card"><h3>Витрати на рекламу '+bk.w+'</h3>'+bars({cats:bk.b.map(function(x,j){return bk.b.length>16&&j%2?'':x.lab}),tips:bk.b.map(function(x){return x.tip}),series:[{name:'Витрачено',color:'var(--c-prev)',values:pv}],w:900,h:220})+'</div>';
    var K=Object.keys(a.sku).sort(function(x,y){return a.sku[y].net-a.sku[x].net}).slice(0,10),mx=K.length?Math.max(a.sku[K[0]].net,1):1;
    if(K.length)h+='<div style="height:16px"></div><div class="card"><h3>Товари з цього джерела</h3><div class="desc">Перші 10 за продажами</div><div class="socp">'+K.map(function(k){var o=a.sku[k];return '<div class="kb" data-go="card=p:'+esc(k)+'"><div class="kbh"><span class="kbl">'+esc(pname(k))+'</span><b>'+money(o.net)+' <span class="mut" style="font-weight:400">· '+num(o.units)+' шт</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,o.net)/mx*100).toFixed(1)+'%;background:'+col+'"></i></span></div>'}).join('')+'</div></div>';
    else if(g==='adv'&&MP.some(function(c){return chName(c)===n}))h+='<div class="note" style="margin-top:12px">Продажі з реклами тут за даними рекламного кабінету; розбивки за товарами він не дає.</div>';
    return h}
  /* Європа: розбір однієї країни */
  function euBody(cc){var p=euPer(),g=euGet(p),B=g.B;if(!B||B.err)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    var L=euLabels(p),one=function(Z){return Z?(Z.countries||[]).filter(function(c){return c.cc===cc})[0]||null:null},a=one(B)||{},b=one(g.PB),hasB=!!g.PB;
    function row(l,x,y,f,neu){var d=hasB&&y>0?delta(x,y):'';if(neu)d=d.replace(/pill (up|down)/,'pill na');return '<tr><td>'+l+'</td><td class="r"><b>'+f(x)+'</b></td>'+(hasB?'<td class="r mut">'+(b?f(y):'—')+'</td><td class="r">'+d+'</td>':'')+'</tr>'}
    var chk=function(c){return c&&+c.orders>0?(+c.sales_net_pln||0)/c.orders:0},shr=function(c){return c?euShare(c):null},thr=+(B.meta||{}).delivery_share_pct||30,sa=shr(a);
    var h='<div class="card"><h3>Підсумок</h3><table class="pnt"><thead><tr><th></th><th class="r">'+esc(L.an)+'</th>'+(hasB?'<th class="r">'+esc(L.bn)+'</th><th></th>':'')+'</tr></thead><tbody>'+
      row('Продажі без ПДВ',+a.sales_net_pln||0,b&&+b.sales_net_pln,zl)+row('Замовлень',+a.orders||0,b&&+b.orders,num)+row('Середній чек',chk(a),chk(b),zl)+
      row('Доставка',+a.delivery_known_pln||0,b&&+b.delivery_known_pln,zl,1)+row('Доставка від продажу',sa||0,shr(b)||0,function(v){return v?pct(v):'—'},1)+'</tbody></table>'+
      '<div class="note" style="margin-top:10px">Доставка: '+euKnown(+a.delivery_known_orders,+a.orders)+'.'+(sa!=null&&sa*100>thr?' Частка доставки вища за поріг '+nf(thr,0)+' %.':'')+'</div></div>';
    var ch=(B.channels||[]).filter(function(x){return x.cc===cc&&+x.orders>0}).sort(function(x,y){return (+y.sales_net_pln||0)-(+x.sales_net_pln||0)}),mx=ch.length?Math.max(+ch[0].sales_net_pln||0,1):1;
    if(ch.length)h+='<div style="height:16px"></div><div class="card"><h3>Канали продажу</h3><div class="socp">'+ch.map(function(x){return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(x.channel_name||chName(x.channel))+'</span><b>'+zl(x.sales_net_pln)+' <span class="mut" style="font-weight:400">· '+num(x.orders)+' зам.</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,(+x.sales_net_pln||0)/mx*100).toFixed(1)+'%;background:'+(CH_COLOR[x.channel]||'#5fa8a0')+'"></i></span></div>'}).join('')+'</div></div>';
    var pm={};(B.products||[]).forEach(function(x){if(x.cc!==cc||!x.sku)return;var o=pm[x.sku]||(pm[x.sku]={sku:x.sku,name:x.product_name||x.sku,sales:0,units:0});o.sales+=+x.sales_net_pln||0;o.units+=+x.units||0});
    var P=Object.keys(pm).map(function(k){return pm[k]}).sort(function(x,y){return y.sales-x.sales}).slice(0,10),pmx=P.length?Math.max(P[0].sales,1):1;
    if(P.length)h+='<div style="height:16px"></div><div class="card"><h3>Товари</h3><div class="desc">Перші 10 за продажами в цій країні</div><div class="socp">'+P.map(function(o){return '<div class="kb" data-go="card=p:'+esc(o.sku)+'"><div class="kbh"><span class="kbl">'+esc(o.name)+'</span><b>'+zl(o.sales)+(o.units?' <span class="mut" style="font-weight:400">· '+num(o.units)+' шт</span>':'')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,o.sales/pmx*100).toFixed(1)+'%;background:#5fa8a0"></i></span></div>'}).join('')+'</div></div>';
    return h}
  /* Заробіток: розбір одного каналу (куди йдуть 100 zł продажу, порівняння, товари) */
  function ueBody(nm){if(!UE)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    var p=S.ue,ms=ueMonths(p),pm=p==='q3'?shownM().map(function(m){return addM(m,-3)}):p==='y'?null:[prevOf(p)],L={an:isP(p)?(p==='q3'?'3 місяці':'Рік'):cap(mName(p)),bn:p==='q3'?'Попередні':p==='y'?'':cap(mName(prevOf(p)))};
    var fc=function(x){return x.channel_name===nm},CH=(UE.channels||[]).filter(fc),RW=(UE.rows||[]).filter(fc),a=ueAgg(CH,ms).all||{},b=pm?ueAgg(CH,pm).all||null:null;
    var after=function(o){var v=ue100(o);return v==null||!o.sale_net_pln?null:v-100*(o.ads_pln||0)/o.sale_net_pln};
    function row(l,x,y,f,neu){var d=b&&y>0&&x!=null?delta(x,y):'';if(neu)d=d.replace(/pill (up|down)/,'pill na');return '<tr><td>'+l+'</td><td class="r"><b>'+f(x)+'</b></td>'+(b?'<td class="r mut">'+f(y)+'</td><td class="r">'+d+'</td>':'')+'</tr>'}
    var h='<div class="card"><h3>Підсумок</h3><table class="pnt"><thead><tr><th></th><th class="r">'+esc(L.an)+'</th>'+(b?'<th class="r">'+esc(L.bn)+'</th><th></th>':'')+'</tr></thead><tbody>'+
      row('Продаж без ПДВ',a.sale_net_pln||0,b&&b.sale_net_pln,zl)+row('Заробіток з продажу',a.earn_pln||0,b&&b.earn_pln,zl)+row('Зі 100 zł лишається',ue100(a),b&&ue100(b),zl100)+row('Реклама каналу',a.ads_pln||0,b&&b.ads_pln,zl,1)+row('Зі 100 zł після реклами',after(a),b&&after(b),zl100)+row('Штук',a.units||0,b&&b.units,num)+'</tbody></table></div>';
    var full={};RW.filter(ueIn(ms)).forEach(function(x){if(!(+x.units_full>=+x.units)||!(+x.units>0))return;ueAdd(full,x,UEK)});full.del_net=(full.delivery_pln||0)-(full.delivery_paid_pln||0);full.ret_net=-(full.return_adjust_pln||0);
    var parts=[['Собівартість','cost_pln','#b0a195'],['Комісія','commission_pln','#d9a441'],['Промо','promo_pln','#d9709b'],['Доставка за наш рахунок','del_net','#d9534a'],['Обробка на складі','handling_pln','#9a6f9e'],['Комісія оплати','payment_fee_pln','#5fa8a0'],['Повернення','ret_net','#7d8590'],['Лишається','earn_pln','#7fa650']];
    if(full.sale_net_pln>0){var mx=Math.max.apply(null,parts.map(function(pp){return Math.abs(+full[pp[1]]||0)}).concat([1]));
      h+='<div style="height:16px"></div><div class="card"><h3>Куди йдуть 100 zł продажу</h3><div class="desc">Лише замовлення, де відомі всі витрати</div><div class="socp">'+parts.map(function(pp){var v=+full[pp[1]]||0;return '<div class="kb"><div class="kbh"><span class="kbl">'+pp[0]+'</span><b>'+nf(100*v/full.sale_net_pln,1)+' zł <span class="mut" style="font-weight:400">· '+zl(v)+'</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.abs(v)/mx*100).toFixed(1)+'%;background:'+pp[2]+'"></i></span></div>'}).join('')+'</div></div>'}
    var pa=ueAgg(RW,ms,'sku'),P=Object.keys(pa).map(function(k){return pa[k]}).sort(function(x,y){return (y.earn_pln||0)-(x.earn_pln||0)}),top=P.slice(0,10),pmx=top.length?Math.max(top[0].earn_pln||0,1):1,neg=P.filter(function(o){return (o.earn_pln||0)<0}).slice(-5).reverse();
    function prow(o,col){return '<div class="kb" data-go="card=p:'+esc(o.k)+'"><div class="kbh"><span class="kbl">'+esc(pname(o.k)||o.name)+'</span><b>'+zl(o.earn_pln)+' <span class="mut" style="font-weight:400">· продаж '+zl(o.sale_net_pln)+' · '+num(o.units)+' шт</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.abs(o.earn_pln||0)/pmx*100).toFixed(1)+'%;background:'+col+'"></i></span></div>'}
    if(top.length)h+='<div style="height:16px"></div><div class="card"><h3>Товари, що заробляють найбільше</h3><div class="desc">Заробіток з продажу в цьому каналі, до реклами</div><div class="socp">'+top.map(function(o){return prow(o,ueCh(nm))}).join('')+'</div></div>';
    if(neg.length)h+='<div style="height:16px"></div><div class="card"><h3>Товари в мінус</h3><div class="socp">'+neg.map(function(o){return prow(o,'#d9534a')}).join('')+'</div></div>';
    return h}
  /* Товар: розбір одного товару на сторінках запасів */
  function stBody(sku){if(typeof ST==='undefined'||!ST)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    var x=(ST.items||[]).filter(function(i){return i.sku===sku})[0];if(!x)return '<div class="card"><div class="mut">Товар не знайдено.</div></div>';
    var O=(ST.meta||{}).order||{},arr0=O.arrivalIfOrderedToday||'',pc=x.paceNow!=null?x.paceNow:x.pace,inc=+x.incomingUnits||0,arr=x.nextArrivalDate||x.incomingArrival,out=+x.stock===0;
    var ZN={order:'Формула радить замовити',enough:'Запасу вистачає',surplus:'Запас понад 10 місяців',clearance:'Розпродаж: не дозамовляємо'},z=x.zone||'';
    function f(l,v,sub){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
    function d1(v,n){return v==null?'—':nf(+v,n==null?1:n)}
    var h='<div class="card"><div class="mut">'+esc([x.name?x.title:'',x.sku].filter(Boolean).join(' · '))+'</div><div class="opg">'+
      f('Залишок на складі',num(x.stock)+' шт',x.value&&x.value.pln?num(x.value.pln)+' zł за собівартістю':'')+
      f('У дорозі',inc?num(inc)+' шт':'—',inc&&arr?'прихід '+dmy(arr):(x.noIncoming?'поставки з цим товаром немає':''))+
      f('Вистачить на',out?'0 днів':x.paceUnknown?'невідомо':x.daysOfStock==null?'—':plN(+x.daysOfStock,['день','дні','днів']),out?'товару вже немає':x.paceUnknown?'темп невідомий':x.endsOn?'закінчиться '+dmy(x.endsOn):'продажів не було')+'</div></div>';
    h+=tlCard(x.tails,x.sku,{per:'день',was:x.paceBefore==null?null:d1(x.paceBefore,2),now:pc==null||x.paceUnknown?null:d1(pc,2),real:x.paceBasisDays,want:30});
    var M=x.months||[],mx=Math.max.apply(null,M.map(function(m){return +m.units||0}).concat([1])),cur=((ST.meta||{}).months||[]).filter(function(m){return m.isCurrent}).map(function(m){return m.month})[0];
    h+='<div style="height:16px"></div><div class="card"><h3>Продажі</h3><div class="desc">Усі канали разом</div><div class="opg">'+f('За 7 днів',nn(x.sold7)+' шт')+f('За 30 днів',nn(x.sold30)+' шт')+f('За 90 днів',nn(x.sold90)+' шт')+
      f('Темп на день',x.paceUnknown?'невідомий':d1(pc,2)+(x.paceUnreliable?' <span class="pill na">неточний</span>':''),x.paceUnknown?'':x.paceBasisDays&&+x.paceBasisDays!==30?'за '+num(x.paceBasisDays)+' днів':x.paceInStockDays!=null?'у наявності '+plN(+x.paceInStockDays,['день','дні','днів'])+' із 30':'')+'</div>'+
      (x.paceUnreliable&&!x.paceUnknown?'<div class="note" style="margin-top:12px">Товар був у наявності менше 14 днів або продано менше 3 штук, тож темп може бути далеким від справжнього.</div>':'')+
      (M.length?'<div class="socp" style="margin-top:14px">'+M.map(function(m){var u=+m.units||0;return '<div class="kb"><div class="kbh"><span class="kbl">'+cap(mName(m.month))+(m.month===cur?' <span class="mut">· місяць неповний</span>':'')+'</span><b>'+(m.units==null?'—':num(u)+' шт')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,u/mx*100).toFixed(1)+'%;background:var(--c-sales)"></i></span></div>'}).join('')+'</div>':'')+'</div>';
    if(x.endsSoon===true){var dz=x.daysAtZeroUntilSupply!=null?+x.daysAtZeroUntilSupply:(+x.daysWithoutStockAhead||0);
      h+='<div style="height:16px"></div><div class="card"><h3>Закінчиться раніше, ніж приїде новий</h3><div class="opg">'+f('Днів без товару',num(dz),arr?'до приходу '+dmy(arr):arr0?'до '+dmy(arr0)+', якщо замовити сьогодні':'')+
        (x.lostMarginPerDay!=null?f('Втрачаємо за день',num(x.lostMarginPerDay)+' zł','маржа, оцінка'):'')+(x.lostMarginUntilArrival!=null?f('Втратимо до приходу',num(x.lostMarginUntilArrival)+' zł','маржа, оцінка'):'')+'</div>'+
        (x.marginPerUnit!=null?'<div class="note" style="margin-top:12px">Маржа однієї штуки '+num(x.marginPerUnit)+' zł (продаж без ПДВ мінус собівартість, без реклами й комісій) × темп на день.</div>':'')+'</div>'}
    var q=x.orderWithMoq!=null?+x.orderWithMoq:(+x.orderByFormula||0),vol=x.orderVolumeM3WithMoq!=null?x.orderVolumeM3WithMoq:x.orderVolumeM3,tD=+O.targetDays||152;
    h+='<div style="height:16px"></div><div class="card"><h3>Замовлення за формулою</h3><div class="desc">'+(ZN[z]||'')+(z==='clearance'&&x.clearanceUnconfirmed?' (рішення ще не підтверджено)':'')+'</div><table class="pnt"><tbody>'+
      '<tr><td>Потреба на 5 місяців</td><td class="r"><b>'+(x.need5m==null?'—':num(x.need5m)+' шт')+'</b></td></tr>'+
      '<tr><td>Мінус залишок</td><td class="r">'+num(x.stock)+' шт</td></tr><tr><td>Мінус у дорозі</td><td class="r">'+(inc?num(inc)+' шт':'—')+'</td></tr>'+
      '<tr><td>Замовити за формулою</td><td class="r"><b>'+(x.orderByFormula==null?'—':num(x.orderByFormula)+' шт')+'</b></td></tr>'+
      '<tr><td>MOQ</td><td class="r">'+(x.moq==null?'не з’ясовано':+x.moq===0?'немає':num(x.moq)+' шт')+'</td></tr>'+
      '<tr><td>Замовити з MOQ</td><td class="r"><b>'+(z==='clearance'?'0':num(q)+' шт')+'</b></td></tr>'+
      '<tr><td>Об’єм</td><td class="r">'+(q>0&&vol!=null?nf(+vol,1)+' м³':'—')+(x.unitVolumeM3!=null?' <span class="mut">· штука '+nf(+x.unitVolumeM3,3)+' м³</span>':'')+'</td></tr></tbody></table>'+
      '<div class="note" style="margin-top:10px">Потреба — темп на день × '+tD+' днів. Без поправок людини: остаточне замовлення складають у дії «Замовлення товару».</div></div>';
    if(+x.surplusUnits>0){var pr=x.activePromo;
      h+='<div style="height:16px"></div><div class="card"><h3>Надлишок</h3><div class="desc">Те, що залишиться після 5 місяців торгівлі нинішнім темпом</div><div class="opg">'+f('Зайвих штук',num(x.surplusUnits)+' шт',x.surplusGrowing?'і ще їде '+num(inc)+' шт: надлишок зросте':'')+f('Надлишок за собівартістю',num(x.surplusValuePln)+' zł')+
        f('Запасу на',x.monthsOfStock==null?'—':nf(+x.monthsOfStock,1)+' міс.')+(x.storageCostPerMonth!=null&&+x.storageCostPerMonth>0?f('Зберігання за місяць',num(x.storageCostPerMonth)+' zł','оцінка'):'')+'</div>'+
        '<div class="note" style="margin-top:12px">'+(pr?'Чинна акція: '+esc(pr.name)+(pr.until?', до '+dmy(pr.until):'')+'.':'Акції на цей товар зараз немає.')+'</div></div>'}
    h+='<div style="height:16px"></div><button type="button" class="card thrl" data-go="card=p:'+esc(x.sku)+'"><span>Продажі й заробіток товару</span><span class="mut">канали, місяці, порівняння →</span></button>';
    return h}
  /* Доставка: тариф одного товару в усі країни */
  function dfBody(sku){if(typeof DT==='undefined'||!DT)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    var F=DT.forecast||{},th=(DT.meta||{}).thresholds||{},lim=+(DT.europe_threshold||30),R=(F.rows||[]).filter(function(r){return r.sku===sku}).sort(function(a,b){return (a.country_order||0)-(b.country_order||0)});
    if(!R.length)return '<div class="card"><div class="mut">Тарифу для цього товару немає.</div></div>';
    var a=R[0];function f(l,v,sub){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
    function pr(v,prob,est){return v==null?'<span class="mut">'+esc(prob||'немає')+'</span>':z2(v)+(est?' <span class="mut">оцінка</span>':'')}
    var h='<div class="card"><div class="mut">'+esc(a.name||'')+' · '+esc(sku)+'</div><div class="opg">'+f('Коробка',a.length_cm!=null?nf(+a.length_cm,0)+' × '+nf(+a.width_cm,0)+' × '+nf(+a.height_cm,0)+' см':'—')+f('Вага',a.weight_kg!=null?nf(+a.weight_kg,1)+' кг':'—')+f('Ціна на сайті без ПДВ',a.site_price_net_pln!=null?z2(a.site_price_net_pln):'—')+'</div></div>';
    h+='<div style="height:16px"></div><div class="card"><h3>Тариф за країнами</h3><div class="desc">Одна коробка. Червоним: доставка від '+nf(lim,0)+' % ціни товару</div><div class="tw"><table class="pnt"><thead><tr><th>Країна</th><th class="r">DPD</th><th class="r">DHL</th><th class="r">Частка ціни</th><th class="r">Покупець</th></tr></thead><tbody>'+
      R.map(function(r){var w=r.share_of_price_pct,cp=r.customer_pays_minus_tariff_pln,bd=r.best_carrier==='DPD',bh=r.best_carrier==='DHL';
        return '<tr'+(r.country===S.dtc?' class="on"':'')+'><td>'+esc(CCN[r.country]||r.country)+'</td><td class="r">'+(bd?'<b>':'')+pr(r.dpd_pln,r.dpd_problem)+(bd?'</b>':'')+'</td><td class="r">'+(bh?'<b>':'')+pr(r.dhl_pln,r.dhl_problem,r.dhl_is_estimate)+(bh?'</b>':'')+'</td><td class="r"'+(w!=null&&+w>=lim?' style="color:var(--bad);font-weight:600"':'')+'>'+(w==null?'—':nf(+w,0)+' %')+'</td><td class="r">'+(cp==null?'<span class="mut">—</span>':cp<0?'доплачуємо '+z2(-cp):'покриває')+'</td></tr>'}).join('')+
      '</tbody></table></div><div class="note" style="margin-top:10px">Жирним виділено дешевшого перевізника. Покупець у Європі платить '+nf(th.site_eu_delivery_gross_eur||15.95,2)+' € за доставку; «доплачуємо» означає, що тариф вищий за цю суму. Тариф є прогнозом, рахунок складу є фактом.</div></div>';
    var O=((DT.check||{}).orders||[]).filter(function(o){return String(o.skus||'').split(',').indexOf(sku)>=0}).sort(function(x,y){return x.order_date<y.order_date?1:-1});
    if(O.length)h+='<div style="height:16px"></div><div class="card"><h3>Посилки сайту з цим товаром</h3><div class="tw"><table class="pnt"><thead><tr><th>Дата</th><th>Країна</th><th class="r">Рахунок складу</th><th class="r">Тариф</th><th class="r">Різниця</th></tr></thead><tbody>'+O.map(dpRow.bind(null,0)).join('')+'</tbody></table></div></div>';
    return h}
  function dpRow(full,o){var d=+o.diff_pln||0;return '<tr><td>'+dmy(o.order_date)+'</td>'+(full?'<td>'+esc(pname(String(o.skus||'').split(',')[0])||o.items||'')+'</td>':'')+'<td>'+esc(CCN[o.country]||o.country)+(full?'':' <span class="mut">· '+esc(o.carrier_label||'')+'</span>')+'</td><td class="r"><b>'+z2(o.fact_pln)+'</b></td><td class="r mut">'+(o.tariff_pln==null?'—':z2(o.tariff_pln))+'</td><td class="r"'+(o.over?' style="color:var(--bad);font-weight:600"':'')+'>'+(o.tariff_pln==null?'—':(d>0?'+':d<0?'−':'')+z2(Math.abs(d)))+'</td></tr>'}
  /* Доставка: усі посилки сайту (розбір плитки «Рахунок складу») */
  function dpBody(){if(typeof DT==='undefined'||!DT)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    var C=DT.check||{},T=C.totals||{},O=(C.orders||[]).slice().sort(function(a,b){return (b.diff_pln||0)-(a.diff_pln||0)}),bc={};
    O.forEach(function(o){var k=o.country||'';var g=bc[k]||(bc[k]={n:0,f:0,t:0});g.n++;g.f+=+o.fact_pln||0;g.t+=+o.tariff_pln||0});
    var K=Object.keys(bc).sort(function(a,b){return bc[b].f-bc[a].f}),mx=K.length?Math.max(bc[K[0]].f,1):1;
    function f(l,v,sub){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
    var h='<div class="card"><h3>Підсумок</h3><div class="opg">'+f('Посилок',num(T.orders||O.length))+f('Рахунок складу',zl(T.fact_pln))+f('За тарифом',zl(T.tariff_pln))+f('Середня посилка',T.orders?z2((+T.fact_pln||0)/T.orders):'—')+'</div></div>';
    if(K.length>1)h+='<div style="height:16px"></div><div class="card"><h3>За країнами</h3><div class="socp">'+K.map(function(k){var g=bc[k];return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(CCN[k]||k)+'</span><b>'+zl(g.f)+' <span class="mut" style="font-weight:400">· '+plN(g.n,['посилка','посилки','посилок'])+' · у середньому '+z2(g.f/g.n)+'</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,g.f/mx*100).toFixed(1)+'%;background:var(--c-sales)"></i></span></div>'}).join('')+'</div></div>';
    h+='<div style="height:16px"></div><div class="card"><h3>Усі посилки</h3><div class="desc">Найбільша різниця з тарифом зверху. Червоним: дорожче тарифу понад поріг</div><div class="tw"><table class="pnt"><thead><tr><th>Дата</th><th>Товар</th><th>Країна</th><th class="r">Рахунок складу</th><th class="r">Тариф</th><th class="r">Різниця</th></tr></thead><tbody>'+O.map(dpRow.bind(null,1)).join('')+'</tbody></table></div></div>';
    return h}
  /* Правило Ігоря (19.12, повторено 23.12) для всіх сторінок даних: на сторінці назва, велика цифра й відсоток зміни; пояснення, примітки
     й дрібні цифри переїжджають у панель, яку відкриває клік по плитці чи по назві блоку */
  var YC={};
  function ueExp(){if(typeof UE==='undefined'||!UE)return '';var p=S.ue,ms=ueMonths(p),pm=p==='q3'?shownM().map(function(m){return addM(m,-3)}):p==='y'?null:[prevOf(p)],RW=(UE.rows||[]).filter(function(x){return !S.uc||x.channel===S.uc}),a=ueAgg(RW,ms).all,b=pm?ueAgg(RW,pm).all:null;if(!a)return '';
    var K=[['Продаж без ПДВ','sale_net_pln',1],['Доставка від покупців','delivery_paid_pln',1],['Собівартість','cost_pln',-1],['Комісія каналу','commission_pln',-1],['Промо','promo_pln',-1],['Комісія оплати','payment_fee_pln',-1],['Доставка','delivery_pln',-1],['Обробка на складі','handling_pln',-1],['Післяплата','cod_fee_pln',-1],['Повернення','return_adjust_pln',1]].filter(function(k){return Math.abs(+a[k[1]]||0)>=.5||b&&Math.abs(+b[k[1]]||0)>=.5});
    var m=function(v){return (v<-.5?'−':'')+zl(Math.abs(v))},c2=function(o,k){return '<td class="r'+(o===a?'':' mut')+'">'+m((+o[k[1]]||0)*k[2])+'</td>'},hd=function(ml){return ml.length===1?cap(mName(ml[0])):ml.length<=3?'3 місяці':'Рік'};
    return '<div style="height:16px"></div><div class="card"><h3>Доходи й витрати</h3><table class="pnt"><thead><tr><th></th><th class="r">'+hd(ms)+'</th>'+(b?'<th class="r">'+(p==='q3'?'Попередні':hd(pm))+'</th>':'')+'</tr></thead><tbody>'+K.map(function(k){return '<tr><td>'+k[0]+'</td>'+c2(a,k)+(b?c2(b,k):'')+'</tr>'}).join('')+'<tr class="on"><td>Заробіток з продажу</td><td class="r">'+m(a.earn_pln||0)+'</td>'+(b?'<td class="r">'+m(b.earn_pln||0)+'</td>':'')+'</tr></tbody></table></div>'}
  function strip(){var A=document.getElementById('app');if(!A)return;var each=function(q,f){Array.prototype.forEach.call(A.querySelectorAll(q),f)},live='button,select,input,textarea',first=null,loose='',TX=[];each('.tbx',function(x){TX.push(x);x.remove()});
    function put(k,h){var id=S.tab+'|'+k;YC[id]=h;first=first||id;return 'y:'+k}
    each('.card',function(c){var kl=c.querySelector(':scope>.kl'),kv=c.querySelector(':scope>.kv');if(!kl||!kv)return;var lab=kl.cloneNode(true),bs=c.querySelector(':scope>.kbs'),S0=Array.prototype.slice.call(c.querySelectorAll(':scope>.ks'));
      Array.prototype.forEach.call(lab.querySelectorAll('.pill'),function(x){x.remove()});var t=lab.textContent.trim();if(S0.some(function(x){return x.querySelector(live)}))return;
      var d=S0.map(function(x){return x.innerHTML.trim()}).filter(Boolean);if(!bs&&!d.length)return;
      if(!c.hasAttribute('data-pn')&&!c.hasAttribute('data-go')){c.setAttribute('data-pn',put(t,'<div class="card"><div class="kv pnkv">'+kv.innerHTML+'</div>'+(bs?'<div class="kbs">'+bs.innerHTML+'</div>':'')+d.map(function(x){return '<div class="note">'+cap(x)+'</div>'}).join('')+'</div><!--t-->'+(S.tab==='goods'?ueExp():'')));c.classList.add('pnc')}
      S0.forEach(function(x){x.remove()});if(bs)Array.prototype.forEach.call(bs.querySelectorAll('.kbh>b'),function(x){x.remove()})});
    each('.crtop',function(c){var b=c.querySelector('.crtb'),x=c.querySelector('.crtt');if(!b||!x||x.querySelector(live)||!x.textContent.trim())return;var sp=b.querySelector('span'),t=sp?sp.firstChild&&sp.firstChild.nodeValue||sp.textContent:'';b.setAttribute('data-pn',put(cap(t.trim()),'<div class="card"><div class="crtb">'+b.innerHTML+'</div><div class="crtt" style="margin-top:12px">'+x.innerHTML+'</div></div>'));b.classList.add('pnk');x.remove()});
    each('.card>h3',function(h3){var c=h3.parentNode,X=Array.prototype.filter.call(c.children,function(x){return /(^| )(desc|foot|note)( |$)/.test(x.className)&&!x.querySelector(live)});if(!X.length)return;
      var d=X.map(function(x){return x.innerHTML.trim()}).filter(function(x){return x&&!/^без пдв\.?$/i.test(x)}),t0=h3.firstChild;X.forEach(function(x){x.remove()});if(!d.length||!t0||t0.nodeType!==3||!t0.nodeValue.trim())return;
      var s=document.createElement('span'),t=t0.nodeValue.trim();s.className='pnh';s.textContent=t;s.setAttribute('data-pn',put(t,'<div class="card">'+d.map(function(x){return '<div class="pnd">'+x+'</div>'}).join('')+'</div>'));h3.replaceChild(s,t0)});
    each('.bgc',function(c){var P=c.querySelectorAll('p'),k=c.querySelector('.kl');if(!P.length||!k)return;c.setAttribute('data-pn',put(k.textContent.trim(),'<div class="card">'+Array.prototype.map.call(P,function(x){return '<div class="pnd">'+x.innerHTML+'</div>'}).join('')+'</div>'));c.classList.add('pnc');Array.prototype.forEach.call(P,function(x){x.remove()})});
    each(':scope>.note, :scope>.lead2, :scope>.cbar>.mut, :scope>.sub, :scope>.row>.note, :scope>.warn',function(x){if(x.classList.contains('warn')&&!/простою формулою/.test(x.textContent))return;if(x.querySelector(live)||/неповні|включно/.test(x.textContent))return;loose+='<div class="pnd">'+x.innerHTML+'</div>';x.remove()});
    if(loose&&first)YC[first]+='<div style="height:16px"></div><div class="card">'+loose+'</div>';
    /* «Куди йдуть 100 zł»: на сторінці смуга й головне число, перелік витрат у панелі */
    each('.u1',function(c){var L=c.querySelector('.u1l'),m=c.querySelector('.u1h .mut'),n=c.querySelector('.u1h b');if(!L||!m||!n||!L.lastElementChild)return;
      var t='100 zł · '+n.textContent.trim(),x=L.lastElementChild.querySelector('b');c.setAttribute('data-pn',put(t,'<div class="card"><div class="u100"><div class="u1">'+c.innerHTML+'</div></div></div>'));c.classList.add('pnk');m.outerHTML='<span>лишається <b>'+x.innerHTML+'</b></span>';L.remove()});
    /* залучення: частки, склад і окупність рядків у панелі заголовка */
    if(S.tab==='acq'){var T='';each('.aqr',function(c){var q=function(z){var e=c.querySelector(z);return e?e.textContent.trim():''},w=q('.aqs b');
        T+='<tr><td><b>'+esc(q('.aqn b'))+'</b><div class="mut">'+esc(q('.aqn small'))+'</div></td><td class="r">'+esc(q('.aqv>b'))+'<div class="mut">'+esc(q('.aqv small'))+'</div></td><td class="r">'+(w?esc(w)+'<div class="mut">'+esc(q('.aqs small').replace('витрачено · продажі ÷ витрати ',''))+'</div>':'—')+'</td></tr>';
        Array.prototype.forEach.call(c.querySelectorAll('.aqn small,.aqv small,.aqs small'),function(x){x.remove()});if(w)c.querySelector('.aqs').insertAdjacentHTML('afterbegin','<span class="mut">витрати</span> ')});
      var hp=S.tab+'|Звідки прийшли покупці';if(T&&YC[hp])YC[hp]='<div class="card"><table class="pnt"><tr><th>Звідки</th><th class="r">Продажі</th><th class="r">Витрати, окупність</th></tr>'+T+'</table></div><div style="height:16px"></div>'+YC[hp]}
    /* таблиці: клік по плитці чи графіку, які таблиця розшифровує; значок біля назви показує, що там таблиця */
    TX.forEach(function(x){var N=x.getAttribute('data-tb').split('|'),gap='<div style="height:16px"></div>',tt='<div class="card">'+x.innerHTML+'</div>';
      each('.card',function(c){var h=c.querySelector(':scope>.kl,:scope>h3');if(!h)return;var q=h.cloneNode(true);Array.prototype.forEach.call(q.querySelectorAll('.pill,.altm'),function(z){z.remove()});var n=q.textContent.trim();if(N.indexOf(n)<0)return;
        var id=S.tab+'|'+n,old=YC[id]&&(c.getAttribute('data-pn')==='y:'+n||h.querySelector('.pnh'))?YC[id]:'';
        put(n,old.indexOf('<!--t-->')>=0?old.replace('<!--t-->',function(){return gap+tt}):tt+(old?gap+old:''));
        c.setAttribute('data-pn','y:'+n);c.classList.add('pnc');var ph=h.querySelector('.pnh');if(ph)ph.removeAttribute('data-pn');
        var ic='<svg class="tbi" viewBox="0 0 16 16" aria-label="таблиця"><rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M1.5 6.2h13M6 6.2v7.3"/></svg>',pl=h.querySelector('.pill,.altm');if(pl)pl.insertAdjacentHTML('beforebegin',ic);else h.insertAdjacentHTML('beforeend',ic)})});
    /* рядки, які відкривають розбір: дрібні цифри є в розборі */
    each('.hbr[data-go] .hbv .mut, .hbr[data-go]>span:first-child>span, .kb[data-go] .kbh .mut, .kb[data-pn] .kbh .mut, .pnk>div:first-child>.mut, .aqr.go .aqn small',function(x){x.remove()})}
  function draw(){var e=box();document.body.classList.toggle('pnopen',!!PN);e.classList.toggle('on',!!PN);e.classList.toggle('full',!!PN&&FULL);if(!PN)return;
    var ty=PN.charAt(0),id=PN.slice(2),t='',body='';
    try{if(ty==='k'){t=KT[+id][1];body=kpiBody(+id)}
      else if(ty==='a'){t=esc(id.slice(id.indexOf('|')+1));body=aqBody(id)}
      else if(ty==='t'){var tt=TABS.filter(function(x){return x[0]===id})[0],kt=S.tab,kc2=S.card,kg=GX,mpk=GBAR[kt]?PK():'';t=esc(tt?(tt[5]&&!/:$/.test(tt[5])?tt[5]+' · ':'')+tt[1]:({adal:'Реклама: де горить',thr:'Тест порогу',deu:'Доставка в Європу'})[id]||'Деталі');S.tab=id;S.card=null;
        try{var pf=(window.__tabloPages||{})[id],pb=pf?pf():'';body=(GBAR[id]&&PK()!==mpk?gBar():'')+pb}finally{S.tab=kt;S.card=kc2;GX=kg}}
      else if(ty==='u'){t=esc(id);body=ueBody(id)}
      else if(ty==='y'){t=esc(id);body=YC[S.tab+'|'+id]||(PNB.hasOwnProperty(id)?PNB[id]:'')||'<div class="card"><div class="mut">Дані ще завантажуються.</div></div>'}
      else if(ty==='j'){t=ctTitle(id);body=ctBody(id)}
      else if(ty==='m'){t=prTitle(id);body=prBody(id)}
      else if(ty==='z'){var zi=(typeof ST!=='undefined'&&ST?ST.items||[]:[]).filter(function(i){return i.sku===id})[0];t=esc(zi?(zi.name||zi.title||zi.sku):id);body=stBody(id)}
      else if(ty==='f'){var fr=(typeof DT!=='undefined'&&DT?(DT.forecast||{}).rows||[]:[]).filter(function(r){return r.sku===id})[0],fn=pname(id);t=esc(fn&&fn!==id?fn:(fr&&fr.name)||id)+' · доставка';body=dfBody(id)}
      else if(ty==='d'){t='Посилки сайту';body=dpBody()}
      else if(ty==='o'){var oi=orItems().filter(function(x){return x.sku===id})[0];t=esc(oi?(oi.name||oi.sku):id);body=orCard(id)}
      else if(ty==='e'){var eB=EUD[euPer()],eC=eB&&!eB.err?euC(eB).filter(function(c){return c.cc===id})[0]:null;t=esc(eC?eC._n:id);body=euBody(id)}
      else if(ty==='x'){var sx=SEC[+id];if(!sx||sx.t!==PNT)sx=SEC.filter(function(z){return z.t===PNT})[0];if(!sx){PN=null;e.classList.remove('on','full');document.body.classList.remove('pnopen');return}t=esc(sx.t);body=sx.h}
      else{t=ty==='s'?esc(chName(id)):ty==='c'?esc(id.split('@')[0]):esc(pname(id));var kc=S.card;S.card=PN;try{body=ty==='s'?cardSource(id):ty==='c'?cardCreative(id):ty==='q'?cardProductNow(id):cardProduct(id)}finally{S.card=kc}}}catch(x){body='<div class="card"><div class="mut">Не вдалося показати деталі.</div></div>'}
    var sc=(e.querySelector('.pnlb')||{}).scrollTop||0;
    e.innerHTML='<div class="pnlh"><button type="button" data-pn="close" title="Сховати панель" aria-label="Сховати панель"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M11 9l3 3-3 3"/></svg></button><button type="button" data-pn="full" title="'+(FULL?'Повернути збоку':'Розгорнути на всю сторінку')+'" aria-label="'+(FULL?'Повернути збоку':'Розгорнути на всю сторінку')+'"><svg viewBox="0 0 24 24">'+(FULL?'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>':'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')+'</svg></button>'+(HIST.length?'<button type="button" data-pn="back" title="Назад" aria-label="Назад"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>':'')+'<b>'+t+'</b></div><div class="pnlb">'+body+'</div>';
    e.querySelector('.pnlb').scrollTop=sc;try{window.__tabloPass()}catch(x){}}
  function mark(){if(S.card)return;
    if(S.tab==='adsm'||S.tab==='free'){var gg=S.tab==='adsm'?'adv':'free';Array.prototype.forEach.call(document.querySelectorAll('#app .aqr'),function(c){if(c.hasAttribute('data-go'))return;var nb=c.querySelector('.aqn b');if(!nb)return;c.setAttribute('data-pn','a:'+gg+'|'+nb.textContent.trim());c.classList.add('go')});return}
    if(S.tab==='europe'){var eb=EUD[euPer()];if(!eb||eb.err)return;var EC=euC(eb);Array.prototype.forEach.call(document.querySelectorAll('#app .card'),function(c){var h3=c.querySelector('h3');if(!h3||h3.textContent.trim()!=='Країни')return;
        Array.prototype.forEach.call(c.querySelectorAll('.socp>.kb'),function(k,i){if(EC[i]){k.setAttribute('data-pn','e:'+EC[i].cc);k.classList.add('pnk')}})});return}
    if(S.tab==='goods'||S.tab==='abc'){Array.prototype.forEach.call(document.querySelectorAll('#app .card'),function(c){var h3=c.querySelector('h3');if(!h3||h3.textContent.indexOf('Скільки лишається зі 100 zł продажу')<0)return;
        Array.prototype.forEach.call(c.querySelectorAll('.socp>div[style*="grid"]'),function(k){var nm=k.firstElementChild&&k.firstElementChild.firstChild;if(nm&&nm.nodeType===3&&nm.nodeValue.trim()){k.setAttribute('data-pn','u:'+nm.nodeValue.trim());k.classList.add('pnk')}})});return}
    if(S.tab==='stock'||S.tab==='soon'||S.tab==='surplus'){if(typeof ST==='undefined'||!ST)return;var SK={};(ST.items||[]).forEach(function(i){SK[i.sku]=1});
      Array.prototype.forEach.call(document.querySelectorAll('#app .tw tr.fr'),function(r){var d=r.querySelector('.pn>div');if(!d)return;var a=d.textContent.split(' · '),k=a[a.length-1].trim();if(SK[k]){r.setAttribute('data-pn','z:'+k);r.classList.add('pnr')}});return}
    if(S.tab==='deliv'){if(typeof DT==='undefined'||!DT)return;var dc=document.querySelector('#app .grid.rks>.card');if(dc&&((DT.check||{}).orders||[]).length){dc.setAttribute('data-pn','d:all');dc.classList.add('pnc')}
      Array.prototype.forEach.call(document.querySelectorAll('#app .kb[data-dfs]'),function(k){k.setAttribute('data-pn','f:'+k.getAttribute('data-dfs'));k.classList.add('pnk')});return}
    if(S.tab!=='sales')return;Array.prototype.forEach.call(document.querySelectorAll('#app .grid.rks>.card'),function(c,i){if(i<3){c.setAttribute('data-pn','k:'+i);c.classList.add('pnc')}})}
  function dataPage(){return !S.card&&['sal','acq','tov','unit','dlv','eur','alr'].indexOf(secOf())>=0&&['order','whatif','thr'].indexOf(S.tab)<0}
  var R1=render;render=function(){var r=R1.apply(this,arguments);try{if(PN&&(S.card||S.tab!==TAB0||!(dataPage()||(S.tab==='order'&&PN.charAt(0)==='o'&&OR)||((S.tab==='ctest'||S.tab==='cnova')&&PN.charAt(0)==='j'&&CT)||(S.tab==='prices'&&PN.charAt(0)==='m')))){PN=null;HIST=[];FULL=false}TAB0=S.tab;mark();if(dataPage())strip();draw()}catch(e){}return r};
  document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
    var b=t.closest('[data-pn]');
    if(b){var v=b.getAttribute('data-pn');e.stopPropagation();e.preventDefault();if(v==='close'){PN=null;FULL=false;HIST=[]}else if(v==='back'){var hb=HIST.pop();PN=hb[0];PNT=hb[1]}else if(v==='full')FULL=!FULL;else{if(v==='o:')return;if(PN===v&&!b.closest('#pnl')){PN=null;FULL=false;HIST=[]}else if(PN!==v){if(PN&&b.closest('.pnlb')&&/^[yz]:/.test(v))HIST.push([PN,PNT]);else HIST=[];PN=v;PNT=v.charAt(0)==='x'?(SEC[+v.slice(2)]||{}).t||'':'';var o=el&&el.querySelector('.pnlb');if(o)o.scrollTop=0}}draw();return}
    var g=t.closest('[data-go^="card=p:"],[data-go^="card=c:"],[data-go^="card=s:"],[data-go^="card=q:"]'),inp=!!t.closest('#pnl');
    /* базове правило Ігоря 19.12: посилання на іншу сторінку з блоку чи з панелі відкриває її шаром у панелі; меню й хлібні крихти ведуть як завжди */
    var gt=!g&&t.closest('[data-go^="tab="]');
    if(gt&&!gt.closest('#side')&&!gt.classList.contains('bcl')&&!gt.closest('.top')&&(inp||dataPage())){var tb=gt.getAttribute('data-go').slice(4),te=TABS.filter(function(x){return x[0]===tb})[0];
      if((!te||['sal','acq','tov','unit','dlv','eur','alr'].indexOf(te[2])>=0)&&['order','cab','admin','people','calc'].indexOf(tb)<0&&(window.__tabloPages||{})[tb]&&tb!==S.tab){FULL=false;e.stopPropagation();e.preventDefault();if(!inp&&PN==='t:'+tb){PN=null;HIST=[];draw();return}if(PN)HIST.push([PN,PNT]);else HIST=[];PN='t:'+tb;PNT='';draw();var o3=el.querySelector('.pnlb');if(o3)o3.scrollTop=0;
        if(!window.matchMedia('(max-width:820px)').matches&&!SB.min){SB.min=true;document.body.classList.add('min')}return}}
    if(inp&&!g){if(t.closest('[data-go]')){PN=null;FULL=false;HIST=[]}return}
    if(g&&(inp||(dataPage()&&g.closest('#app')))){e.stopPropagation();e.preventDefault();if(!inp&&PN===g.getAttribute('data-go').slice(5)){PN=null;FULL=false;HIST=[];draw();return}if(inp&&PN)HIST.push([PN,PNT]);else HIST=[];PN=g.getAttribute('data-go').slice(5);PNT='';if(inp){var o2=el.querySelector('.pnlb');if(o2)o2.scrollTop=0}draw();{
      if(!window.matchMedia('(max-width:820px)').matches&&!SB.min){SB.min=true;document.body.classList.add('min')}}}},true);
  window.__ctClose=function(){if(PN&&PN.charAt(0)==='j'){PN=null;FULL=false;HIST=[]}};
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&PN){PN=null;FULL=false;HIST=[];draw()}});
  /* Посилання на відкриту панель (Ігор 21.12): панель і режим «на всю сторінку» пишуться в адресу (&pn=…&pf=1), тож скопійоване посилання відкриває саме її */
  function hashPn(){var m=/[#&]pn=([^&]*)/.exec(location.hash),f=/[#&]pf=1/.test(location.hash),t=/[#&]tab=([^&]*)/.exec(location.hash);return m?{pn:decodeURIComponent(m[1]),f:f,tab:t?decodeURIComponent(t[1]):null}:null}
  var PEND=hashPn();
  /* дані вантажаться не одразу, і ранні перемальовки можуть закрити панель; тримаємо запит з адреси, доки людина сама щось не натисне (або 30 с) */
  function pendOff(){PEND=null}setTimeout(pendOff,30000);document.addEventListener('mousedown',function(){if(PEND)pendOff()},true);document.addEventListener('keydown',function(){if(PEND)pendOff()},true);
  function syncHash(){var h=location.hash.replace(/&p[nf]=[^&]*/g,'');if(PN&&PN.charAt(0)!=='x')h+='&pn='+encodeURIComponent(PN)+(FULL?'&pf=1':'');if(h!==location.hash)history.replaceState(null,'',location.pathname+location.search+h)}
  var D0=draw;draw=function(){D0.apply(this,arguments);try{syncHash()}catch(x){}};
  var R2=render;render=function(){var ok=PEND&&!S.card&&(!PEND.tab||S.tab===PEND.tab);if(ok)TAB0=S.tab;var r=R2.apply(this,arguments);
    if(ok&&PN!==PEND.pn&&(dataPage()||S.tab==='order'||S.tab==='ctest'||S.tab==='cnova'||S.tab==='prices')){PN=PEND.pn;FULL=PEND.f;HIST=[];draw()}return r};
  window.addEventListener('hashchange',function(){var q=hashPn();if(q&&q.pn!==PN){PEND=q;setTimeout(pendOff,30000);render()}});
})();
/* Розбір за правилами Impeccable (Ігор 21.12): фільтри в один ряд, таблиці на телефоні списком, коротка плашка застарілих даних, підписи порівняння місяцем, клавіатура */
(function(){
  var FOPEN=false,MQ=window.matchMedia('(max-width:700px)');
  function lastDay(y,m){return new Date(y,m,0).getDate()}
  function fShort(t){var x=t.replace(/^Магазин Shopify$/,'Shopify').replace(/^Інтернет-магазин$/,'Shopify').replace(/Lumpurini Family/g,'Family').replace(/^AI-помічники/,'AI').replace(/^Реклама (.+)$/,'$1 $').replace(/^Без реклами$/,'\u2205');
    x=x.replace(/:\s*реклама$/,' $').replace(/:\s*без реклами$/,' \u2205');return x}
  function filt(a){var G=Array.prototype.slice.call(a.querySelectorAll(':scope>.gbar'));if(!G.length)return;
    var g0=G[0];G.slice(1).forEach(function(g){var x=g0.nextElementSibling,ok=true;while(x&&x!==g){if(x.classList.contains('card')||x.querySelector('.card')){ok=false;break}x=x.nextElementSibling}if(ok){while(g.firstChild)g0.appendChild(g.firstChild);g.remove()}});
    Array.prototype.forEach.call(g0.querySelectorAll('.dd.dis'),function(d){d.remove()});
    var dds=g0.querySelectorAll(':scope>.dd');if(!dds.length)return;
    g0.classList.add('gone');
    /* короткі значення у кнопках фільтрів (Ігор 21.12: лише потрібні слова; повна назва в підказці) */
    Array.prototype.forEach.call(g0.querySelectorAll(':scope>.dd>.ddb'),function(bt){var b=bt.querySelector('b'),l=bt.querySelector('.ddl');if(!b||b.getAttribute('data-sh'))return;var full=b.textContent,t=fShort(full);b.setAttribute('data-sh','1');
      if(l&&l.textContent==='Джерело'&&t==='увесь канал')t='усі';
      if(t!==full){var m=/^(.*?) ?(\$|\u2205)$/.exec(t);if(m)b.innerHTML=esc(m[1])+(m[2]==='$'?' <small class="fsr">рекл.</small>':' <small class="fsr fsx">рекл.</small>');else b.textContent=t}
      bt.title=(l&&l.textContent?l.textContent+': ':'')+full});
    var sum=Array.prototype.map.call(dds,function(d){var v=d.querySelector('.ddb b');return v?v.textContent.replace(/\s*·\s*\d\d\.\d\d.*$/,''):''}).filter(function(t){return t&&!/^(усі|увесь канал|ні|не порівнювати|без порівняння)$/.test(t)});
    var b=document.createElement('button');b.type='button';b.className='gsum';b.setAttribute('data-gsum','1');b.innerHTML='<span>'+sum.map(esc).join(' · ')+'</span><i class="ddc"></i>';
    g0.parentNode.insertBefore(b,g0);g0.classList.toggle('gfold',!FOPEN);b.classList.toggle('on',FOPEN)}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-gsum]');if(!b)return;FOPEN=!FOPEN;var g=b.nextElementSibling;if(g)g.classList.toggle('gfold',!FOPEN);b.classList.toggle('on',FOPEN)});
  function stale(a){Array.prototype.forEach.call(a.querySelectorAll('.top .warn, :scope>.warn'),function(w){var m=/Дані не оновлювалися з (.+?)\. /.exec(w.textContent);if(!m)return;var s=document.createElement('div');s.className='stl';s.innerHTML='<i></i>Дані від '+esc(m[1])+': оновлення затримується, цифри можуть бути неповні';w.parentNode.replaceChild(s,w)})}
  function cmpLab(r){Array.prototype.forEach.call(r.querySelectorAll('.kbl, .kbh span, .rk span'),function(e){if(e.childElementCount)return;var m=/^(\d\d)\.(\d\d)\s*[–-]\s*(\d\d)\.(\d\d)\.(\d{4})$/.exec(e.textContent.trim());if(!m)return;var y=+m[5];if(m[1]==='01'&&m[2]===m[4]&&+m[3]===lastDay(y,+m[2]))e.textContent=cap(mName(y+'-'+m[2]))+(String(y)!==String(new Date().getFullYear())?' '+y:'')})}
  function cards(a){Array.prototype.forEach.call(a.querySelectorAll('.tw>table, #pnl .tw>table'),function(t){var hr=t.querySelector('tr');if(!hr)return;var H=Array.prototype.map.call(hr.children,function(c){var x=c.cloneNode(true);Array.prototype.forEach.call(x.querySelectorAll('br'),function(b){b.replaceWith(' ')});return x.textContent.replace(/\s+/g,' ').trim()});
      t.classList.add('tcd');if(hr.querySelector('th'))hr.classList.add('tch');
      Array.prototype.forEach.call(t.querySelectorAll('tr'),function(tr){if(tr===hr)return;var tds=tr.children;if(tds.length===1){tr.classList.add('tcg');return}
        var go=tr.hasAttribute('data-pn')||tr.hasAttribute('data-go')||tr.classList.contains('go');if(go)tr.classList.add('tcl');
        Array.prototype.forEach.call(tds,function(td,i){if(i&&H[i])td.setAttribute('data-l',H[i]);if(i&&!td.textContent.trim()&&!td.querySelector('input,select,button'))td.classList.add('tce')});
        if(go){var key=null;for(var i=tds.length-1;i>0;i--){if(tds[i].querySelector('b')&&tds[i].textContent.trim()){key=tds[i];break}}if(!key)key=tds[tds.length-1];key.classList.add('tck')}})})}
  function keys(r){Array.prototype.forEach.call(r.querySelectorAll('[data-go],[data-pn],[data-set]'),function(e){var t=e.tagName;if(t==='BUTTON'||t==='A'||t==='INPUT'||t==='SELECT'||e.hasAttribute('tabindex'))return;e.setAttribute('tabindex','0');e.setAttribute('role','button')})}
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&e.target.tagName!=='BUTTON'){e.preventDefault();e.target.click()}});
  function run(){var a=document.getElementById('app');if(!a)return;try{filt(a)}catch(x){}try{stale(a)}catch(x){}try{cmpLab(a)}catch(x){}try{cards(a)}catch(x){}try{keys(a)}catch(x){}
    var p=document.getElementById('pnl');if(p){try{cmpLab(p);cards(p);keys(p)}catch(x){}}}
  var R2=render;render=function(){var r=R2.apply(this,arguments);run();return r};
  /* панель малюється й без перемальовки сторінки: таблиці списком і клавіатура потрібні й там */
  var P2=window.__tabloPass;window.__tabloPass=function(){var r=P2?P2.apply(this,arguments):undefined,p=document.getElementById('pnl');if(p){try{cards(p);keys(p);twMark()}catch(x){}}return r};
  if(window.MutationObserver){var pt=0;new MutationObserver(function(){clearTimeout(pt);pt=setTimeout(function(){var p=document.getElementById('pnl');if(p){try{cmpLab(p);cards(p);keys(p)}catch(x){}}},30)}).observe(document.body,{childList:true,subtree:false})}
  document.addEventListener('click',function(){setTimeout(function(){var p=document.getElementById('pnl');if(p&&p.classList.contains('on')){try{cmpLab(p);cards(p);keys(p)}catch(x){}}},0)});
})();
