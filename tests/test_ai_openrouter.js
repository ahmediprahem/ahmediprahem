// المحطة 1.46: OpenRouter المجاني آخر احتياط للنص فقط — لا صور ولا مهام فيها بيانات صحية (كل المزوّدين مُحاكَون)
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const good = { ok: true, title: 'فول وعيش', items: [{ name: 'فول', portion: 'طبق', grams: 200, kcal: 220, p: 14, c: 30, f: 5 }, { name: 'عيش بلدي', portion: 'رغيف', grams: 90, kcal: 230, p: 8, c: 46, f: 1 }] };
  let R = {}, calls = [];
  const resp = (p) => { const x = R[p] || { st: 200, o: good }; if (x.st !== 200) return new Response('{}', { status: x.st });
    const t = JSON.stringify(x.o); return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200 }); };
  globalThis.fetch = async (u, o) => { u = String(u); const p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : /z\.ai/.test(u) ? 'zai' : /openrouter\.ai/.test(u) ? 'or' : /nvidia/.test(u) ? 'nv' : '?'; calls.push({ p, o }); return resp(p); };
  const AIb = { run: async () => { calls.push({ p: 'cf' }); throw new Error('cf'); } };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z', OPENROUTER_API_KEY: 'orK', NVIDIA_API_KEY: 'nvK', AI: AIb };
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.1.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };

  // 2) Gemini متاح: OpenRouter لا يُستدعى إطلاقاً
  R = {}; calls = []; let r = await call({ mode: 'text', text: 'كوب زبادي وتفاحة' });
  assert.strictEqual(r.j.prov, 'gl'); assert(!calls.some((x) => x.p === 'or'));
  ok('الترتيب: OpenRouter احتياط فقط، ولا يُستهلك ما دام المزوّد الأساسي يعمل');

  // 2ب) NVIDIA قبل OpenRouter (بعد انتهاء تبريد المشغولين يُعاد الترتيب؛ هنا نص جديد والكل مشغول عدا NVIDIA)
  R = { gl: { st: 429 }, groq: { st: 429 }, zai: { st: 429 } }; calls = [];
  r = await call({ mode: 'text', text: 'بيضتين وجبنة قريش' });
  assert(calls.some((x) => x.p === 'nv')); assert(!calls.some((x) => x.p === 'or'));
  assert.strictEqual(calls.find((x) => x.p === 'nv').o.headers.authorization, 'Bearer nvK');
  ok('NVIDIA: يُجرَّب قبل OpenRouter، والمفتاح في ترويسة الخادم فقط');

  // 1) النص: كل المزوّدين مشغولون ← OpenRouter، بقائمة نماذج احتياطية والمفتاح في الترويسة فقط
  R = { gl: { st: 429 }, groq: { st: 429 }, zai: { st: 429 }, nv: { st: 429 } }; calls = [];
  r = await call({ mode: 'text', text: 'طبق فول ورغيف عيش' });
  assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'or'); assert.deepStrictEqual(calls.map((x) => x.p).slice(-2), ['nv', 'or']);
  const last = calls[calls.length - 1], b = JSON.parse(last.o.body);
  assert.strictEqual(last.o.headers.authorization, 'Bearer orK'); assert(!/orK/.test(JSON.stringify(r.j)));
  assert.strictEqual(b.model, 'nvidia/nemotron-3-ultra-550b-a55b:free'); assert.strictEqual(b.models.length, 3); assert(b.models.every((m) => /:free$/.test(m)));
  ok('النص: عند انشغال الكل يُستعمل OpenRouter آخراً، بثلاثة نماذج مجانية والمفتاح لا يظهر في الرد');

  // 3) الصور: لا تُرسل إلى OpenRouter حتى لو فشل الجميع
  R = { gl: { st: 429 }, groq: { st: 429 }, zai: { st: 429 } }; calls = [];
  r = await call({ mode: 'photo', img: 'QUJDRA==', mime: 'image/jpeg' });
  assert(!calls.some((x) => x.p === 'or' || x.p === 'nv')); assert.notStrictEqual(r.s, 200);
  ok('الصور: لا تصل إلى OpenRouter أبداً (مزوّد نصي فقط)');

  // 4) المهام ذات البيانات الصحية أو الصور خارج سلسلته
  for (const m of ['photo', 'label', 'store', 'plan', 'tplan', 'meds']) assert(!W.AI_ORD[m].includes('or') && !W.AI_ORD[m].includes('nv'), m);
  assert.strictEqual(W.AI_PV.nv.txt, 1);
  for (const m of ['text', 'meal', 'recipe', 'supp', 'herb']) assert.deepStrictEqual(W.AI_ORD[m].slice(-2), ['nv', 'or'], m);
  assert.strictEqual(W.AI_PV.or.txt, 1);
  ok('السلاسل: OpenRouter آخر احتياط في النص والوجبات والوصفات والمكملات والأعشاب فقط، وخارج الصور والخطط والأدوية');

  console.log('\n' + n + ' اختبارات ناجحة');
})().catch((e) => { console.error('✘', e); process.exit(1); });
