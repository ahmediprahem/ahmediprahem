// 2.53 صفحة دخول «الإبداع والسوشيال» داخل غلاف البرنامج: العنوان والبحث، «متابعة التصميم»، «بدء التصميم» بالبلاطات الملونة،
// نافذة «إنشاء تصميم» (تركيز وEscape وإرجاع)، كارت رأي، الرجوع للمحررات، الليلي، والجوال (ورقة من الأسفل، ولا تمرير أفقي من 360 إلى 1440).
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => localStorage.removeItem('kx_recent'));
  const txt = (s) => p.$$eval(s, (L) => L.map((e) => e.textContent.trim()));
  const vis = (s) => p.locator(s).first().isVisible();
  const box = (s) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }, s);
  // ---- الدخول من الشريط العام، والغلاف العام باقٍ
  await p.click('.rail [data-a="kit"]'); await p.waitForSelector('#kx .kxtop');
  assert(await vis('#hd')); assert(await vis('.rail [data-a="kit"]')); assert.strictEqual(await p.locator('#kx .kxside,#kx .kxhd').count(), 0);
  assert.strictEqual(await p.textContent('#kx h1'), 'ماذا ستصمم اليوم؟');
  assert.match(await p.evaluate(() => getComputedStyle(document.querySelector('#kx h1')).fontFamily), /Zenha Head/);
  assert.match(await p.evaluate(() => getComputedStyle(document.querySelector('#kx')).fontFamily), /Hissa Plex/);
  assert.strictEqual(await p.getAttribute('#kxq', 'placeholder'), 'ما الذي ترغب في إنشائه؟');
  assert.strictEqual(await p.locator('#kx .kxrow').count(), 0);
  ok('الصفحة داخل غلاف البرنامج (الرأس والقائمة)، بعنوان «ماذا ستصمم اليوم؟» بخط عناوين زنها، وبحث، ولا «متابعة التصميم» قبل أي استخدام');
  // ---- بدء التصميم
  const order = ['مكتبة القوالب', 'كارت إنجاز', 'شهادة تقدير', 'وصفة من البنك', 'كارت رأي', 'قبل وبعد', 'انتصار بعيد عن الميزان', 'حصاد الشهر', 'ستوري تفاعلي', 'آراء العملاء', 'عميل من خارج النظام', 'هوية العيادة'];
  assert.deepStrictEqual(await txt('#kx .kxapp > span:not(.kxtile)'), order); assert.strictEqual(await p.locator('#kx .kxapp[disabled]').count(), 0);
  const bgs = await p.$$eval('#kx .kxapp .kxtile', (L) => L.map((e) => getComputedStyle(e).backgroundImage)); assert(bgs.every((x) => x.includes('gradient'))); assert(new Set(bgs).size >= 5);
  ok('«بدء التصميم»: 12 أداة (أولها «مكتبة القوالب») بالترتيب، كلها لها محرر، وبلاطات ملونة بتدرّجات لوحة زنها');
  // ---- البحث
  await p.fill('#kxq', 'وصفة'); assert.deepStrictEqual(await txt('#kx .kxapp > span:not(.kxtile)'), ['وصفة من البنك']); assert.strictEqual(await p.textContent('#kxsh2'), 'نتائج البحث');
  await p.fill('#kxq', 'زززز'); assert(await vis('#kx .kxnone')); await p.fill('#kxq', ''); assert.strictEqual(await p.locator('#kx .kxapp').count(), 12);
  ok('البحث يصفّي الأدوات بالاسم والوصف، ويعرض رسالة لو مفيش نتيجة، ويرجع الكل عند المسح');
  // ---- كل أداة تفتح محررها، وتظهر في «متابعة التصميم»
  for (const t of ['card', 'cert', 'rcp', 'ba', 'nsv', 'mon', 'st', 'rev', 'pp', 'id']) {
    await p.click('#kx .kxapp[data-v="' + t + '"]'); await p.waitForSelector('#kx[data-tool="' + t + '"] .kit');
    assert(await vis('#hd')); await p.click('#kx .kxbk'); await p.waitForSelector('#kx .kxtop');
  }
  assert.strictEqual(await p.locator('#kx .kxrc').count(), 4); assert.deepStrictEqual((await txt('#kx .kxrcb strong')), ['هوية العيادة', 'عميل من خارج النظام', 'آراء العملاء', 'ستوري تفاعلي']);
  await p.click('#kx .kxall'); assert.strictEqual(await p.locator('#kx .kxrc').count(), 8); assert.strictEqual(await p.textContent('#kx .kxall'), 'عرض أقل');
  await p.click('#kx .kxdots[data-v="id"]'); assert.strictEqual(await p.locator('#kx .kxrc').count(), 7); assert.strictEqual((await txt('#kx .kxrcb strong'))[0], 'عميل من خارج النظام');
  await p.click('#kx .kxrcb[data-v="pp"]'); await p.waitForSelector('#kx[data-tool="pp"]'); await p.click('#kx .kxbk');
  const rec = await p.evaluate(() => localStorage.getItem('kx_recent')); assert(!/name|code|client/.test(rec));
  ok('كل أداة تفتح محررها داخل الغلاف وترجع بـ«كل أدوات الإبداع»، و«متابعة التصميم» تعرض آخر 4 ثم الكل، والإزالة تعمل، ولا تُحفظ بيانات عملاء');
  // ---- نافذة «إنشاء تصميم»
  await p.focus('#kx .kxnew'); await p.keyboard.press('Enter'); await p.waitForSelector('#kxov:not([hidden])');
  assert.deepStrictEqual(await txt('#kxch .kxitem b'), ['مكتبة القوالب', 'كارت إنجاز', 'شهادة تقدير', 'وصفة من البنك', 'كارت رأي', 'قبل وبعد', 'انتصار بعيد عن الميزان', 'حصاد الشهر', 'ستوري تفاعلي', 'عميل من خارج النظام']);
  assert.strictEqual(await p.evaluate(() => document.activeElement.className), 'kxclose');
  for (let i = 0; i < 14; i++) await p.keyboard.press('Tab'); assert(await p.evaluate(() => !!document.activeElement.closest('.kxdlg')));
  await p.keyboard.press('Shift+Tab'); assert(await p.evaluate(() => !!document.activeElement.closest('.kxdlg')));
  await p.keyboard.press('Escape'); assert(await p.isHidden('#kxov')); assert.strictEqual(await p.evaluate(() => document.activeElement.className), 'kxnew');
  await p.click('#kx .kxnew'); await p.mouse.click(30, 450); assert(await p.isHidden('#kxov'));
  await p.click('#kx .kxnew'); await p.click('#kxch [data-v="ba"]'); await p.waitForSelector('#kx[data-tool="ba"]'); await p.click('#kx .kxbk');
  ok('«إنشاء تصميم»: عشر أدوات بالترتيب، التركيز محبوس، Escape والضغط برّه يقفلوا ويرجع التركيز للزر، والاختيار يفتح المحرر');
  // ---- كارت رأي
  await p.click('#kx .kxapp[data-v="tst"]'); await p.waitForSelector('#kxov:not([hidden])'); assert.strictEqual(await p.textContent('#kxdt'), 'كارت رأي');
  assert(await vis('#kx .kxempty')); await p.click('#kx .kxempty .kxmain'); await p.waitForSelector('#kx[data-tool="rev"]'); await p.click('#kx .kxbk');
  ok('«كارت رأي» يعرض الآراء المأذونة فقط، ومن غيرها رسالة وزر لصفحة الآراء');
  // ---- الليلي، والخروج من القسم
  await p.evaluate(() => document.documentElement.setAttribute('data-dw', 'dark')); await p.waitForTimeout(50);
  assert.notStrictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('#kx .kxsearch')).backgroundColor), 'rgb(255, 255, 255)');
  await p.evaluate(() => document.documentElement.setAttribute('data-dw', 'light'));
  await p.click('.rail [data-a="clients"]'); assert.strictEqual(await p.evaluate(() => document.body.classList.contains('kx')), false); assert.strictEqual(await p.locator('#kx').count(), 0);
  ok('الوضع الليلي يغيّر ألوان الصفحة من رموز الثيم، والخروج للعملاء يرجع البرنامج طبيعي');
  // ---- لا تمرير أفقي
  await p.evaluate(() => DPApp.A.kit());
  for (const w of [1440, 1024, 768, 360]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForSelector('#kx .kxtop'); assert.strictEqual(await p.evaluate(() => document.documentElement.scrollWidth), w, 'عرض ' + w); }
  ok('لا تمرير أفقي في 360 و768 و1024 و1440');
  // ---- الجوال
  await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => DPApp.A.kit()); await p.waitForSelector('#kx .kxtop');
  assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('#kx .kxapps')).gridAutoFlow), 'column');
  assert(await p.evaluate(() => { const g = document.querySelector('#kx .kxapps'); return g.scrollWidth > g.clientWidth; }));
  const tops = await p.$$eval('#kx .kxapp', (L) => [...new Set(L.map((e) => Math.round(e.getBoundingClientRect().top)))]); assert.strictEqual(tops.length, 2);
  await p.click('#kx .kxnew'); const d = await box('#kx .kxdlg'); assert.strictEqual(d[0], 0); assert.strictEqual(d[2], 390); assert.strictEqual(d[1] + d[3], 844); await p.keyboard.press('Escape');
  ok('الجوال: البلاطات في صفين بتمرير أفقي، ونافذة «إنشاء تصميم» ورقة من الأسفل');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات صفحة دخول «الإبداع والسوشيال»');
})().catch((e) => { console.error('✘', e, errs); process.exit(1); });
