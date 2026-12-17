// 3.15 «🎓 شروحات زنها»: الشريط الجانبي + «المزيد» + كارت «اليوم» + الصفحة. بيانات اصطناعية فقط.
// الشبكة الخارجية مقفولة في الاختبار: قبل «تشغيل» مفيش ولا طلب خارجي، وبعده youtube-nocookie بس (بيتسجّل من غير ما يتحمّل).
const assert = require('assert'), path = require('path'), { chromium } = require('playwright'), login = require('./auth_helper.js');
const R = path.resolve(__dirname, '..'), SH = process.env.ZC_SHOTS || '';
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const THUMB = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="#16324A"/><text x="240" y="170" fill="#4FE3A4" font-size="34" font-family="Arial" text-anchor="middle">صورة الفيديو</text><text x="240" y="215" fill="#fff" font-size="20" font-family="Arial" text-anchor="middle">(بديل محلي للاختبار)</text></svg>';
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SH ? 2 : 1 }), p = await ctx.newPage(), ext = [];
    p.on('pageerror', (e) => errs.push(tag + ': ' + e)); p.on('dialog', (d) => d.accept());
    await p.route(/^https?:\/\//, (r) => { const u = r.request().url(); ext.push(u); return /i\.ytimg\.com/.test(u) ? r.fulfill({ status: 200, contentType: 'image/svg+xml', body: THUMB }) : r.fulfill({ status: 204, body: '' }); });
    const shot = async (name) => { if (SH) await p.screenshot({ path: path.join(SH, tag + '_learn_' + name + '.png') }); };
    await p.goto('file://' + R + '/admin.html'); await login(p, 'demo_admin', 'Demo#Pass2026');
    await p.evaluate(() => { try { localStorage.removeItem('zl_seen'); } catch (e) { } DPApp.A.home(); });
    // كارت «اليوم»
    await p.waitForSelector('main .zlhome'); assert(/إزاي تعمل خطة بنظام الحصص/.test(await p.textContent('main .zlhome')));
    ok(tag + ': كارت «شروحات زنها» ظاهر في «اليوم» وفيه أول فيديو'); await p.waitForTimeout(300); await shot('01_home');
    // الشريط الجانبي (كمبيوتر) أو «المزيد» (موبايل)
    if (tag === 'desktop') { assert.strictEqual(await p.locator('.rail [data-a="zlOpen"]').count(), 1); ok(tag + ': زرار «شروحات زنها» في الشريط الجانبي'); }
    else { await p.evaluate(() => DPApp.A.nav('more')); await p.waitForSelector('main .mrow[data-a="zlOpen"]'); ok(tag + ': «🎓 شروحات زنها» أول سطر في «المزيد»'); await shot('02_more'); await p.evaluate(() => DPApp.A.home()); await p.waitForSelector('main .zlhome'); }
    // من الكارت ← صفحة الشروحات والفيديو شغال
    assert.deepStrictEqual(ext, [], 'مفيش أي طلب خارجي قبل الضغط على تشغيل');
    await p.click('main .zlhome .zlhb'); await p.waitForSelector('main .zlpage iframe');
    const src = await p.getAttribute('main .zlpage iframe', 'src'); assert(src.startsWith('https://www.youtube-nocookie.com/embed/jYV4R5DulAY'));
    ok(tag + ': الضغط بيفتح «شروحات زنها» ويشغّل الفيديو من youtube-nocookie'); await p.waitForTimeout(300); await shot('03_playing');
    // الكارت بيختفي بعد المشاهدة، والصفحة لسه متاحة
    await p.evaluate(() => DPApp.A.home()); await p.waitForSelector('main .home'); assert.strictEqual(await p.locator('main .zlhome').count(), 0);
    await p.evaluate(() => DPApp.A.zlOpen()); await p.waitForSelector('main .zlpage .zlcard'); assert.strictEqual(await p.locator('main .zlpage iframe').count(), 0);
    ok(tag + ': بعد المشاهدة الكارت بيختفي من «اليوم»، والفيديو فاضل في «شروحات زنها»'); await p.waitForTimeout(300); await shot('04_page');
    // «إخفاء»
    await p.evaluate(() => { localStorage.removeItem('zl_seen'); DPApp.A.home(); }); await p.click('main .zlhome [data-a="zlHide"]');
    assert.strictEqual(await p.locator('main .zlhome').count(), 0); await p.evaluate(() => DPApp.A.home()); assert.strictEqual(await p.locator('main .zlhome').count(), 0);
    ok(tag + ': «إخفاء» بيشيل الكارت ومبيرجعش');
    assert(ext.every((u) => /youtube-nocookie\.com/.test(u)), 'طلبات خارجية غير متوقعة: ' + ext.filter((u) => !/youtube-nocookie\.com/.test(u)).join(', '));
    await ctx.close();
  }
  await b.close(); assert.deepStrictEqual(errs, []); console.log('PASS ' + n);
})().catch((e) => { console.error(e); process.exit(1); });
