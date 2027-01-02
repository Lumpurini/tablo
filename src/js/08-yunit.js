/* Юніт-економіка: заробіток з продажу (tablo_unit_economy) */
var UE=null,UEbusy=0,UEerr=0;
function ueLoad(){chLoad();if(UE||UEbusy||!window.__tabloUnit)return;UEbusy=1;window.__tabloUnit().then(function(b){UE=noMag(b);UEbusy=0;render()}).catch(function(){UEbusy=0;UEerr=1;render()})}
function ueMonths(p){if(p==='q3')return shownM();if(p==='y'){var o=[];(UE.rows||[]).forEach(function(x){var m=x.month.slice(0,7);if(o.indexOf(m)<0&&m<curM())o.push(m)});return o.sort()}return [p]}
function ueIn(ms){return function(x){return ms.indexOf(String(x.month).slice(0,7))>=0}}
function ueAdd(o,x,keys){keys.forEach(function(k){o[k]=(o[k]||0)+(+x[k]||0)})}
var UEK=['orders','units','sale_net_pln','cost_pln','commission_pln','promo_pln','delivery_pln','delivery_paid_pln','cod_fee_pln','handling_pln','payment_fee_pln','earn_pln','sale_net_full_pln','earn_full_pln','units_full','delivery_est_pln','handling_est_pln','cost_missing_units','commission_missing_units','delivery_missing_units','returned_units','returned_net_pln','earn_before_returns_pln','return_adjust_pln','return_adjust_est_pln','ads_pln','earn_after_ads_pln'];
function ueAgg(arr,ms,key){var by={};arr.filter(ueIn(ms)).forEach(function(x){var k=key?x[key]:'all',o=by[k]||(by[k]={k:k,name:x.channel_name||x.product_name||k});ueAdd(o,x,UEK)});return by}
function ue100(o){return o&&o.sale_net_full_pln>0?100*o.earn_full_pln/o.sale_net_full_pln:null}
function zl100(v){return v==null?'—':nf(v,1)+(' '+CUR)}
function ueCh(c){return CH_COLOR[c]||'var(--q41)'}
function ueLines(cats,ser,o){o=o||{};var W=o.w||640,H=o.h||260,L=60,R=40,T=16,B=34,n=cats.length;
  var vals=[];ser.forEach(function(s){s.values.forEach(function(v){if(v!=null)vals.push(v)})});var mx=Math.max.apply(null,vals.concat([1])),mn=Math.min.apply(null,vals.concat([0]));
  var ticks=axis(mx*1.08,mn),top=Math.max(mx*1.08,ticks[ticks.length-1]),bot=Math.min(mn,ticks[0]);
  var x=function(i){return n>1?L+(W-L-R)*(i/(n-1)):L+(W-L-R)/2},y=function(v){return T+(H-T-B)*(1-(v-bot)/(top-bot))},g='';
  ticks.forEach(function(t){g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t)+'" y2="'+y(t)+'"/><text x="'+(L-8)+'" y="'+(y(t)+5)+'" text-anchor="end">'+short(t)+'</text>'});
  cats.forEach(function(c,i){g+='<text x="'+x(i)+'" y="'+(H-9)+'" text-anchor="middle">'+esc(c)+'</text>'});
  ser.forEach(function(s){var d='',pen=false;s.values.forEach(function(v,i){if(v==null){pen=false;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=true});
    g+='<path d="'+d+'" fill="none" stroke="'+s.color+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    s.values.forEach(function(v,i){if(v!=null)g+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="5" fill="'+s.color+'" stroke="var(--panel)" stroke-width="2"/>';
      var so=s.out&&s.out[i];if(so&&so.big){var yy=H-B-6-ser.indexOf(s)*9;g+='<circle cx="'+x(i)+'" cy="'+yy+'" r="4" fill="var(--panel)" stroke="'+s.color+'" stroke-width="2"/>'}})});
  cats.forEach(function(c,i){var w=(W-L-R)/Math.max(1,n-1);g+='<rect class="hit"'+tipAttr(c,ser.map(function(s){var so=s.out&&s.out[i];return [s.name,so&&so.big?'немає на складі '+so.d+' з '+so.k+' дн.':(s.values[i]==null?'не продавався':money(s.values[i])+(so&&so.d?' · без залишку '+so.d+' дн.':'')),s.color]}))+' x="'+(x(i)-w/2)+'" y="'+T+'" width="'+w+'" height="'+(H-T-B)+'" fill="transparent"/>'});
  return '<svg viewBox="0 0 '+W+' '+H+'">'+g+'</svg>'+legend(ser)}
var AL=null,ALbusy=0,ALerr=0;
function alLoad(){if(AL||ALbusy||!window.__tabloAlerts)return;ALbusy=1;window.__tabloAlerts().then(function(b){AL=noMag(b);ALbusy=0;render()}).catch(function(){ALbusy=0;ALerr=1;render()})}
var ALW={red:['Горить','down'],yellow:['Увага','wa'],green:['Спокійно','up']};
function dm(d){return d?d.slice(8,10)+'.'+d.slice(5,7):'—'}
function alWin(c){return c.window.from===c.window.to?dm(c.window.to):dm(c.window.from)+'–'+dm(c.window.to)}
function alSorted(){var rank={red:0,yellow:1,green:2};return (AL&&AL.channels||[]).slice().sort(function(a,b){return (rank[a.color]-rank[b.color])||(b.totals.burned_pln-a.totals.burned_pln)})}
function alNote(){if(!AL)return '';var C=alSorted();if(!C.length)return '';return 'У кожного каналу своє вікно: '+C.map(function(c){return c.channel+' '+alWin(c)}).join(', ')+'. Цифри різних каналів не складаємо, пороги поки гіпотези.'}
function alTile(c){var t=c.totals,w=ALW[c.color]||['','na'],mx=Math.max(t.spend_pln||0,t.sales_pln||0)||1;
  function bar(l,v,col){return '<div class="kb"><div class="kbh"><span class="kbl">'+l+'</span><b>'+zl(v)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(v||0)/mx*100).toFixed(1)+'%;background:'+col+'"></i></span></div>'}
  var k=c.platform==='allegro'?'реклама '+(t.ad_share_pct==null?'—':nf(t.ad_share_pct,1)+' %')+' продажів':'ROAS '+(t.roas==null?'—':nf(t.roas,2)),b=c.budget;
  return '<div class="card rk"><div class="kl">'+esc(c.channel)+': спалено без продажів <span class="pill '+w[1]+'">'+w[0]+'</span></div><div class="kv">'+zl(t.burned_pln)+' <span class="pill na">'+nf(t.burned_pct||0,0)+' % витрат</span></div>'+
    '<div class="kbs">'+bar('Витрачено',t.spend_pln,'var(--c-prev)')+bar('Повернулось продажами',t.sales_pln,'var(--q37)')+'</div>'+
    '<div class="ks">'+alWin(c)+' · '+k+(b?' · бюджет '+mName(b.month.slice(0,7))+' '+nf(b.spend_pct,1)+' % з '+nf(b.limit_pct,0)+' %':'')+'</div></div>'}
