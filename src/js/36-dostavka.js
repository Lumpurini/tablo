/* ---------- Доставка: рахунок складу проти тарифу, DPD чи DHL, скільки коштує доставка товару в країну (tablo_delivery_tariff, 10.12) ---------- */
var DT=null,DTbusy=0,DTerr=0;
function dtLoad(){if(DT||DTbusy||DTerr||!window.__tabloDelivTariff)return;DTbusy=1;window.__tabloDelivTariff().then(function(b){DT=noMag(b);DTbusy=0;render()}).catch(function(){DTbusy=0;DTerr=1;render()})}
var CCN={PL:CFG.home.nom,DE:'Німеччина',AT:'Австрія',NL:'Нідерланди',BE:'Бельгія',CZ:'Чехія',SK:'Словаччина',HU:'Угорщина',ES:'Іспанія',FR:'Франція',IT:'Італія',LT:'Литва',EE:'Естонія',LV:'Латвія',RO:'Румунія'};
function z2(v){return v==null?'—':nf(v,2)+(' '+CUR)}
function dtBar(l,v,mx,c,r){return '<div class="kb"><div class="kbh"><span class="kbl">'+l+'</span><b>'+(r||z2(v))+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(v||0)/mx*100).toFixed(1)+'%;background:'+c+'"></i></span></div>'}
function pageDeliv2(){var thr=('<button class="card thrl" data-go="tab=thr"><span>Тест порогу 300 '+CUR+'</span><span class="mut">безкоштовна доставка від 300 '+CUR+', сайт, '+CFG.home.nom+' · 09.12 – 05.01 →</span></button>');
  if(!window.__tabloDelivTariff)return thr;dtLoad();
  if(!DT)return '<div class="card"><div class="mut">'+(DTerr?'Не вдалося отримати дані доставки. Оновіть сторінку за хвилину.':'Завантаження даних…')+'</div></div><div style="height:16px"></div>'+thr;
  var C=DT.check||{},T=C.totals||{},M=(DT.cheaper||{}).months||[],F=DT.forecast||{},meta=DT.meta||{},th=meta.thresholds||{};
  var sv=M.reduce(function(s,m){return s+Math.max(0,(+m.fact_pln||0)-(+m.best_pln||0))},0),fb=M.reduce(function(s,m){return s+(+m.fact_pln||0)},0);
  var mx1=Math.max(+T.fact_pln||0,+T.tariff_pln||0,1);
  var h='<div class="grid rks g3">'+
    '<div class="card rk"><div class="kl">Рахунок складу за доставку Shopify</div><div class="kv">'+zl(T.fact_pln)+'</div><div class="kbs">'+dtBar('Рахунок складу',+T.fact_pln,mx1,'var(--c-sales)',zl(T.fact_pln))+dtBar('За тарифом',+T.tariff_pln,mx1,'var(--c-prev)',zl(T.tariff_pln))+'</div><div class="ks">'+plN(T.orders||0,['посилка','посилки','посилок'])+' сайту'+dtSpan(meta)+((C.orders||[]).some(function(o){return o.tariff_later})?'<br>тариф діє з '+dtFrom(meta)+', тож для старших посилок це орієнтир':'')+'</div></div>'+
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
  var cs=F.countries||[CFG.home.code];if(!S.dtc||cs.indexOf(S.dtc)<0)S.dtc=cs.indexOf('DE')>=0?'DE':cs[0];
  var R=(F.rows||[]).filter(function(r){return r.country===S.dtc}).sort(function(a,b){return (b.share_of_price_pct||0)-(a.share_of_price_pct||0)});
  var lim=+(DT.europe_threshold||30),all=S.dtall,L=all?R:R.slice(0,8),mx3=Math.max.apply(null,R.map(function(r){return +r.share_of_price_pct||0}).concat([lim,1]));
  var sel=dd('Країна',CCN[S.dtc]||S.dtc,cs.map(function(c){return {t:CCN[c]||c,on:S.dtc===c,set:'dtc='+c}}));
  var fl='<div class="gbar" style="margin:0 0 12px">'+sel+'</div><div class="alst">'+L.map(function(r){var w=+r.share_of_price_pct||0,bad=w>=lim,cp=r.customer_pays_minus_tariff_pln,prob=r.best_pln==null?(r.dpd_problem||r.dhl_problem||'немає тарифу'):'';
      return '<div class="kb" data-dfs="'+esc(r.sku)+'"><div class="kbh"><span class="kbl">'+esc(pname(r.sku)||r.name)+'</span><b>'+(prob?'<span class="mut" style="font-weight:400">'+esc(prob)+'</span>':z2(r.best_pln)+' <span class="mut" style="font-weight:400">· '+esc(r.best_carrier||'')+(r.best_carrier==='DHL'&&r.dhl_is_estimate?' (оцінка)':'')+' · '+nf(w,0)+' % ціни'+(cp!=null?' · '+(cp<0?'доплачуємо '+z2(-cp):'покупець покриває'):'')+'</span>')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,w/mx3*100).toFixed(1)+'%;background:'+(bad?'var(--bad)':'var(--c-sales)')+'"></i></span></div>'}).join('')+'</div>'+
    (R.length>8?'<button type="button" class="almore" data-set="dtall='+(all?'':'1')+'">'+(all?'Згорнути':'Показати ще '+(R.length-8))+'</button>':'');
  h+=card('Скільки коштує доставка товару','Тариф дешевшого перевізника на одну коробку; смуга — частка від ціни товару на сайті без ПДВ'+(S.dtc!==CFG.home.code?'. Покупець у Європі платить '+nf(th.site_eu_delivery_gross_eur||15.95,2)+' € за доставку':''),fl);
  if((F.no_box||[]).length)h+='<div class="mut al3f">Немає габаритів коробки: '+F.no_box.map(function(x){return esc(pname(x.sku||x)||x.name||x)}).join(', ')+'.</div>';
  h+='<div style="height:16px"></div>'+thr;
  h+='<div class="mut al3f">'+(meta.notes||[]).map(function(t){return esc(dtNote(t))}).join(' ')+'</div>';
  return h}
