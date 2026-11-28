// ================= 1.83 تسمية أذكى للمكونات المستوردة + تعديل اسم أي مكوّن — طلب المالك 2026-11-28
// 1) الاسم: تُحذف الأوصاف التي لا لزوم لها (فاخر، طازج، مقطع، عضوي، بكر…) ثم يُستعمل الاسم العربي المختصر من المحطة (ar):
//    «دقيق أبيض فاخر» ← «دقيق أبيض». إن كان الاسم المختصر موجوداً في القاعدة يُستعمل كما هو بلا إضافة جديدة.
//    ويُحفظ ربط «الاسم المكتوب ← الاسم النهائي» (impAlias) فلا يُبحث عن المكوّن نفسه مرة أخرى، ويُكتب سطر الوصفة بالاسم النظيف.
// 2) «✎» بجانب كل مكوّن في الوصفة: تعديل اسمه. للمستورد: يتغيّر في النظام كله (الحصص والجرامات والبدائل)، ويبقى الاسم القديم يُقرأ في الخطط المحفوظة.
//    لغير المستورد: يتغيّر في هذه الوصفة فقط، ثم يُعاد الحساب (ويُستورد تلقائياً إن لم يكن في القاعدة).
var IMP_STOP = ['فاخر', 'فاخرة', 'ممتاز', 'ممتازة', 'طازج', 'طازجة', 'الطازج', 'الطازجة', 'عضوي', 'عضوية', 'مقطع', 'مقطعة', 'مقطّع', 'مقطّعة', 'شرائح', 'مكعبات', 'ناعم', 'ناعمة', 'بكر', 'البكر', 'للتزيين', 'اختياري', 'حسب', 'الرغبة', 'نوع', 'جيد', 'جيدة', 'أصلي', 'أصلية', 'فرش'];
function impAliasMap() { return S.settings.impAlias || (S.settings.impAlias = {}); }
function impRenMap() { return S.settings.impRen || (S.settings.impRen = {}); }
function impClean(n) { var w = String(n || '').split(/\s+/).filter(function (x) { return x && IMP_STOP.indexOf(x) < 0; }); return w.join(' ') || String(n || '').trim(); }
function impK100(n) { var f = E.byName(D)[n]; return f && f.gpe > 0 ? D.EX[f.g][3] * 100 / f.gpe : 0; }
function impExisting(names, per) {      // الاسم المختصر يُقبل كما هو؛ والمرادف لا يُقبل إلا إن تقاربت السعرات لكل 100 جم (±25%): «جبنة بيضاء» ليست «حلوم»
  for (var i = 0; i < names.length; i++) {
    var n = String(names[i] || '').trim(), hit = ''; if (!n) continue; if (impHas(n)) hit = n; else { try { var m = window.DPRecipe.match(D, n); if (m.exact.length === 1) hit = m.exact[0]; } catch (e) { } }
    if (!hit) continue; if (i === 0 || !per || !(per.k > 0)) return hit;
    var k = impK100(hit); if (k > 0 && Math.abs(k - per.k) / per.k <= 0.25) return hit;
  }
  return '';
}
function impArOk(a) { return /^[؀-ۿ ]{2,30}$/.test(String(a || '')) && String(a).trim().length >= 2; }
// سطر الوصفة بالاسم النهائي (بلا تغيير في النص المحفوظ إلا عند الاستيراد)
function impRx(k) { return new RegExp('(^|[\\s\\d½¼¾/.,،])' + String(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s*\\([^)]*\\))?\\s*$'); }      // الاسم كاملاً في آخر السطر فقط (لا جزءاً من اسم أطول)
function impSwap(s, k, v) { var m = impRx(k).exec(s); return m ? s.slice(0, m.index) + m[1] + v + (m[2] || '') : s; }
function impRewrite(t) { var A = impAliasMap(), R = impRenMap(), s = String(t || ''); Object.keys(A).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) { if (k && A[k] !== k) s = impSwap(s, k, A[k]); }); Object.keys(R).forEach(function (k) { if (k) s = impSwap(s, k, R[k]); }); return s; }
rcpCalc = (function (f) { return function (r) { var r2 = r && r.ingredients ? Object.assign({}, r, { ingredients: r.ingredients.map(impRewrite) }) : r; return f.call(this, r2); }; })(rcpCalc);
impMissing = (function (f) { return function (r) { var A = impAliasMap(); return f.apply(this, arguments).filter(function (n) { return !A[n]; }); }; })(impMissing);
// الاستيراد بالاسم النظيف
impAuto = function (c, v, r, quiet) {
  var L = impMissing(r).filter(function (n) { return !IMP.tried[n]; }); if (!L.length || !rcpLinked()) return Promise.resolve(0);
  IMP.busy[v] = L.length; main(); var ok = 0, bad = [], same = 0;
  return L.reduce(function (pr, raw) { return pr.then(function () {
    IMP.tried[raw] = 1; var q = impClean(raw);
    return impLook(q).then(function (j) {
      var fin = impArOk(j.ar) ? j.ar.trim() : q, A = impAliasMap();
      if (j.cat === 'free' || !j.per100) { impAdd(fin, j); if (fin !== raw) { var fr = impFree(); if (fr.indexOf(raw) < 0) fr.push(raw); } A[raw] = fin; ok++; return; }
      var ex = impExisting([fin].concat(j.syn || []), j.per100);      // الاسم المختصر أو أحد مرادفاته (دقيق ↔ طحين) موجود في القاعدة: يُستعمل بلا إضافة ولا تكرار
      if (ex) { A[raw] = ex; same++; ok++; return; }
      var a = impAdd(fin, j); if (a) { A[raw] = fin; ok++; r.imp = r.imp || {}; r.imp[fin] = { src: j.src, link: j.link || '', approx: a.approx ? 1 : 0 }; } else bad.push(raw);
    }).catch(function () { bad.push(raw); });
  }); }, Promise.resolve()).then(function () {
    if (ok && r.ingredients) r.ingredients = r.ingredients.map(impRewrite);      // السطر بالاسم النظيف
    delete IMP.busy[v]; try { applyS(); } catch (e) { } saveSettings(); save(); main();
    if (!quiet || ok) toast(ok ? '⤓ ' + ok + ' مكوّن: استُورد وأُضيف للنظام' + (same ? ' (' + same + ' موجود أصلاً باسم مختصر)' : '') + (bad.length ? '، وتعذّر: ' + bad.join('، ') : '') : '⚠ لم أجد: ' + bad.join('، '));
    return ok;
  });
};
// الأسماء القديمة بعد إعادة التسمية تبقى تُقرأ في الخطط المحفوظة (نسخة مخفية)
if (typeof applyS === 'function') applyS = (function (f) { return function () {
  var r = f.apply(this, arguments), R = (S.settings && S.settings.impRen) || {}, by = {};
  try { D.foods.forEach(function (x) { by[x.n] = x; }); Object.keys(R).forEach(function (o) { var nf = by[R[o]]; if (nf && !by[o]) D.foods.push(Object.assign({}, nf, { n: o, on: 0, deleted: true, renamedTo: R[o] })); }); D._by = null;
    if (window.ATHLETE && ATHLETE.foods) { var ab = {}; ATHLETE.foods.forEach(function (x) { ab[x.n] = x; }); Object.keys(R).forEach(function (o) { var nf = ab[R[o]]; if (nf && !ab[o]) ATHLETE.foods.push(Object.assign({}, nf, { id: nf.id + '_old', n: o, on: 0 })); }); ATHLETE._by = null; } } catch (e) { }
  return r;
}; })(applyS);
function impRename(c, oldN, newN) {      // مستورد: في النظام كله
  var cs = S.settings.custom || [], af = (S.settings.ath && S.settings.ath.foods) || [], it = cs.filter(function (x) { return x.n === oldN; })[0]; if (!it) return false;
  it.n = newN; af.forEach(function (x) { if (x.n === oldN) x.n = newN; }); var fr = impFree(); fr.forEach(function (x, i) { if (x === oldN) fr[i] = newN; });
  var A = impAliasMap(); Object.keys(A).forEach(function (k) { if (A[k] === oldN) A[k] = newN; }); A[oldN] = newN; var R = impRenMap(); Object.keys(R).forEach(function (k) { if (R[k] === oldN) R[k] = newN; }); R[oldN] = newN; delete R[newN];
  var fix = function (r) { if (r && r.ingredients) r.ingredients = r.ingredients.map(function (t) { return impSwap(String(t), oldN, newN); }); };
  (S.clients || []).forEach(function (cl) { if (cl.ai176) cl.ai176.groups.forEach(function (g) { g.meals.forEach(function (ml) { fix(ml.rcp); }); }); if (cl.plan && cl.plan.days) cl.plan.days.forEach(function (d) { d.slots.forEach(function (s) { (s.lines || []).forEach(function (l) { if (l.name === oldN) { l.name = newN; if (l.text) l.text = l.text.replace(oldN, newN); } }); }); }); });
  (RCP.lib || []).forEach(fix); if (window.AIBK) Object.keys(AIBK.h).forEach(function (k) { fix(AIBK.h[k].rcp); });      // 1.85: لوحات «وجبة بالذكاء الاصطناعي»
  ((S.settings.meals && S.settings.meals.custom) || []).forEach(function (b) { (b.ing || []).forEach(function (x) { if (x.n === oldN) x.n = newN; }); });      // وجبات البنك المضافة (ومنها المولّدة)
  try { applyS(); } catch (e) { } return true;
}
var IMPR = null;      // {v, i}: سطر قيد تعديل الاسم
A.impRen = function (v) { var a = String(v).split('|'); IMPR = { v: a[0], i: +a[1] }; main(); setTimeout(function () { var el = document.getElementById('impRenIn'); if (el) { el.focus(); el.select(); } }, 30); };
A.impRenX = function () { IMPR = null; main(); };
A.impRenOk = function () {
  var c = cur(), el = document.getElementById('impRenIn'); if (!c || !IMPR || !el) return; var o = rcpOf(c, IMPR.v), nn = String(el.value || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!o || !o.ml.rcp) return;
  if (nn.length < 2) { toast('اكتب اسماً من حرفين على الأقل'); return; }
  var r = o.ml.rcp, line = impRewrite(r.ingredients[IMPR.i] || ''), x = null; try { x = window.DPRecipe.parse(D, line)[0]; } catch (e) { }
  var isImp = !!(x && x.food && impMeta(x.food)), wn = impName(x && (x.nameRaw || x.raw) || line), cur0 = isImp ? x.food : wn;      // المستورد باسمه في النظام، وغيره بالاسم المكتوب في السطر
  if (cur0 === nn) { IMPR = null; main(); return; }
  if (isImp) {
    if (impHas(nn)) { toast('⚠ «' + nn + '» موجود في القاعدة باسمه؛ اختر اسماً آخر'); return; }
    impRename(c, cur0, nn); toast('✎ صار «' + cur0 + '» ← «' + nn + '» في النظام كله (البدائل والجرامات والوصفات)');
  } else {
    var rawLine = r.ingredients[IMPR.i] || '', sw = impSwap(rawLine, cur0, nn); r.ingredients[IMPR.i] = sw !== rawLine ? sw : impSwap(line, cur0, nn) !== line ? impSwap(line, cur0, nn) : line.replace(cur0, nn); delete IMP.tried[nn];
    toast('✎ عُدّل اسم المكوّن في هذه الوصفة' + (impHas(nn) ? '' : ' — يُبحث عنه الآن في قاعدة الأطعمة الخارجية'));
  }
  IMPR = null; saveSettings(); save(); main();
};
// زر ✎ لكل مكوّن، وحقل التعديل في مكانه
rcpCard = (function (f) { return function (c, v, ml) {
  var h = f.apply(this, arguments); if (!h || !ml.rcp) return h; var idx = []; (ml.rcp.ingredients || []).forEach(function (t, i) { if (String(t || '').trim()) idx.push(i); }); var k = 0;
  return h.replace(/<li class="rcp-(ok|rv|skip)">([\s\S]*?)<\/li>/g, function (m, st, inner) {
    var i = idx[k++]; if (i == null) return m;
    if (IMPR && IMPR.v === v && IMPR.i === i) { var line = impRewrite(ml.rcp.ingredients[i]), x = null; try { x = window.DPRecipe.parse(D, line)[0]; } catch (e) { } var nm = x && x.food && impMeta(x.food) ? x.food : impName(x && (x.nameRaw || x.raw) || line);
      return '<li class="rcp-' + st + ' impren"><label class="sr" for="impRenIn">اسم المكوّن</label><input id="impRenIn" value="' + esc(nm) + '" maxlength="40"> <button class="sm" data-a="impRenOk">حفظ</button> <button class="sec sm" data-a="impRenX">إلغاء</button></li>'; }
    return '<li class="rcp-' + st + '">' + inner + ' <button class="link impe" data-a="impRen" data-v="' + v + '|' + i + '" aria-label="تعديل اسم المكوّن" title="تعديل اسم المكوّن">✎</button></li>';
  });
}; })(rcpCard);
if (typeof window !== 'undefined') window.IMP183 = { clean: impClean, rewrite: impRewrite, rename: impRename };
