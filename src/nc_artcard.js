// 3.00 لوحة «مقالات زنها» في صفحة «اليوم»: تتقلب بهدوء كل 8 ثوانٍ، تقف مع المرور/اللمس/التركيز، بلا حركة مع «تقليل الحركة».
// الترتيب: مقالات حالات عملاء الأخصائي أولاً (سكر، كلى، ضغط، كبد، رياضيون)، ثم الترتيب الافتراضي، والمقروء في الآخر. الإخفاء: zn_art_off، والإرجاع من المكتبة.
var NCART = { i: 0, hold: 0, list: null, t: 0 };
function ncArtOff() { try { return localStorage.getItem('zn_art_off') === '1'; } catch (e) { return false; } }
function ncArtSeen() { try { return JSON.parse(localStorage.getItem('zn_art_seen') || '[]'); } catch (e) { return []; } }
function ncArtOrder() {
  var arts = typeof NCArticles !== 'undefined' ? NCArticles : [], cs = (typeof S !== 'undefined' && S.clients) || [], seen = ncArtSeen(), w = {};
  var map = [[/سكري|الإنسولين/, ['za08', 'za11', 'zc26', 'zc28', 'zc27']], [/الكلى/, ['za07', 'zc13', 'za01']], [/الضغط/, ['za01']], [/الكبد/, ['zc12']]];
  cs.forEach(function (c) {
    (c.conditions || []).forEach(function (k) { map.forEach(function (m) { if (m[0].test(k)) m[1].forEach(function (id) { w[id] = (w[id] || 0) + 1; }); }); });
    if (c.kind === 'athlete') w.za02 = (w.za02 || 0) + 1;
  });
  return arts.map(function (a, n) { return { a: a, n: n, w: w[a.id] || 0, s: seen.indexOf(a.id) >= 0 ? 1 : 0 }; })
    .sort(function (x, y) { return x.s - y.s || y.w - x.w || x.n - y.n; }).map(function (x) { x.a.fit = x.w; return x.a; });
}
function ncArtArea(a) { return '«' + a.series + '» · ' + ('التغذية العلاجية|التغذية الرياضية|إدارة الوزن|الأطفال|الحمل والرضاعة|الجهاز الهضمي|الكلى|السكري|العناية الحرجة|السلوك الغذائي|الكيمياء الحيوية|المكملات|التحاليل|إدارة العيادات'.split('|')[+a.subject.slice(1)] || ''); }
function ncArtSlide(a, on) {
  return '<div class="zart-s' + (on ? ' on' : '') + '" data-id="' + a.id + '"' + (on ? '' : ' aria-hidden="true"') + '><div class="zart-t"><span class="zart-k">' + ncEsc(ncArtArea(a)) + '</span><h3 class="zart-h">' + ncEsc(a.title) + '</h3>'
    + '<span class="zart-m">' + ncEsc(a.read) + ' قراءة' + (a.fit ? ' · يناسب حالات عملائك' : '') + '</span><button type="button" class="zart-b" data-a="ncArt" data-v="' + a.id + '"' + (on ? '' : ' tabindex="-1"') + '>اقرأ ←</button></div>'
    + '<div class="zart-i"><img src="art/' + a.img + '_s.webp" alt="" width="800" height="450"' + (on ? '' : ' loading="lazy"') + ' decoding="async" onerror="this.remove()"></div></div>';
}
function ncArtCard() {
  if (ncArtOff() || typeof NCArticles === 'undefined' || !NCArticles.length) return '';
  var l = NCART.list = ncArtOrder().slice(0, 6); if (NCART.i >= l.length) NCART.i = 0;
  return '<section class="zart" aria-roledescription="carousel" aria-label="مقالات زنها">' + l.map(function (a, k) { return ncArtSlide(a, k === NCART.i); }).join('')
    + '<div class="zart-d" role="group" aria-label="اختر المقال">' + l.map(function (a, k) { return '<button type="button" data-a="ncArtGo" data-v="' + k + '" aria-label="المقال ' + (k + 1) + '"' + (k === NCART.i ? ' aria-current="true"' : '') + '></button>'; }).join('') + '</div>'
    + '<button type="button" class="zart-x" data-a="ncArtHide" aria-label="إخفاء لوحة المقالات" title="إخفاء اللوحة">×</button></section>';
}
function ncArtShow(k) {
  var box = document.querySelector('.zart'); if (!box || !NCART.list) return;
  var n = NCART.list.length; NCART.i = (k + n) % n;
  Array.prototype.forEach.call(box.querySelectorAll('.zart-s'), function (s, j) {
    var on = j === NCART.i; s.classList.toggle('on', on); if (on) { s.removeAttribute('aria-hidden'); var im = s.querySelector('img'); if (im) im.loading = 'eager'; } else s.setAttribute('aria-hidden', 'true');
    var b = s.querySelector('.zart-b'); if (b) { if (on) b.removeAttribute('tabindex'); else b.setAttribute('tabindex', '-1'); }
  });
  Array.prototype.forEach.call(box.querySelectorAll('.zart-d button'), function (b, j) { if (j === NCART.i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
(function () {
  var still = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  setInterval(function () {
    var box = document.querySelector('.zart'); if (!box || document.hidden || still() || NCART.hold || box.matches(':hover') || box.contains(document.activeElement)) return;
    if (Date.now() - NCART.t < 7500) return; NCART.t = Date.now(); ncArtShow(NCART.i + 1);
  }, 1000);
  var x0 = null;
  document.addEventListener('touchstart', function (e) { if (e.target.closest && e.target.closest('.zart')) { NCART.hold = 1; x0 = e.touches[0].clientX; } }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; NCART.t = Date.now(); setTimeout(function () { NCART.hold = 0; }, 4000);
    if (Math.abs(dx) > 40) ncArtShow(NCART.i + (dx > 0 ? 1 : -1));      // RTL: السحب لليمين = التالي
  }, { passive: true });
  if (typeof A !== 'undefined') {
    A.ncArt = function (v) { try { var r = ncArtSeen(); if (r.indexOf(v) < 0) { r.push(v); localStorage.setItem('zn_art_seen', JSON.stringify(r)); } } catch (e) { } ncGo('#nc/library/' + v); };
    A.ncArtGo = function (v) { NCART.t = Date.now(); ncArtShow(+v); };
    A.ncArtHide = function () { try { localStorage.setItem('zn_art_off', '1'); } catch (e) { } var b = document.querySelector('.zart'); if (b) b.remove(); if (typeof toast === 'function') toast('اتخفت اللوحة. ترجّعها من «مكتبة زنها العلمية».'); };
  }
})();
