// ================= 2.86 (طلب المالك 2026-12-12): «استوديو الجرامات»؛ 2.87 (قرار المالك): صار المسار الوحيد لعملاء الجرامات وأُلغي المسار القديم من الواجهة
// (الخطوات القديمة تبقى في الكود كبديل داخلي فقط: localStorage zp_gs = '0' للاختبارات القديمة، ولا زر لها في الواجهة.)
// ثلاث خطوات بدل أربع لعملاء نظام الجرامات فقط: ① الاحتياج والفحص ← ② تصميم الأسبوع ← ③ المراجعة والإرسال.
// لا يتغير أي حساب ولا شكل بيانات: كل الأرقام من Ath (athlete.js)، والخطة تُحفظ في c.plan كما هي، والإرسال إلى «زنها» والتصدير بالأزرار الحالية.
// - البيانات تأتي من ملف العميل (أو استبيان «زنها») متعبّأة، والمتقدم (نسبة الدهون، الصيغة، ربط التدريب) مطوي بملخص.
// - تقسيم الماكروز على الوجبات اختياري: مطوي ويعمل بالقيم الافتراضية الحالية، ويظهر «مخصص» عند تعديله مع «رجّع للتلقائي».
// - طريقة البناء (توليد سريع / أصنافي المفضلة / من الصفر) والتنويع (اقتصادي / عملي / متنوع / مخصص) بنسخ وجبات اليوم الأول وضبط جراماتها على أهداف كل يوم (Ath.refit).
// - محرر اليوم بشريط أهداف ثابت، وتراجع لآخر 30 تعديلاً على الخطة، ومراجعة أسبوع بحدود الفحص الحالية (genAthCheck)، ومعاينة «كما يراها العميل».
var GS = { K: 'zp_gs', U: {}, R: {}, open: {}, old: {}, g3open: 0, MAX: 30, metric: 'k' };
function gsFlag() { try { return localStorage.getItem(GS.K) !== '0'; } catch (e) { return true; } }
function gsOn(c) { return !!c && c.kind === 'athlete' && gsFlag(); }
function gsT(c) { try { return Ath.targets(ec(c), AD); } catch (e) { return null; } }
function gsHas(c) { return !!(c.plan && c.plan.kind === 'athlete' && c.plan.days && c.plan.days.length); }
function gsRevSig(c) { var b = {}; ['sex', 'age', 'weight', 'height', 'bf', 'bmrF', 'activity', 'phase'].forEach(function (k) { b[k] = c[k]; }); return Ath.targetSignature(b) + '|' + Ath.safetySignature(c); }      // 2.89: «راجعت البيانات» مرتبطة ببيانات الجسم والهدف والسلامة وقت المراجعة (تقسيم الوجبات وجدول التمرين في «تصميم الأسبوع» لا يلغيها؛ تغيّرها يظهر «تحتاج تحديث» في المراجعة)
function gsRevOk(c) { var g = genOf(c); return !!g.rev && (!g.revSig || g.revSig === gsRevSig(c)); }
function gsReady(c) { return genBodyOk(c) && gsRevOk(c); }
// 3.02 (طلب المالك 2026-12-14: «طبق الاستوديو الجديد كأساسي بنفس طريقة نظام الحصص»): بعد «الاحتياج والفحص» الزر الأساسي يفتح استوديو الجرامات الجديد،
// و«الخطوات السابقة» رابط ثانوي. العملاء الذين خطتهم من الخطوات السابقة يبقون على مسارهم. localStorage zp_g301 = '0' يرجّع الشكل السابق (للاختبارات القديمة).
function g3First(c) { try { if (localStorage.getItem('zp_g301') === '0') return false; } catch (e) {} return !GS.old[c.code] && (!gsHas(c) || !!c.plan.g3); }
A.g303Old = function () { var c = cur(); if (!c) return; GS.old[c.code] = 1; main(); toast('الخطوات السابقة: ابدأ بـ«الاحتياج والفحص»'); };
function gsDay(T) { var n = T ? T.days.length : 1; return Math.min(n - 1, Math.max(0, +S.athDay || 0)); }
function gsDet(id, sum, body) { return '<details class="gsdet" data-gsd="' + id + '"' + (GS.open[id] ? ' open' : '') + '><summary>' + sum + '</summary><div class="gsdb">' + body + '</div></details>'; }

// ---------- التراجع: نسخة من الخطة قبل كل تعديل يغيّرها
function gsStack(c) { return GS.U[c.code] || (GS.U[c.code] = []); }
function gsRStack(c) { return GS.R[c.code] || (GS.R[c.code] = []); }      // 2.89: إعادة (Redo) — تُمسح عند أي تعديل جديد
function gsPush(c, snap) { var s = gsStack(c); if (s.length && s[s.length - 1] === snap) return; s.push(snap); if (s.length > GS.MAX) s.shift(); GS.R[c.code] = []; }
function gsTx(c, fn) { if (!c) return; var b = c.plan ? JSON.stringify(c.plan) : null, r = fn(); if (b && c.plan && JSON.stringify(c.plan) !== b) gsPush(c, b); return r; }      // عملية واحدة قابلة للتراجع مهما غيّرت (موازنة أسبوع، نسخ لعدة أيام…)
function gsWrap(fn) { return function () { var c = cur(); if (!gsOn(c) || !c.plan) return fn.apply(this, arguments); var b = JSON.stringify(c.plan), r = fn.apply(this, arguments); var c2 = cur(); if (c2 === c && c.plan && JSON.stringify(c.plan) !== b) gsPush(c, b); return r; }; }
Object.keys(A).forEach(function (k) { if (/^ath(?!Day$|Unit$|Carb$|Kcal$|MacReset$)/.test(k) && typeof A[k] === 'function') A[k] = gsWrap(A[k]); });
document.addEventListener('change', function (e) {      // تعديل الجرامات أو اختيار بديل من القائمة يتم بمستمع «change» عام: نسخة قبله، وتُحفظ إن تغيّرت الخطة
  var t = e.target, c = cur(); if (!t.dataset || !(t.dataset.ag || t.dataset.asw) || !gsOn(c) || !c.plan) return;
  var b = JSON.stringify(c.plan); setTimeout(function () { if (cur() === c && c.plan && JSON.stringify(c.plan) !== b) { gsPush(c, b); var u = document.querySelector('[data-a="gsUndo"]'); if (u) { u.disabled = false; u.querySelector('em').textContent = gsStack(c).length; } var rd = document.querySelector('[data-a="gsRedo"]'); if (rd) rd.disabled = true; } }, 0);
}, true);
document.addEventListener('change', function (e) { var t = e.target; if (!t.dataset) return; if (t.dataset.gsrev) A.gsRev(null, t); else if (t.dataset.gsfix) A.gsFix(t.dataset.gsfix, t); else if (t.dataset.gslib && t.value) A.gsLibUse(t.dataset.gslib, t); });      // مربعات الاختيار: مستمع «change» لأن مستمع النقر العام يمنع تغيّر العلامة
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
    + '<div class="gsh2">' + cell('الحرق الأساسي', Math.round(T.bmr)) + cell('سعرات الثبات', Math.round(d.tdee)) + cell('التعديل', (adj > 0 ? '+' : '') + adj) + cell('المعادلة', esc(String(T.method || '').replace(/-St Jeor|-McArdle/, ''))) + '</div>' + gsFall(T, d) + '</div>';
}
function gsFall(T, d) {      // 2.89 (م2): شلال الطاقة لليوم المختار — كل رقم من Ath.targets نفسه، بلا حساب جديد
  var b = Math.round(T.bmr), tr = Math.round(d.trainKcal || 0), td = Math.round(d.tdee), act = td - b - tr, fin = Math.round(d.kcal), adj = fin - td, mx = Math.max(td, fin, b) || 1, w = function (x) { return (Math.abs(x) / mx * 100).toFixed(1) + '%'; };
  var seg = [['الحرق الأساسي', b, 'b'], ['النشاط اليومي', act, 'a']].concat(tr ? [['التمرين', tr, 't']] : []);
  var row = function (lb, v, cls, off, wd) { return '<div class="gsfr"><span>' + lb + '</span><i><em class="' + cls + '" style="inset-inline-start:' + off + ';width:' + wd + '"></em></i><b class="num">' + v + '</b></div>'; }, acc = 0, rows = '';
  seg.forEach(function (x) { rows += row(x[0], (acc ? '+' : '') + x[1], 'gf' + x[2], w(acc), w(x[1])); acc += x[1]; });
  rows += row('سعرات الثبات', td, 'gft', '0%', w(td)) + row(adj < 0 ? 'عجز الهدف' : 'زيادة الهدف', (adj > 0 ? '+' : '') + adj, adj < 0 ? 'gfm' : 'gfp', w(Math.min(td, fin)), w(adj)) + row('الهدف النهائي', fin, 'gff', '0%', w(fin));
  return '<details class="gsfall" data-gsd="fall"' + (GS.open.fall ? ' open' : '') + '><summary>من أين جاء الرقم؟ <small>' + esc(d.name) + '</small></summary><div class="gsfw" role="img" aria-label="الحرق الأساسي ' + b + ' + النشاط ' + act + (tr ? ' + التمرين ' + tr : '') + ' = الثبات ' + td + '، ثم ' + (adj > 0 ? '+' : '') + adj + ' للهدف = ' + fin + ' سعرة">' + rows + '</div>'
    + (Math.abs(Math.round(d.diff || 0)) >= 1 ? '<small class="gsfn">سعرات الماكروز بعد التقريب ' + Math.round(d.macroKcal) + ' (فرق ' + Math.round(d.diff) + ')</small>' : '') + '</details>';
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
    + '</section></div><div>' + gsMacCard(c, T, d, on) + '</div></div>'
    + '<section class="gscard"><h3>الفحص والاستبعادات</h3>' + gsExcl(c)
    + (g.rev && !gsRevOk(c) ? '<div class="warn gsrevx" role="alert">↻ اتغيّرت بيانات الحساب أو الاستبعادات بعد آخر مراجعة — راجعها وعلّم من جديد.</div>' : '')
    + '<label class="gschk"><input type="checkbox" data-gsrev="1"' + (gsRevOk(c) ? ' checked' : '') + '> راجعت البيانات والهدف والاستبعادات</label></section>'
    + (g3First(c)      // 3.02: الاستوديو الجديد هو الزر الأساسي، والخطوات السابقة رابط ثانوي (نفس طريقة 2.97 في نظام الحصص)
      ? '<div class="gsfoot g302"><small>' + (gsReady(c) ? '✓ جاهز: الاستوديو يبدأ ببيانات العميل والمرحلة' : !genBodyOk(c) ? 'أكمل الاسم والجنس والعمر والوزن والطول' : 'علّم «راجعت البيانات» للمتابعة') + '</small><button data-a="gsPaper3"' + (gsReady(c) ? '' : ' disabled') + '>التالي: استوديو الجرامات ‹</button></div>'
        + '<p class="small g302old"><button class="link" data-a="gsGo" data-v="2"' + (gsReady(c) ? '' : ' disabled') + '>أو استخدم الخطوات السابقة</button></p>'
      : '<div class="gsfoot"><small>' + (gsReady(c) ? '✓ جاهز لتصميم الأسبوع' : !genBodyOk(c) ? 'أكمل الاسم والجنس والعمر والوزن والطول' : 'علّم «راجعت البيانات» للمتابعة') + '</small><button data-a="gsGo" data-v="2"' + (gsReady(c) ? '' : ' disabled') + '>تصميم الأسبوع ‹</button></div>');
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
  return gsTgt(c) + '<h2 class="gsh2t">صمّم أسبوع العميل</h2>' + gsFoodsDl()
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
  if (v === 'eco') return act; if (v === 'work') { var lt = c.athMeals.filter(function (x) { return x.on && (x.type || Ath.mealType(x.n)) === 'L'; }).map(function (x) { return x.n; }); return act.filter(function (n) { return lt.length ? lt.indexOf(n) < 0 : !/غداء|غذاء/.test(n); }); }
  if (v === 'cust') return (g.gsFix || []).filter(function (n) { return act.indexOf(n) >= 0; }); return [];
}
function gsVary(c, fixed) {      // ينسخ الوجبات الثابتة من اليوم الأول لباقي الأيام، ويضبط جراماتها على هدف وجبة اليوم الهدف (مثل Ath.copyDay لكن لوجبات محددة)
  var P = c.plan, S0 = P && P.days[0]; if (!S0 || !fixed.length) return 0; var n = 0;
  P.days.forEach(function (D0, di) { if (!di) return; var MT = Ath.mealTargets(c, AD, D0.t);
    D0.meals.forEach(function (m, mi) { if (fixed.indexOf(m.name) < 0) return; var src = S0.meals.filter(function (q) { return q.si === m.si; })[0]; if (!src) return;
      var x = JSON.parse(JSON.stringify(src)), mt = MT.filter(function (q) { return q.i === m.si; })[0]; x.target = mt ? mt.target : m.target; x.time = m.time || x.time;
      x.items = x.items.length ? Ath.rebalanceItems(AD, x.items, x.target, { type: x.type, real: Ath.realOn(c) }).items : x.items; D0.meals[mi] = x; n++; });      // 2.89: الأصناف اليدوية تُضبط والمثبّت يبقى
    Ath.dayStats(D0); });
  return n;
}

