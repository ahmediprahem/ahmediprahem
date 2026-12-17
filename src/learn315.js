// 3.15 «🎓 شروحات زنها»: مكان ثابت للفيديوهات التعليمية للأخصائي (الشريط الجانبي + «المزيد» + كارت في «اليوم»).
// الفيديو بيتحمّل من youtube-nocookie بس لما الأخصائي يدوس «تشغيل» (قبلها بوستر محلي ومفيش أي طلب خارجي). مش ظاهر في تطبيق العميل «زنها».
var ZL_VIDS = [
  { id: 'jYV4R5DulAY', t: 'إزاي تعمل خطة بنظام الحصص', d: 'شرح خطوة بخطوة لعمل الخطة الغذائية بنظام الحصص والبدائل على زنها برو.', tag: 'نظام الحصص', first: true }
];
function zlEsc(s) { return esc(s == null ? '' : s); }
function zlSeen() { try { return localStorage.getItem('zl_seen') === '1'; } catch (e) { return false; } }
function zlSetSeen() { try { localStorage.setItem('zl_seen', '1'); } catch (e) { } }
// بوستر محلي بهوية زنها (مفيش أي طلب ليوتيوب قبل ما الأخصائي يدوس «تشغيل»)
function zlThumb(v) { return '<span class="zlposter" aria-hidden="true"><span class="zlpt">' + zlEsc(v.tag) + '</span><b>' + zlEsc(v.t) + '</b><span class="zlpz">زنها برو</span></span>'; }
function zlPlayer(v) { return '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + zlEsc(v.t) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'; }
function zlCard(v) {
  var on = S.zlPlay === v.id;
  return '<article class="zlcard' + (on ? ' on' : '') + '"><div class="zlmedia">' + (on ? zlPlayer(v) : '<button class="zlplay" data-a="zlPlay" data-v="' + v.id + '" aria-label="تشغيل: ' + zlEsc(v.t) + '">' + zlThumb(v) + '<span class="zlbtn" aria-hidden="true">▶</span></button>') + '</div>'
    + '<div class="zlbody"><small class="zltag">' + zlEsc(v.tag) + '</small><h3>' + zlEsc(v.t) + '</h3><p>' + zlEsc(v.d) + '</p></div></article>';
}
function zlPage() {
  return '<div class="zlpage"><div class="zltop"><h2><span class="zllogo" aria-hidden="true">🎓</span> شروحات زنها</h2><p class="small">فيديوهات قصيرة تشرح لك إزاي تستخدم زنها برو خطوة بخطوة. ارجع لها في أي وقت من هنا.</p></div>'
    + '<div class="zlgrid">' + ZL_VIDS.map(zlCard).join('') + '</div></div>';
}
function zlHomeCard() {
  var v = ZL_VIDS[0]; if (!v || zlSeen()) return '';
  return '<section class="zhcard zlhome" aria-label="شروحات زنها"><div class="zhh"><h3>🎓 شروحات زنها</h3><button class="link" data-a="zlHide" aria-label="إخفاء الكارت">إخفاء</button></div>'
    + '<button class="zlhb" data-a="zlOpen" data-v="' + v.id + '"><span class="zlht">' + zlThumb(v) + '<span class="zlbtn" aria-hidden="true">▶</span></span><span class="zlhx"><b>' + zlEsc(v.t) + '</b><small>شوف الشرح قبل أول خطة</small></span></button></section>';
}
A.zlOpen = function (v) { S.view = 'learn'; S.cur = null; S.zlPlay = v || ''; if (v) zlSetSeen(); render(); window.scrollTo(0, 0); };
A.zlPlay = function (v) { S.zlPlay = v; zlSetSeen(); var c = document.querySelector('main .zlpage'); if (c) c.outerHTML = zlPage(); else render(); };
A.zlHide = function () { zlSetSeen(); var c = document.querySelector('main .zlhome'); if (c) c.remove(); };
main0 = (function (f) { return function () {
  if (S.view === 'learn') { $('main').innerHTML = zlPage(); try { navPush(); } catch (e) { } return; }
  return f.apply(this, arguments);
}; })(main0);
glassSide = (function (f) { return function () {
  var r = f.apply(this, arguments), z = document.querySelector('.rail [data-a="zcOpen"]') || document.querySelector('.rail [data-a="zforms"]');
  if (z && !document.querySelector('.rail [data-a="zlOpen"]')) z.insertAdjacentHTML('afterend', railBtn('zlOpen', 'film', 'شروحات زنها', S.view === 'learn'));
  return r;
}; })(glassSide);
morePage = (function (f) { return function () { return f.apply(this, arguments).replace('<div class="mrows">', '<div class="mrows">' + navRow('zlOpen', '', 'film', '🎓 شروحات زنها', 'فيديوهات تشرح إزاي تستخدم زنها برو، أولها: إزاي تعمل خطة بنظام الحصص')); }; })(morePage);
// كارت «اليوم»: تحت الترحيب على طول (ظاهر في الحالتين: من غير عملاء ومع عملاء)
homeGlass = (function (f) { return function () { var c = zlHomeCard(), h = f.apply(this, arguments); return c ? h.replace(/(<div class="tdh zhw">[\s\S]*?<\/p><\/div>(?:<span class="zhzz"[\s\S]*?<\/span>)?<\/div>)/, function (m) { return m + c; }) : h; }; })(homeGlass);
if (window.DPApp) window.DPApp.ZL = { vids: ZL_VIDS };
