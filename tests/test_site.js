// خادم موقع الأخصائيين (0.96): /api/lic يعيد رخصة البريد المسجّل فقط، والمنتهي والموقوف وغير المسجّل يُرفضون، وبلا Access = 401، وغيره أصول ثابتة
const assert = require('assert'), path = require('path'), fs = require('fs'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const wf = path.join(TMP, 'site_worker_test.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), wf); for (const f of ['nc_do.mjs', 'bill_site.mjs', 'nc_library.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/site', f), path.join(TMP, f)); fs.copyFileSync(path.resolve(__dirname, '../worker/site/nc_do.mjs'), path.join(TMP, 'nc_do.mjs')); const W = await import(fileUrl(wf));
  const db = d1(); await db.prepare('CREATE TABLE specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)').run(); await db.prepare('CREATE TABLE spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))').run();
  const t = Math.floor(Date.now() / 1000); for (const r of [['ok@x.com', 'د. نعم', t + 999, 'active', 'aa.bb'], ['old@x.com', 'منتهٍ', t - 10, 'active', 'cc.dd'], ['off@x.com', 'موقوف', 0, 'off', 'ee.ff'], ['nolic@x.com', 'بلا رخصة', 0, 'active', null]]) await db.prepare('INSERT INTO specialists (email, name, exp, status, lic) VALUES (?, ?, ?, ?, ?)').bind(...r).run();
  const env = { ADB: db, ASSETS: { fetch: async () => new Response('<html>site</html>') } };
  const call = async (email, p = '/api/lic?d=device-aa&l=Android') => { W._test.setVerifier(() => (email ? { email } : null)); const r = await W.default.fetch(new Request('https://hessanu.example' + p), env); if (!p.startsWith('/api/lic')) return { s: r.status, t: await r.text() }; return { s: r.status, j: await r.json().catch(() => ({})) }; };
  assert.strictEqual((await call(null)).s, 401); ok('بلا رمز Access صحيح: 401 (فيعمل الدخول القديم)');
  const g = await call('ok@x.com'); assert.strictEqual(g.s, 200); assert.strictEqual(g.j.lic, 'aa.bb'); assert.strictEqual(g.j.name, 'د. نعم'); assert((await db.prepare("SELECT last_seen FROM specialists WHERE email = 'ok@x.com'").first()).last_seen >= t); ok('البريد المسجّل الفعّال يأخذ رخصته واسمه، ويُسجَّل «آخر دخول»');
  for (const [e, c] of [['who@x.com', 'none'], ['old@x.com', 'expired'], ['off@x.com', 'off'], ['nolic@x.com', 'none']]) { const r = await call(e); assert.strictEqual(r.s, 403, e); assert.strictEqual(r.j.code, c, e); assert.strictEqual(r.j.email, e); assert(!r.j.lic); }
  ok('غير المسجّل والمنتهي والموقوف وبلا رخصة: 403 برسالة ورمز واضح، ولا رخصة');
  db._raw.exec(fs.readFileSync(path.resolve(__dirname,'../worker/site/nc_library.sql'),'utf8'));
  for (const endpoint of ['/api/nc/library','/api/nc/coffee']) {
    assert.equal((await call(null,endpoint)).s,401);
    for(const email of ['who@x.com','old@x.com','off@x.com','nolic@x.com']) assert.equal((await call(email,endpoint)).s,403);
    assert.equal((await call('ok@x.com',endpoint)).s,200);
  }
  ok('المكتبة والمجتمع متاحان للحساب الفعّال فقط');
  // حد الأجهزة يحدده المدير
  await db.prepare("UPDATE specialists SET devmax = 1 WHERE email = 'ok@x.com'").run();
  assert.strictEqual((await call('ok@x.com', '/api/lic?d=device-aa')).s, 200, 'الجهاز المعروف يدخل');
  const d2 = await call('ok@x.com', '/api/lic?d=device-bb'); assert.strictEqual(d2.s, 403); assert.strictEqual(d2.j.code, 'devices'); assert.strictEqual(d2.j.max, 1); assert(/حد الأجهزة/.test(d2.j.error));
  assert.strictEqual((await db.prepare("SELECT label FROM spdevices WHERE email = 'ok@x.com'").first()).label, 'Android');
  await db.prepare("DELETE FROM spdevices WHERE email = 'ok@x.com' AND dev = 'device-aa'").run(); assert.strictEqual((await call('ok@x.com', '/api/lic?d=device-bb')).s, 200, 'بعد تحرير جهاز يدخل الجديد');
  await db.prepare("UPDATE specialists SET devmax = 0 WHERE email = 'ok@x.com'").run(); for (const d of ['device-c1', 'device-c2', 'device-c3']) assert.strictEqual((await call('ok@x.com', '/api/lic?d=' + d)).s, 200, 'بلا حد');
  assert.strictEqual((await call('ok@x.com', '/api/lic')).s, 400, 'بلا رمز جهاز');
  ok('حد الأجهزة يحدده المدير: الجهاز المعروف يدخل، والجديد بعد بلوغ الحد يُرفض برسالة واضحة حتى يُحرَّر جهاز، و«بلا حد» يقبل أي عدد');
  W._test.setVerifier(null); W._test.reset(); const fr = await W.default.fetch(new Request('https://hessanu.example/api/lic', { headers: { 'cf-access-jwt-assertion': 'a.b.c' } }), Object.assign({ ACCESS_TEAM: 'x', SITE_AUD: 'y' }, env)); assert.strictEqual(fr.status, 401); ok('رمز مزوّر بلا توقيع صالح: 401');
  assert.strictEqual((await call('ok@x.com', '/')).t, '<html>site</html>'); ok('بقية المسارات أصول الموقع الثابتة كما هي');
  // 1.88 رقم واتساب الأخصائي
  W._test.setVerifier(() => ({ email: 'ok@x.com' })); const L1 = await (await W.default.fetch(new Request('https://hessanu.example/api/lic?d=device-c1'), env)).json(); assert.strictEqual(L1.needWa, 1);
  const pw = async (wa, em = 'ok@x.com') => { W._test.setVerifier(() => (em ? { email: em } : null)); const r = await W.default.fetch(new Request('https://hessanu.example/api/profile', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ wa }) }), env); return { s: r.status, j: await r.json() }; };
  assert.strictEqual((await pw('0100')).s, 400); assert.strictEqual((await pw('+20 100 123 4567', null)).s, 401); assert.strictEqual((await pw('+201001234567', 'nobody@x.com')).s, 403);
  const ok1 = await pw('٠٠٢٠ ١٠٠ ١٢٣ ٤٥٦٧'); assert.strictEqual(ok1.j.wa, '+201001234567'); assert.strictEqual((await db.prepare("SELECT wa FROM specialists WHERE email = 'ok@x.com'").first()).wa, '+201001234567');
  W._test.setVerifier(() => ({ email: 'ok@x.com' })); assert.strictEqual((await (await W.default.fetch(new Request('https://hessanu.example/api/lic?d=device-c1'), env)).json()).needWa, 0);
  ok('رقم الواتساب: الرخصة تطلبه (needWa) حتى يُحفظ، ويُوحَّد بمفتاح الدولة (الأرقام العربية و00 تُقبل)، والرقم الناقص يُرفض، وبلا دخول 401، وغير المسجّل 403');
  // 2.35 ملف الأخصائي أول دخول
  const L2 = await (await W.default.fetch(new Request('https://hessanu.example/api/lic?d=device-c1'), env)).json(); assert.strictEqual(L2.needProf, 1); assert.strictEqual(L2.prof, null);
  const pp = async (prof, em = 'ok@x.com') => { W._test.setVerifier(() => (em ? { email: em } : null)); const r = await W.default.fetch(new Request('https://hessanu.example/api/profile', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prof }) }), env); return { s: r.status, j: await r.json() }; };
  const P0 = { tt: 'استشاري', nm: 'أحمد <b>حامد</b> https://evil.x', sx: 'm', nat: 'مصري', ph: '٠١٠٠١٢٣٤٥٦٧'.replace(/^٠/, '+٢٠'), phs: 1, sp: 'تغذية علاجية', md: 'mx', gov: 'القاهرة', ncl: '1', bio: 'نبذة', lic: 1, so: { ig: 'instagram.com/ahmed', fb: 'https://evil.com/x', yt: 'javascript:alert(1)', zz: 'https://x' } };
  const m1 = await pp(Object.assign({}, P0, { sp: '', ph: '123' })); assert.strictEqual(m1.s, 400); assert.deepStrictEqual(m1.j.miss.sort(), ['ph', 'sp']);
  assert.strictEqual((await pp(P0, null)).s, 401); assert.strictEqual((await pp(P0, 'nobody@x.com')).s, 403);
  const gp = await pp(P0); assert.strictEqual(gp.s, 200, JSON.stringify(gp.j)); const sp1 = gp.j.prof;
  assert.strictEqual(sp1.nm, 'أحمد حامد'); assert(!/[<>]|evil/.test(JSON.stringify(sp1)), JSON.stringify(sp1)); assert.deepStrictEqual(sp1.so, { ig: 'https://instagram.com/ahmed' }); assert.strictEqual(sp1.ph, '+201001234567');
  const row = await db.prepare("SELECT wa, prof FROM specialists WHERE email = 'ok@x.com'").first(); assert.strictEqual(row.wa, '+201001234567'); assert.strictEqual(JSON.parse(row.prof).gov, 'القاهرة');
  W._test.setVerifier(() => ({ email: 'ok@x.com' })); const L3 = await (await W.default.fetch(new Request('https://hessanu.example/api/lic?d=device-c1'), env)).json(); assert.strictEqual(L3.needProf, 0); assert.strictEqual(L3.prof.tt, 'استشاري'); assert(L3.prof.at > 0);
  ok('ملف الأخصائي (2.35): الخانات الإجبارية تُرفض ناقصة بأسمائها، والنص يُنقّى (بلا وسوم ولا روابط)، والتواصل لمواقعه الأربعة بـhttps فقط، والجوال يُحفظ في wa، والرخصة ترجّع الملف لأي جهاز جديد');
  console.log('\nنجح ' + n + ' اختباراً');
})().catch((e) => { console.error('✘', String(e && e.stack || e).slice(0, 800)); process.exit(1); });
