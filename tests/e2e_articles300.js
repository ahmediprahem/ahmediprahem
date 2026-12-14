// 3.00 مقالات زنها: لوحة «اليوم» المتحركة (صورة وعنوان وزر «اقرأ»، تتقلب كل 8 ثوانٍ وتقف مع «تقليل الحركة»، إخفاء وإرجاع)، ورف «مقالات زنها» أول المكتبة، وقارئ المقال
const assert=require('assert'),path=require('path'),fs=require('fs'),http=require('http'),d1=require('./d1_shim.js'),{fileUrl,TMP}=require('./_tmp.js'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
let n=0;const ok=m=>{n++;console.log('✔',m);};
(async()=>{
 const wf=path.join(TMP,'site_worker_ncp.mjs');fs.copyFileSync(path.resolve(__dirname,'../worker/site/index.mjs'),wf);for(const f of fs.readdirSync(path.resolve(__dirname,'../worker/site')).filter(f=>f.endsWith('.mjs')&&f!=='index.mjs'))fs.copyFileSync(path.resolve(__dirname,'../worker/site',f),path.join(TMP,f));const W=await import(fileUrl(wf));
 const db=d1();await db.prepare('CREATE TABLE specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)').run();
 await db.prepare('CREATE TABLE spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))').run();
 for(const s of fs.readFileSync(path.resolve(__dirname,'../worker/site/nc_library.sql'),'utf8').split(';').map(x=>x.trim()).filter(Boolean))await db.prepare(s).run();
 const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),pub=await crypto.subtle.exportKey('jwk',kp.publicKey),priv=await crypto.subtle.exportKey('jwk',kp.privateKey);
 const PUB=path.resolve(__dirname,'../worker/site/public');let html=fs.readFileSync(path.join(PUB,'index.html'),'utf8');html=html.replace(/window\.TRIAL_PUB=\{[^;]*\};/,'window.TRIAL_PUB='+JSON.stringify(pub)+';');
 const ty={'.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.svg':'image/svg+xml'};
 const env={ADB:db,SESSION_KEY:'e2e-session-key-abcdefghijklmnop',TRIAL_PRIV:JSON.stringify(priv),GOOGLE_CID:'x',ASSETS:{fetch:async(r)=>{const u=new URL(r.url||r);let p=decodeURIComponent(u.pathname);if(p==='/'||p==='/index.html')return new Response(html,{headers:{'content-type':ty['.html']}});let f=path.join(PUB,p);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f+='.html';if(!fs.existsSync(f))return new Response('nf',{status:404});return new Response(fs.readFileSync(f),{headers:{'content-type':ty[path.extname(f)]||'application/octet-stream'}});}}};
 W._test.setVerifier(()=>null);W._test.setGoogle(t=>t==='tok-mona'?{email:'mona@x.com',name:'د. منى'}:null);
 const srv=http.createServer(async(q,r)=>{const ch=[];for await(const c of q)ch.push(c);let res;try{res=await W.default.fetch(new Request('https://127.0.0.1'+q.url,{method:q.method,headers:q.headers,body:['GET','HEAD'].includes(q.method)?undefined:Buffer.concat(ch)}),env);}catch(e){r.writeHead(500);return r.end(String(e));}const h={};res.headers.forEach((v,k)=>{h[k]=k==='set-cookie'?v.replace('; Secure',''):v;});r.writeHead(res.status,h);r.end(Buffer.from(await res.arrayBuffer()));});
 await new Promise(x=>srv.listen(0,'127.0.0.1',x));const URL0='http://127.0.0.1:'+srv.address().port+'/';

 const b=await chromium.launch();
 const appSrc=s0=>0;
 async function appPage(w,h,dev){const ctx=await b.newContext(dev||{viewport:{width:w,height:h}});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));p.on('dialog',d=>d.accept());
  await p.route(/\/api\/lic(\?|$)/,async rt=>{const r=await rt.fetch();let j;try{j=await r.json();}catch(e){return rt.fulfill({response:r});}if(j&&j.ok){j.needProf=0;j.needWa=0;}rt.fulfill({response:r,json:j});});
  await p.route(/\/api\/nc\/rooms(\?|$)/,rt=>rt.request().method()==='GET'?rt.fulfill({json:{rooms:[]}}):rt.continue());
  await p.route(/hissati\.ah6171317\.workers\.dev/,rt=>rt.abort());
  await p.route('https://accounts.google.com/**',rt=>rt.fulfill({status:200,contentType:'application/javascript',body:'window.google={accounts:{id:{initialize:function(o){window.__gopt=o},renderButton:function(el){el.innerHTML="<button id=\\"gfake\\">G</button>"}}}}'}));
  await p.goto(URL0);await p.waitForSelector('#gbtn #gfake');await p.evaluate(()=>window.__zgCred({credential:'tok-mona'}));
  await p.waitForSelector('#ep');await p.waitForTimeout(300);await p.fill('#ep','Mona#Pass2026');if(await p.$('#ep2'))await p.fill('#ep2','Mona#Pass2026');await p.click('#ebtn');
  await p.waitForSelector('aside .sidebtn',{state:'attached'});return p;}
 const home=async p=>{await p.evaluate(()=>DPApp.A.home());await p.waitForSelector('.home.zh');};
 const A=await appPage(1280,860);await home(A);await A.waitForSelector('.zart');await A.waitForTimeout(600);
 const c=await A.evaluate(()=>{const z=document.querySelector('.zart'),on=z.querySelector('.zart-s.on'),h=on.querySelector('.zart-h'),im=on.querySelector('img');return {n:z.querySelectorAll('.zart-s').length,on:z.querySelectorAll('.zart-s.on').length,dots:z.querySelectorAll('.zart-d button').length,title:h.textContent,col:getComputedStyle(h).color,img:im&&im.complete&&im.naturalWidth,hgt:z.getBoundingClientRect().height,after:z.previousElementSibling.classList.contains('zhw'),btn:on.querySelector('.zart-b').textContent};});
 assert(c.n===6&&c.on===1&&c.dots===6&&c.after,JSON.stringify(c));assert.strictEqual(c.col,'rgb(255, 255, 255)');assert(c.img>=800,'صورة المقال ما اتحمّلتش');assert(c.hgt>=170&&c.hgt<=240,c.hgt);assert(/اقرأ/.test(c.btn));
 ok('اللوحة تحت الترحيب: 6 مقالات، واحد ظاهر بصورته وعنوانه الأبيض وزر «اقرأ ←» ('+Math.round(c.hgt)+'px)');
 const R=await appPage(1280,860);await R.emulateMedia({reducedMotion:'reduce'});await home(R);await R.waitForSelector('.zart');
 const idx=p=>p.evaluate(()=>[].indexOf.call(document.querySelectorAll('.zart-s'),document.querySelector('.zart-s.on')));
 await A.mouse.move(5,5);const [i0,r0]=[await idx(A),await idx(R)];await A.waitForTimeout(9500);const [i1,r1]=[await idx(A),await idx(R)];
 assert(i1!==i0,'اللوحة ما اتقلبتش بعد 9 ثوانٍ');assert.strictEqual(r1,r0,'اللوحة اتحركت مع «تقليل الحركة»');ok('بتتقلب لوحدها كل 8 ثوانٍ، وثابتة مع «تقليل الحركة»');
 await A.click('.zart-d button:nth-child(3)');assert.strictEqual(await idx(A),2);await A.hover('.zart');const ih=await idx(A);await A.waitForTimeout(9000);assert.strictEqual(await idx(A),ih,'اتقلبت والماوس عليها');ok('النقط بتنقّل، والمرور بالماوس بيوقّفها');
 const want=await A.evaluate(()=>document.querySelector('.zart-s.on .zart-h').textContent);await A.click('.zart-s.on .zart-b');await A.waitForSelector('#nc .zl dialog[open] .za h2');await A.waitForTimeout(500);
 const a=await A.evaluate(()=>{const d=document.querySelector('#nc .zl dialog[open]'),im=d.querySelector('.za figure img');return {hash:location.hash,h:d.querySelector('.za h2').textContent,img:im&&im.naturalWidth,txt:d.textContent,sec:d.querySelectorAll('.za h3').length,refs:/المراجع/.test(d.textContent)};});
 assert.strictEqual(a.h,want);assert(/^#nc\/library\/z[ac]\d\d$/.test(a.hash),a.hash);assert(a.img>=1600&&a.sec>=5&&a.refs,JSON.stringify(a).slice(0,200));assert(!/للمراجعة|ملاحظات للمراجعة|&gt;/.test(a.txt),'علامات المسودة ظاهرة');
 ok('«اقرأ ←» بيفتح المقال نفسه في المكتبة بصورته الكبيرة وأقسامه ومراجعه، ومن غير ملاحظات المسودة');
 if(process.env.SHOT)await A.screenshot({path:process.env.SHOT+'_reader.png'});
 await A.click('#nc dialog [data-z=close]');await A.waitForTimeout(300);
 if(process.env.SHOT){await A.evaluate(()=>{const d=document.querySelector('#nc .zl');(d.scrollingElement||d).scrollTop=0;});await A.screenshot({path:process.env.SHOT+'_shelf.png'});}
 const sh=await A.evaluate(()=>{const s=document.querySelector('#nc .zl-results section, #nc #zl-results section');return {h:s.querySelector('h2').textContent,n:s.querySelectorAll('.zl-tile').length,img:s.querySelectorAll('.zl-art img').length};});
 assert(/مقالات زنها/.test(sh.h)&&sh.n===22&&sh.img===22,JSON.stringify(sh));ok('أول رف في المكتبة «مقالات زنها» فيه 22 مقال بأغلفة صورهم');
 await A.fill('#zl-q','بوتاسيوم');await A.waitForTimeout(300);assert(await A.$$eval('#nc .zl-tile',t=>t.some(x=>/البوتاسيوم 6/.test(x.textContent))));ok('البحث في المكتبة بيلاقي كلام جوه المقالات');
 await A.evaluate(()=>{history.back();});await A.waitForTimeout(600);await A.evaluate(()=>{const n=document.getElementById('nc');if(n&&!n.hidden)history.back();});await A.waitForTimeout(600);
 await home(A);await A.click('.zart-x');assert(!(await A.$('.zart')));await home(A);await A.waitForTimeout(200);assert(!(await A.$('.zart')),'اللوحة رجعت بعد الإخفاء');
 await A.evaluate(()=>document.querySelector('[data-a=ncOpen]').click());await A.waitForSelector('#nc .cs-hero');await A.click('#nc [data-nc=library]');await A.waitForSelector('#nc [data-z=artOn]');await A.click('#nc [data-z=artOn]');
 assert.strictEqual(await A.evaluate(()=>localStorage.getItem('zn_art_off')),null);await A.evaluate(()=>history.go(-2));await A.waitForTimeout(800);await home(A);assert(await A.$('.zart'));ok('زر × بيخفي اللوحة ويفضل مخفي، وبترجع من زر في المكتبة');
 assert.deepStrictEqual(A.errs.concat(R.errs),[]);ok('لا أخطاء في الصفحة');
 await db.prepare('UPDATE specialists SET devmax=9').run();
 const M=await appPage(0,0,require('playwright').devices['iPhone 13']);await home(M);await M.waitForSelector('.zart');await M.waitForTimeout(500);
 const m=await M.evaluate(()=>{const z=document.querySelector('.zart').getBoundingClientRect(),i=document.querySelector('.zart-s.on .zart-i').getBoundingClientRect(),t=document.querySelector('.zart-s.on .zart-t').getBoundingClientRect();return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,l:z.left,r:z.right,imgTop:i.bottom<=t.top+1};});
 assert(m.sw<=m.cw&&m.l>=0&&m.r<=m.cw&&m.imgTop,JSON.stringify(m));ok('الموبايل: الصورة فوق والكلام تحتها، ومفيش حاجة خارجة عن الشاشة');
 if(process.env.SHOT){await A.evaluate(()=>window.scrollTo(0,0));await A.screenshot({path:process.env.SHOT+'_desk.png'});await M.screenshot({path:process.env.SHOT+'_phone.png'});}
 assert.deepStrictEqual(M.errs,[]);
 await b.close();srv.close();console.log('\nنجح '+n+' اختبارات مقالات زنها 3.00');
})().catch(e=>{console.log('✘',String(e&&e.stack||e).slice(0,1500));process.exit(1);});
