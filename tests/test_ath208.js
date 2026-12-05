// 2.08 (ج2): الربط بالتدريب اختياري (قرار المالك 2026-12-05) + وحدة «جرام» للبروتين والدهون — اختبار المحرك وحده
const assert = require('assert'), A = require('../src/athlete.js'), AD = require('../src/athlete.json'); AD.activity = require('../src/data.json').settings.activity;
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const mk = (o) => Object.assign(A.newAthlete(AD), { sex: 'ذكر', age: 26, weight: 82, height: 180, activity: 'نشاط متوسط (3-5 أيام)' }, o || {});
let c = mk(), T = A.targets(c, AD);
assert.strictEqual(c.trainLink, false); assert.strictEqual(T.train, false); assert.strictEqual(T.actF, 1.55);
assert(T.days.every((d) => !d.train && d.type === 'يوم عادي' && Math.round(d.kcal) === 2821 && Math.round(d.p) === 148 && Math.round(d.f) === 74 && Math.round(d.c) === 392 && Math.abs(d.macroKcal - d.kcal) < 1));
ok('العميل الجديد: الربط بالتدريب متوقف؛ كل الأيام 2821 سعرة = 1820 × 1.55، والكارب الباقي (392) فالماكروز = السعرات');
T = A.targets(mk({ activity: 'نشاط عالٍ (6-7 أيام)' }), AD); assert.strictEqual(Math.round(T.days[0].kcal), Math.round(1820 * 1.725)); ok('معامل النشاط من معاملات نظام الحصص (1.725 ← ' + Math.round(T.days[0].kcal) + ')');
const legacy = mk({ carbMethod: 'load' }); delete legacy.trainLink;      // العملاء الحاليون محفوظون بـ carbMethod: 'load' T = A.targets(legacy, AD); assert.strictEqual(T.train, true); assert.strictEqual(Math.round(T.days[0].kcal), 2891); assert.strictEqual(Math.round(T.days[0].c), 492);
assert.strictEqual(A.newAthlete(AD).carbMethod, 'remainder'); ok('العميل الحالي (بلا trainLink): الربط مُفعَّل كما كان تماماً (الأحد 2891 سعرة، كارب 492)، والعميل الجديد كاربه «الباقي» (2.09)');
T = A.targets(mk({ diet: { id: 'x' } }), AD); assert.strictEqual(T.train, true); ok('مع نظام غذائي مسمّى يبقى الربط مُفعَّلاً (يعتمد أنواع الأيام)');
T = A.targets(mk({ macroMode: 'manual', pMode: 'g', pVal: 180, fMode: 'g', fVal: 70, kcalMode: 'phase' }), AD);
assert.strictEqual(T.days[0].p, 180); assert.strictEqual(T.days[0].f, 70); assert.strictEqual(Math.round(T.days[0].c), Math.round((2821 - 720 - 630) / 4)); assert(/180 جم/.test(T.info));
ok('وحدة «جرام»: بروتين 180 ودهون 70 جم ثابتة، والكارب الباقي ' + Math.round(T.days[0].c));
c = mk({ trainLink: false }); 
const mt = A.mealTargets(c, AD, A.targets(c, AD).days[0]); assert.strictEqual(Math.round(mt.reduce((a, m) => a + m.target.c, 0)), 392); assert.strictEqual(Math.round(mt.find((m) => m.name === 'الغداء').target.c), Math.round(A.targets(c, AD).days[0].c * 0.3));
ok('التوزيع على الوجبات بنسب الراحة الافتراضية (الغداء 30%)');
console.log('\nنجح', n, 'اختبارات محرك ج2 (2.08)');
