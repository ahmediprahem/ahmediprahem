// مراجعة Wave4: الكمية الموحّدة (E.qty4) + فحص الإرسال + البحث التجريبي + مقاس الطبق + الحجب + الحساسية بهوية المكوّن.
// W4_SANDBOX=<صندوق المستورد/work> اختياري لفحوص بيانات المقترحات.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), E = require(path.join(R, 'src/engine.js')), D = JSON.parse(fs.readFileSync(path.join(R, 'src/data.json'), 'utf8'));
const S = require(path.join(R, 'src/exchange/search.js')), I = require(path.join(R, 'tools/foodlib_w4/import_w4.js'));
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, by = E.byName(D), on = (fn) => { E.W4 = true; try { return fn(); } finally { E.W4 = false; } };

// 0) المفتاح مقفول = نفس السلوك القديم حرفياً
const qOld = (f, e) => { const qn = E.qtyNum(f.upe * e, f.us, f.st); return [qn, f.units ? qn / f.units : 0]; };
let cnt = 0; D.foods.filter((f) => f.on).forEach((f) => { for (let e = 0.5; e <= 4; e += 0.5) { const m = E.lineMacros(f, e), k = qOld(f, e)[1]; assert(m.every((v, i) => Math.abs(v - f.mac[i] * k) < 1e-9)); cnt++; } });
assert(!E.W4); ok('المفتاح مقفول: E.lineMacros مطابق للحساب القديم في ' + cnt + ' حالة');
// 1) القواعد
const egg = by['بيض مسلوق'], bread = by['خبز عربي صغير'], rice = by['أرز أبيض'], chick = by['صدر دجاج بدون جلد'], big = by['خبز مشروح كبير (قطر 47 سم)'];
on(() => {
  let r = E.qty4(egg, 1.5); assert.strictEqual(r.need, 'count'); assert.strictEqual(r.hh, 1.5); assert(/^1½ بيضة/.test(E.lineText(egg, 1.5)) && !/^2/.test(E.lineText(egg, 1.5)));
  assert(Math.abs(E.lineMacros(egg, 1.5)[3] - egg.mac[3] * 1.5 / egg.units) < 1e-9, 'ماكروز 1.5 بيضة');
  ok('1½ بيضة: لا تتحول لبيضتين بصمت — النص 1½ والماكروز لـ1.5 والسطر «يحتاج تأكيد»');
  r = E.qty4(bread, 1.5); assert.strictEqual(r.hh, 0.75); assert(/^¾ رغيف صغير/.test(E.lineText(bread, 1.5))); ok('¾ رغيف صغير محفوظ (القديم كان 1 رغيف و160 سعرة بدل 120)');
  r = E.qty4(rice, 3); assert.strictEqual(r.hh, 9); assert.strictEqual(r.hu, 'ملعقة كبيرة'); assert(/^9 ملاعق كبيرة/.test(E.lineText(rice, 3)));
  assert(/^½ كوب/.test(E.lineText(rice, 8 / 3)), '8 ملاعق = ½ كوب بالضبط'); ok('9 ملاعق أرز تفضل 9 (القديم ½ كوب = 8)، و8 بالضبط تتحول ½ كوب');
  r = E.qty4(chick, 2, 130); assert.strictEqual(r.grams, 130); assert(/^130 جم/.test(E.qty4Text(chick, 2, null, 130))); assert(Math.abs(r.e - 130 / chick.gpe) < 1e-9); ok('الوزن اليدوي (130 جم) لا يتغير لإجبار العدد');
  r = E.qty4(big, 0.5); assert.strictEqual(r.hh, null); assert(/^15 جم/.test(E.lineText(big, 0.5))); ok('½ حصة خبز مشروح كبير: جرامات فقط (القديم «¼ رغيف» = 8 أضعاف الكمية)');
  const alts = E.qty4Alt(egg, 1.5, D, E.ctx({ allergens: [] }, D)); assert(alts.length >= 2 && alts.every((a) => typeof a.dK === 'number' && a.lines.every((l) => by[l.n].g === egg.g)));
  ok('بديل التعذّر: من نفس المجموعة مع فرق السعرات (' + alts.map((a) => a.text + ' ' + a.dK).join(' | ') + ')');
});
// 2) فحص الإرسال: التأكيد والسقف بعد جمع السطور
on(() => {
  const plan = { days: [{ slots: [{ type: 'B', lines: [{ g: egg.g, name: egg.n, e: 1.5 }, { g: rice.g, name: rice.n, e: 3 }, { g: rice.g, name: rice.n, e: 3 }] }] }] };
  let c = E.w4Check(plan, D); assert(c.some((x) => /تأكيد/.test(x.why))); assert(c.some((x) => x.n === rice.n && /السقف/.test(x.why)), 'سقف الأرز بعد الجمع');
  plan.days[0].slots[0].lines[0].qconf = 1; plan.days[0].slots[0].lines.pop(); c = E.w4Check(plan, D); assert.deepStrictEqual(c, []);
  ok('فحص الإرسال: «يحتاج تأكيد» + السقف بعد جمع سطرين من نفس الصنف يمنعان، والتأكيد يرفع المانع');
});
// 3) البحث التجريبي
const F = D.foods.map((f) => f.on ? f : null);
let s = S.w4Search(F, 'فراخ'); assert(s.ids.some((i) => /دجاج/.test(F[i].n))); s = S.w4Search(F, 'رز'); assert(s.ids.some((i) => /أرز/.test(F[i].n)));
assert.strictEqual(S.w4Parse('غداء فيه ٤٠ جم بروتين').n, 40); assert.strictEqual(S.w4Parse('بروتين ٤٠').goal, 'pro'); assert.strictEqual(S.W4N('حلوى'), S.W4N('حلوي'));
s = S.w4Search(F, 'خبز خفيف'); const ks = s.ids.map((i) => F[i].mac[3]); assert(ks.length > 3 && ks.every((k, i) => !i || ks[i - 1] <= k));
s = S.w4Search(F, 'بروتين ٢٠ دجاج'); assert(s.ids.length && Math.abs(F[s.ids[0]].mac[1] - 20) <= Math.abs(F[s.ids[s.ids.length - 1]].mac[1] - 20));
ok('البحث: مرادفات (فراخ/رز)، أرقام عربية (٤٠)، ى=ي، «خفيف» ترتيب تصاعدي للسعرات، و«بروتين ٢٠» الأقرب أولاً');
// 4) مقاس الطبق + القفل + التراجع
const fam = (id, e) => ({ id, ing: [{ n: 'سلطة بلدي بالخس والخيار والطماطم والجزر', e }] });
let it = []; let r = S.w4AddSized(it, fam('M530', 1)); it = r.items; const undo = it; r = S.w4AddSized(it, fam('M531', 1.5)); assert(r.replaced && r.items.length === 1 && r.items[0].id === 'M531');
assert.deepStrictEqual(undo, [{ id: 'M530', fam: 'سلطة بلدي بالخس والخيار والطماطم والجزر', lock: false }], 'التراجع'); r.items[0].lock = true; const r2 = S.w4AddSized(r.items, fam('M532', 2)); assert(!r2.ok && r2.items[0].id === 'M531');
ok('مقاس الطبق: صغير ← متوسط يستبدل بلا تكرار، والتراجع يرجّع النسخة السابقة، والمقفول لا يتغير');
// 5) الحساسية بهوية المكوّن (لا مطابقة نصية): اسم بلا كلمة حليب ومكوّنه زبادي FDC 170886
const cs = I.components('120 جم صوص أبيض تجريبي (FDC 170886) + 30 جم خيار نيء بقشره (FDC 168409)');
assert.deepStrictEqual(cs.map((c) => c.id), ['FDC:170886', 'FDC:168409']); assert(I.compAllergens(cs).indexOf('حساسية الحليب (بروتين الحليب)') >= 0);
assert(I.compAllergens([{ id: 'FDC:999999' }])[0][0] === '?', 'مكوّن بلا هوية');
ok('الحساسية من هوية المكوّن (FDC) لا من نص الاسم، والمكوّن المجهول يمنع الاعتماد');
// 6) الحجب داخل المنتج (حتى لو on=1)
const fx = JSON.parse(JSON.stringify(D.foods[0])); fx.n = 'مقترح تجريبي'; fx.on = 1; fx.w4p = { status: 'approved' }; const D2 = Object.assign({}, D, { foods: D.foods.concat([fx]), bank: D.bank.concat([{ id: 'MX', n: 'وجبة مقترحة', m: [1, 1, 1, 1], on: 1, w4p: {}, ing: [{ n: fx.n, e: 1 }], scal: 1, min: 0, max: 4 }]) });
assert.strictEqual(E.ctx({ allergens: [] }, D2).ok(fx), 0); ok('الحجب: صنف عليه w4p مستبعد من التوليد حتى مع on=1 ومع حالة «معتمد»');
if (process.env.W4_SANDBOX) {
  const DS = JSON.parse(fs.readFileSync(path.join(process.env.W4_SANDBOX, 'data.json'))), AS = JSON.parse(fs.readFileSync(path.join(process.env.W4_SANDBOX, 'athlete.json')));
  const props = DS.foods.filter((f) => f.w4p).map((f) => Object.assign({}, f, { on: 1 })), DX = Object.assign({}, DS, { foods: DS.foods.filter((f) => !f.w4p).concat(props) }), cx = E.ctx({ allergens: [] }, DX);
  assert(props.every((f) => cx.ok(f) === 0)); assert(AS.foods.filter((f) => f.w4p).every((f) => f.draft));
  ok('الصندوق: 44 مقترح حصص (مع on=1 قسراً) محجوبة من التوليد، و44 جرامات draft');
}
console.log('\nنجح ' + n + ' فحوص (Wave4: الكمية والبحث والحجب)');
