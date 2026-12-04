// 1.99 المتابعة (البنود 2 و4 و5): النوم من «نظرة عامة» إلى «المتابعة اليومية» مع الالتزام آخر 7 أيام، و«الحضور» فيه «زيارة اليوم» الموحّدة
// والزيارات بتفاصيلها (من «الملف الطبي»)، و«خطة التمرين» تبويب بجانب «الخطة» (مكتبة التمارين والتمرين وقائمة التسوق)، ولا وزن ولا تفضيلات في المتابعة اليومية
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', 'سارة'); await p.press('[data-f="name"]', 'Tab');
  await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur), d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    Object.assign(c, { sex: 'أنثى', age: 30, weight: 70, height: 165, activity: 'متوسط', goal: 'ثبات' }); c.hx = { id: 'x', logs: { [k]: { n: 5, done: 4, water: 6, h: { sleep: 7, sleepQ: 'g' } } }, weights: [[Date.now(), 70]], prefLog: [{ t: 'no', f: 'بامية', ts: Date.now() }] }; });
  const tab = async (t) => { await p.evaluate((t) => DPApp.A.tab(t), t); await p.waitForTimeout(250); }, h3 = () => p.$$eval('main .cfbody h3', (x) => x.map((e) => e.textContent.trim()));
  await tab('ov'); assert(!(await p.$('main .sl174'))); await tab('day'); assert(await p.$('main .cfday .sl174')); assert(/80%/.test(await p.textContent('main .d199adh')));
  const dh = await h3(); assert(!dh.includes('الوزن') && !dh.includes('التفضيلات'), dh.join('|')); assert(await p.$('main .hxdaily .hxday'));
  ok('«المتابعة اليومية»: الالتزام آخر 7 أيام (80%) ومتوسط النوم ويوماً بيوم، بلا الوزن والتفضيلات؛ و«نظرة عامة» بلا النوم');
  await tab('ci'); const ch = await h3(); assert(!ch.some((t) => /مكتبة التمارين|التمرين وقائمة التسوق|الالتزام يوماً بيوم/.test(t)), ch.join('|')); assert(!/الالتزام آخر 7 أيام/.test(await p.textContent('main .cihead')));
  assert(await p.$('main .civisit #mv_d') && await p.$('main .civisit .ad169f')); ok('«الحضور»: «زيارة اليوم» الموحّدة، بلا التمرين ومكتبة التمارين والالتزام يوماً بيوم');
  await p.fill('#mv_w', '69'); await p.fill('#mv_waist', '80'); await p.fill('#mv_note', 'التزام جيد'); await p.click('.civisit .ad169f > summary'); await p.fill('#ad_a', 'نزل نصف كيلو'); await p.click('[data-a="ciVisit"]'); await p.waitForTimeout(300);
  let c = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return { v: c.med.visits, n: c.med.adime, att: c.att, w: c.weight }; });
  assert.strictEqual(c.v.length, 1); assert.strictEqual(c.v[0].w, 69); assert.strictEqual(c.v[0].note, 'التزام جيد'); assert.strictEqual(c.n.length, 1); assert.strictEqual(c.n[0].a, 'نزل نصف كيلو'); assert.strictEqual(c.att.length, 1); assert.strictEqual(+c.w, 69);
  ok('«سجّل الزيارة» يحفظ الحضور والقياسات والملاحظة والملاحظة المنظمة معاً، ويحدّث وزن العميل');
  await p.fill('#mv_d', '2026-01-15'); await p.fill('#mv_note', 'زيارة قديمة'); await p.click('[data-a="ciVisit"]'); await p.waitForTimeout(300);
  const ds = await p.$$eval('main .civs .civ', (x) => x.map((e) => e.dataset.d)); assert.strictEqual(ds.length, 2); assert(ds[0] > ds[1], 'الأحدث أولاً');
  const V0 = p.locator('main .civs .civ').first(); await V0.locator('summary').click(); const t = await V0.locator('.civb').textContent(); assert(/69/.test(t) && /التزام جيد/.test(t) && /نزل نصف كيلو/.test(t));
  assert(/زيارة قديمة/.test(await p.locator('main .civs .civ').nth(1).textContent())); ok('«الزيارات»: كل زيارة بتاريخها (الأحدث أولاً)، و«تفاصيل» تعرض القياسات والملاحظة والملاحظة المنظمة');
  await tab('med'); assert(!(await p.$('main #mv_d')) && !(await p.$('main .ad169'))); assert(await p.$('main .medvto [data-a="tab"][data-v="ci"]')); ok('«الملف الطبي» بلا نموذج الزيارة وجدولها وملاحظاتها، ورابط إليها في «الحضور»');
  await tab('plan'); assert(await p.$('main .cftabs [data-v="wk"], main .cfseg [data-v="wk"]')); await tab('wk'); assert(await p.$('main .wk199 .gym')); assert(/مكتبة التمارين/.test(await p.textContent('main .wk199')));
  ok('«خطة التمرين» تبويب بجانب «الخطة»: التمرين وقائمة التسوق ومكتبة التمارين');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); ok('لا أخطاء في وحدة التحكم');
  console.log('\nنجح', n, 'اختبارات المتابعة 1.99'); await b.close();
})().catch((e) => { console.log('✘', String(e && e.stack || e).slice(0, 1200)); process.exit(1); });
