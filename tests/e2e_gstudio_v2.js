// 2.89 «استوديو الجرامات v2»: الأصناف الممنوعة، الجرامات غير الصالحة، منع إرسال الخطة الفارغة/المتقادمة، الشارت الأسبوعي، إعادة الموازنة، التثبيت، «وجباتي»، تراجع/إعادة، ٣٠ توليداً، وعزل معاينة العميل
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), login = require('./auth_helper');
const ADMIN = fileUrl(path.resolve(__dirname, '../admin.html')); let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const SHOT = process.env.SHOT, DPR = +(process.env.SHOT_DPR || 1);
const C = (p, fn, a) => p.evaluate(([f, a]) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return new Function('c', 'a', f)(c, a); }, [fn, a]);
const rr = (p) => p.evaluate(() => DPApp.A.gsDay(DPApp.S.page || 0));
const lastToast = (p) => p.evaluate(() => { const t = [...document.querySelectorAll('.toast')].pop(); return t ? t.textContent : ''; });
async function client(p, name) {
  await p.evaluate(() => DPApp.A.new('ath')); await p.waitForSelector('#atg');
  await p.fill('[data-f="name"]', name); await p.selectOption('[data-f="sex"]', 'ذكر').catch(() => { }); await p.fill('[data-f="age"]', '32'); await p.fill('[data-f="weight"]', '80'); await p.fill('[data-f="height"]', '175'); await p.press('[data-f="height"]', 'Tab');
  await p.click('button:has-text("أنشئ الخطة")'); await p.waitForSelector('.gentab.gs.gs1');
  await p.check('[data-gsrev]'); await p.click('.gsfoot button[data-v="2"]'); await p.waitForSelector('.gentab.gs.gs2');
  await p.click('[data-a="gsBuild"]'); await p.waitForSelector('.gentab.gs.gs3');
}
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: DPR }), p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); }); p.on('dialog', (d) => d.accept('فطاري المفضل'));
  await p.goto(ADMIN); await login(p); await p.evaluate(() => localStorage.removeItem('zp_gs'));
  await client(p, 'استوديو ٢');
  // ---- شلال الطاقة (م2): من Ath.targets نفسه
  await p.click('[data-a="gsGo"][data-v="1"]'); await p.waitForSelector('.gsfall'); await p.click('.gsfall summary');
  const fall = await p.$$eval('.gsfr', (r) => r.map((x) => [x.querySelector('span').textContent, x.querySelector('b').textContent]));
  const T0 = await C(p, 'var T = DPGS.T(c), d = T.days[0]; return { b: Math.round(T.bmr), td: Math.round(d.tdee), k: Math.round(d.kcal) };');
  assert(fall.length >= 5, 'صفوف ' + fall.length); assert.strictEqual(+fall[0][1], T0.b); assert.strictEqual(+fall.find((x) => x[0] === 'سعرات الثبات')[1], T0.td); assert.strictEqual(+fall[fall.length - 1][1], T0.k);
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.locator('.gshero').screenshot({ path: SHOT + '_fall.png' });
  ok('شلال الطاقة: الحرق ' + T0.b + ' ← الثبات ' + T0.td + ' ← الهدف ' + T0.k + ' بأرقام المحرك نفسه');
  await p.click('[data-a="gsGo"][data-v="3"]'); await p.waitForSelector('.gentab.gs.gs3');
  // ---- الشارت الأسبوعي
  const REV = async () => { await p.click('[data-a="gsDlg"][data-v="rev"]'); await p.waitForSelector('#gsdlgh .gsdlg'); };
  assert.strictEqual(await p.locator('.gsdays2 .gswd').count(), 7); await REV();
  assert.strictEqual(await p.locator('#gsdlgh .gsweek .gswd').count(), 7); assert.strictEqual(await p.locator('#gsdlgh .gswd .gsbv').count(), 7); assert(/سعرات/.test(await p.getAttribute('#gsdlgh .gswd', 'aria-label')));
  await p.click('#gsdlgh [data-a="gsMet"][data-v="p"]'); assert.strictEqual(await p.getAttribute('#gsdlgh [data-a="gsMet"][data-v="p"]', 'aria-checked'), 'true'); assert(/بروتين/.test(await p.getAttribute('#gsdlgh .gswd', 'aria-label')));
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.screenshot({ path: SHOT + '_revdlg.png' });
  await p.click('#gsdlgh .gsweek [data-a="gsDay"][data-v="2"]'); await p.waitForSelector('.gsdlg', { state: 'detached' }); assert.strictEqual(await p.getAttribute('.gsdays2 .gswd[data-v="2"]', 'aria-pressed'), 'true'); assert.strictEqual(await p.evaluate(() => DPApp.S.athDay), 2);
  await REV(); await p.click('#gsdlgh [data-a="gsMet"][data-v="k"]'); await p.click('#gsdlgh .gsweek [data-a="gsDay"][data-v="0"]'); await p.waitForSelector('.gsdlg', { state: 'detached' });
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.evaluate(() => scrollTo(0, 0)), await p.screenshot({ path: SHOT + '_review.png' });
  ok('«مراجعة الأسبوع»: الشارت ٧ أعمدة مقابل خط الهدف، تبديل المقياس (سعرات/بروتين)، والضغط على يوم يقفل النافذة ويفتحه في المحرر');
  // ---- BUG-05: جرامات غير صالحة
  const g0 = await p.locator('input[data-ag="0,0,0"]').inputValue(), plan0 = await C(p, 'return JSON.stringify(c.plan);');
  for (const bad of ['0', '-20', '5000']) { const inp = p.locator('input[data-ag="0,0,0"]'); await inp.fill(bad); await inp.press('Tab'); await p.waitForTimeout(150);
    assert.strictEqual(await p.locator('input[data-ag="0,0,0"]').inputValue(), g0, 'رجعت القيمة ' + bad); assert(await p.locator('.agerr').count() >= 1, 'رسالة ' + bad); assert.strictEqual(await C(p, 'return JSON.stringify(c.plan);'), plan0, 'الخطة اتغيرت ' + bad); }
  ok('الجرامات ٠ و-٢٠ و٥٠٠٠ مرفوضة برسالة بجوار الحقل، والقيمة ترجع، والخطة لا تتغير');
  // ---- BUG-01: صنف ممنوع (تجنّب)
  const nm = await C(p, 'return c.plan.days[0].meals[0].items[0].n;');
  await C(p, 'c.avoid = [a]; DPApp.A.gsDay(0);', nm); await p.waitForSelector('.gscf [data-a="gsFixIt"]');
  assert(/مانع/.test(await p.textContent('.gsend2')));
  await p.click('[data-a="gsDlg"][data-v="add|0,1"]'); await p.waitForSelector('#gsdlgh #aadd_0_1'); await p.fill('#aadd_0_1', nm.slice(0, 6)); await p.waitForSelector('#fres_0_1 .fopt.off'); assert(/⛔/.test(await p.textContent('#fres_0_1 .fopt.off')));
  await p.locator('#fres_0_1 .fopt.off').first().dispatchEvent('mousedown'); assert.notStrictEqual(await p.inputValue('#aadd_0_1'), nm, 'الممنوع لا يُختار');
  const r1 = await p.evaluate((id) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return Ath.addItem(c.plan, window.ATHLETE, 0, 1, id, 100, DPGS.calc(c), DPGS.ctx(c)); }, await C(p, 'return c.plan.days[0].meals[0].items[0].id;'));
  assert.strictEqual(r1.ok, false); assert(r1.codes.indexOf('AVOID') >= 0);
  await p.keyboard.press('Escape'); await p.waitForSelector('.gsdlg', { state: 'detached' }); await p.click('.gscf [data-a="gsFixIt"]'); await p.waitForSelector('#asw_0_0_0 select'); assert(await p.locator('#asw_0_0_0 select option').count() > 1);
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.locator('.gsval').screenshot({ path: SHOT + '_excluded.png' });
  ok('صنف «تجنّب»: مانع في الفحص بزر «استبدل» يفتح البدائل، ومعلَّم ⛔ في البحث ولا يُختار، والمحرك يرفض إضافته (AVOID)');
  // ---- BUG-02: الإرسال ممنوع (بعميل «زنها» صوري بلا شبكة)
  await p.evaluate(() => { window.__net = 0; const f = window.fetch; window.fetch = function () { window.__net++; return f.apply(this, arguments); }; const W = window.WebSocket; window.WebSocket = function () { window.__net++; return new W(...arguments); }; });
  await C(p, 'c.hx = { fake: 1 }; DPApp.A.gsDay(0);'); await REV(); await p.waitForSelector('#gsdlgh .gssend [data-a="hxSendPlan"][disabled]');
  await p.evaluate(() => DPApp.A.hxSendPlan()); assert(/لا تُرسل الخطة/.test(await lastToast(p)));
  await C(p, 'c.avoid = []; c.plan.days[1].meals[0].items = []; Ath.dayStats(c.plan.days[1]); DPApp.A.gsDay(0);'); await p.waitForSelector('.gsvi:has-text("وجبة فارغة")');
  await p.evaluate(() => DPApp.A.hxSendPlan()); assert(/لا تُرسل الخطة/.test(await lastToast(p)));
  const pg = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return DPGS.val(c); });
  assert.strictEqual(pg.canExportFinal, false); assert(pg.blocking.some((x) => x.code === 'EMPTY_MEAL'));
  assert.strictEqual(await p.evaluate(() => window.__net), 0, 'لا اتصال بالشبكة');
  ok('زر الإرسال معطّل بسبب ظاهر، و«أرسل» نفسه يرفض (صنف ممنوع / وجبة فارغة) بلا أي اتصال، والتصدير «مسودة غير معتمدة»');
  await p.click('[data-a="gsUndo"]').catch(() => { }); await C(p, 'delete c.hx; c.plan = JSON.parse(a); DPApp.A.gsDay(0);', plan0);
  // ---- BUG-03: أهداف قديمة لا تظهر ✓
  await C(p, 'c.weight = 92; DPApp.A.gsDay(0);'); await p.waitForSelector('.gsstale');
  assert(/تحتاج تحديث/.test(await p.textContent('.gssticky'))); assert(/تحتاج تحديث/.test(await p.textContent('.gssticky .gsprog .gsps')));
  assert(await p.locator('.gsdiff tr').count() >= 2); assert.strictEqual(await p.locator('.gsprog .gsps.st-ok').count(), 0);
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.evaluate(() => scrollTo(0, 0)), await p.screenshot({ path: SHOT + '_stale_top.png' }), await p.locator('.gsval').screenshot({ path: SHOT + '_stale.png' });
  await p.click('.gsstale [data-a="gsRebal"]'); await p.waitForSelector('.gsstale', { state: 'detached' });
  const after = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return { st: Ath.planIsStale(DPGS.calc(c), c.plan, window.ATHLETE).stale, d0: Math.round(c.plan.days[0].got.k), t0: Math.round(c.plan.days[0].t.kcal) }; });
  assert.strictEqual(after.st, false); assert(Math.abs(after.d0 - after.t0) / after.t0 < 0.08, JSON.stringify(after));
  assert(/راجعت البيانات/.test(await p.textContent('.gsval')), 'تغيير الوزن يطلب مراجعة البيانات من جديد');
  await p.evaluate(() => DPApp.A.gsRev(null, { checked: true })); await p.waitForSelector('.gentab.gs.gs3');
  ok('بعد تغيير الوزن: «↻ تحتاج تحديث» بدل ✓ وجدول الفروق، و«أعد موازنة الخطة الحالية» يطابق الأهداف الجديدة (' + after.d0 + '/' + after.t0 + ')');
  // ---- م7: تراجع/إعادة
  const pr = await C(p, 'return JSON.stringify(c.plan.days[0]);'); await p.click('[data-a="gsUndo"]'); await p.waitForTimeout(150);
  assert.notStrictEqual(await C(p, 'return JSON.stringify(c.plan.days[0]);'), pr); assert(await p.locator('[data-a="gsRedo"]').isEnabled());
  await p.click('[data-a="gsRedo"]'); await p.waitForTimeout(150); assert.strictEqual(await C(p, 'return JSON.stringify(c.plan.days[0]);'), pr);
  ok('«تراجع» يلغي إعادة الموازنة كعملية واحدة، و«إعادة» يرجّعها');
  // ---- م3: تثبيت الوجبة و«وازن اليوم»
  const OPT = async (v) => { await p.click('[data-a="gsDlg"][data-v="opt|' + v + '"]'); await p.waitForSelector('#gsdlgh .gsdlg'); };
  await OPT('0,0'); await p.click('#gsdlgh [data-a="gsLockMeal"][data-v="0,0"]'); assert.strictEqual(await p.getAttribute('#gsdlgh [data-a="gsLockMeal"]', 'aria-pressed'), 'true'); await p.keyboard.press('Escape'); assert(/مثبّتة/.test(await p.textContent('.gsmeal >> nth=0'))); const m0 = await C(p, 'return JSON.stringify(c.plan.days[0].meals[0].items.map(function (i) { return i.g; }));');
  await p.locator('input[data-ag="0,1,0"]').fill('400'); await p.locator('input[data-ag="0,1,0"]').press('Tab'); await p.waitForTimeout(150);
  await p.click('[data-a="gsBalDay"]'); await p.waitForTimeout(150);
  assert.strictEqual(await C(p, 'return JSON.stringify(c.plan.days[0].meals[0].items.map(function (i) { return i.g; }));'), m0, 'المثبّتة لم تتغير');
  assert(/باقي اليوم|ما طابقتش/.test(await lastToast(p)), await lastToast(p));
  await p.click('[data-a="gsLockDay"]'); assert(await p.locator('[data-a="gsBalDay"]').isDisabled()); await p.click('[data-a="gsLockDay"]');
  ok('تثبيت الوجبة يحميها من «وازن اليوم»، والباقي يتوزع على باقي الوجبات، وتثبيت اليوم يعطّل الموازنة');
  // ---- م4: «وجباتي»
  await OPT('0,0'); await p.click('#gsdlgh [data-a="gsLibSave"][data-v="0,0"]'); await p.waitForTimeout(150); await p.keyboard.press('Escape');
  const lib = await p.evaluate(() => DPApp.S.settings.athLib); assert.strictEqual(lib.length, 1); assert.strictEqual(lib[0].name, 'فطاري المفضل'); assert(lib[0].ingredients.every((x) => x.foodId && x.quantity > 0 && 'locked' in x)); assert.strictEqual(lib[0].version, 1);
  await p.click('.gsdays2 [data-a="gsDay"][data-v="1"]'); await OPT('1,0'); await p.click('#gsdlgh [data-a="gsLibPick"][data-v="1,0,' + lib[0].id + '"]'); await p.waitForSelector('.gsdlg', { state: 'detached' });
  const used = await C(p, 'return c.plan.days[1].meals[0].items.map(function (i) { return i.id; }).sort().join();');
  assert.strictEqual(used, lib[0].ingredients.map((x) => x.foodId).sort().join()); assert(/فطاري المفضل/.test(await lastToast(p)));
  await C(p, 'c.avoid = [a]; DPApp.A.gsDay(0);', await C(p, 'var by = Ath.index(window.ATHLETE); return by[DPApp.S.settings.athLib[0].ingredients[0].foodId].n;'));
  await p.click('.gsdays2 [data-a="gsDay"][data-v="2"]'); await OPT('2,0'); await p.click('#gsdlgh [data-a="gsLibPick"][data-v="2,0,' + lib[0].id + '"]'); await p.waitForTimeout(200); assert(/اتشال/.test(await lastToast(p)), await lastToast(p));
  await C(p, 'c.avoid = []; DPApp.A.gsDay(0);'); await p.click('[data-a="gsDay"][data-v="0"]');
  ok('«وجباتي»: حفظ الوجبة بمكوناتها (معرّف/كمية/دور/تثبيت)، واستعمالها في يوم آخر بنفس الأصناف، والممنوع يُشال بالاسم');
  // ---- م6: معاينة العميل معزولة
  await C(p, 'c.plan.generated = "old";'); await p.evaluate(() => DPApp.A.gsBuild()); await p.waitForSelector('.gentab.gs.gs3'); assert.notStrictEqual(await C(p, 'return c.plan.generated;'), 'old');
  await C(p, 'c.hx = { fake: 1, planV: 0 }; DPApp.A.gsDay(0);'); await p.click('[data-a="gsView"][data-v="cl"]'); await p.waitForSelector('.gsphone .gspring');
  const hx0 = await C(p, 'return JSON.stringify(c.hx) + JSON.stringify(c.plan);'); await p.evaluate(() => { window.__net = 0; window.__sv = 0; });
  await p.locator('[data-a="gsSimEat"]').first().click(); await p.waitForSelector('.gspm.ate'); assert(+(await p.textContent('.gspring b')) > 0);
  await p.click('[data-a="gsSimW"][data-v="1"]'); await p.click('[data-a="gsSimW"][data-v="1"]'); assert(/2\//.test(await p.textContent('.gswat')));
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.screenshot({ path: SHOT + '_client.png' });
  await p.click('[data-a="gsPTab"][data-v="shop"]'); await p.waitForSelector('.gsshop li'); assert(await p.locator('.gsshop li').count() >= 3);
  if (SHOT) await p.waitForTimeout(800), await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await p.screenshot({ path: SHOT + '_shop.png' });
  await p.click('[data-a="gsPTab"][data-v="day"]'); await p.click('[data-a="gsSimReset"]'); assert.strictEqual(await p.locator('.gspm.ate').count(), 0);
  assert.strictEqual(await C(p, 'return JSON.stringify(c.hx) + JSON.stringify(c.plan);'), hx0, 'المعاينة غيّرت c.hx أو الخطة'); assert.strictEqual(await p.evaluate(() => window.__net), 0);
  await C(p, 'delete c.hx;'); await p.click('[data-a="gsView"][data-v="ed"]');
  ok('معاينة العميل: «أكلتها» والماء والمشتريات تجربة في الذاكرة فقط — c.hx والخطة كما هما، ولا اتصال بالشبكة، و«إعادة ضبط» تمسحها');
  // ---- BUG-06 و٣٠ توليداً
  const sizes = [], gens = new Set(); for (let i = 0; i < 30; i++) { await C(p, 'c.plan.generated = "old";'); await p.evaluate(() => DPApp.A.gsBuild()); await p.waitForSelector('.gentab.gs.gs3'); const gn = await C(p, 'return c.plan.generated;'); assert.notStrictEqual(gn, 'old', 'التوليد ' + i + ' لم يحدث'); gens.add(gn); if (i % 10 === 9) sizes.push(await C(p, 'return JSON.stringify(c.plan).length;')); }
  const st = await C(p, 'return { nested: !!(c.plan.client && c.plan.client.plan), sig: !!c.plan.sig, u: DPGS.st.U[c.code].length };').catch(() => null);
  const nest = await C(p, 'return !!(c.plan.client && (c.plan.client.plan || c.plan.client.gen || c.plan.client.hx));'); assert.strictEqual(nest, false);
  assert(Math.max(...sizes) - Math.min(...sizes) < 4000, 'الحجم ' + sizes); const u = await p.evaluate(() => document.querySelector('[data-a="gsUndo"] em').textContent); assert(+u <= 30, 'تراجع ' + u);
  ok('٣٠ إعادة توليد: حجم الخطة ثابت (' + sizes.map((x) => Math.round(x / 1024) + 'KB').join('، ') + ')، بلا plan.client متداخل، والتراجع ' + u + ' ≤ 30 (المتطابق لا يتكرر)');
  // ---- الجوال
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DPR })).newPage(); m.on('pageerror', (e) => errs.push('m:' + e)); m.on('dialog', (d) => d.accept('x'));
  await m.goto(ADMIN); await login(m); await client(m, 'جوال ٢'); const sw = () => m.evaluate(() => document.documentElement.scrollWidth);
  assert(await sw() <= 393, 'عرض المراجعة ' + await sw()); const hs = await m.evaluate(() => [...document.querySelectorAll('.gswd, [data-a="gsUndo"], [data-a="gsRedo"]')].map((e) => Math.round(e.getBoundingClientRect().height))); assert(hs.every((h) => h >= 40), 'لمس ' + hs);
  if (SHOT) await m.waitForTimeout(800), await m.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await m.screenshot({ path: SHOT + '_m_review.png', fullPage: false });
  await m.click('[data-a="gsView"][data-v="cl"]'); await m.waitForSelector('.gsphone .gspring'); assert(await sw() <= 393, 'عرض المعاينة ' + await sw());
  if (SHOT) await m.waitForTimeout(800), await m.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())), await m.screenshot({ path: SHOT + '_m_client.png', fullPage: true });
  ok('الجوال: الشارت والمعاينة بلا تمرير أفقي، وأزرار الأيام والتراجع/الإعادة ≥ 40px');
  assert.deepStrictEqual(errs, [], 'أخطاء: ' + errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات «استوديو الجرامات v2»'); await b.close();
})().catch((e) => { console.log('✘', String(e).slice(0, 900)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
