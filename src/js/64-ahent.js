/* Вікно агента. Сервер підключається через window.__tabloAgent (data.js): send({page,name,conversation,text}) -> {text,message,file}; rate({message,rating,comment}). */
/* Агенти за розділами: ім'я й підпис беруться лише звідси (або з відповіді сервера: agent_name, agent_role) */
var AGENTS={tov:{name:'Скрудж Макдак',role:'запаси й замовлення товару',about:'Відповідаю за запаси й замовлення товару',page:'stock'}};
function agInfo(){var a=AGENTS[secOf(S.tab)]||AGENTS.tov;return {name:AG.srvName||a.name,role:AG.srvRole||a.role,about:a.about,page:a.page}}
var AG={open:false,name:null,code:null,conv:null,busy:false,msgs:[],started:false,slow:null};
function agUser(){var u=window.TABLO_USER;if(u&&u.name){AG.name=String(u.name).split(/\s+/)[0];AG.acct=true}}
function agNameOk(n){return !!n&&n.length<=25&&!/[.?!,;:]/.test(n)}
try{AG.name=localStorage.getItem('tabloAgentName')||null;if(AG.name&&!agNameOk(AG.name)){AG.name=null;localStorage.removeItem('tabloAgentName')}AG.code=localStorage.getItem('tabloAgentCode')||null}catch(e){}
var AG_ERR={forbidden:'Код тесту не підійшов. Введіть його ще раз.',no_api_key:'Агент ще не ввімкнений: на сервері немає ключа. Спробуйте пізніше.',daily_limit:'На сьогодні ліміт розмов з агентом вичерпано. Спробуйте завтра.',busy:'Агент ще готує попередню відповідь. Зачекайте хвилину.',timeout:'Агент не встиг відповісти за 6 хвилин. Спробуйте ще раз.',api_rate_limit:'Сервіс агента перевантажений. Спробуйте за кілька хвилин.',api_overloaded:'Сервіс агента перевантажений. Спробуйте за кілька хвилин.',bad_text:'Повідомлення задовге. Скоротіть його, будь ласка.'};
function agEl(id){return document.getElementById(id)}
function mdInline(t){return t.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>')}
function md(src){var L=esc(String(src||'')).split(/\r?\n/),h='',i=0,para=[];function flush(){if(para.length){h+='<p>'+mdInline(para.join('<br>'))+'</p>';para=[]}}
  function cells(l){return l.replace(/^\s*\|/,'').replace(/\|\s*$/,'').split('|').map(function(c){return c.trim()})}
  while(i<L.length){var l=L[i];
    if(/^\s*\|.*\|\s*$/.test(l)&&i+1<L.length&&/^\s*\|?[\s:|-]+\|?\s*$/.test(L[i+1])&&L[i+1].indexOf('-')>=0){flush();var hd=cells(l);i+=2;h+='<div class="tw"><table><tr>'+hd.map(function(c){return '<th>'+mdInline(c)+'</th>'}).join('')+'</tr>';
      while(i<L.length&&/^\s*\|.*\|\s*$/.test(L[i])){h+='<tr>'+cells(L[i]).map(function(c){return '<td>'+mdInline(c)+'</td>'}).join('')+'</tr>';i++}h+='</table></div>';continue}
    var m;if(m=l.match(/^\s*(#{1,4})\s+(.*)$/)){flush();h+='<h5>'+mdInline(m[2])+'</h5>';i++;continue}
    if(/^\s*([-*•]|\d+[.)])\s+/.test(l)){flush();var ord=/^\s*\d+[.)]\s+/.test(l);h+=ord?'<ol>':'<ul>';while(i<L.length&&/^\s*([-*•]|\d+[.)])\s+/.test(L[i])){h+='<li>'+mdInline(L[i].replace(/^\s*([-*•]|\d+[.)])\s+/,''))+'</li>';i++}h+=ord?'</ol>':'</ul>';continue}
    if(!l.trim()){flush();i++;continue}para.push(l);i++}
  flush();return h}
function agDraw(){var m=agEl('agm'),h='';AG.msgs.forEach(function(x,i){
    h+='<div class="am '+x.k+'">'+(x.k==='a'?md(x.t):esc(x.t))+'</div>';
    if(x.file)h+='<button class="afile" data-ag="file" data-i="'+i+'">Завантажити замовлення файлом</button>';
    if(x.k==='a'&&x.id)h+='<div class="ar"><div class="q">Оцініть відповідь:</div><button data-ag="rate" data-i="'+i+'" data-r="useful" class="'+(x.r==='useful'?'on':'')+'">Корисно</button><button data-ag="rate" data-i="'+i+'" data-r="miss" class="'+(x.r==='miss'?'on':'')+'">Мимо</button>'+
      (x.r?'<textarea rows="2" data-agc="'+i+'" placeholder="Коментар, якщо хочете: що було не так або чого бракувало">'+esc(x.c||'')+'</textarea><button data-ag="comment" data-i="'+i+'" style="margin-top:6px">Зберегти коментар</button>'+(x.saved?'<div class="ok">Збережено, дякуємо.</div>':''):'')+'</div>'});
  if(AG.busy)h+='<div class="am w">'+(AG.slow||'Агент думає…')+'</div>';m.innerHTML=h;m.scrollTop=m.scrollHeight;agInput();if(agEl('ags'))agEl('ags').disabled=AG.busy;
  agEl('agn').innerHTML=AG.name&&!AG.acct?'<a href="#" data-ag="rename">не '+esc(AG.name)+'?</a>':''}
