process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// واجهة الماكروز اليدوية للرياضي — منذ 2.12 في المحطة ② (البيانات ملخص): الافتراضي «حسب المرحلة»، التحويل عند تغيير الوحدة، أساس الكتلة الخالية، السعرات الثابتة والتعديل، ظهور الطريقة في ملخص الخطة، والرجوع لقيم المرحلة.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
const ADMIN = fileUrl(path.resolve(__dirname, '../admin.html')); let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1400, height: 1000 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(ADMIN); await login(p);
  const C = () => p.evaluate(() => { const c = DPApp.S.clients.filter((x) => x.code === DPApp.S.cur)[0]; return JSON.parse(JSON.stringify(c)); });
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن يدوي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 28, height: 178, weight: 80, trainLink: true }); DPApp.A.genOpen(2); }); await p.waitForSelector('.a208 .a208mac');
  await p.selectOption('.a208 [data-f="phase"]', 'تنشيف'); await p.waitForFunction(() => /حسب المرحلة \(تنشيف\)/.test(document.querySelector('.a208tip').textContent));
  let c = await C(); assert(c.macroMode !== 'manual'); assert.strictEqual(await p.inputValue('.a208 [data-f="pVal"]'), '2.4'); assert.strictEqual(await p.locator('[data-a="athMacReset"]').count(), 0);
  ok('الافتراضي «حسب المرحلة»: قيم المرحلة ظاهرة (بروتين 2.4 جم/كجم في التنشيف) بلا رجوع يدوي');
  await p.click('[data-a="athUnit"][data-v="p|pct"]'); await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).pMode === 'pct');
  c = await C(); assert.deepStrictEqual([c.macroMode, c.pMode, c.fMode, c.fVal, c.kcalMode], ['manual', 'pct', 'gkg', 0.8, 'phase']); assert(c.pVal > 15 && c.pVal < 45, String(c.pVal));
  await p.click('[data-a="athUnit"][data-v="p|gkg"]'); await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).pMode === 'gkg'); c = await C(); assert(Math.abs(c.pVal - 2.4) <= 0.15, String(c.pVal));
  ok('تغيير وحدة البروتين يحوّل إلى «يدوي» بقيم المرحلة، والتحويل بين جم/كجم والنسبة % يحافظ على الجرامات تقريباً (2.4 ← % ← ' + c.pVal + ')');
  assert.strictEqual(await p.locator('.a208 [data-f="pBase"]').count(), 0);
  await p.evaluate(() => document.querySelectorAll('.a208adv').forEach((d) => { d.open = true; })); await p.fill('.a208 [data-f="bf"]', '20'); await p.press('.a208 [data-f="bf"]', 'Tab'); await p.waitForSelector('.a208 [data-f="pBase"]');
  await p.selectOption('.a208 [data-f="pBase"]', 'ffm'); await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).pBase === 'ffm'); c = await C(); assert(Math.abs(c.pVal - 3.0) <= 0.1, String(c.pVal));
  await p.fill('.a208 [data-f="pVal"]', '2.5'); await p.press('.a208 [data-f="pVal"]', 'Tab'); await p.waitForFunction(() => +DPApp.S.clients.find((x) => x.code === DPApp.S.cur).pVal === 2.5);
  ok('مع نسبة الدهون يظهر أساس «الكتلة الخالية» وتتحول القيمة (2.4 وزن ≈ 3.0 خالية)، ثم 2.5 خالية');
  await p.click('[data-a="athKcal"][data-v="fixed"]'); await p.waitForSelector('.a208 [data-f="kcalTrain"]'); c = await C(); assert(c.kcalTrain > 1500 && c.kcalRest > 1200 && c.kcalTrain >= c.kcalRest);
  await p.fill('.a208 [data-f="kcalTrain"]', '2600'); await p.press('.a208 [data-f="kcalTrain"]', 'Tab'); await p.waitForSelector('.a208 [data-f="kcalRest"]'); await p.fill('.a208 [data-f="kcalRest"]', '2200'); await p.press('.a208 [data-f="kcalRest"]', 'Tab');
  await p.waitForFunction(() => +DPApp.S.clients.find((x) => x.code === DPApp.S.cur).kcalRest === 2200);
  const kc = await p.$$eval('.a212s .a212d span', (xs) => xs.map((x) => +x.textContent)); assert(kc.every((k) => k === 2600 || k === 2200) && kc.includes(2600) && kc.includes(2200), String(kc));
  await p.click('[data-a="athKcal"][data-v="adj"]'); await p.waitForSelector('.a208 [data-f="kcalAdj"]'); assert.strictEqual(await p.inputValue('.a208 [data-f="kcalAdj"]'), '-20');
  await p.fill('.a208 [data-f="kcalAdj"]', '-12'); await p.press('.a208 [data-f="kcalAdj"]', 'Tab'); await p.waitForFunction(() => +DPApp.S.clients.find((x) => x.code === DPApp.S.cur).kcalAdj === -12);
  ok('السعرات يدوياً: ثابتة لأيام التدريب والراحة (2600/2200 في شريط الأيام) أو بنسبة تعديل (تبدأ بنسبة المرحلة −20%)');
  await p.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); DPApp.A.gen(); }); await p.waitForSelector('.pnav button'); const sum = await p.textContent('main');
  assert(sum.includes('الماكروز') && sum.includes('2.5 جم/كجم كتلة خالية') && sum.includes('سعرات -12%'), sum.slice(0, 600));
  ok('ملخص الخطة يذكر الطريقة اليدوية والبروتين لكل كجم وزن ولكل كجم كتلة خالية');
  await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('[data-a="athMacReset"]'); await p.click('[data-a="athMacReset"]'); await p.waitForFunction(() => DPApp.S.clients.find((x) => x.code === DPApp.S.cur).macroMode !== 'manual');
  assert(/حسب المرحلة/.test(await p.textContent('.a208tip'))); ok('«رجوع لقيم المرحلة» يعيد الحساب التلقائي');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم'); console.log('\nنجح', n, 'اختبارات واجهة الماكروز اليدوية'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); console.log('أخطاء:', JSON.stringify(errs).slice(0, 400)); process.exit(1); });
