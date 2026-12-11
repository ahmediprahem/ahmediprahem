// 2.48: ① الاحتياج قرار صريح (لا سعرات ولا قفز قبل اختيار المعادلة والنشاط والهدف)، الماكروز بالنسبة أو بالجرامات، التنويع بأصناف مختارة، ويوم جديد بتوزيع مختلف
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const C = () => p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; return JSON.parse(JSON.stringify({ step: c.gen && c.gen.step, es: c.gen && c.gen.es, ed: c.gen && c.gen.ed, need48: c.need48, mm: c.macroMode, eta: !!c.eta, picks: c.eqvPicks || {}, days: (c.eqvDays || []).length, pro: c.proPct })); });
  await p.evaluate(() => DPApp.A.genNew()); await p.waitForTimeout(200);
  assert.strictEqual(await p.locator('.genclient select[data-f="activity"], .genclient select[data-f="goal"]').count(), 0); ok('نموذج بيانات العميل بلا «معامل النشاط» و«الهدف» (مكانهما ① فقط)');
  await p.fill('[data-f="name"]', 'سارة'); await p.selectOption('[data-f="sex"]', 'أنثى'); await p.fill('[data-f="age"]', '32'); await p.fill('[data-f="weight"]', '82'); await p.fill('[data-f="height"]', '163'); await p.press('[data-f="height"]', 'Tab');
  await p.evaluate(() => DPApp.A.genStep(2)); await p.waitForSelector('.f246need');
  assert.strictEqual((await C()).step, 1); assert(!(await p.$('.f246kpi')) && !(await p.$('.f246bar')) && !(await p.$('.f246mx'))); assert(await p.$('.f248wait')); ok('قبل الاختيار: لا سعرات ولا ماكروز ولا شريط أهداف، و«التالي» يبقى في ①');
  assert.strictEqual(await p.locator('.f246steps button[disabled]').count(), 4); assert(await p.$('.f246need .genfoot button[disabled]')); ok('الخطوات ②–⑤ وزر الاعتماد معطّلة حتى الاختيار');
  assert(!(await p.$('[data-bf="eta"]')) && !(await p.$('.f246diet'))); ok('لا «تأثير الهضم» ولا «نوع النظام الغذائي»');
  for (const [k, v] of [['bmrF', { index: 1 }], ['activity', { index: 2 }]]) { await p.selectOption('#f248_' + k, v); await p.waitForTimeout(150); }
  assert(!(await p.$('.f246kpi'))); ok('اختياران من ثلاثة: ما زالت السعرات مخفية');
  await p.selectOption('#f248_goal', { index: 2 }); await p.waitForSelector('.f246kpi');
  const kc = await p.$eval('.f246kpi .eqbig b', (x) => +x.dataset.to); assert(kc > 1000); assert(await p.$('[data-a="f248Ok"]')); ok('بعد اختيار المعادلة والنشاط والهدف: تظهر السعرات (' + kc + ') وزر «اعتمد الاحتياج»');
  const g0 = await p.$eval('input[data-gg="proPct"]', (x) => +x.value); await p.fill('input[data-gg="proPct"]', String(g0 + 10)); await p.press('input[data-gg="proPct"]', 'Tab'); await p.waitForTimeout(300);
  const g1 = await p.$eval('input[data-gg="proPct"]', (x) => +x.value), pc1 = await p.$eval('input.n[data-gm="proPct"]', (x) => +x.value), c1 = await C();
  assert.strictEqual(g1, g0 + 10); assert.strictEqual(c1.mm, 'manual'); assert.strictEqual(pc1, Math.round((g0 + 10) * 4 / kc * 100)); ok('تعديل الجرامات يحدّث النسبة (' + g0 + '→' + g1 + ' جم = ' + pc1 + '%)');
  await p.click('[data-a="f248Ok"]'); await p.waitForTimeout(300); assert.strictEqual((await C()).step, 1); ok('المجموع ≠ 100%: الاعتماد ممنوع');
  const pf = await p.$eval('input.n[data-gm="fatPct"]', (x) => +x.value), ch = await p.$eval('input.n[data-gm="choPct"]', (x) => +x.value), pp = await p.$eval('input.n[data-gm="proPct"]', (x) => +x.value);
  await p.fill('input.n[data-gm="choPct"]', String(100 - pp - pf)); await p.press('input.n[data-gm="choPct"]', 'Tab'); await p.waitForTimeout(300);
  await p.fill('input.n[data-gm="proPct"]', String(pp)); await p.press('input.n[data-gm="proPct"]', 'Tab'); await p.waitForTimeout(300);
  const gch = await p.$eval('input[data-gg="choPct"]', (x) => +x.value); assert.strictEqual(gch, Math.round(kc * (100 - pp - pf) / 100 / 4)); ok('تعديل النسبة يحدّث الجرامات (' + (100 - pp - pf) + '% = ' + gch + ' جم)');
  await p.click('[data-a="f248Ok"]'); await p.waitForSelector('.gensetup'); const c2 = await C(); assert(c2.need48 && c2.step === 2); assert(await p.$('.f246bar')); ok('«اعتمد الاحتياج» يفتح ② ويظهر شريط الأهداف');
  await p.evaluate(() => DPApp.A.genStep(3)); await p.waitForSelector('[data-a="f246Fast"]'); await p.click('[data-a="f246Fast"]'); await p.waitForSelector('.gensend:not(.gen-st-none)');
  await p.evaluate(() => DPApp.A.f246Go(3)); await p.waitForSelector('select[data-gp]');
  const key = await p.$eval('select[data-gp]', (s) => s.dataset.gp); assert(await p.$('select[data-gp="' + key + '"] option[value="__m"]')); ok('كل سطر في «الوجبات» فيه خيار ثالث «أصناف أختارها للتنويع»');
  await p.selectOption('select[data-gp="' + key + '"]', '__m'); await p.waitForSelector('input[data-v48="' + key + '"]');
  const vals = (await p.$$eval('input[data-v48="' + key + '"]', (x) => x.map((i) => i.value))).slice(0, 3); for (const v of vals) { await p.check('input[data-v48="' + key + '"][value="' + v + '"]'); await p.waitForTimeout(200); }
  const arr = (await C()).picks[key]; assert(Array.isArray(arr) && arr.length >= 2); ok('علامة ✓ أمام الأصناف تحفظ قائمة التنويع (' + arr.length + ')');
  await p.evaluate(() => DPApp.A.f246Go(4)); await p.waitForSelector('.f246pages');
  const used = await p.evaluate((key) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), [si, g] = key.split('_').map(Number); return c.plan.days.map((d) => { const s = d.slots.find((q) => q.si === si); return s ? s.lines.filter((l) => l.g === g).map((l) => l.name)[0] : null; }); }, key);
  assert(used.every((x) => arr.indexOf(x) >= 0)); assert(new Set(used).size === arr.length); ok('الأسبوع يتناوب بين الأصناف المختارة فقط: ' + [...new Set(used)].join(' / '));
  await p.evaluate(() => DPApp.A.f246Go(3)); await p.waitForSelector('.f248add'); await p.click('.f248add summary'); await p.click('[data-a="f248AddDist"]'); await p.waitForSelector('.geneqv.f246q');
  const c3 = await C(); assert.strictEqual(c3.days, 2); assert.strictEqual(c3.ed, 1); assert.strictEqual(c3.step, 4); ok('«＋ يوم جديد ← بتوزيع بدائل مختلف» يضيف اليوم ويفتح ③ الحصص والتوزيع عليه');
  await p.evaluate(() => DPApp.A.f246Go(3)); await p.waitForSelector('.eqdays [data-a="f246Go"][data-v="2"]'); ok('في «الوجبات» رابط «حصص وتوزيع هذا اليوم» عند تعدد الأيام');
  await p.evaluate(() => { DPApp.A.genNew(); }); await p.waitForTimeout(200); await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; Object.assign(c, { name: 'ق', sex: 'ذكر', age: 40, weight: 85, height: 175, goal: DATA.settings.goals[1][0], activity: DATA.settings.activity[1][0], gen: { step: 2, v: 2 } }); DPApp.A.genOpen(2); });
  await p.waitForSelector('.f246need'); assert(!(await p.$('.f246bar')) && !(await p.$('.f246kpi'))); ok('عميل بهدف ونشاط من ملفه وخطوة محفوظة ②: يعود إلى ① ولا تظهر السعرات قبل الاختيار (لا تخطٍّ تلقائي)');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات 2.48'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
