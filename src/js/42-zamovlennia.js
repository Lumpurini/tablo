/* Дія «Замовлення товару» (11.12): заміна Google-таблиці Тетяни. Живий перерахунок без звертання до бази.
   Договір /mnt/project-files/arkhitektor/diia-zamovlennya-dohovir-2026-12-11.md; задум /mnt/project-files/zamovlennya/diia-zamovlennya-tovaru-2026-12-11.md */
/* Хвости залишку (Ігор 22.12, «Включить»): договір /mnt/project-files/arkhitektor/pole-khvosty-dohovir-2026-12-22.md. Темп і підказку без днів хвоста рахує база, сторінка лише показує */
var TLbusy='',TLerr='';
function tlD(d){return d?d.slice(8,10)+'.'+d.slice(5,7):''}
function tlR(t){return tlD(t.from)+'–'+tlD(t.to)}
function tlOn(ts){return (ts||[]).filter(function(t){return !t.cancelled})}
function tlPill(ts){var L=tlOn(ts),t=L[L.length-1];return t?(' <span class="pill wa tlp" title="Хвіст, перевірте склад і '+CFG.ops+'">хвіст ')+tlR(t)+'</span>':''}
function tlBase(real,want){return real&&+real!==+want?'<small class="tlbs">за '+num(real)+' днів</small>':''}
/* картка в панелі товару: сам хвіст, темп до і після, зняти чи повернути позначку */
function tlCard(ts,sku,o){if(!(ts||[]).length)return '';var on=tlOn(ts),can=myaHas('order')==='працює'&&!!window.__tabloStockTail;
  return '<div style="height:16px"></div><div class="card tlc"><h3>'+(on.length?('Хвіст, перевірте склад і '+CFG.ops):'Позначку «хвіст» знято')+'</h3>'+
    ts.map(function(t){return '<div class="tlr"><div><b>'+tlR(t)+'</b> · '+plN(+t.days,['день','дні','днів'])+(t.cancelled?' <span class="mut">· це не хвіст</span>':'<div class="mut">На складі 1–3 штуки, продажів немає</div>')+'</div>'+
      (can?'<button type="button" class="cbtn" data-tl="'+esc(sku)+'|'+esc(t.from)+'|'+(t.cancelled?0:1)+'"'+(TLbusy?' disabled':'')+'>'+(TLbusy===sku+'|'+t.from?'Зберігаю…':t.cancelled?'Повернути позначку':'Це не хвіст')+'</button>':'')+'</div>'}).join('')+
    (on.length&&o.was!=null&&o.now!=null?'<div class="opg"><div class="opf"><span>Темп із цими днями</span><b>'+o.was+'</b><small>шт на '+o.per+'</small></div><div class="opf"><span>Темп без цих днів</span><b>'+o.now+'</b><small>шт на '+o.per+'</small></div></div>':'')+
    (on.length&&o.real&&+o.real!==+o.want?'<div class="note" style="margin-top:12px">Без цих днів даних за '+o.want+' днів замало, тому темп і підказку взято за '+num(o.real)+' днів.</div>':'')+
    (TLerr&&TLerr[0]===sku?'<div class="orwarn" style="margin-top:8px">'+esc(TLerr[1])+'</div>':'')+'</div>'}
function tlReload(){var w=[];
  if(OR&&window.__tabloOrderLoad)w.push(window.__tabloOrderLoad(orCurId()).then(function(b){/* незбережені правки кількостей не чіпаємо */if(ORdirty||ORsaving){OR.items=b.items}else orSet(b)}));
  if(typeof ST!=='undefined'&&ST&&window.__tabloStock)w.push(window.__tabloStock().then(function(b){ST=b}));
  return Promise.all(w)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tl]');if(!b||TLbusy)return;var a=b.getAttribute('data-tl').split('|'),off=a[2]==='1';
  function go(){TLbusy=a[0]+'|'+a[1];TLerr='';render();var saved=0;
    window.__tabloStockTail({sku:a[0],from:a[1],cancelled:off}).then(function(){saved=1;return tlReload()}).then(function(){TLbusy='';render()}).catch(function(x){TLbusy='';TLerr=[a[0],saved?'Збережено, але цифри не оновилися. Оновіть сторінку.':'Не вдалося зберегти: '+((x&&x.message)||'помилка')];render()})}
  if(off)orAsk('Це не хвіст?','Ці дні знову ввійдуть у темп продажу, і підказка зміниться для всіх. Позначку можна повернути.','','Так, це не хвіст',go);else go()});
var OR=null,ORbusy=0,ORerr='',ORq={},ORln={},ORnv=[],ORres=null,ORnote='',ORdirty=0,ORmsg='',ORconf=0,ORsaving=0;
function orLoad(id,force){if(ORbusy||(OR&&!force)||!window.__tabloOrderLoad)return;ORbusy=1;ORerr='';window.__tabloOrderLoad(id||null).then(function(b){orSet(b);ORbusy=0;render()}).catch(function(x){ORbusy=0;ORerr=(x&&x.message)||'помилка';render()})}
function orSet(b){OR=b;ORq={};ORln={};ORnv=[];ORdirty=0;ORconf=0;ORremote='';var o=b&&b.order,st=b&&b.settings||{};
  ORres=o&&o.new_items_reserve_m3!=null?+o.new_items_reserve_m3:Math.round((+st.container_m3||0)*(+st.new_items_share_pct||0))/100;ORnote=o&&o.note||'';
  (o&&o.lines||[]).forEach(function(l){if(l.line_kind==='новинка')ORnv.push({name:l.item_name||'',supplier:l.supplier||'',qty:+l.qty||0,vol:+l.unit_volume_m3||0,note:l.note||''});else if(l.sku){ORq[l.sku]=+l.qty||0;if(l.note)ORln[l.sku]=l.note}});
  /* Ігор 19.12: екран одразу показує, що нарахувала платформа; людина не вносить, а править */
  ORauto=0;if(b&&b.items&&!Object.keys(ORq).length&&(!o||o.status==='чернетка')){orFill();ORauto=1}}
