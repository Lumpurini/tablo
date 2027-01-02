/* Патерн «Підняти ціну» на «Скоро закінчиться» (Ігор 11.12): товари з tablo_alerts rule_code = price_raise; на скільки піднімати, платформа не радить */
function soonPat(){al3Load();if(!window.__tabloAlertsBot)return '';
  if(!AL3)return '<div class="card"><h3>Підняти ціну</h3><div class="mut">'+(AL3err?'Не вдалося отримати патерн. Оновіть сторінку за хвилину.':'Завантаження…')+'</div></div><div style="height:16px"></div>';
  var L=(AL3.active||[]).filter(function(a){return a.rule_code==='price_raise'}).sort(alSort),rl=(AL3.rules||[]).filter(function(r){return r.rule_code==='price_raise'})[0]||{},m=0;L.forEach(function(a){m+=alThreat(a)});
  var fd=((rl.thresholds||{}).fire_days_left||{}).value;
  return '<div class="card alin2"><h3>Підняти ціну'+(L.length?' <span class="mut altm">'+plN(L.length,['товар','товари','товарів'])+(m>0?' · '+zl(m)+' недоотримуємо до приходу, оцінка':'')+'</span>':'')+'</h3><div class="desc">Товар ще є, але за поточним темпом закінчиться раніше, ніж приїде поставка. Вища ціна сповільнить продаж і дасть більше з кожної штуки. На скільки підняти, вирішує людина.'+(fd?' «Горить» — товару лишилось не більше ніж на '+plN(fd,['день','дні','днів'])+'.':'')+'</div>'+
    (L.length?'<div class="alst">'+L.map(al4Row).join('')+'</div>':'<div class="mut">Зараз таких товарів немає.</div>')+'</div><div style="height:16px"></div>'}
/* «Детальніше» (Ігор 12.12): згорнутий блок; що людина розгорнула, браузер пам'ятає */
var FOLD={};try{FOLD=JSON.parse(localStorage.getItem('tabloFold')||'{}')||{}}catch(e){}
function fold(id,title,desc,body,foot){return '<details class="card fold" data-fold="'+id+'"'+(FOLD[id]?' open':'')+'><summary><span class="fdt"><b>'+title+'</b>'+(desc?'<span class="desc">'+desc+'</span>':'')+'</span><span class="fdm">'+(FOLD[id]?'Згорнути':'Детальніше')+'</span></summary><div class="fdb">'+body+(foot?'<div class="foot">'+foot+'</div>':'')+'</div></details>'}
document.addEventListener('toggle',function(e){var d=e.target;if(!d||!d.matches||!d.matches('details[data-fold]'))return;var id=d.getAttribute('data-fold');if(d.open)FOLD[id]=1;else delete FOLD[id];try{localStorage.setItem('tabloFold',JSON.stringify(FOLD))}catch(x){}var m=d.querySelector('.fdm');if(m)m.textContent=d.open?'Згорнути':'Детальніше'},true);
/* «Скоро закінчиться»: головний блок — шкала часу (Ігор 12.12) */
function soonLine(its,day,arr0,T){if(!its.length)return '<div class="card"><h3>Скільки днів не буде товару</h3><div class="mut">Зараз немає товарів, які закінчаться раніше, ніж приїде новий.</div></div><div style="height:16px"></div>';
  function dd(d){return d?Math.round((new Date(d+'T00:00:00Z')-new Date(day+'T00:00:00Z'))/864e5):null}
  var R=its.map(function(x){var e=+x.stock===0?0:Math.max(0,dd(x.endsOn)||0),a=x.nextArrivalDate?dd(x.nextArrivalDate):dd(arr0),no=!x.nextArrivalDate;return {x:x,e:e,a:a==null?e:Math.max(a,e),no:no}});
  var mx=Math.max.apply(null,R.map(function(r){return r.a}).concat([30]));mx=Math.ceil(mx/30)*30;
  function pc(v){return (v/mx*100).toFixed(2)+'%'}
  var ax='';for(var d=0;d<=mx;d+=30){var dt=new Date(new Date(day+'T00:00:00Z').getTime()+d*864e5).toISOString().slice(0,10);ax+='<span style="left:'+pc(d)+'">'+(d===0?'сьогодні':dt.slice(8,10)+'.'+dt.slice(5,7))+'</span>'}
  var lost=+T.lostMarginUntilArrival||0;
  var b='<div class="tl">'+R.map(function(r){var x=r.x,z=r.a-r.e,nm=x.name||x.title||x.sku;
    return '<div class="tlr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"'+tipAttr(esc(nm),[['Залишок',num(x.stock)+' шт','var(--c-sales)'],['Закінчиться',+x.stock===0?'вже немає':dmy(x.endsOn),'var(--c-sales)'],[r.no?'Поставки немає, якщо замовити сьогодні':'Прихід',dmy(r.no?arr0:x.nextArrivalDate),'var(--h4)'],['Втратимо маржі до приходу',x.lostMarginUntilArrival!=null?num(x.lostMarginUntilArrival)+(' '+CUR):'—','var(--h4)']])+'><div class="tln"><b>'+esc(nm)+'</b><span>'+(+x.stock===0?'вже немає':'залишок '+num(x.stock)+' шт')+(r.no?' · поставки немає':'')+'</span></div>'+
      '<div class="tlb"><i class="s" style="left:0;width:'+pc(r.e)+'"></i><i class="'+(r.no?'w':'z')+'" style="left:'+pc(r.e)+';width:'+pc(z)+'"></i><i class="a" style="left:'+pc(r.a)+'"></i></div>'+
      '<div class="tlv"><b>'+plN(z,['день','дні','днів'])+'</b>'+(x.lostMarginUntilArrival!=null?num(x.lostMarginUntilArrival)+(' '+CUR):'')+'</div></div>'}).join('')+'</div>';
  b+='<div class="tlax"><div></div><div>'+ax+'</div><div></div></div>';
  return '<div class="card"><h3>Скільки днів не буде товару'+(lost>0?' <span class="mut altm">втратимо ≈ '+num(lost)+(' '+CUR+' маржі до приходу</span>'):'')+'</h3><div class="desc">Зелене — поки товар є. Червоне — дні без товару до приходу. Штрих — поставки немає: рахуємо до '+dmy(arr0)+', коли приїхав би товар, замовлений сьогодні. Риска — прихід. Клік відкриває картку товару.</div>'+b+'</div><div style="height:16px"></div>'}
