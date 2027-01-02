/* ===== ПРОБНА ВЕРСІЯ: наскрізний період, продажі з фільтрами, тривоги ===== */
var GBAR={cre:'w7 cur prev q3 c',crt:'w7 cur prev q3 c',acq:'cur prev q3 y c',adsm:'cur prev q3 y c',free:'cur prev q3 y c',sales:'cur prev q3 y c',goods:'cur prev q3 y',abc:'cur prev q3 y',funnel:'cur prev q3 y',soc:'cur prev q3 y',europe:'cur prev q3 y'},GNOTE='';
var CRCARD=0;function crTab(){return S.tab==='cre'||S.tab==='crt'}
function PK(){return (crTab()&&!S.card)||CRCARD||(S.card&&S.card.charAt(0)==='c')?'cg':'gp'}
function crCardBar(){var t=S.tab;S.tab='cre';CRCARD=1;var h;try{h=gBar()}finally{CRCARD=0;S.tab=t}return h}
var CRUNTIL=null;function crUntil(){return CRUNTIL||addDays(D.meta.current.to,-1)}
function gEff(){var p=S[PK()]||'prev',c=GBAR[S.tab];return !c||c.split(' ').indexOf(p)>=0?p:'prev'}
function gLast(){return closed().slice(-1)[0]||curM()}
function gRange(){var p=S[PK()]||'prev',c=D.meta.current;if(p==='w7'){var u=crUntil();return {from:addDays(u,-6),to:u}}
  if(p==='cur')return c;if(p==='q3')return pRange('q3');
  if(p==='y'){var f=c.to.slice(0,4)+'-01-01';if(f<D.meta.dataFrom)f=D.meta.dataFrom;return {from:f,to:c.to}}
  if(p==='c'&&S.gf&&S.gt){var a=S.gf<S.gt?S.gf:S.gt,b=S.gf<S.gt?S.gt:S.gf;if(a<D.meta.dataFrom)a=D.meta.dataFrom;if(b>c.to)b=c.to;if(a>b)a=b;return {from:a,to:b}}
  return mRange(gLast())}
function gDays(r){return Math.round((new Date(r.to+'T00:00:00')-new Date(r.from+'T00:00:00'))/864e5)+1}
function mLen(m){return new Date(+m.slice(0,4),+m.slice(5,7),0).getDate()}
function shiftD(d,n){var m=ym(d),t=addM(m,n),day=+d.slice(8,10),last=day===mLen(m),k=last?mLen(t):Math.min(day,mLen(t));return t+'-'+(k<10?'0':'')+k}
function gCmp(){var c=S.cmp;return c==='0'?'0':c==='y'?'y':'m'}
function gStep(){return (S[PK()]||'prev')==='q3'?3:1}
function gShift(mode){var p=S[PK()]||'prev';if(mode==='m'&&p==='y')return null;var r=gRange(),n=mode==='y'?-12:-gStep();return {from:shiftD(r.from,n),to:shiftD(r.to,n)}}
function gPrev(mode){mode=mode||gCmp();if(mode==='0')return null;var q=gShift(mode);return q&&q.from>=D.meta.dataFrom?q:null}
function gLab(){var p=S[PK()]||'prev';return p==='w7'?'Останні 7 днів':p==='cur'?'Цей місяць':p==='q3'?'3 місяці':p==='y'?'Цей рік':p==='c'?'Вибрані дати':cap(mName(gLast()))}
function gSpan(r){return r.from===r.to?dmy(r.from):dm(r.from)+' – '+dmy(r.to)}
var GX='';
function dd(lab,val,items,o){o=o||{};var dis=o.dis;
  var m=dis?'':'<div class="ddm'+(o.wide?' wide':'')+'">'+items.map(function(x){return '<button class="ddi'+(x.on?' on':'')+(x.dim?' dim':'')+'"'+(x.dim&&!x.on?' disabled':' data-set="'+esc(x.set)+'"')+'>'+esc(x.t)+(x.s?'<small>'+esc(x.s)+'</small>':'')+'</button>'}).join('')+(o.extra||'')+'</div>';
  return '<div class="dd'+(dis?' dis':'')+'"><button class="ddb" type="button"'+(dis?' disabled':' data-dd="1"')+'><span class="ddl">'+lab+'</span><b>'+esc(val)+'</b><i class="ddc"></i></button>'+m+'</div>'}
var CAL={m:null,a:null};
function calM(m){var f=m+'-01',d0=(new Date(f+'T00:00:00').getDay()+6)%7,n=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),r=gRange(),lo=D.meta.dataFrom,hi=D.meta.current.to,h='<div class="calm"><div class="calt">'+cap(mName(m))+' '+m.slice(0,4)+'</div><div class="calg">'+['пн','вт','ср','чт','пт','сб','нд'].map(function(x){return '<span class="calw">'+x+'</span>'}).join('');
  for(var i=0;i<d0;i++)h+='<span></span>';
  for(var k=1;k<=n;k++){var d=m+'-'+(k<10?'0':'')+k,off=d<lo||d>hi,a=CAL.a,inr=a?d===a:(S[PK()]==='c'&&d>=r.from&&d<=r.to),edge=a?d===a:(S[PK()]==='c'&&(d===r.from||d===r.to));
    h+=off?'<span class="cald off">'+k+'</span>':'<button type="button" class="cald'+(inr?' in':'')+(edge?' edge':'')+'" data-cal="'+d+'">'+k+'</button>'}
  return h+'</div></div>'}
