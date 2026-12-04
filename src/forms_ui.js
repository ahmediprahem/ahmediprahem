// ================= محرر استبيانات «زنها» (يُدمج داخل app.js عند /*FORMSUI*/) — الإعدادات ← 📝 الاستبيانات
// استبيان لكل نظام (الحصص / الجرامات): تسمية الأقسام وترتيبها وإخفاؤها، نص الأسئلة الأساسية وإخفاؤها (عدا الأساسي جداً)،
// وأسئلة وأقسام مخصّصة بأنواع مختلفة. يُحفظ في S.settings.forms (ويصل المستخدمين مع التصدير)، ويُرسل مع كل دعوة جديدة.
var FMT = {}; HForms.TYPES.forEach(function (t) { FMT[t[0]] = t[1]; });
function fmSys() { return S.fsys === 'g' ? 'g' : 'ex'; }
function fmSpec() { var sys = fmSys(), sp = ((S.settings.forms || {})[sys]) || ((eff().forms || {})[sys]); return sys === 'ex' ? HForms.exSpec(sp) : HForms.normalize(sp, sys); }   // 1.45: الحصص = الاستبيان الموحّد الذي يراه العميل
function fmSave(spec) { var sys = fmSys(); S.settings.forms = S.settings.forms || {}; S.settings.forms[sys] = sys === 'ex' ? HForms.exSpec(Object.assign({}, spec, { tailor: 1, tv: 2 })) : HForms.normalize(spec, sys); saveSettings(); }
function fmCtx() { return { conditions: D.conditions, allergens: D.allergens.map(function (a) { return a.label; }), activity: D.settings.activity.map(function (a) { return a[0]; }), goals: D.settings.goals.map(function (g) { return g[0]; }) }; }
function fmOpts(q, si, qi) {                                    // 1.45 خيارات السؤال الأساسي: تسمية وإظهار (القيمة الحسابية ثابتة)
  var L = HForms.optList(q.id, fmCtx()); if (!L.length) return ''; var off = L.filter(function (o) { return !HForms.optOn(q, o[0]); }).length;
  return '<details class="fmopts"><summary>الخيارات (' + L.length + (off ? '، مخفي ' + off : '') + ')</summary><small class="small">غيّر النص كما يراه العميل أو أخفِ الخيار؛ معناه في الحساب لا يتغير.</small>' + L.map(function (o, k) { var on = HForms.optOn(q, o[0]);
    return '<div class="fmo' + (on ? '' : ' off') + '"><input data-fm="q,' + si + ',' + qi + ',ol,' + k + '" value="' + esc((q.ol || {})[o[0]] || '') + '" placeholder="' + esc(o[1]) + '" aria-label="نص الخيار"><label class="chk"><input type="checkbox" data-fm="q,' + si + ',' + qi + ',oh,' + k + '"' + (on ? ' checked' : '') + '> ظاهر</label></div>'; }).join('') + '</details>';
}
function fmQRow(q, si, qi, n) {
  var mv = '<button class="sec sm" data-a="fmQMv" data-v="' + si + ',' + qi + ',-1"' + (qi ? '' : ' disabled') + ' title="لأعلى">↑</button><button class="sec sm" data-a="fmQMv" data-v="' + si + ',' + qi + ',1"' + (qi < n - 1 ? '' : ' disabled') + ' title="لأسفل">↓</button>';
  if (q.ix) return '<div class="fmq' + (q.hide ? ' off' : '') + '"><div class="fmql"><input data-fm="q,' + si + ',' + qi + ',label" value="' + esc(q.label) + '" aria-label="نص السؤال">' + (q.opts ? '<small class="small">' + esc(q.opts.join(' • ')) + '</small>' : '') + '</div><div class="fmqa"><span class="fmb" title="يُنقل تلقائياً إلى ملف العميل">ملف العميل</span><label class="chk"><input type="checkbox" data-fm="q,' + si + ',' + qi + ',show"' + (q.hide ? '' : ' checked') + '> ظاهر للعميل</label>' + mv + '</div></div>';      // 1.69 أسئلة الملف المتكامل: نص وإخفاء وترتيب، بلا حذف ولا تغيير خيارات
  var kind = q.b ? '<span class="fmb">أساسي' + (q.lock ? ' 🔒' : '') + '</span>' : '<span class="fmb c">' + esc(FMT[q.type] || q.type) + '</span>';
  var extra = q.b ? fmOpts(q, si, qi) : (q.type === 'one' || q.type === 'many' ? '<textarea data-fm="q,' + si + ',' + qi + ',opts" rows="2" placeholder="خيار في كل سطر">' + esc((q.opts || []).join('\n')) + '</textarea>' : q.type === 'num' ? '<input data-fm="q,' + si + ',' + qi + ',unit" value="' + esc(q.unit || '') + '" placeholder="الوحدة (اختياري)">' : '');
  var tog = q.b ? (q.lock ? '<small class="small">لا يُخفى</small>' : '<label class="chk"><input type="checkbox" data-fm="q,' + si + ',' + qi + ',show"' + (q.hide ? '' : ' checked') + '> ظاهر للعميل</label>') : '<label class="chk"><input type="checkbox" data-fm="q,' + si + ',' + qi + ',req"' + (q.req ? ' checked' : '') + '> إلزامي</label>';
  return '<div class="fmq' + (q.hide ? ' off' : '') + '"><div class="fmql"><input data-fm="q,' + si + ',' + qi + ',label" value="' + esc(q.label) + '" aria-label="نص السؤال">' + extra + '</div><div class="fmqa">' + kind + tog + mv + (q.b ? '' : '<button class="r sm" data-a="fmQDel" data-v="' + si + ',' + qi + '" title="حذف السؤال">×</button>') + '</div></div>';
}
function fmAddForm(si) {
  return '<div class="fmadd"><div class="row"><div><label for="fm_t">نوع السؤال</label><select id="fm_t">' + HForms.TYPES.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></div><div style="flex:2"><label for="fm_l">نص السؤال</label><input id="fm_l" maxlength="160" placeholder="مثال: كم ساعة تنام يومياً؟"></div></div>'
    + '<div class="row"><div><label for="fm_o">الخيارات (للاختيار الواحد/المتعدد: خيار في كل سطر)</label><textarea id="fm_o" rows="3" placeholder="صباحاً\nظهراً\nمساءً"></textarea></div><div><label for="fm_u">الوحدة (للرقم)</label><input id="fm_u" placeholder="ساعة، لتر، مرة…"></div><div><label for="fm_h">توضيح يظهر تحت السؤال (اختياري)</label><input id="fm_h" maxlength="200"></div></div>'
    + '<p class="two"><label class="chk"><input type="checkbox" id="fm_r"> إلزامي</label><button data-a="fmQSave" data-v="' + si + '">إضافة السؤال</button><button class="sec" data-a="fmQAdd" data-v="">إلغاء</button></p></div>';
}
function formsPage() {
  var sys = fmSys(), spec = fmSpec(), n = spec.steps.length;
  return '<div class="ok small">هذا هو الاستبيان الذي يراه العميل في «زنها» عند الدخول. غيّر نص أي سؤال أو قسم، أو أخفِ سؤالاً أو خياراً، أو أضف أسئلة في أي قسم ورتّبها. الاسم والجوال والجنس والعمر والوزن والطول ثابتة لأن الحساب يعتمد عليها. التعديل يصل الدعوات الجديدة فقط.</div><h3>📝 استبيانات «زنها»</h3><p class="small">ما يملؤه العميل في «زنها» عند التسجيل. لكل نظام استبيانه: غيّر نص أي سؤال، أخفِ ما لا تحتاجه، رتّب الأقسام والأسئلة، وأضف أسئلة بأنواع مختلفة أو أقساماً جديدة. يُرسل الاستبيان مع كل دعوة جديدة، وتصلك الإجابات في طلب العميل وفي ملاحظاته.</p>'
    + '<div class="tabs"><button class="' + (sys === 'ex' ? 'on' : '') + '" data-a="fmSys" data-v="ex">نظام الحصص</button><button class="' + (sys === 'g' ? 'on' : '') + '" data-a="fmSys" data-v="g">نظام الجرامات</button></div>'
    + '<p class="two"><button data-a="fmStepAdd">+ قسم جديد</button><button class="sec" data-a="fmPrint">🖨 نسخة ورقية للطباعة</button><button class="sec" data-a="fmReset">استعادة الاستبيان الافتراضي</button></p>'
    + spec.steps.map(function (st, si) {
      return '<div class="ucard fmstep' + (st.hide ? ' off' : '') + '"><div class="fmh"><span class="fmn">' + (si + 1) + '</span><input data-fm="st,' + si + ',t" value="' + esc(st.t) + '" aria-label="اسم القسم"' + '><small class="small">' + (st.custom ? 'قسم مخصّص' : 'قسم أساسي') + ' • ' + st.q.filter(function (q) { return !q.hide; }).length + ' سؤال ظاهر</small>'
        + (st.id === 'basic' ? '' : '<button class="sec sm" data-a="fmStepMv" data-v="' + si + ',-1"' + (si > 1 ? '' : ' disabled') + '>↑</button><button class="sec sm" data-a="fmStepMv" data-v="' + si + ',1"' + (si < n - 1 ? '' : ' disabled') + '>↓</button>')
        + (st.custom ? '<button class="r sm" data-a="fmStepDel" data-v="' + si + '">حذف القسم</button>' : st.id === 'basic' ? '' : '<label class="chk"><input type="checkbox" data-fm="st,' + si + ',show"' + (st.hide ? '' : ' checked') + '> ظاهر</label>') + '</div>'
        + st.q.map(function (q, qi) { return fmQRow(q, si, qi, st.q.length); }).join('')
        + (S.fadd === st.id ? fmAddForm(si) : '<button class="sec sm" data-a="fmQAdd" data-v="' + st.id + '">+ سؤال في هذا القسم</button>') + '</div>';
    }).join('');
}
function fmPrintHtml() {                                             // نسخة ورقية من الاستبيان (للعيادة أو لمن لا يستخدم «زنها»)
  var sys = fmSys(), spec = fmSpec(), AD = window.ATHLETE, b = BR(), box = function (l) { return l.map(function (x) { return '<span class="o">☐ ' + esc(x) + '</span>'; }).join(''); }, line = '<div class="ln"></div>';
  var B = {
    sex: box(['ذكر', 'أنثى']), act: box(D.settings.activity.map(function (a) { return a[0]; })), goal: box(D.settings.goals.map(function (g) { return g[0].replace(/[−+]\d+/, '').trim(); })), gphase: box(AD.phases.map(function (x) { return x.n; })),
    cond: box(D.conditions), allg: box(D.allergens.map(function (a) { return a.label; })), meds: line + line, supp: line + line, notes: line + line + line, nmeals: box(['3', '4', '5', '6']), wdays: box(D.days),
    meals: '<div>وجبات أحبها: ' + line + '</div><div>وجبات لا أريدها: ' + line + '</div>', foods: '<div>أصناف أحبها: ' + line + line + '</div><div>أصناف لا أحبها: ' + line + line + '</div>',
    train: '<table><tr><th>اليوم</th><th>نوع اليوم (' + esc(AD.dayTypes.map(function (x) { return x.n; }).join(' / ')) + ')</th><th>المدة (دقيقة)</th><th>الوقت</th></tr>' + D.days.map(function (d) { return '<tr><td>' + esc(d) + '</td><td></td><td></td><td></td></tr>'; }).join('') + '</table>'
  };
  var Q = function (q) { if (q.b) return B[q.id] || line; if (q.type === 'one' || q.type === 'many') return box(q.opts); if (q.type === 'yn') return box(['نعم', 'لا']); if (q.type === 'scale') return box(['1', '2', '3', '4', '5']); if (q.type === 'long') return line + line + line; return line + (q.unit ? ' <small>' + esc(q.unit) + '</small>' : ''); };
  var body = HForms.visibleSteps(spec).map(function (st, i) { return '<h2>' + (i + 1) + '. ' + esc(st.t) + '</h2>' + st.q.filter(function (q) { return !q.hide; }).map(function (q) { return '<div class="q"><b>' + esc(q.label) + (q.req ? ' *' : '') + '</b>' + (q.help ? '<small>' + esc(q.help) + '</small>' : '') + '<div class="a">' + Q(q) + '</div></div>'; }).join(''); }).join('');
  return '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>استبيان ' + (sys === 'g' ? 'نظام الجرامات' : 'نظام الحصص') + '</title><style>body{font:14px/1.7 Tahoma,Arial,sans-serif;color:#1d2c63;max-width:820px;margin:20px auto;padding:0 16px}h1{font-size:22px;margin:0}h2{font-size:16px;background:#1d2c63;color:#fff;padding:6px 12px;border-radius:6px;margin:18px 0 8px}.q{padding:6px 0;border-bottom:1px solid #e3e6ef;page-break-inside:avoid}.q small{display:block;color:#667}.a{margin-top:4px}.o{display:inline-block;margin:2px 0 2px 16px}.ln{border-bottom:1px dotted #999;height:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccd;padding:6px;height:22px}th{background:#f1f3f8}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1d2c63;padding-bottom:8px}@media print{body{margin:0}}</style><body><div class="hd"><div><h1>استبيان التسجيل — ' + (sys === 'g' ? 'نظام الجرامات' : 'نظام الحصص') + '</h1><div>' + esc(b.clinic || '') + (b.specialist ? ' • ' + esc(b.specialist) : '') + '</div></div><img src="' + logoSrc() + '" style="height:60px"></div><p>الاسم: ' + line + ' التاريخ: ' + line + '</p>' + body + '</body></html>';
}
Object.assign(A, {
  fmSys: function (v) { S.fsys = v; S.fadd = null; main(); },
  fmReset: function () { if (!confirm('استعادة الاستبيان الافتراضي لنظام ' + (fmSys() === 'g' ? 'الجرامات' : 'الحصص') + '؟ تُحذف أسئلتك المخصّصة فيه.')) return; S.settings.forms = S.settings.forms || {}; S.settings.forms[fmSys()] = fmSys() === 'ex' ? HForms.exSpec(null) : HForms.defaults(fmSys()); saveSettings(); main(); toast('عاد الاستبيان الافتراضي'); },
  fmStepAdd: function () { var sp = fmSpec(); sp.steps.push({ id: HForms.uid('s_'), t: 'قسم جديد', custom: 1, q: [] }); fmSave(sp); S.fadd = sp.steps[sp.steps.length - 1].id; main(); },
  fmStepDel: function (v) { var sp = fmSpec(), st = sp.steps[+v]; if (!st || !st.custom || !confirm('حذف القسم «' + st.t + '» وأسئلته؟')) return; sp.steps.splice(+v, 1); fmSave(sp); main(); },
  fmStepMv: function (v) { var a = v.split(',').map(Number), sp = fmSpec(), j = a[0] + a[1]; if (j < 1 || j >= sp.steps.length) return; var t = sp.steps[a[0]]; sp.steps[a[0]] = sp.steps[j]; sp.steps[j] = t; fmSave(sp); main(); },
  fmQAdd: function (v) { S.fadd = v || null; main(); var l = $('#fm_l'); if (l) l.focus(); },
  fmQSave: function (v) {
    var sp = fmSpec(), st = sp.steps[+v], t = $('#fm_t').value, l = ($('#fm_l').value || '').trim(); if (!l) { toast('اكتب نص السؤال'); return; }
    var q = { id: HForms.uid('q_'), type: t, label: l, req: $('#fm_r').checked ? 1 : 0, help: ($('#fm_h').value || '').trim() };
    if (t === 'one' || t === 'many') { q.opts = ($('#fm_o').value || '').split(/\n|،|,/).map(function (x) { return x.trim(); }).filter(Boolean); if (q.opts.length < 2) { toast('اكتب خيارين على الأقل (خيار في كل سطر)'); return; } }
    if (t === 'num') q.unit = ($('#fm_u').value || '').trim();
    st.q.push(q); fmSave(sp); S.fadd = null; main(); toast('أُضيف السؤال إلى «' + st.t + '»');
  },
  fmQDel: function (v) { var a = v.split(',').map(Number), sp = fmSpec(), q = sp.steps[a[0]].q[a[1]]; if (!q || q.b || q.ix || !confirm('حذف السؤال «' + q.label + '»؟')) return; sp.steps[a[0]].q.splice(a[1], 1); fmSave(sp); main(); },
  fmQMv: function (v) { var a = v.split(',').map(Number), sp = fmSpec(), qs = sp.steps[a[0]].q, j = a[1] + a[2]; if (j < 0 || j >= qs.length) return; var t = qs[a[1]]; qs[a[1]] = qs[j]; qs[j] = t; fmSave(sp); main(); },
  fmPrint: function () { dlFile(new Blob([fmPrintHtml()], { type: 'text/html' }), 'استبيان_' + (fmSys() === 'g' ? 'نظام_الجرامات' : 'نظام_الحصص') + '.html'); toast('نُزّل الاستبيان الورقي — افتحه واطبعه'); }
});
document.addEventListener('change', function (e) {
  var t = e.target; if (!t.dataset || !t.dataset.fm) return; var a = t.dataset.fm.split(','), sp = fmSpec(), st = sp.steps[+a[1]]; if (!st) return;
  if (a[0] === 'st') { if (a[2] === 't') st.t = t.value.trim() || st.t; else if (a[2] === 'show') st.hide = t.checked ? 0 : 1; }
  else { var q = st.q[+a[2]]; if (!q) return; var k = a[3];
    if (k === 'ol' || k === 'oh') { var o = HForms.optList(q.id, fmCtx())[+a[4]]; if (!o) return; if (k === 'ol') { q.ol = q.ol || {}; if (t.value.trim()) q.ol[o[0]] = t.value.trim(); else delete q.ol[o[0]]; } else { q.oh = (q.oh || []).filter(function (x) { return x !== o[0]; }); if (!t.checked) q.oh.push(o[0]); } }
    else if (k === 'show' && q.id === 'safe' && !t.checked && !confirm('أسئلة السلامة (الحمل/الرضاعة وأدوية السكر) تنبّهك لحالات تحتاج حذراً. إخفاؤها يعني أن تسأل العميل عنها بنفسك. متابعة؟')) { t.checked = true; return; }
    else if (k === 'label') q.label = t.value.trim() || q.label; else if (k === 'show') q.hide = t.checked ? 0 : 1; else if (k === 'req') q.req = t.checked ? 1 : 0; else if (k === 'unit') q.unit = t.value.trim();
    else if (k === 'opts') { var o = t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); if (o.length >= 2) q.opts = o; else toast('خياران على الأقل'); } }
  fmSave(sp); main();
});
// ---- 1.99 «استبيان زنها» صفحة مستقلة في القائمة الجانبية (طلب المالك): المكان الوحيد للتحكم في الاستبيان الذي يراه العميل.
// طرق الإضافة: سؤال جديد بأي نوع، أو من «بنك الأسئلة» (أسئلة جاهزة تُربط بملف العميل)، أو نسخة من سؤال قائم؛ ونقل أي سؤال غير أساسي لقسم آخر؛ ومعاينة كما يراه العميل.
var FM_BANK = [{ id: 'x_job', type: 'text', label: 'طبيعة عملك', why: 'تظهر في «الاستقبال والتاريخ» ← طبيعة عمل العميل' },
  { id: 'x_shape', type: 'one', label: 'شكل النظام الذي تريده', opts: ['يوم واحد ثابت يتكرر', 'كل يوم مختلف', 'الفطور والعشاء ثابتان والغداء متغير'], why: 'تظهر في «الاستقبال والتاريخ» ← شكل النظام، واقتراحاً في الخطة' }];
