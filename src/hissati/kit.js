// ---------- 0.64 «أدوات الإبداع والسوشيال ميديا» على «زنها»: شهادات التقدير وكروت الإنجاز من الأخصائي (يُدمج داخل app.js لـ«زنها»)
// الشهادة: معاينة وتنزيل صورة أو PDF ومشاركة. الكارت: يقيّم العميل (نجوم + رأي)، ويختار ظهور اسمه كاملاً أو حروفه،
// ويوافق (أو لا) على أن يستخدم أخصائيه رأيه، ثم يشارك صورة الكارت على مواقع التواصل. الرسم من kit_art.js المشترك.
const KZ = {};                                                    // صور مرسومة مؤقتاً حسب المفتاح
function kzItem(id) { return (S.kit || []).find((x) => x.id === id); }
function kzName() { return String(S.p.name || '').trim(); }
function kzWho(x, nm) { const n = kzName(); return (nm || (x.rev && x.rev.nm) || 'full') === 'ini' ? KitArt.initials(n) : n; }
function kzIn(p) {                                                // من handle(): {t:'kit', k:'cert'|'card', d}
  if (!p.d || !/^k[a-z0-9]{4,14}$/.test(String(p.d.id || '')) || (p.k !== 'cert' && p.k !== 'card')) return false;
  const s = (v, n) => String(v == null ? '' : v).slice(0, n), d = p.d;
  if (typeof d.logo === 'string' && d.logo.length < 400000 && /^data:image\/(png|jpeg);base64,/.test(d.logo)) S.kitLogo = d.logo;
  const x = { id: d.id, k: p.k, at: p.ts || now(), seen: false, d: { tpl: s(d.tpl, 10), title: s(d.title, 60), name: s(d.name, 60), reason: s(d.reason, 160), phrase: s(d.phrase, 120), date: +d.date || now(), icon: s(d.icon, 4), text: s(d.text, 160), dname: s(d.dname, 60) || S.dname, clinic: s(d.clinic, 60), link: s(d.link, 80), c1: s(d.c1, 7), c2: s(d.c2, 7) } };
  S.kit = (S.kit || []).filter((y) => y.id !== x.id).concat([x]).slice(-30);
  notify(p.k === 'cert' ? '📜 شهادة تقدير من ' + x.d.dname : '🌟 كارت إنجاز من ' + x.d.dname, x.d.title); return true;
}
function kzNew() { return (S.kit || []).filter((x) => !x.seen).slice(-1)[0]; }
function kzCard() {                                               // بطاقة «وصلك…» في «اليوم»
  const x = kzNew(); if (!x) return '';
  return '<section class="card kzc"><div class="chh"><span class="trophy">' + (x.k === 'cert' ? '📜' : esc(x.d.icon || '🌟')) + '</span><div><small>' + (x.k === 'cert' ? 'شهادة تقدير' : 'كارت إنجاز') + ' من ' + esc(x.d.dname) + '</small><h3>' + esc(x.d.title) + '</h3></div></div><button class="btn sm" data-act="kzOpen" data-v="' + esc(x.id) + '">' + I('sparkle') + ' افتح</button></section>';
}
function kzList() {                                               // داخل «إنجازاتي»
  const L = (S.kit || []).slice().reverse(); if (!L.length) return '';
  return '<h3 class="kzh">من أخصائيك</h3><div class="clist">' + L.map((x) => '<button class="cthumb" data-act="kzOpen" data-v="' + esc(x.id) + '"><img data-kz="' + esc(x.id) + '" alt=""><span><b>' + (x.k === 'cert' ? '📜 ' : esc(x.d.icon || '🌟') + ' ') + esc(x.d.title) + '</b><small>' + new Date(x.at).toLocaleDateString('ar') + (x.k === 'card' ? (x.rev ? ' • قيّمته ' + '★'.repeat(x.rev.stars) : ' • بانتظار تقييمك') : '') + '</small></span></button>').join('') + '</div>';
}
function kzDraft(x) { if (!sheet.dr) sheet.dr = x.rev ? { stars: x.rev.stars, text: x.rev.text, nm: x.rev.nm, ok: x.rev.ok } : { stars: 0, text: '', nm: 'full', ok: false }; return sheet.dr; }
function kzSheet() {
  const x = kzItem(sheet.v); if (!x) return ['', ''];
  if (!x.seen) { x.seen = true; save(); }
  if (x.k === 'cert') return ['شهادة التقدير', '<img class="certbig" data-kz="' + esc(x.id) + '" alt="شهادة التقدير"><div class="row"><button class="btn sm" data-act="kzDl" data-v="jpg">' + I('share') + ' صورة</button><button class="btn sm sec" data-act="kzDl" data-v="pdf">PDF</button>' + (navigator.share ? '<button class="btn sm sec" data-act="kzDl" data-v="share">مشاركة</button>' : '') + '</div>' + (x.d.phrase ? '<p class="dim">' + esc(x.d.phrase) + '</p>' : '')];
  const dr = kzDraft(x), full = kzName(), ini = KitArt.initials(full);
  return ['كارت إنجازك', '<img class="certbig kzcard" data-kz="' + esc(x.id) + '" alt="كارت الإنجاز">'
    + '<section class="card stack kzrev"><h3>قيّم تجربتك مع ' + esc(x.d.dname) + '</h3><div class="kzstars" role="radiogroup" aria-label="التقييم">' + [1, 2, 3, 4, 5].map((n) => '<button class="kzs' + (n <= dr.stars ? ' on' : '') + '" data-act="kzStar" data-v="' + n + '" aria-label="' + n + ' من 5" aria-pressed="' + (n <= dr.stars) + '">★</button>').join('') + '</div>'
    + '<textarea class="inp" id="kzRev" maxlength="280" placeholder="اكتب رأيك في رحلتك مع أخصائيك (اختياري)">' + esc(dr.text) + '</textarea>'
    + '<span class="lbl">اسمك على الكارت</span><div class="chips"><button class="chip' + (dr.nm === 'full' ? ' on' : '') + '" data-act="kzNm" data-v="full" aria-pressed="' + (dr.nm === 'full') + '">الاسم كاملاً' + (full ? ': ' + esc(full) : '') + '</button><button class="chip' + (dr.nm === 'ini' ? ' on' : '') + '" data-act="kzNm" data-v="ini" aria-pressed="' + (dr.nm === 'ini') + '">الحروف فقط' + (ini ? ': ' + esc(ini) : '') + '</button></div>'
    + '<label class="certpriv"><input type="checkbox" id="kzOk"' + (dr.ok ? ' checked' : '') + '><span>أوافق أن يعرض أخصائيي رأيي وتقييمي في صفحاته بالاسم الذي اخترته</span></label>'
    + '<button class="btn full" data-act="kzSend">' + I('check') + (x.rev ? ' حدّث رأيي' : ' أرسل رأيي لأخصائيي') + '</button>' + (x.rev ? '<p class="dim">' + I('check') + ' وصل رأيك لأخصائيك.</p>' : '') + '</section>'
    + '<button class="btn full sec" data-act="kzDl" data-v="share">' + I('share') + ' شارك الكارت على مواقع التواصل</button><p class="dim">تظهر في الصورة نجومك ورأيك بالاسم الذي اخترته، ولا تظهر فيها أي بيانات صحية.</p>'];
}
function kzData(x, dr) {
  if (x.k === 'cert') return Object.assign({}, x.d, { logo: S.kitLogo || '' });
  dr = dr || (x.rev ? x.rev : null);
  return Object.assign({}, x.d, { logo: S.kitLogo || '', who: kzWho(x, dr && dr.nm), stars: dr ? dr.stars : 0, review: dr ? dr.text : '' });
}
function kzKey(x, dr) { return x.id + (x.k === 'card' && dr ? '|' + dr.stars + '|' + dr.nm + '|' + dr.text : ''); }
function kzCanvas(x, dr) { return x.k === 'cert' ? KitArt.cert(kzData(x)) : KitArt.card(kzData(x, dr)); }
function fillKit() {
  document.querySelectorAll('img[data-kz]').forEach((im) => {
    const x = kzItem(im.dataset.kz); if (!x) return; const dr = sheet && sheet.t === 'kz' && sheet.v === x.id ? sheet.dr : null, key = kzKey(x, dr);
    (KZ[key] = KZ[key] || kzCanvas(x, dr).then((cv) => cv.toDataURL('image/jpeg', 0.88))).then((u) => { if (im.isConnected) im.src = u; });
  });
}
function kzAct(a, v, el) {
  if (a === 'kzOpen') { sheet = { t: 'kz', v }; return true; }
  if (!sheet || sheet.t !== 'kz') return false;
  const x = kzItem(sheet.v); if (!x) return false; const dr = x.k === 'card' ? kzDraft(x) : null, ta = $('#kzRev'), ok = $('#kzOk');
  if (dr) { if (ta) dr.text = ta.value.trim().slice(0, 280); if (ok) dr.ok = ok.checked; }
  if (a === 'kzStar') { dr.stars = +v; return true; }
  if (a === 'kzNm') { dr.nm = v === 'ini' ? 'ini' : 'full'; return true; }
  if (a === 'kzSend') {
    if (!dr.stars) { toast('اختر عدد النجوم أولاً'); return false; }
    x.rev = { stars: dr.stars, text: dr.text, nm: dr.nm, ok: dr.ok, at: now() };
    send({ t: 'krev', id: x.id, stars: dr.stars, text: dr.text, nm: dr.nm, who: kzWho(x, dr.nm), ok: dr.ok }); save(); toast('وصل رأيك لأخصائيك، شكراً لك'); return true;
  }
  if (a === 'kzDl') {
    const land = x.k === 'cert', base = 'Zenha-' + (land ? 'Certificate' : 'Achievement') + '-' + dkey(new Date(x.at));       // اسم لاتيني: بعض المتصفحات تُسقط الأسماء العربية للملفات المنزّلة
    kzCanvas(x, dr).then((cv) => KitArt.save(cv, v, base, land)).then((r) => { if (r === 'pdf' || r === 'jpg') toast(r === 'pdf' ? 'نُزّلت الشهادة PDF' : 'نُزّلت الصورة'); });
    return false;
  }
  return false;
}
document.addEventListener('input', (e) => { const t = e.target; if (t && t.id === 'kzRev' && sheet && sheet.t === 'kz' && sheet.dr) sheet.dr.text = t.value.slice(0, 280); });
document.addEventListener('change', (e) => { const t = e.target; if (t && t.id === 'kzOk' && sheet && sheet.t === 'kz' && sheet.dr) sheet.dr.ok = t.checked; });
