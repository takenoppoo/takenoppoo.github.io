(function(){
// ★ 中継(Worker)のURLを入れると有効になります。空のままならボタンは出ません。
var ENDPOINT='https://empty-resonance-4281.dainamaito1028.workers.dev/ai-demo';
if(!ENDPOINT)return;
var css=document.createElement('style');
css.textContent='#aiBtn{position:fixed;left:10px;bottom:10px;z-index:70;background:#1f4e99;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px "Zen Maru Gothic",sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#aiPanel{position:fixed;top:0;right:0;height:100%;width:min(400px,100vw);z-index:80;background:#fff;border-left:3px solid #1f4e99;box-shadow:-4px 0 14px rgba(0,0,0,.2);display:none;flex-direction:column;font-family:"Zen Maru Gothic",sans-serif}#aiPanel.open{display:flex}#aiHead{background:#1f4e99;color:#fff;padding:12px 14px;font-weight:700;display:flex;justify-content:space-between;align-items:center}#aiHead button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}#aiMsgs{flex:1;overflow:auto;padding:12px;background:#f4f6fa}.aiM{max-width:90%;margin:8px 0;padding:9px 12px;border-radius:12px;line-height:1.7;font-size:15px;white-space:pre-wrap;word-break:break-word}.aiM.u{background:#1f4e99;color:#fff;margin-left:auto}.aiM.a{background:#fff;border:1px solid #cfd6e0}#aiForm{display:flex;gap:6px;padding:10px;border-top:1px solid #cfd6e0}#aiIn{flex:1;font:16px "Zen Maru Gothic",sans-serif;padding:8px;border:1px solid #9aa7bd;border-radius:8px;resize:none}#aiSend{background:#1f4e99;color:#fff;border:0;border-radius:8px;padding:0 16px;font:700 15px "Zen Maru Gothic",sans-serif}#aiTog{background:#e6ebf4;border:0;border-top:1px solid #cfd6e0;padding:7px;font:700 13px "Zen Maru Gothic",sans-serif;color:#1f4e99;cursor:pointer}#aiKp{display:none;background:#e6ebf4;padding:0 8px 10px}#aiKp.open{display:block}#aiTabs{display:flex;gap:4px;padding-top:6px}#aiTabs button{flex:1;border:0;border-radius:8px 8px 0 0;background:#d5dcea;color:#456;padding:7px 0;font:700 13px "Zen Maru Gothic",sans-serif;cursor:pointer}#aiTabs button.on{background:#1f4e99;color:#fff}#aiKeys{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding-top:4px;background:#e6ebf4}#aiKeys button{background:#fff;border:1px solid #b9c4d6;border-radius:7px;padding:9px 0;font:700 15px "Zen Maru Gothic",sans-serif;color:#222;box-shadow:0 1px 0 #9aa7bd;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}#aiKeys button:active{transform:translateY(1px);box-shadow:none}#aiKeys .o{background:#dfe9fb;color:#1f4e99}#aiKeys .f{background:#fff3df;color:#8a5200}#aiKeys .g{background:#e2f4e6;color:#1d6b33}#aiKeys .d{background:#fde4e4;color:#b02a2a}#aiKeys .w2{grid-column:span 2}#aiKeys .sm{font-size:13px}@media print{#aiBtn,#aiPanel{display:none!important}}';
document.head.appendChild(css);
var btn=document.createElement('button');btn.id='aiBtn';btn.type='button';btn.textContent='💬 AIに質問';
var p=document.createElement('div');p.id='aiPanel';
p.innerHTML='<div id="aiHead"><span>AIに質問（このページの内容がわかります）</span><button type="button" aria-label="閉じる">×</button></div><div id="aiMsgs"></div><form id="aiForm"><textarea id="aiIn" rows="2" placeholder="わからないところを聞いてね"></textarea><button id="aiSend">送信</button></form><button type="button" id="aiTog">⌨ 入力補助を開く</button><div id="aiKp"><div id="aiTabs"></div><div id="aiKeys"></div></div>';
document.body.appendChild(btn);document.body.appendChild(p);
function LGt(k){try{return localStorage.getItem(k)}catch(e){return null}}
var DID=LGt('taiken_did');if(!DID){DID='';var al='abcdefghijklmnopqrstuvwxyz0123456789';for(var i=0;i<24;i++)DID+=al[Math.floor(Math.random()*al.length)];try{localStorage.setItem('taiken_did',DID)}catch(e){}}
function usedN(){return parseInt(LGt('taiken_ai')||'0',10)||0}
function setUsed(n){try{localStorage.setItem('taiken_ai',String(n))}catch(e){}}
var LIMITMSG='体験版のAI質問は、1台につき5回までです。ログインすると、続けて使えます。';
var msgs=p.querySelector('#aiMsgs'),inp=p.querySelector('#aiIn'),hist=[],busy=false;
function clean(t){return t.replace(/\*\*/g,'').replace(/\$([^$\n]+)\$/g,'\\($1\\)')}
function add(t,c){if(c==='a')t=clean(t);var d=document.createElement('div');d.className='aiM '+c;d.textContent=t;msgs.appendChild(d);
 if(c==='a'&&window.renderMathInElement)try{renderMathInElement(d,{delimiters:[{left:"\\[",right:"\\]",display:true},{left:"\\(",right:"\\)",display:false}],throwOnError:false})}catch(e){}
 msgs.scrollTop=msgs.scrollHeight;return d}
add('こんにちは！このページの問題でわからないところを聞いてね。（体験版：あと'+Math.max(0,5-usedN())+'回まで）','a');
function ctx(){var m=document.querySelector('main')||document.body;return{title:document.title,text:(m.innerText||'').slice(0,3500)}}
btn.onclick=function(){p.classList.add('open');inp.focus()};
p.querySelector('#aiHead button').onclick=function(){p.classList.remove('open')};
p.querySelector('#aiForm').onsubmit=function(e){e.preventDefault();var t=inp.value.trim();if(!t||busy)return;
 if(usedN()>=5){add(LIMITMSG,'a');return}
 busy=true;inp.value='';add(t,'u');hist.push({role:'user',content:t});var w=add('考え中…','a');
 fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({did:DID,messages:hist.slice(-6),page:ctx()})})
 .then(function(r){if(r.status===429){return r.json().then(function(j){throw j.error==='busy'?'busy':429})}if(!r.ok)throw 0;return r.json()}).then(function(j){var r=j.reply||'';hist.push({role:'assistant',content:r});setUsed(5-(j.left||0));w.remove();add(r+'\n\n（体験版：あと'+(j.left||0)+'回）','a')})
 .catch(function(e){if(e===429)setUsed(5);w.textContent=e===429?LIMITMSG:e==='busy'?'いま体験版のAI質問が混み合っています。少し待ってからもう一度送ってね。':'うまくつながりませんでした。少し待ってからもう一度送ってね。'}).then(function(){busy=false})};

