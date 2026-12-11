// ================= أدوات توفير الوقت (المرحلة 4) — يُدمج داخل app.js عند /*WORKUI*/
// 1) قوالب الخطط ونسخ الخطة بين العملاء: «كما هي» (نفس السعرات والأصناف) أو «بسعرات هذا العميل» (إعدادات القالب ثم توليد على بياناته).
// 2) المواعيد والتذكير: تبويب «📅 المواعيد» لكل عميل، وأجندة عامة، وتذكير قبل الموعد، ورسالة تذكير واتساب أو «زنها»، وملف تقويم (.ics).
// 3) «من يحتاج اهتمامي اليوم» في الرئيسية: مواعيد اليوم، رسائل وطلبات «زنها»، التزام منخفض، انقطاع، خطة لم تُرسل، متابعة مستحقة، تنبيهات طبية.
// القوالب في الإعدادات (S.settings.tpls) فتدخل النسخ الاحتياطي والمزامنة؛ والمواعيد داخل سجل العميل (c.appts).
var WK = { pick: false, rem: {}, told: '', all: false, form: null };
var WK_TYPES = ['متابعة', 'أول زيارة', 'قياس وتحاليل', 'استشارة أونلاين'];
var WK_RX = { ex: ['kcalManual', 'macroMode', 'proGkg', 'proGkgOb', 'proRef', 'fatPct', 'choPct', 'proPct', 'meals', 'favMeals', 'excludedMeals', 'noBank', 'cuisine', 'budget', 'life', 'exotic', 'baseCounts', 'dayCounts', 'diet'],
  athlete: ['phase', 'carbMethod', 'trainLink', 'activity', 'tmLink', 'tmPre', 'tmPost', 'schedule', 'athMeals', 'macroMode', 'pBase', 'pMode', 'pVal', 'fMode', 'fVal', 'kcalMode', 'kcalAdj', 'kcalTrain', 'kcalRest', 'diet'] };
