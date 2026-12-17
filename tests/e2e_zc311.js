// 3.11 «🩺 زنها كلينك»: الإرشادات تظهر تحت «الحالة الصحية» أول ما تُختار، وفي الملف الطبي، وصفحة «زنها كلينك» من الشريط و«المزيد».
// البيانات: عملاء اصطناعيون فقط (ZC_MOCKS أو tests/fixtures/zc_mock_clients.json). ZC_SHOTS=مجلد ← لقطات 1440 و390.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), login = require('./auth_helper.js');
const R = path.resolve(__dirname, '..'), SH = process.env.ZC_SHOTS || '', MOCK = process.env.ZC_MOCKS || path.join(__dirname, 'fixtures/zc_mock_clients.json');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
(async () => {
  const M = JSON.parse(fs.readFileSync(MOCK, 'utf8')).clients, b = await chromium.launch(), errs = [];
  const fresh = { code: 'C0004', name: 'عميل تجريبي د', phone: '0000000004', sex: 'ذكر', age: 52, weight: 88, height: 172, activity: M[0].activity, goal: M[0].goal, macroMode: 'auto_pf', meals: 4, conditions: [], allergens: [], love: [], avoid: [], favMeals: [], excludedMeals: [], noBank: {}, notes: '', plan: null, created: 1765000000000,
    med: { visits: [{ id: 'v4', d: '2026-12-01', w: 88, waist: 101, bps: 146, bpd: 92 }], labs: [{ id: 'l4', d: '2026-12-01', v: { hba1c: 7.9, fbg: 152, k: 4.6, creat: 1.0, egfr: 88 } }], meds: [], medph: [] } };
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SH ? 2 : 1 }), p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(tag + ': ' + e)); p.on('dialog', (d) => d.accept());
    const shot = async (name, full) => { if (SH) await p.screenshot({ path: path.join(SH, tag + '_' + name + '.png'), fullPage: !!full }); };
    await p.goto('file://' + R + '/admin.html'); await login(p, 'demo_admin', 'Demo#Pass2026');
    await p.evaluate(([M, f]) => { M.concat([f]).forEach((c) => DPApp.S.clients.push(JSON.parse(JSON.stringify(c)))); DPApp.S.cur = 'C0004'; DPApp.S.view = 'client'; DPApp.A.tab('client'); }, [M, fresh]);
    await p.waitForSelector('main .zcbox'); assert(/اختار حالة صحية/.test(await p.textContent('main .zcbox'))); ok(tag + ': صندوق «زنها كلينك» تحت «الحالة الصحية» (فاضي قبل الاختيار)');
    // اختيار «سكري النوع الثاني» ← تظهر الإرشادات فوراً
    const dd = p.locator('details.rddd', { has: p.locator('input[data-ck="conditions"]') }).first();
    await dd.locator('summary').click(); await p.locator('input[data-ck="conditions"][value="سكري النوع الثاني"]').check();
    await p.waitForSelector('main .zcbox .zcmini.neu[open]'); const t1 = await p.textContent('main .zcbox');
    assert(/سكري النوع الثاني/.test(t1) && /الكربوهيدرات/.test(t1) && /المشروبات المحلاة/.test(t1) && /حوّل للطبيب/.test(t1)); assert(/7\.9/.test(t1) && /خارج المدى/.test(t1), 'التراكمي من تحاليل العميل');
    assert.deepStrictEqual(await p.evaluate(() => DPApp.S.clients.find((c) => c.code === 'C0004').conditions), ['سكري النوع الثاني']);
    ok(tag + ': أول ما تختار الحالة: إزاي تتعامل معاها + الممنوعات + امتى تحوّل + قيم العميل (التراكمي 7.9 خارج المدى)');
    await p.evaluate(() => document.querySelectorAll('details.rddd[open]').forEach((x) => (x.open = false)));
    await p.evaluate(() => document.querySelector('main .zcbox').scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -80)); await p.waitForTimeout(400); await shot('01_add_condition');
    // الملف الطبي: عميل الكلى (C0002): البوتاسيوم 5.4 «على الحد/خارج المدى»
    await p.evaluate(() => { DPApp.S.cur = 'C0002'; DPApp.S.view = 'client'; DPApp.A.tab('med'); }); await p.waitForSelector('main .zcmed .zcmini');
    const t2 = await p.textContent('main .zcmed'); assert(/أمراض الكلى/.test(t2) && /النقرس/.test(t2) && /ضغط الدم المرتفع/.test(t2));
    assert(await p.locator('main .zcmed .zclab.hi, main .zcmed .zclab.bd').count() > 0); ok(tag + ': الملف الطبي: إرشادات كل حالات العميل وتحاليله ملوّنة حسب المدى');
    await p.locator('main .zcmed .zcmini[data-zc="ckd"] summary').click(); await p.evaluate(() => document.querySelector('main .zcmed').scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -70)); await p.waitForTimeout(400); await shot('02_medical_file');
    // «الملخص الكامل» من ملف العميل ← صفحة «زنها كلينك» مطابقة مع العميل
    await p.locator('main .zcmed .zcmini[data-zc="ckd"] [data-a="zcOpen"]').click(); await p.waitForSelector('main .zcfull');
    const t3 = await p.textContent('main .zcfull'); assert(/أمراض الكلى/.test(t3) && /KDOQI/.test(t3) && /مطابقة مع ملف/.test(t3) && /0\.8 جم\/كجم/.test(t3));
    assert(await p.locator('main .zcfull .zcchip').count() > 0 || !/أطعمة قاعدة/.test(t3)); ok(tag + ': الملخص الكامل: الأهداف والإرشادات والأدوية والتحاليل والمصادر، ومطابقة مع ملف العميل');
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300); await shot('03_full_from_client'); if (tag === 'mobile') { await p.evaluate(() => window.scrollBy(0, 700)); await p.waitForTimeout(250); await shot('03b_full_more'); }
    await p.click('main [data-a="zcBack"]'); await p.waitForSelector('main .zcmed'); ok(tag + ': «رجوع لملف العميل» يرجع لنفس الملف');
    // الاختصار: الشريط (ويب) أو «المزيد» (موبايل)
    await p.evaluate(() => DPApp.A.clients()); await p.waitForTimeout(300);      // من خارج ملف عميل ← ملخص عام بلا مطابقة
    if (tag === 'desktop') await p.click('.rail [data-a="zcOpen"]'); else { await p.click('#tabbar [data-v="more"]'); await p.waitForSelector('.mrows [data-a="zcOpen"]'); await shot('04_more_menu'); await p.click('.mrows [data-a="zcOpen"]'); }
    await p.waitForSelector('main .zcpage .zchint'); assert.strictEqual(await p.locator('main .zcpick').count(), await p.evaluate(() => DPApp.ZC.ref.length + (DPApp.ZC.v3 ? DPApp.ZC.v3.extra().length : 0))); ok(tag + ': اختصار «زنها كلينك» يفتح قائمة كل الحالات (' + (await p.locator('main .zcpick').count()) + ')');
    if (tag === 'desktop') await shot('04_clinic_home');
    await p.fill('#zcq', 'سكر'); await p.waitForTimeout(150); const nn = await p.locator('main .zcpick').count(); assert(nn >= 2 && nn < 12, 'سكر: ' + nn); await p.fill('#zcq', ''); ok(tag + ': البحث في الحالات');
    await p.click('main .zcpick[data-v="dm2"]'); await p.waitForSelector('main .zcfull'); const t4 = await p.textContent('main .zcfull');
    assert(/HbA1c/.test(t4) && /ميتفورمين/.test(t4) && /ADA/.test(t4) && !/مطابقة مع ملف/.test(t4)); ok(tag + ': اختيار أي مرض يطلع ملخصه (السكري) بدون ربط بعميل');
    await p.waitForTimeout(300); await shot('05_clinic_disease'); if (tag === 'mobile') { await p.evaluate(() => window.scrollBy(0, 1400)); await p.waitForTimeout(250); await shot('05b_disease_more'); }
    await p.click('main .zcpick[data-v="celiac"]'); await p.waitForSelector('main .zcfull'); assert(/الجلوتين/.test(await p.textContent('main .zcfull')));
    if (tag === 'desktop') { await p.evaluate(() => window.scrollTo(0, 0)); await shot('06_clinic_celiac'); }
    await ctx.close();
  }
  await b.close();
  assert.deepStrictEqual(errs, []); ok('بلا أخطاء صفحة');
  console.log('passed', n);
})().catch((e) => { console.error(e); process.exit(1); });
