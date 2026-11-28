// 1.84 (ر6) المخطِّط في المحطة: وضع plan — gpt-oss على Groq أولاً، وأصناف من الخيارات المرسلة فقط (مزوّدون مُحاكَون)
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const good = { ok: true, meals: [{ key: '0_0', foods: ['فول مدمس', 'خبز عربي صغير', 'كافيار مخترع'], why: 'فطور شعبي مشبع وغني بالألياف' }, { key: '9_9', foods: ['x'], why: 'مفتاح غير موجود' }] };
  let R = {}, calls = [];
  globalThis.fetch = async (u, o) => { u = String(u); const b = o && o.body ? JSON.parse(o.body) : {}, p = /generativelanguage/.test(u) ? 'gl' : b.model === 'openai/gpt-oss-120b' ? 'goss' : /groq/.test(u) ? 'groq' : 'zai'; calls.push({ p, b });
    const x = R[p] || { st: 200, o: good }; if (x.st !== 200) return new Response('{}', { status: x.st }); const t = JSON.stringify(x.o);
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200 }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z' };
  const REQ = { mode: 'plan', meals: [{ key: '0_0', name: 'الإفطار', type: 'B', groups: ['نشويات 2', 'بقوليات 1'], hint: 'نوّع له', opts: { 'نشويات': ['خبز عربي صغير', 'خبز توست'], 'بقوليات': ['فول مدمس', 'حمص'] }, avoid_repeat: ['خبز توست'] }], likes: ['فول مدمس'], name: 'سلوى', phone: '0501234567' };
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.4.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };
  calls = []; let r = await call(REQ); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'goss'); assert.strictEqual(calls[0].b.model, 'openai/gpt-oss-120b'); assert.strictEqual(calls[0].b.reasoning_effort, 'low');
  assert.deepStrictEqual(r.j.meals, [{ key: '0_0', foods: ['فول مدمس', 'خبز عربي صغير'], why: 'فطور شعبي مشبع وغني بالألياف' }]); ok('gpt-oss على Groq أولاً (تفكير منخفض)، والرد: أصناف من الخيارات المرسلة فقط ومفاتيح الطلب فقط');
  const sent = JSON.stringify(calls[0].b); assert(!/سلوى|0501234567/.test(sent) && /خبز توست/.test(sent) && /نوّع له/.test(sent)); ok('المُرسل: حصص اليوم والأصناف المسموحة والتفضيلات فقط (بلا اسم ولا جوال)');
  R = { goss: { st: 429 } }; calls = []; r = await call(Object.assign({}, REQ, { likes: ['حمص'] })); assert.deepStrictEqual(calls.map((x) => x.p), ['goss', 'gl']); assert.strictEqual(r.j.prov, 'gl'); ok('gpt-oss مشغول ← Gemini');
  R = { gl: { st: 200, o: { ok: true, meals: [{ key: '0_0', foods: ['حمص'], why: 'Hummus is rich in fiber' }] } } }; calls = []; r = await call(Object.assign({}, REQ, { likes: ['خبز'] })); assert.strictEqual(r.j.prov, 'groq'); ok('سبب غير عربي يرفضه الحارس فيُجرَّب التالي'); R = {};
  r = await call({ mode: 'plan', meals: [] }); assert.strictEqual(r.s, 400); const r6 = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(REQ) }), env); assert.strictEqual(r6.status, 401); ok('بلا وجبات: رفض؛ وبلا توقيع أخصائي (خارج المعاينة): مرفوض');
  console.log('\nنجح', n, 'اختبارات المخطِّط في المحطة 1.84');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
