(function boot(){if(!window.SuuRange){setTimeout(boot,40);return}
var TYPES=[['定期試験','var(--t1)'],['小テスト','var(--t2)'],['模試','var(--t3)'],['提出','var(--t4)'],['その他','var(--t5)']];
var KEY='suulab_cal',ev=[],today=new Date();today.setHours(0,0,0,0);
var cur=new Date(today.getFullYear(),today.getMonth(),1),editId=null;
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function add(n){var d=new Date(today);d.setDate(d.getDate()+n);return iso(d)}
function load(){try{var r=localStorage.getItem(KEY);if(r){ev=JSON.parse(r);return}}catch(e){}
 ev=[]}
function sm(){}
// ===== サーバーに保存して、端末どうしでそろえる =====
var DK='suulab_cal_del';
function tok(){return window.suulabToken&&window.suulabToken()}
function api(path,body){return fetch(window.suulabAPI+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok()},body:JSON.stringify(body||{})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'err');return j})})}
function can(){return !!(tok()&&window.suulabAPI)}
function pay(e){return{cid:e.id,type:e.type,title:e.title,date:e.date,memo:e.memo||'',rng:e.rng||[],tg:e.tg||0}}
function dels(){try{return JSON.parse(localStorage.getItem(DK)||'[]')||[]}catch(x){return[]}}
function setDels(a){try{localStorage.setItem(DK,JSON.stringify(a))}catch(x){}}
function pushEv(e){if(!can())return Promise.resolve();return api('/events/save',{id:e.sid||null,data:pay(e)}).then(function(j){e.sid=j.id;delete e.dirty;save()}).catch(function(){e.dirty=1;save()})}
function delEv(sid){if(!sid||!can())return;api('/events/delete',{id:sid}).then(function(){setDels(dels().filter(function(x){return x!==sid}))}).catch(function(){var d=dels();if(d.indexOf(sid)<0)d.push(sid);setDels(d)})}
function syncEv(){if(!can())return;var dd=dels();
 Promise.all(dd.map(function(s){return api('/events/delete',{id:s}).then(function(){setDels(dels().filter(function(x){return x!==s}))}).catch(function(){})})).then(function(){return api('/events/list')}).then(function(j){
  var rows=(j.rows||[]).filter(function(r){return dd.indexOf(r.id)<0}),bySid={};rows.forEach(function(r){bySid[r.id]=r});
  var out=[],seen={};
  rows.forEach(function(r){var d=r.data,loc=ev.filter(function(e){return e.sid===r.id})[0];
   if(loc&&loc.dirty){out.push(loc)}else{out.push({id:d.cid||r.id,sid:r.id,type:d.type,title:d.title,date:d.date,memo:d.memo||'',rng:d.rng||[],tg:d.tg||0})}seen[r.id]=1});
  var up=[];ev.forEach(function(e){if(e.sid&&!seen[e.sid])return;if(!e.sid){out.push(e);up.push(e)}});
  ev=out;save();render();
  up.forEach(function(e){pushEv(e)});ev.forEach(function(e){if(e.dirty&&e.sid&&!up.some(function(u){return u===e}))pushEv(e)})}).catch(function(){})}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ev))}catch(e){}}
