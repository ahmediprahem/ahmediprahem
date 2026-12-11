// 2.45 خطأ المزامنة: جهاز جديد يتأخر سحبه (نت ضعيف أو بيانات كبيرة) ثم يرفع نسخته، فكان يعتبر نسخة جهازك الأول «مسحوبة» ولا يجيبها أبداً
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const serve = async (fetcher) => { const s = http.createServer(async (q, r) => { const ch = []; for await (const c of q) ch.push(c); const res = await fetcher(new Request('https://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(q.method) ? undefined : Buffer.concat(ch) })); const h = {}; res.headers.forEach((v, k) => { h[k] = k === 'set-cookie' ? v.replace('; Secure', '') : v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer())); }); await new Promise((x) => s.listen(0, '127.0.0.1', x)); return s; };
(async () => {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  // المحطة (الخزنة + التسجيل) — REG_KEY مضبوط كالإنتاج، فالتسجيل يمر برخصة التجربة فقط
  const rf = path.join(TMP, 'relay_sync245.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/index.mjs'), rf); const R = await import(fileUrl(rf));
  const renv = { DB: d1(), REG_KEY: 'secret-reg', TRIAL_PUB: JSON.stringify(pub) }, rs = await serve((q) => R.default.fetch(q, renv)), RELAY = 'http://127.0.0.1:' + rs.address().port;
  // موقع الأخصائيين
  const wf = path.join(TMP, 'site_sync245.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), wf); for (const f of ['nc_do.mjs', 'bill_site.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/site', f), path.join(TMP, f)); const W = await import(fileUrl(wf));
  const db = d1(); await db.prepare('CREATE TABLE specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)').run();
  await db.prepare('CREATE TABLE spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))').run();
  let html = fs.readFileSync(path.resolve(__dirname, '../worker/site/public/index.html'), 'utf8'); html = html.replace(/window\.TRIAL_PUB=\{[^;]*\};/, 'window.TRIAL_PUB=' + JSON.stringify(pub) + ';').split('https://hissati.ah6171317.workers.dev').join(RELAY);
  const env = { ADB: db, SESSION_KEY: 'e2e-session-key-abcdefghijklmnop', TRIAL_PRIV: JSON.stringify(priv), GOOGLE_CID: 'x', ASSETS: { fetch: async () => new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }) } };
  W._test.setVerifier(() => null); W._test.setGoogle((t) => t === 'tok-mona' ? { email: 'mona@x.com', name: 'د. منى' } : null);
  const ss = await serve((q) => W.default.fetch(q, env)), URL0 = 'http://127.0.0.1:' + ss.address().port + '/';
  const b = await chromium.launch(), mk = async (tag) => { const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.on('pageerror', (e) => errs.push(tag + ': ' + e)); p.on('dialog', (d) => d.accept()); await p.route(/\/api\/lic(\?|$)/, async (rt) => { const r = await rt.fetch(); let j; try { j = await r.json(); } catch (e) { return rt.fulfill({ response: r }); } if (j && j.ok) { j.needProf = 0; j.needWa = 0; } rt.fulfill({ response: r, json: j }); });      /* 2.35: شاشة «ملفك» لها اختبارها (e2e_onb)، فهنا تُعتبر محفوظة */ await p.route('https://accounts.google.com/**', (rt) => rt.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.google={accounts:{id:{initialize:function(o){window.__gopt=o},renderButton:function(el){el.innerHTML="<button id=\\"gfake\\">G</button>"}}}}' })); return p; };
  const names = (p) => p.evaluate(() => DPApp.S.clients.map((c) => c.name).sort());
  const vers = async () => (await renv.DB.prepare('SELECT COUNT(*) AS n FROM vault_vers').first().catch(() => ({ n: 0 }))).n;
  const upload = async (p) => { const v0 = await vers(); await p.waitForFunction(() => DPApp.HXA.on(), null, { timeout: 20000 }); await p.evaluate(() => DPApp.A.vtNow()); for (let i = 0; i < 60 && (await vers()) <= v0; i++) await p.waitForTimeout(250); assert((await vers()) > v0, 'لم تُرفع نسخة'); };
  const addClient = async (p, nm) => { await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', nm); await p.press('[data-f="name"]', 'Tab'); await p.waitForFunction((x) => DPApp.S.clients.some((c) => c.name === x), nm); };
  // 1) الجهاز الأول: تجربة جديدة بـ Google، ثم عميلتان بخطة
  const A = await mk('A'); await A.goto(URL0); await A.waitForSelector('#gbtn #gfake'); await A.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await A.waitForSelector('#ep2');
  await A.fill('#ep', 'Mona#Pass2026'); await A.fill('#ep2', 'Mona#Pass2026'); await A.click('#ebtn'); await A.waitForSelector('aside .sidebtn', { state: 'attached' });
  await addClient(A, 'سارة'); await A.evaluate(() => { const c = DPApp.S.clients.find((x) => x.name === 'سارة'); Object.assign(c, { sex: 'أنثى', age: 32, weight: 84, height: 164, goal: DATA.settings.goals[1][0], activity: DATA.settings.activity[1][0], meals: 4 }); DPApp.S.cur = c.code; DPApp.A.gen(); });
  await A.waitForFunction(() => DPApp.S.clients.find((x) => x.name === 'سارة').plan); await addClient(A, 'ليلى'); await upload(A);
  ok('الجهاز الأول رفع عملاءه (سارة وليلى)');
  // جهاز جديد والسحب فاشل في الأول (كأن النت ضعيف)
  const B = await mk('B'); let block = true; await B.route(/\/v1\/vault\/get/, (rt) => block ? rt.abort() : rt.continue());
  await B.goto(URL0); await B.waitForSelector('#sem'); await B.fill('#sem', 'mona@x.com'); await B.fill('#spw', 'Mona#Pass2026'); await B.click('#sgo');
  await B.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 60000 }); assert.deepStrictEqual(await names(B), [], 'السحب فاشل فالشاشة فاضية');
  // يضيف عميلاً ويرفع قبل ما يقدر يسحب (ده اللي كان بيخفي بيانات الجهاز الأول للأبد)
  await addClient(B, 'هند'); await upload(B);
  block = false; await B.evaluate(() => DPApp.A.vtSyncNow()); await B.waitForFunction(() => ['سارة', 'ليلى'].every((n) => DPApp.S.clients.some((c) => c.name === n)), null, { timeout: 20000 });
  assert.deepStrictEqual(await names(B), ['سارة', 'ليلى', 'هند']); assert(await B.evaluate(() => !!DPApp.S.clients.find((x) => x.name === 'سارة').plan.days));
  ok('لما النت يرجع: الجهاز الجديد يسحب عملاء الجهاز الأول (سارة بخطتها وليلى) حتى بعد ما رفع نسخته، ومعاهم هند');
  await upload(B); await A.evaluate(() => DPApp.A.vtSyncNow()); await A.waitForFunction(() => DPApp.S.clients.some((c) => c.name === 'هند'), null, { timeout: 15000 }); assert.deepStrictEqual(await names(A), ['سارة', 'ليلى', 'هند']);
  ok('والجهاز الأول ياخد هند: الجهازين متطابقين');
  assert.deepStrictEqual(errs.filter((e) => !/favicon|ERR_|net::|Failed to fetch|40[134]/.test(e)), []); await b.close(); rs.close(); ss.close(); console.log('\nنجح ' + n + ' اختبارات مزامنة 2.45');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
