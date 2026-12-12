process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// مكتبة الأخصائي والأنظمة الغذائية (0.41؛ تبويب في «الخطط الجاهزة» منذ 0.46): تبويب الأنظمة (10) والمشاكل (10)، تطبيق نظام تلقائياً على عميل حصص وعميل جرامات، الموانع، وبقاء كل شيء قابلاً للتعديل.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1400, height: 1000 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'منى'); await p.selectOption('[data-f="sex"]', 'ذكر').catch(() => { }); await p.selectOption('[data-f="sex"]', 'أنثى'); await p.fill('[data-f="weight"]', '88'); await p.fill('[data-f="height"]', '162'); await p.fill('[data-f="age"]', '34'); await p.press('[data-f="age"]', 'Tab'); await p.waitForTimeout(200);
  assert.strictEqual(await p.locator('main .dxbox').count(), 0, '1.98: النظام ليس في «البيانات»'); await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.activity = c.activity || DATA.settings.activity[1][0]; c.goal = c.goal || DATA.settings.goals[1][0]; DPApp.A.genOpen(2); }); await p.waitForSelector('.gensetup .dxbox'); assert(/لم يُختر نظام/.test(await p.textContent('.dxbox')));
  ok('الخطة ← ② النظام والشكل: صندوق «النظام الغذائي» يظهر ويطلب اختيار نظام (1.98: لا في «البيانات»)');
  await p.click('.dxbox [data-a="dxFor"]'); await p.waitForSelector('.dxl'); assert(await p.locator('.dxc').count() >= 10, 'عشرة أنظمة على الأقل');
  assert(/الخطط الجاهزة/.test(await p.textContent('.rdl h2')) && /مكتبة الأخصائي/.test(await p.textContent('.dxl h3'))); assert(await p.locator('[data-a="rdTab"][data-v="lib"].on').count() === 1, 'مكتبة الأخصائي تبويب في «الخطط الجاهزة»'); assert.strictEqual(await p.inputValue('[data-dxcl]'), (await C()).code);
  ok('مكتبة الأخصائي: تبويب الأنظمة بعشرة أنظمة، والعميل الحالي محدد');
  await p.click('[data-a="dxOpen"][data-v="mideast"]'); await p.waitForSelector('.dxc.open .dxd'); const det = await p.textContent('.dxc.open .dxd');
  for (const w of ['متى يُفضَّل', 'مميزاته', 'عيوبه', 'في مصر', 'في السعودية', 'المراجع', 'الإعدادات']) assert(det.includes(w), w);
  assert(await p.isVisible('.dxcalc'), 'حساب السعرات'); const kc = await p.textContent('.dxcalc'); assert(/السعرات المقترحة/.test(kc));
  ok('بطاقة النظام: نبذة ومتى/مميزات/عيوب/مصري/سعودي/مراجع/إعدادات قابلة للتعديل وحساب فوري');
  await p.fill('[data-dxp="deficit"]', '400'); await p.press('[data-dxp="deficit"]', 'Tab'); await p.waitForTimeout(150); const k1 = await p.evaluate(() => DPApp.DXS.P.mideast.deficit); assert.strictEqual(k1, 400);
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.goal = c.goal || DATA.settings.goals[2][0]; c.activity = c.activity || DATA.settings.activity[2][0]; });
  await p.click('.dxc.open [data-a="dxApply"]'); await p.waitForSelector('.dxbox b:has-text("شرق أوسطي")', { timeout: 20000 });
  let c = await C(); assert.strictEqual(c.diet.id, 'mideast'); assert(c.plan && c.plan.days.length === 7 && c.plan.diet.id === 'mideast'); assert(c.kcalManual > 0 && c.macroMode === 'manual');
  ok('تطبيق «شرق أوسطي»: السعرات والماكروز تُضبط وتُولَّد خطة أسبوع كاملة تلقائياً');
  assert.strictEqual(await p.evaluate(() => DPApp.S.tab), 'plan'); const box = await p.textContent('.dxbox'); assert(/سعرة/.test(box));
  await p.evaluate(() => DPApp.A.genOpen(1)); await p.fill('.g171need [data-f="kcalManual"]', '1650'); await p.press('.g171need [data-f="kcalManual"]', 'Tab'); await p.waitForTimeout(150); await p.evaluate(() => DPApp.A.tab('plan')); await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); if (c && c.kind !== 'athlete') { c.goal = c.goal || DATA.settings.goals[2][0]; c.activity = c.activity || DATA.settings.activity[2][0]; } if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }).then(() => p.evaluate(() => DPApp.A.gen())); await p.waitForTimeout(300);
  c = await C(); assert.strictEqual(c.diet.id, 'mideast'); assert(Math.abs(c.plan.targets.kcal - 1650) < 2); assert(c.plan.diet);
  ok('كل شيء قابل للتعديل: تعديل السعرات يدوياً وإعادة التوليد يبقيان النظام ويطبقان الرقم الجديد');
  await p.click('.rail [data-a="ready"]'); await p.click('[data-a="rdTab"][data-v="lib"]'); const cc = (await C()).code; await p.click('[data-a="dxOpen"][data-v="keto"]'); await p.selectOption('select[data-dxcl]', cc); await p.waitForTimeout(300);      /* المكتبة من الشريط عامة: نختار العميل؛ والكيتو صار «حصص وجرامات» بموانع تُؤكَّد (README 1.43) بدل المنع */
  assert(/حمل أو رضاعة/.test(await p.textContent('main')), 'موانع الكيتو مش ظاهرة');
  assert(await p.isDisabled('.dxc.open [data-a="dxApply"]'), 'زر التطبيق معطّل'); ok('الكيتو على عميل حصص: يُمنع برسالة واضحة ويُعطَّل زر التطبيق');
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'سامر'); await p.selectOption('[data-f="sex"]', 'ذكر').catch(() => { }); await p.fill('[data-f="weight"]', '96'); await p.fill('[data-f="height"]', '178'); await p.fill('[data-f="age"]', '38'); await p.press('[data-f="age"]', 'Tab'); await p.waitForTimeout(200);
  await p.click('.dxbox [data-a="dxFor"]'); if ((await p.evaluate(() => DPApp.DXS.open)) !== 'keto') await p.click('[data-a="dxOpen"][data-v="keto"]'); await p.waitForSelector('.dxconf'); assert(await p.isDisabled('.dxc.open [data-a="dxApply"]'), 'مغلق قبل التأكيد');
  const nconf = await p.locator('.dxconf [data-dxk]').count(); assert(nconf >= 4); for (let i = 0; i < nconf; i++) await p.check('.dxconf [data-dxk="' + i + '"]'); assert(!(await p.isDisabled('.dxc.open [data-a="dxApply"]')));
  ok('الكيتو: لا يُطبَّق قبل تأكيد الموانع الأربعة (حمل، سكري على دواء، اضطراب أكل، كلى/كبد)');
  await p.click('.dxc.open [data-a="dxApply"]'); await p.waitForSelector('.dxbox b:has-text("كيتو")', { timeout: 30000 }); c = await C();
  assert.strictEqual(c.kind, 'athlete'); assert.strictEqual(c.diet.id, 'keto'); assert(c.plan.days.every((d) => d.got.c <= 55), 'كارب'); assert(c.plan.days.every((d) => d.meals.every((m) => m.items.length >= 1 && m.items.length <= 5)));
  const bad = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return window.DX.check(c.plan, c, DATA, ATHLETE, DPEngine, Ath).filter((x) => x.lvl === 'bad').length; }); assert.strictEqual(bad, 0);
  ok('كيتو (جرامات): خطة أسبوع بكارب ≤ الحد ووجبات بأصناف معقولة بلا مخالفات صارمة');
  await p.click('.rail [data-a="ready"]'); await p.click('[data-a="rdTab"][data-v="lib"]'); await p.click('[data-a="dxTab"][data-v="problems"]'); assert.strictEqual(await p.locator('.dxc').count(), 10, 'عشر مشاكل');
  await p.click('[data-a="probOpen"][data-v="plateau"]'); await p.waitForSelector('.dxfix'); const fx = await p.textContent('.dxfix'); assert(/عالي البروتين/.test(fx)); assert(/اسأل العميل/.test(await p.textContent('.dxc.open')));
  assert(await p.isDisabled('.dxfix [data-a="probApply"]'), 'يتطلب تأكيد الموانع'); await p.check('.dxfix [data-dxk="0"]'); await p.click('.dxfix [data-a="probApply"]'); await p.waitForSelector('.dxbox b:has-text("عالي البروتين")', { timeout: 30000 }); c = await C(); assert.strictEqual(c.diet.id, 'highpro');
  ok('مشاكل الأخصائي: «ثبات الوزن» تعرض الأسئلة والخطوات وتقترح «عالي البروتين» وتطبقه تلقائياً على الخطة');
  await p.click('.dxbox [data-a="dxClear"]'); await p.waitForTimeout(200); c = await C(); assert(!c.diet && c.plan, 'الإزالة تُبقي الخطة'); ok('إزالة النظام تُبقي الخطة قابلة للتعديل');
  assert.deepStrictEqual(errs, [], errs.join('\n')); await b.close(); console.log('\nنجح', n, 'اختبارات مكتبة الأخصائي (e2e)');
})().catch((e) => { console.error(e); process.exit(1); });
