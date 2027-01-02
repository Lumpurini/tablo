/* «Мій кабінет»: перший крок — анкета-налаштування (Ігор 10–11.12). Движки, усе вимкнено; групою вмикається вся група.
   Значення в базі: дані «показувати»/«не показувати»; патерн «не показувати»/«показувати»/«показувати й надсилати в Slack». */
var CAB=null,CABbusy=0,CABerr=0,CABans={},CABst='',CABK='';
var CV_ON='показувати',CV_OFF='не показувати',CV_SL='показувати й надсилати в Slack';
function cabLoad(){if(CAB||CABbusy||!window.__tabloCabinetLoad)return;CABbusy=1;window.__tabloCabinetLoad().then(function(b){CAB=b;CABans=Object.assign({},b.answers||{});CABbusy=0;render()}).catch(function(){CABbusy=0;CABerr=1;render()})}
var CAB_INTRO='Уявіть, що всі дані для роботи ви отримуєте лише тут. Увімкніть те, що вам справді потрібно.';
function cabGet(k,f){var a=CABans[k]||'';return f==='slack'?a===CV_SL:(a===CV_ON||a===CV_SL)}
function cabSet(i,f,on){var k=i.item_key,sl=cabGet(k,'slack'),sh=cabGet(k,'show');
  if(f==='slack'){sl=on;if(on)sh=true}else{sh=on;if(!on)sl=false}
  CABans[k]=i.kind==='патерн'?(sl?CV_SL:sh?CV_ON:CV_OFF):(sh?CV_ON:CV_OFF)}
function cabTg(attr,on,lab,tip){return '<label class="tg"'+(tip?' title="'+esc(tip)+'"':'')+'><input type="checkbox" '+attr+(on?' checked':'')+'><i></i><span>'+lab+'</span></label>'}
function cabHint(v){return CAB&&CAB.scale_hints&&CAB.scale_hints[v]||''}
function cabCtl(i){var k=esc(i.item_key);
  if(i.kind==='патерн')return cabTg('data-cbk="'+k+'" data-cbf="show"',cabGet(i.item_key,'show'),'На платформі',cabHint(CV_ON))+cabTg('data-cbk="'+k+'" data-cbf="slack"',cabGet(i.item_key,'slack'),'У Slack',cabHint(CV_SL));
  return cabTg('data-cbk="'+k+'" data-cbf="show"',cabGet(i.item_key,'show'),'Показувати',cabHint(CV_ON))}
function cabRow(i){var k=esc(i.item_key),a=CABans[i.item_key]||'';
  if(i.kind==='вільний рядок')return '<div class="cbr cbf"><div class="cbt"><b>'+esc(i.title)+'</b>'+(i.hint?'<span class="mut">'+esc(i.hint)+'</span>':'')+'</div><textarea data-cabt="'+k+'" maxlength="2000" rows="3" placeholder="Напишіть своїми словами">'+esc(a)+'</textarea></div>';
  return '<div class="cbr"><div class="cbt"><span class="cbtt">'+esc(i.title)+'</span>'+(i.hint?'<span class="mut">'+esc(i.hint)+'</span>':'')+'</div><div class="cbc">'+cabCtl(i)+'</div></div>'}
function cabGrpItems(g,kind){return (CAB.items||[]).filter(function(i){return i.grp===g&&i.kind===kind})}
function cabGrpOn(g,kind,f){var L=cabGrpItems(g,kind);return L.length>0&&L.every(function(i){return cabGet(i.item_key,f)})}
function cabGrpHead(g,kind){var a='data-cbg="'+esc(g)+'" data-cbkind="'+esc(kind)+'"';
  return '<div class="cbg"><span>'+esc(g)+'</span><div class="cbc">'+(kind==='патерн'?cabTg(a+' data-cbf="show"',cabGrpOn(g,kind,'show'),'Уся група')+cabTg(a+' data-cbf="slack"',cabGrpOn(g,kind,'slack'),'Уся група в Slack'):cabTg(a+' data-cbf="show"',cabGrpOn(g,kind,'show'),'Уся група'))+'</div></div>'}
