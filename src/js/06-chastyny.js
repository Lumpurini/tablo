/* ---------- частини сторінки ---------- */
function kpi(label,val,extra,sub){return '<div class="card"><div class="kl">'+label+'</div><div class="kv">'+val+(extra||'')+'</div><div class="ks">'+(sub||'')+'</div></div>'}
function card(title,desc,body,foot){return '<div class="card"><h3>'+title+'</h3><div class="desc">'+(desc||'')+'</div>'+body+(foot?'<div class="foot">'+foot+'</div>':'')+'</div>'}
function viewSwitch(){return '<div class="seg"><button data-set="view=ch" class="'+(S.view==='ch'?'on':'')+'">За каналами</button><button data-set="view=ty" class="'+(S.view==='ty'?'on':'')+'">За типом продажів</button></div>'}
function srcTable(r,q,qLabel,full){var t=S.view==='ch'?tree(r,q):types(r,q),sum=t.reduce(function(a,x){return a+x.net},0),sumP=t.reduce(function(a,x){return a+(x.prev||0)},0),sumS=t.reduce(function(a,x){return a+(x.spend||0)},0);
  var lim=D.meta.adLimitPct||10;
  var h='<div class="tw"><table><tr><th>'+(S.view==='ch'?'Канал / джерело':'Тип продажів')+'</th><th>Продажі</th><th>Частка</th>'+(S.view==='ch'?'<th>Замовлень</th>':'')+(full&&S.view==='ch'?'<th>Валовий прибуток</th>':'')+'<th>Реклама</th><th>Коефіцієнт</th><th>'+qLabel+'</th><th>Зміна</th>'+(S.view==='ch'?'<th></th>':'')+'</tr>';
  function tr(x,cls,inn,go){var c=x.spend>0?coef(x.sales,x.spend):'—';
    var share=cls==='ch'&&S.view==='ch'&&x.name==='Allegro'&&x.spend>0&&x.net>0?' <span class="pill '+(x.spend/x.net*100<=lim?'up':'down')+'" title="Частка реклами в продажах, ліміт '+lim+' %">'+nf(x.spend/x.net*100,1)+' %</span>':'';
    return '<tr class="'+cls+(go?' go" data-go="card=s:'+esc(x.name):'')+'"><td class="'+(inn?'in':'')+'">'+(cls==='ch'&&CH_COLOR[x.name]?'<span class="dot" style="background:'+CH_COLOR[x.name]+'"></span>':'')+(go?'<span class="lnk">'+esc(x.name)+'</span>':esc(x.name))+'</td><td>'+money(x.net)+'</td><td class="mut">'+pct(sum?x.net/sum:null)+'</td>'+(S.view==='ch'?'<td>'+(x.orders==null?'<span class="mut">—</span>':num(x.orders))+'</td>':'')+(full&&S.view==='ch'?'<td>'+money(cls==='ch'?x.gp:x.gp)+'</td>':'')+'<td>'+(x.spend>0?money(x.spend)+share:'<span class="mut">—</span>')+'</td><td>'+c+'</td><td class="mut">'+(x.prev==null?'—':money(x.prev))+'</td><td>'+(x.prev==null?'':delta(x.net,x.prev))+'</td>'+(S.view==='ch'?'<td>'+(go?'<span class="open">Картка →</span>':'')+'</td>':'')+'</tr>'}
  t.forEach(function(x){if(S.view==='ty'&&!x.net&&!x.prev)return;h+=tr(x,'ch',false,S.view==='ch');x.kids.forEach(function(k){if(k.net||k.prev||k.spend)h+=tr(k,'',true,false)})});
  h+='<tr class="sum"><td>Разом</td><td>'+money(sum)+'</td><td></td>'+(S.view==='ch'?'<td>'+num(orders(r))+'</td>':'')+(full&&S.view==='ch'?'<td>'+money(agg(r).gp)+'</td>':'')+'<td>'+(sumS?money(sumS):'—')+'</td><td></td><td class="mut">'+money(sumP)+'</td><td>'+delta(sum,sumP)+'</td>'+(S.view==='ch'?'<td></td>':'')+'</tr></table></div>';
  return h}
