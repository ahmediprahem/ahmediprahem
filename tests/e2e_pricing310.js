// 3.10: «الاشتراكات» جنب تسجيل الدخول: صفحة باقات عامة من /api/billing/public بنفس كروت «اشتراكي» (بيانات تجريبية للاختبار بس)
const { chromium, devices } = require('playwright'); const assert = require('assert'), fs = require('fs'), path = require('path');
const SHOT = process.env.SHOT || ''; let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const B = process.env.BASE || 'http://127.0.0.1:8798';      // محطة محلية (wrangler dev) بالبناء الجديد؛ الكتالوج نفسه مُحاكى
const P = (o) => Object.assign({ visible: true, highlight: false, buy: true, badge: '', support: '', points: [] }, o);
const CAT = (cur) => {
  const pr = { EGP: { basic: [399, 1139, 2149, 3990], pro: [799, 2279, 4299, 7990] }, SAR: { basic: [99, 285, 535, 990], pro: [199, 569, 1075, 1990] } }[cur] || { basic: [9, 25, 48, 90], pro: [19, 54, 102, 190] }, m = (a) => ({ 1: a[0], 3: a[1], 6: a[2], 12: a[3] });
  return { ok: true, hidden: false, preview: 0, ver: 2, cur, curs: ['EGP', 'SAR', 'USD'], country: 'EG', durations: [12, 6, 3, 1], trialDays: 14, vatIncluded: true, contactWa: '0100 000 0000', founders: { on: false },
    plans: [P({ id: 'free', name: 'بداية', tagline: 'جرّب البرنامج مع أول عملائك', limits: { clients: 3, ai: 20, coffeeHours: 0, seats: 1 }, price: {} }), P({ id: 'basic', name: 'أساسي', tagline: 'لأخصائي بيبدأ عيادته', limits: { clients: 25, ai: 150, coffeeHours: 2, seats: 1 }, price: m(pr.basic) }),
      P({ id: 'pro', name: 'احترافي', tagline: 'لعيادة شغالة كل يوم', badge: 'الأكثر اختياراً', highlight: true, limits: { clients: 80, ai: 600, coffeeHours: 10, seats: 1 }, points: ['«زنها بودي» لتحليل InBody'], price: m(pr.pro) }),
      P({ id: 'clinic', name: 'عيادة', tagline: 'لفريق أكتر من أخصائي', buy: false, limits: { clients: 250, ai: 2000, coffeeHours: 30, seats: 3 }, price: {} })],
    addons: [], methods: cur === 'EGP' ? [{ id: 'vfcash', kind: 'wallet', label: 'فودافون كاش', eta: '' }, { id: 'ip', kind: 'instapay', label: 'InstaPay', eta: '' }] : [] };
};
(async () => {
  let hidden = false, OFR = false; const asked = []; const b = await chromium.launch();
  const run = async (nm, o, deep) => {
    const ctx = await b.newContext(o), p = await ctx.newPage(); p.on('pageerror', (e) => { if (!/gis is not defined/.test(String(e))) errs.push(nm + ': ' + e); });      // gis = سكربت دخول جوجل اللي الشبكة هنا بتمنعه، مش من كودنا
    await ctx.route('**/api/billing/public*', (r) => { const u = new URL(r.request().url());
      { asked.push(u.search + '|' + (r.request().headers().cookie || '')); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hidden ? { ok: true, hidden: true } : OFR ? OFR() : CAT(u.searchParams.get('cur') || 'EGP')) }); }
    });
    await p.goto(B + '/' + (deep ? '#/pricing' : '')); await p.waitForSelector('#gate #gcard', { state: 'visible' }); return { ctx, p };
  };
  // كمبيوتر
  let { ctx, p } = await run('كمبيوتر', { viewport: { width: 1366, height: 860 } });
  await p.waitForSelector('#zppl', { state: 'visible' }); const lr = await p.evaluate(() => { const a = document.querySelector('#zppl').getBoundingClientRect(), c = document.querySelector('#gcard').getBoundingClientRect(); return { a: [a.top, a.right, a.width, a.height], top: a.bottom <= c.top + 1 || a.right <= c.left || a.left >= c.right }; });
  assert(lr.top, 'الرابط مش فوق بطاقة الدخول ' + JSON.stringify(lr)); assert(/الاشتراكات/.test(await p.textContent('#zppl'))); ok('«الاشتراكات» ظاهرة فوق بطاقة تسجيل الدخول ومش راكبة عليها');
  if (SHOT) await p.screenshot({ path: SHOT + '/pub_login_1366.png' });
  await p.click('#zppl'); await p.waitForSelector('#zpp .zpc-c'); assert.strictEqual(await p.locator('#zpp .zpc-c').count(), 4); assert.strictEqual(await p.evaluate(() => location.hash), '#/pricing');
  assert(asked.length === 1 && !/zs=/.test(asked[0]), 'طلب عام من غير كوكيز'); const pro = await p.textContent('#zpp .zpc-c[data-plan="pro"]');
  assert(/666/.test(pro) && /الإجمالي 7,990/.test(pro) && /الأكثر اختياراً/.test(pro), pro); assert(/فودافون كاش/.test(await p.textContent('#zpp .zpp-pm'))); assert(/wa\.me\/01000000000/.test(await p.getAttribute('#zpp .zpc-c[data-plan="clinic"] a.zpc-bt', 'href')));
  const row = await p.evaluate(() => new Set([...document.querySelectorAll('#zpp .zpc-c')].map((e) => Math.round(e.getBoundingClientRect().top / 40))).size); assert(row <= 2, 'الـ4 كروت في صف واحد');
  assert.strictEqual(await p.getAttribute('#zpp .zpc-ct a', 'href').then((h) => h.split('?')[0]), 'mailto:zenhapro@gmail.com');
  ok('الصفحة العامة: 4 باقات في صف، «احترافي» مميزة (666 في الشهر والإجمالي 7,990)، و«عيادة» = كلّمنا، ووسائل الدفع، والطلب من غير كوكيز');
  if (SHOT) await p.screenshot({ path: SHOT + '/pub_pricing_1366.png' });
  await p.click('#zpp [data-zp="dur"][data-v="1"]'); assert(/799/.test(await p.textContent('#zpp .zpc-c[data-plan="pro"] .zpc-p')) && /بيتجدد كل شهر/.test(await p.textContent('#zpp .zpc-c[data-plan="pro"]')));
  await p.click('#zpp [data-zp="cur"][data-v="SAR"]'); await p.waitForFunction(() => /199/.test(document.querySelector('#zpp .zpc-c[data-plan="pro"] .zpc-p').textContent)); assert(asked.some((x) => /cur=SAR/.test(x))); ok('المدة شهر = 799، والعملة ريال بتجيب أسعار الريال (199)');
  await p.click('#zpp .zpc-c[data-plan="pro"] [data-zp="go"]'); await p.waitForFunction(() => document.getElementById('zpp').hidden); assert.strictEqual(await p.evaluate(() => window.__afterLogin), '#/settings/mysub');
  await p.waitForFunction(() => !!document.activeElement && document.activeElement.closest('#gcard') !== null, null, { timeout: 3000 }); ok('«ابدأ · سجّل الدخول» بيرجع للدخول والمؤشر في الخانة، وبعد الدخول يفتح «اشتراكي»');
  await p.click('#zppl'); await p.waitForSelector('#zpp:not([hidden])'); await p.keyboard.press('Escape'); await p.waitForFunction(() => document.getElementById('zpp').hidden); ok('Esc بيقفل الصفحة');
  await ctx.close();
  // موبايل + رابط مباشر
  ({ ctx, p } = await run('موبايل', { ...devices['iPhone 13'] }, true)); await p.waitForSelector('#zpp .zpc-c');
  assert(await p.evaluate(() => document.getElementById('zpp').scrollWidth <= innerWidth + 1), 'مفيش سكرول بالعرض');
  const small = await p.evaluate(() => [...document.querySelectorAll('#zpp button, #zpp a')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 38).map((x) => x.textContent.trim())); assert.deepStrictEqual(small, []);
  ok('موبايل: الرابط المباشر #/pricing بيفتح الصفحة، ومفيش سكرول بالعرض، والأزرار كبيرة');
  if (SHOT) { await p.screenshot({ path: SHOT + '/pub_pricing_390.png' }); await p.evaluate(() => document.querySelector('#zpp .zpc-c.hi').scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/pub_pricing_390b.png' }); }
  await p.click('#zpp [data-zp="close"]'); await p.waitForFunction(() => document.getElementById('zpp').hidden);
  const ov = await p.evaluate(() => { const a = document.querySelector('#zppl').getBoundingClientRect(); const els = [...document.querySelectorAll('#gcard button, #gcard input, #gcard a, #gcard label')].filter((e) => e.offsetParent); return els.filter((e) => { const r = e.getBoundingClientRect(); return !(r.right <= a.left || r.left >= a.right || r.bottom <= a.top || r.top >= a.bottom); }).map((e) => e.id || e.className || e.tagName).slice(0, 5); });
  if (SHOT) await p.screenshot({ path: SHOT + '/pub_login_390.png' }); assert.deepStrictEqual(ov, [], 'الرابط راكب على حاجة على الموبايل'); if (SHOT) await p.screenshot({ path: SHOT + '/pub_login_390.png' }); ok('موبايل: «الاشتراكات» مش راكبة على زرار أو خانة في الدخول');
  await ctx.close();
  hidden = true; ({ ctx, p } = await run('مخفي', { viewport: { width: 1280, height: 800 } }, true)); await p.waitForFunction(() => /هتتعلن قريباً/.test((document.querySelector('#zpp') || {}).textContent || ''));
  assert.strictEqual(await p.locator('#zpp .zpc-c').count(), 0); assert(/zenhapro@gmail\.com/.test(await p.textContent('#zpp')), 'البريد ظاهر حتى قبل نشر الأسعار'); ok('لو الأسعار مش منشورة: «الأسعار هتتعلن قريباً» من غير أي باقة'); await ctx.close();
  // 3.10: الجزء الواضح تحت بطاقة الدخول، والعرض الخاص (اليوم الوطني) بشريطه والسعر القديم مشطوب
  await ctx.close(); hidden = false;
  ({ ctx, p } = await run('دخول', { viewport: { width: 1366, height: 860 } })); await p.waitForSelector('#zppcta', { state: 'visible' });
  const cg = await p.evaluate(() => { const a = document.querySelector('#zppcta').getBoundingClientRect(), c = document.querySelector('#gcard').getBoundingClientRect(); return { below: a.top >= c.bottom - 1, w: Math.abs(a.width - c.width) < 2, h: a.height }; });
  assert(cg.below && cg.w && cg.h >= 56, JSON.stringify(cg)); await p.waitForFunction(() => /تجربة 14 يوم/.test(document.querySelector('#zppcs').textContent));
  if (SHOT) await p.screenshot({ path: SHOT + '/cta_login_1366.png' }); await p.click('#zppcta'); await p.waitForSelector('#zpp .zpc-c'); ok('تحت بطاقة الدخول جزء واضح «الباقات والأسعار» بنفس عرضها بيفتح الصفحة');
  await ctx.close();
  OFR = () => { const C = CAT('SAR'); C.cur = 'SAR'; C.curs = ['SAR']; C.country = 'SA'; C.offer = { name: 'عرض اليوم الوطني', text: 'بمناسبة اليوم الوطني السعودي', pct: 20, to: Math.floor(Date.now() / 1000) + 3 * 86400 + 600, plans: [], durs: [] };
    C.plans.forEach((pl) => { if (pl.buy && Object.keys(pl.price).length) { pl.was = Object.assign({}, pl.price); Object.keys(pl.price).forEach((k) => { pl.price[k] = Math.round(pl.price[k] * 0.8); }); } }); return C; };
  ({ ctx, p } = await run('عرض', { ...devices['iPhone 13'] })); await p.waitForFunction(() => document.querySelector('#zppcta.of'));
  assert(/عرض اليوم الوطني: خصم 20٪/.test(await p.textContent('#zppcta'))); if (SHOT) await p.screenshot({ path: SHOT + '/cta_offer_390.png' });
  await p.click('#zppcta'); await p.waitForSelector('#zpp .zpc-of'); const of = await p.textContent('#zpp .zpc-of'); assert(/عرض اليوم الوطني/.test(of) && /20٪/.test(of) && /باقي 3 أيام/.test(of), of);
  const pc = await p.textContent('#zpp .zpc-c[data-plan="pro"]'); assert(/166/.test(pc) && /بدل 1,990/.test(pc) && /خصم 20٪/.test(pc), pc); assert.strictEqual(await p.locator('#zpp .zpc-c[data-plan="pro"] .zpc-was s').count(), 1);
  assert.strictEqual(await p.locator('#zpp .zpc-cur').count(), 0, 'مفيش اختيار عملة'); assert(await p.evaluate(() => document.getElementById('zpp').scrollWidth <= innerWidth + 1));
  if (SHOT) { await p.evaluate(() => document.querySelector('#zpp .zpc-of').scrollIntoView({ block: 'start' })); await p.screenshot({ path: SHOT + '/offer_390.png' }); }
  ok('العرض الخاص: الجزء اللي تحت الدخول بيتلوّن ويكتب العرض، وشريط فوق الباقات (الخصم والمدة الباقية)، والسعر القديم مشطوب، ومن غير اختيار عملة');
  await ctx.close(); ({ ctx, p } = await run('عرض كمبيوتر', { viewport: { width: 1366, height: 860 } }, true)); await p.waitForSelector('#zpp .zpc-of'); if (SHOT) { await p.evaluate(() => document.querySelector('#zpp .zpc-of').scrollIntoView({ block: 'start' })); await p.screenshot({ path: SHOT + '/offer_1366.png' }); }
  await ctx.close();
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.error('✘', e); process.exit(1); });
