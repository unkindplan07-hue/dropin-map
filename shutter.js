/* 시작 화면: 박스 셔터. index.html에서 덜컹한 뒤 box.html이나 login.html이 같은 그림을 이어받아 올림.
   움직임은 모두 transform·opacity라 지도를 그리느라 바쁠 때도 끊기지 않음. 세 화면이 이 파일을 같이 씀 */
(function(){
  var s=document.createElement("style");
  /* fixed로 두면 아이폰이 맨 위에 고정된 주황을 시계 줄에 칠하고 셔터가 사라진 뒤에도 남김. 꼭 absolute로 */
  s.textContent='#intro{position:absolute;inset:0;z-index:200;overflow:hidden;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
  +'#intro .shade{position:absolute;inset:0;background:rgba(20,14,8,.62)}'
  +'#intro .sht,#intro .shk{position:absolute;inset:0;display:grid;place-items:center}#intro .sht{will-change:transform}#intro .shk{background:#FF4F00}'
  /* 덜컹할 때 아래가 비지 않게 위아래로 조금 넉넉히 */
  +'#intro .shk::before{content:"";position:absolute;inset:-12px 0;background:linear-gradient(#FF4F00 calc(100% - 26px),#1D1A17 0);z-index:-1}'
  +'#intro svg{position:relative;width:min(87vw,56vh,420px);aspect-ratio:400/356;overflow:visible}#intro .d1,#intro .d2{fill:#fff}'
  +'#intro .slt{position:absolute;inset:0;background:linear-gradient(90deg,rgba(60,10,0,.34),rgba(60,10,0,0) 16% 84%,rgba(60,10,0,.34)),repeating-linear-gradient(rgba(255,255,255,.26) 0,rgba(255,255,255,.1) 3px,rgba(255,255,255,0) 14px,rgba(90,20,0,.2) 24px,rgba(70,14,0,.5) 28px)}'
  +'#intro .brr{position:absolute;left:0;right:0;bottom:0;height:calc(30px + env(safe-area-inset-bottom,0px));background:#1D1A17;border-top:3px solid #4A443D}#intro .brr::after{content:"";position:absolute;left:50%;top:7px;width:90px;height:9px;margin-left:-45px;border-radius:5px;background:#C9C1B5}'
  +'#intro .rl{position:absolute;inset:0 auto 0 0;width:9px;background:#1D1A17;box-shadow:inset -2px 0 #4A443D}#intro .rl+.rl{inset:0 0 0 auto;box-shadow:inset 2px 0 #4A443D}'
  +'#intro.knock .shk{animation:shk .2s .2s both}#intro.wait .shk{animation:shw 1.8s .9s infinite}'
  +'@keyframes shk{0%,50%,100%{transform:none}25%{transform:translateY(-7px)}75%{transform:translateY(-4px)}}'
  +'@keyframes shw{0%,6%,12%,100%{transform:none}3%{transform:translateY(-7px)}9%{transform:translateY(-4px)}}'
  /* 올라감: 확 들렸다가, 걸려서 조금 내려오고, 끝까지 */
  +'#intro.go{pointer-events:none}#intro.go .sht{pointer-events:auto;animation:shu 1.09s both}#intro.go .shk{animation:shr .07s steps(2,jump-none) .39s 9}#intro.go .shade{animation:sho .55s .42s both}#intro.go .rl{animation:sho .3s .79s both}'
  +'@keyframes shu{0%{transform:none;animation-timing-function:cubic-bezier(.2,.75,.35,1)}24%{transform:translateY(-17%);animation-timing-function:cubic-bezier(.5,0,.7,.6)}36%{transform:translateY(-13.5%);animation-timing-function:cubic-bezier(.6,0,.3,1)}100%{transform:translateY(-103%)}}'
  +'@keyframes shr{from{transform:none}to{transform:translateY(1px)}}@keyframes sho{to{opacity:0}}'
  +'@media (prefers-reduced-motion:reduce){#intro .shk,#intro.go .shk,#intro.go .sht,#intro.go .shade,#intro.go .rl{animation:none}#intro.go{animation:sho .25s both}}';
  document.head.appendChild(s);
  window.SHUT={
    /* #intro 안의 상자 그림을 셔터에 그려 넣음 */
    wrap:function(e){
      var g=e.querySelector("svg"),h=document.createElement("div"),k=document.createElement("div");
      h.className="sht";k.className="shk";k.appendChild(g);k.insertAdjacentHTML("beforeend",'<i class="slt"></i><i class="brr"></i>');h.appendChild(k);
      e.insertAdjacentHTML("afterbegin",'<i class="shade"></i>');e.appendChild(h);e.insertAdjacentHTML("beforeend",'<i class="rl"></i><i class="rl"></i>');
    },
    /* 셔터를 올리고 지움. fast거나 셔터를 누르면 세 배 빠르게 */
    open:function(e,fast){
      function rate(){try{e.getAnimations({subtree:true}).forEach(function(a){a.playbackRate=3;});}catch(_){}}
      function end(){
        if(!e.parentNode)return;e.remove();
        /* 시계 줄 색을 이 화면 색으로 다시 알려 줌 */
        var m=document.querySelector('meta[name="theme-color"]');if(m){var n=m.cloneNode();m.remove();document.head.appendChild(n);}
      }
      e.classList.remove("wait");e.classList.add("go");
      if(fast)rate();
      e.addEventListener("pointerdown",rate);
      e.addEventListener("animationend",function(v){if(v.animationName==="shu"||v.target===e)end();});setTimeout(end,1500);
    }
  };
})();
