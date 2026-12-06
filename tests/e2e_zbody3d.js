// 2.31 «زنها بودي» التشريحي (قرار المالك 2026-12-06): مجسم Open Anatomy 3D بدل الإجرائي، بلا أعضاء تناسلية ولا حساسة،
// والحشوية بلا رأس، والدهون تحت الجلد = تلوين الجلد بالحالة، والثرب الحقيقي يتخن مع المستوى، وعند تعذّر الأصل يرجع الإجرائي.
// SHOTS=مجلد ← يحفظ لقطات للمراجعة قبل النشر.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), CORE = fs.readFileSync(path.join(ROOT, 'src/zb_core.js'), 'utf8'), ZBD = path.join(ROOT, 'worker/site/static/zb');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const sg = (ms, fs2) => ({ L: [1, 1], F: [1, 1], ms, fs: fs2 });
const FIG = (sex) => ({ sex, s: { ra: sg(['ok', 'ok'], ['ok', 'ok']), la: sg(['ok', 'ok'], ['ok', 'ok']), tr: sg(['ok', 'ok'], ['hi', 'ok']), rl: sg(['lo', 'ok'], ['ok', 'ok']), ll: sg(['lo', 'ok'], ['ok', 'ok']) } });
const HTML = '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff"><div id="a" style="width:520px;height:620px"></div><div id="b" style="width:420px;height:420px"></div><script>' + CORE.replace(/<\/script/g, '<\\/script') + '</script>';