function alRows(L,good,th,allegro){if(!L.length)return '<div class="mut">'+(good?'У цьому вікні таких немає.':'Тривог немає.')+'</div>';
  var mx=Math.max.apply(null,L.map(function(x){return good?(+x.sales_pln||0):(+x.spend_pln||0)}).concat([1]));
  return '<div class="socp">'+L.map(function(x){var isAd=x.level==='оголошення',nm=isAd?(x.creative_code?x.creative_code+' · ':'')+(pnT(x.sku,x.product)||'товар не вказано'):(x.product||x.name);
    var k3=isAd?'ROAS '+(x.roas==null?'—':nf(x.roas,1)):'реклама '+(x.ad_share_pct==null?'—':nf(x.ad_share_pct,0)+' %');
    var col=good?'var(--q37)':(x.type==='без продажів'?'var(--q10)':'var(--q24)'),v=good?+x.sales_pln||0:+x.spend_pln||0;
    var val=good?zl(x.sales_pln)+' <span class="mut" style="font-weight:400">· витрачено '+zl(x.spend_pln)+' · '+k3+'</span>':zl(x.spend_pln)+' <span class="mut" style="font-weight:400">· '+(x.type==='без продажів'?'без продажів':'продажі '+zl(x.sales_pln)+' · '+k3)+'</span>';
    var tag=x.status&&x.status!=='ACTIVE'?' <span class="mut">(на паузі)</span>':'';
    return '<div class="kb"'+tipAttr(nm,[['Витрачено',zl(x.spend_pln),col],['Продажі',zl(x.sales_pln),'var(--q37)'],[isAd?'ROAS':'Частка реклами',isAd?(x.roas==null?'—':nf(x.roas,1)):(x.ad_share_pct==null?'—':nf(x.ad_share_pct,1)+' %'),'']],(isAd?'':'Пропозиція '+(x.offer||'')+' · ')+(x.name||''))+'><div class="kbh"><span class="kbl">'+esc(nm)+tag+'</span><b>'+val+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,v/mx*100).toFixed(1)+'%;background:'+col+'"></i></span>'+(x.cabinet_hint?'<div class="cbh">'+esc(cap(x.cabinet_hint))+'</div>':'')+'</div>'}).join('')+'</div>'}
function pageAlerts(){alLoad();if(!AL)return '<div class="card"><div class="mut">'+(ALerr?'Не вдалося отримати дані. Оновіть сторінку за хвилину.':'Завантаження даних…')+'</div></div>';
  var C=alSorted();if(!C.length)return '<div class="card"><div class="mut">Немає каналів з даними про рекламу.</div></div>';
  var sel=C.filter(function(c){return c.platform===S.alc})[0]||C[0],th=sel.thresholds||{},al=sel.platform==='allegro',lv=al?'пропозиції':'оголошення';
  var h='<div class="grid rks">'+C.map(alTile).join('')+'</div>';
  h+='<div class="mtop"><div class="seg segm">'+C.map(function(c){return '<button data-set="alc='+c.platform+'" class="'+(c===sel?'on':'')+'">'+esc(c.channel)+'</button>'}).join('')+'</div></div>';
  var rule=al?'«Без продажів» — витрачено від '+nf(th.no_sales_spend_pln,0)+(' '+CUR+' за тиждень і жодного продажу. «Дорогий продаж» — реклама понад ')+nf(th.alert_ad_share_pct,0)+' % продажів пропозиції.':'«Без продажів» — витрачено від '+nf(th.no_sales_spend_pln,0)+(' '+CUR+' за 7 днів і жодного продажу. «Дорогий продаж» — ROAS нижче ')+nf(th.alert_roas_below,0)+'.';
  h+='<div class="row">'+card('Де горить: '+esc(sel.channel),'Спершу '+lv+' без продажів, далі за витратами · '+alWin(sel),alRows(sel.alerts||[],false,th,al),rule+' Наведіть на рядок, щоб побачити назву.')+
    card('Де працює добре: '+esc(sel.channel),(al?'Реклама до '+nf(th.good_ad_share_pct,0)+' % продажів пропозиції':'ROAS від '+nf(th.good_roas_from,0))+' · '+alWin(sel),alRows(sel.good||[],true,th,al))+'</div>';
  return h}
