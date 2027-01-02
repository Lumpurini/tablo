/* «Хто заходить на сайт» (слово Ігоря 02.01): вік і стать відвідувачів із Google Analytics, довідка внизу «Воронки».
   Частки серед відомих лише поруч із часткою «невідомо»; групи, якої Google не віддав, не показуємо нулем. Лише тестова сторінка */
(function(){
  var V=null,BUSY=0,T='Хто заходить на сайт',AG=['18-24','25-34','35-44','45-54','55-64','65+'],SX={female:'Жінки',male:'Чоловіки'},HID='приховано або немає';
  function load(){if(V||BUSY||!window.__tabloSiteAudience)return;BUSY=1;window.__tabloSiteAudience().then(function(b){V=b;BUSY=0;render()}).catch(function(){V={err:1};BUSY=0;render()})}
  function by(x,k){return ((x&&x.groups)||[]).filter(function(g){return g.group===k})[0]||null}
  function sum(x){return ((x&&x.groups)||[]).reduce(function(t,g){return t+ +g.users},0)}
  function p0(v){return nf(v,0)+' %'}
  function ag(k){return k.replace('-','–')}
  /* люди різних місяців не складаються, тому для «3 місяці» й «Рік» беремо останній місяць періоду */
  function pick(){var p=S.fp,L=V.months.slice().sort(function(a,b){return a.month<b.month?1:-1});return isP(p)?L[0]:L.filter(function(m){return m.month.slice(0,7)===p})[0]}
  function table(h,x,L,nm){return '<div class="card"><h3>'+h+'</h3><table class="pnt aup"><thead><tr><th></th><th class="ar">Людей</th><th class="ar">Серед відомих</th></tr></thead><tbody>'+L.map(function(k){var g=by(x,k);return '<tr'+(g?'':' class="fw"')+'><td>'+nm(k)+'</td>'+(g?'<td class="ar"><b>'+num(g.users)+'</b></td><td class="ar">'+(x.groups.length>1?p0(g.pct_of_shown):'<span class="mut">—</span>')+'</td>':'<td class="ar" colspan="2">'+HID+'</td>')+'</tr>'}).join('')+
    '<tr><td>Невідомо</td><td class="ar"><b>'+num(x.unknown_users)+'</b></td><td class="ar"><span class="mut">—</span></td></tr></tbody></table><div class="mut aun">Невідомо: '+p0(x.unknown_pct)+' усіх відвідувачів.</div></div>'}
  function tile(m){var a=m&&m.age,s=m&&m.gender,o='<div class="card aud"',mo=m?mName(m.month.slice(0,7)):'',hd='<h3>'+T+' <small>'+(m?mo+', ':'')+'за даними Google, не покупці</small></h3>';
    if(!m||!a&&!s)return o+'>'+hd+'<div class="mut">За цей місяць даних ще немає.</div></div>';
    var big=function(t,b,v){return '<div><small>'+t+'</small><b>'+b+'</b><span>'+v+'</span></div>'},G=(a&&a.groups)||[],n=sum(a),few=n<100,top=G.slice().sort(function(x,y){return y.users-x.users})[0],w=by(s,'female'),c=by(s,'male'),ws=w&&c?(+w.users>=+c.users?w:c):null,mx=Math.max.apply(null,G.map(function(g){return +g.pct_of_shown}).concat([1]));
    PNB[T]='<div class="mut aun">'+cap(mo)+'. Google знає вік і стать лише тих, хто погодився на cookie й увійшов у Google. Малі групи він приховує.</div>'+(a?table('Вік',a,AG,ag):'')+'<div style="height:16px"></div>'+(s?table('Стать',s,['female','male'],function(k){return SX[k]}):'');
    return o+' data-pn="y:'+T+'" tabindex="0">'+hd+'<div class="aur"><div class="aut">'+(a?big('Вік невідомий',p0(a.unknown_pct),'відвідувачів'):'')+(top?big('Серед відомих найбільше',ag(top.group),p0(top.pct_of_shown)+(few?', мало даних':'')):'')+(ws?big(SX[ws.group],p0(ws.pct_of_shown),'серед відомих'):'')+'</div>'+
      (G.length?'<div><div class="auc">'+AG.map(function(k){var g=by(a,k);return '<div'+tipAttr(ag(k),g?[['Людей',num(g.users),'var(--c-sales)'],['Серед відомих',p0(g.pct_of_shown),'']]:[['Дані Google',HID,'']],'')+'><p>'+(g?'<i style="height:'+Math.max(3,g.pct_of_shown/mx*100).toFixed(1)+'%;background:var(--c-sales)"><em>'+nf(g.pct_of_shown,0)+'</em></i>':'<small class="mut">—</small>')+'</p><span>'+ag(k)+'</span></div>'}).join('')+'</div><div class="aul"><span><i style="background:var(--c-sales)"></i>Вік, % серед відомих</span></div></div>':'<div class="mut">Вік за цей місяць Google не показав.</div>')+'</div></div>'}
  var F0=pageFunnel;pageFunnel=function(){var h=F0.apply(this,arguments);if(!window.__tabloSiteAudience||!FN)return h;load();if(V&&V.err)return h;
    return h+'<div style="height:16px"></div>'+(V?tile(pick()):'<div class="card aud"><h3>'+T+'</h3><div class="mut">Завантаження…</div></div>')};
})();
