// ================= 2.35 ملف الأخصائي أول دخول (موافقة المالك 2026-12-07): 3 خطوات ثم «كده العميل هيشوفك»
// يظهر مرة واحدة لمن دخل بالبريد ولم يحفظ ملفه على الخادم (needProf)، والملف المحفوظ على الخادم يُسترجع على أي جهاز جديد.
// يظهر للعميل: اللقب والاسم، الصورة، التخصص، المتابعة، المحافظة/العيادة، النبذة، صفحات التواصل، والجوال فقط لو الأخصائي اختار.
// للإدارة بس: الجوال، الجنس، الجنسية، عدد العملاء، وعلامة رفع الشهادة (الشهادة نفسها تبقى على جهازه).
var ONB = { open: false, st: 1, f: null, err: '', chk: 0, busy: false };
var ONB_TT = [['د.', 'د.'], ['كابتن', 'كابتن'], ['أ.', 'أ.'], ['x', 'لقب تاني…'], ['', 'من غير لقب']];
var ONB_NAT = ['مصري', 'سعودي', 'إماراتي', 'كويتي', 'قطري', 'بحريني', 'عماني', 'أردني', 'فلسطيني', 'لبناني', 'سوري', 'عراقي', 'يمني', 'سوداني', 'ليبي', 'تونسي', 'جزائري', 'مغربي', 'موريتاني', 'أخرى'];
var ONB_CC = ['+20', '+966', '+971', '+965', '+974', '+973', '+968', '+962', '+970', '+961', '+963', '+964', '+967', '+249', '+218', '+216', '+213', '+212'];
var ONB_MD = [['on', 'أونلاين'], ['cl', 'عيادة'], ['mx', 'الاتنين']], ONB_NCL = [['0', 'أقل من 20'], ['1', '20–50'], ['2', '50–150'], ['3', 'أكتر من 150']];
var ONB_SO = [['ig', 'Instagram', 'instagram.com/…'], ['fb', 'Facebook', 'facebook.com/…'], ['tt', 'TikTok', 'tiktok.com/@…'], ['yt', 'YouTube', 'youtube.com/@…']];
function onbX() { return window.HK && HK.emx ? HK.emx() : null; }
function onbPf() { return (S.settings.me || {}).pf || null; }
function onbTxt(v, n) { return String(v == null ? '' : v).replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/https?:\/\/\S*|www\.\S*/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
function onbDigits(v) { return String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[^\d]/g, ''); }
function onbPhone(cc, n) { var d = onbDigits(n).replace(/^0+/, ''), t = cc + d; return /^\+[1-9]\d{7,14}$/.test(t) ? t : ''; }
function onbDn(p) { p = p || onbPf() || {}; return ((p.tt ? p.tt + ' ' : '') + (p.nm || '')).trim(); }
// ما يصل للعميل في «زنها» مع رسالة prof (الإصدارات القديمة تتجاهله)
function onbPub() { var p = onbPf(); if (!p) return undefined; return { tt: p.tt || '', sp: p.sp || '', md: p.md || '', gov: p.gov || '', cln: p.cln || '', bio: p.bio || '', so: p.so || {}, wa: p.phs ? p.ph : '' }; }
function onbNeed() {
  var x = onbX(), p = onbPf(); if (!x || x.offline) return false;
  if (x.prof && (!p || (x.prof.at || 0) > (p.at || 0))) { onbAdopt(x.prof, true); return false; }      // ملف محفوظ على الخادم ← جهاز جديد
  if (p && p.at) { if (!p.sync) onbSync(p).catch(function () { }); return false; }
  return !!x.needProf;
}
function onbAdopt(p, synced) {
  var me = S.settings.me || {}; p = Object.assign({}, p, { sync: synced ? 1 : 0 });
  S.settings.me = Object.assign({}, me, { pf: p, role: p.sp || me.role || '', bio: p.bio || me.bio || '' }); saveSettings();
  var dn = onbDn(p); if (dn && typeof HX !== 'undefined' && HX && HX.st && HX.st.name !== dn) { HX.st.name = dn; if (typeof hxSave === 'function') hxSave(); }
  if (typeof meShare === 'function') meShare();
}
function onbSync(p) {
  var q = Object.assign({}, p); delete q.sync; delete q.at;
  return fetch('/api/profile', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prof: q }) })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); })
    .then(function (j) { if (j.ok) { var me = S.settings.me || {}; S.settings.me = Object.assign({}, me, { pf: Object.assign({}, me.pf, { sync: 1 }) }); saveSettings(); var x = onbX(); if (x) { x.needProf = 0; x.needWa = 0; x.prof = j.prof; } } return j; });
}
function onbInit() {
  var p = onbPf() || {}, x = onbX() || {}, me = S.settings.me || {}, ph = String(p.ph || ''), cc = ONB_CC.filter(function (c) { return ph.indexOf(c) === 0; })[0] || '+20';
  var tk = p.tt == null ? 'د.' : ['د.', 'كابتن', 'أ.', ''].indexOf(p.tt) >= 0 ? p.tt : 'x';
  return { tk: tk, tx: tk === 'x' ? p.tt : '', nm: p.nm || String(x.name || firstName() || '').replace(/^(د\.|د\s|دكتور[ة]?|كابتن|أ\.)\s*/, ''), sx: p.sx || '', nat: p.nat || '', cc: cc, ph: ph ? ph.slice(cc.length) : '', phs: p.phs || 0,
    sp: p.sp || me.role || '', md: p.md || '', gov: p.gov || '', cln: p.cln || '', ncl: p.ncl || '', bio: p.bio || me.bio || '', so: Object.assign({}, p.so || {}), lic: p.lic || 0 };
}
function onbOpen(st) { ONB.f = onbInit(); ONB.st = st || 1; ONB.err = ''; ONB.open = true; onbRender(); }
function onbClose() { ONB.open = false; var o = document.getElementById('onb'); if (o) o.remove(); document.documentElement.classList.remove('onbon'); }
function onbChips(name, opts, val) { return '<div class="onbch" role="radiogroup">' + opts.map(function (o) { var on = String(val) === String(o[0]); return '<button type="button" role="radio" aria-checked="' + on + '" class="sec' + (on ? ' on' : '') + '" data-onb="' + name + '" data-v="' + esc(o[0]) + '">' + (/^\d/.test(o[1]) ? '<bdi dir="ltr">' + esc(o[1]) + '</bdi>' : esc(o[1])) + '</button>'; }).join('') + '</div>'; }
function onbLbl(t, req, extra, fid) { return '<label class="onbl"' + (fid ? ' for="' + fid + '"' : '') + '>' + t + (req ? ' <em aria-hidden="true">*</em>' : ' <small>(اختياري)</small>') + (extra ? ' <span class="onblk">' + extra + '</span>' : '') + '</label>'; }
function onbCard(f, ph) {
  var dn = ((f.tk === 'x' ? onbTxt(f.tx, 20) : f.tk) + ' ' + onbTxt(f.nm, 60)).trim(), md = { on: 'أونلاين', cl: 'عيادة', mx: 'أونلاين + عيادة' }[f.md] || '';
  var so = ONB_SO.filter(function (s) { return f.so[s[0]]; }).map(function (s) { return '<span>' + s[1] + '</span>'; }).join('');
  return '<div class="onbcard"><div class="onbcv"></div><div class="onbcb"><span class="onbav">' + (ph ? '<img src="' + ph + '" alt="">' : esc(initial(f.nm || 'أ'))) + '</span><div class="onbnm">' + esc(dn || 'اسمك') + '</div><div class="onbsp">' + esc(onbTxt(f.sp, 80)) + '</div>'
    + '<div class="onbtg">' + (f.gov ? '<span>📍 ' + esc(onbTxt(f.gov, 40)) + (f.cln ? ' — ' + esc(onbTxt(f.cln, 60)) : '') + '</span>' : '') + (md ? '<span>💻 ' + md + '</span>' : '') + (f.phs ? '<span>📞 <bdi dir="ltr">' + esc(f.cc + onbDigits(f.ph).replace(/^0+/, '')) + '</bdi></span>' : '') + '</div>'
    + (f.bio ? '<p class="onbbio">' + esc(onbTxt(f.bio, 300)) + '</p>' : '') + (so ? '<div class="onblnk">' + so + '</div>' : '') + '</div></div>';
}
function onbRender() {
  if (!ONB.open) return; var f = ONB.f, st = ONB.st, ph = mePhoto(), o = document.getElementById('onb');
  if (!o) { o = document.createElement('div'); o.id = 'onb'; o.className = 'onb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'onbh'); document.body.appendChild(o); document.documentElement.classList.add('onbon'); }
  var bar = '<div class="onbtp"><span>' + (st < 4 ? 'الخطوة ' + st + ' من 3' : 'كده العميل هيشوفك') + '</span><span>' + ['', 'دقيقتين تقريباً', 'عن شغلك', 'كلها اختيارية', ''][st] + '</span></div><div class="onbbar" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</div>';
  var err = ONB.err ? '<div class="onberr" role="alert">' + esc(ONB.err) + '</div>' : '', body = '', bt = '';
  if (st === 1) {
    var dn = ((f.tk === 'x' ? onbTxt(f.tx, 20) : f.tk) + ' ' + onbTxt(f.nm, 60)).trim();
    body = '<h2 id="onbh">أهلاً بيك في زنها Pro 👋</h2><p class="onbsub">عرّفنا بنفسك. الاسم والصورة هما اللي عملاءك هيشوفوهم في «زنها».</p>'
      + onbLbl('اللقب', 1) + onbChips('tk', ONB_TT, f.tk) + (f.tk === 'x' ? '<input id="onb_tx" class="onbin" maxlength="20" placeholder="مثلاً: استشاري" aria-label="اكتب لقبك" value="' + esc(f.tx) + '"><div class="onbhint">اكتب لقبك زي ما تحب يظهر (لحد 20 حرف)</div>' : '')
      + onbLbl('الاسم', 1, '', 'onb_nm') + '<input id="onb_nm" class="onbin" maxlength="60" autocomplete="name" value="' + esc(f.nm) + '"><div class="onbpv" id="onb_pv">هيظهر للعملاء كده: <b>' + esc(dn || '—') + '</b></div>'
      + onbLbl('الصورة الشخصية', 0) + '<div class="onbph"><label class="onbavb" title="' + (ph ? 'غيّر صورتك' : 'أضف صورتك') + '">' + (ph ? '<img src="' + ph + '" alt="صورتك">' : '<span aria-hidden="true">📷</span>') + '<input type="file" accept="image/*" class="mefile" hidden aria-label="الصورة الشخصية"></label><span class="onbhint">صورة واضحة للوش بتزوّد ثقة العميل</span></div>'
      + onbLbl('الجنس', 1) + onbChips('sx', [['m', 'ذكر'], ['f', 'أنثى']], f.sx)
      + onbLbl('الجنسية', 1, '', 'onb_nat') + '<select id="onb_nat" class="onbin"><option value="">اختار</option>' + ONB_NAT.map(function (n) { return '<option' + (f.nat === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>'
      + onbLbl('رقم الجوال', 1, '🔒 مش بيظهر للعملاء إلا لو اخترت', 'onb_ph') + '<div class="onbrow" dir="ltr"><select id="onb_cc" class="onbin onbcc" aria-label="مفتاح الدولة">' + ONB_CC.map(function (c) { return '<option' + (f.cc === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select><input id="onb_ph" class="onbin" inputmode="tel" autocomplete="tel-national" placeholder="1001234567" value="' + esc(f.ph) + '"></div>'
      + '<label class="onbck"><input type="checkbox" id="onb_phs"' + (f.phs ? ' checked' : '') + '> اظهر رقمي لعملائي في «زنها»</label>';
    bt = '<button type="button" class="onbgo" data-onb="next">التالي</button>';
  } else if (st === 2) {
    body = '<h2 id="onbh">شغلك</h2><p class="onbsub">ده بيساعد العميل يعرف إنت متخصص في إيه وبتتابع إزاي.</p>'
      + onbLbl('التخصص', 1, '', 'onb_sp') + '<input id="onb_sp" class="onbin" maxlength="80" placeholder="مثلاً: تغذية علاجية — سكر وسمنة" value="' + esc(f.sp) + '"><div class="onbhint">اكتبه بأسلوبك، هيظهر تحت اسمك.</div>'
      + onbLbl('المتابعة', 1) + onbChips('md', ONB_MD, f.md)
      + onbLbl('المحافظة / مكان العمل', 1, '', 'onb_gov') + '<div class="onbrow"><input id="onb_gov" class="onbin" maxlength="40" placeholder="مثلاً: القاهرة" value="' + esc(f.gov) + '"><input id="onb_cln" class="onbin" maxlength="60" placeholder="اسم العيادة (اختياري)" aria-label="اسم العيادة" value="' + esc(f.cln) + '"></div>'
      + onbLbl('عدد عملاءك حالياً', 1, '🔒 للإدارة بس') + onbChips('ncl', ONB_NCL, f.ncl);
    bt = '<button type="button" class="sec onbsec" data-onb="back">رجوع</button><button type="button" class="onbgo" data-onb="next">التالي</button>';
  } else if (st === 3) {
    body = '<h2 id="onbh">خلّي ملفك أقوى</h2><p class="onbsub">تقدر تكمّلها دلوقتي أو بعدين من «ملفي».</p>'
      + onbLbl('نبذة قصيرة', 0, '', 'onb_bio') + '<textarea id="onb_bio" class="onbin" rows="3" maxlength="300" placeholder="مثلاً: أخصائي تغذية علاجية، 8 سنين خبرة مع السكر والسمنة…">' + esc(f.bio) + '</textarea><div class="onbhint"><span id="onb_bc">' + String(f.bio || '').length + '</span> / 300 حرف</div>'
      + onbLbl('صفحات التواصل', 0) + ONB_SO.map(function (s) { return '<div class="onbso"><span>' + s[1] + '</span><input id="onb_so_' + s[0] + '" class="onbin" dir="ltr" inputmode="url" placeholder="' + s[2] + '" aria-label="' + s[1] + '" value="' + esc(f.so[s[0]] || '') + '"></div>'; }).join('')
      + onbLbl('شهادة مزاولة المهنة', 0) + '<label class="onbup">' + ((S.settings.me || {}).licDoc ? '✓ مرفوعة: ' + esc((S.settings.me || {}).licDoc.n || '') + ' — اضغط للتغيير' : '⬆ ارفع صورة أو PDF') + '<br><span class="onbhint">🔒 مش بتظهر للعملاء، وبتفضل على جهازك</span><input type="file" accept="image/*,application/pdf" class="onblic" hidden></label>';
    bt = '<button type="button" class="sec onbsec" data-onb="back">رجوع</button><button type="button" class="onbgo" data-onb="next">شوف ملفك</button>';
  } else {
    body = '<h2 id="onbh" class="onbvh">كده العميل هيشوفك</h2>' + onbCard(f, ph) + '<div class="onbhid">🔒 مش بيظهر للعميل: ' + (f.phs ? '' : 'رقم الجوال، ') + 'الجنس، الجنسية، عدد العملاء، شهادة المزاولة.</div>';
    bt = '<button type="button" class="sec onbsec" data-onb="edit">تعديل</button><button type="button" class="onbgo" data-onb="save"' + (ONB.busy ? ' disabled' : '') + '>' + (ONB.busy ? 'بنحفظ…' : 'ابدأ الشغل') + '</button>';
  }
  o.innerHTML = '<div class="onbbox">' + bar + body + err + '<div class="onbbt">' + bt + '</div>' + (st === 3 ? '<button type="button" class="sec onbskip" data-onb="skip">تخطّي دلوقتي</button>' : '') + '</div>';
  var h = o.querySelector('#onbh'); if (h && !o.contains(document.activeElement)) { h.setAttribute('tabindex', '-1'); h.focus(); }
}
function onbRead() {
  var f = ONB.f, v = function (id) { var e = document.getElementById(id); return e ? e.value : null; }, c = function (id) { var e = document.getElementById(id); return e ? e.checked : null; };
  if (v('onb_tx') != null) f.tx = v('onb_tx'); if (v('onb_nm') != null) f.nm = v('onb_nm'); if (v('onb_nat') != null) f.nat = v('onb_nat'); if (v('onb_cc') != null) f.cc = v('onb_cc'); if (v('onb_ph') != null) f.ph = v('onb_ph'); if (c('onb_phs') != null) f.phs = c('onb_phs') ? 1 : 0;
  if (v('onb_sp') != null) f.sp = v('onb_sp'); if (v('onb_gov') != null) f.gov = v('onb_gov'); if (v('onb_cln') != null) f.cln = v('onb_cln'); if (v('onb_bio') != null) f.bio = v('onb_bio');
  ONB_SO.forEach(function (s) { var x = v('onb_so_' + s[0]); if (x != null) f.so[s[0]] = x.trim(); });
}
function onbCheck(st) {
  var f = ONB.f;
  if (st === 1) { if (f.tk === 'x' && !onbTxt(f.tx, 20)) return ['onb_tx', 'اكتب اللقب أو اختار «من غير لقب»']; if (onbTxt(f.nm, 60).length < 2) return ['onb_nm', 'اكتب اسمك']; if (!f.sx) return ['', 'اختار الجنس']; if (!f.nat) return ['onb_nat', 'اختار الجنسية']; if (!onbPhone(f.cc, f.ph)) return ['onb_ph', 'اكتب رقم الجوال صحيحاً، مثلاً 1001234567 بعد مفتاح الدولة']; }
  if (st === 2) { if (onbTxt(f.sp, 80).length < 2) return ['onb_sp', 'اكتب تخصصك']; if (!f.md) return ['', 'اختار طريقة المتابعة']; if (onbTxt(f.gov, 40).length < 2) return ['onb_gov', 'اكتب المحافظة أو مكان العمل']; if (!f.ncl) return ['', 'اختار عدد عملاءك']; }
  if (st === 3) { var bad = ONB_SO.filter(function (s) { var u = f.so[s[0]]; return u && !onbSoOk(s[0], u); })[0]; if (bad) return ['onb_so_' + bad[0], 'رابط ' + bad[1] + ' مش صحيح — انسخه من صفحتك']; }
  return null;
}
function onbSoOk(k, u) { var m = { ig: /^(www\.)?instagram\.com$/, fb: /^(www\.|m\.)?(facebook|fb)\.com$/, tt: /^(www\.)?tiktok\.com$/, yt: /^(www\.|m\.)?(youtube\.com|youtu\.be)$/ }; try { var x = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u); return m[k].test(x.hostname.toLowerCase()); } catch (e) { return false; } }
function onbProf() {
  var f = ONB.f, so = {}; ONB_SO.forEach(function (s) { var u = f.so[s[0]]; if (u && onbSoOk(s[0], u)) so[s[0]] = /^https?:\/\//i.test(u) ? u : 'https://' + u; });
  return { tt: f.tk === 'x' ? onbTxt(f.tx, 20) : f.tk, nm: onbTxt(f.nm, 60), sx: f.sx, nat: f.nat, ph: onbPhone(f.cc, f.ph), phs: f.phs ? 1 : 0, sp: onbTxt(f.sp, 80), md: f.md, gov: onbTxt(f.gov, 40), cln: onbTxt(f.cln, 60), ncl: f.ncl, bio: onbTxt(f.bio, 300), so: so, lic: (S.settings.me || {}).licDoc ? 1 : 0 };
}
function onbAct(a, v) {
  if (a !== 'save') onbRead(); ONB.err = '';
  if (a === 'tk' || a === 'sx' || a === 'md' || a === 'ncl') { ONB.f[a] = v; onbRender(); if (a === 'tk' && v === 'x') { var t = document.getElementById('onb_tx'); if (t) t.focus(); } return; }
  if (a === 'back') { ONB.st = Math.max(1, ONB.st - 1); return onbRender(); }
  if (a === 'edit') { ONB.st = 1; return onbRender(); }
  if (a === 'skip') { ONB.st = 4; return onbRender(); }
  if (a === 'next') { var e = onbCheck(ONB.st); if (e) { ONB.err = e[1]; onbRender(); var el = e[0] && document.getElementById(e[0]); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return; } ONB.st = Math.min(4, ONB.st + 1); return onbRender(); }
  if (a === 'save') {
    var miss = [1, 2, 3].map(onbCheck).filter(Boolean)[0]; if (miss) { ONB.st = [1, 2, 3].filter(function (s) { return onbCheck(s); })[0]; ONB.err = miss[1]; return onbRender(); }
    var p = onbProf(); ONB.busy = true; onbRender();
    onbSync(Object.assign({}, p)).catch(function () { return { ok: false, net: 1 }; }).then(function (j) {
      ONB.busy = false;
      if (!j.ok && !j.net && j.status !== 401 && j.code !== 'access') { ONB.err = j.error || 'تعذّر حفظ ملفك، جرّب تاني'; if (j.miss && j.miss.length) ONB.st = j.miss.some(function (k) { return ['nm', 'sx', 'nat', 'ph'].indexOf(k) >= 0; }) ? 1 : 2; return onbRender(); }
      onbAdopt(Object.assign(p, { at: Math.floor(Date.now() / 1000) }), !!j.ok); onbClose(); render(); toast(j.ok ? '✓ ملفك جاهز، وعملاءك هيشوفوه في «زنها»' : '✓ اتحفظ ملفك على جهازك، وهيتبعت أول ما النت يرجع');
    });
  }
}
function onbLic(file) {
  if (!file) return; if (!/^image\/|^application\/pdf$/.test(file.type)) { toast('ارفع صورة أو PDF'); return; } if (file.size > 8 * 1048576) { toast('الملف أكبر من 8 ميغابايت'); return; }
  var done = function (d) { S.settings.me = Object.assign({}, S.settings.me, { licDoc: { n: String(file.name || 'الشهادة').slice(0, 60), t: file.type, d: d, at: Date.now() } }); saveSettings(); onbRead(); onbRender(); toast('✓ اتحفظت الشهادة على جهازك'); };
  var r = new FileReader(); r.onload = function () {
    if (file.type === 'application/pdf') { if (file.size > 2 * 1048576) { toast('ملف PDF أكبر من 2 ميغابايت — صوّره صورة'); return; } return done(r.result); }
    var im = new Image(); im.onload = function () { var k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); done(c.toDataURL('image/jpeg', 0.8)); };
    im.onerror = function () { toast('تعذّر قراءة الصورة'); }; im.src = r.result;
  }; r.readAsDataURL(file);
}
document.addEventListener('click', function (e) { var b = ONB.open && e.target.closest && e.target.closest('#onb [data-onb]'); if (b) { e.preventDefault(); onbAct(b.getAttribute('data-onb'), b.getAttribute('data-v')); } });
document.addEventListener('input', function (e) {
  if (!ONB.open || !e.target || !e.target.id) return; var id = e.target.id; if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); var er = document.querySelector('#onb .onberr'); if (er) er.remove(); ONB.err = ''; }
  if (id === 'onb_nm' || id === 'onb_tx') { onbRead(); var pv = document.getElementById('onb_pv'), f = ONB.f; if (pv) pv.innerHTML = 'هيظهر للعملاء كده: <b>' + esc(((f.tk === 'x' ? onbTxt(f.tx, 20) : f.tk) + ' ' + onbTxt(f.nm, 60)).trim() || '—') + '</b>'; }
  if (id === 'onb_bio') { var bc = document.getElementById('onb_bc'); if (bc) bc.textContent = e.target.value.length; }
});
document.addEventListener('change', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('onblic')) { onbLic(t.files && t.files[0]); t.value = ''; } });
document.addEventListener('keydown', function (e) { if (ONB.open && e.key === 'Enter' && e.target && e.target.tagName === 'INPUT' && e.target.closest('#onb')) { e.preventDefault(); onbAct('next'); } });
header = (function (f) { return function () { var r = f.apply(this, arguments); if (ONB.open) { onbRead(); onbRender(); } return r; }; })(header);      // بعد حفظ الصورة (meSet) تتحدّث الشاشة
main0 = (function (f) { return function () { var r = f.apply(this, arguments); if (!ONB.chk) { ONB.chk = 1; try { if (onbNeed()) onbOpen(1); } catch (e) { } } return r; }; })(main0);
meProfile = (function (f) { return function () { return f.apply(this, arguments).replace('<div class="fbact">', '<div class="fbact"><button class="sec" data-a="onbEdit">' + IC('user') + ' بيانات ملفي</button>'); }; })(meProfile);
A.onbEdit = function () { onbOpen(1); };
if (window.DPApp) window.DPApp.ONB = { adopt: onbAdopt, open: onbOpen, st: function () { return ONB; }, need: onbNeed, pub: onbPub, dn: onbDn };
