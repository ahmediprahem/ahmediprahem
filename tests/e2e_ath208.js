process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// 2.08 (ج1 من خطة الجرامات): الجرام المكتوب يدوياً يُثبَّت 🔒 ولا يمسحه «ضبط الجرامات تلقائياً»، وفك التثبيت يعيده للضبط؛
// النشاط والهدف (من نظام الحصص) لا يظهران لعميل الجرامات؛ و«توزيع الوجبات» يعرض جرامات كل نسبة ومجموع كل عمود.
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180, activity: 'نشاط متوسط (3-5 أيام)', goal: 'ثبات', trainLink: true, carbMethod: 'load' }); });
  // ① ملخص العميل في المسار: بلا نشاط ولا هدف
  await p.evaluate(() => DPApp.A.newPlan()); await p.waitForSelector('.st170'); await p.click('.st170 [data-v="auto"]'); await p.waitForSelector('.gensteps.g171');
  await p.evaluate(() => DPApp.A.genOpen(1)); await p.waitForSelector('.gcsum'); const chips = await p.textContent('.gcsum'); assert(!/🏃|🎯|نشاط متوسط|ثبات/.test(chips), chips); ok('① لعميل الجرامات: لا يُعرض «النشاط» و«الهدف» (حقلا نظام الحصص)');
  // «توزيع الوجبات»: جرامات تحت كل نسبة ومجموع كل عمود
  await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('.amsum');      // 2.12: الجدول في المحطة ② («البيانات» ملخص)
  const sums = await p.$$eval('.amsum td b', (x) => x.slice(1).map((e) => e.textContent)); assert.deepStrictEqual(sums, ['100%', '100%', '100%', '100%', '100%', '100%'], sums.join());
  const g = { ui: await p.evaluate(() => document.querySelector('[data-am="2,train,1"]').parentNode.querySelector('.amg').textContent), eng: 123 };      // المحرك (Ath.mealTargets): أول يوم تدريب «ثقيل» كارب 6 جم/كجم × 82 = 492، ونصيب الغداء 25% = 123
  assert.strictEqual(g.ui, g.eng + ' جم'); ok('توزيع الوجبات: مجموع كل عمود 100% ✓، وتحت كل نسبة جراماتها مطابقة للمحرك (كارب الغداء يوم التدريب ' + g.ui + ')');
  await p.fill('[data-am="0,rest,0"]', '5'); await p.press('[data-am="0,rest,0"]', 'Tab'); await p.waitForFunction(() => /80%/.test(document.querySelector('.amsum').textContent));
  assert(await p.$('.amsum .amwarn')); ok('تغيير نسبة يجعل المجموع ظاهراً (80%) بتنبيه بدل التطبيع الصامت');
  // القفل: كتابة جرام ← 🔒 ← الضبط التلقائي يُبقيه ← فك القفل يعيده
  await p.evaluate(() => DPApp.A.gen()); await p.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan && c.plan.days && c.plan.days.length; }, null, { timeout: 15000 });
  await p.evaluate(() => DPApp.A.tab('plan')); await p.waitForSelector('.pnav button'); await p.locator('.pnav button').nth(1).click(); await p.waitForSelector('[data-ag]');
  const sel = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), d = c.plan.days[0]; for (let mi = 0; mi < d.meals.length; mi++) { const ii = d.meals[mi].items.findIndex((x) => x.role === 'c'); if (ii >= 0 && d.meals[mi].items.length > 1) return [mi, ii, d.meals[mi].items[ii].g]; } });
  const want = sel[2] + 40, q = '[data-ag="0,' + sel[0] + ',' + sel[1] + '"]'; await p.fill(q, String(want)); await p.press(q, 'Tab');
  await p.waitForSelector('[data-a="athLock"][data-d="0"][data-m="' + sel[0] + '"][data-i="' + sel[1] + '"]');
  await p.click('[data-a="athRefit"][data-d="0"][data-m="' + sel[0] + '"]');
  const it = await p.evaluate((s) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan.days[0].meals[s[0]].items.find((x) => x.lock); }, sel); assert(it && it.g === want, JSON.stringify(it));
  ok('الجرام المكتوب يدوياً (' + want + ' جم) يُثبَّت 🔒 ويبقى بعد «ضبط الجرامات تلقائياً»');
  await p.click('[data-a="athLock"]'); await p.click('[data-a="athRefit"][data-d="0"][data-m="' + sel[0] + '"]');
  const un = await p.evaluate((s) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan.days[0].meals[s[0]].items.filter((x) => x.lock).length; }, sel); assert.strictEqual(un, 0); assert(!(await p.$('[data-a="athLock"]')));
  ok('فك التثبيت يعيد الصنف للضبط التلقائي');
  if (process.env.SHOTS) { await p.screenshot({ path: 'docs/shots/p208/plan_lock.png' }); }
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات ج1 لنظام الجرامات 2.08'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
