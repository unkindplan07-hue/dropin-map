/* 확대했을 때의 상세 지도: 길·건물·이름 데이터를 받아 백지도와 같은 모양으로 직접 그림.
   산·강·호수·공원·녹지는 일부러 읽지도 그리지도 않음. (자료: OpenFreeMap / OpenMapTiles / OpenStreetMap) */
window.STREET=(function(){
"use strict";
var SRC="https://tiles.openfreemap.org/planet",EXT=4096;
var C={land:"#FBFBF9",sea:"#FFFFFF",bld:"#ECEEEE",bldLine:"#DCE0E4",minor:"#D3D8DE",mid:"#C3C9D1",main:"#F2C14E",rail:"#B4BAC4",dong:"#C3C9CF",gu:"#7C868E",prov:"#2A3036",coast:"#8E989F",cas:"#fff",halo:"rgba(255,255,255,.92)",ri:"#7A848C",place:"#5F686F",st:"#2A3036",dot:"#9AA3A9",rname:"#5B4A17",sname:"#6E767E"};
/* 다크모드 색 */
var LT=C,DK={land:"#1B1D20",sea:"#0E0F11",bld:"#25282C",bldLine:"#32363B",minor:"#33383E",mid:"#454C54",main:"#B98A2B",rail:"#5B626B",dong:"#4A5157",gu:"#77818A",prov:"#A9B1B8",coast:"#5E676F",cas:"#141517",halo:"rgba(16,17,19,.9)",ri:"#949DA5",place:"#AAB2B9",st:"#F0F2F4",dot:"#7D868D",rname:"#F6DDA0",sname:"#9FA8B0"};
var td=new TextDecoder();

/* ---- 벡터 타일(PBF) 읽기 ---- */
function R(b,p,e){this.b=b;this.p=p||0;this.e=e==null?b.length:e;}
R.prototype.v=function(){var r=0,m=1,c;do{c=this.b[this.p++];r+=(c&127)*m;m*=128;}while(c&128);return r;};
R.prototype.skip=function(w){if(w===0)this.v();else if(w===1)this.p+=8;else if(w===2){var n=this.v();this.p+=n;}else if(w===5)this.p+=4;else throw new Error("pbf");};
R.prototype.sub=function(){var n=this.v(),r=new R(this.b,this.p,this.p+n);this.p+=n;return r;};
R.prototype.str=function(){var n=this.v(),s=td.decode(this.b.subarray(this.p,this.p+n));this.p+=n;return s;};
function value(r){
  var o=null;
  while(r.p<r.e){var t=r.v(),f=t>>3,w=t&7;
    if(f===1)o=r.str();else if(f===4||f===5)o=r.v();else if(f===6){var n=r.v();o=n%2?-(n+1)/2:n/2;}else if(f===7)o=!!r.v();else r.skip(w);}
  return o;
}
var USE={water:1,boundary:1,building:1,transportation:1,transportation_name:1,place:1,poi:1};
function layers(buf){
  var r=new R(new Uint8Array(buf)),out={};
  while(r.p<r.e){var t=r.v();
    if(t>>3!==3){r.skip(t&7);continue;}
    var l=r.sub(),L={name:"",keys:[],vals:[],feats:[],ext:4096};
    while(l.p<l.e){var u=l.v(),f=u>>3;
      if(f===1){L.name=l.str();if(!USE[L.name])break;}
      else if(f===2)L.feats.push(l.sub());else if(f===3)L.keys.push(l.str());else if(f===4)L.vals.push(value(l.sub()));else if(f===5)L.ext=l.v();else l.skip(u&7);}
    if(USE[L.name])out[L.name]=L;
  }
  return out;
}
function each(L,fn){
  if(!L)return;
  L.feats.forEach(function(r){
    var tags={},type=0,g=null;
    while(r.p<r.e){var t=r.v(),f=t>>3;
      if(f===2){var s=r.sub();while(s.p<s.e){var k=s.v(),v=s.v();tags[L.keys[k]]=L.vals[v];}}
      else if(f===3)type=r.v();else if(f===4)g=r.sub();else r.skip(t&7);}
    if(g)fn(tags,type,function(){return geom(g,EXT/L.ext);});
  });
}
function geom(r,k){
  var out=[],cur=null,x=0,y=0,cmd=0,n=0;
  function z(){var v=r.v();return v%2?-(v+1)/2:v/2;}
  while(r.p<r.e){
    if(!n){var c=r.v();cmd=c&7;n=c>>3;}
    n--;
    if(cmd===7){if(cur)cur.closed=true;continue;}
    x+=z();y+=z();
    if(cmd===1){cur=[];out.push(cur);}
    cur.push(x*k,y*k);
  }
  return out;
}

/* ---- 타일 하나를 그릴 준비 ---- */
function koName(t){return t["name:ko"]||t["name:nonlatin"]||t.name||"";}
function enName(t){return t["name:en"]||t["name:latin"]||t.name||"";}
var NATURE=/(산|봉|봉우리|강|천|계곡|폭포|호|호수|저수지|약수터)$/;
var SKIPPOI={park:1,garden:1,information:1,drinking_water:1,waste_basket:1,recycling:1,toilets:1,bench:1,picnic_site:1,shelter:1,campsite:1,gate:1,entrance:1,parking:1,bicycle_parking:1,motorcycle_parking:1,telephone:1,atm:1,vending_machine:1,swimming:1,swimming_area:1,basin:1,spring:1,viewpoint:1};
/* 길 찾기에 도움이 되는 곳. 나머지(음식점·카페·상점·개인 병원 등)는 가게로 보고 이름을 넣지 않음 */
var LANDMARK=/^(school|college|university|hospital|town_hall|police|fire_station|post|library|museum|stadium|theatre|attraction|castle|monument|zoo|aquarium|airport|ferry_terminal|harbor|place_of_worship)$/;
/* 가게처럼 작은 곳은 이름을 그리지 않음 */
var SMALL=/(약국|의원|치과|산부인과|[가-힣](내|외|안|이비인후|피부|소아|비뇨기|비뇨의학|정신건강의학)과|검사센터|문고|서점|책방|서적|어린이집|경로당|클리닉)(\s.*)?$/;
function isLandmark(t){return LANDMARK.test(t.class)&&!/^(clinic|doctors|dentist|post_box)$/.test(t.subclass);}
var SHOP={restaurant:"food",fast_food:"food",cafe:"cafe",bakery:"cafe",ice_cream:"cafe",bar:"bar",beer:"bar",lodging:"stay",grocery:"shop",clothing_store:"shop",alcohol_shop:"shop",gym:"gym",parking:"park"};
function build(buf,cc,fix,perM){
  var L=layers(buf),P={},labels=[],roads=[],shops=[];
  function path(k){return P[k]||(P[k]=new Path2D());}
  function add(p,a,close){
    if(a.length<4)return;var i,q=[0,0];
    for(i=0;i<a.length;i+=2){q[0]=a[i];q[1]=a[i+1];if(fix)fix(q);if(i)p.lineTo(q[0],q[1]);else p.moveTo(q[0],q[1]);}
    if(close)p.closePath();
  }
  function out(x,y){return x<=0||y<=0||x>=EXT||y>=EXT;}
  /* 물 건너편 땅이 450m 안에 있으면 강 하구·수로이므로 강둑 선을 그리지 않음 (물은 진행 방향의 오른쪽) */
  function bankFinder(rings){
    var S=[],T=450*perM;
    rings.forEach(function(a){for(var i=0,n=a.length;i<n;i+=2){var j=(i+2)%n;if(!(out(a[i],a[i+1])&&out(a[j],a[j+1])))S.push([a[i],a[i+1],a[j],a[j+1]]);}});
    return function(x0,y0,x1,y1){
      var dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);if(!l)return false;
      var mx=(x0+x1)/2,my=(y0+y1)/2,rx=-dy/l,ry=dx/l,ex=mx+rx*T,ey=my+ry*T,ax=Math.min(mx,ex),bx=Math.max(mx,ex),ay=Math.min(my,ey),by=Math.max(my,ey);
      for(var i=0;i<S.length;i++){var s=S[i];
        if(s[0]<ax&&s[2]<ax||s[0]>bx&&s[2]>bx||s[1]<ay&&s[3]<ay||s[1]>by&&s[3]>by)continue;
        var ux=s[2]-s[0],uy=s[3]-s[1],d=rx*uy-ry*ux;if(!d)continue;
        var t=((s[0]-mx)*uy-(s[1]-my)*ux)/d,u=((s[0]-mx)*ry-(s[1]-my)*rx)/d;
        if(t>1&&t<T&&u>=0&&u<=1)return true;}
      return false;
    };
  }
  /* from 종류가 짧게(lim 미만) 끼어 있으면 양옆의 to 로 바꿈 */
  function smooth(seg,from,to,lim){
    var n=seg.length,i,j,l,q;
    for(i=0;i<n;i=j){j=i;l=0;while(j<n&&seg[j].k===seg[i].k){l+=seg[j].l;j++;}
      if(seg[i].k!==from||l>=lim)continue;
      var p=seg[(i-1+n)%n].k,e=seg[j%n].k;
      if((p===to||p===0)&&(e===to||e===0)&&(p===to||e===to))for(q=i;q<j;q++)seg[q].k=to;}
  }
  each(L.water,function(t,ty,g){
    if(t.class!=="ocean")return;                     /* 바다만. 강·호수는 그리지 않음 */
    var rings=g(),bank=bankFinder(rings);
    rings.forEach(function(a){
      add(path("sea"),a,true);
      var run=[],n=a.length,i,j,seg=[];              /* 0: 타일 가장자리, 1: 해안선, 2: 강둑 */
      for(i=0;i<n;i+=2){j=(i+2)%n;
        seg.push({k:out(a[i],a[i+1])&&out(a[j],a[j+1])?0:bank(a[i],a[i+1],a[j],a[j+1])?2:1,l:Math.hypot(a[j]-a[i],a[j+1]-a[i+1])});}
      smooth(seg,2,1,400*perM);smooth(seg,1,2,500*perM);
      for(i=0;i<n;i+=2){j=(i+2)%n;
        if(seg[i/2].k!==1){if(run.length)add(path("coast"),run);run=[];}
        else{if(!run.length)run.push(a[i],a[i+1]);run.push(a[j],a[j+1]);}}
      if(run.length)add(path("coast"),run);
    });
  });
  each(L.boundary,function(t,ty,g){
    if(t.maritime||t.disputed)return;var v=t.admin_level,k=v<=4?"prov":v<=6?"gu":"dong";
    if(cc==="us"&&v>6)return;
    g().forEach(function(a){add(path(k),a);});
  });
  each(L.building,function(t,ty,g){g().forEach(function(a){add(path("bld"),a,true);});});
  each(L.transportation,function(t,ty,g){
    if(ty!==2)return;var c=String(t.class||""),k=null;
    if(/_construction$/.test(c))return;
    if(c==="motorway"||c==="trunk"||c==="primary")k=t.ramp?"mid":"main";
    else if(c==="secondary"||c==="tertiary")k="mid";
    else if(c==="minor"||c==="busway")k="minor";
    else if(c==="service")k="svc";
    else if(c==="rail"&&t.brunnel!=="tunnel"&&!t.service)k="rail";
    if(k)g().forEach(function(a){add(path(k),a);});  /* 등산로·산책로·뱃길은 제외 */
  });
  each(L.transportation_name,function(t,ty,g){
    var nm=cc==="kr"?koName(t):enName(t),c=t.class;if(!nm||ty!==2||/^(path|track|ferry|rail|transit|aerialway)$/.test(c))return;
    g().forEach(function(a){
      if(a.length<4)return;var i,s=0,d=[0];
      for(i=2;i<a.length;i+=2){s+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);d.push(s);}
      if(s<60)return;
      for(i=1;i<d.length;i++)if(d[i]>=s/2)break;
      var k=(s/2-d[i-1])/((d[i]-d[i-1])||1),x0=a[2*i-2],y0=a[2*i-1],x1=a[2*i],y1=a[2*i+1],x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
      if(x<0||y<0||x>EXT||y>EXT)return;
      var q=[x,y],e=[x+(x1-x0),y+(y1-y0)];if(fix){fix(q);fix(e);}
      roads.push({t:nm,x:q[0],y:q[1],dx:e[0]-q[0],dy:e[1]-q[1],len:s,r:/motorway|trunk|primary/.test(c)?0:/secondary|tertiary/.test(c)?1:2});
    });
  });
  function point(g){var a=g()[0];if(!a||a[0]<0||a[1]<0||a[0]>=EXT||a[1]>=EXT)return null;var q=[a[0],a[1]];if(fix)fix(q);return q;}
  if(cc==="us")each(L.place,function(t,ty,g){
    if(!/^(town|village|suburb|quarter|neighbourhood)$/.test(t.class))return;
    var nm=enName(t),q=nm&&point(g);if(q)labels.push({t:nm,x:q[0],y:q[1],k:"place",r:t.class==="town"?0:t.class==="village"||t.class==="suburb"?1:2,o:t.rank||20});
  });
  /* 한국: 읍·면·동 이름은 앱이 직접 그리므로, 여기서는 그보다 작은 마을(리) 이름만 */
  if(cc==="kr")each(L.place,function(t,ty,g){
    if(t.class!=="village"&&t.class!=="hamlet")return;
    var nm=koName(t),q=nm&&!/(읍|면|동)$/.test(nm)&&point(g);if(q)labels.push({t:nm,x:q[0],y:q[1],k:"ri",r:t.class==="village"?1:2,o:t.rank||20});
  });
  each(L.poi,function(t,ty,g){
    /* 가게 이름은 지도에 그리지 않고, 내 장소를 저장할 때 이름 추천에만 씀 */
    var sc=SHOP[t.class]||(t.class==="shop"?"shop":""),sn=sc&&koName(t),sp=sn&&point(g);if(sp)shops.push({t:sn,x:sp[0],y:sp[1],c:sc});
    var c=t.class,nm=cc==="kr"?koName(t):enName(t);if(!nm||SKIPPOI[c]||SKIPPOI[t.subclass])return;
    if(cc==="kr"&&/^(attraction|pitch|stadium|playground)$/.test(c)&&NATURE.test(nm))return;
    var q=point(g);if(!q)return;
    var st=c==="railway"||t.subclass==="station"||t.subclass==="subway";
    /* 길 찾을 때 기준이 되는 곳: 시청·군청·읍면사무소·터미널·전통시장 */
    if(cc==="kr"&&(/(시청|군청|구청|읍사무소|면사무소|터미널)$/.test(nm)||/[읍면]\s?(행정복지센터|주민센터)$/.test(nm)||/시장$/.test(nm)&&/^(grocery|shop|bus|attraction)$/.test(c))){labels.push({t:nm,x:q[0],y:q[1],k:"key",r:1,o:/시장$/.test(nm)?2:1});return;}
    if(c==="bus"||t.subclass==="subway_entrance"||t.subclass==="tram_stop")return;
    if(!st&&(!isLandmark(t)||cc==="kr"&&SMALL.test(nm)))return;
    labels.push({t:nm,x:q[0],y:q[1],k:st?"st":"poi",r:st?0:3,o:t.rank||99});
  });
  labels.sort(function(a,b){return a.r-b.r||a.o-b.o;});
  roads.sort(function(a,b){return a.r-b.r||b.len-a.len;});
  return {P:P,labels:labels,roads:roads,shops:shops};
}

