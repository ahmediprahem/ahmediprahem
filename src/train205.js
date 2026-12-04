// ================= 2.05: نظام التدريب — المرحلتان C وE (docs/training_audit_A_AR.md)
// مكتبة التمارين من المحطة (/v1/ex/*: بيانات wger + تصنيفات زنها «غير معتمدة» حتى يراجعها المالك) ومحرر برنامج التمرين داخل «خطة التمرين».
// البيانات: c.workDraft (مسودة الأخصائي) ← «اعتماد» ← c.work (نفس شكل البرنامج القديم + حقول اختيارية) والسابق يُحفظ في c.workVers.
// الوسائط تُعرض من روابطها الأصلية (lazy) ولا تُحفظ. كل نص خارجي يُعرض بـ esc. اعتماد الأخصائي إلزامي، ولا شيء يُرسَل تلقائياً.
var TB = { lib: null, q: '', f: {}, items: [], total: 0, busy: false, err: '', det: null, detBusy: false, meta: null };
var TB_G = [['chest', 'الصدر'], ['back', 'الظهر'], ['shoulders', 'الأكتاف'], ['biceps', 'البايسبس'], ['triceps', 'الترايسبس'], ['quads', 'الأمامية'], ['hamstrings', 'الخلفية'], ['glutes', 'الأرداف'], ['calves', 'السمانة'], ['core', 'الجذع والبطن']];
var TB_PL = [['home', 'البيت'], ['gym', 'الجيم'], ['outdoor', 'في الخارج']];
var TB_ET = [['noeq', 'بلا أدوات'], ['bands', 'أشرطة مقاومة'], ['dumbbells', 'دمبل'], ['machines', 'أجهزة']];
var TB_L = [['beg', 'مبتدئ'], ['int', 'متوسط'], ['adv', 'متقدم']];
var TB_T = [['strength', 'قوة'], ['cardio', 'كارديو'], ['mobility', 'حركة ومفاصل'], ['flex', 'إطالة'], ['balance', 'توازن'], ['func', 'وظيفي']];
var TB_GOAL = [['loss', 'إنقاص الوزن'], ['gain', 'بناء العضل'], ['str', 'القوة'], ['fit', 'لياقة عامة'], ['end', 'التحمّل'], ['keep', 'الحفاظ على الوزن'], ['mob', 'تحسين الحركة']];
var TB_DAYS = [6, 0, 1, 2, 3, 4, 5], TB_DN = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function tbLbl(L, k) { for (var i = 0; i < L.length; i++) if (L[i][0] === k) return L[i][1]; return ''; }
function tbOpts(L, v, none) { return (none ? '<option value="">' + none + '</option>' : '') + L.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); }
function tbAuthor(a) { return String(a || '').split('@')[0]; }                     // بعض المؤلفين في wger بريد إلكتروني: نعرض ما قبل @ فقط
function tbImg(u, cls, alt) { return u ? '<span class="tbth ' + (cls || '') + '"><img src="' + esc(u) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add(\'nf\');this.remove()"></span>' : '<span class="tbth nf ' + (cls || '') + '" aria-hidden="true"></span>'; }
function tbName(x) { return x.ar || x.n || ''; }
function tbClone(o) { return JSON.parse(JSON.stringify(o)); }
// ---------- البرنامج: مسودة ← اعتماد
function tbNew(c) {
  var wd = Array.isArray(c.wdays) && c.wdays.length ? c.wdays.slice() : [], v = typeof ixVals === 'function' ? ixVals(c) : {}, tt = [].concat(v.x_trT || []).join(' ');
  return { title: 'برنامج التمرين', goal: '', lvl: '', weeks: 8, place: /جيم|حديد/.test(tt) ? 'gym' : '', eqp: [], intro: '', by: 'manual', days: wd.map(function (d) { return { d: d, kind: 'train', name: '', time: '', note: '', ex: [] }; }) };
}
function tbDraft(c) { return c.workDraft || null; }
function tbFrom(w) {                                                // برنامج قائم (حتى المحمَّل من ملف) ← مسودة قابلة للتحرير
  var d = tbClone(w); d.days = (d.days || []).filter(function (x) { return x.kind !== 'rest'; }); d.days.forEach(function (x) { x.ex = (x.ex || []).map(function (e) { if (e.sets == null) { var m = /(\d+)\s*[×x]\s*([\d\-–]+)/.exec(e.sr || ''); if (m) { e.sets = +m[1]; e.reps = m[2]; } } if (e.restS == null) { var r = /(\d+)/.exec(e.rest || ''); if (r) e.restS = +r[1] * (/د/.test(e.rest) ? 60 : 1); } return e; }); });
  return d;
}
function tbLegacy(e) {                                             // الحقول التي يعرضها «زنها» الحالي (sr/rest/cues) تُشتق من الجرعة المنظَّمة
  e.sr = (e.sets ? e.sets + '×' + (e.reps || '') : String(e.reps || '')).slice(0, 30); e.rest = e.restS ? (e.restS >= 60 && e.restS % 60 === 0 ? e.restS / 60 + ' د' : e.restS + ' ث') : '';
  e.cues = [].concat(e.int ? ['الشدة: ' + e.int] : [], e.note ? [e.note] : []).slice(0, 6); return e;
}
function tbCheck(w) {                                              // فحص أساسي قبل الاعتماد (محرك القواعد الكامل في المرحلة D)
  var er = [], wn = [], days = w.days.filter(function (d) { return d.kind !== 'rest'; });
  if (!days.length) er.push('اختر يوم تمرين واحداً على الأقل.');
  days.forEach(function (d) {
    var dn = TB_DN[d.d]; if (!d.ex.length) er.push('«' + dn + '» بلا تمارين.');
    d.ex.forEach(function (e) {
      var nm = '«' + (e.n || '') + '» (' + dn + ')';
      if (!(e.sets >= 1 && e.sets <= 10)) er.push(nm + ': المجموعات بين 1 و10.'); if (!String(e.reps || '').trim()) er.push(nm + ': اكتب التكرارات أو المدة.');
      if (e.restS != null && e.restS !== '' && !(e.restS >= 0 && e.restS <= 600)) er.push(nm + ': الراحة بين 0 و600 ثانية.');
      if (e.src && e.zv !== 1) wn.push(e.n);
    });
    var seen = {}; d.ex.forEach(function (e) { var k = e.src || e.n; if (seen[k]) er.push('«' + e.n + '» مكرر في «' + dn + '».'); seen[k] = 1; });
  });
  if (!w.goal) wn.unshift('لم يُحدَّد هدف البرنامج.'); return { er: er, wn: wn };
}
// ---------- المكتبة (من المحطة)
function tbQs() { var f = TB.f, p = ['limit=24', 'off=' + (TB.items.length || 0)]; if (TB.q) p.push('q=' + encodeURIComponent(TB.q)); ['g', 'pl', 'et', 'l', 't'].forEach(function (k) { if (f[k]) p.push(k + '=' + f[k]); }); if (f.img) p.push('media=img'); if (f.ar) p.push('ar=1'); return p.join('&'); }
function tbLoad(more) {
  if (!more) TB.items = []; TB.busy = true; TB.err = ''; tbPaint();
  return hxFetch('GET', '/v1/ex/list?' + tbQs()).then(function (j) { TB.items = TB.items.concat(j.items || []); TB.total = j.total || 0; }).catch(function (e) { TB.err = e.message || 'تعذّر الوصول إلى المكتبة'; }).then(function () { TB.busy = false; tbPaint(); });
}
function tbGet(xid) { TB.det = { xid: xid }; TB.detBusy = true; tbPaint(); return hxFetch('GET', '/v1/ex/get?id=' + xid).then(function (j) { TB.det = j.ex; }).catch(function (e) { TB.det = { xid: xid, err: e.message }; }).then(function () { TB.detBusy = false; tbPaint(); }); }
function tbBadges(z) {
  if (!z) return '';
  return '<span class="tbb">' + esc(tbLbl(TB_L, z.l)) + '</span>' + (z.p || []).map(function (p) { return '<span class="tbb lt">' + esc(tbLbl(TB_PL, p)) + '</span>'; }).join('') + (z.v === 1 ? '<span class="tbb ok">معتمد</span>' : '<span class="tbb un" title="تصنيف زنها مولَّد بقواعد ولم يراجعه المالك بعد">غير معتمد</span>');
}
function tbIn(xid) { var c = cur(), w = c && tbDraft(c), d = w && TB.lib && TB.lib.rep == null && w.days[TB.lib.di]; return !!(d && d.ex.some(function (e) { return e.src === 'wger:' + xid; })); }
function tbCard(x) {
  return '<li class="tbc">' + tbImg(x.th, '', tbName(x)) + '<div class="tbci"><b>' + esc(tbName(x)) + '</b><small dir="ltr">' + esc(x.n) + '</small><div class="tbbs">' + tbBadges(x.z) + (x.nvid ? '<span class="tbb lt">فيديو</span>' : '') + '</div></div>'
    + '<div class="tbca">' + (tbIn(x.xid) ? '<button class="sec sm" disabled>✓ مضاف</button>' : '<button class="sm" data-a="tbAdd" data-v="' + x.xid + '">' + (TB.lib && TB.lib.rep != null ? 'استبدل به' : 'أضف') + '</button>') + '<button class="sec sm" data-a="tbDet" data-v="' + x.xid + '">التفاصيل</button></div></li>';
}
function tbDetHtml(x) {
  if (TB.detBusy) return '<p class="small">جارٍ التحميل…</p>'; if (x.err) return '<p class="tberr">' + esc(x.err) + '</p>';
  var z = x.z || {}, img = (x.imgs || [])[0], vid = (x.vids || [])[0], mu = function (a) { return (a || []).map(function (m) { return esc(m.n || m.la); }).join('، ') || '—'; };
  var h = '<div class="tbdet"><button class="sec sm" data-a="tbBack">→ رجوع للنتائج</button><h4>' + esc(tbName(x)) + ' <small dir="ltr">' + esc(x.n) + '</small></h4><div class="tbbs">' + tbBadges(x.z) + '</div>';
  h += '<div class="tbmed">' + (img ? '<figure>' + tbImg(img.u, 'big', tbName(x)) + '<figcaption>' + esc(tbAuthor(img.lic && img.lic.a)) + ' — ' + (img.lic && img.lic.u ? '<a href="' + esc(img.lic.u) + '" target="_blank" rel="noopener noreferrer">' + esc(img.lic.l) + '</a>' : esc(img.lic && img.lic.l || '')) + '</figcaption></figure>' : '<div class="tbnomed">لا صورة لهذا التمرين في المصدر</div>')
    + (vid ? '<figure><video src="' + esc(vid.u) + '" controls preload="none" playsinline muted></video><figcaption>فيديو: ' + esc(tbAuthor(vid.lic && vid.lic.a)) + ' — ' + esc(vid.lic && vid.lic.l || '') + '</figcaption></figure>' : '') + '</div>';
  h += '<dl class="tbdl"><dt>العضلات الأساسية</dt><dd>' + mu(x.mu) + '</dd><dt>العضلات المساعدة</dt><dd>' + mu(x.mu2) + '</dd><dt>المعدات</dt><dd>' + ((x.eq || []).map(function (e) { return esc(e.n); }).join('، ') || '—') + '</dd>'
    + '<dt>المجموعة (زنها)</dt><dd>' + esc((z.g || []).map(function (g) { return tbLbl(TB_G, g); }).join('، ') || '—') + '</dd><dt>نوع الحركة (زنها)</dt><dd>' + esc((z.t || []).map(function (t) { return tbLbl(TB_T, t); }).join('، ') || '—') + '</dd>'
    + '<dt>لماذا هذا المستوى؟</dt><dd>' + esc(tbLbl(TB_L, z.l) || '—') + ((z.f || []).length ? ': ' + esc(z.f.join('، ')) : ' (لا عوامل صعوبة ظاهرة)') + '</dd></dl>';
  var alt = function (a, t) { return a && a.length ? '<div class="tbalt"><b>' + t + '</b>' + a.map(function (y) { return '<button class="sec sm" data-a="tbDet" data-v="' + y.xid + '">' + esc(y.ar || y.n) + (y.l ? ' <small>(' + esc(tbLbl(TB_L, y.l)) + ')</small>' : '') + '</button>'; }).join('') + '</div>' : ''; };
  h += alt(x.alts && x.alts.ez, 'بدائل أسهل:') + alt(x.alts && x.alts.hd, 'بدائل أصعب:');
  h += '<details class="tbdesc"><summary>طريقة الأداء (من المصدر، بالإنجليزية)</summary><p dir="ltr">' + (esc(x.descr || 'لا وصف في المصدر.')).replace(/\n/g, '<br>') + '</p></details>';
  h += '<p class="small tbsrc">المصدر: <a href="' + esc(x.page || 'https://wger.de') + '" target="_blank" rel="noopener noreferrer">wger.de</a> — ' + esc((x.lic && x.lic.l) || '') + (x.lic && x.lic.a ? ' • ' + esc(tbAuthor(x.lic.a)) : '') + '. التصنيفات والمستوى والبدائل والاسم العربي من «زنها»' + (z.v === 1 ? '' : ' (غير معتمدة)') + '، وليست من wger' + (z.fx ? '؛ وبعض الحقائق (المستوى والمعدات ونوع الحركة) من <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener noreferrer">free-exercise-db</a>' : '') + '.</p>';
  return h + '<p class="two"><button data-a="tbAdd" data-v="' + x.xid + '">' + (TB.lib && TB.lib.rep != null ? 'استبدل به' : 'أضف إلى «' + esc(TB_DN[TB.lib ? TB.lib.d : 0] || '') + '»') + '</button></p></div>';
}
function tbLibHtml() {
  if (!TB.lib) return ''; var f = TB.f, rep = TB.lib.rep != null;
  var h = '<div class="st170 tblib" role="dialog" aria-modal="true" aria-labelledby="tblh"><div class="stcard"><div class="sthd"><h3 id="tblh">' + (rep ? 'استبدال تمرين' : 'مكتبة التمارين') + ' <small>' + esc(TB_DN[TB.lib.d] || '') + '</small></h3><button class="sec sm" data-a="tbClose" aria-label="إغلاق">✕</button></div>';
  h += '<div id="tbbody">' + tbBody() + '</div></div></div>'; return h;
}
function tbBody() {
  if (TB.det) return tbDetHtml(TB.det); var f = TB.f;
  var h = '<div class="tbfl"><input id="tbq" type="search" placeholder="ابحث بالعربية أو الإنجليزية" value="' + esc(TB.q) + '" aria-label="بحث في التمارين">'
    + '<select data-tbf="g" aria-label="المجموعة العضلية">' + tbOpts(TB_G, f.g, 'كل العضلات') + '</select><select data-tbf="pl" aria-label="المكان">' + tbOpts(TB_PL, f.pl, 'كل الأماكن') + '</select>'
    + '<select data-tbf="et" aria-label="المعدات">' + tbOpts(TB_ET, f.et, 'كل المعدات') + '</select><select data-tbf="l" aria-label="المستوى">' + tbOpts(TB_L, f.l, 'كل المستويات') + '</select><select data-tbf="t" aria-label="نوع الحركة">' + tbOpts(TB_T, f.t, 'كل الأنواع') + '</select>'
    + '<label class="tbck"><input type="checkbox" data-tbf="img"' + (f.img ? ' checked' : '') + '> بصورة</label><label class="tbck"><input type="checkbox" data-tbf="ar"' + (f.ar ? ' checked' : '') + '> باسم عربي</label></div>';
  if (TB.err) h += '<p class="tberr">' + esc(TB.err) + '</p>';
  h += '<p class="small tbcount">' + (TB.busy && !TB.items.length ? 'جارٍ البحث…' : TB.total + ' تمريناً') + ' • المصدر wger.de، والتصنيفات من «زنها» (غير معتمدة حتى المراجعة)</p>';
  h += '<ul class="tbgrid">' + TB.items.map(tbCard).join('') + '</ul>';
  if (TB.items.length < TB.total) h += '<p class="two"><button class="sec" data-a="tbMore"' + (TB.busy ? ' disabled' : '') + '>المزيد</button></p>';
  if (!TB.busy && !TB.items.length && !TB.err) h += '<p class="small">لا نتائج. خفّف الفلاتر أو جرّب اسماً آخر.</p>';
  return h;
}
function tbPaint() { var b = document.getElementById('tbbody'); if (b) { var q = document.getElementById('tbq'), had = q && document.activeElement === q, pos = q && q.selectionStart; b.innerHTML = tbBody(); if (had) { var q2 = document.getElementById('tbq'); if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) { } } } } }
// ---------- المحرر
function tbExRow(e, di, ei, n) {
  return '<li class="tbex">' + tbImg(e.img, 'sm', e.n) + '<div class="tbexm"><b>' + esc(e.n) + '</b>' + (e.en && e.en !== e.n ? ' <small dir="ltr">' + esc(e.en) + '</small>' : '') + (e.src && e.zv !== 1 ? ' <span class="tbb un">غير معتمد</span>' : '') + (e.why ? '<small class="tbwhy">' + esc(e.why) + '</small>' : '')
    + '<div class="tbdose"><label>مجموعات<input type="number" min="1" max="10" inputmode="numeric" data-tbe="' + di + '|' + ei + '|sets" value="' + esc(e.sets == null ? '' : e.sets) + '"></label><label>تكرارات/مدة<input data-tbe="' + di + '|' + ei + '|reps" value="' + esc(e.reps || '') + '" placeholder="10-12 أو 30 ث"></label>'
    + '<label>راحة (ث)<input type="number" min="0" max="600" inputmode="numeric" data-tbe="' + di + '|' + ei + '|restS" value="' + esc(e.restS == null ? '' : e.restS) + '"></label><label>الوزن/الشدة<input data-tbe="' + di + '|' + ei + '|int" value="' + esc(e.int || '') + '" placeholder="مثلاً 8 كجم أو جهد 7/10"></label>'
    + '<label class="wide">ملاحظة للعميل<input data-tbe="' + di + '|' + ei + '|note" value="' + esc(e.note || '') + '" maxlength="160"></label></div></div>'
    + '<div class="tbexa"><button class="sec sm" data-a="tbUp" data-v="' + di + '|' + ei + '" aria-label="لأعلى"' + (ei ? '' : ' disabled') + '>↑</button><button class="sec sm" data-a="tbDn" data-v="' + di + '|' + ei + '" aria-label="لأسفل"' + (ei < n - 1 ? '' : ' disabled') + '>↓</button>'
    + '<button class="sec sm" data-a="tbRep" data-v="' + di + '|' + ei + '">استبدال</button>' + (e.src ? '<button class="sec sm" data-a="tbInfo" data-v="' + di + '|' + ei + '">التفاصيل</button>' : '') + '<button class="r sm" data-a="tbDel" data-v="' + di + '|' + ei + '" aria-label="حذف">حذف</button></div></li>';
}
function tbEditor(c, w) {
  var on = {}; w.days.forEach(function (d) { on[d.d] = 1; }); var v = typeof ixVals === 'function' ? ixVals(c) : {};
  var hint = [v.x_tr ? 'يتمرن: ' + v.x_tr : '', [].concat(v.x_trT || []).join('، '), v.x_trM || '', Array.isArray(c.wdays) && c.wdays.length ? 'أيامه: ' + c.wdays.map(function (d) { return TB_DN[d]; }).join('، ') : ''].filter(Boolean).join(' • ');
  var h = '<div class="tbset"><label>اسم البرنامج<input data-tbw="title" value="' + esc(w.title || '') + '" maxlength="100"></label><label>الهدف<select data-tbw="goal">' + tbOpts(TB_GOAL, w.goal, 'اختر') + '</select></label>'
    + '<label>المستوى<select data-tbw="lvl">' + tbOpts(TB_L, w.lvl, 'اختر') + '</select></label><label>المدة (أسابيع)<input type="number" min="1" max="52" data-tbw="weeks" value="' + esc(w.weeks || '') + '"></label>'
    + '<label>المكان<select data-tbw="place">' + tbOpts(TB_PL, w.place, 'اختر') + '</select></label></div>'
    + '<div class="tbeq"><span>المعدات المتاحة:</span>' + TB_ET.map(function (x) { return '<label class="tbck"><input type="checkbox" data-tbeq="' + x[0] + '"' + ((w.eqp || []).indexOf(x[0]) >= 0 ? ' checked' : '') + '> ' + x[1] + '</label>'; }).join('') + '</div>'
    + (hint ? '<p class="small tbhint">من استبيان العميل: ' + esc(hint) + '</p>' : '')
    + '<div class="tbdays" role="group" aria-label="أيام التمرين">' + TB_DAYS.map(function (d) { return '<button class="' + (on[d] ? '' : 'sec ') + 'sm" data-a="tbDay" data-v="' + d + '" aria-pressed="' + (on[d] ? 'true' : 'false') + '">' + TB_DN[d] + '</button>'; }).join('') + '</div>';
  w.days.slice().sort(function (a, b) { return TB_DAYS.indexOf(a.d) - TB_DAYS.indexOf(b.d); }).forEach(function (d) {
    var di = w.days.indexOf(d); h += '<section class="tbday"><div class="tbdh"><b>' + TB_DN[d.d] + '</b><input data-tbd="' + di + '|name" value="' + esc(d.name || '') + '" placeholder="اسم الحصة (مثلاً: الجزء السفلي)" maxlength="60"><span class="small">' + d.ex.length + ' تمارين</span></div>'
      + '<ol class="tbexs">' + d.ex.map(function (e, ei) { return tbExRow(e, di, ei, d.ex.length); }).join('') + '</ol><button class="sec sm" data-a="tbLib" data-v="' + di + '">＋ أضف تمريناً من المكتبة</button></section>';
  });
  return h;
}
function tbVers(c) {
  var V = c.workVers || []; if (!V.length) return '';
  return '<details class="tbvers"><summary>الإصدارات السابقة (' + V.length + ')</summary><ul>' + V.slice().reverse().map(function (x, i) { var k = V.length - 1 - i; return '<li><span>' + esc(x.w.title || 'برنامج') + ' • ' + esc(new Date(x.at).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' })) + ' • ' + (x.w.days || []).filter(function (d) { return d.kind !== 'rest'; }).length + ' أيام</span><button class="sec sm" data-a="tbVer" data-v="' + k + '">ابدأ منه كمسودة</button></li>'; }).join('') + '</ul></details>';
}
function tbCardHtml(c) {
  var w = tbDraft(c), cur0 = c.work, h = '<section class="ucard tb205"><div class="tbhd"><h3>🏋 برنامج التمرين</h3>';
  if (!w) {
    h += '</div>' + (cur0 ? '<p>' + esc(cur0.title || 'برنامج التمرين') + ' • ' + (cur0.days || []).filter(function (d) { return d.kind !== 'rest'; }).length + ' أيام تمرين' + (cur0.okAt ? ' • اعتُمد ' + esc(new Date(cur0.okAt).toLocaleDateString('ar', { day: 'numeric', month: 'long' })) : '') + '</p>' : '<p class="small">لا برنامج تمرين بعد. ابنِه من مكتبة التمارين: اختر الأيام، ثم أضف التمارين وجرعاتها، ثم اعتمده.</p>')
      + '<p class="two"><button data-a="tbStart">' + (cur0 ? 'تعديل البرنامج' : '＋ برنامج جديد') + '</button>' + (cur0 ? '<button class="sec" data-a="tbNewP">برنامج جديد من الصفر</button>' : '') + '</p>' + tbVers(c) + '</section>';
    return h;
  }
  h += '<span class="tbb un">مسودة — لا تصل العميل قبل الاعتماد</span></div>' + tbEditor(c, w);
  var ck = tbCheck(w); TB.ck = ck;
  h += '<div class="tbfoot">' + (ck.er.length ? '<ul class="tberr">' + ck.er.slice(0, 6).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')
    + (ck.wn.length ? '<p class="small tbwarn">⚠ ' + (ck.wn[0] === 'لم يُحدَّد هدف البرنامج.' ? esc(ck.wn.shift()) + ' ' : '') + (ck.wn.length ? 'تمارين تصنيفها غير معتمد: ' + esc(ck.wn.slice(0, 5).join('، ')) + (ck.wn.length > 5 ? '…' : '') + '. راجعها قبل الاعتماد.' : '') + '</p>' : '')
    + '<p class="small">اعتمادك إلزامي: البرنامج لا يصل العميل إلا بعد «اعتماد»، ثم يُرسَل مع الخطة.</p>'
    + '<p class="two"><button data-a="tbOk"' + (ck.er.length ? ' disabled' : '') + '>✓ اعتماد البرنامج</button><button class="r" data-a="tbDrop">إلغاء المسودة</button></p></div>' + tbVers(c) + '</section>';
  return h;
}
wkTab = (function (f) { return function (c) { return tbCardHtml(c) + f.apply(this, arguments); }; })(wkTab);
// النافذة في body مباشرة (لا داخل main) كي تعلو الأزرار العائمة؛ وتُغلق إن غادر الأخصائي «خطة التمرين»
function tbOv() { var el = document.getElementById('tbov'); if (!el) { if (!TB.lib) return; el = document.createElement('div'); el.id = 'tbov'; document.body.appendChild(el); } el.innerHTML = tbLibHtml(); }
main = (function (f) { return function () { var r = f.apply(this, arguments); if (TB.lib && !document.querySelector('main .tb205')) { TB.lib = null; TB.det = null; } tbOv(); return r; }; })(main);
// ---------- الأحداث
function tbAt(v) { var c = cur(), w = c && tbDraft(c), p = String(v).split('|').map(Number); return { c: c, w: w, d: w && w.days[p[0]], ei: p[1], di: p[0] }; }
function tbSave(c, re) { persist(c); if (re) main(); }
Object.assign(A, {
  tbStart: function () { var c = cur(); if (!c) return; c.workDraft = c.work ? tbFrom(c.work) : tbNew(c); tbSave(c, 1); },
  tbNewP: function () { var c = cur(); if (!c) return; c.workDraft = tbNew(c); tbSave(c, 1); },
  tbDrop: function () { var c = cur(); if (!c || !confirm('إلغاء المسودة؟ البرنامج المعتمد (إن وُجد) يبقى كما هو.')) return; c.workDraft = null; tbSave(c, 1); },
  tbVer: function (v) { var c = cur(), x = c && (c.workVers || [])[+v]; if (!x) return; if (c.workDraft && !confirm('ستُستبدل المسودة الحالية. متابعة؟')) return; c.workDraft = tbFrom(x.w); tbSave(c, 1); },
  tbDay: function (v) {
    var c = cur(), w = c && tbDraft(c), d = +v; if (!w) return; var i = -1; w.days.forEach(function (x, k) { if (x.d === d) i = k; });
    if (i >= 0) { if (w.days[i].ex.length && !confirm('حذف «' + TB_DN[d] + '» وتمارينه من البرنامج؟')) return; w.days.splice(i, 1); } else w.days.push({ d: d, kind: 'train', name: '', time: '', note: '', ex: [] });
    tbSave(c, 1);
  },
  tbLib: function (v) { TB.lib = { d: (tbAt(v + '|0').d || {}).d, di: +v, rep: null }; TB.det = null; var w = tbAt(v + '|0').w; TB.q = ''; TB.f = { pl: (w && w.place) || '', img: 1 }; main(); tbLoad(); },
  tbRep: function (v) { var a = tbAt(v), e = a.d && a.d.ex[a.ei]; if (!e) return; TB.lib = { d: a.d.d, di: a.di, rep: a.ei }; TB.det = null; TB.q = ''; TB.f = { g: e.g || '', pl: (a.w && a.w.place) || '', img: 1 }; main(); if (e.src) tbGet(+String(e.src).split(':')[1]); else tbLoad(); },
  tbInfo: function (v) { var a = tbAt(v), e = a.d && a.d.ex[a.ei]; if (!e || !e.src) return; TB.lib = { d: a.d.d, di: a.di, rep: a.ei }; main(); tbGet(+String(e.src).split(':')[1]); },
  tbClose: function () { TB.lib = null; TB.det = null; tbOv(); },
  tbBack: function () { TB.det = null; if (!TB.items.length) tbLoad(); else tbPaint(); },
  tbMore: function () { tbLoad(1); },
  tbDet: function (v) { tbGet(+v); },
  tbAdd: function (v) {
    var c = cur(), w = c && tbDraft(c), L = TB.lib; if (!w || !L) return; var d = w.days[L.di]; if (!d) return; var xid = +v;
    var x = (TB.det && TB.det.xid === xid && TB.det.n ? TB.det : null) || TB.items.filter(function (y) { return y.xid === xid; })[0]; if (!x) return;
    var z = x.z || {}, img = x.th || ((x.imgs || [])[0] || {}).th || '', vid = ((x.vids || [])[0] || {}).u, lic = x.lic || {};
    var pv = d.ex[d.ex.length - 1] || {};      // لا أرقام مفترضة (قرار سريري للمالك): التمرين الجديد يأخذ جرعة التمرين السابق في اليوم نفسه إن وُجدت، وإلا يكتبها الأخصائي
    var e = { n: tbName(x).slice(0, 80), en: String(x.n || '').slice(0, 60), src: 'wger:' + xid, img: img, g: (z.g || [])[0] || '', zl: z.l || '', zv: z.v === 1 ? 1 : 0, ze: (z.e || []).slice(0, 4), zp: (z.p || []).slice(0, 3), za: (z.ez || []).length + (z.hd || []).length ? 1 : 0, lic: { l: lic.l || '', a: tbAuthor(lic.a).slice(0, 60) }, sets: pv.sets == null ? null : pv.sets, reps: pv.reps || '', restS: pv.restS == null ? null : pv.restS, int: '', note: '', by: 'manual' };
    if (vid) e.v = { url: vid };
    if (L.rep != null && d.ex[L.rep]) { var o = d.ex[L.rep]; ['sets', 'reps', 'restS', 'int', 'note'].forEach(function (k) { if (o[k] != null && o[k] !== '') e[k] = o[k]; }); d.ex[L.rep] = e; TB.lib = null; TB.det = null; toast('✓ استُبدل التمرين'); }
    else { if (d.ex.some(function (y) { return y.src === e.src; })) { toast('موجود في هذا اليوم'); return; } if (d.ex.length >= 20) { toast('20 تمريناً حداً أقصى لليوم'); return; } d.ex.push(e); TB.det = null; toast('✓ أُضيف إلى «' + TB_DN[d.d] + '» — أضف غيره أو أغلق المكتبة'); }
    tbSave(c, 1);
  },
  tbUp: function (v) { var a = tbAt(v); if (!a.d || a.ei < 1) return; var t = a.d.ex[a.ei]; a.d.ex[a.ei] = a.d.ex[a.ei - 1]; a.d.ex[a.ei - 1] = t; tbSave(a.c, 1); },
  tbDn: function (v) { var a = tbAt(v); if (!a.d || a.ei >= a.d.ex.length - 1) return; var t = a.d.ex[a.ei]; a.d.ex[a.ei] = a.d.ex[a.ei + 1]; a.d.ex[a.ei + 1] = t; tbSave(a.c, 1); },
  tbDel: function (v) { var a = tbAt(v), e = a.d && a.d.ex[a.ei]; if (!e || !confirm('حذف «' + e.n + '» من «' + TB_DN[a.d.d] + '»؟')) return; a.d.ex.splice(a.ei, 1); tbSave(a.c, 1); },
  tbOk: function () {
    var c = cur(), w = c && tbDraft(c); if (!w) return; var ck = tbCheck(w); if (ck.er.length) { toast(ck.er[0]); return; }
    if (ck.wn.length && !confirm('بعض التمارين تصنيفها غير معتمد' + (w.goal ? '' : ' والهدف غير محدد') + '. راجعتها وتريد الاعتماد؟')) return;
    var nw = tbClone(w); nw.days.forEach(function (d) { d.kind = 'train'; d.ex.forEach(tbLegacy); }); nw.okAt = Date.now(); nw.st = 'ok';
    if (c.work) { c.workVers = (c.workVers || []).concat([{ at: c.work.okAt || Date.now(), w: c.work }]).slice(-20); }
    c.work = nw; c.workDraft = null; if (typeof libMerge === 'function') { } persist(c).then(function () { main(); toast(c.hx ? '✓ اعتُمد البرنامج. أرسله من «أرسل الخطة المحدَّثة»' : '✓ اعتُمد البرنامج'); });
  }
});
document.addEventListener('input', function (e) {
  var t = e.target; if (!t || !t.getAttribute) return; var c, w, p;
  if (t.id === 'tbq') { clearTimeout(TB.qt); TB.qt = setTimeout(function () { TB.q = t.value.trim().slice(0, 60); tbLoad(); }, 350); return; }
  if (t.hasAttribute('data-tbe') && (c = cur()) && (w = tbDraft(c))) { p = t.getAttribute('data-tbe').split('|'); var ex = w.days[+p[0]] && w.days[+p[0]].ex[+p[1]]; if (!ex) return; var k = p[2]; ex[k] = k === 'sets' || k === 'restS' ? (t.value === '' ? null : +t.value) : t.value.slice(0, k === 'note' ? 160 : 40); clearTimeout(TB.st); TB.st = setTimeout(function () { persist(c); var b = document.querySelector('.tb205 .tbfoot'); if (b && TB.ck) { var ck = tbCheck(w), btn = b.querySelector('[data-a="tbOk"]'); if (btn) btn.disabled = !!ck.er.length; } }, 300); return; }
  if (t.hasAttribute('data-tbd') && (c = cur()) && (w = tbDraft(c))) { p = t.getAttribute('data-tbd').split('|'); if (w.days[+p[0]]) { w.days[+p[0]][p[1]] = t.value.slice(0, 60); clearTimeout(TB.st); TB.st = setTimeout(function () { persist(c); }, 300); } return; }
  if (t.hasAttribute('data-tbw') && t.tagName === 'INPUT' && (c = cur()) && (w = tbDraft(c))) { var kk = t.getAttribute('data-tbw'); w[kk] = kk === 'weeks' ? (+t.value || '') : t.value.slice(0, 100); clearTimeout(TB.st); TB.st = setTimeout(function () { persist(c); }, 300); }
});
document.addEventListener('change', function (e) {
  var t = e.target; if (!t || !t.getAttribute) return; var c, w;
  if (t.hasAttribute('data-tbf')) { var k = t.getAttribute('data-tbf'); TB.f[k] = t.type === 'checkbox' ? (t.checked ? 1 : 0) : t.value; tbLoad(); return; }
  if (t.hasAttribute('data-tbw') && t.tagName === 'SELECT' && (c = cur()) && (w = tbDraft(c))) { w[t.getAttribute('data-tbw')] = t.value; tbSave(c, 1); return; }
  if (t.hasAttribute('data-tbeq') && (c = cur()) && (w = tbDraft(c))) { var q = t.getAttribute('data-tbeq'); w.eqp = (w.eqp || []).filter(function (x) { return x !== q; }); if (t.checked) w.eqp.push(q); tbSave(c); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && TB.lib) { A.tbClose(); } });
