
window.__tabloDebug=function(){return {S:S,months:D&&months()}};/* ПРОБА 2 (Ігор 18.12): анімація появи з режисурою. Кожна картка грає, коли з'являється на екрані: картка, заголовок, осі,
   стовпчики по черзі, підписи; цифри крутяться «барабаном» 1,4 с, після них один прохід блиску. Після анімації все нерухоме.
   Дизайн і дані не змінюються; з увімкненим «менше руху» анімації немає. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var E='cubic-bezier(.23,1,.32,1)';
  var css='@keyframes anX{from{transform:scaleX(0)}to{transform:none}}@keyframes anY{from{transform:scaleY(0)}to{transform:none}}'+
    '@keyframes anF{from{opacity:0}to{opacity:1}}@keyframes anU{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'+
    '@keyframes anT{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}@keyframes anP{from{opacity:0}to{opacity:1}}@keyframes anN{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}'+
    '@keyframes anG{from{transform:translateX(-120%) skewX(-18deg)}to{transform:translateX(320%) skewX(-18deg)}}'+
    '@keyframes anH{from{background-position:120% 0}to{background-position:-60% 0}}'+
    '.anw{opacity:0}.anU{animation:anU .4s '+E+' both}.anT{animation:anT .35s '+E+' both}.anF{animation:anF .3s ease-out both}'+
    '.anX{transform-origin:0 50%;animation:anX .7s '+E+' both}.anY{transform-box:fill-box;transform-origin:50% 100%;animation:anY .65s '+E+' both}'+
    '.anP{animation:anP .35s ease-out both}.anN{display:inline-block;animation:anN .55s '+E+' both}'+
    '.anL{transition:stroke-dashoffset 1.1s cubic-bezier(.3,.6,.2,1)}'+
    '.anD{display:inline-block;overflow:hidden;height:1.12em;line-height:1.12em;vertical-align:bottom;font-variant-numeric:tabular-nums}'+
    '.anD>span{display:block;transition:transform 1.4s '+E+'}.anD>span>i{display:block;height:1.12em;font-style:normal}'+
    '.anGp{position:relative;overflow:hidden}.anGl{position:absolute;top:0;bottom:0;left:0;width:34%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);animation:anG .9s ease-out both}'+
    '.anH{background-image:linear-gradient(100deg,currentColor 0 40%,rgba(255,255,255,.95) 50%,currentColor 60% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:anH 1.1s ease-out both}'+
    
    'svg rect:not(.hit){transition:filter .15s}svg rect:not(.hit):hover{filter:brightness(1.15)}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var KEY=null,HAD=false,IO=null,NUM='.kv, .atb, .ckp b, .crtb>b, .crbig, .crn>b, .aqv>b, .orbig';
  function q(r,s){return Array.prototype.slice.call(r.querySelectorAll(s))}
  function mark(el,c,d){el.style.animationDelay=d+'ms';el.classList.add(c)}
  /* хвиля з проміжками, що скорочуються: рівні затримки виглядають як метроном */
  function stg(i,step,cap){var k=Math.min(i,cap)/cap;return Math.round(step*cap*0.8*(1-Math.pow(1-k,1.7)))}
  /* Цифра-барабан: кожна цифра прокручується вертикально до свого значення; наприкінці повертаємо справжній текст. */
  function drum(el,delay){var tn=null;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&/\d/.test(n.nodeValue)){tn=n;break}}
    if(!tn){var sp=el.querySelector('span:not(.pill)');if(sp&&sp.childNodes.length===1&&sp.firstChild.nodeType===3&&/\d/.test(sp.firstChild.nodeValue))tn=sp.firstChild}
    if(!tn)return 0;var src=tn.nodeValue,frag=document.createDocumentFragment(),strips=[],k=0;
    for(var j=0;j<src.length;j++){var ch=src.charAt(j);if(/\d/.test(ch)){var o=document.createElement('span');o.className='anD';var s=document.createElement('span'),h='';for(var z=0;z<20;z++)h+='<i>'+(z%10)+'</i>';s.innerHTML=h;o.appendChild(s);frag.appendChild(o);strips.push([s,+ch,k++])}else frag.appendChild(document.createTextNode(ch))}
    if(!strips.length||strips.length>12)return 0;
    var wrap=document.createElement('span');wrap.appendChild(frag);var par=tn.parentNode;par.replaceChild(wrap,tn);
    setTimeout(function(){strips.forEach(function(x){x[0].style.transitionDelay=(x[2]*60)+'ms';x[0].style.transform='translateY(-'+((10+x[1])*5)+'%)'})},delay+30);
    var total=delay+1400+strips.length*60+80;setTimeout(function(){if(wrap.parentNode)wrap.parentNode.replaceChild(document.createTextNode(src),wrap)},total);return total}
  var NM='1'; /* Ігор 19.12: обрано м'який варіант, інші не вмикаються */
  /* м'який варіант: цифра проявляється з невеликим підйомом, без перебору значень */
  function soft(el,delay){el.style.animationDelay=delay+'ms';el.classList.add('anN');setTimeout(function(){el.classList.remove('anN');el.style.animationDelay=''},delay+700);return 0}
  /* лічильник: дораховує від 60 % до значення за 0,9 с */
  function count(el,delay){var tn=null;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&/\d/.test(n.nodeValue)){tn=n;break}}if(!tn)return 0;var src=tn.nodeValue,m=src.match(/\d(?:[\d\s\u00a0\u202f]*\d)?(,\d+)?/);if(!m)return 0;
    var raw=m[0],dec=m[1]?m[1].length-1:0,v=parseFloat(raw.replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));if(!(v>0))return 0;var sp=(raw.match(/\d([\s\u00a0\u202f])\d/)||[])[1]||' ';
    function fmt(x){var t=x.toFixed(dec).split('.');return t[0].replace(/\B(?=(\d{3})+(?!\d))/g,sp)+(dec?','+t[1]:'')}
    var t0=null,D=900;function step(t){if(!tn.parentNode)return;if(!t0)t0=t;var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);tn.nodeValue=k<1?src.replace(raw,fmt(v*(0.6+0.4*e))):src;if(k<1)requestAnimationFrame(step)}
    tn.nodeValue=src.replace(raw,fmt(v*0.6));setTimeout(function(){requestAnimationFrame(step)},delay);return 0}
  function gloss(card,at){setTimeout(function(){if(!card.isConnected)return;card.classList.add('anGp');var g=document.createElement('span');g.className='anGl';card.appendChild(g);setTimeout(function(){if(g.parentNode)g.parentNode.removeChild(g);card.classList.remove('anGp')},1000)},at)}
  function big(el){var s=el.closest('svg');return s&&s.getBoundingClientRect().width>=80}
  function play(c){c.classList.remove('anw');mark(c,'anU',0);var end=600;
    q(c,'h3, .kl, h4').forEach(function(el){mark(el,'anT',60)});q(c,'.desc, .ks, .sub').forEach(function(el){mark(el,'anT',110)});
    var nums=q(c,NUM),nend=0;nums.forEach(function(el,i){if(i<24)nend=Math.max(nend,(NM==='3'?drum:NM==='2'?count:soft)(el,100+stg(i,60,8)))});
    q(c,'.pill, .st').forEach(function(el){mark(el,'anT',nend?Math.min(nend,1500):350)});
    q(c,'i[style*="width"], .tlb').forEach(function(el,i){if(el.closest('.av'))return;mark(el,'anX',150+stg(i,50,12));end=Math.max(end,900+stg(i,50,12))});
    var rc=q(c,'svg rect:not(.hit)').filter(function(el){if(!big(el))return false;var h=+el.getAttribute('height')||0,w=+el.getAttribute('width')||0;return h>0&&w>0&&w<=300});
    rc.forEach(function(el,i){mark(el,'anY',150+stg(i,50,12))});var barsEnd=rc.length?150+stg(rc.length,50,12)+500:300;end=Math.max(end,barsEnd+300);
    q(c,'.crcb i, .crsp i').forEach(function(el,i){el.style.transformOrigin='50% 100%';mark(el,'anY',150+stg(i,45,14))});
    q(c,'svg line, svg .gl').forEach(function(el){if(big(el))mark(el,'anF',120)});
    q(c,'svg text').forEach(function(el,i){if(big(el))mark(el,'anP',Math.min(barsEnd,250+stg(i,30,30)))});
    q(c,'svg path').forEach(function(el,i){if(!big(el))return;var f=el.getAttribute('fill'),s=el.getAttribute('stroke');
      if(f==='none'&&s&&el.getTotalLength){var L=el.getTotalLength();if(!(L>20))return;el.style.strokeDasharray=L;el.style.strokeDashoffset=L;el.getBoundingClientRect();el.classList.add('anL');setTimeout(function(){el.style.strokeDashoffset=0},150);
        setTimeout(function(){el.classList.remove('anL');el.style.strokeDasharray='';el.style.strokeDashoffset=''},1500);end=Math.max(end,1500)}
      else if(el.classList.contains('euc'))mark(el,'anF',150+Math.random()*350);else mark(el,'anP',150+stg(i,80,6))});
    q(c,'svg circle').forEach(function(el,i){if(big(el))mark(el,'anP',Math.min(1100,600+stg(i,25,30)))});
    
    if(nums.length&&nend)gloss(c,nend);
    setTimeout(function(){q(c,'.anX,.anY,.anF,.anU,.anT,.anP').concat([c]).forEach(function(el){el.classList.remove('anX','anY','anF','anU','anT','anP');el.style.animationDelay=''})},Math.max(end,nend)+900)}
  function run(root){if(IO)IO.disconnect();var cards=q(root,'.card').filter(function(c){return !c.parentNode.closest('.card')});
    
    if(!window.IntersectionObserver){cards.forEach(play);return}
    IO=new IntersectionObserver(function(en){var n=0;en.forEach(function(e){if(!e.isIntersecting)return;IO.unobserve(e.target);var c=e.target,d=n++*90;setTimeout(function(){play(c)},d)})},{threshold:0.2,rootMargin:'0px 0px -6% 0px'});
    cards.forEach(function(c){c.classList.add('anw');IO.observe(c)});
    /* дуже високі картки ніколи не наберуть 20 % у вікні: для них поріг нижчий */
    var IO2=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting&&e.target.classList.contains('anw')&&e.intersectionRect.height>innerHeight*0.25){IO.unobserve(e.target);IO2.unobserve(e.target);play(e.target)}})},{threshold:[0.02,0.05,0.1]});
    cards.forEach(function(c){if(c.getBoundingClientRect().height>innerHeight*1.2)IO2.observe(c)})}
  /* Ігор 27.12: перше відкриття не блимає. Дані доходять частинами, і кожна частина перемальовує сторінку. Тому чекаємо, поки
     перемальовування вщухне (0,35 с, щонайбільше 1,1 с), граємо появу один раз, а пізніші порції даних стають на місце без анімації. */
  var WT=0,T0=0,PLAYED=0;
  function tops(root){return q(root,'.card').filter(function(c){return !c.parentNode.closest('.card')})}
  function hold(root){tops(root).forEach(function(c){c.classList.add('anw')});clearTimeout(WT);
    WT=setTimeout(function(){WT=0;PLAYED=Date.now();var a=document.getElementById('app');if(a)run(a)},Math.max(0,Math.min(350,T0+1100-Date.now())))}
  function rest(root){if(!window.IntersectionObserver)return;if(IO)IO.disconnect();IO=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){IO.unobserve(e.target);play(e.target)}})},{threshold:0.05});
    tops(root).forEach(function(c){if(c.getBoundingClientRect().top>innerHeight){c.classList.add('anw');IO.observe(c)}})}
  function hook(){var R0=render;render=function(){var r=R0.apply(this,arguments);try{var a=document.getElementById('app');if(a){var k=location.hash.replace(/&?(alx|igall|sgall|patx)=[^&]*/g,''),has=!!a.querySelector('svg, i[style*="width"], .kv, .crtb, .aqr'),now=Date.now();
      if(has&&(k!==KEY||!HAD)){if(!WT)T0=now;hold(a)}else if(has&&WT)hold(a);else if(has&&now-PLAYED<4000)rest(a);KEY=k;HAD=has}}catch(e){}return r}}
  hook();
})();

})();
