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
function qli0(e){return '<a class="rq" href="'+e.id+'.html"><span>'+esc(e.name)+'　'+esc(e.no)+'　'+esc(e.t)+'</span>'+sgrid(e.id)+'</a>'}
function listHtml(list){return list.map(function(e){return row(e)}).join("")}
// ===== おすすめ（予定表の範囲から） =====
var curTab=0;
function scs(){try{return JSON.parse(localStorage.getItem('taiken_scores')||'[]')||[]}catch(x){return[]}}
function tgLine(e){var t=window.SuuTarget&&SuuTarget.calc(e,scs());return t?'<div class="sm" style="margin-top:6px;color:#1f7a3f;font-weight:700">'+esc(SuuTarget.note(t))+'</div>':''}
function isOK(r){return r.s==='数学I'&&r.u==='式の展開'}
try{var _si=Storage.prototype.setItem;Storage.prototype.setItem=function(k){_si.apply(this,arguments);if(k==='taiken_cal'||k==='taiken_scores'||/^taiken-star:/.test(k))setTimeout(function(){try{rec();prog()}catch(e){}},0)}}catch(e){}
function row(e,d){return '<a class="rq'+(d?' done':'')+'" href="'+e.id+'.html"><span><b class="rno">'+esc(e.no.replace('例題 ','例'))+'</b>'+esc(e.t)+'<br><span class="ru">'+esc(e.name)+'</span></span>'+sgrid(e.id)+'</a>'}
function rec(){var box=document.getElementById('recBox');if(!box)return;
 var ev=[];try{ev=JSON.parse(localStorage.getItem('taiken_cal')||'[]')||[]}catch(e){}
 var t=today();ev=ev.filter(function(e){return e&&e.date&&pd(e.date)>=t&&e.type<=2}).sort(function(a,b){return a.date<b.date?-1:1}).slice(0,4);
 var h='<h2 class="sh">おすすめの例題（予定表の範囲から）</h2>';
 if(!ev.length){box.innerHTML=h+'<div class="stbox"><div class="sm">予定表に試験（定期試験・小テスト・模試）を入れると、おすすめの勉強がここに出ます。</div></div>';return}
 if(curTab>=ev.length)curTab=0;
 h+='<div class="rtabs">'+ev.map(function(e,i){var dl=Math.round((pd(e.date)-t)/864e5);return '<button type="button" class="rtb'+(i===curTab?' on':'')+'" data-i="'+i+'">'+esc(e.title)+'<small>'+(pd(e.date).getMonth()+1)+'/'+pd(e.date).getDate()+'　'+(dl===0?'今日':dl===1?'明日':'あと'+dl+'日')+'</small></button>'}).join('')+'</div>';
 var e=ev[curTab],rr=e.rng||[],inR=rr.length?all.filter(function(x){return rr.some(function(r){return r.s===x.s&&r.u===x.r})}):all.slice(),outR=rr.filter(function(r){return !isOK(r)});
 var tags=rr.length?rr.map(function(r){return r.s+' '+r.u.replace(/（.*$/,'')}).join('・'):'体験版の範囲（数学I 式の展開）';var redMsg=outR.length?'<div class="tk-red" style="margin:8px 0">「'+esc(outR.map(function(r){return r.u.replace(/（.*$/,'')}).join('・'))+'」は、本サイトに登録すると利用できます。</div>':'';
 h+='<div class="stbox recb"><div class="r"><b>📅 '+esc(e.title)+'</b><span class="tg">範囲：'+esc(tags)+'</span></div>'+tgLine(e)+redMsg;
 if(!inR.length){h+='<div class="sm" style="margin-top:8px"></div><div class="tk-red" style="margin-top:8px">この範囲は、本サイトに登録すると利用できます。体験版で試せるのは、数学Iの「式の展開」だけです。</div></div>';box.innerHTML=h;wire(box);return}
 var tot=inR.length*MAXE,got=inR.reduce(function(a,x){return a+sum(x.id)},0),pct=Math.round(got*100/tot);
 var todo=inR.filter(function(x){return sum(x.id)<MAXE}).sort(function(a,b){return sum(a.id)-sum(b.id)||a.ord-b.ord}),fin=inR.filter(function(x){return sum(x.id)>=MAXE});
 h+='<div class="r" style="margin-top:8px"><span class="stbig">★ '+got+'<small>／'+tot+'（範囲の例題 '+inR.length+'問）</small></span><span class="sm">この範囲の達成 '+pct+'％</span></div><div class="stbar"><i style="width:'+pct+'%"></i></div>';
 if(!todo.length)h+='<div class="rgrp">🎉 完了！この範囲の例題は、ぜんぶ★3つです</div>';
 else{var z=todo.filter(function(x){return sum(x.id)===0}),q=todo.filter(function(x){return sum(x.id)>0});
  if(z.length)h+='<div class="rgrp">まだ解いていない<span>'+z.length+'問</span></div>'+z.slice(0,6).map(function(x){return row(x)}).join('')+(z.length>6?'<div class="sm" style="padding:6px 0">…ほか'+(z.length-6)+'問</div>':'');
  if(q.length)h+='<div class="rgrp">もう少しで★3つ<span>'+q.length+'問</span></div>'+q.slice(0,6).map(function(x){return row(x)}).join('');
  h+='<a class="sb p" style="display:inline-block;text-decoration:none" href="'+todo[0].id+'.html">この順で、はじめる（最初：'+esc(todo[0].no)+'）</a>'}
 if(fin.length)h+='<div class="rgrp" style="margin-top:16px">★3つ達成ずみ<span>'+fin.length+'問</span></div>'+fin.map(function(x){return row(x,1)}).join('');
 box.innerHTML=h+'</div>';wire(box)}
