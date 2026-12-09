// ================= 2.48 (طلب المالك 2026-12-09): ① الاحتياج قرار صريح من الأخصائي، والماكروز بالنسبة أو بالجرامات، والتنويع بأصناف يختارها، ويوم جديد بتوزيع مختلف
// - السعرات لا تُعرض (لا في ① ولا في شريط الأهداف) إلا بعد أن يختار الأخصائي بنفسه في ①: المعادلة ومعامل النشاط والهدف (العجز/الزيادة)، ثم «اعتمد الاحتياج».
//   ولا تُفتح الخطوات ②–⑤ قبل الاعتماد (كان المحرك يحسب تلقائياً من بيانات الملف ويقفز إلى ②).
// - معامل النشاط والهدف يُختاران في ① وحدها (حُذفا من نموذج بيانات العميل في هذا المسار، فلا يظهر العجز مرتين).
// - حُذف خيار «تأثير الهضم 10%» (معاملات النشاط تشمله)، وأُخفي «نوع النظام الغذائي» مؤقتاً (كل نظام يُعدّ لاحقاً في خطة منفصلة).
// - توزيع الماكروز: خانة النسبة وخانة الجرامات قابلتان للتعديل معاً، وكل واحدة تحدّث الأخرى.
// - قائمة الطعام: خيار ثالث لكل سطر «أصناف أختارها للتنويع» (علامة ✓ أمام الأصناف) يتناوب بينها الأسبوع.
// - «＋ يوم جديد»: نسخة بنفس التوزيع، أو يوم بتوزيع بدائل مختلف (يفتح ③ على اليوم الجديد).
var F248 = { K: ['bmrF', 'activity', 'goal'], M: '__m' };
function f248Legacy(c) { return !!((c.plan && c.plan.days && c.plan.days.length) || (c.eqvDays && c.eqvDays.length > 1)); }      // عملاء لديهم خطة قبل 2.48: الاحتياج معتمد ضمناً
function f248Picked(c) { var n = c.n48 || {}; return F248.K.filter(function (k) { return n[k] && c[k]; }).length === F248.K.length; }
function f248Ok(c) { return !f246On(c) || !!c.need48 || f248Legacy(c); }
genBodyOk = (function (f) { return function (c) { if (c && f246On(c)) return !!(c.name && c.sex && +c.age > 0 && +c.weight > 0 && +c.height > 0); return f.apply(this, arguments); }; })(genBodyOk);

// ---------- نموذج البيانات: بلا معامل النشاط والهدف (مكانهما ①)
genClient = (function (f) { return function (c, g) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h;
  var t = f246Dom(h), card = t.querySelector('.genclient'); if (!card) return h;
  ['activity', 'goal'].forEach(function (k) { var s = card.querySelector('select[data-f="' + k + '"]'); if (s && s.parentNode) f246Rm(s.parentNode); });
  [].forEach.call(card.querySelectorAll('.gchip'), function (x) { if (/^\s*(🏃|🎯)/.test(x.textContent)) f246Rm(x); });
  return t.innerHTML;
}; })(genClient);