var ORauto=0;
var ORbasis='30';
/* Базис розрахунку (Ігор 19.12): 30 або 90 днів продажів; обидві підказки приходять у пакеті, сторінка сама не рахує */
function orSuf(b){b=b||ORbasis;return b==='30'?'':'_'+b+'d'}
function orF(i,name,b){var v=i[name+orSuf(b)];if(v==null&&(b||ORbasis)==='30')v=i[name+'_30d'];return v}
function orHint(i){return +orF(i,'hint_qty')||0}
function orBases(){var has60=orItems().some(function(i){return i.hint_qty_60d!=null});return has60?['30','60','90']:['30','90']}
/* підказки при наведенні: текст гілки «Товар» 19.12 */
function orBasTip(b){var p30=0,p90=0;orItems().forEach(function(i){p30+=+i.pace_per_day||0;p90+=+i.pace_per_day_90d||0});
  var base='Скільки штук продаємо на день, рахуємо за останні '+b+' днів: продане за цей час ділимо на дні, коли товар був у наявності. Від цього темпу залежить підказка, скільки замовити. ';
  return base+(b==='30'?'Найсвіжіша картина.'+(p90>0&&p30>1.5*p90?' Зараз це святковий пік, тож замовлення виходить завеликим.':''):b==='60'?'Середина між святковим піком і звичайними місяцями.':'Найспокійніша оцінка, найближча до звичайного місяця.')}
function orFill(){ORq={};ORln={};orItems().forEach(function(i){var h=Math.max(0,Math.round(orHint(i)));if(h>0)ORq[i.sku]=h})}
function orEd(){return !!(OR&&OR.can_edit)}
function m3(v){return nf(v||0,v>=10?1:2)+' м³'}
function orItems(){return (OR&&OR.items||[])}
function orPace(i,b){var v=orF(i,'pace_per_day',b);return v==null?null:+v}
function orUnrel(i,b){return !!orF(i,'pace_unreliable',b)}
function orMonths(i,q){var p=orPace(i)||0,have=(+i.stock_units||0)+(+i.incoming_units||0)+(+i.ordered_not_in_notion||0)+(q||0);return p>0?have/(p*30.4):null}
function orCalc(){var st=OR.settings||{},cap=+(OR.order&&OR.order.container_m3)||+st.container_m3||0,g=0,n=0,units=0,by={};
  orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q<=0)return;var v=q*(+i.unit_volume_m3||0);g+=v;units+=q;var s=by[i.supplier]||(by[i.supplier]={p:0,u:0,v:0});s.p++;s.u+=q;s.v+=v});
  ORnv.forEach(function(x){var q=+x.qty||0;if(q<=0)return;var v=q*(+x.vol||0);n+=v;units+=q;var k=x.supplier||'Постачальник не вказаний',s=by[k]||(by[k]={p:0,u:0,v:0});s.p++;s.u+=q;s.v+=v});
  var res=Math.max(0,+ORres||0);return {cap:cap,g:g,n:n,res:res,free:cap-g-n,units:units,by:by}}
