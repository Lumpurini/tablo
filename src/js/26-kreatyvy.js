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
  return '<div class="crcw"><div class="crcb">'+D0.map(function(d){var o=+d.orders||0;return '<span class="'+(d.incomplete?'inc':'')+'"'+tipAttr(dmy(d.day)+(d.incomplete?' · ще зміниться':''),[['Замовлень',num(o),'var(--c-units)'],['Штук',nn(d.units),''],['Витрачено',d.spend==null?'—':nf(+d.spend)+(' '+CUR),''],['Кліків',nn(d.clicks),'']],'')+'>'+(o?'<b>'+num(o)+'</b>':'')+'<i class="'+(o?'':'z')+'" style="height:'+(o?Math.max(6,Math.round(o/mx*110)):2)+'px"></i></span>'}).join('')+'</div><div class="crcx"><span>'+dm(D0[0].day)+'</span><span>'+dm(D0[D0.length-1].day)+'</span></div></div>'+(inc?'<div class="note" style="margin-top:8px">Світлі стовпчики (з '+dm(inc.day)+') — дні, за які замовлення ще доходять: цифра зросте.</div>':'')}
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
    '<span class="crm"><b>'+(kat?CRKAT:esc(crName(c)))+'</b>'+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c,1)+'<small>'+(kat?'товари підставляє '+esc(c.platform):esc(pnT(c.sku,c.product)||'товар не визначено'))+(hk?' · «'+esc(hk)+'»':'')+(mon?'':' '+crWeak(c))+'</small></span>'+
    '<span class="crs"><b>'+(mon&&!z?num(o)+' '+plu(o,'замовлення','замовлення','замовлень'):crSee(c,x))+'</b>'+(both&&q!=null?'<span>№ '+num(q)+(mon?' за продажами':' за прибутком')+'</span>':z&&!mon?'<span>витрачено '+crPl(R.spend)+'</span>':'')+'</span></div>'}
function crRkCard(c,mode){var K=c.ranking,T=K&&K.total;if(!T||T.of==null||K.catalog)return '';var o=+T.orders||0,H=K.priceHint,b=function(l,p,v,neg,n){return '<div class="crb"><span>'+l+'</span><b>'+(p==null?'—':'№ '+num(p))+(p==null?'':' <small>із '+num(n||T.of)+'</small>')+'</b><em'+(neg?' class="neg"':'')+'>'+v+'</em></div>'};
  return '<div class="card crrk"><h3>Місце серед роликів '+esc(c.platform)+' із запуску</h3><div class="crbs">'+
    (mode!=='profit'?b('Чемпіонат продажів',T.rankSales,num(o)+' '+plu(o,'замовлення','замовлення','замовлень')+' · '+crSee(c,c.total),0,T.ofSales):'')+
    (mode!=='sales'?b('Чемпіонат прибутку',T.rankProfit,crPl(T.profit)+(K.profitMark==='біля нуля'?' · біля нуля':'')+(T.estimate?' · оцінка':''),T.profit<0):'')+'</div>'+
    (H&&H.breakEvenPrice!=null?'<div class="crsg">'+(1?'<div class="crhp"><span>Ціна, за якої ролик вийде в нуль</span><b>'+crPl(H.priceNow)+' → '+crPl(H.breakEvenPrice)+'</b><small>Це проба: дорожче куплять менше. Спершу звірте з цінами конкурентів.</small></div>':'')+'</div>':'')+'</div><div style="height:16px"></div>'}
function crRow(c,money2){var x=c.period||{},o=+x.orders||0,pr=+(x.profit||{})[S.cur]||0;
  var big=money2?'<span class="crn'+(pr<0?' neg':'')+'"><b>'+mv(x.profit)+'</b><small>валовий</small></span>':'<span class="crn'+(o?'':' zero')+'"><b>'+num(o)+'</b><small>замовл.</small></span>';
  var side=money2?'витрачено '+mv(x.spend)+' · продано '+mv(x.sales)+' · '+num(o)+' зам.':(o?'ціна замовлення '+mv(x.orderCost)+(x.orderCostShare!=null?' <span class="'+(+x.orderCostShare>=0.5?'crhi':'')+'">('+nf(+x.orderCostShare*100,0)+' % ціни товару)</span>':'')+'':'витрачено '+mv(x.spend)),u=c.units&&c.units.period,hk=crHook(c),r0=gRange();
  return '<div class="crw" data-go="card=c:'+esc(c.key)+'@'+esc(c.platform)+'">'+big+'<span class="crm"><b>'+esc(crName(c))+'</b>'+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c)+'<small>'+esc(pnT(c.sku,c.product)||'товар не визначено')+(hk?' · «'+esc(hk)+'»':'')+(money2?'':' '+crWeak(c))+'</small></span><span class="crs">'+(money2?'':crSpark(c,r0))+'<span>'+side+'</span></span></div>'}
