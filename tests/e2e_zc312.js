// 3.13 المرجع السريري الموسع (cr300) مدموج في صفحة الملخص السريع بـ«زنها كلينك» — معتمد من المالك.
// بيانات اصطناعية فقط (tests/fixtures/zc_mock_clients.json). ZC_SHOTS=مجلد ← لقطات 1440 و390.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), login = require('./auth_helper.js');
const R = path.resolve(__dirname, '..'), SH = process.env.ZC_SHOTS || '', M = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/zc_mock_clients.json'), 'utf8')).clients;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const HTML = fs.readFileSync(R + '/admin.html', 'utf8');
assert(HTML.includes('var CR300_REF_OK = true') && !/"reviewed": ?false/.test(HTML), 'المرجع لازم يكون معتمد في البناء');
assert(/CR300_LINKS_OK=false/.test(HTML), 'الروابط الخارجية لازم تفضل مقفولة');
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SH ? 2 : 1 }), p = await ctx.newPage(), out = [];
    p.on('pageerror', (e) => errs.push(tag + ': ' + e)); p.on('dialog', (d) => d.accept());
    p.on('request', (q) => { if (!/^(file|data|blob):/.test(q.url())) out.push(q.url()); });
    const shot = async (name, full) => { if (SH) await p.screenshot({ path: path.join(SH, tag + '_v3_' + name + '.png'), fullPage: !!full }); };
    await p.goto('file://' + R + '/admin.html'); await login(p, 'demo_admin', 'Demo#Pass2026');
    await p.evaluate((M) => { M.forEach((c) => DPApp.S.clients.push(JSON.parse(JSON.stringify(c)))); }, M);
    // صفحة واحدة: 60 حالة في قائمة واحدة، من غير تبويبات
    await p.evaluate(() => { DPApp.A.clients(); DPApp.A.zcOpen(); });
    assert.strictEqual(await p.locator('main .zctabs').count(), 0);
    assert.strictEqual(await p.locator('main .zcpick').count(), 60); assert(/من 60 حالة/.test(await p.textContent('main .zctop')));
    ok(tag + ': قائمة واحدة فيها 60 حالة (13 ملخص سريع + 47 من المرجع الموسع) ومفيش تبويبات'); await shot('00_list');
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
