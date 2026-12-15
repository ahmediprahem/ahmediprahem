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
  let hidden = true; const asked = [], PAYS = [], RCPT = [], VF = { id: 'vfcash', kind: 'vfcash', label: 'فودافون كاش', instructions: 'حوّل المبلغ واكتب الرقم المرجعي', details: { wallet: '0100 000 0000 تجربة' }, eta: 'التفعيل خلال يوم عمل' };
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept().catch(() => { }));
  await ctx.route('https://zt.test/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML });
    if (u.pathname === '/api/billing/catalog') { asked.push(u.search); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hidden ? { ok: true, hidden: true } : CAT(u.searchParams.get('cur') || 'EGP')) }); }
    const jj = (o, st) => r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.pathname === '/api/billing/mine') return jj({ ok: true, current: { plan: 'pro', src: 'trial', ends: Math.floor(Date.now() / 1000) + 5 * 86400 }, payments: PAYS });
    if (u.pathname === '/api/billing/order') { const o = JSON.parse(r.request().postData()); asked.push('order:' + o.plan + ':' + o.months + ':' + o.cur + ':' + o.method); PAYS.unshift({ id: 'p_abcdefghijklmn', plan: o.plan, months: o.months, amount: 7990, currency: 'EGP', method: o.method, status: 'await', created: Math.floor(Date.now() / 1000), founder: true, order: { ref: 'ABCDEFGH', method: VF } });
      return jj({ ok: true, id: 'p_abcdefghijklmn', ref: 'ABCDEFGH', amount: 7990, currency: 'EGP', plan: o.plan, months: o.months, founder: true, method: VF }); }
    if (u.pathname === '/api/billing/receipt') { RCPT.push({ q: u.search, ct: r.request().headers()['content-type'], n: (r.request().postDataBuffer() || []).length }); PAYS[0].status = 'review'; return jj({ ok: true, status: 'review' }); }
    if (u.pathname === '/api/billing/cancel') { PAYS[0].status = 'cancelled'; return jj({ ok: true }); }
    return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
  await p.goto('https://zt.test/'); await login(p); await p.waitForFunction(() => DPApp.SBP && DPApp.SBP.st().ld === 2);
  await p.evaluate(() => { DPApp.S.view = 'settings'; DPApp.A.setTab('portions'); }); await p.waitForSelector('.stgs');
  assert.strictEqual(await p.locator('[data-v="mysub"]').count(), 0); assert(asked.length >= 1); ok('الأسعار مخفية: مفيش تبويب «اشتراكي» خالص والإعدادات زي ما هي');
  hidden = false; await p.evaluate(() => DPApp.SBP.load()); await p.waitForSelector('[data-v="mysub"]'); await p.click('[data-v="mysub"]'); await p.waitForSelector('.sbpc');
  assert.strictEqual(await p.locator('.sbpc').count(), 4); assert(/معاينة/.test(await p.textContent('.sbp')));
  const pro = await p.textContent('.sbpc[data-plan="pro"]'); assert(/الإجمالي 7,990 ج\.م كل سنة/.test(pro) && /666 ?ج\.م \/ شهر/.test(pro) && /80 عميل نشط/.test(pro), pro);
  assert(!(await p.isDisabled('.sbpc[data-plan="pro"] .sbpbt'))); assert(/اشترك · سنة/.test(pro)); assert(/احترافي/.test(await p.textContent('.sbpnow')) && /تجربة/.test(await p.textContent('.sbpnow'))); assert(/مجاني/.test(await p.textContent('.sbpc[data-plan="free"]')));
  assert(/wa\.me\/01000000000/.test(await p.getAttribute('.sbpc[data-plan="clinic"] a.sbpbt', 'href'))); assert(/فودافون كاش/.test(await p.textContent('.sbpm'))); assert(/وفّر 17٪/.test(await p.textContent('[data-a="sbpDur"][data-v="12"]')));
  assert(/zenhapro@gmail\.com/.test(await p.textContent('.sbp .zpc-ct')));
  ok('الأسعار ظاهرة: تبويب «اشتراكي» بالـ4 باقات (666 في الشهر والإجمالي 7,990 في السنة، وفّر 17٪)، والشراء مقفول، «اشترك» شغال لما فيه وسيلة دفع، و«عيادة» = كلّمنا، ووسائل الدفع في بلدك، وباقتي الحالية (تجربة احترافي)');
  if (SHOT) await p.screenshot({ path: SHOT + '/p_sbp_1280.png' });
  if (process.env.WHY) console.log('WHY', await p.evaluate(() => { const o = []; for (const sel of ['.zpc-c.hi .zpc-p b', '.zpc-c.hi .zpc-bt', '.zpc-c.hi .zpc-l b']) { const e = document.querySelector(sel); const cs = getComputedStyle(e); o.push(sel + ' → ' + cs.color + ' / ' + cs.backgroundColor); const m = []; for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (x) { continue; } for (const r of rs) { if (r.selectorText && e.matches(r.selectorText) && /color|background/.test(r.style.cssText)) m.push(r.selectorText.slice(0, 90) + ' {' + r.style.cssText.slice(0, 80) + '}'); } } o.push(m.slice(-6).join('\n   ')); } return o.join('\n'); }));
  if (SHOT) { await p.evaluate(() => document.querySelector('.zpw').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -80)); await p.locator('.zpw').screenshot({ path: SHOT + '/p_cards_1280.png' }); }
  await p.click('[data-a="sbpDur"][data-v="1"]'); assert(/799/.test(await p.textContent('.sbpc[data-plan="pro"] .sbpp')) && /بيتجدد كل شهر/.test(await p.textContent('.sbpc[data-plan="pro"]')));
  await p.click('[data-a="sbpCur"][data-v="SAR"]'); await p.waitForFunction(() => /199/.test(document.querySelector('.sbpc[data-plan="pro"] .sbpp').textContent)); assert(asked.some((x) => /cur=SAR/.test(x))); assert(/ر\.س/.test(await p.textContent('.sbpc[data-plan="pro"]')));
  assert(/هتتعلن قريباً/.test(await p.textContent('.sbp'))); assert(await p.isDisabled('.sbpc[data-plan="pro"] .sbpbt'), 'مفيش وسيلة بالريال = الشراء مقفول'); ok('تغيير المدة لشهر = 799، والعملة لريال بيطلب الكتالوج بالريال (199) ووسائل الدفع حسب البلد');
  await p.click('[data-a="sbpCur"][data-v="EGP"]'); await p.waitForFunction(() => /ج\.م/.test(document.querySelector('.sbp').textContent));
  // الدفع اليدوي: اختار الوسيلة ← بيانات التحويل ← ارفع الإيصال ← قيد المراجعة
  await p.setViewportSize({ width: 1280, height: 900 }); await p.click('[data-a="sbpDur"][data-v="12"]'); await p.click('.sbpc[data-plan="pro"] [data-a="sbpBuy"]'); await p.waitForSelector('#sbpco input[name="sbp_m"]');
  assert(/احترافي/.test(await p.textContent('#sbpco')) && /7,990/.test(await p.textContent('#sbpco'))); await p.click('[data-a="sbpOrder"]'); await p.waitForSelector('#sbp_file');
  assert(asked.indexOf('order:pro:12:EGP:vfcash') >= 0); const co = await p.textContent('#sbpco'); assert(/0100 000 0000 تجربة/.test(co) && /ABCDEFGH/.test(co) && /سعر المؤسسين/.test(co), co);
  if (SHOT) await p.screenshot({ path: SHOT + '/p_pay_1280.png' });
  await p.click('[data-a="sbpSend"]'); await p.waitForSelector('.sbperr'); assert(/اختار صورة الإيصال/.test(await p.textContent('.sbperr')));
  await p.fill('#sbp_txn', 'VF-1234'); await p.setInputFiles('#sbp_file', { name: 'r.png', mimeType: 'image/png', buffer: Buffer.from('89504e470d0a1a0a', 'hex') }); await p.click('[data-a="sbpSend"]');
  await p.waitForFunction(() => /قيد المراجعة/.test(document.querySelector('#sbpco').textContent)); assert.strictEqual(RCPT.length, 1); assert(/id=p_abcdefghijklmn/.test(RCPT[0].q) && /txn=VF-1234/.test(RCPT[0].q)); assert.strictEqual(RCPT[0].ct, 'image/png');
  ok('الاشتراك: اختيار فودافون كاش ← رقم المحفظة والرقم المرجعي وسعر المؤسسين ← لازم صورة ← الإيصال اترفع برقم العملية ← «قيد المراجعة»');
  await p.evaluate(() => DPApp.SBP.mine()); await p.waitForTimeout(300); assert(/قيد المراجعة/.test(await p.textContent('#sbpco')), 'بعد فتح الصفحة تاني الدفعة المفتوحة ظاهرة');
  await p.click('#sbpco [data-a="sbpCancel"]'); await p.waitForFunction(() => !document.querySelector('#sbpco')); assert(/اتلغى/.test(await p.textContent('.sbp')));
  ok('الدفعة المفتوحة بتفضل ظاهرة بعد التحديث، والإلغاء بتأكيد، وبتظهر في «مدفوعاتي»');
  await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-a="sbpCur"][data-v="EGP"]'); await p.waitForFunction(() => /ج\.م/.test(document.querySelector('.sbp').textContent));
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'مفيش سكرول أفقي على الموبايل');
  const small = await p.evaluate(() => [...document.querySelectorAll('.sbp button, .sbp a.sbpbt')].filter((x) => x.getBoundingClientRect().height < 40 && x.offsetParent).length); assert.strictEqual(small, 0, 'أزرار ٤٠+ بكسل');
  if (SHOT) { await p.evaluate(() => document.querySelector('.sbp').scrollIntoView()); await p.screenshot({ path: SHOT + '/p_sbp_390.png' }); }
  ok('الموبايل: مفيش سكرول أفقي والأزرار كبيرة كفاية');
  assert.deepStrictEqual(errs, []); await b.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.error('✘', e); process.exit(1); });
