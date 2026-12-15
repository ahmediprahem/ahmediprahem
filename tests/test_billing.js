// 2.80 اشتراكات «زنها Pro» — المرحلة 1: الترحيل مرة واحدة، الكتالوج الافتراضي = ملف الأسعار، المسودة والنشر والسجل، صلاحية billing،
// وسائل الدفع (مفيش بيانات حقيقية، والبوابة مابتشتغلش من غير سرّها)، والخادم بتاع الأخصائيين: مخفي افتراضياً، وبعملة البلد بعد الإظهار
const assert = require('assert'), path = require('path'), fs = require('fs'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const dir = path.join(TMP, 'bill_admin'); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['index.mjs', 'billing.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/admin', f), path.join(dir, f));
  const A = await import(fileUrl(path.join(dir, 'index.mjs'))), B = await import(fileUrl(path.join(dir, 'billing.mjs')));
  const sw = path.join(TMP, 'site_bill_test.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), sw); fs.copyFileSync(path.resolve(__dirname, '../worker/site/bill_site.mjs'), path.join(TMP, 'bill_site.mjs')); fs.copyFileSync(path.resolve(__dirname, '../worker/site/nc_do.mjs'), path.join(TMP, 'nc_do.mjs'));
  const Sx = await import(fileUrl(sw));
  const R2 = new Map(), RC = { put: async (k, b, o) => { R2.set(k, { b: Buffer.from(b), ct: o && o.httpMetadata && o.httpMetadata.contentType }); }, get: async (k) => R2.has(k) ? { body: R2.get(k).b, httpMetadata: { contentType: R2.get(k).ct } } : null, delete: async (k) => { R2.delete(k); } };
  const db = d1(), env = { DB: db, OWNER_EMAIL: 'owner@x.com', RC };
  const call = async (who, method, p, body) => { A._test.setVerifier(() => (who ? { email: who } : null)); const r = await A.default.fetch(new Request('https://adm.example' + p, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }), env); return { s: r.status, j: await r.json() }; };
  // صلاحية billing
  let r = await call('owner@x.com', 'GET', '/api/billing/catalog'); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  await call('owner@x.com', 'POST', '/api/members', { email: 'm@x.com', role: 'member', perms: ['users'] }); assert.strictEqual((await call('m@x.com', 'GET', '/api/billing/catalog')).s, 403);
  await call('owner@x.com', 'POST', '/api/members', { email: 'b@x.com', role: 'member', perms: ['billing'] }); assert.strictEqual((await call('b@x.com', 'GET', '/api/billing/catalog')).s, 200);
  assert((await call('owner@x.com', 'GET', '/api/me')).j.perms.indexOf('billing') >= 0); ok('صلاحية «billing» جديدة: العضو من غيرها 403، وبيها 200');
  // الترحيل والكتالوج الافتراضي
  const mig = (await db.prepare('SELECT id, name FROM mig').all()).results; assert.deepStrictEqual(mig.map((x) => x.name), ['billing_v1', 'billing_v2']);
  assert.strictEqual(await B.billInit(db), false, 'مايتطبقش تاني');
  const L = r.j.live.data; assert.strictEqual(r.j.live.ver, 1); assert.strictEqual(r.j.visible, false); assert.strictEqual(r.j.draft, null);
  assert.deepStrictEqual(L.prices.pro.EGP, { 1: 799, 3: 2279, 6: 4299, 12: 7990 }); assert.deepStrictEqual(L.prices.basic.SAR, { 1: 99, 3: 285, 6: 535, 12: 990 }); assert.deepStrictEqual(L.prices.clinic.USD, { 1: 99, 3: 282, 6: 535, 12: 990 });
  assert.deepStrictEqual(L.plans.map((p) => p.limits.clients), [3, 25, 80, 250]); assert.deepStrictEqual(L.plans.map((p) => p.limits.ai), [20, 150, 600, 2000]);
  assert.strictEqual(L.trialDays, 14); assert.strictEqual(L.trialPlan, 'pro'); assert.deepStrictEqual(L.durations, [12, 6, 3, 1]); assert.deepStrictEqual(L.founders, { on: true, limit: 100 }); assert.strictEqual(L.vatIncluded, true);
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
  const senv = { ADB: db, RC, ASSETS: { fetch: async () => new Response('x') } };
  const sc = async (who, q = '', ctry = 'EG') => { Sx._test.setVerifier(() => (who ? { email: who } : null)); const rr = await Sx.default.fetch(new Request('https://hessanu.example/api/billing/catalog' + q, { headers: { 'cf-ipcountry': ctry } }), senv); return { s: rr.status, j: await rr.json() }; };
  assert.strictEqual((await sc(null)).s, 401); assert.deepStrictEqual((await sc('sp@x.com')).j, { ok: true, hidden: true }); ok('عند الأخصائي: من غير دخول 401، وبعده مخفي ({hidden:true}) طول ما «اظهر الأسعار» مقفول');
  await call('owner@x.com', 'POST', '/api/billing/preview', { emails: ['Owner@x.com', 'bad'] }); r = await sc('owner@x.com'); assert.strictEqual(r.j.hidden, false); assert.strictEqual(r.j.preview, 1); assert.strictEqual((await sc('sp@x.com')).j.hidden, true);
  ok('قايمة التجربة: المالك بيشوف الصفحة (preview) وباقي الأخصائيين لأ');
  const pubc = async (q = '', ctry = 'EG') => { Sx._test.setVerifier(() => null); const rr = await Sx.default.fetch(new Request('https://hessanu.example/api/billing/public' + q, { headers: { 'cf-ipcountry': ctry } }), senv); return { s: rr.status, j: await rr.json() }; };
  r = await pubc(); assert.strictEqual(r.s, 200); assert.deepStrictEqual(r.j, { ok: true, hidden: true }, 'الصفحة العامة (3.10) مخفية طول ما «اظهر الأسعار» مقفول حتى لو فيه قايمة تجربة'); ok('3.10 الصفحة العامة: من غير دخول ومخفية لحد النشر');
  await call('owner@x.com', 'POST', '/api/billing/visible', { on: true }); r = await sc('sp@x.com');
  assert.strictEqual(r.j.cur, 'EGP'); assert.strictEqual(r.j.plans.find((p) => p.id === 'pro').price[1], 849); assert.deepStrictEqual(r.j.methods.map((m) => m.id), ['vfcash'], 'Paymob مفعّلة في الإدارة بس سرّها مش على خادم الأخصائيين = مش ظاهرة'); assert(!JSON.stringify(r.j).includes('0100 000'), 'بيانات المحفظة مابتظهرش في الكتالوج');
  r = await pubc(); assert.strictEqual(r.j.hidden, false); assert.strictEqual(r.j.preview, 0); assert.strictEqual(r.j.plans.find((p) => p.id === 'pro').price[1], 849); assert.strictEqual((await pubc('', 'SA')).j.cur, 'SAR'); assert(!/details|wallet|iban|instructions/i.test(JSON.stringify(r.j)), 'مفيش بيانات تحويل في الصفحة العامة'); ok('3.10 الصفحة العامة بعد النشر: نفس الأسعار بعملة البلد ومن غير أي بيانات تحويل');
  assert.strictEqual((await sc('sp@x.com', '', 'SA')).j.cur, 'SAR'); assert.strictEqual((await sc('sp@x.com', '', 'FR')).j.cur, 'USD'); assert.strictEqual((await sc('sp@x.com', '', 'SA')).j.methods.length, 0, 'فودافون كاش لمصر بس');
  r = await sc('sp@x.com', '?cur=usd'); assert.strictEqual(r.j.cur, 'EGP', '3.10: اللي في مصر مايقدرش يبدّل العملة'); assert.deepStrictEqual(r.j.curs, ['EGP']); assert.strictEqual((await sc('sp@x.com', '?cur=egp', 'SA')).j.cur, 'SAR', '3.10: اللي في السعودية مايقدرش يختار الجنيه'); assert.strictEqual((await pubc('?cur=egp', 'SA')).j.cur, 'SAR');
  r = await sc('sp@x.com', '', 'FR'); assert.strictEqual(r.j.cur, 'USD'); assert.strictEqual(r.j.plans.find((p) => p.id === 'basic').price[12], 190); assert(!r.j.addons.some((a) => a.id === 'clients10'), 'إضافة من غير سعر بالدولار مش معروضة');
  ok('بعد «اظهر»: عملة البلد (مصر جنيه، الخليج ريال، الباقي دولار) ومن غير تبديل، والسعر المنشور، والوسائل الشغالة لبلده بس من غير بياناتها');
  // ---- المرحلة 2 (2.81): طلب بدفع يدوي ← إيصال ← موافقة برخصة بالباقة، أو رفض، أو إلغاء
  const T0 = Math.floor(Date.now() / 1000);
  await db.prepare("INSERT INTO specialists (email, name, exp, status, lic, created) VALUES ('sp@x.com', 'د. تجربة', ?, 'trial', 'old.lic', ?), ('old@x.com', 'قديم', ?, 'active', 'old.lic', ?)").bind(T0 + 5 * 86400, T0, T0 + 40 * 86400, T0).run();
  const sb = async (who, method, q, body, hd) => { Sx._test.setVerifier(() => (who ? { email: who } : null)); const rr = await Sx.default.fetch(new Request('https://hessanu.example/api/billing/' + q, { method, headers: Object.assign({ 'cf-ipcountry': 'EG' }, hd || {}), body }), senv); return { s: rr.status, j: await rr.json() }; };
  r = await sb('sp@x.com', 'GET', 'mine'); assert.strictEqual(r.j.current.plan, 'pro'); assert.strictEqual(r.j.current.src, 'trial'); assert.strictEqual((await sb('old@x.com', 'GET', 'mine')).j.current.src, 'legacy', 'الحساب القديم = «احترافي» لحد انتهاء رخصته');
  assert.strictEqual((await sb('sp@x.com', 'POST', 'order', JSON.stringify({ plan: 'clinic', months: 12, cur: 'EGP', method: 'vfcash' }))).j.code, 'plan', '«عيادة» بالتواصل');
  assert.strictEqual((await sb('sp@x.com', 'POST', 'order', JSON.stringify({ plan: 'pro', months: 12, cur: 'EGP', method: 'paymob' }))).j.code, 'method');
  r = await sb('sp@x.com', 'POST', 'order', JSON.stringify({ plan: 'pro', months: 12, cur: 'USD', method: 'vfcash', amount: 1 })); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); assert.strictEqual(r.j.currency, 'EGP', '3.10: الطلب من مصر بالجنيه حتى لو اتبعت عملة تانية');
  const pub = await sb('sp@x.com', 'GET', 'mine'); assert.strictEqual(r.j.amount, (await sc('sp@x.com')).j.plans.find((p) => p.id === 'pro').price[12], 'السعر من النسخة المنشورة مش من المتصفح'); assert.strictEqual(r.j.method.details.wallet, '0100 000 0000 تجربة'); assert(r.j.founder, 'أول 100 = مؤسس');
  const pid = r.j.id; assert.strictEqual(pub.j.payments[0].status, 'await');
  assert.strictEqual((await sb('sp@x.com', 'POST', 'receipt?id=' + pid, 'x', { 'content-type': 'text/html' })).s, 415); assert.strictEqual((await sb('sp@x.com', 'POST', 'receipt?id=' + pid, Buffer.alloc(6 * 1048576), { 'content-type': 'image/png' })).s, 413);
  assert.strictEqual((await sb('evil@x.com', 'POST', 'receipt?id=' + pid, 'x', { 'content-type': 'image/png' })).s, 404, 'دفعة حد تاني = مش موجودة');
  r = await sb('sp@x.com', 'POST', 'receipt?id=' + pid + '&txn=' + encodeURIComponent('REF-123'), Buffer.from([0x89, 0x50, 0x4e, 0x47]), { 'content-type': 'image/png' }); assert.strictEqual(r.j.status, 'review'); assert.strictEqual(R2.size, 1);
  assert.strictEqual((await sb('sp@x.com', 'POST', 'order', JSON.stringify({ plan: 'basic', months: 1, cur: 'EGP', method: 'vfcash' }))).j.code, 'review', 'دفعة واحدة قيد المراجعة');
  ok('م2 عند الأخصائي: الباقة الحالية (تجربة/قديم=احترافي)، الطلب بسعر الخادم وبيانات المحفظة بعد الطلب بس، مؤسس، الإيصال صورة/PDF ≤ 5MB، ودفعة واحدة قيد المراجعة');
  r = await call('owner@x.com', 'GET', '/api/billing/payments'); assert.strictEqual(r.j.review, 1); const P = r.j.payments[0]; assert.strictEqual(P.txn, 'REF-123'); assert.strictEqual(P.plan, 'pro'); assert(P.founder); assert.deepStrictEqual(P.lim, (await sc('sp@x.com')).j.plans.find((x) => x.id === 'pro').limits, 'لقطة حدود النسخة المنشورة');
  assert.strictEqual(P.starts, (await db.prepare('SELECT exp FROM specialists WHERE email = ?').bind('sp@x.com').first()) ? P.starts : 0); assert(Math.abs(P.starts - T0) < 5, 'التجربة مابتتمدش: البداية من النهارده'); assert.strictEqual(P.ends, B.addMonths(P.starts, 12));
  const rr = await A.default.fetch(new Request('https://adm.example/api/billing/payments/' + pid + '/receipt'), env); assert.strictEqual(rr.headers.get('content-type'), 'image/png'); assert.strictEqual(rr.headers.get('cache-control'), 'private, no-store');
  assert.strictEqual((await call('m@x.com', 'GET', '/api/billing/payments')).s, 403, 'من غير صلاحية billing');
  const mk = (o) => Buffer.from(JSON.stringify(o)).toString('base64url') + '.sig';
  assert.strictEqual((await call('owner@x.com', 'POST', '/api/billing/payments/' + pid + '/approve', { lic: mk({ v: 1, t: 'em', em: 'sp@x.com', exp: P.ends + 86400, pl: 'pro', lim: P.lim }) })).j.code, 'lic', 'رخصة بتاريخ غلط مرفوضة');
  assert.strictEqual((await call('owner@x.com', 'POST', '/api/billing/payments/' + pid + '/approve', { lic: mk({ v: 1, t: 'em', em: 'sp@x.com', exp: P.ends, pl: 'clinic', lim: P.lim }) })).j.code, 'lic', 'باقة غلط مرفوضة');
  const lic = mk({ v: 1, t: 'em', u: 'em:sp@x.com', em: 'sp@x.com', n: 'د. تجربة', iat: T0, exp: P.ends + 7, pl: 'pro', lim: P.lim }); // اللوحة حسبت النهاية قبل الموافقة بثواني
  r = await call('owner@x.com', 'POST', '/api/billing/payments/' + pid + '/approve', { lic }); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
  const spr = await db.prepare('SELECT exp, status, lic FROM specialists WHERE email = ?').bind('sp@x.com').first(); assert.deepStrictEqual([spr.exp, spr.status, spr.lic], [P.ends + 7, 'active', lic], 'فرق ثواني مقبول والانتهاء = تاريخ الرخصة الموقّعة');
  assert.strictEqual((await call('owner@x.com', 'POST', '/api/billing/payments/' + pid + '/approve', { lic })).s, 409, 'مايتوافقش عليها مرتين');
  r = await sb('sp@x.com', 'GET', 'mine'); assert.strictEqual(r.j.current.src, 'paid'); assert.strictEqual(r.j.current.plan, 'pro'); assert(r.j.current.founder); assert.strictEqual(r.j.payments[0].status, 'approved');
  ok('م2 في الإدارة: «المدفوعات» بالإيصال (من غير كاش) والمدة المحسوبة، والموافقة بس برخصة مطابقة (البريد والانتهاء والباقة والحدود) وبتحدّث الأخصائي، ومرة واحدة');
  // تجديد بيتمد من آخر الاشتراك، ورفض، وإلغاء بيمسح الإيصال
  const pOld = (await sc('sp@x.com')).j.plans.find((x) => x.id === 'pro').price[1], C0 = (await call('owner@x.com', 'GET', '/api/billing/catalog')).j.live.data; C0.prices.pro.EGP[1] = pOld + 200;
  await call('owner@x.com', 'PUT', '/api/billing/catalog', { data: C0 }); assert((await call('owner@x.com', 'POST', '/api/billing/catalog/publish')).j.ok); assert.strictEqual((await sc('sp@x.com')).j.plans.find((x) => x.id === 'pro').price[1], pOld + 200);
  r = await sb('sp@x.com', 'POST', 'order', JSON.stringify({ plan: 'pro', months: 1, cur: 'EGP', method: 'vfcash' })); const p2 = r.j.id; await sb('sp@x.com', 'POST', 'receipt?id=' + p2, Buffer.from([1, 2, 3]), { 'content-type': 'image/jpeg' });
  const L2 = (await call('owner@x.com', 'GET', '/api/billing/payments')).j.payments[0]; assert.strictEqual(L2.starts, P.ends + 7, 'التجديد بيبدأ من آخر الاشتراك الشغال'); assert.strictEqual(L2.amount, pOld, 'المؤسس بيجدّد بسعره القديم بعد رفع السعر'); assert(L2.founder);
  r = await call('owner@x.com', 'POST', '/api/billing/payments/' + p2 + '/reject', { note: 'المبلغ ناقص' }); assert(r.j.ok); r = await sb('sp@x.com', 'GET', 'mine'); assert.strictEqual(r.j.payments[0].status, 'rejected'); assert.strictEqual(r.j.payments[0].note, 'المبلغ ناقص');
  r = await sb('sp@x.com', 'POST', 'order', JSON.stringify({ plan: 'basic', months: 1, cur: 'EGP', method: 'vfcash' })); const p3 = r.j.id; await sb('sp@x.com', 'POST', 'receipt?id=' + p3, Buffer.from([1]), { 'content-type': 'application/pdf' }); const n0 = R2.size;
  assert(( await sb('sp@x.com', 'POST', 'cancel?id=' + p3)).j.ok); assert.strictEqual(R2.size, n0 - 1); assert.strictEqual((await sb('sp@x.com', 'POST', 'cancel?id=' + p3)).s, 409);
  ok('م2: التجديد بيتمد من آخر الاشتراك (والمؤسس بنفس سعره)، والرفض بسبب بيوصل للأخصائي، والإلغاء بيمسح الإيصال');
  await db.prepare('UPDATE payments SET created = ? WHERE id = ?').bind(T0 - 366 * 86400, pid).run(); assert.strictEqual(await B.billSweep(db, env), 1); assert.strictEqual((await db.prepare('SELECT receipt_key, status FROM payments WHERE id = ?').bind(pid).first()).receipt_key, '');
  const au2 = ((await db.prepare("SELECT action FROM audit WHERE action LIKE 'billing.pay.%'").all()).results || []).map((x) => x.action); assert(au2.indexOf('billing.pay.approve') >= 0 && au2.indexOf('billing.pay.reject') >= 0);
  ok('الإيصالات بتتمسح بعد سنة (الدفعة بتفضل في السجل)، والموافقة والرفض في سجل التدقيق');
  // ---- 3.10 العروض الخاصة (اليوم الوطني مثلاً)
  const TN = Math.floor(Date.now() / 1000), base = (await sc('sp@x.com')).j.plans.find((p) => p.id === 'pro').price;
  assert.strictEqual((await call('m@x.com', 'PUT', '/api/billing/offers', { offers: [] })).s, 403, 'من غير صلاحية الفوترة ممنوع');
  assert.strictEqual((await call('owner@x.com', 'PUT', '/api/billing/offers', { offers: [{ name: 'x', pct: 95, from: TN, to: TN + 86400, countries: ['SA'], on: true }] })).s, 400, 'خصم أكبر من 90٪ مرفوض');
  assert.strictEqual((await call('owner@x.com', 'PUT', '/api/billing/offers', { offers: [{ name: 'x', pct: 20, from: TN, to: TN - 1, countries: ['SA'], on: true }] })).s, 400, 'النهاية قبل البداية مرفوضة');
  r = await call('owner@x.com', 'PUT', '/api/billing/offers', { offers: [{ name: 'عرض اليوم الوطني', text: 'بمناسبة <b>اليوم الوطني</b>', pct: 20, from: TN - 60, to: TN + 3 * 86400, countries: ['sa'], plans: ['pro', 'free'], durs: [12], on: true }, { name: 'مجدول', pct: 50, from: TN + 86400, to: TN + 2 * 86400, countries: ['*'], on: true }, { name: 'موقوف', pct: 60, from: TN - 60, to: TN + 86400, countries: ['*'], on: false }] });
  assert.strictEqual(r.s, 200, JSON.stringify(r.j)); const o0 = r.j.offers[0]; assert.deepStrictEqual([o0.countries, o0.plans, o0.text.includes('<')], [['SA'], ['pro'], false]);
  assert((await call('owner@x.com', 'GET', '/api/billing/offers')).j.offers.length === 3);
  let sa = (await sc('sp@x.com', '', 'SA')).j, saPro = sa.plans.find((p) => p.id === 'pro'), saBase = (await db.prepare("SELECT data FROM plan_catalog WHERE status = 'live' ORDER BY ver DESC LIMIT 1").first()), PR = JSON.parse(saBase.data).prices.pro.SAR;
  assert.strictEqual(sa.offer.pct, 20); assert.strictEqual(sa.offer.name, 'عرض اليوم الوطني'); assert.strictEqual(saPro.price[12], Math.round(PR[12] * 0.8)); assert.strictEqual(saPro.was[12], PR[12]); assert.strictEqual(saPro.price[1], PR[1], 'المدة اللي مش في العرض بسعرها');
  assert.strictEqual(sa.plans.find((p) => p.id === 'basic').was, null, 'الباقة اللي مش في العرض من غير خصم');
  const eg = (await sc('sp@x.com', '', 'EG')).j; assert.strictEqual(eg.offer, null, 'عرض السعودية مايظهرش في مصر (والمجدول والموقوف مش شغالين)'); assert.strictEqual(eg.plans.find((p) => p.id === 'pro').price[12], base[12]);
  assert.strictEqual((await pubc('', 'SA')).j.offer.pct, 20, 'الصفحة العامة بتعرض العرض كمان');
  const so = async (body, ctry) => { Sx._test.setVerifier(() => ({ email: 'of@x.com' })); const rr = await Sx.default.fetch(new Request('https://hessanu.example/api/billing/order', { method: 'POST', headers: { 'cf-ipcountry': ctry }, body: JSON.stringify(body) }), senv); return { s: rr.status, j: await rr.json() }; };
  await db.prepare("UPDATE pay_methods SET countries = 'EG,SA' WHERE id = 'vfcash'").run();
  r = await so({ plan: 'pro', months: 12, cur: 'EGP', method: 'vfcash', amount: 1 }, 'SA'); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); assert.deepStrictEqual([r.j.currency, r.j.amount], ['SAR', Math.round(PR[12] * 0.8)], 'طلب الدفع بسعر العرض من الخادم وبعملة البلد');
  Sx._test.setVerifier(() => ({ email: 'of@x.com' })); await Sx.default.fetch(new Request('https://hessanu.example/api/billing/cancel?id=' + r.j.id, { method: 'POST', headers: { 'cf-ipcountry': 'SA' } }), senv);
  await db.prepare("UPDATE billing_kv SET v = ? WHERE k = 'offers'").bind(JSON.stringify([Object.assign({}, o0, { to: TN - 1 })])).run();
  assert.strictEqual((await sc('sp@x.com', '', 'SA')).j.offer, null, 'العرض بيقف لوحده بعد معاده'); r = await so({ plan: 'pro', months: 12, method: 'vfcash' }, 'SA'); assert.strictEqual(r.j.amount, PR[12], 'وبعد ما يخلص الطلب بالسعر الأصلي');
  assert(((await db.prepare("SELECT action FROM audit WHERE action = 'billing.offers'").all()).results || []).length >= 1, 'العروض في سجل التدقيق');
  ok('3.10 العروض الخاصة: صلاحية وتحقق، خصم على البلد والباقة والمدة المختارة بس، السعر القديم مشطوب، الطلب بسعر العرض من الخادم، وبيقف لوحده بعد معاده');
  console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.log('✘', e && e.stack ? e.stack.slice(0, 1500) : e); process.exit(1); });
