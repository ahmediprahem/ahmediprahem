// ================= 2.54 محرر التصميم على طريقة Canva: لوحة في المنتصف، اختيار أي عنصر وسحبه وتكبيره وتدويره، تعديل النص مباشرة،
// شريط أدوات (نص، عناصر، صور، ألوان، هوية، صفحات)، تراجع وإعادة، حفظ تلقائي للمسودة، وتصدير JPG/ZIP/PDF/مشاركة.
// كل ده عام على طبقات القالب، فنفس الكود يشتغل على الـ١٠٠ قالب وعلى التصميم الفاضي.
var ED = null;
// 2.55 أشهر الخطوط العربية المجانية (OFL) متقسّمة مجموعات؛ الإضافية بتتحمّل عند الاختيار بس (SOC.XF في المحرك)
var SOC_FONT_GROUPS = [
  ['خطوط زنها', [['Alexandria', 'Alexandria (عناوين زنها)'], ['Plex', 'IBM Plex (متن زنها)']]],
  ['عصرية للمتن والعناوين', [['Cairo', 'Cairo (القاهرة)'], ['Tajawal', 'Tajawal (تجوّل)'], ['Almarai', 'Almarai (المراعي)'], ['Noto Kufi', 'Noto Kufi (نوتو كوفي)'], ['Noto Sans', 'Noto Sans (نوتو سانس)'], ['Readex Pro', 'Readex Pro (ريدكس)'], ['Changa', 'Changa (تشانجا)'], ['Mada', 'Mada (مدى)'], ['Rubik', 'Rubik (روبيك)'], ['Vazirmatn', 'Vazirmatn (وزيرمتن)'], ['Zain', 'Zain (زين)'], ['Baloo Bhaijaan', 'Baloo Bhaijaan (بالو)'], ['Harmattan', 'Harmattan (هرمتان)']]],
  ['عناوين مميزة', [['Lalezar', 'لاله‌زار'], ['Reem Kufi', 'ريم كوفي'], ['El Messiri', 'المسيري'], ['Marhey', 'مرحي'], ['Lemonada', 'Lemonada (ليموناضة)'], ['Kufam', 'Kufam (كوفام)'], ['Rakkas', 'Rakkas (رقّاص)'], ['Jomhuria', 'Jomhuria (جمهورية)'], ['Katibeh', 'Katibeh (كتيبة)'], ['Mirza', 'Mirza (ميرزا)']]],
  ['خط يد وبوستر', [['Playpen', 'Playpen (خط يد رفيع)'], ['Blaka', 'Blaka (بلاكا بوستر)']]],
  ['نسخ ورقعة', [['Amiri', 'أميري'], ['Naskh', 'نوتو نسخ'], ['Scheherazade', 'Scheherazade (شهرزاد)'], ['Lateef', 'Lateef (لطيف)'], ['Markazi', 'Markazi (مركزي)'], ['Aref Ruqaa', 'Aref Ruqaa (عارف رقعة)']]]];
var SOC_FONTS = [].concat.apply([], SOC_FONT_GROUPS.map(function (g) { return g[1]; }));
var SOC_TOOLS = [['text', 'نص', 'M4 6V4h16v2 M12 4v16 M9 20h6'], ['el', 'العناصر', 'M4 4h7v7H4z M17.5 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z M4 20l3.5-6 3.5 6z M14 14h7v7h-7z'], ['img', 'صور', 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15 9h.1'], ['zlib', 'مكتبة زنها', 'M4 4h6v16H4z M10 4h4v16h-4z M15 5l4-1 3 15-4 1z'], ['col', 'الألوان', 'M20 13q-5-2-5 2t-4 6A9 9 0 1 1 21 11q0 2-1 2z M7 10h.1m4-4h.1m5 2h.1'], ['brand', 'الهوية', 'M12 3l7 4v5c0 4-3 7.5-7 9-4-1.5-7-5-7-9V7z'], ['pages', 'الصفحات', 'M8 3h11v15H8z M5 6v15h11'], ['ai', 'اكتب موضوعك', 'm12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z']];
function sedI(p, c) { return '<svg class="sedi' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'; }
function sedMob() { return window.matchMedia && window.matchMedia('(max-width: 899px)').matches; }
function sedPage() { return ED.d.pages[ED.pi]; }
function sedL(id) { var L = sedPage().L; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
function sedCtx(guides) { return socCtx(ED.d, ED.pi, guides); }
function sedBox(L) { if (L.k === 'text') { var lo = SOC.layout(L, sedCtx(1)); return { x: lo.x, y: lo.y, w: lo.w, h: lo.h, lo: lo }; } return { x: L.x, y: L.y, w: L.w, h: L.h }; }
function sedLabel(L) { if (L.role) return { name: 'اسم الأخصائي', clinic: 'اسم العيادة', handle: 'الرابط', logo: 'الشعار', pager: 'رقم الشريحة', swipe: 'اسحب', brand: 'الهوية' }[L.role] || 'هوية';
  if (L.fd) { var p = L.fd.split('.'), b = SOC_FD[p[p.length - 1]] || SOC_FD[p[0]]; if (p[0] === 'list') return (p[2] === '1' ? 'الكمية ' : 'مكوّن ') + SOC.ar(+p[1] + 1); if (p[0] === 'steps') return 'خطوة ' + SOC.ar(+p[1] + 1) + (p[2] === 'p' ? ' (شرح)' : ''); if (p[0] === 'items') return 'بند ' + SOC.ar(+p[1] + 1); if (p[0] === 'cells') return 'خانة ' + SOC.ar(+p[1] + 1); if (p[0] === 'chips') return 'شارة ' + SOC.ar(+p[1] + 1); if (p[0] === 'notes') return 'تعليق ' + SOC.ar(+p[1] + 1); if (p[0] === 'rows' || p[0] === 'stats' || p[0] === 'cols' || p[0] === 'labels' || p[0] === 'pair') return 'سطر ' + SOC.ar(+p[1] + 1); return b || 'نص'; }
  return L.k === 'text' ? 'نص' : L.k === 'svg' ? 'رسمة' : L.k === 'img' ? 'صورة' : 'شكل'; }
function sedPlain(L) { return (L.runs || []).map(function (r) { return r.t; }).join(''); }
function sedHl(L) { var h = (L.runs || []).filter(function (r) { return r.hl; }).map(function (r) { return r.t; }).join(''); return h.trim(); }
// النص الجديد مع الحفاظ على أنماط الأجزاء القديمة (تمييز، لون، وزن) حيث يبقى نصها
function sedSetText(L, txt, hl) {
  txt = String(txt).replace(/\r/g, ''); var st = []; for (var i = 0; i < txt.length; i++) st.push('');
  (L.runs || []).forEach(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== 't' && k !== 'hl') o[k] = r[k]; }); var j = JSON.stringify(o); if (j === '{}' || !r.t.trim()) return; var p = txt.indexOf(r.t); if (p > -1) for (var q = p; q < p + r.t.length; q++) st[q] = j; });
  if (hl == null) hl = sedHl(L); var hp = hl ? txt.indexOf(hl) : -1, R = [], cur = null;
  for (var c = 0; c < txt.length; c++) { if (txt[c] === '\n') { cur = null; R.push({ t: '\n' }); continue; } var k = st[c] + (hp > -1 && c >= hp && c < hp + hl.length ? '|h' : ''); if (cur && cur._k === k) cur.t += txt[c]; else { cur = Object.assign({ t: txt[c], _k: k }, st[c] ? JSON.parse(st[c]) : {}); if (k.slice(-2) === '|h') cur.hl = 1; R.push(cur); } }
  R.forEach(function (r) { delete r._k; }); L.runs = R;
}
// ---------- التاريخ والحفظ
function sedSnap() { return JSON.stringify({ pages: ED.d.pages, pal: ED.d.pal, brand: ED.d.brand, size: ED.d.size, consent: ED.d.consent }); }
function sedCommit(silent) { var s = sedSnap(); if (ED.hist[ED.hp] === s) return; ED.hist = ED.hist.slice(0, ED.hp + 1); ED.hist.push(s); if (ED.hist.length > 60) ED.hist.shift(); ED.hp = ED.hist.length - 1; sedSaveSoon(); if (!silent) sedTopState(); }
function sedRestore(s) { var o = JSON.parse(s); ED.d.pages = o.pages; ED.d.pal = o.pal; ED.d.brand = o.brand; ED.d.size = o.size; ED.d.consent = o.consent; if (ED.pi >= ED.d.pages.length) ED.pi = ED.d.pages.length - 1; if (ED.sel && !sedL(ED.sel)) ED.sel = null; sedAll(); sedSaveSoon(); }
function sedSaveSoon() { ED.saved = 0; var st = $('#sedsave'); if (st) st.textContent = 'بيتحفظ…'; clearTimeout(ED.st); ED.st = setTimeout(sedSave, 700); }
function sedSave() { if (!ED) return Promise.resolve(); ED.d.upd = Date.now(); var d = JSON.parse(JSON.stringify(ED.d)); return SOCDB.put(d).then(function () { if (!ED) return; ED.saved = 1; var st = $('#sedsave'); if (st) st.textContent = '✓ المسودة محفوظة'; }, function () { var st = $('#sedsave'); if (st) st.textContent = '⚠ تعذّر الحفظ على الجهاز'; }); }
function sedTopState() { var u = $('#sedundo'), r = $('#sedredo'); if (u) u.disabled = ED.hp <= 0; if (r) r.disabled = ED.hp >= ED.hist.length - 1; }
// ---------- فتح وإغلاق
function socOpenEditor(d) {
  if (ED) sedClose(1); var rec = socLS('soc_recent', []).filter(function (x) { return x !== d.tid; }); if (d.tid) { rec.unshift(d.tid); socLSs('soc_recent', rec.slice(0, 12)); }
  ED = { d: d, pi: 0, sel: null, hist: [], hp: -1, tool: sedMob() ? '' : 'text', guides: 1, ret: document.activeElement, saved: 0 };
  var el = document.createElement('div'); el.id = 'soced'; el.className = 'soced'; el.setAttribute('dir', 'rtl'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'محرر التصميم: ' + d.name);
  document.body.appendChild(el); document.body.classList.add('sedlock'); sedCommit(1); sedAll(); SOC.onImg = function () { if (ED) { clearTimeout(ED.it); ED.it = setTimeout(function () { sedDraw(); sedPagesDraw(); }, 30); } };
  setTimeout(function () { var b = $('#soced .sedback'); if (b) b.focus(); }, 30); sedSave().then(socDrafts);
}
function sedClose(keep) { if (!ED) return; clearTimeout(ED.st); var p = sedSave(), r = ED.ret; var el = $('#soced'); if (el) el.remove(); document.body.classList.remove('sedlock'); ED = null; SOC.onImg = null;
  p.then(socDrafts).then(function () { if ($('#soc')) socRefresh(); }); if (!keep && r && document.contains(r)) r.focus(); }
