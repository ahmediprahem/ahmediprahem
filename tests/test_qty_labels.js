'use strict';
// Day 02: تنسيق وحدات الكميات بالعربي (عرض فقط) — لا تتكرر الوحدة في اسم الصنف («2 بيضات بيضة كاملة»)،
// والكميات والحسابات كما هي تماماً: نفس رقم الكمية، ونفس الماكروز، ونفس الخطة المولَّدة رقماً برقم.
const assert = require('assert'), fs = require('fs'), path = require('path');
const E = require('../src/engine.js'), A = require('../src/athlete.js'), I = require('../src/athimport.js'), DX = require('../src/diets.js');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data.json'), 'utf8')), AD = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/athlete.json'), 'utf8')); A.prepare(AD, I);
let n = 0; const t = (name, fn) => { try { fn(); n++; console.log('✔', name); } catch (e) { console.log('✘', name, '\n   ', e.message.slice(0, 900)); process.exitCode = 1; } };
const by = {}; D.foods.forEach((f) => { by[f.n] = f; });
const NEW = E.lineText;
// الصيغة القديمة حرفياً (قبل Day 02) للمقارنة
const OLD = (f, e, al) => { const qn = E.qtyNum(f.upe * e, f.us, f.st), sh = E.qtyShow(qn, f.us, f.us, f.up); return (sh[0] + ' ' + sh[1] + ' ' + ((al && al[f.n]) || f.dn || f.n)).replace(/\s+/g, ' ').trim(); };
const root = (w) => String(w || '').replace(/^ال/, '').replace(/(ات|ة)$/, '');
const ES = [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 6];
const units = (f) => [f.us, f.up].filter(Boolean);

t('حالات معروفة: الوحدة لا تتكرر في الاسم', () => {
  const G = [['بيضة كاملة', 2, '2 بيضات كاملة'], ['بيضة كاملة', 1, '1 بيضة كاملة'], ['بياض بيض', 1.5, '3 بياض بيض'], ['موز', 2, '1 موزة'], ['بيض مسلوق', 2, '2 بيض مسلوق']];
  for (const [nm, e, want] of G) { const f = by[nm]; assert(f, 'صنف غير موجود: ' + nm); assert.strictEqual(NEW(f, e), want, nm + ' × ' + e + ' (قديم: ' + OLD(f, e) + ')'); }
  const gr = D.foods.find((f) => /^لوح جرانولا/.test(f.n)); assert.strictEqual(NEW(gr, 2).split(' ').slice(0, 3).join(' '), '2 ألواح جرانولا');
  const sr = D.foods.find((f) => /^سمك السردين/.test(f.n)); assert(!/سمكات? سمك/.test(NEW(sr, 2)), NEW(sr, 2));
});

t('كل الأصناف × كل الكميات: رقم الكمية نفسه حرفياً كما في الصيغة القديمة', () => {
  let k = 0; for (const f of D.foods) for (const e of ES) { const a = OLD(f, e).split(' ')[0], b = NEW(f, e).split(' ')[0]; assert.strictEqual(b, a, f.n + ' × ' + e); k++; }
  assert(k > 1000, String(k));
});

t('الصنف الذي لا تتكرر وحدته يبقى نصّه كما هو حرفياً (لا تغيير خارج الحالات المكررة)', () => {
  let changed = 0; for (const f of D.foods) for (const e of ES) {
    const o = OLD(f, e), w = o.split(' '), nm = String(f.dn || f.n).split(' ')[0];
    const dup = units(f).some((u) => u === nm || (root(nm).length >= 2 && root(nm) === root(u)));
    if (!dup) assert.strictEqual(NEW(f, e), o, f.n + ' × ' + e); else { changed++; assert.notStrictEqual(NEW(f, e), o); assert(NEW(f, e).length < o.length); }
    void w;
  }
  assert(changed > 0, 'لم تتغير أي حالة مكررة');
});

