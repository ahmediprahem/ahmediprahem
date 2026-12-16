// 3.06: «مطبخ الورقة» V8.1 + عارض 3D V8.2 في التطبيق الحقيقي (المعاينة/المحلي = شغّال). يحتاج سيرفر محلي (tests/nc-session/setup.sh) على 127.0.0.1:8798
// Day 02: لو مفيش خادم محلي على 8798 الاختبار بيجهّزه بنفسه (tests/_local_site.js)، وcookie.js من tests/nc-video لو ماتحددش مجلد
const {chromium}=require('playwright'),path=require('path'),ck=require(process.argv[2]?path.resolve(process.argv[2],'cookie.js'):path.join(__dirname,'nc-video','cookie.js')),B='http://127.0.0.1:8798',out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+x:''));
(async()=>{const site=await require('./_local_site.js')(B),b=await chromium.launch();
for(const [nm,vp] of [['كمبيوتر',{width:1366,height:900}],['موبايل',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp});await c.addCookies(ck('host@x.com').split('; ').map(kv=>{const i=kv.indexOf('=');return {name:kv.slice(0,i),value:kv.slice(i+1),url:B}}));
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(B+'/');await p.waitForSelector('#ep');await p.fill('#ep','Test-pass-12345');await p.click('#ebtn');await p.waitForFunction(()=>getComputedStyle(document.getElementById('app')).display!=='none',null,{timeout:20000});await p.waitForTimeout(800);
 await p.evaluate(()=>{localStorage.setItem('zp_g301','0');DPApp.A.new('ath')});await p.waitForSelector('#atg');
 for(const [k,v] of [['name','تجربة المطبخ'],['age','32'],['weight','80'],['height','175']])await p.fill(`[data-f="${k}"]`,v);
 await p.press('[data-f="height"]','Tab');await p.click('button:has-text("أنشئ الخطة")');await p.check('[data-gsrev]');await p.click('[data-a="gsPaper3"]');
 const f=await (await p.waitForSelector('#g3shell iframe',{timeout:20000})).contentFrame();await f.waitForSelector('.phases',{timeout:20000});
 ok(nm+': المطبخ شغّال في المعاينة/المحلي',await f.evaluate(()=>zkEnabled===true));
 await f.evaluate(()=>{go(1);setCounts(0);build('demo');go(2)});await f.waitForTimeout(800);
 await f.evaluate(()=>dishes());await f.waitForTimeout(1200);
 ok(nm+': «مطبخ الورقة» اتفتح',await f.evaluate(()=>!!document.querySelector('dialog[open], .zdialog, #zkKitchen, .modal')),await f.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id||d.className).join(',')));
 await p.screenshot({path:'/tmp/claude-0/s/795438803969/scratchpad/k_'+vp.width+'_kitchen.png'});
 await f.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close())});await f.waitForTimeout(300);
 await f.evaluate(()=>zpOpen(D.foods.findIndex(x=>x.id==='P035'),150));await f.waitForSelector('#zpGuide');
 await f.evaluate(()=>{const g=document.querySelector('#zpG');g.value=150;g.dispatchEvent(new Event('input',{bubbles:true}));});await f.waitForTimeout(500);
 const href=await f.evaluate(()=>{const a=document.querySelector('#zpGuide .zp3d');return a?a.href:''});
 ok(nm+': لينك «شوفها 3D» للدجاج بالوزن',/\/grams-3d\.html#f=P035&g=150$/.test(href)&&href.startsWith(B),href);
 await p.screenshot({path:'/tmp/claude-0/s/795438803969/scratchpad/k_'+vp.width+'_guide.png'});
 const v=await c.newPage(),verr=[];v.on('pageerror',e=>verr.push(e.message));let net=[];v.on('request',r=>{if(!r.url().startsWith(B)&&!/^(data|blob):/.test(r.url()))net.push(r.url())});
 await v.goto(href);await v.waitForTimeout(2500);
 const st=await v.evaluate(()=>({name:document.getElementById('name').textContent,g:document.getElementById('grams').value,sw:document.documentElement.scrollWidth}));
 ok(nm+': العارض فتح على صدر دجاج 150 جم',st.name.indexOf('دجاج')>=0&&st.g==='150'&&st.sw<=vp.width,JSON.stringify(st));
 await v.screenshot({path:'/tmp/claude-0/s/795438803969/scratchpad/k_'+vp.width+'_3d.png'});
 await v.goto(B+'/grams-3d.html#f=P001&g=9999');await v.waitForTimeout(1500);
 ok(nm+': وزن أكبر من الحد بيتقص وبيظهر تنبيه',await v.evaluate(()=>+document.getElementById('grams').value<9999&&document.getElementById('msg').textContent.length>0));
 ok(nm+': العارض مابيطلبش أي حاجة من النت ومفيش أخطاء',!net.length&&!verr.length,JSON.stringify(net.concat(verr)).slice(0,200));
 ok(nm+': مفيش أخطاء في التطبيق',!errs.length,JSON.stringify(errs).slice(0,300));
 await c.close();}
const bad=out.filter(x=>x.startsWith('FAIL'));console.log(out.join('\n'));console.log(bad.length?'✘ SOME FAIL':'ALL PASS');await b.close();await site.stop();
 if(bad.length)process.exit(1);else console.log('نجح '+out.length+' فحوص (3.06 مطبخ الورقة)');})().catch(e=>{console.error('✘',e);process.exit(1)});      /* Day 02: FAIL كان بيخرج 0 فـrun_all كان بيعدّه ناجح */
