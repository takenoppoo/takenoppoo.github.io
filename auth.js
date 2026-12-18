(function(){
var API='https://empty-resonance-4281.dainamaito1028.workers.dev';
var f=location.pathname.split('/').pop()||'index.html';
// ログインなしで見られるページ（ここを変えれば公開範囲を変えられます）
var OPEN=/^(index|login|about|contact|privacy|admin|subject-[^/]*)\.html$/;
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function del(k){try{localStorage.removeItem(k)}catch(e){}}
var tok=get('suulab_tok');
window.suulabAPI=API;
window.suulabToken=function(){return get('suulab_tok')};
function toLogin(){var n=f+location.search;location.replace('login.html?next='+encodeURIComponent(n))}
if(!OPEN.test(f)&&f!==''){
  if(!tok){document.documentElement.style.visibility='hidden';toLogin();return}
}
window.suulabLog=function(kind,data){var t=get('suulab_tok');if(!t)return;
  try{fetch(API+'/log',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({kind:kind,page:f,data:String(data||'').slice(0,500)})})}catch(e){}};
window.suulabLogout=function(){var t=get('suulab_tok');try{if(t)fetch(API+'/logout',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:'{}'})}catch(e){}
  del('suulab_tok');del('suulab_user');location.href='login.html'};
if(tok&&!/^(login|admin)\.html$/.test(f)){
  document.addEventListener('DOMContentLoaded',function(){window.suulabLog('page',document.title||'')});
  // トークンが無効になっていたらログイン画面へ
  try{fetch(API+'/me',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:'{}'}).then(function(r){if(r.status===401){del('suulab_tok');del('suulab_user');if(!OPEN.test(f))toLogin()}}).catch(function(){})}catch(e){}
}
// フッターにログイン表示
document.addEventListener('DOMContentLoaded',function(){
  var ft=document.querySelector('.site-f .wrap');if(!ft||/^(login|admin)\.html$/.test(f))return;
  var p=document.createElement('p');p.className='small';p.style.cssText='margin:6px 0';
  var u=get('suulab_user');
  if(get('suulab_tok')&&u){p.appendChild(document.createTextNode('ログイン中：'+u+'　'));var a=document.createElement('a');a.href='#';a.textContent='ログアウト';a.onclick=function(e){e.preventDefault();window.suulabLogout()};p.appendChild(a)}
  else{var a2=document.createElement('a');a2.href='login.html';a2.textContent='ログイン・新規登録';p.appendChild(a2)}
  ft.insertBefore(p,ft.firstChild)});
})();
