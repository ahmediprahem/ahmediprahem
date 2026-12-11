// ================= 2.30 «زنها بودي» في «زنها Pro» — تبويب في ملف العميل (موافقة المالك 2026-12-06)
// المصادر: صورة/PDF يرفعها الأخصائي، صور InBody من «زنها» (c.hx.wkimgs)، ملفات الشات (lb7Find)، إدخال العميل اليدوي (c.hx.inb)، أو إدخال يدوي.
// القراءة على الجهاز (pdf.js / Tesseract من /vendor) ← تجهيل ← المحطة mode inbody (أرقام الورقة فقط) ← مراجعة وتعديل كل قيمة.
// كل الحساب محدد في ZB.analyze (zb_core.js)؛ المساعد يكتب التعليقات فقط (mode bodytx) والقالب بديل دائم.
// «اعتماد وتطبيق»: الفحص في الملف الطبي (c.med.body + سطر زيارة mf) + ما يختاره الأخصائي (الوزن والدهون، السعرات والبروتين، موعد القياس) بعد تأكيد.
// «إرسال لزنها»: رسالة مشفّرة {t:'zbody'} بنسخة العميل فقط (متجه المجسم + 4 مؤشرات + الحشوية + التعليقات المعتمدة + الهدف + موعد القياس).
var ZBS = { c: '', sc: null, o: {}, tx: null, st: '', err: '', img: '', by: '', vw: 'pro', fm: 'pair', t: 1, lay: 'b', pal: 'state', sel: null, vm: 'kg', vkg: null, vlv: null, vAft: 1, ap: { w: 1, kc: 1, ap: 1 }, pv: 'pro', pc: 'c', print: 0 };
var ZB_V = [['w', 'الوزن', 'كجم'], ['smm', 'العضل الهيكلي', 'كجم'], ['bfm', 'كتلة الدهون', 'كجم'], ['pbf', 'نسبة الدهون', '%'], ['ffm', 'الكتلة الخالية من الدهون', 'كجم'], ['vfl', 'الدهون الحشوية', 'مستوى'], ['tbw', 'مية الجسم', 'لتر'], ['ecwr', 'ECW/TBW', ''], ['pa', 'زاوية الطور', '°'], ['bmr', 'الحرق الأساسي (الجهاز)', 'سعر'], ['bmi', 'مؤشر الكتلة', ''], ['score', 'InBody Score', '']];
var ZB_PRO = { ecwr: 1, pa: 1, bmr: 1, score: 1, tbw: 1, ffm: 1, bmi: 1 };     // لا تظهر في نسخة العميل
var ZB_ACT = [1.2, 1.375, 1.55, 1.725, 1.9];
function zbC() { var c = cur(); if (c && ZBS.c !== c.code) { ZBS = { c: c.code, sc: null, o: zbOpts(c), tx: null, st: '', err: '', img: '', by: '', vw: 'pro', fm: 'pair', t: 1, lay: 'b', pal: 'state', sel: null, vm: 'kg', vkg: null, vlv: null, vAft: 1, ap: { w: 1, kc: 1, ap: 1 }, pv: 'pro', pc: 'c', print: 0 }; var L = zbList(c); if (L.length) zbLoad(c, L[L.length - 1]); } return c; }
function zbList(c) { return (c.med && c.med.body) || []; }
function zbOpts(c) {
  var act = 1.375; try { (D.settings.activity || []).forEach(function (a) { if (a[0] === c.activity) act = a[1]; }); } catch (e) { }
  var g = 0; try { (D.settings.goals || []).forEach(function (x) { if (x[0] === c.goal) g = x[1]; }); } catch (e) { }
  return { goal: g < 0 ? 'loss' : g > 0 ? 'gain' : 'loss', weeks: 12, act: act, train: true, kidney: (c.conditions || []).indexOf('أمراض الكلى') >= 0, plateau: false, cycle: false, intake: '', pbfT: '', leanT: '', bmrM: '' };
}
function zbBase(c) { return { date: medToday(), device: '', sex: c.sex === 'أنثى' ? 'f' : 'm', age: +c.age || null, height: +c.height || null, v: {}, seg: { lean: {}, fat: {} } }; }
function zbLoad(c, r) { ZBS.sc = JSON.parse(JSON.stringify(r.sc)); var o = zbOpts(c); for (var k in r.o || {}) o[k] = r.o[k]; ZBS.o = o; ZBS.tx = r.tx ? JSON.parse(JSON.stringify(r.tx)) : null; ZBS.id = r.id; ZBS.saved = r.id; ZBS.vkg = r.vkg != null ? r.vkg : null; ZBS.vlv = r.vlv != null ? r.vlv : null; ZBS.vm = r.vm || 'kg'; }
function zbPrev(c) { var L = zbList(c).filter(function (r) { return r.id !== ZBS.saved && r.sc && r.sc.date && ZBS.sc && r.sc.date < ZBS.sc.date; }); return L.length ? L[L.length - 1].sc : null; }
function zbA(c) { if (!ZBS.sc) return null; var o = {}; for (var k in ZBS.o) o[k] = ZBS.o[k]; o.prev = zbPrev(c); return ZB.analyze(ZBS.sc, o); }
function zbTx(A) { var t = A.tx, x = ZBS.tx; if (!x) return t; var o = { seg: {}, sum: { pro: (x.sum && x.sum.pro) || t.sum.pro, cli: (x.sum && x.sum.cli) || t.sum.cli }, coach: x.coach || '' }; ZB.SEGS.forEach(function (s) { var a = (x.seg || {})[s] || {}; o.seg[s] = { pro: a.pro || t.seg[s].pro, cli: a.cli || t.seg[s].cli }; }); return o; }
function zbVisc(A) {                                   // الحشوية: بالكيلو (تنبؤ) أو بالمستوى (يدوي) — الافتراضي: الوصول للمستهدف
  var lv0 = A.visc.lv0; if (lv0 == null) return null; var kgT = A.t.w != null && A.v.w ? Math.max(0, ZB.r1(A.v.w - A.t.w)) : 0;
  var kg = ZBS.vkg != null ? ZBS.vkg : kgT, aft = ZBS.vm === 'lv' && ZBS.vlv != null ? ZBS.vlv : ZB.r1(ZB.vpred(lv0, A.v.bfm || 20, kg));
  var s0 = ZB.sat(A.v.bfm, lv0), s1 = ZBS.vm === 'lv' ? Math.max(2, s0 - (lv0 - aft) * 0.4) : Math.max(2, s0 - kg * ZB.R.vShare * 0.45);
  return { lv0: lv0, aft: aft, kg: kg, kgT: kgT, s0: s0, s1: s1 };
}
// ---------- القراءة: محلية + تجهيل + المحطة
function zbDeid(t) {
  return String(t || '').split(/\r?\n/).map(function (l) {
    if (typeof LB7_PII !== 'undefined' && LB7_PII.test(l) && !/\b(age|height|gender|weight)\b/i.test(l)) return '';
    l = l.replace(/\b(name|patient)\b\s*[:：]?\s*[^\d\n]{0,40}/ig, ' ').replace(/\bID\b\s*[:#]?\s*[\w-]+/g, ' ').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, ' ').replace(/\+?\d[\d\s-]{8,}\d/g, ' ').replace(/\b\d{7,}\b/g, ' ').replace(/\s{2,}/g, ' ').trim();
    return /\d/.test(l) ? l : '';
  }).filter(Boolean).join('\n').slice(0, 7000);
}
var ZB_LOC = [['w', /\bweight\b/i], ['smm', /skeletal\s*muscle\s*mass|\bsmm\b/i], ['bfm', /body\s*fat\s*mass|\bbfm\b/i], ['pbf', /percent\s*body\s*fat|\bpbf\b/i], ['ffm', /fat\s*free\s*mass|\bffm\b/i], ['tbw', /total\s*body\s*water|\btbw\b/i], ['vfl', /visceral\s*fat\s*level/i], ['ecwr', /ecw\s*\/\s*tbw/i], ['pa', /phase\s*angle/i], ['bmr', /basal\s*metabolic\s*rate|\bbmr\b/i], ['bmi', /\bbmi\b|body\s*mass\s*index/i]];
function zbLocal(t) {                                   // قراءة محلية بالقواعد (بلا مساعد أو بلا ربط بالمحطة)
  var v = {}, sc = { v: v, seg: { lean: {}, fat: {} } };
  String(t).split('\n').forEach(function (l) { ZB_LOC.forEach(function (q) { if (v[q[0]] != null) return; var m = l.match(q[1]); if (!m) return; var n = l.slice(m.index + m[0].length).replace(/\([^)]*\)/g, ' ').match(/(\d+(?:[.,]\d+)?)/); if (n) v[q[0]] = +n[1].replace(',', '.'); }); });
  var d = /\b((?:19|20)\d\d)[.\/-](\d{1,2})[.\/-](\d{1,2})\b/.exec(t); if (d) sc.date = d[1] + '-' + ('0' + d[2]).slice(-2) + '-' + ('0' + d[3]).slice(-2);
  return sc;
}
function zbMerge(c, j) {
  var sc = zbBase(c), v = j.v || {}; for (var k in v) if (ZB.num(v[k]) != null) sc.v[k] = ZB.num(v[k]);
  if (j.date && /^\d{4}-\d\d-\d\d$/.test(j.date)) sc.date = j.date; if (j.device) sc.device = String(j.device).slice(0, 30);
  if (j.sex === 'm' || j.sex === 'f') sc.sex = j.sex; if (ZB.num(j.age)) sc.age = ZB.num(j.age); if (ZB.num(j.height)) sc.height = ZB.num(j.height);
  ['lean', 'fat'].forEach(function (q) { var s = (j.seg || {})[q] || {}; ZB.SEGS.forEach(function (g) { if (s[g]) sc.seg[q][g] = { kg: ZB.num(s[g].kg), pct: ZB.num(s[g].pct) }; }); });
  return sc;
}
// 2.32 قصاصة ورقة InBody للمساعد (قياس على صور جوال حقيقية): قصاصة التحاليل كانت تقطع أعلى الورقة (الوزن والماء والكتلة الخالية)
// وأسفلها (قيم الرجلين)، وأحياناً من النسخة الأبيض والأسود المشوّهة. هنا: الورقة كلها من أول قسم «Body Composition» لحد قبل «History»،
// من النسخة الرمادية، ورأس الورقة (الاسم والـID والتليفون) خارجها، وأي سطر فيه بيانات شخصية جوّاها يتغطّى بالأبيض.
function zbCrop(r) {
  var o = (r.all || []).filter(function (q) { return q.cv && q.lines && q.lines.length; })[0]; if (!o) return r.crop || null;
  var L = o.lines, cv = o.cv, H = cv.height, y0 = -1, y1 = H, i, pii = function (t) { return /\d{9,}/.test(t) || /\b(name|patient|mobile|phone|tel|e-?mail|address)\b/i.test(t) || /@/.test(t); };
  // بداية القصاصة: بعد صف رأس الورقة (ID / الطول / السن / النوع / تاريخ الفحص) — وفيه الاسم والـID؛ وإن لم يُقرأ فقبل أول قسم
  for (i = 0; i < L.length; i++) if (L[i].b.y1 < H * 0.3 && (/\b(ID|Height|Age|Gender|Test\s*Date|Date\s*\/\s*Time)\b/i.test(L[i].t) || pii(L[i].t))) y0 = Math.max(y0, L[i].b.y1 + 4);
  for (i = 0; i < L.length; i++) if (L[i].b.y0 < H * 0.4 && /compos[il]tion|muscle\s*[-–]?\s*fat/i.test(L[i].t)) { if (L[i].b.y0 - 12 > y0) y0 = L[i].b.y0 - 12; break; }   // أول قسم: لا بقايا من صف الرأس
  if (y0 < 0) for (i = 0; i < L.length; i++) if (/compos[il]tion|muscle\s*[-–]?\s*fat|segmental|obesity/i.test(L[i].t)) { y0 = L[i].b.y0 - 12; break; }
  if (y0 < 0) return r.crop || null;
  for (i = 0; i < L.length; i++) if (L[i].b.y0 > y0 + H * 0.3 && /hist[o0]ry/i.test(L[i].t)) { y1 = L[i].b.y0 - 6; break; }   // سجل القياسات السابقة لا يلزم
  y0 = Math.max(0, y0); if (y1 - y0 < H * 0.2) return r.crop || null;
  var k = Math.min(1, 1600 / cv.width), c = document.createElement('canvas'); c.width = Math.round(cv.width * k); c.height = Math.round((y1 - y0) * k);
  var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(cv, 0, y0, cv.width, y1 - y0, 0, 0, c.width, c.height);
  for (i = 0; i < L.length; i++) { var b = L[i].b; if (b.y1 < y0 || b.y0 > y1) continue; if (pii(L[i].t)) g.fillRect((b.x0 - 4) * k, (b.y0 - y0 - 3) * k, (b.x1 - b.x0 + 8) * k, (b.y1 - b.y0 + 6) * k); else if (b.y0 < y0) g.fillRect((b.x0 - 4) * k, 0, (b.x1 - b.x0 + 8) * k, Math.min(b.y1 - y0, H * 0.012) * k); }   // أي سطر شخصي داخلها، أو بقايا سطر من الرأس (الورقة مايلة)، يتغطّى
  for (var q = 0.85; q >= 0.45; q -= 0.1) { var u = c.toDataURL('image/jpeg', q).split(',')[1]; if (u.length < 900000) return { b64: u, url: 'data:image/jpeg;base64,' + u }; }
  return r.crop || null;
}
function zbStart(c, sc, by) { ZBS.sc = sc; ZBS.tx = null; ZBS.id = 'b' + Date.now().toString(36); ZBS.saved = ''; ZBS.vkg = null; ZBS.vlv = null; ZBS.by = by || ''; ZBS.st = ''; ZBS.sel = null; ZBS.fm = 'pair'; }
// 2.34 شاشة الانتظار (اختيار المالك: «الجسم بيتملي»): المجسم بيتلوّن من تحت لفوق مع عدّاد 0–100 مربوط بالتقدّم الحقيقي، وسطر بيقول بنعمل إيه
function zbProg(p, st) {
  ZBS.prog = Math.max(ZBS.prog || 0, Math.min(100, p)); if (st) ZBS.st = st; var el = document.getElementById('zbload'); if (!el) return;
  var n = Math.round(ZBS.prog); el.style.setProperty('--p', n + '%'); el.setAttribute('aria-valuenow', n); var a = el.querySelector('.zbldn'), b = el.querySelector('.zbldt'); if (a) a.textContent = n; if (b && st) b.textContent = st;
}
function zbLoader(c) {
  var n = Math.round(ZBS.prog || 0), f = ZB.fig2d({ sex: c && c.sex === 'f' ? 'f' : 'm', s: {} }, { mode: 'ideal', layer: 'b' });
  return '<div class="zbload" id="zbload" role="progressbar" aria-label="قراءة الفحص" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + n + '" style="--p:' + n + '%"><div class="zbldf" aria-hidden="true"><div class="zbldg">' + f + '</div><div class="zbldc">' + f + '</div></div>'
    + '<div class="zbldx"><b><span class="zbldn">' + n + '</span><small>%</small></b><p class="zbldt" aria-live="polite">' + esc(ZBS.st || '') + '</p></div></div>';
}
function zbThumb(blob) { return lb7ImgEl(blob).then(function (im) { var k = Math.min(1, 1100 / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height)), cv = document.createElement('canvas'); cv.width = Math.round((im.naturalWidth || im.width) * k); cv.height = Math.round((im.naturalHeight || im.height) * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.75); }); }
function zbRead(c, blob) {
  var pdf = blob.type === 'application/pdf', creep = 0; ZBS.st = pdf ? 'بنفتح ملف PDF على جهازك…' : 'بنفتح الصورة على جهازك…'; ZBS.err = ''; ZBS.prog = 2; main();
  var stop = function () { if (creep) clearInterval(creep); creep = 0; };
  if (!pdf) try { if (ZBS.img) URL.revokeObjectURL(ZBS.img); ZBS.img = URL.createObjectURL(blob); } catch (e) { }
  ZBS.thumb = null; ZBS.wkid = null; if (!pdf) zbThumb(blob).then(function (u) { ZBS.thumb = u; }, function () { });      // 2.74: نسخة مصغّرة من الورقة تتحفظ مع الفحص (الوسائط والملف الطبي)
  var crop = null;
  return (pdf ? (zbProg(20, 'بنقرا الأرقام من الملف على جهازك…'), lb7Pdf(blob)) : lb7ImgEl(blob).then(function (im) { zbProg(5, 'بنقرا الأرقام من الورقة على جهازك…'); return lb7Ocr([lb7Prep(im, 'gray'), lb7Prep(im)], true, function (f) { zbProg(5 + f * 75); }); })).then(function (r) {
    zbProg(82, 'بنخفي الاسم والبيانات الشخصية…'); var clean = zbDeid(r.t); crop = zbCrop(r); if (clean.replace(/\D/g, '').length < 6) throw new Error('لم أقرأ أرقام كفاية في الورقة. صوّرها من قريب وبإضاءة كويسة ومن غير ميل.');
    var linked = typeof HX !== 'undefined' && HX.st && HX.st.ident;
    if (!linked) { ZBS.err = 'اربط «زنها Pro» بالمحطة للقراءة الذكية؛ دي قراءة محلية — راجع كل رقم.'; return { j: zbLocal(clean), by: 'local' }; }
    zbProg(86, 'بنرتّب الأرقام بالمساعد (أرقام الورقة بس، من غير اسم)…'); creep = setInterval(function () { zbProg((ZBS.prog || 86) + (97 - (ZBS.prog || 86)) * 0.08); }, 400);
    return lb7Post('/v1/ai/food', crop ? { mode: 'inbody', text: clean, img: crop.b64, mime: 'image/jpeg' } : { mode: 'inbody', text: clean })
      .then(function (j) { return { j: j, by: j.vis ? 'aiv' : 'ai' }; }, function (e) { ZBS.err = 'تعذّر المساعد (' + e.message + ')؛ دي قراءة محلية — راجع كل رقم.'; return { j: zbLocal(clean), by: 'local' }; });
  }).then(function (r) {
    stop(); zbProg(100, 'بنراجع الحسابات… خلصنا ✓'); ZBS.prog = null; var sc = zbMerge(c, r.j); if (Object.keys(sc.v).length < 3) { ZBS.err = (ZBS.err ? ZBS.err + ' ' : '') + 'قريت أرقام قليلة؛ كمّلها بإيدك.'; }
    zbStart(c, sc, r.by); main(); toast('✓ اتقرت الورقة — راجع الأرقام قبل الاعتماد');
  }).catch(function (e) { stop(); ZBS.st = ''; ZBS.prog = null; ZBS.err = e.message || 'تعذّرت القراءة'; main(); });
}
// ---------- الواجهة
function zbN(x, d) { return ZB.fmt(x, d); }
function zbSt(s) { return s === 'lo' ? 'أقل من المعدل' : s === 'hi' ? 'أعلى من المعدل' : s === 'ok' ? 'طبيعي' : ''; }
function zbSrc(c) {
  var x = c.hx || {}, im = (x.wkimgs || []).filter(function (q) { return q.kind === 'inb'; }).slice(-6).reverse(), hb = (x.inb || []).slice(-1)[0];
  var docs = []; (x.msgs || []).forEach(function (m) { if (m.from === 'c' && m.doc && window.HXD && !HXD.gone(lb7Doc(m)) && /^(image\/|application\/pdf)/.test(m.doc.m || '')) docs.push(m); }); docs = docs.slice(-4).reverse();
  var L = zbList(c);
  return '<div class="ucard zbsrc"><h3>' + IC('upload') + ' ابدأ تحليل InBody</h3><p class="small">الورقة بتتقري على جهازك، والاسم والهوية مابيخرجوش منه. بعدها بتراجع كل رقم قبل أي حفظ.</p>'
    + '<div class="zbsrcb"><label class="zbup"><input type="file" id="zbFile" accept="image/*,application/pdf" hidden>' + IC('image') + '<b>ارفع صورة أو PDF للورقة</b><small>InBody 270 / 570 / 770 / 970 وغيرها</small></label>'
    + '<button class="sec" data-a="zbManual">' + IC('edit') + ' إدخال يدوي</button>' + (hb ? '<button class="sec" data-a="zbHinb">' + IC('phone') + ' اللي سجّله العميل في «زنها» (' + mdDate(hb.ts) + ')</button>' : '') + '</div>'
    + (im.length ? '<h4>صور InBody من «زنها»</h4><div class="zbims">' + im.map(function (q) { return '<button class="zbim" data-a="zbImg" data-v="' + esc(q.id) + '" aria-label="اقرأ صورة InBody بتاريخ ' + mdDate(q.ts) + '"><img alt="" src="' + q.img + '"><span>' + mdDate(q.ts) + '</span></button>'; }).join('') + '</div>' : '')
    + (docs.length ? '<h4>ملفات من المحادثة</h4><div class="zbdocs">' + docs.map(function (m) { return '<button class="sec sm" data-a="zbDoc" data-v="' + esc(String(m.ts)) + '">' + IC('file') + ' ' + esc((m.doc.nm || (m.doc.m === 'application/pdf' ? 'PDF' : 'صورة')).slice(0, 30)) + ' • ' + mdDate(m.ts) + '</button>'; }).join('') + '</div>' : '')
    + (L.length ? '<h4>فحوصات محفوظة</h4><div class="zbdocs">' + L.slice().reverse().map(function (r) { return '<button class="sec sm' + (r.id === ZBS.saved ? ' on' : '') + '" data-a="zbOpen" data-v="' + esc(r.id) + '">' + esc(r.sc.date || '') + ' • ' + zbN(ZB.num(r.sc.v.w)) + ' كجم</button>'; }).join('') + '</div>' : '')
    + (ZBS.prog != null ? zbLoader(c) : ZBS.st ? '<p class="zbbusy" role="status"><span class="zbspin"></span>' + esc(ZBS.st) + '</p>' : '') + (ZBS.err ? '<p class="zberr" role="alert">' + esc(ZBS.err) + '</p>' : '') + '</div>';
}
function zbKpis(A, cli) {
  var cm = {}; (A.cmp || []).forEach(function (q) { cm[q.k] = q; });
  var one = function (k, l, u, d, good) { var v = A.v[k], q = cm[k], ar = q && q.d ? (q.d > 0 ? '▲ ' : '▼ ') + zbN(Math.abs(q.d)) : '', cl = q && q.d ? ((q.d < 0) === good ? 'up' : 'dn') : ''; return '<div class="zbkpi"><span>' + l + '</span><b>' + zbN(v, d) + '<small>' + u + '</small></b>' + (ar ? '<i class="' + cl + '">' + ar + '</i>' : '') + '</div>'; };
  return '<div class="zbkpis">' + one('w', 'الوزن', 'كجم', 1, true) + one('pbf', 'نسبة الدهون', '%', 1, true) + one('smm', 'العضل', 'كجم', 1, false) + (A.v.vfl != null ? one('vfl', 'الدهون الحشوية', 'مستوى', 0, true) : '') + '</div>';
}
function zbBar(k, v, A) {                               // موضع القراءة على شريط (أقل | طبيعي | أعلى) حسب قواعد ب0
  var R = ZB.R, rg = k === 'pbf' ? R.pbf[A.sex] : k === 'vfl' ? [1, R.vfl - 1] : k === 'ecwr' ? R.ecwr : k === 'pa' ? [R.pa, 9] : k === 'bmi' ? [18.5, 24.9] : null; if (!rg || v == null) return '<div class="zbbar off"></div>';
  var lo = rg[0] - (rg[1] - rg[0]) * 0.9, hi = rg[1] + (rg[1] - rg[0]) * 1.1, p = Math.max(2, Math.min(98, (v - lo) / (hi - lo) * 100));
  return '<div class="zbbar" aria-hidden="true"><i style="right:calc(' + p.toFixed(1) + '% - 2px)"></i></div>';
}
function zbReadings(A) {
  var sc = ZBS.sc, conf = { high: 'عالية', mid: 'متوسطة', low: 'ضعيفة' }[A.conf];
  return '<div class="ucard zbrd"><h3>القراءات <small>' + esc(sc.device || 'InBody') + ' • ' + esc(sc.date || '') + '</small><span class="zbp zbconf c-' + A.conf + '">دقة القراءة: ' + conf + (ZBS.by ? ' • ' + ({ ai: 'قراءة ذكية', aiv: 'قراءة ذكية بالصورة', local: 'قراءة محلية', manual: 'إدخال يدوي', hinb: 'من «زنها»' }[ZBS.by] || '') : '') + '</span></h3>'
    + '<div class="zbrows">' + ZB_V.map(function (f) {
      var v = A.v[f[0]] != null ? A.v[f[0]] : null, raw = sc.v[f[0]];
      return '<div class="zbrow' + (ZB_PRO[f[0]] ? ' zbp' : '') + '"><label for="zbv_' + f[0] + '">' + f[1] + '</label>' + zbBar(f[0], v, A) + '<span class="zbin"><input id="zbv_' + f[0] + '"' + (A.bad[f[0]] ? ' class="zbbad" aria-invalid="true" title="راجع الرقم ده مع الورقة"' : '') + ' inputmode="decimal" data-zv="' + f[0] + '" value="' + (raw != null ? esc(String(raw)) : '') + '" placeholder="' + (v != null && raw == null ? esc(zbN(v, f[0] === 'ecwr' ? 3 : 1)) : '—') + '"><small>' + f[2] + '</small></span></div>';
    }).join('') + '</div>'
    + '<details class="zbp zbmore"' + (Object.keys(A.bad).some(function (x) { return x.indexOf('.') > 0; }) ? ' open' : '') + '><summary>بيانات الفحص والأجزاء الخمسة</summary><div class="zbmeta"><label>التاريخ<input type="date" data-zm="date" value="' + esc(sc.date || '') + '"></label><label>الجنس<select data-zm="sex"><option value="m"' + (sc.sex === 'm' ? ' selected' : '') + '>ذكر</option><option value="f"' + (sc.sex === 'f' ? ' selected' : '') + '>أنثى</option></select></label><label>العمر<input inputmode="numeric" data-zm="age" value="' + esc(sc.age == null ? '' : String(sc.age)) + '"></label><label>الطول (سم)<input inputmode="numeric" data-zm="height" value="' + esc(sc.height == null ? '' : String(sc.height)) + '"></label></div>'
    + '<table class="zbsegt"><thead><tr><th>الجزء</th><th>عضل كجم</th><th>عضل %</th><th>دهون كجم</th><th>دهون %</th></tr></thead><tbody>' + ZB.SEGS.map(function (s) { var l = sc.seg.lean[s] || {}, f = sc.seg.fat[s] || {}, inp = function (q, k, x) { return '<td><input' + (A.bad[q + '.' + s + '.' + k] ? ' class="zbbad" aria-invalid="true"' : '') + ' inputmode="decimal" data-zs="' + q + '.' + s + '.' + k + '" value="' + (x[k] != null ? esc(String(x[k])) : '') + '" aria-label="' + ZB.SEGN[s] + ' ' + (q === 'lean' ? 'عضل' : 'دهون') + ' ' + (k === 'kg' ? 'كجم' : '%') + '"></td>'; }; return '<tr><th>' + ZB.SEGN[s] + '</th>' + inp('lean', 'kg', l) + inp('lean', 'pct', l) + inp('fat', 'kg', f) + inp('fat', 'pct', f) + '</tr>'; }).join('') + '</tbody></table></details>'
    + (A.chk.length ? '<p class="zbp zbchkh" role="status">⚠ ' + A.chk.length + (A.chk.length > 1 ? ' ملاحظات' : ' ملاحظة') + ' على القراءة — الخانات المعلّمة بالأحمر راجعها مع الورقة:</p><ul class="zbp zbchk">' + A.chk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (ZBS.img ? '<details class="zbp"><summary>الورقة الأصلية</summary><img class="zbsheet" alt="ورقة InBody" src="' + ZBS.img + '"></details>' : '') + '</div>';
}
function zbInputs(A) {
  var o = ZBS.o, sel = function (k, L) { return '<select data-zo="' + k + '">' + L.map(function (x) { return '<option value="' + x[0] + '"' + (String(o[k]) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; };
  var ck = function (k, l) { return '<label class="zbck"><input type="checkbox" data-zo="' + k + '"' + (o[k] ? ' checked' : '') + '>' + l + '</label>'; };
  return '<div class="ucard zbp zbinp"><h3>المدخلات</h3><div class="zbgrid">'
    + '<label>الهدف' + sel('goal', Object.keys(ZB.GOALS).map(function (k) { return [k, ZB.GOALS[k]]; })) + '</label>'
    + '<label>المدة (أسبوع)<input inputmode="numeric" data-zo="weeks" value="' + esc(String(o.weeks)) + '"></label>'
    + '<label>النشاط' + sel('act', ZB.R.act) + '</label>'
    + '<label>الحرق الأساسي بـ' + sel('bmrM', [['', 'تلقائي'], ['katch', 'Katch-McArdle'], ['mif', 'Mifflin-St Jeor'], ['dev', 'قراءة الجهاز']]) + '</label>'
    + '<label>نسبة الدهون المستهدفة %<input inputmode="decimal" data-zo="pbfT" value="' + esc(String(o.pbfT)) + '" placeholder="' + esc(zbN(A.t.pbf)) + '"></label>'
    + '<label>الكتلة الخالية المستهدفة<input inputmode="decimal" data-zo="leanT" value="' + esc(String(o.leanT)) + '" placeholder="' + esc(zbN(A.t.lean)) + '"></label>'
    + '<label>سعرات العميل الفعلية (متوسط)<input inputmode="numeric" data-zo="intake" value="' + esc(String(o.intake)) + '" placeholder="من سجله"></label>'
    + '</div><div class="zbcks">' + ck('train', 'بيتمرن مقاومة') + ck('plateau', 'ثبات وزن مع التزام') + ck('kidney', 'مرض كلوي') + ck('cycle', 'يحب المرونة (كارب سايكل)') + '</div></div>';
}
function zbChange(A) {
  if (!A.cmp || !A.cmp.length) return '';
  var nm = { w: 'الوزن', bfm: 'الدهون', smm: 'العضل', pbf: 'نسبة الدهون', vfl: 'الحشوية' }, sc = 2;
  return '<div class="ucard zbchg"><h3>مقارنة بالفحص السابق <small>من ' + A.days + ' يوم</small></h3>' + A.cmp.map(function (q) {
    var w = Math.min(50, Math.abs(q.d) / sc * 50), good = q.k === 'smm' ? q.d > 0 : q.d < 0, col = q.d === 0 ? 'var(--zmut)' : good ? 'var(--zok)' : 'var(--zhi)';
    return '<div class="zbcr"><span>' + nm[q.k] + ' <b dir="ltr">' + (q.d > 0 ? '+' : '') + zbN(q.d) + '</b></span><div class="zbtr"><div class="zbnz zbp" style="right:' + (50 - q.mdc / sc * 50) + '%;width:' + (q.mdc / sc * 100) + '%"></div><div class="zbz"></div><div class="zbd" style="background:' + col + ';' + (q.d < 0 ? 'right:50%' : 'right:' + (50 - w) + '%') + ';width:' + w + '%"></div></div>'
      + '<span class="zbp zbtag ' + (q.real ? 't-real' : 't-noise') + '">' + (q.real ? 'تغيير حقيقي' : 'جوه هامش التذبذب') + '</span></div>';
  }).join('') + '<p class="zbp small">الشريط الرمادي = هامش تذبذب الجهاز؛ اللي جواه مايتحسبش تغيير.</p></div>';
}
function zbEnergy(A) {
  var e = A.e, en = function (l, v, u, key) { return '<div class="zben' + (key ? ' key' : '') + '"><span>' + l + '</span><b>' + (v == null ? '—' : v.toLocaleString('en')) + ' <small>' + u + '</small></b></div>'; };
  return '<div class="ucard zbp zbe"><h3>الطاقة والماكروز</h3><div class="zbens">' + en('Katch-McArdle', e.katch, 'سعر', e.bmrM === 'katch') + en('Mifflin-St Jeor', e.mif, 'سعر', e.bmrM === 'mif') + en('قراءة الجهاز', e.dev, 'سعر', e.bmrM === 'dev') + en('الصرف اليومي', e.tdee, 'سعر') + (e.real ? en('الصرف المقاس من التكوين', e.real, 'سعر') : '') + '</div>'
    + '<div class="zbens">' + en('السعرات المقترحة', e.kcal, 'سعر', 1) + en('بروتين', e.protein, 'جم') + en('دهون', e.fat, 'جم') + en('كارب', e.carb, 'جم') + '</div>'
    + '<p class="small">البروتين ' + e.pr + ' جم/كجم كتلة خالية من الدهون' + (A.mode !== A.goal ? ' • الهدف «' + ZB.GOALS[A.goal] + '» بيبدأ بـ«إعادة تشكيل» لأن الدهون عالية' : '') + (e.real ? ' • الصرف المقاس = متوسط سعراته − (تغيّر الدهون × 9,400 + تغيّر الكتلة الخالية × 1,800) ÷ الأيام (Hall 2008)' : '') + '</p></div>';
}
function zbFlags(A) { if (!A.flags.length) return ''; return '<div class="ucard zbp zbfl"><h3>تنبيهات التفسير</h3>' + A.flags.map(function (f) { return '<div class="zbal"><span class="zbdot"></span><div>' + esc(f.t) + (f.ref ? ' <small class="dim">' + esc(f.ref) + '</small>' : '') + '</div></div>'; }).join('') + '</div>'; }
function zbStrat(A) {
  return '<div class="ucard zbp zbst"><h3>الاستراتيجية المقترحة <small>بمستوى الدليل</small></h3>' + A.strat.map(function (s) { return '<div class="zbs"><h4>' + esc(s.t) + ' <span class="zbev ev' + s.ev + '">الدليل: ' + ZB.EVN[s.ev] + '</span></h4><p class="why">ليه: ' + esc(s.why) + '</p><p>' + esc(s.how) + '</p><div class="zbref">المرجع: ' + esc(s.ref) + '</div></div>'; }).join('')
    + '<p class="small dim">الاقتراح مبني على قواعد مكتوبة بمراجعها (docs/zenha_body_rules.md)؛ القرار للأخصائي.</p></div>';
}
function zbViscCard(A) {
  var V = zbVisc(A); if (!V) return '';
  var cli = ZBS.vw === 'cli', mx = Math.max(10, Math.ceil(V.kgT + 5)), lvMax = Math.max(15, Math.ceil(V.lv0 + 2));
  ZB.cfg['pro-visc'] = { kind: 'visc', cfg: { sex: A.sex, lv: ZBS.vAft ? V.aft : V.lv0, sat: ZBS.vAft ? V.s1 : V.s0 } };
  var card = function (on, t, lv, s, small) { return '<button class="zbxc' + (on ? ' on' : '') + '" data-a="zbVAft" data-v="' + (t === 'now' ? 0 : 1) + '" aria-pressed="' + on + '"><div class="zbxsv">' + ZB.xs(lv, s, false, 'pv' + t) + '</div><b>' + (t === 'now' ? 'الآن' : small) + ': مستوى <span data-zbl="' + t + '">' + zbN(lv) + '</span></b><small>المساحة حوالي <span data-zba="' + t + '">' + Math.round(lv * 10) + '</span> سم²</small></button>'; };
  return '<div class="ucard zbvc"><h3>الدهون الحشوية <small>اللي حوالين الأعضاء</small></h3><div class="zbvg"><div class="zbv3">' + ZB.slot('pro-visc', 'visc', ZB.cfg['pro-visc'].cfg) + '<small class="zbvt">الأعضاء ثابتة الحجم — الدهون بس اللي بتتغير. اسحب للتدوير.</small></div>'
    + '<div class="zbxcs">' + card(!ZBS.vAft, 'now', V.lv0, V.s0) + card(!!ZBS.vAft, 'aft', V.aft, V.s1, ZBS.vm === 'lv' ? 'المستوى المختار' : 'بعد نزول ' + zbN(V.kg) + ' كجم') + '</div></div>'
    + '<div class="zbvctl"><div class="zbseg2" role="group" aria-label="التحكم في الحشوية"><button data-a="zbVm" data-v="kg" aria-pressed="' + (ZBS.vm !== 'lv') + '">بالكيلو</button><button data-a="zbVm" data-v="lv" aria-pressed="' + (ZBS.vm === 'lv') + '">بالمستوى</button></div>'
    + (ZBS.vm !== 'lv' ? '<label class="zbrng">نزول <input type="range" min="0" max="' + mx + '" step="0.5" value="' + V.kg + '" data-zr="vkg" aria-label="كيلوجرامات النزول"><output data-zo2="vkg">' + zbN(V.kg) + ' كجم</output></label>'
      : '<label class="zbrng">المستوى <input type="range" min="1" max="' + lvMax + '" step="0.5" value="' + V.aft + '" data-zr="vlv" aria-label="مستوى الدهون الحشوية"><output data-zo2="vlv">' + zbN(V.aft) + '</output></label>') + '</div>'
    + (cli ? '' : '<details class="zbp zbhow"><summary>طريقة الحساب</summary><p class="small">بالكيلو: ' + Math.round(ZB.R.vShare * 100) + '% من النزول دهون، والحشوية بتقل بنسبة أكبر من باقي الدهون في النزول المتوسط (Chaston &amp; Dixon 2008 · Hall 2008). المساحة = المستوى × 10 سم² حسب الشركة. بالمستوى: الأخصائي يختار المستوى بنفسه.</p></details>') + '</div>';
}
function zbTxCard(A, T) {
  var cli = ZBS.vw === 'cli';
  return '<div class="ucard zbtx"><h3>' + (cli ? 'رسالة لعميلك' : 'التعليقات') + (cli ? '' : ' <button class="sec sm zbp" data-a="zbAi" ' + (ZBS.busyAi ? 'disabled' : '') + '>' + IC('sparkles') + (ZBS.busyAi ? ' جارٍ الكتابة…' : ' اكتبها بالمساعد') + '</button>' + (ZBS.tx ? ' <button class="sec sm zbp" data-a="zbTpl">رجوع للقالب</button>' : '')) + '</h3>'
    + '<label class="zbtxl"><span>الملخص' + (cli ? '' : ' (للأخصائي)') + '</span>' + (cli ? '' : '<textarea rows="2" data-zt="sum.pro">' + esc(T.sum.pro) + '</textarea>') + '</label>'
    + '<label class="zbtxl"><span>' + (cli ? '' : 'نسخة العميل') + '</span><textarea rows="2" data-zt="sum.cli">' + esc(T.sum.cli) + '</textarea></label>'
    + '<details' + (cli ? ' open' : '') + '><summary>تعليق كل جزء</summary>' + ZB.SEGS.map(function (s) { return '<div class="zbtxs"><b>' + ZB.SEGN[s] + '</b>' + (cli ? '' : '<textarea rows="2" data-zt="seg.' + s + '.pro" aria-label="' + ZB.SEGN[s] + ' للأخصائي">' + esc(T.seg[s].pro) + '</textarea>') + '<textarea rows="1" data-zt="seg.' + s + '.cli" aria-label="' + ZB.SEGN[s] + ' للعميل">' + esc(T.seg[s].cli) + '</textarea></div>'; }).join('') + '</details>'
    + (cli ? '' : '<label class="zbtxl zbp"><span>ملاحظة للمدرب</span><textarea rows="1" data-zt="coach">' + esc(T.coach || '') + '</textarea></label>') + '</div>';
}
function zbNext(A) {
  return '<div class="ucard zbnx"><h3>القياس الجاي</h3><p><b>' + new Date(A.next + 'T12:00').toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' }) + '</b> <small class="dim">(' + (A.mode === 'recomp' || A.mode === 'gain' ? '6 أسابيع: التغيّر في إعادة التشكيل أبطأ' : '4 أسابيع') + ')</small></p>'
    + '<p class="small">التحضير: صايم 3–4 ساعات، وادخل الحمام قبل القياس، ومن غير تمرين أو ساونا في نفس اليوم، وفي نفس التوقيت كل مرة.</p></div>';
}
function zbFig(A, T) {
  var cli = ZBS.vw === 'cli', sel = ZBS.sel, g = sel ? A.segs[sel] : null;
  ZB.cfg['pro-body'] = { kind: 'body', cfg: { fig: A.fig, mode: ZBS.fm, t: ZBS.t, layer: ZBS.lay, pal: ZBS.pal, sel: sel, onPick: zbPick } };
  var b = function (a, v, on, l) { return '<button data-a="' + a + '" data-v="' + v + '" aria-pressed="' + on + '">' + l + '</button>'; };
  var note = g ? '<b>' + ZB.SEGN[sel] + '</b> <small>' + (cli ? '' : 'عضل ' + zbN(g.lp, 0) + '% • دهون ' + (g.est ? zbSt(g.fs) : zbN(g.fp, 0) + '%')) + '</small><br>' + esc(cli ? T.seg[sel].cli : T.seg[sel].pro) : '<b>اضغط على أي جزء</b> في الجسم عشان تشوف تحليله.';
  return '<div class="zbfig" role="region" aria-label="مجسم الجسم"><div class="zbfh"><div class="zbseg2" role="group" aria-label="الشكل">' + b('zbFm', 'pair', ZBS.fm === 'pair', 'الآن والمستهدف') + b('zbFm', 'now', ZBS.fm === 'now', 'الآن') + b('zbFm', 'ideal', ZBS.fm === 'ideal', 'المستهدف') + b('zbFm', 'morph', ZBS.fm === 'morph', 'تحوّل') + '</div>'
    + '<div class="zbviews">' + b('zbRot', '0', false, 'أمام') + b('zbRot', '1.5708', false, 'جنب') + b('zbRot', '3.1416', false, 'ضهر') + '</div></div>'
    + '<div class="zbcvb">' + ZB.slot('pro-body', 'body', ZB.cfg['pro-body'].cfg) + (ZBS.fm === 'pair' ? '<span class="zbtagl r">الآن</span><span class="zbtagl l">المستهدف</span>' : '') + '</div><small class="zbcr" dir="auto">' + ZB.CREDIT + '</small>'
    + '<div class="zbff">' + (ZBS.fm === 'morph' ? '<label class="zbrng">الآن <input type="range" min="0" max="100" value="' + Math.round(ZBS.t * 100) + '" data-zr="t" aria-label="من الآن للمستهدف"> المستهدف</label>' : '')
    + '<div class="zbseg2 sm" role="group" aria-label="الطبقة">' + b('zbLay', 'm', ZBS.lay === 'm', 'العضل') + b('zbLay', 'f', ZBS.lay === 'f', 'الدهون') + b('zbLay', 'b', ZBS.lay === 'b', 'الاتنين') + '</div>'
    + '<div class="zbseg2 sm" role="group" aria-label="الألوان">' + b('zbPal', 'state', ZBS.pal === 'state', 'ألوان الحالة') + b('zbPal', 'anat', ZBS.pal === 'anat', 'تشريحي') + '</div>'
    + '<div class="zbleg"><span style="--c:' + ZB.COL.lo + '">أقل من المعدل</span><span style="--c:' + ZB.COL.ok + '">طبيعي</span><span style="--c:' + ZB.COL.hi + '">أعلى من المعدل</span><span style="--c:' + ZB.COL.fat + '">طبقة الدهون</span></div>'
    + '<div class="zbnote" aria-live="polite">' + note + '</div></div></div>';
}
function zbPick(s) { ZBS.sel = s; var c = cur(), A = c && zbA(c); if (!A) return; var n = document.querySelector('.zbnote'), T = zbTx(A), g = s ? A.segs[s] : null, cli = ZBS.vw === 'cli'; if (n) n.innerHTML = g ? '<b>' + ZB.SEGN[s] + '</b> <small>' + (cli ? '' : 'عضل ' + zbN(g.lp, 0) + '% • دهون ' + (g.est ? zbSt(g.fs) : zbN(g.fp, 0) + '%')) + '</small><br>' + esc(cli ? T.seg[s].cli : T.seg[s].pro) : '<b>اضغط على أي جزء</b> في الجسم عشان تشوف تحليله.'; }
// 2.34 ملخص الفحص في أول النتيجة (للأخصائي): الأهم، العضل، اللي اتغيّر، سلامة القراءة، و«ركّز مع العميل على» —
// كله من التحليل الموجود ونصوص التنبيهات والاستراتيجيات المعتمدة في قواعد «زنها بودي»؛ لا أرقام ولا نصائح جديدة.
function zbSum(A) {
  var S = A.segs, N = ZB.SEGN, top = [], low = [], ch = [], i;
  ZB.SEGS.forEach(function (s) { var g = S[s]; if (g && !g.est && g.fs === 'hi') top.push('دهون ' + N[s] + ' عالية (' + zbN(g.fp) + '%)'); if (g && g.ms === 'lo') low.push(N[s]); });
  if (A.v.vfl != null) top.push('الحشوية ' + zbN(A.v.vfl, 0) + ' ' + (A.st.vfl === 'hi' ? 'عالية' : 'طبيعي'));
  if (A.v.pbf != null) top.unshift('نسبة الدهون ' + zbN(A.v.pbf) + '% (' + zbSt(A.st.pbf) + ')');
  var CM = { w: ['الوزن', 'كجم'], bfm: ['الدهون', 'كجم'], smm: ['العضل', 'كجم'], pbf: ['نسبة الدهون', '%'], vfl: ['الحشوية', ''] };
  (A.cmp || []).forEach(function (q) { if (CM[q.k] && q.d) ch.push(CM[q.k][0] + ' ' + (q.d > 0 ? '+' : '−') + zbN(Math.abs(q.d)) + ' ' + CM[q.k][1] + (q.real ? '' : ' (جوّه هامش الجهاز)')); });
  var foc = []; if (A.chk.length) foc.push('راجع الأرقام المعلّمة بالأحمر مع الورقة قبل الكلام');
  (A.flags || []).forEach(function (f) { foc.push(f.t); }); (A.strat || []).forEach(function (s) { foc.push(s.t); });
  var row = function (l, t) { return t ? '<div class="zbsr"><span>' + l + '</span><b>' + t + '</b></div>' : ''; };
  return '<div class="ucard zbp zbsum"><h3>ملخص الفحص <small>' + esc(ZBS.sc.date || '') + '</small></h3>'
    + row('الأهم', esc(top.slice(0, 3).join(' • '))) + row('العضل', ZB.SEGS.some(function (s) { return S[s] && !S[s].est && S[s].ms; }) ? (low.length ? 'أقل من المعدل في: ' + esc(low.join('، ')) : 'طبيعي في الأجزاء الخمسة') : '')
    + row('اتغيّر', A.cmp && A.cmp.length ? esc(ch.slice(0, 3).join(' • ') || 'مفيش تغيير يُذكر') : 'أول فحص — مفيش مقارنة')
    + row('القراءة', A.chk.length ? '<span class="zbsw">⚠ ' + A.chk.length + (A.chk.length > 1 ? ' ملاحظات' : ' ملاحظة') + ' — راجع الخانات الحمرا</span>' : '<span class="zbsk">سليمة ✓</span>')
    + (foc.length ? '<div class="zbsf"><span>ركّز مع العميل على</span><ol>' + foc.slice(0, 3).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>' : '') + '</div>';
}
function zbTab(c) {
  zbC(); if (typeof ZB === 'undefined') return '<div class="ucard">تعذّر تحميل «زنها بودي».</div>';
  if (!ZBS.sc) return '<div class="zbroot">' + zbSrc(c) + '</div>';
  var A = zbA(c), T = zbTx(A), cli = ZBS.vw === 'cli', linked = !!c.hx;
  var head = '<div class="zbhead"><div><h2>زنها بودي</h2><small>' + esc(ZBS.sc.date || '') + (ZBS.saved ? ' • محفوظ' : ' • غير محفوظ') + '</small></div>'
    + '<div class="zbseg2" role="group" aria-label="النسخة"><button data-a="zbVw" data-v="pro" aria-pressed="' + !cli + '">نسخة الأخصائي</button><button data-a="zbVw" data-v="cli" aria-pressed="' + cli + '">نسخة العميل</button></div>'
    + '<div class="zbacts"><button class="sec" data-a="zbPrint">' + IC('printer') + ' اطبع A4</button>' + (linked ? '<button class="sec" data-a="zbSend">' + IC('send') + ' ابعت لزنها</button>' : '') + '<button data-a="zbApply">' + IC('checkCircle') + ' اعتماد وتطبيق</button><button class="sec sm" data-a="zbNew" title="فحص جديد" aria-label="فحص جديد">' + IC('plus') + '</button></div></div>';
  var find = '<div class="ucard zbfind"><h3>' + esc(cli ? T.sum.cli : T.sum.pro) + '</h3>' + zbKpis(A, cli) + '<div class="zbtg">' + (A.t.w != null ? '<span>المستهدف: <b>' + zbN(A.t.w) + ' كجم</b></span>' : '') + (A.t.pbf != null ? '<span>دهون <b>' + zbN(A.t.pbf) + '%</b></span>' : '') + (A.t.smm != null ? '<span>عضل <b>' + zbN(A.t.smm) + ' كجم</b></span>' : '') + (A.t.vfl != null ? '<span>حشوية <b>' + zbN(A.t.vfl) + '</b></span>' : '') + '<span>في <b>' + A.weeks + '</b> أسبوع</span></div></div>';
  var apply = cli ? '' : '<div class="ucard zbp zbap"><h3>اعتماد وتطبيق</h3><label class="zbck"><input type="checkbox" data-zap="w"' + (ZBS.ap.w ? ' checked' : '') + '>حدّث الوزن (' + zbN(A.v.w) + ') ونسبة الدهون (' + zbN(A.v.pbf) + '%) في بيانات العميل</label>'
    + '<label class="zbck"><input type="checkbox" data-zap="kc"' + (ZBS.ap.kc ? ' checked' : '') + '>طبّق السعرات (' + (A.e.kcal || '—') + ') والبروتين (' + (A.e.protein || '—') + ' جم) على الخطة</label>'
    + '<label class="zbck"><input type="checkbox" data-zap="ap"' + (ZBS.ap.ap ? ' checked' : '') + '>احجز القياس الجاي ' + A.next + '</label><p class="small dim">الفحص نفسه بيتحفظ في الملف الطبي دايماً (InBody والزيارات).</p></div>';
  return '<div class="zbroot' + (cli ? ' zbcli' : '') + '">' + head + '<div class="zbwrap"><div class="zbcol">' + (cli ? '' : zbSum(A)) + find + zbReadings(A) + zbInputs(A) + zbChange(A) + zbFlags(A) + zbEnergy(A) + zbStrat(A) + zbViscCard(A) + zbTxCard(A, T) + zbNext(A) + apply + '</div>' + zbFig(A, T) + '</div>'
    + '</div>';
}
// ---------- الطباعة A4 (ألوان أو أبيض وأسود بالنقوش؛ نسخة الأخصائي أو العميل)
function zbSnap(fig) {
  var v = ZB.views.print || (ZB.views.print = new ZB.View('body')); if (!v.ok) return '';
  var box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-3000px;top:0;width:520px;height:600px'; document.body.appendChild(box); box.appendChild(v.cv);
  v.auto = false; v.rot = v.cur = 0.25; v.set({ fig: fig, mode: 'pair', layer: 'b', pal: 'state', sel: null, snapT: true }); var u = v.snap(); box.remove(); return u;
}
function zbSheet(c, A, T) {
  var pro = ZBS.pv === 'pro', bw = ZBS.pc === 'bw', V = zbVisc(A), sc = ZBS.sc, pat = function (s) { return '<span class="zbpat p-' + s + '"></span>'; };
  var img = bw ? '' : (ZBS.snap || ''), fig = img ? '<img alt="مجسم تكوين الجسم: الآن والمستهدف" src="' + img + '">' : ZB.fig2d(A.fig, { mode: 'pair', bw: bw });
  var cm = {}; (A.cmp || []).forEach(function (q) { cm[q.k] = q; });
  var row = function (k, l, u, d) { var q = cm[k]; return A.v[k] == null ? '' : '<tr><td>' + l + '</td><td>' + zbN(A.v[k], d) + (u ? ' ' + u : '') + '</td><td>' + (q ? zbN(q.was, d) : '—') + '</td><td dir="ltr">' + (q ? (q.d > 0 ? '+' : '') + zbN(q.d, d) : '—') + '</td></tr>'; };
  var segRows = ZB.SEGS.map(function (s) { var g = A.segs[s]; return '<tr><td>' + ZB.SEGN[s] + '</td><td>' + pat(g.ms) + zbSt(g.ms) + (pro ? ' (' + zbN(g.lp, 0) + '%)' : '') + '</td><td>' + pat(g.fs) + zbSt(g.fs) + '</td><td>' + esc(pro ? T.seg[s].pro : T.seg[s].cli) + '</td></tr>'; }).join('');
  var who = esc(c.name || c.code) + (sc.sex ? ' • ' + (sc.sex === 'f' ? 'أنثى' : 'ذكر') : '') + (sc.age ? ' • ' + sc.age + ' سنة' : '') + (sc.height ? ' • ' + sc.height + ' سم' : '') + ' • ' + esc(sc.date || '');
  var br = {}; try { br = BR() || {}; } catch (e) { } var clinic = esc(br.clinic || br.specialist || '');
  return '<div class="zba4' + (bw ? ' bw' : '') + '" dir="rtl"><div class="hd"><div><h1>زنها بودي</h1><div>' + who + '</div></div><div class="hdl">' + (pro ? esc(sc.device || 'InBody') + (A.conf !== 'high' ? ' • دقة القراءة: ' + { mid: 'متوسطة', low: 'ضعيفة' }[A.conf] : '') + '<br>' : '') + clinic + '</div></div>'
    + '<div class="g2"><div><h4>تكوين الجسم</h4><table><tr><th>البند</th><th>الآن</th><th>السابق</th><th>التغير</th></tr>' + row('w', 'الوزن', 'كجم') + row('bfm', 'كتلة الدهون', 'كجم') + row('smm', 'العضل الهيكلي', 'كجم') + row('pbf', 'نسبة الدهون', '%') + row('vfl', 'الدهون الحشوية', '', 0)
    + (pro ? row('ecwr', 'ECW/TBW', '', 3) + row('pa', 'زاوية الطور', '°') : '') + '</table>'
    + '<h4>الأجزاء</h4><table><tr><th>الجزء</th><th>العضل</th><th>الدهون</th><th>' + (pro ? 'التعليق' : 'رسالة') + '</th></tr>' + segRows + '</table>'
    + (pro ? '<h4>الخطة</h4><table><tr><td>السعرات</td><td>' + (A.e.kcal || '—') + '</td><td>بروتين ' + (A.e.protein || '—') + ' • دهون ' + (A.e.fat || '—') + ' • كارب ' + (A.e.carb || '—') + ' جم</td></tr><tr><td>الحرق الأساسي</td><td>' + (A.e.bmr || '—') + '</td><td>Katch ' + (A.e.katch || '—') + ' • Mifflin ' + (A.e.mif || '—') + ' • الجهاز ' + (A.e.dev || '—') + '</td></tr><tr><td>الاستراتيجية</td><td colspan="2">' + A.strat.map(function (s) { return esc(s.t); }).join('، ثم ') + '</td></tr></table>' : '<h4>هدفك</h4><p>' + esc(T.sum.cli) + '</p>')
    + '</div><div><div class="fig' + (img ? '' : ' svg') + '">' + fig + '</div><h4>' + (pro ? 'ملخص الأخصائي' : 'رسالة من أخصائيك') + '</h4><p>' + esc(pro ? T.sum.pro : T.sum.cli) + '</p>' + (pro && T.coach ? '<p><b>للمدرب:</b> ' + esc(T.coach) + '</p>' : '')
    + '<h4>القياس الجاي</h4><p>' + new Date(A.next + 'T12:00').toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' }) + '. صايم 3–4 ساعات، ومن غير تمرين في نفس اليوم.</p></div></div>'
    + (V ? '<h4>الدهون الحشوية: الآن والمستهدف</h4><div class="xs2"><div>' + ZB.xs(V.lv0, V.s0, bw, 'pa') + 'الآن: مستوى ' + zbN(V.lv0) + ' (حوالي ' + Math.round(V.lv0 * 10) + ' سم²)</div><div>' + ZB.xs(V.aft, V.s1, bw, 'pb') + 'المستهدف: مستوى ' + zbN(V.aft) + ' (حوالي ' + Math.round(V.aft * 10) + ' سم²)</div></div>' : '')
    + '<p class="leg">' + pat('lo') + 'أقل من المعدل ' + pat('ok') + 'طبيعي ' + pat('hi') + 'أعلى من المعدل' + (pro ? ' • المراجع: ' + esc(A.strat.map(function (s) { return s.ref; }).join(' · ')) : '') + '</p></div>';
}
function zbPrintDlg(c, A, T) {
  var b = function (a, v, on, l) { return '<button data-a="' + a + '" data-v="' + v + '" aria-pressed="' + on + '">' + l + '</button>'; };
  return '<div class="zbdlg" role="dialog" aria-modal="true" aria-label="معاينة الطباعة"><div class="zbdlgb"><div class="zbseg2">' + b('zbPv', 'pro', ZBS.pv === 'pro', 'نسخة الأخصائي') + b('zbPv', 'cli', ZBS.pv === 'cli', 'نسخة العميل') + '</div><div class="zbseg2">' + b('zbPc', 'c', ZBS.pc === 'c', 'ألوان') + b('zbPc', 'bw', ZBS.pc === 'bw', 'أبيض وأسود') + '</div>'
    + '<button data-a="zbDoPrint">' + IC('printer') + ' اطبع</button><button class="sec" data-a="zbHtml">' + IC('download') + ' حفظ HTML</button><button class="sec" data-a="zbPrintX">إغلاق</button></div>' + zbSheet(c, A, T) + '</div>';
}
// ---------- المزامنة مع الحقول
function zbSet(path, v, obj) { var p = path.split('.'), o = obj; for (var i = 0; i < p.length - 1; i++) { o[p[i]] = o[p[i]] || {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
document.addEventListener('change', function (e) {
  var t = e.target; if (!t || !t.closest) return;
  if (t.id === 'zbFile') { var f = t.files && t.files[0], c = cur(); if (f && c) { if (f.size > 15e6) { toast('الملف أكبر من 15 ميجا'); return; } zbRead(c, f); } t.value = ''; return; }
  if (!t.closest('.zbroot')) return; var d = t.dataset, n;
  if (d.zv) { n = ZB.num(t.value); if (n == null) delete ZBS.sc.v[d.zv]; else ZBS.sc.v[d.zv] = n; ZBS.saved = ''; }
  else if (d.zm) { ZBS.sc[d.zm] = d.zm === 'date' || d.zm === 'sex' ? t.value : ZB.num(t.value); ZBS.saved = ''; }
  else if (d.zs) { var q = d.zs.split('.'); n = ZB.num(t.value); ZBS.sc.seg[q[0]][q[1]] = ZBS.sc.seg[q[0]][q[1]] || {}; ZBS.sc.seg[q[0]][q[1]][q[2]] = n; ZBS.saved = ''; }
  else if (d.zo) { ZBS.o[d.zo] = t.type === 'checkbox' ? t.checked : t.tagName === 'SELECT' && d.zo === 'act' ? +t.value : t.value; ZBS.saved = ''; }
  else if (d.zt) { var c2 = cur(), A = zbA(c2); ZBS.tx = ZBS.tx || JSON.parse(JSON.stringify(A.tx)); zbSet(d.zt, t.value.slice(0, 400), ZBS.tx); ZBS.saved = ''; return; }
  else if (d.zap) { ZBS.ap[d.zap] = t.checked ? 1 : 0; return; }
  else return;
  setTimeout(function () { main(); }, 0);      // لا إعادة رسم داخل حدث التغيير (blur)
});
document.addEventListener('input', function (e) {
  var t = e.target; if (!t || !t.dataset || !t.dataset.zr || !t.closest('.zbroot')) return; var k = t.dataset.zr, c = cur(), A = c && zbA(c); if (!A) return;
  if (k === 't') { ZBS.t = +t.value / 100; var v = ZB.views['pro-body']; if (v) v.set({ mode: 'morph', t: ZBS.t }); return; }
  if (k === 'vkg') ZBS.vkg = +t.value; else ZBS.vlv = +t.value; ZBS.vAft = 1; ZBS.saved = '';
  var V = zbVisc(A), o = document.querySelector('[data-zo2="' + k + '"]'); if (o) o.textContent = k === 'vkg' ? zbN(V.kg) + ' كجم' : zbN(V.aft);
  var x = document.querySelector('.zbxc[data-v="1"] .zbxsv'); if (x) x.innerHTML = ZB.xs(V.aft, V.s1, false, 'pvaft');
  var l = document.querySelector('[data-zbl="aft"]'), ar = document.querySelector('[data-zba="aft"]'), bt = document.querySelector('.zbxc[data-v="1"] b'); if (l) l.textContent = zbN(V.aft); if (ar) ar.textContent = Math.round(V.aft * 10);
  if (bt && ZBS.vm !== 'lv') bt.firstChild.textContent = 'بعد نزول ' + zbN(V.kg) + ' كجم: مستوى ';
  var vv = ZB.views['pro-visc']; if (vv) vv.set({ lv: V.aft, sat: V.s1 });
});
function zbFacts(A) {                                   // حقائق التعليقات: أرقام مقرّبة بلا اسم (المحطة تنقّيها مرة ثانية)
  var seg = {}; ZB.SEGS.forEach(function (s) { var g = A.segs[s]; seg[s] = { ms: g.ms, fs: g.fs, lean: Math.round(g.lp), fat: g.est ? null : Math.round(g.fp), kg: g.kg, fkg: g.fkg }; });
  return { goal: A.mode, sex: A.sex, kpi: { w: A.v.w, pbf: A.v.pbf, smm: A.v.smm, vfl: A.v.vfl }, seg: seg, chg: (A.cmp || []).map(function (q) { return { k: q.k, d: q.d, real: q.real ? 1 : 0 }; }), strat: A.strat.map(function (s) { return s.id; }), flags: A.flags.map(function (f) { return f.k; }), days: A.days, target: { w: A.t.w, pbf: A.t.pbf, vfl: A.t.vfl, weeks: A.weeks } };
}
function zbPayload(c, A, T) {                           // نسخة العميل فقط: لا ثقة جهاز ولا ECW/TBW ولا زاوية طور ولا طرق BMR ولا مراجع ولا تنبيهات
  var V = zbVisc(A), seg = {}; ZB.SEGS.forEach(function (s) { seg[s] = String(T.seg[s].cli || '').slice(0, 300); });
  return { t: 'zbody', id: ZBS.id, d: ZBS.sc.date, fig: A.fig, k: { w: A.v.w, pbf: A.v.pbf, smm: A.v.smm, vfl: A.v.vfl, bfm: A.v.bfm }, tg: { w: A.t.w, pbf: A.t.pbf, smm: A.t.smm, vfl: V ? V.aft : null },
    ch: (A.cmp || []).filter(function (q) { return q.real; }).map(function (q) { return { k: q.k, d: q.d }; }), v: V ? { lv0: V.lv0, aft: V.aft, s0: ZB.r1(V.s0), s1: ZB.r1(V.s1) } : null, tx: { seg: seg, sum: String(T.sum.cli || '').slice(0, 400) }, goal: A.mode, wk: A.weeks, next: A.next };
}
function zbSave(c, A, T) {
  var m = medOf(c); m.body = m.body || []; var r = { id: ZBS.id, at: Date.now(), sc: JSON.parse(JSON.stringify(ZBS.sc)), o: JSON.parse(JSON.stringify(ZBS.o)), tx: JSON.parse(JSON.stringify(T)), vm: ZBS.vm, vkg: ZBS.vkg, vlv: ZBS.vlv };
  if (ZBS.thumb && !ZBS.wkid) r.img = ZBS.thumb;      // 2.74 صورة الورقة (لو جت من «زنها» فهي أصلاً في الوسائط)
  m.body = m.body.filter(function (x) { return x.id !== r.id; }).concat([r]).sort(function (a, b) { return a.sc.date < b.sc.date ? -1 : a.sc.date > b.sc.date ? 1 : a.at - b.at; }).slice(-60);
  var withImg = m.body.filter(function (x) { return x.img; }); withImg.slice(0, Math.max(0, withImg.length - 12)).forEach(function (x) { delete x.img; });      // آخر 12 صورة بس علشان حجم الملف
  var v = { id: 'v' + ZBS.id, d: ZBS.sc.date || medToday(), mf: 1, src: 'zb' }, map = { w: 'w', bf: 'pbf', mm: 'smm', visc: 'vfl', bmr: 'bmr' };
  for (var k in map) if (A.v[map[k]] != null) v[k] = A.v[map[k]]; if (A.v.tbw && A.v.w) v.water = ZB.r1(A.v.tbw / A.v.w * 100);
  m.visits = m.visits.filter(function (x) { return x.id !== v.id; }).concat([v]); ZBS.saved = r.id; return r;
}
Object.assign(A, {
  zbManual: function () { var c = zbC(); if (!c) return; zbStart(c, zbBase(c), 'manual'); main(); var i = document.getElementById('zbv_w'); if (i) i.focus(); },
  zbHinb: function () { var c = zbC(), h = c && ((c.hx || {}).inb || []).slice(-1)[0]; if (!h) return; var sc = zbBase(c); sc.date = new Date(h.ts).toISOString().slice(0, 10);
    [['w', 'w'], ['fat', 'pbf'], ['mus', 'smm'], ['visc', 'vfl'], ['bmr', 'bmr']].forEach(function (q) { if (h[q[0]] != null) sc.v[q[1]] = +h[q[0]]; }); if (h.water != null && sc.v.w) sc.v.tbw = ZB.r1(sc.v.w * h.water / 100); zbStart(c, sc, 'hinb'); main(); },
  zbImg: function (v) { var c = zbC(), q = c && ((c.hx || {}).wkimgs || []).filter(function (x) { return x.id === v; })[0]; if (!q) return; fetch(q.img).then(function (r) { return r.blob(); }).then(function (b) { zbRead(c, b); ZBS.wkid = v; }); },
  zbDoc: function (v) { var c = zbC(), f = lb7Find(+v); if (!c || !f) return; ZBS.st = 'جارٍ فك تشفير الملف…'; main(); HXD.blob(lb7Doc(f.m), lb7Post).then(function (b) { zbRead(c, b); }).catch(function (e) { ZBS.st = ''; ZBS.err = e.message; main(); }); },
  zbOpen: function (v) { var c = zbC(), r = zbList(c).filter(function (x) { return x.id === v; })[0]; if (r) { zbLoad(c, r); ZBS.by = ''; main(); } },
  zbNew: function () { var c = zbC(); if (!c) return; if (ZBS.sc && !ZBS.saved && !confirm('الفحص الحالي مش محفوظ. تبدأ فحص جديد؟')) return; ZBS.sc = null; ZBS.saved = ''; ZBS.err = ''; main(); },
  zbVw: function (v) { ZBS.vw = v === 'cli' ? 'cli' : 'pro'; main(); },
  zbFm: function (v) { ZBS.fm = v; if (v === 'morph') ZBS.t = 0.5; main(); },
  zbLay: function (v) { ZBS.lay = v; var x = ZB.views['pro-body']; if (x) x.set({ layer: v }); main(); },
  zbPal: function (v) { ZBS.pal = v; main(); },
  zbRot: function (v) { var x = ZB.views['pro-body']; if (x) x.view(+v); },
  zbVm: function (v) { ZBS.vm = v; ZBS.vAft = 1; if (v === 'lv' && ZBS.vlv == null) { var c = cur(), A = zbA(c), V = zbVisc(A); ZBS.vlv = V ? Math.round(V.aft * 2) / 2 : null; } main(); },
  zbVAft: function (v) { ZBS.vAft = +v; main(); },
  zbTpl: function () { ZBS.tx = null; main(); },
  zbAi: function () {
    var c = zbC(), Aa = zbA(c); if (!Aa) return; if (!(typeof HX !== 'undefined' && HX.st && HX.st.ident)) { toast('اربط «زنها Pro» بالمحطة الأول؛ القالب موجود'); return; }
    ZBS.busyAi = 1; main();
    lb7Post('/v1/ai/food', { mode: 'bodytx', facts: zbFacts(Aa) }).then(function (j) { var T = zbTx(Aa), o = { seg: {}, sum: { pro: (j.sum && j.sum.pro) || T.sum.pro, cli: (j.sum && j.sum.cli) || T.sum.cli }, coach: j.coach || T.coach || '' }; ZB.SEGS.forEach(function (s) { var a = (j.seg || {})[s] || {}; o.seg[s] = { pro: a.pro || T.seg[s].pro, cli: a.cli || T.seg[s].cli }; }); ZBS.tx = o; ZBS.saved = ''; toast('✓ اتكتبت التعليقات — راجعها وعدّل براحتك'); })
      .catch(function (e) { toast('تعذّر المساعد (' + e.message + ') — القالب موجود'); }).then(function () { ZBS.busyAi = 0; main(); });
  },
  zbApply: function () {
    var c = zbC(), Aa = zbA(c); if (!Aa) return; if (Aa.v.w == null) { toast('اكتب الوزن الأول'); return; }
    var T = zbTx(Aa), L = ['يتحفظ الفحص في الملف الطبي (' + (ZBS.sc.date || '') + ')'];
    if (ZBS.ap.w) L.push('الوزن ' + zbN(Aa.v.w) + ' كجم' + (Aa.v.pbf != null ? ' ونسبة الدهون ' + zbN(Aa.v.pbf) + '%' : '') + ' في بيانات العميل');
    if (ZBS.ap.kc && Aa.e.kcal) L.push('السعرات ' + Aa.e.kcal + ' والبروتين ' + Aa.e.protein + ' جم على الخطة');
    if (ZBS.ap.ap) L.push('موعد القياس الجاي ' + Aa.next);
    if (!confirm('اعتماد «زنها بودي»:\n• ' + L.join('\n• ') + '\n\nموافق؟')) return;
    zbSave(c, Aa, T);
    if (ZBS.ap.w) { c.weight = Aa.v.w; if (Aa.v.pbf != null) c.bf = Aa.v.pbf; if (Aa.h && !c.height) c.height = Aa.h; }
    if (ZBS.ap.kc && Aa.e.kcal && Aa.v.w) { delete c.kcalLowOk; c.kcalManual = Aa.e.kcal; if (Aa.e.protein) { c.proGkg = Math.round(Aa.e.protein / Aa.v.w * 100) / 100; c.proRef = 'actual'; } if (!c.macroMode || c.macroMode === 'auto_pf') c.fatPct = ZB.R.fat; }
    if (ZBS.ap.ap && !(c.appts || []).some(function (a) { return a.d === Aa.next && /InBody/.test(a.note || ''); })) c.appts = (c.appts || []).concat([{ id: 'a' + Date.now().toString(36) + 'zb', d: Aa.next, t: '10:00', type: 'متابعة', note: 'قياس InBody (زنها بودي)', at: Date.now() }]);
    persist(c); main(); toast('✓ اتعتمد «زنها بودي»' + (ZBS.ap.kc ? ' — راجع الخطة قبل إرسالها' : ''));
  },
  zbSend: function () {
    var c = zbC(), Aa = zbA(c); if (!Aa || !c.hx) return; var T = zbTx(Aa);
    if (!confirm('هيوصل العميل في «زنها» نسخة العميل بس: المجسم الآن والمستهدف، الحشوية، 4 مؤشرات، الرسايل اللي في «نسخة العميل»، والقياس الجاي. أبعت؟')) return;
    if (!ZBS.saved) zbSave(c, Aa, T);
    var p = zbPayload(c, Aa, T); hxSend(c, p).then(function () { var r = zbList(c).filter(function (x) { return x.id === ZBS.id; })[0]; if (r) r.sent = Date.now(); persist(c); toast('✓ وصل «زنها بودي» للعميل'); main(); }).catch(function (e) { toast('تعذّر الإرسال: ' + (e && e.message || e)); });
  },
  zbPrint: function () { var c = zbC(), Aa = zbA(c); if (!Aa) return; ZBS.pv = ZBS.vw; ZBS.snap = zbSnap(Aa.fig); ZBS.print = 1; zbDlg(); var b = document.querySelector('#zbpdlg [data-a="zbDoPrint"]'); if (b) b.focus(); },
  zbPv: function (v) { ZBS.pv = v; zbDlg(); }, zbPc: function (v) { ZBS.pc = v; zbDlg(); },
  zbPrintX: function () { ZBS.print = 0; zbDlg(); },
  zbDoPrint: function () { document.documentElement.classList.add('zbprinting'); setTimeout(function () { window.print(); setTimeout(function () { document.documentElement.classList.remove('zbprinting'); }, 400); }, 60); },
  zbHtml: function () { var c = zbC(), Aa = zbA(c); var css = ''; try { css = [].map.call(document.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n').match(/\/\*ZBA4\*\/[\s\S]*?\/\*ZBA4END\*\//); css = css ? css[0] : ''; } catch (e) { }
    dlFile(new Blob(['<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>زنها بودي</title><style>body{margin:0;background:#eee;font-family:Tahoma,sans-serif}' + css + '</style>' + zbSheet(c, Aa, zbTx(Aa)) + '</html>'], { type: 'text/html' }), 'زنها-بودي-' + (c.name || c.code) + '-' + (ZBS.sc.date || '') + '.html'); }
});
function zbDlg() {                                   // المعاينة طبقة مستقلة فوق الصفحة (خارج main)
  var el = document.getElementById('zbpdlg'), c = cur(), Aa = ZBS.print && c && zbA(c);
  if (!Aa) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'zbpdlg'; el.className = 'zbroot'; document.body.appendChild(el); }
  el.innerHTML = zbPrintDlg(c, Aa, zbTx(Aa));
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ZBS.print) { ZBS.print = 0; zbDlg(); } });
// ---------- التبويب في ملف العميل (موافقة المالك: مكون مشترك)
CF_L.body = 'زنها بودي';
CF_G.splice(3, 0, ['body', 'زنها بودي', 'scale', ['body']]);
cfBody = (function (f) { return function (c) { return S.tab === 'body' ? zbTab(c) : f.apply(this, arguments); }; })(cfBody);
// زر «اقرأ في زنها بودي» في قسم صور InBody بالوسائط
mdTab = (function (f) { return function (c) { var h = f.apply(this, arguments); return h.replace('🧬 صور InBody</h3>', '🧬 صور InBody <button class="sec sm" data-a="tab" data-v="body">' + IC('scale') + ' حلّلها في «زنها بودي»</button></h3>'); }; })(mdTab);
window.ZBPRO = { state: function () { return ZBS; }, analyze: function () { var c = cur(); return c && zbA(c); }, payload: function () { var c = cur(), Aa = zbA(c); return Aa && zbPayload(c, Aa, zbTx(Aa)); }, read: zbRead, crop: zbCrop, prog: zbProg, sum: zbSum, deid: zbDeid, local: zbLocal };
