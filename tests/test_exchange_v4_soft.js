// 2.93: القيود المرنة في اقتراح التوزيع، احترام توزيع الأخصائي، النمط الحر بلا هدف لكل وجبة، سعرات العميل للخطط القديمة/الجديدة،
// إخفاء الاستبدال في الأيام الحرة، عزل وجبات الخطأ المؤكد فقط، وعزل كتالوج التوسع.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const E = require('../src/engine'), D = require('../src/data.json');
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const client = (i) => ({ age: 21 + (i % 42), sex: i % 7 < 3 ? 'ذكر' : 'أنثى', weight: 65 + i % 35, height: 160 + i % 25, goal: D.settings.goals[i % 3][0], activity: D.settings.activity[i % 3][0], meals: 3 + i % 4 });

// 1) مرن لا صارم: لا منع للخضار/البقوليات في السناك، ولا سقف ثابت؛ والمجموع = الجدول التركيبي دائماً
assert(E.distSoft && E.distSoft.on && Object.values(E.distSoft.w).every((w) => isFinite(w) && w > 0));
let snackLV = 0, starchOver = 0;
for (let i = 0; i < 400; i++) {
  const c = client(i), cn = E.baseSuggestion(c, D).counts, ps = E.suggestDist(cn, c.meals, D), sl = E.slots(c.meals, D);
  for (let g = 0; g < 13; g++) assert.equal(ps.reduce((a, r) => a + r[g], 0), cn[g]);
  sl.filter((q) => q.active).forEach((q) => { assert(ps[q.i].some(Boolean), 'وجبة فارغة'); if (q.type === 'S' && (ps[q.i][1] || ps[q.i][9])) snackLV++; if (ps[q.i][0] > (q.type === 'S' ? 1 : 5)) starchOver++; });
}
assert(snackLV > 0 && starchOver > 0, 'القيود ما زالت صارمة'); ok('اقتراح التوزيع بقيود مرنة: المجموع = الجدول التركيبي، بلا وجبة فارغة، ويسمح عند الحاجة بخضار/بقوليات في السناك (' + snackLV + ') ونشويات فوق التفضيل (' + starchOver + ')');

// 2) توزيع الأخصائي لا يُمسّ: جدول توزيع صريح يمر كما هو إلى الخطة
const c = client(5), cn = E.baseSuggestion(c, D).counts, md = E.suggestDist(cn, c.meals, D).map((r) => r.slice());
const sl = E.slots(c.meals, D).filter((q) => q.active), a = sl[0].i, b = sl[sl.length - 1].i; const g = md[a][0] > 0 ? 0 : md[a].findIndex((v) => v > 0); md[a][g]--; md[b][g]++;
const own = Object.assign({}, c, { baseCounts: cn, mealDist: md });
assert.deepEqual(E.mealDistOk(own, c.meals, D), md);
const P = E.eqvPlan(own, D, { seed: 3 });
P.days.forEach((dy) => dy.slots.forEach((s) => { const want = md[s.si], got = E.slotReq(s); for (let k = 0; k < 13; k++) assert(Math.abs(got[k] - want[k]) < 1e-9, dy.name + ' ' + s.name + ' g' + k); }));
ok('توزيع الأخصائي الصريح (mealDist) يصل للخطة كما هو في الأيام السبعة، ولا يمر على التحسين الآلي');

// 3) النمط الحر: لا هدف سعرات لكل وجبة؛ المحدد: هدف + فرق
const F = E.eqvPlan(client(7), D, { seed: 1 }), T = F.targets;
F.days[0].exchangeStudio = { free: true, goal: F.days[0].counts.slice() }; E.dayStats(F.days[0], T, D); E.dayStats(F.days[1], T, D);
assert(F.days[0].slots.every((s) => s.targetKcal === undefined && s.deltaKcal === undefined && s.actualKcal === Math.round(E.countsVals(E.slotReq(s), D).k)));
assert(F.days[1].slots.every((s) => Number.isFinite(s.targetKcal) && s.deltaKcal === s.actualKcal - s.targetKcal));
ok('اليوم الحر: سعرات كل وجبة من حصصها الفعلية بلا هدف ولا فرق لكل وجبة؛ اليوم المحدد يحتفظ بالهدف والفرق');