function missing(t){return ''}
function monthChips(withCur){var c=closed().slice(),cm=curM();if(withCur)c.push(cm);return '<div class="mtop"><span class="navl">Місяць</span><div class="seg segm">'+c.map(function(m){return '<button data-set="m='+m+'" class="'+(S.m===m?'on':'')+'">'+cap(mName(m))+(partialFirst(m)?'*':'')+' '+m.slice(0,4)+(m===cm?' (зараз)':'')+'</button>'}).join('')+'</div></div>'}
function cmpRing(label,a,b,fmt,col,an,bn,neutral){var mx=Math.max(a,b,0)||1,R1=64,R2=46,C1=2*Math.PI*R1,C2=2*Math.PI*R2,fa=Math.max(0,a)/mx,fb=Math.max(0,b)/mx;
  var d=b>0?(a-b)/b:null,dt=d==null?'—':(d>=0?'+':'−')+nf(Math.abs(d)*100,Math.abs(d)<0.1?1:0)+' %',dc=d==null||neutral?'var(--fg)':d>=0?'var(--ok)':'var(--bad)';
  var g='<circle cx="80" cy="80" r="'+R1+'" fill="none" stroke="var(--panel2)" stroke-width="13"/><circle cx="80" cy="80" r="'+R2+'" fill="none" stroke="var(--panel2)" stroke-width="13"/>'+
    '<circle cx="80" cy="80" r="'+R1+'" fill="none" stroke="'+col+'" stroke-width="13" stroke-linecap="round" stroke-dasharray="'+(C1*fa).toFixed(1)+' '+C1.toFixed(1)+'" transform="rotate(-90 80 80)"/>'+
    '<circle cx="80" cy="80" r="'+R2+'" fill="none" stroke="'+col+'" stroke-opacity=".38" stroke-width="13" stroke-linecap="round" stroke-dasharray="'+(C2*fb).toFixed(1)+' '+C2.toFixed(1)+'" transform="rotate(-90 80 80)"/>'+
    '<text x="80" y="86" text-anchor="middle" style="font-size:22px;font-weight:700;fill:'+dc+'">'+dt+'</text>';
  return '<div class="card cring"'+tipAttr(label,[[cap(an),fmt(a),col],[cap(bn),fmt(b),'transparent']])+'><div class="kl">'+label+'</div><svg viewBox="0 0 160 160">'+g+'</svg>'+
    '<div class="crl"><div><i style="background:'+col+'"></i>'+cap(an)+'<b>'+fmt(a)+'</b></div><div class="mut"><i style="background:'+col+';opacity:.38"></i>'+cap(bn)+'<b>'+fmt(b)+'</b></div></div></div>'}
function monthChipsSide(){var c=closed();return '<div class="sctl"><div class="g">'+c.map(function(m){return '<button class="chip'+(S.m===m?' on':'')+'" data-set="m='+m+'">'+cap(mName(m))+(partialFirst(m)?'*':'')+' '+m.slice(2,4)+'</button>'}).join('')+'</div></div>'}
function prevOf(m){var a=months(),i=a.indexOf(m);return i>0?a[i-1]:null}
/* Періоди: три останні закриті місяці, «3 місяці» (q3), «Рік» (y) */
function addM(m,k){var y=+m.slice(0,4),mo=+m.slice(5,7)-1+k;y+=Math.floor(mo/12);mo=((mo%12)+12)%12;return y+'-'+('0'+(mo+1)).slice(-2)}
function shownM(){return closed().slice(-3)}
function isP(p){return p==='q3'||p==='y'}
function pRange(p){var c=closed(),l=c[c.length-1]||curM();if(p==='q3'){var sm=shownM();return {from:sm[0]+'-01',to:mRange(l).to}}
  if(p==='y'){var f=addM(l,-11)+'-01';if(f<D.meta.dataFrom)f=D.meta.dataFrom;return {from:f,to:mRange(l).to}}
  return p===curM()?D.meta.current:mRange(p)}
function pPrev(p){if(p==='y')return null;if(p==='q3'){var sm=shownM(),f=addM(sm[0],-3)+'-01';return f>=D.meta.dataFrom?{from:f,to:mRange(addM(sm[0],-1)).to}:null}
  if(p===curM())return D.meta.previous;var pm=prevOf(p);return pm&&!partialFirst(pm)?mRange(pm):null}
