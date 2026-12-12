// ================= 2.86 (طلب المالك 2026-12-12): «استوديو الجرامات»؛ 2.87 (قرار المالك): صار المسار الوحيد لعملاء الجرامات وأُلغي المسار القديم من الواجهة
// (الخطوات القديمة تبقى في الكود كبديل داخلي فقط: localStorage zp_gs = '0' للاختبارات القديمة، ولا زر لها في الواجهة.)
// ثلاث خطوات بدل أربع لعملاء نظام الجرامات فقط: ① الاحتياج والفحص ← ② تصميم الأسبوع ← ③ المراجعة والإرسال.
// لا يتغير أي حساب ولا شكل بيانات: كل الأرقام من Ath (athlete.js)، والخطة تُحفظ في c.plan كما هي، والإرسال إلى «زنها» والتصدير بالأزرار الحالية.
// - البيانات تأتي من ملف العميل (أو استبيان «زنها») متعبّأة، والمتقدم (نسبة الدهون، الصيغة، ربط التدريب) مطوي بملخص.
// - تقسيم الماكروز على الوجبات اختياري: مطوي ويعمل بالقيم الافتراضية الحالية، ويظهر «مخصص» عند تعديله مع «رجّع للتلقائي».
// - طريقة البناء (توليد سريع / أصنافي المفضلة / من الصفر) والتنويع (اقتصادي / عملي / متنوع / مخصص) بنسخ وجبات اليوم الأول وضبط جراماتها على أهداف كل يوم (Ath.refit).
// - محرر اليوم بشريط أهداف ثابت، وتراجع لآخر 30 تعديلاً على الخطة، ومراجعة أسبوع بحدود الفحص الحالية (genAthCheck)، ومعاينة «كما يراها العميل».
var GS = { K: 'zp_gs', U: {}, open: {}, MAX: 30 };
function gsFlag() { try { return localStorage.getItem(GS.K) !== '0'; } catch (e) { return true; } }
function gsOn(c) { return !!c && c.kind === 'athlete' && gsFlag(); }
function gsT(c) { try { return Ath.targets(ec(c), AD); } catch (e) { return null; } }
function gsHas(c) { return !!(c.plan && c.plan.kind === 'athlete' && c.plan.days && c.plan.days.length); }
function gsReady(c) { var g = genOf(c); return genBodyOk(c) && !!g.rev; }
function gsDay(T) { var n = T ? T.days.length : 1; return Math.min(n - 1, Math.max(0, +S.athDay || 0)); }
function gsDet(id, sum, body) { return '<details class="gsdet" data-gsd="' + id + '"' + (GS.open[id] ? ' open' : '') + '><summary>' + sum + '</summary><div class="gsdb">' + body + '</div></details>'; }

// ---------- التراجع: نسخة من الخطة قبل كل تعديل يغيّرها
function gsStack(c) { return GS.U[c.code] || (GS.U[c.code] = []); }
function gsPush(c, snap) { var s = gsStack(c); s.push(snap); if (s.length > GS.MAX) s.shift(); }
function gsWrap(fn) { return function () { var c = cur(); if (!gsOn(c) || !c.plan) return fn.apply(this, arguments); var b = JSON.stringify(c.plan), r = fn.apply(this, arguments); var c2 = cur(); if (c2 === c && c.plan && JSON.stringify(c.plan) !== b) gsPush(c, b); return r; }; }
Object.keys(A).forEach(function (k) { if (/^ath(?!Day$|Unit$|Carb$|Kcal$|MacReset$)/.test(k) && typeof A[k] === 'function') A[k] = gsWrap(A[k]); });
document.addEventListener('change', function (e) {      // تعديل الجرامات أو اختيار بديل من القائمة يتم بمستمع «change» عام: نسخة قبله، وتُحفظ إن تغيّرت الخطة
  var t = e.target, c = cur(); if (!t.dataset || !(t.dataset.ag || t.dataset.asw) || !gsOn(c) || !c.plan) return;
  var b = JSON.stringify(c.plan); setTimeout(function () { if (cur() === c && c.plan && JSON.stringify(c.plan) !== b) { gsPush(c, b); var u = document.querySelector('[data-a="gsUndo"]'); if (u) { u.disabled = false; u.querySelector('em').textContent = gsStack(c).length; } } }, 0);
}, true);
document.addEventListener('change', function (e) { var t = e.target; if (!t.dataset) return; if (t.dataset.gsrev) A.gsRev(null, t); else if (t.dataset.gsfix) A.gsFix(t.dataset.gsfix, t); });      // مربعات الاختيار: مستمع «change» لأن مستمع النقر العام يمنع تغيّر العلامة
document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.gsd) GS.open[d.dataset.gsd] = d.open; }, true);