// ---------- 2.89 (م4) مكتبة وجباتي: وجبة محفوظة = مكونات بمعرّف الصنف وكميته ودوره وتثبيته (لا أرقام ماكروز محفوظة؛ تُحسب من قاعدة الأغذية وقت الاستعمال)
function gsLib() { S.settings = S.settings || {}; if (!Array.isArray(S.settings.athLib)) S.settings.athLib = []; return S.settings.athLib; }
function gsMealTools(c, di, mi) {      // أزرار الوجبة في المحرر (الاستوديو فقط): تثبيت، حفظ في المكتبة، استعمال وجبة محفوظة
  var m = c.plan.days[di].meals[mi], L = gsLib(), v = di + ',' + mi;
  return ' <button class="sec sm' + (m.lock ? ' on' : '') + '" data-a="gsLockMeal" data-v="' + v + '" aria-pressed="' + !!m.lock + '" title="الوجبة المثبّتة لا تتغير في «وازن اليوم» وإعادة الموازنة">' + (m.lock ? '🔒 مثبّتة' : 'ثبّت الوجبة') + '</button>'
    + (m.items.length ? ' <button class="sec sm" data-a="gsLibSave" data-v="' + v + '">☆ احفظ في وجباتي</button>' : '')
    + (L.length ? ' <select class="gslibsel" data-gslib="' + v + '" aria-label="استعمل وجبة من «وجباتي»"><option value="">من وجباتي…</option>' + L.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + ' (' + x.ingredients.length + ' صنف)</option>'; }).join('') + '</select>' : '');
}

