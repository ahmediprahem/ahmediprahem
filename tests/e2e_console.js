// لوحة مالك «زنها» (إ1، الإدارة 0.3): الخادم الحقيقي (worker/admin) بقاعدة اختبار؛ نظرة عامة، الأخصائيون (بحث وتصفية وواتساب)، النسخ والاسترجاع، الجوال
// البيانات هنا بيانات اختبار تُنشأ في قاعدة مؤقتة. SHOT=مسار لحفظ اللقطات.
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'admin_worker_console.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/admin/index.mjs'), wf);
  const W = await import(fileUrl(wf)), html = fs.readFileSync(path.resolve(__dirname, '../worker/admin/public/console/index.html'));
  const store = new Map(), BK = { put: async (k, v) => store.set(k, { v: String(v), up: new Date() }), get: async (k) => store.has(k) ? { text: async () => store.get(k).v } : null, list: async ({ prefix }) => ({ objects: [...store.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: store.get(k).v.length, uploaded: store.get(k).up })) }), delete: async (k) => store.delete(k) };
  const env = { DB: d1(), OWNER_EMAIL: 'owner@zenha.test', BK };
  W._test.reset(); W._test.setVerifier((req) => ({ email: 'owner@zenha.test' }));
  const srv = http.createServer(async (q, r) => {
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
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: SHOT ? 2 : 1 }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  // 1) نظرة عامة
  await p.goto(U); await p.waitForSelector('.journey'); const jt = await p.textContent('.journey');
  assert(/كل الأخصائيين\s*6/.test(jt) && /في التجربة المجانية\s*2/.test(jt) && /انتهت تجربتهم ولم يشتركوا\s*1/.test(jt) && /مشتركون نشطون\s*2/.test(jt), jt);
  const att = await p.textContent('.row2 .panel:nth-child(2)'); assert(/د. سلمى عادل/.test(att) && /د. هاني فؤاد/.test(att) && /آخر نسخة احتياطية/.test(att) && /2 أخصائي بلا رقم واتساب/.test(att), att);
  const wa = await p.getAttribute('.row2 .panel:nth-child(2) a.wa >> nth=0', 'href'); assert(/^https:\/\/wa\.me\/201001234567\?text=/.test(wa), wa);
  assert.strictEqual(await p.getAttribute('[data-go="ov"]', 'aria-current'), 'page'); assert.strictEqual(await p.textContent('.nv .cnt'), '2'); assert((await p.locator('.nv.soon').count()) >= 6);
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
  // 4) الجوال
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOT ? 2 : 1 })).newPage(); m.on('pageerror', (e) => errs.push(String(e))); await m.goto(U); await m.waitForSelector('.journey');
  const sw = await m.evaluate(() => { const W = innerWidth, o = []; document.querySelectorAll('body *').forEach((e) => { const r = e.getBoundingClientRect(); if ((r.right > W + 1 || r.left < -1) && !e.closest('.tblwrap')) o.push(e.tagName + '.' + e.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); }); return [document.documentElement.scrollWidth, W, o.slice(0, 6)]; }); assert(sw[0] <= sw[1] + 1, JSON.stringify(sw)); if (SHOT) await m.screenshot({ path: SHOT + '_mobile.png', fullPage: true });
  ok('الجوال 390px: بلا تمرير أفقي، والقائمة أفقية فوق المحتوى');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء');
  await b.close(); srv.close(); console.log('\nنجح', n, 'اختبارات لوحة المالك (إ1)');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