function pageUnit(){ueLoad();var okP=shownM().concat([curM(),'q3','y']);if(okP.indexOf(S.ue)<0)S.ue=closed().slice(-1)[0]||'q3';var p=S.ue,h=periodSeg('ue',p,null,true);
  if(!UE)return h+'<div class="card"><div class="mut">'+(UEerr?'Не вдалося отримати дані. Оновіть сторінку за хвилину.':'Завантаження даних…')+'</div></div>';
  var ms=ueMonths(p),pm=p==='q3'?shownM().map(function(m){return addM(m,-3)}):p==='y'?null:[prevOf(p)],L={an:isP(p)?(p==='q3'?'3 місяці':'Рік'):cap(mName(p)),bn:p==='q3'?'Попередні':p==='y'?'':cap(mName(prevOf(p)))};
  var CH=UE.channels||[],RW=UE.rows||[],ca=ueAgg(CH,ms,'channel'),tot=ueAgg(CH,ms).all||{},ptot=pm?ueAgg(CH,pm).all:null;
  var dpT=(ueAgg(RW,ms).all||{}).delivery_paid_pln||0,a100=ue100(tot),b100=ptot?ue100(ptot):null,cover=tot.sale_net_pln?tot.sale_net_full_pln/tot.sale_net_pln:0;
  var aAd=tot.sale_net_pln?a100-100*(tot.ads_pln||0)/tot.sale_net_pln:null,bAd=ptot&&ptot.sale_net_pln&&b100!=null?b100-100*(ptot.ads_pln||0)/ptot.sale_net_pln:null;
  h+='<div class="grid rks">'+ringKpi({l:('Зі 100 '+CUR+' продажу лишається'),a:a100,b:b100,fmt:zl100,col:'var(--q37)',an:L.an,bn:L.bn,sub:'до реклами; пораховано за '+pct(cover)+' продажу, де відомі всі витрати'})+
    ringKpi({l:'Після реклами',a:aAd,b:bAd,fmt:zl100,col:'var(--q40)',an:L.an,bn:L.bn,sub:'реклама '+zl(tot.ads_pln||0)+' за період'})+
    ringKpi({l:'Заробіток з продажу',a:tot.earn_pln,b:ptot&&p!==curM()?ptot.earn_pln:null,fmt:zl,col:'var(--q2)',an:L.an,bn:L.bn,sub:'продаж '+zl(tot.sale_net_pln)+' без ПДВ'+(dpT>0?' + доставка від покупців <span style="white-space:nowrap">'+zl(dpT)+'</span>':'')})+'</div>';
  // канали: до і після реклами
  var cl=Object.keys(ca).map(function(k){return ca[k]}).sort(function(a,b){return b.sale_net_pln-a.sale_net_pln}),mx=Math.max.apply(null,cl.map(function(c){return ue100(c)||0}).concat([1]));
  var chb='<div class="socp">'+cl.map(function(c){var v=ue100(c),va=v==null?null:v-100*(c.ads_pln||0)/c.sale_net_pln,col=ueCh(c.name);
    function bar(lab,val,o){return '<div class="kb"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+zl100(val)+'</b></div><span class="kbt">'+(val==null?'':'<i style="width:'+Math.max(1.5,Math.max(0,val)/mx*100).toFixed(1)+'%;background:'+col+';opacity:'+o+'"></i>')+'</span></div>'}
    return '<div style="display:grid;gap:8px"><div style="font-weight:700">'+esc(c.name)+' <span class="mut" style="font-weight:400">· продаж '+zl(c.sale_net_pln)+(c.sale_net_full_pln<c.sale_net_pln*0.98?' · пораховано за '+pct(c.sale_net_full_pln/c.sale_net_pln):'')+'</span></div>'+bar('До реклами',v,1)+bar('Після реклами',va,.55)+'</div>'}).join('<div style="height:6px"></div>')+'</div>';
  // куди йдуть 100 zł (лише повні рядки)
  var full={};RW.filter(ueIn(ms)).forEach(function(x){if(!(+x.units_full>=+x.units)||!(+x.units>0))return;var o=full[x.channel_name]||(full[x.channel_name]={});ueAdd(o,x,UEK);o.del_net=(o.delivery_pln||0)-(o.delivery_paid_pln||0);o.ret_net=-(o.return_adjust_pln||0)});
  var fk=cl.map(function(c){return c.name}).filter(function(n){return full[n]&&full[n].sale_net_pln>0});
  var parts=[['Собівартість','cost_pln','var(--q41)'],['Комісія','commission_pln','var(--q24)'],['Промо','promo_pln','var(--q38)'],['Доставка за наш рахунок','del_net','var(--q10)'],['Обробка на складі','handling_pln','var(--q4)'],['Комісія оплати','payment_fee_pln','var(--q40)'],['Повернення','ret_net','var(--q42)'],['Лишається','earn_pln','var(--q37)']];
  var wf=fk.length?'<div class="u100">'+fk.map(function(n){var o=full[n],V=parts.map(function(pp){return 100*(+o[pp[1]]||0)/o.sale_net_pln});return '<div class="u1"><div class="u1h"><b>'+esc(n)+'</b><span class="mut">продаж '+zl(o.sale_net_pln)+'</span></div><div class="u1b">'+parts.map(function(pp,i){return V[i]>0?'<i style="width:'+V[i].toFixed(2)+'%;background:'+pp[2]+'"></i>':''}).join('')+'</div><div class="u1l">'+parts.map(function(pp,i){return Math.abs(V[i])<.05?'':'<span><i style="background:'+pp[2]+'"></i>'+pp[0]+'<b>'+nf(V[i],1)+(' '+CUR+'</b></span>')}).join('')+'</div></div>'}).join('')+'</div>':'<div class="mut">Немає замовлень, де відомі всі витрати.</div>';
  h+='<div class="row">'+card(('Скільки лишається зі 100 '+CUR+' продажу, по каналах'),'До і після реклами каналу',chb,'Реклама не розкладається по товарах: віднімаємо рекламу каналу за період.')+card(('Куди йдуть 100 '+CUR+' продажу'),'Лише замовлення, де відомі всі витрати',wf,'Доставка за наш рахунок — плата перевізнику мінус доставка, яку оплатив покупець.')+'</div>';
  // хто годує компанію: усі 30 товарів
  var pa=ueAgg(RW,ms,'sku'),cat=D.catalog||[],all=cat.map(function(c){var o=pa[c.sku]||{k:c.sku,earn_pln:0,sale_net_pln:0,units:0};o.nm=pname(c.sku);o.sold=!!pa[c.sku];return o});
  Object.keys(pa).forEach(function(k){if(!cat.some(function(c){return c.sku===k})){var o=pa[k];o.nm=o.name;o.sold=true;all.push(o)}});
  all.sort(function(a,b){return (b.earn_pln||0)-(a.earn_pln||0)});var me=Math.max.apply(null,all.map(function(o){return o.earn_pln||0}).concat([1]));
  var tE=all.reduce(function(t,o){return t+Math.max(0,o.earn_pln||0)},0)||1,cum=0,ZN={A:{c:'var(--q37)',n:0,s:0,t:'70 % заробітку'},B:{c:'var(--q24)',n:0,s:0,t:'наступні 20 %'},C:{c:'var(--c-prev)',n:0,s:0,t:'останні 10 % і без продажів'}};
  all.forEach(function(o){var e=Math.max(0,o.earn_pln||0),sh=cum/tE*100;o.z=(!o.sold||e<=0)?'C':sh<70?'A':sh<90?'B':'C';cum+=e;ZN[o.z].n++;ZN[o.z].s+=e});abcCur(all,RW,p);
  var zs=['A','B','C'].filter(function(z){return ZN[z].n}),R0=70,RW0=26,acc=0,arcs='';
  zs.forEach(function(z){var f=ZN[z].s/tE;if(f<=0)return;var a0=acc*2*Math.PI-Math.PI/2,a1=(acc+Math.min(f,.9999))*2*Math.PI-Math.PI/2;acc+=f;
    var lg=a1-a0>Math.PI?1:0,x0=100+R0*Math.cos(a0),y0=100+R0*Math.sin(a0),x1=100+R0*Math.cos(a1),y1=100+R0*Math.sin(a1);
    arcs+='<path'+tipAttr('Зона '+z,[['Товарів',num(ZN[z].n),ZN[z].c],['Заробіток',zl(ZN[z].s),''],['Частка заробітку',nf(f*100,0)+' %','']])+' d="M'+x0.toFixed(1)+' '+y0.toFixed(1)+'A'+R0+' '+R0+' 0 '+lg+' 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+'" fill="none" stroke="'+ZN[z].c+'" stroke-width="'+RW0+'"/>'});
  var ring='<svg viewBox="0 0 200 200" class="abcr"><circle cx="100" cy="100" r="'+R0+'" fill="none" stroke="var(--panel2)" stroke-width="'+RW0+'"/>'+arcs+'<text x="100" y="96" text-anchor="middle" class="abct">'+zl(tE)+'</text><text x="100" y="116" text-anchor="middle" class="abcu">заробіток</text></svg>';
  var leg='<div class="abcg">'+zs.map(function(z){return '<div class="abci"><span class="abcd" style="background:'+ZN[z].c+'"></span><div><b>Зона '+z+' · '+nf(ZN[z].s/tE*100,0)+' %</b><div class="mut">'+num(ZN[z].n)+' тов. · '+zl(ZN[z].s)+(z==='C'?' · разом із товарами без продажів':'')+'</div></div></div>'}).join('')+'</div>';
  var strip='<div class="abcw">'+ring+leg+'</div>';
  var feed=strip+'<div class="socp">'+['A','B','C'].map(function(z){var L=all.filter(function(o){return o.z===z});if(!L.length)return '';
    return '<div class="abch"><span class="abcd" style="background:'+ZN[z].c+'"></span><b>Зона '+z+'</b> <span class="mut">· '+num(L.length)+' тов. · '+zl(ZN[z].s)+' · '+nf(ZN[z].s/tE*100,0)+' % заробітку</span></div>'+L.map(function(o){var v=ue100(o);return '<div class="kb" data-go="card=p:'+esc(o.k)+'" style="cursor:pointer"><div class="kbh"><span class="kbl">'+pnL(o.k)+abcArr(o)+'</span><b>'+(o.sold?zl(o.earn_pln)+' <span class="mut" style="font-weight:400">· '+num(o.units)+(' шт · зі 100 '+CUR+' ')+zl100(v)+'</span>':'<span class="mut" style="font-weight:400">не продавався</span>')+'</b></div><span class="kbt">'+(o.sold&&o.earn_pln>0?'<i style="width:'+Math.max(1.5,o.earn_pln/me*100).toFixed(1)+'%;background:'+ZN[z].c+'"></i>':'')+'</span></div>'}).join('')}).join('')+'</div>';
  if(S.tab==='abc')return card('Хто годує компанію: ABC-аналіз','Заробіток з продажу кожного товару, '+(p==='q3'?'3 місяці':p==='y'?'рік':p===curM()?'цей місяць':mName(p))+', усі '+num(all.length)+' товарів. Зона A дає 70 % заробітку, B — ще 20 %, C — решту',feed,'Товар на межі зон віднесено до вищої зони. Товари без продажів — у зоні C.');
  // ростуть і падають: 3 закриті місяці
  var m3=shownM(),bym={};RW.forEach(function(x){var m=String(x.month).slice(0,7);if(m3.indexOf(m)<0)return;var o=bym[x.sku]||(bym[x.sku]={sku:x.sku,nm:x.product_name,v:{}});o.v[m]=(o.v[m]||0)+(+x.earn_pln||0)});
  var tr=Object.keys(bym).map(function(k){var o=bym[k];o.d=(o.v[m3[2]]||0)-(o.v[m3[0]]||0);return o});
  var up=tr.filter(function(o){return o.d>0}).sort(function(a,b){return b.d-a.d}).slice(0,3),dn=tr.filter(function(o){return o.d<0}).sort(function(a,b){return a.d-b.d}).slice(0,3);
  var LC=['var(--q37)','var(--q2)','var(--q4)'],LD=['var(--q10)','var(--q24)','var(--q38)'],cats=m3.map(function(m){return cap(mName(m))});
  var SO={};(UE.stock_months||[]).forEach(function(r){SO[r.sku+'|'+String(r.month).slice(0,7)]=r});
  function out(sku,m){var r=SO[sku+'|'+m];if(!r||!(+r.stockout_days>0))return null;return {d:+r.stockout_days,k:+r.days_known,big:+r.stockout_days>=r.days_known/2}}
  function lc(A,C){return A.length?ueLines(cats,A.map(function(o,i){var oo=m3.map(function(m){return out(o.sku,m)});return {name:pinfo(o.sku).big||o.nm,color:C[i],out:oo,values:m3.map(function(m,j){return oo[j]&&oo[j].big||o.v[m]==null?null:o.v[m]})}}),{w:640,h:260}):'<div class="mut">Таких товарів немає.</div>'}
  var NOTE='Обрив лінії з порожнім кружечком унизу — товару не було на складі більшу половину місяця. Обрив без кружечка — товар того місяця не продавався.';
  h+='<div style="height:16px"></div><div class="row">'+card('Ростуть','Три товари, чий заробіток за три місяці зріс найбільше',lc(up,LC),NOTE)+card('Падають','Три товари, чий заробіток упав найбільше',lc(dn,LD),NOTE)+'</div>';
  // довідка
  var t=('<div class="tw"><table><tr><th>Товар</th><th>Штук</th><th>Продаж</th><th>Собівартість</th><th>Витрати</th><th>Заробіток</th><th>Зі 100 '+CUR+'</th></tr>')+all.map(function(o){
      if(!o.sold)return '<tr><td style="white-space:normal;text-align:left">'+pnH(o.k)+'</td><td colspan="6" class="mut">не продавався</td></tr>';
      var est=(o.delivery_est_pln||0)>0,miss=(o.commission_missing_units||0)+(o.delivery_missing_units||0)+(o.cost_missing_units||0)>0,ex=(+o.sale_net_pln||0)-(+o.cost_pln||0)-(+o.earn_pln||0),
        K=[['Продаж без ПДВ',o.sale_net_pln],['Доставка від покупців',o.delivery_paid_pln],['Собівартість',-o.cost_pln],['Комісія каналу',-(o.commission_pln||0)],['Промо',-(o.promo_pln||0)],['Комісія оплати',-(o.payment_fee_pln||0)],['Доставка'+(est?' <span class="pill na">оцінка</span>':''),-(o.delivery_pln||0)],['Обробка на складі',-(o.handling_pln||0)],['Післяплата',-(o.cod_fee_pln||0)],['Повернення',o.return_adjust_pln]].filter(function(k){return Math.abs(+k[1]||0)>=.5});
      var ky=all.some(function(z){return z!==o&&z.nm===o.nm})?o.nm+' · '+o.k:o.nm;PNB[ky]='<div class="card"><h3>Доходи й витрати</h3><table class="pnt"><tbody>'+K.map(function(k){return '<tr><td>'+k[0]+'</td><td class="r">'+(k[1]<0?'−':'')+zl(Math.abs(k[1]))+'</td></tr>'}).join('')+'<tr class="on"><td>Заробіток з продажу</td><td class="r">'+(o.earn_pln<-.5?'−':'')+zl(Math.abs(o.earn_pln))+('</td></tr><tr><td>Зі 100 '+CUR+' продажу лишається</td><td class="r">')+zl100(ue100(o))+'</td></tr></tbody></table>'+(miss?'<div class="note">Для частини продажів комісія чи доставка ще невідомі.</div>':'')+'</div>';
      return '<tr class="fr" data-pn="y:'+esc(ky)+'"><td style="white-space:normal;text-align:left">'+pnH(o.k)+'</td><td>'+num(o.units)+'</td><td>'+zl(o.sale_net_pln)+'</td><td>'+zl(o.cost_pln)+'</td><td>'+(ex<-.5?'−':'')+zl(Math.abs(ex))+'</td><td><b>'+zl(o.earn_pln)+'</b></td><td>'+zl100(ue100(o))+'</td></tr>'}).join('')+'</table></div>';
  h+=tbx('Заробіток з продажу','Усі товари',t,'Витрати: комісія, промо, оплата, доставка, обробка й повернення. Доставку, яку оплатив покупець, від них віднято. Розбивка відкривається кліком по товару.');
  return h}
/* Таблиці сторінок даних (Ігор 23.12): живуть лише в панелі, яку відкриває клік по плитці чи графіку з назвою a (кілька через |).
   Блок .tbx зі сторінки прибирає strip() у tools/nova.js; PNB: готові розбори окремих рядків */
var PNB={};
function tbx(a,title,body,foot){return '<div class="card tbx" data-tb="'+a+'"><h3>'+title+'</h3>'+body+(foot?'<div class="foot">'+foot+'</div>':'')+'</div>'}
function pageGoods(){var r=D.meta.current,p=products(r),cm=ym(r.from);
  var h='<input class="find" type="search" placeholder="Знайти товар за назвою або кодом" data-find>'+'<div class="tw"><table><tr><th>Товар</th><th>Штук</th><th>Продажі без ПДВ</th><th>Середня ціна з ПДВ</th><th>Залишок на складі</th><th>Гроші в залишку</th><th></th></tr>';
  p.forEach(function(x){var st=stockOf(x.sku),sr=stockRow(x.sku);h+='<tr class="go" data-go="card=q:'+esc(x.sku)+'"><td>'+pcell(x.sku)+'</td><td>'+num(x.units)+'</td><td>'+money(x.net)+'</td><td>'+(x.units?money(x.gross/x.units):'—')+'</td><td>'+(st==null?'<span class="mut">—</span>':num(st)+' шт')+'</td><td class="mut">'+(sr&&sr.value!=null?zl(sr.value):'—')+'</td><td><span class="open">Картка →</span></td></tr>'});
  if(!p.length)h+='<tr><td colspan="7" class="mut">Продажів ще немає</td></tr>';
  h+='</table></div>';
  return card('Що продається зараз: '+mName(cm),dayR(r)+', без порівнянь: за неповний місяць вони нічого не кажуть',h+'<div class="note">Гроші в залишку — залишок на складі за собівартістю. Разом по всіх товарах: '+zl((D.stock&&D.stock.items||[]).reduce(function(a,i){return a+(+i.value||0)},0))+'.</div>','Кнопка «Картка →» показує, через які канали і джерела товар продається цього місяця, і залишок на складі.')}

function monthSeries(fn){var c=curM(),ms=shownM().concat([c]);return {ms:ms,cats:ms.map(function(m){return mShort(m)+(partialFirst(m)?'*':'')}),fade:ms.map(function(m,i){return m===c?i:-1}).filter(function(i){return i>=0}),vals:ms.map(function(m){var r=m===c?D.meta.current:mRange(m);return fn(r,m)})}}

function pageMonths(){var p=S.m,r=pRange(p),q=pPrev(p),a=total(r),b=q?total(q):null,an=isP(p)?'3 місяці':cap(mName(p)),bn=q?(isP(p)?'попередні':cap(mName(prevOf(p)))):'',to=q?pPrevTo(p):'';
  function rk(l,k,fmt,col,neu){return ringKpi({l:l,a:a[k],b:b?b[k]:null,fmt:fmt,col:col,an:an,bn:bn,to:to,neutral:neu})}
  var kp='<div class="grid g5 rks">'+rk('Продажі без ПДВ','net',money,'var(--q2)')+rk('Валовий прибуток','gp',money,'var(--q37)')+rk('Замовлень','orders',num,'var(--q4)')+
    rk('Реклама','spend',money,'var(--q24)',true)+rk('Валовий після реклами','after',money,'var(--q40)')+'</div>'+
    '<div class="sub rkn">'+(q?'Порівняння: '+pName(p)+' проти '+to+'. ':pWhy(p,q)+' ')+'Маржа: '+pct(a.net?a.gp/a.net:null)+', реклама — '+pct(a.net?a.spend/a.net:null)+' від продажів.'+'</div>';
  var chs=channels(),ms=monthSeries(function(rr){return rr});
  var sSales=chs.map(function(c){return {name:c,color:CH_COLOR[c]||'var(--q41)',values:ms.vals.map(function(rr){return agg(rr,isCh(c)).net})}});
  var sGp=chs.map(function(c){return {name:c,color:CH_COLOR[c]||'var(--q41)',values:ms.vals.map(function(rr){return agg(rr,isCh(c)).gp})}});
  var ch1=card('Продажі по місяцях','Без ПДВ, стовпчик складається з каналів',bars({cats:ms.cats,series:sSales,fade:ms.fade}),'Блідий стовпчик — поточний місяць, він ще не завершився.');
  var ch2=card('Валовий прибуток по місяцях','Продажі без ПДВ мінус собівартість товару',bars({cats:ms.cats,series:sGp,fade:ms.fade}),'Комісій майданчиків і доставки тут ще немає.');
  var t='<div class="tw"><table><tr><th>Місяць</th><th>Продажі</th><th>Валовий прибуток</th><th>Маржа</th><th>Замовлень</th><th>Реклама</th><th>Після реклами</th></tr>';
  ms.ms.slice().reverse().forEach(function(mm){var c=mm===curM(),x=total(c?D.meta.current:mRange(mm));
    t+='<tr class="'+(c?'':'go')+'"'+(c?'':' data-set="m='+mm+'"')+'><td>'+cap(mName(mm))+' '+mm.slice(0,4)+(c?' <span class="mut">(неповний)</span>':'')+'</td><td>'+money(x.net)+'</td><td>'+money(x.gp)+'</td><td>'+pct(x.net?x.gp/x.net:null)+'</td><td>'+num(x.orders)+'</td><td>'+money(x.spend)+'</td><td>'+money(x.after)+'</td></tr>'});
  t+='</table></div>';
  var am=months(),ac=curM(),dyn=card('Динаміка з '+mName(am[0],MG),'Довідково: продажі без ПДВ по каналах за всі місяці в базі; над стовпчиком — кількість замовлень',bars({w:(window.innerWidth<820?640:1200),h:(window.innerWidth<820?300:260),
    cats:am.map(function(m){return mShort(m)}),fade:am.map(function(m,i){return m===ac?i:-1}).filter(function(i){return i>=0}),
    series:chs.map(function(c){return {name:chName(c),color:CH_COLOR[c]||'var(--q41)',values:am.map(function(m){return agg(m===ac?D.meta.current:mRange(m),isCh(c)).net})}}),
    top:function(i){var m=am[i],n=orders(m===ac?D.meta.current:mRange(m));return n?num(n):''},
    tipExtra:function(i){var m=am[i],x=total(m===ac?D.meta.current:mRange(m));return [['Валовий прибуток',money(x.gp),'transparent'],['Маржа',pct(x.net?x.gp/x.net:null),'transparent']]}}),
    'Рішення приймаємо за останні три місяці, цей графік — щоб бачити сезонність.');
  return periodSeg('m',p)+kp+'<div class="row">'+ch1+ch2+'</div>'+card('Місяці поруч','Три останні закриті місяці й поточний. Клік по рядку перемикає місяць',t)+'<div style="height:16px"></div>'+dyn}

function pageMSources(){var p=S.m,r=pRange(p),q=pPrev(p),nm=pName(p),nmT=isP(p)?cap(nm):cap(nm)+' цілком';
  return periodSeg('m',p)+'<div class="row">'+card('Частки каналів','Продажі по каналах продажу · '+nm,chanRing(r))+card('Джерела '+chName(SHOP),'Звідки прийшли покупці Shopify · '+nm,shopRing(r))+'</div><div class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:flex-start"><div><h3>Канали і джерела: '+nmT+'</h3><div class="desc">Канал — де оформлено покупку. Джерело — звідки покупець прийшов на канал. Кнопка «Картка →» відкриває картку каналу'+(q?'':'. '+pWhy(p,q))+'</div></div>'+viewSwitch()+'</div>'+srcTable(r,q,q?pPrevName(p):'—',true)+missing(tree(r,q))+
   '<div class="note">Валовий прибуток у рядку з рекламою показано вже після витрат на рекламу. Для Allegro прибуток ділиться між «з рекламою» і «без реклами» пропорційно продажам.</div></div>'}

function pageMGoods(){var m=S.m,r=pRange(m),q=pPrev(m),pm=q,p=products(r),pp={};if(q)products(q).forEach(function(x){pp[x.sku]=x});
  var h='<div class="tw"><table><tr><th>Товар</th><th>Штук</th><th>'+(q?pPrevName(m)+', шт':'')+'</th><th>Продажі без ПДВ</th><th>Валовий прибуток</th><th>Маржа</th><th>Середня ціна з ПДВ</th><th>Реклама Allegro</th><th>Коефіцієнт</th><th></th></tr>';
  h='<input class="find" type="search" placeholder="Знайти товар за назвою або кодом" data-find>'+h;
  p.forEach(function(x){var o=pp[x.sku],ai=adItem(x.sku,r,'Allegro');h+='<tr class="go" data-go="card=p:'+esc(x.sku)+'"><td>'+pcell(x.sku)+'</td><td>'+num(x.units)+'</td><td class="mut">'+(pm?num(o?o.units:0):'')+'</td><td>'+money(x.net)+'</td><td>'+money(x.gp)+'</td><td>'+pct(x.net?x.gp/x.net:null)+'</td><td>'+(x.units?money(x.gross/x.units):'—')+'</td><td>'+(ai.spend>0?money(ai.spend):'<span class="mut">—</span>')+'</td><td>'+(ai.spend>0?coef(ai.sales,ai.spend):'—')+'</td><td><span class="open">Картка →</span></td></tr>'});
  h+='</table></div><div class="note">'+coverNote(r)+'</div>';
  return periodSeg('m',m)+card('Товари: '+pName(m)+(isP(m)?'':' цілком'),'Кнопка «Картка →» відкриває порівняння місяців: штуки, продажі, прибуток, канали і джерела',h)}

function adLines(){var s={};D.adsDaily.forEach(function(x){s[x.channel+'|'+(x.source||'')+'|'+(x.country||'')]=1});return Object.keys(s).sort().map(function(k){var p=k.split('|');return {channel:p[0],source:p[1],country:p[2],name:(MP.indexOf(p[0])>=0?p[0]:p[1])+(p[2]?' · '+p[2]:''),
  f:function(x){return x.channel===p[0]&&(x.source||'')===p[1]&&(x.country||'')===p[2]},
  sales:function(r){return MP.indexOf(p[0])>=0?ads(r,this.f).sales:agg(r,function(x){return x.channel===p[0]&&x.source===p[1]&&x.paid===true}).net}}})}
function pageAds(){var m=S.m,lines=adLines(),ms=monthSeries(function(rr){return rr}),pal=['var(--q2)','var(--q39)','var(--q4)','var(--q24)','var(--q38)','var(--q37)'];
  var ser=lines.map(function(l,i){return {name:l.name,color:pal[i%pal.length],values:ms.vals.map(function(rr){return ads(rr,l.f).spend})}});
  var ch=card('Витрати на рекламу по місяцях','Без ПДВ, по рекламних джерелах',bars({cats:ms.cats,series:ser,fade:ms.fade}));
  var isCur=m===curM(),r=pRange(m),h='<div class="tw"><table><tr><th>Рекламне джерело</th><th>Витрати</th><th>Продажі з реклами</th><th>Коефіцієнт</th><th>Валовий після реклами</th></tr>',ts=0,tv=0;
  lines.forEach(function(l){var sp=ads(r,l.f).spend,sv=l.sales(r);if(!sp&&!sv)return;ts+=sp;tv+=sv;var c=chan(l.channel,r),mar=c.net?c.gp/c.net:0;
    h+='<tr><td>'+esc(l.name)+'</td><td>'+money(sp)+'</td><td>'+money(sv)+'</td><td>'+coef(sv,sp)+'</td><td>'+money(sv*mar-sp)+'</td></tr>'});
  h+='<tr class="sum"><td>Разом</td><td>'+money(ts)+'</td><td>'+money(tv)+'</td><td>'+coef(tv,ts)+'</td><td></td></tr></table></div>';
  var t1=card('Реклама: '+pName(m)+(isCur?', '+dayR(r):isP(m)?'':' цілком'),'Коефіцієнт — продажі з реклами, поділені на витрати',h,'Валовий після реклами оцінено за середньою маржею каналу за місяць.');
  /* по місяцях: закриті місяці й поточний */
  var mm=shownM().concat([curM()]);
  var w='<div class="tw"><table><tr><th>Рекламне джерело</th>'+mm.map(function(x){return '<th>'+cap(mName(x))+(x===curM()?' <span class="mut">(зараз)</span>':'')+'</th>'}).join('')+'</tr>';
  lines.forEach(function(l){var any=false,cells=mm.map(function(x){var rr=x===curM()?D.meta.current:mRange(x),sp=ads(rr,l.f).spend,sv=l.sales(rr);if(sp||sv)any=true;return sp||sv?money(sp)+' <span class="mut">→ '+money(sv)+' · '+coef(sv,sp)+'</span>':'<span class="mut">—</span>'});
    if(any)w+='<tr><td>'+esc(l.name)+'</td>'+cells.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'});
  w+='</table></div>';
  var how='<div class="card" style="margin-bottom:16px"><h3>Як читати рекламу</h3><ul class="howl">'+
    '<li><b>Meta:</b> витрати оновлюються щоночі.</li>'+
    '<li><b>Allegro:</b> витрати й продажі з реклами приходять раз на тиждень, у понеділок, за минулий тиждень.'+(isCur?' Поточний тиждень Allegro до понеділка показаний як «без реклами».':'')+'</li>'+
    (isCur?'<li><b>Зараз у базі:</b> реклама Meta по '+dm(fresh('meta_ads'))+', реклама Allegro по '+dm(fresh('allegro_ads'))+', замовлення по '+dm(fresh('baselinker'))+'.</li>'+
    '<li><b>Поточний місяць ще не оцінюйте.</b> Покупки після кліку доганяють один-два тижні. Надійні цифри дає закритий місяць.</li>':'')+'</ul></div>';
  return periodSeg('m',m,null,true)+'<div class="row">'+ch+t1+'</div>'+card('Реклама по місяцях','Витрати → продажі з реклами · коефіцієнт',w,'Поточний місяць неповний: продажі від реклами доганяють один-два тижні.')+'<div style="height:16px"></div>'+how}

function cardSource(c){var ms=monthSeries(function(rr){return chan(c,rr)}),x=ms.vals,col=CH_COLOR[c]||'var(--q41)';
  var free=[{name:'Без реклами',color:'var(--c-free)'},{name:'З рекламою',color:'var(--c-paid)'}];
  var c1=card('Продажі й замовлення по місяцях','Без ПДВ, з двох частин; над стовпчиком — кількість замовлень',bars({cats:ms.cats,fade:ms.fade,top:function(i){return x[i].orders?num(x[i].orders)+' зам.':''},series:[{name:free[0].name,color:free[0].color,values:x.map(function(o){return o.netFree})},{name:free[1].name,color:free[1].color,values:x.map(function(o){return o.netPaid})}]}));
  var c2=card('Прибуток по місяцях','Валовий прибуток; частина «з рекламою» — уже після витрат на рекламу',bars({cats:ms.cats,fade:ms.fade,series:[{name:'Без реклами',color:'var(--c-free)',values:x.map(function(o){return o.gpFree})},{name:'З рекламою, після витрат',color:'var(--c-paid)',values:x.map(function(o){return o.gpPaid-o.spend})}]}),
    MP.indexOf(c)>=0?'Прибуток ділиться між частинами пропорційно продажам: файл реклами Allegro не містить номерів замовлень.':'');
  var c3=card('Витрати на рекламу і коефіцієнт','Над стовпчиком — скільки продажів приніс один '+unit()+' реклами',bars({cats:ms.cats,fade:ms.fade,series:[{name:'Витрати на рекламу',color:'var(--c-spend)',values:x.map(function(o){return o.spend})}],top:function(i){return x[i].spend>0?coef(x[i].netPaid,x[i].spend):''},tipExtra:function(i){return [['Продажі з реклами',money(x[i].netPaid),'var(--c-paid)'],['Коефіцієнт',coef(x[i].netPaid,x[i].spend),'transparent']]}}));
  var c4=card('Замовлення по місяцях','Кількість замовлень',bars({cats:ms.cats,fade:ms.fade,fmt:num,series:[{name:'Замовлень',color:col,values:x.map(function(o){return o.orders})}]}));
  var t='<div class="tw"><table><tr><th>Місяць</th><th>Продажі</th><th>Без реклами</th><th>З рекламою</th><th>Витрати</th><th>Коефіцієнт</th><th>Валовий прибуток</th><th>Після реклами</th><th>Замовлень</th></tr>';
  ms.ms.slice().reverse().forEach(function(mm){var o=x[ms.ms.indexOf(mm)],cu=mm===curM();t+='<tr><td>'+cap(mName(mm))+' '+mm.slice(0,4)+(cu?' <span class="mut">(неповний)</span>':'')+'</td><td>'+money(o.net)+'</td><td>'+money(o.netFree)+'</td><td>'+money(o.netPaid)+'</td><td>'+money(o.spend)+'</td><td>'+coef(o.netPaid,o.spend)+'</td><td>'+money(o.gp)+'</td><td>'+money(o.after)+'</td><td>'+num(o.orders)+'</td></tr>'});
  t+='</table></div>';
  var last=closed().slice(-1)[0],lo=last?x[ms.ms.indexOf(last)]:null,pl=last?prevOf(last):null,po=pl&&ms.ms.indexOf(pl)>=0?x[ms.ms.indexOf(pl)]:null;
  var kt=lo?'<div class="grid">'+kpi('Продажі без реклами',money(lo.netFree),po?delta(lo.netFree,po.netFree):'',cap(mName(last))+(po?' · '+mName(pl)+': '+money(po.netFree):''))+kpi('Продажі з реклами',money(lo.netPaid),po?delta(lo.netPaid,po.netPaid):'',cap(mName(last))+(po?' · '+mName(pl)+': '+money(po.netPaid):''))+
    kpi('Витрати на рекламу',money(lo.spend),po?delta(lo.spend,po.spend).replace(/pill (up|down)/,'pill na'):'',cap(mName(last))+(po?' · '+mName(pl)+': '+money(po.spend):''))+'</div>':'';
  var c0=card('Реклама і продажі по місяцях','Продажі без реклами, продажі з реклами й витрати на рекламу поруч',bars({cats:ms.cats,fade:ms.fade,stacked:false,series:[{name:'Продажі без реклами',color:'var(--c-free)',values:x.map(function(o){return o.netFree})},{name:'Продажі з реклами',color:'var(--c-paid)',values:x.map(function(o){return o.netPaid})},{name:'Витрати на рекламу',color:'var(--c-spend)',values:x.map(function(o){return o.spend})}],w:(window.innerWidth<820?640:820),h:(window.innerWidth<820?300:280),top:function(i){return x[i].spend>0?coef(x[i].netPaid,x[i].spend):''},tipExtra:function(i){return [['Усього продажів',money(x[i].net),'transparent'],['Частка з реклами',pct(x[i].net?x[i].netPaid/x[i].net:null),'transparent'],['Коефіцієнт',coef(x[i].netPaid,x[i].spend),'transparent'],['Валовий після реклами',money(x[i].after),'transparent']]}}),'Над стовпчиками — коефіцієнт: скільки продажів з реклами приніс один '+unit()+' реклами.'+(MP.indexOf(c)>=0?' Поділ Allegro «з реклами / без реклами» — за даними кабінету Allegro Ads.':''));
  var drr='';if(lo){function dp(sp0,base){return base>0?nf(sp0/base*100,1)+' %':'—'}
    drr='<div class="card w1"><h3>Скільки реклами в продажах</h3><div class="desc">'+cap(mName(last))+': витрати на рекламу як частка продажів</div><div class="drr">'+
      '<div><div class="dl">Від усіх продажів каналу</div><div class="dv">'+dp(lo.spend,lo.net)+'</div><div class="ds">'+money(lo.spend)+' реклами на '+money(lo.net)+' продажів</div>'+(po?'<div class="dp">'+cap(mName(pl))+': <b>'+dp(po.spend,po.net)+'</b></div>':'')+'</div>'+
      '<div><div class="dl">Від продажів з реклами</div><div class="dv">'+dp(lo.spend,lo.netPaid)+'</div><div class="ds">'+money(lo.spend)+' реклами на '+money(lo.netPaid)+' продажів з реклами</div>'+(po?'<div class="dp">'+cap(mName(pl))+': <b>'+dp(po.spend,po.netPaid)+'</b></div>':'')+'</div>'+
      '</div>'+(MP.indexOf(c)>=0||c===SHOP?'<div class="note">Норматив реклами в ціні для юніт-економіки — 10 % від продажів (рішення 05.12, поки однаковий для всіх каналів).</div>':'')+'</div>'}
  var cs='';if(c===SHOP){var GR=[['Meta: реклама','var(--q2)'],['Google: реклама','var(--q24)'],['Соцмережі без реклами','var(--q37)'],['Google без реклами','var(--q4)'],['Решта','var(--q41)']];
    function grp(d){var s0=d.source||'',pd=d.paid===true;if(s0==='Meta'||s0==='TikTok')return pd?0:2;if(s0==='Пошук')return pd?1:3;return 4}
    var bym=ms.ms.map(function(mm){var rr=mm===curM()?D.meta.current:mRange(mm),g=[0,0,0,0,0],rest={};D.daily.forEach(function(d){if(d.channel===SHOP&&inR(d.d,rr)){var k=grp(d);g[k]+=v(d.net);if(k===4){var n=cap(d.source||'не визначено');rest[n]=(rest[n]||0)+v(d.net)}}});return {g:g,rest:rest}});
    var used=GR.map(function(_,k){return bym.some(function(m){return m.g[k]>0})});
    var ch=bars({cats:ms.cats,fade:ms.fade,w:(window.innerWidth<820?640:1200),h:(window.innerWidth<820?300:280),series:GR.map(function(g,k){return {name:g[0],color:g[1],values:bym.map(function(m){return m.g[k]})}}).filter(function(_,k){return used[k]}),top:function(i){var t=bym[i].g.reduce(function(a,b){return a+b},0);return t?money(t):''}});
    var tb='<div class="tw"><table class="srcm"><tr><th>Джерело</th>'+ms.ms.map(function(mm){return '<th>'+cap(mName(mm))+(mm===curM()?' <span class="mut">(зараз)</span>':'')+'</th>'}).join('')+'</tr>';
    GR.forEach(function(g,k){if(!used[k])return;tb+='<tr><td><span class="dot" style="background:'+g[1]+'"></span>'+g[0]+(k===4?'<div class="csm">'+Object.keys(bym.reduce(function(a,m){Object.keys(m.rest).forEach(function(n){a[n]=1});return a},{})).join(', ')+'</div>':'')+'</td>'+bym.map(function(m){var t=m.g.reduce(function(a,b){return a+b},0);return '<td>'+(m.g[k]?money(m.g[k])+' <span class="mut">'+nf(m.g[k]/t*100,0)+' %</span>':'<span class="mut">—</span>')+'</td>'}).join('')+'</tr>'});
    tb+='<tr class="sum"><td>Разом</td>'+bym.map(function(m){return '<td>'+money(m.g.reduce(function(a,b){return a+b},0))+'</td>'}).join('')+'</tr></table></div>';
    cs=card('Звідки приходять покупці: продажі за джерелами','Без ПДВ. Спершу платні джерела, далі безплатні; дрібні джерела зібрано в «Решту»',ch+tb,'Над стовпчиком — усі продажі магазину за місяць. У таблиці поруч із сумою — частка джерела в місяці. Детальна воронка — у підрозділі «Воронка».')}
  return '<div class="top" style="margin-bottom:14px"><div><div class="sub">Канал продажів: показники по місяцях'+(lo?'. '+cap(mName(last))+': продажі '+money(lo.net)+', з них з рекламою '+pct(lo.net?lo.netPaid/lo.net:null):'')+'</div></div></div>'+
    kt+(drr?'<div class="row r21">'+c0.replace('<div class="card">','<div class="card w2">')+drr+'</div>':c0+'<div style="height:16px"></div>')+(cs?cs+'<div style="height:16px"></div>':'')+'<div class="row">'+c1+c2+'</div>'+card('По місяцях у цифрах','',t)}

function cardProduct(sku){var f=function(x){return x.sku===sku},chs=channels().filter(function(c){return D.daily.some(function(x){return x.sku===sku&&x.channel===c})});
  var ms=monthSeries(function(rr){return agg(rr,f)}),x=ms.vals;
  var c1=card('Штуки по місяцях','Стовпчик складається з каналів',bars({cats:ms.cats,fade:ms.fade,fmt:function(n){return num(n)+' шт'},series:chs.map(function(c){return {name:c,color:CH_COLOR[c]||'var(--q41)',values:ms.ms.map(function(mm,i){var rr=mm===curM()?D.meta.current:mRange(mm);return agg(rr,function(y){return y.sku===sku&&y.channel===c}).units})}})}));
  var c2=card('Продажі і прибуток по місяцях','Продажі без ПДВ і валовий прибуток',bars({cats:ms.cats,fade:ms.fade,stacked:false,series:[{name:'Продажі без ПДВ',color:'var(--c-sales)',values:x.map(function(o){return o.net})},{name:'Валовий прибуток',color:'var(--c-profit)',values:x.map(function(o){return o.gp})}]}));
  var t='<div class="tw"><table><tr><th>Місяць</th><th>Штук</th><th>Продажі</th><th>Валовий прибуток</th><th>Маржа</th>'+chs.map(function(c){return '<th>Ціна з ПДВ, '+esc(chName(c))+'</th>'}).join('')+'</tr>';
  ms.ms.slice().reverse().forEach(function(mm){var o=x[ms.ms.indexOf(mm)],cu=mm===curM(),rr=cu?D.meta.current:mRange(mm);
    t+='<tr><td>'+cap(mName(mm))+' '+mm.slice(0,4)+(cu?' <span class="mut">(неповний)</span>':'')+'</td><td>'+num(o.units)+'</td><td>'+money(o.net)+'</td><td>'+money(o.gp)+'</td><td>'+pct(o.net?o.gp/o.net:null)+'</td>'+chs.map(function(c){var a=agg(rr,function(y){return y.sku===sku&&y.channel===c});return '<td>'+(a.units?money(a.gross/a.units):'<span class="mut">—</span>')+'</td>'}).join('')+'</tr>'});
  t+='</table></div>';
  var all=agg({from:'0000',to:'9999'},f),pi=pinfo(sku);
  return '<button class="back" data-go="tab=mgoods">← До товарів</button> <button class="back" data-go="card=q:'+esc(sku)+'">Цей місяць →</button><div class="top" style="margin-bottom:14px"><div><h1>'+esc(pi.big)+'</h1><div class="sub">'+esc(pi.small?pi.small+' · ':'')+'код '+esc(sku)+' · порівняння місяців · з '+D.meta.dataFrom.slice(8)+'.'+D.meta.dataFrom.slice(5,7)+'.'+D.meta.dataFrom.slice(0,4)+' продано '+num(all.units)+' шт на '+money(all.net)+'</div></div></div>'+
    '<div class="row">'+c1+c2+'</div>'+card('По місяцях у цифрах','Середня ціна — фактична, з ПДВ, окремо по кожному каналу',t)+
    '<h3 style="margin:22px 0 10px;font-size:16px">Канали і джерела за період</h3>'+periodSeg('m',S.m)+prodSlice(sku,pRange(S.m))}
function cardProductNow(sku){var r=D.meta.current,f=function(x){return x.sku===sku},a=agg(r,f),pi=pinfo(sku),cm=ym(r.from),st=stockOf(sku),sr0=stockRow(sku);
  var r30={from:addDays(r.to,-29),to:r.to},u30=agg(r30,f).units,cover=st!=null&&u30>0?Math.round(st/(u30/30)):null;
  var sd=D.stock&&D.stock.date?D.stock.date.slice(8)+'.'+D.stock.date.slice(5,7):'';
  var kp='<div class="grid">'+kpi('Продано за '+mName(cm),num(a.units)+' шт','',dayR(r))+kpi('Продажі без ПДВ',money(a.net),'','валовий прибуток '+money(a.gp))+kpi('Середня ціна з ПДВ',a.units?money(a.gross/a.units):'—','','фактична ціна продажу')+
    kpi('Залишок на складі',st==null?'—':num(st)+' шт','',st==null?'немає даних про залишок':'станом на '+sd+(st<=0?' · товар закінчився; за останні 30 днів продано '+num(u30)+' шт':cover!=null?' · вистачить приблизно на '+cover+' дн. за темпом останніх 30 днів ('+num(u30)+' шт)':' · за останні 30 днів продажів не було'))+
    kpi('Гроші в залишку',sr0&&sr0.value!=null?zl(sr0.value):'—','','залишок за собівартістю, у злотих')+'</div>';
  return '<button class="back" data-go="tab=goods">← До товарів</button> <button class="back" data-go="card=p:'+esc(sku)+'">Порівняння місяців →</button><div class="top" style="margin-bottom:14px"><div><h1>'+esc(pi.big)+'</h1><div class="sub">'+esc(pi.small?pi.small+' · ':'')+'код '+esc(sku)+' · '+mName(cm)+', '+dayR(r)+'</div></div></div>'+kp+prodSlice(sku,r)}

