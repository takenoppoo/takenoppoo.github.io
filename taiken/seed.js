(function(){try{if(localStorage.getItem('taiken_seeded'))return;localStorage.setItem('taiken_seeded','1');
function iso(n){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var t=Date.now();
var ev=[{id:t+1,type:1,title:'数学I 小テスト（サンプル）',date:iso(3),memo:'',rng:[{s:'数学I',u:'式の展開'}]},
{id:t+2,type:0,title:'期末テスト（サンプル）',date:iso(10),memo:'',rng:[{s:'数学I',u:'式の展開'},{s:'数学I',u:'因数分解'},{s:'数学II',u:'微分法（接線・増減・極値）'}]},
{id:t+3,type:2,title:'校外模試（サンプル）',date:iso(24),memo:'',rng:[]}];
localStorage.setItem('taiken_cal',JSON.stringify(ev));
var st={'tenkai-1':[3,3,2],'tenkai-2':[3,1,0],'tenkai-3':[2,0,0]};
for(var k in st)localStorage.setItem('taiken-star:'+k,JSON.stringify(st[k]));
function dd(n){return iso(n)}
var sc=[{id:t+11,data:{d:dd(-70),ym:dd(-70).slice(0,7),n:'中間テスト（サンプル）',k:'定期試験',org:'',rng:[{s:'数学I',u:'式の展開'}],p:68,f:100,a:null,rk:42,rn:160,dv:null,m:'',cal:''}},
{id:t+12,data:{d:dd(-35),ym:dd(-35).slice(0,7),n:'小テスト（サンプル）',k:'小テスト',org:'',rng:[{s:'数学I',u:'因数分解'}],p:16,f:20,a:null,rk:null,rn:null,dv:null,m:'',cal:''}},
{id:t+13,data:{d:dd(-20),ym:dd(-20).slice(0,7),n:'第1回 校外模試（サンプル）',k:'模試',org:'サンプル模試',rng:[],p:58,f:100,a:52,rk:3200,rn:9800,dv:55.4,m:'',cal:''}}];
localStorage.setItem('taiken_scores',JSON.stringify(sc))}catch(e){}})();

// 結果グラフ用に、同じ種類のサンプルを3回分ずつ入れる（折れ線が見えるように）
(function(){try{if(localStorage.getItem('taiken_seeded2'))return;localStorage.setItem('taiken_seeded2','1');
function iso(n){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var t=Date.now()+100,R1=[{s:'数学I',u:'式の展開'}],a=[];
try{a=(JSON.parse(localStorage.getItem('taiken_scores')||'[]')||[]).filter(function(x){return !(x&&x.data&&/サンプル/.test(x.data.n||''))})}catch(e){a=[]}
function add(n,k,d,p,f,av,rk,rn,dv,org){a.push({id:t++,data:{d:iso(d),ym:iso(d).slice(0,7),n:n+'（サンプル）',k:k,org:org||'',rng:k==='模試'?[]:R1,p:p,f:f,a:av,rk:rk,rn:rn,dv:dv,m:'',cal:''}})}
add('1学期 中間テスト','定期試験',-150,58,100,62,null,null,null);add('1学期 期末テスト','定期試験',-100,66,100,64,null,null,null);add('2学期 中間テスト','定期試験',-50,74,100,66,null,null,null);
add('小テスト 第1回','小テスト',-80,12,20,13,null,null,null);add('小テスト 第2回','小テスト',-45,15,20,14,null,null,null);add('小テスト 第3回','小テスト',-12,17,20,14,null,null,null);
add('第1回 校外模試','模試',-140,48,100,50,5400,9800,50.2,'サンプル模試');add('第2回 校外模試','模試',-90,55,100,51,4300,9800,53.6,'サンプル模試');add('第3回 校外模試','模試',-30,61,100,52,3200,9800,57.1,'サンプル模試');
localStorage.setItem('taiken_scores',JSON.stringify(a))}catch(e){}})();
