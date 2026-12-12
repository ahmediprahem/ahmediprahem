// 2.82 حدود الباقة (المرحلة 3): العملاء النشطين، والطلبات الذكية في الشهر.
// - الحدود من الرخصة الموقّعة (pl + lim) اللي بتطلع لما المالك يوافق على الدفع. التجربة والحساب القديم = «احترافي» لحد انتهاء الرخصة (قرار المالك).
// - مابتشتغلش غير لما الأسعار تكون ظاهرة للأخصائي (عشان يقدر يرقّي)، ومش على نسخة المدير ولا الدخول المحلي القديم.
// - العميل المؤرشف مش بيتحسب، والعدّاد الذكي على الجهاز ده بالشهر (من أول الشهر بالتقويم).
function limX() { return window.HK && HK.emx ? HK.emx() : null; }
function limGet() {
  var x = limX(); if (S.mode === 'admin' || !x || typeof sbpOn !== 'function' || !sbpOn()) return null;
  var pro = (SBP.cat.plans || []).filter(function (p) { return p.id === 'pro'; })[0], lim = x.lim || (pro && pro.limits) || null;
  return lim ? { plan: x.pl || 'pro', lim: lim, src: x.pl ? 'paid' : x.ltrial ? 'trial' : 'legacy' } : null;
}
function limMonth() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
function limUse() { var u = S.settings.use || {}; if (u.m !== limMonth()) u = { m: limMonth(), ai: 0 }; return u; }
function limActive() { return S.clients.filter(function (c) { return !c.arch; }).length; }
function limFull(k) {      // [مستخدم، الحد] لو وصل للحد، وإلا null
  var L = limGet(); if (!L) return null; var max = L.lim[k]; if (max == null) return null;
  var used = k === 'clients' ? limActive() : k === 'ai' ? limUse().ai : 0; return used >= max ? [used, max, L] : null;
}
function limStop(k, f) {
  var t = k === 'clients' ? 'وصلت لحد باقتك: ' + f[1] + ' عميل نشط. أرشف عميل خلص متابعته، أو رقّي باقتك.' : 'خلصت الطلبات الذكية في باقتك الشهر ده (' + f[1] + ' طلب). بتتجدد أول الشهر، أو رقّي باقتك.';
  if (confirm(t + '\n\nتشوف الباقات دلوقتي؟')) { S.view = 'settings'; S.setTab = 'mysub'; render(); window.scrollTo(0, 0); }
  return t;
}
A.new = (function (f) { return function (v) { var full = limFull('clients'); if (full) { limStop('clients', full); return; } return f.apply(this, arguments); }; })(A.new);
if (A.sbUnarch) A.sbUnarch = (function (f) { return function () { var full = limFull('clients'); if (full) { limStop('clients', full); return; } return f.apply(this, arguments); }; })(A.sbUnarch);
hxFetch = (function (f) {
  return function (method, path) {
    var b3 = arguments[2] || {}, ai = method === 'POST' && /^\/v1\/ai\//.test(String(path || '')) && !/^\/v1\/ai\/nc(tr|yt)/.test(String(path || '')) && ['ncsumc', 'nctrx'].indexOf(b3.mode) < 0, full = ai ? limFull('ai') : null;
    if (full) return Promise.reject(new Error(limStop('ai', full)));
    var r = f.apply(this, arguments);
    if (ai && limGet() && r && r.then) r.then(function () { var u = limUse(); u.ai = (u.ai || 0) + 1; S.settings.use = u; saveSettings(); }, function () { });
    return r;
  };
})(hxFetch);
// «اشتراكي»: الاستهلاك جنب الباقة
sbpNow = (function (f) {
  return function () {
    var h = f.apply(this, arguments), L = limGet(); if (!L) return h;
    var row = function (t, u, m) { var pc = m ? Math.min(100, Math.round(u / m * 100)) : 0; return '<div class="limrow"><span>' + t + '</span><b class="num">' + u + (m == null ? '' : ' / ' + m) + '</b>' + (m == null ? '<small>بلا حد</small>' : '<i class="limbar' + (pc >= 100 ? ' full' : pc >= 80 ? ' near' : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="' + m + '" aria-valuenow="' + u + '" aria-label="' + t + '"><i style="width:' + pc + '%"></i></i>') + '</div>'; };
    return h + '<div class="limuse"><small>استهلاكك</small>' + row('العملاء النشطين', limActive(), L.lim.clients) + row('الطلبات الذكية الشهر ده', limUse().ai, L.lim.ai) + '</div>';
  };
})(sbpNow);
if (window.DPApp) window.DPApp.LIM = { get: limGet, use: limUse, full: limFull, active: limActive, ai: function (p, o) { return hxFetch('POST', p, o, false); } };
