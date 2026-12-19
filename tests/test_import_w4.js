// مراجعة Wave4: المستورد التجريبي — معاينة، تطبيق مرتين بلا تكرار، تراجع مطابق بالبايت، رفض التعارض والتكرار والمعرّفات،
// وحجب كل المقترحات (on=0 / draft) حتى لو on=1 في الملف، وحالات اختلاف الطهي معلّقة، والموافقة لا تفتح المقترح.
// W4_PROPOSALS=<مجلد proposals> (افتراضي: tools/foodlib_w4/fixtures لو موجود)
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const R = path.resolve(__dirname, '..'), T = path.join(R, 'tools/foodlib_w4/import_w4.js'), I = require(T);
const P = process.env.W4_PROPOSALS; if (!P || !fs.existsSync(P)) { console.log('تخطّي: W4_PROPOSALS غير محدد'); process.exit(0); }
let n = 0; const ok = (m) => { n++; console.log('✔', m); };
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const run = (a) => JSON.parse(cp.execFileSync('node', [T].concat(a), { encoding: 'utf8', maxBuffer: 1 << 28 }));
const SB = fs.mkdtempSync(path.join(os.tmpdir(), 'w4sb-'));
// 3.19: البيانات في src/ اتعتمدت؛ المستورد يُختبر على بيانات 3.18 (قبل الاعتماد) من سجل git
const B0 = fs.mkdtempSync(path.join(os.tmpdir(), 'w4b0-')); [['src/data.json', 'data.json'], ['src/athlete.json', 'athlete.json'], ['tools/por316/map.js', 'map.js']].forEach(([g, f]) => fs.writeFileSync(path.join(B0, f), cp.execFileSync('git', ['show', '3c8ee04:' + g], { cwd: R, maxBuffer: 1 << 28 })));
process.env.W4_SRC_DIR = B0;
const src0 = { d: sha(path.join(B0, 'data.json')), a: sha(path.join(B0, 'athlete.json')) };