// ---------- الإطار
function gsBar(c, g) {
  var st = g.gs || 1, ok = gsReady(c), has = gsHas(c), L = [['الاحتياج والفحص', true], ['تصميم الأسبوع', ok], ['المراجعة والإرسال', ok && has]];
  return '<div class="gsbar"><div class="gssteps" role="tablist" aria-label="خطوات استوديو الجرامات">' + L.map(function (x, i) { var n = i + 1, on = n === st, done = n < st || (n === 1 && ok) || (n === 2 && has);
    return '<button role="tab" aria-selected="' + on + '" class="sec gsst' + (on ? ' on' : '') + (done && !on ? ' done' : '') + '" data-a="gsGo" data-v="' + n + '"' + (x[1] ? '' : ' disabled') + '><i>' + (done && !on ? '✓' : n) + '</i>' + x[0] + '</button>'; }).join('')
    + '</div></div>';
}
function gsHero(c, T) {
  if (!T || !(+c.weight > 0)) return '<div class="gshero"><b>أكمل الجنس والعمر والوزن والطول لعرض الاحتياج</b></div>';
  var d = T.days[gsDay(T)], ks = T.days.map(function (x) { return Math.round(x.kcal); }), lo = Math.min.apply(null, ks), hi = Math.max.apply(null, ks), adj = Math.round(d.kcal - d.tdee);
  var cell = function (l, v) { return '<span><small>' + l + '</small><b class="num">' + v + '</b></span>'; };
  return '<div class="gshero"><div class="gsh1"><small>الاحتياج بعد الهدف' + (lo !== hi ? ' (حسب اليوم)' : '') + '</small><b class="num">' + (lo !== hi ? lo + '–' + hi : Math.round(d.kcal)) + '</b><small>سعرة</small></div>'
    + '<div class="gsh2">' + cell('الحرق الأساسي', Math.round(T.bmr)) + cell('سعرات الثبات', Math.round(d.tdee)) + cell('التعديل', (adj > 0 ? '+' : '') + adj) + cell('المعادلة', esc(String(T.method || '').replace(/-St Jeor|-McArdle/, ''))) + '</div></div>';
}
function gsRing(d) {
  var a = [d.p * 4, d.c * 4, d.f * 9], tot = a[0] + a[1] + a[2] || 1, acc = 0, col = ['#4F86E8', '#E9A23B', '#E0705A'];
  var arcs = a.map(function (x, i) { var v = x / tot * 100, s = acc; acc += v; return '<circle cx="60" cy="60" r="50" fill="none" stroke="' + col[i] + '" stroke-width="12" pathLength="100" stroke-dasharray="' + Math.max(0, v - 0.8) + ' 100" stroke-dashoffset="-' + s + '"/>'; }).join('');
  var lg = [['بروتين', d.p, a[0]], ['كارب', d.c, a[1]], ['دهون', d.f, a[2]]].map(function (r, i) { return '<li><i style="background:' + col[i] + '"></i>' + r[0] + '<b class="num">' + Math.round(r[1]) + ' جم</b><small class="num">' + Math.round(r[2] / tot * 100) + '%</small></li>'; }).join('');
  return '<div class="gsring"><div class="gsrg"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="#edf3f3" stroke-width="12"/>' + arcs + '</svg><span><b class="num">' + Math.round(tot) + '</b><small>سعرة من الماكروز</small></span></div><ul>' + lg + '</ul></div>';
}
function gsExcl(c) {
  var L = (c.avoid || []).map(function (n, i) { return '<span>' + esc(n) + '<b data-a="rm" data-k="avoid" data-i="' + i + '" aria-label="إرجاع ' + esc(n) + '">×</b></span>'; });
  return (typeof safetyBanner === 'function' ? safetyBanner(c.safety || null) : '') + (typeof hxHealthWarn === 'function' ? hxHealthWarn(c) : '')
    + '<div class="row"><div><label for="gs-avoid">أصناف يتجنبها (اكتب واضغط Enter)</label><input id="gs-avoid" list="dl_gs" data-add="avoid"><div class="chips" id="ch_avoid">' + L.join('') + '</div></div>'
    + '<div><label for="gs-kw">كلمات استبعاد إضافية</label><input id="gs-kw" data-f="keywords" value="' + esc(c.keywords) + '" placeholder="مثال: سمك، لوز"></div></div>';
}
function gsFoodsDl() { return '<datalist id="dl_gs">' + (AD.foods || []).map(function (f) { return '<option value="' + esc(f.n) + '">'; }).join('') + '</datalist>'; }

