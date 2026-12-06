// 2.30 (المحطة 1.55) «زنها بودي»: قراءة ورقة InBody (inbody) وتعليقات التقرير (bodytx) — للأخصائي فقط، نص مُجهّل، أرقام من الورقة فقط، طبقات نماذج
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  let R = {}, calls = [];
  const IB = { ok: true, device: 'InBody 770', date: '2026-12-04', sex: 'm', age: 32, height: 178, v: { w: '84.6', smm: '35.2', bfm: '22.7', pbf: '26.8', vfl: '11', ecwr: '0.382', pa: '6.1', bmr: '1790', ffm: '61.9', tbw: '45.3', bmi: '99', score: '505' },
    seg: { lean: { ra: { kg: '3.9', pct: '108' }, la: { kg: '3.75', pct: '104' }, tr: { kg: '27.4', pct: '101' }, rl: { kg: '9.6', pct: '94' }, ll: { kg: '9.6', pct: '94' }, xx: { kg: 5 } }, fat: { tr: { kg: '11.8', pct: '210' } } } };
  globalThis.fetch = async (u, o) => { u = String(u); const b = o && o.body ? JSON.parse(o.body) : {}, p = /groq/.test(u) ? 'groq:' + b.model : /generativelanguage/.test(u) ? 'gl' : 'x'; calls.push({ p, b });
    const x = R[p] || R['*']; if (x.st !== 200) return new Response('{}', { status: x.st }); return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(x.o) } }] }), { status: 200 }); };
  const AIb = { run: async () => { const x = R.cf || R['*']; if (x.st !== 200) throw new Error('busy'); return { choices: [{ message: { content: JSON.stringify(x.o) } }] }; } };
  const env = { DB: d1(), AI_DEMO: '1', AI_ROUTE: '1', REG_KEY: 'k', GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q', AI: AIb };
  const TXT = 'InBody770\nID 0123AB Height 178cm Age 32 Gender Male Test Date / Time 2026.12.04 10:30\nName: Mohamed Ali  Tel 01012345678\nWeight 84.6 kg (61.2~82.8)\nSkeletal Muscle Mass 35.2 kg\nBody Fat Mass 22.7 kg\nPercent Body Fat 26.8 %\nFat Free Mass 61.9\nTotal Body Water 45.3 L\nVisceral Fat Level 11\nECW/TBW 0.382\nPhase Angle 6.1\nBasal Metabolic Rate 1790 kcal\nInBody Score 77\nRight Arm 3.90 108.0 % Left Arm 3.75 104.0 % Trunk 27.4 101.0 % Right Leg 9.60 94.0 % Left Leg 9.60 94.0 %\nTrunk fat 11.8 210.0 %';
  let ipn = 0; const call = async (obj, ident) => { const body = JSON.stringify(ident ? obj : Object.assign({ demo: 1 }, obj)), h = { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.0.' + (ipn++ % 200) }; if (ident) h.authorization = await HXC.signReq(ident, 'POST', '/v1/ai/food', body);
    const r = await W.default.fetch(new Request('https://relay.example/v1/ai/food', { method: 'POST', headers: h, body }), env); return { s: r.status, j: await r.json() }; };

  // 1) للأخصائي فقط
  await W.default.fetch(new Request('https://relay.example/v1/health'), env); const cl = await HXC.genIdentity();
  await env.DB.prepare('INSERT INTO clients (id, did, sig, enc, label, created) VALUES (?, ?, ?, ?, ?, ?)').bind(cl.id, 'd0', JSON.stringify(cl.sigPub), JSON.stringify(cl.encPub), 'ع', 1).run();
  R = { '*': { st: 200, o: IB } };
  assert.strictEqual((await call({ mode: 'inbody', text: TXT }, cl)).s, 403); assert.strictEqual((await call({ mode: 'bodytx', facts: { seg: { tr: { ms: 'ok' } } } }, cl)).s, 403);
  ok('قراءة InBody وتعليقات زنها بودي: حساب العميل مرفوض (403) — للأخصائي فقط');

  // 2) الاستخراج: طبقة Groq الأولى، الأرقام من الورقة فقط وداخل الحدود
  calls = []; let r = await call({ mode: 'inbody', text: TXT }); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); assert.strictEqual(calls[0].p, 'groq:openai/gpt-oss-120b');
  assert.deepStrictEqual([r.j.v.w, r.j.v.smm, r.j.v.bfm, r.j.v.pbf, r.j.v.vfl, r.j.v.ecwr, r.j.v.pa, r.j.v.bmr], [84.6, 35.2, 22.7, 26.8, 11, 0.382, 6.1, 1790]);
  assert(!('bmi' in r.j.v), 'BMI 99 خارج الحدود'); assert(!('score' in r.j.v), 'رقم غير موجود في الورقة (505) لازم يتشال');
  assert.deepStrictEqual(r.j.seg.lean.rl, { kg: 9.6, pct: 94 }); assert(!r.j.seg.lean.xx); assert.deepStrictEqual(r.j.seg.fat.tr, { kg: 11.8, pct: 210 });
  assert.strictEqual(r.j.date, '2026-12-04'); assert.strictEqual(r.j.device, 'InBody 770'); assert.strictEqual(r.j.sex, 'm');
  ok('الرد: أرقام مكتوبة في الورقة نفسها فقط وداخل حدود معقولة، والأجزاء الخمسة بمفاتيحها، والتاريخ من الورقة');
  const sent = JSON.stringify(calls[0].b); assert(!/Mohamed|0123AB|01012345678/.test(sent), 'تسرّب بيانات شخصية: ' + sent.slice(0, 300)); assert(/Skeletal Muscle Mass 35\.2/.test(sent));
  ok('التجهيل: الاسم والهوية والهاتف لا تصل المزوّد، والأرقام تصل');
  calls = []; r = await call({ mode: 'inbody', text: TXT }); assert(!r.j.cached && calls.length >= 1); ok('لا ذاكرة مؤقتة لأوراق العملاء');

  // 3) الطبقات + الصورة لطبقات الرؤية فقط
  R = { 'groq:openai/gpt-oss-120b': { st: 503 }, '*': { st: 200, o: IB } }; calls = []; r = await call({ mode: 'inbody', text: TXT }); assert.strictEqual(r.s, 200); assert(r.j.v.w === 84.6 && r.j.prov !== 'goss');
  R = { '*': { st: 200, o: IB } }; calls = []; r = await call({ mode: 'inbody', text: TXT, img: 'QUJD', mime: 'image/jpeg' }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.vis, 1);
  assert(/qwen/.test(calls[0].p) && /image_url/.test(JSON.stringify(calls[0].b)), 'الصورة لطبقة الرؤية أولاً'); assert.strictEqual(r.j.v.score, undefined);
  ok('طبقات: لو الأولى وقعت ترد التالية، وقصاصة الجدول تروح لطبقات الرؤية بس');

  // 4) التعليقات: حقائق مُنقّاة، ونص فيه رقم مخترع يتشال
  const facts = { goal: 'gain', kpi: { pbf: 26.8, vfl: 11 }, seg: { tr: { ms: 'ok', fs: 'hi', fat: 11.8 }, rl: { ms: 'lo', lean: 9.6, pct: 94 } }, name: 'Mohamed', 'bad key!': 1 };
  R = { '*': { st: 200, o: { ok: true, seg: { tr: { pro: 'دهون الجذع 11.8 كجم أعلى من المعدل، والأولوية للوسط.', cli: 'الوسط هنركز عليه الفترة الجاية.' }, rl: { pro: 'عضل الرجل 94% من المثالي — زوّد تمرين الرجل.', cli: 'رجلك محتاجة 3000 تمرين' }, zz: { pro: 'x' } }, sum: { pro: 'التكوين بيتحسن والدهون الحشوية 11.', cli: 'شغلك ماشي صح 👏' }, coach: 'زود حجم تمرين الرجل.' } } };
  calls = []; r = await call({ mode: 'bodytx', facts }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  assert(/11\.8/.test(r.j.seg.tr.pro) && r.j.seg.rl.cli === '' && /94/.test(r.j.seg.rl.pro) && !r.j.seg.zz, JSON.stringify(r.j.seg));
  const s2 = JSON.stringify(calls[0].b); assert(!/Mohamed/.test(s2) && !/bad key/.test(s2), 'حقائق غير منقّاة');
  assert.strictEqual((await call({ mode: 'bodytx', facts: { goal: 'x' } })).s, 400);
  ok('التعليقات: الحقائق من غير اسم، والنص اللي فيه رقم مش في الحقائق يتشال، والأجزاء المعروفة بس');

  console.log('\nنجح', n, 'اختبارات قراءة InBody وتعليقات زنها بودي (المحطة)');
})().catch((e) => { console.log('✘', e && e.stack || e); process.exit(1); });
