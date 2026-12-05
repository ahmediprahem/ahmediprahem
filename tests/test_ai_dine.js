// 2.28 صوّر المنيو (المحطة): صورة منيو + وجبة العميل المخططة (أسماء أطعمة فقط) ← أنسب 3 أطباق، والأبعد، ونصائح الطلب.
// Gemini مُحاكى؛ نتأكد: العميل فقط، الصورة تُفحص، لا يُرسل للنموذج إلا الوجبة المجهّلة، والنتيجة منظّفة ومحدودة.
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const env = { DB: d1(), REG_KEY: 'k', GEMINI_API_KEY: 'test-key-123' }, base = 'https://relay.example';
  let G = { out: {} }, seen = []; const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => {
    if (String(u).startsWith('https://generativelanguage.googleapis.com/')) { seen.push(JSON.parse(o.body)); return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(G.out) }] } }] }), { status: 200 }); }
    return realFetch(u, o);
  };
  const call = async (ident, obj) => { const body = JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, 'POST', '/v1/ai/food', body);
    const r = await W.default.fetch(new Request(base + '/v1/ai/food', { method: 'POST', headers: h, body }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
  const cl = await HXC.genIdentity(), dr = await HXC.genIdentity();
  await W.default.fetch(new Request(base + '/v1/health'), env);
  await env.DB.prepare('INSERT INTO clients (id, did, sig, enc, label, created) VALUES (?, ?, ?, ?, ?, ?)').bind(cl.id, 'd0', JSON.stringify(cl.sigPub), JSON.stringify(cl.encPub), 'ع', 1).run();
  const rb = JSON.stringify({ sigPub: dr.sigPub, encPub: dr.encPub, name: 'د', regKey: 'k' });
  await W.default.fetch(new Request(base + '/v1/register', { method: 'POST', headers: { 'content-type': 'application/json', authorization: await HXC.signReq(dr, 'POST', '/v1/register', rb) }, body: rb }), env);
  const pick = (name, kcal, p, c, f) => ({ name, why: 'قريب من وجبتك: بروتين مشوي وخضار', ask: 'الصوص جانباً', eat: 'نصف الأرز', kcal, p, c, f });
  G.out = { ok: true, place: 'مطعم مشويات', picks: [pick('كفتة مشوية مع سلطة', 450, 35, 20, 25), pick('فراخ شيش طاووق', 420, 40, 25, 17), pick('سمك مشوي', 380, 38, 18, 17), pick('رابع زيادة', 1, 0, 0, 0)],
    avoid: [{ name: 'كريب بانيه', why: 'مقلي وصوصات دسمة' }], tips: ['اطلب العيش جانباً', 'اشرب ماء', 'ثالثة', 'رابعة'], confidence: 'high' };
  const ctx = { meal: 'الغداء', lines: ['120 جم فراخ مشوية', '4 ملاعق أرز', 'سلطة خضراء'], no: ['جمبري'], name: 'أحمد', weight: 95 };
  // الوصول
  assert.strictEqual((await call(null, { mode: 'dine', img: 'QUJD', mime: 'image/jpeg', ctx })).s, 401);
  assert.strictEqual((await call(dr, { mode: 'dine', img: 'QUJD', mime: 'image/jpeg', ctx })).s, 403);
  assert.strictEqual((await call(cl, { mode: 'dine', ctx })).s, 400, 'بلا صورة'); assert.strictEqual((await call(cl, { mode: 'dine', img: '<x>', mime: 'image/jpeg', ctx })).s, 400);
  assert.strictEqual((await call(cl, { mode: 'dine', img: 'QUJD', mime: 'image/gif', ctx })).s, 400);
  ok('للعملاء فقط (بلا توقيع 401، الأخصائي 403)، والصورة لازمة وتُفحص قبل النموذج');
  const r = await call(cl, { mode: 'dine', img: 'QUJD', mime: 'image/jpeg', ctx, text: 'نفسي في مشويات' }); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); const j = r.j;
  assert.strictEqual(j.ok, true); assert.strictEqual(j.picks.length, 3); assert.strictEqual(j.tips.length, 3); assert.strictEqual(j.confidence, 'medium', 'لا ثقة عالية من صورة'); assert.strictEqual(j.est, true);
  assert.deepStrictEqual(Object.keys(j.picks[0]).sort(), ['ask', 'c', 'eat', 'f', 'kcal', 'name', 'p', 'why']);
  ok('النتيجة منظّفة: 3 اختيارات بحد أقصى (بالسبب، وإزاي يطلبه، وكام ياكل، وتقدير سعراته)، ونصائح محدودة، وثقة «متوسطة» على الأكثر');
  const req = JSON.stringify(seen[seen.length - 1]);
  assert(/الغداء/.test(req) && /فراخ مشوية/.test(req) && /جمبري/.test(req) && /نفسي في مشويات/.test(req) && /inline_data|inlineData/.test(req), req.slice(0, 300));
  assert(!/أحمد/.test(req) && !/"weight"/.test(req) && !/95/.test(req.replace(/QUJD/g, '')), 'بيانات شخصية وصلت النموذج');
  ok('النموذج يستلم الصورة ووجبة العميل المخططة وما يتجنبه وملاحظته فقط — الاسم والوزن لا يغادران المحطة');
  G.out = { ok: false, reason: 'هذه ليست قائمة طعام' }; const r2 = await call(cl, { mode: 'dine', img: 'QUJE', mime: 'image/jpeg', ctx }); assert.strictEqual(r2.j.ok, false);
  G.out = { ok: true, picks: [] }; const r3 = await call(cl, { mode: 'dine', img: 'QUJF', mime: 'image/jpeg', ctx }); assert.strictEqual(r3.j.ok, false); assert(/صوّر المنيو أقرب/.test(r3.j.reason));
  ok('صورة ليست منيو أو بلا أصناف مقروءة ← رسالة واضحة بدل اختيارات مخترعة');
  globalThis.fetch = realFetch; console.log('\nنجح', n, 'اختبارات صوّر المنيو (المحطة)');
})().catch((e) => { console.log('✘', e && e.stack || e); process.exit(1); });