// ---------- الرسم الكامل للمحرر
function sedAll() {
  var el = $('#soced'); if (!el) return; var d = ED.d, mob = sedMob();
  el.innerHTML = '<header class="sedtop"><button type="button" class="sedback" data-a="sedClose" aria-label="رجوع للمكتبة">' + sedI('M5 12h14m-6-6 6 6-6 6') + '<span>المكتبة</span></button>'
    + '<input id="sedname" class="sedname" aria-label="اسم التصميم" maxlength="60" value="' + esc(d.name) + '"><span id="sedsave" class="sedsave" role="status">' + (ED.saved ? '✓ المسودة محفوظة' : '') + '</span><span class="sedsp"></span>'
    + '<button type="button" id="sedundo" class="sedib" data-a="sedUndo" aria-label="تراجع" title="تراجع (Ctrl+Z)">' + sedI('M9 14 4 9l5-5 M4 9h11a5 5 0 0 1 0 10h-3') + '</button><button type="button" id="sedredo" class="sedib" data-a="sedRedo" aria-label="إعادة" title="إعادة (Ctrl+Y)">' + sedI('m15 14 5-5-5-5 M20 9H9a5 5 0 0 0 0 10h3') + '</button>'
    + '<button type="button" class="sedib sedshare" data-a="sedExport" data-v="share" aria-label="مشاركة" title="مشاركة">' + sedI('M12 15V3 M8 7l4-4 4 4 M5 12v8h14v-8') + '</button><button type="button" class="sedexp" data-a="sedExpMenu" aria-haspopup="menu" aria-expanded="false">' + sedI('M12 4v11 M8 11l4 4 4-4 M5 20h14') + '<span>تصدير</span></button></header>'
    + '<div class="sedbody"><nav class="sedrail" aria-label="أدوات المحرر">' + SOC_TOOLS.map(function (t) { return '<button type="button" data-a="sedTool" data-v="' + t[0] + '" aria-pressed="' + (ED.tool === t[0]) + '" class="' + (ED.tool === t[0] ? 'on' : '') + '">' + sedI(t[2]) + '<span>' + t[1] + '</span></button>'; }).join('') + '</nav>'
    + '<div class="sedpanel" id="sedpanel" role="region" aria-label="لوحة الأداة"' + (ED.tool ? '' : ' hidden') + '></div>'
    + '<div class="sedstage" id="sedstage"><div class="sedctx" id="sedctx" role="toolbar" aria-label="أدوات العنصر المحدد" hidden></div><div class="sedwrap" id="sedwrap"><canvas id="sedcv" aria-label="لوحة التصميم"></canvas><div class="sedsel" id="sedsel" hidden></div><div class="sedsnap" id="sedsnap" hidden></div></div>'
    + '<div class="sedfoot"><button type="button" class="sedchip' + (ED.guides ? ' on' : '') + '" data-a="sedGuides" aria-pressed="' + !!ED.guides + '">المساحة الآمنة</button><span class="sedpi" id="sedpi"></span></div></div>'
    + '<div class="sedpages" id="sedpages" aria-label="الصفحات"></div></div><div class="sedmenu" id="sedmenu" role="menu" hidden></div><div class="sedtoast" id="sedmsg" role="alert" hidden></div>';
  sedPanel(); sedPagesHtml(); sedFit(); sedTopState(); sedCtxBar();
}
function sedFit() { var st = $('#sedstage'), cv = $('#sedcv'), wr = $('#sedwrap'); if (!st || !cv) return; var d = ED.d, pw = st.clientWidth - (sedMob() ? 24 : 64), ph = st.clientHeight - (sedMob() ? 70 : 96), k = Math.max(0.1, Math.min(pw / d.size[0], ph / d.size[1])), dpr = Math.min(2, window.devicePixelRatio || 1);
  ED.k = k; wr.style.width = Math.round(d.size[0] * k) + 'px'; wr.style.height = Math.round(d.size[1] * k) + 'px'; cv.width = Math.round(d.size[0] * k * dpr); cv.height = Math.round(d.size[1] * k * dpr); cv.style.width = wr.style.width; cv.style.height = wr.style.height; ED.dpr = dpr; sedDraw(); }
function sedDraw() { var cv = $('#sedcv'); if (!cv || !ED) return; var g = cv.getContext('2d'), ctx = sedCtx(1); ctx.k = ED.k * ED.dpr; if (ED.editing) ctx.skip = ED.editing; g.clearRect(0, 0, cv.width, cv.height); SOC.drawPage(g, socPageOf(ED.d, ED.pi), ctx);
  if (ED.guides) { var W = ED.d.size[0], H = ED.d.size[1]; g.save(); g.setTransform(ctx.k, 0, 0, ctx.k, 0, 0); g.setLineDash([12, 10]); g.lineWidth = 3; g.strokeStyle = 'rgba(40,126,145,.85)'; g.strokeRect(76, 56, W - 152, H - 108);
    if (ED.d.fmt === 'story') { g.fillStyle = 'rgba(240,80,90,.16)'; g.fillRect(0, 0, W, 220); g.fillRect(0, H - 300, W, 300); }
    if (ED.d.fmt === 'reel') { g.strokeStyle = 'rgba(0,170,220,.9)'; g.strokeRect(3, (H - 1350) / 2, W - 6, 1350); g.strokeStyle = 'rgba(230,60,150,.9)'; g.strokeRect(3, (H - 1080) / 2, W - 6, 1080); }
    g.restore(); }
  var pi = $('#sedpi'); if (pi) pi.textContent = ED.d.pages.length > 1 ? 'شريحة ' + SOC.ar(ED.pi + 1) + ' من ' + SOC.ar(ED.d.pages.length) : ''; sedSelDraw(); }
function sedSelDraw() { var s = $('#sedsel'); if (!s) return; var L = ED.sel && sedL(ED.sel); if (!L || ED.editing) { s.hidden = true; return; } var b = sedBox(L), k = ED.k;
  s.hidden = false; s.style.left = b.x * k + 'px'; s.style.top = b.y * k + 'px'; s.style.width = b.w * k + 'px'; s.style.height = b.h * k + 'px'; s.style.transform = L.r ? 'rotate(' + L.r + 'deg)' : '';
  var hs = L.k === 'text' ? ['tl', 'tr', 'bl', 'br', 'l', 'r', 'rot'] : ['tl', 'tr', 'bl', 'br', 'l', 'r', 't', 'b', 'rot'];
  s.innerHTML = hs.map(function (h) { return '<span class="sedh h' + h + '" data-h="' + h + '"></span>'; }).join('') + (L.k === 'text' ? '<em class="sedlines' + (b.lo && b.lo.over ? ' over' : '') + '">' + SOC.ar(b.lo.n) + '/' + SOC.ar(L.lines || 1) + ' سطر</em>' : ''); }
// ---------- الصفحات
function sedPagesHtml() { var el = $('#sedpages'); if (!el) return; var d = ED.d, w = 96, h = Math.round(w * d.size[1] / d.size[0]);
  el.innerHTML = d.pages.map(function (p, i) { return '<div class="sedpg' + (i === ED.pi ? ' on' : '') + '" draggable="true" data-pg="' + i + '"><button type="button" data-a="sedGo" data-v="' + i + '" aria-label="الشريحة ' + SOC.ar(i + 1) + '" aria-current="' + (i === ED.pi) + '"><canvas width="' + w * 2 + '" height="' + h * 2 + '" style="width:' + w + 'px;height:' + h + 'px" data-pgc="' + i + '"></canvas><small>' + SOC.ar(i + 1) + '</small></button></div>'; }).join('')
    + '<button type="button" class="sedpgadd" data-a="sedPgDup" aria-label="أضف شريحة (نسخة من الحالية)">+</button>'; sedPagesDraw(); }
