/* ---------- каркас ---------- */
// ===== Розділ «Креативи». Усі цифри рахує база (функція tablo_creatives), сторінка лише показує.
var CR={},CRdef=null,CRbusy={},CRerr={};
function crRange(){if(S.cp==='7'||!CRdef)return null;var M=CRdef.meta;return S.cp==='28'?{from:addDays(M.to,-27),to:M.to}:{from:M.dataFrom,to:M.dataUntil}}
function crLoad(){var k=S.cp;if(CR[k]||CRbusy[k]||!window.__tabloCreatives)return;if(k!=='7'&&!CRdef){if(!CRbusy['7']&&!CR['7']){var keep=S.cp;S.cp='7';crLoad();S.cp=keep}return}
  var r=crRange();CRbusy[k]=1;CRerr[k]=0;window.__tabloCreatives(r&&r.from,r&&r.to).then(function(b){CR[k]=b;if(k==='7')CRdef=b;CRbusy[k]=0;render()}).catch(function(){CRbusy[k]=0;CRerr[k]=1;render()})}
function mv(o){return o&&o[S.cur]!=null?money(+o[S.cur]):'—'}
function nn(x){return x==null?'—':num(x)}
function rz(x){return x==null?'—':'×'+nf(x,2)}
function dmy(d){return d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'—'}
var ST_UA={ACTIVE:'активне',PAUSED:'на паузі',ADSET_PAUSED:'групу зупинено',CAMPAIGN_PAUSED:'кампанію зупинено',DELETED:'видалено',ARCHIVED:'в архіві'};
function stPill(s){return '<span class="st'+(s==='ACTIVE'?' on':'')+'">'+esc(ST_UA[s]||s||'—')+'</span>'}
function crName(c){return c.code||((c.ads&&c.ads[0]&&c.ads[0].name)||c.key)}
function crPeriodChips(){return ''}
function crPeriodSide(){return '<div class="sctl"><div class="g one">'+[['7','Останні 7 днів'],['28','Останні 28 днів'],['all','Увесь час']].map(function(p){return '<button class="chip'+(S.cp===p[0]?' on':'')+'" data-set="cp='+p[0]+'">'+p[1]+'</button>'}).join('')+'</div></div>'}
function crRows(list,sc){var h='';[['3 і більше','3 і більше реальних замовлень із запуску'],['1–2','1–2 реальні замовлення із запуску'],['0','Без реальних замовлень із запуску']].forEach(function(g){
    var a=list.filter(function(c){return c.group===g[0]}).sort(function(x,y){return ((y[sc].spend||{}).pln||0)-((x[sc].spend||{}).pln||0)});if(!a.length)return;
    h+='<tr class="grp"><td colspan="10">'+g[1]+' · '+a.length+'</td></tr>';
    a.forEach(function(c){var x=c[sc];h+='<tr class="go" data-go="card=c:'+esc(c.key)+'"><td><div class="pn"><b class="lnk">'+esc(crName(c))+'</b>'+stPill(c.status)+'<div>'+esc(pnT(c.sku,c.product)||'товар не визначено')+'</div></div></td><td class="mut">'+dm(c.firstDay)+'</td><td>'+mv(x.spend)+'</td><td>'+nn(x.orders)+'</td><td class="mut">'+nn(x.cabinetPurchases)+'</td><td>'+mv(x.sales)+'</td><td>'+rz(x.roas)+'</td><td>'+mv(x.orderCost)+'</td><td>'+(x.orderCostShare==null?'—':pct(x.orderCostShare))+'</td><td><span class="open">Картка →</span></td></tr>'})});
  return h}
