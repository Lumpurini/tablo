/* Розбір за правилами Impeccable (Ігор 21.12): фільтри в один ряд, таблиці на телефоні списком, коротка плашка застарілих даних, підписи порівняння місяцем, клавіатура */
(function(){
  var FOPEN=false,MQ=window.matchMedia('(max-width:700px)');
  function lastDay(y,m){return new Date(y,m,0).getDate()}
  function fShort(t){var x=t.replace(/^Магазин Shopify$/,'Shopify').replace(/^Інтернет-магазин$/,'Shopify').replace(CFG.family,'Family').replace(/^AI-помічники/,'AI').replace(/^Реклама (.+)$/,'$1 $').replace(/^Без реклами$/,'\u2205');
    x=x.replace(/:\s*реклама$/,' $').replace(/:\s*без реклами$/,' \u2205');return x}
  function filt(a){var G=Array.prototype.slice.call(a.querySelectorAll(':scope>.gbar'));if(!G.length)return;
    var g0=G[0];G.slice(1).forEach(function(g){var x=g0.nextElementSibling,ok=true;while(x&&x!==g){if(x.classList.contains('card')||x.querySelector('.card')){ok=false;break}x=x.nextElementSibling}if(ok){while(g.firstChild)g0.appendChild(g.firstChild);g.remove()}});
    Array.prototype.forEach.call(g0.querySelectorAll('.dd.dis'),function(d){d.remove()});
    var dds=g0.querySelectorAll(':scope>.dd');if(!dds.length)return;
    g0.classList.add('gone');
    /* короткі значення у кнопках фільтрів (Ігор 21.12: лише потрібні слова; повна назва в підказці) */
    Array.prototype.forEach.call(g0.querySelectorAll(':scope>.dd>.ddb'),function(bt){var b=bt.querySelector('b'),l=bt.querySelector('.ddl');if(!b||b.getAttribute('data-sh'))return;var full=b.textContent,t=fShort(full);b.setAttribute('data-sh','1');
      if(l&&l.textContent==='Джерело'&&t==='увесь канал')t='усі';
      if(t!==full){var m=/^(.*?) ?(\$|\u2205)$/.exec(t);if(m)b.innerHTML=esc(m[1])+(m[2]==='$'?' <small class="fsr">рекл.</small>':' <small class="fsr fsx">рекл.</small>');else b.textContent=t}
      bt.title=(l&&l.textContent?l.textContent+': ':'')+full});
    var sum=Array.prototype.map.call(dds,function(d){var v=d.querySelector('.ddb b');return v?v.textContent.replace(/\s*·\s*\d\d\.\d\d.*$/,''):''}).filter(function(t){return t&&!/^(усі|увесь канал|ні|не порівнювати|без порівняння)$/.test(t)});
    var b=document.createElement('button');b.type='button';b.className='gsum';b.setAttribute('data-gsum','1');b.innerHTML='<span>'+sum.map(esc).join(' · ')+'</span><i class="ddc"></i>';
    g0.parentNode.insertBefore(b,g0);g0.classList.toggle('gfold',!FOPEN);b.classList.toggle('on',FOPEN)}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-gsum]');if(!b)return;FOPEN=!FOPEN;var g=b.nextElementSibling;if(g)g.classList.toggle('gfold',!FOPEN);b.classList.toggle('on',FOPEN)});
  function stale(a){Array.prototype.forEach.call(a.querySelectorAll('.top .warn, :scope>.warn'),function(w){var m=/Дані не оновлювалися з (.+?)\. /.exec(w.textContent);if(!m)return;var s=document.createElement('div');s.className='stl';s.innerHTML='<i></i>Дані від '+esc(m[1])+': оновлення затримується, цифри можуть бути неповні';w.parentNode.replaceChild(s,w)})}
  function cmpLab(r){Array.prototype.forEach.call(r.querySelectorAll('.kbl, .kbh span, .rk span'),function(e){if(e.childElementCount)return;var m=/^(\d\d)\.(\d\d)\s*[–-]\s*(\d\d)\.(\d\d)\.(\d{4})$/.exec(e.textContent.trim());if(!m)return;var y=+m[5];if(m[1]==='01'&&m[2]===m[4]&&+m[3]===lastDay(y,+m[2]))e.textContent=cap(mName(y+'-'+m[2]))+(String(y)!==String(new Date().getFullYear())?' '+y:'')})}
  function cards(a){Array.prototype.forEach.call(a.querySelectorAll('.tw>table, #pnl .tw>table'),function(t){var hr=t.querySelector('tr');if(!hr)return;var H=Array.prototype.map.call(hr.children,function(c){var x=c.cloneNode(true);Array.prototype.forEach.call(x.querySelectorAll('br'),function(b){b.replaceWith(' ')});return x.textContent.replace(/\s+/g,' ').trim()});
      t.classList.add('tcd');if(hr.querySelector('th'))hr.classList.add('tch');
      Array.prototype.forEach.call(t.querySelectorAll('tr'),function(tr){if(tr===hr)return;var tds=tr.children;if(tds.length===1){tr.classList.add('tcg');return}
        var go=tr.hasAttribute('data-pn')||tr.hasAttribute('data-go')||tr.classList.contains('go');if(go)tr.classList.add('tcl');
        Array.prototype.forEach.call(tds,function(td,i){if(i&&H[i])td.setAttribute('data-l',H[i]);if(i&&!td.textContent.trim()&&!td.querySelector('input,select,button'))td.classList.add('tce')});
        if(go){var key=null;for(var i=tds.length-1;i>0;i--){if(tds[i].querySelector('b')&&tds[i].textContent.trim()){key=tds[i];break}}if(!key)key=tds[tds.length-1];key.classList.add('tck')}})})}
  function keys(r){Array.prototype.forEach.call(r.querySelectorAll('[data-go],[data-pn],[data-set]'),function(e){var t=e.tagName;if(t==='BUTTON'||t==='A'||t==='INPUT'||t==='SELECT'||e.hasAttribute('tabindex'))return;e.setAttribute('tabindex','0');e.setAttribute('role','button')})}
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&e.target.tagName!=='BUTTON'){e.preventDefault();e.target.click()}});
  function run(){var a=document.getElementById('app');if(!a)return;try{filt(a)}catch(x){}try{stale(a)}catch(x){}try{cmpLab(a)}catch(x){}try{cards(a)}catch(x){}try{keys(a)}catch(x){}
    var p=document.getElementById('pnl');if(p){try{cmpLab(p);cards(p);keys(p)}catch(x){}}}
  var R2=render;render=function(){var r=R2.apply(this,arguments);run();return r};
  /* панель малюється й без перемальовки сторінки: таблиці списком і клавіатура потрібні й там */
  var P2=window.__tabloPass;window.__tabloPass=function(){var r=P2?P2.apply(this,arguments):undefined,p=document.getElementById('pnl');if(p){try{cards(p);keys(p);twMark()}catch(x){}}return r};
  if(window.MutationObserver){var pt=0;new MutationObserver(function(){clearTimeout(pt);pt=setTimeout(function(){var p=document.getElementById('pnl');if(p){try{cmpLab(p);cards(p);keys(p)}catch(x){}}},30)}).observe(document.body,{childList:true,subtree:false})}
  document.addEventListener('click',function(){setTimeout(function(){var p=document.getElementById('pnl');if(p&&p.classList.contains('on')){try{cmpLab(p);cards(p);keys(p)}catch(x){}}},0)});
})();

