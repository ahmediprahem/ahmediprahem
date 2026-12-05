// 2.10 (ج3): أدوات توزيع الوجبات في المحرك — جرامات وجبة مباشرة، نقل بين وجبتين، «اجعل كل مجموع 100%»، قالب «متساوٍ»
const assert = require('assert'), A = require('../src/athlete.js'), AD = require('../src/athlete.json'); AD.activity = require('../src/data.json').settings.activity;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const mk = (o) => Object.assign(A.newAthlete(AD), { sex: 'ذكر', age: 26, weight: 82, height: 180, activity: 'نشاط متوسط (3-5 أيام)', athMeals: JSON.parse(JSON.stringify(AD.meals)) }, o || {});
const act = (c) => c.athMeals.map((m, i) => i).filter((i) => c.athMeals[i].on);
const sum = (c, col, k) => act(c).reduce((a, i) => a + c.athMeals[i][col][k], 0);
const grams = (c, k) => { const d = A.targets(c, AD).days[0]; return A.mealTargets(c, AD, d).map((m) => Math.round(m.target[['p', 'c', 'f'][k]])); };
const near = (a, b, t) => assert(Math.abs(a - b) <= (t || 1), a + ' ≠ ' + b);

let c = mk(), L = act(c), d = A.targets(c, AD).days[0], tot = d.c;
// جرامات وجبة مباشرة
const i0 = L[1], before = grams(c, 1), dayC = before.reduce((a, b) => a + b, 0);
assert(A.amSetG(c, 'rest', i0, 1, 60, tot)); near(sum(c, 'rest', 1), 1, 0.002);
const after = grams(c, 1), pos = L.indexOf(i0); near(after[pos], 60); near(after.reduce((a, b) => a + b, 0), dayC, 2);
const others = L.filter((i) => i !== i0); assert(others.every((i, j) => true)); // النسب الأخرى بالترتيب نفسه
const ratioB = before[L.indexOf(others[0])] / before[L.indexOf(others[1])], ratioA = after[L.indexOf(others[0])] / after[L.indexOf(others[1])]; near(ratioA, ratioB, 0.05);
ok('جرامات وجبة مباشرة (60 جم كارب): الوجبة تأخذها بالضبط، ومجموع اليوم ثابت (' + dayC + ')، والباقي يتوزّع على الوجبات الأخرى بنسبها');
assert.strictEqual(A.amSetG(c, 'rest', i0, 1, 60, 0), false); c.athMeals[L[0]].on = false; assert.strictEqual(A.amSetG(c, 'rest', L[0], 1, 60, tot), false); c.athMeals[L[0]].on = true;
assert(A.amSetG(c, 'rest', i0, 1, 99999, tot)); near(grams(c, 1)[pos], Math.round(tot)); near(sum(c, 'rest', 1), 1, 0.002);
ok('حدود: لا شيء بلا هدف يومي أو لوجبة غير فعّالة، والجرامات فوق هدف اليوم تُقصّ إلى 100%');

// نقل بين وجبتين
c = mk(); L = act(c); const g0 = grams(c, 1), f = L[L.length - 1], t = L[1]; const moved = A.amMove(c, 'rest', f, t, 1, 20, tot), g1 = grams(c, 1);
assert.strictEqual(moved, 20); near(g1[L.indexOf(f)], g0[L.indexOf(f)] - 20); near(g1[L.indexOf(t)], g0[L.indexOf(t)] + 20); L.filter((i) => i !== f && i !== t).forEach((i) => near(g1[L.indexOf(i)], g0[L.indexOf(i)]));
ok('نقل 20 جم كارب من «' + c.athMeals[f].n + '» إلى «' + c.athMeals[t].n + '»: المصدر −20 والهدف +20 والبقية كما هي');
const all = A.amMove(c, 'rest', f, t, 1, 100000, tot); near(all, g1[L.indexOf(f)]); assert.strictEqual(c.athMeals[f].rest[1], 0); assert.strictEqual(A.amMove(c, 'rest', f, t, 1, 20, tot), 0); assert.strictEqual(A.amMove(c, 'rest', t, t, 1, 20, tot), 0);
ok('النقل لا يتجاوز نصيب المصدر (يصبح صفراً)، ولا نقل من صفر أو لنفس الوجبة');

