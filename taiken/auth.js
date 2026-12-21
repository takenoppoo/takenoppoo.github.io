(function(){var g=document.createElement('script');g.src='/guide.js';g.defer=true;document.head.appendChild(g)})();
window.SUU_TAIKEN=true;
(function(){var css=document.createElement('style');css.textContent='.tk-lock{pointer-events:none!important;opacity:.5!important;cursor:not-allowed}.tk-red{color:#c0283c;font-weight:700;font-size:14px;margin:8px 0 14px}';document.head.appendChild(css)})();
document.addEventListener('DOMContentLoaded',function(){var L=document.querySelectorAll('a[href$="locked.html"]');if(!L.length)return;var last=null;
 Array.prototype.forEach.call(L,function(a){a.removeAttribute('href');a.classList.add('tk-lock');a.setAttribute('aria-disabled','true');a.tabIndex=-1;last=a.closest('.cards,ul.ulist')||a.parentNode});
 if(last&&last.parentNode){var p=document.createElement('p');p.className='tk-red';p.textContent='グレーのボタンは、本サイトに登録すると利用できます。';last.parentNode.insertBefore(p,last.nextSibling)}});
// 体験版：ログイン不要。記録はこの端末だけに保存される。
window.suulabAPI=null;window.suulabToken=function(){return null};window.suulabLog=function(){};window.suulabLogout=function(){};
document.addEventListener('DOMContentLoaded',function(){var ft=document.querySelector('.site-f .wrap');if(!ft)return;var p=document.createElement('p');p.className='small';p.style.cssText='margin:6px 0';p.textContent='体験版：記録はこの端末だけに保存されます';ft.insertBefore(p,ft.firstChild)});
