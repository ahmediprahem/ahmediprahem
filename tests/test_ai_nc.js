// 2.60 Nutrition Coffee في المحطة: أوضاع nc* — مزوّدون مُحاكَون (لا تُستهلك أي حصة)
'use strict';
const assert = require('assert'), path = require('path'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let out = null, calls = [];
  globalThis.fetch = async (u, o) => { u = String(u); const p = /generativelanguage/.test(u) ? 'gl' : /groq/.test(u) ? 'groq' : '?'; calls.push({ p, o }); const t = JSON.stringify(out);
    return new Response(JSON.stringify(p === 'gl' ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q' };
  let ipn = 0; const call = async (obj) => { const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.4.0.' + (ipn++ % 200) }, body: JSON.stringify(Object.assign({ demo: 1 }, obj)) }), env); return { s: r.status, j: await r.json() }; };
  const text = 'ينظم الإنسولين مستوى السكر في الدم بعد الوجبات. يفرز البنكرياس الإنسولين عندما يرتفع الجلوكوز، فتسحب العضلات والكبد السكر من الدم وتخزنه في صورة جلايكوجين.';
  // 1) اسأل الصفحة: الاقتباس لازم يكون حرفياً من النص، وإلا يتشال والثقة تبقى منخفضة
  out = { ok: true, answer: 'البنكرياس يفرز الإنسولين لما الجلوكوز يرتفع.', inText: true, quote: 'يفرز البنكرياس الإنسولين عندما يرتفع الجلوكوز', beyond: '', conf: 'hi' };
  let r = await call({ mode: 'ncask', book: 'كتاب', p: 12, text, q: 'ينظم الإنسولين', question: 'مين بيفرز الإنسولين؟' }); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); assert.strictEqual(r.j.quote, out.quote); assert.strictEqual(r.j.inText, true); assert.strictEqual(r.j.p, 12);
  out.quote = 'جملة مش موجودة في الكتاب خالص'; out.question = 'x'; r = await call({ mode: 'ncask', p: 12, text, question: 'سؤال تاني مختلف؟' }); assert.strictEqual(r.j.quote, ''); assert.strictEqual(r.j.inText, false); assert.strictEqual(r.j.conf, 'lo');
  ok('«اسأل الصفحة»: الاقتباس مقبول بس لو موجود حرفياً في نص الصفحة، وإلا يتشال والإجابة تتعلّم إنها مش من النص');
  // 2) المراجع المخترعة تتشال
  out = { ok: true, explain: 'الإنسولين هرمون يخزن السكر. وجدت دراسة Smith et al. سنة 2019 أن التأثير أقوى. والعضلات تسحب السكر.', points: ['نقطة (Jones, 2021)', 'العضلات والكبد يخزنوا الجلايكوجين'], terms: [{ t: 'جلايكوجين', d: 'مخزون السكر' }], example: 'بعد طبق كشري', limits: '' };
  r = await call({ mode: 'ncexp', p: 3, text, level: 'beg' }); assert(!/Smith|2019/.test(r.j.explain), r.j.explain); assert(/العضلات/.test(r.j.explain)); assert.deepStrictEqual(r.j.points, ['العضلات والكبد يخزنوا الجلايكوجين']); assert.strictEqual(r.j.level, 'beg');
  ok('«اشرح علمياً»: أي جملة فيها مرجع أو سنة أو DOI مش موجود في النص بتتشال، والمستوى بيرجع');
  // 3) المخطط: روابط لعقد موجودة بس
  out = { ok: true, title: 'تنظيم سكر الدم', layout: 'flow', nodes: [{ id: '1', label: 'وجبة', kind: 'start' }, { id: '2', label: 'ارتفاع الجلوكوز', kind: 'step' }, { id: '3', label: 'إفراز الإنسولين', kind: 'key' }, { id: '3', label: 'مكرر', kind: 'step' }], edges: [{ from: '1', to: '2', label: '' }, { from: '2', to: '3' }, { from: '3', to: '9' }, { from: '2', to: '2' }], note: '' };
  r = await call({ mode: 'ncboard', ask: 'ارسم لي مسار تنظيم سكر الدم', text }); assert.strictEqual(r.j.nodes.length, 3); assert.strictEqual(r.j.edges.length, 2); assert.strictEqual(r.j.layout, 'flow');
  ok('«ارسم على السبورة»: عقد بلا تكرار، وروابط لعقد موجودة بس (بلا حلقات على نفسها)');
  // 4) المناظرة والأسئلة والملاحظات
  out = { ok: true, claim: 'الفطار ضروري', pro: [{ p: 'النص يقول إن الإنسولين ينظم السكر بعد الوجبات', basis: 'text', str: 'hi' }], con: [{ p: 'الصيام المتقطع آمن لكثيرين', basis: 'xx', str: 'zz' }], settle: 'تجارب مقارنة', note: '' };
  r = await call({ mode: 'ncdeb', text, claim: 'الفطار ضروري' }); assert.strictEqual(r.j.con[0].basis, 'general'); assert.strictEqual(r.j.con[0].str, 'md'); assert(!('winner' in r.j));
  out = { ok: true, qs: [{ q: 'إيه دور الكبد؟', type: 'recall', why: 'يثبت الفهم' }, { q: 'سؤال', type: 'غلط', why: '' }] }; r = await call({ mode: 'ncq', text }); assert.strictEqual(r.j.qs[1].type, 'apply');
  out = { ok: true, summary: ['اتكلمنا عن الإنسولين'], decisions: [], questions: ['هل الصيام مناسب للحوامل؟'], todo: ['نقرا الفصل ٤'] }; r = await call({ mode: 'ncnotes', topic: 'الإنسولين', tr: 'أحمد: النهارده هنقرا عن الإنسولين وإزاي بينظم السكر', hl: ['ينظم الإنسولين'] }); assert.strictEqual(r.j.todo[0], 'نقرا الفصل ٤');
  ok('المناظرة محايدة (أساس الحجة نص أو معرفة عامة، وقوة الدليل)، والأسئلة بأنواعها، والملاحظات من التفريغ');
  // 5) الطلبات الفاضية بتترفض من غير استدعاء، وخارج المعاينة لازم توقيع أخصائي، والمصفوفة نفس مصفوفة النص القصير
  calls = []; r = await call({ mode: 'ncask', text, question: '' }); assert.strictEqual(r.s, 400); r = await call({ mode: 'ncexp', text: 'قصير' }); assert.strictEqual(r.s, 400); r = await call({ mode: 'ncnotes', tr: 'ا' }); assert.strictEqual(r.s, 400); assert.strictEqual(calls.length, 0);
  const r4 = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'ncask', text, question: 'سؤال؟' }) }), env); assert.strictEqual(r4.status, 401);
  ['ncask', 'ncexp', 'ncq', 'ncdeb', 'ncboard', 'ncnotes'].forEach((m) => assert.deepStrictEqual(W.AI_ORD[m], W.AI_ORD.social));
  ok('الطلب الفاضي بيترفض من غير استدعاء، ومن غير توقيع مرفوض، والمصفوفة = مصفوفة النص العربي القصير');
  // 6) رد إنجليزي يرفضه الحارس ويتجرّب مزوّد تاني
  out = { ok: true, answer: 'Insulin is made by the pancreas.', inText: false, quote: '', beyond: '', conf: 'lo' }; calls = []; r = await call({ mode: 'ncask', text, question: 'بالإنجليزي؟' }); assert(calls.length >= 2);
  ok('رد مش عربي بيتجرّب بعده مزوّد تاني');
  console.log('\nنجح', n, 'اختبارات مساعد Nutrition Coffee في المحطة');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
