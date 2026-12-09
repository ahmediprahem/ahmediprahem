// ================= 2.51 «الإبداع والسوشيال»: صفحة دخول القسم (المرحلة ١)
// غلاف خاص بالقسم وحده (شريط جانبي 216، رأس 72، درج على الجوال) فوق محررات kit_ui.js وkit_ui2.js كما هي.
// البانر، والاختصارات، ومكتبة الأدوات بمرشحاتها، ونافذة «اختار نوع التصميم»، واختيار رأي مأذون لكارت الرأي.
// الأنماط كلها تحت #kx وbody.kx في kit_home.css، ولا تغيّر هوية بقية البرنامج.
var KX = { f: 0, ret: null };
var KX_P = { home: 'm3 10 9-7 9 7v10h-6v-6H9v6H3z', users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q5 2 1 7m0 5q3 1 3 5', food: 'M4 3v6q3 4 6 0V3 M7 3v18 M20 3q-6 2-6 10h6 M20 3v18', book: 'M3 4h6q3 0 3 3 0-3 3-3h6v15h-6q-3 0-3 2 0-2-3-2H3z M12 7v14', inbox: 'm4 5-2 13h20L20 5z M3 13h5l2 3h4l2-3h5', cal: 'M3 6h18v15H3z M7 3v6m10-6v6M3 11h18', spark: 'm12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z M20 2v4m-2-2h4', settings: 'M3 7h10m4 0h4M3 17h4m4 0h10 M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0', bell: 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 20q2 2 4 0', menu: 'M3 6h18M3 12h18M3 18h18', plus: 'M12 4v16M4 12h16', arrow: 'M19 12H5m6-6-6 6 6 6', cert: 'M3 4h18v13h-6M8 17H3z M7 8h10 M15 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M10 18l-1 4 3-2 3 2-1-4', award: 'm12 3 2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z', quote: 'M3 5h18v12H9l-5 4v-4H3z M7 9h10m-10 4h7', palette: 'M20 13q-5-2-5 2t-4 6A9 9 0 1 1 21 11q0 2-1 2z M7 10h.1m4-4h.1m5 2h.1', compare: 'M2 5h8v14H2z M14 5h8v14h-8z', leaf: 'M4 18Q1 4 20 3q1 16-13 15 M3 21l12-12', chart: 'M3 3v18h18 M7 17v-4m5 4V9m5 8V5', poll: 'M4 4h16v16H4z M8 9h8m-8 5h5', x: 'm6 6 12 12M18 6 6 18', userplus: 'M14 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 21q1-7 8-7 4 0 6 3 M19 8v6m-3-3h6', chev: 'm15 6-6 6 6 6', back: 'M5 12h14m-6-6 6 6-6 6', more: 'M5 12h.1M12 12h.1M19 12h.1', chat: 'M4 5h16v11H9l-5 4z', file: 'M6 3h8l4 4v14H6z M14 3v4h4', card: 'M3 6h18v12H3z M3 10h18', lock: 'M6 11h12v10H6z M9 11V7a3 3 0 0 1 6 0v4' };
function kxI(k, c) { return '<svg aria-hidden="true" class="kxi' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24"><path d="' + KX_P[k] + '"/></svg>'; }
// [الاسم، الوصف، الأيقونة، المجموعة (1 الهوية والتحفيز، 2 محتوى السوشيال، 3 المصادر)، تبويب المحرر في KIT.tab]
var KX_TOOLS = [
  ['هوية العيادة', 'الشعار والألوان المعتمدة لتصميماتك.', 'palette', 1, 'id'],
  ['شهادة تقدير', 'شهادة باسم العميل وتوقيع الأخصائي.', 'cert', 1, 'cert'],
  ['كارت إنجاز', 'احتفل بخطوة جديدة في رحلة المتابعة.', 'award', 1, 'card'],
  ['آراء العملاء', 'راجع التقييمات وحوّل الرأي المأذون لكارت.', 'quote', 1, 'rev'],
  ['قبل وبعد', 'صورتان وقياسات من زيارتين محددتين.', 'compare', 2, 'ba'],
  ['انتصار بعيد عن الميزان', 'قصة عن عادة أو إنجاز يختاره العميل.', 'leaf', 2, 'nsv'],
  ['وصفة من بنك الوجبات', 'وجبة واحدة في بوست أو كاروسيل.', 'food', 2, 'rcp'],
  ['حصاد الشهر', 'أرقام مجمّعة من نشاط العيادة.', 'chart', 2, 'mon'],
  ['ستوري تفاعلي', 'تصويت أو خرافة وحقيقة.', 'poll', 2, 'st'],
  ['عميل من خارج النظام', 'أضف مصدرًا وصورًا وموافقة للنشر.', 'userplus', 3, 'pp']];
var KX_COL = [['#e4f2e9', '#206749'], ['#fbefda', '#7c571c'], ['#f0e8f5', '#73528a'], ['#e4edf6', '#3f6888']];
var KX_FILTERS = ['الكل', 'الهوية والتحفيز', 'محتوى السوشيال', 'المصادر'];
var KX_EDIT = { tst: 'كارت رأي' };
function kxSym(k, n) { return '<span class="kxsym" style="--tint:' + KX_COL[n % 4][0] + ';--fg:' + KX_COL[n % 4][1] + '">' + kxI(k) + '</span>'; }
function kxToolName(t) { var x = KX_TOOLS.filter(function (r) { return r[4] === t; })[0]; return x ? x[0] : KX_EDIT[t] || ''; }
function kxHas(t) { return t === 'id' || t === 'cert' || t === 'card' || t === 'rev' || (typeof K2_TABS !== 'undefined' && K2_TABS.some(function (r) { return r[0] === t; })); }      // أداة بلا محرر حقيقي تظهر «قريبًا» معطلة
// ---- الشريط الجانبي: ترتيب المرجع، وكل زر يفتح وجهته الحقيقية في البرنامج
function kxSide() {
  var n = typeof navCounts === 'function' ? navCounts() : { reqAll: 0, chat: 0 };
  var row = function (label, ic, a, v, on, badge) { return '<button type="button" class="kxnb' + (on ? ' on' : '') + '" data-a="' + a + '"' + (v ? ' data-v="' + v + '"' : '') + (on ? ' aria-current="page"' : '') + '>' + kxI(ic) + '<span>' + label + '</span>' + (badge ? '<em class="kxbadge">' + badge + '</em>' : '') + '</button>'; };
  var more = row('شات زنها', 'chat', 'nav', 'zchat', 0, n.chat) + row('استبيان زنها', 'file', 'zforms', '', 0) + row('توليد الخطة', 'spark', 'nav', 'genTab', 0) + row('الاشتراكات', 'card', 'nav', 'subs', 0) + (S.mode === 'admin' ? row('المستخدمون والأجهزة', 'users', 'users', '', 0) : '') + row('قفل البرنامج', 'lock', 'lock', '', 0);
  return '<div class="kxside" id="kxside"><div class="kxbrand"><img src="' + window.ASSETS.light + '" alt="زنها Pro"></div><nav class="kxnav" aria-label="التنقل">'
    + row('الرئيسية', 'home', 'nav', 'home') + row('العملاء', 'users', 'nav', 'clients') + row('بنك الوجبات', 'food', 'nav', 'bank') + row('الخطط الجاهزة', 'book', 'nav', 'ready')
    + row('طلبات زنها', 'inbox', 'nav', 'hxv', 0, n.reqAll) + row('المواعيد', 'cal', 'nav', 'appts') + row('المتابعات', 'chart', 'kxFollow') + row('التثقيف', 'leaf', 'nav', 'feed')
    + '<hr>' + row('الإبداع والسوشيال', 'spark', 'kxHome', '', 1) + row('إعدادات النظام', 'settings', 'nav', 'settings')
    + '</nav><details class="kxmore"><summary>' + kxI('more') + '<span>أدوات أخرى</span></summary>' + more + '</details></div><button type="button" class="kxshade" data-a="kxMenu" data-v="0" aria-label="إغلاق القائمة" tabindex="-1"></button>';
}
function kxHead(tool) {
  var n = typeof navCounts === 'function' ? navCounts() : { reqAll: 0, chat: 0 }, k = n.chat + n.reqAll, nm = (typeof zhName === 'function' ? zhName() : '') || (BR().clinic || '');
  return '<div class="kxhd"><nav class="kxcrumb" aria-label="المسار"><button type="button" data-a="nav" data-v="home">الرئيسية</button>' + kxI('chev', 'kxsep')
    + (tool ? '<button type="button" data-a="kxHome">الإبداع والسوشيال</button>' + kxI('chev', 'kxsep') + '<b aria-current="page">' + esc(tool) + '</b>' : '<b aria-current="page">الإبداع والسوشيال</b>') + '</nav>'
    + '<div class="kxmb"><button type="button" class="kxmenub" data-a="kxMenu" data-v="1" aria-label="القائمة" aria-controls="kxside" aria-expanded="false">' + kxI('menu') + '</button><img src="' + window.ASSETS.light + '" alt="زنها Pro"></div>'
    + '<div class="kxact"><button type="button" class="kxbell" data-a="nav" data-v="zchat" aria-label="الإشعارات: ' + (k ? k + ' رسائل وطلبات جديدة في زنها' : 'لا جديد في زنها') + '">' + kxI('bell') + (k ? '<em class="kxbadge">' + k + '</em>' : '') + '</button>'
    + '<button type="button" class="kxava" data-a="nav" data-v="settings" aria-label="حساب العيادة: ' + esc(nm || 'الإعدادات') + '" title="' + esc(nm) + '">' + esc(typeof initial === 'function' ? initial(nm) : (nm.charAt(0) || '؟')) + '</button></div></div>';
}
function kxLanding() {
  var quick = [[6, 'وصفة من البنك', 'rcp'], [2, 'كارت إنجاز', 'card'], [1, 'شهادة تقدير', 'cert'], [3, 'كارت رأي', 'tst']];
  return '<section class="kxhero"><div class="kxcopy"><h1>الإبداع والسوشيال</h1><p>حوّل وصفاتك وإنجازات عملائك لمحتوى بهوية عيادتك.</p><button type="button" class="kxmain" data-a="kxPick">' + kxI('plus') + 'إنشاء تصميم</button></div><img src="' + (window.KX_IMG || '') + '" alt=""></section>'
    + '<h2 class="kxst">اختصارات سريعة</h2><div class="kxquick">' + quick.map(function (q, j) { return '<button type="button" class="kxq" data-a="kxOpen" data-v="' + q[2] + '">' + kxSym(KX_TOOLS[q[0]][2], j) + '<span>' + q[1] + '</span>' + kxI('arrow', 'kxarr') + '</button>'; }).join('') + '</div>'
    + '<h2 class="kxst kxlib">مكتبة الأدوات</h2><div class="kxfil" role="group" aria-label="تصفية الأدوات">' + KX_FILTERS.map(function (s, i) { return '<button type="button" data-a="kxFil" data-v="' + i + '" aria-pressed="' + (i === KX.f) + '" class="' + (i === KX.f ? 'on' : '') + '">' + s + '</button>'; }).join('') + '</div>'
    + '<div class="kxgrid">' + KX_TOOLS.map(function (t, i) { if (KX.f && t[3] !== KX.f) return ''; var ok = kxHas(t[4]);
      return '<button type="button" class="kxcard"' + (ok ? ' data-a="kxOpen" data-v="' + t[4] + '"' : ' disabled aria-disabled="true"') + ' data-tool="' + i + '"><span class="kxlab">' + kxSym(t[2], i) + '<strong>' + t[0] + '</strong>' + (ok ? kxI('arrow', 'kxarr') : '<small class="kxsoon">قريبًا</small>') + '</span><p>' + t[1] + '</p></button>'; }).join('') + '</div>';
}
function kxEditor() {
  return '<div class="kxback"><button type="button" class="kxbk" data-a="kxHome">' + kxI('back') + 'كل أدوات الإبداع</button></div>' + kitPage();
}
function kxPage() {
  var home = !KIT.tab || KIT.tab === 'home';
  return '<div id="kx" class="kx" dir="rtl" data-tool="' + esc(home ? 'home' : KIT.tab) + '">' + kxSide() + '<div class="kxshell">' + kxHead(home ? '' : kxToolName(KIT.tab)) + '<div class="kxwrap">' + (home ? kxLanding() : kxEditor()) + '</div></div>'
    + '<div class="kxov" id="kxov" hidden><section class="kxdlg" role="dialog" aria-modal="true" aria-labelledby="kxdt"><div class="kxdh"><h2 id="kxdt"></h2><button type="button" class="kxclose" data-a="kxClose" aria-label="إغلاق">' + kxI('x') + '</button></div><div id="kxch"></div></section></div></div>';
}
// ---- النوافذ: فتح، حبس التركيز، وإرجاعه للزر عند الإغلاق
function kxFocusables(root) { return [].filter.call(root.querySelectorAll('button:not([disabled]),[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])'), function (e) { return e.offsetParent !== null || e === document.activeElement; }); }
function kxOpenDlg(title, html) {
  var ov = $('#kxov'); if (!ov) return; KX.ret = document.activeElement; $('#kxdt').textContent = title; $('#kxch').innerHTML = html; ov.hidden = false; document.body.classList.add('kxlock');
  var c = ov.querySelector('.kxclose'); if (c) c.focus();
}
function kxCloseAll(keep) {
  var ov = $('#kxov'), wasDlg = ov && !ov.hidden, wasMenu = document.body.classList.contains('kxdrawer');
  if (ov) ov.hidden = true; document.body.classList.remove('kxlock', 'kxdrawer'); var mb = $('.kxmenub'); if (mb) mb.setAttribute('aria-expanded', 'false');
  if (!keep && (wasDlg || wasMenu)) { var r = KX.ret; KX.ret = null; if (r && document.contains(r)) r.focus(); else if (wasMenu && mb) mb.focus(); }
}
function kxPickHtml() { return KX_TOOLS.slice(1, 9).map(function (t, j) { var ok = kxHas(t[4]); return '<button type="button" class="kxitem"' + (ok ? ' data-a="kxOpen" data-v="' + t[4] + '"' : ' disabled aria-disabled="true"') + '>' + kxSym(t[2], j + 1) + '<span>' + t[0] + '</span>' + (ok ? kxI('arrow', 'kxarr') : '<small class="kxsoon">قريبًا</small>') + '</button>'; }).join(''); }
function kxRevHtml() {
  var L = typeof k2Reviews === 'function' ? k2Reviews() : [];
  if (!L.length) return '<div class="kxempty"><p>لسه مفيش رأي مأذون بنشره. لما عميل يقيّم كارت إنجاز ويوافق على النشر، أو تضيف رأي عميل من خارج النظام، هيظهر هنا.</p><button type="button" class="kxmain" data-a="kxOpen" data-v="rev">' + kxI('quote') + 'افتح آراء العملاء</button></div>';
  return '<p class="kxhint">اختار رأي وافق صاحبه على نشره:</p>' + L.map(function (r) { return '<button type="button" class="kxitem kxrv" data-a="kxRev" data-v="' + esc(r.key) + '">' + kxSym('quote', 3) + '<span><b>' + '★'.repeat(Math.max(0, Math.min(5, r.stars | 0))) + ' ' + esc(r.who || '') + '</b><small>' + esc(String(r.text || '').slice(0, 70)) + '</small></span>' + kxI('arrow', 'kxarr') + '</button>'; }).join('');
}
Object.assign(A, {
  kxHome: function () { kxCloseAll(1); KIT.tab = 'home'; S.view = 'kit'; S.cur = null; render(); window.scrollTo(0, 0); var h = $('#kx h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } },
  kxOpen: function (v) {
    if (v === 'tst') return kxOpenDlg('كارت رأي', kxRevHtml());
    if (!kxHas(v)) return; kxCloseAll(1); KIT.tab = v; S.view = 'kit'; S.cur = null; render(); window.scrollTo(0, 0); var h = $('#kx .kithd h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  },
  kxRev: function (v) { kxCloseAll(1); K2.tst = { key: v, tags: '', city: '', photo: false }; KIT.tab = 'tst'; render(); window.scrollTo(0, 0); },
  kxPick: function () { kxOpenDlg('اختار نوع التصميم', kxPickHtml()); },
  kxClose: function () { kxCloseAll(); },
  kxFil: function (v) { KX.f = +v || 0; var g = $('#kx .kxwrap'); if (!g) return; g.innerHTML = kxLanding(); var b = $('#kx .kxfil [data-v="' + KX.f + '"]'); if (b) b.focus(); },
  kxMenu: function (v) {
    if (v === '1') { KX.ret = document.activeElement; document.body.classList.add('kxdrawer'); var mb = $('.kxmenub'); if (mb) mb.setAttribute('aria-expanded', 'true'); var f = $('#kxside .kxnb.on') || $('#kxside button'); if (f) f.focus(); }
    else kxCloseAll();
  },
  kxFollow: function () { kxCloseAll(1); A.home(); if (A.tdFollow) A.tdFollow(); }
});
document.addEventListener('keydown', function (e) {
  if (S.view !== 'kit' || !document.body.classList.contains('kx')) return;
  var ov = $('#kxov'), dlg = ov && !ov.hidden, menu = document.body.classList.contains('kxdrawer');
  if (e.key === 'Escape' && (dlg || menu)) { e.preventDefault(); kxCloseAll(); return; }
  if (e.key !== 'Tab' || !(dlg || menu)) return;
  var L = kxFocusables(dlg ? ov.querySelector('.kxdlg') : $('#kxside')); if (!L.length) return;
  var a = L[0], z = L[L.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  else if (L.indexOf(document.activeElement) < 0) { e.preventDefault(); a.focus(); }
});
document.addEventListener('click', function (e) { var ov = $('#kxov'); if (ov && !ov.hidden && e.target === ov) kxCloseAll(); });
// ---- الربط بالبرنامج: صفحة القسم داخل <main>، وغلاف البرنامج العام يُخفى في هذا القسم وحده
if (KIT.tab === 'id') KIT.tab = 'home';
(function (f) { main0 = function () {
  var on = S.view === 'kit'; document.body.classList.toggle('kx', on); if (!on) document.body.classList.remove('kxdrawer', 'kxlock');
  if (on) { $('main').innerHTML = kxPage(); if (KIT.tab !== 'home') kitHydrate(); return; }
  return f.apply(this, arguments);
}; })(main0);
(function (f) { A.kit = function (v) { if (!v) KIT.tab = 'home'; return f.apply(this, arguments); }; })(A.kit);