// ---------- ③ المراجعة والإرسال — 2.89: فحص موحّد (Ath.validatePlan) بالأهداف الحالية، شارت أسبوعي تفاعلي، تعارضات بأزرار إصلاح، وإرسال ممنوع حتى يجتاز الفحص
var GS_MET = [['k', 'سعرات', ''], ['p', 'بروتين', ' جم'], ['c', 'كارب', ' جم'], ['f', 'دهون', ' جم']];
function gsTv(t, k) { return k === 'k' ? (t.macroKcal || t.kcal) : t[k]; }
function gsWeek(c, V) {      // شريط الأيام = الشارت الأسبوعي: عمود المحقق مقابل خط المستهدف لكل يوم (الهدف يختلف بين الأيام)، والضغط يغيّر اليوم في المحرر والمعاينة والشريط معاً
  V = V || athVal(c); var sel = Math.min(c.plan.days.length - 1, Math.max(0, +S.page || 0)), mk = GS.metric || 'k', ML = GS_MET.filter(function (x) { return x[0] === mk; })[0];
  var mx = 1; V.days.forEach(function (r) { mx = Math.max(mx, r.got[mk] || 0, gsTv(r.t, mk) || 0); }); mx *= 1.04;      // المحور يبدأ من 60% من الأعلى ليظهر الفرق بين الأيام وخط الهدف
  return '<div class="gschart"><div class="gsmet" role="radiogroup" aria-label="مقياس الشارت">' + GS_MET.map(function (x) { var on = x[0] === mk; return '<button type="button" role="radio" aria-checked="' + on + '" class="sec' + (on ? ' on' : '') + '" data-a="gsMet" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'
    + '<div class="gsweek" role="list" aria-label="الأسبوع: ' + ML[1] + ' المحقق مقابل المستهدف لكل يوم">' + c.plan.days.map(function (d, i) {
      var r = V.days[i], got = r.got[mk] || 0, tg = gsTv(r.t, mk) || 0, sc = function (v) { return Math.max(3, Math.min(100, Math.round((v - mx * 0.6) / (mx * 0.4) * 100))); }, h = sc(got), th = Math.min(96, sc(tg)), dv = Math.round(got - tg), st = r.st, ic = { ok: '✓', warn: '⚠', block: '⛔' }[st];
      var lab = d.name + ': ' + ML[1] + ' ' + Math.round(got) + ' من ' + Math.round(tg) + ML[2] + ' (' + (dv > 0 ? '+' : '') + dv + ') — ' + (st === 'ok' ? 'ضمن الحدود' : (r.reasons[0] || E.ST_AR[st]));
      return '<button role="listitem" class="sec gswd st-' + st + (i === sel ? ' on' : '') + '" data-a="gsDay" data-v="' + i + '" aria-pressed="' + (i === sel) + '" aria-label="' + esc(lab) + '" title="' + esc(lab) + '"><span class="gsbv" aria-hidden="true"><i style="height:' + h + '%"></i><em style="bottom:' + th + '%"></em></span><b>' + esc(d.name) + '</b><small class="num">' + Math.round(got) + '/' + Math.round(tg) + '</small><i class="gsic">' + ic + '</i>' + (r.t.train ? '<small class="gstr">تدريب</small>' : '') + '</button>';
    }).join('') + '</div></div>';
}
function gsIssues(c, V) {      // ملخص الفحص: ما يمنع الاعتماد مع إجراء مباشر لكل نوع
  if (!V.blocking.length && !V.warnings.length) return '<div class="gsval ok" role="status"><b>✓ الخطة جاهزة للاعتماد والإرسال</b><small>' + V.summary.items + ' صنف • كل الأيام ضمن حدود الفحص بالأهداف الحالية</small></div>';
  var h = '', by = function (code) { return V.blocking.filter(function (b) { return b.code === code; }); };
  var st = V.staleInfo && V.staleInfo.stale ? V.staleInfo.cmp : null;
  if (st) h += '<div class="gsvi gsstale"><b>↻ الخطة تحتاج تحديث</b><p class="small">بيانات العميل أو أهدافه أو توزيع الوجبات اتغيّرت بعد التوليد. الأرقام القديمة والحالية:</p><div class="tw"><table class="st gsdiff"><tr><th>اليوم</th><th>السعرات</th><th>بروتين</th><th>كارب</th><th>دهون</th></tr>'
    + st.days.filter(function (x) { return x.changed || x.meals; }).map(function (x) { var cell = function (k) { var a = x.old[k], b = x.cur[k]; return '<td class="num">' + (a === b ? b : '<s>' + a + '</s> ← <b>' + b + '</b>') + '</td>'; }; return '<tr><td>' + esc(x.name) + (x.meals && !x.changed ? ' <small>(توزيع الوجبات)</small>' : '') + '</td>' + cell('k') + cell('p') + cell('c') + cell('f') + '</tr>'; }).join('') + '</table></div>'
    + '<p class="gsact"><button data-a="gsRebal">⚖ أعد موازنة الخطة الحالية</button><button class="sec" data-a="gsBuild">↻ أعد توليد الأسبوع</button><button class="sec" data-a="gsGo" data-v="1">› ارجع للتعديل</button></p><small>الخطة القديمة لا تُستبدل تلقائياً؛ وأي إجراء قابل للتراجع.</small></div>';
  if (by('REVIEW').length) h += '<div class="gsvi"><b>⛔ ' + esc(by('REVIEW')[0].msg) + '</b> <button class="sec sm" data-a="gsGo" data-v="1">› الاحتياج والفحص</button></div>';
  if (V.conflicts.length) h += '<div class="gsvi"><b>⛔ ' + V.conflicts.length + ' صنف غير مسموح لهذا العميل</b><ul class="gscf">' + V.conflicts.map(function (x) { return '<li><span><b>' + esc(x.item) + '</b> <small>' + esc(x.day) + ' • ' + esc(mealNm(c.plan, { si: c.plan.days[x.d].meals[x.m].si, name: x.meal })) + ' — ' + esc(x.reasons.join('، ')) + '</small></span><button class="sec sm" data-a="gsFixIt" data-v="' + x.d + ',' + x.m + ',' + x.i + '">استبدل</button></li>'; }).join('') + '</ul></div>';
  var em = by('EMPTY_MEAL'); if (em.length) h += '<div class="gsvi"><b>⛔ ' + em.length + ' وجبة فارغة</b><ul class="gscf">' + em.slice(0, 8).map(function (x) { return '<li><span>' + esc(x.day) + ' • ' + esc(x.meal) + '</span><button class="sec sm" data-a="gsDay" data-v="' + x.d + '">افتح اليوم</button></li>'; }).join('') + (em.length > 8 ? '<li><small>و' + (em.length - 8) + ' أخرى</small></li>' : '') + '</ul></div>';
  var bad = by('BAD_NUM').concat(by('BAD_ITEM')); if (bad.length) h += '<div class="gsvi"><b>⛔ ' + bad.length + ' صنف بقيمة غير صالحة</b><ul class="gscf">' + bad.slice(0, 6).map(function (x) { return '<li><span>' + esc(x.item || '') + ' <small>' + esc(x.day) + ' • ' + esc(x.meal) + ' — ' + esc(x.msg) + '</small></span><button class="sec sm" data-a="gsDay" data-v="' + x.d + '">افتح اليوم</button></li>'; }).join('') + '</ul></div>';
  var off = by('OFF_TARGET'); if (off.length && !st) h += '<div class="gsvi"><b>⛔ ' + off.length + ' يوم بعيد عن الأهداف</b><ul class="gscf">' + off.map(function (x) { return '<li><span>' + esc(x.day) + ' <small>' + esc(x.msg) + '</small></span><button class="sec sm" data-a="gsDay" data-v="' + x.d + '">افتح اليوم</button></li>'; }).join('') + '</ul></div>';
  var w = V.warnings.filter(function (x) { return x.code === 'CAUTION'; }); if (w.length) h += '<div class="gsvi warn"><b>⚠ ' + w.length + ' صنف «بحذر»</b><small> ' + esc(w.slice(0, 3).map(function (x) { return x.item + ' (' + x.msg + ')'; }).join('، ')) + '</small></div>';
  var nw = V.warnings.filter(function (x) { return x.code === 'NEAR_TARGET'; }); if (nw.length && !V.blocking.length) h += '<div class="gsvi warn"><b>⚠ ' + nw.length + ' يوم قريب من حدود الفحص</b></div>';
  return '<div class="gsval' + (V.blocking.length ? ' bad' : ' warn') + '" role="region" aria-label="نتيجة فحص الخطة">' + (V.blocking.length ? '<b class="gsvh">لا تُعتمد الخطة ولا تُرسل قبل إصلاح ما يلي</b>' : '') + h + '</div>';
}
function gsSim(c) { var k = c.code + ':' + (c.plan.generated || ''); if (!GS.sim || GS.sim.k !== k) GS.sim = { k: k, ate: {}, water: {}, sig: {} }; return GS.sim; }      // تجربة العميل: ذاكرة مؤقتة فقط — لا c.hx ولا حفظ ولا شبكة
function gsShop(c) {      // قائمة مشتريات الأسبوع بمعرّف الصنف وحالته (النيء منفصل عن المطبوخ، بلا تحويل وزن)
  var by = {}, L = []; c.plan.days.forEach(function (d) { d.meals.forEach(function (m) { m.items.forEach(function (it) { var st = (window.AthImport && AthImport.stClean ? AthImport.stClean(it.st) : it.st) || '', k = it.id + '|' + st; if (!by[k]) { by[k] = { n: it.label || it.n, st: st, g: 0, days: 0 }; L.push(by[k]); } by[k].g += +it.g || 0; }); }); });
  return L.sort(function (a, b) { return b.g - a.g; });
}
function gsClient(c) {      // 2.89: معاينة تفاعلية تحاكي «زنها» من hxSnapG نفسه (الشكل اللي هيوصل العميل)، والتجربة معزولة تماماً
  var p = c.plan, di = Math.min(p.days.length - 1, Math.max(0, +S.page || 0)), sn; try { sn = hxSnapG(c); } catch (e) { return '<div class="warn">تعذّر تجهيز المعاينة: ' + esc(e.message) + '</div>'; }
  var sd = sn.days[di], sim = gsSim(c), tab = GS.ptab || 'day', eatK = 0, mac = { p: 0, c: 0, f: 0 };
  sd.slots.forEach(function (s, si) { var key = di + ':' + si; if (sim.ate[key] && sim.sig[key] === JSON.stringify(s.lines.map(function (l) { return l[2]; }))) { eatK += s.kcal; var it = p.days[di].meals[si] ? Ath.sum(p.days[di].meals[si].items) : null; if (it) { mac.p += it.p; mac.c += it.c; mac.f += it.f; } } else if (sim.ate[key]) delete sim.ate[key]; });      // تعديل وجبة بعد تسجيلها تجريبياً يلغي التسجيل القديم
  var pct = sd.kcal ? Math.min(100, eatK / sd.kcal * 100) : 0, wt = sim.water[di] || 0, cups = Math.ceil((sd.water || 0) * 4);
  var bar = function (lb, v, t, col) { return '<div class="gspb"><span>' + lb + '<b class="num">' + Math.round(v) + '/' + Math.round(t) + ' جم</b></span><i><em style="width:' + (t ? Math.min(100, v / t * 100) : 0) + '%;background:' + col + '"></em></i></div>'; };
  var head = '<div class="gsph"><small>معاينة «زنها» كما ستصل ' + esc(c.name || 'العميل') + ' — <em>تجربة فقط، لا تُرسل شيئاً</em></small><b>' + esc(sn.dayNames[di]) + '</b><span class="num">' + sd.kcal + ' سعرة • ب ' + sd.p + ' • ك ' + sd.c + ' • د ' + sd.f + ' جم</span><div class="gsdays" role="tablist">' + sn.dayNames.map(function (n, i) { return '<button role="tab" aria-selected="' + (i === di) + '" class="sec' + (i === di ? ' on' : '') + '" data-a="gsDay" data-v="' + i + '">' + esc(n) + '</button>'; }).join('') + '</div>'
    + '<div class="gspt" role="tablist">' + [['day', 'اليوم'], ['week', 'الأسبوع'], ['shop', 'المشتريات']].map(function (x) { return '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="sec' + (tab === x[0] ? ' on' : '') + '" data-a="gsPTab" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  var body = '';
  if (tab === 'day') body = '<div class="gspring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--gsTrack,#e6eef0)" stroke-width="10"/><circle cx="60" cy="60" r="50" fill="none" stroke="#7C5CC4" stroke-width="10" pathLength="100" stroke-dasharray="' + pct.toFixed(1) + ' 100" transform="rotate(-90 60 60)" stroke-linecap="round"/></svg><span><b class="num">' + Math.round(eatK) + '</b><small>من ' + sd.kcal + ' سعرة (تجربة)</small></span></div>'
    + '<div class="gsmb">' + bar('بروتين', mac.p, sd.p, '#4F86E8') + bar('كارب', mac.c, sd.c, '#E9A23B') + bar('دهون', mac.f, sd.f, '#E0705A') + '</div>'
    + '<div class="gswat"><span>💧 الماء <b class="num">' + wt + '/' + cups + '</b> كوب <small>(' + sd.water + ' لتر)</small></span><button class="sec sm" data-a="gsSimW" data-v="-1" aria-label="أنقص كوباً">−</button><button class="sec sm" data-a="gsSimW" data-v="1" aria-label="زد كوباً">＋</button></div>'
    + sd.slots.map(function (s, si) { var key = di + ':' + si, ate = !!sim.ate[key]; if (!s.lines.length) return ''; return '<div class="gspm' + (ate ? ' ate' : '') + '"><div class="gsrow"><b>' + esc(s.name) + (s.time ? ' <small class="ltr">' + esc(s.time) + '</small>' : '') + '</b><small class="num">' + s.kcal + ' سعرة</small></div><small class="gsmm">' + esc(s.meal) + '</small>'
      + s.lines.map(function (l) { return '<div class="gspi"><span>' + esc(l[2]) + '</span>' + (l[3] && l[3].length ? '<details class="gsalt"><summary>بدائل (' + l[3].length + ')</summary>' + l[3].map(function (a) { return '<small>' + esc(a[1]) + '</small>'; }).join('') + '</details>' : '') + '</div>'; }).join('')
      + '<button class="sec sm gsate" data-a="gsSimEat" data-v="' + si + '" aria-pressed="' + ate + '">' + (ate ? '✓ أكلتها (تجربة) — تراجع' : 'سجّل «أكلتها» (تجربة)') + '</button></div>'; }).join('');
  else if (tab === 'week') body = '<div class="gspwk">' + sn.days.map(function (d, i) { var n = 0; d.slots.forEach(function (s, si) { if (sim.ate[i + ':' + si]) n += s.kcal; }); return '<button class="sec gspwd' + (i === di ? ' on' : '') + '" data-a="gsDay" data-v="' + i + '"><b>' + esc(sn.dayNames[i]) + '</b><small class="num">' + d.kcal + ' سعرة • ' + esc(d.type) + '</small><i><em style="width:' + (d.kcal ? Math.min(100, n / d.kcal * 100) : 0) + '%"></em></i></button>'; }).join('') + '</div><p class="small">الأعمدة = ما سُجّل تجريبياً من خطة كل يوم.</p>';
  else body = '<ul class="gsshop">' + gsShop(c).map(function (x) { return '<li><span>' + esc(x.n) + (x.st ? ' <small>(' + esc(x.st) + ')</small>' : '') + '</span><b class="num">' + Math.round(x.g) + ' جم</b></li>'; }).join('') + '</ul><p class="small">مجموع الأسبوع بالوزن المكتوب في الخطة لكل صنف وحالته (نيء/مطبوخ كما هو مسجّل)، بلا تحويل لوزن الشراء.</p>';
  return '<div class="gsphone">' + head + body + '<p class="gsfootp"><button class="sec sm" data-a="gsSimReset">↺ إعادة ضبط تجربة العميل</button><small>المعاينة مبنية من نفس بيانات الإرسال. التسجيل والماء هنا تجربة في الذاكرة فقط.</small></p></div>';
}
function gsReview(c, g) {      // 2.90: محرر البطاقات (gsEd) + نوافذ (gsDialog)؛ «تجربة العميل» كما هي
  if (!gsHas(c)) return '<section class="gscard"><p>لسه مفيش خطة. ولّدها من «تصميم الأسبوع».</p><button data-a="gsGo" data-v="2">› تصميم الأسبوع</button></section>';
  var V = athVal(c), cl = g.gsView === 'client';
  return '<div class="gsseg" role="tablist"><button role="tab" aria-selected="' + !cl + '" class="sec' + (cl ? '' : ' on') + '" data-a="gsView" data-v="ed">محرر الأخصائي</button><button role="tab" aria-selected="' + cl + '" class="sec' + (cl ? ' on' : '') + '" data-a="gsView" data-v="cl">تجربة العميل</button></div>'
    + (cl ? '<div class="gsedh"><h2>تجربة ' + esc(c.name || 'العميل') + '</h2><button class="sec" data-a="gsView" data-v="ed">→ رجوع للمحرر</button></div>' + gsClient(c) : gsEd(c, V));
}

var GS_MAP = { 1: 2, 2: 4, 3: 5 };      // خطوة الاستوديو ← رقم الخطوة القديمة (g.step) اللي بتستعمله أجزاء تانية (الأرشيف، استيراد «زنها»، «عدّل في المسار»)
function gsFromStep(c, st) { return st >= 5 ? 3 : st === 4 ? (gsHas(c) ? 3 : 2) : 1; }
function gsTab(c) {
  if(typeof g3Restore==="function")g3Restore(c);
  var g = genOf(c); if (g.rev && !g.revSig) g.revSig = gsRevSig(c); if (c.plan && Ath.cleanPlan(c.plan)) save();      // 2.89: مراجعة قديمة بلا توقيع تُختم بالحالي، والخطط المتداخلة القديمة تُنظَّف مرة
  if (g.gsLast !== g.step) { if (g.gs && g.gsLast !== undefined) g.gs = gsFromStep(c, g.step); g.gsLast = g.step; }
  if (!g.gs) g.gs = gsHas(c) && gsReady(c) ? 3 : gsReady(c) ? 2 : 1; if (g.gs === 2 && !gsReady(c)) g.gs = 1; if (g.gs === 3 && !(genBodyOk(c) && g.rev)) g.gs = 1; if (g.gs > 2 && !gsHas(c)) g.gs = 2;      // 2.89: المراجعة القديمة لا تطرد من «المراجعة»؛ تظهر هناك «تحتاج تحديث» ويُمنع الإرسال
  var sent = c.hx && c.hx.planV ? '<div class="chkb st-ok gensent">📤 أُرسلت الخطة إلى «زنها» (v' + c.hx.planV + '). أي تعديل يتبعت إصداراً جديداً v' + (c.hx.planV + 1) + '.</div>' : '';
  if (g3First(c) && g.gs === 1 && genBodyOk(c)) {      // 3.03 (طلب المالك 2026-12-14): الاستوديو الجديد يحل محل صفحة «الاحتياج والفحص» ويفتح ملء الشاشة تلقائيًا
    if (!GS.g3open) setTimeout(function () { if (!GS.g3open && cur() === c && document.querySelector('.g303')) A.gsPaper3(); }, 0);
    return '<div class="gentab gs gs1">' + sent + '<section class="gscard g303"><h3>استوديو الجرامات</h3><p>الاحتياج والتصميم والورقة والمراجعة في شاشة واحدة، ببيانات ' + esc(c.name || 'العميل') + ' من ملفه.</p>'
      + '<p class="genfoot"><button data-a="gsPaper3">افتح استوديو الجرامات ‹</button></p><p class="small"><button class="link" data-a="g303Old">أو استخدم الخطوات السابقة</button></p></section></div>';
  }
  return '<div class="gentab gs gs' + g.gs + '">' + sent + (g3First(c) && g.gs === 1 ? '' : '<div class="gsfoot"><strong>الورقة الذكية · الجرامات</strong><button class="btn" data-a="gsPaper3">' + (g3First(c) && c.plan && c.plan.g3 ? 'فتح في استوديو الجرامات' : 'فتح الاستوديو الجديد') + '</button></div>') + gsBar(c, g) + (g.gs === 1 ? gsNeed : g.gs === 2 ? gsDesign : gsReview)(c, g) + '</div>';
}
genTab = (function (f) { return function (c) { return gsOn(c) ? gsTab(c) : f.apply(this, arguments); }; })(genTab);
genFlowHead = (function (f) { return function (c) { var h = f.apply(this, arguments); if (!gsOn(c)) return h; var g = genOf(c), L = ['الاحتياج والفحص', 'تصميم الأسبوع', 'المراجعة والإرسال'][(g.gs || 1) - 1]; return h.replace(/ • [^•<]*<\/small>/, ' • ' + L + '</small>'); }; })(genFlowHead);
function gsSetStep(g, n) { g.gs = n; g.step = GS_MAP[n]; g.gsLast = g.step; }

Object.assign(A, {
  gsGo: function (v) { var c = cur(); if (!c) return; var g = genOf(c), n = +v; if ((n === 2 && !gsReady(c)) || (n === 3 && !(genBodyOk(c) && g.rev))) { toast('أكمل البيانات وعلّم «راجعت البيانات» أولاً'); return; } if (n > 2 && !gsHas(c)) { toast('ولّد الخطة أولاً'); return; } gsSetStep(g, n); save(); genVT(main); scrollTo(0, 0); },
  gsRev: function (v, el) { var c = cur(); if (!c) return; var g = genOf(c); if (el.checked) { if (!genBodyOk(c)) { el.checked = false; toast('أكمل الاسم والجنس والعمر والوزن والطول أولاً'); return; } g.rev = Date.now(); g.revSig = gsRevSig(c); } else { delete g.rev; delete g.revSig; } save(); main(); },
  gsSet: function (v) { var c = cur(); if (!c) return; var q = String(v).split('|'), g = genOf(c); g[q[0]] = q[1]; save(); main(); },
  gsFix: function (v, el) { var c = cur(); if (!c) return; var g = genOf(c), a = g.gsFix || (g.gsFix = []), i = a.indexOf(v); if (el.checked && i < 0) a.push(v); else if (!el.checked && i >= 0) a.splice(i, 1); save(); },
  gsMealAuto: function () { var c = cur(); if (!c) return; var by = {}; (AD.meals || []).forEach(function (m) { by[m.n] = m; }); c.athMeals.forEach(function (m) { var d = by[m.n]; if (d) { m.rest = d.rest.slice(); m.train = d.train.slice(); } }); save(); main(); toast('رجع التقسيم للقيم التلقائية'); },
  gsView: function (v) { var c = cur(); if (!c) return; genOf(c).gsView = v === 'cl' ? 'client' : 'ed'; save(); main(); },
  gsDay: function (v) { S.page = +v; S.athDay = +v; GS.dlg = ''; main(); },      // 2.90: اختيار يوم من «مراجعة الأسبوع» يقفل النافذة ويفتحه في المحرر
  gsMet: function (v) { GS.metric = v; main(); },
  gsPTab: function (v) { GS.ptab = v; main(); },
  gsSimEat: function (v) { var c = cur(); if (!c) return; var sim = gsSim(c), di = Math.min(c.plan.days.length - 1, Math.max(0, +S.page || 0)), key = di + ':' + v, sn = hxSnapG(c), s = sn.days[di].slots[+v]; if (sim.ate[key]) delete sim.ate[key]; else if (s) { sim.ate[key] = 1; sim.sig[key] = JSON.stringify(s.lines.map(function (l) { return l[2]; })); } main(); },      // ذاكرة فقط: لا save ولا hxSend
  gsSimW: function (v) { var c = cur(); if (!c) return; var sim = gsSim(c), di = Math.min(c.plan.days.length - 1, Math.max(0, +S.page || 0)); sim.water[di] = Math.max(0, Math.min(20, (sim.water[di] || 0) + (+v))); main(); },
  gsSimReset: function () { GS.sim = null; main(); toast('اتمسحت تجربة العميل'); },
  gsBalDay: function (v) {      // «وازن اليوم»: الوجبات المثبّتة كما هي، والباقي من هدف اليوم يتوزّع على الباقي
    var c = cur(); if (!c || !c.plan) return; var d = +v, rep = gsTx(c, function () { return Ath.rebalanceDay(c.plan, AD, d, { real: Ath.realOn(c) }); });
    save(); main(); if (rep.dayLocked) { toast('اليوم مثبّت — فك التثبيت أولاً'); return; }
    if (!rep.free.length) { toast('كل وجبات اليوم مثبّتة أو فارغة — مفيش حاجة تتوزّع'); return; }
    toast(rep.over ? '⚠ الوجبات المثبّتة وحدها تتجاوز هدف اليوم — خفّفها أو فك تثبيت واحدة' : rep.feasible ? '✓ اتوزّع باقي اليوم على ' + rep.free.length + ' وجبة' + (rep.locked.length ? ' (' + rep.locked.length + ' مثبّتة)' : '') : '⚠ اتوزّع باقي اليوم، وفيه وجبات ما طابقتش تماماً — راجعها');
  },
  gsLockDay: function (v) { var c = cur(); if (!c || !c.plan) return; var d = c.plan.days[+v]; if (!d) return; gsTx(c, function () { if (d.lock) delete d.lock; else d.lock = true; }); save(); main(); toast(d.lock ? '🔒 اليوم مثبّت: إعادة الموازنة تتخطاه' : 'اتفك تثبيت اليوم'); },
  gsLockMeal: function (v) { var c = cur(); if (!c || !c.plan) return; var q = String(v).split(','), m = c.plan.days[+q[0]] && c.plan.days[+q[0]].meals[+q[1]]; if (!m) return; gsTx(c, function () { if (m.lock) delete m.lock; else m.lock = true; }); save(); main(); toast(m.lock ? '🔒 الوجبة مثبّتة: «وازن اليوم» يحسب الباقي بعدها' : 'اتفك تثبيت الوجبة'); },
  gsLibSave: function (v) {
    var c = cur(); if (!c || !c.plan) return; var q = String(v).split(','), m = c.plan.days[+q[0]].meals[+q[1]]; if (!m || !m.items.length) return;
    var nm = prompt('اسم الوجبة في «وجباتي»:', mealNm(c.plan, { si: m.si, name: m.name }) + ' — ' + (m.items[0].label || m.items[0].n)); if (nm == null) return; nm = String(nm).trim().slice(0, 80); if (!nm) { toast('اكتب اسم للوجبة'); return; }
    var now = Date.now(), L = gsLib(), old = L.filter(function (x) { return x.name === nm; })[0];
    var ing = m.items.map(function (it) { return { foodId: it.id, quantity: Math.round(it.g), role: it.role || '', locked: !!it.lock, label: it.label || '' }; });
    if (old) { if (!confirm('فيه وجبة بنفس الاسم في «وجباتي». تستبدلها؟')) return; old.ingredients = ing; old.mealType = m.type || ''; old.updatedAt = now; old.version = (old.version || 1) + 1; }
    else L.push({ id: 'ml' + now.toString(36) + Math.random().toString(36).slice(2, 6), version: 1, name: nm, mealType: m.type || '', tags: [], ingredients: ing, createdAt: now, updatedAt: now });
    saveSettings(); main(); toast('☆ اتحفظت «' + nm + '» في وجباتي');
  },
  gsLibUse: function (v, el) {      // تُضاف المكونات المسموحة فقط، والممنوع/غير الموجود يُذكر بالاسم، ثم تُضبط الجرامات على هدف الوجبة الحالية
    var c = cur(); if (!c || !c.plan) return; var q = String(v).split(','), di = +q[0], mi = +q[1], m = c.plan.days[di].meals[mi], lid = q[2] || (el && el.value), x = gsLib().filter(function (y) { return y.id === lid; })[0]; if (el && el.value !== undefined) el.value = ''; if (!m || !x) return; GS.dlg = '';
    if (m.lock || c.plan.days[di].lock) { toast('الوجبة أو اليوم مثبّت — فك التثبيت أولاً'); return; }
    if (m.items.length && !confirm('هتتبدّل أصناف الوجبة الحالية بـ«' + x.name + '». تقدر ترجع بزر «تراجع». متابعة؟')) return;
    var by = Ath.index(AD), X = athCalc(c), ctx = athCtx(c), miss = [], rep = null;
    gsTx(c, function () { m.items = []; x.ingredients.forEach(function (g) { var f = by[g.foodId]; if (!f) { miss.push((g.label || g.foodId) + ' (غير موجود في قاعدة الأغذية)'); return; }
        var r = Ath.addItem(c.plan, AD, di, mi, f.id, g.quantity, X, ctx); if (!r.ok) { miss.push(f.n + ' (' + (r.reasons || []).join('، ') + ')'); return; } var it = m.items[m.items.length - 1]; if (g.role) it.role = g.role; if (g.label) it.label = g.label; if (g.locked) it.lock = true; else delete it.lock; });
      m.edited = true; if (m.items.length) rep = Ath.rebalanceMeal(c.plan, AD, di, mi, { real: Ath.realOn(c) }); Ath.dayStats(c.plan.days[di]); });
    save(); main(); toast((m.items.length ? '✓ «' + x.name + '» في الوجبة' + (rep && !rep.feasible ? ' — ⚠ ما طابقتش الهدف تماماً' : ' واتضبطت جراماتها') : '⚠ ولا صنف من «' + x.name + '» مسموح هنا') + (miss.length ? ' • اتشال: ' + miss.join('، ') : ''));
  },
  gsDlg: function (v) { GS.dlg = v || ''; main(); if (!v) return; setTimeout(function () { var d = document.querySelector('.gsdlg'); if (!d) return; var f = d.querySelector('.fsearch'); if (f) { f.focus(); if (typeof athRenderRes === 'function') athRenderRes(f); } else { var b = d.querySelector('.gsdh button'); if (b) b.focus(); } }, 20); },
  gsLockIt: function (v, el) { var c = cur(); if (!c || !c.plan) return; var d = +el.dataset.d, m = +el.dataset.m, i = +el.dataset.i, it = c.plan.days[d].meals[m].items[i]; if (!it) return; gsTx(c, function () { Ath.toggleLock(c.plan, d, m, i); }); save(); main(); toast(it.lock ? '🔒 ثبّتت كمية «' + (it.label || it.n) + '»: الضبط والموازنة لا يغيّرانها' : 'اتفك التثبيت؛ الصنف يتضبط تلقائياً'); },
  gsLibPick: function (v) { A.gsLibUse(v, null); },
  gsCopyMeal: function (v) {      // نسخ وجبة إلى نفس الوجبة في يوم آخر، وضبط جراماتها على هدفها هناك (الممنوع لا يُنسخ)
    var c = cur(); if (!c || !c.plan) return; var q = String(v).split(','), P = c.plan, src = P.days[+q[0]].meals[+q[1]], D2 = P.days[+q[2]]; if (!src || !D2) return;
    var dst = D2.meals.filter(function (x) { return x.si === src.si; })[0]; if (!dst) { toast('الوجبة دي مش موجودة في ' + D2.name); return; } if (dst.lock || D2.lock) { toast('الوجبة أو اليوم مثبّت هناك'); return; }
    var X = athCalc(c), ctx = athCtx(c), by = Ath.index(AD), rep = null;
    gsTx(c, function () { var items = JSON.parse(JSON.stringify(src.items)).filter(function (it) { var f = by[it.id]; return f && Ath.validateFoodEligibility(X, f, ctx).allowed; }); var r = Ath.rebalanceItems(AD, items, dst.target, { type: dst.type, real: Ath.realOn(c) }); dst.items = r.items; dst.edited = true; rep = r.report; Ath.dayStats(D2); });
    GS.dlg = ''; save(); main(); toast('نُسخت إلى ' + D2.name + (rep && !rep.feasible ? ' — ⚠ ما طابقتش الهدف تماماً' : ' واتضبطت جراماتها'));
  },
  gsMu: function (v) { GS.mu = v === 'pct' ? 'pct' : 'g'; main(); },
  gsUndo: function () { var c = cur(); if (!c) return; var s = gsStack(c); if (!s.length) return; gsRStack(c).push(JSON.stringify(c.plan)); c.plan = JSON.parse(s.pop()); save(); main(); toast('اتراجعت عن آخر تعديل'); },
  gsRedo: function () { var c = cur(); if (!c) return; var r = gsRStack(c); if (!r.length) return; gsStack(c).push(JSON.stringify(c.plan)); c.plan = JSON.parse(r.pop()); save(); main(); toast('أُعيد التعديل'); },
  gsRebal: function () {      // 2.89: «إعادة موازنة الخطة الحالية» على الأهداف الحالية — نفس الأصناف، المثبّت يبقى، عملية واحدة قابلة للتراجع
    var c = cur(); if (!c || !c.plan) return; var X = athCalc(c), T = Ath.targets(X, AD), P = c.plan, empty = 0, inf = 0;
    if (P.days.length !== T.days.length) { toast('عدد الأيام اتغيّر — ولّد الأسبوع من جديد'); return; }
    if (P.days.some(function (d, i) { return Ath.mealTargets(X, AD, T.days[i]).map(function (q) { return q.i; }).join(',') !== d.meals.map(function (m) { return m.si; }).join(','); })) { toast('الوجبات الفعّالة اتغيّرت — استعمل «إعادة توليد الأسبوع»'); return; }
    gsTx(c, function () { P.days.forEach(function (d, i) { var t = T.days[i], MT = Ath.mealTargets(X, AD, t); d.t = t; d.name = t.name; d.type = t.type;
      d.meals.forEach(function (m, mi) { var mt = MT.filter(function (q) { return q.i === m.si; })[0]; if (mt) { m.target = mt.target; if (mt.time) m.time = mt.time; } if (!m.items.length) { empty++; return; } if (m.lock || d.lock) return; var rep = Ath.rebalanceMeal(P, AD, i, mi, { real: Ath.realOn(c) }); if (!rep.feasible) inf++; });
      Ath.dayStats(d); }); P.T = T; P.sig = Ath.targetSignature(X); });
    save(); main(); toast(inf ? '⚠ وُزنت الخطة على الأهداف الحالية؛ ' + inf + ' وجبة لم تطابق تماماً — راجعها' : '✓ وُزنت الخطة على الأهداف الحالية' + (empty ? ' (' + empty + ' وجبة فارغة)' : ''));
  },
  gsFixIt: function (v) {      // 2.89: «استبدل» من قائمة التعارضات: يفتح اليوم في المحرر ويعرض البدائل المسموحة للصنف
    var c = cur(); if (!c) return; var q = String(v).split(','), d = +q[0]; S.page = d; S.athDay = d; genOf(c).gsView = 'ed'; GS.dlg = ''; main();
    setTimeout(function () { var b = document.querySelector('[data-a="athAlt"][data-d="' + q[0] + '"][data-m="' + q[1] + '"][data-i="' + q[2] + '"]'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); var s0 = document.querySelector('#asw_' + q[0] + '_' + q[1] + '_' + q[2] + ' select'); if (s0) s0.focus(); } }, 30);
  },

  gsBuild: function () {
    var c = cur(); if (!c) return; var g = genOf(c); if (!gsReady(c)) { toast('أكمل الاحتياج والفحص أولاً'); return; }
    if (gsHas(c) && !confirm('هيتبدّل الأسبوع الحالي بخطة جديدة. تقدر ترجع له بزر «تراجع». متابعة؟')) return;
    var b = c.plan ? JSON.stringify(c.plan) : null, m = g.gsm || 'auto';
    var X = athCalc(c); X.xIds = Ath.blockedIds(AD, X, athCtx(c));      // 2.89: الحساسية والمنع الصحي تُستبعد من التوليد أيضاً
    if (m === 'blank') { var p = Ath.planWeek(X, AD); p.days.forEach(function (d) { d.meals.forEach(function (x) { x.items = []; x.edited = true; }); Ath.dayStats(d); }); p.blank = true; c.plan = p; }
    else { c.plan = Ath.planWeek(X, AD); var n = gsVary(c, gsFixed(c, g)); if (n) c.plan.varied = g.gsv; }
    c.planSrc = ''; if (b) gsPush(c, b); S.tab = 'gen'; S.page = 0; S.athDay = 0; gsSetStep(g, 3); g.gsView = 'ed'; save(); genVT(main); scrollTo(0, 0);
    toast(m === 'blank' ? 'وجبات فارغة: أضف أصناف كل وجبة ثم «ضبط الجرامات»' : 'اتولّد الأسبوع' + ((g.gsv || 'var') === 'var' ? '' : ' بتنويع «' + { eco: 'اقتصادي', work: 'عملي', cust: 'مخصص' }[g.gsv] + '»'));
  }
});
window.DPGS = { val: function (c) { return athVal(c); }, calc: function (c) { return athCalc(c); }, ctx: function (c) { return athCtx(c); }, T: function (c) { return gsT(c); }, st: GS };      // 2.89: منفذ قراءة للاختبارات (مثل DPApp.HXA)

// ================= 2.90 (طلب المالك 2026-12-12: «طابق التصميم الجرافيكي» لملف Zenha-Pro-Grams.html المرجعي)
// محرر ③ ببطاقات: أيام كأزرار، بطاقة «المحقق / الهدف» الداكنة، بطاقة لكل وجبة بصفوف أصناف (الاسم للتبديل، الجرامات، ثبّت، ×)،
// وأزرار «＋ صنف» و«ضبط الجرامات» و«خيارات الوجبة ⋯»، ونوافذ: إضافة صنف، خيارات الوجبة، مراجعة الأسبوع. نفس أفعال المحرر الحالي (athAdd/athAlt/athDel/athRefit/data-ag) ونفس المحرك.
function gsSel(c) { return Math.min(c.plan.days.length - 1, Math.max(0, +S.page || 0)); }
function gsHm(it) { var I = window.AthImport; if (!I) return ''; return (I.hmText && I.hmText(it.hm, it.g)) || (I.hmDef && I.hmDef(it.hm, it.n)) || ''; }
function gsProg(c, V, di) {      // بطاقة «المحقق / الهدف» لليوم المختار بالأهداف الحالية
  var r = V.days[di], t = r.t, g = r.got, cell = function (lb, a, b, u) { var dv = Math.round(a - b), pc = b ? Math.min(100, a / b * 100) : 0, over = dv > 0;
    return '<div class="gspc"><small>' + lb + '</small><b class="num">' + Math.round(a) + ' <i>/ ' + Math.round(b) + '</i></b><span class="gspl"><em class="' + (over ? 'ov' : '') + '" style="width:' + pc.toFixed(1) + '%"></em></span><small class="num">' + (dv === 0 ? 'متبقي 0' : over ? 'زيادة ' + dv + u : 'متبقي ' + (-dv) + u) + '</small></div>'; };
  var st = V.staleInfo && V.staleInfo.stale ? '<span class="gsps st-block">↻ تحتاج تحديث</span>' : '<span class="gsps st-' + r.st + '">' + { ok: '✓ ضمن الهامش', warn: '⚠ قريب من الحد', block: '⛔ خارج الحدود' }[r.st] + '</span>';
  return '<div class="gsprog" role="group" aria-label="المحقق مقابل الهدف — ' + esc(c.plan.days[di].name) + '"><div class="gsph2"><b>' + esc(c.plan.days[di].name) + ' <i>•</i> المحقق / الهدف</b>' + st + '</div><div class="gspcs">'
    + cell('السعرات', g.k, t.macroKcal || t.kcal, '') + cell('بروتين', g.p, t.p, ' جم') + cell('كارب', g.c, t.c, ' جم') + cell('دهون', g.f, t.f, ' جم') + '</div></div>';
}
function gsEd(c, V) {
  var p = c.plan, di = gsSel(c), d = p.days[di], u = gsStack(c).length, rr = gsRStack(c).length;
  var days = '<div class="gsdays2" role="tablist" aria-label="أيام الأسبوع">' + p.days.map(function (x, i) { var r = V.days[i], on = i === di; return '<button role="tab" aria-selected="' + on + '" class="gswd st-' + r.st + (on ? ' on' : '') + '" data-a="gsDay" data-v="' + i + '" aria-pressed="' + on + '" title="' + esc(x.name + ': ' + Math.round(r.got.k) + ' من ' + Math.round(r.t.macroKcal || r.t.kcal) + ' سعرة') + '"><b>' + esc(x.name) + '</b>' + (r.st !== 'ok' ? '<i class="gsdot" aria-label="' + E.ST_AR[r.st] + '"></i>' : '') + '</button>'; }).join('') + '</div>';
  var tools = '<div class="gstools2"><button class="sec" data-a="gsBalDay" data-v="' + di + '"' + (d.lock ? ' disabled' : '') + '>موازنة اليوم</button><button class="sec" data-a="gsDlg" data-v="copy|' + di + '">نسخ اليوم</button>'
    + '<button class="sec' + (d.lock ? ' on' : '') + '" data-a="gsLockDay" data-v="' + di + '" aria-pressed="' + !!d.lock + '">' + (d.lock ? '🔒 اليوم مثبّت' : 'ثبّت اليوم') + '</button><span class="gsgrow"></span>'
    + '<button class="sec" data-a="gsUndo"' + (u ? '' : ' disabled') + ' aria-label="تراجع">↶ تراجع <em class="num">' + (u || '') + '</em></button><button class="sec" data-a="gsRedo"' + (rr ? '' : ' disabled') + ' aria-label="إعادة">↷ إعادة</button></div>'
    + '<p class="gshint">الكميات بالجرام. اضغط اسم الصنف لتبديله، وثبّت الكميات اللي عايز تحتفظ بيها قبل الموازنة.</p>';
  var meals = d.meals.map(function (m, mi) { var s = Ath.sum(m.items), nm = mealNm(p, { si: m.si, name: m.name });
    return '<section class="gsmeal' + (m.lock ? ' lk' : '') + '" aria-label="' + esc(nm) + '"><div class="gsmh"><h3>' + esc(nm) + (m.time ? ' <small class="ltr">' + esc(m.time) + '</small>' : '') + (m.lock ? ' <span class="gslk">🔒 مثبّتة</span>' : '') + '</h3><small class="num">' + Math.round(s.k) + ' سعرة • ب ' + Math.round(s.p) + ' • ك ' + Math.round(s.c) + ' • د ' + Math.round(s.f) + '</small></div>'
      + (m.items.length ? m.items.map(function (it, ii) { var ds = 'data-d="' + di + '" data-m="' + mi + '" data-i="' + ii + '"', h = gsHm(it), lb = it.label || it.n;
        return '<div class="gsit' + (it.lock ? ' lk' : '') + '"><div class="gsin"><button type="button" class="gsnm" data-a="athAlt" ' + ds + ' title="بدّل الصنف">' + esc(lb) + '</button>' + (h ? '<small>' + esc(h) + '</small>' : '') + '<span id="asw_' + di + '_' + mi + '_' + ii + '"></span></div>'
          + '<input class="gsg num" type="number" min="1" step="5" inputmode="decimal" data-ag="' + di + ',' + mi + ',' + ii + '" value="' + it.g + '" aria-label="جرامات ' + esc(lb) + '">'
          + '<button type="button" class="sec gslkb' + (it.lock ? ' on' : '') + '" data-a="gsLockIt" ' + ds + ' aria-pressed="' + !!it.lock + '" aria-label="' + (it.lock ? 'فك تثبيت ' : 'ثبّت ') + esc(lb) + '">ثبّت</button>'
          + '<button type="button" class="sec gsx" data-a="athDel" ' + ds + ' aria-label="احذف ' + esc(lb) + '">×</button></div>'; }).join('') : '<p class="gsempty">وجبة فارغة — أضف أصنافها.</p>')
      + '<div class="gsmf"><button class="sec" data-a="gsDlg" data-v="add|' + di + ',' + mi + '">＋ صنف</button><button class="sec gsmint" data-a="athRefit" data-d="' + di + '" data-m="' + mi + '">ضبط الجرامات</button><button class="sec" data-a="gsDlg" data-v="opt|' + di + ',' + mi + '">خيارات الوجبة ⋯</button></div></section>'; }).join('');
  var ok = V.canSend, foot = '<section class="gscard gsend2"><div><b>' + (ok ? '✓ الأسبوع ضمن هامش الفحص' : '⛔ ' + V.blocking.length + ' مانع قبل الاعتماد') + '</b><small>' + (ok ? 'المطابقة بالأهداف الحالية وحدود الفحص المعتمدة.' : esc(V.blocking[0].msg)) + '</small></div><button data-a="gsDlg" data-v="rev">مراجعة الأسبوع ←</button></section>';
  return '<div class="gsedh"><h2>أسبوع ' + esc(c.name || 'العميل') + '</h2><button class="sec" data-a="gsGo" data-v="2">→ تعديل الإعدادات</button></div>' + days
    + '<div class="gssticky">' + gsProg(c, V, di) + '</div>' + tools + (V.blocking.length ? gsIssues(c, V) : '') + '<div class="gsmeals">' + meals + '</div>' + foot;
}
function gsDlgBox(title, body, wide) { return '<div class="gsov" data-a="gsDlg" data-v=""></div><div class="gsdlg' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="gsdh"><small>زنها برو</small><button class="sec sm" data-a="gsDlg" data-v="" aria-label="إغلاق">إغلاق ×</button></div><h3>' + title + '</h3>' + body + '</div>'; }
function gsDialog(c, V) {
  var q = String(GS.dlg || '').split('|'), k = q[0], a = (q[1] || '').split(','), di = +a[0], mi = +a[1], p = c.plan; if (!k || !p) return '';
  if (k === 'add') { if (!p.days[di] || !p.days[di].meals[mi]) return ''; var id = di + '_' + mi;
    return gsDlgBox('إضافة صنف <small>' + esc(mealNm(p, { si: p.days[di].meals[mi].si, name: p.days[di].meals[mi].name })) + ' • ' + esc(p.days[di].name) + '</small>', '<div class="fpick gsfp"><input class="fsearch" id="aadd_' + id + '" data-fp="' + di + ',' + mi + '" placeholder="ابحث بالاسم مثل أرز" autocomplete="off" aria-label="ابحث عن صنف"><label for="aaddg_' + id + '">الكمية بالجرام</label><input type="number" id="aaddg_' + id + '" value="100" min="5" step="5"><div class="fres on" id="fres_' + id + '"></div></div><p class="gsact"><button data-a="athAdd" data-d="' + di + '" data-m="' + mi + '">أضف للوجبة</button></p>'); }
  if (k === 'opt') { var m = p.days[di] && p.days[di].meals[mi]; if (!m) return ''; var L = gsLib(), v = di + ',' + mi;
    return gsDlgBox(esc(mealNm(p, { si: m.si, name: m.name })) + ' <small>' + esc(p.days[di].name) + '</small>', '<p class="gsact"><button class="sec" data-a="athRefit" data-d="' + di + '" data-m="' + mi + '">ضبط الجرامات</button><button class="sec' + (m.lock ? ' on' : '') + '" data-a="gsLockMeal" data-v="' + v + '" aria-pressed="' + !!m.lock + '">' + (m.lock ? '🔒 مثبّتة — فك' : 'ثبّت الوجبة') + '</button>' + (m.items.length ? '<button class="sec" data-a="gsLibSave" data-v="' + v + '">☆ حفظ في وجباتي</button>' : '') + '</p>'
      + '<p class="small">التثبيت يحمي الكمية من الضبط والموازنة. اضغط اسم الصنف لتبديله.</p><h4>نسخ إلى يوم آخر</h4><p class="gsact">' + p.days.map(function (x, j) { return j === di ? '' : '<button class="sec sm" data-a="gsCopyMeal" data-v="' + v + ',' + j + '">' + esc(x.name) + '</button>'; }).join('') + '</p>'
      + '<h4>من وجباتي</h4>' + (L.length ? '<p class="gsact">' + L.map(function (x) { return '<button class="sec sm" data-a="gsLibPick" data-v="' + v + ',' + esc(x.id) + '">' + esc(x.name) + ' <small>(' + x.ingredients.length + ')</small></button>'; }).join('') + '</p>' : '<p class="small">لسه مفيش وجبات محفوظة.</p>')); }
  if (k === 'copy') { return gsDlgBox('نسخ ' + esc(p.days[di].name) + ' إلى…', '<p class="small">تُنسخ الأصناف وتُضبط جراماتها على أهداف اليوم المنسوخ إليه.</p><div class="a212cd gscd">' + p.days.map(function (x, j) { return j === di ? '' : '<label class="gschk"><input type="checkbox" data-cd="' + j + '"> ' + esc(x.name) + '</label>'; }).join('') + '<p class="gsact"><button data-a="athCopyDay" data-d="' + di + '">انسخ</button></p></div>'); }
  if (k === 'rev') { var ok = V.canSend;
    return gsDlgBox('مراجعة الأسبوع', gsWeek(c, V) + '<ul class="gsrl">' + p.days.map(function (x, i) { var r = V.days[i]; return '<li><button class="sec sm" data-a="gsDay" data-v="' + i + '">' + esc(x.name) + '</button><span class="num">' + Math.round(r.got.k) + ' سعرة • ب ' + Math.round(r.got.p) + ' • ك ' + Math.round(r.got.c) + ' • د ' + Math.round(r.got.f) + '</span><small class="st-' + r.st + '">' + (r.st === 'ok' ? '✓ ضمن الهامش' : (r.st === 'warn' ? '⚠ ' : '⛔ ') + esc(r.reasons[0] || E.ST_AR[r.st])) + '</small></li>'; }).join('') + '</ul>'
      + gsIssues(c, V) + '<section class="gssend"><p class="gsact">' + (c.hx ? '<button data-a="hxSendPlan"' + (ok ? '' : ' disabled aria-disabled="true"') + '>' + IC('send') + ' اعتماد وإرسال إلى «زنها»</button>' : '<button data-a="hxSendOrInvite">ادعُ العميل إلى «زنها» لإرسال الخطة</button>') + '<button class="sec" data-a="gsView" data-v="cl">معاينة كما يراها العميل</button></p>'
      + (ok ? '' : '<p class="small gsdraft">أصلح الموانع أولاً. التصدير الآن «مسودة غير معتمدة».</p>') + genOut(c) + '</section>', true); }
  return '';
}
// إغلاق النوافذ بـ Esc، وإغلاق نافذة الإضافة/النسخ بعد نجاحها
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && GS.dlg && document.querySelector('.gsdlg')) { GS.dlg = ''; main(); } });
['athAdd', 'athCopyDay'].forEach(function (k) { var f = A[k]; if (!f) return; A[k] = function (v, el) { var c = cur(), b = c && c.plan ? JSON.stringify(c.plan) : null, r = f.apply(this, arguments); if (GS.dlg && c && c.plan && JSON.stringify(c.plan) !== b) { GS.dlg = ''; main(); } return r; }; });

// ---------- 2.90: ① بطاقة «توزيع الماكروز» بالمنزلقات (البروتين والدهون قابلان للتعديل بالجرام أو بالنسبة، والكارب = الباقي كما في المحرك)، والمكوّن الكامل (athMacro2) في «متقدم»
function gsMacCard(c, T, d, on) {
  if (!d) return '<section class="gscard gsmac"><h3>توزيع الماكروز</h3><p class="small">أكمل الوزن لعرض الماكروز.</p></section>';
  var mu = GS.mu || 'g', w = +c.weight || 70, kc = d.kcal || 1, df = Math.round(d.macroKcal - d.kcal), ok = Math.abs(df) <= Math.max(10, d.kcal * 0.01);
  var R = { p: [4, '#4F86E8', 'بروتين', Math.max(250, Math.round(w * 3.5))], c: [4, '#E9A23B', 'كارب', Math.max(600, Math.round(w * 10))], f: [9, '#E0705A', 'دهون', Math.max(150, Math.round(w * 2))] };
  var row = function (k) { var x = R[k], g = d[k], v = mu === 'pct' ? Math.round(g * x[0] / kc * 100) : Math.round(g), mx = mu === 'pct' ? (k === 'c' ? 80 : 60) : x[3], ro = k === 'c';
    return '<div class="gsmr" style="--mc:' + x[1] + '"><span class="gsmn"><i></i>' + x[2] + (ro ? ' <small>(الباقي)</small>' : '') + '</span><input type="range" min="0" max="' + mx + '" step="1" value="' + v + '" data-gsmv="' + k + '"' + (ro ? ' disabled' : '') + ' aria-label="' + x[2] + (mu === 'pct' ? ' %' : ' جم') + '" style="--p:' + Math.min(100, v / mx * 100).toFixed(1) + '%"><input class="num" type="number" min="0" max="' + mx + '" value="' + v + '" data-gsmv="' + k + '"' + (ro ? ' disabled' : '') + ' aria-label="' + x[2] + '"></div>'; };
  var kin = on ? '<b class="num gskv">' + Math.round(d.kcal) + '</b> <small>(' + esc(d.name) + ' — مربوط بجدول التدريب)</small>' : '<input class="num gskin" type="number" min="800" max="6000" step="10" data-gskc="1" value="' + Math.round(d.kcal) + '" aria-label="هدف اليوم بالسعرات">';
  return '<section class="gscard gsmac"><div class="gsrow"><h3>توزيع الماكروز</h3><span class="gstag">تحديث مباشر</span></div><label class="gskl">هدف اليوم المعتمد بالسعرات</label>' + kin + gsRing(d)
    + '<div class="gsseg gsmu" role="radiogroup" aria-label="وحدة التعديل"><button type="button" role="radio" aria-checked="' + (mu === 'g') + '" class="sec' + (mu === 'g' ? ' on' : '') + '" data-a="gsMu" data-v="g">بالجرام</button><button type="button" role="radio" aria-checked="' + (mu === 'pct') + '" class="sec' + (mu === 'pct' ? ' on' : '') + '" data-a="gsMu" data-v="pct">بالنسبة ٪</button></div>'
    + row('p') + row('c') + row('f')
    + '<p class="gsmok ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ التوزيع متوافق مع الهدف • فرق التقريب ' + df + ' سعرة' : '⚠ سعرات الماكروز ' + Math.round(d.macroKcal) + ' (' + (df > 0 ? '+' : '') + df + ')') + '</p>'
    + '<p class="gsact">' + (c.macroMode === 'manual' ? '<button type="button" class="sec" data-a="athMacReset">↺ استعادة قيم المرحلة</button>' : '<small>القيم الحالية من المرحلة (' + esc(c.phase || '') + ').</small>') + '</p>'
    + gsDet('macadv', 'متقدم <small>جم/كجم، مصدر السعرات، الكارب حسب حمل التدريب</small>', athMacro2(c)) + '</section>';
}
function gsTgt(c) {      // ② شريط «هدف اليوم المعتمد» الداكن
  var T = gsT(c); if (!T || !(+c.weight > 0)) return ''; var d = T.days[gsDay(T)], ks = T.days.map(function (x) { return Math.round(x.macroKcal || x.kcal); }), lo = Math.min.apply(null, ks), hi = Math.max.apply(null, ks);
  var m = function (lb, v, col) { return '<div><small><i style="background:' + col + '"></i>' + lb + '</small><b class="num">' + Math.round(v) + ' جم</b></div>'; };
  return '<div class="gstgt"><div><small>هدف اليوم المعتمد' + (lo !== hi ? ' — ' + esc(d.name) + ' (' + lo + '–' + hi + ' حسب اليوم)' : '') + '</small><b class="gsbig num">' + Math.round(d.macroKcal || d.kcal) + '</b> <b class="gsu">سعرة</b></div>' + m('بروتين', d.p, '#4F86E8') + m('كارب', d.c, '#E9A23B') + m('دهون', d.f, '#E0705A') + '</div>';
}
document.addEventListener('input', function (e) { var t = e.target; if (!t.dataset || !t.dataset.gsmv || t.type !== 'range') return; var n = t.parentNode.querySelector('input[type=number]'); if (n) n.value = t.value; t.style.setProperty('--p', (t.value / t.max * 100).toFixed(1) + '%'); });
document.addEventListener('change', function (e) {
  var t = e.target, c = cur(); if (!t.dataset || !c || !gsOn(c)) return;
  if (t.dataset.gsmv) { var k = t.dataset.gsmv, v = +t.value; if (!(v >= 0) || k === 'c') return; athEnsureMan(c); c[k + 'Mode'] = (GS.mu || 'g') === 'pct' ? 'pct' : 'g'; c[k + 'Val'] = v; save(); main(); }
  else if (t.dataset.gskc) { var kv = Math.round(+t.value); if (!(kv >= 800 && kv <= 6000)) { toast('اكتب سعرات بين 800 و6000'); main(); return; } athEnsureMan(c); c.kcalMode = 'fixed'; c.kcalTrain = kv; c.kcalRest = ''; save(); main(); toast('هدف اليوم ' + kv + ' سعرة (ثابتة) — تقدر ترجع للمرحلة من «استعادة قيم المرحلة»'); }
});
// النوافذ تُركّب على body (المحتوى الرئيسي طبقة z=2 تحت الرأس z=50)، وتُعاد بعد كل رسم
function gsDlgMount() {
  var c = cur(), on = !!(GS.dlg && c && gsOn(c) && c.plan && document.querySelector('.gentab.gs3')), html = '';
  if (on) { try { html = gsDialog(c, athVal(c)); } catch (e) { html = ''; } } else GS.dlg = '';
  var h = document.getElementById('gsdlgh'); if (!h) { if (!html) return; h = document.createElement('div'); h.id = 'gsdlgh'; h.className = 'gentab gs gsdlgh'; document.body.appendChild(h); }
  h.innerHTML = html; document.body.classList.toggle('gsmodal', !!html);
}
main = (function (f) { return function () { var r = f.apply(this, arguments); try { gsDlgMount(); } catch (e) { } return r; }; })(main);
