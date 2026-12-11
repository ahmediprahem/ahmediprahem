// 2.70 «ذوقك في الأكل» شاشة واحدة (كان 1.05: مقدمة الفطور بالطبق ثم شاشة لكل قسم/وجبة)؛
// والاستبيان الموحّد يظهر حتى لو وصلت الدعوة بلا علامة التفصيل (دعوة قديمة)، والدعوة تحمل الحساسيات والمجموعات
const assert = require('assert'), linked = require('./hx_link_helper'), path = require('path'), fs = require('fs');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [], SH = process.env.TL_SHOTS || '';
(async () => {
  const L = await linked('tlplate', errs, { path: 'tailor', wizard: async (m) => {
    const st = () => m.evaluate(() => window.HissatiApp.state());
    const cat = (await st()).cat; assert(cat.allergens && cat.allergens.length && cat.groups && cat.groups.length && cat.days, 'الدعوة كاملة'); ok('الدعوة تحمل الحساسيات والمجموعات والأيام (كان تعليق قد ابتلعها)');
    await m.evaluate(() => { const S = window.HissatiApp.state(); delete S.cat.form.tailor; S.cat.form.steps = S.cat.form.steps.filter((s) => !/^(goal|health|day|mfoods|lunch)$/.test(s.id)); window.HissatiApp.render(); });
    assert(/من 9/.test(await m.textContent('.hd')), 'الدعوة القديمة تفتح الاستبيان الموحّد: ' + await m.textContent('.hd')); ok('دعوة قديمة بلا علامة التفصيل: يظهر الاستبيان الموحّد كاملاً');
    const shot = async (f) => { if (SH) await m.screenshot({ path: path.join(SH, f), fullPage: false }); };
    for (let i = 0; i < 12 && !(await m.$('.tlg')); i++) { if (await m.locator('[data-act="set"][data-k="sex"]').count() && !(await m.locator('[data-act="set"][data-k="sex"].on').count())) await m.click('[data-act="set"][data-k="sex"][data-v="أنثى"]'); for (const sk of ['dmed', 'preg']) { if (await m.locator('[data-act="set"][data-k="' + sk + '"][data-v="n"]').count() && !(await m.locator('[data-act="set"][data-k="' + sk + '"].on').count())) await m.click('[data-act="set"][data-k="' + sk + '"][data-v="n"]'); } await m.click('.foot .btn'); await m.waitForTimeout(120); }
    // 2.70 «ذوقك في الأكل»: شاشة واحدة بدل 9
    assert(/ذوقك في الأكل/.test(await m.textContent('.tlh'))); const ng = await m.locator('.tlg').count(); assert(ng >= 5, 'المجموعات: ' + ng);
    const vis = await m.$$eval('.tlg', (ss) => ss.map((s) => [...s.querySelectorAll('.food')].filter((b) => !b.hidden).length)); assert(vis.every((v) => v > 0 && v <= 8), vis.join(','));
    assert(!(await m.isDisabled('.foot .btn')), 'بلا حد أدنى'); assert(!/\d\/\d/.test(await m.textContent('.hd')), 'بلا عدّاد شاشات فرعية: ' + await m.textContent('.hd')); await shot('t1_taste.png');
    ok('شاشة واحدة: ' + ng + ' مجموعات بأشهر 8 أولاً، و«التالي» متاح من غير اختيار');
    const pro0 = '.tlg[data-sec="pro"] .food >> nth=0', n0 = await m.getAttribute(pro0, 'data-v');
    await m.click(pro0); assert(/love/.test(await m.getAttribute(pro0, 'class'))); let mf = (await st()).p.mfood;
    const fl = await m.evaluate((n) => window.HissatiApp.state().cat.foods.find((f) => f[0] === n)[2], n0);
    ['B', 'L', 'D'].forEach((t, i) => assert.strictEqual(mf[t][n0], fl[i] === '1' ? 'love' : undefined, t + ' ' + n0 + ' ' + fl));
    await m.click(pro0); mf = (await st()).p.mfood; assert(!['B', 'L', 'D', 'S'].some((t) => (mf[t] || {})[n0]), 'اللمسة الثانية تلغي');
    ok('لمسة واحدة = «بحبه» في كل وجبة يصلح لها الصنف (' + n0 + ')، والثانية تلغي');
    const nv = '.tlnever .food >> nth=0', nn = await m.getAttribute(nv, 'data-v'); await m.click(nv); mf = (await st()).p.mfood;
    assert(['B', 'L', 'D'].every((t) => mf[t][nn] === 'no')); assert(/\bno\b/.test(await m.getAttribute(nv, 'class')));
    assert(!(await m.$$eval('.tlpl span', (x, n) => x.some((e) => e.textContent.includes(n)), await m.evaluate((n) => { const f = window.HissatiApp.state().cat.foods.find((x) => x[0] === n); return f[6] || f[0]; }, nn))), 'المرفوض لا يظهر في المعاينة');
    ok('«مش باكله خالص» صف منفصل: «لا» في كل الوجبات ويختفي من المعاينة (' + nn + ')');
    assert.strictEqual(await m.locator('.tlpm').count(), 4); assert(await m.locator('.tlpl span.s').count() > 0); ok('معاينة حية للوجبات الأربع: اختياراتك + المقترح بإطار متقطع');
    await m.fill('.tlq', 'بيض'); const sv = await m.$$eval('.tlg .food', (b) => b.filter((x) => !x.hidden && !x.closest('.tlg').hidden).map((x) => x.textContent)); assert(sv.length && sv.every((t) => t.includes('بيض')), sv.join('|'));
    await m.fill('.tlq', 'zzzz'); assert(await m.isVisible('.tlnone')); await m.fill('.tlq', ''); assert(!(await m.isVisible('.tlnone'))); ok('البحث في كل المجموعات، ورسالة لما مفيش نتيجة');
    const mo = '.tlg[data-sec="pro"] .tlmo'; if (await m.$(mo)) { await m.click(mo); const c2 = await m.$$eval('.tlg[data-sec="pro"] .food', (b) => b.filter((x) => !x.hidden).length); assert(c2 > 8); ok('«+ كمان» يفتح باقي المجموعة (' + c2 + ')'); }
    const rz = await m.$$eval('.food', (b) => { const x = b.find((e) => e.dataset.v === 'أرز أبيض'); return x ? x.querySelector('.e').textContent : '🍚'; }); assert.strictEqual(rz, '🍚', 'رمز الأرز الأبيض'); ok('«أرز أبيض» برمز الأرز لا البيض');
    await m.click('.tlg[data-sec="carb"] .food >> nth=0'); await shot('t2_taste_pick.png'); if (SH) { await m.$eval('.tlnever', (e) => e.scrollIntoView()); await shot('t3_never.png'); await m.$eval('.tlprev', (e) => e.scrollIntoView({ block: 'end' })); await shot('t4_preview.png'); } await m.click('.foot .btn'); await m.waitForTimeout(150); assert(!(await m.$('.tlg')), 'انتقل للخطوة التالية');
    ok('«التالي» ينقل للخطوة اللي بعدها مباشرة');
    if (process.env.DBG) console.log('DBG', (await m.textContent('body')).replace(/\s+/g,' ').slice(0, 400)); for (let i = 0; i < 4 && !(await m.$('#cq_x_day')); i++) { await m.click('.foot .btn'); await m.waitForTimeout(100); }
    assert(await m.$('#cq_x_day'), 'خطوة «عاداتك»'); assert(/عاداتك/.test(await m.textContent('body'))); assert(!(await m.isDisabled('.foot .btn')), 'الخطوة اختيارية'); await m.click('[data-act="cq1"][data-k="x_water"][data-v="7–9"]'); await m.fill('#cq_x_day', 'فطور 9 وغداء 4'); await shot('p9_habits169.png'); await m.click('.foot .btn');
    assert(/تاريخك الصحي/.test(await m.textContent('body'))); assert(await m.$('[data-k="x_cycle"]'), 'سؤال الدورة يظهر للعميلة'); await m.click('[data-act="cqm"][data-k="x_gi"][data-v="انتفاخ"]'); await shot('p10_history169.png');
    ok('1.69 خطوات الملف المتكامل الاختيارية في «زنها»: «عاداتك» ثم «تاريخك الصحي» (وسؤال الدورة للعميلة)');
  } });
  const c = await L.C(); assert(c.hx && c.path === 'tailor'); ok('الطلب وصل واعتُمد بمسار التفصيل');
  const imf = c.hx.intake.mfood; assert(imf && ['B', 'L', 'D', 'S'].every((t) => Object.values(imf[t] || {}).filter((x) => x === 'love').length >= 3), JSON.stringify(imf).slice(0, 300)); assert(Object.values(imf.L).filter((x) => x === 'love').length >= 5); ok('الناقص اتكمّل بالأشهر عند الإرسال: أخصائيك بيستلم ذوق كامل لكل وجبة');
  const cq = c.hx.intake.cq || {}; assert.strictEqual(cq.x_water, '7–9'); assert.deepStrictEqual(cq.x_gi, ['انتفاخ']); assert(!/كم كوب ماء/.test(c.notes || ''), 'لا تتكرر في الملاحظات');
  await L.d.evaluate(() => DPApp.A.tab('client')); await L.d.waitForSelector('.cf151 .ix169'); assert.strictEqual(await L.d.inputValue('#ix-x_water'), '7–9'); assert.strictEqual(await L.d.inputValue('#ix-x_day'), 'فطور 9 وغداء 4'); assert(await L.d.isChecked('input[data-ixm="x_gi"][value="انتفاخ"]'));
  ok('إجابات العميل تصل «الاستقبال والتاريخ» في ملفه عند الأخصائي تلقائياً، ولا تتكرر في الملاحظات');
  assert.deepStrictEqual(errs, []); await L.close(); console.log('\nنجح ' + n + ' اختبارات');
})().catch((e) => { console.error('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