function agInput(){var el=agEl('agi');if(!el)return;var k=!AG.name?'name':!AG.code?'code':'msg';if(el.dataset.k===k)return;el.dataset.k=k;
  if(k==='name')el.innerHTML='<form class="agnf" data-agf="name"><label for="agt">Ваше ім\'я</label><input id="agt" autocomplete="given-name" maxlength="25"><button id="ags" type="submit">Далі</button></form>';
  else if(k==='code')el.innerHTML=('<form class="agnf" data-agf="code"><label for="agt">Код тесту ('+"його дає "+CFG.who.owner+')</label><input id="agt" type="password" autocomplete="off"><button id="ags" type="submit">Далі</button></form>');
  else el.innerHTML='<textarea id="agt" rows="1" placeholder="Ваше питання…"></textarea><button id="ags" data-ag="send" title="Надіслати" aria-label="Надіслати"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>';
  if(AG.open)setTimeout(function(){var t=agEl('agt');if(t)t.focus()},30)}
function agHello(){var ai=agInfo();AG.msgs.push({k:'a',t:'Привіт, '+AG.name+'. Я '+ai.name+', '+ai.about.charAt(0).toLowerCase()+ai.about.slice(1)+'. Чекаю вашого питання.'})}
function agNewConv(){AG.conv=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'c'+Date.now()+Math.random().toString(16).slice(2)}
function agAsk(text,show,slow){var api=window.__tabloAgent;if(show)AG.msgs.push({k:'u',t:text});
  if(!api||!api.send){AG.msgs.push({k:'e',t:'Агент ще не підключений. Спробуйте пізніше.'});agDraw();return Promise.resolve(false)}
  AG.busy=true;AG.slow=slow||null;agDraw();return api.send({page:agInfo().page,tab:S.tab,code:AG.code,name:AG.name,conversation:AG.conv,text:text}).then(function(r){AG.busy=false;AG.slow=null;if(r.agent_name)AG.srvName=r.agent_name;if(r.agent_role)AG.srvRole=r.agent_role;AG.msgs.push({k:'a',t:r.text||'',id:r.message||null,file:r.file||null});agDraw();return true})
    .catch(function(er){AG.busy=false;AG.slow=null;var c=er&&er.message;AG.msgs.push({k:'e',t:AG_ERR[c]||'Не вдалося отримати відповідь. Спробуйте ще раз за хвилину.'});if(c==='forbidden'){AG.code=null;AG.pend=show?null:text;try{localStorage.removeItem('tabloAgentCode')}catch(e){}}agDraw();return false})}
function agStart(){if(AG.started)return;AG.started=true;agNewConv();if(AG.name)agHello();else AG.msgs.push({k:'a',t:'Я '+agInfo().name+'. '+agInfo().about+'. На час тесту назвіться один раз, далі я вас пам’ятатиму.'});agDraw()}
function agForm(kind){var inp=agEl('agt'),t=inp?inp.value.trim():'';if(!t)return;
  if(kind==='name'){if(!agNameOk(t)){AG.msgs.push({k:'e',t:'Введіть лише ім\'я, без речень і розділових знаків (до 25 символів).'});agDraw();return}AG.name=t;try{localStorage.setItem('tabloAgentName',AG.name)}catch(e){}if(!AG.code)AG.msgs.push({k:'a',t:'Дякую, '+AG.name+'! Це тестова версія: введіть унизу код тесту.'});else agHello();agDraw();return}
  AG.code=t;try{localStorage.setItem('tabloAgentCode',t)}catch(e){}var pt=AG.pend;AG.pend=null;if(pt){agAsk(pt,false)}else{agHello();agDraw()}}
