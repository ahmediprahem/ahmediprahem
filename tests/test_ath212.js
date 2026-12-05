// 2.12 (ج5): أهداف يوم بعينه بأرقام كاملة (قرار المالك) ونسخها، ونسخ وجبات يوم إلى يوم؛ (ج6): وجبات بروتينها أقل من 0.3 جم/كجم بمؤشرها
const assert = require('assert'), A = require('../src/athlete.js'), AD = require('../src/athlete.json'); AD.activity = require('../src/data.json').settings.activity;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const mk = (o) => Object.assign(A.newAthlete(AD), { sex: 'ذكر', age: 26, weight: 82, height: 180, activity: 'نشاط متوسط (3-5 أيام)', athMeals: JSON.parse(JSON.stringify(AD.meals)) }, o || {});
let c = mk(); const B = A.targets(c, AD).days;
c.dayOv = { 2: { kcal: 3300, p: 160, f: '' } }; let T = A.targets(c, AD).days;
assert.strictEqual(T[2].ov, true); assert.strictEqual(Math.round(T[2].kcal), 3300); assert.strictEqual(Math.round(T[2].p), 160); assert.strictEqual(Math.round(T[2].f), Math.round(B[2].f));
assert.strictEqual(Math.round(T[2].c), Math.round((3300 - 4 * 160 - 9 * B[2].f) / 4)); assert(Math.abs(T[2].macroKcal - 3300) < 0.5);
[0, 1, 3, 4, 5, 6].forEach((i) => { assert.strictEqual(T[i].ov, false); assert.strictEqual(Math.round(T[i].kcal), Math.round(B[i].kcal)); });
ok('أهداف الثلاثاء: 3300 سعرة وبروتين 160، والدهون الفارغة من العامة (' + Math.round(B[2].f) + ')، والكارب الباقي (' + Math.round(T[2].c) + ') فالماكروز = السعرات، وبقية الأيام كما هي');
c = mk({ trainLink: true, carbMethod: 'load' }); const B2 = A.targets(c, AD).days; c.dayOv = { 0: { kcal: 2500 } }; T = A.targets(c, AD).days;
assert.strictEqual(Math.round(T[0].kcal), 2500); assert.strictEqual(Math.round(T[0].p), Math.round(B2[0].p)); assert(Math.abs(T[0].macroKcal - 2500) < 0.5); assert(Math.abs(B2[0].macroKcal - B2[0].kcal) > 100);
c.dayOv = { 0: { kcal: '', p: '', f: '' } }; assert.strictEqual(A.dayOv(c, 0), null); assert.strictEqual(A.targets(c, AD).days[0].ov, false);
ok('مع الربط و«حمل التدريب»: اليوم المعدَّل كاربه الباقي فيطابق سعراته، والخانات الفارغة كلها = لا تعديل');
c = mk(); c.dayOv = { 2: { kcal: 3300, p: 160 } }; A.dayOvCopy(c, 2, [4, 5, 2]); assert.deepStrictEqual(Object.keys(c.dayOv).sort(), ['2', '4', '5']); assert.strictEqual(Math.round(A.targets(c, AD).days[5].kcal), 3300);
A.dayOvCopy(c, 0, [4]); assert(!c.dayOv[4]); ok('«انسخ أهداف اليوم» إلى أيام مختارة، ونسخ يوم بلا تعديل يعيدها للأهداف العامة');
// نسخ الوجبات
c = mk({ trainLink: true }); c.dayOv = { 3: { kcal: 3400 } }; c.plan = A.planWeek(c, AD, { seed: 2 }); const src = c.plan.days[0], names = src.meals.map((m) => m.items.map((i) => i.n).join('|'));
const lockIt = src.meals[0].items[0]; A.setGrams(c.plan, AD, 0, 0, 0, 123); assert(A.copyDay(c, AD, 0, 3)); const dst = c.plan.days[3];
assert.deepStrictEqual(dst.meals.map((m) => m.items.map((i) => i.n).join('|')), names); assert.strictEqual(dst.meals[0].items[0].g, 123); assert.strictEqual(dst.meals[0].items[0].lock, true);
const tk = Math.round(dst.t.kcal), gk = Math.round(dst.got.k); assert.strictEqual(tk, 3400); assert(Math.abs(gk - tk) / tk < 0.12, gk + ' vs ' + tk); assert(Math.abs(Math.round(src.got.k) - gk) > 150);
assert.strictEqual(A.copyDay(c, AD, 0, 0), false); ok('نسخ وجبات الأحد إلى الأربعاء (3400 سعرة): الأصناف نفسها، والمقفل 🔒 بجرامه (123)، والباقي مضبوط على أهداف الأربعاء (' + gk + ' من ' + tk + ')');
// ج6
c = mk(); const low = A.amProtLow(c, AD); assert(low.length > 0 && low.every((x) => typeof x.i === 'number' && c.athMeals[x.i].n === x.n && x.g / 82 < 0.3)); ok('ج6: كل وجبة بروتينها أقل من 0.3 جم/كجم لها رقمها في الجدول (' + low.map((x) => x.n + ' ' + x.g).join('، ') + ')');
console.log('\nنجح ' + n + ' اختبارات ج5/ج6 لنظام الجرامات 2.12');