// 4) لقطة العميل: السعرات الفعلية للخطط الجديدة، والمحفوظ للقديمة، وfree=1 بلا بدائل للأيام الحرة فقط
const hx = fs.readFileSync(path.join(__dirname, '../src/hissati_ui.js'), 'utf8').split('function hxSnap(c)')[1].split('\n}')[0];
const snap = (plan) => vm.runInNewContext('(function(c)' + hx + '\n})({plan})', { E, D, plan, dayName: (_, i) => D.days[i], mealNm: (_, s) => s.exchangeName || s.name });
const S1 = snap(F);
assert.equal(S1.days[0].free, 1); assert.equal(S1.days[1].free, undefined);
assert(S1.days[0].slots.every((s) => s.lines.every((l) => !l[3].length)));
assert(S1.days[1].slots.some((s) => s.lines.some((l) => l[3].length)), 'اليوم المحدد فقد البدائل');
F.days[0].slots.forEach((s, j) => assert.equal(S1.days[0].slots[j].kcal, s.actualKcal));
const old = JSON.parse(JSON.stringify(F)); old.days.forEach((dy) => { delete dy.exchangeStudio; dy.slots.forEach((s) => { delete s.actualKcal; delete s.targetKcal; delete s.deltaKcal; s.kcal = Math.round(T.kcal * s.pct); }); });
const S0 = snap(old); old.days.forEach((dy, i) => dy.slots.forEach((s, j) => assert.equal(S0.days[i].slots[j].kcal, s.kcal)));
assert(!JSON.stringify(S1).match(/exchangeStudio|targetKcal|deltaKcal|"goal"/));
ok('«زنها»: السعرات = الحصص الفعلية لخطط V4، وخطط ما قبل V4 تُرسل بقيمتها المحفوظة كما هي؛ free=1 والبدائل فارغة للأيام الحرة فقط، وبلا محفظة الأخصائي');

// 5) تطبيق العميل يخفي «بدّلت صنف» وزر الاستبدال ويرفض فتح ورقة الاستبدال في اليوم الحر
const app = fs.readFileSync(path.join(__dirname, '../src/hissati/app.js'), 'utf8');
assert(/dp\.free \? '' : '<button class="btn sec" data-act="swapGo">/.test(app)); assert(/!\(dayPlan\(d\) \|\| \{\}\)\.free \? '<button class="sw" data-act="swap"/.test(app)); assert(/case 'swap': if \(\(dayPlan\(TODAY\) \|\| \{\}\)\.free\) break;/.test(app));
ok('«زنها»: أدوات الاستبدال مشروطة بأن اليوم ليس حراً (سلوك التوزيع المحدد كما هو)');

// 6) بنك الوجبات: وسم «الكتيّب» لا يعطّل؛ العزل لوجبات الخطأ المؤكد عن التوليد التلقائي فقط
const held = D.bank.filter(E.mealHeld).map((b) => b.n), tagged = D.bank.filter(E.bookTagged);
assert.equal(tagged.length, 41); assert.equal(held.length, 11); assert(tagged.every((b) => b.on));
const used = new Set(); for (let i = 0; i < 150; i++) E.planWeek(client(i), D, { seed: i }).days.forEach((dy) => dy.slots.forEach((s) => { if (s.meal) used.add(s.meal); }));
assert(!held.some((x) => used.has(x)), 'وجبة معزولة في التوليد'); assert(tagged.some((b) => !E.mealHeld(b) && used.has(b.n)), 'الوجبات الموسومة غير المعزولة لا تظهر');
const mb = E.buildMealBank(D, D.bank, {}).bank; assert.equal(mb.filter((b) => b.on).length, D.bank.filter((b) => b.on).length);
ok('بنك الوجبات: الـ41 الموسومة مفعّلة وتُستعمل، و' + held.length + ' بخطأ مؤكد لا تدخل التوليد التلقائي وتبقى في البنك بمعرّفاتها');

// 7) كتالوج التوسع معزول: لا يدخل البيانات ولا البناء
assert.equal(D.foods.length, 449); assert.equal(D.bank.length, 192); /* 3.19: +44 صنف و+45 وجبة مقفولة */ assert(!D.foods.concat(D.bank).some((x) => /^V4[FM]/.test(String(x.id || ''))));
['admin.html', 'index.html'].forEach((f) => { const h = fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); assert(!/V4F1001|V4M1001|foods-ar/.test(h), f); });
ok('كتالوج التوسع (catalog/) خارج src/data.json وخارج admin.html وindex.html');
console.log('\nنجح', n, 'اختبارات 2.93');
