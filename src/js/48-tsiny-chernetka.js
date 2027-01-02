/* Дія «Ціни», чернетка екрана (22.12): лише пробна сторінка. Нічого не пише в базу й нікуди не відправляє; правки живуть у браузері людини.
   Логіка: /mnt/project-files/arkhitektor-systemy/diia-tsiny-lohika-2026-12-22.md, методика: /mnt/project-files/yunit-ekonomika/systema-rozrakhunku-tsin-chernetka-2026-12-22.md */
var PRmo='price',PRm=null;
var PRV={PL:.23,DE:.19,AT:.20,NL:.21,BE:.21,CZ:.21,SK:.23,HU:.27},PRN={DE:'Німеччина',AT:'Австрія',NL:'Нідерланди',BE:'Бельгія',CZ:'Чехія',SK:'Словаччина',HU:'Угорщина'};
var PRA={ads:.1,tt:.02,fx:4.4,pay:.0195,payFix:1.2,tariff:151.83,amz:.15,amzAds:.2,amzRet:5,step:.05,min:.5,promo:.4,base:.65,mass:5,jump:.2};
function prM(v,c){return v==null||!isFinite(v)?'—':nf(v,0)+' '+(c==='eu'?'€':CUR)}
function pr89(x,down){var n=down?Math.floor(x+1e-6):Math.ceil(x-1e-6);while(n%10<8)n+=down?-1:1;return n}
/* заробіток = a × ціна без ПДВ + b */
function prLine(o){return {a:(1-o.r)*(1-o.kc-o.kp)-o.ads-o.tar,b:(1-o.r)*(o.paid-o.fix-o.cost-o.del-o.hand)-o.r*(o.del+2*o.hand+o.fix+(o.ret||0))}}
function prMin(L,cost,share,vat){var n=(share*cost-L.b)/L.a;return L.a>0?n*(1+vat):null}
function prBuild(){var m=prBase();if(!m.adv){m.adv=1;['allegro','shop'].forEach(function(c){m.rows[c].forEach(prAdv)})}return m}
/* звичайна ціна: середня з ПДВ за 30 днів у цьому самому каналі; подарунки (майже нульова ціна) не рахуємо */
function prAvg30(c,sku,cost){var n=0,u=0,nm=c==='shop'?SHOP:'Allegro',R=pr30();(D.daily||[]).forEach(function(d){if(d.channel!==nm||d.sku!==sku||!inR(d.d,R))return;var q=+d.units||0,x=v(d.net);if(q>0&&x/q>=.3*(cost||0)){n+=x;u+=q}});return u?n/u:null}
function prBase(){if(PRm&&PRm.u===UE&&PRm.c===COST&&PRm.t===DT&&PRm.s===ST)return PRm;
  var ms=shownM().concat([curM()]),am=ms.slice(-2),inn=function(L){return function(x){return L.indexOf(String(x.month).slice(0,7))>=0}},K={},R={},C={},CO={},SI={},F={},rows={allegro:[],shop:[],eu:[]};
  (UE.channels||[]).filter(inn(am)).forEach(function(x){var o=C[x.channel]||(C[x.channel]={ads:0,net:0});o.ads+=+x.ads_pln||0;o.net+=+x.sale_net_pln||0});
  (UE.rows||[]).filter(inn(ms)).forEach(function(x){var u=+x.units||0,n=+x.sale_net_pln||0;if(!(u>0))return;var q=R[x.channel]||(R[x.channel]={u:0,b:0});q.u+=u;q.b+=+x.returned_units||0;
    if(n/u<.3*(+x.cost_pln||0)/u)return;/* подарунки не псують середню ціну */
    var k=x.channel+'|'+x.sku,o=K[k]||(K[k]={u:0,net:0,com:0,cu:0,cn:0,pro:0,del:0,du:0,hand:0,paid:0,last:null,pace:0});
    o.u+=u;o.net+=n;var cu=u-(+x.commission_missing_units||0),du=u-(+x.delivery_missing_units||0);if(cu>0){o.com+=+x.commission_pln||0;o.cn+=n*cu/u}if(du>0&&x.delivery_pln!=null){o.del+=+x.delivery_pln;o.du+=du}
    o.pro+=+x.promo_pln||0;o.hand+=+x.handling_pln||0;o.paid+=+x.delivery_paid_pln||0;
    var m=String(x.month).slice(0,7);if(!o.last||m>o.last.m)o.last={m:m,p:n/u};if(m===ms[ms.length-2])o.pace=u});
  ((COST&&COST.items)||[]).forEach(function(i){CO[i.sku]=+i.unit_cost_pln||null});((ST&&ST.items)||[]).forEach(function(i){SI[i.sku]=i});
  (((DT&&DT.forecast)||{}).rows||[]).forEach(function(f){(F[f.sku]=F[f.sku]||{})[f.country]=f});
  var ads=function(c){return C[c]&&C[c].net>0?C[c].ads/C[c].net:0},ret=function(c){return R[c]&&R[c].u?R[c].b/R[c].u:0},sk=Object.keys(CO).filter(function(s){return CO[s]});
  var rAll=(function(){var u=0,b=0;Object.keys(R).forEach(function(c){u+=R[c].u;b+=R[c].b});return u?b/u:0})(),shopM=C.shop?C.shop.net/am.length:0;
  sk.forEach(function(s){var h0=null;['allegro','shop'].forEach(function(c){var k=K[c+'|'+s],f=(F[s]||{}).PL;if(!k&&c==='allegro')return;if(!k&&!(f&&f.site_price_net_pln))return;
      var o={cost:CO[s],r:ret(c),ads:ads(c),tar:c==='shop'&&shopM?PRA.tariff/shopM:0,fix:c==='shop'?PRA.payFix:0,kc:c==='shop'?PRA.pay*(1+PRV.PL):k.cn?k.com/k.cn:null,kp:k&&k.net?Math.max(0,k.pro/k.net):0,del:k&&k.du?k.del/k.du:c==='shop'&&f?+f.best_pln:null,hand:k?k.hand/k.u:null,paid:k?k.paid/k.u:0};
      if(o.hand==null)o.hand=h0||0;else h0=h0||o.hand;var w={ch:c,sku:s,key:c+'|'+s,o:o,cur:Math.round((prAvg30(c,s,CO[s])||(k?k.last.p:+f.site_price_net_pln))*(1+PRV.PL)),vat:PRV.PL,pace:k?k.pace:0,st:SI[s]||null,miss:[]};
      if(o.kc==null)w.miss.push('комісії');if(o.del==null)w.miss.push('доставки');if(!w.miss.length){w.L=prLine(o);w.min=prMin(w.L,o.cost,PRA.min,w.vat);w.pmin=prMin(w.L,o.cost,PRA.promo,w.vat)}
      prAdv(w);rows[c].push(w)});
    var E=[];Object.keys(F[s]||{}).forEach(function(cc){var f=F[s][cc];if(!PRN[cc]||!f||f.best_pln==null)return;var g=1+PRV[cc];[['Amazon',{cost:CO[s],r:rAll,ads:PRA.amzAds*g,tar:0,fix:0,kc:PRA.amz*g,kp:0,del:+f.best_pln,hand:h0||0,paid:0,ret:PRA.amzRet*PRA.fx}],['Сайт',{cost:CO[s],r:rAll,ads:ads('shop'),tar:0,fix:PRA.payFix,kc:PRA.pay*g,kp:0,del:+f.best_pln,hand:h0||0,paid:0}]].forEach(function(x){var L=prLine(x[1]);E.push({w:x[0],cc:cc,L:L,o:x[1],vat:PRV[cc],del:+f.best_pln,min:prMin(L,CO[s],PRA.min,PRV[cc])/PRA.fx,pmin:prMin(L,CO[s],PRA.promo,PRV[cc])/PRA.fx})})});
    E=E.filter(function(e){return e.min>0});if(E.length){E.sort(function(a,b){return b.min-a.min});rows.eu.push({ch:'eu',sku:s,key:'eu|'+s,E:E,L:E[0].L,o:E[0].o,vat:E[0].vat,min:E[0].min,pmin:E[0].pmin,cur:null,miss:['поточної ціни'],pace:0,st:SI[s]||null,adv:null})}});
  return PRm={u:UE,c:COST,t:DT,s:ST,rows:rows,ads:{allegro:ads('allegro'),shop:ads('shop')},months:am}}
