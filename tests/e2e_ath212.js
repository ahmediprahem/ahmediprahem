process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// 2.12: شريط الأيام وأهداف يوم بعينه (ج5) ونسخها، وشريط الأهداف الثابت، وتنبيه بروتين الوجبة (ج6)، وبطاقات الوجبات على الجوال، و«البيانات» ملخص، ونسخ وجبات يوم
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180 }); });
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('.a212 .a212s');
  assert.strictEqual(await p.locator('.a212s .a212d').count(), 7); assert.strictEqual(await p.locator('.a212 [data-sch]').count(), 0); assert.strictEqual(await p.locator('.a212bar').count(), 1);
  assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.a212bar')).position), 'sticky');
  ok('المحطة ②: شريط الأيام السبعة (بلا حقول تدريب حين يكون الربط متوقفاً)، وشريط أهداف ثابت (sticky)');
  await p.click('.a212s [data-v="2"]'); await p.waitForSelector('.a212s .a212d.on[data-v="2"]'); await p.fill('[data-ov="2,kcal"]', '3300'); await p.press('[data-ov="2,kcal"]', 'Tab');
  await p.waitForSelector('.a212s .a212d.ov[data-v="2"]'); assert(/3300/.test(await p.textContent('.a212s .a212d[data-v="2"]'))); assert(/3300/.test(await p.textContent('.a212bar'))); assert(/✓/.test(await p.textContent('.a212bar .a212st')));
  assert.strictEqual(+(await C()).dayOv[2].kcal, 3300); assert(!/3300/.test(await p.textContent('.a212s .a212d[data-v="1"]')));
  ok('اختيار الثلاثاء وكتابة 3300 سعرة: الشريحة ✎ و3300، وشريط الأهداف يعرضه ✓، وبقية الأيام كما هي');
  await p.check('.a212cp [data-cp="4"]'); await p.check('.a212cp [data-cp="5"]'); await p.click('.a212cp [data-a="athOvCopy"]'); await p.waitForSelector('.a212s .a212d.ov[data-v="5"]');
  assert.deepStrictEqual(Object.keys((await C()).dayOv).sort(), ['2', '4', '5']); ok('نسخ أهداف الثلاثاء إلى الخميس والجمعة');
  await p.click('.a212s [data-v="5"]'); await p.waitForSelector('[data-a="athOvClr"][data-v="5"]'); await p.click('[data-a="athOvClr"][data-v="5"]'); await p.waitForFunction(() => !document.querySelector('.a212s .a212d.ov[data-v="5"]'));
  ok('«رجوع للأهداف العامة» للجمعة');
  await p.click('[data-a="athTrain"]'); await p.click('.a212s [data-v="0"]'); await p.waitForSelector('.a212 [data-sch="0,min"]'); await p.fill('.a212 [data-sch="0,min"]', '90'); await p.press('.a212 [data-sch="0,min"]', 'Tab');
  await p.waitForFunction(() => /90/.test(document.querySelector('.a212s .a212d[data-v="0"]').textContent)); assert.strictEqual((await C()).schedule[0].min, 90); ok('مع الربط: نوع اليوم ومدته ووقته من لوحة اليوم المختار (الأحد 90 د)');
  // ج6
  const pw = await p.locator('.a208 .st.sch.amt .a212pw').count(); assert(pw >= 1); assert(/0\.3 جم\/كجم/.test(await p.textContent('.a208 .a212pw'))); ok('تنبيه هادئ بجانب كل وجبة بروتينها أقل من 0.3 جم/كجم (' + pw + ')');
  // البيانات = ملخص
  await p.evaluate(() => DPApp.A.tab('data')); await p.waitForSelector('.a212sum'); assert.strictEqual(await p.locator('[data-f="pVal"], [data-am], [data-sch], [data-f="phase"]').count(), 0);
  assert(/الثلاثاء \(3300\)/.test(await p.textContent('.a212sum'))); await p.click('.a212sum [data-a="genOpen"]'); await p.waitForSelector('.a208 .a212'); ok('«البيانات» ملخص بلا حقول الأهداف (ويذكر الأيام المعدّلة)، وزر «عدّل في المسار» يفتح المحطة ②');
  // نسخ وجبات يوم في صفحة اليوم
  await p.evaluate(() => DPApp.A.genStep(4)); await p.waitForSelector('.genplan'); assert.strictEqual(await p.locator('.genplan .a212bar').count(), 1); await p.click('.genplan [data-a="genBuild"]'); await p.waitForSelector('.genplan[data-st]:not([data-st=""])');
  assert(/\//.test(await p.textContent('.genplan .a212bar'))); ok('شريط الأهداف في «خطة الجرامات» يعرض المحقَّق/الهدف بعد التوليد');
  await p.evaluate(() => DPApp.A.tab('plan')); await p.locator('.pnav button').nth(1).click(); await p.waitForSelector('.a212cd');
  const before = await C(); await p.click('.a212cd summary'); await p.check('.a212cd [data-cd="3"]'); await p.click('.a212cd [data-a="athCopyDay"]'); await p.waitForFunction(() => /نُسخت الوجبات/.test(document.body.textContent));
  const after = await C(), nm = (d) => d.meals.map((m) => m.items.map((i) => i.n).join('|')).join('/'); assert.strictEqual(nm(after.plan.days[3]), nm(after.plan.days[0])); assert.notStrictEqual(nm(before.plan.days[3]), nm(before.plan.days[0]));
  ok('«انسخ وجبات هذا اليوم إلى…» ينسخ أصناف الأحد إلى الأربعاء');
  // بطاقات الجوال
  await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('.st.sch.amt');
  const disp = await p.evaluate(() => [getComputedStyle(document.querySelector('.st.sch.amt tr:nth-child(2)')).display, getComputedStyle(document.querySelector('.st.sch.amt tr:first-child')).display, document.documentElement.scrollWidth <= innerWidth + 1]);
  assert.deepStrictEqual(disp, ['grid', 'none', true]); ok('على الجوال: كل وجبة بطاقة (grid) بلا رأس جدول ولا تمرير أفقي للصفحة');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات ج5/ج6 والمسار 2.12');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
