// 1.85 «✦ ＋ وجبة بالذكاء الاصطناعي» بجانب «🍲 ＋ وجبة من البنك» في خطوة التوزيع: لوحة بنفس الأسلوب ← الوصفة بنصيب الوجبة ← تُحفظ في البنك بوصفتها وتملأ الوجبة ← الخطة و«زنها»
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC';
(async () => {
  const { d, C, close } = await linked('aibk185', errs); let sent = null; await d.evaluate(() => new MutationObserver(() => document.querySelectorAll('details.f246add:not([open])').forEach((x) => { x.open = true; })).observe(document.body, { childList: true, subtree: true }));      // 2.47: «＋ وجبة جاهزة» قائمة مطوية؛ تُفتح للاختبار
  await d.route('**/v1/ai/food', async (rt) => { sent = JSON.parse(rt.request().postData() || '{}'); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', title: 'شوفان بالموز', ingredients: ['4 ملعقة كبيرة شوفان جاف', '1 كوب حليب قليل الدسم', '1 موزة موز', 'رشة قرفة'], steps: ['سخّن الحليب', 'أضف الشوفان', 'زيّنه بالموز'], minutes: 10, img: 'oatmeal with banana' }) }); });
  await d.route('**/v1/ai/recipe-img', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, src: 'flux', mime: 'image/png', img: PNG }) }));
  await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.clients[0]; DPApp.S.cur = c.code; c.gen = c.gen || {}; c.gen.step = 4; c.gen.rev = 1; DPApp.A.tab('gen'); DPApp.A.genEs(4); DPApp.A.genEdAdd(); DPApp.A.genEd(0); });
  await d.waitForSelector('.eqbkrow [data-a="aiBk"]');
  const si = 0, row = d.locator('.eqbkrow').first(); assert(await row.locator('[data-a="genBk"]').count() === 1 && await row.locator('[data-a="aiBk"]').count() === 1);
  ok('«✦ ＋ وجبة بالذكاء الاصطناعي» بجانب «🍲 ＋ وجبة من البنك» فوق كل وجبة في خطوة التوزيع');
  await d.evaluate(() => { DPApp.A.genOpen(4); DPApp.A.ai176(); }); await d.waitForTimeout(200); assert.strictEqual(await d.locator('.ai176 [data-a="rcpGen"], .ai176 [data-ai176="recipe"], .ai176 [data-a="rcpLib"]').count(), 0); ok('أُزيل الباني من «المساعد الذكي» (لا زر توليد وصفة ولا خانة وصفة ولا «وصفاتي» هناك)');
  await d.evaluate(() => { DPApp.A.genEs(4); }); await d.waitForSelector('.eqbkrow [data-a="aiBk"]');
  await d.click('[data-a="aiBk"][data-v="' + si + '"]'); await d.waitForSelector('.eqaip #aibk_q'); assert(await d.locator('.eqaip [data-bkd]').count() >= 1); ok('اللوحة بنفس أسلوب البنك: الأيام، ثم اسم الطبق أو وصفه');
  await d.fill('#aibk_q', 'شوفان بالموز'); await d.click('.eqaip [data-a="rcpGen"]'); await d.waitForSelector('.eqaip .rcp'); assert.strictEqual(sent.mode, 'recipe'); assert.strictEqual(sent.dish, 'شوفان بالموز');
  const t = await d.textContent('.eqaip .rcp'); assert(/المقدار ×/.test(t) && /سخّن الحليب/.test(t)); assert.strictEqual(await d.locator('.eqaip .rcp [data-a="rcpPin"], .eqaip .rcp [data-a="rcpSave"]').count(), 0); ok('«✦ ولّد»: بطاقة الوصفة بمقدار نصيب الوجبة (بلا تثبيت ولا مكتبة منفصلة)');
  await d.click('.eqaip .rcp [data-a="rcpImg"]'); await d.waitForSelector('.eqaip .rcpimg img');
  await d.click('.eqaip [data-a="aiBkOk"]'); await d.waitForFunction((si) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.eqvBank && c.eqvBank[si]; }, si);
  const R = await d.evaluate((si) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), bk = c.eqvBank[si], b = DATA.bank.find((x) => x.n === 'شوفان بالموز'), rc = b && DPApp.S.settings.recipes && DPApp.S.settings.recipes[b.id]; return { bk: bk && { n: bk.n, ings: bk.ings.map((x) => x.n) }, b: b && { id: b.id, ing: b.ing.map((x) => x.n), custom: !!b.custom }, rc: rc && { steps: rc.steps.length, mins: rc.mins, img: /^data:image/.test(rc.img || '') } }; }, si);
  assert(R.bk && R.bk.n === 'شوفان بالموز' && R.bk.ings.includes('شوفان جاف') && !R.bk.ings.some((x) => /قرفة/.test(x))); assert(R.b && R.b.custom && R.b.ing.includes('موز')); assert(R.rc && R.rc.steps === 3 && R.rc.mins === 10 && R.rc.img);
  ok('«✓ أضفها»: حُفظت في «بنك الوجبات» بوصفتها (الخطوات والوقت والصورة)، وملأت حصص الوجبة بمكوناتها كوجبة بنك');
  assert(await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), cn = (c.baseCounts || []).map(Number), md = c.mealDist || []; return cn.length && cn.every((v, g) => Math.abs(md.reduce((a, r) => a + (+r[g] || 0), 0) - v) < 1e-9); })); ok('باقي اليوم وُزّع تلقائياً: مجموع حصص الوجبات = حصص اليوم');
  await d.evaluate(() => DPApp.A.genEqBuild()); await d.waitForFunction(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return c.plan && c.plan.method === 'eqv' && c.plan.days && c.plan.days.length; });      // 2.47: صفحات الخطة في ⑤
  const P = await d.evaluate((si) => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), sn = planOf(c).snap(); return { meals: c.plan.days.map((dy) => { const s = dy.slots.find((q) => q.si === si); return s ? s.meal || s.mealLabel || '' : ''; }), rec: sn.recipes && sn.recipes['شوفان بالموز'] }; }, si);
  assert(P.meals.some((x) => x === 'شوفان بالموز')); assert(P.rec && P.rec.steps.length === 3 && P.rec.mins === 10); ok('الخطة: الوجبة في أيامها، و«زنها» تستلم وصفتها (الخطوات والوقت والصورة) عبر مسار وصفات البنك');
  const inList = await d.evaluate(() => DATA.bank.some((b) => b.n === 'شوفان بالموز' && b.on !== 0)); assert(inList); ok('الوجبة المولّدة في «بنك الوجبات» تُستعمل لاحقاً كأي وجبة بنك');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await close(); console.log('\nنجح', n, 'اختبارات «وجبة بالذكاء الاصطناعي» بجانب البنك 1.85');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
