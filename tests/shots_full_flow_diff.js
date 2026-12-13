// 2.95 لقطات مقارنة «مسار الحصص الكامل» بالمرجع: كل مرحلة عند 390 و768 و1440
// نفس Chromium، document.fonts.ready، الحركة متوقفة، والوقت ثابت. الاستعمال:
//   REF01=<01-Full-Flow.html> REF02=<Zenha-Studio-294.html> OUT=<مجلد> node tests/shots_full_flow_diff.js
// ثم: python3 tools/diff_shots.py <مجلد>  (يكتب صورة جنبًا إلى جنب ونسبة الاختلاف لكل لقطة)
const path = require('path'), fs = require('fs'), login = require('./auth_helper');
const { chromium } = require('playwright');
const OUT = process.env.OUT, REF01 = process.env.REF01, REF02 = process.env.REF02;
if (!OUT || !REF01 || !REF02) { console.error('REF01 و REF02 و OUT مطلوبة'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const SIZES = [[390, 844], [768, 1024], [1440, 900]], STAGES = ['1_needs', '2_week', '3_portions', '4_studio', '5_review'];
// الإشعار المؤقت (#toast) يختفي بعد ثوانٍ، والوقت ثابت هنا فيبقى ظاهرًا؛ يُخفى في اللقطتين معًا
const CALM = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}#toast{display:none!important}';
// شريط العرض التجريبي في مرجع الاستوديو ليس جزءًا من الواجهة المطلوبة
const DEMO = 'body>aside.wrap{display:none!important}';
const settle = async (fr) => { await fr.evaluate(() => document.fonts.ready); await fr.evaluate(() => window.scrollTo(0, 0)); await fr.waitForTimeout(250); };

(async () => {
  const b = await chromium.launch();
  for (const [w, h] of SIZES) {
    // ---- المرجع
    const rc = await b.newContext({ viewport: { width: w, height: h } }), r = await rc.newPage();
    await r.clock.setFixedTime(new Date('2026-12-13T10:00:00'));
    await r.goto('file://' + path.resolve(REF01)); await r.waitForSelector('main h1'); await r.addStyleTag({ content: CALM });
    for (let i = 0; i < 5; i++) {
      if (i) { await r.click('#next'); await r.waitForTimeout(200); if (await r.locator('#pop[open]').count()) { await r.click('#pop .dlgfoot .primary').catch(() => r.evaluate(() => closeD())); await r.waitForTimeout(150); if (await r.evaluate(() => stage) < i) await r.click('#next'); } }
      await settle(r); await r.screenshot({ path: path.join(OUT, `${STAGES[i]}_${w}_ref.png`) });
    }
    await rc.close();
    const sc = await b.newContext({ viewport: { width: w, height: h } }), s = await sc.newPage();
    await s.clock.setFixedTime(new Date('2026-12-13T10:00:00'));
    await s.goto('file://' + path.resolve(REF02)); await s.waitForTimeout(600); await s.addStyleTag({ content: CALM + DEMO }); await settle(s);
    await s.screenshot({ path: path.join(OUT, `4_studio_${w}_ref.png`) }); await sc.close();

    // ---- التنفيذ داخل زنها Pro
    const ic = await b.newContext({ viewport: { width: w, height: h } }), p = await ic.newPage(); p.on('dialog', (x) => x.accept());
    await p.clock.setFixedTime(new Date('2026-12-13T10:00:00'));
    await p.goto('file://' + path.resolve(__dirname, '../admin.html')); await login(p);
    await p.evaluate(() => DPApp.A.genNew()); await p.waitForSelector('[data-f="name"]'); await p.fill('[data-f="name"]', 'ملف تدريبي'); await p.press('[data-f="name"]', 'Tab'); await p.waitForTimeout(150);
    await p.evaluate(() => DPApp.A.newPlan()); await p.waitForSelector('.st170'); await p.click('.st170 [data-v="auto"]');
    await p.waitForSelector('iframe[title="مسار الحصص"]'); const f = await (await p.$('iframe[title="مسار الحصص"]')).contentFrame(); await f.waitForSelector('main h1');
    await f.addStyleTag({ content: CALM });
    const ins = f.locator('.fgrid input[type=number]'); for (const [i, v] of [[0, '32'], [1, '82'], [2, '178']]) { await ins.nth(i).fill(v); await ins.nth(i).press('Tab'); }
    const sel = f.locator('.fgrid select'); await sel.nth(0).selectOption('0'); await sel.nth(1).selectOption('1'); await sel.nth(2).selectOption('0'); await sel.nth(3).selectOption({ index: 1 });
    await settle(f); await p.screenshot({ path: path.join(OUT, `1_needs_${w}_impl.png`) });
    await f.click('#next'); await f.waitForSelector('#pop[open]'); await f.click('#pop .dlgfoot .primary'); await f.waitForTimeout(150);
    for (let i = 1; i < 5; i++) { await f.click('#next'); await f.waitForTimeout(300); await settle(f); await p.screenshot({ path: path.join(OUT, `${STAGES[i]}_${w}_impl.png`) }); }
    await ic.close();
    console.log('✔', w + 'px');
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
