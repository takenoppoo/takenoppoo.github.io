/* 数ラボ 効果音 + BGM
   BGM は「基本情報」サイト（kihon）のものをそのまま使用（曲ファイルなし。ブラウザで自動演奏。曲は3つから選べる） */
(function(){
var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
function LS(k,v){try{if(v===undefined)return localStorage.getItem('suulab_'+k);localStorage.setItem('suulab_'+k,v)}catch(e){return null}}
function ldv(k,d){try{var v=parseFloat(localStorage.getItem(k));return isNaN(v)?d:v}catch(e){return d}}
var actx=null, bgmVol=ldv('suulab_bgmvol',0.5), sfxOn=LS('se')!=='0', ctx=null, sfxGain=null;
// 集中用のBGM（ピアノ＋弦のやさしい音）。曲のファイルは使わず、ブラウザで自動演奏します
var bgmOn=false;try{bgmOn=localStorage.getItem('suulab_bgm')==='1'}catch(e){}
var bgm={run:false,timer:null,master:null,bus:null,next:0,n:0,last:-1};
var TRACKS=[
{id:'field',name:'冒険のフィールド',bpm:120,p:[{b:48,c:[60,64,67],m:[72,74,76,79,84]},{b:43,c:[59,62,67],m:[71,74,79,83,86]},{b:45,c:[57,60,64],m:[72,76,81,69,84]},{b:41,c:[57,60,65],m:[72,77,81,84,69]}],
 f:function(t,s,c){if(s%8===0)bkick(t,0.45);if(s%8===4)bnz(t,0.09,0.12,'bandpass',1800);
  if(s%2===0)btn(t,c.b,'triangle',0.2,0.17,0.005,900);
  if(s%2===0&&Math.random()<0.62)btn(t,bpick(c.m),'square',0.04,0.2,0.005,2800);
  if(s%4===2)c.c.forEach(function(m){btn(t,m,'square',0.015,0.12,0.003,2500)})}},
{id:'battle',name:'戦闘（軽め）',bpm:148,p:[{b:45,c:[57,60,64],m:[81,84,88,76]},{b:41,c:[53,57,60],m:[77,81,84,72]},{b:43,c:[55,59,62],m:[79,83,86,74]},{b:40,c:[52,56,59],m:[76,80,83,71]}],
 f:function(t,s,c){if(s%8===0||s%16===6)bkick(t,0.42);if(s%8===4)bnz(t,0.1,0.1,'bandpass',2000);if(s%2===0)bnz(t,0.025,0.03,'highpass',7500);
  if(s%2===0)btn(t,c.b,'triangle',0.2,0.1,0.004,900);
  btn(t,c.c[s%3]+24,'square',0.022,0.08,0.002,3000);
  if(s%4===0&&Math.random()<0.55)btn(t,bpick(c.m),'square',0.045,0.3,0.005,3200)}},
{id:'tick',name:'ちくたく（腕時計）',bpm:60,p:[{b:0,c:[],m:[]}],
 f:function(t,s){bnz(t,s%4===0?0.75:0.55,0.022,'bandpass',5600,12)}}
];
function mf(m){return 440*Math.pow(2,(m-69)/12)}
var nbuf=null;function noise(){if(!nbuf){nbuf=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);var d=nbuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nbuf}
function btn(t,m,type,v,dur,att,lpf){var o=actx.createOscillator(),g=actx.createGain(),lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=lpf||3500;o.type=type;o.frequency.value=mf(m);o.connect(g);g.connect(lp);lp.connect(bgm.bus);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+(att||0.01));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.start(t);o.stop(t+dur+0.05)}
function bnz(t,v,dur,ft,ff,q){var s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();s.buffer=noise();f.type=ft;f.frequency.value=ff;if(q)f.Q.value=q;s.connect(f);f.connect(g);g.connect(bgm.bus);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.start(t);s.stop(t+dur+0.02)}
function bkick(t,v){var o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);o.connect(g);g.connect(bgm.bus);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.25);o.start(t);o.stop(t+0.28)}
function bpick(a){var k=Math.floor(Math.random()*a.length);if(k===bgm.last)k=(k+1)%a.length;bgm.last=k;return a[k]}
var bgmTrack=ldv('suulab_bgmtrack_i',0);if(!(bgmTrack>=0&&bgmTrack<TRACKS.length))bgmTrack=0;
function bsched(){if(!bgm.run)return;var T=TRACKS[bgmTrack],st=60/T.bpm/4;while(bgm.next<actx.currentTime+0.4){var c=T.p[Math.floor(bgm.n/16)%T.p.length];T.f(bgm.next,bgm.n%16,c);bgm.next+=st;bgm.n++}}
function bgmGain(){return Math.max(0.0001,1.6*bgmVol)}
function bgmStart(){if(bgm.run)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
 var m=actx.createGain(),lp=actx.createBiquadFilter(),bus=actx.createGain();lp.type='lowpass';lp.frequency.value=5000;bus.connect(lp);lp.connect(m);m.connect(actx.destination);
 m.gain.setValueAtTime(0.0001,actx.currentTime);m.gain.linearRampToValueAtTime(bgmGain(),actx.currentTime+1.5);
 bgm.master=m;bgm.bus=bus;bgm.run=true;bgm.next=actx.currentTime+0.1;bgm.n=0;bgm.last=-1;bsched();bgm.timer=setInterval(bsched,100)}catch(e){}}
