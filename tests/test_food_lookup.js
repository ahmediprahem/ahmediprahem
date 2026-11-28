// 1.82 استيراد مكوّن خارجي في المحطة: /v1/food/lookup — الترجمة والفئة (مُحاكى)، وUSDA ثم Open Food Facts (مُحاكَيان)، والذاكرة
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let pickI = 0, calls = [], usda = 'ok', tr = { ok: true, ar: 'دقيق أبيض فاخر x', syn: ['طحين', 'flour', 'ط'], en: 'wheat flour white all-purpose', cat: 'starch', state: 'dry' };
  const SR = { foods: [{ fdcId: 168894, dataType: 'SR Legacy', description: 'Wheat flour, white, all-purpose, unenriched', foodNutrients: [{ nutrientNumber: '208', value: 364 }, { nutrientNumber: '205', value: 76.3 }, { nutrientNumber: '203', value: 10.3 }, { nutrientNumber: '204', value: 0.98 }, { nutrientNumber: '291', value: 2.7 }, { nutrientNumber: '269', value: 0.27 }, { nutrientNumber: '307', value: 2 }] }] };
  const DET = { foodPortions: [{ amount: 1, modifier: 'cup', gramWeight: 125 }, { amount: 1, measureUnit: { name: 'undetermined' }, modifier: 'tbsp', gramWeight: 7.8 }] };
  globalThis.fetch = async (u, o) => { u = String(u);
    if (/api\.nal\.usda\.gov\/fdc\/v1\/foods\/search/.test(u)) { calls.push({ p: 'usda', u }); return usda === 'ok' ? new Response(JSON.stringify(SR), { status: 200 }) : new Response('{}', { status: usda === 'none' ? 200 : 429 }); }
    if (/api\.nal\.usda\.gov\/fdc\/v1\/food\//.test(u)) { calls.push({ p: 'usdad' }); return new Response(JSON.stringify(DET), { status: 200 }); }
    if (/search\.openfoodfacts/.test(u)) { calls.push({ p: 'off', ua: o && o.headers && o.headers['user-agent'] }); return new Response(JSON.stringify({ hits: [{ code: '123', product_name: 'Tahini' }] }), { status: 200 }); }
    if (/openfoodfacts\.org\/api\/v2\/product/.test(u)) { calls.push({ p: 'offp' }); return new Response(JSON.stringify({ product: { product_name: 'Tahini', nutriments: { 'energy-kcal_100g': 595, carbohydrates_100g: 21, proteins_100g: 17, fat_100g: 54, sodium_100g: 0.11 } } }), { status: 200 }); }
    const p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : 'zai'; calls.push({ p, body: o && o.body }); const t = JSON.stringify(/options:/.test(String(o && o.body)) ? { ok: true, i: pickI } : tr);
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200 }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z', USDA_API_KEY: 'usda-k' };
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/food/lookup', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.3.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };
  // 1) USDA: لكل 100 جم + المقاييس
  calls = []; let r = await call({ q: 'دقيق أبيض', name: 'سلوى' }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.src, 'usda'); assert.strictEqual(r.j.cat, 'starch');
  assert.deepStrictEqual(r.j.per100, { k: 364, c: 76.3, p: 10.3, f: 0.98, fi: 2.7, su: 0.27, na: 2 }); assert.deepStrictEqual(r.j.portions, [{ u: 'cup', g: 125 }, { u: 'tbsp', g: 7.8 }]); assert(/fdc\.nal\.usda\.gov\/food-details\/168894/.test(r.j.link));
  assert(/api_key=usda-k/.test(calls.find((c) => c.p === 'usda').u) && /Foundation%2CSR%20Legacy/.test(calls.find((c) => c.p === 'usda').u)); assert(!/سلوى/.test(calls.find((c) => c.p === 'gl').body));
  assert.strictEqual(r.j.ar, 'دقيق أبيض فاخر'); assert.deepStrictEqual(r.j.syn, ['طحين']);
  ok('USDA (Foundation وSR Legacy فقط) بمفتاح المحطة: لكل 100 جم ومقاييس الكوب والملعقة ورابط المصدر؛ وما يُرسل للنموذج اسم المكوّن فقط');
  // 2) الذاكرة المشتركة
  calls = []; r = await call({ q: 'دقيق  أبيض' }); assert.strictEqual(r.j.cached, 1); assert.strictEqual(calls.length, 0); ok('الذاكرة: المكوّن نفسه لا يُبحث عنه مرتين');
  // 3) USDA مشغول ← Open Food Facts بهوية تطبيق عامة
  usda = 'busy'; tr = { ok: true, en: 'tahini', cat: 'fat', state: '' }; calls = []; r = await call({ q: 'طحينة' }); assert.strictEqual(r.j.src, 'off'); assert.strictEqual(r.j.per100.k, 595); assert.strictEqual(r.j.per100.na, 110);
  assert(/ZenhaPro/.test(calls.find((c) => c.p === 'off').ua)); ok('USDA لا يجيب ← Open Food Facts (الصوديوم بالملّيجرام)، بهوية تطبيق عامة بلا بيانات المستخدم');
  // 4) التوابل: free بلا بحث خارجي
  usda = 'ok'; tr = { ok: true, en: 'cumin', cat: 'free', state: '' }; calls = []; r = await call({ q: 'كمون' }); assert.strictEqual(r.j.cat, 'free'); assert(!calls.some((c) => c.p === 'usda')); ok('التوابل والمشروبات بلا سعرات: free بلا بحث خارجي');
  // 5) لا يوجد في المصدرين
  usda = 'none'; tr = { ok: true, en: 'zzzqqq', cat: 'mixed', state: '' }; globalThis.fetch = ((f0) => async (u, o) => /search\.openfoodfacts/.test(String(u)) ? new Response(JSON.stringify({ hits: [] }), { status: 200 }) : f0(u, o))(globalThis.fetch);
  r = await call({ q: 'صنف مخترع' }); assert.strictEqual(r.j.ok, false); assert(/لم أجده/.test(r.j.reason)); ok('غير موجود في المصدرين: رد واضح');
  // 6) خارج المعاينة: توقيع أخصائي
  const r6 = await W.default.fetch(new Request('https://relay.example/v1/food/lookup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: 'دقيق' }) }), env); assert.strictEqual(r6.status, 401); ok('بلا توقيع: مرفوض');
  // 6ب) النموذج يرفض كل نتائج USDA (طبق يحتوي المكوّن) ← Open Food Facts
  usda = 'ok'; pickI = -1; tr = { ok: true, en: 'tahini', cat: 'fat', state: '' }; globalThis.fetch = ((f0) => async (u, o) => /search\.openfoodfacts/.test(String(u)) ? new Response(JSON.stringify({ hits: [{ code: '9', product_name: 'Tahini' }] }), { status: 200 }) : /api\/v2\/product/.test(String(u)) ? new Response(JSON.stringify({ product: { nutriments: { carbohydrates_100g: 21, proteins_100g: 17, fat_100g: 54 } } }), { status: 200 }) : f0(u, o))(globalThis.fetch);
  pickI = -1; r = await call({ q: 'طحينة سائلة' }); assert.strictEqual(r.j.ok, false, 'النموذج رفض كل الخيارات في المصدرين'); pickI = 0; usda = 'none'; r = await call({ q: 'طحينة خام' }); usda = 'ok'; assert.strictEqual(r.j.src, 'off'); assert.strictEqual(r.j.per100.k, 638); ok('النموذج يختار المكوّن نفسه من نتائج USDA، وإن رفضها كلها يُنتقل إلى Open Food Facts');
  // 6ج) غير موجود في المصدرين ← الأقرب غذائياً (فريكة ← برغل جاف) ويُعلَّم near
  tr = { ok: true, en: 'freekeh', cat: 'starch', state: 'dry', near: 'bulgur dry' }; globalThis.fetch = ((f0) => async (u, o) => { u = String(u); if (/foods\/search/.test(u)) return /bulgur/.test(decodeURIComponent(u)) ? new Response(JSON.stringify({ foods: [{ fdcId: 170286, description: 'Bulgur, dry', foodNutrients: [{ nutrientNumber: '208', value: 342 }, { nutrientNumber: '205', value: 75.9 }, { nutrientNumber: '203', value: 12.3 }, { nutrientNumber: '204', value: 1.33 }] }] }), { status: 200 }) : new Response(JSON.stringify({ foods: [] }), { status: 200 }); if (/openfoodfacts/.test(u)) return new Response(JSON.stringify({ hits: [] }), { status: 200 }); return f0(u, o); })(globalThis.fetch);
  r = await call({ q: 'فريكة' }); assert.strictEqual(r.j.ok, true); assert.strictEqual(r.j.near, 'bulgur dry'); assert.strictEqual(r.j.per100.k, 342); ok('غير موجود في المصدرين: يُستعمل الأقرب غذائياً (فريكة ← برغل جاف) ويُعلَّم «قريب من»');
  // 7) تحويل المغذيات والمقاييس
  assert.strictEqual(W.fdcPer100([{ nutrient: { number: '203' }, amount: 5 }, { nutrient: { number: '205' }, amount: 10 }, { nutrient: { number: '204' }, amount: 1 }]).k, 69); assert.deepStrictEqual(W.fdcPortions([{ amount: 2, portionDescription: '2 tbsp', gramWeight: 30 }]), [{ u: 'tbsp', g: 15 }]);
  ok('صيغتا USDA (البحث والتفاصيل)، والسعرات من الماكروز إن غابت، ووزن الوحدة الواحدة');
  console.log('\nنجح', n, 'اختبارات الاستيراد الخارجي في المحطة 1.82');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
