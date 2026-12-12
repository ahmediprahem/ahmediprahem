process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// 2.08 (ج2): المحطة ② «الأهداف والتوزيع» لنظام الجرامات — الربط بالتدريب اختياري (متوقف للعميل الجديد)، ولوحة ماكروز بثلاث وحدات مترابطة،
// والكارب الباقي (الماكروز = السعرات)، وتوزيع الوجبات بعمود واحد، والتفعيل يُظهر جدول التدريب ويومي التدريب والراحة.
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180 }); });
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  const open2 = async () => { await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('.a208 .a208mac'); };
  const nums = () => p.$$eval('.a208mac .a208m', (rs) => rs.map((r) => [...r.querySelectorAll('.a208r b')].map((b) => +b.textContent)));
  await p.evaluate(() => DPApp.A.newPlan()); await p.waitForSelector('.st170'); await p.click('.st170 [data-v="auto"]'); await p.waitForSelector('.gensteps.g171', { state: 'attached' }); await open2();
  assert.strictEqual((await C()).trainLink, false); assert.strictEqual(await p.getAttribute('[data-a="athTrain"]', 'aria-checked'), 'false'); assert(!(await p.$('.a208 [data-sch]'))); assert(await p.$('.a208 [data-f="activity"]'));
  assert.deepStrictEqual(await nums(), [[148], [74], [392]]); assert(/كل الأيام/.test(await p.textContent('.a208sum')) && /2821 سعرة/.test(await p.textContent('.a208sum')) && /الماكروز = السعرات/.test(await p.textContent('.a208sum')));
  assert.strictEqual(await p.locator('.a208 table.sch th[colspan="3"]').count(), 1); assert(/النسبة/.test(await p.textContent('.a208 table.sch th[colspan="3"]')));
  ok('② للعميل الجديد: الربط بالتدريب متوقف، ومعامل النشاط ظاهر، والماكروز 148/74/392 جم لكل الأيام (2821 سعرة) «✓ الماكروز = السعرات»، وتوزيع الوجبات بعمود نسبة واحد');
  await p.click('.a208-p [data-a="athUnit"][data-v="p|g"]'); await p.waitForFunction(() => document.querySelector('.a208-p [data-v="p|g"]').getAttribute('aria-checked') === 'true');
  let c = await C(); assert.strictEqual(c.macroMode, 'manual'); assert.strictEqual(c.pMode, 'g'); assert.strictEqual(+c.pVal, 148); { const q = await nums(); assert(q[0][0] === 148 && q[1][0] === 74 && Math.abs(q[2][0] - 392) <= 1, JSON.stringify(q)); }      // تقريب الجرام قد يغيّر الكارب ±1
  await p.click('.a208-f [data-a="athUnit"][data-v="f|pct"]'); await p.waitForFunction(() => document.querySelector('.a208-f [data-v="f|pct"]').getAttribute('aria-checked') === 'true'); c = await C(); assert.strictEqual(c.fMode, 'pct'); assert.strictEqual(+c.fVal, 24);
  ok('تغيير الوحدة (جرام، %) يحوّل القيمة فتبقى الجرامات نفسها تقريباً (بروتين 148 جم، دهون 24%)');
  await p.fill('.a208-p input[data-f="pVal"]', '180'); await p.press('.a208-p input[data-f="pVal"]', 'Tab'); await p.waitForFunction(() => /180/.test(document.querySelector('.a208-p .a208r').textContent));
  const v = await nums(); assert.strictEqual(v[0][0], 180); assert(Math.abs(v[2][0] - Math.round((2821 - 720 - v[1][0] * 9) / 4)) <= 1, JSON.stringify(v)); assert(/الماكروز = السعرات/.test(await p.textContent('.a208sum')));
  ok('كتابة البروتين 180 جم: الكارب يأخذ الباقي (' + v[2][0] + ' جم) ويبقى المجموع = السعرات');
  await p.selectOption('.a208 [data-f="activity"]', 'نشاط عالٍ (6-7 أيام)'); await p.waitForFunction(() => /3140 سعرة/.test(document.querySelector('.a208sum').textContent)); ok('معامل النشاط «عالٍ» ← 3140 سعرة (1820 × 1.725)');
  await p.click('[data-a="athKcal"][data-v="fixed"]'); await p.waitForSelector('.a208 [data-f="kcalTrain"]'); assert(!(await p.$('.a208 [data-f="kcalRest"]'))); assert(/السعرات اليومية/.test(await p.textContent('.a208'))); ok('«سعرات ثابتة» بلا تدريب: حقل واحد «السعرات اليومية»');
  await p.click('[data-a="athKcal"][data-v="phase"]'); await p.click('[data-a="athMacReset"]'); await p.waitForFunction(() => !document.querySelector('[data-a="athMacReset"]')); assert.strictEqual((await C()).macroMode, 'phase'); ok('«↺ رجوع لقيم المرحلة» يعيد الوضع التلقائي');
  // التفعيل
  await p.selectOption('.a208 [data-f="activity"]', 'نشاط متوسط (3-5 أيام)'); await p.click('[data-a="athTrain"]'); await p.waitForSelector('.a208 [data-sch]'); assert.strictEqual((await C()).trainLink, true); assert(!(await p.$('.a208 [data-f="activity"]')));
  assert.strictEqual(await p.locator('.a208sum').count(), 2); const s2 = await p.textContent('.a208mac'); assert(/يوم تدريب/.test(s2) && /يوم راحة/.test(s2) && /الماكروز = السعرات/.test(s2) && !/⚠/.test(s2)); assert.strictEqual(await p.locator('.a208 table.sch th[colspan="3"]').count(), 2); assert.strictEqual((await C()).carbMethod, 'remainder');
  ok('تفعيل الربط: جدول التدريب، ويوما تدريب وراحة، والكارب «الباقي» افتراضياً فالماكروز = السعرات (2.09)، وعمودا راحة/تدريب');
  await p.click('[data-a="athCarb"][data-v="load"]'); await p.waitForFunction(() => /⚠ الماكروز 3223 سعرة \(\+332\)/.test(document.querySelector('.a208mac').textContent)); ok('«حسب حمل التدريب» يُظهر الفرق بين السعرات والماكروز (+332)');
  await p.click('[data-a="athCarb"][data-v="remainder"]'); await p.waitForFunction(() => [...document.querySelectorAll('.a208sum')].every((x) => /الماكروز = السعرات/.test(x.textContent))); ok('«اجعله الباقي» يوحّد الرقمين في اليومين');
  await p.click('[data-a="athTrain"]'); await p.waitForFunction(() => !document.querySelector('.a208 [data-sch]')); assert.strictEqual((await C()).trainLink, false); ok('إيقاف الربط يعيد الوضع البسيط');
  // البيانات: المفتاح نفسه، وجدول التدريب يختفي عند الإيقاف
  await p.evaluate(() => DPApp.A.tab('client')); await p.waitForSelector('.a212sum'); assert(!(await p.$('[data-sch]'))); assert(/النشاط: نشاط متوسط/.test(await p.textContent('.a212sum'))); ok('«البيانات» (ملخص منذ 2.12): بلا جدول تدريب، ويذكر معامل النشاط');
  // التوليد بلا تدريب: كل الأيام بأهداف واحدة
  await p.evaluate(() => DPApp.A.gen()); await p.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan && c.plan.days && c.plan.days.length; }, null, { timeout: 15000 });
  c = await C(); const kc = [...new Set(c.plan.days.map((d) => Math.round(d.t.kcal)))]; assert.deepStrictEqual(kc, [2821]); assert(c.plan.days.every((d) => d.type === 'يوم عادي')); ok('التوليد بلا تدريب: الأيام السبعة بهدف واحد (2821) ونوع «يوم عادي»');
  // عميل جرامات حالي (بلا trainLink) يبقى مُفعَّلاً
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); delete c.trainLink; c.plan = null; }); await open2(); assert.strictEqual(await p.getAttribute('[data-a="athTrain"]', 'aria-checked'), 'true'); ok('عميل جرامات حالي (بلا الحقل) يبقى الربط مُفعَّلاً كما كان');
  if (process.env.SHOTS) await p.screenshot({ path: 'docs/shots/p208b/test_end.png' });
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات المحطة ② لنظام الجرامات 2.08'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
