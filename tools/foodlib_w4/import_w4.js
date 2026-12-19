#!/usr/bin/env node
// مستورد تجريبي لمقترحات مكتبة الغذاء (مراجعة Wave4) — خارج مسار البناء والنشر، ولا يلمس src/ أبداً.
// يكتب في «صندوق» منفصل (--out) فيه: base/ (نسخة البايتات الأصلية) و work/ (البيانات التجريبية) و journal.json.
//   node tools/foodlib_w4/import_w4.js preview  --proposals DIR --out SANDBOX     ← يعرض الفروق فقط (لا يكتب شيئاً)
//   node tools/foodlib_w4/import_w4.js apply    --proposals DIR --out SANDBOX     ← يطبّق على work/ (آمن للتكرار)
//   node tools/foodlib_w4/import_w4.js approve  --approvals FILE --out SANDBOX    ← يسجّل موافقة الأخصائي (المقترح يفضل محجوباً)
//   node tools/foodlib_w4/import_w4.js rollback --out SANDBOX                     ← يرجّع work/ مطابق للأصل بالبايت
// القواعد (CLAUDE-AR.md §2-3): الحزمة تراكمية؛ old أو new لو سبق التطبيق؛ n والمعرّفات ثابتة؛ حقول الصنف وحدة واحدة؛
// رفض التكرار وتعارض المعرّفات؛ كل المقترحات محجوبة (on=0 / draft=true + w4p) حتى مع on=1 في الملف؛ حالات اختلاف الطهي معلّقة.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../..');
const SD = process.env.W4_SRC_DIR;      // للاختبار: مصدر بديل (بيانات 3.18 قبل الاعتماد) بدل src/
const SRC = SD ? { data: path.join(SD, 'data.json'), athlete: path.join(SD, 'athlete.json'), map: path.join(SD, 'map.js') } : { data: path.join(ROOT, 'src/data.json'), athlete: path.join(ROOT, 'src/athlete.json'), map: path.join(ROOT, 'tools/por316/map.js') };
const COMP = JSON.parse(fs.readFileSync(path.join(__dirname, 'components_fdc.json'), 'utf8'));
// روابط جرامات↔حصص فيها اختلاف حالة طهي (CHANGELOG «حالات معلقة»): لا تتغير ولا تتحول null
const COOK_PENDING = ['P013', 'P043', 'P044', 'P106', 'P116', 'P117', 'P118'];
// تصحيح رابط موروث موثّق في CHANGELOG (P032 لوبيا مسلوقة): القيمة القديمة المعروفة
const MAP_FIX = { P032: { old: 'فاصوليا بيضاء مطبوخة', new: 'لوبيا مطبوخة' } };
const FDC_RX = /(\d+(?:\.\d+)?) جم ([^()]+?) \(FDC (\d+)\)/g;

const args = process.argv.slice(2), mode = args[0], opt = (k) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : null; };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const same = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
const die = (m) => { console.error('✘ ' + m); process.exit(2); };

function loadMap() { delete require.cache[require.resolve(SRC.map)]; return Object.assign({}, require(SRC.map)); }
function components(src) { const out = []; let m; FDC_RX.lastIndex = 0; while ((m = FDC_RX.exec(src || ''))) out.push({ id: 'FDC:' + m[3], g: +m[1], n: m[2].trim().replace(/^\+\s*/, '') }); return out; }
function compAllergens(cs) { const s = {}; cs.forEach((c) => { const r = COMP.components[c.id.slice(4)]; (r ? r.allergens : ['?مكوّن غير مسجّل']).forEach((a) => { s[a] = 1; }); }); return Object.keys(s).sort(); }