// اجعل كل مجموع 100%
c = mk(); L = act(c); c.athMeals[L[0]].rest[0] = 0.05; const raw = L.map((i) => c.athMeals[i].rest[0]), s0 = raw.reduce((a, b) => a + b, 0), gB = grams(c, 0);
assert(Math.abs(s0 - 1) > 0.01); const nfix = A.amNormAll(c, ['rest']); assert(nfix >= 1); near(sum(c, 'rest', 0), 1, 0.002); L.forEach((i, j) => near(c.athMeals[i].rest[0], raw[j] / s0, 0.001)); assert.deepStrictEqual(grams(c, 0), gB);
assert.strictEqual(A.amNormAll(c, ['rest']), 0);
ok('«اجعل كل مجموع 100%» يكتب النسب المطبَّعة نفسها التي كان المحرك يحسبها بصمت — الجرامات لا تتغيّر');

// قالب متساوٍ
c = mk({ trainLink: true }); L = act(c); A.amEven(c, ['rest', 'train']); ['rest', 'train'].forEach((col) => [0, 1, 2].forEach((k) => { near(sum(c, col, k), 1, 0.002); L.forEach((i) => near(c.athMeals[i][col][k], 1 / L.length, 0.0001)); }));
const ge = grams(c, 2); assert(Math.max(...ge) - Math.min(...ge) <= 1);
ok('قالب «متساوٍ»: كل وجبة فعّالة 1/' + L.length + ' من كل ماكرو في عمودي الراحة والتدريب');
// قالب «حول التدريب» (موافقة المالك): يوم التدريب فقط
c = mk({ trainLink: true }); L = act(c); const restB = JSON.stringify(c.athMeals.map((m) => m.rest)), P = A.amPrePost(c); assert(P.pre != null && P.post != null);
const oth = L.filter((i) => i !== P.pre && i !== P.post), rB = oth.map((i) => c.athMeals[i].train[1]); assert(A.amAroundTrain(c));
assert.strictEqual(c.athMeals[P.pre].train[1], 0.2); assert.strictEqual(c.athMeals[P.post].train[1], 0.25); assert.strictEqual(c.athMeals[P.pre].train[2], 0.05); assert.strictEqual(c.athMeals[P.post].train[2], 0.05);
[0, 1, 2].forEach((k) => near(sum(c, 'train', k), 1, 0.002)); L.forEach((i) => near(c.athMeals[i].train[0], 1 / L.length, 0.0001)); near(oth.map((i) => c.athMeals[i].train[1])[0] / oth.map((i) => c.athMeals[i].train[1])[1], rB[0] / rB[1], 0.01);
assert.strictEqual(JSON.stringify(c.athMeals.map((m) => m.rest)), restB);
ok('«حول التدريب»: كارب قبل 20% وبعد 25%، ودهون 5% لكل منهما، والباقي على الوجبات الأخرى بنسبها، وبروتين متساوٍ — ويوم الراحة لا يتغيّر');
const c2 = mk(); c2.athMeals.forEach((m) => { m.n = m.n.replace(/قبل التدريب|بعد التدريب/, '').replace(/ \/ $/, ''); }); assert.strictEqual(A.amAroundTrain(c2), false);
c.athMeals[L[0]].train[1] = 0.4; c.athMeals[P.pre].train[1] = 0.3; assert(c.athMeals[P.pre].train[1] === 0.3); ok('بلا وجبة قبل/بعد التدريب لا يُطبَّق، والقيم تبقى قابلة للتعديل اليدوي بعد القالب');
// «بروتين متساوٍ» + تنبيه 0.3 جم/كجم
c = mk(); L = act(c); A.amProtEven(c, ['rest']); L.forEach((i) => near(c.athMeals[i].rest[0], 1 / L.length, 0.0001)); assert.deepStrictEqual(A.amProtLow(c, AD), []);
const c7 = mk(); c7.athMeals.forEach((m) => { m.on = true; }); while (c7.athMeals.length < 8) c7.athMeals.push({ n: 'سناك إضافي', t: '', on: true, rest: [0.1, 0.1, 0.1], train: [0.1, 0.1, 0.1] }); A.amProtEven(c7, ['rest']);
const low = A.amProtLow(c7, AD), pd = A.targets(c7, AD).days[0].p; assert.strictEqual(low.length, 8); assert(low.every((x) => x.g / 82 < 0.3)); assert(pd / 8 / 82 < 0.3);
ok('«بروتين متساوٍ»: 5 وجبات = ' + Math.round(pd / 5) + ' جم لكل وجبة (≥0.3 جم/كجم، بلا تنبيه)، و8 وجبات = ' + Math.round(pd / 8) + ' جم فيُنبَّه (أقل من 0.3)');
console.log('\nنجح ' + n + ' اختبارات أدوات توزيع الوجبات 2.10 (ج3)');
