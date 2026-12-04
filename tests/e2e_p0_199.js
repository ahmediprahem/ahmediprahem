// 1.99 المرحلة 0: القوائم المنسدلة في «البيانات» تظهر (لا تُقَصّ)، أيام التمرين يظهر المختار منها، و«خيارات الأصناف» تنفتح في «⚙ إعدادات التوليد»
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const shown = (d) => d.evaluate((d) => { const b = d.querySelector('.rdddb').getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + Math.min(12, b.height / 2)); return d.open && b.height > 20 && !!e && d.contains(e); });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'سارة'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('.cf151');
  const dds = await p.$$('.cf151 .cfsec[data-cfs="health"] details.rddd'); assert.strictEqual(dds.length, 2);
  for (const d of dds) { await (await d.$('summary')).click(); await p.waitForTimeout(150); assert(await shown(d), 'القائمة ظاهرة'); }
  await p.click('.cf151 .cfsec[data-cfs="health"] details.rddd[open] .rdddb input[type="checkbox"]'); await p.waitForTimeout(150);
  assert((await p.evaluate(() => ((c) => (c.conditions || []).length + (c.allergens || []).length)(DPApp.S.clients.find((x) => x.code === DPApp.S.cur)))) >= 1, 'الاختيار يُحفظ');
  ok('الحالة الصحية والحساسية والاستبعاد: القائمة تظهر فوق ما بعدها (لا يقصّها القسم)، والاختيار يُحفظ');
  const bg = (v) => p.$eval('.wdc[data-v="' + v + '"]', (e) => getComputedStyle(e).backgroundColor);
  const off = await bg(2); await p.click('.wdc[data-v="2"]'); await p.waitForTimeout(250);
  assert.deepStrictEqual(await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).wdays), [2]);
  const on = await bg(2); assert.notStrictEqual(on, off, 'لون المختار يختلف'); assert.strictEqual(await bg(3), off, 'غير المختار يبقى كما هو');
  assert.strictEqual(await p.$eval('.wdc[data-v="2"]', (e) => e.getAttribute('aria-pressed')), 'true'); assert(/✓/.test(await p.$eval('.wdc[data-v="2"]', (e) => getComputedStyle(e, '::before').content)));
  await p.click('.wdc[data-v="2"]'); await p.waitForTimeout(250); assert.strictEqual(await bg(2), off); ok('أيام التمرين: المختار ملوّن وعليه ✓، والضغط ثانية يلغيه');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'أنثى', age: 30, weight: 70, height: 165, activity: c.activity || 'متوسط', goal: c.goal || 'ثبات' }); DPApp.S.goOpen = true; DPApp.A.genOpen(2); });
  await p.waitForSelector('details.genopts2[open]'); const g = await p.$$('details.genopts2 details.rddd'); assert.strictEqual(g.length, 2);
  await (await g[0].$('summary')).click(); await p.waitForTimeout(150); await (await g[1].$('summary')).click({ timeout: 3000 }); await p.waitForTimeout(150);
  assert(await shown(g[1]), '«خيارات الأصناف» ظاهرة'); assert(await g[1].$('[data-bf="exotic"]')); ok('«⚙ إعدادات التوليد»: «خيارات الأصناف» تنفتح حتى لو فُتحت قائمة «التفصيل على المقاس» قبلها');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات المرحلة 0 (1.99)'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
