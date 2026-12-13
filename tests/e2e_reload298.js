// 2.98 بلاغ المالك: تحديث أي صفحة على الموقع كان يرجع لصفحة البداية (بيانات العملاء تُحمَّل بعد أول عرض). خادم الموقع الحقيقي + المتصفح، Google مُحاكى.
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js'), { chromium } = require('playwright');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'site_worker_e2e165.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), wf); for (const f of ['nc_do.mjs', 'bill_site.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/site', f), path.join(TMP, f)); const W = await import(fileUrl(wf));
  const db = d1(); await db.prepare('CREATE TABLE specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)').run();
  await db.prepare('CREATE TABLE spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))').run();
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  let html = fs.readFileSync(path.resolve(__dirname, '../worker/site/public/index.html'), 'utf8'); html = html.replace(/window\.TRIAL_PUB=\{[^;]*\};/, 'window.TRIAL_PUB=' + JSON.stringify(pub) + ';'); assert(/window\.GOOGLE_CID="/.test(html));
  const env = { ADB: db, SESSION_KEY: 'e2e-session-key-abcdefghijklmnop', TRIAL_PRIV: JSON.stringify(priv), GOOGLE_CID: 'x', ASSETS: { fetch: async () => new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }) } };
  W._test.setVerifier(() => null); W._test.setGoogle((t) => t === 'tok-mona' ? { email: 'mona@x.com', name: 'د. منى' } : null);
  const srv = http.createServer(async (q, r) => { const ch = []; for await (const c of q) ch.push(c); const res = await W.default.fetch(new Request('https://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(ch) }), env); const h = {}; res.headers.forEach((v, k) => { h[k] = k === 'set-cookie' ? v.replace('; Secure', '') : v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer())); });
  await new Promise((x) => srv.listen(0, '127.0.0.1', x)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(), mk = async () => { const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept()); await p.route(/\/api\/lic(\?|$)/, async (rt) => { const r = await rt.fetch(); let j; try { j = await r.json(); } catch (e) { return rt.fulfill({ response: r }); } if (j && j.ok) { j.needProf = 0; j.needWa = 0; } rt.fulfill({ response: r, json: j }); });      /* 2.35: شاشة «ملفك» لها اختبارها (e2e_onb)، فهنا تُعتبر محفوظة */ await p.route('https://accounts.google.com/**', (rt) => rt.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.google={accounts:{id:{initialize:function(o){window.__gopt=o},renderButton:function(el){el.innerHTML="<button id=\\"gfake\\">المتابعة باستخدام Google</button>"}}}}' })); return p; };
  const A = await mk(); await A.goto(URL0); await A.waitForSelector('#gbtn #gfake');
  await A.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await A.waitForSelector('#ep2');
  await A.fill('#ep', 'Mona#Pass2026'); await A.fill('#ep2', 'Mona#Pass2026'); await A.click('#ebtn'); await A.waitForSelector('aside .sidebtn', { state: 'attached' });
  await A.evaluate(() => DPApp.A.new('ex')); await A.fill('[data-f="name"]', 'عميلة'); await A.press('[data-f="name"]', 'Tab'); await A.waitForTimeout(500);
  const st = () => A.evaluate(() => ({ hash: location.hash, view: DPApp.S.view, cur: DPApp.S.cur, tab: DPApp.S.tab }));
  const cases = [["DPApp.A.tab('plan')", { view: 'client', tab: 'plan' }], ['DPApp.A.settings()', { view: 'settings' }], ["DPApp.A.nav('bank')", { view: 'bank' }], ['DPApp.A.pick(DPApp.S.clients[0].code)', { view: 'client', tab: 'ov' }], ['DPApp.A.genOpen(1)', { view: 'client', tab: 'gen' }]];
  for (const [go, want] of cases) {
    await A.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await A.evaluate(go); await A.waitForTimeout(500);
    const s0 = await st(); await A.reload(); await A.waitForSelector('aside .sidebtn', { state: 'attached' }); await A.waitForTimeout(2000); const s1 = await st();
    assert.strictEqual(s1.hash, s0.hash, 'العنوان تغيّر بعد التحديث'); for (const k in want) assert.strictEqual(s1[k], want[k], go + ': ' + JSON.stringify(s1));
    if (want.view === 'client') assert.strictEqual(s1.cur, s0.cur, 'العميل اتغيّر بعد التحديث');
  }
  ok('تحديث الصفحة على الموقع (جلسة قائمة) يفتح نفس الصفحة: ملف العميل، الخطة، توليد الخطة، الإعدادات، بنك الوجبات — لا يرجع للبداية');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في الصفحة');
  await b.close(); srv.close(); console.log('\nنجح ' + n + ' اختبارات تحديث الصفحة'); process.exit(0);
})().catch((e) => { console.error('✘', e); process.exit(1); });