function sedPagesDraw() { [].forEach.call(document.querySelectorAll('#soced canvas[data-pgc]'), function (c) { var i = +c.getAttribute('data-pgc'); if (!ED.d.pages[i]) return; var ctx = socCtx(ED.d, i, 0); ctx.k = c.width / ED.d.size[0]; c.getContext('2d').clearRect(0, 0, c.width, c.height); SOC.drawPage(c.getContext('2d'), socPageOf(ED.d, i), ctx); }); }
// ---------- اللوحة الجانبية (أو الورقة السفلية على الجوال)
function sedSw(tokSel, cur, key) { var P = socPalOf(ED.d), T = ['ink', 'bg', 'a1', 'a2', 'on1', 'card', 'soft'], lab = { ink: 'لون النص', bg: 'الخلفية', a1: 'الأساسي', a2: 'المساعد', on1: 'على الأساسي', card: 'البطاقة', soft: 'هادئ' };
  return '<div class="sedsw" role="group" aria-label="الألوان">' + T.map(function (t) { var on = cur === '@' + t; return '<button type="button" data-a="sedSet" data-v="' + key + '|@' + t + '" aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '" title="' + lab[t] + '" aria-label="' + lab[t] + '" style="--sw:' + P[t] + '"></button>'; }).join('')
    + '<label class="sedcc" title="لون مخصص"><input type="color" data-sedc="' + key + '" value="' + SOC.hex(SOC.col(cur, P) || '#000000') + '" aria-label="لون مخصص"></label></div>'; }
function sedRng(lab, key, v, min, max, step) { return '<label class="sedrng"><span>' + lab + '</span><input type="range" data-sedr="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '"></label>'; }
function sedPanelText() { var L = ED.sel && sedL(ED.sel), pg = sedPage(), h = '';
  if (L && L.k === 'text') { var b = sedBox(L), ro = L.role && L.role !== 'swipe';
    h += '<div class="sedf"><div class="sedfl"><b>' + esc(sedLabel(L)) + '</b><em class="' + (b.lo.over ? 'over' : '') + '">' + SOC.ar(b.lo.n) + '/' + SOC.ar(L.lines || 1) + ' سطر • ' + SOC.ar(sedPlain(L).length) + ' حرف</em></div>'
      + (ro ? '<p class="sedhint">بيتملى من «الهوية». غيّره من تبويب الهوية.</p>' : '<textarea id="sedta" data-sedt="text" rows="3" aria-label="نص ' + esc(sedLabel(L)) + '">' + esc(sedPlain(L)) + '</textarea>'
        + '<label class="sedrow"><span>تمييز كلمة</span><input data-sedt="hl" value="' + esc(sedHl(L)) + '" placeholder="جزء من النص يتلوّن تحته" aria-label="الكلمة المميزة"></label>')
      + '<p class="sedwarn" id="sedover"' + (b.lo.over ? '' : ' hidden') + '>⚠ النص أطول من المساحة المحددة له (' + SOC.ar(L.lines || 1) + ' سطر). قصّره، أو <button type="button" class="soclink" data-a="sedFit">صغّر الخط ليناسب</button>.</p></div>'
      + '<div class="sedf"><label class="sedrow"><span>الخط</span><select data-sedt="f">' + SOC_FONT_GROUPS.map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (f) { return '<option value="' + f[0] + '"' + (L.f === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</optgroup>'; }).join('') + (SOC_FONTS.some(function (f) { return f[0] === L.f; }) ? '' : '<option value="' + esc(L.f || 'Plex') + '" selected>' + esc(L.f || 'Plex') + '</option>') + '</select></label>'
      + '<div class="sedrow"><span>الحجم</span><button type="button" class="sedib sm" data-a="sedSize" data-v="-1" aria-label="صغّر">−</button><input type="number" data-sedt="s" min="10" max="400" value="' + Math.round(L.s) + '" aria-label="حجم الخط"><button type="button" class="sedib sm" data-a="sedSize" data-v="1" aria-label="كبّر">+</button>'
      + '<button type="button" class="sedib sm' + (L.wt >= 700 ? ' on' : '') + '" data-a="sedBold" aria-pressed="' + (L.wt >= 700) + '" aria-label="عريض"><b>ع</b></button></div>'
      + '<div class="sedrow"><span>المحاذاة</span>' + [['right', 'يمين', 'M21 6H3 M21 12H9 M21 18H6'], ['center', 'وسط', 'M21 6H3 M17 12H7 M19 18H5'], ['left', 'شمال', 'M21 6H3 M15 12H3 M18 18H3']].map(function (a) { return '<button type="button" class="sedib sm' + (L.al === a[0] ? ' on' : '') + '" data-a="sedSet" data-v="al|' + a[0] + '" aria-pressed="' + (L.al === a[0]) + '" aria-label="' + a[1] + '">' + sedI(a[2]) + '</button>'; }).join('') + '</div>'
      + '<div class="sedrow col"><span>لون النص</span>' + sedSw(1, L.c, 'c') + '</div>' + (L.fill ? '<div class="sedrow col"><span>لون الخلفية</span>' + sedSw(1, L.fill, 'fill') + '</div>' : '') + '</div>';
  }
  h += '<div class="sedf"><b>أضف نص</b><div class="sedadd"><button type="button" class="socbtn sec" data-a="sedAddText" data-v="h">عنوان</button><button type="button" class="socbtn sec" data-a="sedAddText" data-v="p">فقرة</button></div></div>';
  var T = pg.L.filter(function (x) { return x.k === 'text' && (!x.role || x.role === 'swipe') && !x.guide; });
  h += '<div class="sedf"><b>نصوص الشريحة</b><div class="sedlist">' + T.map(function (x) { var lo = SOC.layout(x, sedCtx(1)); return '<button type="button" class="' + (x.id === ED.sel ? 'on' : '') + '" data-a="sedPick" data-v="' + x.id + '"><span><b>' + esc(sedLabel(x)) + '</b><small>' + esc(sedPlain(x).slice(0, 60)) + '</small></span><em class="' + (lo.over ? 'over' : '') + '">' + SOC.ar(lo.n) + '/' + SOC.ar(x.lines || 1) + '</em></button>'; }).join('') + '</div></div>';
  return h + sedPanelData(); }
function sedPanelData() { var d = ED.d, h = '';
  if (SOC_REFS[d.tid]) h += '<p class="socnote ref">ⓘ معلومة محتاجة مرجع: ' + esc(SOC_REFS[d.tid]) + '</p>';
  if (SOC_SUM[d.tid]) h += '<p class="socnote warn">الأرقام هنا أمثلة. اكتب أرقام عيادتك الحقيقية من تقارير زنها، من غير أسماء.</p>';
  if (d.fam === 'rec' && sedPage().L.some(function (L) { return /^list\./.test(L.fd || ''); }) && typeof k2Meals === 'function') { var ms = k2Meals(); h += '<div class="sedf"><b>من بنك الوجبات</b><p class="sedhint">اختار وجبة: الاسم والمكونات والكميات بتتسحب من البنك.</p><select data-sedmeal="1" aria-label="وجبة من البنك"><option value="">— اختار وجبة —</option>' + ms.map(function (m) { return '<option value="' + esc(m.id || m.n) + '">' + esc(m.n) + '</option>'; }).join('') + '</select></div>'; }
  if (d.fam === 'tst') { var R = typeof k2Reviews === 'function' ? k2Reviews() : [], ok = R.some(function (r) { return r.key === d.consent; });
    h += '<div class="sedf"><b>رأي العميل</b>' + (R.length ? '<select data-sedrev="1" aria-label="رأي مأذون بنشره"><option value="">— اختار رأي موافق صاحبه على النشر —</option>' + R.map(function (r) { return '<option value="' + esc(r.key) + '"' + (r.key === d.consent ? ' selected' : '') + '>' + esc('★'.repeat(Math.max(0, Math.min(5, r.stars | 0))) + ' ' + (r.who || '') + ' — ' + String(r.text || '').slice(0, 40)) + '</option>'; }).join('') + '</select>' : '<p class="sedwarn">مفيش رأي موافق صاحبه على نشره لسه. الآراء بتيجي من «آراء العملاء».</p>')
      + (d.consent && !ok ? '<p class="sedwarn">⚠ الموافقة على الرأي ده اتسحبت. التصدير مقفول لحد ما تختار رأي تاني.</p>' : '') + '</div>'; }
  return h; }
function sedPanelEl() { var C = SOC.lib.cat, P = socPalOf(ED.d), img = function (i) { return '<img alt="" src="' + SOC.svgSrc(i, P) + '" loading="lazy">'; };
  return '<div class="sedf"><b>أشكال</b><div class="sedgridel">' + [['rect', 'مستطيل', '<i class="shp"></i>'], ['round', 'مستطيل بحواف', '<i class="shp r"></i>'], ['circle', 'دائرة', '<i class="shp c"></i>'], ['pill', 'كبسولة', '<i class="shp p"></i>'], ['line', 'خط', '<i class="shp l"></i>']].map(function (s) { return '<button type="button" data-a="sedAddShape" data-v="' + s[0] + '" aria-label="' + s[1] + '">' + s[2] + '</button>'; }).join('') + '</div></div>'
    + '<div class="sedf"><b>رسومات أكل أصلية</b><div class="sedgridel">' + C.ill.map(function (x) { return '<button type="button" data-a="sedAddSvg" data-v="' + x[1] + '" aria-label="رسمة ' + x[0] + '">' + img(x[1]) + '</button>'; }).join('') + '</div></div>'
    + '<div class="sedf"><b>أيقونات</b><div class="sedgridel ic">' + C.ic.map(function (x) { return '<button type="button" data-a="sedAddSvg" data-v="' + x[1] + '" aria-label="أيقونة ' + x[0] + '">' + img(x[1]) + '</button>'; }).join('') + '</div></div>'; }
function sedPanelImg() { var L = ED.sel && sedL(ED.sel), h = '<div class="sedf"><b>صورك</b><p class="sedhint">ارفع صورة من جهازك. استخدم صورك أنت أو صور معاك حق نشرها.</p><label class="sedchk"><input type="checkbox" id="sedright"' + (socLS('soc_rights', 0) ? ' checked' : '') + '> الصورة دي ملكي أو عندي حق استخدامها</label>'
    + '<label class="socbtn sedup">' + (L && (L.k === 'svg' || L.k === 'img') ? 'استبدل الصورة المحددة' : 'ارفع صورة') + '<input type="file" accept="image/*" data-sedup="1" hidden></label></div>';
  if (L && L.k === 'img') { var c = L.crop || { z: 1, ox: 0.5, oy: 0.5 }; h += '<div class="sedf"><b>قص الصورة</b>' + sedRng('تكبير', 'crop.z', c.z || 1, 1, 4, 0.05) + sedRng('أفقي', 'crop.ox', c.ox == null ? 0.5 : c.ox, 0, 1, 0.01) + sedRng('رأسي', 'crop.oy', c.oy == null ? 0.5 : c.oy, 0, 1, 0.01) + sedRng('استدارة الحواف', 'rad', typeof L.rad === 'number' ? L.rad : 0, 0, 300, 2) + '</div>'; }
  return h; }
function sedPanelCol() { var d = ED.d, P = socPalOf(d), L = ED.sel && sedL(ED.sel), h = '';
  if (L && L.k === 'box') h += '<div class="sedf"><b>لون الشكل</b>' + sedSw(1, L.fill, 'fill') + sedRng('استدارة الحواف', 'rad', typeof L.rad === 'number' ? L.rad : 0, 0, 400, 2) + '</div>';
  h += '<div class="sedf"><b>لوحات الألوان</b><div class="sedpals">' + Object.keys(SOC.lib.pal).map(function (k) { var p = SOC.lib.pal[k], on = d.pal === k; return '<button type="button" class="' + (on ? 'on' : '') + '" data-a="sedPal" data-v="' + k + '" aria-pressed="' + on + '" aria-label="لوحة ' + k + '"><i style="background:' + p.bg + '"></i><i style="background:' + p.a1 + '"></i><i style="background:' + p.a2 + '"></i><i style="background:' + p.ink + '"></i></button>'; }).join('') + '</div>'
    + '<button type="button" class="socbtn' + (P._clinic ? '' : ' sec') + '" data-a="sedPal" data-v="clinic">ألوان عيادتي</button></div>';
  h += '<div class="sedf"><b>لون خلفية الشريحة</b>' + sedSw(1, sedPage().bg, 'pagebg') + '</div>';
  var R = socContrastRows(P); h += '<div class="sedf"><b>التباين</b>' + R.map(function (r) { return '<p class="sedcr ' + (r.ok ? 'ok' : 'bad') + '"><i style="background:' + r.bg + ';color:' + r.fg + '">أ</i>' + r.lab + ': ' + SOC.ar(r.c.toFixed(1)).replace('.', '٫') + ':١ ' + (r.ok ? '✓' : '⚠ أقل من ٤٫٥') + '</p>'; }).join('')
    + (R.some(function (r) { return !r.ok; }) ? '<button type="button" class="socbtn sec" data-a="sedFixContrast">استخدم أقرب درجات مقروءة</button>' : '') + (ED.palNotes ? '<p class="sedhint">' + esc(ED.palNotes) + '</p>' : '') + '</div>';
  return h; }
function sedPanelBrand() { var b = ED.d.brand || socBrandDef();
  return '<div class="sedf"><b>هوية العيادة على التصميم</b><p class="sedhint">بتتملى من «هوية العيادة». التعديل هنا للتصميم ده بس.</p>'
    + '<label class="sedrow col"><span>اسم الأخصائي</span><input data-sedb="name" maxlength="60" value="' + esc(b.name) + '"></label><label class="sedrow col"><span>اسم العيادة</span><input data-sedb="clinic" maxlength="80" value="' + esc(b.clinic) + '"></label>'
    + '<label class="sedrow col"><span>الرابط أو الحساب</span><input data-sedb="handle" dir="ltr" maxlength="60" value="' + esc(b.handle) + '"></label><label class="sedrow col"><span>حرف الشعار</span><input data-sedb="ini" maxlength="2" value="' + esc(b.ini) + '"></label>'
    + (S.settings.logo ? '<label class="sedchk"><input type="checkbox" data-sedb="logo"' + (b.logo ? ' checked' : '') + '> استخدم شعار عيادتك بدل الحرف</label>' : '<p class="sedhint">ارفع شعار عيادتك من «هوية العيادة» عشان يظهر هنا.</p>') + '</div>'; }
function sedPanelPages() { var d = ED.d; return '<div class="sedf"><b>الشرائح</b><div class="sedpglist">' + d.pages.map(function (p, i) { return '<div class="' + (i === ED.pi ? 'on' : '') + '"><button type="button" data-a="sedGo" data-v="' + i + '">الشريحة ' + SOC.ar(i + 1) + '</button><span><button type="button" class="sedib sm" data-a="sedPgMove" data-v="' + i + '|-1" aria-label="قدّم الشريحة ' + SOC.ar(i + 1) + '"' + (i ? '' : ' disabled') + '>▲</button><button type="button" class="sedib sm" data-a="sedPgMove" data-v="' + i + '|1" aria-label="أخّر الشريحة ' + SOC.ar(i + 1) + '"' + (i < d.pages.length - 1 ? '' : ' disabled') + '>▼</button><button type="button" class="sedib sm" data-a="sedPgDel" data-v="' + i + '" aria-label="احذف الشريحة ' + SOC.ar(i + 1) + '"' + (d.pages.length > 1 ? '' : ' disabled') + '>✕</button></span></div>'; }).join('') + '</div><button type="button" class="socbtn sec" data-a="sedPgDup">+ شريحة (نسخة من الحالية)</button><p class="sedhint">على الكمبيوتر تقدر كمان تسحب الشرائح من الشريط عشان ترتّبها.</p></div>'; }
function sedPanel() { var el = $('#sedpanel'); if (!el) return; if (!ED.tool) { el.hidden = true; return; } el.hidden = false; var f = { text: sedPanelText, el: sedPanelEl, img: sedPanelImg, col: sedPanelCol, brand: sedPanelBrand, pages: sedPanelPages, ai: typeof sedPanelAi === 'function' ? sedPanelAi : function () { return ''; }, zlib: typeof sedPanelZ === 'function' ? sedPanelZ : function () { return ''; }, qr: typeof sedPanelQr === 'function' ? sedPanelQr : function () { return ''; } }[ED.tool];
  var lab = SOC_TOOLS.filter(function (t) { return t[0] === ED.tool; })[0]; el.innerHTML = '<div class="sedph"><h3>' + (lab ? lab[1] : '') + '</h3>' + (sedMob() ? '<button type="button" class="sedib sm" data-a="sedTool" data-v="" aria-label="إغلاق اللوحة">✕</button>' : '') + '</div>' + (f ? f() : ''); }
function sedCtxBar() { var el = $('#sedctx'); if (!el) return; var L = ED.sel && sedL(ED.sel); if (!L) { el.hidden = true; return; } el.hidden = false;
  el.innerHTML = (L.k === 'text' && !(L.role && L.role !== 'swipe') ? '<button type="button" data-a="sedEditText">' + sedI('M4 20h4L19 9l-4-4L4 16z') + '<span>تعديل</span></button>' : '') + (L.k === 'text' ? '<button type="button" data-a="sedTool" data-v="text">' + sedI('M4 6V4h16v2 M12 4v16') + '<span>الخط</span></button>' : '')
    + (L.k === 'svg' || L.k === 'img' ? '<button type="button" data-a="sedTool" data-v="img">' + sedI('M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6') + '<span>' + (L.k === 'img' ? 'قص/استبدال' : 'استبدال') + '</span></button><button type="button" data-a="sedFlip">' + sedI('M12 3v18 M8 7l-5 5 5 5 M16 7l5 5-5 5') + '<span>قلب</span></button>' : '') + (L.k === 'box' ? '<button type="button" data-a="sedTool" data-v="col">' + sedI('M20 13q-5-2-5 2t-4 6A9 9 0 1 1 21 11q0 2-1 2z') + '<span>اللون</span></button>' : '')
    + '<label class="sedop" title="الشفافية"><span>الشفافية</span><input type="range" data-sedr="o" min="0.1" max="1" step="0.05" value="' + (L.o == null ? 1 : L.o) + '" aria-label="الشفافية"></label>'
    + '<button type="button" data-a="sedZ" data-v="1">' + sedI('M12 3l8 4-8 4-8-4z M4 12l8 4 8-4') + '<span>لقدّام</span></button><button type="button" data-a="sedZ" data-v="-1">' + sedI('M4 12l8 4 8-4 M4 17l8 4 8-4 M12 3l8 4-8 4-8-4z') + '<span>لورا</span></button>'
    + '<button type="button" data-a="sedDup">' + sedI('M8 8h12v12H8z M4 16V4h12') + '<span>تكرار</span></button><button type="button" class="del" data-a="sedDel">' + sedI('M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3') + '<span>حذف</span></button>'; }
function sedSelect(id) { ED.sel = id; if (ED.editing && ED.editing !== id) sedEndEdit(); sedSelDraw(); sedCtxBar(); if (ED.tool === 'text' || ED.tool === 'img' || ED.tool === 'col') sedPanel(); }
// ---------- السحب والتكبير والتدوير
function sedPt(e) { var r = $('#sedwrap').getBoundingClientRect(); return { x: (e.clientX - r.left) / ED.k, y: (e.clientY - r.top) / ED.k }; }
function sedHit(p) { var L = sedPage().L, W = ED.d.size[0], H = ED.d.size[1];
  for (var i = L.length - 1; i >= 0; i--) { var l = L[i]; if (l.hide || (l.guide && !ED.guides) || l.role === 'brand') continue; var b = sedBox(l); if (b.w >= W * 0.95 && b.h >= H * 0.85) continue; if (l.k === 'box' && !l.fill && !l.bd && !l.pat) continue;
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = -(l.r || 0) * Math.PI / 180, dx = p.x - cx, dy = p.y - cy, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(lx) <= b.w / 2 + 4 && Math.abs(ly) <= b.h / 2 + 4) return l; } return null; }
function sedScaleLayer(L, f, ax, ay) { L.x = ax + (L.x - ax) * f; L.y = ay + (L.y - ay) * f; L.w *= f; L.h *= f;
  if (L.k === 'text') { L.s *= f; L.lh *= f; if (L.pad) L.pad = L.pad.map(function (v) { return v * f; }); if (L.maxw) L.maxw *= f; if (L.ly) L.ly *= f; (L.runs || []).forEach(function (r) { if (r.s) r.s *= f; }); if (L.st) L.st.w *= f; }
  if (typeof L.rad === 'number') L.rad *= f; else if (L.rad) L.rad = L.rad.map(function (v) { return v * f; }); if (L.bd && L.bd.w) L.bd.w *= f; }
function sedDown(e) { if (!ED || e.button > 0) return; if (ED.editing) { if (e.target.closest && e.target.closest('#sededit')) return; sedEndEdit(); }
  var h = e.target.getAttribute && e.target.getAttribute('data-h'), p = sedPt(e), L = h ? sedL(ED.sel) : sedHit(p);
  if (!L) { sedSelect(null); return; } var now = Date.now(); if (!h && L.k === 'text' && ED.sel === L.id && ED.lastTap && now - ED.lastTap < 420) { ED.lastTap = 0; sedStartEdit(L); return; } ED.lastTap = now;
  if (ED.sel !== L.id) sedSelect(L.id); var b = sedBox(L); ED.drag = { h: h || 'move', p0: p, L0: JSON.parse(JSON.stringify(L)), b0: b, moved: 0 }; try { $('#sedwrap').setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
function sedMove(e) { var D = ED && ED.drag; if (!D) return; var p = sedPt(e), L = sedL(ED.sel), L0 = D.L0, b = D.b0, dx = p.x - D.p0.x, dy = p.y - D.p0.y, W = ED.d.size[0]; if (!L) return; if (Math.abs(dx) + Math.abs(dy) > 1) D.moved = 1; var snap = $('#sedsnap');
  Object.keys(L0).forEach(function (k) { L[k] = JSON.parse(JSON.stringify(L0[k])); });
  if (D.h === 'move') { var nx = L0.x + dx, cx = (b.x + dx) + b.w / 2; if (Math.abs(cx - W / 2) < 10 / ED.k) { nx += W / 2 - cx; if (snap) { snap.hidden = false; snap.style.left = (W / 2) * ED.k + 'px'; } } else if (snap) snap.hidden = true; L.x = nx; L.y = L0.y + dy; }
  else if (D.h === 'rot') { var cx2 = b.x + b.w / 2, cy2 = b.y + b.h / 2, a = Math.atan2(p.y - cy2, p.x - cx2) * 180 / Math.PI + 90; a = Math.round(a); [0, 90, -90, 180, -180].forEach(function (s) { if (Math.abs(a - s) < 4) a = s; }); L.r = a > 180 ? a - 360 : a; }
  else if (/^(tl|tr|bl|br)$/.test(D.h)) { var ax = D.h.indexOf('l') > -1 ? b.x + b.w : b.x, ay = D.h[0] === 't' ? b.y + b.h : b.y, nw = Math.abs(p.x - ax), f = Math.max(0.15, nw / b.w); sedScaleLayer(L, f, ax, ay); if (L.k === 'text' && L.hug) { L.x = L0.x; L.w = L0.w * f; L.x = ax + (L0.x - ax) * f; } }
  else if (D.h === 'l' || D.h === 'r') { var nw2 = Math.max(30, D.h === 'r' ? (p.x - b.x) : (b.x + b.w - p.x)); if (L.k === 'text' && L.hug) { L.hug = 0; L.x = b.x; } if (D.h === 'l') L.x = b.x + b.w - nw2; L.w = nw2; }
  else if (D.h === 't' || D.h === 'b') { var nh = Math.max(20, D.h === 'b' ? (p.y - b.y) : (b.y + b.h - p.y)); if (D.h === 't') L.y = b.y + b.h - nh; L.h = nh; }
  sedDraw(); }
function sedUp() { var D = ED && ED.drag; if (!D) return; ED.drag = null; var s = $('#sedsnap'); if (s) s.hidden = true; if (D.moved) { sedCommit(); sedPagesDraw(); if (ED.tool === 'text') sedPanel(); } }
// ---------- تعديل النص مباشرة على اللوحة
function sedStartEdit(L) { if (L.role && L.role !== 'swipe') { ED.tool = 'brand'; sedAll(); return; } var b = sedBox(L), k = ED.k, pad = L.pad || [0, 0, 0, 0], P = socPalOf(ED.d), el = document.createElement('div');
  el.id = 'sededit'; el.contentEditable = 'true'; el.setAttribute('role', 'textbox'); el.setAttribute('aria-multiline', 'true'); el.setAttribute('aria-label', 'تعديل ' + sedLabel(L)); el.dir = L.ltr ? 'ltr' : 'rtl';
  el.style.cssText = 'left:' + b.x * k + 'px;top:' + b.y * k + 'px;width:' + b.w * k + 'px;min-height:' + b.h * k + 'px;padding:' + pad.map(function (v) { return v * k + 'px'; }).join(' ') + ';font:' + L.wt + ' ' + L.s * k + 'px/' + L.lh * k + 'px "' + L.f + '";color:' + (SOC.col(L.c, P) || '#000') + ';text-align:' + (L.al || 'right') + ';' + (L.fill ? 'background:' + SOC.col(L.fill, P) + ';' : '') + (L.r ? 'transform:rotate(' + L.r + 'deg);' : '') + (L.va === 'm' ? '' : 'padding-top:' + ((pad[0] + (L.ly || 0)) * k) + 'px;');
  el.textContent = sedPlain(L); $('#sedwrap').appendChild(el); ED.editing = L.id; ED.editTxt = sedPlain(L); sedDraw(); el.focus(); var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  el.addEventListener('input', function () { var l = sedL(ED.editing); if (!l) return; sedSetText(l, el.innerText.replace(/\n$/, '')); var lo = SOC.layout(l, sedCtx(1)); el.classList.toggle('over', lo.over); });
  el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sedEndEdit(); } }); }
function sedEndEdit() { var el = $('#sededit'); if (!el || !ED.editing) return; var L = sedL(ED.editing); if (L) sedSetText(L, el.innerText.replace(/\n$/, '')); el.remove(); var id = ED.editing; ED.editing = null; sedCommit(); sedDraw(); sedPagesDraw(); if (ED.tool === 'text') sedPanel(); var s = $('#sedsel'); if (s) s.focus && s.focus(); ED.sel = id; sedSelDraw(); }
// ---------- إضافة عناصر
function sedCenterAdd(L) { var W = ED.d.size[0], H = ED.d.size[1]; L.id = socUid(); if (L.x == null) { L.x = (W - L.w) / 2; L.y = (H - L.h) / 2; } sedPage().L.push(L); sedCommit(); sedSelect(L.id); sedDraw(); sedPagesDraw(); }
function sedImgFile(f, cb) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.86), c.width, c.height); }; im.src = r.result; }; r.readAsDataURL(f); }
// ---------- التصدير
function sedSlug(s) { return (String(s || '').split('/').filter(Boolean).pop() || 'zenha').replace(/[^\w.-]+/g, '').slice(0, 30) || 'zenha'; }
function sedGate(d) { if (d.fam === 'tst' && d.tid) { var R = typeof k2Reviews === 'function' ? k2Reviews() : []; if (!d.consent) return 'اختار رأي موافق صاحبه على النشر من تبويب «نص» قبل التصدير.'; if (!R.some(function (r) { return r.key === d.consent; })) return 'الموافقة على نشر الرأي ده اتسحبت، فالتصدير مقفول. اختار رأي تاني موافق صاحبه.'; } return ''; }
function sedMsg(t, bad) { var m = $('#sedmsg'); if (!m) { toast(t); return; } m.textContent = t; m.className = 'sedtoast' + (bad ? ' bad' : ''); m.hidden = false; clearTimeout(ED && ED.mt); if (ED) ED.mt = setTimeout(function () { m.hidden = true; }, bad ? 6000 : 3200); }
function sedJpgs(d, only) { var idx = only == null ? d.pages.map(function (p, i) { return i; }) : [only]; return idx.reduce(function (pr, i) { return pr.then(function (acc) { return SOC.renderPage(socPageOf(d, i), socCtx(d, i, 0), 1).then(function (c) { return new Promise(function (res) { c.toBlob(function (b) { acc.push({ i: i, blob: b, w: c.width, h: c.height }); res(acc); }, 'image/jpeg', 0.93); }); }); }); }, Promise.resolve([])); }
function sedBytes(b) { return b.arrayBuffer ? b.arrayBuffer().then(function (x) { return new Uint8Array(x); }) : new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(new Uint8Array(r.result)); }; r.readAsArrayBuffer(b); }); }
var SOC_CRC = (function () { var t = []; for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
function socZip(files) { var enc = new TextEncoder(), parts = [], cen = [], off = 0; files.forEach(function (f) { var nm = enc.encode(f.name), d = f.data, c = 0xFFFFFFFF; for (var i = 0; i < d.length; i++) c = SOC_CRC[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    var lh = new DataView(new ArrayBuffer(30)), ch = new DataView(new ArrayBuffer(46)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, c, true); lh.setUint32(18, d.length, true); lh.setUint32(22, d.length, true); lh.setUint16(26, nm.length, true);
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, c, true); ch.setUint32(20, d.length, true); ch.setUint32(24, d.length, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    parts.push(new Uint8Array(lh.buffer), nm, d); cen.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + d.length; });
  var cs = cen.reduce(function (a, b) { return a + b.length; }, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [new Uint8Array(end.buffer)]), { type: 'application/zip' }); }
function socPdf(imgs) { var te = new TextEncoder(), parts = [], offs = [], len = 0, add = function (x) { var b = typeof x === 'string' ? te.encode(x) : x; parts.push(b); len += b.length; }, obj = function (n, s) { offs[n] = len; add(n + ' 0 obj\n' + s + '\nendobj\n'); }, N = imgs.length;
  add('%PDF-1.4\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [' + imgs.map(function (x, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + '] /Count ' + N + ' >>');
  imgs.forEach(function (m, i) { var p = 3 + i * 3, W = Math.round(m.w * 0.75), H = Math.round(m.h * 0.75); obj(p, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + (p + 1) + ' 0 R >> >> /Contents ' + (p + 2) + ' 0 R >>');
    offs[p + 1] = len; add((p + 1) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + m.w + ' /Height ' + m.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + m.bytes.length + ' >>\nstream\n'); add(m.bytes); add('\nendstream\nendobj\n');
    var cs = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q'; obj(p + 2, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream'); });
  var n = 3 + N * 3, xo = len, x = 'xref\n0 ' + n + '\n0000000000 65535 f \n'; for (var i = 1; i < n; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n'; add(x + 'trailer\n<< /Size ' + n + ' /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF'); return new Blob(parts, { type: 'application/pdf' }); }
function socDownload(blob, name) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); }
function sedExport(kind) { var d = ED.d, g = sedGate(d); if (g) { sedMsg('⚠ ' + g, 1); ED.tool = 'text'; sedPanel(); return Promise.resolve('blocked'); }
  if (SOC_SUM[d.tid] && !d.numsOk) { if (!confirm('الأرقام في قالب الحصاد أمثلة. اتأكدت إنها أرقام عيادتك الحقيقية ومن غير أسماء؟')) return Promise.resolve('cancel'); d.numsOk = 1; sedSaveSoon(); }
  var base = sedSlug((d.brand || {}).handle) + '_' + (d.tid || 'design'), nn = function (i) { return ('0' + (i + 1)).slice(-2); }; sedMsg('بنجهّز الملف…');
  if (kind === 'feed') return sedJpgs(d).then(function (L) {      // 2.77 (طلب المالك): التصميم بيروح «التثقيف» جاهز — الأخصائي يختار: لعملائه فوراً، أو «رشّحه للكل» (مراجعة الإدارة)
    return Promise.all(L.slice(0, 4).map(function (x) { return fdShrink(x.blob); })).then(function (xs) {
      FD.files.forEach(function (x) { if (x.url) URL.revokeObjectURL(x.url); });
      FD.files = xs.map(function (x, i) { x.url = URL.createObjectURL(x.blob); x.name = base + '_' + nn(i) + '.jpg'; x.size = x.blob.size; return x; });
      FD.f = { kind: 'image', scope: 'mine', title: String(d.name || '').slice(0, 80), body: '', link: '' }; FD.fromSoc = L.length;
      sedClose(); A.feed(); toast(L.length > 4 ? 'اتنقلت أول ٤ شرائح لـ«التثقيف» — اختار الجمهور وانشر' : 'التصميم في «التثقيف» — اختار الجمهور وانشر'); return 'feed';
    });
  });
  if (kind === 'jpg') return sedJpgs(d, ED.pi).then(function (L) { socDownload(L[0].blob, base + '_' + nn(ED.pi) + '.jpg'); sedMsg('✓ نزلت الشريحة ' + SOC.ar(ED.pi + 1)); return 'jpg'; });
  return sedJpgs(d).then(function (L) { return Promise.all(L.map(function (x) { return sedBytes(x.blob).then(function (b) { x.bytes = b; return x; }); })); }).then(function (L) {
    if (kind === 'pdf') { socDownload(socPdf(L), base + '.pdf'); sedMsg('✓ نزل PDF بـ' + SOC.ar(L.length) + ' صفحة'); return 'pdf'; }
    if (kind === 'share') { var fs = typeof File === 'function' ? L.map(function (x) { return new File([x.blob], base + '_' + nn(x.i) + '.jpg', { type: 'image/jpeg' }); }) : [];
      if (fs.length && navigator.canShare && navigator.canShare({ files: fs })) return navigator.share({ files: fs, title: d.name }).then(function () { sedMsg('✓ اتشاركت'); return 'shared'; }, function () { return 'cancel'; });
      sedMsg('الجهاز ده مش بيدعم المشاركة المباشرة، فنزّلنا الملف بدلها.'); }
    if (L.length === 1) { socDownload(L[0].blob, base + '_01.jpg'); sedMsg('✓ نزلت الصورة'); return 'jpg'; }
    socDownload(socZip(L.map(function (x) { return { name: base + '_' + nn(x.i) + '.jpg', data: x.bytes }; })), base + '.zip'); sedMsg('✓ نزل ZIP بـ' + SOC.ar(L.length) + ' شرائح مرقّمة'); return 'zip'; }); }
// ---------- الأوامر
function sedFlush() { if (ED && ED.ct) { clearTimeout(ED.ct); ED.ct = 0; sedCommit(1); } }
function sedChanged(full) { sedCommit(); if (full) sedAll(); else { sedDraw(); sedPagesDraw(); sedCtxBar(); } }
Object.assign(A, {
  sedClose: function () { sedClose(); },
  sedUndo: function () { if (ED.hp > 0) { ED.hp--; sedRestore(ED.hist[ED.hp]); } },
  sedRedo: function () { if (ED.hp < ED.hist.length - 1) { ED.hp++; sedRestore(ED.hist[ED.hp]); } },
  sedTool: function (v) { ED.tool = ED.tool === v && sedMob() ? '' : v; [].forEach.call(document.querySelectorAll('#soced .sedrail button'), function (b) { var on = b.getAttribute('data-v') === ED.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sedPanel(); setTimeout(sedFit, 0); var p = $('#sedpanel'); if (p && !p.hidden) { var f = p.querySelector('button,input,select,textarea'); if (f && sedMob()) f.focus(); } },
  sedGuides: function () { ED.guides = !ED.guides; var b = $('#soced [data-a="sedGuides"]'); if (b) { b.classList.toggle('on', ED.guides); b.setAttribute('aria-pressed', ED.guides); } sedDraw(); },
  sedGo: function (v) { ED.pi = +v; ED.sel = null; sedEndEdit(); sedPagesHtml(); sedDraw(); sedCtxBar(); sedPanel(); },
  sedPgDup: function () { var p = JSON.parse(JSON.stringify(sedPage())); p.id = socUid(); p.L.forEach(function (L) { L.id = socUid(); }); ED.d.pages.splice(ED.pi + 1, 0, p); ED.pi++; ED.sel = null; sedChanged(1); },
  sedPgDel: function (v) { var i = +v; if (ED.d.pages.length < 2) return; ED.d.pages.splice(i, 1); if (ED.pi >= ED.d.pages.length) ED.pi = ED.d.pages.length - 1; ED.sel = null; sedChanged(1); },
  sedPgMove: function (v) { var a = v.split('|'), i = +a[0], j = i + +a[1], P = ED.d.pages; if (j < 0 || j >= P.length) return; var x = P.splice(i, 1)[0]; P.splice(j, 0, x); ED.pi = j; sedChanged(1); },
  sedPick: function (v) { sedSelect(v); sedPanel(); var t = $('#sedta'); if (t && !sedMob()) t.focus(); },
  sedEditText: function () { var L = ED.sel && sedL(ED.sel); if (L) sedStartEdit(L); },
  sedSet: function (v) { sedFlush(); var i = v.indexOf('|'), k = v.slice(0, i), val = v.slice(i + 1), L = ED.sel && sedL(ED.sel); if (k === 'pagebg') { sedPage().bg = val; sedChanged(); sedPanel(); return; } if (!L) return; L[k] = val; sedChanged(); sedPanel(); },
  sedSize: function (v) { sedFlush(); var L = ED.sel && sedL(ED.sel); if (!L || L.k !== 'text') return; var f = (L.s + (+v) * 2) / L.s; L.s *= f; L.lh *= f; (L.runs || []).forEach(function (r) { if (r.s) r.s *= f; }); sedChanged(); sedPanel(); },
  sedBold: function () { sedFlush(); var L = ED.sel && sedL(ED.sel); if (!L || L.k !== 'text') return; L.wt = L.wt >= 700 ? 400 : 700; sedChanged(); sedPanel(); },
  sedFit: function () { sedFlush(); var L = ED.sel && sedL(ED.sel); if (!L || L.k !== 'text') return; var s0 = L.s, n = 0; while (SOC.layout(L, sedCtx(1)).over && L.s > s0 * 0.45 && n++ < 40) { var f = 0.96; L.s *= f; L.lh *= f; (L.runs || []).forEach(function (r) { if (r.s) r.s *= f; }); } sedChanged(); sedPanel(); sedMsg(SOC.layout(L, sedCtx(1)).over ? 'لسه طويل حتى بأصغر خط مقروء. قصّر النص شوية.' : '✓ الخط صغر ليناسب المساحة (' + SOC.ar(Math.round(L.s)) + ' بكسل)'); },
  sedZ: function (v) { sedFlush(); var P = sedPage().L, i = P.findIndex(function (L) { return L.id === ED.sel; }); if (i < 0) return; var j = Math.max(0, Math.min(P.length - 1, i + +v)); var x = P.splice(i, 1)[0]; P.splice(j, 0, x); sedChanged(); },
  sedDup: function () { sedFlush(); var L = ED.sel && sedL(ED.sel); if (!L) return; var c = JSON.parse(JSON.stringify(L)); c.id = socUid(); c.x += 24; c.y += 24; delete c.role; delete c.fd; sedPage().L.push(c); ED.sel = c.id; sedChanged(); sedSelDraw(); },
  sedDel: function () { sedFlush(); var P = sedPage().L, i = P.findIndex(function (L) { return L.id === ED.sel; }); if (i < 0) return; P.splice(i, 1); ED.sel = null; sedChanged(); sedSelDraw(); sedPanel(); sedMsg('اتحذف العنصر. تقدر ترجّعه بـ«تراجع».'); },
  sedFlip: function () { sedFlush(); var L = ED.sel && sedL(ED.sel); if (!L) return; L.flip = L.flip ? 0 : 1; sedChanged(); },
  sedAddText: function (v) { var P = socPalOf(ED.d), h = v === 'h'; sedCenterAdd({ k: 'text', w: 860, h: h ? 120 : 70, runs: [{ t: h ? 'عنوان جديد' : 'اكتب الفقرة هنا' }], f: h ? 'Alexandria' : 'Plex', wt: h ? 800 : 400, s: h ? 84 : 40, c: '@ink', lh: h ? 102 : 64, al: 'right', ly: 0, lines: h ? 2 : 3 }); var L = sedL(ED.sel); if (L) sedStartEdit(L); },
  sedAddShape: function (v) { var L = { k: 'box', w: v === 'line' ? 600 : v === 'pill' ? 520 : 360, h: v === 'line' ? 8 : v === 'pill' ? 120 : 360, fill: '@a1' }; if (v === 'round') L.rad = 48; if (v === 'circle') L.rad = 180; if (v === 'pill') L.rad = 60; if (v === 'line') L.rad = 4; sedCenterAdd(L); },
  sedAddSvg: function (v) { sedCenterAdd({ k: 'svg', svg: +v, w: 360, h: 360 }); },
  sedPal: function (v) { if (v === 'clinic') { var base = SOC.pal(typeof ED.d.pal === 'string' ? ED.d.pal : 'zenha'), r = socClinicPal(typeof ED.d.pal === 'object' ? ED.d.pal : base); ED.d.pal = r.pal; ED.palNotes = r.notes.join(' '); } else { ED.d.pal = v; ED.palNotes = ''; } sedChanged(); sedPanel(); },
  sedFixContrast: function () { var P = JSON.parse(JSON.stringify(socPalOf(ED.d))), n = []; if (SOC.contrast(P.ink, P.bg) < 4.5) { P.ink = SOC.fixContrast(P.ink, P.bg, 4.5); n.push('لون النص'); } if (SOC.contrast(P.on1, P.a1) < 4.5) { P.a1 = SOC.fixContrast(P.a1, P.on1, 4.5); n.push('اللون الأساسي'); } if (SOC.contrast(P.ci || P.ink, P.card) < 4.5) { P.ci = SOC.fixContrast(P.ci || P.ink, P.card, 4.5); n.push('نص البطاقات'); } ED.d.pal = P; ED.palNotes = n.length ? 'اتعدّل: ' + n.join('، ') + ' لأقرب درجة مقروءة.' : ''; sedChanged(); sedPanel(); },
  sedExpMenu: function () { var m = $('#sedmenu'), b = $('#soced .sedexp'); if (!m) return; if (!m.hidden) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); return; } var n = ED.d.pages.length;
    m.innerHTML = '<button type="button" role="menuitem" data-a="sedExport" data-v="jpg">JPG للشريحة الحالية</button>' + (n > 1 ? '<button type="button" role="menuitem" data-a="sedExport" data-v="zip">ZIP بـ' + SOC.ar(n) + ' شرائح مرقّمة</button>' : '') + '<button type="button" role="menuitem" data-a="sedExport" data-v="pdf">PDF ' + (n > 1 ? 'بـ' + SOC.ar(n) + ' صفحات' : '') + '</button><button type="button" role="menuitem" data-a="sedExport" data-v="share">مشاركة</button>' + (typeof FD !== 'undefined' ? '<button type="button" role="menuitem" data-a="sedExport" data-v="feed">📣 انشر في «التثقيف»</button>' : '');
    m.hidden = false; b.setAttribute('aria-expanded', 'true'); m.querySelector('button').focus(); },
  sedExport: function (v) { var m = $('#sedmenu'); if (m) m.hidden = true; return sedExport(v); }
});
// الوصفة من بنك الوجبات: الاسم والمكونات والكميات والماكروز كلها من البنك (محرك k2Rcp)، مش من المساعد ولا من القالب
function sedAutoFit(L, ctx) { var n = 0, s0 = L.s; while (SOC.layout(L, ctx).over && L.s > s0 * 0.6 && n++ < 30) { var f = 0.96; L.s *= f; L.lh *= f; (L.runs || []).forEach(function (r) { if (r.s) r.s *= f; }); } }
function sedFillMeal(m) { var pg = sedPage(), ctx = sedCtx(1), R = k2Rcp(m), rows = [], q = {}, note = null;
  pg.L.forEach(function (x) { var mm = /^list\.(\d+)\.(\d)$/.exec(x.fd || ''); if (mm && mm[2] === '0') rows.push(x); if (mm && mm[2] === '1') q[x.id] = x; if (x.fd === 'title') { sedSetText(x, m.n, ''); sedAutoFit(x, ctx); } if (x.fd === 'note') note = x; });
  rows.sort(function (a, b) { return a.y - b.y; });
  var ing = (m.ing || []).map(function (i) { return [i.n, k2Qty(k2Food(i.n), +i.e || 1)]; });
  rows.forEach(function (r, j) { var v = ing[j], qq = Object.keys(q).map(function (k) { return q[k]; }).filter(function (x) { return Math.abs(x.y - r.y) < 8; })[0]; sedSetText(r, v ? v[0] : '', ''); sedAutoFit(r, ctx); if (qq) { sedSetText(qq, v ? v[1] : '', ''); sedAutoFit(qq, ctx); } });
  if (note) { sedSetText(note, 'لكل طبق من بنك الوجبات: ' + SOC.ar(Math.round(R.kcal)) + ' سعر • بروتين ' + SOC.ar(Math.round(R.mac[0])) + 'ج • كارب ' + SOC.ar(Math.round(R.mac[1])) + 'ج • دهون ' + SOC.ar(Math.round(R.mac[2])) + 'ج', ''); sedAutoFit(note, ctx); }
  ED.d.meal = m.id || m.n; sedChanged(); sedPanel();
  sedMsg(ing.length > rows.length ? '✓ اتملت أول ' + SOC.ar(rows.length) + ' مكونات من البنك (الوجبة فيها ' + SOC.ar(ing.length) + '). زوّد سطور لو محتاج.' : '✓ اتملى الاسم والمكونات والكميات والماكروز من بنك الوجبات'); }
// ---------- أحداث المحرر
document.addEventListener('pointerdown', function (e) { if (ED && e.target.closest && e.target.closest('#sedwrap')) sedDown(e); var m = $('#sedmenu'); if (m && !m.hidden && !e.target.closest('#sedmenu') && !e.target.closest('.sedexp')) m.hidden = true; }, true);
document.addEventListener('pointermove', function (e) { if (ED && ED.drag) sedMove(e); });
document.addEventListener('pointerup', function () { if (ED) sedUp(); });
document.addEventListener('dblclick', function (e) { if (!ED || !e.target.closest || !e.target.closest('#sedwrap') || ED.editing) return; var L = sedHit(sedPt(e)); if (L && L.k === 'text') sedStartEdit(L); });
document.addEventListener('input', function (e) { if (!ED) return; var t = e.target, L = ED.sel && sedL(ED.sel);
  if (t.id === 'sedname') { ED.d.name = t.value.slice(0, 60) || 'تصميم'; sedSaveSoon(); return; }
  if (t.getAttribute('data-sedt') && L) { var k = t.getAttribute('data-sedt'); if (k === 'text') sedSetText(L, t.value); else if (k === 'hl') sedSetText(L, sedPlain(L), t.value.trim()); else if (k === 's') { var nv = Math.max(10, Math.min(400, +t.value || L.s)), f = nv / L.s; L.s = nv; L.lh *= f; } else L[k] = t.value;
    sedDraw(); var lo = SOC.layout(L, sedCtx(1)), em = $('#sedpanel .sedfl em'); if (em) { em.textContent = SOC.ar(lo.n) + '/' + SOC.ar(L.lines || 1) + ' سطر • ' + SOC.ar(sedPlain(L).length) + ' حرف'; em.className = lo.over ? 'over' : ''; } var ow = $('#sedover'); if (ow) ow.hidden = !lo.over; sedSelDraw(); clearTimeout(ED.ct); ED.ct = setTimeout(function () { sedCommit(); sedPagesDraw(); }, 500); return; }
  if (t.getAttribute('data-sedr') && L) { var p = t.getAttribute('data-sedr'), v = +t.value; if (p.indexOf('crop.') === 0) { L.crop = L.crop || { z: 1, ox: 0.5, oy: 0.5 }; L.crop[p.slice(5)] = v; } else L[p] = v; sedDraw(); clearTimeout(ED.ct); ED.ct = setTimeout(function () { sedCommit(); sedPagesDraw(); }, 400); return; }
  if (t.getAttribute('data-sedb')) { var b = ED.d.brand = ED.d.brand || socBrandDef(), bk = t.getAttribute('data-sedb'); b[bk] = t.type === 'checkbox' ? t.checked : t.value; sedDraw(); clearTimeout(ED.ct); ED.ct = setTimeout(function () { sedCommit(); sedPagesDraw(); }, 400); }
});
document.addEventListener('change', function (e) { if (!ED) return; var t = e.target, L = ED.sel && sedL(ED.sel);
  if (t.getAttribute('data-sedc')) { var k = t.getAttribute('data-sedc'); if (k === 'pagebg') sedPage().bg = t.value; else if (L) L[k] = t.value; sedChanged(); sedPanel(); return; }
  if (t.getAttribute('data-sedt') === 'f' && L) { var fam = t.value; L.f = fam; L.wt = SOC.nearWt(fam, L.wt || 400); (L.runs || []).forEach(function (r) { delete r.f; if (r.wt) r.wt = SOC.nearWt(fam, r.wt); }); sedChanged(); sedPanel();
    if (SOC.XF[fam] && SOC.xf[fam] !== 2) { sedMsg('بيتحمّل خط ' + fam + '…'); SOC.useFont(fam).then(function (ok) { if (!ok) sedMsg('⚠ تعذّر تحميل الخط. اتأكد من الاتصال وجرّب تاني', 1); else if (ED) { var m = $('#sedmsg'); if (m && !m.classList.contains('bad')) m.hidden = true; sedDraw(); sedPagesDraw(); } }); } return; }
  if (t.getAttribute('data-sedb') === 'logo') { sedChanged(); return; }
  if (t.id === 'sedright') { socLSs('soc_rights', t.checked ? 1 : 0); return; }
  if (t.getAttribute('data-sedup') && t.files && t.files[0]) { if (!socLS('soc_rights', 0)) { sedMsg('أكّد الأول إن الصورة ملكك أو معاك حق استخدامها.', 1); t.value = ''; return; } sedImgFile(t.files[0], function (src, w, h) { var L2 = ED.sel && sedL(ED.sel);
      if (L2 && (L2.k === 'svg' || L2.k === 'img')) { L2.k = 'img'; L2.src = src; delete L2.svg; L2.crop = { z: 1, ox: 0.5, oy: 0.5 }; L2.rights = 'own'; sedChanged(); sedPanel(); sedMsg('✓ اتبدلت الصورة. اضبط القص من نفس اللوحة.'); }
      else { var W = ED.d.size[0] * 0.6, H2 = W * h / w; sedCenterAdd({ k: 'img', src: src, w: W, h: H2, crop: { z: 1, ox: 0.5, oy: 0.5 }, rights: 'own' }); sedPanel(); } }); t.value = ''; return; }
  if (t.getAttribute('data-sedmeal') && t.value) { var m = k2Meals().filter(function (x) { return (x.id || x.n) === t.value; })[0]; if (!m) return; sedFillMeal(m); return; }
  if (t.getAttribute('data-sedrev')) { ED.d.consent = t.value; var r = k2Reviews().filter(function (x) { return x.key === t.value; })[0]; if (r) ED.d.pages.forEach(function (p) { p.L.forEach(function (x) { if (x.k !== 'text' || !x.fd) return; if (/(^|\.)(q|quote|t)$/.test(x.fd) && !/notes/.test(x.fd)) sedSetText(x, r.text, ''); if (/(^|\.)who$/.test(x.fd)) sedSetText(x, r.who || '', ''); }); }); sedChanged(); sedPanel(); }
});
document.addEventListener('keydown', function (e) { if (!ED || !$('#soced')) return; var t = e.target, typing = t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)), mod = e.ctrlKey || e.metaKey;
  if (mod && (e.key === 'z' || e.key === 'Z') && !typing) { e.preventDefault(); if (e.shiftKey) A.sedRedo(); else A.sedUndo(); return; }
  if (mod && (e.key === 'y' || e.key === 'Y') && !typing) { e.preventDefault(); A.sedRedo(); return; }
  if (e.key === 'Escape') { var m = $('#sedmenu'); if (m && !m.hidden) { m.hidden = true; $('#soced .sedexp').focus(); return; } if (ED.sel) { sedSelect(null); return; } if (sedMob() && ED.tool) { A.sedTool(ED.tool); return; } sedClose(); return; }
  if (!typing && ED.sel) { var L = sedL(ED.sel); if (!L) return; if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); A.sedDel(); return; } if (mod && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); A.sedDup(); return; }
    var st = e.shiftKey ? 10 : 2, mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key]; if (mv) { e.preventDefault(); L.x += mv[0]; L.y += mv[1]; sedDraw(); clearTimeout(ED.ct); ED.ct = setTimeout(function () { sedCommit(); sedPagesDraw(); }, 400); return; }
    if (e.key === 'Enter' && L.k === 'text' && t.id !== 'sedta') { e.preventDefault(); sedStartEdit(L); return; } }
  if (e.key === 'Tab') { var root = $('#soced'), F = [].filter.call(root.querySelectorAll('button:not([disabled]),input,select,textarea,[contenteditable="true"]'), function (x) { return x.offsetParent !== null; }); if (!F.length) return; var a = F[0], z = F[F.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } else if (!root.contains(document.activeElement)) { e.preventDefault(); a.focus(); } }
});
// ترتيب الشرائح بالسحب (الكمبيوتر)
document.addEventListener('dragstart', function (e) { var p = e.target.closest && e.target.closest('.sedpg'); if (!p || !ED) return; ED.dragPg = +p.getAttribute('data-pg'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(ED.dragPg)); } catch (x) {} });
document.addEventListener('dragover', function (e) { if (ED && ED.dragPg != null && e.target.closest && e.target.closest('.sedpg')) e.preventDefault(); });
document.addEventListener('drop', function (e) { if (!ED || ED.dragPg == null) return; var p = e.target.closest && e.target.closest('.sedpg'); if (!p) return; e.preventDefault(); var i = ED.dragPg, j = +p.getAttribute('data-pg'); ED.dragPg = null; if (i === j) return; var P = ED.d.pages, x = P.splice(i, 1)[0]; P.splice(j, 0, x); ED.pi = j; sedChanged(1); });
window.addEventListener('resize', function () { if (ED) { clearTimeout(ED.rt); ED.rt = setTimeout(function () { var mob = sedMob(); if (mob !== ED.mob) { ED.mob = mob; sedAll(); } else sedFit(); }, 120); } });
// ---------- «اكتب موضوعك»: طبقة TextProvider فوق تكامل الذكاء الحالي
// المزوّد بياخد {topic, tone, fields:[{id, role, max, lines, old}], keep, facts, alt} ويرجّع Promise بـ {id: نص}.
// المتصفح بيبعت الموضوع وبصمة القالب (أدوار وأطوال الخانات) والحقائق اللي اختارها الأخصائي بس: لا أسماء عملاء ولا أرقامهم.
// لإضافة مزوّد جديد: SOC_TP.add({ id, name, ok: function () { return true/false; }, write: function (req) { return Promise } }) والمفاتيح دايمًا في متغيرات بيئة المحطة.
var SOC_TP = { list: [], add: function (p) { this.list = this.list.filter(function (x) { return x.id !== p.id; }); this.list.unshift(p); },
  ready: function () { return this.list.filter(function (p) { try { return p.ok(); } catch (e) { return false; } }); },
  write: function (req) { var L = this.ready(); if (!L.length) return Promise.reject(Object.assign(new Error('«اكتب موضوعك» محتاج ربط «زنها Pro» بالمحطة. فعّله من الإعدادات ← زنها، وتقدر تكتب النص بإيدك لحد كده.'), { code: 'nokey' }));
    var i = 0, last = null; var next = function () { if (i >= L.length) return Promise.reject(last); var p = L[i++]; return p.write(req).then(function (o) { SOC_TP.used = p.name; return o; }, function (e) { last = e; if (e && (e.code === 'ailimit' || e.status === 400)) throw e; return next(); }); }; return next(); } };