function wkKind(c) { return c.kind === 'athlete' ? 'athlete' : 'ex'; }
function wkClone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
function wkKcal(p) { if (!p) return 0; if (p.targets) return Math.round(p.targets.kcal || 0); var d = p.T && p.T.days || []; return d.length ? Math.round(d.reduce(function (a, x) { return a + (x.kcal || 0); }, 0) / d.length) : 0; }
function wkRx(c) { var o = {}; WK_RX[wkKind(c)].forEach(function (k) { if (c[k] !== undefined) o[k] = wkClone(c[k]); }); return o; }
function wkFoods(p) { var out = {}; (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { if (k === 'client') return; if ((k === 'name' || k === 'n') && typeof x[k] === 'string') out[x[k]] = 1; else walk(x[k]); }); })(p && p.days); return out; }
function wkTpls() { return (S.settings.tpls || []); }
function wkDay(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function wkAddDays(n) { return wkDay(Date.now() + n * 86400000); }
function wkAt(a) { return new Date(a.d + 'T' + (a.t || '09:00')).getTime(); }
function wkDate(d) { var x = new Date(d + 'T12:00'); return D.days[x.getDay()] + ' ' + x.toLocaleDateString('ar', { day: 'numeric', month: 'long' }); }
function wkNum(v) { return String(v || '').replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }); }
// ---------- 1) القوالب ونسخ الخطة
function wkBar(c) {
  if (typeof RDS !== 'undefined' && RDS.bank[c.code]) return '';            // منتقي البنك مفتوح: لا قوالب
  // 0.60: مع وجود خطة (محرك أو بنك) صارت أزرار القوالب داخل الشريط الموحّد (planBar)، ويبقى هنا زر «ابدأ من قالب» قبل أول خطة ولوحة الاختيار
  var kind = wkKind(c), tp = wkTpls().filter(function (t) { return t.kind === kind; }), others = S.clients.filter(function (x) { return x !== c && wkHas(x) && wkKind(x) === kind; });
  var bar = '<div class="noprint wkbar"><button class="sec sm" data-a="wkPick">📋 ' + (wkHas(c) ? 'استبدل بقالب أو خطة عميل آخر' : 'ابدأ من قالب أو عميل آخر') + (tp.length ? ' (' + tp.length + ' قالب)' : '') + '</button></div>';
  if (!WK.pick) return bar;
  var row = function (src, label, sub, del) { return '<div class="wkrow"><div><b>' + label + '</b><small>' + sub + '</small></div><p class="two"><button class="sm" data-a="wkApply" data-v="' + src + '" data-m="asis" title="نفس السعرات ونفس الأصناف">كما هي</button><button class="o sm" data-a="wkApply" data-v="' + src + '" data-m="fit" title="إعدادات القالب (عدد الوجبات والوجبات المفضلة والماكروز) ثم توليد على بيانات هذا العميل">بسعرات هذا العميل</button>' + (del ? '<button class="sec sm" data-a="wkDelTpl" data-v="' + del + '" aria-label="حذف القالب">🗑</button>' : '') + '</p></div>'; };
  return bar + '<div class="ucard wkpick noprint"><div class="hxtop"><h3>📋 ابدأ من قالب أو انسخ خطة عميل</h3><button class="sec sm" data-a="wkPick">إغلاق</button></div>'
    + '<p class="two"><button class="sec sm" data-a="genBank">📗 اختر خطة أخرى من البنك</button></p><p class="small">«كما هي»: نفس السعرات والأصناف (للعائلة أو العملاء المتشابهين) مع تثبيت سعرات القالب لهذا العميل. «بسعرات هذا العميل»: تُنقل الإعدادات (الوجبات والمفضلة والماكروز' + (kind === 'athlete' ? ' والمرحلة وجدول التدريب' : '') + ') ثم تُولَّد خطة جديدة على وزنه وطوله ونشاطه. أصناف «يتجنبها» عنده يُنبَّه إليها. الخطة الحالية تُحفظ إصداراً قبل الاستبدال.</p>'
    + '<h4>القوالب' + (kind === 'athlete' ? ' — نظام الجرامات' : ' — نظام الحصص') + '</h4>' + (tp.map(function (t) { return row('t:' + t.id, '⭐ ' + esc(t.name), (t.src === 'ready' ? '📗 من البنك: ' + esc((t.ready && t.ready.label) || '') : t.kcal + ' سعرة') + (t.meals ? ' • ' + t.meals + ' وجبات' : '') + ' • حُفظ ' + new Date(t.at).toLocaleDateString('ar'), t.id); }).join('') || '<p class="small">لا قوالب بعد. افتح خطة جيدة واضغط «💾 حفظ كقالب».</p>')
    + '<h4>خطط عملائك</h4>' + (others.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }).slice(0, 30).map(function (x) { return row('c:' + x.code, esc(x.name || x.code), x.code + ' • ' + (wkBank(x) ? '📗 ' + esc(x.ready.label || 'خطة بنك') : wkKcal(x.plan) + ' سعرة')); }).join('') || '<p class="small">لا عملاء آخرون لديهم خطة في هذا النظام.</p>') + '</div>';
}
function wkBank(c) { return !!c && c.planSrc === 'ready' && !!c.ready && !!c.readyDoc; }
function wkHas(c) { return !!c && (wkBank(c) || !!c.plan); }
function wkApplyBank(c, rd, doc, mode, lbl) {                       // 0.60: قالب/نسخة من خطة بنك: «كما هي» تنقل التعديلات، و«بسعرات هذا العميل» تعيد تطبيق خطة المكتبة نفسها عليه
  var keep = wkHas(c) ? dbPut('versions', wkBank(c) ? { code: c.code, at: Date.now(), note: 'قبل تطبيق ' + lbl, src: 'ready', ready: wkClone(c.ready), readyDoc: wkClone(c.readyDoc), plan: c.plan || null, client: ec(c) } : { code: c.code, at: Date.now(), note: 'قبل تطبيق ' + lbl, plan: c.plan, client: ec(c) }) : Promise.resolve();
  return keep.then(function () {
    WK.pick = false;
    if (mode === 'fit' && typeof rdUse === 'function') { rdUse(c, rd.id, true); return loadVersions(); }
    c.ready = wkClone(rd); c.ready.at = Date.now(); delete c.ready.sentV; c.readyDoc = wkClone(doc); c.planSrc = 'ready'; if (typeof RDS !== 'undefined') { RDS.bank[c.code] = false; RDS.page[c.code] = 'sum'; }
    S.tab = 'plan'; persist(c); return loadVersions().then(function () { render(); toast('✓ نُسخت خطة البنك كما هي (' + (rd.label || '') + ')'); });
  });
}
function wkApply(c, src, mode) {
  var s = src.charAt(0) === 't' ? wkTpls().filter(function (t) { return t.id === src.slice(2); })[0] : null, from = s ? null : S.clients.filter(function (x) { return x.code === src.slice(2); })[0];
  if (s && s.src === 'ready') return wkApplyBank(c, s.ready, s.readyDoc, mode, 'القالب «' + s.name + '»');
  if (from && wkBank(from)) return wkApplyBank(c, from.ready, from.readyDoc, mode, 'خطة ' + (from.name || from.code));
  var plan = s ? s.plan : from && from.plan, rx = s ? s.rx : from && wkRx(from), kcal = s ? s.kcal : from && wkKcal(from.plan); if (!plan) return Promise.reject(new Error('المصدر غير موجود'));
  var keep = c.plan ? dbPut('versions', { code: c.code, at: Date.now(), note: 'قبل تطبيق ' + (s ? 'القالب «' + s.name + '»' : 'خطة ' + (from.name || from.code)), plan: c.plan, client: ec(c) }) : Promise.resolve();
  return keep.then(function () {
    var r = wkClone(rx || {}); if (mode === 'fit') { delete r.baseCounts; delete r.dayCounts; delete r.kcalManual; if (r.kcalMode === 'fixed') delete r.kcalMode; }
    Object.assign(c, r); c.planSrc = 'engine';
    if (mode === 'asis') { if (wkKind(c) === 'ex' && kcal) c.kcalManual = kcal; c.plan = wkClone(plan); c.plan.client = ec(c); c.plan.generated = new Date().toISOString(); }
    else c.plan = c.kind === 'athlete' ? Ath.planWeek(ec(c), AD) : E.planWeek(ec(c), D);
    var fd = wkFoods(c.plan), bad = (c.avoid || []).filter(function (f) { return fd[f]; });
    S.tab = 'plan'; S.page = 'sum'; WK.pick = false; persist(c); return loadVersions().then(function () { render(); toast((mode === 'asis' ? '✓ نُسخت الخطة كما هي (' + wkKcal(c.plan) + ' سعرة)' : '✓ وُلّدت خطة بإعدادات ' + (s ? 'القالب' : 'الخطة المنسوخة') + ' على بيانات العميل (' + wkKcal(c.plan) + ' سعرة)') + (bad.length ? ' — ⚠ فيها ما يتجنبه: ' + bad.slice(0, 4).join('، ') + ' (بدّلها أو أعد التوليد)' : '')); });
  });
}
// ---------- 2) المواعيد
function wkAppts(c) { return (c.appts || []).slice().sort(function (a, b) { return wkAt(a) - wkAt(b); }); }
function wkWaText(c, a) { var b = BR(); return 'مرحباً ' + (String(c.name || '').trim().split(/\s+/)[0] || '') + '،\nتذكير بموعدك' + (a.type && a.type !== 'متابعة' ? ' (' + a.type + ')' : ' للمتابعة') + ' مع ' + (b.specialist || (HX.st && HX.st.name) || 'أخصائي التغذية') + (b.clinic ? ' — ' + b.clinic : '') + '\n' + wkDate(a.d) + ' الساعة ' + (a.t || '') + '\nفي حال عدم التمكن من الحضور أرجو إبلاغنا مسبقاً.'; }
function wkWa(c, a) { var p = String(c.phone || '').replace(/[^\d+]/g, ''); if (p && HX.st && typeof hxPhone === 'function') p = hxPhone(p); else p = p.replace(/^\+/, '').replace(/^00/, '').replace(/^0/, '966'); return 'https://wa.me/' + p + '?text=' + encodeURIComponent(wkWaText(c, a)); }
function wkRowHtml(c, a, withName) {
  var past = wkAt(a) < Date.now() - 3600000, st = a.st === 'done' ? '<span class="wkst ok">✓ حضر</span>' : a.st === 'miss' ? '<span class="wkst no">✕ لم يحضر</span>' : past ? '<span class="wkst late">لم يُسجَّل</span>' : '';
  var act = a.st ? '<button class="sec sm" data-a="wkSt" data-v="' + a.id + '" data-c="' + c.code + '" data-s="">↺</button>'
    : '<button class="sm" data-a="wkSt" data-v="' + a.id + '" data-c="' + c.code + '" data-s="done">✓ حضر</button><button class="sec sm" data-a="wkSt" data-v="' + a.id + '" data-c="' + c.code + '" data-s="miss">✕ لم يحضر</button>'
      + (past ? '' : (c.phone ? '<a class="btn sec sm" target="_blank" rel="noopener" data-wkwa="' + a.id + '" href="' + esc(wkWa(c, a)) + '">💬 واتساب</a>' : '') + (c.hx ? '<button class="sec sm" data-a="wkHx" data-v="' + a.id + '" data-c="' + c.code + '">📲 تذكير «زنها»' + (a.hxAt ? ' ✓' : '') + '</button>' : '') + '<button class="sec sm" data-a="wkIcs" data-v="' + a.id + '" data-c="' + c.code + '" title="ملف تقويم">📆</button>');
  return '<div class="wkappt' + (a.d === wkDay() && !a.st ? ' today' : '') + '"><span class="wkt"><b>' + esc(a.t || '—') + '</b><small>' + (withName ? esc(wkDate(a.d)) : esc(wkDate(a.d))) + '</small></span><span class="wki">' + (withName ? '<a href="#" data-a="wkOpen" data-v="' + c.code + '">' + esc(c.name || c.code) + '</a> • ' : '') + esc(a.type || 'متابعة') + (a.note ? ' — ' + esc(a.note) : '') + ' ' + st + '</span><span class="wka">' + act + '<button class="sec sm" data-a="wkDel" data-v="' + a.id + '" data-c="' + c.code + '" aria-label="حذف">🗑</button></span></div>';
}
function wkForm(clientSel) {
  var f = WK.form || (WK.form = { d: wkAddDays(7), t: '17:00', type: 'متابعة', note: '', c: '' });
  return '<div class="wkform">' + (clientSel ? '<label>العميل<select id="wk_c" data-wkf="c"><option value="">— اختر —</option>' + S.clients.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); }).map(function (c) { return '<option value="' + c.code + '"' + (f.c === c.code ? ' selected' : '') + '>' + esc(c.name || c.code) + ' (' + c.code + ')</option>'; }).join('') + '</select></label>' : '')
    + '<label>التاريخ<input type="date" id="wk_d" data-wkf="d" value="' + esc(f.d) + '"></label><label>الوقت<input type="time" id="wk_t" data-wkf="t" value="' + esc(f.t) + '"></label>'
    + '<label>النوع<select id="wk_type" data-wkf="type">' + WK_TYPES.map(function (t) { return '<option' + (f.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label><label class="wide">ملاحظة<input id="wk_note" data-wkf="note" maxlength="200" value="' + esc(f.note) + '" placeholder="اختياري: قياس الدهون، إحضار التحاليل…"></label>'
    + '<p class="wkq">' + [[7, 'بعد أسبوع'], [14, 'بعد أسبوعين'], [30, 'بعد شهر']].map(function (q) { return '<button class="sec sm" data-a="wkIn" data-v="' + q[0] + '">' + q[1] + '</button>'; }).join(' ') + ' <button data-a="wkAdd">+ إضافة الموعد</button></p></div>';
}
function wkApptTab(c) {
  var all = wkAppts(c), up = all.filter(function (a) { return !a.st && wkAt(a) >= Date.now() - 3600000; }), past = all.filter(function (a) { return up.indexOf(a) < 0; }).reverse();
  return '<div class="wktab"><div class="ucard"><h3>📅 موعد جديد لـ' + esc(c.name || c.code) + '</h3>' + wkForm(false) + '</div>'
    + '<div class="ucard"><h3>القادمة (' + up.length + ')</h3>' + (up.map(function (a) { return wkRowHtml(c, a); }).join('') || '<p class="small">لا مواعيد قادمة. أضف موعد المتابعة التالي ليظهر في الأجندة ويصلك تذكير قبله.</p>') + '</div>'
    + (past.length ? '<div class="ucard"><h3>السابقة</h3>' + past.slice(0, 20).map(function (a) { return wkRowHtml(c, a); }).join('') + '</div>' : '') + '</div>';
}
function wkAgenda() {
  var today = wkDay(), tmr = wkAddDays(1), wk = wkAddDays(7), rows = [];
  S.clients.forEach(function (c) { (c.appts || []).forEach(function (a) { rows.push([c, a]); }); });
  rows.sort(function (x, y) { return wkAt(x[1]) - wkAt(y[1]); });
  var grp = function (t, list, cls) { return list.length ? '<div class="ucard' + (cls ? ' ' + cls : '') + '"><h3>' + t + ' (' + list.length + ')</h3>' + list.map(function (r) { return wkRowHtml(r[0], r[1], true); }).join('') + '</div>' : ''; };
  var open = rows.filter(function (r) { return !r[1].st; }), late = open.filter(function (r) { return r[1].d < today || (r[1].d === today && wkAt(r[1]) < Date.now() - 3600000); });
  var tday = open.filter(function (r) { return r[1].d === today && late.indexOf(r) < 0; }), tm = open.filter(function (r) { return r[1].d === tmr; }), week = open.filter(function (r) { return r[1].d > tmr && r[1].d <= wk; }), later = open.filter(function (r) { return r[1].d > wk; });
  return '<div class="wkpage"><div class="hxtop"><h2>📅 المواعيد</h2><small class="small">تذكير داخل «زنها Pro» قبل كل موعد بنصف ساعة، ورسالة تذكير للعميل بواتساب أو «زنها» بضغطة</small></div>'
    + '<div class="ucard"><h3>+ موعد جديد</h3>' + wkForm(true) + '</div>'
    + grp('⏰ فائتة لم يُسجَّل حضورها', late, 'wklate') + grp('اليوم — ' + wkDate(today), tday, 'wktoday') + grp('غداً', tm) + grp('خلال الأسبوع', week) + grp('لاحقاً', later.slice(0, 60))
    + (open.length ? '' : '<p class="small">لا مواعيد قادمة. أضف موعداً من هنا أو من تبويب «📅 المواعيد» في ملف العميل.</p>') + '</div>';
}
function wkIcs(c, a) {
  var p = function (n) { return String(n).padStart(2, '0'); }, s = new Date(wkAt(a)), e = new Date(wkAt(a) + 30 * 60000), f = function (d) { return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00'; };
  var t = function (x) { return String(x || '').replace(/[\\;,]/g, function (m) { return '\\' + m; }).replace(/\n/g, '\\n'); };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hissa//AR', 'BEGIN:VEVENT', 'UID:' + a.id + '@hissa', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(e), 'SUMMARY:' + t((a.type || 'متابعة') + ' — ' + (c.name || c.code)), 'DESCRIPTION:' + t((c.phone ? 'جوال: ' + c.phone + '\n' : '') + (a.note || '')), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + t('موعد ' + (c.name || '')), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
function wkTodayCount() { var t = wkDay(), n = 0; S.clients.forEach(function (c) { (c.appts || []).forEach(function (a) { if (a.d === t && !a.st) n++; }); }); return n; }
function wkRail() { var b = document.querySelector('[data-a="appts"] em'), n = wkTodayCount(); if (b) { b.textContent = n || ''; b.style.display = n ? '' : 'none'; } }
function wkTick() {                                                // تذكير قبل الموعد بنصف ساعة (مرة واحدة لكل موعد)، وتنبيه أول فتح بعدد مواعيد اليوم
  if (!S || !S.clients) return; var now = Date.now(), t = wkDay();
  S.clients.forEach(function (c) { (c.appts || []).forEach(function (a) { var at = wkAt(a); if (a.st || WK.rem[a.id] || at < now || at - now > 30 * 60000) return; WK.rem[a.id] = 1; var m = Math.max(1, Math.round((at - now) / 60000)), msg = '⏰ بعد ' + m + ' دقيقة: ' + (a.type || 'موعد') + ' — ' + (c.name || c.code); toast(msg); try { if ('Notification' in window && Notification.permission === 'granted') new Notification('موعد بعد ' + m + ' دقيقة', { body: (c.name || c.code) + ' • ' + (a.type || ''), lang: 'ar', dir: 'rtl' }); } catch (e) { } }); });
  if (WK.told !== t && S.clients.length) { WK.told = t; var n = wkTodayCount(); if (n) setTimeout(function () { toast('📅 لديك ' + n + (n === 1 ? ' موعد' : ' مواعيد') + ' اليوم'); }, 1200); }
  wkRail();
}
// ---------- 3) من يحتاج اهتمامي اليوم
function wkFollowDays() { return +((S.settings.work || {}).follow) || 30; }
function wkLastTouch(c) {
  var t = c.created || 0, f = function (v) { if (v > t) t = v; };
  (c.appts || []).forEach(function (a) { if (a.st === 'done') f(wkAt(a)); }); ((c.med || {}).visits || []).forEach(function (v) { f(new Date(v.d + 'T12:00').getTime() || 0); });
  if (c.hx) Object.keys(c.hx.logs || {}).forEach(function (k) { f(new Date(k + 'T12:00').getTime()); });
  if (c.plan && c.plan.generated) f(new Date(c.plan.generated).getTime() || 0); return t;
}
function wkItems() {
  var out = [], today = wkDay(), now = Date.now(), fd = wkFollowDays(), add = function (c, pri, ic, txt, tab, key) { out.push({ c: c, pri: pri, ic: ic, txt: txt, tab: tab, key: (c ? c.code : '') + ':' + key }); };
  if (HX.st && HX.st.reqs) { var nr = Object.keys(HX.st.reqs).filter(function (k) { return HX.st.reqs[k].st === 'new'; }).length; if (nr) add(null, 0, '📲', nr + (nr === 1 ? ' طلب جديد' : ' طلبات جديدة') + ' من «زنها» بانتظار الاعتماد', 'hxv', 'req'); }
  S.clients.forEach(function (c) {
    var ap = c.appts || [], future = ap.some(function (a) { return !a.st && wkAt(a) >= now - 3600000; });
    ap.forEach(function (a) { if (a.st) return; if (a.d === today && wkAt(a) >= now - 3600000) add(c, 0, '📅', 'موعد اليوم ' + (a.t || '') + ' — ' + (a.type || 'متابعة'), 'appt', 'a' + a.id); else if (wkAt(a) < now - 3600000) add(c, 1, '⏰', 'موعد ' + wkDate(a.d) + ' لم يُسجَّل حضوره', 'appt', 'l' + a.id); });
    var x = c.hx;
    if (x) {
      if (x.unread) add(c, 0, '💬', x.unread + (x.unread === 1 ? ' رسالة جديدة' : ' رسائل جديدة') + ' في «زنها»', 'chat', 'msg');
      if (x.health) add(c, 0, '🩺', 'يطلب تعديل حالته الصحية من «زنها»', 'link', 'health');
      if (c.plan && !x.planV) add(c, 1, '📤', 'لديه خطة لم تُرسل إلى «زنها»', 'link', 'send');
      var ks = Object.keys(x.logs || {}).sort(), last = ks.length ? new Date(ks[ks.length - 1] + 'T12:00').getTime() : 0, recent = ks.filter(function (k) { return k >= wkAddDays(-3) && k < today; }).map(function (k) { var l = x.logs[k]; return l.n ? l.done / l.n : 0; });
      var lg = x.logs || {}, p1 = lg[wkAddDays(-1)], p2 = lg[wkAddDays(-2)], pc = function (l) { return l && l.n ? l.done / l.n : 0; };   // 0.50: يومان متتاليان تحت 60%
      if (p1 && p2 && pc(p1) < 0.6 && pc(p2) < 0.6) add(c, 1, '📉', 'التزام منخفض يومين متتاليين: ' + Math.round(pc(p2) * 100) + '% ثم ' + Math.round(pc(p1) * 100) + '%', 'ci', 'low');
      else if (recent.length >= 2) { var avg = recent.reduce(function (s, v) { return s + v; }, 0) / recent.length; if (avg < 0.5) add(c, 1, '📉', 'التزام منخفض في «زنها»: ' + Math.round(avg * 100) + '% آخر ' + recent.length + ' أيام', 'ci', 'low'); }
      ks.filter(function (k) { return k >= wkAddDays(-3); }).forEach(function (k) { var l = x.logs[k], o = l.off || {}; if (o.sym) add(c, 0, '🤒', 'سجّل أعراضاً (' + wkDate(k) + ')' + (l.offT ? ': ' + l.offT.slice(0, 80) : ''), 'ci', 'sym' + k); if (o.change) add(c, 0, '✏️', 'يطلب تعديل النظام (' + wkDate(k) + ')' + (l.offT && !o.sym ? ': ' + l.offT.slice(0, 80) : ''), 'ci', 'chg' + k); });
      var offN = ks.filter(function (k) { var o = x.logs[k].off || {}; return k >= wkAddDays(-7) && (o.sweets || o.out || o.extra || o.drinks); }).length; if (offN >= 3) add(c, 2, '🍰', 'خرج عن النظام ' + offN + ' أيام هذا الأسبوع', 'ci', 'off');
      if (x.planV && (x.sentAt || 0) < now - 2 * 86400000 && (!last || last < now - 2 * 86400000)) add(c, 1, '😶', 'لم يسجّل في «زنها» منذ ' + (last ? Math.floor((now - last) / 86400000) + ' أيام' : 'استلام الخطة'), 'ci', 'quiet');
    }
    if (typeof ciWeights === 'function') { var Wt = ciWeights(c).filter(function (q) { return q.t >= now - 21 * 86400000; }); if (Wt.length >= 2) { var dd = (Wt[Wt.length - 1].t - Wt[0].t) / 86400000, loss = Wt[0].w - Wt[Wt.length - 1].w; if (dd >= 6 && loss > 0 && loss / Wt[0].w / (dd / 7) > 0.01) add(c, 1, '⚡', 'نزول سريع: ' + num(loss) + ' كجم في ' + Math.round(dd) + ' يوماً (أكثر من 1% أسبوعياً)', 'ci', 'fast'); } }   // 0.50
    if (!c.plan && c.name && (c.created || 0) < now - 86400000 && (c.created || 0) > now - 60 * 86400000) add(c, 2, '📝', 'بلا خطة بعد', 'plan', 'noplan');
    if (c.plan && !future) { var lt = wkLastTouch(c), days = Math.floor((now - lt) / 86400000); if (days >= fd) add(c, 2, '🔁', 'متابعة مستحقة — آخر تواصل قبل ' + days + ' يوماً ولا موعد قادم', 'appt', 'follow'); }
    if (typeof medAlerts === 'function') { var ma = medAlerts(c).filter(function (a) { return a.lvl > 1; }).length; if (ma && ((c.med || {}).labs || []).some(function (l) { return l.d >= wkAddDays(-60); })) add(c, 2, '🧪', ma + (ma === 1 ? ' تنبيه' : ' تنبيهات') + ' في تحاليل حديثة', 'med', 'lab'); }
  });
  var hid = wkHidden(); return out.filter(function (i) { return !hid[i.key]; }).sort(function (a, b) { return a.pri - b.pri || String(a.c ? a.c.name : '').localeCompare(String(b.c ? b.c.name : ''), 'ar'); });
}
function wkHidden() { try { var o = JSON.parse(localStorage.getItem('wk_hide') || '{}'); return o.d === wkDay() ? o.k || {} : {}; } catch (e) { return {}; } }
function wkHide(k) { try { var o = { d: wkDay(), k: wkHidden() }; o.k[k] = 1; localStorage.setItem('wk_hide', JSON.stringify(o)); } catch (e) { } }
// 1.36 عرض الأولويات كقائمة مهام (الاجتماع 11): أيقونة خطية وشارة حالة بلون الأولوية وزر «افتح الملف» صريح؛ نفس البنود والقواعد (wkItems) ونفس الإجراءات
var WK_KIND = [[/^a/, 'calendar', 'موعد اليوم'], [/^l/, 'calendar', 'حضور لم يُسجَّل'], [/^msg$/, 'message', 'رسائل'], [/^health$/, 'heart', 'صحي'], [/^send$/, 'send', 'لم تُرسل'], [/^low$/, 'activity', 'التزام'], [/^sym/, 'alert', 'أعراض'], [/^chg/, 'edit', 'طلب تعديل'], [/^off$/, 'utensils', 'خارج النظام'], [/^quiet$/, 'moon', 'لا يسجّل'], [/^fast$/, 'alert', 'نزول سريع'], [/^noplan$/, 'file', 'بلا خطة'], [/^follow$/, 'repeat', 'متابعة'], [/^lab$/, 'bell', 'تحاليل'], [/^req$/, 'inbox', 'طلبات']];
function wkKindOf(i) { var k = String(i.key).split(':').slice(1).join(':'), m = WK_KIND.filter(function (x) { return x[0].test(k); })[0]; return { ic: m ? m[1] : 'dot', lb: m ? m[2] : '', tone: k === 'lab' ? 's' : ['r', 'a', 'm'][i.pri] || 'm' }; }
function wkToday() {
  var it = wkItems(), n = it.length, show = WK.all ? it : it.slice(0, 8), fd = wkFollowDays(), ic = function (x) { return typeof IC === 'function' ? IC(x) : ''; };
  return '<section class="ucard wktodo zhcard"><div class="hxtop zhh"><h3>' + ic('sunrise') + ' من يحتاج اهتمامك اليوم؟' + (n ? ' <em class="hxnb">' + n + '</em>' : '') + '</h3><label class="small zhfol">المتابعة كل <select data-wkset="follow">' + [14, 21, 30, 45, 60, 90].map(function (d) { return '<option value="' + d + '"' + (d === fd ? ' selected' : '') + '>' + d + ' يوماً</option>'; }).join('') + '</select></label></div>'
    + (n ? '<div class="wkl">' + show.map(function (i) { var k = wkKindOf(i), nm = esc(i.c ? i.c.name || i.c.code : 'زنها'), go = 'data-a="wkGo" data-v="' + (i.c ? i.c.code : '') + '" data-t="' + i.tab + '"';
        return '<div class="wkit p' + i.pri + ' zt-' + k.tone + '"><span class="wkic" aria-hidden="true">' + ic(k.ic) + '</span><button class="wkgo" ' + go + '><b>' + nm + '</b><small>' + esc(i.txt) + '</small></button>' + (k.lb ? '<span class="zbdg">' + k.lb + '</span>' : '')
          + '<button class="sec sm wkop" ' + go + ' title="افتح" aria-label="افتح ' + nm + '">' + ic('chevron') + '</button><button class="sec sm wkx" data-a="wkHide" data-v="' + esc(i.key) + '" title="إخفاء حتى الغد" aria-label="إخفاء حتى الغد">✕</button></div>'; }).join('') + '</div>'
        + (n > 8 ? '<p class="zhmore"><button class="link" data-a="wkAll">' + (WK.all ? 'عرض أقل' : 'عرض الكل (' + n + ')') + '</button></p>' : '')
      : '<div class="zhempty">' + (window.Zizo && S.settings && S.settings.zzOn ? '<span class="zhzz sm" aria-hidden="true">' + Zizo.svg({ coat: 1, eyes: 'happy', mouth: 'laugh' }) + '</span>' : '') + '<p class="small">لا شيء عاجل اليوم 🎉 — المواعيد والرسائل والالتزام المنخفض والمتابعات المستحقة تظهر هنا تلقائياً.</p></div>') + '</section>';
}
// ---------- الإجراءات
function wkFind(code, id) { var c = S.clients.filter(function (x) { return x.code === code; })[0], a = c && (c.appts || []).filter(function (q) { return q.id === id; })[0]; return [c, a]; }
function wkRe() { if (S.view === 'appts' || (cur() && S.tab === 'appt') || (!cur() && S.view === 'client')) main(); wkRail(); }
Object.assign(A, {
  wkPick: function () { WK.pick = !WK.pick; main(); },
  wkSaveTpl: function () {
    var c = cur(); if (!c || !wkHas(c)) return;
    if (wkBank(c)) {
      var bn = prompt('اسم القالب:', 'بنك — ' + (c.ready.label || '')); if (!bn || !bn.trim()) return; var rd = wkClone(c.ready); delete rd.sentV; delete rd.ans;
      S.settings.tpls = wkTpls().concat([{ id: 't' + Date.now().toString(36), name: bn.trim().slice(0, 80), kind: wkKind(c), src: 'ready', kcal: 0, at: Date.now(), ready: rd, readyDoc: wkClone(c.readyDoc) }]);
      saveSettings(); main(); toast('⭐ حُفظ القالب «' + bn.trim() + '» — يظهر في «📋 القوالب» لأي عميل'); return;
    }
    var kc = wkKcal(c.plan), name = prompt('اسم القالب:', (c.kind === 'athlete' ? 'جرامات ' : '') + kc + ' سعرة' + (c.goal ? ' — ' + c.goal : ''));
    if (!name || !name.trim()) return; var p = wkClone(c.plan); delete p.client;
    S.settings.tpls = wkTpls().concat([{ id: 't' + Date.now().toString(36), name: name.trim().slice(0, 80), kind: wkKind(c), kcal: kc, meals: c.kind === 'athlete' ? (c.athMeals || []).length : c.meals, at: Date.now(), rx: wkRx(c), plan: p }]);
    saveSettings(); main(); toast('⭐ حُفظ القالب «' + name.trim() + '» — يظهر في «📋 ابدأ من قالب» لأي عميل');
  },
  wkDelTpl: function (v) { var t = wkTpls().filter(function (x) { return x.id === v; })[0]; if (!t || !confirm('حذف القالب «' + t.name + '»؟')) return; S.settings.tpls = wkTpls().filter(function (x) { return x.id !== v; }); saveSettings(); main(); },
  wkApply: function (v, el) { var c = cur(); if (!c) return; if (wkHas(c) && !confirm('استبدال الخطة الحالية؟ تُحفظ إصداراً يمكنك استرجاعه.')) return; wkApply(c, v, el.dataset.m).catch(function (e) { toast('⚠ ' + e.message); }); },
  appts: function () { S.view = 'appts'; S.cur = null; render(); },
  wkOpen: function (v) { A.pick(v).then(function () { S.tab = 'appt'; main(); }); },
  wkGo: function (v, el) { var t = el.dataset.t; if (!v) { A[t](); return; } if (t === 'chat') { A.cfChat(v); return; } A.pick(v).then(function () { S.tab = t; main(); }); },   // 0.94: الرسائل تفتح محادثة العميل في «شات زنها»
  wkHide: function (v) { wkHide(v); main(); },
  wkAll: function () { WK.all = !WK.all; main(); },
  wkIn: function (v) { WK.form = WK.form || {}; WK.form.d = wkAddDays(+v); main(); },
  wkAdd: function () {
    var f = WK.form || {}, c = S.view === 'appts' ? S.clients.filter(function (x) { return x.code === f.c; })[0] : cur(); f.d = wkNum(f.d); f.t = wkNum(f.t);
    if (!c) return toast('اختر العميل'); if (!/^\d{4}-\d{2}-\d{2}$/.test(f.d || '')) return toast('اختر تاريخ الموعد'); if (!/^\d{2}:\d{2}$/.test(f.t || '')) return toast('اختر وقت الموعد');
    var clash = S.clients.some(function (x) { return (x.appts || []).some(function (a) { return !a.st && a.d === f.d && a.t === f.t; }); });
    c.appts = (c.appts || []).concat([{ id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d: f.d, t: f.t, type: f.type || 'متابعة', note: String(f.note || '').trim().slice(0, 200), at: Date.now() }]);
    persist(c); WK.form = { d: wkAddDays(7), t: f.t, type: 'متابعة', note: '', c: '' }; wkRe(); toast('✓ أُضيف الموعد: ' + wkDate(f.d) + ' ' + f.t + (clash ? ' — ⚠ لديك موعد آخر في نفس الوقت' : ''));
  },
  wkSt: function (v, el) { var r = wkFind(el.dataset.c, v); if (!r[1]) return; r[1].st = el.dataset.s; persist(r[0]); wkRe(); if (el.dataset.s === 'done') toast('✓ سُجّل الحضور — سجّل القياسات من «🩺 الملف الطبي» وحدّد الموعد التالي'); },
  wkDel: function (v, el) { var r = wkFind(el.dataset.c, v); if (!r[1] || !confirm('حذف الموعد؟')) return; r[0].appts = r[0].appts.filter(function (a) { return a.id !== v; }); persist(r[0]); wkRe(); },
  wkHx: function (v, el) { var r = wkFind(el.dataset.c, v), c = r[0], a = r[1]; if (!a || !c.hx) return; var ts = Date.now(), t = wkWaText(c, a); hxSend(c, { t: 'msg', text: t, ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: t, ts: ts }]); a.hxAt = ts; persist(c); wkRe(); toast('📲 وصل التذكير إلى «زنها» مع إشعار'); }).catch(function (e) { toast('⚠ ' + e.message); }); },
  wkIcs: function (v, el) { var r = wkFind(el.dataset.c, v); if (r[1]) dlFile(new Blob([wkIcs(r[0], r[1])], { type: 'text/calendar' }), 'موعد_' + fileBase(r[0]) + '_' + r[1].d + '.ics'); }
});
document.addEventListener('input', function (e) { var t = e.target; if (t.dataset && t.dataset.wkf) { WK.form = WK.form || {}; WK.form[t.dataset.wkf] = t.value; } });
document.addEventListener('change', function (e) {
  var t = e.target; if (!t.dataset) return;
  if (t.dataset.wkf) { WK.form = WK.form || {}; WK.form[t.dataset.wkf] = t.value; }
  if (t.dataset.wkset === 'follow') { S.settings.work = Object.assign({}, S.settings.work, { follow: +t.value }); saveSettings(); main(); }
});
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-wkwa]'); if (!a) return; var id = a.getAttribute('data-wkwa'); S.clients.forEach(function (c) { (c.appts || []).forEach(function (q) { if (q.id === id) { q.waAt = Date.now(); persist(c); } }); }); });
(function (f) { planTab = function (c) { return wkBar(c) + f.apply(this, arguments); }; })(planTab);
(function (f) { main0 = function () { if (S.view === 'appts') { $('main').innerHTML = wkAgenda(); return; } return f.apply(this, arguments); }; })(main0);
(function (f) { render = function () { var r = f.apply(this, arguments); wkRail(); return r; }; })(render);
setInterval(function () { if (document.visibilityState !== 'hidden') wkTick(); }, 60000); setTimeout(wkTick, 2500);
window.DPApp.wk = { tick: wkTick, items: wkItems };                // للاختبارات
