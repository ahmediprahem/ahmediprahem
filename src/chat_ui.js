// ================= «شات زنها» في «زنها Pro» (0.91) — يُدمج داخل app.js عند /*CHATUI*/
// صفحة محادثات بتنسيق يشبه واتساب: قائمة جانبية بالعملاء وآخر رسالة وعدد غير المقروء، وخيط الرسائل بفواصل أيام وعلامات ✓/✓✓، ومربع كتابة.
// البيانات هي نفسها (c.hx.msgs) والإرسال والقراءة عبر المسار المشفّر نفسه (hxSend)، فلا شيء جديد على المحطة.
var CHT = { sel: '', q: '', stick: true, sent: 0 };
var CH_QUICK = ['أحسنت، استمر 👏', 'تذكير: اشرب الماء 💧', 'سجّل وجباتك اليوم من فضلك', 'موعدنا القادم قريب، ما موعدك المناسب؟'];
function ctDay(ts) { var d = new Date(ts), t = new Date(), y = new Date(Date.now() - 864e5), k = function (x) { return x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate(); }; return k(d) === k(t) ? 'اليوم' : k(d) === k(y) ? 'أمس' : d.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' }); }
function chTime(ts) { return new Date(ts).toLocaleTimeString('ar', { hour: 'numeric', minute: '2-digit' }); }
function chMsgs(c) { return (c.hx && c.hx.msgs) || []; }
function chLast(c) { var m = chMsgs(c); return m[m.length - 1] || null; }
function chClients() { return S.clients.filter(function (c) { return c.hx; }); }
function chUnread() { return chClients().reduce(function (a, c) { return a + ((c.hx && c.hx.unread) || 0); }, 0); }
function chList() {
  var q = String(CHT.q || '').trim().toLowerCase(), rows = chClients().filter(function (c) { return !q || String(c.name || c.code).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { var x = chLast(a), y = chLast(b); return (y ? y.ts : 0) - (x ? x.ts : 0) || String(a.name).localeCompare(String(b.name), 'ar'); });
  return (q ? '' : gpRows()) + rows.map(function (c) {
    var m = chLast(c), un = (c.hx && c.hx.unread) || 0;
    return '<button class="chrow' + (CHT.sel === c.code ? ' on' : '') + '" data-a="czOpen" data-v="' + esc(c.code) + '"><span class="cav">' + esc(initial(c.name)) + '</span><span class="cht2"><b>' + esc(c.name || c.code) + '</b><small>' + (m ? (m.from === 'd' ? (m.read ? '✓✓ ' : '✓ ') : '') + (m.del ? '🚫 حُذفت رسالة' : esc(String(m.t || '').slice(0, 60))) : 'ابدأ المحادثة') + '</small></span><span class="chmeta">' + (m ? '<small' + (un ? ' class="un"' : '') + '>' + esc(ctDay(m.ts) === 'اليوم' ? chTime(m.ts) : ctDay(m.ts)) + '</small>' : '') + (un ? '<em class="hxnb">' + un + '</em>' : '') + '</span></button>';
  }).join('') || '<p class="small" style="padding:12px">لا عملاء مرتبطون بـ«زنها» بعد. ادعُ عميلاً من تبويب «📲 زنها» في ملفه ليظهر هنا.</p>';
}
function chThread(c) {
  var msgs = chMsgs(c), out = '', last = '';
  var prev = null;
  msgs.forEach(function (m) {
    var d = ctDay(m.ts); if (d !== last) { out += '<div class="chsep"><span>' + esc(d) + '</span></div>'; last = d; prev = null; }
    var cont = prev && prev.from === m.from && m.ts - prev.ts < 120000; prev = m;
    if (m.del) { out += '<div class="chb chdel' + (m.from === 'd' ? ' me' : '') + '"><span class="cht3">🚫 ' + (m.from === 'd' ? 'حذفت هذه الرسالة' : 'حُذفت هذه الرسالة') + '</span><small class="chtm">' + chTime(m.ts) + '</small></div>'; return; }      // 1.09 الحذف للجميع
    var sel = m.from === 'd' && CHT.msel === m.ts;
    out += '<div class="chb' + (m.from === 'd' ? ' me' : '') + (cont ? ' cont' : '') + (sel ? ' sel' : '') + (m.sk || m.ski ? ' stk' : '') + '"' + (m.from === 'd' ? ' data-a="czMsel" data-v="' + m.ts + '" title="المس للحذف"' : '') + '>' + (sel ? '<button class="chdelb" data-a="czDel" data-v="' + m.ts + '">🗑 حذف للجميع</button>' : '') + (m.ctx ? '<small class="chcx">بخصوص: ' + esc(m.ctx) + '</small>' : '') + '<span class="cht3">' + (m.sk || m.ski ? chSkImg(m) : m.vo && window.HXV ? HXV.html(m.vo) : m.doc && window.HXD ? (function (h) { return m.pic || m.fl ? h.replace('<b>🔬 فحص طبي</b>', m.fl ? '<b>📄 مستند</b>' : '<b>📷 صورة</b>') : h; })(HXD.html(m.doc, typeof lb7Btns === 'function' ? lb7Btns(m) : '')) : esc(m.t).replace(/\n/g, '<br>')) + '</span><small class="chtm">' + chTime(m.ts) + (m.from === 'd' ? ' <i class="' + (m.read ? 'rd' : '') + '">' + (m.read ? '✓✓' : '✓') + '</i>' : '') + '</small></div>';
  });
  return out || '<div class="empty chempty"><p class="small">لا رسائل بعد. ما يكتبه العميل من «راسل الأخصائي» يظهر هنا مع إشعار، وتستطيع أن تبدأ أنت.</p></div>';
}
// 2.18 (طلب المالك): ترتيب ومسافات صورته الثانية — دائرة خضراء يميناً (ميكروفون والحقل فارغ، وإرسال حين تكتب)، ثم الكاميرا (في المجموعات)، ثم الحقل وأيقونة الملصقات داخله عند طرفه الأيمن. 2.17: الترتيب كالصورة — الميكروفون يمين الحقل والإرسال يساره، والملصقات أيقونة داخل الحقل. 2.15: أيقونات خطية احترافية لشريط الكتابة بدل الإيموجي — من Lucide (ISC) كما هي: mic، smile، x؛ وسهم الإرسال رأس سهم مصمت نحو اليسار بفرضة خلفية طبق الأصل من مرجع المالك (2.16). محلية هنا كي لا نعدّل مكتبة الأيقونات المشتركة
var CZI = { mic: '<rect x="8.6" y="2.6" width="6.8" height="11.8" rx="3.4"/><path d="M18.6 10.9v.8a6.6 6.6 0 0 1-13.2 0v-.8"/><path d="M12 18.4v3.1"/>', smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', sticker: '<path d="M20.5 13.2V7A3.5 3.5 0 0 0 17 3.5H7A3.5 3.5 0 0 0 3.5 7v10A3.5 3.5 0 0 0 7 20.5h6.2"/><path d="M20.5 13.2 13.2 20.5"/><path d="M20.5 13.2h-4.3a3 3 0 0 0-3 3v4.3"/>', cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3.4"/>', send: '<path d="M4.8 11.7 18.3 4.6a.6.6 0 0 1 .85.78L16.2 12l2.95 6.62a.6.6 0 0 1-.85.78L4.8 12.3a.34.34 0 0 1 0-.6Z"/>' };
function czI(n) { return '<svg class="czi czi-' + n + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + CZI[n] + '</svg>'; }
// 2.22 (طلب المالك): تسجيل الصوت مثل واتساب — اضغط مطوّلاً على الميكروفون فيسجّل، وارفع إصبعك فيُرسل؛ السحب بعيداً يلغي، والضغط القصير يلغي مع تلميح. لوحة المفاتيح بالطريقة القديمة
var CZP = null, CZPsw = 0;
function czpEnd(how) {
  var p = CZP; if (!p) return; CZP = null; CZPsw = Date.now();
  var fin = function () { if (how === 'send' && Date.now() - p.t0 >= 600) { A.czRecSend(); return; } HXV.stop(true); CHT.rec = 0; chRe(true); if (how === 'send') toast('اضغط مطوّلاً على الميكروفون للتسجيل، وارفع إصبعك للإرسال'); else if (how === 'move') toast('أُلغي التسجيل'); };
  if (p.ready) fin(); else p.go = fin;
}
document.addEventListener('pointerdown', function (e) {
  var b = e.target.closest && e.target.closest('[data-a="czRec"]'); if (!b || e.button > 0 || CHT.rec || !window.HXV) return;
  e.preventDefault(); var p = CZP = { x: e.clientX, y: e.clientY, t0: Date.now(), ready: 0, go: null };
  ['pointerup', 'pointercancel', 'pointermove'].forEach(function (k) { b.addEventListener(k, function (ev) { if (CZP !== p) return; if (k === 'pointermove') { if (Math.abs(ev.clientX - p.x) > 80 || Math.abs(ev.clientY - p.y) > 80) czpEnd('move'); } else czpEnd(k === 'pointerup' ? 'send' : 'move'); }); });   // iOS: الزر يُزال أثناء الضغط فتصله الأحداث وحده
  HXV.start(function (t) { var el = $('#chRT'); if (el) el.textContent = t; }, function () { CZP = null; A.czRecSend(); })
    .then(function () { CHT.rec = 1; chRe(true); p.ready = 1; if (p.go) p.go(); }).catch(function (er) { CZP = null; toast(er.message); });
});
document.addEventListener('pointermove', function (e) { if (CZP && (Math.abs(e.clientX - CZP.x) > 80 || Math.abs(e.clientY - CZP.y) > 80)) czpEnd('move'); });
document.addEventListener('pointerup', function () { if (CZP) czpEnd('send'); });
document.addEventListener('pointercancel', function () { if (CZP) czpEnd('move'); });
document.addEventListener('click', function (e) { if ((CZP || Date.now() - CZPsw < 500) && e.target.closest && e.target.closest('.chcomp') && e.detail !== 0) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-a="czRec"]')) e.preventDefault(); });
function chPage() {
  var gsel = String(CHT.sel).indexOf('g:') === 0, c = gsel ? null : S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0];
  var side = '<div class="chl"><div class="chsearch"><input id="chQ" type="search" placeholder="ابحث عن عميل" value="' + esc(CHT.q) + '" aria-label="بحث في المحادثات"></div><div class="chrows">' + chList() + '</div></div>';
  var main = gsel ? gpMain() : c ? '<section class="chm"><header class="chh"><button class="sec sm chback" data-a="czBack" aria-label="رجوع إلى المحادثات">›</button><span class="cav">' + esc(initial(c.name)) + '</span><div><b>' + esc(c.name || c.code) + '</b><small>' + (c.hx.sentAt ? 'خطته v' + (c.hx.planV || 1) + ' • ' : '') + 'آخر تحقق ' + hxAgo(HX.last) + '</small></div>' + (c.hx && c.hx.bk ? '<button class="sec sm" data-a="hxRb" data-v="' + esc(c.code) + '" title="لو العميل غيّر جواله أو ضاع منه">🔁 رابط استرجاع</button>' : '') + '<button class="sec sm" data-a="czFile" data-v="' + esc(c.code) + '" style="margin-inline-start:auto">فتح ملفه</button></header>'
    + '<div class="chbody" id="chBody">' + chThread(c) + '</div><div class="chquick">' + CH_QUICK.map(function (q, i) { return '<button class="chip" data-a="czQuick" data-v="' + i + '">' + esc(q) + '</button>'; }).join('') + '</div>'
    + (CHT.rec ? '<div class="chcomp chrec"><button class="sec czb" data-a="czRecX" aria-label="إلغاء التسجيل">' + czI('x') + '</button><span class="vdot" aria-hidden="true"></span><b id="chRT">0:00</b><span class="small" style="flex:1">' + (CHT.rec === 2 ? 'جارٍ الإرسال…' : CZP ? 'ارفع إصبعك للإرسال • اسحب بعيداً للإلغاء' : 'يسجّل… حتى 5 دقائق') + '</span><button class="czsend" data-a="czRecSend" aria-label="إرسال الرسالة الصوتية"' + (CHT.rec === 2 ? ' disabled' : '') + '>' + czI('send') + '</button></div></section>'
      : (CHT.skp ? chSkPanel() : '')
      + '<div class="chcomp czwa">' + (window.HXV && HXV.ok() ? '<button class="czsend czmic" data-a="czRec" aria-label="تسجيل رسالة صوتية">' + czI('mic') + '</button>' : '') + '<button class="czsend czsnd" data-a="czSend" aria-label="إرسال">' + czI('send') + '</button><div class="czin' + (window.HXSK ? ' hassk' : '') + '"><textarea id="chIn" rows="1" maxlength="2000" placeholder="اكتب رسالة…" aria-label="رسالة للعميل"></textarea>' + (window.HXSK ? '<button class="sec chmic czsk' + (CHT.skp ? ' on' : '') + '" data-a="czSkp" aria-label="الملصقات" aria-pressed="' + !!CHT.skp + '">' + czI('sticker') + '</button>' : '') + '</div></div></section>')
    : '<section class="chm chnone"><div class="empty"><p><b>شات زنها</b></p><p class="small">اختر عميلاً من القائمة لتبدأ المحادثة. كل الرسائل مشفّرة بين جوالك وجواله.</p></div></section>';
  return '<div class="chwrap' + (c || gsel ? ' open' : '') + '"><div class="chlbar"><button class="chexit" data-a="home" aria-label="رجوع إلى زنها برو">›</button><b>شات زنها</b></div><div class="hxtop"><h2>💬 شات زنها</h2><small class="small">محادثات الأخصائي مع عملائه، مشفّرة طرفاً لطرف.</small></div><div class="chgrid">' + side + main + '</div></div>';
}
function chMyst() { try { return JSON.parse(localStorage.getItem('zn_myst') || '[]'); } catch (e) { return []; } }      // 1.12 ملصقاتي (على هذا الجهاز)
function chMystSet(a) { try { localStorage.setItem('zn_myst', JSON.stringify(a.slice(0, 40))); } catch (e) { toast('لا مساحة لحفظ الملصق'); } }
function chSkImg(m) {
  if (m.ski) return '<img class="hxsk" src="' + m.ski + '" alt="ملصق">' + (m.from !== 'd' && !chMyst().some(function (x) { return x.img === m.ski; }) ? '<button class="sec sm sksave" data-a="czSkSave" data-v="' + m.ts + '">＋ أضف لملصقاتي</button>' : '');
  if (window.HXST && HXST[m.sk]) return '<img class="hxsk" src="' + HXST[m.sk][2] + '" alt="' + esc(HXST[m.sk][1]) + '">';
  if (window.HXSK) HXSK.load(hxRelay(), function () { chRe(true); }); return '<span class="small">🖼 ' + esc(m.t) + '</span>';
}
function chStg() { try { return localStorage.getItem('zn_stg') || ''; } catch (e) { return ''; } }      // 1.13 شخصية ملصقات الأخصائي (أخصائي/أخصائية)
function chSkPanel() {
  var mine = chMyst().map(function (x, i) { return '<span class="skm"><button data-a="czSkMine" data-v="' + i + '" title="ملصقي"><img src="' + x.img + '" alt=""></button><button class="skx" data-a="czSkDel" data-v="' + i + '" aria-label="حذف من ملصقاتي">✕</button></span>'; }).join('');
  var pack = window.HXST ? Object.keys(HXST).filter(function (k) { var g = chStg(); return HXST[k][0] === 'd' && (!HXST[k][3] || !g || HXST[k][3] === g); }).map(function (k) { return '<button data-a="czSk" data-v="' + k + '" title="' + esc(HXST[k][1]) + '"><img src="' + HXST[k][2] + '" alt="' + esc(HXST[k][1]) + '" loading="lazy"></button>'; }).join('') : (HXSK.load(hxRelay(), function () { chRe(true); }), '<p class="small" style="grid-column:1/-1">جارٍ تحميل الملصقات…</p>');
  return '<div class="chskp" aria-label="الملصقات"><p class="skh">ملصقاتي</p><button class="sknew" data-a="czSkNew" title="إنشاء ملصق من صورة">＋<small>ملصق من صورة</small></button>' + mine + '<p class="skh">ملصقات زنها <span class="skg">' + [['', 'الكل'], ['m', 'أخصائي'], ['f', 'أخصائية']].map(function (x) { return '<button class="' + (chStg() === x[0] ? 'on' : '') + '" data-a="czStg" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></p>' + pack + '</div>';
}
function chSendSki(img) {
  var c = S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0]; if (!c) return; CHT.skp = false; var ts = Date.now();
  hxSend(c, { t: 'msg', text: 'ملصق', ski: img, ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: 'ملصق', ts: ts, ski: img }]); c.hx.unread = 0; persist(c); chRe(true); chRail(); }).catch(hxErr);
}
function chRe(keep) { if (S.view !== 'chat') return; CHT.keep = !!keep; main(); }
function chPaint() {                                                   // رسم الصفحة مع الإبقاء على ما يكتبه الأخصائي وموضع التمرير
  var ta = $('#chIn'), v = ta ? ta.value : '', foc = ta && document.activeElement === ta, q = $('#chQ'), qv = q ? q.value : '', qf = q && document.activeElement === q, bd = $('#chBody'), atEnd = !bd || bd.scrollHeight - bd.scrollTop - bd.clientHeight < 90, top = bd ? bd.scrollTop : 0;
  $('main').innerHTML = chPage(); ta = $('#chIn'); if (ta) { ta.value = v; if (foc) ta.focus(); chGrow(ta); } q = $('#chQ'); if (q && qf) { q.value = qv; q.focus(); try { q.setSelectionRange(qv.length, qv.length); } catch (e) { } }
  bd = $('#chBody'); if (bd) { if (atEnd || CHT.keep) ctPin(bd); else bd.scrollTop = top; } CHT.keep = false;
}
function ctPin(el) {                                                   // تثبيت أسفل المحادثة (آخر رسالة) حتى بعد تأخّر الخطوط/الصور أو لوحة المفاتيح، ما لم يتمرّر المستخدم للأعلى
  if (!el) return; el.dataset.pin = '1'; var go = function () { if (el.dataset.pin !== '0') el.scrollTop = el.scrollHeight; };
  go(); requestAnimationFrame(function () { go(); requestAnimationFrame(go); }); setTimeout(go, 120); setTimeout(go, 400);
  if (!el._pinBound) { el._pinBound = 1; el.addEventListener('scroll', function () { el.dataset.pin = (el.scrollHeight - el.scrollTop - el.clientHeight < 80) ? '1' : '0'; }, { passive: true }); }
  if (window.ResizeObserver) { try { if (el._ro) el._ro.disconnect(); var ro = new ResizeObserver(go); ro.observe(el); [].forEach.call(el.children, function (c) { ro.observe(c); }); el._ro = ro; } catch (e) { } }
}
function chGrow(t) { if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; }
function chRead(c) {
  if (!c || !c.hx || !c.hx.unread) return; c.hx.unread = 0; persist(c); var last = chMsgs(c).filter(function (m) { return m.from === 'c'; }).slice(-1)[0]; if (last) hxSend(c, { t: 'read', upTo: last.ts }).catch(function () { }); chRail(); if (typeof hxRail === 'function') hxRail();
}
function chRail() { var n = chUnread(); [].forEach.call(document.querySelectorAll('[data-a="zchat"] em'), function (b) { b.textContent = n || ''; b.style.display = n ? '' : 'none'; }); var tb = document.querySelector('#tabbar [data-v="zchat"]'); if (tb) { var e = tb.querySelector('em'); if (!e && n) { e = document.createElement('em'); e.className = 'hxnb'; tb.appendChild(e); } if (e) { e.textContent = n || ''; e.style.display = n ? '' : 'none'; } } }
Object.assign(A, {
  czSkp: function () { CHT.skp = !CHT.skp; chRe(true); },      // 1.10 الملصقات
  czStg: function (v) { try { localStorage.setItem('zn_stg', v || ''); } catch (e) { } chRe(true); },
  czSkNew: function () { HXSK.pick(function (f) { var t = prompt('نص على الملصق (اختياري)', '') || ''; HXSK.make(f, t).then(function (img) { chMystSet([{ img: img }].concat(chMyst())); chRe(true); toast('أُضيف إلى ملصقاتي ✓'); }).catch(function (e) { toast(e.message); }); }); },
  czSkMine: function (v) { var x = chMyst()[+v]; if (x) chSendSki(x.img); },
  czSkDel: function (v) { if (!confirm('حذف الملصق من ملصقاتي؟')) return; var a = chMyst(); a.splice(+v, 1); chMystSet(a); chRe(true); },
  czSkSave: function (v) { var c = S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0], m = c && chMsgs(c).filter(function (x) { return x.ts === +v && x.ski; })[0]; if (!m) return; chMystSet([{ img: m.ski }].concat(chMyst().filter(function (x) { return x.img !== m.ski; }))); chRe(true); toast('أُضيف إلى ملصقاتي ✓'); },
  czSk: function (v) {
    var c = S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0], S0 = window.HXST && HXST[v]; if (!c || !S0) return; CHT.skp = false; var ts = Date.now(), t = 'ملصق: ' + S0[1];
    hxSend(c, { t: 'msg', text: t, sk: v, ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: t, ts: ts, sk: v }]); c.hx.unread = 0; persist(c); chRe(true); chRail(); }).catch(hxErr);
  },
  czMsel: function (v) { CHT.msel = CHT.msel === +v ? 0 : +v; chRe(true); },
  czDel: function (v) {
    var c = S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0], m = c && chMsgs(c).filter(function (x) { return x.from === 'd' && x.ts === +v && !x.del; })[0]; CHT.msel = 0; if (!m || !confirm('حذف الرسالة لك وللعميل؟')) { chRe(true); return; }
    if (m.vo) hxFetch('POST', '/v1/vm/del', { k: m.vo.k }, true).catch(function () { });
    hxSend(c, { t: 'msgdel', ts: m.ts }).then(function () { m.del = 1; m.t = ''; delete m.vo; delete m.doc; delete m.ctx; persist(c); chRe(true); toast('حُذفت الرسالة'); }).catch(hxErr);
  },
  czRec: function () { HXV.start(function (t) { var e = $('#chRT'); if (e) e.textContent = t; }, function () { A.czRecSend(); }).then(function () { CHT.rec = 1; chRe(true); }).catch(function (e) { toast(e.message); }); },      // 1.08 رسالة صوتية (حتى 5 دقائق، تُحذف بعد 7 أيام)
  czRecX: function () { HXV.stop(true); CHT.rec = 0; chRe(true); },
  czRecSend: function () {
    var c = S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0]; if (!c || CHT.rec !== 1) return; CHT.rec = 2; chRe(true);
    HXV.stop().then(function (r) { return r ? HXV.upload(r, function (p, o) { return hxFetch('POST', p, o, true); }) : null; }).then(function (vo) {
      if (!vo) { CHT.rec = 0; chRe(true); return; } var ts = Date.now(), t = HXV.label(vo.d);
      return hxSend(c, { t: 'msg', text: t, vo: vo, ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: t, ts: ts, vo: vo }]); c.hx.unread = 0; persist(c); CHT.rec = 0; chRe(true); chRail(); });
    }).catch(function (e) { CHT.rec = 0; chRe(true); toast('تعذّر إرسال الرسالة الصوتية: ' + e.message); });
  },
  zchat: function () { S.view = 'chat'; S.cur = null; render(); var c = S.clients.filter(function (x) { return x.code === CHT.sel; })[0]; if (c) chRead(c); var bd = $('#chBody'); if (bd) bd.scrollTop = bd.scrollHeight; },
  czOpen: function (v) { CHT.sel = v; var c = S.clients.filter(function (x) { return x.code === v; })[0]; chRead(c); chRe(true); var t = $('#chIn'); if (t && !matchMedia('(max-width:700px)').matches) t.focus(); },
  czBack: function () { CHT.sel = ''; chRe(); },
  czFile: function (v) { A.hxOpen(v); },
  czQuick: function (v) { var t = $('#chIn'); if (t) { t.value = CH_QUICK[+v] || ''; chGrow(t); t.focus(); } },
  czSend: function () {
    var c = S.clients.filter(function (x) { return x.code === CHT.sel && x.hx; })[0], ta = $('#chIn'), t = ta && ta.value.trim(); if (!c || !t) return; var ts = Date.now(); ta.disabled = true;
    hxSend(c, { t: 'msg', text: t.slice(0, 2000), ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: t, ts: ts }]); c.hx.unread = 0; persist(c); var n = $('#chIn'); if (n) { n.disabled = false; n.value = ''; } chRe(true); var n2 = $('#chIn'); if (n2) n2.focus(); chRail(); })
      .catch(function (e) { var n = $('#chIn'); if (n) n.disabled = false; hxErr(e); });
  }
});
document.addEventListener('input', function (e) {
  var t = e.target; if (t.id === 'chQ') { CHT.q = t.value; var rows = $('.chrows'); if (rows) rows.innerHTML = chList(); } else if (t.id === 'chIn') chGrow(t);
});
document.addEventListener('keydown', function (e) { var t = e.target; if (t && t.id === 'chIn' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); A.czSend(); } });
// ---------- تكامل: الصفحة، الاستقبال الدوري، شارة الشريط
(function (f) { main0 = function () { if (S.view === 'chat') { chPaint(); return; } return f.apply(this, arguments); }; })(main0);
(function (f) { hxRe = function () { if (S.view === 'chat') { var c = S.clients.filter(function (x) { return x.code === CHT.sel; })[0]; if (c && c.hx && c.hx.unread && !document.hidden) chRead(c); main(); chRail(); return; } return f.apply(this, arguments); }; })(hxRe);
(function (f) { if (typeof hxRail === 'function') hxRail = function () { f.apply(this, arguments); chRail(); }; })(typeof hxRail === 'function' ? hxRail : null);
window.CHX = { unread: chUnread, thread: chThread, day: ctDay };       // للاختبارات
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hxv]'); if (!b || !window.HXV) return; e.preventDefault(); e.stopPropagation(); HXV.toggle(b.dataset.hxv, function (p, o) { return hxFetch('POST', p, o, true); }, function (er) { toast(er.message); }); }, true);   // تشغيل الرسائل الصوتية
