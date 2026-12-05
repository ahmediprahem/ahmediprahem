// ================= 2.23 (طلب المالك): مفكرة المهام العائمة في «زنها Pro» — م١ + م٢ + م٣
// م١: لوحة زجاجية شفافة تُسحب لأي مكان (يُحفظ مكانها على الجهاز)، تتصغّر لأيقونة بعدد مهام اليوم، تبويبات (اليوم/القادمة/بلا موعد/المنتهية)،
//     إضافة سريعة تفهم «بكرة 10ص» و«الخميس» و«12/20»، وتعديل كل مهمة (تاريخ، ساعة، تذكير، تكرار، عميل، «في الزيارة الجاية»).
// م٢: الربط — ملاحظات العميل أعلى ملفه وتنبيه عند فتحه يوم الموعد، بطاقة «مهامي اليوم» في الرئيسية، المهام في «المواعيد»، زر «📝 ملاحظة» في رأس الشات، والجرس.
// م٣: التذكير — نغمة زنها المميزة (WebAudio، 3 نوتات) وبطاقة تنبيه وإشعار المتصفح، والتكرار (يومي/أسبوعي/شهري).
// التخزين: S.settings.todo (فيدخل النسخ الاحتياطي والمزامنة كالقوالب)؛ مكان اللوحة وحالتها في localStorage (zn_td).
var TD = { tab: 'today', edit: null, al: null, ui: null, cOpen: '', toldC: {} };
var TD_REM = [['', 'بلا تذكير'], ['0', 'في الموعد'], ['15', 'قبلها بربع ساعة'], ['60', 'قبلها بساعة'], ['1440', 'قبلها بيوم']];
var TD_REP = [['', 'لا يتكرر'], ['d', 'كل يوم'], ['w', 'كل أسبوع'], ['m', 'كل شهر']];
var TD_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function tdAll() { S.settings = S.settings || {}; if (!Array.isArray(S.settings.todo)) S.settings.todo = []; return S.settings.todo; }
function tdUi() { if (TD.ui) return TD.ui; var u = null; try { u = JSON.parse(localStorage.getItem('zn_td') || 'null'); } catch (e) { } TD.ui = u || { min: 1, x: null, y: null, snd: 1 }; return TD.ui; }
function tdUiSave() { try { localStorage.setItem('zn_td', JSON.stringify(TD.ui)); } catch (e) { } }
function tdSave() { var L = tdAll(), dn = L.filter(function (x) { return x.done; }); if (dn.length > 300) { dn.sort(function (a, b) { return a.done - b.done; }); var cut = dn.slice(0, dn.length - 300); S.settings.todo = L.filter(function (x) { return cut.indexOf(x) < 0; }); } saveSettings(); }
function tdCl(code) { return code ? S.clients.filter(function (c) { return c.code === code; })[0] || null : null; }
function tdNext(c) { var t = wkDay(); return c ? (c.appts || []).filter(function (a) { return !a.st && a.d >= t; }).sort(function (a, b) { return wkAt(a) - wkAt(b); })[0] || null : null; }
function tdWhen(x) { if (x.nv && x.c) { var a = tdNext(tdCl(x.c)); return a ? { d: a.d, tm: a.t || '', ap: 1 } : { d: '', tm: '', ap: 0 }; } return { d: x.d || '', tm: x.tm || '', ap: 0 }; }
function tdAt(x) { var w = tdWhen(x); return w.d ? new Date(w.d + 'T' + (w.tm || '09:00')).getTime() : 0; }
function tdNum(s) { return String(s || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }); }
function tdPad(n) { return ('0' + n).slice(-2); }
// الإضافة السريعة: «اتصل بمنى بكرة 10ص» ← نص + تاريخ + ساعة (ما لا يُفهم يبقى في النص)
function tdParse(raw) {
  var s = ' ' + tdNum(raw) + ' ', d = '', tm = '', now = new Date(), day = function (n) { return wkDay(Date.now() + n * 86400000); };
  var take = function (re, fn) { var m = re.exec(s); if (m) { fn(m); s = s.replace(m[0], ' '); return true; } return false; };
  take(/\s(بعد\s*بكر[ةه]|بعد\s*غد)\s/, function () { d = day(2); }) || take(/\s(بكر[ةه]|غداً?|غدا)\s/, function () { d = day(1); }) || take(/\s(النهارد[ةه]|اليوم|انهارد[ةه])\s/, function () { d = day(0); });
  if (!d) take(/\s(?:يوم\s+)?(ال)?(أحد|احد|اثنين|إثنين|اتنين|ثلاثاء|تلات|اربعاء|أربعاء|اربع|خميس|جمعة|جمعه|سبت)\s/, function (m) {
    var k = m[2], ix = /حد/.test(k) ? 0 : /ثنين|تنين/.test(k) ? 1 : /ثلاث|تلات/.test(k) ? 2 : /ربع/.test(k) ? 3 : /خميس/.test(k) ? 4 : /جمع/.test(k) ? 5 : 6, df = (ix - now.getDay() + 7) % 7 || 7; d = day(df); });
  if (!d) take(/\s(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?\s/, function (m) { var y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : now.getFullYear(), dd = +m[1], mm = +m[2]; if (mm > 12 && dd <= 12) { var q = dd; dd = mm; mm = q; } var cand = y + '-' + tdPad(mm) + '-' + tdPad(dd); if (!m[3] && cand < wkDay()) cand = (y + 1) + '-' + tdPad(mm) + '-' + tdPad(dd); d = cand; });
  take(/\s(?:الساعة|الساعه|س)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(ص|م|صباحاً?|صباحا|مساءً?|مساء|العصر|بالليل|الصبح|ظهراً?|ظهرا)(?=\s)/, function (m) { var h = +m[1], mi = m[2] ? +m[2] : 0, pm = /^(م|مساء|العصر|بالليل|ظهر)/.test(m[3]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; if (h < 24 && mi < 60) tm = tdPad(h) + ':' + tdPad(mi); })
    || take(/\s(?:الساعة|الساعه)\s*(\d{1,2})(?:[:.](\d{2}))?(?=\s)/, function (m) { var h = +m[1], mi = m[2] ? +m[2] : 0; if (h >= 1 && h <= 7) h += 12; if (h < 24 && mi < 60) tm = tdPad(h) + ':' + tdPad(mi); })
    || take(/\s(\d{1,2}):(\d{2})(?=\s)/, function (m) { if (+m[1] < 24 && +m[2] < 60) tm = tdPad(+m[1]) + ':' + m[2]; });
  if (tm && !d) d = (tdPad(now.getHours()) + ':' + tdPad(now.getMinutes())) < tm ? day(0) : day(1);
  return { t: String(raw).trim() === '' ? '' : s.replace(/\s+/g, ' ').trim() || String(raw).trim(), d: d, tm: tm };
}
function tdFmtD(d) { if (!d) return ''; var t = wkDay(); if (d === t) return 'النهارده'; if (d === wkAddDays(1)) return 'بكرة'; if (d === wkAddDays(-1)) return 'امبارح'; var x = new Date(d + 'T12:00'); return TD_DAYS[x.getDay()] + ' ' + x.getDate() + '/' + (x.getMonth() + 1); }
function tdFmtT(tm) { if (!tm) return ''; var h = +tm.slice(0, 2), m = tm.slice(3); return (h % 12 || 12) + (m !== '00' ? ':' + m : '') + (h < 12 ? 'ص' : 'م'); }
function tdBuckets() {
  var t = wkDay(), now = Date.now(), B = { late: [], today: [], up: [], none: [], done: [] };
  tdAll().forEach(function (x) { if (x.done) { B.done.push(x); return; } var w = tdWhen(x); if (!w.d) B.none.push(x); else if (w.d < t || (w.d === t && w.tm && tdAt(x) < now - 60000 && !w.ap)) (w.d < t ? B.late : B.today).push(x); else if (w.d === t) B.today.push(x); else B.up.push(x); });
  var by = function (a, b) { return tdAt(a) - tdAt(b) || a.ts - b.ts; }; B.late.sort(by); B.today.sort(by); B.up.sort(by); B.none.sort(function (a, b) { return b.ts - a.ts; }); B.done.sort(function (a, b) { return b.done - a.done; });
  return B;
}
function tdDue() { var B = tdBuckets(); return B.late.length + B.today.length; }
function tdRow(x, ctx) {
  var w = tdWhen(x), c = tdCl(x.c), late = !x.done && w.d && w.d < wkDay();
  var meta = (w.d ? '<span class="tdm' + (late ? ' late' : '') + '">' + IC('calendar') + esc(tdFmtD(w.d) + (w.tm ? ' ' + tdFmtT(w.tm) : '')) + '</span>' : x.nv ? '<span class="tdm">' + IC('calendar') + 'الزيارة الجاية (لا موعد بعد)</span>' : '')
    + (x.nv && w.d ? '<span class="tdm nv">الزيارة الجاية</span>' : '') + (x.rem !== '' && x.rem != null && w.d ? '<span class="tdm">' + IC('bell') + '</span>' : '') + (x.rep ? '<span class="tdm">↻ ' + esc(TD_REP.filter(function (r) { return r[0] === x.rep; })[0][1]) + '</span>' : '')
    + (c && ctx !== 'client' ? '<button class="tdm tdc" data-a="wkOpen" data-v="' + esc(c.code) + '">' + IC('user') + esc(c.name || c.code) + '</button>' : '');
  return '<li class="tdr' + (x.done ? ' done' : '') + (late ? ' late' : '') + '"><button class="tdck" data-a="tdDone" data-v="' + x.id + '" role="checkbox" aria-checked="' + !!x.done + '" aria-label="' + (x.done ? 'أرجعها' : 'خلصت') + ': ' + esc(x.t) + '">' + (x.done ? '✓' : '') + '</button>'
    + '<div class="tdb"><span class="tdt">' + esc(x.t) + '</span>' + (meta ? '<span class="tdms">' + meta + '</span>' : '') + '</div>'
    + '<button class="tdx" data-a="tdEdit" data-v="' + x.id + '" aria-label="تعديل: ' + esc(x.t) + '">' + IC('edit') + '</button></li>';
}
function tdForm() {
  var x = tdAll().filter(function (q) { return q.id === TD.edit; })[0] || { id: '', t: '', d: '', tm: '', rem: '', rep: '', c: TD.cOpen || '', nv: 0 }, o = function (L, v) { return L.map(function (r) { return '<option value="' + r[0] + '"' + (String(v == null ? '' : v) === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join(''); };
  var cs = S.clients.filter(function (c) { return !c.deleted; }).slice().sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || ''), 'ar'); });
  return '<div class="tdf" role="group" aria-label="' + (x.id ? 'تعديل المهمة' : 'مهمة جديدة') + '"><label class="tdl">المهمة<textarea id="tdf_t" rows="2" maxlength="300">' + esc(x.t) + '</textarea></label>'
    + '<label class="tdl">العميل (اختياري)<select id="tdf_c"><option value="">— بلا عميل —</option>' + cs.map(function (c) { return '<option value="' + esc(c.code) + '"' + (c.code === x.c ? ' selected' : '') + '>' + esc(c.name || c.code) + '</option>'; }).join('') + '</select></label>'
    + '<label class="tdchk"><input type="checkbox" id="tdf_nv"' + (x.nv ? ' checked' : '') + '> ملاحظة للزيارة الجاية (تتحرك مع موعده)</label>'
    + '<div class="tdg"><label class="tdl">اليوم<input type="date" id="tdf_d" value="' + esc(x.d || '') + '"></label><label class="tdl">الساعة<input type="time" id="tdf_tm" value="' + esc(x.tm || '') + '"></label></div>'
    + '<div class="tdg"><label class="tdl">التذكير<select id="tdf_rem">' + o(TD_REM, x.rem) + '</select></label><label class="tdl">التكرار<select id="tdf_rep">' + o(TD_REP, x.rep) + '</select></label></div>'
    + '<div class="tdfa"><button data-a="tdSaveF">حفظ</button><button class="sec" data-a="tdCancel">إلغاء</button>' + (x.id ? '<button class="sec tddel" data-a="tdDel" data-v="' + x.id + '">حذف</button>' : '') + '</div></div>';
}
function tdPanelHtml() {
  var B = tdBuckets(), u = tdUi(), L = TD.tab === 'today' ? B.late.concat(B.today) : B[TD.tab] || [], c = cur();
  var tabs = [['today', 'اليوم', B.late.length + B.today.length], ['up', 'القادمة', B.up.length], ['none', 'بلا موعد', B.none.length], ['done', 'المنتهية', B.done.length]];
  var empty = { today: 'مفيش مهام النهارده 🎉', up: 'مفيش مهام قادمة.', none: 'مفيش مهام من غير موعد.', done: 'لسه ماخلصتش مهام.' }[TD.tab];
  return '<div class="tdhd" data-tddrag="1"><span class="tdgrip" aria-hidden="true">⋮⋮</span><b>' + IC('checkCircle') + ' مهامي</b><span class="tdsp"></span>'
    + '<button class="tdib" data-a="tdSnd" aria-pressed="' + !!u.snd + '" aria-label="نغمة التذكير ' + (u.snd ? 'شغالة' : 'مقفولة') + '" title="نغمة التذكير">' + (u.snd ? '🔊' : '🔇') + '</button>'
    + ('Notification' in window && Notification.permission === 'default' ? '<button class="tdib" data-a="tdPerm" aria-label="فعّل إشعارات المتصفح" title="فعّل إشعارات المتصفح">' + IC('bell') + '</button>' : '')
    + '<button class="tdib" data-a="tdMin" aria-label="صغّر المفكرة" title="صغّر">—</button></div>'
    + (TD.edit != null ? tdForm() : '<div class="tdq"><input id="tdq" type="text" maxlength="300" autocomplete="off" placeholder="مهمة جديدة… (مثلاً: اتصل بمنى بكرة 10ص)" aria-label="مهمة جديدة — اكتب واضغط Enter"><button class="tdib" data-a="tdAddQ" aria-label="أضف">' + IC('plus') + '</button></div>'
      + (c && S.view === 'client' ? '<button class="tdctx" data-a="tdNew" data-v="' + esc(c.code) + '">' + IC('user') + ' ملاحظة لـ' + esc(c.name || c.code) + ' للزيارة الجاية</button>' : '')
      + '<div class="tdtabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" data-a="tdTab" data-v="' + t[0] + '" aria-selected="' + (TD.tab === t[0]) + '">' + t[1] + (t[2] ? ' <small>' + t[2] + '</small>' : '') + '</button>'; }).join('') + '</div>'
      + '<ul class="tdl0">' + (L.length ? L.map(function (x) { return tdRow(x); }).join('') : '<li class="tdempty">' + empty + '</li>') + '</ul>'
      + '<button class="tdmore" data-a="tdNew">' + IC('plus') + ' مهمة بالتفاصيل (يوم، ساعة، تذكير، عميل)</button>');
}
function tdEnsure() {
  if (!document.body || !S || !S.settings || S.mode === undefined) return; var u = tdUi(), p = document.getElementById('tdp'), f = document.getElementById('tdfab');
  if (!p) { p = document.createElement('section'); p.id = 'tdp'; p.className = 'tdp noprint'; p.setAttribute('aria-label', 'مفكرة المهام'); document.body.appendChild(p); }
  if (!f) { f = document.createElement('button'); f.id = 'tdfab'; f.className = 'tdfab noprint'; f.setAttribute('data-a', 'tdOpen'); f.setAttribute('data-tddrag', '1'); document.body.appendChild(f); }
  var n = tdDue(); f.innerHTML = IC('checkCircle') + '<span>مهامي</span>' + (n ? '<em>' + n + '</em>' : ''); f.setAttribute('aria-label', 'مفكرة المهام' + (n ? ' — ' + n + ' النهارده' : ''));
  var inChat = !!document.querySelector('.chwrap'); if (inChat && !TD.wasChat) TD.forced = 0; TD.wasChat = inChat;   // دخلت الشات ← تختفي اللوحة (إلا لو فتحتها من جوه الشات)
  p.hidden = !!u.min; f.hidden = !u.min; p.classList.toggle('forced', !!TD.forced); if (!u.min) { var foc = document.activeElement && document.activeElement.id === 'tdq', qv = (document.getElementById('tdq') || {}).value; p.innerHTML = tdPanelHtml(); var q = document.getElementById('tdq'); if (q && qv) q.value = qv; if (q && foc) q.focus(); }
  tdPlace(u.min ? f : p);
}
function tdPlace(el) {
  var u = tdUi(), W = window.innerWidth, H = window.innerHeight, r = el.getBoundingClientRect(), w = r.width || 300, h = r.height || 60;
  var x = u.x == null ? 16 : u.x, y = u.y == null ? H - h - 96 : u.y; x = Math.max(8, Math.min(W - w - 8, x)); y = Math.max(8, Math.min(H - h - 8, y));
  ['tdp', 'tdfab'].forEach(function (id) { var e = document.getElementById(id); if (e) { e.style.left = x + 'px'; e.style.top = y + 'px'; } });
}
// السحب: من رأس اللوحة أو الأيقونة المصغّرة (الضغط بلا حركة = فتح)
var TDG = null;
document.addEventListener('pointerdown', function (e) {
  var h = e.target.closest && e.target.closest('[data-tddrag]'); if (!h || e.button > 0 || (e.target.closest('button') && e.target.closest('button') !== h)) return;
  var el = h.id === 'tdfab' ? h : document.getElementById('tdp'), r = el.getBoundingClientRect(); TDG = { el: el, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, mv: 0 };
});
document.addEventListener('pointermove', function (e) {
  if (!TDG) return; if (!TDG.mv && Math.abs(e.clientX - TDG.x0) + Math.abs(e.clientY - TDG.y0) < 6) return; TDG.mv = 1; e.preventDefault();
  var u = tdUi(); u.x = e.clientX - TDG.dx; u.y = e.clientY - TDG.dy; tdPlace(TDG.el); TDG.el.classList.add('tddrag');
});
document.addEventListener('pointerup', function () { if (!TDG) return; var g = TDG; TDG = null; g.el.classList.remove('tddrag'); if (g.mv) { var r = g.el.getBoundingClientRect(), u = tdUi(); u.x = r.left; u.y = r.top; tdUiSave(); g.el.dataset.tdmoved = String(Date.now()); } });
document.addEventListener('click', function (e) { var f = e.target.closest && e.target.closest('#tdfab'); if (f && Date.now() - (+f.dataset.tdmoved || 0) < 400) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener('keydown', function (e) {
  if (e.target && e.target.id === 'tdq' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); A.tdAddQ(); }
  else if (e.target && e.target.id === 'tdf_t' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); A.tdSaveF(); }
  else if (e.key === 'Escape' && TD.edit != null && e.target && e.target.closest && e.target.closest('#tdp')) { TD.edit = null; tdEnsure(); }
});
window.addEventListener('resize', function () { var u = tdUi(); tdPlace(document.getElementById(u.min ? 'tdfab' : 'tdp') || document.body); });
function tdId() { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function tdAdd(o) { var x = { id: tdId(), t: String(o.t || '').slice(0, 300), d: o.d || '', tm: o.tm || '', rem: o.rem == null ? (o.tm ? '0' : '') : String(o.rem), rep: o.rep || '', c: o.c || '', nv: o.nv ? 1 : 0, done: 0, ts: Date.now() }; tdAll().push(x); tdSave(); tdRefresh(); return x; }
function tdRefresh() { tdEnsure(); try { if (S.view === 'appts' || (S.view === 'client' && !cur()) || cur()) main(); } catch (e) { } }
function tdNextD(d, rep) { var x = new Date((d || wkDay()) + 'T12:00'); if (rep === 'd') x.setDate(x.getDate() + 1); else if (rep === 'w') x.setDate(x.getDate() + 7); else if (rep === 'm') x.setMonth(x.getMonth() + 1); return wkDay(x.getTime()); }
Object.assign(A, {
  tdOpen: function () { var u = tdUi(); u.min = 0; tdUiSave(); TD.forced = 1; tdEnsure(); var q = document.getElementById('tdq'); if (q) q.focus(); },
  tdMin: function () { var u = tdUi(); u.min = 1; TD.edit = null; TD.forced = 0; tdUiSave(); tdEnsure(); var f = document.getElementById('tdfab'); if (f) f.focus(); },
  tdTab: function (v) { TD.tab = v; tdEnsure(); },
  tdAddQ: function () { var q = document.getElementById('tdq'), v = q ? q.value.trim() : ''; if (!v) { if (q) q.focus(); return; } var p = tdParse(v); tdAdd({ t: p.t || v, d: p.d, tm: p.tm, c: '' }); var q2 = document.getElementById('tdq'); if (q2) { q2.value = ''; q2.focus(); } TD.tab = p.d && p.d > wkDay() ? 'up' : p.d ? 'today' : 'none'; tdEnsure(); toast('✓ اتضافت' + (p.d ? ' — ' + tdFmtD(p.d) + (p.tm ? ' ' + tdFmtT(p.tm) : '') : '')); },
  tdNew: function (v) { var u = tdUi(); u.min = 0; tdUiSave(); TD.forced = 1; TD.edit = ''; TD.cOpen = v || ''; tdEnsure(); var nv = document.getElementById('tdf_nv'); if (nv && v) nv.checked = true; var t = document.getElementById('tdf_t'); if (t) t.focus(); },
  tdEdit: function (v) { var u = tdUi(); u.min = 0; tdUiSave(); TD.forced = 1; TD.edit = v; TD.cOpen = ''; tdEnsure(); var t = document.getElementById('tdf_t'); if (t) t.focus(); },
  tdCancel: function () { TD.edit = null; tdEnsure(); },
  tdSaveF: function () {
    var g = function (id) { var e = document.getElementById(id); return e ? (e.type === 'checkbox' ? e.checked : e.value) : ''; }, t = String(g('tdf_t')).trim(); if (!t) { toast('اكتب المهمة'); return; }
    var o = { t: t, d: g('tdf_d'), tm: g('tdf_tm'), rem: g('tdf_rem'), rep: g('tdf_rep'), c: g('tdf_c'), nv: g('tdf_nv') && g('tdf_c') ? 1 : 0 };
    if (g('tdf_nv') && !o.c) { toast('اختار العميل علشان تتربط بزيارته الجاية'); return; }
    var x = tdAll().filter(function (q) { return q.id === TD.edit; })[0];
    if (x) { Object.keys(o).forEach(function (k) { x[k] = o[k]; }); x.fk = 0; tdSave(); } else tdAdd(o);
    TD.edit = null; TD.tab = o.nv || o.d ? (tdWhen(x || o).d > wkDay() ? 'up' : tdWhen(x || o).d ? 'today' : 'none') : 'none'; tdRefresh(); toast('✓ اتحفظت');
  },
  tdDel: function (v) { if (!confirm('تحذف المهمة دي؟')) return; S.settings.todo = tdAll().filter(function (q) { return q.id !== v; }); TD.edit = null; tdSave(); tdRefresh(); },
  tdDone: function (v) {
    var x = tdAll().filter(function (q) { return q.id === v; })[0]; if (!x) return;
    if (x.done) { x.done = 0; } else { x.done = Date.now(); if (x.rep && !x.nv) { var w = tdWhen(x); tdAll().push({ id: tdId(), t: x.t, d: tdNextD(w.d, x.rep), tm: x.tm, rem: x.rem, rep: x.rep, c: x.c, nv: 0, done: 0, ts: Date.now() }); toast('✓ خلصت — والجاية ' + tdFmtD(tdNextD(w.d, x.rep))); } }
    if (TD.al && TD.al.id === v) A.tdAlX(); tdSave(); tdRefresh();
  },
  tdSnd: function () { var u = tdUi(); u.snd = u.snd ? 0 : 1; tdUiSave(); tdEnsure(); if (u.snd) tdChime(); },
  tdPerm: function () { try { Notification.requestPermission().then(function () { tdEnsure(); }); } catch (e) { } },
  tdAlX: function () { TD.al = null; var a = document.getElementById('tdal'); if (a) a.remove(); },
  tdSnooze: function (v) { var x = tdAll().filter(function (q) { return q.id === v; })[0]; if (x) { x.snz = Date.now() + 10 * 60000; tdSave(); } A.tdAlX(); toast('هفكّرك بعد 10 دقايق'); },
  tdNote: function (v) { A.tdNew(v); }
});
// ---------- م٣: نغمة زنها المميزة — ثلاث نوتات صاعدة (دو–مي–صول) بنبرة جرس، مختلفة عن أصوات الإشعارات العادية (لا ملف صوتي)
var TDAC = null;
function tdAc() { try { if (!TDAC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; TDAC = new C(); } if (TDAC.state === 'suspended') TDAC.resume(); return TDAC; } catch (e) { return null; } }
document.addEventListener('pointerdown', function () { if (!TDAC) tdAc(); }, { once: true });
function tdChime() {
  var ac = tdAc(); if (!ac) return; var t0 = ac.currentTime + 0.03, N = [1046.5, 1318.5, 1568.0, 2093.0];
  [0, 0.75].forEach(function (rep) { N.forEach(function (f, i) { if (i === 3 && rep) return; var at = t0 + rep + i * 0.13, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.01;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(i === 3 ? 0.1 : 0.2, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + (i === 3 ? 0.9 : 0.55));
    var g2 = ac.createGain(); g2.gain.value = 0.18; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(ac.destination); o.start(at); o2.start(at); o.stop(at + 1); o2.stop(at + 1); }); });
}
function tdFire(x) {
  var w = tdWhen(x), c = tdCl(x.c); TD.al = x;
  var a = document.getElementById('tdal'); if (!a) { a = document.createElement('div'); a.id = 'tdal'; a.className = 'tdal noprint'; a.setAttribute('role', 'alertdialog'); a.setAttribute('aria-label', 'تذكير'); document.body.appendChild(a); }
  a.innerHTML = '<span class="tdali" aria-hidden="true">⏰</span><div class="tdalb"><b>' + esc(x.t) + '</b><small>' + esc((w.d ? tdFmtD(w.d) + (w.tm ? ' ' + tdFmtT(w.tm) : '') : '') + (c ? ' • ' + (c.name || c.code) : '')) + '</small></div>'
    + '<div class="tdala"><button data-a="tdDone" data-v="' + x.id + '">✓ خلصت</button><button class="sec" data-a="tdSnooze" data-v="' + x.id + '">بعد 10 د</button>' + (c ? '<button class="sec" data-a="wkOpen" data-v="' + esc(c.code) + '">افتح الملف</button>' : '') + '<button class="sec" data-a="tdAlX" aria-label="إغلاق">✕</button></div>';
  if (tdUi().snd) tdChime();
  try { if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState === 'hidden') new Notification('⏰ ' + x.t, { body: (c ? (c.name || c.code) + ' • ' : '') + (w.tm ? tdFmtT(w.tm) : ''), tag: 'td-' + x.id, silent: true }); } catch (e) { }
}
function tdTick() {
  if (!S || !S.settings) return; var now = Date.now(), ch = 0;
  tdAll().forEach(function (x) {
    if (x.done) return;
    if (x.snz) { if (now >= x.snz) { x.snz = 0; ch = 1; tdFire(x); } return; }
    if (x.rem === '' || x.rem == null) return; var at = tdAt(x), w = tdWhen(x); var fire = at - (+x.rem || 0) * 60000;
    if (at && now >= fire && x.fk !== fire && now - fire < 6 * 3600000) { x.fk = fire; ch = 1; tdFire(x); }
  });
  if (ch) tdSave(); tdEnsure();
}
setInterval(function () { tdTick(); }, 20000); setTimeout(function () { tdTick(); }, 3000);
// ---------- م٢: الربط بالسيستم
// الجرس: المهام المتأخرة ومهام اليوم المستحقة
(function (f) { hqUrgent = function () { var L = f.apply(this, arguments) || [], now = Date.now(), B = tdBuckets(); B.late.concat(B.today.filter(function (x) { var a = tdAt(x); return a && a <= now + 3600000; })).slice(0, 6).forEach(function (x) { var c = tdCl(x.c); L.unshift({ pri: 0, ic: '📝', txt: x.t, c: c || null, tab: 'tdOpen' }); }); return L; }; })(hqUrgent);
// الرئيسية: بطاقة «مهامي النهارده» قبل «مواعيد اليوم»
(function (f) { homeGlass = function () { var h = f.apply(this, arguments), j = h.indexOf('<section class="ucard wktodo'); if (j < 0) { var i = h.indexOf(' مواعيد اليوم</h3>'); j = i > 0 ? h.lastIndexOf('<section class="zhcard">', i) : -1; } if (j < 0) return h; return h.slice(0, j) + tdHomeCard() + h.slice(j); }; })(homeGlass);
function tdHomeCard() {
  var B = tdBuckets(), L = B.late.concat(B.today);
  return '<section class="ucard zhcard tdhome"><div class="zhh"><h3>' + IC('checkCircle') + ' مهامي النهارده' + (L.length ? ' <em class="hxnb">' + L.length + '</em>' : '') + '</h3><button class="link" data-a="tdOpen">المفكرة</button></div>'
    + (L.length ? '<ul class="tdl0">' + L.slice(0, 6).map(function (x) { return tdRow(x); }).join('') + '</ul>' + (L.length > 6 ? '<button class="link" data-a="tdOpen">و' + (L.length - 6) + ' كمان…</button>' : '') : '<p class="small dim">مفيش مهام النهارده. اكتب مهمة في المفكرة العائمة.</p>') + '</section>';
}
// «المواعيد»: المهام بتواريخها (المتأخرة + أسبوعين) وإضافة مهمة ليوم معيّن
(function (f) { wkAgenda = function () { return tdAgenda() + f.apply(this, arguments); }; })(wkAgenda);
function tdAgenda() {
  var B = tdBuckets(), lim = wkAddDays(14), L = B.late.concat(B.today, B.up.filter(function (x) { return tdWhen(x).d <= lim; })), g = {};
  L.forEach(function (x) { var d = tdWhen(x).d; (g[d] = g[d] || []).push(x); });
  return '<div class="ucard tdag"><div class="tdagh"><h3>📝 مهامي (أسبوعين)</h3><button class="sec sm" data-a="tdNew">' + IC('plus') + ' مهمة ليوم معيّن</button></div>'
    + (L.length ? Object.keys(g).sort().map(function (d) { return '<h4 class="tdagd' + (d < wkDay() ? ' late' : '') + '">' + esc(d < wkDay() ? 'متأخرة — ' + tdFmtD(d) : tdFmtD(d)) + '</h4><ul class="tdl0">' + g[d].map(function (x) { return tdRow(x); }).join('') + '</ul>'; }).join('') : '<p class="small dim">مفيش مهام بتواريخ في الأسبوعين الجايين.</p>') + '</div>';
}
// ملف العميل: ملاحظاته ومهامه المفتوحة أعلى الصفحة، وتنبيه مرة في اليوم لو عنده موعد النهارده
function tdOfC(code) { return tdAll().filter(function (x) { return !x.done && x.c === code; }).sort(function (a, b) { return (tdAt(a) || 9e15) - (tdAt(b) || 9e15); }); }
(function (f) { main0 = function () {
  var r = f.apply(this, arguments), c = cur(); if (!c || S.view !== 'client') return r;
  var L = tdOfC(c.code), m = $('main'); if (m && (L.length || S.tab === 'appt')) {
    var a = tdNext(c), box = document.createElement('div'); box.className = 'tdcl noprint'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'ملاحظات ومهام العميل');
    box.innerHTML = '<div class="tdclh"><b>📝 ملاحظات ' + esc(c.name || '') + (a ? ' <small>• الزيارة الجاية ' + esc(tdFmtD(a.d) + (a.t ? ' ' + tdFmtT(a.t) : '')) + '</small>' : '') + '</b><button class="sec sm" data-a="tdNote" data-v="' + esc(c.code) + '">' + IC('plus') + ' ملاحظة للزيارة الجاية</button></div>' + (L.length ? '<ul class="tdl0">' + L.map(function (x) { return tdRow(x, 'client'); }).join('') + '</ul>' : '');
    m.insertBefore(box, m.firstChild);
  }
  var t = wkDay(), k = c.code + t; if (!TD.toldC[k] && L.some(function (x) { return x.nv; }) && (c.appts || []).some(function (a) { return a.d === t && !a.st; })) { TD.toldC[k] = 1; var n = L.filter(function (x) { return x.nv; }).length; setTimeout(function () { toast('📝 عندك ' + (n === 1 ? 'ملاحظة' : n + ' ملاحظات') + ' لزيارة ' + (c.name || c.code) + ' النهارده — شوفها فوق'); }, 600); }
  return r;
}; })(main0);
// الشات: زر «📝 ملاحظة» في رأس المحادثة ينشئ مهمة مربوطة بالعميل
(function (f) { chPage = function () { var h = f.apply(this, arguments); return h.replace(/(<button class="sec sm" data-a="czFile" data-v="([^"]+)" style="margin-inline-start:auto">فتح ملفه<\/button>)/, '<button class="sec sm" data-a="tdNote" data-v="$2" style="margin-inline-start:auto" aria-label="ملاحظة أو مهمة لهذا العميل">📝 ملاحظة</button><button class="sec sm" data-a="czFile" data-v="$2">فتح ملفه</button>'); }; })(chPage);
// تحديث اللوحة مع كل رسم للصفحة (أسماء العملاء، زر «ملاحظة لـ…»، العدّاد)
(function (f) { main = function () { var r = f.apply(this, arguments); try { tdEnsure(); } catch (e) { } return r; }; })(main);
setTimeout(function () { try { tdEnsure(); } catch (e) { } }, 1500);
document.addEventListener('change', function (e) { if (e.target && e.target.dataset && e.target.dataset.f === 'name' && !(e.target.closest && e.target.closest('#tdp'))) setTimeout(function () { try { tdEnsure(); } catch (er) { } }, 50); });   // اسم العميل اتغيّر ← «ملاحظة لـ…» بالاسم الجديد
window.TDAPI = { all: tdAll, parse: tdParse, tick: tdTick, buckets: tdBuckets, chime: tdChime, ui: tdUi, urgent: function () { return hqUrgent(); }, ring: function () { if (tdUi().snd) tdChime(); } };
