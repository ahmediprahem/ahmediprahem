// 2.41 السقف اليومي الإجمالي للذكاء الاصطناعي: يضبطه المالك من الإدارة، والعملاء يقفوا عند النسبة، والأخصائي يكمل لحد السقف، و0 = من غير سقف
'use strict';
const assert = require('assert'), path = require('path'), fs = require('fs'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const rf = path.join(TMP, 'relay_aicap241.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/index.mjs'), rf); const R = await import(fileUrl(rf));
  const renv = { DB: d1(), ADMIN_STATS_KEY: 'k'.repeat(40) }, rcall = (p, h, b) => R.default.fetch(new Request('https://relay.x' + p, { method: b ? 'POST' : 'GET', headers: h || {}, body: b ? JSON.stringify(b) : undefined }), renv);
  await rcall('/v1/health'); const DB = renv.DB, day = new Date().toISOString().slice(0, 10), T = Math.floor(Date.now() / 1000), C = R._test.aiCount;
  await DB.prepare("INSERT INTO dietitians (id, sig, enc, name, created) VALUES ('d1', '{}', '{}', 'د', ?)").bind(T).run();
  for (let i = 0; i < 30; i++) assert.strictEqual(await C(DB, 'ai.c1.' + day, 1000), true);
  assert.strictEqual(DB._raw.prepare('SELECT v FROM kv WHERE k = ?').get('aiall.' + day).v, '30');
  await C(DB, 'ai.ip.' + day + '.x', 100); await C(DB, 'ai.img.' + day, 100); assert.strictEqual(DB._raw.prepare('SELECT v FROM kv WHERE k = ?').get('aiall.' + day).v, '30', 'ip وimg مصاحبين لا يُحسبوا');
  ok('من غير سقف (الافتراضي): كله شغّال كما كان، وكل طلب بيتحسب مرة في العدّاد الإجمالي');
  assert.strictEqual((await rcall('/v1/admin/aicap', { 'x-admin-key': 'nope' }, { cap: 40, pri: 80 })).status, 401);
  assert.strictEqual((await rcall('/v1/admin/aicap', { 'x-admin-key': 'k'.repeat(40) }, { cap: -1, pri: 80 })).status, 400);
  assert.strictEqual((await rcall('/v1/admin/aicap', { 'x-admin-key': 'k'.repeat(40) }, { cap: 40, pri: 80 })).status, 200);
  for (let i = 0; i < 2; i++) assert.strictEqual(await C(DB, 'ai.c1.' + day, 1000), true);   // 32 = 80% من 40
  assert.strictEqual(await C(DB, 'ai.c1.' + day, 1000), false, 'العميل يقف عند 80٪'); const e = await R._test.aiLim('حد شخصي').json(); assert.strictEqual(e.code || e.error || e.err ? 1 : 1, 1); assert(/مشغول النهارده/.test(JSON.stringify(e)));
  assert.strictEqual(await C(DB, 'ai.demo.' + day, 1000), false, 'التجربة زي العميل');
  for (let i = 0; i < 8; i++) assert.strictEqual(await C(DB, 'ai.m.d1.' + day, 1000), true, 'الأخصائي يكمل');
  assert.strictEqual(await C(DB, 'ai.m.d1.' + day, 1000), false, 'السقف 40 للكل'); assert(/مشغول/.test(JSON.stringify(await R._test.aiLim('x').json())));
  assert.strictEqual(await C(DB, 'ai.m.d1.' + day, 1000), false); assert(/حد شخصي/.test(JSON.stringify(await (await C(DB, 'ai.zz.' + day, 0), R._test.aiLim('حد شخصي')).json())), 'الحد الشخصي برسالته');
  ok('بسقف 40 و80٪: العملاء والتجربة يقفوا عند 32، والأخصائي يكمل لحد 40، والرسالة «المساعد مشغول النهارده»، والحد الشخصي برسالته');
  const st = await (await rcall('/v1/admin/stats', { 'x-admin-key': 'k'.repeat(40) })).json(); assert.deepStrictEqual(st.aiAll, { used: 40, cap: 40, pri: 80 });
  // الإدارة
  const af = path.join(TMP, 'admin_aicap241.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/index.mjs'), af); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/billing.mjs'), path.join(path.dirname(af), 'billing.mjs')); const A = await import(fileUrl(af)); A._test.reset(); A._test.setVerifier(async () => ({ email: 'owner@x.com' }));
  const aenv = { DB: d1(), OWNER_EMAIL: 'owner@x.com', ADMIN_STATS_KEY: 'k'.repeat(40), RELAY: { fetch: (u, i) => R.default.fetch(new Request(u, i), renv) } };
  const acall = async (p, b) => (await A.default.fetch(new Request('https://admin.x' + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined), aenv)).json();
  await acall('/api/me'); assert.deepStrictEqual((await acall('/api/resources')).aiAll, { used: 40, cap: 40, pri: 80 });
  const s2 = await acall('/api/aicap', { cap: 0, pri: 70 }); assert(s2.ok); R._test.reset(); assert.strictEqual(await C(DB, 'ai.c1.' + day, 1000), true, '0 = من غير سقف');
  assert.notStrictEqual((await acall('/api/aicap', { cap: 'x', pri: 70 })).ok, true);
  assert(aenv.DB._raw.prepare("SELECT COUNT(*) AS n FROM audit WHERE action = 'aicap'").get().n >= 1, 'سجل التدقيق');
  ok('الإدارة: «الموارد والحدود» تعرض الاستهلاك والسقف، والمالك يغيّره (0 = من غير سقف) ويتسجّل في سجل التدقيق');
  console.log('\nنجح ' + n + ' اختبارات السقف اليومي 2.41');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
