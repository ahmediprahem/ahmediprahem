// ================= 2.50 «الإبداع والسوشيال» (منقول من «عُدّة الأخصائي» 0.64 ويُلحق بـ app.js في build_web.py)
// ثلاث أدوات في قسم واحد: هوية العيادة (اسم + شعار متولد أو مرفوع + ألوان تُطبَّق على كل الأدوات)، وشهادة تقدير
// (PDF أو طباعة أو صورة أو إرسال للعميل على «زنها»)، وكارت إنجاز يصل العميل على «زنها» فيقيّم ويكتب رأيه ويختار
// ظهور اسمه كاملاً أو حروفه، ويشاركه على مواقع التواصل. الرسم في src/kit_art.js المشترك مع «زنها».
// القوالب الجاهزة تحتفي بالالتزام والعادات (لا وعود بنزول وزن في مدة محددة).
var KIT = { tab: 'id', cert: null, card: null, rv: 0 };
var KIT_TITLES = ['شهادة تقدير', 'شهادة إنجاز', 'شهادة التزام', 'شهادة تميّز'];
var KIT_REASONS = [
  ['لالتزامه المتميّز بخطته الغذائية ومتابعته المنتظمة', 'لالتزامها المتميّز بخطتها الغذائية ومتابعتها المنتظمة'],
  ['لمواظبته على عادات صحية جديدة أصبحت جزءاً من يومه', 'لمواظبتها على عادات صحية جديدة أصبحت جزءاً من يومها'],
  ['لإصراره وصبره طوال رحلته نحو صحة أفضل', 'لإصرارها وصبرها طوال رحلتها نحو صحة أفضل'],
  ['لإتمامه برنامج المتابعة بنجاح وروح إيجابية', 'لإتمامها برنامج المتابعة بنجاح وروح إيجابية']
];
var KIT_PHRASES = ['الإنجاز العظيم يبدأ بخطوة صغيرة، وأنت خطوت خطوات ثابتة.', 'التزامك اليوم هو صحتك غداً — فخورون بك!', 'العادات الصغيرة المتكررة تصنع نتائج كبيرة.', 'أثبتَّ أن الإرادة أقوى من الأعذار.', 'كل اختيار صحي هدية تقدّمها لنفسك.', 'الاستمرار سرّ الوصول، وأنت على الطريق الصحيح.'];
var KIT_WINS = [                                                    // إنجازات بعيدة عن الميزان: [أيقونة، عنوان، نص]
  ['🔥', '30 يوماً من الالتزام', 'شهر كامل تتابع فيه خطتك بثبات — استمرارية تستحق الاحتفال.'], ['💧', 'بطل شرب الماء', 'حافظت على هدف الماء اليومي أسبوعاً كاملاً.'],
  ['🚶', 'خطوات أكثر كل يوم', 'رفعت نشاطك اليومي وصارت الحركة عادة.'], ['😴', 'نوم أفضل', 'انتظم نومك وتحسّنت طاقتك خلال اليوم.'],
  ['🥗', 'خضار وفاكهة كل يوم', 'أضفت الألوان لطبقك يوماً بعد يوم.'], ['🍽', 'أكل بوعي', 'تعلّمت تستمتع بالأكل بهدوء وانتباه.'],
  ['💪', 'طاقة ونشاط', 'طاقة أعلى ونشاط أكثر في يومك بفضل عاداتك الجديدة.'], ['🏆', 'أتممت التحدي', 'أنهيت تحدي العادات الصحية بنجاح.']
];
var KIT_ICONS = ['🏅', '🏆', '🌟', '🔥', '💧', '🚶', '😴', '🥗', '💪', '🍽', '🌱', '❤️'];
function kitCfg() { var k = S.settings.kit || {}, p = KitArt.PALETTES[0]; return { c1: KitArt.hex(k.c1, p[2]), c2: KitArt.hex(k.c2, p[3]), style: k.style || 'wide', tagline: k.tagline || '', link: k.link || '' }; }
function kitSet(o) { S.settings.kit = Object.assign({}, S.settings.kit || {}, o); saveSettings(); }
function kitBrand() { var b = BR(), k = kitCfg(); return { clinic: b.clinic || '', dname: b.specialist || (typeof HX !== 'undefined' && HX.st && HX.st.name) || '', c1: k.c1, c2: k.c2, link: k.link, tagline: k.tagline }; }
function kitLinked(c) { return !!(c && c.hx && c.hx.cid && c.hx.enc); }
function kitFem(c) { return !!c && c.sex === 'أنثى'; }
function kitClient(code) { return S.clients.filter(function (c) { return c.code === code; })[0] || null; }
function kitDefCert() { var c = cur(); return { code: c ? c.code : '', name: c ? c.name || '' : '', title: KIT_TITLES[0], reason: KIT_REASONS[0][kitFem(c) ? 1 : 0], phrase: KIT_PHRASES[0], tpl: 'classic', date: chDay() }; }
function kitDefCard() { var c = cur(), w = KIT_WINS[0]; return { code: kitLinked(c) ? c.code : '', icon: w[0], title: w[1], text: w[2] }; }
function kitOpts(list, sel, all) {
  return '<option value="">' + (all ? '— اختر عميلاً أو اكتب الاسم —' : '— اختر عميلاً مرتبطاً بـ«زنها» —') + '</option>' + list.map(function (c) { return '<option value="' + esc(c.code) + '"' + (c.code === sel ? ' selected' : '') + '>' + esc(c.name || c.code) + (kitLinked(c) ? ' 📲' : '') + '</option>'; }).join('');
}
// ---------- الصفحة
function kitPage() {
  var tabs = [['id', '🎨 هوية العيادة'], ['cert', '📜 شهادة تقدير'], ['card', '🌟 كارت إنجاز'], ['rev', '⭐ آراء العملاء' + (kitRevs().length ? ' (' + kitRevs().length + ')' : '')]];
  var tb = function (L) { return L.map(function (t) { return '<button class="' + (KIT.tab === t[0] ? 'on' : '') + '" data-a="kitTab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join(''); }, k2 = { ba: k2BaPage, nsv: k2NsvPage, rcp: k2RcpPage, tst: k2TstPage, mon: k2MonPage, st: k2StPage, pp: k2PpPage }[KIT.tab];
  return '<div class="kit"><div class="kithd"><h2>' + IC('sparkles') + ' أدوات الإبداع والسوشيال ميديا</h2><p class="small">أدوات تميّز شغلك: هوية لعيادتك تظهر على كل ما تصدره، وشهادات وكروت إنجاز تحفّز عملاءك ويشاركونها فتعرّف الناس بك.</p></div>'
    + '<div class="kittabs"><small class="k2grp">الهوية والتحفيز</small><div class="tabs">' + tb(tabs) + '</div><small class="k2grp">محتوى السوشيال</small><div class="tabs">' + tb(K2_TABS) + '</div></div>'
    + (k2 ? k2() : KIT.tab === 'cert' ? kitCertPage() : KIT.tab === 'card' ? kitCardPage() : KIT.tab === 'rev' ? kitRevPage() : kitIdPage()) + '</div>';
}
function kitIdPage() {
  var b = BR(), k = kitCfg(), own = !!S.settings.logo;
  var pal = KitArt.PALETTES.map(function (p) { var on = p[2] === k.c1 && p[3] === k.c2; return '<button class="kitpal' + (on ? ' on' : '') + '" data-a="kitPal" data-v="' + p[0] + '" title="' + p[1] + '" aria-pressed="' + on + '"><i style="background:' + p[2] + '"></i><i style="background:' + p[3] + '"></i><small>' + p[1] + '</small></button>'; }).join('');
  var gen = KitArt.STYLES.map(function (s) { return '<div class="kitlogo' + (S.settings.kitLogo === s[0] && own ? ' on' : '') + '"><img data-kitlogo="' + s[0] + '" alt="شعار ' + s[1] + '"><button class="sm' + (S.settings.kitLogo === s[0] && own ? ' sec' : '') + '" data-a="kitUseLogo" data-v="' + s[0] + '">' + (S.settings.kitLogo === s[0] && own ? '✓ شعارك الحالي' : 'اعتمد «' + s[1] + '»') + '</button></div>'; }).join('');
  return '<div class="ucard"><h3>اسم عيادتك</h3><div class="row brrow"><div><label>اسم العيادة أو المركز</label><input id="kit_clinic" data-kitb="clinic" maxlength="60" placeholder="مثال: عيادة نبض للتغذية" value="' + esc(b.clinic || '') + '"></div><div><label>اسم الأخصائي</label><input id="kit_dname" data-kitb="specialist" maxlength="60" placeholder="مثال: د. سارة أحمد" value="' + esc(b.specialist || '') + '"></div></div>'
    + '<div class="row brrow"><div><label>جملة تعريفية قصيرة (اختياري)</label><input id="kit_tag" data-kitk="tagline" maxlength="50" placeholder="مثال: تغذية علاجية ورياضية" value="' + esc(k.tagline) + '"></div><div><label>رابط الحجز أو التواصل (يظهر على كارت الإنجاز)</label><input id="kit_link" data-kitk="link" dir="ltr" maxlength="60" placeholder="wa.me/2010… أو instagram.com/…" value="' + esc(k.link) + '"></div></div></div>'
    + '<div class="ucard"><h3>ألوان العيادة</h3><p class="small">تُطبَّق على الشعار المتولد والشهادات وكروت الإنجاز.</p><div class="kitpals">' + pal + '</div>'
    + '<p class="kitcols"><label>اللون الأساسي <input type="color" data-kitk="c1" value="' + k.c1 + '"></label> <label>اللون المساعد <input type="color" data-kitk="c2" value="' + k.c2 + '"></label></p></div>'
    + '<div class="ucard"><h3>الشعار</h3><div class="kitcur"><img src="' + logoSrc() + '" alt="الشعار الحالي"><span class="small">' + (own ? (S.settings.kitLogo ? 'شعارك المتولد مفعّل' : 'شعارك المرفوع مفعّل') : 'الشعار الافتراضي للنظام') + ' — يظهر في رأس الخطة وWord والطباعة والشهادات.</span>' + (own ? ' <button class="sec sm" data-a="logoReset">استعادة الافتراضي</button>' : '') + '</div>'
    + '<h4>ولّد شعاراً من اسم عيادتك</h4>' + (b.clinic || b.specialist ? '<div class="kitlogos">' + gen + '</div>' : '<p class="small">اكتب اسم العيادة أعلاه لتظهر الشعارات المقترحة.</p>')
    + '<h4>أو ارفع شعارك</h4><input type="file" id="kitLogoFile" accept="image/*"><p class="small">PNG أو JPG أو SVG حتى 4 ميغابايت.</p></div>';
}
function kitCertPage() {
  var e = KIT.cert = KIT.cert || kitDefCert(), c = kitClient(e.code), fem = kitFem(c);
  var chips = function (list, f, val) { return '<p class="kitchips">' + list.map(function (x, i) { return '<button class="' + (x === val ? 'on' : 'sec') + ' sm" data-a="kitPick" data-v="cert|' + f + '|' + i + '">' + esc(x.length > 34 ? x.slice(0, 32) + '…' : x) + '</button>'; }).join('') + '</p>'; };
  return '<div class="kitgrid"><div class="ucard"><h3>📜 شهادة تقدير</h3>'
    + '<label>العميل<select data-kitc="cert|code">' + kitOpts(S.clients, e.code, 1) + '</select></label><label>الاسم على الشهادة<input data-kitf="cert|name" maxlength="50" value="' + esc(e.name) + '" placeholder="اسم العميل"></label>'
    + '<label>العنوان<input data-kitf="cert|title" maxlength="40" value="' + esc(e.title) + '"></label>' + chips(KIT_TITLES, 'title', e.title)
    + '<label>سبب التقدير<textarea data-kitf="cert|reason" rows="2" maxlength="140">' + esc(e.reason) + '</textarea></label>' + chips(KIT_REASONS.map(function (r) { return r[fem ? 1 : 0]; }), 'reason', e.reason)
    + '<label>جملة تحفيزية<input data-kitf="cert|phrase" maxlength="90" value="' + esc(e.phrase) + '"></label>' + chips(KIT_PHRASES, 'phrase', e.phrase)
    + '<div class="row brrow"><div><label>التصميم<select data-kitc="cert|tpl">' + KitArt.CERT_TPL.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === e.tpl ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label></div><div><label>التاريخ<input type="date" data-kitc="cert|date" value="' + esc(e.date) + '"></label></div></div>'
    + '<p class="small">تظهر الشهادة بشعار عيادتك وألوانها واسمك (من «هوية العيادة»).</p></div>'
    + '<div class="ucard kitprev"><img data-kitprev="cert" alt="معاينة الشهادة"><div class="kitacts"><button data-a="kitOut" data-v="cert|pdf">⬇ PDF</button><button class="sec" data-a="kitOut" data-v="cert|print">🖨 طباعة</button><button class="sec" data-a="kitOut" data-v="cert|jpg">🖼 صورة</button>'
    + (kitLinked(c) ? '<button class="o" data-a="kitSend" data-v="cert">📲 أرسل إلى «زنها»</button>' : '') + '</div>'
    + (c && !kitLinked(c) ? '<p class="small">لإرسالها داخل «زنها» ادعُ ' + esc(c.name || 'العميل') + ' من تبويب «📲 زنها» في ملفه. الآن: نزّلها PDF أو صورة وأرسلها له.</p>' : '') + kitSentList('cert') + '</div></div>';
}
function kitCardPage() {
  var e = KIT.card = KIT.card || kitDefCard(), c = kitClient(e.code), linked = S.clients.filter(kitLinked);
  return '<div class="kitgrid"><div class="ucard"><h3>🌟 كارت إنجاز</h3><p class="small">يصل العميل على «زنها»، فيقيّم تجربته ويكتب رأيه ويختار ظهور اسمه كاملاً أو حروفه فقط، ثم يشاركه على مواقع التواصل — وعليه اسمك ورابط الحجز.</p>'
    + (linked.length ? '<label>العميل<select data-kitc="card|code">' + kitOpts(linked, e.code) + '</select></label>' : '<p class="warn small">لا عملاء مرتبطون بـ«زنها» بعد. ادعُ عميلاً من «📲 طلبات زنها».</p>')
    + '<label class="small">اختر إنجازاً جاهزاً</label><p class="kitchips">' + KIT_WINS.map(function (w, i) { return '<button class="' + (w[1] === e.title ? 'on' : 'sec') + ' sm" data-a="kitWin" data-v="' + i + '">' + w[0] + ' ' + esc(w[1]) + '</button>'; }).join('') + '</p>'
    + '<label>عنوان الإنجاز<input data-kitf="card|title" maxlength="40" value="' + esc(e.title) + '"></label><label>كلمة منك للعميل<textarea data-kitf="card|text" rows="2" maxlength="120">' + esc(e.text) + '</textarea></label>'
    + '<label class="small">الأيقونة</label><p class="kitchips">' + KIT_ICONS.map(function (x) { return '<button class="' + (x === e.icon ? 'on' : 'sec') + ' sm" data-a="kitIcon" data-v="' + x + '" aria-label="' + x + '">' + x + '</button>'; }).join('') + '</p>'
    + '<p class="small">احتفِ بالعادات والالتزام والطاقة والنوم. تجنّب وعود نزول وزن في مدة محددة أو أرقاماً تخص جسم العميل، لأن الكارت قد يُنشر.</p></div>'
    + '<div class="ucard kitprev kitprevc"><img data-kitprev="card" alt="معاينة الكارت"><div class="kitacts">' + (kitLinked(c) ? '<button data-a="kitSend" data-v="card">📲 أرسل إلى «زنها»</button>' : '<button disabled>📲 اختر عميلاً مرتبطاً</button>') + '</div>'
    + '<p class="small">هذه معاينة قبل رأي العميل. بعد أن يقيّم، يظهر رأيه ونجومه على الكارت الذي يشاركه.</p>' + kitSentList('card') + '</div></div>';
}
function kitSentList(k) {
  var L = []; S.clients.forEach(function (c) { ((c.hx && c.hx.kit) || []).forEach(function (x) { if (x.k === k) L.push([c, x]); }); });
  L.sort(function (a, b) { return b[1].at - a[1].at; }); if (!L.length) return '';
  return '<h4>أُرسل مؤخراً</h4><div class="kitsent">' + L.slice(0, 8).map(function (r) { var x = r[1]; return '<div><b>' + esc(r[0].name || '') + '</b> <span class="small">' + esc(x.title) + ' • ' + new Date(x.at).toLocaleDateString('ar') + '</span>' + (x.rev ? ' <em class="kitst">' + '★★★★★'.slice(0, x.rev.stars) + '</em>' : k === 'card' ? ' <small class="small">بانتظار رأيه</small>' : '') + '</div>'; }).join('') + '</div>';
}
function kitRevs() { var L = []; S.clients.forEach(function (c) { ((c.hx && c.hx.kit) || []).forEach(function (x) { if (x.rev) L.push([c, x]); }); }); return L.sort(function (a, b) { return b[1].rev.at - a[1].rev.at; }); }
function kitRevPage() {
  var L = kitRevs(); if (!L.length) return '<div class="ucard"><h3>⭐ آراء العملاء</h3><p class="small">حين يقيّم عميل كارت إنجاز أرسلته له، يظهر رأيه هنا. الآراء التي وافق أصحابها على نشرها تجهز لك صورة جاهزة لصفحاتك.</p></div>';
  var avg = L.reduce(function (a, r) { return a + r[1].rev.stars; }, 0) / L.length;
  return '<div class="ucard"><h3>⭐ آراء العملاء <small>' + avg.toFixed(1) + ' من 5 • ' + L.length + ' رأي</small></h3><div class="kitrevs">' + L.map(function (r) { var x = r[1], v = x.rev;
    return '<div class="kitrev"><div><em class="kitst">' + '★★★★★'.slice(0, v.stars) + '<s>' + '★★★★★'.slice(v.stars) + '</s></em> <b>' + esc(v.who || '') + '</b> <small class="small">' + esc(x.title) + ' • ' + new Date(v.at).toLocaleDateString('ar') + '</small></div>' + (v.text ? '<p>«' + esc(v.text) + '»</p>' : '')
      + (v.ok ? '<button class="sec sm" data-a="kitRevImg" data-v="' + esc(r[0].code) + '|' + esc(x.id) + '">🖼 صورة للنشر</button>' : '<small class="small">لم يوافق على نشر رأيه — للاطلاع فقط.</small>') + '</div>'; }).join('') + '</div></div>';
}
// ---------- الرسم والمعاينات (تُملأ بعد رسم الصفحة)
function kitCertData(e, logo) { var b = kitBrand(); return { tpl: e.tpl, title: e.title, name: e.name, reason: e.reason, phrase: e.phrase, date: new Date((e.date || chDay()) + 'T12:00').getTime(), dname: b.dname, clinic: b.clinic, logo: logo, c1: b.c1, c2: b.c2 }; }
function kitCardData(e, c, logo) { var b = kitBrand(); return { icon: e.icon, title: e.title, text: e.text, who: c ? String(c.name || '').trim().split(/\s+/)[0] : '', dname: b.dname, clinic: b.clinic, link: b.link, logo: logo, c1: b.c1, c2: b.c2 }; }
function kitHydrate() {
  var rv = ++KIT.rv, b = kitBrand(), k = kitCfg();
  [].forEach.call(document.querySelectorAll('main img[data-kitlogo]'), function (im) { im.src = KitArt.logo({ style: im.getAttribute('data-kitlogo'), clinic: b.clinic || b.dname, tagline: k.tagline, c1: k.c1, c2: k.c2 }).toDataURL('image/png'); });
  var pc = document.querySelector('main img[data-kitprev="cert"]'), pd = document.querySelector('main img[data-kitprev="card"]');
  if (!pc && !pd) return; chLogo().then(function (logo) {
    if (rv !== KIT.rv) return;
    if (pc && KIT.cert) KitArt.cert(kitCertData(KIT.cert, logo)).then(function (cv) { if (rv === KIT.rv) pc.src = cv.toDataURL('image/jpeg', 0.85); });
    if (pd && KIT.card) KitArt.card(kitCardData(KIT.card, kitClient(KIT.card.code), logo)).then(function (cv) { if (rv === KIT.rv) pd.src = cv.toDataURL('image/jpeg', 0.85); });
  });
}
var kitT = 0; function kitLater() { clearTimeout(kitT); kitT = setTimeout(kitHydrate, 350); }
function kitFile(s) { return 'Zenha-' + s + '-' + chDay(); }                 // اسم لاتيني: بعض المتصفحات تُسقط الأسماء العربية للملفات المنزّلة
Object.assign(A, {
  kit: function (v) { S.view = 'kit'; S.cur = null; if (v) KIT.tab = v; render(); window.scrollTo(0, 0); },
  kitFor: function (v) { var a = String(v).split('|'), c = kitClient(a[1]); KIT.tab = a[0]; if (a[0] === 'cert') { KIT.cert = kitDefCert(); if (c) { KIT.cert.code = c.code; KIT.cert.name = c.name || ''; KIT.cert.reason = KIT_REASONS[0][kitFem(c) ? 1 : 0]; } } else { KIT.card = kitDefCard(); if (kitLinked(c)) KIT.card.code = c.code; } S.view = 'kit'; S.cur = null; render(); window.scrollTo(0, 0); },
  kitTab: function (v) { KIT.tab = v; main(); },
  kitPal: function (v) { var p = KitArt.PALETTES.filter(function (x) { return x[0] === v; })[0]; if (!p) return; kitSet({ c1: p[2], c2: p[3] }); kitRegen(); main(); },
  kitUseLogo: function (v) { var b = kitBrand(), k = kitCfg(); if (!b.clinic && !b.dname) return toast('اكتب اسم العيادة أولاً'); S.settings.logo = KitArt.logo({ style: v, clinic: b.clinic || b.dname, tagline: k.tagline, c1: k.c1, c2: k.c2 }).toDataURL('image/png'); S.settings.kitLogo = v; saveSettings(); main(); toast('✓ اعتُمد الشعار — يظهر في الخطط والشهادات'); },
  kitPick: function (v) { var a = v.split('|'), e = KIT[a[0]], c = kitClient(e.code), list = a[1] === 'title' ? KIT_TITLES : a[1] === 'phrase' ? KIT_PHRASES : KIT_REASONS.map(function (r) { return r[kitFem(c) ? 1 : 0]; }); e[a[1]] = list[+a[2]]; main(); },
  kitWin: function (v) { var w = KIT_WINS[+v]; if (!w) return; KIT.card.icon = w[0]; KIT.card.title = w[1]; KIT.card.text = w[2]; main(); },
  kitIcon: function (v) { KIT.card.icon = v; main(); },
  kitOut: function (v) {
    var a = v.split('|'), e = KIT.cert; if (!String(e.name).trim()) return toast('اكتب اسم العميل على الشهادة');
    chLogo().then(function (logo) { return KitArt.cert(kitCertData(e, logo)); }).then(function (cv) {
      if (a[1] === 'print') { if (!KitArt.print(cv, true)) toast('اسمح بالنوافذ المنبثقة للطباعة'); return; }
      return KitArt.save(cv, a[1], kitFile('Certificate'), true).then(function () { toast(a[1] === 'pdf' ? '⬇ نُزّلت الشهادة PDF' : '⬇ نُزّلت صورة الشهادة'); });
    }).catch(function (er) { toast('⚠ ' + er.message); });
  },
  kitSend: function (k) {
    var e = KIT[k], c = kitClient(e.code); if (!kitLinked(c)) return toast('اختر عميلاً مرتبطاً بـ«زنها»');
    if (!String(e.title).trim() || (k === 'cert' && !String(e.name).trim())) return toast(k === 'cert' ? 'اكتب الاسم والعنوان' : 'اكتب عنوان الإنجاز');
    toast('جارٍ الإرسال…');
    chLogo().then(function (logo) {
      var id = 'k' + Date.now().toString(36), d = k === 'cert' ? kitCertData(e, logo) : kitCardData(e, c, logo); d.id = id; delete d.who;
      return hxSend(c, { t: 'kit', k: k, d: d }).then(function () {
        c.hx.kit = (c.hx.kit || []).concat([{ id: id, k: k, title: String(d.title).slice(0, 60), icon: d.icon || '', at: Date.now() }]).slice(-60); persist(c); main();
        toast(k === 'cert' ? '📜 وصلت الشهادة إلى «زنها» مع إشعار' : '🌟 وصل كارت الإنجاز إلى «زنها» — ستصلك تقييمات ' + (c.name || 'العميل') + ' هنا');
      });
    }).catch(hxErr);
  },
  kitRevImg: function (v) {
    var a = v.split('|'), c = kitClient(a[0]), x = c && ((c.hx && c.hx.kit) || []).filter(function (y) { return y.id === a[1]; })[0]; if (!x || !x.rev || !x.rev.ok) return;
    var b = kitBrand(); chLogo().then(function (logo) { return KitArt.card({ icon: x.icon || '⭐', title: x.title, text: '', who: x.rev.who, stars: x.rev.stars, review: x.rev.text, dname: b.dname, clinic: b.clinic, link: b.link, logo: logo, c1: b.c1, c2: b.c2 }); })
      .then(function (cv) { return KitArt.save(cv, 'jpg', kitFile('Review')); }).then(function () { toast('⬇ نُزّلت صورة الرأي للنشر'); });
  }
});
function kitRegen() {                                               // تغيّر الاسم أو الألوان: الشعار المتولد المعتمد يُعاد رسمه ليبقى مطابقاً
  var st = S.settings.kitLogo, b = kitBrand(), k = kitCfg(); if (!st || !S.settings.logo || !(b.clinic || b.dname)) return;
  S.settings.logo = KitArt.logo({ style: st, clinic: b.clinic || b.dname, tagline: k.tagline, c1: k.c1, c2: k.c2 }).toDataURL('image/png'); saveSettings();
}
(function (f) { A.logoReset = function () { delete S.settings.kitLogo; return f.apply(this, arguments); }; })(A.logoReset);
document.addEventListener('input', function (e) {
  var t = e.target, ds = t && t.dataset; if (!ds || S.view !== 'kit') return;
  if (ds.kitb) { var b = BR(); b[ds.kitb] = t.value; localStorage.setItem('dpw_brand', JSON.stringify(b)); kitLater(); return; }
  if (ds.kitk) { var o = {}; o[ds.kitk] = t.value; kitSet(o); kitLater(); return; }
  if (ds.kitf) { var a = ds.kitf.split('|'); KIT[a[0]][a[1]] = t.value; kitLater(); }
});
document.addEventListener('change', function (e) {
  var t = e.target, ds = t && t.dataset; if (!ds || S.view !== 'kit') return;
  if (ds.kitb || ds.kitk) { kitRegen(); if (ds.kitk === 'c1' || ds.kitk === 'c2') main(); else kitHydrate(); return; }
  if (ds.kitc) { var a = ds.kitc.split('|'), e2 = KIT[a[0]]; e2[a[1]] = t.value; if (a[1] === 'code' && a[0] === 'cert') { var c = kitClient(t.value); if (c) { e2.name = c.name || ''; var i = KIT_REASONS.map(function (r) { return r[0]; }).concat(KIT_REASONS.map(function (r) { return r[1]; })).indexOf(e2.reason); if (i >= 0) e2.reason = KIT_REASONS[i % KIT_REASONS.length][kitFem(c) ? 1 : 0]; } } main(); return; }
  if (t.id === 'kitLogoFile' && t.files && t.files[0]) {
    var f = t.files[0]; if (f.size > 4 * 1024 * 1024) { toast('الملف أكبر من 4 ميغابايت'); t.value = ''; return; }
    var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var w = Math.min(600, im.width || 600), h = Math.round(w * (im.height || w) / (im.width || w)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); S.settings.logo = cv.toDataURL('image/png'); delete S.settings.kitLogo; saveSettings(); main(); toast('تم رفع الشعار'); }; im.onerror = function () { toast('تعذّر قراءة الصورة'); }; im.src = fr.result; }; fr.readAsDataURL(f);
  }
});
// ---------- الاستقبال: رأي العميل على كارت الإنجاز
(function (f) { hxIn = function (c, p) {
  if (p.t === 'krev' && p.id) {
    var x = ((c.hx && c.hx.kit) || []).filter(function (y) { return y.id === String(p.id); })[0]; if (!x) return 0;
    x.rev = { stars: Math.max(1, Math.min(5, +p.stars || 5)), text: String(p.text || '').slice(0, 280), who: String(p.who || '').slice(0, 50), nm: p.nm === 'ini' ? 'ini' : 'full', ok: !!p.ok, at: p.ts || Date.now() };
    toast('⭐ ' + (c.name || '') + ' قيّم كارت الإنجاز: ' + x.rev.stars + ' من 5'); if (S.view === 'kit') setTimeout(main, 0); return 1;
  }
  return f.apply(this, arguments);
}; })(hxIn);
HX_PUSH.push('kit');
(function (f) { main0 = function () { if (S.view === 'kit') { $('main').innerHTML = kitPage(); kitHydrate(); return; } return f.apply(this, arguments); }; })(main0);
// اختصار من تبويب «زنها» في ملف العميل
(function (f) { cfBody = function (c) { var h = f.apply(this, arguments); return S.tab === 'link' && c ? '<div class="ucard kitq"><b>' + IC('sparkles') + ' الإبداع والسوشيال</b> <button class="sm" data-a="kitFor" data-v="cert|' + esc(c.code) + '">📜 شهادة تقدير</button> <button class="sec sm" data-a="kitFor" data-v="card|' + esc(c.code) + '">🌟 كارت إنجاز</button></div>' + h : h; }; })(cfBody);
