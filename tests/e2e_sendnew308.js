// 3.08: «أرسل الخطة إلى زنها» من آخر خطوة لعميل لم يسجّل في «زنها»: رابط جديد مربوط بالعميل وخطته، وأول ما يسجّل منه تُعتمد دعوته وتوصله الخطة تلقائياً (الحصص والجرامات)
const { fileUrl, TMP } = require('./_tmp.js');
const { chromium, devices } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http'), assert = require('assert'), login = require('./auth_helper'), d1 = require('./d1_shim.js'), pick = require('./need48_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'relay_worker_sn308.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/dist/worker.js'), wf);
  const W = await import(fileUrl(wf)), env = { DB: d1(), REG_KEY: 'clinic-key' };
  const srv = http.createServer(async (req, res) => { const ch = []; for await (const c of req) ch.push(c); const body = Buffer.concat(ch);
    const r = await W.default.fetch(new Request('http://127.0.0.1:' + srv.address().port + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body }), env);
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer())); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const RELAY = 'http://127.0.0.1:' + srv.address().port;
  const site = http.createServer((q, r) => { const f = { '/': '../admin.html', '/sw.js': '../src/hissa_sw.js', '/grams-v3.html': '../worker/site/public/grams-v3.html' }[q.url.split('?')[0]]; if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); r.end(fs.readFileSync(path.resolve(__dirname, f))); });
  await new Promise((r) => site.listen(0, '127.0.0.1', r)); const SITE = 'http://127.0.0.1:' + site.address().port;
  const b = await chromium.launch(), d = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); d.on('pageerror', (e) => errs.push('حصة: ' + e)); d.on('dialog', (x) => x.accept());
  await d.goto(SITE + '/'); await login(d); await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]');
  await d.fill('#hx_relay', RELAY); await d.fill('#hx_key', 'clinic-key'); await d.fill('#hx_name', 'د. تجربة'); await d.click('[data-a="hxReg"]'); await d.waitForSelector('main .ok');
  const hxCheck = async () => { await d.evaluate(() => DPApp.A.hxv()); await d.click('main [data-a="hxCheck"]'); await d.waitForFunction(() => ![...document.querySelectorAll('.toast')].some((t) => t.textContent.includes('جارٍ التحقق')), null, { timeout: 8000 }); await d.waitForTimeout(800); };
  async function client(link, sys, cond) {
    const mctx = await b.newContext({ ...devices['iPhone 13'] }); await mctx.addInitScript(() => { try { localStorage.setItem('hissati_onb', '1'); } catch (e) { } }); const m = await mctx.newPage(); m.on('pageerror', (e) => errs.push('زنها: ' + e)); m.on('dialog', (x) => x.accept());
    await m.goto(link); await m.waitForSelector('.invite .dr'); await m.click('[data-act="go"][data-v="pin"]'); for (const k of '12341234') await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('.prog');
    await m.fill('#f_phone', '01001234567'); await m.fill('#f_age', '34'); await m.fill('#f_weight', '88'); await m.fill('#f_height', '170');
    for (let i = 0; i < 30 && !(await m.isVisible('#consent')); i++) {
      if (await m.locator('[data-act="set"][data-k="sex"]').count() && !(await m.locator('[data-act="set"][data-k="sex"].on').count())) await m.click('[data-act="set"][data-k="sex"][data-v="ذكر"]');
      for (const sk of ['dmed', 'preg']) if (await m.locator('[data-act="set"][data-k="' + sk + '"][data-v="n"]').count() && !(await m.locator('[data-act="set"][data-k="' + sk + '"].on').count())) await m.click('[data-act="set"][data-k="' + sk + '"][data-v="n"]');
      if (cond && await m.locator('[data-act="tog"][data-k="cond"]').count() && !(await m.locator('[data-act="tog"][data-k="cond"].on').count())) await m.locator('[data-act="tog"][data-k="cond"]').first().click();
      for (let k = 0; k < 8 && await m.isDisabled('.foot .btn'); k++) { const sg = await m.$('[data-act="mfsug"]'); if (!sg) break; await sg.click(); }
      if (await m.isDisabled('.foot .btn')) await m.waitForTimeout(400); if (await m.isDisabled('.foot .btn')) throw new Error('خطوة لا تكتمل: ' + await m.textContent('.scr h2'));
      await m.click('.foot .btn'); await m.waitForTimeout(150); }
    await m.check('#consent'); await m.click('[data-act="submit"]'); await m.waitForSelector('text=وصل طلبك إلى أخصائيك');
    const poll = async () => { await m.evaluate(() => window.HissatiApp.flush()); await m.evaluate(() => window.HissatiApp.poll()); await m.waitForTimeout(300); }; await poll(); return { m, poll };
  }
  // ===== الحصص: آخر خطوة لعميل غير مسجّل
  await d.evaluate(() => DPApp.A.genNew()); await d.fill('[data-f="name"]', 'كريم الحصص'); await d.selectOption('[data-f="sex"]', 'ذكر'); await d.fill('[data-f="age"]', '35'); await d.fill('[data-f="weight"]', '85'); await d.fill('[data-f="height"]', '175'); await d.press('[data-f="height"]', 'Tab');
  await pick(d, 'goal', 2); await pick(d, 'activity', 1); await d.evaluate(() => DPApp.A.gen()); await d.waitForSelector('.pnav', { timeout: 20000 }); await d.evaluate(() => DPApp.A.genOpen(5));
  const code1 = await d.evaluate(() => DPApp.S.cur);
  assert.strictEqual(await d.locator('main .gensend [data-a="hxSendOrInvite"]').count(), 0); await d.click('main .gensend [data-a="hxSendNew"]');
  await d.waitForSelector('main .gensend .hxinv.made .hxlink'); const link1 = (await d.textContent('main .gensend .hxinv.made .hxlink')).trim(); if (process.env.SHOT) { await d.locator('main .gensend').scrollIntoViewIfNeeded(); await d.screenshot({ path: process.env.SHOT + '_ex.png' }); }
  ok('الحصص: زر «أرسل الخطة إلى زنها» في آخر خطوة ولّد رابطاً جديداً في مكانه: ' + link1.slice(0, 40) + '…');
  const iv1 = await d.evaluate((c) => { const st = DPApp.HXA.st().st; return Object.values(st.inv).filter((v) => v.cl === c).map((v) => ({ auto: v.auto, sys: v.sys })); }, code1); assert.deepStrictEqual(iv1, [{ auto: 1, sys: 'ex' }]); ok('الرابط مربوط بالعميل نفسه وخطته (نظام الحصص)');
  await d.click('main .gensend [data-a="hxSendNew"]'); await d.waitForFunction((l) => { const e = document.querySelector('main .gensend .hxinv.made .hxlink'); return e && e.textContent.trim() !== l; }, link1);
  const link2 = (await d.textContent('main .gensend .hxinv.made .hxlink')).trim(); assert.strictEqual(await d.evaluate((c) => Object.values(DPApp.HXA.st().st.inv).filter((v) => v.cl === c).length, code1), 1);
  ok('ضغطة تانية بتولّد رابطاً جديداً وتلغي القديم (رابط واحد صالح لكل عميل)');
  const C1 = await client(link2, 'ex'); await hxCheck();
  await d.waitForFunction((c) => { const x = DPApp.S.clients.find((q) => q.code === c); return x && x.hx && x.hx.planV >= 1; }, code1, { timeout: 20000 });
  assert.strictEqual(await d.evaluate(() => DPApp.S.clients.filter((q) => q.name === 'كريم الحصص').length), 1); ok('أول ما سجّل: اعتُمد تلقائياً على نفس العميل (من غير عميل مكرر) واتبعتت خطته');
  await C1.poll(); await C1.m.waitForSelector('.tabbar', { timeout: 15000 }); assert.strictEqual(await C1.m.evaluate(() => window.HissatiApp.state().pm.sys), 'ex'); ok('«زنها»: العميل شاف خطة الحصص');
  // ===== الجرامات
  await d.evaluate(() => { localStorage.setItem('zp_g301', '0'); DPApp.A.new('ath'); }); await d.waitForSelector('#atg');
  for (const [k, v] of [['name', 'سلمى الجرامات'], ['age', '28'], ['weight', '62'], ['height', '165']]) await d.fill(`[data-f="${k}"]`, v);
  await d.press('[data-f="height"]', 'Tab'); await d.click('button:has-text("أنشئ الخطة")'); await d.check('[data-gsrev]'); await d.evaluate(() => DPApp.A.gen()); await d.waitForTimeout(1500);
  const code2 = await d.evaluate(() => DPApp.S.cur), why = await d.evaluate(() => { const c = DPApp.S.clients.find((q) => q.code === DPApp.S.cur); return !!c.plan; }); assert.ok(why, 'خطة الجرامات اتولدت');
  await d.evaluate(() => { DPApp.S.tab = 'gen'; DPApp.A.gsGo(3); DPApp.A.gsDlg('rev'); }); await d.waitForTimeout(500); if (process.env.DBG) { await d.screenshot({ path: '/tmp/claude-0/s/795438803969/scratchpad/sn_dbg.png' }); console.log('DBG', await d.evaluate(() => JSON.stringify({ tab: DPApp.S.tab, view: DPApp.S.view, btn: [...document.querySelectorAll('[data-a^="hxSend"],[data-a="gsDlg"]')].map((b) => b.dataset.a + ':' + (b.dataset.v || '') + ':' + b.textContent.trim().slice(0, 30)), dlg: !!document.querySelector('.gsdlg') }))); } let where = '.gsdlg';
  if (!(await d.locator('.gsdlg [data-a="hxSendNew"]').count())) { await d.evaluate(() => { DPApp.A.gsDlg(''); DPApp.A.genOpen(5); }); where = 'main .gensend'; }
  await d.click(where + ' [data-a="hxSendNew"]'); await d.waitForSelector(where + ' .hxinv.made .hxlink'); const l3 = (await d.textContent(where + ' .hxinv.made .hxlink')).trim(); if (process.env.SHOT) { await d.locator(where + ' .hxinv.made').scrollIntoViewIfNeeded(); await d.screenshot({ path: process.env.SHOT + '_g.png' }); }
  assert.ok(await d.evaluate((c) => Object.values(DPApp.HXA.st().st.inv).some((v) => v.cl === c && v.auto && v.sys === 'g'), code2)); ok('الجرامات: زر الإرسال في آخر خطوة (' + where + ') ولّد رابط جرامات مربوط بخطتها');
  const C2 = await client(l3, 'g'); await hxCheck();
  await d.waitForFunction((c) => { const x = DPApp.S.clients.find((q) => q.code === c); return x && x.hx && x.hx.planV >= 1; }, code2, { timeout: 20000 });
  await C2.poll(); await C2.m.waitForSelector('.tabbar', { timeout: 15000 }); assert.strictEqual(await C2.m.evaluate(() => window.HissatiApp.state().pm.sys), 'g'); ok('«زنها»: عميلة الجرامات شافت خطتها تلقائياً');
  // ===== حالة صحية: مفيش اعتماد تلقائي
  await d.evaluate(() => DPApp.A.genNew()); await d.fill('[data-f="name"]', 'عمر صحي'); await d.selectOption('[data-f="sex"]', 'ذكر'); await d.fill('[data-f="age"]', '40'); await d.fill('[data-f="weight"]', '90'); await d.fill('[data-f="height"]', '178'); await d.press('[data-f="height"]', 'Tab');
  await pick(d, 'goal', 2); await pick(d, 'activity', 1); await d.evaluate(() => DPApp.A.gen()); await d.waitForSelector('.pnav', { timeout: 20000 }); await d.evaluate(() => DPApp.A.genOpen(5)); const code3 = await d.evaluate(() => DPApp.S.cur);
  await d.click('main .gensend [data-a="hxSendNew"]'); await d.waitForSelector('main .gensend .hxinv.made .hxlink'); const link4 = (await d.textContent('main .gensend .hxinv.made .hxlink')).trim();
  const C3 = await client(link4, 'ex', true); await hxCheck(); await d.waitForTimeout(1000);
  const st3 = await d.evaluate((c) => ({ hx: !!DPApp.S.clients.find((q) => q.code === c).hx, req: Object.values(DPApp.HXA.st().st.reqs).filter((r) => r.st === 'new').length }), code3);
  assert.deepStrictEqual(st3, { hx: false, req: 1 }); ok('لو العميل ذكر حالة صحية/حساسية: مفيش إرسال تلقائي، والطلب مستني مراجعتك');
  assert.deepStrictEqual(errs, []); ok('بلا أخطاء');
  console.log('نجح ' + n + ' فحوص (3.08 إرسال الخطة برابط جديد)'); await b.close(); srv.close(); site.close();
})().catch((e) => { console.error('✘', e.message || e); console.error('أخطاء:', errs); process.exit(1); });
