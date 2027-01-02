/* Розділ фінансів (слово Ігоря 02.01): п'ять плиток за місяць, статті й операції в панелі. Видно лише з правом newfin; дані тільки в пам'яті вкладки:
   нічого не пишемо в браузер, не передаємо Соломії та в зауваження. Плитка і панель беруть готові цифри звіту, тут лише показ */
(function(){
  var NF=null,BUSY=0,WHO='',OPS={},OB={},GAP='<div style="height:16px"></div>',KEY='nfin',TITLE='New Finmap';
  function me(){var u=window.TABLO_USER;return u&&(u.actions||[]).indexOf('newfin')>=0?String(u.email||''):''}
  function wipe(){NF=null;BUSY=0;OPS={};OB={};S.nfm=''}
  function ok(){var w=me();if(w!==WHO){wipe();WHO=w}return !!w&&!!window.__tabloNewfin}
  window.nfOK=ok;
  function load(){if(NF||BUSY)return;var w=WHO;BUSY=1;window.__tabloNewfin().then(function(b){if(w!==WHO)return;NF=b;BUSY=0;render()}).catch(function(){if(w!==WHO)return;NF={err:1};BUSY=0;render()})}
  function opLoad(m,c){var k=m+'|'+c,w=WHO;if(OPS[k]||OB[k])return;OB[k]=1;window.__tabloNewfinOps(m,c).then(function(b){if(w!==WHO)return;OPS[k]=b;OB[k]=0;render()}).catch(function(){if(w!==WHO)return;OPS[k]={err:1};OB[k]=0;render()})}
  function z(v){return v==null?'—':(v<=-.5?'−':'')+num(Math.abs(v))+' '+CUR}
  function z2(v){return (v<0?'−':'')+nf(Math.abs(v),2)}
  function p1(v){return v==null?'':(v<0?'−':'')+nf(Math.abs(v),1)+' %'}
  function mo(m){return cap(mName(m))+(m.slice(0,4)===String(new Date().getFullYear())?'':' '+m.slice(0,4))}
  function bad(m){return !m.complete}
  function why(m){return m.complete?'':'У Finmap ще не заповнено'}
  /* без вибору людини: останній повністю заповнений місяць */
  function cur(){var L=NF.months;return L.filter(function(m){return m.month===S.nfm})[0]||L.filter(function(m){return m.complete})[0]||L[0]}
  var K={sales:['Продажі','sales',null],gross:['Валовий прибуток','gross_profit','gross_pct'],margin:['Маржа після змінних витрат','margin_after_variable','margin_pct','Маржа'],ebitda:['EBITDA','ebitda','ebitda_pct']};
  function bars(k,c){var L=NF.months.slice(0,6).reverse(),f=K[k][1],hi=Math.max.apply(null,L.map(function(m){return m[f]}).concat([0])),lo=Math.min.apply(null,L.map(function(m){return m[f]}).concat([0])),r=(hi-lo)||1;
    return '<div class="nfb">'+L.map(function(m){var v=m[f],h=Math.max(2,Math.abs(v)/r*100),b=v<0?(-lo/r*100-h):(-lo/r*100);return '<div class="'+(m===c?'on':'')+(bad(m)?' q':'')+'"'+tipAttr(mo(m.month),[[K[k][0],z(v),'']],why(m))+'><p><i class="'+(v<0?'n':'')+'" style="height:'+h.toFixed(1)+'%;bottom:'+Math.max(0,b).toFixed(1)+'%"></i></p><span>'+cap(mName(m.month)).slice(0,3)+'</span></div>'}).join('')+'</div>'}
  function tile(k,c){var a=K[k],v=c[a[1]],s='';if(a[2])s=p1(c[a[2]])+' від продажів';else{var i=NF.months.indexOf(c),q=NF.months[i+1];if(q&&q.sales>0&&!bad(c)&&!bad(q))s=delta(v,q.sales)+' до '+MGEN[+q.month.slice(5,7)-1]}
    return '<div class="card nft" data-pn="n:'+k+'" tabindex="0"><div class="nfh">'+(a[3]||a[0])+'</div><div class="nfv'+(v<0?' neg':'')+'">'+z(v)+'</div><div class="nfs">'+(s||'&nbsp;')+'</div>'+bars(k,c)+'</div>'}
  function asof(){var t=NF.money.as_of?new Date(NF.money.as_of):null;return t&&!isNaN(t)?t.toLocaleDateString('uk-UA',{day:'2-digit',month:'2-digit',timeZone:CFG.tz})+', '+t.toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit',timeZone:CFG.tz}):''}
  /* банківські рахунки одним рядком, решта поіменно: з чого складається сума */
  function money(){var q=NF.money,L=[['Банк',q.bank_pln]].concat(NF.accounts.filter(function(a){return a.in_money&&!a.bank&&Math.abs(a.balance_pln)>=.5}).map(function(a){return [a.account,a.balance_pln]}));return '<div class="card nft" data-pn="n:money" tabindex="0"><div class="nfh">Гроші на рахунках <span class="pill na">оцінка</span></div><div class="nfv'+(q.all_pln<0?' neg':'')+'">'+z(q.all_pln)+'</div><div class="nfl">'+L.map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+z(x[1])+'</b></div>'}).join('')+'</div><div class="nfs nfa">Станом на '+asof()+'</div></div>'}
  window.pageNewfin=function(){if(!ok())return '<div class="card"><div class="mut">Немає доступу до цього розділу.</div></div>';load();
    if(!NF||NF.err)return '<div class="card"><div class="mut">'+(NF?'Не вдалося отримати дані. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
    if(!NF.months.length)return '<div class="card"><div class="mut">Даних ще немає.</div></div>';
    var c=cur(),w=why(c),ct=(NF.meta||{}).control||{};
    return '<div class="gbar">'+dd('',mo(c.month),NF.months.map(function(m){return {t:mo(m.month),s:why(m),on:m===c,set:'nfm='+m.month}}))+(w?'<span class="pill wa nfw">'+w+'</span>':'')+(ct.ok===false?'<span class="pill down nfw">Звірка з контрольними цифрами не сходиться</span>':'')+'</div>'+
      '<div class="nfx nfz"><div class="nfg">'+tile('sales',c)+tile('gross',c)+tile('margin',c)+tile('ebitda',c)+money()+'</div></div>'};
  /* в адресі сторінки лише місяць і номер рядка, без назв статей */
  function art(id){var q=id.split('|'),m=NF&&NF.months?NF.months.filter(function(y){return y.month===q[1]})[0]:null;return m&&(m.categories||[])[+q[2]]||null}
  function row(x,c){var v=x.type==='income'?x.sum:-x.sum;return '<tr class="pnr" data-pn="n:o|'+esc(c.month)+'|'+c.categories.indexOf(x)+'" tabindex="0"><td>'+esc(x.category)+'</td><td class="r">'+z(v)+'</td></tr>'}
  function months(k){var a=K[k];return '<div class="card"><h3>За місяцями</h3><table class="pnt"><tbody>'+NF.months.map(function(m){return '<tr'+(bad(m)?' class="nfq"':'')+'><td>'+mo(m.month)+(why(m)?'<div class="mut">'+why(m)+'</div>':'')+'</td>'+(a[2]?'<td class="r mut">'+p1(m[a[2]])+'</td>':'')+'<td class="r"><b>'+z(m[a[1]])+'</b></td></tr>'}).join('')+'</tbody></table></div>'}
  window.nfTitle=function(id){return id==='money'?'Гроші на рахунках':id.charAt(0)==='o'?esc((art(id)||{}).category||'Деталі'):K[id]?K[id][0]:'Деталі'};
  window.nfBody=function(id){return '<div class="nfx">'+(S.tab===KEY?body(id):'')+'</div>'};
  function body(id){if(!ok()||!NF||NF.err||!NF.months.length)return '<div class="card"><div class="mut">Дані ще завантажуються.</div></div>';
    if(id==='money')return '<div class="mut nfn">Станом на '+asof()+'. Валютні рахунки перераховано за курсом Finmap, тому сума є оцінкою.</div><div class="card"><table class="pnt"><thead><tr><th>Рахунок</th><th class="r">Залишок</th><th class="r">'+CUR+'</th></tr></thead><tbody>'+NF.accounts.map(function(a){return '<tr'+(a.in_money?'':' class="nfq"')+'><td>'+esc(a.account)+(a.in_money?'':'<div class="mut">до суми не входить</div>')+'</td><td class="r">'+z2(a.balance)+' '+esc(a.currency)+'</td><td class="r"><b>'+(a.estimate?'≈ ':'')+(a.balance_pln<=-.5?'−':'')+num(Math.abs(a.balance_pln))+'</b></td></tr>'}).join('')+'<tr class="on"><td>Разом</td><td></td><td class="r">'+z(NF.money.all_pln)+'</td></tr></tbody></table></div>';
    if(id.charAt(0)==='o'){var q=art(id),m=id.split('|')[1],c=q&&q.category;if(!c)return '';var O=OPS[m+'|'+c];if(!O){opLoad(m,c);return '<div class="card"><div class="mut">Завантаження…</div></div>'}if(O.err)return '<div class="card"><div class="mut">Не вдалося отримати операції. Відкрийте панель за хвилину.</div></div>';
      var t=0;O.lines.forEach(function(x){t+=x.type==='income'?+x.sum_pln:-x.sum_pln});
      return '<div class="mut nfn">'+mo(m)+', '+num(O.lines.length)+' '+plu(O.lines.length,'рядок','рядки','рядків')+'</div><div class="card"><table class="pnt nfo"><tbody>'+O.lines.map(function(x){var s=x.type==='income'?+x.sum_pln:-x.sum_pln;return '<tr><td class="mut">'+dm(x.accrual_day)+'</td><td>'+esc(x.counterparty||x.comment||x.account||'Без опису')+(x.counterparty&&x.comment?'<div class="mut">'+esc(x.comment)+'</div>':'')+(x.channel?'<div class="mut">'+esc(x.channel)+'</div>':'')+'</td><td class="r"><b>'+z2(s)+'</b>'+(x.currency&&x.currency!=='PLN'?'<div class="mut">'+z2(+x.sum)+' '+esc(x.currency)+'</div>':'')+'</td></tr>'}).join('')+'<tr class="on"><td></td><td>Разом, '+CUR+'</td><td class="r">'+z2(t)+'</td></tr></tbody></table></div>'}
    if(!K[id])return '';var c0=cur(),C=(c0.categories||[]).filter(function(x){return x.in_report}),T=id==='sales'?C.filter(function(x){return x.category==='Продажі'}):id==='gross'?C.filter(function(x){return x.in_gross}):id==='margin'?C.filter(function(x){return x.in_margin}):C;
    var G=[];T.forEach(function(x){var g=G.filter(function(y){return y.n===x.group})[0];if(!g)G.push(g={n:x.group,L:[],s:0});g.L.push(x);g.s+=x.type==='income'?+x.sum:-x.sum});
    return (why(c0)?'<div class="nfn"><span class="pill wa nfw">'+why(c0)+'</span></div>':'')+'<div class="card"><h3>'+mo(c0.month)+'</h3><table class="pnt nfc"><tbody>'+G.map(function(g){return (g.L.length===1&&g.L[0].category===g.n?'':'<tr class="nfgr"><td>'+esc(g.n)+'</td><td class="r">'+z(g.s)+'</td></tr>')+g.L.map(function(x){return row(x,c0)}).join('')}).join('')+'<tr class="on"><td>'+K[id][0]+'</td><td class="r">'+z(c0[K[id][1]])+'</td></tr></tbody></table></div>'+GAP+months(id)}
  /* у розділі немає ні помічниці, ні зауважень; відкрита розмова завершується до показу цифр */
  var R0=render;render=function(){var on=S.tab===KEY&&!S.card;if(on&&!ok()){S.tab='sales';on=false}
    if(on&&window.__helper&&window.__helper.state.st!=='off')window.__helper.stop();document.body.classList.toggle('nfon',on);return R0.apply(this,arguments)};
  window.addEventListener('tablo-user',ok);
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-auth="out"],[data-lg="out"]')){wipe();WHO='';if(S.tab===KEY){var a=document.getElementById('app'),p=document.querySelector('#pnl .pnlb');if(a)a.innerHTML='';if(p)p.innerHTML='';S.tab='sales'}}},true);
})();
