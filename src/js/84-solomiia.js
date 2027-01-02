/* Помічниця Платформи (Ігор 29.12): вікно внизу ліворуч, голос і текст через Google Gemini Live (hlp-goo.js); якщо він не відповідає, сама переходить на OpenAI Realtime (hlp-oai.js). Вибрати вручну: ?solomiia=openai, ?solomiia=elevenlabs, ?solomiia=google. Усім, хто увійшов. Ключа тут немає: агент пускає тільки з адреси Платформи */
(function(){
  var AGENT='agent_1401mb1525hbf4avrf7cpe4hx3br',MINI='./pomichnytsia-mini.jpg?v=2',FIG='./pomichnytsia-stoyt.webp?v=3',VID={idle:'./pomichnytsia-idle.webp?v=3',listen:'./pomichnytsia-listen.webp?v=3',talk:'./pomichnytsia-talk.webp?v=3'},H={open:false,tab:'talk',st:'off',mode:'',mute:false,log:[],wait:0,err:'',txt:'',text:false,am:0,amOff:0},FIRST=true,C=null,SIG='',LASTT=0,OVER='',RUN=0,LVL=0;
  try{H.tab=localStorage.getItem('hlpTab')||'talk'}catch(e){}
  var PER={cur:'цей місяць',prev:'минулий місяць',q3:'3 місяці',y:'цей рік',w7:'останні 7 днів',c:'свої дати'};
  var P5=['cur','prev','q3','y','c'],P4=['cur','prev','q3','y'],SEC={sales:P5,acq:P5,cre:['w7','cur','prev','q3','c'],crt:['w7','cur','prev','q3','c'],adsm:P5,free:P5,soc:P4,funnel:P4,adal:0,abc:P4,stock:0,soon:0,surplus:0,goods:P4,price:0,whatif:0,cost:0,deliv:0,thr:0,europe:P4,alr:0,order:0,calc:0,prices:0,cab:0};
  var APP={order:'order',calc:'calc',prices:'prices'},QUIET=/^(nfin|cab|admin|people|acts|ajr|aint|abot|adoc)/;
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
  /* закритий розділ або відкрита його панель */
  function closed0(){return S.tab==='nfin'||!!document.querySelector('.nfx')}
  /* що людина бачить: розділ, період, фільтри, картки з цифрами, відкрита панель */
  function screen(full){
    if(closed0())return 'Цей розділ закритий для помічниці.';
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
  function pick(v,L){v=T(v).toLowerCase();if(!v)return null;var e=L.filter(function(x){return x[1].toLowerCase()===v||String(x[0]).toLowerCase()===v})[0];return e||L.filter(function(x){return x[1].toLowerCase().indexOf(v)>=0})[0]||L.filter(function(x){var s=x[1].toLowerCase(),W=stem(v);return W.length&&W.every(function(w){return s.indexOf(w)>=0})})[0]||null}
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
  /* усе, що можна відкрити на екрані: плитки, рядки, списки, що розкриваються. Кнопок дій (зберегти, підписати) тут немає */
  function tiles(){if(closed0())return [];var U={},act=/^(order|calc|prices|whatif)$/.test(S.tab),q='[data-pn],[data-go]'+(act?'':',[data-set],summary'),A=Array.prototype.slice,E=A.call(document.querySelectorAll('#pnl.on .pnlb')).concat([document.getElementById('app')]),L=[];
    E.forEach(function(r){if(r)L=L.concat(A.call(r.querySelectorAll(q)))});
    return L.filter(function(e){var dt=e.parentElement&&e.parentElement.closest('details:not([open])');if(dt&&!(e.tagName==='SUMMARY'&&e.parentNode===dt))return false;if(!e.getClientRects().length||e.closest('.gbar,.dd,#hlp,#fbk')||e.disabled)return false;var k=e.dataset.pn||e.dataset.go||e.dataset.set||'';if(/^(close|full|back)$/.test(k)||/^(tab=(cab|admin|people)|cur=)/.test(k))return false;if(k&&U[k])return false;if(k)U[k]=1;return true}).map(function(e){var h=e.querySelector('.kl>span:first-child')||e.querySelector('.kl,h3,.a9k,.a9n b,.fdt b,b'),d=e.dataset.set==null?'':e.classList.contains('card')?'':'п';return [e,T(h?h.textContent:e.textContent).slice(0,70),T(e.textContent),d]}).filter(function(t){return t[1]})}
  function stem(s){return T(s).toLowerCase().replace(/[«»"'’.,:]/g,'').split(' ').filter(function(w){return w.length>2&&!/^(плитк|панел|розділ|плитку|карт)/.test(w)}).map(function(w){return w.slice(0,Math.max(4,w.length-2))})}
  function find(v,L){v=T(v).toLowerCase();if(!v)return null;var W=stem(v),f=function(t){return L.filter(t)[0]};
    return f(function(t){return t[1].toLowerCase()===v})||f(function(t){return t[1].toLowerCase().indexOf(v)>=0})||f(function(t){var s=t[1].toLowerCase();return W.length&&W.every(function(w){return s.indexOf(w)>=0})})||f(function(t){return t[2].toLowerCase().indexOf(v)>=0})||f(function(t){var s=t[2].toLowerCase();return W.length&&W.every(function(w){return s.indexOf(w)>=0})})}
  var CLOSED='Вміст цього розділу помічниці не передається. Попроси людину відкрити це самостійно.';
  async function openPanel(a,quiet){if(QUIET.test(S.tab))return CLOSED;var x=find(a&&a.name,tiles());
    if(!x){var ph=pnl()&&pnl().querySelector('.pnlh b');if(ph&&find(a&&a.name,[[ph,T(ph.textContent),'']]))return 'Ця панель уже відкрита.\n'+screen(true);
      var s=pick(a&&a.name,Object.keys(SEC).map(function(k){return [k,name(k)]}));if(s&&s[0]!==S.tab&&!quiet)return 'Такої плитки тут немає, є розділ.\n'+(await openPage({section:s[0]}));
      return 'Плитки чи рядка «'+T(a&&a.name)+'» на екрані немає. Можна відкрити: '+tiles().slice(0,40).map(function(t){return t[1]}).join(', ')+'.'}
    if(unsaved()&&/^(tab|card)=/.test(x[0].dataset.go||''))return 'Не відкрила: у замовленні товару є незбережені зміни.';
    /* повторне натискання закрило б те, що вже відкрите */
    var e=x[0],p0=pnl(),h0=p0&&T((p0.querySelector('.pnlh b')||{}).textContent).toLowerCase();if(p0&&e.dataset.pn&&(location.hash.indexOf('pn='+encodeURIComponent(e.dataset.pn))>=0||h0===x[1].toLowerCase()))return 'Ця панель уже відкрита.\n'+screen(true);
    if(e.tagName==='SUMMARY'){if(!e.parentNode.open)e.click();await wait(null,1500);SIG=sig();return quiet?'':'Відкрито «'+x[1]+'»: '+lines(e.parentNode,1500,true)}
    var key=function(){return location.hash+'|'+S.tab+'|'+(S.card||'')+'|'+sig()+'|'+T((document.getElementById('app')||{}).textContent).length},k0=key(),on=/(^| )on( |$)/.test(e.className);
    e.scrollIntoView({block:'center'});e.click();await wait(function(){return key()!==k0},e.dataset.pn?5000:3000);var ok=key()!==k0;SIG=sig();return quiet?'':(ok||on?'':'Після натискання нічого не змінилося.\n')+screen(true)}
  async function closePanel(){shut();await wait(function(){return !pnl()},2000);SIG=sig();return 'Панель закрито.\n'+screen(false)}
  async function expandPanel(a){if(QUIET.test(S.tab))return CLOSED;var p=pnl();if(!p)return 'Відкритої панелі немає. Спершу відкрий її.';var w=!(a&&a.view==='side'),is=p.classList.contains('full');if(w!==is){var q=p.querySelector('[data-pn="full"]');if(!q)return 'Цю панель розгорнути не можна.';q.click();await wait(function(){var z=pnl();return z&&z.classList.contains('full')===w},2000)}
    if(w&&H.open&&H.tab==='talk'){H.open=false;place.back=true}SIG=sig();return w?'Панель на весь екран.':'Панель збоку.'}
  function tool(f){return async function(a){if(closed0())return 'Цей розділ закритий для помічниці. Попроси людину перейти в інший розділ.';LASTT=Date.now();RUN++;try{return await f(a)}catch(e){return 'Не вийшло: '+(e&&e.message||'помилка')+'. Попроси людину відкрити це самостійно.'}finally{RUN--;draw()}}}
  var TOOLS={open_page:tool(openPage),open_panel:tool(function(a){return openPanel(a)}),close_panel:tool(closePanel),expand_panel:tool(expandPanel),read_screen:tool(async function(){await wait(0,3000);SIG=sig();return screen(true)})};
  window.__helper={stop:function(){return stop()},tools:TOOLS,names:function(){return tiles().map(function(t){return t[1]})},els:function(){return tiles().map(function(t){return t[0]})},screen:screen,state:H};

  function sdk(){return window.__helperSDK?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src='./pomichnytsia-sdk.js?v=1.45.0';s.onload=ok;s.onerror=function(){no(new Error('sdk'))};document.head.appendChild(s)})}
  function why(e){var n=e&&e.name||'',m=e&&e.message||'';if(/NotAllowed|Permission/i.test(n+m))return 'Немає доступу до мікрофона. Дозвольте його в браузері, значок ліворуч від адреси. Або пишіть текстом.';if(/NotFound|DevicesNotFound/i.test(n+m))return 'Мікрофон не знайдено. Можна писати текстом.';if(e&&e.human)return m;if(/quota|limit|credit/i.test(m))return 'Ліміт розмов на сьогодні вичерпано.';return 'Не вдалося з\'єднатися. Спробуйте ще раз.'}
  function add(w,t){t=T(t);if(!t)return;H.log.push([w,t]);if(H.log.length>80)H.log.shift()}
  function past(){return H.log.length?'Попередня частина цієї розмови (не вітайся вдруге):\n'+H.log.slice(-14).map(function(m){return (m[0]==='me'?'Людина: ':'Помічниця: ')+m[1]}).join('\n').slice(-2000)+'\n':''}
  var END=/^(ну |це |вот |и |і )*(усе|все|всё|готово|кінець|конец|достатньо|достаточно)( готово| все| всё)?\W*$/i;
  var PROV='google';try{var pv=/[?&]solomiia=(openai|google|elevenlabs)/.exec(location.search);if(pv)localStorage.setItem('hlpProv',pv[1]);PROV=localStorage.getItem('hlpProv')||PROV}catch(e){}
  /* запасний голос OpenAI: 10 хвилин після відмови Google */
  var SPARE={t:0,why:''};function spare(w){SPARE.t=Date.now();SPARE.why=String(w||'обрив');if(window.console)console.warn('Соломія: запасний голос,',SPARE.why)}
  async function start(text){if(H.st!=='off')return;H.st='wait';H.err='';H.text=!!text;H.mute=false;var had=H.log.length>0,hi=had||text;draw();
    try{if(!text){var m=await navigator.mediaDevices.getUserMedia({audio:true});m.getTracks().forEach(function(t){t.stop()})}
      if(SPARE.t&&Date.now()-SPARE.t>6e5){SPARE.t=0;SPARE.why=''}var OA=PROV==='openai'||PROV==='google'&&SPARE.t?window.__helperOA:PROV==='google'?window.__helperGG:null;if(!OA)await sdk();SIG=sig();
      var o={agentId:AGENT,connectionType:'websocket',textOnly:!!text,clientTools:TOOLS,dynamicVariables:{screen:screen(false),history:past()||'немає'},
        onMessage:function(x){LASTT=Date.now();if((x.source||x.role)==='user'){if(!H.text)add('me',x.message);if(QUIETHI&&C){QUIETHI=0;C.setVolume({volume:1})}H.wait=1}else{if(hi&&!OA){hi=false;if(/^\s*Вітаю/.test(x.message))return}add('she',x.message);H.wait=0}draw()},
        onModeChange:function(x){H.mode=x.mode;LASTT=Date.now();if(QUIETHI&&x.mode==='speaking')QUIETHI=2;if(x.mode==='listening'&&C&&QUIETHI===2){QUIETHI=0;C.setVolume({volume:1})}draw()},
        onError:function(m){H.err=why({message:String(m)});H.wait=0;draw()},
        onDisconnect:function(d){if(c&&C&&C!==c)return;C=null;H.st='off';H.mode='';H.wait=0;if(d&&d.reason==='error'){if(OA&&OA===window.__helperGG&&!d.human){spare(d.why);start(!!text).then(function(){var l=H.log[H.log.length-1];if(C&&l&&l[0]==='me')C.sendUserMessage(l[1])});return}H.err=why(d)}draw()}},c=null,QUIETHI=0;
      if(FIRST&&hi&&!text)o.overrides={agent:{firstMessage:''}};
      o.onConversationCreated=function(z){if(!text&&had&&z.setVolume){QUIETHI=1;z.setVolume({volume:0});setTimeout(function(){if(QUIETHI){QUIETHI=0;z.setVolume({volume:1})}},6000)}};
      try{c=await(OA||window.__helperSDK).startSession(Object.assign({},o,{why:SPARE.why,resume:had}))}catch(e){
        /* основний голос не відповів (ліміт, обрив): пробуємо запасний, людина цього не помічає */
        if(OA!==window.__helperGG||!OA||/^(busy|day_limit|no_access)$/.test(e&&e.code||'')||/NotAllowed|Permission|NotFound/i.test((e&&e.name||'')+(e&&e.message||''))||H.st!=='wait')throw e;
        spare(e&&(e.code||e.message));c=await window.__helperOA.startSession(Object.assign({},o,{why:SPARE.why,resume:had}))}
      if(H.st!=='wait'){c.endSession();return}
      C=c;H.st='on';LASTT=Date.now();if(document.hidden&&!text){c.setMicMuted(true);if(c.pause)c.pause(true)}c.sendContextualUpdate(past()+'Екран людини зараз.\n'+screen(false));if(c.hello&&!hi)c.hello();draw();meter()
    }catch(e){C=null;H.st='off';H.err=why(e);draw()}}
  function stop(){var c=C;C=null;H.st='off';H.mode='';H.wait=0;draw();return c?c.endSession().catch(function(){}):Promise.resolve()}
  async function say(){var t=H.txt.trim();if(!t||H.st==='wait')return;H.txt='';add('me',t);H.wait=1;if(C&&!H.text)await stop();H.wait=1;if(H.st==='off')await start(true);if(!C){H.wait=0;draw();return}H.wait=1;LASTT=Date.now();C.sendUserMessage(t);draw()}
  function fbSet(t){FB.text=t.slice(0,4000);own();FB.ok=0;try{sessionStorage.setItem('fbText',FB.text)}catch(e){}}
  /* №18: один вислів людини дає одне зауваження, навіть якщо помічниця викликала запис двічі */
  function draftRemark(a){var t=T(a&&a.text),u=H.log.filter(function(m){return m[0]==='me'}).pop(),re=a&&a.mode==='replace_last';if(!t)return 'Немає тексту зауваження.';
    if(re){if(!FB.text.trim()&&Q.length){var x=Q.pop();DC={app:x.app,c:x.c};FB.files=x.files||[]}}
    else{if(u&&u===draftRemark.u)return 'Ці слова вже записані дослівно в одному зауваженні. Удруге не додавай.';if(u&&u[1].length>t.length*1.4&&u[1].length>60){t=u[1];draftRemark.u=u}if(qHas(t)||T(FB.text)===T(t))return 'Таке зауваження вже записане.';qAdd()}
    var z=/^([\s\S]*[.!?…])\s*([^.!?…]+[.!?…]?)$/.exec(t);if(z&&END.test(z[2]))t=z[1];
    fbSet(t);qSave();FB.view='form';H.open=true;H.tab='fb';draw();fbDraw();return 'Текст у вікні «Зауваження», людина звіряє. Надсилає вона сама, коли збере все.'+' Усього записано: '+(qN()+1)+'.'}
  function setView(a){var v=T(a&&a.view).toLowerCase();if(v==='strip'){H.open=false;setTimeout(draw,0);return 'Вікно згорнуто, розмова триває.'}if(v==='chat'){setTimeout(function(){tab('chat')},1500);H.open=true;return 'Відкриваю чат. Голосова розмова закінчиться, далі листуванням.'}if(v==='remark'){H.open=true;FB.view='form';H.tab='fb';draw();return 'Вікно зауваження відкрито.'}if(v==='face'){if(C&&H.text)setTimeout(function(){tab('talk')},1200);else{H.open=true;H.tab='talk';draw()}return 'Готово.'}return 'Є: face, strip, chat, remark.'}
  TOOLS.draft_remark=tool(async function(a){return draftRemark(a)});TOOLS.set_view=tool(async function(a){return setView(a)});
  /* екран змінила людина: кажемо помічниці, але вона не починає говорити сама */
  setInterval(function(){place();if(!C||RUN||document.hidden)return;var n=sig();if(n!==SIG&&n===start.n){SIG=n;C.sendContextualUpdate('Людина змінила екран.\n'+screen(false))}start.n=n;
    if(Date.now()-LASTT>180000){var tx=H.text;stop();if(!tx)H.err=PAUSED;draw()}},900);
  window.addEventListener('pagehide',function(){if(C)C.endSession().catch(function(){})});
  document.addEventListener('mouseover',function(e){var c=e.target.closest&&e.target.closest('#app .card,#pnl .card');if(!c)return;var h=c.querySelector('.kl,h3,.fdt b');OVER=h?T(h.textContent):''});
  function meter(){if(!C)return;var v=0;try{v=H.mode==='speaking'?C.getOutputVolume():H.mute||H.am?0:C.getInputVolume()}catch(e){}LVL+=(Math.min(1,v*2.2)-LVL)*.35;var e=document.getElementById('hlp');if(e)e.style.setProperty('--lv',LVL.toFixed(3));requestAnimationFrame(meter)}
  function word(){return H.st==='wait'?'З\'єдную…':H.st!=='on'?'':RUN?'Відкриваю…':H.mode==='speaking'?'Говорить':H.text?'':H.mute||H.am?'Мікрофон вимкнено':'Слухає'}
  var I={sq:'<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',mic:'<path d="M12 4a2.6 2.6 0 0 0-2.6 2.6v5a2.6 2.6 0 0 0 5.2 0v-5A2.6 2.6 0 0 0 12 4z"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3"/>',off:'<path d="M12 4a2.6 2.6 0 0 0-2.6 2.6v5a2.6 2.6 0 0 0 5.2 0v-5A2.6 2.6 0 0 0 12 4z"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3M5 4l14 16"/>',end:'<path d="M7 7l10 10M17 7L7 17"/>',dn:'<path d="M6 10l6 6 6-6"/>',up:'<path d="M6 15l6-6 6 6"/>',chat:'<path d="M4 5h16v11h-9l-4 4v-4H4z"/>',fb:'<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M13 20h6"/>',go:'<path d="M5 12h13M13 6l6 6-6 6"/>'};
  var WV='<span class="hwv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
  function b(k,l,i,cl){return '<button type="button" class="hlb '+(cl||'')+'" data-h="'+k+'" title="'+l+'" aria-label="'+l+'">'+ic(i)+'</button>'}
  function adm(){return !!window.LUMPURINI_DATA&&!!(window.TABLO_USER||{}).email}
  function live(){return H.st!=='off'&&!H.text}
  /* Ігор 29.12, №15: Соломія стоїть у куті без вікна; коли виїжджає панель, відходить ліворуч від неї, а як місця немає, згортається один раз. Відкрили самі, більше не ховається */
  function place(){var e=document.getElementById('hlp');if(!e)return;var m=innerWidth<=820,p=pnl(),s=document.getElementById('side'),sr=s&&!m?s.getBoundingClientRect().right:0,fig=H.open&&H.tab==='talk',w=fig?270:346,room=false,l=0;
    if(p){l=p.getBoundingClientRect().left;room=!m&&l-sr>=w&&!p.classList.contains('full')}
    if(p&&!place.p){place.p=true;if(!room&&H.open&&H.tab!=='fb'){H.open=false;place.back=true;draw();return}}
    if(!p&&place.p){place.p=false;if(place.back&&!H.open&&live()){place.back=false;H.open=true;draw();return}place.back=false}
    e.style.right=(H.open?(p&&room?innerWidth-l+(fig?0:16):fig?0:16):80)+'px';e.classList.toggle('hid',m&&document.body.classList.contains('sopen'))}
  function log(all){return H.log.map(function(m){return '<p class="'+m[0]+'">'+esc(m[1])+'</p>'}).join('')+(all&&H.wait?'<p class="she dt" aria-label="Пише"><i></i><i></i><i></i></p>':'')+(H.err?'<p class="er" role="alert">'+esc(H.err)+'</p>':'')}
  function put(e,q,x){var z=e.querySelector(q);if(!z||z.__v===x)return null;z.__v=x;z.innerHTML=x;return z}
  function draw(){if(!adm())return;var e=document.getElementById('hlp');if(!e){e=document.createElement('section');e.id='hlp';e.setAttribute('aria-label','Соломія');e.innerHTML='<div class="hfg" aria-hidden="true">'+vids()+'</div><div class="hin"></div>';document.body.appendChild(e);
      e.addEventListener('click',function(x){var q=x.target.closest('[data-h]');if(q)act(q.dataset.h);x.stopPropagation()});e.addEventListener('submit',function(x){x.preventDefault();say()});e.addEventListener('input',function(x){if(x.target.id==='hlpt')H.txt=x.target.value});
      e.addEventListener('keydown',function(x){if(x.target.closest('#fbk')&&x.key!=='Escape')return;x.stopPropagation();if(x.key==='Escape')act('close')})}
    var fo=H.open&&H.tab==='fb';if(FB.open!==fo){FB.open=fo;if(fo)fbLoad()}if(!fo&&document.getElementById('fbk'))FBD();qLoad();
    var view=H.open?H.tab:live()?'strip':'none';e.className=(H.open?'op ':'')+'v-'+view+(H.st==='on'?' live':'')+(H.mode==='speaking'?' talk':'');
    if(e.dataset.m!==view){var k=document.getElementById('fbk');if(k)k.remove();e.dataset.m=view;
      e.lastElementChild.innerHTML=view==='none'?'':view==='strip'?'<button type="button" class="hs" data-h="open" title="Розгорнути" aria-label="Розгорнути Соломію"><img src="'+MINI+'" alt=""><span></span>'+ic('up')+'</button><span class="hct"></span>':
        view==='talk'?'<p class="her" role="alert"></p><span class="hst" role="status"></span><div class="hbr"><span class="hct"></span>'+b('t:chat','Чат','chat')+'<span class="hfbb">'+b('t:fb','Зауваження','fb')+'<i></i></span>'+b('close','Згорнути','dn')+'</div>':
        '<div class="hh"><div class="seg" role="tablist"></div>'+b('close','Згорнути','dn','hmn')+'</div>'+
        (view==='chat'?'<div class="hb hlc"><div class="hlg" aria-live="polite"></div><form><input id="hlpt" maxlength="800" autocomplete="off" placeholder="Пишіть, чат зберігаємо" aria-label="Повідомлення помічниці"><button class="hlb" title="Надіслати" aria-label="Надіслати">'+ic('go')+'</button></form></div>':
         '<div class="hfb"></div><div class="hcb"><div class="hct"></div></div>')}
    if(fo&&!document.getElementById('fbk'))FBD();
    var w=word(),n=fbWait();
    put(e,'.hh .seg',[['talk','Розмова'],['chat','Чат'],['fb','Зауваження']].map(function(t){var on=H.tab===t[0];return '<button type="button" role="tab" aria-selected="'+on+'" data-h="t:'+t[0]+'" class="'+(on?'on':'')+'">'+t[1]+(t[0]==='fb'&&n&&!on?'<i>'+n+'</i>':'')+'</button>'}).join(''));
    put(e,'.her',esc(H.err));var hq=e.querySelector('.hfbb i');if(hq){hq.textContent=n||qN()||'';hq.className=n?'':'hqn'}
    var lg=put(e,'.hlg',(H.log.length||H.err?log(true):'<p class="she">Вітаю! Я Соломія, помічниця Платформи. Запитайте про будь-яку цифру або попросіть щось відкрити.</p>'));if(lg){lg.hidden=!lg.innerHTML;lg.scrollTop=1e5}
    var st=e.querySelector('.hst');if(st)st.textContent=w;var sp=e.querySelector('.hs>span');if(sp)sp.textContent=w;
    put(e,'.hct',view==='fb'&&!live()?'':!live()?'<button type="button" class="cbb hgo" data-h="talk">'+ic('mic')+'Поговорити</button><small class="hrec">Розмову зберігаємо</small>':H.st==='wait'?b('end','Скасувати','end','he'):b('mute',H.mute||H.am?'Увімкнути мікрофон':'Вимкнути мікрофон',H.mute||H.am?'off':'mic',H.mute||H.am?'of':'')+(view==='fb'?'<button type="button" class="cbtn" data-h="end">Закінчити</button>':b('end','Закінчити розмову','end','he')));
    var t=document.getElementById('hlpt');if(t&&t.value!==H.txt)t.value=H.txt;
    seat(e);button();vplay(e);place()}
  /* готове вікно «Зауваження» живе всередині спільного; у формі додаємо мікрофон */
  function seat(e){var h=e.querySelector('.hfb'),k=document.getElementById('fbk');if(!h||!k)return;if(k.parentNode!==h){h.innerHTML='';h.appendChild(k)}var f1=k.querySelector('.seg button');if(f1&&f1.firstChild)f1.firstChild.nodeValue='Нове';var r=k.querySelector('.fbn .fbr');if(!r)return;qList(k);var er=k.querySelector('.hde');if(er)er.remove();if(H.err){er=document.createElement('p');er.className='fbe hde';er.setAttribute('role','alert');er.textContent=H.err;r.parentNode.insertBefore(er,r)}}
  /* Ігор 31.12: доки людина жодного разу не відкрила помічницю, кнопка підрагує й показує підказку; 4 січня зникає сама */
  function seen(set){var k='hlpSeen:'+((window.TABLO_USER||{}).email||'');try{if(set)localStorage.setItem(k,'1');return Date.now()>=+new Date(2027,0,4)||!!localStorage.getItem(k)}catch(e){return true}}
  function button(){var x=document.getElementById('fbb');if(!x)return;x.removeAttribute('data-fb');x.setAttribute('data-hb','1');var n=fbWait(),t=H.open?'Згорнути':'Соломія, чат і зауваження'+(n?', нових відповідей: '+n:qN()?', у черзі: '+qN():'');x.title=t;x.setAttribute('aria-label',t);x.setAttribute('aria-expanded',H.open);if(H.open)seen(1);x.classList.toggle('nw',!H.open&&!live()&&!seen());document.body.classList.toggle('fbo',H.open||live());document.body.classList.toggle('hfig',H.open&&H.tab==='talk');
    var v=H.open?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5h16v12h-8.5L7 20.5v-4H4z"/><path d="M8.5 9.3v2.4M12 7.8v5.4M15.5 9.3v2.4"/></svg>'+(n?'<i>'+n+'</i>':qN()?'<i class="hqn">'+qN()+'</i>':'');if(x.__h!==v||!x.innerHTML){x.__h=v;x.innerHTML=v}}
  /* черга зауважень (Ігор 29.12): збираються з різних сторінок і йдуть одним пакетом. Живе в браузері (IndexedDB), переживає перехід і оновлення */
  var Q=[],P=null,QDB=null,DC=null;
  function qKey(){return 'q:'+((window.TABLO_USER||{}).email||'')}
  function qDb(){return QDB||(QDB=new Promise(function(ok,no){var o=indexedDB.open('platformaZauv',1);o.onupgradeneeded=function(){o.result.createObjectStore('q')};o.onsuccess=function(){ok(o.result)};o.onerror=no}))}
  /* тексти пишемо одразу (localStorage), щоб не загубилися при миттєвому оновленні; скриншоти окремо (IndexedDB) */
  function qLite(L){return L.map(function(x){return {u:x.u,app:x.app,c:x.c,text:x.text,nf:(x.files||[]).length}})}
  function qSave(){Q.concat(P?P.items:[]).forEach(function(x){if(!x.u)x.u=crypto.randomUUID()});try{localStorage.setItem(qKey(),JSON.stringify({q:qLite(Q),p:P&&{id:P.id,items:qLite(P.items)}}))}catch(e){}return qDb().then(function(d){return new Promise(function(ok,no){var t=d.transaction('q','readwrite');t.objectStore('q').put({q:Q,p:P},qKey());t.oncomplete=ok;t.onerror=no})}).catch(function(){H.err='Браузер не дає зберегти чергу. Не закривайте сторінку, доки не надішлете.'})}
  function qLoad(){if(qLoad.k===qKey())return;qLoad.k=qKey();var l=null;try{l=JSON.parse(localStorage.getItem(qKey())||'null')}catch(e){}
    if(l){Q=(l.q||[]).concat(Q);P=P||l.p||null}
    qDb().then(function(d){var g=d.transaction('q').objectStore('q').get(qKey());g.onsuccess=function(){var v=g.result;if(!v)return;if(!l){Q=(v.q||[]).concat(Q);P=P||v.p||null}else{var F={};(v.q||[]).concat(v.p?v.p.items:[]).forEach(function(x){F[x.u]=x.files});Q.concat(P?P.items:[]).forEach(function(x){if(!x.files&&F[x.u])x.files=F[x.u]})}fbDraw()}}).catch(function(){})}
  function ctx(){return {app:fbApp(),c:fbCtx()}}
  /* зауваження належить сторінці, де його почали */
  function qN(){return Q.length+(P?P.items.length:0)}
  function own(){if(!FB.text.trim()&&!FB.files.length)DC=null;else if(!DC)DC=ctx();return DC}
  function qHas(t){return Q.concat(P?P.items:[]).some(function(x){return T(x.text)===T(t)})}
  function qAdd(){var t=FB.text.trim();if(!t)return false;var o=own()||ctx();if(!qHas(t)||FB.files.length)Q.push({app:o.app,c:o.c,text:t,files:FB.files});FB.text='';FB.files=[];DC=null;FB.ok=0;FB.err='';try{sessionStorage.removeItem('fbText')}catch(e){}qSave();return true}
  function qBack(i){var x=Q.splice(i,1)[0];if(!x)return;qAdd();FB.text=x.text;FB.files=x.files||[];DC={app:x.app,c:x.c};try{sessionStorage.setItem('fbText',FB.text)}catch(e){}qSave();fbDraw();var t=document.getElementById('fbt');if(t)t.focus()}
  async function pack(){var F=window.__tabloFeedback,I=P.items.map(function(x,i){return {app:x.app,screen:x.c.screen,context:Object.assign({},x.c,{batch:{id:P.id,n:P.items.length,i:i+1}}),text:x.text,files:x.files||[]}});
    if(F.createBatch&&I.length>1)try{return await F.createBatch({items:I,batch:P.id})}catch(e){if(!/could not find the function|schema cache/i.test(e.message||''))throw e}
    while(I.length){await F.create(I[0]);I.shift();if(I.length){P.items.shift();await qSave()}}}
  var FS0=fbSend,SHIFT=0;
  fbSend=async function(){if(S.tab==='nfin')return;if(!adm())return FS0();if(FB.busy)return;SHIFT=Date.now();qAdd();if(!Q.length&&!P)return;FB.busy=1;FB.err='';FB.ok=0;fbDraw();
    var sent=0;
    try{while(P||Q.length){if(!P){P={id:crypto.randomUUID(),items:Q.slice(0,20)};Q=Q.slice(20);await qSave()}await pack();sent+=P.items.length;P=null;await qSave()}
      FB.ok=1;if(C)C.sendContextualUpdate('Людина натиснула «Надіслати»: зауважень відправлено '+sent+'. Якщо розмова триває, підтвердь одним реченням.')}
    catch(e){/* база відмовила: пакет повертається в чергу; немає зв'язку: лишається тим самим пакетом, щоб повтор не створив дублів */
      if(P&&!(e instanceof TypeError)){Q=P.items.concat(Q);P=null}await qSave();FB.err=(sent?'Частину надіслано. ':'')+fbErr(e).replace('текст збережено','усе збережено в черзі')}
    FB.busy=0;SHIFT=Date.now();fbDraw();fbLoad()};
  document.addEventListener('click',function(){if(FB.open&&adm())setTimeout(function(){var w=document.getElementById('fbc');if(w&&own())w.textContent=fbWhere(DC.c)},360)},true);
  document.addEventListener('input',function(e){if(e.target.id==='fbt'&&adm()){own();qBtns()}});
  function qBtns(){var k=document.getElementById('fbk');if(!k)return;var t=FB.text.trim(),n=qN()+(t?1:0),s=k.querySelector('[data-fb="send"]'),a=k.querySelector('.hqa');if(s){s.disabled=!!FB.busy||!n;s.textContent=FB.busy?'Надсилаємо…':'Надіслати'+(n>1?' усі '+n:'');s.title=n>1&&t?'У списку '+qN()+' і одне в полі':''}if(a)a.disabled=!t||!!FB.busy}
  function qList(k){var f=k.querySelector('.fbn');if(!f)return;var u=f.querySelector('.hql'),h=(P&&!FB.busy?P.items.map(function(x){return '<li class="lk"><div><b>'+esc(fbWhere(x.c))+', чекає зв\'язку</b><span>'+esc(x.text)+'</span></div></li>'}).join(''):'')+Q.map(function(x,i){return '<li><button type="button" data-q="'+i+'" title="Відкрити й виправити"><b>'+esc(fbWhere(x.c))+'</b><span>'+esc(x.text)+'</span></button><button type="button" class="hqx" data-qx="'+i+'" aria-label="Прибрати">×</button></li>'}).join('');
    if(!u){u=document.createElement('ul');u.className='hql';u.onclick=function(e){var q=e.target.closest('[data-q]'),x=e.target.closest('[data-qx]');if(FB.busy)return;if(x){Q.splice(+x.dataset.qx,1);qSave();fbDraw()}else if(q)qBack(+q.dataset.q)};f.insertBefore(u,f.firstChild)}
    if(u.__v!==h){u.__v=h;u.innerHTML=h}u.hidden=!h;
    var w=k.querySelector('#fbc');if(w&&own())w.textContent=fbWhere(DC.c);
    var sc=k.querySelector('.fbn .fbr label.cbtn');if(sc&&!sc.__i){sc.__i=1;sc.title='Додати скриншот';/* №16: форма щойно зсунулася, клік призначався іншій кнопці */sc.addEventListener('click',function(ev){if(Date.now()-SHIFT<900)ev.preventDefault()},true);sc.classList.add('hsc');sc.lastChild.nodeValue='';sc.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M5 17l5-5 4 4 2-2 3 3"/></svg><span>Скриншот</span>')}if(sc&&!k.querySelector('.hqa')){var a=document.createElement('button');a.type='button';a.className='cbtn hqa';a.textContent='Ще одне';a.title='Покласти в чергу й почати наступне';a.onclick=function(){if(qAdd()){fbDraw();var t=document.getElementById('fbt');if(t)t.focus()}};sc.after(a)}
    qBtns()}
  var FBD=fbDraw,FBM=fbMarks;
  fbMarks=function(){FBM.apply(this,arguments);var x=document.getElementById('fbb');if(x&&adm()){x.__h='';button()}};
  fbDraw=function(){FBD.apply(this,arguments);if(!adm())return;if(H.open&&H.tab==='fb'&&!FB.open){H.open=false}draw()};
  document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-hb]');if(!x||!adm())return;e.stopPropagation();if(H.open)act('close');else{H.err='';if(!live()&&fbWait()){H.tab='fb';FB.view='log'}act('open')}},true);
  /* малюнки рухів без тла; важкі беремо лише тоді, коли потрібні */
  function vids(){return '<img class="on" src="'+FIG+'" alt="">'+Object.keys(VID).map(function(k){return '<img class="v'+k+'" data-src="'+VID[k]+'" alt="">'}).join('')}
  function vplay(e){var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,k=H.mode==='speaking'?'talk':H.st==='on'?'listen':'idle',V=e.querySelectorAll('.hfg img');if(!H.open)return;Array.prototype.forEach.call(V,function(v){var c=v.dataset.src;if(c&&!calm&&!v.src&&(v.className==='v'+k||H.st!=='off')){v.onload=function(){vplay(e)};v.src=c}});
    var x=calm?null:e.querySelector('.hfg .v'+k);if(!x||!x.src||!x.complete)x=V[0];Array.prototype.forEach.call(V,function(v){v.classList.toggle('on',v===x)})}
  /* людина пише чи диктує своїм інструментом у поле: Соломія тим часом не слухає */
  function mic(){var a=document.activeElement;H.am=a&&a.id==='fbt'&&live()?1:0;if(C&&!H.text)C.setMicMuted(H.mute||!!H.am||document.hidden);draw()}
  /* людина на іншій вкладці (Ігор 31.12): одразу не чує й замовкає, повернулась: та сама розмова далі; за 2 хвилини з'єднання звільняємо */
  var AWAY=0,PAUSED='Розмову призупинено. Натисніть «Поговорити», і продовжимо.';
  document.addEventListener('visibilitychange',function(){clearTimeout(AWAY);if(document.hidden)AWAY=setTimeout(function(){if(document.hidden&&H.st!=='off'){var tx=H.text;stop();if(!tx)H.err=PAUSED;draw()}},120000);LASTT=Date.now();if(C&&!H.text){if(C.pause)C.pause(document.hidden);else C.setVolume({volume:document.hidden?0:1});mic()}});
  ['focusin','focusout'].forEach(function(n){document.addEventListener(n,function(e){if(e.target.id==='fbt'&&adm())setTimeout(function(){var a=document.activeElement,o=H.am;if(!!o===!!(a&&a.id==='fbt'&&live()))return;if(o)H.amOff=Date.now();mic()},30)})});
  async function tab(k){/* після листування розмова знову з голосом: текстове з'єднання звуку не має */var vo=k==='talk'&&C&&H.text;if(vo)await stop();if(k==='chat'&&live())await stop();H.err='';H.open=true;H.tab=k;if(k==='fb'){FB.ok=0;FB.err='';FB.view=fbWait()?'log':'form'}try{localStorage.setItem('hlpTab',k)}catch(e){}draw();var f=document.querySelector(k==='chat'?'#hlpt':k==='talk'?'#hlp .hgo':'#fbt');if(f&&innerWidth>820)f.focus();if(vo)await start();if(live())mic()}
  function act(k){if(k==='open'){H.open=true;if(live()&&H.tab==='chat')H.tab='talk';draw();return}
    if(k==='close'){H.open=false;draw();if(live())mic();var x=document.querySelector('#fbb');if(x)x.focus();return}
    if(k.slice(0,2)==='t:')return tab(k.slice(2));
    if(k==='talk')start();else if(k==='end')stop();else if(k==='mute'&&C){if(H.am||Date.now()-H.amOff<600){H.mute=false;mic();return}H.mute=!H.mute;mic()}}
  (function t(){if(!window.LUMPURINI_DATA||!window.TABLO_USER)return setTimeout(t,1000);draw()})();
})();
