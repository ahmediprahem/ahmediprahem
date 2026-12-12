// 2.91: «استوديو الحصص» سيناريو كامل بعميل وهمي (صيام سنة + أصناف مستبعدة): التبديل، التقسيم، النقل، السحب، التثبيت، التراجع،
// الحفظ مع الأرشفة، إعادة الفتح بعد إعادة التحميل، استرجاع النسخة السابقة، والجوال 390px. SHOT=<بادئة> يحفظ لقطات.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
const SHOT = process.env.SHOT, DPR = +(process.env.SHOT_DPR || 1);
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: DPR }), p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  const ADMIN = fileUrl(path.resolve(__dirname, '../admin.html')), SEL = 'iframe[title="استوديو الحصص"]';
  const C = (js, a) => p.evaluate(([js, a]) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; return new Function('c', 'a', js)(c, a); }, [js, a]);
  await p.goto(ADMIN); await login(p);
  await p.evaluate(() => DPApp.A.genNew()); await p.fill('[data-f="name"]', 'عميل تجريبي'); await p.selectOption('[data-f="sex"]', 'أنثى'); await p.fill('[data-f="age"]', '35'); await p.fill('[data-f="weight"]', '78'); await p.fill('[data-f="height"]', '162'); await p.press('[data-f="height"]', 'Tab');
  await require('./need48_helper')(p, 'goal', 2); await require('./need48_helper')(p, 'activity', 1);
  const fast = async () => { await p.evaluate(() => { DPApp.A.f246Go(1); DPApp.A.genStep(3); }); await p.waitForSelector('[data-a="f246Fast"]'); await p.click('[data-a="f246Fast"]'); await p.waitForSelector('.gensend:not(.gen-st-none)'); };
  await fast();
  // استبعاد صنفين ظهرا في الخطة + صيام الاثنين والخميس، ثم إعادة التوليد
  const ex = await C('var s = {}; c.plan.days.forEach(function (d) { d.slots.forEach(function (x) { x.lines.forEach(function (l) { s[l.name] = (s[l.name] || 0) + 1; }); }); }); return Object.keys(s).sort(function (x, y) { return s[y] - s[x]; }).slice(0, 2);');
  await C('c.avoid = a; c.gen.week = "fast"; c.gen.fastPat = 1;', ex); await fast();
  const pl = await C('var nm = []; c.plan.days.forEach(function (d) { d.slots.forEach(function (x) { x.lines.forEach(function (l) { nm.push(l.name); }); }); }); return { nm: nm, fast: c.plan.days.filter(function (d) { return d.fast; }).length, n: c.plan.days.length };');
  assert(ex.every((x) => pl.nm.indexOf(x) < 0), 'صنف مستبعد في الخطة'); assert.strictEqual(pl.n, 7);
  ok('عميل وهمي: الصنفان المستبعدان (' + ex.join('، ') + ') خارج الخطة، و' + pl.fast + ' يوم صيام في الأسبوع');
  // ---- فتح الاستوديو (كمبيوتر)
  await p.click('[data-a="exStudioOpen"]'); await p.waitForSelector(SEL); const fr = await (await p.$(SEL)).contentFrame(); await fr.waitForSelector('#meal0 .food');
  const FE = (fn, a) => fr.evaluate(fn, a);
  assert.strictEqual(await FE((ex) => F.filter((f) => f && ex.includes(f.n)).length, ex), 0, 'المستبعد ظاهر في بنك الاستوديو');
  const tot = () => FE(() => { const t = {}; day().meals.forEach((m) => m.items.forEach((x) => { t[group(x.id)] = Math.round(((t[group(x.id)] || 0) + x.e) * 1000) / 1000; })); return JSON.stringify(Object.keys(t).sort().map((k) => [k, t[k]])); });
  if (SHOT) await p.screenshot({ path: SHOT + '_desk.png' });
  ok('الاستوديو يفتح من مراجعة الخطة، وبنك الأصناف بلا المستبعد');
  // ---- تبديل داخل المجموعة مع تقسيم (النصف)
  const t0 = await tot(), it0 = await FE(() => day().meals[0].items.length), nm0 = await FE(() => F[day().meals[0].items[0].id].n);
  await fr.click('#meal0 .food .actions button.swap'); await fr.waitForSelector('#alts .altbtn'); const alt = (await fr.textContent('#alts .altbtn b')).trim();
  await fr.click('#alts .altbtn'); await fr.waitForSelector('#part'); await fr.click('#pop .pills button:has-text("النصف")'); await fr.waitForTimeout(150);
  if (SHOT) await p.screenshot({ path: SHOT + '_swap.png' });
  await fr.click('#pop button:has-text("اعتمد التبديل")'); await fr.waitForTimeout(250);
  const names = await FE(() => day().meals[0].items.map((x) => F[x.id].n));
  assert(names.includes(nm0) && names.includes(alt), names.join('، ')); assert.strictEqual(await tot(), t0, 'تغيّر مجموع الحصص');
  ok('تبديل + تقسيم: نصف «' + nm0 + '» صار «' + alt + '» ومجموع حصص كل مجموعة ثابت');
  // ---- نقل جزء إلى وجبة أخرى
  await fr.click('#meal0 .food >> nth=0 >> .actions button[title="نقل حصص"]'); await fr.waitForSelector('#dest'); const dest = +(await fr.inputValue('#dest'));
  await fr.click('#pop .pills button:has-text("النصف")'); await fr.click('#pop button:has-text("نقل الحصص")'); await fr.waitForTimeout(250);
  assert.strictEqual(await tot(), t0, 'النقل غيّر المجموع'); ok('نقل نصف صنف إلى وجبة ' + (dest + 1) + ' والمجموع ثابت');
  // ---- سحب صنف كامل إلى وجبة أخرى
  const cnt = () => FE(() => day().meals.map((m) => m.items.length)); const c1 = await cnt();
  await fr.locator('#meal0 .food').first().dragTo(fr.locator('#meal2')); await fr.waitForTimeout(250); let how = 'بالماوس';
  if (JSON.stringify(c1) === JSON.stringify(await cnt())) { how = 'بأحداث السحب'; await FE(() => { const dt = new DataTransfer(), s = document.querySelector('#meal0 .food'), t = document.querySelector('#meal2'); s.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt })); t.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })); t.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); s.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt })); }); await fr.waitForTimeout(250); }
  let c2 = await cnt(); if (JSON.stringify(c1) === JSON.stringify(c2)) { await fr.waitForSelector('#pop[open]', { timeout: 2000 }).catch(() => { }); if (await fr.$('#pop[open] button:has-text("نقل الحصص")')) { await fr.click('#pop button:has-text("نقل الحصص")'); await fr.waitForTimeout(250); } c2 = await cnt(); }
  assert.notDeepStrictEqual(c2, c1, 'السحب لم ينقل'); assert.strictEqual(await tot(), t0); ok('السحب والإفلات (' + how + ') ينقل الصنف بين الوجبات (' + c1.join('/') + ' ← ' + c2.join('/') + ')');
  // ---- تثبيت + تراجع/إعادة
  await fr.click('#meal1 .food .actions button[title="تثبيت"]'); assert.strictEqual(await FE(() => day().meals[1].items[0].lock), true);
  await fr.click('#meal1 .food .stepper button[title="زود نصف حصة"]').catch(() => { });
  const before = await FE(() => JSON.stringify(state)); await FE(() => historyGo(true)); assert.notStrictEqual(await FE(() => JSON.stringify(state)), before); await FE(() => historyGo(false)); assert.strictEqual(await FE(() => JSON.stringify(state)), before);
  assert(await fr.$('#meal1 .food.locked, #meal1 .food .actions button[title="إلغاء التثبيت"]')); ok('التثبيت يقفل الصنف، والتراجع/الإعادة يرجّع الحالة كما هي');
  // ---- الحفظ: يؤرشف السابقة ثم يكتب
  const arch0 = await p.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length), planBefore = await C('return JSON.stringify(c.plan);');
  const saved = await FE(() => JSON.stringify(state.days[d].meals.map((m) => m.items.map((x) => [F[x.id].n, x.e, !!x.lock]))));
  await fr.click('#applyStudio'); await p.waitForSelector(SEL, { state: 'detached' }); await p.waitForTimeout(400);
  const after = await C('return { ed: !!c.plan.exchangeEdited, arch: (DPApp.S.versions || []).filter(function (v) { return v.kind === "arch"; }).length };');
  assert(after.ed); assert.strictEqual(after.arch, arch0 + 1, 'لم تُؤرشف النسخة السابقة'); ok('«حفظ في الخطة»: نسخة سابقة في الأرشيف (' + arch0 + ' ← ' + after.arch + ')، والخطة معلّمة معدّلة، ولا إرسال');
  if (SHOT) await p.screenshot({ path: SHOT + '_saved.png' });
  // ---- إعادة التحميل وإعادة الفتح
  const code = await p.evaluate(() => DPApp.S.cur); await p.reload(); await login(p); await p.evaluate((v) => DPApp.A.pick(v), code); await p.waitForTimeout(300);
  await p.evaluate(() => DPApp.A.genOpen(5)); await p.waitForSelector('[data-a="exStudioOpen"]'); await p.click('[data-a="exStudioOpen"]'); await p.waitForSelector(SEL);
  const fr2 = await (await p.$(SEL)).contentFrame(); await fr2.waitForSelector('#meal0 .food');
  const re = await fr2.evaluate(() => JSON.stringify(state.days[d].meals.map((m) => m.items.map((x) => [F[x.id].n, x.e, !!x.lock]))));
  assert.strictEqual(re, saved, 'الخطة بعد إعادة الفتح تختلف'); ok('بعد إعادة تحميل الصفحة: الاستوديو يفتح بنفس التعديلات والتثبيت');
  await fr2.getByRole('button', { name: 'إغلاق', exact: true }).first().click(); await p.waitForSelector(SEL, { state: 'detached' });
  // ---- استرجاع النسخة السابقة من الأرشيف
  const at = await p.evaluate(() => DPApp.S.versions.filter((v) => v.kind === 'arch')[0].at); await p.evaluate((v) => DPApp.A.arUse(v), at); await p.waitForTimeout(800);
  const back = await C('return JSON.stringify(c.plan);'); assert.strictEqual(back, planBefore, 'الاسترجاع لم يرجّع الخطة السابقة'); ok('«ابدأ من هذه الخطة» يرجّع النسخة السابقة بالضبط (قبل التعديل)');
  // ---- الجوال 390
  await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => DPApp.A.genOpen(5)); await p.waitForSelector('[data-a="exStudioOpen"]');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); if (SHOT) await p.waitForTimeout(900), await p.screenshot({ path: SHOT + '_m_review.png' });
  await p.click('[data-a="exStudioOpen"]'); await p.waitForSelector(SEL); const fm = await (await p.$(SEL)).contentFrame(); await fm.waitForSelector('#meal0 .food');
  assert(await fm.evaluate(() => document.body.scrollWidth <= innerWidth + 1), 'تمرير أفقي في الاستوديو على الجوال');
  const small = await fm.evaluate(() => [...document.querySelectorAll('#meal0 .food .actions button, .days button')].filter((e) => e.offsetParent).map((e) => Math.round(e.getBoundingClientRect().height)).filter((h) => h < 28));
  if (SHOT) await p.screenshot({ path: SHOT + '_m_studio.png' });
  await fm.click('#meal0 .food .actions button.swap'); await fm.waitForSelector('#alts .altbtn'); if (SHOT) await p.screenshot({ path: SHOT + '_m_swap.png' }); await fm.evaluate(() => closeD());
  await fm.getByRole('button', { name: 'إغلاق', exact: true }).first().click(); await p.waitForSelector(SEL, { state: 'detached' });
  ok('الجوال 390px: المراجعة والاستوديو ونافذة البدائل بلا تمرير أفقي' + (small.length ? ' (أزرار < 28px: ' + small.length + ')' : ''));
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات «استوديو الحصص» الكاملة'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
