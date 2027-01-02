/* Соломія через Google Gemini Live (запасний голос, ?solomiia=google). Той самий вигляд з'єднання, що й у hlp-oai.js. Тут WebSocket: звук шлемо й відтворюємо самі. Ключа немає: сервер видає короткочасний */
(function(){
  var K=window.__helperOA.kit,err=K.err,call=function(b,k){return K.call(b,k)},BAD='Не вдалося з\'єднатися. Спробуйте ще раз.';
  var URL0='wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
  function schema(p){var o={type:p.type.toUpperCase()};if(p.description)o.description=p.description;if(p.enum)o.enum=p.enum;if(p.properties&&Object.keys(p.properties).length){o.properties={};Object.keys(p.properties).forEach(function(k){o.properties[k]=schema(p.properties[k])})}if(p.required&&p.required.length)o.required=p.required;return o}
  /* інструменти чекають на відповідь; «промовчати» не чекає, інакше модель відповіла б уголос */
  var DEF=window.__helperOA.tools.map(function(t){var d={name:t.name,description:t.description,behavior:t.name==='skip_turn'?'NON_BLOCKING':'BLOCKING'};if(Object.keys(t.parameters.properties).length)d.parameters=schema(t.parameters);return d});
  /* мікрофон: будь-яка частота → 16 кГц, шматки по 40 мс */
  var WK='registerProcessor("mic16",class extends AudioWorkletProcessor{constructor(){super();this.k=sampleRate/16000;this.p=0;this.s=0;this.n=0;this.b=new Int16Array(640);this.i=0}process(a){var x=a[0][0];if(x)for(var j=0;j<x.length;j++){this.s+=x[j];this.n++;this.p++;if(this.p>=this.k){this.p-=this.k;var v=Math.max(-1,Math.min(1,this.s/this.n));this.b[this.i++]=v*32767;this.s=0;this.n=0;if(this.i===640){this.port.postMessage(this.b.slice(0));this.i=0}}}return true}})';
  function b64(a){var u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
  function pcm(d){var s=atob(d),n=s.length>>1,f=new Float32Array(n);for(var i=0;i<n;i++){var v=s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8;f[i]=(v>32767?v-65536:v)/32768}return f}
  async function startSession(o){
    var t0=Date.now(),text=!!o.textOnly,ac=null;
    if(!text){ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(function(){})}
    var k;try{k=await call({action:'start',provider:'google',text:text,resume:!!o.resume,history:(o.dynamicVariables||{}).history||'немає'})}catch(e){if(ac)ac.close();throw e}
    var ws=null,mic=null,aIn=null,aOut=null,gain=null,node=null,buf=new Uint8Array(256),dead=false,ready=false,gen=false,mute=false,handle='',last=0,moving=false,
      at=0,SRC=[],drain=0,IN='',OUT='',inT=0,flushT=0,CTX=null,SEQ=Promise.resolve(),OFF={},Q=[],LOG=[],US={},ERR='',PAUSE=false,SKIP=false,cap=0,vol=1,c={};
    function note(who,x){if(LOG.length<400)LOG.push(Object.assign({t:Math.round((Date.now()-t0)/1000),who:who},x))}
    /* поки з'єднання переходить на нове, слова й дії чекають, а звук тримаємо не довше 4 секунд */
    function send(m,snd){if(ready&&ws&&ws.readyState===1)ws.send(JSON.stringify(m));else if(!dead){if(snd&&Q.filter(function(x){return x[1]}).length>100)Q.splice(Q.findIndex(function(x){return x[1]}),1);Q.push([m,snd])}}
    function turn(t,go){send({clientContent:{turns:[{role:'user',parts:[{text:t}]}],turnComplete:go}})}
    function context(){if(CTX!=null&&!gen){var t=CTX;CTX=null;turn('[Службове від сторінки, не слова людини. Не відповідай на це.]\n'+t,false)}}
    /* each: [секунда, запит, з них кеш, відповідь, роздуми, запит текст, запит звук] окремо для кожного повідомлення Google, щоб звірити рахунок */
    function usage(u){US.messages=(US.messages||0)+1;var dt=function(m){return ((u.promptTokensDetails||[]).filter(function(d){return d.modality===m})[0]||{}).tokenCount||0};(US.each=US.each||[]).push([Math.round((Date.now()-t0)/1000),u.promptTokenCount||0,u.cachedContentTokenCount||0,u.responseTokenCount||0,u.thoughtsTokenCount||0,dt('TEXT'),dt('AUDIO')]);Object.keys(u).forEach(function(x){var v=u[x];if(typeof v==='number')US[x]=(US[x]||0)+v;else if(Array.isArray(v)){var z=US[x]=US[x]||{};v.forEach(function(d){z[d.modality]=(z[d.modality]||0)+(d.tokenCount||0)})}})}
    function heard(ms){var n=Date.now();return new Promise(function(r){(function f(){var d=Date.now();if(IN&&d-inT>600||d-n>ms)return r();setTimeout(f,60)})()})}
    function outIn(){var m=IN.replace(/\s+/g,' ').trim();IN='';if(m&&!text){note('me',{text:m});o.onMessage({source:'user',message:m})}}
    function flush(){clearTimeout(flushT);flushT=0;outIn();var m=OUT.replace(/\s+/g,' ').trim();OUT='';if(m){note('she',{text:m});o.onMessage({source:'ai',message:m})}}
    function hush(){SRC.forEach(function(s){s.onended=null;try{s.stop()}catch(e){}});SRC=[];at=0;clearTimeout(drain);if(play.on){play.on=false;o.onModeChange({mode:'listening'})}}
    function play(d,mt){if(text||!ac||PAUSE||SKIP)return;var f=pcm(d);if(!f.length)return;var r=+((/rate=(\d+)/.exec(mt||'')||[])[1]||24000),b=ac.createBuffer(1,f.length,r),s=ac.createBufferSource();b.copyToChannel(f,0);s.buffer=b;s.connect(gain);at=Math.max(at,ac.currentTime+.06);s.start(at);at+=b.duration;SRC.push(s);clearTimeout(drain);
      s.onended=function(){SRC=SRC.filter(function(x){return x!==s});if(!SRC.length)drain=setTimeout(function(){if(play.on&&!SRC.length){play.on=false;o.onModeChange({mode:'listening'})}},gen?700:120)};
      if(!play.on){play.on=true;o.onModeChange({mode:'speaking'})}}
    async function run(f){var a=f.args||{},n=f.name;
      if(n==='skip_turn')return 'Добре.';
      if(n==='get_knowledge'){var q=String(a.topic||'');if(K.know[q])return K.know[q];try{return K.know[q]=(await call({action:'knowledge',topic:q})).text}catch(e){return 'Знань за цією темою зараз не отримати. Скажи, що не знаєш.'}}
      if(n==='draft_remark'&&!text)await heard(2500);
      outIn();var t=o.clientTools[n];return t?String(await t(a)):'Такого інструмента немає.'}
    function tools(F){F.forEach(function(f){SEQ=SEQ.then(async function(){if(dead||OFF[f.id])return;var out=await run(f);if(dead)return;note('tool',{name:f.name,args:JSON.stringify(f.args||{}).slice(0,600),text:out.slice(0,500)});if(OFF[f.id])return;
      var r={id:f.id,name:f.name,response:{result:out}};if(f.name==='skip_turn')r.scheduling='SILENT';send({toolResponse:{functionResponses:[r]}})}).catch(function(){})})}
    function on(m){
      if(m.usageMetadata)usage(m.usageMetadata);
      if(m.sessionResumptionUpdate&&m.sessionResumptionUpdate.resumable&&m.sessionResumptionUpdate.newHandle)handle=m.sessionResumptionUpdate.newHandle;
      if(m.goAway)setTimeout(move,Math.max(0,Math.min(8000,(parseFloat(m.goAway.timeLeft)||0)*1000-3000)));
      if(m.toolCallCancellation)(m.toolCallCancellation.ids||[]).forEach(function(i){OFF[i]=1});
      if(m.toolCall)tools(m.toolCall.functionCalls||[]);
      var s=m.serverContent;if(!s)return;
      if(s.inputTranscription&&s.inputTranscription.text){IN+=s.inputTranscription.text;inT=Date.now();if(!gen){clearTimeout(flushT);flushT=setTimeout(function(){if(!gen)outIn()},2500)}}
      if(s.outputTranscription&&s.outputTranscription.text){gen=true;OUT+=s.outputTranscription.text}
      if(s.modelTurn)(s.modelTurn.parts||[]).forEach(function(p){if(p.inlineData&&/^audio/.test(p.inlineData.mimeType||'audio')){gen=true;play(p.inlineData.data,p.inlineData.mimeType)}});
      if(s.interrupted){hush();gen=false;SKIP=false;flush();context()}
      /* розшифровка може трохи відстати від кінця відповіді */
      if(s.turnComplete){gen=false;SKIP=false;clearTimeout(flushT);flushT=setTimeout(flush,350);context()}}
    function open(res){return new Promise(function(ok,no){
      var w=new WebSocket(URL0+encodeURIComponent(k.value)),tm=setTimeout(function(){no(err(BAD));try{w.close()}catch(e){}},15000);w.binaryType='arraybuffer';
      w.onopen=function(){var m=String(k.model||'gemini-3.8-live'),g={responseModalities:['AUDIO']};if(k.voice)g.speechConfig={voiceConfig:{prebuiltVoiceConfig:{voiceName:k.voice}}};
        var su=Object.assign({model:/^models\//.test(m)?m:'models/'+m,generationConfig:g,inputAudioTranscription:{},outputAudioTranscription:{},contextWindowCompression:{triggerTokens:'40000',slidingWindow:{targetTokens:'24000'}}},k.setup||{},{tools:[{functionDeclarations:DEF}],sessionResumption:res?{handle:res}:{}});/* звукові моделі коду мови не приймають, мову задає інструкція */if(su.generationConfig.speechConfig)delete su.generationConfig.speechConfig.languageCode;w.send(JSON.stringify({setup:su}))};
      w.onmessage=function(e){var x;try{x=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data))}catch(z){return}
        if(x.setupComplete){clearTimeout(tm);ok(w)}if(!dead&&(w===ws||!ws))on(x)};
      w.onclose=function(e){clearTimeout(tm);if(!dead&&(!ws||w===ws))ERR=(e.code+' '+(e.reason||'')).trim().slice(0,280);no(/quota|exhaust|billing/i.test(e.reason||'')?err('Соломія тимчасово недоступна.'):err(BAD));if(dead||w!==ws)return;note('tool',{name:'error',text:e.code+' '+String(e.reason||'').slice(0,300)});if(window.console)console.warn('Соломія:',e.code,e.reason);
        if(handle&&Date.now()-last>15000)move();else close({reason:'error',message:/quota|exhaust/i.test(e.reason||'')?'limit':'зв\'язок',why:ERR})}})}
    function swap(w){var z=ws;ws=w;ready=true;last=Date.now();if(z&&z!==w)try{z.close()}catch(e){}var q=Q;Q=[];q.forEach(function(x){send(x[0],x[1])})}
    /* Google тримає одне з'єднання близько 10 хвилин: переходимо на нове, розмова триває */
    async function move(){if(dead||moving)return;if(!handle){return}moving=true;ready=false;try{var w=await open(handle);if(dead){w.close();return}gen=false;swap(w)}catch(e){if(!dead)close({reason:'error',message:'зв\'язок'})}finally{moving=false}}
    function report(keep){if(report.d||!k.id)return;report.d=1;var L=LOG.slice(),b;do{b={action:'end',id:k.id,seconds:Math.round((Date.now()-t0)/1000),usage:US,items:L};if(ERR&&report.bad)b.error=ERR;if(new Blob([JSON.stringify(b)]).size<58000)break;L=L.slice(Math.ceil(L.length/4))}while(L.length);call(b,keep).catch(function(){})}
    function close(d){if(dead)return;report.bad=!d||d.reason==='error'&&!d.human;flush();dead=true;ready=false;clearTimeout(cap);clearTimeout(drain);SRC.forEach(function(s){s.onended=null;try{s.stop()}catch(e){}});report(true);try{ws&&ws.close()}catch(e){}if(node)node.port.onmessage=null;if(mic)mic.getTracks().forEach(function(t){t.stop()});if(ac)ac.close().catch(function(){});o.onDisconnect&&o.onDisconnect(d||{reason:'user'})}
    function ana(){var a=ac.createAnalyser();a.fftSize=512;return a}
    function lvl(a){if(!a)return 0;a.getByteFrequencyData(buf);var x=0;for(var i=2;i<90;i++)x+=buf[i];return x/88/255}
    try{
      if(!text){mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
        gain=ac.createGain();gain.gain.value=vol;aOut=ana();gain.connect(aOut);aOut.connect(ac.destination);
        var u=URL.createObjectURL(new Blob([WK],{type:'text/javascript'}));await ac.audioWorklet.addModule(u);URL.revokeObjectURL(u);
        var src=ac.createMediaStreamSource(mic);aIn=ana();src.connect(aIn);node=new AudioWorkletNode(ac,'mic16',{numberOfOutputs:0,channelCount:1,channelCountMode:'explicit'});src.connect(node)}
      swap(await open(''));
    }catch(e){o.onDisconnect=null;close();throw e}
    if(node)node.port.onmessage=function(e){if(!mute)send({realtimeInput:{audio:{data:b64(e.data),mimeType:'audio/pcm;rate=16000'}}},true)};
    cap=setTimeout(function(){close({reason:'error',human:true,message:'Розмову закінчено: минуло '+K.max+' хвилин. Можна почати нову.'})},K.max*6e4);
    c.sendContextualUpdate=function(t){CTX=String(t);context()};
    c.sendUserMessage=function(t){note('me',{text:t});CTX!=null&&(gen=false,context());turn(t,true)};
    c.hello=function(){gen=true;turn('[Службове від сторінки, не слова людини.] '+K.hello,true)};
    c.setVolume=function(v){vol=v.volume;if(gain)gain.gain.value=vol};
    /* пауза: обриває її голос; недосказане після повернення не догравати */
    c.pause=function(p){PAUSE=!!p;if(p){if(gen)SKIP=true;hush()}};
    c.setMicMuted=function(m){if(mute===!!m)return;mute=!!m;if(mic)mic.getAudioTracks().forEach(function(t){t.enabled=!mute});if(mute)send({realtimeInput:{audioStreamEnd:true}})};
    c.getInputVolume=function(){return lvl(aIn)};c.getOutputVolume=function(){return lvl(aOut)};
    c.endSession=function(){close({reason:'user'});return Promise.resolve()};
    return c}
  window.__helperGG={startSession:startSession,tools:DEF};
})();
