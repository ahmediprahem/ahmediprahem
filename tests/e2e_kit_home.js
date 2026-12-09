// 2.51 صفحة دخول «الإبداع والسوشيال»: الغلاف الخاص بالقسم، الاختصارات، المرشحات، نافذة الاختيار (تركيز وEscape)، كارت رأي،
// الرجوع للمحررات القديمة، والجوال (درج القائمة، ورقة الاختيار من الأسفل، ولا تمرير أفقي من 360 إلى 1440).
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const txt = (s) => p.$$eval(s, (L) => L.map((e) => e.textContent.trim()));
  const vis = (s) => p.locator(s).first().isVisible();
  // ---- الدخول من الشريط العام
  await p.click('.rail [data-a="kit"]'); await p.waitForSelector('#kx .kxhero');
  assert(await p.evaluate(() => document.body.classList.contains('kx'))); assert(!(await vis('#hd'))); assert(!(await vis('#app>aside')));
  const box = (s) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }, s);
  assert.deepStrictEqual(await box('#kx .kxside'), [1224, 0, 216, 900]); assert.strictEqual((await box('#kx .kxhd'))[3], 72); assert.deepStrictEqual(await box('#kx .kxhero'), [36, 100, 1152, 226]);
  assert.deepStrictEqual(await txt('#kx .kxnav button span'), ['الرئيسية', 'العملاء', 'بنك الوجبات', 'الخطط الجاهزة', 'طلبات زنها', 'المواعيد', 'المتابعات', 'التثقيف', 'الإبداع والسوشيال', 'إعدادات النظام']);
  assert.strictEqual(await p.getAttribute('#kx .kxnav .on', 'aria-current'), 'page'); assert.strictEqual((await txt('#kx .kxnav .on span'))[0], 'الإبداع والسوشيال');
  assert.strictEqual(await p.evaluate(() => document.fonts.check('700 16px "Kx Noto"')), true);
  ok('الغلاف الخاص بالقسم: شريط 216 يمينًا ورأس 72 والبانر في مكانه، وقائمة التنقل بترتيب المرجع والقسم نشط، والخط المحلي محمّل');
  // ---- الاختصارات والمكتبة
  assert.deepStrictEqual(await txt('#kx .kxquick .kxq span:not(.kxsym)'), ['وصفة من البنك', 'كارت إنجاز', 'شهادة تقدير', 'كارت رأي']);
  const counts = []; for (const i of [0, 1, 2, 3]) { await p.click('#kx .kxfil [data-v="' + i + '"]'); counts.push(await p.locator('#kx .kxcard').count()); assert.strictEqual(await p.getAttribute('#kx .kxfil [data-v="' + i + '"]', 'aria-pressed'), 'true'); }
  assert.deepStrictEqual(counts, [10, 4, 5, 1]); assert.strictEqual(await p.locator('#kx .kxcard[disabled]').count(), 0);
  await p.click('#kx .kxfil [data-v="0"]'); assert.deepStrictEqual((await txt('#kx .kxcard strong')).slice(0, 3), ['هوية العيادة', 'شهادة تقدير', 'كارت إنجاز']);
  ok('الاختصارات الأربعة بالترتيب، والمرشحات تعرض 10 و4 و5 و1 بطاقة، وكل الأدوات لها محرر حقيقي (لا «قريبًا»)');
  // ---- نافذة «إنشاء تصميم»: التركيز، الحبس، Escape، والإرجاع
  await p.focus('#kx .kxmain'); await p.keyboard.press('Enter'); await p.waitForSelector('#kxov:not([hidden])');
  assert.deepStrictEqual(await txt('#kxch .kxitem span:not(.kxsym)'), ['شهادة تقدير', 'كارت إنجاز', 'آراء العملاء', 'قبل وبعد', 'انتصار بعيد عن الميزان', 'وصفة من بنك الوجبات', 'حصاد الشهر', 'ستوري تفاعلي']);
  assert.strictEqual(await p.evaluate(() => document.activeElement.className), 'kxclose');
  for (let i = 0; i < 12; i++) await p.keyboard.press('Tab'); assert(await p.evaluate(() => !!document.activeElement.closest('.kxdlg')));
  await p.keyboard.press('Shift+Tab'); assert(await p.evaluate(() => !!document.activeElement.closest('.kxdlg')));
  const pk = await box('#kx .kxdlg'); assert.deepStrictEqual(pk, [495, 171, 450, 558]);
  await p.keyboard.press('Escape'); assert(await p.locator('#kxov').isHidden()); assert.strictEqual(await p.evaluate(() => document.activeElement.className), 'kxmain');
  await p.click('#kx .kxmain'); await p.mouse.click(30, 450); assert(await p.locator('#kxov').isHidden());
  ok('«إنشاء تصميم» تفتح في المنتصف [495,171,450,558] بالترتيب المطلوب، التركيز محبوس داخلها، وEscape والنقر خارجها يغلقان ويرجعان التركيز للزر');
  // ---- كل اختيار يفتح محرره، والرجوع
  const want = { 'شهادة تقدير': 'cert', 'كارت إنجاز': 'card', 'آراء العملاء': 'rev', 'قبل وبعد': 'ba', 'انتصار بعيد عن الميزان': 'nsv', 'وصفة من بنك الوجبات': 'rcp', 'حصاد الشهر': 'mon', 'ستوري تفاعلي': 'st' };
  for (const [name, tab] of Object.entries(want)) {
    await p.click('#kx .kxmain'); await p.click('#kxch .kxitem:has-text("' + name + '")'); await p.waitForSelector('#kx .kit .kithd');
    assert.strictEqual(await p.getAttribute('#kx', 'data-tool'), tab); assert.strictEqual((await txt('#kx .kxcrumb b'))[0], name);
    assert.strictEqual(await p.locator('#kx .kittabs [data-a="kitTab"][data-v="' + tab + '"].on').count(), 1);
    await p.click('#kx .kxbk'); await p.waitForSelector('#kx .kxhero');
  }
  ok('كل اختيار في النافذة يفتح محرره الحقيقي (مسار الصفحة يذكر اسمه)، و«كل أدوات الإبداع» ترجع لصفحة القسم');
  // ---- الاختصارات تفتح وجهاتها، و«كارت رأي» يطلب رأيًا مأذونًا
  for (const [v, tab] of [['rcp', 'rcp'], ['card', 'card'], ['cert', 'cert']]) { await p.click('#kx .kxq[data-v="' + v + '"]'); await p.waitForSelector('#kx .kithd'); assert.strictEqual(await p.getAttribute('#kx', 'data-tool'), tab); await p.click('#kx .kxbk'); }
  await p.click('#kx .kxq[data-v="tst"]'); await p.waitForSelector('#kxov:not([hidden]) .kxempty'); assert(/مأذون/.test(await p.textContent('#kxch')));
  await p.click('#kxch [data-v="rev"]'); await p.waitForSelector('#kx .kithd'); assert.strictEqual(await p.getAttribute('#kx', 'data-tool'), 'rev'); await p.click('#kx .kxbk');
  await p.evaluate(() => { DPApp.S.settings.kitPeople = [{ id: 'kxt', name: 'عميل تجريبي', sex: 'أنثى', goal: '', start: '', photos: [], meas: [], reviews: [{ id: 'r1', text: 'الأكل بقى أسهل', stars: 5, who: 'ع. ت.' }] }]; });
  await p.click('#kx .kxq[data-v="tst"]'); await p.waitForSelector('#kxch .kxrv'); assert.strictEqual(await p.locator('#kxch .kxrv').count(), 1);
  await p.click('#kxch .kxrv'); await p.waitForSelector('[data-k2c="tst|key"]'); assert.strictEqual(await p.inputValue('[data-k2c="tst|key"]'), 'x:kxt:r1'); await p.waitForSelector('img[data-k2prev]');
  await p.click('#kx .kxbk');
  ok('الاختصارات تفتح الوصفة والكارت والشهادة، و«كارت رأي» بلا آراء يعرض رسالة وزرًا لصفحة الآراء، ومع رأي مأذون يفتح كارت الرأي عليه');
  // ---- الرأس والتنقل الحقيقي
  assert(/الإشعارات/.test(await p.getAttribute('#kx .kxbell', 'aria-label'))); assert(/حساب العيادة/.test(await p.getAttribute('#kx .kxava', 'aria-label')));
  await p.click('#kx .kxnav [data-v="clients"]'); await p.waitForSelector('#lst'); assert(!(await p.evaluate(() => document.body.classList.contains('kx')))); assert(await vis('#hd')); assert(await vis('.rail'));
  await p.click('.rail [data-a="kit"]'); await p.waitForSelector('#kx .kxhero'); assert.strictEqual(await p.locator('#kx .kxfil .on').getAttribute('data-v'), '0');
  ok('الجرس والحساب بأسماء عربية، و«العملاء» من شريط القسم يرجع لغلاف البرنامج العادي، والرجوع للقسم يفتح صفحته');
  // ---- لا تمرير أفقي في المقاسات المطلوبة
  for (const w of [360, 768, 1024, 1440]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(80); assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth), w, 'scroll@' + w); }
  ok('لا تمرير أفقي عند 360 و768 و1024 و1440');
  // ---- الجوال
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(100);
  assert(!(await vis('#kx .kxside'))); assert.strictEqual((await box('#kx .kxhd'))[3], 60); assert.deepStrictEqual(await box('#kx .kxhero'), [16, 76, 358, 255]);
  await p.focus('#kx .kxmenub'); await p.keyboard.press('Enter'); assert(await vis('#kx .kxside')); assert.strictEqual(await p.getAttribute('#kx .kxmenub', 'aria-expanded'), 'true');
  assert(await p.evaluate(() => !!document.activeElement.closest('#kxside'))); for (let i = 0; i < 20; i++) await p.keyboard.press('Tab'); assert(await p.evaluate(() => !!document.activeElement.closest('#kxside')));
  await p.keyboard.press('Escape'); assert(!(await vis('#kx .kxside'))); assert.strictEqual(await p.evaluate(() => document.activeElement.className), 'kxmenub');
  await p.click('#kx .kxmenub'); await p.mouse.click(40, 400); assert(!(await vis('#kx .kxside')));
  await p.click('#kx .kxmenub'); await p.click('#kx .kxnav [data-v="bank"]'); await p.waitForTimeout(150); assert.strictEqual(await p.evaluate(() => DPApp.S.view), 'bank'); assert(!(await p.evaluate(() => document.body.classList.contains('kxdrawer'))));
  await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxhero');
  await p.click('#kx .kxmain'); assert.deepStrictEqual(await box('#kx .kxdlg'), [0, 286, 390, 558]); await p.keyboard.press('Escape');
  ok('الجوال: الرأس 60 والبانر [16,76,358,255]، القائمة درج من اليمين يحبس التركيز ويغلق بـEscape والغطاء واختيار وجهة، ونافذة الاختيار ورقة من الأسفل');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات صفحة دخول «الإبداع والسوشيال»');
})().catch((e) => { console.error('✘', e, errs); process.exit(1); });
