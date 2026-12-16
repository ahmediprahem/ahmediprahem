// «حصة ↔ زنها» من طرف إلى طرف: المحطة الحقيقية (worker/relay/dist/worker.js فوق خادم محلي + D1 بديل)، و«حصة» (admin.html)، و«زنها» على جوال.
// الدعوة برابط واتساب ← تسجيل العميل برمز دخول وأرقام عربية ← طلب في «حصة» ← اعتماد كعميل جديد ← إرسال الخطة ← المتابعة اليومية والوزن والمحادثة والتفضيلات في الاتجاهين.
const { fileUrl, TMP } = require('./_tmp.js');
const { chromium, devices } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), login = require('./auth_helper'), d1 = require('./d1_shim.js'), HXC = require('../src/hx_crypto.js');
let n = 0; const GAPS = []; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const WD = require('./wdg_helper');
const DEMO_FILE = path.resolve(__dirname, '../src/hissati/demo_state.json'), ADMIN = fileUrl(path.resolve(__dirname, '../admin.html'));
(async () => {
  // ---- المحطة: نفس الملف الذي يُلصق في Cloudflare
  const wf = path.join(TMP, 'relay_worker.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/dist/worker.js'), wf);
  const W = await import(fileUrl(wf)), env = { DB: d1(), REG_KEY: 'clinic-key' };
  const srv = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await W.default.fetch(new Request('http://127.0.0.1:' + srv.address().port + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body }), env);
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const RELAY = 'http://127.0.0.1:' + srv.address().port;
  // اعتراض ما ترسله المحطة إلى خدمة إشعارات Google (الاشتراكات في الاختبار بديلة)
  const pushes = [], realFetch = globalThis.fetch; globalThis.fetch = (u, o) => /fcm\.googleapis\.com/.test(String(u)) ? (pushes.push({ u: String(u), o }), Promise.resolve(new Response(null, { status: 201 }))) : realFetch(u, o);
  const b = await chromium.launch({ channel: 'chromium' }), dctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), d = await dctx.newPage(); d.on('pageerror', (e) => errs.push('حصة: ' + e)); d.on('dialog', (x) => x.accept(x.type() === 'prompt' ? 'أرجو كتابة جرعة الدواء' : undefined));
  const mctx = await b.newContext({ ...devices['iPhone 13'] }); await mctx.addInitScript(() => { try { localStorage.setItem('hissati_onb', '1'); } catch (e) { } }); const m = await mctx.newPage(); m.on('pageerror', (e) => errs.push('زنها: ' + e)); m.on('dialog', (x) => x.accept());
  // Day 02: رسالة الأخصائي تُكتب في «شات زنها» (#chIn) منذ نُقلت المحادثة من تبويب «زنها»، ثم الرجوع لملف العميل
  const proSay = async (t) => { const c = await d.evaluate(() => DPApp.S.cur || (DPApp.S.clients.find((x) => x.hx) || {}).code); await d.evaluate((c) => DPApp.A.cfChat(c), c); await d.fill('#chIn', t); await d.press('#chIn', 'Enter'); await d.waitForFunction((t) => [...document.querySelectorAll('#chBody .chb.me')].some((b) => b.textContent.includes(t)), t, { timeout: 8000 }); await d.evaluate((c) => { DPApp.S.view = 'client'; DPApp.S.cur = c; DPApp.A.tab('hx'); }, c); };
  const hxCheck = async () => { await d.click('main [data-a="hxCheck"]'); await d.waitForFunction(() => !window.DPApp || ![...document.querySelectorAll('.toast')].some((t) => t.textContent.includes('جارٍ التحقق')), null, { timeout: 8000 }); await d.waitForTimeout(300); };
  const shot = async (pg, name) => { if (process.env.SHOTS) await pg.screenshot({ path: path.join(process.env.SHOTS, name + '.png') }); };
  const cPoll = async () => { await m.evaluate(() => window.HissatiApp.flush()); await m.evaluate(() => window.HissatiApp.poll()); await m.waitForTimeout(200); };
  // 0.60: الإعدادات (المظهر والتذكيرات والحساب والتثبيت) انتقلت من «تقدّمي» إلى «أنا» (زر في رأس «اليوم»)، والتذكيرات في مجموعات تُفتح
  const goMe = async (p) => { await p.click('[data-act="tab"][data-v="today"]'); await p.click('[data-act="tab"][data-v="me"]'); await p.waitForSelector('.mehd'); };
  const remOpen = async (p, g) => { if (!(await p.locator('.remg.open [data-act="remG"][data-v="' + g + '"]').count())) await p.click('[data-act="remG"][data-v="' + g + '"]'); };
  // ---- 1) ربط «حصة» بالمحطة
  // «حصة» تُخدم عبر HTTP كموقع الأخصائيين الحقيقي (عامل الخدمة sw.js لا يعمل من ملف على الجهاز)
  const site = http.createServer((q, r) => { const f = { '/': '../admin.html', '/sw.js': '../src/hissa_sw.js' }[q.url.split('?')[0]]; if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); r.end(fs.readFileSync(path.resolve(__dirname, f))); });
  await new Promise((r) => site.listen(0, '127.0.0.1', r)); const SITE = 'http://127.0.0.1:' + site.address().port;
  await dctx.grantPermissions(['notifications'], { origin: SITE });
  await dctx.addInitScript(() => { if (window.PushManager) PushManager.prototype.subscribe = async function () { return { endpoint: 'https://fcm.googleapis.com/fcm/send/e2e-dietitian-0001', unsubscribe: async () => true }; }; });
  await d.goto(SITE + '/'); await login(d); await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]');
  await d.fill('#hx_relay', RELAY); await d.fill('#hx_key', 'wrong'); await d.fill('#hx_name', 'د. أحمد حامد'); await d.click('[data-a="hxReg"]');
  await d.waitForSelector('main .warn'); assert((await d.textContent('main .warn')).includes('مفتاح التسجيل'));
  await d.fill('#hx_key', 'clinic-key'); await d.click('[data-a="hxReg"]'); await d.waitForSelector('main .ok'); assert((await d.textContent('main .ok')).includes('د. أحمد حامد'));
  assert.deepStrictEqual(await d.evaluate(() => DPApp.S.settings.hx), { relay: RELAY, regKey: 'clinic-key' });
  ok('«حصة» تُربط بالمحطة بمفتاح التسجيل (الخطأ يُرفض برسالة واضحة)، ويُحفظ العنوان للمستخدمين');
  // ---- 2) الدعوة
  await d.evaluate(() => DPApp.A.hxv()); await d.click('main [data-a="hxInvForm"]'); await shot(d, 'd0_invite_form'); if (await d.$('#hxi_s')) await d.selectOption('#hxi_s', 'ex'); await d.fill('#hxi_l', 'سارة أحمد'); await d.fill('#hxi_p', '0554079404'); await d.click('[data-a="hxInvMake"]');
  await d.waitForSelector('.hxinv.made .hxlink'); const link = (await d.textContent('.hxinv.made .hxlink')).trim(), wa = await d.getAttribute('.hxinv.made a[data-hxwa]', 'href');
  assert(link.startsWith(RELAY + '/#t=') && /#t=[\w-]{24}\.[\w-]{11}$/.test(link), link); assert(wa.startsWith('https://wa.me/966554079404?text=') && decodeURIComponent(wa).includes(link), wa);
  const relayInv = env.DB._raw.prepare('SELECT h, label, cat FROM invites').get(); assert.strictEqual(relayInv.label, 'سارة أحمد'); assert(!relayInv.cat.includes('0554079404') && JSON.parse(relayInv.cat).bank.length > 50);
  ok('دعوة العميل: رابط شخصي (الرمز وبصمة مفتاح الأخصائي بعد #) وزر واتساب برقمه الدولي، والمحطة لا تعرف الرمز ولا الجوال');
  // ---- 3) العميل يفتح الرابط وينشئ حسابه
  await m.goto(link); await m.waitForSelector('.invite .dr'); await shot(m, 'c1_invite'); assert((await m.textContent('.invite .dr')).includes('د. أحمد حامد')); assert.strictEqual(new URL(m.url()).hash, '');
  await m.click('[data-act="go"][data-v="pin"]'); for (const k of '1234') await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('text=أعد كتابة الرمز');
  for (const k of '1234') await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('.prog');
  assert.strictEqual(await m.inputValue('#f_name'), 'سارة أحمد'); const stored = await m.evaluate(() => localStorage.getItem('hissati_v1')); assert(stored && !stored.includes('سارة') && !stored.includes('"d"'));
  ok('«زنها»: يتحقق من الأخصائي ويُخفي الرمز من شريط العنوان، ورمز دخول مؤكد مرتين، والبيانات على الجوال مشفّرة (لا اسم مقروء)');
  // ---- 4) التسجيل بأرقام عربية + الصحة + الوجبات + الأكلات
  await m.click('#f_phone'); await m.keyboard.type('٠٥٥٤٠٧٩٤٠٤'); await m.click('#f_age'); await m.keyboard.type('٢٩'); await m.click('#f_weight'); await m.keyboard.type('٧٢٫٥'); await m.click('#f_height'); await m.keyboard.type('١٦٢'); await m.click('[data-act="set"][data-k="sex"][data-v="أنثى"]');
  // Day 01: الاستبيان الحالي (9 خطوات منذ 1.16 و2.70): عنك ← هدفك ويومك ← صحتك ← وجباتك ← «ذوقك في الأكل» في شاشة واحدة ← أسئلة اختيارية. قوائم «وجبة مفضلة/مرفوضة» اتشالت في 2.70
  await shot(m, 'c2_basic'); await m.click('.foot .btn'); await m.waitForSelector('[data-act="set"][data-k="goal"]'); await m.click('.foot .btn');
  const condB = m.locator('[data-act="tog"][data-k="cond"]').nth(1), cond = (await condB.getAttribute('data-v')); await condB.click(); await m.waitForSelector('[data-act="tog"][data-k="cond"].on');
  for (const sk of ['dmed', 'preg']) if (await m.locator('[data-act="set"][data-k="' + sk + '"][data-v="n"]').count()) await m.click('[data-act="set"][data-k="' + sk + '"][data-v="n"]');
  assert(!(await m.isDisabled('.foot .btn')), 'خطوة «صحتك» لا تكتمل'); await m.click('.foot .btn'); await m.waitForSelector('[data-act="set"][data-k="nmeals"]'); await m.click('.foot .btn');
  const love = await m.locator('.food[data-act="mf"]').nth(0).getAttribute('data-v'); await m.click('.food[data-act="mf"] >> nth=0'); await m.waitForSelector('.food[data-act="mf"].love');
  const hate = await m.locator('.food[data-act="mfno"]:not([hidden])').nth(1).getAttribute('data-v'); await m.locator('.food[data-act="mfno"]:not([hidden])').nth(1).click(); assert.notStrictEqual(love, hate);
  for (let i = 0; i < 8 && !(await m.isVisible('#consent')); i++) { assert(!(await m.isDisabled('.foot .btn')), 'خطوة لا تكتمل: ' + (await m.textContent('.scr h2'))); await m.click('.foot .btn'); }
  await shot(m, 'c3_foods_habits'); await m.check('#consent'); await m.click('[data-act="submit"]'); await m.waitForSelector('text=وصل طلبك إلى أخصائيك'); await cPoll();
  const raw = env.DB._raw.prepare("SELECT body FROM msgs WHERE kind = 'e'").all(); assert(raw.length >= 1 && raw.every((r) => !r.body.includes('سارة') && !r.body.includes(hate)));
  ok('التسجيل: أرقام عربية تُقبل، والاستبيان الحالي بخطواته (هدف ويوم، وحالة صحية، ووجبات، وأكلات محبوبة ومكروهة في «ذوقك»)، ويصل الطلب مشفّراً (المحطة لا ترى الاسم ولا الأكلات)');
  // ---- 5) الطلب في «حصة» والاعتماد
  await hxCheck(); await d.waitForSelector('.hxreq:not(.wait)'); const card = await d.textContent('.hxreq'); await shot(d, 'd1_requests'); await shot(m, 'c4_sent');
  for (const s of ['سارة أحمد', '0554079404', '72.5', '162', cond, love, hate]) assert(card.includes(s), 'بطاقة الطلب بلا: ' + s);
  assert.strictEqual(await d.textContent('.rail [data-a="zchat"] em'), '1');
  await d.click('[data-a="hxOk"]'); await d.waitForSelector('main .gentab, main .pw');      // 1.37: الاعتماد يفتح مسار إنشاء الخطة مباشرة (كان يفتح بيانات العميل)
  const c = await d.evaluate(() => { const c = DPApp.S.clients.filter((x) => x.code === DPApp.S.cur)[0]; return { name: c.name, phone: c.phone, w: c.weight, h: c.height, age: c.age, sex: c.sex, cond: c.conditions, avoid: c.avoid, love: c.love, fav: c.favMeals, ex: c.excludedMeals.length, hx: !!c.hx, code: c.code }; });
  assert.deepStrictEqual([c.name, c.phone, c.w, c.h, c.age, c.sex], ['سارة أحمد', '0554079404', 72.5, 162, 29, 'أنثى']); assert.deepStrictEqual(c.cond, [cond]); assert.deepStrictEqual(c.avoid, [hate]); assert(c.love.includes(love), 'المحبوب لم يصل');      /* 2.70: الناقص يُكمَّل بالأشهر عند الإرسال */ assert(c.hx);
  await d.evaluate(() => DPApp.A.tab('hx')); assert(await d.isVisible('main .cfzen'));      /* 1.37: الاعتماد يفتح مسار الإنشاء، وزر «زنها» في رأس ملف العميل (.cfzen) بدل تبويب hx */ assert.strictEqual(await d.textContent('.rail [data-a="zchat"] em'), '');
  await cPoll(); await m.waitForSelector('text=اعتمدك أخصائيك'); assert((await m.textContent('.tl')).includes(c.code));
  ok('«حصة»: طلب العميل يظهر بكل بياناته مع شارة، والاعتماد ينشئ عميلاً جديداً مملوءاً (الأكلات المكروهة في «يتجنبها»)، ويصل الاعتماد ورقم الملف إلى «زنها»');
  // ---- 6) الخطة ← «زنها»
  await d.evaluate(() => DPApp.A.tab('plan')); await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); if (c && c.kind !== 'athlete') { c.goal = c.goal || DATA.settings.goals[2][0]; c.activity = c.activity || DATA.settings.activity[2][0]; } if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }).then(() => d.evaluate(() => DPApp.A.gen())); await d.waitForSelector('.pnav button');
  const planHas = await d.evaluate((f) => { const c = DPApp.S.clients.filter((x) => x.code === DPApp.S.cur)[0]; return c.plan.days.some((d) => d.slots.some((s) => s.lines.some((l) => l.name === f))); }, hate); assert.strictEqual(planHas, false, 'المحرك تجاهل «يتجنبها»');
  await d.evaluate(() => DPApp.A.genOpen(5)); await d.click('main .gensend [data-a="hxSendPlan"]'); await d.waitForFunction(() => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx.planV || 0) >= 1, null, { timeout: 15000 }); await d.evaluate(() => DPApp.A.tab('hx')); await d.waitForSelector('.cfzen:has-text("أُرسل v1")');
  await cPoll(); await m.waitForSelector('.tabbar'); await m.evaluate(() => { const A = window.HissatiApp; A.state().ui = { today2: false }; A.render(); }); await m.click('[data-act="tab"][data-v="plan"]'); const meals = await m.locator('.card.meal, .pmrow').count(); assert(meals >= 3, String(meals)); await m.click('[data-act="tab"][data-v="today"]');
  // Day 02: منذ 2.50 بطاقة التثبيت في «ينتظرك» (ورقة من الرئيسية) وليست في «اليوم» مباشرة
  await WD.home(m); if (await m.locator('.hmwait [data-act="waitOpen"][data-v="inst"]').count()) await m.click('.hmwait [data-act="waitOpen"][data-v="inst"]'); else await WD.waitAll(m); await m.waitForSelector('.sheet .inst');
  const inst = await m.textContent('.sheet .inst'); await WD.closeSheet(m); assert(inst.includes('إضافة إلى الشاشة الرئيسية') && inst.includes('إنشاء رمز النقل'), inst); await shot(m, 'c5_today'); const today = await m.evaluate(() => { const S = window.HissatiApp.state(); return { kcal: S.pm.kcal, days: S.plan.length, alts: S.plan[0].slots[0].lines[0][3].length }; }); assert(today.kcal > 1000 && today.days === 7 && today.alts > 0, JSON.stringify(today));
  ok('الخطة تُرسل من تبويب «زنها» في ملف العميل وتصل كاملة (7 أيام ووجبات وبدائل لكل صنف) فتفتح «زنها» على شاشة «اليوم»');
  // ---- 7) المتابعة اليومية والملاحظة والماء والوزن والمحادثة ← «حصة»
  await m.click('[data-act="tab"][data-v="plan"]'); await m.locator('.it .ck').nth(0).click(); await m.locator('.it .ck').nth(1).click(); await m.locator('.cups button').nth(2).click();
  await m.locator('[data-act="note"]').first().click(); await m.click('.sheet .chip >> nth=0'); await m.click('[data-act="savenote"]');
  await m.locator('.it .sw').first().click(); const swTo = (await m.textContent('.sheet button.opt >> nth=0')).trim(); await m.click('.sheet button.opt >> nth=0');
  await m.click('[data-act="tab"][data-v="today"]'); await m.click('.chatbtn'); await m.fill('#chatIn', 'هل أقدر أبدّل الأرز بالبطاطس؟'); await m.press('#chatIn', 'Enter'); await m.click('[data-act="chatClose"]');
  await m.click('[data-act="tab"][data-v="me"]'); await m.click('[data-act="sub"][data-v="progress"]'); await m.click('#wIn'); await m.keyboard.type('٧١٫٨'); await m.click('[data-act="weigh"]');
  await m.waitForTimeout(2800); await cPoll();
  await d.evaluate(() => DPApp.A.tab('client')); await hxCheck().catch(() => { }); await d.evaluate(() => DPApp.A.hxv()); await hxCheck(); await d.waitForSelector('.hxlinked .hxnb');
  await d.click('.hxlinked .cl'); await d.waitForSelector('.hxtab .hxday');
  const tab = await d.textContent('.hxtab'); await shot(d, 'd2_client_tab'); for (const s of ['أضفت شيئاً', swTo]) assert(tab.includes(s), 'تبويب زنها بلا: ' + s);
  // منذ 1.99 الوزن في بطاقة الوزن بـ«نظرة عامة» وليس في المتابعة اليومية
  await d.evaluate(() => DPApp.A.tab('client')); await d.waitForFunction(() => document.querySelector('main').textContent.includes('71.8'), null, { timeout: 5000 }); await d.evaluate(() => DPApp.A.tab('day')); await d.waitForSelector('.hxtab .hxday');
  // Day 02: منذ «شات زنها» المحادثة ليست في تبويب «زنها» بملف العميل؛ الرسالة تُفحص في المحادثة نفسها (ونفس المصدر c.hx.msgs)
  const cc1 = await d.evaluate(() => DPApp.S.cur); await d.evaluate((c) => DPApp.A.cfChat(c), cc1); await d.waitForSelector('#chBody'); assert((await d.textContent('#chBody')).includes('هل أقدر أبدّل الأرز بالبطاطس؟'), 'رسالة العميل في «شات زنها»');
  await d.evaluate((c) => { DPApp.S.view = 'client'; DPApp.S.cur = c; DPApp.A.tab('hx'); }, cc1); await d.waitForSelector('.hxtab .hxday');
  assert(/\d+%/.test(await d.textContent('.hxday')) && (await d.textContent('.hxday')).includes('0.75'));
  assert.strictEqual(await d.evaluate(() => DPApp.S.clients.filter((x) => x.code === DPApp.S.cur)[0].weight), 71.8);
  ok('المتابعة: ما علّمه العميل والماء والملاحظة والتبديل والوزن ورسالته تصل ملف العميل في «حصة» (والوزن يُحدَّث في بياناته)');
  // ---- 8) رد الأخصائي ← إشعار في «زنها» وعلامة القراءة
  await d.evaluate((c) => DPApp.A.cfChat(c), cc1); await d.fill('#chIn', 'نعم، بدّلي من زر ⇄ بنفس الحصة'); await d.press('#chIn', 'Enter'); await d.waitForSelector('#chBody .chb.me'); assert(/✓/.test(await d.textContent('#chBody .chb.me .chtm')));
  await m.click('[data-act="tab"][data-v="today"]'); await cPoll(); await m.waitForSelector('.chatbtn .nb'); assert.strictEqual(await m.textContent('.chatbtn .nb'), '1');
  await m.click('.chatbtn'); await shot(m, 'c6_chat'); assert((await m.textContent('#thread')).includes('بدّلي من زر')); await m.waitForTimeout(200); await cPoll(); await m.click('[data-act="chatClose"]');
  await d.evaluate((c) => { DPApp.S.view = 'client'; DPApp.S.cur = c; DPApp.A.tab('hx'); }, cc1); await hxCheck(); await d.evaluate((c) => DPApp.A.cfChat(c), cc1); assert((await d.textContent('#chBody .chb.me .chtm')).includes('✓✓'), 'علامة القراءة في «شات زنها»');
  ok('رد الأخصائي يصل «زنها» بشارة على «راسل الأخصائي»، وفتح المحادثة يرسل علامة القراءة (✓✓) إلى «حصة»');
  await d.evaluate((c) => { DPApp.S.view = 'client'; DPApp.S.cur = c; DPApp.A.tab('hx'); }, cc1); await d.waitForSelector('main [data-a="hxCheck"]');      // رجوع لملف العميل بعد «شات زنها»
  // ---- 9) «لا أحب» بعد الخطة: يُستبدل في الجوال فوراً ويُضاف في «حصة» إلى «يتجنبها»
  const inPlan = await m.evaluate(() => { const S = window.HissatiApp.state(); return S.plan[0].slots[0].lines.find((l) => l[3].length)[1]; });
  await m.click('[data-act="tab"][data-v="me"]'); await m.click('[data-act="sub"][data-v="prefs"]'); await m.fill('#fq_prefCat', inPlan); await m.waitForTimeout(100); await m.locator('.food', { hasText: inPlan }).first().click(); await m.locator('.food', { hasText: inPlan }).first().click();
  assert((await m.textContent('.toast')).includes('موضعاً')); assert.strictEqual(await m.evaluate((f) => window.HissatiApp.state().plan.some((d) => d.slots.some((s) => s.lines.some((l) => l[1] === f))), inPlan), false);
  await cPoll(); await hxCheck(); assert(await d.evaluate((f) => DPApp.S.clients.filter((x) => x.code === DPApp.S.cur)[0].avoid.includes(f), inPlan)); assert(await d.evaluate((f) => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx.prefLog || []).some((q) => q.f === f), inPlan), 'التغيير في سجل التفضيلات');
  /* Day 02: .hxpl حُذف (1.99: التفضيلات في «البيانات»)؛ الصنف يظهر في «أصناف يتجنبها» بملف العميل */ await d.evaluate(() => DPApp.A.tab('client')); await d.waitForFunction((f) => [...document.querySelectorAll('main [data-f="avoid"], main .chips, main')].some((e) => (e.value || e.textContent || '').includes(f)), inPlan, { timeout: 5000 }); await d.evaluate(() => DPApp.A.tab('hx'));
  ok('«لا أحب» في «زنها» يحذف الصنف من الخطة فوراً ببديل من نفس المجموعة، ويصل «حصة» فيُضاف إلى «أصناف يتجنبها»');
  // ---- 10) القفل وإعادة الفتح، والمحطة لا تحتفظ بما استُلم
  await m.click('[data-act="tab"][data-v="me"]'); await m.click('[data-act="sub"][data-v="progress"]'); await shot(m, 'c7_progress');
  // تجهيز الإشعارات قبل إعادة الفتح: السماح بالإشعارات، واشتراك بديل (Chromium بلا واجهة لا يتصل بخدمة Google)، واعتراض إرسال المحطة إلى خدمة الإشعارات
  await mctx.grantPermissions(['notifications'], { origin: RELAY });
  await mctx.addInitScript(() => { if (window.PushManager) { PushManager.prototype.subscribe = async function () { return { endpoint: 'https://fcm.googleapis.com/fcm/send/e2e-device-0001', unsubscribe: async () => true }; }; } });
  await m.reload(); await m.waitForSelector('.pad'); for (const k of '0000') await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('text=الرمز غير صحيح'); await shot(m, 'c8_lock');
  for (const k of '1234') await m.click(`.pad [data-v="${k}"]`); await m.waitForSelector('.tabbar'); assert.strictEqual(await m.evaluate(() => window.HissatiApp.state().pv), 1);
  const left = env.DB._raw.prepare('SELECT COUNT(*) AS n FROM msgs').get().n; assert(left <= 2, 'رسائل باقية في المحطة: ' + left);
  const sw = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(sw <= 1, 'تمرير أفقي ' + sw);
  ok('إعادة فتح «زنها» تطلب رمز الدخول (الخطأ يُرفض) وتعود الخطة كما هي، والمحطة تحذف ما استُلم، ولا تمرير أفقي على الجوال');
  // ---- 11) الإشعارات والتطبيق مغلق
  await m.waitForFunction(() => window.HissatiApp.state() && window.HissatiApp.state().pushEp, null, { timeout: 15000 });
  assert.strictEqual(env.DB._raw.prepare('SELECT ep FROM push_subs').get().ep, 'https://fcm.googleapis.com/fcm/send/e2e-device-0001');
  await goMe(m); assert((await m.textContent('main, #root')).includes('الإشعارات مفعّلة'));
  const swi = await m.evaluate(async () => { const r = await navigator.serviceWorker.ready; return { scope: r.scope, active: !!r.active, ctl: !!navigator.serviceWorker.controller }; }); assert(swi.active && swi.scope === RELAY + '/', JSON.stringify(swi));
  ok('بعد السماح: «زنها» تسجّل عامل الخدمة وتشترك في الإشعارات تلقائياً، وتختفي دعوة التفعيل ويظهر «الإشعارات مفعّلة»');
  await proSay('تذكير: قِيسي وزنك صباح الغد'); await d.waitForTimeout(800);
  const toC = pushes.filter((x) => /e2e-device/.test(x.u)); assert.strictEqual(toC.length, 1, 'رسالة الأخصائي يجب أن تُرسل إشعاراً'); assert(/^vapid t=.+, k=.+/.test(toC[0].o.headers.Authorization) && !toC[0].o.body);
  ok('رسالة الأخصائي ← المحطة ترسل إشعاراً موقّعاً بلا محتوى إلى خدمة إشعارات جوال العميل');
  const cdp = await mctx.newCDPSession(m); const regs = []; cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => regs.push(...e.registrations)); await cdp.send('ServiceWorker.enable'); await m.waitForTimeout(300);
  const reg = regs.find((r) => r.scopeURL === RELAY + '/'); assert(reg, JSON.stringify(regs));
  await m.click('[data-act="tab"][data-v="today"]'); assert.strictEqual(await m.locator('.chatbtn .nb').count(), 0);
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: RELAY, registrationId: reg.registrationId, data: '' }); await m.waitForSelector('.chatbtn .nb', { timeout: 8000 });
  ok('وصول إشعار والتطبيق مفتوح: عامل الخدمة يوقظ التطبيق فيجلب الرسالة فوراً وتظهر الشارة (بلا انتظار الدورة الدورية)');
  const other = await mctx.newPage(); await other.goto('about:blank'); const cdp2 = await mctx.newCDPSession(other); await m.close(); await other.waitForTimeout(300);
  await cdp2.send('ServiceWorker.enable'); await cdp2.send('ServiceWorker.deliverPushMessage', { origin: RELAY, registrationId: reg.registrationId, data: '' }); await other.waitForTimeout(1200);
  const m2 = await mctx.newPage(); m2.on('pageerror', (e) => errs.push('زنها2: ' + e)); await m2.goto(RELAY + '/'); await m2.waitForSelector('.pad');
  const notes = await m2.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map((x) => [x.title, x.body, x.tag]));
  assert.deepStrictEqual(notes, [['زنها', 'لديك جديد من أخصائيك — افتح «زنها»', 'hissati']], JSON.stringify(notes));
  ok('وصول إشعار والتطبيق مغلق: يظهر إشعار «زنها» على الجوال بنص عام (لا بيانات صحية في الإشعار)');
  await mctx.setOffline(true); await m2.reload(); await m2.waitForSelector('.pad'); for (const k of '1234') await m2.click(`.pad [data-v="${k}"]`); await m2.waitForSelector('.tabbar'); await m2.waitForSelector('.offline');
  await mctx.setOffline(false); ok('بلا إنترنت: «زنها» تفتح من نسخة عامل الخدمة، وتعرض الخطة مع شارة «بلا اتصال»');
  // ---- 12) إشعارات الأخصائي على موقع «حصة»
  const dsub = env.DB._raw.prepare("SELECT id FROM push_subs WHERE ep LIKE '%e2e-dietitian%'").get(); assert(dsub, 'الأخصائي لم يشترك في الإشعارات');
  await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]'); assert((await d.textContent('main')).includes('إشعارات المتصفح مفعّلة'));
  await d.evaluate(() => DPApp.A.hxv()); assert.strictEqual(await d.locator('.hxnotif').count(), 0);
  ok('«حصة» على الموقع: بعد ربط المحطة تشترك في إشعارات المتصفح تلقائياً (مع السماح)، وتعرض «إشعارات المتصفح مفعّلة»');
  /* Day 02: المحطة ترسل إشعاراً واحداً كل 30 ث لكل جهاز (PUSH.gap)؛ النتيجة كانت تعتمد على توقيت آخر إشعار. نثبّت الشرط في قاعدة الاختبار المعزولة */
  env.DB._raw.prepare("UPDATE push_subs SET last = 0 WHERE ep LIKE '%e2e-dietitian%'").run();
  const before = pushes.length; await m2.click('.chatbtn'); await m2.fill('#chatIn', 'وزني اليوم 71.5 الحمد لله'); await m2.press('#chatIn', 'Enter');
  /* Day 02: بدل انتظار ثابت 800ms (كان يفشل أحياناً): نستنى خروج الرسالة من صندوق الإرسال ثم وصول الإشعار، والعدد لازم يفضل 1 */
  await m2.waitForFunction(() => !window.HissatiApp.state().outbox.length, null, { timeout: 10000 }); for (const end = Date.now() + 8000; Date.now() < end && !pushes.slice(before).some((x) => /e2e-dietitian/.test(x.u)); ) await new Promise((r) => setTimeout(r, 100));
  const toD = pushes.slice(before).filter((x) => /e2e-dietitian/.test(x.u)); assert.strictEqual(toD.length, 1, 'رسالة العميل يجب أن ترسل إشعاراً للأخصائي'); assert(!toD[0].o.body);
  const dcdp = await dctx.newCDPSession(d), dregs = []; dcdp.on('ServiceWorker.workerRegistrationUpdated', (e) => dregs.push(...e.registrations)); await dcdp.send('ServiceWorker.enable'); await d.waitForTimeout(300);
  const dreg = dregs.find((r) => r.scopeURL === SITE + '/'); assert(dreg, JSON.stringify(dregs)); const pre = await d.textContent('.rail [data-a="zchat"] em'); assert(pre === '' || pre === '1', pre);   // '1' إن سبق التحقق الدوري (كل نصف دقيقة) الإشعار
  await dcdp.send('ServiceWorker.deliverPushMessage', { origin: SITE, registrationId: dreg.registrationId, data: '' });
  await d.waitForFunction(() => document.querySelector('.rail [data-a="zchat"] em').textContent === '1', null, { timeout: 8000 }); assert((await d.textContent('main')).includes('سارة أحمد'));
  ok('رسالة العميل ← إشعار للأخصائي بلا محتوى، ووصوله يوقظ «حصة» المفتوحة فتجلب الرسالة فوراً وتظهر الشارة');
  // ---- 13) التثبيت من المتصفح: الأيقونات والبيان، ونقل الحساب إلى «التطبيق المثبّت» (تخزين منفصل كآيفون)، ورمز الدعوة داخل التطبيق
  const man = await (await realFetch(RELAY + '/manifest.webmanifest')).json(); assert.strictEqual(man.display, 'standalone'); assert.strictEqual(man.start_url, '/');
  const sizes = {}; for (const ic of man.icons) { const buf = Buffer.from(await (await realFetch(RELAY + ic.src)).arrayBuffer()); sizes[ic.src.split('?')[0]] = [buf.readUInt32BE(16), buf.readUInt32BE(20), ic.purpose]; }
  assert.deepStrictEqual(sizes, { '/icon-192.png': [192, 192, 'any'], '/icon-512.png': [512, 512, 'any'], '/maskable-512.png': [512, 512, 'maskable'] }); assert.strictEqual((await realFetch(RELAY + '/apple-180.png')).status, 200);
  ok('قابل للتثبيت: البيان كامل (standalone) بأيقونات 192 و512 وأيقونة قابلة للقص لأندرويد، وأيقونة آيفون 180');
  await m2.click('[data-act="chatClose"]').catch(() => { }); await goMe(m2); await m2.click('[data-act="xferNew"]'); await m2.waitForSelector('.xcode'); await shot(m2, 'c10_xfer');
  const code = (await m2.textContent('.xcode')).trim(); assert(/^HX1-[\w-]{38}$/.test(code), code);
  const ictx = await b.newContext({ ...devices['iPhone 13'] }), ip = await ictx.newPage(); ip.on('pageerror', (e) => errs.push('مثبّت: ' + e)); ip.on('dialog', (x) => x.accept());
  await ip.goto(RELAY + '/'); await ip.waitForSelector('#xferIn'); await shot(ip, 'c9_start'); { const r = await ip.textContent('#root'); for (const t of ['رابط الدعوة أو رمزها', 'اسم المستخدم وكلمة السر', 'لديّ حساب على جوال آخر']) assert(r.includes(t), 'شاشة البداية بلا: ' + t); }      // Day 02: شاشة البداية الحالية (الدخول بالدعوة أو اسم المستخدم أو رمز النقل)
  await ip.fill('#xferIn', 'HX1-wrong'); await ip.click('[data-act="useXfer"]'); await ip.waitForSelector('text=رمز النقل غير صحيح');
  await ip.fill('#xferIn', code); await ip.click('[data-act="useXfer"]'); await ip.waitForSelector('text=رمز الدخول لهذا الجهاز');
  for (const k of '5678') await ip.click(`.pad [data-v="${k}"]`); for (const k of '5678') await ip.click(`.pad [data-v="${k}"]`); await ip.waitForSelector('.tabbar');
  assert.strictEqual(await ip.evaluate(() => window.HissatiApp.state().pv), 1); assert(await ip.evaluate(() => window.HissatiApp.state().msgs.some((x) => x.t.includes('71.5'))));
  await m2.waitForSelector('text=انتقل حسابك', { timeout: 10000 }); assert.strictEqual(await m2.evaluate(() => localStorage.getItem('hissati_v1')), null);
  await proSay('وصلتني رسالتك على الجهاز الجديد؟'); await d.waitForTimeout(500);
  await ip.click('[data-act="tab"][data-v="today"]'); await ip.evaluate(() => window.HissatiApp.poll()); await ip.waitForSelector('.chatbtn .nb');
  ok('نقل الحساب برمز (كمن سجّل في Safari ثم ثبّت التطبيق): الرمز الخطأ يُرفض، والصحيح ينقل الخطة والمحادثة برمز دخول جديد، ويُمسح الحساب من المتصفح القديم، وتصل الرسائل للجهاز الجديد');
  await d.evaluate(() => DPApp.A.hxv()); await d.click('main [data-a="hxInvForm"]'); if (await d.$('#hxi_s')) await d.selectOption('#hxi_s', 'ex'); await d.fill('#hxi_l', 'خالد'); await d.click('[data-a="hxInvMake"]'); await d.waitForSelector('.hxinv.made .hxlink');
  const link2 = (await d.textContent('.hxinv.made .hxlink')).trim(), jctx = await b.newContext({ ...devices['iPhone 13'] }), jp = await (async () => { await jctx.addInitScript(() => { try { localStorage.setItem('hissati_intro', '1'); } catch (e) { } }); return jctx.newPage(); })();      /* Day 02: مقدمة اللهجة (2.x) قبل البداية لها اختبارها e2e_intro.js؛ هنا نختبر البداية والقصص الثلاث كاملة */ jp.on('pageerror', (e) => errs.push('دعوة: ' + e));
  await jp.goto(RELAY + '/'); await jp.fill('#invIn', 'مرحباً خالد، رابطك: ' + link2); await jp.click('[data-act="useInv"]');
  {     // شاشات المستخدم الجديد: بداية حيّة ← 3 قصص تفاعلية ← اختيار الشكل ← الدعوة؛ مرة واحدة على الجهاز
    await jp.waitForSelector('.onb-splash'); assert(await jp.locator('.onb-logo svg').count() === 1); assert((await jp.textContent('.onb-tag')).includes('أسلوب حياتك')); assert(await jp.isVisible('[data-act="onbSkip"]')); await shot(jp, 'o1_splash');
    await jp.waitForSelector('.onb-story.s1', { timeout: 6000 }); assert.strictEqual(await jp.locator('.onb-bars i').count(), 3); assert((await jp.textContent('.onb-txt h1')).includes('خطتك من أخصائيك'));
    await jp.click('[data-onb="plate"]'); await jp.waitForSelector('.onb-demo.plate.open'); const a0 = await jp.textContent('.onb-meal .swp'); await jp.click('[data-onb="swap"]'); assert.notStrictEqual(await jp.textContent('.onb-meal .swp'), a0); await shot(jp, 'o2_story1');
    const box = await jp.locator('.onb-txt').boundingBox(); await jp.mouse.move(box.x + box.width / 2, box.y + 4); await jp.mouse.down(); await jp.waitForTimeout(450); assert(await jp.locator('.onb-story.hold').count() === 1, 'الضغط المطوّل يوقف التقدّم'); await jp.mouse.up(); assert(await jp.locator('.onb-story.hold').count() === 0);
    await jp.waitForSelector('.onb-story.s2', { timeout: 9000 });
    for (let i = 0; i < 4; i++) await jp.click('[data-onb="cup"]'); assert((await jp.textContent('.onb-cup .oc')).trim() === '4 / 4'); assert(await jp.locator('.onb-cup.full').count() === 1); for (let i = 0; i < 4; i++) await jp.click('[data-onb="heart"]'); assert((await jp.textContent('.onb-heart .oh')).trim() === '100%'); await shot(jp, 'o3_story2');
    const b2 = await jp.locator('.onb-art').boundingBox(); await jp.mouse.move(b2.x + 20, b2.y + 20); await jp.mouse.down(); await jp.mouse.move(b2.x + 160, b2.y + 24, { steps: 6 }); await jp.mouse.up(); await jp.waitForSelector('.onb-story.s3');
    assert(await jp.locator('.cb.a').count() === 1 && await jp.locator('.cert').count() === 1); assert((await jp.textContent('.onb-lock')).includes('مشفّرة')); await jp.waitForTimeout(1500); await shot(jp, 'o4_story3');
    await jp.click('.onb-foot [data-act="onbNext"]'); await jp.waitForSelector('.onb-theme'); assert.strictEqual(await jp.locator('.hx-th').count(), 5);
    await jp.click('.hx-th[data-v="rose"]'); await jp.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'rose'); assert.strictEqual(await jp.getAttribute('link[rel=manifest]', 'href'), '/manifest.webmanifest?t=rose'); await jp.waitForTimeout(700); await shot(jp, 'o5_theme');
    await jp.click('.onb-foot [data-act="onbFinish"]'); await jp.waitForSelector('.invite .dr'); assert.strictEqual(await jp.evaluate(() => localStorage.getItem('hissati_onb')), '1');
    await jp.click('.hx-th, [data-act="theme"]', { timeout: 500 }).catch(() => { }); await jp.evaluate(() => HxTheme.set('classic'));
    ok('شاشات المستخدم الجديد: بداية بشعار أبيض وخلفية حيّة ← 3 قصص تفاعلية (صحن يتحوّل لأصناف مع «بدّل»، كوب وقلب يمتلئان باللمس، محادثة وتحدٍّ وشهادة) بتقدّم تلقائي وإيقاف بالضغط المطوّل وسحب ← اختيار الشكل بمعاينة فورية ← الدعوة؛ وتُحفظ فلا تتكرر');
  }
  await jp.waitForSelector('.invite .dr'); await shot(jp, 'c11_invite_ios'); assert((await jp.textContent('.invite')).includes('د. أحمد حامد'));
  assert((await jp.textContent('.inst')).includes('نسخ رمز الدعوة')); assert.strictEqual(await jp.textContent('.foot .btn'), 'التسجيل هنا في Safari');
  ok('فتح التطبيق المثبّت أول مرة: يقبل لصق رسالة الدعوة أو رمزها فيبدأ التسجيل داخله؛ وعلى آيفون تشرح شاشة الدعوة «ثبّت أولاً» مع نسخ رمز الدعوة');
  await ip.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__prompted = 1; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
  await goMe(ip); await ip.click('.inst [data-act="install"]'); assert.strictEqual(await ip.evaluate(() => window.__prompted), 1); await ip.waitForSelector('text=جارٍ التثبيت');
  ok('حين يتيح المتصفح التثبيت (Chrome/أندرويد) يظهر زر «تثبيت «زنها»» ويفتح نافذة التثبيت الأصلية');
  // ---- التثقيف: الأخصائي ينشر من «حصة» (نصيحة، صور تُضغط وتُرفع، ريلز يوتيوب) ← تبويب «تثقيف» في «زنها» بشارة «جديد» ← إعجاب وتعليق ← رد الأخصائي ← منشور عام من أخصائي آخر ينتظر الإدارة
  {
    await d.click('.rail [data-a="feed"]'); await d.waitForSelector('.fdcomp'); await d.waitForSelector('.fdpage .ok:has-text("إدارة المحطة")', { timeout: 8000 });
    await d.click('[data-a="fdKind"][data-v="tip"]'); await d.fill('#fd_title', 'اشرب الماء قبل الوجبة'); await d.fill('#fd_body', 'كوب ماء قبل الوجبة بربع ساعة يساعد على الشبع.'); await d.click('[data-a="fdPost"]'); await d.waitForSelector('.toast:has-text("نُشر")');
    await d.click('[data-a="fdKind"][data-v="image"]'); await d.setInputFiles('#fd_files', [path.resolve(__dirname, '../assets/hissati/icon-512.png'), path.resolve(__dirname, '../assets/hissati/icon-192.png')]); await d.waitForSelector('.fdth img >> nth=1');
    await d.fill('#fd_title', 'طبق متوازن'); await d.click('[data-a="fdPost"]'); await d.waitForSelector('.fdpost h3:has-text("طبق متوازن")');
    const med = env.DB._raw.prepare('SELECT type, size FROM media').all(); assert.deepStrictEqual(med.map((x) => x.type), ['image/jpeg', 'image/jpeg']); assert(med.every((x) => x.size < 200000), 'الصور تُضغط');
    await d.click('[data-a="fdKind"][data-v="reel"]'); assert((await d.textContent('.fdcomp')).includes('R2')); await d.fill('#fd_link', 'https://evil.example/x'); await d.click('[data-a="fdPost"]'); await d.waitForSelector('.toast:has-text("رابط يوتيوب غير صحيح")');
    await d.fill('#fd_link', 'https://youtube.com/shorts/abcDEF12345'); await d.fill('#fd_title', 'وجبة خفيفة في دقيقة'); await d.click('[data-a="fdPost"]'); await d.waitForSelector('.fdpost h3:has-text("وجبة خفيفة")');
    await d.waitForSelector('.fdimgs img[src^="blob:"]'); assert.strictEqual(await d.locator('.fdpost').count(), 3); await shot(d, 'd5_feed');
    ok('التثقيف في «حصة»: نسخة المدير تصبح الإدارة تلقائياً، ونشر نصيحة وصور (تُضغط JPEG قبل الرفع وتُعرض من المحطة) وريلز يوتيوب (الرابط غير يوتيوب يُرفض، وملف الفيديو يحتاج R2)');
    await ip.evaluate(() => window.HissatiApp.feedLoad()); await ip.click('[data-act="tab"][data-v="today"]'); assert.strictEqual(await ip.textContent('.tabbar [data-v="feed"] .nb'), '3');
    await ip.click('[data-act="tab"][data-v="feed"]'); await ip.waitForSelector('.post >> nth=2'); assert.strictEqual(await ip.locator('.tabbar [data-v="feed"] .nb').count(), 0, 'الشارة تختفي بعد المشاهدة');
    const t = await ip.textContent('.scroll'); assert(t.includes('اشرب الماء قبل الوجبة') && t.includes('د. أحمد حامد') && t.includes('من أخصائيك') && t.includes('نصيحة'));
    await ip.waitForFunction(() => [...document.querySelectorAll('.pimgs img')].length === 2 && [...document.querySelectorAll('.pimgs img')].every((i) => i.complete && i.naturalWidth > 100));
    await ip.click('.pyt.ph.reel'); assert((await ip.getAttribute('.pyt.reel iframe', 'src')).startsWith('https://www.youtube-nocookie.com/embed/abcDEF12345')); await shot(ip, 'c12_feed');
    const tip = '.post:has(h3:has-text("اشرب الماء"))'; await ip.click(tip + ' [data-act="fdLike"]'); await ip.waitForFunction(() => document.querySelector('.post [data-act="fdLike"].on'));
    await ip.waitForTimeout(300); assert.strictEqual(env.DB._raw.prepare("SELECT likes FROM posts WHERE title = 'اشرب الماء قبل الوجبة'").get().likes, 1);
    await ip.click(tip + ' [data-act="fdCm"]'); await ip.waitForSelector('#cmIn'); assert((await ip.textContent('.sheet')).includes('«سارة»')); await ip.fill('#cmIn', 'كم كوب يكفي؟'); await ip.click('[data-act="fdCmSend"]'); await ip.waitForSelector('.cms .cm:has-text("كم كوب يكفي؟")'); assert.strictEqual(await ip.inputValue('#cmIn'), '', 'المسودة تُفرَّغ بعد النشر');
    assert((await ip.textContent('.cms .cm')).includes('سارة')); await ip.click('.sheet [data-act="close"]');
    ok('«زنها»: تبويب «تثقيف» بشارة المنشورات الجديدة، الصور من المحطة، ريلز يوتيوب يُشغَّل داخل التطبيق (youtube-nocookie)، والإعجاب والتعليق باسم العميل الأول');
    await d.click('[data-a="fdRefresh"]'); await d.waitForSelector('.fdpost:has-text("اشرب الماء") [data-a="fdCm"]:has-text("1 تعليق")'); assert((await d.textContent('.fdpost:has-text("اشرب الماء") [data-a="fdLike"]')).includes('1'));
    await d.click('.fdpost:has-text("اشرب الماء") [data-a="fdCm"]'); await d.waitForSelector('.fdcm:has-text("كم كوب يكفي؟")'); await d.fill('[data-fdr]', 'من 6 إلى 8 أكواب يومياً'); await d.press('[data-fdr]', 'Enter'); await d.waitForSelector('.fdcm.dr:has-text("6 إلى 8")');
    await ip.click(tip + ' [data-act="fdCm"]'); await ip.waitForSelector('.cm.dr:has-text("6 إلى 8")'); assert((await ip.textContent('.cm.dr')).includes('أخصائي')); await ip.click('.sheet [data-act="close"]');
    ok('الأخصائي يرى الإعجاب والتعليق ويرد من «حصة»، ويظهر رده مميزاً «أخصائي» في «زنها»');
    const B = await HXC.genIdentity(), callB = async (method, p, obj) => { const body = obj === undefined ? '' : JSON.stringify(obj); const r = await realFetch(RELAY + p, { method, headers: { 'content-type': 'application/json', authorization: await HXC.signReq(B, method, p, body) }, body: method === 'POST' ? body : undefined }); return r.json(); };
    await callB('POST', '/v1/register', { sigPub: B.sigPub, encPub: B.encPub, name: 'د. منى', regKey: 'clinic-key' }); assert.strictEqual((await callB('POST', '/v1/posts', { kind: 'text', title: 'الألياف وصحة الأمعاء', body: 'نص', scope: 'public' })).status, 'pending');
    await ip.evaluate(() => window.HissatiApp.feedLoad()); assert(!(await ip.evaluate(() => window.HissatiApp.feed().posts.some((x) => x.title === 'الألياف وصحة الأمعاء'))), 'المعلّق لا يظهر للمراجعين');
    await d.click('[data-a="fdRefresh"]'); await d.waitForFunction(() => (document.querySelector('.rail [data-a="feed"] em') || {}).textContent === '1'); await d.click('[data-a="fdFilter"][data-v="pending"]');
    await d.waitForSelector('.fdpost:has-text("الألياف") .fdst.wait'); await d.click('.fdpost:has-text("الألياف") [data-a="fdReview"][data-ok="1"]'); await d.waitForSelector('.toast:has-text("اعتُمد")');
    await ip.click('[data-act="fdRefresh"]'); await ip.waitForSelector('.post:has-text("الألياف وصحة الأمعاء")'); assert((await ip.textContent('.post:has-text("الألياف")')).includes('منشور عام'));
    await d.click('[data-a="fdFilter"][data-v="all"]'); await d.click('.fdpost:has-text("طبق متوازن") [data-a="fdDel"]'); await d.waitForSelector('.toast:has-text("حُذف المنشور")');
    assert.strictEqual(env.DB._raw.prepare('SELECT COUNT(*) AS n FROM media').get().n, 0, 'حذف المنشور يحذف صوره'); await ip.click('[data-act="fdRefresh"]'); await ip.waitForFunction(() => !document.body.textContent.includes('طبق متوازن'));
    ok('المنشور العام من أخصائي آخر لا يظهر للمراجعين قبل موافقة الإدارة؛ يظهر للإدارة في «المراجعة» بشارة، وبعد الاعتماد يصل مراجعي «حصة» «منشوراً عاماً»؛ وحذف المنشور يحذفه وصوره');
  }
  // ---- المرحلة 5: وصفة بصورة من محرر الحصص ← تصل مع الخطة وتُفتح بلمس الوجبة؛ صورة وجبة مشفّرة من «زنها» ← تعليق سريع من «حصة»؛ تذكير الماء
  {
    const tgt = await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.name === 'سارة أحمد'), t = new Date().getDay(), order = [t, 0, 1, 2, 3, 4, 5, 6].filter((x, i, A) => A.indexOf(x) === i), di = order.find((i) => c.plan.days[i] && c.plan.days[i].slots.some((q) => q.meal)), s = di == null ? null : c.plan.days[di].slots.find((q) => q.meal); return { meal: s && s.meal, code: c.code, day: di }; });      /* Day 02: المحرك عشوائي البذرة، فاليوم الحالي قد يخلو من وجبة بنك؛ نختار أول يوم فيه وجبة ونفتحه في «زنها» */
    if (!tgt.meal) {      // Day 02: منذ 2.4x مسار البدائل الافتراضي لا يضع وجبات بنك تلقائياً؛ الأخصائي يختار وجبة بنك لوجبة اليوم (genMealPick) كما من واجهة «④ الوجبات»
      Object.assign(tgt, await d.evaluate((code) => { DPApp.A.pick(code); const c = DPApp.S.clients.find((x) => x.code === code), t = new Date().getDay(); c.gen = c.gen || {}; c.gen.day = t;
        const si = c.plan.days[t].slots.findIndex((s) => s.lines && s.lines.length); DPApp.A.genMealPick(si + ',0'); const s = c.plan.days[t].slots[si]; return { meal: s.meal, day: t }; }, tgt.code));
    }
    assert(tgt.meal, 'وجبة من البنك في خطة اليوم');
    await d.click('.rail [data-a="bank"]'); await d.waitForSelector('.bkr', { state: 'attached' });
    await d.evaluate((n) => { const el = [...document.querySelectorAll('.bkr')].find((r) => r.querySelector('.bkn b').textContent === n); el.querySelector('[data-a="rcEdit"]').click(); }, tgt.meal); await d.waitForSelector('.rced');
    await d.fill('#rc_steps', 'سخّن المقلاة\nأضف المكونات وقلّب 5 دقائق'); await d.fill('#rc_mins', '١٥'); await d.setInputFiles('#rc_file', path.resolve(__dirname, '../assets/hissati/icon-512.png')); await d.waitForSelector('.rcimg img');
    await d.click('[data-a="rcSave"]'); await d.waitForSelector('.toast:has-text("حُفظت الوصفة")'); assert(await d.isVisible('.bkr:has-text("' + tgt.meal + '") .rcon'));
    await d.evaluate((code) => DPApp.A.pick(code), tgt.code); await d.evaluate(() => DPApp.A.genOpen(5)); const m0 = env.DB._raw.prepare('SELECT COUNT(*) AS n FROM media').get().n;
    await d.click('main .gensend [data-a="hxSendPlan"]'); await d.waitForFunction(() => (DPApp.S.clients.find((x) => x.code === DPApp.S.cur).hx.planV || 0) >= 2, null, { timeout: 15000 }); await d.evaluate(() => DPApp.A.tab('hx')); await d.waitForSelector('.cfzen:has-text("أُرسل v2")'); assert.strictEqual(env.DB._raw.prepare('SELECT COUNT(*) AS n FROM media').get().n, m0 + 1, 'صورة الوصفة رُفعت مرة');
    assert(await d.evaluate(() => Object.values(DPApp.S.settings.recipes)[0].key.length === 24));
    await ip.evaluate(() => window.HissatiApp.poll()); await ip.click('[data-act="tab"][data-v="plan"]'); if (await ip.locator('[data-act="day"][data-v="' + tgt.day + '"]').count()) await ip.click('[data-act="day"][data-v="' + tgt.day + '"]');
    { const si = await ip.evaluate((d) => window.HissatiApp.state().plan[d].slots.findIndex((q) => q.meal), tgt.day); if (!(await ip.locator('[data-act="rcp"]').count()) && await ip.locator('[data-act="mealOpen"][data-v="' + si + '"]').count()) await ip.click('[data-act="mealOpen"][data-v="' + si + '"]'); }      // الوجبة مطويّة في «خطتي» الحالية
    await ip.waitForSelector('[data-act="rcp"]');
    await ip.locator('[data-act="rcp"]').first().click(); await ip.waitForSelector('.rcp'); const rt = await ip.textContent('.rcp'); assert(rt.includes('أضف المكونات وقلّب') && rt.includes('15 دقيقة') && rt.includes('المقادير لك'), rt);
    await ip.waitForFunction(() => { const i = document.querySelector('.rcp img'); return i && i.complete && i.naturalWidth > 100; }); await shot(ip, 'c13_recipe'); await ip.click('.sheet [data-act="close"]');
    ok('الوصفات: تُكتب لوجبة البنك بخطوات ووقت (أرقام عربية) وصورة تُضغط، وتُرفع صورتها مرة عند إرسال الخطة، وتظهر في «زنها» بلمس «الوصفة» مع مقادير العميل من خطته');
    const [fc] = await Promise.all([ip.waitForEvent('filechooser'), ip.locator('[data-act="photo"]').first().click()]); await fc.setFiles(path.resolve(__dirname, '../assets/hissati/icon-512.png'));
    await ip.waitForSelector('.toast:has-text("أُرسلت صورة")'); await ip.evaluate(() => window.HissatiApp.flush()); await ip.waitForSelector('.phs figure img');
    const raw = env.DB._raw.prepare("SELECT body FROM msgs WHERE kind = 'e' ORDER BY id DESC LIMIT 1").get().body; assert(raw.length > 5000 && !raw.includes('/9j/'), 'الصورة مشفّرة');
    await hxCheck(); await d.evaluate(() => DPApp.A.tab('ph')); await d.waitForSelector('.phgrid figure.new img');      // Day 02: صور الوجبات في تبويب «الوسائط» بملف العميل assert(await d.evaluate(() => document.querySelector('.phgrid img').src.startsWith('data:image/jpeg;base64,')));
    await d.click('.phgrid [data-a="phCm"] >> nth=0'); await d.waitForSelector('.phcm:has-text("ممتاز")');
    await ip.evaluate(() => window.HissatiApp.poll()); await ip.waitForSelector('.phs figcaption:has-text("ممتاز")'); await shot(ip, 'c14_photo');
    ok('صور الوجبات: «صوّر وجبتك» تُضغط وتُرسل مشفّرة (المحطة لا ترى JPEG)، وتظهر في ملف العميل بـ«حصة»، والتعليق السريع يصل تحت الصورة في «زنها»');
    await goMe(ip); await remOpen(ip, 'eat'); await ip.check('[data-rem="water"]'); const remRow = async (n) => { for (let i = 0; i < 80; i++) { const r = env.DB._raw.prepare('SELECT mins FROM remind').get(); if (r && JSON.parse(r.mins).length >= n) return r; await new Promise((z) => setTimeout(z, 100)); } return null; }; await remRow(3);
    /* Day 02: منذ 0.97 تذكير الماء يتبع خطة اليوم (كوبان قبل كل وجبة رئيسية بربع ساعة «wpre» + الباقي بين الوجبات «water»)، فالعدد ليس 6 ثابتة. نتحقق من القاعدة نفسها */
    const rr = env.DB._raw.prepare('SELECT mins FROM remind').get(), mins = JSON.parse(rr.mins);
    const cache = await ip.evaluate(async () => (await (await caches.open('hissati-rem')).match('/rem')).json()), wi = cache.items.filter((x) => x.t === 'water' || x.t === 'wpre');
    assert.deepStrictEqual(mins, wi.map((x) => x.m), 'مواعيد المحطة = مواعيد عامل الخدمة');
    const wpx = await ip.evaluate(() => { const S = window.HissatiApp.state(), d = S.plan[new Date().getDay()], CUP = 0.25; return { pre: d.slots.map((q, si) => ({ si, n: q.name, t: q.time })).filter((q) => /الإفطار|الغداء|العشاء/.test(q.n)).map((q) => ({ si: q.si, m: +q.t.slice(0, 2) * 60 + +q.t.slice(3, 5) - 15 })), goal: Math.max(4, Math.min(16, Math.round(+(d.water || S.pm.water || 2.5) / CUP))) }; });
    assert.deepStrictEqual(wi.filter((x) => x.t === 'wpre').map((x) => ({ si: x.si, m: x.m })), wpx.pre, 'كوبان قبل كل وجبة رئيسية بربع ساعة');
    assert.strictEqual(wi.reduce((a, x) => a + x.n, 0), wpx.goal, 'مجموع الأكواب = هدف الماء'); assert(wi.some((x) => x.t === 'water'), 'باقي الهدف بين الوجبات');
    await ip.check('[data-rem="meals"]'); assert(await remRow(7), 'أوقات الوجبات أُضيفت');
    {     // أذكار الصباح والمساء وموعد الدواء: أوقات يختارها العميل، تصل المحطة دقائق فقط، واسم الدواء يبقى على الجوال
      const rem0 = JSON.parse(env.DB._raw.prepare('SELECT mins FROM remind').get().mins).length, items = () => ip.evaluate(async () => (await (await caches.open('hissati-rem')).match('/rem')).json()).then((j) => j.items), off = await ip.evaluate(() => new Date().getTimezoneOffset());
      const utc = (m) => ((m + off) % 1440 + 1440) % 1440, mins = () => JSON.parse(env.DB._raw.prepare('SELECT mins FROM remind').get().mins);
      await remOpen(ip, 'pray'); await ip.check('[data-rem="adhAm"]'); await ip.waitForSelector('[data-remt="adhAmT"]'); assert.strictEqual(await ip.inputValue('[data-remt="adhAmT"]'), '06:00'); await remRow(rem0 + 1);
      assert((await items()).some((x) => x.t === 'adhAm' && x.m === 360)); assert(mins().includes(utc(360)));
      await ip.fill('[data-remt="adhAmT"]', '07:15'); await ip.press('[data-remt="adhAmT"]', 'Tab'); await ip.waitForFunction(async () => (await (await caches.open('hissati-rem')).match('/rem').then((r) => r.json())).items.some((x) => x.t === 'adhAm' && x.m === 435));
      await ip.check('[data-rem="adhPm"]'); await ip.waitForSelector('[data-remt="adhPmT"]'); assert.strictEqual(await ip.inputValue('[data-remt="adhPmT"]'), '17:30'); await ip.waitForFunction(async () => (await (await caches.open('hissati-rem')).match('/rem').then((r) => r.json())).items.some((x) => x.t === 'adhPm' && x.m === 1050));
      await remOpen(ip, 'med'); await ip.check('[data-rem="med"]'); await ip.waitForSelector('[data-med="n|0"]'); await ip.fill('[data-med="n|0"]', 'فيتامين د'); await ip.press('[data-med="n|0"]', 'Tab'); await ip.fill('[data-med="t|0"]', '09:30'); await ip.press('[data-med="t|0"]', 'Tab');
      await ip.waitForFunction(async () => (await (await caches.open('hissati-rem')).match('/rem').then((r) => r.json())).items.some((x) => x.t === 'med' && x.label === 'فيتامين د' && x.m === 570));
      await ip.click('[data-act="medAdd"]'); await ip.waitForSelector('[data-med="n|1"]'); assert.strictEqual(await ip.inputValue('[data-med="t|1"]'), '20:00'); await ip.fill('[data-med="n|1"]', 'أوميغا 3'); await ip.press('[data-med="n|1"]', 'Tab');
      await ip.waitForFunction(async () => (await (await caches.open('hissati-rem')).match('/rem').then((r) => r.json())).items.some((x) => x.t === 'med' && x.label === 'أوميغا 3' && x.m === 1200));
      for (let i = 0; i < 4; i++) { const k = await ip.locator('[data-act="medAdd"]').count(); if (k) await ip.click('[data-act="medAdd"]'); } assert.strictEqual(await ip.locator('.medrow').count(), 4); assert.strictEqual(await ip.locator('[data-act="medAdd"]').count(), 0, 'حد 4 مواعيد');
      const row = env.DB._raw.prepare('SELECT * FROM remind').get(); assert(!JSON.stringify(row).includes('فيتامين') && !JSON.stringify(row).includes('أوميغا'), 'المحطة لا ترى أسماء الأدوية'); assert(mins().includes(utc(570)) && mins().includes(utc(435)) && mins().includes(utc(1050)) && mins().length <= 24);
      await ip.click('[data-act="medDel"][data-v="0"]'); await ip.waitForFunction(async () => !(await (await caches.open('hissati-rem')).match('/rem').then((r) => r.json())).items.some((x) => x.label === 'فيتامين د'));
      await ip.uncheck('[data-rem="adhAm"]'); await ip.waitForFunction(async () => !(await (await caches.open('hissati-rem')).match('/rem').then((r) => r.json())).items.some((x) => x.t === 'adhAm'));
      ok('تذكيرات جديدة: أذكار الصباح والمساء بوقت يختاره العميل (يُقرَّب لربع ساعة)، ومواعيد الدواء (حتى 4، باسم يبقى على الجوال، المحطة ترى الدقائق فقط)، وإيقافها يحذفها من الجوال والمحطة');
    }
    ok('التذكيرات: الماء كل ساعتين والوجبات في أوقات الخطة — تُحفظ أوقاتها بتوقيت UTC في المحطة، ونصوصها في عامل الخدمة');
  }
  // ---- العادات: مكتبة العادات ← إضافتها لـ«اليوم» بتصاميمها ← الإنجاز والسلسلة والأسبوع ← تصل الأخصائي مع المتابعة
  {
    /* Day 02: منذ 2.50 العادات في ورقة «عاداتي» من الرئيسية، والماء في بطاقة الالتزام أعلاها؛ HB يفتح الورقة قبل كل تفاعل */
    const HBC = async (sel) => { await HB(); await ip.locator(sel).click(); };      // الورقة تحفظ موضع التمرير؛ نمرّر للعنصر كما يفعل المستخدم
    const HB = async () => { if (!(await ip.locator('.sheet [data-act="habits"]').count())) { await WD.home(ip); await ip.click('[data-act="hbSheet"]'); await ip.waitForSelector('.sheet [data-act="habits"]'); } };
    await HB(); assert.deepStrictEqual(await ip.$$eval('.sheet .hb', (x) => x.map((e) => e.dataset.hb)), ['sleep'], 'الافتراضي: الماء (في بطاقته) والنوم (1.74: لكل العملاء)'); assert((await ip.textContent('.sheet')).includes('الماء في بطاقة الالتزام'));
    await ip.click('[data-act="habits"]'); await ip.waitForSelector('.hlib'); assert.strictEqual(await ip.locator('.hli').count(), 21);
    for (const id of ['adhkar', 'steps', 'sleep', 'veg', 'sugar', 'move', 'breath', 'mindful', 'kitchen', 'coffee']) await ip.click('[data-act="htoggle"][data-v="' + id + '"]');
    await ip.click('.sheet [data-act="close"]'); await HB(); assert.strictEqual(await ip.locator('.sheet .hb').count(), 10, '10 عادات (والماء في بطاقته)');
    const cel = async (t) => { await ip.waitForSelector('#cel h2:has-text("' + t + '")', { timeout: 3000 }); await ip.click('#cel'); await ip.waitForSelector('#cel', { state: 'detached' }); };
    const tap = async (sel, t) => { await HB(); await ip.click(sel); if (t) await cel(t); };
    for (let i = 0; i < 9; i++) await tap('[data-hb="steps"] [data-k="+1000"]', i === 7 ? '8 آلاف خطوة' : '');
    await tap('[data-hb="sleep"] [data-k="8"]', 'نوم هانئ'); for (let i = 0; i < 5; i++) await tap('[data-hb="veg"] path[data-k="' + i + '"]', i === 4 ? 'قوس قزح' : '');
    await tap('[data-hb="sugar"] [data-k="1"]', 'يوم بلا سكر'); await tap('[data-hb="move"] [data-k="2"]', 'مشحونة'); await tap('[data-hb="mindful"] [data-k="0"]'); await tap('[data-hb="mindful"] [data-k="1"]', 'أكلت بوعي');
    await tap('[data-hb="kitchen"] [data-k="1"]', 'المطبخ مغلق'); await HB(); await ip.click('[data-hb="coffee"] [data-k="3"]');
    await HB(); await ip.click('[data-hb="adhkar"] [data-act="adhkar"]'); await ip.waitForSelector('.khcount .sebha'); assert((await ip.textContent('.khazt')).includes('الله لا إله إلا هو الحي القيوم')); assert((await ip.textContent('.scr')).includes('الذكر 1 من 18'));
    await ip.click('.khcount'); await ip.waitForSelector('.scr :text("الذكر 2 من 18")'); await ip.click('.khcount'); assert((await ip.textContent('.khcount .sbn')).trim() === '2', 'السبحة: باقي 2 من 3');
    assert.deepStrictEqual(await ip.evaluate(() => { const L = window.HissatiApp.state().log, k = Object.keys(L).sort().pop(); return L[k].h.adhkar.c; }), [1, 1]);
    await ip.click('[data-act="khAzX"]'); await HB(); await ip.click('[data-hb="adhkar"] [data-act="adhkar"]'); assert((await ip.textContent('.scr')).includes('الذكر 2 من 18'), 'يكمل من أول ذكر لم يكتمل');
    if (process.env.SHOTS) await ip.screenshot({ path: path.join(process.env.SHOTS, 'c16_adhkar.png') });
    for (let g = 0; g < 400 && await ip.locator('.khcount').count(); g++) { await ip.click('.khcount', { force: true }).catch(() => { }); await ip.waitForTimeout(g % 20 ? 0 : 1); if (await ip.locator('#cel').count()) break; if (await ip.locator('.khcount.done').count()) await ip.waitForSelector('.khcount:not(.done)', { timeout: 1500 }).catch(() => { }); }
    await ip.waitForSelector('#cel.cel-adhkar .heart.full'); const ct = await ip.textContent('#cel'); assert(ct.includes('في مقربة من ربك') && ct.includes('نحو الجنة'), ct); if (process.env.SHOTS) await ip.screenshot({ path: path.join(process.env.SHOTS, 'c17_adhkar_done.png') }); await ip.click('#cel');
    await HB(); assert(await ip.isVisible('[data-hb="adhkar"].done'));
    for (const id of ['steps', 'sleep', 'veg', 'sugar', 'move', 'mindful', 'kitchen']) assert(await ip.isVisible('[data-hb="' + id + '"].done'), 'لم تكتمل: ' + id);
    assert(!(await ip.isVisible('[data-hb="coffee"].done')), '4 أكواب أكثر من 3'); assert((await ip.textContent('[data-hb="coffee"]')).includes('4 أكواب • الحد 3'));
    assert((await ip.textContent('[data-hb="steps"]')).includes('9,000')); assert(await ip.isVisible('[data-hb="sugar"] .flame.lit'));
    await HB(); await ip.click('[data-hb="breath"] [data-act="breathe"]', { force: true }); await ip.waitForSelector('#brx .brring.in', { timeout: 3000 }); await ip.click('#brstop'); assert.strictEqual(await ip.locator('#brx').count(), 0);
    if (process.env.SHOTS) for (const id of ['adhkar', 'steps', 'sleep', 'veg', 'sugar', 'move', 'breath', 'mindful', 'kitchen', 'coffee']) await ip.locator('[data-hb="' + id + '"]').screenshot({ path: path.join(process.env.SHOTS, 'h_' + id + '.png') }); await ip.evaluate(() => { const S = window.HissatiApp.state(), d = new Date(Date.now() - 86400000), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); S.log[k] = Object.assign(S.log[k] || { ck: {}, sw: {}, note: {}, skip: {}, water: 0 }, { h: { sugar: 1 } }); });
    await HB(); const sk = await ip.$$eval('.sheet [data-hb="sleep"] [data-act="hb"][data-k]', (x) => x.map((e) => e.dataset.k)); const alt = sk.find((k) => k !== '8' && /^\d+$/.test(k)); assert(alt, 'خيارات النوم ' + sk);
    const sleepTo = async (k) => { await HBC('.sheet [data-hb="sleep"] [data-k="' + k + '"]'); await ip.waitForFunction((k) => { const L = window.HissatiApp.state().log; return L[Object.keys(L).sort().pop()].h.sleep === +k; }, k, { timeout: 5000 });
      await ip.waitForFunction(() => !document.querySelector('.sheet [data-hb="sleep"]'), null, { timeout: 2000 }).catch(() => { }); if (await ip.locator('#cel').count()) { await ip.click('#cel'); await ip.waitForSelector('#cel', { state: 'detached' }); } };      // تسجيل النوم يغلق الورقة بعد لحظة
    await sleepTo(alt); await sleepTo('8'); await HB(); assert(await ip.isVisible('.sheet [data-hb="sleep"] [data-k="8"].on'), 'نوم 8 س مسجّل');      /* Day 02: نقرتان حقيقيتان تعيدان رسم الورقة (8 مرتين صارت تمسح القيمة منذ 1.74) */
    assert((await ip.textContent('[data-hb="sugar"] .hbs')).includes('2'), 'سلسلة يومين');
    await WD.closeSheet(ip); await ip.waitForSelector('.sheet', { state: 'detached' }); await ip.click('[data-act="tab"][data-v="me"]'); await ip.click('[data-act="sub"][data-v="progress"]'); assert((await ip.textContent('.hgrid')).includes('المشي اليومي'));
    await ip.waitForTimeout(2800); await ip.evaluate(() => window.HissatiApp.flush()); await hxCheck(); await d.evaluate(() => DPApp.A.tab('hx')).catch(() => { });
    const tx = await d.textContent('.hxday'); assert(tx.includes('✓🚶 9000 خطوة') && tx.includes('✓😴 8 س نوم') && tx.includes('✗☕ 4 كوب قهوة') && tx.includes('✓📿 أذكار الصباح'), tx.slice(0, 400));
    ok('العادات: مكتبة من 10 عادات صحية تُضاف لـ«اليوم» بتصميم لكل عادة (قارورة الماء، عدّاد الخطوات، سماء النوم، صحن الخضار، شعلة السلسلة، بطارية النشاط، جلسة تنفّس، أكواب القهوة)، والإنجاز والسلسلة والأسبوع، وتصل الأخصائي في المتابعة اليومية');
    {     // مكتبة العصر: 10 عادات جديدة لكل منها تصميم وإنجاز واحتفال ويصل التقدّم للأخصائي
      await HB(); await ip.click('.sheet [data-act="habits"]'); await ip.waitForSelector('.hlib');
      const NEW = ['adhkarPm', 'social', 'sunset', 'gratitude', 'sunlight', 'breaks', 'reading', 'meds', 'stretch', 'postwalk']; for (const id of NEW) await ip.click('[data-act="htoggle"][data-v="' + id + '"]');
      await ip.click('.sheet [data-act="close"]'); await HB(); assert.strictEqual(await ip.locator('.sheet .hb').count(), 20, '20 عادة (والماء في بطاقته)');
      const cel2 = async (t) => { await ip.waitForSelector('#cel h2:has-text("' + t + '")', { timeout: 3000 }); await ip.click('#cel'); await ip.waitForSelector('#cel', { state: 'detached' }); };
      await HBC('[data-hb="social"] [data-k="1"]'); await cel2('يوم بلا تشتّت'); await HBC('[data-hb="sunset"] [data-k="1"]'); await cel2('مساء هادئ'); await HBC('[data-hb="meds"] [data-k="1"]'); await cel2('التزام ممتاز');
      for (let i = 0; i < 3; i++) await HBC('[data-hb="gratitude"] .petal >> nth=' + i); await cel2('قلب ممتنّ');
      await HBC('[data-hb="sunlight"] [data-k="15"]'); await cel2('صباح مُشرق'); await HBC('[data-hb="reading"] [data-k="10"]'); await cel2('ختمتَ يومك بهدوء'); await HBC('[data-hb="stretch"] [data-k="5"]'); await cel2('جسم مرن');
      for (let i = 0; i < 5; i++) await HBC('[data-hb="breaks"] .dt >> nth=' + i); await cel2('جسم نشيط'); await HBC('[data-hb="postwalk"] .wk >> nth=0'); await cel2('خطوات بعد الأكل');
      await HBC('[data-hb="adhkarPm"] [data-act="adhkar"]'); await ip.waitForSelector('.khcount .sebha'); assert((await ip.textContent('.scr')).includes('الذكر 1 من 20'));
      for (let g = 0; g < 500 && await ip.locator('.khcount').count(); g++) { await ip.click('.khcount', { force: true }).catch(() => { }); if (await ip.locator('#cel').count()) break; if (await ip.locator('.khcount.done').count()) await ip.waitForSelector('.khcount:not(.done)', { timeout: 1500 }).catch(() => { }); }
      await cel2('اكتملت أذكار المساء'); await HB(); assert.strictEqual(await ip.locator('.sheet .hb.done').count() >= 10, true);
      const hv = await ip.evaluate(() => { const L = window.HissatiApp.state().log, k = Object.keys(L).sort().pop(); return L[k].h; }); assert.strictEqual(hv.social, 1); assert.strictEqual(hv.gratitude, 3); assert.strictEqual(hv.sunlight, 15); assert.strictEqual(hv.breaks, 5); assert.strictEqual(hv.meds, 1); assert.strictEqual(hv.adhkarPm.c.reduce((a, x) => a + x, 0), 259);
      ok('مكتبة العصر: 10 عادات جديدة (أذكار المساء بقلب بنفسجي من 20 ذكراً، سوشيال، شاشات قبل النوم، امتنان، شمس، حركة كل ساعة، قراءة، دواء، تمدّد، مشي بعد الوجبة) لكل منها تصميم وإنجاز واحتفال');
    }

    {     // أول إنجاز: بطاقة «اشرب أول كوب» تحلّ محلّ بطاقة التثبيت والإشعارات حتى يُنجَز، ثم احتفال وسلسلة اليوم الأول
      /* Day 02: منذ 2.50 «اشرب أول كوب» بند في «ينتظرك» بالرئيسية، والتثبيت والإشعارات لا تظهر فيه حتى يُنجَز */
      await WD.closeSheet(ip); await ip.waitForSelector('.sheet', { state: 'detached' }); await ip.evaluate(() => { const S = window.HissatiApp.state(); S.fw = 'pending'; }); await ip.click('[data-act="tab"][data-v="plan"]'); await WD.home(ip);
      if (await ip.locator('.hmwait [data-act="waitOpen"][data-v="fw"]').count()) await ip.click('.hmwait [data-act="waitOpen"][data-v="fw"]'); else await WD.waitAll(ip); await ip.waitForSelector('.sheet .firstwin');
      assert.strictEqual(await ip.locator('.inst, .notifc').count(), 0, 'لا تثبيت ولا إشعارات قبل أول إنجاز'); { await WD.closeSheet(ip); await WD.waitAll(ip).catch(() => { }); assert.strictEqual(await ip.locator('.inst, .notifc, .sheet [data-v="inst"]').count(), 0, 'ولا في كل «ينتظرك»'); await WD.closeSheet(ip); await ip.click('.hmwait [data-act="waitOpen"][data-v="fw"]').catch(async () => { await WD.waitAll(ip); }); await ip.waitForSelector('.sheet .firstwin'); } const w0 = await ip.evaluate(() => { const L = window.HissatiApp.state().log, k = Object.keys(L).sort().pop(); return L[k].water || 0; });
      await ip.click('.sheet .firstwin [data-act="firstWin"]'); await ip.waitForSelector('#cel h2:has-text("بدأت سلسلتك")'); await ip.click('#cel'); await ip.waitForSelector('.sheet .firstwin', { state: 'detached' }); if (await ip.locator('.sheet').count()) await WD.closeSheet(ip).catch(() => { }); await WD.home(ip); assert.strictEqual(await ip.locator('.firstwin, .hmwait [data-v="fw"]').count(), 0);
      const st = await ip.evaluate(() => { const S = window.HissatiApp.state(), L = S.log, k = Object.keys(L).sort().pop(); return [S.fw, L[k].water]; }); assert.strictEqual(st[0], 'done'); assert(st[1] >= Math.max(1, w0));
      ok('أول إنجاز بعد التسجيل: «اشرب أول كوب ماء» يحلّ محلّ بطاقتي التثبيت والإشعارات، ثم احتفال «بدأت سلسلتك: يوم 1» ويُسجَّل الكوب');
    }  }
  // ---- التحديات: قوالب 4 أسابيع في الإعدادات ← تعديل وإرسال للعميل ← بطاقة التحدي في «اليوم» ← إتمام الأسبوع ← شهادة تقدير (صورة وPDF) في «إنجازاتي» ← يصل الإنجاز للأخصائي
  {
    await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="chal"]'); await d.waitForSelector('.chwk >> nth=3'); assert.strictEqual(await d.locator('.chwk').count(), 4);
    await d.fill('[data-chf="tpl.0|title"]', 'انطلاقة قوية'); await d.click('[data-a="chTplSave"]'); assert.strictEqual(await d.evaluate(() => DPApp.S.settings.chal.weeks[0].title), 'انطلاقة قوية');
    await d.evaluate(() => DPApp.A.pick(DPApp.S.clients.find((x) => x.name === 'سارة أحمد').code)); await d.evaluate(() => DPApp.A.tab('chal')); await d.click('[data-a="chNew"][data-v="prog"]');      // Day 02: التحديات صارت تبويباً في ملف العميل
    assert.strictEqual(await d.inputValue('[data-chf="ed.0|title"]'), 'انطلاقة قوية'); assert.strictEqual(await d.locator('.chcard .chwk').count(), 4);
    while (await d.locator('[data-a="chGoalDel"][data-v^="ed.0|"]').count() > 1) await d.click('[data-a="chGoalDel"][data-v="ed.0|1"]');
    await d.selectOption('[data-chf="ed.0|h|0"]', 'steps'); await d.fill('[data-chf="ed.0|v|0"]', '٨٠٠٠'); await d.fill('[data-chf="ed.0|d|0"]', '1');
    await d.click('[data-a="chSend"]'); await d.waitForSelector('.toast:has-text("وصل التحدي")'); assert(await d.isVisible('.chrow.cur'));
    await ip.evaluate(() => window.HissatiApp.poll()); await ip.click('[data-act="tab"][data-v="today"]').catch(() => { });
    await ip.waitForSelector('#cel.cel-ach', { timeout: 8000 }); assert((await ip.textContent('#cel')).includes('أتممت تحدي الأسبوع 1'));
    await ip.click('#celcert'); await ip.waitForFunction(() => { const i = document.querySelector('.certbig'); return i && i.src.startsWith('data:image/jpeg') && i.naturalWidth === 1600; }, null, { timeout: 15000 }); await shot(ip, 'c18_cert');
    if (process.env.SHOTS) { const u = await ip.getAttribute('.certbig', 'src'); fs.writeFileSync(path.join(process.env.SHOTS, 'cert.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
    const [dj] = await Promise.all([ip.waitForEvent('download'), ip.click('[data-act="certdl"][data-v="png"]')]); assert(/^Zenha-Certificate-Week1-\d{4}-\d{2}-\d{2}\.jpg$/.test(dj.suggestedFilename()), dj.suggestedFilename());
    const [dp] = await Promise.all([ip.waitForEvent('download'), ip.click('[data-act="certdl"][data-v="pdf"]')]); const pf = TMP + '/cert.pdf'; await dp.saveAs(pf); const pdf = fs.readFileSync(pf);
    assert(pdf.slice(0, 8).toString() === '%PDF-1.4' && pdf.length > 50000 && pdf.toString('latin1').includes('/DCTDecode'));
    const pages = +require('child_process').execSync(`pdfinfo "${pf}" | grep Pages | awk '{print $2}'`).toString(); assert.strictEqual(pages, 1, 'PDF صالح بصفحة واحدة');
    await ip.click('.sheet [data-act="close"]'); await WD.home(ip); if (await ip.locator('.hmwait [data-act="waitOpen"][data-v="chal"]').count()) await ip.click('.hmwait [data-act="waitOpen"][data-v="chal"]'); else await WD.waitAll(ip); await ip.waitForSelector('.sheet .chal'); assert((await ip.textContent('.sheet .chal')).includes('أنجزته'));      /* Day 02: بطاقة التحدي في «ينتظرك» منذ 2.50 */ await shot(ip, 'c19_chal');
    await WD.closeSheet(ip); await ip.waitForSelector('.sheet', { state: 'detached' }); await ip.click('[data-act="tab"][data-v="me"]'); await ip.click('[data-act="sub"][data-v="progress"]'); await ip.click('[data-act="achs"]'); await ip.waitForSelector('.cthumb img[src^="data:image"]'); assert((await ip.textContent('.astats')).includes('شهادة'));
    await ip.click('.sheet [data-act="close"]'); await ip.evaluate(() => window.HissatiApp.flush()); await d.evaluate(() => DPApp.A.tab('hx')); await hxCheck(); await d.evaluate(() => DPApp.A.tab('chal')); await d.waitForSelector('.chrow.done'); assert((await d.textContent('.chcard')).includes('🏅 1 شهادة'));
    ok('التحديات: 4 قوالب جاهزة يعدّلها الأخصائي ويعدّل لكل عميل قبل الإرسال (أرقام عربية)، بطاقة تحدي الأسبوع في «اليوم» بالأيام والنقاط، إتمامه يولّد شهادة تقدير باسم العميل وشعار الأخصائي واسمه تُنزَّل صورة وPDF، وتظهر في «إنجازاتي»، ويصل الإنجاز للأخصائي');
    {     // مكتبة 10 تحديات في «حصة»: تُختار ثم تُعدَّل كأي تحدٍّ
      await d.click('[data-a="chLib"]'); await d.waitForSelector('.chlib .chlib-i >> nth=9'); assert.strictEqual(await d.locator('.chlib .chlib-i').count(), 10);
      await d.click('[data-a="chNew"][data-v="lib:adhkar7"]'); await d.waitForSelector('.chcard [data-chf="ed.0|title"]'); assert.strictEqual(await d.locator('.chcard .chwk').count(), 1); assert.strictEqual(await d.inputValue('[data-chf="ed.0|title"]'), 'أسبوع الأذكار');
      assert.deepStrictEqual(await d.$$eval('.chcard select[data-chf^="ed.0|h|"]', (els) => els.map((e) => e.value)), ['adhkar', 'adhkarPm']); assert.deepStrictEqual(await d.$$eval('.chcard input[data-chf^="ed.0|d|"]', (els) => els.map((e) => e.value)), ['7', '7']);
      await d.click('[data-a="chCancelEd"]'); await d.click('[data-a="chLib"]'); await d.click('[data-a="chNew"][data-v="lib:nosugar30"]'); await d.waitForSelector('.chcard .chwk >> nth=3'); assert.strictEqual(await d.locator('.chcard .chwk').count(), 4); await d.click('[data-a="chCancelEd"]');
      ok('مكتبة التحديات: 10 تحديات جاهزة (سوشيال ميديا، أذكار 7 أيام، نوم، ضوء الصباح، امتنان، 30 يوماً بلا سكر، مشي بعد الوجبات، قراءة، دواء، تمدّد) تُختار من ملف العميل وتُعدَّل قبل الإرسال');
    }
  }
  {     // الثيمات: «الحالي» الافتراضي + «وردة» + «نبض» — مختار الثيم في «تقدّمي»، يُحفظ على الجهاز، ويُطبَّق قبل أول رسم (حتى على شاشة القفل)
    await goMe(ip); await ip.waitForSelector('.hx-themes'); assert.strictEqual(await ip.locator('.hx-th').count(), 5);
    assert.strictEqual(await ip.getAttribute('.hx-th[data-v="classic"]', 'aria-checked'), 'true'); assert.strictEqual(await ip.evaluate(() => document.documentElement.getAttribute('data-theme')), null);
    const bgOf = () => ip.evaluate(() => getComputedStyle(document.body).backgroundColor), classicBg = await bgOf();
    for (const [t, meta, light] of [['rose', '#FAF6F2', true], ['pulse', '#0A0C0F', false], ['sadu', '#0E3433', false]]) {
      await ip.click('.hx-th[data-v="' + t + '"]'); await ip.waitForFunction((x) => document.documentElement.getAttribute('data-theme') === x, t); await ip.waitForTimeout(700);
      assert.strictEqual(await ip.getAttribute('.hx-th[data-v="' + t + '"]', 'aria-checked'), 'true'); assert.strictEqual(await ip.getAttribute('meta[name="theme-color"]', 'content'), meta); assert.strictEqual(await ip.evaluate(() => localStorage.getItem('hissati_theme')), t);
      const bg = await bgOf(); assert.notStrictEqual(bg, classicBg); const rgb = bg.match(/\d+/g).map(Number); assert.strictEqual(rgb[0] + rgb[1] + rgb[2] > 600, light, 'خلفية ' + t + ' ' + bg);
      const lk = () => ip.evaluate(() => ['link[rel=manifest]', 'link[rel=apple-touch-icon]', 'link[rel=icon]'].map((q) => document.querySelector(q).getAttribute('href')));
      /* Day 02: «سدو» (1.51) بلا أيقونات خاصة في التطبيق والمحطة — فجوة حقيقية تُسجَّل ويفشل الاختبار بها في النهاية، ونكمل باقي الفحوص */
      try { assert.deepStrictEqual(await lk(), ['/manifest.webmanifest?t=' + t, '/apple-180-' + t + '.png', '/icon-192-' + t + '.png'], 'أيقونة التطبيق وبيانه يتبعان الثيم');
      const mf = await (await realFetch(RELAY + '/manifest.webmanifest?t=' + t)).json(); assert.strictEqual(mf.id, '/'); assert.strictEqual(mf.theme_color, meta); assert(mf.icons.every((x) => x.src.includes('-' + t + '.png')), JSON.stringify(mf.icons));
      const png = async (u) => Buffer.from(await (await realFetch(RELAY + u)).arrayBuffer()); const a = await png('/icon-512-' + t + '.png'), c0 = await png('/icon-512.png'); assert(a.slice(1, 4).toString() === 'PNG' && a.length > 5000 && !a.equals(c0), 'أيقونة ' + t + ' مختلفة عن الحالية'); assert.strictEqual((await realFetch(RELAY + '/apple-180-' + t + '.png')).status, 200);
      } catch (e) { GAPS.push('ثيم ' + t + ' (أيقونات/بيان): ' + String(e.message).split('\n')[0].slice(0, 160)); }
      await ip.reload(); try { assert.strictEqual(await ip.evaluate(() => document.documentElement.getAttribute('data-theme')), t, 'الثيم يُطبَّق قبل الرسم'); assert.deepStrictEqual(await lk(), ['/manifest.webmanifest?t=' + t, '/apple-180-' + t + '.png?v=z1', '/icon-192-' + t + '.png?v=z1'], 'وروابط الأيقونة قبل الرسم أيضاً'); } catch (e) { GAPS.push('ثيم ' + t + ' (قبل أول رسم، template.html يعرف rose|pulse فقط): ' + String(e.message).split('\n')[0].slice(0, 120)); } await ip.waitForSelector('.pad');
      { const lb = await ip.evaluate(() => getComputedStyle(document.body).backgroundColor); if (lb !== bg) GAPS.push('ثيم ' + t + ': خلفية شاشة القفل ' + lb + ' بدل ' + bg); }
      for (const k of '5678') await ip.click('.pad [data-v="' + k + '"]'); await ip.waitForSelector('.tabbar'); await goMe(ip); await ip.waitForSelector('.hx-themes');
    }
    await ip.click('.hx-th[data-v="classic"]'); await ip.waitForFunction(() => !document.documentElement.hasAttribute('data-theme')); await ip.waitForTimeout(700); assert.strictEqual(await bgOf(), classicBg); assert.strictEqual(await ip.evaluate(() => localStorage.getItem('hissati_theme')), 'classic'); assert.deepStrictEqual(await ip.evaluate(() => ['link[rel=manifest]', 'link[rel=apple-touch-icon]', 'link[rel=icon]'].map((q) => document.querySelector(q).getAttribute('href'))), ['/manifest.webmanifest', '/apple-180.png', '/icon-192.png']);
    ok('الثيمات (وأيقونة التطبيق لكل ثيم: بيان وألوان وصور PNG وروابط الصفحة تتبع الثيم): «الحالي» افتراضي، و«وردة» و«نبض» من «تقدّمي» (معاينة حية) يغيّران الخلفية ولون شريط المتصفح ويُحفظان ويُطبَّقان قبل الرسم حتى على شاشة القفل، والرجوع للحالي يعيد كل شيء');
  }
  {     // المنبّه: التذكير يظهر على الشاشة بتصميم الثيم مع «تم» و«غفوة»، ولمس الإشعار يعرضه بعد الفتح
    await WD.home(ip);      // Day 02: الرئيسية الجديدة (.hmhd) بدل بطاقات العادات
    const bgs = {}; for (const th of ['classic', 'rose', 'pulse', 'firoz']) {
      await ip.evaluate((t) => HxTheme.set(t), th); await ip.waitForTimeout(700); await ip.evaluate(() => window.HissatiApp.alarm([{ t: 'water', m: 9 * 60 + 5 }])); await ip.waitForSelector('#alm .alm-card'); assert((await ip.textContent('#alm h1')).includes('وقت كوب ماء')); assert.strictEqual((await ip.textContent('#alm .alm-time')).trim(), '09:05'); assert.strictEqual(await ip.getAttribute('#alm', 'role'), 'alertdialog');
      bgs[th] = await ip.evaluate(() => getComputedStyle(document.querySelector('#alm .alm-card')).backgroundColor + '|' + getComputedStyle(document.querySelector('#alm')).backgroundImage.slice(0, 60)); await shot(ip, th + '_alarm'); await ip.click('[data-alm="close"]'); await ip.waitForSelector('#alm', { state: 'detached' });
    }
    assert.strictEqual(new Set(Object.values(bgs)).size, 4, 'لكل ثيم منبّه بتصميمه: ' + JSON.stringify(bgs)); await ip.evaluate(() => HxTheme.set('classic')); await ip.waitForTimeout(600);
    const w0 = await ip.evaluate(() => { const L = window.HissatiApp.state().log, k = Object.keys(L).sort().pop(); return L[k].water || 0; });
    await ip.evaluate(() => window.HissatiApp.alarm([{ t: 'water', m: 600 }])); await ip.click('[data-alm="done"]'); await ip.waitForSelector('#alm', { state: 'detached' }); assert.strictEqual(await ip.evaluate(() => { const L = window.HissatiApp.state().log, k = Object.keys(L).sort().pop(); return L[k].water; }), w0 + 1);
    await ip.evaluate(() => window.HissatiApp.alarm([{ t: 'med', m: 540, label: 'فيتامين د' }, { t: 'adhAm', m: 540 }])); assert((await ip.textContent('#alm h1')).includes('موعد دوائك — فيتامين د')); assert((await ip.textContent('#alm .alm-more')).includes('أذكار الصباح')); await ip.click('[data-alm="done"]'); assert.strictEqual(await ip.evaluate(() => { const L = window.HissatiApp.state().log, k = Object.keys(L).sort().pop(); return L[k].h.meds; }), 1);
    await ip.evaluate(() => window.HissatiApp.alarm([{ t: 'adhPm', m: 1050 }])); await ip.click('[data-alm="done"]'); await ip.waitForSelector('.khcount .sebha'); assert((await ip.textContent('.scr')).includes('أذكار المساء')); await ip.click('[data-act="khAzX"]');
    await ip.evaluate(() => window.HissatiApp.alarm([{ t: 'meal', m: 780, label: 'الغداء' }])); await ip.click('[data-alm="snooze"]'); await ip.waitForSelector('#alm', { state: 'detached' }); await ip.waitForSelector('.toast:has-text("بعد 10 دقائق")');
    const hit = await ip.evaluate(() => { const S = window.HissatiApp.state(), d = new Date(), m = d.getHours() * 60 + d.getMinutes(); S.rem = Object.assign({}, S.rem, { med: true, meds: [{ n: 'اختبار', t: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') }] }); window.HissatiApp.alarmTick(); return !!document.getElementById('alm'); });
    assert.strictEqual(hit, false, 'الأوقات تُقرَّب لربع ساعة فلا يطابق الدقيقة الحالية إلا على حدّ الربع'); await ip.evaluate(() => { const S = window.HissatiApp.state(); S.rem = Object.assign({}, S.rem, { med: false }); });
    await ip.evaluate(async () => { const c = await caches.open('hissati-rem'); await c.put('/alarm', new Response(JSON.stringify({ items: [{ t: 'adhAm', m: 360 }], at: Date.now() }), { headers: { 'content-type': 'application/json' } })); }); await ip.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
    await ip.waitForSelector('#alm h1:has-text("أذكار الصباح")', { timeout: 4000 }); assert.strictEqual(await ip.evaluate(async () => !(await (await caches.open('hissati-rem')).match('/alarm'))), true, 'البنود تُحذف بعد العرض'); await ip.click('[data-alm="close"]');
    ok('المنبّه: يظهر كامل الشاشة بتصميم كل ثيم (الحالي/وردة/نبض) بالوقت والأيقونة، «تم» ينفّذ الفعل (كوب ماء، عادة الدواء، فتح الأذكار)، «غفوة 10 دقائق» تؤجّله، وبنود إشعار مُلمَس تُعرض بعد فتح التطبيق');
  }
  if (process.env.SHOTS) {      // جولة لقطات لكل شاشات «زنها» بالثيمات (للتصميم فقط؛ لا شروط). SHOT_THEMES=rose,pulse لتحديد الثيمات
    const tour = async (th, sel, name) => { try { await ip.click(sel, { timeout: 3000, force: true }); await ip.waitForTimeout(650); await shot(ip, th + '_' + name); } catch (e) { } };
    const close = async () => { await ip.click('[data-act="khAzX"]', { timeout: 600 }).catch(() => { }); await ip.click('.sheet [data-act="close"]', { timeout: 800 }).catch(() => { }); await ip.click('#cel', { timeout: 400 }).catch(() => { }); await ip.waitForTimeout(450); };
    for (const TH of (process.env.SHOT_THEMES || 'classic,rose,pulse').split(',')) {
      await ip.evaluate((t) => { HxTheme.set(t); }, TH); await ip.waitForTimeout(800); await close();
      for (const [v, nm] of [['today', 't1_today'], ['plan', 't2_plan'], ['prefs', 't3_prefs'], ['feed', 't4_feed'], ['progress', 't5_progress']]) await tour(TH, '[data-act="tab"][data-v="' + v + '"]', nm);
      await ip.click('[data-act="tab"][data-v="today"]').catch(() => { }); await ip.waitForTimeout(400);
      await tour(TH, '[data-act="habits"]', 's1_habits'); await close(); await tour(TH, '[data-act="adhkar"]', 's2_adhkar'); await close(); await tour(TH, '[data-act="chat"]', 's5_chat'); await ip.click('[data-act="chatClose"]', { timeout: 1500 }).catch(() => { });
      await ip.click('[data-act="tab"][data-v="plan"]').catch(() => { }); await tour(TH, '[data-act="swap"]', 's8_swap'); await close();
      await ip.click('[data-act="tab"][data-v="me"]'); await ip.click('[data-act="sub"][data-v="progress"]').catch(() => { }); await tour(TH, '[data-act="achs"]', 's9_achievements'); await close(); await ip.evaluate(() => { window.HissatiApp.celebrateTest && window.HissatiApp.celebrateTest('water'); }).catch(() => { }); await ip.waitForTimeout(900); await shot(ip, TH + '_s10_celebrate'); await close();
    }
  }
  if (process.env.DEMO_OUT) {      // حالة حساب تجريبي للعرض (Artifact): من حساب الاختبار بعد تنظيف الهوية والمفاتيح والصور
    const st = await ip.evaluate(() => JSON.parse(JSON.stringify(window.HissatiApp.state())));
    Object.assign(st, { ident: null, tok: '', fp: '', did: '', cid: 'demo', dEnc: null, outbox: [], photos: [], chLogo: {}, dname: 'د. أخصائي التغذية', fw: 'done', remSig: '', habits: ['water', 'adhkar', 'adhkarPm', 'sunlight', 'gratitude', 'social'], rem: { water: true, meals: true, adhAm: true, adhPm: true } });
    st.msgs = (st.msgs || []).slice(-6); st.cat = Object.assign({}, st.cat, { form: undefined, clinic: 'عيادة التغذية' });
    const posts = [{ id: 3, at: Date.now() - 36e5, author: 'د. أخصائي التغذية', mine: true, kind: 'tip', title: 'اشرب الماء قبل الوجبة', body: 'كوب ماء قبل الأكل بنصف ساعة يساعدك على الشعور بالشبع. جرّبه اليوم!', likes: 4, comments: 1 }, { id: 2, at: Date.now() - 9e7, author: 'د. أخصائي التغذية', mine: true, title: 'الإفطار المتوازن', body: 'بيض أو جبن مع خبز بُر وخضار: طاقة تدوم وشبع يمتد للغداء.', likes: 7, comments: 0 }];
    fs.writeFileSync(DEMO_FILE, JSON.stringify({ state: st, posts }));
  }
  await ictx.close(); await jctx.close();
  site.close(); globalThis.fetch = realFetch;
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  await b.close(); srv.close(); if (GAPS.length) { console.log('\n✘ نجح ' + n + ' فحصاً لكن بقيت فجوات في التطبيق:\n - ' + GAPS.join('\n - ')); process.exit(1); }
  console.log('\nنجح', n, 'اختبارات «حصة ↔ زنها» من طرف إلى طرف');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 600)); process.exit(1); });
