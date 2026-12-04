// 1.98 (المحطة 1.42) المدى المرجعي لقياس جديد: /v1/labs/ref — LOINC + MedlinePlus + Groq ثم GLM (لا جيميناي)، أرقام بحدود معقولة، وذاكرة — كلها مُحاكاة
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let calls = [], AIO = null, groqDown = false;
  const REF = { ok: true, ar: 'فيتامين ب12', en: 'Vitamin B12', unit: 'بيكوغرام/مل', lo: 200, hi: 900, loF: null, hiF: null, ref: '200–900 بيكوغرام/مل', why: 'نقصه شائع مع الميتفورمين والنظام النباتي', conf: 'high' };
  globalThis.fetch = async (u, o) => { u = String(u);
    if (/clinicaltables/.test(u)) { calls.push({ p: 'loinc', u }); return new Response(JSON.stringify([1, ['2132-9'], null, [['2132-9', 'Cobalamin (Vitamin B12) [Mass/volume] in Serum or Plasma']]]), { status: 200 }); }
    if (/connect\.medlineplus/.test(u)) { calls.push({ p: 'mlp', u }); return new Response(JSON.stringify({ feed: { entry: [{ link: [{ href: 'https://medlineplus.gov/lab-tests/vitamin-b-test/' }] }] } }), { status: 200 }); }
    const p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : 'zai', b = String(o && o.body || ''); calls.push({ p, b });
    if (p === 'groq' && groqDown) return new Response('down', { status: 503 });
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: JSON.stringify(AIO || REF) }] } }] } : { choices: [{ message: { content: JSON.stringify(AIO || REF) } }] }), { status: 200 }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z' };
  let ipn = 0; const call = async (obj, demo = 1) => { const r = await W.default.fetch(new Request('https://relay.example/v1/labs/ref', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.6.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign(demo ? { demo: 1 } : {}, obj)) }), env); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  let r = await call({ q: 'Vitamin B12' }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.ok, true); assert.strictEqual(r.j.pv, 'groq'); assert(!calls.some((c) => c.p === 'gl'), 'لا جيميناي');
  assert.deepStrictEqual([r.j.lo, r.j.hi, r.j.unit, r.j.loinc, r.j.src], [200, 900, 'بيكوغرام/مل', '2132-9', 'loinc']); assert(/^https:\/\/medlineplus\.gov\//.test(r.j.link)); assert(/Cobalamin/.test(calls.find((c) => c.p === 'groq').b), 'الاسم الرسمي من LOINC يصل للنموذج');
  ok('قياس جديد: الاسم الرسمي ورمز LOINC ورابط MedlinePlus، والمدى من Groq (بلا جيميناي)');
  calls = []; r = await call({ q: 'vitamin b12' }); assert.strictEqual(r.j.cached, 1); assert.strictEqual(calls.length, 0); ok('الذاكرة: القياس نفسه لا يُجلب مرتين');
  groqDown = true; calls = []; r = await call({ q: 'فيتامين د' }); assert.strictEqual(r.j.pv, 'zai'); assert(calls.some((c) => c.p === 'loinc')); groqDown = false; ok('تعطّل Groq ← GLM، والاسم العربي يُبحث في LOINC بالاسم الإنجليزي الذي يعيده النموذج');
  AIO = Object.assign({}, REF, { lo: 900, hi: 200, hiF: 'abc', ar: 'Vitamin' }); r = await call({ q: 'zinc test' }); assert(!r.j.ok, 'اسم غير عربي يُرفض'); AIO = Object.assign({}, REF, { ar: 'زنك', lo: 900, hi: 200 }); r = await call({ q: 'zinc serum' }); assert.deepStrictEqual([r.j.lo, r.j.hi, r.j.conf], [null, null, 'low']); AIO = null;
  ok('الحارس: الاسم بالعربية، والمدى المقلوب يُحذف ويُعلَّم «ثقة منخفضة» (الأخصائي يكتبه بنفسه)');
  assert.strictEqual((await call({ q: 'x' })).s, 400); assert.strictEqual((await call({ q: 'Vitamin B12' }, 0)).s, 401); ok('اسم فارغ يُرفض، وبلا توقيع أخصائي 401');
  console.log('\nنجح', n, 'اختبارات المدى المرجعي في المحطة 1.98');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
