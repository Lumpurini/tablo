/* ---------- підрахунки ---------- */
function months(){var a=[],m=ym(D.meta.dataFrom),end=ym(D.meta.current.from);while(m<=end){a.push(m);var y=+m.slice(0,4),mo=+m.slice(5,7)+1;if(mo>12){mo=1;y++}m=y+'-'+('0'+mo).slice(-2)}return a}
function curM(){return ym(D.meta.current.from)}
function closed(){var c=curM();return months().filter(function(m){return m<c})}
function partialFirst(m){return m===ym(D.meta.dataFrom)&&D.meta.dataFrom.slice(8)!=='01'}
function agg(r,f){var o={net:0,gp:0,units:0,gross:0,nocost:0};D.daily.forEach(function(x){if(!inR(x.d,r)||(f&&!f(x)))return;var n=v(x.net);o.net+=n;o.units+=+x.units||0;o.gross+=v(x.gross);if(x.cost)o.gp+=n-v(x.cost);else o.nocost+=n});return o}
function orders(r,f){var n=0;D.dailyOrders.forEach(function(x){if(inR(x.d,r)&&(!f||f(x)))n+=+x.orders||0});return n}
function ads(r,f){var o={spend:0,sales:0,units:0};D.adsDaily.forEach(function(x){if(!inR(x.d,r)||(f&&!f(x)))return;o.spend+=v(x.spend);o.sales+=v(x.sales);o.units+=+x.units||0});return o}
function isCh(c){return function(x){return x.channel===c}}
function channels(){var s={};D.daily.forEach(function(x){s[x.channel]=1});D.adsDaily.forEach(function(x){s[x.channel]=1});return CH_ORDER.filter(function(c){return s[c]}).concat(Object.keys(s).filter(function(c){return CH_ORDER.indexOf(c)<0}))}
/* Канал за період: продажі, прибуток, поділ «з рекламою / без реклами», витрати */
function chan(c,r){var a=agg(r,isCh(c)),ad=ads(r,isCh(c)),o={net:a.net,gp:a.gp,units:a.units,orders:orders(r,isCh(c)),spend:ad.spend};
  if(MP.indexOf(c)>=0){o.netPaid=Math.min(ad.sales,a.net);o.gpPaid=a.net>0?a.gp*o.netPaid/a.net:0}
  else{var p=agg(r,function(x){return x.channel===c&&x.paid===true});o.netPaid=p.net;o.gpPaid=p.gp}
  o.netFree=o.net-o.netPaid;o.gpFree=o.gp-o.gpPaid;o.after=o.gp-o.spend;return o}
