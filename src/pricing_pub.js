// ================= 3.10 «الاشتراكات» جنب تسجيل الدخول: صفحة باقات عامة من غير ما تسجّل
// بتقرا /api/billing/public (بيرجع الباقات بس لو المالك شغّل «اظهر الأسعار»)، ومفيش شراء من هنا: الشراء بعد الدخول من «اشتراكي»
(function () {
  var P = { C: null, m: 12, busy: 0, err: '' };
  function esc(s) { return window.ZPC ? ZPC.esc(s) : String(s); }
  function load(cur) {
    P.busy = 1; P.err = ''; draw();
    return fetch('/api/billing/public' + (cur ? '?cur=' + encodeURIComponent(cur) : ''), { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); })
      .then(function (j) { P.busy = 0; if (!j || !j.ok) { P.err = 'تعذّر تحميل الباقات. جرّب تاني.'; return draw(); } P.C = j; var ds = j.durations || [12]; if (ds.indexOf(P.m) < 0) P.m = ds.indexOf(12) >= 0 ? 12 : ds[0]; draw(); })
      .catch(function () { P.busy = 0; P.err = 'مفيش اتصال بالإنترنت. جرّب تاني.'; draw(); });
  }
  function body() {
    var C = P.C;
    if (P.busy && !C) return '<p class="zpp-msg" role="status">بنحمّل الباقات…</p>';
    if (P.err) return '<p class="zpp-msg" role="alert">' + esc(P.err) + '</p><div class="zpp-c"><button type="button" class="sec zpp-b2" data-zp="retry">حاول تاني</button></div>';
    if (!C || C.hidden || !(C.plans || []).length) return '<p class="zpp-msg">الأسعار هتتعلن قريباً.</p>' + ZPC.contact() + (C && C.contactWa ? '<div class="zpp-c"><a class="sec zpp-b2" href="https://wa.me/' + esc(String(C.contactWa).replace(/\D/g, '')) + '" target="_blank" rel="noopener">كلّمنا على واتساب</a></div>' : '');
    var cards = C.plans.map(function (p) {
      var ask = p.buy === false, act = ask && C.contactWa ? '<a class="sec zpc-bt ghost" href="https://wa.me/' + esc(String(C.contactWa).replace(/\D/g, '')) + '" target="_blank" rel="noopener" aria-label="كلّمنا عن باقة ' + esc(p.name) + '">كلّمنا</a>'
        : ask ? '' : '<button type="button" class="sec zpc-bt" data-zp="go" aria-label="ابدأ بباقة ' + esc(p.name) + ': سجّل الدخول الأول">ابدأ · سجّل الدخول</button>';
      return ZPC.card(p, C, P.m, act);
    }).join('');
    return '<div class="zpc-bar">' + ZPC.durBar(C, P.m, 'data-zp="dur"') + ZPC.curBar(C, 'data-zp="cur"') + '</div><div class="zpc-g">' + cards + '</div>' + ZPC.trust(C)
      + ZPC.contact() + ((C.methods || []).length ? '<p class="zpp-pm">الدفع المتاح في بلدك: ' + C.methods.map(function (x) { return '<b>' + esc(x.label) + '</b>'; }).join(' · ') + '</p>' : '');
  }
  function draw() {
    var o = document.getElementById('zpp'); if (!o) return;
    o.querySelector('.zpp-bd').innerHTML = body();
  }
  function open() {
    var g = document.getElementById('gate'); if (!g || !window.ZPC) return; var o = document.getElementById('zpp');
    if (!o) {
      o = document.createElement('div'); o.id = 'zpp'; o.className = 'zpw'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'zpph'); o.setAttribute('tabindex', '-1');
      o.innerHTML = '<div class="zpp-in"><div class="zpp-top"><button type="button" class="sec zpp-x" data-zp="close" aria-label="رجوع لتسجيل الدخول"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg><span>تسجيل الدخول</span></button></div>'
        + '<div class="zpp-hd"><div class="zpp-tx"><span class="zpp-k">باقات «زنها Pro»</span><h2 id="zpph">اختار الباقة اللي تناسب عيادتك</h2><p>كل الباقات فيها «زنها Pro» للأخصائي وتطبيق «زنها» لعملائك.</p></div></div><div class="zpp-bd"></div></div>';
      g.appendChild(o);
      o.addEventListener('click', function (e) {
        var b = e.target.closest('[data-zp]'); if (!b) return; var k = b.getAttribute('data-zp');
        if (k === 'go') window.__afterLogin = '#/settings/mysub';      // بعد الدخول يفتح «اشتراكي» على طول
        if (k === 'close' || k === 'go') return close(k === 'go');
        if (k === 'dur') { P.m = +b.getAttribute('data-v'); draw(); }
        if (k === 'cur') load(b.getAttribute('data-v'));
        if (k === 'retry') load(P.C && P.C.cur);
      });
    }
    o.hidden = false; document.documentElement.classList.add('zpp-on'); o.scrollTop = 0;
    if (!P.C) load(); else draw();
    try { if (location.hash !== '#/pricing') history.pushState(null, '', '#/pricing'); } catch (e) { }
    setTimeout(function () { try { o.focus({ preventScroll: true }); } catch (e) { o.focus(); } }, 30);
  }
  function close(toLogin) {
    var o = document.getElementById('zpp'); if (!o || o.hidden) return; o.hidden = true; document.documentElement.classList.remove('zpp-on');
    if (location.hash === '#/pricing') try { history.back(); } catch (e) { }
    setTimeout(function () { var f = document.querySelector(toLogin ? '#gcard input' : '#zppl'); if (f) f.focus(); }, 60);
  }
  document.addEventListener('keydown', function (e) { var o = document.getElementById('zpp'); if (e.key === 'Escape' && o && !o.hidden) close(); });
  window.addEventListener('popstate', function () { var o = document.getElementById('zpp'); if (o && !o.hidden && location.hash !== '#/pricing') { o.hidden = true; document.documentElement.classList.remove('zpp-on'); } });
  // الرابط نفسه: فوق بطاقة الدخول في كل خطوات الدخول
  function link(g) {
    if (!g || g.querySelector('#zppl')) return; var host = g.querySelector('.g161m') || g;
    host.insertAdjacentHTML('afterbegin', '<nav class="zpp-nav" aria-label="روابط"><a href="#/pricing" id="zppl" class="zpp-l"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>الاشتراكات</a></nav>');
    g.querySelector('#zppl').addEventListener('click', function (e) { e.preventDefault(); open(); });
  }
  var css = ''
    + '#gate .zpp-nav{position:absolute;top:max(14px,env(safe-area-inset-top));inset-inline-end:18px;z-index:5;display:flex;gap:8px}'
    + '#gate .g161m{position:relative}'
    + '#gate a.zpp-l{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:0 18px;border-radius:999px;background:#fff;color:#16324A;font-weight:700;font-size:14.5px;text-decoration:none;box-shadow:0 4px 16px rgba(22,50,74,.12);border:1px solid rgba(22,50,74,.1)}'
    + '#gate a.zpp-l:hover{background:#F0FBF7}#gate a.zpp-l:focus-visible{outline:2px solid #12A88E;outline-offset:2px}'
    + '#gate a.zpp-l svg{width:18px;height:18px;fill:none;stroke:#12A88E;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '#zpp{position:fixed;inset:0;z-index:50;overflow-y:auto;background:radial-gradient(900px 500px at 100% -10%,rgba(79,227,164,.22),transparent 60%),radial-gradient(700px 400px at 0 110%,rgba(18,168,142,.12),transparent 60%),#F5FAF9;direction:rtl;-webkit-overflow-scrolling:touch}'
    + '#zpp[hidden]{display:none}html.zpp-on,html.zpp-on body{overflow:hidden}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-in{max-width:1120px;margin:0 auto;padding:max(16px,env(safe-area-inset-top)) 20px calc(40px + env(safe-area-inset-bottom))}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-top{display:flex;justify-content:flex-start}'
    + 'html:not(#zpq):not(#zpr) #zpp button.zpp-x{all:unset;box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;gap:6px!important;min-height:42px!important;padding:0 14px!important;border-radius:999px!important;color:#16324A!important;font:inherit!important;font-weight:600!important;font-size:14px!important;cursor:pointer!important}#zpp button.zpp-x:hover{background:rgba(22,50,74,.06)}#zpp button.zpp-x:focus{outline:none!important;box-shadow:none!important}#zpp button.zpp-x:focus-visible{outline:2px solid #12A88E!important;outline-offset:2px}#zpp:focus{outline:none}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-x svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-hd{text-align:center;margin:10px auto 18px;max-width:640px}#zpp .zpp-k{display:inline-block;font-size:13px;font-weight:700;color:#0E7F72;background:rgba(79,227,164,.22);padding:5px 14px;border-radius:999px}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-hd h2{margin:14px 0 8px;font-size:clamp(26px,4.4vw,38px);line-height:1.3;color:#16324A;font-weight:800}#zpp .zpp-hd p{margin:0;color:#6B7C8B;font-size:15.5px;line-height:1.7}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-msg{text-align:center;color:#6B7C8B;font-size:16px;margin:40px 0 14px}#zpp .zpp-c{display:flex;justify-content:center}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-b2{all:unset;box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;min-height:46px!important;padding:0 22px!important;border-radius:14px!important;background:#0E7F72!important;color:#fff!important;font:inherit!important;font-weight:700!important;cursor:pointer!important;text-decoration:none!important}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-pm{text-align:center;color:#6B7C8B;font-size:13px;margin:10px 0 0}#zpp .zpp-pm b{color:#16324A;font-weight:600}'
    + '@media (max-width:600px){#gate .zpp-nav{inset-inline-end:12px;top:max(10px,env(safe-area-inset-top))}#gate a.zpp-l{min-height:38px;padding:0 14px;font-size:13.5px}#zpp .zpp-in{padding-inline:14px}}';
  // 3.10 صورة الهيدر (من المالك): على الكمبيوتر كارت بالصورة والكلام في المساحة الفاضية يمين، وعلى الموبايل الصورة فوق والكلام تحتها
  css += 'html:not(#zpq):not(#zpr) #zpp .zpp-hd{position:relative;max-width:none;margin:8px 0 22px;border-radius:28px;overflow:hidden;background:#F1F8F8;border:1px solid rgba(22,50,74,.08);box-shadow:0 18px 50px rgba(22,50,74,.08)}'
    + 'html:not(#zpq):not(#zpr) #zpp .zpp-hd .zpp-tx{position:relative;z-index:1}'
    + '@media (min-width:900px){html:not(#zpq):not(#zpr) #zpp .zpp-hd{min-height:380px;display:flex;align-items:center;background:#F1F8F8 url(/pricing/hero.webp) left center/auto 100% no-repeat;background-blend-mode:multiply}html:not(#zpq):not(#zpr) #zpp .zpp-hd .zpp-tx{width:44%;padding:40px 48px;text-align:start}html:not(#zpq):not(#zpr) #zpp .zpp-hd h2{font-size:clamp(30px,3.2vw,42px)}}'
    + '@media (max-width:899px){html:not(#zpq):not(#zpr) #zpp .zpp-hd{text-align:center;padding:0 0 22px}html:not(#zpq):not(#zpr) #zpp .zpp-hd:before{content:"";display:block;height:clamp(170px,46vw,260px);background:url(/pricing/hero_m.webp) center/contain no-repeat;mix-blend-mode:multiply;margin:12px 12px 4px}html:not(#zpq):not(#zpr) #zpp .zpp-hd .zpp-tx{padding:0 18px}}';
  var st = document.createElement('style'); st.id = 'zppcss'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var g0 = window.G161; window.G161 = function (g, cfg) { var r = g0 ? g0.apply(this, arguments) : undefined; link(g); var dp = window.__afterLogin === '#/pricing' || location.hash === '#/pricing'; if (window.__afterLogin === '#/pricing') window.__afterLogin = '#/settings/mysub'; if (dp && !P.deep) { P.deep = 1; setTimeout(open, 0); } return r; };
  window.ZPP = { open: open, close: close, st: function () { return P; } };
})();
