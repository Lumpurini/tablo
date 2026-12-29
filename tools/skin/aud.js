/* Плитка «Аудиторія реклами» (прохання Данила 29.12): хто за віком кладе в кошик і доходить до оформлення. Лише тестова сторінка. Дані кабінету, не замовлення */
(function(){
  var AU={},BUSY={},T='Аудиторія реклами',SRC='за даними кабінету, не замовлення';
  var PLC={feed:'стрічка',facebook_reels:'Reels',instagram_reels:'Reels',facebook_stories:'Stories',instagram_stories:'Stories',instream_video:'реклама у відео',marketplace:'Marketplace',search:'пошук',right_hand_column:'права колонка',facebook_profile_feed:'стрічка профілю',facebook_notification:'сповіщення',facebook_reels_overlay:'поверх Reels',threads_feed:'стрічка',instagram_explore:'цікаве',instagram_explore_grid_home:'цікаве',instagram_search:'пошук'},NET={facebook:'Facebook',instagram:'Instagram',threads:'Threads',audience_network:'Audience Network',messenger:'Messenger'};
  function key(r){return r?r.from+'|'+r.to:'def'}
  function load(r){var k=key(r);if(AU[k]||BUSY[k]||!window.__tabloAudience)return;BUSY[k]=1;window.__tabloAudience(r&&r.from,r&&r.to).then(function(b){AU[k]=b;BUSY[k]=0;render()}).catch(function(){AU[k]={err:1};BUSY[k]=0;render()})}
  /* складаємо рядки; порожнє лишається порожнім, поки немає жодного числа */
  function plus(a,b){return b==null?a:(a||0)+ +b}
  function sum(L,f){var M={},o=[];L.forEach(function(x){var k=f(x),q=M[k];if(!q){q=M[k]={k:k,spend:0,carts:null,checkouts:null};o.push(q)}q.spend+=+x.spend||0;q.carts=plus(q.carts,x.carts);q.checkouts=plus(q.checkouts,x.checkouts)});return o}
  function age(k){return k.replace('-','–')}
  function data(){var X=AU[key(gRange())];if(!X||X.err)return null;var n=S.tab==='crt'?'tiktok':'meta',R=X.rows.filter(function(x){return x.network===n}),A=R.filter(function(x){return x.cut==='age_gender'});
    var B=sum(A,function(x){return x.dim1}).filter(function(x){return x.k!=='невідомо'||x.carts||x.checkouts}).sort(function(x,y){return x.k==='невідомо'?1:y.k==='невідомо'?-1:x.k<y.k?-1:1});
    return {B:B,G:sum(A,function(x){return x.dim2}).sort(function(x,y){return y.spend-x.spend}),P:sum(R.filter(function(x){return x.cut==='placement'}),function(x){return x.dim1+'|'+x.dim2}).sort(function(x,y){return (y.carts||0)-(x.carts||0)||y.spend-x.spend}),
      Q:X.groups.filter(function(x){return x.network===n}).sort(function(x,y){return (y.carts||0)-(x.carts||0)||(y.checkouts||0)-(x.checkouts||0)||y.spend-x.spend}),cart:B.some(function(x){return x.carts!=null}),until:(X.meta.dataUntil||{})[n]}}
  function few(x,d){return (d.cart?x.carts:x.checkouts)<10}
  function conv(x){return x.carts>0&&x.checkouts!=null?x.checkouts/x.carts:null}
  function tile(d){var B=d.B,mx=Math.max.apply(null,B.map(function(x){return Math.max(x.carts||0,x.checkouts||0)}).concat([0])),k0='<div class="card aud"';
    if(!mx)return k0+'><h3>'+T+'</h3><div class="mut">За цей період кабінет не показав ні кошиків, ні оформлень.</div></div>';
    var top=B.filter(function(x){return x.k!=='невідомо'}).sort(function(x,y){return d.cart?(y.carts||0)-(x.carts||0):(y.checkouts||0)-(x.checkouts||0)})[0],go=d.cart?B.filter(function(x){return !few(x,d)&&conv(x)!=null&&x.k!=='невідомо'}).sort(function(x,y){return conv(y)-conv(x)})[0]:null;
    var big=function(x,t,v){return '<div><small>'+t+'</small><b>'+age(x.k)+'</b><span>'+v+'</span></div>'},c=top&&(d.cart?top.carts:top.checkouts);
    return k0+' data-pn="y:'+T+'" tabindex="0"><h3>'+T+' <small>'+SRC+'</small></h3><div class="aur"><div class="aut">'+
      (c?big(top,d.cart?'Найчастіше кладуть у кошик':'Найчастіше починають оформлення',num(c)+' '+(d.cart?plu(c,'кошик','кошики','кошиків'):plu(c,'оформлення','оформлення','оформлень'))+(c<10?', мало даних':'')):'')+(go?big(go,'Найчастіше йдуть далі, до оформлення',pct(conv(go))+' кошиків'):'')+'</div>'+
      '<div><div class="auc">'+B.map(function(x){var bar=function(v,c){return v==null?'':'<i style="height:'+(v?Math.max(3,v/mx*100):1.5).toFixed(1)+'%;background:'+c+'"><em>'+num(v)+'</em></i>'};
        return '<div'+tipAttr(age(x.k),[['У кошик',x.carts==null?'немає даних':num(x.carts),'var(--c-sales)'],['Оформлення',x.checkouts==null?'немає даних':num(x.checkouts),'var(--h2)'],['Витрачено',crPl(x.spend),'']],few(x,d)?'Мало даних, порівнювати рано':'')+'><p>'+bar(x.carts,'var(--c-sales)')+bar(x.checkouts,'var(--h2)')+'</p><span>'+age(x.k)+'</span></div>'}).join('')+'</div>'+
      '<div class="aul">'+(d.cart?'<span><i style="background:var(--c-sales)"></i>У кошик</span>':'')+'<span><i style="background:var(--h2)"></i>Оформлення</span></div></div></div></div>'}
  function n0(v){return v==null?'<span class="mut">—</span>':num(v)}
  function table(h,L,d,nm){return '<div class="card"><h3>'+h+'</h3><table class="pnt aup"><thead><tr><th></th>'+(d.cart?'<th class="ar">У кошик</th><th class="ar">Ціна кошика</th>':'')+'<th class="ar">Оформ&shy;лення</th>'+(d.cart?'<th class="ar">Із кошика далі</th>':'<th class="ar">Витрачено</th>')+'</tr></thead><tbody>'+
    L.map(function(x){var f=few(x,d),c=conv(x);return '<tr'+(f?' class="fw"':'')+'><td>'+nm(x.k)+'</td>'+(d.cart?'<td class="ar"><b>'+n0(x.carts)+'</b></td><td class="ar">'+(x.carts>0?crPl(x.spend/x.carts):'<span class="mut">—</span>')+'</td>':'')+'<td class="ar"><b>'+n0(x.checkouts)+'</b></td><td class="ar">'+(d.cart?(c==null?'<span class="mut">—</span>':pct(c)):crPl(x.spend))+'</td></tr>'}).join('')+'</tbody></table></div>'}
  function body(d){var gap='<div style="height:16px"></div>',cap=function(k){return esc(k.charAt(0).toUpperCase()+k.slice(1))},P=d.P.filter(function(x){return x.carts||x.checkouts}),rest=d.P.filter(function(x){return !x.carts&&!x.checkouts}).reduce(function(t,x){return t+x.spend},0);
    var small=[d.B,d.G,P].some(function(L){return L.some(function(x){return few(x,d)})});
    return '<div class="mut aun">Кошики, оформлення й покупки '+SRC+'.'+(d.until?' Дані до '+dm(d.until)+'.':'')+(small?' Блідий рядок: менше 10 '+(d.cart?'кошиків':'оформлень')+', порівнювати рано.':'')+(d.cart?'':' Кошиків за віком TikTok не дає.')+'</div>'+
      table('Вік',d.B,d,function(k){return cap(age(k))})+gap+table('Стать',d.G,d,cap)+
      (P.length?gap+table('Де показували',P,d,function(k){var a=k.split('|');return esc((NET[a[0]]||cap(a[0]))+', '+(PLC[a[1]]||a[1].replace(/_/g,' ')))}).replace(/<\/div>$/,rest>=1?'<div class="mut aun">Інші місця без кошиків: витрачено '+crPl(rest)+'</div></div>':'</div>'):'')+
      (d.Q.length?gap+'<div class="card"><h3>Групи оголошень</h3><table class="pnt aup"><thead><tr><th></th>'+(d.cart?'<th class="ar">У кошик</th>':'')+'<th class="ar">Оформ&shy;лення</th><th class="ar">Покупки в кабі&shy;неті</th><th class="ar">Замов&shy;лення сайту</th></tr></thead><tbody>'+d.Q.map(function(x){return '<tr><td>'+esc(x.adSet||x.campaign||'Без назви')+'</td>'+(d.cart?'<td class="ar">'+n0(x.carts)+'</td>':'')+'<td class="ar">'+n0(x.checkouts)+'</td><td class="ar">'+n0(x.cabinetPurchases)+'</td><td class="ar"><b>'+n0(x.orders)+'</b></td></tr>'}).join('')+'</tbody></table></div>':'')}
  /* Ігор 29.12: загальна аудиторія це довідка, тому в самому низу й невелика; головне буде в картці кожного креативу */
  var P0=pageCre2;pageCre2=function(){var h=P0.apply(this,arguments);if(h.indexOf('<div class="crctl">')<0||!window.__tabloAudience)return h;
    var r=gRange(),X=AU[key(r)];load(r);if(X&&X.err)return h;var d=data();if(d)PNB[T]=body(d);
    return h+'<div style="height:16px"></div>'+(d?tile(d):'<div class="card aud"><h3>'+T+'</h3><div class="mut">Завантаження…</div></div>')};
})();
