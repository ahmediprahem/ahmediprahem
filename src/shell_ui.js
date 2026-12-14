// ================= هيكل الواجهة في الثيم الزجاجي (يُدمج داخل app.js عند /*SHELLUI*/)
// 0.94: التنقل خمسة أقسام: اليوم | العملاء | شات زنها (ومعها طلبات زنها) | المكتبة (بنك الوجبات، الخطط الجاهزة، التثقيف) | الإدارة (المواعيد، الاشتراكات، الإعدادات).
// شريط جانبي على الويب، وشريط سفلي على الجوال (اليوم، العملاء، شات زنها، المكتبة، المزيد). «العملاء» صفحة (قائمة + بحث + زر واحد «عميل جديد»)، وأدوات الإدارة والنسخ داخل الإعدادات.
// لا يتغير أي منطق: نفس الإجراءات (data-a) ونفس المعرّفات (#q #lst #imp #impc)؛ تتغير الأماكن والتسميات والترتيب فقط.
var IC = function (n) { return window.HIcon ? HIcon.svg(n) : ''; };
function railBtn(a, icon, label, on, badge) { return '<button class="sec sidebtn' + (on ? ' on' : '') + '" data-a="' + a + '" title="' + label + '"' + (on ? ' aria-current="page"' : '') + '>' + IC(icon) + '<span>' + label + '</span>' + (badge ? '<em class="hxnb"></em>' : '') + '</button>'; }
function navIs() {                                               // أي قسم من الخمسة نشط الآن
  var v = S.view, c = v === 'client';
  var gen = v === 'gen' || (c && !!S.cur && S.tab === 'gen');      // 1.25: «توليد الخطة» في الشريط السفلي (قرار المالك)
  return { today: c && !S.cur, gen: gen, clients: !gen && (v === 'clients' || (c && !!S.cur)), chat: v === 'chat' || v === 'hx', lib: v === 'bank' || v === 'ready' || v === 'lib' || v === 'feed' || v === 'kit', admin: v === 'appts' || v === 'subs' || v === 'settings' || v === 'users' || v === 'more' };
}
function navCounts() {                                           // أعداد ما ينتظر الأخصائي (للشارات ولملخص «اليوم»)
  var st = (typeof HX !== 'undefined' && HX && HX.st) || null, rq = st && st.reqs ? Object.keys(st.reqs).map(function (k) { return st.reqs[k]; }) : [];
  var req = rq.filter(function (q) { return q.st === 'new'; }).length, rmsg = rq.reduce(function (a, q) { return a + (q.unread || 0); }, 0);
  return { appt: typeof wkTodayCount === 'function' ? wkTodayCount() : 0, req: req, reqAll: req + rmsg, chat: typeof chUnread === 'function' ? chUnread() : 0,
    subs: typeof sbState === 'function' ? S.clients.filter(function (c) { var k = sbState(c)[0]; return k === 'soon' || k === 'last' || k === 'expired'; }).length : 0 };
}
function navBadge() {                                            // شارة «شات زنها» = الرسائل غير المقروءة + طلبات التسجيل الجديدة (الطلبات صارت داخل القسم)
  var n = navCounts(), set = function (sel, v) { [].forEach.call(document.querySelectorAll(sel), function (b) { b.textContent = v || ''; b.style.display = v ? '' : 'none'; }); };
  set('.rail [data-a="zchat"] em, #tabbar [data-v="zchat"] em', n.chat + n.reqAll); set('.secnav [data-v="zchat"] em', n.chat); set('.secnav [data-v="hxv"] em', n.reqAll);
}
function glassSide() {
  var n = navIs(); document.body.classList.add('clx'); document.body.classList.remove('menu'); if (n.lib) S.libTab = S.view === 'lib' ? 'ready' : S.view;
  $('aside').innerHTML = '<nav class="rail" aria-label="التنقل">'
    + railBtn('home', 'sunrise', 'اليوم', n.today)
    + railBtn('clients', 'users', 'العملاء', n.clients).replace('</span></button>', '</span><i class="rcnt">' + S.clients.length + '</i></button>')
    + railBtn('genTab', 'sparkles', 'توليد الخطة', S.view === 'gen')
    + railBtn('zchat', 'message', 'شات زنها', n.chat, 1)
    + railBtn('zforms', 'file', 'استبيان زنها', S.view === 'zforms')      /* 1.99 */
    + '<div class="rgrp" role="group" aria-label="المكتبة"><small class="rgl">المكتبة</small>' + railBtn('bank', 'utensils', 'بنك الوجبات', S.view === 'bank') + railBtn('ready', 'layers', 'الخطط الجاهزة', S.view === 'ready' || S.view === 'lib') + railBtn('feed', 'megaphone', 'التثقيف', S.view === 'feed', 1) + railBtn('kit', 'sparkles', 'الإبداع والسوشيال', S.view === 'kit') + railBtn('ncOpen', 'cup', 'Nutrition Coffee', false) + '</div>'
    + '<div class="rgrp" role="group" aria-label="الإدارة"><small class="rgl">الإدارة</small>' + railBtn('appts', 'calendar', 'المواعيد', S.view === 'appts', 1) + railBtn('subs', 'card', 'الاشتراكات', S.view === 'subs', 1) + railBtn('settings', 'settings', 'الإعدادات', S.view === 'settings' || S.view === 'users') + '</div>'
    + '<input type="file" id="impc" accept=".json" class="hide"><input type="file" id="imp" accept=".json" class="hide"></nav>';
  tabbar(); navBadge();
}
function tabbar() {                                                // شريط سفلي للجوال (يظهر بالـ CSS على الشاشات الصغيرة في الثيم الزجاجي فقط)
  var t = $('#tabbar'); if (!t) { t = document.createElement('nav'); t.id = 'tabbar'; t.setAttribute('aria-label', 'التنقل السريع'); document.body.appendChild(t); }
  var n = navIs(), it = function (a, icon, label, on, badge) { return '<button data-a="nav" data-v="' + a + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + IC(icon) + '<span>' + label + '</span>' + (badge ? '<em class="hxnb"></em>' : '') + '</button>'; };
  t.innerHTML = it('home', 'sunrise', 'اليوم', n.today) + it('clients', 'users', 'العملاء', n.clients) + it('genTab', 'sparkles', 'توليد الخطة', n.gen) + it('zchat', 'message', 'شات زنها', n.chat, 1) + it('more', 'more', 'المزيد', n.admin || n.lib);      // 1.25: «المكتبة» انتقلت إلى «المزيد» (قرار المالك)
}
function firstName() { return String(CFG.userLabel || '').replace(/^المدير:\s*/, '').trim(); }
function bakAge() { var t = 0; try { t = +localStorage.getItem('hissa_lastbak') || 0; } catch (e) { } return t ? Math.floor((Date.now() - t) / 864e5) : -1; }
function bakCard() {
  var d = bakAge(), snz = 0; try { snz = +localStorage.getItem('hissa_baksnooze') || 0; } catch (e) { }
  if (!S.clients.length || (typeof VT !== 'undefined' && VT.st && VT.st.on) || (d >= 0 && d < 7) || snz > Date.now()) return '';
  return '<div class="ucard bakrem"><b>💾 ' + (d < 0 ? 'لم تأخذ نسخة احتياطية بعد' : 'آخر نسخة احتياطية منذ ' + d + ' يوماً') + '</b><p class="small">بيانات ' + S.clients.length + ' عميل محفوظة في هذا المتصفح فقط؛ مسح بيانات المتصفح يضيّعها.</p><p><button class="sm" data-a="export">نسخة احتياطية الآن</button> <button class="sec sm" data-a="bakLater">ذكّرني بعد 3 أيام</button></p></div>';
}
A.bakLater = function () { try { localStorage.setItem('hissa_baksnooze', String(Date.now() + 3 * 864e5)); } catch (e) { } main(); };
(function (f) { A.export = function () { var r = f.apply(this, arguments); setTimeout(function () { if (S.view === 'client' && !S.cur) main(); }, 300); return r; }; })(A.export);
function initial(n) { n = String(n || '').trim(); return n ? n.charAt(0) : '؟'; }
// ---- زر «عميل جديد» الواحد (1.90، طلب المالك): ينشئ العميل مباشرة؛ النظام (الحصص أو الجرامات) يُختار داخل الملف في «2. اختر النظام»
function newMenu() { return '<button class="newb newm" data-a="new" data-v="ex">' + IC('plus') + '<span>عميل جديد</span></button>'; }
// ---- 1.36 «اليوم» بهوية زنها الموحدة (الاجتماع 11، قرارات المالك): ترحيب، 8 مؤشرات، أولويات اليوم، آخر العملاء، ومنطقة سياق (مواعيد اليوم، طلبات «زنها»، النسخ الاحتياطي).
// عرض فقط: نفس البيانات ونفس الإجراءات (data-a) ونفس الأسماء التي تعتمد عليها الاختبارات (.tdh .tdks .tdk .wktodo .wkit .recent .cl .bakrem). التخطيط بحسب عرض الصفحة نفسها (container queries في theme_home.css)
function tdStat(a, icon, n, label, tone, info) { return '<button class="tdk zhs' + (info ? ' zinfo' + (n ? '' : ' zero') : n ? ' has' : ' zero') + (tone ? ' t-' + tone : '') + '" data-a="' + a + '" title="' + label + '"><span class="zhk">' + IC(icon) + '<small>' + label + '</small></span><b>' + n + '</b></button>'; }
function zhName() { var n = (typeof HX !== 'undefined' && HX && HX.st && HX.st.name) || firstName(); return String(n || '').trim(); }      // الاسم الذي يراه العملاء في «زنها»، وإلا اسم الحساب
function zhActivePlans() { return S.clients.filter(function (c) { return planOf(c).has; }).length; }      // «الخطط النشطة» = كل عميل له خطة حالية بحسب planOf، بغض النظر عن الاشتراك (قرار المالك)
function zhFollowToday() { var t = wkDay(), n = 0; S.clients.forEach(function (c) { (c.appts || []).forEach(function (a) { if (a.d === t && !a.st && (a.type || 'متابعة') === 'متابعة') n++; }); }); return n; }      // «متابعات اليوم» = مواعيد اليوم من نوع «متابعة» (بلا نوع = متابعة كالسلوك الحالي) ولم تُحسم بعد
function zhTodayAppts() { var t = wkDay(), out = []; S.clients.forEach(function (c) { (c.appts || []).forEach(function (a) { if (a.d === t && !a.st) out.push({ c: c, a: a }); }); }); return out.sort(function (x, y) { return String(x.a.t || '').localeCompare(String(y.a.t || '')); }); }
function zhLast(c) {                                                // آخر نشاط من بيانات موجودة: الموعد القادم، وإلا آخر تسجيل في «زنها»
  var up = (c.appts || []).filter(function (a) { return !a.st && a.d >= wkDay(); }).sort(function (a, b) { return (a.d + (a.t || '')).localeCompare(b.d + (b.t || '')); })[0];
  if (up) return 'موعد ' + (up.d === wkDay() ? 'اليوم' : wkDate(up.d)) + (up.t ? ' ' + up.t : '');
  var ks = c.hx ? Object.keys(c.hx.logs || {}).sort() : []; if (ks.length) { var k = ks[ks.length - 1], d = Math.round((new Date(wkDay() + 'T12:00') - new Date(k + 'T12:00')) / 864e5); return d <= 0 ? 'سجّل اليوم في «زنها»' : 'آخر تسجيل قبل ' + d + (d === 1 ? ' يوم' : ' أيام'); }
  return '';
}
function zhPlanChip(c) { var po = planOf(c); return !po.has ? '<span class="zchip zc-no">بلا خطة</span>' : c.hx && c.hx.planV ? '<span class="zchip zc-sent">أُرسلت لزنها</span>' : '<span class="zchip zc-ok">له خطة</span>'; }
function zhBackup() {                                               // التحذير كما هو حين يستحق (bakCard)، وإلا سطر حالة صغير
  var w = bakCard(); if (w) return w; if (!S.clients.length) return ''; var d = bakAge(), vt = typeof VT !== 'undefined' && VT.st && VT.st.on;
  return '<div class="zhbk ok" role="status"><span class="zhbi">' + IC('save') + '</span><div><b>' + (vt ? 'النسخ الاحتياطي التلقائي مفعّل' : d >= 0 ? 'آخر نسخة احتياطية منذ ' + (d ? d + (d === 1 ? ' يوم' : ' أيام') : 'اليوم') : 'النسخ الاحتياطي') + '</b><small>بيانات ' + S.clients.length + ' عميل</small></div><button class="sec sm" data-a="export">نسخة احتياطية الآن</button></div>';
}
function zhWarm(n, fu) { var a = n.appt, m = n.chat; return a || m ? 'عندك ' + (a ? a + (a === 1 ? ' موعد' : ' مواعيد') : '') + (a && m ? ' و' : '') + (m ? m + (m === 1 ? ' رسالة' : ' رسائل') : '') + ' اليوم. يوم موفق 🌿' : 'يوم هادئ… فرصة لمراجعة خطط عملائك 🌿'; }
// ---- 1.47 «نبض اليوم» (مستوحى من Insights في Apple Health 2026 ولوحة Healthie وحلقات Apple Fitness): جملة واحدة تلخّص اليوم،
// و«التالي الآن» بإجراء واحد، وحلقتان لصحة العيادة (تغطية الخطط، المتابعات في موعدها) ومواعيد اليوم المنجزة. الأرقام من البيانات نفسها بلا تقدير
function zhRing(v, label, sub, tone) {
  var r = 26, C = 2 * Math.PI * r, f = v == null ? 0 : Math.max(0, Math.min(1, v)), pct = v == null ? '—' : Math.round(f * 100) + '٪';
  return '<div class="zhring t-' + tone + '"><svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle class="rb" cx="32" cy="32" r="' + r + '"/>' + (f > 0 ? '<circle class="rf" cx="32" cy="32" r="' + r + '" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 32 32)"/>' : '') + '</svg>'
    + '<span class="zrt"><b>' + pct + '</b><small>' + label + '</small><em>' + sub + '</em></span></div>';
}
function zhNext(cs, n) {
  var now = new Date(), hm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2), ap = zhTodayAppts(), nx = ap.filter(function (x) { return !x.a.t || x.a.t >= hm; })[0];
  if (nx) return { k: 'calendar', t: 'التالي: ' + (nx.a.t ? nx.a.t + ' — ' : '') + (nx.a.type || 'متابعة'), d: nx.c.name || nx.c.code, a: 'wkOpen', v: nx.c.code, b: 'افتح الملف' };
  if (n.req) return { k: 'inbox', t: n.req === 1 ? 'طلب تسجيل جديد من «زنها»' : n.req + ' طلبات تسجيل جديدة', d: 'راجعها واعتمد العميل', a: 'hxv', v: '', b: 'راجع الطلبات' };
  if (n.chat) return { k: 'chat', t: n.chat === 1 ? 'رسالة لم تُقرأ' : n.chat + ' رسائل لم تُقرأ', d: 'من عملائك في «زنها»', a: 'zchat', v: '', b: 'افتح المحادثات' };
  var np = cs.filter(function (c) { return !planOf(c).has; })[0];
  if (np) return { k: 'sparkles', t: 'عميل بلا خطة', d: np.name || np.code, a: 'pick', v: np.code, b: 'ابنِ خطته' };
  return null;
}
function zhPulse(cs, withPlan, fol, n, fu) {
  var parts = [], t = wkDay(), done = 0, tot = 0;
  if (n.appt) parts.push(n.appt + (n.appt === 1 ? ' موعد' : ' مواعيد')); if (n.chat) parts.push(n.chat + (n.chat === 1 ? ' رسالة' : ' رسائل') + ' لم تُقرأ'); if (n.req) parts.push(n.req + (n.req === 1 ? ' طلب تسجيل' : ' طلبات تسجيل'));
  if (fol) parts.push(fol + (fol === 1 ? ' متابعة مستحقة' : ' متابعات مستحقة')); if (n.subs) parts.push(n.subs + (n.subs === 1 ? ' اشتراك للتجديد' : ' اشتراكات للتجديد'));
  S.clients.forEach(function (c) { (c.appts || []).forEach(function (a) { if (a.d === t) { tot++; if (a.st) done++; } }); });
  var nx = zhNext(cs, n), N = cs.length || 1;
  return '<section class="zhpulse" aria-label="نبض اليوم"><div class="zhins"><span class="zhey">ملخص يومك</span><p class="zhsent">' + (parts.length ? 'ينتظرك اليوم: ' + parts.join('، ') + '.' : 'لا شيء ينتظرك الآن؛ وقت مناسب لمراجعة خطط عملائك.') + '</p>'
    + (nx ? '<button class="zhnext" data-a="' + nx.a + '"' + (nx.v ? ' data-v="' + esc(nx.v) + '"' : '') + '><span class="zni">' + IC(nx.k) + '</span><span class="znt"><b>' + esc(nx.t) + '</b><small>' + esc(nx.d) + '</small></span><span class="znb">' + nx.b + ' ‹</span></button>' : '') + '</div>'
    + '<div class="zhrings" role="group" aria-label="صحة العيادة">' + zhRing(cs.length ? withPlan / N : null, 'تغطية الخطط', withPlan + ' من ' + cs.length + ' عميل', 'mint')
    + zhRing(cs.length ? (cs.length - fol) / N : null, 'المتابعات في موعدها', fol ? fol + ' متأخرة' : 'لا متأخرات', 'sky')
    + zhRing(tot ? done / tot : null, 'مواعيد اليوم', tot ? done + ' من ' + tot + ' أُنجزت' : 'لا مواعيد اليوم', 'warn') + '</div></section>';
}
function homeGlass() {
  var cs = S.clients.slice().sort(function (a, b) { return (b.updated || b.created) - (a.updated || a.created); }), withPlan = zhActivePlans(), ath = cs.filter(function (c) { return c.kind === 'athlete'; }).length;
  var n = navCounts(), fol = wkItems().filter(function (i) { return /:follow$/.test(i.key); }).length, fu = zhFollowToday(), name = zhName();
  var dt = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  var zz = window.Zizo && S.settings && S.settings.zzOn ? '<span class="zhzz" aria-hidden="true">' + Zizo.svg({ coat: 1, wave: 1, mouth: 'smile' }) + '</span>' : '';
  var recent = cs.slice(0, 6).map(function (c) { var last = zhLast(c); return '<div class="cl zhrow" data-a="pick" data-v="' + c.code + '" role="button" tabindex="0"><span class="cav">' + esc(initial(c.name)) + '</span><span class="zhrt"><b>' + esc(c.name || '(بلا اسم)') + '</b><small>' + c.code + (c.phone ? ' • ' + esc(c.phone) : '') + (last ? ' • ' + esc(last) : '') + '</small></span>' + zhPlanChip(c) + '</div>'; }).join('');
  var ap = zhTodayAppts(), rq = (typeof HX !== 'undefined' && HX.st && HX.st.reqs) ? Object.keys(HX.st.reqs).map(function (k) { return HX.st.reqs[k]; }).filter(function (q) { return q.st === 'new'; }) : [];
  var ctx = '<aside class="zhctx" aria-label="سياق اليوم">' + zsCard()
    + '<section class="zhcard"><div class="zhh"><h3>' + IC('calendar') + ' مواعيد اليوم</h3><button class="link" data-a="appts">كل المواعيد</button></div>'
    + (ap.length ? '<ul class="zhap">' + ap.slice(0, 6).map(function (x) { return '<li><button data-a="wkOpen" data-v="' + x.c.code + '"><time>' + esc(x.a.t || '—') + '</time><span><b>' + esc(x.c.name || x.c.code) + '</b><small>' + esc(x.a.type || 'متابعة') + '</small></span></button></li>'; }).join('') + '</ul>' : '<p class="small zhnone">لا مواعيد اليوم.</p>') + '</section>'
    + (rq.length ? '<section class="zhcard"><div class="zhh"><h3>' + IC('inbox') + ' طلبات «زنها» الجديدة <em class="hxnb">' + rq.length + '</em></h3><button class="link" data-a="hxv">راجع الطلبات</button></div><ul class="zhap">' + rq.slice(0, 4).map(function (q) { var it = q.intake || {}; return '<li><button data-a="hxv"><time>جديد</time><span><b>' + esc(it.name || q.label || 'طلب تسجيل') + '</b><small>تسجيل جديد من رابط الدعوة</small></span></button></li>'; }).join('') + '</ul></section>' : '')
    + zhBackup() + '</aside>';
  return '<div class="home ghome today zh">'
    + '<div class="tdh zhw"><div class="zhwt"><h2>أهلاً' + (name ? '، ' + esc(name) : '') + '</h2><p class="tdhi"><span class="zhd">' + esc(dt) + '</span>' + (cs.length || n.req ? '' : ' • ' + zhWarm(n, fu)) + '</p></div>'
    + zz + '</div>' + (typeof ncArtCard === 'function' ? ncArtCard() : '')      // 3.00: لوحة «مقالات زنها» تحت الترحيب. 1.50: أُزيلت أزرار «عميل جديد/توليد خطة/موعد» — زر «＋» في الترويسة يفتح نفس القائمة
    + (cs.length || n.req ? zhPulse(cs, withPlan, fol, n, fu) + '<div class="tdks zhst zhchips" role="group" aria-label="ملخص العمل">' + tdStat('clients', 'users', cs.length, 'إجمالي العملاء', '', 1) + tdStat('appts', 'repeat', fu, 'متابعات اليوم', '', 1) + tdStat('clients', 'file', withPlan, 'الخطط النشطة', '', 1)
      + tdStat('hxv', 'inbox', n.req, 'طلبات تسجيل جديدة', 'a') + tdStat('tdFollow', 'repeat', fol, 'متابعات مستحقة') + '</div>' : '')      // 1.50: حُذفت «رسائل غير مقروءة» (شارة الجرس وشات زنها)، «مواعيد اليوم» (الحلقة وبطاقة المواعيد)، «اشتراكات للتجديد» (بطاقة الاشتراكات)
    + (cs.length ? '<div class="zhcols"><div class="zhmain">' + wkToday()
      + zaCard() + '</div>'      // 1.48: «آخر نشاطات العملاء» بدل «آخر العملاء» (طلب المالك)
       + ctx + '</div>'
      : wkToday() + '<div class="ucard tdempty zhcard"><h3>ابدأ بأول عميل</h3><p class="small">أضف عميلاً لتبني خطته، وستظهر هنا مواعيده ورسائله ومتابعاته.</p>' + newMenu() + '</div>' + zhBackup())
    + (typeof ncHomeCard === 'function' ? ncHomeCard() : '') + vtHomeCard() + proInstCard() + appCard() + '</div>';      // 2.63 تعريف «نيوترشن كوفي»
}
// ---- «العملاء»: القائمة والبحث وزر واحد «عميل جديد» (على الويب البحث في الترويسة، وعلى الجوال حقل الصفحة نفسه)
function clPage() {
  var q = ($('#hq') || {}).value || '';
  return '<div class="clpage"><div class="hxtop"><h2>العملاء <span class="cnt">' + S.clients.length + '</span></h2>' + newMenu() + '</div>'
    + '<label class="srch clq">' + IC('search') + '<input id="q" type="search" placeholder="بحث بالاسم أو الكود أو الجوال" value="' + esc(q) + '" aria-label="بحث في العملاء"></label>'
    + '<div id="lst">' + list() + '</div></div>';
}
// ---- «المزيد» (الجوال): ما لا مكان له في الشريط السفلي
function navRow(a, v, icon, t, d, badge) { return '<button class="mrow" data-a="' + a + '"' + (v ? ' data-v="' + v + '"' : '') + '><span class="mri">' + IC(icon) + '</span><span class="mrt"><b>' + t + '</b><small>' + d + '</small></span>' + (badge ? '<b class="hxnb">' + badge + '</b>' : '') + '</button>'; }
function morePage() {
  var n = navCounts(), left = CFG.exp ? Math.ceil((CFG.exp * 1000 - Date.now()) / 86400000) : null;
  return '<div class="morepage"><h2>المزيد</h2><p class="small">' + esc(CFG.userLabel || '') + (left !== null ? ' • ينتهي التفعيل بعد ' + left + ' يوم' : '') + '</p>'
    + '<div class="mrows">' + navRow('nav', 'library', 'book', 'المكتبة', 'بنك الوجبات والخطط الجاهزة والتثقيف') + navRow('zforms', '', 'file', 'استبيان زنها', 'الأسئلة التي يجيبها العميل في «زنها»') + navRow('appts', '', 'calendar', 'المواعيد', 'مواعيد اليوم والأسبوع والمتابعات', n.appt) + navRow('subs', '', 'card', 'الاشتراكات', 'المتبقي لكل عميل والمدفوعات والتمديد', n.subs) + navRow('nav', 'settings', 'settings', 'الإعدادات', 'البيانات الغذائية وزنها والمظهر والاستبيانات')
    + navRow('setTools', '', 'tool', 'النسخ الاحتياطي والأدوات', 'نسخة احتياطية واسترجاع واستيراد عميل' + (S.mode === 'admin' ? ' وأدوات الإدارة' : '')) + navRow('dtToggle', '', 'bot', 'المساعد', 'اطلب تعديل الخطة بالعربية واعتمد قبل التنفيذ') + '</div></div>';
}
// ---- «النسخ الاحتياطي والأدوات» داخل الإعدادات: ما كان أسفل القائمة الجانبية، بنفس الإجراءات ونفس شروط الظهور (أدوات الإدارة للمدير فقط)
function toolsPage() {
  var on = typeof VT !== 'undefined' && VT.st && VT.st.on;
  return '<h3>النسخ الاحتياطي والأدوات</h3><div class="ucard tools"><h3>النسخ الاحتياطي</h3><p class="small">البيانات محفوظة داخل هذا المتصفح فقط. خذ نسخة احتياطية دورياً.</p>'
    + '<div class="' + (on ? 'ok' : 'warn') + ' vtline">' + (on ? 'النسخ التلقائي مفعّل. آخر نسخة: ' + vtAgo(VT.st.last) : 'النسخ الاحتياطي التلقائي غير مفعّل.') + ' <button class="sec sm" data-a="vtOpen">' + (on ? 'إدارة النسخ التلقائي' : 'فعّل النسخ التلقائي') + '</button></div>'
    + '<div class="mrows">' + navRow('export', '', 'download', 'نسخة احتياطية', 'تنزيل ملف فيه كل العملاء وإصدارات خططهم') + navRow('import', '', 'upload', 'استرجاع', 'استرجاع من ملف نسخة احتياطية') + navRow('importClient', '', 'user', 'استيراد عميل جاهز', 'إضافة عميل من ملف عميل جاهز (JSON)') + '</div></div>'
    + (S.mode === 'admin' ? '<div class="ucard tools"><h3>أدوات الإدارة</h3><div class="mrows">' + navRow('users', '', 'users', 'المستخدمون والأجهزة', 'حسابات الأخصائيين وأجهزتهم') + navRow('exportUsers', '', 'package', 'تصدير نسخة المستخدمين', 'ملف نسخة الأخصائيين بإعداداتك الحالية') + navRow('exportSite', '', 'globe', 'تصدير موقع للنشر (ZIP)', 'موقع الأخصائيين جاهزاً للرفع') + '</div></div>' : '');
}
// ---- تبويبات داخل القسم: «شات زنها» (المحادثات | طلبات زنها) دائماً، و«المكتبة» على الجوال (لا شريط جانبي هناك)
function secNav() {
  var n = navIs(), v = S.view, t = function (to, label, on, badge) { return '<button class="' + (on ? 'on' : '') + '" data-a="nav" data-v="' + to + '"' + (on ? ' aria-current="page"' : '') + '>' + label + (badge ? ' <em class="hxnb"></em>' : '') + '</button>'; };
  if (n.chat) return '<nav class="tabs secnav" aria-label="شات زنها">' + t('zchat', 'المحادثات', v === 'chat', 1) + t('hxv', 'طلبات زنها', v === 'hx', 1) + '</nav>';
  if (n.lib) return '<nav class="tabs secnav seclib" aria-label="المكتبة">' + t('bank', 'بنك الوجبات', v === 'bank') + t('ready', 'الخطط الجاهزة', v === 'ready' || v === 'lib') + t('feed', 'التثقيف', v === 'feed') + t('kit', 'الإبداع والسوشيال', v === 'kit') + '<button data-a="ncOpen">Nutrition Coffee</button></nav>';
  if (v === 'users') return '<nav class="secnav secback" aria-label="رجوع"><button class="sec sm" data-a="setTools">› رجوع إلى الإعدادات</button></nav>';
  return '';
}
function secInject() {
  if (!isGlass()) return; var m = $('main'), h = secNav(); if (!m || !h || m.querySelector('.secnav')) return;
  var w = m.querySelector('.chwrap'), bar = w && w.querySelector('.chlbar'); if (bar) bar.insertAdjacentHTML('afterend', h); else m.insertAdjacentHTML('afterbegin', h);
  navBadge();
}
(function (f) {
  main0 = function () {
    if ((S.view === 'clients' || S.view === 'more') && !isGlass()) S.view = 'client';
    if (S.view === 'clients') { $('main').innerHTML = clPage(); return; }
    if (S.view === 'more') { $('main').innerHTML = morePage(); return; }
    return f.apply(this, arguments);
  };
})(main0);
(function (f) { main = function () { var r = f.apply(this, arguments); try { secInject(); } catch (e) { } try { if (isGlass() && $('#tabbar')) tabbar(); } catch (e) { } return r; }; })(main);      // 1.25: تمييز الشريط السفلي يتبع القسم الحالي (مثل «توليد الخطة» داخل ملف العميل)
Object.assign(A, {
  home: function () { S.view = 'client'; S.cur = null; document.body.classList.remove('menu'); render(); window.scrollTo(0, 0); },
  clients: function (v) {
    if (!isGlass()) return A.home(); S.view = 'clients'; S.cur = null; render(); window.scrollTo(0, 0);
    if (v === 'q') { var q = matchMedia('(max-width:900px)').matches ? $('#q') : $('#hq'); if (q) q.focus(); }
  },
  more: function () { if (!isGlass()) return A.home(); S.view = 'more'; S.cur = null; render(); window.scrollTo(0, 0); },
  setTools: function () { S.view = 'settings'; S.setTab = 'tools'; render(); window.scrollTo(0, 0); },
  tdFollow: function () { WK.all = true; main(); var w = $('.wktodo'); if (w && w.scrollIntoView) w.scrollIntoView({ block: 'start' }); },
  nav: function (v) {
    document.body.classList.remove('menu');
    if (v === 'home') return A.home();
    if (v === 'library') v = S.libTab || 'bank';
    if (v === 'settings' || v === 'bank' || v === 'ready' || v === 'lib') { S.view = v; render(); }
    else if (/^(clients|more|zchat|hxv|feed|appts|subs|genTab)$/.test(v) && A[v]) A[v]();
    window.scrollTo(0, 0);
  }
});
document.addEventListener('input', function (e) {                // بحث واحد: حقل الترويسة (الويب) وحقل صفحة «العملاء» (الجوال) قيمة واحدة، والكتابة من أي شاشة تفتح «العملاء»
  var t = e.target; if (!t || (t.id !== 'hq' && t.id !== 'q') || !isGlass()) return;
  var o = $(t.id === 'hq' ? '#q' : '#hq'); if (o) o.value = t.value;
  if (S.view !== 'clients') { S.view = 'clients'; S.cur = null; render(); } else DPApp.relist();
});
(function (f) { A.menu = function () { if (isGlass()) return A.more(); return f.apply(this, arguments); }; })(A.menu);
['pick', 'new', 'users'].forEach(function (k) {                // اختيار عميل أو صفحة يبدأ من أعلى الصفحة
  var f = A[k]; if (f) A[k] = function () { if (isGlass()) { document.body.classList.remove('menu'); window.scrollTo(0, 0); } return f.apply(this, arguments); };
});
(function (f) { hxRail = function () { var r = f.apply(this, arguments); navBadge(); return r; }; })(hxRail);   // بعد كل تحديث لشارات «زنها» و«الشات» تُحسب شارة القسم الموحّدة
(function (f) { chRail = function () { var r = f.apply(this, arguments); navBadge(); return r; }; })(chRail);
// ---- 0.47: قوائم شريط الخطة وقائمة «⋯» للصنف: تُغلق بعد الاختيار أو بالنقر خارجها
document.addEventListener('click', function (e) {
  var t = e.target, own = t.closest ? t.closest('details.tbm, details.im') : null;
  [].forEach.call(document.querySelectorAll('details.tbm[open], details.im[open]'), function (d) { if (d !== own) d.open = false; });
  if (own && t.closest('.tbp, .imx') && t.closest('button')) setTimeout(function () { own.open = false; }, 0);
}, true);
// ---- 0.47: أزرار رفع ملفات بالعربية بدل «Choose File / No file chosen» (الحقل الأصلي يبقى ويُخفى)
function fpkLabel(i) { var a = i.getAttribute('accept') || ''; return /^image/.test(a) ? '🖼 اختر صورة' : /^video/.test(a) ? '🎬 اختر فيديو' : '📎 اختر ملفاً'; }
function fpkWrap() {
  [].forEach.call(document.querySelectorAll('input[type=file]:not([hidden]):not(.hide):not([data-fpk])'), function (i) {
    var s = document.createElement('span'); i.setAttribute('data-fpk', '1'); i.classList.add('fpki'); s.className = 'fpk';
    s.innerHTML = '<button type="button" class="sec sm" data-fpkb>' + fpkLabel(i) + '</button> <small class="fpkn">لم يُختر ملف</small>';
    i.parentNode.insertBefore(s, i.nextSibling);
  });
}
if (window.MutationObserver && document.body) new MutationObserver(fpkWrap).observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-fpkb]'), i = b && b.parentNode.previousSibling; if (i && i.click) i.click(); });
document.addEventListener('change', function (e) {
  var i = e.target, n = i.getAttribute && i.getAttribute('data-fpk') && i.nextSibling && i.nextSibling.querySelector && i.nextSibling.querySelector('.fpkn');
  if (n) n.textContent = i.files && i.files.length ? (i.files.length > 1 ? i.files.length + ' ملفات' : i.files[0].name) : 'لم يُختر ملف';
}, true);
A.settings = function () { if (S.setTab === 'tools' && S.view !== 'settings') S.setTab = 'portions'; S.view = 'settings'; render(); window.scrollTo(0, 0); };     // 0.94: دائماً يفتح الإعدادات (لا تبديل)، و«الأدوات» وجهة عابرة
// ================= 1.42 صورة الملف الشخصي للأخصائي (طلب المالك): تُقص مربعة 256px JPEG وتُحفظ في S.settings.me.photo
// (إعدادات الأخصائي المشفّرة على جهازه، فتدخل النسخ الاحتياطية والمزامنة الخاصة به، ولا تصل إلى العملاء ولا «زنها»).
function mePhoto() { return (S.settings.me || {}).photo || ''; }
function meAv(cls) { var p = mePhoto(); return '<label class="cav meav' + (cls ? ' ' + cls : '') + (p ? ' has' : '') + '" title="' + (p ? 'غيّر صورتك' : 'أضف صورتك') + '">' + (p ? '<img src="' + p + '" alt="صورة ' + esc(firstName()) + '">' : esc(initial(firstName()))) + '<input type="file" accept="image/*" class="mefile" aria-label="صورة الملف الشخصي" hidden></label>'; }
function meCard() {
  var p = mePhoto();
  return '<div class="ucard mecard"><h3>' + IC('user') + ' الملف الشخصي</h3><div class="merow">' + meAv('lg') + '<div><b>' + esc(firstName() || '—') + '</b><p class="small">صورتك تظهر في الترويسة. مربعة 256×256، محفوظة على جهازك ضمن إعداداتك المشفّرة، ولا تُرسل للعملاء.</p>'
    + '<div class="merow2"><label class="sec sm mebtn">' + IC('upload') + ' ' + (p ? 'غيّر الصورة' : 'ارفع صورة') + '<input type="file" accept="image/*" class="mefile" hidden></label>' + (p ? '<button class="sec sm r" data-a="meDel">' + IC('trash') + ' إزالة الصورة</button>' : '') + '</div></div></div></div>';
}
function meSet(file) {
  if (!file || !/^image\//.test(file.type)) { toast('اختر ملف صورة'); return; }
  if (file.size > 15 * 1048576) { toast('الصورة أكبر من 15 ميغابايت'); return; }
  var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () {
    var N = 256, c = document.createElement('canvas'), s = Math.min(im.width, im.height); c.width = c.height = N;
    c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, N, N);
    var t = document.createElement('canvas'); t.width = t.height = 128; t.getContext('2d').drawImage(c, 0, 0, 128, 128);
    S.settings.me = Object.assign({}, S.settings.me, { photo: c.toDataURL('image/jpeg', 0.85), thumb: t.toDataURL('image/jpeg', 0.8) }); saveSettings(); header(); if (S.view === 'settings' || S.view === 'me') main(); meShare(); toast('✓ حُفظت صورتك');
  }; im.onerror = function () { toast('تعذّر قراءة الصورة'); }; im.src = r.result; }; r.readAsDataURL(file);
}
A.meDel = function () { if (!confirm('إزالة صورة الملف الشخصي؟')) return; S.settings.me = Object.assign({}, S.settings.me); delete S.settings.me.photo; delete S.settings.me.thumb; saveSettings(); header(); if (S.view === 'settings' || S.view === 'me') main(); meShare(); toast('أُزيلت الصورة'); };
document.addEventListener('change', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('mefile')) { meSet(t.files && t.files[0]); t.value = ''; } });
themePage = (function (f) { return function () { return meCard() + f.apply(this, arguments); }; })(themePage);
// إظهار الصورة للعميل في «زنها» (موافقة المالك 2026-11-22): رسالة مشفّرة «prof» بصورة مصغّرة 128px لكل عميل مرتبط؛ والإصدارات القديمة من «زنها» تتجاهلها
function meThumb() { return (S.settings.me || {}).thumb || ''; }
function meShare() {
  if (typeof hxOn !== 'function' || !hxOn()) return; var L = S.clients.filter(function (c) { return c.hx && c.hx.cid && !c.hx.gone; });
  L.reduce(function (q, c) { return q.then(function () { return hxSend(c, { t: 'prof', dname: HX.st.name || '', dph: meThumb(), pf: typeof onbPub === 'function' ? onbPub() : undefined }).catch(function () { }); }); }, Promise.resolve());
}
// ================= 1.42 أزرار تنقّل عائمة شفافة (طلب المالك): السابق | أعلى الصفحة | التالي
// سجلّ داخلي لكل شاشة تُعرض (الصفحة، العميل، التبويب، صفحة القياس، تبويب الإعدادات)؛ لا يمس البيانات ولا رابط المتصفح.
var NAVX = { h: [], i: -1, skip: false };
function navSnap() { return { v: S.view || '', c: S.cur || '', t: S.tab || '', m: S.mx || '', p: S.mxPick ? 1 : 0, s: S.setTab || '', g: S.page || '' }; }
function navOk(n) { return !n.c || S.clients.some(function (x) { return x.code === n.c; }) || (S.draft && S.draft.code === n.c); }
function navFab() {
  var f = document.getElementById('navfab');
  if (!f) { if (!document.querySelector('#app main, main')) return; f = document.createElement('nav'); f.id = 'navfab'; f.className = 'noprint'; f.setAttribute('aria-label', 'التنقل');
    f.innerHTML = '<button type="button" data-nav="-1" aria-label="الصفحة السابقة" title="السابق">' + IC('chevron') + '<span>السابق</span></button><button type="button" data-nav="0" aria-label="أعلى الصفحة" title="أعلى الصفحة">' + IC('chevron') + '</button><button type="button" data-nav="1" aria-label="الصفحة التالية" title="التالي"><span>التالي</span>' + IC('chevron') + '</button>';
    document.body.appendChild(f); }
  f.querySelector('[data-nav="-1"]').disabled = NAVX.i <= 0; f.querySelector('[data-nav="1"]').disabled = NAVX.i >= NAVX.h.length - 1;
}
function navPush() {
  if (NAVX.skip) { NAVX.skip = false; navFab(); return; }
  var n = navSnap(), k = JSON.stringify(n), last = NAVX.h[NAVX.i];
  if (!last || JSON.stringify(last) !== k) { NAVX.h = NAVX.h.slice(0, NAVX.i + 1); NAVX.h.push(n); if (NAVX.h.length > 60) NAVX.h.shift(); NAVX.i = NAVX.h.length - 1; }
  navFab();
}
function navGo(d) {
  if (d === 0) { try { window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } return; }
  var j = NAVX.i + d; while (j >= 0 && j < NAVX.h.length && !navOk(NAVX.h[j])) j += d; if (j < 0 || j >= NAVX.h.length) return;
  var n = NAVX.h[j]; NAVX.i = j; NAVX.skip = true;
  S.view = n.v; S.cur = n.c || null; S.tab = n.t; S.mx = n.m || null; S.mxPick = !!n.p; S.mxAdd = false; S.setTab = n.s || S.setTab; S.page = n.g || S.page;
  document.body.classList.remove('menu'); render(); window.scrollTo(0, 0);
}
main0 = (function (f) { return function () { var r = f.apply(this, arguments); try { navPush(); } catch (e) { } return r; }; })(main0);
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#navfab [data-nav]'); if (b && !b.disabled) navGo(+b.dataset.nav); });
document.addEventListener('keydown', function (e) { if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) { e.preventDefault(); navGo(e.key === 'ArrowRight' ? -1 : 1); } });      // RTL: السهم الأيمن = السابق
