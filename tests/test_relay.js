// المحطة الوسيطة «حصة ↔ زنها»: التسجيل، الدعوة، الانضمام، الرسائل المشفّرة من طرف إلى طرف، التحقق من التوقيع والعلاقات، والحدود.
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs'));
  const env = { DB: d1(), REG_KEY: 'clinic-secret' }, base = 'https://relay.example';
  const call = async (ident, method, p, obj, extraHeaders) => {
    const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json', ...(extraHeaders || {}) };
    if (ident) h.authorization = await HXC.signReq(ident, method, p, body);
    const r = await W.default.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env); return { s: r.status, j: await r.json().catch(() => null) };
  };
  // 1) هويات ومعرّفات متطابقة بين الطرفين
  const dr = await HXC.genIdentity(), dr2 = await HXC.genIdentity(), cl = await HXC.genIdentity(), cl2 = await HXC.genIdentity();
  assert.strictEqual(dr.id, await W.idOf(dr.sigPub)); assert.strictEqual(await HXC.tokenHash('abc'), await W.tokenHash('abc'));
  const box0 = await HXC.seal(dr.encPub, { hi: 'مرحبا' }); assert.deepStrictEqual(await HXC.open(dr, box0), { hi: 'مرحبا' }); await assert.rejects(HXC.open(dr2, box0));
  const w = await HXC.wrap('1234', { k: 1 }); assert.deepStrictEqual(await HXC.unwrap('1234', w), { k: 1 }); await assert.rejects(HXC.unwrap('9999', w));
  ok('التشفير: معرّف المحطة = معرّف «حصة»، الرسالة لا يفتحها إلا صاحب المفتاح، وحفظ الهوية برمز الدخول (الرمز الخطأ يُرفض)');
  // 2) التسجيل
  assert.strictEqual((await call(null, 'GET', '/v1/health')).j.ok, true);
  assert.strictEqual((await call(dr, 'POST', '/v1/register', { sigPub: dr.sigPub, encPub: dr.encPub, name: 'د. أحمد', regKey: 'wrong' })).s, 403);
  assert.strictEqual((await call(dr2, 'POST', '/v1/register', { sigPub: dr.sigPub, encPub: dr.encPub, name: 'منتحل', regKey: 'clinic-secret' })).s, 401);
  assert.strictEqual((await call(dr, 'POST', '/v1/register', { sigPub: dr.sigPub, encPub: dr.encPub, name: 'د. أحمد حامد', regKey: 'clinic-secret' })).j.id, dr.id);
  assert.strictEqual((await call(dr2, 'POST', '/v1/register', { sigPub: dr2.sigPub, encPub: dr2.encPub, name: 'أخصائي آخر', regKey: 'clinic-secret' })).s, 200);
  ok('التسجيل: يحتاج مفتاح التسجيل الصحيح، ولا يسجّل أحد بمفتاح غيره (التوقيع يطابق المفتاح)');
  // 2ب) رخصة الأخصائي: كود تفعيل موقَّع بمفتاح المدير يغني عن مفتاح التسجيل (بلا سر في الموقع)
  const HS = require('../src/sec.js'), kp = await HS.genKeys(), other = await HS.genKeys(), now = Math.floor(Date.now() / 1000), mk = (priv, o) => HS.sign(priv, Object.assign({ v: 1, u: 'dr1', iat: now }, o || {}));
  env.ADMIN_PUB = JSON.stringify(kp.pub); const dr3 = await HXC.genIdentity(), reg3 = async (lic, id) => (await call(id || dr3, 'POST', '/v1/register', { sigPub: (id || dr3).sigPub, encPub: (id || dr3).encPub, name: 'أخصائي برخصة', regKey: '', lic })).s;
  assert.strictEqual((await call(null, 'GET', '/v1/health')).j.lic, true);
  assert.strictEqual(await reg3(''), 403); assert.strictEqual(await reg3(await mk(other.priv)), 403, 'توقيع مفتاح آخر'); assert.strictEqual(await reg3(await mk(kp.priv, { exp: now - 10 })), 403, 'منتهية'); assert.strictEqual(await reg3('abc.def'), 403);
  assert.strictEqual(await reg3(await mk(kp.priv, { exp: now + 3600 })), 200); delete env.ADMIN_PUB; assert.strictEqual(await reg3(await mk(kp.priv)), 403, 'بلا ADMIN_PUB لا تُقبل الرخصة');
  ok('رخصة الأخصائي: كود موقَّع بمفتاح المدير يسجّل الأخصائي بلا مفتاح تسجيل؛ ترفض الرخصة المزوَّرة والمنتهية وغير الصالحة');
  // 3) الدعوة
  const tok = HXC.token(), h = await HXC.tokenHash(tok), cat = { meals: [['شوفان بالحليب', [1, 0, 0, 0], 'شوفان']], foods: [['أرز أبيض', 0]] };
  assert.strictEqual((await call(cl, 'POST', '/v1/invites', { h, label: 'سارة' })).s, 401);
  const inv = await call(dr, 'POST', '/v1/invites', { h, label: 'سارة أحمد', exp: Math.floor(Date.now() / 1000) + 3 * 86400, cat }); assert.strictEqual(inv.s, 200);
  const info = await call(null, 'GET', '/v1/invites/' + h); assert.strictEqual(info.j.dname, 'د. أحمد حامد'); assert.deepStrictEqual(info.j.cat, cat); assert.strictEqual(await HXC.fpOf(info.j.encPub), await HXC.fpOf(dr.encPub));
  assert.strictEqual((await call(null, 'GET', '/v1/invites/' + 'x'.repeat(32))).s, 404);
  const t2 = HXC.token(), h2 = await HXC.tokenHash(t2); await call(dr, 'POST', '/v1/invites', { h: h2, label: 'ملغاة' }); assert.strictEqual((await call(dr2, 'POST', '/v1/invites/revoke', { h: h2 })).s, 200); assert.strictEqual((await call(null, 'GET', '/v1/invites/' + h2)).s, 200);
  assert.strictEqual((await call(dr, 'POST', '/v1/invites/revoke', { h: h2 })).s, 200); assert.strictEqual((await call(null, 'GET', '/v1/invites/' + h2)).s, 410);
  ok('الدعوة: يصدرها الأخصائي فقط ويلغيها هو وحده، ويقرأ العميل اسم الأخصائي ومفتاحه (البصمة تطابق) وقائمة الوجبات من الرمز وحده');
  // 4) الانضمام
  assert.strictEqual((await call(cl, 'POST', '/v1/join', { token: 'bad-token', sigPub: cl.sigPub, encPub: cl.encPub })).s, 404);
  const j = await call(cl, 'POST', '/v1/join', { token: tok, sigPub: cl.sigPub, encPub: cl.encPub }); assert.strictEqual(j.s, 200); assert.strictEqual(j.j.did, dr.id); assert.strictEqual(j.j.cid, cl.id);
  assert.strictEqual((await call(cl2, 'POST', '/v1/join', { token: tok, sigPub: cl2.sigPub, encPub: cl2.encPub })).s, 410); assert.strictEqual((await call(null, 'GET', '/v1/invites/' + h)).s, 410);
  ok('الانضمام: رمز خطأ يُرفض، والدعوة تُستعمل مرة واحدة فقط (الثانية 410)');
  // 5) رسائل مشفّرة في الاتجاهين + صندوق الوارد + الإقرار
  let ib = await call(dr, 'GET', '/v1/inbox?after=0'); assert.strictEqual(ib.j.msgs.length, 1); assert.strictEqual(ib.j.msgs[0].kind, 'join'); assert.strictEqual(ib.j.msgs[0].body.cid, cl.id); assert.strictEqual(ib.j.msgs[0].body.label, 'سارة أحمد');
  const intake = { t: 'intake', p: { name: 'سارة أحمد', weight: 72 } };
  assert.strictEqual((await call(cl, 'POST', '/v1/send', { to: dr.id, box: await HXC.seal(dr.encPub, intake) })).s, 200);
  ib = await call(dr, 'GET', '/v1/inbox?after=' + ib.j.msgs[0].id); assert.strictEqual(ib.j.msgs.length, 1); assert.strictEqual(ib.j.msgs[0].from, cl.id); assert.deepStrictEqual(await HXC.open(dr, ib.j.msgs[0].body), intake);
  const stored = env.DB._raw.prepare('SELECT body FROM msgs WHERE sender = ? AND kind = \'e\'').get(cl.id).body; assert(!stored.includes('سارة') && !stored.includes('"weight":72'), 'المحطة تخزّن نصاً مقروءاً!');
  await call(dr, 'POST', '/v1/ack', { upTo: ib.j.msgs[0].id }); assert.strictEqual((await call(dr, 'GET', '/v1/inbox?after=0')).j.msgs.length, 0);
  assert.strictEqual((await call(dr, 'POST', '/v1/send', { to: cl.id, box: await HXC.seal(cl.encPub, { t: 'plan', v: 1 }) })).s, 200);
  const cin = await call(cl, 'GET', '/v1/inbox?after=0'); assert.deepStrictEqual(await HXC.open(cl, cin.j.msgs[0].body), { t: 'plan', v: 1 });
  ok('الرسائل: العميل يرسل للأخصائي والأخصائي للعميل، والمحطة تخزّن نصاً مشفّراً فقط، والإقرار يحذف ما استُلم');
  // 6) العلاقات والتوقيع والوقت
  assert.strictEqual((await call(dr2, 'POST', '/v1/send', { to: cl.id, box: { v: 1 } })).s, 403);
  assert.strictEqual((await call(cl, 'POST', '/v1/send', { to: dr2.id, box: { v: 1 } })).s, 403);
  assert.strictEqual((await call(cl2, 'GET', '/v1/inbox?after=0')).s, 401);
  const forged = await HXC.signReq(dr2, 'GET', '/v1/inbox?after=0', ''); assert.strictEqual((await W.default.fetch(new Request(base + '/v1/inbox?after=0', { headers: { authorization: forged.replace(dr2.id, dr.id) } }), env)).status, 401);
  const old = await HXC.signReq(dr, 'GET', '/v1/inbox?after=0', '', Math.floor(Date.now() / 1000) - 3600); assert.strictEqual((await W.default.fetch(new Request(base + '/v1/inbox?after=0', { headers: { authorization: old } }), env)).status, 401);
  const tamper = await HXC.signReq(dr, 'POST', '/v1/send', JSON.stringify({ to: cl.id, box: { v: 1 } }));
  assert.strictEqual((await W.default.fetch(new Request(base + '/v1/send', { method: 'POST', headers: { authorization: tamper }, body: JSON.stringify({ to: cl.id, box: { v: 2 } }) }), env)).status, 401);
  ok('الحماية: أخصائي آخر لا يراسل عميلاً ليس له، والعميل لا يراسل غير أخصائيه، والتوقيع المزوّر أو القديم أو الجسم المعدَّل يُرفض');
  // 7) الحذف، الحدود، وتقديم تطبيق «زنها»
  assert.strictEqual((await call(dr, 'POST', '/v1/send', { to: cl.id, box: { big: 'x'.repeat(500000) } })).s, 413);
  assert.strictEqual((await call(dr2, 'POST', '/v1/clients/remove', { cid: cl.id })).s, 404);
  assert.strictEqual((await call(dr, 'POST', '/v1/clients/remove', { cid: cl.id })).s, 200); assert.strictEqual((await call(cl, 'GET', '/v1/inbox?after=0')).s, 401);
  const app = await W.default.fetch(new Request(base + '/'), env); assert.strictEqual(app.status, 200); assert(/text\/html/.test(app.headers.get('content-type'))); assert(app.headers.get('content-security-policy').includes("connect-src 'self'"));
  const pre = await W.default.fetch(new Request(base + '/v1/send', { method: 'OPTIONS' }), env); assert.strictEqual(pre.status, 204); assert(pre.headers.get('access-control-allow-headers').includes('authorization'));
  assert.strictEqual((await W.default.fetch(new Request(base + '/v1/health'), { DB: null })).status, 500);
  ok('الحذف: الأخصائي يفصل عميله فتُحذف بياناته ورسائله، والرسالة الضخمة تُرفض، والصفحة الرئيسية تقدّم «زنها» بسياسة أمان صارمة');
  // 8) الإشعارات: مفتاح VAPID ثابت، اشتراك من خدمات معروفة فقط، إشعار بلا محتوى عند push:true، حد زمني، وحذف الاشتراك الميت
  const env2 = { DB: d1() }, W2 = W.default, ctxs = [], ctx = { waitUntil: (pr) => ctxs.push(pr) }; W._test.reset();
  const call2 = async (ident, method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, method, p, body); const r = await W2.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env2, ctx); return { s: r.status, j: await r.json().catch(() => null) }; };
  const k1 = (await call2(null, 'GET', '/v1/push/key')).j.key, k2 = (await call2(null, 'GET', '/v1/push/key')).j.key; assert.strictEqual(k1, k2); assert.strictEqual(HXC.unb64u(k1).length, 65);
  const D = await HXC.genIdentity(), Cl = await HXC.genIdentity(), tk = HXC.token();
  await call2(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' }); await call2(D, 'POST', '/v1/invites', { h: await HXC.tokenHash(tk), label: 'ع' });
  const calls = [], realFetch = globalThis.fetch; let status = 201; globalThis.fetch = async (u, o) => { calls.push({ u: String(u), o }); return new Response(null, { status }); };
  try {
    await call2(Cl, 'POST', '/v1/join', { token: tk, sigPub: Cl.sigPub, encPub: Cl.encPub }); await Promise.all(ctxs.splice(0)); assert.strictEqual(calls.length, 0);
    assert.strictEqual((await call2(null, 'POST', '/v1/push/sub', { ep: 'https://fcm.googleapis.com/fcm/send/abc12345' })).s, 401);
    assert.strictEqual((await call2(Cl, 'POST', '/v1/push/sub', { ep: 'https://evil.example/hook/123456789' })).s, 400);
    const EP = 'https://fcm.googleapis.com/fcm/send/cl-device-123456'; assert.strictEqual((await call2(Cl, 'POST', '/v1/push/sub', { ep: EP })).s, 200);
    await call2(D, 'POST', '/v1/send', { to: Cl.id, box: { v: 1 }, push: false }); await Promise.all(ctxs.splice(0)); assert.strictEqual(calls.length, 0, 'المتابعة الصامتة لا تُرسل إشعاراً');
    await call2(D, 'POST', '/v1/send', { to: Cl.id, box: { v: 1 }, push: true }); await Promise.all(ctxs.splice(0)); assert.strictEqual(calls.length, 1);
    const c0 = calls[0]; assert.strictEqual(c0.u, EP); assert.strictEqual(c0.o.method, 'POST'); assert.strictEqual(c0.o.headers['Content-Length'], '0'); assert(!c0.o.body, 'الإشعار يجب أن يكون بلا محتوى');
    const m = /^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/.exec(c0.o.headers.Authorization); assert(m, c0.o.headers.Authorization); assert.strictEqual(m[4], k1);
    const claims = JSON.parse(Buffer.from(m[2], 'base64url').toString()); assert.strictEqual(claims.aud, 'https://fcm.googleapis.com'); assert(claims.exp > Date.now() / 1000 && /^https:\/\//.test(claims.sub));
    const pk = await crypto.subtle.importKey('raw', HXC.unb64u(k1), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    assert(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pk, HXC.unb64u(m[3]), new TextEncoder().encode(m[1] + '.' + m[2])), 'توقيع VAPID غير صالح');
    await call2(D, 'POST', '/v1/send', { to: Cl.id, box: { v: 2 }, push: true }); await Promise.all(ctxs.splice(0)); assert.strictEqual(calls.length, 1, 'إشعار واحد كل 30 ثانية لكل جهاز');
    env2.DB._raw.prepare('UPDATE push_subs SET last = 0').run(); status = 410; await call2(D, 'POST', '/v1/send', { to: Cl.id, box: { v: 3 }, push: true }); await Promise.all(ctxs.splice(0));
    assert.strictEqual(calls.length, 2); assert.strictEqual(env2.DB._raw.prepare('SELECT COUNT(*) AS n FROM push_subs').get().n, 0, 'الاشتراك المنتهي (410) يُحذف');
    status = 201; await call2(Cl, 'POST', '/v1/push/sub', { ep: EP }); await call2(D, 'POST', '/v1/clients/remove', { cid: Cl.id }); assert.strictEqual(env2.DB._raw.prepare('SELECT COUNT(*) AS n FROM push_subs').get().n, 0);
  } finally { globalThis.fetch = realFetch; }
  ok('الإشعارات: مفتاح VAPID يُولَّد مرة ويبقى، الاشتراك من خدمات معروفة فقط، إشعار بلا محتوى وموقّع عند push فقط، حد 30 ثانية، وحذف الاشتراك المنتهي أو عند فصل العميل');
  // 9) نقل الحساب: يرفعه العميل فقط، يُؤخذ مرة واحدة، والمالك يعرف أنه استُلم؛ والمنتهي يُرفض
  {
    const env3 = { DB: d1() }; W._test.reset(); const c3 = async (ident, method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, method, p, body); const r = await W.default.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env3); return { s: r.status, j: await r.json().catch(() => null) }; };
    const D = await HXC.genIdentity(), Cl = await HXC.genIdentity(), tk = HXC.token(); await c3(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' }); await c3(D, 'POST', '/v1/invites', { h: await HXC.tokenHash(tk), label: 'ع' }); await c3(Cl, 'POST', '/v1/join', { token: tk, sigPub: Cl.sigPub, encPub: Cl.encPub });
    const id = HXC.b64u(new Uint8Array(12).fill(7)), blob = { iv: 'aaa', c: 'bbb' };
    assert.strictEqual((await c3(D, 'POST', '/v1/xfer', { id, blob })).s, 403); assert.strictEqual((await c3(null, 'POST', '/v1/xfer', { id, blob })).s, 401); assert.strictEqual((await c3(Cl, 'POST', '/v1/xfer', { id: 'short', blob })).s, 400);
    assert.strictEqual((await c3(Cl, 'POST', '/v1/xfer', { id, blob })).s, 200); assert.strictEqual((await c3(Cl, 'GET', '/v1/xfer/' + id + '/status')).j.claimed, false);
    assert.strictEqual((await c3(D, 'GET', '/v1/xfer/' + id + '/status')).j.claimed, false, 'الحالة لمالك الحزمة فقط');
    const got = await c3(null, 'GET', '/v1/xfer/' + id); assert.deepStrictEqual(got.j.blob, blob); assert.strictEqual((await c3(null, 'GET', '/v1/xfer/' + id)).s, 410); assert.strictEqual((await c3(Cl, 'GET', '/v1/xfer/' + id + '/status')).j.claimed, true);
    assert.strictEqual(env3.DB._raw.prepare('SELECT blob FROM xfer').get().blob, '', 'الحزمة تُمسح من المحطة فور أخذها');
    const id2 = HXC.b64u(new Uint8Array(12).fill(9)); await c3(Cl, 'POST', '/v1/xfer', { id: id2, blob }); env3.DB._raw.prepare('UPDATE xfer SET exp = 1').run(); assert.strictEqual((await c3(null, 'GET', '/v1/xfer/' + id2)).s, 404);
    assert.strictEqual((await c3(Cl, 'POST', '/v1/xfer', { id: id2, blob: { c: 'x'.repeat(1600000) } })).s, 413);
    ok('نقل الحساب: يرفعه العميل وحده، ويُؤخذ مرة واحدة ثم يُمسح، ويعرف المالك أنه استُلم، والمنتهي أو الضخم يُرفض');
  }
  // 10) خزنة النسخ الاحتياطي: أجزاء ونسخ مرقّمة، كلمة السر (auth) تُفحص، والكتابة لأخصائي مسجّل فقط، وتُحفظ آخر 7 نسخ
  {
    const env4 = { DB: d1() }; W._test.reset(); const c4 = async (ident, method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, method, p, body); const r = await W.default.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env4); return { s: r.status, j: await r.json().catch(() => null) }; };
    const D = await HXC.genIdentity(); await c4(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' });
    const vid = HXC.b64u(new Uint8Array(16).fill(1)), auth = HXC.b64u(new Uint8Array(16).fill(2)), up = (i) => HXC.b64u(new Uint8Array(12).fill(i));
    assert.strictEqual((await c4(null, 'POST', '/v1/vault/head', { vid, auth })).s, 404);
    assert.strictEqual((await c4(null, 'POST', '/v1/vault/put', { vid, auth, up: up(1), idx: 0, n: 1, data: 'x' })).s, 401, 'الكتابة تحتاج أخصائياً مسجّلاً');
    let r = await c4(D, 'POST', '/v1/vault/put', { vid, auth, up: up(1), idx: 1, n: 2, data: 'BBB', dev: 'جهاز 1' }); assert.strictEqual(r.j.done, false); assert.strictEqual((await c4(null, 'POST', '/v1/vault/head', { vid, auth })).j.head, 0);
    r = await c4(D, 'POST', '/v1/vault/put', { vid, auth, up: up(1), idx: 0, n: 2, data: 'AAA', dev: 'جهاز 1' }); assert.deepStrictEqual([r.j.done, r.j.ver], [true, 1]);
    const hd = (await c4(null, 'POST', '/v1/vault/head', { vid, auth })).j; assert.deepStrictEqual([hd.head, hd.vers[0].n, hd.vers[0].size, hd.vers[0].dev], [1, 2, 6, 'جهاز 1']);
    assert.strictEqual((await c4(null, 'POST', '/v1/vault/get', { vid, auth, ver: 1, idx: 1 })).j.data, 'BBB');
    assert.strictEqual((await c4(null, 'POST', '/v1/vault/head', { vid, auth: HXC.b64u(new Uint8Array(16).fill(9)) })).s, 403, 'كلمة سر خاطئة');
    assert.strictEqual((await c4(D, 'POST', '/v1/vault/put', { vid, auth: HXC.b64u(new Uint8Array(16).fill(9)), up: up(2), idx: 0, n: 1, data: 'Z' })).s, 403);
    assert.strictEqual((await c4(D, 'POST', '/v1/vault/put', { vid, auth, up: up(3), idx: 0, n: 1, data: 'x'.repeat(900001) })).s, 413);
    for (let i = 10; i < 18; i++) await c4(D, 'POST', '/v1/vault/put', { vid, auth, up: up(i), idx: 0, n: 1, data: 'v' + i });
    const h2 = (await c4(null, 'POST', '/v1/vault/head', { vid, auth })).j; assert.strictEqual(h2.head, 9); assert.deepStrictEqual(h2.vers.map((v) => v.ver), [9, 8, 7, 6, 5, 4, 3]);
    assert.strictEqual((await c4(null, 'POST', '/v1/vault/get', { vid, auth, ver: 1, idx: 0 })).s, 404); assert.strictEqual(env4.DB._raw.prepare("SELECT COUNT(*) AS n FROM vault_chunks").get().n, 7);
    ok('خزنة النسخ: تُرفع أجزاءً وتكتمل نسخة مرقّمة، كلمة سر النسخ تُفحص قراءةً وكتابة، الكتابة لأخصائي مسجّل، الجزء الضخم يُرفض، وتُحفظ آخر 7 نسخ فقط');
  }
  // 11) التثقيف: منشورات للمراجعين مباشرة، والعامة بانتظار الإدارة، الإعجاب والتعليق، الصور في D1 والفيديو يحتاج R2، ولا يرى العميل منشورات أخصائي آخر الخاصة
  {
    const env5 = { DB: d1() }; W._test.reset();
    const c5 = async (ident, method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, method, p, body); const r = await W.default.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env5); return { s: r.status, j: await r.json().catch(() => null) }; };
    const up = async (ident, type, bytes, e) => { const h = { 'content-type': type }; if (ident) h.authorization = await HXC.signReq(ident, 'POST', '/v1/media', bytes); const r = await W.default.fetch(new Request(base + '/v1/media', { method: 'POST', headers: h, body: bytes }), e || env5); return { s: r.status, j: await r.json().catch(() => null) }; };
    const A = await HXC.genIdentity(), B = await HXC.genIdentity(), ca = await HXC.genIdentity(), cb = await HXC.genIdentity();
    for (const [D, nm] of [[A, 'د. أحمد'], [B, 'د. منى']]) await c5(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: nm });
    for (const [D, C] of [[A, ca], [B, cb]]) { const t = HXC.token(); await c5(D, 'POST', '/v1/invites', { h: await HXC.tokenHash(t), label: 'ع' }); await c5(C, 'POST', '/v1/join', { token: t, sigPub: C.sigPub, encPub: C.encPub }); }
    assert.deepStrictEqual((await c5(A, 'GET', '/v1/me')).j.mod, false); assert.strictEqual((await c5(ca, 'POST', '/v1/mod/claim')).s, 403);
    assert.strictEqual((await c5(A, 'POST', '/v1/mod/claim')).j.mod, true); assert.strictEqual((await c5(B, 'POST', '/v1/mod/claim')).s, 409, 'المشرف واحد');
    // الوسائط
    const img = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3, 4, 5]), u = await up(A, 'image/jpeg', img); assert.strictEqual(u.s, 200);
    const got = await W.default.fetch(new Request(base + u.j.url), env5); assert.strictEqual(got.headers.get('content-type'), 'image/jpeg'); assert.deepStrictEqual(new Uint8Array(await got.arrayBuffer()), img);
    assert.strictEqual((await up(ca, 'image/jpeg', img)).s, 403); assert.strictEqual((await up(A, 'text/html', img)).s, 415); assert.strictEqual((await up(A, 'video/mp4', img)).s, 501, 'الفيديو بلا R2');
    assert.strictEqual((await up(A, 'image/jpeg', new Uint8Array(1200001))).s, 413);
    const bad = { 'content-type': 'image/jpeg', authorization: await HXC.signReq(A, 'POST', '/v1/media', img) }; assert.strictEqual((await W.default.fetch(new Request(base + '/v1/media', { method: 'POST', headers: bad, body: new Uint8Array([9, 9]) }), env5)).status, 401, 'التوقيع على الملف نفسه');
    const R2 = new Map(), env6 = { DB: env5.DB, MEDIA: { put: async (k, v, o) => { R2.set(k, { v: new Uint8Array(v), o }); }, get: async (k) => R2.has(k) ? { body: R2.get(k).v, size: R2.get(k).v.length } : null, delete: async (k) => { R2.delete(k); } } };
    const vv = await up(A, 'video/mp4', new Uint8Array([0, 0, 0, 24, 102, 116]), env6); assert.strictEqual(vv.j.type, 'v'); assert(R2.has('m/' + vv.j.key)); assert.strictEqual((await W.default.fetch(new Request(base + vv.j.url), env6)).headers.get('content-type'), 'video/mp4');
    ok('الوسائط: الأخصائي وحده يرفع، التوقيع على بايتات الملف، الصورة تُحفظ في D1 وتُقدَّم برابطها، الأنواع الأخرى والضخم يُرفض، والفيديو يحتاج R2 (وبه يُحفظ ويُقدَّم)');
    // النشر والظهور
    assert.strictEqual((await c5(ca, 'POST', '/v1/posts', { title: 'x' })).s, 403); assert.strictEqual((await c5(B, 'POST', '/v1/posts', {})).s, 400);
    const pB = (await c5(B, 'POST', '/v1/posts', { kind: 'tip', title: 'نصيحة منى لمراجعيها', body: 'اشرب الماء', scope: 'mine' })).j; assert.strictEqual(pB.status, 'live');
    const pBpub = (await c5(B, 'POST', '/v1/posts', { kind: 'link', title: 'عام من منى', link: 'https://www.youtube.com/watch?v=abcdEFGH123', scope: 'public' })).j; assert.strictEqual(pBpub.status, 'pending');
    const pA = (await c5(A, 'POST', '/v1/posts', { kind: 'image', title: 'طبق صحي', media: [{ key: u.j.key, w: 800, h: 600 }, { key: 'x'.repeat(24) }], scope: 'mine' })).j;
    const pAbad = (await c5(A, 'POST', '/v1/posts', { kind: 'link', title: 'رابط', link: 'https://evil.example/x' })).j; assert.strictEqual((await c5(A, 'GET', '/v1/feed')).j.posts.find((x) => x.id === pAbad.id).link, '', 'يوتيوب فقط');
    let fa = (await c5(ca, 'GET', '/v1/feed')).j.posts.map((x) => x.title); assert(fa.includes('طبق صحي') && !fa.includes('نصيحة منى لمراجعيها') && !fa.includes('عام من منى'), fa);
    let fb = (await c5(cb, 'GET', '/v1/feed')).j.posts.map((x) => x.title); assert(fb.includes('نصيحة منى لمراجعيها') && !fb.includes('طبق صحي') && !fb.includes('عام من منى'), fb);
    const fpA = (await c5(ca, 'GET', '/v1/feed')).j.posts.find((x) => x.id === pA.id); assert.deepStrictEqual(fpA.media, [{ key: u.j.key, t: 'i', w: 800, h: 600 }], 'وسيط غيره لا يُرفق'); assert.strictEqual(fpA.author, 'د. أحمد');
    assert.strictEqual((await c5(ca, 'POST', '/v1/posts/' + pB.id + '/like', { on: 1 })).s, 404, 'منشور أخصائي آخر الخاص');
    let fBd = (await c5(B, 'GET', '/v1/feed')).j; assert(fBd.posts.find((x) => x.id === pBpub.id && x.status === 'pending') && fBd.pending === undefined);
    let fAd = (await c5(A, 'GET', '/v1/feed')).j; assert.strictEqual(fAd.pending, 1); assert(fAd.posts.find((x) => x.id === pBpub.id), 'المشرف يرى المعلّق');
    assert.strictEqual((await c5(B, 'POST', '/v1/mod/review', { id: pBpub.id, ok: 1 })).s, 403);
    assert.strictEqual((await c5(A, 'POST', '/v1/mod/review', { id: pBpub.id, ok: 1 })).j.status, 'live');
    fa = (await c5(ca, 'GET', '/v1/feed')).j.posts.map((x) => x.title); assert(fa.includes('عام من منى'), 'العام يظهر لكل المراجعين بعد الموافقة');
    const rej = (await c5(B, 'POST', '/v1/posts', { title: 'عام مرفوض', scope: 'public' })).j; await c5(A, 'POST', '/v1/mod/review', { id: rej.id, ok: 0, note: 'غير علمي' });
    const rr = (await c5(B, 'GET', '/v1/feed')).j.posts.find((x) => x.id === rej.id); assert.deepStrictEqual([rr.status, rr.note], ['rejected', 'غير علمي']); assert(!(await c5(ca, 'GET', '/v1/feed')).j.posts.some((x) => x.id === rej.id));
    assert.strictEqual((await c5(A, 'POST', '/v1/posts', { title: 'عام من المشرف', scope: 'public' })).j.status, 'live', 'منشور الإدارة العام لا ينتظر');
    ok('النشر: «لمراجعيّ» يظهر لمراجعي الأخصائي فوراً ولا يراه مراجعو غيره، و«عام» ينتظر موافقة الإدارة (تراه وحدها مع العدّاد) ثم يظهر للجميع، والرفض بملاحظة يراها الكاتب فقط، ويوتيوب فقط للروابط');
    // التفاعل
    assert.strictEqual((await c5(ca, 'POST', '/v1/posts/' + pA.id + '/like', { on: 1 })).j.likes, 1); assert.strictEqual((await c5(ca, 'POST', '/v1/posts/' + pA.id + '/like', { on: 1 })).j.likes, 1, 'إعجاب واحد لكل شخص');
    assert.strictEqual((await c5(ca, 'GET', '/v1/feed')).j.posts.find((x) => x.id === pA.id).liked, true);
    const cm = (await c5(ca, 'POST', '/v1/posts/' + pA.id + '/comments', { body: 'شكراً دكتور', name: 'سارة' })).j; await c5(A, 'POST', '/v1/posts/' + pA.id + '/comments', { body: 'بالعافية' });
    assert.strictEqual((await c5(cb, 'POST', '/v1/posts/' + pA.id + '/comments', { body: 'تطفّل' })).s, 404); assert.strictEqual((await c5(ca, 'POST', '/v1/posts/' + pBpub.id + '/comments', { body: 'منشور عام', name: 'سارة' })).s, 200);
    let cs = (await c5(ca, 'GET', '/v1/posts/' + pA.id + '/comments')).j.comments; assert.deepStrictEqual(cs.map((c) => [c.name, c.dr, c.mine]), [['سارة', false, true], ['د. أحمد', true, false]]);
    assert.strictEqual((await c5(B, 'POST', '/v1/comments/' + cm.id + '/delete')).s, 404); assert.strictEqual((await c5(A, 'GET', '/v1/feed')).j.posts.find((x) => x.id === pA.id).comments, 2);
    assert.strictEqual((await c5(A, 'POST', '/v1/comments/' + cm.id + '/delete')).s, 200, 'صاحب المنشور يحذف التعليق'); assert.strictEqual((await c5(A, 'GET', '/v1/feed')).j.posts.find((x) => x.id === pA.id).comments, 1);
    assert.strictEqual((await c5(ca, 'POST', '/v1/posts/' + pA.id + '/like', { on: 0 })).j.likes, 0);
    assert.strictEqual((await c5(B, 'POST', '/v1/posts/' + pA.id + '/delete')).s, 404); assert.strictEqual((await c5(A, 'POST', '/v1/posts/' + pA.id + '/delete')).s, 200);
    assert.strictEqual((await W.default.fetch(new Request(base + u.j.url), env5)).status, 404, 'حذف المنشور يحذف صوره'); assert.strictEqual(env5.DB._raw.prepare('SELECT COUNT(*) AS n FROM comments WHERE pid = ?').get(pA.id).n, 0);
    await c5(ca, 'POST', '/v1/posts/' + pBpub.id + '/like', { on: 1 }); await c5(A, 'POST', '/v1/clients/remove', { cid: ca.id }); assert.deepStrictEqual([(await c5(B, 'GET', '/v1/feed')).j.posts.find((x) => x.id === pBpub.id)].map((x) => [x.likes, x.comments])[0], [0, 0], 'العدّادات تُصحَّح'); assert.strictEqual(env5.DB._raw.prepare('SELECT COUNT(*) AS n FROM comments WHERE uid = ?').get(ca.id).n, 0, 'فصل العميل يحذف تعليقاته');
    ok('التفاعل: إعجاب واحد لكل شخص ويُلغى، التعليق باسم المراجع وتعليق الأخصائي مميّز، لا تعليق على ما لا تراه، صاحب المنشور يحذف التعليقات، وحذف المنشور يحذف صوره وتعليقاته، وفصل العميل يحذف تعليقاته');
  }
  // 12) التذكيرات: العميل يحفظ أوقاته (مقرّبة لربع ساعة)، والمشغّل المجدول يرسل إشعاراً بلا محتوى لمن حان وقته فقط، وعامل الخدمة يعرف أنه تذكير
  {
    const env7 = { DB: d1() }; W._test.reset(); const sent = [], rf = globalThis.fetch; globalThis.fetch = async (u) => { if (String(u).startsWith('https://wger.de/')) return new Response('{}', { status: 503 }); sent.push(String(u)); return new Response(null, { status: 201 }); };      // 2.05: Cron يزامن مكتبة التمارين أيضاً (خارج هذا الاختبار)
    const c7 = async (ident, method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, method, p, body); const r = await W.default.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env7); return { s: r.status, j: await r.json().catch(() => null) }; };
    const D = await HXC.genIdentity(), C1 = await HXC.genIdentity(), C2 = await HXC.genIdentity(); await c7(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' });
    for (const C of [C1, C2]) { const t = HXC.token(); await c7(D, 'POST', '/v1/invites', { h: await HXC.tokenHash(t), label: 'ع' }); await c7(C, 'POST', '/v1/join', { token: t, sigPub: C.sigPub, encPub: C.encPub }); }
    const ep1 = 'https://fcm.googleapis.com/fcm/send/rem-c1-0001', ep2 = 'https://fcm.googleapis.com/fcm/send/rem-c2-0002';
    await c7(C1, 'POST', '/v1/push/sub', { ep: ep1 }); await c7(C2, 'POST', '/v1/push/sub', { ep: ep2 });
    assert.strictEqual((await c7(D, 'POST', '/v1/remind', { mins: [360] })).s, 403);
    assert.deepStrictEqual((await c7(C1, 'POST', '/v1/remind', { mins: [360, 360, 487, 600, -15, 2000, 'x'] })).j.mins, [360, 600], 'ربع ساعة فقط وبلا تكرار');
    await c7(C2, 'POST', '/v1/remind', { mins: [615] });
    const at = (m) => Date.UTC(2026, 9, 19, 0, 0) + m * 60000 + 7000;
    assert.strictEqual(await W.remindTick(env7, at(360)), 1); assert.deepStrictEqual(sent, [ep1]);
    assert.strictEqual((await c7(null, 'GET', '/v1/push/last?ep=' + encodeURIComponent(ep1))).j.kind, 'rem'); assert.strictEqual((await c7(null, 'GET', '/v1/push/last?ep=' + encodeURIComponent(ep2))).j.kind, 'msg');
    assert.strictEqual(await W.default.scheduled({ scheduledTime: at(615) }, env7, null), 1); assert.strictEqual(sent[1], ep2); assert.strictEqual(await W.remindTick(env7, at(375)), 0);
    {      // 2.26 التذكيرات المؤرَّخة: وقت مطلق (ربع ساعة) يصحّي الجوال في يومه فقط، لا كل يوم
      const q = Math.floor(Date.now() / 900000) * 900 + 2 * 86400, r = (await c7(C1, 'POST', '/v1/remind', { mins: [360], ats: [q, q, q + 7, Math.floor(Date.now() / 1000) - 7200, q + 900] })).j;
      assert.deepStrictEqual(r.ats, [q, q + 900], 'ربع ساعة فقط، وبلا ماضٍ وبلا تكرار'); const n0 = sent.length;
      assert.strictEqual(await W.remindTick(env7, (q - 86400) * 1000 + 7000), 0, 'اليوم السابق في نفس الساعة: لا شيء'); assert.strictEqual(await W.remindTick(env7, q * 1000 + 7000), 1);
      assert.strictEqual(await W.remindTick(env7, q * 1000 + 900 * 1000 * 4 + 7000), 0); await c7(C1, 'POST', '/v1/remind', { mins: [], ats: [q] }); assert.strictEqual(env7.DB._raw.prepare("SELECT COUNT(*) AS n FROM remind WHERE mins = '[]' AND ats LIKE ?").get('%' + q + '%').n, 1, 'المؤرَّخ وحده يكفي لبقاء السطر');
    }
    await c7(C1, 'POST', '/v1/remind', { mins: [] }); assert.strictEqual(await W.remindTick(env7, at(600)), 0, 'الإيقاف يحذف التذكيرات');
    await c7(C2, 'POST', '/v1/clients/remove', {}); assert.strictEqual(env7.DB._raw.prepare('SELECT COUNT(*) AS n FROM remind').get().n, 0);
    globalThis.fetch = rf; ok('التذكيرات: للعميل فقط، أوقات بربع ساعة، المشغّل المجدول يُشعر من حان وقته فقط، وعامل الخدمة يعرف أنه تذكير لا رسالة، والإيقاف أو حذف الحساب يمسحها');
  }
  // ---- مجموعات التحدي: نصوص مشفّرة بمفتاح المجموعة، والتحقق بسر ga، والصور مشفّرة وتُخدم من /m
  {
    const gc = await HXC.genIdentity(), gtk = HXC.token(); await call(dr, 'POST', '/v1/invites', { h: await HXC.tokenHash(gtk), label: 'غ' }); assert.strictEqual((await call(gc, 'POST', '/v1/join', { token: gtk, sigPub: gc.sigPub, encPub: gc.encPub })).s, 200);
    const gx = HXC.gNew(), ah = await HXC.gah(gx.ga), g = '/v1/g';
    { const r = await call(gc, 'POST', g + '/new', { gid: gx.gid, ah }); assert.strictEqual(r.s, 403, 'للأخصائي فقط ' + JSON.stringify(r.j)); }
    assert.strictEqual((await call(dr, 'POST', g + '/new', { gid: gx.gid, ah })).s, 200); assert.strictEqual((await call(dr, 'POST', g + '/new', { gid: gx.gid, ah })).s, 409);
    const box = await HXC.gSeal(gx.key, { t: 'm', nm: 'سارة', x: 'صباح الخير 🌞' });
    assert.strictEqual((await call(gc, 'POST', g + '/send', { gid: gx.gid, ga: 'wrong', box })).s, 403, 'سر خاطئ');
    const sr = await call(gc, 'POST', g + '/send', { gid: gx.gid, ga: gx.ga, box }); assert.strictEqual(sr.s, 200);
    const box2 = await HXC.gSeal(gx.key, { t: 'act', tool: 'meal', pts: 10 }); await call(dr, 'POST', g + '/send', { gid: gx.gid, ga: gx.ga, box: box2 });
    const pl = await call(dr, 'POST', g + '/poll', { gid: gx.gid, ga: gx.ga, after: 0 }); assert.strictEqual(pl.j.msgs.length, 2); assert.strictEqual(pl.j.msgs[0].from, gc.id);
    assert(!JSON.stringify(pl.j).includes('صباح'), 'المحطة لا ترى النص'); assert.deepStrictEqual(await HXC.gOpen(gx.key, pl.j.msgs[0].body), { t: 'm', nm: 'سارة', x: 'صباح الخير 🌞' });
    await assert.rejects(HXC.gOpen(HXC.gNew().key, pl.j.msgs[0].body)); assert.strictEqual((await call(gc, 'POST', g + '/poll', { gid: gx.gid, ga: gx.ga, after: pl.j.msgs[1].id })).j.msgs.length, 0);
    const img = new Uint8Array(3000).map((_, i) => i % 251), sealed = await HXC.gSealBytes(gx.key, img), up = await call(gc, 'POST', g + '/media', { gid: gx.gid, ga: gx.ga, c: sealed }); assert.strictEqual(up.s, 200);
    const mr = await W.default.fetch(new Request(base + '/m/' + up.j.key), env), mb = new Uint8Array(await mr.arrayBuffer()); assert.strictEqual(mr.status, 200);
    assert.deepStrictEqual(Array.from(await HXC.gOpenBytes(gx.key, HXC.b64u(mb))), Array.from(img), 'الصورة المشفّرة تُفتح بمفتاح المجموعة فقط');
    assert.strictEqual((await call(gc, 'POST', g + '/media', { gid: gx.gid, ga: 'x', c: sealed })).s, 403);
    ok('مجموعات التحدي: إنشاء للأخصائي فقط، وإرسال/استقبال مشفّر لا تراه المحطة، وسرّ خاطئ يُرفض، والصور مشفّرة وتُفتح بمفتاح المجموعة');
  }
  console.log('\nنجح', n, 'اختبارات المحطة الوسيطة');
})().catch((e) => { console.log('✘', e && e.stack ? e.stack.split('\n').slice(0, 14).join(' | ') : e); process.exit(1); });
