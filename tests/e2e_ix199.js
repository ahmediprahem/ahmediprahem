// 1.99 البند 1: «طبيعة عمل العميل» و«شكل النظام الذي يريده العميل» بجانب «نظام عملك» في «الاستقبال والتاريخ»، ورغبة العميل تظهر اقتراحاً في «② النظام والشكل»
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'سارة'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.prof = { job: 'محاسبة، جلوس طويل' }; DPApp.A.tab('client'); });
  await p.waitForSelector('.ix169');
  const ids = await p.$$eval('.ix169 [data-ix]', (x) => x.map((e) => e.dataset.ix)), i = ids.indexOf('x_work');
  assert(i >= 0); assert.deepStrictEqual(ids.slice(i, i + 2), ['x_work', 'x_shape']); assert(ids.indexOf('x_job') > i); ok('«شكل النظام» بعد «نظام عملك» مباشرة، و«طبيعة العمل» في «عنك أكثر» (2.04)');
  assert.strictEqual(await p.inputValue('#ix-x_job'), 'محاسبة، جلوس طويل'); ok('طبيعة العمل تمتلئ مما كتبه العميل في «زنها» (أكمل ملفك)');
  await p.fill('#ix-x_job', 'معلمة'); await p.press('#ix-x_job', 'Tab'); await p.selectOption('#ix-x_shape', 'كل يوم مختلف'); await p.waitForTimeout(200);
  const ix = await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).ix); assert.strictEqual(ix.x_job, 'معلمة'); assert.strictEqual(ix.x_shape, 'كل يوم مختلف');
  assert.deepStrictEqual(await p.$$eval('#ix-x_shape option', (x) => x.map((o) => o.textContent).slice(1)), ['يوم واحد ثابت يتكرر', 'كل يوم مختلف', 'الفطور والعشاء ثابتان والغداء متغير']); ok('تعديل الأخصائي يُحفظ، وخيارات شكل النظام الثلاثة');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'أنثى', age: 30, weight: 70, height: 165, activity: c.activity || 'متوسط', goal: c.goal || 'ثبات' }); c.gen = c.gen || {}; c.gen.week = 'fixed'; DPApp.A.genOpen(2); });
  await p.waitForSelector('.genwish'); assert(/كل يوم مختلف/.test(await p.textContent('.genwish')));
  await p.click('.genwish [data-a="genWish"]'); await p.waitForTimeout(200);
  assert.strictEqual(await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).gen.week), 'var'); assert(/✓/.test(await p.textContent('.genwish')));
  ok('«② النظام والشكل»: رغبة العميل اقتراح، و«اختره» يحدد «متغير» (القرار للأخصائي)');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.ix.x_shape = 'الفطور والعشاء ثابتان والغداء متغير'; DPApp.A.genOpen(2); });
  await p.waitForSelector('.genwish'); assert(!(await p.$('.genwish [data-a="genWish"]')) && /ثبّت الفطور والعشاء/.test(await p.textContent('.genwish'))); ok('رغبة «الفطور والعشاء ثابتان» تظهر تذكيراً بلا تغيير تلقائي');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات البند 1 (1.99)'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
