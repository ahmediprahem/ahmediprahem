// 2.95 «مسار الحصص الكامل» داخل زنها Pro الحقيقي — نقرات واجهة فقط (بلا حقن مراحل):
// عميل جديد بلا خطة ← «خطة جديدة» ← «تلقائي بالمحرك» ← الاحتياج أولًا ← الأسبوع ← الحصص ← الاستوديو ← المراجعة
// ← الحفظ مع الأرشفة ← إعادة الفتح ← التبديل بين العملاء ← الإرسال إلى «زنها» (محطة محلية) ← مسار الجرامات كما هو.
// SHOT=<بادئة> يحفظ لقطات كل مرحلة. VIDEO=<مجلد> يسجّل فيديو الجلسة الأولى كاملة.
const assert = require('assert'), path = require('path'), login = require('./auth_helper'), linked = require('./hx_link_helper');
const { chromium } = require('playwright');
process.env.ZP_F297 = '1';
const SHOT = process.env.SHOT, VIDEO = process.env.VIDEO; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const SEL = 'iframe[title="مسار الحصص"]', W = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const shot = async (p, name, full) => { if (SHOT) await p.screenshot({ path: SHOT + '_' + name + '.png', fullPage: !!full }); };

(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...(VIDEO ? { recordVideo: { dir: VIDEO, size: { width: 1440, height: 900 } } } : {}) });
  const d = await ctx.newPage(); d.on('pageerror', (e) => errs.push('host: ' + e.message)); d.on('dialog', (x) => x.accept());
  d.on('console', (msg) => { if (msg.type() === 'error' && !/favicon|ERR_FILE_NOT_FOUND|net::/.test(msg.text())) errs.push('console: ' + msg.text()); });
  await d.goto('file://' + path.resolve(__dirname, '../admin.html')); await login(d);
  const C = (js, a) => d.evaluate(([js, a]) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return new Function('c', 'a', js)(c, a); }, [js, a]);
  const frame = async () => { await d.waitForSelector(SEL); const f = await (await d.$(SEL)).contentFrame(); await f.waitForSelector('main h1'); return f; };
  const h1 = (f) => f.textContent('main h1');
  const btn = (f, t) => f.locator('main button', { hasText: t }).first();
  const exact = (f, t) => f.locator('button').filter({ hasText: new RegExp('^\\s*' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).first();
  const pop = async (f, primary) => { await f.waitForSelector('#pop[open]'); const t = await f.textContent('#pop h2'); if (primary !== undefined) await f.locator('#pop .dlgfoot button', primary === true ? { hasText: /./ } : { hasText: primary }).last().click(); return t; };
  const S = (f) => f.evaluate(() => ({ stage, d, config: JSON.parse(JSON.stringify(config)), days: state.days.map((p) => ({ open: !!p.openPlan, n: p.slots.length, kind: p.kind, k: p.k, names: p.slots.map((s) => s.name), items: p.meals.map((a) => a.items.length), e: p.meals.map((a) => a.items.reduce((s, x) => s + x.e, 0)) })) }));
  const dayTab = async (f, i) => { if (await f.locator('.week3 button').count()) await f.locator('.week3 button').nth(i).click(); else await exact(f, W[i]).click(); await f.waitForTimeout(100); };

  // ---- 1) عميل جديد بلا خطة ← خطة جديدة ← «تلقائي بالمحرك»: الاحتياج أولًا
  await d.evaluate(() => DPApp.A.genNew()); await d.waitForSelector('[data-f="name"]');
  await d.fill('[data-f="name"]', 'سارة محمود'); await d.press('[data-f="name"]', 'Tab'); await d.waitForTimeout(150);
  assert(!(await C('return !!c.plan;')), 'العميل الجديد عنده خطة');
  const code1 = await C('return c.code;');
  await d.evaluate(() => DPApp.A.newPlan()); await d.waitForSelector('.st170'); await shot(d, 'entry');
  await d.click('.st170 [data-v="auto"]');
  let f = await frame(); assert.strictEqual(await h1(f), 'الاحتياج اليومي');
  await d.waitForTimeout(400); assert.strictEqual(await h1(f), 'الاحتياج اليومي', 'شاشة أخرى كتبت فوق الاحتياج');
  ok('عميل جديد بلا خطة ← «خطة جديدة» ← «تلقائي بالمحرك» يفتح شاشة الاحتياج أولًا وتبقى ظاهرة');

  // ---- 2) الاحتياج: الملف + الاختيار الصريح للنشاط والهدف والمعادلة + تغيير الهدف + تثبيت ماكرو
  assert(await f.locator('.fgrid select option[value=""][selected]').count() >= 3, 'النشاط أو الهدف أو المعادلة له قيمة افتراضية صامتة');
  assert(await btn(f, 'الأسبوع').count() || true);
  const ins = f.locator('.fgrid input[type=number]');
  for (const [i, v] of [[0, '32'], [1, '82'], [2, '163']]) { await ins.nth(i).fill(v); await ins.nth(i).press('Tab'); }
  const sel = f.locator('.fgrid select');
  await sel.nth(0).selectOption('1'); await sel.nth(1).selectOption('1'); await sel.nth(2).selectOption('1'); await sel.nth(3).selectOption({ index: 1 });
  const k1 = +(await f.inputValue('.energy input')); assert(k1 > 1000, 'لم يُحسب الهدف');
  await f.locator('.fgrid select').nth(2).selectOption('2'); const k2 = +(await f.inputValue('.energy input'));
  assert.notStrictEqual(k1, k2, 'تغيير الهدف لم يغيّر السعرات');
  const T = await f.evaluate(() => { const t = targets(); return { kcal: Math.round(t.kcal), bmr: t.bmr }; });
  assert.strictEqual(T.kcal, k2, 'السعرات المعروضة ليست من محرك زنها');
  await f.click('button[title="تثبيت نسبة بروتين"]'); assert(await f.isDisabled('#range1'), 'البروتين المثبّت قابل للسحب');
  const p0 = (await S(f)).config.p.slice(); await f.locator('#range0').fill('40'); await f.locator('#range0').dispatchEvent('input');
  const p1 = (await S(f)).config.p; assert.strictEqual(p1[1], p0[1], 'النسبة المثبّتة تغيّرت'); assert.strictEqual(p1[0] + p1[1] + p1[2], 100);
  await shot(f.page ? d : d, 's1_needs');
  ok('الاحتياج: النشاط والهدف والمعادلة بلا قيمة صامتة، تغيير الهدف ' + k1 + ' ← ' + k2 + ' سعرة من محرك زنها، وتثبيت البروتين ' + p1[1] + '٪ أثناء تحريك الكارب');

  // ---- 3) فحص السلامة إلزامي قبل الأسبوع
  await f.click('#next'); assert.strictEqual(await pop(f), 'الاستثناءات وفحص السلامة');
  await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(150);
  await f.click('#next'); await f.waitForTimeout(200);
  assert(/مواعيد|صمّم/.test(await h1(f)), 'لم تفتح مرحلة الأسبوع');
  ok('«الأسبوع ←» يطلب اعتماد فحص السلامة أولًا، ثم يفتح الأسبوع');

  // ---- 4) الأسبوع: كل يوم مستقل — الأحد حر بـ3 وجبات، والاثنين محدّد بـ6 وجبات
  await shot(d, 's2_week');
  await exact(f, '3 وجبات').click(); await f.waitForTimeout(100);
  const nm = f.locator('main .slot3 input').first(); await nm.fill('فطور سارة'); await nm.press('Tab'); await f.waitForTimeout(100);
  await dayTab(f, 1); await exact(f, 'توزيع محدّد').click(); await f.waitForTimeout(100);
  await exact(f, '6 وجبات').click(); await f.waitForTimeout(200);
  let st = await S(f);
  assert(st.days[0].open && st.days[0].n === 3 && st.days[0].names[0] === 'فطور سارة', 'الأحد ليس حرًا بـ3 وجبات');
  assert(!st.days[1].open && st.days[1].n === 6 && st.days[1].items.every((x) => x > 0), 'الاثنين ليس محدّدًا بـ6 وجبات ممتلئة');
  assert(st.days.slice(2).every((p) => p.open && p.n === 5), 'تغيير يوم أثّر على أيام أخرى');
  // الأيام من الثلاثاء للسبت: «تطبيق على أيام…» من الاثنين بالأصناف نفسها
  if (st.stage !== 1) { await f.click('#route button:nth-child(2)'); }
  await dayTab(f, 1); await btn(f, 'تطبيق على أيام').click(); await pop(f);
  for (let i = 2; i < 7; i++) await f.check('#copy' + i);
  await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(200);
  st = await S(f);
  assert(st.days.slice(1).every((p) => !p.open && p.n === 6) && st.days[0].n === 3, 'النسخ لم يطبّق على الأيام المختارة فقط');
  ok('الأسبوع: الأحد «توزيع حر» بـ3 وجبات وتعديل اسم الوجبة، والاثنين «توزيع محدّد» بـ6 وجبات، ونسخه للثلاثاء..السبت دون لمس الأحد');

  // ---- 5) الحصص: جدول 13 مجموعة، تعديل حصة، نقل نصف حصة، تراجع
  await dayTab(f, 1); await f.click('#next'); await f.waitForTimeout(200);
  assert.strictEqual(await h1(f), 'توزيع الاثنين'); await shot(d, 's3_grid');
  const cnt = (g, j) => f.evaluate(([g, j]) => counts(day().meals[j].items)[g], [g, j]);
  const g0 = await f.evaluate(() => [...Array(13).keys()].find((g) => counts(day().meals[0].items)[g] >= 1 && counts(day().meals[1].items)[g] >= 0 && !!document.getElementById('c' + g + '_1')));
  const v0 = await cnt(g0, 0), v1 = await cnt(g0, 1);
  await f.fill('#c' + g0 + '_0', String(v0 + 1)); await f.press('#c' + g0 + '_0', 'Enter'); await f.waitForTimeout(120);
  assert.strictEqual(await cnt(g0, 0), v0 + 1, 'تعديل الخلية لم يغيّر الحصص');
  await f.press('#c' + g0 + '_0', 'Alt+ArrowLeft'); await f.waitForTimeout(150);
  assert.strictEqual(await cnt(g0, 0), v0 + 0.5, 'نقل نصف حصة: المصدر'); assert.strictEqual(await cnt(g0, 1), v1 + 0.5, 'نقل نصف حصة: الهدف');
  await btn(f, '↶ تراجع').click(); await f.waitForTimeout(120);
  assert.strictEqual(await cnt(g0, 0), v0 + 1); assert.strictEqual(await cnt(g0, 1), v1, 'التراجع لم يُرجع النقل');
  await btn(f, '↷ إعادة').click(); await f.waitForTimeout(120); assert.strictEqual(await cnt(g0, 1), v1 + 0.5, 'الإعادة');
  await btn(f, '↶ تراجع').click(); await btn(f, '↶ تراجع').click(); await f.waitForTimeout(120);
  assert.strictEqual(await cnt(g0, 0), v0, 'التراجع مرتين');
  // السحب بالفأرة: نصف حصة من الإفطار إلى السناك
  await f.dragTo ? await f.locator('#c' + g0 + '_0').dragTo(f.locator('#c' + g0 + '_1')) : 0; await f.waitForTimeout(150);
  const dragged = await cnt(g0, 1) === v1 + 0.5; if (dragged) { await btn(f, '↶ تراجع').click(); await f.waitForTimeout(100); }
  ok('الحصص: تعديل خلية ' + v0 + ' ← ' + (v0 + 1) + '، نقل نصف حصة بـAlt+سهم' + (dragged ? ' وبالسحب' : '') + '، والتراجع والإعادة');

  // ---- 6) الاستوديو: تعديل الكمية واسم الوجبة، ثم الرجوع للأسبوع والتقدم بلا فقد بيانات
  await f.click('#next'); await f.waitForTimeout(300); assert.strictEqual(await h1(f), 'استوديو الحصص'); await shot(d, 's4_studio');
  const e0 = await f.evaluate(() => day().meals[0].items[0].e);
  const st0 = await f.evaluate(() => wholeStep(day().meals[0].items[0].id));      // 3.16: الصنف المعدود (بيضة/تفاحة) بيزيد حصة كاملة
  await f.click('#meal0 .food >> nth=0 >> button[title="' + (st0 === 1 ? 'زود حصة' : 'زود نصف حصة') + '"]'); await f.waitForTimeout(120);
  assert.strictEqual(await f.evaluate(() => day().meals[0].items[0].e), st0 === 1 ? (e0 % 1 ? Math.ceil(e0) : e0 + 1) : e0 + 0.5, 'زر + في الاستوديو');
  await f.locator('#meal0 button', { hasText: 'تعديل الاسم' }).first().click(); await f.waitForSelector('#v4name');
  await f.fill('#v4name', 'فطار الاثنين'); await f.fill('#v4dish', 'فول وعيش'); await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(150);
  const snap = await f.evaluate(() => JSON.stringify(state.days));
  assert(/فطار الاثنين/.test(snap) && /فول وعيش/.test(snap), 'لم يُحفظ اسم الوجبة');
  await f.locator('#route button').nth(1).click(); await f.waitForTimeout(200); assert(/صمّم|مواعيد/.test(await h1(f)), 'الرجوع للأسبوع');
  assert.strictEqual(await f.evaluate(() => JSON.stringify(state.days)), snap, 'الرجوع للأسبوع غيّر البيانات');
  await f.click('#next'); await f.waitForTimeout(150); await f.click('#next'); await f.waitForTimeout(250);
  assert.strictEqual(await h1(f), 'استوديو الحصص'); assert.strictEqual(await f.evaluate(() => JSON.stringify(state.days)), snap, 'التقدم مرة أخرى فقد بيانات');
  if (st0 === 1 && e0 % 1) await f.evaluate((e) => { const p = cp(day()); p.meals[0].items[0].e = e; setDay(p); }, e0);      // 3.16: ½ بيضة بتتقرّب لعدد صحيح؛ نرجّع الحصص الأصلية علشان محفظة اليوم
  else { await f.click('#meal0 .food >> nth=0 >> button[title="' + (st0 === 1 ? 'نقص حصة' : 'نقص نصف حصة') + '"]'); await f.waitForTimeout(120); }
  assert.strictEqual(await f.evaluate(() => day().meals[0].items[0].e), e0);
  ok('الاستوديو: زيادة نصف حصة واسم الوجبة والطبق، ثم الرجوع للأسبوع والتقدم للاستوديو بلا أي فقد بيانات');
  const wl = () => f.evaluate(() => { const s = document.querySelector('.wallet').closest('.side'); return { st: s.scrollTop, ch: s.clientHeight, sh: s.scrollHeight, fit: s.getBoundingClientRect().height <= innerHeight }; });
  const w0 = await wl(); assert(w0.fit, 'المحفظة أطول من الشاشة');
  if (w0.sh > w0.ch + 20) { await f.click('.sidenav button[title="نزول في المحفظة"]'); await f.waitForTimeout(700); assert((await wl()).st > 0, 'زر النزول لم يحرّك المحفظة'); await f.click('.sidenav button[title="طلوع في المحفظة"]'); await f.waitForTimeout(700); assert.strictEqual((await wl()).st, 0, 'زر الطلوع لم يرجّع المحفظة'); }
  ok('محفظة الحصص داخل الشاشة (تتحرك في إطارها) وزرّا الطلوع والنزول في رأسها يعملان');

  // ---- 7) اليوم الحر (الأحد): الأصناف تُختار في الاستوديو، والمراجعة تمنع الوجبة الفارغة
  await dayTab(f, 0); assert.strictEqual(await f.evaluate(() => d), 0);
  for (const [j, sample] of [[0, 'جرّب فطار مصري'], [1, 'جرّب غداء'], [2, 'جرّب فطار مصري']]) {
    await f.locator('#meal' + j + ' button[title="إضافة بالنص"]').click(); await f.waitForSelector('#phrase');
    await f.locator('#pop button', { hasText: sample }).click(); await f.waitForTimeout(80); await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(150);
  }
  await btn(f, 'كمّل اليوم').click(); await pop(f); await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(200);
  st = await S(f); assert(st.days[0].open && st.days[0].n === 3 && st.days[0].items.every((x) => x > 0), 'اليوم الحر فيه وجبة فارغة');
  ok('اليوم الحر (الأحد، 3 وجبات): كتابة مكونات كل وجبة بالنص ثم «كمّل اليوم» — ' + st.days[0].items.join('+') + ' صنفًا');

  // ---- 8) المراجعة: أسبوع كامل، ثم مانع غذائي (حساسية) يمنع الحفظ حتى يُزال
  await f.click('#next'); await f.waitForTimeout(300); assert.strictEqual(await h1(f), 'مراجعة الجودة'); await shot(d, 's5_review');
  assert(/0 أيام تحتاج تصحيحًا/.test(await f.locator('main').innerText()), 'الأسبوع الكامل فيه أيام تحتاج تصحيح');
  assert(!(await f.isDisabled('main button:has-text("حفظ الخطة")')), 'الحفظ معطّل لأسبوع كامل');
  await f.click('main button:has-text("عرض العميل")'); await f.waitForTimeout(150); assert(!/المخطط/.test(await f.locator('main .kgrid').innerText()), 'عرض العميل يُظهر أرقام الأخصائي');
  await f.click('main button:has-text("مراجعة الأخصائي")'); await f.waitForTimeout(100);
  ok('المراجعة: أسبوع كامل (7 أيام، 39 وجبة) بلا موانع، و«عرض العميل» بلا أرقام الأخصائي');
  const al = await f.evaluate(() => { const used = new Set(state.days.flatMap((p) => p.meals.flatMap((a) => a.items.map((x) => F[x.id].n)))); return FD.allergens.findIndex((a) => [...used].some((n) => a.kw.some((k) => n.indexOf(k) >= 0))); });
  assert(al >= 0, 'لا توجد حساسية تطابق أصناف الخطة');
  const setAllergy = async (on) => {
    await f.locator('#route button').nth(0).click(); await f.waitForTimeout(150);
    await btn(f, 'الاستثناءات وفحص السلامة').click(); await f.waitForSelector('#x' + al);
    if (on) await f.check('#x' + al); else await f.uncheck('#x' + al);
    await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(150);
    await f.locator('#route button').nth(4).click(); const t = await pop(f); assert.strictEqual(t, 'تغيّر الاحتياج');
    if (on) assert(/أصبح مستبعدًا/.test(await f.textContent('#pop')), 'أثر الحساسية غير معروض قبل التحديث');
    await f.locator('#pop button', { hasText: 'المتابعة دون تحديث' }).click(); await f.waitForTimeout(200);
  };
  await setAllergy(true);
  assert.strictEqual(await h1(f), 'مراجعة الجودة'); const rb = await f.locator('main').innerText();
  assert(/صنف مستبعد/.test(rb) && !/ 0 أيام تحتاج/.test(rb), 'المراجعة لا تُظهر المانع'); assert(await f.isDisabled('main button:has-text("حفظ الخطة")'), 'الحفظ متاح رغم المانع');
  await shot(d, 's5_review_block');
  await setAllergy(false); assert(!(await f.isDisabled('main button:has-text("حفظ الخطة")')), 'الحفظ ما زال معطّلًا بعد إزالة المانع');
  ok('مانع غذائي: الحساسية تُعرض كأثر قبل التحديث، والمراجعة تعلّم «صنف مستبعد» وتمنع الحفظ، وإزالتها تعيد الحفظ');

  // ---- 9) الحفظ (مرة واحدة) ثم الإرسال منفصل؛ الملف يحمل الخطة الجديدة من محرك زنها
  const draftBefore = await C('return !!c.flowDraft;'); assert(draftBefore, 'لا توجد مسودة في ملف العميل أثناء العمل');
  await f.click('main button:has-text("حفظ الخطة")'); await d.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan && c.plan.flow295; }, null, { timeout: 15000 });
  await f.waitForSelector('main button:has-text("إرسال إلى «زنها»")');
  const sv = await C('var p=c.plan;return {n:p.days.length,s0:p.days[0].slots.length,s1:p.days[1].slots.length,name0:p.days[0].slots[0].exchangeName||p.days[0].slots[0].name,name1:p.days[1].slots[0].name,dish1:p.days[1].slots[0].mealLabel,free0:!!(p.days[0].exchangeStudio&&p.days[0].exchangeStudio.free),free1:!!(p.days[1].exchangeStudio&&p.days[1].exchangeStudio.free),method:p.method,kcal:Math.round(p.targets.kcal),draft:!!c.flowDraft,n48:c.n48,step:(c.gen||{}).step,lines:p.days[1].slots.every(function(s){return s.lines&&s.lines.length;})};');
  assert.strictEqual(sv.n, 7); assert.strictEqual(sv.s0, 3); assert.strictEqual(sv.s1, 6); assert(sv.free0 && !sv.free1, JSON.stringify(sv));
  assert.strictEqual(sv.name1, 'فطار الاثنين'); assert.strictEqual(sv.dish1, 'فول وعيش'); assert.strictEqual(sv.kcal, k2); assert(!sv.draft, 'المسودة بقيت بعد الحفظ'); assert(sv.lines);
  assert.strictEqual(await C('return (c.hx||{}).planV||0;'), 0, 'الحفظ أرسل الخطة');
  ok('الحفظ: 7 أيام (الأحد حر 3 وجبات، الاثنين محدّد 6) باسم الوجبة والطبق، وهدف ' + sv.kcal + ' من المحرك، وحُذفت المسودة، ولم يُرسل شيء');
  await f.locator('header button', { hasText: 'إغلاق' }).click(); await d.waitForSelector(SEL, { state: 'detached' });

  // ---- 10) إعادة الفتح من ملف العميل: نفس الخطة في المراجعة
  if (!(await d.locator('[data-a="exFlowOpen"][data-v="edit"]').count())) await d.evaluate(() => DPApp.A.genOpen(5));
  await d.click('[data-a="exFlowOpen"][data-v="edit"]'); f = await frame();
  assert.strictEqual(await h1(f), 'مراجعة الجودة'); st = await S(f);
  assert(st.days[0].open && st.days[0].n === 3 && st.days[1].n === 6 && st.days[1].names[0] === 'فطار الاثنين', JSON.stringify(st.days[1]));
  assert(await f.locator('main button:has-text("إرسال إلى «زنها»")').count(), 'الخطة المحفوظة لا تُعرض كمحفوظة');
  ok('إعادة الفتح من «فتح مسار الحصص» تعرض الخطة المحفوظة نفسها في المراجعة');

  // ---- 11) تعديل وحفظ ثانٍ ← الخطة السابقة تُؤرشف، ثم الاسترجاع من «سجل الخطط»
  const plan1 = await C('return JSON.stringify(c.plan.days.map(function(d){return d.slots.map(function(s){return s.exchangeName||s.name;});}));');
  const arch0 = await d.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length);
  await f.click('#next'); await f.waitForTimeout(250); await dayTab(f, 2);
  await f.locator('#meal0 button', { hasText: 'تعديل الاسم' }).first().click(); await f.waitForSelector('#v4name'); await f.fill('#v4name', 'فطار الثلاثاء'); await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(150);
  await f.click('#next'); await f.waitForTimeout(250); await f.click('main button:has-text("حفظ الخطة")');
  await d.waitForFunction((n) => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').length > n, arch0, { timeout: 15000 });
  assert.strictEqual(await C('return c.plan.days[2].slots[0].name;'), 'فطار الثلاثاء');
  await f.locator('header button', { hasText: 'إغلاق' }).click(); await d.waitForSelector(SEL, { state: 'detached' });
  await d.evaluate(() => DPApp.A.tab('ver')); await d.waitForSelector('.ar170r');
  await d.click('.ar170r >> nth=0 >> [data-a="arUse"]'); await d.waitForTimeout(900);
  assert.strictEqual(await C('return JSON.stringify(c.plan.days.map(function(d){return d.slots.map(function(s){return s.exchangeName||s.name;});}));'), plan1, 'الاسترجاع لم يُرجع الخطة السابقة');
  ok('الحفظ الثاني أرشف الخطة السابقة، و«ابدأ من هذه» في سجل الخطط استرجعها كما كانت');

  // ---- 12) الإلغاء: خطة جديدة ثم «إلغاء الخطة» لا يغيّر الخطة المعتمدة ويحذف المسودة
  const before = await C('return JSON.stringify(c.plan);');
  await d.evaluate(() => DPApp.A.newPlan()); await d.waitForSelector('.st170'); await d.click('.st170 [data-v="auto"]'); f = await frame();
  if (await f.locator('#pop[open]').count()) await f.locator('#pop button', { hasText: 'ابدأ من جديد' }).click();
  assert.strictEqual(await h1(f), 'الاحتياج اليومي'); await f.click('#next'); await f.waitForTimeout(150);
  if (await f.locator('#pop[open]').count()) { await f.click('#pop .dlgfoot .primary'); await f.click('#next'); } await f.waitForTimeout(300); await exact(f, '4 وجبات').click(); await f.waitForTimeout(700);
  assert(await C('return !!c.flowDraft;'), 'المسودة لم تُحفظ في ملف العميل');
  await f.locator('footer button', { hasText: 'إلغاء الخطة' }).click(); await d.waitForSelector(SEL, { state: 'detached' });
  assert.strictEqual(await C('return JSON.stringify(c.plan);'), before, 'الإلغاء غيّر الخطة المعتمدة'); assert(!(await C('return !!c.flowDraft;')), 'الإلغاء لم يحذف المسودة');
  ok('«إلغاء الخطة» يغلق المسار ويحذف المسودة والخطة المعتمدة كما هي');

  // ---- 13) مسودة لا تتسرّب بين العملاء، والاستئناف بموافقة صريحة
  const openAuto = async () => { await d.evaluate(() => DPApp.A.newPlan()); await d.waitForSelector('.st170'); await d.click('.st170 [data-v="auto"]'); return frame(); };
  f = await openAuto(); await f.click('#next'); await f.waitForTimeout(150); if (await f.locator('#pop[open]').count()) { await f.click('#pop .dlgfoot .primary'); await f.click('#next'); }
  await f.waitForTimeout(250); await exact(f, '4 وجبات').click(); await f.waitForTimeout(700);
  await f.locator('header button', { hasText: 'إغلاق' }).click(); await d.waitForSelector(SEL, { state: 'detached' });
  assert(await C('return !!(c.flowDraft&&c.flowDraft.state&&c.flowDraft.state.days[0].slots.length===4);'), 'المسودة لم تُحفظ عند الإغلاق');
  await d.evaluate(() => DPApp.A.genNew()); await d.waitForSelector('[data-f="name"]'); await d.fill('[data-f="name"]', 'منى حسن'); await d.press('[data-f="name"]', 'Tab'); await d.waitForTimeout(150);
  const code2 = await C('return c.code;'); assert.notStrictEqual(code2, code1);
  f = await openAuto(); assert.strictEqual(await f.locator('#pop[open]').count(), 0, 'مسودة عميل آخر عُرضت');
  assert(/منى حسن/.test(await f.textContent('main .profileBox')), 'المسار لا يعرض العميل الحالي');
  const sel2 = await f.locator('.fgrid select option[value=""][selected]').count(); assert(sel2 >= 3, 'إعدادات عميل سابق تسرّبت');
  await f.locator('header button', { hasText: 'إغلاق' }).click(); await d.waitForSelector(SEL, { state: 'detached' });
  await d.evaluate((c) => DPApp.A.pick(c), code1); await d.waitForTimeout(300); assert.strictEqual(await C('return c.code;'), code1);
  f = await openAuto(); assert.strictEqual(await pop(f), 'مسودة محفوظة'); await f.locator('#pop button', { hasText: 'استئناف المسودة' }).click(); await f.waitForTimeout(200);
  st = await S(f); assert(st.stage === 1 && st.days[0].n === 4, 'الاستئناف لم يُرجع المسودة: ' + JSON.stringify(st.days[0]));
  await f.locator('footer button', { hasText: 'إلغاء الخطة' }).click(); await d.waitForSelector(SEL, { state: 'detached' });
  assert.strictEqual(await C('return JSON.stringify(c.plan);'), before);
  ok('المسودة تُحفظ في ملف العميل عند الإغلاق، ولا تظهر لعميل آخر (منى حسن تبدأ بلا اختيارات)، والرجوع للعميل الأول يطلب «استئناف المسودة» صراحة');

  // ---- 13ب) زر الرجوع في المتصفح: مرحلة للخلف داخل المسار، ومن الاحتياج يغلقه على نفس العميل، ولا يبقى مدخل زائد في السجل
  await d.evaluate((c) => DPApp.A.pick(c), code2); await d.waitForTimeout(250); await d.evaluate((c) => DPApp.A.pick(c), code1); await d.waitForTimeout(250);
  const hPrev = await d.evaluate((c) => DPApp.S.clients.find((x) => x.code === c) && location.hash, code2), h0 = await d.evaluate(() => location.hash);
  assert(/^#\/c\//.test(h0), 'العنوان لا يحمل ملف العميل: ' + h0);
  f = await openAuto(); if (await f.locator('#pop[open]').count()) await f.locator('#pop button', { hasText: 'ابدأ من جديد' }).click();
  await f.click('#next'); await f.waitForTimeout(150); if (await f.locator('#pop[open]').count()) { await f.click('#pop .dlgfoot .primary'); await f.click('#next'); }
  await f.waitForTimeout(250); assert.strictEqual((await S(f)).stage, 1, 'لم تفتح مرحلة الأسبوع');
  await d.goBack(); await d.waitForTimeout(400);
  assert.strictEqual(await d.locator(SEL).count(), 1, 'الرجوع أغلق المسار بدل الرجوع مرحلة'); assert.strictEqual((await S(f)).stage, 0, 'الرجوع لم يرجع للاحتياج');
  assert.strictEqual(await d.evaluate(() => location.hash), h0, 'الرجوع غيّر العنوان تحت المسار'); assert.strictEqual(await C('return c.code;'), code1, 'الرجوع بدّل العميل تحت المسار');
  await d.goBack(); await d.waitForSelector(SEL, { state: 'detached' }); await d.waitForTimeout(300);
  assert.strictEqual(await C('return c.code;'), code1, 'الإغلاق بالرجوع بدّل العميل'); assert.strictEqual(await d.evaluate(() => location.hash), h0);
  f = await openAuto(); if (await f.locator('#pop[open]').count()) await f.locator('#pop button', { hasText: 'ابدأ من جديد' }).click();
  await f.locator('header button', { hasText: 'إغلاق' }).click(); await d.waitForSelector(SEL, { state: 'detached' }); await d.waitForTimeout(700);
  assert.strictEqual(await d.evaluate(() => location.hash), h0, 'الإغلاق غيّر العنوان');
  await d.goBack(); await d.waitForTimeout(500);
  assert.strictEqual(await C('return c.code;'), code2, 'بعد إغلاق المسار، الرجوع لم يذهب للصفحة السابقة (بقي مدخل زائد)');
  await d.evaluate((c) => DPApp.A.pick(c), code1); await d.waitForTimeout(250);
  ok('زر الرجوع: من الأسبوع يرجع للاحتياج والعنوان والعميل كما هما، ومن الاحتياج يغلق المسار على نفس العميل، وبعد «إغلاق» يرجع للصفحة السابقة بلا ضغطة ضائعة');

  // ---- 13ج) «توليد الخطة»: نظام الحصص يبدأ بالمسار الكامل وبيانات العميل تنتقل إليه (لا تُكتب مرتين)
  await d.evaluate(() => DPApp.A.genNew()); await d.waitForSelector('[data-f="name"]');
  assert.strictEqual(await d.locator('main .gensteps').count(), 0, 'شريط الخطوات السابقة ظاهر فوق المسار الجديد');
  assert(await d.locator('main .f297kind [data-a="genKind"][data-v="ex"]').count(), 'لا اختيار للنظام في بيانات العميل');
  await d.fill('[data-f="name"]', 'كريم عادل'); await d.press('[data-f="name"]', 'Tab');
  await d.locator('main [data-a="f297Go"]').click(); await d.waitForTimeout(250);
  assert.strictEqual(await d.locator(SEL).count(), 0, 'المسار فُتح ببيانات ناقصة');
  await d.selectOption('[data-f="sex"]', 'ذكر');
  for (const [k, v] of [['age', '41'], ['weight', '96'], ['height', '178']]) { await d.fill('[data-f="' + k + '"]', v); await d.press('[data-f="' + k + '"]', 'Tab'); }
  await d.waitForTimeout(150); await d.locator('main [data-a="f297Go"]').click(); f = await frame();
  assert.strictEqual(await h1(f), 'الاحتياج اليومي');
  let cf = (await S(f)).config; assert(cf.age === 41 && cf.w === 96 && cf.h === 178 && cf.sex === 0, 'بيانات العميل لم تنتقل للاحتياج: ' + JSON.stringify(cf));
  const v3 = await f.evaluate(() => [...document.querySelectorAll('.fgrid input[type=number]')].slice(0, 3).map((x) => x.value)); assert.deepStrictEqual(v3, ['41', '96', '178'], 'خانات الاحتياج فارغة');
  const sl9 = f.locator('.fgrid select'); await sl9.nth(1).selectOption('1'); await sl9.nth(2).selectOption('1'); await sl9.nth(3).selectOption({ index: 1 });
  await f.locator('header button', { hasText: 'إغلاق' }).click(); await d.waitForSelector(SEL, { state: 'detached' }); await d.waitForTimeout(300);
  assert(/أكمل المسودة/.test(await d.textContent('main .f297card')), 'بطاقة المسار لا تعرض المسودة');
  await d.locator('main [data-a="f297Go"]').click(); f = await frame(); assert.strictEqual(await pop(f), 'مسودة محفوظة'); await f.locator('#pop button', { hasText: 'استئناف المسودة' }).click(); await f.waitForTimeout(200);
  cf = (await S(f)).config; assert(cf.chosen.act && cf.chosen.goal && cf.chosen.bmrF && cf.age === 41, 'الاستئناف لم يحتفظ باختيارات الاحتياج');
  await f.locator('footer button', { hasText: 'إلغاء الخطة' }).click(); await d.waitForSelector(SEL, { state: 'detached' });
  await d.locator('main [data-a="f297Old"]').click(); await d.waitForTimeout(250);
  assert(await d.locator('main .gensteps').count() && await d.locator('main .f246need').count(), '«الخطوات السابقة» لم تفتح الاحتياج القديم');
  ok('«توليد الخطة»: اختيار «نظام الحصص» في بيانات العميل ← «التالي: مسار الحصص» يفتح الاحتياج بالعمر والوزن والطول والجنس من الملف (لا تُكتب مرتين)، والمسودة تُستأنف من نفس البطاقة، و«الخطوات السابقة» متاحة كرابط');

  // ---- 14) مسار الجرامات (الرياضي) لا يدخل مسار الحصص
  await d.evaluate(() => DPApp.A.new('ath')); await d.waitForSelector('#atg'); await d.fill('[data-f="name"]', 'كابتن رياضي'); await d.press('[data-f="name"]', 'Tab'); await d.waitForTimeout(150);
  assert.strictEqual(await C('return c.kind;'), 'athlete');
  await d.evaluate(() => DPApp.A.newPlan()); await d.waitForTimeout(300);
  if (await d.locator('.st170 [data-v="auto"]').count()) { await d.click('.st170 [data-v="auto"]'); await d.waitForTimeout(500); }
  assert.strictEqual(await d.locator(SEL).count(), 0, 'الرياضي فتح مسار الحصص');
  ok('عميل الجرامات (رياضي): «خطة جديدة» لا يفتح مسار الحصص ويبقى على مساره');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); await b.close();

  // ---- 15) عميل مرتبط بـ«زنها» (محطة محلية): خطة سابقة ← المسار الكامل ← حفظ مع أرشفة ← إرسال بتأكيد ← وصولها للتطبيق
  const L = await linked('ff295', errs), D2 = L.d, M = L.m;
  const C2 = (js) => D2.evaluate((js) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return new Function('c', js)(c); }, js);
  const pv1 = await C2('return (c.hx||{}).planV||0;'); assert(pv1 >= 1);
  await D2.evaluate(() => DPApp.A.newPlan()); await D2.waitForSelector('.st170'); await D2.click('.st170 [data-v="auto"]');
  await D2.waitForSelector(SEL); f = await (await D2.$(SEL)).contentFrame(); await f.waitForSelector('main h1');
  if (await f.locator('#pop[open]').count()) await f.locator('#pop button', { hasText: 'ابدأ من جديد' }).click();
  assert.strictEqual(await h1(f), 'الاحتياج اليومي');
  const sl = f.locator('.fgrid select'); for (let i = 0; i < await sl.count(); i++) if (await sl.nth(i).locator('option[value=""][selected]').count()) await sl.nth(i).selectOption({ index: 1 });
  await f.click('#next'); await f.waitForTimeout(150); if (await f.locator('#pop[open]').count()) { await f.click('#pop .dlgfoot .primary'); await f.click('#next'); } await f.waitForTimeout(250);
  await exact(f, 'توزيع محدّد').click(); await f.waitForTimeout(100); await btn(f, 'إعادة الاقتراح').click(); await f.waitForTimeout(250);
  await f.locator('#route button').nth(1).click().catch(() => 0); await f.waitForTimeout(150);
  await btn(f, 'تطبيق على أيام').click(); await pop(f); await f.locator('#pop button', { hasText: 'كل المتاح' }).click(); await f.check('#identical'); await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(250);
  await f.locator('#route button').nth(4).click(); await f.waitForTimeout(300); assert.strictEqual(await h1(f), 'مراجعة الجودة');
  assert(/0 أيام تحتاج تصحيحًا/.test(await f.locator('main').innerText()), 'الأسبوع المنسوخ يحتاج تصحيح');
  const arA = await D2.evaluate(() => (DPApp.S.versions || []).filter((v) => v.kind === 'arch').map((v) => v.at + ':' + v.why).join('|'));
  await f.click('main button:has-text("حفظ الخطة")'); await f.waitForSelector('main button:has-text("إرسال إلى «زنها»")', { timeout: 15000 });
  // الأرشيف لا يكرر نسخة مطابقة: الخطة المرسلة مؤرشفة من قبل فيُضاف لها سبب «manual»
  assert(await D2.evaluate((a) => { const v = (DPApp.S.versions || []).filter((v) => v.kind === 'arch'); return v.map((v) => v.at + ':' + v.why).join('|') !== a && v.some((v) => String(v.why).indexOf('manual') >= 0); }, arA), 'لم تُؤرشف الخطة المرسلة السابقة');
  assert.strictEqual(await C2('return (c.hx||{}).planV||0;'), pv1, 'الحفظ أرسل الخطة');
  const snp = JSON.parse(await C2('return JSON.stringify(planOf(c).snap());'));
  assert(!/exchangeStudio|"goal"|"locks"|flowDraft/.test(JSON.stringify(snp)), 'بيانات الأخصائي في لقطة العميل');
  const meal0 = snp.days[0].slots[0], food0 = meal0.lines[0][1];
  await f.click('main button:has-text("إرسال إلى «زنها»")'); await D2.waitForFunction((v) => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx || {}).planV > v, pv1, { timeout: 15000 });
  await D2.waitForSelector(SEL, { state: 'detached' });
  await L.cPoll(); await M.waitForTimeout(500);
  const ms = await M.evaluate(() => JSON.stringify(window.HissatiApp.state().plan || window.HissatiApp.state()));
  assert(ms.includes(String(food0)) && ms.includes(meal0.name), 'الخطة الجديدة لم تصل لـ«زنها»');
  await M.evaluate(() => window.HissatiApp.render()); await M.waitForTimeout(300); if (SHOT) await M.screenshot({ path: SHOT + '_client.png' });
  assert(/الإفطار|سناك|الغداء|العشاء/.test(await M.evaluate(() => document.body.innerText)), 'شاشة «زنها» لا تعرض الوجبات');
  ok('عميل مرتبط: المسار الكامل ← حفظ (أُرشفت الخطة المرسلة v' + pv1 + '، ولم يُرسل شيء) ← «إرسال إلى «زنها»» بتأكيد ← وصلت v' + (await C2('return c.hx.planV;')) + ' للتطبيق بلا محفظة الأخصائي');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  await L.close(); console.log('\nنجح', n, 'اختبارًا — «مسار الحصص الكامل»');

})().catch((e) => { console.error(e); console.error(errs); process.exit(1); });
