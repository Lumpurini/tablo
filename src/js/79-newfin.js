/* Розділ фінансів (слово Ігоря 02.01): шість плиток за період, статті й операції в панелі. Видно лише з правом newfin; дані тільки в пам'яті вкладки:
   нічого не пишемо в браузер, не передаємо Соломії та в зауваження. Плитка і панель беруть готові цифри звіту, тут лише показ */
(function(){
  var NF=null,BUSY=0,WHO='',OPS={},OB={},GAP='<div style="height:16px"></div>',KEY='nfin',TITLE='New Finmap';
  function me(){var u=window.TABLO_USER;return u&&(u.actions||[]).indexOf('newfin')>=0?String(u.email||''):''}
  function wipe(){NF=null;BUSY=0;OPS={};OB={};S.nfm='';S.nfc=''}
  S.nfv=S.nfv||'';var VW=[['','Огляд'],['f','Засновники'],['p','Виплати']];
  function ok(){var w=me();if(w!==WHO){wipe();WHO=w}return !!w&&!!window.__tabloNewfin}
  window.nfOK=ok;
  function load(){if(NF||BUSY)return;var w=WHO;BUSY=1;window.__tabloNewfin().then(function(b){if(w!==WHO)return;NF=b;(b.months||[]).forEach(uaFix);BUSY=0;render()}).catch(function(){if(w!==WHO)return;NF={err:1};BUSY=0;render()})}
  function opLoad(m,c){var k=m+'|'+c,w=WHO;if(OPS[k]||OB[k])return;OB[k]=1;window.__tabloNewfinOps(m,c).then(function(b){if(w!==WHO)return;OPS[k]=b;OB[k]=0;render()}).catch(function(){if(w!==WHO)return;OPS[k]={err:1};OB[k]=0;render()})}
  function z(v){return v==null?'—':(v<=-.5?'−':'')+num(Math.abs(v))+' '+CUR}
  function z2(v){return (v<0?'−':'')+nf(Math.abs(v),2)}
  function p1(v){return v==null?'':(v<0?'−':'')+nf(Math.abs(v),1)+' %'}
  function mo(m){return cap(mName(m))+(m.slice(0,4)===String(new Date().getFullYear())?'':' '+m.slice(0,4))}
  function bad(m){return !m.complete}
  function why(m){return m.complete?'':'У Finmap ще не заповнено'}
  /* Період: один місяць або кілька підряд до останнього заповненого; «рік» з січня. Порівняння: такий самий відрізок перед ним, рік тому або вибраний місяць */
  function done(){return NF.months.filter(function(m){return m.complete})[0]||NF.months[0]}
  function at(k){return NF.months.filter(function(m){return m.month===k})[0]}
  function back(k,n){return addM(k.slice(0,7),-n)+'-01'}
  function span(k,n){var L=[];for(var i=0;i<n;i++){var m=at(back(k,i));if(!m)return null;L.push(m)}return L}
  function name(L){var a=L[L.length-1].month,b=L[0].month;return L.length===1?mo(b):cap(mName(a))+(a.slice(0,4)===b.slice(0,4)?'':' '+a.slice(0,4))+' – '+mName(b)+' '+b.slice(0,4)}
  function tag(L){var a=L[L.length-1].month,b=L[0].month,q=function(m){return cap(mName(m)).slice(0,3)};return (L.length===1?'':q(a)+(a.slice(0,4)===b.slice(0,4)?'':' '+a.slice(2,4))+'–')+q(b)+' '+b.slice(2,4)}
  function art0(x){return [x.type,x.group,x.category].join('|')}
  /* сума місяців: цифри звіту складаються, відсотки рахуються від складених продажів */
  function agg(L){if(!L||!L.length)return null;var o={ms:L,name:name(L),tag:tag(L),complete:L.every(function(m){return m.complete}),sales:0,gross_profit:0,margin_after_variable:0,ebitda:0,income:0,cost:0,ua:0,uaz:0,C:{}};
    L.forEach(function(m){if(m.ua){o.ua+=+m.ua.uah||0;if(m.ua.pln==null)o.uaz=null;else if(o.uaz!=null)o.uaz+=+m.ua.pln}['sales','gross_profit','margin_after_variable','ebitda'].forEach(function(f){o[f]+=+m[f]||0});(m.categories||[]).forEach(function(x){if(!x.in_report)return;o[x.type==='income'?'income':'cost']+=+x.sum;var k=art0(x);o.C[k]=(o.C[k]||0)+(+x.sum)})});
    o.p=function(f){return o.sales>0?100*o[f]/o.sales:null};return o}
  function spans(){var k=done().month,y=+k.slice(5,7);return [[3,'Останні 3 місяці'],[6,'Останні 6 місяців'],[y,'З початку '+k.slice(0,4)+' року','y']].filter(function(x){return x[0]>1&&span(k,x[0])}).map(function(x){return {k:x[2]||String(x[0]),n:x[0],t:x[1]}})}
  function cur(){var q=spans().filter(function(x){return x.k===S.nfm})[0];return agg(q?span(done().month,q.n):[at(S.nfm)||done()])}
  function cmps(c){var k=c.ms[0].month,n=c.ms.length,R=[],U={},p=span(back(k,n),n),y=span(back(k,12),n);
    if(p){R.push({k:'p',L:p});U[p[0].month]=1}if(y&&!U[y[0].month]){R.push({k:'y',L:y});U[y[0].month]=1}
    if(n===1)NF.months.forEach(function(m){if(m.month!==k&&!U[m.month])R.push({k:m.month,L:[m]})});return R}
  function prev(c){if(S.nfc==='no')return null;var R=cmps(c),q=R.filter(function(x){return x.k===S.nfc})[0]||R.filter(function(x){return x.k==='p'})[0];return q?agg(q.L):null}
  var K={sales:['Продажі','sales',0],gross:['Валовий прибуток','gross_profit',1],margin:['Маржа після змінних витрат','margin_after_variable',1,'Маржа'],cost:['Витрати','cost',1],ebitda:['Звіт про прибуток','ebitda',1,'EBITDA'],ua:['Передано з України','ua',0],bal:['Баланс','bal',0]};
  function val(m,f){return f==='ua'?(m.ua?+m.ua.uah:0):f==='cost'?(m.categories||[]).reduce(function(t,x){return t+(x.in_report&&x.type==='expense'?+x.sum:0)},0):m[f]}
  /* різниця: у відсотках, а де було чи стало від'ємне, у грошах; для витрат зростання погане */
  function diff(v,b,inv){var d=v-b,t=b>0&&v>=0?nf(Math.abs(d)/b*100,Math.abs(d)/b<.1?1:0)+' %':num(Math.abs(d))+' '+CUR;if(Math.abs(d)<.5)return '<span class="pill na">0 %</span>';return '<span class="pill '+((d>0)!==!!inv?'up':'down')+'">'+(d>0?'+':'−')+t+'</span>'}
  /* гривні, оплачені з України: усе, що вийшло з гривневої каси; не залишок і до грошей на рахунках не входить */
  function uh(v){return (v<=-.5?'−':'')+num(Math.abs(v))+' ₴'}
  function bars(k,c){var L=NF.months.slice(0,Math.max(6,Math.min(12,NF.months.indexOf(c.ms[c.ms.length-1])+1))).reverse(),f=K[k][1],V=L.map(function(m){return val(m,f)}).concat([0]),hi=Math.max.apply(null,V),lo=Math.min.apply(null,V),r=(hi-lo)||1;
    return '<div class="nfb'+(L.length>6?' x':'')+'">'+L.map(function(m){var v=val(m,f),h=Math.max(2,Math.abs(v)/r*100),b=v<0?(-lo/r*100-h):(-lo/r*100);return '<div class="'+(c.ms.indexOf(m)>=0?'on':'')+(bad(m)?' q':'')+'"'+tipAttr(mo(m.month),[[K[k][3]||K[k][0],k==='ua'?uh(v):z(v),'']],why(m))+'><p><i class="'+(v<0?'n':'')+'" style="height:'+h.toFixed(1)+'%;bottom:'+Math.max(0,b).toFixed(1)+'%"></i></p><span>'+cap(mName(m.month)).slice(0,3)+'</span></div>'}).join('')+'</div>'}
  function tile(k,c,b){var a=K[k],v=c[a[1]],s=(b&&!bad(c)&&!bad(b)?diff(v,b[a[1]],k==='cost'):'')+(a[2]?'<span>'+p1(c.p(a[1]))+' від продажів</span>':'');
    return '<div class="card nft" data-pn="n:'+k+'" tabindex="0"><div class="nfh">'+(a[3]||a[0])+'</div><div class="nfv'+(v<0?' neg':'')+'">'+z(v)+'</div><div class="nfs">'+(s||'&nbsp;')+'</div>'+bars(k,c)+'</div>'}
  /* частину документів Діловода Finmap може ще не мати: показуємо її окремим рядком, злотих для такого місяця немає */
  function uaFix(m){var u=m.ua;if(!u||u.fix)return;u.fix=1;var I=u.items=u.items||[],d=+u.uah-I.reduce(function(t,x){return t+(+x.uah)},0);if(Math.abs(d)>=1){u.pln=null;I.push({category:'Ще не рознесено у Finmap',uah:d,pln:null})}}
  function uaTile(c,b){if(!NF.months.some(function(m){return m.ua}))return '';return '<div class="card nft nfua'+(NF.months.some(function(m){return m.balance})?' nfh2':'')+'" data-pn="n:ua" tabindex="0"><div><div class="nfh">Передано з України</div><div class="nfv">'+uh(c.ua)+'</div><div class="nfs">'+(b&&!bad(c)&&!bad(b)?diff(c.ua,b.ua).replace(CUR,'₴').replace(/pill (up|down)/,'pill na'):'')+(c.uaz==null?'':'<span>≈ '+z(c.uaz)+'</span>')+'</div></div>'+bars('ua',c)+'</div>'}
  function uaBody(c){var U={},L=[];c.ms.forEach(function(m){((m.ua||{}).items||[]).forEach(function(x){var q=U[x.category];if(!q)L.push(q=U[x.category]={n:x.category,u:0,p:0});q.u+=+x.uah;if(x.pln==null)q.p=null;else if(q.p!=null)q.p+=+x.pln})});L.sort(function(p,q){return q.u-p.u});
    var row=function(t,u,p,k,s){return '<tr'+(k?' class="'+k+'"':'')+'><td>'+t+(s?'<div class="mut">'+s+'</div>':'')+'</td><td class="r">'+uh(u)+'</td><td class="r mut">'+z(p)+'</td></tr>'};
    return '<div class="card"><h3>'+c.name+'</h3><table class="pnt"><tbody>'+L.map(function(x){return row(esc(x.n),x.u,x.p)}).join('')+row('Разом',c.ua,c.uaz,'on')+'</tbody></table></div>'+GAP+'<div class="card"><h3>За місяцями</h3><table class="pnt"><tbody>'+NF.months.map(function(m){var u=m.ua;return row(mo(m.month),u?+u.uah:0,u?u.pln:0,c.ms.indexOf(m)>=0?'on':'',u&&!u.closed?'Місяць ще не закрито':'')}).join('')+'</tbody></table></div>'}
  /* Баланс на кінець періоду: є в компанії = винні + власні кошти. Рядки й назви дає база; порівняння з кінцем іншого періоду */
  function side(B,k){return (B.lines||[]).reduce(function(t,x){return t+(x.side===k?+x.sum:0)},0)}
  function balOf(c){return c&&c.ms[0].balance||null}
  function balBad(B){return Math.abs(side(B,'asset')-side(B,'debt')-side(B,'equity'))>=1}
  function balDay(c){var d=balOf(c).as_of;return d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):''}
  function balNote(B){return (B.confirmed?'':'<span class="pill wa nfw">Склад рядків ще не підтверджено</span>')+(B.complete===false?'<span class="pill wa nfw">Місяць ще не закрито</span>':'')+(balBad(B)?'<span class="pill down nfw">Баланс не сходиться</span>':'')}
  function balTile(c,b){if(!NF.months.some(function(m){return m.balance}))return '';var B=balOf(c),P=balOf(b);
    if(!B)return '<div class="card nft nfbt"><div class="nfh">Баланс</div><div class="nfs">За цей період балансу ще немає</div></div>';
    return '<div class="card nft nfbt" data-pn="n:bal" tabindex="0"><div class="nfh">Баланс</div><div class="nfv'+(side(B,'equity')<0?' neg':'')+'">'+z(side(B,'equity'))+'</div><div class="nfs">'+(P?diff(side(B,'equity'),side(P,'equity')):'')+'<span>власні кошти на '+balDay(c)+'</span></div><div class="nfl"><div><span>Є в компанії</span><b>'+z(side(B,'asset'))+'</b></div><div><span>Компанія винна</span><b>'+z(side(B,'debt'))+'</b></div></div>'+(balNote(B)?'<div class="nfbn">'+balNote(B)+'</div>':'')+'</div>'}
  function balBody(c,b){var B=balOf(c),P=balOf(b);if(!B)return '<div class="card"><div class="mut">За цей період балансу ще немає.</div></div>';
    var sec=function(k,t,inv){var G=[],U={};[[B,'v'],[P,'w']].forEach(function(q){if(q[0])(q[0].lines||[]).forEach(function(x){if(x.side!==k)return;var i=x.group+'|'+x.name,o=U[i];if(!o){o=U[i]={n:x.name,g:x.group,v:0,w:0};var g=G.filter(function(y){return y.n===x.group})[0];if(!g)G.push(g={n:x.group,L:[]});g.L.push(o)}o[q[1]]+=+x.sum;if(x.estimate)o.e=1})});
      var sum=function(L,f){return L.reduce(function(t,x){return t+x[f]},0)};
      return G.map(function(g){return (g.n===t||g.L.length===1&&g.L[0].n===g.n?'':line(esc(g.n),sum(g.L,'v'),P?sum(g.L,'w'):null,{cls:'nfgr',inv:inv}))+g.L.map(function(x){return line(esc(x.n)+(x.e?' <span class="mut">оцінка</span>':''),x.v,P?x.w:null,{cls:g.L.length===1&&x.n===g.n?'nfgr':'nfin1',inv:inv})}).join('')}).join('')+line(t,side(B,k),P?side(P,k):null,{cls:'on',inv:inv})};
    return (balNote(B)?'<div class="nfn nfbn">'+balNote(B)+'</div>':'')+'<div class="card"><h3>На '+balDay(c)+'</h3><table class="pnt nft2">'+head({tag:balDay(c)},P?{tag:balDay(b)}:null)+'<tbody>'+sec('asset','Усього є')+sec('debt','Усього винні',1)+sec('equity','Власні кошти')+'</tbody></table></div>'+GAP+
      '<div class="card"><h3>За місяцями</h3><table class="pnt nft3"><thead><tr><th></th><th class="r">Є</th><th class="r">Винні</th><th class="r">Власні</th></tr></thead><tbody>'+NF.months.filter(function(m){return m.balance}).map(function(m){var q=m.balance;return '<tr'+(m===c.ms[0]?' class="on"':'')+'><td>'+mo(m.month)+'</td>'+['asset','debt','equity'].map(function(k){return '<td class="r">'+z(side(q,k)).replace(' '+CUR,'')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
  /* Засновники: скільки дано в позику й скільки вкладено на кінець періоду. Групи «людина + вид» дає база, поділу не додумуємо */
  function fGroups(){var G=[];(NF.founders||[]).forEach(function(x){var g=G.filter(function(y){return y.p===x.person&&y.k===x.kind})[0];if(!g)G.push(g={p:x.person,k:x.kind,L:[]});g.L.push(x)});return G}
  function fAt(x,k){var v=0,b='';(x.months||[]).forEach(function(m){if(m.month<=k&&m.month>=b){b=m.month;v=+m.balance}});return v}
  function fSum(g,k){return g.L.reduce(function(t,x){return t+fAt(x,k)},0)}
  function fWord(k){return k==='позика'?'Позика компанії':k==='вкладення'?'Вкладено в компанію':cap(String(k))}
  function fOf(k){return fGroups().filter(function(g){return !k||g.k===k})}
  function fTot(k,m){return fOf(k).reduce(function(t,g){return t+fSum(g,m)},0)}
  function start(c){return back(c.ms[c.ms.length-1].month,1)}
  function chg(d,u){return Math.abs(d)>=.5?'<span class="pill na">'+(d>0?'+':'−')+num(Math.abs(d))+' '+(u||CUR)+' за період</span>':''}
  /* стовпчики за останні місяці: що додалось у кожному */
  function cols(F,c,fmt,t,part){var L=NF.months.slice(0,Math.max(6,Math.min(12,NF.months.indexOf(c.ms[c.ms.length-1])+1))).reverse(),V=L.map(function(m){return F(m.month)}),hi=Math.max.apply(null,V.concat([0])),lo=Math.min.apply(null,V.concat([0])),r=(hi-lo)||1;
    return '<div class="nfb'+(L.length>6?' x':'')+'">'+L.map(function(m,i){var v=V[i],h=Math.max(2,Math.abs(v)/r*100),b=v<0?(-lo/r*100-h):(-lo/r*100);var q=part&&part(m.month);return '<div class="'+(c.ms.indexOf(m)>=0?'on':'')+(q?' nfpt':'')+'"'+tipAttr(mo(m.month)+(q?', неповні':''),[[t,fmt(v),'']],'')+'><p><i class="'+(v<0?'n':'')+'" style="height:'+h.toFixed(1)+'%;bottom:'+Math.max(0,b).toFixed(1)+'%"></i></p><span>'+cap(mName(m.month)).slice(0,3)+'</span></div>'}).join('')+'</div>'}
  function fPage(c){var G=fGroups(),e=c.ms[0].month,a=start(c);if(!G.length)return '<div class="card"><div class="mut">Даних ще немає.</div></div>';
    var P=[];G.forEach(function(g){if(P.indexOf(g.p)<0)P.push(g.p)});
    var T=function(k,t){var v=fTot(k,e);return '<div class="card nft nf3" data-pn="n:fk|'+(k==='позика'?0:1)+'" tabindex="0"><div class="nfh">'+t+'</div><div class="nfv">'+z(v)+'</div><div class="nfs">'+(chg(v-fTot(k,a))||'&nbsp;')+'</div>'+cols(function(m){return fTot(k,m)},c,z,'На кінець місяця')+'</div>'};
    return T('позика','Компанія винна засновникам')+T('вкладення','Вкладено засновниками')+P.map(function(p,i){return '<div class="card nft" data-pn="n:fp|'+i+'" tabindex="0"><div class="nfh">'+esc(p)+'</div>'+G.filter(function(g){return g.p===p}).map(function(g){var v=fSum(g,e);return '<div class="nfpp"><div class="nfs">'+fWord(g.k)+'</div><div class="nfv">'+z(v)+'</div>'+chg(v-fSum(g,a))+'</div>'}).join('')+'</div>'}).join('')}
  function fBody(c,id){var q=id.split('|'),P=[];fGroups().forEach(function(g){if(P.indexOf(g.p)<0)P.push(g.p)});var G=q[0]==='fp'?fGroups().filter(function(g){return g.p===P[+q[1]]}):fOf(q[1]==='0'?'позика':'вкладення'),e=c.ms[0].month,a=back(c.ms[c.ms.length-1].month,1);
    return G.map(function(g){var T=NF.months.filter(function(m){return g.L.some(function(x){return (x.months||[]).some(function(y){return y.month===m.month})})}),ret=g.k==='позика'&&g.L.some(function(x){return +x.minus>0}),
        mv=function(k,f){return g.L.reduce(function(t,x){var y=(x.months||[]).filter(function(q){return q.month===k})[0];return t+(y?+y[f]:0)},0)},v=fSum(g,e);
      return '<div class="card"><h3>'+esc(g.p)+'</h3><div class="mut nfn">'+fWord(g.k)+', на кінець періоду'+(g.L.some(function(x){return x.estimate})?'. Поділ між засновниками за записом у Finmap':'')+'</div><table class="pnt nft2"><thead><tr><th></th><th class="r">Усього</th><th class="r">За період</th></tr></thead><tbody>'+
        (g.L.length>1?g.L.map(function(x){var q=fAt(x,e);return '<tr><td>'+esc(x.item)+'</td><td class="r">'+z(q)+'</td><td class="r mut">'+z(q-fAt(x,a))+'</td></tr>'}).join(''):'')+'<tr class="on"><td>'+(g.L.length>1?'Разом':esc(g.L[0].item))+'</td><td class="r">'+z(v)+'</td><td class="r">'+z(v-fSum(g,a))+'</td></tr></tbody></table>'+
        '<table class="pnt nft2 nffm"><thead><tr><th>Місяць</th><th class="r">'+(ret?'Дано':'За місяць')+'</th>'+(ret?'<th class="r">Повернуто</th>':'')+'<th class="r">Усього</th></tr></thead><tbody>'+T.map(function(m){var k=m.month;return '<tr'+(c.ms.indexOf(m)>=0?' class="on"':'')+'><td>'+mo(k)+'</td><td class="r">'+z(ret?mv(k,'plus'):mv(k,'plus')-mv(k,'minus'))+'</td>'+(ret?'<td class="r">'+z(mv(k,'minus'))+'</td>':'')+'<td class="r">'+z(fSum(g,k))+'</td></tr>'}).join('')+'</tbody></table></div>'}).join(GAP)}
  /* Виплати з України: гривні з Діловода. Вид і отримувача визначає база; тут лише показ */
  var YK=[['зарплата','Зарплата'],['не зарплата','Інші виплати'],['нерозпізнане','Нерозпізнане']];
  /* людина чи сервіс = вид і назва; рядків може бути два: з України (гривні й злоті) і з польського банку (лише злоті) */
  function yG(){if(NF.Y)return NF.Y;var U={},L=[];(NF.payouts||[]).forEach(function(x){var k=x.kind+'|'+x.name;if(!U[k]){U[k]={kind:x.kind,name:x.name,R:[]};L.push(U[k])}U[k].R.push(x)});return NF.Y=L}
  function yOf(k){return yG().filter(function(x){return !k||x.kind===k})}
  /* p злоті, u гривні, n кількість, inc: частину документів ще не рознесено у Finmap, злоті неповні */
  function ySum(L,ms){var o={p:0,u:0,n:0,inc:false,b:false};L.forEach(function(g){g.R.forEach(function(x){(x.months||[]).forEach(function(m){if(ms.indexOf(m.month)<0)return;o.p+=+m.pln||0;o.u+=+m.uah||0;o.n+=+m.count||0;if(m.pln_complete===false||m.pln==null)o.inc=true;if(x.source==='банк')o.b=true})})});return o}
  function yMs(c){return c?c.ms.map(function(m){return m.month}):null}
  function yName(x){return x.kind==='нерозпізнане'?'Нерозпізнане':x.name}
  function yz(o){return o.p||!o.inc?z(o.p):'—'}
  function yu(o){return o.u?uh(o.u):''}
  var PT=' <span class="pill wa">неповні</span>';
  function yRows(L,M,B){var inc=ySum(L,M).inc,f=inc?'u':'p';return L.map(function(x){return [x,ySum([x],M),B?ySum([x],B):null]}).filter(function(q){return q[1].n||q[2]&&q[2].n}).sort(function(p,q){return q[1][f]-p[1][f]||q[1].p-p[1].p})}
  function yBars(L,c){var M=yMs(c),inc=ySum(L,M).inc,R=yRows(L,M),w=function(o){return inc?o.u:o.p},hi=Math.max.apply(null,R.map(function(q){return w(q[1])}).concat([1]));
    return R.length?'<div class="nfy">'+R.map(function(q){return '<div data-pn="n:yn|'+yG().indexOf(q[0])+'" tabindex="0"><span>'+esc(yName(q[0]))+'</span><em>'+yu(q[1])+'</em><b>'+yz(q[1])+'</b><i><u style="width:'+Math.max(1,w(q[1])/hi*100).toFixed(1)+'%"></u></i></div>'}).join('')+'</div>':'<div class="nfs">За цей період виплат немає</div>'}
  function yPage(c,b){if(!(NF.payouts||[]).length)return '<div class="card"><div class="mut">Даних ще немає.</div></div>';var M=yMs(c),B=yMs(b);
    var T=function(k,t,L){var v=ySum(L,M),w=B?ySum(L,B):null,only=v.inc&&(!v.p||c.ms.length===1);return '<div class="card nft" data-pn="n:y'+k+'" tabindex="0"><div class="nfh">'+t+'</div><div class="nfv">'+(only?uh(v.u):z(v.p))+'</div><div class="nfs">'+(v.inc?(only?'<span class="pill wa">злоті ще не рознесено</span>':'<span class="pill wa">злоті неповні</span>'):w&&!w.inc?diff(v.p,w.p).replace(/pill (up|down)/,'pill na'):'')+(!only&&v.u?'<span>'+uh(v.u)+'</span>':'')+'</div>'+cols(function(m){return ySum(L,[m]).p},c,function(x){return z(x)},t,function(m){return ySum(L,[m]).inc})+'</div>'},S1=yOf('зарплата'),S2=yOf().filter(function(x){return x.kind!=='зарплата'});
    return T('g','Усі виплати',yOf())+T('s|0','Зарплата',S1)+T('s|1','Інші виплати',S2)+'<div class="card nft nf3 nfyc"><div class="nfh">Зарплата за людьми</div>'+yBars(S1,c)+'</div><div class="card nft nf3 nfyc"><div class="nfh">Інші виплати за назвами</div>'+yBars(S2,c)+'</div>'}
  function yBody(c,b,id){var M=yMs(c),B=yMs(b),q=id.split('|');
    var ln=function(t,v,w,o){o=o||{};var d=w?v.p-w.p:0;return '<tr'+(o.cls?' class="'+o.cls+'"':'')+(o.pn?' data-pn="'+o.pn+'" tabindex="0"':'')+'><td>'+t+'</td><td class="r mut'+U+'">'+yu(v)+'</td><td class="r">'+yz(v)+'</td>'+(w==null?'':'<td class="r mut nfo1">'+yz(w)+'</td><td class="r">'+(v.inc||w.inc?'—':Math.abs(d)<.5?'0':(d>0?'+':'−')+num(Math.abs(d)))+'</td>')+'</tr>'};
    var mon=function(L){var T=NF.months.filter(function(m){return ySum(L,[m.month]).n});return '<div class="card"><h3>За місяцями</h3><table class="pnt nfc nft2"><tbody>'+T.map(function(m){var v=ySum(L,[m.month]);return '<tr'+(M.indexOf(m.month)>=0?' class="on"':'')+'><td>'+mo(m.month)+(v.inc?PT:'')+'</td><td class="r mut nfo1">'+num(v.n)+' '+plu(v.n,'виплата','виплати','виплат')+(L.length===1&&v.b?(v.u?', частина з банку':', з банку'):'')+'</td><td class="r mut">'+yu(v)+'</td><td class="r">'+yz(v)+'</td></tr>'}).join('')+'</tbody></table></div>'};
    var U=' nfo1';if(q[0]==='yn'){var x=yG()[+q[1]];return x?mon([x]):''}
    var KS=q[0]==='yg'?YK:q[1]==='0'?YK.slice(0,1):YK.slice(1),all=[];KS.forEach(function(k){all=all.concat(yOf(k[0]))});if(ySum(all,M).inc){b=B=null;U=''}
    var rows=KS.map(function(k){var L=yOf(k[0]),R=yRows(L,M,B);if(!R.length)return '';
      return (KS.length>1&&k[0]!=='нерозпізнане'?ln(k[1],ySum(L,M),B?ySum(L,B):null,{cls:'nfgr'}):'')+R.map(function(y){return ln(esc(yName(y[0])),y[1],y[2],{cls:'pnr',pn:'n:yn|'+yG().indexOf(y[0])})}).join('')}).join(''),t=ySum(all,M);
    return '<div class="card"><h3>'+c.name+(t.inc?PT.replace('неповні','злоті неповні'):'')+'</h3><table class="pnt nfc nft2">'+head(c,b).replace('<th></th>','<th></th><th class="r'+U+'">Гривні</th>').replace(U?'\0':'>'+c.tag+'<','>Злоті<')+'<tbody>'+rows+ln('Разом',t,B?ySum(all,B):null,{cls:'on'})+'</tbody></table></div>'+GAP+mon(all)}
  function subTitle(id){var q=id.split('|');if(q[0]==='fk')return q[1]==='0'?'Компанія винна засновникам':'Вкладено засновниками';if(q[0]==='fp'){var P=[];fGroups().forEach(function(g){if(P.indexOf(g.p)<0)P.push(g.p)});return esc(P[+q[1]]||'Засновники')}
    if(q[0]==='yg')return 'Усі виплати';if(q[0]==='ys')return q[1]==='0'?'Зарплата':'Інші виплати';var x=yG()[+q[1]];return x?esc(yName(x)):'Виплати'}
  function asof(){var t=NF.money.as_of?new Date(NF.money.as_of):null;return t&&!isNaN(t)?t.toLocaleDateString('uk-UA',{day:'2-digit',month:'2-digit',timeZone:CFG.tz})+', '+t.toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit',timeZone:CFG.tz}):''}
  /* банківські рахунки одним рядком, решта поіменно: з чого складається сума */
  function money(){var q=NF.money,L=[['Банк',q.bank_pln]].concat(NF.accounts.filter(function(a){return a.in_money&&!a.bank&&Math.abs(a.balance_pln)>=.5}).map(function(a){return [a.account,a.balance_pln]}));return '<div class="card nft" data-pn="n:money" tabindex="0"><div class="nfh">Гроші на рахунках <span class="pill na">оцінка</span></div><div class="nfv'+(q.all_pln<0?' neg':'')+'">'+z(q.all_pln)+'</div><div class="nfl">'+L.map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+z(x[1])+'</b></div>'}).join('')+'</div><div class="nfs nfa">Станом на '+asof()+'</div></div>'}
  window.pageNewfin=function(){if(!ok())return '<div class="card"><div class="mut">Немає доступу до цього розділу.</div></div>';load();
    if(!NF||NF.err)return '<div class="card"><div class="mut">'+(NF?'Не вдалося отримати дані. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
    if(!NF.months.length)return '<div class="card"><div class="mut">Даних ще немає.</div></div>';
    var c=cur(),b=prev(c),w=why(c)||(b?why(b):''),ct=(NF.meta||{}).control||{},R=cmps(c);
    var V=VW.filter(function(x){return x[0]===S.nfv&&(x[0]!=='f'||(NF.founders||[]).length)&&(x[0]!=='p'||(NF.payouts||[]).length)})[0]?S.nfv:'';
    return ((NF.founders||[]).length||(NF.payouts||[]).length?'<div class="nfvw" role="tablist">'+VW.map(function(x){return '<button type="button" role="tab" aria-selected="'+(x[0]===V)+'" class="'+(x[0]===V?'on':'')+'" data-set="nfv='+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>':'')+'<div class="gbar">'+dd('',c.ms.length>1?spans().filter(function(x){return x.k===S.nfm})[0].t:c.name,spans().map(function(x){return {t:x.t,on:x.k===S.nfm,set:'nfm='+x.k}}).concat(NF.months.map(function(m){return {t:mo(m.month),s:why(m),on:c.ms.length===1&&m===c.ms[0],set:'nfm='+m.month}})))+
      (R.length&&V!=='f'?dd('Порівняти',b?b.name:'ні',R.map(function(x){return {t:name(x.L),s:x.L.every(function(m){return m.complete})?'':'У Finmap ще не заповнено',on:!!b&&b.ms[0]===x.L[0],set:'nfc='+x.k}}).concat([{t:'Не порівнювати',on:!b,set:'nfc=no'}])):'')+
      (V?'':'<button class="nfp" type="button" data-pn="n:ebitda">Звіт за статтями</button>')+(w&&V!=='p'?'<span class="pill wa nfw">'+w+'</span>':'')+(ct.ok===false?'<span class="pill down nfw">Звірка з контрольними цифрами не сходиться</span>':'')+'</div>'+
      '<div class="nfx nfz"><div class="nfg">'+(V==='f'?fPage(c):V==='p'?yPage(c,b):tile('sales',c,b)+tile('gross',c,b)+tile('margin',c,b)+tile('cost',c,b)+tile('ebitda',c,b)+money()+uaTile(c,b)+balTile(c,b))+'</div></div>'};
  /* в адресі сторінки лише місяць і номер статті в загальному переліку, без назв */
  function list(){if(NF.A)return NF.A;var U={},L=[];NF.months.forEach(function(m){(m.categories||[]).forEach(function(x){var k=art0(x);if(x.in_report&&!U[k]){U[k]=1;L.push(x)}})});return NF.A=L}
  function art(id){return NF&&NF.months?list()[+id.split('|').pop()]:null}
  function cell(v,inv){return Math.abs(v)<.5?'<td class="r mut nfd">0</td>':'<td class="r nfd '+((v>0)!==!!inv?'nfu':'nfn1')+'">'+(v>0?'+':'−')+num(Math.abs(v))+'</td>'}
  function line(t,v,w,o){o=o||{};return '<tr'+(o.cls?' class="'+o.cls+'"':'')+(o.pn?' data-pn="'+o.pn+'" tabindex="0"':'')+'><td>'+t+'</td><td class="r">'+z(v)+'</td>'+(w==null?'':'<td class="r mut nfo1">'+z(w)+'</td>'+cell(v-w,o.inv))+'</tr>'}
  function head(c,b){return '<thead><tr><th></th><th class="r">'+c.tag+'</th>'+(b?'<th class="r nfo1">'+b.tag+'</th><th class="r">Різниця</th>':'')+'</tr></thead>'}
  /* статті за групами: вибраний період поруч із тим, з яким порівнюємо; pos: витрати додатними числами */
  function groups(T,c,b,pos){var G=[];T.forEach(function(x){var k=art0(x),e=(x.type==='income'||pos)?1:-1,v=e*(c.C[k]||0),w=b?e*(b.C[k]||0):null;if(!v&&!w)return;var g=G.filter(function(y){return y.n===x.group&&y.y===x.type})[0];if(!g)G.push(g={n:x.group,y:x.type,L:[],v:0,w:0});g.L.push([x,v,w]);g.v+=v;g.w+=w||0});
    G.forEach(function(g){g.L.sort(function(p,q){return Math.abs(q[1])-Math.abs(p[1])})});G.sort(function(p,q){return p.y===q.y?Math.abs(q.v)-Math.abs(p.v):p.y==='income'?-1:1});
    return G.map(function(g){return (g.L.length===1&&g.L[0][0].category===g.n?'':line(esc(g.n),g.v,b?g.w:null,{cls:'nfgr',inv:pos}))+g.L.map(function(x){var n=list().indexOf(x[0]);return line(esc(x[0].category),x[1],x[2],{cls:g.L.length===1&&g.L[0][0].category===g.n?'pnr nfgr':'pnr',pn:'n:'+(c.ms.length===1&&x[1]?'o|'+c.ms[0].month:'a')+'|'+n,inv:pos})}).join('')}).join('')}
  function months(k){var a=K[k];return '<div class="card"><h3>За місяцями</h3><table class="pnt"><tbody>'+NF.months.map(function(m){var v=val(m,a[1]);return '<tr'+(bad(m)?' class="nfq"':'')+'><td>'+mo(m.month)+(why(m)?'<div class="mut">'+why(m)+'</div>':'')+'</td>'+(a[2]?'<td class="r mut">'+(m.sales>0?p1(100*v/m.sales):'')+'</td>':'')+'<td class="r"><b>'+z(v)+'</b></td></tr>'}).join('')+'</tbody></table></div>'}
  function artMonths(x,n,sel){var k=art0(x);return '<div class="card"><h3>За місяцями</h3><table class="pnt nfc"><tbody>'+NF.months.map(function(m){var q=(m.categories||[]).filter(function(y){return art0(y)===k})[0],v=q?+q.sum:0;return '<tr class="'+(v?'pnr':'')+(sel.indexOf(m)>=0?' on':'')+(bad(m)?' nfq':'')+'"'+(v?' data-pn="n:o|'+m.month+'|'+n+'" tabindex="0"':'')+'><td>'+mo(m.month)+'</td><td class="r">'+z(v)+'</td></tr>'}).join('')+'</tbody></table></div>'}
  window.nfTitle=function(id){if(/^(f[pk]|y[sgn])/.test(id))return NF&&NF.months?subTitle(id):'Деталі';return id==='money'?'Гроші на рахунках':/^[oa]\|/.test(id)?esc((art(id)||{}).category||'Деталі'):K[id]?K[id][0]:'Деталі'};
  window.nfBody=function(id){return '<div class="nfx">'+(S.tab===KEY?body(id):'')+'</div>'};
  function body(id){if(!ok()||!NF||NF.err||!NF.months.length)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    if(id==='money')return '<div class="mut nfn">Станом на '+asof()+'. Валютні рахунки перераховано за курсом Finmap, тому сума є оцінкою.</div><div class="card"><table class="pnt"><thead><tr><th>Рахунок</th><th class="r">Залишок</th><th class="r">'+CUR+'</th></tr></thead><tbody>'+NF.accounts.map(function(a){return '<tr'+(a.in_money?'':' class="nfq"')+'><td>'+esc(a.account)+(a.in_money?'':'<div class="mut">до суми не входить</div>')+'</td><td class="r">'+z2(a.balance)+' '+esc(a.currency)+'</td><td class="r"><b>'+(a.estimate?'≈ ':'')+(a.balance_pln<=-.5?'−':'')+num(Math.abs(a.balance_pln))+'</b></td></tr>'}).join('')+'<tr class="on"><td>Разом</td><td></td><td class="r">'+z(NF.money.all_pln)+'</td></tr></tbody></table></div>';
    if(/^a\|/.test(id)){var y=art(id);return y?artMonths(y,+id.slice(2),cur().ms):''}
    if(/^o\|/.test(id)){var q=art(id),m=id.split('|')[1],c=q&&q.category;if(!c||!at(m))return '';var O=OPS[m+'|'+c];if(!O){opLoad(m,c);return '<div class="card"><div class="mut">Завантаження…</div></div>'}if(O.err)return '<div class="card"><div class="mut">Не вдалося отримати операції. Відкрийте панель за хвилину.</div></div>';
      var t=0;O.lines.forEach(function(x){t+=x.type==='income'?+x.sum_pln:-x.sum_pln});
      return '<div class="mut nfn">'+mo(m)+', '+num(O.lines.length)+' '+plu(O.lines.length,'рядок','рядки','рядків')+'</div><div class="card"><table class="pnt nfo"><tbody>'+O.lines.map(function(x){var s=x.type==='income'?+x.sum_pln:-x.sum_pln;return '<tr><td class="mut">'+dm(x.accrual_day)+'</td><td>'+esc(x.counterparty||x.comment||x.account||'Без опису')+(x.counterparty&&x.comment?'<div class="mut">'+esc(x.comment)+'</div>':'')+(x.channel?'<div class="mut">'+esc(x.channel)+'</div>':'')+'</td><td class="r"><b>'+z2(s)+'</b>'+(x.currency&&x.currency!=='PLN'?'<div class="mut">'+z2(+x.sum)+' '+esc(x.currency)+'</div>':'')+'</td></tr>'}).join('')+'<tr class="on"><td></td><td>Разом, '+CUR+'</td><td class="r">'+z2(t)+'</td></tr></tbody></table></div>'+GAP+artMonths(q,+id.split('|')[2],[at(m)])}
    if(id==='ua')return uaBody(cur());if(/^f[pk]\|/.test(id))return fBody(cur(),id);if(/^y[sgn]/.test(id))return yBody(cur(),prev(cur()),id);if(id==='bal')return balBody(cur(),prev(cur()));if(!K[id])return '';var c0=cur(),b0=prev(c0),w=why(c0)||(b0?why(b0):''),A=list(),pick=function(f){return A.filter(f)},inc=function(x){return x.type==='income'},tot=function(t,f,i){return line(t,c0[f],b0?b0[f]:null,{cls:'on',inv:i})};
    var B=id==='ebitda'?groups(pick(inc),c0,b0)+tot('Усі доходи','income')+groups(pick(function(x){return !inc(x)}),c0,b0,1)+tot('Усі витрати','cost',1)+tot('Валовий прибуток','gross_profit')+tot('Маржа після змінних витрат','margin_after_variable')+tot('EBITDA','ebitda'):
      id==='cost'?groups(pick(function(x){return !inc(x)}),c0,b0,1)+tot('Витрати','cost',1):groups(pick(function(x){return id==='sales'?x.category==='Продажі':id==='gross'?x.in_gross:x.in_margin}),c0,b0)+tot(K[id][0],K[id][1]);
    return (w?'<div class="nfn"><span class="pill wa nfw">'+w+'</span></div>':'')+'<div class="card"><h3>'+c0.name+'</h3><table class="pnt nfc nft2">'+head(c0,b0)+'<tbody>'+B+'</tbody></table></div>'+GAP+months(id)}
  /* у розділі немає ні помічниці, ні зауважень; відкрита розмова завершується до показу цифр */
  var R0=render;render=function(){var on=S.tab===KEY&&!S.card;if(on&&!ok()){S.tab='sales';on=false}
    if(on&&window.__helper&&window.__helper.state.st!=='off')window.__helper.stop();document.body.classList.toggle('nfon',on);return R0.apply(this,arguments)};
  window.addEventListener('tablo-user',ok);
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-set^="nfv="]')){var x=document.querySelector('#pnl.on [data-pn="close"]');if(x)x.click()}},true);
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-auth="out"],[data-lg="out"]')){wipe();WHO='';if(S.tab===KEY){var a=document.getElementById('app'),p=document.querySelector('#pnl .pnlb');if(a)a.innerHTML='';if(p)p.innerHTML='';S.tab='sales'}}},true);
})();
