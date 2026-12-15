// 2.72 «وضع الجلسة»: مسار الحصص أو الجرامات بالشاشة كاملة، والكوفي شريط خفيف فوقه.
// الحالة التدريبية كائن عميل عادي عليه practice=1 ورمزه TR-…، بيتحفظ في الغرفة مش في بيانات الأخصائي، والشاشة بتشتغل عليه زي أي عميل.
// الخادم: worker/site/nc_ses.mjs. ممنوع أي ملف عميل حقيقي يتبعت: nsDirty بيبعت بس لو العميل الحالي practice ورمزه TR-.
var NS = { s: null, pc: null, rev: 0, last: {}, free: 0, mode: '', min: 0, panel: 'case', t: 0, tryMine: 0, snaps: [], log: null, rp: null, flash: {}, ed: null, warned: 0 };
var NS_PV = 1, NS_APP = typeof main === 'function' && typeof cur === 'function' && typeof promote === 'function' && typeof persist === 'function';
var NS_FIELDS = [['age', 'السن'], ['sex', 'النوع'], ['height', 'الطول (سم)'], ['weight', 'الوزن (كجم)'], ['act', 'النشاط'], ['goal', 'الهدف'], ['comp', 'الشكوى'], ['dx', 'الأمراض والأدوية'], ['labs', 'التحاليل'], ['work', 'الدوام'], ['sleep', 'النوم'], ['food', 'الأكل المعتاد'], ['dislike', 'أكل مابيحبوش'], ['budget', 'الميزانية']];
var NS_START = ['comp', 'dx', 'labs'];      // 3.05: خانات الحالة الافتراضية (الباقي يتضاف بـ«ضيف خانة»)
var NS_NAV = '[data-a="genEs"],[data-a="genStep"],[data-a="tab"],[data-a="page"],[data-a="genFlow"],.eqsteps button,.gstepper button';
var NS_BAN = { hx: 1, phone: 1, email: 1, msgs: 1, files: 1, photos: 1, vault: 1, docs: 1, nid: 1, address: 1, code: 1 };      // نفس قائمة الغرفة: حقول ملف حقيقي مابتتبعتش أبداً
function nsKeys(c) { return Object.keys(c).filter(function (k) { return !NS_BAN[k] && /^[A-Za-z_][A-Za-z0-9_]{0,40}$/.test(k) && typeof c[k] !== 'function'; }); }
var NS_SIGA = ['data-a', 'data-v', 'data-f', 'data-g', 'data-gd', 'data-gm', 'data-gc', 'data-bf', 'data-i', 'id', 'name'];

