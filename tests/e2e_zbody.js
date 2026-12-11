// 2.30 «زنها بودي» (موافقة المالك 2026-12-06): تبويب في ملف العميل بـ«زنها Pro» ← تحليل وقراءات ومجسم الآن/المستهدف وحشوية ← اعتماد وتطبيق ← طباعة A4 ← إرسال لـ«زنها» (نسخة العميل فقط)
const W = require('./wdg_helper'), assert = require('assert'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
const V = { w: 84.6, smm: 35.2, bfm: 22.7, pbf: 26.8, ffm: 61.9, vfl: 11, ecwr: 0.382, pa: 6.1, bmr: 1790 };
const SEG = { lean: { ra: { kg: 3.9, pct: 108 }, la: { kg: 3.75, pct: 104 }, tr: { kg: 27.4, pct: 101 }, rl: { kg: 9.6, pct: 86 }, ll: { kg: 9.5, pct: 85 } }, fat: { tr: { kg: 11.8, pct: 210 }, ra: { pct: 120 }, la: { pct: 121 }, rl: { pct: 118 }, ll: { pct: 119 } } };
(async () => {
  const { d, m, cPoll, C, close } = await linked('zbody', errs);
  // 2.31: ملف المجسم التشريحي من النسخة المحلية (على الإنترنت يأتي من hessanu/zb)
  const fsx = require('fs'), px = require('path'), SH = process.env.SHOTS;
  for (const pg of [d, m]) await pg.context().route('**/zb/body-*.bin', (r) => r.fulfill({ contentType: 'application/octet-stream', headers: { 'access-control-allow-origin': '*' }, body: fsx.readFileSync(px.join(__dirname, '..', 'worker/site/static/zb', r.request().url().split('/').pop())) }));
  const shot = async (pg, f, sel) => { if (!SH) return; fsx.mkdirSync(SH, { recursive: true }); await pg.waitForFunction(() => !window.ZB || !ZB.anat || Object.keys(ZB.anat).every((k) => !ZB.anat[k].ld), null, { timeout: 30000 }).catch(() => {}); await pg.waitForTimeout(700); await (sel ? pg.locator(sel).first() : pg).screenshot({ path: px.join(SH, f) }); };
  // ===== 1) التبويب ومصادر القراءة
  await d.evaluate(() => DPApp.A.tab('body')); await d.waitForSelector('.zbsrc');
  assert(await d.locator('main .cftabs [data-v="body"]').count() === 1, 'تبويب «زنها بودي» في شريط ملف العميل');
  assert(/ارفع صورة أو PDF/.test(await d.textContent('.zbsrc')) && await d.locator('#zbFile').count() === 1);
  const de = await d.evaluate(() => ZBPRO.deid('InBody770\nID 0123AB Height 178cm Age 32 Gender Male\nName: Mohamed Ali Tel 01012345678\nWeight 84.6 kg\nmohamed@x.com 22.7'));
  assert(!/Mohamed|0123AB|01012345678|@/.test(de) && /Weight 84\.6/.test(de) && /Height 178/.test(de), de);
  const lo = await d.evaluate(() => ZBPRO.local('Weight 84.6 kg (61.2~82.8)\nSkeletal Muscle Mass 35.2\nPercent Body Fat 26.8 %\nVisceral Fat Level 11\nECW/TBW 0.382\n2026.12.04'));
  assert.deepStrictEqual([lo.v.w, lo.v.smm, lo.v.pbf, lo.v.vfl, lo.v.ecwr, lo.date], [84.6, 35.2, 26.8, 11, 0.382, '2026-12-04']);
  ok('تبويب «زنها بودي» في ملف العميل: رفع صورة/PDF، والتجهيل قبل أي إرسال (الاسم والهوية والهاتف والبريد)، وقراءة محلية بديلة');
  // 2.32 قصاصة ورقة InBody للمساعد: الورقة كلها من أول قسم لحد قبل «History»، بلا صف الرأس (الاسم/ID)، وأي سطر شخصي جوّاها يتغطّى
  const cr = await d.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 3000; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1000, 3000);
    const ln = (t, x0, y0, x1, y1) => ({ t, b: { x0, y0, x1, y1 } });
    const L = [ln('ID 0544547929 Height 173cm Age 40 Gender Male Test Date / Time', 0, 100, 900, 160), ln('Body Composition Analysis', 20, 200, 500, 240), ln('Weight 76.9', 20, 400, 400, 440),
      ln('Segmental Lean Analysis 3.55kg 108.6%', 20, 1500, 600, 1540), ln('Mobile 01012345678', 600, 1800, 900, 1840), ln('Body Composition History', 20, 2600, 600, 2640)];
    const c = ZBPRO.crop({ all: [{ cv, lines: L }], crop: null }); if (!c) return null;
    return new Promise((res) => { const im = new Image(); im.onload = () => { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0); const px = (a, b) => x.getImageData(a, b, 1, 1).data[0];
      res({ w: im.width, h: im.height, kb: Math.round(c.b64.length / 1024), mask: px(750, 1820 - 188), data: px(200, 420 - 188), seg: px(300, 1520 - 188) }); }; im.src = c.url; });
  });
  assert(cr && cr.w === 1000 && Math.abs(cr.h - (2594 - 188)) <= 2, JSON.stringify(cr)); assert(cr.mask > 230 && cr.data < 40 && cr.seg < 40, 'سطر شخصي متغطّي والبيانات ظاهرة: ' + JSON.stringify(cr));
  assert.strictEqual(await d.evaluate(() => ZBPRO.crop({ all: [], crop: { b64: 'x' } }).b64), 'x', 'من غير سطور مقروءة ← القصاصة القديمة');
  ok('قصاصة InBody للمساعد: الورقة كلها (من «Body Composition» لحد قبل «History») بلا صف الرأس، والسطر الشخصي جوّاها متغطّي');
  // ===== 2) إدخال يدوي ← التحليل
  await d.click('[data-a="zbManual"]'); await d.waitForSelector('#zbv_w');
  await d.fill('#zbv_w', '84.6'); await d.locator('#zbv_w').dispatchEvent('change'); await d.waitForSelector('.zbfind');
  await d.evaluate((a) => { const S = ZBPRO.state(); S.sc.v = a.V; S.sc.seg = a.SEG; S.sc.date = '2026-12-04'; S.sc.age = 32; S.sc.height = 178; S.sc.sex = 'm'; S.o.goal = 'gain'; DPApp.A.zbVw('pro'); }, { V, SEG });
  await d.waitForSelector('.zbstrat, .zbst');
  const A = await d.evaluate(() => { const a = ZBPRO.analyze(); return { mode: a.mode, kcal: a.e.kcal, pr: a.e.protein, katch: a.e.katch, t: a.t, legs: a.segs.rl.ms, tr: a.segs.tr.fs, strat: a.strat.map((s) => s.id) }; });
  assert.strictEqual(A.mode, 'recomp', 'زيادة عضل مع دهون عالية ← إعادة تشكيل أولاً'); assert.deepStrictEqual(A.strat.slice(0, 2), ['recomp', 'surplus']); assert.strictEqual(A.katch, Math.round(370 + 21.6 * 61.9));
  assert.strictEqual(A.legs, 'lo'); assert.strictEqual(A.tr, 'hi'); assert(A.t.w < 84.6 && A.t.pbf === 18, JSON.stringify(A.t));
  const st = await d.textContent('.zbst'); assert(/Barakat 2020/.test(st) && /Iraki 2019/.test(st) && /الدليل: قوي نسبياً/.test(st));
  assert(await d.locator('.zbfig .zb3d canvas, .zbfig .zb3d svg').count() === 1, 'المجسم (WebGL أو بديل SVG)');
  assert(/الآن والمستهدف/.test(await d.textContent('.zbfig')));
  ok('التحليل: «زيادة عضل» مع دهون 26.8% ← «ابدأ بإعادة التشكيل» (Barakat 2020) ثم زيادة تدريجية (Iraki 2019)، BMR بثلاث طرق، الرجلين أقل من المعدل، والمجسم الآن والمستهدف');
  // 2.32 المراجعة المنطقية في الشاشة: رقم غلط (الكتلة الخالية 51.9 بدل 61.9) ← الخانة حمراء وملاحظة فوق القائمة، وبالتصحيح تختفي
  assert.strictEqual(await d.locator('.zbrd .zbbad').count(), 0, 'لا إنذار على أرقام سليمة');
  await d.fill('#zbv_ffm', '51.9'); await d.locator('#zbv_ffm').dispatchEvent('change'); await d.waitForSelector('#zbv_ffm.zbbad');
  assert(await d.locator('#zbv_w.zbbad').count() === 1 && /ملاحظ/.test(await d.textContent('.zbchkh')) && /لا يساوي الكتلة الخالية 51\.9/.test(await d.textContent('.zbchk')));
  await shot(d, 'verify.png', '.zbrd');
  await d.fill('#zbv_ffm', '61.9'); await d.locator('#zbv_ffm').dispatchEvent('change'); await d.waitForFunction(() => !document.querySelector('.zbrd .zbbad'));
  ok('المراجعة المنطقية في الشاشة: الرقم الغلط وشركاه بالأحمر مع ملاحظة بالحساب، وبالتصحيح تختفي');
  // 2.34 ملخص الفحص في أول النتيجة (للأخصائي فقط) من التحليل ونصوص التنبيهات/الاستراتيجيات الموجودة
  await d.waitForSelector('.zbsum'); let sm = await d.textContent('.zbsum');
  assert(/ملخص الفحص/.test(sm) && /نسبة الدهون 26\.8%/.test(sm) && /دهون الجذع عالية/.test(sm) && /الحشوية 11/.test(sm), sm);
  assert(/أقل من المعدل في: .*الرجل/.test(sm) && /أول فحص/.test(sm) && /سليمة ✓/.test(sm) && /ركّز مع العميل على/.test(sm), sm);
  const fx = await d.evaluate(() => { const a = ZBPRO.analyze(); return a.flags.map((f) => f.t).concat(a.strat.map((x) => x.t)).slice(0, 3); });
  assert.deepStrictEqual(await d.locator('.zbsf li').allTextContents(), fx, '«ركّز على» من نصوص التنبيهات/الاستراتيجيات المعتمدة فقط');
  assert(await d.evaluate(() => document.querySelector('.zbsum').compareDocumentPosition(document.querySelector('.zbfind')) & 4), 'الملخص قبل بطاقة النتيجة');
  await d.fill('#zbv_ffm', '51.9'); await d.locator('#zbv_ffm').dispatchEvent('change'); await d.waitForSelector('#zbv_ffm.zbbad');
  sm = await d.textContent('.zbsum'); assert(/⚠ \d+ ملاحظ/.test(sm) && /راجع الأرقام المعلّمة بالأحمر/.test(await d.textContent('.zbsf li')), sm);
  await d.fill('#zbv_ffm', '61.9'); await d.locator('#zbv_ffm').dispatchEvent('change'); await d.waitForFunction(() => !document.querySelector('.zbrd .zbbad'));
  await shot(d, 'summary.png', '.zbsum');
  await d.click('[data-a="zbPv"][data-v="cli"]').catch(() => {}); await d.evaluate(() => DPApp.A.zbVw('cli')); await d.waitForTimeout(80);
  assert(!(await d.locator('.zbsum').isVisible().catch(() => false)), 'الملخص مش ظاهر في عرض العميل'); await d.evaluate(() => DPApp.A.zbVw('pro'));
  ok('ملخص الفحص في أول النتيجة: الأهم والعضل واللي اتغيّر وسلامة القراءة و«ركّز مع العميل على» من النصوص المعتمدة، وللأخصائي بس');
  // 2.34 شاشة الانتظار «الجسم بيتملي»: عدّاد مربوط بالتقدّم وسطر حالة، ومش بيرجع لورا
  const ld = await d.evaluate(async () => { const S = ZBPRO.state(), sc = S.sc; S.sc = null; S.prog = 3; S.st = 'بنفتح الصورة على جهازك…'; DPApp.A.tab('body'); await new Promise((r) => setTimeout(r, 60));
    const el = document.getElementById('zbload'); if (!el) return null; ZBPRO.prog(47, 'بنقرا الأرقام من الورقة على جهازك…'); window.__zbl = el.outerHTML; ZBPRO.prog(47, 'بنقرا الأرقام من الورقة على جهازك…'); ZBPRO.prog(30);
    const o = { role: el.getAttribute('role'), now: el.getAttribute('aria-valuenow'), n: el.querySelector('.zbldn').textContent, t: el.querySelector('.zbldt').textContent, p: el.style.getPropertyValue('--p'), figs: el.querySelectorAll('svg').length };
    S.prog = null; S.st = ''; S.sc = sc; DPApp.A.zbVw('pro'); return o; });
  if (process.env.SHOTS) { await d.evaluate(() => { const S = ZBPRO.state(); S.keep = S.sc; S.sc = null; S.prog = 3; S.st = 'بنقرا الأرقام من الورقة على جهازك…'; DPApp.A.zbVw('pro'); ZBPRO.prog(47); }); await shot(d, 'loader.png', '#zbload'); await d.evaluate(() => { const S = ZBPRO.state(); S.sc = S.keep; S.prog = null; S.st = ''; DPApp.A.zbVw('pro'); }); }
  assert(ld && ld.role === 'progressbar' && ld.now === '47' && ld.n === '47' && ld.p === '47%' && /بنقرا الأرقام/.test(ld.t) && ld.figs === 2, JSON.stringify(ld));
  ok('شاشة الانتظار: المجسم بيتلوّن من تحت لفوق، عدّاد % مربوط بالتقدّم (ما بيرجعش لورا) وسطر «بنعمل إيه دلوقتي»');
  // الحشوية: بالكيلو وبالمستوى، والأعضاء ثابتة
  const v0 = await d.textContent('.zbxc[data-v="1"]'); await d.locator('[data-zr="vkg"]').fill('2'); await d.waitForTimeout(80);
  const v1 = await d.textContent('.zbxc[data-v="1"]'); assert(v0 !== v1 && /بعد نزول 2 كجم/.test(v1), v1);
  await d.click('[data-a="zbVm"][data-v="lv"]'); await d.locator('[data-zr="vlv"]').fill('6'); await d.waitForTimeout(80); assert(/مستوى 6\b/.test(await d.textContent('.zbxc[data-v="1"]')));
  assert(!/تقريبي|تجريبي/.test(await d.textContent('.zbvc')), 'بلا كلمة تقريبي/تجريبي (قرار المالك)');
  await shot(d, 'pro_tab.png');
  ok('الدهون الحشوية: تحكم بالكيلو (تنبؤ) وبالمستوى (يدوي) والمقطع العرضي يتغير، بلا «تقريبي/تجريبي»');
  // نسخة العميل تخفي ما لا يهمه
  await d.evaluate(() => DPApp.A.zbVw('cli')); await d.waitForSelector('.zbroot.zbcli');
  for (const s of ['#zbv_ecwr', '#zbv_pa', '.zbe', '.zbst', '.zbconf']) assert(!(await d.locator(s).first().isVisible()), 'ظاهر في نسخة العميل: ' + s);
  await d.evaluate(() => DPApp.A.zbVw('pro'));
  ok('نسخة العميل: بلا ثقة القراءة ولا ECW/TBW ولا زاوية الطور ولا طرق BMR ولا المراجع');
  // ===== 3) الطباعة A4
  await d.click('[data-a="zbPrint"]'); await d.waitForSelector('.zbdlg .zba4');
  let a4 = await d.textContent('.zba4'); assert(/زنها بودي/.test(a4) && /ECW\/TBW/.test(a4) && /Katch/.test(a4) && /الدهون الحشوية: الآن والمستهدف/.test(a4));
  await d.click('[data-a="zbPv"][data-v="cli"]'); a4 = await d.textContent('.zba4'); assert(!/ECW|Katch|Barakat|دقة القراءة/.test(a4) && /رسالة من أخصائيك/.test(a4), a4.slice(0, 400));
  await shot(d, 'a4_cli.png', '.zba4');
  await d.click('[data-a="zbPc"][data-v="bw"]'); assert(await d.locator('.zba4.bw').count() === 1); assert(/url\(#zbp-|url\(#hv/.test(await d.innerHTML('.zba4')), 'نقوش بدل الألوان');
  await d.click('[data-a="zbPrintX"]'); await d.waitForSelector('.zbdlg', { state: 'detached' });
  ok('طباعة A4: نسخة الأخصائي (ECW وBMR والمراجع) ونسخة العميل بدونها، وألوان أو أبيض وأسود بالنقوش');
  // ===== 4) اعتماد وتطبيق
  await d.evaluate(() => { const S = ZBPRO.state(), cv = document.createElement('canvas'); cv.width = 60; cv.height = 80; cv.getContext('2d').fillRect(0, 0, 60, 80); S.thumb = cv.toDataURL('image/jpeg', 0.7); S.wkid = null; });      // 2.74: كأنها ورقة اترفعت
  await d.click('[data-a="zbApply"]'); await d.waitForSelector('.toast:has-text("اتعتمد")');
  const c = await C(); assert.strictEqual(c.med.body.length, 1); const vis = c.med.visits.find((x) => x.src === 'zb'); assert(vis && vis.w === 84.6 && vis.bf === 26.8 && vis.mm === 35.2 && vis.visc === 11 && vis.mf === 1);
  assert.strictEqual(c.weight, 84.6); assert.strictEqual(c.bf, 26.8); assert.strictEqual(c.kcalManual, A.kcal); assert.strictEqual(c.proRef, 'actual'); assert(Math.abs(c.proGkg * 84.6 - A.pr) < 1);
  assert((c.appts || []).some((x) => /InBody/.test(x.note) && x.d === '2027-01-15'), JSON.stringify(c.appts));
  ok('«اعتماد وتطبيق»: الفحص في الملف الطبي (زيارة InBody)، الوزن والدهون، السعرات والبروتين على الخطة، وموعد القياس الجاي بعد 6 أسابيع');
  assert(/^data:image\/jpeg/.test(c.med.body[0].img || ''), '2.74: صورة الورقة اتحفظت مع الفحص');
  await d.evaluate(() => DPApp.A.tab('med')); await d.waitForSelector('.mfinbim img'); assert(/زنها بودي/.test(await d.textContent('.mfinbim')));
  await d.evaluate(() => { DPApp.A.tab('ph'); DPApp.A.mdT('inb'); }); await d.waitForSelector('.mdcard .mdgrid img'); assert(/صور InBody/.test(await d.textContent('.mdcard')));
  await d.evaluate(() => DPApp.A.tab('body')); ok('2.74: ورقة InBody اللي اتحلّلت في «زنها بودي» بتظهر تلقائياً في قسم InBody بالملف الطبي وفي «الوسائط ← InBody»');
  // ===== 5) الإرسال لـ«زنها» — نسخة العميل فقط
  const pl = await d.evaluate(() => ZBPRO.payload()); const pj = JSON.stringify(pl);
  assert(!/ecwr|"pa"|katch|mif|Barakat|Iraki|conf|flags|coach/.test(pj), pj.slice(0, 500)); assert(pl.fig && pl.fig.s.tr && pl.v && pl.tx.seg.rl);
  await d.click('[data-a="zbSend"]'); await d.waitForSelector('.toast:has-text("وصل «زنها بودي»")'); await cPoll();
  const z = await m.evaluate(() => JSON.parse(JSON.stringify(window.HissatiApp.state().zbody || [])));
  assert.strictEqual(z.length, 1); assert.strictEqual(z[0].k.w, 84.6); assert(z[0].v && z[0].v.lv0 === 11 && z[0].v.aft === 6); assert.strictEqual(z[0].next, '2027-01-15');
  ok('الإرسال: رسالة مشفّرة بنسخة العميل فقط (متجه المجسم، 4 مؤشرات، الحشوية، رسايلك، القياس الجاي) — بلا أرقام وأدوات الأخصائي');
  // ===== 6) «زنها»: الكارت والورقة
  await W.waitAll(m); await m.waitForSelector('.zbban'); await m.click('.zbban [data-act="zbOpen"]'); await m.waitForSelector('.zbsh .zb3d');
  assert(await m.locator('.zbsh .zb3d canvas, .zbsh .zb3d svg').count() >= 1); const sh = await m.textContent('.zbsh');
  assert(/الدهون اللي حوالين أعضائك/.test(sh) && /القياس الجاي/.test(sh) && /ابعت ورقة InBody لأخصائيك/.test(sh) && !/ECW|Katch|زاوية الطور/.test(sh), sh.slice(0, 300));
  await m.waitForTimeout(400); await shot(m, 'client_sheet.png', '.zbsh');
  await m.click('.zbsh [data-act="zbFm"][data-v="ideal"]'); assert.strictEqual(await m.getAttribute('.zbsh [data-act="zbFm"][data-v="ideal"]', 'aria-pressed'), 'true');
  await m.click('.zbsh [data-act="zbClose"]'); assert.strictEqual(await m.locator('.zbban').count(), 0, 'بعد الفتح يختفي التنبيه');
  await m.click('[data-act="sub"][data-v="progress"]').catch(() => {}); await m.click('[data-act="sub"][data-v="file"]').catch(() => {});
  if (await m.locator('.zbc').count()) assert(/زنها بودي/.test(await m.textContent('.zbc')));
  ok('«زنها»: تنبيه في «اليوم» وورقة فيها المجسم الآن/المستهدف والحشوية ورسايل أخصائيك والقياس الجاي وزر إرسال ورقة InBody — بلا أي أداة للأخصائي');
  assert.deepStrictEqual(errs, [], errs.join('\n'));
  console.log('\nنجح', n, 'اختبارات «زنها بودي»'); await close();
})().catch((e) => { console.log('✘', e && e.stack || e); console.log(errs.join('\n')); process.exit(1); });
