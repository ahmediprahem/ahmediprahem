// ================= 3.18 (قرار المالك 2026-12-18): نظامان فقط لعمل الخطة — «مسار واستوديو الحصص» و«استوديو الجرامات».
// اتشالت من الواجهة: «كيف تبدأ؟» بخياراتها (من نظام في المكتبة/من خطة جاهزة/انسخ السابقة)، و«نافذة الأخصائي» (الثلاثين نظاماً)،
// و«الخطط الجاهزة» من القائمة والمكتبة والبحث، وأزرار «اختر من البنك»، وروابط «أو استخدم الخطوات السابقة» في النظامين.
// الكود القديم يفضل موجود: خطة عميل اتعملت بطريقة قديمة تفضل تتفتح وتتعدّل وتتبعت زي ما هي، و«خطة جديدة» ليه تفتح الاستوديو الجديد.
// localStorage zp_two318 = '0' يرجّع الواجهة السابقة (للاختبارات القديمة فقط، ومفيش زرار له في الواجهة).
function two318() { try { return localStorage.getItem('zp_two318') !== '0'; } catch (e) { return true; } }
(function () {
  if (typeof document !== 'undefined' && !document.getElementById('two318css')) {
    var st = document.createElement('style'); st.id = 'two318css';
    st.textContent = 'html.two318 aside [data-a="ready"],html.two318 [data-a="f297Old"],html.two318 [data-a="g303Old"],html.two318 [data-a="genBank"],html.two318 [data-a="rdFor"],html.two318 [data-a="st170go"][data-v="lib"],html.two318 [data-a="st170go"][data-v="ready"]{display:none!important}';
    document.head.appendChild(st);
  }
  function flag() { var on = two318(); document.documentElement.classList.toggle('two318', on); return on; }
  flag();
  // صفحات «الخطط الجاهزة» و«مكتبة الأنظمة» ← «بنك الوجبات»، وتبويب «نافذة الأخصائي» ← «توليد الخطة»
  function route() { hq(); if (!flag()) return; if (S.view === 'ready' || S.view === 'lib') S.view = 'bank'; if (S.libTab === 'ready' || S.libTab === 'lib') S.libTab = 'bank'; if (S.tab === 'pw') S.tab = 'gen'; }
  function prune() {
    if (!two318()) return;
    [].slice.call(document.querySelectorAll('aside [data-a="ready"],aside [data-v="ready"],aside [data-v="lib"],.secnav [data-v="ready"],.secnav [data-v="lib"],#tabbar [data-v="ready"]')).forEach(function (b) { b.remove(); });
  }
  main = (function (f) { return function () { route(); var r = f.apply(this, arguments); prune(); return r; }; })(main);
  render = (function (f) { return function () { route(); var r = f.apply(this, arguments); prune(); return r; }; })(render);
  var HQ0 = typeof HQ_PAGES !== 'undefined' ? HQ_PAGES.slice() : null;      // البحث الشامل: من غير «الخطط الجاهزة»
  function hq() { if (!HQ0) return; var keep = HQ0.filter(function (x) { return !two318() || (x[2] !== 'ready' && x[2] !== 'lib'); }); HQ_PAGES.length = 0; keep.forEach(function (x) { HQ_PAGES.push(x); }); }
  hq();
  var nav0 = A.nav, tab0 = A.tab, np0 = A.newPlan, bank0 = A.genBank, old297 = A.f297Old, old303 = A.g303Old;
  if (nav0) A.nav = function (v) { if (two318() && (v === 'ready' || v === 'lib')) v = 'bank'; return nav0.call(this, v); };
  if (tab0) A.tab = function (v) { if (two318() && v === 'pw') v = 'gen'; return tab0.call(this, v); };
  if (old297) A.f297Old = function () { if (!two318()) return old297.apply(this, arguments); };
  if (old303) A.g303Old = function () { if (!two318()) return old303.apply(this, arguments); };
  // «خطة جديدة» = استوديو نظام العميل مباشرة (عميل الحصص ← مسار الحصص، عميل الجرامات ← استوديو الجرامات)
  A.newPlan = function () {
    if (!two318()) return np0.apply(this, arguments);
    var c = cur(); if (!c) return; var d = document.querySelector('.st170'); if (d) d.remove();
    if (!c.name) { toast('اكتب اسم العميل أولاً'); return; }
    if (!genBodyOk(c)) { genOf(c).miss = 1; S.tab = 'gen'; save(); render(); toast('أكمل الاسم والجنس والعمر والوزن والطول أولًا'); return; }
    if (c.kind === 'athlete') {
      S.tab = 'gen'; render();
      setTimeout(function () { if (cur() === c && !document.getElementById('g3shell') && A.gsPaper3) A.gsPaper3(); }, 0);
      return;
    }
    if (A.f297New) A.f297New();
    if (A.exFlowOpen) A.exFlowOpen('new');
  };
  if (bank0) A.genBank = function () { if (!two318()) return bank0.apply(this, arguments); return A.newPlan(); };
  var ready0 = A.ready; if (ready0) A.ready = function () { if (!two318()) return ready0.apply(this, arguments); return A.nav("bank"); };
})();
