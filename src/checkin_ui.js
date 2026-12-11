// ================= «الحضور» (0.50): ملخص العميل عند الزيارة أو المتابعة (يُدمج داخل app.js عند /*CHECKUI*/)
// كل ما يحتاجه الأخصائي في شاشة واحدة: البيانات والحالة الصحية، الوزن واتجاهه، آخر خطة، الالتزام يوماً بيوم وما زاده أو خرج عنه،
// تنبيهات التحاليل، ثم «سجّل الحضور» (يُغلق موعد اليوم ويحفظ وزن الزيارة) و«＋ نظام غذائي جديد».
function ciDay(d) { var x = new Date(); x.setDate(x.getDate() + (d || 0)); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
function ciWeights(c) {                                             // أوزان الزيارات و«زنها» مرتبة زمنياً
  var a = [];
  ((c.med || {}).visits || []).forEach(function (v) { if (v.w != null) a.push({ t: new Date(v.d + 'T12:00').getTime(), w: +v.w, s: 'زيارة' }); });
  ((c.hx || {}).weights || []).forEach(function (w) { a.push({ t: +w[0], w: +w[1], s: 'زنها' }); });
  a.sort(function (p, q) { return p.t - q.t; }); return a;
}
function ciArrow(d) { return d < -0.05 ? '<span class="ciup good">↓ ' + num(Math.abs(d)) + '</span>' : d > 0.05 ? '<span class="ciup bad">↑ ' + num(d) + '</span>' : '<span class="ciup">= 0</span>'; }
function ciTab(c) {
  var W = ciWeights(c), w0 = W.length ? W[0].w : +c.weight, wl = W.length ? W[W.length - 1].w : +c.weight, today = ciDay(0);
  var ap = (c.appts || []).filter(function (a) { return a.d === today && !a.st; })[0], seen = (c.att || []).indexOf(today) >= 0;
  var health = (c.conditions || []).concat((c.allergens || []).map(function (x) { return 'حساسية: ' + x; }));
  var po = planOf(c), plan = esc(po.label) + (po.at ? ' • ' + new Date(po.at).toLocaleDateString('ar') : '');      // 1.15: مصدر واحد (كانت خطط مكتبة الأنظمة تُعرض «خطة المحرك»)
  var logs = (c.hx || {}).logs || {}, days = [], s = 0, n = 0;
  for (var i = -6; i <= 0; i++) { var k = ciDay(i), l = logs[k]; days.push([k, l]); if (l && l.n) { s += l.done / l.n; n++; } }
  var rows = days.slice().reverse().map(function (q) {
    var k = q[0], l = q[1], dn = D.days[new Date(k + 'T12:00').getDay()] || '';
    if (!l) return '<div class="cid none"><b>' + esc(dn) + ' ' + k.slice(5) + '</b><span class="small">لم يسجّل</span></div>';
    var pct = l.n ? Math.round(l.done / l.n * 100) : 0, ex = [];
    Object.keys(l.sw || {}).forEach(function (z) { ex.push('⇄ بدّل إلى ' + l.sw[z]); }); Object.keys(l.note || {}).forEach(function (z) { ex.push('✎ ' + l.note[z]); }); Object.keys(l.skip || {}).forEach(function (z) { ex.push('⤼ لم يأكل وجبة ' + (+z + 1)); });
    var of = Object.keys(l.off || {}).map(function (z) { return (typeof HX_OFF !== 'undefined' && HX_OFF[z]) || z; });
    if (of.length || l.offT) ex.push('⚠ ' + of.join('، ') + (l.offT ? ' — ' + l.offT : ''));
    var wk = typeof hxWalk === 'function' ? hxWalk(l.h) : ''; if (wk) ex.unshift(wk);
    return '<div class="cid' + (pct < 60 ? ' low' : '') + (of.length ? ' off' : '') + '"><b>' + esc(dn) + ' ' + k.slice(5) + '</b><span class="hxbar"><i style="width:' + pct + '%"></i></span><span>' + pct + '%' + (l.sub ? ' ✓' : '') + '</span><small>💧 ' + num((l.water || 0) * 0.25) + ' ل</small>' + (ex.length ? '<small class="ciex">' + esc(ex.join(' • ')) + '</small>' : '') + '</div>';
  }).join('');
  var wt = W.slice(-6).map(function (x, j, a) { return '<span class="ciw">' + new Date(x.t).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + ' <b>' + num(x.w) + '</b>' + (j ? ' ' + ciArrow(x.w - a[j - 1].w) : '') + '</span>'; }).join('');
  var al = typeof medAlerts === 'function' ? medAlerts(c).filter(function (a) { return a.lvl > 1; }) : [];
  return '<div class="ci"><section class="ucard cihead"><div><h2>' + esc(c.name || c.code) + '</h2><p class="small">' + esc([c.code, c.sex, c.age ? c.age + ' سنة' : '', c.height ? c.height + ' سم' : '', c.goal, c.activity].filter(Boolean).join(' • ')) + '</p></div>'
    + '<div class="cikpi"><div><b>' + (wl ? num(wl) : '—') + '</b><small>الوزن الآن (كجم)</small></div><div><b>' + (W.length > 1 ? ciArrow(wl - w0) : '—') + '</b><small>منذ البداية</small></div></div></section>'
    + ciVisitBox(c, ap, seen) + ciVisits(c)      /* 1.99: «زيارة اليوم» واحدة (الحضور + القياسات + الملاحظة) وكل الزيارات هنا */
    + profHtml(c) + '<section class="ucard"><h3>🩺 الحالة الصحية</h3>' + (health.length ? '<p class="cihl">' + esc(health.join(' • ')) + '</p>' : '<p class="small">لا حالات ولا حساسية مسجّلة.</p>') + (c.notes ? '<p class="small">ملاحظات: ' + esc(c.notes) + '</p>' : '') + (al.length ? '<p class="warn">🧪 ' + al.map(function (a) { return esc(a.msg || a.t || ''); }).join(' • ') + '</p>' : '') + '</section>'
    + '<section class="ucard"><h3>📋 آخر خطة</h3><p>' + plan + ((c.hx || {}).planV ? ' • أُرسلت إلى «زنها» (v' + c.hx.planV + ')' : '') + '</p></section>'
    + '<section class="ucard"><h3>⚖ الوزن</h3>' + (wt ? '<div class="ciws">' + wt + '</div>' : '<p class="small">لا أوزان مسجّلة بعد.</p>') + '</section>'
    + '</div>';
}
Object.assign(A, {
  ciIn: function () {
    var c = cur(); if (!c) return; var t = ciDay(0), w = parseFloat(($('#ci_w') || {}).value), ws = parseFloat(($('#ci_ws') || {}).value);
    c.att = (c.att || []).concat([t]).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(-200);
    (c.appts || []).forEach(function (a) { if (a.d === t && !a.st) a.st = 'done'; });
    if (w > 20 && w < 400 || ws > 30 && ws < 300) { var m = c.med = c.med || {}; m.visits = m.visits || []; var v = { id: 'v' + Date.now(), d: t }; if (w > 20 && w < 400) { v.w = Math.round(w * 10) / 10; c.weight = v.w; } if (ws > 30 && ws < 300) v.waist = ws; m.visits.push(v); }
    persist(c).then(function () { toast('سُجّل حضور ' + (c.name || '') + ' ✓'); main(); if (typeof wkRail === 'function') wkRail(); });
  },
  ciNew: function () { S.tab = 'client'; main(); setTimeout(function () { var g = document.querySelector('main .rdgen') || document.querySelector('main [data-a="gen"]'); if (g) { g.scrollIntoView({ block: 'center' }); g.classList.add('ciflash'); } toast('اختر: خطة جاهزة أو خطة جديدة'); }, 50); }
});

// ---- 0.52: «المتوفر عند العميل» و«ملفه» من «زنها» في صفحته، وضبط الكارب سايكل على أيام تمرينه
function panBox(c) {
  var P = c.pantry; if (!P) return '';
  var MN = { B: 'الفطور', L: 'الغداء', D: 'العشاء', S: 'السناك' }, row = function (k) { var m = P[k] || {}, ks = Object.keys(m); if (k === 'S' && P.noS) return '<li><b>السناك:</b> 🚫 لا يريد سناك</li>'; return '<li><b>' + MN[k] + ' (' + ks.length + '):</b> ' + esc(ks.map(function (n) { return n + (m[n] === 'c' ? ' ◐' : ''); }).join('، ') || '—') + '</li>'; };
  return '<details class="ucard panbox"><summary>🛒 المتوفر عند العميل (من «زنها») — ' + new Date(P.at).toLocaleDateString('ar') + (c.panUse === false ? ' • غير مستعمل' : ' • يُستعمل في التوليد') + '</summary><ul>' + ['B', 'L', 'D', 'S'].map(row).join('') + '</ul><p class="small">◐ = يقدر يوفّره. المحرك يفضّل المتوفر عنده لكل وجبة ويؤخر ما لم يختره من نفس المجموعة.</p>'
    + '<p><label class="chk"><input type="checkbox" data-panuse ' + (c.panUse === false ? '' : 'checked') + '> استعمل قائمة المتوفر عند توليد الخطة</label>' + (P.noS && +c.meals > 3 ? ' <button class="sec sm" data-a="panNoSnack">لا يريد سناك: اجعل الوجبات 3</button>' : '') + '</p></details>';
}
function profHtml(c) {
  var a = c.prof; if (!a) return ''; var D7 = D.days, L = [['waist', 'الخصر', function (v) { return v + ' سم'; }], ['job', 'طبيعة العمل'], ['nat', 'الجنسية', function (v) { return v + (a.natT ? ' (' + a.natT + ')' : ''); }], ['mar', 'الحالة الاجتماعية'], ['vit', 'الفيتامينات والأنيميا', function (v) { return v.join('، ') + (a.vitT ? ' — ' + a.vitT : ''); }], ['tr', 'يتمرن'], ['trT', 'نوع التمرين', function (v) { return v.join('، '); }], ['trD', 'أيام التمرين', function (v) { return v.map(function (i) { return D7[i]; }).join('، '); }], ['trM', 'المدة'], ['fol', 'المتابعة', function (v) { return v + (a.ch && a.ch.length ? ' (' + a.ch.join('، ') + ')' : ''); }]];
  return '<section class="ucard"><h3>📋 ملفه من «زنها» <small>' + new Date(a.at).toLocaleDateString('ar') + '</small></h3><dl class="cidl">' + L.filter(function (q) { return a[q[0]] != null && a[q[0]] !== '' && !(Array.isArray(a[q[0]]) && !a[q[0]].length); }).map(function (q) { return '<dt>' + q[1] + '</dt><dd>' + esc(q[2] ? q[2](a[q[0]]) : a[q[0]]) + '</dd>'; }).join('') + '</dl></section>';
}
function trainDays(c) {                                             // أيام التمرين: جدول الرياضي، أو ما اختاره في «زنها»
  if (c.kind === 'athlete' && Array.isArray(c.schedule)) { var t = []; c.schedule.forEach(function (s, i) { if (s && +s.min > 0) t.push(i); }); if (t.length) return t; }
  return Array.isArray(c.wdays) ? c.wdays.slice() : [];
}
// ---- 0.60: «أيام التمرين» بكاتب واحد = الأخصائي (T1). ما يجيبه العميل في «أكمل ملفك» يصل اقتراحاً (c.wdaysProp) لا يغيّر c.wdays ولا الخطة قبل «اعتمد»
function wdSame(a, b) { a = (a || []).slice().sort(); b = (b || []).slice().sort(); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
function wdNames(v) { return (v || []).slice().sort(function (a, b) { return a - b; }).map(function (i) { return D.days[i]; }).join('، ') || 'لا تمرين'; }
function wdProp(c) { var pr = c.wdaysProp; return pr && Array.isArray(pr.v) && !wdSame(pr.v, Array.isArray(c.wdays) ? c.wdays : []) ? pr : null; }
function wdPropHtml(c) {
  var pr = wdProp(c); if (!pr) return '';
  return '<div class="ok wdprop" role="status">📲 اقترح ' + esc(String(c.name || 'العميل').trim().split(/\s+/)[0]) + ': ' + esc(wdNames(pr.v)) + ' <button class="sm" data-a="wdOk">اعتمد</button> <button class="sec sm" data-a="wdNo">تجاهل</button></div>';
}
function wdaysBox(c) {
  var w = Array.isArray(c.wdays) ? c.wdays : [];
  return '<div class="wdbox"><span class="wdl" id="wdl">أيام التمرين <small>(تحدد أيام الكارب الأعلى في الخطط الجاهزة)</small></span><div class="wdays" role="group" aria-labelledby="wdl">'
    + D.days.map(function (d, i) { var on = w.indexOf(i) >= 0; return '<button type="button" class="wdc' + (on ? ' on' : '') + '" data-a="wday" data-v="' + i + '" aria-pressed="' + on + '">' + esc(d) + '</button>'; }).join('') + '</div>' + wdPropHtml(c) + '</div>';
}
Object.assign(A, {
  wday: function (v) { var c = cur(); if (!c) return; var w = Array.isArray(c.wdays) ? c.wdays.slice() : [], i = w.indexOf(+v); if (i < 0) w.push(+v); else w.splice(i, 1); c.wdays = w.sort(function (a, b) { return a - b; }); save(); main(); },
  wdOk: function () { var c = cur(), pr = c && c.wdaysProp; if (!pr) return; c.wdays = pr.v.slice(); delete c.wdaysProp; persist(c).then(function () { main(); toast('✓ اعتُمدت أيام التمرين: ' + wdNames(c.wdays) + ' — أعد التوليد أو اختر الخطة لتطبيقها'); }); },
  wdNo: function () { var c = cur(); if (!c || !c.wdaysProp) return; delete c.wdaysProp; persist(c).then(main); }
});
function carbLvl(t) { t = String(t || ''); return /كارب (عالي|مرتفع)/.test(t) ? 3 : /كارب متوسط/.test(t) ? 2 : /كارب منخفض/.test(t) ? 1 : 0; }
function alignCarb(days, td) {                                      // أيام الكارب الأعلى تقع على أيام التمرين، مع بقاء الترتيب النسبي
  if (!td || !td.length || days.length !== 7 || !days.some(function (d) { return carbLvl(d.t); })) return null;
  var idx = days.map(function (d, i) { return i; }).sort(function (a, b) { return carbLvl(days[b].t) - carbLvl(days[a].t) || a - b; }), hi = idx.slice(0, td.length).sort(function (a, b) { return a - b; }), lo = idx.slice(td.length).sort(function (a, b) { return a - b; }), out = new Array(7);
  td.slice().sort(function (a, b) { return a - b; }).forEach(function (w, j) { out[w] = days[hi[j]]; }); var k = 0; for (var w = 0; w < 7; w++) if (!out[w]) out[w] = days[lo[k++]];
  return out;
}
Object.assign(A, { panNoSnack: function () { var c = cur(); if (!c) return; c.meals = 3; persist(c).then(function () { toast('صارت الوجبات 3 بلا سناك — أعد التوليد'); main(); }); } });
document.addEventListener('change', function (e) { var t = e.target, c; if (!t.hasAttribute || !t.hasAttribute('data-panuse') || !(c = cur())) return; c.panUse = t.checked; persist(c).then(main); });

// ---- 0.53: قياس الأسبوع وصور الإنبودي والتحاليل وصور التقدم من «زنها»
(function (f) { hxIn = function (c, p) {
  var x = c.hx, nm = c.name || x.label || '', okImg = function (s) { return typeof s === 'string' && s.length < 300000 && /^[A-Za-z0-9+/=]+$/.test(s); };
  if (p.t === 'qpost' && (p.k === 'w' || p.k === 'b')) { var x0 = c.hx; x0.posts = (x0.posts || []).concat([{ k: p.k, why: String(p.why || '').slice(0, 40), note: String(p.note || '').slice(0, 200), until: +p.until || 0, ts: +p.ts || Date.now() }]).slice(-20); return 1; }
  if (p.t === 'wk' && +p.w > 20 && +p.w < 400) {
    var w = Math.round(+p.w * 10) / 10, ws = +p.waist > 30 && +p.waist < 300 ? +p.waist : null, ts = +p.ts || Date.now(), d = new Date(ts), dk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    x.weights = (x.weights || []).concat([[ts, w]]).slice(-200); x.checks = (x.checks || []).concat([{ ts: ts, w: w, waist: ws }]).slice(-60); c.weight = w;
    var m = c.med = c.med || {}; m.visits = m.visits || []; var v = { id: 'h' + ts, d: dk, w: w, note: 'قياس أسبوعي من «زنها»' }; if (ws) v.waist = ws; m.visits.push(v);
    x.wkNew = (x.wkNew || 0) + 1; toast('⚖ ' + nm + ' سجّل قياس الأسبوع: ' + w + ' كجم' + (ws ? ' • خصر ' + ws : '')); return 1;
  }
  if (p.t === 'wkimg' && okImg(p.img) && p.id && (p.kind === 'inb' || p.kind === 'lab')) {
    if ((x.wkimgs || []).some(function (q) { return q.id === p.id; })) return 0;
    x.wkimgs = (x.wkimgs || []).concat([{ id: String(p.id).slice(0, 24), kind: p.kind, ts: +p.ts || Date.now(), img: 'data:image/jpeg;base64,' + p.img }]).slice(-40); return 1;
  }
  var rng = function (v, lo, hi) { v = +v; return v >= lo && v <= hi ? Math.round(v * 10) / 10 : null; };
  if (p.t === 'hmeas') { var mo = { ts: +p.ts || Date.now() }, mk = ['waist', 'chest', 'hips', 'arm', 'thigh'], mn = 0; mk.forEach(function (k) { var v = rng(p[k], 15, 300); if (v != null) { mo[k] = v; mn++; } }); if (!mn) return 0; x.meas = (x.meas || []).concat([mo]).slice(-120); x.hfNew = (x.hfNew || 0) + 1; toast('📏 ' + nm + ' سجّل قياسات الجسم'); return 1; }
  if (p.t === 'hinb') { var io = { ts: +p.ts || Date.now() }, ik = [['w', 20, 400], ['fat', 2, 70], ['mus', 5, 150], ['water', 20, 80], ['visc', 1, 40], ['bmr', 600, 6000]], inn = 0; ik.forEach(function (k) { var v = rng(p[k[0]], k[1], k[2]); if (v != null) { io[k[0]] = v; inn++; } }); if (!inn) return 0; x.inb = (x.inb || []).concat([io]).slice(-120); x.hfNew = (x.hfNew || 0) + 1; toast('🧬 ' + nm + ' سجّل نتيجة InBody'); return 1; }
  if (p.t === 'hlab' && p.n && +p.v > -1e6 && +p.v < 1e6) { var id = String(p.id || '').slice(0, 24); if (id && (x.labs || []).some(function (q) { return q.id === id; })) return 0; x.labs = (x.labs || []).concat([{ id: id, ts: +p.ts || Date.now(), n: String(p.n).slice(0, 40), v: Math.round(+p.v * 100) / 100, u: String(p.u || '').slice(0, 14) }]).slice(-200); x.hfNew = (x.hfNew || 0) + 1; toast('🔬 ' + nm + ' سجّل فحص ' + String(p.n).slice(0, 30)); return 1; }
  if (p.t === 'wlog' && p.n && /^\d{4}-\d{2}-\d{2}$/.test(String(p.d || '')) && Array.isArray(p.sets)) { var wss = p.sets.slice(0, 10).map(function (q) { return { w: Math.max(0, Math.min(500, +q.w || 0)), r: Math.max(0, Math.min(1000, Math.round(+q.r || 0))) }; }).filter(function (q) { return q.r > 0; }); if (!wss.length) return 0; var wk0 = String(p.n).slice(0, 80); x.wlogs = x.wlogs || {}; x.wlogs[wk0] = (x.wlogs[wk0] || []).filter(function (o) { return o.d !== p.d; }).concat([{ d: p.d, ts: +p.ts || Date.now(), sets: wss }]).slice(-30); var wkeys = Object.keys(x.wlogs); if (wkeys.length > 60) delete x.wlogs[wkeys[0]]; x.wlNew = (x.wlNew || 0) + 1; return 1; }
  if (p.t === 'body' && okImg(p.img) && p.id) {
    if ((x.bodies || []).some(function (q) { return q.id === p.id; })) return 0;
    x.bodies = (x.bodies || []).concat([{ id: String(p.id).slice(0, 24), ts: +p.ts || Date.now(), pub: !!p.pub, img: 'data:image/jpeg;base64,' + p.img }]).slice(-30); x.bdNew = (x.bdNew || 0) + 1;
    toast('📸 ' + nm + ' أرسل صورة تقدم' + (p.pub ? ' (يوافق على النشر بلا وجه)' : '')); return 1;
  }
  return f.apply(this, arguments);
}; })(hxIn);
function ciProgress(c) {
  var x = c.hx || {}, ch = (x.checks || []).slice(-6), im = (x.wkimgs || []).slice(-6).reverse(), bd = x.bodies || [], h = '';
  var ps = (c.hx && c.hx.posts) || []; if (ps.length) h += '<section class="ucard"><h3>⏸ تأجيلات القياس</h3><div class="ciws">' + ps.slice(-4).reverse().map(function (q) { return '<span class="ciw">' + (q.k === 'b' ? '📸 الصورة الشهرية' : '⚖ القياس الأسبوعي') + ' <b>' + esc(q.why || '—') + '</b>' + (q.note ? ' <small>«' + esc(q.note) + '»</small>' : '') + ' <small>' + new Date(q.ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + ' ← ' + new Date(q.until).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + '</small></span>'; }).join('') + '</div></section>';
  if (ch.length) h += '<section class="ucard"><h3>⚖ قياسات «زنها» الأسبوعية</h3><div class="ciws">' + ch.map(function (q, i) { var dd = i ? q.w - ch[i - 1].w : 0; return '<span class="ciw">' + new Date(q.ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + ' <b>' + num(q.w) + '</b>' + (i ? ' ' + ciArrow(dd) : '') + (q.waist ? ' • خصر ' + num(q.waist) : '') + '</span>'; }).join('') + '</div>'
    + (im.length ? '<p class="small">📎 ' + im.length + ' صور مرفقة (InBody والتحاليل) في «الوسائط». <button class="link" data-a="tab" data-v="ph">افتح الوسائط</button></p>' : '') + '</section>';      /* 2.02 */
  /* 2.01: قياسات الجسم وInBody والفحوصات من «زنها» انتقلت إلى «الملف الطبي» (mfSections) */
  var wl = x.wlogs || {}, wn = Object.keys(wl); if (wn.length) { h += '<section class="ucard"><h3>🏋 أوزان التمرين من «حصتي»</h3><div class="ciws">' + wn.slice(-12).map(function (n) { var a = wl[n].slice().sort(function (p, q) { return p.ts - q.ts; }), l = a[a.length - 1], pv = a[a.length - 2], top = function (o) { return o.sets.reduce(function (m, s) { return !m || s.w > m.w || (s.w === m.w && s.r > m.r) ? s : m; }, null); }, tl = top(l), tp = pv && top(pv); return '<span class="ciw">' + esc(n) + ' <b>' + (tl.w ? num(tl.w) + '×' : '') + num(tl.r) + '</b>' + (tp && tp.w !== tl.w ? ' <small>' + (tl.w > tp.w ? '↑' : '↓') + num(Math.abs(tl.w - tp.w)) + ' كجم</small>' : '') + ' <small>' + new Date(l.ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + '</small></span>'; }).join('') + '</div></section>'; }
  if (bd.length) h += '<p class="small cimd">📸 صور «قبل وبعد» (' + bd.length + ') في «الوسائط». <button class="link" data-a="mdOpen" data-v="body">افتح</button></p>';      /* 2.02 */
  return h;
}
(function (f) { ciTab = function (c) { var h = f.apply(this, arguments); if (c.hx) { c.hx.wkNew = 0; } return h.replace("<section class=\"ucard\"><h3>⚖ الوزن</h3>", ciProgress(c) + "<section class=\"ucard\"><h3>⚖ الوزن</h3>"); }; })(ciTab);
(function (f) { wkItems = function () { var out = f.apply(this, arguments), hid = wkHidden(); S.clients.forEach(function (c) { var x = c.hx; if (!x) return; if (x.wkNew && !hid[c.code + ':wk']) out.push({ c: c, pri: 1, ic: '⚖', txt: 'قياس أسبوعي جديد من «زنها»', tab: 'ci', key: c.code + ':wk' }); if (x.bdNew && !hid[c.code + ':bd']) out.push({ c: c, pri: 2, ic: '📸', txt: 'صورة تقدم جديدة', tab: 'ph', key: c.code + ':bd' }); }); return out.sort(function (a, b) { return a.pri - b.pri; }); }; })(wkItems);
Object.assign(A, { ciZoom: function (v, el) { var o = document.createElement('div'); o.className = 'cizoom'; o.innerHTML = '<img alt="" src="' + el.getAttribute('src') + '">'; o.onclick = function () { o.remove(); }; document.body.appendChild(o); } });

// ---- 0.54: متابعة أسبوعية ثابتة (تُنشئ مواعيد 4 أسابيع)، ووقت الرد اليومي، وتأكيد العميل قبل الموعد بيوم — كلها تصل «زنها»
var AP_MODES = ['في العيادة', 'مكالمة', 'فيديو', 'شات'];
function apUp(c) { var now = Date.now(); return (c.appts || []).filter(function (a) { return !a.st && wkAt(a) >= now - 3600000; }).sort(function (a, b) { return wkAt(a) - wkAt(b); }).slice(0, 8); }
// 2.24 تذكير العميل بموعد المتابعة: إعداد عام (HX.st.apRem) ويُخصَّص أو يُقفل لعميل بعينه (c.apRem)؛ يصل مع المواعيد فيضبطه تطبيق «زنها» (المحطة تعرف الوقت فقط)
function apRemG() { var g = (HX.st && HX.st.apRem) || {}; return g.off ? 0 : { d: g.d == null ? 1 : +g.d, t: g.t || '20:00' }; }
function apRemOf(c) { var r = c && c.apRem; return r && r.m === 'off' ? 0 : r && r.m === 'cus' ? { d: +r.d || 0, t: r.t || '20:00' } : apRemG(); }
function apRemTxt(r) { if (!r) return 'بدون تذكير'; var m = /^(\d{1,2}):(\d{2})/.exec(r.t) || [0, 20, '00'], h = +m[1]; return (r.d === 2 ? 'قبلها بيومين' : r.d === 1 ? 'قبلها بيوم' : 'يوم الموعد') + ' الساعة ' + ((h % 12) || 12) + ':' + m[2] + (h < 12 ? ' ص' : ' م'); }
function apRemSel(id, r) { return '<select id="' + id + '_d"><option value="1"' + (r.d === 1 ? ' selected' : '') + '>قبلها بيوم</option><option value="2"' + (r.d === 2 ? ' selected' : '') + '>قبلها بيومين</option><option value="0"' + (r.d === 0 ? ' selected' : '') + '>يوم الموعد نفسه</option></select><input id="' + id + '_t" type="time" step="900" value="' + esc(r.t) + '" aria-label="ساعة التذكير">'; }
function hxApptSync(c, force) {
  if (!c || !c.hx || typeof hxSend !== 'function') return Promise.resolve();
  var list = apUp(c).map(function (a) { return { id: a.id, d: a.d, t: a.t, type: a.type || 'متابعة', mode: a.mode || '', conf: a.conf || '' }; }), reply = (HX.st && HX.st.replyAt) || '', rem = apRemOf(c), sig = JSON.stringify(list) + reply + JSON.stringify(rem);
  if (!force && c.hx.apSig === sig) return Promise.resolve(); c.hx.apSig = sig; persist(c);
  return hxSend(c, { t: 'appt', list: list, reply: reply, rem: rem }).catch(function () { c.hx.apSig = ''; });
}
function hxApptSyncAll(force) { S.clients.forEach(function (c) { if (c.hx && c.hx.planV) hxApptSync(c, force); }); }
['wkAdd', 'wkDel', 'wkSt'].forEach(function (k) { var f = A[k]; if (f) A[k] = function () { var r = f.apply(this, arguments); setTimeout(function () { hxApptSyncAll(); }, 50); return r; }; });
(function (f) { wkApptTab = function (c) {
  var w = c.weekly || {}, h = f.apply(this, arguments);
  var card = '<div class="ucard wkweekly"><h3>🔁 متابعة أسبوعية ثابتة</h3><p class="small">موعد إلزامي كل أسبوع تتفقان عليه؛ يُنشئ مواعيد الأسابيع الأربعة القادمة، ويصل العميل في «زنها» مع تذكير وتأكيد قبله بيوم.</p><div class="row"><div><label>اليوم</label><select id="ww_d">' + D.days.map(function (n, i) { return '<option value="' + i + '"' + (+w.dow === i ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div><div><label>الساعة</label><input id="ww_t" type="time" value="' + esc(w.t || '18:00') + '"></div><div><label>الطريقة</label><select id="ww_m">' + AP_MODES.map(function (m) { return '<option' + (w.mode === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></div></div><p><button data-a="wkWeekly">' + (c.weekly ? 'تحديث وإنشاء مواعيد 4 أسابيع' : 'حفظ وإنشاء مواعيد 4 أسابيع') + '</button>' + (c.weekly ? ' <span class="small">الحالي: كل ' + esc(D.days[w.dow]) + ' ' + esc(w.t) + ' • ' + esc(w.mode) + '</span>' : '') + '</p></div>';
  var r = c.apRem || {}, m = r.m || 'def', rr = m === 'cus' ? { d: +r.d || 0, t: r.t || '20:00' } : apRemG() || { d: 1, t: '20:00' };
  var rc = '<div class="ucard aprem"><h3>⏰ تذكير ' + esc(c.name || 'العميل') + ' بالموعد</h3><p class="small">يصله في «زنها» منبّه ذهبي بنغمة زنها مع «أكّد حضوري».' + (c.hx ? '' : ' (يعمل بعد ربطه بـ«زنها»)') + '</p><div class="row"><div><label for="apr_m">التذكير</label><select id="apr_m" data-aprc><option value="def"' + (m === 'def' ? ' selected' : '') + '>الافتراضي (' + esc(apRemTxt(apRemG())) + ')</option><option value="cus"' + (m === 'cus' ? ' selected' : '') + '>ميعاد مخصّص له</option><option value="off"' + (m === 'off' ? ' selected' : '') + '>بدون تذكير</option></select></div>' + (m === 'cus' ? '<div><label>الميعاد</label><span class="aprw" data-aprc>' + apRemSel('apr', rr) + '</span></div>' : '') + '</div></div>';
  return h.replace('<div class="wktab">', '<div class="wktab">' + card + rc);
}; })(wkApptTab);
// 2.25 ردّ العميل: هيحضر / يطلب تأجيل (سبب + ميعاد مقترح) / يعتذر — شارة على الموعد، وفي الجرس و«من يحتاج اهتمامك»، ونغمة زنها وإشعار المتصفح
function apWhyTxt(a) { return [a.confWhy, a.confNote].filter(Boolean).join(' — ') + (a.confPd || a.confPt ? ' • يقترح ' + [a.confPd ? wkDate(a.confPd) : '', a.confPt || ''].filter(Boolean).join(' ') : ''); }
(function (f) { wkRowHtml = function (c, a) { var h = f.apply(this, arguments); if (!a.conf) return h; var w = apWhyTxt(a), b = a.conf === 'ok' ? '<span class="apconf ok">✓ أكّد العميل حضوره</span>' : a.conf === 'no' ? '<span class="apconf no">✕ اعتذر' + (w ? ': ' + esc(w) : '') + '</span>' : '<span class="apconf chg">⏳ يطلب تأجيل' + (w ? ': ' + esc(w) : '') + '</span>'; return h.replace('</span><span class="wka">', b + '</span><span class="wka">'); }; })(wkRowHtml);
(function (f) { hxIn = function (c, p) {
  if (p.t === 'apc' && p.id) {
    var a = (c.appts || []).filter(function (q) { return q.id === p.id; })[0]; if (!a) return 0;
    var st = p.st === 'no' || p.st === 'chg' || p.st === 'ok' ? p.st : p.ok ? 'ok' : 'chg', ok = /^\d{4}-\d{2}-\d{2}$/;
    a.conf = st; a.confWhy = String(p.why || '').slice(0, 40); a.confNote = String(p.txt != null ? p.txt : p.note || '').slice(0, 200); a.confPd = ok.test(p.pd || '') ? p.pd : ''; a.confPt = /^\d{2}:\d{2}$/.test(p.pt || '') ? p.pt : ''; a.confAt = Date.now(); c.hx.apSig = '';
    var msg = (st === 'ok' ? '✓ ' + (c.name || '') + ' هيحضر موعد ' : st === 'no' ? '✕ ' + (c.name || '') + ' اعتذر عن موعد ' : '⏳ ' + (c.name || '') + ' يطلب تأجيل موعد ') + wkDate(a.d) + ' ' + a.t, w = apWhyTxt(a);
    toast(msg + (w ? ' — ' + w : '')); try { if (window.TDAPI) TDAPI.ring(); } catch (e) { }
    try { if (document.hidden && window.Notification && Notification.permission === 'granted') new Notification('زنها Pro — ردّ على موعد', { body: msg + (w ? '\n' + w : ''), tag: 'zn-apc-' + a.id, lang: 'ar', dir: 'rtl' }); } catch (e) { }
    return 1;
  }
  return f.apply(this, arguments);
}; })(hxIn);
(function (f) { wkItems = function () { var out = f.apply(this, arguments), hid = wkHidden(), t = Date.now(); S.clients.forEach(function (c) { apUp(c).forEach(function (a) { var w = apWhyTxt(a), k = c.code + ':' + a.conf + a.id;
  if (a.conf === 'chg' && !hid[k]) out.push({ c: c, pri: 0, ic: '⏳', txt: 'يطلب تأجيل موعد ' + wkDate(a.d) + ' ' + a.t + (w ? ': ' + w : ''), tab: 'appt', key: k });
  else if (a.conf === 'no' && !hid[k]) out.push({ c: c, pri: 0, ic: '✕', txt: 'اعتذر عن موعد ' + wkDate(a.d) + ' ' + a.t + (w ? ': ' + w : ''), tab: 'appt', key: k });
  else if (a.conf === 'ok' && a.confAt && t - a.confAt < 2 * 864e5 && !hid[k]) out.push({ c: c, pri: 2, ic: '✓', txt: 'أكّد حضور موعد ' + wkDate(a.d) + ' ' + a.t, tab: 'appt', key: k }); }); }); return out.sort(function (a, b) { return a.pri - b.pri; }); }; })(wkItems);
(function (f) { hxSetPage = function () { var h = f.apply(this, arguments); return h + '<div class="ucard"><h3>⏰ وقت الرد اليومي</h3><p class="small">يرى عملاؤك في «زنها»: «يرد أخصائيك على الرسائل يومياً الساعة …». يرسلون متى شاؤوا، وتردّ أنت مرة واحدة في وقتك.</p><label>أرد على الرسائل يومياً الساعة <input type="time" id="hx_reply" data-hxreply value="' + esc((HX.st && HX.st.replyAt) || '') + '"></label></div>'
  + (function () { var g = apRemG(); return '<div class="ucard aprem"><h3>📅 تذكير العملاء بمواعيد المتابعة</h3><p class="small">تلقائي لكل عملائك في «زنها»: منبّه ذهبي بنغمة زنها وزر «أكّد حضوري» — وإشعار على الجوال لو التطبيق مقفول. تقدر تغيّره أو تقفله لعميل معيّن من تبويب «المواعيد» في ملفه.</p><div class="row"><div><label for="aprg_on">الحالة</label><select id="aprg_on" data-aprg><option value="1"' + (g ? ' selected' : '') + '>مفعّل</option><option value="0"' + (g ? '' : ' selected') + '>مقفول لكل العملاء</option></select></div>' + (g ? '<div><label>الميعاد</label><span class="aprw" data-aprg>' + apRemSel('aprg', g) + '</span></div>' : '') + '</div></div>'; })(); }; })(hxSetPage);
Object.assign(A, {
  wkWeekly: function () {
    var c = cur(); if (!c) return; var dow = +$('#ww_d').value, t = $('#ww_t').value || '18:00', mode = $('#ww_m').value; c.weekly = { dow: dow, t: t, mode: mode }; c.appts = c.appts || [];
    var n = 0; for (var i = 1; n < 4 && i <= 35; i++) { var x = new Date(); x.setDate(x.getDate() + i); if (x.getDay() !== dow) continue; var d = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); n++;
      var ex = c.appts.filter(function (a) { return a.d === d && !a.st; })[0]; if (ex) { ex.t = t; ex.mode = mode; ex.type = 'متابعة أسبوعية'; continue; }
      c.appts.push({ id: 'w' + Date.now().toString(36) + i, d: d, t: t, type: 'متابعة أسبوعية', mode: mode, note: mode, at: Date.now() }); }
    persist(c).then(function () { return hxApptSync(c, true); }).then(function () { toast('🔁 مواعيد المتابعة الأسبوعية: كل ' + D.days[dow] + ' ' + t + (c.hx ? ' — وصلت «زنها»' : '')); main(); if (typeof wkRail === 'function') wkRail(); });
  }
});
document.addEventListener('change', function (e) {      // 2.24 حفظ ميعاد التذكير (عام أو للعميل) وإرساله مع المواعيد فوراً
  var t = e.target, w = t.closest && t.closest('[data-aprg],[data-aprc]'); if (!w) return; var val = function (id) { var x = $('#' + id); return x ? x.value : ''; };
  if (w.hasAttribute('data-aprg')) { if (!HX.st) { toast('فعّل «زنها» أولاً'); return; } var o = HX.st.apRem || {}, od = o.d == null ? 1 : +o.d; HX.st.apRem = val('aprg_on') === '0' ? { off: 1, d: od, t: o.t || '20:00' } : { d: $('#aprg_d') ? +val('aprg_d') : od, t: val('aprg_t') || o.t || '20:00' }; /* القفل يحفظ الميعاد فيرجع كما كان */ hxSave().then(function () { hxApptSyncAll(true); toast('📅 تذكير العملاء: ' + apRemTxt(apRemG())); main(); }); return; }
  var c = cur(); if (!c) return; var m = val('apr_m'); c.apRem = m === 'off' ? { m: 'off' } : m === 'cus' ? { m: 'cus', d: +(val('apr_d') || 1), t: val('apr_t') || (apRemG() || {}).t || '20:00' } : null; if (!c.apRem) delete c.apRem;
  if (m === 'cus' && !$('#apr_d')) c.apRem.d = (apRemG() || { d: 1 }).d;
  persist(c).then(function () { return hxApptSync(c, true); }).then(function () { toast('⏰ تذكير ' + (c.name || 'العميل') + ': ' + apRemTxt(apRemOf(c))); main(); });
});
document.addEventListener('change', function (e) { var t = e.target; if (!t.hasAttribute || !t.hasAttribute('data-hxreply') || !HX.st) return; HX.st.replyAt = t.value || ''; hxSave().then(function () { hxApptSyncAll(true); toast(t.value ? '⏰ يرى عملاؤك أنك ترد يومياً الساعة ' + t.value : 'أُلغي وقت الرد اليومي'); }); });

// ---- 0.55: النقاط والمكافآت (يحددها الأخصائي)، وكود الإحالة لكل عميل، تُحسب هنا من متابعة «زنها» وتصل العميل
function ptsCfg() { var p = (HX.st && HX.st.pts) || {}; return { on: !!p.on, per: p.per === 'm' ? 'm' : 'w', cap: +p.cap || 15, r: Object.assign({ day: 5, photo: 2, wk: 10, body: 5, att: 10 }, p.r || {}), rewards: Array.isArray(p.rewards) ? p.rewards : [{ p: 100, n: 'شهادة تقدير' }], refTxt: String(p.refTxt || ''), refDays: +p.refDays || 90 }; }
function ptsStart(per) { var x = new Date(); x.setHours(0, 0, 0, 0); if (per === 'm') x.setDate(1); else x.setDate(x.getDate() - x.getDay()); return x.getTime(); }
function dkOf(t) { var x = new Date(t); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
function ptsOf(c) {                                                  // نقاط الفترة الحالية لكل يوم بسقف يومي: السلوك فقط (تسجيل، صور، قياس، حضور)، لا مقدار النزول
  var P = ptsCfg(), x = c.hx || {}, t0 = ptsStart(P.per), day = {}, add = function (k, v, why) { if (!k || new Date(k + 'T12:00').getTime() < t0) return; var d = day[k] = day[k] || { v: 0, w: [] }; d.v += v; d.w.push(why); };
  Object.keys(x.logs || {}).forEach(function (k) { if (x.logs[k].sub) add(k, P.r.day, 'تسجيل اليوم'); });
  (x.photos || []).forEach(function (q) { add(q.d || dkOf(q.ts), P.r.photo, 'صورة وجبة'); });
  (x.checks || []).forEach(function (q) { add(dkOf(q.ts), P.r.wk, 'قياس الأسبوع'); });
  (x.bodies || []).forEach(function (q) { add(dkOf(q.ts), P.r.body, 'صورة التقدم'); });
  (c.att || []).forEach(function (k) { add(k, P.r.att, 'حضور المتابعة'); });
  var tot = 0; Object.keys(day).forEach(function (k) { tot += Math.min(P.cap, day[k].v); }); return tot;
}
function ptsSync(c) {
  var P = ptsCfg(); if (!c || !c.hx || !c.hx.planV || typeof hxSend !== 'function') return; if (!c.ref) { c.ref = (c.code || 'C').replace(/\W/g, '').slice(-3) + Math.random().toString(36).slice(2, 6).toUpperCase(); persist(c); }
  var tot = P.on ? ptsOf(c) : 0, pk = P.per + ptsStart(P.per), got = (c.hx.rw = c.hx.rw || {})[pk] = c.hx.rw[pk] || [], earned = [];
  if (P.on) P.rewards.forEach(function (rw, i) { if (rw && +rw.p > 0 && tot >= +rw.p && got.indexOf(i) < 0) { got.push(i); earned.push(rw); } });
  var refs = (c.refs || []).filter(function (q) { return q.at >= Date.now() - P.refDays * 864e5; }), msg = { t: 'pts', on: P.on, total: tot, per: P.per, r: P.r, cap: P.cap, rewards: P.rewards, ref: c.ref, refs: refs.map(function (q) { return String(q.name || '').split(/\s+/)[0]; }), refTxt: P.refTxt, refDays: P.refDays }, sig = JSON.stringify(msg);
  var go = function () { return c.hx.ptSig === sig ? Promise.resolve() : hxSend(c, msg).then(function () { c.hx.ptSig = sig; persist(c); }); };
  go().then(function () { return earned.reduce(function (p, rw) { return p.then(function () { return hxSend(c, { t: 'rwd', n: String(rw.n).slice(0, 60), p: +rw.p, per: P.per }); }).then(function () { toast('🏅 ' + (c.name || '') + ' حصل على «' + rw.n + '» (' + rw.p + ' نقطة)'); c.hx.rwLog = (c.hx.rwLog || []).concat([{ n: rw.n, p: rw.p, at: Date.now() }]).slice(-30); persist(c); }); }, Promise.resolve()); }).catch(function () { });
}
var PT_T = 0; function ptsSyncAll() { clearTimeout(PT_T); PT_T = setTimeout(function () { S.clients.forEach(function (c) { if (c.hx && c.hx.planV) ptsSync(c); }); }, 400); }
(function (f) { hxIn = function () { var r = f.apply(this, arguments); ptsSyncAll(); return r; }; })(hxIn);
(function (f) { A.ciIn = function () { var r = f.apply(this, arguments); ptsSyncAll(); return r; }; })(A.ciIn);
(function (f) { hxSetPage = function () {
  var h = f.apply(this, arguments), P = ptsCfg(), R = [['day', 'كل يوم يرسل فيه «تسجيل اليوم»'], ['photo', 'كل صورة وجبة'], ['wk', 'قياس الأسبوع'], ['body', 'صورة التقدم'], ['att', 'حضور المتابعة']];
  return h + '<div class="ucard ptset"><h3>🏅 النقاط والمكافآت</h3><p class="small">على السلوك فقط (التزام وتسجيل وحضور) — لا على مقدار النزول — وبسقف يومي حتى لا تُجمع بالتكرار. القيم والمكافآت تحددها أنت.</p>'
    + '<label class="chk"><input type="checkbox" data-pt="on"' + (P.on ? ' checked' : '') + '> تفعيل النقاط لعملاء «زنها»</label>'
    + '<div class="row"><div><label>الفترة</label><select data-pt="per"><option value="w"' + (P.per === 'w' ? ' selected' : '') + '>أسبوعية</option><option value="m"' + (P.per === 'm' ? ' selected' : '') + '>شهرية</option></select></div><div><label>السقف اليومي</label><input type="number" data-pt="cap" value="' + P.cap + '"></div>' + R.map(function (q) { return '<div><label>' + q[1] + '</label><input type="number" data-ptr="' + q[0] + '" value="' + P.r[q[0]] + '"></div>'; }).join('') + '</div>'
    + '<label>المكافآت (سطر لكل مكافأة: النقاط ثم الاسم، مثل «100 شهادة تقدير»)</label><textarea data-pt="rewards" rows="3">' + esc(P.rewards.map(function (q) { return q.p + ' ' + q.n; }).join('\n')) + '</textarea>'
    + '<div class="row"><div><label>مكافأة الدعوة (نص يراه العميل، اختياري)</label><input data-pt="refTxt" maxlength="160" value="' + esc(P.refTxt) + '" placeholder="مثال تحدده أنت"></div><div><label>صلاحية الدعوة (يوماً)</label><input type="number" data-pt="refDays" value="' + P.refDays + '"></div></div></div>';
}; })(hxSetPage);
document.addEventListener('change', function (e) {
  var t = e.target, k = t.getAttribute && (t.getAttribute('data-pt') || t.getAttribute('data-ptr')); if (!k || !HX.st) return; var P = HX.st.pts = HX.st.pts || {};
  if (t.hasAttribute('data-ptr')) { P.r = P.r || {}; P.r[k] = Math.max(0, Math.min(100, +t.value || 0)); }
  else if (k === 'on') P.on = t.checked; else if (k === 'per') P.per = t.value; else if (k === 'cap') P.cap = Math.max(1, Math.min(200, +t.value || 15)); else if (k === 'refDays') P.refDays = Math.max(7, Math.min(730, +t.value || 90)); else if (k === 'refTxt') P.refTxt = t.value.trim().slice(0, 160);
  else if (k === 'rewards') P.rewards = t.value.split('\n').map(function (l) { var m = /^\s*([\d٠-٩]+)\s+(.+)$/.exec(l); return m ? { p: +m[1].replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), n: m[2].trim().slice(0, 60) } : null; }).filter(Boolean).slice(0, 8);
  hxSave().then(function () { ptsSyncAll(); toast('حُفظت إعدادات النقاط'); });
});
// 0.60: حقل الجوال صار يحمل value مملوءاً مسبقاً، فيُدرج الحقل بعد أول </div> يلي hxi_p
(function (f) { hxInvForm = function () { var h = f.apply(this, arguments), i = h.indexOf('id="hxi_p"'), j = i < 0 ? -1 : h.indexOf('</div>', i); return j < 0 ? h : h.slice(0, j + 6) + '<div><label for="hxi_r">كود دعوة من عميل (اختياري)</label><input id="hxi_r" maxlength="12" dir="ltr" placeholder="مثال: 01AB2C"></div>' + h.slice(j + 6); }; })(hxInvForm);
(function (f) { hxInvite = function () { var r = (($('#hxi_r') || {}).value || '').trim().toUpperCase(); return f.apply(this, arguments).then(function (inv) { if (r && inv) { inv.ref = r.slice(0, 12); hxSave(); } return inv; }); }; })(hxInvite);
(function (f) { hxApprove = function (cid) {
  var q = HX.st.reqs[cid], inv = q && HX.st.inv[q.h], ref = inv && inv.ref, n0 = S.clients.length;
  return f.apply(this, arguments).then(function (r) {
    if (ref && S.clients.length > n0) { var nc = S.clients[S.clients.length - 1], src = S.clients.filter(function (x) { return x.ref === ref && x !== nc; })[0]; nc.refBy = ref; persist(nc); if (src) { src.refs = (src.refs || []).concat([{ code: nc.code, name: nc.name, at: Date.now() }]); persist(src).then(function () { ptsSync(src); }); toast('🤝 ' + (nc.name || '') + ' اشترك بدعوة من ' + (src.name || '')); } }
    return r;
  });
}; })(hxApprove);
function ciPts(c) {
  var P = ptsCfg(); if (!c.hx) return ''; var refs = c.refs || [];
  return '<section class="ucard"><h3>🏅 النقاط والدعوات</h3>' + (P.on ? '<p>نقاط ' + (P.per === 'm' ? 'الشهر' : 'الأسبوع') + ': <b>' + ptsOf(c) + '</b>' + ((c.hx.rwLog || []).length ? ' • مكافآت: ' + c.hx.rwLog.slice(-3).map(function (q) { return esc(q.n); }).join('، ') : '') + '</p>' : '<p class="small">النقاط غير مفعّلة (من إعدادات «زنها»).</p>')
    + '<p class="small">كود دعوته: <b dir="ltr">' + esc(c.ref || '—') + '</b>' + (c.refBy ? ' • دخل بدعوة: ' + esc(c.refBy) : '') + ' • اشترك من طرفه: ' + refs.length + (refs.length ? ' (' + esc(refs.map(function (q) { return q.name; }).join('، ')) + ')' : '') + '</p></section>';
}
(function (f) { ciTab = function (c) { return f.apply(this, arguments).replace("<section class=\"ucard\"><h3>📋 آخر خطة</h3>", ciPts(c) + "<section class=\"ucard\"><h3>📋 آخر خطة</h3>"); }; })(ciTab);

// ---- 0.56: المكملات والأعشاب — قائمة مرجعية «مسودة» بمراجعها؛ لا يُرشَّح منها للعميل إلا ما اعتمده الأخصائي (قرار سريري)، ويضيف ما يشاء
// المراجع: NIH ODS (صحائف الحقائق للمهنيين)، NCCIH (Herbs at a Glance)، ISSN (مواقف الجمعية الدولية للتغذية الرياضية)، FDA.
var SUPP_REF = { ods: 'NIH Office of Dietary Supplements — Fact Sheet for Health Professionals', nccih: 'NCCIH — Herbs at a Glance', issnP: 'Jäger R وآخرون، ISSN Position Stand: Protein and Exercise، JISSN 2017', issnC: 'Kreider RB وآخرون، ISSN Position Stand: Creatine، JISSN 2017', fda: 'FDA — Health claim: soluble fiber from psyllium (21 CFR 101.81)' };
var SUPP = [
  { id: 'vitd', k: 's', n: 'فيتامين د', use: 'نقص مثبت بالتحليل (25-OH فيتامين د)، أو قلة التعرض للشمس', dose: 'الاحتياج اليومي للبالغين 600 وحدة (800 فوق 70 سنة)؛ الحد الأعلى المسموح 4000 وحدة يومياً ما لم يحدد الطبيب علاج نقص', warn: 'الجرعات العالية لفترات طويلة ترفع الكالسيوم في الدم؛ علاج النقص الشديد بإشراف الطبيب', ref: 'ods' },
  { id: 'b12', k: 's', n: 'فيتامين ب12', use: 'نقص مثبت؛ النباتيون؛ كبار السن؛ استعمال الميتفورمين لفترة طويلة', dose: 'الاحتياج اليومي للبالغين 2.4 ميكروجرام؛ جرعة علاج النقص يحددها الطبيب', warn: 'النقص قد يخفي سبباً يحتاج تقييماً طبياً (مثل ضعف الامتصاص)', ref: 'ods' },
  { id: 'iron', k: 's', n: 'الحديد', use: 'نقص الحديد أو الأنيميا المثبتة بالتحليل (الفيريتين والهيموجلوبين)', dose: 'الاحتياج اليومي: 18 ملجم للنساء 19–50 سنة و8 ملجم للرجال؛ الحد الأعلى 45 ملجم حديد عنصري يومياً ما لم يحدد الطبيب', warn: 'لا يُؤخذ بلا تحليل؛ يُفصل عن الكالسيوم والشاي والقهوة؛ قد يسبب إمساكاً واضطراب معدة', ref: 'ods' },
  { id: 'folic', k: 's', n: 'حمض الفوليك', use: 'المرأة التي قد تحمل؛ نقص مثبت', dose: '400 ميكروجرام يومياً للمرأة في سن الإنجاب؛ الحد الأعلى من المكملات 1000 ميكروجرام', warn: 'يُراجع مع نقص ب12 (قد يخفي أعراضه)', ref: 'ods' },
  { id: 'calc', k: 's', n: 'الكالسيوم', use: 'ضعف الكالسيوم في الطعام (قلة الألبان)', dose: 'الاحتياج 1000 ملجم يومياً (19–50 سنة) و1200 للنساء فوق 50 من الطعام والمكمل معاً؛ لا أكثر من 500 ملجم في المرة', warn: 'يُفصل عن الحديد ودواء الغدة (الليفوثيروكسين)؛ الحد الأعلى 2500 ملجم يومياً (19–50 سنة)', ref: 'ods' },
  { id: 'omega3', k: 's', n: 'أوميجا 3 (EPA وDHA)', use: 'قلة تناول السمك الدهني؛ ارتفاع الدهون الثلاثية بتوجيه الطبيب', dose: 'لا احتياج رسمي؛ تعتبر FDA حتى 5 جم يومياً من المكملات آمنة', warn: 'الحذر مع أدوية السيولة (مثل الوارفارين)', ref: 'ods' },
  { id: 'mag', k: 's', n: 'المغنيسيوم', use: 'قلة تناول الخضار الورقية والمكسرات والحبوب الكاملة؛ نقص مثبت', dose: 'الاحتياج: 310–320 ملجم للنساء و400–420 للرجال من الطعام؛ الحد الأعلى من المكملات 350 ملجم يومياً', warn: 'قد يسبب إسهالاً؛ الحذر في أمراض الكلى', ref: 'ods' },
  { id: 'whey', k: 's', n: 'بروتين مصل اللبن (واي)', use: 'صعوبة الوصول لهدف البروتين من الطعام، خاصة للرياضيين', dose: 'حسب الفرق عن هدف البروتين اليومي (للمتمرنين عادة 1.4–2.0 جم/كجم من الطعام والمكمل معاً)', warn: 'الحذر في أمراض الكلى وحساسية الحليب؛ ليس بديلاً عن الوجبات', ref: 'issnP' },
  { id: 'creat', k: 's', n: 'الكرياتين مونوهيدرات', use: 'تمارين المقاومة والقوة', dose: '3–5 جم يومياً للمداومة', warn: 'الحذر في أمراض الكلى أو مع أدوية تؤثر عليها؛ قد يزيد الوزن قليلاً بسبب الماء', ref: 'issnC' },
  { id: 'psyl', k: 's', n: 'قشر السيليوم (ألياف)', use: 'الإمساك؛ المساعدة في خفض الكوليسترول الضار ضمن نظام صحي', dose: 'الألياف الذائبة من السيليوم 7 جم يومياً على جرعات مع ماء كافٍ', warn: 'يُشرب مع كوب ماء كامل على الأقل؛ يُفصل عن الأدوية بساعتين', ref: 'fda' },
  { id: 'cinn', k: 'h', n: 'القرفة', use: 'تُذكر لسكر الدم، والأدلة غير متسقة', dose: 'كتوابل في الطعام', warn: 'قرفة «كاسيا» فيها كومارين قد يضر الكبد بكميات كبيرة؛ لا تُستعمل بديلاً عن دواء السكري', ref: 'nccih' },
  { id: 'ginger', k: 'h', n: 'الزنجبيل', use: 'قد يخفف الغثيان', dose: 'كمشروب أو في الطعام', warn: 'قد يسبب حرقة أو انزعاجاً في المعدة', ref: 'nccih' },
  { id: 'fenu', k: 'h', n: 'الحلبة', use: 'تُذكر لسكر الدم وإدرار الحليب، والأدلة محدودة', dose: 'كمشروب أو في الطعام', warn: 'قد لا تكون آمنة أثناء الحمل؛ قد تخفض سكر الدم مع أدوية السكري', ref: 'nccih' },
  { id: 'gtea', k: 'h', n: 'الشاي الأخضر', use: 'مشروب؛ تأثير مستخلصاته على الوزن ضعيف', dose: 'كمشروب', warn: 'مستخلصات الشاي الأخضر المركزة رُبطت بإصابات في الكبد؛ فيه كافيين', ref: 'nccih' },
  { id: 'pepm', k: 'h', n: 'النعناع (زيت النعناع)', use: 'كبسولات زيت النعناع المغلفة قد تخفف أعراض القولون العصبي', dose: 'حسب المستحضر', warn: 'قد يسبب حرقة في المعدة', ref: 'nccih' },
  { id: 'turm', k: 'h', n: 'الكركم', use: 'الأدلة على فوائده الصحية محدودة', dose: 'كتوابل في الطعام', warn: 'سُجّلت إصابات في الكبد مع مكملات الكركم', ref: 'nccih' },
  { id: 'cham', k: 'h', n: 'البابونج', use: 'يُستعمل للنوم والهدوء، والأدلة محدودة', dose: 'كمشروب', warn: 'حساسية عند من يتحسس من نباتات عائلة الأقحوان؛ قد يتداخل مع بعض الأدوية (مثل الوارفارين)', ref: 'nccih' },
  { id: 'lic', k: 'h', n: 'العرقسوس', use: 'مشروب شائع في رمضان', dose: 'باعتدال', warn: 'الكميات الكبيرة ترفع ضغط الدم وتخفض البوتاسيوم؛ يُتجنب مع ارتفاع الضغط وأمراض القلب والكلى', ref: 'nccih' }
];
function suppAll() { var st = S.settings.supps = S.settings.supps || { ok: {}, own: [] }; return SUPP.map(function (x) { return Object.assign({}, x, { ok: !!st.ok[x.id] }); }).concat((st.own || []).map(function (x) { return Object.assign({ k: 's', ok: true, own: true }, x); })); }
function suppSetPage() {
  var L = suppAll(), row = function (x) { return '<tr><td><b>' + esc(x.n) + '</b>' + (x.own ? ' <span class="dxb">مضاف</span>' : x.ok ? ' <span class="dxb">✓ معتمد</span>' : ' <span class="dxb draft">مسودة</span>') + '</td><td class="small">' + esc(x.use || '') + '</td><td class="small">' + esc(x.dose || '') + '</td><td class="small">⚠ ' + esc(x.warn || '') + '</td><td class="small">' + esc(SUPP_REF[x.ref] || x.ref || '') + '</td><td>' + (x.own ? '<button class="r sm" data-a="suppDel" data-v="' + esc(x.id) + '">حذف</button>' : '<button class="sm ' + (x.ok ? 'sec' : '') + '" data-a="suppOk" data-v="' + x.id + '">' + (x.ok ? 'إلغاء الاعتماد' : 'اعتماد') + '</button>') + '</td></tr>'; };
  var tb = function (k, t) { return '<h3>' + t + '</h3><div class="tw"><table class="st supt"><tr><th class="th-o">الاسم</th><th class="th-n">متى يُنظر فيه</th><th class="th-n">الجرعة المرجعية</th><th class="th-n">تنبيهات</th><th class="th-n">المرجع</th><th class="th-o"></th></tr>' + L.filter(function (x) { return x.k === k; }).map(row).join('') + '</table></div>'; };
  return '<div class="ucard"><h3>💊 المكملات والأعشاب</h3><div class="warn">مسودة من مراجع موثوقة (المرجع بجانب كل صنف). <b>لا يُرشَّح صنف للعميل قبل أن تعتمده أنت.</b> الأرقام مرجعية للبالغين الأصحاء، والجرعات العلاجية يحددها الطبيب.</div>'
    + tb('s', 'المكملات') + tb('h', 'الأعشاب')
    + '<h3>إضافة صنف</h3><div class="row"><div><label>الاسم</label><input id="sp_n" maxlength="60"></div><div><label>النوع</label><select id="sp_k"><option value="s">مكمل</option><option value="h">عشب</option></select></div><div><label>الجرعة</label><input id="sp_d" maxlength="120"></div><div><label>تنبيهات</label><input id="sp_w" maxlength="160"></div></div><p><button data-a="suppAdd">+ إضافة</button></p></div>';
}
function ciSupp(c) {
  var L = suppAll().filter(function (x) { return x.ok; }), cur0 = c.supps || [];
  return '<section class="ucard cisupp" id="cisupp"><h3>🌿 المكملات والأعشاب اللي بترشّحها</h3><p class="small dim">ترشيحك للعميل بالجرعة والمدة، وبتوصله في «خطتي» في «زنها». (اللي بياخده فعلاً في «💊 الأدوية والمكملات» فوق.)</p>' + (cur0.length ? '<ul>' + cur0.map(function (x, i) { return '<li><b>' + esc(x.n) + '</b>' + (x.dose ? ' — ' + esc(x.dose) : '') + (x.note ? ' <span class="small">(' + esc(x.note) + ')</span>' : '') + ' <button class="r sm" data-a="suppRm" data-v="' + i + '">×</button></li>'; }).join('') + '</ul>' : '<p class="small">لا ترشيحات.</p>')
    + (L.length ? '<div class="row"><div><label>من القائمة المعتمدة</label><select id="cs_s">' + L.map(function (x) { return '<option value="' + esc(x.id) + '">' + (x.k === 'h' ? '🌿 ' : '💊 ') + esc(x.n) + '</option>'; }).join('') + '</select></div><div><label>الجرعة والمدة</label><input id="cs_d" maxlength="120" placeholder="مثال: 1000 وحدة يومياً لمدة 3 أشهر"></div><div><label>ملاحظة</label><input id="cs_n" maxlength="120"></div></div><p><button class="sec" data-a="suppPick">+ ترشيح</button>' + (c.hx && cur0.length ? ' <button data-a="suppSend">📲 أرسل إلى «زنها»</button>' : '') + '</p>' : '<p class="small">اعتمد أصنافاً أولاً، أو ضيف أصنافك: <button class="link" data-a="setGo" data-v="supp">الإعدادات ← المكملات والأعشاب</button></p>') + '</section>';
}
// 2.74 (طلب المالك: «مكان واضح للمكملات والأعشاب»): كانت مدفونة في «الحضور»؛ اتنقلت للملف الطبي جنب «💊 الأدوية والمكملات» (اللي بياخدها العميل)
//    (العرض نفسه في med186.js بعد قسم الأدوية مباشرة)
Object.assign(A, {
  suppOk: function (v) { var st = S.settings.supps = S.settings.supps || { ok: {}, own: [] }; if (st.ok[v]) delete st.ok[v]; else st.ok[v] = Date.now(); saveSettings(); main(); },
  suppAdd: function () { var n = ($('#sp_n').value || '').trim(); if (!n) return toast('اكتب الاسم'); var st = S.settings.supps = S.settings.supps || { ok: {}, own: [] }; st.own = (st.own || []).concat([{ id: 'own' + Date.now().toString(36), n: n.slice(0, 60), k: $('#sp_k').value === 'h' ? 'h' : 's', dose: ($('#sp_d').value || '').trim().slice(0, 120), warn: ($('#sp_w').value || '').trim().slice(0, 160), ref: 'إضافة الأخصائي' }]); saveSettings(); main(); toast('أُضيف ' + n); },
  suppDel: function (v) { var st = S.settings.supps; st.own = (st.own || []).filter(function (x) { return x.id !== v; }); saveSettings(); main(); },
  suppPick: function () { var c = cur(), x = suppAll().filter(function (q) { return q.id === $('#cs_s').value && q.ok; })[0]; if (!c || !x) return; c.supps = (c.supps || []).concat([{ id: x.id, n: x.n, k: x.k, dose: ($('#cs_d').value || '').trim().slice(0, 120) || x.dose || '', note: ($('#cs_n').value || '').trim().slice(0, 120), warn: x.warn || '', at: Date.now() }]); persist(c).then(main); },
  suppRm: function (v) { var c = cur(); if (!c) return; c.supps.splice(+v, 1); persist(c).then(main); },
  suppSend: function () { var c = cur(); if (!c || !c.hx) return; hxSend(c, { t: 'supp', list: (c.supps || []).map(function (x) { return { n: x.n, k: x.k, dose: x.dose, note: x.note, warn: x.warn }; }) }).then(function () { toast('📲 وصلت المكملات المرشّحة إلى «زنها»'); }).catch(hxErr); }
});
// ---- 1.99 (طلب المالك): «زيارة اليوم» واحدة في «الحضور» تجمع ما كان في مكانين («سجّل الحضور» هنا و«زيارة جديدة» في «الملف الطبي»)
// مع الملاحظة المنظمة (ADIME)، و«الزيارات»: كل زيارة بتاريخها وزر «تفاصيل» يعرض قياساتها وملاحظاتها. البيانات نفسها (c.med.visits و c.med.adime و c.att).
function ciVisitBox(c, ap, seen) {
  var st = seen ? '<p class="ok">سُجّل حضور اليوم ✓ — يمكنك إضافة زيارة أخرى بتاريخ آخر.</p>' : '<p class="small">' + (ap ? 'موعد اليوم ' + esc(ap.t || '') + ' — ' + esc(ap.type || 'متابعة') : 'لا موعد مسجّل اليوم') + '</p>';
  var ad = typeof AD169 !== 'undefined' ? '<details class="fold ad169f"' + (S.ad169 ? ' open' : '') + ' data-fold="ad169"><summary>📝 ملاحظة منظمة (ADIME) — اختياري</summary><div class="row"><div><label for="ad_nx">موعد المتابعة</label><input type="date" id="ad_nx"></div></div>'
    + AD169.map(function (f) { return '<label for="ad_' + f[0] + '">' + f[1] + '</label><textarea id="ad_' + f[0] + '" rows="2" placeholder="' + esc(f[2]) + '"></textarea>'; }).join('') + '</details>' : '';
  return '<section class="ucard ciact civisit"><h3>✅ زيارة اليوم</h3>' + st
    + '<div class="row"><div><label for="mv_d">التاريخ</label><input type="date" id="mv_d" value="' + ciDay(0) + '"></div>' + MQ.map(function (q) { return '<div><label for="mv_' + q[0] + '">' + q[1] + ' (' + q[2] + ')</label><input id="mv_' + q[0] + '" inputmode="decimal" autocomplete="off"' + (q[0] === 'w' && c.weight ? ' placeholder="' + esc(c.weight) + '"' : '') + '></div>'; }).join('') + '</div>'
    + '<label for="mv_note">ملاحظات الزيارة</label><textarea id="mv_note" rows="2" placeholder="ما لاحظته واتفقتما عليه"></textarea>' + ad
    + '<p class="two"><label class="chk"><input type="checkbox" id="mv_upd" checked> تحديث وزن العميل في بياناته (لإعادة حساب السعرات)</label><button data-a="ciVisit">✅ سجّل الزيارة</button></p></section>';
}
function ciVisits(c) {
  var m = medOf(c), by = {}, add = function (d) { return by[d] = by[d] || { d: d, v: [], n: [] }; };
  (m.visits || []).forEach(function (v) { if (!v.mf) add(v.d).v.push(v); });      /* 2.01: إضافات «الملف الطبي» ليست زيارات */ ((m.adime) || []).forEach(function (n) { add(n.d).n.push(n); });
  var L = Object.keys(by).sort().reverse().map(function (k) { return by[k]; });
  var one = function (g) {
    var v = g.v[g.v.length - 1] || {}, key = MQ.filter(function (q) { return g.v.some(function (x) { return x[q[0]] != null; }); }).slice(0, 3).map(function (q) { return q[1] + ' ' + num(v[q[0]] != null ? v[q[0]] : g.v.filter(function (x) { return x[q[0]] != null; })[0][q[0]]) + ' ' + q[2]; });
    var body = g.v.map(function (x) { var cells = MQ.filter(function (q) { return x[q[0]] != null; }).map(function (q) { return '<div><small>' + q[1] + '</small><b>' + num(x[q[0]]) + ' ' + q[2] + '</b></div>'; }).join('');
        return '<div class="civm">' + (cells ? '<div class="t medsum">' + cells + '</div>' : '') + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + '<button class="r sm" data-a="medVisitDel" data-v="' + esc(x.id) + '">حذف القياسات</button></div>'; }).join('')
      + g.n.map(function (n) { return '<article class="ad169n"><header><b>📝 ملاحظة منظمة</b>' + (n.nx ? '<small>المتابعة: ' + esc(n.nx) + '</small>' : '') + '<button class="r sm" data-a="adDel" data-v="' + esc(n.id) + '" aria-label="حذف ملاحظة ' + esc(n.d) + '">×</button></header><dl>' + AD169.map(function (f) { return n[f[0]] ? '<dt>' + f[1] + '</dt><dd>' + esc(n[f[0]]) + '</dd>' : ''; }).join('') + '</dl></article>'; }).join('');
    return '<details class="civ" data-d="' + esc(g.d) + '"><summary><b>' + esc(g.d) + '</b><span class="small">' + esc(key.join(' • ') || (g.n.length ? 'ملاحظة منظمة' : '')) + (g.v.some(function (x) { return x.note; }) || g.n.length ? ' • 📝' : '') + '</span><span class="link civt">تفاصيل</span></summary><div class="civb">' + body + '</div></details>';
  };
  return '<section class="ucard civs"><h3>📋 الزيارات (' + L.length + ')</h3>' + (L.length ? L.map(one).join('') : '<p class="small">لا زيارات بعد. سجّل أول زيارة من «زيارة اليوم»؛ وأوزان «زنها» تُضاف لمنحنى الوزن تلقائياً.</p>') + '</section>';
}
A.ciVisit = function () {
  var c = cur(); if (!c) return; var m = medOf(c), d = ($('#mv_d') || {}).value || ciDay(0), v = { id: 'v' + Date.now().toString(36), d: d, note: (($('#mv_note') || {}).value || '').trim().slice(0, 2000) }, meas = false;
  MQ.forEach(function (q) { var x = medNum(($('#mv_' + q[0]) || {}).value); if (x != null) { v[q[0]] = x; meas = true; } });
  if (v.w != null && (v.w < 20 || v.w > 400)) { toast('الوزن غير منطقي'); return; }
  var n = { id: 'n' + Date.now().toString(36), d: d, nx: ($('#ad_nx') || {}).value || '' }, adAny = false;
  if (typeof AD169 !== 'undefined') AD169.forEach(function (f) { var t = (($('#ad_' + f[0]) || {}).value || '').trim().slice(0, 2000); if (t) { n[f[0]] = t; adAny = true; } });
  var today = d === ciDay(0); if (!meas && !v.note && !adAny && !today) { toast('اكتب قياساً أو ملاحظة لهذه الزيارة'); return; }
  if (today) { c.att = (c.att || []).concat([d]).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(-200); (c.appts || []).forEach(function (a) { if (a.d === d && !a.st) a.st = 'done'; }); }
  if (meas || v.note) { if (!v.note) delete v.note; m.visits.push(v); if (($('#mv_upd') || {}).checked && v.w != null && d >= m.visits.map(function (x) { return x.d; }).sort().pop()) c.weight = v.w; if (v.bf != null && c.kind === 'athlete' && ($('#mv_upd') || {}).checked) c.bf = v.bf; }
  if (adAny) { m.adime = m.adime || []; m.adime.push(n); S.ad169 = false; }
  persist(c).then(function () { toast('✓ سُجّلت زيارة ' + (c.name || '') + (today ? ' وحضور اليوم' : '')); main(); if (typeof wkRail === 'function') wkRail(); });
};
// ---------- 2.77 (طلب المالك، بند Pro10): كود الدعوة في تسجيل العميل يدوياً + ربط تلقائي بصاحب الكود + عدد الدعوات لكل عميل + المكافأة اللي الأخصائي يحددها
// (الكود والدعوات كانوا من 0.56 للعملاء المربوطين بـ«زنها» عن طريق دعوة «زنها» بس، والعدد في «الحضور» بس)
function refOf(c) { if (!c.ref) { c.ref = (c.code || 'C').replace(/\W/g, '').slice(-3) + Math.random().toString(36).slice(2, 6).toUpperCase(); persist(c); } return c.ref; }
function refSrc(code, self) { code = String(code || '').trim().toUpperCase(); return code ? S.clients.filter(function (x) { return x !== self && String(x.ref || '').toUpperCase() === code; })[0] || null : null; }
function refCard(c) {
  var P = ptsCfg(), refs = c.refs || [], src = c.refBy ? refSrc(c.refBy, c) : null;
  return '<div class="ucard refcard"><h3>🤝 الدعوات</h3><div class="row">'
    + '<div><label for="cf_ref">دخل بكود دعوة من عميل (اختياري)</label><input id="cf_ref" maxlength="12" dir="ltr" autocomplete="off" placeholder="مثال: 001K7QZ" value="' + esc(c.refBy || '') + '"></div>'
    + '<div><span class="small">كود دعوته هو</span><p><b class="refc" dir="ltr">' + esc(refOf(c)) + '</b> <button class="sec sm" data-a="refCopy">نسخ</button></p></div></div>'
    + (c.refBy ? '<p class="small">' + (src ? '✓ مربوط بـ<button class="link" data-a="pick" data-v="' + esc(src.code) + '">' + esc(src.name || src.code) + '</button>' : '⚠ الكود ده مش لأي عميل عندك') + '</p>' : '')
    + '<p><b>دعا ' + num(refs.length) + (refs.length === 1 ? ' عميل' : ' عملاء') + '</b>' + (P.refTxt ? ' • المكافأة: ' + esc(P.refTxt) : ' • <button class="link" data-a="setGo" data-v="hx">حدد مكافأة الدعوة</button>') + '</p>'
    + (refs.length ? '<ul class="reflist">' + refs.map(function (q, i) { return '<li><button class="link" data-a="pick" data-v="' + esc(q.code) + '">' + esc(q.name || q.code) + '</button> <small class="dim">' + esc(new Date(q.at).toLocaleDateString('ar')) + '</small> <label class="chk"><input type="checkbox" data-refpaid="' + i + '"' + (q.paid ? ' checked' : '') + '> اتسلّمت المكافأة</label></li>'; }).join('') + '</ul>' : '')
    + '</div>';
}
function refLink(c, code) {
  code = String(code || '').trim().toUpperCase().slice(0, 12); var old = c.refBy, o = old ? refSrc(old, c) : null;
  if (o && old !== code) { o.refs = (o.refs || []).filter(function (q) { return q.code !== c.code; }); persist(o); }
  if (!code) { delete c.refBy; persist(c); return null; }
  c.refBy = code; var src = refSrc(code, c); if (src && !(src.refs || []).some(function (q) { return q.code === c.code; })) { src.refs = (src.refs || []).concat([{ code: c.code, name: c.name, at: Date.now() }]); persist(src); if (typeof ptsSync === 'function') ptsSync(src); }
  persist(c); return src;
}
(function (f) { clientTab = function (c) { var h = f.apply(this, arguments); return c ? h + refCard(c) : h; }; })(clientTab);
document.addEventListener('change', function (e) {
  var t = e.target, c = cur(); if (!c || !t) return;
  if (t.id === 'cf_ref') { var src = refLink(c, t.value); toast(!t.value.trim() ? 'اتشال كود الدعوة' : src ? '🤝 اتربط بـ«' + (src.name || src.code) + '» (دعا ' + (src.refs || []).length + ')' : '⚠ الكود اتحفظ بس مش لأي عميل عندك'); main(); }
  else if (t.hasAttribute && t.hasAttribute('data-refpaid')) { var q = (c.refs || [])[+t.getAttribute('data-refpaid')]; if (q) { q.paid = t.checked ? Date.now() : 0; persist(c); } }
});
A.refCopy = function () { var c = cur(); if (!c) return; var t = refOf(c); try { navigator.clipboard.writeText(t).then(function () { toast('اتنسخ ' + t); }, function () { toast(t); }); } catch (e) { toast(t); } };
window.REFX = { link: refLink, src: refSrc, of: refOf };
// ---------- 2.77 (طلب المالك، بند زنها6): لينك صفحة تحميل «زنها» على موقع «زنها Pro» (/zenha/) — يتنسخ من نموذج دعوة «زنها»
function zdlUrl() { var o = ''; try { o = /^https:/.test(location.origin) ? location.origin : ''; } catch (e) { } return (o || 'https://login.zenhapro.com') + '/zenha/'; }
(function (f) { hxInvForm = function () { var h = f.apply(this, arguments); return h + '<p class="small zdl">📲 لينك تحميل «زنها» للعميل: <b dir="ltr">' + esc(zdlUrl()) + '</b> <button class="sec sm" data-a="zdlCopy">نسخ</button></p>'; }; })(hxInvForm);
A.zdlCopy = function () { var u = zdlUrl(); try { navigator.clipboard.writeText(u).then(function () { toast('اتنسخ لينك تحميل «زنها»'); }, function () { toast(u); }); } catch (e) { toast(u); } };