function orCont(){var c=orCalc(),ot=OR.order&&OR.order.totals;/* після збереження показуємо цифру бази, щоб на екрані й у Claude була одна */if(ot&&!ORdirty&&!ORauto&&ot.goods_m3!=null&&!(c.n>0))c.g=+ot.goods_m3||0;var st=OR.settings||{},tot=c.g+c.n,sc=Math.max(c.cap,tot)||1,pc=function(v){return (v/sc*100).toFixed(2)+'%'},over=tot-c.cap,free=c.cap-tot,sh=+st.new_items_share_pct||0;
  var bar='<div class="orbar">'+(c.g>0?'<i style="width:'+pc(c.g)+';background:var(--q2)"></i>':'')+(c.n>0?'<i style="width:'+pc(c.n)+';background:var(--q4)"></i>':'')+(over>0?'<b class="orcap" style="left:'+pc(c.cap)+'"></b>':'')+'</div>';
  function k(l,v,col,sub){return '<div class="ork"><span><i style="background:'+col+'"></i>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
  return '<div class="orkh"><div><div class="kl">Контейнер '+m3(c.cap)+'</div><div class="orbig">'+nf(tot/(c.cap||1)*100,0)+' % заповнено</div></div>'+(over>0?'<div class="orwarn">Переповнення на '+m3(over)+'. Зменште кількість.</div>':'')+'</div>'+bar+
    '<div class="orks">'+k('Заповнено',m3(c.g),'var(--q2)',num(c.units)+' шт')+(c.n>0?k('Новинки',m3(c.n),'var(--q4)',''):'')+k('Лишилось',over>0?'0 м³':m3(free),'var(--panel2)','')+'</div>'}
function orSup(){var c=orCalc(),L=Object.keys(c.by).map(function(k){return [k,c.by[k]]}).sort(function(a,b){return b[1].v-a[1].v}),mx=Math.max.apply(null,L.map(function(x){return x[1].v}).concat([0.001]));
  if(!L.length)return '<div class="mut">Ще нічого не замовлено.</div>';
  return '<div class="socp">'+L.map(function(x){var s=x[1];return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(orSn(x[0]))+'</span><b>'+m3(s.v)+' <span class="mut" style="font-weight:400">· '+num(s.p)+' поз. · '+num(s.u)+' шт</span></b></div><span class="kbt"><i style="width:'+Math.max(1.5,s.v/mx*100).toFixed(1)+'%;background:var(--q2)"></i></span></div>'}).join('')+'</div>'}
function orSn(s){return String(s||'').replace(/\s*(co\.,?\s*ltd\.?|trading|international trade|children products|maternal & child products|baby products|toys)\s*/gi,' ').replace(/\s+/g,' ').trim()||s}
function orWarn(i,q){var st=OR.settings||{},w=+st.stock_warn_months||10;if(!(q>0))return '';var m=orMonths(i,q),g=orGrp(i)==='надлишок',ms=orF(i,'months_of_stock');if(ms==null&&ORbasis!=='30')ms=orMonths(i,0);
  if(i.pace_unknown)return 'темп невідомий, кількість визначте самі';if(m==null)return 'продажів за '+ORbasis+' днів не було';if(!g&&!(m>w))return '';
  return (ms!=null?'запасу вже на '+nf(+ms,+ms<10?1:0)+' міс.':'запасу вже багато')+(m>w?', після замовлення буде '+nf(m,0):'')}
function orRowCells(i){var q=+ORq[i.sku]||0,m=orMonths(i,q),w=orWarn(i,q);
  return {v:q>0?m3(q*(+i.unit_volume_m3||0)):'',m:m==null?'—':nf(m,m<10?1:0),w:w}}
function orQtyCell(i){var q=+ORq[i.sku]||0,h=orHint(i);return q>0?'<b'+(q!==h?' class="ordf" title="Відрізняється від підказки"':'')+'>'+num(q)+'</b>':'<span class="mut">—</span>'}
/* Ігор 19.12: таблиця коротка (товар, залишок, у дорозі, підказка, замовити, об’єм); усе про товар і введення кількості — у панелі праворуч */
function orRow(i){var c=orRowCells(i),k=esc(i.sku),inc=(+i.incoming_units||0),h=orHint(i),sd=orF(i,'sold'),pc=orPace(i);
  return '<tr id="or_'+k+'" class="orr'+(c.w?' orw':'')+'" data-pn="o:'+k+'"><td class="orn"><b>'+esc(i.name||i.sku)+'</b><span class="mut">'+esc([pinfo(i.sku).small,nbh(i.sku)].filter(Boolean).join(' · '))+'</span>'+tlPill(i.tails)+'<span class="orwt" id="orw_'+k+'">'+esc(c.w)+'</span></td><td>'+num(i.stock_units)+'</td><td>'+(inc?num(inc):'<span class="mut">—</span>')+'</td><td>'+(sd==null?'<span class="mut">—</span>':num(sd))+'</td><td>'+(i.pace_unknown?'<span class="mut">невідомий</span>':pc==null?'<span class="mut">—</span>':nf(pc*30.4,pc*30.4<10?1:0)+tlBase(orF(i,'pace_basis_days'),ORbasis)+(orUnrel(i)?' <span class="pill na" title="Товар був у наявності мало днів або продано мало штук, цифра неточна">неточно</span>':''))+'</td><td>'+(h>0?num(h):'<span class="mut">0</span>')+'</td><td id="orq_'+k+'">'+orQtyCell(i)+'</td><td id="orv_'+k+'">'+c.v+'</td></tr>'}
var ORall=0,ORsvT=0;
function orAuto(){clearTimeout(ORsvT);ORsvT=setTimeout(function(){if(!OR||!orEd()||!window.__tabloOrderSave)return;if(ORsaving){orAuto();return}var o=OR.order,st=o&&o.status&&o.status!=='передано'?o.status:'чернетка';ORsaving=1;orStat('Зберігаю…');
  window.__tabloOrderSave(orPayload(st)).then(function(r){ORsaving=0;if(r&&r.order){OR.order=r.order;var os=(OR.orders||[]).filter(function(x){return x.order_id!==r.order.order_id});os.unshift({order_id:r.order.order_id,code:r.order.code,status:r.order.status,updated_at:r.order.updated_at});OR.orders=os}
    ORdirty=0;ORauto=0;var d=new Date();ORmsg='Збережено о '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);orStat(ORmsg);orRefresh();orStat(ORmsg)}).catch(function(x){ORsaving=0;ORmsg='Не вдалося зберегти: '+((x&&x.message)||'помилка');orStat(ORmsg)})},700)}
