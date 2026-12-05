// ================= 2.29 «زنها Pro»: ما يصل من أدوات «زنها» الجديدة + أدوات للأخصائي (طلب المالك 2026-12-05)
// 1) «ملخص قبل الزيارة»: في 30 ثانية — الالتزام، اتجاه الوزن، الوجبات اللي بتجوّعه، موجات الاشتهاء، أسئلته للمساعد، أسئلته للزيارة.
// 2) «بنك ردودي»: تكتب الرد مرة، فيصل كل عملائك ويرد عليهم مساعد الوجبة بكلامك أنت أولاً (رسالة faq).
// 3) «أسئلة عملائك»: كل ما سألوه لمساعد الوجبة، بلمسة يتحول لرد في البنك.
// 4) «رادار المواسم»: رمضان والعيدين بالتقويم الهجري — تنبيه قبلها بشهر لتجهيز الخطط.
// 5) «رسالة بلمسة»: من «من يحتاج اهتمامك» (منقطع، التزام منخفض، خرج عن النظام، متابعة مستحقة، جوع بعد وجبة) رسالة جاهزة بالمصري تفتح في محادثته.
function zsLogEx(p) {
  var e = p && p.ex, o = {}; if (!e || typeof e !== 'object') return null;
  if (Array.isArray(e.hg)) o.hg = e.hg.slice(0, 12).map(function (x) { return { m: String(x && x.m || '').slice(0, 30), v: ['1', '2', '3'].indexOf(String(x && x.v)) >= 0 ? String(x.v) : '' }; }).filter(function (x) { return x.m && x.v; });
  if (Array.isArray(e.cr)) o.cr = e.cr.slice(0, 10).map(function (x) { return { k: String(x && x.k || '').slice(0, 10), at: +(x && x.at) || 0, r: String(x && x.r || '').slice(0, 8), m: Math.min(600, +(x && x.m) || 0) }; });
  if (Array.isArray(e.qa)) o.qa = e.qa.slice(0, 12).map(function (x) { return { q: String(x && x.q || '').slice(0, 200), m: String(x && x.m || '').slice(0, 30), src: String(x && x.src || '').slice(0, 6), at: +(x && x.at) || 0 }; }).filter(function (x) { return x.q; });
  if (Array.isArray(e.wr)) o.wr = e.wr.slice(0, 8).map(function (x) { return String(x).slice(0, 40); });
  return o;
}
(function (f) { hxIn = function (c, p) {
  if (p && p.t === 'vq' && Array.isArray(p.list)) { c.hx.vq = p.list.slice(0, 15).map(function (x) { return { id: String(x && x.id || '').slice(0, 20), q: String(x && x.q || '').slice(0, 160), at: +(x && x.at) || 0 }; }).filter(function (x) { return x.q; }); return 0; }
  var r = f.apply(this, arguments);
  if (p && p.t === 'log' && c.hx && c.hx.logs && c.hx.logs[p.d]) { var ex = zsLogEx(p); if (ex) c.hx.logs[p.d].ex = ex; if (c.hx.faqSig !== zfSig()) zfSync(c); }
  return r;
}; })(hxIn);
// ---------- 1) ملخص قبل الزيارة
var ZS_CR = { sweet: 'حاجة حلوة', salty: 'مقرمش ومالح', fast: 'أكل سريع', drink: 'مشروب ساقع', other: 'حاجة تانية' }, ZS_SRC = { plan: 'من خطته', faq: 'من بنكك', ai: 'المساعد', dr: 'محتاج ردك', off: 'محتاج ردك' };
function zsBrief(c) {
  var x = c.hx || {}, logs = x.logs || {}, vis = ((c.med || {}).visits || []).map(function (v) { return v.d; }).filter(function (d) { return d && d < ciDay(0); }).sort(), from = vis.length ? vis[vis.length - 1] : ciDay(-14);
  if (from < ciDay(-30)) from = ciDay(-30);
  var ks = Object.keys(logs).filter(function (k) { return k > from; }).sort(), nd = Math.max(1, Math.round((new Date(ciDay(0) + 'T12:00') - new Date(from + 'T12:00')) / 864e5));
  var adh = ks.filter(function (k) { return logs[k].n; }).map(function (k) { return logs[k].done / logs[k].n; }), avg = adh.length ? Math.round(adh.reduce(function (s, v) { return s + v; }, 0) / adh.length * 100) : null;
  var hg = {}, cr = [], qa = [], wr = {}, off = 0;
  ks.forEach(function (k) { var l = logs[k], e = l.ex || {}, o = l.off || {}; if (o.sweets || o.out || o.extra || o.drinks) off++;
    (e.hg || []).forEach(function (h) { var z = hg[h.m] = hg[h.m] || { 1: 0, 2: 0, 3: 0 }; z[h.v]++; }); cr = cr.concat(e.cr || []); qa = qa.concat(e.qa || []); (e.wr || []).forEach(function (w) { wr[w] = (wr[w] || 0) + 1; }); });
  var W = ciWeights(c).filter(function (q) { return q.t >= new Date(from + 'T00:00').getTime(); }), dw = W.length > 1 ? Math.round((W[W.length - 1].w - W[0].w) * 10) / 10 : null;
  var hot = Object.keys(hg).map(function (m) { return [m, hg[m]]; }).filter(function (z) { return z[1][1] >= 2 || z[1][3] >= 2; });
  var crN = cr.length, crP = cr.filter(function (q) { return q.r === 'pass'; }).length, kc = {}, hr = {}; cr.forEach(function (q) { kc[q.k] = (kc[q.k] || 0) + 1; var h = new Date(q.at).getHours(); hr[h] = (hr[h] || 0) + 1; });
  var top = Object.keys(kc).sort(function (a, b) { return kc[b] - kc[a]; })[0], th = Object.keys(hr).sort(function (a, b) { return hr[b] - hr[a]; })[0];
  var vq = x.vq || [], li = function (t) { return '<li>' + t + '</li>'; }, rows = [];
  rows.push(li('📊 الالتزام: <b>' + (avg == null ? 'مفيش تسجيل' : avg + '%') + '</b> — سجّل ' + ks.length + ' من ' + nd + ' يوم' + (off ? ' • خرج عن النظام ' + off + ' أيام' : '')));
  if (dw != null) rows.push(li('⚖ الوزن: <b>' + (dw > 0 ? '+' : '') + num(dw) + ' كجم</b> من ' + num(W[0].w) + ' لـ ' + num(W[W.length - 1].w)));
  if (hot.length) rows.push(li('🍽 الشبع: ' + hot.map(function (z) { return (z[1][1] >= 2 ? 'جعان بعد <b>' + esc(z[0]) + '</b> ' + z[1][1] + ' مرات' : '') + (z[1][1] >= 2 && z[1][3] >= 2 ? ' و' : '') + (z[1][3] >= 2 ? (z[1][1] >= 2 ? '' : '') + '<b>' + esc(z[0]) + '</b> تقيلة عليه ' + z[1][3] + ' مرات' : ''); }).join(' • ') + ' ← راجع حصتها'));
  if (crN) rows.push(li('🌊 الاشتهاء: ' + crN + ' موجة، عدّى منها ' + crP + (top ? ' • أكتر حاجة: ' + esc(ZS_CR[top] || top) : '') + (th != null ? ' • غالباً حوالي الساعة ' + th : '')));
  var wk = Object.keys(wr); if (wk.length) rows.push(li('💧 لما الوزن طلع قال: ' + wk.map(function (w) { return esc(w) + (wr[w] > 1 ? ' ×' + wr[w] : ''); }).join('، ')));
  var qh = qa.slice(-6).reverse().map(function (q) { return '<li>' + esc(q.q) + ' <small class="zssrc s-' + esc(q.src) + '">' + esc((q.m ? q.m + ' • ' : '') + (ZS_SRC[q.src] || '')) + '</small> <button class="link sm" data-a="zfFrom" data-v="' + esc(q.q) + '">➕ رد في البنك</button></li>'; }).join('');
  return '<section class="ucard zsbr"><h3>🧭 ملخص قبل الزيارة <small class="small">من ' + wkDate(from) + '</small></h3><ul class="zsl">' + rows.join('') + '</ul>'
    + (vq.length ? '<div class="zsvq"><b>📝 أسئلته للزيارة (' + vq.length + ')</b><ol>' + vq.map(function (q) { return '<li>' + esc(q.q) + '</li>'; }).join('') + '</ol></div>' : '')
    + (qh ? '<div class="zsqa"><b>💬 سأل مساعد الوجبة</b><ul>' + qh + '</ul></div>' : '') + '</section>';
}
(function (f) { ciTab = function (c) { var h = f.apply(this, arguments); return c && c.hx ? h.replace('</section>', '</section>' + zsBrief(c)) : h; }; })(ciTab);
(function (f) { wkApptTab = function (c) { var h = f.apply(this, arguments); return c && c.hx ? h.replace('<div class="wktab">', '<div class="wktab">' + zsBrief(c)) : h; }; })(wkApptTab);
// ---------- 2) بنك ردودي + 3) أسئلة عملائك
function zfList() { return (HX.st && HX.st.faq) || []; }
function zfSig() { return JSON.stringify(zfList()); }
function zfSync(c) { if (!c || !c.hx || !c.hx.planV || typeof hxSend !== 'function') return Promise.resolve(); var sg = zfSig(); if (c.hx.faqSig === sg) return Promise.resolve(); c.hx.faqSig = sg; persist(c); return hxSend(c, { t: 'faq', list: zfList() }).catch(function () { c.hx.faqSig = ''; }); }
function zfSyncAll() { S.clients.forEach(function (c) { zfSync(c); }); }
function zfAsked() {
  var out = [], lim = ciDay(-14); S.clients.forEach(function (c) { var L = (c.hx || {}).logs || {}; Object.keys(L).forEach(function (k) { if (k < lim) return; ((L[k].ex || {}).qa || []).forEach(function (q) { out.push({ c: c, q: q }); }); }); });
  return out.sort(function (a, b) { return (b.q.at || 0) - (a.q.at || 0); }).slice(0, 12);
}
(function (f) { hxSetPage = function () {
  var h = f.apply(this, arguments), L = zfList(), A2 = zfAsked();
  return h + '<div class="ucard zfb" id="zfb"><h3>💬 بنك ردودي</h3><p class="small">اكتب الرد مرة واحدة على الأسئلة اللي بتتكرر، فيوصل كل عملائك في «زنها»: لما حد يسأل مساعد الوجبة سؤال شبهه يرد عليه بكلامك أنت أولاً (ويقول «رد أخصائيك»).</p>'
    + (L.length ? '<div class="zfl">' + L.map(function (x, i) { return '<div class="zfi"><div><b>' + esc(x.q) + '</b><p>' + esc(x.a) + '</p></div><button class="sec sm" data-a="zfDel" data-v="' + i + '" aria-label="حذف الرد">✕</button></div>'; }).join('') + '</div>' : '<p class="small">لسه مفيش ردود.</p>')
    + '<div class="zff"><label>السؤال<input id="zf_q" maxlength="120" placeholder="مثال: ينفع أشرب قهوة بعد الغدا؟"></label><label>ردك<textarea id="zf_a" rows="2" maxlength="400" placeholder="مثال: فنجان من غير سكر بعد الأكل بساعة مفيش مشكلة."></textarea></label><button data-a="zfAdd">＋ أضف للبنك</button></div>'
    + '<h4>أسئلة عملائك (آخر أسبوعين)</h4>' + (A2.length ? '<ul class="zfq">' + A2.map(function (z) { return '<li><span>' + esc(z.q.q) + ' <small class="small">' + esc((z.c.name || z.c.code) + (z.q.m ? ' • ' + z.q.m : '') + ' • ' + (ZS_SRC[z.q.src] || '')) + '</small></span><button class="sec sm" data-a="zfFrom" data-v="' + esc(z.q.q) + '">رد عليه</button></li>'; }).join('') + '</ul>' : '<p class="small">لما عملاؤك يسألوا مساعد الوجبة، أسئلتهم بتظهر هنا.</p>') + '</div>';
}; })(hxSetPage);
// ---------- 4) رادار المواسم (التقويم الهجري أم القرى من المتصفح)
function zsHijri(d) { try { var p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric' }).formatToParts(d), g = function (t) { return +((p.filter(function (x) { return x.type === t; })[0] || {}).value || 0); }; return [g('month'), g('day')]; } catch (e) { return [0, 0]; } }
function zsSeasons(from) {
  var t0 = from || new Date(), out = [], want = [[9, 1, 'رمضان', '🌙'], [10, 1, 'عيد الفطر', '🎉'], [12, 10, 'عيد الأضحى', '🐑']];
  for (var i = 0; i <= 60 && out.length < 3; i++) { var d = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i, 12), h = zsHijri(d); want.forEach(function (w) { if (h[0] === w[0] && h[1] === w[1] && !out.some(function (o) { return o.n === w[2]; })) out.push({ n: w[2], ic: w[3], days: i, d: d }); }); }
  return out;
}
(function (f) { wkItems = function () {
  var out = f.apply(this, arguments), hid = wkHidden(), act = S.clients.filter(function (c) { return c.plan && c.hx && c.hx.planV; }), today = ciDay(0);
  zsSeasons().filter(function (s) { return s.days <= 30; }).forEach(function (s) { var k = ':season:' + s.n + s.d.getFullYear(); if (!hid[k] && act.length) out.push({ c: null, pri: s.days <= 10 ? 1 : 2, ic: s.ic, txt: s.n + (s.days ? ' بعد ' + s.days + ' يوم' : ' النهارده') + ' — ' + act.length + ' عميل نشط ممكن يحتاج خطة ' + (s.n === 'رمضان' ? 'رمضانية (مواعيد الفطار والسحور)' : 'للأيام دي'), tab: 'zsSeason', key: k }); });
  S.clients.forEach(function (c) {
    var x = c.hx; if (!x) return; var L = x.logs || {}, cnt = {};
    Object.keys(L).filter(function (k) { return k >= ciDay(-7); }).forEach(function (k) { ((L[k].ex || {}).hg || []).forEach(function (h) { if (h.v === '1') cnt[h.m] = (cnt[h.m] || 0) + 1; }); });
    Object.keys(cnt).forEach(function (m) { var k = c.code + ':hg:' + m; if (cnt[m] >= 3 && !hid[k]) out.push({ c: c, pri: 2, ic: '🍽', txt: 'بيحس بجوع بعد ' + m + ' ' + cnt[m] + ' مرات الأسبوع ده — راجع حصتها', tab: 'ci', key: k }); });
    var vq = x.vq || [], soon = (c.appts || []).some(function (a) { return !a.st && a.d >= today && a.d <= ciDay(2); }), k2 = c.code + ':vq' + vq.length;
    if (vq.length && soon && !hid[k2]) out.push({ c: c, pri: 1, ic: '📝', txt: 'جهّز ' + vq.length + (vq.length === 1 ? ' سؤال' : ' أسئلة') + ' كتبهم للزيارة: «' + vq[0].q.slice(0, 50) + '»' + (vq.length > 1 ? '…' : ''), tab: 'appt', key: k2 });
  });
  return out.sort(function (a, b) { return a.pri - b.pri; });
}; })(wkItems);
// ---------- 5) رسالة بلمسة
var ZS_MSG = { quiet: 'أهلاً {n} 👋 وحشتنا! عامل إيه مع الخطة الأيام دي؟ لو في حاجة صعبة أو مش عاجباك قولّي ونعدّلها سوا.', low: '{n} شايف إن الأيام اللي فاتت كانت صعبة شوية، وده طبيعي 💙 إيه أكتر وجبة مش ماشية معاك؟ نلاقي لها حل سوا.',
  off: '{n} عاش إنك بتسجّل بصراحة 👏 خلينا نختار حاجة واحدة بس نركّز عليها الأسبوع ده. تحب نبدأ بأنهي وجبة؟', follow: 'أهلاً {n} 👋 بقالنا فترة ماتقابلناش. تحب نحجز متابعة الأسبوع ده؟ قولّي اليوم والوقت اللي يناسبوك.',
  hg: '{n} شفت إنك بتحس بجوع بعد {m}. قولّي أكتر: بتجوع بعدها بقد إيه؟ عشان أظبط لك الحصة.' };
function zsKind(key) { var k = String(key).split(':').slice(1).join(':'); return /^quiet/.test(k) ? ['quiet'] : /^low/.test(k) ? ['low'] : /^off/.test(k) ? ['off'] : /^follow/.test(k) ? ['follow'] : /^hg:/.test(k) ? ['hg', k.slice(3)] : null; }
(function (f) { wkToday = function () {
  return f.apply(this, arguments).replace(/<button class="sec sm wkx" data-a="wkHide" data-v="([^"]+)"/g, function (m, key) {
    var code = key.split(':')[0], c = S.clients.filter(function (x) { return x.code === code; })[0], k = zsKind(key.replace(/&amp;/g, '&'));
    return c && c.hx && k ? '<button class="sec sm zsmsg" data-a="zsMsg" data-v="' + esc(key) + '" title="رسالة جاهزة" aria-label="رسالة جاهزة لـ ' + esc(c.name || code) + '">✉️</button>' + m : m;
  });
}; })(wkToday);
Object.assign(A, {
  zfAdd: function () { if (!HX.st) { toast('فعّل «زنها» أولاً'); return; } var q = ($('#zf_q') || {}).value || '', a = ($('#zf_a') || {}).value || ''; q = q.trim(); a = a.trim(); if (q.length < 4 || a.length < 2) { toast('اكتب السؤال والرد'); return; }
    HX.st.faq = zfList().concat([{ q: q.slice(0, 120), a: a.slice(0, 400) }]).slice(-40); hxSave().then(function () { zfSyncAll(); toast('💬 اتضاف للبنك ووصل عملاءك في «زنها»'); main(); }); },
  zfDel: function (v) { if (!HX.st) return; var L = zfList().slice(); L.splice(+v, 1); HX.st.faq = L; hxSave().then(function () { zfSyncAll(); toast('اتشال من البنك'); main(); }); },
  zfFrom: function (v) { var go = function () { var q = $('#zf_q'); if (q) { q.value = v; var a = $('#zf_a'); if (a) a.focus(); var b = $('#zfb'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); } };
    if ($('#zf_q')) { go(); return; } var s = $('.rail [data-a="settings"]'); if (s) s.click(); setTimeout(function () { var t = $('[data-a="setTab"][data-v="hx"]'); if (t) t.click(); setTimeout(go, 120); }, 120); },
  zsSeason: function () { var s = zsSeasons()[0]; if (!s) return; var act = S.clients.filter(function (c) { return c.plan && c.hx && c.hx.planV; }); toast(s.ic + ' ' + s.n + ' بعد ' + s.days + ' يوم — العملاء النشطين: ' + act.slice(0, 8).map(function (c) { return c.name || c.code; }).join('، ') + (act.length > 8 ? '…' : '')); },
  zsMsg: function (v) { var code = String(v).split(':')[0], c = S.clients.filter(function (x) { return x.code === code; })[0], k = zsKind(v); if (!c || !k) return;
    var t = ZS_MSG[k[0]].replace('{n}', String(c.name || '').trim().split(/\s+/)[0] || '').replace('{m}', k[1] || 'الوجبة'); A.cfChat(code);
    setTimeout(function () { var i = $('#chIn'); if (i) { i.value = t; i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); } toast('✉️ الرسالة جاهزة — عدّل فيها لو حبيت وابعتها'); }, 250); }
});
window.ZS229 = { seasons: zsSeasons, brief: zsBrief, faq: zfList };