function total(r){var a=agg(r),ad=ads(r);return {net:a.net,gp:a.gp,units:a.units,orders:orders(r),spend:ad.spend,after:a.gp-ad.spend}}
function srcLabel(x){var s=x.source||'не визначено';if(AD_SRC.indexOf(s)>=0)return s+(x.paid===true?': реклама':': без реклами');return cap(s)}
/* Дерево джерел: канал → джерела */
function tree(r,q){var out=[];channels().forEach(function(c){var a=chan(c,r),b=q?chan(c,q):null;if(!(a.net||a.spend||(b&&(b.net||b.spend))))return;
  var kids=[];
  if(MP.indexOf(c)>=0){
    kids.push({name:'Реклама '+c,net:a.netPaid,spend:a.spend,sales:a.netPaid,prev:b?b.netPaid:null,gp:a.gpPaid-a.spend,orders:null,paid:true});
    kids.push({name:'Без реклами',net:a.netFree,prev:b?b.netFree:null,gp:a.gpFree,orders:null});
  }else{
    var keys={};D.daily.forEach(function(x){if(x.channel===c&&(inR(x.d,r)||(q&&inR(x.d,q))))keys[srcLabel(x)]=1});
    D.adsDaily.forEach(function(x){if(x.channel===c&&inR(x.d,r))keys[x.source+': реклама']=1});
    Object.keys(keys).sort(function(x,y){return (x==='Не визначено')-(y==='Не визначено')||x.localeCompare(y,'uk')}).forEach(function(k){
      var f=function(x){return x.channel===c&&srcLabel(x)===k},s=agg(r,f),p=q?agg(q,f):null,sp=0;
      var m=k.match(/^(.+): реклама$/);if(m)sp=ads(r,function(x){return x.channel===c&&x.source===m[1]}).spend;
      kids.push({name:k,net:s.net,prev:p?p.net:null,gp:s.gp-sp,orders:orders(r,f),spend:m?sp:null,sales:s.net,paid:!!m});
    });
  }
  out.push({name:c,net:a.net,prev:b?b.net:null,gp:a.gp,after:a.after,orders:a.orders,spend:a.spend,sales:a.netPaid,kids:kids});
});return out}
/* Зріз за типом продажів */
function dirOf(x){if(MP.indexOf(x.channel)>=0)return 'demand';if(x.dir===CFG.family||x.type==='family')return 'family';if(x.dir==='Блогери'||x.source==='Блогери')return 'blog';if(x.type==='brand')return 'content';if(x.type==='demand')return 'demand';return 'none'}
function types(r,q){
  function part(rr){var o={demand:{paid:0,free:0,spend:0},content:{paid:0,free:0,spend:0},blog:0,family:0,none:0};
    D.daily.forEach(function(x){if(!inR(x.d,rr))return;var n=v(x.net),d=dirOf(x);if(d==='blog'||d==='family'||d==='none'){o[d]+=n;return}
      if(MP.indexOf(x.channel)>=0)o.demand.free+=n;else if(x.paid===true)o[d].paid+=n;else o[d].free+=n});
    D.adsDaily.forEach(function(x){if(!inR(x.d,rr))return;var mp=MP.indexOf(x.channel)>=0,dem=mp||x.source==='Пошук'||x.source==='AI-помічники';var t=dem?o.demand:o.content;t.spend+=v(x.spend);if(mp){var s=v(x.sales);t.paid+=s;t.free-=s}});
    return o}
  var a=part(r),b=q?part(q):null;function pv(f){return b?f(b):null}
  return [
   {name:'Продажі на попиті',net:a.demand.paid+a.demand.free,prev:pv(function(o){return o.demand.paid+o.demand.free}),spend:a.demand.spend,sales:a.demand.paid,kids:[
     {name:'З рекламою',net:a.demand.paid,prev:pv(function(o){return o.demand.paid}),spend:a.demand.spend,sales:a.demand.paid,paid:true},
     {name:'Без реклами',net:a.demand.free,prev:pv(function(o){return o.demand.free})}]},
   {name:'Брендові продажі',net:a.content.paid+a.content.free+a.blog+a.family,prev:pv(function(o){return o.content.paid+o.content.free+o.blog+o.family}),spend:a.content.spend,sales:a.content.paid,kids:[
     {name:'Контент-продажі: з рекламою',net:a.content.paid,prev:pv(function(o){return o.content.paid}),spend:a.content.spend,sales:a.content.paid,paid:true},
     {name:'Контент-продажі: без реклами',net:a.content.free,prev:pv(function(o){return o.content.free})},
     {name:'Блогери',net:a.blog,prev:pv(function(o){return o.blog})},
     {name:CFG.family,net:a.family,prev:pv(function(o){return o.family})}]},
   {name:'Не визначено',net:a.none,prev:pv(function(o){return o.none}),kids:[]}
  ]}
function pinfo(sku){if(!sku)return {big:'Без коду товару',small:'знижки та інші рядки замовлень без товару'};var c=(D.catalog||[]).filter(function(x){return x.sku===sku})[0]||{};var o=c.own||'';if(o&&c.descr)return {big:o,small:c.descr};var d=String(c.descr||c.title||'').replace(/(\d)\s?-?в-?\s?(\d)/g,'$1-в-$2');if(!o)return {big:d||c.name||sku,small:''};d=d.replace(o,'').replace(/\s+/g,' ').replace(/\s+([,:])/g,'$1').trim();return {big:o,small:d}}
/* єдине правило назв (Ігор 28.12): власне ім'я першим, під ним дрібно український опис із довідника */
function pname(sku){return pinfo(sku).big}
function pnH(sku){var p=pinfo(sku);return '<b>'+esc(p.big)+'</b>'+(p.small?'<small class="pnd">'+esc(p.small)+'</small>':'')}
function pnT(sku,fb){var p=sku?pinfo(sku):null;return p&&p.big!==sku?[p.big,p.small].filter(Boolean).join(' · '):fb||''}
function pnL(sku){var p=pinfo(sku);return esc(p.big)+(p.small?' <small class="pnd in">'+esc(p.small)+'</small>':'')}
function nbh(s){return String(s==null?'':s).replace(/-/g,'\u2011')}
function pcell(sku){var p=pinfo(sku);return '<div class="pn"><b class="lnk">'+esc(p.big)+'</b><div>'+esc([p.small,nbh(sku)].filter(Boolean).join(' · '))+'</div></div>'}
function stockRow(sku){if(!D.stock||!D.stock.items)return null;return D.stock.items.filter(function(i){return i.sku===sku})[0]||null}
function stockOf(sku){var x=stockRow(sku);return x&&x.qty!=null?+x.qty:null}
function zl(x){return (x==null||isNaN(x))?'—':nf(Math.round(x))+(' '+CUR)}
function addDays(d,n){var t=new Date(d+'T00:00:00');t.setDate(t.getDate()+n);return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2)}
/* Реклама по товарах (вітрина offer_ads_days): витрати й продажі з реклами по товару за період */
function itemsCover(){var a=D.adsItems||[];if(!a.length)return null;var mn=a[0].d,mx=a[0].d;a.forEach(function(x){if(x.d<mn)mn=x.d;if(x.d>mx)mx=x.d});return {from:mn,to:mx}}
function adItem(sku,r,ch){var o={spend:0,sales:0,units:0};(D.adsItems||[]).forEach(function(x){if(x.sku!==sku||!inR(x.d,r)||(ch&&x.channel!==ch))return;o.spend+=v(x.spend);o.sales+=v(x.sales);o.units+=+x.units||0});return o}
function coverNote(r){var c=itemsCover();if(!c)return 'Реклама Allegro по товарах ще не завантажена, тому продажі Allegro не поділено на «з рекламою / без реклами».';if(r.to<c.from||r.from>c.to)return 'За цей період реклама Allegro по товарах не завантажена (є з '+dm(c.from)+' по '+dm(c.to)+'), тому Allegro не поділено на «з рекламою / без реклами».';
  if(r.from<c.from||r.to>c.to)return 'Реклама Allegro по товарах є з '+dm(c.from)+' по '+dm(c.to)+'. За решту днів періоду продажі Allegro стоять як «без реклами».';return 'Продажі з реклами Allegro зараховано товару, на оголошення якого клікнули.'}
