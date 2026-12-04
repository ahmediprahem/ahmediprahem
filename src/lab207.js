// ================= 2.07 «🔬 قراءة الفحوص» في «زنها Pro» — طلب المالك 2026-12-04
// العميل يرسل صورة الفحص أو PDF من شات «زنها» (مشفّرة، HXD) ← هنا عند الأخصائي فقط:
//   1) فك التشفير على الجهاز؛ 2) قراءة النص على الجهاز: PDF بـ pdf.js، والصورة بـ Tesseract (OCR) بعد إزالة خطوط الجداول؛
//   3) تجهيل النص (حذف أسطر الاسم والهوية والهاتف والطبيب والأرقام الطويلة)؛ 4) بموافقة العميل فقط: المساعد يرتّب النتائج (المحطة: mode lab، نص فقط)،
//      وبدونها: قراءة محلية بالقواعد بلا أي اتصال؛ 5) الأخصائي يراجع كل قيمة ثم يحفظها في الملف الطبي (c.med.labs).
// التقييم والملخص ونقاط الخطة من جدول الملف الطبي الموجود (LAB وmedLabFlag وMED_ADVICE وmedAlerts) — لا شيء سريري جديد ولا نص من المساعد.
// الوحدة المختلفة عن وحدة الملف الطبي لا تُحوَّل آلياً (قرار سريري): تُعلَّم ولا تُحفظ حتى يكتب الأخصائي القيمة بوحدة الملف.
var LB7 = { m: null, c: null, st: '', err: '', rows: [], txt: '', date: '', by: '', img: '', ocrW: null }, LB7_VER = '7.0.0';
function lb7Base() { return location.protocol === 'file:' ? 'https://hessanu.ah6171317.workers.dev/vendor/' : '/vendor/'; }      // admin.html المحلي يحمّل الأدوات من موقع الأخصائيين
function lb7Script(src, test) { return test() ? Promise.resolve() : new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = function () { res(); }; s.onerror = function () { rej(new Error('تعذّر تحميل أداة القراءة — تحقق من الإنترنت')); }; document.head.appendChild(s); }); }
function lb7Simd() { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
// ---------- التجهيل (الدفاع الأول؛ والمحطة تعيده labScrub)
var LB7_PII = /\b(patient|name|pt\.?\s*name|mr\.?|mrs\.?|ms\.?|national\s*id|id\s*no|passport|mobile|phone|tel|address|e-?mail|ref(erred)?\.?\s*by|doctor|dr|signed|signature|consultant|physician|pathologist|director|birth|dob|age\s*\/|visit\s*no|file\s*no|barcode|account)\b|الاسم|اسم المريض|الرقم القومي|رقم الهوية|العنوان|الهاتف|الموبايل|المحمول|الطبيب|تاريخ الميلاد|الدكتور|د\./i;
// 2.07 (مراجعة ويليام): قائمة سماح — يمر فقط سطر فيه رقم ومعه وحدة تحليل أو اسم تحليل معروف؛ وسطر التاريخ يُختصر إلى التاريخ وحده
var LB7_UNIT = /(mg|g|ng|pg|µg|ug|mcg|mmol|umol|µmol|nmol|pmol|meq|iu|miu|uiu|µiu|mu|u|ml|cells?)\s*\/\s*(dl|l|ml|ul|µl|mm3|day|min|24\s*h|hr?)\b|%|\bfl\b|\bpg\b|10\s*[\^x*]\s*\d|\bx\s*10\b|\bmm\s*\/?\s*h(r|our)?\b|ml\/min/i, LB7_TEST = /glucose|sugar|\bhb\s*a|a\s*[1l]\s*c\b|insulin|cholest|triglycer|\bldl\b|\bhdl\b|\bvldl\b|\balt\b|\bast\b|sgpt|sgot|\bggt\b|gamma|\btsh\b|\bf?t[34]\b|thyro|testost|cortisol|\bh?s?-?crp\b|reactive|ha?emoglobin|\bhb\b|\bhgb\b|\bmcv\b|\bmch|ferritin|transferrin|\btibc\b|\biron\b|vitamin|\bvit\b|\bb\s*12\b|cobalamin|folate|folic|thiamin|retinol|zinc|copper|calcium|magnes|potass|phosph|bicarb|\bpth\b|parathyroid|iodine|creatin|\begfr\b|albumin|uric|prealb|\bck\b|\bcpk\b|sodium|chlorid|platelet|\bplt\b|\bwbc\b|\brbc\b|\bhct\b|hematocrit|neutro|lymph|monocyt|eosin|basoph|bilirubin|alkaline|\balp\b|\burea\b|\bbun\b|lipase|amylase|\bpsa\b|\besr\b|\binr\b|prothrombin|\bmma\b|methylmalon|holotc|سكر|جلوكوز|كوليسترول|دهون|هيموجلوبين|فيتامين|حديد|فيريتين|كرياتينين|كالسيوم|بوتاسيوم|ماغنسيوم|زنك|إنزيم|انزيم|غدة|حمض/i, LB7_DATE = /\b(\d{1,2}[\/.-]\d{1,2}[\/.-](19|20)\d{2}|(19|20)\d{2}[\/.-]\d{1,2}[\/.-]\d{1,2})\b/, LB7_DKEY = /date|collect|report|sample|تاريخ/i;
function lb7Deid(t) {
  return String(t || '').split(/\r?\n/).map(function (l) {
    if (LB7_PII.test(l)) { var dm = LB7_DKEY.test(l) && l.match(LB7_DATE); return dm ? 'Date: ' + dm[0] : ''; }
    l = l.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, ' ').replace(/\+?\d[\d\s-]{8,}\d/g, ' ').replace(/\b\d{7,}\b/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (!/\d/.test(l)) return ''; if (LB7_UNIT.test(l) || LB7_TEST.test(l)) return l; var d = LB7_DKEY.test(l) && l.match(LB7_DATE); return d ? 'Date: ' + d[0] : '';
  }).filter(function (l) { return l.length > 1; }).join('\n').slice(0, 6000);
}
// ---------- تجهيز الصورة للقراءة: تكبير، رمادي بتباين، وإزالة خطوط الجداول الطويلة (تُفسد OCR)
function lb7Prep(img) {
  var mx = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height), k = Math.max(1, Math.min(2, 2400 / mx)), c = document.createElement('canvas'); c.width = Math.round((img.naturalWidth || img.width) * k); c.height = Math.round((img.naturalHeight || img.height) * k);
  var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  var d = g.getImageData(0, 0, c.width, c.height), a = d.data, W = c.width, H = c.height, i, x, y, s, q;
  for (i = 0; i < a.length; i += 4) { var L = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2], v = L > 160 ? 255 : L < 90 ? 0 : (L - 90) * 255 / 70; a[i] = a[i + 1] = a[i + 2] = v; }
  var dk = function (p) { return a[p * 4] < 128; }, wipe = function (p) { a[p * 4] = a[p * 4 + 1] = a[p * 4 + 2] = 255; }, LH = Math.round(W * 0.08), LV = Math.round(H * 0.03);
  for (y = 0; y < H; y++) { s = -1; for (x = 0; x <= W; x++) { var on = x < W && dk(y * W + x); if (on && s < 0) s = x; if (!on && s >= 0) { if (x - s > LH) for (q = s; q < x; q++) wipe(y * W + q); s = -1; } } }
  for (x = 0; x < W; x++) { s = -1; for (y = 0; y <= H; y++) { var on2 = y < H && dk(y * W + x); if (on2 && s < 0) s = y; if (!on2 && s >= 0) { if (y - s > LV) for (q = s; q < y; q++) wipe(q * W + x); s = -1; } } }
  g.putImageData(d, 0, 0); return c;
}
function lb7Ocr(canvases) {
  var B = lb7Base(); return lb7Script(B + 'tesseract.min.js', function () { return !!window.Tesseract; }).then(function () {
    return Tesseract.createWorker('eng', 1, { workerPath: B + 'worker.min.js', corePath: B + (lb7Simd() ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'), langPath: B, gzip: true, workerBlobURL: location.protocol === 'file:' });
  }).then(function (w) {
    var out = []; return w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }).then(function () {
      var ch = Promise.resolve(); canvases.forEach(function (cv) { ch = ch.then(function () { return w.recognize(cv).then(function (r) { out.push(r.data.text || ''); }); }); }); return ch;
    }).then(function () { w.terminate(); return out.join('\n'); }, function (e) { w.terminate(); throw e; });
  });
}
function lb7ImgEl(blob) { return new Promise(function (res, rej) { var u = URL.createObjectURL(blob), im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('تعذّر فتح الصورة')); }; im.src = u; LB7.img = u; }); }
function lb7Pdf(blob) {                                 // نص PDF الرقمي مباشرة (دقيق)؛ والممسوح ضوئياً يُرسم ويُقرأ بـ OCR
  var B = lb7Base(); return lb7Script(B + 'pdf.min.js', function () { return !!window.pdfjsLib; }).then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = B + 'pdf.worker.min.js'; return blob.arrayBuffer(); })
    .then(function (buf) { return pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; })
    .then(function (doc) {
      var n = Math.min(doc.numPages, 4), pages = [], ch = Promise.resolve();
      for (var i = 1; i <= n; i++) (function (i) { ch = ch.then(function () { return doc.getPage(i).then(function (pg) { pages.push(pg); }); }); })(i);
      return ch.then(function () {
        var tx = []; var c2 = Promise.resolve(); pages.forEach(function (pg) { c2 = c2.then(function () { return pg.getTextContent().then(function (tc) { var rows = {}; tc.items.forEach(function (it) { var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); }); Object.keys(rows).sort(function (a, b) { return b - a; }).forEach(function (y) { tx.push(rows[y].sort(function (a, b) { return a.transform[4] - b.transform[4]; }).map(function (it) { return it.str; }).join(' ').replace(/\s+/g, ' ').trim()); }); }); }); });
        return c2.then(function () {
          var t = tx.join('\n'); if (t.replace(/\D/g, '').length >= 6) return { t: t, by: 'pdf' };
          var cvs = [], c3 = Promise.resolve(); pages.forEach(function (pg) { c3 = c3.then(function () { var vp = pg.getViewport({ scale: 2.2 }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; return pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function () { cvs.push(lb7Prep(cv)); }); }); });
          return c3.then(function () { return lb7Ocr(cvs); }).then(function (t2) { return { t: t2, by: 'ocr' }; });
        });
      });
    });
}
// ---------- قراءة محلية بالقواعد (بلا مساعد): أسماء شائعة لتحاليل الملف الطبي ← أول رقم بعد الاسم
var LB7_SYN = [['hba1c', /hb\s*a\s*[1l]\s*c|glycated|glycosylated/i], ['fbg', /fasting\s*(blood\s*)?(glucose|sugar)|\bf\.?b\.?s\b|\bfbg\b/i], ['ldl', /\bldl\b/i], ['hdl', /\bhdl\b/i], ['tc', /total\s*cholesterol|cholesterol\s*,?\s*total|^\s*cholesterol\b/i], ['tg', /triglycerid/i],
  ['alt', /\b(alt|sgpt)\b/i], ['ast', /\b(ast|sgot)\b/i], ['ggt', /\bggt\b|gamma\s*-?\s*g/i], ['tsh', /\btsh\b/i], ['ft4', /free\s*t4|\bft4\b/i], ['ft3', /free\s*t3|\bft3\b/i], ['hscrp', /hs\s*-?\s*crp/i], ['crp', /\bc\s*-?\s*reactive|\bcrp\b/i],
  ['hb', /\b(ha?emoglobin|hgb)\b/i], ['mcv', /\bmcv\b/i], ['ferritin', /ferritin/i], ['vitd', /vit(amin)?\.?\s*d\b|25\s*-?\s*\(?oh\)?/i], ['b12', /\bb\s*-?\s*12\b|cobalamin/i], ['creat', /creatinine/i], ['ua', /uric\s*acid/i], ['ins', /insulin/i], ['alb', /^\s*albumin/i], ['ca', /calcium/i], ['mg', /magnesium/i], ['ck', /\bc\.?p?\.?k\b|creatine\s*kinase/i]];
