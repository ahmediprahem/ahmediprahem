// 2.83 (المحطة 1.71) «التفريغ الذكي»: لغة التفريغ (تلقائي/مخلوط/عربي/إنجليزي)، ووضع ncsumc وncsum وnctrx — مزوّدون مُحاكَون (لا تُستهلك أي حصة)
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const wav = (sec) => { const N = sec * 16000, b = Buffer.alloc(44 + N * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40); for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 8000), 44 + i * 2); return b.toString('base64'); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let cfLang = 'english', calls = [], llm = {};
  const AI = { run: async (m, inp) => { calls.push({ p: 'cf', inp }); return { text: 'insulin resistance', transcription_info: { language: cfLang }, segments: [{ start: 0.2, end: 3, text: 'insulin resistance' }] }; } };
  let gst = 200, gtxt = '';
  globalThis.fetch = async (u, o) => { u = String(u); calls.push({ p: /groq/.test(u) ? 'groq' : 'llm', u, o }); const t = JSON.stringify(llm); if (gst !== 200 && /generativelanguage/.test(u)) return new Response(gtxt || '{}', { status: gst });
    return new Response(JSON.stringify(/generativelanguage/.test(u) ? { candidates: [{ content: { parts: [{ text: t }] } }] } : { choices: [{ message: { content: t } }] }), { status: 200 }); };
  const env = { DB: d1(), REG_KEY: 'k', GROQ_API_KEY: 'q', GEMINI_API_KEY: 'g', AI_ROUTE: '1', AI }, base = 'https://relay.example';
  const call = async (ident, p, obj) => { const body = JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, 'POST', p, body);
    const r = await W.default.fetch(new Request(base + p, { method: 'POST', headers: h, body }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
  const dr = await HXC.genIdentity(); assert.strictEqual((await call(dr, '/v1/register', { sigPub: dr.sigPub, encPub: dr.encPub, name: 'د. تجربة', regKey: 'k' })).s, 200);

  // 1) اللغة: عربي/إنجليزي بتتفرض، وتلقائي/مخلوط مابتفرضش (Whisper يكتشف ومايترجمش)، والمكتشفة بترجع
  assert.strictEqual(W.trLang('english'), 'en'); assert.strictEqual(W.trLang('Arabic'), 'ar'); assert.strictEqual(W.trLang('fr'), '');
  calls = []; let r = await call(dr, '/v1/ai/nctr', { wav: wav(5), lang: 'en' }); assert.strictEqual(r.s, 200); assert.strictEqual(calls[0].inp.language, 'en'); assert.strictEqual(r.j.lang, 'en'); assert.strictEqual(r.j.want, 'en');
  calls = []; r = await call(dr, '/v1/ai/nctr', { wav: wav(5), lang: 'mix' }); assert.strictEqual(calls[0].inp.language, undefined); assert.strictEqual(calls[0].inp.initial_prompt, W.TR.hintMix); assert.strictEqual(r.j.lang, 'en');
  calls = []; cfLang = 'arabic'; r = await call(dr, '/v1/ai/nctr', { wav: wav(5), lang: 'auto', hint: 'HbA1c, LDL' }); assert.strictEqual(calls[0].inp.language, undefined); assert.strictEqual(calls[0].inp.initial_prompt, 'HbA1c, LDL'); assert.strictEqual(r.j.lang, 'ar');
  calls = []; r = await call(dr, '/v1/ai/nctr', { wav: wav(5) }); assert.strictEqual(calls[0].inp.language, 'ar'); assert.strictEqual(r.j.want, 'ar');
  ok('لغة التفريغ: عربي/English بتتفرض، وتلقائي/مخلوط من غير لغة (والتلميح المخلوط أو تلميح الأخصائي)، واللغة المكتشفة بترجع، والقديم من غير lang = عربي');

  // 2) ncsumc: رقم ما اتقالش يتشال، ومرجع مش في الجزء يتشال، ووقت بره الجزء = -1، ومصطلح إنجليزي مش في النص يتشال
  const TR = Array.from({ length: 12 }, (_, i) => '[0' + Math.floor((60 + i * 10) / 60) + ':' + String((60 + i * 10) % 60).padStart(2, '0') + '] ' + (i === 2 ? 'the target HbA1c is below 7 percent according to ADA Standards of Care' : 'المحاضر بيتكلم عن مقاومة الإنسولين insulin resistance والأكل')).join('\n');
  llm = { lang: 'mix', lecturer: 'Dr. Unknown Person', pts: [{ t: 80, x: 'الهدف للسكر التراكمي أقل من 7٪.' }, { t: 80, x: 'الجرعة 3 جرام يومياً.' }, { t: 5000, x: 'نقطة بوقت غلط.' }], terms: [{ en: 'insulin resistance', ar: 'مقاومة الإنسولين', t: 70 }, { en: 'Ketosis', ar: 'الكيتوزية', t: 70 }], nums: [{ n: '7%', what: 'هدف HbA1c', t: 80 }, { n: '9%', what: 'ما اتقالش', t: 80 }], recs: [], warns: [], refs: [{ ref: 'ADA Standards of Care', t: 80 }, { ref: 'Smith et al. 2019 Lancet', t: 80 }] };
  r = await call(dr, '/v1/ai/food', { mode: 'ncsumc', title: 'السكري', tr: TR, n: 1, of: 1, t0: 60, t1: 220 }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert.deepStrictEqual(r.j.pts.map((p) => p.x), ['الهدف للسكر التراكمي أقل من 7٪.', 'نقطة بوقت غلط.']); assert.strictEqual(r.j.pts[1].t, -1);
  assert.deepStrictEqual(r.j.terms.map((t) => t.en), ['insulin resistance']); assert.deepStrictEqual(r.j.nums.map((x) => x.n), ['7%']); assert.deepStrictEqual(r.j.refs.map((x) => x.ref), ['ADA Standards of Care']); assert.strictEqual(r.j.lecturer, '');
  assert.strictEqual((await call(dr, '/v1/ai/food', { mode: 'ncsumc', title: 'x', tr: 'قصير' })).s, 400);
  ok('ncsumc: النقطة أو الرقم اللي ما اتقالش بيتشال، والمرجع والمحاضر لازم يكونوا في النص، والمصطلح الإنجليزي لازم يكون اتقال، والوقت بره الجزء بيتعلّم');

  // 3) ncsum: نفس القواعد على الملاحظات، والجداول فاضية للمستوى السريع
  const notes = JSON.stringify([{ pts: [{ t: 80, x: 'الهدف للسكر التراكمي أقل من 7٪' }], refs: [{ ref: 'ADA Standards of Care', t: 80 }] }]);
  llm = { exec: 'المحاضرة عن هدف السكر التراكمي أقل من 7٪.', goals: ['فهم الهدف'], axes: [{ h: 'الهدف', t: 80, body: 'أقل من 7٪ لمعظم البالغين.' }, { h: 'رقم غلط', t: 80, body: 'الجرعة 500 مجم.' }], keys: ['المتابعة'], terms: [{ ar: 'السكر التراكمي', en: 'HbA1c' }], nums: [], recs: [], apps: [], warns: [], tables: [{ title: 'ت', cols: ['أ', 'ب'], rows: [['1', '2']] }], refs: ['ADA Standards of Care', 'WHO 2020 guideline'], qs: [{ q: 'الهدف؟', a: 'أقل من 7٪' }], times: [{ t: 80, x: 'الهدف' }] };
  r = await call(dr, '/v1/ai/food', { mode: 'ncsum', level: 'q', notes, meta: { title: 'السكري', dur: 300, lang: 'mix' } }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert.deepStrictEqual(r.j.axes.map((a) => a.h), ['الهدف']); assert.deepStrictEqual(r.j.refs, ['ADA Standards of Care']); assert.deepStrictEqual(r.j.tables, []); assert.strictEqual(r.j.level, 'q');
  ok('ncsum: محور فيه رقم ما اتقالش بيتشال، والمراجع بس اللي المحاضر ذكرها، والمستوى السريع من غير جداول');

  // 4) nctrx: الاختصار اللي ضاع من الترجمة بيرجع بين قوسين، والترجمة اللي فيها رقم جديد بتتشال
  llm = { out: [{ i: 0, ar: 'الهدف للسكر التراكمي أقل من ٧ بالمئة' }, { i: 1, ar: 'الجرعة 50 مجم' }, { i: 9, ar: 'سطر مش موجود' }] };
  r = await call(dr, '/v1/ai/food', { mode: 'nctrx', segs: [{ x: 'the HbA1c target is below 7 percent' }, { x: 'insulin resistance is common' }], gl: [{ en: 'Hemoglobin A1c', ar: 'الهيموجلوبين السكري' }] }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert.deepStrictEqual(r.j.out, [{ i: 0, ar: 'الهدف للسكر التراكمي أقل من ٧ بالمئة (HbA1c)' }]);
  assert.deepStrictEqual(W.AI_ORD.ncsum, W.AI_ORD.social); assert.deepStrictEqual(W.AI_ORD.nctrx, W.AI_ORD.social);
  ok('nctrx: الاختصار الإنجليزي بيرجع بين قوسين، والترجمة اللي زوّدت رقم أو سطر مش موجود بتتشال');
  // 5) ncyt: رابط يوتيوب العام لـ Gemini بأوقات الجزء، والأوقات بتتظبط وتتحصر، والعدّادات، والفيديو مش العام
  const yt = (ident, b) => call(ident, '/v1/ai/ncyt', b), kv = async (k) => { const x = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first(); return x ? +x.v : 0; }, day = new Date().toISOString().slice(0, 10);
  const cl = await HXC.genIdentity(); await env.DB.prepare('INSERT INTO clients (id, did, sig, enc, label, created) VALUES (?, ?, ?, ?, ?, ?)').bind(cl.id, dr.id, JSON.stringify(cl.sigPub), JSON.stringify(cl.encPub), 'ع', 1).run();
  assert.strictEqual((await yt(null, { ref: 'M7lc1UVf-VE', t0: 0, t1: 600 })).s, 401); assert.strictEqual((await yt(cl, { ref: 'M7lc1UVf-VE', t0: 0, t1: 600 })).s, 403);
  assert.strictEqual((await yt(dr, { ref: 'bad', t0: 0, t1: 600 })).s, 400); assert.strictEqual((await yt(dr, { ref: 'M7lc1UVf-VE', t0: 0, t1: 2000 })).s, 400);
  llm = { lang: 'mix', segs: [{ s: 5, e: 12, x: 'المحاضر بيقول insulin resistance' }, { s: '01:10', e: '01:20', x: 'الـ HbA1c' }, { s: 595, e: 640, x: 'بيعدّي آخر الجزء' }, { s: 8, e: 9, x: '' }] };
  calls = []; let y = await yt(dr, { ref: 'M7lc1UVf-VE', t0: 600, t1: 1200, lang: 'mix', hint: 'HbA1c, LDL', title: 'السكري' }); assert.strictEqual(y.s, 200, JSON.stringify(y.j));
  const gb = JSON.parse(calls.find((c) => /generativelanguage/.test(c.u)).o.body), part = gb.contents[0].parts[0];
  assert.strictEqual(part.file_data.file_uri, 'https://www.youtube.com/watch?v=M7lc1UVf-VE'); assert.deepStrictEqual([part.video_metadata.start_offset, part.video_metadata.end_offset], ['600s', '1200s']);
  assert(/HbA1c, LDL/.test(gb.contents[0].parts[1].text) && /السكري/.test(gb.contents[0].parts[1].text) && /verbatim/i.test(gb.contents[0].parts[1].text)); assert.strictEqual(gb.generationConfig.mediaResolution, 'MEDIA_RESOLUTION_LOW');
  assert.deepStrictEqual(y.j.segs.map((z) => [z.s, z.x]), [[605, 'المحاضر بيقول insulin resistance'], [670, 'الـ HbA1c'], [1195, 'بيعدّي آخر الجزء']]);
  assert.strictEqual(y.j.lang, 'mix'); assert.strictEqual(await kv('yt.d.' + dr.id + '.' + day), 600); assert.strictEqual(await kv('yt.g.' + day), 600);
  llm = { segs: [{ s: 610, e: 620, x: 'أوقات من بداية الفيديو' }] }; y = await yt(dr, { ref: 'M7lc1UVf-VE', t0: 600, t1: 1200 }); assert.deepStrictEqual(y.j.segs, [{ s: 610, e: 620, x: 'أوقات من بداية الفيديو' }]);
  gst = 400; gtxt = JSON.stringify({ error: { message: 'Cannot fetch content from the provided URL: video is private' } }); y = await yt(dr, { ref: 'M7lc1UVf-VE', t0: 0, t1: 300 }); assert.strictEqual(y.s, 422); assert.strictEqual(y.j.code, 'ytbad'); assert.strictEqual(await kv('yt.d.' + dr.id + '.' + day), 1200);
  gst = 503; y = await yt(dr, { ref: 'M7lc1UVf-VE', t0: 0, t1: 300 }); assert.strictEqual(y.s, 429); assert.strictEqual(await kv('yt.g.' + day), 1200); gst = 200;
  env.NC_YT_PER = '25'; y = await yt(dr, { ref: 'M7lc1UVf-VE', t0: 0, t1: 600 }); assert.strictEqual(y.s, 429); assert.strictEqual(y.j.code, 'trlimit'); delete env.NC_YT_PER;
  env.NC_YT_MIN = '25'; y = await yt(dr, { ref: 'M7lc1UVf-VE', t0: 0, t1: 600 }); assert.strictEqual(y.j.code, 'trbusy'); assert.strictEqual(await kv('yt.d.' + dr.id + '.' + day), 1200); delete env.NC_YT_MIN;
  ok('ncyt: الرابط وأوقات الجزء لـ Gemini، الأوقات النسبية بتتظبط والبره بيتشال، الفيديو الخاص ⇐ رسالة واضحة من غير خصم، والفشل مايتحسبش، وحد الأخصائي والحد العام');
  console.log('\nنجح', n, 'اختبارات التفريغ الذكي في المحطة');
})().catch((e) => { console.error(e); process.exit(1); });