t('لا كلمتان متتاليتان من نفس الجذر بعد الكمية (الوحدة ثم الاسم)', () => {
  for (const f of D.foods) for (const e of ES) {
    if (f.us === 'جم' || f.us === 'مل' || /\s/.test(f.us || '')) continue;
    const w = NEW(f, e).split(' '); if (w.length < 3) continue;
    assert(!(root(w[1]).length >= 2 && root(w[1]) === root(w[2])), 'تكرار: ' + NEW(f, e));
  }
});

t('الأسماء المستعارة (اسم العرض للعميل) تمر بنفس القاعدة', () => {
  const f = by['بيضة كاملة']; assert.strictEqual(NEW(f, 2, { 'بيضة كاملة': 'بيضة بلدي' }), '2 بيضات بلدي'); assert.strictEqual(NEW(f, 2, { 'بيضة كاملة': 'أومليت' }), '2 بيضات أومليت');
  const g = D.foods.find((x) => x.us === 'جم'); if (g) assert.strictEqual(NEW(g, 1), OLD(g, 1), 'الجرامات بلا تغيير');
});

t('الماكروز ورقم الكمية لكل سطر لا يتأثران (lineMacros / qtyNum)', () => {
  for (const f of D.foods) for (const e of ES) { const m = E.lineMacros(f, e), qn = E.qtyNum(f.upe * e, f.us, f.st), k = f.units ? qn / f.units : 0; assert.deepStrictEqual(m, f.mac.map((x) => x * k), f.n); }
});

t('خطة أسبوع كاملة بنفس البذرة: كل الأرقام متطابقة مع الصيغة القديمة، والنص وحده يختلف في الحالات المكررة', () => {
  const acts = D.settings.activity.map((a) => a[0]);
  const mk = () => ({ code: 'X', name: 'ع', sex: 'أنثى', weight: 82, height: 162, age: 34, activity: acts[1], goal: D.settings.goals[2][0], macroMode: 'auto_pf', proGkg: 1.8, fatPct: 0.3, choPct: 0.45, proPct: 0.25, meals: 5, conditions: [], allergens: [], keywords: '', love: ['بيضة كاملة', 'موز', 'بياض بيض'], avoid: [], favMeals: [], excludedMeals: [], noBank: {} });
  const seeded = (fn) => { const R = Math.random, N = Date.now; let x = 12345; Math.random = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x80000000; }; Date.now = () => 1797400000000; try { return fn(); } finally { Math.random = R; Date.now = N; } };
  const gen = (impl) => { E.lineText = impl; try { return seeded(() => { const c = mk(), id = DX.LIST[0].id, res = DX.apply(id, c, DX.defaults(id), D, AD, E, A); if (res.ok) DX.commit(c, res); return DX.generate(c, D, AD, E, A); }); } finally { E.lineText = NEW; } };
  const a = gen(OLD), b = gen(NEW); assert(a && b && a.days && a.days.length === 7, 'لم تتولد خطة');
  const strip = (p) => JSON.parse(JSON.stringify(p, (k, v) => (k === 'text' || k === 'generated' ? undefined : v)));
  assert.deepStrictEqual(strip(b), strip(a), 'الأرقام والأصناف يجب أن تتطابق');
  const ta = [], tb = []; a.days.forEach((d) => d.slots.forEach((s) => s.lines.forEach((l) => ta.push(l.text)))); b.days.forEach((d) => d.slots.forEach((s) => s.lines.forEach((l) => tb.push(l.text))));
  assert.strictEqual(ta.length, tb.length); let diff = 0; ta.forEach((x, i) => { if (x !== tb[i]) { diff++; assert.strictEqual(tb[i].split(' ')[0], x.split(' ')[0], 'رقم الكمية في النص'); } });
  console.log('   أسطر الخطة:', ta.length, '— تغيّر نصها (تكرار الوحدة فقط):', diff);
});

console.log(process.exitCode ? '\n✘ فشل' : '\nنجح ' + n + ' اختبارات تنسيق الوحدات');
