// 2.72 اختبار «وضع الجلسة»: محاضر + عضوة موبايل + عضو + واحدة متأخرة.
// الحالة والخانة المخفية و«اسأل»، و«انقل للخطة»، والمزامنة، والإيد، والتراجع ونقطة الحفظ، والسبورة، والتمرين، والغلطة، وقطع النت، ومسار الجرامات، وإن العميل الحقيقي مابيتبعتش.
const {chromium,devices}=require('playwright'),ck=require('./cookie.js'),B='http://127.0.0.1:8798';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=[],ok=(n,c,x)=>{out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));};
const until=async(f,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return true;}catch(e){}await sleep(150);}return false;};
(async()=>{
  const H=ck('host@x.com');const r=await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'ورشة الخطة',type:'case',comm:'clinical',aud:'all',priv:'public',dur:60})});const room=await r.json();const id=room.id;console.log('room',id);
  const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});const errs=[];
  const join=async(em,o)=>{const c=await b.newContext(o||{viewport:{width:1440,height:900}});await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();p.on('pageerror',e=>errs.push(em+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|status of 4|av\?|hissati/.test(m.text()))errs.push(em+' console: '+m.text().slice(0,160));});
    await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));
    await p.goto(B+'/');await p.waitForSelector('#ep',{timeout:20000});await p.fill('#ep','Test-pass-12345');await p.click('#ebtn');await p.waitForFunction(()=>getComputedStyle(document.getElementById('app')).display!=='none',null,{timeout:20000});
    await p.waitForTimeout(800);await p.evaluate((id)=>ncSesT.go('#nc/r/'+id),id);await p.waitForSelector('#ncroom',{timeout:20000});
    await p.evaluate(()=>{Object.defineProperty(window,'NR',{get:ncDebug});window.T=ncSesT;window.SNT=[];const s0=ncVidT.send;window.ncSend=s0;});
    await p.exposeFunction('noop',()=>{});await p.waitForTimeout(900);return {c,p,em};};
  const h=await join('host@x.com'),m1=await join('mona@x.com',{...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:1}),m2=await join('karim@x.com');const P=[h,m1,m2];
  const ev=(x,f,a)=>x.p.evaluate(f,a);
  // ١) الحالة بخانة مخفية
  await ev(h,()=>T.open());await sleep(300);await h.p.screenshot({path:'s_d_start.png'});
  ok('فحص الخصوصية بيمسك التليفون والرقم القومي',(await ev(h,()=>T.priv({title:'',story:'رقمها 01012345678 والرقم القومي 29801011234567',fields:[]}))).length===2);
  await ev(h,()=>T.tx({op:'start',rec:1,kase:{title:'ممرضة بشيفتات ليل',story:'«م» عندها 42 سنة، شغالة شيفتات ليل، وزنها زاد 8 كيلو في سنة.',path:'eqv',fields:[{k:'age',l:'السن',v:'42'},{k:'sex',l:'النوع',v:'أنثى'},{k:'height',l:'الطول (سم)',v:'162'},{k:'weight',l:'الوزن (كجم)',v:'84'},{k:'dx',l:'الأمراض والأدوية',v:'مقاومة إنسولين، ميتفورمين',h:1},{k:'work',l:'الدوام',v:'ليل 3 أيام'}]}}));
  await until(()=>ev(m1,()=>T.ns().s&&T.ns().s.on));
  ok('الجلسة بدأت عند الكل',(await Promise.all(P.map(x=>ev(x,()=>!!(T.ns().s&&T.ns().s.on))))).every(Boolean));
  ok('الخانة المخفية من غير قيمة عند العضو',await ev(m1,()=>{const f=T.ns().s.kase.fields.find(q=>q.k==='dx');return f&&f.v===''&&f.h===1;}));
  ok('المحاضر شايف قيمتها',await ev(h,()=>T.ns().s.kase.fields.find(q=>q.k==='dx').v.indexOf('ميتفورمين')>=0));
  await ev(m1,()=>{T.open('case');});await sleep(300);await m1.p.screenshot({path:'s_m_case.png'});
  await ev(m1,()=>T.tx({op:'ask',k:'dx'}));await until(()=>ev(m2,()=>T.ns().s.kase.fields.find(q=>q.k==='dx').v!==''));
  ok('«اسأل علشان تعرف» كشفها للكل وباسم اللي سأل',await ev(m2,()=>{const f=T.ns().s.kase.fields.find(q=>q.k==='dx');return f.s===1&&/mona|منى/.test(f.by)&&f.v.length>0;}),await ev(m2,()=>T.ns().s.kase.fields.find(q=>q.k==='dx').by));
  // ٢) السبورة
  await ev(m1,()=>T.tx({op:'idea',col:0,text:'نوم متقطع بسبب الشيفتات'}));await ev(m2,()=>T.tx({op:'idea',col:2,text:'وجبة بروتين قبل الشيفت'}));await sleep(600);
  const iid=await ev(h,()=>T.ns().s.ideas[1].id);await ev(m1,(i)=>T.tx({op:'vote',id:i}),iid);await ev(h,(i)=>T.tx({op:'pin',id:i,on:1}),iid);await sleep(600);
  ok('الأفكار والصوت والتثبيت',await ev(m2,(i)=>{const x=T.ns().s.ideas.find(q=>q.id===i);return x.votes===1&&x.pin===1&&x.mine===1;},iid));
  await ev(h,()=>T.tx({op:'board',anon:1}));await sleep(500);ok('«من غير أسماء» بيخبي الاسم عن العضو',await ev(m1,()=>T.ns().s.ideas.every(i=>i.by==='')));
  await ev(h,()=>T.open('ideas'));await sleep(300);await h.p.screenshot({path:'s_d_ideas.png'});await ev(m1,()=>T.open('ideas'));await sleep(300);await m1.p.screenshot({path:'s_m_ideas.png'});
  // ٣) انقل للخطة
  await ev(h,()=>T.toPlan());await until(()=>ev(m1,()=>!!T.pc()));
  ok('المحاضر: عميل تدريبي برمز TR والغرفة متصغرة',await ev(h,()=>{const c=T.pc();return c&&/^TR-/.test(c.code)&&c.practice===1&&c.age==42&&c.sex==='أنثى'&&c.weight==84&&document.querySelector('#nc').hidden===true;}),await ev(h,()=>JSON.stringify({c:T.pc()&&T.pc().code,a:T.pc()&&T.pc().age,s:T.pc()&&T.pc().sex})));
  ok('الشريط الخفيف ظاهر والغرفة مستخبية من غير ما تقفل',await ev(h,()=>!!document.getElementById('nsbar')&&document.querySelector('#nc').hidden===true&&NR.ws.readyState===1));
  ok('الأعضاء اتفتحتلهم الخطة لوحدهم («تابعني»)',(await Promise.all([m1,m2].map(x=>ev(x,()=>!!T.pc()&&T.pc().weight==84)))).every(Boolean));
  ok('العميل التدريبي مااتحفظش في عملاء الأخصائي',(await Promise.all(P.map(x=>ev(x,()=>!T.S().clients.some(c=>/^TR-/.test(c.code)||c.practice))))).every(Boolean));
  // ٤) المحاضر بيعدّل والكل بيشوف
  await ev(h,()=>{const c=T.pc();c.weight=80;T.save();T.main();});await until(()=>ev(m2,()=>T.pc().weight==80));
  ok('تعديل المحاضر وصل للكل',(await Promise.all([m1,m2].map(x=>ev(x,()=>T.pc().weight==80)))).every(Boolean));
  // ٥) العضو من غير إيد
  await ev(m1,()=>{const c=T.pc();c.weight=99;T.save();});await sleep(900);
  ok('العضو من غير «إيد» تعديله مابيتبعتش',await ev(h,()=>T.pc().weight==80));
  await ev(m1,()=>T.tx({op:'pc',set:{weight:77}}));await sleep(600);ok('والغرفة نفسها بترفضه',await ev(h,()=>T.pc().weight==80));
  // ٦) المحاضر يدي إيد
  const m1id=await ev(m1,()=>NR.me.id);await ev(h,(i)=>T.tx({op:'hand',id:i,on:1}),m1id);await until(()=>ev(m1,()=>T.ns().s.can===1));
  await ev(m1,()=>{const c=T.pc();c.weight=85;T.save();});await until(()=>ev(h,()=>T.pc().weight==85));
  ok('بعد «إيد»: تعديل العضوة وصل للمحاضر والباقيين',await ev(h,()=>T.pc().weight==85)&&await ev(m2,()=>T.pc().weight==85));
  // ٧) الخطة نفسها + تابعني
  await ev(h,()=>{T.S().tab='gen';T.gen(11);});await until(()=>ev(m2,()=>!!(T.pc().plan&&T.pc().plan.days)),8000);
  ok('الخطة اتولدت عند المحاضر ووصلت زي ما هي',await ev(m2,()=>JSON.stringify(T.pc().plan.days[0].slots.map(s=>s.lines.map(l=>l.text))))===await ev(h,()=>JSON.stringify(T.pc().plan.days[0].slots.map(s=>s.lines.map(l=>l.text)))));
  ok('ملخص الضيوف فيه الأرقام والوجبات',await ev(m1,()=>{const m=T.ns().s.sum;return m&&m.tk>800&&m.meals&&m.meals.length>2&&m.foods>3;}),await ev(m1,()=>JSON.stringify(T.ns().s.sum).slice(0,160)));
  ok('«تابعني»: العضو في نفس التاب',await until(()=>ev(m2,()=>T.S().tab==='gen')),await ev(m2,()=>T.S().tab));
  await h.p.screenshot({path:'s_d_plan.png'});await m1.p.screenshot({path:'s_m_plan.png'});
  // ٨) بص هنا
  const sig=await ev(h,()=>{const e=document.querySelector('main h3,main h2,main button');return T.sig(e);});await ev(h,(s)=>T.tx({op:'spot',k:s}),sig);
  ok('«بص هنا» نوّر نفس العنصر عند العضو',await until(()=>ev(m2,()=>!!document.querySelector('main .ns-spot'))),sig);
  await m2.p.screenshot({path:'s_d2_spot.png'});
  // ٩) تراجع ونقطة حفظ
  await ev(h,()=>T.tx({op:'snap',name:'بعد التوليد'}));await sleep(400);
  await ev(h,()=>{const c=T.pc();c.weight=70;T.save();});await until(()=>ev(m1,()=>T.pc().weight==70));
  await ev(h,()=>T.tx({op:'undo'}));ok('التراجع رجّع الوزن عند الكل',await until(()=>ev(m1,()=>T.pc().weight==85)),await ev(m1,()=>T.pc().weight));
  const sn=await ev(h,()=>T.ns().snaps[0]&&T.ns().snaps[0].id);await ev(h,()=>{const c=T.pc();c.weight=60;T.save();});await until(()=>ev(m2,()=>T.pc().weight==60));
  await ev(h,(i)=>T.tx({op:'restore',id:i}),sn);ok('نقطة الحفظ رجعت',await until(()=>ev(m2,()=>T.pc().weight==85)),await ev(m2,()=>T.pc().weight));
  // ١٠) الأسئلة والفهم
  await ev(m2,()=>T.tx({op:'q',text:'ليه البروتين 1.2 جم؟'}));await ev(m1,()=>T.tx({op:'gauge',v:0}));await ev(m2,()=>T.tx({op:'gauge',v:1}));await sleep(600);
  ok('مقياس الفهم والأسئلة عند المحاضر',await ev(h,()=>{const s=T.ns().s;return s.gauge.ok===1&&s.gauge.no===1&&s.qs.length===1;}));
  // ١١) كل واحد يجرّب
  await ev(h,()=>T.tx({op:'try',on:1,min:5}));await sleep(500);
  await ev(m2,()=>{document.querySelector('[data-ns-a="trymine"]')||T.open('tools');});await sleep(300);await ev(m2,()=>document.querySelector('[data-ns-a="trymine"]').click());await sleep(300);
  ok('«نسختي» منفصلة عن المشتركة',await ev(m2,()=>T.pc().code==='TR-try'&&T.ns().tryMine===1));
  await ev(m2,()=>{const c=T.pc();c.kcalManual=1500;T.save();});await sleep(500);ok('تعديل نسختي مابيروحش للكل',await ev(h,()=>!T.pc().kcalManual));
  await ev(m2,()=>document.querySelector('[data-ns-a="trysub"]').click());await sleep(500);
  ok('النتايج مستخبية لحد ما المحاضر يقفل',await ev(m1,()=>Object.keys(T.ns().s.tryo.subs).length===0)&&await ev(h,()=>Object.keys(T.ns().s.tryo.subs).length===1));
  await ev(h,()=>T.tx({op:'try',on:0}));await sleep(500);ok('بعد القفل الكل شايف المقارنة',await ev(m1,()=>Object.keys(T.ns().s.tryo.subs).length===1));
  await ev(m2,()=>document.querySelector('[data-ns-a="tryback"]').click());await sleep(500);ok('«ارجع للخطة المشتركة»',await ev(m2,()=>/^TR-/.test(T.pc().code)&&T.pc().code!=='TR-try'&&T.pc().weight==85));
  // ١٢) لاقي الغلطة
  await ev(h,(s)=>T.tx({op:'err',on:1,sel:s,note:'البروتين أقل من الهدف'}),sig);await sleep(400);
  ok('مكان الغلطة مستخبي عن العضو',await ev(m1,()=>T.ns().s.err.on===1&&T.ns().s.err.sel===''&&T.ns().s.err.note===''));
  await ev(m1,(s)=>T.tx({op:'mark',sel:s}),sig);await ev(m2,()=>T.tx({op:'mark',sel:'button#0'}));await sleep(400);await ev(h,()=>T.tx({op:'err',on:0}));await sleep(500);
  ok('الكشف: اللي لقاها صح بس',await ev(m2,()=>{const e=T.ns().s.err;return e.shown===1&&e.found.length===1&&/mona/.test(e.found[0]);}),await ev(m2,()=>JSON.stringify(T.ns().s.err.found)));
  // ١٣) سيناريو أ وب
  await ev(h,()=>T.tx({op:'ab',on:1,b:{activity:'خفيف',kcalManual:1600}}));await sleep(400);await ev(h,()=>T.open('why'));await sleep(300);
  ok('«ليه الرقم ده؟» فيه الحسبة والمقارنة',await ev(h,()=>{const t=document.getElementById('nssheet').textContent;return /معامل النشاط/.test(t)&&/سيناريو أ وسيناريو ب/.test(t);}));await h.p.screenshot({path:'s_d_why.png'});
  await ev(m1,()=>T.open('refs'));await sleep(300);ok('المراجع: جدول البدائل',await ev(m1,()=>document.querySelectorAll('#nssheet .ns-tb tbody tr').length===13));await m1.p.screenshot({path:'s_m_refs.png'});
  // ١٤) واحدة متأخرة
  const late=await join('salma@x.com');P.push(late);
  ok('المتأخرة خدت كل حاجة وفتحتلها الخطة',await until(()=>ev(late,()=>!!T.pc()&&T.pc().weight==85&&T.ns().s.ideas.length===2),8000));
  // ١٥) المحاضر قطع
  await h.c.close();ok('المحاضر قفل: القيادة اتنقلت لصاحبة الإيد',await until(()=>ev(m1,()=>T.ns().s.lead===NR.me.id),25000),await ev(m1,()=>T.ns().s.lead+' / '+NR.me.id));
  const h2=await join('host@x.com');P[0]=h2;Object.assign(h,h2);
  ok('ورجعت للمحاضر لما رجع، ورجعتله الحالة والخطة',await until(async()=>{const hid=await ev(h,()=>NR.me&&NR.me.id);return await ev(m1,(i)=>T.ns().s.lead===i,hid)&&await ev(h,()=>!!T.ns().pc&&T.ns().s.host===1);},30000));
  // ١٦) العميل الحقيقي مابيتبعتش
  const leak=await ev(h,()=>{const S=T.S();const real={code:'C0099',name:'عميل حقيقي',phone:'0100',weight:70};S.clients.push(real);S.draft=null;S.cur='C0099';let sent=0;const ws=NR.ws,o=ws.send.bind(ws);ws.send=d=>{if(/"op":"pc"/.test(d))sent++;return o(d);};real.weight=71;T.save();return new Promise(r=>setTimeout(()=>{ws.send=o;S.clients.pop();r(sent);},700));});
  ok('ملف عميل حقيقي مفتوح: مفيش أي تعديل اتبعت للجلسة',leak===0,leak);
  // ١٧) الإعادة والـPDF
  await ev(m2,()=>T.tx({op:'log',from:0}));await sleep(800);ok('سجل الخطوات لإعادة التشغيل',await ev(m2,()=>(T.ns().log||[]).length>10),await ev(m2,()=>(T.ns().log||[]).length));
  await ev(h,()=>T.open('after'));await sleep(200);await h.p.screenshot({path:'s_d_after.png'});
  // ١٨) مسار الجرامات
  await ev(h,()=>T.tx({op:'kase',kase:{title:'لاعب كمال أجسام',story:'25 سنة، تمرين 5 أيام',path:'ath',fields:[{k:'age',l:'السن',v:'25'},{k:'sex',l:'النوع',v:'ذكر'},{k:'height',l:'الطول (سم)',v:'178'},{k:'weight',l:'الوزن (كجم)',v:'82'}]}}));await sleep(500);
  await ev(h,()=>T.toPlan());await until(()=>ev(m2,()=>T.pc()&&T.pc().kind==='athlete'));
  ok('الجرامات: الحالة اتنقلت كرياضي عند الكل',await ev(m2,()=>T.pc().kind==='athlete'&&T.pc().weight==82));
  await ev(h,()=>{const c=T.pc();T.gen(3);});await until(()=>ev(m1,()=>!!(T.pc().plan&&T.pc().plan.days)),8000);
  ok('الجرامات: الخطة وصلت والملخص فيه جرامات',await ev(m1,()=>{const m=T.ns().s.sum;return T.pc().plan.kind==='athlete'&&m.meals.length>2&&m.tk>1500;}),await ev(m1,()=>JSON.stringify(T.ns().s.sum).slice(0,200)));
  await h.p.screenshot({path:'s_d_ath.png'});
  // ١٩) إنهاء
  await ev(h,()=>T.tx({op:'end'}));ok('إنهاء الجلسة',await until(()=>ev(m1,()=>!T.ns().s.on)));
  ok('مفيش أخطاء في الصفحات',errs.length===0,errs.slice(0,6).join(' | '));
  console.log(out.join('\n'));const f=out.filter(x=>x.startsWith('FAIL')).length;console.log(f?f+' FAIL':'ALL PASS');await b.close();process.exit(f?1:0);
})().catch(e=>{console.error(e);console.log(out.join('\n'));process.exit(2);});
