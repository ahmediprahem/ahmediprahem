// 3.03: استوديو الجرامات الجديد يحل محل صفحة «الاحتياج والفحص» لعميل الجرامات ويفتح ملء الشاشة تلقائيًا؛
// تأكيد «راجعت البيانات والاستبعادات» صار في رسالة الحفظ؛ بيانات الجسم تُعدَّل من ملف العميل (الاستوديو يمنع تعديلها)
process.env.ZP_G301 = '1';
(async () => {
  const fs = require('fs'), assert = require('node:assert/strict'), { chromium } = require('playwright'), login = require('./auth_helper');
  const html = fs.readFileSync('worker/site/public/grams-v3.html', 'utf8'), SHOT = process.env.SHOT;
  const b = await chromium.launch(); let n = 0; const ok = (m) => console.log('✔ ' + (++n) + ' ' + m);
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } }), errors = [], dialogs = [];
    p.on('pageerror', (e) => errors.push(e.message)); p.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
    await p.goto(require('url').pathToFileURL(require('path').resolve('admin.html')).href); await login(p);
    await p.evaluate((html) => { const orig = window.fetch.bind(window); window.fetch = (u, o) => u === '/grams-v3.html' ? Promise.resolve(new Response(html)) : u === '/api/grams-foods' ? Promise.resolve(new Response('{"foods":[]}')) : orig(u, o); localStorage.removeItem('zp_gs'); }, html);
    const curC = () => p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return { w: c.weight, act: c.activity, g3: !!(c.plan && c.plan.g3), rev: !!(c.gen && c.gen.rev), tab: DPApp.S.tab }; });
    async function client(name) {
      await p.evaluate(() => DPApp.A.new('ath')); await p.waitForSelector('#atg');
      for (const [k, v] of [['name', name], ['age', '32'], ['weight', '80'], ['height', '175']]) await p.fill(`[data-f="${k}"]`, v);
      await p.press('[data-f="height"]', 'Tab'); await p.click('button:has-text("أنشئ الخطة")');
    }
    await client('عميل الاستوديو');
    let f = await (await p.waitForSelector('#g3shell iframe')).contentFrame(); await f.waitForSelector('.phases');
    assert.equal(await p.locator('.gentab .gsmac, .gentab [data-gsrev]').count(), 0);
    if (SHOT) await p.screenshot({ path: SHOT + '_studio.png' });
    ok('«توليد الخطة» لعميل جرامات يفتح الاستوديو ملء الشاشة مكان صفحة «الاحتياج والفحص» (بلا مربع المراجعة القديم)');
    await p.click('#g3shell > button'); await p.waitForSelector('#g3shell', { state: 'detached' });
    assert.notEqual((await curC()).tab, 'gen'); ok('«إغلاق» يرجّع لملف العميل ولا يفتح الاستوديو تاني لوحده');
    await p.evaluate(() => DPApp.A.tab('gen'));
    f = await (await p.waitForSelector('#g3shell iframe')).contentFrame(); await f.waitForSelector('.phases');
    ok('الرجوع لـ«توليد الخطة» يفتح الاستوديو مباشرة');
    await f.evaluate(() => { go(1); setCounts(0); build('demo'); go(3); simulate(); });
    await p.waitForSelector('#g3shell', { state: 'detached' });
    const c1 = await curC(); assert.equal(c1.w, 80); assert(c1.g3 && c1.rev);
    assert(dialogs.some((d) => /راجعت بيانات العميل والمرحلة والأهداف والاستبعادات/.test(d)));
    ok('الحفظ يسأل «راجعت … والاستبعادات؟»، ويحفظ المسودة ويسجّل المراجعة، وبيانات الملف كما هي');
    await p.waitForSelector('.gentab.gs.gs3'); assert.equal((await p.textContent('.gentab.gs [data-a="gsPaper3"]')).trim(), 'فتح في استوديو الجرامات');
    assert.equal(await p.locator('#g3shell').count(), 0); if (SHOT) await p.screenshot({ path: SHOT + '_review.png' });
    ok('بعد الحفظ تظهر «المراجعة والإرسال» كما هي، ومنها «فتح في استوديو الجرامات»');
    await p.click('[data-a="gsGo"][data-v="1"]'); await p.waitForSelector('#g3shell iframe'); await p.click('#g3shell > button'); await p.waitForSelector('#g3shell', { state: 'detached' });
    ok('خطوة ① من شريط الخطوات تفتح الاستوديو بدل الصفحة القديمة');
    await client('عميل الخطوات السابقة'); await p.waitForSelector('#g3shell iframe'); await p.click('#g3shell > button'); await p.waitForSelector('#g3shell', { state: 'detached' });
    await p.evaluate(() => { DPApp.A.tab('gen'); }); await p.waitForSelector('#g3shell iframe'); await p.evaluate(() => document.getElementById('g3shell').remove());
    await p.evaluate(() => DPApp.A.g303Old()); await p.waitForSelector('[data-gsrev]');
    assert.equal(await p.locator('.gsfoot button[data-a="gsGo"][data-v="2"]').count(), 1); assert.equal(await p.locator('#g3shell').count(), 0);
    ok('«أو استخدم الخطوات السابقة» يرجّع صفحة «الاحتياج والفحص» القديمة بمربع المراجعة');
    await p.evaluate(() => localStorage.setItem('zp_g301', '0')); await client('بديل الاختبارات'); await p.waitForSelector('[data-gsrev]');
    assert.equal(await p.locator('#g3shell').count(), 0); ok('zp_g301 = 0 يرجّع الشكل السابق للاختبارات القديمة');
    assert.deepEqual(errors, []); ok('بلا أخطاء');
    console.log('نجح ' + n + ' فحوص (3.03 الاستوديو مكان «الاحتياج والفحص»)');
  } finally { await b.close(); }
})().catch((e) => { console.error('✘', e); process.exit(1); });
