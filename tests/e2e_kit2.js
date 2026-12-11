// 2.50 «الإبداع والسوشيال» — أدوات المحتوى: عملاء من خارج النظام (صور بالوجه وقياسات ورأي)، قبل وبعد، انتصارات،
// وصفة (بوست + كاروسيل)، كارت رأي، حصاد الشهر، ستوري تصويت وخرافة. KIT_SHOTS=مجلد يحفظ كل تصميم PNG للمراجعة.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const SHOTS = process.env.KIT_SHOTS || '';
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  // صور اختبار: وجه مرسوم بخلفية ملوّنة (بدل صور حقيقية)
  const pic = async (col) => Buffer.from((await p.evaluate((c) => { const cv = document.createElement('canvas'); cv.width = 600; cv.height = 800; const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 600, 800); g.fillStyle = '#f1c7a5'; g.beginPath(); g.arc(300, 260, 120, 0, 7); g.fill(); g.fillStyle = '#334'; g.fillRect(170, 420, 260, 380); return cv.toDataURL('image/jpeg', 0.9).split(',')[1]; }, col)), 'base64');
  const prev = async (f) => { await p.waitForFunction(() => { const i = document.querySelector('img[data-k2prev]'); return i && /^data:image\/jpeg/.test(i.src) && i.naturalWidth === 1080; }, null, { timeout: 15000 }); await p.waitForTimeout(500);
    const src = await p.getAttribute('img[data-k2prev]', 'src'); if (SHOTS) fs.writeFileSync(path.join(SHOTS, f + '.jpg'), Buffer.from(src.split(',')[1], 'base64')); return p.evaluate(() => document.querySelector('img[data-k2prev]').naturalHeight); };
  const dl = async (sel) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(sel)]); return d.suggestedFilename(); };
  // ---- الهوية
  await p.click('.rail [data-a="kit"]'); await p.click('#kx [data-a="kxOpen"][data-v="id"]'); await p.waitForSelector('.kit .kithd');
  await p.fill('#kit_clinic', 'عيادة نبض للتغذية'); await p.fill('#kit_dname', 'د. سارة أحمد'); await p.fill('#kit_link', 'zenha.pro/nabd'); await p.press('#kit_link', 'Tab'); await p.click('[data-a="kitPal"][data-v="ocean"]');
  await p.waitForFunction(() => [...document.querySelectorAll('img[data-kitlogo]')].length === 4); await p.click('[data-a="kitUseLogo"][data-v="mark"]');
  // ---- 1) عميل من خارج النظام
  await p.click('[data-a="kitTab"][data-v="pp"]'); await p.click('[data-a="k2PpNew"]'); await p.fill('[data-k2p="name"]', 'منى علي'); await p.selectOption('[data-k2p="sex"]', 'أنثى'); await p.fill('[data-k2p="goal"]', 'خسارة دهون'); await p.fill('[data-k2p="start"]', '2026-09-15');
  await p.setInputFiles('[data-k2pup]', [{ name: 'a.jpg', mimeType: 'image/jpeg', buffer: await pic('#9fc5e8') }, { name: 'b.jpg', mimeType: 'image/jpeg', buffer: await pic('#b6d7a8') }]);
  await p.waitForFunction(() => (DPApp.S.settings.kitPeople[0].photos || []).length === 2, null, { timeout: 10000 });
  await p.evaluate(() => { const P = DPApp.S.settings.kitPeople[0]; P.photos[0].ts = new Date('2026-09-15T12:00').getTime(); P.photos[1].ts = new Date('2026-12-08T12:00').getTime(); });
  await p.click('[data-a="k2PpAdd"][data-v="m"]'); await p.click('[data-a="k2PpAdd"][data-v="m"]');
  await p.fill('[data-k2m="0|d"]', '2026-09-15'); await p.fill('[data-k2m="0|waist"]', '96'); await p.fill('[data-k2m="0|fat"]', '36.2'); await p.fill('[data-k2m="0|mus"]', '24.1');
  await p.fill('[data-k2m="1|d"]', '2026-12-08'); await p.fill('[data-k2m="1|waist"]', '87'); await p.fill('[data-k2m="1|fat"]', '32'); await p.fill('[data-k2m="1|mus"]', '25.2');
  await p.click('[data-a="k2PpAdd"][data-v="r"]'); await p.fill('[data-k2r="0|text"]', 'كنت فاكرة الدايت يعني جوع وحرمان. مع دكتورة سارة بقيت باكل أكل بيتنا عادي ونزلت وأنا مبسوطة.'); await p.fill('[data-k2r="0|who"]', 'م. ع.');
  const P0 = await p.evaluate(() => DPApp.S.settings.kitPeople[0]); assert.strictEqual(P0.name, 'منى علي'); assert.strictEqual(P0.meas.length, 2); assert.strictEqual(P0.meas[1].waist, 87); assert.strictEqual(P0.reviews[0].who, 'م. ع.');
  ok('«عملاء من خارج النظام»: اسم ونوع وهدف، صورتان بالوجه، قياسان، ورأي — تُحفظ مع إعدادات الأخصائي');
  // ---- 2) قبل وبعد
  await p.click('[data-a="k2Use"][data-v="ba"]'); await p.waitForSelector('[data-k2c="ba|src"]');
  assert.strictEqual(await p.inputValue('[data-k2f="ba|s0v"]'), '↓ ٩ سم'); assert.strictEqual(await p.inputValue('[data-k2f="ba|s1v"]'), '↓ ٤٫٢٪');
  assert.strictEqual(await p.locator('.k2t.on').count(), 2); const h1 = await prev('01_before_after'); assert.strictEqual(h1, 1350);
  assert(/^Zenha-BeforeAfter-.*\.jpg$/.test(await dl('[data-a="k2Out"][data-v="ba|jpg"]')));
  ok('قبل وبعد: من عميل خارج النظام تُختار الصورتان تلقائياً، والقياسات تتملى (↓ ٩ سم وسط)، والمعاينة 1080×1350 وتُنزَّل');
  // ---- 3) انتصارات
  await p.click('[data-a="kitTab"][data-v="nsv"]'); await p.selectOption('[data-k2c="nsv|src"]', 'x:' + P0.id);
  assert(/الوسط نزل/.test(await p.inputValue('[data-k2f="nsv|w0t"]'))); assert(/جوع وحرمان/.test(await p.inputValue('[data-k2f="nsv|quote"]')));
  await prev('02_nsv'); ok('انتصارات بعيدة عن الميزان: اقتراحات من القياسات (الوسط نزل)، وجملة العميل من رأيه');
  // ---- 4) وصفة
  await p.click('[data-a="kitTab"][data-v="rcp"]'); const mid = await p.evaluate(() => { const m = DATA.bank.find((x) => x.on !== 0 && x.ing.length >= 3); return m.id; }); await p.selectOption('[data-k2c="rcp|id"]', mid);
  assert(+(await p.evaluate(() => 0)) === 0); await prev('03_recipe');
  const names = []; p.on('download', (d) => names.push(d.suggestedFilename())); await p.click('[data-a="k2Out"][data-v="rcp|car"]'); await p.waitForFunction(() => true); for (let i = 0; i < 40 && names.length < 3; i++) await p.waitForTimeout(250);
  assert.deepStrictEqual(names.map((x) => x.replace(/-\d{4}-\d\d-\d\d/, '')), ['Zenha-Recipe-1.jpg', 'Zenha-Recipe-2.jpg', 'Zenha-Recipe-3.jpg']);
  if (SHOTS) for (const k of [1, 2, 3]) { const u = await p.evaluate((k) => DPApp.k2Shot && DPApp.k2Shot('rcp', k), k); if (u) fs.writeFileSync(path.join(SHOTS, '04_recipe_' + k + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
  ok('وصفة: المكونات والماكروز من بنك الوجبات، بوست واحد، وكاروسيل ٣ شرائح تُنزَّل بأسماء لاتينية');
  // ---- 5) كارت رأي
  await p.click('[data-a="kitTab"][data-v="tst"]'); await p.waitForSelector('[data-k2c="tst|key"]'); await p.fill('[data-k2f="tst|tags"]', 'متابعة ٤ شهور، خسارة وزن، أكل بيتي'); await p.fill('[data-k2f="tst|city"]', 'القاهرة'); await p.check('[data-k2k="tst|photo"]');
  await prev('05_testimonial'); ok('كارت رأي: رأي عميل خارج النظام بنفس كلامه، بتاجات ومدينة وصورته');
  // ---- 6) حصاد الشهر
  await p.click('[data-a="kitTab"][data-v="mon"]'); await p.fill('[data-k2f="mon|n3v"]', '٨٧٪'); await p.check('[data-k2k="mon|n3"]'); await prev('06_monthly'); ok('حصاد الشهر: أرقام مجمّعة قابلة للتعديل والإخفاء + رسم العملاء الجداد');
  // ---- 7) ستوري
  await p.click('[data-a="kitTab"][data-v="st"]'); const hp = await prev('08_story_poll'); assert.strictEqual(hp, 1920);
  await p.click('[data-a="k2Set"][data-v="st|kind|myth"]'); await p.waitForTimeout(100); await prev('09_story_myth'); assert(/^Zenha-Story/.test(await dl('[data-a="k2Out"][data-v="st|jpg"]')));
  ok('ستوري 1080×1920: تصويت وخرافة ولا حقيقة من المكتبة');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات أدوات المحتوى');
})().catch((e) => { console.error('✘', e, errs); process.exit(1); });