function orStat(t){['orst','orpst'].forEach(function(id){var e=document.getElementById(id);if(e)e.textContent=t})}
function orCard(sku){var i=orItems().filter(function(x){return x.sku===sku})[0];if(!i)return '<div class="card"><div class="mut">Товар не знайдено.</div></div>';
  var ed=orEd(),k=esc(i.sku),q=+ORq[i.sku]||0,h=orHint(i),inc=+i.incoming_units||0,nin=+i.ordered_not_in_notion||0,seq=orSeq(),ix=seq.indexOf(sku),uv=+i.unit_volume_m3||0,m=orMonths(i,q),m0=orMonths(i,0),w=orWarn(i,q);
  function f(l,v,sub){return '<div class="opf"><span>'+l+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
  var nav='<div class="opnav"><button type="button" class="cbtn" data-pn="o:'+esc(seq[ix-1]||'')+'"'+(ix>0?'':' disabled')+'>Попередній товар</button><span class="mut">'+(ix>=0?num(ix+1)+' із '+num(seq.length):'')+'</span><button type="button" class="cbtn" data-pn="o:'+esc(seq[ix+1]||'')+'"'+(ix>=0&&ix<seq.length-1?'':' disabled')+'>Наступний товар</button></div>';
  var hd='<div class="card"><div class="mut">'+esc(nbh(i.sku))+(i.supplier?' · '+esc(orSn(i.supplier)):'')+'</div>'+
    '<div class="opg">'+f('Залишок на складі',num(i.stock_units)+' шт')+f('У дорозі',inc?num(inc)+' шт':'—',inc&&i.incoming_arrival?'прихід '+dmy(String(i.incoming_arrival).slice(0,10)):'')+(nin?f('Замовлено, ще не в Notion',num(nin)+' шт'):'')+f('Запасу зараз',m0==null?'—':nf(m0,m0<10?1:0)+' міс.','разом із тим, що в дорозі')+'</div></div>';
  var rows=orBases().map(function(b){var sold=orF(i,'sold',b),days=orF(i,'in_stock_days',b),pc=orPace(i,b),un=orUnrel(i,b);
    return '<tr'+(b===ORbasis?' class="on"':'')+'><td>'+b+' днів</td><td class="r">'+(sold==null?'—':num(sold)+' шт')+'</td><td class="r">'+(days==null?'—':num(days))+'</td><td class="r">'+(pc==null?'—':nf(pc*30.4,pc*30.4<10?1:0)+' шт'+tlBase(orF(i,'pace_basis_days',b),b))+(un?' <span class="pill na" title="Товар був у наявності мало днів або продано мало штук, темп неточний">неточний</span>':'')+'</td><td class="r">'+num(Math.max(0,Math.round(+orF(i,'hint_qty',b)||0)))+'</td></tr>'}).join('');
  var sales='<div style="height:16px"></div><div class="card"><h3>Як продається товар</h3><div class="desc">Три способи порахувати темп. Виділений рядок — той, що вибрано над таблицею; від нього рахується підказка</div><table class="pnt opt"><thead><tr><th>За останні</th><th class="r">Продано</th><th class="r">Днів у наявності</th><th class="r">У середньому на місяць</th><th class="r">Підказка, шт</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  var ord='<div style="height:16px"></div><div class="card opo"><h3>Замовити</h3><div class="opr">'+(ed?'<button type="button" class="simst" data-opst="-1" aria-label="Мінус">−</button><input class="orin opq" type="number" min="0" step="1" inputmode="numeric" data-opq="'+k+'" value="'+(q>0?q:'')+'" placeholder="0"><button type="button" class="simst" data-opst="1" aria-label="Плюс">+</button><span class="mut">шт</span>'+(h>0?'<button type="button" class="cbtn" data-oph="'+k+'">Підказка: '+num(h)+'</button>':''):'<b class="opbig">'+(q>0?num(q)+' шт':'—')+'</b>')+'</div>'+
    '<div class="opg">'+f('Вистачить на','<span id="opm">'+(m==null?'—':nf(m,m<10?1:0)+' міс.')+'</span>','після цього замовлення')+f('Об’єм рядка','<span id="opv">'+(q>0?m3(q*uv):'—')+'</span>','штука '+nf(uv,3)+' м³')+'</div>'+
    '<div class="orwarn" id="opw"'+(w?'':' style="display:none"')+'>'+esc(w)+'</div>'+
    (ed?'<input class="orwhy on" data-opn="'+k+'" maxlength="500" value="'+esc(ORln[i.sku]||'')+'" placeholder="Примітка: чому стільки (необов’язково)">':(ORln[i.sku]?'<div class="mut">Примітка: '+esc(ORln[i.sku])+'</div>':''))+
    '<div class="mut" id="orpst" style="margin-top:8px;min-height:18px">'+esc(ORsaving?'Зберігаю…':ORmsg||'')+'</div></div>';
  var tb=i.stock_tail&&i.stock_tail['pace_before_'+ORbasis],tn=orPace(i),mo=function(v){v=+v*30.4;return nf(v,v<10?1:0)};
  var tl=tlCard(i.tails,i.sku,{per:'місяць',was:tb==null?null:mo(tb),now:tn==null?null:mo(tn),real:orF(i,'pace_basis_days'),want:ORbasis});
  return nav+hd+tl+ord+sales}
window.__tabloOrCard=orCard;
function orPnUpd(sku){var i=orItems().filter(function(x){return x.sku===sku})[0];if(!i)return;var q=+ORq[sku]||0,m=orMonths(i,q),w=orWarn(i,q),e;
  if(e=document.getElementById('opm'))e.textContent=m==null?'—':nf(m,m<10?1:0)+' міс.';if(e=document.getElementById('opv'))e.textContent=q>0?m3(q*(+i.unit_volume_m3||0)):'—';if(e=document.getElementById('opw')){e.textContent=w;e.style.display=w?'':'none'}
  if(e=document.getElementById('orq_'+sku))e.innerHTML=orQtyCell(i);orRowUpd(sku);orRefresh();ORmsg='';orAuto()}
document.addEventListener('input',function(e){var x=e.target;if(!x||!x.hasAttribute||!OR||!orEd())return;
  if(x.hasAttribute('data-opq')){var k=x.getAttribute('data-opq');ORq[k]=Math.max(0,Math.round(+x.value||0));ORdirty=1;orPnUpd(k);return}
  if(x.hasAttribute('data-opn')){ORln[x.getAttribute('data-opn')]=x.value;ORdirty=1;ORmsg='';orAuto()}});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-opst],[data-oph]');if(!t||!OR||!orEd())return;var inp=document.querySelector('#pnl input[data-opq]');if(!inp)return;var k=inp.getAttribute('data-opq');
  if(t.hasAttribute('data-oph')){var i=orItems().filter(function(x){return x.sku===k})[0];if(!i)return;ORq[k]=orHint(i)}else ORq[k]=Math.max(0,(+ORq[k]||0)+(+t.getAttribute('data-opst')));
  inp.value=ORq[k]>0?ORq[k]:'';ORdirty=1;orPnUpd(k)});
function orGrp(i){if(i.pace_unknown)return 'невідомий';var g=i.item_group;if(ORbasis!=='30')g=orF(i,'item_group')||(orHint(i)>0?'замовляти':(g&&g!=='замовляти'?g:'вистачає'));else if(!g)g=orHint(i)>0?'замовляти':'вистачає';return g==='на вивід'?'надлишок':g}
function orBySup(L){var G={},order=[];L.forEach(function(i){var s=i.supplier||'Постачальник не вказаний';if(!G[s]){G[s]=[];order.push(s)}G[s].push(i)});
  order.sort(function(a,b){return (a==='Постачальник не вказаний')-(b==='Постачальник не вказаний')||a.localeCompare(b)});
  return order.map(function(s){return '<tr class="orgh"><td colspan="8">'+esc(orSn(s))+'</td></tr>'+G[s].slice().sort(function(a,b){return (orPace(b)||0)-(orPace(a)||0)}).map(orRow).join('')}).join('')}
