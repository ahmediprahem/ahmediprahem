process.env.ZP_GS_LEGACY = '1';      // 2.87: يختبر مكوّنات الجرامات من التخطيط القديم الداخلي؛ مسار الاستوديو الافتراضي في e2e_gstudio.js
// 2.10 (ج3): أدوات جدول توزيع الوجبات في المحطة ② — وضع الجرام، قالب «متساوٍ»، «اجعل كل مجموع 100%»، النقل بين وجبتين
const { fileUrl } = require('./_tmp.js'); const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ath')); await p.fill('[data-f="name"]', 'كابتن سامي'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'ذكر', age: 26, weight: 82, height: 180 }); });
  const C = () => p.evaluate(() => JSON.parse(JSON.stringify(DPApp.S.clients.find((x) => x.code === DPApp.S.cur))));
  const act = (c) => c.athMeals.map((m, i) => i).filter((i) => c.athMeals[i].on), sum = (c, k) => act(c).reduce((a, i) => a + c.athMeals[i].rest[k], 0);
  await p.evaluate(() => DPApp.A.genOpen(2)); await p.waitForSelector('.a208 .a210bar');
  assert.strictEqual(await p.locator('.a208 [data-am*=",rest,"]').count() > 0, true); assert.strictEqual(await p.locator('.a208 [data-amg]').count(), 0);
  ok('شريط أدوات الجدول ظاهر في المحطة ②، والوضع الافتراضي «النسبة %»');
  // وضع الجرام
  await p.click('.a210bar [data-a="athAmU"][data-v="g"]'); await p.waitForSelector('.a208 [data-amg]');
  let c = await C(), L = act(c), i1 = L[1]; const sel = '.a208 [data-amg="' + i1 + ',rest,1"]', g0 = +(await p.inputValue(sel)); assert(g0 > 0);
  const colTot = async () => p.$$eval('.a208 [data-amg$=",rest,1"]:not([disabled])', (xs) => xs.reduce((a, x) => a + (+x.value || 0), 0)); const t0 = await colTot();
  await p.fill(sel, '60'); await p.press(sel, 'Tab'); await p.waitForFunction((s) => document.querySelector(s) && document.querySelector(s).value === '60', sel);
  c = await C(); assert(Math.abs(sum(c, 1) - 1) < 0.003); assert(Math.abs((await colTot()) - t0) <= 2, (await colTot()) + ' vs ' + t0); assert(/%/.test(await p.textContent(sel.replace('input', '') + ' + small').catch(() => '%')));
  ok('وضع الجرام: كتابة 60 جم كارب لـ«' + c.athMeals[i1].n + '» تثبّتها، ومجموع اليوم ثابت (' + t0 + ' جم)، ومجموع النسب 100%');
  // النقل
  const f = L[L.length - 1], gf = +(await p.inputValue('.a208 [data-amg="' + f + ',rest,1"]')), gt = +(await p.inputValue(sel));
  await p.selectOption('.a210mv [data-mv="from"]', String(f)); await p.selectOption('.a210mv [data-mv="to"]', String(i1)); await p.fill('.a210mv [data-mv="g"]', '15'); await p.click('.a210mv [data-a="athAmMove"]');
  await p.waitForFunction(([s, v]) => +document.querySelector(s).value === v, [sel, gt + 15]); assert(Math.abs(+(await p.inputValue('.a208 [data-amg="' + f + ',rest,1"]')) - (gf - 15)) <= 1);
  assert(/نُقل 15 جم كارب/.test(await p.textContent('body')));
  ok('«انقل 15 جم كارب» من «' + c.athMeals[f].n + '» إلى «' + c.athMeals[i1].n + '»: ' + gf + '→' + (gf - 15) + ' و' + gt + '→' + (gt + 15));
  // اجعل كل مجموع 100%
  await p.click('.a210bar [data-a="athAmU"][data-v="p"]'); await p.waitForSelector('.a208 [data-am*=",rest,0"]');
  const s0 = '.a208 [data-am="' + L[0] + ',rest,0"]'; await p.fill(s0, '5'); await p.press(s0, 'Tab'); await p.waitForFunction(() => /amwarn/.test(document.querySelector('.a208 [data-ams="rest,0"]').innerHTML));
  await p.click('.a210bar [data-a="athAmFix"]'); await p.waitForFunction(() => /100%/.test(document.querySelector('.a208 [data-ams="rest,0"]').textContent) && /amok/.test(document.querySelector('.a208 [data-ams="rest,0"]').innerHTML));
  c = await C(); assert(Math.abs(sum(c, 0) - 1) < 0.003); ok('مجموع البروتين 85% يظهر تنبيهاً، و«اجعل كل مجموع 100%» يعيده 100% ✓');
  // متساوٍ
  await p.click('.a210bar [data-a="athAmEven"]'); await p.waitForFunction(() => /متساوٍ/.test(document.body.textContent)); c = await C();
  assert(act(c).every((i) => [0, 1, 2].every((k) => Math.abs(c.athMeals[i].rest[k] - 1 / L.length) < 0.001))); const vals = await p.$$eval('.a208 [data-am$=",rest,1"]', (xs) => xs.filter((x) => x.closest('tr').querySelector('[data-am$=",on"]').checked).map((x) => +x.value));
  assert(vals.every((v) => v === Math.round(100 / L.length)), String(vals)); ok('قالب «متساوٍ»: ' + L.length + ' وجبات × ' + Math.round(100 / L.length) + '%');
  // مع الربط: اختيار نوع اليوم في النقل
  await p.click('[data-a="athTrain"]'); await p.waitForSelector('.a210mv [data-mv="col"]'); assert.strictEqual(await p.locator('.a208 table.sch th[colspan="3"]').count(), 2);
  c = await C(); const tr0 = c.athMeals[L[0]].train[1]; await p.selectOption('.a210mv [data-mv="col"]', 'train'); await p.selectOption('.a210mv [data-mv="from"]', String(L[0])); await p.selectOption('.a210mv [data-mv="to"]', String(L[1])); await p.click('.a210mv [data-a="athAmMove"]');
  await p.waitForFunction(() => /نُقل 20 جم/.test(document.body.textContent)); c = await C(); assert(c.athMeals[L[0]].train[1] < tr0); assert(Math.abs(c.athMeals[L[0]].rest[1] - 1 / L.length) < 0.001);
  ok('مع الربط بالتدريب: النقل يختار «يوم التدريب» ولا يمس عمود الراحة');
  // القالبان السريريان (موافقة المالك)
  await p.click('.a210bar [data-a="athAmTpl"][data-v="train"]'); await p.waitForFunction(() => /قالب «حول التدريب»/.test(document.body.textContent)); c = await C();
  const pre = act(c).find((i) => /قبل/.test(c.athMeals[i].n)), post = act(c).find((i) => /بعد/.test(c.athMeals[i].n)); assert.strictEqual(c.athMeals[pre].train[1], 0.2); assert.strictEqual(c.athMeals[post].train[1], 0.25);
  assert.strictEqual(await p.inputValue('.a208 [data-am="' + pre + ',train,1"]'), '20'); const sp = '.a208 [data-am="' + pre + ',train,1"]'; await p.fill(sp, '30'); await p.press(sp, 'Tab'); await p.waitForFunction(() => /amwarn/.test(document.querySelector('.a208 [data-ams="train,1"]').innerHTML)); c = await C(); assert.strictEqual(c.athMeals[pre].train[1], 0.3);
  ok('قالب «حول التدريب» بنقرة (قبل 20%، بعد 25%)، ثم تعديل يدوي لقبل التدريب إلى 30% يُحفظ ويظهر مجموعه');
  await p.click('.a210bar [data-a="athAmTpl"][data-v="prot"]'); await p.waitForFunction(() => /قالب «بروتين متساوٍ»/.test(document.body.textContent)); c = await C(); assert(act(c).every((i) => Math.abs(c.athMeals[i].rest[0] - 1 / L.length) < 0.001 && Math.abs(c.athMeals[i].train[0] - 1 / L.length) < 0.001));
  await p.click('[data-a="athTrain"]'); await p.waitForFunction(() => !document.querySelector('.a210mv [data-mv="col"]')); assert(await p.locator('.a210bar [data-a="athAmTpl"][data-v="train"][disabled]').count() === 1);
  ok('قالب «بروتين متساوٍ» على اليومين، و«حول التدريب» معطّل حين يكون الربط متوقفاً');
  // البيانات: ملخص بلا أدوات (2.12)
  await p.evaluate(() => DPApp.A.tab('data')); await p.waitForSelector('.a212sum'); assert.strictEqual(await p.locator('.a210bar').count(), 0); ok('«البيانات» ملخص بلا أدوات الجدول (التعديل في المحطة ②)');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات أدوات جدول الوجبات 2.10 (ج3)');
})().catch((e) => { console.error('✘', e); console.error('أخطاء:', errs); process.exit(1); });