(async () => {
  if (!fs.existsSync(path.join(ZBD, 'body-m.v1.bin'))) { console.log('⚠ الأصل غير موجود (tools/zb_body_asset.js) — تخطٍّ'); return; }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1000, height: 1100 } }), errs = [], hits = [];
  pg.on('pageerror', (e) => errs.push(String(e)));
  let block = false;
  await pg.route('http://zb.test/', (r) => r.fulfill({ contentType: 'text/html', body: HTML }));
  await pg.route('**/zb/body-*.bin', (r) => { const f = r.request().url().split('/').pop(); hits.push(r.request().url()); if (block) return r.abort(); r.fulfill({ contentType: 'application/octet-stream', body: fs.readFileSync(path.join(ZBD, f)), headers: { 'access-control-allow-origin': '*' } }); });
  await pg.goto('http://zb.test/');
  const mk = (id, kind, cfg) => pg.evaluate(([id, kind, cfg]) => { const v = window['V' + id] = new ZB.View(kind); document.getElementById(id).appendChild(v.cv); v.auto = false; v.set(cfg); return v.ok; }, [id, kind, cfg]);
  assert(await mk('a', 'body', { fig: FIG('m'), mode: 'pair', layer: 'b', pal: 'state' }), 'WebGL');
  await pg.waitForFunction(() => ZB.anat.m && (ZB.anat.m.parts || ZB.anat.m.fail));
  await pg.waitForFunction(() => /am$/.test(window.Va.built));
  // ===== 1) الأصل: التشريح موجود، والمحظور غير موجود في الملف أصلاً
  for (const sex of ['m', 'f']) {
    if (sex === 'f') await pg.evaluate(() => new Promise((r) => { const a = ZB.loadAnat('f', r); if (a) r(a); }));
    const I = await pg.evaluate((s) => ZB.anat[s].parts.map((p) => ({ k: p.k, g: p.g, s: p.s, vw: p.vw, b: [Math.min(...Array.from(p.d.p).filter((_, i) => i % 3 === 1)), Math.max(...Array.from(p.d.p).filter((_, i) => i % 3 === 1))] })), sex);
    const K = I.map((p) => p.k);
    for (const k of ['skin_tr', 'skin_ra', 'skin_la', 'skin_rl', 'skin_ll', 'liver', 'stomach', 'colon', 'small_intestine', 'kidney_l', 'heart', 'omentum_major', 'quadriceps_l', 'femur_l', 'shorts']) assert(K.includes(k), sex + ' ينقص ' + k);
    assert(!K.some((k) => /^(reproductive|prostate|uterus|ovar|fallopian|vagina|breast|penis|testi|scrot|genital)/i.test(k)), sex + ': جزء تناسلي/حساس: ' + K.join(','));
    if (sex === 'f') assert(K.includes('top'), 'توب للأنثى');
    const V = I.filter((p) => p.vw.includes('v'));
    assert(!V.some((p) => /skull|mandible|teeth|spine_cervical|brain|eye|skin_hd|neck/.test(p.k)), sex + ': الحشوية فيها رأس: ' + V.map((p) => p.k).join(','));
    assert(I.filter((p) => p.g === 'mus' && /_(l|r)$/.test(p.k) && /^(quadriceps|calf|upper_arm|forearm|chest|gluteal)/.test(p.k)).every((p) => p.s), 'العضلات مربوطة بأجزاء InBody');
  }
  // الجلد في منطقة الأربية (ذكر): لا رؤوس جلد أمامية في صندوق الأعضاء التناسلية
  const gen = await pg.evaluate(() => { let c = 0; ZB.anat.m.parts.filter((p) => p.g === 'skin').forEach((p) => { const P = p.d.p; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < 0.04 && P[i + 1] > 0.72 && P[i + 1] < 0.85 && P[i + 2] > 0.05) c++; }); return c; });
  assert.strictEqual(gen, 0, 'جلد الأعضاء التناسلية الخارجية محذوف');
  ok('الأصل التشريحي (ذكر وأنثى): جلد مقسوم على أجزاء InBody الخمسة، عضلات وعظام وأحشاء وثرب — بلا أعضاء تناسلية ولا ثدي ولا رأس في الحشوية، وشورت (وتوب للأنثى)');
  // ===== 2) العرض: ألوان الحالة، الطبقات، الاختيار
  const st = await pg.evaluate(() => { const v = window.Va, by = (k, ph) => v.parts.find((p) => p.an.k === k && p.ph === ph); const s = (p) => { const x = v.style(p); return { c: x.c && x.c.map((q) => Math.round(q * 255)), a: x.a, show: x.show }; };
    return { n: v.parts.length, skTr0: s(by('skin_tr', 0)), skTr1: s(by('skin_tr', 1)), q0: s(by('quadriceps_l', 0)), q1: s(by('quadriceps_l', 1)), sh: s(by('shorts', 0)) }; });
  assert.deepStrictEqual(st.skTr0.c, [0xe0, 0x95, 0x2f], 'دهون الجذع عالية الآن ← جلد برتقالي'); assert.deepStrictEqual(st.skTr1.c, [0xe9, 0xc4, 0x8f], 'المستهدف طبيعي');
  assert.deepStrictEqual(st.q0.c, [0x3b, 0x82, 0xc4], 'عضل الرجل أقل ← أزرق'); assert.deepStrictEqual(st.q1.c, [0x24, 0x94, 0x5f]);
  assert(st.sh.show && st.sh.a === 1 && st.skTr0.a < 1);
  await pg.evaluate(() => window.Va.set({ layer: 'm' })); assert.strictEqual(await pg.evaluate(() => window.Va.style(window.Va.parts.find((p) => p.an.g === 'skin')).show), false);
  await pg.evaluate(() => window.Va.set({ layer: 'f' })); assert.strictEqual(await pg.evaluate(() => window.Va.style(window.Va.parts.find((p) => p.an.g === 'mus')).show), false);
  await pg.evaluate(() => window.Va.set({ layer: 'b' }));
  const picked = await pg.evaluate(() => new Promise((r) => { const v = window.Va; v.cfg.onPick = r; v.view(0); v.snap(); const W = v.cv.clientWidth, H = v.cv.clientHeight; let best = null; ['tr', 'rl'].forEach(() => {}); v.pickAt(W * 0.5 + 0.0, H * 0.5); setTimeout(() => r('none'), 500); }));
  assert(['tr', 'rl', 'll', 'ra', 'la', null].includes(picked), 'pick: ' + picked);
  ok('العرض الآن/المستهدف: الجلد بلون حالة الدهون، والعضل بلون حالته، والطبقات (عضل/دهون/الاثنين) واللمس يختار الجزء');
  if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await pg.evaluate(() => { window.Va.view(0.25); window.Va.snap(); }); await pg.locator('#a').screenshot({ path: path.join(process.env.SHOTS, 'body_pair_m.png') }); }
  // ===== 3) الحشوية: الثرب يتخن مع المستوى والأعضاء ثابتة
  await mk('b', 'visc', { sex: 'm', lv: 2 });
  const om = await pg.evaluate(() => { const v = window.Vb, o = v.parts.find((p) => p.an.k === 'omentum_major'), l = v.parts.find((p) => p.an.k === 'liver'); const a = v.style(o); v.set({ lv: 16 }); const c = v.style(o); return { built: v.built, i0: a.inf, i1: c.inf, a0: a.a, a1: c.a, liv: l.base === v.parts.find((p) => p.an.k === 'liver').base && !v.style(l).inf, ks: v.parts.map((p) => p.an.k) }; });
  assert.strictEqual(om.built, 'viscam'); assert(om.i1 > om.i0 * 3 && om.a1 > om.a0, JSON.stringify(om)); assert(om.liv, 'الكبد ثابت');
  assert(!om.ks.some((k) => /skull|mandible|skin_hd|neck|spine_cervical/.test(k)));
  if (process.env.SHOTS) for (const lv of [2, 16]) { await pg.evaluate((lv) => { window.Vb.set({ lv }); window.Vb.view(0.5); window.Vb.snap(); }, lv); await pg.locator('#b').screenshot({ path: path.join(process.env.SHOTS, 'visc_m_lv' + lv + '.png') }); }
  ok('الحشوية: أحشاء حقيقية بلا رأس، والثرب يتخن ولونه يقوى من مستوى 2 لـ16، والأعضاء نفسها ثابتة');
  if (process.env.SHOTS) { await pg.evaluate(() => { window.Va.set({ fig: { ...window.Va.cfg.fig, sex: 'f' } }); }); await pg.waitForFunction(() => /af$/.test(window.Va.built)); await pg.evaluate(() => { window.Va.view(0.25); window.Va.snap(); }); await pg.locator('#a').screenshot({ path: path.join(process.env.SHOTS, 'body_pair_f.png') });
    await pg.evaluate(() => { window.Va.set({ mode: 'ideal', snapT: true }); window.Va.view(Math.PI); window.Va.snap(); }); await pg.locator('#a').screenshot({ path: path.join(process.env.SHOTS, 'body_back_f.png') });
    await pg.evaluate(() => { window.Va.set({ fig: { ...window.Va.cfg.fig, sex: 'm' }, mode: 'ideal', layer: 'm' }); window.Va.view(0); window.Va.snap(); }); await pg.locator('#a').screenshot({ path: path.join(process.env.SHOTS, 'body_muscle_m.png') }); }
  // ===== 2.32 المراجعة المنطقية لأرقام الورقة: صفر إنذار على ورقة حقيقية سليمة، وكل غلطة قراءة شائعة تتعلّم في خانتها
  const VR = await pg.evaluate(() => {
    const ok = () => ({ device: 'InBody370S', height: 173, v: { w: 76.9, smm: 35.2, bfm: 15.6, pbf: 20.2, ffm: 61.3, tbw: 44.9, vfl: 6, bmr: 1695, bmi: 25.7 },
      seg: { lean: { la: { kg: 3.55, pct: 108.6 }, ra: { kg: 3.58, pct: 109.4 }, tr: { kg: 27.8, pct: 106.5 }, ll: { kg: 8.89, pct: 97.7 }, rl: { kg: 8.97, pct: 98.5 } }, fat: { la: { kg: 0.8, pct: 129.8 }, ra: { kg: 0.8, pct: 128 }, tr: { kg: 8.6, pct: 205.3 }, ll: { kg: 2.1, pct: 125.1 }, rl: { kg: 2.2, pct: 126.7 } } } });
    const keys = (f) => { const s = ok(); f(s); const o = {}; ZB.verify(s).forEach((q) => q.k.forEach((k) => (o[k] = 1))); return Object.keys(o).sort(); };
    return { clean: keys(() => {}), swap: keys((s) => (s.v.w = 79.6)), drop: keys((s) => (s.v.bfm = 1.56)), pbf: keys((s) => (s.v.pbf = 2.02)), bmi: keys((s) => (s.v.bmi = 2.57)), tbw: keys((s) => (s.v.tbw = 4.49)), bmr: keys((s) => (s.v.bmr = 1965)),
      arm: keys((s) => (s.seg.lean.la.kg = 35.5)), trf: keys((s) => (s.seg.fat.tr.kg = 86)), pct: keys((s) => (s.seg.fat.rl.pct = 1267)), noDev: keys((s) => { s.device = ''; s.v.bmr = 1965; }) };
  });
  assert.deepStrictEqual(VR.clean, [], 'إنذار كاذب على ورقة سليمة: ' + VR.clean);
  for (const [c, k] of [['swap', 'w'], ['drop', 'bfm'], ['pbf', 'pbf'], ['bmi', 'bmi'], ['tbw', 'tbw'], ['bmr', 'bmr'], ['arm', 'lean.la.kg'], ['trf', 'fat.tr.kg'], ['pct', 'fat.rl.pct']]) assert(VR[c].includes(k), c + ' لم يُكتشف: ' + JSON.stringify(VR[c]));
  assert(!VR.noDev.includes('bmr'), 'معادلة الحرق لأجهزة InBody فقط');
  ok('المراجعة المنطقية: صفر إنذار على ورقة حقيقية سليمة، و9 أغلاط قراءة شائعة (رقم مقلوب، علامة عشرية ضايعة، رقم ×10) كلها اتعلّمت في خانتها');
  // ===== 4) تعذّر الأصل ← المجسم الإجرائي بلا أخطاء
  const pg2 = await b.newPage(); pg2.on('pageerror', (e) => errs.push('2: ' + e)); block = true;
  await pg2.route('http://zb.test/', (r) => r.fulfill({ contentType: 'text/html', body: HTML })); await pg2.route('**/zb/body-*.bin', (r) => r.abort());
  await pg2.goto('http://zb.test/');
  await pg2.evaluate(() => { const v = window.Vx = new ZB.View('body'); document.getElementById('a').appendChild(v.cv); v.set({ fig: { sex: 'm', s: {} }, mode: 'pair' }); });
  await pg2.waitForFunction(() => ZB.anat.m && ZB.anat.m.fail);
  assert.strictEqual(await pg2.evaluate(() => window.Vx.built), 'body2'); assert(await pg2.evaluate(() => window.Vx.parts.length > 10));
  ok('تعذّر تحميل الأصل ← يرجع المجسم الإجرائي (نفس الألوان والوظائف)');
  assert(hits.every((u) => /^https:\/\/hessanu\.ah6171317\.workers\.dev\/zb\/body-[mf]\.v1\.bin$/.test(u)), hits.join());
  assert.deepStrictEqual(errs, [], errs.join('\n'));
  console.log('\nنجح', n, 'اختبارات «زنها بودي» التشريحي'); await b.close();
})().catch((e) => { console.log('✘', e && e.stack || e); process.exit(1); });