// ===== 入力補助キーパッド =====
// 各キー: [表示, 入る文字（| の位置にカーソル）, 色クラス, 特別動作]
var TABS=[
['数・式',[
['7','7'],['8','8'],['9','9'],['÷','÷','o'],['(','(','o'],[')',')','o'],
['4','4'],['5','5'],['6','6'],['×','×','o'],['x','x','f'],['y','y','f'],
['1','1'],['2','2'],['3','3'],['−','-','o'],['n','n','f'],['a','a','f'],
['0','0'],['.','.'],['=','=','o'],['+','+','o'],['←','','g','L'],['→','','g','R'],
['分数 □/□','(|)/()','o w2 sm'],['□²','^2','o'],['□^□','^(|)','o sm'],['√','√(|)','o'],['⌫','','d','B']]],
['関数',[
['sin','sin(|)','o sm'],['cos','cos(|)','o sm'],['tan','tan(|)','o sm'],['log','log_()(|)','o sm'],['ln','ln(|)','o sm'],['e^□','e^(|)','o sm'],
['|□|','|(|)|','o'],['Σ','Σ_{k=1}^{n} ','o'],['∫','∫_a^b ','o'],['lim','lim_{x→|} ','o sm'],['f(x)','f(x)','f sm'],["f′(x)","f'(x)",'f sm'],
['y′',"y'",'f'],['b','b','f'],['k','k','f'],['t','t','f'],['←','','g','L'],['→','','g','R'],
['⌫','','d w2','B']]],
['記号',[
['<','<','o'],['>','>','o'],['≦','≦','o'],['≧','≧','o'],['≠','≠','o'],['°','°','o'],
['∠','∠','o'],['△','△','o'],['⊥','⊥','o'],['∥','∥','o'],['π','π','o'],['∞','∞','o'],
['±','±','o'],['→','→','o'],['∈','∈','o'],['∪','∪','o'],['∩','∩','o'],['∴','∴','o'],
['，','、','o'],['。','。','o'],['？','？','o'],['←','','g','L'],['→','','g','R'],['⌫','','d','B']]],
['文字',[
['α','α','f'],['β','β','f'],['γ','γ','f'],['θ','θ','f'],['φ','φ','f'],['ω','ω','f'],
['A','A','f'],['B','B','f'],['C','C','f'],['D','D','f'],['E','E','f'],['F','F','f'],
['H','H','f'],['O','O','f'],['P','P','f'],['Q','Q','f'],['R','R','f'],['S','S','f'],
['←','','g','L'],['→','','g','R'],['⌫','','d w2','B']]]];
var kp=p.querySelector('#aiKp'),keys=p.querySelector('#aiKeys'),tabs=p.querySelector('#aiTabs'),tog=p.querySelector('#aiTog');
function put(t){var a=inp.selectionStart,b=inp.selectionEnd,v=inp.value,i=t.indexOf('|'),ins=t.replace('|','');
 inp.value=v.slice(0,a)+ins+v.slice(b);var pos=a+(i<0?ins.length:i);inp.setSelectionRange(pos,pos)}
