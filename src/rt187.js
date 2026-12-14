// 1.87 عنوان لكل صفحة (طلب المالك 2026-11-28): كل شاشة لها رابط #/… فيعمل زر الرجوع والتحديث والتبويبات المتعددة والمفضلة
// لا يغيّر التنقل القائم: يقرأ الحالة (S.view وS.cur وS.tab وخطوة التوليد والمحادثة المفتوحة) بعد كل عرض ويكتبها في العنوان، وعند الرجوع أو فتح رابط يعيدها
// أمثلة: #/  الرئيسية • #/c/001/gen/3  توليد الخطة لعميل 001 الخطوة 3 • #/chat/001 • #/settings/portions • #/bank
var RT187 = { on: false, busy: 0, last: '' };
var RT187_VIEWS = ['clients', 'chat', 'settings', 'users', 'bank', 'lib', 'ready', 'appts', 'subs', 'feed', 'me', 'more'];
function rtEnc(s) { return encodeURIComponent(String(s)); }
function rtOf() {
  var v = S.view || 'client';
  if (v === 'client') {
    if (!S.cur) return '#/'; if (S.draft && S.draft.code === S.cur) return '#/new';
    var c = cur(); if (!c) return '#/';
    var p = '#/c/' + rtEnc(S.cur) + '/' + (S.tab || 'client'); if (S.tab === 'gen' && c.gen && c.gen.step) p += '/' + c.gen.step; return p;
  }
  if (v === 'chat') return '#/chat' + (typeof CHT !== 'undefined' && CHT.sel ? '/' + rtEnc(CHT.sel) : '');
  if (v === 'settings') return '#/settings' + (S.setTab ? '/' + rtEnc(S.setTab) : '');
  return '#/' + rtEnc(v);
}
function rtTitle() {
  var v = S.view || 'client', c = v === 'client' && S.cur ? cur() : null, T = { clients: 'العملاء', chat: 'المحادثات', settings: 'الإعدادات', users: 'المستخدمون', bank: 'بنك الوجبات', lib: 'المكتبة', ready: 'الخطط الجاهزة', appts: 'المواعيد', subs: 'الاشتراكات', feed: 'المتابعة', me: 'حسابي', more: 'المزيد' };
  var t = c ? (c.name || c.code) : (T[v] || ''); return (t ? t + ' — ' : '') + 'زنها Pro';
}
function rtSync() {
  if (!RT187.on || RT187.busy || /^#nc(\/|$)/.test(location.hash)) return; var h = rtOf();
  if (RT187.want && h !== RT187.want) return;      // 2.98: رابط التحديث لسه مستني تحميل البيانات: لا نكتب فوقه
  try { if (typeof hxBadge === 'function') hxBadge(); else document.title = rtTitle(); } catch (e) { }
  if (h === location.hash || (h === '#/' && !location.hash)) { RT187.last = h; return; }
  try { history[RT187.last ? 'pushState' : 'replaceState'](null, '', h); } catch (e) { } RT187.last = h;
}
function rtParse(h) { return String(h || '').replace(/^#\/?/, '').split('/').filter(function (x) { return x !== ''; }).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); }
function rtGo(h) {
  var a = rtParse(h), v = a[0] || '', done = function () { RT187.busy = 0; RT187.last = ''; rtSync(); };
  RT187.busy = 1; document.body.classList.remove('menu');
  try {
    if (v === 'c' && a[1] && S.clients.some(function (x) { return x.code === a[1]; })) {
      return Promise.resolve(A.pick(a[1])).then(function () {
        S.tab = a[2] || 'client'; var c = cur();
        if (S.tab === 'gen' && a[3] && c && A.genStep && genOf(c).step !== +a[3]) A.genStep(a[3]); else render();
        window.scrollTo(0, 0); done();
      }).catch(function () { done(); });
    }
    if (v === 'chat') { S.view = 'chat'; S.cur = null; CHT.sel = a[1] && S.clients.some(function (x) { return x.code === a[1]; }) ? a[1] : ''; render(); }
    else if (v === 'settings') { S.view = 'settings'; S.cur = null; if (a[1]) S.setTab = a[1]; render(); }
    else if (RT187_VIEWS.indexOf(v) >= 0) { S.view = v; S.cur = null; render(); }
    else { S.view = 'client'; S.cur = null; S.draft = null; render(); }
    window.scrollTo(0, 0);
  } catch (e) { try { console.error(e); } catch (_) { } }
  done(); return Promise.resolve();
}
(function () {
  var m0 = main; main = function () { var r = m0.apply(this, arguments); rtSync(); return r; };
  var r0 = render; render = function () {
    if (!RT187.on && window.__appStarted) {     // أول عرض بعد فتح القفل: افتح الرابط المطلوب إن وُجد
      RT187.on = true; var h = location.hash;
      if (/^#\/./.test(h)) { RT187.want = h; RT187.wantT = Date.now(); RT187.tries = 0; return void rtGo(h); }
    }
    var r = r0.apply(this, arguments); rtWant(); return r;
  };
  // 2.98 (بلاغ المالك: التحديث يرجع للبداية): على الموقع تُحمَّل بيانات العملاء بعد أول عرض، فيفشل فتح الرابط ويظهر «اليوم».
  // الرابط المطلوب يبقى معلّقًا ويُعاد فتحه بعد وصول البيانات، حتى أول نقرة أو كتابة من المستخدم أو 8 ثوانٍ.
  function rtReady(h) { var a = rtParse(h); return a[0] !== 'c' || (!!a[1] && S.clients.some(function (x) { return x.code === a[1]; })); }
  function rtWant() {
    var w = RT187.want; if (!w || RT187.busy) return;
    if (Date.now() - RT187.wantT > 8000 || RT187.tries >= 4) { RT187.want = null; return; }
    if (rtOf() === w || !rtReady(w)) return;
    RT187.tries++; setTimeout(function () { if (RT187.want === w && rtOf() !== w) rtGo(w); }, 0);
  }
  ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { RT187.want = null; }, true); });
  window.addEventListener('popstate', function () { RT187.want = null; if (/^#nc(\/|$)/.test(location.hash)) return; if (RT187.on && location.hash !== RT187.last) rtGo(location.hash); });      // 2.99.1: روابط نيوترشن كوفي (#nc…) يتولاها كوفي نفسه؛ الرجوع داخله لا يغلقه
  window.RT187 = { of: rtOf, go: rtGo, parse: rtParse };
})();