function agSend(){var ta=agEl('agt'),t=ta?ta.value.trim():'';if(!t||AG.busy||!AG.name||!AG.code)return;ta.value='';agAsk(t,true).then(function(ok){if(!ok&&!ta.value)ta.value=t})}
function agRename(){AG.name=null;try{localStorage.removeItem('tabloAgentName')}catch(e){}AG.msgs=[];AG.started=false;agStart()}
document.addEventListener('submit',function(e){var f=e.target.closest&&e.target.closest('[data-agf]');if(!f)return;e.preventDefault();agForm(f.dataset.agf)});
(function(){var B=null,MH=0;try{B=JSON.parse(localStorage.getItem('tabloAgentBox4')||'null')}catch(e){}try{MH=+localStorage.getItem('tabloAgentH')||0}catch(e){}
  var rs=document.documentElement.style;function mob(){return innerWidth<=820}
  function dockBox(){var W=innerWidth,H=innerHeight,sd=document.querySelector('.side'),x0=sd?Math.max(0,sd.getBoundingClientRect().left):0,tx=0,t=document.querySelector('.tw table td b, .tw table td');
    if(t){var r=document.createRange();r.selectNodeContents(t);tx=r.getBoundingClientRect().left}if(!(tx>x0+260))tx=x0+300;B.x=x0;B.w=Math.round(tx-8-x0);B.h=Math.round(H*.62);B.y=H-B.h}
  window.__agDock=function(){if(B&&B.dock){dockBox();fit()}};
  function fit(){var W=innerWidth,H=innerHeight;if(!B)B={x:0,y:0,w:300,h:Math.round(H*.62),dock:1};if(B.dock)dockBox();B.w=Math.max(220,Math.min(B.w,W));B.h=Math.max(220,Math.min(B.h,H));
    B.x=Math.max(0,Math.min(B.x,W-B.w));B.y=Math.max(0,Math.min(B.y,H-B.h));
    rs.setProperty('--agx',B.x+'px');rs.setProperty('--agy',B.y+'px');rs.setProperty('--agw',B.w+'px');rs.setProperty('--agh',B.h+'px');if(MH)rs.setProperty('--agm',Math.max(170,Math.min(MH,H*0.85))+'px')}
  fit();addEventListener('resize',fit);var dr=null;
  document.addEventListener('pointerdown',function(e){if(!e.target.closest)return;if(e.target.closest('#agh button,#agh a'))return;var z=e.target.closest('[data-agz]'),h=e.target.closest('#agh');if(!z&&!h)return;
    dr={m:z?z.dataset.agz:'move',x:e.clientX,y:e.clientY,b:{x:B.x,y:B.y,w:B.w,h:B.h},mh:MH||Math.round(innerHeight*.62)};e.preventDefault()});
  document.addEventListener('pointermove',function(e){if(!dr)return;var dx=e.clientX-dr.x,dy=e.clientY-dr.y,b=dr.b,m=dr.m;
    if(mob()){MH=Math.max(170,Math.min(innerHeight*.85,dr.mh-dy));rs.setProperty('--agm',MH+'px');return}
    B.dock=0;if(m==='move'){B.x=b.x+dx;B.y=b.y+dy}else{if(m.indexOf('e')>=0)B.w=b.w+dx;if(m.indexOf('s')>=0)B.h=b.h+dy;if(m.indexOf('w')>=0){var w=Math.max(220,b.w-dx);B.x=b.x+(b.w-w);B.w=w}if(m.indexOf('n')>=0){var hh=Math.max(220,b.h-dy);B.y=b.y+(b.h-hh);B.h=hh}}fit()});
  document.addEventListener('pointerup',function(){if(!dr)return;dr=null;try{localStorage.setItem('tabloAgentBox4',JSON.stringify(B));if(MH)localStorage.setItem('tabloAgentH',String(MH))}catch(e){}})})();
function agRate(i,r,c){var x=AG.msgs[i];if(!x)return;if(r){x.r=r;x.saved=false}if(c!=null)x.c=c;var api=window.__tabloAgent;if(api&&api.rate)api.rate({code:AG.code,message:x.id,rating:x.r,comment:x.c||''}).then(function(){if(c!=null){x.saved=true;agDraw()}}).catch(function(){});agDraw()}
function agCsv(rows){return rows.map(function(r){return (Array.isArray(r)?r:Object.keys(r).map(function(k){return r[k]})).map(function(c){c=c==null?'':String(c);return /[";\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(';')}).join('\r\n')}
function agFile(i){var f=(AG.msgs[i]||{}).file;if(!f)return;if(f.url){window.open(f.url,'_blank');return}var txt=f.content||'';if(!txt&&f.rows){var rows=f.rows.slice();if(f.columns)rows.unshift(f.columns);txt=agCsv(rows)}
  var b=new Blob(['﻿'+txt],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(f.name||'zamovlennia').replace(/\.csv$/i,'')+'.csv';document.body.appendChild(a);a.click();a.remove()}
document.addEventListener('click',function(e){var t=e.target.closest('[data-ag]');if(!t)return;var a=t.dataset.ag,i=+t.dataset.i;
  if(a==='open'){AG.open=true;if(window.__agDock)window.__agDock();document.body.classList.add('agopen');agStart();var t0=agEl('agt');if(t0)t0.focus()}
  else if(a==='close'){AG.open=false;document.body.classList.remove('agopen')}
  else if(a==='send')agSend();else if(a==='rate')agRate(i,t.dataset.r,null);
  else if(a==='comment'){var ta=document.querySelector('[data-agc="'+i+'"]');agRate(i,null,ta?ta.value.trim():'')}
  else if(a==='file')agFile(i);else if(a==='rename'){e.preventDefault();agRename()}});
document.addEventListener('keydown',function(e){if(e.target&&e.target.id==='agt'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();agSend()}});
function start(){if(!window.LUMPURINI_DATA||D)return;D=window.LUMPURINI_DATA;agUser();if(location.hash.length>1)fromHash();else render()}
window.addEventListener('tablo-data',start);window.addEventListener('tablo-user',function(){if(D)render();agUser()});var iv=setInterval(function(){if(D)clearInterval(iv);else start()},300);
