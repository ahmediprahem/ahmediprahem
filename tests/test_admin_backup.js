// إدارة «زنها» 0.2: نسخ خارج القاعدة (R2)، تنزيل، استرجاع كامل بلقطة أمان، وسجل إصدارات كل مفتاح للتراجع — R2 مُحاكاة في الذاكرة
'use strict';
const assert = require('assert'), path = require('path'), fs = require('fs'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
function r2() {   // حاوية R2 مبسّطة بالواجهة نفسها (put/get/list/delete) مع قفل اختياري لبادئة
  const m = new Map(), locked = new Set();
  return { m, locked,
    put: async (k, v, o) => { m.set(k, { v: String(v), meta: (o && o.customMetadata) || {}, up: new Date() }); },
    get: async (k) => { const x = m.get(k); return x ? { text: async () => x.v, customMetadata: x.meta } : null; },
    list: async ({ prefix }) => ({ objects: [...m.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: m.get(k).v.length, uploaded: m.get(k).up })) }),
    delete: async (k) => { if ([...locked].some((p) => k.startsWith(p))) throw new Error('locked'); m.delete(k); } };
}
(async () => {
  const wf = path.join(TMP, 'admin_worker_bk.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/index.mjs'), wf); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/billing.mjs'), path.join(path.dirname(wf), 'billing.mjs'));
  const W = await import(fileUrl(wf) + '?bk'); W._test.reset(); W._test.setVerifier(async (req) => { const e = req.headers.get('x-who'); return e ? { email: e } : null; });
  const BK = r2(), env = { DB: d1(), ACCESS_TEAM: 't', ACCESS_AUD: 'a', OWNER_EMAIL: 'owner@gmail.com', BK };
  const call = async (who, method, p, body) => { const h = { 'x-who': who }; if (body !== undefined) h['content-type'] = 'application/json'; const r = await W.default.fetch(new Request('https://admin.example' + p, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }), env); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) { } return { s: r.status, j, t, cd: r.headers.get('content-disposition') }; };
  const O = 'owner@gmail.com', box = (x) => ({ _e: 1, iv: 'iv' + x, ct: 'ct' + x });
  assert.strictEqual((await call(O, 'GET', '/api/me')).s, 200);
  await call(O, 'POST', '/api/members', { email: 'helper@gmail.com', role: 'admin' });
  await call(O, 'PUT', '/api/store/users', { v: box(1), ver: 0 }); await call(O, 'PUT', '/api/store/users', { v: box(2), ver: 1 }); await call(O, 'PUT', '/api/store/users', { v: box(3), ver: 2 });
  await call(O, 'POST', '/api/specialists', { email: 'dr.a@gmail.com', name: 'د. أ' }); await env.DB.prepare("ALTER TABLE specialists ADD COLUMN wa TEXT").run().catch(() => { }); await env.DB.prepare("UPDATE specialists SET wa = '+201001234567' WHERE email = 'dr.a@gmail.com'").run();
  // 1) النسخة اليومية تذهب للقاعدة وخارجها
  const id = await W.default.scheduled({}, env, {}); assert(id > 0); const day = new Date().toISOString().slice(0, 10), mon = day.slice(0, 7);
  assert(BK.m.has('daily/' + day + '.json') && BK.m.has('monthly/' + mon + '.json')); const snap = JSON.parse(BK.m.get('daily/' + day + '.json').v);
  assert.strictEqual(snap.app, 'zenha-admin'); assert.strictEqual(snap.store[0].k, 'users'); assert.strictEqual(snap.specialists[0].email, 'dr.a@gmail.com'); assert(snap.audit.length > 0);
  assert(/^[0-9a-f]{64}$/.test(BK.m.get('daily/' + day + '.json').meta.sha256));
  const h = await (await W.default.fetch(new Request('https://admin.example/health'), env)).json(); assert.strictEqual(h.offsite, true); assert.strictEqual(h.ver, '0.9');
  ok('النسخة اليومية: في القاعدة وفي R2 (daily + monthly) ببصمة SHA-256، وتشمل التخزين المشفّر والأعضاء والأخصائيين وسجل التدقيق، و/health يعلن offsite');
  // 2) القائمة والتنزيل للمالك وحده
  const m1 = await call(O, 'POST', '/api/backup'); assert(m1.j.r2 && /^manual\//.test(m1.j.r2)); const L = await call(O, 'GET', '/api/backups');
  assert.strictEqual(L.j.backups.length, 2); assert(L.j.r2.length >= 3 && L.j.offsite);
  const d = await call(O, 'GET', '/api/backups/' + id); assert(/attachment/.test(d.cd)); assert.strictEqual(JSON.parse(d.t).app, 'zenha-admin');
  const d2 = await call(O, 'GET', '/api/backups/r2?key=' + encodeURIComponent('daily/' + day + '.json')); assert(/attachment/.test(d2.cd));
  assert.strictEqual((await call(O, 'GET', '/api/backups/r2?key=' + encodeURIComponent('../secret.json'))).s, 400);
  for (const [m, p] of [['GET', '/api/backups'], ['GET', '/api/backups/' + id], ['POST', '/api/restore'], ['GET', '/api/store-hist/users']]) assert.strictEqual((await call('helper@gmail.com', m, p, m === 'POST' ? {} : undefined)).s, 403, p);
  ok('قائمة النسخ (القاعدة + R2) وتنزيل أي نسخة بملف، للمالك وحده (المدير الكامل يُرفض 403)، ومسار R2 محمي من التلاعب');
  // 3) سجل الإصدارات والتراجع عن تعديل واحد
  const H = await call(O, 'GET', '/api/store-hist/users'); assert.deepStrictEqual(H.j.rows.map((r) => r.ver), [2, 1]);
  const u = await call(O, 'POST', '/api/store-hist/' + H.j.rows[1].id + '/restore'); assert.strictEqual(u.j.ver, 4);
  const g = await call(O, 'GET', '/api/store/users'); assert.deepStrictEqual(g.j.v, box(1)); assert.strictEqual((await call(O, 'GET', '/api/store-hist/users')).j.rows[0].ver, 3);
  ok('سجل إصدارات كل مفتاح: التراجع إلى إصدار سابق يحفظ الحالي في السجل أولاً (لا شيء يضيع)');
  // 4) الاسترجاع الكامل
  assert.strictEqual((await call(O, 'POST', '/api/restore', { id })).s, 400, 'بلا تأكيد');
  await call(O, 'DELETE', '/api/specialists/dr.a@gmail.com'); await call(O, 'DELETE', '/api/members/helper@gmail.com'); await call(O, 'DELETE', '/api/store/users');
  assert.strictEqual((await call(O, 'GET', '/api/store/users')).j.v, null);
  const R = await call(O, 'POST', '/api/restore', { key: 'daily/' + day + '.json', confirm: 'استرجاع' }); assert.strictEqual(R.s, 200, R.t); assert(R.j.safety > 0);
  const g2 = await call(O, 'GET', '/api/store/users'); assert.deepStrictEqual(g2.j.v, box(3)); assert(g2.j.ver > 1000);
  assert.strictEqual((await call(O, 'GET', '/api/specialists')).j.specialists[0].email, 'dr.a@gmail.com'); assert.strictEqual((await call(O, 'GET', '/api/specialists')).j.specialists[0].wa, '+201001234567', 'الاسترجاع يعيد رقم الواتساب'); assert.strictEqual((await call('helper@gmail.com', 'GET', '/api/me')).s, 200);
  assert.strictEqual((await call(O, 'GET', '/api/me')).j.me.role, 'owner');
  const pre = JSON.parse((await call(O, 'GET', '/api/backups/' + R.j.safety)).t); assert.strictEqual(pre.label, 'pre-restore'); assert.strictEqual(pre.store.length, 0);
  assert.strictEqual((await call(O, 'PUT', '/api/store/users', { v: box(9), ver: 4 })).s, 409, 'متصفح على إصدار قديم لا يكتب فوق المسترجَع');
  ok('بعد حذف بالخطأ: «استرجاع» من نسخة R2 يعيد البيانات والأخصائيين والأعضاء، ويبقى المالك، ولقطة أمان تُؤخذ قبله، والمتصفحات القديمة تُرفض 409');
  const bad = await call(O, 'POST', '/api/restore', { data: { store: [{ k: 'users', v: JSON.stringify({ plain: 'x' }) }], members: [] }, confirm: 'استرجاع' }); assert.strictEqual(bad.s, 400);
  ok('ملف استرجاع فيه محتوى غير مشفّر يُرفض');
  // 5) التدوير والقفل
  for (let i = 0; i < 40; i++) BK.m.set('daily/2020-01-' + String(i).padStart(2, '0') + '.json', { v: '{}', meta: {}, up: new Date(2020, 0, 1) });
  BK.locked.add('monthly/'); await W.default.scheduled({}, env, {}); assert.strictEqual([...BK.m.keys()].filter((k) => k.startsWith('daily/')).length, 35);
  ok('التدوير: يبقى 35 يومية و13 شهرية و50 يدوية، وما يحميه قفل الحاوية لا يوقف النسخة');
  const A = await call(O, 'GET', '/api/audit'); assert(['restore', 'store.undo', 'backup.download'].every((a) => A.j.rows.some((r) => r.action === a))); ok('الاسترجاع والتراجع والتنزيل في سجل التدقيق');
  // 0.3 «نظرة عامة» بأرقام حقيقية
  const T = Math.floor(Date.now() / 1000), ins = (e, st, exp, cr, wa, by) => env.DB.prepare('INSERT INTO specialists (email, name, exp, status, lic, created, updated, updated_by, note, devmax, wa) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, 2, ?)').bind(e, e.split('@')[0], exp, st, cr, cr, by, '', wa).run();
  await ins('t1@x.com', 'trial', T + 2 * 86400, T - 86400, '+201001234567', 'google-trial'); await ins('t2@x.com', 'trial', T - 86400, T - 20 * 86400, null, 'google-trial'); await ins('p1@x.com', 'active', T + 300 * 86400, T - 40 * 86400, '+966501234567', O); await ins('o1@x.com', 'off', 0, T - 50 * 86400, null, O);
  const ov = await call(O, 'GET', '/api/overview'); const c = ov.j.counts; assert.strictEqual(ov.s, 200);
  assert.deepStrictEqual([c.trial, c.trial_ended, c.active, c.off, c.wa], [1, 1, 2, 1, 3], JSON.stringify(c)); assert.deepStrictEqual(ov.j.soon.map((x) => x.email), ['t1@x.com']); assert.strictEqual(ov.j.soon[0].wa, '+201001234567');
  assert.strictEqual(ov.j.months.length, 6); assert(ov.j.months[5].signups >= 1); assert(ov.j.recent.some((x) => x.email === 't1@x.com')); assert(ov.j.backup.last > 0 && ov.j.backup.offsite);
  assert.strictEqual((await call('nobody@x.com', 'GET', '/api/overview')).s, 403); assert((await call(O, 'GET', '/api/specialists')).j.specialists.some((x) => x.wa === '+966501234567'));
  ok('«نظرة عامة»: حالات الأخصائيين (تجربة، انتهت تجربته، نشط، موقوف)، ومن تنتهي رخصته خلال 7 أيام مع واتسابه، والتسجيلات 6 أشهر، وآخر نسخة؛ وقائمة الأخصائيين تحمل الواتساب');
  console.log('\nنجح', n, 'اختبارات النسخ والاسترجاع ولوحة المالك في إدارة زنها 0.3');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
