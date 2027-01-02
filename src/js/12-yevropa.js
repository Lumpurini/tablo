/* Європа за країною доставки всіх замовлень (tablo_europe): продажі й доставка */
var CC_EN={PL:'Poland',CZ:'Czechia',SK:'Slovakia',HU:'Hungary',DE:'Germany',EE:'Estonia',ES:'Spain',LT:'Lithuania',LV:'Latvia',AT:'Austria',FR:'France',IT:'Italy',NL:'Netherlands',BE:'Belgium',RO:'Romania',BG:'Bulgaria',HR:'Croatia',SI:'Slovenia',DK:'Denmark',SE:'Sweden',FI:'Finland',IE:'Ireland',PT:'Portugal',GR:'Greece',LU:'Luxembourg',CY:'Cyprus',MT:'Malta',GB:'United Kingdom',CH:'Switzerland',NO:'Norway',RS:'Serbia',AL:'Albania',MD:'Moldova',IS:'Iceland',BA:'Bosnia & Herzegovina',MK:'North Macedonia',ME:'Montenegro',XK:'Kosovo',TR:'Türkiye'};
var EUD={},EUDbusy={},VAT='';
var EPAL=['var(--q2)','var(--q4)','var(--q38)','var(--q39)','var(--q37)','var(--q24)','var(--q40)','var(--q45)','var(--q46)','var(--q47)','var(--q1)','var(--q24)'];
function euLoad(k,r){if(EUD[k]||EUDbusy[k]||!window.__tabloEurope)return;EUDbusy[k]=1;window.__tabloEurope(r.from,r.to).then(function(b){EUD[k]=noMag(b);EUDbusy[k]=0;render()}).catch(function(){EUDbusy[k]=0;EUD[k]={err:1};render()})}
function euPer(){if(shownM().concat([curM(),'q3','y']).indexOf(S.ep)<0)S.ep='q3';return S.ep}
function euGet(p){euLoad(p,pRange(p));var q=pPrev(p),pk=null;if(q){pk='prev:'+q.from;euLoad(pk,q)}var PB=pk?EUD[pk]:null;return {B:EUD[p],PB:PB&&!PB.err?PB:null}}
function euC(B){var C=(B.countries||[]).filter(function(c){return c.cc!=='RU'&&c.cc!=='BY'&&+c.orders>0}).sort(function(a,b){return (+b.sales_net_pln||0)-(+a.sales_net_pln||0)});
  C.forEach(function(c,i){c._col=EPAL[i%EPAL.length];c._n=c.cc==='??'?'Країну не вказано':(c.country||c.cc)});return C}
function euSum(A,f,flt){return A.filter(flt||function(){return true}).reduce(function(s,c){return s+(+c[f]||0)},0)}
function euKnown(n,m){return !(n>0)?'доставка невідома':n>=m?(m==1?'відомо для 1 замовлення':'відомо для всіх '+num(m)+' замовлень'):'відомо для '+num(n)+' із '+num(m)+' замовлень'}
function euShare(c){return +c.delivery_known_orders>0&&+c.sales_net_known_pln>0?(+c.delivery_known_pln||0)/c.sales_net_known_pln:null}
function euWait(h,B){if(!B)return h+'<div class="card"><div class="mut">Завантаження даних…</div></div>';return h+'<div class="card"><div class="mut">Не вдалося отримати дані. Оновіть сторінку за хвилину.</div></div>'}
function euLabels(p){/* Ігор 29.12 (№20): поточний місяць, ще неповний */if(p===curM()&&D.meta.previous){var u=function(d){return ' до '+(+d.slice(8,10))+'-го'};return {an:cap(mName(p))+u(D.meta.current.to),bn:cap(mName(prevOf(p)||p))+u(D.meta.previous.to)}}return {an:isP(p)?(p==='q3'?'3 місяці':'Рік'):cap(mName(p)),bn:p==='q3'?'Попередні':p==='y'?'':cap(mName(prevOf(p)||p))}}
function euMap(C){var M=window.EU_MAP;if(!M)return '<div class="mut">Карта не завантажилась.</div>';
  var by={};C.forEach(function(c){var n=CC_EN[c.cc];if(n)by[n]=c});
  var mx=Math.max.apply(null,C.filter(function(c){return c.cc!==CFG.home.code}).map(function(c){return +c.sales_net_pln||0}).concat([1]));
  var h='<div class="eumap"><svg viewBox="'+M.vb+'" preserveAspectRatio="xMidYMid meet"><path d="'+M.bg+'" class="eubg"/>';
  Object.keys(M.c).forEach(function(n){var c=by[n],nm=EU_UA[n]||n;
    if(n==='Russia'||n==='Belarus'){h+='<path d="'+M.c[n]+'" class="eubg"/>';return}
    if(!c){h+='<path d="'+M.c[n]+'" class="euc" style="fill:var(--grid)"'+tipAttr(nm,[],'Замовлень за період не було')+'/>';return}
    var op=c.cc===CFG.home.code?1:.35+.55*Math.sqrt((+c.sales_net_pln||0)/mx),sh=euShare(c);c._op=op;
    h+='<path d="'+M.c[n]+'" class="euc" style="fill:var(--q40);fill-opacity:'+op.toFixed(2)+'"'+tipAttr(c._n,[['Замовлень',num(c.orders),'transparent'],['Продажі без ПДВ',zl(c.sales_net_pln),'var(--q40)'],['Доставка в продажу',sh==null?'невідомо':p1(sh*100),'transparent']],euKnown(+c.delivery_known_orders,+c.orders))+'/>'});
  return h+'</svg></div>'}