function cabSync(){document.querySelectorAll('input[data-cbk]').forEach(function(x){x.checked=cabGet(x.getAttribute('data-cbk'),x.getAttribute('data-cbf'))});
  document.querySelectorAll('input[data-cbg]').forEach(function(x){x.checked=cabGrpOn(x.getAttribute('data-cbg'),x.getAttribute('data-cbkind'),x.getAttribute('data-cbf'))})}
function pageCab(){cabLoad();if(!CAB)return '<div class="card"><div class="mut">'+(CABerr?'Не вдалося відкрити кабінет. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
  var nm=(CAB.person&&CAB.person.full_name)||'';
  var h='<div class="card cbi"><h3>'+(nm?esc(nm.split(' ')[0])+', ':'')+'це ваш кабінет</h3><div class="cbx">'+((CAB.intro&&CAB.intro.length)?CAB.intro.map(function(t){return '<p>'+esc(t)+'</p>'}).join(''):'<p>'+esc(CAB_INTRO)+'</p>')+'</div><div class="cbnote">Поки це лише збір налаштувань: на вигляд платформи й на Slack вони ще не впливають.</div></div>';
  var L=(CAB.items||[]).filter(function(i){return !CABK||i.kind===CABK||(CABK==='патерн'&&i.kind==='вільний рядок')});if(!L.length)return h+'<div class="card"><div class="mut">Анкета ще готується.</div></div>';
  var blk={'дані':['Дані','Що показувати вам на платформі'],'патерн':['Патерни','Що показувати на платформі, а про що ще й писати в Slack']},cur=null,grp=null,body='';
  L.forEach(function(i){var b=i.kind==='вільний рядок'?cur:i.kind;if(b!==cur&&blk[b]){if(cur)body+='</div>';body+='<div class="card cbk"><h3>'+blk[b][0]+'</h3><div class="desc">'+blk[b][1]+'</div>';cur=b;grp=null}
    if(!cur){body+='<div class="card cbk">';cur='дані'}
    if(i.grp&&i.grp!==grp&&i.kind!=='вільний рядок'){body+=cabGrpHead(i.grp,i.kind);grp=i.grp}
    body+=cabRow(i)});
  if(cur)body+='</div>';
  var done=CAB.answered_at?'Ви вже зберігали '+String(CAB.answered_at).slice(8,10)+'.'+String(CAB.answered_at).slice(5,7)+'. Налаштування можна змінити.':'';
  return h+body+'<div class="cbsv"><button class="cbb" data-cabsave>Зберегти</button><span class="mut" id="cabst">'+(CABst||done)+'</span></div>'}
document.addEventListener('change',function(e){var x=e.target;if(!x||!x.matches||!CAB)return;
  if(x.matches('input[data-cbk]')){var k=x.getAttribute('data-cbk'),it=(CAB.items||[]).filter(function(i){return i.item_key===k})[0];if(it)cabSet(it,x.getAttribute('data-cbf'),x.checked);cabSync();return}
  if(x.matches('input[data-cbg]')){cabGrpItems(x.getAttribute('data-cbg'),x.getAttribute('data-cbkind')).forEach(function(i){cabSet(i,x.getAttribute('data-cbf'),x.checked)});cabSync()}});
document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('[data-cabsave]');if(!s||!window.__tabloCabinetSave||!CAB)return;
  var out={};(CAB.items||[]).forEach(function(i){if(i.kind==='вільний рядок')return;var a=CABans[i.item_key];out[i.item_key]=(a===CV_ON||a===CV_SL)?a:CV_OFF});
  (CAB.items||[]).forEach(function(i){if(i.kind==='вільний рядок')out[i.item_key]=String(CABans[i.item_key]||'')});
  document.querySelectorAll('textarea[data-cabt]').forEach(function(t){out[t.getAttribute('data-cabt')]=t.value.trim()});
  var st=document.getElementById('cabst');s.disabled=true;if(st)st.textContent='Зберігаю…';
  window.__tabloCabinetSave(out).then(function(){CABans=Object.assign(CABans,out);PAT=null;CABst=(CAB&&CAB.thanks)||'Дякуємо за відповіді!';CAB.answered_at=new Date().toISOString();s.disabled=false;if(st)st.textContent=CABst})
    .catch(function(){s.disabled=false;if(st)st.textContent='Не вдалося зберегти. Спробуйте ще раз за хвилину.'})});
