// 2.71 اختبار الفيديو المؤقت: رفع على أجزاء لـ R2، تشغيل بالأجزاء للكل والضيف، فصول، لقطة للسبورة، تسجيل، والحذف بطبقاته
const {chromium,devices}=require('playwright'),ck=require('./cookie.js'),fs=require('fs'),path=require('path'),B='http://127.0.0.1:8799';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=[],ok=(n,c,x)=>{out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));};
const BIG=path.join(__dirname,'vids','big.webm'),R2DIR=path.join(__dirname,'.wrangler','state','v3','r2');
const blobs=()=>{let n=0;const walk=d=>{if(!fs.existsSync(d))return;for(const f of fs.readdirSync(d)){const p=path.join(d,f),s=fs.statSync(p);if(s.isDirectory())walk(p);else if(/blobs/.test(p))n++;}};walk(R2DIR);return n;};
(async()=>{
  const H=ck('host@x.com');let r=await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'محاضرة الدهون',type:'open',comm:'clinical',aud:'all',priv:'public',dur:60})});const id=(await r.json()).id;console.log('room',id);
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});const errs=[];
  const join=async(em,o)=>{const c=await b.newContext(o||{viewport:{width:1440,height:900}});await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();p.on('pageerror',e=>errs.push(em+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|status of 4|av\?/.test(m.text()))errs.push(em+' console: '+m.text().slice(0,160));});
    await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));
    await p.goto(B+'/#nc/r/'+id);await p.waitForSelector('#ncroom',{timeout:20000});await p.evaluate(()=>{const T=ncVidT;Object.defineProperty(window,'NR',{get:ncDebug});Object.defineProperty(window,'NV',{get:T.nv});Object.assign(window,{ncSend:T.send,NCA:T.act,nvSeekAll:T.seekAll,nvAt:T.at,kKv:T.kv,kSheetClose:T.close,nvStudyHtml:(r,k,s)=>T.study(k,s,r==='L')});});await p.waitForTimeout(1200);return {c,p,em};};
  const drift=async(P)=>Promise.all(P.map(x=>x.p.evaluate(()=>{const v=NR.vid,a=NV&&NV.a;if(!v||!a||!a.ready)return null;return +(nvAt(v)-a.time()).toFixed(3);})));
  const mx=a=>a.reduce((m,x)=>x===null?99:Math.max(m,Math.abs(x)),0);
  const h=await join('host@x.com'),m1=await join('mona@x.com',{...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1}),m2=await join('karim@x.com');const P=[h,m1,m2];
  // شاشة الإضافة: الاختيار التاني بقى شغال
  await h.p.evaluate(()=>NCA.nvTg());await sleep(500);
  ok('«ارفع فيديو مؤقت» شغال وفيه «سجّل محاضرة»',await h.p.evaluate(()=>!!document.querySelector('[data-nc=nvFilePick]')&&!!document.querySelector('[data-nc=nvRec]')&&!document.querySelector('.k-vopt.off')));
  await h.p.screenshot({path:'u_d_add.png'});
  // عضو مش مضيف مايقدرش يرفع
  const deny=await m2.p.evaluate(async(id)=>{const r=await fetch('/api/nc/room/'+id+'/vup?up=vtest01&part=0&parts=1&size=16&pid='+NR.me.id,{method:'PUT',body:new Uint8Array(16)});return r.status;},id);ok('العضو مايرفعش',deny===403,deny);
  // ملف مش فيديو: الخادم يرفضه
  const junk=await h.p.evaluate(async(id)=>{const r=await fetch('/api/nc/room/'+id+'/vup?up=vtest02&part=0&parts=1&size=2000&pid='+NR.me.id,{method:'PUT',body:crypto.getRandomValues(new Uint8Array(2000))});return r.status+' '+(await r.json()).error;},id);ok('ملف مش فيديو اترفض',/^400/.test(junk),junk);
  const toobig=await h.p.evaluate(async(id)=>{const r=await fetch('/api/nc/room/'+id+'/vup?up=vtest03&part=0&parts=600&size='+(5*1024**3)+'&pid='+NR.me.id,{method:'PUT',body:new Uint8Array(16)});return r.status+' '+(await r.json()).error;},id);ok('أكبر من 4 جيجا اترفض',/^413/.test(toobig),toobig);
  // الرفع الحقيقي (٤٩ ميجا = ٧ أجزاء) من زرار «اختار ملف»
  const t0=Date.now(),[fc]=await Promise.all([h.p.waitForEvent('filechooser'),h.p.evaluate(()=>NCA.nvFilePick())]);await fc.setFiles(BIG);
  let sawUp=0,upShot=0;for(let i=0;i<120;i++){const s=await h.p.evaluate(()=>{const e=document.querySelector('#ncvup');return e?e.textContent:'';});if(s){sawUp=1;if(!upShot&&/٪/.test(s)&&!/^.*\b0٪/.test(s)){upShot=1;await h.p.screenshot({path:'u_d_uploading.png'});}}if(await h.p.evaluate(()=>NR.vid&&NR.vid.kind==='file'))break;await sleep(250);}
  ok('شريط التقدم ظهر',sawUp);
  ok('الرفع خلص والفيديو اتعرض للكل',(await Promise.all(P.map(x=>x.p.evaluate(()=>NR.vid&&NR.vid.kind==='file'&&NR.mode==='video')))).every(Boolean),(Date.now()-t0)+'ms');
  ok('اسم الفيديو من اسم الملف',await h.p.evaluate(()=>NR.vid.title==='big'));
  ok('ملف واحد في R2',blobs()>=1,blobs());
  await sleep(2500);
  ok('المدة معروفة',await h.p.evaluate(()=>NR.vid.dur>50),await h.p.evaluate(()=>NR.vid.dur));
  // التشغيل والتقديم من R2 بالأجزاء
  await h.p.evaluate(()=>NCA.nvPlay());await sleep(4000);let d=await drift(P);ok('التشغيل من R2: الفرق < 0.3ث',mx(d)<0.3,JSON.stringify(d));
  await h.p.evaluate(()=>{nvSeekAll(40);});await sleep(3500);d=await drift(P);ok('التقديم لـ40 (Range): الفرق < 0.3ث',mx(d)<0.3,JSON.stringify(d)+' t='+(await m2.p.evaluate(()=>NV.a.time().toFixed(1))));
  // Range مباشرة
  const src=await h.p.evaluate(()=>NR.vid.ref);const rg=await fetch(B+'/api/nc/room/'+id+'/'+src,{headers:{cookie:ck('mona@x.com'),range:'bytes=1000-1999'}});const rb=Buffer.from(await rg.arrayBuffer());
  const want=fs.readFileSync(BIG).subarray(1000,2000);ok('Range: 206 والبايتات صح',rg.status===206&&rb.equals(want)&&rg.headers.get('content-range')==='bytes 1000-1999/'+fs.statSync(BIG).size,rg.status+' '+rg.headers.get('content-range')+' '+rg.headers.get('content-type'));
  const nol=await fetch(B+'/api/nc/room/'+id+'/'+src);ok('من غير دخول: ممنوع',nol.status===401,nol.status);
  // الضيف
  await fetch(B+'/api/nc/room/'+id+'/glink',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({on:true})}).then(r=>r.json()).then(async j=>{
    const jr=await fetch(B+'/api/ncg/join',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({r:id,g:j.gk,name:'ضيف'})});const gc=(jr.headers.get('set-cookie')||'').split(';')[0];
    const g1=await fetch(B+'/api/nc/room/'+id+'/'+src,{headers:{cookie:gc,range:'bytes=0-99'}});ok('الضيف بيشغّل الفيديو',g1.status===206,g1.status+' '+gc.slice(0,4));
    const g2=await fetch(B+'/api/nc/room/'+id+'/vup?up=vtest04&part=0&parts=1&size=16',{method:'PUT',headers:{cookie:gc},body:new Uint8Array(16)});ok('الضيف مايرفعش',g2.status===403,g2.status);
  });
  // الفصول
  await h.p.evaluate(()=>{ncSend({t:'vid',op:'chap',at:5,title:'المقدمة'});ncSend({t:'vid',op:'chap',at:30,title:'أنواع الدهون'});ncSend({t:'vid',op:'chap',at:50,title:'الخلاصة'});});await sleep(900);
  ok('الفصول وصلت للكل',(await Promise.all(P.map(x=>x.p.evaluate(()=>document.querySelectorAll('#ncvch .k-vcp').length)))).every(n=>n===3));
  ok('علامات الفصول على الشريط',await m2.p.evaluate(()=>document.querySelectorAll('#ncvtrack .k-vct').length===3));
  ok('الفصل الحالي متعلّم',await m2.p.evaluate(()=>{const o=document.querySelector('#ncvch .k-vcp.on');return o?o.textContent:'';}).then(t=>/أنواع الدهون|الخلاصة/.test(t)),await m2.p.evaluate(()=>{const o=document.querySelector('#ncvch .k-vcp.on');return o?o.textContent:'';}));
  ok('العضو مايشيلش فصل',await m2.p.evaluate(()=>!document.querySelector('#ncvch [data-nc=nvChapDel]')));
  await h.p.evaluate(()=>NCA.nvChapDel(50));await sleep(700);ok('المضيف شال فصل',await m1.p.evaluate(()=>NR.vid.ch.length===2));
  const sumP=await m1.p.evaluate(()=>nvStudyHtml(NR,'sum','all'));ok('الفصول في ملف المذاكرة',/فصول المحاضرة/.test(sumP)&&/أنواع الدهون/.test(sumP));
  // لقطة للسبورة (من عضو)
  await m2.p.evaluate(()=>NCA.nvSnap());await sleep(1200);
  const img=await h.p.evaluate(()=>Object.values(NR.els).filter(e=>e.k==='img').map(e=>e.src.length+'/'+e.w+'x'+Math.round(e.h)));ok('اللقطة وصلت للسبورة عند المضيف',img.length===1,img.join());
  await m1.p.screenshot({path:'u_m_video.png'});await h.p.screenshot({path:'u_d_video.png'});
  // التبديل ليوتيوب بيمسح الملف من R2
  const n0=blobs();await h.p.evaluate(()=>ncSend({t:'vid',op:'load',kind:'yt',ref:'dQw4w9WgXcQ',title:'يوتيوب'}));await sleep(1200);
  const gone=await fetch(B+'/api/nc/room/'+id+'/'+src,{headers:{cookie:H}});ok('بعد التبديل: الملف اتمسح',gone.status===404&&blobs()<n0,gone.status+' blobs '+n0+'→'+blobs());
  // تسجيل كاميرا ٣ ثواني ⇐ اعرضه للكل
  await h.p.evaluate(()=>NCA.nvRec());await sleep(300);await h.p.screenshot({path:'u_d_rec_pick.png'});
  await h.p.evaluate(()=>NCA.nvRecK('cam'));await sleep(3500);ok('شريط «بتسجّل» ظاهر',await h.p.evaluate(()=>!!document.querySelector('#ncvrec')));await h.p.screenshot({path:'u_d_recording.png'});
  await h.p.evaluate(()=>NCA.nvRecEnd());await sleep(1200);ok('التسجيل جاهز: تنزيل ورفع',await h.p.evaluate(()=>!!document.querySelector('.k-sheet[data-k=vrecd] a[download]')&&!!document.querySelector('#ncvrup')));await h.p.screenshot({path:'u_d_recdone.png'});
  await h.p.evaluate(()=>document.querySelector('#ncvrup').click());for(let i=0;i<40;i++){if(await m2.p.evaluate(()=>NR.vid&&NR.vid.kind==='file'))break;await sleep(250);}
  ok('التسجيل اترفع واتعرض للكل',await m2.p.evaluate(()=>NR.vid&&NR.vid.kind==='file'&&/محاضرة/.test(NR.vid.title)),await m2.p.evaluate(()=>NR.vid&&NR.vid.title));
  ok('مدة التسجيل معروفة',await m2.p.evaluate(()=>NR.vid.dur>=2),await m2.p.evaluate(()=>NR.vid.dur));
  // إلغاء رفع في النص
  const [fc2]=await Promise.all([h.p.waitForEvent('filechooser'),h.p.evaluate(()=>NCA.nvFilePick())]);await fc2.setFiles(BIG);for(let i=0;i<40;i++){if(await h.p.evaluate(()=>!!document.querySelector('#ncvup')))break;await sleep(150);}await sleep(400);
  await h.p.evaluate(()=>NCA.nvUpCancel());await sleep(1500);ok('الإلغاء: الشريط اختفى والفيديو القديم فاضل',await h.p.evaluate(()=>!document.querySelector('#ncvup')&&/محاضرة/.test(NR.vid.title)));
  // الكل خرج ⇐ بعد المهلة (٥ ثواني في التجربة) الملف يتمسح
  const src2=await h.p.evaluate(()=>NR.vid.ref),nb=blobs();for(const x of P)await x.c.close();await sleep(9000);
  const g3=await fetch(B+'/api/nc/room/'+id+'/'+src2,{headers:{cookie:H}});ok('بعد خروج الكل والمهلة: اتمسح',g3.status===404&&blobs()<nb,g3.status+' blobs '+nb+'→'+blobs());
  const info=await (await fetch(B+'/api/nc/room/'+id+'/info',{headers:{cookie:H}})).json();ok('الغرفة لسه موجودة',info.ok===true);
  // ملف تاني ⇐ /end يمسحه
  const h2=await join('host@x.com');const [fc3]=await Promise.all([h2.p.waitForEvent('filechooser'),h2.p.evaluate(()=>NCA.nvFilePick())]);await fc3.setFiles(BIG);for(let i=0;i<120;i++){if(await h2.p.evaluate(()=>NR.vid&&NR.vid.kind==='file'))break;await sleep(250);}
  const nb2=blobs();await fetch(B+'/api/nc/room/'+id+'/end',{method:'POST',headers:{cookie:H}});await sleep(1000);ok('/end مسح الملف',blobs()<nb2,nb2+'→'+blobs());
  await h2.c.close();
  // كنس الساعة: ملف قديم من غير غرفة (٢٠ ثانية في التجربة)
  const r2=await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'كنس',type:'open',comm:'clinical',aud:'all',priv:'public',dur:60})});const id2=(await r2.json()).id;
  const h3=await (async()=>{const c=await b.newContext({viewport:{width:1200,height:800}});await c.addCookies(ck('host@x.com').split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:'{"ok":true,"via":"mesh","ice":[]}'}));await p.goto(B+'/#nc/r/'+id2);await p.waitForSelector('#ncroom');await p.waitForTimeout(1000);return {c,p};})();
  const [fc4]=await Promise.all([h3.p.waitForEvent('filechooser'),h3.p.evaluate(()=>ncVidT.act.nvFilePick())]);await fc4.setFiles(BIG);for(let i=0;i<120;i++){if(await h3.p.evaluate(()=>{const r=ncDebug();return r.vid&&r.vid.kind==='file';}))break;await sleep(250);}
  const nb3=blobs();await fetch(B+'/__scheduled?cron=17+*+*+*+*');await sleep(800);ok('الكنس مابيمسحش ملف جديد',blobs()===nb3,nb3+'→'+blobs());
  await sleep(21000);await fetch(B+'/__scheduled?cron=17+*+*+*+*');await sleep(1500);ok('الكنس مسح الملف القديم',blobs()<nb3,nb3+'→'+blobs());
  await h3.c.close();await b.close();
  console.log('\n'+out.filter(x=>/^FAIL/.test(x)).join('\n'));console.log('pass',out.filter(x=>/^PASS/.test(x)).length+'/'+out.length);console.log('errs',JSON.stringify(errs,null,1));
})();