function pName(p){if(p==='q3'){var sm=shownM();return mName(sm[0])+' – '+mName(sm[sm.length-1])+' '+sm[sm.length-1].slice(0,4)}if(p==='y'){var r=pRange('y');return 'рік: '+dmy(r.from)+' – '+dmy(r.to)}return mName(p)+' '+p.slice(0,4)}
function pPrevTo(p){return p==='q3'?'попередніх 3 місяців':p===curM()?'тих самих днів '+mName(prevOf(p),MG):mName(prevOf(p),MG)}
function pPrevName(p){return p==='q3'?'Попередні 3 місяці':p===curM()?cap(mName(prevOf(p)))+', ті самі дні':cap(mName(prevOf(p)))}
var ARCH_TO='2026-08-16';function archNote(r,q){var a=(r&&r.from<=ARCH_TO)||(q&&q.from<=ARCH_TO);return a?(' До 16.08 — архів '+CFG.ops+': продажі й замовлення є, джерел покупців немає; з реклами за ці місяці є лише Google (з 15.06), тому поділ «з рекламою / без реклами» там неповний.'):''}
function pWhy(p,q){if(q)return '';if(p==='y')return 'За рік без порівняння.';if(p==='q3')return 'Порівняння з попередніми трьома місяцями з\'явиться, коли в базі будуть повні дані за них.';var pm=prevOf(p);return pm?cap(mName(pm))+' у базі неповний (дані з '+dmy(D.meta.dataFrom)+'), тому без порівняння.':''}
/* Перемикач періоду на сторінці. ok(p) — чи є дані; withCur — додати поточний місяць */
function periodSeg(key,cur,ok,withCur){return '';var it=shownM().slice().reverse().map(function(m){return [m,cap(mName(m))]});if(withCur)it.unshift([curM(),'Цей місяць']);it.push(['q3','3 місяці'],['y','Рік']);
  return '<div class="mtop"><div class="seg segm">'+it.map(function(x){var a=!ok||ok(x[0]);return '<button '+(a?'data-set="'+key+'='+x[0]+'"':'disabled title="Чекаємо дані"')+' class="'+(cur===x[0]?'on':'')+(a?'':' off')+'">'+x[1]+(a?'':' <small>чекаємо дані</small>')+'</button>'}).join('')+'</div></div>'}
/* Плитка з кільцем: позначка внизу = рівень порівняння (половина кільця), повне кільце = удвічі більше */
function ringKpi(o){var hasB=o.b!=null&&o.b>0,d=hasB?delta(o.a,o.b):'';if(o.neutral)d=d.replace(/pill (up|down)/,'pill na');
  var mx=Math.max(o.a||0,hasB?o.b:0,0)||1;function bar(lab,val,col,cls){return '<div class="kb'+(cls||'')+'"><div class="kbh"><span class="kbl">'+lab+'</span><b>'+o.fmt(val)+'</b></div><span class="kbt"><i style="width:'+Math.max(1.5,Math.max(0,val)/mx*100).toFixed(1)+'%;background:'+col+'"></i></span></div>'}
  return '<div class="card rk"><div class="kl">'+o.l+'</div><div class="kv">'+(o.a<0?'<span class="negv">'+o.fmt(o.a)+'</span>':o.fmt(o.a))+(hasB?d:'')+'</div>'+
    (hasB?'<div class="kbs">'+bar(o.an,o.a,o.col)+bar(o.bn,o.b,'var(--c-prev)',' prev')+'</div>':'<div class="ks">без порівняння</div>')+(o.sub?'<div class="ks">'+o.sub+'</div>':'')+'</div>'}
function ringNote(to){return ''}