function bgmStop(){if(!bgm.run)return;bgm.run=false;clearInterval(bgm.timer);try{var m=bgm.master;m.gain.cancelScheduledValues(actx.currentTime);m.gain.setValueAtTime(m.gain.value,actx.currentTime);m.gain.linearRampToValueAtTime(0.0001,actx.currentTime+1);setTimeout(function(){try{m.disconnect()}catch(e){}},1500)}catch(e){}}

/* ---- 効果音（クリック音など。自作の短い音） ---- */
function sinit(){ if(!ctx){ctx=new AC();sfxGain=ctx.createGain();sfxGain.gain.value=0.5;sfxGain.connect(ctx.destination)} if(ctx.state==='suspended')ctx.resume() }
function stone(f,t,d,type,vol,f2){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(sfxGain);o.start(t);o.stop(t+d+0.02)}
var SE={click:function(t){stone(880,t,0.07,'triangle',0.35,1320)},nav:function(t){stone(660,t,0.08,'triangle',0.3,990);stone(990,t+0.06,0.09,'triangle',0.25)},
  voice:function(t){stone(523,t,0.09,'sine',0.35);stone(784,t+0.08,0.12,'sine',0.35)},stop:function(t){stone(784,t,0.09,'sine',0.3);stone(523,t+0.08,0.12,'sine',0.3)},
  on:function(t){[523,659,784].forEach(function(f,i){stone(f,t+i*0.07,0.12,'sine',0.3)})},off:function(t){[784,659,523].forEach(function(f,i){stone(f,t+i*0.07,0.12,'sine',0.3)})}};
function play(n){if(!sfxOn&&n!=='on'&&n!=='off')return;sinit();SE[n](ctx.currentTime+0.01)}
window.suulabSE=play;