SOC_TP.add({ id: 'zenha', name: 'مساعد زنها', ok: function () { return typeof HX !== 'undefined' && HX.st && HX.st.ident && typeof hxFetch === 'function'; },
  write: function (req) { return hxFetch('POST', '/v1/ai/food', Object.assign({ mode: 'social' }, req), true).then(function (j) { if (!j || j.ok === false) throw Object.assign(new Error((j && j.reason) || 'المساعد مارجّعش نص مناسب'), { status: 400 }); return j.fields || {}; }); } });
var SOC_BAN = /(سعر[ةه]?\s*حراري|سعرات|كالوري|kcal|بروتين\s*[\d٠-٩]|جرام|جنيه|ج\.م|\$|ريال|درهم|خصم|خسر(ت)?\s*[\d٠-٩]|نزل(ت)?\s*[\d٠-٩]|شفاء|يعالج|مضمون)/i;
function sedDigits(t) { return (String(t).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).match(/\d+/g) || []); }
// الخانات اللي ينفع المساعد يكتبها: مش هوية، ومش أرقام، ومش كميات الوصفة (من البنك)، ومش كلام العميل (من الآراء المأذونة)
function sedAiFields() { var d = ED.d, out = [];
  d.pages.forEach(function (pg, pi) { pg.L.forEach(function (L) { if (L.k !== 'text' || (L.role && L.role !== 'swipe') || L.guide || L.role === 'swipe') return; var t = sedPlain(L), fd = L.fd || '';
    if (!t.trim() || /^[\s\d٠-٩.,٫%+\-–×/:]+$/.test(t)) return; if (d.fam === 'rec' && (/^(list|chips)\./.test(fd) || fd === 'note' || (fd === 'title' && d.meal))) return; if (d.fam === 'tst' && /(^|\.)(q|quote|who|t)$/.test(fd)) return; if (SOC_SUM[d.tid] && /(^|\.)(n|big|stats|cells)/.test(fd)) return;
    out.push({ id: 'p' + pi + '_' + L.id, L: L, pi: pi, role: sedLabel(L), max: Math.max(6, Math.round(t.length * 1.15)), lines: L.lines || 1, old: t }); }); }); return out; }
