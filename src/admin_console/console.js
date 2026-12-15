// لوحة مالك «زنها» (إ1، الإدارة 0.3): تطبيق مستقل خفيف خلف Cloudflare Access، يقرأ من خادم الإدارة نفسه (/api/*).
// لا يرى بيانات العملاء أبداً: أرقام الأخصائيين وحالاتهم ونسخ الإدارة فقط. ما يحتاج توقيع رخصة بمفتاح المدير يبقى في «الإدارة الكاملة» (/) حتى المرحلة إ2.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EXTRA = {
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
    wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    hourglass: '<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    wifiOff: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76M2 2l20 20"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'
  };
  const ic = (k) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (EXTRA[k] || (window.ZICO || {})[k] || '') + '</svg>';
  const S = { me: null, ov: null, sp: null, bk: null, q: '', f: 'all', err: '', at: {}, gq: '', gr: [], gi: -1, off: !navigator.onLine, busy: false };
  const KEY = { ov: 'ov', sp: 'sp', bk: 'bk', res: 'res', zu: 'zu', foods:'foods',rv: 'rv', audit: 'au' };      // بيانات كل صفحة في S (لآخر تحديث والهياكل وإعادة المحاولة)
  const NAV = [
    ['المتابعة', [['ov', 'home', 'نظرة عامة'], ['sp', 'users', 'الأخصائيون'], ['zu', 'phone', 'مستخدمو «زنها»'], ['org', 'building', 'العيادات والفرق', 1]]],
    ['المال', [['pays', 'receipt', 'المدفوعات'], ['plans', 'tag', 'الخطط والأسعار'], ['pm', 'card', 'وسائل الدفع'], ['ofr', 'sparkles', 'العروض الخاصة']]],      // 2.80 الاشتراكات (المرحلة 1): الخطط ووسائل الدفع؛ المدفوعات في المرحلة 2
    ['المنتج', [['use', 'chart', 'الاستخدام', 1], ['ai', 'sparkles', 'الذكاء الاصطناعي', 1], ['foods','book','قاعدة الأغذية'], ['rv', 'book', 'مراجعو المكتبة'], ['news', 'megaphone', 'الإعلانات والدعم', 1]]],
    ['النظام', [['res', 'gauge', 'الموارد والحدود'], ['bk', 'shield', 'النسخ والاسترجاع'], ['audit', 'listCheck', 'سجل التدقيق']]]
  ];
  const TITLE = { foods:'قاعدة الأغذية',rv:'مراجعو المكتبة', ov: 'نظرة عامة', sp: 'الأخصائيون', bk: 'النسخ والاسترجاع', res: 'الموارد والحدود', zu: 'مستخدمو «زنها»', plans: 'الخطط والأسعار', pm: 'وسائل الدفع', pays: 'المدفوعات', ofr: 'العروض الخاصة', audit: 'سجل التدقيق' };
  const LOC = 'ar-EG-u-nu-latn';      // أرقام لاتينية في التواريخ أيضاً، فلا يختلط ٢٨ مع 28
  const ST_L = { trial: 'في التجربة', trial_ended: 'انتهت التجربة', active: 'نشط', expired: 'انتهى اشتراكه', off: 'موقوف' };
  const fmtD = (ts) => { if (!ts) return '—'; const d = new Date(ts * 1000), o = { day: 'numeric', month: 'long' }; if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric'; return d.toLocaleDateString(LOC, o); };      // السنة تظهر إن لم تكن الحالية
  const fmtDT = (ts) => ts ? new Date(ts * 1000).toLocaleString(LOC, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';
  const fmtT = (ms) => new Date(ms).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' });
  const pc = (v) => '<span class="num">' + Math.round(v || 0) + '%</span>';      // النسبة داخل عزل ltr: «67%» لا «%67»
  const toLat = (v) => String(v || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const left = (exp) => { const d = daysLeft(exp); return d <= 0 ? 'تنتهي اليوم' : 'تنتهي بعد ' + dayW(d); };
  const n = (v) => '<span class="num">' + Number(v || 0).toLocaleString('en-US') + '</span>';
  const dayW = (k) => { k = Math.abs(k); return k === 1 ? 'يوم واحد' : k === 2 ? 'يومين' : '<span class="num">' + k + '</span> ' + (k >= 3 && k <= 10 ? 'أيام' : 'يوماً'); };
  const daysLeft = (exp) => Math.ceil((exp * 1000 - Date.now()) / 864e5);
  const ago = (ts) => { if (!ts) return 'لم يدخل بعد'; const d = Math.floor((Date.now() / 1000 - ts) / 86400); return d < 1 ? 'اليوم' : d === 1 ? 'أمس' : d < 30 ? 'منذ ' + dayW(d) : fmtD(ts); };
  const stOf = (r) => { const t = Date.now() / 1000; return r.status === 'off' ? 'off' : r.exp && r.exp < t ? (r.status === 'trial' ? 'trial_ended' : 'expired') : r.status === 'trial' ? 'trial' : 'active'; };
  const waLink = (wa, name) => { const d = String(wa || '').replace(/\D/g, ''); return d ? 'https://wa.me/' + d + '?text=' + encodeURIComponent('مرحباً ' + (name || '') + '، معك فريق «زنها». ') : ''; };
  const waBtn = (r, label) => r.wa ? '<a class="btn sm wa" href="' + esc(waLink(r.wa, r.name)) + '" target="_blank" rel="noopener">' + ic('wa') + (label || 'واتساب') + '</a>' : '<span class="muted small">بلا رقم</span>';
  let toastT = 0; const toast = (m) => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.classList.remove('out'); clearTimeout(toastT); toastT = setTimeout(() => { t.classList.add('out'); toastT = setTimeout(() => t.remove(), 220); }, 3200); };      // إشعار واحد في كل مرة، يستبدل السابق
  async function api(method, p, body) {
    let r; try { r = await fetch(p, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin', cache: 'no-store' }); }
    catch (x) {
      // 0.9 جلسة Cloudflare Access لما تخلص، الطلب بيتحوّل لصفحة الدخول (نطاق تاني) فيفشل كأنه انقطاع: نكشفها ونطلب إعادة التحميل بدل «أعد المحاولة» للأبد
      let gone = false; if (navigator.onLine) { try { gone = (await fetch('/health', { redirect: 'manual', cache: 'no-store', credentials: 'same-origin' })).type === 'opaqueredirect'; } catch (y) { gone = false; } }
      const e = new Error(gone ? 'انتهت جلسة الدخول. أعد تحميل الصفحة لتدخل من جديد.' : navigator.onLine ? 'تعذّر الوصول إلى الخادم. تحقّق من اتصالك ثم أعد المحاولة.' : 'لا يوجد اتصال بالإنترنت. أعد المحاولة عند عودة الاتصال.'); e.net = !gone; if (gone) e.status = 401; throw e;
    }
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'خطأ من الخادم (' + r.status + ')'); e.status = r.status; throw e; } return j;
  }
  const page = () => { const h = (location.hash.replace(/^#\/?/, '') || 'ov').split('/')[0]; return TITLE[h] ? h : 'ov'; };

  function side() {
    const cur = page(), soonN = (S.ov && S.ov.soon || []).length;
    return '<aside class="side" aria-label="أقسام الإدارة"><div class="brand"><img class="mark" alt="" src="' + (($('link[rel="apple-touch-icon"]') || {}).href || '') + '"><div><b>إدارة زنها</b><small>لوحة المالك</small></div></div><nav class="navs" aria-label="الأقسام">'
      + NAV.map(([g, items]) => '<div class="grp">' + g + '</div>' + items.filter(([k])=>!['rv','foods'].includes(k)||(S.me&&['owner','admin'].includes(S.me.role))).map(([k, i, l, soon]) => soon
        ? '<span class="nv soon" aria-disabled="true">' + ic(i) + l + '<span class="tail">قريباً</span></span>'
        : '<button class="nv" data-go="' + k + '"' + (cur === k ? ' aria-current="page"' : '') + '>' + ic(i) + l + (k === 'sp' && soonN ? '<span class="cnt" title="رخص تنتهي خلال 7 أيام">' + soonN + '</span>' : '') + '</button>').join('')).join('') + '</nav>'
      + (S.canInstall && !standalone() ? '<button class="nv inst" data-a="install">' + ic('download') + 'تثبيت على سطح المكتب</button>' : '')
      + '<div class="foot">إصدار الخادم <span class="num">' + esc(S.ov ? S.ov.ver : '') + '</span><br><a href="/">الإدارة الكاملة (الرخص والأعضاء)</a></div></aside>';
  }
  // رأس موحّد لكل صفحة: شريط علوي (بحث شامل + الحساب)، ثم العنوان والتاريخ و«آخر تحديث» وزر التحديث وإجراءات الصفحة
  function head(sub, act) {
    const who = S.me ? S.me.email : '', pg = page(), at = S.at[pg];
    const today = new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return '<div class="topbar">' + gsearch() + '<div class="sp"></div><div class="who"><div class="av" aria-hidden="true">' + esc((who[0] || 'ز').toUpperCase()) + '</div><div><b>' + (S.me && S.me.role === 'owner' ? 'المالك' : 'عضو الإدارة') + '</b><span class="ltr muted">' + esc(who) + '</span></div></div></div>'
      + '<div class="head"><div class="ttl"><h1>' + TITLE[pg] + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '')
      + '<div class="meta"><span>' + ic('calendar') + today + '</span>' + (at ? '<span id="upd">' + ic('clock') + 'آخر تحديث <span class="num">' + fmtT(at) + '</span></span>' : '') + '</div></div>'
      + '<div class="sp"></div><div class="acts"><button class="btn ghost' + (S.busy ? ' busy' : '') + '" data-a="refresh"' + (S.busy ? ' disabled' : '') + '>' + ic('refresh') + (S.busy ? 'جارٍ التحديث…' : 'تحديث') + '</button>' + (act || '') + '</div></div>';
  }
  // البحث الشامل: يجد الأخصائي بالاسم أو البريد أو رقم الواتساب (بالأرقام العربية أيضاً) ويفتح لوحة إدارته
  const gsearch = () => '<div class="gs" role="search"><label class="srch">' + ic('search') + '<input id="gq" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="gsr" autocomplete="off" placeholder="ابحث عن أخصائي بالاسم أو البريد أو الرقم" aria-label="بحث عن أخصائي" value="' + esc(S.gq) + '"><kbd aria-hidden="true">/</kbd></label><div id="gsr" class="gsr" role="listbox" aria-label="نتائج البحث" hidden></div></div>';
  async function gsUpdate() {
    const box = $('#gsr'), inp = $('#gq'); if (!box || !inp) return; const q = S.gq.trim();
    const show = (h) => { box.innerHTML = h; box.hidden = false; inp.setAttribute('aria-expanded', 'true'); };
    if (!q) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); S.gr = []; S.gi = -1; return; }
    if (!S.sp) { show('<div class="gse">جارٍ البحث…</div>'); try { S.sp = (await api('GET', '/api/specialists')).specialists; } catch (e) { show('<div class="gse">تعذّر البحث: ' + esc(e.message) + '</div>'); return; } return gsUpdate(); }
    const ql = q.toLowerCase(), qd = toLat(q).replace(/\D/g, '');
    S.gr = S.sp.filter((r) => (r.name + ' ' + r.email).toLowerCase().includes(ql) || (qd.length >= 3 && String(r.wa || '').replace(/\D/g, '').includes(qd))).slice(0, 6);
    S.gi = S.gr.length ? Math.min(Math.max(S.gi, 0), S.gr.length - 1) : -1;
    if (!S.gr.length) { inp.removeAttribute('aria-activedescendant'); return show('<div class="gse">لا أخصائي يطابق «' + esc(q) + '».</div>'); }
    show(S.gr.map((r, i) => { const st = stOf(r); return '<div class="gso" role="option" id="gso' + i + '" data-gse="' + esc(r.email) + '" aria-selected="' + (i === S.gi) + '"><div class="nm"><b>' + esc(r.name) + '</b><span class="ltr">' + esc(r.email) + '</span></div>' + (r.wa ? '<span class="ltr small muted">' + esc(r.wa) + '</span>' : '') + '<span class="pill p-' + st + '">' + ST_L[st] + '</span></div>'; }).join(''));
    inp.setAttribute('aria-activedescendant', 'gso' + S.gi);
  }
  const gsOpen = (email) => { S.gq = ''; S.gr = []; S.gi = -1; const inp = $('#gq'); if (inp) inp.value = ''; gsUpdate(); drawer(email); };
  document.addEventListener('input', (e) => { if (e.target.id !== 'gq') return; S.gq = e.target.value; S.gi = 0; gsUpdate(); });
  document.addEventListener('mousedown', (e) => { const o = e.target.closest('[data-gse]'); if (o) { e.preventDefault(); gsOpen(o.dataset.gse); } });
  document.addEventListener('focusout', (e) => { if (e.target.id === 'gq') setTimeout(() => { const b = $('#gsr'), g = $('#gq'); if (b && g && document.activeElement !== g) { b.hidden = true; g.setAttribute('aria-expanded', 'false'); } }, 0); });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable && !$('dialog[open]')) { const g = $('#gq'); if (g) { e.preventDefault(); g.focus(); } return; }
    if (t.id !== 'gq') return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!S.gr.length) return; e.preventDefault(); S.gi = (S.gi + (e.key === 'ArrowDown' ? 1 : -1) + S.gr.length) % S.gr.length; gsUpdate(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (S.gr[S.gi]) gsOpen(S.gr[S.gi].email); }
    else if (e.key === 'Escape' && S.gq) { e.preventDefault(); S.gq = ''; t.value = ''; gsUpdate(); }
  });

  // هياكل التحميل لكل صفحة (بشكل محتواها الحقيقي)، وحالة الخطأ مع إعادة المحاولة
  const skRows = (k) => '<div class="panel skp">' + Array.from({ length: k }, () => '<div class="skr"><i class="sk c1"></i><i class="sk c2"></i><i class="sk c3"></i></div>').join('') + '</div>';
  function skel(pg) {
    const b = pg === 'ov' ? '<i class="sk skj"></i><div class="row2">' + skRows(4) + skRows(4) + '</div>'
      : pg === 'zu' ? '<div class="zk">' + '<i class="sk skc"></i>'.repeat(5) + '</div>' + skRows(6)
      : pg === 'sp' ? '<div class="tools"><i class="sk skt"></i></div>' + skRows(6)
      : pg === 'res' ? '<i class="sk skb"></i><div class="row2">' + skRows(5) + skRows(5) + '</div>' : skRows(6);
    return head('') + '<div class="skw" aria-busy="true"><span class="vh" role="status">جارٍ التحميل…</span>' + b + '</div>';
  }
  const errState = () => { const re = /انتهت جلسة/.test(S.err); return head('') + '<div class="panel state" role="alert"><div class="si e">' + ic(S.off ? 'wifiOff' : 'alert') + '</div><b>تعذّر تحميل هذه الصفحة</b><p>' + esc(S.err) + '</p><button class="btn" data-a="' + (re ? 'reload' : 'retry') + '">' + ic('refresh') + (re ? 'أعد تحميل الصفحة' : 'أعد المحاولة') + '</button></div>'; };

  // ---------- نظرة عامة
  function ovPage() {
    const o = S.ov; if (!o) return skel('ov');
    const c = o.counts, total = c.total || 0, pct = (v) => total ? Math.round(v / total * 100) : 0;
    const journey = '<section class="journey" aria-label="رحلة الأخصائي">'
      + '<div class="st"><div class="k">' + ic('users') + 'كل الأخصائيين</div><div class="v">' + n(total) + '</div><div class="h">' + n(c.seen7) + ' دخلوا خلال 7 أيام</div></div>'
      + '<div class="st"><div class="k">' + ic('hourglass') + 'في التجربة المجانية</div><div class="v">' + n(c.trial) + '</div><div class="h">' + n(o.soon.filter((x) => x.status === 'trial').length) + ' تنتهي هذا الأسبوع</div></div>'
      + '<div class="st"><div class="k">' + ic('clock') + 'انتهت تجربتهم ولم يشتركوا</div><div class="v">' + n(c.trial_ended) + '</div><div class="h">فرصة للتواصل</div></div>'
      + '<div class="st"><div class="k">' + ic('checkCircle') + 'مشتركون نشطون</div><div class="v">' + n(c.active) + '</div><div class="h">' + (c.expired ? n(c.expired) + ' انتهى اشتراكهم' : 'لا اشتراكات منتهية') + '</div></div>'
      + '<div class="bar" aria-hidden="true"><i style="width:' + pct(c.trial) + '%;background:#7d8fe0"></i><i style="width:' + pct(c.trial_ended) + '%;background:#e3a14f"></i><i style="width:' + pct(c.active) + '%;background:var(--mint)"></i><i style="width:' + pct(c.expired + c.off) + '%;background:#56607e"></i></div></section>';
    const mx = Math.max(1, ...o.months.map((m) => m.signups)), mName = (k) => new Date(k + '-15').toLocaleDateString(LOC, { month: 'long' });
    const chart = '<div class="panel col"><h2>' + ic('chart') + 'التسجيلات الجديدة<span class="aside">آخر 6 أشهر</span></h2><div class="chart">' + o.months.map((m) => '<div class="c"><span class="n">' + m.signups + '</span><div class="b" style="height:' + Math.max(3, m.signups / mx * 84) + '%"><i style="height:' + (m.signups ? m.trials / m.signups * 100 : 0) + '%"></i></div><span class="m">' + mName(m.m) + '</span></div>').join('') + '</div><div class="legend"><span>بدأ بتجربة Google</span><span class="l2">أضافته الإدارة</span></div></div>';
    const bkOk = o.backup.last && Date.now() / 1000 - o.backup.last < 36 * 3600;
    const att = '<div class="panel"><h2>' + ic('bell') + 'يحتاج انتباهك</h2>'
      + (o.soon.length ? o.soon.slice(0, 4).map((r) => '<div class="att"><div class="dot w">' + ic('hourglass') + '</div><div class="t"><b>' + esc(r.name) + '</b><span>' + (r.status === 'trial' ? 'التجربة' : 'الاشتراك') + ' ' + left(r.exp) + ' — ' + fmtD(r.exp) + '</span></div>' + waBtn(r, 'تواصل') + '</div>').join('') : '<div class="att"><div class="dot o">' + ic('checkCircle') + '</div><div class="t"><b>لا رخص تنتهي هذا الأسبوع</b><span>كل الأخصائيين ضمن مدتهم</span></div></div>')
      + '<div class="att"><div class="dot ' + (bkOk ? 'o' : 'e') + '">' + ic('shield') + '</div><div class="t"><b>' + (bkOk ? 'آخر نسخة احتياطية ' + fmtDT(o.backup.last) : 'لا نسخة احتياطية حديثة') + '</b><span>' + (o.backup.offsite ? 'في القاعدة وخارجها (R2، مقفلة)' : 'داخل القاعدة فقط — التخزين الخارجي غير مربوط') + '</span></div><button class="lnk" data-go="bk">التفاصيل</button></div>'
      + alertsHtml(o.alerts, 3)
      + (c.total - c.wa > 0 ? '<div class="att"><div class="dot w">' + ic('wa') + '</div><div class="t"><b>' + n(c.total - c.wa) + ' أخصائي بلا رقم واتساب</b><span>يُطلب منهم عند دخولهم القادم</span></div></div>' : '') + '</div>';
    const recent = '<div class="panel"><h2>' + ic('userPlus') + 'أحدث الأخصائيين<span class="aside"><button class="lnk" data-go="sp">الكل</button></span></h2>' + (o.recent.length ? '<div class="tblwrap"><table><thead><tr><th>الأخصائي</th><th>الحالة</th><th>سجّل</th><th>آخر دخول</th><th></th></tr></thead><tbody>' + o.recent.map((r) => '<tr><td class="nm"><b>' + esc(r.name) + '</b><span class="ltr">' + esc(r.email) + '</span></td><td><span class="pill p-' + r.status + '">' + ST_L[r.status] + '</span></td><td class="small">' + fmtD(r.created) + '</td><td class="small muted">' + ago(r.last_seen) + '</td><td>' + waBtn(r) + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">لا أخصائيين بعد. أول من يدخل بحساب Google يظهر هنا.<br><button class="btn sm" data-a="spNew">' + ic('userPlus') + 'أضف أخصائياً</button></div>') + '</div>';
    const cl = o.clients || {}, side2 = '<div class="panel"><h2>' + ic('activity') + 'العملاء والأخصائيون</h2><div class="stat2"><div><div class="v">' + n(cl.total) + '</div><div class="k">عملاء الأخصائيين' + (cl.reported < c.total ? ' <span class="muted">(' + n(cl.reported) + ' من ' + n(c.total) + ' أبلغوا)</span>' : '') + '</div></div><div><div class="v">' + n(cl.active) + '</div><div class="k">عملاء نشطون (30 يوماً)</div></div>' + (cl.linked != null ? '<div><div class="v">' + n(cl.linked) + '</div><div class="k">مرتبطون بتطبيق «زنها»</div></div>' : '') + '<div><div class="v">' + pc(pct(c.wa)) + '</div><div class="k">تركوا رقم واتساب</div></div><div><div class="v">' + pc(c.trial_ended + c.trial ? c.active / Math.max(1, c.active + c.trial_ended) * 100 : 0) + '</div><div class="k">نسبة النشطين من المنتهية تجربتهم</div></div><div><div class="v">' + n(c.off) + '</div><div class="k">موقوفون</div></div></div><p class="small muted" style="margin:12px 0 0">الإيراد والاشتراكات المدفوعة تظهر هنا بعد ربط الدفع (المرحلة إ4).</p></div>';
    return head('صورة سريعة لحال «زنها» اليوم، وما يحتاج قرارك') + journey + '<div class="row2">' + chart + att + '</div><div class="row3">' + recent + side2 + '</div>';
  }

  // ---------- الأخصائيون
  function spPage() {
    if (!S.sp) return skel('sp');
    // 2.35 ملف الأخصائي أول دخول: اللقب والاسم، التخصص، المتابعة والمكان، الجنس والجنسية وعدد العملاء، والشهادة (على جهازه)، وصفحاته
    const profCell = (p) => { if (!p) return '<span class="muted small">لسه ما كمّلش ملفه</span>'; const MD = { on: 'أونلاين', cl: 'عيادة', mx: 'أونلاين + عيادة' }, NC = ['أقل من 20', '20–50', '50–150', 'أكتر من 150'], SO = { ig: 'IG', fb: 'FB', tt: 'TikTok', yt: 'YT' };
      return '<span class="small" style="display:block;margin-top:4px;line-height:1.6"><b>' + esc(((p.tt ? p.tt + ' ' : '') + (p.nm || '')).trim()) + '</b> • ' + esc(p.sp || '') + '<br>' + esc([MD[p.md], p.gov, p.cln].filter(Boolean).join(' • ')) + '<br>' + esc([p.sx === 'f' ? 'أنثى' : p.sx === 'm' ? 'ذكر' : '', p.nat, p.ncl !== '' && NC[+p.ncl] ? NC[+p.ncl] + ' عميل' : ''].filter(Boolean).join(' • '))
        + (p.ph ? '<br><span class="ltr">' + esc(p.ph) + '</span>' + (p.phs ? ' (ظاهر للعملاء)' : '') : '') + '<br>' + (p.lic ? '✓ رفع شهادة المزاولة' : 'بلا شهادة') + Object.keys(p.so || {}).map((k) => ' • <a href="' + esc(p.so[k]) + '" target="_blank" rel="noopener noreferrer">' + (SO[k] || k) + '</a>').join('') + '</span>'; };
    const rows = S.sp.map((r) => Object.assign({ st: stOf(r) }, r)), cnt = (k) => rows.filter((r) => k === 'all' || r.st === k || (k === 'nowa' && !r.wa)).length;
    const q = S.q.trim().toLowerCase(), list = rows.filter((r) => (S.f === 'all' || r.st === S.f || (S.f === 'nowa' && !r.wa)) && (!q || (r.name + ' ' + r.email + ' ' + (r.wa || '')).toLowerCase().includes(q)));
    const chips = [['all', 'الكل'], ['trial', 'في التجربة'], ['trial_ended', 'انتهت التجربة'], ['active', 'نشط'], ['expired', 'انتهى اشتراكه'], ['off', 'موقوف'], ['nowa', 'بلا واتساب']].map(([k, l]) => '<button class="chip" data-f="' + k + '" aria-pressed="' + (S.f === k) + '">' + l + '<span class="num">' + cnt(k) + '</span></button>').join('');
    return head(n(rows.length) + ' أخصائي. اضغط «إدارة» بجانب أي اسم لتفعيل اشتراكه أو تمديده أو إيقافه.', '<button class="btn ghost" data-a="csv">' + ic('download') + 'تصدير CSV</button><button class="btn" data-a="spNew">' + ic('userPlus') + 'أخصائي جديد</button>')
      + '<div class="tools"><label class="srch">' + ic('search') + '<input id="q" type="search" placeholder="ابحث بالاسم أو البريد أو الرقم" value="' + esc(S.q) + '" aria-label="بحث"></label><div class="chips" role="group" aria-label="تصفية بالحالة">' + chips + '</div></div>'
      + '<div class="panel" style="padding:6px 12px"><div class="tblwrap"><table><thead><tr><th>الأخصائي</th><th>الحالة</th><th>العملاء</th><th>تنتهي</th><th>الأجهزة</th><th>آخر دخول</th><th>سجّل</th><th>التواصل</th><th></th></tr></thead><tbody>'
      + (list.length ? list.map((r) => '<tr><td class="nm"><b>' + esc(r.name) + '</b><span class="ltr">' + esc(r.email) + '</span>' + profCell(r.prof) + '</td><td><span class="pill p-' + r.st + '">' + ST_L[r.st] + '</span></td><td class="small">' + clCell(r) + '</td><td class="small">' + (r.exp ? fmtD(r.exp) + (r.exp > Date.now() / 1000 ? '<br><span class="muted">بعد ' + dayW(daysLeft(r.exp)) + '</span>' : '') : '<span class="muted">بلا انتهاء</span>') + '</td><td class="small">' + n((r.devices || []).length) + ' من ' + (r.devmax ? n(r.devmax) : 'بلا حد') + '</td><td class="small muted">' + ago(r.last_seen) + '</td><td class="small">' + fmtD(r.created) + '</td><td>' + (r.wa ? '<span class="ltr small muted">' + esc(r.wa) + '</span><br>' : '') + waBtn(r) + '</td><td><button class="btn sm ghost" data-a="spOpen" data-e="' + esc(r.email) + '">إدارة</button></td></tr>').join('') : '<tr><td colspan="9" class="empty">لا أخصائي يطابق ' + (q ? '«' + esc(S.q) + '»' : 'هذه التصفية') + '.<br><button class="btn sm ghost" data-a="clearF">امسح البحث والتصفية</button></td></tr>')
      + '</tbody></table></div></div>';
  }

  // تصدير قائمة الأخصائيين كما تظهر (بعد البحث والتصفية) إلى CSV في المتصفح، بلا طلب للخادم
  function spList() { const rows = (S.sp || []).map((r) => Object.assign({ st: stOf(r) }, r)), q = S.q.trim().toLowerCase(); return rows.filter((r) => (S.f === 'all' || r.st === S.f || (S.f === 'nowa' && !r.wa)) && (!q || (r.name + ' ' + r.email + ' ' + (r.wa || '')).toLowerCase().includes(q))); }
  const csvCell = (v) => { let t = v == null ? '' : String(v); if (/^[=@\t\r]/.test(t) || /^[+-](?![\d\s]+$)/.test(t)) t = "'" + t; return /[",\n\r']/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };      // يمنع تنفيذ الصيغ في Excel
  const isoD = (ts) => ts ? new Date(ts * 1000).toISOString().slice(0, 10) : '';
  function spCsv() {
    const list = spList(); if (!list.length) { toast('لا أخصائيين في هذه القائمة للتصدير'); return; }
    const H = ['الاسم', 'البريد', 'الحالة', 'واتساب', 'تنتهي', 'الأجهزة', 'حد الأجهزة', 'العملاء', 'العملاء النشطون', 'على «زنها»', 'آخر دخول', 'سجّل'];
    const L = list.map((r) => { const c = r.clients || {}; return [r.name, r.email, ST_L[r.st], r.wa || '', r.exp ? isoD(r.exp) : 'بلا انتهاء', (r.devices || []).length, r.devmax || 'بلا حد', c.total == null ? '' : c.total, c.active == null ? '' : c.active, c.linked == null ? '' : c.linked, isoD(r.last_seen), isoD(r.created)]; });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [H].concat(L).map((x) => x.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'zenha_specialists_' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('صُدّر ' + list.length + ' أخصائي إلى ملف CSV');
  }

  // ---------- سجل التدقيق (GET /api/audit، 100 في الصفحة، الأحدث أولاً)
  const AU = { 'review.revoke':['سحب المراجعة','sp'], 'review.library':['مراجعة المكتبة','sp'], 'review.community':['مراجعة المكتبة والمجتمع','sp'], 'spec.add': ['إضافة أخصائي', 'sp'], 'spec.update': ['تعديل أخصائي', 'sp'], 'spec.del': ['حذف أخصائي', 'del'], 'spec.devfree': ['تحرير جهاز', 'sp'],
    'member.add': ['إضافة عضو', 'mem'], 'member.update': ['تعديل عضو', 'mem'], 'member.del': ['حذف عضو', 'del'],
    backup: ['نسخة احتياطية', 'bk'], 'backup.download': ['تنزيل نسخة', 'bk'], restore: ['استرجاع نسخة', 'del'], 'store.put': ['حفظ بيانات الإدارة', 'st'], 'store.del': ['حذف بيانات الإدارة', 'del'], 'store.undo': ['تراجع عن تعديل', 'st'] };
  const AUG = [['all', 'الكل'], ['sp', 'الأخصائيون'], ['bk', 'النسخ والاسترجاع'], ['mem', 'أعضاء الإدارة'], ['st', 'بيانات الإدارة']];
  const auGrp = (a) => { const g = (AU[a] || [])[1]; return g === 'del' ? (/^spec/.test(a) ? 'sp' : /^member/.test(a) ? 'mem' : /^store/.test(a) ? 'st' : 'bk') : g || 'st'; };
  // تفاصيل تعديل الأخصائي بجملة عربية بدل نص الخادم الخام («x@y active حتى 2027-02-27 +رخصة أجهزة:2»)
  const auDet = (r) => { const m = /^(spec\.(?:add|update))$/.test(r.action) && /^(\S+) (\w+)(?: حتى (\S+))?( \+رخصة)? أجهزة:(\S+)$/.exec(r.detail || '');
    if (!m) return '<span dir="auto">' + esc(r.detail) + '</span>';
    return '<span class="ltr">' + esc(m[1]) + '</span>: ' + esc(ST_L[m[2]] || m[2]) + (m[3] ? '، حتى <span class="num">' + esc(m[3]) + '</span>' : '') + (m[4] ? '، برخصة جديدة' : '') + '، الأجهزة: ' + (m[5] === '∞' ? 'بلا حد' : '<span class="num">' + esc(m[5]) + '</span>'); };
  S.af = 'all'; S.aq = '';
  async function auMore() { const last = S.au.rows[S.au.rows.length - 1]; S.au.busy = true; render(); try { const j = await api('GET', '/api/audit?before=' + last.id); S.au.rows = S.au.rows.concat(j.rows); S.au.end = j.rows.length < 100; } catch (e) { toast(e.message); } S.au.busy = false; render(); }
  function auPage() {
    const a = S.au; if (!a) return skel('audit');
    const q = S.aq.trim().toLowerCase(), cnt = (g) => a.rows.filter((r) => g === 'all' || auGrp(r.action) === g).length;
    const list = a.rows.filter((r) => (S.af === 'all' || auGrp(r.action) === S.af) && (!q || (r.email + ' ' + r.detail + ' ' + ((AU[r.action] || [])[0] || r.action)).toLowerCase().includes(q)));
    const dayK = (ts) => new Date(ts * 1000).toDateString(), dayL = (ts) => { const d = Math.round((new Date(new Date().toDateString()) - new Date(dayK(ts))) / 864e5); return d === 0 ? 'اليوم' : d === 1 ? 'أمس' : new Date(ts * 1000).toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
    let prev = '', body = '';
    list.forEach((r) => { const k = dayK(r.ts); if (k !== prev) { prev = k; body += '<tr class="day"><th colspan="4" scope="rowgroup">' + dayL(r.ts) + '</th></tr>'; }
      const m = AU[r.action], g = m ? m[1] : 'st';
      body += '<tr><td class="small num">' + new Date(r.ts * 1000).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' }) + '</td><td>' + (r.email === 'system' ? '<span class="muted">تلقائي (النظام)</span>' : '<span class="ltr small">' + esc(r.email) + '</span>') + '</td><td><span class="tagA a-' + g + '">' + esc(m ? m[0] : r.action) + '</span></td><td class="small det">' + auDet(r) + '</td></tr>'; });
    const chips = AUG.map(([k, l]) => '<button class="chip" data-af="' + k + '" aria-pressed="' + (S.af === k) + '">' + l + '<span class="num">' + cnt(k) + '</span></button>').join('');
    return head('كل إجراء في الإدارة: من قام به، ومتى، وعلى ماذا. لا يُعدَّل ولا يُحذف.')
      + '<div class="tools"><label class="srch">' + ic('search') + '<input id="aq" type="search" placeholder="ابحث بالبريد أو التفاصيل" value="' + esc(S.aq) + '" aria-label="بحث في السجل"></label><div class="chips" role="group" aria-label="تصفية بنوع الإجراء">' + chips + '</div></div>'
      + '<div class="panel" style="padding:6px 12px"><div class="tblwrap"><table class="au"><thead><tr><th style="width:90px">الوقت</th><th>بواسطة</th><th>الإجراء</th><th>التفاصيل</th></tr></thead><tbody>'
      + (list.length ? body : '<tr><td colspan="4" class="empty">' + (a.rows.length ? 'لا إجراء يطابق البحث أو التصفية فيما حُمّل.<br><button class="btn sm ghost" data-a="clearA">امسح البحث والتصفية</button>' : 'السجل فارغ بعد. أول إجراء في الإدارة يظهر هنا.') + '</td></tr>') + '</tbody></table></div>'
      + '<div class="more"><span class="small muted">يعرض ' + n(list.length) + ' من ' + n(a.rows.length) + ' إجراء محمّل' + (a.end ? '، وهذه بداية السجل.' : '.') + '</span>' + (a.end ? '' : '<button class="btn sm ghost" data-a="auMore"' + (a.busy ? ' disabled' : '') + '>' + (a.busy ? 'جارٍ التحميل…' : 'حمّل الأقدم') + '</button>') + '</div></div>';
  }
  document.addEventListener('click', (e) => { const z = e.target.closest('[data-af]'); if (z) { S.af = z.dataset.af; render(); } });
  document.addEventListener('input', (e) => { if (e.target.id !== 'aq') return; S.aq = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#aq'); q.focus(); q.setSelectionRange(pos, pos); });

  // ---------- النسخ والاسترجاع
  function bkPage() {
    const b = S.bk; if (!b) return skel('bk');
    const L = { daily: 'يومية', monthly: 'شهرية', manual: 'يدوية' };
    const rows = (b.r2 || []).slice(0, 20).map((o) => ({ ts: o.ts, where: 'خارج القاعدة (R2) — ' + (L[o.key.split('/')[0]] || ''), k: o.key, size: o.size })).concat((b.backups || []).slice(0, 10).map((x) => ({ ts: x.ts, where: 'داخل القاعدة #' + x.id, i: x.id, size: x.size })));
    const kb = (s) => s > 1048576 ? (s / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(s / 1024)) + ' ك.ب';
    return head('نسخة كاملة كل يوم تلقائياً، في مكانين')
      + '<div class="row2" style="margin-top:0"><div class="panel"><h2>' + ic('shield') + 'النسخ المحفوظة<span class="aside"><button class="btn sm" data-a="bkNow">' + ic('plus') + 'نسخة الآن</button></span></h2>'
      + (rows.length ? '<div class="tblwrap"><table><thead><tr><th>الوقت</th><th>المكان</th><th>الحجم</th><th></th></tr></thead><tbody>' + rows.map((r) => '<tr><td class="small">' + fmtDT(r.ts) + '</td><td>' + r.where + '</td><td class="small muted">' + kb(r.size) + '</td><td style="white-space:nowrap"><button class="btn sm ghost" data-a="dl" ' + (r.k ? 'data-k="' + esc(r.k) + '"' : 'data-i="' + r.i + '"') + '>' + ic('download') + 'تنزيل</button> <button class="btn sm ghost danger" data-a="res" ' + (r.k ? 'data-k="' + esc(r.k) + '"' : 'data-i="' + r.i + '"') + '>' + ic('history') + 'استرجاع</button></td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">لا نسخ بعد. خذ أول نسخة الآن، ثم تُؤخذ نسخة كل يوم تلقائياً.</div>') + '</div>'
      + '<div class="panel"><h2>' + ic('help') + 'كيف تحمي بياناتك</h2><div class="att"><div class="dot o">' + ic('shield') + '</div><div class="t"><b>مقفلة ضد الحذف</b><span>النسخ اليومية 30 يوماً، والشهرية سنة، لا يحذفها أحد قبل ذلك.</span></div></div><div class="att"><div class="dot o">' + ic('history') + '</div><div class="t"><b>الاسترجاع آمن</b><span>يأخذ لقطة من الوضع الحالي أولاً، فيمكن التراجع عنه.</span></div></div><div class="att"><div class="dot w">' + ic('download') + '</div><div class="t"><b>احتفظ بنسخة عندك</b><span>نزّل نسخة كل أسبوع واحفظها في Google Drive أو جهازك.</span></div></div>'
      + (b.offsite ? '' : '<div class="err" style="margin:10px 0 0">التخزين الخارجي (R2) غير مربوط بهذا الخادم.</div>') + '</div></div>';
  }

  // ---------- 1.91 عملاء كل أخصائي، والموارد والحدود
  const clCell = (r) => { const c = r.clients; if (!c || c.total == null) return '<span class="muted">لم يبلّغ بعد</span>'; return '<b class="num">' + c.total + '</b> <span class="muted">(' + n(c.active) + ' نشط)</span>' + (c.linked ? '<br><span class="muted">' + n(c.linked) + ' على «زنها»</span>' : ''); };
  const BILL = 'https://dash.cloudflare.com/?to=/:account/workers/plans';
  const bytes = (b) => b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' ج.ب' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' م.ب' : b >= 1024 ? Math.round(b / 1024) + ' ك.ب' : (b || 0) + ' بايت';
  const qty = (m, v) => m.unit === 'b' ? bytes(v) : Number(v || 0).toLocaleString('en-US');
  function alertsHtml(list, max) {
    return (list || []).slice(0, max || 99).map((a) => { const store = a.unit === 'b' || a.key === 'req', ai = a.unit === 'ai';
      return '<div class="att"><div class="dot ' + (a.level === 'crit' ? 'e' : 'w') + '">' + ic(ai ? 'sparkles' : store ? 'gauge' : 'alert') + '</div><div class="t"><b>' + esc(a.title) + ' — <span class="num">' + a.pct + '%</span>' + (a.level === 'crit' ? ' (خطر)' : '') + '</b><span>'
        + (ai ? (a.glob ? 'من الحد اليومي للمحطة كلها' : 'أعلى أخصائي اليوم من حده اليومي' + (a.top ? ' (<span class="ltr">' + esc(a.top) + '</span>)' : '')) : 'من الحد المسموح في خطتك الحالية') + '</span></div>'
        + (store ? '<a class="btn sm ' + (a.level === 'crit' ? '' : 'ghost') + '" href="' + BILL + '" target="_blank" rel="noopener">أضف مساحة</a>' : '<button class="lnk" data-go="res">التفاصيل</button>') + '</div>'; }).join('');
  }
  const bar = (pct) => { const p = Math.min(100, pct || 0); return '<div class="meter"><i class="' + (p >= 90 ? 'crit' : p >= 70 ? 'warn' : '') + '" style="width:' + Math.max(p, 1) + '%"></i></div>'; };
  function resPage() {
    const r = S.res; if (!r) return skel('res');
    const crit = r.alerts.some((a) => a.level === 'crit' && a.unit !== 'ai');
    const meters = r.meters.map((m) => '<div class="mrow"><div class="mt"><b>' + esc(m.title) + '</b><span class="muted small">' + (m.known ? qty(m, m.used) + ' من ' + qty(m, m.cap) : 'غير مربوطة') + '</span></div>' + (m.known ? bar(m.pct) + '<span class="num mp">' + m.pct + '%</span>' : '<span class="muted small">' + (m.key === 'req' ? 'تحتاج مفتاح إحصاءات Cloudflare' : 'وصلة المحطة غير مربوطة') + '</span>') + '</div>').join('');
    const ST = [['vault', 'خزنات الأخصائيين (بيانات العملاء المشفّرة)'], ['msgs', 'الرسائل والمحادثات'], ['media', 'الصور والوسائط (في القاعدة)'], ['mediaR2', 'الصور والوسائط (في R2)'], ['posts', 'المنشورات والتعليقات'], ['xfer', 'نقل الحسابات بين الأجهزة'], ['backups', 'نسخ الإدارة الاحتياطية (R2)'], ['admin', 'قاعدة الإدارة'], ['other', 'أخرى (إعدادات ودعوات وعدّادات)']].filter(([k]) => r.storage[k] != null);
    const tot = ST.reduce((a, [k]) => a + (r.storage[k] || 0), 0) || 1;
    const store = '<table><thead><tr><th>الوظيفة</th><th>المساحة</th><th style="width:40%"></th></tr></thead><tbody>' + ST.map(([k, l]) => '<tr><td>' + l + '</td><td class="small">' + bytes(r.storage[k]) + '</td><td>' + '<div class="meter thin"><i style="width:' + Math.max(1, Math.round(r.storage[k] / tot * 100)) + '%"></i></div></td></tr>').join('') + '</tbody></table>';
    const ai = r.ai ? '<table><thead><tr><th>الخدمة</th><th>استهلاك اليوم</th><th>الحد</th><th>الأعلى</th></tr></thead><tbody>' + r.ai.map((a) => '<tr><td>' + esc(a.title) + '</td><td class="num">' + a.used + '</td><td class="small muted">' + (a.glob ? n(a.cap) + ' للمحطة' : n(a.cap) + ' لكل أخصائي') + '</td><td>' + bar(a.maxPct) + '</td></tr>').join('') + '</tbody></table>' : '<div class="empty">وصلة المحطة غير مربوطة.</div>';
    return head('خطتك الحالية: ' + (r.plan === 'paid' ? 'Workers المدفوعة' : 'المجانية') + '. ننبّهك عند ' + pc(70) + ' من أي حد، ونعدّه خطراً عند ' + pc(90) + '.', '<a class="btn ' + (crit ? '' : 'ghost') + '" href="' + BILL + '" target="_blank" rel="noopener">' + ic('plus') + 'أضف مساحة</a>')
      + (r.alerts.length ? '<div class="panel" style="margin-bottom:18px"><h2>' + ic('bell') + 'تنبيهات</h2>' + alertsHtml(r.alerts) + '</div>' : '<div class="panel okbar">' + ic('checkCircle') + 'كل الموارد ضمن الحدود الآمنة.</div>')
      + '<div class="row2" style="margin-top:0"><div class="panel"><h2>' + ic('gauge') + 'الحدود</h2>' + meters + '</div><div class="panel"><h2>' + ic('layers') + 'المساحة لكل وظيفة</h2><div class="tblwrap">' + store + '</div></div></div>'
      + '<div class="panel" style="margin-top:18px"><h2>' + ic('sparkles') + 'الذكاء الاصطناعي اليوم<span class="aside">يُصفَّر يومياً منتصف الليل UTC</span></h2>' + aiCapHtml(r.aiAll) + '<div class="tblwrap">' + ai + '</div></div>';
  }

  // ---------- 1.92 مستخدمو تطبيق «زنها»
  S.zf = 'all'; S.zq = '';
  const zSt = (u) => { const t = Date.now() / 1000; if (!u.last) return ['unk', 'لم يُسجَّل بعد']; const d = t - u.last; return d < 86400 ? ['today', 'دخل اليوم'] : d < 7 * 86400 ? ['week', 'هذا الأسبوع'] : d < 30 * 86400 ? ['idle7', 'غائب أكثر من أسبوع'] : ['idle30', 'غائب أكثر من شهر']; };
  const ZP = { today: 'p-active', week: 'p-trial', idle7: 'p-trial_ended', idle30: 'p-expired', unk: 'p-off' };
  function zuPage() {
    const z = S.zu; if (!z) return skel('zu');
    if (!z.linked) return head('') + '<div class="panel empty">وصلة المحطة غير مربوطة بعد.</div>';
    const c = z.counts, q = S.zq.trim().toLowerCase(), rows = z.list.map((u) => Object.assign({ st: zSt(u) }, u));
    const pass = (u) => (S.zf === 'all' || u.st[0] === S.zf || (S.zf === 'idle7' && u.st[0] === 'idle30')) && (!q || (u.name + ' ' + u.spec).toLowerCase().includes(q)), list = rows.filter(pass);
    const kp = [['all', 'كل المستخدمين', c.total, 'users'], ['today', 'دخلوا اليوم', c.today, 'sunrise'], ['week', 'خلال 7 أيام', c.week, 'calendar'], ['idle7', 'غائبون أكثر من أسبوع', c.idle7, 'clock'], ['idle30', 'غائبون أكثر من شهر', c.idle30, 'hourglass']];
    return head('مستخدمو تطبيق العملاء «زنها»: الأعداد والأسماء وآخر ظهور فقط، بلا أي بيانات صحية أو رسائل.')
      + '<div class="zk">' + kp.map(([k, l, v, i]) => '<button class="zkc' + (S.zf === k ? ' on' : '') + '" data-zf="' + k + '">' + ic(i) + '<b class="num">' + (v || 0) + '</b><span>' + l + '</span></button>').join('') + '</div>'
      + (c.unknown ? '<p class="small muted" style="margin:-6px 0 14px">' + n(c.unknown) + ' لم يُسجَّل آخر ظهورهم بعد؛ يُسجَّل عند فتحهم التطبيق بعد هذا التحديث.</p>' : '')
      + '<div class="row2" style="margin-top:0"><div class="panel" style="padding:6px 12px"><div class="tools" style="margin:10px 4px"><label class="srch">' + ic('search') + '<input id="zq" type="search" placeholder="ابحث بالاسم أو الأخصائي" value="' + esc(S.zq) + '" aria-label="بحث"></label></div><div class="tblwrap"><table><thead><tr><th>المستخدم</th><th>الأخصائي</th><th>آخر ظهور</th><th>انضم</th></tr></thead><tbody>'
      + (list.length ? list.map((u) => '<tr><td><b>' + esc(u.name || 'بلا اسم') + '</b></td><td class="small">' + esc(u.spec) + '</td><td><span class="pill ' + ZP[u.st[0]] + '">' + u.st[1] + '</span>' + (u.last ? '<br><span class="small muted">' + ago(u.last) + '</span>' : '') + '</td><td class="small">' + fmtD(u.created) + '</td></tr>').join('') : '<tr><td colspan="4" class="empty">لا مستخدم يطابق البحث أو التصفية.<br><button class="btn sm ghost" data-a="clearZ">امسح البحث والتصفية</button></td></tr>') + '</tbody></table></div></div>'
      + '<div class="panel"><h2>' + ic('users') + 'حسب الأخصائي</h2><div class="tblwrap"><table><thead><tr><th>الأخصائي</th><th>مستخدموه</th><th>اليوم</th><th>غائبون +7</th></tr></thead><tbody>' + z.bySpec.map((s2) => '<tr><td>' + esc(s2.spec) + '</td><td class="num">' + s2.total + '</td><td class="num">' + s2.today + '</td><td class="num">' + s2.idle7 + '</td></tr>').join('') + '</tbody></table></div></div></div>';
  }
  document.addEventListener('click', (e) => { const z = e.target.closest('[data-zf]'); if (z) { S.zf = z.dataset.zf; render(); } });
  document.addEventListener('input', (e) => { if (e.target.id !== 'zq') return; S.zq = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#zq'); q.focus(); q.setSelectionRange(pos, pos); });

  // ---------- إ2: إدارة الأخصائي (لوحة جانبية) ومفتاح التوقيع
  // الرخصة توقَّع في هذا المتصفح بمفتاح المدير الخاص بعد فتحه بكلمة سر المدير؛ المفتاح لا يُرسل ولا يُحفظ، ويُقفل تلقائياً بعد 15 دقيقة.
  const K = { priv: null, t: 0, pub: null };
  const keyOn = () => K.priv && Date.now() - K.t < 15 * 60e3;
  async function unlock(pw) {
    const ra = await api('GET', '/api/store/keys:auth'); if (!ra.v) throw new Error('لم يُعدّ حساب المدير بعد. افتح «الإدارة الكاملة» مرة أولاً.');
    const box = JSON.parse(decodeURIComponent(escape(atob(ra.v.ct)))), auth = box.auth;
    try { K.priv = await window.HSec.unwrapPriv(auth.wrap, pw); } catch (e) { throw new Error('كلمة سر المدير غير صحيحة'); } K.pub = auth.pub; K.t = Date.now();
  }
  async function license(x) { const t = Math.floor(Date.now() / 1000), lu = /^lu:(.+)$/.exec(x.note || ''), pl = { v: 1, t: 'em', u: 'em:' + x.email, em: x.email, n: x.name, iat: t, exp: x.exp || 0 }; if (lu) pl.lu = lu[1]; if (x.pl) pl.pl = x.pl; if (x.lim) pl.lim = x.lim; K.t = Date.now(); return window.HSec.sign(K.priv, pl); }
  async function spSave(x, resign) { const body = { email: x.email, name: x.name, exp: x.exp || 0, status: x.status || 'active', note: x.note || '', devmax: x.devmax == null ? 2 : x.devmax }; if (x.wa !== undefined) body.wa = x.wa; if (resign) body.lic = await license(x); await api('POST', '/api/specialists', body); }
  const dlgOpen = (html) => { let d = $('#dlg'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg'; d.className = 'drawer'; document.body.appendChild(d); d.addEventListener('close', () => { S.open = null; }); } d.innerHTML = html; if (!d.open) d.showModal(); };
  const keyBox = (msg) => keyOn() ? '<div class="keyst on">' + ic('lock') + 'مفتاح التوقيع مفتوح لهذه الجلسة</div>' : '<div class="keybox"><div class="keyst">' + ic('lock') + (msg || 'تفعيل الاشتراك والتمديد يحتاجان مفتاح التوقيع') + '</div><div class="kr"><input id="kpw" type="password" autocomplete="current-password" placeholder="كلمة سر المدير" aria-label="كلمة سر المدير"><button class="btn sm" data-a="unlock">فتح المفتاح</button></div><div id="kerr" class="small" style="color:var(--err)"></div></div>';
  function drawer(email) {
    const r = (S.sp || []).find((x) => x.email === email); if (!r) return; S.open = email; const st = stOf(r), t = Date.now() / 1000;
    const per = [[30, 'شهر'], [90, '3 أشهر'], [365, 'سنة']].map(([d, l]) => '<button class="btn sm ghost" data-a="sub" data-d="' + d + '"' + (keyOn() ? '' : ' disabled') + '>' + l + '</button>').join('');
    dlgOpen('<form method="dialog" class="dh"><div><h3>' + esc(r.name) + '</h3><span class="ltr muted small">' + esc(r.email) + '</span></div><span class="pill p-' + st + '">' + ST_L[st] + '</span><button class="x" aria-label="إغلاق">' + ic('xCircle') + '</button></form>'
      + '<div class="db"><dl class="facts"><div><dt>تنتهي</dt><dd>' + (r.exp ? fmtD(r.exp) + (r.exp > t ? ' <span class="muted">(بعد ' + dayW(daysLeft(r.exp)) + ')</span>' : ' <span style="color:var(--err)">(انتهت)</span>') : 'بلا انتهاء') + '</dd></div><div><dt>سجّل</dt><dd>' + fmtD(r.created) + '</dd></div><div><dt>آخر دخول</dt><dd>' + ago(r.last_seen) + '</dd></div></dl>'
      + '<section><h4>الاشتراك</h4>' + keyBox() + '<p class="small muted">تفعيل اشتراك يبدأ من ' + (r.exp && r.exp > t ? 'نهاية مدته الحالية' : 'اليوم') + ':</p><div class="btns">' + per + '</div>'
      + (st === 'trial' || st === 'trial_ended' ? '<div class="btns" style="margin-top:8px"><button class="btn sm ghost" data-a="trial7"' + (keyOn() ? '' : ' disabled') + '>تمديد التجربة 7 أيام</button></div>' : '') + '</section>'
      + '<section><h4>التواصل</h4><div class="kr"><input id="dwa" type="tel" dir="ltr" placeholder="بمفتاح الدولة، مثل +20 100 123 4567" value="' + esc(r.wa || '') + '" aria-label="رقم الواتساب"><button class="btn sm ghost" data-a="saveWa">حفظ</button></div>' + (r.wa ? '<p style="margin:8px 0 0">' + waBtn(r, 'افتح واتساب') + '</p>' : '') + '</section>'
      + '<section><h4>الأجهزة</h4><div class="kr"><label class="small muted" for="ddm">الحد</label><select id="ddm">' + [1, 2, 3, 5, 0].map((v) => '<option value="' + v + '"' + ((r.devmax == null ? 2 : r.devmax) === v ? ' selected' : '') + '>' + (v ? v : 'بلا حد') + '</option>').join('') + '</select></div>'
      + ((r.devices || []).length ? '<ul class="devs">' + r.devices.map((d) => '<li><span>' + esc(d.label || 'جهاز') + ' <span class="muted small">آخر استعمال ' + ago(d.last) + '</span></span><button class="lnk" data-a="devFree" data-dev="' + esc(d.dev) + '">تحرير</button></li>').join('') + '</ul>' : '<p class="small muted">لم يدخل من أي جهاز بعد.</p>') + '</section>'
      + '<section class="danger"><h4>الحساب</h4><div class="btns"><button class="btn sm ghost" data-a="toggle">' + (r.status === 'off' ? 'إعادة تفعيل الحساب' : 'إيقاف الحساب') + '</button><button class="btn sm ghost danger" data-a="spDel">حذف الأخصائي</button></div></section></div>');
  }
  function newForm() {
    dlgOpen('<form method="dialog" class="dh"><div><h3>أخصائي جديد</h3><span class="muted small">يدخل «زنها Pro» ببريده (Google أو كلمة سر)</span></div><button class="x" aria-label="إغلاق">' + ic('xCircle') + '</button></form><div class="db">'
      + '<label class="fl">البريد<input id="nem" type="email" dir="ltr" placeholder="doctor@gmail.com"></label><label class="fl">الاسم<input id="nnm" placeholder="د. سارة أحمد"></label><label class="fl">رقم الواتساب (اختياري)<input id="nwa" type="tel" dir="ltr" placeholder="+201001234567"></label>'
      + '<div class="two"><label class="fl">المدة<select id="nd"><option value="14">تجربة 14 يوماً</option><option value="30" selected>شهر</option><option value="90">3 أشهر</option><option value="365">سنة</option><option value="0">بلا انتهاء</option></select></label><label class="fl">حد الأجهزة<select id="ndm"><option>1</option><option selected>2</option><option>3</option><option>5</option><option value="0">بلا حد</option></select></label></div>'
      + keyBox('إضافة أخصائي تحتاج مفتاح التوقيع') + '<div id="nerr" class="small" style="color:var(--err)"></div><p><button class="btn" data-a="spAdd"' + (keyOn() ? '' : ' disabled') + '>' + ic('userPlus') + 'إضافة</button></p></div>');
  }
  async function spReload() { S.au = null; S.sp = (await api('GET', '/api/specialists')).specialists; S.ov = null; S.ov = await api('GET', '/api/overview'); render(); if (S.open) drawer(S.open); }
  async function act(name, el) {
    const r = (S.sp || []).find((x) => x.email === S.open), t = Math.floor(Date.now() / 1000);
    if (name === 'unlock') { const pw = ($('#kpw') || {}).value || ''; if (!pw) return; try { await unlock(pw); } catch (e) { $('#kerr').textContent = e.message; return; } if (S.open) drawer(S.open); else if ((window.ZCP || {})[page()]) render(); else newForm(); toast('فُتح مفتاح التوقيع لمدة 15 دقيقة'); return; }
    if (name === 'spNew') return newForm();
    if (name === 'spAdd') {
      const em = $('#nem').value.trim().toLowerCase(), nm = $('#nnm').value.trim(), d = +$('#nd').value, wa = $('#nwa').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { $('#nerr').textContent = 'اكتب بريد الأخصائي'; return; } if (!nm) { $('#nerr').textContent = 'اكتب اسم الأخصائي'; return; }
      if ((S.sp || []).some((x) => x.email === em)) { $('#nerr').textContent = 'هذا البريد مضاف من قبل'; return; }
      try { await spSave({ email: em, name: nm, exp: d ? t + d * 86400 : 0, status: d === 14 ? 'trial' : 'active', devmax: +$('#ndm').value, wa: wa || undefined }, true); } catch (e) { $('#nerr').textContent = e.message; return; }
      $('#dlg').close(); toast('أُضيف ' + nm + ' — يدخل ببريده الآن'); return spReload();
    }
    if (!r) return; const base = r.exp && r.exp > t ? r.exp : t;
    if (name === 'sub') { const d = +el.dataset.d; await spSave(Object.assign({}, r, { status: 'active', exp: base + d * 86400 }), true); toast('فُعّل اشتراك ' + r.name + ' حتى ' + fmtD(base + d * 86400)); return spReload(); }
    if (name === 'trial7') { await spSave(Object.assign({}, r, { status: 'trial', exp: base + 7 * 86400 }), true); toast('مُدّدت تجربة ' + r.name + ' حتى ' + fmtD(base + 7 * 86400)); return spReload(); }
    if (name === 'toggle') { const off = r.status !== 'off'; if (off && !confirm('إيقاف حساب ' + r.name + '؟ لن يستطيع الدخول حتى تعيد تفعيله.')) return; await spSave(Object.assign({}, r, { status: off ? 'off' : (r.exp && r.exp < t && r.status === 'trial' ? 'trial' : 'active') }), false); toast(off ? 'أُوقف الحساب' : 'أُعيد تفعيل الحساب'); return spReload(); }
    if (name === 'saveWa') { const v = $('#dwa').value.trim(); await spSave(Object.assign({}, r, { wa: v }), false); toast(v ? 'حُفظ رقم الواتساب' : 'حُذف رقم الواتساب'); return spReload(); }
    if (name === 'devFree') { if (!confirm('تحرير هذا الجهاز؟ سيُطلب منه الدخول من جديد.')) return; await api('DELETE', '/api/specialists/' + encodeURIComponent(r.email) + '/devices/' + encodeURIComponent(el.dataset.dev)); toast('حُرّر الجهاز'); return spReload(); }
    if (name === 'spDel') { const t2 = prompt('حذف ' + r.name + ' نهائياً من «زنها Pro»؟ لن يستطيع الدخول، وتبقى بيانات عملائه على أجهزته.\nللتأكيد اكتب بريده:'); if (t2 === null) return; if (t2.trim().toLowerCase() !== r.email) { toast('لم يُحذف: البريد غير مطابق'); return; } await api('DELETE', '/api/specialists/' + encodeURIComponent(r.email)); $('#dlg').close(); toast('حُذف ' + r.name); return spReload(); }
  }
  document.addEventListener('change', async (e) => { if (e.target.id !== 'ddm' || !S.open) return; const r = (S.sp || []).find((x) => x.email === S.open); try { await spSave(Object.assign({}, r, { devmax: +e.target.value }), false); toast('حُدّث حد الأجهزة'); await spReload(); } catch (x) { toast(x.message); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'kpw') { e.preventDefault(); act('unlock'); } });

  // ---------- 0.7 التثبيت على سطح المكتب
  const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  let instEv = null; window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instEv = e; S.canInstall = true; render(); });
  window.addEventListener('appinstalled', () => { instEv = null; S.canInstall = false; render(); toast('ثُبّتت «إدارة زنها» على جهازك'); });
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => { });
  async function doInstall() { if (!instEv) { toast('من قائمة المتصفح اختر «تثبيت إدارة زنها»'); return; } instEv.prompt(); const r = await instEv.userChoice.catch(() => null); instEv = null; S.canInstall = false; render(); if (r && r.outcome === 'accepted') toast('جارٍ التثبيت…'); }

  const reviewLabels = ['سحب الصلاحية','المكتبة فقط','المكتبة والمجتمع'];
  function reviewerRows(term) {
    const q = term.trim().toLowerCase();
    const rows = S.rv.people.map((r,i) => ({r,i})).filter(({r}) =>
      q ? (r.name+' '+r.email).toLowerCase().includes(q) : r.level);
    return rows.slice(0,q?30:rows.length).map(({r,i}) =>
      '<div class="rvRow"><div><b>'+esc(r.name)+'</b><br><bdi dir="ltr">'+esc(r.email)+'</bdi></div>'+
      '<div>'+(r.level?reviewLabels[r.level]:'غير معيّن')+
      (!r.eligible?' · الحساب غير فعّال':'')+(r.changed?'<div class="small muted">'+fmtDT(r.changed)+'</div>':'')+'</div>'+
      '<div class="rvActions">'+[1,2,0].filter(v=>v!==r.level && (!v||r.eligible)).map(v=>
        '<button class="btn '+(v?'ghost':'ghost danger')+'" data-a="review" data-i="'+i+'" data-k="'+v+'">'+reviewLabels[v]+'</button>').join('')+'</div></div>'
    ).join('') || '<p class="muted">'+(q?'لم نجد أخصائيًا مطابقًا.':'ابحث عن أخصائي لتعيين أول مراجع.')+'</p>';
  }
  function reviewers() {
    if(!S.rv)return skel('rv');
    const active=S.rv.people.filter(r=>r.level && r.eligible), posts=active.filter(r=>r.level===2);
    return head('زنها كوفي · صلاحية المراجعة لا تمنح دخولًا للوحة الإدارة')+
      '<div class="rvHero"><div>مراجعون فعّالون<b>'+n(active.length)+'</b></div><div>روابط معلّقة<b>'+n(S.rv.pending.books)+'</b></div><div>منشورات معلّقة<b>'+n(S.rv.pending.posts)+'</b></div></div>'+
      (!active.length?'<p role="status">لا يوجد مراجع فعّال. ستظل المساهمات معلّقة.</p>':!posts.length?'<p>منشورات المجتمع تنتظر تعيين مراجع للمجتمع.</p>':'')+
      '<section class="panel"><label for="rvSearch"><b>تعيين مراجع أو تعديل صلاحياته</b></label>'+
      '<p class="muted">المكتبة تشمل مراجعة روابط المراجع. المجتمع يضيف طلبات المراجع والأرفف المقترحة. لا يستطيع المراجع اعتماد مساهمته.</p>'+
      '<input id="rvSearch" type="search" placeholder="ابحث باسم الأخصائي أو بريده" autocomplete="off" aria-label="ابحث باسم الأخصائي أو بريده">'+
      '<div id="rvList">'+reviewerRows('')+'</div></section>';
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='rvSearch')$('#rvList').innerHTML=reviewerRows(e.target.value);
  });
  async function editReviewer(i,level) {
    const r=S.rv.people[i];
    if(S.busy || !confirm(reviewLabels[level]+' — '+r.name+' ('+r.email+')؟'))return;
    S.busy=true;
    try {
      await api('POST','/api/coffee-reviewers',{email:r.email,level,previous:r.level});
      S.rv=null; await load(); if(!S.err)toast('حُفظت الصلاحية في سجل التدقيق');
    } catch(e){toast(e.message);}
    finally {S.busy=false;}
  }
  function render() {
    const pg = page(), X = (window.ZCP || {})[pg], ready = X ? !S.err : S[KEY[pg]], failed = S.err && !ready;      // صفحات «المال» (ZCP) بياناتها عندها
    const body = failed ? errState() : X ? X.page() : pg === 'sp' ? spPage() : pg === 'bk' ? bkPage() : pg === 'res' ? resPage() : pg === 'zu' ? zuPage() : pg === 'foods' ? G3Admin.view() : pg === 'rv' ? reviewers() : pg === 'audit' ? auPage() : ovPage();
    document.title = TITLE[pg] + ' — إدارة زنها';
    const off = S.off ? '<div class="note off" role="status">' + ic('wifiOff') + '<span><b>أنت غير متصل بالإنترنت.</b> تعرض الصفحة آخر ما حُمّل، وتتحدّث تلقائياً عند عودة الاتصال.</span></div>' : '';
    const bad = S.err && !failed ? '<div class="note bad" role="alert">' + ic('alert') + '<span>' + esc(S.err) + '</span><button class="lnk" data-a="retry">أعد المحاولة</button></div>' : '';
    const g = { v: S.gq, f: document.activeElement && document.activeElement.id === 'gq' };
    $('#app').innerHTML = '<button class="skip" data-a="skip">تخطَّ إلى المحتوى</button><div class="shell">' + side() + '<main id="main" tabindex="-1" data-pg="' + pg + '">' + off + bad + body + '</main></div>';
    const cur = $('.navs [aria-current="page"]'); if (cur && innerWidth <= 820) { const nv = cur.parentElement; nv.scrollLeft += cur.getBoundingClientRect().left - nv.getBoundingClientRect().left - (nv.clientWidth - cur.offsetWidth) / 2; }      // الجوال: القسم الحالي ظاهر في شريط الأقسام
    if (g.f) { const q = $('#gq'); q.focus(); q.setSelectionRange(g.v.length, g.v.length); gsUpdate(); }
  }
  async function load() {
    const pg = page(); S.err = ''; if (!S[KEY[pg]]) render();      // الهيكل فوراً، ثم المحتوى عند وصوله
    try {
      if (!S.me) S.me = (await api('GET', '/api/me')).me;
      const fresh = !S[KEY[pg]];
      if (!S.ov) S.ov = await api('GET', '/api/overview');
      if (pg === 'sp' && !S.sp) S.sp = (await api('GET', '/api/specialists')).specialists;
      if (pg === 'bk' && !S.bk) S.bk = await api('GET', '/api/backups');
      if (pg === 'res' && !S.res) S.res = await api('GET', '/api/resources');
      if (pg === 'zu' && !S.zu) S.zu = await api('GET', '/api/zusers');
      if ((window.ZCP || {})[pg] && window.ZCP[pg].load) await window.ZCP[pg].load();
      if(pg==='foods') S.foods=await api('GET','/api/grams-foods');
      if (pg === 'rv') { S.rv=await api('GET','/api/coffee-reviewers'); S.at.rv=Date.now(); }
      if (pg === 'audit' && !S.au) { const j = await api('GET', '/api/audit'); S.au = { rows: j.rows, end: j.rows.length < 100 }; }
      if (fresh || !S.at[pg]) S.at[pg] = Date.now();
    } catch (e) { S.err = e.status === 401 ? 'انتهت جلسة الدخول. أعد تحميل الصفحة لتدخل من جديد.' : e.status === 403 ? 'هذا القسم لا يتاح بصلاحياتك.' : e.message; }
    S.busy = false; render();
  }
  async function refresh() { S.busy = true; S.err = ''; S.ov = null; S[KEY[page()]] = null; render(); await load(); if (!S.err) toast('حُدّثت البيانات'); }
  window.addEventListener('offline', () => { S.off = true; render(); });
  window.addEventListener('online', () => { S.off = false; refresh(); });
  async function getFile(q) { const r = await fetch(q, { credentials: 'same-origin', cache: 'no-store' }); if (!r.ok) throw new Error('تعذّر التنزيل'); const m = /filename="([^"]+)"/.exec(r.headers.get('content-disposition') || ''); const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = m ? m[1] : 'zenha_admin_backup.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  // 2.41 السقف اليومي الإجمالي: المالك يحدد عدد طلبات الذكاء للمحطة كلها في اليوم، ونسبة يقف بعدها العملاء ويكمل الأخصائيون
  function aiCapHtml(g) {
    if (!g) return '<p class="small muted">السقف اليومي يظهر لما وصلة المحطة تكون مربوطة.</p>';
    const pct = g.cap ? Math.round(g.used / g.cap * 100) : 0;
    return '<div class="aicap"><p><b>السقف اليومي للمحطة كلها:</b> ' + (g.cap ? n(g.used) + ' من ' + n(g.cap) + ' طلب ' + bar(pct) : n(g.used) + ' طلب النهارده • <span class="muted">من غير سقف</span>') + '</p>'
      + '<div class="aicapf"><label>السقف (طلب في اليوم، 0 = من غير سقف) <input id="aicapN" type="number" min="0" max="1000000" inputmode="numeric" value="' + (g.cap || 0) + '"></label>'
      + '<label>العملاء يقفوا عند (٪) <input id="aicapP" type="number" min="10" max="100" inputmode="numeric" value="' + (g.pri || 80) + '"></label>'
      + '<button class="btn" data-a="aiCap">' + ic('checkCircle') + 'احفظ</button></div>'
      + '<p class="small muted">لما الاستهلاك يوصل النسبة دي، طلبات العملاء تقف ويكمل الأخصائيون لحد السقف. ولما يوصل السقف، الكل يشوف «المساعد مشغول النهارده، جرّب بكرة». بيتصفّر كل يوم.</p></div>';
  }
  document.addEventListener('click', async (e) => {
    const go = e.target.closest('[data-go]'); if (go) { location.hash = '#/' + go.dataset.go; return; }
    const f = e.target.closest('[data-f]'); if (f) { S.f = f.dataset.f; render(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.k, i = a.dataset.i;
    if (a.dataset.a === 'review') return editReviewer(+i,+k);
    if (a.dataset.a === 'install') { doInstall(); return; }
    if (a.dataset.a === 'skip') { const m = $('#main'); if (m) m.focus(); return; }
    if (a.dataset.a === 'refresh') { if (!S.busy) refresh(); return; }
    if (a.dataset.a === 'retry') { S.err = ''; render(); load(); return; }
    if (a.dataset.a === 'reload') { location.reload(); return; }
    if (a.dataset.a === 'clearF') { S.q = ''; S.f = 'all'; render(); return; }
    if (a.dataset.a === 'clearZ') { S.zq = ''; S.zf = 'all'; render(); return; }
    if (a.dataset.a === 'clearA') { S.aq = ''; S.af = 'all'; render(); return; }
    if (a.dataset.a === 'auMore') { if (!S.au.busy) auMore(); return; }
    if (a.dataset.a === 'csv') { spCsv(); return; }
    if (['unlock', 'spNew', 'spAdd', 'sub', 'trial7', 'toggle', 'saveWa', 'devFree', 'spDel', 'spOpen'].indexOf(a.dataset.a) >= 0) { e.preventDefault(); try { if (a.dataset.a === 'spOpen') drawer(a.dataset.e); else await act(a.dataset.a, a); } catch (x) { toast(x.message); } return; }
    try {
      if (a.dataset.a === 'aiCap') { const cap = parseInt(document.getElementById('aicapN').value, 10), pri = parseInt(document.getElementById('aicapP').value, 10); const j = await api('POST', '/api/aicap', { cap, pri }); toast(j.cap ? 'اتحفظ: السقف ' + j.cap + ' طلب، والعملاء يقفوا عند ' + j.pri + '٪' : 'اتحفظ: من غير سقف'); S.res = null; await load(); }
      if (a.dataset.a === 'bkNow') { const j = await api('POST', '/api/backup'); toast(j.r2 ? 'أُخذت نسخة وحُفظت خارج القاعدة' : 'أُخذت نسخة داخل القاعدة'); S.bk = null; S.ov = null; S.au = null; await load(); }
      if (a.dataset.a === 'dl') await getFile(k ? '/api/backups/r2?key=' + encodeURIComponent(k) : '/api/backups/' + i);
      if (a.dataset.a === 'res') {
        const t = prompt('الاسترجاع يستبدل بيانات الإدارة الحالية كلها بهذه النسخة، وتُؤخذ لقطة من الوضع الحالي قبله.\nللتأكيد اكتب كلمة: استرجاع'); if (t === null) return;
        if (t.trim() !== 'استرجاع') { toast('لم يُسترجع شيء: كلمة التأكيد غير مطابقة'); return; }
        const j = await api('POST', '/api/restore', Object.assign({ confirm: 'استرجاع' }, k ? { key: k } : { id: +i })); toast('تم الاسترجاع. لقطة الأمان قبله رقم ' + j.safety); S.bk = S.ov = S.sp = S.au = null; await load();
      }
    } catch (x) { toast(x.message); }
  });
  document.addEventListener('input', (e) => { if (e.target.id !== 'q') return; S.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); });
  window.addEventListener('hashchange', () => { load().then(() => { const m = $('#main'); if (m) m.focus({ preventScroll: true }); window.scrollTo(0, 0); }); });
  window.ZC = { S, api, esc, ic, n, toast, render, head, load, LOC, fmtDT, keyOn, keyBox, license };      // 2.81 + مفتاح التوقيع لـ«المدفوعات»      // 2.80 للشاشات الإضافية (billing_ui.js)
  load();
})();
