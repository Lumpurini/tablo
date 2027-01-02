/* ---------- графіки ---------- */
var gid=0;
function tipAttr(title,rows,text){return ' data-tip="'+esc(JSON.stringify({t:title,r:rows||[],x:text||''}))+'"'}
function axis(max,min){var span=(max-min)||1,step=Math.pow(10,Math.floor(Math.log10(span/4))),k=span/4/step;step*=k>5?10:k>2?5:k>1?2:1;var t=[],s=Math.ceil(min/step)*step;for(var x=s;x<=max+1e-9;x+=step)t.push(x);return t}
function short(x){if(Math.abs(x)<1e-9)x=0;var a=Math.abs(x);return a>=1000?nf(x/1000,a>=10000?0:1)+' тис':nf(x)}
/* Стовпчики: stacked=true — частини одна над одною; інакше поруч. fade — індекси неповних місяців */
function bars(o){var W=o.w||640,H=o.h||260,L=60,R=8,T=20,B=34,cats=o.cats,ser=o.series,n=cats.length,stk=o.stacked!==false;
  var max=0,min=0;cats.forEach(function(_,i){var p=0,ng=0;ser.forEach(function(s){var x=s.values[i]||0;if(stk){if(x>=0)p+=x;else ng+=x}else{max=Math.max(max,x);min=Math.min(min,x)}});if(stk){max=Math.max(max,p);min=Math.min(min,ng)}});
  if(max<=0)max=1;var ticks=axis(max*1.08,min),top=Math.max(max*1.08,ticks[ticks.length-1]),bot=Math.min(min,ticks[0]);
  var y=function(x){return T+(H-T-B)*(1-(x-bot)/(top-bot))},bw=(W-L-R)/n,g='',id='g'+(++gid);
  var defs='<defs>'+ser.map(function(s,k){return '<linearGradient id="'+id+'_'+k+'" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="'+s.color+'" stop-opacity=".55"/><stop offset="1" stop-color="'+s.color+'"/></linearGradient>'}).join('')+'</defs>';
  ticks.forEach(function(t){g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t)+'" y2="'+y(t)+'"/><text x="'+(L-8)+'" y="'+(y(t)+5)+'" text-anchor="end">'+short(t)+'</text>'});
  cats.forEach(function(c,i){var x0=L+bw*i,w=Math.min(bw*0.62,64),xx=x0+(bw-w)/2,rows=ser.map(function(s){return [s.name,(o.fmt||money)(s.values[i]||0),s.color]});
    if(o.tipExtra)rows=rows.concat(o.tipExtra(i));
    var op=o.fade&&o.fade.indexOf(i)>=0?' opacity=".5"':'';
    g+='<g class="hit"'+tipAttr((o.tips?o.tips[i]:c)+(o.fade&&o.fade.indexOf(i)>=0?' (неповний)':''),rows)+op+'><rect x="'+x0+'" y="'+T+'" width="'+bw+'" height="'+(H-T-B)+'" fill="transparent"/>';
    if(stk){var up=0,dn=0;ser.forEach(function(s,k){var x=s.values[i]||0;if(!x)return;var a,b;if(x>=0){a=up;up+=x;b=up}else{a=dn+x;b=dn;dn+=x}
        g+='<rect x="'+xx+'" width="'+w+'" y="'+y(b)+'" height="'+Math.max(1,y(a)-y(b)-1.5)+'" rx="4" fill="url(#'+id+'_'+k+')"/>'})}
    else{var sw=w/ser.length;ser.forEach(function(s,k){var x=s.values[i]||0,a=Math.min(0,x),b=Math.max(0,x);
        g+='<rect x="'+(xx+sw*k)+'" width="'+(sw-2)+'" y="'+y(b)+'" height="'+Math.max(1,y(a)-y(b))+'" rx="4" fill="url(#'+id+'_'+k+')"'+(s.dash?' fill-opacity=".45"':'')+'/>'})}
    if(o.top){var tt=o.top(i);if(tt){var tv=stk?ser.reduce(function(a,s){return a+Math.max(0,s.values[i]||0)},0):Math.max.apply(null,ser.map(function(s){return s.values[i]||0}));g+='<text x="'+(x0+bw/2)+'" y="'+(y(tv)-6)+'" text-anchor="middle" style="fill:var(--fg);font-weight:600">'+tt+'</text>'}}
    g+='<text x="'+(x0+bw/2)+'" y="'+(H-9)+'" text-anchor="middle">'+esc(c)+'</text></g>'});
  if(bot<0)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="var(--q5)"/>';
  return '<svg viewBox="0 0 '+W+' '+H+'">'+defs+g+'</svg>'+legend(ser)}
