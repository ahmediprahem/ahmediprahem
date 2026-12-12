'use strict';
// 2.89 استوديو الجرامات v2 — اختبارات وحدة للمحرك: الأهلية، فحص الخطة، التقادم، الموازنة، قراءة الجرامات، حجم البيانات.
const assert = require('assert'), fs = require('fs'), path = require('path'), A = require('../src/athlete.js'), AD = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/athlete.json'), 'utf8'));
let n = 0; const t = (name, fn) => { try { fn(); n++; console.log('✔', name); } catch (e) { console.log('✘', name, '\n   ', e.stack.split('\n').slice(0, 3).join('\n   ')); process.exitCode = 1; } };
const base = () => Object.assign(A.newAthlete(AD), { code: 'GV1', name: 'عميل تجريبي', sex: 'ذكر', age: 30, weight: 80, height: 178, phase: 'تثبيت / صيانة', keywords: [], love: [], avoid: [] });
const by = (nm) => AD.foods.find((f) => f.n.indexOf(nm) === 0 && f.on !== 0);
const tol = (a, b) => { const d = (x, y) => Math.abs(x - y) / Math.max(1, y); const w = Math.max(d(a.k, b.k), d(a.p, b.p), d(a.c, b.c), d(a.f, b.f)); return { st: w > 0.15 ? 'block' : w > 0.05 ? 'warn' : 'ok', reasons: w > 0.05 ? ['انحراف ' + Math.round(w * 100) + '%'] : [] }; };
// فحص بديل بسيط للوحدة فقط (الواجهة تمرر E.checkVals المعتمد)
const check = (got, tt) => tol({ k: got.k, p: got.p, c: got.c, f: got.f }, { k: tt.macroKcal || tt.kcal, p: tt.p, c: tt.c, f: tt.f });

