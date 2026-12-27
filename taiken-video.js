/* 数ラボの体験版（taiken/）の解説動画。中身は video.js と同じで、ページの名前の読み方だけがちがう。動画の一覧は本編と同じ videos.txt。videos.txt に動画の場所がある例題にだけ、問題文のすぐ下に再生画面を出す（動画の本体は Cloudflare R2 に置く。置き場所のアドレスは、videos.txt の「置き場所｜」の行だけを直せば変えられる。YouTubeのURLも使える） */
(function(){
var oni=/^\/suurabo-oni\//.test(location.pathname);
var m=location.pathname.match(/^\/taiken\/([^\/]+?)(?:\.html)?$/i);   /* 体験版のページだけ */
var at=document.querySelector(oni?'.lesson .qbox':'main .qbox'); if(!m||!at)return;
var id=decodeURIComponent(m[1]).toLowerCase(); if(!oni&&/^kaito-/.test(id))return;   /* 本編の別冊（解答）には出さない */
function parse(u,base){
  if(/^(oni|main)\/[\w-]+\.mp4(?:\?v=\w+)?$/.test(u))return base?{f:base+u}:null;
  if(/^https:\/\/[^\s?#]+\.mp4$/.test(u))return {f:u};
  var f=u.match(/^(?:https:\/\/takenoppoo\.github\.io)?(\/[\w-]+\/[\w-]+\.mp4)$/); if(f)return {f:f[1]};
  var v=(u.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/)||[])[1]; if(!v)return null;
  var t=(u.match(/[?&#](?:t|start)=(\w+)/)||[])[1]||'', s=0, h=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if(h)s=(+h[1]||0)*3600+(+h[2]||0)*60+(+h[3]||0);
  return {v:v,s:s};
}
function quiet(){   /* 読み上げとBGMを止める。BGMの設定はオンのまま残し、次にページを開いたときは今までどおり鳴る */
  var pl=document.querySelector('#vbar .main'); if(pl&&pl.textContent==='⏸')pl.click();
  var bg=document.getElementById('sfxBgm'); if(bg&&bg.classList.contains('on')){bg.click();try{localStorage.setItem('suulab_bgm','1')}catch(e){}}
}
function css(){
  if(oni||document.getElementById('vidcss'))return;   /* 鬼は lab.css に書いてある */
  var s=document.createElement('style'); s.id='vidcss';
  s.textContent='.vidf{position:relative;width:100%;max-width:640px;aspect-ratio:16/9;margin:6px auto;border-radius:10px;overflow:hidden;background:#14284d}'+
    '.vidf iframe,.vidf video{position:absolute;inset:0;width:100%;height:100%;border:0;background:#14284d}'+
    '.vidb{position:absolute;inset:0;width:100%;height:100%;border:0;background:none;color:#fff;font:inherit;font-size:1.1em;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}'+
    '.vidb span{font-size:1.5em;width:2.2em;height:1.6em;line-height:1.6em;border-radius:.4em;background:#1FA596}'+
    '.vidb small{font-weight:400;font-size:.72em;opacity:.85;padding:0 12px}'+
    '.vidb:focus-visible{outline:3px solid #9fd8ff;outline-offset:-6px}@media print{.vid{display:none}}';
  document.head.appendChild(s);
}
/* サイトの中の動画（mp4）を再生する。読みこめないときは、ボタンにもどして知らせる */
function play(f,b,src){
  var v=document.createElement('video');
  v.controls=true; v.playsInline=true; v.preload='auto'; v.setAttribute('controlsList','nodownload'); v.setAttribute('aria-label','解説動画');
  v.onplay=quiet;
  v.onerror=function(){
    if(v.parentNode!==f)return;
    var m=b.querySelector('small')||b.appendChild(document.createElement('small'));
    m.textContent='動画を読みこめませんでした。少し待ってから、もう一度押してください。'; f.replaceChild(b,v);
  };
  v.src=src; f.replaceChild(v,b); v.focus();
  var q=v.play(); if(q&&q.catch)q.catch(function(){});   /* 自動で始まらない端末では、動画の再生ボタンを押してもらう */
}
/* 読み上げを始めたら、動画を止める（声が重ならないように） */
document.addEventListener('click',function(e){
  if(e.isTrusted&&e.target.closest&&e.target.closest('.vbtn,#vbar button'))document.querySelectorAll('.vidf video').forEach(function(v){v.pause()});
},true);
fetch('videos.txt',{cache:'no-cache'}).then(function(r){return r.ok?r.text():''}).then(function(t){
  var L=[], base=(t.match(/^\uFEFF?置き場所[｜|]\s*(https:\/\/[^\s｜|]+)/m)||[])[1]||''; if(base)base=base.replace(/\/*$/,'/');
  t.replace(/^\uFEFF/,'').split(/\r?\n/).forEach(function(l){
    if(/^\s*#/.test(l)||l.split(/[｜|\s]/)[0].toLowerCase()!==id)return;
    l.split(/[｜|]/).slice(1).join(' ').split(/\s+/).forEach(function(u){var p=parse(u,base);if(p)L.push(p)});
  });
  if(!L.length||!at.isConnected||at.parentNode.querySelector('.vid'))return;   /* 読みこみ中に別のページへ移ったときは出さない */
  css();
  var box=document.createElement('section'); box.className='bar navy vid'; box.innerHTML='<h2>解説動画</h2>';
  L.forEach(function(p,i){
    var f=document.createElement('div'); f.className='vidf';
    var b=document.createElement('button'); b.type='button'; b.className='vidb'; b.innerHTML='<span aria-hidden="true">▶</span>'+(L.length>1?'解説動画 '+(i+1)+' を見る':'解説動画を見る')+(p.v?'<small>YouTubeの動画が、このページの中で再生されます</small>':'');
    b.onclick=function(){
      quiet();
      if(p.f)return play(f,b,p.f);
      var e=document.createElement('iframe');
      e.src='https://www.youtube-nocookie.com/embed/'+p.v+'?autoplay=1&rel=0&playsinline=1'+(p.s?'&start='+p.s:'');
      e.title='解説動画'; e.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; e.allowFullscreen=true; e.referrerPolicy='strict-origin-when-cross-origin';
      f.replaceChild(e,b);
    };
    f.appendChild(b); box.appendChild(f);
  });
  at.parentNode.insertBefore(box,at.nextSibling);
}).catch(function(){});
})();