function sedPanelAi() { var A0 = ED.ai || (ED.ai = { topic: ED.d.tid ? '' : ED.d.name, tone: 'warm', facts: '', alt: 0, res: null, pins: {} }), F = sedAiFields(), on = SOC_TP.ready().length;
  var h = '<div class="sedf"><p class="sedhint">اكتب موضوعك، والمساعد يملى نصوص التصميم بنفس الأطوال. مش بيكتب سعرات ولا ماكروز ولا أسعار ولا نتائج علاج ولا كلام على لسان عملاء.</p>'
    + '<label class="sedrow col"><span>الموضوع</span><input id="sedaitopic" maxlength="160" value="' + esc(A0.topic) + '" placeholder="مثلًا: سناكس صحية للمذاكرة"></label>'
    + '<label class="sedrow col"><span>النبرة</span><select id="sedaitone">' + [['warm', 'دافية وقريبة'], ['pro', 'مهنية'], ['fun', 'خفيفة ومرحة']].map(function (o) { return '<option value="' + o[0] + '"' + (A0.tone === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'
    + '<label class="sedrow col"><span>حقائق تحب تستخدمها (اختياري، سطر لكل حقيقة)</span><textarea id="sedaifacts" rows="2" maxlength="600" placeholder="معلومة راجعتها بنفسك">' + esc(A0.facts) + '</textarea></label>'
    + (on ? '' : '<p class="sedwarn">«اكتب موضوعك» محتاج ربط «زنها Pro» بالمحطة (الإعدادات ← زنها). لحد ما يتربط، عدّل النصوص بإيدك من تبويب «نص».</p>')
    + '<button type="button" class="socbtn" data-a="sedAiGo" data-v="all"' + (F.length ? '' : ' disabled') + '>' + (A0.res ? 'اقتراح تاني' : 'اكتب النصوص') + '</button>' + (A0.res ? ' <button type="button" class="socbtn sec" data-a="sedAiTone">غيّر النبرة</button>' : '') + '</div>';
  h += '<div class="sedf"><b>الخانات (' + SOC.ar(F.length) + ')</b>' + (A0.busy ? '<p class="sedhint" role="status">المساعد بيكتب…</p>' : '') + F.map(function (f) { var r = A0.res && A0.res[f.id], pin = !!A0.pins[f.id];
    return '<div class="sedaif' + (pin ? ' pin' : '') + '"><div class="sedfl"><b>' + esc(f.role) + (ED.d.pages.length > 1 ? ' • ش' + SOC.ar(f.pi + 1) : '') + '</b><label class="sedchk"><input type="checkbox" data-sedpin="' + f.id + '"' + (pin ? ' checked' : '') + '> ثبّت النص ده</label></div>'
      + (r ? '<p class="sedbefore"><small>قبل</small>' + esc(r.old) + '</p><p class="sedafter' + (r.over ? ' over' : '') + '"><small>بعد</small>' + esc(r.t || '— اتشال لأنه فيه رقم أو معلومة ممنوعة —') + '</p>' + (r.over ? '<p class="sedwarn">أطول من المساحة.</p>' : '')
        + '<div class="sedadd">' + (r.applied ? '<button type="button" class="socbtn sec" data-a="sedAiUndo" data-v="' + f.id + '">رجّع القديم</button>' : '<button type="button" class="socbtn sec" data-a="sedAiApply" data-v="' + f.id + '"' + (r.t ? '' : ' disabled') + '>استخدم</button>') + '<button type="button" class="socbtn sec" data-a="sedAiGo" data-v="' + f.id + '|short">أقصر</button><button type="button" class="socbtn sec" data-a="sedAiGo" data-v="' + f.id + '">اقتراح تاني</button></div>'
        : '<p class="sedbefore">' + esc(f.old.slice(0, 90)) + '</p>') + '</div>'; }).join('') + '</div>';
  return h; }
function sedAiApply(f, r) { var L = sedL2(f.id); if (!L || !r.t) return; var hl = sedHl(L), w = r.t.split(' '); r.prev = sedPlain(L); r.prevRuns = JSON.parse(JSON.stringify(L.runs)); sedSetText(L, r.t, hl && w.length > 2 ? w.slice(-1)[0] : ''); r.applied = 1; var lo = SOC.layout(L, socCtx(ED.d, f.pi, 1)); r.over = lo.over; }
function sedL2(fid) { var m = /^p(\d+)_(.+)$/.exec(fid); if (!m || !ED.d.pages[+m[1]]) return null; return ED.d.pages[+m[1]].L.filter(function (x) { return x.id === m[2]; })[0] || null; }
function sedAiRun(only, short) { var A0 = ED.ai, t = $('#sedaitopic'); if (t) A0.topic = t.value.trim(); var fe = $('#sedaifacts'); if (fe) A0.facts = fe.value; var to = $('#sedaitone'); if (to) A0.tone = to.value;
  if (A0.topic.length < 2) { sedMsg('اكتب الموضوع الأول.', 1); if (t) t.focus(); return Promise.resolve('notopic'); }
  var F = sedAiFields(), W = F.filter(function (f) { return !A0.pins[f.id] && (!only || f.id === only); }), keep = F.filter(function (f) { return A0.pins[f.id]; }).map(function (f) { return f.old; }), facts = A0.facts.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6);
  if (!W.length) { sedMsg('كل الخانات متثبتة. شيل التثبيت من خانة عشان المساعد يكتبها.', 1); return Promise.resolve('pinned'); }
  A0.alt++; A0.busy = 1; sedPanel(); var req = { topic: A0.topic, tone: A0.tone, fields: W.map(function (f) { return { id: f.id, role: f.role, max: short ? Math.max(6, Math.round(f.old.length * 0.7)) : f.max, lines: f.lines, old: f.old }; }), keep: keep, facts: facts, alt: A0.alt };
  var ok = {}; sedDigits(A0.topic + ' ' + facts.join(' ')).forEach(function (d) { ok[d] = 1; });
  return SOC_TP.write(req).then(function (o) { A0.busy = 0; A0.res = A0.res || {}; var redo = [];
    W.forEach(function (f) { var v = String(o[f.id] || '').replace(/\s+/g, ' ').trim(); if (v.length > f.max + 4) v = v.slice(0, f.max).replace(/\s+\S*$/, ''); if (SOC_BAN.test(v) || sedDigits(v).some(function (d) { return !ok[d]; })) v = '';
      var old = A0.res[f.id]; if (old && old.applied) { var L = sedL2(f.id); if (L) L.runs = old.prevRuns; } var r = A0.res[f.id] = { t: v, old: old && old.applied ? old.prev : f.old }; if (v) { sedAiApply(f, r); if (r.over && !short) redo.push(f.id); } });
    sedChanged(1); ED.tool = 'ai'; sedPanel(); sedMsg('✓ المساعد كتب ' + SOC.ar(W.length) + ' خانة' + (SOC_TP.used ? ' (' + SOC_TP.used + ')' : '') + '. راجع «قبل/بعد» لكل خانة.');
    return redo.reduce(function (p, id) { return p.then(function () { return sedAiRun(id, 1); }); }, Promise.resolve()).then(function () { return 'ok'; });
  }, function (e) { A0.busy = 0; sedPanel(); sedMsg((e && e.message) || 'المساعد مش متاح دلوقتي. النصوص زي ما هي، وتقدر تعدّلها بإيدك.', 1); return 'fail'; }); }
Object.assign(A, {
  sedAiGo: function (v) { var a = String(v || 'all').split('|'); return sedAiRun(a[0] === 'all' ? '' : a[0], a[1] === 'short'); },
  sedAiTone: function () { var T = ['warm', 'pro', 'fun'], s = $('#sedaitone'); ED.ai.tone = T[(T.indexOf(s ? s.value : ED.ai.tone) + 1) % 3]; if (s) s.value = ED.ai.tone; return sedAiRun(''); },
  sedAiApply: function (v) { var r = ED.ai.res[v], f = sedAiFields().filter(function (x) { return x.id === v; })[0]; if (!r || !f) return; sedAiApply(f, r); sedChanged(1); ED.tool = 'ai'; sedPanel(); },
  sedAiUndo: function (v) { var r = ED.ai.res[v], L = sedL2(v); if (!r || !L || !r.applied) return; L.runs = r.prevRuns; r.applied = 0; r.over = 0; sedChanged(1); ED.tool = 'ai'; sedPanel(); }
});
document.addEventListener('change', function (e) { var t = e.target; if (!ED || !t.getAttribute || !t.getAttribute('data-sedpin')) return; ED.ai.pins[t.getAttribute('data-sedpin')] = t.checked ? 1 : 0; t.closest('.sedaif').classList.toggle('pin', t.checked); });
window.SOC_TP = SOC_TP; window.SOCFONTS = SOC_FONTS;   // 2.58 للاختبارات
// للاختبارات الآلية: قراءة حالة المحرر فقط
window.SOCED = { st: function () { return ED; }, box: sedBox, page: sedPage, layout: function (L) { return SOC.layout(L, sedCtx(1)); }, k2: { meals: function () { return k2Meals(); }, rcp: function (m) { return k2Rcp(m); }, ppl: function () { return k2Ppl(); } } };