function euTable(rows,tot){return '<div class="tw"><table><tr><th>Країна</th><th>Замовлень</th><th>Продажі без ПДВ</th><th>Частка</th></tr>'+rows.map(function(r){return '<tr><td>'+esc(r.cc==='??'?'Країну не вказано':(r.country||r.cc))+'</td><td>'+num(r.orders)+'</td><td>'+zl(r.sales_net_pln)+'</td><td>'+pct(tot?(+r.sales_net_pln||0)/tot:null)+'</td></tr>'}).join('')+'</table></div>'}
function pageEurope(){var p=euPer(),g=euGet(p),B=g.B,h=periodSeg('ep',p);
  if(!B||B.err)return euWait(h,B);
  var C=euC(B),PC=g.PB?euC(g.PB):[],L=euLabels(p),noPL=function(c){return c.cc!==CFG.home.code};
  if(!C.length)return h+'<div class="card"><div class="mut">За цей період замовлень у Європі не було.</div></div>';
  var tot=euSum(C,'sales_net_pln'),out=euSum(C,'sales_net_pln',noPL);
  function rk(l,f,flt,fmt,col,sub){return ringKpi({l:l,a:euSum(C,f,flt),b:g.PB?euSum(PC,f,flt):null,fmt:fmt,col:col,an:L.an,bn:L.bn,sub:sub})}
  h+='<div class="grid rks">'+rk('Продажі в Європі','sales_net_pln',null,zl,'var(--q2)','без ПДВ '+VAT+' · усі канали')+rk('Замовлення','orders',null,num,'var(--q4)','за країною доставки')+
    rk(('Продажі поза '+CFG.home.ins),'sales_net_pln',noPL,zl,'var(--q40)',pct(tot?out/tot:null)+' від усіх продажів у Європі')+'</div>';
  var mxs=Math.max.apply(null,C.map(function(c){return +c.sales_net_pln||0}))||1;
  var list='<div class="socp">'+C.map(function(c){return '<div class="kb"><div class="kbh"><span class="kbl">'+esc(c._n)+'</span><b>'+num(c.orders)+' зам. · '+zl(c.sales_net_pln)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,(+c.sales_net_pln||0)/mxs*100).toFixed(1)+'%;background:var(--q40);opacity:'+(c._op||1).toFixed(2)+'"></i></span></div>'}).join('')+'</div>';
  var map=euMap(C);
  h+='<div class="row r21">'+card('Карта Європи','Країна доставки замовлення, усі канали продажу. Наведіть на країну.',map,'<span class="mlg"><i style="background:var(--q40)"></i>були замовлення (чим темніше, тим більші продажі)</span><span class="mlg"><i style="background:var(--grid)"></i>не було</span>').replace('<div class="card">','<div class="card w2">')+
    card('Країни','Замовлення й продажі без ПДВ '+VAT,list).replace('<div class="card">','<div class="card w1">')+'</div>';
  var rest=C.filter(noPL),it=function(A){return A.map(function(c){return {name:c._n,value:+c.sales_net_pln||0,color:c._col,tv:zl(c.sales_net_pln)}})};
  h+='<div style="height:16px"></div>'+(
    card(('Європа без '+CFG.home.gen),('Ті самі країни, якщо '+CFG.home.acc+' прибрати'),out>0?ring(it(rest),short(out),CUR):'<div class="mut">Замовлень з інших країн Європи за період не було.</div>'));
  var chs=[];(B.channels||[]).forEach(function(x){if(chs.indexOf(x.channel)<0)chs.push(x.channel)});
  if(chs.length){var tb=chs.map(function(ch){var rows=(B.channels||[]).filter(function(x){return x.channel===ch&&x.cc!=='RU'&&x.cc!=='BY'&&+x.orders>0}).sort(function(a,b){return (+b.sales_net_pln||0)-(+a.sales_net_pln||0)});
      return '<div><div style="font-weight:600;margin:0 0 8px">'+esc((rows[0]||{}).channel_name||ch)+'</div>'+euTable(rows,euSum(rows,'sales_net_pln'))+'</div>'}).join('');
    h+=tbx('Країни','Країни по каналах','<div style="display:grid;gap:20px">'+tb+'</div>')}
  return h}
