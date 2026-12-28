/* 로고를 넣은 뒤 검사: node tools/logo/check.js <그림을 둘 폴더> [박스 번호 ...]. 저장소 폴더에서 실행 */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const O=process.argv[2],IDS=process.argv.slice(3),R=process.cwd();let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',t,v?'':x)};
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/json'};
const sv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  let b=fs.readFileSync(f);if(f.endsWith('fb.js'))b=String(b).replace('login:"on"','login:""');r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b)});
sv.listen(0,async()=>{const U='http://localhost:'+sv.address().port+'/',b=await chromium.launch();fs.mkdirSync(O,{recursive:true});
  const sw=fs.readFileSync('sw.js','utf8');
  for(const cs of ['light','dark']){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:cs,serviceWorkers:'block',timezoneId:'Asia/Seoul'});
    const d=new Date(Date.now()+324e5).toISOString().slice(0,10),rec={};IDS.forEach((k,i)=>rec[k]={s:'v',d:new Date(Date.parse(d)-i*864e5).toISOString().slice(0,10)});
    await c.addInitScript(r=>localStorage.setItem('cfdi2:rec',r),JSON.stringify(rec));await c.route(/googleapis\.com/,r=>r.fulfill({contentType:'application/json',body:'[]'}));
    const p=await c.newPage();p.on('pageerror',e=>ok(cs+' 오류 없음',false,e.message));
    const go=async q=>{await p.goto(U+'box.html'+q,{waitUntil:'commit'});await p.waitForSelector('#v-map',{state:'attached'});await p.waitForSelector('#intro',{state:'detached',timeout:20000}).catch(()=>{});await p.waitForTimeout(1500)};
    await go('');
    if(cs==='light'){const r=await p.evaluate(async()=>{const m=[],f=[];for(const k in LOGO)for(const s of ['','-l','-p','-c']){const u=LOGO[k].replace('.webp',s+'.webp');f.push(u);if(!(await fetch(u)).ok)m.push(u)}return {m,f,n:__cfdi.boxes.length,l:Object.keys(LOGO).length}});
      ok('로고 그림이 다 있음',!r.m.length,r.m);ok('sw.js에도 있음',r.f.every(u=>sw.includes('"'+u+'"')),r.f.filter(u=>!sw.includes('"'+u+'"')));ok('박스 수 '+r.n,r.n===r.l,r.l);
      ok('버전이 같음',sw.match(/dropin-v(\d+)/)[1]===fs.readFileSync('box.html','utf8').match(/APPV="(\d+)"/)[1])}
    for(const k of IDS){await p.evaluate(k=>{const b=__cfdi.boxes.find(b=>b.id===k);__cfdi.fly(60,b.x,b.y2)},k).catch(e=>ok(k+' 지도',false,e.message));await p.waitForTimeout(2200);await p.screenshot({path:`${O}/${cs}-${k}-map.png`})}
    await p.locator('#tabs [data-t=cal]').tap();await p.waitForTimeout(900);await p.screenshot({path:`${O}/${cs}-cal.png`});
    for(const k of IDS){await go('?box='+k);ok(cs+' '+k+' 상세 로고',await p.locator('.lgx').count()===1);await p.screenshot({path:`${O}/${cs}-${k}-info.png`})}
    await c.close()}
  await b.close();sv.close();process.exit(bad?1:0)});
