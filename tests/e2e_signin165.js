// 1.65 شاشة الدخول الجديدة من البداية للنهاية: خادم الموقع الحقيقي (index.mjs) + المتصفح. Google مُحاكى (رمز الهوية فقط).
// أول دخول بـ Google ← تجربة 14 يوماً ← «أكمل حسابك» بكلمة سر ← التطبيق؛ ثم جهاز جديد بالبريد وكلمة السر مباشرة؛ ثم انتهاء التجربة.
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js'), { chromium } = require('playwright');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'site_worker_e2e165.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/site/index.mjs'), wf); const W = await import(fileUrl(wf));
  const db = d1(); await db.prepare('CREATE TABLE specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)').run();
  await db.prepare('CREATE TABLE spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))').run();
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = await crypto.subtle.exportKey('jwk', kp.publicKey), priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  let html = fs.readFileSync(path.resolve(__dirname, '../worker/site/public/index.html'), 'utf8'); html = html.replace(/window\.TRIAL_PUB=\{[^;]*\};/, 'window.TRIAL_PUB=' + JSON.stringify(pub) + ';'); assert(/window\.GOOGLE_CID="/.test(html));
  const env = { ADB: db, SESSION_KEY: 'e2e-session-key-abcdefghijklmnop', TRIAL_PRIV: JSON.stringify(priv), GOOGLE_CID: 'x', ASSETS: { fetch: async () => new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }) } };
  W._test.setVerifier(() => null); W._test.setGoogle((t) => t === 'tok-mona' ? { email: 'mona@x.com', name: 'د. منى' } : null);
  const srv = http.createServer(async (q, r) => { const ch = []; for await (const c of q) ch.push(c); const res = await W.default.fetch(new Request('https://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(ch) }), env); const h = {}; res.headers.forEach((v, k) => { h[k] = k === 'set-cookie' ? v.replace('; Secure', '') : v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer())); });
  await new Promise((x) => srv.listen(0, '127.0.0.1', x)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(), mk = async () => { const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept()); await p.route(/\/api\/lic(\?|$)/, async (rt) => { const r = await rt.fetch(); let j; try { j = await r.json(); } catch (e) { return rt.fulfill({ response: r }); } if (j && j.ok) { j.needProf = 0; j.needWa = 0; } rt.fulfill({ response: r, json: j }); });      /* 2.35: شاشة «ملفك» لها اختبارها (e2e_onb)، فهنا تُعتبر محفوظة */ await p.route('https://accounts.google.com/**', (rt) => rt.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.google={accounts:{id:{initialize:function(o){window.__gopt=o},renderButton:function(el){el.innerHTML="<button id=\\"gfake\\">المتابعة باستخدام Google</button>"}}}}' })); return p; };
  // 1) بلا جلسة: شاشة الدخول الجديدة
  const A = await mk(); await A.goto(URL0); await A.waitForSelector('#gbtn #gfake'); assert(await A.isVisible('#sem') && await A.isVisible('#spw') && await A.isVisible('#sold')); assert(/14 يوماً/.test(await A.textContent('#gcard')));
  assert.strictEqual(await A.evaluate(() => window.__gopt.client_id), await A.evaluate(() => window.GOOGLE_CID)); ok('بلا جلسة: شاشة الدخول الجديدة بزر Google والبريد وكلمة السر و«الدخول القديم»، وذكر التجربة المجانية 14 يوماً');
  // 2) أول دخول بـ Google ← تجربة ← «أكمل حسابك»
  await A.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await A.waitForSelector('#ep2'); const body = await A.textContent('#gcard');
  assert(/أكمل حسابك يا د. منى/.test(body) && /تجربتك المجانية: باقٍ 14 يوماً/.test(body), body); assert.strictEqual((await db.prepare("SELECT status FROM specialists WHERE email = 'mona@x.com'").first()).status, 'trial');
  await A.fill('#ep', 'Mona#Pass2026'); await A.fill('#ep2', 'Mona#Pass2026'); assert.strictEqual(await A.locator('#ewa').count(), 0, '2.35: الواتساب في شاشة «ملفك» بعد الدخول، مش هنا');      // 2.35 بدل خانة 1.88
  if (SHOT) await A.screenshot({ path: SHOT + '_wa.png' }); await A.click('#ebtn'); await A.waitForSelector('aside .sidebtn', { state: 'attached' });
  ok('2.35: «أكمل حسابك» بكلمة السر بس (رقم الواتساب بيتسأل مرة واحدة في شاشة «ملفك» بعد الدخول)');
  assert(await db.prepare("SELECT h FROM spauth WHERE email = 'mona@x.com'").first()); ok('أول دخول بـ Google: تجربة 14 يوماً تلقائياً، «أكمل حسابك» بكلمة سر واحدة تُحفظ للحساب (بصمة على الخادم) وتفتح الجهاز، ثم البرنامج');
  await A.evaluate(() => DPApp.A.new('ex')); await A.fill('[data-f="name"]', 'عميلة منى'); await A.press('[data-f="name"]', 'Tab'); await A.waitForTimeout(500);
  // 3) جهاز جديد: البريد وكلمة السر مباشرة (بلا سؤال ثانٍ)
  const B = await mk(); await B.goto(URL0); await B.waitForSelector('#sem'); await B.fill('#sem', 'mona@x.com'); await B.fill('#spw', 'wrong-pass-1'); await B.click('#sgo'); await B.waitForSelector('#serr .gerr'); assert(/غير صحيحة/.test(await B.textContent('#serr')));
  await B.fill('#spw', 'Mona#Pass2026'); await B.click('#sgo'); await B.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 }); ok('جهاز جديد: البريد وكلمة السر الخاطئة تُرفض برسالة، والصحيحة تفتح البرنامج مباشرة (كلمة سر واحدة للحساب والجهاز)');
  // 3ب) 1.66 الإعدادات ← «الحساب وكلمة السر»: تغيير كلمة السر (الحالية الخاطئة تُرفض)، وإعادة تشفير البيانات، والدخول بالجديدة
  await B.evaluate(() => DPApp.A.new('ex')); await B.fill('[data-f="name"]', 'عميل الجهاز ب'); await B.press('[data-f="name"]', 'Tab'); await B.waitForTimeout(400);
  await B.evaluate(() => DPApp.A.settings()); await B.click('[data-a="setTab"][data-v="acct"]'); await B.waitForSelector('[data-a="acPw"]'); assert(/mona@x.com/.test(await B.textContent('.acp166')));
  await B.fill('#ac_old', 'wrong-old-123'); await B.fill('#ac_new', 'Mona#New2027'); await B.fill('#ac_new2', 'Mona#New2027'); await B.click('[data-a="acPw"]'); await B.waitForSelector('#ac_msg .warn'); assert(/الحالية غير صحيحة/.test(await B.textContent('#ac_msg')));
  await B.fill('#ac_old', 'Mona#Pass2026'); await B.click('[data-a="acPw"]'); await B.waitForSelector('#ac_msg .ok', { timeout: 30000 });
  await B.reload(); await B.waitForSelector('aside .sidebtn', { state: 'attached' }); assert(await B.evaluate(() => DPApp.S.clients.some((c) => c.name === 'عميل الجهاز ب'))); await B.evaluate(() => DPApp.A.lock()).catch(() => { }); await B.waitForSelector('#ep'); await B.fill('#ep', 'Mona#Pass2026'); await B.click('#ebtn'); await B.waitForSelector('#eerr .gerr'); await B.waitForTimeout(3000); await B.fill('#ep', 'Mona#New2027'); await B.click('#ebtn'); await B.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 15000 }).catch(async (e) => { console.log('DBG', await B.evaluate(() => [getComputedStyle(document.querySelector('#gate')).display, document.querySelector('#gcard') && document.querySelector('#gcard').innerText.slice(0,200), window.__appStarted, document.querySelectorAll('aside .sidebtn').length, document.querySelector('aside') && document.querySelector('aside').innerHTML.slice(0,200)]), errs); throw e; }); assert(await B.evaluate(() => DPApp.S.clients.some((c) => c.name === 'عميل الجهاز ب')));
  await db.prepare("UPDATE specialists SET devmax = 5 WHERE email = 'mona@x.com'").run();      // جهاز ثالث (الحد الافتراضي جهازان)
  const C = await mk(); await C.goto(URL0); await C.waitForSelector('#sem'); await C.fill('#sem', 'mona@x.com'); await C.fill('#spw', 'Mona#Pass2026'); await C.click('#sgo'); await C.waitForSelector('#serr .gerr'); await C.fill('#spw', 'Mona#New2027'); await C.click('#sgo'); await C.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 });
  ok('الإعدادات ← «الحساب وكلمة السر»: الحالية الخاطئة تُرفض، والتغيير يعيد تشفير بيانات الجهاز (العميل باقٍ وكلمة السر القديمة لا تفتح)، والجديدة تعمل للدخول بالبريد من أي جهاز');
  await C.evaluate(() => fetch('/api/auth/logout', { method: 'POST' })); await C.reload(); await C.waitForSelector('#sforgot'); await C.click('#sforgot'); assert(/المتابعة باستخدام Google/.test(await C.textContent('#serr')) && /كود الاسترداد/.test(await C.textContent('#serr'))); ok('«نسيت كلمة السر؟» في شاشة الدخول يشرح الطريق: الدخول بـ Google، ثم التغيير من الإعدادات أو البدء الجديد بكود الاسترداد');
  // 4) إعادة التحميل على الجهاز الأول: الجلسة باقية، تُطلب كلمة سر الجهاز فقط
  await A.reload(); await A.waitForSelector('aside .sidebtn', { state: 'attached' }); assert(await A.evaluate(() => DPApp.S.clients.some((c) => c.name === 'عميلة منى')));
  ok('الجلسة تبقى بعد إعادة التحميل (30 يوماً)، ودخول Google يفتح بيانات الجهاز مباشرة (2.49) وعملاؤه موجودون');
  // 1.94 زر «رجوع» أعلى كل خطوة: الخطوة الداخلية ترجع خطوة، والعامة ترجع لشاشة الدخول الأولى
  await A.evaluate(() => DPApp.A.lock()).catch(() => { }); await A.waitForSelector('#gback'); if (SHOT) await A.screenshot({ path: SHOT + '_back.png' }); await A.click('#eforgot'); await A.waitForSelector('#fgNew'); await A.click('#gback'); await A.waitForSelector('#ep'); assert.strictEqual(await A.locator('#fgNew').count(), 0);
  await A.click('#gback'); await A.waitForSelector('#sem'); assert.strictEqual(await A.locator('#gback').count(), 0, 'لا رجوع في الشاشة الأولى');
  await A.fill('#sem', 'mona@x.com'); await A.fill('#spw', 'Mona#New2027'); await A.click('#sgo'); await A.waitForSelector('#ep'); await A.fill('#ep', 'Mona#Pass2026'); await A.click('#ebtn'); await A.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 });      // كلمة سر الجهاز القديمة (الحل الثاني لم يُنفَّذ بعد)
  ok('1.94 زر «رجوع» أعلى كل خطوة: من «نسيت كلمة السر؟» يرجع للخطوة السابقة، ومن شاشة الجهاز يرجع لشاشة الدخول الأولى (ولا يظهر فيها)، ثم الدخول يعمل');
  // 1.98 كل خطوة دخول لها رابط، وزرّا الرجوع والتقدّم في المتصفح يتنقلان بينها، ورابط الصفحة المطلوب يُفتح بعد الدخول
  await A.evaluate(() => DPApp.A.lock()).catch(() => { }); await A.waitForSelector('#ep');      // 2.49: «قفل» يلغي ثقة Google فتُطلب كلمة سر الجهاز
  await A.evaluate(() => fetch('/api/auth/logout', { method: 'POST' })); await A.goto(URL0 + '#/chat'); await A.reload(); await A.waitForSelector('#sem'); const HH = () => A.evaluate(() => location.hash);
  assert.strictEqual(await HH(), '#/login/signin'); await A.fill('#sem', 'mona@x.com'); await A.fill('#spw', 'Mona#New2027'); await A.click('#sgo'); await A.waitForSelector('#ep'); assert.strictEqual(await HH(), '#/login/account');
  await A.click('#eforgot'); await A.waitForSelector('#fgNew'); assert.strictEqual(await HH(), '#/login/forgot');
  await A.goBack(); await A.waitForSelector('#ep'); assert.strictEqual(await A.locator('#fgNew').count(), 0); assert.strictEqual(await HH(), '#/login/account');
  await A.goForward(); await A.waitForSelector('#fgNew'); await A.goBack(); await A.waitForSelector('#ep');
  await A.fill('#ep', 'Mona#Pass2026'); await A.click('#ebtn'); await A.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 }); await A.waitForFunction(() => location.hash === '#/chat', null, { timeout: 15000 });
  ok('1.98 روابط خطوات الدخول: #/login/signin ← account ← forgot، وزر الرجوع في المتصفح يعود خطوة والتقدّم يتقدّم، وبعد الدخول يُفتح الرابط المطلوب (#/chat)');
  // 5) انتهاء التجربة: تتوقف النسخة برسالة واضحة، والخروج متاح
  await db.prepare("UPDATE specialists SET exp = ? WHERE email = 'mona@x.com'").bind(Math.floor(Date.now() / 1000) - 5).run(); await A.reload(); await A.waitForSelector('#emOut'); assert(/انتهت تجربتك المجانية/.test(await A.textContent('#gcard')));
  await A.click('#emOut'); await A.waitForSelector('#gbtn'); ok('بعد 14 يوماً: «انتهت تجربتك المجانية… بياناتك محفوظة» ولا دخول، و«تسجيل الخروج» يعيد شاشة الدخول');
  // 6) الإدارة تمدّد: رخصة عادية موقّعة من المدير ← يعود الدخول (هنا نمدّد مدة التجربة نفسها للتجربة الآلية)
  await db.prepare("UPDATE specialists SET exp = ? WHERE email = 'mona@x.com'").bind(Math.floor(Date.now() / 1000) + 86400).run(); await A.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await A.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 }); ok('بعد تمديد الإدارة يعود الدخول (بـ Google مباشرة على جهاز سبق فتحه)');
  // 2.49 زر Google لحساب بلا كلمة سر على الخادم (needPw) وبعد تسجيل الخروج من الجلسة: لا تُطلب كلمة سر الجهاز
  await db.prepare("DELETE FROM spauth WHERE email = 'mona@x.com'").run(); await A.evaluate(() => fetch('/api/auth/logout', { method: 'POST' })); await A.reload(); await A.waitForSelector('#sem');
  await A.evaluate(() => window.__zgCred({ credential: 'tok-mona' })); await A.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 }); assert.strictEqual(await A.locator('#ep').count(), 0);
  await A.waitForFunction(() => true); await new Promise((r) => setTimeout(r, 1500)); assert(await db.prepare("SELECT email FROM spauth WHERE email = 'mona@x.com'").first(), 'لم تُحفظ كلمة سر الحساب على الخادم');
  ok('2.49: زر Google لحساب بلا كلمة سر على الخادم يدخل مباشرة، وتُحفظ كلمة سر الحساب على الخادم في الخلفية');
  // 2.49 الدخول بالبريد وكلمة سر الحساب (تختلف عن كلمة سر الجهاز) على جهاز سبق فتحه: لا تُطلب كلمة سر الجهاز
  await A.evaluate(() => fetch('/api/auth/logout', { method: 'POST' })); await A.reload(); await A.waitForSelector('#sem'); await A.fill('#sem', 'mona@x.com'); await A.fill('#spw', 'Mona#Pass2026'); await A.click('#sgo'); await A.waitForSelector('aside .sidebtn', { state: 'attached', timeout: 30000 }); assert.strictEqual(await A.locator('#ep').count(), 0);
  ok('2.49: الدخول بالبريد وكلمة السر على جهاز سبق فتحه يدخل مباشرة');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات الدخول الجديد 1.65–1.66'); await b.close(); srv.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
