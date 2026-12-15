// 3.09: «تابعني» كامل (السكرول، النوافذ، مسار الحصص وورقة الجرامات جوه الإطار) + شريط الجلسة ظاهر وفوق كل حاجة + مفيش أيقونات فوق بعض على الموبايل
// يتشغّل من مجلد البيئة المحلية (cookie.js + wrangler dev على 8798 + seed.js)
const {chromium,devices}=require('playwright'),ck=require('./cookie.js'),B='http://127.0.0.1:8798',out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await f())return true;}catch(e){}await sleep(150);}return false;};
(async()=>{
 const H0=ck('host@x.com');const room=await (await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H0,'content-type':'application/json'},body:JSON.stringify({title:'فحص المتابعة',type:'case',comm:'clinical',aud:'all',priv:'public',dur:60})})).json();
 const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});const errs=[];
 const join=async(nm,em,o)=>{const c=await b.newContext(o);await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();p.on('pageerror',e=>errs.push(nm+': '+e.message));
  await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,via:'mesh',ice:[]})}));
  await p.goto(B+'/');await p.waitForSelector('#ep',{timeout:20000});await p.fill('#ep','Test-pass-12345');await p.click('#ebtn');await p.waitForFunction(()=>getComputedStyle(document.getElementById('app')).display!=='none',null,{timeout:20000});
  await p.waitForTimeout(800);await p.evaluate((id)=>ncSesT.go('#nc/r/'+id),room.id);await p.waitForSelector('#ncroom',{timeout:20000});await p.evaluate(()=>{window.T=ncSesT;});await p.waitForTimeout(1200);return {nm,c,p};};
 const h=await join('المحاضر','host@x.com',{viewport:{width:1440,height:900}});
 const m=await join('آيفون','mona@x.com',{...devices['iPhone 13']});
 const a=await join('360','karim@x.com',{viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:devices['Pixel 5'].userAgent});
 const ALL=[h,m,a],MEM=[m,a],ev=(x,f,arg)=>x.p.evaluate(f,arg);
 // حاجة فوق حاجة: زرار مغطّى بزرار تاني (مش بطبقة كبيرة) أو طالع برا الشاشة بالعرض
 const COVER=(root)=>{const W=innerWidth,H=innerHeight,bad=[];document.querySelectorAll((root||'')+' button,'+(root||'')+' [data-nc],'+(root||'')+' [data-ns-a]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<6||r.height<6||r.bottom<=0||r.top>=H)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.pointerEvents==='none'||e.closest('[hidden]'))return;
  if(r.right>W+1||r.left<-1){bad.push((e.id||e.className)+' برا الشاشة');return;}const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!t||e.contains(t)||t.contains(e))return;const c=t.closest('button,[data-nc],[data-ns-a]');if(c&&c!==e)bad.push((e.id||e.className)+' تحت '+(c.id||c.className));});return bad;};
 const nsbar=(x)=>ev(x,()=>{const e=document.getElementById('nsbar');if(!e)return 'مفيش';const r=e.getBoundingClientRect();if(r.height<4)return 'مستخبي';const bs=[...e.querySelectorAll('button')].filter(b=>b.offsetWidth);for(const b of bs){const q=b.getBoundingClientRect();if(q.right>innerWidth+1||q.left<-1)return 'برا الشاشة: '+b.textContent.trim();const t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(!b.contains(t))return 'مغطّى: '+b.textContent.trim()+' بـ '+(t&&(t.id||t.className||t.tagName));}return 'ظاهر';});

 // 1) الغرفة على الموبايل: زرار الجلسة في الهيدر، زرار الحاضرين ظاهر في السبورة، ومفيش حاجة فوق حاجة
 for(const x of MEM){await ev(x,()=>document.getElementById('nckboard').click());await sleep(500);
  ok(x.nm+': زرار الحاضرين (ارفع إيدك/الدعوة) ظاهر في السبورة',await ev(x,()=>{const e=document.getElementById('ncpplb');return !!e&&e.offsetWidth>0;}));
  const c=await ev(x,COVER,'#nc');ok(x.nm+': مفيش زرار فوق زرار في السبورة',!c.length,c.join(' | '));
  await ev(x,()=>document.getElementById('ncpplb').click());await sleep(300);
  ok(x.nm+': شيت الحاضرين فيه «ارفع إيدك»',await ev(x,()=>!!document.querySelector('.k-sheet[data-k="ppl"] [data-nc="hand"]')));
  await ev(x,()=>{const s=document.querySelector('.k-sheet [data-nc="close"],.k-sheet .k-x');if(s)s.click();else document.getElementById('nckbook').click();});await sleep(200);}
 // 2) ابدأ جلسة: التبويبات جوه الشاشة والشريط كامل
 await ev(h,()=>T.open());await sleep(300);
 await ev(h,()=>T.tx({op:'start',rec:0,kase:{title:'ممرضة',story:'42 سنة',path:'eqv',fields:[{k:'age',l:'السن',v:'42'},{k:'sex',l:'النوع',v:'أنثى'},{k:'height',l:'الطول (سم)',v:'162'},{k:'weight',l:'الوزن (كجم)',v:'84'}]}}));
 await until(()=>ev(m,()=>T.ns().s&&T.ns().s.on));
 for(const x of ALL){await ev(x,()=>T.open());await sleep(400);const t=await ev(x,()=>[...document.querySelectorAll('.ns-tabs button')].filter(b=>{const r=b.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1;}).map(b=>b.textContent.trim()));ok(x.nm+': كل تبويبات الجلسة جوه الشاشة',!t.length,t.join('، '));await ev(x,()=>{try{nsSheetClose()}catch(e){}});}
 for(const x of MEM){await ev(x,()=>document.getElementById('nckboard').click());await sleep(500);
  ok(x.nm+': زرار الجلسة جوه الهيدر مش فوق أدوات السبورة',await ev(x,()=>{const f=document.querySelector('.ns-fab');return !!f&&f.classList.contains('inhead')&&!!f.closest('.k-head');}));
  const c=await ev(x,COVER,'#nc');ok(x.nm+': مفيش زرار فوق زرار والجلسة شغالة',!c.length,c.join(' | '));}
 await ev(h,()=>T.toPlan());await until(()=>ev(m,()=>!!T.pc()),8000);await until(()=>ev(a,()=>!!T.pc()),8000);await sleep(1500);
 for(const x of ALL)ok(x.nm+': شريط الجلسة كامل وظاهر على شاشة الخطة',(await nsbar(x))==='ظاهر',await nsbar(x));
 // 3) السكرول بيتبع المحاضر + الإطار الملوّن + «ارجع للمحاضر»
 await ev(h,()=>{const c=T.pc();c.gen=c.gen||{};c.gen.es=3;DPApp.S.tab='gen';T.main();});await sleep(1500);
 await ev(h,()=>{const mx=document.documentElement.scrollHeight-innerHeight;scrollTo(0,Math.min(mx,900));});await sleep(1800);
 for(const x of MEM){ok(x.nm+': الشاشة نزلت مع المحاضر',(await ev(x,()=>scrollY))>100,await ev(x,()=>Math.round(scrollY)));ok(x.nm+': إطار «المحاضر هنا»',await ev(x,()=>!!document.querySelector('.ns-here[data-nsh]')));}
 await a.p.mouse.wheel(0,-400);await sleep(400);
 ok('360: لما يتصفح لوحده يظهر «ارجع للمحاضر»',await ev(a,()=>!!document.querySelector('[data-ns-a="scrback"]')));
 await ev(h,()=>scrollTo(0,300));await sleep(1200);const yFree=await ev(a,()=>Math.round(scrollY));
 await ev(a,()=>document.querySelector('[data-ns-a="scrback"]').click());await sleep(1500);
 ok('360: «ارجع للمحاضر» يرجّعه لمكان المحاضر ويختفي',await ev(a,()=>!document.querySelector('[data-ns-a="scrback"]')),'y='+yFree+'→'+await ev(a,()=>Math.round(scrollY)));
 // 4) مسار الحصص: يفتح للكل تحت الشريط، والخطوة جوه الإطار بتتبع المحاضر، ويقفل للكل
 const fl=(x)=>x.p.frames().find(f=>f!==x.p.mainFrame()&&f.parentFrame()===x.p.mainFrame()&&/flow|exchange/.test(f.url()+'')||false);
 await ev(h,()=>{const b=document.querySelector('[data-a="f297Go"]');if(b)b.click();else DPApp.A.exFlowOpen(T.pc().flow295?'edit':'new');});
 const opened=[];for(const x of ALL)opened.push(await until(()=>ev(x,()=>!!document.querySelector('dialog[open] iframe')),8000));
 ok('مسار الحصص اتفتح عند الكل',opened.every(Boolean),opened.join(','));await sleep(2500);
 for(const x of ALL)ok(x.nm+': شريط الجلسة ظاهر فوق مسار الحصص',(await nsbar(x))==='ظاهر',await nsbar(x));
 const fr=async(x)=>{const el=await x.p.$('dialog[open] iframe');return el&&await el.contentFrame();};
 const hf=await fr(h);const st0=await hf.evaluate(()=>stage);await hf.evaluate(()=>{try{refreshAllowed();if(!state.days.length)createOpenWeek();state.sig=signature();stage=1;render();}catch(e){return e.message}});await sleep(800);const st1=await hf.evaluate(()=>stage);ok('المحاضر اتنقل خطوة جوه مسار الحصص',st1!==st0,st0+'→'+st1);await sleep(2500);
 for(const x of MEM){const f=await fr(x);ok(x.nm+': الخطوة جوه مسار الحصص زي المحاضر',f&&(await f.evaluate(()=>stage))===st1,f&&await f.evaluate(()=>stage));}
 await ev(h,()=>{const s=document.querySelector('dialog[open]');s.zsEnd?s.zsEnd():s.close();});
 const closed=[];for(const x of MEM)closed.push(await until(()=>ev(x,()=>!document.querySelector('dialog[open] iframe')),6000));ok('مسار الحصص اتقفل عند الكل',closed.every(Boolean));
 // 5) الجرامات: نوافذ GS.dlg + ورقة الجرامات
 await ev(h,()=>T.tx({op:'end'}));await sleep(1500);
 await ev(h,()=>T.tx({op:'start',rec:0,kase:{title:'لاعب',story:'25 سنة',path:'ath',fields:[{k:'age',l:'السن',v:'25'},{k:'sex',l:'النوع',v:'ذكر'},{k:'height',l:'الطول (سم)',v:'178'},{k:'weight',l:'الوزن (كجم)',v:'82'}]}}));
 await until(()=>ev(m,()=>T.ns().s&&T.ns().s.on&&T.ns().s.kase.path==='ath'),8000);await ev(h,()=>T.toPlan());await until(()=>ev(m,()=>T.pc()&&T.pc().kind==='athlete'),8000);await until(()=>ev(a,()=>T.pc()&&T.pc().kind==='athlete'),8000);await sleep(1500);
 await ev(h,()=>{const c=T.pc();c.gen=c.gen||{};c.gen.step=2;DPApp.S.tab='gen';T.main();});await sleep(1500);
 await ev(h,()=>{const v=JSON.parse(T.ns().vj||'{}');v.dlg='copy|0';T.tx({op:'view',v});});await sleep(1500);
 for(const x of MEM)ok(x.nm+': النافذة المفتوحة عند المحاضر (GS.dlg) وصلت له',(await ev(x,()=>T.ns().s&&T.ns().s.view&&T.ns().s.view.dlg))==='copy|0',await ev(x,()=>T.ns().s&&T.ns().s.view&&T.ns().s.view.dlg));
 await ev(h,()=>{const v=JSON.parse(T.ns().vj||'{}');v.dlg='';T.tx({op:'view',v});});await sleep(600);
 await ev(h,()=>DPApp.A.gsDlg(''));await sleep(800);
 await ev(h,()=>{const c=T.pc();c.gen.step=3;c.gen.rev=1;T.main();});await sleep(1200);
 await ev(h,()=>{const b=document.querySelector('[data-a="gsPaper3"]');if(b)b.click();else DPApp.A.gsPaper3();});
 const gp=[];for(const x of ALL)gp.push(await until(()=>ev(x,()=>!!document.querySelector('#g3shell')),8000));ok('ورقة الجرامات اتفتحت عند الكل',gp.every(Boolean),gp.join(','));await sleep(3000);
 for(const x of ALL){ok(x.nm+': شريط الجلسة ظاهر فوق ورقة الجرامات',(await nsbar(x))==='ظاهر',await nsbar(x));await x.p.screenshot({path:'au/309_ورقة_'+x.nm+'.png'});}
 const gf=async(x)=>{const el=await x.p.$('#g3shell iframe');return el&&await el.contentFrame();};
 const pages=await (await gf(h)).evaluate(()=>S.page);const tgt=pages?0:1;await (await gf(h)).evaluate((t)=>{S.page=t;draw();},tgt);await sleep(2500);
 for(const x of MEM){const f=await gf(x);ok(x.nm+': اليوم جوه ورقة الجرامات زي المحاضر',f&&(await f.evaluate(()=>S.page))===tgt,f&&await f.evaluate(()=>S.page));}
 await ev(h,()=>document.getElementById('g3shell').zsEnd());
 const gc=[];for(const x of MEM)gc.push(await until(()=>ev(x,()=>!document.querySelector('#g3shell')),6000));ok('ورقة الجرامات اتقفلت عند الكل',gc.every(Boolean));
 // 6) «مهامي» مستخبي في الجلسة
 for(const x of MEM)ok(x.nm+': «مهامي» مايغطّيش الخطة في الجلسة',await ev(x,()=>{const e=document.getElementById('tdfab');return !e||getComputedStyle(e).display==='none';}));
 ok('مفيش أخطاء جافاسكربت',!errs.length,errs.slice(0,3).join(' | '));
 console.log(out.join('\n'));console.log(out.filter(s=>s.startsWith('PASS')).length+'/'+out.length);await b.close();process.exit(out.some(s=>s.startsWith('FAIL'))?1:0);
})().catch(e=>{console.log(out.join('\n'));console.error('CRASH',e.message);process.exit(2)});
