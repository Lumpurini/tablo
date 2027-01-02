/* ---------- Тривоги: список того, що спрацювало сьогодні ---------- */
var ALRULES=[['Товар закінчується','залишку не вистачить до наступного приходу або товару вже немає'],['Товар лежить','залишку більше ніж на 300 днів продажу'],['Реклама без продажів','оголошення чи пропозиція витратили гроші й не дали жодного продажу за вікно каналу'],['Дорога доставка в Європу','доставка з\'їдає більше порогу від продажу в країні за 3 місяці'],['Товар падає','заробіток з продажу за останній закритий місяць менший за половину від позаминулого']];
function alrList(){var L=[];
  if(ST&&ST.items){ST.items.filter(function(i){return i.endsSoon&&(+i.sold30>0||+i.sold90>0)}).forEach(function(i){var z=!(+i.stock>0);
      L.push({sev:z?2:1,money:0,t:(i.name||i.title||i.sku)+': '+(z?'товару немає':'закінчується'),x:z?'залишок 0 шт'+(i.noIncoming?', приходу не заплановано':', чекаємо прихід'):'залишок '+num(i.stock)+' шт, вистачить приблизно до '+dm(i.endsOn30||i.endsOn),v:num(i.stock)+' шт',vs:'залишок',go:'tab=soon',g:'Товар',ty:'end'})});
    var T=ST.totals||{};if(+T.surplusCount>0)L.push({sev:1,money:+T.surplusValuePln||0,t:'Товар лежить: '+num(T.surplusCount)+' товарів',x:'запасу більше ніж на 300 днів продажу',v:zl(T.surplusValuePln),vs:'у запасі',go:'tab=surplus',g:'Товар',ty:'sur',n:+T.surplusCount})}
  if(AL&&AL.channels)AL.channels.forEach(function(c){var t=c.totals||{};if(!(+t.burned_pln>0))return;
    L.push({sev:c.color==='red'?2:1,money:+t.burned_pln,t:'Реклама '+c.channel+': витрати без продажів',x:nf(t.burned_pct||0,0)+' % витрат каналу за '+alWin(c),v:zl(t.burned_pln),vs:'спалено',go:'tab=adal',g:'Залучення покупців',ty:'ad'})});
  var E=EUD.q3;if(E&&!E.err){var thr=+(E.meta||{}).delivery_share_pct||30;(E.countries||[]).forEach(function(c){if(c.cc===CFG.home.code||c.cc==='RU'||c.cc==='BY')return;var s=euShare(c);if(s==null||s*100<=thr)return;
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
