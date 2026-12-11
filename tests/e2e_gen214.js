// 2.14: «ابدأ من الصفر» بجانب توليد الخطة (طلب المالك) — الأخصائي يبني كل وجبة بنفسه داخل المسار، في الجرامات والحصص
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  // الجرامات
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180 }); DPApp.A.genOpen(4); }); await p.waitForSelector('.genplan [data-a="genBlank"]');
  assert.strictEqual(await p.locator('.genplan [data-a="genBuild"]').count(), 1); ok('الجرامات: زر «✍ ابدأ من الصفر» بجانب «⚙ ولّد الخطة»');
  await p.click('.genplan [data-a="genBlank"]'); await p.waitForSelector('.genedit #aadd_0_0');
  let c = await C(); assert.strictEqual(c.plan.days.length, 7); assert(c.plan.blank); assert(c.plan.days.every((d) => d.meals.length > 0 && d.meals.every((m) => m.items.length === 0 && m.target && m.target.p > 0)));
  assert(c.plan.days.every((d) => d.got.k === 0)); assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'gen'); assert(/خطة من الصفر/.test(await p.textContent('.genedit')));
  ok('خطة فارغة: 7 أيام بوجباتها وأهداف كل وجبة، بلا أصناف، والمحرّر مفتوح داخل المسار');
  const food = 'أرز أبيض مطبوخ';
  await p.fill('#aadd_0_0', food); await p.locator('#fres_0_0 .fopt').filter({ hasText: food }).first().dispatchEvent('mousedown'); await p.fill('#aaddg_0_0', '150'); await p.click('.genedit [data-a="athAdd"][data-d="0"][data-m="0"]');
  await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).plan.days[0].meals[0].items.length === 1, null, { polling: 100 });
  c = await C(); const it = c.plan.days[0].meals[0].items[0]; assert.strictEqual(it.n, food); assert.strictEqual(it.g, 150); assert(c.plan.days[0].got.k > 0); assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'gen');
  ok('إضافة صنف يدوياً (' + food + ' 150 جم) للوجبة الأولى وتُحسب سعرات اليوم');
  await p.click('.genplan [data-a="genBuild"]'); await p.waitForFunction(() => { const q = DPApp.S.clients.find((x) => x.code === DPApp.S.cur).plan; return !q.blank && q.days[0].meals[0].items.length > 0; }); ok('«↻ أعد التوليد» بعدها يرجع للتوليد التلقائي');
  // الحصص
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'أنثى', age: 30, weight: 75, height: 165, goal: DATA.settings.goals[2][0], activity: DATA.settings.activity[2][0] }); DPApp.A.genOpen(4); DPApp.A.genEs(5); });
  await p.waitForSelector('[data-a="genBlank"]'); assert.strictEqual(await p.locator('.f246act [data-a="f246Go"][data-v="4"]').count(), 1); ok('الوجبات: زر «✍ اكتب الخطة يدوياً من الصفر» بجانب «✔ انتهيت: ولّد الخطة» (2.47)');
  await p.click('[data-a="genBlank"]'); await p.waitForSelector('.genedit [data-cell="0,0,0"]');
  c = await C(); assert(c.plan.blank); assert.strictEqual(c.plan.days.length, 7); assert(c.plan.days.every((d) => d.slots.length > 0 && d.slots.every((s) => s.lines.length === 0)));
  ok('خطة حصص فارغة: 7 أيام بوجباتها بلا أصناف، والمحرّر داخل المسار');
  await p.fill('.genedit [data-cell="0,0,0"]', '2'); await p.press('.genedit [data-cell="0,0,0"]', 'Tab');
  await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).plan.days[0].slots[0].lines.length > 0); await p.waitForSelector('.genedit [data-a="alt"]');
  c = await C(); assert(c.plan.days[0].slots[0].lines.some((l) => l.g === 0 && l.e === 2)); assert(c.plan.days[1].slots.every((s) => s.lines.length === 0)); assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'gen');
  ok('كتابة 2 حصة نشويات في الوجبة الأولى تضع صنفاً بزر «بدّل»، والأيام الأخرى فارغة كما هي');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات «ابدأ من الصفر» 2.14');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
