// 2.06 (المحطة 1.45) مخطِّط التمرين الذكي في المحطة: وضع tplan — معرفات من مرشّحي الخانة نفسها فقط، ومُجهّل تماماً (مزوّدون مُحاكَون)
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const good = { ok: true, days: [{ d: 6, name: 'الجسم كاملاً', picks: [{ key: 'a', id: 'wger:1', why: 'حركة مركبة أساسية للأرجل' }, { key: 'b', id: 'wger:1', why: 'نقل معرف من خانة أخرى' }, { key: 'c', id: 'wger:999', why: 'معرف مخترع' }, { key: 'a', id: 'wger:2', why: 'مفتاح مكرر' }] }, { d: 3, name: 'يوم غير مطلوب', picks: [{ key: 'a', id: 'wger:1', why: 'x' }] }] };
  let R = {}, calls = [];
  globalThis.fetch = async (u, o) => { u = String(u); const b = o && o.body ? JSON.parse(o.body) : {}, p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : 'zai'; calls.push({ p, b });
    const x = R[p] || { st: 200, o: good }; if (x.st !== 200) return new Response('{}', { status: x.st }); const t = JSON.stringify(x.o);
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200 }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', ZAI_API_KEY: 'z' };
  const REQ = { mode: 'tplan', prof: { goal: 'fit', lvl: 'beg', place: 'home', eqp: ['dumbbells', 'rocket'], age: 61, cond: 'ضغط مرتفع' }, name: 'سلوى', phone: '0501234567',
    days: [{ d: 6, slots: [{ key: 'a', g: 'quads', opts: [{ id: 'wger:1', n: 'Squat', l: 'beg' }, { id: 'wger:2', n: 'Lunge', l: 'int' }] }, { key: 'b', g: 'chest', opts: [{ id: 'wger:3', n: 'Push-Up', l: 'beg' }, { id: 'http://evil', n: 'x' }] }, { key: 'c', g: 'back', opts: [{ id: 'wger:4', n: 'Row', l: 'beg' }] }] }] };
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };
  calls = []; let r = await call(REQ); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'gl');
  assert.deepStrictEqual(r.j.days, [{ d: 6, name: 'الجسم كاملاً', picks: [{ key: 'a', id: 'wger:1', why: 'حركة مركبة أساسية للأرجل' }] }]); ok('الرد: معرّف من مرشّحي الخانة نفسها فقط؛ المخترع والمنقول من خانة أخرى والمكرر واليوم غير المطلوب تُحذف');
  const sent = JSON.stringify(calls[0].b); assert(!/سلوى|0501234567|ضغط مرتفع|61|rocket|evil/.test(sent) && /wger:3/.test(sent) && /dumbbells/.test(sent)); ok('المُرسل مُجهّل: الهدف والمستوى والمكان والمعدات والمرشحون فقط (بلا اسم ولا جوال ولا عمر ولا حالة صحية، ولا معرفات غير wger)');
  R = { gl: { st: 200, o: { ok: true, days: [{ d: 6, name: 'Full body', picks: [{ key: 'a', id: 'wger:1', why: 'Compound leg movement' }] }] } } }; calls = []; r = await call(Object.assign({}, REQ, { prof: { goal: 'gain', lvl: 'beg', place: 'home' } }));
  assert.strictEqual(r.j.prov, 'groq'); ok('سبب غير عربي يرفضه الحارس فيُجرَّب المزوّد التالي'); R = {};
  R = { gl: { st: 200, o: { ok: true, days: [{ d: 6, name: 'x', picks: [{ key: 'a', id: 'wger:777', why: 'مخترع' }] }] } }, groq: { st: 429 }, zai: { st: 429 } }; r = await call(Object.assign({}, REQ, { prof: { goal: 'str', lvl: 'beg', place: 'home' } }));
  assert.ok(!r.j.days || !r.j.days.some((d) => d.picks.length)); ok('كل الاختيارات مخترعة: لا يُعاد أي تمرين (يُكمل «زنها Pro» بالقواعد)'); R = {};
  r = await call({ mode: 'tplan', days: [] }); assert.strictEqual(r.s, 400);
  const r6 = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(REQ) }), env); assert.strictEqual(r6.status, 401); ok('بلا خانات: رفض؛ وبلا توقيع أخصائي (خارج المعاينة): مرفوض');
  console.log('\nنجح', n, 'اختبارات مخطِّط التمرين في المحطة 1.45');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