// ---------- ① الاحتياج
function f248Sel(c, k, label, opts) {      // opts: [[value, text]]؛ بلا اختيار صريح تظهر «— اختر —»
  var on = (c.n48 || {})[k] && c[k], v = on ? c[k] : '';
  return '<div class="f248f' + (on ? '' : ' need') + '"><label for="f248_' + k + '">' + label + (on ? '' : ' <b class="needb">اختر</b>') + '</label><select id="f248_' + k + '" data-f="' + k + '" data-f248="' + k + '"><option value=""' + (v ? '' : ' selected') + '>— اختر —</option>'
    + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
}
function f248Macros(c, T) {
  var k = T.kcal || 1, wt = +c.weight, M = [['choPct', 'الكربوهيدرات', T.cho, 4], ['proPct', 'البروتين', T.pro, 4], ['fatPct', 'الدهون', T.fat, 9]], sum = 0;
  var rows = M.map(function (m) {
    var gr = Math.max(0, m[2]), pc = gr * m[3] / k * 100, pr = Math.round(pc); sum += pc;
    return '<tr class="f246r-' + m[0] + '"><td><b><i class="f246dot" aria-hidden="true"></i>' + m[1] + '</b></td>'
      + '<td><input type="range" class="gsl gsl-' + m[0] + '" min="0" max="80" step="1" data-gm="' + m[0] + '" value="' + pr + '" aria-label="' + m[1] + ' %"><input type="number" class="n" min="0" max="100" step="1" data-gm="' + m[0] + '" value="' + pr + '" aria-label="' + m[1] + ' % رقم"> %</td>'
      + '<td><input type="number" class="n f248g" min="0" max="999" step="1" data-gg="' + m[0] + '" value="' + Math.round(gr) + '" aria-label="' + m[1] + ' بالجرام"> جم</td>'
      + '<td>' + Math.round(gr * m[3]) + '</td><td>' + (wt ? (gr / wt).toFixed(1) : '—') + '</td></tr>';
  }).join('');
  var s = Math.round(sum * 10) / 10, okS = Math.abs(sum - 100) < 0.5;
  return '<table class="st gentbl f246mx f248mx"><tr><th>الماكرو</th><th>النسبة</th><th>الجرامات</th><th>سعرات</th><th>جم/كجم</th></tr>' + rows
    + '<tr><td>المجموع</td><td colspan="4">' + (okS ? '<span class="ad st-ok">✓ 100%</span>' : '<span class="ad st-block">' + s + '%: يجب أن يكون 100% (' + (sum < 100 ? 'ينقص ' : 'يزيد ') + Math.abs(Math.round(k * (100 - sum) / 100)) + ' سعرة)</span>') + '</td></tr></table>'
;
}
g171Need = (function (f) { return function (c) {
  if (!f246On(c) || !(+c.weight > 0)) return f.apply(this, arguments);
  if (c.eta) { c.eta = false; try { save(); } catch (e) { } }      // 2.48: حُذف «تأثير الهضم» (معاملات النشاط تشمله)
  var picked = f248Picked(c), T = g171T(c), h = f.apply(this, arguments), t = f246Dom(h), box = t.querySelector('.f246need'); if (!box) return h;
  var eq = box.querySelector('select[data-f="bmrF"]'), row = eq && eq.closest('.row');
  if (row) {
    var fid = (c.n48 || {}).bmrF && c.bmrF, q0 = fid ? (E.BMRF.filter(function (q) { return q[0] === fid; })[0] || null) : null;
    row.outerHTML = '<div class="row f248row">' + f248Sel(c, 'bmrF', 'المعادلة', E.BMRF.map(function (q) { return [q[0], q[1]]; }))
      + f248Sel(c, 'activity', 'معامل النشاط', D.settings.activity.map(function (a) { return [a[0], a[0]]; }))
      + f248Sel(c, 'goal', 'الهدف (العجز أو الزيادة)', D.settings.goals.map(function (a) { return [a[0], a[0]]; }))
      + fld('kcalManual', 'سعرات يدوية (اختياري)', 'number') + '</div>'
      + (q0 && q0[2] ? '<small class="eqwhen f246when f248when">' + esc(q0[2]) + (q0[3] ? ' <abbr class="f246ref" title="' + esc(q0[3]) + '">المرجع</abbr>' : '') + '</small>' : '');
  }
  f246Rm(box.querySelector('.f246diet'));
  var mx = box.querySelector('.f246mx'); if (mx && T) mx.outerHTML = f248Macros(c, T);
  var mw = box.querySelector('.f246mxw'); if (mw && T) mw.insertAdjacentHTML('afterend', '<p class="small f248hint">عدّل <b>النسبة</b> أو <b>الجرامات</b>: كل خانة تحدّث الأخرى على ' + Math.round(T.kcal) + ' سعرة.</p>');
  var foot = box.querySelector('.genfoot');
  if (!picked) {
    [].forEach.call(box.querySelectorAll('.f246kpi, .f246notes, .f246need > .warn, section.f246blk + section.f246blk'), f246Rm);
    var blk = box.querySelector('section.f246blk'); if (blk) blk.insertAdjacentHTML('beforeend', '<p class="f248wait" role="status">اختر <b>المعادلة</b> و<b>معامل النشاط</b> و<b>الهدف</b>، فتُحسب السعرات وتوزيع الماكروز هنا.</p>');
    if (foot) foot.innerHTML = '<button disabled title="اختر المعادلة ومعامل النشاط والهدف أولاً">اعتمد الاحتياج — التالي: النظام والشكل ‹</button>';
  } else if (foot) foot.innerHTML = '<button data-a="f248Ok">' + (c.need48 ? 'التالي: النظام والشكل ‹' : '✔ اعتمد الاحتياج — التالي: النظام والشكل ‹') + '</button>';
  return t.innerHTML;
}; })(g171Need);
(function () {
  window.addEventListener('change', function (e) {      // يسبق معالج التطبيق: يُسجَّل أن الأخصائي اختار بنفسه
    var t = e.target; if (!t || !t.dataset || !t.dataset.f248) return; var c = cur(); if (!c) return;
    c.n48 = c.n48 || {}; c.n48[t.dataset.f248] = t.value ? 1 : 0;
  }, true);
  window.addEventListener('change', function (e) {      // الجرامات ← النسبة
    var t = e.target; if (!t || !t.dataset || !t.dataset.gg || !t.closest || !t.closest('.f246need')) return; e.stopImmediatePropagation();
    var c = cur(); if (!c) return; var T = g171T(c); if (!T || !(T.kcal > 0)) return;
    if (c.macroMode !== 'manual') { c.choPct = T.cho * 4 / T.kcal; c.proPct = T.pro * 4 / T.kcal; c.fatPct = T.fat * 9 / T.kcal; }
    var k = t.dataset.gg, div = k === 'fatPct' ? 9 : 4, g = Math.max(0, +String(t.value).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }) || 0);
    c[k] = Math.min(1, g * div / T.kcal); c.macroMode = 'manual'; save(); main();
  }, true);
})();
A.f248Ok = function () {
  var c = cur(); if (!c) return;
  if (!f248Picked(c)) { toast('اختر المعادلة ومعامل النشاط والهدف أولاً'); return; }
  var T = g171T(c); if (T && T.lowBlock) { toast('السعرات اليدوية أقل من الحد الآمن: أكّدها أولاً'); return; }
  if (T && c.macroMode === 'manual' && T.kcal > 0 && Math.abs((T.cho * 4 + T.pro * 4 + T.fat * 9) / T.kcal - 1) >= 0.005) { toast('مجموع الماكروز يجب أن يكون 100% قبل الاعتماد'); return; }
  c.need48 = 1; save(); A.genStep(2);
};
// ---------- لا قفز فوق ①
setTimeout(function () {
  var gate = function (c) { toast('ابدأ بـ«① الاحتياج»: اختر المعادلة ومعامل النشاط والهدف ثم اعتمده'); };
  A.genStep = (function (f) { return function (v) { var c = cur(); if (c && f246On(c) && +v > 1 && !f248Ok(c)) { if (genBodyOk(c)) gate(c); return f(1); } return f.apply(this, arguments); }; })(A.genStep);
  A.f246Go = (function (f) { return function (i) { var c = cur(); if (c && f246On(c) && +i >= 1 && !f248Ok(c)) { gate(c); return A.genStep(1); } return f.apply(this, arguments); }; })(A.f246Go);
  if (A.genOpen) A.genOpen = (function (f) { return function (v) { var c = cur(); if (c && f246On(c) && +v > 1 && !f248Ok(c)) return f(1); return f.apply(this, arguments); }; })(A.genOpen);
}, 0);
genTab = (function (f) { return function (c) { try { if (c && f246On(c) && !f248Ok(c)) { var g = genOf(c); if ((g.step || 1) > 1) g.step = 1; } } catch (e) { } return f.apply(this, arguments); }; })(genTab);
f246Bar = (function (f) { return function (c, g) { return f248Ok(c) ? f.apply(this, arguments) : ''; }; })(f246Bar);
genStepper = (function (f) { return function (c, g) {
  var h = f.apply(this, arguments); if (!c || !f246On(c) || f248Ok(c)) return h;
  return h.replace(/<button class="sec sm" data-a="f246Go" data-v="([1-4])"/g, '<button class="sec sm" data-a="f246Go" data-v="$1" disabled title="اعتمد «الاحتياج» أولاً"').replace(/(<nav class="genstepm"[\s\S]*?data-v="1")(>)/, '$1 disabled$2');
}; })(genStepper);

