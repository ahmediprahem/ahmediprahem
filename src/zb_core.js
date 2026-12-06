// ================= 2.30 «زنها بودي» — النواة المشتركة بين «زنها Pro» و«زنها» (ES5، بلا مكتبات خارجية)
// 1) ZB.R: قواعد التحليل (مسودة ب0 — docs/zenha_body_rules.md؛ أي رقم علاجي هنا يحتاج موافقة المالك).
// 2) ZB.analyze(scan, opts): كل الأرقام بحساب محدد (المساعد لا يحسب شيئاً): المؤشرات وحالاتها، فحص اتساق القراءة، المقارنة بالسابق (حقيقي ولا تذبذب)،
//    الطاقة (BMR بثلاث طرق والصرف الحقيقي من التكوين)، الماكروز، المستهدف (الشكل بعد الوصول للمثالي)، الأجزاء الخمسة، الحشوية، الاستراتيجيات بمراجعها، موعد الفحص.
// 3) ZB.view: رسّام WebGL مكتوب يدوياً (Lambert + إضاءة حافة + ألياف خفيفة) لمجسم الجسم (الآن/المستهدف/تحوّل/جنباً إلى جنب) ولجذع الدهون الحشوية بأعضاء تشريحية ثابتة الحجم.
// 4) ZB.fig2d وZB.xs: بدائل SVG (بلا WebGL وللطباعة الأبيض والأسود بالنقوش).
// يُرسل للعميل «متجه المعاملات» فقط (بضع مئات من البايتات) ويُعاد بناء المجسم في «زنها».
(function (G) {
  var ZB = G.ZB = G.ZB || {};
  var SEGS = ['ra', 'la', 'tr', 'rl', 'll'];
  var SEGN = { ra: 'الذراع اليمين', la: 'الذراع الشمال', tr: 'الجذع', rl: 'الرجل اليمين', ll: 'الرجل الشمال' };
  ZB.SEGS = SEGS; ZB.SEGN = SEGN;
  // ---------- 1) القواعد (مسودة للمالك)
  var R = ZB.R = {
    pbf: { m: [10, 20], f: [18, 28] }, vfl: 10, ecwr: [0.36, 0.39], pa: 5, asmi: { m: 7.0, f: 5.5 }, bmiN: 25,
    seg: { lo: 90, hi: 110, fhi: 160, flo: 80 }, imb: 5,
    mdc: { w: 0.5, bfm: 1.0, smm: 0.6, pbf: 1.0 },
    act: [[1.2, 'خامل'], [1.375, 'نشاط خفيف'], [1.55, 'متوسط'], [1.725, 'عالي'], [1.9, 'عالي جداً']],
    def: { loss: 0.20, recomp: 0.05 }, sur: { gain: 0.075 },
    pro: { loss: 2.4, gain: 2.2, recomp: 2.2, keep: 1.6, none: 1.6 }, kidneyCap: 0.8, fat: 0.27,
    eFM: 9400, eFFM: 1800, vShare: 0.77, next: 28, nextSlow: 42, fast: 1.0
  };
  var GOALS = ZB.GOALS = { loss: 'نزول دهون', gain: 'زيادة عضل', recomp: 'إعادة تشكيل', keep: 'ثبات وصحة' };
  function num(x) { var n = typeof x === 'number' ? x : parseFloat(String(x == null ? '' : x).replace(',', '.')); return isFinite(n) ? n : null; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  ZB.num = num; ZB.r1 = r1;
  function fmt(x, d) { if (x == null || !isFinite(x)) return '—'; var k = Math.pow(10, d == null ? 1 : d); return String(Math.round(x * k) / k); }
  ZB.fmt = fmt;
  function addDays(iso, n) { var d = new Date((iso || new Date().toISOString().slice(0, 10)) + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  // التنبؤ بالحشوية بعد نزول kg (Chaston & Dixon 2008؛ Hall 2008): الحشوية تقل بنسبة أكبر من باقي الدهون في النزول المتوسط
  function vpred(lv0, fm0, kg) { if (!(lv0 > 0) || !(fm0 > 0)) return lv0; var dFM = Math.max(0, kg) * R.vShare, pF = dFM / fm0, r = Math.exp(0.3 - 0.01 * dFM), pV = Math.min(0.9, pF * r); return Math.max(1, lv0 * (1 - pV)); }
  ZB.vpred = vpred;
  // ---------- 2) التحليل
  // ---------- 1ب) 2.32 مراجعة منطقية لأرقام الورقة (قبل الاعتماد): علاقات حسابية ثابتة في ورقة InBody + مدى معقول لكل رقم.
  // تُعلِّم الخانة المشكوك فيها فقط — لا تغيّر أي رقم ولا قرار؛ الأخصائي يراجع ويصحّح. على القيم المقروءة نفسها (لا المحسوبة).
  ZB.verify = function (sc) {
    sc = sc || {}; var sv = sc.v || {}, v = {}, k, out = [], h = num(sc.height), add = function (keys, t) { out.push({ k: keys, t: t }); };
    for (k in sv) if (Object.prototype.hasOwnProperty.call(sv, k)) { var n = num(sv[k]); if (n != null) v[k] = n; }
    if (v.w != null && v.ffm != null && v.bfm != null && Math.abs(v.ffm + v.bfm - v.w) > 0.3) add(['w', 'ffm', 'bfm'], 'الوزن ' + fmt(v.w) + ' لا يساوي الكتلة الخالية ' + fmt(v.ffm) + ' + الدهون ' + fmt(v.bfm) + ' (= ' + fmt(v.ffm + v.bfm) + ')');
    if (v.w && v.bfm != null && v.pbf != null && Math.abs(v.bfm / v.w * 100 - v.pbf) > 0.6) add(['pbf', 'bfm', 'w'], 'نسبة الدهون ' + fmt(v.pbf) + '% لا تطابق الدهون ÷ الوزن (= ' + fmt(v.bfm / v.w * 100) + '%)');
    if (v.w && h && v.bmi != null && Math.abs(v.w / Math.pow(h / 100, 2) - v.bmi) > 0.4) add(['bmi', 'w'], 'مؤشر الكتلة ' + fmt(v.bmi) + ' لا يطابق الوزن ÷ مربع الطول (= ' + fmt(v.w / Math.pow(h / 100, 2)) + ')');
    if (/inbody/i.test(sc.device || '') && v.bmr != null && v.ffm != null && Math.abs(370 + 21.6 * v.ffm - v.bmr) > 40) add(['bmr', 'ffm'], 'الحرق الأساسي ' + fmt(v.bmr, 0) + ' بعيد عن معادلة الجهاز من الكتلة الخالية (= ' + fmt(370 + 21.6 * v.ffm, 0) + ')');
    if (v.tbw != null && v.ffm && (v.tbw / v.ffm < 0.68 || v.tbw / v.ffm > 0.78)) add(['tbw', 'ffm'], 'مية الجسم ' + fmt(v.tbw) + ' بعيدة عن المعتاد (حوالي 73% من الكتلة الخالية = ' + fmt(v.ffm * 0.73) + ')');
    if (v.smm != null && v.ffm != null && (v.smm > v.ffm * 0.7 || v.smm < v.ffm * 0.35)) add(['smm', 'ffm'], 'العضل الهيكلي ' + fmt(v.smm) + ' بعيد عن المتوقع من الكتلة الخالية ' + fmt(v.ffm));
    [['pbf', 2, 75], ['vfl', 1, 30], ['w', 20, 300], ['ecwr', 0.3, 0.45], ['pa', 1, 15], ['bmi', 10, 80]].forEach(function (q) { if (v[q[0]] != null && (v[q[0]] < q[1] || v[q[0]] > q[2])) add([q[0]], 'رقم ' + fmt(v[q[0]], q[0] === 'ecwr' ? 3 : 1) + ' خارج المدى المعقول — غالباً قراءة غلط'); });
    var seg = sc.seg || {}, g = function (q, s, f) { return num(((seg[q] || {})[s] || {})[f]); }, RG = { lean: { kg: { a: [0.5, 10], tr: [8, 50], l: [3, 25] }, pct: [40, 250] }, fat: { kg: { a: [0.05, 15], tr: [0.5, 70], l: [0.2, 30] }, pct: [10, 900] } }, NM = { lean: 'عضل', fat: 'دهون' };
    ['lean', 'fat'].forEach(function (q) {
      SEGS.forEach(function (s) { var x = g(q, s, 'kg'), p = g(q, s, 'pct'), r = RG[q].kg[s === 'tr' ? 'tr' : s === 'ra' || s === 'la' ? 'a' : 'l'];
        if (x != null && (x < r[0] || x > r[1])) add([q + '.' + s + '.kg'], NM[q] + ' ' + ZB.SEGN[s] + ' ' + fmt(x, 2) + ' كجم خارج المدى المعقول');
        if (p != null && (p < RG[q].pct[0] || p > RG[q].pct[1])) add([q + '.' + s + '.pct'], NM[q] + ' ' + ZB.SEGN[s] + ' ' + fmt(p) + '% خارج المدى المعقول'); });
      [['ra', 'la', 1.35], ['rl', 'll', 1.3]].forEach(function (pr) { var a = g(q, pr[0], 'kg'), b = g(q, pr[1], 'kg'); if (q === 'lean' && a && b && Math.max(a, b) / Math.min(a, b) > pr[2]) add([q + '.' + pr[0] + '.kg', q + '.' + pr[1] + '.kg'], 'فرق كبير بين ' + ZB.SEGN[pr[0]] + ' (' + fmt(a, 2) + ') و' + ZB.SEGN[pr[1]] + ' (' + fmt(b, 2) + ') — اتأكد إن الرقمين اتقروا صح'); });
      var all = SEGS.map(function (s) { return g(q, s, 'kg'); }), tot = q === 'lean' ? v.ffm : v.bfm, lim = q === 'lean' ? [0.7, 1.0] : [0.75, 1.1];
      if (tot && all.every(function (x) { return x != null; })) { var sm = all.reduce(function (a, b) { return a + b; }, 0); if (sm / tot < lim[0] || sm / tot > lim[1]) add(SEGS.map(function (s) { return q + '.' + s + '.kg'; }), 'مجموع ' + NM[q] + ' الأجزاء ' + fmt(sm) + ' كجم بعيد عن ' + (q === 'lean' ? 'الكتلة الخالية' : 'كتلة الدهون') + ' ' + fmt(tot) + ' — غالباً رقم جزء اتقرا غلط'); }
    });
    return out;
  };
  ZB.analyze = function (sc, o) {
    sc = sc || {}; o = o || {}; var v = {}, k, sv = sc.v || {};
    for (k in sv) if (Object.prototype.hasOwnProperty.call(sv, k)) { var n = num(sv[k]); if (n != null) v[k] = n; }
    var sex = sc.sex === 'f' ? 'f' : 'm', h = num(sc.height), age = num(sc.age), goal = GOALS[o.goal] ? o.goal : 'loss', weeks = cl(num(o.weeks) || 12, 2, 52);
    if (v.bfm == null && v.w != null && v.pbf != null) v.bfm = r1(v.w * v.pbf / 100);
    if (v.pbf == null && v.w && v.bfm != null) v.pbf = r1(v.bfm / v.w * 100);
    if (v.ffm == null && v.w != null && v.bfm != null) v.ffm = r1(v.w - v.bfm);
    if (v.bmi == null && v.w && h) v.bmi = r1(v.w / Math.pow(h / 100, 2));
    var lean = (sc.seg || {}).lean || {}, fat = (sc.seg || {}).fat || {}, gk = function (o2, s, f) { return num((o2[s] || {})[f]); };
    var app = ['ra', 'la', 'rl', 'll'].map(function (s) { return gk(lean, s, 'kg'); });
    var asmi = app.every(function (x) { return x != null; }) && h ? r1((app[0] + app[1] + app[2] + app[3]) / Math.pow(h / 100, 2)) : num(v.smi);
    var rg = R.pbf[sex], st = {};
    st.pbf = v.pbf == null ? '' : v.pbf < rg[0] ? 'lo' : v.pbf > rg[1] ? 'hi' : 'ok';
    st.vfl = v.vfl == null ? '' : v.vfl >= R.vfl ? 'hi' : 'ok';
    st.ecwr = v.ecwr == null ? '' : v.ecwr > R.ecwr[1] ? 'hi' : v.ecwr < R.ecwr[0] ? 'lo' : 'ok';
    st.pa = v.pa == null ? '' : v.pa < R.pa ? 'lo' : 'ok';
    st.asmi = asmi == null ? '' : asmi < R.asmi[sex] ? 'lo' : 'ok';
    st.bmi = v.bmi == null ? '' : v.bmi >= R.bmiN ? 'hi' : v.bmi < 18.5 ? 'lo' : 'ok';
    // فحص اتساق القراءة (للأخصائي)
    var ver = ZB.verify(sc), bad = {}, chk = ver.map(function (q) { q.k.forEach(function (x) { bad[x] = 1; }); return q.t; });
    if (v.ecwr != null && v.ecwr > R.ecwr[1]) chk.push('مية برّا الخلايا عالية: قراءة الدهون والعضل أقل دقة في الحالة دي');
    if (v.w == null) chk.push('الوزن ناقص');
    var conf = chk.length ? (chk.length > 1 ? 'low' : 'mid') : 'high';
    // تنبيهات التفسير (للأخصائي)
    var fl = [];
    if (st.bmi === 'ok' && st.pbf === 'hi') fl.push({ k: 'hidden', t: 'سمنة مخفية: الوزن ومؤشر الكتلة طبيعيين، لكن نسبة الدهون ' + fmt(v.pbf) + '% أعلى من المعدل', ref: 'Oliveros 2014' });
    if (st.asmi === 'lo' && st.pbf === 'hi') fl.push({ k: 'sarc', t: 'سمنة ساركوبينية محتملة: عضل الأطراف ' + fmt(asmi) + ' كجم/م² مع دهون عالية', ref: 'EWGSOP2 2019 · ESPEN/EASO 2022' });
    else if (st.asmi === 'lo') fl.push({ k: 'lowm', t: 'عضل الأطراف منخفض (' + fmt(asmi) + ' كجم/م²)', ref: 'EWGSOP2 2019' });
    if (st.ecwr === 'hi') fl.push({ k: 'ecw', t: 'ECW/TBW ' + fmt(v.ecwr, 3) + ': احتمال احتباس سوائل أو التهاب — فسّر الوزن بحذر', ref: 'InBody' });
    if (st.pa === 'lo') fl.push({ k: 'pa', t: 'زاوية الطور ' + fmt(v.pa) + '° منخفضة', ref: 'Norman 2012' });
    if (st.vfl === 'hi') fl.push({ k: 'vfl', t: 'الدهون الحشوية مستوى ' + fmt(v.vfl, 0) + ' (المساحة حوالي ' + Math.round(v.vfl * 10) + ' سم²)', ref: 'InBody' });
    if (o.kidney) fl.push({ k: 'kid', t: 'مرض كلوي: البروتين محدود بسقف ' + R.kidneyCap + ' جم/كجم والقرار للأخصائي', ref: 'KDOQI 2020' });
    var imb = function (a, b, nm) { var x = gk(lean, a, 'kg'), y = gk(lean, b, 'kg'); if (x && y) { var d = Math.abs(x - y) / Math.max(x, y) * 100; if (d > R.imb) fl.push({ k: 'imb', t: 'فرق عضل ' + nm + ' يمين/شمال ' + fmt(d, 0) + '%', ref: '' }); return d; } return 0; };
    var imbA = imb('ra', 'la', 'الذراعين'), imbL = imb('rl', 'll', 'الرجلين');
    // المقارنة بالفحص السابق
    var pv = o.prev && o.prev.v ? o.prev : null, cmp = null, days = 0;
    if (pv) {
      var p = {}; for (k in pv.v) if (Object.prototype.hasOwnProperty.call(pv.v, k)) { var n2 = num(pv.v[k]); if (n2 != null) p[k] = n2; }
      if (p.bfm == null && p.w != null && p.pbf != null) p.bfm = p.w * p.pbf / 100; if (p.ffm == null && p.w != null && p.bfm != null) p.ffm = p.w - p.bfm;
      days = Math.max(1, Math.round((new Date((sc.date || '2000-01-01') + 'T12:00') - new Date((pv.date || '2000-01-01') + 'T12:00')) / 864e5));
      cmp = ['w', 'bfm', 'smm', 'pbf'].filter(function (q) { return v[q] != null && p[q] != null; }).map(function (q) { var d = r1(v[q] - p[q]); return { k: q, now: v[q], was: p[q], d: d, mdc: R.mdc[q], real: Math.abs(d) >= R.mdc[q] }; });
      if (v.vfl != null && p.vfl != null) cmp.push({ k: 'vfl', now: v.vfl, was: p.vfl, d: r1(v.vfl - p.vfl), mdc: 1, real: Math.abs(v.vfl - p.vfl) >= 1 });
    }
    // الطاقة
    var act = num(o.act) || 1.375, katch = v.ffm != null ? Math.round(370 + 21.6 * v.ffm) : null;
    var mif = v.w != null && h && age ? Math.round(10 * v.w + 6.25 * h - 5 * age + (sex === 'm' ? 5 : -161)) : null, dev = v.bmr != null ? Math.round(v.bmr) : null;
    var bmrM = o.bmrM && { katch: katch, mif: mif, dev: dev }[o.bmrM] != null ? o.bmrM : katch != null ? 'katch' : dev != null ? 'dev' : 'mif';
    var bmr = { katch: katch, mif: mif, dev: dev }[bmrM], tdee = bmr ? Math.round(bmr * act) : null, real = null;
    if (pv && cmp && num(o.intake) && days >= 7) {
      var dF = (v.bfm != null && p.bfm != null) ? v.bfm - p.bfm : null, dL = (v.ffm != null && p.ffm != null) ? v.ffm - p.ffm : null;
      if (dF != null && dL != null) real = Math.round(num(o.intake) - (dF * R.eFM + dL * R.eFFM) / days);
    }
    var hiFat = st.pbf === 'hi', mode = goal === 'gain' && hiFat ? 'recomp' : goal;      // زيادة عضل مع دهون عالية ← إعادة تشكيل أولاً (Barakat 2020)
    var base = o.plateau && real ? real : tdee, kcal = null;
    if (base) kcal = mode === 'loss' ? base * (1 - (num(o.def) != null ? num(o.def) : R.def.loss)) : mode === 'recomp' ? base * (1 - R.def.recomp) : mode === 'gain' ? base * (1 + R.sur.gain) : base;
    if (kcal) kcal = Math.round(kcal / 10) * 10;
    var train = o.train !== false, pr = train ? R.pro[mode] : R.pro.none, protein = v.ffm != null ? Math.round(pr * v.ffm) : null;
    if (o.kidney && v.w) protein = Math.min(protein || 1e9, Math.round(R.kidneyCap * v.w));
    var fatG = kcal ? Math.round(kcal * R.fat / 9) : null, carb = kcal && protein != null ? Math.max(0, Math.round((kcal - protein * 4 - fatG * 9) / 4)) : null;
    // المستهدف: الشكل بعد الوصول للمثالي (قابل للتعديل من الأخصائي)
    var pbfT = num(o.pbfT), leanT = num(o.leanT);
    if (pbfT == null) pbfT = v.pbf == null ? null : mode === 'gain' || mode === 'keep' ? v.pbf : Math.min(v.pbf, rg[1] - 2);
    if (leanT == null && v.ffm != null) leanT = r1(v.ffm + (mode === 'gain' ? (v.w || 0) * 0.00375 * weeks * 0.5 : mode === 'recomp' ? 0.06 * weeks : 0));
    var wT = leanT != null && pbfT != null ? r1(leanT / (1 - pbfT / 100)) : null, fmT = wT != null ? r1(wT - leanT) : null;
    var rate = wT != null && v.w ? (v.w - wT) / weeks : 0, fast = v.w && rate / v.w * 100 > R.fast;
    if (fast) fl.push({ k: 'fast', t: 'المستهدف محتاج نزول ' + fmt(rate) + ' كجم/أسبوع (أسرع من 1% من الوزن) — طوّل المدة', ref: '' });
    var smmT = v.smm != null && leanT != null && v.ffm ? r1(v.smm * leanT / v.ffm) : null;
    var lv0 = v.vfl, fLoss = fmT != null && v.bfm != null ? Math.max(0, v.bfm - fmT) : 0, lvT = lv0 != null ? r1(vpred(lv0, v.bfm || 20, fLoss / R.vShare)) : null;
    // الأجزاء الخمسة
    var segs = {}, fr = fmT != null && v.bfm ? fmT / v.bfm : 1, lr = leanT != null && v.ffm ? leanT / v.ffm : 1;
    SEGS.forEach(function (s) {
      var lp = gk(lean, s, 'pct'), fp = gk(fat, s, 'pct'), est = fp == null; if (lp == null) lp = 100;
      if (est) fp = v.pbf != null ? cl(100 * v.pbf / ((rg[0] + rg[1]) / 2), 40, 300) * (s === 'tr' ? 1.1 : 0.9) : 100;      // تقدير من النسبة الكلية لو الورقة بلا دهون الأجزاء
      var lpI = lp * lr; if (mode !== 'loss' && lp < R.seg.lo) lpI = Math.max(lpI, R.seg.lo + 4);
      var fpI = fp * Math.pow(fr, s === 'tr' ? 1.15 : 1);
      segs[s] = { lp: r1(lp), fp: r1(fp), lpI: r1(lpI), fpI: r1(fpI), kg: gk(lean, s, 'kg'), fkg: gk(fat, s, 'kg'),
        ms: lp < R.seg.lo ? 'lo' : lp > R.seg.hi ? 'hi' : 'ok', fs: est ? (s === 'tr' && st.pbf === 'hi' ? 'hi' : 'ok') : fp > R.seg.fhi ? 'hi' : fp < R.seg.flo ? 'lo' : 'ok', est: est,
        msI: lpI < R.seg.lo ? 'lo' : lpI > R.seg.hi ? 'hi' : 'ok', fsI: est ? (s === 'tr' && pbfT != null && pbfT > rg[1] ? 'hi' : 'ok') : fpI > R.seg.fhi ? 'hi' : fpI < R.seg.flo ? 'lo' : 'ok' };
    });
    var A = { sex: sex, h: h, age: age, goal: goal, mode: mode, weeks: weeks, v: v, asmi: asmi, st: st, chk: chk, bad: bad, conf: conf, flags: fl, cmp: cmp, days: days, imb: { a: imbA, l: imbL },
      e: { katch: katch, mif: mif, dev: dev, bmrM: bmrM, bmr: bmr, act: act, tdee: tdee, real: real, kcal: kcal, protein: protein, fat: fatG, carb: carb, pr: pr },
      t: { pbf: pbfT, lean: leanT, w: wT, fm: fmT, smm: smmT, vfl: lvT, rate: r1(rate) }, segs: segs, visc: { lv0: lv0, fm0: v.bfm, lvT: lvT },
      next: addDays(sc.date, mode === 'recomp' || mode === 'gain' ? R.nextSlow : R.next) };
    A.strat = strat(A, o); A.tx = txTpl(A); A.fig = figOf(A);
    return A;
  };
  // ---------- الاستراتيجيات بمستوى الدليل ومراجعها (مسودة ب0)
  function strat(A, o) {
    var S = [], v = A.v, e = A.e;
    if (A.goal === 'gain' && A.mode === 'recomp') {
      S.push({ id: 'recomp', ev: 3, t: 'ابدأ بإعادة التشكيل قبل الزيادة', why: 'نسبة الدهون ' + fmt(v.pbf) + '%' + (v.vfl != null ? ' والحشوية ' + fmt(v.vfl, 0) : '') + '. الزيادة دلوقتي هتزوّد دهون أكتر من العضل.', how: 'سعرات قريبة من الصيانة (' + (e.kcal || '—') + ')، بروتين ' + e.pr + ' جم/كجم كتلة خالية، وتدريج أحمال المقاومة.', ref: 'Barakat 2020 (Strength Cond J) · ISSN 2017 (Aragon)' });
      S.push({ id: 'surplus', ev: 2, t: 'بعدها زيادة تدريجية في السعرات', why: 'لما نسبة الدهون توصل ' + fmt(A.t.pbf) + '%. الزيادة السريعة أغلبها دهون.', how: 'فائض ' + Math.round(R.sur.gain * 100) + '% وزيادة 0.25–0.5% من الوزن أسبوعياً، وتتعدل بالقياس الجاي.', ref: 'Iraki 2019 (Sports)' });
    } else if (A.mode === 'gain') S.push({ id: 'surplus', ev: 2, t: 'زيادة تدريجية في السعرات', why: 'الدهون في المعدل، فالفائض الصغير يبني عضل بأقل دهون.', how: 'فائض ' + Math.round(R.sur.gain * 100) + '% (' + (e.kcal || '—') + ' سعر) وزيادة 0.25–0.5% من الوزن أسبوعياً.', ref: 'Iraki 2019 (Sports) · Morton 2018 (BJSM)' });
    else if (A.mode === 'loss') S.push({ id: 'deficit', ev: 3, t: 'عجز معتدل مع بروتين عالي', why: 'الهدف نزول دهون مع الحفاظ على العضل.', how: 'عجز ' + Math.round((num(o.def) != null ? num(o.def) : R.def.loss) * 100) + '% (' + (e.kcal || '—') + ' سعر)، بروتين ' + e.pr + ' جم/كجم كتلة خالية، وتمرين مقاومة.', ref: 'Helms 2014 · ISSN 2017 (Jäger)' });
    else if (A.mode === 'recomp') S.push({ id: 'recomp', ev: 3, t: 'إعادة تشكيل', why: 'نزول دهون وزيادة عضل في نفس الوقت.', how: 'سعرات قريبة من الصيانة وبروتين ' + e.pr + ' جم/كجم كتلة خالية.', ref: 'Barakat 2020 (Strength Cond J)' });
    var dw = A.cmp ? A.cmp.filter(function (c) { return c.k === 'w'; })[0] : null, dfm = A.cmp ? A.cmp.filter(function (c) { return c.k === 'bfm'; })[0] : null;
    if (o.plateau || (dw && !dw.real && dfm && dfm.real && dfm.d < 0)) S.push({ id: 'plateau', ev: 3, t: 'ثبات الميزان مش ثبات', why: dfm && dfm.real ? 'الوزن ثابت لكن الدهون نزلت ' + fmt(-dfm.d) + ' كجم.' : 'الوزن ثابت رغم الالتزام.', how: 'ماتخفّضش السعرات. ' + (e.real ? 'اعتمد الصرف المقاس (' + e.real + ' سعر) بدل المعادلة، ' : '') + 'وتابع المحيط والقياس الجاي.', ref: 'Trexler 2014 (JISSN) · Hall 2008 (Int J Obes)' });
    if (A.mode === 'loss' && A.weeks > 12) S.push({ id: 'break', ev: 2, t: 'استراحة من الدايت أو أيام ريفيد', why: 'العجز أطول من 12 أسبوع.', how: 'يومين كارب أعلى كل أسبوع، أو أسبوع صيانة كل 6–8 أسابيع. بتحافظ على العضل وتقلل الجوع، لكن مش بتنزّل دهون أكتر.', ref: 'Campbell 2020 (JFMK) · Peos 2021 (ICECAP) · Byrne 2018 (MATADOR)' });
    if (o.cycle) S.push({ id: 'cycle', ev: 1, t: 'كارب سايكل (اختياري)', why: 'مناسب لو العميل بيحب المرونة: كارب أعلى في أيام التمرين.', how: 'نفس السعرات الأسبوعية والبروتين ثابت. مفيش تفوق مثبت في نزول الدهون، فهو اختيار للالتزام مش للسرعة.', ref: 'ISSN 2017 (Aragon) · Impey 2018 (Sports Med)' });
    if (A.st.ecwr === 'hi') S.push({ id: 'ecw', ev: 1, t: 'فسّر الوزن بحذر', why: 'مية برّا الخلايا عالية.', how: 'لا تعتمد تغيّر الوزن وحده، وأحِل للطبيب لو الاحتباس مستمر.', ref: 'InBody' });
    return S;
  }
  var EVN = ZB.EVN = { 3: 'قوي نسبياً', 2: 'متوسط', 1: 'محدود' };
  // ---------- قوالب التعليقات (افتراضية؛ والمساعد يعيد صياغتها بأرقام الحقائق فقط) — نصوص تحتاج موافقة المالك
  function txTpl(A) {
    var o = {}; SEGS.forEach(function (s) {
      var g = A.segs[s], N = SEGN[s], leg = s === 'rl' || s === 'll', arm = s === 'ra' || s === 'la', pro = 'عضل ' + N + ' ' + fmt(g.lp, 0) + '% من المعدل', cli;
      pro += g.ms === 'lo' ? '، أقل من المطلوب.' : g.ms === 'hi' ? '، أعلى من المعدل.' : '، في المعدل.';
      if (g.fs === 'hi') pro += g.est ? ' دهونه عالية.' : ' دهونه ' + fmt(g.fp, 0) + '% من المعدل (عالية).';
      if (s === 'tr' && A.st.vfl === 'hi') pro += ' والحشوية مستوى ' + fmt(A.v.vfl, 0) + '؛ الأولوية لنزول دهون الوسط مع الحفاظ على العضل.';
      if (g.ms === 'lo' && leg) pro += ' ملاحظة للمدرب: زوّد حجم تمرين الرجل.';
      if (g.ms === 'lo' && arm) pro += ' ملاحظة للمدرب: زوّد تمرين الذراع.';
      if (arm && A.imb.a > R.imb) pro += ' فرق اليمين والشمال ' + fmt(A.imb.a, 0) + '%.';
      if (leg && A.imb.l > R.imb) pro += ' فرق اليمين والشمال ' + fmt(A.imb.l, 0) + '%.';
      cli = s === 'tr' && (g.fs === 'hi' || A.st.vfl === 'hi') ? 'الوسط هو اللي هنركّز عليه الفترة الجاية.' : g.ms === 'lo' ? (leg ? 'رجلك محتاجة تقوية، وهنركّز عليها في التمرين.' : 'محتاج تقوية، وهنركّز عليه في التمرين.') : g.fs === 'hi' ? 'فيه دهون زيادة هنا، وهتقل مع الخطة.' : 'الجزء ده في حالة كويسة 👍';
      o[s] = { pro: pro, cli: cli };
    });
    var sum = { pro: GOALS[A.goal] + (A.mode !== A.goal ? ' — يبدأ بإعادة التشكيل لأن الدهون عالية' : '') + '. المستهدف: ' + (A.t.w != null ? fmt(A.t.w) + ' كجم و' : '') + (A.t.pbf != null ? 'دهون ' + fmt(A.t.pbf) + '%' : '') + ' في ' + A.weeks + ' أسبوع.',
      cli: 'هدفنا ' + (A.t.pbf != null && A.v.pbf != null && A.t.pbf < A.v.pbf ? 'نوصل نسبة الدهون لـ ' + fmt(A.t.pbf) + '% ' : 'نبني عضل ونحافظ على شكلك ') + 'في حوالي ' + A.weeks + ' أسبوع.' };
    return { seg: o, sum: sum, coach: '' };
  }
  // متجه المجسم (يُرسل للعميل): لكل جزء معامل العضل L ومعامل الدهون F [الآن، المستهدف] والحالات
  function figOf(A) {
    var f = { sex: A.sex, s: {} }; SEGS.forEach(function (s) { var g = A.segs[s], Lf = function (p) { return r1(cl(Math.sqrt(p / 100), 0.72, 1.3) * 100) / 100; }, Ff = function (p) { return Math.round(cl(p / 100, 0.3, 3) * 100) / 100; };
      f.s[s] = { L: [Lf(g.lp), Lf(g.lpI)], F: [Ff(g.fp), Ff(g.fpI)], ms: [g.ms, g.msI], fs: [g.fs, g.fsI] }; });
    return f;
  }
  ZB.figOf = figOf;
  // تنقية متجه المجسم القادم من الطرف الآخر
  ZB.cleanFig = function (f) {
    var o = { sex: f && f.sex === 'f' ? 'f' : 'm', s: {} }, okS = function (x) { return x === 'lo' || x === 'hi' ? x : 'ok'; };
    SEGS.forEach(function (s) { var g = (f && f.s && f.s[s]) || {}, two = function (a, lo, hi, d) { a = Array.isArray(a) ? a : []; return [cl(num(a[0]) || d, lo, hi), cl(num(a[1]) || num(a[0]) || d, lo, hi)]; };
      o.s[s] = { L: two(g.L, 0.6, 1.4, 1), F: two(g.F, 0.2, 3, 1), ms: [okS((g.ms || [])[0]), okS((g.ms || [])[1])], fs: [okS((g.fs || [])[0]), okS((g.fs || [])[1])] }; });
    return o;
  };
  // ---------- 3) الهندسة: جسم من حلقات (superellipse loft) — يُبنى منها المجسم ثلاثي الأبعاد ورسم SVG معاً
  function limb(len, prof, zr) { return prof.map(function (q) { return [-q[0] * len, q[1], q[1] * (zr || 1)]; }); }
  var BODY = [
    { s: 'tr', p: [0, 0, 0], rings: [[0.86, 0.15, 0.1], [0.9, 0.163, 0.106], [0.96, 0.168, 0.104], [1.04, 0.152, 0.092], [1.12, 0.14, 0.084], [1.2, 0.148, 0.09], [1.28, 0.172, 0.104], [1.35, 0.196, 0.112], [1.41, 0.2, 0.108], [1.455, 0.165, 0.09], [1.48, 0.07, 0.05]] },
    { s: 'tr', p: [-0.075, 1.31, 0.075], ell: [0.085, 0.06, 0.04] }, { s: 'tr', p: [0.075, 1.31, 0.075], ell: [0.085, 0.06, 0.04] },        // الصدرية الكبرى
    { s: 'tr', p: [0, 1.1, 0.072], ell: [0.07, 0.13, 0.025] },                                                                               // المستقيمة البطنية
    { s: 'tr', p: [-0.075, 0.91, -0.08], ell: [0.09, 0.085, 0.06] }, { s: 'tr', p: [0.075, 0.91, -0.08], ell: [0.09, 0.085, 0.06] },       // الألوية الكبرى
    { skin: 1, p: [0, 1.46, 0], rings: [[0.12, 0.05, 0.048], [0, 0.055, 0.052]] },
    { skin: 1, p: [0, 1.665, 0.005], ell: [0.098, 0.122, 0.108] }
  ];
  [['ra', -1], ['la', 1]].forEach(function (x) {
    var s = x[0], d = x[1], a1 = d * 0.16, a2 = d * 0.1, e1 = [d * 0.215 + Math.sin(a1) * 0.3, 1.39 - Math.cos(a1) * 0.3], e2 = [e1[0] + Math.sin(a2) * 0.27, e1[1] - Math.cos(a2) * 0.27];
    BODY.push({ s: s, p: [d * 0.205, 1.375, 0], ell: [0.07, 0.078, 0.07] });                                                                // الدالية
    BODY.push({ s: s, p: [d * 0.215, 1.39, 0], a: a1, rings: limb(0.3, [[0, 0.05], [0.18, 0.054], [0.45, 0.052], [0.8, 0.043], [1, 0.039]], 0.95) });
    BODY.push({ s: s, p: [e1[0], e1[1], 0], a: a2, rings: limb(0.27, [[0, 0.039], [0.22, 0.046], [0.55, 0.036], [1, 0.026]], 0.85) });
    BODY.push({ skin: 1, p: [e2[0] + d * 0.006, e2[1] - 0.045, 0], ell: [0.03, 0.05, 0.016] });
  });
  [['rl', -1], ['ll', 1]].forEach(function (x) {
    var s = x[0], d = x[1], a1 = d * 0.02, a2 = -d * 0.01, k = [d * 0.095 + Math.sin(a1) * 0.42, 0.88 - Math.cos(a1) * 0.42], an = [k[0] + Math.sin(a2) * 0.4, k[1] - Math.cos(a2) * 0.4];
    BODY.push({ s: s, p: [d * 0.095, 0.88, 0], a: a1, rings: limb(0.42, [[0, 0.088], [0.15, 0.094], [0.45, 0.08], [0.8, 0.062], [1, 0.056]], 0.98) });
    BODY.push({ s: s, p: [k[0], k[1], 0], a: a2, rings: limb(0.4, [[0, 0.054], [0.25, 0.062], [0.5, 0.05], [0.85, 0.036], [1, 0.033]], 0.95) });
    BODY.push({ skin: 1, p: [an[0], 0.035, 0.045], ell: [0.042, 0.03, 0.1] });
  });
  ZB.BODY = BODY;
  var NR = 28;
  function ringPts(cx, y, cz, rx, rz) { var o = []; for (var i = 0; i < NR; i++) { var t = i / NR * Math.PI * 2; o.push([cx + rx * Math.cos(t), y, cz + rz * Math.sin(t)]); } return o; }
  function grid(rings, p0, p1) {
    var N = rings[0].length, P = [], I = [], V = [], j, i;
    rings.forEach(function (r, j2) { r.forEach(function (p) { P.push(p[0], p[1], p[2]); V.push(j2 / Math.max(1, rings.length - 1)); }); });
    for (j = 0; j < rings.length - 1; j++) for (i = 0; i < N; i++) { var a = j * N + i, b = j * N + (i + 1) % N; I.push(a, a + N, b, b, a + N, b + N); }
    var L = (rings.length - 1) * N;
    if (p0) { var k0 = P.length / 3; P.push(p0[0], p0[1], p0[2]); V.push(0); for (i = 0; i < N; i++) I.push(k0, (i + 1) % N, i); }
    if (p1) { var k1 = P.length / 3; P.push(p1[0], p1[1], p1[2]); V.push(1); for (i = 0; i < N; i++) I.push(k1, L + i, L + (i + 1) % N); }
    var Nn = new Float32Array(P.length);
    for (i = 0; i < I.length; i += 3) {
      var A = I[i] * 3, B = I[i + 1] * 3, C = I[i + 2] * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      [A, B, C].forEach(function (q) { Nn[q] += nx; Nn[q + 1] += ny; Nn[q + 2] += nz; });
    }
    for (i = 0; i < Nn.length; i += 3) { var l = Math.sqrt(Nn[i] * Nn[i] + Nn[i + 1] * Nn[i + 1] + Nn[i + 2] * Nn[i + 2]) || 1; Nn[i] /= l; Nn[i + 1] /= l; Nn[i + 2] /= l; }
    return { p: new Float32Array(P), n: Nn, v: new Float32Array(V), i: new Uint16Array(I) };
  }
  function geoLoft(rings) { var R2 = rings.map(function (q) { return ringPts(0, q[0], 0, q[1], q[2]); }); return grid(R2, [0, rings[0][0] + (rings[0][0] > rings[rings.length - 1][0] ? 0.4 : -0.4) * rings[0][1], 0], [0, rings[rings.length - 1][0] + (rings[0][0] > rings[rings.length - 1][0] ? -0.4 : 0.4) * rings[rings.length - 1][1], 0]); }
  function geoEll(rx, ry, rz, n) { var R2 = [], m = n || 14; for (var j = 1; j < m; j++) { var ph = j / m * Math.PI; R2.push(ringPts(0, ry * Math.cos(ph), 0, rx * Math.sin(ph), rz * Math.sin(ph))); } return grid(R2, [0, ry, 0], [0, -ry, 0]); }
  function geoTube(pts, rad, steps) {                     // أنبوب على منحنى Catmull-Rom (القولون والأمعاء الدقيقة)
    var C = [], i, j, n = pts.length;
    for (i = 0; i < n - 1; i++) for (j = 0; j < steps; j++) {
      var t = j / steps, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], t2 = t * t, t3 = t2 * t;
      C.push([0, 1, 2].map(function (q) { return 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3); }));
    }
    C.push(pts[n - 1]);
    var rings = [], NT = 10;
    for (i = 0; i < C.length; i++) {
      var a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), U = Math.abs(T[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], X = norm(cross(U, T)), Y = cross(T, X), rg = [];
      for (j = 0; j < NT; j++) { var th = j / NT * Math.PI * 2, c = Math.cos(th) * rad, s = Math.sin(th) * rad; rg.push([C[i][0] + X[0] * c + Y[0] * s, C[i][1] + X[1] * c + Y[1] * s, C[i][2] + X[2] * c + Y[2] * s]); }
      rings.push(rg);
    }
    return grid(rings, C[0], C[C.length - 1]);
  }
  function merge(list) {                                   // دمج عدة أشكال صغيرة في شكل واحد (كتل الدهون الحشوية) — رسمة واحدة بدل مئات
    var np = 0, ni = 0; list.forEach(function (g) { np += g.p.length; ni += g.i.length; });
    var P = new Float32Array(np), Nn = new Float32Array(np), V = new Float32Array(np / 3), I = new Uint16Array(ni), op = 0, oi = 0;
    list.forEach(function (g) { P.set(g.p, op); Nn.set(g.n, op); V.set(g.v, op / 3); for (var i = 0; i < g.i.length; i++) I[oi + i] = g.i[i] + op / 3; op += g.p.length; oi += g.i.length; });
    return { p: P, n: Nn, v: V, i: I };
  }
  function moved(g, m) { var P = new Float32Array(g.p.length), Nn = new Float32Array(g.n.length); for (var i = 0; i < g.p.length; i += 3) { var q = xf(m, [g.p[i], g.p[i + 1], g.p[i + 2]], 1), n = xf(m, [g.n[i], g.n[i + 1], g.n[i + 2]], 0), l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1; P[i] = q[0]; P[i + 1] = q[1]; P[i + 2] = q[2]; Nn[i] = n[0] / l; Nn[i + 1] = n[1] / l; Nn[i + 2] = n[2] / l; } return { p: P, n: Nn, v: g.v, i: g.i }; }
  // ---------- مصفوفات 4×4 (عمودية)
  function norm(a) { var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mI() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function mMul(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function mT(x, y, z) { var m = mI(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function mS(x, y, z) { var m = mI(); m[0] = x; m[5] = y; m[10] = z; return m; }
  function mRy(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
  function mRz(a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function mPersp(f, asp, n, fr) { var t = 1 / Math.tan(f / 2), nf = 1 / (n - fr); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + n) * nf, -1, 0, 0, 2 * fr * n * nf, 0]; }
  function mLook(e, c) { var z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]; }
  function xf(m, p, w) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12] * w, m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13] * w, m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14] * w]; }
  function hex(c) { c = String(c).replace('#', ''); return [parseInt(c.slice(0, 2), 16) / 255, parseInt(c.slice(2, 4), 16) / 255, parseInt(c.slice(4, 6), 16) / 255]; }
  // ---------- الألوان (نفس رموز الحالة في كل مكان: أقل = أزرق، طبيعي = أخضر، أعلى = برتقالي؛ وفي الأبيض والأسود نقوش)
  var COL = ZB.COL = { lo: '#3b82c4', ok: '#24945f', hi: '#d9821b', mus: '#b4544c', fat: '#f2c48a', fatHi: '#e0952f', fatOk: '#e9c48f', skin: '#e9d3c0' };
  var VS = 'attribute vec3 aP;attribute vec3 aN;attribute float aV;uniform mat4 uPV,uM,uR;uniform vec3 uNS;uniform float uInf;varying vec3 vN,vW;varying float vV;void main(){vec4 w=uM*vec4(aP+aN*uInf,1.);vW=w.xyz;vN=(uR*vec4(aN*uNS,0.)).xyz;vV=aV;gl_Position=uPV*w;}';
  var FS = 'precision mediump float;uniform vec3 uC,uE,uEye;uniform float uA,uStr,uPick;varying vec3 vN,vW;varying float vV;void main(){if(uPick>.5){gl_FragColor=vec4(uC,1.);return;}'
    + 'vec3 n=normalize(vN),v=normalize(uEye-vW);if(dot(n,v)<0.)n=-n;vec3 l1=normalize(vec3(.55,.8,.9)),l2=normalize(vec3(-.8,.25,.35));'
    + 'float d=max(dot(n,l1),0.)*.72+max(dot(n,l2),0.)*.26,hm=.5+.5*n.y,rim=pow(1.-max(dot(n,v),0.),2.4),st=1.-uStr*(.5+.5*sin(vV*150.)),sp=pow(max(dot(reflect(-l1,n),v),0.),28.)*.16;'
    + 'vec3 c=uC*st*(.3+.16*hm+d*.62)+rim*.2*vec3(.88,1.,.96)+uE+sp;gl_FragColor=vec4(c,uA<1.?min(1.,uA*(.62+.6*rim)):1.);}';
  // ---------- 3) الرسّام
  function View(kind) {
    var self = this; this.kind = kind; this.cv = document.createElement('canvas'); this.cv.className = 'zbcv'; this.cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline-offset:-3px'; this.cv.setAttribute('role', 'img');
    this.cv.setAttribute('aria-label', kind === 'visc' ? 'مجسم ثلاثي الأبعاد للجذع والدهون الحشوية — اسحب للتدوير' : 'مجسم ثلاثي الأبعاد لتكوين الجسم — اسحب للتدوير واضغط على أي جزء');
    var gl = null; try { gl = this.cv.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); } catch (e) { }
    this.gl = gl; this.ok = !!gl; this.geo = {}; this.parts = []; this.rot = kind === 'visc' ? 0.5 : 0.35; this.cur = this.rot; this.auto = true; this.dirty = true; this.cfg = {}; this.t = 0; this.t1 = 0;
    try { if (G.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) this.auto = false; } catch (e) { }
    if (!gl) return;
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg); this.pg = pg;
    this.loc = {}; ['aP', 'aN', 'aV'].forEach(function (k) { self.loc[k] = gl.getAttribLocation(pg, k); });
    ['uPV', 'uM', 'uR', 'uNS', 'uC', 'uE', 'uEye', 'uA', 'uStr', 'uPick', 'uInf'].forEach(function (k) { self.loc[k] = gl.getUniformLocation(pg, k); });
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    var drag = null, cv = this.cv;
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, r: self.rot, m: 0 }; self.auto = false; try { cv.setPointerCapture(e.pointerId); } catch (x) { } self.go(); });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(dx)); self.rot = drag.r + dx * 0.012; self.go(); });
    cv.addEventListener('pointerup', function (e) { if (drag && drag.m < 6 && self.kind === 'body') { var b = cv.getBoundingClientRect(); self.pickAt(e.clientX - b.left, e.clientY - b.top); } drag = null; });
    cv.addEventListener('pointercancel', function () { drag = null; });
    cv.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { self.auto = false; self.rot += e.key === 'ArrowLeft' ? -0.3 : 0.3; self.go(); e.preventDefault(); } });
    cv.tabIndex = 0;
  }
  View.prototype.buf = function (key, mk) {
    var gl = this.gl, g = this.geo[key]; if (g) return g; var d = mk(), o = { n: d.i.length };
    [['p', 'aP', 3], ['n', 'aN', 3], ['v', 'aV', 1]].forEach(function (q) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d[q[0]], gl.STATIC_DRAW); o[q[1]] = [b, q[2]]; });
    o.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.i, gl.STATIC_DRAW); this.geo[key] = o; return o;
  };
  View.prototype.drop = function (key) { var g = this.geo[key], gl = this.gl; if (!g) return; [g.aP[0], g.aN[0], g.aV[0], g.ib].forEach(function (b) { gl.deleteBuffer(b); }); delete this.geo[key]; };
  // مجسم الجسم: حزمة لكل جزء (عضل بلون الحالة أو التشريح + غلاف دهون شفاف)؛ «pair» = الآن والمستهدف جنباً إلى جنب
  View.prototype.buildBody = function () {
    var self = this, P = [], pair = this.cfg.mode === 'pair';
    (pair ? [[0.4, 0], [-0.4, 1]] : [[0, -1]]).forEach(function (w) {
      BODY.forEach(function (b, i) {
        var key = 'b' + i, g = self.buf(key, function () { return b.ell ? geoEll(b.ell[0], b.ell[1], b.ell[2], 16) : geoLoft(b.rings); });
        var base = mMul(mT(b.p[0] + w[0], b.p[1], b.p[2]), b.a ? mRz(b.a) : mI());
        if (b.skin) { P.push({ g: g, base: base, skin: 1, ox: w[0], ph: w[1] }); return; }
        P.push({ g: g, base: base, seg: b.s, lay: 'm', ox: w[0], ph: w[1], c0: b.p }); P.push({ g: g, base: base, seg: b.s, lay: 'f', ox: w[0], ph: w[1], c0: b.p });
      });
    });
    this.parts = P; this.built = 'body' + (pair ? 2 : 1);
  };
  View.prototype.buildVisc = function () {
    var self = this, P = [], T = BODY[0].rings, add = function (key, mk, base, c, a, extra) { var o = { g: self.buf(key, mk), base: base, c: hex(c), a: a == null ? 1 : a }; for (var k in extra || {}) o[k] = extra[k]; P.push(o); return o; };
    var trunk = function () { return geoLoft(T.map(function (q) { return [q[0], q[1] * 1.02, q[2] * 1.04]; })); };
    this.skin = add('vs', trunk, mI(), '#e8c4a6', 0.14, { dyn: 'skin' });
    this.sat = add('vs', trunk, mI(), '#f6d58a', 0.12, { dyn: 'sat' });
    add('liv', function () { return geoEll(0.125, 0.062, 0.075, 18); }, mMul(mT(-0.05, 1.21, 0.005), mRz(-0.25)), '#7a2a22');
    add('gb', function () { return geoEll(0.016, 0.026, 0.016, 10); }, mT(-0.075, 1.165, 0.06), '#4f7a3a');
    add('sto', function () { return geoEll(0.066, 0.05, 0.046, 16); }, mMul(mT(0.078, 1.185, 0.02), mRz(0.5)), '#d98a86');
    add('spl', function () { return geoEll(0.022, 0.045, 0.02, 10); }, mMul(mT(0.125, 1.2, -0.05), mRz(-0.3)), '#6b2d4a');
    add('pan', function () { return geoTube([[-0.04, 1.135, 0.0], [0.01, 1.14, -0.01], [0.06, 1.15, -0.02], [0.1, 1.165, -0.03]], 0.012, 6); }, mI(), '#e3b07a');
    [-1, 1].forEach(function (d) { add('kid', function () { return geoEll(0.026, 0.047, 0.021, 14); }, mMul(mT(d * 0.075, 1.1 + (d < 0 ? -0.01 : 0), -0.06), mRz(d * 0.15)), '#7b2e25'); });
    add('col', function () { return geoTube([[-0.105, 0.93, 0.02], [-0.115, 1.0, 0.03], [-0.11, 1.09, 0.03], [-0.05, 1.12, 0.05], [0.05, 1.12, 0.05], [0.11, 1.09, 0.03], [0.115, 1.0, 0.03], [0.1, 0.93, 0.02], [0.05, 0.905, 0.03]], 0.022, 10); }, mI(), '#b9675d');
    var sp = [], i, j; for (i = 0; i < 9; i++) { var y = 1.075 - i * 0.019, dir = i % 2 ? 1 : -1; for (j = 0; j < 5; j++) sp.push([dir * (-0.075 + j * 0.0375), y + Math.sin(j * 1.3) * 0.006, 0.045 + Math.cos(j + i) * 0.012]); }
    add('si', function () { return geoTube(sp, 0.0135, 5); }, mI(), '#e39c97');
    add('aor', function () { return geoTube([[0.012, 1.3, -0.065], [0.012, 1.1, -0.06], [0.008, 0.95, -0.055]], 0.009, 6); }, mI(), '#b3262b');
    add('vert', function () { var L = []; for (var q = 0; q < 15; q++) { L.push(moved(geoEll(0.022, 0.012, 0.02, 8), mT(0, 0.9 + q * 0.036, -0.09))); L.push(moved(geoEll(0.006, 0.009, 0.016, 6), mT(0, 0.9 + q * 0.036, -0.115))); } return merge(L); }, mI(), '#efe6d6');
    this.parts = P; this.built = 'visc'; this.fatLv = null;
  };
  View.prototype.viscFat = function (lv) {               // كتل الدهون الحشوية + الثرب: الأعضاء ثابتة الحجم والدهون فقط تتغير (قرار المالك)
    lv = Math.max(0, lv || 0); var key = Math.round(lv * 4) / 4; if (this.fatLv === key) return; this.fatLv = key;
    this.drop('fat'); this.drop('om'); this.parts = this.parts.filter(function (p) { return !p.vf; });
    var s = 11, rnd = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, n = Math.round(key * 11), L = [];
    for (var i = 0; i < n; i++) { var a = rnd() * Math.PI * 2, y = 0.92 + rnd() * 0.22, rr = 0.06 + rnd() * 0.06, sc = 0.012 + rnd() * 0.014 + key * 0.0009; L.push(moved(geoEll(sc * (1 + rnd() * 0.5), sc, sc * (1 + rnd() * 0.4), 6), mT(Math.cos(a) * rr * 1.05, y, Math.sin(a) * rr * 0.55 + 0.035))); }
    if (L.length) this.parts.push({ g: this.buf('fat', function () { return merge(L); }), base: mI(), c: hex('#dcab3c'), a: 1, vf: 1 });
    this.parts.push({ g: this.buf('om', function () { return geoEll(0.13, 0.1, 0.13 * (0.35 + key * 0.02), 16); }), base: mT(0, 1.01, 0.075), c: hex('#f0c24a'), a: Math.min(0.7, 0.1 + key * 0.035), vf: 1 });
    var k = 1 + Math.max(0, key - 5) * 0.012 + (num(this.cfg.sat) || 8) * 0.003; this.skin.S = [k, 1, k]; this.sat.S = [k * 0.985, 1, k * 0.985]; this.dirty = true;
  };
  View.prototype.set = function (cfg) {
    var c = this.cfg, k; for (k in cfg) if (Object.prototype.hasOwnProperty.call(cfg, k)) c[k] = cfg[k];
    if (!this.ok) return this;
    var self = this, V = this.kind === 'visc', sx = (V ? c.sex : (c.fig || {}).sex) === 'f' ? 'f' : 'm', A = ZB.loadAnat(sx, function (a) { if (a.parts && self.cv.isConnected !== false) self.set({}); });
    var want = (V ? 'visc' : 'body' + (c.mode === 'pair' ? 2 : 1)) + (A ? 'a' + sx : '');
    if (V) { if (this.built !== want) { if (A) this.buildAnat(A, sx, want); else this.buildVisc(); } if (!A) this.viscFat(c.lv); }
    else { if (this.built !== want) { if (A) this.buildAnat(A, sx, want); else this.buildBody(); } this.t1 = c.mode === 'ideal' ? 1 : c.mode === 'morph' ? cl(num(c.t) || 0, 0, 1) : 0; if (c.snapT) this.t = this.t1; }
    this.dirty = true; this.go(); return this;
  };
  View.prototype.seg = function (p, t) { var f = (this.cfg.fig || {}).s || {}, g = f[p.seg] || { L: [1, 1], F: [1, 1], ms: ['ok', 'ok'], fs: ['ok', 'ok'] }; return { L: g.L[0] + (g.L[1] - g.L[0]) * t, F: g.F[0] + (g.F[1] - g.F[0]) * t, ms: g.ms[t > 0.5 ? 1 : 0], fs: g.fs[t > 0.5 ? 1 : 0] }; };
  View.prototype.style = function (p) {                  // لون وشفافية ومقياس كل قطعة حسب الطبقة ونمط الألوان والتحوّل
    var c = this.cfg, lay = c.layer || 'b', pal = c.pal || 'state';
    if (p.an) return this.styleA(p);
    if (this.kind === 'visc') return { c: p.c, a: p.a, S: p.S || [1, 1, 1], str: 0, show: true };
    if (p.skin) return { c: hex(COL.skin), a: 1, S: [1, 1, 1], str: 0, show: true };
    var t = c.mode === 'pair' ? p.ph : this.t, g = this.seg(p, t), on = c.sel === p.seg, wide = (p.c0 && p.c0[2] > 0.06) || (p.c0 && p.c0[2] < -0.06);
    // الشكل ثابت (قرار المالك 2026-12-06): لا تكبير/تصغير للأجزاء — الحالة باللون فقط
    if (p.lay === 'm') { var col = pal === 'anat' ? COL.mus : COL[g.ms]; return { c: hex(col), a: 1, S: [1, 1, 1], str: pal === 'anat' ? 0.06 : 0.02, show: lay !== 'f', e: on ? 0.16 : 0 }; }
    var sx = 1.06;
    return { c: hex(g.fs === 'hi' ? COL.fatHi : lay === 'f' ? COL.fatOk : COL.fat), a: lay === 'f' ? 0.82 : g.fs === 'hi' ? 0.62 : 0.34, S: [sx, wide ? sx : 1, sx], str: 0, show: lay !== 'm', e: on ? 0.1 : 0 };
  };

  // ---------- 3ب) المجسم التشريحي: Open Anatomy 3D (CC BY 4.0) مبسّط + الثرب من Z-Anatomy (CC BY-SA 4.0) — tools/zb_body_asset.js
  // بلا أعضاء تناسلية ولا نسيج ثدي (شورت للاثنين وتوب للأنثى)، والحشوية بلا رأس. يُحمَّل مرة لكل جنس؛ وإن تعذّر يبقى المجسم الإجرائي.
  var ANAT = ZB.anat = {}, AW = {};
  ZB.ASSET = 'v1';
  ZB.CREDIT = 'المجسم: Open Anatomy 3D (BodyParts3D © DBCLS) CC BY 4.0 • الثرب: Z-Anatomy CC BY-SA 4.0 — مُعدَّلان';
  ZB.assetBase = function () { var h = (G.location && G.location.host) || ''; return h === 'hessanu.ah6171317.workers.dev' ? '/zb/' : 'https://hessanu.ah6171317.workers.dev/zb/'; };
  function parseZBM(ab) {
    var u8 = new Uint8Array(ab), dv = new DataView(ab); if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== 'ZBM1') throw new Error('zbm');
    var hl = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + hl))), off = 8 + hl, half = 0, out = [];
    H.parts.forEach(function (q) {
      var nv = q.nv, b = q.b, P16 = new Int16Array(ab, off, nv * 3); off += nv * 6;
      var N8 = new Int8Array(ab, off, nv * 3); off += Math.ceil(nv * 3 / 4) * 4;
      var I = new Uint16Array(ab.slice(off, off + q.ni * 2)); off += Math.ceil(q.ni * 2 / 4) * 4;
      var p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), sc = [b[3] - b[0] || 1e-6, b[4] - b[1] || 1e-6, b[5] - b[2] || 1e-6];
      for (var i = 0; i < nv * 3; i++) { var k = i % 3; p[i] = b[k] + (P16[i] + 32768) / 65535 * sc[k]; n[i] = N8[i] / 127; }
      if (q.vw.indexOf('b') >= 0) half = Math.max(half, -b[0], b[3]);
      out.push({ k: q.k, g: q.g, s: q.s || '', vw: q.vw, c: q.c, c0: [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], d: { p: p, n: n, v: new Float32Array(nv), i: I } });
    });
    return { parts: out, half: half, src: H.src };
  }
  ZB.parseZBM = parseZBM;
  ZB.loadAnat = function (sex, cb) {
    sex = sex === 'f' ? 'f' : 'm'; var a = ANAT[sex];
    if (a && a.parts) return a; if (a && a.fail) return null;
    (AW[sex] = AW[sex] || []).push(cb); if (a) return null; a = ANAT[sex] = { ld: 1 };
    var done = function (r) { a.ld = 0; if (r) { a.parts = r.parts; a.half = r.half; a.src = r.src; } else a.fail = 1; var L = AW[sex]; AW[sex] = []; L.forEach(function (f) { if (f) try { f(a); } catch (e) { } }); };
    try {
      if (!G.fetch || !G.DecompressionStream || !G.TextDecoder) throw new Error('old');
      G.fetch(ZB.assetBase() + 'body-' + sex + '.' + ZB.ASSET + '.bin', { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http'); return new Response(r.body.pipeThrough(new G.DecompressionStream('gzip'))).arrayBuffer(); })
        .then(function (ab) { done(parseZBM(ab)); })['catch'](function () { done(null); });
    } catch (e) { setTimeout(function () { done(null); }, 0); }
    return null;
  };
  View.prototype.buildAnat = function (A, sx, want) {
    var self = this, P = [], V = this.kind === 'visc', pair = !V && this.cfg.mode === 'pair', w = Math.max(0.4, A.half + 0.05);
    (pair ? [[w, 0], [-w, 1]] : [[0, -1]]).forEach(function (o) {
      A.parts.forEach(function (q, i) {
        if (q.vw.indexOf(V ? 'v' : 'b') < 0) return;
        P.push({ g: self.buf('a' + sx + i, function () { return q.d; }), base: o[0] ? mT(o[0], 0, 0) : mI(), an: q, seg: q.s || null, ox: o[0], ph: o[1], c0: [q.c0[0] + o[0], q.c0[1], q.c0[2]], c: hex(q.c) });
      });
    });
    this.parts = P; this.built = want; this.fatLv = null;
  };
  // الألوان: الجلد يتلوّن بحالة دهون الجزء (لا طبقة دهون مولّدة)، والعضل بحالة العضل، والثرب يتخن ويقوى لونه مع مستوى الدهون الحشوية
  function mixHex(a, b, t) { var x = hex(a), y = hex(b); return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; }
  ZB.omentum = function (lv) { var t = cl(num(lv) || 0, 0, 20) / 20; return { inf: 0.0015 + t * 0.014, c: mixHex('#f4e2b0', '#e0920c', t), a: 0.5 + t * 0.45 }; };
  View.prototype.styleA = function (p) {
    var c = this.cfg, q = p.an, lay = c.layer || 'b', pal = c.pal || 'state';
    if (this.kind === 'visc') {
      if (q.g === 'skin') return { c: hex('#e8c4a6'), a: 0.13, show: true };
      if (q.g === 'cover') return { c: hex('#3d4b5c'), a: 0.28, show: true };
      if (q.g === 'om') { var o = ZB.omentum(c.lv); return { c: o.c, a: o.a, inf: o.inf, show: true }; }
      return { c: p.c, a: /^lung/.test(q.k) ? 0.28 : 1, show: true };
    }
    var g = q.s ? this.seg(p, c.mode === 'pair' ? p.ph : this.t) : null, e = q.s && c.sel === q.s ? 0.14 : 0;
    if (q.g === 'cover') return { c: hex('#3d4b5c'), a: 1, show: true };
    if (q.g === 'skin' && !g) return { c: hex(COL.skin), a: 1, show: true };                    // الرأس والرقبة: جلد معتم دائماً (لا جمجمة ظاهرة)
    if (q.g === 'skin') return { c: hex(g.fs === 'hi' ? COL.fatHi : g.fs === 'lo' ? '#b9d3ea' : COL.fatOk), a: lay === 'f' ? 1 : g.fs === 'hi' ? 0.62 : 0.36, show: lay !== 'm', e: e * 0.7 };
    if (q.g === 'bone') return { c: hex('#efe6d6'), a: 1, show: lay !== 'f' };
    if (q.g === 'mus') return { c: hex(!g ? '#c7a49a' : pal === 'anat' ? COL.mus : COL[g.ms]), a: 1, show: lay !== 'f', e: e };
    return { show: false };
  };
  View.prototype.fit = function () {
    var cv = this.cv, w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(G.devicePixelRatio || 1, 2); if (!w || !h) return false;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); this.dirty = true; } return true;
  };
  View.prototype.cam = function () {
    var cv = this.cv, asp = cv.width / Math.max(1, cv.height), V = this.kind === 'visc', pair = this.cfg.mode === 'pair';
    var an = /a[mf]$/.test(this.built || ''), tgt = V ? [0, an ? 1.13 : 1.1, 0] : [0, 0.88, 0], dist = V ? (asp < 0.95 ? (an ? 1.75 : 1.45) : (an ? 1.42 : 1.2)) : pair ? (asp < 1 ? 5.5 : 4.3) : (asp < 0.8 ? 4.6 : 4.1), eye = [0, tgt[1] + (V ? 0.1 : 0.07), dist];
    var fov = (V ? 30 : 28) * Math.PI / 180; this.eye = eye; return mMul(mPersp(fov, asp, 0.05, 20), mLook(eye, tgt));
  };
  View.prototype.draw = function (pick) {
    var gl = this.gl, L = this.loc, self = this; if (!gl) return;
    gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var PV = this.cam(), W = mRy(this.cur); gl.uniformMatrix4fv(L.uPV, false, PV);     gl.uniform3fv(L.uEye, this.eye); gl.uniform1f(L.uPick, pick ? 1 : 0);
    var items = this.parts.map(function (p) { var s = self.style(p); s.p = p; return s; }).filter(function (s) { return s.show; });
    var op = items.filter(function (s) { return s.a >= 1; }), tr = items.filter(function (s) { return s.a < 1; });
    var one = function (s) {
      if (!s.S) s.S = [1, 1, 1];
      var p = s.p, Wp = p.ox ? mMul(mT(p.ox, 0, 0), mMul(W, mT(-p.ox, 0, 0))) : W, M = mMul(Wp, mMul(p.base, mS(s.S[0], s.S[1], s.S[2]))), Rm = mMul(Wp, p.base);
      Rm[12] = Rm[13] = Rm[14] = 0;
      gl.uniformMatrix4fv(L.uM, false, M); gl.uniformMatrix4fv(L.uR, false, Rm); gl.uniform3f(L.uNS, 1 / s.S[0], 1 / s.S[1], 1 / s.S[2]);
      if (pick) { var id = p.seg ? SEGS.indexOf(p.seg) + 1 + (p.ph ? 10 : 0) : 0; gl.uniform3f(L.uC, id / 255, 0, 0); }
      else gl.uniform3fv(L.uC, s.c);
      gl.uniform3f(L.uE, s.e || 0, s.e || 0, s.e || 0); gl.uniform1f(L.uA, pick ? 1 : s.a); gl.uniform1f(L.uStr, s.str || 0); gl.uniform1f(L.uInf, s.inf || 0);
      var g = p.g; ['aP', 'aN', 'aV'].forEach(function (k) { if (L[k] < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, g[k][0]); gl.enableVertexAttribArray(L[k]); gl.vertexAttribPointer(L[k], g[k][1], gl.FLOAT, false, 0, 0); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
    };
    gl.disable(gl.BLEND); gl.depthMask(true); op.forEach(one);
    if (pick) { tr.forEach(one); return; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    tr.sort(function (a, b) { var za = xf(W, a.p.c0 || [0, 0, 0], 1)[2], zb = xf(W, b.p.c0 || [0, 0, 0], 1)[2]; return za - zb; }).forEach(one); gl.depthMask(true);
  };
  View.prototype.pickAt = function (x, y) {
    var gl = this.gl; if (!gl) return; var w = this.cv.width, h = this.cv.height, k = w / Math.max(1, this.cv.clientWidth);
    if (!this.fb || this.fbW !== w || this.fbH !== h) {
      this.fb = gl.createFramebuffer(); var tx = gl.createTexture(), rb = gl.createRenderbuffer(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); this.fbW = w; this.fbH = h;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); this.draw(true); var px = new Uint8Array(4); gl.readPixels(Math.round(x * k), Math.round(h - y * k), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    var id = px[0] % 10, seg = id ? SEGS[id - 1] : null; this.cfg.sel = seg; this.dirty = true; this.go(); if (this.cfg.onPick) this.cfg.onPick(seg);
  };
  View.prototype.go = function () {
    var self = this; if (this.raf || !this.ok) return;
    var step = function () {
      self.raf = 0; if (!self.cv.isConnected) return; if (!self.fit()) { self.raf = requestAnimationFrame(step); return; }
      var moving = false; if (self.auto) { self.rot += 0.004; moving = true; }
      var d = self.rot - self.cur; if (Math.abs(d) > 0.0005) { self.cur += d * 0.15; moving = true; } else self.cur = self.rot;
      var dt = self.t1 - self.t; if (Math.abs(dt) > 0.002) { self.t += dt * 0.08; moving = true; } else self.t = self.t1;
      if (moving || self.dirty) { self.draw(false); self.dirty = false; }
      if (moving) self.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  };
  View.prototype.view = function (a) { this.auto = false; this.rot = a; this.go(); };
  View.prototype.spin = function (on) { this.auto = !!on; this.go(); };
  View.prototype.snap = function () { if (!this.ok || !this.fit()) return ''; this.cur = this.rot; this.t = this.t1; this.draw(false); try { return this.cv.toDataURL('image/png'); } catch (e) { return ''; } };
  ZB.View = View;
  // ---------- التركيب في الصفحة: الوحدات تكتب <div class="zb3d" data-zb="مفتاح"> ونحن نضع فيها اللوحة (نفس اللوحة تُنقل بين إعادات الرسم)
  ZB.views = {}; ZB.cfg = {};
  ZB.slot = function (key, kind, cfg, aria) { ZB.cfg[key] = { kind: kind, cfg: cfg }; return '<div class="zb3d zb3d-' + kind + '" style="position:relative;width:100%;height:100%" data-zb="' + key + '"' + (aria ? ' aria-label="' + aria + '"' : '') + '></div>'; };
  ZB.get = function (key) { return ZB.views[key]; };
  function mountAll() {
    var L = document.querySelectorAll('.zb3d[data-zb]'); for (var i = 0; i < L.length; i++) {
      var el = L[i], key = el.getAttribute('data-zb'), d = ZB.cfg[key]; if (!d) continue;
      var v = ZB.views[key]; if (!v || v.kind !== d.kind) v = ZB.views[key] = new View(d.kind);
      if (!v.ok) { if (!el.firstChild) el.innerHTML = d.kind === 'visc' ? ZB.xs(d.cfg.lv || 0, d.cfg.sat || 8, false, key) : ZB.fig2d(d.cfg.fig, { mode: d.cfg.mode, layer: d.cfg.layer, t: d.cfg.t }); continue; }
      if (v.cv.parentNode !== el) { el.innerHTML = ''; el.appendChild(v.cv); v.dirty = true; }
      v.set(d.cfg);
    }
  }
  ZB.mount = mountAll;
  var pend = 0; function later() { if (pend) return; pend = 1; (G.requestAnimationFrame || setTimeout)(function () { pend = 0; mountAll(); }); }
  if (G.MutationObserver && G.document) { var mo = new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { later(); return; } }); var st = function () { mo.observe(document.documentElement, { childList: true, subtree: true }); later(); }; if (document.documentElement) st(); }
  if (G.addEventListener) G.addEventListener('resize', function () { for (var k in ZB.views) if (ZB.views[k].ok) { ZB.views[k].dirty = true; ZB.views[k].go(); } });
  // ---------- 4) SVG: مجسم أمامي مسطّح (بديل WebGL والطباعة؛ في الأبيض والأسود نقوش بدل الألوان)
  var PAT = '<defs><pattern id="zbp-lo" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.2" fill="#222"/></pattern><pattern id="zbp-ok" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#d6d6d6"/></pattern><pattern id="zbp-hi" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#111" stroke-width="2.2"/></pattern><pattern id="zbp-f" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#fff"/><circle cx="2" cy="2" r=".6" fill="#777"/></pattern></defs>';
  ZB.PAT = PAT;
  function outline(b, sx, ox) {                          // محيط القطعة من الأمام (نفس بيانات المجسم)
    var pts = [], m = mMul(mT(b.p[0] + ox, b.p[1], 0), b.a ? mRz(b.a) : mI()), i;
    if (b.ell) { for (i = 0; i < 24; i++) { var t = i / 24 * Math.PI * 2; pts.push(xf(m, [b.ell[0] * sx * Math.cos(t), b.ell[1] * Math.sin(t), 0], 1)); } }
    else { var R2 = b.rings; for (i = 0; i < R2.length; i++) pts.push(xf(m, [R2[i][1] * sx, R2[i][0], 0], 1)); for (i = R2.length - 1; i >= 0; i--) pts.push(xf(m, [-R2[i][1] * sx, R2[i][0], 0], 1)); }
    return pts.map(function (q) { return (q[0] * 200 + 200).toFixed(1) + ',' + (360 - q[1] * 200).toFixed(1); }).join(' ');
  }
  ZB.fig2d = function (fig, o) {
    o = o || {}; fig = fig || { s: {} }; var bw = !!o.bw, lay = o.layer || 'b', pair = o.mode === 'pair', out = '', W = pair ? 400 : 230;
    (pair ? [[0.45, 0, 'الآن'], [-0.45, 1, 'المستهدف']] : [[0, o.mode === 'ideal' ? 1 : o.mode === 'morph' ? cl(num(o.t) || 0, 0, 1) : 0, '']]).forEach(function (w) {
      var tt = w[1], fat = '', mus = '';
      BODY.forEach(function (b) {
        if (b.skin) { mus += '<polygon points="' + outline(b, 1, w[0]) + '" fill="' + (bw ? '#fff' : COL.skin) + '" stroke="' + (bw ? '#333' : '#c9b09a') + '" stroke-width=".8"/>'; return; }
        var g = (fig.s || {})[b.s] || { L: [1, 1], F: [1, 1], ms: ['ok', 'ok'], fs: ['ok', 'ok'] }, L = g.L[0] + (g.L[1] - g.L[0]) * tt, F = g.F[0] + (g.F[1] - g.F[0]) * tt, ms = g.ms[tt > 0.5 ? 1 : 0], fs = g.fs[tt > 0.5 ? 1 : 0];
        L = 1; var th = 1.08; if (b.ell && b.p[2] < 0) return;          // الشكل ثابت والحالة باللون (قرار المالك 2026-12-06)          // الألوية خلفية لا تظهر من الأمام
        if (lay !== 'm') fat += '<polygon points="' + outline(b, th, w[0]) + '" fill="' + (bw ? (fs === 'hi' ? 'url(#zbp-hi)' : 'url(#zbp-f)') : (lay === 'f' ? (fs === 'hi' ? COL.fatHi : COL.fatOk) : COL.fat)) + '" fill-opacity="' + (bw ? 1 : lay === 'f' ? 0.9 : 0.55) + '" stroke="' + (bw ? '#555' : '#d9a56a') + '" stroke-width=".6"/>';
        if (lay !== 'f') mus += '<polygon points="' + outline(b, L, w[0]) + '" fill="' + (bw ? 'url(#zbp-' + ms + ')' : COL[ms]) + '" stroke="' + (bw ? '#111' : 'rgba(0,0,0,.25)') + '" stroke-width=".7"/>';
      });
      out += '<g transform="translate(' + (pair ? 0 : -85) + ',0)">' + fat + mus + (w[2] ? '<text x="' + (200 + w[0] * 200) + '" y="384" text-anchor="middle" font-size="15" font-weight="700" fill="' + (bw ? '#000' : 'currentColor') + '">' + w[2] + '</text>' : '') + '</g>';
    });
    return '<svg class="zbfig2d" viewBox="0 -4 ' + W + ' 392" role="img" aria-label="رسم تكوين الجسم' + (pair ? ': الآن والمستهدف' : '') + '">' + PAT + out + '</svg>';
  };
  // مقطع عرضي للوسط: دهون تحت الجلد، عضل، دهون حشوية، أمعاء، كلى، فقرة، الأورطى
  ZB.xs = function (lv, sat, bw, id) {
    id = String(id || 'x').replace(/[^\w-]/g, ''); var W = 300, H = 210, cx = 150, cy = 108, fat = Math.max(0, lv), crx = 62 + fat * 3.2, cry = 46 + fat * 2.0, st = 8 + Math.max(0, sat) * 0.55, mw = 7, rx = crx + mw + st, ry = cry + mw + st;
    var vf = bw ? 'url(#hv' + id + ')' : '#e0a81e', sf = bw ? 'url(#hs' + id + ')' : '#f6d58a', mu = bw ? '#555' : '#9c3b32', gut = bw ? '#ddd' : '#e6a3a0', gutE = bw ? '#777' : '#b86b68', loops = '', s = 7, rnd = function () { s = s * 16807 % 2147483647; return s / 2147483647; };
    for (var i = 0; i < 16; i++) { var a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()), x = cx + Math.cos(a) * rr * 48, y = cy - 6 + Math.sin(a) * rr * 30; loops += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (9 + rnd() * 5).toFixed(1) + '" fill="' + gut + '" stroke="' + gutE + '" stroke-width="1.2"/>'; }
    return '<svg class="zbxs" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="مقطع عرضي للوسط، الدهون الحشوية مستوى ' + Math.round(lv) + '"><defs><pattern id="hv' + id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#222" stroke-width="2"/></pattern><pattern id="hs' + id + '" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fff"/><circle cx="2.5" cy="2.5" r=".9" fill="#444"/></pattern></defs>'
      + '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + Math.min(rx, 146) + '" ry="' + Math.min(ry, 102) + '" fill="' + sf + '" stroke="' + (bw ? '#222' : '#c99a5b') + '" stroke-width="1.5"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (crx + mw) + '" ry="' + (cry + mw) + '" fill="' + mu + '"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + crx + '" ry="' + cry + '" fill="' + vf + '"/>' + loops
      + '<ellipse cx="' + (cx - 34) + '" cy="' + (cy + cry - 14) + '" rx="13" ry="9" fill="' + (bw ? '#888' : '#8b3a2e') + '"/><ellipse cx="' + (cx + 34) + '" cy="' + (cy + cry - 14) + '" rx="13" ry="9" fill="' + (bw ? '#888' : '#8b3a2e') + '"/>'
      + '<path d="M' + (cx - 16) + ' ' + (cy + cry + mw - 4) + ' q16 -22 32 0 q-4 14 -16 16 q-12 -2 -16 -16z" fill="' + (bw ? '#fff' : '#efe6d6') + '" stroke="' + (bw ? '#222' : '#b8a98f') + '"/><circle cx="' + (cx - 9) + '" cy="' + (cy + cry - 20) + '" r="5" fill="' + (bw ? '#444' : '#b3262b') + '"/></svg>';
  };
  // سُمك الدهون تحت الجلد للمقطع (من كتلة الدهون غير الحشوية)
  ZB.sat = function (fm, lv) { return Math.max(2, Math.min(24, ((fm || 20) - (lv || 0) * 0.1) * 0.45)); };
})(typeof window !== 'undefined' ? window : this);