/* Зріз товару по каналах і джерелах за період */
function prodSlice(sku,r){var chs=channels(),chIt=[],srcIt=[],h='<div class="tw"><table><tr><th>Канал / джерело</th><th>Штук</th><th>Продажі без ПДВ</th><th>Частка</th><th>Середня ціна з ПДВ</th><th>Реклама</th><th>Коефіцієнт</th></tr>',tot=agg(r,function(x){return x.sku===sku}),cov=itemsCover(),hasCov=cov&&!(r.to<cov.from||r.from>cov.to);
  function tr(name,a,cls,inn,col,ad){return '<tr class="'+cls+'"><td class="'+(inn?'in':'')+'">'+(col?'<span class="dot" style="background:'+col+'"></span>':'')+esc(name)+'</td><td>'+num(a.units)+'</td><td>'+money(a.net)+'</td><td class="mut">'+pct(tot.net?a.net/tot.net:null)+'</td><td>'+(a.units&&a.gross?money(a.gross/a.units):'<span class="mut">—</span>')+'</td><td>'+(ad&&ad.spend>0?money(ad.spend):'<span class="mut">—</span>')+'</td><td>'+(ad&&ad.spend>0?coef(ad.sales,ad.spend):'—')+'</td></tr>'}
  chs.forEach(function(c){var a=agg(r,function(x){return x.sku===sku&&x.channel===c});if(!a.units&&!a.net)return;chIt.push({name:c,value:a.net,color:CH_COLOR[c]});
    if(MP.indexOf(c)>=0){var ad=hasCov?adItem(sku,r,c):null;h+=tr(c,a,'ch',false,CH_COLOR[c],ad);
      if(ad){var pn=Math.min(ad.sales,Math.max(a.net,0)),pu=Math.min(ad.units,a.units);h+=tr('Реклама '+c,{units:pu,net:pn,gross:0},'',true,null,ad)+tr('Без реклами',{units:a.units-pu,net:a.net-pn,gross:0},'',true);srcIt.push({name:c+': реклама',value:pn});srcIt.push({name:c+': без реклами',value:a.net-pn})}
      else srcIt.push({name:c,value:a.net});return}
    h+=tr(c,a,'ch',false,CH_COLOR[c]);
    var m={};D.daily.forEach(function(x){if(x.sku===sku&&x.channel===c&&inR(x.d,r))m[srcLabel(x)]=1});
    Object.keys(m).sort().forEach(function(k){var b=agg(r,function(x){return x.sku===sku&&x.channel===c&&srcLabel(x)===k});srcIt.push({name:k,value:b.net});h+=tr(k,b,'',true)})});
  if(!chIt.length)h+='<tr><td colspan="7" class="mut">За цей період продажів не було</td></tr>';
  h+='</table></div>';
  srcIt.sort(function(a,b){return b.value-a.value});
  return '<div class="row">'+card('Канали продажу','Де купували цей товар',ring(chIt,short(tot.net)+' '+unit(),num(tot.units)+' шт'))+card('Джерела','Звідки прийшли покупці',ring(srcIt,short(tot.net)+' '+unit(),'продажі без ПДВ'))+'</div>'+
    card('Канали і джерела у цифрах','Коефіцієнт — скільки продажів приніс один '+unit()+' реклами цього товару',h,coverNote(r))}
function products(r){var m={};D.daily.forEach(function(x){if(!inR(x.d,r)||!x.sku)return;var o=m[x.sku]||(m[x.sku]={sku:x.sku,units:0,net:0,gross:0,gp:0});o.units+=+x.units||0;o.net+=v(x.net);o.gross+=v(x.gross);if(x.cost)o.gp+=v(x.net)-v(x.cost)});
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.net-a.net})}

