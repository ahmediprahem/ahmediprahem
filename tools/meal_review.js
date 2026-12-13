// 2.93: مراجعة وجبات البنك آلياً بقواعد مكتوبة وقابلة للتحقق (لا حكم طهوي): يطابق ما يذكره الاسم/الملاحظة بالمكوّنات وحصصها.
// الاستعمال: node tools/meal_review.js [docs/MEALS_REVIEW.md]  — ويفشل إن اختلفت قائمة «الخطأ المؤكد» عن E.mealHoldIds في المحرك.
'use strict';
const fs = require('fs'), path = require('path'), D = require('../src/data.json'), E = require('../src/engine');
const by = {}; D.foods.forEach((f) => { by[f.n] = f; });
// كلمات الاسم → المكوّن المتوقع. prot: بروتين يُقرأ من الاسم والملاحظة معاً، والباقي من الاسم فقط. grp: مجموعة الحصة المتأثرة.
const K = [
  { w: /دجاج|فراخ/, ing: /دجاج|فراخ/, prot: 1, t: 'دجاج' }, { w: /سمك/, ing: /سمك|تونة|سلمون|بلطي|بوري|سردين|ماكريل|هامور|فيليه/, prot: 1, t: 'سمك' },
  { w: /جبن/, ing: /جبن/, prot: 1, t: 'جبنة' }, { w: /(?:^|[\s+(])(?:ال|بال|و|ب)?(?:لحم|لحمة|اللحمة|كفتة)(?=$|[\s)+])/, ing: /لحم/, prot: 1, t: 'لحم' },
  { w: /عدس/, ing: /عدس/, grp: 'leg', t: 'عدس' }, { w: /فول/, ing: /فول/, grp: 'leg', t: 'فول' }, { w: /حمص|فلافل/, ing: /حمص/, grp: 'leg', t: 'حمص' },
  { w: /جميد|لبن|رائب|زبادي/, ing: /لبن|زبادي|حليب|رائب|جميد/, grp: 'dairy', t: 'ألبان (لبن/جميد)' },
  { w: /بطاطا|بطاطس/, ing: /بطاط/, grp: 'starch', t: 'بطاطس' }, { w: /أرز|رز/, ing: /أرز|رز/, grp: 'starch', t: 'أرز' }, { w: /برغل/, ing: /برغل/, grp: 'starch', t: 'برغل' },
  { w: /شعيرية/, ing: /شعيرية/, grp: 'starch', t: 'شعيرية' }, { w: /فريكة/, ing: /فريك/, grp: 'starch', t: 'فريكة' },
  { w: /فطائر|مناقيش|عرايس|مسخن|شاورما/, ing: /خبز|عيش|رقاق|عجين|توست/, grp: 'starch', t: 'خبز/عجين' },
  { w: /باذنجان|مقدوس|متبل/, ing: /باذنجان/, grp: 'veg', t: 'باذنجان' }, { w: /كوسا/, ing: /كوس/, grp: 'veg', t: 'كوسا' }, { w: /زهرة|قرنبيط/, ing: /زهرة|قرنبيط/, grp: 'veg', t: 'زهرة' },
  { w: /ملفوف|كرنب/, ing: /ملفوف|كرنب/, grp: 'veg', t: 'ملفوف' }, { w: /سبانخ/, ing: /سبانخ/, grp: 'veg', t: 'سبانخ' }, { w: /ورق عنب|يالانجي/, ing: /عنب/, grp: 'veg', t: 'ورق عنب' },
  { w: /بندورة|طماطم/, ing: /بندورة|طماطم/, grp: 'veg', t: 'طماطم' }, { w: /طحين/, ing: /طحين/, grp: 'fat', t: 'طحينة' }
];
const MEATY = /عرايس|كبسة|شاورما|كبة|مسخن|صيادية|عجة|شكشوكة/;      // أطباق اسمها يتضمن اللحم/الدجاج/البيض
const PW = ['بيض', 'تون', 'سلمون', 'هامور', 'سمك', 'ديك', 'موزاريلا', 'جبن', 'روبيان', 'جمبري', 'دجاج', 'فراخ', 'لحم', 'كفتة', 'كبد', 'سجق', 'حلوم', 'قريش'];
const named = (i, text) => PW.some((w) => i.n.indexOf(w) >= 0 && text.indexOf(w) >= 0);      // البروتين مذكور بالاسم نفسه
const SG = { leg: [1], dairy: [6, 7, 8], starch: [0], veg: [9], fat: [11] };
function review(b) {
  const name = b.n, text = name + ' ' + (b.note || ''), ings = b.ing.map((i) => ({ n: i.n, e: i.e, g: by[i.n] ? by[i.n].g : -1 })), has = (re) => ings.some((i) => re.test(i.n));
  const cn = new Array(13).fill(0); ings.forEach((i) => { if (i.g >= 0) cn[i.g] += i.e; }); const v = E.countsVals(cn, D);
  const issues = []; let level = 0;      // 0 سليم مبدئياً، 1 ملاحظة، 2 مراجعة، 3 خطأ مؤكد
  const up = (l, m) => { issues.push(m); level = Math.max(level, l); };
  const P = K.filter((k) => k.prot && k.w.test(text)), meat = ings.filter((i) => i.g >= 2 && i.g <= 5);
  if (P.length && !P.some((k) => has(k.ing)) && meat.length) up(3, 'البروتين المذكور (' + P.map((k) => k.t).join(' أو ') + ') غير موجود، والمكوّن ' + meat.map((i) => i.n).join('، '));
  const odd = meat.filter((i) => !named(i, text)); if (!P.length && odd.length && !MEATY.test(name)) up(2, 'مكوّن لحوم غير مذكور في الاسم أو الملاحظة: ' + odd.map((i) => i.n).join('، ') + ' (يضيف حصص لحوم)');
  K.filter((k) => !k.prot && k.w.test(name) && !has(k.ing)).forEach((k) => {
    const other = ings.some((i) => SG[k.grp].indexOf(i.g) >= 0);
    if (k.grp === 'leg' || k.grp === 'dairy') up(3, 'المكوّن «' + k.t + '» غير موجود: حصة ' + (k.grp === 'leg' ? 'البقوليات' : 'الألبان') + ' ناقصة');
    else if (k.grp === 'starch' && !other) up(3, 'المكوّن «' + k.t + '» غير موجود ولا نشويات في الوجبة');
    else if (k.grp === 'starch') up(1, '«' + k.t + '» ممثَّل بنشويات أخرى (' + ings.filter((i) => i.g === 0).map((i) => i.n).join('، ') + ') — نفس مجموعة الحصة');
    else up(2, 'المكوّن «' + k.t + '» غير موجود (' + (k.grp === 'veg' ? 'خضار' : 'دهون') + ')');
  });
  if (ings.some((i) => i.g < 0)) up(3, 'مكوّن غير موجود في قاعدة الأصناف');
  if (ings.length === 1 && level < 2) up(1, 'مكوّن واحد: الوصفة مبسّطة إلى حصة واحدة');
  const decision = ['سليمة مبدئياً — تبقى مفعّلة', 'ملاحظة — تبقى مفعّلة', 'تحتاج مراجعة — تبقى مفعّلة مع التنبيه', 'خطأ مؤكد — معزولة عن التوليد التلقائي حتى التصحيح'][level];
  return { id: b.id, name, note: b.note || '', ings, cn, kcal: Math.round(v.k), level, issues, decision };
}
const R = D.bank.map(review), held = R.filter((r) => r.level === 3).map((r) => r.id).sort(), eng = Object.keys(E.mealHoldIds).sort();
const G = D.groups, ex = (r) => r.cn.map((v, g) => v ? G[g] + ' ' + v : '').filter(Boolean).join('، ');
const row = (r) => '| ' + r.id + ' | ' + r.name + ' | ' + r.ings.map((i) => i.n + ' ×' + i.e).join('، ') + ' | ' + ex(r) + ' | ' + r.kcal + ' | ' + (r.note.replace('الحصة بحسب الكتيّب: ', '') || '—') + ' | ' + (r.issues.join('؛ ') || '—') + ' | ' + r.decision + ' |';
const head = '| المعرّف | الوجبة | المكوّنات (حصص) | الحصص حسب المجموعة | سعرات اسمية | الحصة في المصدر | التناقضات | القرار المقترح |\n|---|---|---|---|---|---|---|---|\n';
const tagged = R.filter((r) => E.bookTagged(D.bank.find((b) => b.id === r.id))), others = R.filter((r) => !E.bookTagged(D.bank.find((b) => b.id === r.id)) && r.level >= 2);
const cnt = (a, l) => a.filter((r) => r.level === l).length;
const md = '# مراجعة وجبات البنك (2.93)\n\nمولّد بـ `node tools/meal_review.js docs/MEALS_REVIEW.md` من `src/data.json`. القواعد آلية ومكتوبة في الأداة: تطابق ما يذكره اسم الوجبة (والبروتين في الملاحظة) مع مكوّناتها ومجموعات حصصها. ليست حكماً طهوياً ولا سريرياً؛ القرار النهائي للمراجع الغذائي.\n\n'
  + '- وسم «الكتيّب» لم يعد يعطّل أي وجبة. الـ' + tagged.length + ' وجبة الموسومة مفعّلة في البنك بمعرّفاتها.\n'
  + '- «خطأ مؤكد» (' + held.length + '): الاسم يذكر مكوّناً من مجموعة حصص أخرى غير موجود، أو بروتيناً غير الموجود. تُعزل عن التوليد التلقائي وبنك الاستوديو فقط (`E.mealHoldIds`)، وتبقى في «بنك الوجبات» بمعرّفها؛ تعديلها من البنك يرفع العزل.\n'
  + '- الخطط المحفوظة لا تتغير (الوجبة في الخطة نسخة بأصنافها).\n\n'
  + '## الوجبات الموسومة «الكتيّب» (' + tagged.length + ')\n\nخطأ مؤكد ' + cnt(tagged, 3) + ' • تحتاج مراجعة ' + cnt(tagged, 2) + ' • ملاحظة ' + cnt(tagged, 1) + ' • سليمة مبدئياً ' + cnt(tagged, 0) + '\n\n' + head + tagged.map(row).join('\n')
  + '\n\n## وجبات أخرى ظهر فيها تنبيه (' + others.length + ' من ' + (R.length - tagged.length) + ')\n\n' + (others.length ? head + others.map(row).join('\n') : 'لا شيء.') + '\n';
if (process.argv[2]) fs.writeFileSync(path.resolve(__dirname, '..', process.argv[2]), md);
console.log({ meals: R.length, tagged: tagged.length, held, review: R.filter((r) => r.level === 2).map((r) => r.id), others: others.map((r) => r.id + ':' + r.level) });
if (JSON.stringify(held) !== JSON.stringify(eng)) { console.error('✘ قائمة الخطأ المؤكد تختلف عن E.mealHoldIds:', eng); process.exitCode = 1; }