// 1) معاينة لا تكتب شيئاً
const pv = run(['preview', '--proposals', P]); assert.strictEqual(pv.summary.ops, 186); assert.strictEqual(pv.rejected.length, 0); assert(!fs.existsSync(path.join(SB, 'work')));
ok('المعاينة: 186 عملية (8 أصناف معدّلة كوحدة، 44+44 إضافة، 45 رابط، 45 وجبة) ولا كتابة');
// 2) تطبيق ثم تطبيق ثانٍ = صفر عمليات وبايتات ثابتة
const a1 = run(['apply', '--proposals', P, '--out', SB]); assert.strictEqual(a1.summary.ops, 186);
const h1 = ['data.json', 'athlete.json', 'map.json'].map((f) => sha(path.join(SB, 'work', f)));
const a2 = run(['apply', '--proposals', P, '--out', SB]); assert.strictEqual(a2.summary.ops, 0, 'التطبيق الثاني كرّر'); assert.strictEqual(a2.summary.rejected, 0);
assert.deepStrictEqual(['data.json', 'athlete.json', 'map.json'].map((f) => sha(path.join(SB, 'work', f))), h1);
const W = { d: JSON.parse(fs.readFileSync(path.join(SB, 'work/data.json'))), a: JSON.parse(fs.readFileSync(path.join(SB, 'work/athlete.json'))) };
const names = W.d.foods.map((f) => f.n); assert.strictEqual(new Set(names).size, names.length, 'تكرار اسم'); assert.strictEqual(new Set(W.a.foods.map((f) => f.id)).size, W.a.foods.length);
assert.strictEqual(new Set(W.d.bank.map((b) => b.id)).size, W.d.bank.length);
ok('التطبيق مرتين: الثاني صفر عمليات، والبايتات ثابتة، ولا تكرار في الأسماء أو المعرّفات');
// 3) الحجب
const px = W.d.foods.filter((f) => f.w4p), pg = W.a.foods.filter((f) => f.w4p), pb = W.d.bank.filter((b) => b.w4p);
assert.strictEqual(px.length, 44); assert(px.every((f) => f.on === 0 && f.w4p.on === 1 && f.w4p.status === 'pending'), 'مقترح حصص مش محجوب');
assert.strictEqual(pg.length, 44); assert(pg.every((f) => f.draft === true)); assert.strictEqual(pb.length, 45); assert(pb.every((b) => b.on === 0));
assert(px.every((f) => f.w4p.comp.length > 0 && f.w4p.comp.every((c) => /^FDC:\d+$/.test(c.id))), 'مكوّن بلا معرّف ثابت');
ok('الحجب: 44 صنف حصص on=0 (رغم on=1 في الملف) و44 جرامات draft و45 وجبة on=0، وكل مكوّن بمعرّف FDC ثابت');
// 4) لا مساس بالمصدر
assert.deepStrictEqual({ d: sha(path.join(B0, 'data.json')), a: sha(path.join(B0, 'athlete.json')) }, src0); ok('src/data.json وsrc/athlete.json لم يتغيرا');
// 5) الرفض: تعارض قيمة قديمة، تطبيق جزئي، تكرار، تعارض معرّف، null، طهي معلّق، هدف غير معروف
const base = { data: JSON.parse(fs.readFileSync(path.join(B0, 'data.json'))), athlete: JSON.parse(fs.readFileSync(path.join(B0, 'athlete.json'))), map: Object.assign({}, require(path.join(B0, 'map.js'))) };
const PP = I.loadProposals(P), cl = (o) => JSON.parse(JSON.stringify(o));
let w = cl(base); w.data.foods.filter((f) => f.n === 'تفاح')[0].gpe = 999; let r = I.plan(PP, w);
assert(r.rej.some((x) => x.kind === 'change' && x.key === 'تفاح' && /تعارض/.test(x.why)) && !r.ops.some((o) => o.key === 'تفاح'));
assert(r.ops.filter((o) => o.op === 'change').length === 7, 'التعارض أوقف غير الصنف المتعارض');
ok('تعارض قيمة (تفاح gpe ≠ old ولا new): يوقف هذا الصنف فقط، والسبعة الباقية تكمل');
w = cl(base); const ch = PP.changes.filter((c) => c.n === 'موز'); w.data.foods.filter((f) => f.n === 'موز')[0][ch[0].field] = ch[0].new; r = I.plan(PP, w);
assert(r.rej.some((x) => x.key === 'موز' && /جزئي/.test(x.why))); ok('تطبيق جزئي لحقول صنف (موز): مرفوض كوحدة');
const P2 = cl(PP); P2.exAdd.push(cl(P2.exAdd[0])); P2.gAdd.push(Object.assign(cl(P2.gAdd[1]), { n: 'آخر' })); P2.gAdd[P2.gAdd.length - 1].id = P2.gAdd[0].id;
P2.map.P001 = 'شيء آخر'; P2.map.P013 = 'شوفان مطبوخ'; P2.map.N999 = null; P2.map.N998 = 'صنف غير موجود'; P2.bank.push(cl(P2.bank[0]));
P2.exAdd.push(Object.assign(cl(P2.exAdd[1]), { n: 'أرز أبيض' })); P2.gAdd.push(Object.assign(cl(P2.gAdd[2]), { id: 'P001' }));
r = I.plan(P2, cl(base)); const why = (k, key) => (r.rej.filter((x) => x.kind === k && x.key === key)[0] || {}).why || '';
assert(/تكرار/.test(why('exAdd', P2.exAdd[0].n))); assert(/تكرار/.test(why('gAdd', P2.gAdd[0].id))); assert(/تكرار/.test(why('bank', P2.bank[0].id)));
assert(/مربوط بقيمة أخرى/.test(why('map', 'P001'))); assert(/طهي معلّق/.test(why('map', 'P013'))); assert(/null/.test(why('map', 'N999'))); assert(/ليس صنف/.test(why('map', 'N998')));
assert(/موجود بمحتوى مختلف/.test(why('exAdd', 'أرز أبيض'))); assert(/موجود بمحتوى مختلف/.test(why('gAdd', 'P001')));
ok('الرفض: تكرار داخل الحزمة، اسم/معرّف موجود، رابط مربوط بقيمة أخرى، طهي معلّق (P013)، null، وهدف غير معروف');
// 6) الموافقة: لازم موافِق وتاريخ؛ ولا تفتح المقترح
const apf = path.join(SB, 'ap.json'); fs.writeFileSync(apf, JSON.stringify([{ key: px[0].n, by: 'أخصائي تجريبي', at: '2026-12-19', status: 'approved' }, { key: px[1].n, status: 'approved' }, { key: 'غير موجود', by: 'x', at: 'y', status: 'approved' }]));
const ap = run(['approve', '--approvals', apf, '--out', SB]); assert.deepStrictEqual(ap.map((x) => x.ok), [true, false, false]);
const W2 = JSON.parse(fs.readFileSync(path.join(SB, 'work/data.json'))), f0 = W2.foods.filter((f) => f.n === px[0].n)[0]; assert.strictEqual(f0.on, 0); assert.strictEqual(f0.w4p.status, 'approved');
ok('الموافقة: تُرفض بلا موافِق/تاريخ أو لمقترح غير موجود، والمعتمد يفضل on=0 (لا سماح عام)');
// 7) التراجع مطابق بالبايت ثم إعادة التطبيق
const rb = run(['rollback', '--out', SB]); assert.strictEqual(rb.byteIdentical, true);
assert.strictEqual(sha(path.join(SB, 'work/data.json')), src0.d); assert.strictEqual(sha(path.join(SB, 'work/athlete.json')), src0.a);
const a3 = run(['apply', '--proposals', P, '--out', SB]); assert.strictEqual(a3.summary.ops, 186); assert.deepStrictEqual(['data.json', 'athlete.json', 'map.json'].map((f) => sha(path.join(SB, 'work', f))), h1);
ok('التراجع: work مطابق للأصل بالبايت (sha256)، وإعادة التطبيق تعطي نفس البايتات');
fs.rmSync(SB, { recursive: true, force: true });
console.log('\nنجح ' + n + ' فحوص (مستورد Wave4)');
