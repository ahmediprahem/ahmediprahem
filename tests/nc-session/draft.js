// 3.05: المكتوب في فورم الحالة مايتمسحش لما حد يدخل/يخرج، والخانات الافتراضية، وشكل زرار البداية
const {chromium,devices}=require('playwright'),ck=require('./cookie.js'),B='http://127.0.0.1:8798',out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));
(async()=>{const H=ck('host@x.com');const r=await (await fetch(B+'/api/nc/rooms',{method:'POST',headers:{cookie:H,'content-type':'application/json'},body:JSON.stringify({title:'فحص الفورم',type:'case',comm:'clinical',aud:'all',priv:'public',dur:60})})).json();const id=r.id||r.room.id;
const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const join=async(em,o)=>{const c=await b.newContext(o);await c.addCookies(ck(em).split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));const p=await c.newPage();await p.route('**/api/nc/room/*/av?*',rt=>rt.fulfill({contentType:'application/json',body:'{"ok":true,"via":"mesh","ice":[]}'}));
 await p.goto(B+'/');await p.waitForSelector('#ep');await p.fill('#ep','Test-pass-12345');await p.click('#ebtn');await p.waitForFunction(()=>getComputedStyle(document.getElementById('app')).display!=='none',null,{timeout:20000});await p.waitForTimeout(800);await p.evaluate((i)=>ncSesT.go('#nc/r/'+i),id);await p.waitForSelector('#ncroom',{timeout:20000});await p.waitForTimeout(1200);return {c,p};};
for(const [nm,o] of [['كمبيوتر',{viewport:{width:1366,height:820}}],['موبايل',{...devices['iPhone 13']}]]){
 const h=await join('host@x.com',o);
 const fab=await h.p.evaluate(()=>{const s=getComputedStyle(document.querySelector('.ns-fab'));return s.backgroundColor+' r='+s.borderRadius;});ok(nm+': زرار «ابدأ جلسة خطة» ليه خلفية',!/rgba\(0, 0, 0, 0\)/.test(fab)&&fab.indexOf('r=0px')<0,fab);
 await h.p.click('.ns-fab');await h.p.waitForSelector('#ns_ti');
 const labels=await h.p.$$eval('.ns-fr .ns-fl',a=>a.map(e=>e.value));ok(nm+': الخانات الافتراضية من غير السن والنشاط',JSON.stringify(labels)===JSON.stringify(['الشكوى','الأمراض والأدوية','التحاليل']),labels.join('، '));
 await h.p.fill('#ns_ti','حالة تجربة');await h.p.fill('#ns_st','قصة مكتوبة');await h.p.locator('.ns-fr .ns-fv').first().fill('صداع');await h.p.click('#ns_rec');
 await h.p.click('.ns-lead');  // سيب الكتابة
 const m=await join('mona@x.com',{viewport:{width:1200,height:800}});await h.p.waitForTimeout(1500);await m.c.close();await h.p.waitForTimeout(1500);
 const v=await h.p.evaluate(()=>[document.getElementById('ns_ti').value,document.getElementById('ns_st').value,document.querySelector('.ns-fr .ns-fv').value,document.getElementById('ns_rec').checked]);
 ok(nm+': المكتوب فضل بعد ما حد دخل وخرج',v[0]==='حالة تجربة'&&v[1]==='قصة مكتوبة'&&v[2]==='صداع'&&v[3]===true,JSON.stringify(v));
 await h.p.click('[data-ns-a="close"]');await h.p.click('.ns-fab');await h.p.waitForSelector('#ns_ti');
 ok(nm+': المكتوب فضل بعد قفل الشباك وفتحه',await h.p.evaluate(()=>document.getElementById('ns_ti').value==='حالة تجربة'&&document.querySelector('.ns-fr .ns-fv').value==='صداع'));
 if(nm==='كمبيوتر'){await h.p.click('[data-ns-a="start"]');await h.p.waitForFunction(()=>ncSesT.ns().s&&ncSesT.ns().s.on,null,{timeout:8000});
  ok('بدأت الجلسة بالحالة المكتوبة',await h.p.evaluate(()=>ncSesT.ns().s.kase.title==='حالة تجربة'));
  await h.p.evaluate(()=>ncSesT.toPlan());await h.p.waitForTimeout(2500);
  ok('«انقل للخطة» من غير سن/وزن: العميل التدريبي اتفتح',await h.p.evaluate(()=>{const c=ncSesT.pc();return !!c&&/^TR-/.test(c.code);}));
  await h.p.screenshot({path:'guide/x_toplan_nodata.png'});
  await h.p.evaluate(()=>ncSesT.tx({op:'end'}));await h.p.waitForTimeout(800);}
 await h.c.close();}
console.log(out.join('\n'));console.log(out.some(x=>x.startsWith('FAIL'))?'SOME FAIL':'ALL PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
