// 2.82 حدود الباقة في «زنها Pro»: العملاء النشطين (المؤرشف مش بيتحسب) والطلبات الذكية في الشهر، من الرخصة الموقّعة،
// ومابتشتغلش غير والأسعار ظاهرة، ومش على نسخة المدير. SHOT=مسار للّقطات
const { chromium } = require('playwright'); const assert = require('assert'), fs = require('fs'), path = require('path'), login = require('./auth_helper');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const HTML = fs.readFileSync(path.resolve(__dirname, '../admin.html'));
const CAT = { ok: true, hidden: false, ver: 3, cur: 'EGP', curs: ['EGP'], country: 'EG', durations: [12, 1], vatIncluded: true, founders: { on: false }, methods: [], addons: [],
  plans: [{ id: 'basic', name: 'أساسي', visible: true, buy: true, limits: { clients: 25, ai: 150 }, price: { 1: 399, 12: 3990 } }, { id: 'pro', name: 'احترافي', visible: true, buy: true, limits: { clients: 80, ai: 600 }, price: { 1: 799, 12: 7990 } }] };
(async () => {
  let hidden = false, aiCalls = 0; const dlg = [];
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
  p.on('dialog', (d) => { dlg.push(d.message()); d.dismiss().catch(() => { }); });
  await ctx.route('https://zt.test/**', (r) => {
    const u = new URL(r.request().url()), jj = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
    if (u.pathname === '/api/billing/catalog') return jj(hidden ? { ok: true, hidden: true } : CAT);
    if (u.pathname === '/api/billing/mine') return jj({ ok: true, current: { plan: 'basic', src: 'paid', ends: Math.floor(Date.now() / 1000) + 30 * 86400 }, payments: [] });
    return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
  await ctx.route('**/v1/ai/**', (r) => { aiCalls++; r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await p.goto('https://zt.test/'); await login(p); await p.waitForFunction(() => DPApp.SBP && DPApp.SBP.st().ld === 2);
  const mk = async (name) => { await p.evaluate(() => DPApp.A.new('ex')); await p.fill('[data-f="name"]', name); await p.waitForTimeout(400); };
  await mk('عميل 1'); await mk('عميل 2'); await mk('عميل 3');
  assert.strictEqual(await p.evaluate(() => DPApp.LIM.get()), null, 'نسخة المدير مالهاش حدود'); await mk('عميل 4'); assert.strictEqual(dlg.length, 0);
  // أخصائي بالبريد برخصة «أساسي» فيها حدود صغيرة للاختبار
  await p.evaluate(() => { DPApp.S.mode = 'user'; window.HK = window.HK || {}; window.HK.emx = () => ({ pl: 'basic', lim: { clients: 4, ai: 2 } }); DPApp.S.settings.hx = Object.assign({}, DPApp.S.settings.hx, { relay: 'https://relay.test' }); });
  let L = await p.evaluate(() => DPApp.LIM.get()); assert.deepStrictEqual([L.plan, L.lim.clients, L.src], ['basic', 4, 'paid']);
  const n0 = await p.evaluate(() => DPApp.S.clients.length); await p.evaluate(() => DPApp.A.new('ex'));
  assert(/وصلت لحد باقتك: 4 عميل نشط/.test(dlg[0] || ''), dlg[0]); assert.strictEqual(await p.evaluate(() => DPApp.S.clients.length), n0); assert.strictEqual(await p.evaluate(() => !!DPApp.S.draft), false, 'مافتحش عميل جديد');
  ok('الحد بيشتغل للأخصائي بالبريد بس (المدير من غير حد): عند 4 عملاء نشطين «عميل جديد» بيوقف برسالة وبيعرض الباقات');
  await p.evaluate(() => { const c = DPApp.S.clients[0]; c.arch = { at: Date.now(), note: '' }; }); await mk('عميل 5'); assert.strictEqual(await p.evaluate(() => DPApp.LIM.active()), 4); assert.strictEqual(dlg.length, 1);
  await p.evaluate(() => { DPApp.S.cur = DPApp.S.clients[0].code; DPApp.A.sbUnarch(); }); assert(/وصلت لحد باقتك/.test(dlg[1] || '')); assert(await p.evaluate(() => !!DPApp.S.clients[0].arch), 'مارجعش من الأرشيف فوق الحد');
  ok('العميل المؤرشف مش بيتحسب (أرشفة واحد فتحت مكان)، والرجوع من الأرشيف فوق الحد بيتمنع');
  await p.evaluate(() => DPApp.LIM.ai('/v1/ai/food', { mode: 'meal' })); await p.evaluate(() => DPApp.LIM.ai('/v1/ai/food', { mode: 'meal' })); assert.strictEqual(aiCalls, 2);
  const e3 = await p.evaluate(() => DPApp.LIM.ai('/v1/ai/food', {}).then(() => '', (e) => e.message)); assert(/خلصت الطلبات الذكية في باقتك الشهر ده \(2 طلب\)/.test(e3), e3); assert.strictEqual(aiCalls, 2, 'الطلب التالت ماوصلش المحطة');
  assert.deepStrictEqual(await p.evaluate(() => DPApp.LIM.use()), { m: new Date().toISOString().slice(0, 7), ai: 2 });
  await p.evaluate(() => { DPApp.S.settings.use = { m: '2000-01', ai: 99 }; }); assert.strictEqual(await p.evaluate(() => DPApp.LIM.use().ai), 0, 'العدّاد بيبدأ من الصفر أول الشهر');
  ok('الطلبات الذكية: 2 في الشهر عدّوا، والتالت اتمنع قبل ما يوصل المحطة برسالة واضحة، والعدّاد بيتصفّر أول الشهر');
  await p.evaluate(() => { DPApp.S.settings.use = { m: new Date().toISOString().slice(0, 7), ai: 2 }; DPApp.S.view = 'settings'; DPApp.A.setTab('mysub'); }); await p.waitForSelector('.limuse');
  const u = await p.textContent('.limuse'); assert(/4 \/ 4/.test(u) && /2 \/ 2/.test(u), u); assert.strictEqual(await p.locator('.limbar.full').count(), 2);
  if (SHOT) { await p.evaluate(() => document.querySelector('.sbp').scrollIntoView()); await p.screenshot({ path: SHOT + '/p_lim_1280.png' }); }
  ok('«اشتراكي» بيعرض الاستهلاك مقابل الحد (4/4 عملاء، 2/2 طلب) بشريط أحمر لما يخلص');
  hidden = true; await p.evaluate(() => DPApp.SBP.load()); await p.waitForFunction(() => !DPApp.SBP.on()); assert.strictEqual(await p.evaluate(() => DPApp.LIM.get()), null);
  const d0 = dlg.length; await p.evaluate(() => DPApp.A.new('ex')); assert.strictEqual(dlg.length, d0); assert(await p.evaluate(() => !!DPApp.S.draft));
  ok('لو المالك خبّى الأسعار: مفيش حدود خالص (عشان محدش يتقفل من غير ما يقدر يرقّي)');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.error('✘', e); process.exit(1); });
