// 2.54 «اكتب موضوعك» في المحطة: وضع social — مزوّدون مُحاكَون (لا تُستهلك أي حصة)
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let out = null, calls = [];
  globalThis.fetch = async (u, o) => { u = String(u); const p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : '?'; calls.push({ p, o }); const t = JSON.stringify(out);
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q' };
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.3.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1, mode: 'social' }, obj)) }), env); return { s: r.status, j: await r.json() }; };
  const fields = [{ id: 'p0_a', role: 'العنوان', max: 30, lines: 2, old: 'جهّز فطار بكرة من الليلة' }, { id: 'p0_b', role: 'خطوة ١', max: 24, lines: 1, old: 'انقع الشوفان' }, { id: 'p0_c', role: 'خطوة ٢', max: 24, lines: 1, old: 'اغسل الفاكهة' }, { id: 'p0_d', role: 'خطوة ٣', max: 24, lines: 1, old: 'املا زجاجة المية' }];
  // 1) الخانات المطلوبة بس، والطول الأقصى، وحذف الممنوع
  out = { ok: true, fields: { p0_a: 'سناكس المذاكرة اللي بتشبّعك بجد ومن غير لخبطة', p0_b: 'بتوفر ٣٠٠ سعر حراري', p0_c: 'زبادي وفاكهة في علبة', p0_d: 'خسرت 5 كيلو في أسبوع', p0_x: 'خانة مش مطلوبة' } };
  calls = []; let r = await call({ topic: 'سناكس المذاكرة', tone: 'warm', fields, keep: ['١٠ دقايق قبل النوم'], facts: [], client: 'سلوى', phone: '0501234567' });
  assert.strictEqual(r.s, 200); assert.deepStrictEqual(Object.keys(r.j.fields).sort(), ['p0_a', 'p0_b', 'p0_c', 'p0_d']); assert(r.j.fields.p0_a.length <= 30); assert.strictEqual(r.j.fields.p0_b, ''); assert.strictEqual(r.j.fields.p0_c, 'زبادي وفاكهة في علبة'); assert.strictEqual(r.j.fields.p0_d, '');
  ok('الرد: الخانات المطلوبة بس، بالطول الأقصى، والنص اللي فيه سعرات أو نتائج نزول وزن بيتشال');
  const sent = calls[0].o.body; assert(!/سلوى|0501234567/.test(sent)); assert(/سناكس المذاكرة/.test(sent) && /p0_a/.test(sent)); ok('ما يُرسل للمزوّد: الموضوع والنبرة والخانات والحقائق بس (بلا اسم ولا جوال)');
  // 2) رقم مش في الموضوع أو الحقائق بيتشال، ورقم من الحقائق مسموح
  out = { ok: true, fields: { p0_a: 'اشرب ٨ كوبايات مية', p0_b: 'نام ٧ ساعات', p0_c: 'تمشى شوية', p0_d: 'كل فاكهة' } };
  r = await call({ topic: 'عادات بسيطة', fields, facts: ['٨ كوبايات مية في اليوم'] }); assert.strictEqual(r.j.fields.p0_a, 'اشرب ٨ كوبايات مية'); assert.strictEqual(r.j.fields.p0_b, '');
  ok('أي رقم مش موجود في الموضوع أو الحقائق اللي اختارها الأخصائي بيتشال');
  // 3) رد إنجليزي يرفضه الحارس، وطلب فاضي يترفض من غير استدعاء، وخارج المعاينة لازم توقيع
  out = { ok: true, fields: { p0_a: 'Healthy snacks', p0_b: 'Oats', p0_c: 'Fruit', p0_d: 'Water' } }; calls = []; r = await call({ topic: 'سناكس', fields }); assert(calls.length >= 2, 'الحارس ماجرّبش مزوّد تاني');
  calls = []; r = await call({ topic: '', fields }); assert.strictEqual(r.s, 400); assert.strictEqual(calls.length, 0);
  r = await call({ topic: 'سناكس', fields: [{ id: 'bad id!', max: 20 }] }); assert.strictEqual(r.s, 400);
  const r4 = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'social', topic: 'سناكس', fields }) }), env); assert.strictEqual(r4.status, 401);
  ok('رد مش عربي بيتجرّب بعده مزوّد تاني، وطلب من غير موضوع أو خانات بيترفض من غير استدعاء، ومن غير توقيع (خارج المعاينة) مرفوض');
  // 4) «اقتراح تاني» (alt) طلب مختلف مش من الذاكرة المؤقتة
  out = { ok: true, fields: { p0_a: 'عنوان أول', p0_b: 'خطوة', p0_c: 'خطوة', p0_d: 'خطوة' } }; const a = await call({ topic: 'فطار سريع', fields, alt: 1 }); out.fields.p0_a = 'عنوان تاني'; const b = await call({ topic: 'فطار سريع', fields, alt: 2 });
  assert.strictEqual(a.j.fields.p0_a, 'عنوان أول'); assert.strictEqual(b.j.fields.p0_a, 'عنوان تاني'); assert(!b.j.cached); ok('«اقتراح تاني» بيبعت طلب جديد مش من الذاكرة المؤقتة');
  // 5) Claude (Anthropic) أولاً لو مفتاحه موجود، والرفض أو العطل ينقل للمزوّد التالي، ومن غير المفتاح ما يتطلبش
  const f0 = globalThis.fetch; let ant = { status: 200, stop: 'end_turn' };
  globalThis.fetch = async (u, o) => { if (/api\.anthropic\.com/.test(String(u))) { calls.push({ p: 'cl', o, u: String(u) }); return new Response(JSON.stringify({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(out) }], stop_reason: ant.stop }), { status: ant.status, headers: { 'content-type': 'application/json' } }); } return f0(u, o); };
  env.ANTHROPIC_API_KEY = 'k'; out = { ok: true, fields: { p0_a: 'عنوان من كلود', p0_b: 'خطوة', p0_c: 'خطوة', p0_d: 'خطوة' } };
  calls = []; r = await call({ topic: 'سناكس كلود', fields }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.prov, 'cl'); assert.strictEqual(r.j.fields.p0_a, 'عنوان من كلود'); assert.strictEqual(calls[0].p, 'cl');
  const h = calls[0].o.headers, bd = JSON.parse(calls[0].o.body); assert.strictEqual(h['x-api-key'], 'k'); assert(h['anthropic-version']); assert.strictEqual(bd.model, 'claude-opus-5-5'); assert(bd.system && /p0_a/.test(bd.messages[0].content)); assert(!/سلوى/.test(calls[0].o.body));
  ok('Claude هو الأول لما يكون مفتاحه موجود، والمفتاح بيتبعت في الهيدر من المحطة بس');
  ant = { status: 200, stop: 'refusal' }; calls = []; r = await call({ topic: 'سناكس رفض', fields }); assert.strictEqual(r.s, 200); assert.notStrictEqual(r.j.prov, 'cl'); assert.strictEqual(calls[0].p, 'cl');
  ant = { status: 529, stop: 'end_turn' }; calls = []; r = await call({ topic: 'سناكس زحمة', fields }); assert.strictEqual(r.s, 200); assert.notStrictEqual(r.j.prov, 'cl');
  delete env.ANTHROPIC_API_KEY; ant = { status: 200, stop: 'end_turn' }; calls = []; r = await call({ topic: 'سناكس بلا مفتاح', fields }); assert(!calls.some((c) => c.p === 'cl')); assert.strictEqual(r.s, 200);
  globalThis.fetch = f0; ok('رفض Claude أو زحمته بينقل لـ Gemini، ومن غير ANTHROPIC_API_KEY ما بيتطلبش أصلاً');
  console.log('\nنجح', n, 'اختبارات «اكتب موضوعك» في المحطة');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