/* ---- 操作ボタン（右上） ---- */
var ducked=false;
function applyDuck(){try{if(bgm.run&&bgm.master){bgm.master.gain.cancelScheduledValues(actx.currentTime);bgm.master.gain.linearRampToValueAtTime(Math.max(0.0001,bgmGain()*(ducked?0.3:1)),actx.currentTime+0.4)}}catch(e){}}
/* 音声を押してもBGMの音量は変えない */
var box=document.createElement('div'); box.id='sfxbox';
box.innerHTML='<button type="button" id="sfxBgm" aria-label="BGM">🎵</button><button type="button" id="sfxSe" aria-label="効果音">🔔</button><span class="sfxmore"><input type="range" id="sfxVol" min="0" max="1" step="0.05" aria-label="BGMの音量"><select id="sfxTrk" aria-label="BGMの曲"></select></span>';
var css=document.createElement('style'); css.textContent='#sfxbox{position:fixed;right:8px;bottom:var(--vbh,8px);z-index:60;display:flex;gap:4px;align-items:center;background:rgba(255,255,255,.94);border:1.5px solid #1F4E9A;border-radius:22px;padding:3px 6px;box-shadow:0 1px 4px rgba(0,0,0,.15);font-size:12px}#sfxbox button{width:32px;height:32px;border-radius:50%;border:0;background:transparent;font-size:17px;cursor:pointer;padding:0;opacity:.45}#sfxbox button.on{opacity:1;background:#e3f4f1}.sfxmore{display:flex;align-items:center;gap:4px}#sfxbox input{width:64px}#sfxbox select{font:inherit;max-width:130px}#sfxbar{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:2px solid #1FA596;box-shadow:0 -2px 10px rgba(0,0,0,.12)}#sfxbar .vrow{display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:6px 10px;max-width:960px;margin:0 auto;flex-wrap:wrap}body.sfxpad{padding-bottom:110px}@media print{#sfxbar{display:none}}#sfxbox.docked{display:contents}#sfxbox.docked button{border:1.5px solid #1F4E9A;border-radius:8px;width:38px;height:38px;background:#fff}#sfxbox.docked button.on{background:#e3f4f1}#sfxbox.docked .sfxmore{order:9;flex:1 1 100%;justify-content:flex-end}#vbar .vlab{min-width:0!important;flex-basis:60px!important}#sfxbox.docked #sfxTrk{max-width:150px;border:1.5px solid #1F4E9A;border-radius:8px;min-height:34px;color:#1F4E9A;background:#fff}@media print{#sfxbox{display:none}}';
document.head.appendChild(css); document.body.appendChild(box);
var bB=document.getElementById('sfxBgm'), bS=document.getElementById('sfxSe'), vol=document.getElementById('sfxVol'), trk=document.getElementById('sfxTrk'); vol.value=bgmVol;
TRACKS.forEach(function(t,i){var o=document.createElement('option');o.value=i;o.textContent=t.name;trk.appendChild(o)}); trk.value=bgmTrack;
function paint(){bB.classList.toggle('on',bgmOn);bS.classList.toggle('on',sfxOn);bB.title='BGM '+(bgmOn?'オン':'オフ');bS.title='効果音 '+(sfxOn?'オン':'オフ')}
paint();
bB.onclick=function(e){e.stopPropagation();bgmOn=!bgmOn;try{localStorage.setItem('suulab_bgm',bgmOn?'1':'0')}catch(x){}paint();if(bgmOn)bgmStart();else bgmStop()};
bS.onclick=function(e){e.stopPropagation();sfxOn=!sfxOn;LS('se',sfxOn?'1':'0');paint();play(sfxOn?'on':'off')};
vol.oninput=function(){bgmVol=parseFloat(vol.value);try{localStorage.setItem('suulab_bgmvol',vol.value)}catch(x){}applyDuck()};
trk.onchange=function(){bgmTrack=parseInt(trk.value,10);try{localStorage.setItem('suulab_bgmtrack_i',String(bgmTrack))}catch(x){}if(bgm.run){bgmStop();setTimeout(bgmStart,300)}};
/* オンになっていたら、ページを開いた時点で自動で鳴らす（ブラウザが止めた場合は、最初の操作で鳴り始める） */
if(bgmOn){
  try{bgmStart()}catch(e){}
  var evs=['pointerdown','keydown','touchstart','click'];
  var go=function(){try{if(!bgmOn)return;if(!bgm.run)bgmStart();if(actx&&actx.state!=='running')actx.resume()}catch(e){}
    if(actx&&actx.state==='running')evs.forEach(function(n){document.removeEventListener(n,go,true)})};
  evs.forEach(function(n){document.addEventListener(n,go,true)});
}
/* 音声バーがあるページでは、バーの速度のとなりに合体する */
function dock(){var bar=document.getElementById('vbar'),row=bar&&bar.querySelector('.vrow'),fb=document.getElementById('sfxbar');
  if(row){if(box.parentNode!==row){row.appendChild(box);box.classList.add('docked')}
    if(fb)fb.remove();document.body.classList.remove('sfxpad');
    document.documentElement.style.setProperty('--vbh',(bar.offsetHeight+8)+'px')}
  else{ /* 音声バーが無いページ（ホーム・単元ページなど）でも、同じ下のバーにBGMを出す */
    if(!fb){fb=document.createElement('div');fb.id='sfxbar';fb.innerHTML='<div class="vrow"></div>';document.body.appendChild(fb)}
    var r=fb.firstChild;if(box.parentNode!==r){r.appendChild(box);box.classList.add('docked')}
    document.body.classList.add('sfxpad');document.documentElement.style.setProperty('--vbh',(fb.offsetHeight+8)+'px')}}
try{new MutationObserver(dock).observe(document.body,{childList:true});window.addEventListener('resize',dock);dock();setTimeout(dock,300)}catch(e){}
/* ページを離れる／別のアプリへ移ったら止める（基本情報サイトと同じ） */
document.addEventListener('visibilitychange',function(){if(document.hidden){try{bgmStop()}catch(e){}}else{try{if(bgmOn&&!bgm.run)bgmStart()}catch(e){}}});
window.addEventListener('pagehide',function(){if(window.__spaNav)return;try{bgmStop()}catch(e){}});

