/* محرك Diet Pro Web — بلا اعتماد على Excel. يعمل في المتصفح وفي Node للاختبار.
   ما فيه: أهداف السعرات والماكروز (Mifflin) • محرك الحصص اليومية بأعداد صحيحة • توزيع الحصص على الوجبات بسقوف • مخطِّط الأسبوع (بنك الوجبات + أصناف القاعدة)
   • استبعاد الحساسية/الكلمات • قواعد سريرية بالكلمات • بدائل لكل سطر. */
(function (root) {
  'use strict';
  var E = {};
  var rnd = function (x) { return Math.floor(x + 0.5 + 1e-9); };               // ROUND في Excel (للموجب)
  var sum = function (a) { return a.reduce(function (p, c) { return p + c; }, 0); };
  E.rnd = rnd;
  // ================================================ الأهداف
  // ================================================ 1.18 المرحلة 3: صيغ الحرق الأساسي باختيار الأخصائي (c.bmrF)
  // mifflin: Mifflin-St Jeor (1990) • katch: Katch-McArdle = 370 + 21.6 × الكتلة الخالية من الدهون • cunningham: Cunningham (1980) = 500 + 22 × الكتلة الخالية
  // الصيغتان الأخيرتان تحتاجان نسبة الدهون (c.bf %)؛ بدونها يُستعمل Mifflin مع ملاحظة صريحة
  // 1.26 (قرار المالك: «المعادلات الأكثر استعمالاً عالمياً مع تعليق متى تكون الأنسب»). كل المعاملات من مراجعها؛ للبالغين فقط.
  // [المفتاح، الاسم، متى تُستعمل، المرجع]
  E.BMRF = [
    ['mifflin', 'Mifflin-St Jeor (1990)', 'الافتراضية: الأدق لأغلب البالغين، ومنهم أصحاب الوزن الزائد والسمنة (بالوزن الفعلي).', 'Mifflin 1990؛ Frankenfield 2005 (مراجعة الأكاديمية الأمريكية للتغذية)'],
    ['hb84', 'Harris-Benedict المعدّلة (1984)', 'شائعة في المستشفيات والكتب؛ تميل إلى المبالغة مع السمنة، فتُستعمل للمقارنة أو حين يعتمدها فريق علاجي.', 'Roza & Shizgal 1984'],
    ['hb19', 'Harris-Benedict الأصلية (1919)', 'المرجعية التاريخية؛ تبالغ أكثر من غيرها، فلا يُنصح بها إلا للمقارنة.', 'Harris & Benedict 1919'],
    ['fao', 'FAO/WHO/UNU (1985)', 'بالوزن والعمر فقط: حين لا يُعرف الطول، وفي التقديرات العامة والإرشادات الدولية.', 'FAO/WHO/UNU 1985'],
    ['schofield', 'Schofield (1985)', 'بالوزن والعمر (18–60 سنة): أساس توصيات منظمة الصحة؛ قد تبالغ في سكان المناطق الحارة.', 'Schofield 1985'],
    ['owen', 'Owen (1986–1987)', 'بالوزن فقط: سريعة؛ تميل إلى التقليل، وأحياناً أدق للنساء الشابات.', 'Owen 1986 و1987'],
    ['katch', 'Katch-McArdle', 'للرياضيين ومن تُعرف نسبة دهونه بدقة (تحتاج نسبة الدهون).', 'McArdle, Katch & Katch'],
    ['cunningham', 'Cunningham (1980)', 'للرياضيين ذوي الكتلة العضلية العالية؛ تعطي قيماً أعلى (تحتاج نسبة الدهون).', 'Cunningham 1980']
  ];
  E.bmrOf = function (c) {
    var w = +c.weight || 0, h = +c.height || 0, a = +c.age || 0, m = c.sex === 'ذكر', bf = +c.bf > 0 && +c.bf < 70 ? +c.bf / 100 : null, f = c.bmrF || 'mifflin', note = '';
    if (!E.BMRF.some(function (x) { return x[0] === f; })) f = 'mifflin';
    if ((f === 'katch' || f === 'cunningham') && bf == null) { note = 'صيغة ' + (f === 'katch' ? 'Katch-McArdle' : 'Cunningham') + ' تحتاج نسبة الدهون: استُعملت Mifflin-St Jeor'; f = 'mifflin'; }
    if (f === 'schofield' && (a < 18 || a > 60)) { note = 'Schofield المعتمدة هنا للأعمار 18–60: استُعملت Mifflin-St Jeor'; f = 'mifflin'; }
    if (a > 0 && a < 18) note = (note ? note + '. ' : '') + 'العمر أقل من 18: هذه المعادلات للبالغين، راجع منحنيات النمو';
    var ffm = bf == null ? null : w * (1 - bf), v;
    if (f === 'katch') v = 370 + 21.6 * ffm;
    else if (f === 'cunningham') v = 500 + 22 * ffm;
    else if (f === 'hb84') v = m ? 88.362 + 13.397 * w + 4.799 * h - 5.677 * a : 447.593 + 9.247 * w + 3.098 * h - 4.330 * a;
    else if (f === 'hb19') v = m ? 66.473 + 13.7516 * w + 5.0033 * h - 6.755 * a : 655.0955 + 9.5634 * w + 1.8496 * h - 4.6756 * a;
    else if (f === 'fao') v = m ? (a < 30 ? 15.3 * w + 679 : a <= 60 ? 11.6 * w + 879 : 13.5 * w + 487) : (a < 30 ? 14.7 * w + 496 : a <= 60 ? 8.7 * w + 829 : 10.5 * w + 596);
    else if (f === 'schofield') v = m ? (a < 30 ? 15.057 * w + 692.2 : 11.472 * w + 873.1) : (a < 30 ? 14.818 * w + 486.6 : 8.126 * w + 845.6);
    else if (f === 'owen') v = m ? 879 + 10.2 * w : 795 + 7.18 * w;
    else v = 10 * w + 6.25 * h - 5 * a + (m ? 5 : -161);
    var x = E.BMRF.filter(function (q) { return q[0] === f; })[0];
    return { v: v, f: f, label: x[1], when: x[2], ref: x[3], ffm: ffm, note: note };
  };
  E.MODES = { auto_pf: 'تلقائي: بروتين g/kg + دهون %', auto_pc: 'تلقائي: بروتين g/kg + كربوهيدرات %', manual: 'يدوي (نسب مئوية)' };
  E.targets = function (c, D) {
    var S = D.settings, w = +c.weight, h = +c.height, a = +c.age, f = (D.settings.activity.filter(function (x) { return x[0] === c.activity; })[0] || [0, 1.2])[1];
    var goal = (S.goals.filter(function (x) { return x[0] === c.goal; })[0] || [0, 0])[1];
    var bmi = w > 0 && h > 0 ? w / Math.pow(h / 100, 2) : 0, ibw = (h - S.ibw_off) * (c.sex === 'أنثى' ? S.ibw_f : 1), adj = ibw + S.adj * (w - ibw);
    var BM = E.bmrOf(c), bmr = BM.v, tdee = bmr * f * (c.eta ? 1.1 : 1), calc = tdee + goal;      // 1.26: تأثير الهضم 10% اختياري معطّل افتراضياً (معاملات النشاط تشمله)
    var kcal = +c.kcalManual > 0 ? +c.kcalManual : calc, mode = c.macroMode || 'auto_pf', pg = +c.proGkg || 1.8, cp = c.choPct == null ? 0.45 : +c.choPct, pp = c.proPct == null ? 0.25 : +c.proPct, fp = c.fatPct == null ? 0.3 : +c.fatPct;
    var floor = c.sex === 'ذكر' ? (S.min_kcal_m || 1500) : (S.min_kcal_f || S.min_kcal || 1200), floored = false;
    if (!(+c.kcalManual > 0) && c.kcalFloor !== false && kcal < floor && w > 0) { kcal = floor; floored = true; }     // حد أدنى آمن للسعرات (1200 للنساء، 1500 للرجال) في الحساب التلقائي
    // السمنة (BMI ≥ 30): البروتين على الوزن المعدّل (IBW + 0.4×الزيادة) بـ1.3 جم/كجم افتراضياً وبحد أقصى 30% من السعرات؛ proRef='actual' يعيد الحساب على الوزن الفعلي
    var obese = bmi >= (S.obese_bmi || 30) && c.proRef !== 'actual' && mode !== 'manual', pw = obese ? adj : w, pgx = obese ? (+c.proGkgOb || S.pro_ob || 1.3) : pg;
    var cho, pro, fat;
    if (mode === 'manual') { cho = kcal * cp / 4; pro = kcal * pp / 4; fat = kcal * fp / 9; }
    else { pro = pgx * pw; if (obese) pro = Math.min(pro, kcal * 0.3 / 4); if (mode === 'auto_pc') { cho = kcal * cp / 4; fat = (kcal * (1 - cp) - pro * 4) / 9; } else { fat = kcal * fp / 9; cho = (kcal - pro * 4 - fat * 9) / 4; }
      if (obese) {                                        // السمنة: ما نقص من البروتين لا يذهب كله لماكرو واحد — سقف الكارب 45% والدهون 35%؛ الزيادة للبروتين حتى 30% (≤1.5 جم/كجم معدّل) ثم للماكرو الآخر
        var pMax = Math.min(kcal * (S.pro_ob_pct || 0.3), (S.pro_ob_max || 1.5) * adj * 4), cMax = kcal * (S.cho_ob_max || 0.45), fMax = kcal * (S.fat_ob_max || 0.35);
        var ov = fat * 9 - fMax; if (ov > 0) { var p1 = Math.max(0, Math.min(ov, pMax - pro * 4)); pro += p1 / 4; fat -= ov / 9; cho += (ov - p1) / 4; }
        ov = cho * 4 - cMax; if (ov > 0) { var p2 = Math.max(0, Math.min(ov, pMax - pro * 4)), f2 = Math.max(0, Math.min(ov - p2, fMax - fat * 9)); pro += p2 / 4; fat += f2 / 9; cho -= (p2 + f2) / 4; }
      } }
    var warn = [];
    if (kcal < bmr) warn.push('السعرات المستهدفة أقل من BMR');
    if (kcal < S.min_kcal) warn.push('السعرات أقل من الحد الأدنى المُعد (' + S.min_kcal + ')');
    if (tdee > 0 && (tdee - kcal) / tdee > S.max_def) warn.push('عجز مخطط مفرط');
    if (floored) warn.push('رُفعت السعرات إلى الحد الأدنى الآمن (' + floor + ')');
    var lowManual = +c.kcalManual > 0 && w > 0 && kcal < floor, lowBlock = lowManual && !c.kcalLowOk;      // 1.18 (قرار المالك): السعرات اليدوية تحت الحد الآمن مانعة إلا بتأكيد صريح من الأخصائي
    if (lowBlock) warn.push('السعرات اليدوية (' + Math.round(kcal) + ') أقل من الحد الآمن (' + floor + '): تحتاج تأكيداً صريحاً قبل الاعتماد');
    if (BM.note) warn.push(BM.note);
    if (obese) { if (pro / adj < 1.0) warn.push('البروتين أقل من 1.0 جم/كجم من الوزن المعدّل'); } else if (w > 0 && pro / w < S.min_pro) warn.push('البروتين أقل من الحد الأدنى g/kg'); else if (w > 0 && pro / w > S.max_pro) warn.push('البروتين أعلى من الحد المُعد');
    if (mode === 'manual' && Math.abs(cp + pp + fp - 1) > 0.001) warn.push('مجموع النسب لا يساوي 100%');
    if (cho < 0 || fat < 0) warn.push('قيمة ماكروز سالبة — راجع المدخلات');
    return { bmrF: BM.f, bmrLabel: BM.label, ffm: BM.ffm, floor: floor, floored: floored, lowManual: lowManual, lowBlock: lowBlock, manual: +c.kcalManual > 0, bmi: bmi, ibw: ibw, adjbw: adj, obese: obese, proW: pw, proG: pgx, bmr: bmr, pal: f, tdee: tdee, goalAdj: goal, calc: calc, kcal: kcal, cho: cho, pro: pro, fat: fat, water: w * S.water / 1000, warnings: warn };
  };
  // ================================================ الوجبات النشطة وتوزيع السعرات
  E.slots = function (meals, D) { var p = D.settings.pct[String(meals)] || D.settings.pct['5']; return p.map(function (x, i) { return { i: i, pct: x, active: x > 0, type: D.settings.types[i], name: D.settings.slotNames[i] }; }); };
  E.capScale = function (kcal, T) { var r = kcal / 2300; if (T) r = Math.max(r, T.cho / 267, T.fat / 77); return Math.max(1, Math.round(r * 100) / 100); };      // 1.43ج (بلاغ المالك): السقوف تتسع لما يتطلبه الكارب/الدهون للجميع (كانت للسمنة فقط) فيطابق التوزيع التلقائي الهدف   // للسمنة: السقوف تتسع لما يتطلبه الكارب/الدهون بعد خفض البروتين          // سقوف الوجبات مضبوطة لنحو 2200-2300 سعرة؛ تكبر بنسبة السعرات
  E.capTotals = function (day, meals, D, scale) {
    var sl = E.slots(meals, D), comp = D.comp[day], cap = []; scale = scale || 1;
    for (var g = 0; g < 13; g++) { var t = 0; sl.forEach(function (s) { if (s.active) t += Math.ceil(comp[g][s.i][1] * scale - 1e-9); }); cap.push(t); }
    return cap;
  };
  // ================================================ محرك الحصص اليومي (مرشحون أعداد صحيحة) — نسخة مطابقة لجدول «تركيبة الأسبوع»
  E.solveDay = function (T, o, D) {
    var X = D.EX, tol = o.tol || D.settings.tol, cap = o.cap, sw = Math.min(o.sweets || 0, cap[12]), base = o.base || { v: 3, f: 2, m: 1, e: 2 }, share = o.share == null ? 0.5 : o.share, lg = o.lgmax == null ? 3 : o.lgmax, tmax = o.tmax || 40;
    var best = null;
    for (var dv = 0; dv <= 1; dv++) for (var f = 1; f <= 4; f++) for (var m = 0; m <= 3; m++) for (var e = 0; e <= 3; e++) {
      var v = base.v + dv, rc = T.cho - sw * X[12][0] - v * X[9][0] - f * X[10][0] - m * X[7][0];
      var s = Math.min(cap[0], Math.max(0, rnd(rc / X[0][0])));
      var l = (rc / X[0][0] > cap[0] + 0.5) ? Math.min(lg, cap[1], Math.max(0, rnd((rc - cap[0] * X[0][0]) / X[1][0]))) : 0;
      var rp = T.pro - v * X[9][1] - m * X[7][1] - s * X[0][1] - e * X[4][1] - l * X[1][1], n = Math.max(0, rnd(rp / X[3][1])), a = Math.min(cap[2], rnd(n * share)), b = Math.min(cap[3], n - a);
      var rf = T.fat - (s * X[0][2] + l * X[1][2] + a * X[2][2] + b * X[3][2] + e * X[4][2] + m * X[7][2] + v * X[9][2] + f * X[10][2]), t = Math.min(tmax, cap[11], Math.max(0, rnd(rf / X[11][2])));
      var cnt = [s, l, a, b, e, 0, 0, m, 0, v, f, t, sw], ach = [0, 0, 0];
      for (var g = 0; g < 13; g++) for (var k = 0; k < 3; k++) ach[k] += cnt[g] * X[g][k];
      var err = [ach[0] - T.cho, ach[1] - T.pro, ach[2] - T.fat], ok = Math.abs(err[0]) <= tol[0] && Math.abs(err[1]) <= tol[1] && Math.abs(err[2]) <= tol[2];
      var vio = Math.max(0, Math.abs(err[0]) - tol[0]) / tol[0] + Math.max(0, Math.abs(err[1]) - tol[1]) / tol[1] + Math.max(0, Math.abs(err[2]) - tol[2]) / tol[2];
      var ov = Math.max(0, v - cap[9]) + Math.max(0, f - cap[10]) + Math.max(0, m - cap[7]) + Math.max(0, e - cap[4]);
      var score = ((ok && ov === 0) ? 0 : 100 + vio + 5 * ov) + Math.abs(err[0]) / tol[0] * 2 + Math.abs(err[1]) / tol[1] * 3 + Math.abs(err[2]) / tol[2] + 0.05 * (dv + Math.abs(f - base.f) + Math.abs(m - base.m) + Math.abs(e - base.e)) + 0.2 * l;
      if (!best || score < best.score) best = { counts: cnt, err: err, ok: ok && ov === 0, score: score, kcal: ach[0] * 4 + ach[1] * 4 + ach[2] * 9 };
    }
    return best;
  };
  // ================================================ توزيع حصص مجموعة على الوجبات: ملء متدرج بالأوزان ضمن السقوف ثم أكبر باقي (أعداد صحيحة)
  E.allocate = function (total, w, cap, mn, step) {
    step = step || 1; var n = w.length, base = [], capR = [], i;
    for (i = 0; i < n; i++) { base.push(Math.min(mn[i], cap[i])); capR.push(cap[i] - base[i]); }
    var S = Math.max(0, total - sum(base)), a = new Array(n).fill(0), wt = w.slice();
    for (var it = 0; it < 3; it++) {
      var sw = sum(wt) || 1e-6, rem = S - sum(a);
      a = a.map(function (x, j) { return Math.min(capR[j], x + rem * wt[j] / sw); });
      wt = w.map(function (x, j) { return a[j] < capR[j] - 1e-6 ? x : 0; });
    }
    var fl = a.map(function (x) { return Math.floor(x / step + 1e-6) * step; }), fr = a.map(function (x, j) { return (x - fl[j]) / step; }), room = fl.map(function (x, j) { return x + step <= capR[j] + 1e-6; });
    var k = Math.max(0, rnd((S - sum(fl)) / step)), idx = []; for (i = 0; i < n; i++) if (room[i]) idx.push(i);
    idx.sort(function (p, q) { return fr[q] - fr[p] || p - q; });
    var extra = new Array(n).fill(0); for (i = 0; i < k && i < idx.length; i++) extra[idx[i]] = step;
    return base.map(function (b, j) { return b + fl[j] + extra[j]; });
  };
  E.allocateDay = function (counts, day, meals, D, scale, v2) {
    scale = scale || 1; var sl = E.slots(meals, D), comp = D.comp[day], out = sl.map(function () { return new Array(13).fill(0); }), short = [];
    var domG = -1; [2, 3, 4, 5].forEach(function (gq) { if (domG < 0 && counts[gq] > 0) domG = gq; });          // نوع لحم الغداء: الأقل دهناً المتاح
    for (var g = 0; g < 13; g++) {
      var w = sl.map(function (s) { var x = s.active ? comp[g][s.i][0] : 0; if (s.type === 'S' && x) x = g <= 9 ? x * 0.3 : x * 1.8; if (x && g >= 2 && g <= 5 && domG > 0) { if (s.type === 'L') x *= (g === domG ? 1 + E.PREF.lunchG2Boost : E.PREF.lunchOther); else if ((s.type === 'B' || s.type === 'D') && g === domG && domG === 2) x *= E.PREF.bdG2; } return x; }), c = sl.map(function (s) { return s.active ? Math.ceil(comp[g][s.i][1] * scale - 1e-9) + (g === domG && s.type === 'L' ? Math.round(E.PREF.lunchG2Boost * 3) : 0) + ((s.type === 'B' || s.type === 'D') && (g === 3 || g === 4) && domG === 2 ? E.PREF.bdCapBoost : 0) : 0; }), m = sl.map(function (s) { var mm = s.active ? comp[g][s.i][2] : 0; if (s.type === 'L' && g >= 2 && g <= 5 && domG > 0 && g !== domG) mm = 0; return mm; });
      var r = E.allocate(counts[g], w, c, m, 1); r.forEach(function (x, i) { out[i][g] = x; }); if (sum(r) < counts[g]) short.push([g, counts[g] - sum(r)]);
    }
    var L = -1; sl.forEach(function (s, i) { if (s.type === 'L' && s.active && L < 0) L = i; });
    if (L >= 0 && domG > 0) short.forEach(function (e) {   // ما لم تتسع له الوجبات الأخرى من لحوم غير مهيمنة يعود إلى الغداء (خلط محدود أفضل من فقدان البروتين)
      var gq = e[0]; if (gq >= 2 && gq <= 5 && gq !== domG) { var capL = Math.ceil(comp[gq][sl[L].i][1] * scale - 1e-9), add = Math.min(e[1], Math.max(0, capL - out[L][gq])); out[L][gq] += add; e[1] -= add; }
    }), short = short.filter(function (e) { return e[1] > 1e-9; });
    if (L >= 0) {                                       // قاعدة الغداء: لحم من مجموعة واحدة، والأولوية للأقل دهناً (شديد الانخفاض ثم القليل…)؛ تُبدَّل الحصص مع الوجبات الأخرى فتبقى مجاميع كل نوع ومجموع لحوم كل وجبة كما هي
      var dom = -1; [2, 3, 4, 5].forEach(function (gq) { if (dom < 0 && counts[gq] > 0) dom = gq; });
      if (dom > 0) for (var g3 = 2; g3 <= 5; g3++) {
        if (g3 === dom) continue;
        for (var guard = 0; guard < 30 && out[L][g3] >= 1; guard++) {
          var X = -1; for (var i2 = 0; i2 < sl.length; i2++) if (i2 !== L && sl[i2].active && out[i2][dom] >= 1 && (g3 !== 5 || out[i2][g3] + 1 <= Math.ceil(comp[g3][i2][1] * scale - 1e-9))) { X = i2; break; }          // التبديل لا يغيّر مجموع لحوم أي وجبة؛ نتجاوز سقف النوع إلا للحم عالي الدهن
          if (X < 0) break; out[L][g3] -= 1; out[X][g3] += 1; out[X][dom] -= 1; out[L][dom] += 1;
        }
      }
    }
    if (v2 && L >= 0) {                                 // ج2 (v2): بروتين الغداء لا يقل عن min(2، ثلث بروتين اليوم) حصة. تُنقل حصة من الفطور أو العشاء بنفس المجموعة (مجموع كل مجموعة ثابت) ويبقى لكل منهما حصة بروتين على الأقل
      var tpr = function (i) { return out[i][2] + out[i][3] + out[i][4] + out[i][5]; }, Pd = 0; sl.forEach(function (s0, i0) { Pd += tpr(i0); });
      var nBD = 0; sl.forEach(function (s5) { if (s5.active && (s5.type === 'B' || s5.type === 'D')) nBD++; });
      var wantL = Math.max(Math.min(2, Math.floor(Pd / 3)), Math.min(Math.ceil(Pd * 0.45 - 1e-9), Pd - nBD, 4)), domL = -1; [2, 3, 4, 5].forEach(function (gq) { if (domL < 0 && counts[gq] > 0) domL = gq; });
      for (var g4 = 0; g4 < 8 && domL > 0 && tpr(L) < wantL; g4++) {
        var Xs = -1, gX = -1; sl.forEach(function (s1, i1) { if (i1 === L || !s1.active || (s1.type !== 'B' && s1.type !== 'D') || tpr(i1) <= 1) return; var gg = out[i1][domL] >= 1 ? domL : [2, 3, 4, 5].filter(function (q) { return out[i1][q] >= 1; })[0]; if (gg && (Xs < 0 || tpr(i1) > tpr(Xs))) { Xs = i1; gX = gg; } });      // م1: من مجموعة الغداء أولاً، وإلا من أي مجموعة لحوم (الصنف الواحد يغطي المجموع وتعويض الدهون يسوّي الفرق)
        if (Xs < 0 || tpr(L) + 1 > Math.ceil(comp[domL][sl[L].i][1] * scale - 1e-9) + 4) break;
        out[Xs][gX] -= 1; out[L][gX] += 1;
      }
    }
    if (v2) sl.forEach(function (s6, i6) {               // م1 (v2): الفطور والعشاء فيهما نشويات (حصة على الأقل) تُنقل من السناك ثم الغداء؛ مجموع النشويات ثابت
      if (!s6.active || (s6.type !== 'B' && s6.type !== 'D') || out[i6][0] >= 1) return;
      var from = -1; sl.forEach(function (s7, i7) { if (i7 === i6 || !s7.active) return; var keep = s7.type === 'S' ? 0 : 1; if (out[i7][0] - 1 >= keep && (from < 0 || (s7.type === 'S') > (sl[from].type === 'S') || ((s7.type === 'S') === (sl[from].type === 'S') && out[i7][0] > out[from][0]))) from = i7; });
      if (from >= 0) { out[from][0] -= 1; out[i6][0] += 1; }
    });
    return { slots: sl, perSlot: out, short: short };
  };
  // ================================================ قيود العميل: الحساسية/الكلمات والقواعد السريرية
  var TIER = { 'تجنّب': 3, 'قلّل / وقّت': 2, 'داعم': 1 }, FOOD_CAT = [0, 0, 2, 2, 2, 2, 3, 3, 3, 4, 5, 6, 7];            // مجموعة ← فئة مدمجة: نشويات/لحوم/ألبان/خضار/فواكه/دهون/أخرى
  E.CATS = ['starch', null, 'meat', 'milk', 'veg', 'fruit', 'fat', 'other'];
  // ---- 0.52: «المتوفر عندي» من «زنها» لكل وجبة: ما عنده (h) يُفضَّل بقوة، وما يقدر يوفّره (c) أقل، والغائب من مجموعة اختار منها يتأخر
E.panOf = function (client, D) {
  var P = client && client.pantry; if (!P || client.panUse === false) return null; var out = {}, gOf = {}; (D.foods || []).forEach(function (f) { gOf[f.n] = f.g; });
  ['B', 'L', 'D', 'S'].forEach(function (t) { var m = P[t] || {}, o = { f: {}, g: {} }; Object.keys(m).forEach(function (n) { if (m[n] !== 'h' && m[n] !== 'c') return; o.f[n] = m[n]; if (gOf[n] != null) o.g[gOf[n]] = (o.g[gOf[n]] || 0) + 1; }); out[t] = o; });
  return out;
};
E.panS = function (cx, f, t) { var p = cx && cx.pan && cx.pan[t]; if (!p) return 0; var v = p.f[f.n]; return v === 'h' ? 6 : v === 'c' ? 4 : (p.g[f.g] || 0) >= 2 ? -5 : 0; };
// 1.73 (قرار المالك): كلمة الحساسية/الاستبعاد تطابق بداية كلمة (مع «ال/و/وال/بال/ب») لا أي جزء منها: «بيض» تطابق «بيضة» و«البيض» لا «أرز أبيض»، و«لحم» لا تطابق «الحمص»؛ والكلمة القصيرة (≤2) كاملة فقط («بط» لا تطابق «بطاطس»)
var KWR = {}; E.kwHit = function (n, k) { k = String(k); var r = KWR[k]; if (!r) { var e = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); r = KWR[k] = new RegExp('(^|[\\s،,()\\-/])(ال|و|وال|بال|ب)?' + e + (k.length <= 2 ? '($|[\\s،,()\\-/])' : '')); } return r.test(String(n)); };
E.ctx = function (client, D) {
    var kws = [], diab = (client.conditions || []).some(function (c) { return c === 'سكري النوع الثاني' || c === 'مقاومة الإنسولين / ما قبل السكري'; });
    (client.allergens || []).forEach(function (lab) { var a = D.allergens.filter(function (x) { return x.label === lab; })[0]; if (a) kws = kws.concat(a.kw); });
    if (client.v2 && (client.allergens || []).indexOf('حساسية السمك') >= 0) { var sh = D.allergens.filter(function (x) { return x.label === 'حساسية القشريات والمحار'; })[0]; if (sh) kws = kws.concat(sh.kw); }     // v2: القشريات تُستبعد احتياطاً مع حساسية السمك
    (client.keywords || []).forEach(function (k) { if (k) kws.push(k); });
    var excl = {}; (client.excludedFoods || []).forEach(function (n) { excl[n] = 1; });
    var love = {}, avoid = {}; (client.love || []).forEach(function (n) { love[n] = 1; }); (client.avoid || []).forEach(function (n) { avoid[n] = 1; });
    if (client.diet && E.dietRule) D.foods.forEach(function (f) { var r = E.dietRule(client.diet.id, f); if (r === 'avoid' && !love[f.n]) avoid[f.n] = 1; else if (r === 'love' && !avoid[f.n]) love[f.n] = 1; });      // النظام الغذائي (0.41): تجنّب/تفضيل أصناف
    var cs = {}; (client.conditions || []).forEach(function (c) { cs[c] = 1; });
    var rules = D.rules.filter(function (r) { if (r.v2 && !client.v2) return false; if (r.blocked_by && r.blocked_by.some(function (b) { return cs[b]; })) return false; return cs[r.cond] || (r.cond === 'سكر (مشترك)' && diab); });      // قواعد v2 (مسودة الأمراض) لا تعمل إلا خلف المفتاح؛ والمانع (كلى) يعطّل الدعم
    var byName = {}; D.foods.forEach(function (f) { byName[f.n] = f; });
    var cx = {
      D: D, client: client, diab: diab, byName: byName, love: love, avoid: avoid, pan: E.panOf(client, D),
      isExcluded: function (n) { return !!excl[n] || kws.some(function (k) { return E.kwHit(n, k); }); },
      rules: rules, tierOf: function (n) { var t = 0, p = ' ' + n + ' '; rules.forEach(function (r) { if (r.exact ? n === r.kw : p.indexOf(r.kw) >= 0) { var v = TIER[r.tier] || 0; if (v > t) t = v; } }); return t; },
      keywordsMatch: function (n) { return kws.some(function (k) { return E.kwHit(n, k); }); }
    };
    cx.cache = {}; cx.ok = function (f) { if (cx.cache[f.n] === undefined) cx.cache[f.n] = !f.on || f.w4p || cx.isExcluded(f.n) || cx.tierOf(f.n) === 3 ? 0 : 1; return cx.cache[f.n]; };
    return cx;
  };
  E.SUB = { 0: [1], 1: [0], 2: [3, 4], 3: [2, 4], 4: [3, 2, 5], 5: [4, 3], 6: [7, 8], 7: [6, 8], 8: [7, 6], 12: [10, 0] };
  E.SPLIT = { 6: [10, 2], 7: [10, 2], 8: [10, 3] };         // حصة حليب ≈ حصة فاكهة + حصة لحم خفيف (15 كارب/7-8 بروتين)
  // ================================================ مساعدات الكميات والنصوص
  // الكميات: خطوة لكل صنف (بيض/ثمار أعداد صحيحة، الخبز ¼ أو ½، الجرام 5)، والملاعق الكثيرة تتحول إلى أكواب، والأكواب بأرباع أو أثلاث
  var FRS = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
  var frac = function (q) { var w = Math.floor(q + 1e-9), f = q - w, t = ''; if (f > 1e-6) FRS.forEach(function (x) { if (Math.abs(f - x[0]) < 0.02) t = x[1]; }); return (w ? String(w) : '') + t; };
  var cupQ = function (c) { var a = Math.round(c * 4) / 4, b = Math.round(c * 3) / 3; a = Math.max(0.25, a); b = Math.max(1 / 3, b); return Math.abs(b - c) < Math.abs(a - c) - 1e-9 ? b : a; };
  E.qtyNum = function (q, unit, step) {                  // الكمية المقرّبة بوحدة الصنف الأصلية
    if (unit === 'جم' || unit === 'مل') { step = step || 5; return Math.max(step, Math.round(q / step) * step); }
    if (unit === 'ملعقة كبيرة' && q >= 7) return Math.max(8, Math.round(q / 4) * 4);
    if (unit === 'ملعقة صغيرة' && q >= 6) return Math.round(q / 1.5) * 1.5;
    if (unit === 'كوب') return cupQ(q);
    step = step || 0.5; return Math.max(step, Math.round(q / step + 1e-9) * step);
  };
  E.qtyShow = function (q, unit, sing, plur) {           // [نص الكمية، الوحدة] بعد تحويل الملاعق الكثيرة
    if (unit === 'جم' || unit === 'مل') return [String(q), unit];
    if (unit === 'ملعقة كبيرة' && q >= 8) { var c = q / 16; return [frac(c), c >= 2 ? 'أكواب' : 'كوب']; }
    if (unit === 'ملعقة صغيرة' && q >= 6) { var t = q / 3; return [frac(t), t >= 2 ? 'ملاعق كبيرة' : 'ملعقة كبيرة']; }
    return [frac(q), q >= 2 ? (plur || sing) : (sing || plur)];
  };
  E.fmtQty = function (q, unit, step) { return E.qtyShow(E.qtyNum(q, unit, step), unit)[0]; };
  E.lineText = function (f, e, al) {                      // al: أسماء مستعارة للأصناف (اسم العرض للعميل)
    if (E.W4) return E.qty4Text(f, e, al);
    var qn = E.qtyNum(f.upe * e, f.us, f.st), sh = E.qtyShow(qn, f.us, f.us, f.up);
    return (sh[0] + ' ' + sh[1] + ' ' + ((al && al[f.n]) || f.dn || f.n)).replace(/\s+/g, ' ').trim();      // dn: اسم عرض مختصر (قرار المالك)
  };
  E.lineMacros = function (f, e) { if (E.W4) return E.qty4Macros(f, e); var qn = E.qtyNum(f.upe * e, f.us, f.st), k = f.units ? qn / f.units : 0; return f.mac.map(function (x) { return x * k; }); };
  // ================================================ مراجعة Wave4 (مفتاح تجريبي معطّل افتراضياً E.W4): كمية واحدة فعلية لكل سطر
  // الكمية المنزلية لا تُقرَّب بصمت: تُعرض فقط لو تمثّل الكمية الفعلية بفرق ≤ 5%، وإلا الجرامات وحدها. الأعداد (بيض/حبة) بعدد صحيح
  // وإلا السطر «يحتاج تأكيد» مع بديل من نفس المجموعة. الوزن اليدوي (g) لا يتغير. الماكروز من الكمية الفعلية نفسها (لا من المقرّبة).
  E.W4 = false;
  var W4TOL = 0.05, near = function (a, b) { return b > 0 && Math.abs(a - b) / b <= W4TOL; };
  var q4 = function (q, k) { return Math.round(q * k) / k; };
  E.qty4 = function (f, e, g) {      // g: وزن يدوي بالجرام (حقل السطر gm، لأن l.g = المجموعة)
    var gpe = +f.gpe || 0, upe = +f.upe || 0, man = g > 0, ef = man && gpe > 0 ? g / gpe : +e || 0, q = upe * ef, grams = man ? +g : gpe * ef;
    var us = f.us || '', st = E.fmeta(f).st, r = { e: ef, q: q, grams: grams, unit: us, hh: null, hu: us, approx: false, need: null, manual: man };
    if (us === 'جم' || us === 'مل') { r.hh = Math.round(q); r.grams = us === 'جم' ? q : grams; return r; }
    if (!(q > 0)) return r;
    if (st === 1 && !/ملعقة|كوب/.test(us)) {                          // أعداد: بيضة، حبة، شريحة…
      var n = Math.round(q); if (n >= 1 && Math.abs(n - q) < 0.02) r.hh = n; else { r.need = 'count'; r.hh = q4(q, 4); r.approx = Math.abs(r.hh - q) / q > 0.02; }
      return r;
    }
    if (us === 'ملعقة كبيرة') { var t = q4(q, 2); if (near(t, q)) { if (t >= 8 && t % 4 === 0) { r.hh = t / 16; r.hu = t / 16 >= 2 ? "أكواب" : "كوب"; } else r.hh = t; r.approx = Math.abs(t - q) / q > 0.02; } return r; }
    if (us === 'ملعقة صغيرة') { var t2 = q4(q, 2); if (near(t2, q)) { r.hh = t2; r.approx = Math.abs(t2 - q) / q > 0.02; } return r; }
    var c4 = q4(q, 4), c3 = q4(q, 3), best = Math.abs(c3 - q) < Math.abs(c4 - q) - 1e-9 && us === 'كوب' ? c3 : c4;
    if (best >= 0.25 && near(best, q)) { r.hh = best; r.approx = Math.abs(best - q) / q > 0.02; }
    return r;
  };
  E.qty4Text = function (f, e, al, g) {
    var r = E.qty4(f, e, g), nm = (al && al[f.n]) || f.dn || f.n, gr = Math.round(r.grams);
    if (r.unit === 'جم' || r.unit === 'مل') return (r.hh + ' ' + r.unit + ' ' + nm).trim();
    if (r.hh == null) return (gr + ' جم ' + nm).trim();
    var u = r.hu === r.unit ? (r.hh >= 2 ? (f.up || f.us) : f.us) : r.hu;
    return ((r.approx ? 'حوالي ' : '') + frac(r.hh) + ' ' + u + ' ' + nm + (r.need || r.approx ? ' (' + gr + ' جم)' : '')).replace(/\s+/g, ' ').trim();
  };
  E.qty4Macros = function (f, e, g) { var r = E.qty4(f, e, g), k = f.units ? r.q / f.units : 0; return f.mac.map(function (x) { return x * k; }); };
  // بديل عند التعذّر (مثلاً 1½ بيضة): الأقرب عدداً + فرق السعرات، أو العدد الأدنى + صنف من نفس المجموعة للباقي. يحتاج تأكيد الأخصائي.
  E.qty4Alt = function (f, e, D, cx) {
    var r = E.qty4(f, e), out = []; if (r.need !== 'count') return out;
    var kOf = function (ff, ee) { return E.qty4Macros(ff, ee)[3] || 0; }, k0 = kOf(f, e);
    [Math.floor(r.q), Math.ceil(r.q)].forEach(function (n) { if (n < 1) return; var ee = n / f.upe; out.push({ lines: [{ n: f.n, e: ee }], dK: Math.round(kOf(f, ee) - k0), text: E.qty4Text(f, ee) }); });
    var lo = Math.floor(r.q), rest = e - (lo / f.upe);
    if (lo >= 1 && rest > 0) (D.foods || []).filter(function (x) { return x.g === f.g && x.n !== f.n && x.on && !x.w4p && (!cx || cx.ok(x)); }).some(function (x) {
      var rr = E.qty4(x, rest); if (rr.need || rr.hh == null) return false;
      out.push({ lines: [{ n: f.n, e: lo / f.upe }, { n: x.n, e: rest }], dK: Math.round(kOf(f, lo / f.upe) + kOf(x, rest) - k0), text: E.qty4Text(f, lo / f.upe) + ' + ' + E.qty4Text(x, rest) }); return true;
    });
    return out;
  };
  // فحص قبل الإرسال (Wave4): مجموع نفس الصنف في الوجبة ≤ mx، وسطور «تحتاج تأكيد» غير مؤكدة، وحدود الأسبوع الفعلية (E.checkPlan إن وُجد)
  E.w4Check = function (plan, D) {
    var by = E.byName(D), out = [];
    (plan.days || []).forEach(function (day, di) { (day.slots || []).forEach(function (sl, si) {
      var sum = {}; (sl.lines || []).forEach(function (l) { if (l.missing) return; var f = by[l.name]; if (!f) return; sum[f.n] = (sum[f.n] || 0) + (l.gm > 0 && f.gpe ? l.gm / f.gpe : l.e) * f.upe;
        var r = E.qty4(f, l.e, l.gm); if (r.need && !l.qconf) out.push({ block: 1, d: di, s: si, n: f.n, why: 'كمية تحتاج تأكيد (' + E.qty4Text(f, l.e, null, l.gm) + ')' }); });
      Object.keys(sum).forEach(function (n) { var mx = E.fmeta(by[n]).mx; if (sum[n] > mx + 1e-9) out.push({ block: 1, d: di, s: si, n: n, why: 'مجموع الصنف في الوجبة ' + (+sum[n].toFixed(2)) + ' فوق السقف ' + mx }); });
    }); });
    return out;
  };
  var LEAFY = /^(جرجير|خس|سبانخ نيئة|بقدونس)$/, GARNISH = /^(بصل|بصل أخضر|بقدونس|فجل|كرفس|نعناع|كزبرة|ثوم)$/;
  var fam = function (n) { return n.replace(/\s*\(?معلبة?\)?|\s*مطبوخة?$/g, '').trim(); };      // عائلة الصنف (فول مدمس = فول مدمس معلب) لحساب التكرار
  var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // ================================================ مخطِّط الأسبوع (حالة مشتركة + تخطيط وجبة واحدة قابل لإعادة الاستخدام عند التعديل اليدوي)
  E.POOLED = [['starch', 'نشويات', [0]], ['legumes', 'بقوليات', [1]], ['meat', 'لحوم', [2, 3, 4, 5]], ['milk', 'ألبان', [6, 7, 8]], ['veg', 'خضار', [9]], ['fruit', 'فاكهة', [10]], ['other', 'أخرى', [12]], ['fat', 'دهون', [11]]];
  E.pooled = function (g13) { return E.POOLED.map(function (p) { return p[2].reduce(function (a, g) { return a + (g13[g] || 0); }, 0); }); };
  E.adjustTargets = function (cur13, new8) {           // يحوّل تعديل عمود مدمج (لحوم/ألبان) إلى مجموعات فرعية: الزيادة للأخف دهوناً، والنقص من الأعلى دهوناً
    var out = cur13.slice();
    E.POOLED.forEach(function (p, i) {
      var delta = new8[i] - p[2].reduce(function (a, g) { return a + out[g]; }, 0); if (Math.abs(delta) < 1e-9) return;
      if (p[2].length === 1) { out[p[2][0]] = Math.max(0, out[p[2][0]] + delta); return; }
      var add = p[0] === 'meat' ? 3 : 7, rem = p[0] === 'meat' ? [5, 4, 3, 2] : [8, 6, 7];
      if (delta > 0) out[add] += delta; else { var need = -delta; rem.forEach(function (g) { var t = Math.min(out[g], need); out[g] -= t; need -= t; }); }
    });
    return out;
  };
  E.COLUMNS = [['starch', 'نشويات', [0]], ['legumes', 'بقوليات', [1]], ['vlean', 'لحوم شديدة الانخفاض بالدهون', [2]], ['lean', 'لحوم قليلة الدهون', [3]], ['medium', 'لحوم متوسطة الدهون', [4]], ['high', 'لحوم عالية الدهون', [5]], ['milk', 'ألبان', [6, 7, 8]], ['veg', 'خضار', [9]], ['fruit', 'فاكهة', [10]], ['other', 'أخرى', [12]], ['fat', 'دهون', [11]]];
  E.colCounts = function (g13) { return E.COLUMNS.map(function (c) { return c[2].reduce(function (a, g) { return a + (g13[g] || 0); }, 0); }); };
  E.adjustCols = function (cur13, new11) {            // كل نوع لحم عمود مستقل: التعديل يمسّ مجموعته فقط (لا خلط بين الأنواع). الألبان: الزيادة للقليل الدسم والنقص من الأعلى دهوناً
    var out = cur13.slice();
    E.COLUMNS.forEach(function (c, i) {
      var delta = new11[i] - c[2].reduce(function (a, g) { return a + out[g]; }, 0); if (Math.abs(delta) < 1e-9) return;
      if (c[2].length === 1) { out[c[2][0]] = Math.max(0, out[c[2][0]] + delta); return; }
      if (delta > 0) out[7] += delta; else { var need = -delta; [8, 6, 7].forEach(function (g) { var t = Math.min(out[g], need); out[g] -= t; need -= t; }); }
    });
    return out;
  };
  E.actualGroups = function (slot) { var g = new Array(13).fill(0); slot.lines.forEach(function (l) { if (!l.missing) g[l.g] += l.e; }); return g; };
  E.dayStats = function (day, T, D) {
    var nom = [0, 0, 0], act = [0, 0, 0], got = new Array(13).fill(0), by = {}; D.foods.forEach(function (f) { by[f.n] = f; });
    day.slots.forEach(function (s) { s.lines.forEach(function (ln) { if (ln.missing) return; got[ln.g] += ln.e; for (var k = 0; k < 3; k++) nom[k] += ln.e * D.EX[ln.g][k]; var f = by[ln.name]; if (f) E.lineMacros(f, ln.e).forEach(function (v, k) { act[k] += v; }); }); });
    if (day.eqv) { var free = !!(day.exchangeStudio && day.exchangeStudio.free); day.slots.forEach(function (slot) {      // 2.93: السعرات من الحصص الفعلية؛ اليوم الحر بلا هدف لكل وجبة (المرجع محفظة اليوم)
      slot.actualKcal = slot.kcal = Math.round(E.countsVals(E.slotReq(slot), D).k);
      if (free) { delete slot.targetKcal; delete slot.deltaKcal; return; }
      if (slot.targetKcal == null) slot.targetKcal = Math.round(T.kcal * (slot.pct || 0));
      slot.deltaKcal = slot.actualKcal - slot.targetKcal;
    }); }
    day.nominal = nom; day.actual = act; day.got = got; day.okNominal = Math.abs(nom[0] - T.cho) <= D.settings.tol[0] && Math.abs(nom[1] - T.pro) <= D.settings.tol[1] && Math.abs(nom[2] - T.fat) <= D.settings.tol[2]; return day;
  };
  E.state = function (client, D, opt) {
    opt = opt || {}; var T = E.targets(client, D), cx = E.ctx(client, D), meals = +client.meals || 5;
    var bank = D.bank.filter(function (b) { return b.on && !b.w4p && !E.mealHeld(b) && cx.isExcluded(b.n) === false && !(client.excludedMeals || []).includes(b.n); }).map(function (b) {
      var prof = new Array(13).fill(0), okk = true, ings = [];
      b.ing.forEach(function (ig) { var f = cx.byName[ig.n]; if (!f || !cx.ok(f) || cx.avoid[f.n]) okk = false; else { prof[f.g] += ig.e; ings.push({ f: f, e: ig.e }); } });
      return okk && ings.length ? { b: b, prof: prof, ings: ings } : null;
    }).filter(Boolean);
    return { client: client, D: D, T: T, cx: cx, meals: meals, bank: bank, useCount: {}, mealCount: {}, sweets: opt.sweets == null ? (cx.diab ? 0 : 1) : opt.sweets, sweets0: opt.sweets == null ? (cx.diab || (client.v2 && (client.conditions || []).indexOf('دهون الكبد (MASLD)') >= 0) ? 0 : 1) : opt.sweets, sched: client.v2 ? E.weekSchedule(client, D, cx) : null, eggMax: client.v2 ? cx.rules.reduce(function (m, r) { return r.max_per_day && E.EGGS.indexOf(r.kw) >= 0 ? Math.min(m, r.max_per_day) : m; }, E.EGG_DAY) : 1e9, cult: E.cultOf(client, D) };
  };
  // تفضيلات الوجبات: الإفطار والعشاء من أجبان وألبان وبيض، والغداء لحم واحد غير مصنّع، والسناك فواكه مع دهون أو سكريات
  E.PREF = { share: 0.8, lunchG2Boost: 0, bdG2: 1, lunchOther: 0, bdCapBoost: 2, bdBank: 12 };      // تفضيلات المخطط (قابلة للضبط في الاختبارات)
  var R_BD = /بيض|جبن|لبن|زبادي|حليب|ريكوتا|قريش|موزاريلا|شيدر|فيتا/, R_PROC = /نقانق|سجق|مرتديلا|سلامي|بسطرمة|لانشون|هوت ?دوج|برجر|بيبروني|ناجتس|مقدد|لحم مصنّع/, R_MEAT = /دجاج|فراخ|لحم|ستيك|سمك|تونة|روبيان|ديك رومي|كبدة|كفتة|شاورما|غنم|عجل|بقري|فيليه|سلمون|هامور/;
  E.R_BD = R_BD; E.R_PROC = R_PROC;
  // ================================================ تركيب الوجبة بالأدوار (0.38): صنف واحد لكل دور، سقوف واقعية للوجبة، كميات بخطوات صحيحة، تعويض الدهون، مطبخ/ميزانية/نمط حياة
  // أدوار الأصناف: egg بيض • cheese جبن • meat لحوم/دواجن • fish أسماك • proc مصنّعة • leg بقوليات • dairy حليب/زبادي/لبن • bread خبز • grain أرز/مكرونة/برغل • tuber بطاطس/ذرة • cereal شوفان/حبوب • snk مقرمشات • veg خضار • fruit فاكهة • juice عصير • oil زيت/سمن • nuts مكسرات • olive زيتون • tahini • avo • spread • sweet
  var R_EGG = /^(بيضة|بياض بيض|بيض )/, R_CHEESE = /جبن|قريش|ريكوتا|لبنة|موزاريلا|شيدر|حلوم|دمياطي/, R_FISH = /سمك|تونة|سلمون|سردين|روبيان|جمبري|بلطي|بوري|كنعد|هامور/;
  E.inferRole = function (f) {
    var n = f.n, g = f.g;
    if (g === 0) return /خبز|توست|رغيف|عيش/.test(n) ? 'bread' : /شوفان|حبوب|جرانولا|بليلة/.test(n) ? 'cereal' : /بطاط|ذرة|بازيلا/.test(n) ? 'tuber' : /بوشار|كراكرز|بسكوت/.test(n) ? 'snk' : 'grain';
    if (g === 1) return 'leg';
    if (g >= 2 && g <= 5) return R_EGG.test(n) ? 'egg' : R_CHEESE.test(n) && g !== 1 ? 'cheese' : R_PROC.test(n) ? 'proc' : R_FISH.test(n) ? 'fish' : 'meat';
    if (g >= 6 && g <= 8) return 'dairy';
    if (g === 9) return 'veg';
    if (g === 10) return /عصير/.test(n) ? 'juice' : 'fruit';
    if (g === 11) return /لوز|جوز|فول سوداني|فستق|كاجو|مكسرات|بذور|سمسم/.test(n) ? 'nuts' : /زيتون/.test(n) && !/زيت زيتون/.test(n) ? 'olive' : /طحينة/.test(n) ? 'tahini' : /زيت|سمن|زبدة/.test(n) ? 'oil' : 'spread';
    return 'sweet';
  };
  E.fmeta = function (f) {                               // وسوم الصنف (من data.json عبر tag_foods.js، أو استنتاج للأصناف المضافة يدوياً)
    var r = f.r || E.inferRole(f), us = f.us || '', cnt = /^(بيضة|بياضة|رغيف|حبة|شريحة|قطعة|موزة|سمكة|أصبع|عرنوس|حلقة|لوح|صباع)/.test(us);
    return { r: r, cz: f.cz || 'both', cost: f.cost || 2, prep: f.prep != null ? f.prep : (r === 'meat' || r === 'fish' || r === 'grain' ? 2 : r === 'egg' ? 1 : 0), mx: f.mx || 3 * (f.upe || 1), st: f.st || (us === 'جم' || us === 'مل' ? 5 : cnt ? (f.upe <= 0.6 ? 0.5 : 1) : 0.5), x: !!f.x };
  };
  E.PROT = { egg: 1, cheese: 1, meat: 1, fish: 1, proc: 1, tofu: 1, nutb: 1 };
  E.T2_WEEK = 3;      // قرار المالك: صنف «قلّل» مرة في اليوم و3 أيام في الأسبوع على الأكثر
  var t2k = function (n) { return /^زيتون/.test(n) ? 'زيتون' : /جبنة (بيضاء|دمياطي)/.test(n) ? 'جبن أبيض' : fam(n); };      // عائلة الصنف المقيَّد (الزيتون بنوعيه، الجبن الأبيض المالح)
  E.t2ok = function (st, cx, n, d, used) { if (cx.tierOf(n) !== 2) return true; var k = t2k(n); if (used && Object.keys(used).some(function (u) { return used[u] && t2k(u) === k; })) return false; var dd = (st.t2 || {})[k]; var wk = E.T2_WEEK; cx.rules.forEach(function (r) { if (r.max_per_week && (r.exact ? n === r.kw : (' ' + n + ' ').indexOf(r.kw) >= 0)) wk = Math.min(wk, r.max_per_week); }); return !dd || !!dd[d] || Object.keys(dd).length < wk; };
  E.t2mark = function (st, cx, n, d) { if (cx.tierOf(n) !== 2) return; var t2 = st.t2 || (st.t2 = {}), k = t2k(n); (t2[k] = t2[k] || {})[d] = 1; };
  E.SWEET_DAYS = [1, 3, 5]; E.EGGS = ['بيضة كاملة', 'بيض مسلوق']; E.EGG_DAY = 2;      // قرار المالك: بيضتان يومياً لكل عملاء v2
  var mt = function (r, n) { return r.kws ? r.kws.indexOf(n) >= 0 : r.exact ? n === r.kw : n.indexOf(r.kw) >= 0; };
  E.spreadFruit = function (al, mx) {                      // السكري (قرار المالك): حصة فاكهة واحدة في الجلسة؛ الزائد لوجبة فيها متسع، ومجموع اليوم ثابت
    var P = al.perSlot, act = al.slots.map(function (s) { return s.active; });
    P.forEach(function (row, i) { while (act[i] && row[10] > mx + 1e-9) { var j = -1; P.forEach(function (r2, k) { if (k !== i && act[k] && r2[10] + 1 <= mx + 1e-9 && (j < 0 || r2[10] < P[j][10])) j = k; }); if (j < 0) break; var mv = Math.min(1, row[10] - mx); row[10] -= mv; P[j][10] += mv; } });
  };
  E.legDay = function (al, st) {                            // يوم البقول: حتى 3 حصص لحم في الغداء تصير بقولاً (كل حصة بقول = لحم + نشويات: يُخصم من نشويات الغداء)، وباقي اللحم للفطور/العشاء
    var sl = al.slots, P = al.perSlot, L = -1; sl.forEach(function (s, i) { if (s.active && s.type === 'L' && L < 0) L = i; }); if (L < 0 || !st.cx.D.foods.some(function (f) { return f.g === 1 && st.cx.ok(f); })) return;
    var row = P[L], meat = row[2] + row[3] + row[4] + row[5], n = Math.min(3, Math.floor(meat)); if (n < 1) return;      // تبقى حصة نشويات على الأقل (أرز مع العدس/الفاصوليا)
    for (var k = 0, g = 2; k < n && g <= 5; ) { if (row[g] >= 1) { row[g] -= 1; row[1] += 1; if (row[0] >= 2) row[0] -= 1; k++; } else g++; }
    var BD = -1; sl.forEach(function (s, i) { if (s.active && (s.type === 'D' || s.type === 'B') && (BD < 0 || s.type === 'D')) BD = i; });
    [2, 3, 4, 5].forEach(function (g2) { if (row[g2] > 0) { if (BD >= 0) P[BD][g2] += row[g2]; else row[1] += row[g2]; row[g2] = 0; } });
  };
  E.maxItems = function (client, type) { if (type === 'S') return 3; var m3 = client && +client.meals <= 3; return client && client.v2 ? (m3 ? 6 : 5) : (m3 ? 7 : 6); };      // م1 (v2): 5 أصناف للوجبة الرئيسية (6 عند 3 وجبات)
  E.compose = function (st, d, si, sl, rem, lines, used) {
    var cx = st.cx, D = st.D, client = st.client, X = D.EX, t = sl.type, tIdx = { B: 0, L: 1, D: 2, S: 3 }[t], left = new Array(13).fill(0);
    var cz = client.cuisine || '', bud = +client.budget || 2, life = client.life || 'home', exo = !!client.exotic, v2 = !!client.v2, dayRole = st.dayRole || (st.dayRole = {});
    if (st._dayKey !== d) { st._dayKey = d; st.dayRole = dayRole = {}; st.fatDebt = 0; st.carry = new Array(13).fill(0); }
    var has = {}; lines.forEach(function (l) { var f = cx.byName[l.name]; if (f) has[E.fmeta(f).r] = (has[E.fmeta(f).r] || 0) + 1; });
    var jit = function (f, k) { return ((hash(f.n) ^ Math.imul(d * 7 + si * 3 + k + (st.salt || 0) * 131, 2654435761)) >>> 0) % 1000 / 1000; };
    var okF = function (f, strict) {
      if (!cx.ok(f) || cx.avoid[f.n]) return false; var m = E.fmeta(f);
      if (strict && !f.m[tIdx]) return false;
      if (m.x && !exo && !cx.love[f.n]) return false;
      if (bud === 1 && m.cost >= 3 && !cx.love[f.n]) return false;
      if (v2 && !E.t2ok(st, cx, f.n, d, used)) return false;
      if (v2 && E.EGGS.indexOf(f.n) >= 0 && eggLeft() < f.upe * 0.5 - 1e-9) return false;      // حدّ البيض اليومي يُحترم عند التركيب نفسه
      if (life === 'travel' && t !== 'L' && m.prep >= 2) return false;
      if (life === 'quick' && t !== 'L' && m.prep >= 2) return false;
      return (st.useCount[f.n] || 0) < 12;
    };
    var base = function (f, k) {
      var m = E.fmeta(f), s = (cx.love[f.n] ? 4 : 0) + E.panS(cx, f, t) - 0.0005 * f.o - 3 * (used[f.n] || 0) - 0.35 * (st.useCount[f.n] || 0) + 1.6 * jit(f, k);
      if (cz) s += m.cz === cz ? 1.5 : m.cz === 'both' ? 0.5 : m.cz === 'intl' ? -1 : -3;
      if (bud === 1) s -= (m.cost - 1) * 1.2; else if (bud === 2 && m.cost >= 3) s -= 1.5; else if (bud === 3 && m.cost >= 3) s += 0.3;
      if (life === 'quick') s -= m.prep * 0.8; else if (life === 'travel') s -= m.prep * 1.5; else if (life === 'home' && t === 'L' && m.prep === 2) s += 0.5;
      if (cx.tierOf(f.n) === 2) s -= 1.5;
      if (f.rot) s -= 4 * E.rotGap(st, f);      // 1.49 مجموعة تدوير أسبوعية: الأقل استعمالاً من المجموعة أولاً
      return s;
    };
    var eggLeft = function () { return (st.eggMax || 1e9) - ((st.eggDay || {})[d] || 0); };
    var qOf = function (f, e) { return E.qtyNum(f.upe * e, f.us, E.fmeta(f).st); };
    var cap = function (f, e) { var m = E.fmeta(f), q = qOf(f, e), lm = v2 ? E.lim(f, t, D).max : 1e9; if (v2 && E.EGGS.indexOf(f.n) >= 0) lm = Math.min(lm, Math.max(0.5, Math.floor(eggLeft() / f.upe * 2 + 1e-9) / 2)); if (q <= m.mx * 1.001 && e <= lm) return e; var c = Math.min(Math.floor(m.mx / f.upe * 2 + 1e-9) / 2, lm); return Math.max(0.5, c); };   // أقصى حصص لهذا الصنف في الوجبة
    var put = function (f, e, g) {                       // يضيف سطراً؛ الحصص بمضاعفات ½ (العرض يقرّب الكمية لخطوة الصنف)
      var e2 = Math.round(e * 2) / 2; if (!(e2 > 0)) return 0;
      lines.push({ g: g == null ? f.g : g, name: f.n, e: e2, text: E.lineText(f, e2, client.alias), tier: cx.tierOf(f.n), bank: false });
      used[f.n] = (used[f.n] || 0) + 1; st.useCount[f.n] = (st.useCount[f.n] || 0) + 1; var r = E.fmeta(f).r; has[r] = (has[r] || 0) + 1; dayRole[r] = (dayRole[r] || 0) + 1; var tu = st.typeUse || (st.typeUse = {}), fk = t + fam(f.n); tu[fk] = (tu[fk] || 0) + 1; if (v2) E.t2mark(st, cx, f.n, d); if (E.EGGS.indexOf(f.n) >= 0) { var ed = st.eggDay || (st.eggDay = {}); ed[d] = (ed[d] || 0) + e2 * f.upe; } return e2;
    };
    var pick = function (cands, sc) { var b = null, bs = -1e9; cands.forEach(function (f) { var v = sc(f); if (v > bs) { bs = v; b = f; } }); return b; };
    var pool = function (gs, roles) { var c = D.foods.filter(function (f) { return gs.indexOf(f.g) >= 0 && (!roles || roles[E.fmeta(f).r]) && okF(f, true); }); return c.length ? c : D.foods.filter(function (f) { return gs.indexOf(f.g) >= 0 && (!roles || roles[E.fmeta(f).r]) && okF(f, false); }); };
    var tuP = function (f) { var k = (st.typeUse || {})[t + fam(f.n)] || 0; return k >= 3 ? 12 : k * 2.5; };      // م3 (v2): مصدر البروتين نفسه في الوجبة نفسها 3 أيام على الأكثر
    var fatAdj = 0;                                       // تعويض الدهون (جم) حين يكون الصنف المختار أدسم أو أخف من حصص المجموعة الأصلية
    // ---------- وجبة منظمة: ما يُرحَّل من الوجبة السابقة يُضاف، وإن زادت الأصناف المتوقعة عن الحد (6 للرئيسية، 3 للسناك) تُرحَّل الفاكهة ثم الألبان ثم السكريات للوجبة التالية
    var carry = st.carry || (st.carry = new Array(13).fill(0)); for (var cg = 0; cg < 13; cg++) if (carry[cg]) { rem[cg] += carry[cg]; carry[cg] = 0; }
    var inL = {}; lines.forEach(function (l) { if (!l.missing) inL[l.g >= 2 && l.g <= 5 ? 'p' : l.g >= 6 && l.g <= 8 ? 'm' : l.g] = 1; });
    var proj = function () { var n = lines.filter(function (l) { return !l.missing; }).length, P0 = rem[2] + rem[3] + rem[4] + rem[5], M0 = rem[6] + rem[7] + rem[8];
      if (P0 > 0 && !inL.p) n += (t === 'B' || t === 'D') && P0 >= 1.5 ? 2 : 1; if (M0 > 0 && !inL.m) n++; [0, 1, 9, 10, 12, 11].forEach(function (g) { if (rem[g] > 0 && !inL[g]) n++; }); return n; };
    var maxN = E.maxItems(client, t), isLast = st.lastSi != null && si >= st.lastSi;
    if (!isLast) [[10], [6, 7, 8], [12], [1]].forEach(function (gs) { if (proj() <= maxN) return; if (gs.some(function (g) { return inL[g >= 6 && g <= 8 ? 'm' : g]; })) return; gs.forEach(function (g) { if (rem[g] > 0) { carry[g] += rem[g]; rem[g] = 0; } }); });
    st.compact = proj() > maxN - 1;                      // وجبة مزدحمة: صنف واحد لكل مجموعة (بلا تقسيم الخضار/البيض+الجبن)
    // تمديد سطر موجود (من وجبة البنك أو سابق) بدل صنف جديد من الدور نفسه، ضمن سقف الصنف
    var ext = function (test, R, over) {
      var addE = 0, fatE = 0; lines.forEach(function (l) {
        if (R - addE < 0.5 || l.missing || !test(l)) return; var f = cx.byName[l.name]; if (!f) return;
        var fm = E.fmeta(f), room = Math.floor((fm.mx * (fm.r === 'egg' ? 1 : over || 1) / f.upe - l.e) * 2 + 1e-9) / 2, isEgg = v2 && E.EGGS.indexOf(f.n) >= 0; if (isEgg) room = Math.min(room, Math.floor(eggLeft() / f.upe * 2 + 1e-9) / 2); var a = Math.min(R - addE, room); if (!(a >= 0.5)) return;
        l.e += a; l.text = E.lineText(f, l.e, client.alias); addE += a; fatE += a * X[l.g][2]; if (isEgg) { var ed = st.eggDay || (st.eggDay = {}); ed[d] = (ed[d] || 0) + a * f.upe; }
      });
      return [addE, fatE];
    };
    // ---------- البروتين الحيواني (مجموعات 2-5): صنف رئيسي واحد؛ في الفطور/العشاء يجوز بيض + جبن. إن كان في الوجبة بروتين (من البنك) يُمدَّد أولاً
    if (v2 && t === 'L' && st.sched && st.sched[d] === 'fish' && st.cult && st.cult.fishDairy && !isLast) [6, 7, 8].forEach(function (g) { carry[g] += rem[g]; rem[g] = 0; });      // يوم السمك: ألبان الغداء تنتقل للوجبة التالية (التفضيل الثقافي)
    if (v2 && t === 'L' && st.sched && st.sched[d] === 'leg' && !isLast && rem[1] > 0) [2, 3, 4, 5].forEach(function (g) { carry[g] += rem[g]; rem[g] = 0; });      // يوم البقول: لحم مرحَّل من الفطور يمضي للوجبة التالية لا للغداء
    var P = rem[2] + rem[3] + rem[4] + rem[5], Fp = rem[2] * X[2][2] + rem[3] * X[3][2] + rem[4] * X[4][2] + rem[5] * X[5][2];
    if (P > 0) {
      var PR = t === 'L' ? { meat: 3, fish: 2.5, egg: -6, cheese: -8, proc: -12, tofu: 0, nutb: -20 } : t === 'S' ? { cheese: 2, egg: v2 ? -8 : 1, nutb: 0, fish: -6, meat: -10, proc: -12, tofu: -2 } : { egg: 6, cheese: 6, fish: 0, meat: -5, proc: -8, tofu: 0, nutb: -6 };
      var got = 0, gotFat = 0, add = function (f, e) { var e2 = put(f, e); got += e2; gotFat += e2 * X[f.g][2]; };
      var nProt = lines.filter(function (l) { return l.g >= 2 && l.g <= 5 && !l.missing; }).length;
      var lean = function (l) { return l.g >= 2 && l.g <= 5 && (t === 'L' || X[l.g][2] <= Fp / P + 1.5); };      // التمديد لا يرفع الدهون كثيراً (الغداء: صنف لحم واحد دائماً)
      if (nProt) { var xe = ext(lean, P); got += xe[0]; gotFat += xe[1]; }
      if (v2 && nProt >= 1 && P - got >= 0.5 && P - got <= 1) { var xe4 = ext(function (l) { return l.g >= 2 && l.g <= 5; }, P - got, 1.5); got += xe4[0]; gotFat += xe4[1]; }      // باقٍ صغير مع بروتين قائم: يُمدَّد بدل صنف ثانٍ بكمية ضئيلة (20 جم دجاج)
      var R = P - got, room = function () { return 5 * rem[11] + (st.fatDebt || 0) + (Fp - gotFat); };
      if (R >= 0.5 && nProt < 2) {
        var pc = pool([2, 3, 4, 5], E.PROT).filter(function (f) { return !has[E.fmeta(f).r] && (!v2 || E.canAdd(lines, f, D)); });
        var ps = function (f) { var m = E.fmeta(f), e = Math.min(R, cap(f, R)), fat = e * X[f.g][2], want = Fp * R / P, s = base(f, 2) + (PR[m.r] || 0) + (v2 ? E.v2Score(st, d, t, f, rem) : 0) + (client.diet && E.dietBoost ? E.dietBoost(client.diet, d, t, m.r) : 0) + (m.r === 'fish' && t !== 'L' ? (m.prep === 0 ? (t === 'B' ? -2 : -0.5) : (t === 'B' ? -6 : -3)) : 0) - 0.6 * Math.abs(want - fat) - 4 * Math.max(0, R - e) - (used[f.n] ? 8 : 0) - 1.5 * (dayRole[m.r] || 0) - 2.5 * Math.max(0, (st.useCount[f.n] || 0) - 2) - (v2 ? tuP(f) : 0); var rm = room(); if (fat - want > rm) s -= 1.2 * (fat - want - rm); return s; };
        var best = pick(pc, ps), bestS = best ? ps(best) : -1e9, pair = null;
        if ((t === 'B' || t === 'D') && !nProt && R >= 1.5 && !(st.compact && R < 3) && !(v2 && (rem[1] > 0 || has.leg))) {      // v2: مع البقول مصدر حيواني واحد فقط                 // بيض + جبن: أفضل زوج بمراعاة دهون الحصص المطلوبة
          var eggs = pc.filter(function (f) { return E.fmeta(f).r === 'egg'; }), chs = pc.filter(function (f) { return E.fmeta(f).r === 'cheese'; });
          eggs.forEach(function (fe) { var n = Math.max(1, Math.min(E.fmeta(fe).mx, Math.round(R * 0.5 * fe.upe))), ee = Math.max(0.5, Math.round(n / fe.upe * 2) / 2); if (R - ee < 0.5) return;
            chs.forEach(function (fc) { var ce = Math.min(R - ee, cap(fc, R - ee)); if (ce < 0.5) return; var fat2 = ee * X[fe.g][2] + ce * X[fc.g][2], rm = room(), s2 = base(fe, 3) / 2 + base(fc, 4) / 2 + 6.5 + (R >= 2.5 ? 1.5 : 0) - 0.6 * Math.abs(Fp * R / P - fat2) - 4 * Math.max(0, R - ee - ce) - 1.5 * ((dayRole.egg || 0) + (dayRole.cheese || 0)) - (used[fe.n] || used[fc.n] ? 6 : 0) - (v2 ? tuP(fe) + tuP(fc) : 0); if (fat2 - Fp * R / P > rm) s2 -= 1.2 * (fat2 - Fp * R / P - rm); if (!pair || s2 > pair.s) pair = { s: s2, a: [[fe, ee], [fc, ce]] }; }); });
        }
        if (pair && pair.s > bestS) pair.a.forEach(function (x) { add(x[0], x[1]); }); else if (best) add(best, Math.min(R, cap(best, R)));
      }
      if (P - got >= 0.5 && (P - got <= 1.5 || t === 'L') && !(v2 && t !== 'L' && !isLast)) {      // v2: في الفطور/السناك الباقي يُرحَّل بدل تجاوز سقف الصنف
       var xe2 = ext(function (l) { return l.g >= 2 && l.g <= 5; }, P - got, t === 'L' ? 99 : 1.35); got += xe2[0]; gotFat += xe2[1]; }      // باقٍ صغير: يُضاف لصنف موجود (حتى 135% من سقفه) بدل صنف ثالث
      if (P - got >= 0.5 && got > 0) { var g1 = [2, 3, 4, 5].filter(function (g) { return rem[g] > 0; })[0], rr = Math.round((P - got) * 2) / 2;      // باقٍ لا يتسع له صنفا الوجبة: يُرحَّل للوجبة التالية بدل مصدر بروتين ثالث (وفي آخر وجبة يُحمَّل على صنف قائم)
        if (!isLast) { carry[g1] += rr; got += rr; gotFat += rr * X[g1][2]; } else { var xe3 = ext(function (l) { return l.g >= 2 && l.g <= 5; }, rr, v2 ? 1.5 : 2); got += xe3[0]; gotFat += xe3[1]; } }
      if (got > 0) { fatAdj += Fp - gotFat; if (P - got >= 0.5) { var g0 = [2, 3, 4, 5].filter(function (g) { return rem[g] > 0; })[0]; left[g0] = Math.round((P - got) * 2) / 2; } }
      else [2, 3, 4, 5].forEach(function (g) { left[g] = rem[g]; });
    }
    // ---------- الألبان (6-8): صنف واحد
    var M = rem[6] + rem[7] + rem[8], Fm = rem[6] * X[6][2] + rem[7] * X[7][2] + rem[8] * X[8][2];
    if (M > 0) { var xm = ext(function (l) { return l.g >= 6 && l.g <= 8; }, M); if (xm[0]) { fatAdj += Fm * xm[0] / M - xm[1]; Fm -= Fm * xm[0] / M; M -= xm[0]; } }
    if (M >= 0.5) {
      var mg = [6, 7, 8].filter(function (g) { return rem[g] > 0; }), dc = pool(mg.length === 1 ? mg : [6, 7, 8]); if (!dc.length) dc = pool([6, 7, 8]); var fd = pick(dc, function (f) { return base(f, 5) - (has.cheese && /لبنة/.test(f.n) ? 8 : 0) - 2 * Math.max(0, M - cap(f, M)) + (f.g === 8 ? -1 : 0) - 0.3 * Math.abs(Fm / M - X[f.g][2]) * M + (t === 'B' && /حليب/.test(f.n) ? 0.5 : 0); });
      if (fd) { var em = put(fd, Math.min(M, cap(fd, M))); if (M - em >= 0.5) em += ext(function (l) { return l.g === fd.g; }, M - em, 1.4)[0]; fatAdj += Fm - em * X[fd.g][2]; if (M - em >= 0.5) left[fd.g] += Math.round((M - em) * 2) / 2; } else left[mg[0] || 7] += Math.round(M * 2) / 2;
    }
    // ---------- مجموعة واحدة بصنف أو صنفين بأدوار مختلفة
    var single = function (g, k, rs, maxN) {
      var R = rem[g]; if (!(R > 0)) return; var c = pool([g]), n = 0; if (v2) c = c.filter(function (f) { return E.canAdd(lines, f, D); }); if (v2 && !(g === 9 && t === 'L' && !st.compact)) maxN = 1;      // م1 (v2): صنف واحد للمجموعة، والباقي يُمدَّد أو يُرحَّل
      R -= ext(function (l) { return l.g === g; }, R)[0]; if (R < 0.5) return;          // صنف المجموعة الموجود في الوجبة يُمدَّد أولاً
      while (R >= 0.5 && n < (maxN || 2)) {
        var f = pick(c, function (f) { var m = E.fmeta(f); return base(f, k + n) - (v2 && g === 1 && t !== 'L' ? tuP(f) : 0) - (v2 && g === 9 && GARNISH.test(f.n) && !cx.love[f.n] ? 5 : 0) + (rs[m.r] || 0) - 2 * Math.max(0, R - cap(f, R)) - (n && has[m.r] ? 4 : 0) - 1.2 * (dayRole[m.r] || 0) * (g === 9 ? 0.3 : 1); });
        if (!f) break; var e = put(f, Math.min(R, cap(f, R))); if (!e) break; R -= e; n++;
        if (R >= 0.5 && (t === 'S' || st.compact || g === 0 || g === 10 || g === 11)) R -= ext(function (l) { return l.g === g; }, R, g === 0 ? 1.5 : 1.4)[0];      // سناك/وجبة مزدحمة: الباقي على الصنف نفسه بدل صنف ثانٍ
        c = c.filter(function (x) { return x !== f; });
      }
      if (v2 && R >= 0.5) R -= ext(function (l) { return l.g === g; }, R, 1.5)[0];
      if (v2 && R >= 0.5 && !isLast && g !== 9) { carry[g] += Math.round(R * 2) / 2; R = 0; }
      if (R >= 0.5) left[g] += Math.round(R * 2) / 2;
    };
    if (v2 && rem[1] > 0 && !isLast && !lines.some(function (l) { return l.g === 1; }) && pool([1]).every(function (f) { return ((st.typeUse || {})[t + fam(f.n)] || 0) >= 3; })) { carry[1] += rem[1]; rem[1] = 0; }      // م3: البقول نفسها في الوجبة نفسها 3 أيام كفاية؛ تنتقل للوجبة التالية
    if (rem[1] > 0) single(1, 6, {}, 1);
    var SR = t === 'L' ? { grain: 3, tuber: 1.5, bread: 0.5, cereal: -6, snk: -6 } : t === 'S' ? { snk: 1, cereal: 1.5, bread: 0, grain: -6, tuber: -2 } : { bread: 3, cereal: t === 'B' ? 1 : -1, tuber: 0, grain: -3, snk: -3 };
    if (has.leg && t !== 'L') SR.bread += 2;
    if (rem[0] > 0) single(0, 7, SR, 2);
    if (rem[9] > 0) {                                    // الخضار: الغداء/العشاء صنف مطبوخ + سلطة إن كانت الحصص ≥2
      var V = rem[9];
      if (V >= 2 && t === 'L' && !st.compact) { var a1 = Math.ceil(V / 2), cv = pool([9]), fc1 = pick(cv.filter(function (f) { return E.fmeta(f).prep >= 1; }), function (f) { return base(f, 8); }), fc2 = pick(cv.filter(function (f) { return E.fmeta(f).prep === 0 && f !== fc1; }), function (f) { return base(f, 9) + (/سلطة/.test(f.n) ? 1.5 : 0); });
        if (fc1 && fc2) { V -= put(fc1, Math.min(a1, cap(fc1, a1))); V -= put(fc2, Math.min(V, cap(fc2, V))); if (V >= 0.5) left[9] += Math.round(V * 2) / 2; } else single(9, 8, {}, 2); }
      else single(9, 8, { veg: 0 }, st.compact ? 1 : 2);
    }
    if (rem[10] > 0) single(10, 10, { fruit: 2, juice: -6 }, 2);
    if (rem[12] > 0) single(12, 11, {}, 1);
    // ---------- الدهون بعد التعويض
    var Fx = rem[11] + (fatAdj + (st.fatDebt || 0)) / 5, Ft = Math.max(0, Math.round(Fx * 2) / 2); st.fatDebt = (Fx - Ft) * 5;      // ما لم يُعوَّض من الدهون (أو كسر التقريب) يُرحَّل للوجبة التالية في اليوم نفسه
    if (Ft > 0) { rem[11] = Ft; single(11, 12, t === 'L' ? { oil: 4, tahini: 2, olive: 1, nuts: -1, spread: -3, avo: 0 } : t === 'S' ? { nuts: 4, olive: -3, oil: -8, spread: -5, tahini: -2, avo: -2 } : { olive: 2.5, oil: 2, tahini: 1.5, nuts: 1, avo: 0.5, spread: -2 }, 2); }
    return left;
  };
  // ================================================ مدقّق جودة الوجبة (0.38): قواعد صارمة تُعاد الوجبة عند مخالفتها، ونقاط للخطة
  var COUNTU = /^(بيضة|بياضة|رغيف|حبة|شريحة|قطعة|موزة|سمكة|أصبع|عرنوس|حلقة|لوح|صباع)/;
  E.slotIssues = function (slot, D, client) {
    var by = E.byName(D), out = [], L = slot.lines.filter(function (l) { return !l.missing; }), roles = {}, add = function (h, code, msg) { out.push({ h: h, code: code, msg: msg }); };
    var prot = [], starch = 0, rs = {};
    L.forEach(function (l) {
      var f = by[l.name]; if (!f) return; var m = E.fmeta(f), q = E.qtyNum(f.upe * l.e, f.us, m.st); roles[m.r] = (roles[m.r] || 0) + 1;
      if (E.PROT[m.r]) prot.push(l.name); if (l.g === 0) { starch++; rs[m.r] = (rs[m.r] || 0) + 1; }
      if (q > m.mx * 1.5 + 1e-9 && !l.manual) add(1, 'MAX', 'كمية أكبر من المعقول لوجبة: ' + l.text);
      if (COUNTU.test(f.us) && m.st >= 1 && Math.abs(q - Math.round(q)) > 1e-9) add(1, 'FRAC', 'كمية كسرية لصنف يُعدّ: ' + l.text);
      if (m.x && !(client && client.exotic) && !(client && (client.love || []).indexOf(f.n) >= 0)) add(0, 'EXOTIC', 'صنف غير شائع: ' + f.n);
      if (m.r === 'juice') add(0, 'JUICE', 'عصير بدل الفاكهة الكاملة: ' + f.n);
    });
    var lab = L.filter(function (l) { return l.g >= 6 && l.g <= 8 && /لبنة/.test(l.name); }).length;      // اللبنة (من الألبان) تُعدّ جبناً هنا
    if ((roles.cheese || 0) + lab > 1) add(1, 'CHEESE2', 'نوعا جبن في الوجبة نفسها');
    if (prot.length > 2) add(1, 'PROT3', 'أكثر من مصدري بروتين حيواني: ' + prot.join(' + '));
    if (slot.type === 'L' && (roles.meat || 0) + (roles.fish || 0) + (roles.proc || 0) > 1) add(1, 'LUNCH2', 'الغداء بأكثر من صنف لحم');
    if (starch > 2 || Object.keys(rs).some(function (k) { return rs[k] > 1; })) add(1, 'STARCH2', 'نوعان من النشويات من الصنف نفسه أو أكثر من نوعين');
    var lim = E.maxItems(client, slot.type);      // 3 وجبات بلا سناك: الوجبة الرئيسية تتسع لصنف إضافي
    if (L.length > lim) add(1, 'LONG', (slot.type === 'S' ? 'سناك' : 'وجبة') + ' طويلة (' + L.length + ' أصناف)');
    if (slot.lines.some(function (l) { return l.missing; })) add(1, 'MISSING', 'سطر بلا صنف مناسب');
    if ((slot.type === 'L' || slot.type === 'D') && !L.some(function (l) { return l.g === 9; })) add(0, 'NOVEG', 'بلا خضار');
    return out;
  };
  E.planQuality = function (plan, D) {                  // نقاط 0-100: كل مخالفة صارمة −6 وكل ملاحظة −1 (لكل أسبوع)، مع تنوّع البروتين
    var hard = 0, soft = 0, items = [], cnt = {};
    plan.days.forEach(function (d, di) { d.slots.forEach(function (s) { E.slotIssues(s, D, plan.client).forEach(function (x) { if (x.h) hard++; else soft++; items.push({ day: di, si: s.si, slot: s.name, h: x.h, code: x.code, msg: x.msg }); }); s.lines.forEach(function (l) { var f = E.byName(D)[l.name]; if (f && E.PROT[E.fmeta(f).r] && !l.missing) cnt[l.name] = (cnt[l.name] || 0) + 1; }); }); });
    Object.keys(cnt).forEach(function (n) { if (cnt[n] > 5) { soft++; items.push({ day: -1, si: -1, slot: '', h: 0, code: 'REPEAT', msg: n + ' يتكرر ' + cnt[n] + ' مرات في الأسبوع' }); } });
    return { score: Math.max(0, Math.round(100 - 6 * hard - 1 * soft)), hard: hard, soft: soft, items: items };
  };
  E.relieve = function (st, slots) {                    // وجبة ما زالت طويلة (غالباً آخر وجبة): تُنقل الفاكهة/الألبان/السكريات منها لوجبة أخرى في اليوم (دمجاً مع صنف المجموعة نفسها إن وُجد)
    var mx = function (o) { return E.maxItems(st.client, o.type); }, n = function (o) { return o.lines.filter(function (l) { return !l.missing; }).length; };
    slots.forEach(function (o) {
      (st.client.v2 ? [10, 7, 6, 8, 12, 11] : [10, 7, 6, 8, 12]).forEach(function (g) {
        if (n(o) <= mx(o)) return; var li = -1; o.lines.forEach(function (l, i) { if (li < 0 && l.g === g && !l.missing && !l.bank) li = i; }); if (li < 0) return; var l = o.lines[li], f = st.cx.byName[l.name]; if (!f) return;
        var dst = null, mrg = null; slots.forEach(function (q) { if (q === o || dst) return; var same = q.lines.filter(function (x) { return x.g === g && x.name === l.name && !x.missing; })[0]; if (same) { dst = q; mrg = same; } });
        if (!dst) slots.forEach(function (q) { if (q === o || dst) return; if (n(q) < mx(q) && !(q.type === 'L' && g === 12)) dst = q; });
        if (!dst) return; o.lines.splice(li, 1);
        if (mrg) { mrg.e += l.e; mrg.text = E.lineText(f, mrg.e, st.client.alias); } else { dst.lines.push(l); dst.lines.sort(function (p, q) { return FOOD_CAT[p.g] - FOOD_CAT[q.g] || p.g - q.g; }); }
      });
    });
  };
  E.syncCounts = function (dy) {                        // اليوم التلقائي: «المطلوب» المعروض = ما رُكِّب فعلاً (قد ينتقل اللحم بين درجات الدهون مع تعويض الدهون)؛ counts/target تبقى ناتج المحرك
    var g = new Array(13).fill(0); dy.slots.forEach(function (s) { var a = new Array(13).fill(0); s.lines.forEach(function (l) { a[l.g] += l.e; }); s.req = a; a.forEach(function (v, i) { g[i] += v; }); });
    (dy.short || []).forEach(function (x) { g[x[0]] += x[1]; }); dy.req = g.map(function (v) { return Math.round(v * 2) / 2; }); return dy;
  };
  E.buildDay = function (st, d, al) {                   // يبني يوماً؛ إن خالفت وجبةٌ قاعدةً صارمة يُعاد بناء اليوم بتنويع مختلف (ثم بلا بنك لتلك الوجبة) ويُختار الأفضل
    var snap = function () { return { u: Object.assign({}, st.useCount), m: Object.assign({}, st.mealCount), t: Object.assign({}, st.typeUse || {}), t2: JSON.stringify(st.t2 || {}), eg: JSON.stringify(st.eggDay || {}) }; }, rest = function (x) { st.eggDay = JSON.parse(x.eg); st.useCount = Object.assign({}, x.u); st.mealCount = Object.assign({}, x.m); st.typeUse = Object.assign({}, x.t); st.t2 = JSON.parse(x.t2); };
    var s0 = snap(), best = null, nb = {};
    for (var att = 0; att < 4; att++) {
      rest(s0); st.salt = att; st.noBankSi = att >= 2 ? nb : null; st._dayKey = -1; st.lastSi = -1; al.slots.forEach(function (sl, si) { if (sl.active && sum(al.perSlot[si])) st.lastSi = si; });
      var used = {}, slots = [], surplus = new Array(13).fill(0);
      al.slots.forEach(function (sl, si) { if (!sl.active || !sum(al.perSlot[si])) return; var o = E.planSlot(st, d, si, sl, al.perSlot[si].slice(), used, surplus); o._si = si; slots.push(o); });
      E.settleFat(st, slots); E.relieve(st, slots);
      var bad = 0; slots.forEach(function (o) { var h = E.slotIssues(o, st.D, st.client).filter(function (x) { return x.h; }).length; if (h) { bad += h; nb[o._si] = 1; } });
      if (!best || bad < best.bad) best = { bad: bad, slots: slots, u: snap() };
      if (!bad) break;
    }
    rest(best.u); st.salt = 0; st.noBankSi = null; st.lastSi = null; best.slots.forEach(function (o) { delete o._si; }); return best.slots;
  };
  E.settleFat = function (st, slots) {                   // ما بقي من تعويض الدهون في نهاية اليوم يُسوّى على سطر دهون موجود (±½ حصة)
    var debt = st.fatDebt || 0; st.fatDebt = 0; if (Math.abs(debt) < 2.5) return;
    for (var k = slots.length - 1; k >= 0 && Math.abs(debt) >= 2.5; k--) slots[k].lines.forEach(function (l) {
      if (Math.abs(debt) < 2.5 || l.g !== 11 || l.missing) return; var f = st.cx.byName[l.name]; if (!f) return;
      var de = Math.round(debt / 5 * 2) / 2, ne = Math.max(0.5, l.e + de); if (ne * f.upe > E.fmeta(f).mx * 1.25) ne = Math.max(l.e, Math.floor(E.fmeta(f).mx * 1.25 / f.upe * 2) / 2);
      debt -= (ne - l.e) * 5; l.e = ne; l.text = E.lineText(f, ne, st.client.alias);
    });
  };
  E.planSlot = function (st, d, si, sl, tg, used, surplus) {
    var cx = st.cx, D = st.D, client = st.client, T = st.T, tol = D.settings.tol;
        var cover = new Array(13).fill(0), lines = [], mealName = '', tIdx = { B: 0, L: 1, D: 2, S: 3 }[sl.type];
        // --- وجبة بنك مناسبة (تطابق على مستوى المجموعات)
        var bestB = null;
        if (!(client.noBank && client.noBank[sl.type]) && !st.noBank && !(st.noBankSi && st.noBankSi[si]) && sum(tg) > 0) st.bank.forEach(function (x) {
          if (!x.b.m[tIdx] || (st.mealCount[x.b.n] || 0) >= x.b.max) return;
          var cov = 0, over = 0, under = 0; for (var g = 0; g < 13; g++) { cov += Math.min(x.prof[g], tg[g]); over += Math.max(0, x.prof[g] - tg[g]); under += Math.max(0, tg[g] - x.prof[g]); }
          if (cov < 2 || over > (st.exact ? 1e-9 : 1)) return;
          var sc = 3 * cov - 7 * over - 0.5 * under + ((client.favMeals || []).includes(x.b.n) ? 3 : 0) - 1.2 * (st.mealCount[x.b.n] || 0) + 1.5 * ((hash(x.b.n) ^ Math.imul(d * 7 + si + (st.salt || 0) * 31, 2654435761)) >>> 0) % 1000 / 1000;
          var extraG = 0; for (var g2 = 0; g2 < 13; g2++) if (tg[g2] - x.prof[g2] >= 0.5 && !x.prof[g2]) extraG++; var nItems = x.ings.length + extraG; if (nItems > (sl.type === 'S' ? 3 : 5)) sc -= 2.5 * (nItems - (sl.type === 'S' ? 3 : 5));      // وجبة تحتاج أصنافاً كثيرة لتكتمل تُخفَّض
          var meats = {}, nMeat = 0, protN = 0, bdN = 0, proc = false, allS = true, anyMain = false;
          x.ings.forEach(function (ig) { var gg = ig.f.g; if (gg >= 2 && gg <= 5 && !meats[ig.f.n]) { meats[ig.f.n] = 1; nMeat++; } if (gg >= 2 && gg <= 8) { protN += ig.e; if (R_BD.test(ig.f.n)) bdN += ig.e; } if (R_PROC.test(ig.f.n)) proc = true; if (gg !== 10 && gg !== 11 && gg !== 12) allS = false; if (gg <= 5) anyMain = true; });
          var czc = client.cuisine || '', bdg = +client.budget || 2, lf = client.life || 'home', blk = false;
          x.ings.forEach(function (ig) { var m = E.fmeta(ig.f); if (m.x && !client.exotic && !cx.love[ig.f.n]) blk = true; if (bdg === 1 && m.cost >= 3) blk = true; if ((lf === 'travel' || lf === 'quick') && sl.type !== 'L' && m.prep >= 2) blk = true; });
          if (blk || (!st.sweets && x.prof[12] > 0)) return;                                                     // السكري/مقاومة الإنسولين: لا وجبة بنك فيها سكريات                                                                                          // المطبخ/الميزانية/نمط الحياة/الأصناف غير الشائعة تنطبق على وجبات البنك أيضاً
          if (czc) sc += x.b.cz === czc ? 2 : (x.b.cz || 'both') === 'both' ? 0 : -4;
          if (sl.type === 'L' && (nMeat > 1 || proc)) return;                                                   // الغداء: صنف لحم واحد وغير مصنّع
          if (client.v2) {                                                                                       // v2: وجبة البنك تحترم التعارض الصلب وجدول بروتين الغداء الأسبوعي
            if (x.ings.some(function (ig) { return !E.t2ok(st, cx, ig.f.n, d, used); })) return;
            if (x.ings.reduce(function (a, ig) { return a + (E.EGGS.indexOf(ig.f.n) >= 0 ? ig.e * ig.f.upe : 0); }, 0) > (st.eggMax || 1e9) - ((st.eggDay || {})[d] || 0) + 1e-9) return;
            if (hardN(x.ings.map(function (ig) { return { name: ig.f.n }; }), D) > 0) return;
            if (cx.rules.concat([{ kws: E.EGGS, max_per_day: E.EGG_DAY }]).some(function (r) { return r.max_per_day && x.ings.reduce(function (a, ig) { return a + (mt(r, ig.f.n) ? ig.e * (ig.f.upe || 1) : 0); }, 0) > r.max_per_day + 1e-9; })) return;      // وجبة جاهزة تتجاوز الحدّ اليومي (بيض…) لا تدخل
            if (sl.type === 'L' && st.sched && st.sched[d]) { var cls = null; x.ings.forEach(function (ig) { var k0 = E.protClass(ig.f); if (FLESH[k0]) cls = k0 === 'shell' ? 'fish' : k0; }); if (cls && cls !== st.sched[d]) return; }
          }
          if (sl.type === 'B' || sl.type === 'D') { var bds = protN ? bdN / protN : 1; sc += E.PREF.bdBank * bds - E.PREF.bdBank * 0.6 * (1 - bds); if (proc) sc -= 6; }                // فطور/عشاء: وجبات بيض وأجبان وألبان أولاً
          if (sl.type === 'S') { if (allS) sc += 2.5; if (anyMain) sc -= 2; }
          x.ings.forEach(function (ig) { if (cx.love[ig.f.n]) sc += 0.4; if (used[ig.f.n]) sc -= 2; sc += E.panS(cx, ig.f, sl.type); });
          if (!bestB || sc > bestB.sc) bestB = { x: x, sc: sc };
        });
        if (bestB) {
          var x = bestB.x; mealName = x.b.n; st.mealCount[x.b.n] = (st.mealCount[x.b.n] || 0) + 1;
          x.ings.forEach(function (ig) { lines.push({ g: ig.f.g, name: ig.f.n, e: ig.e, text: E.lineText(ig.f, ig.e, client.alias), tier: cx.tierOf(ig.f.n), bank: true }); if (client.v2) E.t2mark(st, cx, ig.f.n, d); if (E.EGGS.indexOf(ig.f.n) >= 0) { var ed2 = st.eggDay || (st.eggDay = {}); ed2[d] = (ed2[d] || 0) + ig.e * ig.f.upe; } used[ig.f.n] = (used[ig.f.n] || 0) + 1; st.useCount[ig.f.n] = (st.useCount[ig.f.n] || 0) + 1; cover[ig.f.g] += ig.e; });
          for (var gg = 0; gg < 13; gg++) if (cover[gg] > tg[gg]) surplus[gg] += cover[gg] - tg[gg];      // فائض الوجبة يُخصم من الوجبات اللاحقة في اليوم نفسه
        }
        // --- تكميل الباقي: تركيب الوجبة بالأدوار (E.compose) ثم المسار القديم لأي مجموعة لم يجد لها صنفاً
        var remA = new Array(13).fill(0);
        for (var g = 0; g < 13; g++) { var rem = Math.max(0, tg[g] - cover[g]); if (rem > 0 && surplus[g] > 0) { var tk = Math.min(surplus[g], rem); rem -= tk; surplus[g] -= tk; } remA[g] = Math.round(rem * 2) / 2; }
        var fillOld = function (g, rem) {
          if (sl.type === 'L' && g >= 2 && g <= 5) { var ex = lines.filter(function (l) { return l.g === g && !l.missing && !l.sub; })[0]; if (ex) { var fx = D.foods.filter(function (f) { return f.n === ex.name; })[0]; ex.e += rem; if (fx) ex.text = E.lineText(fx, ex.e, client.alias); return; } }          // الغداء: صنف لحم واحد
          var cands = D.foods.filter(function (f) { return f.g === g && f.m[tIdx] && cx.ok(f) && !cx.avoid[f.n] && (st.useCount[f.n] || 0) < 12; });
          if (!cands.length) cands = D.foods.filter(function (f) { return f.g === g && cx.ok(f) && !cx.avoid[f.n]; });          // احتياطي: تجاهل ملاءمة نوع الوجبة
          if (client.v2) { var ex2 = lines.filter(function (l) { return l.g === g && !l.missing; })[0], cc = cands.filter(function (f) { return E.canAdd(lines, f, D); }); if (ex2 && !cc.length) { var fx2 = cx.byName[ex2.name]; ex2.e += rem; if (fx2) ex2.text = E.lineText(fx2, ex2.e, client.alias); return; } if (cc.length) cands = cc; }      // v2: لا صنف يخلق تعارضاً صلباً؛ وإلا يُحمَّل على صنف المجموعة القائم
          cands.forEach(function (f) {
            var pref = 0; if (g >= 2 && g <= 8) { if (sl.type === 'B' || sl.type === 'D') { if (R_BD.test(f.n)) pref = 8; else if (g <= 5 && R_MEAT.test(f.n)) pref = -4; if (R_PROC.test(f.n)) pref -= 6; } else if (sl.type === 'L' && g <= 5 && R_PROC.test(f.n)) pref = -12; }
            f._s = pref + (cx.love[f.n] ? 4 : 0) + E.panS(cx, f, sl.type) - 0.0005 * f.o - 3 * (used[f.n] || 0) - 0.35 * (st.useCount[f.n] || 0) + 1.5 * ((hash(f.n) ^ Math.imul(d * 7 + si * 3 + g, 2654435761)) >>> 0) % 1000 / 1000;
          });
          cands.sort(function (p, q) { return q._s - p._s; });
          if (!cands.length) {
            var usedSub = false, okf0 = function (f, gg) { return f.g === gg && f.m[tIdx] && cx.ok(f) && !cx.avoid[f.n]; }, okf = function (f, gg) { return okf0(f, gg) && (!client.v2 || E.canAdd(lines, f, D) || !D.foods.some(function (h) { return okf0(h, gg) && E.canAdd(lines, h, D); })); }, fresh = function (p, q) { return client.v2 ? (used[p.n] ? 1 : 0) - (used[q.n] ? 1 : 0) + 0.15 * ((st.useCount[p.n] || 0) - (st.useCount[q.n] || 0)) : 0; };      // v2: البديل غير المستعمل اليوم أولاً، والأقل تكراراً في الأسبوع
            (E.SUB[g] || []).forEach(function (gg) { if (usedSub) return; var cs = D.foods.filter(function (f) { return okf(f, gg); }); if (cs.length) { cs.sort(function (p, q) { return fresh(p, q) || (cx.love[q.n] ? 4 : 0) - (cx.love[p.n] ? 4 : 0) || p.o - q.o; }); var f0 = cs[0]; lines.push({ g: gg, name: f0.n, e: rem, text: E.lineText(f0, rem, client.alias), tier: cx.tierOf(f0.n), bank: false, sub: true }); used[f0.n] = (used[f0.n] || 0) + 1; st.useCount[f0.n] = (st.useCount[f0.n] || 0) + 1; usedSub = true; } });
            if (!usedSub && E.SPLIT[g]) { var okAll = true, ls = []; E.SPLIT[g].forEach(function (gg) { var cs = D.foods.filter(function (f) { return okf(f, gg); }).sort(function (p, q) { return fresh(p, q) || p.o - q.o; }); if (cs.length) ls.push({ g: gg, name: cs[0].n, e: rem, text: E.lineText(cs[0], rem, client.alias), tier: cx.tierOf(cs[0].n), bank: false, sub: true }); else okAll = false; }); if (okAll) { ls.forEach(function (l) { lines.push(l); used[l.name] = (used[l.name] || 0) + 1; st.useCount[l.name] = (st.useCount[l.name] || 0) + 1; }); usedSub = true; } }
            if (!usedSub) lines.push({ g: g, name: '—', e: rem, text: 'لا يوجد صنف مناسب (راجع الاستبعادات)', tier: 0, missing: true });
            return;
          }
          var parts = rem >= 4 && cands.length > 1 && !(g >= 2 && g <= 5) ? [Math.ceil(rem / 2), Math.floor(rem / 2)] : [rem];    // اللحم صنف واحد دائماً parts = parts.filter(function (x) { return x > 0; });
          parts.forEach(function (e, pi) { var f = cands[pi]; lines.push({ g: g, name: f.n, e: e, text: E.lineText(f, e, client.alias), tier: cx.tierOf(f.n), bank: false }); used[f.n] = (used[f.n] || 0) + 1; st.useCount[f.n] = (st.useCount[f.n] || 0) + 1; });
        };
        var left = st.exact || st.keepGroups ? remA : E.compose(st, d, si, sl, remA, lines, used);      // أعداد حصص صريحة من الأخصائي (يدوي/توزيع يوم) تُحترم حرفياً
        for (g = 0; g < 13; g++) if (left[g] > 0) fillOld(g, left[g]);
        lines.sort(function (p, q) { return FOOD_CAT[p.g] - FOOD_CAT[q.g] || p.g - q.g; });
    return { si: sl.i, name: sl.name, type: sl.type, pct: sl.pct, kcal: Math.round(T.kcal * sl.pct), target: tg, meal: mealName, lines: lines, time: D.times ? D.times[sl.i] : '' };
  };
  // 1.43ج (بلاغ المالك: «عند التوزيع لا تكون النسب متطابقة»): بعد الحل، ما بقي من الهدف خارج التفاوت يُكمَّل بحصص من المجموعة المناسبة
  // (البروتين ثم الكارب ثم الدهون)، مع احترام حدود النظام: لا نشويات حيث حدّها صفر (الكيتو)، وبروتين نباتي حين تكون اللحوم صفراً (النباتي الصرف)
  E.fillGap = function (sol, T, D, cap) {
    if (!sol || !sol.counts || !T) return sol; var cn = sol.counts.slice(), X = D.EX, tol = D.settings.tol || [10, 5, 5], v = function () { return E.countsVals(cn, D); }, n = 0;
    var plant = cap && cap[2] === 0 && cap[3] === 0 || (cn[2] + cn[3] === 0 && cn[1] > 0);
    var pg = plant ? (cap && cap[1] === 0 ? 4 : 1) : 3, cg = cap && cap[0] === 0 ? -1 : 0;
    var room = function (g) { return !cap || cn[g] < Math.ceil(cap[g] * 1.3); };      // حد واقعي: 30% فوق سقوف الوجبات (لا كميات غير معقولة في الوجبة)
    while (n++ < 30 && T.pro - v().p > tol[1]) { var g0 = plant ? (T.cho - v().c > X[1][0] / 2 && !(cap && cap[1] === 0) ? 1 : 4) : pg; if (!room(g0)) break; cn[g0]++; }
    while (cg >= 0 && n++ < 60 && room(cg) && T.cho - v().c > Math.max(tol[0], X[cg][0] / 2)) cn[cg]++;
    var trimP = function () { [3, 2, 4, 5].forEach(function (g) { while (n++ < 140 && cn[g] > 0 && v().p - T.pro > Math.max(tol[1], X[g][1] / 2) && !(plant && g >= 2 && g <= 5 && g !== 4)) cn[g]--; }); };
    trimP();
    while (n++ < 170 && cn[0] > 0 && v().c - T.cho > Math.max(tol[0], X[0][0] / 2)) cn[0]--;
    while (n++ < 200 && T.fat - v().f > Math.max(tol[2], X[11][2] / 2) && cn[11] < 40 && room(11)) cn[11]++;
    while (n++ < 230 && cn[11] > 0 && v().f - T.fat > Math.max(tol[2], X[11][2] / 2)) cn[11]--;
    var a = v(); return Object.assign({}, sol, { counts: cn, err: [a.c - T.cho, a.p - T.pro, a.f - T.fat], kcal: a.k, filled: true });
  };
  E.baseSuggestion = function (client, D) {
    var st = E.state(client, D, {}), sc = E.capScale(st.T.kcal, st.T), cap = E.capTotals(0, st.meals, D, sc); if (client.diet && E.dietCaps) cap = E.dietCaps(client.diet, cap);      // 1.43: حدود مجموعات النظام وتشكيله
    var sol = E.solveDay(st.T, { cap: cap, sweets: Math.min(st.sweets, cap[12]), share: E.PREF.share, base: client.diet && E.dietBase ? E.dietBase(client.diet) : undefined }, D);
    if (client.diet && E.dietAll) sol = E.dietAll(client.diet, sol, client) || sol;
    return E.fillGap(sol, st.T, D, cap);
  };
  // 1.75 (ر1أ، قرار المالك): «جداول حصص بديلة» — 3–5 جداول لنفس الهدف، كلها داخل حدود الفحص (E.CHECK: السعرات ±5%، الماكروز ±10%).
  // إضافة فقط: لا تغيّر baseSuggestion ولا planWeek. بحث محلي بأعداد صحيحة حول الاقتراح الحالي مع قيود الحساسية والنباتي والسكري.
  E.altSuggestions = function (client, D) {
    var T = E.targets(client, D), base = E.baseSuggestion(client, D).counts.slice(), al = client.allergens || [], cond = client.conditions || [];
    var diab = cond.some(function (c) { return /سكري|الإنسولين/.test(c); });      // استبعاد الأصناف (حساسية، نباتي…) يطبّقه المحرك عند الملء؛ هنا نحافظ على نطاق الاقتراح الحالي
    var MIN = [2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 1, 0].map(function (x, g) { return Math.min(x, base[g]); }), MAX = [14, 4, 10, 10, 8, 3, 4, 4, 3, 8, 6, 10, 2].map(function (x, g) { return Math.max(x, base[g]); });
    var ach = function (cn) { var a = [0, 0, 0]; for (var g = 0; g < 13; g++) for (var k = 0; k < 3; k++) a[k] += cn[g] * D.EX[g][k]; return a; };
    var kc = function (a) { return a[0] * 4 + a[1] * 4 + a[2] * 9; };
    var fixed0 = function (g) { return diab && g === 12 && !base[12]; };
    var within = function (cn) { var a = ach(cn), r = E.checkVals({ k: kc(a), c: a[0], p: a[1], f: a[2] }, { k: T.kcal, c: T.cho, p: T.pro, f: T.fat }); return r.st === 'ok' ? r : null; };
    var solve = function (start, tg, lim, keep) {      // tg: أهداف معدّلة [c,p,f]؛ lim(g, cn): قيد إضافي؛ keep: قرب من البداية
      var cn = start.map(function (x, g) { return fixed0(g) ? 0 : Math.max(MIN[g], Math.min(MAX[g], Math.round(x))); });
      var cost = function (v) { var a = ach(v), e = 0; for (var k = 0; k < 3; k++) e += Math.pow((a[k] - tg[k]) / Math.max(1, tg[k]), 2) * 100; var kk = kc(a); e += Math.pow((kk - T.kcal) / T.kcal, 2) * 300; for (var g = 0; g < 13; g++) { e += keep * Math.abs(v[g] - start[g]); if ((g === 5 || g === 8 || g === 12) && v[g] > base[g]) e += 0.4 * (v[g] - base[g]); if (lim && lim(g, v)) e += 1000; } return e; };      // لا تعويض بلحوم أو حليب عالي الدهون أو سكريات فوق الاقتراح
      var best = cost(cn);
      for (var it = 0; it < 400; it++) {
        var bm = null, bc = best;
        for (var g = 0; g < 13; g++) { if (fixed0(g)) continue;
          [-1, 1].forEach(function (d) { var v = cn.slice(); v[g] += d; if (v[g] < MIN[g] || v[g] > MAX[g]) return; var c0 = cost(v); if (c0 < bc - 1e-9) { bc = c0; bm = v; } });
          for (var h = 0; h < 13; h++) { if (h === g || fixed0(h)) continue; var v2 = cn.slice(); v2[g] += 1; v2[h] -= 1; if (v2[g] > MAX[g] || v2[h] < MIN[h]) continue; var c2 = cost(v2); if (c2 < bc - 1e-9) { bc = c2; bm = v2; } } }
        if (!bm) break; cn = bm; best = bc;
      }
      return cn;
    };
    var P = [
      ['bal', 'متوازن', 'الاقتراح الحالي كما هو', function () { return base.slice(); }],
      ['cho', 'كارب أكثر، دهون أقل', 'نشويات أو فاكهة أكثر، وزيت أقل', function () { return solve(base, [T.cho * 1.07, T.pro, T.fat * 0.9], null, 0.02); }],
      ['pro', 'بروتين أعلى', 'للشبع ولمن يتمرن', function () { var s0 = base.slice(); s0[3] += 1; return solve(s0, [T.cho * 0.94, T.pro * 1.09, T.fat], null, 0.02); }],
      ['nomilk', 'ألبان أقل / بلا ألبان', 'لمن لا يحب الألبان أو لا يتحمّلها', function () { var s0 = base.slice(); s0[6] = s0[7] = s0[8] = 0; return solve(s0, [T.cho, T.pro, T.fat], function (g, v) { return g >= 6 && g <= 8 && v[g] > 0; }, 0.02); }],
      ['veg', 'خضار وفاكهة أكثر', 'حجم أكبر وألياف أكثر بالسعرات نفسها', function () { var s0 = base.slice(); s0[9] = Math.min(MAX[9], s0[9] + 2); s0[10] = Math.min(MAX[10], s0[10] + 1); return solve(s0, [T.cho, T.pro, T.fat], function (g, v) { return (g === 9 && v[9] < s0[9]) || (g === 10 && v[10] < s0[10]); }, 0.05); }]];
    var out = [], seen = {};
    P.forEach(function (p) { var cn = p[3](), key = cn.join(','); if (seen[key]) return; var r = within(cn); if (!r && p[0] !== 'bal') return; seen[key] = 1; var a = ach(cn); out.push({ id: p[0], label: p[1], desc: p[2], counts: cn, ach: a, kcal: Math.round(kc(a)), ok: !!r }); });
    return out;
  };
  E.planWeek = function (client, D, opt) {
    opt = opt || {}; var st = E.state(client, D, opt), T = st.T, meals = st.meals, days = [], manual = client.baseCounts && client.baseCounts.length === 13 && client.baseCounts.some(function (x) { return +x > 0; });
    for (var d = 0; d < 7; d++) {
      var sc = E.capScale(T.kcal, T), cap = E.capTotals(d, meals, D, sc), sol; if (client.diet && E.dietCaps) cap = E.dietCaps(client.diet, cap);
      var mk = function (cn) { var ach = [0, 0, 0]; for (var g = 0; g < 13; g++) for (var k = 0; k < 3; k++) ach[k] += cn[g] * D.EX[g][k]; return { counts: cn, err: [ach[0] - T.cho, ach[1] - T.pro, ach[2] - T.fat], ok: null, score: 0, kcal: ach[0] * 4 + ach[1] * 4 + ach[2] * 9, manual: true }; },
        dco = client.dayCounts && client.dayCounts[d] && client.dayCounts[d].length === 13 && client.dayCounts[d].some(function (x) { return +x > 0; }) ? client.dayCounts[d].map(Number) : null;      // توزيع خاص بهذا اليوم (يتقدّم على الأساسي)
      if (dco) { sol = mk(dco); sol.day = true; } else if (manual) sol = mk(client.baseCounts.map(Number));
      if (!dco && !manual && client.v2) st.sweets = st.sweets0 && E.SWEET_DAYS.indexOf(d) >= 0 ? 1 : 0;      // م5 (قرار المالك): الحلويات 3 أيام أسبوعياً، وصفر للسكري ودهون الكبد
      if (!dco && !manual) sol = E.solveDay(T, { cap: cap, sweets: st.sweets, share: E.PREF.share, base: client.diet && E.dietBase ? E.dietBase(client.diet) : undefined }, D);
      if (!dco && !manual && client.diet && E.dietAll) sol = E.dietAll(client.diet, sol, client) || sol;
      if (!dco && !manual && client.diet && E.dietShape) sol = E.dietShape(client.diet, d, sol, D) || sol;
      st.keepGroups = !!(dco || manual); var al = E.allocateDay(sol.counts, d, meals, D, sc, client.v2); if (client.v2 && !st.keepGroups && st.sched && st.sched[d] === 'leg') E.legDay(al, st); if (client.v2 && !st.keepGroups && st.cx.diab) E.spreadFruit(al, (D.limits && D.limits.diabFruitMax) || 1); var slots = E.buildDay(st, d, al), dy = { day: d, name: D.days[d], solver: sol, counts: sol.counts, short: al.short, slots: slots };
      if (!st.keepGroups) E.syncCounts(dy); st.keepGroups = false;
      days.push(E.dayStats(dy, T, D));
    }
    var base = E.baseSuggestion(client, D);
    var plan = { client: client, targets: T, days: days, meals: meals, version: 1, generated: new Date().toISOString(), base: { counts: manual ? client.baseCounts.map(Number) : base.counts, manual: !!manual, auto: base.counts }, phr: opt.phrases || E.pickPhrases(D.phrases || [], D.tips || [], 9, opt.seed) };
    if (client.v2) { plan.fit = E.fitPass(plan, D); days.forEach(function (dy) { E.dayStats(dy, T, D); }); }      // 1.20: تمريرة الضبط تغيّر الأسطر، فتُعاد المجاميع لتطابق ما في الخطة فعلاً
    plan.quality = E.planQuality(plan, D); return plan;
  };
  E.regenSlot = function (plan, d, k, new11, D) {        // يغيّر المجموعات التي تغيّر عددها فقط؛ بقية الأصناف تبقى كما هي حرفياً (بما فيها التسميات والتقسيم)
    return E.regenSlotG(plan, d, k, E.adjustCols(E.actualGroups(plan.days[d].slots[k]), new11), D);
  };
  E.regenSlotG = function (plan, d, k, tg, D) {        // نفس المنطق لكن بأعداد المجموعات الثلاث عشرة صريحةً (يستعمله المساعد dt/hamed لتحديد حليب كامل الدسم مثلاً)
    var day = plan.days[d], slot = day.slots[k], st = E.state(plan.client, D, {}), used = {}; st.exact = true; st.noBank = true;
    plan.days.forEach(function (dy, di) { dy.slots.forEach(function (s2, kk) { if (dy === day && kk === k) return; if (s2.meal) st.mealCount[s2.meal] = (st.mealCount[s2.meal] || 0) + 1; s2.lines.forEach(function (l) { if (!l.missing) { st.useCount[l.name] = (st.useCount[l.name] || 0) + 1; if (dy === day) used[l.name] = (used[l.name] || 0) + 1; } }); }); });
    var cur = E.actualGroups(slot), changed = function (g) { return Math.abs(tg[g] - cur[g]) > 1e-9; }, keep = slot.lines.filter(function (l) { return l.missing ? false : !changed(l.g); }), dropped = slot.lines.filter(function (l) { return l.missing || changed(l.g); }), tg2 = tg.map(function (v, g) { return changed(g) ? v : 0; });
    keep.forEach(function (l) { st.useCount[l.name] = (st.useCount[l.name] || 0) + 1; used[l.name] = (used[l.name] || 0) + 1; });
    var sl = { i: slot.si, name: slot.name, type: slot.type, pct: slot.pct, active: true }, ns = sum(tg2) > 0 ? E.planSlot(st, d, slot.si, sl, tg2, used, new Array(13).fill(0)) : { lines: [] };
    var lines = keep.concat(ns.lines); lines.sort(function (p, q) { return FOOD_CAT[p.g] - FOOD_CAT[q.g] || p.g - q.g; });
    var bankLost = dropped.some(function (l) { return l.bank; });
    var out = { si: slot.si, name: slot.name, type: slot.type, pct: slot.pct, kcal: slot.kcal, target: tg, meal: bankLost ? '' : slot.meal, lines: lines, time: slot.time, edited: true }; if (slot.mealLabel && !bankLost) out.mealLabel = slot.mealLabel;
    day.slots[k] = out; day.edited = true; E.dayStats(day, plan.targets, D); return out;
  };
  // إعادة بناء يوم واحد بأعداد حصص صريحة (13 مجموعة) دون المساس ببقية الأيام: يُستعمل لتوزيع الحصص على الأيام. يحفظ أوقات الوجبات ويُبقي أصناف الأيام الأخرى كما هي حرفياً.
  E.regenDay = function (plan, d, counts, D) {
    if (!plan || !plan.days || !plan.days[d]) throw new Error('يوم غير موجود');
    if (!Array.isArray(counts) || counts.length !== 13 || !counts.every(function (x) { return isFinite(+x) && +x >= 0 && Math.abs(+x * 2 - Math.round(+x * 2)) < 1e-9; }) || !(sum(counts.map(Number)) > 0)) throw new Error('أعداد الحصص يجب أن تكون 13 رقماً غير سالب بمضاعفات 0.5 ومجموعها أكبر من صفر');
    var cn = counts.map(Number), st = E.state(plan.client, D, {}), T = plan.targets, meals = st.meals, old = plan.days[d];
    plan.days.forEach(function (dy, di) { if (di === d) return; dy.slots.forEach(function (s2) { if (s2.meal) st.mealCount[s2.meal] = (st.mealCount[s2.meal] || 0) + 1; s2.lines.forEach(function (l) { if (!l.missing) st.useCount[l.name] = (st.useCount[l.name] || 0) + 1; }); }); });
    st.keepGroups = true; var sc = E.capScale(T.kcal, T), al = E.allocateDay(cn.slice(), d, meals, D, sc), slots = E.buildDay(st, d, al), ach = [0, 0, 0];
    for (var g = 0; g < 13; g++) for (var k = 0; k < 3; k++) ach[k] += cn[g] * D.EX[g][k];
    slots.forEach(function (sl) { var o = old.slots.filter(function (x) { return x.si === sl.si; })[0]; if (o && o.time) sl.time = o.time; });
    var sol = { counts: cn.slice(), err: [ach[0] - T.cho, ach[1] - T.pro, ach[2] - T.fat], ok: null, score: 0, kcal: ach[0] * 4 + ach[1] * 4 + ach[2] * 9, manual: true, day: true };
    var day = E.dayStats({ day: d, name: D.days[d], solver: sol, counts: cn.slice(), short: al.short, slots: slots, custom: true }, T, D); plan.days[d] = day; return day;
  };
  // الحد الأقصى لكل مجموعة في يوم (من سقوف الوجبات): ما زاد عنه لا يُوضَع ويُسجَّل نقصاً في day.short. تقدير مبكّر للواجهة؛ النتيجة الفعلية بعد regenDay.
  E.dayCaps = function (plan, d, D) { var st = E.state(plan.client, D, {}); return E.capTotals(d, st.meals, D, E.capScale(plan.targets.kcal, plan.targets)).slice(); };
  // ---- تقسيم الحصة بين مصدرين، ودمجها، وتعديل حصص سطر، والأسماء المستعارة
  E.byName = function (D) { if (!D._by) { D._by = {}; D.foods.forEach(function (f) { D._by[f.n] = f; }); } return D._by; };
  var reline = function (line, plan, D) { var f = E.byName(D)[line.name]; if (f && !line.label) line.text = E.lineText(f, line.e, plan.client.alias); };
  E.setLineE = function (plan, d, k, li, e, D) {
    var slot = plan.days[d].slots[k], line = slot.lines[li]; e = Math.round(e * 2) / 2;
    if (!(e > 0)) slot.lines.splice(li, 1); else { line.e = e; line.manual = true; reline(line, plan, D); }
    slot.edited = true; E.dayStats(plan.days[d], plan.targets, D); return slot;
  };
  E.splitLine = function (plan, d, k, li, D) {
    var slot = plan.days[d].slots[k], line = slot.lines[li]; if (!line || line.missing || line.e < 1) return null;
    var half = Math.floor(line.e) / 2, inSlot = {}; slot.lines.forEach(function (l) { inSlot[l.name] = 1; });
    var alts = E.alternatives(line, slot.type, plan, D, 12).filter(function (a) { return !inSlot[a.name]; }), f = E.byName(D)[alts.length ? alts[0].name : line.name], cx = E.ctx(plan.client, D);
    line.e = line.e - half; line.manual = true; reline(line, plan, D);
    var nl = { g: f.g, name: f.n, e: half, text: E.lineText(f, half, plan.client.alias), tier: cx.tierOf(f.n), bank: false, split: true, manual: true }; slot.lines.splice(li + 1, 0, nl);
    slot.edited = true; E.dayStats(plan.days[d], plan.targets, D); return nl;
  };
  E.canMerge = function (slot, li) { var l = slot.lines[li]; for (var i = li - 1; i >= 0; i--) if (slot.lines[i].g === l.g && !slot.lines[i].missing) return i; return -1; };
  E.mergeLine = function (plan, d, k, li, D) {
    var slot = plan.days[d].slots[k], pi = E.canMerge(slot, li); if (pi < 0) return false;
    slot.lines[pi].e += slot.lines[li].e; slot.lines[pi].manual = true; reline(slot.lines[pi], plan, D); slot.lines.splice(li, 1); slot.edited = true; E.dayStats(plan.days[d], plan.targets, D); return true;
  };
  E.applyAlias = function (plan, D) { plan.days.forEach(function (d) { d.slots.forEach(function (s) { s.lines.forEach(function (l) { if (!l.missing) reline(l, plan, D); }); }); }); };
  E.pickPhrases = function (pool, tips, n, seed) {      // n أزواج (تحفيز، نصيحة) مختلفة؛ تتغير في كل توليد ولا تتكرر داخل الخطة
    var x = (seed == null ? (Date.now() ^ Math.floor(Math.random() * 4294967296)) : seed) >>> 0, rand = function () { x = (x + 0x6D2B79F5) >>> 0; var t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var shuf = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var mot = shuf(pool.filter(function (p) { return p[0] === 'تشجيع'; }).map(function (p) { return p[1]; })), cats = ['نصيحة غذائية', 'ماء وترطيب', 'نشاط ونوم'], tp = {}, live = [], used = {}, out = [];
    cats.forEach(function (c) { tp[c] = shuf(pool.filter(function (p) { return p[0] === c; }).map(function (p) { return p[1]; })); if (tp[c].length) { live.push(c); used[c] = 0; } });
    if (!mot.length && !live.length) { var base = shuf((tips || []).filter(function (t) { return t[0] || t[1]; })); if (!base.length) base = [['', '']]; for (var q = 0; q < n; q++) out.push(base[q % base.length]); return out; }
    for (var i = 0; i < n; i++) { var m = mot.length ? mot[i % mot.length] : '', t = ''; if (live.length) { var c = live[i % live.length]; t = tp[c][used[c] % tp[c].length]; used[c]++; } out.push([m, t]); }
    return out;
  };
  E.ALT_REP = { starch: 0, milk: 7, meat: 3, veg: 9, fruit: 10, fat: 11 };
  E.altTable = function (plan, d, D, n) {                // بدائل كل فئة مستعملة في اليوم (كل بديل = حصة واحدة)
    var day = plan.days[d], g8 = E.pooled(day.got), lab = { starch: 'نشويات', milk: 'ألبان', meat: 'لحوم', veg: 'خضار', fruit: 'فاكهة', fat: 'دهون' }, idx = { starch: 0, milk: 3, meat: 2, veg: 4, fruit: 5, fat: 7 }, out = [];
    ['starch', 'milk', 'meat', 'veg', 'fruit', 'fat'].forEach(function (c) { if (g8[idx[c]] > 0 || (c === 'starch' && g8[1] > 0)) out.push([lab[c], E.alternatives({ g: E.ALT_REP[c], name: '', e: 1 }, 'L', plan, D, n || 5).map(function (a) { return { text: a.text, tier: a.tier }; })]); });
    return out;
  };

  // ================================================ إعدادات الحصص والبدائل (إضافة/حذف/تعديل أصناف القاعدة بدون تغيير ملف البيانات الأصلي)
  E.DEFAULT_COLORS = { starch: '#D9962B', legumes: '#8D6E63', meat: '#C0504D', milk: '#4A90D9', veg: '#3A9D5D', fruit: '#E8743B', fat: '#B8960C', other: '#8E5BA8' };
  E.groupKey = function (g) { for (var i = 0; i < E.POOLED.length; i++) if (E.POOLED[i][2].indexOf(g) >= 0) return E.POOLED[i][0]; return 'other'; };
  E.applyFoodSettings = function (D, baseFoods, S) {        // يبني D.foods من الأصل + تعديلات (حذف منطقي، تعديل كمية، أصناف مضافة) — تُطبَّق التعديلات والحذف على المضاف أيضاً
    S = S || {}; var over = S.over || {}, del = S.deleted || [], foods = baseFoods.map(function (f) { var c = Object.assign({}, f); c.mac = f.mac.slice(); c.m = f.m.slice(); return c; });
    (S.custom || []).forEach(function (c, i) {
      var X = D.EX[c.g]; foods.push({ n: c.n, g: c.g, us: c.us, up: c.up || c.us, upe: +c.upe, gpe: +c.gpe || 0, units: +c.upe, exv: 1, mac: [X[0], X[1], X[2], X[3]], cooked: '', m: c.m.slice(), veg: c.veg ? 1 : 0, vegan: c.vegan ? 1 : 0, on: 1, gi: null, o: 1 + i * 0.001, custom: true, rot: c.rot ? String(c.rot).slice(0, 40) : undefined });
    });
    foods.forEach(function (f) {
      var o = over[f.n]; if (o) { ['upe', 'us', 'up', 'veg', 'vegan', 'gpe'].forEach(function (k) { if (o[k] !== undefined) f[k] = o[k]; }); if (o.m) f.m = o.m.slice(); if (f.custom && o.upe !== undefined) f.units = +o.upe; if (o.rot) f.rot = String(o.rot).slice(0, 40); if (Object.keys(o).some(function (k) { return k !== 'rot'; })) f.edited = true; }
      if (del.indexOf(f.n) >= 0) { f.on = 0; f.deleted = true; }
    });
    D.foods = foods; D._by = null; return foods;
  };
  // ---- بنك الوجبات: الأصل (data.json) + تعديلات {over:{id:{on,m,n,note,time,min,max,scal,ing}}, deleted:[ids], custom:[وجبات]} — لا يغيّر الأصل ولا خطط العملاء المحفوظة؛ يؤثر على الخطط التي تُولَّد بعده فقط
  E.validateMeal = function (D, b) {
    if (!b || typeof b !== 'object') return 'وجبة غير صالحة';
    if (typeof b.n !== 'string' || !b.n.trim()) return 'اسم الوجبة مطلوب';
    if (!Array.isArray(b.m) || b.m.length !== 4 || !b.m.every(function (x) { return x === 0 || x === 1 || x === true || x === false; })) return 'أقسام الوجبة (فطور/غداء/عشاء/سناك) غير صالحة';
    if (!Array.isArray(b.ing) || !b.ing.length) return 'الوجبة بلا مكوّنات';
    var foods = {}; D.foods.forEach(function (f) { if (f.on !== 0 && !f.deleted) foods[f.n] = 1; });
    for (var k = 0; k < b.ing.length; k++) { var i = b.ing[k]; if (!i || typeof i.n !== 'string' || !foods[i.n]) return 'المكوّن «' + (i && i.n) + '» غير موجود في قاعدة الأصناف'; if (!isFinite(+i.e) || !(+i.e > 0) || +i.e > 20) return 'حصص المكوّن «' + i.n + '» غير صالحة'; }
    var bad = ['min', 'max', 'scal'].filter(function (f) { return b[f] !== undefined && (!isFinite(+b[f]) || +b[f] < 0); }); if (bad.length) return 'قيمة ' + bad[0] + ' غير صالحة';
    return null;
  };
  // 2.93: الوسم «الكتيّب» معلومة مصدر فقط ولا يعطّل وجبة. تُعزل عن التوليد التلقائي (المحرك + بنك الاستوديو) فقط الوجبات ذات الخطأ المؤكد
  // في docs/MEALS_REVIEW.md (tools/meal_review.js)، وتبقى في «بنك الوجبات» بمعرّفها؛ تعديلها من البنك (edited) أو وجبة الأخصائي (custom) يرفع العزل.
  E.bookTagged = function (b) { return /الكتيّب/.test(b.note || ''); };
  E.mealHoldIds = { M003: 'الاسم «بالعدس» والمكوّنات أرز فقط: حصة البقوليات ناقصة', M005: 'الاسم «كبة بطاطا» والمكوّن لحم مفروم فقط: النشويات ناقصة', M007: 'جميد (لبن مجفف) والمكوّن صدر دجاج فقط: الألبان ناقصة', M008: 'جميد + لبن رائب والمكوّن لحم مفروم فقط: الألبان ناقصة', M014: 'شاورما دجاج بمكوّن لحم مفروم بدل الدجاج', M015: 'شاورما دجاج بمكوّن لحم غنم بدل الدجاج', M018: 'صيادية السمك بلا سمك وبمكوّن لحم مفروم', M030: 'مقلوبة الفول بلا فول وبمكوّن لحم مفروم', M035: 'فطائر جبنة بلا جبنة وبمكوّن لحم مفروم', M047: 'كبة بلبن بلا لبن: الألبان ناقصة', M072: 'مسخن (الملاحظة: 30 غم دجاج) بمكوّن لحم مفروم بدل الدجاج' };
  E.mealHeld = function (b) { return !!b && !b.custom && !b.edited && Object.prototype.hasOwnProperty.call(E.mealHoldIds, b.id); };
  E.buildMealBank = function (D, baseBank, S) {            // نقية: تُرجع {bank, issues} دون المساس بـD (يستعملها المحرر لمعرفة «الأصل» الذي يقارن به تعديلك)
    var M = (S && S.meals) || {}, over = M.over || {}, del = M.deleted || [], issues = [], ids = {}, cl = function (b) { var c = Object.assign({}, b); c.m = (b.m || []).map(function (x) { return x ? 1 : 0; }); c.ing = (b.ing || []).map(function (i) { return Object.assign({}, i); }); return c; };
    var bank = baseBank.map(cl); bank.forEach(function (b) { ids[b.id] = 1; });
    (M.custom || []).forEach(function (c) {
      var b = c && typeof c === 'object' ? cl(c) : null; if (!b || !b.id || ids[b.id]) { issues.push({ id: b && b.id, msg: 'معرّف وجبة مضافة مكرر أو ناقص' }); return; }
      b.custom = 1; if (b.on === undefined) b.on = 1; b.on = b.on ? 1 : 0; if (b.scal === undefined) b.scal = 1; if (b.min === undefined) b.min = 0; if (b.max === undefined) b.max = 4; if (b.note === undefined) b.note = ''; if (b.time === undefined) b.time = '';
      var er = E.validateMeal(D, b); if (er) { issues.push({ id: b.id, msg: er }); return; } ids[b.id] = 1; bank.push(b);
    });
    bank = bank.map(function (b) {
      var o = over[b.id]; if (!o || typeof o !== 'object') return b; var t = cl(b);
      if (o.on !== undefined) t.on = o.on ? 1 : 0; if (Array.isArray(o.m)) t.m = o.m.map(function (x) { return x ? 1 : 0; });
      ['n', 'note', 'time'].forEach(function (k) { if (typeof o[k] === 'string' && (k !== 'n' || o[k].trim())) t[k] = k === 'n' ? o[k].trim() : o[k]; });
      ['min', 'max', 'scal'].forEach(function (k) { if (o[k] !== undefined) t[k] = +o[k]; }); if (Array.isArray(o.ing)) t.ing = o.ing.map(function (i) { return Object.assign({}, i); });
      var er = E.validateMeal(D, t); if (er) { issues.push({ id: b.id, msg: 'تعديل مرفوض: ' + er }); return b; } t.edited = 1; return t;
    }).filter(function (b) { return del.indexOf(b.id) < 0; });
    return { bank: bank, issues: issues };
  };
  E.applyMealSettings = function (D, baseBank, S) { var r = E.buildMealBank(D, baseBank, S); D.bank = r.bank; D._mealIssues = r.issues; return r.bank; };
  E.mergeSettings = function (base, user) {                  // الأساس (من المدير) + طبقة المستخدم: المستخدم يتقدّم في الألوان والتعديلات، والحذف اتحاد، والمضاف مجموع بلا تكرار
    base = base || {}; user = user || {}; var m = { colors: Object.assign({}, base.colors, user.colors), over: {}, deleted: [], custom: [], logo: user.logo || base.logo || null, app: Object.assign({}, base.app, user.app), ai: Object.assign({}, user.ai, base.ai), hx: Object.assign({}, base.hx, user.hx), forms: Object.assign({}, base.forms, user.forms) }, seen = {};   // إعداد المساعد: ما يحدده المدير (الأساس) يغلب؛ وفي وضع المدير نفسه إعداداته هي المعتمدة
    Object.keys(base.over || {}).forEach(function (k) { m.over[k] = Object.assign({}, base.over[k]); }); Object.keys(user.over || {}).forEach(function (k) { m.over[k] = Object.assign({}, m.over[k] || {}, user.over[k]); });
    m.deleted = Array.from(new Set((base.deleted || []).concat(user.deleted || []))); (base.custom || []).concat(user.custom || []).forEach(function (c) { if (!seen[c.n]) { seen[c.n] = 1; m.custom.push(c); } });
    var ba = base.ath || {}, ua = user.ath || {}, aseen = {}; m.ath = { foods: [], hidden: Array.from(new Set((ba.hidden || []).concat(ua.hidden || []))) }; (ba.foods || []).concat(ua.foods || []).forEach(function (f) { if (!aseen[f.id]) { aseen[f.id] = 1; m.ath.foods.push(f); } }); var bu = base.ui || {}, uu = user.ui || {}; var thOk = function (t) { return t === 'linear' || t === 'legacy' ? t : 'glass'; }; m.ui = { lock: !!bu.lock, adminTheme: thOk(bu.theme), theme: bu.lock ? thOk(bu.theme) : (uu.theme || bu.theme || '') };   // المظهر: قفل المدير يتقدّم، وإلا اختيار المستخدم ثم افتراضي المدير
    var bm = base.meals || {}, um = user.meals || {}, mseen = {}; m.meals = { over: {}, deleted: Array.from(new Set((bm.deleted || []).concat(um.deleted || []))), custom: [] };   // الوجبات: تعديل المدير يصل للمستخدم، وتعديل المستخدم يتقدّم عنده ولا يصل للمدير (طبقتان منفصلتان)
    Object.keys(bm.over || {}).forEach(function (k) { m.meals.over[k] = Object.assign({}, bm.over[k]); }); Object.keys(um.over || {}).forEach(function (k) { m.meals.over[k] = Object.assign({}, m.meals.over[k] || {}, um.over[k]); });
    (bm.custom || []).concat(um.custom || []).forEach(function (c) { if (c && c.id && !mseen[c.id]) { mseen[c.id] = 1; m.meals.custom.push(c); } });
    return m;
  };
  E.validateCustom = function (D, c) {                      // يعيد نصاً بالخطأ أو '' إن كان صالحاً
    var n = String(c.n || '').trim(); if (!n) return 'اكتب اسم البديل';
    if (D.foods.some(function (f) { return f.n === n; })) return 'يوجد صنف بنفس الاسم';
    if (!(c.g >= 0 && c.g <= 12)) return 'اختر المجموعة';
    if (!(+c.upe > 0)) return 'اكتب كمية الحصة الواحدة (رقم أكبر من صفر)';
    if (!String(c.us || '').trim()) return 'اكتب وحدة القياس (كوب، ملعقة، جم…)';
    if (!c.m || !c.m.some(function (x) { return x; })) return 'اختر وجبة واحدة على الأقل';
    return '';
  };
  // ================================================ بدائل سطر (كل بديل = نفس عدد الحصص)
  E.POOLS = { 0: [0], 1: [1], 2: [2, 3, 4], 3: [2, 3, 4], 4: [2, 3, 4], 5: [2, 3, 4], 6: [6, 7, 8], 7: [6, 7, 8], 8: [6, 7, 8], 9: [9], 10: [10], 11: [11], 12: [12] };
  var SWEET = ['كيك', 'دونات', 'براونيز', 'بسكو', 'وافل', 'بانكيك', 'مافن', 'بوظة', 'جرانولا', 'كرواسون', 'عصير'];
  E.favFoods = function (client, D) {      // 1.37: أصناف الوجبات المفضلة (favMeals) وأصناف «أحبها» لكل وجبة من مسار التفصيل (pantry)
    var o = {}, fm = {}; (client.favMeals || []).forEach(function (n) { fm[n] = 1; }); (D.bank || []).forEach(function (b) { if (fm[b.n]) (b.ing || []).forEach(function (i) { o[i.n] = 1; }); });
    Object.keys(client.pantry || {}).forEach(function (t) { Object.keys(client.pantry[t] || {}).forEach(function (n) { o[n] = 1; }); }); return o;
  };
  E.alternatives = function (line, slotType, plan, D, n, slotLines) {
    var cx = E.ctx(plan.client, D), tIdx = { B: 0, L: 1, D: 2, S: 3 }[slotType], pool = E.POOLS[line.g], out = [], seen = {}; var FF = E.favFoods(plan.client, D);
    D.foods.filter(function (f) { return pool.indexOf(f.g) >= 0 && f.m[tIdx] && cx.ok(f) && !cx.avoid[f.n] && f.n !== line.name && (!plan.client.v2 || E.altOk(f, line, slotType, slotLines, D)) && !(line.g <= 1 || line.g >= 10 && line.g <= 11 ? SWEET.some(function (w) { return f.n.indexOf(w) >= 0; }) : false); })
      .map(function (f) { var fv = !!(cx.love[f.n] || FF[f.n]); return { f: f, t: cx.tierOf(f.n), fv: fv, s: (cx.love[f.n] ? 4 : 0) + (FF[f.n] ? 3 : 0) - 0.0005 * f.o }; })      // 1.37: أصناف الوجبات المفضلة أولاً بعد «يحبها»
      .sort(function (p, q) { return (p.t === 2) - (q.t === 2) || q.s - p.s; })
      .forEach(function (x) { if (out.length < (n || 8) && !seen[x.f.n]) { seen[x.f.n] = 1; out.push({ name: x.f.n, text: E.lineText(x.f, line.e, plan.client.alias), tier: x.t, g: x.f.g, fav: x.fv }); } });
    return out;
  };
  E.swap = function (line, alt, D, alias) { var f = D.foods.filter(function (x) { return x.n === alt.name; })[0]; line.name = f.n; line.g = f.g; line.text = E.lineText(f, line.e, alias); line.manual = true; delete line.label; return line; };

  // ================================================ 0.99 «التفصيل على المقاس» (v2): توافق وتعارض الوجبة، حدود الكميات بحسب الدور والوجبة، وجدولة بروتين الغداء أسبوعياً.
  // كله خلف client.v2: بدونه يبقى المحرك كما كان حرفياً. بياناته في D.limits (مسودة بمراجعها بانتظار اعتماد المالك)
  var POULTRY = /دجاج|ديك رومي|حبش|بط|أوز|سمان/, SHELL = /روبيان|جمبري|محار|قشريات|كابوريا|سرطان|سلطعون|بلح البحر|أخطبوط|حبار|كاليماري/, FLESH = { red: 1, poultry: 1, fish: 1, shell: 1 };
  var nmD = null, nm = null, byN = function (D) { if (nmD !== D) { nmD = D; nm = {}; D.foods.forEach(function (f) { nm[f.n] = f; }); } return nm; };
  E.protClass = function (f) { var r = f.r || E.inferRole(f); if (r === 'meat') return POULTRY.test(f.n) ? 'poultry' : 'red'; if (r === 'fish') return SHELL.test(f.n) ? 'shell' : 'fish'; return r; };
  E.cultOf = function (client, D) { var c = client.cult, l = D.limits && D.limits.culture; return { fishDairy: c && c.fishDairy != null ? !!c.fishDairy : !!(l && l.fishDairy) }; };
  E.mealConflicts = function (lines, D, cult) {            // [{id, sev: hard|soft, msg}] — hard: لا يجتمعان في وجبة. soft: تفضيل ثقافي
    var M = byN(D), c = {}, out = [], fl = [];
    lines.forEach(function (l) { var f = M[l.name]; if (!f || l.missing) return; var k = E.protClass(f); (c[k] = c[k] || []).push(f.n); });
    Object.keys(FLESH).forEach(function (k) { if (c[k]) fl.push(k); });
    if (fl.length > 1) out.push({ id: 'H1', sev: 'hard', msg: 'أكثر من نوع بروتين حيواني رئيسي في وجبة واحدة (' + fl.join(' + ') + ')' });
    if (c.proc && fl.length) out.push({ id: 'H2', sev: 'hard', msg: 'لحم مصنّع مع لحم أو سمك في وجبة واحدة' });
    if ((c.grain || []).length > 1) out.push({ id: 'H3', sev: 'hard', msg: 'نشويتان رئيسيتان (أرز/مكرونة/برغل) في وجبة واحدة' });
    if ((c.tuber || []).length > 1) out.push({ id: 'H4', sev: 'hard', msg: 'صنفا بطاطس/ذرة في وجبة واحدة' });
    if (cult && cult.fishDairy && (c.fish || c.shell) && (c.dairy || c.cheese)) out.push({ id: 'S1', sev: 'soft', msg: 'سمك مع ألبان (تفضيل ثقافي لا علمي)' });
    return out;
  };
  var hardN = function (ls, D) { return E.mealConflicts(ls, D).filter(function (x) { return x.sev === 'hard'; }).length; };
  E.canAdd = function (lines, f, D) { return hardN(lines.concat([{ name: f.n }]), D) <= hardN(lines, D); };
  E.lim = function (f, type, D) {                           // {min, max} بحصص الاستبدال للسطر: حد الدور والوجبة مع سقف الصنف نفسه (mx)
    var m = E.fmeta(f), L = D.limits && D.limits.roles && D.limits.roles[m.r] && D.limits.roles[m.r][type], cp = Math.max(0.5, Math.floor(m.mx / f.upe * 2 + 1e-9) / 2), mx = L ? Math.min(L[1], cp) : cp;
    var pc = m.r === 'veg' && f.us === 'كوب' && m.prep === 0 ? (LEAFY.test(f.n) ? 2 : 1.5) : 0;      // م2: خضار نيئة حتى كوب ونصف (الورقية كوبان)
    if (pc) mx = Math.max(0.5, Math.min(mx, Math.floor(pc / f.upe * 2 + 1e-9) / 2));
    return { min: L ? Math.min(L[0], mx) : 0.5, max: mx };
  };
  E.altOk = function (f, line, type, slotLines, D) { return line.e <= E.lim(f, type, D).max + 1e-9 && (!slotLines || E.canAdd(slotLines.filter(function (x) { return x !== line; }), f, D)); };
  E.weekSchedule = function (client, D, cx) {              // صنف بروتين الغداء لكل يوم (7): دجاج/لحم أحمر/سمك، بلا تكرار متتالٍ، والمتاح فقط
    var W = (D.limits && D.limits.week) || {}, src = client.freq || W.lunch || { poultry: 3, red: 2, fish: 2 }, c = {}, redMax = W.redMax == null ? 3 : W.redMax, order = ['poultry', 'fish', 'red', 'shell'];
    cx = cx || E.ctx(client, D); var ok = {}; D.foods.forEach(function (f) { var k = E.protClass(f); if (FLESH[k] && f.on && f.m[1] && cx.ok(f) && !cx.avoid[f.n]) ok[k === 'shell' ? 'fish' : k] = 1; });
    Object.keys(src).forEach(function (k) { var v = Math.max(0, Math.round(+src[k] || 0)); if (v) c[k] = v; });
    Object.keys(c).forEach(function (k) { if (!ok[k]) { var to = ok.poultry ? 'poultry' : Object.keys(ok)[0]; if (to) c[to] = (c[to] || 0) + c[k]; delete c[k]; } });
    if ((c.red || 0) > redMax) { c.poultry = (c.poultry || 0) + c.red - redMax; c.red = redMax; }
    var tot = function () { return Object.keys(c).reduce(function (a, k) { return a + c[k]; }, 0); };
    while (tot() > 7) { var big = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0]; c[big]--; if (!c[big]) delete c[big]; }
    var fb = ok.poultry ? 'poultry' : Object.keys(ok)[0]; if (!fb) return client.v2 ? [null, null, null, 'leg', null, null, null] : null;      // نباتي: يوم بقول واحد (قرار المالك)
    while (tot() < 7) c[fb] = (c[fb] || 0) + 1;
    var out = [], prev = null; for (var i = 0; i < 7; i++) { var ks = Object.keys(c).filter(function (k) { return c[k] > 0; }).sort(function (a, b) { return (c[b] - c[a]) || (order.indexOf(a) - order.indexOf(b)); }), k1 = ks.filter(function (k) { return k !== prev; })[0] || ks[0]; out.push(k1); c[k1]--; prev = k1; }
    if (client.v2 && !ok.fish) {                         // لا سمك (حساسية/استبعاد): يوم بقول واحد يكسر أطول تتابع (قرار المالك)
      var bi = 3, bl = 0; for (var j = 0; j < 7; j++) { var r = 1; while (j + r < 7 && out[j + r] === out[j]) r++; if (r > bl) { bl = r; bi = j + Math.floor(r / 2); } }
      if (bl < 2) { var cnt = {}; out.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0]; bi = out.lastIndexOf(top); }
      out[bi] = 'leg';
    }
    return out;
  };
  E.v2Score = function (st, d, t, f, rem) {                 // درجة إضافية لاختيار البروتين: جدول الغداء، سمك/ألبان، المصنّع
    var k = E.protClass(f), sk = k === 'shell' ? 'fish' : k, s = 0, W = (st.D.limits && st.D.limits.week) || {};
    if (t === 'L' && st.sched && st.sched[d] && FLESH[k]) s += sk === st.sched[d] ? 9 : -9;
    if (st.cult && st.cult.fishDairy && (k === 'fish' || k === 'shell') && rem[6] + rem[7] + rem[8] > 0) s -= 7;
    if (k === 'proc' && W.procMax === 0) s -= 40;
    return s;
  };

  E.freqCheck = function (client, D) {                      // يفسّر «كم مرة تريد الدجاج/اللحم/السمك في الغداء»: {freq الفعلي، sched لكل يوم، warns[{lvl, msg, src}]}
    var W = (D.limits && D.limits.week) || {}, redMax = W.redMax == null ? 3 : W.redMax, c2 = {}, k, warns = [], asked = client.freq || W.lunch || { poultry: 3, red: 2, fish: 2 };
    for (k in client) c2[k] = client[k]; c2.v2 = true; var cx = E.ctx(c2, D);
    var ask = {}, tot = 0; ['poultry', 'red', 'fish'].forEach(function (x) { ask[x] = Math.max(0, Math.min(7, Math.round(+asked[x] || 0))); tot += ask[x]; });
    var sched = E.weekSchedule(c2, D, cx) || [], eff = { poultry: 0, red: 0, fish: 0 }; sched.forEach(function (x) { if (x) eff[x] = (eff[x] || 0) + 1; });
    var fishOk = false, redOk = false; D.foods.forEach(function (f) { var cl = E.protClass(f); if (f.on && f.m[1] && cx.ok(f) && !cx.avoid[f.n]) { if (cl === 'fish' || cl === 'shell') fishOk = true; if (cl === 'red') redOk = true; } });
    if (tot !== 7) warns.push({ lvl: 'info', msg: 'المجموع ' + tot + ' والمطلوب 7 أيام: ضُبط تلقائياً.' });
    if (ask.red > redMax) warns.push({ lvl: 'warn', msg: 'لحم أحمر ' + ask.red + ' مرات: التوصية ألا يزيد على نحو 3 حصص (350–500 جم مطبوخ) أسبوعياً، فقُيّد بـ' + redMax + '.', src: 'WCRF' });
    if (ask.fish > 0 && !fishOk) warns.push({ lvl: 'info', msg: 'السمك غير متاح لهذا العميل (حساسية أو استبعاد): حُوِّلت مراته إلى دجاج.' });
    if (ask.red > 0 && !redOk) warns.push({ lvl: 'info', msg: 'اللحم الأحمر غير متاح لهذا العميل: حُوِّلت مراته إلى دجاج.' });
    if (eff.leg) warns.push({ lvl: 'info', msg: 'يوم بقول واحد في الأسبوع (عدس، فاصوليا، لوبيا، حمص) بدل تكرار الصنف نفسه.' });
    if (fishOk && ask.fish === 0) warns.push({ lvl: 'warn', msg: 'لا سمك في الأسبوع: إرشادات الغذاء الأمريكية 2020–2025 تقترح 8 أونصات (نحو 225 جم) أو أكثر أسبوعياً للبالغين.', src: 'DGA 2020–2025' });
    else if (fishOk && eff.fish === 1) warns.push({ lvl: 'info', msg: 'مرة سمك واحدة: الإرشاد نحو 8 أونصات أسبوعياً (حصتان في الغالب).', src: 'DGA 2020–2025' });
    return { freq: eff, sched: sched, warns: warns };
  };
  var fixSlot = function (plan, s, D, res, day, cx2) {                // يضبط الأسطر فوق الحد الأقصى (ينقل الزيادة بالحصص نفسها) ثم الأسطر تحت الحد الأدنى (يدمجها)
    var M = byN(D), c2 = {}, k, nv; for (k in plan.client) c2[k] = plan.client[k]; c2.v2 = false; nv = { client: c2 };
    for (var guard = 0; guard < 8; guard++) {
      var changed = false;
      for (var i = 0; i < s.lines.length; i++) {
        var l = s.lines[i], f = M[l.name]; if (!f || l.bank || l.missing) continue; var lm = E.lim(f, s.type, D); if (l.e <= lm.max + 1e-9) continue;
        var surplus = l.e - lm.max; if (surplus < 0.5) { res.left++; continue; } var done = false;
        for (var j = 0; j < s.lines.length && !done; j++) {
          if (j === i || s.lines[j].g !== l.g) continue; var f2 = M[s.lines[j].name]; if (!f2) continue;
          var room = Math.floor((E.lim(f2, s.type, D).max - s.lines[j].e) * 2 + 1e-9) / 2; if (room < 0.5) continue;
          var add = Math.min(room, surplus); s.lines[j].e += add; s.lines[j].text = E.lineText(f2, s.lines[j].e, plan.client.alias); l.e -= add; surplus -= add; if (surplus < 0.5) done = true;
        }
        if (!done && day && (l.g < 2 || l.g > 5 || l.e > lm.max * 1.5 + 1e-9)) day.slots.forEach(function (s2) {      // م1: الفائض إلى سطر من المجموعة نفسها في وجبة أخرى من اليوم (البروتين فقط إن تجاوز 1.5×)
          if (done || s2 === s) return; s2.lines.forEach(function (q2) { if (done || q2.g !== l.g || q2.missing || q2.bank) return; var f4 = M[q2.name]; if (!f4) return; var room2 = Math.floor((E.lim(f4, s2.type, D).max - q2.e) * 2 + 1e-9) / 2; if (room2 < 0.5) return; var add2 = Math.min(room2, surplus); q2.e += add2; q2.text = E.lineText(f4, q2.e, plan.client.alias); l.e -= add2; surplus -= add2; if (surplus < 0.5) done = true; });
        });
        if (!done && day && l.g !== 2 && l.g !== 3 && l.g !== 4 && l.g !== 5 && s.lines.length >= E.maxItems(plan.client, s.type)) {      // وجبة ممتلئة: الفائض صنفاً جديداً في وجبة أخرى فيها متسع (مجموع اليوم ثابت)
          var dUsed = {}; day.slots.forEach(function (s2) { s2.lines.forEach(function (q) { dUsed[q.name] = 1; }); });
          day.slots.forEach(function (s2) { if (surplus < 0.5 || s2 === s || s2.lines.length >= E.maxItems(plan.client, s2.type) || s2.lines.some(function (q) { return q.bank; })) return;
            var al2 = E.alternatives({ g: l.g, name: l.name, e: surplus }, s2.type, nv, D, 16).filter(function (a) { var fa = M[a.name]; return fa && !dUsed[a.name] && (!cx2 || (cx2.ok(fa) && !cx2.avoid[fa.n])) && E.fmeta(fa).r !== 'proc' && E.EGGS.indexOf(fa.n) < 0 && E.canAdd(s2.lines, fa, D); })[0]; if (!al2) return;
            var f5 = M[al2.name], l5 = E.lim(f5, s2.type, D), tk = Math.min(l5.max, surplus); tk = Math.floor(tk * 2 + 1e-9) / 2; if (tk < 0.5 || tk < l5.min - 1e-9) return;
            s2.lines.push({ g: l.g, name: f5.n, e: tk, text: E.lineText(f5, tk, plan.client.alias), tier: al2.tier, bank: false, split: true }); dUsed[f5.n] = 1; l.e -= tk; surplus -= tk; s2.lines.sort(function (p, q) { return FOOD_CAT[p.g] - FOOD_CAT[q.g] || p.g - q.g; }); });
          if (surplus < 0.5) done = true; else if (l.e <= lm.max * 1.5 + 1e-9) { l.text = E.lineText(f, l.e, plan.client.alias); res.left++; continue; }      // تجاوز حتى 1.5× أهون من صنف إضافي في وجبة ممتلئة؛ وما فوقه يُقسَّم
        }
        if (!done && l.g >= 2 && l.g <= 5 && l.e <= lm.max * 1.5 + 1e-9 && surplus <= 1 + 1e-9) { l.text = E.lineText(f, l.e, plan.client.alias); res.left++; continue; }      // فائض بروتين صغير: تجاوز حتى 1.5× أهون من سطر لحم ضئيل (20 جم)
        if (!done) {
          var used = {}; (day ? day.slots : [s]).forEach(function (s2) { s2.lines.forEach(function (q) { used[q.name] = 1; }); });      // لا صنف مكرر في اليوم نفسه
          var cult = E.cultOf(plan.client, D), softN = function (ls) { return E.mealConflicts(ls, D, cult).filter(function (x) { return x.sev === 'soft'; }).length; }, role0 = E.fmeta(f).r;
          var alts = E.alternatives(l, s.type, nv, D, 24).map(function (a, ix) { return { a: a, ix: ix }; }).filter(function (o) { var a = o.a, fa = M[a.name]; return !used[a.name] && fa && (!cx2 || (cx2.ok(fa) && !cx2.avoid[fa.n])) && E.fmeta(fa).r !== 'proc' && E.EGGS.indexOf(fa.n) < 0 && E.canAdd(s.lines, fa, D) && softN(s.lines.concat([{ name: a.name }])) <= softN(s.lines) && !(role0 === 'cheese' && E.fmeta(fa).r === 'cheese'); })      // لا نوعا جبن في وجبة
            .sort(function (x, y) { return ((E.fmeta(M[y.a.name]).r === role0) - (E.fmeta(M[x.a.name]).r === role0)) || (x.ix - y.ix); }).map(function (o) { return o.a; });
          for (var q = 0; q < alts.length && surplus >= 0.5; q++) { var f3 = M[alts[q].name], l3 = E.lim(f3, s.type, D), take = Math.min(l3.max, Math.max(surplus, l3.min)), keepE = l.e - take; if (take < 0.5 || keepE < lm.min - 1e-9) continue;    // السطر الجديد لا يقل عن حدّه الأدنى ولا يُنقص الأصلي عن حدّه
            s.lines.push({ g: l.g, name: f3.n, e: take, text: E.lineText(f3, take, plan.client.alias), tier: alts[q].tier, bank: false, split: true }); l.e = keepE; surplus = Math.max(0, l.e - lm.max); }
        }
        var hi = Math.floor(lm.max * 1.5 * 2 + 1e-9) / 2; if (l.e > hi + 1e-9 && day) {      // ملاذ أخير: لا سطر فوق 1.5× سقفه؛ الفرق لسطر من المجموعة في وجبة أخرى (حتى 1.5× سقفه) وإلا يُسقط وتعوّضه تمريرة السعرات
          var cut2 = l.e - hi; l.e = hi; day.slots.forEach(function (s6) { s6.lines.forEach(function (q6) { if (cut2 < 0.5 || q6 === l || q6.missing || q6.bank || q6.g !== l.g) return; var f6 = M[q6.name]; if (!f6) return; var r6 = Math.floor((E.lim(f6, s6.type, D).max * 1.5 - q6.e) * 2 + 1e-9) / 2; if (r6 < 0.5) return; var a6 = Math.min(r6, cut2); q6.e += a6; q6.text = E.lineText(f6, q6.e, plan.client.alias); cut2 -= a6; }); }); res.cut = (res.cut || 0) + 1; }
        l.text = E.lineText(f, l.e, plan.client.alias); changed = true; res.capped++;
      }
      if (!changed) break;
    }
    for (var a = 0; a < s.lines.length; a++) {              // الحد الأدنى: سطر أصغر من الحد يُدمج في سطر آخر من مجموعته إن وُجد متّسع
      var la = s.lines[a], fa = M[la.name]; if (!fa || la.bank || la.missing) continue; var lma = E.lim(fa, s.type, D); if (la.e >= lma.min - 1e-9) continue;
      var pg = function (g) { return g >= 2 && g <= 5 ? 'p' : g; }, tgt = null; for (var b = 0; b < s.lines.length && !tgt; b++) { if (b === a || pg(s.lines[b].g) !== pg(la.g) || s.lines[b].bank) continue; var fb = M[s.lines[b].name]; if (fb && E.lim(fb, s.type, D).max - s.lines[b].e >= la.e - 1e-9) tgt = s.lines[b]; }
      if (tgt) { tgt.e += la.e; tgt.text = E.lineText(M[tgt.name], tgt.e, plan.client.alias); s.lines.splice(a, 1); a--; res.merged++; } else res.minLeft++;
    }
  };
  E.dayKcal = function (d, D) { var M = byN(D), k = 0; d.slots.forEach(function (s) { s.lines.forEach(function (l) { var f = M[l.name]; if (f && !l.missing) k += E.lineMacros(f, l.e)[3]; }); }); return k; };
  E.rebalance = function (plan, d, D) {                     // م4 (v2): سعرات اليوم الفعلية (من الأصناف بكمياتها المعروضة) ضمن ±4٪ من الهدف بتعديل نصف حصة من النشويات/الدهون/الفاكهة
    var M = byN(D), T = plan.targets.kcal, n = 0, rr = 0, noFruit = E.ctx(plan.client, D).diab, sc0 = Math.min(1.5, Math.max(1, T / 2300));      // السعرات العالية: سقف السطر يتمدد مع السعرات
    for (var it = 0; it < 24; it++) {
      var diff = T - E.dayKcal(d, D); if (Math.abs(diff) <= 0.04 * T) break; var up = diff > 0, best = null;
      d.slots.forEach(function (s, si) { s.lines.forEach(function (l) { if (l.bank || l.missing || (l.g !== 0 && l.g !== 11 && l.g !== 10) || (noFruit && l.g === 10)) return; var f = M[l.name]; if (!f) return; var lm = E.lim(f, s.type, D);
        [0.5, 1].forEach(function (st) { var ne = l.e + (up ? st : -st);      // خطوة الحصة قد لا تغيّر الكمية المعروضة (ربع رغيف…)، فتُجرَّب حصة كاملة
          if (up ? ne > Math.floor(lm.max * sc0 * 2 + 1e-9) / 2 + 1e-9 : ne < Math.max(0.5, lm.min) - 1e-9) return; var dk = E.lineMacros(f, ne)[3] - E.lineMacros(f, l.e)[3]; if (!(up ? dk > 0 : dk < 0)) return;
          var sc = -Math.abs(diff - dk) - (l.g === 10 ? 25 : 0) - 8 * ((l._rb || 0)) + ((si + it + rr) % d.slots.length === 0 ? 3 : 0); if (!best || sc > best.sc) best = { sc: sc, l: l, f: f, ne: ne, dk: dk }; }); }); });
      if (!best || Math.abs(diff - best.dk) >= Math.abs(diff)) break; best.l.e = best.ne; best.l._rb = (best.l._rb || 0) + 1; best.l.text = E.lineText(best.f, best.ne, plan.client.alias); n++; rr++;
    }
    d.slots.forEach(function (s) { s.lines.forEach(function (l) { delete l._rb; }); }); return n;
  };
  E.grainCups = function (f, e, al) {                      // م2: الحبوب المطبوخة بالأكواب لا بالملاعق (5 ملاعق فريك = ⅓ كوب)
    var r = E.fmeta(f).r; if (f.us !== 'ملعقة كبيرة' || (r !== 'grain' && r !== 'cereal') || !/مطبوخ|أرز|شوفان/.test(f.n)) return '';
    var q = E.qtyNum(f.upe * e, f.us, E.fmeta(f).st); if (q < 4 || q >= 8) return ''; var c = q / 16, a = Math.round(c * 4) / 4, b = Math.round(c * 3) / 3, cc = Math.abs(b - c) < Math.abs(a - c) ? b : a, t = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[cc] || (Math.abs(cc - 1 / 3) < 0.01 ? '⅓' : Math.abs(cc - 2 / 3) < 0.01 ? '⅔' : ''); if (!t) return '';
    return t + ' كوب ' + ((al && al[f.n]) || f.dn || f.n);
  };
  E.planReport = function (plan, D) {                       // م8: تقرير «قابلية التنفيذ» لخطة واحدة (نفس مقاييس أداة التدقيق): {score, n:{…}, items:[{code,msg,n}]}
    var M = byN(D), c = plan.client || {}, T = plan.targets ? plan.targets.kcal : 0, n = { crowd: 0, prot3: 0, lunchSmall: 0, dupDay: 0, eggs: 0, sweet: 0, kcal: 0, garnish: 0, tiny: 0 }, rep = {}, meals = 0, eggMax = E.EGG_DAY, PR = { meat: 1, fish: 1, egg: 1, proc: 1, cheese: 1, leg: 1, tofu: 1 };
    E.ctx(c, D).rules.forEach(function (r) { if (r.max_per_day && E.EGGS.indexOf(r.kw) >= 0) eggMax = Math.min(eggMax, r.max_per_day); });
    plan.days.forEach(function (d) { var seen = {}, dup = 0, eg = 0, sw = 0, lm = 0, leg = 0, k = 0;
      d.slots.forEach(function (s) { if (!s.lines.length) return; meals++; var ro = {}, va = 0, vg = 0;
        s.lines.forEach(function (l) { var f = M[l.name]; if (!f || l.missing) return; var m = E.fmeta(f), q = E.qtyNum(f.upe * l.e, f.us, m.st); k += E.lineMacros(f, l.e)[3];
          if (PR[m.r]) ro[m.r === 'proc' ? 'meat' : m.r] = 1; if (seen[f.n]) dup = 1; seen[f.n] = 1; if (E.EGGS.indexOf(f.n) >= 0) eg += q; if (m.r === 'sweet') sw = 1;
          if (m.r === 'veg') { va++; if (GARNISH.test(f.n)) vg++; } if ((m.r === 'meat' || m.r === 'fish' || m.r === 'proc') && f.us === 'جم' && q < 30) n.tiny++;
          if (s.type === 'L' && (m.r === 'meat' || m.r === 'fish') && f.us === 'جم') lm = Math.max(lm, q); if (s.type === 'L' && m.r === 'leg') leg = 1;
          if (PR[m.r] && s.type !== 'S') { var key = s.type + '|' + fam(f.n); (rep[key] = rep[key] || {})[d.day] = 1; } });
        if (s.lines.length > E.maxItems({ meals: c.meals, v2: true }, s.type)) n.crowd++; if (Object.keys(ro).length >= 3) n.prot3++; if (va && va === vg) n.garnish++; });
      if (dup) n.dupDay++; if (eg > eggMax + 1e-9) n.eggs++; if (sw) n.sweet++; if (lm < 90 && !leg && (c.allergens || []).indexOf('لا آكل اللحوم (نباتي)') < 0) n.lunchSmall++; if (T && Math.abs(k - T) / T > 0.07) n.kcal++; });
    var reps = Object.keys(rep).filter(function (x) { return Object.keys(rep[x]).length >= 4; }).map(function (x) { return x.split('|')[1]; });
    var items = [], add = function (code, cnt, w, msg) { if (cnt > 0) items.push({ code: code, n: cnt, w: w * cnt, msg: msg }); };
    add('kcal', n.kcal, 6, n.kcal + ' يوم سعراته تبعد أكثر من 7٪ عن الهدف'); add('eggs', n.eggs, 6, n.eggs + ' يوم فيه بيض فوق الحد'); add('prot3', n.prot3, 4, n.prot3 + ' وجبة فيها 3 مصادر بروتين');
    add('crowd', n.crowd, 3, n.crowd + ' وجبة مزدحمة (أصناف كثيرة)'); add('dup', n.dupDay, 3, n.dupDay + ' يوم فيه الصنف نفسه مرتين'); add('lunch', n.lunchSmall, 2, n.lunchSmall + ' غداء بروتينه الرئيسي أقل من 90 جم');
    add('rep', reps.length, 3, 'يتكرر 4 أيام أو أكثر في الوجبة نفسها: ' + reps.join('، ')); add('garnish', n.garnish, 2, n.garnish + ' وجبة خضارها «تزيين» فقط'); add('tiny', n.tiny, 2, n.tiny + ' سطر لحم أقل من 30 جم');
    if (n.sweet > 3) add('sweet', n.sweet - 3, 2, n.sweet + ' أيام فيها حلويات (الحد 3)');
    items.sort(function (a, b) { return b.w - a.w; }); var sc = Math.max(0, Math.round(100 - items.reduce(function (a, x) { return a + x.w; }, 0)));
    return { score: sc, n: n, reps: reps, meals: meals, items: items };
  };
  E.hint = function (f, e) {                                // م2: مقياس يدوي للعدّ الكبير (أكثر من 12 حبة)
    var m = E.fmeta(f), q = E.qtyNum(f.upe * e, f.us, m.st); if (!/^حبة/.test(f.us) || q <= 12) return '';
    return m.r === 'nuts' || m.r === 'olive' ? '(قبضة يد صغيرة)' : m.r === 'fruit' ? (q >= 20 ? '(نحو كوب)' : '(نحو نصف كوب)') : '';
  };
  E.fitPass = function (plan, D) {                          // نتيجة {capped, merged, left, minLeft, hard, soft}
    var res = { capped: 0, merged: 0, left: 0, minLeft: 0, hard: 0, soft: 0, dayLimit: [] }, cult = E.cultOf(plan.client, D), cxf = E.ctx(plan.client, D), dl = cxf.rules.filter(function (r) { return r.max_per_day && E.EGGS.indexOf(r.kw) < 0; }), eggMax = plan.client.v2 ? E.EGG_DAY : 1e9;
    cxf.rules.forEach(function (r) { if (r.max_per_day && E.EGGS.indexOf(r.kw) >= 0) eggMax = Math.min(eggMax, r.max_per_day); });
    if (eggMax < 1e9) dl.push({ kws: E.EGGS, kw: E.EGGS[0], max_per_day: eggMax, cond: eggMax < E.EGG_DAY ? 'حالة صحية' : 'حدّ عام' });      // البيض الكامل بصنفيه حدّ واحد مجمّع
    var M0 = byN(D), c0 = {}, k0; for (k0 in plan.client) c0[k0] = plan.client[k0]; c0.v2 = false;
    var st0 = plan.client.v2 ? E.weekSchedule(plan.client, D, cxf) : null;
    var softN0 = function (ls, ln, nm) { var cnt = function (a) { return E.mealConflicts(a, D, cult).filter(function (x) { return x.sev === 'soft'; }).length; }; return cnt(ls.filter(function (q) { return q !== ln; }).concat([{ name: nm }])) <= cnt(ls); };      // البديل لا يزيد التفضيل الثقافي (سمك مع ألبان)
    var dayN = function (d, r) { var n = 0; d.slots.forEach(function (sl) { sl.lines.forEach(function (l) { if (mt(r, l.name)) { var f = M0[l.name]; n += f ? E.qtyNum(f.upe * l.e, f.us, E.fmeta(f).st) : l.e; } }); }); return n; };      // بالكمية المعروضة (بيضتان لا 2.26)
    var enforce = function () { if (dl.length) plan.days.forEach(function (d) {              // حدّ يومي (البيض…): يُستبدل الفائض بصنف بديل من المجموعة نفسها
      dl.forEach(function (r) { for (var g2 = 0; g2 < 6 && dayN(d, r) > r.max_per_day + 1e-9; g2++) { var done = false;
        for (var si = d.slots.length - 1; si >= 0 && !done; si--) { var sl = d.slots[si]; for (var li = 0; li < sl.lines.length && !done; li++) { var ln = sl.lines[li]; if (!mt(r, ln.name)) continue;
          var alts = E.alternatives(ln, sl.type, { client: c0 }, D, 16, sl.lines).filter(function (x) { return !mt(r, x.name) && M0[x.name] && cxf.ok(M0[x.name]) && !cxf.avoid[x.name] && E.fmeta(M0[x.name]).r !== 'proc' && !(E.fmeta(M0[x.name]).r === 'cheese' && sl.lines.some(function (q) { return q !== ln && M0[q.name] && E.fmeta(M0[q.name]).r === 'cheese'; })) && softN0(sl.lines, ln, x.name) && !d.slots.some(function (s3) { return s3.lines.some(function (q) { return q.name === x.name; }); }) && M0[x.name] && E.canAdd(sl.lines, M0[x.name], D); });
          if (alts.length) { var wk = function (nm) { var c = 0; plan.days.forEach(function (d2) { d2.slots.forEach(function (s4) { if (s4.type === sl.type && s4.lines.some(function (q) { return q.name === nm; })) c++; }); }); return c; }; alts = alts.map(function (x, ix) { return { x: x, k: wk(x.name) * 3 + ix * 0.1 }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.x; });      // البديل الأقل ظهوراً في هذه الوجبة خلال الأسبوع
            E.swap(ln, alts[0], D, plan.client.alias); ln.manual = false; ln.swapped = true; ln.bank = false; res.dayCapped = (res.dayCapped || 0) + 1; done = true; }
          else { var fq = M0[ln.name], other = dayN(d, r) - E.qtyNum(fq.upe * ln.e, fq.us, E.fmeta(fq).st), ne = Math.floor(Math.max(0, r.max_per_day - other) / fq.upe * 2 + 1e-9) / 2; while (ne > 0 && E.qtyNum(fq.upe * ne, fq.us, E.fmeta(fq).st) > r.max_per_day - other + 1e-9) ne -= 0.5;      // لا بديل مناسب: تُنقص الكمية، والفرق لصنف بروتين آخر في اليوم
            if (ne < ln.e) { var cut = ln.e - ne, tgt = null; d.slots.forEach(function (s5) { s5.lines.forEach(function (q5) { if (q5 !== ln && q5.g >= 2 && q5.g <= 5 && !mt(r, q5.name) && !q5.missing && M0[q5.name] && q5.e + cut <= E.lim(M0[q5.name], s5.type, D).max + 1e-9 && !(st0 && st0[d.day] === 'leg' && s5.type === 'L') && (!tgt || q5.e > tgt.e)) tgt = q5; }); });
              if (tgt && M0[tgt.name]) { tgt.e += cut; tgt.text = E.lineText(M0[tgt.name], tgt.e, plan.client.alias); } if (ne >= 0.5) { ln.e = ne; ln.text = E.lineText(fq, ne, plan.client.alias); } else sl.lines.splice(li, 1); res.dayCut = (res.dayCut || 0) + 1; done = true; } } } }
        if (!done) break; } });
    }); };
    enforce(); plan.days.forEach(function (d) { d.slots.forEach(function (s) { fixSlot(plan, s, D, res, d, cxf); }); }); enforce();      // مرة ثانية: الضبط قد يضيف صنفاً محدوداً
    var mg = cxf.rules.filter(function (r) { return r.max_g; });      // حدّ جرامات للسطر (الكبدة 100 جم): الفرق لسطر بروتين آخر في اليوم وإلا تعوّضه تمريرة السعرات
    if (mg.length) plan.days.forEach(function (d) { d.slots.forEach(function (s) { s.lines.forEach(function (l) { var f = M0[l.name]; if (!f || f.us !== 'جم') return; mg.forEach(function (r) { if (!(r.exact ? l.name === r.kw : (' ' + l.name + ' ').indexOf(r.kw) >= 0)) return;
      var ne = Math.floor(r.max_g / f.upe * 2 + 1e-9) / 2; if (l.e <= ne + 1e-9 || ne < 0.5) return; var cut = l.e - ne; l.e = ne; l.text = E.lineText(f, ne, plan.client.alias); res.gramCut = (res.gramCut || 0) + 1;
      d.slots.forEach(function (s7) { s7.lines.forEach(function (q7) { if (cut < 0.5 || q7 === l || q7.g < 2 || q7.g > 5 || q7.missing || !M0[q7.name]) return; var r7 = Math.floor((E.lim(M0[q7.name], s7.type, D).max * 1.5 - q7.e) * 2 + 1e-9) / 2; if (r7 < 0.5) return; var a7 = Math.min(r7, cut); q7.e += a7; q7.text = E.lineText(M0[q7.name], q7.e, plan.client.alias); cut -= a7; }); }); }); }); }); });
    if (cxf.diab) plan.days.forEach(function (d) {            // السكري: حصة فاكهة واحدة في الجلسة؛ الزائد لوجبة أخرى، وإلا يُحذف وتعوّضه تمريرة السعرات بالنشويات
      var mx = (D.limits && D.limits.diabFruitMax) || 1, fr = function (s) { return s.lines.reduce(function (a, l) { return a + (l.g === 10 && !l.missing ? l.e : 0); }, 0); };
      d.slots.forEach(function (s) { for (var g9 = 0; g9 < 6 && fr(s) > mx + 1e-9; g9++) { var ls = s.lines.filter(function (l) { return l.g === 10 && !l.missing; }).sort(function (a, b) { return a.e - b.e; }), l = ls[0], ex = Math.min(l.e, fr(s) - mx);
        var dst = d.slots.filter(function (q) { return q !== s && fr(q) + ex <= mx + 1e-9; })[0], f = M0[l.name];
        if (dst) { var same = dst.lines.filter(function (q) { return q.g === 10 && q.name === l.name; })[0]; if (same) { same.e += ex; same.text = E.lineText(f, same.e, plan.client.alias); } else if (dst.lines.length < E.maxItems(plan.client, dst.type) && !d.slots.some(function (q) { return q !== s && q.lines.some(function (x) { return x.name === l.name; }); })) dst.lines.push({ g: 10, name: l.name, e: ex, text: E.lineText(f, ex, plan.client.alias), tier: l.tier, bank: false, split: true }); else dst = null; }
        l.e -= ex; if (l.e < 0.5 - 1e-9) s.lines.splice(s.lines.indexOf(l), 1); else l.text = E.lineText(f, l.e, plan.client.alias); res.fruitMoved = (res.fruitMoved || 0) + 1; } });
    });
    if (plan.targets && plan.targets.kcal) plan.days.forEach(function (d) { res.rebal = (res.rebal || 0) + E.rebalance(plan, d, D); });
    plan.days.forEach(function (d) { d.slots.forEach(function (s) { E.mealConflicts(s.lines, D, cult).forEach(function (x) { res[x.sev === 'hard' ? 'hard' : 'soft']++; }); s.lines.forEach(function (l) { var f = M0[l.name]; if (f) { var gt = E.grainCups(f, l.e, plan.client.alias); if (gt) l.text = gt; var h = E.hint(f, l.e); if (h && l.text.indexOf(h) < 0) l.text += ' ' + h; } }); }); });
    if (dl.length) plan.days.forEach(function (d) {            // حدّ يومي (البيض…): يُبلَّغ به الأخصائي (التنفيذ التلقائي لاحقاً)
      dl.forEach(function (r) { var n = 0; d.slots.forEach(function (sl) { sl.lines.forEach(function (l) { if (mt(r, l.name)) { var f = D.foods.filter(function (x) { return x.n === l.name; })[0]; n += l.e * (f && f.upe || 1); } }); }); if (n > r.max_per_day + 1e-9) res.dayLimit.push({ day: d.name, food: r.kw, qty: n, max: r.max_per_day, cond: r.cond }); });
    });
    return res;
  };
  // ================================================ 1.18 المرحلة 3: نواة الفحص (المحرك 6) — سليم / تنبيه / مانع مع السبب، وشرح الهدف، وشارة مصدر القيم
  // قرار المالك: المطابقة ±5% من السعرات و±10% لكل ماكرو من الهدف اليومي؛ بين الحد وضعفه تنبيه (كهرماني)؛ ما بعد الضعف مانع (أحمر).
  E.CHECK = { kcal: 0.05, mac: 0.10 };
  E.ST_AR = { ok: 'مطابق', warn: 'تنبيه', block: 'مانع' };
  var MAC_AR = ['الكربوهيدرات', 'البروتين', 'الدهون'], rank = { ok: 0, warn: 1, block: 2 }, worst = function (a, b) { return rank[b] > rank[a] ? b : a; };
  E.checkVals = function (got, tgt) {                         // got/tgt: {k, c, p, f}؛ النتيجة لكل بُعد: الفرق والنسبة والحالة
    var dims = [['k', 'السعرات', E.CHECK.kcal, 'سعرة'], ['c', MAC_AR[0], E.CHECK.mac, 'جم'], ['p', MAC_AR[1], E.CHECK.mac, 'جم'], ['f', MAC_AR[2], E.CHECK.mac, 'جم']], st = 'ok', reasons = [], out = {};
    dims.forEach(function (d) {
      var g = +got[d[0]] || 0, t = +tgt[d[0]] || 0; if (!(t > 0)) return; var dv = g - t, r = Math.abs(dv) / t, s = r <= d[2] + 1e-9 ? 'ok' : r <= 2 * d[2] + 1e-9 ? 'warn' : 'block';
      out[d[0]] = { got: g, tgt: t, dv: dv, pct: r, st: s }; st = worst(st, s);
      if (s !== 'ok') reasons.push(d[1] + ' ' + (dv > 0 ? 'أعلى' : 'أقل') + ' من الهدف بـ' + Math.round(Math.abs(dv)) + ' ' + d[3] + ' (' + Math.round(r * 100) + '%، المسموح ±' + Math.round(d[2] * 100) + '%)');
    });
    return { st: st, reasons: reasons, dims: out };
  };
  var nomOf = function (day) { var n = day.nominal || [0, 0, 0]; return { c: n[0], p: n[1], f: n[2], k: n[0] * 4 + n[1] * 4 + n[2] * 9 }; };
  E.checkDay = function (day, T, D) {
    if (!day.nominal && D) E.dayStats(day, T, D);
    var r = E.checkVals(nomOf(day), { k: T.kcal, c: T.cho, p: T.pro, f: T.fat });
    r.meals = (day.slots || []).map(function (s) {               // الوجبة: السعرات مقابل نصيبها من الهدف (المطابقة المرنة على مستوى الوجبة بالنسبة نفسها)
      var tk = +s.target || (s.pct ? s.pct * T.kcal : 0), gk = 0; if (!(tk > 0) || !D) return { si: s.si, st: 'ok' };
      (s.lines || []).forEach(function (ln) { if (!ln.missing && D.EX[ln.g]) gk += ln.e * (D.EX[ln.g][0] * 4 + D.EX[ln.g][1] * 4 + D.EX[ln.g][2] * 9); });
      var m = E.checkVals({ k: gk }, { k: tk }); return { si: s.si, st: m.st, got: gk, tgt: tk, reasons: m.reasons };
    });
    if (T.lowBlock) { r.st = 'block'; r.reasons.unshift('السعرات اليدوية أقل من الحد الآمن (' + T.floor + ') بلا تأكيد'); }
    return r;
  };
  E.checkPlan = function (plan, D) {
    var T = plan.targets, days = (plan.days || []).map(function (d) { return E.checkDay(d, T, D); }), st = days.reduce(function (a, d) { return worst(a, d.st); }, 'ok');
    if (T && T.lowBlock) st = 'block';
    return { st: st, days: days, ok: days.filter(function (d) { return d.st === 'ok'; }).length, warn: days.filter(function (d) { return d.st === 'warn'; }).length, block: days.filter(function (d) { return d.st === 'block'; }).length };
  };
  E.explain = function (T, c) {                                 // سطر يشرح الهدف: الصيغة، ومعامل النشاط، والهدف، والحد الأدنى
    var r = Math.round, s = 'الحرق الأساسي ' + r(T.bmr) + ' بمعادلة ' + (T.bmrLabel || 'Mifflin-St Jeor') + (T.ffm ? '، كتلة خالية ' + T.ffm.toFixed(1) + ' كجم' : '') + ' × معامل النشاط ' + T.pal + ' = ' + r(T.tdee);
    if (T.manual) s += '؛ السعرات يدوية من الأخصائي: ' + r(T.kcal);
    else s += (T.goalAdj ? ' ' + (T.goalAdj > 0 ? '+ ' : '− ') + Math.abs(T.goalAdj) + ' للهدف = ' + r(T.calc) : '') + (T.floored ? '، رُفعت إلى الحد الأدنى الآمن ' + T.floor : '');
    return s + '. الحد الأدنى الآمن ' + T.floor + ' سعرة.';
  };
  E.SRC = { usda: 'USDA', avg: 'متوسط مجموعة', item: 'قيمة الصنف', draft: 'مسودة' };
  E.srcOf = function (f, D) {                                   // شارة مصدر القيم: f.src صريح، أو متوسط المجموعة إن طابقت قيمها حصة المجموعة
    if (!f) return 'draft'; if (f.src && E.SRC[f.src]) return f.src; var ex = D && D.EX && D.EX[f.g]; if (!ex || !f.mac) return 'draft';
    var x = f.exv || 1; return [0, 1, 2].every(function (k) { return Math.abs(f.mac[k] - ex[k] * x) < 0.6; }) ? 'avg' : 'item';
  };
  // ================================================ 1.20 المرحلة 5: المسار اليدوي — قيم الحصص، ونقل حصة بين الوجبات مع حفظ الأصناف المختارة
  E.countsVals = function (cn, D) { var v = { c: 0, p: 0, f: 0 }; for (var g = 0; g < 13; g++) { var x = +cn[g] || 0; v.c += x * D.EX[g][0]; v.p += x * D.EX[g][1]; v.f += x * D.EX[g][2]; } v.k = v.c * 4 + v.p * 4 + v.f * 9; return v; };
  E.slotReq = function (slot) { var a = new Array(13).fill(0); (slot.lines || []).forEach(function (l) { if (!l.missing) a[l.g] += l.e; }); return a; };
  E.moveEx = function (plan, d, g, from, to, D) {              // حصة واحدة من المجموعة g: تُنقص من صنف في الوجبة from، وتُضاف للصنف نفسه من المجموعة في الوجبة to (أو يُنقل الصنف نفسه إليها)
    var day = plan.days[d], A = day.slots[from], B = day.slots[to]; if (!A || !B || from === to) return false;
    var li = -1; A.lines.forEach(function (l, i) { if (li < 0 && l.g === g && !l.missing && l.e >= 1) li = i; }); if (li < 0) A.lines.forEach(function (l, i) { if (li < 0 && l.g === g && !l.missing && l.e > 0) li = i; }); if (li < 0) return false;
    var la = A.lines[li], step = Math.min(1, la.e), by = {}; D.foods.forEach(function (f) { by[f.n] = f; });
    var lb = B.lines.filter(function (l) { return l.g === g && !l.missing && l.name === la.name; })[0] || B.lines.filter(function (l) { return l.g === g && !l.missing && !l.bank; })[0], al = plan.client && plan.client.alias;
    la.e = Math.round((la.e - step) * 2) / 2; if (la.e <= 0) A.lines.splice(li, 1); else if (by[la.name]) { la.text = E.lineText(by[la.name], la.e, al); la.manual = true; }
    if (lb) { lb.e += step; lb.manual = true; if (by[lb.name]) lb.text = E.lineText(by[lb.name], lb.e, al); }
    else B.lines.push({ g: g, name: la.name, e: step, text: by[la.name] ? E.lineText(by[la.name], step, al) : la.name, tier: la.tier || 0, bank: false, manual: true });
    A.edited = B.edited = true; E.syncCounts(day); E.dayStats(day, plan.targets, D); return true;
  };
  // ================================================ 1.21 المرحلة 6: المطابقة المرنة (المحرك 3) والبدائل (المحرك 4)
  // مستويات مطابقة وجبة البنك لنصيب الوجبة من الحصص: A مطابقة بالمجموعات • B قريبة: ضمن نسبة المطابقة نفسها على مستوى الوجبة (قرار المالك)
  // C قابلة للتعويض: حتى ضعف النسبة، ويُعوَّض الفرق في باقي اليوم • D غير مناسبة. اللحوم تُقارن بقيمتها من البروتين والدهون لا بدرجتها (الكبسة).
  E.MATCH_AR = { A: 'مطابقة', B: 'قريبة', C: 'قابلة للتعويض', D: 'غير مناسبة' };
  E.mealMatch = function (client, tg, type, D, n) {
    var st = E.state(client, D, {}), tv = E.countsVals(tg, D), tIdx = { B: 0, L: 1, D: 2, S: 3 }[type], out = [];
    st.bank.forEach(function (x) {
      if (tIdx != null && x.b.m && !x.b.m[tIdx]) return; var mv = E.countsVals(x.prof, D), r = E.checkVals(mv, tv), exact = x.prof.every(function (v, g) { return Math.abs(v - (+tg[g] || 0)) < 0.01; });
      var lvl = exact ? 'A' : r.st === 'ok' ? 'B' : r.st === 'warn' ? 'C' : 'D', dv = { k: mv.k - tv.k, c: mv.c - tv.c, p: mv.p - tv.p, f: mv.f - tv.f };
      out.push({ n: x.b.n, lvl: lvl, dv: dv, reasons: r.reasons, prof: x.prof, ings: x.ings.map(function (q) { return { n: q.f.n, g: q.f.g, e: q.e }; }), score: (lvl.charCodeAt(0) - 65) * 1e4 + Math.abs(dv.k) });
    });
    return out.sort(function (a, b) { return a.score - b.score; }).slice(0, n || 12);
  };
  E.placeMeal = function (plan, d, si, m, D) {                  // يضع وجبة البنك في الوجبة، ثم يعوّض الفرق بالمجموعات في باقي وجبات اليوم
    var day = plan.days[d], s = day.slots[si], by = {}, al = plan.client && plan.client.alias; D.foods.forEach(function (f) { by[f.n] = f; });
    var old = E.slotReq(s); s.lines = m.ings.map(function (q) { return { g: q.g, name: q.n, e: q.e, text: by[q.n] ? E.lineText(by[q.n], q.e, al) : q.n, tier: 0, bank: true }; }); s.meal = m.n; s.edited = true; s.flex = m.lvl;
    var diff = old.map(function (v, g) { return (+m.prof[g] || 0) - v; }), res = E.compensate(plan, d, si, diff, D); E.syncCounts(day); E.dayStats(day, plan.targets, D); return res;
  };
  E.compensate = function (plan, d, skip, diff, D) {            // diff[g] > 0: زيادة في الوجبة تُنقص من باقي اليوم؛ < 0: نقص يُضاف. اللحوم تُعامل مجموعة واحدة (2–5)
    var day = plan.days[d], by = {}, al = plan.client && plan.client.alias, res = { done: 0, left: 0 }; D.foods.forEach(function (f) { by[f.n] = f; });
    var pool = function (g) { return g >= 2 && g <= 5 ? [2, 3, 4, 5] : g >= 6 && g <= 8 ? [6, 7, 8] : [g]; }, seen = {};
    diff.forEach(function (dv, g) {
      var P = pool(g), key = P.join(); if (seen[key]) return; seen[key] = 1; var need = 0; P.forEach(function (q) { need += diff[q] || 0; }); need = Math.round(need * 2) / 2; if (Math.abs(need) < 0.5) return;
      day.slots.forEach(function (s, k) { if (k === skip || Math.abs(need) < 0.5) return; s.lines.forEach(function (l) {
        if (Math.abs(need) < 0.5 || l.missing || P.indexOf(l.g) < 0 || !by[l.name]) return;
        var ch = need > 0 ? -Math.min(need, l.e) : Math.min(-need, Math.max(0, E.lim(by[l.name], s.type, D).max - l.e)); ch = Math.round(ch * 2) / 2; if (!ch) return;
        l.e = Math.round((l.e + ch) * 2) / 2; l.manual = true; l.text = E.lineText(by[l.name], l.e, al); need += ch; res.done += Math.abs(ch); s.edited = true;
      }); s.lines = s.lines.filter(function (l) { return l.missing || l.e > 0; }); });
      res.left += Math.abs(need);
    });
    return res;
  };
  // ---- 1.49 مجموعات التدوير الأسبوعي (قرار المالك): أصناف يعلّمها الأخصائي باسم مجموعة؛ المحرك يتنقل بينها ولا يكرر صنفاً قبل أن تمر البقية
  E.rotGap = function (st, f) {
    var D = st.D, cx = st.cx, R = st._rot; if (!R) { R = st._rot = {}; D.foods.forEach(function (x) { if (x.rot && x.on && cx.ok(x) && !cx.avoid[x.n]) (R[x.rot] = R[x.rot] || []).push(x.n); }); }
    var L = R[f.rot]; if (!L || L.length < 2) return 0; var mn = 1e9; L.forEach(function (n) { mn = Math.min(mn, st.useCount[n] || 0); }); return Math.max(0, (st.useCount[f.n] || 0) - mn);
  };
  // ---- 1.49 تبادل البروتين المرن (قرار المالك): البقول وكل اللحوم والأجبان والبيض مجمع واحد؛ التبديل بين أنواعه حر،
  // والفرق في الدهون والكربوهيدرات (من جدول البدائل D.EX: كل 5 جم دهون = حصة دهون، كل 15 جم كارب = حصة نشويات) يُعوَّض في الوجبة نفسها ثم باقي اليوم
  E.FLEXP = [1, 2, 3, 4, 5];
  E.flexDelta = function (og, ng, e, D) {
    var X = D.EX, r = function (v) { return Math.round(v * 2) / 2; };
    return { fat: r((X[ng][2] - X[og][2]) * e / 5), carb: r((X[ng][0] - X[og][0]) * e / 15), kcal: Math.round((X[ng][3] - X[og][3]) * e) };
  };
  E.flexNote = function (dl) {
    var p = []; if (dl.fat > 0) p.push('يُنقص ' + dl.fat + ' حصة دهون'); else if (dl.fat < 0) p.push('يزيد ' + (-dl.fat) + ' حصة دهون');
    if (dl.carb > 0) p.push('يُنقص ' + dl.carb + ' حصة نشويات'); else if (dl.carb < 0) p.push('يزيد ' + (-dl.carb) + ' حصة نشويات');
    return p.length ? p.join(' و') : 'بلا تعويض';
  };
  E.flexAlts = function (line, slotType, plan, D, n) {
    if (E.FLEXP.indexOf(line.g) < 0) return []; var cx = E.ctx(plan.client, D), tIdx = { B: 0, L: 1, D: 2, S: 3 }[slotType], same = E.POOLS[line.g] || [line.g], out = [], perG = {};
    D.foods.filter(function (f) { return E.FLEXP.indexOf(f.g) >= 0 && same.indexOf(f.g) < 0 && f.on && f.m[tIdx] && cx.ok(f) && !cx.avoid[f.n] && f.n !== line.name && !E.fmeta(f).x; })
      .sort(function (a, b) { return (cx.love[b.n] ? 1 : 0) - (cx.love[a.n] ? 1 : 0) || a.o - b.o; })
      .forEach(function (f) { if (out.length >= (n || 12) || (perG[f.g] || 0) >= 3) return; perG[f.g] = (perG[f.g] || 0) + 1; var dl = E.flexDelta(line.g, f.g, line.e, D);
        out.push({ name: f.n, g: f.g, flex: 1, text: E.lineText(f, line.e, plan.client.alias), tier: cx.tierOf(f.n), dl: dl, note: E.flexNote(dl) }); });
    return out;
  };
  E.flexComp = function (plan, d, si, li, dl, D) {            // يعوّض بعد التبديل: الوجبة نفسها أولاً ثم باقي اليوم، بحدود كل وجبة؛ ما لا يُعوَّض يُعاد في left
    var day = plan.days[d], by = E.byName(D), al = plan.client && plan.client.alias, res = { ch: [], left: { fat: 0, carb: 0 } }, me = day.slots[si].lines[li];
    var order = [si].concat(day.slots.map(function (x, k) { return k; }).filter(function (k) { return k !== si; }));
    [['fat', [11]], ['carb', [0, 12, 10]]].forEach(function (pr) {
      var need = dl[pr[0]]; if (!need) return;
      pr[1].forEach(function (g) { order.forEach(function (k) { var s = day.slots[k]; s.lines.forEach(function (l, j) {
        if (Math.abs(need) < 0.5 || l.missing || l.g !== g || l === me || !by[l.name]) return;
        var ch = need > 0 ? -Math.min(need, l.e) : Math.min(-need, Math.max(0, E.lim(by[l.name], s.type, D).max - l.e)); ch = Math.round(ch * 2) / 2; if (!ch) return;
        l.e = Math.round((l.e + ch) * 2) / 2; l.manual = true; l.text = E.lineText(by[l.name], l.e, al); need += ch; s.edited = true; res.ch.push({ type: s.type, g: g, name: l.name, ch: ch });
      }); s.lines = s.lines.filter(function (l) { return l.missing || l.e > 0 || l === me; }); }); });
      res.left[pr[0]] = need;
    });
    E.syncCounts(day); E.dayStats(day, plan.targets, D); return res;
  };
  // البدائل بأنواعها: 1 من المجموعة نفسها بالحصص نفسها • 2 من مجموعة قريبة بكمية تعادل الماكرو الأساسي • 3 بالسعرات نفسها (±10%) — مع فرق السعرات والماكروز وسبب الترشيح
  E.SUBT_AR = { 1: 'المجموعة نفسها', 2: 'مجموعة قريبة', 3: 'السعرات نفسها' };
  E.subs = function (line, slotType, plan, D, n) {
    var by = {}; D.foods.forEach(function (f) { by[f.n] = f; }); var f0 = by[line.name]; if (!f0) return [];
    var cx = E.ctx(plan.client, D), tIdx = { B: 0, L: 1, D: 2, S: 3 }[slotType], m0 = E.lineMacros(f0, line.e), k0 = m0[0] * 4 + m0[1] * 4 + m0[2] * 9, out = [], seen = {}; seen[f0.n] = 1;
    var pm = f0.g >= 2 && f0.g <= 5 ? 1 : f0.g === 11 ? 2 : 0;    // الماكرو الأساسي: بروتين للحوم، دهون للدهون، وإلا الكربوهيدرات
    var ok = function (f) { return f.on && !seen[f.n] && cx.ok(f) && !cx.avoid[f.n] && (tIdx == null || !f.m || f.m[tIdx]); };
    var add = function (f, e, t, why) { e = Math.max(0.5, Math.round(e * 2) / 2); var m = E.lineMacros(f, e), k = m[0] * 4 + m[1] * 4 + m[2] * 9; seen[f.n] = 1; out.push({ type: t, name: f.n, g: f.g, e: e, text: E.lineText(f, e, plan.client.alias), dk: k - k0, dc: m[0] - m0[0], dp: m[1] - m0[1], df: m[2] - m0[2], why: why + (cx.love[f.n] ? '، ويحبه العميل' : '') }); };
    var cands = D.foods.filter(ok).sort(function (a, b) { return (cx.love[b.n] ? 1 : 0) - (cx.love[a.n] ? 1 : 0) || a.o - b.o; });
    var r0 = E.fmeta(f0).r; cands.filter(function (f) { return f.g === f0.g; }).sort(function (a, b) { return (E.fmeta(b).r === r0) - (E.fmeta(a).r === r0); }).slice(0, 4).forEach(function (f) { add(f, line.e, 1, 'من ' + D.groups[f.g] + ' بالحصص نفسها'); });
    (E.POOLS[f0.g] || []).concat(E.SUB[f0.g] || []).filter(function (g, i, a) { return g !== f0.g && a.indexOf(g) === i; }).forEach(function (g) {
      cands.filter(function (f) { return f.g === g; }).slice(0, 2).forEach(function (f) { var u = E.lineMacros(f, 1)[pm], e2 = u > 0 ? Math.max(0.5, Math.round(m0[pm] / u * 2) / 2) : 0, m2 = e2 ? E.lineMacros(f, e2) : null; if (m2 && Math.abs(m2[0] * 4 + m2[1] * 4 + m2[2] * 9 - k0) <= 0.2 * k0) add(f, e2, 2, 'من ' + D.groups[g] + ': كمية تعادل ' + ['الكربوهيدرات', 'البروتين', 'الدهون'][pm]); });
    });
    cands.filter(function (f) { return !seen[f.n] && f.g !== f0.g; }).some(function (f) { var u = E.lineMacros(f, 1), uk = u[0] * 4 + u[1] * 4 + u[2] * 9; if (!(uk > 0)) return false; var e = Math.round(k0 / uk * 2) / 2; if (e < 0.5) return false; var mk = E.lineMacros(f, e), kk = mk[0] * 4 + mk[1] * 4 + mk[2] * 9; if (Math.abs(kk - k0) <= 0.1 * k0 && (pm !== 1 || mk[1] >= 0.7 * m0[1])) add(f, e, 3, 'بالسعرات نفسها تقريباً'); return out.filter(function (x) { return x.type === 3; }).length >= 3; });
    return out.slice(0, n || 12);
  };
  E.applySub = function (plan, d, si, li, sub, D) {
    var s = plan.days[d].slots[si], l = s.lines[li], f = D.foods.filter(function (x) { return x.n === sub.name; })[0]; if (!f) return false;
    l.name = f.n; l.g = f.g; l.e = sub.e; l.text = E.lineText(f, sub.e, plan.client && plan.client.alias); l.manual = true; l.sub = sub.type; delete l.label; s.edited = true; E.syncCounts(plan.days[d]); E.dayStats(plan.days[d], plan.targets, D); return true;
  };
  // تفضيلات العميل على أي خطة قبل الإرسال: أسماء الأصناف المستبعدة أو المرفوضة التي تظهر في نصوص الخطة (محرك أو مكتبة أو جاهزة)
  E.prefScan = function (client, texts, D) {
    var cx = E.ctx(client, D), hits = {}, all = texts.join(' \n ');
    D.foods.forEach(function (f) { if (!f.on) return; var bad = !cx.ok(f) ? 'مستبعد' : cx.avoid[f.n] ? 'لا يحبه العميل' : ''; if (bad && f.n.length > 2 && all.indexOf(f.n) >= 0) hits[f.n] = bad; });
    return Object.keys(hits).map(function (n) { return { n: n, why: hits[n] }; });
  };
  // ================================================ 1.22 المرحلة 7: المسار الجاهز — خريطة نص الخطط الجاهزة إلى أصناف، استبدال المستبعد تلقائياً، والتحويل إلى صيغة المحرك
  // الخريطة حتمية: (1) تصحيح الأخصائي المحفوظ، (2) أطول اسم صنف يظهر في النص، (3) قواعد كلمات مرتبة من الأخص إلى الأعم. ما لا يُعرف يبقى نصاً ويُعلَّم للمراجعة.
  E.TRULES = [
    [/بيصارة|فول مدمس|فول بال|فول /, 'فول مدمس'], [/عدس أصفر|شوربة عدس/, 'عدس أصفر (شوربة)'], [/عدس/, 'عدس مطبوخ'], [/حمص الشام|حمص مسلوق|حمص بال/, 'حمص مسلوق'], [/فاصوليا بيضاء|فاصوليا ناشفة/, 'فاصوليا بيضاء مطبوخة'], [/لوبيا/, 'لوبيا مطبوخة'],
    [/بياض بيض|بياض/, 'بياض بيض'], [/بيض|بيضة|أومليت|عجة/, 'بيضة كاملة'], [/جبن(ة)? قريش|قريش/, 'جبنة قريش'], [/موتزاريلا|موزاريلا/, 'جبنة موزاريلا'], [/جبن(ة)? رومي/, 'جبنة رومي'], [/جبن(ة)? (بيضاء|فيتا|اسطنبولي)|دمياطي/, 'جبنة دمياطي (فيتا)'], [/لبنة/, 'لبنة قليلة الدسم'], [/جبن|جبنة/, 'جبن يحتوي على 3 غم دهون / أونصة أو أقل'],
    [/تونة/, 'تونة معلبة بالماء'], [/سلمون/, 'سلمون'], [/سردين/, 'سمك السردين معلب'], [/جمبري|روبيان/, 'روبيان (جمبري)'], [/بلطي/, 'سمك بلطي مشوي'], [/بوري/, 'سمك بوري مشوي'], [/كنعد/, 'سمك كنعد مشوي'], [/سمك|فيليه/, 'سمك أبيض (هامور)'],
    [/صدور? (فراخ|دجاج)|صدر/, 'صدر دجاج بدون جلد'], [/(فراخ|دجاج) مشوي|ربع فرخة|وراك|ورك/, 'دجاج مشوي بدون جلد'], [/فراخ|دجاج|شيش طاووق/, 'صدر دجاج بدون جلد'], [/ديك رومي/, 'لحم ديك رومي'], [/كبدة|كبد/, 'لحم كبد أو قلوب (مصدر عالٍ بالكوليسترول)'],
    [/لحم مفروم|كفتة|برجر منزلي/, 'لحم مفروم (≤10% دهن)'], [/لحم|ستيك|بتلو|كباب/, 'لحم بقري قليل الدهن'],
    [/زبادي يوناني/, 'زبادي يوناني خالي الدسم'], [/زبادي/, 'زبادي سادة قليل الدسم'], [/رايب|لبن رائب/, 'لبن رائب قليل الدسم'], [/لبن|حليب/, 'حليب قليل الدسم'],
    [/عيش|خبز|رغيف|توست|شامي/, 'خبز عربي صغير'], [/أرز بني|رز بني/, 'أرز بني'], [/أرز|رز/, 'أرز أبيض'], [/مكرونة|معكرونة|باستا/, 'معكرونة مطبوخة'], [/فريك|برغل/, 'برغل مطبوخ'], [/شوفان/, 'شوفان جاف'], [/بطاطا|بطاطس حلوة/, 'بطاطا حلوة مسلوقة'], [/بطاطس/, 'بطاطس مسلوقة'], [/ذرة/, 'ذرة حلوة مسلوقة'], [/كينوا/, 'كينوا مطبوخة'], [/كسكس/, 'كسكس مطبوخ'],
    [/بامية/, 'بامية مطبوخة'], [/ملوخية/, 'ملوخية مطبوخة'], [/كوسة|كوسا/, 'كوسا'], [/باذنجان|بتنجان/, 'باذنجان'], [/سبانخ/, 'سبانخ'], [/بروكلي/, 'بروكلي'], [/قرنبيط/, 'قرنبيط (زهرة) مطبوخ'], [/جزر/, 'جزر'], [/فاصوليا خضراء/, 'فاصوليا خضراء'], [/سلطة|خضار|خيار|طماطم|جرجير|خس|فلفل/, 'سلطة خضراء (خيار وطماطم وخس)'],
    [/حمص/, 'حمص مسلوق'], [/توت/, 'توت أسود أو أحمر'], [/كنتالوب|كانتلوب/, 'شمام (كانتلوب)'], [/مانج/, 'مانجو'], [/قراصيا|برقوق مجفف/, 'برقوق مجفف (برون)'], [/أناناس/, 'أناناس طازج'], [/بسكويت/, 'بسكويت خالي الدسم'], [/كيك/, 'كيك سادة بدون كريما'],
    [/يوسفي|يوسف أفندي/, 'يوسفي (مندرين)'], [/برتقال/, 'برتقال'], [/تفاح/, 'تفاح'], [/موز/, 'موز'], [/جوافة/, 'جوافة'], [/عنب/, 'عنب'], [/فراولة/, 'فراولة'], [/مانجو/, 'مانجو'], [/بطيخ/, 'بطيخ'], [/كمثرى/, 'كمثرى'], [/خوخ/, 'خوخ'], [/رمان/, 'رمان'], [/كيوي/, 'كيوي'], [/تمر|بلح/, 'تمر'], [/شمام|كانتلوب/, 'شمام'], [/فاكهة/, 'تفاح'],
    [/زيت زيتون/, 'زيت زيتون'], [/زيت/, 'زيت (الذرة، عباد الشمس، الصويا)'], [/طحينة/, 'طحينة'], [/زبدة فول سوداني/, 'زبدة الفول السوداني (دهون)'], [/فول سوداني|سوداني/, 'فول سوداني'], [/لب قرع|لب سوري|بذور/, 'بذور اليقطين أو عباد الشمس'], [/لوز/, 'لوز'], [/عين جمل|جوز/, 'جوز'], [/مكسرات/, 'مكسرات مخلوطة (50% فستق)'], [/أفوكادو/, 'أفوكادو'], [/زيتون/, 'زيتون أخضر'], [/زبدة/, 'زبدة'], [/سمن/, 'سمن بلدي'],
    [/عسل/, 'عسل'], [/مربى/, 'مربى'], [/سكر/, 'سكر أبيض']
  ];
  E.mapText = function (t, D, over) {
    t = String(t || ''); if (over && over[t]) return { n: over[t], conf: 'manual' }; var by = {}; D.foods.forEach(function (f) { if (f.on) by[f.n] = f; });
    var best = ''; Object.keys(by).forEach(function (n) { if (n.length > best.length && n.length >= 3 && t.indexOf(n) >= 0) best = n; }); if (best) return { n: best, conf: 'name' };
    var u = t.replace(/\([^)]*\)/g, ' '); for (var i = 0; i < E.TRULES.length; i++) if (E.TRULES[i][0].test(u) && by[E.TRULES[i][1]]) return { n: E.TRULES[i][1], conf: 'rule' };
    return null;
  };
  var PLK = { S: 0, Lg: 1, Meat: 3, Mi: 7, V: 9, F: 10, Ft: 11, O: 12 }, poolOf = function (g) { return g >= 2 && g <= 5 ? [2, 3, 4, 5] : g >= 6 && g <= 8 ? [6, 7, 8] : [g]; };
  var typeOf = function (l) { return /إفطار|فطور/.test(l) ? 'B' : /غداء|غدا/.test(l) ? 'L' : /عشاء|عشا/.test(l) ? 'D' : /سحور/.test(l) ? 'D' : 'S'; };
  E.fromDoc = function (doc, client, D, over) {                 // خطة جاهزة (مكتبة الأنظمة) ← خطة بصيغة المحرك: تُعدَّل وتُفحص مثل غيرها
    var T = E.targets(client, D), cx = E.ctx(client, D), by = {}, al = client.alias, rep = [], unk = {}; D.foods.forEach(function (f) { by[f.n] = f; });
    var days = []; for (var d = 0; d < 7; d++) {
      var src = doc.days[d % doc.days.length], slots = src.m.map(function (m, si) {
        var lines = m.it.map(function (t) { var mp = E.mapText(t, D, over), f = mp && by[mp.n]; if (!f) unk[t] = 1; return { g: f ? f.g : 12, name: f ? f.n : '', e: 0, text: t, tier: 0, bank: false, ready: 1, map: mp ? mp.conf : 'none' }; });
        Object.keys(m.g || {}).forEach(function (k) {
          var G = PLK[k], v = +m.g[k] || 0; if (G == null || !(v > 0)) return; var P = poolOf(G), ls = lines.filter(function (l) { return l.name && P.indexOf(l.g) >= 0; });
          if (!ls.length) { lines.push({ g: G, name: '', e: v, text: '(' + D.groups[G] + ': ' + v + ' حصة)', tier: 0, bank: false, ready: 1, map: 'none' }); return; }
          var each = Math.floor(v / ls.length * 2) / 2, rest = v - each * ls.length; ls.forEach(function (l, i) { l.e += each + (i === 0 ? rest : 0); });
        });
        lines.forEach(function (l) { var f = by[l.name]; if (!f || !(l.e > 0)) return; if (!cx.ok(f) || cx.avoid[f.n]) {
          var tmp = { client: client, targets: T }, alt = E.subs(l, typeOf(m.l), tmp, D, 6).filter(function (x) { return x.type === 1; })[0] || E.subs(l, typeOf(m.l), tmp, D, 6)[0];
          if (alt) { rep.push({ d: d, was: l.text, now: alt.text, why: !cx.ok(f) ? 'مستبعد' : 'لا يحبه العميل' }); l.was = l.text; l.name = alt.name; l.g = alt.g; l.e = alt.e; l.text = alt.text; l.auto = 1; }
        } });
        return { si: si, name: m.l, type: typeOf(m.l), pct: 0, kcal: PL_mk(m), target: 0, meal: '', lines: lines, time: m.time || '', req: null };
      });
      var dy = { day: d, name: D.days[d], counts: new Array(13).fill(0), short: [], slots: slots, custom: true, fromReady: 1 }; E.syncCounts(dy); dy.counts = dy.req.slice(); days.push(E.dayStats(dy, T, D));
    }
    var plan = { client: client, targets: T, days: days, meals: doc.days[0].m.length, version: 1, generated: new Date().toISOString(), base: { counts: days[0].counts.slice(), manual: true, auto: days[0].counts.slice() }, phr: E.pickPhrases(D.phrases || [], D.tips || [], 9, 1), fromReady: { id: doc.id, title: doc.title }, replaced: rep, unmapped: Object.keys(unk) };
    return plan;
  };
  var PL_mk = function (m) { var k = 0, K = { S: 80, Lg: 100, Meat: 55, Mi: 90, V: 25, F: 60, Ft: 45, O: 60 }; Object.keys(m.g || {}).forEach(function (x) { k += (+m.g[x] || 0) * (K[x] || 0); }); return k; };
  // ================================================ 1.23 المرحلة 8: شكل الأسبوع وصيام السنّة
  E.fixWeek = function (plan, D) {                              // ثابت: اليوم الأول نفسه كل أيام الأسبوع (الأسماء كما هي)
    var d0 = plan.days[0]; plan.days = plan.days.map(function (d, i) { if (!i) return d; var c = JSON.parse(JSON.stringify(d0)); c.day = d.day; c.name = d.name; return E.dayStats(c, plan.targets, D); }); plan.week = 'fixed'; return plan;
  };
  // صيام الاثنين والخميس (قرار المالك): بالسعرات نفسها؛ حصص اليوم تُوزَّع على وجبات الصيام بالنسب (أكبر باقٍ، أنصاف حصص) مع حفظ أصناف اليوم نفسها
  E.FAST_DAYS = [1, 4];
  E.FASTP = { 1: [['الفطور', 'L', 0.45], ['وجبة خفيفة', 'S', 0.2], ['السحور', 'D', 0.35]], 2: [['وجبة خفيفة', 'S', 0.1], ['الفطور', 'L', 0.4], ['وجبة خفيفة', 'S', 0.15], ['السحور', 'D', 0.35]] };
  E.sunnahDay = function (plan, d, pat, D, pcts) {
    var day = plan.days[d], P = (E.FASTP[pat] || E.FASTP[1]).map(function (x, i) { return [x[0], x[1], pcts && pcts[i] != null ? +pcts[i] : x[2]]; }), sum = P.reduce(function (a, x) { return a + x[2]; }, 0) || 1;
    var src = []; day.slots.forEach(function (s) { s.lines.forEach(function (l) { if (!l.missing) src.push(JSON.parse(JSON.stringify(l))); }); });
    var slots = P.map(function (x, i) { return { si: i, name: x[0], type: x[1], pct: x[2] / sum, kcal: 0, target: plan.targets ? plan.targets.kcal * x[2] / sum : 0, meal: '', lines: [], time: '', req: null, fast: 1 }; });
    for (var g = 0; g < 13; g++) {
      var ls = src.filter(function (l) { return l.g === g; }), tot = Math.round(ls.reduce(function (a, l) { return a + l.e; }, 0) * 2); if (!tot) continue;
      var raw = slots.map(function (s) { return tot * s.pct; }), h = raw.map(Math.floor), left = tot - h.reduce(function (a, v) { return a + v; }, 0);
      raw.map(function (v, i) { return [v - h[i], i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, left).forEach(function (x) { h[x[1]]++; });
      var q = ls.map(function (l) { return { l: l, r: Math.round(l.e * 2) }; }), qi = 0;
      h.forEach(function (need, si) { while (need > 0 && qi < q.length) { var take = Math.min(need, q[qi].r), l = q[qi].l, ex = slots[si].lines.filter(function (x) { return x.name === l.name; })[0], e = take / 2;
        if (ex) ex.e += e; else slots[si].lines.push(Object.assign({}, l, { e: e })); need -= take; q[qi].r -= take; if (!q[qi].r) qi++; } });
    }
    var by = {}; D.foods.forEach(function (f) { by[f.n] = f; }); slots.forEach(function (s) { s.lines.forEach(function (l) { if (by[l.name]) l.text = E.lineText(by[l.name], l.e, plan.client && plan.client.alias); }); });
    day.slots = slots; day.fast = 'sunnah'; day.fastPat = pat; E.syncCounts(day); return E.dayStats(day, plan.targets, D);
  };
  E.applyWeek = function (plan, mode, pat, D, pcts) { if (mode === 'fixed') E.fixWeek(plan, D); if (mode === 'fast') { E.FAST_DAYS.forEach(function (d) { if (plan.days[d]) E.sunnahDay(plan, d, pat === 2 ? 2 : 1, D, pcts); }); plan.week = 'fast'; plan.fastPat = pat; } return plan; };
  // ================================================ 1.26 طريقة الحمية بالبدائل (قرار المالك: المسار الافتراضي الجديد)
  // الجدول التركيبي = client.baseCounts (حصص صحيحة)، وجدول التوزيع = client.mealDist[وجبة][مجموعة] يتجاوز التوزيع الآلي متى طابق مجموعه الحصص.
  E.ADEQ = { ok: [95, 105], warn: [90, 110] };               // نسبة الملاءمة الخضراء 95–105% للطاقة وكل ماكرو (قرار المالك)
  E.adequacy = function (v, t) { var a = t > 0 ? v / t * 100 : 0; return { pct: a, st: a >= E.ADEQ.ok[0] && a <= E.ADEQ.ok[1] ? 'ok' : a >= E.ADEQ.warn[0] && a <= E.ADEQ.warn[1] ? 'warn' : 'block' }; };
  E.mealDistOk = function (client, meals, D) {
    var md = client.mealDist, cn = client.baseCounts; if (!md || !cn || cn.length !== 13) return null; var sl = E.slots(meals, D); if (md.length !== sl.length) return null;
    for (var g = 0; g < 13; g++) { var s = 0; for (var k = 0; k < md.length; k++) { var v = +md[k][g] || 0; if (v && !sl[k].active) return null; s += v; } if (Math.abs(s - (+cn[g] || 0)) > 1e-9) return null; }
    return md.map(function (r) { return r.map(Number); });
  };
  // 2.93: تفضيلات التوزيع المقترح مرنة (Soft Constraints) — غرامة بوحدة (سعرة)² لكل حصة فوق التفضيل، لا منع. Infinity = منع (للمقارنة فقط).
  // pref: [وجبة رئيسية، سناك]. هذه أرقام ضبط لترتيب الاقتراح، لا قواعد سريرية؛ الأخصائي يعدّل التوزيع دائماً.
  E.distSoft = { on: true, pref: { starch: [5, 1], fat: [4, 2], veg: 3, other: 2 }, w: { over: 6400, snackLegVeg: 2500, dairyMix: 4000 } };
  E.suggestDist = function (counts, meals, D) {      // اقتراح التوزيع (الأخصائي يعدّله)؛ ما لم يتسع في سقوف الوجبات يُضاف إلى الوجبة المناسبة فيطابق المجموع الجدول التركيبي دائماً
    var cn = counts.map(Number), al = E.allocateDay(cn, 0, meals, D, 1, true), ps = al.perSlot.map(function (r) { return r.map(function (v) { return Math.round(v); }); }), sl = E.slots(meals, D);
    for (var g = 0; g < 13; g++) { var sum = ps.reduce(function (a, r) { return a + r[g]; }, 0), left = Math.round(cn[g] || 0) - sum; if (!left) continue;
      var pref = g >= 2 && g <= 5 ? ['L', 'D', 'B'] : g === 10 ? ['S', 'B'] : g >= 6 && g <= 8 ? ['B', 'S'] : ['L', 'B', 'D'], k = -1;
      pref.some(function (t) { sl.forEach(function (q) { if (k < 0 && q.active && q.type === t) k = q.i; }); return k >= 0; }); if (k < 0) sl.forEach(function (q) { if (k < 0 && q.active) k = q.i; });
      if (left > 0) { var el = sl.filter(function (q) { return q.active && (q.type !== 'S' || g === 10 || g === 11 || (g >= 6 && g <= 8) || g === 12); }); if (!el.length) el = sl.filter(function (q) { return q.active; });      // ما لم يتسع يُوزَّع على الوجبات المناسبة بنسبة حصة كل وجبة (أكبر باقٍ)، لا في وجبة واحدة
        var tw = el.reduce(function (a, q) { return a + (q.pct || 0.01); }, 0), raw = el.map(function (q) { return left * (q.pct || 0.01) / tw; }), fl = raw.map(Math.floor), rem = left - fl.reduce(function (a, b) { return a + b; }, 0);
        raw.map(function (x, i) { return [x - fl[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, rem).forEach(function (x) { fl[x[1]]++; }); el.forEach(function (q, i) { ps[q.i][g] += fl[i]; }); left = 0; } else { for (var i = ps.length - 1; i >= 0 && left < 0; i--) { var take = Math.min(ps[i][g], -left); ps[i][g] -= take; left += take; } } }
    (function () {      // 2.47: الخطة = التوزيع، فيُقترح نوع لحوم واحد لكل وجبة ما أمكن (حصص لحوم كل وجبة ومجموع كل نوع في اليوم كما هما؛ الأخصائي يعدّل)
      var MG = [2, 3, 4, 5], rem = {}, need = {}; MG.forEach(function (g) { rem[g] = ps.reduce(function (a, r) { return a + (+r[g] || 0); }, 0); });
      var act = sl.filter(function (q) { return q.active && ps[q.i]; }); act.forEach(function (q) { need[q.i] = MG.reduce(function (a, g) { return a + (+ps[q.i][g] || 0); }, 0); });
      act.slice().sort(function (x, y) { return need[y.i] - need[x.i]; }).forEach(function (q) {
        var n = need[q.i], order = q.type === 'B' || q.type === 'S' ? [4, 3, 2, 5] : [2, 3, 4, 5]; MG.forEach(function (g) { ps[q.i][g] = 0; }); if (!(n > 0)) return;
        while (n > 1e-9) { var g = -1; order.some(function (k) { if (rem[k] >= n - 1e-9) { g = k; return true; } return false; }); if (g < 0) order.forEach(function (k) { if (rem[k] > 1e-9 && (g < 0 || rem[k] > rem[g])) g = k; }); if (g < 0) break;
          var t = Math.min(n, rem[g]); ps[q.i][g] += t; rem[g] -= t; n -= t; }
      });
    })();
    var nG = function (r) { var n = 0; r.forEach(function (v) { if (v > 0) n++; }); return n; }, capOf = function (q) { return q.type === 'S' ? 3 : 5; };      // لا وجبة أطول من حدها (سناك 3 أصناف، الرئيسية 5): تُنقل أصغر مجموعة إلى وجبة رئيسية فيها متسع
    sl.forEach(function (q) { var guard = 0; while (q.active && nG(ps[q.i]) > capOf(q) && guard++ < 6) {
      var g0 = -1; ps[q.i].forEach(function (v, g) { if (v > 0 && !(g >= 2 && g <= 5) && (g0 < 0 || v < ps[q.i][g0])) g0 = g; }); if (g0 < 0) break;
      var dst = -1; sl.forEach(function (o) { if (dst < 0 && o.active && o.i !== q.i && o.type !== 'S' && (ps[o.i][g0] > 0 || nG(ps[o.i]) < capOf(o))) dst = o.i; }); if (dst < 0) break;
      ps[dst][g0] += ps[q.i][g0]; ps[q.i][g0] = 0; } });
    // Move an existing exchange, never create one or empty another meal.
    sl.filter(function(q){return q.active&&!ps[q.i].some(Boolean);}).forEach(function(q){
      var order=q.type==='S'?[10,7,6,8,0,9,1,2,3,4,5]:[0,1,2,3,4,5,7,6,8,10,9];
      order.some(function(g){
        var donor=ps.filter(function(r){return r[g]>=1&&r.reduce(function(a,b){return a+b;},0)>=2;})[0];
        if(!donor)return false;
        donor[g]--; ps[q.i][g]++; return true;
      });
    });
    // Refine generated suggestions only (never a specialist's own grid): moves one exchange between meals to reduce the kcal gap
    // against the meal shares. Preferences per meal are soft (E.distSoft): a move pays a penalty, never a ban. Hard rules
    // (allergies, exclusions, safety) live in food selection and E.checkPlan, not here.
    var SF = E.distSoft, act = sl.filter(function (q) { return q.active; }), total = E.countsVals(cn, D).k;
    var gap = sl.map(function (q) { return E.countsVals(ps[q.i], D).k - total * q.pct; });
    var unit = D.EX.map(function (x) { return 4 * (x[0] + x[1]) + 9 * x[2]; });
    var mul = function (w, x) { return x > 0 ? w * x : 0; };
    var pen = function (r, t) { var P = SF.pref, W = SF.w, s = t === 'S' ? 1 : 0, v = 0;
      v += mul(W.over, r[0] - P.starch[s]) + mul(W.over, r[11] - P.fat[s]) + mul(W.over, r[9] - P.veg);
      [1, 6, 7, 8, 10].forEach(function (g) { v += mul(W.over, r[g] - P.other); });
      if (s) v += mul(W.snackLegVeg, r[1] + r[9]);
      v += mul(W.dairyMix, (r[6] > 0) + (r[7] > 0) + (r[8] > 0) - 1);
      return v; };
    for (var pass = 0; SF.on && pass < 48; pass++) {
      var best = null, gain = 0;
      act.forEach(function (from) {
        var a = ps[from.i]; if (gap[from.i] <= 0 || a.reduce(function (x, y) { return x + y; }, 0) <= 1) return;
        act.forEach(function (to) {
          var b = ps[to.i]; if (gap[to.i] >= 0) return;
          [0, 6, 7, 8, 10, 11, 1, 9].forEach(function (g) {
            if (a[g] < 1 || (!b[g] && nG(b) >= capOf(to))) return;
            var k = unit[g], fit = 2 * k * (gap[from.i] - gap[to.i] - k);
            var a2 = a.slice(), b2 = b.slice(); a2[g]--; b2[g]++;
            var dp = pen(a2, from.type) + pen(b2, to.type) - pen(a, from.type) - pen(b, to.type), net = fit - dp;
            if (net > gain) { gain = net; best = [from.i, to.i, g]; }
          });
        });
      });
      if (!best) break;
      ps[best[0]][best[2]]--; ps[best[1]][best[2]]++; gap[best[0]] -= unit[best[2]]; gap[best[1]] += unit[best[2]];
    }
    return ps;
  };      // اقتراح التوزيع (الأخصائي يعدّله)
  // ---- بناء الخطة من الجدول التركيبي وجدول التوزيع مباشرة (طريقة البدائل): كل خانة (وجبة × مجموعة) = صنف من أطعمة «زنها» بحصصها بالضبط
  E.EQV_ORDER = [2, 3, 4, 5, 1, 0, 6, 7, 8, 9, 10, 11, 12];   // البروتين أولاً ثم النشويات والألبان والخضار والفاكهة والدهون
  var EQV_POP = null;
  E.eqvCands = function (client, g, type, D, cx, e) {           // ترتيب حتمي: يحبه العميل، ثم الأنسب للوجبة، ثم الأشيع في بنك الوجبات، ثم ما تتسع حصته كاملة
    cx = cx || E.ctx(client, D); var tIdx = { B: 0, L: 1, D: 2, S: 3 }[type];
    if (!EQV_POP) { EQV_POP = {}; (D.bank || []).forEach(function (b) { (b.ing || []).forEach(function (ig) { EQV_POP[ig.n] = (EQV_POP[ig.n] || 0) + 1; }); }); }
    var fit = function (f) { if (g >= 2 && g <= 5) { if (R_PROC.test(f.n)) return -3; if (type === 'B' || type === 'S') return R_BD.test(f.n) ? 2 : -1; return R_MEAT.test(f.n) ? 2 : R_BD.test(f.n) ? -1 : 0; } return 0; };
    var bud = +client.budget || 2, life = client.life || 'home', exo = !!client.exotic, cz = client.cuisine || '';      // تفضيلات نمط الوجبات (الميزانية، الشائع، التحضير، المطبخ) كما في المحرك السابق
    var pref = function (f) { var m = E.fmeta(f); if (cx.love[f.n]) return true; if (m.x && !exo) return false; if (bud === 1 && m.cost >= 3) return false; if ((life === 'quick' || life === 'travel') && type !== 'L' && m.prep >= 2) return false; return true; };
    var base = D.foods.filter(function (f) { return f.on && f.g === g && cx.ok(f) && !cx.avoid[f.n] && (!f.m || tIdx == null || f.m[tIdx]); }), pf = base.filter(pref);
    return (pf.length ? pf : base)
      .map(function (f) { var m0 = E.fmeta(f), czs = cz && m0.cz && m0.cz !== 'both' ? (m0.cz === cz ? 1.5 : -3) : 0, bs = bud === 1 ? -(m0.cost - 1) * 1.2 : bud === 3 && m0.cost >= 3 ? 0.3 : 0, whole = e ? (E.lim(f, type, D).max + 1e-9 >= e ? 1 : 0) : 0, pn = cx.pan && cx.pan[type] && cx.pan[type].f[f.n]; return { f: f, t: cx.tierOf(f.n), s: czs + bs + (pn === 'h' ? 12 : pn === 'c' ? 8 : 0) + (cx.love[f.n] ? 10 : 0) + 2 * fit(f) + Math.min(6, EQV_POP[f.n] || 0) + 8 * whole - 0.3 * ((f.cost || 2) - 1) }; })
      .sort(function (a, b) { return (a.t === 2) - (b.t === 2) || b.s - a.s || (a.f.o || 0) - (b.f.o || 0); }).map(function (x) { return x.f; });
  };
  // ---- 1.37 المفضلات (قرار المالك): نسبة من وجبات الأسبوع (افتراضي 80%، بين 50 و90) من وجبات العميل المفضلة بنوعها، وحد تكرار للوجبة (افتراضي مرتان أسبوعياً)
  // تُحسب الوجبة فقط إذا اجتازت: البنك المسموح (الاستبعاد والحساسية والحالة الصحية عبر E.state)، نوع الوجبة، noBank للنوع، وألا تتجاوز حصص الخانة. ما لا تكفيه المفضلات يُكمَل من بنك الوجبات حتى النسبة
  E.FAV = { pct: 80, min: 50, max: 90, rep: 2 };
  E.favCfg = function (client) { var p = +client.favPct, r = +client.favRep; return { pct: client.favPct == null || client.favPct === '' || isNaN(p) ? E.FAV.pct : Math.max(E.FAV.min, Math.min(E.FAV.max, Math.round(p))), rep: r >= 1 ? Math.min(7, Math.round(r)) : E.FAV.rep }; };      // خارج 50–90 يُقصّ إلى الحد
  E.favFit = function (x, row, type, D) {      // تُكيَّف كميات الوجبة على حصص الخانة نفسها (مجموعة بمجموعة؛ 2.47: كل نوع لحوم مجموعة مستقلة كما في التوزيع): لا زيادة ولا نقص، وما لا تغطيه الوجبة تكمله الأصناف
    var pool = function (g) { return String(g); }, need = {}, have = {}, rs = 0, cov = 0, rem = row.map(function (v) { return +v || 0; });
    rem.forEach(function (v, g) { rs += v; need[pool(g)] = (need[pool(g)] || 0) + v; });
    x.ings.forEach(function (q) { var k = pool(q.f.g); (have[k] = have[k] || []).push(q); });
    var out = [], ok = true;
    Object.keys(have).forEach(function (k) {
      var L = have[k], tot = need[k] || 0, sum0 = L.reduce(function (a, q) { return a + q.e; }, 0); if (!ok) return; if (tot < 0.5 * L.length - 1e-9) { ok = false; return; }
      var es = L.map(function (q) { return Math.max(0.5, Math.round(tot * q.e / sum0 * 2) / 2); }), diff = Math.round((tot - es.reduce(function (a, b) { return a + b; }, 0)) * 2) / 2, big = es.indexOf(Math.max.apply(null, es));
      es[big] += diff; if (es[big] < 0.5) { ok = false; return; }
      L.forEach(function (q, i) { if (E.lim(q.f, type, D).max + 1e-9 < es[i]) ok = false; out.push({ n: q.f.n, g: q.f.g, e: es[i] }); });
      cov += tot; rem.forEach(function (v, g) { if (pool(g) === k) rem[g] = 0; });
    });
    if (!ok || !rs || cov / rs < 0.5) return null;
    return { ings: out, rem: rem };
  };
  E.favInit = function (client, D, cx, total, elig) {
    var cfg = E.favCfg(client), fav = {}, nb = client.noBank || {}; (client.favMeals || []).forEach(function (n) { fav[n] = 1; });
    var st = E.state(client, D, {}), allowed = {}; st.bank.forEach(function (x) { allowed[x.b.n] = x; });
    var favN = Object.keys(fav), pan = cx.pan && Object.keys(cx.pan).some(function (t) { return cx.pan[t] && Object.keys(cx.pan[t].f || {}).length; });
    var src = favN.length ? 'meals' : pan ? 'pantry' : 'none', target = Math.round(total * cfg.pct / 100);
    var fnv = function (t) { var h = 2166136261; String(t).split('').forEach(function (ch) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }); return h >>> 0; };
    var flag = {}, order = []; (elig || []).forEach(function (L, d) { var m = L.length; L.forEach(function (si, k) { order.push([d, L[(k + d) % m]]); }); });
    order.forEach(function (x, j) { if (Math.floor((j + 1) * target / Math.max(1, total)) > Math.floor(j * target / Math.max(1, total))) flag[x[0] + '_' + x[1]] = 1; });
    var P = { flags: 0, cfg: cfg, src: src, total: total, target: src === 'meals' ? target : 0, fav: 0, bank: 0, seen: 0, uses: {}, why: {}, favN: favN.length,
      excluded: favN.filter(function (n) { return !allowed[n]; }) };
    P.tryPlace = function (d, s, row, hasPicks) {   // يعيد { n, kind:'fav'|'bank', ings, rem } أو null
      if (src !== 'meals') return null; P.seen++;
      var fl = !!flag[d + '_' + s.i]; if (fl) P.flags++; var must = total - P.seen + 1 <= target - P.fav - P.bank, want = fl || P.flags > P.fav + P.bank || must;      // خانات موزعة على الأسبوع (تتبدل الوجبة المتروكة كل يوم)، ويُعوَّض ما تعذّر في الخانة التالية
      if (!want) return null; if (hasPicks) { P.why.picks = (P.why.picks || 0) + 1; return null; }
      var tIdx = { B: 0, L: 1, D: 2, S: 3 }[s.type]; if (nb[s.type]) { P.why.nobank = (P.why.nobank || 0) + 1; return null; }
      var pick = function (onlyFav) { var best = null, reason = onlyFav ? 'none' : 'bankfit';
        st.bank.forEach(function (x) {
          if (!!fav[x.b.n] !== onlyFav) return; if (x.b.m && !x.b.m[tIdx]) return; if (reason === 'none') reason = 'fit';
          var fit = E.favFit(x, row, s.type, D); if (!fit) return; if ((P.uses[x.b.n] || 0) >= cfg.rep) { if (reason === 'fit') reason = 'rep'; return; }
          var cov = fit.ings.length, sc = -(P.uses[x.b.n] || 0) * 10 + cov + (fnv(x.b.n + '|' + d) % 7) / 10;
          if (!best || sc > best.sc) best = { x: x, fit: fit, sc: sc };
        });
        return best || reason; };
      // لنوع له مفضلات: تُؤجَّل الخانة لمفضلة لاحقة، والبنك فقط حين لا يبقى غيره لبلوغ النسبة
      var b = pick(true), kind = 'fav';
      if (typeof b === 'string') { var typed = favN.some(function (n) { var x = allowed[n]; return x && (!x.b.m || x.b.m[tIdx]); }); P.why[typed ? b : 'none_' + s.type] = (P.why[typed ? b : 'none_' + s.type] || 0) + 1; if (typed && !must) return null; b = pick(false); kind = 'bank'; if (typeof b === 'string') { P.why.bankfit = (P.why.bankfit || 0) + 1; return null; } }
      P.uses[b.x.b.n] = (P.uses[b.x.b.n] || 0) + 1; if (kind === 'fav') P.fav++; else P.bank++;
      return { n: b.x.b.n, kind: kind, rem: b.fit.rem, ings: b.fit.ings };
    };
    return P;
  };
  E.favReport = function (plan, client, D) {        // ملخص المفضلات من الخطة الفعلية (للوحة الجودة وملاحظات الأخصائي)
    var P = plan.favInfo || {}, cfg = E.favCfg(client), cx = E.ctx(client, D), tot = 0, fav = 0, bank = 0, pan = 0, seen = {}, rep = 0, TY = { B: 'الإفطار', L: 'الغداء', D: 'العشاء', S: 'السناك' };
    (plan.days || []).forEach(function (dy) { (dy.slots || []).forEach(function (s) {
      if (!s.lines || !s.lines.length) return; tot++; if (s.fav === 'fav') fav++; else if (s.fav === 'bank' || s.bank) bank++;
      var pf = cx.pan && cx.pan[s.type] && cx.pan[s.type].f; if (pf && s.fav !== 'fav') { var k = s.lines.filter(function (l) { return pf[l.name]; }).length; if (k && k * 2 >= s.lines.length) pan++; }
      var sig = s.meal || s.lines.map(function (l) { return l.name; }).sort().join('+'); if (seen[sig]) rep++; seen[sig] = 1; }); });
    var src = P.src || ((client.favMeals || []).length ? 'meals' : 'none'), used = src === 'meals' ? fav : src === 'pantry' ? pan : 0, pct = tot ? Math.round(used / tot * 100) : 0, notes = [];
    if (src === 'none') notes.push('لا مفضلات مسجّلة للعميل: الخطة من الأصناف المناسبة دون نسبة مفضلات.');
    else if (pct < cfg.pct) {
      var w = P.why || {}, r = [];
      Object.keys(TY).forEach(function (t) { if (w['none_' + t]) r.push('لا مفضلات مسموحة لـ' + TY[t]); });
      if ((P.excluded || []).length) r.push('مفضلات مستبعدة بالحساسية أو الحالة الصحية أو ما لا يحبه: ' + P.excluded.slice(0, 4).join('، '));
      if (w.fit) r.push('مفضلات لا تتسع لها حصص الوجبة (' + w.fit + ')'); if (w.rep) r.push('بلغت حد التكرار ' + cfg.rep + ' مرات أسبوعياً (' + w.rep + ')');
      if (w.nobank) r.push('وجبات البنك معطّلة لهذا النوع في بيانات العميل (' + w.nobank + ')'); if (w.picks) r.push('أصناف اخترتها يدوياً لها الأولوية (' + w.picks + ')');
      if (src === 'pantry') r.push('مفضلات العميل أصناف لا وجبات (مسار التفصيل): تُفضَّل الأصناف تلقائياً');
      notes.push('تعذّر بلوغ نسبة المفضلات ' + cfg.pct + '% (المحقق ' + pct + '%)' + (r.length ? ': ' + r.join('؛ ') : '') + '.');
    }
    return { src: src, pct: pct, want: cfg.pct, rep: cfg.rep, fav: used, bank: bank, total: tot, repeated: rep, notes: notes };
  };
  E.eqvPlan = function (client, D, opt) {
    opt = opt || {}; var meals = +client.meals || 5, T = E.targets(client, D), cx = E.ctx(client, D), sl = E.slots(meals, D), al = client.alias;
    var bc = client.baseCounts && client.baseCounts.length === 13 && client.baseCounts.some(function (x) { return +x > 0; }), cn0 = bc ? client.baseCounts.map(Number) : E.baseSuggestion(client, D).counts.slice(), defs = (client.eqvDays && client.eqvDays.length ? client.eqvDays : [{ cn: cn0, md: client.mealDist, picks: client.eqvPicks, bank: client.eqvBank }]).map(function (x) {      // 1.27: أيام متعددة، لكل يوم جدوله وتوزيعه واختياراته
      var c2 = (x.cn || cn0).map(Number), md2 = E.mealDistOk({ baseCounts: c2, mealDist: x.md }, meals, D) || E.suggestDist(c2, meals, D); return { cn: c2, md: md2, picks: x.picks || {}, bank: x.bank || {} }; });
    var week = client.eqvWeek || [], days = [], seed = opt.seed || 0;
    var sched = client.v2 && E.weekSchedule ? E.weekSchedule(client, D, cx) : null;      // التفصيل على المقاس: بروتين الغداء لكل يوم (دجاج/لحم/سمك) بلا تكرار متتالٍ وبسقف اللحم الأحمر
    var dayDef = function (d) {
      var k0 = week[d] != null && defs[week[d]] ? week[d] : d % defs.length, cn = defs[k0].cn, dist = defs[k0].md;
      var dco = !client.eqvDays && client.dayCounts && client.dayCounts[d] && client.dayCounts[d].length === 13 && client.dayCounts[d].some(function (x) { return +x > 0; }) ? client.dayCounts[d].map(Number) : null;      // توزيع خاص بيوم (جدول «تقسيم الحصص على الأيام») يبقى مدعوماً
      if (dco) { cn = dco; dist = E.suggestDist(dco, meals, D); }
      return { k0: k0, cn: cn, dist: dist, picks: defs[k0].picks };
    };
    var favTot = 0, elig = []; for (var d0 = 0; d0 < 7; d0++) { var dd0 = dayDef(d0), L0 = []; sl.forEach(function (s, si) { var r = dd0.dist[si]; if (s.active && r && r.some(function (x) { return x > 0; }) && !(defs[dd0.k0].bank && defs[dd0.k0].bank[s.i])) { favTot++; L0.push(s.i); } }); elig.push(L0); }
    var FV = opt.noFav ? null : E.favInit(client, D, cx, favTot, elig);
    for (var d = 0; d < 7; d++) {
      var dd = dayDef(d), k0 = dd.k0, cn = dd.cn, dist = dd.dist, picks = dd.picks;
      var usedDay = {}, slots = [], carryF = 0;
      sl.forEach(function (s, si) {
        var row = dist[si]; if (!s.active || !row || !row.some(function (x) { return x > 0; })) return; var lines = [];
        var bk = defs[k0].bank && defs[k0].bank[s.i];
        if (bk && bk.ings && bk.ings.length) {      // 1.31: وجبة بنك اختارها الأخصائي في خطوة التوزيع لهذا اليوم: تُوضع كما هي بمكوناتها وكمياتها
          lines = bk.ings.map(function (q) { var f0 = cx.byName[q.n]; usedDay[q.n] = 1; return { g: q.g, name: q.n, e: q.e, text: f0 ? E.lineText(f0, q.e, al) : q.n, tier: f0 ? cx.tierOf(q.n) : 0, bank: true }; });
          slots.push({ si: s.i, name: s.name, type: s.type, pct: s.pct, kcal: Math.round(T.kcal * s.pct), target: row.slice(), meal: bk.n, bank: true, lines: lines, time: D.times ? D.times[s.i] : '' }); return; }
        var rowF = row, fv = FV ? FV.tryPlace(d, s, row, Object.keys(picks || {}).some(function (k) { return k.indexOf(si + '_') === 0 && (Array.isArray(picks[k]) ? picks[k].length : picks[k]); })) : null;      // 1.37: وجبة مفضلة (أو مكمّلة من البنك) ثم تكمل الأصناف ما بقي من حصص الخانة
        if (fv) { row = fv.rem; lines = fv.ings.map(function (q) { var f0 = cx.byName[q.n]; usedDay[q.n] = 1; return { g: q.g, name: q.n, e: q.e, text: f0 ? E.lineText(f0, q.e, al) : q.n, tier: f0 ? cx.tierOf(q.n) : 0, bank: true }; });
        }      // 2.47: ما بقي من حصص الخانة (واللحوم بأنواعها) تكمله الأصناف كما هو، بلا جمع ولا خصم دهون
        /* 2.47 (قرار المالك): الخطة = التوزيع — كل نوع لحوم في الوجبة بصنفه وحصصه، بلا جمع في صنف واحد ولا تعويض دهون مخفي (كان: بروتين حيواني واحد في الوجبة: حصص اللحوم كلها لصنف واحد من النوع الغالب */
        E.EQV_ORDER.forEach(function (g) {
          var e = +row[g] || 0; if (!(e > 0)) return; var cands = E.eqvCands(client, g, s.type, D, cx, e), key = si + '_' + g;
          if (!cands.length) { lines.push({ g: g, name: '', e: e, text: e + ' حصة ' + D.groups[g] + ' (لا صنف مناسب)', missing: true, tier: 0, bank: false }); return; }
          if (sched && s.type === 'L' && g >= 2 && g <= 5) { var want = sched[d], isW = function (f) { var k = E.protClass(f); return (k === 'shell' ? 'fish' : k) === want; }, cl = cands.filter(isW); if (cl.length) cands = cl; }      // 2.47: نوع البروتين اليومي من المجموعة نفسها فقط (لا تبديل نوع اللحوم)
          if (g >= 2 && g <= 5 && lines.some(function (l0) { return R_CHEESE.test(l0.name); })) { var nc2 = cands.filter(function (f) { return !R_CHEESE.test(f.n); }); if (nc2.length) cands = nc2; }      // 2.47: نوعا لحوم في وجبة: لا جبنتان
          if (g >= 6 && g <= 8 && lines.some(function (l0) { return R_CHEESE.test(l0.name); })) { var nc = cands.filter(function (f) { return !R_CHEESE.test(f.n); }); if (nc.length) cands = nc; }      
          var pv = picks[key], pl = Array.isArray(pv) ? pv.filter(function (n) { return cands.some(function (f) { return f.n === n; }); }) : null, pn = pl ? (pl.length ? pl[d % pl.length] : '') : pv;      // 2.48: قائمة أصناف يختارها الأخصائي = تناوب يومي بينها
          var pick = pn && cands.filter(function (f) { return f.n === pn; })[0];
          if (!pick) { var fresh = cands.filter(function (f) { return !usedDay[f.n]; }), pan = cx.pan && cx.pan[s.type], pf = pan ? (fresh.length ? fresh : cands).filter(function (f) { return pan.f[f.n]; }) : [], pool = pf.length ? pf.slice(0, 4) : (fresh.length ? fresh : cands).slice(0, 4); pick = pool[(d + si + g + seed) % pool.length]; }
          var left = e, f = pick, guard = 0, mine = [], hc = function (x) { return Math.max(0.5, Math.floor(E.fmeta(x).mx * 1.5 / x.upe * 2 + 1e-9) / 2); };      // 1.28: لا تتجاوز كمية صنف سقفه المعقول؛ الفائض لصنف ثانٍ ثم يوزّع على الأسطر بقدر سعتها
          if (!(pn && pick.n === pn) && hc(pick) < e) { var big = cands.filter(function (x) { return !usedDay[x.n] && hc(x) >= e; }); if (big.length) pick = big[(d + si + seed) % Math.min(3, big.length)]; f = pick; }      // الكمية كلها في صنف يتسعها إن وُجد (زيت بدل 30 حبة زيتون)
          var nextF = function () { var c1 = cands.filter(function (x) { if (usedDay[x.n]) return false; if (g < 2 || g > 5) return true; var a = E.protClass(x), b = E.protClass(pick); return a === b ? E.fmeta(x).r !== E.fmeta(pick).r : (a === 'cheese' || a === 'egg') && (b === 'cheese' || b === 'egg'); }); if (g < 2 || g > 5) { var dr = c1.filter(function (x) { return E.fmeta(x).r !== E.fmeta(pick).r; }); if (dr.length || g === 0) return dr[0] || null; } return c1[0] || null; };      // صنف ثانٍ من دور مختلف (خبز مع الأرز لا أرزان)
          while (left > 1e-9 && f && guard++ < 3) {
            var take = Math.min(left, Math.max(0.5, Math.floor(E.lim(f, s.type, D).max * 2 + 1e-9) / 2));
            var same = lines.filter(function (l0) { return l0.name === f.n; })[0];
            if (same) { same.e += take; same.text = E.lineText(f, same.e, al); } else { same = { g: f.g, name: f.n, e: take, text: E.lineText(f, take, al), tier: cx.tierOf(f.n), bank: false, eqv: 1 }; lines.push(same); } if (mine.indexOf(same) < 0) mine.push(same); usedDay[f.n] = 1; left -= take;
            f = left > 1e-9 && mine.length < 2 ? nextF() : null;
          }
          while (left > 1e-9 && mine.length) {
            var best0 = mine.map(function (l0) { var f0 = cx.byName[l0.name]; return { l: l0, f: f0, r: f0 ? hc(f0) - l0.e : 0 }; }).sort(function (a, b) { return b.r - a.r; })[0], add0 = best0.r >= 0.5 ? Math.min(left, Math.floor(best0.r * 2 + 1e-9) / 2) : left;
            best0.l.e += add0; best0.l.text = E.lineText(best0.f, best0.l.e, al); left -= add0;
          }
        });
        // 2.47: لا تعويض دهون مخفي (كان 1.29: يعوّض جمع اللحوم في صنف واحد)
        var hcM = function (x) { return Math.max(0.5, Math.floor(E.fmeta(x).mx * 1.5 / x.upe * 2 + 1e-9) / 2); }, mxI = E.maxItems(client, s.type), merge = function () {      // وجبة أطول من حدها: يُدمج صنفا المجموعة نفسها في الصنف الأوسع سقفاً، ما دام المجموع ضمن 1.5× سقفه
          var groups = {}; lines.forEach(function (l) { if (!l.missing && cx.byName[l.name]) { var k2 = String(l.g); (groups[k2] = groups[k2] || []).push(l); } });
          var best = null; Object.keys(groups).forEach(function (k2) { var L = groups[k2]; if (L.length < 2) return; L.sort(function (a, b) { return E.lim(cx.byName[b.name], s.type, D).max - E.lim(cx.byName[a.name], s.type, D).max; }); var a = L[0], b = L[L.length - 1], mxa = E.lim(cx.byName[a.name], s.type, D).max; if (a.e + b.e <= mxa * 1.5 + 1e-9 && a.e + b.e <= hcM(cx.byName[a.name]) + 1e-9 && (!best || a.e + b.e - mxa < best.over)) best = { a: a, b: b, over: a.e + b.e - mxa }; });
          if (!best) return false; best.a.e += best.b.e; best.a.text = E.lineText(cx.byName[best.a.name], best.a.e, al); best.b.e = 0; lines = lines.filter(function (l) { return l.missing || l.e > 0; }); return true; };
        while (lines.length > mxI && merge()) { }
        slots.push({ si: s.i, name: s.name, type: s.type, pct: s.pct, kcal: Math.round(T.kcal * s.pct), target: rowF.slice(), meal: fv ? fv.n : '', fav: fv ? fv.kind : undefined, lines: lines, time: D.times ? D.times[s.i] : '' });
      });
      if (carryF > 0) { var fls = []; slots.forEach(function (s2) { s2.lines.forEach(function (l) { if (l.g === 11 && !l.missing && cx.byName[l.name]) fls.push(l); }); }); fls.sort(function (x, y) { return y.e - x.e; }); if (fls[0]) { fls[0].e += carryF; fls[0].text = E.lineText(cx.byName[fls[0].name], fls[0].e, al); } }      // وجبة ممتلئة: تعويض الدهون في سطر دهون بوجبة أخرى
      if (carryF < 0) { var need0 = -carryF; slots.forEach(function (s2) { s2.lines.forEach(function (l) { if (need0 >= 1 && l.g === 11 && !l.missing && cx.byName[l.name]) { var tk = Math.min(need0, l.e); l.e -= tk; need0 -= tk; l.text = E.lineText(cx.byName[l.name], l.e, al); } }); s2.lines = s2.lines.filter(function (l) { return l.missing || l.e > 0; }); }); }      // 1.37: خصم دهون لحم الوجبة المفضلة الأعلى دهوناً
      var dy = { day: d, name: D.days[d], solver: { counts: cn.slice(), manual: true }, counts: cn.slice(), short: [], slots: slots, eqv: true, eqvDay: k0 };
      E.syncCounts(dy); days.push(E.dayStats(dy, T, D));
    }
    var plan = { client: client, targets: T, days: days, meals: meals, version: 1, generated: new Date().toISOString(), method: 'eqv', eqvV: 247, eqv: { days: defs.length, dist: defs[0].md.map(function (r) { return r.slice(); }), counts: defs[0].cn.slice() },
      base: { counts: defs[0].cn.slice(), manual: true, auto: E.baseSuggestion(client, D).counts }, phr: E.pickPhrases(D.phrases || [], D.tips || [], 9, seed) };
    if (client.v2) { var cult = E.cultOf(client, D), fit = { hard: 0, soft: 0, sched: sched }; days.forEach(function (dy) { dy.slots.forEach(function (sl0) { E.mealConflicts(sl0.lines, D, cult).forEach(function (x) { fit[x.sev === 'hard' ? 'hard' : 'soft']++; }); }); }); plan.fit = fit; }
    if (FV) plan.favInfo = { src: FV.src, total: FV.total, target: FV.target, fav: FV.fav, bank: FV.bank, why: FV.why, excluded: FV.excluded, cfg: FV.cfg };
    plan.quality = E.planQuality(plan, D); return plan;
  };
  E.eqvAutoMeal = function (client, D, si, row, type, salt, used) {      // يولّد وجبة: صنف لكل مجموعة من أفضل المرشحين (بذرة حتمية)، بلا تكرار داخل الوجبة
    var cx = E.ctx(client, D), out = {}; used = used || {};
    E.EQV_ORDER.forEach(function (g) { var e = +row[g] || 0; if (!(e > 0)) return; var c = E.eqvCands(client, g, type, D, cx, e).filter(function (f) { return !used[f.n]; }).slice(0, 6); if (!c.length) return;      // 2.47: صنف لكل نوع لحوم
      var h = 2166136261; String(salt + '_' + si + '_' + g).split('').forEach(function (ch) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }); var f = c[(h >>> 0) % c.length]; out[si + '_' + g] = f.n; used[f.n] = 1; });
    return out;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.DPEngine = E;
})(typeof window !== 'undefined' ? window : this);
