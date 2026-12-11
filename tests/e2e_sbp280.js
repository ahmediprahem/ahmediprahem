// 2.80 «اشتراكي» في إعدادات زنها Pro: مخفي لو الأسعار مخفية، ولو ظاهرة بيعرض الخطط بالعملة والمدة ووسائل الدفع، والشراء مقفول («الدفع بيتفتح قريباً»)
const { chromium } = require('playwright'); const assert = require('assert'), fs = require('fs'), path = require('path'), login = require('./auth_helper');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const HTML = fs.readFileSync(path.resolve(__dirname, '../admin.html'));
const P = (o) => Object.assign({ visible: true, highlight: false, buy: true, badge: '', support: '', points: [] }, o);
const CAT = (cur) => {
  const pr = { EGP: { basic: [399, 1139, 2149, 3990], pro: [799, 2279, 4299, 7990] }, SAR: { basic: [99, 285, 535, 990], pro: [199, 569, 1075, 1990] } }[cur], m = (a) => ({ 1: a[0], 3: a[1], 6: a[2], 12: a[3] });
  return { ok: true, hidden: false, preview: 1, ver: 2, cur, curs: ['EGP', 'SAR', 'USD'], country: 'EG', durations: [12, 6, 3, 1], trialDays: 14, vatIncluded: true, contactWa: '0100 000 0000', founders: { on: false },
    plans: [P({ id: 'free', name: 'بداية', limits: { clients: 3, ai: 20, coffeeHours: 0, seats: 1 }, price: {} }), P({ id: 'basic', name: 'أساسي', limits: { clients: 25, ai: 150, coffeeHours: 2, seats: 1 }, price: m(pr.basic) }),
      P({ id: 'pro', name: 'احترافي', badge: 'الأكثر اختياراً', highlight: true, limits: { clients: 80, ai: 600, coffeeHours: 10, seats: 1 }, points: ['«زنها بودي» لتحليل InBody'], price: m(pr.pro) }), P({ id: 'clinic', name: 'عيادة', buy: false, limits: { clients: 250, ai: 2000, coffeeHours: 30, seats: 3 }, price: {} })],
    addons: [{ id: 'clients10', name: '+10 عملاء نشطين', kind: 'monthly', price: cur === 'SAR' ? 25 : 99 }], methods: cur === 'EGP' ? [{ id: 'vfcash', kind: 'wallet', label: 'فودافون كاش', eta: 'التفعيل خلال يوم عمل' }] : [] };
};
(async () => {
  let hidden = true; const asked = [];
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e)));
  await ctx.route('https://zt.test/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
    if (u.pathname === '/api/billing/catalog') { asked.push(u.search); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hidden ? { ok: true, hidden: true } : CAT(u.searchParams.get('cur') || 'EGP')) }); }
    return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
  await p.goto('https://zt.test/'); await login(p); await p.waitForFunction(() => DPApp.SBP && DPApp.SBP.st().ld === 2);
  await p.evaluate(() => { DPApp.S.view = 'settings'; DPApp.A.setTab('portions'); }); await p.waitForSelector('.stgs');
  assert.strictEqual(await p.locator('[data-v="mysub"]').count(), 0); assert(asked.length >= 1); ok('الأسعار مخفية: مفيش تبويب «اشتراكي» خالص والإعدادات زي ما هي');
  hidden = false; await p.evaluate(() => DPApp.SBP.load()); await p.waitForSelector('[data-v="mysub"]'); await p.click('[data-v="mysub"]'); await p.waitForSelector('.sbpc');
  assert.strictEqual(await p.locator('.sbpc').count(), 4); assert(/معاينة/.test(await p.textContent('.sbp')));
  const pro = await p.textContent('.sbpc[data-plan="pro"]'); assert(/7,990/.test(pro) && /≈ 666/.test(pro) && /80 عميل نشط/.test(pro), pro);
  assert(await p.isDisabled('.sbpc[data-plan="pro"] .sbpbt')); assert(/الدفع بيتفتح قريباً/.test(pro)); assert(/مجاني/.test(await p.textContent('.sbpc[data-plan="free"]')));
  assert(/wa\.me\/01000000000/.test(await p.getAttribute('.sbpc[data-plan="clinic"] a.sbpbt', 'href'))); assert(/فودافون كاش/.test(await p.textContent('.sbpm'))); assert(/وفّر 17٪/.test(await p.textContent('[data-a="sbpDur"][data-v="12"]')));
  ok('الأسعار ظاهرة: تبويب «اشتراكي» بالـ4 باقات (السنة 7,990 ≈ 666 في الشهر، وفّر 17٪)، والشراء مقفول، و«عيادة» = كلّمنا، ووسائل الدفع في بلدك');
  if (SHOT) await p.screenshot({ path: SHOT + '/p_sbp_1280.png' });
  await p.click('[data-a="sbpDur"][data-v="1"]'); assert(/799/.test(await p.textContent('.sbpc[data-plan="pro"] .sbpp')) && !/≈/.test(await p.textContent('.sbpc[data-plan="pro"] .sbpp')));
  await p.click('[data-a="sbpCur"][data-v="SAR"]'); await p.waitForFunction(() => /199/.test(document.querySelector('.sbpc[data-plan="pro"] .sbpp').textContent)); assert(asked.some((x) => /cur=SAR/.test(x))); assert(/ر\.س/.test(await p.textContent('.sbpc[data-plan="pro"]')));
  assert(/هتتعلن قريباً/.test(await p.textContent('.sbp'))); ok('تغيير المدة لشهر = 799، والعملة لريال بيطلب الكتالوج بالريال (199) ووسائل الدفع حسب البلد');
  await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-a="sbpCur"][data-v="EGP"]'); await p.waitForFunction(() => /ج\.م/.test(document.querySelector('.sbp').textContent));
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'مفيش سكرول أفقي على الموبايل');
  const small = await p.evaluate(() => [...document.querySelectorAll('.sbp button, .sbp a.sbpbt')].filter((x) => x.getBoundingClientRect().height < 40 && x.offsetParent).length); assert.strictEqual(small, 0, 'أزرار ٤٠+ بكسل');
  if (SHOT) { await p.evaluate(() => document.querySelector('.sbp').scrollIntoView()); await p.screenshot({ path: SHOT + '/p_sbp_390.png' }); }
  ok('الموبايل: مفيش سكرول أفقي والأزرار كبيرة كفاية');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.error('✘', e); process.exit(1); });
