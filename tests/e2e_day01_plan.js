// Day 01 — أول خطة توصل بثبات: «زنها Pro» ↔ «زنها» من طرف إلى طرف على المحطة الحقيقية (dist/worker.js فوق خادم محلي + D1 بديل).
// سياقات متصفح منفصلة للأخصائي وعميلين، وتاريخ ثابت، والربط برابط الدعوة الحقيقي. لا يُطبع رابط دعوة ولا رمز ولا محتوى رسالة.
// الحالات: دعوة جديدة ← إرسال أونلاين ← إعادة فتح بلا إنترنت ← خطة B والعميل أوفلاين ثم عودة الاتصال ← عزل عميل ثانٍ.
const { fileUrl, TMP } = require('./_tmp.js');
const { chromium, devices } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), login = require('./auth_helper'), d1 = require('./d1_shim.js');
const FIXED = new Date('2026-12-14T09:00:00Z'), DOW = 3, PIN = '1234';      // الاثنين 14/12/2026؛ نتحقق من يوم الأربعاء (dow 3) في «خطتي»
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [], SHOTS = process.env.SHOTS;
(async () => {
  // ---- المحطة نفسها التي تُنشر (بلا أسرار حقيقية: مفتاح تسجيل اختباري)
  const wf = path.join(TMP, 'relay_worker_day01.mjs'); // نفس التاريخ الثابت داخل المحطة فقط (التوقيع يُرفض لو فرق الساعة > 5 دقائق): Date خاص بالوحدة، وساعة Node نفسها لا تُلمس
  fs.writeFileSync(wf, 'const __D = globalThis.Date, __OFF = ' + (FIXED.getTime() - Date.now()) + '; class Date extends __D { constructor(...a) { if (a.length) super(...a); else super(__D.now() + __OFF); } static now() { return __D.now() + __OFF; } }\n' + fs.readFileSync(path.resolve(__dirname, '../worker/relay/dist/worker.js'), 'utf8'));
  const W = await import(fileUrl(wf)), env = { DB: d1(), REG_KEY: 'test-reg-key' };
  const srv = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await W.default.fetch(new Request('http://127.0.0.1:' + srv.address().port + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body }), env);
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const RELAY = 'http://127.0.0.1:' + srv.address().port;
  const realFetch = globalThis.fetch; globalThis.fetch = (u, o) => /fcm\.googleapis\.com|push\.apple\.com/.test(String(u)) ? Promise.resolve(new Response(null, { status: 201 })) : realFetch(u, o);
  const site = http.createServer((q, r) => { const f = { '/': '../admin.html', '/sw.js': '../src/hissa_sw.js' }[q.url.split('?')[0]]; if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); r.end(fs.readFileSync(path.resolve(__dirname, f))); });
  await new Promise((r) => site.listen(0, '127.0.0.1', r)); const SITE = 'http://127.0.0.1:' + site.address().port;
  const b = await chromium.launch();
  const ctx = async (opt, tag) => { const c = await b.newContext(opt); await c.clock.install({ time: FIXED }); await c.addInitScript(() => { try { localStorage.setItem('hissati_onb', '1'); } catch (e) { } }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(tag + ': ' + e.message)); p.on('dialog', (x) => x.accept()); return [c, p]; };
  const [, d] = await ctx({ viewport: { width: 1440, height: 900 } }, 'Pro');
  const [c1x, m1] = await ctx({ ...devices['iPhone 13'] }, 'C1');
  const [, m2] = await ctx({ ...devices['iPhone 13'] }, 'C2');
  // انتظار شرط في الصفحة بتكرار من Node: الساعة المزيّفة (clock.install) بتوقف إعادة الفحص الداخلية لـ waitForFunction
  const until = async (pg, fn, arg, opt) => { const end = Date.now() + ((opt && opt.timeout) || 30000); for (;;) { if (await pg.evaluate(fn, arg)) return true; if (Date.now() > end) throw new Error('انتهت مهلة انتظار الشرط: ' + String(fn).slice(0, 90)); await new Promise((r) => setTimeout(r, 150)); } };
  const shot = async (p, nm) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, nm + '.png') }); };
  const hxCheck = async () => { await until(d, () => !DPApp.HXA.st().busy, null, { timeout: 10000 }); await d.click('main [data-a="hxCheck"]');      /* زر «تحقق» لا يعمل شيئاً لو فيه تحقق تلقائي شغال (HX.busy)، فنستنى انتهاءه */ await until(d, () => ![...document.querySelectorAll('.toast')].some((t) => t.textContent.includes('جارٍ التحقق')), null, { timeout: 8000 }); await until(d, () => !DPApp.HXA.st().busy, null, { timeout: 10000 }); };
  const poll = (m) => m.evaluate(async () => { await window.HissatiApp.flush(); await window.HissatiApp.poll(); });     // نفس الدالة التي يستدعيها مؤقّت التطبيق وإشعار Push
  const pending = (cid) => env.DB._raw.prepare('SELECT COUNT(*) n FROM msgs WHERE rcpt = ?').get(cid).n;

  // ---- الأخصائي: تسجيل في المحطة
  await d.goto(SITE + '/'); await login(d); await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]');
  await d.fill('#hx_relay', RELAY); await d.fill('#hx_key', 'test-reg-key'); await d.fill('#hx_name', 'د. أخصائي تجريبي'); await d.click('[data-a="hxReg"]'); await d.waitForSelector('main .ok');

  // ---- دعوة + استبيان كامل من الواجهة (الخطوات كما يراها العميل، بلا تخطٍّ)
  let lastLink = '';
  const invite = async (label, phone) => {
    await d.evaluate(() => DPApp.A.hxv()); await d.click('main [data-a="hxInvForm"]'); if (await d.$('#hxi_s')) await d.selectOption('#hxi_s', 'ex');
    await d.fill('#hxi_l', label); await d.fill('#hxi_p', phone); await d.click('[data-a="hxInvMake"]');
    await until(d, (prev) => { const e = document.querySelector('.hxinv.made .hxlink'); return e && e.textContent.trim() && e.textContent.trim() !== prev; }, lastLink);
    lastLink = (await d.textContent('.hxinv.made .hxlink')).trim(); assert(lastLink.startsWith(RELAY + '/#t='), 'رابط الدعوة ليس على المحطة'); return lastLink;
  };
  const onboard = async (m, link, who) => {
    await m.goto(link); await m.waitForSelector('.invite .dr'); assert.strictEqual(new URL(m.url()).hash, '', 'الرمز بقي في شريط العنوان');
    await m.click('[data-act="go"][data-v="pin"]'); for (const k of PIN + PIN) await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('.prog');
    await m.fill('#f_phone', who.phone); await m.fill('#f_age', who.age); await m.fill('#f_weight', who.w); await m.fill('#f_height', who.h);
    const steps = [];
    for (let i = 0; i < 30 && !(await m.isVisible('#consent')); i++) {
      const st = (await m.textContent('.scr .stepk, .scr .hd small, .scr header small').catch(() => '')) || ''; if (st) steps.push(st.trim());
      if (await m.locator('[data-act="set"][data-k="sex"]').count() && !(await m.locator('[data-act="set"][data-k="sex"].on').count())) await m.click('[data-act="set"][data-k="sex"][data-v="' + who.sex + '"]');
      for (const sk of ['dmed', 'preg']) if (await m.locator('[data-act="set"][data-k="' + sk + '"][data-v="n"]').count() && !(await m.locator('[data-act="set"][data-k="' + sk + '"].on').count())) await m.click('[data-act="set"][data-k="' + sk + '"][data-v="n"]');
      for (let k = 0; k < 8 && await m.isDisabled('.foot .btn'); k++) { const sg = await m.$('[data-act="mfsug"]'); if (!sg) break; await sg.click(); }
      if (await m.isDisabled('.foot .btn')) throw new Error('خطوة لا تكتمل في الاستبيان: ' + (await m.textContent('.scr h2')));
      await m.click('.foot .btn');
    }
    await m.check('#consent'); await m.click('[data-act="submit"]'); await m.waitForSelector('text=وصل طلبك إلى أخصائيك'); await poll(m);
  };
  const approve = async () => { await hxCheck(); await d.waitForSelector('.hxreq:not(.wait)'); await d.click('[data-a="hxOk"]'); await d.waitForSelector('main .gentab, main .pw'); return d.evaluate(() => DPApp.S.cur); };

  // ---- العميل 2 أولاً (للعزل): يُعتمد ولا تُرسل له أي خطة
  await onboard(m2, await invite('عميل تجريبي ٢', '01000000002'), { phone: '01000000002', age: '41', w: '95', h: '178', sex: 'ذكر' });
  const code2 = await approve(); await poll(m2); await m2.waitForSelector('text=اعتمدك');
  // ---- 1) دعوة جديدة: العميل 1 يكمل الاستبيان ويصل لحالة الانتظار
  await onboard(m1, await invite('عميلة تجريبية ١', '01000000001'), { phone: '01000000001', age: '34', w: '82', h: '163', sex: 'أنثى' });
  await shot(m1, 'day01_c1_waiting'); assert(await m1.isVisible('text=وصل طلبك إلى أخصائيك'));
  const code1 = await approve(); assert.notStrictEqual(code1, code2); await poll(m1); await m1.waitForSelector('text=اعتمدك');
  assert(!(await m1.$('.tabbar')), 'ظهر شريط التطبيق قبل وصول خطة');
  ok('دعوة جديدة: الاستبيان كامل من الواجهة ← «وصل طلبك إلى أخصائيك» ← «اعتمدك» وما زال بانتظار الخطة (بلا خطة ظاهرة)');

  // ---- خطة من Pro + القيم المتوقعة قبل الإرسال (يوم، وجبة، سطر بالكمية والوحدة)
  const C1id = await d.evaluate((code) => DPApp.S.clients.find((c) => c.code === code).hx.cid, code1), C2id = await d.evaluate((code) => DPApp.S.clients.find((c) => c.code === code).hx.cid, code2);
  const makePlan = async (goalIdx, avoidText) => {
    await d.evaluate(([code, g]) => { const c = DPApp.S.clients.find((x) => x.code === code); c.goal = DATA.settings.goals[g][0]; c.activity = c.activity || DATA.settings.activity[2][0]; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }, [code1, goalIdx]);
    await d.evaluate(() => DPApp.A.tab('plan')); await d.evaluate(() => DPApp.A.gen()); await d.waitForSelector('.pnav button');
    return d.evaluate(([code, dow, avoid]) => {        // أول سطر في اليوم المطلوب له كمية ووحدة، ونصه غير نص الخطة السابقة
      const c = DPApp.S.clients.find((x) => x.code === code), p = c.plan, dd = p.days[dow % p.days.length];
      for (let si = 0; si < dd.slots.length; si++) for (let li = 0; li < dd.slots[si].lines.length; li++) {
        const s = dd.slots[si], l = s.lines[li], t = String(l.label || l.text || '');
        if (t === avoid) continue;
        // الكمية والوحدة: رقم (أو كسر) ثم وحدة الصنف المسجّلة في data.json (مفرد/جمع، أو الكوب/الملعقة بعد التحويل)
        const f = DATA.foods.find((x) => x.n === l.name), q = /^(\d+(?:\.\d+)?[¼⅓½⅔¾]?|[¼⅓½⅔¾]) (.+)$/.exec(t); if (!f || !q) continue;
        const unit = [f.us, f.up, 'كوب', 'أكواب', 'ملعقة كبيرة', 'ملاعق كبيرة'].filter(Boolean).sort((a, b) => b.length - a.length).find((u) => q[2].startsWith(u + ' ')); if (!unit) continue;
        const mon = p.days[1 % p.days.length].slots.map((x) => ({ meal: x.exchangeName || x.name, lines: x.lines.map((y) => ({ name: y.name, text: String(y.label || y.text || '') })) }));
        return { day: (p.names && p.names.day && p.names.day[dow]) || DATA.days[dow], meal: s.exchangeName || (p.names && p.names.meal && p.names.meal[s.si != null ? s.si : s.i]) || s.name, si, li, text: t, food: l.name, qty: q[1], unit, foodUnits: [f.us, f.up], kcal: Math.round(p.targets.kcal), mon };
      }
      return null;
    }, [code1, DOW, avoidText || '']);
  };
  const sendPlan = async (v) => { await d.evaluate(() => DPApp.A.genOpen(5)); await d.click('main .gensend [data-a="hxSendPlan"]'); await until(d, ([code, v]) => (DPApp.S.clients.find((x) => x.code === code).hx.planV || 0) >= v, [code1, v], { timeout: 15000 }); };
  const seeDay = async (m) => {     // ما يراه العميل في «خطتي» لليوم المطلوب: اسم الوجبة ونصوص أصنافها
    if (!(await m.$('.tabbar'))) await m.waitForSelector('.tabbar', { timeout: 10000 });
    await m.click('[data-act="tab"][data-v="plan"]'); await m.click('.daychips [data-act="day"][data-v="' + DOW + '"]');
    return m.evaluate(() => ({ ver: (document.querySelector('.scroll .dim') || {}).textContent || '', chip: (document.querySelector('.daychips .on b') || {}).textContent || '', meals: [...document.querySelectorAll('section.card')].filter((s) => s.querySelector('h3') && s.querySelector('.plist, .items')).map((s) => ({ name: (s.querySelector('h3') || {}).textContent || '', items: [...s.querySelectorAll('li span, .it .tx')].map((e) => e.textContent.trim()) })) }));
  };
  const sees = (v, exp) => { const ml = v.meals[exp.si]; return !!ml && ml.name.trim() === String(exp.meal).trim() && ml.items[exp.li] === exp.text; };

  const A = await makePlan(2); assert(A && A.text, 'لا سطر بكمية ووحدة معروفة في خطة A');
  assert(/^(\d|[¼⅓½⅔¾])/.test(A.qty) && A.text.startsWith(A.qty + ' ' + A.unit + ' '), 'السطر بلا كمية ووحدة: ' + A.text);
  await sendPlan(1); assert.strictEqual(pending(C1id) >= 1, true, 'الخطة لم تصل للمحطة');
  // ---- 2) الإرسال أونلاين
  await poll(m1); const vA = await seeDay(m1); await shot(m1, 'day01_c1_planA');
  assert(vA.ver.includes('الإصدار 1'), 'رقم الإصدار: ' + vA.ver); assert.strictEqual(vA.chip.trim(), String(A.day).replace('ال', '').trim());
  assert(sees(vA, A), 'العميل لا يرى السطر المتوقع من A: ' + JSON.stringify({ expect: [A.meal, A.text], got: vA.meals[A.si] }));
  assert.strictEqual(pending(C1id), 0, 'رسائل لم يؤكَّد استلامها في المحطة');
  ok('إرسال أونلاين: «' + A.day + '» • ' + A.meal + ' • «' + A.text + '» (كمية ' + A.qty + '، وحدة «' + A.unit + '» من وحدات الصنف) كما في Pro، والإصدار 1، والمحطة فاضية بعد التأكيد');

  // ---- 2ب) Pro يجهّز B (بدون إرسال) ← العميل يسجّل أكلة حقيقية النهارده (الاثنين) من «خطتي» على سطر موجود في B، وسطر اتشال من B (ملاحظة)
  let B = null; for (let i = 0; i < 6 && !(B && B.text !== A.text && B.keep); i++) {
    B = await makePlan(0, A.text);
    if (B) { const keep = [], drop = []; A.mon.forEach((sl, si) => sl.lines.forEach((l, li) => { const nb = B.mon[si]; ((nb && nb.meal === sl.meal && nb.lines.some((x) => x.name === l.name)) ? keep : drop).push({ si, li, key: si + '_' + li, name: l.name, text: l.text, meal: sl.meal }); })); B.keep = keep[0]; B.drop = drop.find((x) => x.si !== (keep[0] || {}).si) || drop[0]; }
  }
  assert(B && B.text !== A.text && B.keep, 'B غير مميزة أو مفيش صنف مشترك يوم الاثنين');
  const TODAYK = '2026-12-14';
  const openToday = async () => { await m1.click('[data-act="tab"][data-v="plan"]'); await m1.click('.daychips [data-act="day"][data-v="1"]'); };
  const lineOn = async (key) => { await openToday(); if (!(await m1.$('.it .ck[data-v="' + key + '"]'))) await m1.click('[data-act="mealOpen"][data-v="' + key.split('_')[0] + '"]'); const it = m1.locator('.it:has(.ck[data-v="' + key + '"])'); return { on: await it.evaluate((e) => e.classList.contains('on')), text: (await it.locator('.tx').textContent()).trim() }; };
  const checkIn = async (rec) => { const st = await lineOn(rec.key); assert.strictEqual(st.text, rec.text, 'نص السطر عند العميل غير نص Pro'); assert.strictEqual(st.on, false); await m1.click('.ck[data-v="' + rec.key + '"]'); await m1.waitForSelector('.it.on .ck[data-v="' + rec.key + '"]'); };
  const fromC1 = () => env.DB._raw.prepare('SELECT COUNT(*) n FROM msgs WHERE sender = ?').get(C1id).n, base = fromC1();
  await checkIn(B.keep); if (B.drop) await checkIn(B.drop); await shot(m1, 'day01_c1_checkin');
  const cli = () => m1.evaluate(() => { const S = window.HissatiApp.state(); return JSON.stringify({ pv: S.pv, log: S.log, msgs: (S.msgs || []).length, outbox: (S.outbox || []).length, plan: S.plan }); });
  // المزامنة: الصندوق الصادر يبعت تسجيل اليوم (بعد التأخير المعتاد 2.5 ث)، وPro يستلمه بزر «تحقق»
  for (const end = Date.now() + 15000; fromC1() <= base; ) { if (Date.now() > end) throw new Error('تسجيل اليوم لم يصل للمحطة'); await new Promise((r) => setTimeout(r, 150)); }      // التسجيل بيتبعت بعد تأخير 2.5 ث (queueLog)
  await until(m1, () => !(window.HissatiApp.state().outbox || []).length, null, { timeout: 10000 });
  const toPro = env.DB._raw.prepare('SELECT rcpt, sender, kind, body, ts FROM msgs WHERE sender = ? ORDER BY id').all(C1id); assert(toPro.length >= 1, 'تسجيل اليوم لم يصل للمحطة');
  const pro = () => d.evaluate((code) => { const x = DPApp.S.clients.find((c) => c.code === code).hx; return JSON.stringify({ logs: x.logs, msgs: (x.msgs || []).length, w: (x.weights || []).length, pl: (x.prefLog || []).length, unread: x.unread || 0 }); }, code1);
  await hxCheck(); await until(d, ([code, k]) => { const x = DPApp.S.clients.find((c) => c.code === code).hx; return x.logs && x.logs[k] && x.logs[k].ck && Object.keys(x.logs[k].ck).length; }, [code1, TODAYK], { timeout: 10000 });
  const rec1 = JSON.parse(await pro()), L1 = rec1.logs[TODAYK];
  assert.deepStrictEqual(Object.keys(rec1.logs), [TODAYK], 'تاريخ التسجيل في Pro'); assert.strictEqual(L1.ck[B.keep.key], true); assert.strictEqual(L1.pv, 1); assert.strictEqual(L1.dow, 1); assert(L1.done >= 1 && L1.n >= L1.done);
  if (B.drop) assert.strictEqual(L1.ck[B.drop.key], true);
  // التسليم المكرر للأخصائي: نفس الرسائل المشفّرة تتحط تاني في المحطة (زي إعادة إرسال من الشبكة) ← مفيش سجلات مكررة
  const ins = env.DB._raw.prepare('INSERT INTO msgs (rcpt, sender, kind, body, ts) VALUES (?, ?, ?, ?, ?)'); toPro.forEach((r) => ins.run(r.rcpt, r.sender, r.kind, r.body, r.ts));
  await hxCheck(); await d.waitForTimeout(300); assert.strictEqual(env.DB._raw.prepare('SELECT COUNT(*) n FROM msgs WHERE sender = ?').get(C1id).n, 0, 'التكرار ما اتسلّمش');
  assert.strictEqual(await pro(), JSON.stringify(rec1), 'التسليم المكرر غيّر سجلات Pro');
  ok('تسجيل أكلة: «' + B.keep.text + '» (' + B.keep.meal + '، ' + TODAYK + '، تم) وصل Pro بنفس المفتاح والتاريخ والحالة وإصدار الخطة 1؛ وتكرار تسليم ' + toPro.length + ' رسالة ما عملش سجل زيادة');

  // ---- 3) إعادة الفتح بلا إنترنت (النسخة المخزّنة من عامل الخدمة)، والفتح برمز الدخول العادي
  await until(m1, () => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(async () => { await m1.reload(); await until(m1, () => navigator.serviceWorker.controller, null, { timeout: 15000 }); });
  const unlock = async (m) => { await m.waitForSelector('.pad [data-v="1"]', { timeout: 15000 }); for (const k of PIN) await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('.tabbar', { timeout: 15000 }); };
  await c1x.setOffline(true); await m1.reload(); await unlock(m1);
  const vOff = await seeDay(m1); await shot(m1, 'day01_c1_offline'); assert(sees(vOff, A), 'الخطة A غير مقروءة بلا إنترنت'); assert(vOff.ver.includes('الإصدار 1'));
  assert.deepStrictEqual(await lineOn(B.keep.key), { on: true, text: B.keep.text }, 'التسجيل ضاع بعد إعادة التحميل');
  ok('بلا إنترنت: إعادة تحميل من النسخة المخزّنة ← رمز الدخول ← نفس الخطة A مقروءة، والأكلة المسجّلة لسه متعلّمة');

  // ---- 4) خطة B والعميل ما زال أوفلاين، ثم عودة الاتصال
  const before = await m1.evaluate(() => Object.keys(window.HissatiApp.state().log || {}).length);
  await sendPlan(2); const toC = env.DB._raw.prepare('SELECT rcpt, sender, kind, body, ts FROM msgs WHERE rcpt = ? ORDER BY id').all(C1id); assert(toC.length >= 1); await poll(m1).catch(() => { }); const stillA = await seeDay(m1); assert(sees(stillA, A), 'تغيّرت الخطة والعميل أوفلاين');
  await c1x.setOffline(false);      // حدث online في التطبيق يستدعي poll() بنفسه
  await until(m1, () => window.HissatiApp.state().pv === 2, null, { timeout: 15000 });
  const vB = await seeDay(m1); await shot(m1, 'day01_c1_planB');
  assert(vB.ver.includes('الإصدار 2'), vB.ver); assert(sees(vB, B), 'B لا تظهر: ' + JSON.stringify({ expect: [B.meal, B.text], got: vB.meals[B.si] }));
  await poll(m1); await poll(m1); assert.strictEqual(await m1.evaluate(() => window.HissatiApp.state().pv), 2); assert.strictEqual(pending(C1id), 0);
  // الأكلة المسجّلة بعد استبدال الخطة: نفس التاريخ والوجبة والصنف ومتعلّمة، ومكانها في B (المفتاح ممكن يتغير لو الترتيب اتغير)
  const kb = B.mon.findIndex((x) => x.meal === B.keep.meal), kl = B.mon[kb].lines.findIndex((x) => x.name === B.keep.name), keepB = kb + '_' + kl;
  assert.deepStrictEqual(await lineOn(keepB), { on: true, text: B.mon[kb].lines[kl].text }, 'الأكلة المسجّلة ضاعت بعد استبدال الخطة');
  const dropOut = B.drop ? await m1.evaluate(([k, nm]) => { const S = window.HissatiApp.state(), L = S.log[k] || { ck: {} }, d = S.plan[1]; return Object.keys(L.ck).filter((x) => { const [a, b] = x.split('_').map(Number); return d.slots[a] && d.slots[a].lines[b] && d.slots[a].lines[b][1] === nm; }).length; }, [TODAYK, B.drop.name]) : null;
  // التسليم المكرر لـ B (نفس الرسالة المشفّرة مرة تانية) ← مفيش تغيير في حالة العميل
  const c1 = await cli(); toC.forEach((r) => ins.run(r.rcpt, r.sender, r.kind, r.body, r.ts)); await poll(m1); await poll(m1);
  assert.strictEqual(pending(C1id), 0); assert.strictEqual(await cli(), c1, 'تكرار B غيّر حالة العميل (سجلات أو رسائل أو إصدار)');
  await m1.reload(); await unlock(m1); const vR = await seeDay(m1);
  assert(vR.ver.includes('الإصدار 2') && sees(vR, B) && !sees(vR, A), 'إعادة التحميل رجّعت A');
  assert.deepStrictEqual(await lineOn(keepB), { on: true, text: B.mon[kb].lines[kl].text }, 'الأكلة المسجّلة ضاعت بعد إعادة التحميل');
  const proL = JSON.parse(await pro()).logs[TODAYK]; assert(proL && proL.ck[B.keep.key] === true && proL.pv === 1, 'سجل Pro للأكلة ضاع بعد استبدال الخطة');
  assert.strictEqual(await m1.evaluate(() => Object.keys(window.HissatiApp.state().log || {}).length) >= before, true, 'ضاع سجل المتابعة');
  assert.strictEqual(await d.evaluate((code) => DPApp.S.clients.find((c) => c.code === code).hx.planV, code1), 2);
  ok('عودة الاتصال: B (' + B.meal + ' • «' + B.text + '») هي الحالية مرة واحدة (الإصدار 2، لا رسائل معلّقة)، وإعادة التحميل لا ترجّع A، والتسليم المكرر لـ B ما غيّرش حالة العميل');
  ok('الأكلة المسجّلة بعد استبدال الخطة: «' + B.keep.name + '» في ' + B.keep.meal + ' (' + B.keep.key + ' ← ' + keepB + ') لسه متعلّمة بعد المزامنة وإعادة التحميل، وسجل Pro محفوظ بإصدار 1');
  if (B.drop) console.log('ℹ ملاحظة: أكلة مسجّلة على صنف اتشال من B («' + B.drop.name + '») — عدد علاماتها عند العميل بعد الاستبدال: ' + dropOut + ' (remapLogs يطابق بالاسم فقط)');

  // ---- 5) العزل: العميل 2 لا يرى A ولا B
  await poll(m2); await poll(m2); await shot(m2, 'day01_c2_isolated');
  const s2 = await m2.evaluate(() => { const S = window.HissatiApp.state(); return { plan: !!S.plan, pv: S.pv || 0, tab: !!document.querySelector('.tabbar'), txt: document.body.innerText }; });
  assert.deepStrictEqual([s2.plan, s2.pv, s2.tab], [false, 0, false], 'العميل 2 وصلته خطة');
  assert(!s2.txt.includes(A.text) && !s2.txt.includes(B.text)); assert.strictEqual(pending(C2id), 0);
  ok('العزل: العميل الثاني (مربوط بدعوة منفصلة) بلا خطة وبلا أي نص من A أو B');

  assert.deepStrictEqual(errs, [], 'أخطاء صفحات: ' + errs.join(' | ')); ok('بلا أخطاء JavaScript في الصفحات الثلاث');
  console.log('نجح ' + n + ' فحوص (Day 01)'); await b.close(); srv.close(); site.close();
})().catch((e) => { console.error('✘', e.message.split('\n')[0], (e.stack.match(/e2e_day01_plan.js:(\d+)/) || [])[1]); console.error(e.message.split('\n').slice(1,3).join(' ')); console.error('أخطاء:', errs.length); process.exit(1); });