function crTable(list,sc){return '<div class="tw"><table><tr><th>Креатив</th><th>Запущено</th><th>Витрачено</th><th>Реальних<br>замовлень</th><th>Покупок<br>за кабінетом</th><th>Продано<br>з реклами</th><th>Продажів на<br>1 '+unit()+' реклами</th><th>Вартість<br>замовлення</th><th>Її частка<br>в ціні товару</th><th></th></tr>'+crRows(list,sc)+'</table></div>'}
function pageCreatives(){crLoad();var X=CR[S.cp];
  if(!X)return crPeriodChips()+'<div class="card"><div class="mut">'+(CRerr[S.cp]?'Не вдалося отримати дані про креативи. Оновіть сторінку за хвилину.':'Завантаження даних про креативи…')+'</div></div>';
  var M=X.meta,h=crPeriodChips(),inc=M.incompleteFrom&&M.incompleteFrom<=M.to;
  h+='<div class="note" style="margin:-6px 0 14px">Період: '+dmy(M.from)+' – '+dmy(M.to)+'.'+(inc?' Дні з '+dm(M.incompleteFrom)+' неповні: покупки з реклами доходять із запізненням до трьох днів.':'')+' Реклама оновлена '+(M.updatedAt?M.updatedAt.slice(8,10)+'.'+M.updatedAt.slice(5,7)+' о '+M.updatedAt.slice(11):'—')+(' (час '+CFG.home.gen+').</div>');
  X.platforms.forEach(function(p){
    if(!p.hasData){h+='<div class="card" style="margin-bottom:16px"><h3>'+esc(p.platform)+'</h3><div class="mut" style="margin-top:6px">Даних немає: кабінет ще не підключено.</div></div>';return}
    var x=p.period,L=p.learning||{};
    h+='<div class="grid">'+kpi(esc(p.platform)+': витрачено',mv(x.spend),'','без ПДВ')+
      kpi('Продано з реклами',mv(x.sales),'','реальних замовлень: '+nn(x.orders)+' · без ПДВ')+
      kpi('Продажів на 1 '+unit()+' реклами',rz(x.roas),'','за кабінетом: '+rz(x.cabinetRoas)+' · покупок за кабінетом: '+nn(x.cabinetPurchases))+
      kpi('Валовий після реклами',mv(x.profit),'','продажі − собівартість товарів − реклама')+'</div>';
    if(L.purchases!=null){var w=L.stage1Until?Math.min(100,L.purchases/L.stage1Until*100):0;
      h+='<div class="card" style="margin-bottom:16px"><h3>Навчання '+esc(p.platform)+'</h3><div class="desc">Скільки покупок кабінет набрав з початку історії</div><div style="font-size:22px;font-weight:600">'+num(L.purchases)+(L.stage1Until?' <span class="mut" style="font-size:14px;font-weight:400">із '+num(L.stage1Until)+'</span>':'')+'</div><div class="prog"><i style="width:'+w+'%"></i></div><div class="note">Межа '+num(L.stage1Until)+' покупок — гіпотеза, не правило. Рахуємо покупки за даними кабінету, бо кабінет навчається на своїх цифрах.</div></div>'}
    if(p.ordersWithoutCreative>0)h+='<div class="warn">Замовлень із реклами, які не вдалося прив\'язати до креативу: '+num(p.ordersWithoutCreative)+'. У підсумку вони є, у списку креативів — ні.</div>';
    if(p.orderLinesWithoutCost>0)h+='<div class="warn">Товарних рядків без собівартості: '+num(p.orderLinesWithoutCost)+'. Валовий після реклами через це завищений.</div>'});
  var sc=S.cv==='period'?'period':'total',cur=X.creatives.filter(function(c){return c.code}),old=X.creatives.filter(function(c){return !c.code});
  var sw='<div class="seg" style="margin-bottom:12px"><button data-set="cv=total" class="'+(sc==='total'?'on':'')+'">Цифри із запуску</button><button data-set="cv=period" class="'+(sc==='period'?'on':'')+'">Цифри за період</button></div>';
  var body=sw+(cur.length?crTable(cur,sc):'<div class="mut">Креативів із кодом ще немає</div>');
  if(old.length)body+='<details class="old"><summary>Старі оголошення без коду креативу · '+old.length+'</summary>'+crTable(old,sc)+'</details>';
  h+=card('Креативи за кількістю реальних замовлень','Групу визначає база за реальними замовленнями інтернет-магазину з дня запуску. Усередині групи — за витратами.',body,'Реальні замовлення — замовлення інтернет-магазину з платної реклами, без скасованих. Покупки за кабінетом — те, що звітує рекламний кабінет; ці дві цифри можуть розходитися. Усі суми без ПДВ; ціна товару для частки — середня фактична з ПДВ. Порогів і оцінок тут немає: лише факти. Кнопка «Картка →» відкриває воронку креативу.');
  return h}
