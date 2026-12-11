// 1.89 مزامنة حساب الأخصائي بين الأجهزة تلقائياً: الجهاز الجديد يفتح وعملاؤه وخططهم فيه مباشرة، بلا إعداد ولا رسالة استرجاع
// حقيقي بالكامل: موقع الأخصائيين (دخول Google مُحاكى + تجربة) + المحطة (تسجيل برخصة التجربة + الخزنة المشفّرة) + «زنها Pro» في 3 متصفحات منفصلة
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const serve = async (fetcher) => { const s = http.createServer(async (q, r) => { const ch = []; for await (const c of q) ch.push(c); const res = await fetcher(new Request('https://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(q.method) ? undefined : Buffer.concat(ch) })); const h = {}; res.headers.forEach((v, k) => { h[k] = k === 'set-cookie' ? v.replace('; Secure', '') : v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer())); }); await new Promise((x) => s.listen(0, '127.0.0.1', x)); return s; };
(async () => {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  // المحطة (الخزنة + التسجيل) — REG_KEY مضبوط كالإنتاج، فالتسجيل يمر برخصة التجربة فقط
  const rf = path.join(TMP, 'relay_sync189.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/index.mjs'), rf); const R = await import(fileUrl(rf));
  const renv = { DB: d1(), REG_KEY: 'secret-reg', TRIAL_PUB: JSON.stringify(pub) }, rs = await serve((q) => R.default.fetch(q, renv)), RELAY = 'http://127.0.0.1:' + rs.address().port;
  // موقع الأخصائيين
  const wf = path.join(TMP, 'site_sync189.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), wf); for (const f of ['nc_do.mjs', 'bill_site.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/site', f), path.join(TMP, f)); const W = await import(fileUrl(wf));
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
  assert(await renv.DB.prepare("SELECT COUNT(*) AS n FROM dietitians").first().then((r) => r.n) >= 1, 'التسجيل برخصة التجربة');
  const blob = JSON.stringify((await renv.DB.prepare('SELECT data FROM vault_chunks').all()).results); assert(!blob.includes('سارة') && !blob.includes('mona@x.com'));
  for (let i = 0; i < 40 && !(await renv.DB.prepare("SELECT cnt FROM dietitians WHERE em = 'mona@x.com'").first()); i++) await A.waitForTimeout(250);
  const rp = await renv.DB.prepare("SELECT cnt, act FROM dietitians WHERE em = 'mona@x.com'").first(); assert.deepStrictEqual([rp.cnt, rp.act], [2, 2], '1.91: تبليغ الأعداد');
  ok('1.91: بعد الرفع يبلّغ «زنها Pro» المحطة بأعداد فقط (عميلان، كلاهما نشط) مع بريد حسابه، لتعرضها لوحة الإدارة');
  ok('الجهاز الأول (تجربة مجانية): يُربط بالمحطة برخصة التجربة، وتُرفع بيانات عملائه تلقائياً مشفّرة (المحطة لا ترى اسماً ولا بريداً)، بلا أي إعداد');
  // 2) جهاز جديد تماماً: يدخل ويجد عملاءه وخططهم من أول شاشة
  const B = await mk('B'); await B.goto(URL0); await B.waitForSelector('#sem'); await B.fill('#sem', 'mona@x.com'); await B.fill('#spw', 'Mona#Pass2026'); await B.click('#sgo');
  await B.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 40000 }); const first = await names(B); assert.deepStrictEqual(first, ['سارة', 'ليلى']);
  assert(await B.evaluate(() => !!DPApp.S.clients.find((x) => x.name === 'سارة').plan.days)); const bt = (await B.textContent('main')) || ''; const mm = /.{0,40}(استرجاع|جارٍ).{0,40}/.exec(bt); assert(!mm, mm && mm[0]);
  if (SHOT) await B.screenshot({ path: SHOT + '_newdevice.png' });
  ok('جهاز جديد: بالبريد وكلمة السر فقط، يفتح «زنها Pro» وعملاؤه (سارة وليلى) وخطة سارة موجودة من أول شاشة، بلا رسالة استرجاع');
  // 3) التعديل في الاتجاهين والحذف
  await addClient(B, 'نور'); await B.evaluate(() => { const c = DPApp.S.clients.find((x) => x.name === 'سارة'); c.weight = 80; c.updated = Date.now(); DPApp.A.tab && 0; return DPApp.A.vtNow(); }); await upload(B);
  await A.evaluate(() => DPApp.A.vtSyncNow()); await A.waitForFunction(() => DPApp.S.clients.some((c) => c.name === 'نور'), null, { timeout: 15000 });
  ok('ما يُضاف على الجهاز الثاني (نور) يظهر على الأول');
  await A.evaluate(() => { const c = DPApp.S.clients.find((x) => x.name === 'ليلى'); DPApp.S.cur = c.code; DPApp.A.del && DPApp.A.del(); }); await A.waitForFunction(() => !DPApp.S.clients.some((c) => c.name === 'ليلى'), null, { timeout: 8000 });
  await upload(A); await B.evaluate(() => DPApp.A.vtSyncNow()); await B.waitForFunction(() => !DPApp.S.clients.some((c) => c.name === 'ليلى'), null, { timeout: 15000 });
  ok('الحذف على جهاز ينتقل للآخر');
  // 4) تغيير كلمة السر لا يُفقد شيئاً
  const cp = await A.evaluate(() => window.HK.changePw('Mona#Pass2026', 'Mona#New2027').catch((e) => 'ERR ' + e.message)); for (let i = 0; i < 40 && (await renv.DB.prepare('SELECT COUNT(DISTINCT vid) AS n FROM vault_vers').first()).n < 2; i++) await A.waitForTimeout(250);
  await db.prepare("UPDATE specialists SET devmax = 3 WHERE email = 'mona@x.com'").run();      // الحد الافتراضي جهازان؛ الثالث يحتاج رفع الحد من لوحة الإدارة
  const tC = Date.now(); const C = await mk('C'); await C.goto(URL0); await C.waitForSelector('#sem'); await C.fill('#sem', 'mona@x.com'); await C.fill('#spw', 'Mona#New2027'); await C.click('#sgo');
  try { await C.waitForSelector('aside .sidebtn, #serr .gerr, #eerr .gerr, #ep', { state: 'attached', timeout: 90000 }); } catch (x) { await C.screenshot({ path: '/tmp/claude-0/-home-user-ahmediprahem/3ee601e6-9bed-5a20-a723-3675399a47e8/scratchpad/s189_C.png' }); throw new Error('C stuck: ' + (await C.evaluate(() => document.body.innerText.slice(0, 400))) + ' | cp=' + JSON.stringify(cp)); } if (!(await C.$('aside .sidebtn'))) throw new Error('C: ' + (await C.textContent('#gcard')).slice(0, 300) + ' | pw=' + JSON.stringify(cp) + ' vids=' + (await renv.DB.prepare('SELECT COUNT(DISTINCT vid) AS n FROM vault_vers').first()).n); assert.deepStrictEqual(await names(C), ['سارة', 'نور']);
  ok('بعد تغيير كلمة السر: جهاز ثالث بكلمة السر الجديدة يجد العملاء كاملين (الخزنة انتقلت للمفتاح الجديد)');
  // 1.93 جهاز جديد بـ Google: «كلمة سر حسابك» يتحقق منها الخادم (لا كلمة جديدة للجهاز)، و«نسيت كلمة سر حسابك؟» يعيّن كلمة واحدة للحساب
  await db.prepare("UPDATE specialists SET devmax = 8 WHERE email = 'mona@x.com'").run();
  const D = await mk('D'); await D.goto(URL0); await D.waitForSelector('#gbtn #gfake'); await D.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await D.waitForSelector('#eacct #ep');
  assert.strictEqual(await D.locator('#ep2').count(), 0); assert(/كلمة سر حسابك/.test(await D.textContent('#gcard')) && !/اختر كلمة سر لهذا الجهاز/.test(await D.textContent('#gcard')));
  await D.fill('#ep', 'Some#Other2028'); await D.click('#ebtn'); await D.waitForFunction(() => /كلمة سر حسابك غير صحيحة/.test(document.querySelector('#eerr').textContent));
  if (SHOT) await D.screenshot({ path: SHOT + '_acctpw.png' });
  await D.waitForTimeout(2100); await D.fill('#ep', 'Mona#New2027'); await D.click('#ebtn'); await D.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 40000 }); assert.deepStrictEqual(await names(D), ['سارة', 'نور']);
  ok('1.93 جهاز جديد بـ Google: يُطلب «كلمة سر حسابك» (لا «اختر كلمة سر لهذا الجهاز»)، والخاطئة تُرفض من الخادم، والصحيحة تفتحه بعملائه من الخزنة نفسها');
  const E = await mk('E'); await E.goto(URL0); await E.waitForSelector('#gbtn #gfake'); await E.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await E.waitForSelector('#eacctfg'); await E.click('#eacctfg'); await E.waitForSelector('#ep2');
  await E.fill('#ep', 'Mona#Reset2029'); await E.fill('#ep2', 'Mona#Reset2029'); await E.click('#ebtn'); await E.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 40000 });
  const F = await mk('F'); await F.goto(URL0); await F.waitForSelector('#sem'); await F.fill('#sem', 'mona@x.com'); await F.fill('#spw', 'Mona#New2027'); await F.click('#sgo'); await F.waitForSelector('#serr .gerr'); assert(/ادخل بزر Google/.test(await F.textContent('#serr')));
  await F.waitForTimeout(2100); await F.fill('#spw', 'Mona#Reset2029'); await F.click('#sgo'); await F.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 40000 });
  ok('«نسيت كلمة سر حسابك؟» بعد دخول Google يعيّن كلمة سر واحدة للحساب: الجديدة تعمل بالبريد من جهاز آخر، والقديمة تُرفض برسالة تدل على زر Google');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await b.close(); rs.close(); ss.close(); console.log('\nنجح', n, 'اختبارات مزامنة الحساب بين الأجهزة 1.89');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1600)); console.log(errs.join('\n').slice(0, 800)); process.exit(1); });
