/* ПРОБА стилю (Ігор 19.12, скіли unslop і unslop-ui): прибираємо підказки «як читати», стрілки на кнопках, важкий шрифт,
   кольорові смуги збоку, великі літери в дрібних підписах, пунктир сітки. Дані, кольори каналів і розкладка не змінюються. */
(function(){
  var css='h1,.kv,.atb,.skv,.abct,.alt .big,.alr .alm,.crn b,.fn5 .fl,.crcb b,.crtb>b{font-weight:600}'+
    '.navl,.sfl .navl,.ddsep,tr.zn td,.ort tr.orgz td,.cdemo{text-transform:none;letter-spacing:0}'+
    '.mkt,.lead2,.cal li{border-left:0;border-radius:10px}.crsub{border-left-width:1px}'+
    '.alt{border-left:1px solid var(--line);position:relative}.alt::before{content:"";position:absolute;top:18px;right:18px;width:10px;height:10px;border-radius:50%;background:var(--alc)}'+
    '.card,.alt{box-shadow:0 1px 2px rgba(0,0,0,.05)}.gl{stroke-dasharray:none;opacity:.55}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var CUT=/^(Натисніть|Наведіть|Клік по|Клікніть|Число всередині|Ширина смуг|Довжина смуги|Від найбільшо|Найнижча зверху|Зверху товари)/;
  function trim(t){if(!t||/</.test(t))return t;var p=String(t).split(/(?<=[.!?])\s+/),k=p.filter(function(x){return !CUT.test(x.trim())});
    var r=k.join(' ').trim();if(k.length===1&&p.length>1)r=r.replace(/\.$/,'');return r}
  var c0=card;card=function(title,desc,body,foot){return c0(title,trim(desc),body,trim(foot))};
  function pass(){var a=document.getElementById('app');if(!a)return;
    Array.prototype.forEach.call(document.querySelectorAll('#app button, #app a, #side button'),function(b){var n=b.lastChild;if(n&&n.nodeType===3&&/\s*→\s*$/.test(n.nodeValue)&&n.nodeValue.replace(/\s*→\s*$/,'').trim())n.nodeValue=n.nodeValue.replace(/\s*→\s*$/,'')});
    /* U17: градієнт на стовпчиках → суцільний колір ряду (перший колір градієнта) */
    Array.prototype.forEach.call(a.querySelectorAll('svg [fill^="url(#"]'),function(el){var m=/url\(#([^)]+)\)/.exec(el.getAttribute('fill')),g=m&&document.getElementById(m[1]),s0=g&&g.querySelector('stop');if(s0){var c=s0.getAttribute('stop-color')||s0.style.stopColor;if(c)el.setAttribute('fill',c)}});
    Array.prototype.forEach.call(a.querySelectorAll('.desc, .foot'),function(d){if(!d.textContent.trim())d.style.display='none'})}
  var R0=render;render=function(){var r=R0.apply(this,arguments);try{pass()}catch(e){}return r};
})();