// ---------- ① الاحتياج والفحص
function gsNeed(c, g) {
  var T = gsT(c), on = Ath.trainOn(c), d = T && +c.weight > 0 ? T.days[gsDay(T)] : null, src = c.hx ? '<span class="gstag">البيانات من ملف العميل واستبيان «زنها»</span>' : '<span class="gstag">البيانات من ملف العميل</span>';
  var adv = [String(c.bmrF || (+c.bf > 0 ? 'katch' : 'mifflin')).replace('katch', 'Katch-McArdle').replace('cunningham', 'Cunningham').replace('mifflin', 'Mifflin'), on ? 'مربوط بجدول التدريب' : 'أهداف موحدة للأيام', +c.bf > 0 ? 'دهون ' + c.bf + '%' : ''].filter(Boolean).join(' • ');
  return gsFoodsDl() + '<div class="gscols"><div>' + gsHero(c, T)
    + '<section class="gscard"><div class="gsrow"><h3>بيانات الحساب</h3>' + src + '</div><div class="row">' + fld('name', 'الاسم') + sel('sex', 'الجنس', ['ذكر', 'أنثى']) + fld('age', 'العمر', 'number') + '</div><div class="row">' + fld('weight', 'الوزن (كجم)', 'number', 'step="0.1"') + fld('height', 'الطول (سم)', 'number') + '</div>'
    + '<div class="row">' + sel('phase', 'الهدف (المرحلة)', AD.phases.map(function (p) { return p.n; })) + (on ? '' : sel('activity', 'معامل النشاط', D.settings.activity.map(function (a) { return a[0]; }))) + '</div>'
    + gsDet('adv', 'متقدم <small>' + esc(adv) + '</small>', '<div class="row">' + fld('bf', 'نسبة الدهون % (اختياري)', 'number', 'step="0.1"') + sel('bmrF', 'صيغة الحرق الأساسي (مع نسبة الدهون)', ['katch', 'cunningham', 'mifflin'], function (o) { return [o, o === 'katch' ? 'Katch-McArdle' : o === 'cunningham' ? 'Cunningham' : 'Mifflin-St Jeor']; }) + fld('sport', 'الرياضة') + '</div>' + athTrainSw(c) + athDaysStrip(c) + (on ? athTmBox(c) : ''))
    + '</section></div><div><section class="gscard"><div class="gsrow"><h3>توزيع الماكروز</h3>' + (T && T.days.length > 1 && on ? '<small>' + esc(d ? d.name : '') + '</small>' : '') + '</div>' + (d ? gsRing(d) : '<p class="small">أكمل الوزن لعرض الماكروز.</p>') + '</section></div></div>'
    + '<section class="gscard gsmac"><h3>تعديل الماكروز <small>بالجرام لكل كجم أو بالنسبة أو بالجرام</small></h3>' + athMacro2(c) + '</section>'
    + '<section class="gscard"><h3>الفحص والاستبعادات</h3>' + gsExcl(c)
    + '<label class="gschk"><input type="checkbox" data-gsrev="1"' + (g.rev ? ' checked' : '') + '> راجعت البيانات والهدف والاستبعادات</label></section>'
    + '<div class="gsfoot"><small>' + (gsReady(c) ? '✓ جاهز لتصميم الأسبوع' : !genBodyOk(c) ? 'أكمل الاسم والجنس والعمر والوزن والطول' : 'علّم «راجعت البيانات» للمتابعة') + '</small><button data-a="gsGo" data-v="2"' + (gsReady(c) ? '' : ' disabled') + '>تصميم الأسبوع ‹</button></div>';
}

