// 2.06 حقائق مساعدة لتصنيف «زنها» من free-exercise-db (github.com/yuhonas/free-exercise-db، ترخيص Unlicense المعلن) — قرار المالك 2026-12-04: بشكل مؤقت.
// نأخذ الحقائق فقط (المستوى، دفع/سحب، مركّب/عزل، المعدات) لتمارين wger المطابقة بالاسم؛ لا صور ولا نصوص شرح (مصدرها الأصلي غير موثَّق).
// المطابقة محافظة: الاسم نفسه بعد التطبيع، أو فرق بكلمات محايدة فقط (standing، seated، left/right…). النتيجة تبقى «غير معتمدة» في exzen.
// الاستعمال: node worker/relay/tools/exfacts_fedb.js fedb.json wger_rows.json  ← يكتب worker/relay/exfacts.json
'use strict';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'exfacts.json');
const SYN = [[/\bdb\b/g, 'dumbbell'], [/\bbb\b/g, 'barbell'], [/push ?ups?/g, 'pushup'], [/pull ?ups?/g, 'pullup'], [/chin ?ups?/g, 'chinup'], [/sit ?ups?/g, 'situp'], [/\bwith\b|\bthe\b|\bon\b|\bof\b|\ba\b/g, ' '], [/-/g, ' ']];
const NEU = new Set(['standing', 'seated', 'using', 'left', 'right', 'alternating', 'alternate', 'bench', 'ol', 'version', 'exercise', 'movement']);
const tok = (s) => { s = String(s || '').toLowerCase(); SYN.forEach(([r, v]) => { s = s.replace(r, v); }); return s.replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean).map((w) => w.replace(/(es|s)$/, '')); };
const key = (s) => tok(s).sort().join(' ');
const LV = { beginner: 'beg', intermediate: 'int', expert: 'adv' };
function match(fedb, rows) {
  const F = fedb.map((x) => ({ x, k: key(x.name), t: new Set(tok(x.name)) })), byK = {}; F.forEach((f) => { if (!byK[f.k]) byK[f.k] = f; });
  const out = {};
  rows.forEach((w) => {
    const t = new Set(tok(w.name_en)); let m = byK[key(w.name_en)], how = 'exact';
    if (!m && t.size >= 2) {
      let best = null, bs = 0; F.forEach((f) => { const i = [...t].filter((x) => f.t.has(x)).length, j = i / new Set([...t, ...f.t]).size; if (j > bs) { bs = j; best = f; } });
      if (best) { const d = [...t].filter((x) => !best.t.has(x)).concat([...best.t].filter((x) => !t.has(x))), neu = (x) => NEU.has(x) || (x === 'machine' && t.has('leverage') && best.t.has('leverage')); if (d.length && d.every(neu)) { m = best; how = 'near'; } }
    }
    if (!m) return; const x = m.x;
    out[w.xid] = { n: x.name, how, l: LV[x.level] || '', fo: ['push', 'pull', 'static'].includes(x.force) ? x.force : '', mc: ['compound', 'isolation'].includes(x.mechanic) ? x.mechanic : '', eq: x.equipment || '', cat: x.category || '' };
  });
  return out;
}
module.exports = { match, tok, key };
if (require.main === module) {
  const fedb = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); let rows = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')); if (rows.result) rows = rows.result[0].results;
  const x = match(fedb, rows), o = { _src: 'free-exercise-db (Unlicense) — حقائق فقط، مؤقت بقرار المالك 2026-12-04', at: new Date().toISOString().slice(0, 10), x };
  fs.writeFileSync(OUT, JSON.stringify(o)); const v = Object.values(x); console.log('exfacts.json:', v.length, 'تمريناً (مطابق', v.filter((y) => y.how === 'exact').length, '، قريب', v.filter((y) => y.how === 'near').length, ')');
}
