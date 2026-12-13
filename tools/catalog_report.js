// 2.93: تقرير كتالوج التوسع المعزول (catalog/) — لا يفعّل شيئاً ولا يضيف معاملاً غذائياً. node tools/catalog_report.js [docs/CATALOG_REVIEW.md]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), D = require('../src/data.json');
const tmp = path.join(os.tmpdir(), 'zen_catalog_review.json'); cp.execFileSync(process.execPath, [path.join(__dirname, '../catalog/review.js'), tmp], { stdio: 'ignore' });
const R = JSON.parse(fs.readFileSync(tmp, 'utf8'));
const norm = (s) => s.replace(/[()،,]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').map((w) => w.replace(/^(ال|بال|وال)/, '')).filter((w) => w.length > 1);
const sim = (a, b) => { const A = new Set(norm(a)), B = new Set(norm(b)); let n = 0; A.forEach((w) => { if (B.has(w)) n++; }); return n / Math.max(1, Math.min(A.size, B.size)); };
const foods = R.foods.map((f) => { const near = D.foods.filter((x) => sim(f.n, x.n) >= 0.99 && norm(f.n).length > 1).map((x) => x.n + (x.on ? '' : ' (معطّل)')).slice(0, 3);
  return Object.assign({}, f, { near, why: ['لا وزن حصة (gpe) ولا وحدة (upe) ولا مصدر'].concat(near.length ? ['قريب من صنف قائم: ' + near.join('، ')] : []) }); });
const off = D.foods.filter((f) => !f.on);
const byCat = {}; foods.forEach((f) => { (byCat[f.category] = byCat[f.category] || []).push(f); });
const meals = R.meals, byTag = {}; meals.forEach((m) => { const k = m.tag + ' / ' + ({ B: 'فطار', L: 'غداء', D: 'عشاء', S: 'سناك' }[m.type] || m.type); byTag[k] = (byTag[k] || 0) + 1; });
const allergic = meals.filter((m) => m.possibleAllergens.length).length, enabled = foods.filter((f) => f.on).length + meals.filter((m) => m.on).length;
const imported = ['src', 'build_web.py'].some((p) => { try { return cp.execSync('grep -rlE "catalog/(review|foods-ar)" ' + p, { cwd: path.join(__dirname, '..') }).toString().trim(); } catch (e) { return false; } });
const md = '# كتالوج التوسع الغذائي — تقرير المراجعة (2.93)\n\nمولّد بـ `node tools/catalog_report.js docs/CATALOG_REVIEW.md`. الكتالوج في `catalog/` معزول: لا يستورده التطبيق' + (imported ? ' ⚠️ (وُجد ذكر له في الكود!)' : '') + '، وكل عناصره معطّلة (المفعّل: ' + enabled + ')، ولم يُضف أي معامل غذائي غير موثّق إلى `src/data.json`.\n\n'
  + '## الخلاصة\n\n| المجموعة | العدد | الحالة | المطلوب قبل التفعيل |\n|---|---|---|---|\n'
  + '| أصناف مرشّحة (`foods-ar.txt`) | ' + foods.length + ' | تحتاج مصادر | المرجع ورقم السجل، حالة الطهي، الجزء المأكول، وزن الوحدة، تركيب 100 جم، اشتقاق الحصة، موافقة المراجع (انظر `docs/NUTRITION_SOURCES.md`) |\n'
  + '| منها قريب من اسم صنف قائم | ' + foods.filter((f) => f.near.length).length + ' | تحتاج تصحيح/دمج | التأكد أنه ليس اسماً إقليمياً لصنف موجود |\n'
  + '| أصناف معطّلة في القاعدة الأصلية | ' + off.length + ' | تحتاج مصادر أو تصحيح | ' + off.map((f) => f.n).join('، ') + ' |\n'
  + '| تركيبات وجبات مرشّحة | ' + meals.length + ' | جاهزة للمراجعة | من أصناف مفعّلة بأوزانها الحالية؛ تحتاج اسم وصفة حقيقياً وطريقة تحضير وموافقة المراجع. ' + allergic + ' منها فيها مسببات حساسية محتملة (للعلم، والاستبعاد في المحرك يبقى قاعدة صارمة) |\n\n'
  + '## الوجبات المرشّحة حسب المطبخ والنوع\n\n| المطبخ / النوع | العدد |\n|---|---|\n' + Object.keys(byTag).map((k) => '| ' + k + ' | ' + byTag[k] + ' |').join('\n')
  + '\n\n## الأصناف المرشّحة حسب الفئة (كلها: تحتاج مصادر)\n\n' + Object.keys(byCat).map((c) => '### ' + c + ' (' + byCat[c].length + ')\n\n' + byCat[c].map((f) => '- ' + f.n + (f.near.length ? ' — ⚠️ قريب من صنف قائم: ' + f.near.join('، ') : '')).join('\n')).join('\n\n') + '\n';
if (process.argv[2]) fs.writeFileSync(path.resolve(__dirname, '..', process.argv[2]), md);
console.log({ foods: foods.length, maybeDup: foods.filter((f) => f.near.length).length, disabled: off.length, meals: meals.length, allergic, enabled, imported: !!imported });
