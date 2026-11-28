// 1.83 تسمية أذكى للمكونات المستوردة (بلا «فاخر» وأمثالها، والاسم المختصر الموجود يُستعمل بلا تكرار) + «✎» تعديل اسم أي مكوّن
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const { d, C, close } = await linked('imp183', errs); const looked = [];
  let ING = ['4 ملعقة كبيرة دقيق أبيض فاخر', '1 ملعقة صغيرة زيت زيتون', '1 كوب حليب قليل الدسم'];
  await d.route('**/v1/ai/food', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, prov: 'gl', title: 'فطيرة', ingredients: ING, steps: ['اخبز'], minutes: 20, img: 'pie' }) }));
  const FL = { ok: true, ar: 'دقيق أبيض', en: 'wheat flour white', cat: 'starch', src: 'usda', id: '168894', name: 'Wheat flour, white', per100: { k: 364, c: 76.3, p: 10.3, f: 0.98, fi: 2.7, su: 0.27, na: 2 }, portions: [{ u: 'tbsp', g: 7.8 }], link: 'https://fdc.nal.usda.gov/food-details/168894/nutrients' };
  const LK = { 'جبنة حلوم': { ok: true, ar: 'جبنة حلوم', syn: ['جبنة بيضاء'], en: 'halloumi', cat: 'meat', src: 'off', id: '529', name: 'Halloumi', per100: { k: 321, c: 2, p: 21.4, f: 25 }, portions: [], tbsp_g: 0, link: 'https://world.openfoodfacts.org/product/529' }, 'دقيق أبيض': FL, 'دقيق القمح': Object.assign({}, FL, { ar: 'دقيق القمح', syn: ['طحين'] }), 'زيت بذور العنب': { ok: true, ar: 'زيت بذور العنب', en: 'grapeseed oil', cat: 'fat', src: 'usda', id: '171025', name: 'Oil, grapeseed', per100: { k: 884, c: 0, p: 0, f: 100 }, portions: [{ u: 'tbsp', g: 13.6 }], link: 'https://fdc.nal.usda.gov/food-details/171016/nutrients' } };
  await d.route('**/v1/food/lookup', async (rt) => { const q = JSON.parse(rt.request().postData() || '{}').q; looked.push(q); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(LK[q] || { ok: false, reason: 'لم أجده' }) }); });
  await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.clients[0]; DPApp.S.cur = c.code; DPApp.A.genOpen(4); DPApp.A.ai176(); c.ai176.groups[0].meals[0].recipe = 'فطيرة'; c.ai176.groups[0].meals[1].recipe = 'فطيرة ثانية'; c.ai176.groups[0].meals[2].recipe = 'حلوم مشوي'; DPApp.A.tab('gen'); });
  const done = () => d.waitForFunction(() => !document.querySelector('.impbusy') && document.querySelectorAll('.rcp').length, null, { timeout: 20000 });
  await d.click('.ai176m >> nth=0 >> [data-a="rcpGen"]'); await d.waitForSelector('.rcp'); await d.waitForSelector('.rcp .impb'); await done();
  let c = await C(); const L0 = c.ai176.groups[0].meals[0].rcp.ingredients[0];
  assert.deepStrictEqual(looked, ['دقيق أبيض']); assert.strictEqual(L0, '4 ملعقة كبيرة دقيق أبيض'); assert(!(await d.evaluate(() => DATA.foods.some((x) => x.n.includes('فاخر')))));
  ok('«فاخر» لا تُضاف: يُبحث بـ«دقيق أبيض»، ويُكتب سطر الوصفة والصنف في القاعدة بالاسم النظيف');
  // اسم آخر يرجع إلى مكوّن موجود: بلا تكرار
  ING = ['3 ملعقة كبيرة دقيق القمح', '1 ملعقة صغيرة زيت زيتون']; const nF = await d.evaluate(() => DATA.foods.length);
  await d.click('.ai176m >> nth=1 >> [data-a="rcpGen"]'); await d.waitForSelector('.ai176m >> nth=1 >> .rcp'); await d.waitForFunction(() => DPApp.S.settings.impAlias && DPApp.S.settings.impAlias['دقيق القمح'], null, { timeout: 20000 }); await done();
  assert.strictEqual(await d.evaluate(() => DATA.foods.length), nF, 'بلا صنف جديد'); c = await C(); assert.strictEqual(c.ai176.groups[0].meals[1].rcp.ingredients[0], '3 ملعقة كبيرة طحين'); assert(await d.$('.ai176m >> nth=1 >> .rcping .rcp-ok:has-text("طحين")'));
  ok('«دقيق القمح» مرادفه «طحين» موجود في القاعدة: يُستعمل بلا استيراد ولا تكرار، ويُحفظ الربط فلا يُبحث عنه ثانية');
  // ✎ مكوّن مستورد: في النظام كله، والاسم القديم يبقى يُقرأ
  await d.click('.ai176m >> nth=0 >> .rcping li >> nth=0 >> [data-a="impRen"]'); await d.waitForSelector('#impRenIn'); assert.strictEqual(await d.inputValue('#impRenIn'), 'دقيق أبيض');
  await d.fill('#impRenIn', 'دقيق القمح الأبيض'); await d.click('[data-a="impRenOk"]'); await d.waitForTimeout(400);
  const R1 = await d.evaluate(() => { const nw = DATA.foods.find((x) => x.n === 'دقيق القمح الأبيض'), old = DATA.foods.find((x) => x.n === 'دقيق أبيض'), a = (ATHLETE.foods || []).find((x) => x.n === 'دقيق القمح الأبيض'); const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return { nw: nw && nw.on, old: old ? old.on : 'none', ath: !!a, r0: c.ai176.groups[0].meals[0].rcp.ingredients[0], r1: c.ai176.groups[0].meals[1].rcp.ingredients[0] }; });
  assert.strictEqual(R1.nw, 1); assert.strictEqual(R1.old, 0); assert(R1.ath); assert.strictEqual(R1.r0, '4 ملعقة كبيرة دقيق القمح الأبيض'); assert.strictEqual(R1.r1, '3 ملعقة كبيرة طحين', 'وصفة الطحين (صنف أصلي) لا تتغير'); assert(await d.$('.ai176m >> nth=0 >> .rcping .rcp-ok:has-text("دقيق القمح الأبيض")'));
  ok('«✎» لمكوّن مستورد: يتغيّر اسمه في الحصص والجرامات وكل الوصفات، والاسم القديم مخفي يُقرأ في الخطط المحفوظة');
  // ✎ مكوّن من القاعدة الأصلية: في هذه الوصفة فقط، ثم استيراد تلقائي إن لزم
  await d.click('.ai176m >> nth=0 >> .rcping li >> nth=1 >> [data-a="impRen"]'); await d.waitForSelector('#impRenIn'); assert.strictEqual(await d.inputValue('#impRenIn'), 'زيت زيتون');
  const nL = looked.length; await d.fill('#impRenIn', 'زيت سمسم'); await d.click('[data-a="impRenOk"]'); await d.waitForTimeout(600); await done();
  assert.strictEqual(looked.length, nL, 'لا بحث'); assert(await d.$('.ai176m >> nth=0 >> .rcping .rcp-ok:has-text("زيت سمسم")')); ok('«✎» إلى «زيت سمسم»: موجود في القاعدة باسم «زيت السمسم» فيُحسب فوراً بلا استيراد');
  await d.click('.ai176m >> nth=0 >> .rcping li >> nth=1 >> [data-a="impRen"]'); await d.waitForSelector('#impRenIn');
  await d.fill('#impRenIn', 'زيت بذور العنب'); await d.click('[data-a="impRenOk"]'); await d.waitForFunction(() => DATA.foods.some((x) => x.n === 'زيت بذور العنب'), null, { timeout: 20000 }); await done();
  c = await C(); assert.strictEqual(c.ai176.groups[0].meals[0].rcp.ingredients[1], '1 ملعقة صغيرة زيت بذور العنب'); assert.strictEqual(c.ai176.groups[0].meals[1].rcp.ingredients[1], '1 ملعقة صغيرة زيت زيتون'); assert(await d.evaluate(() => DATA.foods.some((x) => x.n === 'زيت زيتون' && x.on !== 0)));
  assert(await d.$('.ai176m >> nth=0 >> .rcping .rcp-ok:has-text("زيت بذور العنب") .impb')); ok('«✎» إلى اسم غير موجود («زيت بذور العنب»): لا يُختصر إلى «زيت» العام، بل يُستورد تلقائياً ويُحسب، والأصل «زيت زيتون» باقٍ في وصفاته');
  await d.click('.ai176m >> nth=0 >> .rcping li >> nth=2 >> [data-a="impRen"]'); await d.waitForSelector('#impRenIn'); await d.click('[data-a="impRenX"]'); assert(!(await d.$('#impRenIn'))); ok('إلغاء التعديل بلا تغيير');
  // مرادف بقيم مختلفة: لا يُربط («جبنة بيضاء» ليست «حلوم»)
  ING = ['50 جم جبنة حلوم']; await d.click('.ai176m >> nth=2 >> [data-a="rcpGen"]'); await d.waitForFunction(() => DATA.foods.some((x) => x.n === 'جبنة حلوم'), null, { timeout: 20000 }); await done();
  assert.strictEqual(await d.evaluate(() => { const f = DATA.foods.find((x) => x.n === 'جبنة حلوم'); return f && f.g; }), 5, 'حلوم: لحوم عالية الدهن'); assert(!(await d.evaluate(() => (DPApp.S.settings.impAlias || {})['جبنة حلوم'] && DPApp.S.settings.impAlias['جبنة حلوم'] !== 'جبنة حلوم')));
  ok('مرادف بسعرات مختلفة لا يُربط: «جبنة حلوم» تُستورد بقيمها ولا تُعامل «جبنة بيضاء»');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await close(); console.log('\nنجح', n, 'اختبارات التسمية الذكية وتعديل الأسماء 1.83');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
