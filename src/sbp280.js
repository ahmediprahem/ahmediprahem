// 2.80 «اشتراكي» — عرض الخطط والأسعار للأخصائي (المرحلة 1: عرض بس، الدفع بيتفتح في المرحلة 2)
// الكتالوج من /api/billing/catalog على hessanu (المنشور بس). لو الأسعار مخفية أو مفيش اتصال: التبويب مش بيظهر خالص.
var SBP = { cat: null, ld: 0, cur: '', dur: 0 };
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
      : free ? '' : '<button type="button" class="sbpbt" disabled aria-label="اشترك في ' + esc(p.name) + ': الدفع بيتفتح قريباً">الدفع بيتفتح قريباً</button>';
    return '<article class="sbpc' + (p.highlight ? ' hi' : '') + '" data-plan="' + esc(p.id) + '"><header><h4>' + esc(p.name) + '</h4>' + (p.badge ? '<span class="sbpbg">' + esc(p.badge) + '</span>' : '') + '</header>'
      + (p.tagline ? '<p class="small">' + esc(p.tagline) + '</p>' : '') + price + '<ul class="sbpl">' + lim + '</ul>' + (pts ? '<ul class="sbpx">' + pts + '</ul>' : '') + (p.support ? '<p class="small">الدعم: ' + esc(p.support) + '</p>' : '') + act + '</article>';
  }).join('');
  var ad = (C.addons || []).map(function (a) { return '<li><span>' + esc(a.name) + '</span><b>' + sbpN(a.price) + ' ' + esc(cn) + (a.kind === 'monthly' ? ' / شهر' : '') + '</b></li>'; }).join('');
  var me = (C.methods || []).map(function (x) { return '<li><b>' + esc(x.label) + '</b>' + (x.eta ? ' <span class="small">· ' + esc(x.eta) + '</span>' : '') + '</li>'; }).join('');
  var left = typeof CFG !== 'undefined' && CFG.exp ? Math.ceil((CFG.exp * 1000 - Date.now()) / 86400000) : null;
  return '<div class="sbp"><h3>' + IC('card') + ' اشتراكي</h3>'
    + (C.preview ? '<p class="sbpnote">معاينة: الأسعار دي لسه مش ظاهرة لباقي الأخصائيين.</p>' : '')
    + (left !== null ? '<p class="small">التفعيل الحالي شغال ' + (left > 0 ? 'لمدة ' + left + ' يوم' : '— انتهى') + '.</p>' : '')
    + '<div class="sbpbar"><div role="group" aria-label="العملة">' + curs + '</div><div role="group" aria-label="مدة الاشتراك">' + dch + '</div></div>'
    + '<div class="sbpg">' + cards + '</div>'
    + (ad ? '<section class="sbps"><h4>إضافات</h4><ul class="sbpad">' + ad + '</ul></section>' : '')
    + '<section class="sbps"><h4>وسائل الدفع في بلدك</h4>' + (me ? '<ul class="sbpm">' + me + '</ul>' : '<p class="small">وسائل الدفع هتتعلن قريباً.</p>') + '</section>'
    + '<p class="small sbpft">' + (C.vatIncluded ? 'الأسعار شاملة الضريبة. ' : '') + (C.trialDays ? 'أي حساب جديد بيبدأ بتجربة ' + C.trialDays + ' يوم. ' : '') + 'الاشتراك الشغال سعره ثابت لحد ما يخلص حتى لو الأسعار اتغيّرت.</p></div>';
}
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
if (window.DPApp) window.DPApp.SBP = { st: function () { return SBP; }, load: function (c) { SBP.ld = 0; return sbpLoad(c); }, on: sbpOn };
