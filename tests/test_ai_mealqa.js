// 2.29 (المحطة): «اسأل عن وجبتك» (mealqa) و«صوّر التلاجة» (fridge) — للعملاء فقط، مدخلات مُجهّلة، ردود منظّفة، وطبقات: لو Gemini وقع يرد غيره.
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const env = { DB: d1(), REG_KEY: 'k', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', AI_ROUTE: '1' }, base = 'https://relay.example';
  let G = { out: {}, glDown: 0 }, seen = []; const realFetch = globalThis.fetch;
  const wrap = (u, o) => JSON.stringify(String(u).includes('groq') ? { choices: [{ message: { content: JSON.stringify(G.out) } }] } : { candidates: [{ content: { parts: [{ text: JSON.stringify(G.out) }] } }] });
  globalThis.fetch = async (u, o) => { const U = String(u);
    if (U.startsWith('https://generativelanguage.googleapis.com/') || U.includes('api.groq.com')) { seen.push([U.includes('groq') ? 'groq' : 'gl', o.body]); if (G.glDown && !U.includes('groq')) return new Response('{}', { status: 503 }); return new Response(wrap(u, o), { status: 200 }); }
    return realFetch(u, o); };
  const call = async (ident, obj) => { const body = JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, 'POST', '/v1/ai/food', body);
    const r = await W.default.fetch(new Request(base + '/v1/ai/food', { method: 'POST', headers: h, body }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
  const cl = await HXC.genIdentity(); await W.default.fetch(new Request(base + '/v1/health'), env);
  await env.DB.prepare('INSERT INTO clients (id, did, sig, enc, label, created) VALUES (?, ?, ?, ?, ?, ?)').bind(cl.id, 'd0', JSON.stringify(cl.sigPub), JSON.stringify(cl.encPub), 'ع', 1).run();
  const ctx = { meal: 'الغداء', lines: [{ t: '4 ملاعق أرز', alts: ['رغيف بلدي نصف', 'مكرونة 4 ملاعق'] }, { t: '120 جم فراخ', alts: ['تونة علبة صغيرة'] }], no: ['جمبري'], faq: [{ q: 'ينفع أشرب قهوة؟', a: 'فنجان بدون سكر' }], name: 'سارة' };
  assert.strictEqual((await call(null, { mode: 'mealqa', q: 'ينفع بطاطس بدل الرز؟', ctx })).s, 401);
  assert.strictEqual((await call(cl, { mode: 'mealqa', q: '', ctx })).s, 400);
  G.out = { ok: true, verdict: 'swap', answer: 'ينفع: بطاطس مسلوقة متوسطة بدل الأرز بنفس الحصة تقريباً.', swaps: [{ from: 'أرز', to: 'بطاطس مسلوقة', amount: 'حبة متوسطة' }, 1, 2, 3, 4, 5], ask: false, extra: 'x' };
  const r = await call(cl, { mode: 'mealqa', q: 'ينفع بطاطس بدل الرز؟', ctx }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert.strictEqual(r.j.verdict, 'swap'); assert(r.j.swaps.length <= 4 && r.j.swaps[0].to === 'بطاطس مسلوقة'); assert(!('extra' in r.j));
  const sent = seen[seen.length - 1][1]; assert(/مكرونة 4 ملاعق/.test(sent) && /فنجان بدون سكر/.test(sent) && /جمبري/.test(sent) && !/سارة/.test(sent), sent.slice(0, 200));
  ok('اسأل عن وجبتك: للعملاء فقط، النموذج يستلم الوجبة وبدائلها المعتمدة وردود الأخصائي والسؤال (من غير الاسم)، والرد منظّف');
  G.glDown = 1; seen = []; const r2 = await call(cl, { mode: 'mealqa', q: 'ينفع عيش سن بدل الرز؟', ctx }); assert.strictEqual(r2.s, 200); assert.strictEqual(r2.j.ok, true);
  assert.deepStrictEqual(seen.map((x) => x[0]).slice(0, 2), ['gl', 'groq']); G.glDown = 0;
  ok('طبقات: لما Gemini يقع، Groq يرد — والعميل يشوف الرد عادي');
  const ms = [{ key: '2', name: 'الغداء', lines: ['120 جم فراخ', '4 ملاعق أرز'] }, { key: '4', name: 'العشاء', lines: ['2 بيضة', 'خيار'] }];
  assert.strictEqual((await call(cl, { mode: 'fridge', meals: ms })).s, 400); assert.strictEqual((await call(cl, { mode: 'fridge', img: 'QUJD', mime: 'image/jpeg', meals: [] })).s, 400);
  G.out = { ok: true, have: ['بيض', 'خيار', 'جبنة'], meals: [{ key: '4', ready: true, missing: [], how: ['اسلق البيض', 'قطّع الخيار'] }, { key: '99', ready: true, how: ['مخترعة'] }, { key: '2', ready: false, missing: ['فراخ'], how: ['—'] }] };
  const f = await call(cl, { mode: 'fridge', img: 'QUJD', mime: 'image/jpeg', meals: ms }); assert.strictEqual(f.s, 200, JSON.stringify(f.j));
  assert.deepStrictEqual(f.j.meals.map((m) => m.key), ['4', '2']); assert.strictEqual(f.j.meals[0].ready, true); assert.deepStrictEqual(f.j.have, ['بيض', 'خيار', 'جبنة']);
  G.out = { ok: true, have: [], meals: [] }; const f2 = await call(cl, { mode: 'fridge', img: 'QUJE', mime: 'image/jpeg', meals: ms }); assert.strictEqual(f2.j.ok, false);
  ok('صوّر التلاجة: صورة + وجبات اليوم، والرد فيه بس وجبات من خطته (المخترعة تتشال)، وصورة من غير أكل ← رسالة واضحة');
  globalThis.fetch = realFetch; console.log('\nنجح', n, 'اختبارات اسأل عن وجبتك والتلاجة (المحطة)');
})().catch((e) => { console.log('✘', e && e.stack || e); process.exit(1); });