// ---------- ② تصميم الأسبوع
function gsMealsCustom(c) {
  var by = {}; (AD.meals || []).forEach(function (m) { by[m.n] = m; });
  return (c.athMeals || []).some(function (m) { var d = by[m.n]; return m.on && (!d || JSON.stringify([m.rest, m.train]) !== JSON.stringify([d.rest, d.train])); });
}
function gsCards(k, cur0, L) { return '<div class="gsopts" role="radiogroup">' + L.map(function (x) { var on = x[0] === cur0; return '<button type="button" role="radio" aria-checked="' + on + '" class="gsopt' + (on ? ' on' : ' sec') + '" data-a="gsSet" data-v="' + k + '|' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div>'; }
function gsDesign(c, g) {
  var n = c.athMeals.filter(function (m) { return m.on; }).length, m = g.gsm || 'auto', v = g.gsv || 'var', cust = gsMealsCustom(c), fx = g.gsFix || [];
  var act = c.athMeals.filter(function (x) { return x.on; });
  return athGoalBar(c) + gsFoodsDl()
    + '<section class="gscard"><h3>طريقة البناء</h3>' + gsCards('gsm', m, [['auto', 'توليد سريع', 'أصناف وكميات تلقائية من قاعدة الأغذية'], ['pick', 'أصنافي المفضلة', 'حدّد أصنافاً يفضّلها العميل ونحسب الجرامات'], ['blank', 'من الصفر', 'وجبات فارغة تضيف أصنافها بنفسك']])
    + (m === 'pick' ? '<div class="gspick"><label for="gs-love">أصناف مفضّلة (اكتب واضغط Enter)</label><input id="gs-love" list="dl_gs" data-add="love">' + chips('love', c.love) + '<small>المحرك يقدّمها عند اختيار أصناف كل وجبة إن ناسبت دورها وأهدافها.</small></div>' : '')
    + '<div class="row"><div><label for="gs-amc">عدد الوجبات يومياً</label><select id="gs-amc" data-amc>' + [2, 3, 4, 5, 6, 7, 8].map(function (k) { return '<option ' + (k === n ? 'selected' : '') + '>' + k + '</option>'; }).join('') + '</select></div></div>'
    + gsDet('split', 'تقسيم الماكروز على الوجبات <small>اختياري • ' + (cust ? '<b class="gscus">مخصص</b>' : 'تلقائي') + '</small>', '<p class="small">من غير تعديل، النظام بيقسّم بالنسب الافتراضية لكل وجبة. عدّل هنا لو عايز تتحكم بنفسك.' + (cust ? ' <button type="button" class="link" data-a="gsMealAuto">↺ رجّع للتلقائي</button>' : '') + '</p>' + athMealsTbl(c))
    + '</section>'
    + (m === 'blank' ? '' : '<section class="gscard"><h3>تنويع الأسبوع</h3>' + gsCards('gsv', v, [['eco', 'اقتصادي', 'نفس وجبات اليوم الأول طوال الأسبوع'], ['work', 'عملي', 'الغداء بس يتغيّر يومياً'], ['var', 'متنوع', 'كل الوجبات تتغيّر'], ['cust', 'مخصص', 'حدّد الوجبات الثابتة']])
      + (v === 'cust' ? '<div class="gsfix">' + act.map(function (x) { return '<label class="chk"><input type="checkbox" data-gsfix="' + esc(x.n) + '"' + (fx.indexOf(x.n) >= 0 ? ' checked' : '') + '> ' + esc(x.n) + ' ثابتة</label>'; }).join('') + '</div>' : '')
      + '<p class="small">الوجبات الثابتة تتنسخ من اليوم الأول، وجراماتها تتضبط على أهداف كل يوم.</p></section>')
    + '<div class="gsfoot"><button class="sec" data-a="gsGo" data-v="1">› الاحتياج والفحص</button><button data-a="gsBuild">' + (gsHas(c) ? '↻ ولّد الأسبوع من جديد' : 'ولّد خطة الأسبوع') + '</button></div>';
}
function gsFixed(c, g) {
  var v = g.gsv || 'var', act = c.athMeals.filter(function (x) { return x.on; }).map(function (x) { return x.n; });
  if (v === 'eco') return act; if (v === 'work') return act.filter(function (n) { return !/غداء|غذاء/.test(n); }); if (v === 'cust') return (g.gsFix || []).filter(function (n) { return act.indexOf(n) >= 0; }); return [];
}
function gsVary(c, fixed) {      // ينسخ الوجبات الثابتة من اليوم الأول لباقي الأيام، ويضبط جراماتها على هدف وجبة اليوم الهدف (مثل Ath.copyDay لكن لوجبات محددة)
  var P = c.plan, S0 = P && P.days[0]; if (!S0 || !fixed.length) return 0; var n = 0;
  P.days.forEach(function (D0, di) { if (!di) return; var MT = Ath.mealTargets(c, AD, D0.t);
    D0.meals.forEach(function (m, mi) { if (fixed.indexOf(m.name) < 0) return; var src = S0.meals.filter(function (q) { return q.si === m.si; })[0]; if (!src) return;
      var x = JSON.parse(JSON.stringify(src)), mt = MT.filter(function (q) { return q.i === m.si; })[0]; x.target = mt ? mt.target : m.target; x.time = m.time || x.time;
      x.items = Ath.refit(AD, x.items.map(function (it) { return it.role === 'x' ? Object.assign({}, it, { fixed: true }) : it; }), x.target); D0.meals[mi] = x; n++; });
    Ath.dayStats(D0); });
  return n;
}

// ---------- ③ المراجعة والإرسال
function gsWeek(c) {
  var ck = genAthPlanCk(c), sel = Math.min(c.plan.days.length - 1, Math.max(0, +S.page || 0));
  return '<div class="gsweek" role="list" aria-label="مراجعة الأسبوع">' + c.plan.days.map(function (d, i) { var r = ck.days[i]; return '<button role="listitem" class="sec gswd st-' + r.st + (i === sel ? ' on' : '') + '" data-a="gsDay" data-v="' + i + '" title="' + esc(r.reasons[0] || E.ST_AR[r.st]) + '"><b>' + esc(d.name) + '</b><small class="num">' + Math.round(d.got.k) + '/' + Math.round(d.t.macroKcal || d.t.kcal) + '</small><i>' + { ok: '✓', warn: '⚠', block: '⛔' }[r.st] + '</i></button>'; }).join('') + '</div>';
}
function gsClient(c) {
  var p = c.plan, di = Math.min(p.days.length - 1, Math.max(0, +S.page || 0)), d = p.days[di];
  var hm = function (it) { return window.AthImport && AthImport.hmDef ? AthImport.hmDef(it.hm, it.n) : ''; };
  return '<div class="gsphone"><div class="gsph"><small>كده هيشوفها ' + esc(c.name || 'العميل') + ' في «زنها»</small><b>' + esc(d.name) + '</b><span class="num">' + Math.round(d.got.k) + ' سعرة • ب ' + Math.round(d.got.p) + ' • ك ' + Math.round(d.got.c) + ' • د ' + Math.round(d.got.f) + '</span></div>'
    + d.meals.filter(function (m) { return m.items && m.items.length; }).map(function (m) { var k = m.items.reduce(function (a, it) { return a + (+it.k || 0); }, 0);
      return '<div class="gspm"><div class="gsrow"><b>' + esc(m.name) + (m.time ? ' <small class="ltr">' + esc(m.time) + '</small>' : '') + '</b><small class="num">' + Math.round(k || (m.got && m.got.k) || 0) + ' سعرة</small></div>' + m.items.map(function (it) { var h = hm(it); return '<div class="gspi"><span>' + esc(it.label || it.n) + (h ? ' <small>' + esc(h) + '</small>' : '') + '</span><b class="num">' + Math.round(it.g) + ' جم</b></div>'; }).join('') + '</div>'; }).join('')
    + '<p class="small">المعاينة تقريبية لشكل الخطة. علامات «أكلت/بدّلت» والمتابعة بتظهر في تطبيق العميل نفسه.</p></div>';
}
function gsReview(c, g) {
  if (!gsHas(c)) return '<section class="gscard"><p>لسه مفيش خطة. ولّدها من «تصميم الأسبوع».</p><button data-a="gsGo" data-v="2">› تصميم الأسبوع</button></section>';
  var u = gsStack(c).length, ck = genAthPlanCk(c), cl = g.gsView === 'client', bad = ck.warn + ck.block;
  return '<div class="gsseg" role="tablist"><button role="tab" aria-selected="' + !cl + '" class="sec' + (cl ? '' : ' on') + '" data-a="gsView" data-v="ed">محرر الأخصائي</button><button role="tab" aria-selected="' + cl + '" class="sec' + (cl ? ' on' : '') + '" data-a="gsView" data-v="cl">كما يراها العميل</button></div>'
    + '<div class="gssticky">' + athGoalBar(c, true) + gsWeek(c) + '<div class="gstools"><button class="sec" data-a="gsUndo"' + (u ? '' : ' disabled') + '>↶ تراجع <em class="num">' + (u || '') + '</em></button><button class="sec" data-a="gsGo" data-v="2">› تعديل التصميم</button>'
    + '<small class="gsck st-' + ck.st + '">' + (bad ? '⚠ ' + bad + ' من ' + c.plan.days.length + ' أيام تحتاج مراجعة' : '✓ كل الأيام ضمن حدود الفحص') + '</small></div></div>'
    + (cl ? gsClient(c) : planEdit(c))
    + '<section class="gscard gssend"><h3>الإرسال</h3>' + (c.hx ? '<p><button data-a="hxSendPlan">' + IC('send') + ' أرسل الخطة إلى «زنها»</button>' + (bad ? ' <small>راجع الأيام المعلّمة قبل الإرسال.</small>' : '') + '</p>' : '<p><button class="sec" data-a="hxSendOrInvite">ادعُ العميل إلى «زنها» لإرسال الخطة</button></p>') + genOut(c) + '</section>';
}

var GS_MAP = { 1: 2, 2: 4, 3: 5 };      // خطوة الاستوديو ← رقم الخطوة القديمة (g.step) اللي بتستعمله أجزاء تانية (الأرشيف، استيراد «زنها»، «عدّل في المسار»)
function gsFromStep(c, st) { return st >= 5 ? 3 : st === 4 ? (gsHas(c) ? 3 : 2) : 1; }
function gsTab(c) {
  var g = genOf(c); if (g.gsLast !== g.step) { if (g.gs && g.gsLast !== undefined) g.gs = gsFromStep(c, g.step); g.gsLast = g.step; }
  if (!g.gs) g.gs = gsHas(c) && gsReady(c) ? 3 : gsReady(c) ? 2 : 1; if (g.gs > 1 && !gsReady(c)) g.gs = 1; if (g.gs > 2 && !gsHas(c)) g.gs = 2;
  var sent = c.hx && c.hx.planV ? '<div class="chkb st-ok gensent">📤 أُرسلت الخطة إلى «زنها» (v' + c.hx.planV + '). أي تعديل يتبعت إصداراً جديداً v' + (c.hx.planV + 1) + '.</div>' : '';
  return '<div class="gentab gs gs' + g.gs + '">' + sent + gsBar(c, g) + (g.gs === 1 ? gsNeed : g.gs === 2 ? gsDesign : gsReview)(c, g) + '</div>';
}
genTab = (function (f) { return function (c) { return gsOn(c) ? gsTab(c) : f.apply(this, arguments); }; })(genTab);
genFlowHead = (function (f) { return function (c) { var h = f.apply(this, arguments); if (!gsOn(c)) return h; var g = genOf(c), L = ['الاحتياج والفحص', 'تصميم الأسبوع', 'المراجعة والإرسال'][(g.gs || 1) - 1]; return h.replace(/ • [^•<]*<\/small>/, ' • ' + L + '</small>'); }; })(genFlowHead);
function gsSetStep(g, n) { g.gs = n; g.step = GS_MAP[n]; g.gsLast = g.step; }

Object.assign(A, {
  gsGo: function (v) { var c = cur(); if (!c) return; var g = genOf(c), n = +v; if (n > 1 && !gsReady(c)) { toast('أكمل البيانات وعلّم «راجعت البيانات» أولاً'); return; } if (n > 2 && !gsHas(c)) { toast('ولّد الخطة أولاً'); return; } gsSetStep(g, n); save(); genVT(main); scrollTo(0, 0); },
  gsRev: function (v, el) { var c = cur(); if (!c) return; var g = genOf(c); if (el.checked) { if (!genBodyOk(c)) { el.checked = false; toast('أكمل الاسم والجنس والعمر والوزن والطول أولاً'); return; } g.rev = Date.now(); } else delete g.rev; save(); main(); },
  gsSet: function (v) { var c = cur(); if (!c) return; var q = String(v).split('|'), g = genOf(c); g[q[0]] = q[1]; save(); main(); },
  gsFix: function (v, el) { var c = cur(); if (!c) return; var g = genOf(c), a = g.gsFix || (g.gsFix = []), i = a.indexOf(v); if (el.checked && i < 0) a.push(v); else if (!el.checked && i >= 0) a.splice(i, 1); save(); },
  gsMealAuto: function () { var c = cur(); if (!c) return; var by = {}; (AD.meals || []).forEach(function (m) { by[m.n] = m; }); c.athMeals.forEach(function (m) { var d = by[m.n]; if (d) { m.rest = d.rest.slice(); m.train = d.train.slice(); } }); save(); main(); toast('رجع التقسيم للقيم التلقائية'); },
  gsView: function (v) { var c = cur(); if (!c) return; genOf(c).gsView = v === 'cl' ? 'client' : 'ed'; save(); main(); },
  gsDay: function (v) { S.page = +v; S.athDay = +v; main(); },
  gsUndo: function () { var c = cur(); if (!c) return; var s = gsStack(c); if (!s.length) return; c.plan = JSON.parse(s.pop()); save(); main(); toast('اتراجعت عن آخر تعديل'); },
  gsBuild: function () {
    var c = cur(); if (!c) return; var g = genOf(c); if (!gsReady(c)) { toast('أكمل الاحتياج والفحص أولاً'); return; }
    if (gsHas(c) && !confirm('هيتبدّل الأسبوع الحالي بخطة جديدة. تقدر ترجع له بزر «تراجع». متابعة؟')) return;
    var b = c.plan ? JSON.stringify(c.plan) : null, m = g.gsm || 'auto';
    if (m === 'blank') { var p = Ath.planWeek(ec(c), AD); p.days.forEach(function (d) { d.meals.forEach(function (x) { x.items = []; x.edited = true; }); Ath.dayStats(d); }); p.blank = true; c.plan = p; }
    else { c.plan = Ath.planWeek(ec(c), AD); var n = gsVary(c, gsFixed(c, g)); if (n) c.plan.varied = g.gsv; }
    c.planSrc = ''; if (b) gsPush(c, b); S.tab = 'gen'; S.page = 0; S.athDay = 0; gsSetStep(g, 3); g.gsView = 'ed'; save(); genVT(main); scrollTo(0, 0);
    toast(m === 'blank' ? 'وجبات فارغة: أضف أصناف كل وجبة ثم «ضبط الجرامات»' : 'اتولّد الأسبوع' + ((g.gsv || 'var') === 'var' ? '' : ' بتنويع «' + { eco: 'اقتصادي', work: 'عملي', cust: 'مخصص' }[g.gsv] + '»'));
  }
});
