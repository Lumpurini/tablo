/* Помічниця Платформи (Ігор 29.12): вікно внизу ліворуч, голос і текст через ElevenLabs. Лише тестова сторінка, лише адміністратор. Ключа тут немає: агент пускає тільки з адреси Платформи */
(function(){
  var AGENT='agent_1401mb1525hbf4avrf7cpe4hx3br',PIC='./pomichnytsia.jpg?v=2',MINI='./pomichnytsia-mini.jpg?v=2',VID={idle:'./pomichnytsia-idle.mp4?v=2',listen:'./pomichnytsia-listen.mp4?v=2',talk:'./pomichnytsia-talk.mp4?v=2'},H={open:false,st:'off',mode:'',mute:false,me:'',she:'',err:'',txt:'',text:false},C=null,SIG='',LASTT=0,OVER='',RUN=0,LVL=0;
  try{H.open=localStorage.getItem('hlpOpen')==='1'}catch(e){}
  var PER={cur:'цей місяць',prev:'минулий місяць',q3:'3 місяці',y:'цей рік',w7:'останні 7 днів',c:'свої дати'};
  var P5=['cur','prev','q3','y','c'],P4=['cur','prev','q3','y'],SEC={sales:P5,acq:P5,cre:['w7','cur','prev','q3','c'],crt:['w7','cur','prev','q3','c'],adsm:P5,free:P5,soc:P4,funnel:P4,adal:0,abc:P4,stock:0,soon:0,surplus:0,goods:P4,price:0,whatif:0,cost:0,deliv:0,thr:0,europe:['prev','q3','y'],alr:0,order:0,calc:0,prices:0,cab:0};
  var APP={order:'order',calc:'calc',prices:'prices'},QUIET=/^(cab|admin|people|acts|ajr|aint|abot|adoc)/;
  function T(t){return String(t||'').replace(/\s+/g,' ').trim()}
  function mask(t){return t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[пошта]').replace(/\+?\d[\d ()-]{8,}\d/g,function(m){return /^\+|^\(?0\d\d/.test(m)&&!/[.,]/.test(m)?'[телефон]':m})}
  function seen(e){if(e.nodeType!==1)return false;var c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'}
  function tipT(e){try{var d=JSON.parse(e.getAttribute('data-tip'));return T(d.t)+': '+d.r.map(function(r){return T(r[0])+' '+T(r[1])}).join(', ')}catch(x){return ''}}
  /* текст картки словами: стовпчики графіків беремо з підказок, таблиці з назвами колонок */
  function parts(e,o,full){if(e.nodeType===3){var t=T(e.nodeValue);if(t)o.push(t);return}if(!seen(e)||/^(SCRIPT|STYLE|VIDEO)$/.test(e.tagName))return;
    if(e.hasAttribute('data-tip')&&(e.closest('.pzqi')||!/\d/.test(e.textContent))){if(full&&(e.closest('svg')||T(e.textContent)))o.push(tipT(e));return}
    if(!full&&e.tagName==='svg')return;
    if(e.tagName==='TABLE'){var H=Array.prototype.map.call((e.querySelector('tr')||e).querySelectorAll('th'),function(h){return T(h.innerText)});Array.prototype.forEach.call(e.querySelectorAll('tr'),function(r){var C=Array.prototype.filter.call(r.children,function(c){return c.tagName==='TD'&&seen(c)});if(!C.length||!seen(r))return;o.push(C.map(function(c,i){var v=T(c.innerText);return v&&i&&H[i]?H[i]+' '+v:v}).filter(Boolean).join(', '))});return}
    if(e.tagName==='INPUT'){if(e.type!=='password'&&e.type!=='hidden'&&e.value)o.push(T(e.value));return}
    Array.prototype.forEach.call(e.childNodes,function(c){parts(c,o,full)})}
  function lines(e,n,full){if(!e)return '';var o=[];parts(e,o,full);var s=mask(o.filter(function(x,i){return x&&x!==o[i-1]}).join(' | '));return s.length>n?s.slice(0,n)+' … (далі ще є)':s}
  function name(k){var t=TABS.filter(function(x){return x[0]===k})[0];return t?(t[5]?t[5].replace(/:$/,'')+' ':'')+t[1]:k}
  function per(){var A=SEC[S.tab];if(!A)return '';var k=/^cr[et]$/.test(S.tab)?S.cg:S.gp;if(A.indexOf(k)<0)k='prev';return k==='c'?'з '+S.gf+' по '+S.gt:PER[k]}
  function filt(){return Array.prototype.map.call(document.querySelectorAll('#app .gbar .ddb'),function(b){return T(b.getAttribute('title')||Array.prototype.map.call(b.children,function(c){return c.textContent}).join(' '))}).filter(Boolean).join('; ')}
  function pnl(){return document.querySelector('#pnl.on')}
  /* що людина бачить: розділ, період, фільтри, картки з цифрами, відкрита панель */
  function screen(full){
    if(QUIET.test(S.tab))return 'Розділ: '+name(S.tab)+'. Вміст цього розділу помічниці не передається.';
    var p=pnl(),o=['Розділ: '+name(S.tab)+' (ключ '+S.tab+').'];if(per())o.push('Період: '+per()+'.');var f=filt();if(f)o.push('Перемикачі: '+f+'.');
    if(p){var h=p.querySelector('.pnlh b');o.push('Відкрита панель «'+T(h&&h.textContent)+'»: '+lines(p.querySelector('.pnlb')||p,full?5000:1500,full))}
    var A=document.getElementById("app");
    var L=[];Array.prototype.forEach.call(A.querySelectorAll('.card'),function(c){if(c.parentElement.closest('.card')||!c.offsetHeight)return;var t=lines(c,full?900:300,full);if(t)L.push('• '+t)});
    var s=L.length?L.join('\n'):lines(A,full?4000:1200,full);var m=full?6000:2200;o.push('На сторінці:\n'+(s.length>m?s.slice(0,m)+' …':s));
    if(OVER)o.push('Вказівник людини на картці «'+OVER+'».');
    return o.join('\n')}
  function sig(){var p=pnl();return S.tab+'|'+per()+'|'+filt()+'|'+(S.card||'')+'|'+(p?T((p.querySelector('.pnlh b')||{}).textContent):'')}
  function wait(ok,ms){var t0=Date.now(),last='';return new Promise(function(r){(function f(){var a=document.getElementById('app'),p=pnl(),x=(a?a.innerText:'')+(p?p.innerText:''),busy=/Завантаження|ще завантажуються|Завантажую/.test(x);if((!ok||ok())&&!busy&&x===last)return r(true);last=x;if(Date.now()-t0>(ms||7000))return r(false);setTimeout(f,250)})()})}
  function shut(){var b=document.querySelector('#pnl.on [data-pn="close"]');if(b)b.click()}
  function pick(v,L){v=T(v).toLowerCase();if(!v)return null;var e=L.filter(function(x){return x[1].toLowerCase()===v||String(x[0]).toLowerCase()===v})[0];return e||L.filter(function(x){return x[1].toLowerCase().indexOf(v)>=0})[0]||null}
  function unsaved(){return S.tab==='order'&&typeof ORdirty!=='undefined'&&ORdirty}
  async function openPage(a){a=a||{};
    if(unsaved())return 'Не перейшла: у замовленні товару є незбережені зміни. Попроси людину зберегти їх або скасувати.';
    var L=Object.keys(SEC).map(function(k){return [k,name(k)]}),s=a.section?pick(a.section,L):[S.tab];
    if(!s)return 'Такого розділу немає. Є: '+L.map(function(x){return x[0]+' ('+x[1]+')'}).join(', ')+'.';
    var k=s[0];if(!(k in SEC))return 'Цей розділ людина відкриває сама.';if(APP[k]&&!myaHas(APP[k])&&!(window.TABLO_USER||{}).admin)return 'У людини немає доступу до цього застосунку.';
    var A=SEC[k],note='',cre=/^cr[et]$/.test(k),g='';
    if(a.period&&a.period!=='c'){var q=pick(a.period,Object.keys(PER).map(function(x){return [x,PER[x]]}));if(!A)note='У цьому розділі періоду немає.';else if(!q||A.indexOf(q[0])<0)note='Такого періоду в розділі немає. Можна: '+A.map(function(x){return x+' ('+PER[x]+')'}).join(', ')+'.';else g=q[0]}
    if(a.from||a.to){var ok=/^\d{4}-\d\d-\d\d$/;if(!A||A.indexOf('c')<0)note='Своїх дат у цьому розділі немає.';else if(ok.test(a.from)&&ok.test(a.to)&&a.from<=a.to)g='c&gf='+a.from+'&gt='+a.to;else note='Дати треба у вигляді 2026-12-01, обидві.'}
    shut();var same=S.tab===k&&!S.card;
    if(g){if(cre)S.cg=g.slice(0,2)==='c&'?'c':g;else S.gp=g.slice(0,2)==='c&'?'c':g;if(g.slice(0,2)==='c&'){S.gf=a.from;S.gt=a.to}}if(a.section&&!same)S.ft=S.fc=S.fs=S.uc='';go('tab='+k,true);
    if(QUIET.test(k)){SIG=sig();return screen(true)}if(!await wait(function(){return S.tab===k}))note+=' Дані ще завантажуються, прочитай екран трохи згодом.';
    if(a.channel){var cv=T(a.channel).toLowerCase().replace(/^(сайт|магазин|shopify pl)$/,'shopify'),all=/^(усі|всі|all|0)$/.test(cv),B=Array.prototype.filter.call(document.querySelectorAll('#app .gbar [data-set]'),function(b){return /^(fc|uc)=/.test(b.dataset.set)}),b=B.filter(function(x){return all?/=(0|)$/.test(x.dataset.set):T(x.textContent).toLowerCase().indexOf(cv)>=0||x.dataset.set.toLowerCase().slice(3)===cv})[0];
      if(b){b.click();await wait()}else note+=' Такого каналу тут не вибрати.'+(B.length?' Є: '+B.map(function(x){return T(x.textContent)}).join(', ')+'.':'')}
    if(a.product)note+=' '+(await openPanel({name:a.product},1));
    SIG=sig();return T(note)+'\n'+screen(true)}
  function tiles(){var U={};return Array.prototype.filter.call(document.querySelectorAll('#app [data-pn],#pnl.on .pnlb [data-pn],#app [data-go^="card=p:"]'),function(e){var k=e.dataset.pn||e.dataset.go;if(/^(close|full|back)$/.test(k)||U[k]||!e.getClientRects().length)return false;return U[k]=1}).map(function(e){var h=e.querySelector('.kl>span:first-child')||e.querySelector('.kl,h3,.fdt b,b');return [e,T(h?h.textContent:e.textContent).slice(0,70),T(e.textContent)]})}
  async function openPanel(a,quiet){var v=T(a&&a.name).toLowerCase(),L=tiles(),x=L.filter(function(t){return t[1].toLowerCase()===v})[0]||L.filter(function(t){return v&&t[1].toLowerCase().indexOf(v)>=0})[0]||L.filter(function(t){return v&&t[2].toLowerCase().indexOf(v)>=0})[0];
    if(!x)return 'Плитки чи рядка «'+T(a&&a.name)+'» на екрані немає. Можна відкрити: '+L.slice(0,30).map(function(t){return t[1]}).join(', ')+'.';
    x[0].scrollIntoView({block:'center'});x[0].click();await wait(function(){return !!pnl()||!!S.card},5000);SIG=sig();return quiet?'':pnl()||S.card?screen(true):'Панель не відкрилася.\n'+screen(true)}
  async function closePanel(){shut();await wait(function(){return !pnl()},2000);SIG=sig();return 'Панель закрито.\n'+screen(false)}
  function tool(f){return async function(a){LASTT=Date.now();RUN++;try{return await f(a)}catch(e){return 'Не вийшло: '+(e&&e.message||'помилка')+'. Попроси людину відкрити це самостійно.'}finally{RUN--;draw()}}}
  var TOOLS={open_page:tool(openPage),open_panel:tool(function(a){return openPanel(a)}),close_panel:tool(closePanel),read_screen:tool(async function(){await wait(0,3000);SIG=sig();return screen(true)})};
  window.__helper={tools:TOOLS,screen:screen,state:H};

  function sdk(){return window.__helperSDK?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src='./pomichnytsia-sdk.js?v=1.45.0';s.onload=ok;s.onerror=function(){no(new Error('sdk'))};document.head.appendChild(s)})}
  function why(e){var n=e&&e.name||'',m=e&&e.message||'';if(/NotAllowed|Permission/i.test(n+m))return 'Немає доступу до мікрофона. Дозвольте його в браузері, значок ліворуч від адреси. Або пишіть текстом.';if(/NotFound|DevicesNotFound/i.test(n+m))return 'Мікрофон не знайдено. Можна писати текстом.';if(/quota|limit|credit/i.test(m))return 'Ліміт розмов на сьогодні вичерпано.';return 'Не вдалося з\'єднатися. Спробуйте ще раз.'}
  async function start(text){if(H.st!=='off')return;H.st='wait';H.err='';H.me='';H.she='';H.text=!!text;H.mute=false;draw();
    try{if(!text){var m=await navigator.mediaDevices.getUserMedia({audio:true});m.getTracks().forEach(function(t){t.stop()})}
      await sdk();SIG=sig();
      var c=await window.__helperSDK.startSession({agentId:AGENT,connectionType:'websocket',textOnly:!!text,clientTools:TOOLS,dynamicVariables:{screen:screen(false)},
        onMessage:function(x){LASTT=Date.now();if((x.source||x.role)==='user')H.me=x.message;else{H.she=x.message}draw()},
        onModeChange:function(x){H.mode=x.mode;LASTT=Date.now();draw()},
        onError:function(m){H.err=why({message:String(m)});draw()},
        onDisconnect:function(d){C=null;H.st='off';H.mode='';if(d&&d.reason==='error')H.err=why({message:d.message});draw()}});
      if(H.st!=='wait'){c.endSession();return}
      C=c;H.st='on';LASTT=Date.now();c.sendContextualUpdate('Екран людини зараз.\n'+screen(false));draw();meter()
    }catch(e){C=null;H.st='off';H.err=why(e);draw()}}
  function stop(){var c=C;C=null;H.st='off';H.mode='';draw();if(c)c.endSession().catch(function(){})}
  async function say(){var t=H.txt.trim();if(!t||H.st==='wait')return;H.txt='';if(H.st==='off')await start(true);if(!C){H.txt=t;draw();return}LASTT=Date.now();H.me=t;H.she='';C.sendUserMessage(t);draw()}
  /* екран змінила людина: кажемо помічниці, але вона не починає говорити сама */
  setInterval(function(){place();if(!C||RUN||document.hidden)return;var n=sig();if(n!==SIG&&n===start.n){SIG=n;C.sendContextualUpdate('Людина змінила екран.\n'+screen(false))}start.n=n;
    if(Date.now()-LASTT>180000){stop();H.err='Розмову закінчено, бо було тихо.';draw()}},900);
  window.addEventListener('pagehide',function(){if(C)C.endSession().catch(function(){})});
  document.addEventListener('mouseover',function(e){var c=e.target.closest&&e.target.closest('#app .card,#pnl .card');if(!c)return;var h=c.querySelector('.kl,h3,.fdt b');OVER=h?T(h.textContent):''});
  function meter(){if(!C)return;var v=0;try{v=H.mode==='speaking'?C.getOutputVolume():H.mute?0:C.getInputVolume()}catch(e){}LVL+=(Math.min(1,v*2.2)-LVL)*.35;var e=document.getElementById('hlp');if(e)e.style.setProperty('--lv',LVL.toFixed(3));requestAnimationFrame(meter)}
  function word(){return H.st==='wait'?'З\'єдную…':H.st!=='on'?'':RUN?'Відкриваю…':H.mode==='speaking'?'Говорить':H.text?'На зв\'язку':H.mute?'Мікрофон вимкнено':'Слухає'}
  var I={mic:'<path d="M12 4a2.6 2.6 0 0 0-2.6 2.6v5a2.6 2.6 0 0 0 5.2 0v-5A2.6 2.6 0 0 0 12 4z"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3"/>',off:'<path d="M12 4a2.6 2.6 0 0 0-2.6 2.6v5a2.6 2.6 0 0 0 5.2 0v-5A2.6 2.6 0 0 0 12 4z"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3M5 4l14 16"/>',end:'<path d="M7 7l10 10M17 7L7 17"/>',dn:'<path d="M6 10l6 6 6-6"/>',go:'<path d="M5 12h13M13 6l6 6-6 6"/>'};
  var WV='<span class="hwv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
  function b(k,l,i,cl){return '<button type="button" class="hlb '+(cl||'')+'" data-h="'+k+'" title="'+l+'" aria-label="'+l+'">'+ic(i)+'</button>'}
  function place(){var e=document.getElementById('hlp');if(!e)return;var s=document.getElementById('side'),r=s?s.getBoundingClientRect():{right:0},m=innerWidth<=820;e.style.left=(m?16:Math.max(0,r.right)+16)+'px';var p=pnl(),f=!!p&&(p.classList.contains('full')||m);if(f&&H.open&&!place.f){H.open=false;draw()}place.f=f;e.classList.toggle('hid',m&&document.body.classList.contains('sopen'))}
  function draw(){if(!window.LUMPURINI_DATA||!(window.TABLO_USER||{}).admin)return;var e=document.getElementById('hlp');if(!e){e=document.createElement('section');e.id='hlp';e.setAttribute('aria-label','Помічниця');document.body.appendChild(e);e.addEventListener('click',function(x){x.stopPropagation();var q=x.target.closest('[data-h]');if(!q)return;act(q.dataset.h)});e.addEventListener('submit',function(x){x.preventDefault();say()});e.addEventListener('input',function(x){H.txt=x.target.value;if(C&&!H.text)C.sendUserActivity()});e.addEventListener('keydown',function(x){x.stopPropagation();if(x.key==='Escape')act('min')})}
    e.className=(H.open?'op ':'')+(H.st==='on'?'live ':'')+(H.mode==='speaking'?'talk':'');var w=word(),mode=H.open?1:0;
    if(e.dataset.m!==String(mode)){e.dataset.m=mode;e.innerHTML=mode?'<div class="hf'+(PIC?'':' np')+'">'+(PIC?'<img src="'+PIC+'" alt="Помічниця">':WV)+vids()+'<span class="hst" role="status"></span>'+b('min','Згорнути','dn','hmn')+'</div><div class="hb"><div class="hlg" aria-live="polite"></div><div class="hct"></div><form><input id="hlpt" maxlength="800" autocomplete="off" placeholder="Або напишіть" aria-label="Написати помічниці">'+'<button class="hlb" title="Надіслати" aria-label="Надіслати">'+ic('go')+'</button></form></div>':'<button type="button" class="hs" data-h="open" aria-label="Відкрити помічницю">'+(MINI?'<img src="'+MINI+'" alt="">':WV)+'<span></span></button><span class="hct"></span>'}
    var lg=e.querySelector('.hlg');if(lg){var x=(H.err?'<p class="er" role="alert">'+esc(H.err)+'</p>':'')+(H.me?'<p class="me">'+esc(H.me)+'</p>':'')+(H.she?'<p>'+esc(H.she)+'</p>':'');if(lg.innerHTML!==x){lg.innerHTML=x;var z=lg.lastElementChild;lg.scrollTop=z?z.offsetTop-lg.offsetTop:0}lg.hidden=!x}
    var st=e.querySelector('.hst');if(st)st.textContent=w;var sp=e.querySelector('.hs>span:last-child');if(sp)sp.textContent=w||'Помічниця';
    var ct=H.st==='off'?(H.open?'<button type="button" class="cbb hgo" data-h="talk">'+ic('mic')+'Поговорити</button>':''):H.st==='wait'?b('end','Скасувати','end'):(H.text?'':b('mute',H.mute?'Увімкнути мікрофон':'Вимкнути мікрофон',H.mute?'off':'mic',H.mute?'of':''))+(H.open?'<button type="button" class="cbtn" data-h="end">Закінчити</button>':b('end','Закінчити розмову','end'));
    var q=e.querySelector('.hct');if(q.dataset.v!==ct){q.dataset.v=ct;q.innerHTML=ct}
    var t=document.getElementById('hlpt');if(t&&t.value!==H.txt)t.value=H.txt;vplay(e);place()}
  function vids(){return Object.keys(VID).map(function(k){return '<video class="v'+k+'" src="'+VID[k]+'" muted loop playsinline preload="auto"></video>'}).join('')}
  function vplay(e){var V=e.querySelectorAll('video');if(!V.length)return;var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,k=H.mode==='speaking'?'talk':H.st==='on'?'listen':'idle';if(!VID[k])k='idle';Array.prototype.forEach.call(V,function(v){var on=v.className.split(' ')[0]==='v'+k&&!calm;v.classList.toggle('on',on);if(on){if(v.paused){v.currentTime=0;v.play().catch(function(){})}}else setTimeout(function(){if(!v.classList.contains('on'))v.pause()},400)})}
  function act(k){if(k==='open'||k==='min'){H.open=k==='open';if(k==='open')H.err='';try{localStorage.setItem('hlpOpen',H.open?'1':'0')}catch(e){}draw();var f=document.querySelector(k==='open'?'#hlp .hgo,#hlp .hct button':'#hlp .hs');if(f)f.focus();return}
    if(k==='talk')start();else if(k==='end')stop();else if(k==='mute'&&C){H.mute=!H.mute;C.setMicMuted(H.mute);draw()}}
  (function t(){if(!window.LUMPURINI_DATA||!window.TABLO_USER)return setTimeout(t,1000);draw()})();
})();