/* порядок товарів, як у таблиці: для кнопок «попередній / наступний» у панелі */
function orSeq(){var o=[];Array.prototype.forEach.call(document.querySelectorAll('#app .ort tr.orr'),function(r){o.push(r.getAttribute('data-pn').slice(2))});return o}
function orTable(){var all=orItems(),th='<tr><th>Товар</th><th>Залишок</th><th>У дорозі</th><th>Продано<br>за '+ORbasis+' днів</th><th>У середньому<br>на місяць</th><th>Підказка</th><th>Замовити</th><th>Об’єм</th></tr>';
  var nO=all.filter(function(i){return orGrp(i)==='замовляти'}).length;
  var sw='<div class="orsw">'+cabTg('data-oall',ORall,'Усі товари')+'<span class="mut">'+(ORall?'показано всі '+num(all.length):'показано ті, що треба замовляти ('+num(nO)+' із '+num(all.length)+'), і ті, де вже внесено кількість')+'</span></div>';
  var body;
  if(!ORall){var un=all.filter(function(i){return orGrp(i)==='невідомий'&&!((+ORq[i.sku]||0)>0)});body=orBySup(all.filter(function(i){return orGrp(i)==='замовляти'||(+ORq[i.sku]||0)>0}))+(un.length?'<tr class="orgz"><td colspan="8">Темп невідомий · '+num(un.length)+'</td></tr>'+orBySup(un):'')}
  else body=[['замовляти','Треба замовляти'],['невідомий','Темп невідомий'],['вистачає','Запасу вистачає'],['надлишок','Надлишок і на вивід']].map(function(g){var L=all.filter(function(i){return orGrp(i)===g[0]});return L.length?'<tr class="orgz"><td colspan="8">'+g[1]+' · '+num(L.length)+'</td></tr>'+orBySup(L):''}).join('');
  return sw+'<div class="tw"><table class="ort">'+th+(body||'<tr><td colspan="8" class="mut">Немає товарів, які треба замовляти.</td></tr>')+'</table></div>'}
function orNew(){var ed=orEd();if(!ed&&!ORnv.length)return '<div class="mut">Новинок у замовленні немає.</div>';
  var h=ORnv.length?'<div class="tw"><table class="ort orn2"><tr><th>Назва</th><th>Постачальник</th><th>Штук</th><th>Об’єм штуки, м³</th><th>Об’єм</th>'+(ed?'<th></th>':'')+'</tr>'+ORnv.map(function(x,n){
    function f(fl,v,t){return ed?'<input class="orin'+(t==='text'?' orwide':'')+'" type="'+t+'" data-onv="'+n+'|'+fl+'" value="'+esc(v==null?'':v)+'"'+(t==='number'?' min="0" step="'+(fl==='vol'?'0.001':'1')+'"':'')+'>':esc(v)}
    return '<tr><td>'+f('name',x.name,'text')+'</td><td>'+f('supplier',x.supplier,'text')+'</td><td>'+f('qty',x.qty||'','number')+'</td><td>'+f('vol',x.vol||'','number')+'</td><td id="ornv_'+n+'">'+m3((+x.qty||0)*(+x.vol||0))+'</td>'+(ed?'<td><button class="cbtn sm" data-odel="'+n+'">Прибрати</button></td>':'')+'</tr>'}).join('')+'</table></div>':'';
  return h+(ed?'<div style="margin-top:10px"><button class="cbtn" data-oadd>+ Новинка</button></div>':'')}
function pageOrder(){myaLoad();if(!MYA)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  if(!myaHas('order'))return ('<div class="card"><h3>Немає доступу до замовлення товару</h3><div class="mut">Доступ до дій '+CFG.who.access+'.</div></div>');
  orLoad();if(ORerr&&!OR)return '<div class="card"><div class="mut">Не вдалося відкрити замовлення: '+esc(ORerr)+'</div></div>';if(!OR)return '<div class="card"><div class="mut">Завантаження…</div></div>';
  var o=OR.order,ed=orEd(),os=OR.orders||[];
  var bas='<div class="mtop orbs"><span class="navl">Продажі рахуємо за</span><div class="seg">'+orBases().map(function(b){return '<button data-obasis="'+b+'" class="'+(ORbasis===b?'on':'')+'"'+tipAttr('Базис '+b+' днів',[],orBasTip(b))+'>'+b+' днів</button>'}).join('')+'</div></div>';
  var ld=OR.last_download&&OR.last_download.at?dtm(OR.last_download.at)+(OR.last_download.who?' · '+esc(OR.last_download.who):'')+(OR.last_download.basis?' · базис '+esc(String(OR.last_download.basis))+' днів':''):'';
  var pick=os.length>1||(os.length&&OR.level==='працює')?dd('Замовлення',o?o.code+' · '+o.status:'нове',os.map(function(x){return {t:x.code+' · '+x.status,on:o&&x.order_id===o.order_id,set:'oid='+x.order_id}}).concat(OR.level==='працює'?[{t:'+ Нове замовлення',on:!o,set:'oid=new'}]:[])):'';
  var tp=pick+(o&&o.status!=='чернетка'?'<span class="pill '+(o.status==='передано'?'up':'na')+'">'+esc(o.status)+'</span>':'')+(ed?'':'<span class="pill na">лише перегляд</span>');
  var top=(tp?'<div class="mtop">'+tp+'</div>':'')+
    (ORauto&&!ORdirty?'<div class="note" style="margin:0 0 12px">Кількості розраховані платформою за продажами. Поправте, де потрібно, і збережіть.</div>':'')+
    (ORremote?'<div class="warn">Це замовлення щойно змінено ('+esc(ORremote)+'), поки у вас є незбережені зміни. Можна <button type="button" class="simlnk" data-orel="1">показати нову версію</button> (ваші незбережені зміни зникнуть) або зберегти свої.</div>':'');
  var h=top+'<div class="row orrow"><div class="card orc" id="orC">'+orCont()+'</div><div class="card"><h3>По постачальниках</h3><div class="desc"></div><div id="orS">'+orSup()+'</div></div></div>';
  h+='<div style="height:16px"></div>'+card('Товари','Підказка — скільки радить замовити платформа: потреба на '+nf((OR.settings||{}).cover_months||5,0)+' міс. за темпом продажу мінус залишок і те, що в дорозі.'+(ed?' Натисніть на товар, щоб змінити кількість і побачити подробиці.':''),bas+orTable(),'');
  if(ORnv.length)h+='<div style="height:16px"></div>'+card('Новинки','Входять у той самий контейнер і в підсумок по постачальниках',orNew());
  if(ed||ORnote)h+='<div style="height:16px"></div>'+card('Примітка','',ed?'<textarea class="ornote" data-onote rows="2" maxlength="2000" placeholder="Що важливо знати про це замовлення">'+esc(ORnote)+'</textarea>':'<div>'+esc(ORnote)+'</div>');
  if(ed)h+='<div class="cbsv orsv">'+(ORconf?'<span class="orwarn">Після передачі постачальникам замовлення не можна буде змінити.</span><button class="cbb" data-osave="передано">Так, передати</button><button class="cbtn" data-oconf="0">Скасувати</button>':
      '<button class="cbb" data-osave="'+(o?esc(o.status):'чернетка')+'">Зберегти'+(o&&o.status!=='чернетка'?'':' чернетку')+'</button>'+(o&&o.status==='погоджено'?'':'<button class="cbtn" data-osave="погоджено">Погоджено</button>'))+
    '<span class="mut" id="orst">'+esc(ORsaving?'Зберігаю…':ORmsg||(ORdirty?'Є незбережені зміни':''))+'</span></div>';
  h+='<div class="card orfin"><h3>Що далі з замовленням</h3><div class="orfl">'+
    '<div class="orfi"><button class="cbtn" data-odl="1">Завантажити файл Excel</button><span class="mut">Файл для постачальників англійською: товари, штуки, коробки, об’єм. Замовлення при цьому не змінюється.'+(ld?' Останній раз: '+ld+'.':'')+'</span></div>'+
    (ed?'<div class="orfi"><button class="cbtn" data-oreset="1">Повернути розрахунок платформи</button><span class="mut">Стирає всі ваші правки кількостей і знову ставить підказки платформи. Перед цим буде запит на підтвердження.</span></div>':'')+
    (ed&&window.__tabloOrderSave?'<div class="orfi"><button class="cbtn" data-ofin="1">Закрити й почати нове</button><span class="mut">Коли замовлення передано постачальникам: воно зберігається як передане й більше не змінюється, а на екрані починається наступне. Буде запит на підтвердження.</span></div>':'')+
    '</div>'+(o&&o.updated_at?'<div class="mut" style="margin-top:12px;font-size:13px">'+esc(o.code||'')+' · змінено '+dtm(o.updated_at)+(o.updated_by?' · '+esc(o.updated_by):'')+'</div>':'')+'</div>';
  return h}
