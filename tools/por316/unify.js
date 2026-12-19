// 3.16 «الحصة وحدة واحدة»: الأصناف اللي بتتعد (حبة/بيضة/شريحة…) حصتها تبقى عدد صحيح: حصة فاكهة = تفاحة، حصة لحوم = بيضة،
// حصة دهون = 8 حبات لوز. الجرامات (gpe) تتعدّل بنفس النسبة علشان الحصة تبقى نفس الشيء في الحصص والجرامات، والماكروز بتتحسب من العدد الفعلي.
// التوحيد بس لو أقرب عدد صحيح في حدود 20% من القيمة الأصلية؛ الأصناف اللي حصتها أقل من ¾ وحدة (ربع رغيف، نص موزة) تفضل بكسرها المنزلي.
// تشغيل: node tools/por316/unify.js   (idempotent: upe0 بيحفظ القيمة الأصلية)
const fs = require('fs'), path = require('path'), P = path.join(__dirname, '../../src/data.json');
const MEAS = /^(جم|مل|كوب|ملعقة كبيرة|ملعقة صغيرة)$/, r = (x, n) => Math.round(x * Math.pow(10, n)) / Math.pow(10, n);
const D = JSON.parse(fs.readFileSync(P, 'utf8')); let n = 0;
D.foods.forEach(function (f) {
  if (MEAS.test(f.us || '') || !(f.upe > 0)) return;
  var base = f.upe0 != null ? f.upe0 : f.upe, gbase = f.gpe0 != null ? f.gpe0 : f.gpe;
  if (base < 0.75) return;                                     // ربع رغيف / نص موزة: كسر منزلي حقيقي يفضل زي ما هو
  var c = Math.max(1, Math.ceil(base - 0.5));                  // أقرب عدد صحيح (النص بيقرّب لتحت: أحوط للسكري)
  if (Math.abs(c - base) / base > 0.2) { if (f.st !== 1) { f.st = 1; n++; } return; }      // فرق أكبر من 20%: القيمة تفضل والعرض بيتقرّب لأقرب عدد صحيح
  if (Math.abs(base - c) < 1e-6) { if (f.st !== 1) { f.st = 1; n++; } return; }
  if (f.upe0 == null) { f.upe0 = base; f.gpe0 = gbase; }
  var usda = /^USDA FoodData Central/.test(f.src || '');      // 3.19: جرامات الحصة المعتمدة من حزمة مكتبة الأغذية (مقاس USDA) ما تتحسبش تاني من gpe0
  f.upe = c; if (gbase > 0 && !usda) f.gpe = r(gbase * c / base, 1); f.st = 1;
  if (f.mx > 0 && f.mx < c) f.mx = c;
  n++;
});
fs.writeFileSync(P, JSON.stringify(D));
console.log('unified', n, 'foods');
