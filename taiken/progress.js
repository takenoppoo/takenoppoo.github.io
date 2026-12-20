var MAN=[{"u": "unit-tenkai", "s": "数学I", "r": "式の展開", "name": "式の展開", "ex": [{"id": "tenkai-1", "no": "例題 1", "t": "単項式×多項式（分配法則）"}, {"id": "tenkai-2", "no": "例題 2", "t": "多項式×多項式"}, {"id": "tenkai-3", "no": "例題 3", "t": "平方の公式（和の平方・差の平方）"}, {"id": "tenkai-4", "no": "例題 4", "t": "和と差の積"}, {"id": "tenkai-5", "no": "例題 5", "t": "(x+□)(x+○) の展開"}, {"id": "tenkai-6", "no": "例題 6", "t": "(3x-2)(2x+5) の展開"}, {"id": "tenkai-10", "no": "例題 7", "t": "立方の公式（和の3乗・差の3乗）"}, {"id": "tenkai-11", "no": "例題 8", "t": "立方の和・差の公式"}, {"id": "tenkai-12", "no": "例題 9", "t": "和と差の積を続けて使う"}, {"id": "tenkai-13", "no": "例題 10", "t": "2乗どうしの積（かけてから2乗する）"}, {"id": "tenkai-7", "no": "例題 11", "t": "置き換え（同じかたまり）"}, {"id": "tenkai-8", "no": "例題 12", "t": "3項の平方（置き換え）"}, {"id": "tenkai-9", "no": "例題 13", "t": "4つの式の積（組み合わせを変える）"}, {"id": "tenkai-14", "no": "例題 14", "t": "展開してから整理する"}]}];
(function(){
var PFX='taiken-star:',MAXE=9,COLS=['#e0a800','#ee6a8c','#2f9fd8'];
function stars(id){try{var a=JSON.parse(localStorage.getItem(PFX+id));if(a&&a.length===3)return a.map(function(v){return Math.max(0,Math.min(3,+v||0))})}catch(e){}return[0,0,0]}
function sum(id){var a=stars(id);return a[0]+a[1]+a[2]}
function sgrid(id){var a=stars(id),h='<span class="rst">';a.forEach(function(n,r){for(var c=0;c<3;c++)h+='<span style="color:'+(c<n?COLS[r]:'#c9ced6')+'">'+(c<n?'★':'☆')+'</span>'});return h+'</span>'}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
var all=[];MAN.forEach(function(m){m.ex.forEach(function(e,i){all.push({id:e.id,no:e.no,t:e.t,s:m.s,u:m.u,name:m.name,r:m.r,ord:all.length})})});
function pick(list,n,rand){var a=list.slice();if(rand){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a.slice(0,n)}
 a.sort(function(x,y){return sum(x.id)-sum(y.id)||x.ord-y.ord});return a.slice(0,n)}
function today(){var d=new Date();d.setHours(0,0,0,0);return d}
function pd(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function qli(e){return '<a class="rq" href="'+e.id+'.html"><span>'+esc(e.name)+'　'+esc(e.no)+'　'+esc(e.t)+'</span>'+sgrid(e.id)+'</a>'}
function listHtml(list){return list.map(qli).join('')}
// ===== おすすめ =====
function rec(){var box=document.getElementById('recBox');if(!box)return;
 var ev=[];try{ev=JSON.parse(localStorage.getItem('taiken_cal')||'[]')||[]}catch(e){}
 var t=today();ev=ev.filter(function(e){return e&&e.date&&pd(e.date)>=t&&e.rng&&e.rng.length}).sort(function(a,b){return a.date<b.date?-1:1});
 var h='<h2 class="sh">おすすめの問題</h2>';
 if(!ev.length){box.innerHTML=h+'<div class="stbox"><div class="sm">予定表に試験を入れて、範囲（単元）を選ぶと、その範囲のおすすめがここに出ます。</div></div>';return}
 var done=0,shown=false;
 ev.forEach(function(e){
  var inR=all.filter(function(x){return e.rng.some(function(r){return r.s===x.s&&r.u===x.r})});
  var dl=Math.round((pd(e.date)-t)/864e5),when=dl===0?'今日':dl===1?'明日':'あと'+dl+'日';
  var tags=e.rng.map(function(r){return r.s+' '+r.u.replace(/（.*$/,'')}).join('・');
  if(!inR.length){if(shown)return;box.innerHTML+='';return}
  var left=inR.filter(function(x){return sum(x.id)<MAXE});
  if(!left.length)return; if(shown)return; shown=true;
  var p=pick(left,4,false),p10=pick(left,10,false),id='rb'+done++;
  h+='<div class="stbox recb"><div class="r"><b>📅 '+(pd(e.date).getMonth()+1)+'/'+pd(e.date).getDate()+'　'+esc(e.title)+'　'+when+'</b><span class="tg">範囲：'+esc(tags)+'</span></div>'+
   '<div class="sm" style="margin:6px 0">予定表の範囲から、★が少ない例題を先に出しています（体験版では、式の展開だけ）。</div>'+listHtml(p)+
   '<button class="sb p" type="button" id="'+id+'">この範囲の10問をはじめる</button><div id="'+id+'L"></div>'+
   '<p class="small" style="margin:8px 0 0">範囲の例題がすべて★3つになったら、次の予定のおすすめに切り替わります。</p></div>';
  setTimeout(function(){var b=document.getElementById(id);if(b)b.onclick=function(){var L=document.getElementById(id+'L');L.innerHTML='<div class="sm" style="margin:8px 0 4px">★の少ない順：</div>'+listHtml(p10);b.hidden=true}},0)});
 if(!shown)h+='<div class="stbox"><div class="sm">予定の範囲の例題は、すべて★3つになりました。すごい！</div></div>';
 box.innerHTML=h}
// ===== 星の進み具合 =====
function prog(){var box=document.getElementById('progBox');if(!box)return;var h='<h2 class="sh">星の進み具合</h2>';
 var subs={};all.forEach(function(x){(subs[x.s]=subs[x.s]||[]).push(x)});
 Object.keys(subs).forEach(function(s,si){var L=subs[s],max=L.length*MAXE,got=L.reduce(function(a,x){return a+sum(x.id)},0),pct=max?Math.round(got*100/max):0;
  var m3=L.filter(function(x){return sum(x.id)>=MAXE}).length,m0=L.filter(function(x){return sum(x.id)===0}).length,m12=L.length-m3-m0;
  h+='<div class="stbox"><div class="r"><span class="nm">'+esc(s)+'</span><span class="sm">例題 '+L.length+'問　／　星の満点 '+max+'個</span></div>'+
   '<div class="r" style="margin-top:6px"><span class="stbig">★ '+got+'<small>／'+max+'</small></span><span class="sm">達成 '+pct+'％</span></div>'+
   '<div class="stbar"><i style="width:'+pct+'%"></i></div>'+
   '<div class="sm">★3つ（マスター）：'+m3+'問　／　星を取った途中：'+m12+'問　／　まだ星なし：'+m0+'問</div>'+
   '<button class="sb" type="button" data-k="r" data-s="'+si+'">ランダム10問</button><button class="sb" type="button" data-k="l" data-s="'+si+'">星が少ない順に10問</button><div id="pl'+si+'"></div></div>'});
 ['数学A','数学II','数学B','数学III','数学C'].forEach(function(n){h+='<div class="stbox" style="opacity:.55"><div class="r"><span class="nm" style="color:#7a8a99">'+n+'</span><span class="sm">体験版では非公開（製品版で公開）</span></div><div class="stbar"><i style="width:0"></i></div></div>'});
 box.innerHTML=h;
 var keys=Object.keys(subs);
 Array.prototype.forEach.call(box.querySelectorAll('button[data-s]'),function(b){b.onclick=function(){var s=keys[+b.dataset.s],p=pick(subs[s],10,b.dataset.k==='r');document.getElementById('pl'+b.dataset.s).innerHTML='<div class="sm" style="margin:8px 0 4px">'+(b.dataset.k==='r'?'ランダム10問':'★の少ない順に10問')+'：</div>'+listHtml(p)}})}
var css=document.createElement('style');css.textContent='.stbox{background:#fff;border:1px solid #dfe6ee;border-radius:14px;padding:16px 18px;margin:0 0 14px}.stbox .r{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}.stbox .nm{font-size:20px;font-weight:700;color:#1f9a8a}.stbox .sm{color:#5a6a7a;font-size:14px}.stbar{height:14px;background:#e6ecf1;border-radius:9px;overflow:hidden;margin:10px 0 6px}.stbar i{display:block;height:100%;background:linear-gradient(90deg,#e0a800,#ee6a8c,#2f9fd8);border-radius:9px}.stbig{font-size:26px;font-weight:700}.stbig small{font-size:14px;color:#5a6a7a;font-weight:500}.sb{border:2px solid #1f4e99;background:#fff;color:#1f4e99;border-radius:12px;padding:9px 16px;font-weight:700;font-family:inherit;font-size:15px;margin:8px 8px 0 0;cursor:pointer}.sb.p{background:#1f4e99;color:#fff}.recb{border-left:6px solid #ee6a8c}.tg{display:inline-block;font-size:12px;background:#ffe9ef;color:#c23a63;border-radius:99px;padding:2px 10px;font-weight:700}.rq{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid #eef1f4;gap:8px;color:inherit;text-decoration:none}.rst{display:inline-grid;grid-template-columns:repeat(3,1fr);gap:0 1px;font-size:14px;line-height:1.15;white-space:nowrap}';document.head.appendChild(css);
function go(){rec();prog();var r=document.getElementById('tkReset');if(r)r.onclick=function(){if(!confirm('体験版の予定・星・記録を、はじめの状態にもどします。よろしいですか？'))return;try{Object.keys(localStorage).forEach(function(k){if(/^taiken/.test(k))localStorage.removeItem(k)})}catch(e){}location.reload()}}
go();
// 予定を変えたら、おすすめを更新
document.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('#cal,#dlg'))setTimeout(rec,400)});
})();
