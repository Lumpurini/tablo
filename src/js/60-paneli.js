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
    if(ser.length>6){var rest=ser.slice(5);ser=ser.slice(0,5).concat([{name:'Інші',color:'var(--q41)',values:bk.b.map(function(_,j){return rest.reduce(function(s,x){return s+x.values[j]},0)})}])}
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
      row('Доставка',a.delivery_known_pln==null?null:+a.delivery_known_pln,b&&b.delivery_known_pln!=null?+b.delivery_known_pln:null,function(v){return v==null?'немає даних':zl(v)},1)+row('Доставка від продажу',sa||0,shr(b)||0,function(v){return v?pct(v):'немає даних'},1)+'</tbody></table>'+
      '<div class="note" style="margin-top:10px">Доставка: '+euKnown(+a.delivery_known_orders,+a.orders).replace('доставка ','')+'.'+(sa!=null&&sa*100>thr?' Частка доставки вища за поріг '+nf(thr,0)+' %.':'')+'</div></div>';
    var ch=(B.channels||[]).filter(function(x){return x.cc===cc&&+x.orders>0}).sort(function(x,y){return (+y.sales_net_pln||0)-(+x.sales_net_pln||0)}),mx=ch.length?Math.max(+ch[0].sales_net_pln||0,1):1;
    if(ch.length)h+='<div style="height:16px"></div><div class="card"><h3>Канали продажу</h3><div class="socp">'+ch.map(function(x){return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(x.channel_name||chName(x.channel))+'</span><b>'+zl(x.sales_net_pln)+' <span class="mut" style="font-weight:400">· '+num(x.orders)+' зам.</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,(+x.sales_net_pln||0)/mx*100).toFixed(1)+'%;background:'+(CH_COLOR[x.channel]||'#5fa8a0')+'"></i></span></div>'}).join('')+'</div></div>';
    var pm={};(B.products||[]).forEach(function(x){if(x.cc!==cc||!x.sku)return;var o=pm[x.sku]||(pm[x.sku]={sku:x.sku,name:x.product_name||x.sku,sales:0,units:0});o.sales+=+x.sales_net_pln||0;o.units+=+x.units||0});
    var P=Object.keys(pm).map(function(k){return pm[k]}).sort(function(x,y){return y.sales-x.sales}).slice(0,10),pmx=P.length?Math.max(P[0].sales,1):1;
    if(P.length)h+='<div style="height:16px"></div><div class="card"><h3>Товари</h3><div class="desc">Перші 10 за продажами в цій країні</div><div class="socp">'+P.map(function(o){return '<div class="kb" data-go="card=p:'+esc(o.sku)+'"><div class="kbh"><span class="kbl">'+pnL(o.sku)+'</span><b>'+zl(o.sales)+(o.units?' <span class="mut" style="font-weight:400">· '+num(o.units)+' шт</span>':'')+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,o.sales/pmx*100).toFixed(1)+'%;background:#5fa8a0"></i></span></div>'}).join('')+'</div></div>';
    return h}
  /* Заробіток: розбір одного каналу (куди йдуть 100 zł продажу, порівняння, товари) */
  function ueBody(nm){if(!UE)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    var p=S.ue,ms=ueMonths(p),pm=p==='q3'?shownM().map(function(m){return addM(m,-3)}):p==='y'?null:[prevOf(p)],L={an:isP(p)?(p==='q3'?'3 місяці':'Рік'):cap(mName(p)),bn:p==='q3'?'Попередні':p==='y'?'':cap(mName(prevOf(p)))};
    var fc=function(x){return chName(x.channel_name)===chName(nm)},CH=(UE.channels||[]).filter(fc),RW=(UE.rows||[]).filter(fc),a=ueAgg(CH,ms).all||{},b=pm?ueAgg(CH,pm).all||null:null;
    var after=function(o){var v=ue100(o);return v==null||!o.sale_net_pln?null:v-100*(o.ads_pln||0)/o.sale_net_pln};
    function row(l,x,y,f,neu){var d=b&&y>0&&x!=null?delta(x,y):'';if(neu)d=d.replace(/pill (up|down)/,'pill na');return '<tr><td>'+l+'</td><td class="r"><b>'+f(x)+'</b></td>'+(b?'<td class="r mut">'+f(y)+'</td><td class="r">'+d+'</td>':'')+'</tr>'}
    var h='<div class="card"><h3>Підсумок</h3><table class="pnt"><thead><tr><th></th><th class="r">'+esc(L.an)+'</th>'+(b?'<th class="r">'+esc(L.bn)+'</th><th></th>':'')+'</tr></thead><tbody>'+
      row('Продаж без ПДВ',a.sale_net_pln||0,b&&b.sale_net_pln,zl)+row('Заробіток з продажу',a.earn_pln||0,b&&b.earn_pln,zl)+row(('Зі 100 '+CUR+' лишається'),ue100(a),b&&ue100(b),zl100)+row('Реклама каналу',a.ads_pln||0,b&&b.ads_pln,zl,1)+row(('Зі 100 '+CUR+' після реклами'),after(a),b&&after(b),zl100)+row('Штук',a.units||0,b&&b.units,num)+'</tbody></table></div>';
    var full={};RW.filter(ueIn(ms)).forEach(function(x){if(!(+x.units_full>=+x.units)||!(+x.units>0))return;ueAdd(full,x,UEK)});full.del_net=(full.delivery_pln||0)-(full.delivery_paid_pln||0);full.ret_net=-(full.return_adjust_pln||0);
    var parts=[['Собівартість','cost_pln','#b0a195'],['Комісія','commission_pln','#d9a441'],['Промо','promo_pln','#d9709b'],['Доставка за наш рахунок','del_net','#d9534a'],['Обробка на складі','handling_pln','#9a6f9e'],['Комісія оплати','payment_fee_pln','#5fa8a0'],['Повернення','ret_net','#7d8590'],['Лишається','earn_pln','#7fa650']];
    if(full.sale_net_pln>0){var mx=Math.max.apply(null,parts.map(function(pp){return Math.abs(+full[pp[1]]||0)}).concat([1]));
      h+=('<div style="height:16px"></div><div class="card"><h3>Куди йдуть 100 '+CUR+' продажу</h3><div class="desc">Лише замовлення, де відомі всі витрати</div><div class="socp">')+parts.map(function(pp){var v=+full[pp[1]]||0;return '<div class="kb"><div class="kbh"><span class="kbl">'+pp[0]+'</span><b>'+nf(100*v/full.sale_net_pln,1)+(' '+CUR+' <span class="mut" style="font-weight:400">· ')+zl(v)+'</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.abs(v)/mx*100).toFixed(1)+'%;background:'+pp[2]+'"></i></span></div>'}).join('')+'</div></div>'}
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
    var h='<div class="card"><div class="mut">'+esc([pinfo(x.sku).small,x.sku].filter(Boolean).join(' · '))+'</div><div class="opg">'+
      f('Залишок на складі',num(x.stock)+' шт',x.value&&x.value.pln?num(x.value.pln)+(' '+CUR+' за собівартістю'):'')+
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
        (x.lostMarginPerDay!=null?f('Втрачаємо за день',num(x.lostMarginPerDay)+(' '+CUR),'маржа, оцінка'):'')+(x.lostMarginUntilArrival!=null?f('Втратимо до приходу',num(x.lostMarginUntilArrival)+(' '+CUR),'маржа, оцінка'):'')+'</div>'+
        (x.marginPerUnit!=null?'<div class="note" style="margin-top:12px">Маржа однієї штуки '+num(x.marginPerUnit)+(' '+CUR+' (продаж без ПДВ мінус собівартість, без реклами й комісій) × темп на день.</div>'):'')+'</div>'}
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
      h+='<div style="height:16px"></div><div class="card"><h3>Надлишок</h3><div class="desc">Те, що залишиться після 5 місяців торгівлі нинішнім темпом</div><div class="opg">'+f('Зайвих штук',num(x.surplusUnits)+' шт',x.surplusGrowing?'і ще їде '+num(inc)+' шт: надлишок зросте':'')+f('Надлишок за собівартістю',num(x.surplusValuePln)+(' '+CUR))+
        f('Запасу на',x.monthsOfStock==null?'—':nf(+x.monthsOfStock,1)+' міс.')+(x.storageCostPerMonth!=null&&+x.storageCostPerMonth>0?f('Зберігання за місяць',num(x.storageCostPerMonth)+(' '+CUR),'оцінка'):'')+'</div>'+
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
    if(O.length)h+='<div style="height:16px"></div><div class="card"><h3>Посилки Shopify з цим товаром</h3><div class="tw"><table class="pnt"><thead><tr><th>Дата</th><th>Країна</th><th class="r">Рахунок складу</th><th class="r">Тариф</th><th class="r">Різниця</th></tr></thead><tbody>'+O.map(dpRow.bind(null,0)).join('')+'</tbody></table></div></div>';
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
      var t=('100 '+CUR+' · ')+n.textContent.trim(),x=L.lastElementChild.querySelector('b');c.setAttribute('data-pn',put(t,'<div class="card"><div class="u100"><div class="u1">'+c.innerHTML+'</div></div></div>'));c.classList.add('pnk');m.outerHTML='<span>лишається <b>'+x.innerHTML+'</b></span>';L.remove()});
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
  function draw(){var e=box();/* панелі закритого розділу живуть лише в ньому, навіть якщо їх відкривають посиланням */if(PN&&(/^t:nfin/.test(PN)||/^n:/.test(PN)&&(S.tab!=='nfin'||S.card))){PN=null;FULL=false}HIST=HIST.filter(function(h){return S.tab==='nfin'||!/^(n:|t:nfin)/.test(h[0]||'')});document.body.classList.toggle('pnopen',!!PN);e.classList.toggle('on',!!PN);e.classList.toggle('full',!!PN&&FULL);if(!PN){if(e.querySelector('.nfx'))e.innerHTML='';return}
    var ty=PN.charAt(0),id=PN.slice(2),t='',body='';
    try{if(ty==='k'){t=KT[+id][1];body=kpiBody(+id)}
      else if(ty==='a'){t=esc(id.slice(id.indexOf('|')+1));body=aqBody(id)}
      else if(ty==='t'){var tt=TABS.filter(function(x){return x[0]===id})[0],kt=S.tab,kc2=S.card,kg=GX,mpk=GBAR[kt]?PK():'';t=esc(tt?(tt[5]&&!/:$/.test(tt[5])?tt[5]+' · ':'')+tt[1]:({adal:'Реклама: де горить',thr:'Тест порогу',deu:'Доставка в Європу'})[id]||'Деталі');S.tab=id;S.card=null;
        try{var pf=(window.__tabloPages||{})[id],pb=pf?pf():'';body=(GBAR[id]&&PK()!==mpk?gBar():'')+pb}finally{S.tab=kt;S.card=kc2;GX=kg}}
      else if(ty==='u'){t=esc(chName(id));body=ueBody(id)}
      else if(ty==='y'){t=esc(id);body=YC[S.tab+'|'+id]||(PNB.hasOwnProperty(id)?PNB[id]:'')||'<div class="card"><div class="mut">Дані ще завантажуються.</div></div>'}
      else if(ty==='n'){t=nfTitle(id);body=nfBody(id)}
      else if(ty==='j'){t=ctTitle(id);body=ctBody(id)}
      else if(ty==='w'){t=mpTitle(id);body=mpBody(id)}
      else if(ty==='m'){t=prTitle(id);body=prBody(id)}
      else if(ty==='z'){var zi=(typeof ST!=='undefined'&&ST?ST.items||[]:[]).filter(function(i){return i.sku===id})[0];t=esc(zi?(zi.name||zi.title||zi.sku):id);body=stBody(id)}
      else if(ty==='f'){var fr=(typeof DT!=='undefined'&&DT?(DT.forecast||{}).rows||[]:[]).filter(function(r){return r.sku===id})[0],fn=pname(id);t=esc(fn&&fn!==id?fn:(fr&&fr.name)||id)+' · доставка';body=dfBody(id)}
      else if(ty==='d'){t='Посилки Shopify';body=dpBody()}
      else if(ty==='o'){var oi=orItems().filter(function(x){return x.sku===id})[0];t=esc(oi?(oi.name||oi.sku):id);body=orCard(id)}
      else if(ty==='e'){var eB=EUD[euPer()],eC=eB&&!eB.err?euC(eB).filter(function(c){return c.cc===id})[0]:null;t=esc(eC?eC._n:id);body=euBody(id)}
      else if(ty==='x'){var sx=SEC[+id];if(!sx||sx.t!==PNT)sx=SEC.filter(function(z){return z.t===PNT})[0];if(!sx){PN=null;e.classList.remove('on','full');document.body.classList.remove('pnopen');return}t=esc(sx.t);body=sx.h}
      else{t=ty==='s'?esc(chName(id)):ty==='c'?esc(id.split('@')[0]):esc(pname(id));var kc=S.card;S.card=PN;try{body=ty==='s'?cardSource(id):ty==='c'?cardCreative(id):ty==='q'?cardProductNow(id):cardProduct(id)}finally{S.card=kc}}}catch(x){body='<div class="card"><div class="mut">Не вдалося показати деталі.</div></div>'}
    var sc=(e.querySelector('.pnlb')||{}).scrollTop||0;
    e.innerHTML='<div class="pnlh"><button type="button" data-pn="close" title="Сховати панель" aria-label="Сховати панель"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M11 9l3 3-3 3"/></svg></button><button type="button" data-pn="full" title="'+(FULL?'Повернути збоку':'Розгорнути на всю сторінку')+'" aria-label="'+(FULL?'Повернути збоку':'Розгорнути на всю сторінку')+'"><svg viewBox="0 0 24 24">'+(FULL?'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>':'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')+'</svg></button>'+(HIST.length?'<button type="button" data-pn="back" title="Назад" aria-label="Назад"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>':'')+'<b>'+t+'</b>'+'</div><div class="pnlb">'+body+'</div>';
    e.querySelector('.pnlb').scrollTop=sc;try{window.__tabloPass()}catch(x){}}
  function mark(){if(S.card)return;
    if(S.tab==='adsm'||S.tab==='free'){var gg=S.tab==='adsm'?'adv':'free';Array.prototype.forEach.call(document.querySelectorAll('#app .aqr'),function(c){if(c.hasAttribute('data-go'))return;var nb=c.querySelector('.aqn b');if(!nb)return;c.setAttribute('data-pn','a:'+gg+'|'+nb.textContent.trim());c.classList.add('go')});return}
    if(S.tab==='europe'){var eb=EUD[euPer()];if(!eb||eb.err)return;var EC=euC(eb);Array.prototype.forEach.call(document.querySelectorAll('#app .card'),function(c){var h3=c.querySelector('h3');if(!h3||h3.textContent.trim()!=='Країни')return;
        Array.prototype.forEach.call(c.querySelectorAll('.socp>.kb'),function(k,i){if(EC[i]){k.setAttribute('data-pn','e:'+EC[i].cc);k.classList.add('pnk')}})});return}
    if(S.tab==='goods'||S.tab==='abc'){Array.prototype.forEach.call(document.querySelectorAll('#app .card'),function(c){var h3=c.querySelector('h3');if(!h3||h3.textContent.indexOf(('Скільки лишається зі 100 '+CUR+' продажу'))<0)return;
        Array.prototype.forEach.call(c.querySelectorAll('.socp>div[style*="grid"]'),function(k){var nm=k.firstElementChild&&k.firstElementChild.firstChild;if(nm&&nm.nodeType===3&&nm.nodeValue.trim()){k.setAttribute('data-pn','u:'+nm.nodeValue.trim());k.classList.add('pnk')}})});return}
    if(S.tab==='stock'||S.tab==='soon'||S.tab==='surplus'){if(typeof ST==='undefined'||!ST)return;var SK={};(ST.items||[]).forEach(function(i){SK[i.sku]=1});
      Array.prototype.forEach.call(document.querySelectorAll('#app .tw tr.fr'),function(r){var d=r.querySelector('.pn>div');if(!d)return;var a=d.textContent.split(' · '),k=a[a.length-1].trim();if(SK[k]){r.setAttribute('data-pn','z:'+k);r.classList.add('pnr')}});return}
    if(S.tab==='deliv'){if(typeof DT==='undefined'||!DT)return;var dc=document.querySelector('#app .grid.rks>.card');if(dc&&((DT.check||{}).orders||[]).length){dc.setAttribute('data-pn','d:all');dc.classList.add('pnc')}
      Array.prototype.forEach.call(document.querySelectorAll('#app .kb[data-dfs]'),function(k){k.setAttribute('data-pn','f:'+k.getAttribute('data-dfs'));k.classList.add('pnk')});return}
    if(S.tab!=='sales')return;Array.prototype.forEach.call(document.querySelectorAll('#app .grid.rks>.card'),function(c,i){if(i<3){c.setAttribute('data-pn','k:'+i);c.classList.add('pnc')}})}
  function dataPage(){return !S.card&&['sal','acq','tov','unit','dlv','eur','alr','nfn'].indexOf(secOf())>=0&&['order','whatif','thr'].indexOf(S.tab)<0}
  var R1=render;render=function(){var r=R1.apply(this,arguments);try{if(PN&&(S.card||S.tab!==TAB0||!(dataPage()||(S.tab==='order'&&PN.charAt(0)==='o'&&OR)||((S.tab==='ctest'||S.tab==='cnova')&&PN.charAt(0)==='j'&&CT)||(S.tab==='prices'&&PN.charAt(0)==='m')))){PN=null;HIST=[];FULL=false}TAB0=S.tab;mark();if(dataPage())strip();draw()}catch(e){}return r};
  document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
    var b=t.closest('[data-pn]');
    if(b){var v=b.getAttribute('data-pn');e.stopPropagation();e.preventDefault();if(v==='close'){PN=null;FULL=false;HIST=[]}else if(v==='back'){var hb=HIST.pop();PN=hb[0];PNT=hb[1]}else if(v==='full')FULL=!FULL;else{if(v==='o:')return;if(PN===v&&!b.closest('#pnl')){PN=null;FULL=false;HIST=[]}else if(PN!==v){if(PN&&b.closest('.pnlb')&&/^[yzwn]:/.test(v))HIST.push([PN,PNT]);else HIST=[];if(v==='w:all'){FULL=true;setTimeout(function(){try{twMark()}catch(x){}},500)}PN=v;PNT=v.charAt(0)==='x'?(SEC[+v.slice(2)]||{}).t||'':'';var o=el&&el.querySelector('.pnlb');if(o)o.scrollTop=0}}draw();return}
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