/* Шар дій (11.12): мої дії, калькулятор як сторінка дії, права (лише Ігор). Договір /mnt/project-files/arkhitektor/dii-kalkulyator-dohovir-2026-12-11.md */
var MYA=null,MYAbusy=0,MYAerr=0,MYAmsg='';
function myaLoad(force){if(MYAbusy||(MYA&&!force)||!window.__tabloMyActions||!window.TABLO_USER)return;MYAbusy=1;window.__tabloMyActions().then(function(b){MYA=b||{mine:[]};MYAbusy=0;render()}).catch(function(){MYAbusy=0;MYAerr=1;MYA={mine:[],err:1};render()})}
function myaHas(k){myaLoad();var m=MYA&&(MYA.mine||[]).filter(function(a){return a.action_key===k})[0];return m?m.level:''}
var CALC_TABS=[['calc','Партії'],['cwac','Середня собівартість'],['csku','Товари'],['cord','Замовлення й оплати'],['csup','Постачальники']];
function pageCalc(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  var lv=myaHas('calc');if(!lv)return ('<div class="card"><h3>Немає доступу до калькулятора</h3><div class="mut">'+"Доступ до дій дає "+CFG.who.owner+'.</div></div>');
  if(S.card&&(S.card.charAt(0)==='b'||S.card.charAt(0)==='o'))return Calc.card(S.card.charAt(0),S.card.slice(2));
  var t=S.tab==='cbat'?'calc':S.tab;
  return '<div class="mtop"><div class="seg segm">'+CALC_TABS.map(function(x){return '<button data-go="tab='+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div><span class="pill na">'+((Calc.level()?Calc.canEdit():lv==='працює')?'ви працюєте':'лише перегляд')+'</span></div>'+Calc.page(t==='calc'?'cbat':t)}
var LVLS=['немає','дивиться','працює'];
function pageActs(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  if(!MYA.can_grant)return '<div class="card"><div class="mut">Права на дії ставлять адміністратори платформи.</div></div>';
  var h='<div class="sub" style="margin:0 0 14px">Хто має доступ до кожної дії. «Працює» — вносить і змінює дані, відповідає за зону. «Дивиться» — бачить усе, нічого не змінює. Зміна діє одразу.</div>';
  if(MYAmsg)h+='<div class="admmsg">'+esc(MYAmsg)+(MYAundo?' <button type="button" class="cbtn" data-agundo="1" style="margin-left:10px">Скасувати</button>':'')+'</div>';
  (MYA.all||[]).forEach(function(a){h+=card(esc(a.title),esc(a.description||''),'<div class="actp">'+(a.people||[]).map(function(p){
      return '<div class="actr"><span class="av">'+avatarSvg(p.email||p.full_name,'')+'</span><div class="actn"><b>'+esc(p.full_name||p.email)+'</b><span class="mut">'+esc(p.email)+'</span></div><div class="seg actl">'+LVLS.map(function(l){return '<button data-agr="'+esc(a.action_key)+'" data-mail="'+esc(p.email)+'" data-lv="'+l+'" class="'+(p.level===l?'on':'')+'">'+l+'</button>'}).join('')+'</div></div>'}).join('')+'</div>'+
      (a.page?'<div style="margin-top:12px"><button class="cbtn" data-go="tab='+esc(a.page)+'">Відкрити →</button></div>':''))+'<div style="height:16px"></div>'});
  return h}
/* «Скасувати» повертає попередній рівень останньої зміни (Ігор 12.12, без таймера) */
var MYAundo=null;
document.addEventListener('click',function(e){var u=e.target.closest&&e.target.closest('[data-agundo]');if(!u||!MYAundo||!window.__tabloActionGrant)return;var x0=MYAundo;MYAundo=null;u.disabled=true;
  window.__tabloActionGrant(x0.mail,x0.key,x0.lv).then(function(){MYAmsg='Скасовано: '+x0.who+' знову «'+x0.lv+'».';MYA=null;myaLoad(true)}).catch(function(x){MYAmsg='Не вдалося скасувати: '+((x&&x.message)||'помилка');render()})});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-agr]');if(!b||!window.__tabloActionGrant)return;if(b.classList.contains('on'))return;
  var on=b.parentNode.querySelector('button.on'),prev=on?on.dataset.lv:'немає',row=b.closest('.actr'),who=row&&row.querySelector('.actn b')?row.querySelector('.actn b').textContent:b.dataset.mail;
  b.parentNode.querySelectorAll('button').forEach(function(x){x.disabled=true});MYAmsg='';MYAundo=null;
  window.__tabloActionGrant(b.dataset.mail,b.dataset.agr,b.dataset.lv).then(function(){MYAmsg='Збережено: '+who+' тепер «'+b.dataset.lv+'».';MYAundo={mail:b.dataset.mail,key:b.dataset.agr,lv:prev,who:who};MYA=null;myaLoad(true)}).catch(function(x){MYAmsg='Не вдалося зберегти: '+((x&&x.message)||'помилка');render()})});
