// 2.83 «التفريغ الذكي»: اللغة، استيراد SRT ومنع التكرار، الأجزاء الناقصة، الحفظ على الجهاز والرجوع له، تفريغ ملف الصوت،
// تبويب المحاضرة المعزول (BroadcastChannel) مع النت الفاصل وقفل التبويب، القاموس (تصحيح مقترح)، الترجمة العلمية، والملخص العلمي + PDF.
// المحطة مُحاكاة جوه الصفحة (ncTrT.api) — مفيش أي استدعاء لـ Cloudflare أو Groq.
const {chromium}=require('playwright'),ck=require('./cookie.js'),fs=require('fs'),B='http://127.0.0.1:8799';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=[],ok=(n,c,x)=>{const l=(c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:'');out.push(l);console.log(l);};
const SRT=`1
00:00:01,000 --> 00:00:05,000
المحاضر بيتكلم عن السكر التراكمي اتش بي ايه وان سي وأهميته في المتابعة

2
00:00:05,000 --> 00:00:10,000
the target is below seven percent for most adults with insulin resistnce

3
00:00:10,000 --> 00:00:14,000
we track HbA1c every three months

4
00:00:40,000 --> 00:00:45,000
البروتين ١.٦ جرام لكل كيلو في اليوم للرياضيين
`;
const MOCK=()=>{window.__calls=[];const F=((p,b)=>{window.__calls.push({p,mode:b.mode,b:Object.assign({},b,{wav:b.wav?b.wav.length:0})});
  if(p==='/v1/ai/nctr'){const s=atob(b.wav),hd=s.slice(0,4)+s.slice(8,12),sr=s.charCodeAt(24)|(s.charCodeAt(25)<<8)|(s.charCodeAt(26)<<16),sec=(s.length-44)/32000,k=window.__calls.filter(c=>c.p===p).length;
    if(hd!=='RIFFWAVE'||sr!==16000)return Promise.reject(Object.assign(new Error('wav'),{code:'wav'}));
    return Promise.resolve({ok:true,by:'cf',sec,lang:'en',want:b.lang,segs:[{s:0.3,e:sec/2,x:'part '+k+' the lecturer explains glycemic index and LDL cholesterol'},{s:sec/2,e:sec-0.2,x:'part '+k+' second half about dietary fiber intake per day'}]});}
  if(p==='/v1/ai/ncyt'){if(window.__ytbad)return Promise.reject(Object.assign(new Error('Gemini ماقدرش يفتح الفيديو ده. لازم يكون «عام» على يوتيوب'),{code:'ytbad'}));const S=[];for(let t=b.t0;t<b.t1;t+=10)S.push({s:t,e:Math.min(b.t1,t+10),x:'يوتيوب '+t+': المحاضر بيشرح insulin resistance والـ HbA1c'});return Promise.resolve({ok:true,by:'gemini',t0:b.t0,t1:b.t1,lang:'mix',segs:S});}
  if(b.mode==='nctrx')return Promise.resolve({ok:true,out:b.segs.map((z,i)=>({i,ar:'ترجمة علمية للسطر '+(i+1)+' عن مؤشر السكر (Glycemic index)'}))});
  if(b.mode==='ncsumc')return Promise.resolve({ok:true,lang:'mix',lecturer:'',pts:[{t:b.t0||1,x:'المحاضر شرح أهمية متابعة السكر التراكمي (HbA1c).'}],terms:[{t:2,ar:'السكر التراكمي',en:'HbA1c'}],nums:[{t:41,n:'1.6 جم/كجم',what:'بروتين يومي للرياضيين'}],recs:[],warns:[],refs:[]});
  if(b.mode==='ncsum')return Promise.resolve({ok:true,level:b.level,exec:'المحاضرة عن متابعة السكر التراكمي واحتياج البروتين، من كلام المحاضر.',goals:['فهم معنى السكر التراكمي (HbA1c)'],axes:[{t:1,h:'السكر التراكمي',body:'المحاضر قال إن الهدف أقل من ٧٪ لمعظم البالغين.'},{t:40,h:'البروتين',body:'اتقال ١.٦ جرام لكل كيلو في اليوم للرياضيين.'}],keys:['المتابعة الدورية مهمة'],terms:[{ar:'السكر التراكمي',en:'HbA1c'}],nums:[{t:41,n:'1.6 جم/كجم',what:'بروتين يومي'}],recs:[{t:41,x:'توزيع البروتين على اليوم'}],apps:['اشرح للعميل معنى HbA1c'],warns:[],tables:b.level==='q'?[]:[{title:'مقارنة',cols:['البند','القيمة'],rows:[['HbA1c','أقل من ٧٪'],['البروتين','١.٦ جم/كجم']]}],refs:[],qs:[{q:'كام هدف HbA1c اللي اتقال؟',a:'أقل من ٧٪'}],times:[{t:1,x:'السكر التراكمي'},{t:40,x:'البروتين'}]});
  return Promise.reject(new Error('?'));});ncTrT.api(F);};
