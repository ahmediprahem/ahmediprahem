// ================= 2.54 «مكتبة قوالب السوشيال» داخل «الإبداع والسوشيال»: المكتبة (بحث وفلاتر ومفضلة ومسودات) + المعاينة + محرر واحد على طريقة Canva لكل القوالب
// المحرر عام: لا يعرف قالبًا بعينه؛ يتعامل مع طبقات (نص/شكل/رسمة/صورة) يولّدها tools/social/compile.js ويرسمها soc_engine.js.
var SOCS = { q: '', f: { fam: '', sea: '', fmt: '', goal: '' }, tab: 'all', drafts: [], err: '', sheet: 0 };
var SOC_FAM = { edu: 'تثقيف غذائي عملي', faq: 'أسئلة شائعة وخرافة أم حقيقة', rec: 'وصفات مصرية وعربية', alt: 'بدائل ومقارنات', hab: 'عادات ومتابعة وانتصارات', gui: 'أدلة وقوائم للحفظ', int: 'محتوى تفاعلي', svc: 'خدمات العيادة والحجز', tst: 'قصص وآراء عملاء', sum: 'حصاد وملخصات', quo: 'اقتباسات ونُكت تغذية' };
var SOC_FMT = { post: 'بوست', carousel: 'كاروسيل', story: 'ستوري', reel: 'غلاف ريلز' };
var SOC_SEA = ['الشتاء', 'الصيف', 'الربيع', 'الخريف', 'رمضان', 'العيد', 'العودة للدراسة', 'طوال السنة'];
var SOC_GOAL = ['توعية', 'تفاعل', 'حجز'];
var SOC_REFS = { Z002: 'قاعدة الساعتين للأكل خارج التلاجة — USDA FSIS: «Danger Zone 40°F–140°F».', Z001: 'قراءة ملصق الحصة — FDA: «How to Understand and Use the Nutrition Facts Label»، وHarvard Nutrition Source.', Z003: 'حجم الحصة على الملصق — FDA: «Nutrition Facts Label»، وHarvard Nutrition Source.', Z026: 'مدة الحفظ في التلاجة — FoodSafety.gov: «Cold Food Storage Chart».' };
var SOC_SUM = { Z010: 1, Z065: 1, Z097: 1, Z099: 1 };
var SOC_FD = { kicker: 'الكيكر', title: 'العنوان', sub: 'الوصف', p: 'النص', h: 'عنوان', n: 'رقم', box: 'مربع الحل', foot: 'السطر الأخير', note: 'ملاحظة', verdict: 'الخلاصة', q: 'السؤال', aH: 'عنوان الإجابة', ans: 'الإجابة', who: 'الاسم', meta: 'تفاصيل', big: 'الرقم الكبير', myth: 'الخرافة', fact: 'الحقيقة', cta: 'الدعوة', stamp: 'الختم', from: 'المصدر', vs: 'الفاصل', ep: 'الحلقة', ini: 'الحرف' };
function socNorm(s) { return String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\s+/g, ' ').trim(); }
var SOC_SYN = [['لانش بوكس', 'صندوق الغدا', 'علبه الاكل', 'علبه الغدا', 'لانش', 'lunch box'], ['ميه', 'مياه', 'ماء', 'مايه'], ['عيش', 'خبز'], ['فطار', 'فطور', 'افطار'], ['عشا', 'عشاء'], ['غدا', 'غداء'], ['سحور', 'السحور'], ['رجيم', 'دايت', 'ريجيم', 'نظام', 'تخسيس'], ['شوربه', 'شوربة', 'حساء'], ['حلو', 'حلويات', 'سكريات'], ['رياضه', 'تمرين', 'جيم'], ['سكر', 'سكري'], ['اطفال', 'عيال', 'ولاد', 'مدرسه']].map(function (g) { return g.map(socNorm); });
function socTerms(q) { var n = socNorm(q); if (!n) return []; var out = [[n]]; SOC_SYN.forEach(function (g) { g.forEach(function (w) { if (n.indexOf(w) > -1) g.forEach(function (x) { if (x !== w) out.push([n.split(w).join(x)]); }); }); }); return out.map(function (x) { return x[0]; }); }
function socSeasonNow() { var m = new Date().getMonth(); return m === 11 || m < 2 ? 'الشتاء' : m < 5 ? 'الربيع' : m < 8 ? 'الصيف' : 'الخريف'; }
function socLS(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
function socLSs(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function socTpl(id) { return SOC.lib ? SOC.lib.tpl.filter(function (t) { return t.id === id; })[0] : null; }
function socSize(t, sq) { return sq ? [1080, 1080] : t.fmt === 'story' || t.fmt === 'reel' ? [1080, 1920] : [1080, 1350]; }
function socText(t) { if (t._tx != null) return t._tx; var s = [t.title, (t.tags || []).join(' '), SOC_FAM[t.fam], (t.seasons || []).join(' '), t.goal]; t.frames.forEach(function (f) { f.L.forEach(function (L) { if (L.k === 'text' && !L.role) s.push((L.runs || []).map(function (r) { return r.t; }).join('')); }); }); return (t._tx = socNorm(s.join(' '))); }
function socSearch() {
  var L = SOC.lib.tpl.slice(), T = socTerms(SOCS.q), f = SOCS.f, fav = socLS('soc_fav', []), rec = socLS('soc_recent', []), ram = /رمضان|سحور/.test(SOCS.q);
  if (SOCS.tab === 'fav') L = L.filter(function (t) { return fav.indexOf(t.id) > -1; });
  if (SOCS.tab === 'recent') L = rec.map(socTpl).filter(Boolean);
  L = L.filter(function (t) { return (!f.fam || t.fam === f.fam) && (!f.sea || (t.seasons || []).indexOf(f.sea) > -1) && (!f.fmt || t.fmt === f.fmt) && (!f.goal || t.goal === f.goal); });
  if (!T.length) return L;
  var sc = L.map(function (t) { var s = 0, ti = socNorm(t.title), tg = socNorm((t.tags || []).join(' ')), all = socText(t); T.forEach(function (q, i) { var w = i ? 0.8 : 1; q.split(' ').forEach(function (p) { if (p.length < 2) return; if (ti.indexOf(p) > -1) s += 5 * w; if (tg.indexOf(p) > -1) s += 4 * w; if (all.indexOf(p) > -1) s += 1 * w; }); });
    if (!ram && (t.seasons || []).indexOf('رمضان') > -1 && (t.seasons || []).length === 1) s *= 0.5; return [t, s]; }).filter(function (x) { return x[1] > 0; });
  sc.sort(function (a, b) { return b[1] - a[1]; }); return sc.map(function (x) { return x[0]; });
}
// ---------- المسودات (IndexedDB)، والمفضلة وآخر ما استُخدم (localStorage)
var SOCDB = (function () { var dbp = null; function db() { return dbp || (dbp = new Promise(function (res, rej) { var r = indexedDB.open('zenha_soc', 1); r.onupgradeneeded = function () { r.result.createObjectStore('d', { keyPath: 'id' }); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { dbp = null; rej(r.error); }; })); }
  function tx(m, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('d', m), q = fn(t.objectStore('d')); t.oncomplete = function () { res(q && q.result); }; t.onerror = function () { rej(t.error); }; }); }); }
  return { all: function () { return tx('readonly', function (s) { return s.getAll(); }); }, put: function (o) { return tx('readwrite', function (s) { return s.put(o); }); }, del: function (id) { return tx('readwrite', function (s) { return s.delete(id); }); } }; })();
