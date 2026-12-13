// 2.93: مقارنة اقتراح التوزيع على 1000 عميل وهمي (7000 يوم): 2.91 (بلا تحسين) ← V4 بحدود صارمة (b83ef2c) ← V4 بقيود مرنة (الحالي).
// الاستعمال: node tools/dist_compare.js [docs/DIST_COMPARE.md]  — يقرأ النسختين السابقتين من git (لا يغيّر أي ملف في src).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const root = path.resolve(__dirname, '..'), D = require('../src/data.json');
const load = (rev) => { const f = path.join(os.tmpdir(), 'engine_' + rev + '.js'); fs.writeFileSync(f, cp.execSync('git show ' + rev + ':src/engine.js', { cwd: root })); delete require.cache[f]; return require(f); };
const V = [['2.91 (بلا تحسين)', load('cadd2d2')], ['V4 حدود صارمة', load('b83ef2c')], ['V4 قيود مرنة (2.93)', require('../src/engine')]];
const client = (i) => ({ age: 21 + (i % 42), sex: i % 7 < 3 ? 'ذكر' : 'أنثى', weight: 65 + i % 35, height: 160 + i % 25, goal: D.settings.goals[i % 3][0], activity: D.settings.activity[i % 3][0], meals: 3 + i % 4 });
const pref = { starch: [5, 1], fat: [4, 2], veg: 3, other: 2 };
function stats(E) {
  const r = { plans: 0, days: 0, slots: 0, empty: 0, missing: 0, blocked: 0, sumOk: 0, gaps: [], d100: 0, overStarch: 0, overFat: 0, snackLegVeg: 0, dairyMix: 0, emptyMeal: 0, kcalDay: [] };
  for (let i = 0; i < 1000; i++) {
    const c = client(i), cn = E.baseSuggestion(c, D).counts, ps = E.suggestDist(cn, c.meals, D), sl = E.slots(c.meals, D), tot = E.countsVals(cn, D).k;
    let ok = true; for (let g = 0; g < 13; g++) if (Math.abs(ps.reduce((a, x) => a + (+x[g] || 0), 0) - cn[g]) > 1e-9) ok = false; if (ok) r.sumOk++;
    sl.filter((q) => q.active).forEach((q) => { const x = ps[q.i], k = E.countsVals(x, D).k, s = q.type === 'S' ? 1 : 0, gp = Math.abs(k - tot * q.pct); r.gaps.push(gp); if (gp >= 100) r.d100++;
      if (!x.some(Boolean)) r.emptyMeal++; if (x[0] > pref.starch[s]) r.overStarch++; if (x[11] > pref.fat[s]) r.overFat++; if (s && (x[1] > 0 || x[9] > 0)) r.snackLegVeg++; if ((x[6] > 0) + (x[7] > 0) + (x[8] > 0) > 1) r.dairyMix++; });
    const p = E.eqvPlan(c, D, { seed: i }); r.plans++; if (E.checkPlan(p, D).st === 'block') r.blocked++;
    p.days.forEach((dy) => { r.days++; let k = 0; dy.slots.forEach((s) => { r.slots++; if (!s.lines.length) r.empty++; if (s.lines.some((l) => l.missing)) r.missing++; k += E.countsVals(E.slotReq(s), D).k; }); r.kcalDay.push(Math.abs(k - p.targets.kcal)); });
  }
  const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return Math.round(b[Math.min(b.length - 1, Math.floor(p * b.length))]); };
  return { 'خطط': r.plans, 'أيام': r.days, 'وجبات مقترحة': r.gaps.length, 'المجموع = الجدول التركيبي': r.sumOk + '/1000', 'وجبات فارغة (اقتراح)': r.emptyMeal, 'وجبات فارغة (خطة)': r.empty, 'أصناف ناقصة': r.missing, 'خطط بمانع': r.blocked,
    'فرق سعرات الوجبة عن نصيبها: متوسط': Math.round(r.gaps.reduce((a, b) => a + b, 0) / r.gaps.length), 'وسيط': q(r.gaps, .5), 'p90': q(r.gaps, .9), 'أقصى': q(r.gaps, 1), 'وجبات فرقها ≥ 100': r.d100,
    'فرق سعرات اليوم عن الهدف: وسيط': q(r.kcalDay, .5), 'p90 اليوم': q(r.kcalDay, .9),
    'نشويات فوق التفضيل': r.overStarch, 'دهون فوق التفضيل': r.overFat, 'سناك فيه بقوليات/خضار': r.snackLegVeg, 'أكثر من نوع ألبان': r.dairyMix };
}
const out = V.map(([n, E]) => [n, stats(E)]), keys = Object.keys(out[0][1]);
const md = '# مقارنة اقتراح التوزيع — 1000 عميل وهمي، 7000 يوم\n\nمولّد بـ `node tools/dist_compare.js`. العملاء: أعمار 21–62، أوزان 65–99، 3–6 وجبات، 3 أهداف و3 مستويات نشاط. «التفضيل» = حدود V4 الأصلية (نشويات 5/سناك 1، دهون 4/سناك 2، خضار 3، غيرها 2) وتُعدّ هنا للقياس فقط.\n\n| المقياس | ' + out.map((x) => x[0]).join(' | ') + ' |\n|---|' + out.map(() => '---').join('|') + '|\n' + keys.map((k) => '| ' + k + ' | ' + out.map((x) => x[1][k]).join(' | ') + ' |').join('\n') + '\n';
if (process.argv[2]) fs.writeFileSync(path.resolve(root, process.argv[2]), md);
console.log(md);
