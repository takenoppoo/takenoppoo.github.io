/* 数ラボ「このサイトの使い方」動画：ナビのボタン＋初めてログインしたときの自動表示 */
(function(){
var base=(function(){var s=document.currentScript;var u=s&&s.src?s.src:location.href;return u.slice(0,u.lastIndexOf('/')+1)})();
var f=location.pathname.split('/').pop()||'index.html';
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var css=document.createElement('style');
css.textContent='#guideM{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:12px}'
+'#guideM.on{display:flex}'
+'#guideM .gb{background:#fff;border:3px solid #1F4E9A;border-radius:14px;width:min(960px,100%);max-height:100%;overflow:auto;padding:10px 12px 12px}'
+'#guideM .gh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;color:#1F4E9A;font-weight:700;font-size:1.05rem}'
+'#guideM .gx{border:2px solid #1F4E9A;background:#fff;color:#1F4E9A;border-radius:8px;font:inherit;font-weight:700;padding:6px 14px;cursor:pointer;white-space:nowrap}'
+'#guideM video{display:block;width:100%;aspect-ratio:16/9;background:#000;border-radius:8px}'
+'#guideM .gn{font-size:.8rem;color:#555;margin:0;line-height:1.5;flex:1 1 220px}'
+'#guideM .gf{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px}'
+'#guideM .go{display:none;margin-left:auto;background:#1F4E9A;color:#fff;border:0;border-radius:10px;font:inherit;font-weight:700;font-size:1.05rem;padding:12px 22px;cursor:pointer;text-decoration:none;white-space:nowrap}'
+'#guideM .go.on{display:inline-block}';
document.head.appendChild(css);
var m=null,v=null;
function build(){
  if(m)return;
  m=document.createElement('div');m.id='guideM';m.setAttribute('role','dialog');m.setAttribute('aria-label','このサイトの使い方');
  m.innerHTML='<div class="gb"><div class="gh"><span>このサイトの使い方（約3分）</span><button type="button" class="gx">とじる ✕</button></div>'
   +'<video controls playsinline preload="metadata"></video>'
   +'<div class="gf"><p class="gn">音声が出ます。いつでも、ヘッダーの「このサイトの使い方」からもう一度見られます。<br>VOICEVOX:ずんだもん／VOICEVOX:春日部つむぎ／VOICEVOX:あんこもん</p><a class="go" href="#"></a></div></div>';
  document.body.appendChild(m);
  v=m.querySelector('video');
  m.querySelector('.gx').onclick=close;
  m.addEventListener('click',function(e){if(e.target===m)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('on'))close()});
}
function open(o){o=o||{};build();if(!v.getAttribute('src'))v.src=base+'guide/suulab_guide.mp4?v=3';
  var go=m.querySelector('.go');
  if(o.label){go.textContent=o.label;go.href=o.href||'#';go.onclick=o.onclick||null;go.classList.add('on')}else{go.classList.remove('on');go.onclick=null}
  m.classList.add('on');try{v.currentTime=0}catch(e){}
  if(o.play){try{var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}}
function close(){if(!m)return;try{v.pause()}catch(e){}m.classList.remove('on')}
window.suulabGuide={open:open,close:close};
function start(){
  var nav=document.querySelector('.site-h nav');
  if(nav&&!nav.querySelector('.guide-btn')){
    var a=document.createElement('a');a.href='#';a.className='guide-btn';a.innerHTML='このサイトの<br>使い方';
    a.onclick=function(e){e.preventDefault();open()};nav.appendChild(a);
  }
  // 初めてログインしたとき（このID・この端末で1回目）だけ自動で出す
  var u=get('suulab_user');
  if(get('suulab_tok')&&u&&!/^(login|admin)\.html$/.test(f)){
    var k='suulab_guide_seen_'+u;
    if(!get(k)){set(k,'1');open({label:'本編へ進む →',href:'index.html',onclick:function(e){if(f==='index.html'||f===''){e.preventDefault();close()}}})}
  }
  // ログイン画面・新規登録画面：画面の上に動画を置く（ログイン／新規登録どちらのタブでも見える）
  if(f==='login.html'){
    var tb=document.querySelector('main h1')||document.getElementById('tabs');
    if(tb&&!document.getElementById('guideInline')){
      var d=document.createElement('section');d.id='guideInline';
      d.style.cssText='background:#fff;border:2px solid #1F4E9A;border-radius:14px;padding:10px 12px 12px;margin:0 0 16px';
      d.innerHTML='<div style="font-weight:700;color:#1F4E9A;margin:0 0 8px">まずは、このサイトの使い方（約3分）</div>'
        +'<video controls playsinline preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;background:#000;border-radius:8px" src="'+base+'guide/suulab_guide.mp4?v=3"></video>'
        +'<p style="font-size:.8rem;color:#555;margin:8px 0 0;line-height:1.5">音声が出ます。VOICEVOX:ずんだもん／VOICEVOX:春日部つむぎ／VOICEVOX:あんこもん</p>';
      tb.parentNode.insertBefore(d,tb);
    }
  }
  // ログイン画面の「体験版をひらく」：動画を見てから体験版へ
  if(f==='login.html'){
    Array.prototype.forEach.call(document.querySelectorAll('a[href$="taiken/index.html"]'),function(t){
      t.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();open({label:'体験版へ進む →',href:t.getAttribute('href'),play:true})})});
  }
}
// このファイルがページより遅れて届いたときも、ボタンと動画を必ず出す
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
