// 2.88 «يعبّئها العميل باستبيان زنها»: الزر يربط الجهاز تلقائياً (ويعرض الخطأ بوضوح مع «أعد المحاولة»)، ثم يعرض أسئلة الاستبيان التي ستصل العميل
// فيحذف الأخصائي ويُرجع ويضيف لهذه الدعوة وحدها (أسئلة السلامة ثابتة)، ثم «اعتمد» و«توليد الرابط»، والدعوة المرسلة تحمل الاستبيان المعدّل.
const { fileUrl, TMP } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), login = require('./auth_helper'), d1 = require('./d1_shim.js');
const HForms = require('../src/forms.js');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const wf = path.join(TMP, 'relay_worker_invq.mjs'); fs.copyFileSync(path.resolve(__dirname, '../worker/relay/dist/worker.js'), wf);
  const W = await import(fileUrl(wf)), env = { DB: d1(), REG_KEY: 'k' };
  const srv = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await W.default.fetch(new Request('http://127.0.0.1:' + srv.address().port + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body }), env);
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const RELAY = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch(), d = await (await b.newContext({ viewport: { width: 1366, height: 950 }, reducedMotion: 'reduce' })).newPage();
  d.on('pageerror', (e) => errs.push(String(e))); d.on('dialog', (x) => x.accept());
  let sent = null; d.on('request', (q) => { if (q.method() === 'POST' && /\/v1\/invites$/.test(q.url())) { try { sent = JSON.parse(q.postData()); } catch (e) { } } });
  await d.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(d);
  env.ADMIN_PUB = JSON.stringify(await d.evaluate(() => window.HAD_PUB));
  await d.waitForFunction(() => DPApp.HXA.st().loaded === true);
  // ١ محطة لا ترد: خطأ واضح بدل لا شيء
  await d.evaluate(() => { DPApp.S.settings.hx = { relay: 'http://127.0.0.1:1' }; });
  await d.click('aside [data-a="genTab"]'); await d.waitForSelector('.genpage'); await d.click('.genpage [data-a="genNewAsk"]'); await d.waitForSelector('.gennew');
  assert.strictEqual(await d.getAttribute('.gennew [data-a="genSurvey"]', 'aria-disabled'), null, 'الزر مفعّل حين توجد محطة في الإعدادات');
  await d.click('.gennew .gkind[data-a="genSurvey"]'); await d.waitForSelector('.gennew .warn[role="alert"]', { timeout: 15000 });
  assert(/تعذّر ربط جهازك/.test(await d.textContent('.gennew .warn'))); assert(await d.$('.gennew .warn [data-a="genSurvey"]')); assert(await d.$('.gennew .warn [data-a="fdSetup"]'));
  ok('محطة لا ترد: يظهر «تعذّر ربط جهازك بمحطة زنها» مع «أعد المحاولة» و«افتح إعدادات الربط» بدل ألا يحدث شيء');
  // ٢ المحطة الصحيحة: «أعد المحاولة» يربط تلقائياً ويفتح الأسئلة
  await d.evaluate((r) => { DPApp.S.settings.hx = { relay: r }; }, RELAY);
  await d.click('.gennew .warn [data-a="genSurvey"]'); await d.waitForSelector('.gennew .hxq', { timeout: 15000 });
  assert(await d.evaluate(() => DPApp.HXA.on())); assert.strictEqual(await d.locator('.gennew .warn').count(), 0);
  assert.strictEqual(await d.locator('.gennew #hxi_l').count(), 0, 'بيانات الدعوة بعد اعتماد الأسئلة');
  const cnt = () => d.evaluate(() => +document.querySelector('.hxq [data-a="hxQOk"] .num').textContent);
  const c0 = await cnt(); assert(c0 > 10, 'عدد الأسئلة ' + c0);
  ok('«أعد المحاولة» يربط الجهاز تلقائياً ثم يعرض أسئلة الاستبيان (' + c0 + ' سؤالاً) قبل أي رابط');
  // ٣ أسئلة السلامة ثابتة، والحذف والإرجاع
  const locks = await d.locator('.hxq .hxqlock').count(); assert(locks === 6, 'أقفال ' + locks);
  assert(await d.evaluate(() => { const s = DPApp.HXA.st().q.spec; return s.steps.every((st, si) => st.q.every((q, qi) => !q.lock || !document.querySelector('.hxq [data-a="hxQDel"][data-v="' + si + ',' + qi + '"]'))); }));
  const wv = await d.evaluate(() => { const s = DPApp.HXA.st().q.spec; for (let i = 0; i < s.steps.length; i++) { const j = s.steps[i].q.findIndex((q) => q.id === 'x_water'); if (j >= 0) return i + ',' + j; } });
  await d.evaluate((v) => { document.querySelector('.hxq [data-a="hxQDel"][data-v="' + v + '"]').closest('details').open = true; }, wv);
  await d.click('.hxq [data-a="hxQDel"][data-v="' + wv + '"]'); assert.strictEqual(await cnt(), c0 - 1);
  assert(await d.$('.hxq .hxqq.off [data-v="' + wv + '"]')); await d.click('.hxq [data-a="hxQDel"][data-v="' + wv + '"]'); assert.strictEqual(await cnt(), c0);
  await d.click('.hxq [data-a="hxQDel"][data-v="' + wv + '"]');
  const sv = await d.evaluate(() => { const s = DPApp.HXA.st().q.spec; for (let i = 0; i < s.steps.length; i++) { const j = s.steps[i].q.findIndex((q) => q.id === 'allg'); if (j >= 0) return i + ',' + j; } });
  let asked = ''; d.removeAllListeners('dialog'); d.once('dialog', (x) => { asked = x.message(); x.dismiss(); }); await d.evaluate((v) => document.querySelector('.hxq [data-a="hxQDel"][data-v="' + v + '"]').click(), sv); await d.waitForTimeout(150);
  assert(/سؤال سلامة/.test(asked)); assert.strictEqual(await cnt(), c0 - 1, 'الرفض لا يحذف');
  d.once('dialog', (x) => x.accept()); await d.evaluate((v) => document.querySelector('.hxq [data-a="hxQDel"][data-v="' + v + '"]').click(), sv); await d.waitForFunction((n) => +document.querySelector('.hxq [data-a="hxQOk"] .num').textContent === n, c0 - 2);
  await d.evaluate((v) => document.querySelector('.hxq [data-a="hxQDel"][data-v="' + v + '"]').click(), sv); assert.strictEqual(await cnt(), c0 - 1); d.on('dialog', (x) => x.accept());
  ok('أسئلة السلامة تُحذف بعد تأكيد («سؤال سلامة…»، والرفض لا يحذف)، والبيانات الأساسية الست 🔒 بلا زر حذف، و«✕ حذف» يشطب السؤال وينقص العدد و«↺ إرجاع» يعيده');
  // ٤ إضافة سؤال
  await d.click('.hxq [data-a="hxQAdd"]'); await d.waitForSelector('.toast:has-text("اكتب نص السؤال")');
  await d.fill('#hxq_l', 'ما أصعب وجبة عليك؟'); await d.selectOption('#hxq_t', 'one'); await d.fill('#hxq_o', 'الفطور'); await d.click('.hxq [data-a="hxQAdd"]'); await d.waitForSelector('.toast:has-text("خيارين")');
  await d.fill('#hxq_o', 'الفطور، الغداء، العشاء'); await d.click('.hxq [data-a="hxQAdd"]'); await d.waitForSelector('.hxq .hxqq:has-text("ما أصعب وجبة عليك؟")');
  assert.strictEqual(await cnt(), c0); assert(/أسئلة إضافية من أخصائيك/.test(await d.textContent('.hxq')));
  ok('«أضف سؤالاً» يتحقق من النص والخيارات، ويضيف السؤال في قسم «أسئلة إضافية من أخصائيك»');
  // ٥ اعتماد ثم توليد الرابط
  await d.click('.hxq [data-a="hxQOk"]'); await d.waitForSelector('.gennew .hxqok'); await d.waitForSelector('.gennew #hxi_l');
  assert.strictEqual((await d.textContent('.gennew [data-a="hxInvMake"]')).trim(), 'توليد الرابط'); assert(await d.$eval('#hxi_s', (s) => s.disabled && s.value === 'tailor'));
  await d.click('.gennew [data-a="hxQEdit"]'); await d.waitForSelector('.gennew .hxq'); assert(await d.$('.hxq .hxqq:has-text("ما أصعب وجبة عليك؟")'), 'التعديل يحتفظ بالإضافة');
  await d.click('.hxq [data-a="hxQOk"]'); await d.fill('#hxi_l', 'سارة أحمد'); await d.fill('#hxi_p', '0501234567');
  await d.click('.gennew [data-a="hxInvMake"]'); await d.waitForSelector('.gennew .hxinv.made .hxlink', { timeout: 15000 });
  assert(/\/#t=/.test(await d.textContent('.gennew .hxinv.made .hxlink'))); assert.strictEqual(await d.evaluate(() => DPApp.HXA.st().q), null);
  ok('«اعتمد الأسئلة» ← ملخص «✓ الأسئلة معتمدة» مع «✎ تعديل الأسئلة» ← «توليد الرابط» يُنشئ رابط الدعوة ويظهر بطاقته (واتساب/نسخ)');
  // ٦ الاستبيان المرسل هو المعدّل، والإعدادات العامة لم تتغير
  assert(sent && sent.cat && sent.cat.form, 'وصل الاستبيان مع الدعوة'); const f = HForms.normalize(sent.cat.form, 'ex'), all = [].concat(...f.steps.map((s) => s.q));
  assert(all.find((q) => q.id === 'x_water').hide, 'المحذوف مخفي'); const cq = all.find((q) => q.label === 'ما أصعب وجبة عليك؟'); assert(cq && cq.type === 'one' && cq.opts.length === 3);
  assert(all.find((q) => q.id === 'safe') && !all.find((q) => q.id === 'safe').hide);
  const glob = await d.evaluate(() => HForms.exSpec((DPApp.S.settings.forms || {}).ex)); assert(![].concat(...glob.steps.map((s) => s.q)).some((q) => q.label === 'ما أصعب وجبة عليك؟' || (q.id === 'x_water' && q.hide)));
  ok('الدعوة المرسلة للمحطة تحمل الاستبيان المعدّل (المحذوف مخفي، السؤال المضاف بخياراته، السلامة كما هي)، و«استبيان زنها» العام لم يتغيّر');
  // ٧ نظام الجرامات
  await d.click('.genpage [data-a="genNewAsk"]'); await d.click('.genpage [data-a="genNewAsk"]'); await d.waitForSelector('.gennew'); await d.click('.gennew .gkind[data-a="genSurvey"]'); await d.waitForSelector('.gennew .hxq');
  await d.selectOption('#hxq_pv', 'g'); await d.waitForFunction(() => DPApp.HXA.st().q && DPApp.HXA.st().q.pv === 'g'); assert(/تدريبك/.test(await d.textContent('.hxq')));
  await d.click('.hxq [data-a="hxQOk"]'); assert(await d.$eval('#hxi_s', (s) => s.value === 'g')); sent = null; await d.fill('#hxi_l', 'كريم'); await d.click('.gennew [data-a="hxInvMake"]'); await d.waitForSelector('.gennew .hxinv.made .hxlink', { timeout: 15000 });
  assert(sent && sent.cat.sys === 'g' && sent.cat.form.sys === 'g');
  ok('نظام الجرامات: تغيير «نظام الخطة» يعرض أسئلة الجرامات (تدريبك) ويرسل دعوة جرامات باستبيانها');
  // ٨ الجوال
  await d.setViewportSize({ width: 390, height: 844 }); await d.click('.genpage [data-a="genNewAsk"]'); await d.click('.genpage [data-a="genNewAsk"]'); await d.click('.gennew .gkind[data-a="genSurvey"]'); await d.waitForSelector('.gennew .hxq');
  assert(await d.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'لا تمرير أفقي');
  if (process.env.SHOT) { fs.mkdirSync(path.dirname(process.env.SHOT), { recursive: true }); await d.evaluate(() => document.querySelectorAll('.hxq details').forEach((x, i) => { x.open = i < 3; })); await (await d.$('.gennew')).screenshot({ path: process.env.SHOT + '_m.png' }); await d.setViewportSize({ width: 1366, height: 950 }); await (await d.$('.gennew')).screenshot({ path: process.env.SHOT + '_d.png' }); }
  ok('الجوال 390: محرر الأسئلة بلا تمرير أفقي');
  assert.deepStrictEqual(errs, []); ok('بلا أخطاء في الصفحة');
  console.log('\n' + n + ' فحوص نجحت'); await b.close(); srv.close();
})().catch((e) => { console.error('✘', e); console.error(errs); process.exit(1); });