function plan(P, work) {
  const D = work.data, A = work.athlete, MAP = work.map, ops = [], rej = [], seen = {};
  const byN = {}; D.foods.forEach((f, i) => { byN[f.n] = i; });
  const byId = {}; A.foods.forEach((f, i) => { byId[f.id] = i; });
  const bankId = {}; D.bank.forEach((b, i) => { bankId[b.id] = i; });
  // ---- تعديلات الأصناف القائمة: كل حقول الصنف وحدة واحدة
  const groups = {}; (P.changes || []).forEach((c) => { (groups[c.n] = groups[c.n] || []).push(c); });
  Object.keys(groups).forEach((n) => {
    const cs = groups[n], i = byN[n];
    if (i == null) { rej.push({ kind: 'change', key: n, why: 'الصنف غير موجود بالاسم n' }); return; }
    const f = D.foods[i], st = cs.map((c) => same(f[c.field], c.new) ? 'done' : same(f[c.field], c.old) ? 'todo' : 'conflict');
    if (st.indexOf('conflict') >= 0) { rej.push({ kind: 'change', key: n, why: 'تعارض: القيمة الحالية ليست old ولا new', fields: cs.filter((c, k) => st[k] === 'conflict').map((c) => ({ field: c.field, now: f[c.field], old: c.old, new: c.new })) }); return; }
    if (st.indexOf('todo') >= 0 && st.indexOf('done') >= 0) { rej.push({ kind: 'change', key: n, why: 'تطبيق جزئي سابق لحقول الصنف (لازم الوحدة كاملة)' }); return; }
    if (st[0] === 'done') return;
    ops.push({ op: 'change', key: n, fields: cs.map((c) => ({ field: c.field, old: c.old, new: c.new })) });
  });
  // ---- إضافات الحصص
  (P.exAdd || []).forEach((x) => {
    if (!x.n || x.cooked == null) { rej.push({ kind: 'exAdd', key: x.n || '?', why: 'غياب هوية (n) أو حالة (cooked)' }); return; }
    if (seen['ex:' + x.n]) { rej.push({ kind: 'exAdd', key: x.n, why: 'تكرار داخل الحزمة' }); return; } seen['ex:' + x.n] = 1;
    const blocked = Object.assign({}, x, { on: 0, w4p: { on: x.on, status: 'pending', comp: components(x.src) } });
    blocked.w4p.allergens = compAllergens(blocked.w4p.comp);
    if (byN[x.n] != null) { if (same(D.foods[byN[x.n]], blocked)) return; rej.push({ kind: 'exAdd', key: x.n, why: 'الاسم n موجود بمحتوى مختلف' }); return; }
    ops.push({ op: 'exAdd', key: x.n, rec: blocked });
  });
  // ---- إضافات الجرامات
  (P.gAdd || []).forEach((x) => {
    if (!x.id || !x.st) { rej.push({ kind: 'gAdd', key: x.id || '?', why: 'غياب هوية (id) أو حالة (st)' }); return; }
    if (seen['g:' + x.id]) { rej.push({ kind: 'gAdd', key: x.id, why: 'تكرار داخل الحزمة' }); return; } seen['g:' + x.id] = 1;
    const ex = (P.exAdd || []).filter((y) => y.n === x.n)[0];
    const blocked = Object.assign({}, x, { draft: true, w4p: { status: 'pending', comp: components(x.src) } });
    blocked.w4p.allergens = compAllergens(blocked.w4p.comp);
    if (ex && ex.cooked !== x.st) { rej.push({ kind: 'gAdd', key: x.id, why: 'حالة الطهي في الجرامات تختلف عن الحصص' }); return; }
    if (byId[x.id] != null) { if (same(A.foods[byId[x.id]], blocked)) return; rej.push({ kind: 'gAdd', key: x.id, why: 'المعرّف id موجود بمحتوى مختلف' }); return; }
    ops.push({ op: 'gAdd', key: x.id, rec: blocked });
  });
  // ---- الروابط
  Object.keys(P.map || {}).forEach((k) => {
    const v = P.map[k];
    if (COOK_PENDING.indexOf(k) >= 0) { rej.push({ kind: 'map', key: k, why: 'اختلاف حالة طهي معلّق (لا يتغير ولا يتحول null)' }); return; }
    if (v === null) { rej.push({ kind: 'map', key: k, why: 'null يعني مكوّناً حراً؛ مرفوض في المقترحات' }); return; }
    if (same(MAP[k], v)) return;
    if (MAP[k] !== undefined) { const fx = MAP_FIX[k]; if (fx && fx.new === v && same(MAP[k], fx.old)) { ops.push({ op: 'mapFix', key: k, old: fx.old, new: v }); return; } rej.push({ kind: 'map', key: k, why: 'المعرّف مربوط بقيمة أخرى', now: MAP[k], proposed: v }); return; }
    const okTarget = byN[v] != null || (P.exAdd || []).some((y) => y.n === v);
    if (!okTarget) { rej.push({ kind: 'map', key: k, why: 'الهدف ليس صنف حصص معروفاً', proposed: v }); return; }
    ops.push({ op: 'mapAdd', key: k, new: v });
  });
  // ---- بنك الوجبات
  (P.bank || []).forEach((b) => {
    if (!b.id) { rej.push({ kind: 'bank', key: '?', why: 'غياب المعرّف' }); return; }
    if (seen['b:' + b.id]) { rej.push({ kind: 'bank', key: b.id, why: 'تكرار داخل الحزمة' }); return; } seen['b:' + b.id] = 1;
    const miss = b.ing.filter((i) => byN[i.n] == null && !(P.exAdd || []).some((y) => y.n === i.n)).map((i) => i.n);
    if (miss.length) { rej.push({ kind: 'bank', key: b.id, why: 'مكوّن غير موجود', miss }); return; }
    const blocked = Object.assign({}, b, { on: 0, w4p: { on: b.on, status: 'pending' } });
    if (bankId[b.id] != null) { if (same(D.bank[bankId[b.id]], blocked)) return; rej.push({ kind: 'bank', key: b.id, why: 'المعرّف موجود بمحتوى مختلف' }); return; }
    ops.push({ op: 'bankAdd', key: b.id, rec: blocked });
  });
  return { ops, rej };
}