/* Кабінет (Ігор 11.12): головна = «Мої дії» + «Мої патерни»; налаштування окремими сторінками. Договір /mnt/project-files/arkhitektor/kabinet-i-admin-panel-dohovir-2026-12-11.md */
var CABT=[['cab','Застосунки й патерни'],['cabd','Що показувати'],['cabp','Про що сповіщати'],['cabv','Вигляд']];
var PAT=null,PATbusy=0,PATerr=0,PATX='';
function patLoad(){if(PAT||PATbusy||!window.__tabloMyPatterns)return;PATbusy=1;PATerr=0;window.__tabloMyPatterns().then(function(b){PAT=b||{};PATbusy=0;render()}).catch(function(){PATbusy=0;PATerr=1;render()})}
function myApps(){var L=((MYA&&MYA.mine)||[]).slice();if(window.TABLO_USER&&TABLO_USER.admin&&window.__tabloCalcTest&&L.some(function(a){return a.action_key==='calc'}))L.push({page:'kalk2',url:'https://claude.ai/artifact/QUyMcEW2Jp7VmYCjSgpCuv',title:'Новий калькулятор: тест Антона ↗',level:'тест'});if(window.__tabloPricesTest&&window.TABLO_USER&&TABLO_USER.admin&&!L.some(function(a){return a.action_key==='prices'}))L.push({page:'prices',title:'Ціноутворення',level:'тест'});return L.map(function(a){return a.page?a:Object.assign({},a,{page:a.action_key})})}
var APPSO=null;
function cabMine(){var L=myApps();if(!L.length)return '';
  return '<div class="card"><h3>Мої застосунки</h3><div class="myab">'+L.map(function(a){return a.url?'<a class="myb" href="'+esc(a.url)+'" target="_blank" rel="noopener"><b>'+esc(a.title)+'</b><span class="pill na">'+esc(a.level)+'</span><i>→</i></a>':'<button class="myb" data-go="tab='+esc(a.page)+'"><b>'+esc(a.title)+'</b><span class="pill '+(a.level==='працює'?'up':'na')+'">'+esc(a.level)+'</span><i>→</i></button>'}).join('')+'</div></div><div style="height:16px"></div>'}
