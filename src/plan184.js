// ================= 1.84 (ر6 = ذ3+ذ4) المخطِّط الذكي والمراجِع — docs/ai_meal_assistant_plan.md البند 6، اعتماد المالك 2026-11-28 («ابدأ»)
// الوجبات المبهمة (بلا وصف أو «نوّع له») في معاينة الأسبوع: «🧠 خطّط بذكاء» ← المحطة (gpt-oss ← Gemini ← Qwen) تختار لكل يوم أصنافاً من قائمة المسموح للعميل فقط
// مع سطر «💡 لماذا؟» للأخصائي ← تُطبَّق بالمحرك الحسابي نفسه من ر4 (s179Put: بدائل بالحصص نفسها، ورفض أي يوم يخرج عن حدود الفحص). الذكاء الاصطناعي لا يكتب رقماً.
// المراجِع (قواعد ثابتة): لا تكرار للصنف الرئيسي في يومين متتاليين، ولا صنف مستبعد للعميل، وحدود الفحص؛ ما يخالف يُعاد للمخطِّط بملاحظة (مرتان على الأكثر) ثم يُعلَّم ⚠.
// «↻» لوجبة أو ليوم: يُعاد ذلك اليوم من نسخته قبل التخطيط، وتُختار أصناف أخرى، ويبقى باقي الأسبوع. وإن تعطّل الذكاء الاصطناعي يبقى تناوب ر4 كما هو.
var P184 = { busy: 0, msg: '' };
function p184Ctx(c) { var cl = ec(c); return { cl: cl, cx: E.ctx(cl, D), units: (c.ai176 && c.ai176.units) || 'home' }; }
function p184Hint(c, gi, name) { var m = c.ai176, out = ''; if (!m) return ''; var g = m.groups[gi]; (g ? g.meals : []).forEach(function (ml, mi) { if (s179Norm(ml.name) !== s179Norm(name)) return; out = ml.desc || ''; var P = m.parsed && m.parsed.res; if (P) P.meals.forEach(function (x) { if (x.key === 'g' + gi + 'm' + mi && x.understood) out = x.understood; }); }); return (out + (m.notes ? ' | ' + m.notes : '')).slice(0, 200); }
function p184Opts(X, slot) {      // لكل مجموعة في الخانة: أصناف مسموحة للعميل تناسب نوع الوجبة (الشائع والمحبوب أولاً)
  var t = { B: 0, L: 1, D: 2, S: 3 }[slot.type] || 0, g13 = E.actualGroups(slot), out = {}, mt = function (f) { try { return E.fmeta(f) || {}; } catch (e) { return {}; } };
  g13.forEach(function (e, g) { if (!(e > 0)) return; var fam = g >= 2 && g <= 5 ? [2, 5] : g >= 6 && g <= 8 ? [6, 8] : [g, g];      // البروتين: العائلة كلها (لحوم وأجبان، أو ألبان) والأقرب مجموعةً أولاً؛ المحرك يحوّل بالمكافئ ويوازن
    var L = D.foods.filter(function (f) { return f.g >= fam[0] && f.g <= fam[1] && f.on !== 0 && !f.deleted && X.cx.ok(f) && !X.cx.avoid[f.n] && +f.m[t] && (X.cx.love[f.n] || !(mt(f).x && !X.cl.exotic)); })
    .sort(function (p, q) { return Math.abs(p.g - g) - Math.abs(q.g - g) || (X.cx.love[q.n] ? 1 : 0) - (X.cx.love[p.n] ? 1 : 0) || p.o - q.o; }).slice(0, 14).map(function (f) { return f.n; }); if (L.length) out[S179_GL[g] + (out[S179_GL[g]] ? ' ' + g : '')] = L; });
  return out;
}
function p184Targets(V) { var T = []; V.rep.forEach(function (o) { o.meals.forEach(function (r, i) { if (r.st === 'none' || r.planned) T.push({ d: o.d, i: i, r: r, gi: o.gi }); }); }); return T; }
function p184Main(slot, foods) { var by = E.byName(D); return (foods || []).filter(function (n) { var f = by[n]; return f && f.g >= 2 && f.g <= 8; })[0] || ''; }      // المصدر الرئيسي = أول بروتين أو ألبان
function p184Req(c, V, d, list, X, fb) {      // طلب يوم واحد (مُجهّل)
  var day = V.plan.days[d];
  return list.map(function (t) {
    var slot = day.slots.filter(function (s) { return s179Norm(s.name) === s179Norm(t.r.name); })[0]; if (!slot) return null;
    var g13 = E.actualGroups(slot), prev = (d > 0 ? (V.rep[d - 1].meals[t.i] || {}).foods || [] : []).concat(d > 1 ? [p184Main(null, (V.rep[d - 2].meals[t.i] || {}).foods)].filter(Boolean) : []);      // أمس كله، ورئيسي أول أمس (تنوع لا «أ-ب-أ-ب»)
    return { key: d + '_' + t.i, name: t.r.name, type: slot.type, groups: g13.map(function (e, g) { return e > 0 ? S179_GL[g] + ' ' + (Math.round(e * 2) / 2) : ''; }).filter(Boolean), hint: p184Hint(c, t.gi, t.r.name), opts: p184Opts(X, slot), avoid_repeat: prev.concat((t.r.foods || []).filter(function () { return !!fb; })) };
  }).filter(Boolean);
}
function p184ApplyDay(c, V, d, res, X) {      // اختيار المخطِّط ← بدائل بالحصص نفسها (s179Put) مع حماية حدود الفحص
  var day = V.plan.days[d], by = E.byName(D);
  (res.meals || []).forEach(function (m) {
    var i = +String(m.key).split('_')[1], r = V.rep[d].meals[i]; if (!r) return; var slot = day.slots.filter(function (s) { return s179Norm(s.name) === s179Norm(r.name); })[0]; if (!slot) return;
    r.notes = r.notes.filter(function (x) { return x.indexOf('بلا وصف') < 0; }); r.items = []; r.foods = []; r.why = m.why || ''; r.planned = 1;
    var st = { tIdx: { B: 0, L: 1, D: 2, S: 3 }[slot.type] || 0, cl: X.cl, cx: X.cx, T: V.T, units: X.units, r: r }, prim = 0, O = p184Opts(X, slot), used = {}, n0 = r.notes.length;
    (m.foods || []).forEach(function (n) {
      var f = by[n]; if (!f || !X.cx.ok(f)) return; var key = Object.keys(O).filter(function (k) { return O[k].indexOf(n) >= 0; })[0], alts = [n].concat(key ? O[key].filter(function (x) { return x !== n && !used[x] && (m.foods || []).indexOf(x) < 0; }).slice(0, 3) : []), done = '', last = '';
      for (var a = 0; a < alts.length && !done; a++) { var fa = by[alts[a]]; if (!fa) continue; var why = s179Put(st, day, slot, fa, alts[a], !prim && fa.g >= 2 && fa.g <= 8); if (!why) done = alts[a]; else last = why; }      // رُفض اختيار المخطِّط: تُجرَّب الخيارات التالية من مجموعته
      if (done) { used[done] = 1; r.items.push(done); r.foods.push(done); if (by[done].g >= 2 && by[done].g <= 8) prim = 1; if (done !== n) r.notes.push('ℹ «' + n + '» لا يناسب حصص اليوم، فاستُعمل «' + done + '» من مجموعته'); }
      else if (last) r.notes.push('ℹ لم يُطبَّق «' + n + '» حفاظاً على حدود الفحص، وبقي اختيار المحرك');
    });
    for (var q = n0; q < r.notes.length; q++) if (r.notes[q].charAt(0) !== 'ℹ' && r.notes[q].charAt(0) !== '⚠') r.notes[q] = 'ℹ ' + r.notes[q];      // ملاحظات الحماية في الوجبات المخطَّطة معلومات لا تنبيهات
    day.slots.forEach(function (s) { s.lines.forEach(function (l) { if (l.w179) { delete l.w179; l.ai = 1; l.manual = true; } if (l.mv179) { delete l.mv179; l.manual = true; } }); });
    r.st = r.notes.some(function (x) { return x.charAt(0) !== 'ℹ'; }) ? 'warn' : 'ai';
  });
  E.dayStats(day, V.T, D); var ck = s179Chk(day, V.T, D), n0 = day.nominal; V.rep[d].kcal = Math.round(n0[0] * 4 + n0[1] * 4 + n0[2] * 9); V.rep[d].errK = Math.round(ck.k * 1000) / 10;
}
function p184BaseErr(V, d) { V.baseErr = V.baseErr || {}; if (V.baseErr[d] == null) { var b = JSON.parse(JSON.stringify(V.base[d])); E.dayStats(b, V.T, D); V.baseErr[d] = s179Chk(b, V.T, D).k; } return V.baseErr[d]; }
function p184Review(c, V, X, days) {      // المراجِع: قواعد ثابتة لكل يوم مخطَّط ← ملاحظات محددة
  var out = {};
  days.forEach(function (d) { var fb = [], day = V.plan.days[d];
    V.rep[d].meals.forEach(function (r, i) { if (!r.planned) return; var prev = d > 0 ? V.rep[d - 1].meals[i] : null, a = p184Main(null, r.foods), b = prev && p184Main(null, prev.foods);
      if (a && b && a === b) fb.push('«' + r.name + '»: «' + a + '» تكرر من أمس، اختر غيره'); });
    day.slots.forEach(function (s) { s.lines.forEach(function (l) { var f = E.byName(D)[l.name]; if (f && !X.cx.ok(f)) fb.push('«' + l.name + '» مستبعد للعميل'); }); });
    if (s179Chk(day, V.T, D).k > Math.max(0.05, p184BaseErr(V, d) + 0.001)) fb.push('اليوم خارج حدود الفحص؛ اختر أصنافاً أقرب لحصص المجموعات');      // لا يُلام المخطِّط على يوم كان خارج الحدود قبله
    if (fb.length) out[d] = fb; });
  return out;
}
function p184FixRepeats(c, V, X, days) {      // تكرار بقي بعد جولتَي المراجِع: يختار المحرك صنفاً رئيسياً مسموحاً آخر من الخيارات نفسها (حتمي، بلا ذكاء اصطناعي)
  days.slice().sort(function (a, b) { return a - b; }).forEach(function (d) {
    if (d < 1) return; var fix = [];
    V.rep[d].meals.forEach(function (r, i) { if (!r.planned) return; var a = p184Main(null, r.foods), y = p184Main(null, (V.rep[d - 1].meals[i] || {}).foods), t = d < 6 ? p184Main(null, (V.rep[d + 1].meals[i] || {}).foods) : ''; if (!a || a !== y) return;
      var slot = V.base[d].slots.filter(function (s) { return s179Norm(s.name) === s179Norm(r.name); })[0]; if (!slot) return; var o = p184Opts(X, slot), by = E.byName(D), g0 = by[a] && by[a].g, alt = '';
      Object.keys(o).forEach(function (k) { if (alt) return; o[k].forEach(function (n) { if (!alt && n !== a && n !== t && by[n] && by[n].g >= 2 && by[n].g <= 8 && (by[n].g === g0 || Math.abs(by[n].g - g0) <= 2)) alt = n; }); });
      if (alt) fix.push({ i: i, foods: r.foods.map(function (n) { return n === a ? alt : n; }), why: r.why }); });
    if (!fix.length) return; V.plan.days[d] = JSON.parse(JSON.stringify(V.base[d]));
    var meals = V.rep[d].meals.map(function (r, i) { if (!r.planned) return null; var f = fix.filter(function (x) { return x.i === i; })[0]; return { key: d + '_' + i, foods: f ? f.foods : r.foods || [], why: r.why || '' }; }).filter(Boolean);
    p184ApplyDay(c, V, d, { meals: meals }, X); fix.forEach(function (f) { var r = V.rep[d].meals[f.i]; if (r) r.notes.push('ℹ المراجِع غيّر الصنف الرئيسي حتى لا يتكرر من أمس'); });
  });
}
function p184Day(c, V, d, X, fb) {      // يوم واحد: من نسخته قبل التخطيط ← المخطِّط ← التطبيق
  var list = p184Targets(V).filter(function (t) { return t.d === d; }); if (!list.length) return Promise.resolve(0);
  V.plan.days[d] = JSON.parse(JSON.stringify(V.base[d]));
  var keepFoods = {}; list.forEach(function (t) { keepFoods[t.i] = t.r.foods || []; });
  var req = p184Req(c, V, d, list, X, fb); if (!req.length) return Promise.resolve(0);
  return hxFetch('POST', '/v1/ai/food', { mode: 'plan', meals: req, likes: Object.keys(X.cx.love || {}).slice(0, 15), feedback: fb || [] }, true).then(function (j) {
    if (!j || !j.ok) throw new Error((j && (j.reason || j.error)) || 'تعذّر التخطيط الآن'); j.meals.forEach(function (m) { delete keepFoods[+String(m.key).split('_')[1]]; });
    Object.keys(keepFoods).forEach(function (i) { if (keepFoods[i].length) j.meals.push({ key: d + '_' + i, foods: keepFoods[i], why: (V.rep[d].meals[i] || {}).why || '' }); });      // ما لم يُعِده المخطِّط يبقى باختياره السابق
    p184ApplyDay(c, V, d, j, X); V.prov = j.prov || V.prov; return 1;
  }).catch(function (e) {      // تعطّل: يعود اليوم باختياره السابق كما كان
    var prev = Object.keys(keepFoods).filter(function (i) { return keepFoods[i].length; }).map(function (i) { return { key: d + '_' + i, foods: keepFoods[i], why: (V.rep[d].meals[i] || {}).why || '' }; }); if (prev.length) p184ApplyDay(c, V, d, { meals: prev }, X); throw e;
  });
}
function p184Run(c, days, fbAll, quiet) {
  var V = S179.prev, X = p184Ctx(c); if (!V) return Promise.resolve();
  if (!V.base) V.base = JSON.parse(JSON.stringify(V.plan.days));
  if (typeof rcpLinked === 'function' && !rcpLinked()) { toast('اربط «زنها Pro» بالمحطة أولاً (الإعدادات ← زنها)'); return Promise.resolve(); }
  P184.busy = 1; var k = 0, fail = 0;
  var step = function (ds, fbs) { return ds.reduce(function (p, d) { return p.then(function () { k++; P184.msg = 'اليوم ' + k + ' من ' + ds.length; main(); return p184Day(c, V, d, X, fbs && fbs[d]).catch(function (e) { fail++; P184.err = e.message; }); }); }, Promise.resolve()); };
  return step(days, fbAll).then(function () {
    var rv = p184Review(c, V, X, days), again = Object.keys(rv).map(Number); if (!again.length) { var a7 = V.rep.map(function (o) { return o.d; }); p184FixRepeats(c, V, X, a7); return; }
    k = 0; P184.msg = 'المراجِع: إعادة ' + again.length + ' يوم'; return step(again, rv).then(function () {
      var rv2 = p184Review(c, V, X, again), left = Object.keys(rv2).map(Number); k = 0; return (left.length ? step(left, rv2) : Promise.resolve()).then(function () {
        var all7 = V.rep.map(function (o) { return o.d; }); p184FixRepeats(c, V, X, all7); var rv3 = p184Review(c, V, X, all7);      // المراجعة الأخيرة على الأسبوع كله Object.keys(rv3).forEach(function (d) { V.rep[d].meals.forEach(function (r) { if (r.planned) { r.notes.push('⚠ المراجِع: ' + rv3[d].join('؛ ')); r.st = 'warn'; } }); });
      });
    });
  }).then(function () { P184.busy = 0; P184.msg = ''; main(); if (!quiet) toast(fail ? '⚠ تعذّر تخطيط ' + fail + ' يوم (' + (P184.err || '') + ') — بقي تناوب المحرك فيها' : '🧠 خُطّطت الوجبات المبهمة — راجع «لماذا؟» تحت كل وجبة'); });
}
A.p184Go = function () {
  var c = cur(); if (!c || !c.plan) { toast('ولّد الخطة أولاً'); return; } ai176Of(c);
  if (!S179.prev) { var c2 = c.ai176.parsed && c.ai176.parsed.ok ? c : Object.assign({}, c, { ai176: Object.assign({}, c.ai176, { parsed: { ok: 1, prov: 'none', res: { meals: [], avoid: [], prefer: [], understood: [] } } }) }); try { S179.prev = s179Apply(c2); } catch (e) { toast('⚠ ' + e.message); return; } }
  var ds = []; S179.prev.rep.forEach(function (o) { if (o.meals.some(function (r) { return r.st === 'none' || r.planned; })) ds.push(o.d); });
  if (!ds.length) { toast('كل الوجبات لها وصف مطبَّق؛ لا وجبات مبهمة للتخطيط'); main(); return; }
  p184Run(c, ds, null);
};
A.p184Day = function (d) { var c = cur(); if (!c || !S179.prev || P184.busy) return; d = +d; var fb = {}; fb[d] = ['أعد تخطيط اليوم بأصناف مختلفة عن السابقة']; p184Run(c, [d], fb, true).then(function () { toast('↻ أُعيد تخطيط ' + (D.days[d] || 'اليوم')); }); };
A.p184Meal = function (v) {
  var c = cur(), V = S179.prev; if (!c || !V || P184.busy) return; var a = String(v).split('|'), d = +a[0], i = +a[1], r = V.rep[d].meals[i]; if (!r) return;
  V.rep[d].meals.forEach(function (x, j) { if (j !== i && x.planned) x.keep = 1; });
  var fb = {}; fb[d] = ['أعد «' + r.name + '» فقط بأصناف مختلفة عن: ' + (r.foods || []).join('، ')];
  if (!r.planned) { r.planned = 1; r.foods = r.foods || []; }
  var X = p184Ctx(c); if (!V.base) V.base = JSON.parse(JSON.stringify(V.plan.days)); P184.busy = 1; P184.msg = '↻ ' + r.name; main();
  var list = [{ d: d, i: i, r: r, gi: V.rep[d].gi }], others = V.rep[d].meals.map(function (x, j) { return j !== i && x.planned ? { key: d + '_' + j, foods: x.foods || [], why: x.why || '' } : null; }).filter(Boolean);
  V.plan.days[d] = JSON.parse(JSON.stringify(V.base[d])); var req = p184Req(c, V, d, list, X, fb[d]); req.forEach(function (q) { q.avoid_repeat = q.avoid_repeat.concat(r.foods || []); });
  hxFetch('POST', '/v1/ai/food', { mode: 'plan', meals: req, likes: Object.keys(X.cx.love || {}).slice(0, 15), feedback: fb[d] }, true).then(function (j) {
    if (!j || !j.ok) throw new Error((j && (j.reason || j.error)) || 'تعذّر الآن'); p184ApplyDay(c, V, d, { meals: others.concat(j.meals) }, X); toast('↻ وجبة «' + r.name + '» بأصناف جديدة');
  }).catch(function (e) { p184ApplyDay(c, V, d, { meals: others.concat([{ key: d + '_' + i, foods: r.foods || [], why: r.why || '' }]) }, X); toast('⚠ ' + e.message); })
    .then(function () { V.rep[d].meals.forEach(function (x) { delete x.keep; }); P184.busy = 0; P184.msg = ''; main(); });
};
// المعاينة: زر التخطيط، والتقدّم، و«لماذا؟»، و«↻»
s179View = (function (f) { return function (c) {
  var h = f.apply(this, arguments), V = S179.prev; if (!h || !V) return h;
  var hasVague = V.rep.some(function (o) { return o.meals.some(function (r) { return r.st === 'none'; }); });
  var bar = P184.busy ? '<p class="p184busy" role="status">🧠 جارٍ التخطيط الذكي: ' + esc(P184.msg) + '…</p>' : (hasVague ? '<p class="genfoot"><button data-a="p184Go">🧠 خطّط الوجبات المبهمة بذكاء</button> <small class="dim">الوجبات «كما هي» بلا وصف: يختار لها المخطِّط أصنافاً متنوعة مع سبب، والحساب للمحرك.</small></p>' : '');
  h = h.replace('<div class="s179w">', bar + '<div class="s179w">');
  var DN = D.days || [];
  V.rep.forEach(function (o) {
    o.meals.forEach(function (r, i) {
      if (!r.planned && r.st !== 'none') return;
      var add = (r.why ? '<small class="p184why">💡 ' + esc(r.why) + '</small>' : '') + (P184.busy ? '' : '<button class="link p184r" data-a="p184Meal" data-v="' + o.d + '|' + i + '" aria-label="أعد ' + esc(r.name) + ' في ' + esc(DN[o.d] || '') + '" title="أعد هذه الوجبة">↻</button>');
      var mark = '<td class="s179c st-' + r.st + '"><b>' + esc(r.name) + '</b>', at = -1, from = 0;
      for (var q = 0; q <= o.d; q++) { at = h.indexOf('<tr>', from); from = at + 4; }
      if (at < 0) return; var end = h.indexOf('</tr>', at), seg = h.slice(at, end), p = seg.indexOf(mark); if (p < 0) return; var close = seg.indexOf('</td>', p);
      seg = seg.slice(0, close) + add + seg.slice(close); h = h.slice(0, at) + seg + h.slice(end);
    });
  });
  if (!P184.busy) V.rep.forEach(function (o, k) { if (!o.meals.some(function (r) { return r.planned; })) return; var at = -1, from = 0; for (var q = 0; q <= k; q++) { at = h.indexOf('<tr>', from); from = at + 4; } var thEnd = h.indexOf('</th>', at); if (thEnd > 0) h = h.slice(0, thEnd) + '<br><button class="link p184d" data-a="p184Day" data-v="' + o.d + '">↻ اليوم</button>' + h.slice(thEnd); });
  return h.replace(/<span class="s179b st-ai">[^<]*<\/span>/g, '<span class="s179b st-ai">🧠 مخطَّطة</span>');
}; })(s179View);
if (typeof window !== 'undefined') window.P184 = Object.assign(P184, { opts: p184Opts, review: p184Review, req: p184Req, apply: p184ApplyDay, ctx: p184Ctx, main: p184Main, fix: p184FixRepeats });      // للاختبار وأداة التجربة