function legend(ser){return ser.length>1?'<div class="legend">'+ser.map(function(s){return '<span><i style="background:'+s.color+'"></i>'+esc(s.name)+'</span>'}).join('')+'</div>':''}
/* Лінія наростаючим підсумком: цей місяць суцільною, минулий пунктиром */
function cumLine(curArr,prevArr,labC,labP){var W=640,H=260,L=60,R=12,T=16,B=34,n=Math.max(curArr.length,prevArr.length,28);
  var max=Math.max.apply(null,curArr.concat(prevArr).concat([1]))*1.08,ticks=axis(max,0),top=Math.max(max,ticks[ticks.length-1]);
  var x=function(i){return L+(W-L-R)*i/(n-1)},y=function(val){return T+(H-T-B)*(1-val/top)},g='',id='g'+(++gid);
  ticks.forEach(function(t){g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t)+'" y2="'+y(t)+'"/><text x="'+(L-8)+'" y="'+(y(t)+5)+'" text-anchor="end">'+short(t)+'</text>'});
  [1,5,10,15,20,25,n].forEach(function(d){if(d<=n)g+='<text x="'+x(d-1)+'" y="'+(H-9)+'" text-anchor="middle">'+d+'</text>'});
  function path(a){return a.map(function(val,i){return (i?'L':'M')+x(i).toFixed(1)+' '+y(val).toFixed(1)}).join('')}
  g+='<path d="'+path(prevArr)+'" fill="none" stroke="var(--c-prev)" stroke-width="2" stroke-dasharray="5 5"/>';
  if(curArr.length){g+='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c-sales)" stop-opacity=".4"/><stop offset="1" stop-color="var(--c-sales)" stop-opacity="0"/></linearGradient></defs>';
    g+='<path d="'+path(curArr)+'L'+x(curArr.length-1)+' '+y(0)+'L'+x(0)+' '+y(0)+'Z" fill="url(#'+id+')"/><path d="'+path(curArr)+'" fill="none" stroke="var(--c-sales)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    g+='<circle cx="'+x(curArr.length-1)+'" cy="'+y(curArr[curArr.length-1])+'" r="4.5" fill="var(--c-sales)" stroke="var(--panel)" stroke-width="2"/>'}
  for(var i=0;i<n;i++){var rows=[];if(i<curArr.length)rows.push([labC,money(curArr[i]),'var(--c-sales)']);if(i<prevArr.length)rows.push([labP,money(prevArr[i]),'var(--c-prev)']);
    g+='<rect class="hit"'+tipAttr((i+1)+' число, з початку місяця',rows)+' x="'+(x(i)-(W-L-R)/(n-1)/2)+'" y="'+T+'" width="'+((W-L-R)/(n-1))+'" height="'+(H-T-B)+'" fill="transparent"/>'}
  return '<svg viewBox="0 0 '+W+' '+H+'">'+g+'</svg>'+legend([{name:labC,color:'var(--c-sales)'},{name:labP+' (пунктир)',color:'var(--c-prev)'}])}

var RPAL=['var(--q2)','var(--q37)','var(--q24)','var(--q38)','var(--q4)','var(--q39)','var(--q10)','var(--q24)','var(--q40)','var(--q41)'];
function ring(items,center,sub){items=items.filter(function(x){return x.value>0});var tot=items.reduce(function(a,x){return a+x.value},0);if(!tot)return '<div class="mut">Немає даних</div>';
  var R=92,r=63,cx=110,cy=110,a=-Math.PI/2,pad=items.length>1?0.03:0,g='';
  items.forEach(function(x,i){var col=x.color||RPAL[i%RPAL.length];x.color=col;var span=Math.min(x.value/tot*2*Math.PI,2*Math.PI-0.001),a0=a+pad/2,a1=a+span-pad/2;a+=span;if(a1<=a0)a1=a0+0.001;
    var lg=(a1-a0)>Math.PI?1:0,p=function(rad,ang){return (cx+rad*Math.cos(ang)).toFixed(2)+' '+(cy+rad*Math.sin(ang)).toFixed(2)};
    g+='<path class="hit"'+tipAttr(x.name,[[x.tl||'Продажі',x.tv||money(x.value),col],['Частка',pct(x.value/tot),'transparent']])+' d="M'+p(R,a0)+'A'+R+' '+R+' 0 '+lg+' 1 '+p(R,a1)+'L'+p(r,a1)+'A'+r+' '+r+' 0 '+lg+' 0 '+p(r,a0)+'Z" fill="'+col+'"/>'});
  g+='<text x="'+cx+'" y="'+(cy-2)+'" text-anchor="middle" style="fill:var(--fg);font-size:20px;font-weight:600">'+center+'</text><text x="'+cx+'" y="'+(cy+18)+'" text-anchor="middle">'+(sub||'')+'</text>';
  return '<div class="ring"><svg viewBox="0 0 220 220">'+g+'</svg><div class="rl">'+items.map(function(x){return '<div><span><i style="background:'+x.color+'"></i>'+esc(x.name)+'</span><b>'+(x.tv?x.tv+' · ':'')+pct(x.value/tot)+'</b></div>'}).join('')+'</div></div>'}
function chanRing(r){return ring(channels().map(function(c){return {name:c,value:agg(r,isCh(c)).net,color:CH_COLOR[c]}}),short(agg(r).net)+' '+unit(),'продажі без ПДВ')}
function shopRing(r){var m={};D.daily.forEach(function(x){if(x.channel===SHOP&&inR(x.d,r)){var k=srcLabel(x);m[k]=(m[k]||0)+v(x.net)}});
  var it=Object.keys(m).map(function(k){return {name:k,value:m[k]}}).sort(function(a,b){return b.value-a.value});return ring(it,short(agg(r,isCh(SHOP)).net)+' '+unit(),'інтернет-магазин')}
