// 数ラボ：アプリ用の小さなキャッシュ。
// ページは「ネット優先」（つながっていれば常に最新）、つながらないときだけ保存したものを出す。
var V='suulab-v2';
var CORE=['index.html','style.css','cal.js','range.js','ask-ai.js','sfx.js','stars.js','auth.js','manifest.webmanifest','pwa-192.png','pwa-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(function(res){if(res&&res.status===200&&!/\.(mp3|wav|m4a|mp4)$/.test(u.pathname)){var cp=res.clone();caches.open(V).then(function(c){return c.put(r,cp)}).catch(function(){})}return res}).catch(function(){return caches.match(r).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):Response.error())})}))});
