process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// 2.13: تعديل الخطة داخل آخر خطوة في مسار الإنشاء (طلب المالك) — نظام الجرامات ونظام الحصص، بلا خروج إلى تبويب «الخطة»
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  // الجرامات
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180 }); DPApp.A.genOpen(4); }); await p.waitForSelector('.genplan');
  assert.strictEqual(await p.locator('.genedit').count(), 0); await p.click('.genplan [data-a="genBuild"]'); await p.waitForSelector('.genedit [data-ag]');
  assert.strictEqual(await p.locator('main [data-a="tab"][data-v="plan"]').count(), 0); assert.strictEqual(await p.locator('.genedit .genpnav button').count(), 7);
  ok('الجرامات: بعد التوليد يظهر «عدّل الخطة هنا» بأيام الخطة السبعة وأصناف اليوم بالجرام، بلا زر يخرج إلى تبويب «الخطة»');
  const sel = '.genedit [data-ag="0,0,0"]'; await p.fill(sel, '123'); await p.press(sel, 'Tab'); await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).plan.days[0].meals[0].items[0].g === 123);
  assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'gen'); assert.strictEqual(await p.inputValue(sel), '123'); await p.waitForSelector('.genedit [data-a="athLock"]');
  ok('تعديل جرام صنف (123) يُحفظ ويُقفل 🔒 والأخصائي باقٍ في المسار');
  await p.click('.genedit .genpnav [data-v="2"]'); await p.waitForSelector('.genedit [data-ag="2,0,0"]'); assert(/الثلاثاء/.test(await p.textContent('.genplan .a212bar .a212bd')));
  await p.click('.genplan .a212bar [data-a="athDay"][data-v="3"]'); await p.waitForSelector('.genedit [data-ag="3,0,0"]'); assert(/الأربعاء/.test(await p.textContent('.genedit .genpnav button.on')));
  ok('التنقل بين الأيام من أزرار الأيام أو من شريط الأهداف (‹ ›) — الاثنان متزامنان');
  await p.click('.genedit .a212cd summary'); await p.check('.genedit .a212cd [data-cd="5"]'); await p.click('.genedit [data-a="athCopyDay"]'); await p.waitForFunction(() => /نُسخت الوجبات/.test(document.body.textContent));
  let c = await C(); const nm = (d) => d.meals.map((m) => m.items.map((i) => i.n).join('|')).join('/'); assert.strictEqual(nm(c.plan.days[5]), nm(c.plan.days[3])); assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'gen');
  ok('«انسخ وجبات هذا اليوم إلى…» يعمل من داخل المسار');
  await p.click('.genfoot [data-a="genStep"][data-v="5"]'); await p.waitForSelector('.gensend'); ok('«التالي: الإرسال» أسفل المحرّر');
  // الحصص
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'أنثى', age: 30, weight: 75, height: 165, goal: DATA.settings.goals[2][0], activity: DATA.settings.activity[2][0] }); DPApp.A.gen(); });
  await p.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan && c.plan.phr; }); await p.evaluate(() => DPApp.A.genOpen(5)); await p.waitForSelector('.genedit [data-le]');      // 2.47: صفحات الخطة في ⑤
  assert.strictEqual(await p.locator('main [data-a="tab"][data-v="plan"]').count(), 0); assert.strictEqual(await p.locator('.genedit .genpnav button').count(), 8);
  const le = await p.getAttribute('.genedit [data-le]', 'data-le'), v0 = +(await p.inputValue('.genedit [data-le="' + le + '"]')), v1 = v0 + 1;
  await p.fill('.genedit [data-le="' + le + '"]', String(v1)); await p.press('.genedit [data-le="' + le + '"]', 'Tab'); await p.waitForFunction(([s, v]) => document.querySelector(s) && +document.querySelector(s).value === v, ['.genedit [data-le="' + le + '"]', v1]);
  assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'gen'); ok('الحصص: «عدّل الخطة هنا» بأيام الخطة و«تقسيم الحصص»، وتعديل عدد حصص صنف (' + v0 + '→' + v1 + ') داخل المسار');
  await p.click('.genedit .genpnav [data-v="grp"]'); await p.waitForFunction(() => document.querySelector('.genedit .genpnav button.on').dataset.v === 'grp'); ok('«تقسيم الحصص» يُفتح داخل المسار');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات تعديل الخطة داخل المسار 2.13');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