function wire(box){Array.prototype.forEach.call(box.querySelectorAll('.rtb'),function(b){b.onclick=function(){curTab=+b.dataset.i;rec()}})}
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
var css=document.createElement('style');css.textContent='.stbox{background:#fff;border:1px solid #dfe6ee;border-radius:14px;padding:16px 18px;margin:0 0 14px}.stbox .r{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}.stbox .nm{font-size:20px;font-weight:700;color:#1f9a8a}.stbox .sm{color:#5a6a7a;font-size:14px}.stbar{height:14px;background:#e6ecf1;border-radius:9px;overflow:hidden;margin:10px 0 6px}.stbar i{display:block;height:100%;background:#1f4e99;border-radius:9px}.stbig{font-size:26px;font-weight:700}.stbig small{font-size:14px;color:#5a6a7a;font-weight:500}.sb{border:2px solid #1f4e99;background:#fff;color:#1f4e99;border-radius:12px;padding:9px 16px;font-weight:700;font-family:inherit;font-size:15px;margin:8px 8px 0 0;cursor:pointer}.sb.p{background:#1f4e99;color:#fff}.recb{border-left:6px solid #ee6a8c}.tg{display:inline-block;font-size:12px;background:#ffe9ef;color:#c23a63;border-radius:99px;padding:2px 10px;font-weight:700}.rq{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid #eef1f4;gap:8px;color:inherit;text-decoration:none}.rst{display:inline-grid;grid-template-columns:repeat(3,1fr);gap:0 1px;font-size:14px;line-height:1.15;white-space:nowrap}'+'.rtabs{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.rtb{border:2px solid #1f4e99;background:#fff;color:#1f4e99;border-radius:12px;padding:8px 14px;font:700 14px inherit;cursor:pointer;text-align:left}.rtb small{display:block;font-weight:500;color:#5a6a7a}.rtb.on{background:#1f4e99;color:#fff}.rtb.on small{color:#dbe6f7}.rgrp{margin:14px 0 4px;font-weight:700;font-size:15px}.rgrp span{font-weight:500;color:#7a8a99;font-size:13px;margin-left:6px}.rno{display:inline-block;background:#1f4e99;color:#fff;border-radius:6px;padding:0 8px;font-size:12px;margin-right:8px}.ru{font-size:12px;color:#7a8a99}.rq.done{opacity:.6}';document.head.appendChild(css);
function go(){rec();prog();var r=document.getElementById('tkReset');if(r)r.onclick=function(){if(!confirm('体験版の予定・星・記録を、はじめの状態にもどします。よろしいですか？'))return;try{Object.keys(localStorage).forEach(function(k){if(/^taiken/.test(k))localStorage.removeItem(k)})}catch(e){}location.reload()}}
go();
// 予定を変えたら、おすすめを更新
document.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('#cal,#dlg'))setTimeout(rec,400)});
})();

// ===== 単元リストの進行度バー =====
(function(){var L=document.querySelector('.ulist');if(!L||typeof MAN==='undefined')return;
var P='taiken-star:';
function sm(id){try{var a=JSON.parse(localStorage.getItem(P+id));if(a&&a.length===3)return a.reduce(function(t,v){return t+Math.max(0,Math.min(3,+v||0))},0)}catch(e){}return 0}
function paint(){MAN.forEach(function(m){var a=document.querySelector('.ulist a[href$="'+m.u+'.html"]');if(!a||!m.ex.length)return;var li=a.parentNode,max=m.ex.length*9,got=m.ex.reduce(function(t,e){return t+sm(e.id)},0),pct=Math.round(got*100/max);
 var b=li.querySelector('.ubar');if(!b){b=document.createElement('div');b.className='ubar';li.appendChild(b)}
 b.innerHTML='<div class="ubt"><i style="width:'+pct+'%"></i></div><span>★ '+got+'／'+max+'（'+pct+'％）</span>'});}
var c=document.createElement('style');c.textContent='.ubar{display:flex;align-items:center;gap:10px;margin:6px 0 2px}.ubt{flex:1;max-width:320px;height:10px;background:#e6ecf1;border-radius:6px;overflow:hidden}.ubt i{display:block;height:100%;background:#1f4e99;border-radius:6px}.ubar span{font-size:13px;color:#5a6a7a;white-space:nowrap}';document.head.appendChild(c);
paint();setInterval(paint,3000)})();