function lb7Local(t) {
  var seen = {}, out = []; String(t).split('\n').forEach(function (l) {
    for (var i = 0; i < LB7_SYN.length; i++) { var k = LB7_SYN[i][0], m = l.match(LB7_SYN[i][1]); if (!m || seen[k]) continue; if (k === 'hb' && /a\s*[1l]\s*c/i.test(l)) continue; if (k === 'crp' && /hs\s*-?\s*crp/i.test(l)) continue; if (k === 'creat' && /ratio|clearance/i.test(l)) continue;
      var rest = l.slice(m.index + m[0].length).replace(/\([^)]*\)/g, ' '), n = rest.match(/(-?\d+(?:[.,]\d+)?)\s*([a-zµμ%\/0-9^.\-]*)/i); if (!n) continue;
      seen[k] = 1; out.push({ key: k, name: l.slice(0, 50).trim(), value: +n[1].replace(',', '.'), unit: (n[2] || '').replace(/[.\-]+$/, ''), ref: '' }); break; }
  }); return out;
}
// ---------- الوحدات: وحدة الملف الطبي ← ما يقابلها في التقارير (بلا تحويل)
var LB7_U = { 'ملغ/دل': /^mg\/?dl$/, '%': /^%$/, 'ميكرووحدة/مل': /^(µ|μ|u|micro)?(iu|u)\/ml$|^m(iu|u)\/l$/, 'وحدة/ل': /^(i?u)\/l$/, 'ملي وحدة/ل': /^m(iu|u)\/l$|^(µ|μ|u)(iu|u)\/ml$/, 'نانوغرام/دل': /^ng\/dl$/, 'بيكوغرام/مل': /^pg\/ml$/, 'ميكروغرام/دل': /^(µ|μ|u|mc)g\/dl$/, 'ملغ/ل': /^mg\/l$/, 'غ/دل': /^g\/dl$|^gm\/dl$/,
  'فيمتولتر': /^fl$/, 'نانوغرام/مل': /^ng\/ml$/, 'بيكومول/ل': /^pmol\/l$/, 'ميكرومول/ل': /^(µ|μ|u)mol\/l$/, 'نانومول/ل': /^nmol\/l$/, 'ملمول/ل': /^(mmol|meq)\/l$/, 'مل/دقيقة/1.73م²': /^ml\/min/, 'ملغ/غ': /^mg\/g$|^mg\/gm$/, 'ميكروغرام/ل': /^(µ|μ|u|mc)g\/l$/, '': /^(ratio)?$/ };
