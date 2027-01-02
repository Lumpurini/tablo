/* «Зауваження»: спільна кнопка на кожному екрані. Текст, скриншоти, листування й статус. Дані: window.__tabloFeedback (data.js) */
var FB={open:false,view:'list',rows:null,err:'',files:[],text:'',busy:0,bad:0,app:''};
try{FB.text=sessionStorage.getItem('fbText')||''}catch(e){}
var FBS={'прийнято':['na','Прийнято'],'в роботі':['na','В роботі'],'потрібне підтвердження Ігоря':['wa','Чекає рішення Ігоря'],'виправлено':['up','Виправлено'],'закрито':['','Закрито']};
function fbOn(){return !!window.__tabloFeedback}
function fbApp(){return S.tab}
function fbCtx(){var tb=TABS.filter(function(t){return t[0]===S.tab})[0]||[],p=document.querySelector('#pnl.on .pnlh b'),c={url:location.href.replace(/([?&#](?:access_token|refresh_token|code)=)[^&]*/g,'$1…'),version:document.lastModified,width:innerWidth,screen:tb[1]||fbApp()};
  c.is_app=tb[2]==='act';
  if(p){c.panel=p.textContent.trim();if(FB.pn)c.item=FB.pn}
  if(S.tab==='prices'&&typeof pzGet==='function'){var ch=pzGet().ch;if(FB.pn&&p&&/^m:[a-z_]+\|/.test(FB.pn)){ch=FB.pn.slice(2).split('|')[0];c.sku=FB.pn.split('|')[1]}if(ch&&PC){var q=pzCh(ch);c.channel=q?q.n:ch}}
  return c}
function fbWhere(c){return [c.screen,c.channel,c.panel].filter(function(v,i,L){return v&&L.indexOf(v)===i}).join(' · ')}
/* скільки моїх зауважень мають відповідь, якої я ще не бачив; побачене пам'ятає браузер */
var FBseen={};try{FBseen=JSON.parse(localStorage.getItem('fbSeen')||'{}')||{}}catch(e){}
function fbLast(r){var M=r.messages||[],m=M[M.length-1];return m&&m.who==='Claude'?m.at:''}
function fbNew(r){var a=r.mine!==false&&fbLast(r);return !!a&&FBseen[r.id]!==a}
/* журнал короткий: закрите зникає, щойно людина бачила відповідь; виправлене чи прийняте без реакції зникає за 3 дні. У роботі й те, що чекає рішення, лишається. У базі зберігається все */
function fbKeep(r){if((FB.fresh||{})[r.id])return true;var old=function(t){return Date.now()-new Date(t)>3*864e5};if(r.status==='закрито')return fbNew(r)&&!old(fbLast(r));if(r.status==='в роботі'||r.status==='потрібне підтвердження Ігоря')return true;var a=fbLast(r);return !a||!old(a)}
function fbWait(){return (FB.rows||[]).filter(function(r){return fbNew(r)&&fbKeep(r)}).length}
function fbSee(){FB.fresh=FB.fresh||{};(FB.rows||[]).filter(fbKeep).forEach(function(r){if(fbNew(r)){FB.fresh[r.id]=1;FBseen[r.id]=fbLast(r)}});try{localStorage.setItem('fbSeen',JSON.stringify(FBseen))}catch(e){}}
function fbMarks(){if(!fbOn())return;var b=document.getElementById('fbb'),n=fbWait();if(!b){b=document.createElement('button');b.type='button';b.id='fbb';b.setAttribute('data-fb','open');document.body.appendChild(b)}
  var t=FB.open?'Закрити зауваження':'Зауваження'+(n?', нових відповідей: '+n:'');b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-expanded',!!FB.open);document.body.classList.toggle('fbo',!!FB.open);
  b.innerHTML=(FB.open?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5h16v12h-8.5L7 20.5v-4H4z"/><path d="M12 7.5v3.6M12 13.6v.1"/></svg>'+(n?'<i>'+n+'</i>':''))}
function fbWhen(t){var d=new Date(t);return isNaN(d)?'':d.toLocaleDateString('uk-UA',{day:'2-digit',month:'2-digit'})+', '+d.toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'})}
function fbFiles(ed){return FB.files.length?'<div class="fbf">'+FB.files.map(function(f,i){return '<span><img src="data:'+f.type+';base64,'+f.data+'" alt="Скриншот '+(i+1)+'"><button type="button" data-fb="rm:'+i+'" aria-label="Прибрати скриншот '+(i+1)+'">×</button></span>'}).join('')+'</div>':''}
function fbForm(){return '<div class="fbn"><textarea id="fbt" rows="5" maxlength="4000" placeholder="Що заважає або що покращити?" aria-label="Зауваження">'+esc(FB.text)+'</textarea>'+fbFiles()+'<small id="fbc">'+esc(fbWhere(fbCtx()))+'</small>'+(FB.err?'<p class="fbe" role="alert">'+esc(FB.err)+'</p>':'')+
  '<div class="fbr"><label class="cbtn"><input type="file" accept="image/*" multiple data-fbf>Скриншот</label><button type="button" class="cbb" data-fb="send"'+(FB.busy||!FB.text.trim()?' disabled':'')+'>'+(FB.busy?'Надсилаємо…':'Надіслати')+'</button></div></div>'}
function fbRow(r){var s=FBS[r.status]||['na',r.status],M=(r.messages||[]).filter(function(m,i){return !(i===0&&m.text===r.text)}),no=FB.no===r.id,my=r.mine!==false;
  return '<div class="fbi'+((FB.fresh||{})[r.id]?' new':'')+'"><div class="fbh"><span class="pill '+s[0]+'">'+esc(s[1])+'</span><small>№ '+esc(r.id)+', '+fbWhen(r.created_at)+(my?'':', '+esc(r.author||''))+'</small></div><p>'+esc(r.text)+'</p>'+
    ((r.files||[]).length?'<div class="fbp">'+r.files.map(function(q,i){return '<button type="button" class="cbtn" data-fb="pic:'+esc(r.id+'|'+q.id)+'">Скриншот '+(i+1)+'</button>'}).join('')+'</div>':'')+
    M.map(function(m){return '<div class="fbm'+(m.who==='людина'?' me':'')+'"><small>'+esc(m.who==='людина'&&my&&(!m.name||m.name===r.author)?'Ви':m.name||m.who)+', '+fbWhen(m.at)+'</small>'+esc(m.text)+'</div>'}).join('')+
    (no||FB.re===r.id?'<textarea id="fbq" rows="2" maxlength="4000" placeholder="'+(no?'Що лишилося не так?':'Відповідь')+'" aria-label="'+(no?'Що лишилося не так?':'Відповідь')+'">'+esc(FB.q||'')+'</textarea><div class="fbr"><button type="button" class="cbtn" data-fb="x">Скасувати</button><button type="button" class="cbb" data-fb="'+(no?'nosend:':'resend:')+esc(r.id)+'"'+(FB.busy?' disabled':'')+'>Надіслати</button></div>':
      r.can_answer===false?'':r.status==='виправлено'&&my?'<div class="fbr"><button type="button" class="cbb" data-fb="ok:'+esc(r.id)+'"'+(FB.busy?' disabled':'')+'>Усе добре</button><button type="button" class="cbtn" data-fb="no:'+esc(r.id)+'">Не виправлено</button></div>':
      r.status!=='закрито'?'<div class="fbr"><button type="button" class="cbtn" data-fb="re:'+esc(r.id)+'">Відповісти</button></div>':'')+'</div>'}
function fbDraw(){if(FB.open&&FB.view==='log')fbSee();fbMarks();var e=document.getElementById('fbk');if(!FB.open){if(e)e.remove();return}
  var act=e&&document.activeElement&&e.contains(document.activeElement)?document.activeElement.id:'',sel=act?[document.activeElement.selectionStart,document.activeElement.selectionEnd]:0,sc=e?e.querySelector('.fbl').scrollTop:0;
  if(!e){e=document.createElement('section');e.id='fbk';e.setAttribute('role','dialog');e.setAttribute('aria-label','Зауваження');e.addEventListener('click',function(x){x.stopPropagation()});document.body.appendChild(e)}
  var log=FB.view==='log',n=fbWait();
  e.innerHTML='<div class="seg" role="tablist">'+[['form','Зауваження'],['log','Журнал']].map(function(v){var on=(v[0]==='log')===log;return '<button type="button" role="tab" aria-selected="'+on+'" data-fb="v:'+v[0]+'" class="'+(on?'on':'')+'">'+v[1]+(v[0]==='log'&&n&&!log?'<i>'+n+'</i>':'')+'</button>'}).join('')+'</div><div class="fbl">'+
    (!log?fbForm()+(FB.ok?'<p class="fbk" role="status">Дякуємо, надіслано. Відповідь буде в журналі.</p>':''):(FB.err?'<p class="fbe" role="alert">'+esc(FB.err)+'</p>':'')+
    (FB.rows===null?(FB.bad?'<p class="mut">Не вдалося отримати ваші зауваження.</p>':'<p class="mut">Завантаження…</p>'):FB.rows.filter(fbKeep).length?FB.rows.filter(fbKeep).map(fbRow).join(''):'<p class="mut">Відкритих зауважень немає.</p>'))+'</div>';
  e.querySelector('.fbl').scrollTop=sc;if(act){var n=document.getElementById(act);if(n){n.focus();if(sel)try{n.setSelectionRange(sel[0],sel[1])}catch(x){}}}}
function fbLoad(){if(!fbOn()||S.tab==='nfin')return;if(FB.app!==fbApp()){FB.app=fbApp();FB.rows=null}var k=FB.k=(FB.k||0)+1;return window.__tabloFeedback.list(fbApp()).then(function(b){if(k!==FB.k)return;var o=JSON.stringify(FB.rows);FB.rows=(b&&b.rows)||[];FB.bad=0;fbMarks();if(o!==JSON.stringify(FB.rows))fbDraw()}).catch(function(){if(k!==FB.k)return;FB.bad=1;if(FB.rows===null)fbDraw()})}
/* список живий, доки вікно відкрите й вкладка видима */
setInterval(function(){if(FB.open&&!document.hidden&&!FB.busy)fbLoad()},20000);
function fbPic(f){return new Promise(function(ok,no){if(!/^image\//.test(f.type))return no();var u=URL.createObjectURL(f),i=new Image();i.onload=function(){var m=1600,q=.85,c=document.createElement('canvas'),d;do{var k=Math.min(1,m/Math.max(i.width,i.height));c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q).split(',')[1];m*=.8;q=Math.max(.6,q-.1)}while(d.length>7e5&&m>500);URL.revokeObjectURL(u);ok({name:(f.name||'skrinshot').replace(/\.\w+$/,'')+'.jpg',type:'image/jpeg',data:d})};i.onerror=function(){URL.revokeObjectURL(u);no()};i.src=u})}
function fbAdd(L){if(S.tab==='nfin')return;L=[].slice.call(L);var free=3-FB.files.length;FB.err=L.length>free?'Можна додати до трьох скриншотів.':'';Promise.all(L.slice(0,Math.max(0,free)).map(function(f){return fbPic(f).then(function(x){FB.files.push(x)},function(){FB.err='Цей файл не схожий на зображення.'})})).then(fbDraw)}
function fbShow(q){var i=q.split('|'),z=document.getElementById('fbz');if(z)z.remove();z=document.createElement('div');z.id='fbz';z.setAttribute('data-fb','unpic');z.innerHTML='<p>Завантаження…</p>';document.body.appendChild(z);
  window.__tabloFeedback.file({id:+i[0]||i[0],file:+i[1]||i[1]}).then(function(f){if(!f||!/^image\/(jpeg|png|webp)$/.test(f.type)||!/^[A-Za-z0-9+\/=\s]+$/.test(f.data))throw 0;z.innerHTML='<img alt="Скриншот" src="data:'+f.type+';base64,'+f.data+'">'}).catch(function(){z.innerHTML='<p>Не вдалося відкрити скриншот.</p>'})}
function fbErr(e){var m=e&&e.message||'';return 'Не надіслано, текст збережено. '+(/^[А-ЯІЇЄҐ]/.test(m)?m:'Спробуйте ще раз.')}
function fbSend(){if(S.tab==='nfin'||FB.busy||!FB.text.trim())return;FB.busy=1;FB.err='';FB.ok=0;var c=fbCtx();fbDraw();window.__tabloFeedback.create({app:fbApp(),screen:c.screen,context:c,text:FB.text.trim(),files:FB.files}).then(function(){FB.busy=0;FB.text='';FB.files=[];FB.ok=1;try{sessionStorage.removeItem('fbText')}catch(e){}fbDraw();return fbLoad()}).catch(function(e){FB.busy=0;FB.err=fbErr(e);fbDraw()})}
function fbReply(id,text,res){if(FB.busy)return;if(res!=='добре'&&!(text||'').trim()){var q=document.getElementById('fbq');if(q)q.focus();return}FB.busy=1;FB.err='';fbDraw();window.__tabloFeedback.reply({id:id,text:(text||'').trim()||null,result:res}).then(function(){FB.busy=0;if(FB.fresh)delete FB.fresh[id];if(res==='добре')FB.rows=(FB.rows||[]).filter(function(r){return r.id!==id});FB.no=FB.re=null;FB.q='';fbDraw();return fbLoad()}).catch(function(e){FB.busy=0;FB.err=fbErr(e);fbDraw()})}
document.addEventListener('click',function(e){var x=e.target.closest;if(!x)return;var p=e.target.closest('[data-pn]');if(p&&!/^(close|full|back)$/.test(p.getAttribute('data-pn')))FB.pn=p.getAttribute('data-pn');
  if(FB.open)setTimeout(function(){var c=document.getElementById('fbc');if(!c)return;c.textContent=fbWhere(fbCtx());if(FB.app!==fbApp()){fbLoad();fbDraw()}},350);
  var b=e.target.closest('[data-fb]');if(!b||b.disabled)return;e.stopPropagation();var v=b.getAttribute('data-fb'),i=v.indexOf(':'),k=i<0?v:v.slice(0,i),q=i<0?'':v.slice(i+1),id=/^\d+$/.test(q)?+q:q;
  if(S.tab==='nfin')return;
  if(k==='open'){if(FB.open){FB.open=false}else{FB.open=true;FB.fresh={};FB.view=fbWait()?'log':'form';FB.ok=0;FB.err='';fbLoad()}fbDraw();var t=document.getElementById('fbt');if(t)t.focus();return}
  if(k==='pic')return fbShow(q);if(k==='unpic'){var z=document.getElementById('fbz');if(z)z.remove();return}
  if(k==='v'){FB.view=q;FB.err='';FB.ok=0;if(q==='log')FB.fresh={}}else if(k==='rm')FB.files.splice(+q,1);else if(k==='send')return fbSend();
  else if(k==='ok')return fbReply(id,'','добре');else if(k==='no'){FB.no=id;FB.re=null;FB.q=''}else if(k==='re'){FB.re=id;FB.no=null;FB.q=''}else if(k==='x'){FB.no=FB.re=null;FB.q=''}
  else if(k==='nosend')return fbReply(id,FB.q,'не виправлено');else if(k==='resend')return fbReply(id,FB.q,null);
  fbDraw();var n=document.getElementById('fbq');if(n&&(k==='no'||k==='re'))n.focus()},true);
document.addEventListener('input',function(e){if(e.target.id==='fbt'){FB.text=e.target.value;try{sessionStorage.setItem('fbText',FB.text)}catch(x){}var b=document.querySelector('#fbk [data-fb="send"]');if(b)b.disabled=!!FB.busy||!FB.text.trim()}else if(e.target.id==='fbq')FB.q=e.target.value});
document.addEventListener('change',function(e){if(e.target.hasAttribute&&e.target.hasAttribute('data-fbf'))fbAdd(e.target.files)});
document.addEventListener('paste',function(e){if(!FB.open||!e.clipboardData)return;var L=[].filter.call(e.clipboardData.files||[],function(f){return /^image\//.test(f.type)});if(L.length){e.preventDefault();fbAdd(L)}});
window.addEventListener('keydown',function(e){if(e.key==='Escape'&&FB.open){e.stopPropagation();var z=document.getElementById('fbz');if(z){z.remove();return}FB.open=false;fbDraw()}},true);
/* кнопка з'являється, щойно людина ввійшла й дані є; далі раз на 3 хвилини дивимося, чи є нова відповідь */
setTimeout(function t(){if(!fbOn())return;if(!window.LUMPURINI_DATA)return setTimeout(t,1000);fbMarks();fbLoad();setInterval(function(){if(!FB.open&&!document.hidden)fbLoad()},180000)},600);
