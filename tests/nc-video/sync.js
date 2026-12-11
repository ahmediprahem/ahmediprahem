// 2.70 اختبار الفيديو المشترك: ٣ متصفحات + واحد متأخر + انقطاع النت، والعلامات و«مش فاهم» والأسئلة وملف المذاكرة
const {chromium,devices}=require('playwright'),ck=require('./cookie.js'),B='http://127.0.0.1:8799';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=[],ok=(n,c,x)=>{out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));};
(async()=>{
  const H=ck('host@x.com');let r=await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'محاضرة البروتين',type:'open',comm:'clinical',aud:'all',priv:'public',dur:60})});const room=await r.json();const id=room.id;console.log('room',id);
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});const errs=[];
  const join=async(em,o)=>{const c=await b.newContext(o||{viewport:{width:1440,height:900}});await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();p.on('pageerror',e=>errs.push(em+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|status of 4|av\?/.test(m.text()))errs.push(em+' console: '+m.text().slice(0,160));});
    await p.route('**/nc/test/clip.webm',rt=>{const buf=require('fs').readFileSync(__dirname+'/public/nc/test/clip.webm'),rg=/bytes=(\d+)-(\d*)/.exec(rt.request().headers()['range']||'');if(!rg)return rt.fulfill({status:200,headers:{'content-type':'video/webm','accept-ranges':'bytes'},body:buf});const a=+rg[1],e=rg[2]?Math.min(+rg[2],buf.length-1):buf.length-1;rt.fulfill({status:206,headers:{'content-type':'video/webm','accept-ranges':'bytes','content-range':'bytes '+a+'-'+e+'/'+buf.length},body:buf.subarray(a,e+1)});});await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));
    await p.goto(B+'/#nc/r/'+id);await p.waitForSelector('#ncroom',{timeout:20000});await p.evaluate(()=>{const T=ncVidT;Object.defineProperty(window,'NR',{get:ncDebug});Object.defineProperty(window,'NV',{get:T.nv});Object.assign(window,{ncSend:T.send,NCA:T.act,nvSeekAll:T.seekAll,nvAt:T.at,kKv:T.kv,kSheetClose:T.close,nvStudyHtml:(r,k,s)=>T.study(k,s,r==='L')});});await p.waitForTimeout(1200);return {c,p,em};};
  const drift=async(P)=>Promise.all(P.map(x=>x.p.evaluate(()=>{const v=NR.vid,a=NV&&NV.a;if(!v||!a||!a.ready)return null;return +(nvAt(v)-a.time()).toFixed(3);})));
  const mx=a=>a.reduce((m,x)=>x===null?99:Math.max(m,Math.abs(x)),0);
  const h=await join('host@x.com'),m1=await join('mona@x.com',{...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1}),m2=await join('karim@x.com');const P=[h,m1,m2];
  await h.p.evaluate(()=>NCA.nvTg());await sleep(600);await h.p.screenshot({path:'v_d_empty.png'});await m1.p.screenshot({path:'v_m_empty.png'});await h.p.evaluate(()=>NCA.nvAdd());await sleep(300);await h.p.screenshot({path:'v_d_add.png'});await h.p.evaluate(()=>kSheetClose());
  await h.p.evaluate(()=>ncSend({t:'vid',op:'load',kind:'file',ref:'/nc/test/clip.webm',title:'محاضرة البروتين (تجربة)'}));await sleep(3000);
  ok('الكل اتحول لوضع الفيديو',(await Promise.all(P.map(x=>x.p.evaluate(()=>NR.mode)))).every(m=>m==='video'));
  ok('المدة اتسجلت',await h.p.evaluate(()=>NR.vid.dur>100),await h.p.evaluate(()=>NR.vid.dur));
  await h.p.evaluate(()=>NCA.nvPlay());await sleep(4000);let d=await drift(P);ok('التشغيل: الفرق < 0.3ث',mx(d)<0.3,JSON.stringify(d));
  await h.p.evaluate(()=>NCA.nvPause());await sleep(1500);d=await drift(P);ok('الإيقاف: الفرق < 0.3ث والكل واقف',mx(d)<0.3&&(await Promise.all(P.map(x=>x.p.evaluate(()=>!NV.a.playing())))).every(Boolean),JSON.stringify(d));
  await h.p.evaluate(()=>{nvSeekAll(60);NCA.nvPlay();});await sleep(3000);d=await drift(P);ok('التقديم لـ60 والتشغيل: الفرق < 0.3ث',mx(d)<0.3,JSON.stringify(d)+' t='+(await m2.p.evaluate(()=>NV.a.time().toFixed(1))));
  // واحد متأخر
  const t0=Date.now(),late=await join('salma@x.com');let lt=null;for(let i=0;i<40;i++){const x=await drift([late]);if(x[0]!==null&&Math.abs(x[0])<0.3){lt=Date.now()-t0;break;}await sleep(250);}
  ok('اللي دخل متأخر لحق (من فتح الصفحة)',lt!==null&&lt<8000,lt+'ms');
  // انقطاع النت عند واحد والمضيف بيقدّم
  await m2.c.setOffline(true);await sleep(1000);await h.p.evaluate(()=>nvSeekAll(20));await sleep(3000);await m2.c.setOffline(false);const t1=Date.now();let rt=null;
  for(let i=0;i<80;i++){const x=await drift([m2]);const st=await m2.p.evaluate(()=>NR.ws&&NR.ws.readyState);if(st===1&&x[0]!==null&&Math.abs(x[0])<0.3&&await m2.p.evaluate(()=>Math.abs(NV.a.time()-nvAt(NR.vid))<0.3&&NR.vid.pos<40)){rt=Date.now()-t1;break;}await sleep(250);}
  ok('رجوع النت: لحق لوحده',rt!==null,rt+'ms');
  // استنى عندي سؤال
  await m1.p.evaluate(()=>NCA.nvHold());await sleep(1200);
  ok('«استنى عندي سؤال» وقف للكل',(await Promise.all(P.map(x=>x.p.evaluate(()=>!NR.vid.playing&&!NV.a.playing())))).every(Boolean));
  ok('شريط «عنده سؤال» ظاهر عند المضيف بزرار كمّل',await h.p.evaluate(()=>!document.querySelector('#ncvov').hidden&&!!document.querySelector('#ncvov [data-nc=nvPlay]')));
  await h.p.screenshot({path:'v_d_hold.png'});
  await h.p.evaluate(()=>NCA.nvPlay());await sleep(800);await m1.p.evaluate(()=>NCA.nvHold());await sleep(800);
  ok('الحد: مرة كل 20 ثانية',await h.p.evaluate(()=>NR.vid.playing===1));
  // العلامات و«مش فاهم»
  await m1.p.evaluate(()=>NCA.nvMark('imp'));await m2.p.evaluate(()=>NCA.nvMark('lost'));await sleep(300);await m1.p.evaluate(()=>NCA.nvMark('lost'));await sleep(1200);
  ok('العلامات وصلت للمضيف على الشريط',await h.p.evaluate(()=>document.querySelectorAll('#ncvbar .k-vdot').length),await h.p.evaluate(()=>document.querySelectorAll('#ncvbar .k-vdot').length));
  ok('تنبيه «مش فاهمين» وصل للمضيف',await h.p.evaluate(()=>/مش فاهمين/.test(document.querySelector('#nc .ntoasts')?document.querySelector('#nc .ntoasts').textContent:'')));
  ok('التنبيه ماوصلش للأعضاء',!(await m2.p.evaluate(()=>/مش فاهمين الجزء/.test(document.querySelector('#nc .ntoasts')?document.querySelector('#nc .ntoasts').textContent:''))));
  // الشات بالوقت
  await m2.p.evaluate(()=>ncSend({t:'chat',text:'يعني الليوسين أهم حاجة؟'}));await sleep(800);
  ok('رسالة الشات اتحفظ معاها وقتها',await h.p.evaluate(()=>{const c=NR.chat[NR.chat.length-1];return c.ref&&c.ref.vt>0;}));
  // سؤال سريع
  await h.p.evaluate(()=>ncSend({t:'poll',op:'new',q:'أنهي مصدر أعلى في الليوسين؟',opts:['الشرش','الصويا','العدس']}));await sleep(1000);
  ok('السؤال وقّف الفيديو',await m1.p.evaluate(()=>!NR.vid.playing));
  await m1.p.screenshot({path:'v_m_poll.png'});await m2.p.screenshot({path:'v_d_poll_m.png'});
  await m1.p.evaluate(()=>NCA.nvVote(0));await m2.p.evaluate(()=>NCA.nvVote(0));await m2.p.evaluate(()=>NCA.nvVote(1));await sleep(1000);
  const pc=await h.p.evaluate(()=>{const p=NR.polls[NR.polls.length-1];return p.n+':'+p.c.join(',');});ok('صوت واحد لكل شخص',pc==='2:1,1,0',pc);
  await h.p.screenshot({path:'v_d_poll.png'});
  await h.p.evaluate(()=>NCA.nvPollClose());await sleep(500);
  // ملف المذاكرة
  const sum=await m1.p.evaluate(()=>nvStudyHtml(NR,'sum','all')),full=await h.p.evaluate(()=>nvStudyHtml(NR,'full','all')),mine=await m1.p.evaluate(()=>nvStudyHtml(NR,'full','me'));
  ok('الملخص فيه المهم والمراجعة والأسئلة',/أهم النقط/.test(sum)&&/محتاجة مراجعة/.test(sum)&&/الليوسين/.test(sum)&&/الأسئلة السريعة/.test(sum));
  ok('الكامل فيه كل العلامات والشات',/كل العلامات بالترتيب \(٣\)/.test(full)&&/الشات/.test(full),(full.match(/كل العلامات بالترتيب \([^)]*\)/)||[])[0]);
  ok('«ملاحظاتي» فيه علامات منى بس',/كل العلامات بالترتيب \(٢\)/.test(mine),(mine.match(/كل العلامات بالترتيب \([^)]*\)/)||[])[0]);
  for(const [kd,fn] of [['sum','study_sum.pdf'],['full','study_full.pdf']]){await h.p.evaluate((kd)=>{window.print=()=>{};ncVidT.print(nvStudyHtml(NR,kd,'all'));},kd);await h.p.waitForTimeout(200);await h.p.emulateMedia({media:'print'});await h.p.pdf({path:fn,format:'A4',printBackground:true});await h.p.emulateMedia({media:'screen'});await h.p.evaluate(()=>dispatchEvent(new Event('afterprint')));}
  await m1.p.evaluate(()=>NCA.nvStudy());await sleep(400);await m1.p.screenshot({path:'v_m_study.png'});await m1.p.evaluate(()=>kSheetClose());
  await m1.p.screenshot({path:'v_m_video.png'});await h.p.screenshot({path:'v_d_video.png'});
  // الملاحظات: العلامات بالوقت
  await m1.p.evaluate(()=>kKv('notes'));await sleep(500);await m1.p.screenshot({path:'v_m_notes.png'});
  ok('تاب الملاحظات فيه العلامات بالوقت',await m1.p.evaluate(()=>/مهم • /.test(document.querySelector('#ncsb').textContent)));
  await m1.p.evaluate(()=>kKv('book'));await sleep(500);
  ok('تاب الفيديو على الموبايل',await m1.p.evaluate(()=>document.querySelector('#nckbook .l').textContent==='الفيديو'&&NR.mode==='video'));
  // نهاية الجلسة: زرار ملف المذاكرة
  await fetch(B+'/api/nc/room/'+id+'/end',{method:'POST',headers:{cookie:H}});await sleep(1500);
  ok('بعد النهاية: زرار ملف المذاكرة',await m2.p.evaluate(()=>!!document.querySelector('.k-end [data-nc=nvStudy]')));
  const endH=await m2.p.evaluate(()=>{NCA.nvStudy();return !!document.querySelector('.k-sheet[data-k=study]')&&nvStudyHtml('L','sum','all').length;});ok('ملف المذاكرة بيتعمل بعد النهاية',endH>500,endH);
  await m2.p.screenshot({path:'v_d_end.png'});
  await b.close();
  // التشغيل التلقائي ممنوع: طبقة «اضغط علشان تنضم»
  console.log(out.join('\n'));console.log('errs',JSON.stringify(errs,null,1));
})();
