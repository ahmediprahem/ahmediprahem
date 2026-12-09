// ================= 2.53 «الإبداع والسوشيال»: صفحة دخول القسم داخل غلاف البرنامج نفسه (الرأس والقائمة والشريط السفلي)
// الترتيب: عنوان «ماذا ستصمم اليوم؟»، بحث، «متابعة التصميم» (آخر ما فتحته)، «بدء التصميم» بأيقونات ملونة، وزر «إنشاء تصميم» بجوار عنوانه (لا زر عائم، حتى لا يزاحم «المساعد» و«مهامي»).
// ألوان وخطوط «زنها» من رموز الثيم (--c-*)، فتتبع النهاري والليلي. المحررات (kit_ui.js وkit_ui2.js) كما هي.
var KX = { q: '', ret: null };
var KX_P = { grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z', palette: 'M20 13q-5-2-5 2t-4 6A9 9 0 1 1 21 11q0 2-1 2z M7 10h.1m4-4h.1m5 2h.1', cert: 'M3 4h18v13h-6M8 17H3z M7 8h10 M15 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M10 18l-1 4 3-2 3 2-1-4', award: 'm12 3 2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z', quote: 'M3 5h18v12H9l-5 4v-4H3z M7 9h10m-10 4h7', compare: 'M2 5h8v14H2z M14 5h8v14h-8z', leaf: 'M4 18Q1 4 20 3q1 16-13 15 M3 21l12-12', food: 'M4 3v6q3 4 6 0V3 M7 3v18 M20 3q-6 2-6 10h6 M20 3v18', chart: 'M3 3v18h18 M7 17v-4m5 4V9m5 8V5', poll: 'M4 4h16v16H4z M8 9h8m-8 5h5', userplus: 'M14 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 21q1-7 8-7 4 0 6 3 M19 8v6m-3-3h6', star: 'M3 5h18v12H9l-5 4v-4H3z M12 7l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z', search: 'M16 16l5 5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0', plus: 'M12 4v16M4 12h16', x: 'm6 6 12 12M18 6 6 18', back: 'M5 12h14m-6-6 6 6-6 6', more: 'M5 12h.1M12 12h.1M19 12h.1', arrow: 'M19 12H5m6-6-6 6 6 6' };
function kxI(k, c) { return '<svg aria-hidden="true" class="kxi' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24"><path d="' + KX_P[k] + '"/></svg>'; }
// [الاسم، الوصف، الأيقونة، لون البلاطة (0..5)، تبويب المحرر في KIT.tab] بترتيب «بدء التصميم»
var KX_TOOLS = [
  ['مكتبة القوالب', '١٠٠ قالب سوشيال تعدّلها وتصدّرها في دقايق.', 'grid', 1, 'lib'],
  ['كارت إنجاز', 'احتفل بخطوة جديدة في رحلة المتابعة.', 'award', 0, 'card'],
  ['شهادة تقدير', 'شهادة باسم العميل وتوقيع الأخصائي.', 'cert', 3, 'cert'],
  ['وصفة من البنك', 'وجبة واحدة في بوست أو كاروسيل.', 'food', 2, 'rcp'],
  ['كارت رأي', 'رأي وافق صاحبه على نشره.', 'star', 4, 'tst'],
  ['قبل وبعد', 'صورتان وقياسات من زيارتين محددتين.', 'compare', 1, 'ba'],
  ['انتصار بعيد عن الميزان', 'قصة عن عادة أو إنجاز يختاره العميل.', 'leaf', 5, 'nsv'],
  ['حصاد الشهر', 'أرقام مجمّعة من نشاط العيادة.', 'chart', 0, 'mon'],
  ['ستوري تفاعلي', 'تصويت أو خرافة وحقيقة.', 'poll', 3, 'st'],
  ['آراء العملاء', 'راجع التقييمات وحوّل الرأي المأذون لكارت.', 'quote', 4, 'rev'],
  ['عميل من خارج النظام', 'أضف مصدرًا وصورًا وموافقة للنشر.', 'userplus', 1, 'pp'],
  ['هوية العيادة', 'الشعار والألوان المعتمدة لتصميماتك.', 'palette', 2, 'id']];
function kxTool(t) { return KX_TOOLS.filter(function (r) { return r[4] === t; })[0]; }
function kxToolName(t) { var x = kxTool(t); return x ? x[0] : ''; }
function kxHas(t) { return t === 'lib' || t === 'id' || t === 'cert' || t === 'card' || t === 'rev' || (typeof K2_TABS !== 'undefined' && K2_TABS.some(function (r) { return r[0] === t; })); }
function kxTile(t, big) { return '<span class="kxtile kxc' + t[3] + (big ? ' kxbig' : '') + '">' + kxI(t[2]) + '</span>'; }
// ---- «متابعة التصميم»: آخر الأدوات التي فتحتها على هذا الجهاز (اسم الأداة والوقت فقط، بلا بيانات عملاء)
function kxRecent() { try { var L = JSON.parse(localStorage.getItem('kx_recent') || '[]'); return Array.isArray(L) ? L.filter(function (r) { return r && kxTool(r.t) && r.t !== 'tst'; }) : []; } catch (e) { return []; } }
function kxTouch(t) { if (!kxTool(t) || t === 'tst' || t === 'home') return; var L = kxRecent().filter(function (r) { return r.t !== t; }); L.unshift({ t: t, at: Date.now() }); try { localStorage.setItem('kx_recent', JSON.stringify(L.slice(0, 8))); } catch (e) {} }
function kxAgo(ms) { var m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 1 ? 'الآن' : m < 60 ? 'من ' + m + ' دقيقة' : m < 1440 ? 'من ' + Math.round(m / 60) + ' ساعة' : 'من ' + Math.round(m / 1440) + ' يوم'; }
function kxRecentHtml(all) {
  var L = kxRecent(); if (!L.length) return '';
  return '<section class="kxsec" aria-labelledby="kxrh"><div class="kxsh"><h2 id="kxrh">متابعة التصميم</h2>' + (L.length > 3 ? '<button type="button" class="kxall" data-a="kxAll" aria-expanded="' + !!all + '">' + (all ? 'عرض أقل' : 'عرض الكل') + '</button>' : '') + '</div>'
    + '<div class="kxrow' + (all ? ' kxwrapall' : '') + '">' + L.slice(0, all ? 8 : 4).map(function (r) { var t = kxTool(r.t);
      return '<div class="kxrc"><button type="button" class="kxrcb" data-a="kxOpen" data-v="' + r.t + '"><span class="kxprev kxc' + t[3] + '">' + kxI(t[2]) + '</span><strong>' + t[0] + '</strong><small>' + kxAgo(r.at) + '</small></button>'
        + '<button type="button" class="kxdots" data-a="kxForget" data-v="' + r.t + '" aria-label="إزالة «' + t[0] + '» من متابعة التصميم" title="إزالة من القائمة">' + kxI('x') + '</button></div>'; }).join('') + '</div></section>';
}
function kxStartHtml() {
  var q = KX.q.trim(), L = KX_TOOLS.filter(function (t) { return !q || (t[0] + ' ' + t[1]).indexOf(q) >= 0; });
  return '<section class="kxsec" aria-labelledby="kxsh2"><div class="kxsh"><h2 id="kxsh2">' + (q ? 'نتائج البحث' : 'بدء التصميم') + '</h2>' + (q ? '' : '<button type="button" class="kxnew" data-a="kxPick">' + kxI('plus') + 'إنشاء تصميم</button>') + '</div>'
    + (L.length ? '<div class="kxapps">' + L.map(function (t) { var ok = kxHas(t[4]);
      return '<button type="button" class="kxapp"' + (ok ? ' data-a="kxOpen" data-v="' + t[4] + '"' : ' disabled aria-disabled="true"') + ' title="' + esc(t[1]) + '">' + kxTile(t, 1) + '<span>' + t[0] + '</span>' + (ok ? '' : '<small class="kxsoon">قريبًا</small>') + '</button>'; }).join('') + '</div>'
      : '<p class="kxnone">مفيش أداة بالاسم ده. جرّب «كارت» أو «وصفة» أو «شهادة».</p>') + '</section>';
}
function kxBody(all) { return (KX.q.trim() ? '' : kxRecentHtml(all)) + kxStartHtml(); }
function kxLanding() {
  return '<div class="kxtop"><h1>ماذا ستصمم اليوم؟</h1><label class="kxsearch">' + kxI('search') + '<input id="kxq" type="search" autocomplete="off" aria-label="ابحث في أدوات التصميم" placeholder="ما الذي ترغب في إنشائه؟" value="' + esc(KX.q) + '"></label></div>'
    + '<div id="kxbody">' + kxBody() + '</div>';
}
function kxEditor() {
  if (KIT.tab === 'lib') return '<div class="kxback"><button type="button" class="kxbk" data-a="kxHome">' + kxI('back') + 'كل أدوات الإبداع</button></div>' + socLibPage();
  return '<div class="kxback"><button type="button" class="kxbk" data-a="kxHome">' + kxI('back') + 'كل أدوات الإبداع</button></div>' + kitPage();
}
function kxPage() {
  var home = !KIT.tab || KIT.tab === 'home';
  return '<div id="kx" class="kx" dir="rtl" data-tool="' + esc(home ? 'home' : KIT.tab) + '">' + (home ? kxLanding() : kxEditor())
    + '<div class="kxov" id="kxov" hidden><section class="kxdlg" role="dialog" aria-modal="true" aria-labelledby="kxdt"><div class="kxdh"><h2 id="kxdt"></h2><button type="button" class="kxclose" data-a="kxClose" aria-label="إغلاق">' + kxI('x') + '</button></div><div id="kxch"></div></section></div></div>';
}
// ---- النوافذ: فتح، حبس التركيز، وإرجاعه للزر عند الإغلاق
function kxFocusables(root) { return [].filter.call(root.querySelectorAll('button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'), function (e) { return e.offsetParent !== null || e === document.activeElement; }); }
function kxOpenDlg(title, html) {
  var ov = $('#kxov'); if (!ov) return; if (ov.hidden) KX.ret = document.activeElement; $('#kxdt').textContent = title; $('#kxch').innerHTML = html; ov.hidden = false; document.body.classList.add('kxlock');
  var c = ov.querySelector('.kxclose'); if (c) c.focus();
}
function kxCloseAll(keep) {
  var ov = $('#kxov'), was = ov && !ov.hidden; if (ov) ov.hidden = true; document.body.classList.remove('kxlock');
  if (!keep && was) { var r = KX.ret; KX.ret = null; if (r && document.contains(r)) r.focus(); }
}
function kxPickHtml() { return KX_TOOLS.filter(function (t) { return t[4] !== 'id' && t[4] !== 'rev'; }).map(function (t) { var ok = kxHas(t[4]); return '<button type="button" class="kxitem"' + (ok ? ' data-a="kxOpen" data-v="' + t[4] + '"' : ' disabled aria-disabled="true"') + '>' + kxTile(t) + '<span><b>' + t[0] + '</b><small>' + t[1] + '</small></span>' + (ok ? kxI('arrow', 'kxarr') : '<small class="kxsoon">قريبًا</small>') + '</button>'; }).join(''); }
function kxRevHtml() {
  var L = typeof k2Reviews === 'function' ? k2Reviews() : [];
  if (!L.length) return '<div class="kxempty"><p>لسه مفيش رأي مأذون بنشره. لما عميل يقيّم كارت إنجاز ويوافق على النشر، أو تضيف رأي عميل من خارج النظام، هيظهر هنا.</p><button type="button" class="kxmain" data-a="kxOpen" data-v="rev">' + kxI('quote') + 'افتح آراء العملاء</button></div>';
  return '<p class="kxhint">اختار رأي وافق صاحبه على نشره:</p>' + L.map(function (r) { return '<button type="button" class="kxitem kxrv" data-a="kxRev" data-v="' + esc(r.key) + '">' + kxTile(kxTool('tst')) + '<span><b>' + '★'.repeat(Math.max(0, Math.min(5, r.stars | 0))) + ' ' + esc(r.who || '') + '</b><small>' + esc(String(r.text || '').slice(0, 70)) + '</small></span>' + kxI('arrow', 'kxarr') + '</button>'; }).join('');
}
function kxGo(t) { kxCloseAll(1); KIT.tab = t; S.view = 'kit'; S.cur = null; render(); window.scrollTo(0, 0); }
function kxRedraw(all) { var b = $('#kxbody'); if (b) b.innerHTML = kxBody(all); }
Object.assign(A, {
  kxHome: function () { kxGo('home'); var h = $('#kx h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } },
  kxOpen: function (v) {
    if (v === 'tst') return kxOpenDlg('كارت رأي', kxRevHtml());
    if (!kxHas(v)) return; kxTouch(v); kxGo(v); var h = $('#kx .kithd h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  },
  kxRev: function (v) { K2.tst = { key: v, tags: '', city: '', photo: false }; kxGo('tst'); },
  kxPick: function () { kxOpenDlg('إنشاء تصميم', kxPickHtml()); },
  kxClose: function () { kxCloseAll(); },
  kxAll: function () { kxRedraw(!$('#kx .kxwrapall')); var x = $('#kx .kxall'); if (x) x.focus(); },
  kxForget: function (v) { try { localStorage.setItem('kx_recent', JSON.stringify(kxRecent().filter(function (r) { return r.t !== v; }))); } catch (e) {} kxRedraw(!!$('#kx .kxwrapall')); var f = $('#kx .kxdots') || $('#kxq'); if (f) f.focus(); }
});
document.addEventListener('input', function (e) { if (e.target && e.target.id === 'kxq') { KX.q = e.target.value; kxRedraw(); } });
document.addEventListener('keydown', function (e) {
  if (S.view !== 'kit') return;
  var ov = $('#kxov'); if (!ov || ov.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); kxCloseAll(); return; }
  if (e.key !== 'Tab') return;
  var L = kxFocusables(ov.querySelector('.kxdlg')); if (!L.length) return;
  var a = L[0], z = L[L.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  else if (L.indexOf(document.activeElement) < 0) { e.preventDefault(); a.focus(); }
});
document.addEventListener('click', function (e) { var ov = $('#kxov'); if (ov && !ov.hidden && e.target === ov) kxCloseAll(); });
// ---- الربط بالبرنامج: الصفحة داخل <main> مع غلاف البرنامج العادي
if (KIT.tab === 'id') KIT.tab = 'home';
(function (f) { main0 = function () {
  var on = S.view === 'kit'; document.body.classList.toggle('kx', on); if (!on) document.body.classList.remove('kxlock');
  if (on) { $('main').innerHTML = kxPage(); if (KIT.tab === 'lib') socHydrate(); else if (KIT.tab !== 'home') kitHydrate(); return; }
  return f.apply(this, arguments);
}; })(main0);
(function (f) { A.kit = function (v) { if (!v) { KIT.tab = 'home'; KX.q = ''; } return f.apply(this, arguments); }; })(A.kit);
(function (f) { A.kitTab = function (v) { kxTouch(v); return f.apply(this, arguments); }; })(A.kitTab);       // تبويبات المحرر تحدّث «متابعة التصميم» أيضًا