/* ページを移ってもBGMが途切れないよう、内部リンクはページ全体を読み直さず中身だけ入れ替える */
var cache={};
function runScripts(list){list.forEach(function(o){
  var t=o.getAttribute('type')||'';
  if(o.src||o.getAttribute('src')){
    var src=o.getAttribute('src'); if(/(^|\/)sfx\.js/.test(src))return;
    if(/voice\.js/.test(src)){var n=document.createElement('script');n.src=src+(src.indexOf('?')<0?'?':'&')+'t='+Date.now();document.body.appendChild(n);return}
    if(document.querySelector('script[src="'+src+'"]'))return;
    var n2=document.createElement('script');n2.src=src;document.body.appendChild(n2);return}
  if(t&&t!=='text/javascript')return;
  var n3=document.createElement('script');n3.textContent=o.textContent;document.body.appendChild(n3);n3.remove()})}
function swap(html){
  var d=new DOMParser().parseFromString(html,'text/html');
  window.__spaNav=true;try{window.dispatchEvent(new Event('pagehide'))}catch(e){}window.__spaNav=false;
  document.body.appendChild(box);box.classList.remove('docked');var fb0=document.getElementById('sfxbar');if(fb0)fb0.remove();var old=document.getElementById('vbar');if(old)old.remove();document.documentElement.style.removeProperty('--vbh');
  d.querySelectorAll('link[rel=stylesheet]').forEach(function(l){var h=l.getAttribute('href');if(h&&!document.querySelector('link[rel=stylesheet][href="'+h+'"]'))document.head.appendChild(l.cloneNode(true))});
  document.title=d.title;
  var keep=document.getElementById('sfxbox');
  Array.prototype.slice.call(document.body.childNodes).forEach(function(n){if(n!==keep)n.remove()});
  document.body.className=d.body.className;
  var scripts=[];
  Array.prototype.slice.call(d.body.childNodes).forEach(function(n){
    if(n.nodeType===1&&n.tagName==='SCRIPT'){
      if((n.getAttribute('type')||'')==='application/json')document.body.appendChild(document.importNode(n,true));
      else scripts.push(n);
      return}
    document.body.appendChild(document.importNode(n,true))});
  runScripts(scripts);
}
function go(url,push){
  var u=new URL(url,location.href);
  var key=u.origin+u.pathname;
  var p=cache[key]?Promise.resolve(cache[key]):fetch(u.origin+u.pathname+u.search,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){if(!/<body[\s>]/i.test(h)||!/id="sfxbox"|sfx\.js/.test(h))throw 0;cache[key]=h;return h});
  p.then(function(h){try{swap(h)}catch(x){location.href=u.href;return}if(push)history.pushState({spa:1},'',u.href);
    if(u.hash){var el=document.getElementById(u.hash.slice(1));if(el)el.scrollIntoView();else scrollTo(0,0)}else scrollTo(0,0)})
   .catch(function(){location.href=u.href});
}
var spaOK=false;try{spaOK=/^https?:$/.test(location.protocol)&&location.origin!=='null'&&window.top===window&&!!window.fetch&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);if(spaOK)history.replaceState(history.state,'')}catch(x){spaOK=false}
document.addEventListener('click',function(e){
  if(!spaOK||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;
  var h=a.getAttribute('href');if(!h||h[0]==='#'||/^(mailto:|tel:|javascript:)/.test(h))return;
  var u;try{u=new URL(h,location.href)}catch(x){return}
  if(u.origin!==location.origin||!/(\.html|\/)$/.test(u.pathname))return;
  if(u.pathname===location.pathname&&u.search===location.search)return;
  e.preventDefault();go(u.href,true)});
window.addEventListener('popstate',function(){go(location.href,false)});
/* クリック音 */
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('a,button,summary,select,.vbtn,#vbar button,[role=button]'); if(!t||t.closest('#sfxbox'))return;
  if(t.classList&&t.classList.contains('vbtn'))return play(t.classList.contains('on')?'stop':'voice');
  if(t.closest('#vbar'))return play('click');
  if(t.tagName==='A'&&t.getAttribute('href')&&t.getAttribute('href')[0]!=='#')return play('nav');
  play('click');
},true);
})();
