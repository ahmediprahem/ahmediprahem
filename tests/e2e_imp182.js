// 1.82 الوصفة لا تتعطل بمكوّن غير موجود: استيراد تلقائي من قاعدة أطعمة خارجية ← ضبط على الحصص والجرامات ← يدخل البدائل والمحرك
// ردود المحطة مُحاكاة (لا تُستهلك أي حصة)؛ الحساب والتصنيف والحفظ حقيقية
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, C, close } = await linked('imp182', errs); const looked = [];
  await d.route('**/v1/ai/food', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', title: 'فطائر الزعتر الصحية', ingredients: ['4 ملعقة كبيرة دقيق أبيض فاخر', '1 ملعقة صغيرة زيت زيتون', '1 ملعقة كبيرة صوص الرمان المركّز', 'رشة سماق مطحون', '2 ملعقة كبيرة مكوّن مجهول جداً'], steps: ['اعجن', 'اخبز'], minutes: 25, img: 'za-atar flatbread' }) }));
  const LK = { 'دقيق أبيض': { ok: true, ar: 'دقيق أبيض', en: 'wheat flour white all-purpose', cat: 'starch', state: 'dry', src: 'usda', id: '168894', name: 'Wheat flour, white, all-purpose', per100: { k: 364, c: 76.3, p: 10.3, f: 0.98, fi: 2.7, su: 0.27, na: 2 }, portions: [{ u: 'cup', g: 125 }, { u: 'tbsp', g: 7.8 }], link: 'https://fdc.nal.usda.gov/food-details/168894/nutrients' },
    'صوص الرمان المركّز': { ok: true, ar: 'دبس رمان', en: 'pomegranate molasses', cat: 'sweet', state: '', src: 'off', id: '6221', name: 'Pomegranate molasses', per100: { k: 260, c: 65, p: 0.5, f: 0, fi: 0, su: 60, na: 20 }, portions: [], tbsp_g: 20, link: 'https://world.openfoodfacts.org/product/6221' },
    'سماق مطحون': { ok: true, ar: 'سماق', en: 'sumac ground', cat: 'free', src: 'rule', per100: null, portions: [] } };
  await d.route('**/v1/food/lookup', async (rt) => { const q = JSON.parse(rt.request().postData() || '{}').q; looked.push({ q, auth: rt.request().headers().authorization || '' }); const r = LK[q]; await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(r || { ok: false, reason: 'لم أجده في USDA ولا Open Food Facts' }) }); });
  await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.clients[0]; DPApp.S.cur = c.code; DPApp.A.genOpen(4); DPApp.A.ai176(); c.ai176.groups[0].meals[0].recipe = 'فطائر الزعتر الصحية'; DPApp.A.tab('gen'); });
  await d.click('.ai176m >> nth=0 >> [data-a="rcpGen"]'); await d.waitForSelector('.rcp');
  await d.waitForFunction(() => document.querySelectorAll('.rcp .impb').length >= 2 && !document.querySelector('.impbusy'), null, { timeout: 20000 });
  assert.deepStrictEqual(looked.map((x) => x.q).sort(), ['دقيق أبيض', 'سماق مطحون', 'صوص الرمان المركّز', 'مكوّن مجهول جداً'].sort(), 'يُبحث بالاسم بعد حذف «فاخر»'); assert(looked.every((x) => x.auth), 'موقَّعة');
  ok('بعد توليد الوصفة: المكونات غير الموجودة تُستورد تلقائياً (موقّعة من الأخصائي)، بلا أي ضغطة');
  const t = await d.textContent('.rcp'); assert(/USDA/.test(t) && /OFF تقريبي/.test(t)); assert(await d.$('.rcping .rcp-ok:has-text("دقيق أبيض") .impb')); assert(await d.$('.rcping .rcp-skip:has-text("سماق")')); assert(await d.$('.rcping .rcp-rv:has-text("مكوّن مجهول")'));
  ok('الدقيق يُحسب بشارة «USDA»، ودبس الرمان بشارة «OFF»، والسماق توابل بلا حصص، وغير الموجود في المصدرين يبقى ⚠ للمراجعة');
  const F = await d.evaluate(() => { const f = DATA.foods.find((x) => x.n === 'دقيق أبيض'), m = DATA.foods.find((x) => x.n === 'دبس رمان'), bad = DATA.foods.some((x) => x.n === 'دقيق أبيض فاخر'); return { bad, f: f && { g: f.g, gpe: f.gpe, us: f.us, upe: f.upe, on: f.on }, m: m && { g: m.g, gpe: m.gpe, us: m.us } }; });
  assert(!F.bad, 'لا «فاخر» في الاسم'); assert.strictEqual(F.f.g, 0); assert(Math.abs(F.f.gpe - 20) <= 1.5, 'وزن حصة الدقيق ≈ 20 جم: ' + F.f.gpe); assert.strictEqual(F.f.us, 'ملعقة كبيرة'); assert(Math.abs(F.f.upe - F.f.gpe / 7.8) < 0.05); assert.strictEqual(F.m.g, 12); assert.strictEqual(F.m.us, 'ملعقة صغيرة');
  ok('الضبط التلقائي على الحصص: الدقيق نشويات بحصة ≈ ' + F.f.gpe + ' جم = ' + F.f.upe + ' ملعقة كبيرة؛ ودبس الرمان سكريات بتقدير وزن الملعقة (لا مقياس في المصدر) ويُعلَّم «تقريبي»');
  const alt = await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), p = c.plan; return DPEngine.alternatives({ g: 0, name: 'خبز توست', e: 1 }, 'B', p, DATA, 400).map((a) => a.name); }); assert(alt.includes('دقيق أبيض'), 'في البدائل');
  ok('يدخل البدائل الموجودة: الدقيق يظهر بديلاً لخبز التوست في مجموعة النشويات');
  const G = await d.evaluate(() => { const a = (window.ATHLETE.foods || []).find((x) => x.n === 'دقيق أبيض'); return a && { k: a.k, c: a.c, role: a.role, g: a.g, ms: a.ms }; }); assert(G && G.k === 364 && G.c === 76.3 && G.role === 'c' && G.g === 'نشويات وحبوب' && /125 جم|7.8 جم/.test(G.ms));
  ok('نظام الجرامات: القيم لكل 100 جم كما هي (364 سعرة، 76.3 كارب) بدور «كارب» ومقياسه المنزلي');
  const st = await d.evaluate(() => { const s = DPApp.S.settings; return { c: (s.custom || []).filter((x) => x.imp).map((x) => x.n + ':' + x.imp.src), free: s.impFree || [] }; }); assert(st.c.includes('دقيق أبيض:usda') && st.c.includes('دبس رمان:off') && st.free.includes('سماق'));
  ok('يُحفظ في الأصناف المضافة بمصدره ورابطه (يُعدَّل أو يُحذف من الإعدادات)');
  // وصفة ثانية بالمكونات نفسها: بلا بحث جديد
  const n0 = looked.length; await d.click('.ai176m >> nth=1 >> [data-a="rcpGen"]'); await d.waitForSelector('.ai176m >> nth=1 >> .rcp'); await d.waitForTimeout(1200); assert.strictEqual(looked.length, n0, 'لا بحث جديد'); assert(await d.$('.ai176m >> nth=1 >> .rcping .rcp-ok:has-text("دقيق أبيض")'));
  ok('وصفة ثانية بالمكونات نفسها: تُحسب فوراً من القاعدة الموسّعة بلا بحث خارجي');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await close(); console.log('\nنجح', n, 'اختبارات استيراد المكونات الخارجية 1.82');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