var SB={min:false,open:false};try{SB.min=localStorage.getItem('tabloSideMin')==='1'}catch(e){}
function sideAct(a){var mob=window.matchMedia('(max-width:820px)').matches;if(a==='open')SB.open=true;else if(a==='close')SB.open=false;else if(mob)SB.open=!SB.open;else{SB.min=!SB.min;try{localStorage.setItem('tabloSideMin',SB.min?'1':'0')}catch(e){}}
  document.body.classList.toggle('min',SB.min);document.body.classList.toggle('sopen',SB.open)}
function toHash(){return '#'+['tab='+S.tab,'m='+(S.m||''),'view='+S.view,'cur='+S.cur,'cp='+S.cp,'cv='+S.cv,'so='+S.so,'fp='+S.fp,'ep='+S.ep,'sp='+S.sp,'sm='+(S.sm||''),'gp='+(S.gp||''),'cg='+(S.cg||''),'cpl='+encodeURIComponent(S.cpl||''),'gf='+(S.gf||''),'gt='+(S.gt||''),'cmp='+(S.cmp||''),'ft='+(S.ft||''),'fc='+encodeURIComponent(S.fc||''),'fs='+encodeURIComponent(S.fs||''),'uc='+(S.uc||''),'wp='+encodeURIComponent(S.wp||''),'wc='+(S.wc||''),'wx='+(S.wx||''),'wu='+(S.wu||''),'card='+encodeURIComponent(S.card||'')].concat(S.tab==='nfin'&&S.nfv?['nfv='+S.nfv]:[]).join('&')}
function fromHash(){location.hash.replace(/^#/,'').split('&').forEach(function(p){var i=p.indexOf('=');if(i<0)return;var k=p.slice(0,i),val=decodeURIComponent(p.slice(i+1));if(k in S)S[k]=val||(k==='card'?null:S[k])});render();window.scrollTo(0,0)}
function go(spec,push){var i=spec.indexOf('='),k=spec.slice(0,i),val=spec.slice(i+1);if(k==='tab'){S.tab=val;S.card=null;S.from=null}else if(k==='card'&&val&&!S.card){S.from=S.tab;S[k]=val}else S[k]=val||null;var h=toHash();if(push){location.hash=h}else{history.replaceState(null,'',h);render()}}
document.addEventListener('click',function(e){var lo=e.target.closest('[data-auth="out"]');if(lo){if(window.__tabloAuth)window.__tabloAuth.logout();return}var sdb=e.target.closest('[data-side]');if(sdb){sideAct(sdb.dataset.side);return}var t=e.target.closest('[data-go],[data-set]');if(!t)return;if(t.closest('#side')&&t.dataset.go!=null){var mob=window.matchMedia('(max-width:820px)').matches;if(mob){var hasSubs=t.dataset.sec&&TABS.filter(function(x){return x[2]===t.dataset.sec}).length>1;if(!hasSubs)SB.open=false}else if(SB.min&&t.dataset.sec){SB.min=false;try{localStorage.setItem('tabloSideMin','0')}catch(e){}}}else if(!t.closest('#side')&&SB.open)SB.open=false;if(t.dataset.go!=null)go(t.dataset.go,true);else go(t.dataset.set,false)});
function stickHeads(){var mb=document.getElementById('mbar'),top=mb&&mb.offsetParent?mb.getBoundingClientRect().bottom:0,ts=document.querySelectorAll('#app .tw>table');
  for(var i=0;i<ts.length;i++){var t=ts[i],hr=t.rows[0];if(!hr||!hr.cells.length||hr.cells[0].tagName!=='TH')continue;var r=t.getBoundingClientRect(),hh=hr.offsetHeight,d=0;
    if(r.top<top&&r.bottom-hh-30>top)d=Math.round(top-r.top);
    for(var j=0;j<hr.cells.length;j++){var c=hr.cells[j];c.style.transform=d?'translateY('+d+'px)':'';c.classList.toggle('stk',!!d)}}}
window.addEventListener('scroll',stickHeads,{passive:true});window.addEventListener('resize',stickHeads);
window.addEventListener('hashchange',fromHash);
if(window.Calc)Calc.init({esc:esc,kpi:kpi,card:card,render:render,go:go,S:function(){return S}});
document.addEventListener('input',function(e){var t=e.target;if(!t.matches||!t.matches('[data-find]'))return;var q=t.value.trim().toLowerCase(),c=t.closest('.card');if(!c)return;c.querySelectorAll('tr.go,tr.fr').forEach(function(r){r.style.display=!q||r.textContent.toLowerCase().indexOf(q)>=0?'':'none'})});
var tip=document.getElementById('tip');
document.addEventListener('mousemove',function(e){var t=e.target.closest&&e.target.closest('[data-tip]');
  document.querySelectorAll('svg.hov').forEach(function(s){s.classList.remove('hov')});document.querySelectorAll('.hit.act').forEach(function(s){s.classList.remove('act')});
  if(!t){tip.style.display='none';return}var d=JSON.parse(t.dataset.tip);if(!/^(TD|P|SPAN)$/.test(t.tagName))t.classList.add('act');var sv=t.closest('svg');if(sv&&t.tagName!=='rect')sv.classList.add('hov');
  tip.innerHTML='<b>'+esc(d.t)+'</b>'+(d.x?'<div class="tx">'+esc(d.x)+'</div>':'')+d.r.map(function(r){return '<div class="tr"><span><i style="background:'+r[2]+'"></i>'+esc(r[0])+'</span><span>'+esc(r[1])+'</span></div>'}).join('');
  tip.style.display='block';var w=tip.offsetWidth,h=tip.offsetHeight,x=e.clientX+14,y=e.clientY+14;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y+h>innerHeight-8)y=e.clientY-h-14;tip.style.left=x+'px';tip.style.top=y+'px'});
var AGENT_ON=false; /* Агента вимкнено 09.12 за словом Ігоря; true повертає кнопку */
