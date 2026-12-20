(function(){
var TYPES=[['定期試験','var(--t1)'],['小テスト','var(--t2)'],['模試','var(--t3)'],['提出','var(--t4)'],['その他','var(--t5)']];
var KEY='suulab_cal',ev=[],today=new Date();today.setHours(0,0,0,0);
var cur=new Date(today.getFullYear(),today.getMonth(),1),editId=null;
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parse(s){var a=s.split('-');return new Date(+a[0],+a[1]-1,+a[2])}
function add(n){var d=new Date(today);d.setDate(d.getDate()+n);return iso(d)}
function load(){try{var r=localStorage.getItem(KEY);if(r){ev=JSON.parse(r);return}}catch(e){}
 ev=[]}
function sm(){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ev))}catch(e){}}
function col(i){return TYPES[i][1]}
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
  (function(k){c.onclick=function(){openD(null,k)}})(k);grid.appendChild(c)}
 var lg=document.getElementById('legend');lg.innerHTML='';TYPES.forEach(function(t){var s=document.createElement('span');s.innerHTML='<i style="background:'+t[1]+'"></i>'+t[0];lg.appendChild(s)});
 sm();var up=document.getElementById('up');up.innerHTML='';
 var list=ev.filter(function(e){return parse(e.date)>=today}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0}).slice(0,6);
 document.getElementById('upE').hidden=list.length>0;
 list.forEach(function(e){var dd=Math.round((parse(e.date)-today)/864e5),li=document.createElement('li');li.style.borderLeftColor=col(e.type);
  var dl=document.createElement('div');dl.className='dl';dl.innerHTML=dd===0?'<b>今日</b>':dd===1?'<b>明日</b>':'<span>あと</span><b>'+dd+'</b><span>日</span>';
  var tt=document.createElement('div');tt.className='tt';var a=document.createElement('div');a.textContent=e.title;var s=document.createElement('small');var p=parse(e.date);
  s.textContent=(p.getMonth()+1)+'/'+p.getDate()+'（'+'日月火水木金土'[p.getDay()]+'）　'+TYPES[e.type][0]+(e.rng&&e.rng.length?'　'+SuuRange.text(e.rng,e.type===2?'模試':''):'')+(e.memo?'　'+e.memo:'');tt.appendChild(a);tt.appendChild(s);li.appendChild(dl);li.appendChild(tt);li.onclick=function(){openD(e)};up.appendChild(li)});
}
var RN=['定期試験','小テスト','模試'],RP=SuuRange.create(document.getElementById('rgBox')),rgW=document.getElementById('rgW');
function rgUI(){rgW.hidden=sel>2;if(sel<=2){document.getElementById('rgT').textContent=sel===2?'範囲（科目ごとに「どの単元まで」を選ぶ）':'範囲（単元を選ぶ・いくつでも）';RP.kind(RN[sel])}}
var dlg=document.getElementById('dlg'),fT=document.getElementById('fT'),fD=document.getElementById('fD'),fM=document.getElementById('fM'),tp=document.getElementById('types'),sel=0;
function drawTypes(){tp.innerHTML='';TYPES.forEach(function(t,i){var l=document.createElement('label');l.style.setProperty('--c',t[1]);l.innerHTML='<input type="radio" name="ty"'+(i===sel?' checked':'')+'><span>'+t[0]+'</span>';l.querySelector('input').onchange=function(){sel=i;rgUI()};tp.appendChild(l)})}
function openD(e,date){editId=e?e.id:null;sel=e?e.type:0;fT.value=e?e.title:'';fD.value=e?e.date:(date||iso(today));fM.value=e?(e.memo||''):'';
 document.getElementById('dT').textContent=e?'予定をなおす':'予定を入れる';document.getElementById('fDel').hidden=!e;drawTypes();if(sel<=2)RP.set(RN[sel],e&&e.rng);rgUI();
 if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');setTimeout(function(){fT.focus()},50)}
function closeD(){if(dlg.close)dlg.close();else dlg.removeAttribute('open')}
document.getElementById('dX').onclick=closeD;document.getElementById('fC').onclick=closeD;
document.getElementById('fm').onsubmit=function(x){x.preventDefault();var o={type:sel,title:fT.value.trim(),date:fD.value,memo:fM.value.trim(),rng:sel<=2?RP.get(RN[sel]):[]};if(!o.title||!o.date)return;
 if(editId){ev.forEach(function(e){if(e.id===editId){e.type=o.type;e.title=o.title;e.date=o.date;e.memo=o.memo;e.rng=o.rng;delete e.s}})}else{o.id=Date.now();ev.push(o)}
 save();closeD();var p=parse(o.date);cur=new Date(p.getFullYear(),p.getMonth(),1);render()};
document.getElementById('fDel').onclick=function(){ev=ev.filter(function(e){return e.id!==editId});save();closeD();render()};
document.getElementById('prev').onclick=function(){cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);render()};
document.getElementById('next').onclick=function(){cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);render()};
document.getElementById('tod').onclick=function(){cur=new Date(today.getFullYear(),today.getMonth(),1);render()};
document.getElementById('add').onclick=function(){openD(null)};
load();render();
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
