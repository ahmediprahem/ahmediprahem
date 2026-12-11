// 2.72 اختبار المساعد الذكي على المحاضرة: التقاط صوت الفيديو وتقطيعه WAV، توزيع النص، تخطّي المتفرّغ، اسأل المحاضرة، أدوات المذاكرة، ملف المذاكرة، والمسح
// المحطة مُحاكاة جوه الصفحة (ncTrT.api) — مفيش أي استدعاء لـ Cloudflare أو Groq.
const {chromium,devices}=require('playwright'),ck=require('./cookie.js'),fs=require('fs'),B='http://127.0.0.1:8799';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=[],ok=(n,c,x)=>{const l=(c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:'');out.push(l);console.log(l);};
const MOCK=()=>{window.__calls=[];const F=((p,b)=>{window.__calls.push({p,mode:b.mode,len:b.wav?b.wav.length:0,b});
  if(p==='/v1/ai/nctr'){const s=atob(b.wav),hd=s.slice(0,4)+s.slice(8,12),sr=s.charCodeAt(24)|(s.charCodeAt(25)<<8)|(s.charCodeAt(26)<<16),sec=(s.length-44)/32000,k=window.__calls.filter(c=>c.p===p).length;
    if(hd!=='RIFFWAVE'||sr!==16000)return Promise.reject(Object.assign(new Error('wav'),{code:'wav'}));
    return Promise.resolve({ok:true,by:'cf',sec,segs:[{s:0.5,e:sec/2,x:'المقطع '+k+' أوله: المحاضر بيتكلم عن البروتين بعد التمرين وأهمية توزيعه على اليوم'},{s:sec/2,e:sec-0.2,x:'المقطع '+k+' آخره: الجرعة اللي اتقالت ١.٦ جرام لكل كيلو من وزن الجسم في اليوم'}]});}
  if(b.mode==='ncask')return Promise.resolve({ok:true,answer:'قال إن الجرعة ١.٦ جرام لكل كيلو.',inText:true,quote:'الجرعة اللي اتقالت ١.٦ جرام لكل كيلو',beyond:'',conf:'hi',p:0});
  if(b.mode==='nclec')return Promise.resolve({ok:true,summary:[{h:'ليه البروتين بعد التمرين',pts:['المحاضر وضّح إن العضلات بتحتاج بروتين بعد التمرين علشان تبني نفسها (Muscle protein synthesis).','توزيع البروتين على وجبات اليوم أحسن من أكله مرة واحدة.']},{h:'الجرعة اليومية',pts:['الجرعة اللي اتقالت ١.٦ جرام لكل كيلو من وزن الجسم في اليوم.','الجرعة بتتقسم على ٣ أو ٤ وجبات.']}],mind:{c:'البروتين والتمرين',b:[{l:'التوقيت',k:['بعد التمرين','على مدار اليوم']},{l:'الجرعة',k:['١.٦ جم لكل كجم','على ٣–٤ وجبات']},{l:'الهدف',k:['بناء العضلات','الاستشفاء']},{l:'المصادر',k:['بيض','فراخ','بقوليات']}]},outline:[{t:0,title:'البروتين بعد التمرين'},{t:60,title:'الجرعة اليومية'}],terms:[{t:'تخليق البروتين',d:'بناء بروتين العضلات بعد المجهود'}],nums:[{n:'1.6 جم/كجم',what:'بروتين يومي',t:61}],quiz:[{q:'كام الجرعة اللي اتقالت؟',opts:['0.8','1.2','1.6','3'],a:2,why:'اتقالت عند الدقيقة الأولى'}]});
  return Promise.reject(new Error('?'));});F.dm=o=>window.__dm?window.__dm(o):Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'}));ncTrT.api(F);};
(async()=>{
  const H=ck('host@x.com');let r=await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'محاضرة البروتين',type:'open',comm:'clinical',aud:'all',priv:'public',dur:60})});const id=(await r.json()).id;
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});const errs=[];
  const join=async(em,o)=>{const c=await b.newContext(o||{viewport:{width:1440,height:900}});await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();p.on('pageerror',e=>errs.push(em+': '+e.message));
    await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));
    await p.route('**/nc/test/clip.webm',rt=>{const buf=fs.readFileSync(__dirname+'/public/nc/test/clip.webm'),rg=/bytes=(\d+)-(\d*)/.exec(rt.request().headers()['range']||'');if(!rg)return rt.fulfill({status:200,headers:{'content-type':'video/webm','accept-ranges':'bytes'},body:buf});const a=+rg[1],e=rg[2]?Math.min(+rg[2],buf.length-1):buf.length-1;rt.fulfill({status:206,headers:{'content-type':'video/webm','accept-ranges':'bytes','content-range':'bytes '+a+'-'+e+'/'+buf.length},body:buf.subarray(a,e+1)});});
    await p.goto(B+'/#nc/r/'+id);await p.waitForSelector('#ncroom',{timeout:20000});
    await p.evaluate(()=>{const T=ncVidT;Object.defineProperty(window,'NR',{get:ncDebug});Object.defineProperty(window,'NV',{get:T.nv});Object.defineProperty(window,'NT',{get:ncTrT.nt});Object.assign(window,{ncSend:T.send,NCA:T.act,nvSeekAll:T.seekAll});});
    await p.evaluate(MOCK);return {c,p};};
  const h=await join('host@x.com'),m=await join('mona@x.com',{...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:2});
  await h.p.evaluate(()=>{ncSend({t:'vid',op:'load',kind:'file',ref:'/nc/test/clip.webm',title:'محاضرة البروتين (تجربة)'});});await sleep(3000);
  ok('العضو مابيشوفش زرار «فرّغ» قبل ما يبقى فيه نص',await m.p.evaluate(()=>!document.querySelector('[data-nc=ntOpen]')));
  ok('المضيف بيشوف «فرّغ المحاضرة»',await h.p.evaluate(()=>/فرّغ المحاضرة/.test((document.querySelector('[data-nc=ntOpen]')||{}).textContent||'')));
  // الموافقة ثم البدء
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);await h.p.screenshot({path:'tr_d_start.png'});
  await h.p.evaluate(()=>NCA.ntOn());await sleep(300);ok('شاشة الموافقة قبل أول تفريغ',await h.p.evaluate(()=>!!document.querySelector('.k-sheet[data-k=vtrok] #nctrok')&&/من حقك/.test(document.querySelector('.k-sheet').textContent)));
  await h.p.screenshot({path:'tr_d_consent.png'});
  await h.p.evaluate(()=>document.querySelector('#nctrok').click());await sleep(300);ok('بدأ الالتقاط',await h.p.evaluate(()=>!!NT));
  ok('الكل عرف إن التفريغ شغال',await m.p.evaluate(()=>NR.vtr&&NR.vtr.on===1));
  // ١٢ ثانية تشغيل ثم إيقاف ⇐ مقطع واحد يتبعت
  await h.p.evaluate(()=>NCA.nvPlay());await sleep(12500);await h.p.evaluate(()=>NCA.nvPause());await sleep(2500);
  let c=await h.p.evaluate(()=>__calls.filter(x=>x.p==='/v1/ai/nctr').map(x=>x.len));ok('الإيقاف بيبعت المقطع (WAV ١٦ك سليم وأقل من ١٫٤ مليون حرف)',c.length===1&&c[0]>200000&&c[0]<1400000,JSON.stringify(c));
  let S=await m.p.evaluate(()=>NR.vtr&&NR.vtr.segs);ok('النص وصل للعضو بوقته',S&&S.length===2&&S[0].t>=0&&S[0].t<1.5&&S[1].t>4&&S[1].t<8,JSON.stringify(S&&S.map(s=>[s.t,s.e])));
  // تقديم لـ ٦٠ وتشغيل ٨ ثواني
  await h.p.evaluate(()=>{nvSeekAll(60);NCA.nvPlay();});await sleep(8500);await h.p.evaluate(()=>NCA.nvPause());await sleep(2500);
  S=await m.p.evaluate(()=>NR.vtr.segs);ok('بعد التقديم: المقطع التاني بوقت الفيديو (حوالين ٦٠)',S.length===4&&S[2].t>=59&&S[2].t<62,JSON.stringify(S.map(s=>s.t)));
  // الرجوع لجزء متفرّغ: مفيش طلب جديد
  await h.p.evaluate(()=>{nvSeekAll(2);NCA.nvPlay();});await sleep(5000);await h.p.evaluate(()=>NCA.nvPause());await sleep(1500);
  c=await h.p.evaluate(()=>__calls.filter(x=>x.p==='/v1/ai/nctr').length);ok('الجزء اللي اتفرّغ قبل كده بيتخطّى',c===2,c);
  // العضو مايضيفش نص
  await m.p.evaluate(()=>ncSend({t:'vtr',op:'add',vid:NR.vid.id,segs:[{t:5,e:6,x:'دخيل'}]}));await sleep(700);ok('العضو مايقدرش يضيف نص',await h.p.evaluate(()=>NR.vtr.segs.length===4));
  // لوحة النص عند العضو + اسأل المحاضرة
  await m.p.evaluate(()=>NCA.ntOpen());await sleep(400);ok('العضو شايف النص (٤ أسطر) وخانة السؤال',await m.p.evaluate(()=>document.querySelectorAll('.k-sheet[data-k=vtr] .k-trl.tr li').length===4&&!!document.querySelector('#nctrq')));
  await m.p.fill('#nctrq','قال كام جرام بروتين؟');await m.p.evaluate(()=>document.querySelector('[data-nc=ntAsk]').click());await sleep(600);
  const ask=await m.p.evaluate(()=>{const c=__calls.find(x=>x.mode==='ncask');return c&&{t:c.b.text,bk:c.b.book};});ok('السؤال راح بمقتطفات من النص بأوقاتها',ask&&/\[00:/.test(ask.t)&&/الجرعة/.test(ask.t)&&/^محاضرة: /.test(ask.bk),ask&&ask.t.slice(0,80));
  ok('الإجابة ظهرت مع الاقتباس وزرار الوقت',await m.p.evaluate(()=>{const a=document.querySelector('.k-tra');return !!a&&/١\.٦/.test(a.textContent)&&!!a.querySelector('[data-nc=nvGo]');}));
  await m.p.screenshot({path:'tr_m_ask.png'});
  await m.p.evaluate(()=>NCA.ntShare());await sleep(700);ok('«شاركها في الشات» وصلت للمضيف',await h.p.evaluate(()=>NR.chat.some(x=>x.ai&&/١\.٦/.test(x.text))));
  // أدوات المذاكرة من المضيف ⇐ للكل
  await h.p.evaluate(()=>{NCA.ntOpen();});await sleep(300);await h.p.evaluate(()=>document.querySelector('[data-nc=ntLec]').click());await sleep(1200);
  const L=await h.p.evaluate(()=>{const c=__calls.find(x=>x.mode==='nclec');return c&&{n:c.b.tr.length,tmax:c.b.tmax,first:c.b.tr.split('\n')[0]};});ok('nclec اتبعت بالنص بأوقاته ومدته',L&&L.n>=200&&L.tmax>60&&/^\[00:00\]/.test(L.first),JSON.stringify(L));
  ok('أدوات المذاكرة وصلت للعضو',await m.p.evaluate(()=>NR.vlec&&NR.vlec.res.quiz.length===1&&NR.vlec.res.nums[0].n==='1.6 جم/كجم'));
  await m.p.evaluate(()=>NCA.ntOpen());await sleep(400);ok('اللوحة فيها الفهرس والمصطلحات والأرقام بتنبيه والكويز',await m.p.evaluate(()=>{const t=document.querySelector('.k-sheet[data-k=vtr]').textContent;return /فهرس المحاضرة/.test(t)&&/تخليق البروتين/.test(t)&&/من كلام المحاضر، راجعه/.test(t)&&/كويز/.test(t);}));
  await m.p.screenshot({path:'tr_m_tools.png'});await h.p.screenshot({path:'tr_d_tools.png'});
  // ملف المذاكرة
  const pf=await m.p.evaluate(()=>ncVidT.study('full','all')),ps=await m.p.evaluate(()=>ncVidT.study('sum','all'));
  ok('PDF كامل: النص كله + الأدوات + «من كلام المحاضر، راجعه»',/نص المحاضرة/.test(pf)&&/المقطع 2 آخره/.test(pf)&&/من كلام المحاضر، راجعه/.test(pf)&&/الإجابة: 1\.6/.test(pf));
  ok('PDF ملخص: الأدوات من غير النص الكامل',/فهرس المحاضرة/.test(ps)&&!/<h2>نص المحاضرة/.test(ps));
  ok('اللوحة فيها الملخص الشامل والمخطط الذهني',await m.p.evaluate(()=>{const t=document.querySelector('.k-sheet[data-k=vtr]').textContent;return /ملخص المحاضرة/.test(t)&&/المخطط الذهني/.test(t)&&document.querySelectorAll('.k-mindv .br').length===4;}));
  ok('الملخص في أول ملف المذاكرة قبل العلامات',(()=>{const a=pf.indexOf('<h2>ملخص المحاضرة'),b=pf.indexOf('k-mind'),c=pf.indexOf('<h2>كل العلامات');return a>0&&b>a&&c>b;})());
  // تنزيل PDF حقيقي (مش نافذة طباعة)
  let printed=0;await h.p.exposeFunction('__pr',()=>{printed++;});await h.p.evaluate(()=>{window.print=()=>window.__pr();});
  await h.p.evaluate(()=>NCA.nvStudy());await sleep(300);await h.p.evaluate(()=>document.querySelector('.k-sheet[data-k=study] [data-kind=full]').click());
  const [dl]=await Promise.all([h.p.waitForEvent('download',{timeout:30000}),h.p.evaluate(()=>NCA.nvPdf())]);const fp=__dirname+'/tr_study.pdf';await dl.saveAs(fp);const buf=fs.readFileSync(fp);
  ok('اتنزّل ملف PDF على طول من غير نافذة الطباعة',buf.slice(0,5).toString()==='%PDF-'&&/\.pdf$/.test(dl.suggestedFilename())&&printed===0,dl.suggestedFilename()+' '+Math.round(buf.length/1024)+'KB');
  const info=require('child_process').execSync('pdfinfo "'+fp+'"').toString();const np=+(/Pages:\s+(\d+)/.exec(info)||[])[1];ok('الملف سليم ويتقري (pdfinfo)',np>=2&&/A4|595 x 842/.test(info),np+' صفحة');
  require('child_process').execSync('pdftoppm -r 60 -png "'+fp+'" "'+__dirname+'/tr_pg"');
  // من الموبايل كمان
  const [dl2]=await Promise.all([m.p.waitForEvent('download',{timeout:30000}),m.p.evaluate(()=>ncTrT.pdf('sum','all'))]);const b2=fs.readFileSync(await dl2.path());ok('ملخص PDF من الموبايل',b2.slice(0,5).toString()==='%PDF-',Math.round(b2.length/1024)+'KB');
  // واحد دخل متأخر
  const late=await join('salma@x.com');await sleep(1500);ok('اللي دخل متأخر عنده النص والأدوات',await late.p.evaluate(()=>NR.vtr&&NR.vtr.segs.length===4&&!!NR.vlec));
  // الإيقاف من المضيف
  await h.p.evaluate(()=>NCA.ntOff());await sleep(500);ok('«وقّف» قفل الالتقاط',await h.p.evaluate(()=>!NT)&&await m.p.evaluate(()=>NR.vtr.on===0));
  // التبديل ليوتيوب بيمسح النص
  await h.p.evaluate(()=>NCA.ntOn());await sleep(300);await h.p.evaluate(()=>ncSend({t:'vid',op:'load',kind:'yt',ref:'dQw4w9WgXcQ',title:'يوتيوب'}));await sleep(1200);
  ok('فيديو جديد: النص والأدوات اتمسحوا عند الكل والالتقاط وقف',await m.p.evaluate(()=>!NR.vtr&&!NR.vlec)&&await h.p.evaluate(()=>!NT&&!NR.vtr));
  // 2.77 يوتيوب: صوت التبويب (getDisplayMedia مُحاكى) والوقت من مشغّل يوتيوب (مُحاكى — يوتيوب الحقيقي مابيشتغلش هنا)
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);ok('يوتيوب على الكمبيوتر: زرار التفريغ وشرح مشاركة التبويب',await h.p.evaluate(()=>/تشارك التبويب ده/.test(document.querySelector('.k-sheet[data-k=vtr]').textContent)));
  ok('يوتيوب على الموبايل: مافيش التقاط',await m.p.evaluate(()=>!ncTrT.nt()&&!/تشارك التبويب ده/.test(document.body.textContent)));
  await h.p.evaluate(()=>{const a=NV.a;let pl=0,base=40,t0=0;const now=()=>performance.now()/1000;a.p={playVideo(){if(!pl){pl=1;t0=now();}},pauseVideo(){if(pl){base+=now()-t0;pl=0;}},seekTo(t){base=t;t0=now();},getCurrentTime(){return pl?base+now()-t0:base},getPlaybackRate(){return 1},setPlaybackRate(){},setVolume(){},getDuration(){return 600}};a.ready=1;a.playing=()=>!!pl;window.__yt={play:()=>a.p.playVideo(),pause:()=>a.p.pauseVideo()};
    window.__dm=o=>{window.__dmo=o;const ac=new AudioContext(),os=ac.createOscillator(),d=ac.createMediaStreamDestination();os.frequency.value=300;os.connect(d);os.start();return Promise.resolve(d.stream);};
    localStorage.removeItem('nc.trok');window.__calls=[];});
  await h.p.evaluate(()=>NCA.ntOn());await sleep(300);ok('موافقة يوتيوب فيها شرح مشاركة التبويب',await h.p.evaluate(()=>/صوت <b>التبويب ده<\/b>|صوت التبويب ده/.test(document.querySelector('.k-sheet[data-k=vtrok]').innerHTML)));
  await h.p.evaluate(()=>document.querySelector('#nctrok').click());await sleep(500);
  ok('طلبنا صوت التبويب ده من غير صوت النظام',await h.p.evaluate(()=>window.__dmo&&window.__dmo.preferCurrentTab===true&&window.__dmo.systemAudio==='exclude'&&!!NT&&!!NT.ds));
  await h.p.evaluate(()=>NCA.nvPlay());await sleep(31000);await h.p.evaluate(()=>NCA.nvPause());await sleep(2500);
  const yc=await h.p.evaluate(()=>window.__calls.filter(c=>c.p==='/v1/ai/nctr').length),ys=await m.p.evaluate(()=>(NR.vtr&&NR.vtr.segs||[]).map(s=>s.t));
  ok('يوتيوب: اتبعت مقطع واتوزّع النص بوقت المشغّل',yc>=1&&ys.length>=1&&ys[0]>=0&&ys[0]<35,yc+' '+JSON.stringify(ys));
  await h.p.evaluate(()=>NCA.ntOff());await sleep(800);ok('يوتيوب: «وقّف» قفل مشاركة الصوت',await h.p.evaluate(()=>!NT));
  // قفل الغرفة: النسخة اللي عند العضو تفضل لملف المذاكرة
  await h.p.evaluate(()=>{ncSend({t:'vid',op:'load',kind:'file',ref:'/nc/test/clip.webm',title:'تاني'});});await sleep(2000);
  await h.p.evaluate(()=>ncSend({t:'vtr',op:'add',vid:NR.vid.id,segs:[{t:3,e:5,x:'جملة قبل القفل'}]}));await sleep(700);
  await fetch(B+'/api/nc/room/'+id+'/end',{method:'POST',headers:{cookie:H}});await sleep(1500);
  const endP=await m.p.evaluate(()=>ncVidT.study('full','all',1));ok('بعد القفل: النص لسه في ملف المذاكرة على الجهاز',/جملة قبل القفل/.test(endP));
  const re=await (await fetch(B+'/api/nc/room/'+id+'/info',{headers:{cookie:H}})).json();ok('الغرفة اتقفلت',!!re);
  ok('مفيش أخطاء في الصفحات',errs.length===0,JSON.stringify(errs));
  await b.close();
  console.log('\n'+out.filter(x=>/^FAIL/.test(x)).join('\n'));console.log('pass',out.filter(x=>/^PASS/.test(x)).length+'/'+out.length);
})();
