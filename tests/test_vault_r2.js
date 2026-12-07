// 2.36 خزنة النسخ في R2: الكتابة والقراءة عبر R2 مع علامة في D1، حذف النسخ القديمة والرفع الناقص من R2، النقل التدريجي بالـCron وتحققه، والرجوع إلى D1
'use strict';
const assert = require('assert'), path = require('path'), HXC = require('../src/hx_crypto.js'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const r2 = (opt) => {
  const M = new Map(), o = opt || {};
  return {
    M, put: async (k, v) => { M.set(k, o.corrupt ? String(v) + '!' : String(v)); },
    get: async (k) => M.has(k) ? { text: async () => M.get(k), size: M.get(k).length } : null,
    delete: async (k) => { (Array.isArray(k) ? k : [k]).forEach((x) => M.delete(x)); }
  };
};
(async () => {
  const W = await import(path.resolve(__dirname, '../worker/relay/index.mjs')), base = 'https://relay.example';
  const mk = (env) => async (ident, method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' }; if (ident) h.authorization = await HXC.signReq(ident, method, p, body); const r = await W.default.fetch(new Request(base + p, { method, headers: h, body: method === 'POST' ? body : undefined }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
  const vid = HXC.b64u(new Uint8Array(16).fill(1)), auth = HXC.b64u(new Uint8Array(16).fill(2)), up = (i) => HXC.b64u(new Uint8Array(12).fill(i));
  const rows = (env) => env.DB._raw.prepare('SELECT up, idx, data FROM vault_chunks ORDER BY up, idx').all();

  // 1) مع R2: الجزء في R2 وD1 فيها العلامة فقط، والقراءة والحجم كما كانا
  const env = { DB: d1(), MEDIA: r2() }, c = mk(env); W._test.reset();
  const D = await HXC.genIdentity(); await c(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' });
  await c(D, 'POST', '/v1/vault/put', { vid, auth, up: up(1), idx: 1, n: 2, data: 'BBBB' });
  let r = await c(D, 'POST', '/v1/vault/put', { vid, auth, up: up(1), idx: 0, n: 2, data: 'AAA' }); assert.deepStrictEqual([r.j.done, r.j.ver], [true, 1]);
  assert.deepStrictEqual(rows(env).map((x) => x.data), ['@r2:3', '@r2:4'], 'D1 تحفظ العلامة فقط');
  assert.strictEqual(env.MEDIA.M.get('v/' + vid + '/' + up(1) + '/0'), 'AAA');
  assert.strictEqual((await c(null, 'POST', '/v1/vault/head', { vid, auth })).j.vers[0].size, 7, 'الحجم الحقيقي لا طول العلامة');
  assert.strictEqual((await c(null, 'POST', '/v1/vault/get', { vid, auth, ver: 1, idx: 1 })).j.data, 'BBBB');
  ok('مع R2: الجزء يُكتب في R2 وD1 فيها علامة بالطول فقط، والقراءة والحجم كما هما');

  // 2) الاحتفاظ بآخر 7 نسخ يحذف من R2 أيضاً، والرفع الناقص بعد يوم يُحذف من الاثنين
  for (let i = 10; i < 18; i++) await c(D, 'POST', '/v1/vault/put', { vid, auth, up: up(i), idx: 0, n: 1, data: 'v' + i });
  assert.strictEqual(env.MEDIA.M.size, 7, 'R2 فيها آخر 7 نسخ فقط'); assert.strictEqual(rows(env).length, 7);
  assert.strictEqual((await c(null, 'POST', '/v1/vault/get', { vid, auth, ver: 1, idx: 0 })).s, 404);
  await c(D, 'POST', '/v1/vault/put', { vid, auth, up: up(30), idx: 0, n: 2, data: 'half' }); assert.strictEqual(env.MEDIA.M.size, 8);
  env.DB._raw.prepare("UPDATE vault_chunks SET ts = 1 WHERE data = '@r2:4' AND up = ?").run(up(30));
  await c(D, 'POST', '/v1/vault/put', { vid, auth, up: up(31), idx: 0, n: 1, data: 'v31' });
  assert(!env.MEDIA.M.has('v/' + vid + '/' + up(30) + '/0'), 'الرفع الناقص القديم يُحذف من R2'); assert.strictEqual(env.MEDIA.M.size, 7);
  ok('آخر 7 نسخ فقط في R2 وD1 معاً، والرفع الناقص منذ يوم يُحذف من الاثنين');

  // 3) النقل التدريجي: أجزاء قديمة في D1 تنتقل بالـCron مع تحقق، والإحصاء يعرف الشكلين
  const e2 = { DB: d1() }, c2 = mk(e2); W._test.reset(); await c2(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' });
  for (let i = 1; i <= 3; i++) await c2(D, 'POST', '/v1/vault/put', { vid, auth, up: up(i), idx: 0, n: 1, data: 'old' + i });
  assert.deepStrictEqual(rows(e2).map((x) => x.data), ['old1', 'old2', 'old3'], 'بلا R2 يبقى كل شيء في D1 كما كان');
  assert.strictEqual(await W.vMove(e2), 0, 'بلا R2 لا نقل');
  e2.MEDIA = r2({ corrupt: true }); assert.strictEqual(await W.vMove(e2), 0, 'القراءة لا تطابق: لا يُمسح شيء من D1'); assert.deepStrictEqual(rows(e2).map((x) => x.data), ['old1', 'old2', 'old3']);
  e2.MEDIA = r2(); assert.strictEqual(await W.vMove(e2, 2), 2); assert.strictEqual(await W.default.scheduled({ scheduledTime: Date.now() }, e2, null) !== undefined, true);
  assert.deepStrictEqual(rows(e2).map((x) => x.data), ['@r2:4', '@r2:4', '@r2:4'], 'الدورة الثانية (Cron) تكمل الباقي');
  assert.strictEqual((await c2(null, 'POST', '/v1/vault/get', { vid, auth, ver: 2, idx: 0 })).j.data, 'old2');
  ok('النقل التدريجي: يكتب في R2 ويقرأ للتحقق قبل تفريغ D1، والقراءة الخاطئة لا تمسح شيئاً، والـCron يكمل');

  // 4) الرجوع: VAULT_STORE=d1 يكتب الجديد في D1 ويعيد القديم من R2، ثم تُحذف نسخة R2
  e2.VAULT_STORE = 'd1'; await c2(D, 'POST', '/v1/vault/put', { vid, auth, up: up(4), idx: 0, n: 1, data: 'new4' });
  assert.strictEqual(rows(e2).find((x) => x.up === up(4)).data, 'new4');
  assert.strictEqual(await W.vMove(e2), 3); assert.deepStrictEqual(rows(e2).map((x) => x.data), ['old1', 'old2', 'old3', 'new4']); assert.strictEqual(e2.MEDIA.M.size, 0);
  assert.strictEqual((await c2(null, 'POST', '/v1/vault/get', { vid, auth, ver: 1, idx: 0 })).j.data, 'old1');
  ok('الرجوع إلى D1 بمتغير واحد: الجديد في D1 والقديم يرجع من R2 ثم يُحذف منها');

  // 5) جزء مفقود من R2 يُبلَّغ 404 لا بيانات خاطئة
  env.MEDIA.M.clear(); assert.strictEqual((await c(null, 'POST', '/v1/vault/get', { vid, auth, ver: 9, idx: 0 })).s, 404);
  ok('جزء مفقود من R2 يعطي «جزء مفقود» لا بيانات خاطئة');
  // 6) 2.37 الفحوص والصوت: في R2 مع صف صغير في D1، الفحص 14 يوماً والصوت 7، والحذف والانتهاء يحذفان من R2
  {
    const e3 = { DB: d1(), MEDIA: r2() }, c3 = mk(e3); W._test.reset(); await c3(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' });
    const doc = (await c3(D, 'POST', '/v1/vm/put', { i: 0, d: 1, c: 'DOC0' })).j.k; await c3(D, 'POST', '/v1/vm/put', { k: doc, i: 1, c: 'DOC1' });
    const voc = (await c3(D, 'POST', '/v1/vm/put', { i: 0, c: 'VOICE' })).j.k;
    const md = (k, i) => e3.DB._raw.prepare('SELECT type, store, data FROM media WHERE key = ?').get('v.' + k + '.' + i);
    assert.deepStrictEqual([md(doc, 0).type, md(doc, 1).type, md(voc, 0).type], ['doc/enc', 'doc/enc', 'audio/enc'], 'الجزء التالي يرث نوع الفحص');
    assert.deepStrictEqual([md(doc, 0).store, md(doc, 0).data], ['r2', null], 'D1 بلا بيانات'); assert.strictEqual(e3.MEDIA.M.get('vm/v.' + doc + '.1'), 'DOC1');
    assert.strictEqual((await c3(D, 'POST', '/v1/vm/get', { k: doc, i: 1 })).j.c, 'DOC1');
    const age = (k, d) => e3.DB._raw.prepare('UPDATE media SET created = created - ? WHERE key LIKE ?').run(d * 86400, 'v.' + k + '.%');
    age(doc, 10); age(voc, 10); assert.strictEqual((await c3(D, 'POST', '/v1/vm/get', { k: doc, i: 0 })).j.c, 'DOC0', 'الفحص باقٍ بعد 10 أيام'); assert.strictEqual((await c3(D, 'POST', '/v1/vm/get', { k: voc, i: 0 })).s, 404, 'الصوت بعد 7 أيام ينتهي');
    await W.default.scheduled({ scheduledTime: Date.now() }, e3, null); assert(!e3.MEDIA.M.has('vm/v.' + voc + '.0') && !md(voc, 0), 'الصوت المنتهي يُحذف من R2 وD1'); assert(e3.MEDIA.M.has('vm/v.' + doc + '.0'));
    age(doc, 5); await W.default.scheduled({ scheduledTime: Date.now() }, e3, null); assert.strictEqual(e3.MEDIA.M.size, 0, 'الفحص بعد 15 يوماً يُحذف'); assert(!md(doc, 0));
    const d2 = (await c3(D, 'POST', '/v1/vm/put', { i: 0, d: 1, c: 'X' })).j.k; assert.strictEqual((await c3(D, 'POST', '/v1/vm/del', { k: d2 })).s, 200); assert.strictEqual(e3.MEDIA.M.size, 0); assert(!md(d2, 0));
    const e4 = { DB: d1() }, c4 = mk(e4); W._test.reset(); await c4(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' }); const k4 = (await c4(D, 'POST', '/v1/vm/put', { i: 0, d: 1, c: 'OLD' })).j.k;
    assert.strictEqual(e4.DB._raw.prepare('SELECT data FROM media').get().data, 'OLD', 'بلا R2 كما كان'); assert.strictEqual((await c4(D, 'POST', '/v1/vm/get', { k: k4, i: 0 })).j.c, 'OLD');
    const kk = (await c3(D, 'POST', '/v1/vm/put', { i: 0, d: 2, c: 'KEEP' })).j.k; assert.strictEqual(md(kk, 0).type, 'doc/keep'); age(kk, 400); await W.default.scheduled({ scheduledTime: Date.now() }, e3, null);
    assert.strictEqual((await c3(D, 'POST', '/v1/vm/get', { k: kk, i: 0 })).j.c, 'KEEP', '2.38 نسخة الأخصائي دائمة');
    const Cl = await HXC.genIdentity(), cc = (await c3(Cl, 'POST', '/v1/vm/put', { i: 0, d: 2, c: 'Z' })); if (cc.s === 200) assert.notStrictEqual(md(cc.j.k, 0).type, 'doc/keep', 'العميل لا يصنع نسخة دائمة');
    ok('الفحوص والصوت في R2: الفحص 14 يوماً والصوت 7، والانتهاء والحذف يمسحان من R2 وD1، وبلا R2 كما كان');
  }
  // 7) 2.43 نسخة العميل: للعميل فقط، حد الحجم والإيقاع، نسختين بالتبادل في R2، وتنحذف لما العميل يتفصل
  {
    const e5 = { DB: d1(), MEDIA: r2() }, c5 = mk(e5); W._test.reset(); await c5(D, 'POST', '/v1/register', { sigPub: D.sigPub, encPub: D.encPub, name: 'د' });
    const tok = HXC.token(), h = await HXC.tokenHash(tok); await c5(D, 'POST', '/v1/invites', { h, label: 'ع' }); const Cl = await HXC.genIdentity(); assert.strictEqual((await c5(Cl, 'POST', '/v1/join', { token: tok, sigPub: Cl.sigPub, encPub: Cl.encPub })).s, 200);
    const b = { iv: 'A'.repeat(16), c: 'x'.repeat(500), rh: 'R'.repeat(43) };
    assert.strictEqual((await c5(D, 'POST', '/v1/cbk/put', b)).s, 403, 'للعميل فقط'); assert.strictEqual((await c5(null, 'POST', '/v1/cbk/put', b)).s, 401);
    assert.strictEqual((await c5(Cl, 'POST', '/v1/cbk/put', { ...b, rh: 'short' })).s, 400); assert.strictEqual((await c5(Cl, 'POST', '/v1/cbk/put', { ...b, c: 'x'.repeat(2000001) })).s, 413);
    assert.strictEqual((await c5(Cl, 'POST', '/v1/cbk/put', b)).s, 200); assert.strictEqual((await c5(Cl, 'POST', '/v1/cbk/put', b)).s, 429, 'نسخة كل 5 دقائق');
    e5.DB._raw.prepare("UPDATE kv SET v = json_set(v, '$.at', 1) WHERE k = ?").run('cbk.' + Cl.id); assert.strictEqual((await c5(Cl, 'POST', '/v1/cbk/put', { ...b, c: 'y'.repeat(10) })).s, 200);
    assert.deepStrictEqual([...e5.MEDIA.M.keys()].sort(), ['cb/' + Cl.id + '/a', 'cb/' + Cl.id + '/b']); assert(JSON.parse(e5.MEDIA.M.get('cb/' + Cl.id + '/b')).c === 'y'.repeat(10));
    assert.strictEqual((await c5(D, 'POST', '/v1/clients/remove', { cid: Cl.id })).s, 200); assert.strictEqual(e5.MEDIA.M.size, 0); assert(!e5.DB._raw.prepare("SELECT 1 FROM kv WHERE k LIKE 'cbk.%'").get());
    ok('2.43 نسخة العميل: للعميل فقط، حد الحجم ونسخة كل 5 دقائق، آخر نسختين بالتبادل في R2، وتنحذف كلها لما يتفصل');
  }
  console.log('\nكل اختبارات خزنة R2 نجحت:', n);
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
