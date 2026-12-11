// الإدارة 0.7: «إدارة زنها» قابلة للتثبيت على سطح المكتب — فحص Chrome نفسه (CDP getInstallabilityErrors) + عامل الخدمة + الأيقونة المضمّنة + زر «تثبيت على سطح المكتب»
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'admin_worker_inst.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/index.mjs'), wf); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/billing.mjs'), path.join(path.dirname(wf), 'billing.mjs')); const W = await import(fileUrl(wf)); W._test.reset(); W._test.setVerifier(async () => ({ email: 'owner@zenha.test' }));
  const env = { DB: d1(), OWNER_EMAIL: 'owner@zenha.test' }, DIR = path.resolve(__dirname, '../worker/admin/public/console'), TYPES = { '': 'text/html; charset=utf-8', 'manifest.webmanifest': 'application/manifest+json', 'sw.js': 'text/javascript' };
  const srv = http.createServer(async (q, r) => {
    const u = q.url.split('?')[0]; if (u.startsWith('/api/')) { const res = await W.default.fetch(new Request('http://127.0.0.1' + q.url, { method: q.method, headers: q.headers }), env); r.writeHead(res.status, { 'content-type': 'application/json' }); return r.end(Buffer.from(await res.arrayBuffer())); }
    const f = u.replace(/^\/console\/?/, ''); if (!(f in TYPES)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f] }); r.end(fs.readFileSync(path.join(DIR, f || 'index.html')));
  });
  await new Promise((x) => srv.listen(0, '127.0.0.1', x)); const U = 'http://127.0.0.1:' + srv.address().port + '/console/';
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(U); await p.waitForSelector('.journey'); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller || navigator.serviceWorker.getRegistration().then((r) => !!(r && r.active)), null, { timeout: 15000 });
  const cdp = await ctx.newCDPSession(p), man = await cdp.send('Page.getAppManifest'), ie = await cdp.send('Page.getInstallabilityErrors');
  assert(!man.errors.length, JSON.stringify(man.errors)); const m = JSON.parse(man.data); assert.strictEqual(m.name, 'إدارة زنها'); assert.strictEqual(m.display, 'standalone'); assert.strictEqual(m.icons.length, 3); assert(m.icons.every((i) => i.src.startsWith('data:image/png;base64,')));
  assert.deepStrictEqual(ie.installabilityErrors, [], JSON.stringify(ie.installabilityErrors));
  ok('Chrome نفسه يؤكد أن «إدارة زنها» قابلة للتثبيت (لا أخطاء تثبيت): الملف «إدارة زنها» بنافذة مستقلة، والأيقونات الثلاث مضمّنة فلا تحتاج دخولاً منفصلاً خلف Access، وعامل الخدمة مسجّل');
  const sw = await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r && r.scope)); assert(/\/console\/$/.test(sw), sw);
  // زر التثبيت يظهر عند جاهزية المتصفح، ويستدعي نافذة التثبيت
  await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__prompted = 1; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
  await p.waitForSelector('.nv.inst'); if (SHOT) await p.screenshot({ path: SHOT + '_install.png' }); await p.click('.nv.inst'); assert.strictEqual(await p.evaluate(() => window.__prompted), 1); await p.waitForFunction(() => !document.querySelector('.nv.inst'));
  ok('زر «تثبيت على سطح المكتب» يظهر بلون الإدارة عندما يكون المتصفح جاهزاً، ويفتح نافذة التثبيت ثم يختفي');
  const fav = await p.getAttribute('link[rel="icon"]', 'href'); assert(fav.startsWith('data:image/png;base64,')); ok('أيقونة التبويب بالأيقونة الجديدة');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء'); await b.close(); srv.close(); console.log('\nنجح', n, 'اختبارات تثبيت «إدارة زنها» على سطح المكتب');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