function orRefresh(){var c=document.getElementById('orC'),s=document.getElementById('orS');if(c){var a=document.activeElement,isR=a&&a.hasAttribute&&a.hasAttribute('data-ores');if(!isR)c.innerHTML=orCont();else{var t=c.cloneNode(false);t.innerHTML=orCont();c.querySelector('.orbar').outerHTML=t.querySelector('.orbar').outerHTML;c.querySelector('.orks').querySelectorAll('.ork').forEach(function(el,i){if(!el.querySelector('[data-ores]'))el.innerHTML=t.querySelector('.orks').children[i].innerHTML});var kh=c.querySelector('.orkh');if(kh)kh.outerHTML=t.querySelector('.orkh').outerHTML}}
  if(s)s.innerHTML=orSup();var st=document.getElementById('orst');if(st)st.textContent=ORdirty?'Є незбережені зміни':''}
function orRowUpd(sku){var i=orItems().filter(function(x){return x.sku===sku})[0];if(!i)return;var c=orRowCells(i),k=sku;
  var v=document.getElementById('orv_'+k),m=document.getElementById('orm_'+k),w=document.getElementById('orw_'+k),r=document.getElementById('or_'+k);
  if(v)v.textContent=c.v;if(m)m.textContent=c.m;if(w)w.textContent=c.w;if(r)r.classList.toggle('orw',!!c.w);
  var y=document.getElementById('ory_'+k);if(y){var q=+ORq[k]||0;y.classList.toggle('on',q>0);y.classList.toggle('need',!!c.w);y.placeholder=c.w?'Чому стільки? Бажано пояснити':'Чому (необов’язково)'}}
document.addEventListener('input',function(e){var x=e.target;if(!x||!x.getAttribute||!OR)return;
  if(x.hasAttribute('data-oq')){var k=x.getAttribute('data-oq'),v=Math.max(0,Math.round(+x.value||0));ORq[k]=v;ORdirty=1;ORmsg='';orRowUpd(k);orRefresh();return}
  if(x.hasAttribute('data-ores')){ORres=Math.max(0,+x.value||0);ORdirty=1;orRefresh();return}
  if(x.hasAttribute('data-onote')){ORnote=x.value;ORdirty=1;return}
  if(x.hasAttribute('data-oln')){ORln[x.getAttribute('data-oln')]=x.value;ORdirty=1;ORmsg='';return}
  if(x.hasAttribute('data-oall')){ORall=x.checked?1:0;render();return}
  if(x.hasAttribute('data-onv')){var p=x.getAttribute('data-onv').split('|'),it=ORnv[+p[0]];if(!it)return;it[p[1]]=(p[1]==='qty'||p[1]==='vol')?Math.max(0,+x.value||0):x.value;ORdirty=1;var c=document.getElementById('ornv_'+p[0]);if(c)c.textContent=m3((+it.qty||0)*(+it.vol||0));orRefresh()}});
