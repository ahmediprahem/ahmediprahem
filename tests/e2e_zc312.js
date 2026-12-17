// 3.12 المرجع الموسع V3 جوه «زنها كلينك». بيانات اصطناعية فقط (tests/fixtures/zc_mock_clients.json).
// الوضع العادي: البوابة مقفولة ← تبويب «مسودة» بدون محتوى، ولا #cr300mount في الملف الطبي.
// معاينة الاعتماد للاختبار فقط: الصفحة بتتعدل في المتصفح (CR300_REF_OK و reviewed) — الملف المبني نفسه ما بيتغيرش.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), login = require('./auth_helper.js');
const R = path.resolve(__dirname, '..'), SH = process.env.ZC_SHOTS || '', M = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/zc_mock_clients.json'), 'utf8')).clients;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const HTML = fs.readFileSync(R + '/admin.html', 'utf8');
assert(HTML.includes('var CR300_REF_OK = false'), 'البوابة لازم تكون مقفولة في البناء');
const APPROVED = HTML.replace(/var CR300_REF_OK = false/g, 'var CR300_REF_OK = true').replace(/"reviewed": ?false/g, '"reviewed": true');
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) for (const appr of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SH ? 2 : 1 }), p = await ctx.newPage(), out = [];
    p.on('pageerror', (e) => errs.push(tag + ': ' + e)); p.on('dialog', (d) => d.accept());
    p.on('request', (q) => { if (!/^(file|data|blob):/.test(q.url())) out.push(q.url()); });
    await p.route('file://' + R + '/admin.html', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: appr ? APPROVED : HTML }));
    const shot = async (name, full) => { if (SH && appr) await p.screenshot({ path: path.join(SH, tag + '_v3_' + name + '.png'), fullPage: !!full }); };
    await p.goto('file://' + R + '/admin.html'); await login(p, 'demo_admin', 'Demo#Pass2026');
    await p.evaluate((M) => { M.forEach((c) => DPApp.S.clients.push(JSON.parse(JSON.stringify(c)))); }, M);
    const T = appr ? tag + ' (معاينة اعتماد)' : tag;
    if (!appr) {
      await p.evaluate(() => { DPApp.A.clients(); DPApp.A.zcOpen(); }); await p.click('main [data-a="zcTab"][data-v="v3"]');
      const t = await p.textContent('main .zcv3lock'); assert(!/undefined/.test(t) && /60 حالة/.test(t) && /44 تداخل/.test(t) && /مسودة/.test(t));
      assert.strictEqual(await p.locator('main .cr300').count(), 0); ok(T + ': التبويب مقفول كمسودة (60 حالة · 44 تداخل) ومفيش محتوى ظاهر');
      await p.click('main [data-a="zcTab"][data-v=""]'); await p.click('main .zcpick[data-v="dm2"]');
      assert.strictEqual(await p.locator('main .zcv3go').count(), 0); ok(T + ': مفيش زرار «البطاقة الموسعة» قبل الاعتماد');
      await p.evaluate(() => { DPApp.S.view = 'client'; DPApp.S.cur = 'C0001'; DPApp.A.tab('med'); }); await p.waitForSelector('main .zcmed');
      assert.strictEqual(await p.locator('#cr300mount').count(), 0); ok(T + ': الملف الطبي بدون لوحة V3 (البوابة مقفولة)');
    } else {
      // من ملف عميل السكري ← ملخص سريع ← البطاقة الموسعة
      await p.evaluate(() => { DPApp.S.view = 'client'; DPApp.S.cur = 'C0001'; DPApp.A.tab('client'); }); await p.evaluate(() => DPApp.A.zcOpen('dm2'));
      await p.waitForSelector('main .zcv3go'); await p.evaluate(() => window.scrollTo(0, 0)); await shot('01_quick_with_link');
      await p.click('main .zcv3go'); await p.waitForSelector('main .zcv3 .cr300body h2');
      const t = await p.textContent('main .zcv3'); assert(/السكري من النوع الثاني/.test(t) && /مرتبطة بالملف/.test(t) && /قرار البداية/.test(t)); ok(T + ': زرار الملخص بيفتح بطاقة V3 للسكري، ومربوطة بملف العميل');
      await shot('02_card'); await shot('02_card_full', true);
      await p.locator('main .zcv3 .cr300practice details').first().evaluate((d) => (d.open = true));
      await p.locator('main .zcv3 .cr300practice > details').nth(1).evaluate((d) => (d.open = true)); await p.locator('main .zcv3 .cr300practice table').first().evaluate((t) => { t.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); await shot('03_case_math');
      assert(await p.locator('main .zcv3 .cr300practice table').count() > 0); ok(T + ': الحساب وتوزيع الماكروز بالجدول');
      await p.locator('main .zcv3 details.cr300sources').evaluate((d) => { d.open = true; d.scrollIntoView({ block: 'start' }); }); await p.waitForTimeout(300); await shot('04_sources');
      assert.strictEqual(await p.locator('main .zcv3 .cr300sources a[href]').count(), 0); ok(T + ': المراجع نص بدون روابط خارجية (CR300_LINKS_OK = false)');
      // أضف للمراجعة ← يتحفظ في ملف العميل (cref.pins) فقط
      const before = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === 'C0001'); return JSON.stringify(Object.assign({}, c, { cref: undefined, _u: undefined, updated: undefined })); });
      await p.click('main .zcv3 [data-a="cr300Pin"]');
      const pins = await p.evaluate(() => DPApp.S.clients.find((x) => x.code === 'C0001').cref.pins); assert.deepStrictEqual(pins, ['t2']);
      const after = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === 'C0001'); return JSON.stringify(Object.assign({}, c, { cref: undefined, _u: undefined, updated: undefined })); });
      assert.strictEqual(after, before); ok(T + ': «أضف للمراجعة» بيحفظ cref.pins بس، من غير ما يغيّر الخطة أو التشخيص');
      // بحث بالإنجليزي
      await p.fill('#cr300search', 'gout'); assert.strictEqual(await p.locator('main .cr300menu > div:not([hidden])').count(), 1); ok(T + ': البحث بالإنجليزي (gout ← حالة واحدة)');
      await p.fill('#cr300search', ''); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200); await shot('05_tab');
      // الملف الطبي: لوحة V3 تحت إرشادات زنها كلينك
      await p.evaluate(() => { DPApp.S.view = 'client'; DPApp.S.cur = 'C0002'; DPApp.A.tab('med'); }); await p.waitForSelector('main #cr300mount');
      const mt = await p.textContent('main #cr300mount'); assert(/مرض الكلى المزمن/.test(mt)); ok(T + ': الملف الطبي: لوحة V3 بتقترح حالات العميل (الكلى)');
      await p.evaluate(() => document.querySelector('main #cr300mount').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await shot('06_med_panel');
    }
    assert.deepStrictEqual(out, [], 'طلبات شبكة خارجية: ' + out.join(', ')); await ctx.close();
  }
  await b.close(); assert.deepStrictEqual(errs, []); console.log('PASS ' + n);
})().catch((e) => { console.error(e); process.exit(1); });