function calHtml(){var lo=ym(D.meta.dataFrom),m=CAL.m||ym(gRange().to);if(addM(m,-1)<lo)m=addM(lo,1);if(m>ym(D.meta.current.to))m=ym(D.meta.current.to);CAL.m=m;var p=addM(m,-1);
  return '<div class="cal"><div class="calh"><button type="button" class="caln" data-caln="-1"'+(p<=lo?' disabled':'')+'>‹</button><span>'+(CAL.a?'Тепер виберіть кінцеву дату':'Виберіть початкову дату')+'</span><button type="button" class="caln" data-caln="1"'+(m>=ym(D.meta.current.to)?' disabled':'')+'>›</button></div><div class="calms">'+calM(p)+calM(m)+'</div></div>'}
function calRedraw(){var c=document.querySelector('.cal');if(c)c.outerHTML=calHtml()}
document.addEventListener('click',function(e){
  var n=e.target.closest('[data-caln]');if(n){e.stopPropagation();CAL.m=addM(CAL.m,+n.dataset.caln);calRedraw();return}
  var c=e.target.closest('[data-cal]');if(c){e.stopPropagation();var d=c.dataset.cal;if(!CAL.a){CAL.a=d;calRedraw();return}
    var a=CAL.a<d?CAL.a:d,b=CAL.a<d?d:CAL.a;CAL.a=null;S.gf=a;S.gt=b;go(PK()+'=c',false);return}
  var b=e.target.closest('[data-dd]');if(b){e.stopPropagation();var w=b.parentNode,op=w.classList.contains('open');document.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open')});if(!op){w.classList.add('open');CAL.a=null;CAL.m=null;calRedraw()}return}
  if(!e.target.closest('.ddm'))document.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open')})},true);
/* коротка назва порівняння (правило Ігоря 21.12: лише потрібні слова) */
var MGEN=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
function cmpShort(cm,q){if(cm==='0')return 'без порівняння';if(!q)return 'немає даних для порівняння';
  var y=+q.from.slice(0,4),m=+q.from.slice(5,7),full=q.from.slice(8)==='01'&&q.to.slice(0,7)===q.from.slice(0,7)&&+q.to.slice(8)===new Date(y,m,0).getDate();
  if(full)return 'проти '+MGEN[m-1]+(y!==new Date().getFullYear()?' '+y:'');
  return 'проти '+dm(q.from)+'–'+dm(q.to)+(q.to.slice(0,4)!==String(new Date().getFullYear())?'.'+q.to.slice(0,4):'')}
function gBar(){var p=gEff(),cap0=GBAR[S.tab].split(' '),r=gRange(),q=gPrev();
  var it=[['w7','Останні 7 днів'],['cur','Цей місяць'],['prev','Минулий місяць'],['q3','3 місяці'],['y','Цей рік']].filter(function(x){return cap0.indexOf(x[0])>=0});
  var val=p==='c'?gSpan(r):(it.filter(function(x){return x[0]===p})[0]||it[0])[1];
  var items=it.map(function(x){return {t:x[1],on:p===x[0],set:PK()+'='+x[0]}});
  var h='<div class="gbar">'+dd('',val,items,{extra:cap0.indexOf('c')>=0?'<div class="ddsep">Свої дати</div>'+calHtml():'',wide:cap0.indexOf('c')>=0});
  var qm=gPrev('m'),qy=gPrev('y'),cm=gCmp(),ml=gStep()>1?'Попередні 3 місяці':'Попередній місяць',okm=(S[PK()]||'prev')!=='y';
  var cre=crTab();if(cre&&GX&&!CRCARD){h+=GX;GX=''}
  if(S.tab==='sales'||cre&&!CRCARD)h+=dd('',cre?(cm==='0'||!q?'без порівняння':'проти '+dm(q.from)+'–'+dm(q.to)):cmpShort(cm,q),(okm?[{t:ml,s:qm?gSpan(qm):'немає даних',dim:!qm,on:cm==='m',set:'cmp=m'}]:[]).concat([{t:'Попередній рік',s:qy?gSpan(qy):'даних ще немає',dim:!qy,on:cm==='y',set:'cmp=y'},{t:'Не порівнювати',on:cm==='0',set:'cmp=0'}]));
  return h+'</div>'+(GX&&!CRCARD?'<div class="gbar">'+GX+'</div>':'')}
document.addEventListener('change',function(e){var i=e.target.closest&&e.target.closest('input[data-gd]');if(!i||!i.value)return;var r=gRange();S.gf=i.dataset.gd==='f'?i.value:r.from;S.gt=i.dataset.gd==='t'?i.value:r.to;S[PK()]='c';history.replaceState(null,'',toHash());render()});
/* перед кожним малюванням: старі адреси, старі ключі періоду, перевірка фільтрів, дані для тривог */
function novaPre(){GNOTE='';GX='';
  if(!S.card&&['home','months','msources','ads','mgoods','econ'].indexOf(S.tab)>=0)S.tab='sales';
  var p=gEff(),l=gLast(),k=p==='cur'?curM():p==='q3'?'q3':p==='y'?'y':l;
  S.m=S.ue=S.ep=S.fp=S.sp=k;
  if(S.fc&&CH_ORDER.indexOf(S.fc)<0)S.fc=null;if(!S.fc)S.fs=null;
  if(S.fs&&sSources(S.fc,{from:D.meta.dataFrom,to:D.meta.current.to},null).indexOf(S.fs)<0)S.fs=null;
  alLoad();stLoad();ueLoad();euLoad('q3',pRange('q3'))}

