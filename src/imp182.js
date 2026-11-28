// ================= 1.82 استيراد المكونات الناقصة من قاعدة أطعمة خارجية — طلب المالك 2026-11-28: «لا تتعطل الوصفة بمكوّن غير موجود»
// مكوّن في الوصفة غير موجود في القاعدة ← المحطة (/v1/food/lookup): اسم إنجليزي وفئة بالذكاء الاصطناعي ← USDA FoodData Central (أو Open Food Facts) لكل 100 جم
// ← هنا يُضبط تلقائياً على النظامين:
//   • الحصص: المجموعة ووزن الحصة بأقرب تطابق مع تعريفات الحصص الموجودة D.EX (مربعات صغرى موزونة بالسعرات: 4/4/9) ضمن فئة المكوّن؛
//     والمقياس المنزلي من مقاييس المصدر (ملعقة كبيرة/كوب/حبة) أو بالجرام. إن ابتعد عن ملف المجموعة أكثر من 25% يُعلَّم «تقريبي».
//   • الجرامات: القيم لكل 100 جم كما هي، بدور (بروتين/كارب/دهون/خضار) من الفئة.
// ويُضاف فوراً إلى الأصناف المضافة (S.settings.custom وS.settings.ath.foods) فيظهر في البدائل والمحرك، ويُعدَّل أو يُحذف من الإعدادات.
// التوابل والماء والشاي (free) لا حصص لها: تُحفظ كذلك فتُتجاهل في الحساب.
var IMP = { busy: {}, tried: {} };
var IMP_CAT = { starch: [0], legume: [1], meat: [2, 3, 4, 5], milk: [6, 7, 8], veg: [9], fruit: [10], fat: [11], sweet: [12], mixed: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
var IMP_ATH = { starch: ['نشويات وحبوب', 'c'], legume: ['بقوليات', 'c'], meat: ['بروتين', 'p'], milk: ['ألبان', 'p'], veg: ['خضروات', 'v'], fruit: ['فواكه وسكريات', 'c'], sweet: ['فواكه وسكريات', 'c'], fat: ['دهون ومكسرات', 'f'], mixed: ['نشويات وحبوب', 'x'] };
var IMP_U = { tbsp: ['ملعقة كبيرة', 'ملاعق كبيرة'], tsp: ['ملعقة صغيرة', 'ملاعق صغيرة'], cup: ['كوب', 'أكواب'], piece: ['حبة', 'حبات'] };
function impFit(per, cat) {      // لكل 100 جم ← أقرب مجموعة ووزن حصتها (جم)
  var v = [per.c / 100, per.p / 100, per.f / 100], w = [4, 4, 9], best = null;
  (IMP_CAT[cat] || IMP_CAT.mixed).forEach(function (g) {
    var e = D.EX[g], num = 0, den = 0; for (var i = 0; i < 3; i++) { num += w[i] * w[i] * v[i] * e[i]; den += w[i] * w[i] * v[i] * v[i]; } if (!(den > 0)) return;
    var x = num / den, er = 0; for (var k = 0; k < 3; k++) er += Math.abs(v[k] * x - e[k]) * w[k]; er /= e[3];
    if (!best || er < best.err) best = { g: g, gpe: Math.round(x * 10) / 10, err: Math.round(er * 100) / 100 };
  });
  return best;
}
function impUnit(r, gpe) {      // المقياس المنزلي: ملعقة كبيرة للدقيق والزيوت والسكريات، ثم الكوب، ثم الحبة، وإلا الجرام
  var P = {}; (r.portions || []).forEach(function (x) { if (x.g > 0) P[x.u] = x.g; }); if (!P.tbsp && P.cup) P.tbsp = Math.round(P.cup / 16 * 10) / 10; if (!P.tbsp && P.tsp) P.tbsp = P.tsp * 3;
  var est = 0; if (!P.tbsp && !P.cup && !P.piece && r.tbsp_g > 0) { P.tbsp = r.tbsp_g; est = 1; }      // لا مقاييس في المصدر: تقدير وزن الملعقة من النموذج (يُعلَّم تقريبي)
  var pref = { starch: ['tbsp', 'cup', 'piece'], legume: ['cup', 'tbsp'], fat: ['tsp', 'tbsp'], sweet: ['tsp', 'tbsp'], milk: ['cup', 'tbsp'], veg: ['cup', 'piece'], fruit: ['piece', 'cup'], meat: ['piece'], mixed: ['piece', 'cup', 'tbsp'] }[r.cat] || ['tbsp', 'cup', 'piece'];
  if (P.tbsp && !P.tsp) P.tsp = Math.round(P.tbsp / 3 * 10) / 10;
  for (var i = 0; i < pref.length; i++) { var u = pref[i]; if (P[u] > 0) { var upe = Math.round(gpe / P[u] * 100) / 100; if (upe >= 0.1 && upe <= 40) return { us: IMP_U[u][0], up: IMP_U[u][1], upe: upe, ug: P[u], est: est && (u === 'tbsp' || u === 'tsp') ? 1 : 0 }; } }
  return { us: 'جم', up: 'جم', upe: gpe, ug: 1 };
}
function impName(raw) { return String(raw || '').replace(/^(رشة|رشه|قليل من|حسب الرغبة|نصف|ربع|ثلث)\s+/, '').replace(/\([^)]*\)/g, ' ').replace(/[0-9٠-٩.,/½¼]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); }
function impHas(n) { return D.foods.some(function (f) { return f.n === n && f.on !== 0; }); }
function impFree() { return S.settings.impFree || (S.settings.impFree = []); }
function impAdd(name, r) {      // يضيف المكوّن للنظامين؛ يعيد وصفاً قصيراً
  if (r.cat === 'free' || !r.per100) { if (impFree().indexOf(name) < 0) impFree().push(name); return { free: 1 }; }
  var fit = impFit(r.per100, r.cat); if (!fit || !(fit.gpe > 0)) return null;
  var u = impUnit(r, fit.gpe), approx = fit.err > 0.25 || r.cat === 'mixed' || !!u.est || !!r.near, vegan = ['starch', 'legume', 'veg', 'fruit'].indexOf(r.cat) >= 0;
  var meta = { src: r.src, id: r.id || '', link: r.link || '', en: r.en || '', near: r.near || '', name: r.name || '', per100: r.per100, cat: r.cat, err: fit.err, approx: approx ? 1 : 0, at: Date.now() };
  var cs = S.settings.custom || (S.settings.custom = []); if (!cs.some(function (x) { return x.n === name; })) cs.push({ n: name, g: fit.g, us: u.us, up: u.up, upe: u.upe, gpe: fit.gpe, m: [1, 1, 1, 1], veg: r.cat !== 'meat' ? 1 : 0, vegan: vegan ? 1 : 0, imp: meta });
  var ath = S.settings.ath || (S.settings.ath = {}), af = ath.foods || (ath.foods = []), id = 'IMP' + (r.src === 'usda' ? r.id : String(Date.now()).slice(-7)), A2 = IMP_ATH[r.cat] || IMP_ATH.mixed, p = r.per100;
  if (!af.some(function (x) { return x.n === name; })) af.push({ id: id, n: name, st: r.state === 'cooked' ? 'مطبوخ' : r.state === 'raw' ? 'نيء' : '', g: A2[0], role: A2[1], meals: ['B', 'L', 'D', 'S1'], k: p.k, p: p.p, c: p.c, f: p.f, fi: p.fi || 0, su: p.su || 0, na: p.na || 0, ms: u.ug > 1 ? '1 ' + u.us + ' = ' + u.ug + ' جم' : '', en: r.en || '', imp: meta });
  try { applyS(); } catch (e) { } return { g: fit.g, gpe: fit.gpe, us: u.us, upe: u.upe, approx: approx };
}
function impLook(name) { return hxFetch('POST', '/v1/food/lookup', { q: name }, true).then(function (j) { if (!j || !j.ok) throw new Error((j && (j.reason || j.error)) || 'لم أجده'); return j; }); }
function impMissing(r) { var out = []; rcpCalc(r).rows.forEach(function (x) { if (x.include && !x.food && x.status === 'missing') { var n = impName(x.nameRaw || x.raw); if (n.length > 1 && !impHas(n) && impFree().indexOf(n) < 0 && out.indexOf(n) < 0) out.push(n); } }); return out; }
function impAuto(c, v, r, quiet) {      // يستورد كل المكونات الناقصة في وصفة واحدة بالتتابع
  var L = impMissing(r).filter(function (n) { return !IMP.tried[n]; }); if (!L.length || !rcpLinked()) return Promise.resolve(0);
  IMP.busy[v] = L.length; main(); var ok = 0, bad = [];
  return L.reduce(function (pr, n) { return pr.then(function () { IMP.tried[n] = 1; return impLook(n).then(function (j) { var a = impAdd(n, j); if (a) { ok++; r.imp = r.imp || {}; r.imp[n] = a.free ? { free: 1 } : { src: j.src, link: j.link || '', approx: a.approx ? 1 : 0 }; } else bad.push(n); }).catch(function () { bad.push(n); }); }); }, Promise.resolve())
    .then(function () { delete IMP.busy[v]; saveSettings(); save(); main(); if (!quiet || ok) toast(ok ? '⤓ استُورد ' + ok + ' مكوّن من قاعدة أطعمة خارجية وأُضيف للنظام' + (bad.length ? '، وتعذّر: ' + bad.join('، ') : '') : '⚠ لم أجد: ' + bad.join('، ')); return ok; });
}
A.impRcp = function (v) { var c = cur(), o = c && rcpOf(c, v); if (!o || !o.ml.rcp) return; impMissing(o.ml.rcp).forEach(function (n) { delete IMP.tried[n]; }); impAuto(c, v, o.ml.rcp, false); };
// التوابل المستوردة كـ free تُتجاهل في الحساب، والمستورد يحمل شارته في البطاقة
rcpCalc = (function (f) { return function (r) {
  var K = f.apply(this, arguments), fr = impFree();
  K.rows.forEach(function (x) { if (x.include && !x.food && x.status === 'missing' && fr.indexOf(impName(x.nameRaw || x.raw)) >= 0) { x.include = false; x.status = 'skip'; x.reason = 'توابل/مشروب: لا حصص'; } });
  K.review = K.rows.filter(function (x) { return x.include && x.status !== 'ok'; }).length; return K;
}; })(rcpCalc);
function impMeta(n) { var x = (S.settings.custom || []).filter(function (q) { return q.n === n; })[0]; return x && x.imp; }
rcpCard = (function (f) { return function (c, v, ml) {
  var h = f.apply(this, arguments); if (!h || !ml.rcp) return h;
  if (IMP.busy[v]) h = h.replace('<h6>المكونات', '<p class="impbusy" role="status">⏳ جارٍ استيراد ' + IMP.busy[v] + ' مكوّن غير موجود من قاعدة أطعمة خارجية…</p><h6>المكونات');
  else if (impMissing(ml.rcp).some(function (n) { return !IMP.tried[n]; }) && rcpLinked()) { var r0 = ml.rcp; setTimeout(function () { if (!IMP.busy[v]) impAuto(c, v, r0, true); }, 0); h = h.replace('<h6>المكونات', '<p class="impbusy" role="status">⏳ جارٍ استيراد المكونات غير الموجودة من قاعدة أطعمة خارجية…</p><h6>المكونات'); }      // تلقائي: بعد التوليد أو عند استعمال وصفة من المكتبة
  else if (impMissing(ml.rcp).length) h = h.replace('<p class="genfoot rcpbtn">', '<p class="genfoot rcpbtn"><button class="sec sm" data-a="impRcp" data-v="' + v + '">⤓ استورد الناقص من قاعدة خارجية</button>');
  return h.replace(/<li class="rcp-ok"><span>([^<]*)<\/span>/g, function (m, raw) { var x = null; try { x = window.DPRecipe.parse(D, raw)[0]; } catch (e) { } var im = x && x.food && impMeta(x.food); return im ? m + ' <a class="impb' + (im.approx ? ' ap' : '') + '" href="' + esc(im.link || '#') + '" target="_blank" rel="noopener" title="' + esc((im.near ? 'قريب من: ' : '') + (im.name || im.en) + ' — لكل 100 جم: ' + im.per100.k + ' سعرة') + '">' + (im.src === 'usda' ? 'USDA' : 'OFF') + (im.approx ? ' تقريبي' : '') + '</a>' : m; });
}; })(rcpCard);
if (typeof window !== 'undefined') window.IMP182 = { fit: impFit, unit: impUnit, add: impAdd, missing: impMissing, name: impName };
