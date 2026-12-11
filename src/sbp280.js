// 2.80 «اشتراكي» — الخطط والأسعار للأخصائي؛ 2.81 الاشتراك بالدفع اليدوي (اختيار الوسيلة ← بيانات التحويل ← رفع الإيصال ← مراجعة الإدارة)
// الكتالوج من /api/billing/catalog على hessanu (المنشور بس). لو الأسعار مخفية أو مفيش اتصال: التبويب مش بيظهر خالص.
var SBP = { cat: null, ld: 0, cur: '', dur: 0, mine: null, co: null };      // 2.81: mine = باقتي ومدفوعاتي، co = الدفع اللي شغال
var SBP_CN = { EGP: 'ج.م', SAR: 'ر.س', USD: '$' }, SBP_LIM = [['clients', 'عميل نشط'], ['ai', 'طلب ذكي في الشهر'], ['coffeeHours', 'ساعة «نيوترشن كوفي»'], ['seats', 'أخصائي']];
function sbpOn() { return !!(SBP.cat && !SBP.cat.hidden && SBP.cat.plans && SBP.cat.plans.length); }
function sbpN(v) { return Number(v || 0).toLocaleString('en-US'); }
function sbpDurT(m) { return m === 1 ? 'شهر' : m === 12 ? 'سنة' : m + ' شهور'; }
function sbpLoad(cur) {
  if (location.protocol === 'file:' || !window.fetch || SBP.ld === 1) return Promise.resolve(SBP.cat);
  SBP.ld = 1;
  return fetch('/api/billing/catalog' + (cur ? '?cur=' + encodeURIComponent(cur) : ''), { cache: 'no-store', credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : { hidden: true }; })
    .catch(function () { return { hidden: true }; })
    .then(function (j) {
      var had = sbpOn(); SBP.ld = 2; SBP.cat = j && j.ok && !j.hidden ? j : null;
      if (SBP.cat) { SBP.cur = j.cur; var d = j.durations || []; if (d.indexOf(SBP.dur) < 0) SBP.dur = d.indexOf(12) >= 0 ? 12 : d[0]; }
      if (SBP.cat) sbpMine();
      if (S.view === 'settings' && (had || sbpOn())) { if (!sbpOn() && S.setTab === 'mysub') S.setTab = 'portions'; main(); }
      return SBP.cat;
    });
}
function sbpPrice(p, m) { var v = p.price ? p.price[m] : null; return v == null ? null : +v; }
function sbpPage() {
  var C = SBP.cat; if (!C) return '<div class="sbp"><p class="small">الخطط مش متاحة دلوقتي.</p></div>';
  var cn = SBP_CN[C.cur] || C.cur, m = SBP.dur, durs = C.durations || [12, 6, 3, 1];
  var curs = (C.curs || []).map(function (c) { var on = c === C.cur; return '<button type="button" class="sec sbpch' + (on ? ' on' : '') + '" data-a="sbpCur" data-v="' + c + '" aria-pressed="' + on + '" aria-label="العملة ' + esc(SBP_CN[c] || c) + '">' + esc(SBP_CN[c] || c) + '</button>'; }).join('');
  var base = C.plans.filter(function (p) { return sbpPrice(p, 1) != null; })[0];
  var dch = durs.slice().sort(function (a, b) { return a - b; }).map(function (d) {
    var on = d === m, sv = 0; if (base && d > 1 && sbpPrice(base, d) != null) sv = Math.round((1 - sbpPrice(base, d) / (sbpPrice(base, 1) * d)) * 100);
    return '<button type="button" class="sec sbpch' + (on ? ' on' : '') + '" data-a="sbpDur" data-v="' + d + '" aria-pressed="' + on + '" aria-label="مدة ' + sbpDurT(d) + '">' + sbpDurT(d) + (sv > 0 ? ' <small>وفّر ' + sv + '٪</small>' : '') + '</button>';
  }).join('');
  var cards = C.plans.map(function (p) {
    var pr = sbpPrice(p, m), mo = pr != null && m > 1 ? Math.round(pr / m) : null, free = p.buy !== false && (!p.price || !Object.keys(p.price).length), ask = p.buy === false && (!p.price || !Object.keys(p.price).length);
    var price = free ? '<div class="sbpp"><b>مجاني</b></div>' : ask ? '<div class="sbpp"><b>بالتواصل</b></div>' : pr == null ? '<div class="sbpp"><span class="small">مش متاحة لمدة ' + sbpDurT(m) + '</span></div>'
      : '<div class="sbpp"><b>' + sbpN(pr) + '</b> <span>' + esc(cn) + ' / ' + sbpDurT(m) + '</span>' + (mo != null ? '<small>≈ ' + sbpN(mo) + ' ' + esc(cn) + ' في الشهر</small>' : '') + '</div>';
    var L = p.limits || {}, lim = SBP_LIM.filter(function (x) { return x[0] !== 'coffeeHours' || L.coffeeHours !== 0; }).map(function (x) { var v = L[x[0]]; return '<li>' + (v == null ? 'بلا حد' : sbpN(v)) + ' ' + x[1] + '</li>'; }).join('');
    var pts = (p.points || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var act = p.buy === false
      ? (C.contactWa ? '<a class="btn sec sbpbt" href="https://wa.me/' + esc(String(C.contactWa).replace(/\D/g, '')) + '" target="_blank" rel="noopener" aria-label="كلّمنا عن باقة ' + esc(p.name) + '">كلّمنا</a>' : '<button type="button" class="sec sbpbt" disabled aria-label="باقة ' + esc(p.name) + ': كلّمنا قريباً">كلّمنا (قريباً)</button>')
      : free ? '' : pr == null ? '' : !(C.methods || []).length ? '<button type="button" class="sbpbt" disabled aria-label="اشترك في ' + esc(p.name) + ': الدفع بيتفتح قريباً">الدفع بيتفتح قريباً</button>'
      : '<button type="button" class="sbpbt" data-a="sbpBuy" data-v="' + esc(p.id) + '" aria-label="اشترك في ' + esc(p.name) + ' لمدة ' + sbpDurT(m) + '">اشترك · ' + sbpDurT(m) + '</button>';
    return '<article class="sbpc' + (p.highlight ? ' hi' : '') + '" data-plan="' + esc(p.id) + '"><header><h4>' + esc(p.name) + '</h4>' + (p.badge ? '<span class="sbpbg">' + esc(p.badge) + '</span>' : '') + '</header>'
      + (p.tagline ? '<p class="small">' + esc(p.tagline) + '</p>' : '') + price + '<ul class="sbpl">' + lim + '</ul>' + (pts ? '<ul class="sbpx">' + pts + '</ul>' : '') + (p.support ? '<p class="small">الدعم: ' + esc(p.support) + '</p>' : '') + act + '</article>';
  }).join('');
  var ad = (C.addons || []).map(function (a) { return '<li><span>' + esc(a.name) + '</span><b>' + sbpN(a.price) + ' ' + esc(cn) + (a.kind === 'monthly' ? ' / شهر' : '') + '</b></li>'; }).join('');
  var me = (C.methods || []).map(function (x) { return '<li><b>' + esc(x.label) + '</b>' + (x.eta ? ' <span class="small">· ' + esc(x.eta) + '</span>' : '') + '</li>'; }).join('');
  var left = typeof CFG !== 'undefined' && CFG.exp ? Math.ceil((CFG.exp * 1000 - Date.now()) / 86400000) : null;
  return '<div class="sbp"><h3>' + IC('card') + ' اشتراكي</h3>'
    + (C.preview ? '<p class="sbpnote">معاينة: الأسعار دي لسه مش ظاهرة لباقي الأخصائيين.</p>' : '')
    + sbpNow(left) + sbpCo()
    + '<div class="sbpbar"><div role="group" aria-label="العملة">' + curs + '</div><div role="group" aria-label="مدة الاشتراك">' + dch + '</div></div>'
    + '<div class="sbpg">' + cards + '</div>'
    + (ad ? '<section class="sbps"><h4>إضافات</h4><ul class="sbpad">' + ad + '</ul></section>' : '')
    + sbpHist() + '<section class="sbps"><h4>وسائل الدفع في بلدك</h4>' + (me ? '<ul class="sbpm">' + me + '</ul>' : '<p class="small">وسائل الدفع هتتعلن قريباً.</p>') + '</section>'
    + '<p class="small sbpft">' + (C.vatIncluded ? 'الأسعار شاملة الضريبة. ' : '') + (C.trialDays ? 'أي حساب جديد بيبدأ بتجربة ' + C.trialDays + ' يوم. ' : '') + 'الاشتراك الشغال سعره ثابت لحد ما يخلص حتى لو الأسعار اتغيّرت.</p></div>';
}
// ---------- 2.81 المرحلة 2: الاشتراك بالدفع اليدوي. السعر والبيانات من الخادم، والموافقة من الإدارة بتطلّع رخصة جديدة بالباقة
var SBP_PL = { free: 'بداية', basic: 'أساسي', pro: 'احترافي', clinic: 'عيادة' }, SBP_DET = [['wallet', 'رقم المحفظة'], ['addr', 'عنوان إنستاباي'], ['link', 'رابط الدفع'], ['bank', 'البنك'], ['acct', 'رقم الحساب'], ['iban', 'IBAN'], ['swift', 'SWIFT'], ['name', 'باسم']];
var SBP_ST = { await: 'مستني الإيصال', review: 'قيد المراجعة', approved: 'اتفعّل', rejected: 'اترفض', cancelled: 'اتلغى' };
function sbpPlName(id) { var p = SBP.cat && (SBP.cat.plans || []).filter(function (x) { return x.id === id; })[0]; return (p && p.name) || SBP_PL[id] || id; }
function sbpDate(t) { return t ? new Date(t * 1000).toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'; }
function sbpApi(method, path, body, ct) {
  var o = { method: method, cache: 'no-store', credentials: 'same-origin' }; if (body != null) { o.body = ct ? body : JSON.stringify(body); o.headers = { 'content-type': ct || 'application/json' }; }
  return fetch(path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.error || 'تعذّر الاتصال، جرّب تاني'); return j; }); });
}
function sbpMine() { return sbpApi('GET', '/api/billing/mine').then(function (j) { SBP.mine = j; var o = (j.payments || []).filter(function (x) { return x.status === 'await' || x.status === 'review'; })[0]; if (o && (!SBP.co || (SBP.co.pay && SBP.co.pay.id === o.id && !SBP.co.busy))) SBP.co = { pay: o, order: o.order || (SBP.co && SBP.co.order) }; else if (!o && SBP.co && SBP.co.pay) SBP.co = null; if (S.view === 'settings' && S.setTab === 'mysub') main(); }).catch(function () { }); }
function sbpNow(left) {
  var c = SBP.mine && SBP.mine.current, ap = SBP.mine && (SBP.mine.payments || []).filter(function (x) { return x.status === 'approved'; })[0], expMs = typeof CFG !== 'undefined' && CFG.exp ? CFG.exp * 1000 : 0;
  var src = c ? { paid: 'مدفوع', trial: 'تجربة', legacy: 'حسابك الحالي', none: 'من غير اشتراك' }[c.src] || '' : '';
  var h = c ? '<div class="sbpnow"><div><small>باقتك</small><b>' + esc(sbpPlName(c.plan)) + '</b> <span class="small">(' + src + ')</span>' + (c.founder ? ' <span class="sbpbg">مؤسس</span>' : '') + '</div>' + (c.ends ? '<div><small>لحد</small><b>' + sbpDate(c.ends) + '</b></div>' : '') + '</div>'
    : left !== null ? '<p class="small">التفعيل الحالي شغال ' + (left > 0 ? 'لمدة ' + left + ' يوم' : '— انتهى') + '.</p>' : '';
  if (ap && ap.ends && ap.ends * 1000 > expMs + 60000) h += '<p class="sbpok" role="status">اتفعّل اشتراكك لحد ' + sbpDate(ap.ends) + '. اقفل البرنامج وافتحه تاني (أو اعمل خروج ودخول) عشان الباقة الجديدة تشتغل.</p>';
  return h;
}
function sbpDet(m) {
  var d = m.details || {}, rows = SBP_DET.filter(function (k) { return d[k[0]]; }).map(function (k) { var v = String(d[k[0]]); return '<div><small>' + k[1] + '</small>' + (k[0] === 'link' && /^https:\/\//i.test(v) ? '<a href="' + esc(v) + '" target="_blank" rel="noopener" dir="ltr">' + esc(v) + '</a>' : '<b dir="ltr" class="sbpcp">' + esc(v) + '</b>') + '</div>'; }).join('');
  return '<div class="sbpdet">' + rows + '</div>' + (m.instructions ? '<p class="small">' + esc(m.instructions) + '</p>' : '') + (m.eta ? '<p class="small">' + esc(m.eta) + '</p>' : '');
}
function sbpCo() {
  var co = SBP.co, C = SBP.cat; if (!co) return ''; var cn = function (c) { return esc(SBP_CN[c] || c); }, err = co.err ? '<p class="sbperr" role="alert">' + esc(co.err) + '</p>' : '';
  if (co.pay) {      // دفعة مفتوحة (مستنية إيصال أو مراجعة)
    var x = co.pay, o = co.order;
    var top = '<div class="sbpco" id="sbpco"><h4>' + esc(sbpPlName(x.plan)) + ' · ' + sbpDurT(x.months) + ' — <span class="num">' + sbpN(x.amount) + '</span> ' + cn(x.currency) + (x.founder ? ' <span class="sbpbg">سعر المؤسسين</span>' : '') + '</h4>';
    if (x.status === 'review') return top + '<p class="sbpok" role="status">وصلنا الإيصال وهو قيد المراجعة. هيتفعّل اشتراكك بعد ما الإدارة تتأكد من التحويل' + (o && o.method && o.method.eta ? ' (' + esc(o.method.eta) + ')' : '') + '.</p>' + err + '<button type="button" class="sec" data-a="sbpCancel" data-v="' + esc(x.id) + '" aria-label="الغي الدفعة">الغي الدفعة</button></div>';
    return top + (o ? '<p class="small">حوّل المبلغ بالظبط على:</p>' + sbpDet(o.method) + '<p class="small">اكتب الرقم المرجعي <b dir="ltr">' + esc(o.ref) + '</b> في ملاحظة التحويل لو ينفع.</p>' : '<p class="small">ارفع إيصال التحويل عشان نراجعه.</p>')
      + '<label class="sbpl2" for="sbp_txn">رقم العملية من الإيصال <small>(اختياري)</small></label><input id="sbp_txn" class="sbpin" dir="ltr" maxlength="60" autocomplete="off">'
      + '<label class="sbpl2" for="sbp_file">صورة الإيصال أو PDF (لحد 5 ميغابايت)</label><input id="sbp_file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" class="sbpin">' + err
      + '<div class="sbpbts"><button type="button" data-a="sbpSend" data-v="' + esc(x.id) + '"' + (co.busy ? ' disabled' : '') + ' aria-label="ابعت الإيصال">' + (co.busy ? 'بيترفع…' : 'ابعت الإيصال') + '</button><button type="button" class="sec" data-a="sbpCancel" data-v="' + esc(x.id) + '" aria-label="الغي الطلب">الغي</button></div></div>';
  }
  var p = (C.plans || []).filter(function (q) { return q.id === co.plan; })[0]; if (!p) return '';
  var pr = sbpPrice(p, SBP.dur), ms = C.methods || [];
  return '<div class="sbpco" id="sbpco"><h4>اشتراك «' + esc(p.name) + '» · ' + sbpDurT(SBP.dur) + ' — <span class="num">' + sbpN(pr) + '</span> ' + cn(C.cur) + '</h4>'
    + (C.founders && C.founders.on ? '<p class="small">لو من أول ' + sbpN(C.founders.limit || 100) + ' مشترك: سعرك يفضل ثابت طول ما بتجدّد.</p>' : '')
    + '<fieldset class="sbpfs"><legend>هتدفع بإيه؟</legend>' + ms.map(function (m, i) { return '<label class="sbpr"><input type="radio" name="sbp_m" value="' + esc(m.id) + '"' + (co.m === m.id || (!co.m && i === 0) ? ' checked' : '') + '> <b>' + esc(m.label) + '</b>' + (m.eta ? ' <small>· ' + esc(m.eta) + '</small>' : '') + '</label>'; }).join('') + '</fieldset>' + err
    + '<div class="sbpbts"><button type="button" data-a="sbpOrder"' + (co.busy ? ' disabled' : '') + ' aria-label="كمّل للدفع">' + (co.busy ? 'لحظة…' : 'كمّل للدفع') + '</button><button type="button" class="sec" data-a="sbpBack" aria-label="رجوع">رجوع</button></div></div>';
}
function sbpHist() {
  var L = (SBP.mine && SBP.mine.payments || []).filter(function (x) { return x.status !== 'await'; }); if (!L.length) return '';
  return '<section class="sbps"><h4>مدفوعاتي</h4><ul class="sbpad">' + L.map(function (x) { return '<li><span>' + esc(sbpPlName(x.plan)) + ' · ' + sbpDurT(x.months) + ' · ' + sbpDate(x.created) + (x.status === 'rejected' && x.note ? '<br><small>السبب: ' + esc(x.note) + '</small>' : '') + '</span><b>' + sbpN(x.amount) + ' ' + esc(SBP_CN[x.currency] || x.currency) + ' · ' + (SBP_ST[x.status] || x.status) + '</b></li>'; }).join('') + '</ul></section>';
}
function sbpFocus() { setTimeout(function () { var e = document.getElementById('sbpco'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }, 0); }
function sbpShrink(f) {      // صورة كبيرة ← JPEG أصغر من 1600 بكسل؛ الـPDF زي ما هو
  return new Promise(function (ok) {
    if (!/^image\//.test(f.type) || f.size < 1.5 * 1048576) return ok(f);
    var im = new Image(), u = URL.createObjectURL(f); im.onload = function () { var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { ok(b || f); }, 'image/jpeg', 0.85); };
    im.onerror = function () { URL.revokeObjectURL(u); ok(f); }; im.src = u;
  });
}
A.sbpBuy = function (v) { SBP.co = { plan: v }; main(); sbpFocus(); };
A.sbpBack = function () { SBP.co = null; main(); };
A.sbpOrder = function () {
  var co = SBP.co, r = document.querySelector('input[name="sbp_m"]:checked'); if (!co || !r) return; co.m = r.value; co.busy = 1; co.err = ''; main();
  sbpApi('POST', '/api/billing/order', { plan: co.plan, months: SBP.dur, cur: SBP.cat.cur, method: r.value }).then(function (j) {
    SBP.co = { pay: { id: j.id, plan: j.plan, months: j.months, amount: j.amount, currency: j.currency, founder: j.founder, status: 'await' }, order: j }; main(); sbpFocus(); sbpMine();
  }).catch(function (e) { co.busy = 0; co.err = e.message; main(); });
};
A.sbpSend = function (id) {
  var co = SBP.co, fi = document.getElementById('sbp_file'), f = fi && fi.files && fi.files[0], tx = (document.getElementById('sbp_txn') || {}).value || ''; if (!co) return;
  if (!f) { co.err = 'اختار صورة الإيصال الأول'; return main(); }
  if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) { co.err = 'ارفع صورة (JPG أو PNG) أو PDF'; return main(); }
  co.busy = 1; co.err = ''; main();
  sbpShrink(f).then(function (b) {
    if (b.size > 5 * 1048576) throw new Error('الإيصال أكبر من 5 ميغابايت');
    return sbpApi('POST', '/api/billing/receipt?id=' + encodeURIComponent(id) + '&txn=' + encodeURIComponent(tx.trim().slice(0, 60)), b, b.type || f.type);
  }).then(function () { co.busy = 0; co.pay.status = 'review'; toast('✓ وصل الإيصال، هنراجعه ونفعّل اشتراكك'); main(); sbpMine(); })
    .catch(function (e) { co.busy = 0; co.err = e.message; main(); });
};
A.sbpCancel = function (id) {
  if (!confirm('تلغي الطلب ده؟')) return;
  sbpApi('POST', '/api/billing/cancel?id=' + encodeURIComponent(id)).then(function () { SBP.co = null; toast('اتلغى الطلب'); sbpMine(); main(); }).catch(function (e) { if (SBP.co) SBP.co.err = e.message; main(); });
};
A.sbpCur = function (v) { if (!SBP.cat || v === SBP.cat.cur) return; SBP.ld = 0; sbpLoad(v); };
A.sbpDur = function (v) { SBP.dur = +v; main(); };
setPage = (function (f) {
  return function () {
    var on = sbpOn(), t = S.setTab;
    if (t === 'mysub' && !on) S.setTab = 'portions';
    if (S.setTab !== 'mysub') { var h = f.apply(this, arguments); return on ? h.replace('<div class="stgs">', '<div class="stgs"><div class="stg"><small>حسابي</small><div class="tabs"><button class="" data-a="setTab" data-v="mysub">' + IC('card') + ' اشتراكي</button></div></div>') : h; }
    S.setTab = 'tools'; var r = f.apply(this, arguments).replace('class="on" data-a="setTab" data-v="tools"', 'class="" data-a="setTab" data-v="tools"'); S.setTab = 'mysub';      // «الأدوات» أخف صفحة؛ بناخد العنوان والتبويبات بس
    var i = r.indexOf('</div></div></div>', r.indexOf('<div class="stgs">')), head = r.slice(0, i + 18);       // العنوان + التبويبات فقط، والمحتوى «اشتراكي»
    return head.replace('<div class="stgs">', '<div class="stgs"><div class="stg"><small>حسابي</small><div class="tabs"><button class="on" data-a="setTab" data-v="mysub" aria-current="page">' + IC('card') + ' اشتراكي</button></div></div>') + sbpPage();
  };
})(setPage);
main0 = (function (f) { return function () { var r = f.apply(this, arguments); if (!SBP.ld) sbpLoad(); return r; }; })(main0);
if (window.DPApp) window.DPApp.SBP = { st: function () { return SBP; }, load: function (c) { SBP.ld = 0; return sbpLoad(c); }, on: sbpOn, mine: sbpMine };
