// 저장해 둔 화면을 먼저 열고, 새 버전은 뒤에서 받아 다음에 열 때 보여준다.
var C="ledger-v1";
var FILES=["./","app.js","config.js","manifest.webmanifest","icon-192.png","vendor/firebase-app-compat.js","vendor/firebase-auth-compat.js","vendor/firebase-firestore-compat.js"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf("ledger-")===0&&n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  var net=caches.open(C).then(function(c){return fetch(e.request,{cache:"no-cache"}).then(function(r){if(r.ok)return c.put(e.request,r.clone()).then(function(){return r});return r})});
  e.waitUntil(net.catch(function(){}));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||net}));
});