function col(i){return TYPES[i][1]}
var SK=(KEY==='taiken_cal')?'taiken_scores':'suulab_scores_cache';function SC(){try{return JSON.parse(localStorage.getItem(SK)||'[]')||[]}catch(x){return[]}}
function cacheScores(){if(KEY==='taiken_cal'||!can())return;ZP=api('/scores/list').then(function(j){var a=(j.rows||[]).map(function(x){return x.data}).filter(Boolean);ZR=a;try{localStorage.setItem(SK,JSON.stringify(a))}catch(x){}render()}).catch(function(){})}
var grid=document.getElementById('grid');
function render(){
 document.getElementById('ttl').textContent=cur.getFullYear()+'年 '+(cur.getMonth()+1)+'月';
 grid.innerHTML='';'日月火水木金土'.split('').forEach(function(w){var d=document.createElement('div');d.className='dow';d.textContent=w;grid.appendChild(d)});
 var start=new Date(cur);start.setDate(1-cur.getDay());
 for(var i=0;i<42;i++){var d=new Date(start);d.setDate(start.getDate()+i);var k=iso(d);
  var c=document.createElement('div');c.className='day'+(d.getMonth()!==cur.getMonth()?' out':'')+(k===iso(today)?' today':'');
  var n=document.createElement('span');n.className='n';n.textContent=d.getDate();c.appendChild(n);
  var es=ev.filter(function(e){return e.date===k});
  es.slice(0,2).forEach(function(e){var b=document.createElement('span');b.className='ev';b.style.background=col(e.type);b.textContent=e.title;b.title=e.title;b.onclick=function(x){x.stopPropagation();openD(e)};c.appendChild(b)});
  if(es.length>2){var m=document.createElement('div');m.className='more';m.textContent='ほか'+(es.length-2)+'件';c.appendChild(m)}
  (function(k){c.onclick=function(){addEv(k)}})(k);grid.appendChild(c)}
 var lg=document.getElementById('legend');lg.innerHTML='';TYPES.forEach(function(t){var s=document.createElement('span');s.innerHTML='<i style="background:'+t[1]+'"></i>'+t[0];lg.appendChild(s)});
 sm();var up=document.getElementById('up');up.innerHTML='';
 var list=ev.filter(function(e){return parse(e.date)>=today}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0}).slice(0,6);
 document.getElementById('upE').hidden=list.length>0;
 list.forEach(function(e){var dd=Math.round((parse(e.date)-today)/864e5),li=document.createElement('li');li.style.borderLeftColor=col(e.type);
  var dl=document.createElement('div');dl.className='dl';dl.innerHTML=dd===0?'<b>今日</b>':dd===1?'<b>明日</b>':'<span>あと</span><b>'+dd+'</b><span>日</span>';
  var tt=document.createElement('div');tt.className='tt';var a=document.createElement('div');a.textContent=e.title;var s=document.createElement('small');var p=parse(e.date);
  s.textContent=(p.getMonth()+1)+'/'+p.getDate()+'（'+'日月火水木金土'[p.getDay()]+'）　'+TYPES[e.type][0]+(e.rng&&e.rng.length?'　'+SuuRange.text(e.rng,e.type===2?'模試':''):'')+(e.memo?'　'+e.memo:'');tt.appendChild(a);tt.appendChild(s);var tg=window.SuuTarget&&SuuTarget.calc(e,SC());if(tg){var tl=document.createElement('small');tl.style.cssText='display:block;color:#1f7a3f;font-weight:700;margin-top:2px';tl.textContent=SuuTarget.note(tg);tt.appendChild(tl)}li.appendChild(dl);li.appendChild(tt);li.onclick=function(){openD(e)};up.appendChild(li)});
}
var RN=['定期試験','小テスト','模試'],RP=SuuRange.create(document.getElementById('rgBox')),rgW=document.getElementById('rgW');
function rgUI(){rgW.hidden=sel>2;if(sel<=2){document.getElementById('rgT').textContent=sel===2?'範囲（科目ごとに「どの単元まで」を選ぶ）':'範囲（単元を選ぶ・いくつでも）';RP.kind(RN[sel])}}
var dlg=document.getElementById('dlg'),fT=document.getElementById('fT'),fD=document.getElementById('fD'),fM=document.getElementById('fM'),tp=document.getElementById('types'),sel=0;
var fTg=document.getElementById('fTg');
function tgPh(){if(!fTg)return;var w=fTg.parentNode;w.style.display=sel>2?'none':'';if(sel>2)return;var t=window.SuuTarget&&SuuTarget.calc({type:sel,date:fD.value||iso(today),rng:RP.get(RN[sel]),tg:0},SC());fTg.placeholder=t?'空なら自動：'+t.v+'点':'空なら自動（前回の結果が入ると出ます）';var h=document.getElementById('tgHint');if(h)h.textContent=(!fTg.value&&t)?SuuTarget.note(t):''}
dlg.addEventListener('click',function(){setTimeout(tgPh,0)});dlg.addEventListener('input',function(){setTimeout(tgPh,0)});dlg.addEventListener('change',function(){setTimeout(tgPh,0)});
function drawTypes(){tp.innerHTML='';TYPES.forEach(function(t,i){var l=document.createElement('label');l.style.setProperty('--c',t[1]);l.innerHTML='<input type="radio" name="ty"'+(i===sel?' checked':'')+'><span>'+t[0]+'</span>';l.querySelector('input').onchange=function(){sel=i;rgUI()};tp.appendChild(l)})}
function openD(e,date){editId=e?e.id:null;sel=e?e.type:0;fT.value=e?e.title:'';fD.value=e?e.date:(date||iso(today));fM.value=e?(e.memo||''):'';if(fTg)fTg.value=e&&e.tg>0?e.tg:'';
 document.getElementById('dT').textContent=e?'予定をなおす':'予定を入れる';document.getElementById('fDel').hidden=!e;drawTypes();if(sel<=2)RP.set(RN[sel],e&&e.rng);rgUI();tgPh();
 if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');setTimeout(function(){fT.focus()},50)}
function closeD(){if(dlg.close)dlg.close();else dlg.removeAttribute('open')}
document.getElementById('dX').onclick=closeD;document.getElementById('fC').onclick=closeD;
document.getElementById('fm').onsubmit=function(x){x.preventDefault();var o={type:sel,title:fT.value.trim(),date:fD.value,memo:fM.value.trim(),rng:sel<=2?RP.get(RN[sel]):[],tg:(sel<=2&&fTg&&+fTg.value>0)?+fTg.value:0};if(!o.title||!o.date)return;
 if(editId){ev.forEach(function(e){if(e.id===editId){e.type=o.type;e.title=o.title;e.date=o.date;e.memo=o.memo;e.rng=o.rng;e.tg=o.tg;delete e.s}})}else{o.id=Date.now();ev.push(o)}
 save();pushEv(ev.filter(function(e){return e.id===(editId||o.id)})[0]);closeD();var p=parse(o.date);cur=new Date(p.getFullYear(),p.getMonth(),1);render()};
document.getElementById('fDel').onclick=function(){var d=ev.filter(function(e){return e.id===editId})[0];ev=ev.filter(function(e){return e.id!==editId});save();if(d)delEv(d.sid);closeD();render()};
document.getElementById('prev').onclick=function(){cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);render()};
document.getElementById('next').onclick=function(){cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);render()};
document.getElementById('tod').onclick=function(){cur=new Date(today.getFullYear(),today.getMonth(),1);render()};
document.getElementById('add').onclick=function(){addEv()};
// ===== はじめて予定を入れるとき、前回の定期試験・全国模試の結果を聞く =====
// 定期試験と全国模試の両方が「記録あり」か「受けてない」になるまで、新しい予定は入れられない（IDごと・数ラボと数ラボ鬼で共通）
var ZR=null,ZP=null,zBusy=false,ZK=['定期試験','模試']; // ZR：サーバーにある結果（まだ読めていないときは null）
function zKey(){var u='';try{u=localStorage.getItem('suulab_user')||''}catch(x){}return 'suulab_zenkai2_'+u}
function zGet(){try{return JSON.parse(localStorage.getItem(zKey())||'{}')||{}}catch(x){return{}}}
function zSet(k,v){var o=zGet();if(v)o[k]=v;else delete o[k];try{localStorage.setItem(zKey(),JSON.stringify(o))}catch(x){}}
// 1：結果の記録がある　2：受けてない　0：まだ
function zState(k){return (ZR||[]).some(function(r){return r.k===k})?1:(zGet()[k]||0)}
function zAll(){return ZK.every(zState)}
function addEv(date){
 if(KEY==='taiken_cal'||!can()||zAll()){openD(null,date);return}
 if(zBusy)return;zBusy=true;
 // サーバーにつながらないときは、結果を保存できないので聞かない（次に押したときに聞く）
 Promise.race([ZP||Promise.resolve(),new Promise(function(ok){setTimeout(ok,3000)})]).then(function(){zBusy=false;
  if(!document.body.contains(dlg)||dlg.open||document.getElementById('zdlg'))return;
  if(!ZR||zAll()){openD(null,date);if(!ZR)cacheScores();return}
  zOpen(date)})}
