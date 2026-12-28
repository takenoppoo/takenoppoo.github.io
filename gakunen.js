/* 数ラボ・数ラボ鬼 共通：高校生の学年。auth.js が読みこむ（鬼のページも、この同じファイルを読む）
   学年はIDごとにサーバーに保存する（星と同じ保存先の 'suulab-gakunen'）。片方のサイトで入れたら、もう片方や別の端末では聞かない */
(function(){
var SID='suulab-gakunen',NAMES={1:'高校1年生',2:'高校2年生',3:'高校3年生',9:'高校生ではない'};
var f=location.pathname.split('/').pop()||'index.html',oni=/^\/suurabo-oni\//.test(location.pathname),C=oni?'#b81f36':'#1f4e99';
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function key(){return 'suulab_gakunen_'+(get('suulab_user')||'')}
function mine(){try{var o=JSON.parse(get(key())||'null');return o&&NAMES[o.g]?o:null}catch(e){return null}}
function put(g,wait){set(key(),JSON.stringify(wait?{g:g,wait:1,at:Date.now()}:{g:g}))}
function api(path,body){return fetch(window.suulabAPI+path,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+get('suulab_tok')},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'err');return j})})}
// 高1〜高3は [1〜3,0,0]、高校生ではない人は [0,1,0]
function send(g){return api('/stars/save',{id:SID,v:g===9?[0,1,0]:[g,0,0]}).then(function(){put(g)})}
function read(rows){var r=(rows||[]).filter(function(x){return x.id===SID})[0];if(!r||!r.v)return 0;var a=+r.v[0]||0;return a>=1&&a<=3?a:(+r.v[1]?9:0)}
// 保存する。つながらないときは端末に覚えておき、あとで開いたときに送り直す
function save(g){put(g,true);fill();if(window.suulabLog)window.suulabLog('page','学年：'+NAMES[g]);return send(g).catch(function(){})}
// 上のメニューの「高2（変える）」ボタン。どのページからでも、いつでも変えられる
function menu(){var nav=document.querySelector('.site-h nav');if(!nav||!get('suulab_tok')||!get('suulab_user')||get('suulab_must')||/^(login|admin)\.html$/.test(location.pathname.split('/').pop()))return;
  var a=nav.querySelector('.gaku-btn');if(!a){if(!document.getElementById('gakuCss')){var c=document.createElement('style');c.id='gakuCss';c.textContent='.site-h nav .gaku-btn{order:9}@media(max-width:560px){.site-h nav .gaku-btn{grid-column:1/-1}}@media(min-width:561px){.site-h nav a{padding-left:7px!important;padding-right:7px!important}'+(oni?'.site-h nav a{margin-left:2px}':'')+'}';document.head.appendChild(c)}
    a=document.createElement('a');a.href='#';a.className='gaku-btn';a.onclick=function(e){e.preventDefault();ask(true)};nav.appendChild(a)}
  var o=mine(),t=!o?'学年を入れる':o.g===9?'学年を変える':'高'+o.g+'（変える）';if(a.textContent!==t)a.textContent=t}
function fill(){menu();var o=mine();Array.prototype.forEach.call(document.querySelectorAll('[data-gakunen]'),function(s){s.textContent='';if(!o)return;
  s.appendChild(document.createTextNode(NAMES[o.g]+'（'));var a=document.createElement('a');a.href='#';a.textContent='学年を変える';a.onclick=function(e){e.preventDefault();ask(true)};s.appendChild(a);s.appendChild(document.createTextNode('）　'))})}