function socDrafts() { return SOCDB.all().then(function (L) { SOCS.drafts = (L || []).sort(function (a, b) { return b.upd - a.upd; }); return SOCS.drafts; }, function () { return SOCS.drafts; }); }
// ---------- هوية العيادة على التصميم
function socBrandDef() { var b = BR(), k = typeof kitCfg === 'function' ? kitCfg() : {}, nm = b.specialist || b.clinic || '';
  return { name: nm || 'اسم الأخصائي', clinic: b.specialist ? (b.clinic || '') : '', handle: (k.link || '').replace(/^https?:\/\//, '').slice(0, 40), ini: (typeof initial === 'function' ? initial(nm || 'ز') : (nm || 'ز').charAt(0)), logo: !!S.settings.logo }; }
function socBrandCtx(d) { var b = d.brand || socBrandDef(); return { name: b.name, clinic: b.clinic, handle: b.handle, ini: b.ini, logo: b.logo && S.settings.logo ? S.settings.logo : null }; }
function socPalOf(d) { return typeof d.pal === 'object' ? d.pal : SOC.pal(d.pal || 'zenha'); }
// ألوان العيادة فوق لوحة القالب، مع تصحيح التباين (٤٫٥:١ للمتن على الأقل)
function socClinicPal(base) { var k = kitCfg(), P = JSON.parse(JSON.stringify(base)), notes = []; P.a1 = k.c1; P.a2 = k.c2;
  P.on1 = SOC.contrast('#ffffff', P.a1) >= SOC.contrast(P.ink, P.a1) ? '#ffffff' : P.ink;
  if (SOC.contrast(P.on1, P.a1) < 4.5) { var f = SOC.fixContrast(P.a1, P.on1, 4.5); notes.push('لون عيادتك الأساسي ' + P.a1 + ' اتعدّل لأقرب درجة مقروءة ' + f); P.a1 = f; }
  var r = parseInt(P.a2.slice(1, 3), 16), g = parseInt(P.a2.slice(3, 5), 16), b = parseInt(P.a2.slice(5, 7), 16); P.hl = 'rgba(' + r + ',' + g + ',' + b + ',.4)'; P._clinic = 1; return { pal: P, notes: notes }; }
function socContrastRows(P) { return [['النص على الخلفية', P.ink, P.bg], ['النص على اللون الأساسي', P.on1, P.a1], ['نص البطاقات', P.ci || P.ink, P.card]].map(function (r) { var c = SOC.contrast(r[1], r[2]); return { lab: r[0], c: c, ok: c >= 4.5, fg: r[1], bg: r[2] }; }); }
// ---------- تصميم جديد من قالب (نسخة خاصة بالعيادة؛ القالب الأصلي لا يتغير)
var SOC_UID = 0; function socUid() { return 'l' + Date.now().toString(36) + (SOC_UID++); }
function socNewDesign(t, sq) { var sz = socSize(t, sq), fr = sq && t.sqf ? [t.sqf] : t.frames;
  return { id: 'd' + Date.now().toString(36), tid: t.id, tver: t.ver, name: t.title, fmt: sq ? 'post' : t.fmt, fam: t.fam, sq: !!sq, size: sz, pal: t.pal, brand: socBrandDef(), consent: '', upd: Date.now(),
    pages: fr.map(function (f) { return { id: socUid(), bg: f.bg, L: JSON.parse(JSON.stringify(f.L)).map(function (L) { L.id = socUid(); return L; }) }; }) }; }
function socPageOf(d, i) { return { w: d.size[0], h: d.size[1], bg: d.pages[i].bg, L: d.pages[i].L }; }
function socCtx(d, i, guides) { return { pal: socPalOf(d), brand: socBrandCtx(d), guides: guides, i: i, n: d.fmt === 'carousel' ? d.pages.length : 0 }; }
// ---------- المصغرات: تُرسم من المحرك نفسه عند ظهورها فقط
var SOCTH = { q: [], busy: 0, io: null };
function socThumbRun() { if (SOCTH.busy) return; var c = SOCTH.q.shift(); if (!c) return; if (!document.contains(c)) return socThumbRun(); SOCTH.busy = 1;
  var id = c.getAttribute('data-soct'), di = c.getAttribute('data-socd'), d, t;
  if (di) d = SOCS.drafts.filter(function (x) { return x.id === di; })[0]; else { t = socTpl(id); d = t ? socNewDesign(t, c.hasAttribute('data-sq')) : null; }
  if (!d) { SOCTH.busy = 0; return socThumbRun(); }
  var pi = +(c.getAttribute('data-p') || 0), k = c.width / d.size[0];
  SOC.renderPage(socPageOf(d, Math.min(pi, d.pages.length - 1)), socCtx(d, pi, 0), k).then(function (cv) { var g = c.getContext('2d'); g.drawImage(cv, 0, 0); c.classList.add('ok'); SOCTH.busy = 0; setTimeout(socThumbRun, 0); }, function () { SOCTH.busy = 0; socThumbRun(); });
}
function socThumbs(root) { var L = (root || document).querySelectorAll('canvas[data-soct]:not(.ok):not(.qd)');
  if (!SOCTH.io && 'IntersectionObserver' in window) SOCTH.io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { SOCTH.io.unobserve(e.target); SOCTH.q.push(e.target); } }); socThumbRun(); }, { rootMargin: '300px' });
  [].forEach.call(L, function (c) { c.classList.add('qd'); if (SOCTH.io) SOCTH.io.observe(c); else SOCTH.q.push(c); }); socThumbRun(); }