function pageCre2(){if(!CRUNTIL)cr2Load(null);
  if(!CRUNTIL)return '<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';
  var r=gRange(),q=gPrev();cr2Load(r);if(q)cr2Load(q);var X=CR2[cr2Key(r)],Y=q?CR2[cr2Key(q)]:null;
  S.cpl=S.tab==='crt'?'TikTok':'Meta';GX='';
  if(!X)return '<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';if(X.err)return '<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  var P=X.platforms.filter(function(x){return x.platform===S.cpl})[0];if(!P||!P.hasData)return '<div class="card"><div class="mut">'+esc(S.cpl)+': за цей період даних немає.</div></div>';
  var PY=Y&&!Y.err?Y.platforms.filter(function(x){return x.platform===S.cpl})[0]:null,a=P.period,b=PY&&PY.hasData?PY.period:null,an=S[PK()]==='c'?gSpan(r):gLab(),bn=q?gSpan(q):'';
  var V=function(o,k){return o?+((o[k]||{})[S.cur])||0:null},L=P.learning||{},RM=(X.meta&&X.meta.ranking||{}).mode||'both',hasR=X.creatives.some(function(c){return crRk(c)}),mon=RM==='profit'||RM!=='sales'&&S.cvw==='g';
  var act=function(Z){return Z.creatives.filter(function(c){return c.platform===S.cpl&&c.code&&!crKat(c)&&c.period&&(+(c.period.spend||{}).pln>0||+(c.period.sales||{}).pln>0)})};
  var ALL=act(X),ALLY=Y&&!Y.err?act(Y):null,old=X.creatives.filter(function(c){return c.platform===S.cpl&&!c.code&&!crKat(c)&&c.period&&+(c.period.spend||{}).pln>0}),KAT=X.creatives.filter(function(c){return c.platform===S.cpl&&crKat(c)&&c.period&&(+(c.period.spend||{}).pln>0||+c.period.orders>0)});
  var won=function(A){return A.filter(function(c){return +c.period.orders>0}).length};
  function tile(l,k,col,sub,neu){return b?ringKpi({l:l,a:V(a,k),b:V(b,k),fmt:money,col:col,an:an,bn:bn,sub:sub,neutral:neu}):kpi(l,money(V(a,k)),'',sub)}
  function cnt(l,va,vb,col,sub,neu,fmt){fmt=fmt||num;return b&&vb!=null?ringKpi({l:l,a:va,b:vb,fmt:fmt,col:col,an:an,bn:bn,sub:sub,neutral:neu}):kpi(l,fmt(va),'',sub)}
  var lw=L.stage1Until?Math.min(100,L.purchases/L.stage1Until*100):0,oc=function(o){return o&&+o.orders>0?V(o,'spend')/+o.orders:0};
  var h=RM!=='both'?'':'<div class="mtop"><div class="seg"><button data-set="cvw=" class="'+(mon?'':'on')+'">'+(hasR?'Чемпіонат продажів':'Креатив')+'</button><button data-set="cvw=g" class="'+(mon?'on':'')+'">'+(hasR?'Чемпіонат прибутку':'Гроші')+'</button></div></div>';
  /* гроші чемпіонату: продано − витрати на товар і доставку − реклама = прибуток; витрати — із заробітку до реклами по замовленнях */
  function crSum(Z,o){if(!Z||Z.err||!o)return null;var k=0,has=false;Z.creatives.forEach(function(c){var R=c.platform===S.cpl&&crRk(c);if(R){has=true;k+=(+R.sales||0)-(+R.earnBeforeAds||0)}});if(!has)return null;
    var f=S.cur==='eur'&&+(o.spend||{}).pln>0?+o.spend.eur/+o.spend.pln:1;k*=f;return {k:k,p:V(o,'sales')-k-V(o,'spend')}}
  var CA=crSum(X,a),CB=b?crSum(Y,b):null;
  function tl2(l,k,col,neu){return CB?ringKpi({l:l,a:CA[k],b:CB[k],fmt:money,col:col,an:an,bn:bn,sub:CB[k]<=0?bn+': '+money(CB[k]):'',neutral:neu}):kpi(l,money(CA[k]),'','')}
  if(mon)h+='<div class="grid rks g4">'+tile('Продано з креативів','sales','var(--q2)','замовлень: '+nn(a.orders))+
    (CA?tl2('Товар, доставка, комісії','k','#8cc6d8',true):tile('Собівартість товарів','goodsCost','#8cc6d8','',true))+tile('Витрачено на креативи','spend','var(--q10)',L.purchases!=null?'навчання '+esc(S.cpl)+': '+num(L.purchases)+' із '+num(L.stage1Until)+' покупок<span class="lrn"><i style="width:'+lw.toFixed(1)+'%"></i></span>':'',true)+
    (CA?tl2('Прибуток після реклами','p','var(--q37)'):tile('Валовий після реклами','profit','var(--q37)',''))+'</div>';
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
  var gr=S.cgr||'',GD=CGR.filter(function(g){return g[0]===gr})[0]||CGR[0];if(GD[2]&&!hasK[GD[2]]){gr='';GD=CGR[0]}var byP=gr!=='',isP=gr==='p',TOP=10;
  var ctl='<div class="crctl">'+(Object.keys(have).length>1?'<div class="seg">'+CTY.filter(function(t){return !t[0]||have[t[0]]}).map(function(t){return '<button data-set="cty='+t[0]+'" class="'+(ty===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>':'<span></span>')+
    '<div class="seg">'+CGR.filter(function(g){return !g[2]||hasK[g[2]]}).map(function(g){return '<button data-set="cgr='+g[0]+'" class="'+(gr===g[0]?'on':'')+'">'+g[1]+'</button>'}).join('')+'</div></div>';
  var body='';
  if(!L2.length)body='<div class="mut">'+(ALL.length?'Таких креативів за цей період немає.':'За цей період креативи '+esc(S.cpl)+' не показувались.')+'</div>';
  else if(byP){var G={};L2.forEach(function(c){var kv=isP?c.sku:grV(c,GD[2]),k=kv||(c.cardMissing?'—без картки':'—');(G[k]=G[k]||{sku:kv,name:isP?(pnT(c.sku,c.product)||'товар не визначено'):(kv||(c.cardMissing?'Немає картки в базі креативів':'Не заповнено в картці')),A:[],o:0,sp:0,pr:0}).A.push(c);G[k].o+=+c.period.orders||0;G[k].sp+=+(c.period.spend||{})[S.cur]||0;G[k].pr+=crRk(c)?+crRk(c).profit||0:+(c.period.profit||{})[S.cur]||0});
    var PL=Object.keys(G).map(function(k){return G[k]}).sort(function(x,y){return mon?y.pr-x.pr:(y.o-x.o||y.sp-x.sp)});
    body=PL.map(function(g){var open=S.cpx===(g.sku||'—'),big=mon?'<span class="crn'+(g.pr<0?' neg':'')+'"><b>'+(hasR?crPl(g.pr):money(g.pr))+'</b><small>'+(hasR?'прибуток':'валовий')+'</small></span>':'<span class="crn'+(g.o?'':' zero')+'"><b>'+num(g.o)+'</b><small>замовл.</small></span>';
      return '<div class="crpg'+(open?' opn':'')+'"><div class="crw" data-set="cpx='+(open?'':esc(g.sku||'—'))+'">'+big+'<span class="crm"><b>'+esc(g.name)+'</b><small>'+num(g.A.length)+' '+plu(g.A.length,'креатив','креативи','креативів')+(isP&&g.sku?' · '+esc(g.sku):!isP?', із замовленнями '+num(g.A.filter(function(c){return +c.period.orders>0}).length):'')+'</small></span><span class="crs">витрачено '+money(g.sp)+' <i class="crch"></i></span></div>'+
        (open?'<div class="crsub">'+g.A.sort(sortF).map(function(c){return crRk(c)?crRkRow(c,mon,RM==='both'):crRow(c,mon)}).join('')+'</div>':'')+'</div>'}).join('')}
  else{L2.sort(sortF);var open2=S.cx==='all',sh=open2?L2:L2.slice(0,TOP);
    var z0=hasR?sh.filter(function(c){return !(+(crRk(c)||{}).orders>0)})[0]:null;
    body=sh.map(function(c){return (c===z0?'<div class="crz">Ще без продажів</div>':'')+(crRk(c)?crRkRow(c,mon,RM==='both'):crRow(c,mon))}).join('')+(L2.length>TOP?'<button class="crmore" data-set="cx='+(open2?'':'all')+'">'+(open2?'Згорнути':'Показати всі ('+num(L2.length)+')')+'</button>':'')}
  if(KAT.length&&!ty){var ko=0,ks=0,kp=0;KAT.forEach(function(c){ko+=+c.period.orders||0;ks+=+(c.period.spend||{})[S.cur]||0;kp+=crRk(c)?+crRk(c).profit||0:+(c.period.profit||{})[S.cur]||0});
    body+='<div class="crw crkat">'+(mon?'<span class="crn'+(kp<0?' neg':'')+'"><b>'+(hasR?crPl(kp):money(kp))+'</b><small>'+(hasR?'прибуток':'валовий')+'</small></span>':'<span class="crn'+(ko?'':' zero')+'"><b>'+num(ko)+'</b><small>замовл.</small></span>')+'<span class="crm"><b>Каталог</b><small>Каталожні оголошення: товари підставляє '+esc(S.cpl)+', креативу й картки в них немає</small></span><span class="crs"><span>витрачено '+money(ks)+'</span></span></div>'}
  var anp=(X.meta&&X.meta.adNameProblems||[]).length;if(anp&&!ty)body+='<div class="mut" style="margin-top:10px">Оголошень із порушенням назви: '+num(anp)+'. Їх цифри можуть не потрапити до свого креативу.</div>';
  if(old.length&&!ty)body+='<div class="mut" style="margin-top:10px">Ще '+num(old.length)+' старих оголошень без коду креативу, витрачено '+money(old.reduce(function(t,c){return t+(+(c.period.spend||{})[S.cur]||0)},0))+'.</div>';
  var M=X.meta||{},inc=M.incompleteFrom&&M.incompleteFrom<=r.to;
  h+=card(isP?'Товари з креативами':byP?GD[3]:hasR?(mon?'Чемпіонат прибутку':'Чемпіонат продажів'):'Креативи за період',mon?''+(hasR?'Від найбільшого прибутку':'Від найбільшого валового після реклами')+'':'Від найбільшої кількості замовлень. Натисніть рядок, щоб відкрити '+(isP?'креативи товару':byP?'креативи групи':'креатив'),ctl+'<div class="crls'+(mon?' mon':'')+'">'+body+'</div>',inc?'Дні з '+dm(M.incompleteFrom)+' ще неповні: замовлення з креативів доходять із запізненням до трьох днів, цифри за ці дні зростуть.':'');
  return h}
function crFunnel2(c,sc){var x=c[sc]||{},A=(c.analysis||{})[sc]||{},sh=A.shop||{},v=A.vsAvg||{},vid=(c.analysis||{}).isVideo!==false&&crType(c)!=='ST'&&crType(c)!=='KR';
  var st=[['Покази',x.impressions,null,null,'']];
  if(vid)st.push(['Зупинились ('+(c.platform==='TikTok'?2:3)+' секунди)',x.views3s,A.hookRate,v.hookRate,'hook'],[c.platform==='TikTok'?'Додивились до кінця':'Додивились',x.completions,A.holdRate,v.holdRate,'hold']);
  st.push(['Клікнули',x.clicks,A.ctr,v.ctr,'click'],['Поклали в кошик',sh.carts,A.cartRate,v.cartRate,'cart'],['Почали оформлення',sh.checkouts,A.checkoutRate,v.checkoutRate,'checkout'],['Замовлення',x.orders,A.purchaseRate,v.purchaseRate,'purchase']);
  var mx=Math.max.apply(null,st.map(function(s){return +s[1]||0}))||1,weak=A.weakStep||'';
  var h='<div class="fn fn5"><div class="h">Крок</div><div class="h"></div><div class="h r">Кількість</div><div class="h r">Частка від попе&shy;реднього</div><div class="h r">Проти серед&shy;нього</div>';
  st.forEach(function(s,i){var n=+s[1]||0,w=n>0?Math.max(2,Math.log(n+1)/Math.log(mx+1)*100):0,last=i===st.length-1,wk=s[4]&&s[4]===weak,va=s[3];
    h+='<div class="'+(last?'fl':'')+'">'+s[0]+(wk?' <span class="st bad">слабке місце</span>':'')+'</div><div><div class="b" style="width:'+w+'%;background:'+(last?'var(--c-units)':'var(--c-sales)')+';opacity:'+(last?1:(1-i*0.1).toFixed(2))+'"></div></div><div class="n'+(last?' fl':'')+'">'+nn(s[1])+'</div><div class="p">'+(s[2]==null?'':nf(s[2]*100,s[2]<0.1?1:0)+' %')+'</div><div class="p">'+(va==null?'':'<span class="pill '+(va>=1.05?'up':va<=0.95?'down':'na')+'">×'+nf(va,2)+'</span>')+'</div>'});
  return h+'</div>'}
function cardCreative(key){var kp=String(key).split('@'),pl0=kp[1]||'';key=kp[0];var r=gRangeFor('cg');cr2Load(r);var X=CR2[cr2Key(r)],back='<div><button class="back" data-go="tab='+(pl0==='TikTok'?'crt':'cre')+'">← До списку креативів</button></div>';
  if(!X)return back+'<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';if(X.err)return back+'<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>';
  var CC=X.creatives.filter(function(z){return z.key===key}),c=CC.filter(function(z){return z.platform===pl0})[0]||CC[0];if(!c)return back+'<div class="card"><div class="mut">Креатив не знайдено за цей період.</div></div>';
  var M=X.meta,A=c.analysis||{},x=c.period||{},t=c.total||{},per=dm(M.from)+'–'+dm(M.to),sc=S.cfs==='period'?'period':'total',AS=A[sc]||{};
  back=back.replace(/tab=cr[et]/,'tab='+(c.platform==='TikTok'?'crt':'cre'));var oth=CC.filter(function(z){return z!==c})[0];
  var h=back+'<div style="margin-bottom:14px"><h1 style="font-size:24px">'+esc(crName(c))+(crTypeUa(c)?' <span class="crpl">'+crTypeUa(c)+'</span>':'')+crTags(c)+'</h1><div class="sub">'+(c.sku?'<a class="lnk" data-go="card=p:'+esc(c.sku)+'">'+esc(pnT(c.sku,c.product)||c.sku)+'</a>':esc(pnT(c.sku,c.product)||'товар не визначено'))+' · '+esc(c.platform)+' · показується з '+dm(c.firstDay)+(A.daysLive!=null?' ('+num(A.daysLive)+' дн.)':'')+(crStop(c)?' · останній показ '+dm(c.lastDay):'')+(oth?' · <a class="lnk" data-go="card=c:'+esc(key)+'@'+esc(oth.platform)+'">цей самий креатив у '+esc(oth.platform)+' →</a>':'')+'</div></div>'+crCardBar()+crRkCard(c,(M.ranking||{}).mode||'both');
  h+='<div class="grid g3">'+kpi('Замовлень за період '+per,'<span class="crbig">'+nn(x.orders)+'</span>','','із запуску: '+nn(t.orders)+(x.cabinetPurchases!=null?' · кабінет '+esc(c.platform)+' показує '+nn(x.cabinetPurchases):''))+
    kpi('Ціна одного замовлення',+x.orders>0?mv(x.orderCost):'—','',x.orderCostShare!=null&&+x.orders>0?'це '+pct(x.orderCostShare)+' від ціни товару':'витрачено '+mv(x.spend)+' за період')+
    kpi('Де креатив втрачає людей',crFew(c)?'<span class="mut" style="font-size:20px">мало даних</span>':esc(c.platform==='TikTok'?String(AS.weakStepUa||'—').replace('3 секунди','2 секунди'):AS.weakStepUa||'—'),'',crFew(c)?'висновок буде після 3 днів і 2 000 показів':AS.leakSide==='after_click'?'після кліку: сторінка, ціна, кошик':AS.leakSide==='before_click'?'до кліку: сам креатив':'порівняно з середнім по '+esc(c.platform))+'</div>';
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