function crFunnel(x){var st=[['Покази',x.impressions],['Перегляди 3 секунди',x.views3s],['Додивилися до кінця',x.completions],['Кліки',x.clicks],['Додали в кошик',x.addToCart],['Почали оформлення',x.checkouts],['Покупки за кабінетом',x.cabinetPurchases],['Реальні замовлення',x.orders]];
  var mx=Math.max.apply(null,st.map(function(s){return +s[1]||0}))||1,imp=+x.impressions||0;
  var h='<div class="fn"><div class="h">Крок</div><div class="h"></div><div class="h" style="text-align:right">Кількість</div><div class="h" style="text-align:right">Від показів</div>';
  st.forEach(function(s,i){var n=+s[1]||0,w=n>0?Math.max(2,Math.log(n+1)/Math.log(mx+1)*100):0;
    h+='<div>'+s[0]+'</div><div><div class="b" style="width:'+w+'%;background:rgba(127,188,188,'+(1-i*0.09).toFixed(2)+')"></div></div><div class="n">'+nn(s[1])+'</div><div class="p">'+(imp>0&&i>0?nf(n/imp*100,n/imp<0.01?2:1)+' %':'')+'</div>'});
  return h+'</div>'}
function cardCreative(key){crLoad();var X=CR[S.cp],back='<div><button class="back" data-go="tab=cre">← До списку креативів</button></div>';
  if(!X)return back+'<div class="card"><div class="mut">Завантаження даних про креативи…</div></div>';
  var c=X.creatives.filter(function(z){return z.key===key})[0];if(!c)return back+'<div class="card"><div class="mut">Креатив не знайдено за цей період.</div></div>';
  var M=X.meta,h=back+'<div style="margin-bottom:14px"><h1 style="font-size:24px">'+esc(crName(c))+stPill(c.status)+'</h1><div class="sub">'+esc(pnT(c.sku,c.product)||'товар не визначено')+' · '+esc(c.platform)+' · покази з '+dmy(c.firstDay)+' по '+dmy(c.lastDay)+' · група «'+esc(c.group)+'»'+(c.price&&c.price[S.cur]!=null?' · ціна товару '+mv(c.price)+' з ПДВ':'')+'</div></div>'+crPeriodChips();
  var rows=[['Витрачено',function(x){return mv(x.spend)}],['Реальних замовлень',function(x){return nn(x.orders)}],['Продано з реклами',function(x){return mv(x.sales)}],['Продажів на 1 '+unit()+' реклами',function(x){return rz(x.roas)}],['Вартість замовлення',function(x){return mv(x.orderCost)}],['Її частка в ціні товару',function(x){return x.orderCostShare==null?'—':pct(x.orderCostShare)}],['Собівартість проданих товарів',function(x){return mv(x.goodsCost)}],['Валовий після реклами',function(x){return mv(x.profit)}],['Покупок за кабінетом',function(x){return nn(x.cabinetPurchases)}],['Сума покупок за кабінетом',function(x){return mv(x.cabinetValue)}],['Продажів на 1 '+unit()+' за кабінетом',function(x){return rz(x.cabinetRoas)}]];
  var t='<div class="tw"><table><tr><th>Показник</th><th>За період '+dm(M.from)+'–'+dm(M.to)+'</th><th>Із запуску</th></tr>'+rows.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1](c.period)+'</td><td>'+r[1](c.total)+'</td></tr>'}).join('')+'</table></div>';
  h+='<div class="row">'+card('Гроші','Усі суми без ПДВ',t)+'<div>'+card('Воронка із запуску','Від показу до замовлення',crFunnel(c.total),'Довжина смуги показує порядок величини, а не точну пропорцію: інакше останніх кроків не було б видно.')+'<div style="height:16px"></div>'+card('Воронка за період',dm(M.from)+'–'+dm(M.to),crFunnel(c.period))+'</div></div>';
  if(c.ads&&c.ads.length)h+=card('Оголошення цього креативу','',
    '<div class="tw"><table><tr><th>Оголошення</th><th>Кампанія</th><th>Країна</th><th>Стан</th></tr>'+c.ads.map(function(a){return '<tr><td>'+esc(a.name)+'</td><td style="white-space:normal;text-align:left">'+esc(a.campaign||'—')+'</td><td>'+esc(a.country||'—')+'</td><td>'+esc(ST_UA[a.status]||a.status||'—')+'</td></tr>'}).join('')+'</table></div>');
  return h}

// ===== Розділ «Замовлення зараз» (раніше «Запаси»). Цифри рахує база (функція tablo_stock), сторінка лише показує.
var ST=null,STbusy=0,STerr=0;
function stLoad(){if(ST||STbusy||!window.__tabloStock)return;STbusy=1;STerr=0;window.__tabloStock().then(function(b){ST=b;STbusy=0;render()}).catch(function(){STbusy=0;STerr=1;render()})}
function spark(ms){var mx=Math.max.apply(null,ms.map(function(m){return +m.units||0}))||1;
  return '<span class="sp"'+tipAttr('Продано штук по місяцях',ms.map(function(m){return [cap(mName(m.month))+(m.isCurrent?' (неповний)':''),m.units==null?'—':num(m.units)+' шт',m.isCurrent?'var(--q1)':'var(--q2)']}))+'>'+ms.map(function(m){return '<i class="'+(m.isCurrent?'cur':'')+'" style="height:'+Math.round((+m.units||0)/mx*30)+'px"></i>'}).join('')+'</span>'}