/* Аватар людини: мальована дитяча голівка, стабільна для кожної пошти (хеш), хлопчик або дівчинка за полем sex */
function avHash(t){var h=2166136261;t=String(t||'');for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function avatarSvg(seed,sex){var h=avHash(seed),pk=function(a,k){return a[(h>>>k)%a.length]};
  var bg=pk(['#fde2cf','#d9eef0','#e6e0f5','#fbe3ea','#e2f0d9','#fff1c9','#dfe9fb'],0),skin=pk(['#f6d3b3','#eec29a','#d9a47a','#f9dcc4','#c98d64'],3),
      hair=pk(['#3b2a20','#6b4226','#a0652d','#e0b34a','#1f1a17','#c2462e'],6),st=(h>>>9)%3,girl=sex==='f',ey=(h>>>12)%2;
  var g='<circle cx="32" cy="32" r="32" fill="'+bg+'"/>';
  if(girl){if(st===0)g+='<path d="M14 30c0-14 8-20 18-20s18 6 18 20v20H14z" fill="'+hair+'"/>';if(st===1)g+='<circle cx="13" cy="31" r="6" fill="'+hair+'"/><circle cx="51" cy="31" r="6" fill="'+hair+'"/>';if(st===2)g+='<circle cx="32" cy="9" r="6.5" fill="'+hair+'"/>'}
  g+='<rect x="27" y="44" width="10" height="8" rx="3" fill="'+skin+'"/><path d="M14 64c2-9 9-13 18-13s16 4 18 13z" fill="'+pk(['#4f8f8f','#eb7542','#8b6fc9','#e8a33d','#5b8def','#d4688b'],15)+'"/>';
  g+='<circle cx="32" cy="31" r="15" fill="'+skin+'"/><circle cx="17" cy="32" r="3" fill="'+skin+'"/><circle cx="47" cy="32" r="3" fill="'+skin+'"/>';
  if(girl)g+='<path d="M17 29c0-10 6-15 15-15s15 5 15 15c-5-1-10-4-12-8-3 5-10 8-18 8z" fill="'+hair+'"/>';
  else g+=[ '<path d="M17 29c0-10 6-14 15-14s15 4 15 14c-4-3-9-5-15-5s-11 2-15 5z" fill="'+hair+'"/>',
            '<path d="M17 28l2-7 4 3 3-7 4 5 4-6 3 6 4-4 2 6 3 1c-2-9-8-12-14-12s-13 3-15 15z" fill="'+hair+'"/>',
            '<path d="M17 29c0-9 6-14 15-14s15 5 15 14c-7 0-14-2-19-7-2 3-6 6-11 7z" fill="'+hair+'"/>'][st];
  g+=ey?'<circle cx="26.5" cy="32" r="2" fill="#2b211c"/><circle cx="37.5" cy="32" r="2" fill="#2b211c"/>':'<path d="M24.5 32.5q2-2.5 4 0M35.5 32.5q2-2.5 4 0" stroke="#2b211c" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  g+='<circle cx="23" cy="37" r="2.4" fill="#f4a3a3" opacity=".6"/><circle cx="41" cy="37" r="2.4" fill="#f4a3a3" opacity=".6"/><path d="M28 38.5q4 3.5 8 0" stroke="#7a3b2e" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+g+'</svg>'}
function userBlock(){var u=window.TABLO_USER;if(!u)return '';var nm=u.name||u.email||'';
  return '<div class="usr" title="'+esc(u.email||'')+'"><span class="av">'+avatarSvg(u.email||nm,u.sex)+'</span><span class="un"><b>'+esc(nm)+'</b><span class="ubt">'+''+'<button data-go="tab=cab">Мій кабінет</button><button data-auth="out">Вийти</button></span></span></div>'}
function fresh(code){return ((D.meta.freshness||[]).filter(function(f){return f.code===code})[0]||{}).dataUntil||''}
function dm(d){return d?d.slice(8,10)+'.'+d.slice(5,7):'—'}
function adFresh(r){var mx=fresh('allegro_ads');if(!mx)D.adsDaily.forEach(function(x){if(x.channel==='Allegro'&&x.d>mx)mx=x.d});return mx&&mx<r.to?'; файл реклами є по '+mx.slice(8)+'.'+mx.slice(5,7)+', пізніші продажі поки всі стоять як «без реклами»':''}
function pageHome(){var M=D.meta,r=M.current,q=M.previous,pm=M.previousMonth,cm=ym(r.from),pmm=ym(pm.from);
  var a=total(r),b=total(q),f=total(pm),dTo=+r.to.slice(8);
  var dd=(+r.from.slice(8))+(r.from===r.to?'':'–'+(+r.to.slice(8))),to=dd+' '+mName(pmm,MG),an=cap(mName(cm)),bn=cap(mName(pmm));
  function rk(l,k,fmt,col,sub){return ringKpi({l:l,a:a[k],b:b[k],fmt:fmt,col:col,an:an,bn:bn,to:to,sub:sub})}
  var kp='<div class="grid rks">'+rk('Продажі без ПДВ','net',money,'var(--q2)','весь '+mName(pmm)+': '+money(f.net))+
    rk('Валовий прибуток','gp',money,'var(--q37)','маржа '+pct(a.net?a.gp/a.net:null))+
    rk('Замовлень','orders',num,'var(--q4)','весь '+mName(pmm)+': '+num(f.orders))+'</div>';
  function cum(m,upto){var arr=[],s=0,by={};D.daily.forEach(function(x){if(ym(x.d)===m)by[+x.d.slice(8)]=(by[+x.d.slice(8)]||0)+v(x.net)});for(var d=1;d<=upto;d++){s+=by[d]||0;arr.push(s)}return arr}
  var line=card('Як іде '+mName(cm),'Продажі без ПДВ наростаючим підсумком, по днях місяця',cumLine(cum(cm,dTo),cum(pmm,lastDay(pmm)),cap(mName(cm)),cap(mName(pmm))),
    'За '+dTo+' '+(dTo===1?'день':dTo<5?'дні':'днів')+' '+mName(cm,MG)+' продано '+money(a.net)+'. Увесь '+mName(pmm)+' — '+money(f.net)+'.');
  var dec=M.decades||[],cv=[],pv=[],cats=[];dec.forEach(function(d){var pe=('0'+d.prevEndDay).slice(-2),fd=('0'+d.fromDay).slice(-2);
    cats.push(d.fromDay+'–'+d.endDay+(d.started&&!d.complete?' (неповна, '+d.days+' дн.)':''));
    pv.push(agg({from:pmm+'-'+fd,to:pmm+'-'+pe}).net);cv.push(d.started?agg({from:cm+'-'+fd,to:cm+'-'+('0'+d.toDay).slice(-2)}).net:0)});
  var decC=card('Декади','Повна декада '+mName(pmm,MG)+' — орієнтир, який треба випередити',bars({cats:cats,stacked:false,series:[{name:cap(mName(pmm))+', повна декада',color:'var(--c-prev)',values:pv,dash:true},{name:cap(mName(cm)),color:'var(--c-sales)',values:cv}]}),
    'Різницю між декадами до 10–15 % не читаємо як сигнал: у них різна кількість сильних і слабких днів тижня.');
  var src='<div class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:flex-start"><div><h3>Канали і джерела</h3><div class="desc">'+cap(mName(cm))+', '+dayR(r)+'. Коефіцієнт — скільки продажів приніс один '+unit()+' реклами</div></div>'+viewSwitch()+'</div>'+srcTable(r,q,'Ті самі дні '+mName(pmm,MG),false)+missing(tree(r,q))+
    '<div class="note">Картка каналу з графіками по місяцях відкривається кнопкою «Картка →» або в меню ліворуч. Поділ Allegro «з рекламою / без реклами» — за даними кабінету Allegro Ads'+adFresh(r)+'. Як читати рекламу — на вкладці «Реклама».</div></div>';
  var chs=channels(),cb=card('Канали: '+mName(cm)+' проти тих самих днів '+mName(pmm,MG),'Продажі без ПДВ по каналах продажу',bars({cats:chs,stacked:false,series:[{name:cap(mName(pmm))+', ті самі дні',color:'var(--c-prev)',values:chs.map(function(c){return agg(q,isCh(c)).net}),dash:true},{name:cap(mName(cm)),color:'var(--c-sales)',values:chs.map(function(c){return agg(r,isCh(c)).net})}]}));
  var sm=S.sm&&(S.sm===cm||shownM().indexOf(S.sm)>=0)?S.sm:cm,smo=[cm].concat(shownM().slice().reverse());
  var cr=card('Частки каналів','Продажі без ПДВ по каналах за місяць','<div class="seg segm" style="margin:0 0 14px">'+smo.map(function(m){return '<button data-set="sm='+m+'" class="'+(sm===m?'on':'')+'">'+cap(mName(m))+(m===cm?' (зараз)':'')+'</button>'}).join('')+'</div>'+chanRing(sm===cm?r:mRange(sm)));
  return kp+'<div class="row">'+line+decC+'</div><div class="row">'+cb+cr+'</div>'+src}

