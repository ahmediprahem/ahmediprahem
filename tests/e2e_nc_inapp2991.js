// 2.99.1 كوفي داخل «زنها Pro» الحقيقي (خادم الموقع + D1 شيم، الثيم الفاتح الافتراضي): ألوان عناوين التصميم، صندوق الفنجان، وزر الرجوع داخل كوفي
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
 const A=await appPage(1280,860);
 assert.strictEqual(await A.evaluate(()=>document.documentElement.dataset.tone),'light');
 await A.evaluate(()=>document.querySelector('[data-a=ncOpen]').click());await A.waitForSelector('#nc .cs-hero');await A.waitForTimeout(500);
 const g=await A.evaluate(()=>{const h=document.querySelector('#nc .cs-hero'),t=h.querySelector('h1'),art=h.querySelector('.cs-art');return {h1:getComputedStyle(t).color,hero:getComputedStyle(h).color,f1:getComputedStyle(t).fontFamily,fh:getComputedStyle(h).fontFamily,heroH:h.getBoundingClientRect().height,artBg:getComputedStyle(art).backgroundColor,artH:art.getBoundingClientRect().height,aside:!!h.querySelector('aside')};});
 assert.strictEqual(g.h1,g.hero,'لون عنوان كوفي اتغيّر بثيم التطبيق: '+g.h1);assert.strictEqual(g.f1,g.fh,'خط عنوان كوفي اتغيّر');ok('عنوان صالون كوفي بلون وخط التصميم رغم الثيم الفاتح ('+g.h1+')');
 assert(!g.aside&&g.artBg==='rgba(0, 0, 0, 0)'&&g.artH<260&&g.heroH<400,JSON.stringify(g));ok('صندوق الفنجان شفاف وارتفاع الواجهة كالتصميم ('+Math.round(g.heroH)+'px)');
 const st=()=>A.evaluate(()=>{const n=document.getElementById('nc');return [location.hash,!!n&&!n.hidden];});
 await A.click('#nc [data-nc=library]');await A.waitForTimeout(800);assert.deepStrictEqual(await st(),['#nc/library',true]);
 await A.goBack();await A.waitForTimeout(800);assert.deepStrictEqual(await st(),['#nc',true],'الرجوع من المكتبة قفل كوفي');
 await A.click('#nc .cs-tile[data-v=study]');await A.waitForTimeout(800);assert.deepStrictEqual(await st(),['#nc/desk/study',true]);
 await A.goBack();await A.waitForTimeout(800);assert.deepStrictEqual(await st(),['#nc',true],'الرجوع من الاستوديو قفل كوفي');
 await A.goBack();await A.waitForTimeout(800);const e=await st();assert(!e[1]&&!/^#nc/.test(e[0]),JSON.stringify(e));ok('زر الرجوع: المكتبة/الاستوديو ← الصالون ← خروج من كوفي للتطبيق');
 const cv=await A.evaluate(()=>{const n=document.getElementById('nc'),e=document.elementFromPoint(640,450);return [getComputedStyle(n).display,!!(e&&e.closest('#nc'))];});assert.deepStrictEqual(cv,['none',false],'طبقة كوفي المقفولة لسه مغطية التطبيق');ok('3.00: بعد قفل كوفي الطبقة بتختفي فعلاً والتطبيق بيستقبل الضغط');
 assert.deepStrictEqual(A.errs,[],A.errs.join(' | '));ok('لا أخطاء في الصفحة');
 await db.prepare('UPDATE specialists SET devmax=9').run();      /* أجهزة اختبار إضافية (الجوال) للحساب نفسه */
 for(const dev of [require('playwright').devices['iPhone 13'],{viewport:{width:360,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:2}]){
  const M=await appPage(0,0,dev);await M.waitForTimeout(1200);const w=()=>M.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth,document.getElementById('hd').scrollWidth]);
  let [sw,cw,hw]=await w();assert(sw<=cw&&hw<=cw,'الصفحة أعرض من الجوال: '+[sw,cw,hw]);
  const lg=await M.evaluate(()=>document.querySelector('#hd .hlogo').getBoundingClientRect().width);assert(lg>=80,'الشعار صغير جدًا '+lg);
  await M.evaluate(()=>document.querySelector('[data-a=ncOpen]').click());await M.waitForSelector('#nc .cs-hero');await M.waitForTimeout(400);
  const hx=await M.evaluate(()=>{const r=document.querySelector('#nc .cs-hero').getBoundingClientRect();return [r.left,r.right,innerWidth];});assert(hx[0]>=0&&hx[1]<=hx[2],'كوفي متزاح على الجوال '+hx);
  ok('الجوال '+cw+'px: الرأس والصفحة بعرض الشاشة (الشعار '+Math.round(lg)+'px) وكوفي غير متزاح');assert.deepStrictEqual(M.errs,[],M.errs.join(' | '));await M.context().close();}
 await b.close();srv.close();console.log('\nنجح '+n+' اختبارات كوفي داخل التطبيق');process.exit(0);
})().catch(e=>{console.error('✘',e);process.exit(1);});
