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
  h+='<div class="thrm">'+rk('Заробіток після доставки на 100 польських сеансів','gp_per_100_sessions',zl,'var(--q37)','сеанси польські, без України й входу на «/»'+(wait?'':' · тест: '+num(A.sessions_pl)+' сеансів, '+num(A.orders)+' зам.')+' · база: '+num(B.sessions_pl)+' сеансів, '+num(B.orders)+' зам.')+'</div>';
  h+='<div class="grid rks g3">'+rk('Конверсія: сеанси → замовлення','conv_pct',pc,'var(--q2)',A.conv_checkout_pct!=null?'оформлення → замовлення: тест '+pc(A.conv_checkout_pct)+', база '+pc(B.conv_checkout_pct):'')+rk('Середній чек','avg_check_pln',zl,'var(--q4)','з ПДВ, як рахує поріг Shopify')+rk('Кошики від '+thr+(' '+CUR),'carts_300_share',pc,'var(--q24)','частка замовлень')+'</div>';
  // доставка: заплатили покупці / коштувала нам / покриття
  function dparts(X){var n=+X.orders||0,fo=+X.fact_orders||0,f=X.delivery_cost_fact_pln==null?0:+X.delivery_cost_fact_pln,e=+X.delivery_cost_est_pln||0;
    if(!fo||X.delivery_cost_fact_pln==null)return {f:0,e:e,fo:0,n:n};if(fo>=n)return {f:f,e:0,fo:fo,n:n};
    var er=X.delivery_cost_est_rest_pln!=null?+X.delivery_cost_est_rest_pln:e*(1-fo/n);return {f:f,e:er,fo:fo,n:n}}
  var DA=dparts(A),DB=dparts(B),dmx=Math.max(+A.delivery_paid_pln||0,+B.delivery_paid_pln||0,DA.f+DA.e,DB.f+DB.e)||1;
  function dcol(X,D,nm,prev){var cost=D.f+D.e,cov=cost>0?(+X.delivery_paid_pln||0)/cost*100:null,c1=prev?'var(--c-prev)':'var(--q24)';
    var lab='Коштувала нам'+(D.fo===0?' <span class="pill na">оцінка</span>':D.fo<D.n?' <span class="pill na">част. оцінка</span>':'');
    var cb='<div class="kb"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+zl(cost)+'</b></div><span class="kbt thrs">'+(D.f?'<i style="width:'+(D.f/dmx*100).toFixed(1)+'%;background:'+c1+'"></i>':'')+(D.e?'<i class="est" style="width:'+Math.max(1.5,D.e/dmx*100).toFixed(1)+'%;background:'+c1+'"></i>':'')+'</span></div>';
    return '<div class="thrd"><div class="thrt">'+nm+'</div><div class="kbs">'+thrBar('Заплатили покупці',X.delivery_paid_pln,dmx,prev?'var(--c-prev)':'var(--q2)','',zl(+X.delivery_paid_pln||0))+cb+
      thrBar('Покриття',X.delivery_cover_pct!=null?+X.delivery_cover_pct:cov,100,prev?'var(--c-prev)':'var(--q37)','',pc(X.delivery_cover_pct!=null?+X.delivery_cover_pct:cov))+'</div>'+
      '<div class="ks">'+(D.fo===0?'за тарифом, фактури Spilnodiia ще немає'+(+X.no_cost_orders?'; без даних про доставку: '+num(X.no_cost_orders)+' зам.':''):D.fo>=D.n?'за фактурою Spilnodiia':'факт за фактурою Spilnodiia для '+num(D.fo)+' із '+num(D.n)+' зам., решта за тарифом (смугасте)')+'</div></div>'}
  h+='<div class="row">'+card('Доставка','Скільки заплатили покупці і скільки доставка коштувала нам, без ПДВ','<div class="thrdw">'+(wait?'':dcol(A,DA,'Тест'))+dcol(B,DB,'База',1)+'</div>');
  // розподіл кошиків біля порогу
  var bn=THR.bins||[],bc='<div class="mut">Замовлень у цьому діапазоні ще немає.</div>';
  if(bn.length){var W=640;bc=bars({w:W,h:260,stacked:false,fmt:num,cats:bn.map(function(b){return num(b.from)}),series:[{name:'База',color:'var(--c-prev)',values:bn.map(function(b){return +b.base||0})}].concat(wait?[]:[{name:'Тест',color:'var(--q2)',values:bn.map(function(b){return +b.test||0})}])});
    var k=bn.filter(function(b){return +b.to<=thr}).length;if(k>0&&k<bn.length){var x=(60+(W-68)/bn.length*k).toFixed(1);bc=bc.replace('</svg>','<line x1="'+x+'" x2="'+x+'" y1="14" y2="226" stroke="var(--q10)" stroke-width="2" stroke-dasharray="5 4"/><text x="'+(+x+6)+'" y="26" fill="var(--q10)" style="font-weight:600">поріг '+thr+(' '+CUR+'</text></svg>'))}}
  h+=card('Кошики біля порогу','Кількість замовлень за сумою товарів з ПДВ: від '+num(M.bin_from||200)+' до '+num(M.bin_to||400)+(' '+CUR+', крок ')+num(M.bin_step||25)+(' '+CUR)+(THR.bins_out?' · поза межами: менше '+num(M.bin_from||200)+' — '+thrOut('below')+', більше '+num(M.bin_to||400)+' — '+thrOut('above'):''),bc)+'</div>';
  // по тижнях
  var wk=THR.weeks||[];if(wk.length)h+='<div style="height:16px"></div>'+card('По тижнях: заробіток після доставки на 100 сеансів','База проти тесту, тиждень до тижня',ueLines(wk.map(function(w){return 'Тиждень '+w.week}),[{name:'База',color:'var(--c-prev)',values:wk.map(function(w){return w.base==null?null:+w.base})},].concat(wait?[]:[{name:'Тест',color:'var(--q37)',values:wk.map(function(w){return w.test==null?null:+w.test})}]),{w:window.innerWidth<820?640:1200,h:260}));

  return h}

/* Доставка (у розробці) + посилання на тест порогу, якого немає в меню */
function dtSpan(meta){var m=String((meta.site_charges||{}).months||'').split(' .. ');return m.length===2?' · '+mName(m[0].slice(0,7))+' – '+mName(m[1].slice(0,7)):''}
function dtFrom(meta){var v=(meta.versions||[]).map(function(x){return x.valid_from}).filter(Boolean).sort();return v.length?dmy(v[v.length-1]):'23.11.2026'}
function dtNote(t){return String(t).replace(/tariff_later\s*=\s*так:\s*/,'').replace(/tariff_later:\s*/,'').replace(/\s*\(dhl_is_estimate\)/,'')}
function pageDeliv2(){return pageSoon()+('<div style="height:16px"></div><button class="card thrl" data-go="tab=thr"><span>Тест порогу 300 '+CUR+'</span><span class="mut">безкоштовна доставка від 300 '+CUR+', сайт, '+CFG.home.nom+' · 09.12 – 05.01 →</span></button>')}

