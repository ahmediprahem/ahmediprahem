// ================= 2.63 Nutrition Coffee — صفحة الضيوف (/nc/#<غرفة>.<رابط الضيوف>) (ES5)
// لغير المشتركين في «زنها Pro»: تعريف بنيوترشن كوفي، وبطاقة الغرفة اللي الأخصائي دعاك ليها، واسمك بس، وبعدين نفس الغرفة بالظبط.
// الخادم بيدّي الضيف كوكي لغرفة واحدة (١٢ ساعة)؛ مايشوفش دليل الغرف ولا يعمل غرف ولا يستخدم المساعد.
function ncGuestBoot() {
  var m = /^#([a-z0-9]{10})\.(g[a-z0-9]{15})$/.exec(location.hash);
  NCX.guest = m ? { r: m[1], g: m[2], room: null, me: null } : { bad: 1 };
  var d = document.getElementById('nc') || document.createElement('div'); d.id = 'nc'; d.setAttribute('role', 'application'); d.setAttribute('aria-label', 'نيوترشن كوفي'); if (!d.parentNode) document.body.appendChild(d);
  NCX.root = d; ncBind(d);
  NCA.gJoin = ncGuestJoin; NCA.gBack = function () { ncGuestHome(); }; NCA.gRetry = function () { ncGuestHome(); };
  ncGuestHome();
}
function ncGuestFrame(card) {
  var G = NCX.guest || {};
  return '<div class="ngst"><header class="ngtop"><img src="' + NC_CUP + '" alt="" width="40" height="40"><div><b>نيوترشن كوفي</b><small>Nutrition Coffee · من «زنها Pro»</small></div></header>'
    + '<main class="nggrid"><section class="ngintro" aria-labelledby="ngabout"><img class="nglogo" src="' + ncAsset('nc-logo.webp') + '" alt="شعار نيوترشن كوفي — Nutrition Coffee" width="640" height="577">'
    + '<h2 id="ngabout">صالون علمي على فنجان قهوة</h2><p>' + NC_ABOUT + '</p>'
    + '<ul class="ngfeat"><li>' + nci('book') + '<span><b>كتاب واحد للكل</b>الصفحة اللي بيعرضها المقدّم بتظهر عندك، وتقدر تظلل وتعلّق.</span></li>'
    + '<li>' + nci('board') + '<span><b>سبورة مشتركة</b>رسم ومخططات وأوراق لاصقة بتتحدث لحظياً.</span></li>'
    + '<li>' + nci('mic') + '<span><b>نقاش بالصوت</b>المايك مقفول لحد ما تفتحه، وترفع إيدك لو عايز تتكلم.</span></li></ul></section>'
    + '<section class="ngcard" aria-live="polite">' + card + '</section></main>'
    + '<footer class="ngfoot">نيوترشن كوفي جزء من «زنها Pro» — منصة أخصائيي التغذية. <a href="' + (G.r ? '/#nc/r/' + G.r + '?k=' + G.g : '/') + '" rel="noopener">انت أخصائي؟ ادخل بحسابك</a></footer></div><div class="ntoasts" aria-live="polite"></div>';
}
function ncGuestState(icon, title, msg, act) { return '<div class="ngstate">' + nci(icon, 'big') + '<h1>' + ncEsc(title) + '</h1><p>' + ncEsc(msg) + '</p>' + (act || '') + '</div>'; }
function ncGuestHome() {
  var G = NCX.guest; NCX.view = 'guest'; NCX.root.className = 'nguest'; document.title = 'نيوترشن كوفي — دعوة لغرفة';
  if (G.bad) { NCX.root.innerHTML = ncGuestFrame(ncGuestState('link', 'الرابط ناقص', 'افتح رابط الدعوة زي ما الأخصائي بعته بالظبط، أو اطلب منه رابط جديد.')); return; }
  if (!G.chk) { G.chk = 1; fetch('/api/nc/me', { credentials: 'include' }).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }).then(function (j) { if (j && j.ok && !j.guest) location.replace('/#nc/r/' + G.r + '?k=' + G.g); }); }      // مسجّل في زنها Pro؟ يدخل بحسابه على طول
  NCX.root.innerHTML = ncGuestFrame('<div class="ngsk"><div class="nsk" style="width:40%;height:14px"></div><div class="nsk" style="width:85%;height:28px;margin-top:14px"></div><div class="nsk" style="width:65%;height:14px;margin-top:10px"></div><div class="nsk" style="width:100%;height:48px;margin-top:26px"></div></div>');
  fetch('/api/ncg/info?r=' + G.r + '&g=' + G.g, { credentials: 'include' }).then(function (r) { return r.json().catch(function () { return { ok: false, error: 'رد غير متوقع من الخادم' }; }); }, function () { return { ok: false, code: 'net', error: 'مفيش اتصال بالإنترنت' }; }).then(function (j) {
    var c = NCX.root.querySelector('.ngcard'); if (!c) return;
    if (!j.ok) { c.innerHTML = j.code === 'ended' ? ncGuestState('cup', 'الجلسة دي خلصت', 'شكراً لاهتمامك. لو في جلسة جاية، الأخصائي هيبعتلك رابطها.') : j.code === 'net' ? ncGuestState('globe', 'مش قادرين نوصل', j.error, '<button type="button" class="nb pri" data-nc="gRetry">جرّب تاني</button>') : ncGuestState('lock', 'الرابط مش شغال', j.error || 'اطلب رابط جديد من الأخصائي.'); return; }
    G.room = j.room; G.me = j.me; c.innerHTML = ncGuestCard(j.room, j.me);
    var inp = c.querySelector('#ngname'); if (inp) { inp.value = (j.me && j.me.name ? j.me.name.replace(/\s*\(ضيف\)$/, '') : ncLS('gname')) || ''; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ncGuestJoin(); } }); }
  });
}
function ncGuestCard(R, me) {
  var now = Date.now(), live = R.n > 0, when = R.starts ? ncWhen(R.starts) : '', t = NC_TYPES[R.type] || NC_TYPES.open, cm = NC_COMM[R.comm] || NC_COMM.general;
  var st = live ? '<span class="nlive"><i></i>مباشر الآن • ' + ncAr(R.n) + ' جوه</span>' : R.starts > now ? '<span class="ngchip">' + nci('cal') + ' ' + ncEsc(when) + '</span>' : '<span class="ngchip">' + nci('cup') + ' الغرفة مفتوحة</span>';
  return '<p class="ngkick">' + ncEsc(R.host || 'أخصائي') + ' بيدعوك لـ</p>' + st + '<h1>' + ncEsc(R.title) + '</h1>' + (R.topic ? '<p class="ngtopic">' + ncEsc(R.topic) + '</p>' : '')
    + '<div class="ngmeta"><span style="--c:' + cm[1] + '"><i></i>' + ncEsc(cm[0]) + '</span><span>' + nci(R.type === 'book' ? 'book' : R.type === 'case' ? 'board' : 'chat') + ncEsc(t[0]) + '</span>' + (R.hasBook && R.book ? '<span>' + nci('book') + ncEsc(R.book) + '</span>' : '') + '<span>' + nci('users') + ncEsc(NC_AUD[R.aud] || NC_AUD.all) + '</span></div>'
    + '<label class="nglab" for="ngname">اسمك زي ما هيظهر للحاضرين</label><input id="ngname" class="nin" maxlength="36" autocomplete="name" placeholder="مثلاً: سارة أحمد" aria-describedby="ngnote">'
    + '<button type="button" class="nb pri ngjoin" data-nc="gJoin">' + nci('door') + (live ? ' ادخل الغرفة' : ' ادخل واستنى البداية') + '</button>'
    + '<p class="ngnote" id="ngnote">' + nci('lock') + '<span>من غير حساب ولا كلمة سر. اسمك بس هو اللي بيظهر، والدخول صالح ١٢ ساعة للغرفة دي بس. المايك مقفول لحد ما تفتحه انت.</span></p>';
}
function ncGuestJoin() {
  var G = NCX.guest, inp = NCX.root.querySelector('#ngname'), b = NCX.root.querySelector('.ngjoin'), nm = inp ? inp.value.replace(/\s+/g, ' ').trim() : '';
  if (nm.length < 2) { if (inp) { inp.focus(); inp.setAttribute('aria-invalid', 'true'); } return ncToast('اكتب اسمك (حرفين على الأقل)', 'err'); }
  b.disabled = true; b.innerHTML = '<span class="nthink"><i><b></b><b></b><b></b></i></span> بندخلك…';
  fetch('/api/ncg/join', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ r: G.r, g: G.g, name: nm }) }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); }, function () { return { ok: false, error: 'مفيش اتصال بالإنترنت' }; }).then(function (j) {
    if (!j.ok) { b.disabled = false; b.innerHTML = nci('door') + ' ادخل الغرفة'; return ncToast(j.error || 'ماقدرناش ندخلك', 'err'); }
    ncLS('gname', nm); document.title = (G.room ? G.room.title + ' — ' : '') + 'نيوترشن كوفي'; ncRoomOpen(G.r, '');
  });
}
function ncGuestBye(why) {                                              // الخروج: رجوع لصفحة الدعوة (مافيش صالون للضيف)
  var G = NCX.guest, R = G.room || (NR && NR.room) || {}; if (typeof ncRoomLeave === 'function') ncRoomLeave(1);
  NCX.root.className = 'nguest'; NCX.root.innerHTML = ncGuestFrame(why === 'closed' ? ncGuestState('lock', 'المضيف قفل رابط الضيوف', 'شكراً إنك كنت معانا. لو عايز ترجع، اطلب رابط جديد من الأخصائي.')
    : ncGuestState('cup', 'شكراً إنك كنت معانا', 'خرجت من «' + (R.title || 'الغرفة') + '». تقدر ترجع بنفس الرابط طول ما الجلسة شغالة.', '<button type="button" class="nb pri" data-nc="gBack">' + nci('door') + ' ارجع للغرفة</button>'));
}
document.addEventListener('DOMContentLoaded', ncGuestBoot);
window.addEventListener('hashchange', function () { if (!NR) ncGuestBoot(); });
