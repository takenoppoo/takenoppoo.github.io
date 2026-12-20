(function(){
var UNITS=[["数学I",[["数と式","式の展開"],["数と式","因数分解"],["数と式","実数（平方根・絶対値）"],["数と式","1次不等式"],["集合と命題","集合"],["集合と命題","命題と条件・必要十分条件"],["2次関数","2次関数のグラフ"],["2次関数","2次関数の最大・最小"],["2次関数","2次方程式"],["2次関数","2次不等式"],["図形と計量","三角比"],["図形と計量","正弦定理・余弦定理"],["図形と計量","図形の面積・空間図形の計量"],["データの分析","代表値・四分位数・箱ひげ図"],["データの分析","分散・標準偏差・相関"]]],["数学A",[["場合の数と確率","場合の数（順列・組合せ）"],["場合の数と確率","確率"],["場合の数と確率","条件付き確率・期待値"],["図形の性質","三角形の性質"],["図形の性質","円の性質"],["図形の性質","作図・空間図形"],["数学と人間の活動","約数と倍数・互除法"],["数学と人間の活動","不定方程式・n進法"]]],["数学II",[["いろいろな式","二項定理"],["いろいろな式","整式の割り算・分数式"],["いろいろな式","恒等式・等式の証明・不等式の証明"],["いろいろな式","複素数と2次方程式"],["いろいろな式","剰余定理・因数定理・高次方程式"],["図形と方程式","点と直線"],["図形と方程式","円"],["図形と方程式","軌跡と領域"],["三角関数","一般角と三角関数のグラフ"],["三角関数","加法定理"],["三角関数","三角関数の方程式・不等式・最大最小"],["指数関数・対数関数","指数関数"],["指数関数・対数関数","対数関数"],["指数関数・対数関数","常用対数"],["微分・積分","微分法（接線・増減・極値）"],["微分・積分","積分法（定積分・面積）"]]],["数学B",[["数列","等差数列・等比数列"],["数列","和の記号Σ"],["数列","漸化式"],["数列","数学的帰納法"],["統計的な推測","確率分布"],["統計的な推測","二項分布・正規分布"],["統計的な推測","推定と仮説検定"]]],["数学III",[["極限","数列の極限"],["極限","無限級数"],["極限","関数の極限・連続"],["微分法","導関数の計算"],["微分法","微分法の応用"],["積分法","不定積分・置換積分・部分積分"],["積分法","定積分と面積・体積"]]],["数学C",[["ベクトル","平面ベクトル"],["ベクトル","空間ベクトル"],["平面上の曲線と複素数平面","2次曲線"],["平面上の曲線と複素数平面","媒介変数表示・極座標"],["平面上の曲線と複素数平面","複素数平面"]]]];
var COL={'数学I':'#1f4e99','数学A':'#2a8a4a','数学II':'#c0283c','数学B':'#d9822b','数学III':'#7a4fc2','数学C':'#0f8f9a','その他':'#667'};
function short(u){return u.replace(/（.*?）/g,'')}
function uOf(s){for(var i=0;i<UNITS.length;i++)if(UNITS[i][0]===s)return UNITS[i][1];return[]}
function text(rng,kind){var m={},o=[];(rng||[]).forEach(function(x){(m[x.s]=m[x.s]||[]).push(short(x.u))});for(var s in m)o.push(s+'：'+m[s].join('・')+(kind==='模試'?' まで':''));return o.join('　／　')}
var st=document.createElement('style');st.textContent=[
'.rgp .rowx{display:grid;grid-template-columns:1fr 1.4fr auto;gap:6px;align-items:center;margin-bottom:6px}',
'.rgp .acc{border:1.5px solid var(--line,#d5dbe6);border-radius:10px;margin-bottom:6px}',
'.rgp .acc summary{cursor:pointer;padding:6px 10px;font-weight:700;font-size:14px;display:flex;justify-content:space-between;gap:6px}',
'.rgp .acc summary span{font-weight:400;opacity:.7;font-size:12px}',
'.rgp .acc .in{padding:2px 10px 8px}',
'.rgp .acc h5{margin:8px 0 2px;font-size:12px;opacity:.7}',
'.rgp .acc label.cbx{display:flex;gap:7px;align-items:center;font-weight:400;font-size:14px;padding:2px 0}',
'.rgp .acc label.cbx input{width:auto}',
'.rgp .sel{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}',
'.rgp .tag{display:inline-block;white-space:nowrap;border-radius:999px;color:#fff;font-size:12px;padding:0 8px;font-weight:700}'].join('\n');document.head.appendChild(st);
function create(box){box.classList.add('rgp');
 var sel=[],kind='定期試験',def=function(){return[{s:'数学I',u:uOf('数学I')[0][1]}]},until=def();
 function cp(a){return JSON.parse(JSON.stringify(a||[]))}
 function draw(){box.innerHTML='';kind==='模試'?drawUntil():drawMulti()}
function drawMulti(){var has={};sel.forEach(function(x){has[x.s+'|'+x.u]=1});
 UNITS.forEach(function(S){var d=document.createElement('details');d.className='acc';var cnt=S[1].filter(function(u){return has[S[0]+'|'+u[1]]}).length;
  var sm=document.createElement('summary');sm.innerHTML='<b></b><span></span>';sm.querySelector('b').textContent=S[0];sm.querySelector('span').textContent=cnt?cnt+'個選択中':'';d.appendChild(sm);if(cnt)d.open=true;
  var inn=document.createElement('div');inn.className='in';var g='';
  S[1].forEach(function(u){if(u[0]!==g){g=u[0];var h=document.createElement('h5');h.textContent=g;inn.appendChild(h)}
   var l=document.createElement('label');l.className='cbx';var c=document.createElement('input');c.type='checkbox';c.checked=!!has[S[0]+'|'+u[1]];
   c.onchange=function(){if(c.checked)sel.push({s:S[0],u:u[1]});else sel=sel.filter(function(x){return !(x.s===S[0]&&x.u===u[1])});sm.querySelector('span').textContent=(function(){var n=sel.filter(function(x){return x.s===S[0]}).length;return n?n+'個選択中':''})();chipsSel()};
   l.appendChild(c);l.appendChild(document.createTextNode(u[1]));inn.appendChild(l)});
  d.appendChild(inn);box.appendChild(d)});
 var cs=document.createElement('div');cs.className='sel';box.appendChild(cs);chipsSel()}
function chipsSel(){var c=box.querySelector('.sel');if(!c)return;c.innerHTML='';sel.forEach(function(x){var t=document.createElement('span');t.className='tag';t.style.background=COL[x.s];t.textContent=x.s+' '+short(x.u);c.appendChild(t)})}
function drawUntil(){until.forEach(function(row,i){var w=document.createElement('div');w.className='rowx';var a=document.createElement('select'),b=document.createElement('select');
  UNITS.forEach(function(S){var o=document.createElement('option');o.textContent=S[0];a.appendChild(o)});a.value=row.s;
  uOf(row.s).forEach(function(u){var o=document.createElement('option');o.value=u[1];o.textContent=short(u[1])+' まで';b.appendChild(o)});b.value=row.u;
  a.onchange=function(){row.s=a.value;row.u=uOf(row.s)[0][1];draw()};b.onchange=function(){row.u=b.value};
  var x=document.createElement('button');x.type='button';x.className='cb';x.textContent='×';x.onclick=function(){until.splice(i,1);if(!until.length)until.push({s:'数学I',u:uOf('数学I')[0][1]});draw()};
  w.appendChild(a);w.appendChild(b);w.appendChild(x);box.appendChild(w)});
 var add=document.createElement('button');add.type='button';add.className='cb';add.textContent='＋ 科目を足す';add.onclick=function(){var used=until.map(function(r){return r.s});var s=UNITS.map(function(x){return x[0]}).filter(function(x){return used.indexOf(x)<0})[0]||'数学I';until.push({s:s,u:uOf(s)[0][1]});draw()};box.appendChild(add)}
 return{set:function(k,rng){kind=k;if(k==='模試'){until=rng&&rng.length?cp(rng):def();sel=[]}else{sel=cp(rng);until=def()}draw()},
  kind:function(k){kind=k;draw()},get:function(k){return cp((k||kind)==='模試'?until:sel)}};
}
window.SuuRange={UNITS:UNITS,COL:COL,short:short,uOf:uOf,text:text,create:create};
})();
