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

