/* Соломія через OpenAI Realtime (проба Ігоря 31.12). Той самий вигляд з'єднання, що й у ElevenLabs: startSession(o) → c. Ключа тут немає: сервер видає короткочасний ключ на одну розмову */
(function(){
  var S=function(p,r){return {type:'object',properties:p,required:r||[],additionalProperties:false}},s=function(d,e){var o={type:'string',description:d};if(e)o.enum=e;return o};
  var DEF=[
    ['read_screen','Прочитати, що людина зараз бачить на сторінці: розділ, період, картки з цифрами, відкрита панель, на що наведено вказівник.',S({})],
    ['open_page','Відкрити розділ Платформи, за потреби одразу з періодом, каналом чи товаром. Повертає новий екран.',S({section:s('Ключ або назва розділу, наприклад sales, goods, alr. Порожньо, якщо розділ той самий.'),period:s('Період: цей місяць, минулий місяць, 3 місяці, цей рік, 7 днів.',['cur','prev','q3','y','w7']),from:s('Початок своїх дат, РРРР-ММ-ДД. Лише разом із to.'),to:s('Кінець своїх дат, РРРР-ММ-ДД.'),channel:s('Канал продажу, наприклад Allegro, Shopify, Amazon, TikTok Shop, або «усі».'),product:s('Назва товару, картку якого відкрити.')})],
    ['open_panel','Натиснути плитку, рядок або список на екрані, щоб відкрити подробиці.',S({name:s('Назва плитки чи рядка так, як на екрані.')},['name'])],
    ['close_panel','Закрити відкриту панель.',S({})],
    ['expand_panel','Розгорнути відкриту панель на весь екран або повернути її збоку.',S({view:s('full: на весь екран; side: збоку.',['full','side'])},['view'])],
    ['draft_remark','Записати зауваження людини у вікно «Зауваження». Дослівно, мовою людини, без скорочень. Надсилає людина сама.',S({text:s('Повний текст слів людини.'),mode:s('add: нове зауваження; replace_last: виправити або доповнити останнє.',['add','replace_last'])},['text','mode'])],
    ['set_view','Змінити вигляд вікна помічниці.',S({view:s('face: показатися; strip: згорнутися; chat: листування; remark: вікно зауваження.',['face','strip','chat','remark'])},['view'])],
    ['skip_turn','Промовчати: людина мовчить, чути шум або вона ще не договорила.',S({})],
    ['get_knowledge','Отримати знання про те, як рахуються цифри розділу. Викликати перед поясненням цифри, якщо цієї теми в розмові ще не було.',S({topic:s('prodazhi: продажі; zarobitok: юніт-економіка, собівартість, ABC; tovar-dostavka-yevropa: товар, запаси, доставка, Європа, повернення; zaluchennia-tryvohy: креативи, соцмережі, воронка, тривоги.',['prodazhi','zarobitok','tovar-dostavka-yevropa','zaluchennia-tryvohy'])},['topic'])]
  ].map(function(d){return {type:'function',name:d[0],description:d[1],parameters:d[2]}});
  var HELLO='Людина щойно відкрила розмову. Привітайся так, як сказано в інструкції, одним разом, і більше нічого не кажи.',MAXMIN=15,KNOW={};
  function err(m,c){var e=new Error(m);e.human=true;e.code=c||'';return e}
  function call(b,keep){if(!window.__tabloSolomiia)return Promise.reject(err('Соломію ще підключаємо. Спробуйте трохи згодом.'));
    return window.__tabloSolomiia(b,keep).then(function(r){if(r&&r.ok)return r;var c=r&&r.code;throw err(c==='busy'?'Зараз Соломія розмовляє з іншими. Спробуйте за кілька хвилин.':c==='day_limit'?'Ліміт розмов на сьогодні вичерпано.':c==='no_access'?'Соломія для вас ще не відкрита.':c==='quota'?'Соломія тимчасово недоступна.':'Не вдалося з\'єднатися. Спробуйте ще раз.',c)})}
  async function startSession(o){
    var t0=Date.now(),text=!!o.textOnly,k=await call({action:'start',provider:'openai',text:text,resume:!!o.resume,history:(o.dynamicVariables||{}).history||'немає'});
    var pc=new RTCPeerConnection(),dc=pc.createDataChannel('oai-events'),au=null,mic=null,ac=null,aIn=null,aOut=null,buf=null,dead=false,busy=false,want=false,talking=false,PT={},LOG=[],US={},cap=0,vol=1,c={};
    function note(who,x){if(LOG.length<400)LOG.push(Object.assign({t:Math.round((Date.now()-t0)/1000),who:who},x))}
    function send(e){if(dc.readyState==='open')dc.send(JSON.stringify(e))}
    function item(i){send({type:'conversation.item.create',item:i})}
    /* одна відповідь за раз: якщо модель ще відповідає, просимо наступну після її кінця */
    function ask(){if(busy){want=true;return}want=false;busy=true;send({type:'response.create'})}
    function heard(ms){var n=Date.now();return new Promise(function(r){(function f(){if(!Object.keys(PT).length||Date.now()-n>ms)return r();setTimeout(f,60)})()})}
    function usage(u){(function w(a,b){Object.keys(a||{}).forEach(function(x){if(typeof a[x]==='number')b[x]=(b[x]||0)+a[x];else if(a[x]&&typeof a[x]==='object')w(a[x],b[x]=b[x]||{})})})(u,US)}
    async function run(f){var a={};try{a=JSON.parse(f.arguments||'{}')}catch(e){}
      if(f.name==='skip_turn')return 'Добре.';
      if(f.name==='get_knowledge'){var q=String(a.topic||'');if(KNOW[q])return KNOW[q];try{return KNOW[q]=(await call({action:'knowledge',topic:q})).text}catch(e){return 'Знань за цією темою зараз не отримати. Скажи, що не знаєш.'}}
      if(f.name==='draft_remark')await heard(2500);
      var t=o.clientTools[f.name];return t?String(await t(a)):'Такого інструмента немає.'}
    async function done(r){busy=false;usage(r.usage);
      if(r.status==='failed'){var z=r.status_details&&r.status_details.error||{};note('tool',{name:'error',text:String(z.code||z.message||'failed')});o.onError&&o.onError(/quota|rate_limit/.test(z.code||z.type||'')?'limit':'failed')}
      var F=(r.output||[]).filter(function(i){return i.type==='function_call'}),go=false,ok=r.status==='completed';
      for(var i=0;i<F.length;i++){var f=F[i];if(f.status&&f.status!=='completed')continue;var out=ok?await run(f):'Людина перебила, дію не виконано.';if(dead)return;note('tool',{name:f.name,args:String(f.arguments||'').slice(0,600),text:out.slice(0,500)});item({type:'function_call_output',call_id:f.call_id,output:out});if(ok&&f.name!=='skip_turn')go=true}
      /* поки людина говорить, нову відповідь створить сервер, коли вона договорить */
      if(go)want=true;if(want){want=false;if(!talking)ask()}}
    function on(e){var m;switch(e.type){
      case 'response.created':busy=true;break;
      case 'response.done':done(e.response||{});break;
      case 'input_audio_buffer.speech_started':talking=true;break;
      case 'input_audio_buffer.speech_stopped':talking=false;break;
      case 'input_audio_buffer.committed':talking=false;PT[e.item_id]=1;setTimeout(function(){delete PT[e.item_id]},8000);break;
      case 'conversation.item.input_audio_transcription.failed':delete PT[e.item_id];break;
      case 'conversation.item.input_audio_transcription.completed':m=String(e.transcript||'').trim();if(m){note('me',{text:m});o.onMessage({source:'user',message:m})}delete PT[e.item_id];break;
      case 'response.output_audio_transcript.done':case 'response.output_text.done':m=String(e.transcript||e.text||'').trim();if(m)heard(3000).then(function(){note('she',{text:m});o.onMessage({source:'ai',message:m})});break;
      case 'output_audio_buffer.started':o.onModeChange({mode:'speaking'});break;
      case 'output_audio_buffer.stopped':case 'output_audio_buffer.cleared':o.onModeChange({mode:'listening'});break;
      case 'error':m=e.error||{};if(/already_has_active_response/.test(m.code||'')){busy=true;want=true;break}if(/cancel_not_active/.test(m.code||''))break;note('tool',{name:'error',text:String(m.code||'')+' '+String(m.message||'').slice(0,300)});if(window.console)console.warn('Соломія:',m.code,m.message);if(/quota|session_expired/.test(m.code||''))close({reason:'error',human:/session_expired/.test(m.code),message:/session_expired/.test(m.code)?'Розмову закінчено: минув час. Можна почати нову.':'limit'})}}
    function report(keep){if(report.d||!k.id)return;report.d=1;var L=LOG.slice(),b;do{b={action:'end',id:k.id,seconds:Math.round((Date.now()-t0)/1000),usage:US,items:L};if(o.why)b.reason=('запасний: '+o.why).slice(0,60);if(new Blob([JSON.stringify(b)]).size<58000)break;L=L.slice(Math.ceil(L.length/4))}while(L.length);call(b,keep).catch(function(){})}
    function close(d,keep){if(dead)return;dead=true;clearTimeout(cap);report(keep!==false);try{dc.close()}catch(e){}try{pc.close()}catch(e){}if(mic)mic.getTracks().forEach(function(t){t.stop()});if(au){au.srcObject=null;au.remove()}if(ac)ac.close().catch(function(){});o.onDisconnect&&o.onDisconnect(d||{reason:'user'})}
    function tap(st){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var a=ac.createAnalyser();a.fftSize=512;ac.createMediaStreamSource(st).connect(a);buf=buf||new Uint8Array(256);return a}catch(e){return null}}
    function lvl(a){if(!a)return 0;a.getByteFrequencyData(buf);var x=0;for(var i=2;i<90;i++)x+=buf[i];return x/88/255}
    try{
      if(text)pc.addTransceiver('audio',{direction:'recvonly'});
      else{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});mic.getAudioTracks().forEach(function(t){pc.addTrack(t,mic)});aIn=tap(mic);
        pc.ontrack=function(e){au=au||document.createElement('audio');au.autoplay=true;au.volume=vol;au.srcObject=e.streams[0]||new MediaStream([e.track]);au.style.display='none';document.body.appendChild(au);var p=au.play();if(p)p.catch(function(){});aOut=tap(au.srcObject)}}
      var open=new Promise(function(ok,no){dc.onopen=ok;setTimeout(function(){no(err('Не вдалося з\'єднатися. Спробуйте ще раз.'))},15000)});open.catch(function(){});
      dc.onmessage=function(e){var x;try{x=JSON.parse(e.data)}catch(z){return}if(!dead)on(x)};
      await pc.setLocalDescription(await pc.createOffer());
      var a=await fetch('https://api.openai.com/v1/realtime/calls',{method:'POST',headers:{Authorization:'Bearer '+k.value,'Content-Type':'application/sdp'},body:pc.localDescription.sdp});
      if(!a.ok){var bad='';try{bad=(await a.json()).error.code||''}catch(e){}throw err(a.status===429||/quota/.test(bad)?'Соломія тимчасово недоступна.':'Не вдалося з\'єднатися. Спробуйте ще раз.')}
      await pc.setRemoteDescription({type:'answer',sdp:await a.text()});await open;
    }catch(e){o.onDisconnect=null;close();throw e}
    dc.onclose=function(){close({reason:'error',message:'зв\'язок'})};
    pc.onconnectionstatechange=function(){if(pc.connectionState==='failed')close({reason:'error',message:'зв\'язок'})};
    cap=setTimeout(function(){close({reason:'error',human:true,message:'Розмову закінчено: минуло '+MAXMIN+' хвилин. Можна почати нову.'})},MAXMIN*6e4);
    var ses={type:'realtime',tools:DEF,tool_choice:'auto'};if(text)ses.output_modalities=['text'];send({type:'session.update',session:ses});
    c.sendContextualUpdate=function(t){item({type:'message',role:'system',content:[{type:'input_text',text:String(t)}]})};
    c.sendUserMessage=function(t){note('me',{text:t});item({type:'message',role:'user',content:[{type:'input_text',text:t}]});if(busy&&!text)send({type:'response.cancel'});ask()};
    c.hello=function(){item({type:'message',role:'system',content:[{type:'input_text',text:HELLO}]});busy=true;send({type:'response.create',response:{tool_choice:'none'}})};
    c.setVolume=function(v){vol=v.volume;if(au)au.volume=vol};
    c.pause=function(p){if(!p)return;if(busy)send({type:'response.cancel'});send({type:'output_audio_buffer.clear'})};
    c.setMicMuted=function(m){if(mic)mic.getAudioTracks().forEach(function(t){t.enabled=!m})};
    c.getInputVolume=function(){return lvl(aIn)};c.getOutputVolume=function(){return lvl(aOut)};
    c.endSession=function(){close({reason:'user'},true);return Promise.resolve()};
    return c}
  window.__helperOA={startSession:startSession,tools:DEF,kit:{err:err,call:call,know:KNOW,hello:HELLO,max:MAXMIN}};
})();