/* ---- 그리기 ---- items: [{tile,m:[a,b,c,d,e,f](화면 px),clip}] */
function ramp(f,a,b,v0,v1){return f<=a?v0:f>=b?v1:v0*Math.pow(v1/v0,(f-a)/(b-a));}
function draw(cx,dpr,items,f,alpha){
  function pass(k,fn){
    items.forEach(function(it){
      var p=it.tile.P[k];if(!p)return;var m=it.m,s=Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));
      cx.save();cx.setTransform(dpr*m[0],dpr*m[1],dpr*m[2],dpr*m[3],dpr*m[4],dpr*m[5]);
      if(it.clip){cx.beginPath();cx.rect(it.clip[0],it.clip[1],it.clip[2],it.clip[2]);cx.clip();}
      fn(p,1/s);cx.restore();
    });
  }
  function line(k,col,w,dash){pass(k,function(p,u){cx.strokeStyle=col;cx.lineWidth=w*u;if(dash)cx.setLineDash([dash[0]*u,dash[1]*u]);cx.stroke(p);});}
  cx.save();cx.globalAlpha=alpha;cx.lineJoin="round";cx.lineCap="round";
  line("gu",C.gu,ramp(f,10,14,1.5,2.2));
  line("prov",C.prov,ramp(f,10,14,2.4,3.2));
  /* 바다를 경계선 위에 칠해 바다 위로 지나는 행정 경계를 가림 */
  pass("sea",function(p){cx.fillStyle=C.sea;cx.fill(p,"evenodd");});
  line("coast",C.coast,ramp(f,10,14,1.2,1.5));
  if(f>=14)pass("bld",function(p,u){cx.fillStyle=C.bld;cx.fill(p,"evenodd");if(f>=14.8){cx.strokeStyle=C.bldLine;cx.lineWidth=.8*u;cx.stroke(p);}});
  if(f>=15)line("svc",C.minor,ramp(f,15,18,.8,4));
  if(f>=12.5)line("minor",C.minor,ramp(f,12.5,18,.6,8));
  line("mid",C.mid,ramp(f,10,18,.8,11));
  line("rail",C.rail,ramp(f,10,18,1.1,2.4),[6,5]);
  var w=ramp(f,10,18,1.8,13);
  line("main",C.cas,w+1.8);line("main",C.main,w);
  cx.restore();
}
function hit(a,b){return a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];}
/* taken: 이미 쓰인 자리 [x,y,w,h] / seen: 이미 쓴 이름 */
function names(cx,dpr,items,f,alpha,vw,vh,taken,seen){
  var rects=taken.map(function(r){return [r[0],r[1],r[0]+r[2],r[1]+r[3]];}),used={},FF='px "Noto Sans KR",system-ui,sans-serif';
  function free(r){for(var i=0;i<rects.length;i++)if(hit(r,rects[i]))return false;return true;}
  function near(t,x,y,d){var a=used[t];if(a)for(var i=0;i<a.length;i++)if(Math.hypot(a[i][0]-x,a[i][1]-y)<d)return true;return false;}
  function mark(t,x,y){(used[t]||(used[t]=[])).push([x,y]);}
  function text(t,x,y,col){cx.strokeStyle=C.halo;cx.lineWidth=3;cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y);}
  cx.save();cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=alpha;cx.textBaseline="middle";cx.lineJoin="round";
  var spots=[];
  function crowded(x,y,d){for(var i=0;i<spots.length;i++)if(Math.hypot(spots[i][0]-x,spots[i][1]-y)<d)return true;return false;}
  function points(want,gap){
    items.forEach(function(it){var m=it.m,cl=it.clip;it.tile.labels.forEach(function(l){
      if(!want(l)||seen[l.t])return;
      if(cl&&(l.x<cl[0]||l.y<cl[1]||l.x>cl[0]+cl[2]||l.y>cl[1]+cl[2]))return;
      var x=m[0]*l.x+m[2]*l.y+m[4],y=m[1]*l.x+m[3]*l.y+m[5];if(x<-40||y<-10||x>vw+40||y>vh+10)return;
      var pl=l.k==="place"||l.k==="ri",fs=l.k==="ri"?10.5:pl?(l.r?11:12):l.k==="st"?11.5:10.5,t=l.t.length>22?l.t.slice(0,21)+"…":l.t;
      if(near(l.t,x,y,pl?400:120)||gap&&crowded(x,y,gap))return;
      cx.font=(l.k==="ri"?"500 ":pl||l.k==="st"||l.k==="key"?"700 ":"500 ")+fs+FF;var w=cx.measureText(t).width,r;
      if(pl){r=[x-w/2-3,y-fs*.7,x+w/2+3,y+fs*.7];if(!free(r))return;cx.textAlign="center";text(t,x,y,l.k==="ri"?C.ri:C.place);}
      else{r=[x-4,y-fs*.7,x+w+9,y+fs*.7];if(!free(r))return;
        cx.beginPath();cx.arc(x,y,l.k==="st"?3:2,0,6.2832);cx.fillStyle=l.k==="st"?C.st:C.dot;cx.fill();
        cx.textAlign="left";text(t,x+6,y,l.k==="st"?C.st:C.place);}
      rects.push(r);mark(l.t,x,y);if(gap)spots.push([x,y]);
    });});
  }
  points(function(l){return l.k==="place"&&(l.r===0||l.r===1&&f>=12||f>=13.5);});
  if(f>=13)points(function(l){return l.k==="st";});
  if(f>=13)points(function(l){return l.k==="key";},64);
  if(f>=12)points(function(l){return l.k==="ri"&&(l.r===1||f>=13.4);},46);
  /* 길 이름은 길 방향으로 */
  if(f>=12.5)[0,1,2].forEach(function(rk){
    if(f<[12.5,13.8,15.3][rk])return;
    items.forEach(function(it){var m=it.m,cl=it.clip,s=Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));it.tile.roads.forEach(function(l){
      if(l.r!==rk)return;
      if(cl&&(l.x<cl[0]||l.y<cl[1]||l.x>cl[0]+cl[2]||l.y>cl[1]+cl[2]))return;
      var x=m[0]*l.x+m[2]*l.y+m[4],y=m[1]*l.x+m[3]*l.y+m[5];if(x<0||y<0||x>vw||y>vh)return;
      var fs=rk===0?11:10;cx.font=(rk===0?"700 ":"500 ")+fs+FF;var w=cx.measureText(l.t).width;
      if(l.len*s<w*.9||near(l.t,x,y,rk===0?260:200))return;
      var a=Math.atan2(m[1]*l.dx+m[3]*l.dy,m[0]*l.dx+m[2]*l.dy);if(a>Math.PI/2)a-=Math.PI;else if(a<-Math.PI/2)a+=Math.PI;
      var c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a)),hw=(w*c+fs*n)/2+2,hh=(w*n+fs*c)/2+2,r=[x-hw,y-hh,x+hw,y+hh];if(!free(r))return;
      cx.save();cx.translate(x,y);cx.rotate(a);cx.textAlign="center";text(l.t,0,0,rk===0?C.rname:C.sname);cx.restore();
      rects.push(r);mark(l.t,x,y);
    });});
  });
  if(f>=13.8)points(function(l){return l.k==="poi"&&(f>=16||l.o<=20);},f>=15?80:92);
  cx.restore();
}
return {SRC:SRC,EXT:EXT,get LAND(){return C.land;},dark:function(on){C=on?DK:LT;},build:build,draw:draw,names:names};
})();