function orPayload(status){var o=OR.order,L=[];orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q>0){var ln={sku:i.sku,qty:q},nt=String(ORln[i.sku]||'').trim();if(nt)ln.note=nt;L.push(ln)}});
  ORnv.forEach(function(x){if((+x.qty||0)>0&&String(x.name||'').trim())L.push({line_kind:'новинка',item_name:String(x.name).trim(),supplier:String(x.supplier||'').trim(),qty:+x.qty,unit_volume_m3:+x.vol||0,note:x.note||''})});
  var p={status:status,note:ORnote||'',lines:L};if(o&&o.order_id)p.order_id=o.order_id;return p}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ohint],[data-oadd],[data-odel],[data-osave],[data-oconf]');if(!t||!OR)return;
  if(t.hasAttribute('data-ohint')){var k=t.getAttribute('data-ohint'),i=orItems().filter(function(x){return x.sku===k})[0];if(!i)return;ORq[k]=orHint(i);ORdirty=1;var f=document.querySelector('input[data-oq="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');if(f)f.value=ORq[k];orRowUpd(k);orRefresh();return}
  if(t.hasAttribute('data-oadd')){ORnv.push({name:'',supplier:'',qty:0,vol:0});ORdirty=1;render();return}
  if(t.hasAttribute('data-odel')){ORnv.splice(+t.getAttribute('data-odel'),1);ORdirty=1;render();return}
  if(t.hasAttribute('data-oconf')){ORconf=t.getAttribute('data-oconf')==='1'?1:0;render();return}
  if(t.hasAttribute('data-osave')&&window.__tabloOrderSave&&!ORsaving){var stt=t.getAttribute('data-osave');ORsaving=1;ORconf=0;render();
    window.__tabloOrderSave(orPayload(stt)).then(function(r){ORsaving=0;var b=Object.assign({},OR,{order:r&&r.order||OR.order});if(r&&r.order){var os=(OR.orders||[]).filter(function(x){return x.order_id!==r.order.order_id});os.unshift({order_id:r.order.order_id,code:r.order.code,status:r.order.status,updated_at:r.order.updated_at});b.orders=os;if(r.order.status==='передано')b.can_edit=false}
      orSet(b);var d=new Date();ORmsg='Збережено о '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);render()})
      .catch(function(x){ORsaving=0;ORmsg='Не вдалося зберегти: '+((x&&x.message)||'помилка');render()})}});
/* «Оновити», автооновлення (чернетку може змінити Claude, поки сторінка відкрита) і «Очистити й почати нове» (18.12) */
var ORremote='';
function orCurId(){return OR&&OR.order&&OR.order.order_id||null}
function orStamp(b){var o=b&&b.order;return o?o.order_id+'|'+(o.updated_at||'')+'|'+(o.status||''):'new|'+((b&&b.orders||[])[0]||{}).order_id}
function orPoll(){if(S.tab!=='order'||S.card||!OR||ORbusy||ORsaving||document.hidden||!window.__tabloOrderLoad)return;var id=orCurId(),was=orStamp(OR);
  window.__tabloOrderLoad(id).then(function(b){if(!OR||ORbusy||ORsaving||orCurId()!==id||orStamp(OR)!==was||orStamp(b)===was)return;var who=(b.order&&b.order.updated_by)||'хтось інший';
    if(ORdirty){ORremote=who;render();return}
    var a=document.activeElement;if(a&&a.matches&&a.matches('input[data-oq],input[data-oln],input[data-onv],textarea[data-onote],input[data-ores]')){ORremote=who;render();return}
    orSet(b);ORremote='';ORmsg='Оновлено: зміни від '+who;render()}).catch(function(){})}
setInterval(orPoll,45000);document.addEventListener('visibilitychange',function(){if(!document.hidden)orPoll()});
/* Ігор 19.12: «Скинути правки» повертає розрахунок платформи; «Завершити й почати нове» з вікном підтвердження; файл замовлення формується на льоту */
function orAsk(title,text,chk,btn,fn){var d=document.createElement('div');d.className='ormd';d.innerHTML='<div class="ormb" role="dialog" aria-modal="true"><h3></h3><p></p>'+(chk?'<label><input type="checkbox"> <span></span></label>':'')+'<div class="ormf"><button type="button" class="cbtn" data-x="0">Скасувати</button><button type="button" class="cbb" data-x="1"'+(chk?' disabled':'')+'></button></div></div>';
  d.querySelector('h3').textContent=title;d.querySelector('p').textContent=text;if(chk)d.querySelector('label span').textContent=chk;var ok=d.querySelector('[data-x="1"]');ok.textContent=btn;
  d.addEventListener('change',function(){ok.disabled=!d.querySelector('input').checked});
  d.addEventListener('click',function(e){var x=e.target.closest('[data-x]');if(!x&&e.target!==d)return;document.body.removeChild(d);if(x&&x.getAttribute('data-x')==='1')fn()});document.body.appendChild(d);d.querySelector('[data-x="0"]').focus()}