function prAdv(w){w.adv=null;if(w.miss.length||!w.min)return;var s=w.st,q=s?+s.stock||0:0,n;
  if(w.cur<w.min-.5){w.adv={d:1,p:pr89(w.min),t:'Нижче межі 50 %'};return}
  if(s&&s.action==='raise_price'&&q>0){var up=pr89(w.cur*(1+PRA.step)),dn=pr89(w.cur*(1+PRA.step),1);n=dn>w.cur&&w.cur*(1+PRA.step)-dn<up-w.cur*(1+PRA.step)?dn:up;w.adv={d:1,p:n,t:'Закінчиться '+dm(s.endsOn)+', '+(s.nextArrivalDate?'поставка '+dm(s.nextArrivalDate):'поставки немає'),pre:1};return}
  if(s&&(s.zone==='surplus'||s.zone==='clearance')&&q>0){n=pr89(Math.max(w.min,w.cur*(1-PRA.step)));if(n<w.cur)w.adv={d:-1,p:n,t:'Надлишок'+(s.monthsOfStock?': запасу на '+nf(s.monthsOfStock,0)+' міс.':''),pre:1}}}
function prNet(w,p){return p*(w.ch==='eu'?PRA.fx:1)/(1+w.vat)}
function prEarn(w,p){return w.L&&p>0?w.L.a*prNet(w,p)+w.L.b:null}
function prPc(w,p){var e=prEarn(w,p);return e==null?null:e/w.o.cost}
function mpM(v,c){return prM(v,c.eu?'eu':'')}
function mpDot(c){return '<i class="mqd'+(c.ring?' o':'')+'" style="--k:'+CH_COLOR[c.c]+'"></i>'}
