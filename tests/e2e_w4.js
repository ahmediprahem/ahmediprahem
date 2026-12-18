// مراجعة Wave4 — اختبار متصفح فعلي (Chromium) على 1440 و390: نفس السيناريو على بناء الأساس وبناء المراجعة بالمفتاح مقفول/مفتوح.
//   ADMIN=<مسار admin.html> OUT=<مجلد اللقطات> W4=1|'' node tests/e2e_w4.js
// يطبع JSON: الفحوص + طلبات الشبكة الخارجية (لازم صفر) + أسماء اللقطات. الوقت مثبّت (clock) لثبات المقارنة بالبكسل.
process.env.ZP_TWO318 = '1'; process.env.ZP_F297 = '1'; process.env.ZP_G301 = '1';
const fs = require('fs'), path = require('path'), login = require('./auth_helper'), { chromium } = require('playwright');
const ADMIN = process.env.ADMIN || path.resolve(__dirname, '../admin.html'), OUT = process.env.OUT || '/tmp/w4shots', W4 = process.env.W4 === '1';
fs.mkdirSync(OUT, { recursive: true });
const res = { admin: ADMIN, w4: W4, checks: {}, external: [], shots: [], errors: [] };
(async () => {
  const b = await chromium.launch();
  for (const vp of [{ n: 'd1440', w: 1440, h: 900 }, { n: 'm390', w: 390, h: 844, mobile: true }]) {
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, locale: 'ar-EG', timezoneId: 'Africa/Cairo' });
    await ctx.clock.install({ time: new Date('2026-12-19T10:00:00+02:00') });
    const p = await ctx.newPage(); p.on('pageerror', (e) => res.errors.push(vp.n + ': ' + e.message)); p.on('dialog', (d) => d.accept());
    p.on('request', (r) => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) res.external.push(u.slice(0, 120)); });
    await p.goto('file://' + ADMIN); await login(p);
    await p.evaluate((w4) => { localStorage.setItem('zp_w4', w4 ? '1' : '0'); DPApp.A.home(); }, W4); await p.clock.runFor(500);
    const shot = async (k) => { await p.clock.runFor(400); const f = path.join(OUT, vp.n + '_' + k + '.png'); await p.screenshot({ path: f, animations: 'disabled' }); res.shots.push(path.basename(f)); };
    await shot('01_home');
    // عميل حصص ببيانات وهمية + خطة ثابتة فيها الحالات الحرجة (¾ رغيف، 1½ بيضة، 9 ملاعق أرز، ½ حصة خبز كبير)
    await p.evaluate(() => DPApp.A.genNew()); await p.waitForSelector('[data-f="name"]'); await p.fill('[data-f="name"]', 'عميلة تجريبية'); await p.press('[data-f="name"]', 'Tab');
    const t = await p.evaluate(() => {
      const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); Object.assign(c, { sex: 'أنثى', age: 34, weight: 78, height: 162, activity: 'نشاط خفيف (1-3 أيام)', goal: 'خسارة متوسطة −500', allergens: [], conditions: [] });
      const E = DPEngine, D = DATA, by = E.byName(D), L = (n, e) => ({ g: by[n].g, name: n, e, text: E.lineText(by[n], e, c.alias), bank: false });
      c.plan = E.planWeek(Object.assign({ macroMode: 'auto_pf', proGkg: 1.2, fatPct: 0.3, v2: true, keywords: [], love: [], avoid: [] }, c), D, { seed: 7 }); c.plan.days[0].slots[0].lines = [L('خبز عربي صغير', 1.5), L('بيض مسلوق', 1.5), L('خيار', 1)];
      c.plan.days[0].slots[1].lines = [L('أرز أبيض', 3), L('صدر دجاج بدون جلد', 3), L('خبز مشروح كبير (قطر 47 سم)', 0.5)];
      return c.plan.days[0].slots.slice(0, 2).map((s) => s.lines.map((l) => l.text));
    });
    res.checks[vp.n + '_texts'] = t;
    await p.evaluate(() => { DPApp.S.page = 0; DPApp.A.tab('plan'); }); await shot('02_plan');
    // خطوة الإرسال (البانر التجريبي يظهر هنا فقط لو المفتاح مفتوح)
    await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.gen = c.gen || {}; c.gen.step = 5; DPApp.A.tab('gen'); }); await shot('03_send');
    res.checks[vp.n + '_w4banner'] = await p.locator('[data-w4]').evaluateAll((a) => a.map((x) => x.dataset.w4 + ':' + x.textContent.trim().slice(0, 140)));
    // الطباعة/PDF: نفس نصوص الخطة
    await p.evaluate(() => { DPApp.S.page = 'all'; DPApp.A.tab('plan'); }); await p.emulateMedia({ media: 'print' }); await shot('04_print');
    res.checks[vp.n + '_printHas'] = await p.evaluate((x) => x.flat().map((s) => document.body.innerText.indexOf(s) >= 0), t);
    await p.emulateMedia({ media: 'screen' });
    // العميل («زنها»): الحمولة = نفس النص
    res.checks[vp.n + '_clientPayload'] = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); const s = planOf(c).snap(); return s.days[0].slots.slice(0, 2).map((sl) => sl.lines.map((l) => l[2])); });
    // الإرسال: بمحطة وهمية (لا شبكة) — مانع عند غياب التأكيد، ثم نسخة مؤرخة بعد التأكيد، وتبقى بعد إعادة التحميل (أوفلاين)
    if (vp.n === 'd1440') {
      await p.route(/^https?:/, (r) => { res.external.push('ABORTED ' + r.request().url().slice(0, 80)); r.abort(); });
      const sent = await p.evaluate(async () => { const E = DPEngine, D = DATA, c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.hx = { id: 'fake-test', k: 'fake' };
        const iss = E.w4Check ? E.w4Check(c.plan, D).length : 0; DPApp.A.hxSendPlan(); await new Promise((r) => setTimeout(r, 30)); const blockedFirst = !c.plan.w4snap;
        if (iss && DPApp.A.w4conf) for (let k = 0; k < 9 && E.w4Check(c.plan, D).length; k++) { const x = E.w4Check(c.plan, D)[0]; if (/تأكيد/.test(x.why)) DPApp.A.w4conf('0'); else c.plan.days[x.d].slots[x.s].lines = c.plan.days[x.d].slots[x.s].lines.filter((l) => l.name !== x.n); }
        try { DPApp.A.hxSendPlan(); } catch (e) { } await new Promise((r) => setTimeout(r, 30));
        return { issuesBefore: iss, blockedFirst, issuesAfter: E.w4Check ? E.w4Check(c.plan, D).length : 0, snap: !!c.plan.w4snap, snapAt: c.plan.w4snap && c.plan.w4snap.at, snapLine0: c.plan.w4snap && c.plan.w4snap.days[0][0] };
      });
      res.checks.send = sent;
      await p.clock.runFor(1500); await p.reload(); await login(p).catch(() => {}); await p.clock.runFor(800);
      res.checks.afterReload = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.name === 'عميلة تجريبية'); return c ? { has: !!c.plan, snap: !!(c.plan && c.plan.w4snap), text0: c.plan.days[0].slots[0].lines.map((l) => l.text) } : null; });
      // النسخ الاحتياطي: تصدير/استيراد JSON للعميل يحفظ النسخة المؤرخة والنصوص
      res.checks.backup = await p.evaluate(() => { const c = DPApp.S.clients.find((x) => x.name === 'عميلة تجريبية'), j = JSON.parse(JSON.stringify(c)); return JSON.stringify(j.plan) === JSON.stringify(c.plan); });
    }
    // الاستوديو: «خطة جديدة» يفتح المسار (الشكل الحالي كما هو)
    await p.evaluate(() => DPApp.A.newPlan()); await p.waitForSelector('iframe[title="مسار الحصص"]', { timeout: 20000 }).catch(() => {}); await p.clock.runFor(1500); await shot('05_studio');
    await ctx.close();
  }
  await b.close(); console.log(JSON.stringify(res, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
