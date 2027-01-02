/* ---------- Воронка: три плитки з порівнянням із попереднім місяцем ---------- */
function fnTiles(P,all,ga,ab){var p=S.fp,mo=!isP(p),pm=mo?prevOf(p):null,Q=pm?fnFind(pm):null;
  function stp(X){var g=X&&(X.groups||[]).filter(function(z){return z.source_group==='all'})[0];return X&&X.ga4_loaded&&g?g.steps:null}
  var qs=stp(Q),an=mo?cap(mName(p)):(p==='q3'?'3 місяці':'Рік'),bn=pm?cap(mName(pm)):'';
  function rk(l,a,b,col,sub,inv){var h=ringKpi({l:l,a:a,b:b,fmt:num,col:col,an:an,bn:bn,sub:sub});return inv?h.replace(/pill (up|down)/,function(m,c){return 'pill '+(c==='up'?'down':'up')}):h}
  return '<div class="grid rks g3">'+(ga?rk('Зайшли на сайт',+all.steps[0].users||0,qs?+qs[0].users||0:null,'var(--q2)','людей за період'):'')+
    rk('Замовлення',+P.shopify_orders||0,Q?+Q.shopify_orders||0:null,'var(--q37)',ga&&all.steps[0].users?'купили '+pct((+P.shopify_orders||0)/all.steps[0].users)+' тих, хто зайшов':'')+
    rk('Кинуті оформлення',+(ab.count)||0,Q?+((Q.abandoned||{}).count)||0:null,'var(--q24)','на суму '+num(ab.total_pln)+(' '+CUR),1)+'</div>'}

