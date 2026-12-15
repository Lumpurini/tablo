/* ПРОБА (Ігор 15.12): анімація появи. Стовпчики й смуги ростуть, лінії малюються, кільця й карта проявляються, цифри в плитках досчитують.
   Лише при відкритті сторінки, зміні фільтра чи періоду; потім усе нерухоме. Дизайн не змінюється. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var css='@keyframes anX{from{transform:scaleX(0)}to{transform:none}}@keyframes anY{from{transform:scaleY(0)}to{transform:none}}'+
    '@keyframes anF{from{opacity:0}to{opacity:1}}@keyframes anS{from{opacity:0;transform:scale(.85) rotate(-25deg)}to{opacity:1;transform:none}}'+
    '@keyframes anU{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'+
    '.anX{transform-origin:0 50%;animation:anX .7s cubic-bezier(.2,.75,.25,1) both}'+
    '.anY{transform-box:fill-box;transform-origin:50% 100%;animation:anY .65s cubic-bezier(.2,.75,.25,1) both}'+
    '.anF{animation:anF .5s ease-out both}.anU{animation:anU .45s ease-out both}'+
    '.anS{transform-box:fill-box;transform-origin:50% 50%;animation:anS .8s cubic-bezier(.2,.75,.25,1) both}'+
    '.anL{transition:stroke-dashoffset .9s cubic-bezier(.3,.6,.2,1)}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var KEY=null,HAD=false;
  function q(r,s){return Array.prototype.slice.call(r.querySelectorAll(s))}
  function mark(el,c,d){el.style.animationDelay=d+'ms';el.classList.add(c)}
  function count(el){var tn=null;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&/\d/.test(n.nodeValue)){tn=n;break}if(n.nodeType===1&&n.tagName==='SPAN'&&n.childNodes.length===1&&n.firstChild.nodeType===3&&/\d/.test(n.firstChild.nodeValue)&&!n.className.match(/pill/)){tn=n.firstChild;break}}
    if(!tn)return;var src=tn.nodeValue,m=src.match(/[−-]?\d(?:[\d\s  ]*\d)?(,\d+)?/);if(!m)return;
    var raw=m[0],neg=/^[−-]/.test(raw),dec=(m[1]||'').length?m[1].length-1:0,v=parseFloat(raw.replace(/[−-]/,'').replace(/[\s  ]/g,'').replace(',','.'));if(!(v>0))return;
    var sp=(raw.match(/\d([\s  ])\d/)||[])[1]||' ';
    function fmt(x){var s=x.toFixed(dec),p=s.split('.'),i=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,sp);return (neg?raw.charAt(0):'')+i+(dec?','+p[1]:'')}
    var t0=null,D=750;function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);tn.nodeValue=src.replace(raw,fmt(v*e));if(k<1)requestAnimationFrame(step);else tn.nodeValue=src}
    tn.nodeValue=src.replace(raw,fmt(0));requestAnimationFrame(step)}
  function big(el){var s=el.closest('svg');return s&&s.getBoundingClientRect().width>=80}
  function run(root){
    q(root,'.card').forEach(function(c,i){if(i<14)mark(c,'anU',Math.min(i,8)*35)});
    q(root,'.kv, .atb, .ckp b').forEach(function(el){count(el)});
    q(root,'i[style*="width"], .tlb').forEach(function(el,i){if(el.closest('.av'))return;mark(el,'anX',120+Math.min(i,40)*18)});
    q(root,'svg rect:not(.hit)').forEach(function(el,i){if(!big(el))return;var h=+el.getAttribute('height')||0,w=+el.getAttribute('width')||0;if(h<=0||w<=0||w>300)return;mark(el,'anY',100+Math.min(i,60)*12)});
    q(root,'svg path').forEach(function(el){if(!big(el))return;var f=el.getAttribute('fill'),s=el.getAttribute('stroke');
      if(f==='none'&&s&&el.getTotalLength){var L=el.getTotalLength();if(!(L>20))return;el.style.strokeDasharray=L;el.style.strokeDashoffset=L;el.getBoundingClientRect();el.classList.add('anL');requestAnimationFrame(function(){requestAnimationFrame(function(){el.style.strokeDashoffset=0})});
        setTimeout(function(){el.classList.remove('anL');el.style.strokeDasharray='';el.style.strokeDashoffset=''},1300)}
      else if(el.classList.contains('euc'))mark(el,'anF',150+Math.random()*350);
      else if(el.closest('svg')&&el.closest('svg').querySelector('circle')===null&&!el.closest('.gl'))mark(el,'anS',150)});
    q(root,'svg circle').forEach(function(el,i){if(!big(el))return;mark(el,'anF',500+Math.min(i,30)*15)});
    q(root,'.ftz').forEach(function(el,i){mark(el,'anF',100+i*90)});
    setTimeout(function(){q(root,'.anX,.anY,.anF,.anU,.anS').forEach(function(el){el.classList.remove('anX','anY','anF','anU','anS');el.style.animationDelay=''})},2200)}
  function hook(){var R0=render;render=function(){var r=R0.apply(this,arguments);try{var a=document.getElementById('app');if(a){var k=location.hash.replace(/&?(alx|igall|sgall|patx)=[^&]*/g,''),has=!!a.querySelector('svg, i[style*="width"], .kv');
      if(has&&(k!==KEY||!HAD))run(a);KEY=k;HAD=has}}catch(e){}return r}}
  hook();
})();
