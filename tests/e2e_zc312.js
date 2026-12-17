// 3.14 المرجع السريري الموسع V5 (cr300 · 100 حالة) مدموج في صفحة الملخص السريع بـ«زنها كلينك».
// البناء مقفول (مسودة V5): بيتأكد إن الصفحة بترجع للـ13 ملخص المعتمدين ومفيش محتوى V5 ظاهر.
// بعدها «معاينة اعتماد» للاختبار فقط: الصفحة بتتعدل في المتصفح (CR300_REF_OK و reviewed) — الملف المبني نفسه ما بيتغيرش.
// بيانات اصطناعية فقط (tests/fixtures/zc_mock_clients.json). ZC_SHOTS=مجلد ← لقطات 1440 و390.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), login = require('./auth_helper.js');
const R = path.resolve(__dirname, '..'), SH = process.env.ZC_SHOTS || '', M = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/zc_mock_clients.json'), 'utf8')).clients;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const HTML = fs.readFileSync(R + '/admin.html', 'utf8');
const GATED = HTML.includes('var CR300_REF_OK = false'), NV = 100, NX = NV - 13;
const APPROVED = HTML.replace(/var CR300_REF_OK = false/g, 'var CR300_REF_OK = true').replace(/"reviewed": ?false/g, '"reviewed": true');
assert(/CR300_LINKS_OK=false/.test(HTML), 'الروابط الخارجية لازم تفضل مقفولة');
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, tag0] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) for (const appr of GATED ? [false, true] : [true]) {
    const tag = appr && GATED ? tag0 + ' (معاينة اعتماد)' : tag0;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SH ? 2 : 1 }), p = await ctx.newPage(), out = [];
    p.on('pageerror', (e) => errs.push(tag + ': ' + e)); p.on('dialog', (d) => d.accept());
    p.on('request', (q) => { if (!/^(file|data|blob):/.test(q.url())) out.push(q.url()); });
    const shot = async (name, full) => { if (SH && appr) await p.screenshot({ path: path.join(SH, tag0 + '_v5_' + name + '.png'), fullPage: !!full }); };
    await p.route('file://' + R + '/admin.html', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: appr ? APPROVED : HTML }));
    await p.goto('file://' + R + '/admin.html'); await login(p, 'demo_admin', 'Demo#Pass2026');
    await p.evaluate((M) => { M.forEach((c) => DPApp.S.clients.push(JSON.parse(JSON.stringify(c)))); }, M);
    await p.evaluate(() => { DPApp.A.clients(); DPApp.A.zcOpen(); });
    if (!appr) {
      assert.strictEqual(await p.locator('main .zcpick').count(), 13); await p.click('main .zcpick[data-v="dm2"]');
      assert.strictEqual(await p.locator('main .zcv3sec').count(), 0); assert(!/من 100 حالة/.test(await p.textContent('main .zctop')));
      await p.evaluate(() => { DPApp.S.view = 'client'; DPApp.S.cur = 'C0002'; DPApp.A.tab('med'); }); await p.waitForSelector('main .zcmed');
      assert.strictEqual(await p.locator('#cr300mount').count(), 0);
      ok(tag + ': V5 مقفول: الصفحة فيها الـ13 ملخص المعتمدين بس، ومفيش محتوى V5 في الصفحة ولا الملف الطبي');
      assert.deepStrictEqual(out, []); await ctx.close(); continue;
    }
    // صفحة واحدة: 100 حالة في قائمة واحدة، من غير تبويبات
    assert.strictEqual(await p.locator('main .zctabs').count(), 0);
    assert.strictEqual(await p.locator('main .zcpick').count(), NV); assert(new RegExp('من ' + NV + ' حالة').test(await p.textContent('main .zctop')));
    assert(/الأورام ومضاعفات العلاج/.test(await p.textContent('main .zcside')));
    ok(tag + ': قائمة واحدة فيها ' + NV + ' حالة (13 ملخص سريع + ' + NX + ' من المرجع الموسع) منها مجموعة الأورام'); await shot('00_list');
    // حالة ليها ملخص سريع ← الملخص + المرجع الموسع تحته في نفس الصفحة
    await p.click('main .zcpick[data-v="dm2"]'); await p.waitForSelector('main .zcfull .zcv3sec #cr300mount');
    const t = await p.textContent('main .zcfull');
    assert(/الأهداف/.test(t) && /امتى تحوّل للطبيب/.test(t) && /المرجع السريري الموسع/.test(t) && /قرار البداية/.test(t) && /أسئلة الكشف/.test(t));
    assert.strictEqual(await p.locator('main .zcv3x .cr300side').isVisible(), false); assert(/✓ معتمد/.test(t));
    ok(tag + ': السكري: الملخص السريع والمرجع الموسع في نفس الصفحة، وشارة «معتمد»');
    await p.evaluate(() => window.scrollTo(0, 0)); await shot('01_merged_top');
    await p.locator('main .zcv3sec').evaluate((s) => s.scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -80)); await p.waitForTimeout(300); await shot('02_merged_ref');
    await p.locator('main .zcv3x .cr300practice > details').nth(1).evaluate((d) => (d.open = true)); await p.locator('main .zcv3x .cr300practice table').first().evaluate((t) => t.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await shot('03_case_math');
    assert(await p.locator('main .zcv3x .cr300practice table').count() > 0); ok(tag + ': المثال المحسوب وتوزيع الماكروز بالجدول');
    await p.locator('main .zcv3x details.cr300sources').evaluate((d) => { d.open = true; d.scrollIntoView({ block: 'start' }); }); await p.waitForTimeout(300); await shot('04_sources');
    assert.strictEqual(await p.locator('main .zcv3x .cr300sources a[href]').count(), 0); ok(tag + ': المراجع ظاهرة كنص، والروابط الخارجية مقفولة');
    // حالة من المرجع الموسع بس
    await p.fill('#zcq', 'gout'); assert.strictEqual(await p.locator('main .zcpick').count(), 1);
    await p.fill('#zcq', 'Hemodialysis'); await p.click('main .zcpick[data-v="v3_hd"]'); await p.waitForSelector('main .zcfull .zcv3sec #cr300mount');
    const t2 = await p.textContent('main .zcfull'); assert(/الفشل الكلوي مع الغسيل الدموي/.test(t2) && /قرار البداية/.test(t2));
    assert.strictEqual(await p.locator('main .zcpick.on[data-v="v3_hd"]').count(), 1); ok(tag + ': بحث بالإنجليزي + حالة من المرجع الموسع بتفتح في نفس الصفحة');
    await p.fill('#zcq', ''); await p.evaluate(() => window.scrollTo(0, 0)); await shot('05_extra');
    // V5: حالة أورام + المكملات
    await p.fill('#zcq', 'Chemotherapy'); const nc = await p.locator('main .zcpick').count(); assert(nc >= 1, 'oncology search');
    await p.click('main .zcpick[data-v="v3_cinv"]'); await p.waitForSelector('main .zcfull .zcv3sec #cr300mount');
    const t3 = await p.textContent('main .zcfull'); assert(/المكملات/.test(t3), 'supplements section'); ok(tag + ': حالة أورام (غثيان العلاج الكيماوي) ومراجعة المكملات جوه البطاقة');
    await p.fill('#zcq', ''); await p.evaluate(() => window.scrollTo(0, 0)); await shot('07_onco');
    // من ملف عميل: المطابقة + «أضف للمراجعة» بيحفظ cref.pins بس
    await p.evaluate(() => { DPApp.S.view = 'client'; DPApp.S.cur = 'C0001'; DPApp.A.tab('client'); }); await p.evaluate(() => DPApp.A.zcOpen('dm2'));
    await p.waitForSelector('main .zcfor'); assert(await p.locator('main .zcpick .zcmine').count() >= 3);
    const snap = () => p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === 'C0001'); return JSON.stringify(Object.assign({}, c, { cref: undefined, _u: undefined, updated: undefined })); });
    const before = await snap(); await p.click('main .zcv3x [data-a="cr300Pin"]');
    assert.deepStrictEqual(await p.evaluate(() => DPApp.S.clients.find((x) => x.code === 'C0001').cref.pins), ['t2']); assert.strictEqual(await snap(), before);
    ok(tag + ': من ملف العميل: «عند العميل» على حالاته و«أضف للمراجعة» بيحفظ cref.pins بس');
    // الملف الطبي: المرجع الموسع مطوي تحت إرشادات زنها كلينك
    await p.evaluate(() => { DPApp.S.view = 'client'; DPApp.S.cur = 'C0002'; DPApp.A.tab('med'); }); await p.waitForSelector('main details.zcv3med');
    assert.strictEqual(await p.locator('main details.zcv3med').evaluate((d) => d.open), false);
    await p.locator('main details.zcv3med > summary').click(); assert(/مرض الكلى المزمن/.test(await p.textContent('main details.zcv3med')));
    ok(tag + ': الملف الطبي: المرجع الموسع مطوي، ولما يتفتح بيقترح حالات العميل');
    await p.locator('main details.zcv3med').evaluate((d) => d.scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -70)); await p.waitForTimeout(300); await shot('06_med_panel');
    assert.deepStrictEqual(out, [], 'طلبات شبكة خارجية: ' + out.join(', ')); await ctx.close();
  }
  await b.close(); assert.deepStrictEqual(errs, []); console.log('PASS ' + n);
})().catch((e) => { console.error(e); process.exit(1); });
