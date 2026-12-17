// 3.11 «🩺 زنها كلينك»: إزاي أتعامل مع الحالة؟
// (1) في ملف العميل: أول ما تختار حالة صحية يظهر تحتها ملخص إزاي تتعامل معاها وأهم الإرشادات، والتحاليل المهمة بقيم العميل.
// (2) في «الملف الطبي»: نفس الملخص لحالات العميل.
// (3) اختصار «زنها كلينك» في الشريط الجانبي و«المزيد»: اختار أي حالة ويطلع لك الملخص الكامل.
// المحتوى في zc311_data.js (ZC_REF) + ما هو موجود أصلاً في data.json (rules / instr / condNote / condBlock). للأخصائي فقط.
var ZC = { neu: '' };
var ZC_TIER = { 'تجنّب': ['avoid', 'تجنّب'], 'قلّل / وقّت': ['limit', 'قلّل أو وقّت'], 'داعم': ['ok', 'داعم'] };
function zcGet(id) { return ZC_REF.filter(function (e) { return e.id === id; })[0] || null; }
function zcOfCond(n) { return ZC_REF.filter(function (e) { return e.cond && e.cond === n; })[0] || null; }
function zcOfClient(c) {                                                  // حالات العميل + السيلياك من «الحساسية والاستبعاد»
  var out = [], al = (c && c.allergens) || [];
  ((c && c.conditions) || []).forEach(function (n) { var e = zcOfCond(n); if (e) out.push(e); });
  ZC_REF.forEach(function (e) { if (e.allergen && al.indexOf(e.allergen) >= 0) out.push(e); });
  return out;
}
function zcRules(e) {                                                     // أطعمة قاعدة «زنها» لهذه الحالة، مجمّعة حسب الدرجة
  var g = { avoid: [], limit: [], ok: [] }, seen = {};
  ((D && D.rules) || []).forEach(function (r) { if (e.rules.indexOf(r.cond) < 0) return; var t = ZC_TIER[r.tier]; if (!t || seen[t[0] + r.kw]) return; seen[t[0] + r.kw] = 1; g[t[0]].push(r); });
  return g;
}
function zcInstr(e) { return ((D && D.instr) || []).filter(function (x) { return e.rules.some(function (n) { return x.cond === n || String(x.cond).indexOf(n + ' —') === 0; }); }); }
function zcLabs(e, c) {                                                   // التحاليل المهمة: المدى المرجعي، وقيمة العميل وتقييمها لو موجودة
  var L = c && typeof medLatestLabs === 'function' ? medLatestLabs(c) : {}, vs = c && c.med && c.med.visits ? c.med.visits.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }) : [], lv = vs[vs.length - 1] || {};
  return e.labs.filter(function (k) { return typeof LABK !== 'undefined' && LABK[k]; }).map(function (k) {
    var d = LABK[k], v = L[k] ? L[k].v : (lv[k] != null ? lv[k] : null), f = v != null && typeof medLabFlag === 'function' ? medLabFlag(c, k, v) : null;
    return { k: k, n: d[1], u: d[2], rng: typeof d[4] === 'string' ? d[4] : '', v: v, lvl: f && !f[2] ? f[0] : 0, t: f ? f[1] : '' };
  });
}
function zcEsc(s) { return esc(s == null ? '' : s); }
function zcList(a, cls) { return a && a.length ? '<ul class="zcul ' + (cls || '') + '">' + a.map(function (x) { return '<li>' + zcEsc(x) + '</li>'; }).join('') + '</ul>' : ''; }
function zcBadge() { return ZC_REVIEWED ? '<span class="zcrev ok">✓ معتمد</span>' : '<span class="zcrev" title="المحتوى ملخص من الإرشادات المذكورة في المصادر، وبانتظار اعتماد المالك">مسودة للمراجعة</span>'; }
function zcLabChips(e, c, onlyMine) {
  var L = zcLabs(e, c).filter(function (x) { return !onlyMine || x.v != null; });
  if (!L.length) return '';
  return '<div class="zclabs">' + L.map(function (x) {
    var cl = x.v == null ? '' : x.lvl >= 2 ? ' hi' : x.lvl === 1 ? ' bd' : ' nm', st = x.v == null ? '' : x.lvl >= 2 ? 'خارج المدى' : x.lvl === 1 ? 'على الحد' : 'طبيعي';
    return '<span class="zclab' + cl + '" title="' + zcEsc(x.rng || x.t) + '"><b>' + zcEsc(x.n) + '</b>' + (x.v != null ? ' <i dir="ltr">' + zcEsc(x.v) + (x.u ? ' ' + zcEsc(x.u) : '') + '</i> <em>' + st + '</em>' : (x.rng ? ' <small>' + zcEsc(x.rng) + '</small>' : '')) + '</span>';
  }).join('') + '</div>';
}
// ---------- بطاقة مختصرة (ملف العميل والملف الطبي)
function zcMini(e, c) {
  var isNew = ZC.neu === e.id, g = zcRules(e);
  return '<details class="zcmini' + (isNew ? ' neu' : '') + '"' + (isNew ? ' open' : '') + ' data-zc="' + e.id + '"><summary><span class="zcic" aria-hidden="true">' + e.icon + '</span><span class="zcmt"><b>' + zcEsc(e.n) + '</b><small>' + zcEsc(e.sum) + '</small></span>' + (isNew ? '<em class="zcnew">جديد</em>' : '') + '</summary>'
    + '<div class="zcmb"><div class="zccols"><div><h4>✅ إزاي تتعامل معاها</h4>' + zcList(e.do.slice(0, 4)) + '</div><div><h4>⛔ قلّل أو تجنّب</h4>' + zcList(e.avoid.slice(0, 3), 'av') + '</div></div>'
    + (e.flags.length ? '<div class="zcflag"><b>🚩 حوّل للطبيب لو:</b> ' + zcEsc(e.flags[0]) + '</div>' : '')
    + zcLabChips(e, c, false)
    + '<p class="zcfoot"><small class="dim">' + (g.avoid.length + g.limit.length ? 'قاعدة «زنها» بتطبّق ' + (g.avoid.length + g.limit.length) + ' قاعدة أكل لهذه الحالة تلقائياً في الخطة. ' : '') + 'للأخصائي فقط.</small> <button class="sec sm" data-a="zcOpen" data-v="' + e.id + '">الملخص الكامل ‹</button></p></div></details>';
}
function zcBox(c) {
  var L = zcOfClient(c);
  return '<div class="zchead"><h3><span class="zclogo" aria-hidden="true">🩺</span> زنها كلينك <small>إزاي تتعامل مع حالات العميل</small></h3>' + zcBadge() + '</div>'
    + (L.length ? L.map(function (e) { return zcMini(e, c); }).join('') : '<p class="zcempty">اختار حالة صحية من «الحالة الصحية» وهيظهر لك هنا إزاي تتعامل معاها وأهم الإرشادات. <button class="link" data-a="zcOpen">تصفّح كل الحالات</button></p>');
}
function zcMount() {                                                     // يُدخل الصندوق تحت صف «الحالة الصحية» أينما ظهر
  var c = cur(); if (!c) return;
  [].forEach.call(document.querySelectorAll('main .zcmark'), function (m) {
    var row = m.closest('.row') || m.parentNode; if (!row || (row.nextElementSibling && row.nextElementSibling.classList.contains('zcbox'))) return;
    var b = document.createElement('section'); b.className = 'zcbox'; b.setAttribute('aria-label', 'زنها كلينك'); b.innerHTML = zcBox(c); row.parentNode.insertBefore(b, row.nextSibling);
  });
}
function zcRefresh() { var c = cur(); if (!c) return; [].forEach.call(document.querySelectorAll('main .zcbox'), function (b) { b.innerHTML = zcBox(c); }); var n = ZC.neu && document.querySelector('main .zcbox .zcmini.neu'); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
document.addEventListener('change', function (ev) {
  var t = ev.target; if (!t || !t.dataset || (t.dataset.ck !== 'conditions' && t.dataset.ck !== 'allergens')) return;
  var e = t.checked ? (t.dataset.ck === 'conditions' ? zcOfCond(t.value) : ZC_REF.filter(function (x) { return x.allergen === t.value; })[0]) : null;
  ZC.neu = e ? e.id : ''; setTimeout(function () { zcRefresh(); if (e) toast('🩺 زنها كلينك: ظهرت إرشادات «' + e.n + '» تحت الحالات'); }, 0);
});
condDd = (function (f) { return function () { return f.apply(this, arguments) + '<i class="zcmark" hidden></i>'; }; })(condDd);
medTab = (function (f) { return function (c) {
  var L = zcOfClient(c), h = f.apply(this, arguments);
  return h + '<section class="ucard zcmed" aria-labelledby="zcmh"><div class="zchead"><h3 id="zcmh"><span class="zclogo" aria-hidden="true">🩺</span> زنها كلينك <small>إرشادات حالاته</small></h3>' + zcBadge() + '</div>'
    + (L.length ? L.map(function (e) { return zcMini(e, c); }).join('') : '<p class="zcempty">مفيش حالات صحية مسجّلة للعميل. <button class="link" data-a="zcOpen">تصفّح كل الحالات</button></p>') + '</section>';
}; })(medTab);
if (A.medAddCond) A.medAddCond = (function (f) { return function (v) { var e = zcOfCond(v); ZC.neu = e ? e.id : ''; return f.apply(this, arguments); }; })(A.medAddCond);
// ---------- صفحة «زنها كلينك»
function zcGroups(q) {
  var n = String(q || '').trim(), G = [], by = {};
  ZC_REF.filter(function (e) { return !n || (e.n + ' ' + e.sum + ' ' + e.grp).indexOf(n) >= 0; }).forEach(function (e) { if (!by[e.grp]) { by[e.grp] = []; G.push(e.grp); } by[e.grp].push(e); });
  return G.map(function (g) { return { g: g, L: by[g] }; });
}
function zcPick() {
  var c = zcClient(), mine = c ? zcOfClient(c).map(function (e) { return e.id; }) : [], G = zcGroups(S.zcQ);
  return '<div id="zcgrid">' + (G.length ? G.map(function (x) {
    return '<h4 class="zcgl">' + zcEsc(x.g) + '</h4><div class="zcgrid">' + x.L.map(function (e) {
      return '<button class="zcpick' + (S.zcId === e.id ? ' on' : '') + '" data-a="zcOpen" data-v="' + e.id + '"' + (S.zcId === e.id ? ' aria-current="true"' : '') + '><span class="zcic" aria-hidden="true">' + e.icon + '</span><span><b>' + zcEsc(e.n) + '</b><small>' + zcEsc(e.sum.split('.')[0]) + '</small></span>' + (mine.indexOf(e.id) >= 0 ? '<em class="zcmine">عند العميل</em>' : '') + '</button>';
    }).join('') + '</div>';
  }).join('') : '<p class="zcempty">مفيش حالة بالاسم ده.</p>') + '</div>';
}
function zcClient() { var k = S.zcC; return k ? S.clients.filter(function (x) { return x.code === k; })[0] || null : null; }
function zcFull(e) {
  var c = zcClient(), g = zcRules(e), ins = zcInstr(e), note = D.condNote && e.cond ? D.condNote[e.cond] : '', blk = D.condBlock && e.cond ? D.condBlock[e.cond] : null;
  var chips = function (a, cls, t) { return a.length ? '<div class="zcrule"><h5 class="' + cls + '">' + t + ' <small>(' + a.length + ')</small></h5><div class="zcchips">' + a.slice(0, 24).map(function (r) { return '<span class="zcchip ' + cls + '" title="' + zcEsc(r.why + (r.src ? ' — ' + r.src : '')) + '">' + zcEsc(r.kw) + '</span>'; }).join('') + (a.length > 24 ? '<span class="zcchip more">+' + (a.length - 24) + '</span>' : '') + '</div></div>' : ''; };
  var has = c && e.cond && (c.conditions || []).indexOf(e.cond) >= 0;
  return '<article class="zcfull" aria-labelledby="zcft"><div class="zcfh"><span class="zcbig" aria-hidden="true">' + e.icon + '</span><div><small class="zcgrp">' + zcEsc(e.grp) + '</small><h2 id="zcft">' + zcEsc(e.n) + '</h2><p>' + zcEsc(e.sum) + '</p></div>' + zcBadge() + '</div>'
    + (c ? '<div class="zcfor">👤 مطابقة مع ملف <b>' + zcEsc(c.name || c.code) + '</b>' + (e.cond ? (has ? ' — الحالة مسجّلة عنده' : ' — <button class="sm" data-a="zcAdd" data-v="' + e.id + '">إضافة الحالة لملفه</button>') : '') + ' <button class="link" data-a="zcBack">رجوع لملف العميل ‹</button></div>' : '')
    + '<div class="zcsec zcgoal"><h3>🎯 الأهداف</h3>' + zcList(e.goals) + '</div>'
    + '<div class="zccols"><div class="zcsec"><h3>✅ إزاي تتعامل معاها — أهم الإرشادات</h3>' + zcList(e.do) + '</div><div class="zcsec"><h3>⛔ قلّل أو تجنّب</h3>' + zcList(e.avoid, 'av') + '</div></div>'
    + '<div class="zccols"><div class="zcsec"><h3>⚖️ السعرات والماكروز</h3><p>' + zcEsc(e.energy) + '</p>' + (blk ? '<p class="small">قاعدة «زنها» بتتابع: <b>' + zcEsc(blk.join('، ')) + '</b> لهذه الحالة.</p>' : '') + '</div><div class="zcsec"><h3>💊 الأدوية الشائعة والأكل</h3>' + zcList(e.meds) + '</div></div>'
    + '<div class="zcsec"><h3>🧪 التحاليل اللي تتابعها</h3>' + (zcLabChips(e, c, false) || '<p class="small dim">—</p>') + (c ? '<p class="small dim">القيم من آخر تحاليل وزيارات العميل في «الملف الطبي».</p>' : '') + '</div>'
    + '<div class="zcsec zcred"><h3>🚩 امتى تحوّل للطبيب</h3>' + zcList(e.flags) + '</div>'
    + (g.avoid.length + g.limit.length + g.ok.length ? '<div class="zcsec"><h3>🍽 أطعمة قاعدة «زنها» لهذه الحالة <small class="dim">(بتتطبّق تلقائياً في توليد الخطة)</small></h3>' + chips(g.avoid, 'avoid', 'تجنّب') + chips(g.limit, 'limit', 'قلّل أو وقّت') + chips(g.ok, 'ok', 'داعم') + '</div>' : '')
    + (ins.length || note ? '<div class="zcsec"><h3>📝 تعليمات بتطلع مع الخطة</h3>' + zcList(ins.slice(0, 8).map(function (x) { return x.text; })) + (note ? '<p class="small zcnote">ℹ ' + zcEsc(note) + '</p>' : '') + '</div>' : '')
    + '<div class="zcsrc"><b>المصادر:</b> ' + e.src.map(zcEsc).join(' • ') + '<br><small>ملخص للأخصائي فقط ولا يغني عن قرار الطبيب المعالج. القرار النهائي للأخصائي.</small></div></article>';
}
function zcPage() {
  var e = zcGet(S.zcId), c = zcClient();
  return '<div class="zcpage"><div class="zctop"><div><h2><span class="zclogo" aria-hidden="true">🩺</span> زنها كلينك</h2><p class="small">اختار أي حالة ويطلع لك ملخص إزاي تتعامل معاها وأهم الإرشادات' + (c ? '، ومطابقتها مع ملف العميل.' : '.') + '</p></div>'
    + '<label class="srch zcq">' + (window.HIcon ? HIcon.svg('search') : '') + '<input id="zcq" type="search" placeholder="ابحث عن حالة: سكر، ضغط، كلى…" value="' + zcEsc(S.zcQ || '') + '" aria-label="بحث في الحالات"></label></div>'
    + '<div class="zclay' + (e ? ' has' : '') + '"><nav class="zcside" aria-label="الحالات">' + zcPick() + '</nav><div class="zcmain">' + (e ? zcFull(e) : '<div class="zchint"><span aria-hidden="true">🩺</span><b>اختار حالة من القائمة</b><small>ملخص سريع: الأهداف، إزاي تتعامل معاها، الممنوعات، الأدوية، التحاليل، وامتى تحوّل للطبيب.</small></div>') + '</div></div></div>';
}
document.addEventListener('input', function (ev) { if (ev.target && ev.target.id === 'zcq') { S.zcQ = ev.target.value; var g = $('#zcgrid'); if (g) g.outerHTML = zcPick(); } });
A.zcOpen = function (v) {
  if (S.view !== 'zc') { S.zcC = S.cur || ''; } S.view = 'zc'; S.cur = null; S.zcId = v || ''; ZC.neu = '';
  render(); var m = window.innerWidth < 760 && v ? $('main .zcmain') : null; if (m && m.scrollIntoView) m.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
};
A.zcBack = function () { var k = S.zcC; S.zcC = ''; if (k && S.clients.some(function (x) { return x.code === k; })) { S.view = 'client'; S.cur = k; render(); window.scrollTo(0, 0); } else A.zcOpen(); };
A.zcAdd = function (id) { var e = zcGet(id), c = zcClient(); if (!e || !c || !e.cond) return; c.conditions = c.conditions || []; if (c.conditions.indexOf(e.cond) < 0) c.conditions.push(e.cond); persist(c); render(); toast('أُضيفت «' + e.cond + '» إلى حالاته — أعد توليد الخطة لتطبيقها'); };
main0 = (function (f) { return function () {
  if (S.view === 'zc') { $('main').innerHTML = zcPage(); try { navPush(); } catch (e) { } return; }
  var r = f.apply(this, arguments); try { zcMount(); } catch (e) { } return r;
}; })(main0);
glassSide = (function (f) { return function () {
  var r = f.apply(this, arguments), z = document.querySelector('.rail [data-a="zforms"]');
  if (z && !document.querySelector('.rail [data-a="zcOpen"]')) z.insertAdjacentHTML('afterend', railBtn('zcOpen', 'activity', 'زنها كلينك', S.view === 'zc'));
  return r;
}; })(glassSide);
morePage = (function (f) { return function () { return f.apply(this, arguments).replace('<div class="mrows">', '<div class="mrows">' + navRow('zcOpen', '', 'activity', 'زنها كلينك', 'ملخص سريع لكل حالة: إزاي تتعامل معاها وأهم الإرشادات')); }; })(morePage);
if (window.DPApp) window.DPApp.ZC = { ref: ZC_REF, ofClient: zcOfClient, rules: zcRules, labs: zcLabs };