function cabPat(){patLoad();if(!PAT)return '<div class="card"><h3>Мої патерни</h3><div class="mut">'+(PATerr?'Не вдалося отримати патерни. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div>';
  var C=PAT.chosen||[];
  if(!PAT.configured||!C.length)return '<div class="card"><h3>Мої патерни</h3><div class="mut" style="margin-bottom:12px">Ви ще не вибрали, про що хочете знати.</div><button class="cbtn pri" data-go="tab=cabp">Вибрати →</button></div>';
  var A=(PAT.items||[]).map(function(x){var y=Object.assign({},x);if(y.days_burning==null)y.days_burning=y.days;return y}),R={},ord=[];
  A.forEach(function(x){if(!R[x.rule_code]){R[x.rule_code]={t:x.title,L:[],f:0,ls:x.link_section};ord.push(x.rule_code)}R[x.rule_code].L.push(x);if(x.level==='горить')R[x.rule_code].f++});
  ord.sort(function(a,b){return (R[b].f>0)-(R[a].f>0)||R[b].f-R[a].f||R[b].L.length-R[a].L.length});
  var nf2=A.filter(function(x){return x.level==='горить'}).length,b='';
  ord.forEach(function(rc){var g=R[rc],L=g.L.sort(alSort),all=PATX===rc,lk=(typeof AL3GO!=='undefined')&&AL3GO[g.ls];
    b+='<div class="alrh"><b>'+esc(g.t)+'</b> <span class="mut">· '+num(L.length)+(g.f?', горить '+num(g.f):'')+'</span>'+(lk?'<a class="all3" data-go="'+lk+'">'+esc(g.ls)+' →</a>':'')+'</div><div class="alst">'+(all?L:L.slice(0,5)).map(al4Row).join('')+'</div>';
    if(L.length>5)b+='<button type="button" class="almore" data-patx="'+(all?'':esc(rc))+'">'+(all?'Згорнути':'Ще '+(L.length-5))+'</button>'});
  var calm=C.filter(function(c){return c.ready!==false&&!(+c.active>0)}),wait=C.filter(function(c){return c.ready===false});
  var ft=(calm.length?'Зараз спокійно: '+calm.map(function(c){return esc(c.title)}).join(', ')+'. ':'')+(wait.length?'Ще не рахуються (дані з’являться пізніше): '+wait.map(function(c){return esc(c.title)}).join(', ')+'.':'');
  return '<div class="card alin2"><h3>Мої патерни'+(A.length?' <span class="mut altm">'+num(A.length)+(nf2?', горить '+num(nf2):'')+'</span>':'')+'</h3><div class="desc">Лише ті, які ви ввімкнули в «Про що сповіщати». Усі разом — у розділі «Тривоги».</div>'+(b||'<div class="mut">Зараз за вашими патернами нічого немає.</div>')+(ft?'<div class="mut al3f" style="margin-top:12px">'+ft+'</div>':'')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-apps]');if(!b)return;e.stopPropagation();APPSO=b.dataset.apps==='1';if(APPSO&&SB.min&&!SB.open)SB.min=false;render()});
function cabHome(){myaLoad();return cabMine()+cabPat()}
function cabLook(){var me=document.documentElement.getAttribute('data-rt');var T=[['light','Світла','#fdfaf7','#2b9a91'],['teal','Бірюзова','#172526','#6fbdb6']];return '<div class="card"><h3>Тема</h3><div class="desc">Вибір зберігається в цьому браузері. Без вибору вдень світла, увечері темна.</div><div class="lkt">'+T.map(function(t){return '<button type="button" data-rt="'+t[0]+'" class="lkb'+(t[0]===me?' on':'')+'"><i style="background:'+t[2]+';border-color:'+t[3]+'"></i><span>'+t[1]+'</span></button>'}).join('')+'</div></div><div style="height:16px"></div>'+
    '<div class="card"><h3>Валюта</h3><div class="mut">Поки всі суми в злотих. Перемикач на євро повернемо, коли він запрацює.</div></div>'}
var _pageCab=pageCab;pageCab=function(){var t=S.tab,nav='<div class="mtop"><div class="seg segm">'+CABT.map(function(x){return '<button data-go="tab='+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div></div>';
  if(t==='cabv')return nav+cabLook();if(t==='cabd'||t==='cabp'){CABK=t==='cabd'?'дані':'патерн';return nav+(t==='cabd'?'<div class="warn">Запрацює пізніше: зараз ми лише збираємо ваш вибір, сторінки й меню від нього ще не змінюються.</div>':'')+_pageCab()}
  return nav+cabHome()};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-patx]');if(!b)return;PATX=b.getAttribute('data-patx');render()});
document.addEventListener('input',function(e){var x=e.target;if(x&&x.matches&&x.matches('textarea[data-cabt]'))CABans[x.getAttribute('data-cabt')]=x.value});