// 「＋ 予定を入れる」の隣の「前回の結果」ボタン。いつでも開いて、入れる・見る・グラフへ行ける
function zBtn(){var a=document.getElementById('add');if(KEY==='taiken_cal'||!can()||document.getElementById('zadd'))return;
 var b=document.createElement('button');b.type='button';b.className='cb';b.id='zadd';b.textContent='前回の結果';a.parentNode.insertBefore(b,a.nextSibling);
 b.onclick=function(){if(zBusy)return;zBusy=true;Promise.race([ZP||Promise.resolve(),new Promise(function(ok){setTimeout(ok,3000)})]).then(function(){zBusy=false;
  if(!document.body.contains(dlg)||dlg.open||document.getElementById('zdlg'))return;
  if(ZR){zOpen(null,true);return}
  b.textContent='つながりません';setTimeout(function(){b.textContent='前回の結果'},3000);cacheScores()})}}
function zLast(k){return (ZR||[]).filter(function(r){return r.k===k}).sort(function(a,b){var x=a.d||a.ym+'-15',y=b.d||b.ym+'-15';return x<y?1:x>y?-1:0})[0]}
// view：ボタンから開いたとき（終わっても予定の画面には進まない）
function zOpen(date,view){
 var d=document.createElement('dialog');d.id='zdlg';d.setAttribute('aria-labelledby','zT');
 var mo='<option value="">選ぶ</option>';for(var i=0;i<24;i++){var m=new Date(today.getFullYear(),today.getMonth()-i,1);mo+='<option value="'+iso(m).slice(0,7)+'">'+m.getFullYear()+'年'+(m.getMonth()+1)+'月</option>'}
 function nm(k){return k==='模試'?'全国模試':'定期試験'}
 function num(k,t,ph,at){return '<label>'+t+'<input type="number" data-f="'+k+'" min="0" '+(at||'step="1" inputmode="numeric"')+' placeholder="'+ph+'"></label>'}
 var dec='step="0.1" inputmode="decimal"',req='<i class="zrq">必須</i>';
 function sec(k){var mk=k==='模試';return '<form class="zs" data-k="'+k+'" novalidate hidden><h4>前回の'+nm(k)+'（数学）</h4>'
  +'<div class="zd" hidden><span></span><button type="button" class="cb" data-redo>やり直す</button><a class="cb pri" data-go href="scores.html'+(mk?'#mock':'')+'">グラフで見る</a></div>'
  +'<div class="zi"><button type="button" class="cb zno" data-none>'+nm(k)+'は受けてない</button>'
  +(mk?'<label>模試の種類<select data-f="org"><option value="">選ばない・そのほか</option><option>進研模試</option><option>東進模試</option><option>駿台模試</option><option>河合塾 全統模試</option></select></label>'
      :'<label>テストの名前<input data-f="n" maxlength="30" placeholder="例：2学期期末テスト（なくてもよい）"></label>')
  +'<div class="z3"><label><span>受けた月'+req+'</span><select data-f="ym">'+mo+'</select></label>'+num('p','<span>点数'+req+'</span>','例：'+(mk?'92':'65'),'step="0.5" inputmode="decimal"')+num('f',mk?'<span>満点'+req+'</span>':'満点',mk?'例：200':'100')+'</div>'
  +(mk?'<div class="z3">'+num('dv','全国偏差値','わかれば',dec)+num('a','平均点','わかれば',dec)+num('rk','全国順位','わかれば')+'</div>'
      :'<div class="z3">'+num('a','平均点','わかれば',dec)+num('rk','校内順位','わかれば')+num('rn','校内人数','わかれば')+'</div>')
  +'<details><summary>範囲を選ぶ（わかれば）</summary><div class="zr"></div></details>'
  +'<p class="zerr" role="alert"></p><button class="cb pri zsv">'+nm(k)+'の結果を保存</button></div></form>'}
 d.innerHTML='<style>#zdlg{max-height:94vh;overflow:auto;width:min(460px,94vw)}#zdlg .zb{padding:12px 14px;display:grid;gap:10px}#zdlg .zb>*{min-width:0}#zdlg p{margin:0;font-size:14px;line-height:1.6}#zdlg p.s{font-size:12px;color:var(--sub)}#zdlg [hidden]{display:none!important}'
  +'#zdlg .ztab{display:grid;grid-template-columns:1fr 1fr;gap:8px}#zdlg .ztab button{border:2px solid var(--navy);border-radius:10px;background:var(--bg);color:var(--navy);font:700 16px "Zen Maru Gothic",sans-serif;padding:8px 4px;cursor:pointer}#zdlg .ztab button small{display:block;font-size:12px}#zdlg .ztab button[aria-selected=true]{background:var(--navy);color:#fff}'
  +'#zdlg .zs{border:1.5px solid var(--line);border-radius:10px;padding:10px}#zdlg h4{margin:0 0 8px;font-size:15px;color:var(--navy)}#zdlg .zi{display:grid;gap:9px}#zdlg .zi>*{min-width:0}#zdlg label{font-size:13px;font-weight:700;display:grid;gap:3px}#zdlg .zrq{font-style:normal;font-size:10px;color:#c0283c;margin-left:3px}'
  +'#zdlg input:not([type=checkbox]),#zdlg select{font:16px "Zen Maru Gothic",sans-serif;padding:8px;border:1.5px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);width:100%;min-width:0}'
  +'#zdlg .z3{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:end}#zdlg .z3 select{padding:8px 2px;height:38px}#zdlg .z3 input{padding:8px 6px;height:38px;appearance:textfield;-moz-appearance:textfield}#zdlg .z3 input::placeholder{font-size:14px}#zdlg .z3 input::-webkit-inner-spin-button{display:none}'
  +'#zdlg .zno{border:2px dashed var(--navy);color:var(--navy);padding:9px}#zdlg .zsv{padding:10px}#zdlg .zd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700}#zdlg .zd span{font-size:14px}#zdlg .zd .cb{white-space:nowrap;text-decoration:none}#zdlg .zd a.cb.pri{color:#fff}'
  +'#zdlg summary{cursor:pointer;font-size:13px;font-weight:700}#zdlg .zr{margin-top:6px}#zdlg .zr .rowx select{padding:6px 2px;font-size:14px}#zdlg .zerr{color:#c0283c;font-weight:700;font-size:13px}#zdlg .zerr:empty{display:none}</style>'
  +'<div class="dh"><span id="zT">'+(view?'前回の結果':'先に、前回の結果を入れてください')+'</span><button type="button" data-x aria-label="閉じる">×</button></div>'
  +'<div class="zb"><p>'+(view?'入れた結果は、「テスト結果の記録」のグラフに出ます。直すときや、ほかの回を足すときも、グラフのページでできます。':'定期試験と全国模試の<b>両方が終わると、予定を入れられます。</b>受けていなければ「受けてない」を押してください。')+'</p>'
  +'<div class="ztab" role="tablist">'+ZK.map(function(k){return '<button type="button" role="tab" data-t="'+k+'">'+nm(k)+'<small></small></button>'}).join('')+'</div>'+ZK.map(sec).join('')
  +'<p class="s">入れた結果は、あなたのIDに保存されます。運営者が、前回との比較などの研究のために見ることがあります。</p></div>';
 dlg.parentNode.appendChild(d);
 var cur='';
 function zText(k){var r=zLast(k);return r?(r.ym||(r.d||'').slice(0,7)).replace('-','/')+'　'+r.n+'　'+r.p+' / '+r.f+'点'+(r.dv?'　偏差値 '+r.dv:''):'結果は入力ずみです'}
 function close(){if(d.close)d.close();d.remove()}
 function el(k){return d.querySelector('.zs[data-k="'+k+'"]')}
 function show(k){cur=k;ZK.forEach(function(q){var s=zState(q),t=d.querySelector('[data-t="'+q+'"]'),e=el(q);
   t.setAttribute('aria-selected',q===k?'true':'false');t.querySelector('small').textContent=s===1?'✓ 入力ずみ':s===2?'✓ 受けてない':'まだ';
   e.hidden=q!==k;e.querySelector('.zi').hidden=!!s;e.querySelector('.zd').hidden=!s;e.querySelector('.zd span').textContent=s===2?'✓ 「受けてない」にしました':'✓ '+zText(q);e.querySelector('[data-go]').hidden=s!==1;e.querySelector('[data-redo]').hidden=s!==2})}
 // 終わったら、残っているほうへ。両方終わったら予定の画面へ
 function step(k){if(view){show(k||ZK.filter(function(q){return !zState(q)})[0]||ZK[0]);d.scrollTop=0;return}if(zAll()){close();openD(null,date);return}show(ZK.filter(function(k){return !zState(k)})[0]);d.scrollTop=0}
 ZK.forEach(function(k){var e=el(k),err=e.querySelector('.zerr'),touched=false,b=e.querySelector('.zr'),P=SuuRange.create(b);P.set(k,[]);
  b.addEventListener('change',function(){touched=true});b.addEventListener('click',function(x){if(x.target.closest('button'))touched=true});
  d.querySelector('[data-t="'+k+'"]').onclick=function(){show(k)};
  e.querySelector('[data-none]').onclick=function(){zSet(k,2);step(k)};
  e.querySelector('[data-redo]').onclick=function(){zSet(k,0);show(k)};
  function read(){var v={},bad=false;Array.prototype.forEach.call(e.querySelectorAll('[data-f]'),function(i){v[i.getAttribute('data-f')]=i.value.trim();if(i.validity&&i.validity.badInput)bad=true});
   function N(q){return v[q]===''||v[q]==null?null:Number(v[q])}
   if(bad||['p','f','a','dv','rk','rn'].some(function(q){var n=N(q);return n!==null&&!(n>=0)}))return{e:'数字を確かめてください'};
   var p=N('p'),f=N('f');if(f===null&&k!=='模試')f=100;
   if(!v.ym)return{e:'受けた月を選んでください'};
   if(p===null)return{e:'点数を入れてください'};
   if(f===null)return{e:'満点を入れてください'};
   if(!(f>0)||p>f)return{e:'点数が満点より大きくなっています'};
   if(N('a')>f)return{e:'平均点が満点より大きくなっています'};
   if(N('dv')>100)return{e:'偏差値を確かめてください'};
   if(N('rk')&&N('rn')&&N('rk')>N('rn'))return{e:'順位が人数より大きくなっています'};
   return{r:{d:'',ym:v.ym,n:k==='模試'?(v.org||'前回の全国模試'):(v.n||'前回の定期試験'),k:k,org:v.org||'',rng:touched?P.get(k):[],p:p,f:f,a:N('a'),rk:N('rk')?Math.round(N('rk')):null,rn:N('rn')?Math.round(N('rn')):null,dv:N('dv')||null,m:'前回の結果（はじめに入力）',cal:''}}}
  e.onsubmit=function(x){x.preventDefault();err.textContent='';var q=read(),btn=e.querySelector('.zsv');if(btn.disabled)return;if(q.e){err.textContent=q.e;return}
   btn.disabled=true;api('/scores/save',{id:null,data:q.r}).then(function(){ZR=(ZR||[]).concat([q.r]);zSet(k,1);try{localStorage.setItem(SK,JSON.stringify(ZR))}catch(z){}
     render();if(document.body.contains(d))step(k)},function(){btn.disabled=false;err.textContent='保存できませんでした。少し待って、もう一度押してください。'})}});
 d.querySelector('[data-x]').onclick=close;
 d.addEventListener('cancel',function(x){x.preventDefault();close()});
 step();if(d.showModal)d.showModal();else d.setAttribute('open','')}
load();render();syncEv();cacheScores();zBtn();
})();
// ===== アプリとして入れる =====
(function(){var box=document.getElementById('inst');if(!box)return;var dp=null,btn=document.getElementById('instBtn'),hint=document.getElementById('instHint');
 var st=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(st)return;
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;box.classList.add('show');btn.hidden=false});
 btn.onclick=function(){if(!dp)return;dp.prompt();dp.userChoice.then(function(){dp=null;box.classList.remove('show')})};
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);if(ios){box.classList.add('show');hint.hidden=false}
 window.addEventListener('appinstalled',function(){box.classList.remove('show')});
 if('serviceWorker'in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