// ---------- صفحة المكتبة
function socCard(t, sq) { var fav = socLS('soc_fav', []).indexOf(t.id) > -1, sz = socSize(t, sq), w = 270, h = Math.round(w * sz[1] / sz[0]), n = t.frames.length;
  return '<div class="soccard"><button type="button" class="socopen" data-a="socPrev" data-v="' + t.id + '" aria-label="معاينة «' + esc(t.title) + '»"><span class="socth" style="aspect-ratio:' + sz[0] + '/' + sz[1] + '"><canvas data-soct="' + t.id + '" width="' + w + '" height="' + h + '" aria-hidden="true"></canvas><em class="socbadge">' + SOC_FMT[t.fmt] + (n > 1 ? ' • ' + SOC.ar(n) : '') + '</em></span>'
    + '<b>' + esc(t.title) + '</b><small>' + esc(SOC_FAM[t.fam] || '') + ' • ' + esc((t.seasons || [])[0] || '') + '</small></button>'
    + '<button type="button" class="socfav' + (fav ? ' on' : '') + '" data-a="socFav" data-v="' + t.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'إزالة من المفضلة' : 'أضف للمفضلة') + '">' + (fav ? '♥' : '♡') + '</button></div>'; }
function socDraftCard(d) { var sz = d.size, w = 270, h = Math.round(w * sz[1] / sz[0]);
  return '<div class="soccard"><button type="button" class="socopen" data-a="socEdit" data-v="' + d.id + '" aria-label="افتح مسودة «' + esc(d.name) + '»"><span class="socth" style="aspect-ratio:' + sz[0] + '/' + sz[1] + '"><canvas data-soct="" data-socd="' + d.id + '" width="' + w + '" height="' + h + '" aria-hidden="true"></canvas><em class="socbadge">مسودة</em></span><b>' + esc(d.name) + '</b><small>' + esc(new Date(d.upd).toLocaleDateString('ar-EG')) + '</small></button>'
    + '<button type="button" class="socfav" data-a="socDelDraft" data-v="' + d.id + '" aria-label="حذف مسودة «' + esc(d.name) + '»">✕</button></div>'; }