function pageStock(){stLoad();if(!ST)return '<div class="card"><div class="mut">'+(STerr?'Не вдалося отримати дані про запаси. Оновіть сторінку за хвилину.':'Завантаження даних про запаси…')+'</div></div>';
  var M=ST.meta,T=ST.totals||{},O=M.order||{},tr=O.trend!=null?+O.trend:1,pm=O.paceMonth||'';
  var trS='×'+tr.toFixed(2).replace('.',','),pmN=pm?mName(pm):'минулий місяць';
  var soon=S.tab==='soon',td0=M.stockDay||'',lim=td0?(+td0.slice(0,4)+1)+td0.slice(4):'9999';
  function dsh(d){return !d?'—':d>=lim?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):d.slice(8,10)+'.'+d.slice(5,7)}
  function f2(v,n){return v==null?'<span class="mut">—</span>':(+v).toFixed(n==null?2:n).replace('.',',')}
  function nm(x){var out=+x.stock===0;return '<td><div class="pn"><b>'+esc(x.name||x.title||x.sku)+'</b>'+(out&&+x.sold90>0?'<span class="st bad">закінчився</span>':'')+(typeof tlPill==='function'?tlPill(x.tails):'')+'<div>'+esc([pinfo(x.sku).small,x.sku].filter(Boolean).join(' · '))+'</div></div></td>'}
  function pace(x){if(x.paceUnknown)return '<span class="mut">невідомий</span>';var pc=f2(x.paceNow!=null?x.paceNow:x.pace);if(x.paceUnreliable)pc='<span class="wm"'+tipAttr('Темп ненадійний',[['Днів у наявності за 30 днів',nn(x.paceInStockDays),'var(--q10)'],['Продано за 30 днів',nn(x.paceSold),'var(--q43)']],'Товар був у наявності менше 14 днів або продано менше 3 штук, тож темп може бути далеким від справжнього.')+'>'+pc+'<i></i></span>';return pc+(typeof tlBase==='function'?tlBase(x.paceBasisDays,30):'')}
  var paceTip=tipAttr('Поточний темп на день',[],'Продажі за останні 30 днів, поділені на дні, коли товар був у наявності за ці 30 днів.');
  var its=(ST.items||[]).slice(),h='<div class="note" style="margin:0 0 14px">Залишок на '+dmy(M.stockDay)+'. Продажі — усі канали разом.</div>',t;
  var qCl='<span class="qm"'+tipAttr('Розпродаж',[],'Рішення потребує вивчення й підтвердження.')+'>?</span>';
  if(S.tab==='surplus'){
    its=its.filter(function(x){return +x.surplusUnits>0});
    if(S.so==='val')its.sort(function(a,b){return (+b.surplusValuePln||0)-(+a.surplusValuePln||0)});else its.sort(function(a,b){return (b.monthsOfStock==null?1e9:+b.monthsOfStock)-(a.monthsOfStock==null?1e9:+a.monthsOfStock)});
    var noT=T.storageTariffPlnPerM3==null,allV=(T.value||{}).pln||0,suV=+T.surplusValuePln||0,pc=T.surplusShareOfStock!=null?Math.round(T.surplusShareOfStock*100):(allV?Math.round(suV/allV*100):0);
    var nAll=(ST.items||[]).length,nS=+T.surplusCount||its.length,nG=(ST.items||[]).filter(function(x){return x.surplusGrowing===true}).length;
    function donut(part,whole,colr,mid,sub){var R=70,r=48,C=2*Math.PI*((R+r)/2),f=whole?Math.min(1,part/whole):0;return '<svg viewBox="0 0 160 160" class="dn"><circle cx="80" cy="80" r="'+((R+r)/2)+'" fill="none" stroke="var(--q44)" stroke-width="'+(R-r)+'"/><circle cx="80" cy="80" r="'+((R+r)/2)+'" fill="none" stroke="'+colr+'" stroke-width="'+(R-r)+'" stroke-dasharray="'+(C*f).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 80 80)"/><text x="80" y="78" text-anchor="middle" class="dnv">'+mid+'</text><text x="80" y="98" text-anchor="middle" class="dns">'+sub+'</text></svg>'}
    h+='<div class="lead2">Надлишок — це те, що залишиться після 5 місяців торгівлі нинішнім темпом. <b>Це не весь залишок.</b></div>';
    h+='<div class="big3">'+
      '<div class="card bgc"><div class="kl">Гроші на складі</div><div class="bgr">'+donut(suV,allV,'var(--q10)',pc+' %','зайве')+'<div class="bgt"><div><span class="lg" style="background:var(--q10)"></span>Надлишок<b class="rd">'+num(suV)+(' '+CUR+'</b></div><div><span class="lg" style="background:var(--q44)"></span>Увесь склад<b>')+num(allV)+(' '+CUR+'</b></div></div></div></div>')+
      '<div class="card bgc"><div class="kl">Товари</div><div class="bgr">'+donut(nS,nAll,'var(--q13)',num(nS),'із '+num(nAll))+'<div class="bgt"><div><span class="lg" style="background:var(--q13)"></span>Товарів із надлишком<b>'+num(nS)+' із '+num(nAll)+'</b></div>'+(+T.surplusIncomingUnits>0?'<div class="inc">і ще їде<b class="grow">'+num(T.surplusIncomingUnits)+' шт</b></div><p>До '+num(nG)+' товарів, які вже в надлишку, їде поставка: надлишок зросте.</p>':'<p>До товарів у надлишку зараз нічого не їде.</p>')+'</div></div></div>'+
      '<div class="card bgc stg'+(noT?' wait':'')+'"><div class="kl">Зберігання надлишку за місяць</div>'+(noT?'<div class="bgw">чекаємо тариф складу від Антона</div><p>Щойно буде тариф за кубічний метр, тут з’явиться сума, яку ми щомісяця платимо за зберігання зайвого товару.</p>':'<div class="bgn">'+num(T.storageCostPerMonth)+(' '+CUR+'</div><div class="prl">оцінка</div><p>Об’єм надлишку × тариф складу ')+f2(T.storageTariffPlnPerM3,2)+(' '+CUR+' за м³ на місяць: оцінка за рахунками складу, точність ±15 %.</p>'))+'</div></div>';
    if(typeof surBars==='function')h+=surBars(its);
    t='<div class="tsw"><button class="chip'+(S.so!=='val'?' on':'')+'" data-set="so=end">Найповільніші</button><button class="chip'+(S.so==='val'?' on':'')+('" data-set="so=val">Найбільша сума</button></div><div class="tw"><table><tr><th>Товар</th><th>Залишок</th><th>Надлишок, '+CUR+'</th><th>Вистачить,<br>місяців</th><th>Зберігання,<br>'+CUR+'/міс</th></tr>');
    its.forEach(function(x){t+='<tr class="fr" data-pn="z:'+esc(x.sku)+'">'+nm(x)+'<td>'+num(x.stock)+' шт</td><td class="ord"><b>'+num(x.surplusValuePln)+'</b></td>'+
        '<td>'+(x.monthsOfStock==null?'<span class="mut">—</span>':f2(x.monthsOfStock,1))+'</td><td>'+(x.storageCostPerMonth!=null?num(x.storageCostPerMonth):'<span class="mut">—</span>')+'</td></tr>'});
    t+='</table></div>';
    h+=tbx('Де заморожені гроші|Гроші на складі|Товари','Що залишиться після 5 місяців продажів',t,'Суми за собівартістю.'+(noT?' Вартість зберігання з’явиться, щойно буде тариф складу.':' Зберігання є оцінкою.'));
    return h}
  if(!soon){
    h+='<div class="warn">Цифри пораховано за простою формулою. Вона не знає, що товар знято з виробництва, що планується реклама чи новий канал продажу. Остаточне замовлення складають у дії «Замовлення товару».</div>';
    var volTip=tipAttr('Об’єм замовлення',(O.containerLoads||[]).map(function(c){return ['Завезення '+dmy(c.date),f2(c.m3,1).replace(/<[^>]+>/g,'')+' м³','var(--q43)']}),'Штуки «Замовити з MOQ», помножені на об’єм упаковки однієї штуки. Контейнер '+f2(O.containerM3,1).replace(/<[^>]+>/g,'')+' м³ за розмірами коробок; вище довідково фактичні завезення за даними експедитора.'+(T.orderNoVolume?' Товарів без об’єму: '+num(T.orderNoVolume)+', у суму не ввійшли.':''));
    var tq=T.orderWithMoq!=null?T.orderWithMoq:T.orderByFormula,tv=T.orderVolumeM3WithMoq!=null?T.orderVolumeM3WithMoq:T.orderVolumeM3,tc=T.orderContainersWithMoq!=null?T.orderContainersWithMoq:T.orderContainers;
    function oq(x){return x.orderWithMoq!=null?+x.orderWithMoq:(+x.orderByFormula||0)}
    function zo(x){return x.paceUnknown&&x.zone!=='clearance'?'unk':x.zone||(oq(x)>0?'order':'enough')}
    var nOrd=its.filter(function(x){return zo(x)==='order'}).length,tD=+O.targetDays||152;
    h+='<div class="grid">'+kpi('Товарів замовити',num(nOrd),'','із '+num(its.length)+'; темп за останні 30 днів у наявності')+
      kpi('Замовити',tq!=null?num(tq)+' шт':'—','','усі товари разом, з урахуванням MOQ, без поправок людини')+
      kpi('Об’єм замовлення',tv!=null?'<span class="hq"'+volTip+'>'+f2(tv,1)+' м³</span>':'—','',tc!=null?'≈ '+f2(tc,2)+' контейнера':'')+'</div>';
    var ZO={order:0,unk:.5,enough:1,surplus:2,clearance:3},ZN={order:'Замовити',unk:'Темп невідомий',enough:'Запасу вистачає',surplus:'Запас понад 10 місяців',clearance:'Розпродаж'};
    its.sort(function(a,b){var d=ZO[zo(a)]-ZO[zo(b)];if(d)return d;d=oq(b)-oq(a);if(d)return d;var ea=a.endsOn||'9999',eb=b.endsOn||'9999';return ea<eb?-1:ea>eb?1:0});
    var OB=its.filter(function(x){return oq(x)>0&&zo(x)!=='clearance'}).sort(function(a,b){return oq(b)-oq(a)}),om=OB.length?oq(OB[0]):1;
    h+='<div class="card"><h3>Скільки замовити</h3>'+(OB.length?'<div class="hb">'+OB.map(function(x){var q=oq(x);return '<div class="hbr" data-pn="z:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(x.name||x.title||x.sku)+'</b></span><span class="hbt"><i style="width:'+(q/om*100).toFixed(1)+'%;background:var(--c-sales)"></i></span><span class="hbv"><b>'+num(q)+' шт</b></span></div>'}).join('')+'</div>':'<div class="mut">Зараз нічого замовляти не треба.</div>')+'</div>';
    t='<div class="tw"><table><tr><th>Товар</th><th>Залишок</th><th>У дорозі</th><th><span class="hq"'+paceTip+'>Темп<br>на день</span></th><th>Замовити</th><th>Об’єм, м³</th></tr>';
    var zn=null;its.forEach(function(x){var q=oq(x),o=q>0,z=zo(x),vol=x.orderVolumeM3WithMoq!=null?x.orderVolumeM3WithMoq:x.orderVolumeM3;if(z!==zn){zn=z;t+='<tr class="ch zn"><td colspan="6">'+ZN[z]+'</td></tr>'}
      t+='<tr class="fr'+(z==='surplus'||z==='clearance'?' gray':'')+'" data-pn="z:'+esc(x.sku)+'">'+nm(x)+'<td>'+num(x.stock)+' шт</td><td>'+(x.incomingUnits?num(x.incomingUnits)+' шт':'<span class="mut">—</span>')+'</td><td>'+pace(x)+'</td>'+
        '<td class="ord">'+(z==='clearance'?'<b class="mut">0</b>'+(x.clearanceUnconfirmed?qCl:''):o?'<b>'+num(q)+' шт</b>':'<b class="mut">0</b>')+'</td><td>'+(o&&vol!=null?f2(vol,1):'<span class="mut">—</span>')+'</td></tr>'});
    t+='<tr class="sum"><td>Разом</td><td></td><td></td><td></td><td>'+nn(tq)+' шт</td><td>'+f2(tv,1)+'</td></tr></table></div>';
    h+=tbx('Скільки замовити|Товарів замовити|Замовити|Об’єм замовлення','Усі товари',t,'Замовити: темп на день × '+tD+' днів мінус залишок і товар у дорозі, не менше за MOQ. Формула й MOQ відкриваються кліком по товару.');
    return h}
  var hasES=its.some(function(x){return x.endsSoon!=null});if(hasES)its=its.filter(function(x){return x.endsSoon===true});
  function dz(x){return x.daysAtZeroUntilSupply!=null?+x.daysAtZeroUntilSupply:(+x.daysWithoutStockAhead||0)}
  var arr0=O.arrivalIfOrderedToday||'';function urg(x){return x.noIncoming===true&&!!x.endsOn&&!!arr0&&x.endsOn<arr0}
  its.sort(function(a,b){var d=(urg(b)?1:0)-(urg(a)?1:0);if(!d&&!urg(a))d=dz(b)-dz(a);if(d)return d;var ea=a.endsOn||'9999',eb=b.endsOn||'9999';return ea<eb?-1:ea>eb?1:0});
  function zl(v){return v==null?'—':num(v)+(' '+CUR)}
  var mTip=tipAttr('Маржинальний збиток',[],'Маржа однієї штуки (продаж без ПДВ мінус собівартість за '+pmN+', без реклами й комісій) × поточний темп на день. За день — лише товари, яких уже немає на складі. До приходу — усі товари зі списку, помножено на дні на нулі.');
  if(typeof soonLine==='function')h+=soonLine(its,M.stockDay,arr0,T);
  t='<div class="tw"><table><tr><th>Товар</th><th>Залишок</th><th>Закінчиться</th><th>Приїде</th><th>Днів<br>без товару</th></tr>';
  its.forEach(function(x){var out=+x.stock===0,dw=dz(x);
    t+='<tr class="fr" data-pn="z:'+esc(x.sku)+'">'+nm(x)+'<td>'+num(x.stock)+' шт</td>'+
      '<td>'+(out?'вже немає':x.endsOn?dsh(x.endsOn):'<span class="mut">—</span>')+'</td>'+
      '<td>'+(x.nextArrivalDate?dsh(x.nextArrivalDate)+'<div class="sm">'+nn(x.nextArrivalUnits)+' шт</div>':x.noIncoming===true?'<span class="st bad" style="margin-left:0">приходу немає</span>':'<span class="mut">—</span>')+'</td>'+
      '<td class="ord"'+(x.lostMarginUntilArrival!=null?tipAttr('Збиток до приходу',[['Маржа однієї штуки',zl(x.marginPerUnit),'var(--q43)'],['Збиток за день',zl(x.lostMarginPerDay),'var(--q10)'],['Збиток до приходу',zl(x.lostMarginUntilArrival),'var(--q10)']]):'')+'>'+(+dw>0?'<b class="badn">'+num(dw)+'</b>':'<span class="mut">0</span>')+'</td></tr>'});
  t+='</table></div>';
  if(typeof soonPat==='function')h+=soonPat();
  h+=tbx('Скільки днів не буде товару','Закінчиться раніше, ніж приїде',t,'Якщо поставки з товаром немає, рахуємо до '+(arr0?dsh(arr0):'дати можливого замовлення')+': тоді приїхало б замовлене сьогодні.');
  return h}

var FN=null,FNbusy=0,FNerr=0;
function fnLoad(){if(FN||FNbusy||!window.__tabloFunnel)return;FNbusy=1;FNerr=0;window.__tabloFunnel().then(function(b){FN=b;FNbusy=0;render()}).catch(function(){FNbusy=0;FNerr=1;render()})}
function fnPeriods(){if(!FN)return [];var o=[],w=(FN.weeks||[])[0],ms=FN.months||[];if(w)o.push(['w','Минулий тиждень',w]);ms.forEach(function(m,i){if(i<2)o.push(['m'+i,i?'Минулий місяць':'Цей місяць',m])});(FN.ranges||[]).forEach(function(r){var k=r.period_type==='3m'?'3 місяці':r.period_type==='6m'?'6 місяців':null;if(k)o.push([r.period_type,k,r])});return o}
function fnSide(){var p=fnPeriods();if(!p.length)return '';return '<div class="sctl"><div class="g one">'+p.map(function(x){return '<button class="chip'+(S.fp===x[0]?' on':'')+'" data-set="fp='+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div>'}
var PAY_UA={'Cash on Delivery (COD)':'Оплата при отриманні','Shopify Payments':'Оплата онлайн (картка, BLIK)','manual':'Внесено вручну'};
var SRC_UA={meta:'Meta',tiktok:'TikTok',other:'Решта'};
function p1(x){return x==null?'—':nf(x,1)+' %'}
var FCOL=['var(--q2)','var(--q39)','var(--q4)','var(--q38)','var(--q24)','var(--q24)','var(--q37)'];
/* крок воронки має один колір у всіх воронках (критик 12.12) */
var FSTEP=[[/зайшл|візит|сеанс/i,'var(--q2)'],[/перегля|товар/i,'var(--q39)'],[/кошик/i,'var(--q4)'],[/оформл/i,'var(--q38)'],[/доставк/i,'var(--q24)'],[/оплат/i,'var(--q45)'],[/купил|покуп/i,'var(--q37)']];
function fnCol(n,i){n=String(n||'');for(var k=0;k<FSTEP.length;k++)if(FSTEP[k][0].test(n))return FSTEP[k][1];return FCOL[i%FCOL.length]}
function fnDiagram(steps,small){var u0=+steps[0].users||0;if(!u0)return '<div class="mut">Заходів за період не було.</div>';
  var w=steps.map(function(st){return Math.max(14,Math.sqrt((+st.users||0)/u0)*100)}),h='<div class="fd'+(small?' cmp':'')+'">';
  steps.forEach(function(st,i){var a=w[i],b=i<steps.length-1?w[i+1]:w[i],c=fnCol(st.step_name,i),db=st.source==='замовлення в базі';
    h+='<div class="frw"><div class="fs"><div class="ftz" style="background:'+c+';clip-path:polygon('+(50-a/2).toFixed(1)+'% 0,'+(50+a/2).toFixed(1)+'% 0,'+(50+b/2).toFixed(1)+'% 100%,'+(50-b/2).toFixed(1)+'% 100%)"></div><b>'+num(st.users)+'</b></div>'+
      '<div class="fx"><div class="fnm"><i style="background:'+c+'"></i>'+esc(st.step_name)+(db?' <span class="fsrcl">замовлення в базі</span>':'')+'</div><div class="fp">'+(db?'<span style="color:'+c+'">'+p1(st.pct_of_first_step)+'</span> від усіх, хто зайшов'+(st.ga4_users!=null&&!small?' · Google бачив '+num(st.ga4_users):''):i?'<span style="color:'+c+'">'+p1(st.pct_of_prev_step)+'</span> від попереднього кроку'+(small?'':' · '+p1(st.pct_of_first_step)+' від усіх, хто зайшов'):(small?'початок шляху':'усі, хто зайшов на сайт'))+'</div></div></div>'});
  return h+'</div>'}
var EU_UA={'Poland':CFG.home.nom,'Czechia':'Чехія','Germany':'Німеччина','United Kingdom':'Велика Британія','Ireland':'Ірландія','Sweden':'Швеція','Spain':'Іспанія','France':'Франція','Cyprus':'Кіпр','Slovakia':'Словаччина','Hungary':'Угорщина','Austria':'Австрія','Netherlands':'Нідерланди','Norway':'Норвегія','Italy':'Італія','Romania':'Румунія','Lithuania':'Литва','Belgium':'Бельгія','Switzerland':'Швейцарія','Denmark':'Данія','Finland':'Фінляндія','Latvia':'Латвія','Estonia':'Естонія','Bulgaria':'Болгарія','Portugal':'Португалія','Greece':'Греція','Croatia':'Хорватія','Serbia':'Сербія','Slovenia':'Словенія','Belarus':'Білорусь','Albania':'Албанія','Moldova':'Молдова','Luxembourg':'Люксембург','Iceland':'Ісландія','Malta':'Мальта','Bosnia & Herzegovina':'Боснія і Герцеговина','North Macedonia':'Північна Македонія','Montenegro':'Чорногорія','Türkiye':'Туреччина','Turkey':'Туреччина','Russia':'Росія','Kosovo':'Косово','Georgia':'Грузія'};
var MKT='<div class="mkt"><b>Ринок: Європа.</b> Усі показники — лише по Європі (без України, Росії, Білорусі).</div>';
function fnFind(p){if(!FN)return null;var R=FN.ranges||[];if(p==='q3')return R.filter(function(r){return r.period_type==='3m'})[0]||null;if(p==='y')return R.filter(function(r){return r.period_type==='year'||r.period_type==='12m'})[0]||null;
  return (FN.months||[]).filter(function(m){return String(m.period_start||'').slice(0,7)===p&&(m.is_complete!==false||p===curM())})[0]||null}
function pickP(key,find){if(find(S[key]))return;var c=shownM().slice().reverse().concat(['q3','y']);for(var i=0;i<c.length;i++)if(find(c[i])){S[key]=c[i];return}}