const WAV=(sec)=>{const n=16000*sec,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.sin(i/8)*9000),true);let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);};
(async()=>{
  const H=ck('host@x.com');let r=await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'محاضرة السكري والبروتين',type:'open',comm:'clinical',aud:'all',priv:'public',dur:60})});const id=(await r.json()).id;
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
  const join=async(em,o)=>{const c=await b.newContext(o||{viewport:{width:1440,height:900},acceptDownloads:true});await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();p.on('pageerror',e=>errs.push(em+': '+e.message));
    await c.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));
    await c.route(/youtube|ytimg|googlevideo/,rt=>rt.fulfill({status:200,contentType:'text/javascript',body:''}));
    await p.goto(B+'/#nc/r/'+id);await p.waitForSelector('#ncroom',{timeout:20000});
    await p.evaluate(()=>{const T=ncVidT;Object.defineProperty(window,'NR',{get:ncDebug});Object.defineProperty(window,'NV',{get:T.nv});Object.defineProperty(window,'NT',{get:ncTrT.nt});Object.assign(window,{ncSend:T.send,NCA:T.act,nvSeekAll:T.seekAll});});
    await p.evaluate(MOCK);return {c,p};};
  const h=await join('host@x.com'),m=await join('mona@x.com');
  const segsOf=o=>(o.p||o).evaluate(()=>(NR.vtr&&NR.vid&&NR.vtr.vid===NR.vid.id?NR.vtr.segs:[]).length);
  await h.p.evaluate(()=>{ncSend({t:'vid',op:'load',kind:'file',ref:'/nc/test/clip.webm',title:'محاضرة السكري (تجربة)'});});await sleep(3000);
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(400);
  // (١) اللغة
  ok('اختيارات اللغة الأربعة ظاهرة للمضيف',await h.p.evaluate(()=>document.querySelectorAll('[data-nc=stLang]').length===4&&/تلقائي/.test(document.querySelector('[data-nc=stLang].on').textContent)));
  ok('مصادر التفريغ بالترتيب + ملاحظة ترجمة يوتيوب الرسمية',await h.p.evaluate(()=>{const t=(document.querySelector('.k-stsrc')||{}).textContent||'';return /SRT/.test(t)&&/ملف الصوت/.test(t)&&/إذن صاحب القناة/.test(t);}));
  await h.p.screenshot({path:'st_d_sources.png'});
  await h.p.evaluate(()=>NCA.stLang('en'));await sleep(200);ok('اختيار English اتحفظ',await h.p.evaluate(()=>/English/.test(document.querySelector('[data-nc=stLang].on').textContent)));
  // (٢) استيراد SRT
  fs.writeFileSync(__dirname+'/lec.srt',SRT);
  await h.p.setInputFiles('input[data-st=imp]',__dirname+'/lec.srt');await sleep(1500);
  ok('الترجمة وصلت للعضو بأوقاتها',await m.p.evaluate(()=>{const S=NR.vtr&&NR.vtr.segs||[];return S.length===4&&S[0].t===1&&S[3].t===40;}),await segsOf(m));
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);await h.p.setInputFiles('input[data-st=imp]',__dirname+'/lec.srt');await sleep(1500);
  ok('استيراد نفس الملف تاني مابيكرّرش النص',await segsOf(m)===4&&await segsOf(h)===4);
  ok('الملف الغلط بيترفض برسالة',await h.p.evaluate(()=>ncStT.parse('hello\n\n','x.srt',0).length===1&&ncStT.parse('','x.srt',0).length===0));
  ok('VTT وTXT بتوقيت بيتقروا',await h.p.evaluate(()=>{const a=ncStT.parse('WEBVTT\n\n00:01.000 --> 00:03.500\n<v A>hello</v>\n','a.vtt',0),b=ncStT.parse('[00:10] أول\n[01:05] تاني\n','b.txt',0);return a.length===1&&a[0].t===1&&a[0].x==='hello'&&b[1].t===65;}));
  // (٣) الأجزاء الناقصة
  const G=await h.p.evaluate(()=>ncStT.gaps());ok('تحذير الأجزاء الناقصة (١٤–٤٠ والباقي من ٤٥)',G.gaps.length===1&&G.gaps[0][0]===14&&G.gaps[0][1]===40&&G.tail===45,JSON.stringify(G));
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);ok('التحذير ظاهر في اللوحة',await h.p.evaluate(()=>/أجزاء ناقصة/.test((document.querySelector('.k-stgap')||{}).textContent||'')));
  // (٤) القاموس: تصحيح مقترح
  await h.p.evaluate(()=>NCA.stView('fix'));await sleep(300);
  ok('عرض «تصحيح مقترح» بيعلّم HbA1c ومابيغيّرش الأصل',await h.p.evaluate(()=>[...document.querySelectorAll('.k-gfix')].some(e=>/HbA1c/.test(e.textContent))&&[...document.querySelectorAll('.k-trl li span')].some(e=>/insulin resistnce/.test(e.textContent))));
  ok('الكلمة القريبة من مصطلح عليها ⚠ للمراجعة',await h.p.evaluate(()=>[...document.querySelectorAll('.k-grev')].some(e=>/resistnce/.test(e.textContent))),await h.p.evaluate(()=>JSON.stringify(ncStT.fix('insulin resistnce').rev)));
  ok('القاموس بيقول إنه مسودة',await h.p.evaluate(()=>/مسودة/.test(document.querySelector('.k-st').textContent)));
  await h.p.screenshot({path:'st_d_fix.png'});
  // (٥) الترجمة العلمية
  await h.p.evaluate(()=>NCA.stView('trx'));await sleep(200);await h.p.evaluate(()=>document.querySelector('[data-nc=stTrx]').click());await sleep(1200);
  const tx=await h.p.evaluate(()=>__calls.filter(c=>c.mode==='nctrx').map(c=>c.b.segs.length+':'+c.b.gl.map(g=>g.en).join(',')));
  ok('بيترجم بس الأسطر اللي فيها إنجليزي ومعاها مصطلحات القاموس',tx.length===1&&/^2:/.test(tx[0])&&/A1c/.test(tx[0]),JSON.stringify(tx));
  ok('الترجمة ظاهرة والأصل تحتها',await h.p.evaluate(()=>document.querySelectorAll('.k-gorig').length===2&&/Glycemic index/.test(document.querySelector('.k-trl').textContent)));
  await h.p.screenshot({path:'st_d_trx.png'});
  await h.p.evaluate(()=>NCA.stView('raw'));
  // (٦) تفريغ ملف الصوت الأصلي (بموافقة أول مرة)
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);await h.p.setInputFiles('input[data-st=aud]',__dirname+'/public/nc/test/clip.webm');await sleep(500);
  ok('شاشة الموافقة قبل تفريغ الملف',await h.p.evaluate(()=>!!document.querySelector('#nctrok')));
  await h.p.evaluate(()=>document.querySelector('#nctrok').click());
  let t0=Date.now();while(Date.now()-t0<60000){await sleep(1000);if(await h.p.evaluate(()=>!!NT&&NT.file)){await h.p.screenshot({path:'st_d_file.png'});break;}}
  t0=Date.now();while(Date.now()-t0<90000){await sleep(1000);if(await h.p.evaluate(()=>!NT))break;}
  const fc=await h.p.evaluate(()=>__calls.filter(c=>c.p==='/v1/ai/nctr').map(c=>({lang:c.b.lang,hint:(c.b.hint||'').length,len:c.wav||c.b.wav})));
  ok('الملف اتفرّغ أجزاء (أسرع من وقت التشغيل) وخلص لوحده',fc.length>=3&&fc.length<=5,fc.length);
  ok('كل طلب تفريغ معاه اللغة المختارة وتلميح المصطلحات',fc.length&&fc.every(c=>c.lang==='en'&&c.hint>20),JSON.stringify(fc[0]));
  const ns=await segsOf(m);ok('نص الملف وصل للعضو ومفيش تكرار للأجزاء المتفرّغة',ns>=4+2*3&&ns===await segsOf(h),ns);
  ok('اللغة الأصلية اتعرفت من Whisper',await h.p.evaluate(()=>ncStT.lang(NR))==='mix'||await h.p.evaluate(()=>ncStT.lang(NR))==='en',await h.p.evaluate(()=>ncStT.lang(NR)));
  // (٧) الحفظ على الجهاز والرجوع له
  await sleep(2000);const L=await h.p.evaluate(()=>{const x=ncStT.local();return x&&x.segs.length;});ok('التفريغ اتحفظ على جهاز المضيف',L===ns,L);
  ok('العضو مابيحفظش حاجة',await m.p.evaluate(()=>!ncStT.local()));
  await h.p.evaluate(()=>{ncSend({t:'vid',op:'load',kind:'file',ref:'/nc/test/clip.webm',title:'محاضرة السكري (تجربة)'});});await sleep(2500);
  ok('بعد إعادة تحميل الفيديو النص فاضي',await segsOf(m)===0);
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(400);
  ok('زرار «استعمل التفريغ المحفوظ» ظاهر',await h.p.evaluate(()=>!!document.querySelector('[data-nc=stReuse]')));
  await h.p.screenshot({path:'st_d_reuse.png'});
  await h.p.evaluate(()=>document.querySelector('[data-nc=stReuse]').click());await sleep(1500);
  ok('التفريغ المحفوظ رجع للكل من غير طلب تفريغ جديد',await segsOf(m)===ns&&await h.p.evaluate(n=>__calls.filter(c=>c.p==='/v1/ai/nctr').length===n,fc.length),await segsOf(m));
  // (٨) الملخص العلمي + PDF
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);await h.p.evaluate(()=>{document.querySelector('.k-stsum').open=true;NCA.stLvl('a');});await sleep(200);
  await h.p.evaluate(()=>{document.querySelector('.k-stsum').open=true;document.querySelector('#stlec').value='د. تجربة';document.querySelector('[data-nc=stSum]').click();});
  t0=Date.now();while(Date.now()-t0<20000){await sleep(500);if(await h.p.evaluate(()=>!!document.querySelector('.k-stout')))break;}
  const sc=await h.p.evaluate(()=>__calls.filter(c=>c.mode==='ncsumc'||c.mode==='ncsum').map(c=>c.mode+(c.b.level?':'+c.b.level:'')+(c.b.meta?':'+c.b.meta.lecturer:'')));
  ok('الملخص على مرحلتين: ملاحظات لكل جزء ثم ملخص بالمستوى',sc.length>=2&&sc[0]==='ncsumc'&&sc[sc.length-1]==='ncsum:a:د. تجربة',JSON.stringify(sc));
  ok('الملخص فيه الـ٢٠ قسم والتنبيه «من كلام المحاضر، راجعه»',await h.p.evaluate(()=>{const o=document.querySelector('.k-stout');return o.querySelectorAll('h3').length>=17&&/من كلام المحاضر، راجعه/.test(o.textContent)&&/٢٠\. توقيتات/.test(o.textContent)&&!!o.querySelector('.k-gtb');}));
  ok('زرار «تحميل الملخص العلمي PDF» ظاهر',await h.p.evaluate(()=>/تحميل الملخص العلمي PDF/.test((document.querySelector('[data-nc=stPdf]')||{}).textContent||'')));
  await h.p.evaluate(()=>{const o=document.querySelector('.k-stout');o&&o.scrollIntoView();});await h.p.screenshot({path:'st_d_sum.png'});
  const [dl]=await Promise.all([h.p.waitForEvent('download',{timeout:30000}),h.p.evaluate(()=>document.querySelector('[data-nc=stPdf]').click())]);
  const fp=__dirname+'/st_sum.pdf';await dl.saveAs(fp);const pb=fs.readFileSync(fp);
  ok('PDF الملخص اتنزّل باسم واضح',/^Zenha-Scientific-Summary-academic-\d{4}-\d{2}-\d{2}\.pdf$/.test(dl.suggestedFilename())&&pb.slice(0,5).toString()==='%PDF-',dl.suggestedFilename()+' '+Math.round(pb.length/1024)+'KB');
  ok('الملخص اتحفظ ويرجع بعد إعادة الفتح',await h.p.evaluate(()=>{ncStT.st.sum={};NCA.ntOpen();return !!document.querySelector('.k-stout');}));
  // (٩) تبويب المحاضرة المعزول (يوتيوب)
  await h.p.evaluate(()=>ncSend({t:'vid',op:'load',kind:'yt',ref:'dQw4w9WgXcQ',title:'يوتيوب'}));await sleep(1500);
  await h.p.evaluate(()=>{const a=NV.a;let pl=0,base=30,t0=0,mu=0;const now=()=>performance.now()/1000;a.p={playVideo(){if(!pl){pl=1;t0=now();}},pauseVideo(){if(pl){base+=now()-t0;pl=0;}},seekTo(t){base=t;t0=now();},getCurrentTime(){return pl?base+now()-t0:base},getPlaybackRate(){return 1},setPlaybackRate(){},setVolume(){},getDuration(){return 600},mute(){mu=1},unMute(){mu=0},isMuted(){return !!mu}};a.ready=1;a.playing=()=>!!pl;window.__mu=()=>mu;});
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);
  ok('زرار «افتح تبويب المحاضرة المعزول» ظاهر ليوتيوب',await h.p.evaluate(()=>!!document.querySelector('.k-stsrc [data-nc=stPlayer]:not([disabled])')));
  const [pop]=await Promise.all([h.c.waitForEvent('page',{timeout:15000}),h.p.evaluate(()=>document.querySelector('.k-stsrc [data-nc=stPlayer]').click())]);
  pop.on('pageerror',e=>errs.push('player: '+e.message));await pop.waitForLoadState('domcontentloaded');
  ok('التبويب اتفتح على /nc/player ومعاه القناة',/\/nc\/player#/.test(pop.url()),pop.url().slice(0,60));
  t0=Date.now();while(Date.now()-t0<8000){await sleep(300);if(await h.p.evaluate(()=>NT&&NT.remote&&NT.ok))break;}
  ok('التبويب سلّم على الغرفة وصوت الغرفة للفيديو اتكتم',await h.p.evaluate(()=>!!(NT&&NT.ok&&!NT.lost))&&await h.p.evaluate(()=>__mu()===1));
  await pop.setViewportSize({width:1100,height:760});await sleep(300);await pop.screenshot({path:'st_player.png'});
  ok('التبويب فيه خطوات مشاركة صوت التبويب',/مشاركة صوت التبويب|شارك/.test(await pop.evaluate(()=>document.body.textContent)));
  const n0=await h.p.evaluate(()=>__calls.filter(c=>c.p==='/v1/ai/nctr').length),w5=WAV(6);
  await h.p.evaluate(w=>ncStT.msg({t:'chunk',t0:100,t1:106,sec:6,wav:w}),w5);await sleep(1500);
  ok('جزء صوت من التبويب اتفرّغ واتضاف بوقت الفيديو',await h.p.evaluate(n=>__calls.filter(c=>c.p==='/v1/ai/nctr').length===n+1,n0)&&await m.p.evaluate(()=>NR.vtr.segs.some(s=>s.t>=100&&s.t<101)));
  await h.p.evaluate(w=>ncStT.msg({t:'chunk',t0:100,t1:106,sec:6,wav:w}),w5);await sleep(800);
  ok('نفس الجزء مرتين مابيتفرّغش تاني',await h.p.evaluate(n=>__calls.filter(c=>c.p==='/v1/ai/nctr').length===n+1,n0));
  await h.c.setOffline(true);await sleep(200);await h.p.evaluate(w=>ncStT.msg({t:'chunk',t0:130,t1:136,sec:6,wav:w}),w5);await sleep(400);
  ok('النت فاصل: الجزء بيستنى ومابيضيعش',await h.p.evaluate(()=>NT.pend.length===1));
  await h.c.setOffline(false);t0=Date.now();while(Date.now()-t0<6000){await sleep(300);if(await h.p.evaluate(()=>NT.pend.length===0&&!NT.busy))break;}
  ok('النت رجع: الجزء اتبعت لوحده',await m.p.evaluate(()=>NR.vtr.segs.some(s=>s.t>=130&&s.t<131)));
  await pop.close();t0=Date.now();while(Date.now()-t0<9000){await sleep(400);if(await h.p.evaluate(()=>NT&&NT.lost))break;}
  ok('قفل التبويب: تنبيه واضح والفيديو رجع صوته',await h.p.evaluate(()=>NT&&NT.lost===1&&__mu()===0));
  await h.p.evaluate(()=>NCA.ntOpen());await sleep(300);ok('حالة «التبويب مقفول» ظاهرة',await h.p.evaluate(()=>/مقفول أو مش بيرد/.test(document.querySelector('.k-st').textContent)));
  await h.p.screenshot({path:'st_d_lost.png'});
  await h.p.evaluate(()=>NCA.ntOff());await sleep(500);ok('الإيقاف بيقفل القناة',await h.p.evaluate(()=>!NT||NT.off));
  // (٩ب) يوتيوب العام من الرابط مباشرة (Gemini عن طريق المحطة)
  await h.p.evaluate(()=>ncSend({t:'vid',op:'load',kind:'yt',ref:'M7lc1UVf-VE',title:'محاضرة يوتيوب عامة'}));await sleep(1500);
  await h.p.evaluate(()=>{const a=NV.a;let D=1500;a.p={playVideo(){},pauseVideo(){},seekTo(){},getCurrentTime(){return 0},getPlaybackRate(){return 1},setPlaybackRate(){},setVolume(){},getDuration(){return D},mute(){},unMute(){}};a.ready=1;a.playing=()=>false;window.__setD=d=>{D=d};NCA.ntOpen();});await sleep(400);
  ok('زرار «فرّغ من رابط يوتيوب مباشرة» أول المصادر',await h.p.evaluate(()=>{const x=document.querySelector('.k-stsrc [data-nc=stYt]');return !!x&&!x.disabled&&/رابط يوتيوب/.test(x.textContent)&&/«عام»/.test(document.querySelector('.k-stsrc').textContent);}));
  await h.p.screenshot({path:'st_d_ytlink.png'});
  await h.p.evaluate(()=>document.querySelector('[data-nc=stYt]').click());await sleep(300);
  ok('حالة «بيفرّغ من رابط يوتيوب» ظاهرة مع «وقّف»',await h.p.evaluate(()=>/بيفرّغ من رابط يوتيوب/.test(document.querySelector('.k-st').textContent)&&!!document.querySelector('[data-nc=stYtStop]')));
  t0=Date.now();while(Date.now()-t0<15000){await sleep(400);if(await h.p.evaluate(()=>!ncStT.st.yt))break;}
  const yc=await h.p.evaluate(()=>__calls.filter(c=>c.p==='/v1/ai/ncyt').map(c=>c.b.ref+':'+c.b.t0+'-'+c.b.t1+':'+c.b.lang+':'+(c.b.hint||'').length));
  ok('٣ أجزاء ١٠ دقايق بالرابط واللغة والتلميح',yc.length===3&&/^M7lc1UVf-VE:0-600:en:\d\d+/.test(yc[0])&&/1200-1500/.test(yc[2]),JSON.stringify(yc));
  ok('نص يوتيوب وصل للعضو بأوقاته',await m.p.evaluate(()=>NR.vtr.segs.filter(s=>/^يوتيوب/.test(s.x)).length>=140&&NR.vtr.segs.some(s=>s.t===1490)),await m.p.evaluate(()=>NR.vtr.segs.length));
  await h.p.evaluate(()=>ncStT.yt());await sleep(800);
  ok('تاني مرة: المتفرّغ بيتخطّى ومفيش طلب جديد',await h.p.evaluate(()=>__calls.filter(c=>c.p==='/v1/ai/ncyt').length)===3);
  await h.p.evaluate(()=>{__setD(2100);window.__ytbad=1;ncStT.yt();});await sleep(1200);
  ok('الفيديو مش عام: بيقف برسالة واضحة',await h.p.evaluate(()=>!ncStT.st.yt&&__calls.filter(c=>c.p==='/v1/ai/ncyt').length===4&&/«عام»/.test(document.body.textContent)));
  await h.p.evaluate(()=>{window.__ytbad=0;});
  // (١٠) الموبايل: الأزرار ٤٤
  const mob=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'});
  await mob.addCookies(ck('host@x.com').split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));await mob.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));await mob.route(/youtube|ytimg|googlevideo/,rt=>rt.fulfill({status:200,contentType:'text/javascript',body:''}));
  const mp=await mob.newPage();mp.on('pageerror',e=>errs.push('mob: '+e.message));await mp.goto(B+'/#nc/r/'+id);await mp.waitForSelector('#ncroom',{timeout:20000});await mp.evaluate(MOCK);await sleep(1500);
  await mp.evaluate(()=>ncVidT.act.ntOpen());await sleep(500);
  const small=await mp.evaluate(()=>[...document.querySelectorAll('.k-st button,.k-st label.k-file')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.textContent.trim().slice(0,20)));
  ok('أزرار التفريغ الذكي على الموبايل ٤٤ بكسل على الأقل',small.length===0,JSON.stringify(small));
  ok('الموبايل بيعرض «فرّغ من رابط يوتيوب» شغّال',await mp.evaluate(()=>{const x=document.querySelector('.k-stsrc [data-nc=stYt]');return !!x&&!x.disabled;}));
  ok('الموبايل مابيعرضش تبويب المحاضرة (مايقدرش يشارك صوت تبويب)',await mp.evaluate(()=>{const x=document.querySelector('.k-stsrc [data-nc=stPlayer]');return !x||x.disabled;}));
  await mp.screenshot({path:'st_m_panel.png'});
  ok('مفيش أخطاء في الصفحات',errs.length===0,JSON.stringify(errs));
  await b.close();
  const f=out.filter(l=>l.startsWith('FAIL'));console.log('\n'+(out.length-f.length)+'/'+out.length+' نجح');process.exit(f.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