/* «Надлишок»: головний блок — смуги товарів за сумою надлишку (Ігор 12.12) */
function surBars(its){var L=its.slice().sort(function(a,b){return (+b.surplusValuePln||0)-(+a.surplusValuePln||0)}),top=L.slice(0,10),mx=Math.max.apply(null,top.map(function(x){return +x.surplusValuePln||0}).concat([1])),rest=L.slice(10).reduce(function(s,x){return s+(+x.surplusValuePln||0)},0);
  if(!top.length)return '';
  return '<div style="height:16px"></div><div class="card"><h3>Де заморожені гроші</h3><div class="desc">Надлишок за собівартістю, найбільші перші. Жовтий підпис — поставка з цим товаром ще їде, надлишок зросте. Клік відкриває картку товару.</div><div class="hb">'+top.map(function(x){var v=+x.surplusValuePln||0,inc=+x.incomingUnits>0;
    return '<div class="hbr" data-go="card=p:'+esc(x.sku)+'" style="cursor:pointer"><span><b>'+esc(x.name||x.title||x.sku)+'</b>'+(inc?' <span style="color:var(--h2);font-size:12px">+'+num(x.incomingUnits)+' шт їде</span>':'')+'</span><span class="hbt"><i style="width:'+(v/mx*100).toFixed(1)+'%;background:var(--h4)"></i></span><span class="hbv"><b>'+num(v)+(' '+CUR+'</b> <span class="mut">· ')+(x.monthsOfStock!=null?nf(+x.monthsOfStock,0)+' міс.':'—')+'</span></span></div>'}).join('')+'</div>'+(rest>0?'<div class="foot">Ще '+plN(L.length-10,['товар','товари','товарів'])+' разом на '+num(rest)+(' '+CUR+'.</div>'):'')+'</div><div style="height:16px"></div>'}

/* Критик 12.12: Escape закриває випадні списки й меню; клік по групі тривог прокручує до списку; широкі таблиці з підказкою й закріпленою першою колонкою */
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=document.querySelectorAll('.dd.open');if(o.length){o.forEach(function(x){x.classList.remove('open')});CAL.a=null;return}if(document.body.classList.contains('sopen')&&typeof sideAct==='function')sideAct('close')});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-set^="alo="]');if(!t)return;setTimeout(function(){var l=document.getElementById('alin');if(!l)return;var r=l.getBoundingClientRect();if(r.top>innerHeight*0.6||r.top<0)l.scrollIntoView({behavior:'smooth',block:'start'})},60)});
function twMark(){document.querySelectorAll('.tw').forEach(function(w){var o=w.scrollWidth>w.clientWidth+4;w.classList.toggle('ovf',o);var p=w.previousElementSibling,has=p&&p.classList&&p.classList.contains('twh');if(o&&!has)w.insertAdjacentHTML('beforebegin','<div class="twh">Таблиця ширша за екран: гортайте вбік</div>');else if(!o&&has)p.remove()})}
(function(){var R0=render;render=function(){var r=R0.apply(this,arguments);try{twMark()}catch(e){}return r}})();
addEventListener('resize',function(){clearTimeout(window.__twT);window.__twT=setTimeout(twMark,150)});
/* Ігор 19.12: напис і тінь мають зникати, щойно таблиця вміщається (згорнули меню, розгорнули панель), а не лише після перемальовування */
(function(){if(!window.ResizeObserver)return;var ro=new ResizeObserver(function(){clearTimeout(window.__twT);window.__twT=setTimeout(twMark,60)}),seen=typeof WeakSet==='function'?new WeakSet():null;
  var R0=render;render=function(){var r=R0.apply(this,arguments);try{document.querySelectorAll('.tw').forEach(function(w){if(seen&&seen.has(w))return;if(seen)seen.add(w);ro.observe(w)})}catch(e){}return r};
  var a=document.getElementById('app');if(a)ro.observe(a)})();

