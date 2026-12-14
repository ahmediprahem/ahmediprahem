// 3.02: استوديو الجرامات الجديد هو المدخل الأساسي لعميل الجرامات (نفس طريقة 2.97 في نظام الحصص)، والخطوات السابقة رابط ثانوي
process.env.ZP_G301 = '1';
(async () => {
  const fs = require('fs'), assert = require('node:assert/strict'), { chromium } = require('playwright'), login = require('./auth_helper');
  const html = fs.readFileSync('worker/site/public/grams-v3.html', 'utf8'), SHOT = process.env.SHOT;
  const b = await chromium.launch(); let n = 0; const ok = (m) => console.log('✔ ' + (++n) + ' ' + m);
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } }), errors = [];
    p.on('pageerror', (e) => errors.push(e.message)); p.on('dialog', (d) => d.accept());
    await p.goto(require('url').pathToFileURL(require('path').resolve('admin.html')).href); await login(p);
    await p.evaluate((html) => { const orig = window.fetch.bind(window); window.fetch = (u, o) => u === '/grams-v3.html' ? Promise.resolve(new Response(html)) : u === '/api/grams-foods' ? Promise.resolve(new Response('{"foods":[]}')) : orig(u, o); localStorage.removeItem('zp_gs'); }, html);
    async function client(name) {
      await p.evaluate(() => DPApp.A.new('ath')); await p.waitForSelector('#atg');
      for (const [k, v] of [['name', name], ['age', '32'], ['weight', '80'], ['height', '175']]) await p.fill(`[data-f="${k}"]`, v);
      await p.press('[data-f="height"]', 'Tab'); await p.click('button:has-text("أنشئ الخطة")'); await p.waitForSelector('.gentab.gs.gs1');
    }
    await client('عميل الاستوديو');
    assert.equal(await p.locator('.gentab.gs [data-a="gsPaper3"]').count(), 1);
    assert(await p.locator('.g302 button[data-a="gsPaper3"]').isDisabled());
    assert.equal(await p.textContent('.g302 button'), 'التالي: استوديو الجرامات ‹');
    assert(await p.locator('.g302old button[data-a="gsGo"][data-v="2"]').isDisabled());
    ok('بعد «الاحتياج والفحص»: زر أساسي واحد «التالي: استوديو الجرامات» مقفول حتى المراجعة، والخطوات السابقة رابط ثانوي');
    await p.check('[data-gsrev]'); await p.waitForSelector('.g302 button[data-a="gsPaper3"]:not([disabled])');
    assert(!(await p.locator('.g302old button').isDisabled()));
    if (SHOT) await p.screenshot({ path: SHOT + '_need.png' });
    ok('«راجعت البيانات» يفتح الزرين (فحص السلامة لم يتغير)');
    await p.click('.g302 button[data-a="gsPaper3"]');
    const f = await (await p.waitForSelector('#g3shell iframe')).contentFrame(); await f.waitForSelector('.phases');
    if (SHOT) await p.screenshot({ path: SHOT + '_studio.png' });
    await f.evaluate(() => { go(1); setCounts(0); build('demo'); go(3); simulate(); });
    await p.waitForSelector('#g3shell', { state: 'detached' });
    assert(await p.evaluate(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).plan.g3));
    await p.waitForSelector('.gentab.gs.gs3'); assert.equal((await p.textContent('.gentab.gs [data-a="gsPaper3"]')).trim(), 'فتح في استوديو الجرامات');
    ok('الاستوديو يحفظ مسودة الأسبوع، والمراجعة فيها «فتح في استوديو الجرامات» للرجوع للتعديل');
    await client('عميل الخطوات السابقة'); await p.check('[data-gsrev]');
    await p.click('.g302old button[data-a="gsGo"][data-v="2"]'); await p.click('[data-a="gsSet"][data-v="gsv|work"]'); await p.click('[data-a="gsBuild"]'); await p.waitForSelector('.gentab.gs.gs3');
    await p.click('[data-a="gsGo"][data-v="1"]'); await p.waitForSelector('.gentab.gs.gs1');
    assert.equal(await p.locator('.g302').count(), 0); assert.equal(await p.locator('.gsfoot button[data-a="gsGo"][data-v="2"]').count(), 1);
    assert.equal((await p.textContent('.gentab.gs [data-a="gsPaper3"]')).trim(), 'فتح الاستوديو الجديد');
    ok('عميل خطته من الخطوات السابقة يبقى على مساره («تصميم الأسبوع» أساسي)، والاستوديو الجديد متاح من الأعلى');
    await p.evaluate(() => localStorage.setItem('zp_g301', '0')); await client('بديل الاختبارات');
    assert.equal(await p.locator('.g302').count(), 0); ok('zp_g301 = 0 يرجّع الشكل السابق للاختبارات القديمة');
    assert.deepEqual(errors, []); ok('بلا أخطاء');
    console.log('نجح ' + n + ' فحوص (3.02 استوديو الجرامات أساسي)');
  } finally { await b.close(); }
})().catch((e) => { console.error('✘', e); process.exit(1); });