function lb7UnitOk(k, u) { var d = Object.prototype.hasOwnProperty.call(LABK, k) ? LABK[k] : null; if (!d) return false; var n = String(u || '').toLowerCase().replace(/\s+/g, '').replace(/[.]$/, ''); if (!n) return 'empty'; var rx = LB7_U[d[2]]; return rx ? rx.test(n) : false; }
function lb7Rows(items) {
  return (items || []).map(function (x, i) { var k = x && typeof x.key === 'string' && Object.prototype.hasOwnProperty.call(LABK, x.key) ? x.key : '', u = k ? lb7UnitOk(k, x.unit) : false; return { i: i, key: k, name: x.name, value: x.value, unit: x.unit || '', ref: x.ref || '', u: u, on: !!(k && u === true) }; });
}
// ---------- الملخص ونقاط الخطة من جدول الملف الطبي (medLabFlag وmedAlerts)
function lb7Pick() { return LB7.rows.filter(function (r) { return r.on && r.key && isFinite(+r.value); }); }
function lb7Summary(c) {
  var P = lb7Pick(), bad = [], un = LB7.rows.filter(function (r) { return !r.key; }).length;
  P.forEach(function (r) { var f = medLabFlag(c, r.key, +r.value); if (f && f[0]) bad.push(LABK[r.key][1] + ' ' + r.value + ' (' + f[1] + ')'); });
  return 'قُرئت ' + LB7.rows.length + ' نتيجة، وطابقنا ' + LB7.rows.filter(function (r) { return r.key; }).length + ' منها لتحاليل الملف الطبي' + (un ? ' (' + un + ' بلا مقابل)' : '') + '. '
    + (bad.length ? 'خارج النطاق حسب جدول الملف الطبي: ' + bad.join('، ') + '.' : P.length ? 'كل القيم المحددة ضمن النطاق حسب جدول الملف الطبي.' : '');
}
function lb7Points(c) {
  var P = lb7Pick(); if (!P.length || typeof medAlerts !== 'function') return [];
  var v = {}; P.forEach(function (r) { v[r.key] = +r.value; });
  var tmp = { sex: c.sex, kind: c.kind, conditions: c.conditions || [], med: { visits: [], labs: [{ id: 'tmp', d: '9999-12-31', v: v }] } };
  return medAlerts(tmp).filter(function (a) { return !a.k || v[a.k] != null; });
}
// ---------- الواجهة: نافذة فوق الشات
function lb7Find(ts) { var o = null; (S.clients || []).forEach(function (c) { if (!o && c.hx) (c.hx.msgs || []).forEach(function (m) { if (!o && m.ts === ts && m.doc) o = { c: c, m: m }; }); }); return o; }
function lb7Post(p, o) { return hxFetch('POST', p, o, true); }
function lb7Btns(m) {
  if (!m || !m.doc || m.from !== 'c' || !window.HXD) return '';
  var gone = HXD.gone(m.doc), saved = m.lb7 && m.lb7.saved;
  return '<span class="lb7b">' + (gone ? '' : '<button class="sec sm" data-a="lb7Open" data-v="' + esc(String(m.ts)) + '">📂 فتح</button>') + (gone ? '<small class="dim">انتهت صلاحية الملف على الخادم</small>' : '<button class="sm' + (saved ? ' sec' : '') + '" data-a="lb7Read" data-v="' + esc(String(m.ts)) + '">' + (m.ai ? '✨ اقرأ الفحص' : '📄 اقرأ الفحص محلياً') + '</button>') + (saved ? '<small class="ok">✓ حُفظ في الملف الطبي</small>' : '') + '</span>';
}
function lb7Close() { var el = document.getElementById('lb7'); if (el) el.remove(); if (LB7.img) { try { URL.revokeObjectURL(LB7.img); } catch (e) { } } LB7 = { m: null, c: null, st: '', err: '', rows: [], txt: '', date: '', by: '', img: '' }; }
function lb7Draw() {
  var el = document.getElementById('lb7'); if (!el) { el = document.createElement('div'); el.id = 'lb7'; el.className = 'lb7'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lb7h'); document.body.appendChild(el); }
  var c = LB7.c, m = LB7.m, busy = LB7.st && LB7.st !== 'done', opts = LAB.map(function (d) { return [d[0], d[1]]; });
  var head = '<header class="lb7h"><b id="lb7h">🔬 قراءة الفحص — ' + esc(c.name || c.code) + '</b><button class="r sm" data-a="lb7X" aria-label="إغلاق">✕</button></header>';
  var prev = LB7.img ? '<img class="lb7img" src="' + LB7.img + '" alt="صورة الفحص">' : m.doc.m === 'application/pdf' ? '<p class="small dim">📄 ملف PDF — <button class="link" data-a="lb7Open" data-v="' + esc(String(m.ts)) + '">افتحه للمقارنة</button></p>' : '';
  var body = '';
  if (busy) body = '<p class="lb7st" aria-live="polite">⏳ ' + esc(LB7.st) + '</p>';
  else if (LB7.err && !LB7.rows.length) body = '<p class="warn">⚠ ' + esc(LB7.err) + '</p>' + (LB7.txt ? '<details><summary>النص المقروء</summary><pre class="lb7txt">' + esc(LB7.txt) + '</pre></details>' : '') + '<p class="small">تقدر تُدخل القيم يدوياً من «الملف الطبي ← ＋ تحاليل».</p>';
  else {
    var pts = lb7Points(c);
    body = (LB7.err ? '<p class="small warn">⚠ ' + esc(LB7.err) + '</p>' : '')
      + '<p class="lb7sum">' + esc(lb7Summary(c)) + '</p>'
      + '<p class="small dim">' + (LB7.by === 'ai' ? '✨ رتّبها المساعد الذكي من نص الفحص المُجهّل' : '📄 قراءة محلية على جهازك بلا مساعد') + ' — <b>راجع كل قيمة مع الصورة قبل الحفظ</b>.</p>'
      + '<label class="lb7d">تاريخ الفحص <input type="date" id="lb7date" value="' + esc(LB7.date || medToday()) + '"></label>'
      + '<div class="tw"><table class="st lb7t"><tr><th>احفظ</th><th>في التقرير</th><th>تحليل الملف الطبي</th><th>القيمة</th><th>الوحدة</th><th>التقييم</th></tr>'
      + LB7.rows.map(function (r) {
        var f = r.key && isFinite(+r.value) ? medLabFlag(c, r.key, +r.value) : null, uw = r.key && r.u !== true ? (r.u === 'empty' ? '<small class="warn">تحقق: الوحدة غير مقروءة (الملف: ' + esc(LABK[r.key][2] || '—') + ')</small>' : '<small class="warn">وحدة مختلفة عن الملف (' + esc(LABK[r.key][2] || '—') + '): اكتب القيمة بوحدة الملف</small>') : '';
        return '<tr class="' + (r.on ? 'on' : '') + '"><td><input type="checkbox" data-lb7on="' + r.i + '"' + (r.on ? ' checked' : '') + (r.key ? '' : ' disabled') + ' aria-label="احفظ ' + esc(r.name) + '"></td>'
          + '<td class="lb7n">' + esc(r.name) + (r.ref ? '<small class="dim"> · ' + esc(r.ref) + '</small>' : '') + '</td>'
          + '<td><select data-lb7k="' + r.i + '" aria-label="تحليل الملف الطبي"><option value="">— بلا مقابل —</option>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === r.key ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></td>'
          + '<td><input class="lb7v" inputmode="decimal" data-lb7v="' + r.i + '" value="' + esc(String(r.value)) + '" aria-label="القيمة"></td>'
          + '<td><span dir="ltr">' + esc(r.unit) + '</span>' + uw + '</td><td>' + (f ? '<b class="lf l' + f[0] + '">' + esc(f[1]) + '</b>' : '—') + '</td></tr>';
      }).join('') + '</table></div>'
      + (pts.length ? '<div class="lb7p"><b>💡 نقاط للخطة</b> <small class="dim">(من جدول الملف الطبي — لا من المساعد)</small><ul>' + pts.map(function (a) { return '<li class="l' + a.lvl + '">' + esc(a.t) + '</li>'; }).join('') + '</ul></div>' : '')
      + '<p class="small dim">معلومة مساعدة للأخصائي، لا تغني عن الطبيب. لا تُرسل للعميل.</p>';
  }
  var foot = busy ? '' : '<footer class="lb7f">' + (LB7.rows.length ? '<button data-a="lb7Save">💾 احفظ ' + lb7Pick().length + ' قيمة في الملف الطبي</button>' : '') + '<button class="sec" data-a="lb7X">إغلاق</button></footer>';
  el.innerHTML = '<div class="lb7box">' + head + '<div class="lb7in"><div class="lb7l">' + prev + '</div><div class="lb7r">' + body + '</div></div>' + foot + '</div>';
}
function lb7Run(ts) {
  var f = lb7Find(ts); if (!f) { toast('لم أجد الفحص'); return; }
  lb7Close(); LB7.c = f.c; LB7.m = f.m; LB7.st = 'جارٍ فك تشفير الملف…'; lb7Draw();
  var pdf = f.m.doc.m === 'application/pdf';
  HXD.blob(f.m.doc, lb7Post).then(function (b) {
    LB7.st = pdf ? 'جارٍ قراءة ملف PDF على جهازك…' : 'جارٍ قراءة الصورة على جهازك (OCR)… قد تأخذ ثوانٍ'; lb7Draw();
    return pdf ? lb7Pdf(b) : lb7ImgEl(b).then(function (im) { lb7Draw(); return lb7Ocr([lb7Prep(im)]); }).then(function (t) { return t && t.t != null ? t : { t: t, by: 'ocr' }; });
  }).then(function (r) {
    LB7.txt = r.t; var clean = lb7Deid(r.t); if (clean.replace(/\D/g, '').length < 2) throw new Error('لم أقرأ أي أرقام في الفحص. اطلب من العميل صورة أوضح (إضاءة جيدة ومن غير ميل).');
    var linked = typeof HX !== 'undefined' && HX.st && HX.st.ident;
    if (!f.m.ai || !linked) { LB7.by = 'local'; if (!f.m.ai) LB7.err = ''; else LB7.err = 'اربط «زنها Pro» بالمحطة لاستعمال القراءة الذكية؛ هذه قراءة محلية.'; return { items: lb7Local(clean) }; }
    LB7.st = 'جارٍ ترتيب النتائج بالمساعد (نص الأرقام فقط، بلا اسم)…'; lb7Draw();
    return lb7Post('/v1/ai/food', { mode: 'lab', text: clean }).then(function (j) { LB7.by = 'ai'; LB7.date = j.date || ''; return j; }, function (e) { LB7.by = 'local'; LB7.err = 'تعذّر المساعد (' + e.message + ')؛ هذه قراءة محلية.'; return { items: lb7Local(clean) }; });
  }).then(function (j) {
    LB7.rows = lb7Rows(j.items); if (!LB7.rows.length && !LB7.err) LB7.err = 'لم أتعرّف على تحاليل في هذا الفحص.'; LB7.st = 'done'; lb7Draw();
  }).catch(function (e) { LB7.st = 'done'; LB7.err = e.message || 'تعذّرت القراءة'; lb7Draw(); });
}
function lb7Save() {
  var c = LB7.c, m = LB7.m, P = lb7Pick(); if (!P.length) { toast('حدّد قيمة واحدة على الأقل'); return; }
  var bad = P.filter(function (r) { return r.u !== true && !r.uok; }); if (bad.length && !confirm('بعض القيم وحدتها غير مؤكدة (' + bad.map(function (r) { return LABK[r.key][1]; }).join('، ') + '). هل كتبتها بوحدة الملف الطبي؟')) return;
  var d = (document.getElementById('lb7date') || {}).value || medToday(), p = { id: 'l' + Date.now().toString(36), d: d, v: {}, src: 'lab207', doc: m.doc.k };
  P.forEach(function (r) { p.v[r.key] = Math.round(+r.value * 100) / 100; });
  medOf(c).labs.push(p); m.lb7 = { saved: p.id, at: Date.now(), by: LB7.by }; persist(c);
  var n = Object.keys(p.v).length; lb7Close(); try { main(); } catch (e) { } toast('✓ حُفظت ' + n + ' قيمة في الملف الطبي ← التحاليل');
}
document.addEventListener('change', function (e) {
  var t = e.target; if (!t || !t.closest || !t.closest('#lb7')) return; var i;
  if ((i = t.getAttribute('data-lb7on')) != null) { LB7.rows[+i].on = t.checked; lb7Draw(); }
  else if ((i = t.getAttribute('data-lb7k')) != null) { var r = LB7.rows[+i]; r.key = t.value; r.u = r.key ? lb7UnitOk(r.key, r.unit) : false; r.on = !!(r.key && r.u === true); r.uok = 0; lb7Draw(); }
  else if ((i = t.getAttribute('data-lb7v')) != null) { var r2 = LB7.rows[+i], v = parseFloat(String(t.value).replace(',', '.')); if (isFinite(v)) { r2.value = v; if (r2.u !== true) r2.uok = 1; } lb7Draw(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('lb7')) lb7Close(); });
Object.assign(A, {
  lb7Read: function (v) { if (!window.HXD) return; lb7Run(+v); },
  lb7Open: function (v) { var f = lb7Find(+v); if (!f) return; toast('جارٍ فتح الملف…'); HXD.blob(f.m.doc, lb7Post).then(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; if (b.type === 'application/pdf') a.download = (f.m.doc.nm || 'فحص') .replace(/\.pdf$/i, '') + '.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }).catch(function (e) { toast(e.message); }); },
  lb7X: function () { lb7Close(); },
  lb7Save: function () { lb7Save(); }
});
if (typeof window !== 'undefined') window.LB7API = { deid: lb7Deid, local: lb7Local, unitOk: lb7UnitOk, rows: lb7Rows, st: function () { return LB7; } };
