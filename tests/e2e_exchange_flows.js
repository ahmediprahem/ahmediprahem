// 2.90: «استوديو الحصص» من أوله لآخره على عميل وهمي بصيام الاثنين والخميس واستثناءات غذائية:
// التبديل والتقسيم والنقل والسحب والتثبيت والتراجع والحفظ (مع أرشفة النسخة السابقة) وإعادة الفتح بعد إعادة التحميل واسترجاع النسخة السابقة.
// اللقطات تُكتب في SHOTS (اختياري) للمراجعة البصرية على الكمبيوتر والجوال 390px.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const SHOTS = process.env.SHOTS || ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const EXCL = ['فول مدمس', 'جبنة قريش'], AVOID = ['تفاح'];
(async () => {
  const b = await chromium.launch(), errs = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  const dialogs = []; p.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
  const shot = async (name, target) => { if (SHOTS) await (target || p).screenshot({ path: path.join(SHOTS, name + '.png') }); };
  const ADMIN = fileUrl(path.resolve(__dirname, '../admin.html'));
  await p.goto(ADMIN); await login(p);
  // عميل وهمي: صيام الاثنين والخميس + أصناف مستبعدة + أصناف لا يحبها
  await p.evaluate(() => DPApp.A.genNew()); await p.fill('[data-f="name"]', 'منى سالم'); await p.selectOption('[data-f="sex"]', 'أنثى'); await p.fill('[data-f="age"]', '34'); await p.fill('[data-f="weight"]', '78'); await p.fill('[data-f="height"]', '162'); await p.press('[data-f="height"]', 'Tab');
  await require('./need48_helper')(p, 'goal', 2); await require('./need48_helper')(p, 'activity', 1);
  await p.evaluate(([ex, av]) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; c.excludedFoods = ex.slice(); c.avoid = av.slice(); const g = c.gen || (c.gen = {}); g.week = 'fast'; g.fastPat = 1; }, [EXCL, AVOID]);
  await p.evaluate(() => { DPApp.A.f246Go(1); DPApp.A.genStep(3); }); await p.waitForSelector('[data-a="f246Fast"]'); await p.click('[data-a="f246Fast"]'); await p.waitForSelector('.gensend:not(.gen-st-none)');
  const P = () => p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return JSON.parse(JSON.stringify({ code: c.code, plan: c.plan, prefs: c.exchangePrefs || null })); });
  const p0 = await P(), code = p0.code;
  const fastIdx = p0.plan.days.map((d, i) => d.fast ? i : -1).filter((i) => i >= 0);
  assert.deepStrictEqual(fastIdx, [1, 4], 'أيام الصيام'); assert(p0.plan.days.every((d) => d.slots.every((s) => s.lines.every((l) => !EXCL.includes(l.name) && !AVOID.includes(l.name)))));
  ok('خطة حصص بصيام الاثنين والخميس (' + p0.plan.days[1].slots.length + ' وجبات صيام) وبلا أي صنف مستبعد أو غير محبوب');
  const st0 = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return DPEngine.checkPlan(c.plan, DATA).st; });
  await shot('01_review_desktop');

  // فتح الاستوديو
  const OPEN = '[data-a="exStudioOpen"]', SEL = 'iframe[title="استوديو الحصص"]';
  await p.click(OPEN); const fr = p.frameLocator(SEL); await fr.locator('#meal0 .food').first().waitFor();
  const boot = await fr.locator('body').evaluate(() => ({ names: F.filter(Boolean).map((f) => f.n), days: state.days.length }));
  assert(EXCL.concat(AVOID).every((x) => !boot.names.includes(x)) && boot.days === 7); ok('بنك الأصناف في الاستوديو من أصناف العميل المسموحة فقط (المستبعد وغير المحبوب غير متاح)');
  // أيام الصيام: عدد وجبات مختلف، والنسخ يرفض تقسيمًا مختلفًا
  await fr.locator('.days button').nth(1).click(); assert.strictEqual(await fr.locator('.board .meal').count(), p0.plan.days[1].slots.length);
  const canCopy = await fr.locator('body').evaluate(() => canCopy(0, 1)); assert(!canCopy); await fr.locator('.days button').nth(0).click();
  ok('يوم الصيام يظهر بوجباته (' + p0.plan.days[1].slots.length + ') ولا يُنسخ إليه يوم بتقسيم مختلف');
  await shot('02_studio_desktop');

  const day0 = () => fr.locator('body').evaluate(() => ({ items: state.days[0].meals.map((a) => a.items.map((x) => ({ n: F[x.id].n, g: F[x.id].g, e: x.e, lock: x.lock }))), used: used(state.days[0]) }));
  const tot = (u) => u.reduce((a, v) => a + v, 0);
  // ١) التبديل مع التقسيم: نصف الكمية لصنف بديل من نفس المجموعة
  const s0 = await day0();
  const iSw = s0.items[0].findIndex((x) => x.e >= 1); assert(iSw >= 0, 'صنف بحصة كاملة');
  await fr.locator('#meal0 .food').nth(iSw).locator('button.swap').click(); await fr.locator('#alts .altbtn').first().waitFor();
  await fr.locator('#alts .altbtn').first().click(); await fr.locator('#pop button:has-text("النصف")').first().click(); await fr.locator('#pop button:has-text("اعتمد التبديل")').click();
  const s1 = await day0();
  assert.strictEqual(s1.items[0].length, s0.items[0].length + 1, 'التقسيم يضيف صنفاً'); s1.used.forEach((v, g) => assert(Math.abs(v - s0.used[g]) < 1e-6, 'مجموع المجموعة ' + g));
  ok('بدّل + قسّم: نصف «' + s0.items[0][iSw].n + '» صار بديلاً من نفس المجموعة، ومجموع حصص اليوم ثابت');
  // ٢) نقل جزء بين الوجبات بالسهم
  const iMv = s1.items[0].findIndex((x) => x.e >= 1); const mv = s1.items[0][iMv];
  await fr.locator('#meal0 .food').nth(iMv).locator('button[title="نقل حصص"]').click(); await fr.locator('#dest').waitFor();
  await fr.locator('#dest').selectOption({ index: 0 }); const destName = await fr.locator('#dest option:checked').textContent();
  await fr.locator('#pop button:has-text("النصف")').first().click(); await fr.locator('#pop button:has-text("نقل الحصص")').click();
  const s2 = await day0(); assert(Math.abs(tot(s2.used) - tot(s1.used)) < 1e-6); assert(Math.abs(tot(s2.items[0].map((x) => x.e)) - (tot(s1.items[0].map((x) => x.e)) - mv.e / 2)) < 1e-6);
  ok('نقل نصف «' + mv.n + '» إلى «' + destName.trim() + '» بالسهم، ومجموع اليوم ثابت');
  // ٣) السحب على الكمبيوتر: صنف كامل من وجبة لأخرى
  const last = (await fr.locator('.board .meal').count()) - 1, before = s2.items[last].length;
  await fr.locator('#meal0 .food .tile').first().dragTo(fr.locator('.mealtabs button').nth(last));      // السحب من مقبض الصنف (الأيقونة) إلى تبويب الوجبة (منطقة إفلات مثل بطاقتها) await fr.locator('#dest').waitFor();
  assert.strictEqual(+(await fr.locator('#dest').inputValue()), last); await fr.locator('#pop button:has-text("نقل الحصص")').click();
  const s3 = await day0(); assert(Math.abs(tot(s3.used) - tot(s2.used)) < 1e-6); assert(s3.items[last].length >= before);
  ok('السحب والإفلات يفتح «نقل الحصص» على الوجبة المستهدفة وينقل الصنف كله');
  // ٤) التثبيت + التراجع والإعادة
  await fr.locator('#meal0 .food .actions button[title="تثبيت"]').first().click();
  assert((await day0()).items[0][0].lock); assert(await fr.locator('#meal0 .food').first().locator('button.swap').isDisabled());
  await fr.getByRole('button', { name: 'تراجع' }).click(); assert(!(await day0()).items[0][0].lock);
  await fr.locator('button[title="إعادة"]').click(); assert((await day0()).items[0][0].lock);
  ok('التثبيت يقفل الصنف (لا تبديل ولا نقل)، والتراجع والإعادة يعملان');
  const draft = await day0(); await shot('03_studio_edited_desktop');

  // ٥) الحفظ: تأكيد ثم أرشفة النسخة السابقة ثم كتابة الخطة، بلا إرسال
  const arch0 = await p.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length);
  dialogs.length = 0; await fr.locator('#applyStudio').click(); await p.waitForSelector(SEL, { state: 'detached' });
  assert(dialogs.some((m) => /لا يتم إرسال الخطة/.test(m)), dialogs.join(' | '));
  const p1 = await P(); const arch1 = await p.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length);
  assert(p1.plan.exchangeEdited && arch1 === arch0 + 1, arch0 + '→' + arch1);
  assert(p1.plan.days[0].slots[0].lines[0].exchangeLock); assert(!p1.plan.days.some((d) => d.slots.some((s) => s.lines.some((l) => EXCL.includes(l.name) || AVOID.includes(l.name)))));
  const sent = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return !!(c.hx && c.hx.sentAt) || !!c.sentPlan; }); assert(!sent);
  const flat = (pl) => pl.days[0].slots.map((s) => s.lines.map((l) => l.name + ':' + l.e).join('|'));
  assert.deepStrictEqual(flat(p1.plan), draft.items.map((a) => a.map((x) => x.n + ':' + x.e).join('|')));
  ok('الحفظ: رسالة تأكيد واضحة، نسخة سابقة في الأرشيف (' + arch0 + '→' + arch1 + ')، الخطة = المسودة، والتثبيت محفوظ، ولا إرسال');
  // مراجعة الخطة تعكس الحفظ + محرك الحسابات متسق
  const eng = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), d0 = c.plan.days[0]; const r = DPEngine.checkPlan(c.plan, DATA); return { st: r.st, counts: d0.counts, got: d0.got }; });
  assert(eng.st !== 'block'); assert.deepStrictEqual(eng.counts, eng.got); ok('محرك الحسابات: فحص الخطة قبل الاستوديو «' + st0 + '» وبعد الحفظ «' + eng.st + '»، وعدّادات اليوم = المحسوب');
  await shot('04_review_after_save_desktop');

  // ٦) إعادة التحميل: الخطة المحفوظة تبقى وتفتح في الاستوديو بنفس التعديلات
  await p.reload(); await login(p); await p.evaluate((k) => DPApp.A.pick(k), code); await p.waitForTimeout(400);
  await p.evaluate(() => { DPApp.S.tab = 'gen'; DPApp.A.genStep(5); }); await p.waitForSelector(OPEN);
  const p2 = await P(); assert.deepStrictEqual(p2.plan, p1.plan);
  await p.setViewportSize({ width: 390, height: 844 }); await shot('05_review_mobile');
  await p.click(OPEN); await fr.locator('#meal0 .food').first().waitFor();
  const re = await day0(); assert.deepStrictEqual(re.items, draft.items); assert(await fr.locator('#meal0 .food .actions button[title="إلغاء التثبيت"]').first().isVisible());
  assert(await fr.locator('body').evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const small = await fr.locator('button:visible').evaluateAll((bs) => bs.filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height < 28; }).length);
  ok('بعد إعادة التحميل: نفس الخطة، والاستوديو يفتح بنفس الأصناف والتثبيت؛ الجوال 390px بلا تمرير أفقي (أزرار < 28px: ' + small + ')');
  await shot('06_studio_mobile', p);
  await fr.locator('body').evaluate(() => window.scrollTo(0, 600)); await shot('07_studio_mobile_meals', p);
  await fr.getByRole('button', { name: 'إغلاق', exact: true }).first().click(); await p.waitForSelector(SEL, { state: 'detached' });
  await p.setViewportSize({ width: 1440, height: 900 });

  // ٧) الإرسال محمي: لا يُرسل إن تغيّر الاحتياج بعد التعديل
  const guard = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), w = c.weight; c.weight = +w + 9; let msg = ''; const t = window.toast; try { DPApp.A.exStudioOpen(); msg = (document.querySelector('.toast, #toast') || {}).textContent || ''; } finally { c.weight = w; } return { open: !!document.querySelector('iframe[title="استوديو الحصص"]'), msg }; });
  assert(!guard.open); ok('الاستوديو يرفض الفتح لو الاحتياج اتغيّر بعد التوليد (لا تعديل على أهداف قديمة)');

  // ٨) استرجاع النسخة السابقة من الأرشيف
  const arch = await p.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').map((v) => v.at));
  const oldest = Math.min(...arch); await p.evaluate((at) => DPApp.A.arUse(at), oldest); await p.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c && c.plan && !c.plan.exchangeEdited; });
  const p3 = await P(); assert.deepStrictEqual(flat(p3.plan), flat(p0.plan)); const arch2 = await p.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length);
  assert(arch2 >= arch1); ok('«ابدأ من هذه الخطة» يسترجع النسخة السابقة (قبل الاستوديو) كما كانت، والنسخة المعدّلة تبقى في السجل');

  // ٩) مسار الجرامات سليم
  await p.evaluate(() => DPApp.A.new('ath')); const ath = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; if (!c || c.kind !== 'athlete') return 'skip'; Object.assign(c, { name: 'كريم', sex: 'ذكر', age: 28, weight: 80, height: 180 }); DPApp.S.tab = 'gen'; DPApp.A.genStep(2); return 'go'; });
  if (ath === 'go') { await p.waitForSelector('.gentab.gs .gsst'); assert.strictEqual(await p.locator(OPEN).count(), 0); ok('عميل الجرامات: «استوديو الجرامات» كما هو وبلا زر استوديو الحصص'); }
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات «استوديو الحصص» الكاملة'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
