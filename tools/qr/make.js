/* 박스에 붙일 QR 포스터(A4 PDF)를 만듦. 쓰는 법은 README.md
   node make.js <나올 폴더> <박스 번호> <박스 이름> [이미 있는 암호] [try] */
const fs=require("fs"),path=require("path"),crypto=require("crypto"),QR=require("qrcode"),{chromium}=require("playwright");
const [out,id,name,old,tr]=process.argv.slice(2),root=path.join(__dirname,"../.."),A="abcdefghjkmnpqrstuvwxyz23456789";
if(!out||!/^b\d+$/.test(id||"")||!name){console.log("node make.js <폴더> <b번호> <이름> [암호] [try]");process.exit(1);}
if(path.resolve(out).startsWith(path.resolve(root)+path.sep)){console.log("암호가 든 파일은 저장소 밖에 만들어야 해요");process.exit(1);}
const code=old&&old!=="-"?old:id+"-"+Array.from({length:14},()=>A[crypto.randomInt(A.length)]).join("");
const url="https://unkindplan07-hue.github.io/dropin-map/box.html?qr="+code,f=n=>"file://"+path.join(root,n);
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
(async()=>{
  const svg=await QR.toString(url,{type:"svg",errorCorrectionLevel:"Q",margin:0,color:{dark:"#121212",light:"#ffffff"}});
  const logo=fs.existsSync(path.join(root,"logos",id+"-l.webp"))?`<img src="${f("logos/"+id+"-l.webp")}">`:"";
  const h=`<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="${f("fonts/fonts.css")}"><style>
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box}body{margin:0;width:210mm;height:297mm;position:relative;background:#FF7A3D;color:#121212;font-family:Pretendard;-webkit-print-color-adjust:exact;overflow:hidden}
h1{position:absolute;left:17mm;top:17mm;margin:0;font:400 29mm/.98 "Black Han Sans";letter-spacing:-.02em}
.s{position:absolute;left:18mm;top:84mm;font-size:6.6mm;font-weight:700}.lg{position:absolute;right:15mm;top:17mm;width:50mm;height:50mm;padding:5mm;border-radius:12mm;background:#fff}.lg img{width:100%;height:100%;object-fit:contain}
.q{position:absolute;left:40mm;top:101mm;width:130mm;height:130mm;padding:13mm;border-radius:16mm;background:#fff}.q svg{display:block;width:100%;height:100%}
ol{position:absolute;left:18mm;right:18mm;bottom:23mm;display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin:0;padding:0;list-style:none;font-size:5.1mm;font-weight:600;line-height:1.35;word-break:keep-all}li b{display:block;font:400 9mm/1.1 "Black Han Sans"}
.b{position:absolute;left:18mm;right:18mm;bottom:10mm;display:flex;justify-content:space-between;font-size:4mm;font-weight:600}.t{position:absolute;left:50%;top:92mm;transform:translateX(-50%) rotate(-3deg);z-index:1;padding:3mm 8mm;border-radius:4mm;background:#121212;color:#fff;font:400 9mm/1.1 "Black Han Sans";white-space:nowrap}</style>
<h1>오늘<br>다녀왔어요</h1>${logo?`<div class="lg">${logo}</div>`:""}<div class="s">${esc(name)}</div>${tr==="try"?'<div class="t">연습용 · 붙이지 마세요</div>':""}<div class="q">${svg}</div>
<ol><li><b>1. 찍기</b>휴대폰 카메라로 QR을 비춰요</li><li><b>2. 누르기</b>'오늘 다녀왔어요 인증'을 눌러요</li><li><b>3. 끝!</b>캘린더에 로고가 박혀요</li></ol><div class="b"><span>DROP IN THE BOX</span><span>크로스핏 드랍인 지도</span></div>`;
  fs.mkdirSync(out,{recursive:true});const n=path.join(out,id+(tr==="try"?"-try":""));fs.writeFileSync(n+".html",h);
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:794,height:1123},deviceScaleFactor:2});await p.goto("file://"+path.resolve(n+".html"));await p.evaluate(()=>document.fonts.ready);
  await p.pdf({path:n+".pdf",width:"210mm",height:"297mm",printBackground:true});await p.screenshot({path:n+".png"});await b.close();fs.unlinkSync(n+".html");
  console.log("qr.js에 넣을 줄: {b:\""+id+"\",h:\""+crypto.createHash("sha256").update(code).digest("hex")+"\""+(tr==="try"?",t:1":"")+"}");
})();
