// مراجعة Wave4 — توافق الخطط المحفوظة مع الوجبات المتأثرة (weekly.json → changed): خطة محفوظة بالبيانات الحالية،
// ثم فتحها بعد تطبيق المقترحات (الصندوق) — النص المحفوظ، وحمولة «زنها»، والماكروز المعاد حسابها، والمفتاح مقفول/مفتوح.
// node tools/foodlib_w4/saved67.js SANDBOX_WORK_DIR weekly.json > out.json
'use strict';
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../..'), E = require(path.join(R, 'src/engine.js'));
const D0 = JSON.parse(fs.readFileSync(path.join(R, 'src/data.json'))), DS = JSON.parse(fs.readFileSync(path.join(process.argv[2], 'data.json')));
const CH = JSON.parse(fs.readFileSync(process.argv[3])).changed;
const by0 = {}, byS = {}; D0.foods.forEach((f) => { by0[f.n] = f; }); DS.foods.forEach((f) => { byS[f.n] = f; });
const T = ['B', 'L', 'D', 'S'], r1 = (v) => Math.round(v * 10) / 10;
const out = { changedIds: CH.length, rows: [], sum: {} };
let lineDiff = 0, mealDiff = new Set(), textKept = 0, payloadKept = 0, linesN = 0, kcalShift = [], blocksOn = 0, textOnDiff = 0;
// كل وجبات البنك: عشان نتحقق إن قائمة changed (67) هي فعلاً اللي اتغيرت
D0.bank.forEach((b) => {
  const slotT = T[Math.max(0, b.m.indexOf(1))], lines = b.ing.filter((i) => by0[i.n]).map((i) => { const f = by0[i.n]; E.W4 = false; return { g: f.g, name: f.n, e: i.e, text: E.lineText(f, i.e), bank: true }; });
  const plan = { days: [{ slots: [{ type: slotT, lines }] }], client: {} }, stored = JSON.parse(JSON.stringify(plan));
  let diff = 0, k0 = 0, k1 = 0, txt = [];
  lines.forEach((l) => { linesN++;
    const m0 = E.lineMacros(by0[l.name], l.e), m1 = E.lineMacros(byS[l.name], l.e); k0 += m0[3]; k1 += m1[3];
    if (m0.some((v, k) => Math.abs(v - m1[k]) > 1e-6)) { diff++; lineDiff++; txt.push({ n: l.name, e: l.e, old: E.lineText(by0[l.name], l.e), newData: E.lineText(byS[l.name], l.e), kcal: [r1(m0[3]), r1(m1[3])] }); }
  });
  // فتح الخطة المحفوظة بعد تحديث البيانات: النص المحفوظ لا يتغير، وحمولة «زنها» تستعمل l.label || l.text
  if (JSON.stringify(stored) === JSON.stringify(plan)) textKept++;
  if (plan.days[0].slots[0].lines.every((l, i) => (l.label || l.text) === stored.days[0].slots[0].lines[i].text)) payloadKept++;
  if (diff) { mealDiff.add(b.id); kcalShift.push(r1(k1 - k0)); }
  // المفتاح مفتوح: نص موحّد + فحص الإرسال
  E.W4 = true; const chk = E.w4Check(plan, DS); blocksOn += chk.length; const tOn = lines.map((l) => E.lineText(byS[l.name], l.e)); if (tOn.some((t, i) => t !== lines[i].text)) textOnDiff++; E.W4 = false;
  if (diff || CH.indexOf(b.id) >= 0) out.rows.push({ id: b.id, n: b.n, inChanged: CH.indexOf(b.id) >= 0, linesChanged: diff, kcal: [r1(k0), r1(k1)], lines: txt, flagOnTexts: tOn, flagOnBlocks: chk.map((x) => x.why) });
});
const ids = [...mealDiff].sort(), miss = CH.filter((x) => !mealDiff.has(x)), extra = ids.filter((x) => CH.indexOf(x) < 0);
out.sum = { bankMeals: D0.bank.length, linesChecked: linesN, linesMacroChanged: lineDiff, mealsMacroChanged: ids.length, matchesPackageChanged: !miss.length && !extra.length, missingFromOurs: miss, extraInOurs: extra,
  storedTextUnchangedOnReopen: textKept + '/' + D0.bank.length, clientPayloadUsesStoredText: payloadKept + '/' + D0.bank.length,
  kcalShiftPerMeal_minMax: kcalShift.length ? [Math.min(...kcalShift), Math.max(...kcalShift)] : null, flagOn_mealsWithDifferentText: textOnDiff, flagOn_blocks: blocksOn };
console.log(JSON.stringify(out, null, 1));