// ---------- BUG-01
t('أهلية: صنف في «يتجنبه» مانع، وكلمة استبعاد مانعة، والحساسية والمنع الصحي من السياق، و«بحذر» تنبيه فقط', () => {
  const c = base(), rice = by('أرز أبيض'); assert(rice, 'أرز أبيض في القاعدة');
  c.avoid = [rice.n]; let r = A.validateFoodEligibility(c, rice); assert.strictEqual(r.allowed, false); assert.deepStrictEqual(r.codes, ['AVOID']);
  c.avoid = []; c.keywords = ['أرز']; r = A.validateFoodEligibility(c, rice); assert.strictEqual(r.severity, 'block'); assert(r.codes.includes('KEYWORD'));
  c.keywords = []; r = A.validateFoodEligibility(c, rice, { allergens: [['أرز', 'حساسية تجريبية']] }); assert(!r.allowed && r.codes.includes('ALLERGY'));
  r = A.validateFoodEligibility(c, rice, { rules: [{ kw: 'أرز', tier: 'تجنّب', cond: 'حالة' }] }); assert(!r.allowed && r.codes.includes('HEALTH'));
  r = A.validateFoodEligibility(c, rice, { rules: [{ kw: 'أرز', tier: 'قلّل / وقّت', cond: 'حالة' }] }); assert(r.allowed && r.severity === 'warning');
  assert.strictEqual(A.validateFoodEligibility(c, null).allowed, false); assert.strictEqual(A.validateFoodEligibility(c, Object.assign({}, rice, { on: 0 })).codes[0], 'INACTIVE');
});
t('أهلية في العمليات نفسها: addItem يرفض المستبعد ولا يضيفه، وswapItem يرفض بديلاً مستبعداً، والتوليد لا يختار ممنوعاً بالسياق', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 2 }), rice = by('أرز أبيض'), n0 = p.days[0].meals[1].items.length;
  c.avoid = [rice.n]; const r = A.addItem(p, AD, 0, 1, rice.id, 100, c); assert.strictEqual(r.ok, false); assert.strictEqual(p.days[0].meals[1].items.length, n0);
  assert.strictEqual(A.swapItem(p, AD, 0, 1, 0, rice.id, c), false); assert.notStrictEqual(p.days[0].meals[1].items[0].id, rice.id);
  const c2 = base(); c2.xIds = AD.foods.filter((f) => /دجاج/.test(f.n)).map((f) => f.id); const p2 = A.planWeek(c2, AD, { seed: 4 });
  assert(!p2.days.some((d) => d.meals.some((m) => m.items.some((i) => /دجاج/.test(i.n)))), 'لا دجاج مع الحظر');
});
// ---------- BUG-02
t('خطة فارغة: validatePlan يمنع الإرسال والتصدير النهائي ويعدّ الوجبات الفارغة', () => {
  const c = base(), p = A.planWeek(c, AD); p.days.forEach((d) => { d.meals.forEach((m) => { m.items = []; }); A.dayStats(d); });
  const v = A.validatePlan(c, p, AD, { check }); assert.strictEqual(v.canSend, false); assert.strictEqual(v.canExportFinal, false); assert.strictEqual(v.complete, false);
  assert(v.blocking.some((b) => b.code === 'EMPTY_MEAL') && v.blocking.some((b) => b.code === 'NO_ITEMS')); assert.strictEqual(v.summary.items, 0);
  assert.strictEqual(A.validatePlan(c, null, AD).canSend, false);
});
t('خطة سليمة تمر، وصنف بقيمة غير صالحة أو معرّف مجهول يمنع', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 1 }), v = A.validatePlan(c, p, AD, { check });
  assert(!v.blocking.some((b) => ['EMPTY_MEAL', 'BAD_NUM', 'BAD_ITEM', 'STALE', 'EXCLUDED'].includes(b.code)), JSON.stringify(v.blocking.slice(0, 3)));
  const q = JSON.parse(JSON.stringify(p)); q.days[0].meals[0].items[0].g = NaN; assert(A.validatePlan(c, q, AD, { check }).blocking.some((b) => b.code === 'BAD_NUM'));
  const q2 = JSON.parse(JSON.stringify(p)); q2.days[0].meals[0].items[0].id = 'لا-يوجد'; assert(A.validatePlan(c, q2, AD, { check }).blocking.some((b) => b.code === 'BAD_ITEM'));
});
t('صنف صار مستبعداً بعد التوليد: تعارض محدد باليوم والوجبة والصنف، ومنع الإرسال', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 1 }), it = p.days[2].meals[1].items[0]; c.avoid = [it.n];
  const v = A.validatePlan(c, p, AD, { check }); assert.strictEqual(v.canSend, false); const cf = v.conflicts.find((x) => x.item === it.n); assert(cf && cf.d >= 0 && cf.m >= 0 && cf.i >= 0 && cf.day && cf.meal);
});
// ---------- BUG-03
t('تقادم: وزن 80 ← 54 بعد التوليد = «تحتاج تحديث» مع الفرق، والفحص بالأهداف الحالية لا بأهداف اليوم المحفوظة', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 1 }); assert.strictEqual(A.planIsStale(c, p, AD).stale, false);
  c.weight = 54; const s = A.planIsStale(c, p, AD); assert.strictEqual(s.stale, true); const d0 = s.cmp.days[0]; assert(d0.old.p > d0.cur.p && d0.old.k > d0.cur.k, JSON.stringify(d0));
  const v = A.validatePlan(c, p, AD, { check }); assert(v.stale && v.blocking.some((b) => b.code === 'STALE')); assert(v.days.some((d) => d.st !== 'ok'), 'الفحص بالأهداف الحالية يكشف البعد');
  c.weight = 80; assert.strictEqual(A.planIsStale(c, p, AD).stale, false, 'الرجوع للقيمة يلغي التقادم');
  c.phase = AD.phases.find((x) => x.n !== c.phase).n; assert.strictEqual(A.planIsStale(c, p, AD).stale, true, 'تغيير المرحلة');
});
t('تقادم الخطط القديمة بلا توقيع: تُقارن بالأرقام (لا تُعتبر صالحة تلقائياً ولا تُفقد بياناتها)', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 1 }); delete p.sig; const s = A.planIsStale(c, p, AD); assert.strictEqual(s.legacy, true); assert.strictEqual(s.stale, false);
  c.weight = 60; assert.strictEqual(A.planIsStale(c, p, AD).stale, true); assert.strictEqual(p.days.length, 7);
});
t('التوقيع يتغيّر بمدخلات الحساب فقط (لا الاسم ولا الملاحظات)، وتوقيع السلامة منفصل', () => {
  const c = base(), s0 = A.targetSignature(c); c.name = 'اسم آخر'; c.notes = 'x'; assert.strictEqual(A.targetSignature(c), s0); c.age = 31; assert.notStrictEqual(A.targetSignature(c), s0);
  const z = A.safetySignature(c); c.avoid = ['موز']; assert.notStrictEqual(A.safetySignature(c), z); assert.strictEqual(A.targetSignature(c), A.targetSignature(Object.assign({}, c, { avoid: [] })));
});
// ---------- BUG-04
const manualMeal = () => { const c = base(), p = A.planWeek(c, AD, { seed: 1 }), m = p.days[0].meals[1]; m.items = []; ['صدر دجاج', 'أرز أبيض', 'زيت زيتون'].forEach((nm) => assert(A.addItem(p, AD, 0, 1, by(nm).id, 100, c).ok, nm)); return { c, p, m: p.days[0].meals[1] }; };
t('وجبة يدوية من 3 أصناف 100/100/100: «ضبط الجرامات» يغيّرها نحو الهدف ولا يحذف صنفاً', () => {
  const { p, m } = manualMeal(); assert.deepStrictEqual(m.items.map((i) => i.g), [100, 100, 100]);
  const rep = A.refitMeal(p, AD, 0, 1); assert.strictEqual(rep.changed, true); assert.strictEqual(m.items.length, 3); assert(m.items.every((i) => i.g > 0));
  const e0 = Math.abs(rep.before.p - m.target.p) + Math.abs(rep.before.c - m.target.c) + Math.abs(rep.before.f - m.target.f), e1 = Math.abs(rep.after.p - m.target.p) + Math.abs(rep.after.c - m.target.c) + Math.abs(rep.after.f - m.target.f);
  assert(e1 < e0 / 2, e0 + ' → ' + e1); assert(m.items.every((i) => i.role === 'x' && !i.lock));
  console.log('   قبل:', [100, 100, 100].join('/'), 'بعد:', m.items.map((i) => i.g).join('/'), '| بقي ب/ك/د:', rep.residual.p, rep.residual.c, rep.residual.f, '| ممكن:', rep.feasible);
});
t('صنف مثبّت 🔒 يبقى كما هو، والباقي يُضبط؛ وكلها مثبّتة = لا تغيير مع تحذير صريح', () => {
  const { p, m } = manualMeal(); m.items[0].lock = true; m.items[0].g = 150; const g0 = m.items[0].g; const rep = A.rebalanceMeal(p, AD, 0, 1);
  assert.strictEqual(m.items[0].g, g0); assert(rep.lockedItems.length === 1); m.items.forEach((i) => { i.lock = true; }); const before = m.items.map((i) => i.g), r2 = A.rebalanceMeal(p, AD, 0, 1);
  assert.deepStrictEqual(m.items.map((i) => i.g), before); assert.strictEqual(r2.changed, false); assert(r2.warnings.some((w) => w.code === 'NO_FREE'));
});
t('هدف غير ممكن: أقرب نتيجة مع الفرق المتبقي واقتراح، بلا رسالة نجاح وبلا حذف أو صفر', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 1 }), m = p.days[0].meals[1]; m.items = []; A.addItem(p, AD, 0, 1, by('زيت زيتون').id, 10, c); m.target = { p: 60, c: 80, f: 10 };
  const rep = A.rebalanceMeal(p, AD, 0, 1); assert.strictEqual(rep.feasible, false); assert(rep.residual.p > 40); assert(rep.warnings.some((w) => w.code === 'INFEASIBLE' && /بروتين/.test(w.msg))); assert(m.items.length === 1 && m.items[0].g > 0);
});
t('الموازنة تحفظ الاسم المعدّل والمقياس المنزلي والتثبيت', () => {
  const { p, m } = manualMeal(); m.items[1].label = 'أرز بالشعرية'; m.items[1].hm = { u: 'كوب', g: 160 }; A.refitMeal(p, AD, 0, 1); assert.strictEqual(m.items[1].label, 'أرز بالشعرية'); assert.deepStrictEqual(m.items[1].hm, { u: 'كوب', g: 160 });
});
// ---------- BUG-05
t('parseGrams: أرقام عربية وفاصلة عشرية، ويرفض الصفر والسالب والفارغ والنص واللانهائي، بلا قيمة بديلة', () => {
  assert.strictEqual(A.parseGrams('١٢٠').g, 120); assert.strictEqual(A.parseGrams('۷۵').g, 75); assert.strictEqual(A.parseGrams('12٫5').g, 12.5); assert.strictEqual(A.parseGrams(' 80 ').g, 80);
  ['0', '٠', '', '  ', '-5', 'abc', 'Infinity', '1e999', '5000'].forEach((x) => { const r = A.parseGrams(x); assert.strictEqual(r.ok, false, x); assert.strictEqual(r.g, null); });
  assert.strictEqual(A.parseGrams('0').code, 'ZERO'); assert.strictEqual(A.parseGrams('-5').code, 'NEG'); assert.strictEqual(A.parseGrams('').code, 'EMPTY');
});
t('setGrams يرفض الصفر ولا يغيّر الخطة، ويقبل الأرقام العربية ويثبّت الصنف', () => {
  const c = base(), p = A.planWeek(c, AD, { seed: 1 }), it = p.days[0].meals[0].items[0], g0 = it.g; const r = A.setGrams(p, AD, 0, 0, 0, '0'); assert.strictEqual(r.ok, false); assert.strictEqual(p.days[0].meals[0].items[0].g, g0);
  assert.strictEqual(A.setGrams(p, AD, 0, 0, 0, '١٥٠').ok, true); assert.strictEqual(p.days[0].meals[0].items[0].g, 150); assert.strictEqual(p.days[0].meals[0].items[0].lock, true);
});
// ---------- BUG-06
t('لقطة الحساب: لا c.plan داخل الخطة، و30 توليداً متتالياً بلا نمو تراكمي', () => {
  const c = base(), sizes = []; for (let i = 0; i < 30; i++) { c.plan = A.planWeek(JSON.parse(JSON.stringify(c)), AD, { seed: i }); sizes.push(JSON.stringify(c).length); }
  assert(!c.plan.client.plan, 'لا plan.client.plan'); assert(Math.max(...sizes) - Math.min(...sizes) < 6000, sizes.join(',')); console.log('   الحجم بعد التوليد 1/10/30 (KB):', (sizes[0] / 1024).toFixed(1), (sizes[9] / 1024).toFixed(1), (sizes[29] / 1024).toFixed(1));
  const T1 = A.targets(c, AD), T2 = A.targets(c.plan.client, AD); assert.strictEqual(Math.round(T1.days[0].kcal), Math.round(T2.days[0].kcal), 'اللقطة تكفي لإعادة الحساب');
});
t('cleanPlan ينظف خطة قديمة متداخلة دون فقد أيامها', () => {
  const c = base(); let p = A.planWeek(c, AD); for (let i = 0; i < 3; i++) { const x = JSON.parse(JSON.stringify(c)); x.plan = p; x.rawSnap = { big: 'x'.repeat(5000) }; p = Object.assign(A.planWeek(x, AD), { client: x }); }
  assert(p.client.plan.client); const s0 = JSON.stringify(p).length; assert.strictEqual(A.cleanPlan(p), true); assert(!p.client.plan && !p.client.rawSnap); assert.strictEqual(p.days.length, 7); assert(JSON.stringify(p).length < s0 / 2);
});
console.log('\n' + n + ' اختبارات وحدة نجحت');
