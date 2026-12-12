process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// 2.11 (ج4): مواعيد «قبل/بعد التدريب» من وقت التدريب في المحطة ② — المفتاح، والفاصلان القابلان للتعديل، والمعاينة لكل يوم
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180 }); });
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('.a208 .a208mac'); assert.strictEqual(await p.locator('.a211tm').count(), 0);
  ok('بلا ربط بالتدريب لا يظهر صندوق المواعيد');
  await p.click('[data-a="athTrain"]'); await p.waitForSelector('.a211tm .a211pv'); assert.strictEqual((await C()).tmLink, true);
  let pv = await p.textContent('.a211pv'); assert(/قبل 15:30 • بعد 18:45/.test(pv), pv); assert((await p.locator('.a211pv li').count()) === 5, pv);
  ok('تفعيل الربط: المواعيد مفعّلة للعميل الجديد، ومعاينة 5 أيام تدريب (الأحد 17:00، 75 د: قبل 15:30 • بعد 18:45)');
  await p.fill('[data-f="tmPre"]', '60'); await p.press('[data-f="tmPre"]', 'Tab'); await p.waitForFunction(() => /قبل 16:00/.test(document.querySelector('.a211pv').textContent));
  await p.fill('[data-f="tmPost"]', '45'); await p.press('[data-f="tmPost"]', 'Tab'); await p.waitForFunction(() => /بعد 19:00/.test(document.querySelector('.a211pv').textContent));
  ok('الأخصائي يعدّل الفاصلين (قبل 60 د، بعد 45 د) والمعاينة تتحدّث');
  await p.fill('.a208 [data-sch="0,time"]', '07:00'); await p.press('.a208 [data-sch="0,time"]', 'Tab'); await p.waitForFunction(() => /قبل 06:00/.test(document.querySelector('.a211pv').textContent));
  ok('تغيير وقت تدريب الأحد إلى 07:00 يحدّث مواعيده (قبل 06:00)');
  await p.click('[data-a="athTm"]'); await p.waitForFunction(() => !document.querySelector('.a211pv')); assert.strictEqual((await C()).tmLink, false); assert(/متوقف: كل الوجبات بالأوقات المكتوبة/.test(await p.textContent('.a211tm')));
  ok('إيقاف المفتاح يعيد أوقات جدول الوجبات');
  await p.click('[data-a="athTm"]'); await p.waitForSelector('.a211pv'); await p.evaluate(() => DPApp.A.tab('data')); await p.waitForSelector('.a212sum'); assert(/مواعيد قبل\/بعد التدريب من وقته/.test(await p.textContent('.a212sum'))); ok('«البيانات» (ملخص): يذكر أن المواعيد من وقت التدريب');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات مواعيد التدريب 2.11 (ج4)');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
