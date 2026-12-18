(function(){
// ★ 中継(Worker)のURLを入れると有効になります。空のままならボタンは出ません。
var ENDPOINT='https://empty-resonance-4281.dainamaito1028.workers.dev/ai';
if(!ENDPOINT)return;
var css=document.createElement('style');
css.textContent='#aiBtn{position:fixed;left:10px;bottom:10px;z-index:70;background:#1f4e99;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px "Zen Maru Gothic",sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#aiPanel{position:fixed;top:0;right:0;height:100%;width:min(400px,100vw);z-index:80;background:#fff;border-left:3px solid #1f4e99;box-shadow:-4px 0 14px rgba(0,0,0,.2);display:none;flex-direction:column;font-family:"Zen Maru Gothic",sans-serif}#aiPanel.open{display:flex}#aiHead{background:#1f4e99;color:#fff;padding:12px 14px;font-weight:700;display:flex;justify-content:space-between;align-items:center}#aiHead button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}#aiMsgs{flex:1;overflow:auto;padding:12px;background:#f4f6fa}.aiM{max-width:90%;margin:8px 0;padding:9px 12px;border-radius:12px;line-height:1.7;font-size:15px;white-space:pre-wrap;word-break:break-word}.aiM.u{background:#1f4e99;color:#fff;margin-left:auto}.aiM.a{background:#fff;border:1px solid #cfd6e0}#aiForm{display:flex;gap:6px;padding:10px;border-top:1px solid #cfd6e0}#aiIn{flex:1;font:16px "Zen Maru Gothic",sans-serif;padding:8px;border:1px solid #9aa7bd;border-radius:8px;resize:none}#aiSend{background:#1f4e99;color:#fff;border:0;border-radius:8px;padding:0 16px;font:700 15px "Zen Maru Gothic",sans-serif}@media print{#aiBtn,#aiPanel{display:none!important}}';
document.head.appendChild(css);
var btn=document.createElement('button');btn.id='aiBtn';btn.type='button';btn.textContent='💬 AIに質問';
var p=document.createElement('div');p.id='aiPanel';
p.innerHTML='<div id="aiHead"><span>AIに質問（このページの内容がわかります）</span><button type="button" aria-label="閉じる">×</button></div><div id="aiMsgs"></div><form id="aiForm"><textarea id="aiIn" rows="2" placeholder="わからないところを聞いてね"></textarea><button id="aiSend">送信</button></form>';
document.body.appendChild(btn);document.body.appendChild(p);
var msgs=p.querySelector('#aiMsgs'),inp=p.querySelector('#aiIn'),hist=[],busy=false;
function clean(t){return t.replace(/\*\*/g,'').replace(/\$([^$\n]+)\$/g,'\\($1\\)')}
function add(t,c){if(c==='a')t=clean(t);var d=document.createElement('div');d.className='aiM '+c;d.textContent=t;msgs.appendChild(d);
 if(c==='a'&&window.renderMathInElement)try{renderMathInElement(d,{delimiters:[{left:"\\[",right:"\\]",display:true},{left:"\\(",right:"\\)",display:false}],throwOnError:false})}catch(e){}
 msgs.scrollTop=msgs.scrollHeight;return d}
add('こんにちは！このページの問題でわからないところを聞いてね。','a');
function ctx(){var m=document.querySelector('main')||document.body;return{title:document.title,text:(m.innerText||'').slice(0,3500)}}
btn.onclick=function(){p.classList.add('open');inp.focus()};
p.querySelector('#aiHead button').onclick=function(){p.classList.remove('open')};
p.querySelector('#aiForm').onsubmit=function(e){e.preventDefault();var t=inp.value.trim();if(!t||busy)return;
 busy=true;inp.value='';add(t,'u');hist.push({role:'user',content:t});var w=add('考え中…','a');
 fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(window.suulabToken&&suulabToken()||'')},body:JSON.stringify({messages:hist.slice(-10),page:ctx()})})
 .then(function(r){if(r.status===401){throw 401}if(!r.ok)throw 0;return r.json()}).then(function(j){var r=j.reply||'';hist.push({role:'assistant',content:r});w.remove();add(r,'a')})
 .catch(function(e){w.textContent=e===401?'ログインが必要です。ログインしてからもう一度送ってね。':'うまくつながりませんでした。少し待ってからもう一度送ってね。'}).then(function(){busy=false})};
inp.addEventListener('keydown',function(e){e.stopPropagation()});
})();