function socSel(k, lab, opts) { return '<label class="socsel"><span>' + lab + '</span><select data-socf="' + k + '"><option value="">' + lab + ': الكل</option>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (SOCS.f[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
function socFilters() { return socSel('fam', 'الموضوع', Object.keys(SOC_FAM).map(function (k) { return [k, SOC_FAM[k]]; })) + socSel('sea', 'الموسم', SOC_SEA.map(function (s) { return [s, s]; })) + socSel('fmt', 'الصيغة', Object.keys(SOC_FMT).map(function (k) { return [k, SOC_FMT[k]]; })) + socSel('goal', 'الهدف', SOC_GOAL.map(function (g) { return [g, g]; })); }
function socNFil() { var f = SOCS.f; return ['fam', 'sea', 'fmt', 'goal'].filter(function (k) { return f[k]; }).length; }
function socResults() {
  if (SOCS.err) return '<div class="socempty"><p>⚠ ' + esc(SOCS.err) + '</p><button type="button" class="socbtn" data-a="socRetry">حاول تاني</button></div>';
  if (!SOC.lib) return '<div class="socgrid socskel">' + new Array(9).join('<div class="soccard"><span class="socth"></span><b></b></div>') + '</div><p class="socload" role="status">بنحمّل المكتبة…</p>';
  if (SOCS.tab === 'drafts') return SOCS.drafts.length ? '<p class="soccount"><b>' + SOC.ar(SOCS.drafts.length) + ' مسودة</b></p><div class="socgrid">' + SOCS.drafts.map(socDraftCard).join('') + '</div>' : '<div class="socempty"><p>مفيش مسودات لسه. أي قالب تفتحه وتعدّل فيه بيتحفظ هنا لوحده.</p></div>';
  var L = socSearch(), q = SOCS.q.trim(), nf = socNFil(), sea = socSeasonNow(), sug = '';
  if (!q && !nf && SOCS.tab === 'all') { var S2 = SOC.lib.tpl.filter(function (t) { return (t.seasons || []).indexOf(sea) > -1; }).slice(0, 8); if (S2.length) sug = '<section class="socsug" aria-labelledby="socsugh"><h3 id="socsugh">مقترح للموسم: ' + sea + '</h3><div class="socrow">' + S2.map(function (t) { return socCard(t); }).join('') + '</div></section>'; }
  var head = '<p class="soccount" role="status"><b>' + SOC.ar(L.length) + ' قالب</b>' + (nf || q ? ' • <button type="button" class="soclink" data-a="socClear">مسح البحث والفلاتر</button>' : '') + '</p>';
  if (!L.length) return head + '<div class="socempty"><p>مفيش قالب بالكلمة دي' + (nf ? ' مع الفلاتر المختارة' : '') + '.</p>' + (nf ? '<button type="button" class="socbtn" data-a="socClearF">وسّع البحث: شيل الفلاتر</button> ' : '') + '<button type="button" class="socbtn sec" data-a="socBlank">ابدأ تصميم فاضي بالموضوع ده</button></div>';
  return sug + head + '<div class="socgrid">' + L.map(function (t) { return socCard(t); }).join('') + '</div>';
}
function socLibPage() {
  var fav = socLS('soc_fav', []).length, rec = socLS('soc_recent', []).length, tab = function (k, lab, n) { return '<button type="button" role="tab" aria-selected="' + (SOCS.tab === k) + '" class="' + (SOCS.tab === k ? 'on' : '') + '" data-a="socTab" data-v="' + k + '">' + lab + (n ? ' <em>' + SOC.ar(n) + '</em>' : '') + '</button>'; };
  return '<div class="soc" id="soc"><div class="sochd"><h2>مكتبة القوالب</h2><div class="soctabs" role="tablist" aria-label="عرض">' + tab('all', 'كل القوالب') + tab('fav', '♡ المفضلة', fav) + tab('drafts', '✎ المسودات', SOCS.drafts.length) + tab('recent', '⟲ آخر ما استُخدم', rec) + '</div></div>'
    + '<div class="socbar"><label class="socq"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 16l5 5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0"/></svg><input id="socq" type="search" autocomplete="off" aria-label="ابحث في القوالب" placeholder="دوّر بموضوع: شوربة، لانش بوكس، رمضان، مية…" value="' + esc(SOCS.q) + '"></label>'
    + '<div class="socfil" role="group" aria-label="الفلاتر">' + socFilters() + '</div><button type="button" class="socfbtn" data-a="socFSheet" aria-haspopup="dialog">الفلاتر' + (socNFil() ? ' (' + SOC.ar(socNFil()) + ')' : '') + '</button></div>'
    + '<div id="socres">' + socResults() + '</div>'
    + '<div class="socov" id="socov" hidden><section class="socdlg" role="dialog" aria-modal="true" aria-labelledby="socdt"><div class="socdh"><h2 id="socdt"></h2><button type="button" class="socx" data-a="socCloseDlg" aria-label="إغلاق">✕</button></div><div id="socdc"></div></section></div></div>';
}
function socRefresh() { var r = $('#socres'); if (r) { r.innerHTML = socResults(); socThumbs(r); } var b = $('#soc .socfbtn'); if (b) b.textContent = 'الفلاتر' + (socNFil() ? ' (' + SOC.ar(socNFil()) + ')' : ''); try { sessionStorage.setItem('soc_state', JSON.stringify({ q: SOCS.q, f: SOCS.f, tab: SOCS.tab })); } catch (e) {} }
function socHydrate() {
  try { var st = JSON.parse(sessionStorage.getItem('soc_state') || 'null'); if (st && !SOCS._st) { SOCS.q = st.q || ''; SOCS.f = st.f || SOCS.f; SOCS.tab = st.tab || 'all'; var q = $('#socq'); if (q) q.value = SOCS.q; } SOCS._st = 1; } catch (e) {}
  socDrafts().then(function () { var t = $('#soc [data-v="drafts"] em'); if (!t && SOCS.drafts.length) { var b = $('#soc [data-v="drafts"]'); if (b) b.innerHTML = '✎ المسودات <em>' + SOC.ar(SOCS.drafts.length) + '</em>'; } if (SOCS.tab === 'drafts') socRefresh(); });
  if (SOC.lib) { socRefresh(); return; }
  SOC.load().then(function () { SOCS.err = ''; socRefresh(); if (SOCS.open) { var o = SOCS.open; SOCS.open = null; A.socPrev(o); } }, function () { SOCS.err = 'تعذّر تحميل المكتبة. اتأكد من الاتصال بالإنترنت.'; socRefresh(); });
}
// ---------- نافذة المكتبة (معاينة، فلاتر الجوال)
function socDlg(title, html) { var ov = $('#socov'); if (!ov) return; if (ov.hidden) SOCS.ret = document.activeElement; $('#socdt').textContent = title; $('#socdc').innerHTML = html; ov.hidden = false; document.body.classList.add('kxlock'); var c = ov.querySelector('.socx'); if (c) c.focus(); socThumbs(ov); }
function socDlgClose() { var ov = $('#socov'); if (!ov || ov.hidden) return; ov.hidden = true; document.body.classList.remove('kxlock'); var r = SOCS.ret; SOCS.ret = null; if (r && document.contains(r)) r.focus(); }
function socNotes(t) { var h = ''; if (SOC_REFS[t.id]) h += '<p class="socnote ref">ⓘ معلومة محتاجة مرجع: ' + esc(SOC_REFS[t.id]) + ' راجعها قبل النشر.</p>';
  if (t.fam === 'tst') h += '<p class="socnote warn">♡ القالب ده لرأي عميل: لازم تختار رأي صاحبه موافق على نشره، والتصدير يتقفل لو الموافقة اتسحبت.</p>';
  if (SOC_SUM[t.id]) h += '<p class="socnote warn">الأرقام في القالب أمثلة. اكتب أرقام عيادتك الحقيقية من تقارير زنها (من غير أسماء) قبل النشر.</p>';
  if (t.frames.some(function (f) { return f.L.some(function (L) { return L.guide; }); })) h += '<p class="socnote">مكان ملصق التصويت بيظهر في المحرر بس. ضيف الملصق من إنستجرام بعد ما ترفع الستوري.</p>';
  return h; }
function socPrevHtml(t) { var sz = socSize(t), w = 540, h = Math.round(w * sz[1] / sz[0]), fav = socLS('soc_fav', []).indexOf(t.id) > -1;
  return '<div class="socpv"><div class="socpvbig"><canvas data-soct="' + t.id + '" data-p="0" width="' + w + '" height="' + h + '" id="socpvc" aria-label="معاينة الشريحة الأولى"></canvas></div>'
    + (t.frames.length > 1 ? '<div class="socpvs" role="group" aria-label="الشرائح">' + t.frames.map(function (f, i) { return '<button type="button" class="' + (i ? '' : 'on') + '" data-a="socPvSlide" data-v="' + i + '" aria-label="الشريحة ' + SOC.ar(i + 1) + '"><canvas data-soct="' + t.id + '" data-p="' + i + '" width="108" height="' + Math.round(108 * sz[1] / sz[0]) + '"></canvas></button>'; }).join('') + '</div>' : '')
    + '<div class="socpvi"><p class="socmeta">' + esc(SOC_FAM[t.fam] || '') + ' • ' + SOC_FMT[t.fmt] + (t.frames.length > 1 ? ' ' + SOC.ar(t.frames.length) + ' شرائح' : '') + ' • الهدف: ' + esc(t.goal || '') + ' • ' + esc((t.seasons || []).join('، ')) + '</p>' + socNotes(t)
    + '<div class="socpva"><button type="button" class="socbtn" data-a="socUse" data-v="' + t.id + '">استخدم القالب</button>' + (t.sqf ? '<button type="button" class="socbtn sec" data-a="socUseSq" data-v="' + t.id + '">نسخة مربعة ١:١</button>' : '') + '<button type="button" class="socbtn sec" data-a="socFav" data-v="' + t.id + '" aria-pressed="' + fav + '">' + (fav ? '♥ في المفضلة' : '♡ أضف للمفضلة') + '</button></div></div></div>'; }
Object.assign(A, {
  socTab: function (v) { SOCS.tab = v; [].forEach.call(document.querySelectorAll('#soc .soctabs button'), function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); if (v === 'drafts') socDrafts().then(socRefresh); else socRefresh(); },
  socClear: function () { SOCS.q = ''; SOCS.f = { fam: '', sea: '', fmt: '', goal: '' }; var q = $('#socq'); if (q) q.value = ''; [].forEach.call(document.querySelectorAll('#soc [data-socf]'), function (s) { s.value = ''; }); socRefresh(); if (q) q.focus(); },
  socClearF: function () { SOCS.f = { fam: '', sea: '', fmt: '', goal: '' }; [].forEach.call(document.querySelectorAll('#soc [data-socf]'), function (s) { s.value = ''; }); socRefresh(); },
  socRetry: function () { SOCS.err = ''; socRefresh(); socHydrate(); },
  socFav: function (v) { var L = socLS('soc_fav', []), i = L.indexOf(v); if (i > -1) L.splice(i, 1); else L.unshift(v); socLSs('soc_fav', L); var on = i < 0;
    [].forEach.call(document.querySelectorAll('[data-a="socFav"][data-v="' + v + '"]'), function (b) { b.setAttribute('aria-pressed', on); if (b.classList.contains('socfav')) { b.classList.toggle('on', on); b.textContent = on ? '♥' : '♡'; b.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'أضف للمفضلة'); } else b.textContent = on ? '♥ في المفضلة' : '♡ أضف للمفضلة'; });
    var e = $('#soc [data-v="fav"]'); if (e) e.innerHTML = '♡ المفضلة' + (L.length ? ' <em>' + SOC.ar(L.length) + '</em>' : ''); toast(on ? '♥ اتضاف للمفضلة' : 'اتشال من المفضلة'); },
  socPrev: function (v) { var t = socTpl(v); if (!t) { SOCS.open = v; return; } socDlg(t.title, socPrevHtml(t)); },
  socPvSlide: function (v) { var c = $('#socpvc'); if (!c) return; c.setAttribute('data-p', v); c.classList.remove('ok', 'qd'); c.getContext('2d').clearRect(0, 0, c.width, c.height); [].forEach.call(document.querySelectorAll('.socpvs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === String(v)); }); socThumbs($('#socov')); },
  socCloseDlg: function () { socDlgClose(); },
  socFSheet: function () { socDlg('الفلاتر', '<div class="socfsheet">' + socFilters() + '</div><div class="socpva"><button type="button" class="socbtn" data-a="socCloseDlg">اعرض ' + SOC.ar(SOC.lib ? socSearch().length : 0) + ' قالب</button><button type="button" class="socbtn sec" data-a="socClearF">مسح الفلاتر</button></div>'); },
  socUse: function (v) { var t = socTpl(v); if (!t) return; socDlgClose(); socOpenEditor(socNewDesign(t, 0)); },
  socUseSq: function (v) { var t = socTpl(v); if (!t) return; socDlgClose(); socOpenEditor(socNewDesign(t, 1)); },
  socEdit: function (v) { var d = SOCS.drafts.filter(function (x) { return x.id === v; })[0]; if (d) socOpenEditor(JSON.parse(JSON.stringify(d))); },
  socDelDraft: function (v) { var d = SOCS.drafts.filter(function (x) { return x.id === v; })[0]; if (!d || !confirm('حذف مسودة «' + d.name + '»؟')) return; SOCDB.del(v).then(socDrafts).then(function () { socRefresh(); toast('اتحذفت المسودة'); }); },
  socBlank: function () { var t = SOC.lib.tpl.filter(function (x) { return x.id === 'Z004'; })[0] || SOC.lib.tpl[0], d = socNewDesign(t, 0); d.name = SOCS.q.trim() || 'تصميم جديد'; d.tid = ''; d.pages = [{ id: socUid(), bg: '@bg', L: [{ id: socUid(), k: 'text', x: 76, y: 420, w: 928, h: 230, runs: [{ t: d.name }], f: 'Alexandria', wt: 800, s: 92, c: '@ink', lh: 112, al: 'right', ly: 0, lines: 2 }].concat(d.pages[0].L.filter(function (L) { return L.role; })) }]; socOpenEditor(d); }
});
document.addEventListener('input', function (e) { var t = e.target; if (!t) return; if (t.id === 'socq') { SOCS.q = t.value; clearTimeout(SOCS.qt); SOCS.qt = setTimeout(socRefresh, 160); } });
document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-socf')) { SOCS.f[t.getAttribute('data-socf')] = t.value; [].forEach.call(document.querySelectorAll('[data-socf="' + t.getAttribute('data-socf') + '"]'), function (s) { s.value = t.value; }); socRefresh(); var b = $('#socov .socpva .socbtn'); if (b && b.getAttribute('data-a') === 'socCloseDlg') b.textContent = 'اعرض ' + SOC.ar(socSearch().length) + ' قالب'; } });
document.addEventListener('click', function (e) { var ov = $('#socov'); if (ov && !ov.hidden && e.target === ov) socDlgClose(); });
document.addEventListener('keydown', function (e) { var ov = $('#socov'); if (!ov || ov.hidden || $('#soced')) return; if (e.key === 'Escape') { e.preventDefault(); socDlgClose(); return; }
  if (e.key !== 'Tab') return; var L = [].filter.call(ov.querySelectorAll('button:not([disabled]),select,input'), function (x) { return x.offsetParent !== null; }); if (!L.length) return; var a = L[0], z = L[L.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
