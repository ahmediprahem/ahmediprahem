// 2.92 «استوديو الحصص V4» داخل زنها Pro الحقيقي (محطة محلية + «زنها» على iPhone، بلا خدمات مدفوعة):
// الخطة القديمة (توزيع محدّد) تفتح كما هي ← «توزيع حر من الصفر» بعد فحص السلامة ← عدد الوجبات 3..6 ← تعديل الاسم
// ← مساعد زنها (وصفة + صورة بردود وهمية) ← الحفظ مع الأرشفة ← إعادة التحميل وإعادة الفتح ← الإرسال للعميل (بلا محفظة ولا بدائل لليوم الحر)
// ← السعرات الاسمية مقابل المستهدفة ← بنك الوجبات بلا وجبات المراجعة ← الجوال 390px. SHOT=<بادئة> يحفظ لقطات.
const assert = require('assert'), linked = require('./hx_link_helper'), login = require('./auth_helper');
const SHOT = process.env.SHOT; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC';
const SEL = 'iframe[title="استوديو الحصص"]';
(async () => {
  const { d, m, cPoll, close } = await linked('exv4', errs); const sent = [];
  await d.route('**/v1/ai/food', async (rt) => { sent.push(JSON.parse(rt.request().postData() || '{}')); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', title: 'شوفان بالموز', ingredients: ['4 ملعقة كبيرة شوفان جاف', '1 كوب حليب قليل الدسم', '1 حبة متوسطة موز'], steps: ['سخّن الحليب', 'أضف الشوفان'], minutes: 10, img: 'oatmeal with banana' }) }); });
  await d.route('**/v1/ai/recipe-img', (rt) => { sent.push({ img: 1 }); return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, src: 'flux', mime: 'image/png', img: PNG }) }); });
  const C = (js, a) => d.evaluate(([js, a]) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return new Function('c', 'a', js)(c, a); }, [js, a]);
  const frame = async () => { await d.waitForSelector(SEL); const f = await (await d.$(SEL)).contentFrame(); await f.waitForSelector('#applyStudio'); return f; };
  const closeStudio = async (f) => { await f.getByRole('button', { name: 'إغلاق', exact: true }).first().click(); await d.waitForSelector(SEL, { state: 'detached' }); };

  await C('c.gen = c.gen || {}; c.gen.rev = 1;');      // فحص السلامة معتمد (كما في e2e_aibk185)
  // ---- 1) الخطة القديمة (توزيع محدّد من القوالب، أُرسلت للعميل) تفتح كما هي ولا تتغير بالإغلاق
  const old = await C('return { plan: JSON.stringify(c.plan), method: c.plan.method, free: c.plan.days.some(function (d) { return d.exchangeStudio && d.exchangeStudio.free; }) };');
  assert.strictEqual(old.method, 'eqv'); assert(!old.free);
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForSelector('[data-a="exStudioOpen"]:not([data-v])'); await d.click('[data-a="exStudioOpen"]:not([data-v])');
  let f = await frame(); await f.waitForSelector('#meal0 .food');
  const o = await f.evaluate(() => ({ open: state.days.some((x) => x.openPlan), meals: state.days[0].meals.length, review: boot.bank.length }));
  assert(!o.open); if (SHOT) await d.screenshot({ path: SHOT + '_old_desk.png' });
  await closeStudio(f); assert.strictEqual(await C('return JSON.stringify(c.plan);'), old.plan, 'الخطة القديمة تغيّرت بمجرد الفتح');
  const sw0 = await m.locator('[data-act="swapGo"]').count();
  ok('الخطة القديمة (توزيع محدّد، ' + o.meals + ' وجبات) تفتح في الاستوديو كما هي، والإغلاق لا يغيّرها؛ و«بدّلت صنف» في «زنها» كما هو (' + sw0 + ')');

  // ---- 2) بنك الوجبات داخل الاستوديو بلا وجبات المراجعة، وكتالوج المراجعة غير مفعّل
  const EN = require('../src/engine'), DJ = require('../src/data.json'), rv = DJ.bank.filter((b) => b.on && EN.mealHeld(b)).map((b) => b.n), tg = DJ.bank.filter((b) => EN.bookTagged(b) && !EN.mealHeld(b)).map((b) => b.n);
  const bk = { review: rv.length, ids: rv }; assert(bk.review > 0);
  f = null; await d.click('[data-a="exStudioOpen"]:not([data-v])'); f = await frame();
  const inBank = await f.evaluate((ids) => boot.bank.filter((b) => ids.includes(b.name)).length, bk.ids), tagIn = await f.evaluate((ids) => boot.bank.filter((b) => ids.includes(b.name)).length, tg); await closeStudio(f);
  assert.strictEqual(inBank, 0, 'وجبة بخطأ مؤكد ظاهرة في البنك'); assert(tagIn > 20, 'وجبات «الكتيّب» السليمة غائبة');
  ok('بنك الاستوديو: ' + o.review + ' وجبة، فيها ' + tagIn + ' من وجبات «الكتيّب»، وبلا الـ' + bk.review + ' ذات الخطأ المؤكد');

  // ---- 3) «توزيع حر من الصفر» بعد فحص السلامة (من خطوة الحصص)
  const arch0 = await d.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length);
  await d.evaluate(() => { DPApp.A.genOpen(4); DPApp.A.genEs(3); }); await d.waitForSelector('[data-a="exStudioOpen"][data-v="new"]');
  if (SHOT) { await d.locator('.f292free').scrollIntoViewIfNeeded(); await d.evaluate(() => window.scrollBy(0, -120)); await d.waitForTimeout(300); await d.screenshot({ path: SHOT + '_entry.png' }); }
  await d.click('[data-a="exStudioOpen"][data-v="new"]'); f = await frame();
  const e0 = await f.evaluate(() => ({ open: state.days.every((x) => x.openPlan), empty: state.days.every((x) => x.meals.every((a) => !a.items.length)), meals: day().meals.length }));
  assert(e0.open && e0.empty); if (SHOT) await d.screenshot({ path: SHOT + '_free_empty.png' });
  ok('«توزيع حر من الصفر»: أسبوع فارغ بمحفظة اليوم كاملة (' + e0.meals + ' وجبات)، والخطة الحالية لم تُمسّ');

  // ---- 4) عدد الوجبات 6 ثم 3 ثم 6
  const resize = async (k) => { await f.click('button:has-text("عدد الوجبات")'); await f.click('#pop button:has-text("' + k + ' وجبات")'); await f.waitForTimeout(150); return f.evaluate(() => day().meals.length); };
  assert.strictEqual(await resize(6), 6); assert.strictEqual(await resize(3), 3); assert.strictEqual(await resize(6), 6);
  ok('عدد وجبات اليوم يتغيّر 6 ← 3 ← 6 من «عدد الوجبات»');

  // ---- 5) تعديل الاسم
  await f.click('#meal0 button:has-text("تعديل الاسم")'); await f.fill('#v4name', 'فطار الشغل'); await f.fill('#v4dish', 'فول بالزيت'); await f.click('#pop button:has-text("حفظ")'); await f.waitForTimeout(150);
  assert.deepStrictEqual(await f.evaluate(() => [day().meals[0].title, day().meals[0].dish]), ['فطار الشغل', 'فول بالزيت']);
  ok('«تعديل الاسم»: موعد الوجبة «فطار الشغل» واسم الطبق «فول بالزيت»');

  // ---- 6) مساعد زنها: وصفة + صورة بردود وهمية، ثم «إضافة إلى»
  await f.click('#meal1 button:has-text("مساعد زنها")'); await f.fill('#v4ask', 'شوفان بالموز'); await f.click('#pop button:has-text("اقتراح")');
  await f.waitForSelector('#pop button:has-text("إنشاء صورة")', { timeout: 8000 });
  assert.strictEqual(sent[0].mode, 'recipe'); assert.strictEqual(sent[0].dish, 'شوفان بالموز'); assert(!JSON.stringify(sent[0]).includes(await C('return c.name;')), 'اسم العميل في طلب المساعد');
  await f.click('#pop button:has-text("إنشاء صورة")'); await f.waitForSelector('#v4photo img', { timeout: 8000 });
  if (SHOT) await d.screenshot({ path: SHOT + '_ai.png' });
  await f.click('#pop button:has-text("إضافة إلى")'); await f.waitForTimeout(200);
  const a1 = await f.evaluate(() => { const a = day().meals[1]; return { dish: a.dish, n: a.items.length, img: /^data:image\//.test(a.image || '') }; });
  assert(a1.dish === 'شوفان بالموز' && a1.n >= 2 && a1.img, JSON.stringify(a1)); assert(sent.some((x) => x.img));
  ok('مساعد زنها (رد وهمي): الوصفة طوبقت محلياً (' + a1.n + ' أصناف) وصورتها، ثم أُضيفت للوجبة؛ الطلب بلا اسم العميل');

  // ---- 7) ملء باقي الأسبوع من المتبقي (أول صنف متاح لكل مجموعة) ثم الحفظ
  await f.evaluate(() => {
    for (let k = 0; k < state.days.length; k++) {
      const p = cp(state.days[k]);
      for (let g = 0; g < 13; g++) { let r = diff(p)[g]; if (!(r > 0)) continue; const id = ids.find((i) => F[i] && group(i) === g && v4Allowed(i)); if (id == null) continue; const free = p.meals.map((a, j) => j).filter((j) => !kept(p, j) && !(k === 0 && j === 1)); /* وجبة الوصفة تبقى كما هي: الصورة مربوطة بمكوناتها */ let j = 0; while (r > 1e-6 && free.length) { const e = Math.min(1, r); add(p, free[j % free.length], id, e); r -= e; j++; } }
      p.meals.forEach((a, j) => { if (!a.items.length) { const id = ids.find((i) => F[i] && group(i) === 9 && v4Allowed(i)); add(p, j, id, 0.5); } });
      state.days[k] = p;
    }
    draw();
  });
  if (SHOT) await d.screenshot({ path: SHOT + '_free_full.png' });
  await f.click('#applyStudio'); await d.waitForSelector(SEL, { state: 'detached', timeout: 10000 }); await d.waitForTimeout(400);
  const sv = await C('var p = c.plan, s0 = p.days[0].slots; return { free: p.days.every(function (d) { return d.exchangeStudio && d.exchangeStudio.free; }), n: s0.length, name: s0[0].exchangeName, dish: s0[0].mealLabel, photo: /^data:image\\//.test(s0[1].exchangePhoto || ""), arch: (DPApp.S.versions || []).filter(function (v) { return v.kind === "arch"; }).length, planSrc: c.planSrc, kcal: s0.map(function (s) { return [s.targetKcal, s.actualKcal, s.deltaKcal, s.kcal, s.pct]; }), T: p.targets.kcal };');
  assert(sv.free && sv.n === 6 && sv.name === 'فطار الشغل' && sv.dish === 'فول بالزيت' && sv.photo, JSON.stringify(sv));
  const man = await d.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch' && v.why.indexOf('manual') >= 0).map((v) => v.at));
  assert(man.length === 1 && sv.arch >= arch0, 'لم تُؤرشف الخطة السابقة');      // الأرشيف لا يكرر نسخة مطابقة: الخطة المرسلة مؤرشفة من قبل فتُعلَّم «manual»
  ok('الحفظ: أسبوع حر (6 وجبات يوم 1)، الاسمان والصورة محفوظة، والخطة السابقة في الأرشيف (معلّمة «حفظ يدوي»)، ولا إرسال');

  // ---- 8) النمط الحر: لا هدف سعرات لكل وجبة؛ سعرات الوجبة من حصصها الفعلية، والمرجع محفظة اليوم
  sv.kcal.forEach((k) => { assert(k[0] === undefined && k[2] === undefined, 'هدف لكل وجبة في اليوم الحر: ' + JSON.stringify(k)); assert(Number.isFinite(k[1])); assert.strictEqual(k[1], k[3]); });
  const sumA = sv.kcal.reduce((a, k) => a + k[1], 0);
  ok('التوزيع الحر بلا هدف سعرات لكل وجبة: سعرات كل وجبة من حصصها الفعلية (يوم 1: ' + sumA + ' من محفظة اليوم، هدف اليوم ' + Math.round(sv.T) + ')');
  // اتساق السعرات: الخطة = المعاينة/الطباعة = الاستوديو = «زنها»
  const k0 = sv.kcal.map((k) => k[3]);
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForTimeout(500);
  const pr = await d.evaluate(() => [...document.querySelectorAll('td.o small')].map((e) => +(/(\d+) سعرة/.exec(e.textContent) || [])[1]).filter(Number.isFinite));
  assert.deepStrictEqual(pr.slice(0, k0.length), k0, 'المعاينة/الطباعة: ' + pr.slice(0, 8).join(','));
  const ks = await C('return planOf(c).snap().days[0].slots.map(function (s) { return s.kcal; });'); assert.deepStrictEqual(ks, k0, 'لقطة العميل');
  if (SHOT) { await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForTimeout(500); await d.screenshot({ path: SHOT + '_saved.png' }); }

  // ---- 9) إعادة التحميل وإعادة الفتح
  const code = await d.evaluate(() => DPApp.S.cur), snap0 = await C('return JSON.stringify(c.plan.days[0].slots.map(function (s) { return [s.exchangeName || "", s.mealLabel || "", s.lines.map(function (l) { return [l.name, l.e]; })]; }));');
  await d.reload(); await login(d); await d.evaluate((v) => DPApp.A.pick(v), code); await d.waitForTimeout(300);
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForSelector('[data-a="exStudioOpen"]:not([data-v])'); await d.click('[data-a="exStudioOpen"]:not([data-v])'); f = await frame();
  const re = await f.evaluate(() => ({ open: state.days[0].openPlan, n: state.days[0].meals.length, t: state.days[0].meals[0].title, dish: state.days[0].meals[0].dish }));
  assert(re.open && re.n === 6 && re.t === 'فطار الشغل' && re.dish === 'فول بالزيت', JSON.stringify(re));
  const kst = await f.evaluate(() => [...document.querySelectorAll('section.meal .cardtop small')].map((e) => +(/(\d+) سعرة/.exec(e.textContent) || [])[1]));
  assert.deepStrictEqual(kst, k0, 'الاستوديو: ' + kst.join(',')); assert(await f.$('.v4left'), 'لا يظهر المتبقي من اليوم');
  ok('اتساق السعرات في يوم 1: الخطة = المعاينة/الطباعة = الاستوديو = لقطة «زنها» (' + k0.join('، ') + ')، و«المتبقي من اليوم» ظاهر في كل وجبة');
  await closeStudio(f);
  assert.strictEqual(await C('return JSON.stringify(c.plan.days[0].slots.map(function (s) { return [s.exchangeName || "", s.mealLabel || "", s.lines.map(function (l) { return [l.name, l.e]; })]; }));'), snap0);
  ok('بعد إعادة تحميل الصفحة: الاستوديو يفتح بالتوزيع الحر نفسه (6 وجبات والأسماء)');

  // ---- 10) العميل: لقطة الخطة بلا محفظة الأخصائي ولا بدائل للأيام الحرة، ثم الإرسال ووصولها لـ«زنها»
  const sn = await C('return JSON.stringify(planOf(c).snap());'), S = JSON.parse(sn);
  assert(!/exchangeStudio|"goal"|"locks"|targetKcal|deltaKcal/.test(sn), 'محفظة الأخصائي في لقطة العميل');
  assert(S.days.every((dy) => dy.slots.every((s) => s.lines.every((l) => !l[3].length))), 'بدائل في يوم حر');
  assert.strictEqual(S.days[0].slots[0].name, 'فطار الشغل'); assert.strictEqual(S.days[0].slots[0].meal, 'فول بالزيت');
  await d.click('main .gensend [data-a="hxSendPlan"]'); await d.waitForFunction(() => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx || {}).planV >= 2, null, { timeout: 15000 });
  await cPoll(); await m.waitForTimeout(400); const mt = await m.evaluate(() => document.body.innerText);
  assert(/فطار الشغل|فول بالزيت|شوفان بالموز/.test(mt) || await m.evaluate(() => JSON.stringify(window.HissatiApp.state()).includes('فطار الشغل')), 'الخطة لم تصل لزنها');
  assert.strictEqual(S.days.every((dy) => dy.free === 1), true, 'free=1');
  await m.evaluate(() => { const A = window.HissatiApp; A.render(); }); await m.waitForTimeout(300);
  assert.strictEqual(await m.locator('[data-act="swapGo"], .it .sw[data-act="swap"]').count(), 0, 'أداة استبدال ظاهرة في يوم حر');
  if (SHOT) await m.screenshot({ path: SHOT + '_client.png' });
  ok('«زنها»: وصلت الخطة الحرة بأسماء الوجبات، بلا محفظة الأخصائي ولا بدائل، وبلا «بدّلت صنف» ولا زر استبدال');

  // ---- 11) الجوال 390px
  await d.setViewportSize({ width: 390, height: 844 }); await d.evaluate(() => DPApp.A.genOpen(5)); await d.waitForSelector('[data-a="exStudioOpen"]:not([data-v])');
  assert(await d.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await d.click('[data-a="exStudioOpen"]:not([data-v])'); f = await frame(); await f.waitForSelector('#meal0 .food');
  assert(await f.evaluate(() => document.body.scrollWidth <= innerWidth + 1), 'تمرير أفقي في الاستوديو على الجوال');
  if (SHOT) await d.screenshot({ path: SHOT + '_m_studio.png' });
  await f.click('button:has-text("جدول التوزيع")'); await f.waitForSelector('#pop table'); if (SHOT) await d.screenshot({ path: SHOT + '_m_table.png' }); await f.evaluate(() => closeD());
  await closeStudio(f); ok('الجوال 390px: المراجعة والاستوديو وجدول التوزيع بلا تمرير أفقي للصفحة');

  // ---- 12) استرجاع الخطة القديمة من الأرشيف
  await d.setViewportSize({ width: 1440, height: 900 }); await d.evaluate((v) => DPApp.A.arUse(v), man[0]); await d.waitForTimeout(800);
  assert.strictEqual(await C('return JSON.stringify(c.plan);'), old.plan, 'الاسترجاع لم يرجّع الخطة القديمة'); ok('«ابدأ من هذه الخطة» يرجّع الخطة القديمة (توزيع محدّد) بالضبط');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  await close(); console.log('\nنجح', n, 'اختبارات «استوديو الحصص V4»');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