function back(){var a=inp.selectionStart,b=inp.selectionEnd,v=inp.value;if(a!==b){inp.value=v.slice(0,a)+v.slice(b);inp.setSelectionRange(a,a)}else if(a>0){inp.value=v.slice(0,a-1)+v.slice(a);inp.setSelectionRange(a-1,a-1)}}
function move(d){var a=inp.selectionStart+d;if(a<0)a=0;if(a>inp.value.length)a=inp.value.length;inp.setSelectionRange(a,a)}
function draw(n){tabs.innerHTML='';keys.innerHTML='';
 TABS.forEach(function(T,i){var b=document.createElement('button');b.type='button';b.textContent=T[0];if(i===n)b.className='on';b.onclick=function(){draw(i)};tabs.appendChild(b)});
 TABS[n][1].forEach(function(k){var b=document.createElement('button');b.type='button';b.textContent=k[0];if(k[2])b.className=k[2];
  var tm=null;
  b.addEventListener('mousedown',function(e){e.preventDefault()});
  b.addEventListener('pointerdown',function(){if(k[3]==='B')tm=setTimeout(function(){inp.value='';tm='x'},600)});
  b.addEventListener('pointerup',function(){if(tm==='x'){tm=null;return}clearTimeout(tm);tm=null;
   if(k[3]==='B')back();else if(k[3]==='L')move(-1);else if(k[3]==='R')move(1);else put(k[1]);
   if(!kbd)inp.focus({preventScroll:true})});
  b.addEventListener('pointerleave',function(){if(tm&&tm!=='x'){clearTimeout(tm);tm=null}});
  keys.appendChild(b)})}
var kbd=false;
tog.onclick=function(){var o=kp.classList.toggle('open');tog.textContent=o?'⌨ 入力補助を閉じる':'⌨ 入力補助を開く';
 inp.setAttribute('inputmode',o?'none':'text');if(o){draw(0);inp.focus({preventScroll:true})}};
inp.addEventListener('keydown',function(e){e.stopPropagation()});
})();
