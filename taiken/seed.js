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
