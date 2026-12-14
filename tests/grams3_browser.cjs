(async()=>{

const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),login=require('./auth_helper');
const html=fs.readFileSync('worker/site/public/grams-v3.html','utf8');
const b=await chromium.launch();
try{
 for(const width of [390,768,1040,1280,1440]){
   const p=await b.newPage({viewport:{width,height:950}});
   await p.setContent(html);await p.addScriptTag({path:'tests/grams3_ui.js'});
   await p.waitForFunction(()=>document.title.startsWith('PASS'),null,{timeout:12000});await p.close();
 }
 const p=await b.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(require('url').pathToFileURL(require('path').resolve('admin.html')).href);await login(p);
 await p.evaluate(html=>{
  const orig=window.fetch.bind(window);window.fetch=(u,o)=>u==='/grams-v3.html'?Promise.resolve(new Response(html)):u==='/api/grams-foods'?Promise.resolve(new Response('{"foods":[]}')):orig(u,o);
  localStorage.removeItem('zp_gs')
 },html);
 await p.evaluate(()=>DPApp.A.new('ath'));await p.waitForSelector('#atg');
 for(const [k,v] of [['name','اختبار الورقة'],['age','32'],['weight','80'],['height','175']])await p.fill(`[data-f="${k}"]`,v);
 await p.press('[data-f="height"]','Tab');await p.click('button:has-text("أنشئ الخطة")');
 await p.check('[data-gsrev]');await p.click('[data-a="gsPaper3"]');
 const f=await (await p.waitForSelector('#g3shell iframe')).contentFrame();
 await f.waitForSelector('.phases');
 await f.evaluate(()=>{go(1);setCounts(0);build('demo');go(3);simulate()});
 await p.waitForSelector('#g3shell',{state:'detached'});
 assert.deepEqual(await p.evaluate(()=>DPApp.S.clients.find(x=>x.code===DPApp.S.cur).plan.days.map(d=>d.meals.length)),[3,5,3,5,3,5,3]);
 await p.click('[data-a="gsPaper3"]');const r=await (await p.waitForSelector('#g3shell iframe')).contentFrame();
 await r.waitForSelector('#meal0');assert.equal(await r.locator('.sheet').count(),3);assert.deepEqual(errors,[]);
 console.log('PASS generated interface, profile, save and reopen')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