// ---------- قائمة الطعام: «أصناف أختارها للتنويع»
function f248Arr(v) { return Array.isArray(v) ? v : null; }
g153Lines = (function (f) { return function (c, q, row, picks, cx) {
  var out = f.apply(this, arguments); if (!f246On(c)) return out;
  return out.map(function (ln) {
    var key = ln.key, arr = f248Arr(picks[key]), cands = E.eqvCands(ec(c), ln.gi, q.type, D, cx, ln.e).slice(0, 40);
    var html = ln.html.replace('<option value="">تلقائي (يتنوّع يومياً)</option>', '<option value="">تلقائي (يتنوّع يومياً)</option><option value="' + F248.M + '"' + (arr ? ' selected' : '') + '>☑ أصناف أختارها للتنويع…</option>');
    if (arr) {
      html = html.replace(/<option( selected)?>/g, '<option>');
      var on = arr.filter(function (n) { return cands.some(function (f0) { return f0.n === n; }); }), f0 = on.length ? cands.filter(function (x) { return x.n === on[0]; })[0] : null;
      html = html.replace(/<b>[^<]*<\/b>/, '<b>' + (on.length ? 'يتنوّع بين ' + on.length + ': ' + esc(on.join('، ')) : 'اختر الأصناف بعلامة ✓') + '</b>');
      html += '<details class="f248v" open><summary>الأصناف التي يتنوّع بينها الأسبوع (' + on.length + ')</summary><div class="f248vl">' + cands.map(function (x) { return '<label><input type="checkbox" data-v48="' + key + '" value="' + esc(x.n) + '"' + (on.indexOf(x.n) >= 0 ? ' checked' : '') + '> ' + esc(x.n) + '</label>'; }).join('') + '</div><small>' + (on.length ? 'كل يوم صنف من المختار بالتناوب، بالحصص نفسها.' : 'حتى تختار، يبقى السطر تلقائياً.') + '</small></details>';
    }
    return Object.assign({}, ln, { html: html });
  });
}; })(g153Lines);
(function () {
  window.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.dataset) return; var c;
    if (t.dataset.gp && t.value === F248.M) {      // اختيار «أصناف أختارها»: يبدأ بالصنف الظاهر الآن
      e.stopImmediatePropagation(); c = cur(); if (!c) return; c.eqvPicks = c.eqvPicks || {}; var was = c.eqvPicks[t.dataset.gp];
      c.eqvPicks[t.dataset.gp] = typeof was === 'string' && was ? [was] : []; save(); main(); return;
    }
    if (t.dataset.v48) {
      e.stopImmediatePropagation(); c = cur(); if (!c) return; c.eqvPicks = c.eqvPicks || {}; var k = t.dataset.v48, a = (f248Arr(c.eqvPicks[k]) || []).slice(), i = a.indexOf(t.value);
      if (t.checked && i < 0) a.push(t.value); if (!t.checked && i >= 0) a.splice(i, 1); c.eqvPicks[k] = a; save(); main();
    }
  }, true);
})();

