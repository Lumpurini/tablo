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
  var h=back+'<div style="margin:4px 0 14px"><h1 style="font-size:24px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">'+esc(crName(c))+(c.platform?'<span class="crpl">'+esc(c.platform)+'</span>':'')+stPill(c.status)+(A.stateUa?'<span class="pill na">'+esc(A.stateUa)+'</span>':'')+'</h1><div class="sub">'+esc(pnT(c.sku,c.product)||'товар не визначено')+' · '+esc(c.platform)+' · покази '+dmy(c.firstDay)+' – '+dmy(c.lastDay)+(c.price&&c.price[S.cur]!=null?' · ціна '+mv(c.price)+' з ПДВ':'')+'</div></div>';
  h+=gBar();
  h+='<div class="grid rks g3">'+crTile('Витрачено',P.spend,T.spend,'var(--q10)','замовлень: '+nn(P.orders)+' за період · '+nn(T.orders)+' із запуску')+
    crTile('Продано з реклами',P.sales,T.sales,'#4f8f8f','на 1 '+unit()+' реклами: '+rz(P.roas)+' за період · '+rz(T.roas)+' із запуску')+
    crTile('Валовий після реклами',P.profit,T.profit,'#7fa650','продажі мінус собівартість і реклама')+'</div>';
  // де втрачаємо: кроки воронки проти середнього по кабінету
  var va=AT.vsAvg||{},st=CR_STEP.filter(function(s){return va[s[0]]!=null}),lk='<div class="mut">Замало даних, щоб порівнювати із середнім.</div>';
  if(st.length){var mx=Math.max(2,Math.max.apply(null,st.map(function(s){return +va[s[0]]})));
    lk='<div class="kbs crv">'+st.map(function(s){var v=+va[s[0]],w=s[0]===AT.weakStep||(AT.weakStepUa&&s[1].toLowerCase().indexOf(AT.weakStepUa)>=0);
      return '<div class="kb"><div class="kbh"><span class="kbl">'+s[1]+(w?' <span class="pill down">слабка ланка</span>':'')+'</span><b>×'+nf(v,2)+'</b></div><span class="kbt crvt"><i style="width:'+Math.max(1.5,v/mx*100).toFixed(1)+'%;background:'+(v>=1?'#7fa650':'var(--q10)')+'"></i><em style="left:'+(1/mx*100).toFixed(1)+'%"></em></span></div>'}).join('')+'</div>'}
  h+='<div class="row">'+card('Де втрачаємо покупців','Із запуску, проти середнього по всіх роликах (риска = як у середньому)',lk)+card('Воронка із запуску','Від показу до замовлення',crFunnel(T))+'</div>';
  if(c.ads&&c.ads.length)h+='<div style="height:16px"></div>'+card('Оголошення','',c.ads.map(function(a){return '<div class="cra"><div><b>'+esc(a.name)+'</b><span class="mut">'+esc(a.campaign||'')+(a.country?' · '+esc(a.country):'')+'</span></div>'+stPill(a.status)+'</div>'}).join(''));
  return h}

