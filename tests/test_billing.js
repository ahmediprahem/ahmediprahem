// 2.80 اشتراكات «زنها Pro» — المرحلة 1: الترحيل مرة واحدة، الكتالوج الافتراضي = ملف الأسعار، المسودة والنشر والسجل، صلاحية billing،
// وسائل الدفع (مفيش بيانات حقيقية، والبوابة مابتشتغلش من غير سرّها)، والخادم بتاع الأخصائيين: مخفي افتراضياً، وبعملة البلد بعد الإظهار
const assert = require('assert'), path = require('path'), fs = require('fs'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const dir = path.join(TMP, 'bill_admin'); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['index.mjs', 'billing.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/admin', f), path.join(dir, f));
  const A = await import(fileUrl(path.join(dir, 'index.mjs'))), B = await import(fileUrl(path.join(dir, 'billing.mjs')));
  const sw = path.join(TMP, 'bill_site.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), sw); fs.copyFileSync(path.resolve(__dirname, '../worker/site/nc_do.mjs'), path.join(TMP, 'nc_do.mjs'));
  const Sx = await import(fileUrl(sw));
  const db = d1(), env = { DB: db, OWNER_EMAIL: 'owner@x.com' };
  const call = async (who, method, p, body) => { A._test.setVerifier(() => (who ? { email: who } : null)); const r = await A.default.fetch(new Request('https://adm.example' + p, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }), env); return { s: r.status, j: await r.json() }; };
  // صلاحية billing
  let r = await call('owner@x.com', 'GET', '/api/billing/catalog'); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  await call('owner@x.com', 'POST', '/api/members', { email: 'm@x.com', role: 'member', perms: ['users'] }); assert.strictEqual((await call('m@x.com', 'GET', '/api/billing/catalog')).s, 403);
  await call('owner@x.com', 'POST', '/api/members', { email: 'b@x.com', role: 'member', perms: ['billing'] }); assert.strictEqual((await call('b@x.com', 'GET', '/api/billing/catalog')).s, 200);
  assert((await call('owner@x.com', 'GET', '/api/me')).j.perms.indexOf('billing') >= 0); ok('صلاحية «billing» جديدة: العضو من غيرها 403، وبيها 200');
  // الترحيل والكتالوج الافتراضي
  const mig = (await db.prepare('SELECT id, name FROM mig').all()).results; assert.deepStrictEqual(mig.map((x) => x.name), ['billing_v1']);
  assert.strictEqual(await B.billInit(db), false, 'مايتطبقش تاني');
  const L = r.j.live.data; assert.strictEqual(r.j.live.ver, 1); assert.strictEqual(r.j.visible, false); assert.strictEqual(r.j.draft, null);
  assert.deepStrictEqual(L.prices.pro.EGP, { 1: 799, 3: 2279, 6: 4299, 12: 7990 }); assert.deepStrictEqual(L.prices.basic.SAR, { 1: 99, 3: 285, 6: 535, 12: 990 }); assert.deepStrictEqual(L.prices.clinic.USD, { 1: 99, 3: 282, 6: 535, 12: 990 });
  assert.deepStrictEqual(L.plans.map((p) => p.limits.clients), [3, 25, 80, 250]); assert.deepStrictEqual(L.plans.map((p) => p.limits.ai), [20, 150, 600, 2000]);
  assert.strictEqual(L.trialDays, 14); assert.strictEqual(L.trialPlan, 'pro'); assert.deepStrictEqual(L.durations, [12, 6, 3, 1]); assert.deepStrictEqual(L.founders, { on: false, limit: 100 }); assert.strictEqual(L.vatIncluded, true);
  assert.strictEqual(L.addons.find((a) => a.id === 'clients10').prices.EGP, 99); assert.strictEqual(L.addons.find((a) => a.id === 'clients10').prices.USD, null, 'دولار الإضافات مش في الملف = مش معروض'); assert.strictEqual(L.contactWa, '');
  ok('ترحيل واحد (billing_v1) بيتسجل ومايتكررش، والكتالوج الأول = أرقام ملف الأسعار بالظبط، مخفي، ومفيش رقم واتساب مخترع');
  // المسودة والنشر والسجل
  const D = JSON.parse(JSON.stringify(L)); D.prices.pro.EGP[1] = 849; D.plans[2].limits.clients = 90; D.prices.pro.EGP[12] = '<b>8100'; D.plans[2].name = '<script>x</script>احترافي';
  r = await call('b@x.com', 'PUT', '/api/billing/catalog', { data: D }); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.data.prices.pro.EGP[12], 0, 'نص مش رقم = 0'); assert(!/[<>]/.test(r.j.data.plans[2].name));
  assert(r.j.diff.some((x) => /849/.test(x.t)) && r.j.diff.some((x) => x.k === 'limit'));
  r = await call('owner@x.com', 'GET', '/api/billing/catalog'); assert.strictEqual(r.j.live.data.prices.pro.EGP[1], 799, 'المنشور ماتغيّرش'); assert.strictEqual(r.j.draft.data.prices.pro.EGP[1], 849);
  D.prices.pro.EGP[12] = 8100; await call('b@x.com', 'PUT', '/api/billing/catalog', { data: D, note: 'auto' }); assert.strictEqual((await db.prepare("SELECT COUNT(*) AS n FROM plan_catalog WHERE status = 'draft'").first()).n, 1, 'مسودة واحدة');
  r = await call('b@x.com', 'POST', '/api/billing/catalog/publish'); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.ver, 2);
  r = await call('owner@x.com', 'GET', '/api/billing/catalog'); assert.strictEqual(r.j.live.ver, 2); assert.strictEqual(r.j.live.data.prices.pro.EGP[1], 849); assert.strictEqual(r.j.draft, null); assert.deepStrictEqual(r.j.versions.map((v) => v.status), ['live', 'old']);
  assert.strictEqual((await call('b@x.com', 'POST', '/api/billing/catalog/publish')).s, 400, 'مفيش مسودة');
  await call('b@x.com', 'POST', '/api/billing/catalog/restore', { ver: 1 }); r = await call('owner@x.com', 'GET', '/api/billing/catalog'); assert.strictEqual(r.j.draft.data.prices.pro.EGP[1], 799); assert.strictEqual(r.j.live.data.prices.pro.EGP[1], 849, 'الرجوع بيبقى مسودة');
  await call('b@x.com', 'DELETE', '/api/billing/catalog'); assert.strictEqual((await call('owner@x.com', 'GET', '/api/billing/catalog')).j.draft, null);
  ok('التعديل مسودة لحد «انشر» (المنشور ماتغيّرش)، المدخلات متنقّية، والنشر بيعمل نسخة جديدة، و«رجّع النسخة» بتبقى مسودة، والمسودة بتتلغي');
  // وسائل الدفع
  r = await call('b@x.com', 'GET', '/api/billing/methods'); const M = r.j.methods; assert.deepStrictEqual(M.map((m) => m.id), ['vfcash', 'instapay', 'bank', 'paymob', 'fawry', 'stripe', 'moyasar', 'tap']);
  assert(M.every((m) => !m.enabled), 'كلها مقفولة'); assert(M.filter((m) => !m.gate).every((m) => Object.keys(m.details).length === 0), 'مفيش بيانات مخترعة'); assert(r.j.noPay.indexOf('EG') >= 0, 'تحذير: مصر مفيهاش وسيلة شغالة');
  assert.strictEqual((await call('b@x.com', 'POST', '/api/billing/methods/vfcash/toggle', { on: true })).j.code, 'details', 'من غير رقم المحفظة مابتشتغلش');
  const pm = M.find((m) => m.id === 'paymob'); assert.strictEqual(pm.configured, false); assert.strictEqual(pm.secret, 'PAYMOB_SECRET_KEY'); assert.strictEqual((await call('b@x.com', 'POST', '/api/billing/methods/paymob/toggle', { on: true })).j.code, 'secret');
  await call('b@x.com', 'PUT', '/api/billing/methods', { methods: [{ id: 'vfcash', label: 'فودافون كاش', details: { wallet: '0100 000 0000 تجربة', cvv: '123' }, instructions: 'حوّل المبلغ واكتب الرقم المرجعي', countries: ['EG'] }, { id: 'paymob', details: { key: 'sk_live_x' } }] });
  assert.strictEqual((await call('b@x.com', 'POST', '/api/billing/methods/vfcash/toggle', { on: true })).s, 200);
  r = await call('b@x.com', 'GET', '/api/billing/methods'); const v = r.j.methods.find((m) => m.id === 'vfcash'); assert.strictEqual(v.enabled, true); assert.deepStrictEqual(Object.keys(v.details), ['wallet'], 'خانات غير معروفة بتتشال'); assert.deepStrictEqual(r.j.methods.find((m) => m.id === 'paymob').details, {}, 'مفيش مفتاح بوابة بيتحفظ في القاعدة');
  assert(!JSON.stringify((await db.prepare('SELECT * FROM pay_methods').all()).results).includes('sk_live'));
  env.PAYMOB_SECRET_KEY = 'x'; assert.strictEqual((await call('b@x.com', 'GET', '/api/billing/methods')).j.methods.find((m) => m.id === 'paymob').configured, true); assert.strictEqual((await call('b@x.com', 'POST', '/api/billing/methods/paymob/toggle', { on: true })).s, 200); delete env.PAYMOB_SECRET_KEY;
  ok('وسائل الدفع: الـ8 موجودين ومقفولين ومن غير بيانات، اليدوية مابتشتغلش من غير بياناتها، والبوابة من غير سرّها، ومفيش مفتاح بيتحفظ، والخانات الغريبة بتتشال');
  // audit
  const au = (await db.prepare("SELECT action FROM audit WHERE action LIKE 'billing.%'").all()).results.map((x) => x.action);
  for (const a of ['billing.draft', 'billing.publish', 'billing.restore', 'billing.draft.discard', 'billing.methods', 'billing.method.on']) assert(au.indexOf(a) >= 0, a);
  ok('كل عملية اتسجلت في سجل التدقيق: المسودة والنشر والرجوع والإلغاء والوسائل والتشغيل');
  // خادم الأخصائيين
  const senv = { ADB: db, ASSETS: { fetch: async () => new Response('x') } };
  const sc = async (who, q = '', ctry = 'EG') => { Sx._test.setVerifier(() => (who ? { email: who } : null)); const rr = await Sx.default.fetch(new Request('https://hessanu.example/api/billing/catalog' + q, { headers: { 'cf-ipcountry': ctry } }), senv); return { s: rr.status, j: await rr.json() }; };
  assert.strictEqual((await sc(null)).s, 401); assert.deepStrictEqual((await sc('sp@x.com')).j, { ok: true, hidden: true }); ok('عند الأخصائي: من غير دخول 401، وبعده مخفي ({hidden:true}) طول ما «اظهر الأسعار» مقفول');
  await call('owner@x.com', 'POST', '/api/billing/preview', { emails: ['Owner@x.com', 'bad'] }); r = await sc('owner@x.com'); assert.strictEqual(r.j.hidden, false); assert.strictEqual(r.j.preview, 1); assert.strictEqual((await sc('sp@x.com')).j.hidden, true);
  ok('قايمة التجربة: المالك بيشوف الصفحة (preview) وباقي الأخصائيين لأ');
  await call('owner@x.com', 'POST', '/api/billing/visible', { on: true }); r = await sc('sp@x.com');
  assert.strictEqual(r.j.cur, 'EGP'); assert.strictEqual(r.j.plans.find((p) => p.id === 'pro').price[1], 849); assert.deepStrictEqual(r.j.methods.map((m) => m.id), ['vfcash'], 'Paymob مفعّلة في الإدارة بس سرّها مش على خادم الأخصائيين = مش ظاهرة'); assert(!JSON.stringify(r.j).includes('0100 000'), 'بيانات المحفظة مابتظهرش في الكتالوج');
  assert.strictEqual((await sc('sp@x.com', '', 'SA')).j.cur, 'SAR'); assert.strictEqual((await sc('sp@x.com', '', 'FR')).j.cur, 'USD'); assert.strictEqual((await sc('sp@x.com', '', 'SA')).j.methods.length, 0, 'فودافون كاش لمصر بس');
  r = await sc('sp@x.com', '?cur=usd'); assert.strictEqual(r.j.cur, 'USD'); assert.strictEqual(r.j.plans.find((p) => p.id === 'basic').price[12], 190); assert(!r.j.addons.some((a) => a.id === 'clients10'), 'إضافة من غير سعر بالدولار مش معروضة');
  ok('بعد «اظهر»: عملة البلد (مصر جنيه، الخليج ريال، الباقي دولار) أو اختيار الأخصائي، والسعر المنشور، والوسائل الشغالة لبلده بس من غير بياناتها');
  console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.log('✘', e && e.stack ? e.stack.slice(0, 1500) : e); process.exit(1); });
