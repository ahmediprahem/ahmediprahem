// مراجعة Wave4 — 100 جدول أسبوعي فعلي من المحرك الكامل (لا محاكاة): 70 حصص (E.planWeek) + 30 جرامات رياضيين (Ath.planWeek)
// موزّعة على مصر/السعودية، الأهداف، الحساسيات، الحالات، ومراحل الرياضيين. لكل يوم: الاحتياج، الاسمي (من الحصص)، الفعلي (من الكميات)، والفروق والموانع.
// ثلاث تشغيلات: A أساس الكود 3.18 (git HEAD) + بيانات الإنتاج | B الكود الجديد + المفتاح مقفول | C الكود الجديد + بيانات الصندوق (المقترحات) + المفتاح مقفول | D نفس C + المفتاح مفتوح
// node tools/foodlib_w4/weeks100.js SANDBOX_WORK_DIR > out.json
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const R = path.resolve(__dirname, '../..'), WK = process.argv[2];
const clone = (o) => JSON.parse(JSON.stringify(o)), J = (p) => JSON.stringify(p, (k, v) => (k === 'generated' || k === 'created' || k === 'at') ? undefined : v);      // الطابع الزمني خارج المقارنة
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w4base-'));
fs.writeFileSync(path.join(tmp, 'engine.js'), cp.execSync('git show HEAD:src/engine.js', { cwd: R, maxBuffer: 1 << 26 }));
fs.writeFileSync(path.join(tmp, 'athlete.js'), cp.execSync('git show HEAD:src/athlete.js', { cwd: R, maxBuffer: 1 << 26 }));
const E0 = require(path.join(tmp, 'engine.js')), A0 = require(path.join(tmp, 'athlete.js'));
const E1 = require(path.join(R, 'src/engine.js')), A1 = require(path.join(R, 'src/athlete.js'));
const D0 = JSON.parse(fs.readFileSync(path.join(R, 'src/data.json'))), AD0 = JSON.parse(fs.readFileSync(path.join(R, 'src/athlete.json')));
const DS = WK ? JSON.parse(fs.readFileSync(path.join(WK, 'data.json'))) : null, ADS = WK ? JSON.parse(fs.readFileSync(path.join(WK, 'athlete.json'))) : null;
let s = 20261219; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, pick = (a) => a[Math.floor(rnd() * a.length)];
const goals = D0.settings.goals.filter((g) => g[0] !== 'تعديل يدوي').map((g) => g[0]), acts = D0.settings.activity.map((a) => a[0]);
const ALG = ['', '', 'حساسية الحليب (بروتين الحليب)', 'عدم تحمل اللاكتوز', 'حساسية القمح / الجلوتين (سيلياك)', 'حساسية البيض', 'حساسية السمك', 'لا آكل اللحوم (نباتي)', 'حساسية المكسرات'];
const COND = ['', '', '', 'سكري النوع الثاني', 'ضغط الدم المرتفع', 'ارتفاع الكوليسترول والدهون', 'أمراض الكلى', 'النقرس', 'دهون الكبد (MASLD)', 'خمول الغدة'];
const SC = [];
for (let i = 0; i < 100; i++) {
  const country = i % 2 ? 'sa' : 'eg';
  if (i < 70) { const al = [pick(ALG), pick(ALG)].filter((x, k, a) => x && a.indexOf(x) === k), co = [pick(COND)].filter(Boolean);
    SC.push({ i, sys: 'ex', country, c: { code: 'W' + i, name: 'سيناريو ' + i, sex: pick(['ذكر', 'أنثى']), age: 18 + Math.floor(rnd() * 50), weight: 50 + Math.floor(rnd() * 70), height: 150 + Math.floor(rnd() * 40), activity: pick(acts), goal: pick(goals), macroMode: 'auto_pf', proGkg: 1.2, fatPct: 0.3, cuisine: country, v2: true, allergens: al, conditions: co, keywords: [], love: [], avoid: [] } });
  } else SC.push({ i, sys: 'g', country, phase: null, seed: i });
}
function exRun(E, D, sc, w4) {
  E.W4 = !!w4; delete D._by; const c = clone(sc.c), T = E.targets(c, D), cx = E.ctx(c, D), p = E.planWeek(c, D, { seed: sc.i }), by = E.byName(D);
  const days = p.days.map((d, di) => { const st = E.dayStats(d, T, D), lines = [].concat.apply([], d.slots.map((x) => x.lines.filter((l) => !l.missing)));
    const alg = lines.filter((l) => cx.isExcluded(l.name)).map((l) => l.name), prop = lines.filter((l) => by[l.name] && by[l.name].w4p).map((l) => l.name);
    const r = (v) => Math.round(v * 10) / 10; return { d: di, need: [r(T.cho), r(T.pro), r(T.fat), Math.round(T.kcal)], nominal: st.nominal.map(r), actual: st.actual.map(r), lines: lines.length, missing: d.slots.reduce((a, x) => a + x.lines.filter((l) => l.missing).length, 0), alg, prop }; });
  const chk = E.w4Check ? E.w4Check(p, D) : [], kinds = {}; chk.forEach((x) => { const k = /تأكيد/.test(x.why) ? 'تأكيد كمية' : 'سقف الصنف'; kinds[k] = (kinds[k] || 0) + 1; }); E.W4 = false;
  return { plan: p, days, w4: chk, kinds };
}
function gRun(A, AD, sc) { const c = Object.assign(A.newAthlete(AD), { code: 'G' + sc.i, name: 'رياضي ' + sc.i, sex: sc.i % 3 ? 'ذكر' : 'أنثى', age: 18 + (sc.i * 7) % 25, weight: 55 + (sc.i * 13) % 50, height: 160 + (sc.i * 11) % 30, phase: AD.phases[sc.i % AD.phases.length].n, keywords: [], love: [], avoid: [], cuisine: sc.country });
  sc.phase = c.phase; const p = A.planWeek(c, AD, { seed: sc.seed }), ids = {}; AD.foods.forEach((f) => { ids[f.id] = f; });
  const prop = []; p.days.forEach((d) => d.meals.forEach((m) => (m.items || []).forEach((it) => { const f = ids[it.id]; if (f && (f.w4p || f.draft)) prop.push(it.id); })));
  return { plan: p, days: p.days.map((d, di) => ({ d: di, dev: d.dev, kcal: d.kcal, target: d.target })), prop };
}
const out = { scenarios: 100, ex: 70, grams: 30, byCountry: { eg: 50, sa: 50 }, rows: [], sum: {} };
const W4K = {}, W4N = {}, W4M = {}; let sameAB = 0, sameBC_ex = 0, sameG = 0, sameGS = 0, alg = 0, prop = 0, w4blk = 0, daysN = 0, dK = [], dKon = [], changedLines = 0;
SC.forEach((sc) => {
  if (sc.sys === 'ex') {
    const a = exRun(E0, clone(D0), sc), b = exRun(E1, clone(D0), sc), cc = DS ? exRun(E1, clone(DS), sc) : null, dd = DS ? exRun(E1, clone(DS), sc, true) : null;
    if (J(a.plan) === J(b.plan)) sameAB++;
    if (cc && J(b.plan) === J(cc.plan)) sameBC_ex++;
    b.days.forEach((x) => { daysN++; alg += x.alg.length; dK.push(Math.abs(x.actual[0] * 4 + x.actual[1] * 4 + x.actual[2] * 9 - x.need[3]) / x.need[3]); });
    if (cc) cc.days.forEach((x) => { prop += x.prop.length; alg += 0; });
    if (dd) { dd.days.forEach((x) => { dKon.push(Math.abs(x.actual[0] * 4 + x.actual[1] * 4 + x.actual[2] * 9 - x.need[3]) / x.need[3]); prop += x.prop.length; }); w4blk += dd.w4.length; Object.keys(dd.kinds).forEach((k) => { W4K[k] = (W4K[k] || 0) + dd.kinds[k]; }); dd.w4.forEach((x) => { if (/تأكيد/.test(x.why)) W4N[x.n] = (W4N[x.n] || 0) + 1; else W4M[x.n] = (W4M[x.n] || 0) + 1; });
      dd.plan.days.forEach((d, di) => d.slots.forEach((sl, si) => sl.lines.forEach((l, li) => { const o = cc.plan.days[di].slots[si].lines[li]; if (o && o.text !== l.text) changedLines++; }))); }
    out.rows.push({ i: sc.i, sys: 'حصص', country: sc.country, goal: sc.c.goal, allergens: sc.c.allergens, conditions: sc.c.conditions, need: b.days[0].need, days: b.days.map((x) => ({ nominal: x.nominal, actual: x.actual, lines: x.lines, missing: x.missing, alg: x.alg })), w4Blocks: dd ? dd.w4.map((x) => x.why) : [] });
  } else {
    const a = gRun(A0, clone(AD0), sc), b = gRun(A1, clone(AD0), sc), c = ADS ? gRun(A1, clone(ADS), sc) : null;
    if (J(a.plan) === J(b.plan)) sameG++; if (c && J(b.plan) === J(c.plan)) sameGS++; if (c) prop += c.prop.length;
    out.rows.push({ i: sc.i, sys: 'جرامات', country: sc.country, phase: sc.phase, days: b.days });
  }
});
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? Math.round(b[b.length >> 1] * 1000) / 10 : null; }, p90 = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? Math.round(b[Math.floor(b.length * 0.9)] * 1000) / 10 : null; };
out.sum = { exchange_identical_HEAD_vs_new_flagOff: sameAB + '/70', exchange_identical_prod_vs_sandbox_flagOff: DS ? sameBC_ex + '/70 (الفرق من تعديلات الأصناف الثمانية)' : 'n/a', grams_identical_HEAD_vs_new: sameG + '/30', grams_identical_prod_vs_sandbox: ADS ? sameGS + '/30' : 'n/a',
  days: daysN, allergenLinesInPlans: alg, proposalItemsInPlans: prop, w4BlocksFlagOn: w4blk, w4BlockKinds: W4K, w4NeedTop: Object.entries(W4N).sort((a, b) => b[1] - a[1]).slice(0, 12), w4CapTop: Object.entries(W4M).sort((a, b) => b[1] - a[1]).slice(0, 12), linesTextChangedFlagOn: changedLines,
  kcalDevMedianPct_flagOff: med(dK), kcalDevP90Pct_flagOff: p90(dK), kcalDevMedianPct_flagOn: med(dKon), kcalDevP90Pct_flagOn: p90(dKon) };
fs.rmSync(tmp, { recursive: true, force: true });
console.log(JSON.stringify(out, null, 1));
