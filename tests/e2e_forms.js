process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر خطوات الجرامات القديمة (بديل داخلي)
// الاستبيانات ونظام الجرامات في «زنها» من طرف إلى طرف: محرر الاستبيانات (الحصص والجرامات) ← نسخة ورقية ← دعوة بنظام الجرامات ←
// العميل يملأ الاستبيان المعدّل (جدول التدريب، أسئلة مخصّصة إلزامية) ← طلب في «حصة» بالإجابات ← اعتماد كعميل نظام الجرامات ← خطة بالجرامات في «زنها» ومتابعتها.
const { fileUrl, TMP } = require('./_tmp.js');
const { chromium, devices } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), login = require('./auth_helper'), d1 = require('./d1_shim.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const ADMIN = fileUrl(path.resolve(__dirname, '../admin.html'));
(async () => {
  const wf = path.join(TMP, 'relay_worker_forms.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/dist/worker.js'), wf);
  const W = await import(fileUrl(wf)), env = { DB: d1(), REG_KEY: 'k' };
  const srv = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await W.default.fetch(new Request('http://127.0.0.1:' + srv.address().port + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body }), env);
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const RELAY = 'http://127.0.0.1:' + srv.address().port, realFetch = globalThis.fetch;
  globalThis.fetch = (u, o) => /googleapis|mozilla|apple\.com/.test(String(u)) ? Promise.resolve(new Response(null, { status: 201 })) : realFetch(u, o);
  const b = await chromium.launch(), dctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), d = await dctx.newPage(); d.on('pageerror', (e) => errs.push('حصة: ' + e)); d.on('dialog', (x) => x.accept());
  const mctx = await b.newContext({ ...devices['Pixel 7'] }); await mctx.addInitScript(() => { try { localStorage.setItem('hissati_onb', '1'); } catch (e) { } }); const m = await mctx.newPage(); m.on('pageerror', (e) => errs.push('زنها: ' + e)); m.on('dialog', (x) => x.accept());
  const hxCheck = async () => { await d.click('main [data-a="hxCheck"]'); await d.waitForTimeout(900); };
  const cPoll = async () => { await m.evaluate(() => window.HissatiApp.flush()); await m.evaluate(() => window.HissatiApp.poll()); await m.waitForTimeout(250); };
  const spec = (sys) => d.evaluate((s) => s === 'ex' ? HForms.exSpec((DPApp.S.settings.forms || {})[s]) : HForms.normalize((DPApp.S.settings.forms || {})[s], s), sys);
  await d.goto(ADMIN); await login(d);
  // ---- 1) التسمية الجديدة: نظامان أساسيان
  await d.evaluate(() => DPApp.A.clients()); assert(/عميل جديد/.test(await d.textContent('button.newm')) && !(await d.$('.newm .tbp')));      // 1.90: زر واحد مباشر؛ النظام يُختار داخل الملف
  await d.evaluate(() => DPApp.A.clients()); assert(await d.$('button.newm[data-a="new"]'));
  ok('النظامان الأساسيان بالاسم الجديد: «نظام الحصص» و«نظام الجرامات» (بدل «رياضي»)');
  // ---- 2) محرر الاستبيان: الحصص
  assert(!(await d.$('[data-a="setTab"][data-v="forms"]'))); await d.click('.rail [data-a="zforms"]'); await d.waitForSelector('.fmstep');      /* 1.99: «استبيان زنها» في القائمة الجانبية */
  const exSteps = await d.locator('.fmstep').count(); assert.strictEqual(exSteps, 9);      /* 2.04: + «عنك أكثر» */ for (let i = 0; i < 6; i++) assert.strictEqual(await d.locator('.fmstep').first().locator('.fmq').nth(i).locator('input[data-fm$=",show"]').count(), 0, 'الأسئلة الأساسية جداً لا تُخفى');
  let sp = await spec('ex'); assert.deepStrictEqual(sp.steps.map((s) => s.id), ['basic', 'goal', 'health', 'day', 'mfoods', 'xhab', 'xhist', 'xlife', 'xprof'], 'المحرر يعرض الاستبيان الذي يراه العميل');
  const gSi = sp.steps.findIndex((s) => s.id === 'goal'), acQi = sp.steps[gSi].q.findIndex((q) => q.id === 'act'), hSi = sp.steps.findIndex((s) => s.id === 'health'), mdQi = sp.steps[hSi].q.findIndex((q) => q.id === 'meds'), sfQi = sp.steps[hSi].q.findIndex((q) => q.id === 'safe'), alQi = sp.steps[hSi].q.findIndex((q) => q.id === 'allg');
  await d.uncheck(`[data-fm="q,${hSi},${mdQi},show"]`); await d.uncheck(`[data-fm="q,${hSi},${sfQi},show"]`); await d.fill(`[data-fm="q,${hSi},${alQi},label"]`, 'هل هناك أكل يتعبك أو لا تأكله؟'); await d.press(`[data-fm="q,${hSi},${alQi},label"]`, 'Tab');
  await d.locator('.fmstep').nth(gSi).locator('.fmopts summary').nth(1).click(); await d.fill(`[data-fm="q,${gSi},${acQi},ol,0"]`, 'مكتبي معظم اليوم'); await d.press(`[data-fm="q,${gSi},${acQi},ol,0"]`, 'Tab');
  await d.locator('.fmstep').nth(gSi).locator('.fmopts summary').nth(1).click(); await d.uncheck(`[data-fm="q,${gSi},${acQi},oh,4"]`);
  await d.locator('.fmstep').nth(hSi).locator('[data-a="fmQAdd"]').click(); await d.selectOption('#fm_t', 'one'); await d.fill('#fm_l', 'كم مرة تأكل خارج البيت أسبوعياً؟'); await d.fill('#fm_o', 'لا آكل خارجاً\n1–2 مرة\n3 مرات أو أكثر'); await d.check('#fm_r'); await d.click('[data-a="fmQSave"]');
  sp = await spec('ex'); const custEx = sp.steps[hSi].q.find((q) => !q.b && !q.ix), act = sp.steps[gSi].q[acQi]; assert.deepStrictEqual([custEx.type, custEx.opts.length, custEx.req], ['one', 3, 1]); assert(sp.steps[hSi].q[mdQi].hide && sp.steps[hSi].q[sfQi].hide); assert.strictEqual(sp.steps[hSi].q[alQi].label, 'هل هناك أكل يتعبك أو لا تأكله؟');
  assert.deepStrictEqual([act.ol, act.oh], [{ 0: 'مكتبي معظم اليوم' }, ['4']]);
  ok('1.45 محرر استبيان الحصص = استبيان «زنها» الموحّد: إخفاء سؤال أساسي (وسؤال السلامة بعد تأكيد)، تعديل النص، تسمية خيار وإخفاء آخر، وإضافة سؤال إلزامي في قسم «صحتك» (والأساسي جداً لا يُخفى)');
  // ---- 3) محرر الاستبيان: الجرامات (قسم جديد بأسئلة مختلفة، ترتيب، حذف)
  await d.click('[data-a="fmSys"][data-v="g"]'); assert.strictEqual(await d.locator('.fmstep').count(), 9);      /* 2.04: + «عنك أكثر» */
  await d.click('[data-a="fmStepAdd"]'); const last = d.locator('.fmstep').last(); await last.locator('[data-fm$=",t"]').fill('نومك وتعافيك'); await last.locator('[data-fm$=",t"]').press('Tab');
  await d.selectOption('#fm_t', 'scale'); await d.fill('#fm_l', 'قيّم جودة نومك'); await d.check('#fm_r'); await d.click('[data-a="fmQSave"]');
  await d.locator('.fmstep').last().locator('[data-a="fmQAdd"]').click(); await d.selectOption('#fm_t', 'num'); await d.fill('#fm_l', 'كم ساعة تنام؟'); await d.fill('#fm_u', 'ساعة'); await d.click('[data-a="fmQSave"]');
  await d.locator('.fmstep').last().locator('[data-a="fmQAdd"]').click(); await d.selectOption('#fm_t', 'yn'); await d.fill('#fm_l', 'سؤال للحذف'); await d.click('[data-a="fmQSave"]');
  await d.locator('.fmstep').last().locator('[data-a="fmQDel"]').last().click(); await d.locator('.fmstep').last().locator('[data-a="fmQMv"]').nth(2).click();
  sp = await spec('g'); const cs = sp.steps[sp.steps.length - 1]; assert.deepStrictEqual([cs.t, cs.custom, cs.q.map((q) => q.label)], ['نومك وتعافيك', 1, ['كم ساعة تنام؟', 'قيّم جودة نومك']]); assert.strictEqual(cs.q[0].unit, 'ساعة');
  const [dl] = await Promise.all([d.waitForEvent('download'), d.click('[data-a="fmPrint"]')]); const fp = TMP + '/form_g.html'; await dl.saveAs(fp); const ph = fs.readFileSync(fp, 'utf8');
  assert(ph.includes('نظام الجرامات') && ph.includes('قيّم جودة نومك') && ph.includes('تدريب ثقيل') && ph.includes('ساعة') && !ph.includes('سؤال للحذف'));
  ok('محرر استبيان الجرامات: قسم جديد بأسئلة «مقياس» و«رقم بوحدة»، حذف سؤال وترتيب الأسئلة، ونسخة ورقية للطباعة فيها جدول التدريب والأسئلة الجديدة');
  // ---- 4) دعوة بنظام الجرامات
  await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]'); await d.fill('#hx_relay', RELAY); await d.fill('#hx_key', 'k'); await d.fill('#hx_name', 'د. أحمد حامد'); await d.click('[data-a="hxReg"]'); await d.waitForSelector('main .ok');
  await d.evaluate(() => DPApp.A.hxv()); await d.click('main [data-a="hxInvForm"]'); if (await d.$('#hxi_s')) await d.selectOption('#hxi_s', 'ex'); await d.fill('#hxi_l', 'كابتن خالد'); await d.selectOption('#hxi_s', 'g'); await d.click('[data-a="hxInvMake"]'); await d.waitForSelector('.hxinv.made .hxlink');
  assert((await d.textContent('.hxinv.made')).includes('نظام الجرامات')); const link = (await d.textContent('.hxinv.made .hxlink')).trim();
  const cat = JSON.parse(env.DB._raw.prepare('SELECT cat FROM invites').get().cat); assert.strictEqual(cat.sys, 'g'); assert(cat.fcats.includes('نشويات وحبوب') && cat.dayTypes.includes('تدريب ثقيل') && cat.form.steps.some((s) => s.t === 'نومك وتعافيك'));
  ok('دعوة بنظام الجرامات: تحمل استبيان الجرامات المعدّل وأغذية النظام وفئاتها وأنواع أيام التدريب');
  // ---- 5) العميل يملأ استبيان الجرامات
  await m.goto(link); await m.waitForSelector('.invite .dr'); await m.click('[data-act="go"][data-v="pin"]'); for (let i = 0; i < 2; i++) for (const k of '2468') await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('.prog');
  assert((await m.textContent('.hd')).includes('الخطوة 1 من 10')); assert(await m.isVisible('#f_bf') && await m.isVisible('#f_sport'));
  await m.fill('#f_phone', '0500000000'); await m.click('#f_age'); await m.keyboard.type('٢٦'); await m.click('#f_weight'); await m.keyboard.type('82'); await m.click('#f_height'); await m.keyboard.type('180'); await m.click('[data-act="set"][data-k="sex"][data-v="ذكر"]');
  await m.click('#f_bf'); await m.keyboard.type('15'); await m.fill('#f_sport', 'كرة قدم'); await m.click('[data-act="set"][data-k="gphase"][data-v="تنشيف"]'); await m.click('.foot .btn');
  assert.strictEqual(await m.locator('.trow').count(), 7); await m.selectOption('[data-sch="0"]', 'تدريب ثقيل'); await m.fill('[data-schm="0"]', '90'); await m.fill('[data-scht="0"]', '18:30'); await m.selectOption('[data-sch="2"]', 'تدريب متوسط');
  await m.click('.foot .btn'); await m.click('.foot .btn');
  assert((await m.textContent('.fgrid')).length > 10 && (await m.textContent('.tabs')).includes('نشويات وحبوب')); const love = (await m.textContent('.food >> nth=0')).trim(); await m.click('.food >> nth=0'); await m.click('.foot .btn');
  await m.click('[data-act="set"][data-k="nmeals"][data-v="6"]'); await m.click('.foot .btn');
  for (let i = 0; i < 4; i++) await m.click('.foot .btn');      // 1.69 خطوات الملف المتكامل الثلاث اختيارية + «عنك أكثر» (2.04)
  assert((await m.textContent('.hd')).includes('نومك وتعافيك')); assert(await m.isDisabled('.foot .btn'), 'السؤال الإلزامي يمنع المتابعة'); await m.fill('[data-cq]', '٧'); await m.click('[data-act="cq1"][data-v="4"]'); assert(!(await m.isDisabled('.foot .btn'))); await m.click('.foot .btn');
  const rv = await m.textContent('.stack'); for (const s of ['كرة قدم', 'تنشيف', 'تدريب ثقيل 90د 18:30', 'تدريب متوسط 60د', '4 من 5', '7 ساعة', love]) assert(rv.includes(s), 'المراجعة بلا: ' + s);
  await m.check('#consent'); await m.click('[data-act="submit"]'); await m.waitForSelector('text=وصل طلبك إلى أخصائيك'); await cPoll();
  ok('«زنها» تعرض استبيان الجرامات كما عدّله الأخصائي: 6 أقسام، جدول تدريب لكل يوم، أغذية النظام بفئاتها، وسؤال إلزامي يمنع المتابعة حتى الإجابة، ومراجعة كاملة');
  // ---- 6) الطلب والاعتماد كعميل نظام الجرامات
  await hxCheck(); await d.waitForSelector('.hxreq:not(.wait)'); const card = await d.textContent('.hxreq');
  for (const s of ['نظام الجرامات', 'كرة قدم', 'تنشيف', 'الأحد: تدريب ثقيل 90د 18:30', 'دهون 15%', 'قيّم جودة نومك', '4 من 5', 'كم ساعة تنام؟', '7 ساعة', love]) assert(card.includes(s), 'بطاقة الطلب بلا: ' + s);
  await d.click('[data-a="hxOk"]'); await d.waitForSelector('main .gentab .gensetup'); await d.evaluate(() => DPApp.A.tab('client')); await d.waitForSelector('#atg');      /* 1.37: الاعتماد يفتح مسار التوليد على «النظام» */
  const c = await d.evaluate(() => { const c = DPApp.S.clients.filter((x) => x.code === DPApp.S.cur)[0]; return { kind: c.kind, w: c.weight, bf: c.bf, sport: c.sport, phase: c.phase, s0: c.schedule[0], s1: c.schedule[1], meals: c.athMeals.filter((m) => m.on).length, love: c.love, notes: c.notes }; });
  assert.deepStrictEqual([c.kind, c.w, c.bf, c.sport, c.phase, c.meals], ['athlete', 82, 15, 'كرة قدم', 'تنشيف', 6]); assert.deepStrictEqual(c.s0, { type: 'تدريب ثقيل', min: 90, time: '18:30' }); assert.strictEqual(c.s1.type, 'راحة'); assert.deepStrictEqual(c.love, [love]); assert(c.notes.includes('قيّم جودة نومك: 4 من 5'));
  await cPoll(); await m.waitForSelector('text=اعتمدك أخصائيك');
  ok('الطلب في «حصة» يعرض إجابات الجرامات والأسئلة المخصّصة، والاعتماد ينشئ عميل نظام الجرامات بجدول تدريبه ومرحلته ونسبة دهونه وعدد وجباته، والإجابات في ملاحظاته');
  // ---- 7) خطة الجرامات إلى «زنها» ومتابعتها
  await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); if (c && c.kind !== 'athlete') { c.goal = c.goal || DATA.settings.goals[2][0]; c.activity = c.activity || DATA.settings.activity[2][0]; } if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }).then(() => d.evaluate(() => DPApp.A.gen())); await d.waitForSelector('.pnav button'); await d.evaluate(() => DPApp.A.genOpen(5)); await d.click('main .gensend [data-a="hxSendPlan"]'); await d.waitForFunction(() => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx.planV || 0) >= 1, null, { timeout: 15000 }); await d.evaluate(() => DPApp.A.tab('hx')); await d.waitForSelector('.cfzen:has-text("أُرسل v1")');
  await cPoll(); await m.waitForSelector('.tabbar'); const tday = await m.textContent('#root');
  const st = await m.evaluate(() => { const S = window.HissatiApp.state(), d0 = S.plan[0], l = d0.slots[0].lines[0]; return { sys: S.pm.sys, type: d0.type, kcal: d0.kcal, k1: S.plan[2].kcal, line: l[2], alts: l[3].length, alt: (l[3][0] || [])[1] || '', meal: d0.slots[0].meal }; });
  assert.strictEqual(st.sys, 'g'); assert(st.type === 'تدريب ثقيل' && st.kcal > st.k1, JSON.stringify(st)); assert(/^\d+ جم /.test(st.line) && /^\d+ جم /.test(st.alt) && st.alts > 0 && /بروتين \d+ • كارب \d+ • دهون \d+/.test(st.meal), JSON.stringify(st));
  await m.click('[data-act="tab"][data-v="plan"]'); await m.click('[data-act="day"][data-v="0"]'); assert((await m.textContent('#root')).includes('تدريب ثقيل')); await m.click('[data-act="tab"][data-v="plan"]'); await m.click('[data-act="day"][data-v="' + (await m.evaluate(() => new Date().getDay())) + '"]').catch(() => { });
  await m.locator('.it .ck').nth(0).click(); await m.locator('.it .sw').first().click(); const alt = (await m.textContent('.sheet button.opt >> nth=0')).trim(); assert(/\d+ جم/.test(alt)); await m.click('.sheet button.opt >> nth=0');
  await m.waitForTimeout(2800); await cPoll(); await d.click('main [data-a="hxCheck"]'); await d.waitForSelector('.hxtab .hxday'); assert((await d.textContent('.hxtab')).includes(alt));
  ok('خطة الجرامات تصل «زنها»: سعرات كل يوم حسب نوع التدريب، الأصناف بالجرامات، ماكروز كل وجبة، وبدائل بجرامات مكافئة؛ والتبديل والمتابعة تعود إلى «حصة»');
  // ---- 8) استبيان الحصص المعدّل يصل أيضاً
  await d.evaluate(() => DPApp.A.hxv()); await d.click('main [data-a="hxInvForm"]'); if (await d.$('#hxi_s')) await d.selectOption('#hxi_s', 'ex'); await d.fill('#hxi_l', 'سارة'); await d.click('[data-a="hxInvMake"]'); await d.waitForSelector('.hxinv.made .hxlink');
  const link2 = (await d.textContent('.hxinv.made .hxlink')).trim(), j = await (async () => { const c = await b.newContext({ ...devices['Pixel 7'] }); await c.addInitScript(() => { try { localStorage.setItem('hissati_onb', '1'); } catch (e) { } }); return c.newPage(); })(); j.on('pageerror', (e) => errs.push('حصص: ' + e));
  await j.goto(link2); await j.click('[data-act="go"][data-v="pin"]'); for (let i = 0; i < 2; i++) for (const k of '1357') await j.click(`.pad [data-v="${k}"]`); await j.waitForSelector('.prog');
  assert((await j.textContent('.hd')).includes('من 9'), 'الاستبيان الموحّد: 9 أقسام (4 اختيارية؛ «عنك أكثر» منذ 2.04) (السؤال المضاف داخل «صحتك»)'); await j.fill('#f_phone', '0511111111'); await j.fill('#f_age', '30'); await j.fill('#f_weight', '70'); await j.fill('#f_height', '165'); await j.click('[data-act="set"][data-k="sex"][data-v="أنثى"]');
  await j.click('.foot .btn'); await j.waitForTimeout(120); const gx = await j.textContent('.stack'); assert(gx.includes('مكتبي معظم اليوم'), 'تسمية الخيار تصل العميل'); assert.strictEqual(await j.locator('[data-act="set"][data-k="act"]').count(), 4, 'الخيار المخفي لا يظهر');
  await j.click('[data-act="set"][data-k="act"][data-v="0"]'); await j.click('.foot .btn'); await j.waitForTimeout(120);
  const h = await j.textContent('.stack'); assert(/صحتك/.test(await j.textContent('.scr h2')), await j.textContent('.scr h2')); assert(h.includes('كم مرة تأكل خارج البيت أسبوعياً؟') && h.includes('هل هناك أكل يتعبك أو لا تأكله؟')); assert.strictEqual(await j.locator('#f_meds').count() + await j.locator('[data-k="dmed"]').count(), 0, 'الأسئلة المخفية لا تظهر');
  assert(await j.isDisabled('.foot .btn')); await j.click('[data-act="cq1"][data-v="1–2 مرة"]'); assert(!(await j.isDisabled('.foot .btn')));
  ok('1.45 العميل يرى الاستبيان كما عدّله الأخصائي: النصوص والخيارات الجديدة، بلا الأسئلة والخيارات المخفية، والسؤال الإلزامي المضاف داخل قسمه');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات الاستبيانات ونظام الجرامات في «زنها»'); globalThis.fetch = realFetch; await b.close(); srv.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
