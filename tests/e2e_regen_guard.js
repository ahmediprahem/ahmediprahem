// 0.63 (المرحلة 1 من خارطة مسار التوليد): الجنس بلا اختيار مسبق ومطلوب قبل الحساب والتوليد،
// وإعادة التوليد تؤكد قبل استبدال خطة فيها تعديلات يدوية وتحفظ الخطة السابقة في «الإصدارات»، وتحذير BMR لا يظهر في الحساب التلقائي العادي.
const { fileUrl } = require('./_tmp.js');
const { chromium } = require('playwright'); const assert = require('assert'), path = require('path'), login = require('./auth_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(fileUrl(path.resolve(__dirname, '../admin.html'))); await login(p);
  const C = () => p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || (DPApp.S.draft && DPApp.S.draft.code === DPApp.S.cur ? DPApp.S.draft : null); return c ? JSON.parse(JSON.stringify(c)) : null; });
  const toastHas = (t) => p.waitForSelector('.toast:has-text("' + t + '")', { timeout: 4000 });
  const versions = () => p.evaluate(() => DPApp.S.versions.length);
  let dialogs = [], answer = false; p.on('dialog', async (d) => { dialogs.push(d.message()); if (answer) await d.accept(); else await d.dismiss(); });
  // ---- 1) الجنس فارغ بشارة «مطلوب»، ولا أرقام ولا توليد قبله
  await p.click('.rail [data-a="new"][data-v="ex"]'); await p.waitForSelector('[data-f="age"]');
  const sx = await p.evaluate(() => { const s = document.querySelector('main [data-f="sex"]'); return [s.value, !!s.closest('.need'), !!s.parentNode.querySelector('.needb')]; });
  assert.deepStrictEqual(sx, ['', true, true], 'الجنس: ' + JSON.stringify(sx)); assert.strictEqual((await C()).sex, '');
  await p.fill('[data-f="name"]', 'منى'); await p.press('[data-f="name"]', 'Tab');
  await p.fill('[data-f="age"]', '35'); await p.fill('[data-f="weight"]', '92'); await p.fill('[data-f="height"]', '160'); await p.press('[data-f="height"]', 'Tab');
  await p.selectOption('[data-f="activity"]', { index: 1 }); await p.selectOption('[data-f="goal"]', { index: 2 }); await p.waitForTimeout(200);
  let tg = await p.textContent('#tg'); assert(/حدّد الجنس/.test(tg) && !/TDEE/.test(tg), tg);
  await p.click('main [data-a="gen"]'); await toastHas('حدّد الجنس أولاً'); assert(!(await C()).plan, 'وُلّدت خطة بلا جنس');
  assert.strictEqual(await p.evaluate(() => document.activeElement && document.activeElement.dataset.f), 'sex', 'التركيز على حقل الجنس');
  ok('عميل جديد: الجنس فارغ بشارة «مطلوب»، والسعرات لا تظهر، و«ولّد» يرفض ويضع المؤشر على الجنس');
  await p.selectOption('[data-f="sex"]', 'أنثى'); await p.waitForTimeout(250);
  assert.strictEqual(await p.locator('main [data-f="sex"] option[value=""]').count(), 0, 'بقي «— اختر —»');
  tg = await p.textContent('#tg'); assert(/TDEE/.test(tg), tg);
  const T = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); return DPEngine.targets(Object.assign({}, c, { keywords: [] }), DATA); });
  assert(Math.round(T.bmr) === Math.round(10 * 92 + 6.25 * 160 - 5 * 35 - 161), 'معادلة المرأة: ' + T.bmr);
  ok('بعد اختيار «أنثى» تزول الشارة وتظهر الأرقام بمعادلة المرأة (BMR ' + Math.round(T.bmr) + ')');
  // ---- 2) تحذير BMR: لا يظهر في الحساب التلقائي (العجز محكوم بتحذيراته)، ويبقى للسعرات اليدوية
  assert(T.kcal < T.bmr && !T.warnings.some((w) => /BMR/.test(w)), 'تحذير BMR في الحساب التلقائي: ' + T.warnings);
  const T2 = await p.evaluate(() => DPEngine.targets({ sex: 'أنثى', age: 35, weight: 92, height: 160, activity: DATA.settings.activity[0][0], goal: DATA.settings.goals[2][0], kcalManual: 1300 }, DATA));
  assert(T2.warnings.some((w) => /BMR/.test(w)), 'اختفى التحذير مع السعرات اليدوية');
  ok('تحذير «أقل من BMR» لا يتكرر في الحالات التلقائية العادية، ويبقى عند كتابة سعرات يدوية');
  // ---- 3) إعادة التوليد بلا تعديلات: بلا سؤال
  await p.click('main [data-a="gen"]'); await p.waitForSelector('.pnav'); await p.waitForTimeout(400);
  const p1 = (await C()).plan; assert(p1 && p1._sig, 'لم تُختم الخطة الجديدة');
  await p.click('.pbar [data-a="gen"]'); await p.waitForTimeout(500);
  assert.strictEqual(dialogs.length, 0, 'سؤال بلا تعديلات: ' + dialogs); assert.strictEqual(await versions(), 0, 'نسخة بلا داعٍ');
  ok('إعادة التوليد لخطة لم تُعدَّل تتم مباشرة بلا سؤال ولا نسخة زائدة');
  // ---- 4) تعديل كمية في يوم ثم إعادة التوليد: سؤال؛ الرفض يبقي الخطة، والقبول يحفظها في الإصدارات أولاً
  await p.click('.pnav [data-v="0"]'); await p.waitForSelector('input.le'); const le = p.locator('input.le').first(); const v0 = +(await le.inputValue());
  await le.fill(String(v0 + 1)); await le.press('Tab'); await p.waitForTimeout(500);
  const edited = (await C()).plan;
  answer = false; await p.click('.pbar [data-a="gen"]'); await p.waitForTimeout(500);
  assert.strictEqual(dialogs.length, 1, 'لم يُسأل'); assert(/تعديلات يدوية/.test(dialogs[0]) && /الإصدارات/.test(dialogs[0]), dialogs[0]);
  assert.strictEqual(JSON.stringify((await C()).plan.days), JSON.stringify(edited.days), 'الرفض غيّر الخطة'); assert.strictEqual(await versions(), 0);
  ok('بعد تعديل كمية: «إعادة توليد» يسأل أولاً، والرفض يبقي الخطة كما هي');
  answer = true; await p.click('.pbar [data-a="gen"]'); await toastHas('حُفظت الخطة السابقة'); await p.waitForTimeout(300);
  assert.strictEqual(dialogs.length, 2); assert.strictEqual(await versions(), 1, 'لم تُحفظ نسخة');
  const vs = await p.evaluate(() => DPApp.S.versions.map((v) => [v.note, JSON.stringify(v.plan.days)]));
  assert(/تلقائية قبل إعادة التوليد/.test(vs[0][0]), vs[0][0]); assert.strictEqual(vs[0][1], JSON.stringify(edited.days), 'النسخة ليست الخطة المعدّلة');
  const p3 = (await C()).plan; assert(p3._sig && p3.generated !== edited.generated, 'لم تُستبدل الخطة');
  ok('القبول يحفظ الخطة المعدّلة في «الإصدارات» باسم «نسخة تلقائية قبل إعادة التوليد» ثم يولّد خطة جديدة مختومة');
  // ---- 5) الاسترجاع من الإصدارات يعيد التعديلات
  await p.click('[data-a="tab"][data-v="ver"]'); await p.click('[data-a="vopen"]'); await p.waitForTimeout(400);
  assert.strictEqual(JSON.stringify((await C()).plan.days), JSON.stringify(edited.days), 'الاسترجاع لم يُعد التعديل');
  ok('«الإصدارات» تسترجع الخطة المعدّلة كما كانت');
  // ---- 6) عميل الجرامات: الجنس مطلوب أيضاً
  await p.click('.rail [data-a="new"][data-v="ath"]'); await p.waitForSelector('#atg'); assert.strictEqual((await C()).sex, '', 'رياضي بجنس مسبق');
  ok('عميل الجرامات الجديد بلا جنس مسبق');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n);
})().catch((e) => { console.log('✘', e.message); process.exit(1); });