// ---------- «＋ يوم جديد»: نسخة بنفس التوزيع أو بتوزيع بدائل مختلف
eqDayBar = (function (f) { return function (c, g) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h;
  return h.replace('<button class="sec sm" data-a="genEdAdd">＋ يوم جديد</button>', '<details class="f248add"><summary class="sec sm">＋ يوم جديد</summary><span><button class="sec sm" data-a="genEdAdd">نسخة من هذا اليوم (التوزيع نفسه)</button><button class="sec sm" data-a="f248AddDist">بتوزيع بدائل مختلف ‹</button></span></details>');
}; })(eqDayBar);
A.f248AddDist = function () {
  var c = cur(); if (!c) return; A.genEdAdd(); c = cur(); if (!f246On(c)) return;
  var g = genOf(c); g.step = 4; g.es = 3; save(); A.f246Go(2); window.scrollTo(0, 0);
  toast('أُضيف ' + ((c.eqvDays || [])[(g.ed || 0)] || {}).n + ': عدّل حصصه وتوزيعه هنا، ثم انتقل إلى «الوجبات»');
};
genEqv = (function (f) { return function (c, g, T) {      // في «الوجبات»: رابط لتعديل حصص وتوزيع اليوم المعروض
  var h = f.apply(this, arguments); if (!f246On(c) || !g || (g.es || 3) < 5 || !(c.eqvDays && c.eqvDays.length > 1)) return h;
  return h.replace(/(<div class="eqdays">[\s\S]*?)(<\/div>)/, '$1<button class="link" data-a="f246Go" data-v="2">✎ حصص وتوزيع هذا اليوم</button>$2');
}; })(genEqv);
// «طبّق −500» وأمثالها من اقتراح الوزن المستهدف = اختيار صريح للهدف
setTimeout(function () { ['g171Goal', 'g171Man'].forEach(function (k) { if (A[k]) A[k] = (function (f) { return function () { var c = cur(); if (c) { c.n48 = c.n48 || {}; c.n48.goal = 1; } return f.apply(this, arguments); }; })(A[k]); }); }, 0);
