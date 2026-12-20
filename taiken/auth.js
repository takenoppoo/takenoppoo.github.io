// 体験版：ログイン不要。記録はこの端末だけに保存される。
window.suulabAPI=null;window.suulabToken=function(){return null};window.suulabLog=function(){};window.suulabLogout=function(){};
document.addEventListener('DOMContentLoaded',function(){var ft=document.querySelector('.site-f .wrap');if(!ft)return;var p=document.createElement('p');p.className='small';p.style.cssText='margin:6px 0';p.textContent='体験版：記録はこの端末だけに保存されます';ft.insertBefore(p,ft.firstChild)});
