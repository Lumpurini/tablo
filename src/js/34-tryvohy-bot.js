/* ABC: стрілка «цього місяця вище / нижче» біля зони за вибраний закритий період (правила тривог 09.12) */
var ABCCUR=null;
function abcCur(all,RW,p){ABCCUR=null;var cm=curM();if(p===cm)return;
  var pa=ueAgg(RW,[cm],'sku'),L=all.map(function(o){var x=pa[o.k];return {k:o.k,e:x?Math.max(0,+x.earn_pln||0):0,sold:!!x}});
  var t=L.reduce(function(s,o){return s+o.e},0);if(!(t>0))return;L.sort(function(a,b){return b.e-a.e});var c=0,Z={};
  L.forEach(function(o){var sh=c/t*100;Z[o.k]=(!o.sold||o.e<=0)?'C':sh<70?'A':sh<90?'B':'C';c+=o.e});ABCCUR=Z}
function abcArr(o){if(!ABCCUR||S.tab!=='abc'||!o.z)return '';var z=ABCCUR[o.k];if(!z||z===o.z)return '';var up=z<o.z;
  return ' <span class="abar"'+tipAttr('Цей місяць',[['Зона за вибраний період',o.z,''],['Зона цього місяця',z,'']])+'>'+'<i class="z'+z+'"></i>зараз зона '+z+'</span>'}
