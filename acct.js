/* 회원: 로그인, 로그아웃, 기록을 계정에 저장하기. login.html과 box.html, index.html이 같이 씀.
   fb.js의 login이 "on"이면 모두에게, "test"면 주소 뒤에 ?login=1을 붙여 연 휴대폰에서만 켜짐. 비어 있으면 꺼짐.
   남의 기록을 못 보게 막는 일은 firestore.rules가 함. 여기 화면은 길 안내만 함 */
var ACCT=(function(){
  var C=typeof FB==="object"&&FB||{},ha=C.auth||"https://identitytoolkit.googleapis.com",
    AU=ha+"/v1/accounts:",TU=(C.tok||"https://securetoken.googleapis.com")+"/v1/token",
    DN="projects/"+C.project+"/databases/(default)/documents",FS=(C.fs||"https://firestore.googleapis.com")+"/v1/"+DN;
  function get(k){try{return localStorage.getItem(k);}catch(_){return null;}}
  function put(k,v){localStorage.setItem(k,v);}
  function del(k){try{localStorage.removeItem(k);}catch(_){}}
  function obj(k,d){try{var v=get(k);return v?JSON.parse(v):d;}catch(_){return d;}}
  function set(k,v){try{put(k,JSON.stringify(v));}catch(_){}}
  var q=/[?&]login=([01])/.exec(location.search);
  if(q){if(q[1]==="1")try{put("app:login","1");}catch(_){}else del("app:login");}
  var on=!!(C.key&&C.project)&&(C.login==="on"||C.login==="test"&&get("app:login")==="1");
  function acc(){return obj("cfdi3:acc",null);}
  function full(a){a=a||acc();return !!(a&&a.uid&&a.vf&&a.nk);}

  /* ---------- 통신 ---------- */
  function req(u,o,ms){
    var c=typeof AbortController==="function"?new AbortController():null,T=setTimeout(function(){if(c)c.abort();},ms||15000);
    if(c)o.signal=c.signal;
    return fetch(u,o).then(function(r){return r.text().then(function(t){clearTimeout(T);var j={};try{j=JSON.parse(t||"{}");}catch(_){}
      if(Array.isArray(j)&&!r.ok)j=j[0]||{};
      if(!r.ok){var x=new Error("acct"),e=j.error||{};x.code=r.status;x.why=String(e.message||"");x.st=String(e.status||"");throw x;}return j;});}).catch(function(x){clearTimeout(T);throw x;});
  }
  function post(u,b,tok,ko){var h={"Content-Type":"application/json"};if(tok)h.Authorization="Bearer "+tok;if(ko)h["X-Firebase-Locale"]="ko";return req(u,{method:"POST",headers:h,body:JSON.stringify(b)});}
  function au(m,b,ko){return post(AU+m+"?key="+C.key,b,null,ko);}

  /* ---------- 열쇠. 게시판과 맛집도 같은 열쇠(cfdi3:fbuser)를 씀 ---------- */
  var K=null,KP=null;
  function keep(t,rt,uid,sec){K={tok:t,uid:uid,exp:Date.now()+(+sec-120)*1000};set("cfdi3:fbuser",{rt:rt,uid:uid});return K;}
  function dead(x){return x.code===400&&/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(x.why);}
  function me(fresh){
    if(!fresh&&K&&K.exp>Date.now())return Promise.resolve(K);if(KP)return KP;
    var o=obj("cfdi3:fbuser",null);if(!o||!o.rt)return Promise.reject(Object.assign(new Error("acct"),{code:401,why:"NO_USER"}));
    KP=req(TU+"?key="+C.key,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=refresh_token&refresh_token="+encodeURIComponent(o.rt)})
      .then(function(j){return keep(j.id_token,j.refresh_token,j.user_id,j.expires_in);});
    KP.then(function(){KP=null;},function(x){KP=null;
      if(on&&acc()&&dead(x)){forget();try{sessionStorage.setItem("app:why",/DISABLED/.test(x.why)?"off":"old");}catch(_){}if(!/login\.html/.test(location.pathname))location.replace("login.html");}});
    return KP;
  }
  function forget(){K=null;del("cfdi3:acc");del("cfdi3:fbuser");}
  function claims(t){try{return JSON.parse(decodeURIComponent(escape(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")))));}catch(_){return {};}}
  /* 가입 전에 쓰던 이름 없는 번호. 그대로 회원으로 바꿔서 예전에 쓴 글도 내 글로 남게 함 */
  function anon(){return !acc()&&obj("cfdi3:fbuser",null)?me().then(function(k){return k.tok;},function(){return null;}):Promise.resolve(null);}
  function took(j,pv){
    var k=keep(j.idToken,j.refreshToken,j.localId,j.expiresIn),c=claims(j.idToken);
    set("cfdi3:acc",{uid:k.uid,em:j.email||c.email||"",pv:pv,vf:pv!=="password"||c.email_verified===true?1:0});set("app:pv",pv);return acc();
  }

  /* ---------- 이메일 ---------- */
  function signUp(em,pw){return anon().then(function(t){
    var b={email:em,password:pw,returnSecureToken:true};if(t)b.idToken=t;
    return au("signUp",b).catch(function(x){if(!t||/EMAIL_EXISTS|WEAK|INVALID_EMAIL|PASSWORD/.test(x.why)||!x.code)throw x;delete b.idToken;return au("signUp",b);});
  }).then(function(j){took(j,"password");return sendVerify();});}
  function sendVerify(){return me().then(function(k){return au("sendOobCode",{requestType:"VERIFY_EMAIL",idToken:k.tok},true);});}
  function signIn(em,pw){return au("signInWithPassword",{email:em,password:pw,returnSecureToken:true}).then(function(j){return took(j,"password");});}
  function verified(){return me(true).then(function(k){var a=acc();if(claims(k.tok).email_verified!==true)return false;a.vf=1;set("cfdi3:acc",a);return true;});}
  function reset(em){return au("sendOobCode",{requestType:"PASSWORD_RESET",email:em},true).catch(function(x){if(!/EMAIL_NOT_FOUND/.test(x.why))throw x;});}

  /* ---------- 카카오, 네이버, 구글, 애플: 그 회사 화면으로 갔다가 login.html로 돌아옴 ----------
     구글과 애플은 Firebase가 바로 알아봄. 카카오와 네이버는 server/login-worker.js가 확인해 줌 */
  var EXT={
    kakao:{id:C.api&&C.kid,u:C.kao||"https://kauth.kakao.com/oauth/authorize"},
    naver:{id:C.api&&C.nid,u:C.nao||"https://nid.naver.com/oauth2.0/authorize"},
    google:{id:C.gid,u:C.goo||"https://accounts.google.com/o/oauth2/v2/auth",f:"google.com",x:{response_type:"id_token",scope:"openid email",prompt:"select_account"}},
    apple:{id:C.aid,u:C.apo||"https://appleid.apple.com/auth/authorize",f:"apple.com",x:{response_type:"code id_token",response_mode:"fragment"}}
  };
  function err(w){return Object.assign(new Error("acct"),{code:400,why:w});}
  function rnd(){return Array.from(crypto.getRandomValues(new Uint8Array(24))).map(function(b){return ("0"+b.toString(16)).slice(-2);}).join("");}
  function ext(p,why){
    var n=rnd(),s=rnd(),E=EXT[p];
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode(n)).then(function(h){
      h=Array.from(new Uint8Array(h)).map(function(b){return ("0"+b.toString(16)).slice(-2);}).join("");
      put("app:goo",JSON.stringify({p:p,n:n,s:s,t:Date.now(),w:why||""}));
      var q=Object.assign({client_id:E.id,redirect_uri:new URL("login.html",location.href.split(/[?#]/)[0]).href,response_type:"code",state:s},E.x);if(E.f)q.nonce=h;
      location.assign(E.u+"?"+new URLSearchParams(q).toString().replace(/\+/g,"%20"));
    });
  }
  /* 돌아왔으면 약속, 아니면 null */
  function extBack(){
    var h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search),t=h.get("id_token"),c=q.get("code"),e=h.get("error")||q.get("error"),st=h.get("state")||q.get("state");
    if(!t&&!e&&!(c&&st))return null;
    var o=obj("app:goo",null);del("app:goo");history.replaceState(null,"",location.pathname);
    if(!o||o.s!==st||Date.now()-o.t>9e5||!EXT[o.p])return Promise.reject(err("STATE"));
    if(e)return Promise.reject(err(/denied|cancel/.test(e)?"CANCEL":"PROVIDER"));
    var E=EXT[o.p],a0=acc(),was=o.w==="del"&&a0?a0.uid:"";
    if(E.f?!t:!c)return Promise.reject(err("STATE"));
    function idp(link){
      var b={postBody:"id_token="+encodeURIComponent(t)+"&providerId="+E.f+"&nonce="+o.n,requestUri:location.origin+location.pathname,returnSecureToken:true,returnIdpCredential:true};if(link)b.idToken=link;
      return au("signInWithIdp",b).then(function(j){
        if(j.errorMessage||j.needConfirmation||!j.idToken){if(link&&!j.needConfirmation)return idp(null);throw err(j.needConfirmation?"EMAIL_EXISTS":j.errorMessage||"IDP");}return j;
      },function(x){if(link&&x.code)return idp(null);throw x;});
    }
    function own(){return post(C.api,{p:o.p,code:c,state:st,bye:!!was}).then(function(j){return au("signInWithCustomToken",{token:j.token,returnSecureToken:true});}).then(function(j){j.localId=claims(j.idToken).user_id;return j;});}
    return (E.f?anon().then(idp):own()).then(function(j){
      if(was&&j.localId!==was)throw err("OTHER_USER");
      var a=took(j,o.p);if(was){a.nk=a0.nk;a.b=a0.b;a.at=a0.at;set("cfdi3:acc",a);}return {why:was?"del":""};
    });
  }

  /* ---------- 회원 정보 users/{uid}: nk 닉네임, b 내 박스, at 가입한 때, v 동의한 약관 판 ---------- */
  var TERMS=1;
  function str(v){return {stringValue:String(v==null?"":v)};}
  function profile(){return me().then(function(k){return req(FS+"/users/"+k.uid,{headers:{Authorization:"Bearer "+k.tok}}).then(function(d){
    var f=d.fields||{},a=acc();a.nk=f.nk.stringValue;a.b=f.b.stringValue;a.at=f.at.timestampValue;set("cfdi3:acc",a);set("cfdi3:nick",a.nk);return a;
  },function(x){if(x.code===404)return null;throw x;});});}
  function join(nk,b){return me().then(function(k){return post(FS+":commit",{writes:[{update:{name:DN+"/users/"+k.uid,fields:{nk:str(nk),b:str(b),v:{integerValue:String(TERMS)}}},updateTransforms:[{fieldPath:"at",setToServerValue:"REQUEST_TIME"}],currentDocument:{exists:false}}]},k.tok);}).then(function(){return profile();});}
  function edit(nk,b){return me().then(function(k){return post(FS+":commit",{writes:[{update:{name:DN+"/users/"+k.uid,fields:{nk:str(nk),b:str(b)}},updateMask:{fieldPaths:["nk","b"]},currentDocument:{exists:true}}]},k.tok);}).then(function(){var a=acc();a.nk=nk;a.b=b;set("cfdi3:acc",a);set("cfdi3:nick",nk);return a;});}

  /* ---------- 기록 저장 users/{uid}/data/{묶음} ----------
     기록을 {묶음:{이름:값}}으로 나눠, 지난번에 맞춘 상태(cfdi3:base)와 견주어 바뀐 것만 합침.
     그래서 두 기기에서 따로 고쳐도 서로 지우지 않고, 지운 것은 지운 대로 전해짐 */
  var MAPS=["pub","kept","bdv","bdhid","skill","stamp","stkit","qr","food"],ONE=["goal","goals","topics","bjseen","dock"],
    RK=["cfdi2:rec","cfdi3:custom","cfdi3:places","cfdi3:log","cfdi3:paint","cfdi3:mark","cfdi3:nick","cfdi3:draft","cfdi3:bdmy","cfdi3:base"].concat(MAPS.concat(ONE).map(function(k){return "cfdi3:"+k;}));
  function hash(s){if(s===undefined)return undefined;var a=5381,b=52711,i=s.length,c;while(i--){c=s.charCodeAt(i);a=a*33^c;b=b*33^c;}return (a>>>0).toString(36)+(b>>>0).toString(36);}
  function read(g){
    g=g||get;var P={};
    function J(k,d){try{var v=g(k);v=v?JSON.parse(v):d;return v==null?d:v;}catch(_){return d;}}
    function add(p,k,v){if(v!==undefined&&v!==null)(P[p]||(P[p]={}))[k]=JSON.stringify(v);}
    function each(o,f){if(o&&typeof o==="object"&&!Array.isArray(o))Object.keys(o).forEach(function(k){f(k,o[k]);});}
    each(J("cfdi2:rec",{}),function(k,v){add("rec",k,v);});
    [["custom","c/"],["places","p/"]].forEach(function(x){var l=J("cfdi3:"+x[0],[]);if(Array.isArray(l))l.forEach(function(o){if(o&&o.id)add("place",x[1]+o.id,o);});});
    var l=J("cfdi3:log",[]);if(Array.isArray(l))l.forEach(function(o){if(o&&o.id&&/^\d{4}/.test(o.d))add("log-"+o.d.slice(0,4),o.id,o);});
    each(J("cfdi3:paint",{}),function(k,v){add("day","p/"+k,v);});each(J("cfdi3:mark",{}),function(k,v){add("day","m/"+k,v);});
    MAPS.forEach(function(m){each(J("cfdi3:"+m,{}),function(k,v){add("etc",m+"/"+k,v);});});ONE.forEach(function(k){add("etc",k,J("cfdi3:"+k,null));});
    return P;
  }
  function write(P){
    var R={},cu=[],pl=[],lo=[],pa={},ma={},mp={},one={};
    MAPS.forEach(function(m){mp[m]={};});
    Object.keys(P).forEach(function(p){Object.keys(P[p]).forEach(function(k){
      var v;try{v=JSON.parse(P[p][k]);}catch(_){return;}
      if(p==="rec")R[k]=v;else if(p==="place")(k[0]==="c"?cu:pl).push(v);else if(/^log-/.test(p))lo.push(v);else if(p==="day")(k[0]==="p"?pa:ma)[k.slice(2)]=v;
      else if(p==="etc"){var i=k.indexOf("/");if(i<0){if(ONE.indexOf(k)>=0)one[k]=v;}else if(mp[k.slice(0,i)])mp[k.slice(0,i)][k.slice(i+1)]=v;}
    });});
    var O=[["cfdi2:rec",R],["cfdi3:custom",cu],["cfdi3:places",pl],["cfdi3:log",lo],["cfdi3:paint",pa],["cfdi3:mark",ma]].concat(MAPS.map(function(m){return ["cfdi3:"+m,mp[m]];}));
    ONE.forEach(function(k){if(k in one)O.push(["cfdi3:"+k,one[k]]);else del("cfdi3:"+k);});
    O.forEach(function(x){var s=JSON.stringify(x[1]);if(get(x[0])!==s)put(x[0],s);});
  }
  function merge(L,B,R){
    var o={};Object.keys(L).concat(Object.keys(R)).forEach(function(k){
      if(k in o)return;var l=L[k],r=R[k],b=B[k],v;
      if(l===r)v=l;else if(b===undefined)v=r===undefined?l:r;else if(hash(l)===b)v=r;else if(hash(r)===b)v=l;else v=l===undefined?r:l;
      if(v!==undefined)o[k]=v;
    });return o;
  }
  function same(a,b){var x=Object.keys(a),y=Object.keys(b);return x.length===y.length&&x.every(function(k){return a[k]===b[k];});}
  function hs(m){var h={};Object.keys(m).forEach(function(k){h[k]=hash(m[k]);});return h;}
  function base(){var b=obj("cfdi3:base",null),a=acc();return b&&a&&b.uid===a.uid&&b.p?b:{uid:a&&a.uid,t:0,p:{}};}
  function dirty(P,b){return Object.keys(P).concat(Object.keys(b.p)).filter(function(p,i,A){return A.indexOf(p)===i&&!same(hs(P[p]||{}),(b.p[p]||{}).h||{});});}
  function unpack(d){var o={};try{var j=JSON.parse(d.fields.j.stringValue);Object.keys(j).forEach(function(k){o[k]=JSON.stringify(j[k]);});}catch(_){}return o;}
  function pack(m){return "{"+Object.keys(m).map(function(k){return JSON.stringify(k)+":"+m[k];}).join(",")+"}";}
  function push(k,P,ps,b){
    if(!ps.length)return Promise.resolve();
    var S={};ps.forEach(function(p){S[p]=P[p]||{};});
    return post(FS+":commit",{writes:ps.map(function(p){var u=(b.p[p]||{}).ut;return {update:{name:DN+"/users/"+k.uid+"/data/"+p,fields:{j:str(pack(S[p]))}},updateTransforms:[{fieldPath:"at",setToServerValue:"REQUEST_TIME"}],currentDocument:u?{updateTime:u}:{exists:false}};})},k.tok).then(function(j){
      ps.forEach(function(p,i){b.p[p]={ut:(j.writeResults[i]||{}).updateTime||j.commitTime,h:hs(S[p])};});put("cfdi3:base",JSON.stringify(b));
    });
  }
  function clash(x){return x.code===409||x.code===400&&x.st==="FAILED_PRECONDITION"||x.code===404;}
  var H={busy:null,apply:null,state:null},ST="idle",SP=null,TT=0,again=0;
  function state(s){ST=s;if(H.state)H.state(s);}
  function pull(k,n){
    return req(FS+"/users/"+k.uid+"/data?pageSize=100",{headers:{Authorization:"Bearer "+k.tok}}).then(function(j){
      var R={},b=base(),P=read(),M={},nb={uid:k.uid,t:Date.now(),p:{}},ch=false;
      (j.documents||[]).forEach(function(d){var p=d.name.split("/").pop();R[p]=unpack(d);nb.p[p]={ut:d.updateTime,h:hs(R[p])};});
      Object.keys(P).concat(Object.keys(R),Object.keys(b.p)).forEach(function(p){if(M[p])return;M[p]=merge(P[p]||{},(b.p[p]||{}).h||{},R[p]||{});if(!same(M[p],P[p]||{}))ch=true;});
      if(ch&&H.busy&&H.busy())return "later";
      if(ch)write(M);put("cfdi3:base",JSON.stringify(nb));if(ch&&H.apply)H.apply();
      P=read();return push(k,P,dirty(P,nb),nb).catch(function(x){if(clash(x)&&n<3)return pull(k,n+1);throw x;});
    });
  }
  /* all: 다른 기기에서 바뀐 것도 받아옴. 아니면 내가 바꾼 것만 보냄 */
  function sync(all){
    if(!on||!full())return Promise.resolve();if(SP){again=1;return SP;}
    if(get("cfdi3:own")!==acc().uid)return Promise.resolve();   /* 주인이 다른 기록은 절대 보내지 않음 */
    clearTimeout(TT);var P=read(),b=base(),ds=dirty(P,b);
    if(!all&&!ds.length&&Date.now()-b.t<3e5){state("ok");return Promise.resolve();}
    state("busy");
    SP=me().then(function(k){
      if(!all&&b.t&&Date.now()-b.t<3e5)return push(k,P,ds,b).catch(function(x){if(clash(x))return pull(k,1);throw x;});
      return pull(k,0);
    }).then(function(r){SP=null;state(r==="later"?"wait":"ok");if(r==="later"){again=0;free();}else if(again){again=0;touch(1);}},function(x){SP=null;again=0;state(x.code?"err":"off");throw x;});
    return SP;
  }
  function free(){clearTimeout(TT);TT=setTimeout(function(){if(H.busy&&H.busy())free();else sync(true).catch(function(){});},3000);}   /* 고치는 중이면 다 고칠 때까지 기다림 */
  function touch(ms){if(!on||!full())return;clearTimeout(TT);TT=setTimeout(function(){sync().catch(function(){});},ms||3000);}
  function pend(){return dirty(read(),base()).length>0;}

  /* ---------- 이 휴대폰의 기록 주인. 다른 사람이 로그인하면 섞이지 않게 따로 둠 ---------- */
  function clear(){RK.forEach(del);try{put("cfdi2:rec","{}");put("cfdi3:custom","[]");}catch(_){}del("cfdi3:own");}
  function stash(who){
    var o={},S="cfdi3:stash:"+who;RK.forEach(function(k){var v=get(k);if(v!==null)o[k]=v;});clear();
    try{put(S,JSON.stringify(o));}catch(x){Object.keys(o).forEach(function(k){put(k,o[k]);});if(who!=="anon")put("cfdi3:own",who);throw x;}
  }
  function unstash(who){   /* 따로 둔 기록을 지금 기록에 더함. 겹치면 지금 것을 남김 */
    var S="cfdi3:stash:"+who,o=obj(S,null);if(!o)return false;
    var A=read(),B=read(function(k){return k in o?o[k]:null;}),M={};
    Object.keys(A).concat(Object.keys(B)).forEach(function(p){M[p]=Object.assign({},B[p],A[p]);});
    if(who!=="anon"&&!get("cfdi3:base")&&o["cfdi3:base"])put("cfdi3:base",o["cfdi3:base"]);
    write(M);if(o["cfdi3:draft"]&&!get("cfdi3:draft"))put("cfdi3:draft",o["cfdi3:draft"]);del(S);return true;
  }
  function count(P){P=P||read();var v=0,l=0,p=0;Object.keys(P.rec||{}).forEach(function(k){try{if(JSON.parse(P.rec[k]).s==="v")v++;}catch(_){}});
    Object.keys(P).forEach(function(k){if(/^log-/.test(k))l+=Object.keys(P[k]).length;});Object.keys(P.place||{}).forEach(function(k){if(k[0]==="p")p++;});return {v:v,l:l,p:p,n:Object.keys(P.rec||{}).length+l+Object.keys(P.place||{}).length+Object.keys(P.day||{}).length};}
  /* 로그인한 뒤: 주인 없는 기록이 있으면 "ask" */
  function settle(){
    var u=acc().uid,w=get("cfdi3:own");if(w===u)return "ok";
    if(w)stash(w);else if(count().n)return "ask";
    own();return "ok";
  }
  function own(){var u=acc().uid;if(get("cfdi3:own")!==u)del("cfdi3:base");put("cfdi3:own",u);unstash(u);set("cfdi3:nick",acc().nk);}
  function claim(yes){if(!yes)stash("anon");own();}

  function out(){   /* 로그아웃. 못 보낸 기록은 지우지 않고 이 휴대폰에 따로 둠 */
    function end(kept){var u=(acc()||{}).uid;if(kept&&u)stash(u);else clear();forget();location.replace("login.html");}
    return {safe:function(){return sync(true).then(function(){if(pend())throw new Error("pend");end(false);});},keep:function(){end(true);}};
  }
  function recent(){var a=claims(K&&K.tok||"").auth_time;return !!a&&Date.now()/1000-a<240;}
  function signInKeep(pw){var a=acc();return au("signInWithPassword",{email:a.em,password:pw,returnSecureToken:true}).then(function(j){if(j.localId!==a.uid)throw Object.assign(new Error("acct"),{code:400,why:"OTHER_USER"});keep(j.idToken,j.refreshToken,j.localId,j.expiresIn);});}
  /* 탈퇴: 기록, 회원 정보, 계정 순서로 지움. 중간에 끊기면 계정이 남아서 다시 할 수 있음 */
  function leave(){
    clearTimeout(TT);on=false;
    return me().then(function(k){
      return req(FS+"/users/"+k.uid+"/data?pageSize=100",{headers:{Authorization:"Bearer "+k.tok}}).then(function(j){
        return post(FS+":commit",{writes:(j.documents||[]).map(function(d){return {"delete":d.name};}).concat([{"delete":DN+"/users/"+k.uid}])},k.tok);
      }).then(function(){return au("delete",{idToken:k.tok});});
    }).then(function(){clear();forget();},function(x){on=true;throw x;});
  }
  function say(x){
    var w=x&&x.why||"";
    if(!x||!x.code)return "인터넷 연결을 확인해 주세요";
    if(/EMAIL_EXISTS/.test(w))return "이미 가입한 이메일이에요. 처음 가입한 방법으로 로그인해 주세요";
    if(/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(w))return "이메일이나 비밀번호가 맞지 않아요";
    if(/INVALID_EMAIL|MISSING_EMAIL/.test(w))return "이메일 주소를 다시 확인해 주세요";
    if(/WEAK_PASSWORD|PASSWORD_DOES_NOT/.test(w))return "비밀번호를 더 길고 어렵게 정해 주세요";
    if(/TOO_MANY/.test(w)||x.code===429)return "너무 여러 번 했어요. 잠시 뒤 다시 해주세요";
    if(/USER_DISABLED/.test(w))return "이용이 막힌 계정이에요";
    if(/OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND|PASSWORD_LOGIN_DISABLED/.test(w))return "아직 준비 중인 로그인 방법이에요";
    if(/CANCEL/.test(w))return "로그인을 그만뒀어요";
    if(/OTHER_USER/.test(w))return "지금 로그인한 계정과 다른 계정이에요";
    if(x.code===403)return "허락되지 않은 작업이에요";
    return "문제가 생겼어요. 잠시 뒤 다시 해주세요";
  }
  return {on:on,test:C.login==="test"&&!!(C.key&&C.project),flip:function(v){if(v)put("app:login","1");else del("app:login");},ways:Object.keys(EXT).filter(function(k){return EXT[k].id;}),used:function(){return obj("app:pv","");},gated:function(){return on&&!full();},acc:acc,me:me,signUp:signUp,signIn:signIn,sendVerify:sendVerify,verified:verified,reset:reset,ext:ext,extBack:extBack,
    profile:profile,join:join,edit:edit,sync:sync,touch:touch,settle:settle,claim:claim,count:count,out:out,recent:recent,reauth:signInKeep,leave:leave,say:say,forget:forget,hook:H,
    kept:function(){return get("cfdi3:stash:anon")!==null;},take:function(){var r=unstash("anon");return r;},last:function(){return base().t;},get state(){return ST;},
    rk:RK,nick:function(v){v=v.trim();return !v?"닉네임을 적어 주세요":Array.from(v).length>12||v.length>12?"12자까지 쓸 수 있어요":/운영자|관리자/.test(v)?"이 닉네임은 쓸 수 없어요":"";}};
})();
