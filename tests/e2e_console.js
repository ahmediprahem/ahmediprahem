// لوحة مالك «زنها» (إ1، الإدارة 0.3): الخادم الحقيقي (worker/admin) بقاعدة اختبار؛ نظرة عامة، الأخصائيون (بحث وتصفية وواتساب)، النسخ والاسترجاع، الجوال
// البيانات هنا بيانات اختبار تُنشأ في قاعدة مؤقتة. SHOT=مسار لحفظ اللقطات.
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const MPAGES = ['ov', 'sp', 'zu', 'res', 'bk', 'audit'], MSEL = { ov: '.journey', sp: '#q', zu: '.zkc', res: '.mrow', bk: '[data-a="bkNow"]', audit: 'table.au' };
const SHOT = process.env.SHOT || '', DPR = +process.env.SHOT_DPR || 2; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'admin_worker_console.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/index.mjs'), wf); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/billing.mjs'), path.join(path.dirname(wf), 'billing.mjs'));
  const W = await import(fileUrl(wf)), html = fs.readFileSync(path.resolve(__dirname, '../worker/admin/public/console/index.html'));
  const store = new Map(), BK = { put: async (k, v) => store.set(k, { v: String(v), up: new Date() }), get: async (k) => store.has(k) ? { text: async () => store.get(k).v } : null, list: async ({ prefix }) => ({ objects: [...store.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: store.get(k).v.length, uploaded: store.get(k).up })) }), delete: async (k) => store.delete(k) };
  // 1.91 محطة حقيقية عبر «الوصلة الداخلية» ببيانات اختبار (أعداد العملاء واستهلاك يتجاوز الحدود)
  const rf = path.join(TMP, 'relay_console.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/index.mjs'), rf); const RW = await import(fileUrl(rf)), renv = { DB: d1(), ADMIN_STATS_KEY: 'z'.repeat(40) };
  await RW.default.fetch(new Request('https://r.x/v1/health'), renv); const dday = new Date().toISOString().slice(0, 10), TT = Math.floor(Date.now() / 1000);
  for (const [id, em, cnt, act] of [['d1', 'rana@clinic.test', 48, 31], ['d2', 'hany@clinic.test', 22, 9], ['d3', 'salma@clinic.test', 6, 6]]) await renv.DB.prepare("INSERT INTO dietitians (id, sig, enc, name, created, em, cnt, act, rep) VALUES (?, '{}', '{}', '', ?, ?, ?, ?, ?)").bind(id, TT, em, cnt, act, TT).run();
  const ZN = ['منة', 'هدى', 'كريم', 'ريم', 'ياسر', 'سلوى', 'عمر'], ZL = [3600, 7200, 3 * 86400, 10 * 86400, 45 * 86400, 0, 20 * 3600];
  for (let i = 0; i < 7; i++) await renv.DB.prepare("INSERT INTO clients (id, did, sig, enc, label, created, last) VALUES (?, ?, '{}', '{}', ?, ?, ?)").bind('c' + i, i < 5 ? 'd1' : 'd2', ZN[i], TT - 60 * 86400, ZL[i] ? TT - ZL[i] : null).run();
  await renv.DB.prepare("INSERT INTO vaults (vid, ah, head, owner, created) VALUES ('v1', 'h', 1, 'd1', 1)").run(); await renv.DB.prepare("INSERT INTO vault_chunks (vid, up, idx, data, ts) VALUES ('v1', 'u', 0, ?, 1)").bind('x'.repeat(240000)).run();
  await renv.DB.prepare("INSERT INTO msgs (rcpt, sender, kind, body, ts) VALUES ('c1', 'd1', 'm', ?, 1)").bind('y'.repeat(90000)).run();
  for (const [k, v] of [['ai.m.d1.' + dday, 57], ['ai.pl.d2.' + dday, 120], ['ai.' + 'd1.' + dday, 12], ['ai.img.' + dday, 139]]) await renv.DB.prepare('INSERT INTO kv (k, v) VALUES (?, ?)').bind(k, String(v)).run();
  const env = { DB: d1(), OWNER_EMAIL: 'owner@zenha.test', BK, ADMIN_STATS_KEY: 'z'.repeat(40), RELAY: { fetch: (u, i) => RW.default.fetch(new Request(u, i), renv) } };
  W._test.reset(); W._test.setVerifier((req) => ({ email: 'owner@zenha.test' }));
  const srv = http.createServer(async (q, r) => {
    if (/\/(sw\.js|manifest\.webmanifest)$/.test(q.url.split('?')[0])) { const f = q.url.split('?')[0].split('/').pop(); r.writeHead(200, { 'content-type': f === 'sw.js' ? 'text/javascript' : 'application/manifest+json' }); return r.end(fs.readFileSync(path.resolve(__dirname, '../worker/admin/public/console/' + f))); }      // 0.7
    if (!q.url.startsWith('/api/')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(html); }
    const ch = []; for await (const c of q) ch.push(c); const res = await W.default.fetch(new Request('http://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD', 'DELETE'].includes(q.method) ? undefined : Buffer.concat(ch) }), env);
    const h = {}; res.headers.forEach((v, k) => { h[k] = v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer()));
  });
  await new Promise((x) => srv.listen(0, '127.0.0.1', x)); const U = 'http://127.0.0.1:' + srv.address().port + '/console/';
  // بيانات اختبار
  const T = Math.floor(Date.now() / 1000), D = 86400; await W.default.fetch(new Request('http://x/api/me'), env); await env.DB.prepare("CREATE TABLE IF NOT EXISTS spdevices (email TEXT, dev TEXT, label TEXT, first INTEGER, last INTEGER)").run();
  const S = [['salma@clinic.test', 'د. سلمى عادل', 'trial', T + 2 * D, T - 12 * D, T - 3600, '+201001234567', 'google-trial'], ['nour@clinic.test', 'د. نور الهدى', 'trial', T + 9 * D, T - 5 * D, T - 2 * D, '+966501112233', 'google-trial'], ['mahmoud@clinic.test', 'د. محمود سامي', 'trial', T - 3 * D, T - 17 * D, T - 6 * D, null, 'google-trial'],
    ['rana@clinic.test', 'د. رنا خالد', 'active', T + 200 * D, T - 70 * D, T - 7200, '+971501234567', 'owner@zenha.test'], ['hany@clinic.test', 'د. هاني فؤاد', 'active', T + 5 * D, T - 120 * D, T - D, '+201112223344', 'owner@zenha.test'], ['dina@clinic.test', 'د. دينا مراد', 'off', 0, T - 150 * D, T - 40 * D, null, 'owner@zenha.test']];
  for (const s of S) await env.DB.prepare('INSERT INTO specialists (email, name, status, exp, created, last_seen, wa, updated_by, updated, devmax) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 2)').bind(s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[4]).run();
  await env.DB.prepare("INSERT INTO spdevices VALUES ('rana@clinic.test', 'dev1', 'Android', ?, ?)").bind(T, T).run(); await W.default.scheduled({}, env, {});
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: SHOT ? DPR : 1 }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  // 1) نظرة عامة
  await p.goto(U); await p.waitForSelector('.journey'); const jt = await p.textContent('.journey');
  assert(/كل الأخصائيين\s*6/.test(jt) && /في التجربة المجانية\s*2/.test(jt) && /انتهت تجربتهم ولم يشتركوا\s*1/.test(jt) && /مشتركون نشطون\s*2/.test(jt), jt);
  const att = await p.textContent('.row2 .panel:nth-child(2)'); assert(/د. سلمى عادل/.test(att) && /د. هاني فؤاد/.test(att) && /آخر نسخة احتياطية/.test(att) && /2 أخصائي بلا رقم واتساب/.test(att), att);
  const wa = await p.getAttribute('.row2 .panel:nth-child(2) a.wa >> nth=0', 'href'); assert(/^https:\/\/wa\.me\/201001234567\?text=/.test(wa), wa);
  assert.strictEqual(await p.getAttribute('[data-go="ov"]', 'aria-current'), 'page'); assert.strictEqual(await p.textContent('.nv .cnt'), '2'); assert((await p.locator('.nv.soon').count()) >= 4);      // 3.01: «المحتوى المشترك» صار صفحتين حقيقيتين (قاعدة الأغذية ومراجعو المكتبة)
  const fam = await p.evaluate(() => [getComputedStyle(document.querySelector('.journey .v')).fontFamily, getComputedStyle(document.body).fontFamily, getComputedStyle(document.querySelector('h1')).letterSpacing]); assert(/Alexandria/.test(fam[0]) && /Hissa Plex/.test(fam[1]) && fam[2] === 'normal', fam.join('|'));
  if (SHOT) await p.screenshot({ path: SHOT + '_ov.png', fullPage: true });
  ok('نظرة عامة: رحلة الأخصائي بأرقام حقيقية (6 كلهم، 2 في التجربة، 1 انتهت تجربته، 2 نشطان)، و«يحتاج انتباهك» برخص الأسبوع وزر واتساب برسالة جاهزة، وآخر نسخة، ومن بلا رقم؛ Alexandria للأرقام وPlex للنص بلا تباعد أحرف');
  // 2) الأخصائيون
  await p.click('[data-go="sp"]'); await p.waitForSelector('#q'); assert.strictEqual(await p.locator('tbody tr').count(), 6); assert(/#\/sp$/.test(p.url()));
  await p.click('.chip[data-f="trial"]'); assert.strictEqual(await p.locator('tbody tr').count(), 2); await p.click('.chip[data-f="nowa"]'); assert.strictEqual(await p.locator('tbody tr').count(), 2);
  await p.click('.chip[data-f="all"]'); await p.fill('#q', 'رنا'); await p.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1); assert(/1 من 2/.test(await p.textContent('tbody tr')));
  await p.fill('#q', '+9665'); await p.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1 && /نور الهدى/.test(document.querySelector('tbody').textContent)); await p.fill('#q', '');
  if (SHOT) await p.screenshot({ path: SHOT + '_sp.png', fullPage: true });
  ok('الأخصائيون: القائمة الكاملة بالحالة والانتهاء والأجهزة وآخر دخول والواتساب، وتصفية بالحالة و«بلا واتساب»، والبحث بالاسم أو الرقم');
  // 3) النسخ
  await p.click('[data-go="bk"]'); await p.waitForSelector('[data-a="bkNow"]'); const r0 = await p.locator('tbody tr').count(); await p.click('[data-a="bkNow"]'); await p.waitForFunction((r) => document.querySelectorAll('tbody tr').length > r, r0);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="dl"] >> nth=0')]); assert.strictEqual(JSON.parse(fs.readFileSync(await dl.path(), 'utf8')).app, 'zenha-admin');
  if (SHOT) await p.screenshot({ path: SHOT + '_bk.png', fullPage: true });
  await env.DB.prepare("DELETE FROM specialists WHERE email = 'rana@clinic.test'").run(); p.once('dialog', (d) => d.accept('استرجاع'));
  await p.click('[data-a="res"] >> nth=0'); await p.waitForFunction(() => /تم الاسترجاع/.test(document.body.textContent)); assert((await env.DB.prepare("SELECT email FROM specialists WHERE email = 'rana@clinic.test'").first()));
  ok('النسخ والاسترجاع: «نسخة الآن» وتنزيل ملف، وبعد حذف أخصائية بالخطأ «استرجاع» بكلمة التأكيد يعيدها');
  // 5) إ2: إدارة الأخصائي بمفتاح التوقيع (يُفتح بكلمة سر المدير في المتصفح فقط)
  const PW = 'Admin#Pass2026', pub = await p.evaluate(async (pw) => { const k = await HSec.genKeys(), wrap = await HSec.wrapPriv(k.priv, pw), auth = { key: 'auth', user: 'hamed', wrap, pub: k.pub, saltD: HSec.b64(HSec.rand(16)) };
    const r = await fetch('/api/store/keys:auth', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ v: { _e: 1, iv: 'wrapped', ct: btoa(unescape(encodeURIComponent(JSON.stringify({ auth, gatecfg: null })))) }, ver: 0 }) }); if (!r.ok) throw new Error('auth put ' + r.status); return k.pub; }, PW);
  const row = async (e) => env.DB.prepare('SELECT * FROM specialists WHERE email = ?').bind(e).first();
  await p.click('[data-go="sp"]'); await p.waitForSelector('[data-a="spOpen"]'); await p.click('[data-a="spOpen"][data-e="mahmoud@clinic.test"]'); await p.waitForSelector('dialog.drawer[open]');
  assert(await p.isDisabled('dialog [data-a="sub"][data-d="365"]')); assert(/انتهت التجربة/.test(await p.textContent('dialog .dh'))); if (SHOT) await p.screenshot({ path: SHOT + '_drawer_locked.png' });
  await p.fill('#kpw', 'wrong-password'); await p.click('[data-a="unlock"]'); await p.waitForFunction(() => /غير صحيحة/.test(document.querySelector('#kerr').textContent));
  await p.fill('#kpw', PW); await p.click('[data-a="unlock"]'); await p.waitForSelector('dialog .keyst.on'); assert(!(await p.isDisabled('dialog [data-a="sub"][data-d="365"]')));
  await p.click('dialog [data-a="sub"][data-d="365"]'); await p.waitForFunction(() => /نشط/.test(document.querySelector('dialog .dh').textContent));
  let r1 = await row('mahmoud@clinic.test'); assert.strictEqual(r1.status, 'active'); assert(Math.abs(r1.exp - (T + 365 * D)) < 120, 'سنة من اليوم');
  const v1 = await p.evaluate(([pk, t]) => HSec.verify(pk, t), [pub, r1.lic]); assert.strictEqual(v1.em, 'mahmoud@clinic.test'); assert.strictEqual(v1.exp, r1.exp);
  if (SHOT) await p.screenshot({ path: SHOT + '_drawer.png' });
  ok('إ2: «إدارة» تفتح لوحة الأخصائي؛ التفعيل معطّل حتى يُفتح مفتاح التوقيع بكلمة سر المدير (الخاطئة تُرفض)، و«سنة» تفعّل اشتراكاً من اليوم برخصة موقّعة بمفتاح المدير تتحقق بمفتاحه العام');
  await p.fill('#dwa', '٠٠٢٠ ١٢٢ ٣٣٣ ٤٤٤٤'); await p.click('[data-a="saveWa"]'); await p.waitForFunction(() => document.querySelector('dialog a.wa')); assert.strictEqual((await row('mahmoud@clinic.test')).wa, '+201223334444');
  await p.keyboard.press('Escape'); await p.click('[data-a="spOpen"][data-e="salma@clinic.test"]'); await p.waitForSelector('dialog [data-a="trial7"]'); const e0 = (await row('salma@clinic.test')).exp;
  await p.click('dialog [data-a="trial7"]'); await p.waitForFunction((x) => true, null); await p.waitForTimeout(600); r1 = await row('salma@clinic.test'); assert.strictEqual(r1.status, 'trial'); assert.strictEqual(r1.exp, e0 + 7 * D);
  ok('رقم الواتساب يُحفظ من اللوحة (يُوحَّد بمفتاح الدولة)، و«تمديد التجربة 7 أيام» يمدّ من نهاية التجربة ويبقيها تجربة');
  await p.keyboard.press('Escape'); await p.click('[data-a="spOpen"][data-e="rana@clinic.test"]'); await p.waitForSelector('dialog [data-a="devFree"]'); p.once('dialog', (d) => d.accept()); await p.click('dialog [data-a="devFree"]');
  await p.waitForFunction(() => !document.querySelector('dialog [data-a="devFree"]')); assert.strictEqual((await env.DB.prepare("SELECT COUNT(*) AS n FROM spdevices WHERE email = 'rana@clinic.test'").first()).n, 0);
  await p.selectOption('#ddm', '5'); await p.waitForTimeout(700); assert.strictEqual((await row('rana@clinic.test')).devmax, 5);
  p.once('dialog', (d) => d.accept()); await p.click('dialog [data-a="toggle"]'); await p.waitForFunction(() => /موقوف/.test(document.querySelector('dialog .dh').textContent)); assert.strictEqual((await row('rana@clinic.test')).status, 'off');
  await p.click('dialog [data-a="toggle"]'); await p.waitForFunction(() => /نشط/.test(document.querySelector('dialog .dh').textContent));
  ok('الأجهزة: تحرير جهاز وتغيير الحد؛ والحساب: إيقاف (بتأكيد) وإعادة تفعيل');
  await p.keyboard.press('Escape'); await p.click('[data-a="spNew"]'); await p.waitForSelector('#nem'); await p.click('[data-a="spAdd"]'); await p.waitForFunction(() => /اكتب بريد/.test(document.querySelector('#nerr').textContent));
  await p.fill('#nem', 'Yasmin@Clinic.test'); await p.fill('#nnm', 'د. ياسمين علي'); await p.fill('#nwa', '+966 55 123 4567'); await p.selectOption('#nd', '90'); if (SHOT) await p.screenshot({ path: SHOT + '_new.png' });
  await p.click('[data-a="spAdd"]'); await p.waitForFunction(() => [...document.querySelectorAll('tbody td b')].some((b) => b.textContent === 'د. ياسمين علي'));
  r1 = await row('yasmin@clinic.test'); assert.strictEqual(r1.status, 'active'); assert.strictEqual(r1.wa, '+966551234567'); assert(Math.abs(r1.exp - (T + 90 * D)) < 120); assert.strictEqual((await p.evaluate(([pk, t]) => HSec.verify(pk, t), [pub, r1.lic])).n, 'د. ياسمين علي');
  ok('«أخصائي جديد»: البريد والاسم والواتساب والمدة وحد الأجهزة، برخصة موقّعة، ويظهر في القائمة فوراً');
  await p.click('[data-a="spOpen"][data-e="yasmin@clinic.test"]'); await p.waitForSelector('dialog [data-a="spDel"]'); p.once('dialog', (d) => d.accept('wrong@x.com')); await p.click('dialog [data-a="spDel"]'); await p.waitForTimeout(500); assert(await row('yasmin@clinic.test'));
  p.once('dialog', (d) => d.accept('yasmin@clinic.test')); await p.click('dialog [data-a="spDel"]'); await p.waitForFunction(() => ![...document.querySelectorAll('tbody td b')].some((b) => b.textContent === 'د. ياسمين علي')); assert(!(await row('yasmin@clinic.test')));
  const au = (await env.DB.prepare("SELECT action FROM audit WHERE action LIKE 'spec.%'").all()).results.map((x) => x.action); assert(au.includes('spec.add') && au.includes('spec.del') && au.includes('spec.devfree'));
  ok('الحذف يحتاج كتابة بريد الأخصائي (الخاطئ لا يحذف)، وكل الإجراءات في سجل التدقيق');
  // 6) 1.91 عملاء كل أخصائي والموارد والحدود
  await p.click('[data-go="ov"]'); await p.waitForSelector('.journey'); const s2 = await p.textContent('.stat2'); assert(/76/.test(s2) && /46/.test(s2) && /عملاء الأخصائيين/.test(s2) && /مرتبطون بتطبيق/.test(s2), s2);
  const at2 = await p.evaluate(() => [...document.querySelectorAll('.panel')].find((x) => /يحتاج انتباهك/.test(x.querySelector('h2') ? x.querySelector('h2').textContent : '')).textContent); assert(/وجبة بالذكاء الاصطناعي — 95%/.test(at2), at2);
  if (SHOT) await p.screenshot({ path: SHOT + '_ov2.png', fullPage: true });
  await p.click('[data-go="sp"]'); await p.waitForSelector('#q'); const rr = await p.textContent('tbody'); assert(/48 \(31 نشط\)/.test(rr) && /5 على «زنها»/.test(rr) && /لم يبلّغ بعد/.test(rr), rr.slice(0, 400));
  if (SHOT) await p.screenshot({ path: SHOT + '_sp2.png', fullPage: true });
  ok('1.91: عملاء كل أخصائي في القائمة (48، منهم 31 نشطاً، و5 على «زنها»؛ ومن لم يبلّغ بعد)، ومجموعهم في «نظرة عامة» (76، منهم 46 نشطاً)، وتنبيه الذكاء الاصطناعي 95% في «يحتاج انتباهك»');
  await p.click('[data-go="res"]'); await p.waitForSelector('.mrow'); const rt = await p.textContent('main');
  assert(/خزنات الأخصائيين/.test(rt) && /الرسائل والمحادثات/.test(rt) && /غير مربوطة/.test(rt) && /صور الوصفات \(للمحطة كلها\) — 93% \(خطر\)/.test(rt) && /المخطِّط الذكي — 75%/.test(rt), rt.slice(0, 600));
  assert(await p.$('main a.btn[href*="dash.cloudflare.com"]')); assert(await p.$('.meter i.crit') && await p.$('.meter i.warn'));
  if (SHOT) await p.screenshot({ path: SHOT + '_res.png', fullPage: true });
  ok('«الموارد والحدود»: الحدود بأشرطة ملوّنة (أخضر/برتقالي/أحمر)، والمساحة لكل وظيفة، واستهلاك الذكاء الاصطناعي لكل خدمة، والتنبيهات (93% خطر، 75% تنبيه)، وزر «أضف مساحة»، وطلبات الخادم «غير مربوطة» حتى يُضاف مفتاح الإحصاءات');
  // 7) 1.92 مستخدمو «زنها»
  await p.click('[data-go="zu"]'); await p.waitForSelector('.zk'); const zk = await p.textContent('.zk'); assert(/7\s*كل المستخدمين/.test(zk) && /3\s*دخلوا اليوم/.test(zk) && /4\s*خلال 7 أيام/.test(zk) && /2\s*غائبون أكثر من أسبوع/.test(zk) && /1\s*غائبون أكثر من شهر/.test(zk), zk);
  assert.strictEqual(await p.locator('tbody tr').first().locator('td').first().textContent(), 'منة'); assert(/د. رنا خالد/.test(await p.textContent('tbody')));
  await p.click('[data-zf="idle7"]'); assert.strictEqual(await p.locator('.row2 .panel:first-child tbody tr').count(), 2); await p.click('[data-zf="all"]'); await p.fill('#zq', 'هاني'); await p.waitForFunction(() => document.querySelectorAll('.row2 .panel:first-child tbody tr').length === 2);
  await p.fill('#zq', ''); if (SHOT) await p.screenshot({ path: SHOT + '_zu.png', fullPage: true });
  ok('1.92 «مستخدمو زنها»: الكل (7)، ودخلوا اليوم (3)، وخلال أسبوع (4)، والغائبون أكثر من أسبوع (2) وشهر (1)؛ والقائمة بالاسم والأخصائي وآخر ظهور مع التصفية والبحث، وجدول حسب الأخصائي');
  // 8) Ralph 1: الرأس الموحّد، البحث الشامل، هياكل التحميل، الخطأ وإعادة المحاولة، عدم الاتصال، وصياغة الأيام والنسب
  const fresh = async (pg, sel) => { await p.goto('about:blank'); await p.goto(U + '#/' + pg); await p.waitForSelector(sel); };
  for (const [pg, sel] of Object.entries(MSEL)) { await fresh(pg, sel); await p.waitForSelector('#upd'); const hd = await p.textContent('.head'); assert(/آخر تحديث\s*\d/.test(hd) && /20\d\d/.test(hd) && (await p.$('.head [data-a="refresh"]')) && (await p.$('.topbar #gq')), pg + ' ' + hd); }
  await fresh('sp', '#q'); const c0 = await p.locator('tbody tr').count();
  await env.DB.prepare("INSERT INTO specialists (email, name, status, exp, created, last_seen, wa, updated_by, updated, devmax) VALUES ('new@clinic.test', 'د. جديد', 'trial', ?, ?, 0, '', 'x', ?, 2)").bind(T + 9 * D, T, T).run();
  assert.strictEqual(await p.locator('tbody tr').count(), c0); await p.click('[data-a="refresh"]'); await p.waitForFunction((c) => document.querySelectorAll('tbody tr').length === c + 1, c0); await p.waitForFunction(() => /حُدّثت البيانات/.test(document.body.textContent));
  await env.DB.prepare("DELETE FROM specialists WHERE email = 'new@clinic.test'").run();
  ok('رأس موحّد في كل صفحة: العنوان والتاريخ و«آخر تحديث» وزر «تحديث» (يجلب الجديد من الخادم) والبحث الشامل');
  await fresh('ov', '.journey'); await p.keyboard.press('/'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'gq');
  await p.keyboard.type('رنا'); await p.waitForSelector('.gso'); assert.strictEqual(await p.locator('.gso').count(), 1); assert.strictEqual(await p.getAttribute('#gq', 'aria-expanded'), 'true');
  await p.keyboard.press('Enter'); await p.waitForSelector('dialog.drawer[open]'); assert(/د. رنا خالد/.test(await p.textContent('dialog .dh'))); await p.keyboard.press('Escape');
  await p.fill('#gq', '٩٧١٥٠'); await p.waitForFunction(() => document.querySelectorAll('.gso').length === 1 && /رنا/.test(document.querySelector('.gso').textContent));
  await p.fill('#gq', 'clinic.test'); await p.waitForFunction(() => document.querySelectorAll('.gso').length >= 3); await p.keyboard.press('ArrowDown'); assert.strictEqual(await p.getAttribute('#gq', 'aria-activedescendant'), 'gso1');
  const second = await p.getAttribute('#gso1', 'data-gse'); await p.keyboard.press('Enter'); await p.waitForSelector('dialog.drawer[open]'); assert((await p.textContent('dialog .dh')).includes(second)); await p.keyboard.press('Escape');
  await p.fill('#gq', 'لا أحد بهذا الاسم'); await p.waitForFunction(() => /لا أخصائي يطابق/.test(document.querySelector('#gsr').textContent)); await p.fill('#gq', '');
  ok('البحث الشامل: «/» يفتحه، ويجد الأخصائي بالاسم أو بالرقم (بالأرقام العربية أيضاً)، والأسهم وEnter تفتح لوحة إدارته، ورسالة واضحة إن لم يجد');
  await p.route('**/api/zusers', async (r) => { await new Promise((x) => setTimeout(x, 900)); await r.continue(); });
  await p.goto('about:blank'); await p.goto(U + '#/zu'); await p.waitForSelector('.skw[aria-busy="true"] .sk'); await p.waitForSelector('.zkc'); assert(!(await p.$('.skw'))); await p.unroute('**/api/zusers');
  let fail = 'abort'; await p.route('**/api/resources', (r) => fail === 'abort' ? r.abort() : fail === '500' ? r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'خطأ تجريبي من الخادم' }) }) : r.continue());
  await fresh('res', '.state [data-a="retry"]'); assert(/تعذّر تحميل هذه الصفحة/.test(await p.textContent('.state')) && /تعذّر الوصول إلى الخادم/.test(await p.textContent('.state')));
  fail = '500'; await p.click('.state [data-a="retry"]'); await p.waitForFunction(() => /خطأ تجريبي من الخادم/.test(document.querySelector('main').textContent));
  fail = ''; await p.click('.state [data-a="retry"]'); await p.waitForSelector('.mrow'); await p.unroute('**/api/resources');
  for (let i = errs.length - 1; i >= 0; i--) if (/Failed to load resource/.test(errs[i])) errs.splice(i, 1);      // الأخطاء المقصودة أعلاه فقط
  await ctx.setOffline(true); await p.waitForSelector('.note.off'); assert(/غير متصل بالإنترنت/.test(await p.textContent('.note.off'))); assert(await p.$('.mrow'), 'تبقى آخر بيانات محمّلة');
  await ctx.setOffline(false); await p.waitForFunction(() => !document.querySelector('.note.off')); await p.waitForSelector('.mrow');
  // 0.9 جلسة Access خلصت: الطلب بيتحوّل لنطاق تاني فيفشل، و/health بيرجّع تحويل ← «انتهت جلسة الدخول» وزر «أعد تحميل الصفحة» بدل «أعد المحاولة»
  await p.route('**/api/resources', (r) => r.abort()); await p.route('**/health', (r) => r.fulfill({ status: 302, headers: { location: 'https://team.cloudflareaccess.com/cdn-cgi/access/login' } }));
  await fresh('res', '.state [data-a="reload"]'); assert(/انتهت جلسة الدخول/.test(await p.textContent('.state')), await p.textContent('.state')); await p.unroute('**/api/resources'); await p.unroute('**/health');
  for (let i = errs.length - 1; i >= 0; i--) if (/Failed to load resource/.test(errs[i])) errs.splice(i, 1);
  ok('حالات: هياكل تحميل بشكل الصفحة، وخطأ بسبب واضح وزر «أعد المحاولة» (انقطاع الشبكة أو خطأ الخادم)، ورسالة «غير متصل» تبقي آخر البيانات وتختفي بعودة الاتصال، وانتهاء جلسة الدخول بيطلب إعادة التحميل');
  await fresh('ov', '.journey'); const at3 = await p.textContent('.row2 .panel:nth-child(2)'); assert(/الاشتراك تنتهي بعد 5 أيام/.test(at3) && !/\d+ يوم —/.test(at3), at3);
  assert((await p.$$eval('.stat2 .v', (v) => v.filter((x) => /%/.test(x.textContent)).map((x) => x.querySelector('.num') && /^\d+%$/.test(x.querySelector('.num').textContent)))).every(Boolean));
  await fresh('sp', '#q'); await p.fill('#q', 'لا أحد'); await p.waitForSelector('[data-a="clearF"]'); await p.click('[data-a="clearF"]'); await p.waitForFunction(() => document.querySelectorAll('tbody tr').length >= 6 && !document.querySelector('#q').value);
  ok('الصياغة: «تنتهي بعد 5 أيام» بدل «5 يوم»، والنسب «67%» معزولة الاتجاه، وحالة «لا نتائج» فيها زر «امسح البحث والتصفية»');
  // 9) Ralph 2: سجل التدقيق الحقيقي (GET /api/audit) بالصفحات والتصفية، وتصدير الأخصائيين CSV
  for (let i = 0; i < 130; i++) await env.DB.prepare('INSERT INTO audit (id, ts, email, action, detail) VALUES (?, ?, ?, ?, ?)').bind(-1 - i, T - 40 * D - i * 60, 'helper@zenha.test', i % 2 ? 'member.update' : 'store.put', 'سجل قديم ' + i).run();
  const auN = (await env.DB.prepare('SELECT COUNT(*) AS n FROM audit').first()).n;
  assert.strictEqual(await p.locator('.nv.soon').filter({ hasText: 'سجل التدقيق' }).count(), 0);
  await fresh('ov', '.journey'); await p.click('[data-go="audit"]'); await p.waitForSelector('table.au'); assert(/#\/audit$/.test(p.url()));
  const auRows = () => p.locator('table.au tbody tr:not(.day)').count(); assert.strictEqual(await auRows(), 100); assert(/اليوم/.test(await p.textContent('table.au tr.day >> nth=0')));
  const t1 = await p.textContent('table.au tbody'); assert(/حذف أخصائي/.test(t1) && /yasmin@clinic.test/.test(t1) && /إضافة أخصائي/.test(t1) && /تلقائي \(النظام\)/.test(t1) && /استرجاع نسخة/.test(t1), t1.slice(0, 300));
  await p.click('[data-a="auMore"]'); await p.waitForFunction((n) => document.querySelectorAll('table.au tbody tr:not(.day)').length === n, auN); assert(!(await p.$('[data-a="auMore"]'))); assert(/بداية السجل/.test(await p.textContent('.more')));
  await p.click('[data-af="sp"]'); const tags = await p.$$eval('table.au tbody .tagA', (x) => [...new Set(x.map((e) => e.textContent))]); assert(tags.length && tags.every((x) => /أخصائي|جهاز/.test(x)), tags.join());
  await p.click('[data-af="all"]'); await p.fill('#aq', 'yasmin'); await p.waitForFunction(() => document.querySelectorAll('table.au tbody tr:not(.day)').length === 2); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'aq');
  await p.fill('#aq', 'لا شيء هنا'); await p.waitForSelector('[data-a="clearA"]'); await p.click('[data-a="clearA"]'); await p.waitForFunction((n) => document.querySelectorAll('table.au tbody tr:not(.day)').length === n, auN);
  assert(/yasmin@clinic.test: نشط، حتى \d{4}-\d\d-\d\d، برخصة جديدة، الأجهزة: 2/.test(await p.textContent('table.au tbody')), 'تفاصيل الأخصائي بجملة عربية');
  if (SHOT) await p.screenshot({ path: SHOT + '_audit.png', clip: { x: 0, y: 0, width: 1440, height: 900 } });
  ok('«سجل التدقيق» صار صفحة حقيقية: 100 إجراء ثم «حمّل الأقدم» حتى بداية السجل، مجمّعة باليوم، بأسماء عربية للإجراءات و«تلقائي (النظام)»، مع تصفية بالنوع وبحث');
  await env.DB.prepare("INSERT INTO specialists (email, name, status, exp, created, last_seen, wa, updated_by, updated, devmax) VALUES ('inj@clinic.test', '=HYPERLINK(\"http://x\")', 'trial', ?, ?, 0, '', 'x', ?, 2)").bind(T + 3 * D, T, T).run();
  await fresh('sp', '#q'); await p.click('.chip[data-f="trial"]'); const trialN = await p.locator('tbody tr').count();
  const [cf] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="csv"]')]); assert(/^zenha_specialists_\d{4}-\d\d-\d\d\.csv$/.test(cf.suggestedFilename()));
  const csv = fs.readFileSync(await cf.path(), 'utf8'), lines = csv.replace(/^﻿/, '').split('\r\n'); assert(csv.charCodeAt(0) === 0xfeff, 'BOM لعرض العربية في Excel');
  assert.strictEqual(lines.length - 1, trialN); assert(/^الاسم,البريد,الحالة,واتساب/.test(lines[0])); assert(lines.some((l) => l.startsWith('"\'=HYPERLINK(""http://x"")"')), 'خلية تبدأ بـ= تُحيَّد'); assert(lines.some((l) => /,\+201001234567,/.test(l)), 'رقم الواتساب كما هو');
  await env.DB.prepare("DELETE FROM specialists WHERE email = 'inj@clinic.test'").run(); await p.click('[data-a="refresh"]'); await p.waitForFunction(() => { const b = document.querySelector('tbody'); return b && !/HYPERLINK/.test(b.textContent); });
  ok('«تصدير CSV»: القائمة كما تظهر بعد التصفية، بترويسة عربية وBOM لـExcel، والخلايا التي تبدأ بصيغة تُحيَّد، ورقم الواتساب كما هو');
  await fresh('zu', '.zkc'); const al = await p.evaluate(() => { const td = document.querySelector('.row2 .panel:last-child tbody td.num'), tr = td.closest('tr').getBoundingClientRect(), r = td.getBoundingClientRect(), s = document.createRange(); s.selectNodeContents(td); const t = s.getBoundingClientRect(); return [Math.round(r.right - t.right)]; }); assert(al[0] < 14, 'أرقام الجدول بمحاذاة بداية العمود (يمين) ' + al);
  ok('أرقام الجداول بمحاذاة بداية العمود في الاتجاه العربي');
  // 4) الجوال
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOT ? DPR : 1 })).newPage(); m.on('pageerror', (e) => errs.push(String(e))); await m.goto(U); await m.waitForSelector('.journey');
  const sw = await m.evaluate(() => { const W = innerWidth, o = []; document.querySelectorAll('body *').forEach((e) => { const r = e.getBoundingClientRect(); if ((r.right > W + 1 || r.left < -1) && !e.closest('.tblwrap, .navs')) o.push(e.tagName + '.' + e.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); }); return [document.documentElement.scrollWidth, W, o.slice(0, 6)]; }); assert(sw[0] <= sw[1] + 1, JSON.stringify(sw)); if (SHOT) await m.screenshot({ path: SHOT + '_mobile.png', fullPage: true });
  for (const pg of MPAGES) {      // كل صفحة حقيقية على الجوال: بلا تمرير أفقي (والجداول داخل غلافها القابل للتمرير)
    await m.goto(U + '#/' + pg); await m.waitForSelector(MSEL[pg]); await m.waitForTimeout(150);
    const w2 = await m.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert(w2[0] <= w2[1] + 1, pg + ' ' + JSON.stringify(w2));
    if (SHOT) await m.screenshot({ path: SHOT + '_m_' + pg + '.png', fullPage: true });
  }
  ok('الجوال 390px: بلا تمرير أفقي في كل الصفحات، والقائمة أفقية فوق المحتوى');
  await m.goto(U + '#/audit'); await m.waitForSelector('table.au'); const nvRow = await m.evaluate(() => { const v = [...document.querySelectorAll('.navs .nv')].filter((x) => x.offsetHeight), c = document.querySelector('.navs [aria-current="page"]').getBoundingClientRect(); return [new Set(v.map((x) => Math.round(x.getBoundingClientRect().top))).size, c.left >= 0 && c.right <= innerWidth]; });
  assert.deepStrictEqual(nvRow, [1, true], 'شريط الأقسام صف واحد والقسم الحالي ظاهر');
  ok('الجوال: الأقسام صف واحد يتمرّر أفقياً، والقسم الحالي (سجل التدقيق، آخرها) يُعرض تلقائياً');
  const lum = (c) => { const v = c.match(/\d+(\.\d+)?/g).slice(0, 3).map((x) => { x = x / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p2, q2) => q2 - p2); return (x + 0.05) / (y + 0.05); };
  await p.goto(U + '#/sp'); await p.waitForSelector('#q'); const cols = await p.evaluate(() => { const g = (sel) => { const e = document.querySelector(sel), cs = getComputedStyle(e); return [cs.color, cs.backgroundColor]; }; return { btn: g('[data-a="spNew"]'), soon: [getComputedStyle(document.querySelector('.nv.soon')).color, 'rgb(255, 255, 255)'], act: g('.nv[aria-current="page"]'), pill: g('.pill.p-active') }; });
  for (const [k, [c, bg]] of Object.entries(cols)) assert(ratio(c, bg) >= 4.5, k + ' ' + ratio(c, bg).toFixed(2));
  await fresh('sp', '#q'); await p.keyboard.press('Tab'); assert.strictEqual(await p.evaluate(() => document.activeElement.dataset.a), 'skip'); await p.keyboard.press('Enter'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'main');
  ok('إتاحة: تباين AA (4.5:1 فأكثر) للزر الأساسي والقسم الحالي و«قريباً» وشارة «نشط»، وأول Tab يُظهر «تخطَّ إلى المحتوى» وينقل التركيز إلى المحتوى');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await b.close(); srv.close(); console.log('\nنجح', n, 'اختبارات لوحة المالك (إ1)');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
