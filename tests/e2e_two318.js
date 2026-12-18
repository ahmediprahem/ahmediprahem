// 3.18 (قرار المالك 2026-12-18): نظامان فقط لعمل الخطة — «مسار واستوديو الحصص» و«استوديو الجرامات».
// الخطط الجاهزة والثلاثين نظاماً والخطوات السابقة اتشالت من الواجهة، والخطط القديمة عند العملاء تفضل تتفتح.
// SHOT=<بادئة> يحفظ لقطات.
const assert = require('assert'), path = require('path'), fs = require('fs'), login = require('./auth_helper');
const { chromium } = require('playwright');
process.env.ZP_TWO318 = '1'; process.env.ZP_F297 = '1'; process.env.ZP_G301 = '1';
const SHOT = process.env.SHOT; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const R = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(R, 'worker/site/public/grams-v3.html'), 'utf8');
const FLOW = 'iframe[title="مسار الحصص"]';

(async () => {
  // «زنها»: كارت اختيار الخطة الجاهزة مقفول
  const app = fs.readFileSync(path.join(R, 'src/hissati/app.js'), 'utf8');
  assert(/function rqCard\(compact\) \{\n  return '';/.test(app) && app.indexOf('false && S.rqOpen') > 0, 'كارت/شاشة الخطط الجاهزة لسه في «زنها»');
  ok('«زنها»: كارت «ساعد أخصائيك يختار نظامك» وشاشته مقفولين');

  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), d = await ctx.newPage();
  d.on('pageerror', (e) => errs.push(e.message)); d.on('dialog', (x) => x.accept());
  await d.goto('file://' + path.join(R, 'admin.html')); await login(d);
  await d.evaluate((html) => { const o = window.fetch.bind(window); window.fetch = (u, x) => u === '/grams-v3.html' ? Promise.resolve(new Response(html)) : u === '/api/grams-foods' ? Promise.resolve(new Response('{"foods":[]}')) : o(u, x); }, html);
  const C = (js) => d.evaluate((js) => new Function('c', js)(DPApp.S.clients.find((x) => x.code === DPApp.S.cur)), js);
  const visible = (sel) => d.locator(sel).evaluateAll((a) => a.filter((e) => e.offsetParent !== null).length);
  const closeFlow = async () => { const fr = await (await d.$(FLOW)).contentFrame(); await fr.locator('footer button', { hasText: 'إلغاء الخطة' }).click(); await d.waitForSelector(FLOW, { state: 'detached' }); await d.waitForTimeout(200); };

  // 1) القائمة والمكتبة والبحث من غير «الخطط الجاهزة»
  await d.evaluate(() => DPApp.A.home()); await d.waitForTimeout(300);
  assert.strictEqual(await d.locator('aside :text("الخطط الجاهزة")').count(), 0, '«الخطط الجاهزة» لسه في القائمة');
  assert(await d.locator('aside :text("بنك الوجبات")').count() > 0, '«بنك الوجبات» اختفى');
  await d.evaluate(() => DPApp.A.nav('ready')); await d.waitForTimeout(300);
  assert.strictEqual(await d.evaluate(() => DPApp.S.view), 'bank', 'صفحة «الخطط الجاهزة» لسه بتفتح');
  assert.strictEqual(await d.locator('.secnav [data-v="ready"]').count(), 0);
  assert.strictEqual(await d.evaluate(() => typeof HQ_PAGES === 'undefined' ? 0 : HQ_PAGES.filter((x) => x[2] === 'ready').length), 0, 'البحث لسه فيه «الخطط الجاهزة»');
  if (SHOT) await d.screenshot({ path: SHOT + '_bank.png' });
  ok('القائمة والمكتبة والبحث: «الخطط الجاهزة» اتشالت، وأي رابط قديم ليها بيفتح «بنك الوجبات»');

  // 2) عميل حصص جديد: «خطة جديدة» تفتح مسار الحصص مباشرة (من غير «كيف تبدأ؟»)
  await d.evaluate(() => DPApp.A.genNew()); await d.waitForSelector('[data-f="name"]');
  await d.fill('[data-f="name"]', 'عميلة حصص'); await d.press('[data-f="name"]', 'Tab');
  await C("Object.assign(c,{sex:'أنثى',age:32,weight:82,height:163});");
  await d.evaluate(() => DPApp.A.tab('gen')); await d.waitForTimeout(400);
  assert.strictEqual(await visible('[data-a="f297Old"]'), 0, 'رابط «الخطوات السابقة» للحصص لسه ظاهر');
  if (SHOT) await d.screenshot({ path: SHOT + '_ex_gen.png' });
  await d.evaluate(() => DPApp.A.newPlan()); await d.waitForSelector(FLOW, { timeout: 15000 });
  assert.strictEqual(await d.locator('.st170').count(), 0, '«كيف تبدأ؟» لسه بتظهر');
  let f = await (await d.$(FLOW)).contentFrame(); await f.waitForSelector('main h1'); assert.strictEqual(await f.textContent('main h1'), 'الاحتياج اليومي');
  if (SHOT) await d.screenshot({ path: SHOT + '_ex_flow.png' });
  ok('عميل الحصص: «خطة جديدة» بتفتح مسار الحصص على «الاحتياج اليومي» مباشرة، ومفيش «كيف تبدأ؟» ولا «الخطوات السابقة»');
  await closeFlow();

  // 3) «نافذة الأخصائي» (الثلاثين نظاماً) اتقفلت
  await d.evaluate(() => DPApp.A.tab('pw')); await d.waitForTimeout(300);
  assert.strictEqual(await d.evaluate(() => DPApp.S.tab), 'gen', 'تبويب «نافذة الأخصائي» لسه بيفتح');
  await d.evaluate(() => { DPApp.S.tab = 'pw'; DPApp.A.tab('plan'); }); await d.waitForTimeout(300);
  assert.strictEqual(await d.locator('main :text("نافذة الأخصائي")').count(), 0, 'زرار «نافذة الأخصائي» لسه ظاهر');
  assert.strictEqual(await d.locator('main :text("30 نظاماً")').count(), 0);
  ok('«نافذة الأخصائي» والثلاثين نظاماً: التبويب اتشال وأي فتح ليه بيرجع «توليد الخطة»');

  // 4) زرار «أنشئ الخطة» القديم (genOpen) بيمر على نفس المدخل الجديد
  await d.evaluate(() => { const bt = document.createElement('button'); bt.dataset.a = 'genOpen'; bt.dataset.v = '1'; bt.id = 'x318'; document.querySelector('main').appendChild(bt); });
  await d.click('#x318'); await d.waitForSelector(FLOW, { timeout: 15000 });
  assert.strictEqual(await d.locator('.st170').count(), 0); ok('أزرار «أنشئ الخطة» القديمة بتفتح مسار الحصص مباشرة'); await closeFlow();

  // 5) عميل حصص بخطة قديمة: الخطة تفضل ظاهرة، و«خطة جديدة» تفتح المسار الجديد
  await C('c.plan = E.planWeek(ec(c), D); delete c.plan.flow295; save();').catch(async () => { await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.plan = { days: [{ slots: [] }] }; }); });
  await d.evaluate(() => DPApp.A.tab('plan')); await d.waitForTimeout(400);
  assert(await C('return !!(c.plan && c.plan.days);'), 'الخطة القديمة اتمسحت');
  await d.evaluate(() => DPApp.A.newPlan()); await d.waitForSelector(FLOW, { timeout: 15000 });
  f = await (await d.$(FLOW)).contentFrame(); await f.waitForSelector('main h1');
  assert.strictEqual(await f.textContent('main h1'), 'الاحتياج اليومي');
  ok('عميل بخطة قديمة: خطته موجودة، و«خطة جديدة» بتفتح المسار الجديد (الحفظ بيأرشف القديمة)'); await closeFlow();

  // 6) أزرار «اختر من البنك» اتقفلت وبتحوّل للمدخل الجديد
  await d.evaluate(() => DPApp.A.genBank()); await d.waitForSelector(FLOW, { timeout: 15000 });
  ok('«اختر خطة من البنك» القديمة بتفتح مسار الحصص بدل الخطط الجاهزة'); await closeFlow();

  // 7) عميل جرامات: «خطة جديدة» تفتح استوديو الجرامات، ومفيش «الخطوات السابقة»
  await d.evaluate(() => DPApp.A.new('ath')); await d.waitForSelector('#atg');
  for (const [k, v] of [['name', 'عميل جرامات'], ['age', '32'], ['weight', '80'], ['height', '175']]) await d.fill(`[data-f="${k}"]`, v);
  await d.press('[data-f="height"]', 'Tab');
  await d.evaluate(() => DPApp.A.newPlan());
  await d.waitForSelector('#g3shell iframe', { timeout: 15000 });
  assert.strictEqual(await d.locator('.st170').count(), 0);
  if (SHOT) await d.screenshot({ path: SHOT + '_g_studio.png' });
  await d.click('#g3shell > button'); await d.waitForSelector('#g3shell', { state: 'detached' });
  await d.evaluate(() => DPApp.A.tab('gen')); await d.waitForTimeout(600);
  if (await d.$('#g3shell')) { await d.click('#g3shell > button'); await d.waitForSelector('#g3shell', { state: 'detached' }); }
  assert.strictEqual(await visible('[data-a="g303Old"]'), 0, 'رابط «الخطوات السابقة» للجرامات لسه ظاهر');
  ok('عميل الجرامات: «خطة جديدة» بتفتح استوديو الجرامات، ومفيش «كيف تبدأ؟» ولا «الخطوات السابقة»');

  // 8) الرجوع للواجهة السابقة بالمفتاح (للاختبارات القديمة بس)
  await d.evaluate(() => { localStorage.setItem('zp_two318', '0'); DPApp.A.home(); }); await d.waitForTimeout(300);
  assert(await d.locator('aside :text("الخطط الجاهزة")').count() > 0, 'المفتاح مش بيرجّع الواجهة السابقة');
  ok('zp_two318=0 بيرجّع الواجهة السابقة (للاختبارات القديمة)');

  assert.deepStrictEqual(errs, [], 'أخطاء في الصفحة: ' + errs.join(' | '));
  await b.close(); console.log('\n' + n + ' فحص ناجح');
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
