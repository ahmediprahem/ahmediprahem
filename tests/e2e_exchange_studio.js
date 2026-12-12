const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
(async () => {
 const b=await chromium.launch(), errors=[];
 try {
  const p=await b.newPage({viewport:{width:1440,height:900}});
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('dialog',d=>d.accept());
  await p.goto(fileUrl(path.resolve(__dirname,'../admin.html')));
  await login(p);
  await p.evaluate(() => DPApp.A.genNew()); await p.fill('[data-f="name"]', 'أحمد'); await p.selectOption('[data-f="sex"]', 'ذكر'); await p.fill('[data-f="age"]', '40'); await p.fill('[data-f="weight"]', '95'); await p.fill('[data-f="height"]', '178'); await p.press('[data-f="height"]', 'Tab');
  await require('./need48_helper')(p, 'goal', 2); await require('./need48_helper')(p, 'activity', 1);
  await p.evaluate(() => { DPApp.A.f246Go(1); DPApp.A.genStep(3); }); await p.waitForSelector('[data-a="f246Fast"]'); await p.click('[data-a="f246Fast"]'); await p.waitForSelector('.gensend:not(.gen-st-none)');
  const open='[data-a="exStudioOpen"]', selector='iframe[title="استوديو الحصص"]';
  await p.click(open);
  const frame=p.frameLocator(selector);
  await frame.locator('#meal0 .food .actions button[title="تثبيت"]').first().click();
  await frame.locator('#applyStudio').click();
  await p.waitForSelector(selector,{state:'detached'});
  assert(await p.evaluate(()=>DPApp.S.clients.find(c=>c.code===DPApp.S.cur).plan.exchangeEdited));
  await p.setViewportSize({width:390,height:844});
  await p.click(open);
  await frame.locator('#meal0 .food .actions button[title="إلغاء التثبيت"]').first().waitFor();
  assert(await frame.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1));
  await frame.getByRole('button',{name:'إغلاق',exact:true}).first().click();
  await p.waitForSelector(selector,{state:'detached'});
  assert.deepStrictEqual(errors,[]);
  console.log('PASS: fast generation, studio save, mobile reopen and exit');
 } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
