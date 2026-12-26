/* ===== Новий вигляд (проба за референсом Ігоря, 26.12): лише оформлення; показники, фільтри й панелі лишаються від Платформи ===== */
bars=function(o){var main=o.w===1200,W=main?860:(o.w||640),H=main?360:(o.h||260),L=58,R=6,T=22,B=34,cats=o.cats,ser=o.series,n=cats.length,stk=o.stacked!==false,max=0,min=0;
  cats.forEach(function(_,i){var p=0,q=0;ser.forEach(function(s){var x=s.values[i]||0;if(stk){if(x>=0)p+=x;else q+=x}else{max=Math.max(max,x);min=Math.min(min,x)}});if(stk){max=Math.max(max,p);min=Math.min(min,q)}});
  if(max<=0)max=1;var tk=axis(max*1.04,min),top=Math.max(max*1.04,tk[tk.length-1]),bot=Math.min(min,tk[0]),y=function(x){return T+(H-T-B)*(1-(x-bot)/(top-bot))},bw=(W-L-R)/n,g='';
  tk.forEach(function(t){g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t)+'" y2="'+y(t)+'"/><text x="'+(L-10)+'" y="'+(y(t)+5)+'" text-anchor="end">'+short(t)+'</text>'});
  cats.forEach(function(c,i){var w=Math.min(bw*.74,64),x0=L+bw*i,xx=x0+(bw-w)/2,rx=Math.min(w/2,9),fd=o.fade&&o.fade.indexOf(i)>=0,rows=ser.map(function(s){return [s.name,(o.fmt||money)(s.values[i]||0),s.color]});if(o.tipExtra)rows=rows.concat(o.tipExtra(i));
    function rc(x,yy,ww,h,col,op){return '<rect x="'+x.toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+ww.toFixed(1)+'" height="'+Math.max(3,h).toFixed(1)+'" rx="'+Math.min(rx,Math.max(3,h)/2).toFixed(1)+'" fill="'+col+'"'+(op?' fill-opacity="'+op+'"':'')+'/>'}
    g+='<g class="hit"'+tipAttr((o.tips?o.tips[i]:c)+(fd?' (неповний)':''),rows)+(fd?' opacity=".5"':'')+'><rect class="hb" x="'+x0+'" y="'+T+'" width="'+bw+'" height="'+(H-T-B)+'" rx="8" fill="transparent"/>';
    if(stk){var u=0,d=0;ser.forEach(function(s){var x=s.values[i]||0;if(!x)return;var a,b;if(x>=0){a=u;u+=x;b=u}else{a=d+x;b=d;d+=x}g+=rc(xx,y(b)+(a>0?0:0),w,y(a)-y(b)-(a>0?3:0),s.color)})}
    else{var sw=w/ser.length;ser.forEach(function(s,k){var x=s.values[i]||0;g+=rc(xx+sw*k,y(Math.max(0,x)),sw-3,Math.abs(y(0)-y(x)),s.color,s.dash?.45:0)})}
    if(o.top){var tt=o.top(i);if(tt){var tv=stk?ser.reduce(function(a,s){return a+Math.max(0,s.values[i]||0)},0):Math.max.apply(null,ser.map(function(s){return s.values[i]||0}));g+='<text x="'+(x0+bw/2)+'" y="'+(y(tv)-6)+'" text-anchor="middle" style="fill:var(--fg)">'+tt+'</text>'}}
    g+='<text x="'+(x0+bw/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(c)+'</text></g>'});
  if(bot<0)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="var(--dim)"/>';
  if(main&&stk&&n>4){var av=ser.reduce(function(a,s){return a+s.values.reduce(function(p,x){return p+(x||0)},0)},0)/n,ya=y(av);
    g+='<g class="avg"><line x1="'+L+'" x2="'+(W-R)+'" y1="'+ya+'" y2="'+ya+'"/><rect class="hit" x="'+L+'" y="'+(ya-34)+'" width="176" height="27" rx="9"/><text x="'+(L+11)+'" y="'+(ya-15)+'">у середньому '+money(av)+'</text></g>'}
  return '<svg class="rb'+(main?' rbm':'')+'" viewBox="0 0 '+W+' '+H+'">'+g+'</svg>'+legend(ser)};