function exec(ops, work) {
  const D = work.data, A = work.athlete;
  ops.forEach((o) => {
    if (o.op === 'change') { const f = D.foods.filter((x) => x.n === o.key)[0]; o.fields.forEach((c) => { f[c.field] = c.new; }); f.w4chg = o.fields.map((c) => c.field); }
    else if (o.op === 'exAdd') D.foods.push(o.rec);
    else if (o.op === 'gAdd') A.foods.push(o.rec);
    else if (o.op === 'mapAdd' || o.op === 'mapFix') work.map[o.key] = o.new;
    else if (o.op === 'bankAdd') D.bank.push(o.rec);
  });
}

function loadProposals(dir) {
  const j = (n) => rd(path.join(dir, n + '.json'));
  return { changes: j('exchange_foods_changes'), exAdd: j('exchange_foods_additions'), gAdd: j('grams_foods_additions'), map: j('map_additions'), bank: j('meals_bank_additions') };
}
function paths(out) { return { base: path.join(out, 'base'), work: path.join(out, 'work'), j: path.join(out, 'journal.json') }; }
function ensure(out) {
  const p = paths(out);
  if (path.resolve(out).startsWith(path.join(ROOT, 'src')) || path.resolve(out).startsWith(path.join(ROOT, 'worker'))) die('الصندوق لا يكون داخل src/ أو worker/ (مسار النشر)');
  if (!fs.existsSync(p.base)) {
    fs.mkdirSync(p.base, { recursive: true }); fs.mkdirSync(p.work, { recursive: true });
    fs.copyFileSync(SRC.data, path.join(p.base, 'data.json')); fs.copyFileSync(SRC.athlete, path.join(p.base, 'athlete.json'));
    fs.writeFileSync(path.join(p.base, 'map.json'), JSON.stringify(loadMap(), null, 1));
    ['data.json', 'athlete.json', 'map.json'].forEach((n) => fs.copyFileSync(path.join(p.base, n), path.join(p.work, n)));
    fs.writeFileSync(p.j, JSON.stringify({ created: new Date().toISOString(), base: { data: sha(fs.readFileSync(SRC.data)), athlete: sha(fs.readFileSync(SRC.athlete)) }, runs: [] }, null, 1));
  }
  return p;
}
function loadWork(p) { return { data: rd(path.join(p.work, 'data.json')), athlete: rd(path.join(p.work, 'athlete.json')), map: rd(path.join(p.work, 'map.json')) }; }
function saveWork(p, w) { fs.writeFileSync(path.join(p.work, 'data.json'), JSON.stringify(w.data)); fs.writeFileSync(path.join(p.work, 'athlete.json'), JSON.stringify(w.athlete)); fs.writeFileSync(path.join(p.work, 'map.json'), JSON.stringify(w.map, null, 1)); }
function summary(r) { const c = {}; r.ops.forEach((o) => { c[o.op] = (c[o.op] || 0) + 1; }); return { ops: r.ops.length, byOp: c, rejected: r.rej.length }; }

