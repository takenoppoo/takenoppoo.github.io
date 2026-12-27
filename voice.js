/* 数ラボ 音声読み上げ（VOICEVOXの音声ファイル → このパソコンのVOICEVOX → ブラウザの音声、の順に使う） */
(function(){
var node=document.getElementById('voice-data'); if(!node)return;
var P=JSON.parse(node.textContent).parts, els=[], cur=-1, token=0, audio=null, playing=false, manifests={}, vvOK=null;
/* 体験版のページは、本編の同じページの台本・音声名をそのまま使う（本編を直せば体験版も自動で同じになる） */
if(/^\/taiken\//.test(location.pathname)){try{fetch(location.pathname.replace('/taiken/','/'),{cache:'no-cache'}).then(function(r){return r.ok?r.text():''}).then(function(t){var m=t.match(/id="voice-data">([\s\S]*?)<\/script>/);if(!m)return;JSON.parse(m[1]).parts.forEach(function(q){for(var i=0;i<P.length;i++)if(P[i].id===q.id){P[i].text=q.text;P[i].h=q.h}})}).catch(function(){})}catch(e){}}
/* 声の種類：ずんだもん（audio/）・もち子さん（audio_mochiko/） */
var VOICES={zunda:{name:'ずんだもん',dir:'audio',spk:3,cred:'VOICEVOX:ずんだもん'},mochiko:{name:'もち子さん',dir:'audio_mochiko',spk:20,cred:'VOICEVOX:もち子(cv 明日葉よもぎ)'}};
var LS=function(k,v){try{if(v===undefined)return localStorage.getItem('suulab_'+k);localStorage.setItem('suulab_'+k,v)}catch(e){return null}};
var cfg={speed:parseFloat(LS('speed'))||1, mode:'auto', host:LS('host')||'http://127.0.0.1:50021', voice:(LS('voice')==='zunda'?'zunda':'mochiko'), cont:LS('cont')!=='0'};
cfg.spk=VOICES[cfg.voice].spk;
function $(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
document.body.classList.add('vpad');

/* ---- 部分ごとのボタン（解答＝STEP＋答案のグループだけ続けて読む。見出しに「解答まとめ」のボタンも付く） ---- */
var grpHead={}, gbtn=null;
P.forEach(function(p,i){ if(/^s\d+$/.test(p.id)||p.id==='a'){p.grp='sol'; if(grpHead.sol==null)grpHead.sol=i} });
P.forEach(function(p,i){
  var el=document.querySelector('[data-v="'+p.id+'"]'); els[i]=el; if(!el)return;
  var b=$('button','vbtn','🔊'); b.type='button'; b.title=p.label+'を読む'; b.setAttribute('aria-label',p.label+'を読み上げる');
  b.onclick=function(ev){ev.stopPropagation(); if(playing&&cur===i)stop(); else start(i,false)};
  el.insertBefore(b,el.firstChild); p.btn=b;
  var h=el.querySelector('h2,.step-h,.ah'); if(h)h.classList.add('vpart-h');
});
if(grpHead.sol!=null){
  var h0=grpHead.sol, el0=els[h0], sec=el0&&el0.closest?el0.closest('section'):null, sh=sec&&sec.querySelector('h2');
  if(sh){
    gbtn=$('button','vbtn vgrp','🔊'); gbtn.type='button'; gbtn.title='解答をまとめて読む'; gbtn.setAttribute('aria-label','解答をまとめて読み上げる');
    gbtn.onclick=function(ev){ev.stopPropagation(); if(playing&&P[cur]&&P[cur].grp==='sol')stop(); else start(h0,false)};
    sh.insertBefore(gbtn,sh.firstChild); sh.classList.add('vpart-h'); if(getComputedStyle(sec).position==='static')sec.style.position='relative';
  }
}
/* ---- 下の操作バー ---- */
var bar=$('div'); bar.id='vbar';
var row=$('div','vrow');
var bPrev=$('button',0,'⏮'), bPlay=$('button','main','▶'), bNext=$('button',0,'⏭'), lab=$('span','vlab','全部を通して聞く');
var sel=$('select'); [0.75,1,1.25,1.5,1.75,2,2.5,3].forEach(function(s){var o=$('option',0,s+'×');o.value=s;if(s===cfg.speed)o.selected=true;sel.appendChild(o)});
sel.setAttribute('aria-label','速度');
var vsel=$('select','vvoice'); Object.keys(VOICES).forEach(function(k){var o=$('option',0,VOICES[k].name);o.value=k;if(k===cfg.voice)o.selected=true;vsel.appendChild(o)});
vsel.setAttribute('aria-label','声の種類');
[bPrev,bPlay,bNext].forEach(function(b){b.type='button'});
bPrev.setAttribute('aria-label','前へ');bNext.setAttribute('aria-label','次へ');bPlay.setAttribute('aria-label','再生・停止');
row.appendChild(bPrev);row.appendChild(bPlay);row.appendChild(bNext);row.appendChild(lab);row.appendChild(vsel);row.appendChild(sel);bar.appendChild(row);
var cred=$('div','vcred',''); bar.appendChild(cred);
var msg=$('div','vmsg',''); bar.appendChild(msg);
document.body.appendChild(bar);
function fit(){document.documentElement.style.setProperty('--vbh',(bar.offsetHeight+8)+'px')}
fit();window.addEventListener('resize',fit);setTimeout(fit,300);
sel.onchange=function(){cfg.speed=parseFloat(sel.value);LS('speed',cfg.speed);if(audio)audio.playbackRate=cfg.speed};
vsel.onchange=function(){cfg.voice=vsel.value;LS('voice',cfg.voice);cfg.spk=VOICES[cfg.voice].spk;
  if(playing){var i=cur;start(i,false,allMode)}};

/* ---- 音声の取得 ---- */
function loadManifest(k){
  if(manifests[k])return Promise.resolve(manifests[k]);
  return fetch(VOICES[k].dir+'/manifest.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(m){manifests[k]=m;return m});
}
/* 選んだ声のファイルだけを探す（別の声には切りかえない。なければVOICEVOX本体かブラウザの音声） */
function findFile(p){
  var mine=cfg.voice;
  return loadManifest(mine).then(function(m){
    return m[p.h]?{v:mine,url:VOICES[mine].dir+'/'+m[p.h]}:null;
  });
}
function vvCheck(){
  if(vvOK!==null)return Promise.resolve(vvOK);
  var c=new AbortController(); var t=setTimeout(function(){c.abort()},1500);
  return fetch(cfg.host+'/version',{signal:c.signal}).then(function(r){clearTimeout(t);vvOK=r.ok;return vvOK}).catch(function(){clearTimeout(t);vvOK=false;return false});
}
function chooseEngine(p){
  if(cfg.mode==='web')return Promise.resolve({e:'web'});
  return findFile(p).then(function(f){
    if((cfg.mode==='auto'||cfg.mode==='file')&&f)return {e:'file',f:f};
    if(cfg.mode==='file')return {e:'none'};
    return vvCheck().then(function(ok){return {e:ok?'vv':(cfg.mode==='vv'?'none':'web')}});
  });
}
function vvLine(text){
  var q=cfg.host+'/audio_query?speaker='+cfg.spk+'&text='+encodeURIComponent(text);
  return fetch(q,{method:'POST'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(js){
    return fetch(cfg.host+'/synthesis?speaker='+cfg.spk,{method:'POST',headers:{'Content-Type':'application/json'},body:js})}).then(function(r){if(!r.ok)throw 0;return r.blob()});
}
function playBlobUrl(url,tk){
  return new Promise(function(res){
    var a=new Audio(url); audio=a; a.playbackRate=cfg.speed;
    a.onended=function(){res(true)}; a.onerror=function(){res(false)};
    a.play().catch(function(){res(false)});
  });
}
function speakWeb(lines,tk){
  return new Promise(function(res){
    var syn=window.speechSynthesis; if(!syn){res(false);return}
    syn.cancel(); var vs=syn.getVoices().filter(function(v){return /^ja/i.test(v.lang)});
    lines.forEach(function(t,i){var u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=cfg.speed;if(vs[0])u.voice=vs[0];
      if(i===lines.length-1){u.onend=function(){res(true)};u.onerror=function(){res(true)}}syn.speak(u)});
    if(!lines.length)res(true);
  });
}
function readPart(i,tk){
  var p=P[i], lines=p.text.split('\n').filter(Boolean);
  return chooseEngine(p).then(function(r){
    var eng=r.e;
    if(tk!==token)return false;
    if(eng==='none'){msg.textContent='この部分の音声ファイルはまだありません。「声の出し方」を変えてください。';return true}
    cred.textContent=(eng==='web')?'ブラウザの音声で読んでいます（VOICEVOXの音声ではありません）':'音声：'+VOICES[eng==='file'?r.f.v:cfg.voice].cred;
    if(eng==='file')return playBlobUrl(r.f.url,tk);
    if(eng==='web')return speakWeb(lines,tk);
    /* vv: 1文ずつ作って、次の文を先に用意しながら再生 */
    var next=vvLine(lines[0]), k=0;
    function loop(){
      if(tk!==token)return Promise.resolve(false);
      if(k>=lines.length)return Promise.resolve(true);
      var cur=next; k++; next=k<lines.length?vvLine(lines[k]):null;
      return cur.then(function(b){if(tk!==token)return false;return playBlobUrl(URL.createObjectURL(b),tk)}).then(function(ok){return ok===false&&tk!==token?false:loop()})
        .catch(function(){vvOK=false;msg.textContent='VOICEVOXにつながりません。起動と「VOICEVOXの場所」を確かめてください。';return speakWeb(lines.slice(k-1),tk)});
    }
    return loop();
  });
}

/* ---- 操作 ---- */
function mark(i){
  els.forEach(function(e){if(e)e.classList.remove('vnow')});
  P.forEach(function(p){if(p.btn){p.btn.classList.remove('on');p.btn.textContent='🔊'}});if(gbtn){gbtn.classList.remove('on');gbtn.textContent='🔊'}
  if(i>=0&&els[i]){els[i].classList.add('vnow');P[i].btn&&(P[i].btn.classList.add('on'),P[i].btn.textContent='■');if(gbtn&&P[i].grp==='sol'){gbtn.classList.add('on');gbtn.textContent='■'}
    var r=els[i].getBoundingClientRect(), vh=window.innerHeight, c=r.top+r.height/2; if(Math.abs(c-vh/2)>vh*0.12)els[i].scrollIntoView({behavior:'smooth',block:(r.height>vh*0.8?'start':'center')})}
  lab.textContent=i>=0?P[i].label:'全部を通して聞く';
}
function ev(on){try{window.dispatchEvent(new CustomEvent('suulab-voice',{detail:on}))}catch(e){}}
function stop(){ev(false);token++;playing=false;if(audio){audio.pause();audio=null}if(window.speechSynthesis)window.speechSynthesis.cancel();bPlay.textContent='▶';mark(-1);cur=-1;
  if('mediaSession' in navigator)navigator.mediaSession.playbackState='paused'}
var allMode=false;
function start(i,auto,all){
  if(!auto)allMode=!!all;
  stop(); ev(true); cur=i; playing=true; var tk=++token; msg.textContent=''; bPlay.textContent='⏸'; mark(i);
  if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:P[i].label,artist:'数ラボ',album:document.title});navigator.mediaSession.playbackState='playing'}catch(e){}}
  readPart(i,tk).then(function(ok){
    if(tk!==token)return;
    if(ok!==false&&i+1<P.length&&(allMode||(P[i].grp&&P[i+1].grp===P[i].grp))){start(i+1,true)}else{stop()}
  });
}
bPlay.onclick=function(){playing?stop():start(Math.max(cur,0),false,true)};
bNext.onclick=function(){start(Math.min((cur<0?0:cur)+1,P.length-1),false,true)};
bPrev.onclick=function(){start(Math.max((cur<0?0:cur)-1,0),false,true)};
if('mediaSession' in navigator){try{
  navigator.mediaSession.setActionHandler('nexttrack',function(){bNext.onclick()});
  navigator.mediaSession.setActionHandler('previoustrack',function(){bPrev.onclick()});
  navigator.mediaSession.setActionHandler('pause',stop);navigator.mediaSession.setActionHandler('play',function(){bPlay.onclick()});
}catch(e){}}
window.addEventListener('pagehide',stop);
})();
/* 解説動画：例題のページだけ、問題文の下に動画を出す video.js を読む（動画の一覧は videos.txt） */
if(document.querySelector('main .qbox')&&!/\/(kaito-|taiken\/)/.test(location.pathname)){var vj=document.createElement('script');vj.src='video.js?t='+Date.now();document.body.appendChild(vj)}
/* 体験版の例題ページにも動画を出す */
if(document.querySelector('main .qbox')&&/^\/taiken\/(?!kaito-)/.test(location.pathname)){var tv=document.createElement('script');tv.src='/taiken-video.js?t='+Date.now();document.body.appendChild(tv)}
