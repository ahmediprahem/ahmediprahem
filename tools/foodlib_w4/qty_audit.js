// مراجعة منطق الكميات المنزلية والجرامات (قراءة فقط): نص الاستوديو (v4 amount) مقابل نص الخطة/العميل (E.lineText) والماكروز (E.lineMacros)
// node tools/foodlib_w4/qty_audit.js [data.json] > out.json
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.resolve(__dirname, '../..'), DP = process.argv[2] || path.join(R, 'src/data.json');
const D = JSON.parse(fs.readFileSync(DP, 'utf8'));
const E = require(path.join(R, 'src/engine.js'));
const V = fs.readFileSync(path.join(R, 'src/exchange/v4.js'), 'utf8');
const ctx = { F: D.foods }; vm.runInNewContext(V.slice(V.indexOf('function v4G('), V.indexOf('match=function(id,q)')), ctx);
const num = (t) => { const m = String(t).match(/^(?:حوالي )?(\d*)([¼½¾⅓⅔]?)/); if (!m || (!m[1] && !m[2])) return null; return (+m[1] || 0) + ({ '¼': .25, '½': .5, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 }[m[2]] || 0); };
const out = { foods: 0, cases: 0, silent: [], disagree: [], gramsOnly: 0 }, seen = {};
D.foods.forEach((f, id) => {
  if (!f.on || f.deleted) return; out.foods++;
  for (let e = 0.5; e <= 4.0001; e += 0.5) {
    const q = f.upe * e, qn = E.qtyNum(q, f.us, f.st), studio = ctx.amount(id, e), client = E.lineText(f, e);
    out.cases++;
    if (f.us === 'جم' || f.us === 'مل') { out.gramsOnly++; continue; }
    const rel = q ? Math.abs(qn - q) / q : 0;
    // نص العميل: هل فيه وحدة غير وحدة الصنف (تحويل ملاعق لأكواب)؟
    const key = f.n + '|' + e;
    if (rel > 0.02 && !seen[key]) { seen[key] = 1; out.silent.push({ n: f.n, us: f.us, st: f.st, e, q: +q.toFixed(3), client, studio, macroBasis: +qn.toFixed(3), errPct: +(rel * 100).toFixed(1) }); }
    const sn = num(studio), cn = num(client), cUnit = client.replace(/^[\d¼½¾⅓⅔ ]+/, '').split(' ')[0];
    if (sn != null && cn != null && Math.abs(sn - cn) > 1e-6 && cUnit === (f.us.split(' ')[0])) out.disagree.push({ n: f.n, us: f.us, e, studio, client });
  }
});
out.silentCount = out.silent.length; out.disagreeCount = out.disagree.length;
const pick = (n, e) => { const id = D.foods.findIndex((x) => x.n === n); if (id < 0) return null; const f = D.foods[id]; return { n, e, us: f.us, upe: f.upe, st: f.st, q: f.upe * e, studio: ctx.amount(id, e), client: E.lineText(f, e), macroQty: E.qtyNum(f.upe * e, f.us, f.st) }; };
out.spot = [pick('بيض مسلوق', 1.5), pick("خبز عربي صغير", 1.5), pick('أرز أبيض مطبوخ', 3), pick('أرز أبيض', 3)].filter(Boolean);
console.log(JSON.stringify(out, null, 1));
