// ================= مراجعة Wave4 (مكتبة الغذاء): مفتاح تجريبي معطّل افتراضياً — localStorage zp_w4='1' يشغّله.
// مقفول: لا يتغير أي شيء (E.W4=false، ولا بانر، ولا مانع). مفتوح: كمية واحدة فعلية للسطر في الخطة والاستوديو والعميل والطباعة
// (E.qty4)، وسطور «تحتاج تأكيد» (1½ بيضة) لها بديل من نفس المجموعة مع فرق السعرات، ومانع إرسال عند غياب تحقق إلزامي
// (E.w4Check: سقف الصنف بعد جمع السطور + التأكيد)، ونسخة مؤرخة من المقادير والنصوص والماكروز وقت الإرسال (c.plan.w4snap) دون تغيير الحساب القديم.
function w4On() { try { return localStorage.getItem('zp_w4') === '1'; } catch (e) { return false; } }
(function () {
  function sync() { E.W4 = w4On(); }
  sync();
  main = (function (f) { return function () { sync(); return f.apply(this, arguments); }; })(main);
  render = (function (f) { return function () { sync(); return f.apply(this, arguments); }; })(render);
  function issues(c) { return c && c.kind !== 'athlete' && c.plan && c.plan.days ? E.w4Check(c.plan, D) : []; }
  function lineAt(c, x) { var sl = c.plan.days[x.d].slots[x.s]; return sl.lines.filter(function (l) { return l.name === x.n && !l.missing; })[0]; }
  if (typeof genSend === 'function') genSend = (function (f) { return function (c) {
    var h = f.apply(this, arguments); if (!E.W4) return h;
    var is = issues(c); if (!is.length) return '<div class="ok" data-w4="ok">فحص الكميات (تجريبي): كل الكميات فعلية ومطابقة للنص.</div>' + h;
    var cx = E.ctx(c, D), by = E.byName(D);
    return '<div class="warn" role="alert" data-w4="blk"><b>مانع إرسال (تجريبي):</b><ul>' + is.map(function (x, k) {
      var l = lineAt(c, x), f = by[x.n], alts = l && /تأكيد/.test(x.why) ? E.qty4Alt(f, l.e, D, cx) : [];
      return '<li>' + esc(D.days[x.d] || ('يوم ' + (x.d + 1))) + ' — ' + esc(x.why) + (alts.length ? '<div class="row">' + alts.map(function (a, j) {
        return '<button class="sec sm" data-a="w4alt" data-v="' + k + ':' + j + '">' + esc(a.text) + ' (' + (a.dK > 0 ? '+' : '') + a.dK + ' سعر)</button>'; }).join(' ') + ' <button class="sec sm" data-a="w4conf" data-v="' + k + '">أكّد الكمية كما هي</button></div>' : '') + '</li>';
    }).join('') + '</ul></div>' + h;
  }; })(genSend);
  A.w4conf = function (v) { var c = cur(), x = issues(c)[+v]; if (!x) return; var l = lineAt(c, x); if (l) { l.qconf = 1; save(); render(); toast('اتأكدت الكمية'); } };
  A.w4alt = function (v) {
    var c = cur(), p = String(v).split(':'), x = issues(c)[+p[0]]; if (!x) return; var l = lineAt(c, x), f = E.byName(D)[x.n]; if (!l || !f) return;
    var a = E.qty4Alt(f, l.e, D, E.ctx(c, D))[+p[1]]; if (!a) return;
    if (!confirm('استبدال «' + E.qty4Text(f, l.e) + '» بـ «' + a.text + '»؟ فرق السعرات ' + a.dK + '.')) return;
    var sl = c.plan.days[x.d].slots[x.s], i = sl.lines.indexOf(l), by = E.byName(D);
    var nl = a.lines.map(function (y) { var ff = by[y.n]; return { g: ff.g, name: ff.n, e: y.e, text: E.lineText(ff, y.e, c.alias), manual: true, bank: false }; });
    sl.lines.splice.apply(sl.lines, [i, 1].concat(nl)); save(); render(); toast('اتبدّلت الكمية');
  };
  if (A.hxSendPlan) A.hxSendPlan = (function (f) { return function () {
    var c = cur(); if (!E.W4 || !c || c.kind === 'athlete' || !c.plan) return f.apply(this, arguments);
    var is = issues(c); if (is.length) { toast('لا تُرسل: ' + is[0].why); return; }
    var by = E.byName(D), snap = { at: new Date().toISOString(), v: 'w4', days: c.plan.days.map(function (d) { return (d.slots || []).map(function (s) { return (s.lines || []).filter(function (l) { return !l.missing; }).map(function (l) {
      var ff = by[l.name], r = ff ? E.qty4(ff, l.e, l.gm) : null; return [l.name, l.e, l.text, r ? Math.round(r.grams) : null, ff ? E.qty4Macros(ff, l.e, l.gm).map(function (m) { return Math.round(m * 10) / 10; }) : null]; }); }); }) };
    c.plan.w4snap = snap; save(); return f.apply(this, arguments);
  }; })(A.hxSendPlan);
})();
