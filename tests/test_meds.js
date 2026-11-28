// 1.86 الأدوية في المحطة: قراءة العلب (meds) ومعلومات الدواء (/v1/meds/info: RxNorm ← نشرة FDA ← تلخيص عربي) — كلها مُحاكاة
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let calls = [], fda = 'ok', AIO = null;
  const READ = { ok: true, items: [{ name: 'Glucophage 500', generic: 'metformin', strength: '500 mg', form: 'أقراص', kind: 'drug', conf: 'high' }, { name: 'فيتامين د', generic: 'cholecalciferol', strength: '50000', form: 'كبسولات', kind: 'supp', conf: 'high' }, { name: '???', generic: '', strength: '', form: '', kind: 'drug', conf: 'low' }] };
  const INFO = { ok: true, class: 'خافض لسكر الدم (بيجوانيد)', how: 'يقلل إنتاج الكبد للسكر ويحسن حساسية الإنسولين', take: 'مع الوجبات لتقليل اضطراب المعدة', food: [{ x: 'الكحول', do: 'avoid', why: 'يزيد خطر الحماض اللبني' }], weight: { dir: 'down', note: 'محايد أو نزول بسيط' }, glucose: 'يخفض السكر', nutrients: ['قد ينقص فيتامين B12 مع الاستعمال الطويل'], plan: ['تابع B12'] };
  globalThis.fetch = async (u, o) => { u = String(u);
    if (/rxnav.*approximateTerm/.test(u)) { calls.push({ p: 'rx', u }); return new Response(JSON.stringify({ approximateGroup: { candidate: [{ rxcui: '6809' }] } }), { status: 200 }); }
    if (/rxnav.*related/.test(u)) { calls.push({ p: 'rx2' }); return new Response(JSON.stringify({ relatedGroup: { conceptGroup: [{ conceptProperties: [{ name: 'metformin' }] }] } }), { status: 200 }); }
    if (/api\.fda\.gov/.test(u)) { calls.push({ p: 'fda', u }); return fda === 'ok' ? new Response(JSON.stringify({ results: [{ set_id: 'combo', openfda: { generic_name: ['SITAGLIPTIN AND METFORMIN'] }, mechanism_of_action: ['combo text'] }, { set_id: 'abc-123', openfda: { generic_name: ['METFORMIN HYDROCHLORIDE'] }, mechanism_of_action: ['Metformin decreases hepatic glucose production.'], drug_interactions: ['Alcohol potentiates the effect on lactate.'], dosage_and_administration: ['Take with meals.'] }] }), { status: 200 }) : new Response('{}', { status: 404 }); }
    const p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : 'zai', b = String(o && o.body || ''); calls.push({ p, b }); const isRead = /inline_data|image_url/.test(b), t = JSON.stringify(isRead ? READ : (AIO || INFO));
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200 }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z' };
  let ipn = 0; const call = async (p, obj) => { const r = await W.default.fetch(new Request('https://relay.example' + p, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };
  // 1) قراءة العلب
  calls = []; let r = await call('/v1/ai/food', { mode: 'meds', img: 'QUJD', mime: 'image/jpeg' }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'gl'); assert.strictEqual(r.j.items.length, 3);
  assert.deepStrictEqual(r.j.items[0], { name: 'Glucophage 500', generic: 'metformin', strength: '500 mg', form: 'أقراص', kind: 'drug', conf: 'high' }); assert.strictEqual(r.j.items[2].conf, 'low'); assert(/inline_data/.test(calls[0].b));
  ok('قراءة العلب بالصورة (Gemini أولاً): الاسم والمادة الفعالة والتركيز والنوع، وما لا يُقرأ بثقة يُعلَّم conf=low');
  // 2) معلومات الدواء من نشرة FDA
  calls = []; r = await call('/v1/meds/info', { generic: 'metformin', kind: 'drug', name: 'سلوى' }); assert.strictEqual(r.j.ok, true); assert.strictEqual(r.j.src, 'label'); assert.strictEqual(r.j.ing, 'metformin'); assert(/setid=abc-123/.test(r.j.link));
  const ai = calls.find((c) => c.p === 'gl'); assert(/Metformin decreases hepatic glucose production/.test(ai.b) && !/combo text/.test(ai.b) && !/سلوى/.test(ai.b)); assert.strictEqual(r.j.food[0].do, 'avoid'); assert.strictEqual(r.j.weight.dir, 'down');
  ok('معلومات الدواء: RxNorm ← نشرة FDA بمكوّن واحد (لا المركّب) ← تلخيص عربي من نص النشرة، والمصدر «نشرة» برابط DailyMed، بلا بيانات العميل');
  calls = []; r = await call('/v1/meds/info', { generic: 'Metformin', kind: 'drug' }); assert.strictEqual(r.j.cached, 1); assert.strictEqual(calls.length, 0); ok('الذاكرة: الدواء نفسه لا يُجلب مرتين');
  // 3) بلا نشرة: من الذكاء الاصطناعي ويُعلَّم
  fda = 'none'; calls = []; r = await call('/v1/meds/info', { generic: 'zzlocaldrug', kind: 'drug' }); assert.strictEqual(r.j.src, 'ai'); assert.strictEqual(r.j.link, ''); ok('دواء بلا نشرة FDA (محلي): المعلومات من الذكاء الاصطناعي وتُعلَّم بوضوح');
  calls = []; r = await call('/v1/meds/info', { generic: 'cholecalciferol', kind: 'supp' }); assert.strictEqual(r.j.src, 'ai'); assert(!calls.some((c) => c.p === 'fda')); ok('المكملات: بلا بحث في نشرات الأدوية');
  // 4) الحارس والصلاحيات
  AIO = Object.assign({}, INFO, { class: 'Biguanide', how: 'Lowers glucose', take: 'With meals' }); fda = 'ok'; r = await call('/v1/meds/info', { generic: 'metformin xr', kind: 'drug' }); assert(r.j.prov !== 'gl' || !r.j.ok); AIO = null; ok('ملخص غير عربي يرفضه الحارس');
  const r5 = await W.default.fetch(new Request('https://relay.example/v1/meds/info', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ generic: 'metformin' }) }), env); assert.strictEqual(r5.status, 401);
  const r6 = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'meds', img: 'QUJD' }) }), env); assert.strictEqual(r6.status, 401); ok('بلا توقيع أخصائي (خارج المعاينة): القراءة والمعلومات مرفوضتان');
  assert.strictEqual(W.fdaPick([{ openfda: { generic_name: ['A AND B'] } }, { openfda: { generic_name: ['A'] } }], 'a').openfda.generic_name[0], 'A'); ok('اختيار النشرة بمكوّن واحد');
  console.log('\nنجح', n, 'اختبارات الأدوية في المحطة 1.86');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
