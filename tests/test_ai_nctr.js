// 2.72 (المحطة 1.66) تفريغ صوت فيديو «نيوترشن كوفي» (/v1/ai/nctr) ووضع nclec — مزوّدون مُحاكَون (لا تُستهلك أي حصة)
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const wav = (sec, o = {}) => {                                         // WAV PCM أحادي ١٦ كيلوهرتز ١٦ بت
  const N = Math.round(sec * (o.sr || 16000)), b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(o.ch || 1, 22); b.writeUInt32LE(o.sr || 16000, 24); b.writeUInt32LE((o.sr || 16000) * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 8000), 44 + i * 2); return b;
};
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let cf = { st: 200 }, gq = { st: 200 }, calls = [];
  const AI = { run: async (m, inp) => { calls.push({ p: 'cf', m, inp }); if (cf.st !== 200) throw new Error('busy'); return { text: 'البروتين مهم بعد التمرين', segments: [{ start: 0.4, end: 3.2, text: ' البروتين مهم' }, { start: 3.2, end: 99, text: 'بعد التمرين' }, { start: 4, end: 5, text: '' }] }; } };
  globalThis.fetch = async (u, o) => { u = String(u); calls.push({ p: /groq/.test(u) ? 'groq' : 'x', u, o }); if (gq.st !== 200) return new Response('{}', { status: gq.st });
    return new Response(JSON.stringify({ text: 'من Groq', segments: [{ start: 1, end: 2, text: 'من Groq' }] }), { status: 200 }); };
  const env = { DB: d1(), REG_KEY: 'k', GROQ_API_KEY: 'q', AI }, base = 'https://relay.example';
  const call = async (ident, p, obj) => { const body = JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, 'POST', p, body);
    const r = await W.default.fetch(new Request(base + p, { method: 'POST', headers: h, body }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
  const dr = await HXC.genIdentity(); assert.strictEqual((await call(dr, '/v1/register', { sigPub: dr.sigPub, encPub: dr.encPub, name: 'د. تجربة', regKey: 'k' })).s, 200);
  const cl = await HXC.genIdentity(); await env.DB.prepare('INSERT INTO clients (id, did, sig, enc, label, created) VALUES (?, ?, ?, ?, ?, ?)').bind(cl.id, dr.id, JSON.stringify(cl.sigPub), JSON.stringify(cl.encPub), 'ع', 1).run();
  const tr = (ident, b) => call(ident, '/v1/ai/nctr', b);

  // 1) شكل الملف: WAV ١٦ك أحادي فقط، والمدة من البايتات
  assert.strictEqual(W.wavInfo(wav(2)).sec, 2); assert.strictEqual(W.wavInfo(wav(2, { sr: 44100 })), null); assert.strictEqual(W.wavInfo(wav(2, { ch: 2 })), null); assert.strictEqual(W.wavInfo(Buffer.from('nope')), null);
  assert.strictEqual((await tr(null, { wav: wav(5).toString('base64') })).s, 401);
  assert.strictEqual((await tr(cl, { wav: wav(5).toString('base64') })).s, 403);
  assert.strictEqual((await tr(dr, { wav: wav(40).toString('base64') })).s, 413);
  assert.strictEqual((await tr(dr, { wav: wav(5, { sr: 44100 }).toString('base64') })).s, 400);
  assert.strictEqual((await tr(dr, { wav: 'not base64!!' })).s, 413);
  ok('التفريغ: للأخصائي الموقّع بس، وWAV أحادي ١٦ كيلوهرتز أقل من ٣٠ ثانية، والمدة محسوبة من البايتات');

  // 2) Workers AI الأول، والمقاطع محصورة جوه مدة المقطع والفاضي بيتشال
  calls = []; let r = await tr(dr, { wav: wav(10).toString('base64'), lang: 'ar' }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert.strictEqual(r.j.by, 'cf'); assert.strictEqual(calls[0].m, W.TR.cfModel); assert.strictEqual(calls[0].inp.language, 'ar'); assert.strictEqual(calls[0].inp.task, 'transcribe');
  assert.deepStrictEqual(r.j.segs, [{ s: 0.4, e: 3.2, x: 'البروتين مهم' }, { s: 3.2, e: 10, x: 'بعد التمرين' }]); assert.strictEqual(r.j.sec, 10);
  ok('Workers AI Whisper أول اختيار، والأوقات محصورة في مدة المقطع، والمقاطع الفاضية بتتشال');

  // 3) Cloudflare وقع ⇐ Groq، والمحاولة الفاشلة ماتتحسبش على Cloudflare
  cf.st = 500; calls = []; r = await tr(dr, { wav: wav(10).toString('base64') }); assert.strictEqual(r.j.by, 'groq'); assert.deepStrictEqual(r.j.segs, [{ s: 1, e: 2, x: 'من Groq' }]);
  const g = calls.find((c) => c.p === 'groq'); assert(g && g.o.body instanceof FormData && g.o.body.get('model') === W.TR.gqModel && g.o.body.get('response_format') === 'verbose_json');
  const kv = async (k) => { const x = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first(); return x ? +x.v : 0; }, day = new Date().toISOString().slice(0, 10);
  assert.strictEqual(await kv('tr.cf.' + day), 10); assert.strictEqual(await kv('tr.gq.' + day), 10); assert.strictEqual(await kv('tr.d.' + dr.id + '.' + day), 20);
  ok('لو Cloudflare وقع بنكمّل بـ Groq، والعدّادات بتحسب الناجح بس (ثواني)');

  // 4) الاتنين وقعوا ⇐ 429 والثواني بترجع؛ السقف اليومي للأخصائي والسقف العام
  gq.st = 500; r = await tr(dr, { wav: wav(10).toString('base64') }); assert.strictEqual(r.s, 429); assert.strictEqual(r.j.code, 'trbusy'); assert.strictEqual(await kv('tr.d.' + dr.id + '.' + day), 20); assert.strictEqual(await kv('tr.gq.' + day), 10);
  cf.st = 200; gq.st = 200; env.NC_TR_PER = '1'; r = await tr(dr, { wav: wav(25).toString('base64') }); assert.strictEqual(r.s, 200); r = await tr(dr, { wav: wav(20).toString('base64') }); assert.strictEqual(r.s, 429); assert.strictEqual(r.j.code, 'trlimit');
  delete env.NC_TR_PER; env.NC_TR_CF_MIN = '0'; calls = []; r = await tr(dr, { wav: wav(5).toString('base64') }); assert.strictEqual(r.j.by, 'groq'); assert(!calls.some((c) => c.p === 'cf'));
  env.NC_TR_GQ_HR = '0'; r = await tr(dr, { wav: wav(5).toString('base64') }); assert.strictEqual(r.s, 429); assert.strictEqual(r.j.code, 'trbusy'); delete env.NC_TR_CF_MIN; delete env.NC_TR_GQ_HR;
  ok('الاتنين وقعوا ⇐ «زحمة» من غير خصم؛ حد الأخصائي اليومي، وسقف Cloudflare اليومي يحوّل لـ Groq، وسقف Groq بالساعة');

  // 5) nclec: الأرقام لازم تكون اتقالت، والأوقات جوه مدة التفريغ، والكويز ٤ اختيارات
  const T = Array.from({ length: 30 }, (_, i) => '[' + String(Math.floor(i * 20 / 60)).padStart(2, '0') + ':' + String(i * 20 % 60).padStart(2, '0') + '] الكلام عن البروتين ' + (i === 3 ? 'والجرعة ١.٦ جرام لكل كيلو' : 'والعضلات بعد التمرين')).join('\n');
  const out = { ok: true, summary: [{ h: 'البروتين بعد التمرين', pts: ['المحاضر قال إن الجرعة 1.6 جرام لكل كيلو في اليوم.', 'نقطة فيها رقم ما اتقالش 3.5 جرام.', 'العضلات بتحتاج بروتين بعد التمرين (Muscle protein synthesis).'] }, { h: 'فاضي', pts: [] }],
    mind: { c: 'البروتين', b: [{ l: 'الجرعة', k: ['1.6 جم/كجم', '9 جرام غلط'] }, { l: '', k: ['x'] }, { l: 'التوقيت', k: ['بعد التمرين'] }] }, outline: [{ t: 0, title: 'مقدمة' }, { t: 9999, title: 'خارج المدة' }], terms: [{ t: 'تخليق البروتين', d: 'بناء بروتين العضلات' }],
    nums: [{ n: '1.6 جم/كجم', what: 'بروتين يومي', t: 60 }, { n: '2.2 جم/كجم', what: 'رقم ما اتقالش', t: 60 }], quiz: [{ q: 'كام؟', opts: ['1', '2', '3', '4'], a: 0, why: 'اتقال' }, { q: 'ناقص', opts: ['1', '2'], a: 0 }] };
  globalThis.fetch = async (u) => new Response(JSON.stringify(/generativelanguage/.test(String(u)) ? { candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] } : { choices: [{ message: { content: JSON.stringify(out) } }] }), { status: 200 });
  env.GEMINI_API_KEY = 'g'; env.AI_ROUTE = '1';
  r = await call(dr, '/v1/ai/food', { mode: 'nclec', title: 'بروتين', tr: T, tmax: 600 }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert.deepStrictEqual(r.j.outline.map((x) => x.t), [0]); assert.deepStrictEqual(r.j.nums.map((x) => x.n), ['1.6 جم/كجم']); assert.strictEqual(r.j.quiz.length, 1); assert.strictEqual(r.j.terms.length, 1);
  assert.strictEqual((await call(dr, '/v1/ai/food', { mode: 'nclec', title: 'x', tr: 'قصير' })).s, 400); assert.strictEqual((await call(cl, '/v1/ai/food', { mode: 'nclec', title: 'x', tr: T })).s, 403);
  assert.deepStrictEqual(r.j.summary, [{ h: 'البروتين بعد التمرين', pts: ['المحاضر قال إن الجرعة 1.6 جرام لكل كيلو في اليوم.', 'العضلات بتحتاج بروتين بعد التمرين (Muscle protein synthesis).'] }]);
  assert.deepStrictEqual(r.j.mind, { c: 'البروتين', b: [{ l: 'الجرعة', k: ['1.6 جم/كجم'] }, { l: 'التوقيت', k: ['بعد التمرين'] }] });
  const big = await call(dr, '/v1/ai/food', { mode: 'nclec', title: 'طويلة', tr: T.repeat(40), tmax: 600 }); assert.strictEqual(big.s, 200);
  assert.deepStrictEqual(W.AI_ORD.nclec, W.AI_ORD.social);
  ok('أدوات المذاكرة: الملخص الشامل والمخطط الذهني (نقطة أو فكرة فيها رقم ما اتقالش بتتشال، والفرع الفاضي بيتشال)، ورقم ما اتقالش بيتشال، ووقت خارج المحاضرة بيتشال، والكويز لازم ٤ اختيارات، والنص القصير مرفوض، وللأخصائي بس');
  console.log('\nنجح', n, 'اختبارات تفريغ المحاضرة في المحطة');
})().catch((e) => { console.error(e); process.exit(1); });