function nsToast(msg, kind, act, ms) {                                // الغرفة متصغرة: التنبيه فوق البرنامج، مش جوه الغرفة المستخبية
  if (!NS.min || NCX.guest) return ncToast(msg, kind, act, ms);
  var w = document.getElementById('nstoasts'); if (!w) { w = document.createElement('div'); w.id = 'nstoasts'; w.className = 'ns-ui ns-toasts'; w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
  var t = document.createElement('div'); t.className = 'ns-toast' + (kind ? ' ' + kind : ''); t.setAttribute('role', kind === 'err' ? 'alert' : 'status'); t.innerHTML = '<span>' + nsE(msg) + '</span>' + (act ? '<button type="button" class="ns-b sm">' + nsE(act[0]) + '</button>' : '');
  if (act) t.querySelector('button').onclick = function () { act[1](); t.remove(); }; w.appendChild(t); while (w.children.length > 3) w.removeChild(w.firstChild);
  setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, ms || (kind === 'err' ? 5200 : 3400)); return t;
}
function nsOn() { return !!(NS.s && NS.s.on); }
function nsHost() { return !!(NS.s && NS.s.host); }
function nsLead() { return !!(NR && NS.s && (NS.s.host || NS.s.lead === NR.me.id)); }
function nsCan() { return !!(NS.s && NS.s.can) && !NS.tryMine; }
function nsTx(o) { o.t = 'ses'; o.pv = NS_PV; return ncSend(o); }
function nsE(s) { return ncEsc(s); }
function nsMin2(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
function nsPC() { return NS_APP && S.draft && S.draft.practice === 1 && /^TR-/.test(S.draft.code) ? S.draft : null; }
function nsMain() { return document.querySelector('main'); }

// ---------- الاستقبال من الغرفة
var nsOn0 = ncOn.__ns ? ncOn.__ns : ncOn;
ncOn = function (x) {
  if (x && x.t === 'ses') return nsMsg(x);
  if (x && x.t === 'err' && (x.code === 'ses' || x.code === 'pv') && NS.min) return nsToast(x.error || 'حصل خطأ', 'err');
  var r = nsOn0(x);
  if (x && x.t === 'init') { NS.s = x.ses || null; if (x.sespc) { NS.pc = x.sespc; NS.rev = (x.ses && x.ses.rev) | 0; } nsLate(); }
  if (x && (x.t === 'join' || x.t === 'leave' || x.t === 'pres' || x.t === 'init')) nsUi();
  return r;
};
ncOn.__ns = nsOn0;                                                   // لو الملف اتضاف مرتين: مايلفّش على نفسه
function nsMsg(x) {
  if ((x.pv | 0) !== NS_PV) { if (!NS.warned) { NS.warned = 1; nsToast('فيه نسخة أحدث من البرنامج: حدّث الصفحة علشان تكمّل الجلسة', 'err'); } return; }
  switch (x.op) {
    case 'st': { var was = nsOn(); NS.s = x.s; if (!was && nsOn()) nsStarted(); if (was && !nsOn()) nsEnded(); break; }
    case 'pc': {
      if (x.reset) NS.pc = {}; if (!NS.pc) NS.pc = {}; var k; for (k in x.set) if (x.set.hasOwnProperty(k)) NS.pc[k] = x.set[k]; (x.del || []).forEach(function (q) { delete NS.pc[q]; });
      NS.rev = x.rev; if (NS.s) NS.s.sum = x.sum; nsApply(x); break;
    }
    case 'ack': NS.rev = x.rev; break;
    case 'full': { NS.pc = x.pc; NS.rev = x.rev; if (x.s) NS.s = x.s; nsApply({ reset: 1, full: 1, name: x.name, why: x.why }); if (x.why === 'undo') nsToast('رجعنا خطوة لورا'); else if (x.why === 'restore') nsToast('رجعنا لـ«' + (x.name || 'نقطة الحفظ') + '»'); break; }
    case 'view': if (NS.s) NS.s.view = x.v; if (NS.s && NS.s.follow && !NS.free && !nsLead()) nsGoView(x.v); return nsBar();
    case 'fx': return nsFxIn(x);
    case 'pt': return nsPtIn(x);
    case 'locks': if (NS.s) NS.s.locks = x.locks; return nsDecor();
    case 'spot': if (NS.s) NS.s.spot = x.spot; return nsDecor(1);
    case 'ink': if (NS.s) NS.s.ink = x.ink; return nsInkDraw();
    case 'twist': return nsTwist(x.text);
    case 'snaps': NS.snaps = x.L || []; break;
    case 'log': return nsLogIn(x);
  }
  nsUi();
}
function nsStarted() {
  NS.panel = 'case'; NS.free = 0; nsToast(nsHost() ? 'الجلسة بدأت' : 'المحاضر بدأ جلسة الخطة: افتح «الجلسة» علشان تشوف الحالة');
  if (NS.s.rec) nsToast('خطوات الجلسة بتتسجل علشان تتعاد بعدين (من غير صوت)');
}
function nsEnded() { nsToast('الجلسة خلصت'); NS.mode = ''; NS.tryMine = 0; nsDecor(); }
function nsLate() {                                                   // اللي دخل متأخر بياخد كل حاجة، ومعاها سطر «فاتك…»
  if (!nsOn()) return; var s = NS.s, a = s.agenda || {}, bits = [];
  if (s.kase && s.kase.title) bits.push('الحالة: ' + s.kase.title); if (a.i >= 0 && a.items[a.i]) bits.push('دلوقتي: ' + a.items[a.i].t); else if (s.view && s.view.tab === 'gen') bits.push('إحنا في بناء الخطة');
  if (s.ideas && s.ideas.length) bits.push(s.ideas.length + ' فكرة على السبورة');
  nsToast('فيه جلسة شغالة. ' + bits.join(' · '), '', null, 7000); if (s.rec) nsToast('خطوات الجلسة بتتسجل علشان تتعاد بعدين (من غير صوت)');
  if (NS.pc && NS_APP && !NCX.guest && s.view && s.view.tab === 'gen' && s.follow) setTimeout(function () { nsLoad(); nsMin(); nsGoView(s.view); }, 300);
}

// ---------- الحالة التدريبية جوه البرنامج
function nsLoad(src) {                                                // افتح الحالة التدريبية في شاشة بناء الخطة
  if (!NS_APP) return; var p = src || NS.pc; if (!p) return nsToast('المحاضر لسه مافتحش الخطة');
  var c = JSON.parse(JSON.stringify(p)); c.practice = 1; if (!/^TR-/.test(c.code || '')) c.code = 'TR-' + (NR ? String(NR.id).slice(0, 6) : 'x');
  NS.last = {}; Object.keys(c).forEach(function (k) { NS.last[k] = JSON.stringify(c[k]); });
  S.view = 'client'; S.draft = c; S.cur = c.code; if (S.tab !== 'gen') S.tab = 'gen'; S.page = 'sum'; S.versions = []; render();
}
function nsApply(x) {
  if (!NS_APP || NCX.guest) return nsUi();
  var c = nsPC();
  if (!c) { if (x.reset && NS.s && NS.s.follow && !NS.free && !nsLead()) { nsSheetClose(); nsLoad(); nsMin(); nsToast('المحاضر فتح الخطة'); } return nsUi(); }
  if (NS.tryMine) return nsUi();                                       // بتجرّب نسختك: التعديلات المشتركة مستنية لحد ما ترجع
  var keep = NS.free && c.gen ? { es: c.gen.es, step: c.gen.step } : null, ch = [];
  if (x.reset) { Object.keys(c).forEach(function (k) { if (!(k in NS.pc) && !NS_BAN[k]) delete c[k]; }); Object.keys(NS.pc).forEach(function (k) { if (NS.last[k] !== JSON.stringify(NS.pc[k])) ch.push(k); c[k] = JSON.parse(JSON.stringify(NS.pc[k])); }); }
  else { Object.keys(x.set || {}).forEach(function (k) { c[k] = JSON.parse(JSON.stringify(x.set[k])); ch.push(k); }); (x.del || []).forEach(function (k) { delete c[k]; }); }
  c.practice = 1; Object.keys(c).forEach(function (k) { NS.last[k] = JSON.stringify(c[k]); });
  if (keep) { c.gen.es = keep.es; c.gen.step = keep.step; }
  if (x.name && !x.full && ch.length) { NS.flash = { color: x.color, name: x.name, at: Date.now() }; }
  var a = document.activeElement, sig = a && nsMain() && nsMain().contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) ? nsSig(a) : '', val = sig ? a.value : null;
  if (S.cur === c.code) main(); if (sig) { var b = nsFind(sig); if (b) { try { b.focus(); if (b.value !== val && b.tagName !== 'SELECT') { /* القيمة الجاية من التاني */ } } catch (e) { /* */ } } }
  nsUi();
}
function nsDirty() {                                                  // تعديل من عندي: ابعت المفاتيح اللي اتغيرت بس
  var c = nsPC(); if (!c || !nsOn() || !nsCan() || !NR) return; clearTimeout(NS.t);
  NS.t = setTimeout(function () {
    var c2 = nsPC(); if (!c2 || c2 !== c) return; var set = {}, del = [], n = 0;
    nsKeys(c2).forEach(function (k) { var j = JSON.stringify(c2[k]); if (j !== NS.last[k] && j !== undefined) { set[k] = c2[k]; NS.last[k] = j; n++; } });
    Object.keys(NS.last).forEach(function (k) { if (!(k in c2) && !NS_BAN[k]) { del.push(k); delete NS.last[k]; n++; } });
    if (!n) return; var o = { op: 'pc', set: set, del: del, sum: nsSum(c2) }; if (JSON.stringify(o).length > 390000) return nsToast('التعديل كبير أوي على الجلسة', 'err'); nsTx(o);
  }, 140);
}
function nsSendAll(c) { var set = {}; nsKeys(c).forEach(function (k) { set[k] = c[k]; NS.last[k] = JSON.stringify(c[k]); }); nsTx({ op: 'pc', reset: 1, set: set, del: [], sum: nsSum(c) }); }
function nsT(c) { try { return c.kind === 'athlete' ? null : E.targets(ec(c), D); } catch (e) { return null; } }
function nsSum(c) {                                                   // أرقام بس: الهدف والمحسوب والوجبات (للضيوف والمقارنة)
  var o = { step: c.gen ? 'الخطوة ' + (c.gen.es || c.gen.step || 1) : '' }, T = nsT(c);
  if (T) { o.tk = T.kcal; o.tc = T.cho; o.tp = T.pro; o.tf = T.fat; }
  try { if (typeof genCounts === 'function' && c.kind !== 'athlete') { var v = E.countsVals(genCounts(c).cn, D); o.kcal = v.k; o.cho = v.c; o.pro = v.p; o.fat = v.f; } } catch (e) { /* */ }
  try {
    var ms = function (d) { return (d && (d.slots || d.meals)) || []; }, its = function (m) { return m.lines || m.items || []; }, nm = function (i) { return i.text || ((i.name || i.n || '') + (i.g && i.id ? ' · ' + Math.round(i.g) + ' جم' : '')); }, seen = {};
    var d = c.plan && c.plan.days && c.plan.days[0]; if (d) o.meals = ms(d).slice(0, 8).map(function (m) { return { n: m.name || m.meal || '', it: its(m).filter(function (i) { return !i.missing; }).slice(0, 12).map(nm) }; });
    if (c.plan && c.plan.days) c.plan.days.forEach(function (dd) { ms(dd).forEach(function (m) { its(m).forEach(function (i) { var t = i.name || i.n; if (t) seen[t] = 1; }); }); }); o.foods = Object.keys(seen).length;
    if (c.kind === 'athlete' && d && d.t) { o.tk = d.t.kcal; o.tp = d.t.p; o.tc = d.t.c; o.tf = d.t.f; if (d.got) { o.kcal = d.got.k; o.pro = d.got.p; o.cho = d.got.c; o.fat = d.got.f; } }
  } catch (e) { /* */ }
  return o;
}
if (NS_APP && !main.__ns) {                                           // الحالة التدريبية مابتتحفظش في بيانات الأخصائي أبداً
  var nsProm0 = promote; promote = function (c) { if (c && c.practice) return false; return nsProm0.apply(this, arguments); };
  var nsPers0 = persist; persist = function (c) { if (c && c.practice) return Promise.resolve(); return nsPers0.apply(this, arguments); };
  var nsSave0 = save; save = function () { var c = cur(); if (c && c.practice) { nsDirty(); return; } return nsSave0.apply(this, arguments); };
  var nsMain0 = main; main = function () { var r = nsMain0.apply(this, arguments); try { nsAfter(); } catch (e) { /* */ } return r; }; main.__ns = 1;
}
function nsView() { var c = nsPC(); return c ? { tab: S.tab, es: c.gen ? c.gen.es | 0 : 0, gs: c.gen ? c.gen.step | 0 : 0, page: String(S.page), path: c.kind === 'athlete' ? 'ath' : 'eqv', ov: nsOv(), dlg: typeof GS !== 'undefined' && GS.dlg ? String(GS.dlg).slice(0, 20) : '' } : null; }
function nsAfter() {                                                  // بعد كل رسم للبرنامج: المحاضر بيبعت مكانه، والطبقة بتترسم
  var c = nsPC(); document.body.classList.toggle('ns-session', !!(c && nsOn()));
  document.body.classList.toggle('ns-ro', !!(c && nsOn() && !nsCan() && !NS.tryMine));
  if (c && nsOn() && nsLead() && !NS.free) { var v = nsView(), j = JSON.stringify(v); if (j !== NS.vj) { NS.vj = j; nsTx({ op: 'view', v: v }); } }
  nsDecor(); nsBar();
}
function nsGoView(v) {
  if (!NS_APP || !v || NCX.guest) return; var c = nsPC(); if (!c) return; var ch = 0;
  if (v.tab && S.tab !== v.tab) { S.tab = v.tab; ch = 1; } if (v.page && String(S.page) !== v.page) { S.page = /^\d+$/.test(v.page) ? +v.page : v.page; ch = 1; }
  if (c.gen) { if (v.es && c.gen.es !== v.es) { c.gen.es = v.es; ch = 1; } if (v.gs && c.gen.step !== v.gs) { c.gen.step = v.gs; ch = 1; } }
  if (typeof GS !== 'undefined' && v.dlg !== undefined && (GS.dlg || '') !== (v.dlg || '')) { GS.dlg = v.dlg || ''; ch = 1; }
  if (ch && S.cur === c.code) main();
  nsOvGo(v.ov || '');
}
// ---------- 3.09: «ورقة الجرامات» و«مسار الحصص» في الجلسة — بيتفتحوا ويتقفلوا مع المحاضر، واللي جواهم بيتنقل للكل
function nsShell() { var g = document.getElementById('g3shell'); if (g) return { k: 'g3', el: g, f: g.querySelector('iframe') }; var d = document.querySelector('dialog[open].zsx, dialog[open] > iframe'); if (d) { var dl = d.tagName === 'DIALOG' ? d : d.parentNode; return { k: 'ex', el: dl, f: dl.querySelector('iframe') }; } return null; }
function nsOv() { var x = nsShell(); return x ? x.k : ''; }
function nsOvGo(k) {
  if (!nsPC() || !nsOn() || nsLead() || NS.free) return; var x = nsShell(), A0 = window.DPApp && DPApp.A;
  if (x && x.k !== k) { if (x.el.zsEnd) x.el.zsEnd(); x = null; }
  if (!x && k && A0 && !NS.ovT) { NS.ovT = setTimeout(function () { NS.ovT = 0; }, 2500); try { if (k === 'g3' && A0.gsPaper3) A0.gsPaper3(); else if (k === 'ex' && A0.exFlowOpen) { var c = nsPC(); A0.exFlowOpen(c && c.plan && c.plan.flow295 ? 'edit' : 'new'); } } catch (e) { /* */ } }
}
function nsFxIn(x) {                                                 // العضو: حالة المحاضر جوه الإطار
  NS.fx = x; if (!nsPC() || !nsOn() || nsLead() || NS.free || !NS.s || !NS.s.follow) return; var sh = nsShell();
  if (!sh || sh.k !== x.k) { nsOvGo(x.k); return; } if (sh.f && sh.f.contentWindow && sh.f.zsReady) sh.f.contentWindow.postMessage({ zsync: 'apply', st: x.st, y: x.y }, '*');
}
window.addEventListener('message', function (e) {
  var d = e.data; if (!d || !d.zsync) return; var sh = nsShell(); if (!sh || !sh.f || e.source !== sh.f.contentWindow) return;
  if (d.zsync === 'ready') { sh.f.zsReady = 1; if (!nsOn() || !nsPC()) return; if (nsLead() && !NS.free) sh.f.contentWindow.postMessage({ zsync: 'lead' }, '*'); else if (NS.fx && NS.fx.k === sh.k) nsFxIn(NS.fx); else nsTx({ op: 'fxq' }); return; }
  if (d.zsync === 'st' && nsOn() && nsLead() && !NS.free && nsPC()) { var now = Date.now(), j = d.st ? JSON.stringify(d.st) : ''; if (j.length > 330000) d.st = null; clearTimeout(NS.fxT); var go = function () { NS.fxAt = Date.now(); nsTx({ op: 'fx', k: sh.k, st: d.st, y: d.y }); }; if (now - (NS.fxAt || 0) > 350) go(); else NS.fxT = setTimeout(go, 350); }
});
if (window.MutationObserver) new MutationObserver(function () { var k = nsOv(); if (k === NS.ovk) return; NS.ovk = k; document.body.classList.toggle('ns-shell', !!k); if (nsOn() && nsPC() && nsLead() && !NS.free) { var v = nsView(), j = JSON.stringify(v); if (j !== NS.vj) { NS.vj = j; nsTx({ op: 'view', v: v }); } } nsBar(); }).observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ['open'] });
// ---------- 3.09: السكرول — الشاشة بتمشي مع المحاضر، والجزء اللي هو عنده بيتعلّم بلونه
function nsAnchor() {
  var m = nsMain(); if (!m) return null; var top = (document.getElementById('nsbar') || { offsetHeight: 0 }).offsetHeight + 8, L = m.querySelectorAll('h2,h3,.ucard,.g5meal,section,.gsday,.pwcard'), el = null;
  for (var i = 0; i < L.length; i++) { var r = L[i].getBoundingClientRect(); if (r.height > 0 && r.bottom > top + 24) { el = L[i]; break; } }
  var mx = document.documentElement.scrollHeight - innerHeight; return { sig: el ? nsSig(el) : '', r: mx > 0 ? scrollY / mx : 0 };
}
window.addEventListener('scroll', function () {
  if (NS.ptSkip && Date.now() < NS.ptSkip) return; if (!nsOn() || !nsPC() || !nsLead() || NS.free || nsOv() || !NS.s || !NS.s.follow) return;
  clearTimeout(NS.ptT); NS.ptT = setTimeout(function () { var a = nsAnchor(); if (!a) return; var j = a.sig + '|' + Math.round(a.r * 100); if (j === NS.ptj) return; NS.ptj = j; nsTx({ op: 'pt', sig: a.sig, r: a.r }); }, 250);
}, { passive: true });
function nsPtIn(x) {
  NS.pt = x; if (!nsPC() || !nsOn() || nsLead() || NS.free || NS.sfree || nsOv() || !NS.s || !NS.s.follow) return;
  var el = x.sig && nsFind(x.sig), top = (document.getElementById('nsbar') || { offsetHeight: 0 }).offsetHeight + 8; NS.ptSkip = Date.now() + 900;
  if (el) { window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - top), behavior: 'smooth' }); [].forEach.call(document.querySelectorAll('.ns-here'), function (q) { q.classList.remove('ns-here'); }); el.classList.add('ns-here'); el.style.setProperty('--nsh-c', x.color || '#3ddc97'); el.setAttribute('data-nsh', nsIso(x.name || 'المحاضر') + ' هنا'); clearTimeout(NS.hereT); NS.hereT = setTimeout(function () { el.classList.remove('ns-here'); }, 3500); }
  else { var mx = document.documentElement.scrollHeight - innerHeight; window.scrollTo({ top: mx * (x.r || 0), behavior: 'smooth' }); }
}
function nsManual() { if (!nsOn() || !nsPC() || nsLead() || NS.free || !NS.s || !NS.s.follow || NS.sfree || nsOv()) return; NS.sfree = 1; nsBar(); }
window.addEventListener('wheel', nsManual, { passive: true }); window.addEventListener('touchmove', nsManual, { passive: true });
document.addEventListener('keydown', function (e) { if (/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown| )$/.test(e.key) && !(e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) nsManual(); });