function euCol(sh,thr){return sh==null?'var(--c-prev)':sh*100>thr?'var(--q10)':sh*100>10?'var(--q24)':'var(--q37)'}
function euBar(lab,val,sh,mx,thr){return '<div class="kb"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+val+'</b></div><span class="kbt eut">'+(sh==null?'':'<i style="width:'+Math.max(1.5,sh*100/mx*100).toFixed(1)+'%;background:'+euCol(sh,thr)+'"></i>')+'<em style="left:'+(thr/mx*100).toFixed(1)+'%"></em></span></div>'}
function pageDelEu(){var p=euPer(),g=euGet(p),B=g.B,h=periodSeg('ep',p);
  if(!B||B.err)return euWait(h,B);
  var C=euC(B),M=B.meta||{},thr=+M.delivery_share_pct||30,cn={},chn={};C.forEach(function(c){cn[c.cc]=c._n});(B.channels||[]).forEach(function(x){chn[x.channel]=x.channel_name});
  if(!C.length)return h+'<div class="card"><div class="mut">За цей період замовлень у Європі не було.</div></div>';
  var sk=euSum(C,'sales_net_known_pln'),dk=euSum(C,'delivery_known_pln'),rk=euSum(C,'residual_known_pln'),kn=euSum(C,'delivery_known_orders'),all=euSum(C,'orders');
  var isPL=function(c){return c.cc===CFG.home.code},noPL=function(c){return c.cc!==CFG.home.code};
  function shr(f){var s=euSum(C,'sales_net_known_pln',f),d=euSum(C,'delivery_known_pln',f);return {s:s>0?d/s:null,n:euSum(C,'delivery_known_orders',f),m:euSum(C,'orders',f)}}
  var sa=shr(noPL),sp=shr(isPL),smx=Math.max(sa.s||0,sp.s||0)||1;
  function sbar(lab,o,col,cls){return '<div class="kb'+(cls||'')+'"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+(o.s==null?'невідомо':p1(o.s*100))+'</b></div><span class="kbt">'+(o.s==null?'':'<i style="width:'+Math.max(1.5,o.s/smx*100).toFixed(1)+'%;background:'+col+'"></i>')+'</span></div>'}
  var EZ=(B.eaten||[]).filter(function(x){return +x.residual_pln<=0}).length;
  h+=('<div class="grid rks"><div class="card rk"><div class="kl">Доставка в продажу поза '+CFG.home.ins+'</div><div class="kv">')+(sa.s==null?'невідомо':p1(sa.s*100))+'</div><div class="kbs">'+sbar(('Поза '+CFG.home.ins),sa,'var(--q10)')+sbar(CFG.home.nom,sp,'var(--c-prev)',' prev')+('</div><div class="ks">поза '+CFG.home.ins+' ')+euKnown(sa.n,sa.m)+('; '+CFG.home.nom+' ')+euKnown(sp.n,sp.m)+'</div></div>'+
    kpi('Лишається після доставки',kn?p1(rk/sk*100):'невідомо','',kn?zl(rk)+' · продаж мінус собівартість, комісії й доставка':'')+
    kpi('Доставка понад '+thr+' % продажу',num(B.eaten_total||0),' <small style="font-size:16px;font-weight:500">зам.</small>',EZ?'<span class="pill down">зі збитком: '+num(EZ)+'</span>':'зі збитком після доставки — жодного')+'</div>';
  var pn={};(B.products||[]).forEach(function(x){if(x.sku&&x.product_name)pn[x.sku]=x.product_name});
  var sh=C.map(function(c){return {c:c,s:euShare(c)}}).sort(function(a,b){return (b.s==null?-1:b.s)-(a.s==null?-1:a.s)});
  var mx=Math.max(thr*1.15,Math.max.apply(null,sh.map(function(x){return x.s==null?0:x.s*100}))*1.05);
  var c1=card('Скільки продажу забирає доставка','Частка доставки в продажу без ПДВ, по країнах','<div class="socp">'+sh.map(function(x){var c=x.c;return euBar(esc(c._n),(x.s==null?'невідомо':p1(x.s*100))+' <span class="mut" style="font-weight:400">· '+euKnown(+c.delivery_known_orders,+c.orders)+'</span>',x.s,mx,thr)}).join('')+'</div>',
    'Пунктир — поріг '+thr+' %: вище нього доставка забирає забагато. Частку рахуємо лише по замовленнях, де вартість доставки відома.');
  var kc=C.filter(function(c){return euShare(c)!=null}),pc=function(x){return nf(x,1)+' %'};
  var c2=card('Куди йде продаж','Зі 100 % продажу без ПДВ: собівартість і комісії, доставка, залишок',kc.length?bars({cats:kc.map(function(c){return c._n}),fmt:pc,w:780,h:330,
      series:[{name:'Собівартість і комісії',color:'var(--q41)',values:kc.map(function(c){var s=+c.sales_net_known_pln;return (s-(+c.delivery_known_pln||0)-(+c.residual_known_pln||0))/s*100})},
        {name:'Доставка',color:'var(--q10)',values:kc.map(function(c){return (+c.delivery_known_pln||0)/c.sales_net_known_pln*100})},
        {name:'Залишок',color:'var(--q37)',values:kc.map(function(c){return (+c.residual_known_pln||0)/c.sales_net_known_pln*100})}],
      tipExtra:function(i){var c=kc[i];return [['Замовлень',num(c.orders),'transparent'],['Доставка',euKnown(+c.delivery_known_orders,+c.orders),'transparent']]}}):'<div class="mut">Вартість доставки за період невідома.</div>',
    'Реклама, зберігання й повернення в залишок не входять.');
  h+='<div class="row">'+c1+c2+'</div>';
  // товари по країні
  var ccs=C.filter(function(c){return c.cc!=='??'}).map(function(c){return c.cc});if(S.euc&&S.euc!=='all'&&ccs.indexOf(S.euc)<0)S.euc='';var sel=S.euc||'all';
  var pm={};(B.products||[]).forEach(function(x){if(sel!=='all'&&x.cc!==sel)return;var o=pm[x.sku]||(pm[x.sku]={sku:x.sku,name:x.product_name||x.sku,orders:0,units:0,sales:0,dl:0,kn:0,sk:0,dk:0});
    o.orders+=+x.orders||0;o.units+=+x.units||0;o.sales+=+x.sales_net_pln||0;o.dl+=+x.delivery_pln||0;o.kn+=+x.delivery_known_orders||0;o.sk+=+x.sales_net_known_pln||0;o.dk+=+x.delivery_known_pln||0});
  var pr=Object.keys(pm).map(function(k){var o=pm[k];o.s=o.kn>0&&o.sk>0?o.dk/o.sk:null;return o}).sort(function(a,b){return (b.s==null?-1:b.s)-(a.s==null?-1:a.s)||b.sales-a.sales});
  var part=pr.filter(function(o){return o.s==null}),pr2=pr.filter(function(o){return o.s!=null}).slice(0,15);
  var sw='<div class="tsw" style="flex-wrap:wrap"><button class="chip'+(sel==='all'?' on':'')+'" data-set="euc=all">Усі країни</button>'+ccs.map(function(cc){return '<button class="chip'+(sel===cc?' on':'')+'" data-set="euc='+cc+'">'+esc(cn[cc])+'</button>'}).join('')+'</div>';
  var mp=Math.max(thr*1.15,Math.max.apply(null,pr.map(function(o){return o.s==null?0:o.s*100}))*1.05);
  h+='<div style="height:16px"></div>'+card('Доставка по товарах','Частка доставки в продажу товару без ПДВ'+(sel==='all'?', усі країни':', '+esc(cn[sel])),sw+(pr2.length?'<div class="socp">'+pr2.map(function(o){
      var v=p1(o.s*100),ex=' <span class="mut" style="font-weight:400">· '+num(o.units)+' шт · '+zl(o.sales)+(o.kn<o.orders?' · відомо для '+num(o.kn)+' із '+num(o.orders)+' зам.':'')+'</span>';
      return euBar(pnL(o.sku),v+ex,o.s,mp,thr)}).join('')+'</div>':'<div class="mut">Вартість доставки товарів за період невідома.</div>')+
      (part.length?'<div class="ks" style="margin-top:12px">Ще '+num(part.length)+' '+(part.length%10===1&&part.length%100!==11?'товар':'товарів')+': доставка невідома.</div>':''),
    'Доставку замовлення поділено між товарами пропорційно продажу. Частку рахуємо по замовленнях, де доставка відома. Найбільші частки зверху, до 15 товарів.');
  // замовлення, де доставка з’їла прибуток
  var E=B.eaten||[];
  var t=E.length?'<div class="tw"><table><tr><th>Дата</th><th style="text-align:left">Товар</th><th>Країна</th><th>Продаж</th><th>Доставка</th><th>Залишок</th></tr>'+E.map(function(x){
      var no='Замовлення '+String(x.shop_order_id||x.order_id),nms=String(x.skus||'').split(/\s*,\s*/).map(function(s){var q=pname(s);return q!==s?q:pn[s]||s}).join(', '),rs=+x.residual_pln||0;
      PNB[no]='<div class="card"><div class="mut">'+esc(nms)+'</div><table class="pnt" style="margin-top:12px"><tbody>'+[['Дата',dmy(x.order_date)],['Канал',esc(chn[x.channel]||x.channel)],['Країна',esc(cn[x.cc]||x.cc)],['Продаж без ПДВ',zl(x.net_pln)],['Собівартість','−'+zl(x.cost_pln)],['Комісії','−'+zl(x.fee_pln)],['Доставка','−'+zl(x.delivery_pln)],[rs>0?'Залишок':'Збиток','<b>'+zl(Math.abs(rs))+'</b>'],['Доставка в продажу',p1(+x.delivery_share)]].map(function(k){return '<tr><td>'+k[0]+'</td><td class="r">'+k[1]+'</td></tr>'}).join('')+'</tbody></table></div>';
      return '<tr class="fr" data-pn="y:'+esc(no)+'"><td>'+dmy(x.order_date)+'</td><td style="white-space:normal;text-align:left">'+esc(nms)+'</td><td>'+esc(cn[x.cc]||x.cc)+'</td><td>'+zl(x.net_pln)+'</td><td>'+zl(x.delivery_pln)+'</td><td><span class="pill '+(rs>0?'na':'down')+'">'+(rs>0?'':'−')+zl(Math.abs(rs))+'</span></td></tr>'}).join('')+'</table></div>':'<div class="mut">За цей період таких замовлень немає.</div>';
  if(E.length)h+=tbx('Доставка понад '+thr+' % продажу','Замовлення з дорогою доставкою',t,(B.eaten_total>E.length?'Показано '+num(E.length)+' найгірших із '+num(B.eaten_total)+'. ':'')+'Лише замовлення з відомою доставкою. Суми без ПДВ '+VAT+'.');
  return h}
function pageFunnel(){fnLoad();
  if(!FN)return '<div class="card"><div class="mut">'+(FNerr?'Не вдалося отримати дані воронки. Оновіть сторінку за хвилину.':'Завантаження даних воронки…')+'</div></div>';
  pickP('fp',fnFind);var P=fnFind(S.fp);if(!P)return '<div class="card"><div class="mut">Даних воронки ще немає.</div></div>';
  var ab=P.abandoned||{},gs=P.groups||[],all=gs.filter(function(g){return g.source_group==='all'})[0],ga=P.ga4_loaded&&all;
  var mc=String((FN.meta||{}).country||''),geo=/europe/i.test(mc)?'лише Європа':mc===CFG.home.code||/poland/i.test(mc)?CFG.home.nom:'усі країни, крім України';
  var h='';
  var df=P.data_from||{},dn=[];[['ga4','кроки воронки'],['orders','замовлення'],['abandoned','кинуті оформлення']].forEach(function(x){if(df[x[0]]&&df[x[0]]>P.period_start)dn.push(x[1]+' з '+dmy(df[x[0]]))});
  if(dn.length)h+='<div class="sub" style="margin:-8px 0 14px;color:var(--dim)">Дані за цей період неповні: '+dn.join(', ')+'.</div>';
  if(P.is_complete===false&&P.period_end)h+='<div class="sub" style="margin:-8px 0 14px">Дані по '+dmy(P.period_end)+' включно.</div>';
  var noGa='Даних Google Analytics за цей період ще немає. Кроки воронки з\'являться тут після завантаження.';
  h+=fnTiles(P,all,ga,ab);
  var f;if(ga)f=fnDiagram(all.steps,false);
  else f='<div class="mut">'+noGa+'</div>';
  var gdb=ga&&all.steps.some(function(x){return x.source==='замовлення в базі'});
  h+=card('Шлях покупця','Скільки людей дійшло до кожного кроку і який відсоток перейшов із попереднього'+(gdb?'. Кроки до оплати за даними Google, «Купили» — реальні замовлення в базі':''),f,ga?'Число всередині — люди, що дійшли до кроку. Людина рахується один раз за період. Ширина смуг умовна: звуження показане наочно, не в точному масштабі.'+(all.steps.some(function(x){return x.pct_of_prev_step>100&&x.source!=='замовлення в базі'})?' Крок може бути більшим за попередній: Google Analytics фіксує подію «вказали оплату» не в усіх покупців.':'')+(gdb?' Замовлень у базі буває більше, ніж людей на кроці «Вказали оплату»: Google бачить не всіх покупців, тому для «Купили» показано частку від усіх, хто зайшов.':''):'');
  var sg=gs.filter(function(g){return g.source_group!=='all'}),t;
  if(ga&&sg.length)t='<div class="row" style="margin-bottom:0">'+sg.map(function(g){return '<div class="fsrc"><h4>'+(SRC_UA[g.source_group]||esc(g.source_group))+'<small>'+({meta:'Facebook та Instagram',tiktok:'реклама TikTok',other:'прямі заходи, пошук Google, інші сайти'}[g.source_group]||'&nbsp;')+'</small></h4>'+fnDiagram(g.steps||[],true)+'</div>'}).join('')+'</div>';
  else t='<div class="mut">'+noGa+'</div>';
  h+='<div style="height:16px"></div>'+card('Воронка за джерелами','',t,ga?'Суму по джерелах із загальною воронкою не порівнюйте: одна людина могла прийти з кількох джерел.':'');
  return h}

var SOC={},SOCbusy={};
function socLoad(p,r){r=r||pRange(p);if(SOC[p]||SOCbusy[p]||!window.__tabloSocial)return;SOCbusy[p]=1;window.__tabloSocial(r.from,r.to).then(function(b){SOC[p]=b;SOCbusy[p]=0;render()}).catch(function(){SOCbusy[p]=0;SOC[p]={err:1};render()})}
