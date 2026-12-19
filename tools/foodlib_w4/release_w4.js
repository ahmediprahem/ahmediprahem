#!/usr/bin/env node
// 3.19 — اعتماد حزمة مكتبة الأغذية (Wave3 = Wave4، نفس البايتات) كما هي بقرار المالك 2026-12-19.
// يطبّق الحزمة على src/data.json وsrc/athlete.json وtools/por316/map.js بالحالة المكتوبة في الحزمة نفسها:
//   أصناف الحصص on من الحزمة (1)، إضافات الجرامات draft من الحزمة (مسودة)، وجبات البنك on من الحزمة (0)، والتعديلات الثمانية كما هي.
//   روابط حالة الطهي المعلّقة (COOK_PENDING) لا تتغير. آمن للتكرار: التشغيل الثاني لا يضيف شيئاً.
// node tools/foodlib_w4/release_w4.js --proposals DIR [--dry]
'use strict';
const fs = require('fs'), path = require('path');
const { plan, exec, loadProposals } = require('./import_w4.js');
const ROOT = path.resolve(__dirname, '../..'), args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const dir = opt('proposals'); if (!dir) { console.error('--proposals'); process.exit(2); }
const SRC = { data: path.join(ROOT, 'src/data.json'), athlete: path.join(ROOT, 'src/athlete.json'), map: path.join(ROOT, 'tools/por316/map.js') };
const raw = (p) => fs.readFileSync(p, 'utf8'), nl = (s) => (s.endsWith('\n') ? '\n' : '');
const map = Object.assign({}, require(SRC.map));
const work = { data: JSON.parse(raw(SRC.data)), athlete: JSON.parse(raw(SRC.athlete)), map };
const r = plan(loadProposals(dir), work);
if (r.rej.some((x) => x.kind !== 'map')) { console.error(JSON.stringify(r.rej, null, 1)); process.exit(1); }   // أي رفض غير روابط الطهي المعلّقة يوقف الإصدار
exec(r.ops, work);
// فك الحجز إلى حالة الحزمة نفسها
work.data.foods.forEach((f) => { if (f.w4p) { f.on = f.w4p.on; delete f.w4p; } delete f.w4chg; });
work.data.bank.forEach((b) => { if (b.w4p) { b.on = b.w4p.on; delete b.w4p; } });
work.athlete.foods.forEach((f) => { if (f.w4p) delete f.w4p; });
const cnt = {}; r.ops.forEach((o) => { cnt[o.op] = (cnt[o.op] || 0) + 1; });
console.log(JSON.stringify({ ops: r.ops.length, byOp: cnt, heldMap: r.rej.map((x) => x.key) }));
if (args.indexOf('--dry') >= 0 || !r.ops.length) process.exit(0);
fs.writeFileSync(SRC.data, JSON.stringify(work.data) + nl(raw(SRC.data)));
fs.writeFileSync(SRC.athlete, JSON.stringify(work.athlete) + nl(raw(SRC.athlete)));
// map.js: نضيف السطور الجديدة ونصحّح المصحَّح فقط، بدون إعادة ترتيب الملف
let m = raw(SRC.map); const q = (v) => (v === null ? 'null' : "'" + String(v).replace(/'/g, "\\'") + "'"), add = [];
r.ops.forEach((o) => {
  if (o.op === 'mapFix') { const rx = new RegExp("(['\"]?)" + o.key + "\\1\\s*:\\s*" + q(o.old).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!rx.test(m)) { console.error('mapFix not found ' + o.key); process.exit(1); } m = m.replace(rx, (s, a) => a + o.key + a + ':' + q(o.new)); }
  if (o.op === 'mapAdd') add.push("'" + o.key + "':" + q(o.new));
});
if (add.length) m = m.replace(/\n\};\s*$/, ',\n' + add.join(',') + '\n};\n');
fs.writeFileSync(SRC.map, m);
delete require.cache[require.resolve(SRC.map)]; const m2 = require(SRC.map);
const bad = r.ops.filter((o) => (o.op === 'mapAdd' || o.op === 'mapFix') && m2[o.key] !== o.new);
if (bad.length) { console.error('map verify failed', bad.map((o) => o.key)); process.exit(1); }
console.log('written');
