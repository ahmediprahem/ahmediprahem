// 1.91 الموارد والحدود: المحطة تعطي أرقاماً مجمّعة للإدارة فقط (مفتاح سري عبر الوصلة الداخلية)، والإدارة تحسب التنبيهات (70% تنبيه، 90% خطر) وعملاء كل أخصائي
'use strict';
const assert = require('assert'), path = require('path'), fs = require('fs'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const rf = path.join(TMP, 'relay_stats191.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/index.mjs'), rf); const R = await import(fileUrl(rf));
  const renv = { DB: d1(), ADMIN_STATS_KEY: 'k'.repeat(40) }, rcall = (p, h) => R.default.fetch(new Request('https://relay.x' + p, { headers: h || {} }), renv);
  await rcall('/v1/health'); await rcall('/v1/admin/stats', { 'x-admin-key': 'nope' });
  const DB = renv.DB, day = new Date().toISOString().slice(0, 10), T = Math.floor(Date.now() / 1000);
  await DB.prepare("INSERT INTO dietitians (id, sig, enc, name, created, em, cnt, act, rep) VALUES ('d1', '{}', '{}', 'د. سلمى', ?, 'salma@x.com', 42, 30, ?), ('d2', '{}', '{}', 'د. نور', ?, NULL, NULL, NULL, NULL)").bind(T, T, T).run();
  await DB.prepare("INSERT INTO clients (id, did, sig, enc, label, created) VALUES ('c1', 'd1', '{}', '{}', 'x', 1), ('c2', 'd1', '{}', '{}', 'x', 1), ('c3', 'd2', '{}', '{}', 'x', 1)").run();
  await DB.prepare("INSERT INTO vaults (vid, ah, head, owner, created) VALUES ('v1', 'h', 1, 'd1', 1)").run(); await DB.prepare("INSERT INTO vault_chunks (vid, up, idx, data, ts) VALUES ('v1', 'u', 0, ?, 1)").bind('x'.repeat(5000)).run();
  await DB.prepare("INSERT INTO msgs (rcpt, sender, kind, body, ts) VALUES ('c1', 'd1', 'm', ?, 1)").bind('y'.repeat(700)).run();
  for (const [k, v] of [['ai.m.d1.' + day, 58], ['ai.pl.d1.' + day, 20], ['ai.md.d2.' + day, 30], ['ai.img.' + day, 140], ['ai.m.d1.2020-01-01', 99]]) await DB.prepare('INSERT INTO kv (k, v) VALUES (?, ?)').bind(k, String(v)).run();
  assert.strictEqual((await rcall('/v1/admin/stats')).status, 401); assert.strictEqual((await rcall('/v1/admin/stats', { 'x-admin-key': 'k'.repeat(39) + 'j' })).status, 401);
  const st = await (await rcall('/v1/admin/stats', { 'x-admin-key': 'k'.repeat(40) })).json();
  assert.strictEqual(st.storage.vault, 5000); assert.strictEqual(st.storage.msgs, 700); assert.strictEqual(st.linkedTotal, 3);
  const s1 = st.dietitians.find((d) => d.em === 'salma@x.com'); assert.deepStrictEqual([s1.cnt, s1.act, s1.linked, s1.vault], [42, 30, 2, 5000]);
  assert.strictEqual(st.ai.m.used, 58); assert.strictEqual(st.ai.m.maxPct, 97); assert.strictEqual(st.ai.m.top, 'salma@x.com'); assert.strictEqual(st.ai.img.used, 140); assert.strictEqual(st.ai.md.maxPct, 75);
  assert(!JSON.stringify(st).includes('"body"') && !JSON.stringify(st).includes('yyyy'));
  ok('المحطة: /v1/admin/stats بالمفتاح السري فقط (الخاطئ 401)، تعطي المساحة لكل وظيفة، وعملاء كل أخصائي (المبلَّغ + المرتبطون بزنها + خزنته)، واستهلاك الذكاء الاصطناعي اليوم لكل خدمة (لا أيام سابقة)، بلا أي محتوى');
  // الإدارة عبر الوصلة الداخلية
  const af = path.join(TMP, 'admin_stats191.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/index.mjs'), af); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/billing.mjs'), path.join(path.dirname(af), 'billing.mjs')); const A = await import(fileUrl(af)); A._test.reset(); A._test.setVerifier(async () => ({ email: 'owner@x.com' }));
  const aenv = { DB: d1(), OWNER_EMAIL: 'owner@x.com', ADMIN_STATS_KEY: 'k'.repeat(40), RELAY: { fetch: (u, i) => R.default.fetch(new Request(u, i), renv) } };
  const acall = async (p) => { const r = await A.default.fetch(new Request('https://admin.x' + p), aenv); return r.json(); };
  await acall('/api/me'); await aenv.DB.prepare("INSERT INTO specialists (email, name, exp, status, created, devmax) VALUES ('salma@x.com', 'د. سلمى', 0, 'active', 1, 2), ('nour@x.com', 'د. نور', 0, 'trial', 1, 2)").run();
  const res = await acall('/api/resources'); assert(res.ok && res.relay && res.plan === 'free');
  const lv = Object.fromEntries(res.alerts.map((a) => [a.key, a.level])); assert.strictEqual(lv['ai.m'], 'crit'); assert.strictEqual(lv['ai.img'], 'crit'); assert.strictEqual(lv['ai.md'], 'warn'); assert(!lv['ai.pl'] && !lv.relaydb);
  assert(res.meters.find((m) => m.key === 'req').known === false, 'بلا مفتاح الإحصاءات تظهر «غير مربوطة»');
  ok('الإدارة: «الموارد والحدود» عبر الوصلة الداخلية؛ التنبيهات بمستويين (97% خطر، 75% تنبيه، 50% لا شيء)، وطلبات الخادم «غير مربوطة» حتى يُضاف مفتاح الإحصاءات');
  const sp = (await acall('/api/specialists')).specialists; assert.deepStrictEqual(sp.find((x) => x.email === 'salma@x.com').clients, { total: 42, active: 30, linked: 2, at: st.dietitians.find((d) => d.em === 'salma@x.com').rep }); assert.strictEqual(sp.find((x) => x.email === 'nour@x.com').clients, null);
  const ov = await acall('/api/overview'); assert.deepStrictEqual([ov.clients.total, ov.clients.active, ov.clients.reported, ov.clients.linked], [42, 30, 1, 3]); assert(ov.alerts.length >= 3);
  ok('عملاء كل أخصائي في القائمة (الكل والنشطون والمرتبطون بزنها)، ومجموعهم في «نظرة عامة» مع التنبيهات؛ ومن لم يبلّغ بعد يظهر بلا رقم');
  // 1.92 مستخدمو «زنها»: آخر ظهور بالفئات، وتابع لأي أخصائي، بأسماء الدعوة فقط
  await DB.prepare("UPDATE clients SET last = ? WHERE id = 'c1'").bind(T - 3600).run(); await DB.prepare("UPDATE clients SET last = ? WHERE id = 'c2'").bind(T - 40 * 86400).run();
  const st2 = await (await rcall('/v1/admin/stats', { 'x-admin-key': 'k'.repeat(40) })).json(); assert.deepStrictEqual(st2.zusers.counts, { total: 3, today: 1, week: 1, idle7: 1, idle30: 1, unknown: 1 });
  assert.deepStrictEqual(Object.keys(st2.zusers.list[0]).sort(), ['created', 'last', 'name', 'spec']); assert.strictEqual(st2.zusers.list[0].spec, 'salma@x.com');
  A._test.reset(); const zu = await acall('/api/zusers'); assert(zu.linked); assert.strictEqual(zu.list.find((u) => u.last === T - 3600).spec, 'د. سلمى'); assert.strictEqual(zu.bySpec.find((z) => z.spec === 'د. سلمى').total, 2);
  ok('1.92 مستخدمو «زنها»: الكل، ودخلوا اليوم، وخلال أسبوع، وغائبون أكثر من أسبوع/شهر، ومن لم يُسجَّل بعد؛ وكل مستخدم باسمه وأخصائيه وآخر ظهوره فقط (لا حقول أخرى)');
  delete aenv.RELAY; const res2 = await acall('/api/resources'); assert(res2.ok && !res2.relay); ok('بلا وصلة المحطة: الصفحة تعمل بما تعرفه (قاعدة الإدارة والنسخ) بلا خطأ');
  console.log('\nنجح', n, 'اختبارات الموارد والحدود 1.91');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