function fmHas(sp, id) { return sp.steps.some(function (s) { return s.q.some(function (q) { return q.id === id; }); }); }
function fmBankHtml(si) {
  var sp = fmSpec(), L = FM_BANK.filter(function (b) { return !fmHas(sp, b.id); });
  return '<div class="fmbank"><b>من بنك الأسئلة</b> <small class="small">أسئلة جاهزة تصل إجاباتها إلى مكانها في ملف العميل</small>' + (L.length ? L.map(function (b) { return '<div class="fmbi"><span><b>' + esc(b.label) + '</b> <small class="small">' + esc(FMT[b.type] || b.type) + ' — ' + esc(b.why) + '</small></span><button class="sec sm" data-a="fmBankAdd" data-v="' + si + ',' + b.id + '">＋ أضف</button></div>'; }).join('') : '<p class="small">كل أسئلة البنك موجودة في الاستبيان.</p>') + '</div>';
}
fmAddForm = (function (f) { return function (si) { return fmBankHtml(si) + '<p class="small fmor">أو اكتب سؤالاً جديداً:</p>' + f(si); }; })(fmAddForm);
fmQRow = (function (f) { return function (q, si, qi, n) {
  var h = f(q, si, qi, n); if (q.b) return h; var sp = fmSpec();
  var mvs = '<select class="fmmv" data-fmmv="' + si + ',' + qi + '" aria-label="انقل السؤال إلى قسم"><option value="">انقل إلى…</option>' + sp.steps.map(function (s, j) { return j === si ? '' : '<option value="' + j + '">' + esc(s.t) + '</option>'; }).join('') + '</select>';
  var dup = q.ix || /^x_/.test(q.id) ? '' : '<button class="sec sm" data-a="fmQDup" data-v="' + si + ',' + qi + '" title="انسخ السؤال">⧉</button>';
  return h.replace(/<\/div><\/div>$/, dup + mvs + '</div></div>');
}; })(fmQRow);
function fmPreview() {
  var st = HForms.visibleSteps(fmSpec()), ctx = fmCtx();
  var ans = function (q) { var o = q.b ? HForms.optList(q.id, ctx).filter(function (x) { return HForms.optOn(q, x[0]); }).map(function (x) { return (q.ol && q.ol[x[0]]) || x[1]; }) : q.type === 'yn' ? ['نعم', 'لا'] : q.type === 'scale' ? ['1', '2', '3', '4', '5'] : q.opts || []; return o.length ? '<div class="fmpo">' + o.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '<div class="fmpl"></div>'; };
  return '<div class="ucard fmprev" aria-label="معاينة الاستبيان"><h3>👁 هكذا يراه العميل في «زنها» (' + st.length + ' أقسام)</h3>' + st.map(function (s, i) { return '<h4>' + (i + 1) + '. ' + esc(s.t) + '</h4>' + s.q.filter(function (q) { return !q.hide; }).map(function (q) { return '<div class="fmpq"><b>' + esc(q.label) + (q.req ? ' *' : '') + '</b>' + (q.help ? '<small class="small">' + esc(q.help) + '</small>' : '') + ans(q) + '</div>'; }).join(''); }).join('') + '</div>';
}
function zfPage() {
  return '<div class="zf199"><h2>' + IC('file') + ' استبيان زنها</h2><p class="two"><button class="' + (S.fprev ? '' : 'sec') + '" data-a="fmPrev" aria-pressed="' + !!S.fprev + '">👁 ' + (S.fprev ? 'إخفاء المعاينة' : 'معاينة كما يراه العميل') + '</button></p>' + (S.fprev ? fmPreview() : '') + formsPage() + '</div>';
}
Object.assign(A, {
  zforms: function () { S.view = 'zforms'; S.cur = null; S.fadd = null; render(); window.scrollTo(0, 0); },
  fmPrev: function () { S.fprev = !S.fprev; main(); },
  fmBankAdd: function (v) { var a = v.split(','), sp = fmSpec(), st = sp.steps[+a[0]], b = FM_BANK.filter(function (x) { return x.id === a[1]; })[0]; if (!st || !b || fmHas(sp, b.id)) return; var q = { id: b.id, type: b.type, label: b.label, req: 0 }; if (b.opts) q.opts = b.opts.slice(); st.q.push(q); fmSave(sp); S.fadd = null; main(); toast('أُضيف «' + b.label + '» إلى «' + st.t + '»'); },
  fmQDup: function (v) { var a = v.split(',').map(Number), sp = fmSpec(), qs = sp.steps[a[0]].q, q = qs[a[1]]; if (!q || q.b || q.ix) return; var c = JSON.parse(JSON.stringify(q)); c.id = HForms.uid('q_'); c.label = (q.label + ' (نسخة)').slice(0, 160); qs.splice(a[1] + 1, 0, c); fmSave(sp); main(); toast('نُسخ السؤال — عدّل نصه'); }
});
document.addEventListener('change', function (e) {
  var t = e.target; if (!t || !t.dataset || !t.dataset.fmmv || t.value === '') return; e.stopImmediatePropagation();
  var a = t.dataset.fmmv.split(',').map(Number), sp = fmSpec(), from = sp.steps[a[0]], to = sp.steps[+t.value]; if (!from || !to) return; var q = from.q.splice(a[1], 1)[0]; if (!q || q.b) return;
  to.q.push(q); fmSave(sp); main(); toast('نُقل «' + q.label + '» إلى «' + to.t + '»');
}, true);
main0 = (function (f) { return function () { if (S.view === 'zforms') { $('main').innerHTML = zfPage(); return; } return f.apply(this, arguments); }; })(main0);
// ---------- 2.04 «الأكلات التي يختار منها العميل»: الأخصائي يخفي أصنافاً أو فئات من اختيار الأكلات في «زنها» (أكلاتك، ما المتوفر عندك)
// تُحفظ في الاستبيان نفسه (spec.hideF) فتصل مع الدعوة؛ الصنف يبقى في بنك الأطعمة وفي الخطط والبدائل.
function zffGroups() {
  if (fmSys() === 'g') { var AD = window.ATHLETE, gs = [], gi = {}; (AD.foods || []).filter(function (f) { return !f.hidden; }).forEach(function (f) { if (gi[f.g] === undefined) { gi[f.g] = gs.length; gs.push([f.g, []]); } gs[gi[f.g]][1].push(f.n); }); return gs; }
  return D.groups.map(function (g, i) { return [g, D.foods.filter(function (f) { return f.g === i && f.on !== 0 && !f.deleted; }).map(function (f) { return f.n; })]; }).filter(function (g) { return g[1].length; });
}
function zffCard() {
  var sp = fmSpec(), H = {}; (sp.hideF || []).forEach(function (n) { H[n] = 1; }); var G = zffGroups(), tot = 0, hid = 0;
  var body = G.map(function (g, gi) {
    var on = g[1].filter(function (n) { return !H[n]; }).length; tot += g[1].length; hid += g[1].length - on;
    return '<details class="fold zffg"' + (S['zff' + gi] ? ' open' : '') + ' data-fold="zff' + gi + '"><summary><b>' + esc(g[0]) + '</b> <small class="dim">ظاهر ' + on + ' من ' + g[1].length + '</small></summary>'
      + '<p class="two"><button class="sec sm" data-a="zfFG" data-v="' + gi + '">' + (on ? 'أخفِ الفئة كلها' : 'أظهر الفئة كلها') + '</button></p><div class="zffc">'
      + g[1].map(function (n) { return '<button class="zff' + (H[n] ? ' off' : '') + '" data-a="zfF" data-v="' + esc(n) + '" aria-pressed="' + !H[n] + '">' + (H[n] ? '⊘ ' : '✓ ') + esc(n) + '</button>'; }).join('') + '</div></details>';
  }).join('');
  return '<section class="ucard zffood" aria-labelledby="zffh"><div class="hxtop"><h3 id="zffh">🍽 الأكلات التي يختار منها العميل</h3>' + (hid ? '<button class="sec sm" data-a="zfFAll">أظهر كل الأصناف</button>' : '') + '</div>'
    + '<p class="small">ظاهر للعميل <b>' + (tot - hid) + '</b> من ' + tot + ' صنفاً. المس الصنف لإخفائه من اختيار الأكلات في «زنها» («أكلاتك» في الاستبيان و«ما المتوفر عندك»). يبقى في بنك الأطعمة وفي الخطط والبدائل.</p>'
    + '<input id="zffq" class="zffq" placeholder="ابحث عن صنف…" aria-label="ابحث عن صنف" autocomplete="off">' + body + '</section>';
}
function zffSet(names, hide) { var sp = fmSpec(), H = {}; (sp.hideF || []).forEach(function (n) { H[n] = 1; }); names.forEach(function (n) { if (hide) H[n] = 1; else delete H[n]; }); sp.hideF = Object.keys(H); fmSave(sp); main(); }
Object.assign(A, {
  zfF: function (v) { var sp = fmSpec(); zffSet([v], (sp.hideF || []).indexOf(v) < 0); },
  zfFG: function (v) { var g = zffGroups()[+v], H = fmSpec().hideF || []; if (!g) return; zffSet(g[1], g[1].some(function (n) { return H.indexOf(n) < 0; })); },
  zfFAll: function () { var sp = fmSpec(); sp.hideF = []; fmSave(sp); main(); toast('✓ كل الأصناف ظاهرة للعميل'); }
});
document.addEventListener('input', function (e) {                    // البحث يصفّي بلا إعادة رسم (لا يضيع المؤشر)
  var t = e.target; if (!t || t.id !== 'zffq') return; var q = t.value.trim();
  document.querySelectorAll('.zffood .zffg').forEach(function (d) { var any = 0; d.querySelectorAll('.zff').forEach(function (b) { var m = !q || b.dataset.v.indexOf(q) >= 0; b.hidden = !m; if (m) any = 1; }); d.hidden = !any; if (q && any) d.open = true; });
});
zfPage = (function (f) { return function () { return f.apply(this, arguments).replace(/<\/div>$/, zffCard() + '</div>'); }; })(zfPage);
// 2.04 سؤال مشروط (sh): ملاحظة تحته بالسؤال المتحكم وإجابته
fmQRow = (function (f) { return function (q, si, qi, n) {
  var h = f.apply(this, arguments); if (!q.sh) return h; var c = null; fmSpec().steps.forEach(function (s) { s.q.forEach(function (x) { if (x.id === q.sh[0]) c = x; }); });
  return h.replace('<div class="fmql">', '<div class="fmql"><small class="small fmsh">↳ يظهر فقط إن أجاب «' + esc(c ? c.label : q.sh[0]) + '» بـ«' + esc(q.sh[1]) + '»' + (c && c.hide ? ' (السؤال مخفي، فيظهر دائماً)' : '') + '</small>');
}; })(fmQRow);