function shut(){var m=document.getElementById('gakuM');if(m)m.remove()}
function ask(change){if(document.getElementById('gakuM'))return;var now=change&&mine(),back=document.activeElement;
  var m=document.createElement('div');m.id='gakuM';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','gakuT');
  m.innerHTML='<style>#gakuM{position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Zen Maru Gothic",sans-serif}#gakuM .gk{background:#fff;color:#222;border:3px solid '+C+';border-radius:14px;width:min(420px,100%);max-height:100%;overflow:auto;padding:18px 16px;box-sizing:border-box}#gakuM h2{margin:0 0 6px;font-size:20px;color:'+C+';background:none;border:0;padding:0}#gakuM p{margin:0 0 12px;font-size:14px;line-height:1.6}#gakuM .gs{display:grid;gap:10px}#gakuM button{font:700 18px "Zen Maru Gothic",sans-serif;padding:13px;border:2px solid '+C+';border-radius:10px;background:#fff;color:'+C+';cursor:pointer}#gakuM button:hover,#gakuM button:focus-visible,#gakuM button.on{background:'+C+';color:#fff}#gakuM .gn button{font-size:15px;padding:10px}#gakuM .gc{margin-top:12px;border:0;font-size:14px;text-decoration:underline}#gakuM p.gp{margin:12px 0 0;font-size:12px;color:#555}</style>'
   +'<div class="gk"><h2 id="gakuT">学年を入力してください</h2><p>'+(change?'今の学年を選んでください。':'今の学年を押すと、続きに進めます。数ラボと数ラボ鬼のどちらかで1回だけです。')+'</p><div class="gs"></div><p class="gp">学年は、学習の状況を調べてサイトをよくするために使います。くわしくは<a href="privacy.html" target="_blank">プライバシーポリシー</a>へ。</p></div>';
  var s=m.querySelector('.gs');[1,2,3,9].forEach(function(g){var w=document.createElement('div');w.style.display='grid';if(g===9)w.className='gn';var b=document.createElement('button');b.type='button';b.textContent=g===9?'高校生ではない（中学生・卒業生・先生など）':NAMES[g];if(now&&now.g===g)b.className='on';
    b.onclick=function(){save(g);shut();if(back&&back.focus)back.focus()};w.appendChild(b);s.appendChild(w)});
  if(change){var c=document.createElement('button');c.type='button';c.className='gc';c.textContent='変えずに閉じる';c.onclick=shut;s.appendChild(c)}
  // 選ぶまで、うしろの画面にはキーボードでも移れない
  m.addEventListener('keydown',function(e){if(e.key==='Escape'&&change){shut();return}if(e.key!=='Tab')return;var q=m.querySelectorAll('button,a'),a=q[0],z=q[q.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
  document.body.appendChild(m);s.querySelector('button').focus()}
window.suulabGakunen={names:NAMES,save:save,fill:fill};
function start(){fill();
  if(!get('suulab_tok')||!get('suulab_user')||get('suulab_must')||/^(login|admin|about|contact|privacy)\.html$/.test(f))return;
  var o=mine();if(o){if(o.wait){if(Date.now()-(o.at||0)>60000){put(o.g,true);send(o.g).catch(function(){})}return}
    // 別の端末で変えたときのために、10分に1回だけサーバーの学年にそろえる
    var ck=key()+'_t';if(Date.now()-(+get(ck)||0)<600000)return;set(ck,String(Date.now()));
    api('/stars/list',{}).then(function(j){var g=read(j.rows),n=mine();if(g&&n&&!n.wait&&n.g===o.g&&g!==n.g){put(g);fill()}}).catch(function(){});return}
  // サーバーにつながらないときは聞かない（次に開いたときに確かめる）
  api('/stars/list',{}).then(function(j){if(mine())return;var g=read(j.rows);if(g){put(g);fill()}else ask()}).catch(function(){})}
// 別のタブ（もう片方のサイトなど）で入れたら、この画面も閉じる
window.addEventListener('storage',function(e){if(e.key===key()&&mine()){shut();fill()}});
// 中身だけ入れ替えて移動したとき（sfx.js・oni-sound.js）も、ボタンを出しなおす
function watch(){new MutationObserver(function(){if(!document.querySelector('.site-h nav .gaku-btn'))fill()}).observe(document.body,{childList:true})}
document.addEventListener('DOMContentLoaded',watch);if(document.readyState!=='loading')watch();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
