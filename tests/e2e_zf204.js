// 2.04 «استبيان زنها» يتحكم في كل ما يراه العميل عند الدخول: أسئلة «أكمل ملفك» صارت قسماً «عنك أكثر» في الاستبيان (تعديل وإخفاء ونقل،
// وأسئلة التمرين والمتابعة تظهر حسب الإجابة)، و«الأكلات التي يختار منها العميل» (إخفاء أصناف أو فئات من الاختيار)، وإجابات «أكمل ملفك» القديمة تظهر في حقولها
const assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [], HID = ['فول مدمس', 'بيضة كاملة'];
(async () => {
  const L = await linked('zf204', errs, { path: 'tailor',
    beforeInvite: async (d) => {
      await d.click('.rail [data-a="zforms"]'); await d.waitForSelector('.zf199 .fmstep');
      const st = await d.$$eval('.fmstep .fmh input[data-fm$=",t"]', (x) => x.map((e) => e.value)); assert(st.includes('عنك أكثر'), st.join('|'));
      const xi = st.indexOf('عنك أكثر'), qs = await d.locator('.fmstep').nth(xi).locator('.fmql > input').evaluateAll((x) => x.map((e) => e.value));
      for (const t of ['محيط خصرك', 'طبيعة عملك', 'جنسيتك', 'الحالة الاجتماعية', 'هل تتمرن؟', 'نوع تمرينك', 'أيام التمرين', 'مدة التمرين', 'كيف تحب المتابعة؟']) assert(qs.includes(t), t + ' ∉ ' + qs.join('|'));
      ok('أسئلة «أكمل ملفك» قسم «عنك أكثر» في «استبيان زنها» (الخصر، العمل، الجنسية، الحالة، الفيتامينات، التمرين وأيامه ومدته، المتابعة)');
      await d.evaluate(() => { const S = DPApp.S, sp = HForms.exSpec((S.settings.forms || {}).ex); sp.steps.forEach((s) => s.q.forEach((q) => { if (q.id === 'x_mar') q.hide = 1; if (q.id === 'x_job') q.label = 'ما طبيعة عملك؟'; })); S.settings.forms = S.settings.forms || {}; S.settings.forms.ex = HForms.exSpec(sp); });
      await d.click('.rail [data-a="zforms"]'); await d.waitForSelector('.zffood');
      const tot0 = await d.textContent('.zffood > p.small'); await d.evaluate(() => { document.querySelector('.zffood details.zffg').open = true; });
      for (const f of HID) { await d.fill('#zffq', f.split(' ')[0]); await d.click('.zffood .zff[data-v="' + f + '"]'); await d.waitForTimeout(80); }
      let sp = await d.evaluate(() => HForms.exSpec(DPApp.S.settings.forms.ex)); assert.deepStrictEqual(sp.hideF.slice().sort(), HID.slice().sort()); assert(await d.$('.zffood .zff.off[data-v="فول مدمس"]')); assert(tot0 !== await d.textContent('.zffood > p.small'));
      await d.click('.zffood [data-a="zfFG"][data-v="0"]'); sp = await d.evaluate(() => HForms.exSpec(DPApp.S.settings.forms.ex)); assert(sp.hideF.length > 5); await d.click('.zffood [data-a="zfFG"][data-v="0"]');
      sp = await d.evaluate(() => HForms.exSpec(DPApp.S.settings.forms.ex)); assert.deepStrictEqual(sp.hideF.filter((x) => !HID.includes(x)), [], 'إظهار الفئة يعيدها كلها'); for (const f of HID) if (!sp.hideF.includes(f)) await d.click('.zffood .zff[data-v="' + f + '"]');
      ok('«الأكلات التي يختار منها العميل»: إخفاء صنف أو فئة كاملة وإظهارها، والعدد الظاهر يتحدث');
      await d.click('.rail [data-a="settings"]'); await d.click('[data-a="setTab"][data-v="hx"]');
    },
    wizard: async (m) => {
      const S = () => m.evaluate(() => { const s = window.HissatiApp.state(); return { hideF: s.cat.form.hideF, sp: s.prof }; });
      assert.deepStrictEqual(((await S()).hideF || []).slice().sort(), HID.slice().sort()); ok('الأصناف المخفية تصل «زنها» مع الدعوة');
      const go = (id) => m.evaluate((id) => { const s = window.HissatiApp.state(), f = HForms.normalize(Object.assign({}, s.cat.form, { tailor: 1 }), 'ex'), i = HForms.visibleSteps(f).findIndex((x) => x.id === id); s.screen = 'wizard'; s.step = i + 1; s.tls = 1; window.HissatiApp.render(); return i; }, id);
      assert(await go('xprof') > 0); await m.waitForSelector('[data-k="x_tr"]'); const t0 = await m.textContent('.scr .scroll');
      assert(/ما طبيعة عملك؟/.test(t0) && !/الحالة الاجتماعية/.test(t0), 'نص الأخصائي ظاهر والمخفي لا يظهر: ' + t0.replace(/\s+/g, ' ').slice(0, 600)); assert(!(await m.$('[data-k="x_trT"]')) && !(await m.$('[data-act="wday"]')) && !(await m.$('[data-k="x_ch"]')));
      await m.click('[data-act="cq1"][data-k="x_tr"][data-v="نعم"]'); await m.waitForSelector('[data-k="x_trT"]'); assert(await m.$('[data-act="wday"]') && await m.$('[data-k="x_trM"]'));
      await m.click('[data-act="cqm"][data-k="x_trT"][data-v="جري"]'); await m.click('[data-act="wday"][data-v="1"]'); await m.click('[data-act="cq1"][data-k="x_fol"][data-v="أونلاين"]'); await m.waitForSelector('[data-k="x_ch"]');
      await m.fill('#cq_x_waist', '92'); await m.dispatchEvent('#cq_x_waist', 'input');
      ok('«زنها»: قسم «عنك أكثر» بنص الأخصائي وبلا المخفي، وأسئلة التمرين وطريقة المتابعة تظهر حسب الإجابة');
      await go('mfoods'); await m.waitForSelector('.tlsec .food'); const fs = await m.$$eval('.tlsec .food', (x) => x.map((e) => e.textContent.replace(/^[\p{Extended_Pictographic}\uFE0F\u200d\s]+/u, '').trim())); assert(fs.length && !fs.some((t) => HID.includes(t)), fs.filter((t) => HID.includes(t)).join('|')); assert(fs.includes('فول مدمس معلب'), 'غير المخفي يظهر: ' + fs.join('|'));
      ok('اختيار الأكلات في «زنها» بلا الأصناف المخفية');
      await m.evaluate(() => { const s = window.HissatiApp.state(); s.step = 1; s.tls = 0; window.HissatiApp.render(); });
    } });
  const z = await L.m.evaluate(() => window.HissatiApp.state().prof); assert(z && z.at && z.m === 1); ok('بعد الاستبيان لا تظهر بطاقة «أكمل ملفك» المنفصلة (أسئلتها أُجيبت فيه)');
  const c = await L.C(), cq = c.hx.intake.cq || {}; assert.strictEqual(cq.x_tr, 'نعم'); assert.deepStrictEqual(cq.x_trT, ['جري']); assert.strictEqual(+cq.x_waist, 92); assert.deepStrictEqual(c.wdays, [1]);
  await L.d.evaluate(() => DPApp.A.tab('client')); await L.d.waitForSelector('.cf151 .ix169'); assert.strictEqual(await L.d.inputValue('#ix-x_tr'), 'نعم'); assert(await L.d.isChecked('input[data-ixm="x_trT"][value="جري"]'));
  ok('الإجابات تصل «الاستقبال والتاريخ» عند الأخصائي (وأيام التمرين إلى بيانات العميل)');
  await L.d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur); c.hx.intake.cq = {}; c.prof = { at: Date.now(), job: 'طالب/ة', tr: 'لا', fol: 'في العيادة', vit: ['نقص فيتامين د'] }; DPApp.A.tab('ov'); DPApp.A.tab('client'); });
  await L.d.waitForSelector('#ix-x_fol'); assert.strictEqual(await L.d.inputValue('#ix-x_fol'), 'في العيادة'); assert.strictEqual(await L.d.inputValue('#ix-x_job'), 'طالب/ة'); assert(await L.d.isChecked('input[data-ixm="x_vit"][value="نقص فيتامين د"]'));
  ok('إجابات «أكمل ملفك» القديمة (عملاء قبل التحديث) تظهر في الحقول نفسها');
  assert.deepStrictEqual(errs, [], errs.join(' | ')); await L.close(); console.log('\nنجح ' + n + ' اختبارات «استبيان زنها» 2.04');
})().catch((e) => { console.error('✘', String(e && e.stack || e).slice(0, 1400)); process.exit(1); });