if (require.main === module) {
  const out = opt('out');
  if (mode === 'preview') {
    const P = loadProposals(opt('proposals') || die('--proposals')), w = out && fs.existsSync(paths(out).work) ? loadWork(paths(out)) : { data: rd(SRC.data), athlete: rd(SRC.athlete), map: loadMap() };
    const r = plan(P, w); console.log(JSON.stringify({ mode: 'preview', summary: summary(r), ops: r.ops.map((o) => o.rec ? { op: o.op, key: o.key } : o), rejected: r.rej }, null, 1));
  } else if (mode === 'apply') {
    if (!out) die('--out'); const p = ensure(out), P = loadProposals(opt('proposals') || die('--proposals')), w = loadWork(p), r = plan(P, w);
    exec(r.ops, w); if (r.ops.length) saveWork(p, w);
    const J = rd(p.j); J.runs.push({ at: new Date().toISOString(), mode, summary: summary(r), rejected: r.rej }); fs.writeFileSync(p.j, JSON.stringify(J, null, 1));
    console.log(JSON.stringify({ mode, summary: summary(r), rejected: r.rej.map((x) => x.kind + ':' + x.key + ' — ' + x.why) }, null, 1));
  } else if (mode === 'approve') {
    // الموافقة تُسجَّل فقط ولا تفتح المقترح (on/draft يفضلوا كما هم): لازم هوية + حالة + موافِق + تاريخ
    if (!out) die('--out'); const p = ensure(out), w = loadWork(p), AP = rd(opt('approvals') || die('--approvals')), res = [];
    AP.forEach((a) => {
      const f = w.data.foods.filter((x) => x.w4p && x.n === a.key)[0] || w.athlete.foods.filter((x) => x.w4p && x.id === a.key)[0];
      if (!f) return res.push({ key: a.key, ok: false, why: 'مقترح غير موجود' });
      if (!(f.n && (f.cooked != null || f.st))) return res.push({ key: a.key, ok: false, why: 'غياب هوية أو حالة' });
      if (!a.by || !a.at || a.status !== 'approved') return res.push({ key: a.key, ok: false, why: 'غياب موافقة صريحة (by/at/status)' });
      if (f.w4p.allergens && f.w4p.allergens.some((x) => x[0] === '?')) return res.push({ key: a.key, ok: false, why: 'مكوّن بلا هوية في جدول المكونات' });
      f.w4p.status = 'approved'; f.w4p.by = a.by; f.w4p.at = a.at; res.push({ key: a.key, ok: true });
    });
    saveWork(p, w); console.log(JSON.stringify(res, null, 1));
  } else if (mode === 'rollback') {
    if (!out) die('--out'); const p = paths(out); if (!fs.existsSync(p.base)) die('لا يوجد صندوق');
    ['data.json', 'athlete.json', 'map.json'].forEach((n) => fs.copyFileSync(path.join(p.base, n), path.join(p.work, n)));
    const J = rd(p.j), ok = sha(fs.readFileSync(path.join(p.work, 'data.json'))) === J.base.data && sha(fs.readFileSync(path.join(p.work, 'athlete.json'))) === J.base.athlete;
    J.runs.push({ at: new Date().toISOString(), mode, byteIdentical: ok }); fs.writeFileSync(p.j, JSON.stringify(J, null, 1));
    console.log(JSON.stringify({ mode, byteIdentical: ok })); if (!ok) process.exit(1);
  } else { console.log('الاستعمال: preview|apply|approve|rollback --proposals DIR --out SANDBOX'); process.exit(1); }
}
module.exports = { plan, exec, loadProposals, components, compAllergens, COOK_PENDING };
