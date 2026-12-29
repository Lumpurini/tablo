/* «Соцмережі»: хто купив і звідки прийшов (Ігор 29.12: «чем больше статистики по соцсетям, тем лучше»). Лише тестова сторінка. Реклама й безкоштовні разом */
(function(){
  var SB={},BZ={},WD=['','Понеділок','Вівторок','Середа','Четвер','П’ятниця','Субота','Неділя'],T='Покупці із соцмереж';
  function load(k,r){if(SB[k]||BZ[k])return;BZ[k]=1;window.__tabloSocialBuyers(r.from,r.to).then(function(b){SB[k]=b||{err:1};BZ[k]=0;render()}).catch(function(){SB[k]={err:1};BZ[k]=0;render()})}
  function net(n){return /^Instagram або/.test(n||'')?'Meta, без уточнення':n||'Невідомо'}
  function src(s){s=String(s||'');return /facebook/i.test(s)?'Facebook':/instagram/i.test(s)?'Instagram':/tiktok/i.test(s)?'TikTok':/pinterest/i.test(s)?'Pinterest':/google/i.test(s)?'Google':/^direct$/i.test(s)?'Напряму':!s||/unknown/i.test(s)?'Невідомо':s}
  function grp(O,f,g){var M={},o=[];O.forEach(function(x){var k=f(x);if(k==null)return;var q=M[k];if(!q){q=M[k]={k:k,n:0,u:0,s:0};o.push(q)}q.n++;q.u+=+x.units||0;q.s+=+x.sales||0});return o.sort(g||function(a,b){return b.n-a.n||b.s-a.s})}
  function ord(n){return num(n)+' '+plu(n,'замовлення','замовлення','замовлень')}
  function col(k){return /^Meta/.test(k)?'var(--mute)':socCol(k)}
  function sh(v,n){return Math.round(100*v/n)+' %'}
  function tile(t,b,s,inner){return '<div class="card aud" data-pn="y:'+t+'" tabindex="0"><h3>'+t+'</h3><div class="aut"><div><b>'+b+'</b><span>'+s+'</span></div></div>'+inner+'</div>'}
  function bars(L,n,c){var m=L.length?L[0].n:1;return '<div class="sbb">'+L.slice(0,3).map(function(x){return '<div'+tipAttr(x.l||x.k,[['Замовлень',num(x.n),''],['Продажі без ПДВ',zl(x.s),'']])+'><span>'+esc(x.l||x.k)+'</span><b>'+num(x.n)+'</b><i><u style="width:'+(x.n/m*100).toFixed(1)+'%;background:'+(c?c(x.k):'var(--c-sales)')+'"></u></i></div>'}).join('')+'</div>'}
  function tb(h,first,L,n){return '<div class="card"><h3>'+h+'</h3><table class="pnt aup"><thead><tr><th>'+first+'</th><th class="ar">Замов&shy;лень</th><th class="ar">Частка</th><th class="ar">Продажі</th></tr></thead><tbody>'+L.map(function(x){return '<tr><td>'+(x.h||esc(x.l||x.k))+'</td><td class="ar"><b>'+num(x.n)+'</b></td><td class="ar">'+sh(x.n,n)+'</td><td class="ar">'+zl(x.s)+'</td></tr>'}).join('')+'</tbody></table></div>'}
  function sect(B){var O=B.orders||[],n=O.length,gap='<div style="height:16px"></div>',H='<div class="sbh"><h2>'+T+'</h2><span>з рекламою і без неї, '+ord(n)+'</span></div>',note='<div class="mut aun">Замовлення сайту з '+dm(B.meta.from)+' до '+dm(B.meta.to)+', продажі без ПДВ.'+(n<10?' Замовлень мало, робити висновки рано.':'')+'</div>';
    if(!n)return H+'<div class="card aud"><div class="mut">За цей період покупців із соцмереж не було.</div></div>';
    var few=n<10?', мало даних':'',N=grp(O,function(x){return net(x.network)}),P=grp(O,function(x){return x.paid==='платно'?'З реклами':'Без реклами'}),F=grp(O,function(x){return src(x.firstSource)}),LS=grp(O,function(x){return src(x.lastSource)}),BU=grp(O,function(x){return x.buyer==='новий'?'Нові':x.buyer==='повторний'?'Повторні':'Не визначено'}),CR=grp(O,function(x){return x.creative||null}),CO=grp(O,function(x){return x.country||'Невідомо'}),W=grp(O,function(x){return +x.weekday||null}),W7=grp(O,function(x){return +x.weekday||null},function(a,b){return a.k-b.k});
    var PR=(function(){var M={},o=[];(B.by_product||[]).forEach(function(x){var q=M[x.sku];if(!q){q=M[x.sku]={k:x.sku,l:pnT(x.sku,x.name)||x.sku,n:0,s:0};o.push(q)}q.n+=+x.orders||0;q.s+=+x.sales||0});return o.sort(function(a,b){return b.n-a.n||b.s-a.s})})();
    PR.forEach(function(x){x.b=x.l.split(' · ')[0];x.h='<a class="lnk" data-go="card=p:'+esc(x.k)+'">'+esc(x.l)+'</a>'});W7.forEach(function(x){x.l=WD[x.k]});W.forEach(function(x){x.l=WD[x.k]});
    var SOCN=/^(Facebook|Instagram|TikTok|Pinterest)$/,fs=F.filter(function(x){return SOCN.test(x.k)}).reduce(function(t,x){return t+x.n},0),nw=(BU.filter(function(x){return x.k==='Нові'})[0]||{n:0}).n;
    var HB=[['0–3',0,3],['3–6',3,6],['6–9',6,9],['9–12',9,12],['12–15',12,15],['15–18',15,18],['18–21',18,21],['21–24',21,24]].map(function(z){var L=O.filter(function(x){return x.hour!=null&&+x.hour>=z[1]&&+x.hour<z[2]});return {k:z[0],l:z[0],n:L.length,s:L.reduce(function(t,x){return t+(+x.sales||0)},0)}}),hm=Math.max.apply(null,HB.map(function(x){return x.n}))||1,ht=HB.slice().sort(function(a,b){return b.n-a.n})[0];
    var hrs='<div class="sbt">'+HB.map(function(x){return '<div'+tipAttr(x.l+' год',[['Замовлень',num(x.n),'']])+'><p><i style="height:'+Math.max(2,x.n/hm*100).toFixed(0)+'%"></i></p><span>'+x.l+'</span></div>'}).join('')+'</div>';
    var OWN={};(B.by_product||[]).forEach(function(x){if(x.name)OWN[x.name]=(pnT(x.sku,x.name)||x.name).split(' · ')[0]});
    var list='<div class="card"><h3>Замовлення</h3><table class="pnt aup sbl"><thead><tr><th>Дата</th><th>Товар</th><th class="ar">Сума</th></tr></thead><tbody>'+O.map(function(x){return '<tr><td class="sbd">'+dm(x.day)+'</td><td>'+esc(OWN[x.items]||x.items||'')+'<div class="mut">'+[net(x.network),x.paid==='платно'?x.creative:'без реклами',x.buyer==='повторний'?'повторний покупець':''].filter(Boolean).map(esc).join(', ')+'</div></td><td class="ar"><b>'+zl(x.sales)+'</b></td></tr>'}).join('')+'</tbody></table></div>';
    PNB['Звідки купили']=note+tb('Мережа','',N,n)+gap+tb('Реклама','',P,n)+gap+tb('Країна','',CO,n)+gap+list;
    PNB['Як прийшли вперше']=note+tb('Перший візит','',F,n)+gap+tb('Останній візит перед покупкою','',LS,n);
    PNB['Нові чи повторні']=note+tb('Покупці','',BU,n)+'<div class="mut aun" style="margin-top:12px">Вік і стать покупця магазин не знає. Вік глядачів видно в картці кожного ролика.</div>';
    PNB['Що купують']=note+tb('Товари','',PR,n);
    PNB['Які ролики привели']=note+(CR.length?tb('Ролики','',CR,n):'<div class="mut">Ролик не вказано в жодному замовленні.</div>');
    PNB['Коли купують']=note+tb('Дні тижня','',W7,n)+gap+tb('Години','',HB,n);
    return H+'<div class="grid g3 sbg">'+tile('Звідки купили',esc(N[0].k),sh(N[0].n,n)+' замовлень'+few,bars(N,n,col))+
      tile('Як прийшли вперше',sh(fs,n),'перший візит із соцмережі'+few,bars(F,n,function(k){return SOCN.test(k)?col(k):'var(--mute)'}))+
      tile('Нові чи повторні',sh(nw,n),'нові покупці'+few,bars(BU,n))+
      tile('Що купують',esc(PR.length?PR[0].b:'—'),PR.length?sh(PR[0].n,n)+' замовлень'+few:'',bars(PR.map(function(x){return {k:x.k,l:x.b,n:x.n,s:x.s}}),n))+
      tile('Які ролики привели',CR.length?esc(CR[0].k):'—',CR.length?sh(CR[0].n,n)+' замовлень'+few:'ролик не вказано',bars(CR,n))+
      tile('Коли купують',W.length?W[0].l:'—',(W.length?sh(W[0].n,n)+' замовлень, ':'')+'найчастіше '+ht.l+' год'+few,hrs)+'</div>'}
  var P0=pageSocial;pageSocial=function(){var h=P0.apply(this,arguments);if(!window.__tabloSocialBuyers)return h;var p=S.sp,r=pRange(p),B;load(p,r);B=SB[p];if(B&&B.err)return h;
    return h+'<div class="sbz">'+(B?sect(B):'<div class="card aud"><h3>'+T+'</h3><div class="mut">Завантаження…</div></div>')+'</div>'};
})();
