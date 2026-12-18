(function(){
var COL=['#e0a800','#ee6a8c','#2f9fd8'];
function load(id){try{var a=JSON.parse(localStorage.getItem('suulab-star:'+id));if(a&&a.length===3)return a.map(function(v){return v===true?1:(v===false?0:Math.max(0,Math.min(3,+v||0)))})}catch(e){}return [0,0,0]}
function save(id,a){try{localStorage.setItem('suulab-star:'+id,JSON.stringify(a))}catch(e){}}
function grid(st,big){var g=document.createElement('span');g.className='stg'+(big?' big':'');g.setAttribute('aria-label','正解した回数');
 for(var r=0;r<3;r++)for(var c=0;c<3;c++){var s=document.createElement('span');var on=c<st[r];s.textContent=on?'★':'☆';s.style.color=on?COL[r]:'#c9ced6';g.appendChild(s)}return g}
var css=document.createElement('style');
css.textContent='.stg{display:inline-grid;grid-template-columns:repeat(3,1fr);gap:0 1px;font-size:15px;line-height:1.15;align-self:flex-end;margin-top:4px}.stg.big{font-size:22px;align-self:center;margin-left:auto}.card{position:relative}.card .stg{position:absolute;right:12px;top:10px;margin:0}.okbtn{display:block;margin:12px 0 4px auto;padding:10px 20px;border:2px solid #1f4e99;border-radius:999px;background:#fff;color:#1f4e99;font:700 16px "Zen Maru Gothic",sans-serif;cursor:pointer}.okbtn.on{background:#1f4e99;color:#fff}@media print{.okbtn,.stg{display:none!important}}.card:has(.stg){padding-right:72px}';
document.head.appendChild(css);
var f=location.pathname.split('/').pop()||'index.html';
var isK=/^kaito-/.test(f),id=f.replace(/\.html$/,'').replace(/^kaito-/,'');
// 単元ページのカード
document.querySelectorAll('a.card[href]').forEach(function(a){
 var h=a.getAttribute('href');if(!/\.html$/.test(h)||/^kaito-|^unit-|^subject|^https?:/.test(h))return;
 if(!a.querySelector('.lbadge')||!/例題/.test(a.querySelector('.lbadge').textContent))return;
 var lid=h.replace(/\.html$/,'');a.appendChild(grid(load(lid),false))});
// 例題ページ・別冊ページ
var hd=document.querySelector('h1.lh');if(!hd)return;
var secs=[];if(isK)document.querySelectorAll('main section').forEach(function(x){var h2=x.querySelector('h2');if(h2&&/^練習問題\s*\d*\s*[（(]\d[）)]/.test(h2.textContent.trim()))secs.push(x)});
if(isK&&secs.length!==3)return;
if(!isK&&!(hd.querySelector('.lbadge')&&/例題/.test(hd.querySelector('.lbadge').textContent)))return;
var st=load(id);hd.style.display='flex';
var cur=grid(st,true);hd.appendChild(cur);
function redraw(){var n=grid(st,true);hd.replaceChild(n,cur);cur=n}
if(isK)secs.forEach(function(sec,i){var b=document.createElement('button');b.type='button';
 function lab(){b.className='okbtn'+(st[i]>0?' on':'');b.textContent=st[i]>=3?'★★★ 3回正解！（押すとリセット）':(st[i]>0?'★ '+st[i]+'回 正解。もう一度できた！':'☆ 正解できた！')}
 lab();b.onclick=function(){st[i]=st[i]>=3?0:st[i]+1;save(id,st);if(window.suulabLog)suulabLog('star',id+' 練習'+(i+1)+' → '+st[i]+'回');lab();redraw()};sec.appendChild(b)});
})();
