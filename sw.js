/* 오프라인에서도 열리도록 파일을 저장해 두는 서비스 워커 */
var V="dropin-v150";
var CORE=["./","index.html","box.html","box-us.html","street.js","geo.js","data.js","names-ko.js","promo.js","event.js","eats.js","fb.js","acct.js","login.html","shutter.js","terms.html","privacy.html","dropin.js","boxinfo.js","insta.js","qr.js","jsqr.js","logos/b235.webp","logos/b235-l.webp","logos/b235-p.webp","logos/b235-c.webp",
  "logos/b2.webp","logos/b2-l.webp","logos/b2-p.webp","logos/b2-c.webp",
  "logos/b28.webp","logos/b28-l.webp","logos/b28-p.webp","logos/b28-c.webp",
  "logos/b95.webp","logos/b95-l.webp","logos/b95-p.webp","logos/b95-c.webp",
  "logos/b99.webp","logos/b99-l.webp","logos/b99-p.webp","logos/b99-c.webp",
  "logos/b144.webp","logos/b144-l.webp","logos/b144-p.webp","logos/b144-c.webp",
  "logos/b206.webp","logos/b206-l.webp","logos/b206-p.webp","logos/b206-c.webp",
  "logos/b261.webp","logos/b261-l.webp","logos/b261-p.webp","logos/b261-c.webp",
  "logos/b262.webp","logos/b262-l.webp","logos/b262-p.webp","logos/b262-c.webp",
  "logos/b263.webp","logos/b263-l.webp","logos/b263-p.webp","logos/b263-c.webp",
  "logos/b511.webp","logos/b511-l.webp","logos/b511-p.webp","logos/b511-c.webp",
  "dong.js","kr-detail.js","manifest.webmanifest","fonts/fonts.css",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png","icons/favicon-32.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(V).then(function(c){return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:"reload"})).catch(function(){});}));}).then(function(){return self.skipWaiting();}));
});
/* 새 버전이 준비되면 예전 저장본을 지우고, 열려 있는 화면을 바로 새 버전으로 바꿈 */
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    var old=ks.filter(function(k){return k!==V&&/^dropin-/.test(k);});
    return Promise.all(old.map(function(k){return caches.delete(k);})).then(function(){return self.clients.claim();}).then(function(){
      if(!old.length)return;
      return self.clients.matchAll({type:"window"}).then(function(cs){cs.forEach(function(c){if(c.navigate)c.navigate(c.url).catch(function(){});});});
    });
  }));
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
  if(/\/fonts\/[pk]\d+\.woff2$/.test(u.pathname)){ /* 글꼴은 바뀌지 않으니 앱 버전과 따로 저장해 두고 계속 씀 */
    e.respondWith(caches.open("font-1").then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&res.ok)c.put(r,res.clone());return res;});});}));
    return;
  }
  if(/\/food\/\w+\.txt$/.test(u.pathname)){ /* 음식 자료는 커서 앱 버전과 따로 저장. 자료를 바꾸면 box.html의 FDV와 아래 이름을 같이 올림 */
    e.respondWith(caches.open("food-1").then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&res.ok)c.put(r,res.clone());return res;});});}));
    return;
  }
  /* 앱 파일: 이 버전의 저장본을 쓰고, 없을 때만 인터넷에서 받음 (버전이 섞이지 않게) */
  e.respondWith(caches.open(V).then(function(c){return c.match(r,{ignoreSearch:true}).then(function(m){
    return m||fetch(r).then(function(res){if(res&&res.ok)c.put(r,res.clone());return res;});
  });}));
});