/* ---------- Тривоги: дані бота тривог (tablo_alerts, Архітектор 2, 09.12) ---------- */
var AL3=null,AL3busy=0,AL3err=0;
function al3Load(){if(AL3||AL3busy||AL3err||!window.__tabloAlertsBot)return;AL3busy=1;window.__tabloAlertsBot().then(function(b){AL3=noMag(b);AL3busy=0;render()}).catch(function(){AL3busy=0;AL3err=1;render()})}
function alrN(){if(window.__tabloAlertsBot){al3Load();return AL3?(AL3.rules||[]).filter(function(r){return r.active>0}).length:0}return alrGroups().length}
var AL3GO={'Скоро закінчиться':'tab=soon','Надлишок':'tab=surplus','ABC':'tab=abc&gp=q3','Продажі':'tab=sales','Тривоги реклами':'tab=adal','Юніт-економіка':'tab=goods','Доставка':'tab=deliv','Європа':'tab=europe'};
function al3Row(a){var f=a.facts||{},r=a.rule_code,x='',v='',vs='',go=null,g='';
  function w(o){return o&&o.from?gSpan(o):''}
  if(r==='stock_ends'){x='залишок '+num(f.stock)+' шт · за 30 днів продано '+num(f.sold30)+' шт · '+(f.next_arrival_date?'поставка '+dmy(f.next_arrival_date):'поставки немає');
    if(f.lost_margin_until_arrival_pln_estimate>0){v='≈ '+zl(f.lost_margin_until_arrival_pln_estimate);vs='втратимо до приходу (оцінка)'}else{v=dm(f.ends_on);vs='закінчиться'}go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='price_raise'){x='залишок '+num(f.stock)+' шт · вистачить на '+plN(+f.days_of_stock||0,['день','дні','днів'])+(f.ends_on?' (до '+dm(f.ends_on)+')':'')+' · '+(f.next_arrival_date&&!f.no_incoming?'поставка '+dmy(f.next_arrival_date):'поставки немає')+(f.margin_per_unit_pln!=null?' · маржа штуки '+nf(f.margin_per_unit_pln,0)+(' '+CUR):'');
    v=plN(+f.days_at_zero_until_supply||0,['день','дні','днів']);vs='без товару до приходу';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='stock_surplus'){x='залишок '+num(f.stock)+' шт'+(f.incoming_units?' + '+num(f.incoming_units)+' в дорозі':'')+' · вистачить на '+(f.days_of_stock?num(f.days_of_stock)+' днів':'дуже довго')+' · за 90 днів продано '+num(f.sold90)+' шт';v=zl(f.surplus_value_pln);vs='зайвого в запасі';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='sales_falling'){x='за 30 днів '+num(f.units_window)+' шт, раніше в середньому '+nf(f.avg_month_base||0,1)+' шт на місяць';v='−'+nf((1-(+f.ratio||0))*100,0)+' %';vs='темп продажів';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='ad_no_sales'||r==='ad_expensive'){x=(f.channel||'')+(f.product?' · '+pnT(f.sku,f.product):'')+(f.window?' · '+w(f.window):'')+(r==='ad_expensive'?(f.roas!=null?' · ROAS '+nf(f.roas,2):f.ad_share_pct!=null?' · реклама '+nf(f.ad_share_pct,0)+' % продажів':''):'');
    v=zl(f.spend_pln);vs=r==='ad_no_sales'?'витрачено без продажу':'витрачено, продано на '+zl(f.sales_pln);go=f.creative_code?'card=c:'+f.creative_code:'tab=adal';g=f.creative_code?'Картка креативу':'Тривоги реклами'}
  else if(r==='ad_budget'){var b=f.budget||{};x=(f.channel||'')+(b.limit_pct!=null?' · ліміт '+nf(b.limit_pct,0)+' % продажів':'');v=b.spend_pln!=null?zl(b.spend_pln):'';vs='витрачено з 1-го числа';go='tab=adal';g='Тривоги реклами'}
  else if(r==='earn_minus'){x=num(f.units_full)+' шт · продаж '+zl(f.sale_net_full_pln)+' без ПДВ';v=zl(f.earn_full_pln);vs='заробіток за 3 місяці';go='tab=goods';g='Юніт-економіка'}
  else if(r==='delivery_anomaly'){x=dmy(f.order_date)+' · '+(f.delivery_method||'')+' · '+(f.country||'')+' · '+(f.weight_kg!=null?nf(f.weight_kg,1)+' кг':f.weight_group||'');v=nf(f.charge_net_pln,2)+(' '+CUR);vs='звичайно '+nf(f.median_pln,2)+(' '+CUR+' · ×')+nf(f.ratio,2);go='tab=deliv';g='Доставка'}
  else if(r==='order_not_shipped'||r==='order_unconfirmed_live'){x=dmy(f.order_date)+' · '+(f.channel_name||f.channel||'')+' · '+(CCN[f.country]||f.country||'')+(f.status_name?' · статус «'+f.status_name+'»':'')+(f.payment_done?' · оплачено':'')+(f.items||f.skus?' · '+(f.items||f.skus):'');v=plN(f.days_waiting||0,['день','дні','днів']);vs=r==='order_not_shipped'?'чекає відправки':'не підтверджено в каналі';go='tab=deliv';g='Доставка'}
  else if(r==='box_check'){var al=f.allegro||{},si=f.site||{},b=f.box||{};x=(al.hit?'Allegro: доплата в '+num(al.surcharged_orders)+' із '+num(al.orders)+' замовлень':'')+(si.hit?(al.hit?' · ':'')+'сайт: '+num(si.over_parcels)+' із '+num(si.parcels)+' посилок дорожче тарифу':'')+(b.length_cm?' · коробка '+[b.length_cm,b.width_cm,b.height_cm].join('×')+' см, '+nf(b.weight_kg||0,1)+' кг':'');v=zl(f.extra_paid_pln);vs='доплатили за коробку';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='box_missing'){x=f.problem||f.reason||'немає габаритів коробки або не влазить у тариф';go='card=p:'+(f.sku||a.object_key);g='Картка товару'}
  else if(r==='delivery_eu'){x=num(f.delivery_known_orders)+' замовлень із відомою доставкою · поріг '+nf(f.threshold_pct,0)+' %';v=nf(f.delivery_share_pct,0)+' %';vs='доставка від продажу';go='tab=europe';g='Європа'}
  var when=a.closed_at?'закрилось '+dm(a.closed_at)+' · трималось '+plN(a.days_burning||1,['день','дні','днів']):'з '+dm(a.first_seen)+' · '+(a.level==='горить'?'горить ':'триває ')+plN(a.days_burning||1,['день','дні','днів'])+(a.pending_close?' · умови вже немає, знімається':'');
  return '<div class="alr"'+(go?' data-go="'+go+'"':'')+'><div class="alx"><b><span class="atp'+(a.closed_at?' cls':a.level==='горить'?' hot':'')+'">'+(a.closed_at?'Закрилась':a.level==='горить'?'Горить':'Увага')+'</span> '+esc(a.object_name)+(/^ad_/.test(r)&&(f.channel||f.platform)&&String(a.object_name).indexOf(f.channel||f.platform)<0?' <span class="crpl">'+esc(f.channel||f.platform)+'</span>':'')+'</b><span>'+esc(x)+'</span><span class="alw">'+esc(when)+'</span></div><div class="alm">'+esc(v)+'<small>'+esc(vs)+'</small></div>'+(g?'<span class="alg">'+g+' →</span>':'')+'</div>'}
function al3Stones(R){var A=(AL3.abc||{}),f=((AL3.active||[]).filter(function(a){return a.rule_code==='abc_stones'})[0]||{}).facts||A,L=f.stones||(A.items||[]).filter(function(x){return x.zone==='C'&&!x.excluded}),ex=f.excluded||(A.items||[]).filter(function(x){return x.excluded});
  var h='<div class="mut" style="margin-bottom:6px">'+num(f.c_count)+' із '+num(f.counted)+' товарів у зоні C за '+(f.period?gSpan(f.period):'3 закриті місяці')+'. Увага, коли більше '+num(f.warn_share_pct||20)+' %, горить, коли більше '+num(f.fire_share_pct||35)+' %.</div><div class="alst">';
  h+=L.map(function(o){var tr=o.trend==='вище'||o.trend==='нижче'?' <span class="abar"><i class="z'+o.zone_now+'"></i>зараз зона '+o.zone_now+'</span>':'';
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
  return h.replace(/<div class="alm">[\s\S]*?<\/small><\/div>/,'<div class="alm">'+(r==='delivery_anomaly'?nf(m.v,2)+(' '+CUR):zl(m.v))+'<small>'+esc(m.k)+'</small></div>')}
function fmtM(v){return v>=1000?zl(v):nf(v,v<100?2:0)+(' '+CUR)}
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
