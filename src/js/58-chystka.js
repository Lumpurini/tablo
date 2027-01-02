/* Чистка стилю (Ігор 19.12: «можна застосувати до всього табло»; скіли unslop і unslop-ui): прибираємо підказки «як читати», стрілки на кнопках, важкий шрифт,
   кольорові смуги збоку, великі літери в дрібних підписах, пунктир сітки. Дані, кольори каналів і розкладка не змінюються. */
(function(){
  var CUT=/^(Натисніть|Наведіть|Клік по|Клікніть|Число всередині|Ширина смуг|Довжина смуги|Від найбільшо|Найнижча зверху|Зверху товари)/;
  function trim(t){if(!t||/</.test(t))return t;var p=String(t).split(/(?<=[.!?])\s+/),k=p.filter(function(x){return !CUT.test(x.trim())});
    var r=k.join(' ').trim();if(k.length===1&&p.length>1)r=r.replace(/\.$/,'');return r}
  /* Друга чистка (Ігор 19.12): без позначки «нове/—», коли порівнювати нема з чим; без рядка «без порівняння»;
     відсоток зміни стоїть праворуч у рядку назви плитки, тому число й смужки сусідніх плиток завжди на одній висоті */
  var d0=delta;delta=function(a,b){return b>0?d0(a,b):''};
  var k0=ringKpi;ringKpi=function(o){var h=k0(o).replace('<div class="ks">без порівняння</div>',''),m=/<span class="pill[^>]*>[^<]*<\/span>(?=<\/div><div class="kbs">)/.exec(h);
    if(m)h=h.replace(m[0],'').replace('<div class="kl">'+o.l+'</div>','<div class="kl"><span>'+o.l+'</span>'+m[0]+'</div>');return h};
  var c0=card;card=function(title,desc,body,foot){return c0(title,trim(desc),body,trim(foot))};
  function pass(){var a=document.getElementById('app');if(!a)return;
    Array.prototype.forEach.call(document.querySelectorAll('#app button, #app a, #side button, #pnl .pnlb button, #pnl .pnlb a'),function(b){var n=b.lastChild;if(n&&n.nodeType===3&&/\s*→\s*$/.test(n.nodeValue)&&n.nodeValue.replace(/\s*→\s*$/,'').trim())n.nodeValue=n.nodeValue.replace(/\s*→\s*$/,'')});
    /* U17: градієнт на стовпчиках → суцільний колір ряду (перший колір градієнта) */
    Array.prototype.forEach.call(document.querySelectorAll('#app svg [fill^="url(#"], #pnl svg [fill^="url(#"]'),function(el){var m=/url\(#([^)]+)\)/.exec(el.getAttribute('fill')),g=m&&document.getElementById(m[1]),s0=g&&g.querySelector('stop');if(s0){var c=s0.getAttribute('stop-color')||s0.style.stopColor;if(c)el.setAttribute('fill',c)}});
    /* «Як читати» згорнуто під одне посилання */
    Array.prototype.forEach.call(a.querySelectorAll('.card>h3'),function(h3){if(!/^Як читати/.test(h3.textContent))return;var c=h3.parentNode,d=document.createElement('details');d.className='howd';var sm=document.createElement('summary');sm.textContent=h3.textContent;d.appendChild(sm);
      while(h3.nextSibling)d.appendChild(h3.nextSibling);c.replaceChild(d,h3);c.classList.add('howc')});
    Array.prototype.forEach.call(a.querySelectorAll('.desc, .foot'),function(d){if(!d.textContent.trim())d.style.display='none'})}
  /* Хлібні крихти робочі (Ігор 19.12): клік по назві розділу чи групи вгорі сторінки веде туди */
  var BCG={'Реклама':'adsm','Креативи':'cre'};
  function crumbs(){var h=document.querySelector('#app .top h1');if(!h)return;
    function dest(t,first){t=t.trim();if(first){var sb=null;Array.prototype.forEach.call(document.querySelectorAll('#side .sb[data-go]'),function(x){if(!sb&&x.getAttribute('title')===t)sb=x});if(sb)return sb.getAttribute('data-go')}
      if(BCG[t]&&TABS.some(function(x){return x[0]===BCG[t]}))return 'tab='+BCG[t];
      var a=TABS.filter(function(x){return x[1]===t})[0]||TABS.filter(function(x){return x[5]&&x[5].replace(/:$/,'')===t})[0];return a?'tab='+a[0]:''}
    var ps=h.querySelectorAll('.bcp');
    if(!ps.length&&S.card&&h.childNodes.length===1&&h.firstChild.nodeType===3){var sp=document.createElement('span');sp.className='bcp';sp.textContent=h.textContent;h.replaceChild(sp,h.firstChild);ps=[sp]}
    Array.prototype.forEach.call(ps,function(x,i){var d=dest(x.textContent,i===0);if(d){x.setAttribute('data-go',d);x.classList.add('bcl');x.setAttribute('role','link');x.setAttribute('tabindex','0')}})}
  document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('bcl'))e.target.click()});
  /* Повзунок: плюс і мінус по краях */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-simst]');if(!b)return;var px=b.parentNode.querySelector('input[type=range]');if(!px)return;
    px.value=Math.max(+px.min,Math.min(+px.max,(+px.value||0)+(+b.getAttribute('data-simst'))*(+px.step||1)));px.dispatchEvent(new Event('input',{bubbles:true}));px.dispatchEvent(new Event('change',{bubbles:true}))});
  var R0=render;render=function(){var r=R0.apply(this,arguments);try{pass();crumbs()}catch(e){}return r};window.__tabloPass=pass;
  /* Вузьке меню: клік по розділу, на якому вже стоїмо, теж розгортає меню (адреса не змінюється, тому перемальовування не було) */
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#side')){document.body.classList.toggle('min',SB.min);document.body.classList.toggle('sopen',SB.open)}});
  /* Правило Ігоря 19.12: будь-який клік поза меню згортає меню, щоб воно не забирало екран */
  document.addEventListener('click',function(e){if(!e.target.closest||e.target.closest('#side,[data-side]'))return;
    if(window.matchMedia('(max-width:820px)').matches){if(SB.open)sideAct('close')}else if(!SB.min){SB.min=true;document.body.classList.add('min')}},true);
})();

