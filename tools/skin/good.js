/* «Добрі новини» поруч із тривогами (Ігор 29.12, зауваження №23): той самий вигляд, що й у тривог. Лише тестова сторінка. Пороги показу: товар +50 % і від 3 шт, канал +10 %, заробіток від 80 % собівартості (бажана ціль), реклама Allegro в межах ліміту */
(function(){
  if(!('alv' in S))S.alv='';
  var OLD=pageAlr4,G9=[['top','Головне сьогодні'],['tov','Товар'],['sal','Продажі'],['adv','Реклама'],['unit','Заробіток']];
  function pct(a,b){return b>0?'+'+num(Math.round((a/b-1)*100))+' %':'раніше не було'}
  function row(o){return '<details class="a9r"><summary><i class="a9d ok" title="Добре"></i><span class="a9n"><b>'+esc(o.n)+'</b>'+(o.ch?'<em>'+esc(o.ch)+'</em>':'')+'</span><span class="a9v"><b>'+esc(o.v)+'</b><small>'+esc(o.s)+'</small></span><svg class="a9c" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg></summary><div class="a9x"><ul>'+o.x.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'+(o.go?'<button type="button" class="cbtn" data-go="'+esc(o.go)+'">'+esc(o.gl)+'</button>':'')+'</div></details>'}
  function sum(L){return L.reduce(function(a,o){return a+(o.m||0)},0)}
  function lists(){var c=D.meta.current,q=D.meta.previous,R=[];
    var P={};D.daily.forEach(function(x){if(!x.sku)return;var k=inR(x.d,c)?'a':inR(x.d,q)?'b':0;if(!k)return;var o=P[x.sku]||(P[x.sku]={sku:x.sku,a:0,b:0,na:0,nb:0});o[k]+=+x.units||0;o['n'+k]+=v(x.net)});
    var L=Object.keys(P).map(function(k){return P[k]}).filter(function(o){return o.a>=1.5*o.b&&o.a-o.b>=3&&o.na>o.nb}).map(function(o){return {m:o.na-o.nb,n:pname(o.sku),v:'+'+money(o.na-o.nb),s:'більше продажів',x:['продано '+num(o.a)+' шт, було '+num(o.b),pct(o.a,o.b)].filter(Boolean),go:'card=p:'+o.sku,gl:'Відкрити картку товару'}});
    R.push({c:'tov',k:'g_prod',t:'Товар росте',s:'більше продажів',L:L,one:['товар','товари','товарів']});
    var C={};D.daily.forEach(function(x){var k=inR(x.d,c)?'a':inR(x.d,q)?'b':0;if(!k)return;var n=chName(x.channel)+(x.country?', '+x.country:''),o=C[n]||(C[n]={n:n,a:0,b:0});o[k]+=v(x.net)});
    L=Object.keys(C).map(function(k){return C[k]}).filter(function(o){return o.a>0&&o.a>=1.1*o.b}).map(function(o){return {m:o.a-o.b,n:o.n,v:'+'+money(o.a-o.b),s:'більше продажів',x:['продажі '+money(o.a)+', було '+money(o.b),pct(o.a,o.b)],go:'tab=sales&gp=cur',gl:'Відкрити «Продажі»'}});
    R.push({c:'sal',k:'g_chan',t:'Канал росте',s:'більше продажів',L:L,one:['канал','канали','каналів']});
    var A={},lim=D.meta.adLimitPct||10;(D.adsItems||[]).forEach(function(x){if(!inR(x.d,c)||!x.sku)return;var o=A[x.sku]||(A[x.sku]={sku:x.sku,sp:0,sl:0});o.sp+=v(x.spend);o.sl+=v(x.sales)});
    L=Object.keys(A).map(function(k){return A[k]}).filter(function(o){return o.sl>0&&o.sp>0&&o.sp<=o.sl*lim/100}).map(function(o){return {m:o.sl,n:pname(o.sku),ch:'Allegro',v:money(o.sl),s:'продано з реклами',x:['витрачено '+money(o.sp),'реклама '+nf(100*o.sp/o.sl,1)+' % продажів, ліміт '+lim+' %'],go:'card=p:'+o.sku,gl:'Відкрити картку товару'}});
    R.push({c:'adv',k:'g_alg',t:'Реклама окупається',s:'продано з реклами',L:L,one:['товар','товари','товарів']});
    cr2Load(c);var X=CR2[cr2Key(c)],K=X&&!X.err&&X.creatives||[];
    L=K.filter(function(o){var r=crRk(o);return r&&+r.orders>0&&r.profit>0}).map(function(o){var r=crRk(o);return {m:+r.profit,n:crKat(o)?'Каталог':crName(o),ch:o.platform,v:crPl(r.profit),s:'прибуток',x:[plN(+r.orders,['замовлення','замовлення','замовлень']),'витрачено '+crPl(r.spend),pnT(o.sku,o.product)||''].filter(Boolean),go:crKat(o)?'':'card=c:'+o.key+'@'+o.platform,gl:'Відкрити картку креативу'}});
    R.push({c:'adv',k:'g_cre',t:'Креатив із прибутком',s:'прибуток',L:L,one:['креатив','креативи','креативів']});
    ueLoad();var U={},M=shownM(),fx=S.cur==='eur'&&D.fx?+D.fx:1;((UE||{}).rows||[]).filter(ueIn(M)).forEach(function(x){var k=x.channel+'|'+x.sku,o=U[k]||(U[k]={sku:x.sku,ch:x.channel_name,c:0,e:0,u:0,f:0});o.c+=+x.cost_pln||0;o.e+=+x.earn_full_pln||0;o.u+=+x.units||0;o.f+=+x.units_full||0});
    L=Object.keys(U).map(function(k){return U[k]}).filter(function(o){return o.sku&&o.c>0&&o.u>=3&&o.u===o.f&&o.e>=.8*o.c}).map(function(o){return {m:o.e/fx,n:pname(o.sku),ch:o.ch,v:money(o.e/fx),s:'заробіток за 3 місяці',x:[num(Math.round(100*o.e/o.c))+' % від собівартості','продано '+num(o.u)+' шт','до витрат на рекламу'],go:'card=p:'+o.sku,gl:'Відкрити картку товару'}});
    R.push({c:'unit',k:'g_unit',t:'Заробляє понад 80 % собівартості',s:'за 3 місяці, до реклами',L:L,one:['позиція','позиції','позицій'],wait:!UE&&!UEerr&&window.__tabloUnit});
    R.forEach(function(r){r.L.sort(function(a,b){return b.m-a.m})});return R}
  function page(){var R=lists(),W=R.some(function(r){return r.wait}),F=R.filter(function(r){return r.L.length});
    if(!F.length)return '<div class="card"><div class="mut">'+(W?'Завантаження…':'За цей період помітного зростання немає.')+'</div></div>';
    var top=F.map(function(r){return r.L[0]}),T=G9.map(function(g){var f=F.filter(function(r){return r.c===g[0]}),n=0;f.forEach(function(r){n+=r.L.length});return {c:g[0],t:g[1],F:f,n:g[0]==='top'?top.length:n}}).filter(function(g){return g.n});
    var sel=T.filter(function(g){return g.c===S.alo})[0]||T[0];
    var h='<div class="a9"><div class="a9g">'+T.map(function(g){var f=g.F.length===1&&g.F[0];return '<button type="button" class="card a9t'+(g===sel?' on':'')+'" data-set="alo='+g.c+'"><span class="a9k">'+g.t+'</span><span class="kv">'+(f?(/більше/.test(f.s)?'+':'')+money(sum(f.L)):num(g.n))+'</span><span class="a9m">'+(f?f.s:g.c==='top'?plN(g.n,['новина','новини','новин']).replace(/^\S+\s/,''):'приносять гроші')+'</span><span class="a9s"><span><i class="a9d ok"></i>'+(f?plN(g.n,f.one):'добре')+'</span></span></button>'}).join('')+'</div>';
    var B=sel.c==='top'?[a9box('Найкраще з кожної групи',num(top.length),plN(top.length,['новина','новини','новин']).replace(/^\S+\s/,''),top.map(row),'g_top')]:sel.F.map(function(r){return a9box(r.t,(/більше/.test(r.s)?'+':'')+money(sum(r.L)),r.s,r.L.map(row),r.k)});
    h+=B.length===1?'<div class="a9w one">'+B[0]+'</div>':'<div class="a9w"><div>'+B[0]+'</div><div>'+B.slice(1).join('')+'</div></div>';
    return h+'<div class="a9u">'+gSpan(D.meta.current)+' проти '+gSpan(D.meta.previous)+'</div></div>'}
  /* №24 (Ігор 29.12): тривога це те, що можна виправити сьогодні (рівень «горить»), решта уваги для регулярної роботи. У цифрі їх не змішуємо */
  function part(lv,f){var K=AL3;if(!K)return f();var is=function(a){return (a.level==='горить')===(lv==='горить')},A=(K.active||[]).filter(is),n={};A.forEach(function(a){n[a.rule_code]=(n[a.rule_code]||0)+1});
    AL3=Object.assign({},K,{active:A,closed:(K.closed||[]).filter(is),rules:(K.rules||[]).map(function(r){return Object.assign({},r,{active:n[r.rule_code]||0,fire:lv==='горить'?n[r.rule_code]||0:0})})});try{return f()}finally{AL3=K}}
  function count(lv){return AL3?(AL3.active||[]).filter(function(a){return (a.level==='горить')===(lv==='горить')}).length:0}
  var N0=alrN;alrN=function(){if(!window.__tabloAlertsBot)return N0();al3Load();return count('горить')};
  pageAlr4=function(){if(!window.__tabloAlertsBot)return OLD();var w=S.alv==='w',ok=S.alv==='ok',b=function(k,t,n,on){return '<button type="button" data-set="alv='+k+'" class="'+(on?'on':'')+'">'+t+(n?' <span class="a9q">'+num(n)+'</span>':'')+'</button>'};
    var h=ok?page():part(w?'увага':'горить',OLD);
    if(!ok){var W=w?['увага','уваги','уваг']:['тривога','тривоги','тривог'];h=h.replace(/(<\/i>)(\d[\d\s\u00a0]*) (горить|увага)<\/span>/g,function(m,a,x){return a+plN(+x.replace(/\D/g,''),W)+'</span>'});
      if(w)h=h.replace(/Усе спокійно: сьогодні тривог немає/,'Уваг зараз немає').replace(/Завантаження тривог/,'Завантаження').replace(/>(тривога|тривоги|тривог)</g,function(m,x){return '>'+W[['тривога','тривоги','тривог'].indexOf(x)]+'<'})}
    return '<div class="mtop"><div class="seg">'+b('','Тривоги',count('горить'),!w&&!ok)+b('w','Уваги',count('увага'),w)+b('ok','Добрі новини',0,ok)+'</div></div>'+h};
})();
