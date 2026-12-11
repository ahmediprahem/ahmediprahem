// 2.81 المرحلة 2 من أول لآخر: الأخصائي بيطلب ويرفع إيصال (خادم hessanu الحقيقي) ← «المدفوعات» في لوحة المالك (الإيصال، والموافقة بمفتاح التوقيع
// بتطلّع رخصة موقّعة فيها الباقة والحدود)، والرفض بسبب. SHOT=مسار للّقطات
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDK+mmyAAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const dir = path.join(TMP, 'pay281'); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['index.mjs', 'billing.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/admin', f), path.join(dir, f));
  fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), path.join(dir, 'site.mjs')); for (const f of ['nc_do.mjs', 'bill_site.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/site', f), path.join(dir, f));
  const W = await import(fileUrl(path.join(dir, 'index.mjs'))), Sx = await import(fileUrl(path.join(dir, 'site.mjs'))), html = fs.readFileSync(path.resolve(__dirname, '../worker/admin/public/console/index.html'));
  const R2 = new Map(), RC = { put: async (k, b, o) => { R2.set(k, { b: Buffer.from(b), ct: o.httpMetadata.contentType }); }, get: async (k) => R2.has(k) ? { body: R2.get(k).b, httpMetadata: { contentType: R2.get(k).ct } } : null, delete: async (k) => { R2.delete(k); } };
  const db = d1(), env = { DB: db, OWNER_EMAIL: 'owner@zenha.test', RC }, senv = { ADB: db, RC, ASSETS: { fetch: async () => new Response('x') } };
  W._test.reset(); W._test.setVerifier(() => ({ email: 'owner@zenha.test' }));
  const srv = http.createServer(async (q, r) => {
    if (!q.url.startsWith('/api/')) { if (/sw\.js|manifest/.test(q.url)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(html); }
    const ch = []; for await (const c of q) ch.push(c); const res = await W.default.fetch(new Request('http://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD', 'DELETE'].includes(q.method) ? undefined : Buffer.concat(ch) }), env);
    const h = {}; res.headers.forEach((v, k) => { h[k] = v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer()));
  });
  await new Promise((x) => srv.listen(0, '127.0.0.1', x)); const U = 'http://127.0.0.1:' + srv.address().port + '/console/';
  const adm = async (method, p, body) => { const r = await W.default.fetch(new Request('http://127.0.0.1' + p, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }), env); return r.json(); };
  const site = async (who, method, q, body, hd) => { Sx._test.setVerifier(() => ({ email: who })); const r = await Sx.default.fetch(new Request('https://hessanu.example/api/billing/' + q, { method, headers: Object.assign({ 'cf-ipcountry': 'EG' }, hd || {}), body }), senv); return r.json(); };
  // تجهيز: الكتالوج، فودافون كاش ببيانات تجربة، والأسعار ظاهرة، وأخصائية في التجربة
  await adm('GET', '/api/billing/catalog'); await adm('PUT', '/api/billing/methods', { methods: [{ id: 'vfcash', label: 'فودافون كاش', details: { wallet: '0100 000 0000 تجربة' }, instructions: 'حوّل واكتب الرقم المرجعي', countries: ['EG'], eta: 'خلال يوم عمل', order: 1 }] });
  await adm('POST', '/api/billing/methods/vfcash/toggle', { on: true }); await adm('POST', '/api/billing/visible', { on: true });
  const T0 = Math.floor(Date.now() / 1000); await db.prepare("INSERT INTO specialists (email, name, exp, status, lic, created) VALUES ('mona@x.test', 'د. منى', ?, 'trial', 'old', ?), ('ali@x.test', 'د. علي', ?, 'trial', 'old', ?)").bind(T0 + 3 * 86400, T0, T0 + 3 * 86400, T0).run();
  let o = await site('mona@x.test', 'POST', 'order', JSON.stringify({ plan: 'pro', months: 12, cur: 'EGP', method: 'vfcash' })); assert(o.ok, JSON.stringify(o)); await site('mona@x.test', 'POST', 'receipt?id=' + o.id + '&txn=VF-778899', PNG, { 'content-type': 'image/png' });
  const o2 = await site('ali@x.test', 'POST', 'order', JSON.stringify({ plan: 'basic', months: 1, cur: 'EGP', method: 'vfcash' })); await site('ali@x.test', 'POST', 'receipt?id=' + o2.id, PNG, { 'content-type': 'image/png' });
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
  let pr = 0; p.on('dialog', (d) => { pr++; d.accept(d.type() === 'prompt' ? 'المبلغ ناقص 100 جنيه' : undefined).catch(() => { }); });
  await p.goto(U + '#/pays'); await p.waitForSelector('.paycard');
  assert.strictEqual(await p.locator('.paycard').count(), 2); const card = p.locator('.paycard[data-pay="' + o.id + '"]'); const t = await card.textContent();
  assert(/د\. منى/.test(t) && /احترافي/.test(t) && /سنة/.test(t) && /7,990/.test(t) && /VF-778899/.test(t) && /مؤسس/.test(t), t); assert(await card.locator('[data-b="approve"]').isDisabled(), 'من غير مفتاح التوقيع');
  await card.locator('[data-b="rcpt"]').click(); await p.waitForSelector('#rcv img'); assert(await p.evaluate(() => document.querySelector('#rcv img').naturalWidth === 2), 'صورة الإيصال اتفتحت');
  if (SHOT) await p.screenshot({ path: SHOT + '/c_pays_1440.png' });
  ok('«المدفوعات»: الدفعتين قيد المراجعة بالاسم والباقة والمبلغ (7,990) والرقم المرجعي وعلامة المؤسس، والإيصال بيتفتح جوه اللوحة، و«وافق» مقفول من غير المفتاح');
  // مفتاح التوقيع (زي e2e_console)
  const PW = 'Admin#Pass2026', pub = await p.evaluate(async (pw) => { const k = await HSec.genKeys(), wrap = await HSec.wrapPriv(k.priv, pw), auth = { key: 'auth', user: 'hamed', wrap, pub: k.pub, saltD: HSec.b64(HSec.rand(16)) };
    const r = await fetch('/api/store/keys:auth', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ v: { _e: 1, iv: 'wrapped', ct: btoa(unescape(encodeURIComponent(JSON.stringify({ auth, gatecfg: null })))) }, ver: 0 }) }); if (!r.ok) throw new Error('auth put'); return k.pub; }, PW);
  await p.fill('#kpw', PW); await p.click('[data-a="unlock"]'); await p.waitForSelector('.keyst.on'); await card.locator('[data-b="approve"]').click();
  await p.waitForFunction((id) => !document.querySelector('.paycard[data-pay="' + id + '"]'), o.id);
  const sp = await db.prepare('SELECT exp, status, lic FROM specialists WHERE email = ?').bind('mona@x.test').first(); assert.strictEqual(sp.status, 'active');
  const lp = await p.evaluate(async (a) => HSec.verify(a.pub, a.lic), { pub, lic: sp.lic }); assert.strictEqual(lp.em, 'mona@x.test'); assert.strictEqual(lp.pl, 'pro'); assert.strictEqual(lp.exp, sp.exp); assert.strictEqual(lp.lim.clients, 80); assert(Math.abs(sp.exp - (T0 + 365 * 86400)) < 2 * 86400);
  const mine = await site('mona@x.test', 'GET', 'mine'); assert.strictEqual(mine.current.src, 'paid'); assert(mine.current.founder);
  ok('بعد فتح المفتاح: «وافق وفعّل» بيطلّع رخصة موقّعة صحيحة (البريد، «احترافي»، الحدود، سنة من النهارده لأنها كانت تجربة) وبتتحفظ للأخصائية');
  await p.locator('.paycard[data-pay="' + o2.id + '"] [data-b="reject"]').click(); await p.waitForFunction(() => !document.querySelector('.paycard'));
  assert.strictEqual((await site('ali@x.test', 'GET', 'mine')).payments[0].note, 'المبلغ ناقص 100 جنيه');
  await p.click('[data-b="pst"][data-v="done"]'); await p.waitForFunction(() => document.querySelectorAll('.paycard').length === 2); assert(/اتفعّل/.test(await p.textContent('main')) && /مرفوضة/.test(await p.textContent('main')));
  const au = ((await db.prepare("SELECT action FROM audit WHERE action LIKE 'billing.pay.%'").all()).results || []).map((x) => x.action); assert.deepStrictEqual(au.sort(), ['billing.pay.approve', 'billing.pay.reject']);
  ok('الرفض بسبب بيوصل للأخصائي، و«اتحسمت» بتعرض المتفعّل والمرفوض، والاتنين في سجل التدقيق');
  if (SHOT) { await p.screenshot({ path: SHOT + '/c_pays_done_1440.png' }); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await p.screenshot({ path: SHOT + '/c_pays_390.png' }); }
  assert.deepStrictEqual(errs, []); await b.close(); srv.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.error('✘', e); process.exit(1); });
