// 2.80 لوحة المالك — «الخطط والأسعار» و«وسائل الدفع» (المرحلة 1): تعديل سعر بيتحفظ مسودة لوحده، النشر بتأكيد فيه الفروق، الإظهار بتأكيد،
// وسيلة يدوية مابتشتغلش من غير بياناتها، والبوابة مقفولة من غير سرّها. SHOT=مسار للّقطات (موبايل 390 وكمبيوتر 1440)
const assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), d1 = require('./d1_shim.js'), { fileUrl, TMP } = require('./_tmp.js');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const dir = path.join(TMP, 'bill_console'); fs.mkdirSync(dir, { recursive: true }); for (const f of ['index.mjs', 'billing.mjs']) fs.copyFileSync(path.resolve(__dirname, '../worker/admin', f), path.join(dir, f));
  const W = await import(fileUrl(path.join(dir, 'index.mjs'))), html = fs.readFileSync(path.resolve(__dirname, '../worker/admin/public/console/index.html'));
  const env = { DB: d1(), OWNER_EMAIL: 'owner@zenha.test' }; W._test.reset(); W._test.setVerifier(() => ({ email: 'owner@zenha.test' }));
  const srv = http.createServer(async (q, r) => {
    if (!q.url.startsWith('/api/')) { if (/sw\.js|manifest/.test(q.url)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(html); }
    const ch = []; for await (const c of q) ch.push(c); const res = await W.default.fetch(new Request('http://127.0.0.1' + q.url, { method: q.method, headers: q.headers, body: ['GET', 'HEAD', 'DELETE'].includes(q.method) ? undefined : Buffer.concat(ch) }), env);
    const h = {}; res.headers.forEach((v, k) => { h[k] = v; }); r.writeHead(res.status, h); r.end(Buffer.from(await res.arrayBuffer()));
  });
  await new Promise((x) => srv.listen(0, '127.0.0.1', x)); const U = 'http://127.0.0.1:' + srv.address().port + '/console/';
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto(U + '#/plans'); await p.waitForSelector('.ptbl');
  assert(/منشور النسخة/.test(await p.textContent('.bbar'))); assert(await p.isDisabled('[data-b="pub"]')); assert(!(await p.isChecked('[data-b="vis"]')));
  assert.strictEqual(await p.inputValue('[data-pr="pro:1"]'), '799'); assert.strictEqual(await p.inputValue('[data-pr="pro:12"]'), '7990'); assert(/≈ 666\/شهر · وفّر 17٪/.test(await p.textContent('.ptbl')));
  if (SHOT) await p.screenshot({ path: SHOT + '/c_plans_1440.png', fullPage: false });
  ok('«الخطط والأسعار»: منشور النسخة 1، مخفي، الأسعار من الملف (احترافي 799 / 7,990 ≈ 666 في الشهر · وفّر 17٪)، و«انشر» مقفول من غير تعديل');
  await p.fill('[data-pr="pro:1"]', '849'); await p.waitForFunction(() => /مسودة فيها \d+ تعديل/.test(document.querySelector('.bbar').textContent), null, { timeout: 5000 });
  assert(await p.isEnabled('[data-b="pub"]')); assert(/849/.test(await p.textContent('.bdiff')));
  await p.fill('[data-pr="pro:3"]', '3000'); await p.waitForTimeout(1200); assert(/أغلى من المدة الأقصر/.test(await p.textContent('.ptbl')), 'تحذير لو المدة الأطول أغلى في الشهر');
  await p.click('[data-b="calc"]'); await p.waitForTimeout(1200); assert.strictEqual(await p.inputValue('[data-pr="pro:12"]'), '8490');
  ok('تعديل السعر بيتحفظ مسودة لوحده وبيظهر الفرق، وتحذير أصفر لو مدة أطول أغلى، و«احسب المدد من الشهري» بيملا الخانات');
  await p.click('[data-b="pub"]'); await p.waitForFunction(() => /منشور النسخة/.test(document.querySelector('.bbar .bst b').textContent)); assert(/2/.test(await p.textContent('.bbar .bst b')));
  await p.click('.pcard[data-pc="basic"] summary'); await p.fill('[data-pl="basic:clients"]', '30'); await p.waitForTimeout(1200);
  await p.selectOption('[data-pft="basic:zbody"]', 'credit'); await p.waitForTimeout(1200); assert(/مسودة/.test(await p.textContent('.bbar')));
  if (SHOT) await p.screenshot({ path: SHOT + '/c_plans_card_1440.png', fullPage: false });
  await p.click('[data-b="discard"]'); await p.waitForTimeout(500); assert(!/مسودة/.test(await p.textContent('.bbar .bst b')));
  await p.check('[data-b="vis"]', { force: true }); await p.waitForTimeout(500); assert(await p.isChecked('[data-b="vis"]'));
  const au = (await env.DB.prepare("SELECT action FROM audit WHERE action LIKE 'billing.%'").all()).results.map((x) => x.action); for (const a of ['billing.publish', 'billing.draft.discard', 'billing.visible']) assert(au.indexOf(a) >= 0, a);
  ok('النشر بتأكيد بيعمل النسخة 2، كارت الباقة (حدود ومميزات بـ3 حالات) بيعدّل المسودة، والإلغاء والإظهار بتأكيد، وكله في سجل التدقيق');
  await p.click('[data-b="cmp"][data-v="1"]'); await p.waitForSelector('#bcmp li'); assert(/799 ← 849/.test(await p.textContent('#bcmp'))); ok('«قارن» بيعرض الفرق بين نسخة قديمة والمنشورة');
  // وسائل الدفع
  await p.goto(U + '#/pm'); await p.waitForSelector('.pmcard'); assert.strictEqual(await p.locator('.pmcard').count(), 8); assert(/مفيش ولا وسيلة دفع شغالة/.test(await p.textContent('main')));
  assert(await p.isDisabled('[data-pmt="vfcash"]'), 'من غير رقم المحفظة'); assert(await p.isDisabled('[data-pmt="paymob"]')); assert(/المفاتيح مش متظبطة/.test(await p.textContent('[data-pm="paymob"]'))); assert.strictEqual(await p.locator('[data-pm="paymob"] [data-md]').count(), 0, 'مفيش خانة مفتاح');
  await p.fill('[data-pm="vfcash"] [data-md="wallet"]', '0100 000 0000 تجربة'); await p.fill('[data-pm="vfcash"] [data-m="instructions"]', 'حوّل المبلغ واكتب الرقم المرجعي'); await p.click('[data-pms="vfcash"]'); await p.waitForTimeout(500);
  assert(/0100 000 0000 تجربة/.test(await p.textContent('[data-pm="vfcash"] .pmprev'))); assert(await p.isEnabled('[data-pmt="vfcash"]'));
  await p.click('[data-pm="vfcash"] .sw'); await p.waitForTimeout(600); assert(await p.isChecked('[data-pmt="vfcash"]')); assert(!/مفيش ولا وسيلة دفع شغالة لـ: EG/.test(await p.textContent('main')));
  if (SHOT) await p.screenshot({ path: SHOT + '/c_pm_1440.png', fullPage: false });
  ok('«وسائل الدفع»: الـ8 ظاهرين بتحذير «مفيش وسيلة شغالة»، فودافون كاش مابتشتغلش غير بعد رقم المحفظة (معاينة زي الأخصائي)، والبوابة مقفولة ومن غير خانة مفتاح');
  // 3.10 العروض الخاصة: قالب «اليوم الوطني السعودي» ← خصم وتفعيل ← احفظ، ومتسجّل على الخادم
  await p.goto(U + '#/ofr'); await p.waitForSelector('[data-ob="new"]'); assert(/مفيش عروض لسه/.test(await p.textContent('main')));
  await p.click('[data-ob="new"][data-v="sa_nd"]'); await p.waitForSelector('.ofc'); assert.strictEqual(await p.inputValue('.ofc [data-o="name"]'), 'عرض اليوم الوطني');
  assert(await p.isChecked('.ofc [data-oc="SA"]') && !(await p.isChecked('.ofc [data-oc="EG"]'))); assert(/-09-23T/.test(await p.inputValue('.ofc [data-o="from"]')));
  await p.fill('.ofc [data-o="pct"]', '25'); await p.click('.ofc label.sw'); await p.uncheck('.ofc [data-od="1"]'); await p.click('.ofc [data-ob="save"]'); await p.waitForFunction(() => /اتحفظت العروض/.test(document.body.textContent));
  let OF = (await (await W.default.fetch(new Request('http://127.0.0.1/api/billing/offers'), env)).json()).offers; assert.strictEqual(OF.length, 1); assert.deepStrictEqual([OF[0].pct, OF[0].on, OF[0].countries, OF[0].durs, OF[0].plans], [25, true, ['SA'], [3, 6, 12], []]);
  await p.fill('.ofc [data-o="pct"]', '95'); await p.click('.ofc [data-ob="save"]'); await p.waitForFunction(() => /من 1٪ لـ 90٪/.test(document.body.textContent)); assert.strictEqual((await (await W.default.fetch(new Request('http://127.0.0.1/api/billing/offers'), env)).json()).offers[0].pct, 25, 'الغلط مااتحفظش');
  if (SHOT) await p.screenshot({ path: SHOT + '/c_offers_1440.png' });
  await p.click('.ofc [data-ob="del"]'); await p.waitForFunction(() => /اتمسح العرض/.test(document.body.textContent)); assert.strictEqual((await (await W.default.fetch(new Request('http://127.0.0.1/api/billing/offers'), env)).json()).offers.length, 0);
  ok('«العروض الخاصة»: قالب اليوم الوطني (السعودية، 23 سبتمبر)، الخصم والمدد بتتحفظ، 95٪ مرفوضة برسالة، والمسح بتأكيد');
  if (SHOT) { await p.setViewportSize({ width: 390, height: 844 }); await p.goto(U + '#/plans'); await p.waitForSelector('.ptbl'); await p.screenshot({ path: SHOT + '/c_plans_390.png', fullPage: false }); await p.goto(U + '#/ofr'); await p.waitForSelector('[data-ob="new"]'); await p.click('[data-ob="new"][data-v="sa_nd"]'); await p.screenshot({ path: SHOT + '/c_offers_390.png' }); await p.goto(U + '#/pm'); await p.waitForSelector('.pmcard'); await p.screenshot({ path: SHOT + '/c_pm_390.png', fullPage: false });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 392), 'مفيش سكرول أفقي على الموبايل'); }
  assert.deepStrictEqual(errs, []); await b.close(); srv.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
