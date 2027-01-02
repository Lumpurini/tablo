
(function(){
'use strict';
var D=null, S={tab:'home',m:null,view:'ch',cur:'pln',card:null,cp:'7',cv:'total',so:'end',fp:'',ep:'',sp:'',sm:'',euc:'',ue:'',gp:'prev',gf:'',gt:'',cmp:'m',cg:'w7',cpl:'',cx:'',ft:'',fc:'',fs:'',alo:'',uc:'',wp:'',wc:'',wx:'0',wu:''};
var MN=['січень','лютий','березень','квітень','травень','червень','липень','серпень','вересень','жовтень','листопад','грудень'];
var MI=['січнем','лютим','березнем','квітнем','травнем','червнем','липнем','серпнем','вереснем','жовтнем','листопадом','груднем'];
var MG=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
var MS=['січ','лют','бер','кві','тра','чер','лип','сер','вер','жов','лис','гру'];
var SHOP=CFG.shop;
var CH_ORDER=CFG.channels.filter(function(c){return c.main}).map(function(c){return c.key});
/* КОЛЬОРИ КАНАЛІВ (правило Ігоря 12.12): кожен канал має один колір на всіх сторінках і в усіх темах; ці кольори вживаємо ЛИШЕ для каналів, не для показників. Новий канал = новий рядок тут. */
var CH_COLOR={},CHN={};CFG.channels.forEach(function(c){[c.key].concat(c.also||[]).forEach(function(k){CH_COLOR[k]=c.color});if(c.short)CHN[c.key]=c.short});
var MP=CFG.channels.filter(function(c){return c.type==='market'&&c.main}).map(function(c){return c.key});
/* у підписах канал зветься коротко, «Shopify» (Ігор 27.12) */
/* назви каналів живуть в одному місці, у довіднику бази (platform_channels, Ігор 27.12); тут лише запасні, доки він не відповів. Ключ «Інтернет-магазин» у даних не міняємо */
var CHP={};
function noMag(b){return JSON.parse(JSON.stringify(b).replace(/Магазин Shopify|магазин Shopify|Інтернет-магазин/g,chName(SHOP)))}
function chName(c){return CHN[c]||c}
function chLoad(){if(!window.__tabloChannels||chLoad.b)return;chLoad.b=1;window.__tabloChannels().then(function(b){var o=chName(SHOP);(b.channels||[]).forEach(function(x){if(x.short_name)CHN[x.name]=x.short_name});(b.price_columns||[]).forEach(function(x){CHP[x.key]=x.short_name});CH_COLOR[chName(SHOP)]=CH_COLOR[SHOP];if(chName(SHOP)!==o){UE=AL=AL3=DT=null;EUD={}}render()}).catch(function(){})}
var AD_SRC=CFG.adSources;

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function v(o){return o?(+o[S.cur]||0):0}
function unit(){return S.cur==='pln'?CUR:CFG.currency2.sign}
function nf(x,d){return (+x).toLocaleString('uk-UA',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}).replace(/ /g,' ')}
function money(x){return (x==null||isNaN(x))?'—':nf(Math.round(x))+' '+unit()}
function num(x){return (x==null||isNaN(x))?'—':nf(Math.round(x))}
function pct(x){return (x==null||!isFinite(x))?'—':nf(x*100,1)+' %'}
function coef(sales,spend){return spend>0?'×'+nf(sales/spend,1):'—'}
function delta(a,b){if(!(b>0))return '<span class="pill na">'+(a>0?'нове':'—')+'</span>';var d=(a-b)/b;return '<span class="pill '+(d>=0?'up':'down')+'">'+(d>=0?'+':'−')+nf(Math.abs(d)*100,Math.abs(d)<0.1?1:0)+' %</span>'}
function ym(d){return d.slice(0,7)}
function mName(m,arr){return (arr||MN)[+m.slice(5,7)-1]}
function mShort(m){return MS[+m.slice(5,7)-1]+' ’'+m.slice(2,4)}
function lastDay(m){return new Date(+m.slice(0,4),+m.slice(5,7),0).getDate()}
function mRange(m){return {from:m+'-01',to:m+'-'+('0'+lastDay(m)).slice(-2)}}
function inR(d,r){return d>=r.from&&d<=r.to}
function dayR(r){var a=+r.from.slice(8),b=+r.to.slice(8);return a===b?a+' число':a+'–'+b+' число'}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}

