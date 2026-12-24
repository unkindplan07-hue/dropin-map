/* 오프라인에서도 열리도록 파일을 저장해 두는 서비스 워커 */
var V="dropin-v6";
var CORE=["./","index.html","box.html","box-us.html","street.js","geo.js","data.js","dong.js","usgeo.js","usdata.js","kr-detail.js","us-detail.js","manifest.webmanifest",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png","icons/favicon-32.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(V).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  var u=new URL(r.url);
  if(/(^|\.)openfreemap\.org$/.test(u.hostname))return; /* 지도 타일은 저장하지 않고 그냥 받아요 */
  if(u.origin!==location.origin){ /* 글꼴 등: 되면 저장, 안 되면 기본 글꼴 */
    e.respondWith(caches.open(V).then(function(c){return c.match(r).then(function(m){
      var f=fetch(r).then(function(res){if(res&&(res.ok||res.type==="opaque"))c.put(r,res.clone());return res;}).catch(function(){return m;});
      return m||f;});}));
    return;
  }
  /* 앱 파일: 저장본 먼저, 뒤에서 새 버전 받아 두기 */
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(m){
    var f=fetch(r).then(function(res){if(res&&res.ok)caches.open(V).then(function(c){c.put(r,res.clone());});return res;}).catch(function(){return m;});
    return m||f;
  }));
});
