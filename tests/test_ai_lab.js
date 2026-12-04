// 2.07 (المحطة 1.48) قراءة الفحوص: وضع lab — نص مُجهّل فقط، طبقات نماذج (Groq ثم Workers AI)، بلا ذاكرة نتائج، ومفاتيح الملف الطبي فقط (مزوّدون مُحاكَون)
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const good = { ok: true, date: '2026-11-12', items: [{ key: 'ldl', name: 'LDL Cholesterol', value: '156', unit: 'mg/dL', ref: '< 130' }, { key: 'hba1c', name: 'HbAlc', value: '6.l', unit: '%', ref: '4.0-5.6' },
    { key: 'ldl', name: 'LDL (repeat)', value: '150', unit: 'mg/dL', ref: '' }, { key: 'rocket', name: 'Platelets', value: '250', unit: '10^3/uL', ref: '150-450' }, { key: '', name: 'Comment', value: 'see note', unit: '', ref: '' }, { key: 'constructor', name: 'X', value: '5', unit: '', ref: '' }] };
  let R = {}, calls = [];
  globalThis.fetch = async (u, o) => { u = String(u); const b = o && o.body ? JSON.parse(o.body) : {}, p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq:' + b.model : /openrouter/.test(u) ? 'or' : /nvidia/.test(u) ? 'nv' : 'zai'; calls.push({ p, b });
    const x = R[p] || R['*'] || { st: 200, o: good }; if (x.st !== 200) return new Response('{}', { status: x.st }); return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(x.o) } }] }), { status: 200 }); };
  const cfCalls = []; const AIb = { run: async (m, inp) => { cfCalls.push(m); const x = R['cf:' + m] || R['*'] || { st: 200, o: good }; if (x.st === 404) throw new Error('5007: No such model ' + m); if (x.st !== 200) throw new Error('busy'); return { choices: [{ message: { content: JSON.stringify(x.o) } }] }; } };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z', OPENROUTER_API_KEY: 'o', NVIDIA_API_KEY: 'n', AI: AIb };
  const TXT = 'ALPHA LABS\nPatient Name: Mohamed Ahmed Ali Age: 42Y\nPatient ID: 23051987 Ref. By: Dr. Hassan\nTel: 01012345678\nmail x.y@lab.com\nLDL Cholesterol 156 mg/dL < 130\nHbAlc 6.l % 4.0-5.6\nLDL repeat 150 mg/dL\nPlatelets 250 10^3/uL\nCK 5 U/L\nComment see note 1\nReport Date: 12/11/2026\nالاسم: سلوى محمد';
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.6.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };

  // 1) الطبقة الأولى Groq gpt-oss-120b، والرد منقّى
  calls = []; let r = await call({ mode: 'lab', text: TXT }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'goss'); assert.strictEqual(calls[0].p, 'groq:openai/gpt-oss-120b');
  assert.deepStrictEqual(r.j.items.map((x) => [x.key, x.value]), [['ldl', 156], ['hba1c', 6.1], ['', 150], ['', 250], ['', 5]]); assert.strictEqual(r.j.date, '2026-11-12');
  ok('الرد: مفاتيح الملف الطبي فقط (المجهول والمكرر يُفرّغ)، والقيمة رقم، والسطر بلا رقم يُحذف');
  // 2) المُرسل للمزوّد: بلا اسم ولا هوية ولا هاتف ولا بريد ولا صورة
  const sent = JSON.stringify(calls[0].b); assert(!/Mohamed|23051987|01012345678|x\.y@lab|Hassan|سلوى/.test(sent), 'تسرّب بيانات شخصية'); assert(/LDL Cholesterol 156/.test(sent)); assert(!/image_url/.test(sent));
  ok('التجهيل في المحطة (دفاع ثانٍ): الاسم والهوية والهاتف والبريد والطبيب لا تصل المزوّد، والنتائج تصل');
  // 3) لا ذاكرة نتائج: نفس النص يستدعي المزوّد مرة أخرى
  calls = []; r = await call({ mode: 'lab', text: TXT }); assert(!r.j.cached); assert(calls.length >= 1); ok('لا تُخزَّن نتائج الفحوص في المحطة (بلا ذاكرة مؤقتة)');
  // 4) الطبقات: Groq كله مشغول ← Workers AI؛ ونموذج غير موجود يُبرَّد ويُتجاوز
  R = { 'groq:openai/gpt-oss-120b': { st: 429 }, 'groq:qwen/qwen3.8-27b': { st: 429 }, 'groq:openai/gpt-oss-20b': { st: 404 }, 'groq:llama-3.3-70b-versatile': { st: 429 }, 'cf:@cf/meta/llama-4-scout-17b-16e-instruct': { st: 500 } };
  calls = []; cfCalls.length = 0; r = await call({ mode: 'lab', text: TXT }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'cfl3');
  assert.deepStrictEqual(calls.map((x) => x.p), ['groq:openai/gpt-oss-120b', 'groq:qwen/qwen3.8-27b', 'groq:openai/gpt-oss-20b', 'groq:llama-3.3-70b-versatile']); assert.deepStrictEqual(cfCalls, ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast']);
  ok('الطبقات: أربعة نماذج Groq (حد مستقل لكل نموذج) ثم نماذج Workers AI في الحساب');
  // 5) خارج سلسلة الفحوص: Gemini المجاني وZ.ai وNVIDIA وOpenRouter (قد يستعملون المدخلات)
  assert(!['gl', 'gf', 'zai', 'nv', 'or'].some((p) => W.AI_ORD.lab.includes(p))); assert(!calls.concat(cfCalls).some((x) => /^(gl|zai|nv|or)$/.test(x.p || '')));
  ok('لا يصل نص فحص إلى Gemini المجاني ولا Z.ai ولا NVIDIA ولا OpenRouter');
  // 6) بلا أرقام: رفض؛ وبلا توقيع أخصائي (خارج المعاينة): مرفوض
  R = {}; r = await call({ mode: 'lab', text: 'Patient Name: x' }); assert.strictEqual(r.s, 400);
  const r6 = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'lab', text: TXT }) }), env); assert.strictEqual(r6.status, 401);
  ok('نص بلا أرقام: رفض؛ وبلا توقيع أخصائي: مرفوض');
  // 7) labScrub وحده
  const sc = W.labScrub('Pt. Name : Ali\nNational ID 29801011234567\nGlucose 99 mg/dL\nالرقم القومي ٢٩٨\nMobile +20 101 234 5678\nSigned: Dr. Hassan Lab Director\nDr Samy');
  assert.strictEqual(sc, 'Glucose 99 mg/dL');
  const sc2 = W.labScrub('Ahmed Ali   Age: 45Y\nالمريض: سلوى 45 سنة\nالسيد محمود 3\nرقم الملف 4521\nReport Date: 12/11/2026 Ahmed\nTSH 2.31 uIU/mL'); assert.strictEqual(sc2, 'Date: 12/11/2026\nTSH 2.31 uIU/mL', sc2);
  const rk = await call({ mode: 'lab', text: TXT }); assert(rk.j.items.every((x) => x.key !== 'constructor'));
  R = { '*': { st: 200, o: { ok: true, date: '2026-05-12', items: [{ key: 'tsh', name: 'TSH', value: '2.31', unit: 'uIU/mL' }, { key: 'hb', name: 'HGB', value: '15.6', unit: 'g/dL' }] } } };
  const rh = await call({ mode: 'lab', text: 'TSH 2.31 uIU/mL\nCollect Date 14-05-2022 09:18' }); assert.deepStrictEqual(rh.j.items.map((x) => x.key), ['tsh'], 'قيمة غير موجودة في النص'); assert.strictEqual(rh.j.date, '2022-05-14'); R = {};
  ok('لا أرقام ولا تاريخ مخترع: القيمة يجب أن تكون في النص المُرسل، والتاريخ من النص نفسه (14-05-2022 ← 2022-05-14)');
  // 9) صورة جوال: قصاصة الجدول لطبقات الرؤية فقط (Groq ثم Workers AI)، والقيم من الصورة (لا تُشترط في النص)، والنص وحده لبقية الطبقات
  R = { '*': { st: 200, o: { ok: true, items: [{ key: 'hb', name: 'HGB', value: '15.6', unit: 'g/dL' }] } } }; calls = []; cfCalls.length = 0;
  let rv = await call({ mode: 'lab', text: 'HGH wil 13.0 - 17.0 g/dL', img: 'QUJDRA==', mime: 'image/jpeg' }); assert.strictEqual(rv.s, 200); assert.strictEqual(rv.j.vis, 1); assert.deepStrictEqual(rv.j.items.map((x) => [x.key, x.value]), [['hb', 15.6]]);
  assert(['groq', 'cf'].includes(rv.j.prov), rv.j.prov); assert(calls.every((x) => !/image_url/.test(JSON.stringify(x.b)) || x.p === 'groq:qwen/qwen3.8-27b'));
  R = { '*': { st: 200, o: { ok: true, items: [{ key: 'hb', name: 'HGB', value: '15.6', unit: 'g/dL' }] } }, 'groq:qwen/qwen3.8-27b': { st: 429 }, 'cf:@cf/meta/llama-4-scout-17b-16e-instruct': { st: 500 } }; calls = [];
  rv = await call({ mode: 'lab', text: 'HGB 15.6 g/dL', img: 'QUJDRA==', mime: 'image/jpeg' }); assert.strictEqual(rv.s, 200); assert(!rv.j.vis); assert(calls.filter((x) => /image_url/.test(JSON.stringify(x.b))).every((x) => x.p === 'groq:qwen/qwen3.8-27b'), 'صورة لطبقة نصية');
  R = {}; ok('صورة الجوال: قصاصة الجدول لطبقات الرؤية فقط (Groq ثم Workers AI)، وإن انشغلت فالنص وحده لبقية الطبقات بلا صورة');
  ok('labScrub: قائمة سماح (رقم مع وحدة أو اسم تحليل)، والتاريخ وحده، ومفتاح constructor يُرفض');
  console.log('\nنجح', n, 'اختبارات قراءة الفحوص في المحطة 1.48');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