function orCrc(u){var c,t=orCrc.t;if(!t){t=orCrc.t=[];for(var n=0;n<256;n++){c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function orZip(files){var enc=new TextEncoder(),parts=[],cen=[],off=0;function le(n,b){var a=[];for(var i=0;i<b;i++)a.push((n>>>(8*i))&255);return a}
  files.forEach(function(f){var nm=enc.encode(f[0]),dt=enc.encode(f[1]),crc=orCrc(dt),hd=[].concat([80,75,3,4],le(20,2),le(0x800,2),le(0,2),le(0,2),le(33,2),le(crc,4),le(dt.length,4),le(dt.length,4),le(nm.length,2),le(0,2));
    parts.push(new Uint8Array(hd),nm,dt);cen.push(new Uint8Array([].concat([80,75,1,2],le(20,2),le(20,2),le(0x800,2),le(0,2),le(0,2),le(33,2),le(crc,4),le(dt.length,4),le(dt.length,4),le(nm.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(off,4))),nm);off+=hd.length+nm.length+dt.length});
  var cs=0;cen.forEach(function(x){cs+=x.length});parts=parts.concat(cen);parts.push(new Uint8Array([].concat([80,75,5,6],le(0,2),le(0,2),le(files.length,2),le(files.length,2),le(cs,4),le(off,4),le(0,2))));
  return new Blob(parts,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function orXlsx(rows){var x=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')};
  var sh='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="24" customWidth="1"/><col min="2" max="2" width="16" customWidth="1"/><col min="3" max="3" width="48" customWidth="1"/><col min="4" max="8" width="15" customWidth="1"/><col min="9" max="9" width="40" customWidth="1"/></cols><sheetData>'+
    rows.map(function(r){return '<row>'+r.map(function(v){return typeof v==='number'&&isFinite(v)?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+x(v)+'</t></is></c>'}).join('')+'</row>'}).join('')+'</sheetData></worksheet>';
  return orZip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Order" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml',sh]])}
function orRowsOut(){var R=[['Supplier','SKU','Item','Qty, pcs','Pcs per carton','Cartons','Unit volume, m3','Total volume, m3','Note']],L=[];
  orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q<=0)return;var pc=+i.pcs_per_carton||0,uv=+i.unit_volume_m3||0;L.push([i.supplier||'',i.sku,i.name_en||i.name||i.sku,q,pc||'',pc?Math.ceil(q/pc):'',uv,Math.round(q*uv*1000)/1000,ORln[i.sku]||''])});
  ORnv.forEach(function(n){if(n.qty>0)L.push([n.supplier||'','',n.name||'',n.qty,'','',n.vol||0,Math.round(n.qty*(n.vol||0)*1000)/1000,n.note||''])});
  L.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:b[7]-a[7]});return R.concat(L)}
window.__tabloOrderRowsOut=orRowsOut;
function orDownload(){var rows=orRowsOut();if(rows.length<2){ORmsg='У замовленні ще немає товарів.';render();return}var o=OR.order,d=new Date(),z=function(n){return (n<10?'0':'')+n},nm='zamovlennia-'+(o&&o.code?String(o.code).replace(/[^0-9A-Za-zА-Яа-яІіЇїЄєҐґ_-]+/g,'-')+'-':'')+d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'.xlsx';
  var a=document.createElement('a');a.href=URL.createObjectURL(orXlsx(rows));a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);document.body.removeChild(a)},500);
  if(window.__tabloOrderDownloaded){var c=orCalc(),L=[];orItems().forEach(function(i){var q=+ORq[i.sku]||0;if(q>0)L.push({sku:i.sku,qty:q})});var pl={basis:+ORbasis,lines:L,totals:{positions:L.length,units:c.units,goods_m3:Math.round(c.g*1000)/1000}};if(o&&o.order_id)pl.order_id=o.order_id;
    window.__tabloOrderDownloaded(pl).then(function(r){if(r&&r.last_download&&OR){OR.last_download=r.last_download;render()}}).catch(function(){})}}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-odl],[data-oreset],[data-obasis],[data-ofin]');if(!t||!OR)return;
  if(t.hasAttribute('data-odl')){orDownload();return}
  if(t.hasAttribute('data-obasis')){var nb=t.getAttribute('data-obasis');if(nb===ORbasis)return;ORbasis=nb;if(ORauto&&!ORdirty)orFill();render();return}
  if(t.hasAttribute('data-ofin')){if(ORsaving||ORbusy)return;
    orAsk('Завершити це замовлення й почати нове?','Замовлення буде позначено як передане постачальникам, змінити його вже не можна. Замовлене врахується в наступному розрахунку, і екран покаже новий розрахунок платформи.','Так, із цим замовленням закінчено, переходжу до нового','Завершити й почати нове',function(){
      ORsaving=1;ORmsg='';render();window.__tabloOrderSave(orPayload('передано')).then(function(){ORsaving=0;OR=null;S.oid=null;ORmsg='Замовлення завершено. Нижче новий розрахунок платформи.';orLoad(null,true);render()})
        .catch(function(x){ORsaving=0;ORmsg='Не вдалося завершити: '+((x&&x.message)||'помилка');render()})});return}
  var has=!!(OR.order&&OR.order.order_id);
  orAsk('Скинути правки?','Кількості повернуться до розрахунку платформи. Ваші правки й пояснення до рядків зникнуть.','','Скинути',function(){
    if(!has||!window.__tabloOrderClear){orFill();ORdirty=0;ORauto=1;ORmsg='Правки скинуто.';render();return}
    ORbusy=1;ORmsg='';render();window.__tabloOrderClear().then(function(r){ORbusy=0;ORremote='';if(r&&r.settings){orSet(Object.assign({},r,{order:null,can_edit:(r.level||OR.level)==='працює'}));ORmsg='Правки скинуто.';render()}else{OR=null;ORmsg='Правки скинуто.';orLoad(null,true);render()}})
      .catch(function(x){ORbusy=0;ORmsg='Не вдалося скинути: '+((x&&x.message)||'помилка');render()})})});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-orel],[data-oclear]');if(!t||!OR)return;
  if(t.hasAttribute('data-orel')){if(ORdirty&&!window.confirm('Є незбережені зміни. Оновити без збереження?'))return;var id=orCurId();ORremote='';ORmsg='';orLoad(id,true);render();return}
  if(ORsaving||ORbusy||!window.__tabloOrderClear)return;
  orAsk('Завершити це замовлення й почати нове?','Усі чернетки й попередні замовлення на платформі буде видалено назавжди. Залишиться тільки останнє передане постачальникам замовлення. Повернути видалене не можна.','Так, із цим замовленням закінчено, переходжу до нового','Завершити й почати нове',function(){
  ORbusy=1;ORmsg='';render();
  window.__tabloOrderClear().then(function(r){ORbusy=0;ORremote='';if(r&&r.settings){orSet(Object.assign({},r,{order:null,can_edit:(r.level||OR.level)==='працює'}));ORmsg='Почато нове замовлення'+(r.deleted?': видалено попередніх '+num(r.deleted):'')+'.';render()}else{var m='Очищено'+(r&&r.deleted?': видалено замовлень '+num(r.deleted):'')+'.';OR=null;ORmsg=m;orLoad(null,true);render()}})
    .catch(function(x){ORbusy=0;ORmsg='Не вдалося очистити: '+((x&&x.message)||'помилка');render()})})});
/* вибір замовлення: S.oid не тримаємо в адресі, лише в пам'яті */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-set^="oid="]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();var v=t.getAttribute('data-set').slice(4);
  if(ORdirty&&!window.confirm('Є незбережені зміни. Перейти без збереження?'))return;
  if(v==='new'){var b=Object.assign({},OR,{order:null,can_edit:OR.level==='працює'});orSet(b);render()}else{OR=null;orLoad(+v,true);render()}},true);
/* кнопка «за місцем» на «Замовлення зараз» */