// ---------- منع التعديل للي ماعندوش إيد، والقفل على الخانة، والأوضاع (بص هنا / الغلطة)
if (NS_APP) {
  ['click', 'focusin', 'change', 'input', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var m = nsMain(), c = nsPC(); if (!m || !c || !nsOn() || !m.contains(e.target) || e.target.closest('.ns-ui')) return;
      if (ev === 'click' && NS.mode) { e.preventDefault(); e.stopImmediatePropagation(); return nsPick(e.target); }
      if (nsCan() || NS.tryMine) { if (ev === 'focusin' && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { var lk = nsLocked(e.target); if (lk) { e.target.blur(); return nsToast(lk.name + ' بيكتب هنا دلوقتي'); } nsTx({ op: 'lock', k: nsSig(e.target), on: 1 }); } return; }
      var nav = e.target.closest(NS_NAV); if (nav && ev === 'click') { NS.free = 1; setTimeout(nsBar, 0); return; }
      if (ev === 'keydown' && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (ev === 'click' && !e.target.closest('button,a,[data-a],input,select,label,textarea')) return;
      e.preventDefault(); e.stopImmediatePropagation(); if (ev === 'focusin' && e.target.blur) e.target.blur();
      if (Date.now() - (NS.roT || 0) > 2500) { NS.roT = Date.now(); nsToast('التعديل محتاج «إيد» من المحاضر. تقدر تقترح من «الجلسة»'); }
    }, true);
  });
  document.addEventListener('focusout', function (e) { var m = nsMain(); if (m && nsPC() && nsOn() && nsCan() && m.contains(e.target) && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) nsTx({ op: 'lock', k: nsSig(e.target), on: 0 }); }, true);
}
function nsBaseSig(el) {
  var s = el.tagName.toLowerCase(); NS_SIGA.forEach(function (a) { var v = el.getAttribute(a); if (v != null && v !== '') s += '[' + a + '=' + v + ']'; });
  if (s === el.tagName.toLowerCase()) s += '|' + String(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 28);
  return s;
}
function nsSig(el) {                                                  // عنوان ثابت لعنصر في البرنامج (نفس الحالة = نفس العنوان على كل الأجهزة)
  var m = nsMain(); if (!m || !el) return ''; var b = nsBaseSig(el), i = 0, all = m.getElementsByTagName(el.tagName);
  for (var j = 0; j < all.length; j++) { if (all[j] === el) break; if (nsBaseSig(all[j]) === b) i++; }
  return b + '#' + i;
}
function nsFind(sig) {
  var m = nsMain(); if (!m || !sig) return null; var h = sig.lastIndexOf('#'), b = sig.slice(0, h), i = +sig.slice(h + 1) || 0, tag = b.split(/[\[|]/)[0], all = m.getElementsByTagName(tag), n = 0;
  for (var j = 0; j < all.length; j++) { if (nsBaseSig(all[j]) === b) { if (n === i) return all[j]; n++; } } return null;
}
function nsTarget(el) { return el.closest('td,th,button,input,select,.gchip,.eqbig,.ad,h3,h4,label,li,p,.ucard') || el; }
function nsLocked(el) { var L = NS.s && NS.s.locks, k = nsSig(el); return L && L[k] && L[k].id !== (NR && NR.me.id) ? L[k] : null; }
function nsPick(el) {
  var t = nsTarget(el), sig = nsSig(t), md = NS.mode; NS.mode = ''; nsBar();
  if (md === 'spot') nsTx({ op: 'spot', k: sig });
  else if (md === 'mark') { nsTx({ op: 'mark', sel: sig }); nsToast('علّمت المكان. استنى المحاضر يكشف'); }
  else if (md === 'errset') { var note = prompt('اكتب الغلطة المقصودة (مايشوفهاش غيرك لحد ما تكشفها)') || ''; nsTx({ op: 'err', on: 1, sel: sig, note: note }); nsToast('الغلطة اتحددت. قول للكل يدوّروا'); }
}
function nsIso(t) { return '\u2068' + String(t || '') + '\u2069'; }
function nsDecor(scroll) {                                            // الطبقة فوق البرنامج: بص هنا، والأقفال، والغلطة، و«مين عدّل»
  var m = nsMain(); if (!m) return; [].forEach.call(m.querySelectorAll('.ns-spot,.ns-lock,.ns-err,.ns-mine,.ns-fl'), function (e) { e.classList.remove('ns-spot', 'ns-lock', 'ns-err', 'ns-mine', 'ns-fl'); e.style.removeProperty('--nsc'); e.removeAttribute('data-ns'); });
  if (!nsPC() || !nsOn()) return; var s = NS.s;
  if (s.spot && Date.now() - s.spot.at < 12000) { var e1 = nsFind(s.spot.k); if (e1) { e1.classList.add('ns-spot'); e1.style.setProperty('--nsc', s.spot.color || '#f5b841'); e1.setAttribute('data-ns', nsIso(s.spot.by) + ': بصوا هنا'); if (scroll) try { e1.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (er) { /* */ } clearTimeout(NS.spT); NS.spT = setTimeout(nsDecor, 12500); } }
  Object.keys(s.locks || {}).forEach(function (k) { var L = s.locks[k]; if (NR && L.id === NR.me.id) return; var e2 = nsFind(k); if (e2) { e2.classList.add('ns-lock'); e2.style.setProperty('--nsc', L.color); e2.setAttribute('data-ns', nsIso(L.name) + ' بيكتب'); } });
  if (s.err) { var sel = s.err.sel || s.err.mine; if (sel) { var e3 = nsFind(sel); if (e3) { e3.classList.add(s.err.shown ? 'ns-err' : s.err.sel ? 'ns-err' : 'ns-mine'); e3.setAttribute('data-ns', s.err.shown ? 'الغلطة: ' + (s.err.note || '') : s.err.sel ? 'الغلطة المقصودة (مخفية عن الباقيين)' : 'علامتك'); } } }
  if (NS.flash && NS.flash.at && Date.now() - NS.flash.at < 4000) { var b = m.querySelector('.ucard,.geneqv'); if (b) { b.classList.add('ns-fl'); b.style.setProperty('--nsc', NS.flash.color || '#3ddc97'); b.setAttribute('data-ns', nsIso(NS.flash.name) + ' عدّل'); } }
}

// ---------- قلم الشرح
function nsInkCv() {
  var cv = document.getElementById('nsink'); if (cv) return cv; cv = document.createElement('canvas'); cv.id = 'nsink'; cv.className = 'ns-ui ns-ink'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  var pts = null; cv.addEventListener('pointerdown', function (e) { if (NS.mode !== 'pen') return; pts = []; cv.setPointerCapture(e.pointerId); add(e); });
  cv.addEventListener('pointermove', function (e) { if (pts) { add(e); nsInkDraw(pts); } });
  cv.addEventListener('pointerup', function () { if (pts && pts.length > 1) nsTx({ op: 'ink', pts: pts, keep: NS.inkKeep ? 1 : 0 }); pts = null; });
  function add(e) { var r = (nsMain() || document.body).getBoundingClientRect(); pts.push([(e.clientX - r.left) / Math.max(1, r.width), e.clientY - r.top]); }
  window.addEventListener('scroll', function () { nsInkDraw(); }, true); window.addEventListener('resize', function () { nsInkDraw(); }); return cv;
}
function nsInkDraw(live) {
  var ink = (NS.s && nsOn() && nsPC() && NS.s.ink) || [], cv = document.getElementById('nsink'); if (!cv && !ink.length && !live) return; cv = nsInkCv();
  var d = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; }
  cv.classList.toggle('on', NS.mode === 'pen'); var x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); var r = (nsMain() || document.body).getBoundingClientRect(), t = Date.now(), any = 0;
  var line = function (p, col, a) { x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(function (q, i) { var X = r.left + q[0] * r.width, Y = r.top + q[1]; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.stroke(); };
  ink.forEach(function (k) { var age = t - k.at, a = k.keep ? 1 : Math.max(0, 1 - Math.max(0, age - 5000) / 1500); if (a > 0) { line(k.pts, k.color || '#ff7a9a', a); if (!k.keep) any = 1; } });
  if (live) line(live, (NR && NR.me.color) || '#ff7a9a', 1); x.globalAlpha = 1;
  if (any && !NS.inkRaf) NS.inkRaf = requestAnimationFrame(function () { NS.inkRaf = 0; nsInkDraw(); });
}

// ---------- صغّر الجلسة: الغرفة والصوت شغالين والبرنامج بالشاشة كاملة
function nsMin() { if (!NR || !NCX.root || NCX.guest) return; NCX.root.hidden = true; document.body.classList.add('ns-minroom'); document.documentElement.style.overflow = ''; NS.min = 1; nsUi(); }
function nsRestore() { if (!NCX.root) return; NCX.root.hidden = false; document.body.classList.remove('ns-minroom'); document.documentElement.style.overflow = 'hidden'; NS.min = 0; var tw = document.getElementById('nstoasts'); if (tw) tw.remove(); nsSheetClose(); nsUi(); }
function nsUi() { nsFab(); nsBar(); if (NS.open) nsSheet(); }
function nsFab() {                                                    // زرار «الجلسة» جوه الغرفة
  if (!NCX.root || !NR || !NR.me) return; var f = NCX.root.querySelector('.ns-fab'), show = nsOn() || (NR.me.host && !NCX.guest && NS_APP);
  if (!show) { if (f) f.remove(); return; } if (!f) { f = document.createElement('button'); f.type = 'button'; f.className = 'ns-fab'; f.setAttribute('data-ns-a', 'open'); }
  var hd = innerWidth < 960 && NCX.root.querySelector('.k-head'), live = hd && hd.querySelector('.k-live'); if (hd) { f.classList.add('inhead'); if (f.parentNode !== hd) hd.insertBefore(f, live || null); } else { f.classList.remove('inhead'); if (f.parentNode !== NCX.root) NCX.root.appendChild(f); }      // 3.09: على الموبايل جوه الهيدر (كان فوق أدوات السبورة)
  f.textContent = hd ? (nsOn() ? 'الجلسة' : 'جلسة خطة') : nsOn() ? 'جلسة الخطة' : 'ابدأ جلسة خطة'; f.setAttribute('aria-label', nsOn() ? 'جلسة الخطة' : 'ابدأ جلسة خطة'); f.classList.toggle('live', nsOn());
}
function nsBar() {                                                    // الشريط الخفيف فوق البرنامج
  var b = document.getElementById('nsbar'), show = NR && NS.min && !NCX.guest;
  if (!show) { if (b) b.remove(); document.body.classList.remove('ns-hasbar'); document.documentElement.style.setProperty('--nsh', '0px'); return; }
  if (!b) { b = document.createElement('div'); b.id = 'nsbar'; b.className = 'ns-ui ns-bar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'شريط الجلسة'); document.body.appendChild(b); }
  document.body.classList.add('ns-hasbar');
  var r = NR, ppl = Object.keys(r.peers).map(function (k) { return r.peers[k]; }), s = NS.s || {}, ag = s.agenda || {}, cur0 = ag.i >= 0 && ag.items ? ag.items[ag.i] : null;
  var left = cur0 ? Math.max(0, cur0.min * 60000 - (Date.now() - ag.at)) : 0, h = '';
  h += '<span class="ns-live">' + (nsOn() ? 'جلسة' : 'الغرفة') + '</span><span class="ns-avs">' + ppl.slice(0, 5).map(function (p) { return '<i class="ns-av' + ((r.lvl && r.lvl[p.id] > 0.08) || (p.mic && p.id === r.me.id && r.micOn) ? ' spk' : '') + '" style="--c:' + nsE(p.color || '#a9b1da') + '" title="' + nsE(p.name) + '">' + nsE(String(p.name || '?').replace(/^(د|dr)\.?\s*/i, '').slice(0, 1)) + '</i>'; }).join('') + (ppl.length > 5 ? '<i class="ns-av more">+' + (ppl.length - 5) + '</i>' : '') + '</span>';
  h += '<button type="button" class="ns-ic' + (r.micOn ? ' on' : '') + '" data-ns-a="mic" aria-label="' + (r.micOn ? 'اقفل المايك' : 'افتح المايك') + '" aria-pressed="' + !!r.micOn + '">' + ki('mic', 18) + '</button>';
  h += '<button type="button" class="ns-ic' + (r.hand ? ' on' : '') + '" data-ns-a="hand" aria-label="ارفع إيدك" aria-pressed="' + !!r.hand + '">' + ki('hand', 18) + '</button>';
  if (nsOn()) h += '<button type="button" class="ns-b pri" data-ns-a="open">الأدوات</button>';
  h += '<button type="button" class="ns-b" data-ns-a="back">ارجع للغرفة</button><button type="button" class="ns-ic ns-dot" data-ns-a="dot" aria-label="صغّر الشريط">–</button>';
  if (cur0) h += '<span class="ns-ag' + (left === 0 ? ' late' : '') + '" title="الفقرة الحالية">' + nsE(cur0.t) + ' · ' + nsMin2(left) + '</span>';
  if (nsOn() && NS.free && nsPC()) h += '<button type="button" class="ns-b ns-follow" data-ns-a="refollow">ارجع للمحاضر</button>'; else if (nsOn() && nsPC() && !nsLead() && s.follow && NS.sfree) h += '<button type="button" class="ns-b ns-follow" data-ns-a="scrback">بتتصفح لوحدك · ارجع للمحاضر</button>'; else if (nsOn() && nsPC() && !nsLead() && s.follow) h += '<span class="ns-fl2">' + (nsOv() ? 'بتتفرج على شاشة المحاضر' : 'بتتابع المحاضر') + '</span>';
  if (NS.mode) h += '<button type="button" class="ns-b ns-mode" data-ns-a="modeoff">' + ({ spot: 'دوس على المكان', pen: 'بترسم… خلّصت', mark: 'دوس على مكان الغلطة', errset: 'دوس على مكان الغلطة المقصودة' })[NS.mode] + '</button>';
  if (NS.tryMine) h += '<button type="button" class="ns-b ns-mode" data-ns-a="trysub">ابعت نتيجتي</button><button type="button" class="ns-b" data-ns-a="tryback">ارجع للخطة المشتركة</button>';
  if (nsOn() && !nsHost()) h += '<span class="ns-g"><button type="button" class="ns-b sm' + (s.gauge && s.gauge.me === 1 ? ' on' : '') + '" data-ns-a="g1" aria-pressed="' + (s.gauge && s.gauge.me === 1) + '">فاهم</button><button type="button" class="ns-b sm' + (s.gauge && s.gauge.me === 0 ? ' on' : '') + '" data-ns-a="g0" aria-pressed="' + (s.gauge && s.gauge.me === 0) + '">مش فاهم</button></span>';
  else if (nsOn() && s.gauge) h += '<span class="ns-gauge" title="فاهم / مش فاهم">فاهم ' + s.gauge.ok + ' · مش فاهم ' + s.gauge.no + '</span>';
  if (!nsPC() && NS.pc && nsOn()) h += '<button type="button" class="ns-b" data-ns-a="load">افتح الخطة</button>';
  b.innerHTML = h; b.classList.toggle('dot', !!NS.dot); document.documentElement.style.setProperty('--nsh', b.offsetHeight + 'px'); clearTimeout(NS.barT); if (cur0 || NS.min) NS.barT = setTimeout(nsBar, 1000);
}
function nsTwist(t) { nsSheetOpen('case'); nsToast('الحالة اتغيرت: ' + t, '', null, 9000); }

// ---------- اللوحة (sheet): الحالة، والأفكار، والأسئلة، والأدوات، والمراجع، والأجندة، وليه الرقم ده، والمتابعة
function nsSheetOpen(p) { NS.open = 1; if (p) NS.panel = p; nsSheet(); }
function nsSheetClose() { NS.open = 0; var e = document.getElementById('nssheet'); if (e) e.remove(); }
function nsTabs() {
  var T = [['case', 'الحالة'], ['ideas', 'الأفكار'], ['qs', 'الأسئلة'], ['plan', 'الخطة'], ['why', 'ليه الرقم ده؟'], ['refs', 'المراجع'], ['tools', nsLead() ? 'أدوات المحاضر' : 'أدوات'], ['agenda', 'الأجندة'], ['after', 'بعد الجلسة']];
  return '<div class="ns-tabs" role="tablist">' + T.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (NS.panel === t[0]) + '" class="' + (NS.panel === t[0] ? 'on' : '') + '" data-ns-a="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
}
function nsDraft(ev) { var e = document.getElementById('nssheet'); if (!e || !ev.target || !e.contains(ev.target) || !e.querySelector('.ns-form') || nsOn()) return; var k = nsReadKase(), r = document.getElementById('ns_rec'); k.rec = r && r.checked ? 1 : 0; NS.draft = k; }
if (!window.__nsDraft) { window.__nsDraft = 1; document.addEventListener('input', nsDraft, true); document.addEventListener('change', nsDraft, true); }
function nsSheet() {
  var e = document.getElementById('nssheet'); if (!e) { e = document.createElement('div'); e.id = 'nssheet'; e.className = 'ns-ui ns-sheet'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'جلسة الخطة'); document.body.appendChild(e); }
  var sc = e.querySelector('.ns-body'), top = sc ? sc.scrollTop : 0, act = document.activeElement, aid = act && e.contains(act) ? act.id : '';
  if (aid && /^(INPUT|TEXTAREA)$/.test(act.tagName)) return;          // بيكتب: ماترسمش فوقه
  if (e.querySelector('.ns-form') && ((!nsOn() && nsHost()) || (NS.ed === 'kase' && nsOn()))) return;      // 3.05: الفورم مفتوح — ماترسمهوش من جديد عشان المكتوب مايتمسحش
  var body = !nsOn() ? nsStartHtml() : ({ case: nsCaseHtml, ideas: nsIdeasHtml, qs: nsQsHtml, plan: nsPlanHtml, why: nsWhyHtml, refs: nsRefsHtml, tools: nsToolsHtml, agenda: nsAgendaHtml, after: nsAfterHtml }[NS.panel] || nsCaseHtml)();
  e.innerHTML = '<div class="ns-hd"><b>' + (nsOn() ? 'جلسة الخطة' + (NS.s.kase && NS.s.kase.title ? ': ' + nsE(NS.s.kase.title) : '') : 'جلسة خطة جديدة') + '</b><button type="button" class="ns-ic" data-ns-a="close" aria-label="اقفل">✕</button></div>' + (nsOn() ? nsTabs() : '') + '<div class="ns-body">' + body + '</div>';
  sc = e.querySelector('.ns-body'); if (sc) sc.scrollTop = top; if (aid) { var b = document.getElementById(aid); if (b) b.focus(); }
}
function nsStartHtml() {
  if (!nsHost()) return '<p>الجلسة لسه مابدأتش. المحاضر هو اللي بيبدأها.</p>';
  var d = NS.draft || { title: '', story: '', fields: NS_START.map(function (k) { var f = NS_FIELDS.filter(function (x) { return x[0] === k; })[0]; return { k: k, l: f[1], v: '', h: k === 'dx' || k === 'labs' ? 1 : 0 }; }), path: 'eqv' };      // 3.05: السن والوزن والنشاط بيتكتبوا جوه المسار
  return '<p class="ns-lead">اكتب سيناريو الحالة: بتعاني من إيه، وإيه المهم في قصتها. السن والوزن والنشاط بتكملهم جوه مسار الخطة بعد «انقل للخطة». وأي خانة تقدر تخبّيها لحد ما حد يسأل عنها.</p>' + nsKaseForm(d)
    + '<label class="ns-chk"><input type="checkbox" id="ns_rec"' + (d.rec ? ' checked' : '') + '> سجّل خطوات الجلسة علشان تتعاد بعدين (من غير صوت، والكل هيعرف)</label><div class="ns-row"><button type="button" class="ns-b pri" data-ns-a="start">ابدأ الجلسة</button></div>'
    + '<p class="ns-note">الحالة تدريبية بس. ماتكتبش اسم حقيقي ولا تليفون ولا رقم قومي.</p>';
}
function nsKaseForm(k) {
  return '<div class="ns-form"><label for="ns_ti">عنوان الحالة</label><input id="ns_ti" maxlength="80" value="' + nsE(k.title) + '" placeholder="مثلاً: ممرضة بشيفتات ليل وعندها سكر">'
    + '<label for="ns_st">القصة</label><textarea id="ns_st" rows="4" maxlength="2000" placeholder="«م» عندها 42 سنة، شغالة شيفتات ليل…">' + nsE(k.story) + '</textarea>'
    + '<label for="ns_pa">المسار</label><select id="ns_pa"><option value="eqv"' + (k.path !== 'ath' ? ' selected' : '') + '>الحصص</option><option value="ath"' + (k.path === 'ath' ? ' selected' : '') + '>الجرامات (رياضي)</option></select>'
    + '<div class="ns-fields" id="ns_fl">' + (k.fields || []).map(function (f, i) { return nsFieldRow(f, i); }).join('') + '</div><button type="button" class="ns-b sm" data-ns-a="addf">ضيف خانة</button></div>';
}
function nsFieldRow(f, i) { return '<div class="ns-fr" data-k="' + nsE(f.k) + '"><input aria-label="اسم الخانة" class="ns-fl" value="' + nsE(f.l) + '" maxlength="40"><input aria-label="القيمة" class="ns-fv" value="' + nsE(f.v) + '" maxlength="400" placeholder="—"><label class="ns-chk sm"><input type="checkbox" class="ns-fh"' + (f.h ? ' checked' : '') + '> مخفية</label></div>'; }
function nsReadKase() {
  var e = document.getElementById('nssheet'); if (!e) return null; var g = function (id) { var x = e.querySelector('#' + id); return x ? x.value : ''; };
  var f = [].map.call(e.querySelectorAll('.ns-fr'), function (r) { return { k: r.getAttribute('data-k'), l: r.querySelector('.ns-fl').value.trim(), v: r.querySelector('.ns-fv').value.trim(), h: r.querySelector('.ns-fh').checked ? 1 : 0 }; }).filter(function (q) { return q.l; });
  return { title: g('ns_ti').trim(), story: g('ns_st').trim(), path: g('ns_pa') || 'eqv', fields: f };
}
function nsPrivacy(k) {                                               // فحص البيانات الحقيقية قبل ما الحالة تتعرض
  var t = [k.title, k.story].concat(k.fields.map(function (f) { return f.v; })).join(' \n ').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), out = [];
  if (/(\+?20|0)1[0125][\s-]?\d{3,4}[\s-]?\d{4}/.test(t) || /\+\d[\d\s-]{8,}\d/.test(t)) out.push('رقم تليفون'); if (/\d{14}/.test(t.replace(/[\s-]/g, ''))) out.push('رقم قومي (14 رقم)');
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(t)) out.push('إيميل'); if (/(اسم(ها|ه)?|الاسم)\s*[:：]/.test(t)) out.push('اسم صريح');
  return out;
}
function nsCaseHtml() {
  var k = NS.s.kase || {}, host = nsHost();
  if (NS.ed === 'kase' && host) return nsKaseForm(k) + '<div class="ns-row"><button type="button" class="ns-b pri" data-ns-a="kasesave">احفظ الحالة</button><button type="button" class="ns-b" data-ns-a="kasecancel">إلغاء</button></div>';
  var h = '<div class="ns-case">' + (k.story ? '<p class="ns-story">' + nsE(k.story).replace(/\n/g, '<br>') + '</p>' : '') + '<div class="ns-facts">' + (k.fields || []).map(function (f) {
    var hid = f.h && !f.s; return '<div class="ns-fact' + (hid ? ' hid' : '') + (f.h && f.s ? ' got' : '') + '"><small>' + nsE(f.l) + (f.h && f.s && f.by ? ' · سأل عنها ' + nsE(f.by) : '') + '</small>' + (hid ? (host ? '<span>' + nsE(f.v || '—') + '</span><em>مخفية عن الباقيين</em>' : '<button type="button" class="ns-b sm" data-ns-a="ask" data-v="' + nsE(f.k) + '">اسأل علشان تعرف</button>') : '<span>' + nsE(f.v || '—') + '</span>') + '</div>';
  }).join('') + '</div>' + ((k.twist || []).length ? '<div class="ns-twist"><b>الحالة اتغيرت</b>' + k.twist.map(function (w) { return '<p>' + nsE(w.t) + '</p>'; }).join('') + '</div>' : '') + '</div>';
  var pins = (NS.s.ideas || []).filter(function (i) { return i.pin; }); if (pins.length) h += '<div class="ns-pins"><b>أفكار متثبتة</b>' + pins.map(function (i) { return '<span>' + nsE(i.t) + '</span>'; }).join('') + '</div>';
  if (host) h += '<div class="ns-row"><button type="button" class="ns-b" data-ns-a="kaseed">عدّل الحالة</button>' + (NS_APP ? '<button type="button" class="ns-b pri" data-ns-a="toplan">انقل للخطة</button>' : '') + '</div>';
  else if (NS.pc && NS_APP && !NCX.guest) h += '<div class="ns-row"><button type="button" class="ns-b pri" data-ns-a="load">افتح الخطة</button></div>';
  return h;
}
function nsIdeasHtml() {
  var s = NS.s, host = nsHost(), left = s.timer ? s.timer - Date.now() : 0, used = (s.ideas || []).filter(function (i) { return i.voted; }).length;
  var h = '<div class="ns-row ns-ib">' + (left > 0 ? '<span class="ns-chip dk">فاضل ' + nsMin2(left) + '</span>' : '') + (s.anon ? '<span class="ns-chip">من غير أسماء</span>' : '') + '<span class="ns-chip">أصواتك: ' + used + ' من 3</span>'
    + (host ? '<button type="button" class="ns-b sm" data-ns-a="timer">' + (left > 0 ? 'وقّف المؤقت' : 'مؤقت 5 دقايق') + '</button><button type="button" class="ns-b sm" data-ns-a="anon" aria-pressed="' + !!s.anon + '">' + (s.anon ? 'بالأسماء' : 'من غير أسماء') + '</button>' : '') + '</div>';
  h += '<div class="ns-cols">' + s.cols.map(function (cn, ci) {
    var L = (s.ideas || []).filter(function (i) { return i.col === ci; }).sort(function (a, b) { return b.pin - a.pin || b.votes - a.votes; });
    return '<div class="ns-col"><h4>' + nsE(cn) + '</h4>' + L.map(function (i) { return '<div class="ns-st c' + ci + (i.pin ? ' pin' : '') + '"><p>' + nsE(i.t) + '</p><small>' + nsE(i.by || '') + (i.pin ? ' · متثبتة' : '') + '</small><div class="ns-sta"><button type="button" class="ns-vote' + (i.voted ? ' on' : '') + '" data-ns-a="vote" data-v="' + i.id + '" aria-pressed="' + !!i.voted + '" aria-label="صوّت">+' + i.votes + '</button>' + (host ? '<button type="button" class="ns-lnk" data-ns-a="pin" data-v="' + i.id + '">' + (i.pin ? 'فك التثبيت' : 'ثبّت') + '</button>' : '') + (i.mine || host ? '<button type="button" class="ns-lnk" data-ns-a="idel" data-v="' + i.id + '" aria-label="امسح">امسح</button>' : '') + '</div></div>'; }).join('')
      + '<div class="ns-add"><input id="ns_i' + ci + '" maxlength="240" placeholder="كارت جديد…" aria-label="فكرة في ' + nsE(cn) + '"><button type="button" class="ns-b sm" data-ns-a="idea" data-v="' + ci + '">ضيف</button></div></div>';
  }).join('') + '</div>';
  return h;
}
function nsQsHtml() {
  var L = (NS.s.qs || []).slice().sort(function (a, b) { return a.done - b.done || b.votes - a.votes; });
  return '<div class="ns-add big"><input id="ns_q" maxlength="300" placeholder="اكتب سؤالك للمحاضر…" aria-label="سؤال"><button type="button" class="ns-b pri sm" data-ns-a="q">ابعت</button></div>'
    + (L.length ? L.map(function (q) { return '<div class="ns-q' + (q.done ? ' done' : '') + '"><button type="button" class="ns-vote' + (q.voted ? ' on' : '') + '" data-ns-a="qv" data-v="' + q.id + '" aria-pressed="' + !!q.voted + '">+' + q.votes + '</button><p>' + nsE(q.t) + '<small>' + nsE(q.by) + (q.done ? ' · اتجاوب' : '') + '</small></p>' + (nsHost() ? '<button type="button" class="ns-lnk" data-ns-a="qdone" data-v="' + q.id + '">' + (q.done ? 'رجّعه' : 'اتجاوب') + '</button>' : '') + '</div>'; }).join('') : '<p class="ns-note">مفيش أسئلة لسه. الأكتر أصوات بيطلع فوق.</p>');
}
function nsPlanHtml() {                                               // للي مش شايف البرنامج (الضيف): ملخص الأرقام والوجبات
  var m = NS.s.sum, v = NS.s.view;
  var h = NS_APP && !NCX.guest ? '<div class="ns-row">' + (nsPC() ? '<button type="button" class="ns-b pri" data-ns-a="min">رجوع للخطة</button>' : NS.pc ? '<button type="button" class="ns-b pri" data-ns-a="load">افتح الخطة بالشاشة كاملة</button>' : '') + '</div>' : '<p class="ns-note">الخطة بتتبني في برنامج زنها برو، وهنا ملخصها لايف.</p>';
  if (!m) return h + '<p class="ns-note">المحاضر لسه مافتحش الخطة.</p>';
  var row = function (l, a, b) { return '<div class="ns-mac"><small>' + l + '</small><b>' + (a ? Math.round(a) : '—') + (b ? ' / ' + Math.round(b) : '') + '</b>' + (b ? '<i style="width:' + Math.min(100, Math.round((a || 0) / b * 100)) + '%"></i>' : '') + '</div>'; };
  h += '<div class="ns-macs">' + row('السعرات', m.kcal, m.tk) + row('بروتين (جم)', m.pro, m.tp) + row('نشويات (جم)', m.cho, m.tc) + row('دهون (جم)', m.fat, m.tf) + '</div>';
  if (v) h += '<p class="ns-note">المحاضر في: ' + (v.tab === 'gen' ? 'بناء الخطة، ' + nsE(m.step || '') : 'ملف الحالة') + '</p>';
  if (m.meals && m.meals.length) h += '<div class="ns-meals">' + m.meals.map(function (x) { return '<div><b>' + nsE(x.n) + '</b>' + x.it.map(function (t) { return '<span>' + nsE(t) + '</span>'; }).join('') + '</div>'; }).join('') + '</div>';
  if (NS.s.ab) h += '<p class="ns-note">المحاضر بيقارن سيناريو أ وب: افتح «ليه الرقم ده؟».</p>';
  return h;
}
function nsWhyHtml() {                                                // «ليه الرقم ده؟»: نفس أرقام المحرك خطوة بخطوة، من غير حسبة جديدة
  var c = nsPC() || (NS_APP && NS.pc ? NS.pc : null);
  if (!c || !NS_APP) { var m = NS.s.sum; return m && m.tk ? '<p>الهدف اليومي <b>' + Math.round(m.tk) + '</b> سعرة. التفاصيل خطوة بخطوة بتظهر في برنامج زنها برو.</p>' : '<p class="ns-note">الحسبة بتظهر لما المحاضر يفتح الخطة.</p>'; }
  if (c.kind === 'athlete') return '<p class="ns-note">مسار الجرامات بيحسب الاحتياج من جدول الرياضي في الخطوات نفسها.</p>';
  var T = nsT(c); if (!T) return '<p class="ns-note">كمّل بيانات الجسم في الخطوة ① الأول.</p>';
  var r = Math.round, h = '<ol class="ns-why"><li>الحرق وقت الراحة بمعادلة ' + nsE(T.bmrLabel || 'Mifflin-St Jeor') + ': <b>' + r(T.bmr) + '</b></li><li>× معامل النشاط ' + nsE(T.pal) + ' = <b>' + r(T.tdee) + '</b></li>'
    + (T.manual ? '<li>السعرات يدوية من الأخصائي: <b>' + r(T.kcal) + '</b></li>' : (T.goalAdj ? '<li>' + (T.goalAdj > 0 ? '+ ' : '− ') + Math.abs(T.goalAdj) + ' للهدف = <b>' + r(T.calc) + '</b></li>' : '') + (T.floored ? '<li>اترفعت للحد الأدنى الآمن: <b>' + T.floor + '</b></li>' : ''))
    + '<li>الهدف اليومي: <b>' + r(T.kcal) + '</b> سعرة</li><li>البروتين ' + r(T.pro) + ' جم · النشويات ' + r(T.cho) + ' جم · الدهون ' + r(T.fat) + ' جم</li></ol><p class="ns-note">' + nsE(E.explain(T, c)) + '</p>';
  var ab = NS.s.ab; if (ab && ab.b) { var B = JSON.parse(JSON.stringify(c)); Object.keys(ab.b).forEach(function (k) { B[k] = ab.b[k]; }); var TB = nsT(B); if (TB) { var d = function (a, b) { var x = r(b - a); return x ? (x > 0 ? '+' : '') + x : '0'; };
    h += '<h4 class="ns-h4">سيناريو أ وسيناريو ب</h4><div class="ns-scroll"><table class="ns-tb"><thead><tr><th></th><th>أ (الحالي)</th><th>ب</th><th>الفرق</th></tr></thead><tbody>' + [['السعرات', 'kcal'], ['بروتين', 'pro'], ['نشويات', 'cho'], ['دهون', 'fat']].map(function (q) { return '<tr><td>' + q[0] + '</td><td>' + r(T[q[1]]) + '</td><td>' + r(TB[q[1]]) + '</td><td>' + d(T[q[1]], TB[q[1]]) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="ns-note">ب = ' + Object.keys(ab.b).map(function (k) { return nsE(({ activity: 'النشاط', goal: 'الهدف', kcalManual: 'سعرات يدوية', choPct: 'نشويات %', proPct: 'بروتين %', fatPct: 'دهون %', proGkg: 'بروتين جم/كجم' })[k] || k) + ': ' + nsE(ab.b[k]); }).join('، ') + '</p>'; } }
  if (nsLead()) h += nsAbForm(c);
  return h;
}
function nsAbForm(c) {
  var st = D.settings, ab = (NS.s.ab && NS.s.ab.b) || {};
  return '<details class="ns-det"' + (NS.s.ab ? ' open' : '') + '><summary>قارن بسيناريو تاني</summary><div class="ns-form"><label for="ns_bact">النشاط</label><select id="ns_bact"><option value="">زي الحالي</option>' + st.activity.map(function (a) { return '<option' + (ab.activity === a[0] ? ' selected' : '') + '>' + nsE(a[0]) + '</option>'; }).join('') + '</select>'
    + '<label for="ns_bgoal">الهدف</label><select id="ns_bgoal"><option value="">زي الحالي</option>' + st.goals.map(function (g) { return '<option' + (ab.goal === g[0] ? ' selected' : '') + '>' + nsE(g[0]) + '</option>'; }).join('') + '</select>'
    + '<label for="ns_bk">سعرات يدوية (اختياري)</label><input id="ns_bk" type="number" inputmode="numeric" min="0" max="6000" value="' + (ab.kcalManual || '') + '"></div><div class="ns-row"><button type="button" class="ns-b pri sm" data-ns-a="abgo">قارن</button>' + (NS.s.ab ? '<button type="button" class="ns-b sm" data-ns-a="aboff">اقفل المقارنة</button>' : '') + '</div></details>';
}
function nsRefsHtml() {                                               // المراجع: من نفس جداول البرنامج
  if (!NS_APP) return '<p class="ns-note">المراجع متاحة في برنامج زنها برو.</p>';
  var tb = NS.refTab || 'ex', q = (NS.refQ || '').trim(), h = '<div class="ns-row">' + [['ex', 'جدول البدائل'], ['food', 'الأصناف'], ['ath', 'جرامات الرياضيين']].map(function (t) { return '<button type="button" class="ns-b sm' + (tb === t[0] ? ' on' : '') + '" data-ns-a="ref" data-v="' + t[0] + '" aria-pressed="' + (tb === t[0]) + '">' + t[1] + '</button>'; }).join('') + (NR && NR.room && NR.room.hasBook ? '<button type="button" class="ns-b sm" data-ns-a="book">الكتاب</button>' : '') + '</div>';
  if (tb === 'ex') return h + '<div class="ns-scroll"><table class="ns-tb"><thead><tr><th>المجموعة</th><th>كارب</th><th>بروتين</th><th>دهون</th><th>سعرات</th></tr></thead><tbody>' + D.groups.map(function (g, i) { var x = D.EX[i]; return '<tr><td>' + nsE(g) + '</td><td>' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td><td>' + x[3] + '</td></tr>'; }).join('') + '</tbody></table></div><p class="ns-note">لكل حصة واحدة، من جدول البدائل المعتمد في البرنامج.</p>';
  var src = tb === 'ath' ? ((window.ATHLETE && window.ATHLETE.foods) || []) : D.foods.filter(function (f) { return f.on !== 0; });
  var L = src.filter(function (f) { return !q || String(f.n).indexOf(q) >= 0; }).slice(0, 40);
  h += '<div class="ns-add big"><input id="ns_rq" value="' + nsE(q) + '" placeholder="دوّر على صنف…" aria-label="دوّر على صنف"><button type="button" class="ns-b sm" data-ns-a="refq">دوّر</button></div><div class="ns-scroll"><table class="ns-tb"><tbody>';
  h += L.map(function (f) { return tb === 'ath' ? '<tr><td>' + nsE(f.n) + '</td><td>' + nsE(f.g) + '</td><td>لكل 100 جم: ' + f.k + ' سعرة · ب ' + f.p + ' · ك ' + f.c + ' · د ' + f.f + '</td></tr>' : '<tr><td>' + nsE(f.n) + '</td><td>' + nsE(D.groups[f.g] || '') + '</td><td>الحصة: ' + nsE(f.upe ? f.upe + ' ' + (f.upe > 2 ? f.up || f.us : f.us) : '') + (f.gpe ? ' (' + f.gpe + ' جم)' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  return h + (L.length ? '' : '<p class="ns-note">مفيش نتايج.</p>');
}
function nsToolsHtml() {
  var s = NS.s, lead = nsLead(), host = nsHost(), h = '';
  if (!lead) {
    h += '<div class="ns-grid">' + (s.err && s.err.on ? '<button type="button" class="ns-tool" data-ns-a="mark"><b>لاقي الغلطة</b><span>' + (s.err.mine ? 'علّمت مكان. تقدر تغيّره' : 'دوس على المكان اللي شاكك فيه') + '</span></button>' : '')
      + (s.tryo && s.tryo.on && !NCX.guest && NS_APP ? '<button type="button" class="ns-tool" data-ns-a="trymine"><b>كل واحد يجرّب</b><span>ابني نسختك لوحدك وابعت نتيجتك</span></button>' : '')
      + (nsCan() ? '<button type="button" class="ns-tool" data-ns-a="spot"><b>بص هنا</b><span>معاك إيد: نوّر مكان للكل</span></button><button type="button" class="ns-tool" data-ns-a="pen"><b>قلم الشرح</b><span>سهم أو دايرة بتختفي لوحدها</span></button>' : '')
      + '<button type="button" class="ns-tool" data-ns-a="tab" data-v="qs"><b>اسأل المحاضر</b><span>الأسئلة بالتصويت</span></button></div>';
    return h + nsTryHtml() + nsErrHtml();
  }
  h += '<h4 class="ns-h4">للشرح</h4><div class="ns-grid"><button type="button" class="ns-tool" data-ns-a="spot"><b>بص هنا</b><span>دوس على أي رقم أو خانة فتنوّر عند الكل</span></button><button type="button" class="ns-tool" data-ns-a="pen"><b>قلم الشرح</b><span>سهم أو دايرة بتختفي بعد ثواني</span></button><button type="button" class="ns-tool" data-ns-a="inkclr"><b>امسح الرسم</b><span>كل خطوط القلم</span></button><button type="button" class="ns-tool" data-ns-a="tab" data-v="why"><b>ليه الرقم ده؟</b><span>الحسبة خطوة بخطوة، وسيناريو أ وب</span></button></div>';
  h += '<h4 class="ns-h4">للتدريب</h4><div class="ns-grid"><button type="button" class="ns-tool" data-ns-a="try"><b>' + (s.tryo && s.tryo.on ? 'اقفل التمرين وورّي النتايج' : 'كل واحد يجرّب') + '</b><span>' + (s.tryo && s.tryo.on ? 'بعتوا ' + s.tryo.n + ' لحد دلوقتي' : 'كل واحد يبني نسخته 10 دقايق') + '</span></button>'
    + (host ? '<button type="button" class="ns-tool" data-ns-a="' + (s.err && s.err.on ? 'errshow' : 'errset') + '"><b>' + (s.err && s.err.on ? 'اكشف الغلطة' : 'حط غلطة مقصودة') + '</b><span>' + (s.err && s.err.on ? s.err.n + ' علّموا مكان' : 'عدّل الخطة غلط، وبعدين علّم المكان') + '</span></button><button type="button" class="ns-tool" data-ns-a="twist"><b>الحالة اتغيرت</b><span>تطور جديد في نص الجلسة</span></button>' : '') + '</div>';
  h += '<h4 class="ns-h4">الخطة</h4><div class="ns-grid"><button type="button" class="ns-tool" data-ns-a="follow"><b>' + (s.follow ? 'وقّف «تابعني»' : 'شغّل «تابعني»') + '</b><span>' + (s.follow ? 'الكل بينتقل معاك دلوقتي' : 'كل واحد بيتفرج براحته') + '</span></button><button type="button" class="ns-tool" data-ns-a="snap"><b>نقطة حفظ</b><span>ترجعلها في أي وقت</span></button><button type="button" class="ns-tool" data-ns-a="undo"><b>تراجع</b><span>آخر تعديل في الخطة</span></button></div>';
  if ((NS.snaps || []).length) h += '<div class="ns-chips">' + NS.snaps.map(function (q) { return '<button type="button" class="ns-chip btn" data-ns-a="restore" data-v="' + q.id + '">ارجع لـ«' + nsE(q.name) + '»</button>'; }).join('') + '</div>';
  if (host) {
    var P = Object.keys(NR.peers).map(function (k) { return NR.peers[k]; }).filter(function (p) { return p.id !== NR.me.id; }), hl = s.handsList || [];
    h += '<h4 class="ns-h4">الإيد والمساعد</h4>' + (P.length ? '<div class="ns-ppl">' + P.map(function (p) { var on = hl.indexOf(p.id) >= 0; return '<div><i class="ns-av" style="--c:' + nsE(p.color) + '">' + nsE(String(p.name).slice(0, 1)) + '</i><span>' + nsE(p.name) + (p.guest ? ' <small>ضيف</small>' : '') + (s.lead === p.id ? ' <small>المساعد</small>' : '') + '</span>' + (p.guest ? '' : '<button type="button" class="ns-b sm' + (on ? ' on' : '') + '" data-ns-a="hand1" data-v="' + p.id + '" aria-pressed="' + on + '">' + (on ? 'اسحب الإيد' : 'ادي إيد') + '</button><button type="button" class="ns-lnk" data-ns-a="lead" data-v="' + p.id + '">خلّيه يقود</button>') + '</div>'; }).join('') + '</div>' : '<p class="ns-note">لسه مفيش حد غيرك.</p>') + (s.lead !== NR.me.id ? '<div class="ns-row"><button type="button" class="ns-b sm" data-ns-a="lead" data-v="' + NR.me.id + '">رجّع القيادة ليّا</button></div>' : '');
    h += '<p class="ns-note">لو النت قطع عندك، القيادة بتتنقل لوحدها لمساعد أو حد معاه إيد، وبترجعلك لما ترجع.</p><div class="ns-row"><button type="button" class="ns-b sm" data-ns-a="rec">' + (s.rec ? 'وقّف تسجيل الخطوات' : 'سجّل الخطوات لإعادة التشغيل') + '</button><button type="button" class="ns-b sm danger" data-ns-a="end">أنهي الجلسة</button></div>';
  }
  return h + nsTryHtml() + nsErrHtml();
}
function nsTryHtml() {
  var t = NS.s.tryo; if (!t) return ''; var left = t.on ? Math.max(0, t.until - Date.now()) : 0, m = NS.s.sum || {};
  var h = '<h4 class="ns-h4">كل واحد يجرّب ' + (t.on ? '<span class="ns-chip dk">' + nsMin2(left) + '</span>' : '') + '</h4>';
  var subs = t.subs || {}, ks = Object.keys(subs); if (!ks.length) return h + '<p class="ns-note">' + (t.on ? 'النتايج بتظهر للكل لما المحاضر يقفل التمرين.' : 'محدش بعت نتيجته.') + '</p>';
  var r = function (v) { return v ? Math.round(v) : '—'; }, df = function (a, b) { return a && b ? Math.round((a - b) / b * 100) + '%' : '—'; };
  return h + '<div class="ns-scroll"><table class="ns-tb"><thead><tr><th>مين</th><th>السعرات</th><th>عن الهدف</th><th>بروتين</th><th>نشويات</th><th>دهون</th><th>أصناف</th></tr></thead><tbody>' + ks.map(function (k) { var q = subs[k], s2 = q.sum || {}; return '<tr><td>' + nsE(q.name) + '</td><td>' + r(s2.kcal) + '</td><td>' + df(s2.kcal, s2.tk || m.tk) + '</td><td>' + r(s2.pro) + '</td><td>' + r(s2.cho) + '</td><td>' + r(s2.fat) + '</td><td>' + (s2.foods || '—') + '</td></tr>'; }).join('') + '</tbody></table></div><p class="ns-note">مقارنة أرقام بس، من غير «درجات».</p>';
}
function nsErrHtml() { var e = NS.s.err; if (!e || !e.shown) return ''; return '<div class="ns-twist"><b>الغلطة المقصودة</b><p>' + nsE(e.note || 'اتعلّم مكانها في الخطة') + '</p><p>' + (e.found && e.found.length ? 'لقوها: ' + e.found.map(nsE).join('، ') : 'محدش لقاها المرة دي') + '</p></div>'; }
function nsAgendaHtml() {
  var a = NS.s.agenda || { items: [] }, host = nsHost(), notes = nsNotes();
  var h = a.items.length ? '<ol class="ns-ag2">' + a.items.map(function (q, i) { return '<li class="' + (i === a.i ? 'on' : i < a.i ? 'done' : '') + '"><b>' + nsE(q.t) + '</b><span>' + q.min + ' دقيقة</span>' + (host ? '<textarea class="ns-note2" data-i="' + i + '" rows="2" placeholder="ملاحظاتك الخاصة للفقرة دي (مايشوفهاش غيرك)" aria-label="ملاحظات خاصة">' + nsE(notes[i] || '') + '</textarea>' : '') + '</li>'; }).join('') + '</ol>' : '<p class="ns-note">مفيش أجندة.</p>';
  if (host || nsLead()) h += '<div class="ns-row"><button type="button" class="ns-b sm" data-ns-a="agback">الفقرة اللي فاتت</button><button type="button" class="ns-b pri sm" data-ns-a="agnext">' + (a.i < 0 ? 'ابدأ أول فقرة' : 'الفقرة اللي بعدها') + '</button></div>';
  if (host) h += '<details class="ns-det"' + (a.items.length ? '' : ' open') + '><summary>رتّب الأجندة</summary><label for="ns_agt">كل سطر: الفقرة | الدقايق</label><textarea id="ns_agt" rows="6" placeholder="الحالة | 10&#10;النقاش والأفكار | 10&#10;الاحتياج | 10&#10;الحصص والتوزيع | 15&#10;الأسئلة | 10">' + nsE(a.items.map(function (q) { return q.t + ' | ' + q.min; }).join('\n')) + '</textarea><div class="ns-row"><button type="button" class="ns-b sm" data-ns-a="agsave">احفظ الأجندة</button></div></details>';
  return h;
}
function nsNotes() { try { return JSON.parse(localStorage.getItem('ns-notes-' + (NR ? NR.id : '')) || '{}'); } catch (e) { return {}; } }
function nsAfterHtml() {
  return '<div class="ns-grid"><button type="button" class="ns-tool" data-ns-a="pdf"><b>ملخص PDF</b><span>الحالة، والأفكار المتثبتة، والأسئلة، والخطة</span></button><button type="button" class="ns-tool" data-ns-a="cert"><b>شهادة حضور</b><span>باسمك وتاريخ الجلسة (صورة)</span></button><button type="button" class="ns-tool" data-ns-a="replay"><b>إعادة تشغيل الجلسة</b><span>الخطوات اللي اتسجلت، من غير صوت</span></button></div>' + (NS.log ? nsReplayHtml() : '') + '<p class="ns-note">الشهادة شهادة حضور بس، ومش ساعات معتمدة من أي جهة.</p>';
}

// ---------- إعادة التشغيل من السجل
function nsLogIn(x) { NS.log = (NS.log || []).concat(x.rows || []); if (x.more) return nsTx({ op: 'log', from: x.rows[x.rows.length - 1].seq }); NS.rp = { i: NS.log.length - 1 }; if (NS.open) nsSheet(); }
function nsReplayHtml() {
  var L = NS.log || []; if (!L.length) return '<p class="ns-note">مفيش خطوات متسجلة. لازم المحاضر يشغّل «سجّل الخطوات».</p>';
  var i = NS.rp ? NS.rp.i : L.length - 1, q = L[i], t0 = L[0].ts, lbl = { start: 'بداية الجلسة', kase: 'الحالة', ask: 'سؤال', twist: 'الحالة اتغيرت', pc: 'تعديل', full: 'رجوع', view: 'انتقال', spot: 'بص هنا', idea: 'فكرة', pin: 'تثبيت', hand: 'إيد', lead: 'القيادة', agenda: 'فقرة', tryo: 'تمرين', err: 'الغلطة', ab: 'مقارنة' };
  return '<div class="ns-rp"><label for="ns_rp">الخطوة ' + (i + 1) + ' من ' + L.length + ' · ' + nsMin2(q.ts - t0) + '</label><input id="ns_rp" type="range" min="0" max="' + (L.length - 1) + '" value="' + i + '"><p><b>' + nsE(lbl[q.op] || q.op) + '</b> ' + nsE(q.by || '') + (q.twist ? ': ' + nsE(q.twist) : q.idea ? ': ' + nsE(q.idea) : '') + '</p>' + (NS_APP && !NCX.guest ? '<div class="ns-row"><button type="button" class="ns-b sm" data-ns-a="rpshow">اعرض الخطة عند الخطوة دي</button></div>' : '') + '</div>';
}
function nsReplayAt(i) {                                              // ابني الحالة التدريبية زي ما كانت عند الخطوة i (عرض بس)
  var L = NS.log || [], pc = null, v = null; for (var j = 0; j <= i && j < L.length; j++) { var q = L[j]; if (q.op === 'pc') { if (q.reset || !pc) pc = {}; Object.keys(q.set || {}).forEach(function (k) { pc[k] = q.set[k]; }); (q.del || []).forEach(function (k) { delete pc[k]; }); } else if (q.op === 'full') pc = q.pc ? JSON.parse(JSON.stringify(q.pc)) : null; else if (q.op === 'view') v = q.v; }
  if (!pc) return nsToast('لسه الخطة مااتفتحتش عند الخطوة دي'); NS.free = 1; var c = JSON.parse(JSON.stringify(pc)); c.code = 'TR-replay'; c.practice = 1; c.name = (c.name || '') + ' (إعادة تشغيل)'; NS.tryMine = 1; nsLoad(c); if (v) nsGoView(v); nsMin(); nsToast('دي نسخة للعرض. «ارجع للخطة المشتركة» يرجّعك');
}

// ---------- PDF والشهادة
function nsPdf() {
  var s = NS.s || {}, k = s.kase || {}, m = s.sum || {}, pins = (s.ideas || []).filter(function (i) { return i.pin; }), qs = (s.qs || []).slice().sort(function (a, b) { return b.votes - a.votes; }).slice(0, 15), d = new Date();
  var h = '<div class="k-print ns-print" dir="rtl"><h1>ملخص جلسة الخطة</h1><p class="sub">' + nsE(NR && NR.room ? NR.room.title : '') + ' · ' + d.toLocaleDateString('ar-EG') + '</p><h2>الحالة: ' + nsE(k.title || '') + '</h2>' + (k.story ? '<p>' + nsE(k.story).replace(/\n/g, '<br>') + '</p>' : '')
    + '<table>' + (k.fields || []).map(function (f) { return '<tr><th>' + nsE(f.l) + '</th><td>' + nsE(f.h && !f.s && !s.host ? '(اتخبّت)' : f.v || '—') + '</td></tr>'; }).join('') + '</table>'
    + ((k.twist || []).length ? '<h2>تطورات الحالة</h2>' + k.twist.map(function (w) { return '<p>' + nsE(w.t) + '</p>'; }).join('') : '')
    + (pins.length ? '<h2>الأفكار المتثبتة</h2><ul>' + pins.map(function (i) { return '<li>' + nsE(i.t) + '</li>'; }).join('') + '</ul>' : '')
    + (m.tk ? '<h2>الخطة</h2><p>الهدف: ' + Math.round(m.tk) + ' سعرة · بروتين ' + Math.round(m.tp || 0) + ' جم · نشويات ' + Math.round(m.tc || 0) + ' جم · دهون ' + Math.round(m.tf || 0) + ' جم</p>' : '')
    + (m.meals && m.meals.length ? m.meals.map(function (x) { return '<p><b>' + nsE(x.n) + ':</b> ' + x.it.map(nsE).join('، ') + '</p>'; }).join('') : '')
    + (qs.length ? '<h2>الأسئلة</h2><ol>' + qs.map(function (q) { return '<li>' + nsE(q.t) + (q.done ? ' (اتجاوب)' : '') + '</li>'; }).join('') + '</ol>' : '')
    + '<p class="foot">حالة تدريبية. اتعمل الملف ده على جهازك من «نيوترشن كوفي» في زنها برو.</p></div>';
  if (typeof nvPrint === 'function') nvPrint(h);
}
function nsCert() {                                                   // شهادة حضور كصورة (من غير ادعاء اعتماد)
  var me = NR && NR.me ? NR.me.name : '', t = NR && NR.room ? NR.room.title : '', k = (NS.s && NS.s.kase && NS.s.kase.title) || '', cv = document.createElement('canvas'), W = 1600, H = 1100; cv.width = W; cv.height = H; var x = cv.getContext('2d');
  x.fillStyle = '#f4f7fb'; x.fillRect(0, 0, W, H); x.fillStyle = '#0b1440'; x.fillRect(0, 0, W, 150); x.fillStyle = '#3ddc97'; x.fillRect(0, 150, W, 10); x.strokeStyle = '#0b1440'; x.lineWidth = 4; x.strokeRect(60, 220, W - 120, H - 300);
  x.direction = 'rtl'; x.textAlign = 'center'; var F = '"NC Alexandria", Alexandria, "IBM Plex Sans Arabic", Tahoma, sans-serif';
  x.fillStyle = '#fff'; x.font = '700 54px ' + F; x.fillText('زنها برو · نيوترشن كوفي', W / 2, 98);
  x.fillStyle = '#0b1440'; x.font = '800 76px ' + F; x.fillText('شهادة حضور', W / 2, 360); x.font = '400 38px ' + F; x.fillStyle = '#55607f'; x.fillText('بنشهد إن', W / 2, 450);
  x.fillStyle = '#0f9f73'; x.font = '800 70px ' + F; x.fillText(me, W / 2, 560); x.fillStyle = '#0b1440'; x.font = '400 38px ' + F; x.fillText('حضر جلسة تدريب على بناء الخطة الغذائية', W / 2, 650);
  x.font = '700 40px ' + F; x.fillText(t + (k ? ' · ' + k : ''), W / 2, 730); x.font = '400 34px ' + F; x.fillStyle = '#55607f'; x.fillText(new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }), W / 2, 810);
  x.font = '400 26px ' + F; x.fillText('شهادة حضور بس، ومش ساعات معتمدة من أي جهة', W / 2, 960);
  var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'شهادة-حضور.png'; document.body.appendChild(a); a.click(); a.remove(); nsToast('الشهادة اتنزلت');
}

// ---------- «انقل للخطة»: الحالة ← عميل تدريبي في الخطوة ①
function nsToPlan() {
  if (!NS_APP || !nsHost()) return; var k = NS.s.kase || {}, F = {}; (k.fields || []).forEach(function (f) { F[f.k] = f.v; });
  var num = function (v) { var n = parseFloat(String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(',', '.')); return isFinite(n) ? n : ''; };
  var c = newClient(k.path === 'ath' ? 'ath' : ''); c.code = 'TR-' + String(NR.id || 'x').slice(0, 6); c.practice = 1; c.name = 'حالة تدريبية: ' + (k.title || 'بدون عنوان');
  c.age = num(F.age); c.height = num(F.height); c.weight = num(F.weight); var sx = String(F.sex || ''); c.sex = /أنث|ست|سيدة|بنت|female/i.test(sx) ? 'أنثى' : /ذكر|راجل|رجل|male/i.test(sx) ? 'ذكر' : c.sex;
  var pick = function (list, v) { v = String(v || ''); if (!v) return ''; var m = list.filter(function (a) { return a[0] === v || a[0].indexOf(v) >= 0 || v.indexOf(a[0]) >= 0; })[0]; return m ? m[0] : ''; };
  if (k.path !== 'ath') { c.activity = pick(D.settings.activity, F.act) || c.activity; c.goal = pick(D.settings.goals, F.goal) || c.goal; }
  c.caseStory = k.story || ''; nsSheetClose(); nsLoad(c); nsSendAll(c); nsMin(); NS.vj = ''; nsAfter(); nsToast('الحالة اتنقلت للخطوة ①. كمّل البيانات الناقصة لو فيه');
}

// ---------- الأزرار
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-ns-a]'); if (!b) return; var a = b.getAttribute('data-ns-a'), v = b.getAttribute('data-v'), s = NS.s || {}; e.preventDefault();
  var A = {
    open: function () { if (!nsOn() && !nsHost()) return nsToast('الجلسة لسه مابدأتش'); nsSheetOpen(); }, close: nsSheetClose, tab: function () { NS.panel = v; NS.ed = null; if (v === 'tools' && nsLead()) nsTx({ op: 'snaps' }); nsSheet(); },
    start: function () { var k = nsReadKase(); if (!k.title && !k.story) return nsToast('اكتب عنوان أو قصة للحالة', 'err'); var p = nsPrivacy(k); if (p.length && !confirm('الحالة فيها حاجة شكلها بيانات حقيقية: ' + p.join('، ') + '.\nالجلسة للحالات التدريبية بس. تكمّل برضه؟')) return; var rec = document.getElementById('ns_rec'); nsTx({ op: 'start', kase: k, rec: rec && rec.checked ? 1 : 0 }); NS.panel = 'case'; NS.draft = null; },
    addf: function () { var w = document.getElementById('ns_fl'); if (w) w.insertAdjacentHTML('beforeend', nsFieldRow({ k: 'x' + Date.now().toString(36).slice(-5), l: '', v: '', h: 0 })); },
    kaseed: function () { NS.ed = 'kase'; nsSheet(); }, kasecancel: function () { NS.ed = null; nsSheet(); },
    kasesave: function () { var k = nsReadKase(), p = nsPrivacy(k); if (p.length && !confirm('الحالة فيها حاجة شكلها بيانات حقيقية: ' + p.join('، ') + '. تكمّل برضه؟')) return; var old = (s.kase && s.kase.fields) || []; k.fields.forEach(function (f) { var o = old.filter(function (q) { return q.k === f.k; })[0]; if (o) { f.s = o.s; f.by = o.by; } }); NS.ed = null; nsTx({ op: 'kase', kase: k }); },
    ask: function () { nsTx({ op: 'ask', k: v }); }, toplan: nsToPlan, load: function () { nsLoad(); nsMin(); if (s.view) nsGoView(s.view); },
    scrback: function () { NS.sfree = 0; nsBar(); if (NS.pt) nsPtIn(NS.pt); },
    min: function () { nsSheetClose(); nsMin(); }, back: nsRestore, dot: function () { NS.dot = !NS.dot; nsBar(); }, refollow: function () { NS.free = 0; NS.sfree = 0; if (NS.fx) setTimeout(function () { nsFxIn(NS.fx); }, 600); if (NS.tryMine) return; nsApply({ reset: 1, full: 1 }); if (s.view) nsGoView(s.view); nsBar(); },
    mic: function () { ncMic(!NR.micOn); setTimeout(nsBar, 200); }, hand: function () { if (NCA.hand) NCA.hand(); setTimeout(nsBar, 100); },
    g1: function () { nsTx({ op: 'gauge', v: s.gauge && s.gauge.me === 1 ? -1 : 1 }); }, g0: function () { nsTx({ op: 'gauge', v: s.gauge && s.gauge.me === 0 ? -1 : 0 }); },
    idea: function () { var i = document.getElementById('ns_i' + v); if (!i || !i.value.trim()) return; nsTx({ op: 'idea', col: +v, text: i.value }); i.value = ''; },
    vote: function () { nsTx({ op: 'vote', id: v }); }, pin: function () { var i = (s.ideas || []).filter(function (q) { return q.id === v; })[0]; nsTx({ op: 'pin', id: v, on: i && !i.pin ? 1 : 0 }); }, idel: function () { nsTx({ op: 'ideadel', id: v }); },
    timer: function () { nsTx({ op: 'board', min: s.timer && s.timer > Date.now() ? 0 : 5 }); }, anon: function () { nsTx({ op: 'board', anon: s.anon ? 0 : 1 }); },
    q: function () { var i = document.getElementById('ns_q'); if (!i || !i.value.trim()) return; nsTx({ op: 'q', text: i.value }); i.value = ''; }, qv: function () { nsTx({ op: 'qv', id: v }); }, qdone: function () { var q = (s.qs || []).filter(function (x) { return x.id === v; })[0]; nsTx({ op: 'qdone', id: v, on: q && !q.done ? 1 : 0 }); },
    spot: function () { if (!nsPC()) return nsToast('افتح الخطة الأول'); NS.mode = 'spot'; nsSheetClose(); nsMin(); nsBar(); }, pen: function () { if (!nsPC()) return nsToast('افتح الخطة الأول'); NS.mode = 'pen'; nsSheetClose(); nsMin(); nsInkDraw(); nsBar(); }, inkclr: function () { nsTx({ op: 'ink', clear: 1 }); },
    modeoff: function () { NS.mode = ''; nsInkDraw(); nsBar(); }, mark: function () { if (!nsPC()) { nsLoad(); } NS.mode = 'mark'; nsSheetClose(); nsMin(); nsBar(); }, errset: function () { if (!nsPC()) return nsToast('افتح الخطة الأول'); NS.mode = 'errset'; nsSheetClose(); nsMin(); nsBar(); nsToast('عدّل الخطة غلط الأول لو لسه، وبعدين دوس على المكان'); },
    errshow: function () { nsTx({ op: 'err', on: 0 }); }, twist: function () { var t = prompt('اكتب التطور الجديد في الحالة (مثلاً: بعد شهر الوزن ثابت)'); if (t) nsTx({ op: 'twist', text: t }); },
    follow: function () { nsTx({ op: 'follow', on: s.follow ? 0 : 1 }); }, snap: function () { var n = prompt('اسم نقطة الحفظ', 'قبل التوزيع'); if (n !== null) nsTx({ op: 'snap', name: n }); }, undo: function () { nsTx({ op: 'undo' }); }, restore: function () { nsTx({ op: 'restore', id: v }); },
    hand1: function () { var on = (s.handsList || []).indexOf(v) < 0; nsTx({ op: 'hand', id: v, on: on ? 1 : 0 }); }, lead: function () { nsTx({ op: 'lead', id: v }); }, rec: function () { nsTx({ op: 'rec', on: s.rec ? 0 : 1 }); },
    end: function () { if (confirm('تنهي جلسة الخطة؟ الغرفة نفسها هتفضل مفتوحة.')) nsTx({ op: 'end' }); },
    try: function () { if (s.tryo && s.tryo.on) nsTx({ op: 'try', on: 0 }); else { var m = prompt('مدة التمرين بالدقايق', '10'); if (m) nsTx({ op: 'try', on: 1, min: +m || 10 }); } },
    trymine: function () { var src = NS.pc; if (!src) return nsToast('المحاضر لسه مافتحش الخطة'); NS.tryMine = 1; var c = JSON.parse(JSON.stringify(src)); c.code = 'TR-try'; c.name = (c.name || '') + ' (نسختي)'; NS.free = 1; nsLoad(c); nsSheetClose(); nsMin(); nsBar(); nsToast('دي نسختك. عدّل براحتك وبعدين «ابعت نتيجتي»'); },
    trysub: function () { var c = nsPC(); if (!c) return; nsTx({ op: 'trysub', sum: nsSum(c) }); nsToast('نتيجتك اتبعتت'); },
    tryback: function () { NS.tryMine = 0; NS.free = 0; nsLoad(); if (s.view) nsGoView(s.view); nsBar(); },
    agnext: function () { nsTx({ op: 'agnext' }); }, agback: function () { nsTx({ op: 'agnext', back: 1 }); },
    agsave: function () { var t = document.getElementById('ns_agt'); if (!t) return; nsTx({ op: 'agenda', items: t.value.split('\n').map(function (l) { var p = l.split('|'); return { t: (p[0] || '').trim(), min: parseInt(p[1], 10) || 5 }; }).filter(function (q) { return q.t; }) }); },
    abgo: function () { var b2 = {}, g = function (id) { var x = document.getElementById(id); return x ? x.value : ''; }; if (g('ns_bact')) b2.activity = g('ns_bact'); if (g('ns_bgoal')) b2.goal = g('ns_bgoal'); if (+g('ns_bk') > 0) b2.kcalManual = +g('ns_bk'); if (!Object.keys(b2).length) return nsToast('غيّر حاجة واحدة على الأقل في ب'); nsTx({ op: 'ab', on: 1, b: b2 }); }, aboff: function () { nsTx({ op: 'ab', on: 0 }); },
    ref: function () { NS.refTab = v; nsSheet(); }, refq: function () { var i = document.getElementById('ns_rq'); NS.refQ = i ? i.value : ''; nsSheet(); }, book: function () { nsRestore(); if (typeof ncSetMode === 'function') ncSetMode('book'); },
    pdf: nsPdf, cert: nsCert, replay: function () { NS.log = []; nsTx({ op: 'log', from: 0 }); }, rpshow: function () { nsReplayAt(NS.rp ? NS.rp.i : 0); }
  };
  if (A[a]) A[a]();
});
document.addEventListener('input', function (e) {
  if (e.target.id === 'ns_rp') { NS.rp = { i: +e.target.value }; var w = e.target.closest('.ns-rp'); if (w) w.outerHTML = nsReplayHtml(); var r2 = document.getElementById('ns_rp'); if (r2) r2.focus(); }
  if (e.target.classList && e.target.classList.contains('ns-note2')) { var n = nsNotes(); n[e.target.getAttribute('data-i')] = e.target.value; try { localStorage.setItem('ns-notes-' + NR.id, JSON.stringify(n)); } catch (er) { /* */ } }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.closest && e.target.closest('.ns-add')) { var b = e.target.parentNode.querySelector('[data-ns-a]'); if (b) { e.preventDefault(); b.click(); } } if (e.key === 'Escape' && NS.mode) { NS.mode = ''; nsInkDraw(); nsBar(); } });
document.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('#nssheet') && NS.open) setTimeout(function () { if (!document.activeElement || !document.activeElement.closest('#nssheet')) nsSheet(); }, 50); });
setInterval(function () { if (NS.open && nsOn() && (NS.panel === 'ideas' || NS.panel === 'tools') && (NS.s.timer > Date.now() || (NS.s.tryo && NS.s.tryo.on))) nsSheet(); }, 1000);
window.ncSesT = { ns: function () { return NS; }, go: function (h) { ncGo(h); }, tx: function (o) { return nsTx(o); }, pc: function () { return nsPC(); }, load: function () { nsLoad(); nsMin(); }, toPlan: function () { nsToPlan(); }, sig: function (el) { return nsSig(el); }, find: function (s) { return nsFind(s); }, sum: function () { var c = nsPC(); return c ? nsSum(c) : null; }, S: function () { return NS_APP ? S : null; }, main: function () { if (NS_APP) main(); }, save: function () { if (NS_APP) save(); }, open: function (p) { nsSheetOpen(p); }, min: function () { nsMin(); }, priv: function (k) { return nsPrivacy(k); }, gen: function (seed) { var c = cur(); c.plan = c.kind === 'athlete' ? Ath.planWeek(ec(c), AD) : E.eqvPlan(ec(c), D, { seed: seed || 7 }); save(); main(); } };      // قراءة واختبار بس