var UL0=ueLines;ueLines=function(c,s,o){return UL0(c,s,o).replace(/<path d="([^"]*)" fill="none" stroke="([^"]*)" stroke-width="3"/g,'<path class="glw" d="$1" fill="none" stroke="$2" stroke-width="16" stroke-opacity=".13" stroke-linecap="round" stroke-linejoin="round"/><path d="$1" fill="none" stroke="$2" stroke-width="4"').replace(/ r="5"/g,' r="7"')};
var RK=null;
(function(){
  function E(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
  function ml(m){return cap(MS[+m.slice(5,7)-1])}
  /* стовпчики порівняння: вибраний місяць, місяць порівняння і ще кілька попередніх для тла */
  function months6(m,min){var o=[],k;for(k=5;k>=0;k--){var x=addM(m,-k);if(x>=min)o.push(x)}return o}
  function colsSales(key,fmt){var p=gEff(),r=gRange(),q=gPrev(),c=S.fc,s=S.fs,f=function(x){return sMeas(x,c,s)[key]},lo=ym(D.meta.dataFrom),o=[];
    if(p==='cur'||p==='prev'){var m=ym(r.from),qm=q?ym(q.from):'',nd=+r.to.slice(8),full=p==='prev';
      months6(m,lo).forEach(function(x){var R=mRange(x);if(!full){var e=x+'-'+('0'+Math.min(nd,+R.to.slice(8))).slice(-2);R={from:R.from,to:e}}o.push({l:ml(x),v:f(R),t:full?cap(mName(x)):dm(R.from)+' – '+dm(R.to),k:x===m?2:x===qm?1:0})})}
    else if(p==='q3'||p==='y'){var a=ym(r.from),b=ym(r.to),x=p==='q3'&&q?ym(q.from):a;while(x<=b){var R2=mRange(x);if(R2.to>r.to)R2.to=r.to;o.push({l:ml(x),v:f(R2),t:cap(mName(x)),k:x>=a?2:1});x=addM(x,1)}}
    else{if(q)o.push({l:dm(q.from)+'–'+dm(q.to),v:f(q),t:gSpan(q),k:1});o.push({l:dm(r.from)+'–'+dm(r.to),v:f(r),t:gSpan(r),k:2})}
    return o.map(function(z){z.f=z.v==null?'—':fmt(z.v);return z})}
  function colsUe(i){var p=S.ue,CH=(UE.channels||[]).filter(function(x){return !S.uc||x.channel===S.uc}),lo=(CH.map(function(x){return String(x.month).slice(0,7)}).sort()[0])||curM(),o=[];
    var f=function(m){var a=ueAgg(CH,[m]).all;if(!a||!(a.sale_net_pln>0)||!(a.sale_net_full_pln>=a.sale_net_pln*.5))return null;var h=ue100(a);return i===0?h:i===1?(h==null?null:h-100*(a.ads_pln||0)/a.sale_net_pln):a.earn_pln},M,sel,cm;
    if(p==='q3'){sel=shownM();cm=sel.map(function(m){return addM(m,-3)});M=cm.concat(sel).filter(function(m){return m>=lo})}else if(p==='y'){M=sel=ueMonths('y');cm=[]}else{M=months6(p,lo);sel=[p];cm=[prevOf(p)]}
    M.forEach(function(m){var v=f(m);if(v==null)return;o.push({l:ml(m),v:v,t:cap(mName(m))+(m===curM()?' (неповний)':''),f:(i===2?zl:zl100)(v),k:sel.indexOf(m)>=0?2:cm.indexOf(m)>=0?1:0,part:m===curM()})});return o}
  function colH(L,nm){var mx=Math.max.apply(null,L.map(function(x){return x.v||0}).concat([1e-9]));
    return '<div class="mc'+(L.length>7?' many':'')+'">'+L.map(function(x){return '<div class="mcc k'+x.k+(x.part?' part':'')+'"'+tipAttr(x.t,[[nm,x.f,'']])+'><span><i style="height:'+Math.max(3,Math.max(0,x.v||0)/mx*100).toFixed(1)+'%"></i></span><em>'+mlab(x.l)+'</em></div>'}).join('')+'</div>'}
  /* назва місяця повністю, якщо стовпчик досить широкий, інакше три букви (вибирає CSS за шириною) */
  function mlab(l){var i=MS.indexOf(String(l).toLowerCase());return i<0?esc(l):'<b class="mf">'+cap(MN[i])+'</b><b class="ms">'+esc(l)+'</b>'}
  RK={cols:colH,m6:months6,ml:ml};
  function tiles(a){var G=a.querySelector(':scope>.grid.rks');if(!G)return;G.classList.add('rt');Array.prototype.forEach.call(G.children,function(c,i){var k0=c.querySelector('.kl');if(k0&&!k0.querySelector('span:not(.pill)')){var w=document.createElement('span');w.textContent=k0.textContent;k0.textContent='';k0.appendChild(w)}var kl=c.querySelector('.kl span'),nm=kl?kl.textContent:'',L;
      if(S.tab==='sales'){var k=[['net',money],['orders',num],['after',money]][i];if(i===1&&nm==='Штук')k[0]='units';L=colsSales(k[0],k[1])}else L=colsUe(i);
      c.classList.add('t'+i);var b=c.querySelector('.kbs');if(b)b.remove();if(L&&L.length)c.appendChild(E(colH(L,nm)))})}
  /* дні тижня: теплова карта за останні тижні з тими ж фільтрами; вибраний період яскравий */
  function heat(){var c=S.fc,s=S.fs;if(s&&c&&MP.indexOf(c)>=0)return null;var r=gRange(),f=sRowF(c,s),by={},NW=15;D.daily.forEach(function(x){if(f(x))by[x.d]=(by[x.d]||0)+v(x.net)});
    var wd=function(d){return (new Date(d+'T00:00:00').getDay()+6)%7},end=addDays(D.meta.current.to,6-wd(D.meta.current.to)),st=addDays(end,-(NW*7-1));if(r.to<addDays(st,28)){end=addDays(r.to,6-wd(r.to));st=addDays(end,-(NW*7-1))}
    if(st<D.meta.dataFrom)st=addDays(D.meta.dataFrom,-wd(D.meta.dataFrom));var mx=1,k,d,A=[];for(d=st;d<=end;d=addDays(d,1)){A.push(d);if(by[d]>mx)mx=by[d]}
    var W=A.length/7,h='<div class="hmw"><div class="hm" style="grid-template-columns:26px repeat('+W+',minmax(0,1fr))"><b></b>',pm='';
    for(k=0;k<W;k++){var m=ym(A[k*7+3]),lb=m!==pm&&k<W-1&&!(k===0&&A[14+3]&&ym(A[14+3])!==m)?ml(m):'';pm=m;h+='<em>'+lb+'</em>'}
    ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].forEach(function(n,j){h+='<b>'+n+'</b>';for(k=0;k<W;k++){var dd1=A[k*7+j],o=dd1<D.meta.dataFrom||dd1>D.meta.current.to,x=by[dd1]||0;h+=o?'<i class="no"></i>':'<i class="'+(inR(dd1,r)?'in':'')+'" style="--v:'+(x>0?(18+82*Math.pow(x/mx,.7)).toFixed(0):0)+'%"'+tipAttr(dmy(dd1),[['Продажі',money(x),'']])+'></i>'}});
    return E('<div class="card hcard"><h3>Дні тижня</h3>'+h+'</div></div></div>')}
  function share(c){var K=c.querySelectorAll('.socp>.kb'),L=Array.prototype.map.call(K,function(k){var i=k.querySelector('.kbt i');return {w:parseFloat(i.style.width),c:i.style.background,k:k}}).filter(function(x){return x.w>1.5});if(L.length<2)return;
    var p=c.querySelector('.socp');p.parentNode.insertBefore(E('<div class="seg100">'+L.map(function(x){return '<i style="flex:'+x.w+';background:'+x.c+'"></i>'}).join('')+'</div>'),p)}
  function pairs(c){var P=c.querySelector('.socp');if(!P)return;c.classList.add('pair');P.className="rpr";var X=Array.prototype.filter.call(P.children,function(x){return x.hasAttribute('data-pn')||x.querySelector('.kbt')}),V=X.map(function(x){return Array.prototype.map.call(x.querySelectorAll('.kbh b'),function(b){return parseFloat(b.textContent.replace(/[−–]/g,'-').replace(/\s/g,'').replace(',','.'))})}),mx=Math.max.apply(null,V.reduce(function(a,b){return a.concat(b)},[1]).map(function(x){return x||0}));
    Array.prototype.forEach.call(P.children,function(x){if(X.indexOf(x)<0)x.style.display='none'});
    /* рядки, а не стовпчики: третій і четвертий канал просто стають нижче (Ігор 27.12) */
    X.forEach(function(x,j){var B=x.querySelectorAll('.kb'),i=x.querySelector('.kbt i'),col=i?i.style.background:'var(--dim)',nm=x.firstElementChild.firstChild.textContent;x.removeAttribute('style');x.classList.add('rpc');
      x.innerHTML='<strong>'+esc(nm)+'</strong>'+[0,1].map(function(z){var v0=V[j][z];return '<div class="rph p'+z+'"><em>'+(z?'після реклами':'до реклами')+'</em><span><i style="width:'+(v0>0?Math.max(2,v0/mx*100):0).toFixed(1)+'%;background:'+col+'"></i></span><b>'+esc(B[z].querySelector('b').textContent)+'</b></div>'}).join('')})}
  function hundred(c){var U=c.querySelectorAll('.u1');if(!U.length)return;c.classList.add('hund');var ms=ueMonths(S.ue),full={};(UE.rows||[]).filter(ueIn(ms)).forEach(function(x){if(!(+x.units_full>=+x.units)||!(+x.units>0))return;var o=full[x.channel_name]||(full[x.channel_name]={});ueAdd(o,x,UEK);o.del_net=(o.delivery_pln||0)-(o.delivery_paid_pln||0);o.ret_net=-(o.return_adjust_pln||0)});
    var PT=[['Собівартість','cost_pln','var(--h1)'],['Комісія','commission_pln','var(--h2)'],['Промо','promo_pln','var(--h3)'],['Доставка','del_net','var(--h4)'],['Обробка на складі','handling_pln','var(--h5)'],['Комісія оплати','payment_fee_pln','var(--h6)'],['Повернення','ret_net','var(--h7)'],['Лишається','earn_pln','var(--h8)']],used={};
    Array.prototype.forEach.call(U,function(u){var n=u.querySelector('.u1h b').textContent.trim(),o=full[n],b=u.querySelector('.u1b');if(!o||!b)return;b.innerHTML=PT.map(function(p){var x=100*(+o[p[1]]||0)/o.sale_net_pln;if(!(x>0))return '';used[p[0]]=1;return '<i style="flex:'+x.toFixed(2)+' 0 0;background:'+p[2]+'"'+tipAttr(p[0],[[n,nf(x,1)+' zł','']])+'></i>'}).join('')});
    c.appendChild(E('<div class="legend">'+PT.filter(function(p){return used[p[0]]}).map(function(p){return '<span><i style="background:'+p[2]+'"></i>'+p[0]+'</span>'}).join('')+'</div>'))}
  function th(){return document.documentElement.getAttribute('data-rt')||'teal'}
  function sw(a){var t=a.querySelector('.top');if(!t||t.querySelector('.rsw'))return;t.appendChild(E('<div class="rsw">'+[['teal','Бірюзова'],['light','Світла']].map(function(x){return '<button type="button" data-rt="'+x[0]+'" class="'+(th()===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'))}
  function skin(){var a=document.getElementById('app');if(!a||!D)return;sw(a);a.classList.remove('rgr');
    Array.prototype.forEach.call(document.querySelectorAll('#side [data-go]'),function(b){if(typeof pageEl1!=='function')return;var ok=['tab=sales','tab=goods','tab=el1','tab=el2'].indexOf(b.getAttribute('data-go'))>=0;b.classList.toggle('off',!ok);if(!ok)b.title='У пробі працюють «Продажі» і «Юніт-економіка»'});
    if(S.card||['sales','goods'].indexOf(S.tab)<0||(S.tab==='goods'&&!UE))return;a.classList.add('rgr');
    Array.prototype.forEach.call(a.querySelectorAll(':scope>div[style*="height"]'),function(x){x.remove()});tiles(a);
    if(S.tab==='sales'){var C=Array.prototype.slice.call(a.querySelectorAll(':scope>.card')),ch=C[0],kan=C.filter(function(x){var h=x.querySelector(':scope>h3');return h&&/^(Канали|Джерела)/.test(h.textContent)})[0],fo=a.querySelector(':scope>details'),hm=heat();
      if(ch)ch.classList.add(kan?'s8':'s12');if(kan){kan.classList.add('s4');share(kan)}
      if(hm&&fo){hm.classList.add('s5');a.insertBefore(hm,fo);fo.classList.add('s7')}else if(fo)fo.classList.add('s12')}
    else{Array.prototype.forEach.call(a.querySelectorAll('.card'),function(c){var h=c.querySelector(':scope>h3');if(!h)return;if(/Скільки лишається/.test(h.textContent))pairs(c);if(/Куди йдуть/.test(h.textContent))hundred(c)})}}
  if(typeof FOLD!=='undefined'&&FOLD.sales_goods==null)FOLD.sales_goods=true;
  var R0=render;render=function(){var r=R0.apply(this,arguments);try{skin()}catch(e){console.error('skin',e)}return r};
  var tt;document.addEventListener('click',function(e){var x=e.target.closest;if(!x)return;var b=e.target.closest('[data-rt]');if(b&&b.tagName==='BUTTON'){var v0=b.getAttribute('data-rt');document.documentElement.setAttribute('data-rt',v0);try{localStorage.setItem('rt2',v0)}catch(z){}Array.prototype.forEach.call(document.querySelectorAll('.rsw button,.lkt button'),function(q){q.classList.toggle('on',q.getAttribute('data-rt')===v0)});return}
    var o=e.target.closest('#side .off');if(o){e.stopPropagation();e.preventDefault();var m=document.querySelector('.rto')||document.body.appendChild(E('<div class="rto"></div>'));m.textContent=o.title;m.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){m.classList.remove('on')},2200)}},true);
})();
