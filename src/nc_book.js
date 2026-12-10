// ================= 2.61 Nutrition Coffee — قارئ الكتاب الجماعي
// PDF.js ‏(3.11، نسخة الموقع /vendor) يرسم الصفحة وطبقة النص الحقيقية. التظليل مربوط بإزاحة الحروف داخل نص الصفحة (s..e) مع نص الاقتباس للتحقق،
// فيرسم في نفس المكان عند كل الحاضرين مهما اختلف حجم الشاشة. تقليب الصفحة: طيّ حقيقي على Canvas (خط الطي = المنصِّف العمودي بين الركن ونقطة السحب،
// والوجه الخلفي يُرسم بانعكاس على خط الطي) مع ظلال، بالسحب من الحافة أو بالنقر أو بالأسهم. اتجاه الكتاب (يمين←يسار أو العكس) يُكتشف من نصه.
var NB = null;
var NB_COL = ['#F6D76B', '#9FD8C9', '#F4B3A6', '#B9C9F2'];
function ncTint(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return NB_COL[0]; var n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v = Math.round(v + (255 - v) * 0.5); return ('0' + v.toString(16)).slice(-2); }); return '#' + c.join('').toUpperCase(); }
function ncScript(src, test) { return test() ? Promise.resolve() : new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = function () { res(); }; s.onerror = function () { rej(new Error('تعذّر تحميل قارئ PDF')); }; document.head.appendChild(s); }); }
function ncVendor() { return location.protocol === 'file:' ? 'https://hessanu.ah6171317.workers.dev/vendor/' : '/vendor/'; }
function ncReduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
function ncBookMount(view) {
  var r = NR; if (!r) return;
  if (NB && NB.view === view && view.querySelector('.nreader')) { ncBookLayout(); return; }
  if (!NB || NB.room !== r.id) { if (NB && NB.doc) try { NB.doc.destroy(); } catch (e) { /* */ } NB = { room: r.id, doc: null, n: 0, cur: 1, txt: {}, img: {}, zoom: 1, two: null, dir: 'rtl', tok: 0, book: '' }; var last = ncLS('last'); if (last && last.id === r.id && last.page) NB.cur = last.page; }
  NB.view = view;
  if (!r.room.hasBook) return ncBookEmpty(view);
  view.innerHTML = '<div class="nreader"><div class="nrbar"><button type="button" class="nic" data-nc="bkToc" title="الفهرس">' + nci('toc') + '</button><button type="button" class="nic" data-nc="bkPrev" title="الصفحة السابقة">' + nci('next') + '</button><span class="pg"><input id="ncpg" inputmode="numeric" aria-label="رقم الصفحة"> / <span id="ncpn">…</span></span><button type="button" class="nic" data-nc="bkNext" title="الصفحة التالية">' + nci('prev') + '</button>'
    + '<span class="hide-m" style="opacity:.75;font-size:13px;margin-inline-start:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:280px">' + ncEsc(r.room.book || '') + '</span><div class="sp"></div>'
    + '<button type="button" class="nic" id="ncmark" data-nc="bkMark" title="علامة على الصفحة">' + nci('mark') + '</button><button type="button" class="nic hide-m" data-nc="bkZoom" data-v="-1" title="تصغير">' + '<b style="font-size:20px;line-height:1">−</b></button><button type="button" class="nic hide-m" data-nc="bkZoom" data-v="1" title="تكبير">' + nci('zin') + '</button><button type="button" class="nic hide-m" id="nctwo" data-nc="bkTwo" title="صفحة أو صفحتين">' + nci('book') + '</button>'
    + (r.me.host ? '<button type="button" class="nic hide-m" data-nc="bkUp" title="تغيير الكتاب">' + nci('upload') + '</button>' : '') + '</div>'
    + '<div class="nprog" id="ncprog"><div class="tr"></div><div class="fl"></div></div><div class="nbookwrap" id="ncbw"><div class="nlobby" style="color:#fff"><div><div class="ring" style="width:56px;height:56px"></div><p>بنفتح الكتاب…</p></div></div></div></div>';
  var pg = view.querySelector('#ncpg'); pg.addEventListener('change', function () { var v = parseInt(String(pg.value).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10); if (v) ncBookGo(v, 1); pg.blur(); });
  ncBookLoad();
}
function ncBookEmpty(view) {
  var r = NR; view.innerHTML = '<div class="nreader"><div class="nlobby"><div style="max-width:440px">' + '<svg viewBox="0 0 120 90" style="width:150px;margin:0 auto 14px;display:block" aria-hidden="true"><path d="M60 20C45 10 25 10 10 16v60c15-6 35-6 50 4 15-10 35-10 50-4V16C95 10 75 10 60 20z" fill="#FBF8F3" opacity=".12"/><path d="M60 20v60" stroke="#57C9B3" stroke-width="3" stroke-dasharray="4 5"/><circle cx="92" cy="22" r="12" fill="#E0533D"/><path d="M92 16v12M86 22h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
    + (r.me.host ? '<h2 style="font-family:var(--nc-head)">ارفع كتاب الجلسة</h2><p style="opacity:.75;margin:8px 0 18px">ملف PDF لحد ١٥٠ ميجا. هيظهر للحاضرين بس، وكل تظليل وتعليق هيتزامن لحظياً.</p><button type="button" class="nb teal" data-nc="bkUp">' + nci('upload') + ' اختار ملف PDF</button><p style="opacity:.55;font-size:12px;margin-top:10px">أو اسحبه وأفلته على الغرفة</p>'
      : '<h2 style="font-family:var(--nc-head)">لسه مفيش كتاب</h2><p style="opacity:.75;margin-top:8px">المضيف هيرفع الكتاب، وهيفتح هنا عندك تلقائياً.</p>') + '</div></div></div>';
}
function ncBookLoad() {
  var r = NR, tok = ++NB.tok, V = ncVendor();
  ncScript(V + 'pdf.min.js', function () { return !!window.pdfjsLib; }).then(function () {
    pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdf.worker.min.js';
    if (NB.doc && NB.book === r.room.book) return NB.doc;
    // 2.64: الصفحات بتتحمّل عند الحاجة (Range) بدل تنزيل الكتاب كله قبل أول صفحة
    return pdfjsLib.getDocument({ url: ncBase() + '/api/nc/room/' + r.id + '/book?v=' + encodeURIComponent((r.room.bookAt || '') + '') + (r.key ? '&k=' + r.key : ''), withCredentials: true, rangeChunkSize: 524288, disableAutoFetch: true, disableStream: true, isEvalSupported: false }).promise
      .catch(function (e) { throw new Error(e && e.status ? 'تعذّر تحميل الكتاب (' + e.status + ')' : 'تعذّر تحميل الكتاب. اتأكد من النت وجرب تاني.'); })
      .then(function (doc) { if (NB.doc) try { NB.doc.destroy(); } catch (e) { /* */ } NB.doc = doc; NB.book = r.room.book; NB.n = doc.numPages; NB.txt = {}; NB.img = {}; return ncBookDir().then(function () { return doc; }); });
  }).then(function () { if (tok !== NB.tok || !NB.view) return; NR.pages = NB.n; ncBookLayout(); }, function (e) {
    if (tok !== NB.tok) return; var w = NB.view && NB.view.querySelector('#ncbw'); if (w) w.innerHTML = '<div class="nlobby"><div><h2 style="font-family:var(--nc-head)">الكتاب مافتحش</h2><p style="opacity:.75;margin:8px 0 16px">' + ncEsc(e.message) + '</p><button type="button" class="nb" style="background:#fff !important;color:#172D43 !important" data-nc="bkRetry">حاول تاني</button></div></div>';
  });
}
function ncBookDir() {                                                 // اتجاه الكتاب من نص أول ٣ صفحات: عربي ⇐ يُقلَّب من اليسار لليمين
  var ps = []; for (var i = 1; i <= Math.min(3, NB.n); i++) ps.push(ncBookText(i));
  return Promise.all(ps).then(function (t) { var s = t.join(' '), ar = (s.match(/[؀-ۿ]/g) || []).length, la = (s.match(/[A-Za-z]/g) || []).length; NB.dir = ar >= la * 0.6 || (!ar && !la) ? 'rtl' : 'ltr'; });
}
function ncBookText(p) { if (NB.txt[p] != null) return Promise.resolve(NB.txt[p]); return NB.doc.getPage(p).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { NB.txt[p] = tc.items.map(function (it) { return it.str || ''; }).join(''); return NB.txt[p]; }); }
// ---------- التخطيط: صفحة أو صفحتين حسب المساحة، بالحجم الذي يملأ المكان
function ncBookLayout() {
  if (!NB || !NB.doc || !NB.view) return; var w = NB.view.querySelector('#ncbw'); if (!w) return;
  NB.doc.getPage(1).then(function (pg) {
    var vp = pg.getViewport({ scale: 1 }), ar = vp.height / vp.width, W = w.clientWidth - (innerWidth > 720 ? 120 : 24), H = w.clientHeight - 28;
    var two = NB.two != null ? NB.two : W > 900 && W / H > 1.1; if (innerWidth <= 720) two = false; NB.isTwo = two;
    // 2.68 الموبايل: الصفحة بعرض الشاشة (كارت ورق) وتتسكرول
    var pw = (innerWidth <= 720 ? W : Math.min(two ? W / 2 : W, H / ar)) * NB.zoom; NB.pw = Math.floor(pw); NB.ph = Math.floor(pw * ar); NB.edge = Math.max(22, Math.min(40, Math.round(NB.pw * 0.06)));      // شريط رفيع على الحافة الخارجية فقط، فبداية السطر العربي تفضل قابلة للتحديد
    if (two && NB.cur % 2 === 0) NB.cur--; NB.cur = Math.max(1, Math.min(NB.n, NB.cur)); NB.img = {}; ncBookShow();
  });
}
function ncBookVis() { return NB.isTwo ? [NB.cur, NB.cur + 1].filter(function (p) { return p <= NB.n; }) : [NB.cur]; }
function ncBookShow() {
  var w = NB.view.querySelector('#ncbw'); if (!w) return; var vis = ncBookVis(), order = NB.dir === 'rtl' ? vis.slice().reverse() : vis, tok = ++NB.tok;
  if (NB.isTwo && vis.length === 1) order = NB.dir === 'rtl' ? [vis[0], null] : [null, vis[0]];
  var fw = NB.zoom > 1 || innerWidth <= 720; w.style.overflow = fw ? 'auto' : ''; w.style.placeItems = fw ? 'start center' : '';
  w.innerHTML = '<div class="nspread' + (NB.isTwo ? '' : ' single') + '" id="ncsp" style="width:' + (NB.pw * (NB.isTwo ? 2 : 1)) + 'px;height:' + NB.ph + 'px">' + order.map(function (p) { return p ? '<div class="npage" data-p="' + p + '" style="width:' + NB.pw + 'px;height:' + NB.ph + 'px"><div class="ph">ص ' + ncAr(p) + '</div></div>' : '<div class="npage" style="width:' + NB.pw + 'px;height:' + NB.ph + 'px;background:transparent"></div>'; }).join('')
    + '<div class="nedge" data-e="l" title="اسحب لتقليب الصفحة" style="left:0;width:' + NB.edge + 'px;--dir:270deg"></div><div class="nedge" data-e="r" title="اسحب لتقليب الصفحة" style="right:0;width:' + NB.edge + 'px;--dir:90deg"></div></div>'
    + '<button type="button" class="nflip" data-nc="bkSide" data-v="l" style="left:12px" aria-label="' + (NB.dir === 'rtl' ? 'التالية' : 'السابقة') + '">' + nci('back').replace('class="ni"', 'class="ni" style="transform:scaleX(-1)"') + '</button><button type="button" class="nflip" data-nc="bkSide" data-v="r" style="right:12px" aria-label="' + (NB.dir === 'rtl' ? 'السابقة' : 'التالية') + '">' + nci('back') + '</button><canvas class="ncurl" id="nccurl"></canvas>';
  vis.forEach(function (p) { ncBookRender(p, w.querySelector('.npage[data-p="' + p + '"]'), tok); });
  ncBookBar(); ncBookEdges(); ncBookSelBind(); ncBookPrefetch();
}
function ncBookRender(p, el, tok) {
  return NB.doc.getPage(p).then(function (pg) {
    if (tok !== NB.tok) return; var s = NB.pw / pg.getViewport({ scale: 1 }).width, vp = pg.getViewport({ scale: s }), dpr = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas');
    c.className = 'pc'; c.width = Math.floor(vp.width * dpr); c.height = Math.floor(vp.height * dpr);
    return pg.render({ canvasContext: c.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise.then(function () {
      if (tok !== NB.tok) return; NB.img[p] = c; el.innerHTML = ''; el.appendChild(c);
      var tl = document.createElement('div'); tl.className = 'tl'; tl.style.setProperty('--scale-factor', s); el.appendChild(tl);
      el.insertAdjacentHTML('beforeend', '<div class="hll"></div><div class="pins"></div><div class="curs"></div>');
      return pg.getTextContent().then(function (tc) { var divs = []; NB.txt[p] = tc.items.map(function (it) { return it.str || ''; }).join('');
        return pdfjsLib.renderTextLayer({ textContentSource: tc, container: tl, viewport: vp, textDivs: divs }).promise.then(function () {
          tl._divs = divs; tl._st = []; var acc = 0; divs.forEach(function (d) { tl._st.push(acc); acc += d.textContent.length; }); tl._len = acc; tl._p = p; ncBookPaint(p); }); });
    });
  })['catch'](function () { /* إلغاء رسم قديم */ });
}
function ncBookPrefetch() { var ps = NB.isTwo ? [NB.cur + 2, NB.cur + 3, NB.cur - 1, NB.cur - 2] : [NB.cur + 1, NB.cur - 1]; ps.forEach(function (p) { if (p >= 1 && p <= NB.n && !NB.img[p]) ncBookImg(p); }); }
function ncBookImg(p) {                                                // صورة صفحة خارج الشاشة لاستعمالها في التقليب
  if (!p || p < 1 || p > NB.n) return Promise.resolve(null); if (NB.img[p]) return Promise.resolve(NB.img[p]); var pw = NB.pw;
  return NB.doc.getPage(p).then(function (pg) { var s = pw / pg.getViewport({ scale: 1 }).width, vp = pg.getViewport({ scale: s }), c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { if (NB.pw === pw) NB.img[p] = c; return c; }); })['catch'](function () { return null; });
}
// ---------- الشريط والتقدم ومواقع الزملاء
function ncBookBar() {
  if (!NB || !NB.view) return; var v = NB.view, vis = ncBookVis(), pg = v.querySelector('#ncpg'); if (pg && document.activeElement !== pg) pg.value = ncAr(vis.join('–'));
  var pn = v.querySelector('#ncpn'); if (pn) pn.textContent = ncAr(NB.n);
  var mk = v.querySelector('#ncmark'); if (mk) mk.classList.toggle('on', vis.some(function (p) { return ncBookMarkOf(p); }));
  var two = v.querySelector('#nctwo'); if (two) two.classList.toggle('on', !!NB.isTwo);
  ncBookPeers();
}
function ncBookPeers() {
  if (!NB || !NB.view || !NB.n) return; var pr = NB.view.querySelector('#ncprog'); if (!pr) return; var r = NR, pct = function (p) { return NB.n > 1 ? (p - 1) / (NB.n - 1) * 100 : 0; };
  var h = '<div class="tr"></div><div class="fl" style="width:' + pct(ncBookVis().slice(-1)[0]) + '%"></div>';
  var seen = {}; Object.keys(r.hls).forEach(function (k) { var x = r.hls[k]; if (x.p && !seen[x.p]) { seen[x.p] = 1; h += '<span class="mk" style="inset-inline-start:' + pct(x.p) + '%;' + (x.k === 'mark' ? 'background:#E0533D' : '') + '"></span>'; } });
  Object.keys(r.peers).forEach(function (k) { var p = r.peers[k]; if (k === r.me.id || p.mode !== 'book' || !p.page) return; h += '<button type="button" class="who" data-nc="goto" data-v="' + p.page + '" style="inset-inline-start:' + pct(p.page) + '%;background:' + ncEsc(p.color) + ' !important" title="' + ncEsc(p.name) + ' • ص ' + ncAr(p.page) + '" aria-label="روح لصفحة ' + ncEsc(p.name) + '"></button>'; });
  pr.innerHTML = h;
}
// ---------- التنقل
function ncBookGo(p, user, noAnim) {
  if (!NB || !NB.doc) { if (NB) NB.cur = p; return; } p = Math.max(1, Math.min(NB.n, p | 0)); if (NB.isTwo && p % 2 === 0) p--; if (p === NB.cur) return ncBookBar();
  var fwd = p > NB.cur, near = Math.abs(p - NB.cur) <= (NB.isTwo ? 2 : 1);
  var done = function () { NB.cur = p; ncBookShow(); ncBookMoved(user); };
  if (near && !noAnim && !ncReduced()) ncCurlAuto(fwd, done); else done();
}
function ncBookMoved(user) {
  var r = NR; r.page = NB.cur; ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: r.mode, page: r.page }); ncLS('last', { id: r.id, key: r.key, title: r.room.title, host: r.room.host, at: Date.now(), mode: 'book', page: r.page, pages: NB.n });
  if (user && (r.me.host || r.state.presenter === r.me.id) && r.state.follow) ncSend({ t: 'st', page: NB.cur });
  else if (user && r.state.follow && r.follow && !r.me.host && r.state.presenter !== r.me.id) { r.follow = false; ncTopUi(); ncToast('بتقرا لوحدك دلوقتي', '', ['ارجع للمقدّم', function () { NCA.follow(); }]); }
}
function ncBookStep(d) { if (!NB || !NB.doc) return; var s = NB.isTwo ? 2 : 1, t = NB.cur + d * s; if (t < 1 || t > NB.n) return; ncBookGo(t, 1); }
function ncBookFollow() { var r = NR; if (!NB || !r.follow || !r.state.follow || r.me.host || r.state.presenter === r.me.id) return; if (r.state.page && r.mode === 'book') ncBookGo(r.state.page, 0); else if (r.state.page) NB.cur = r.state.page; }
function ncBookKey(e) {
  var k = e.key, rtl = NB && NB.dir === 'rtl';
  if (k === 'ArrowLeft') { e.preventDefault(); ncBookStep(rtl ? 1 : -1); } else if (k === 'ArrowRight') { e.preventDefault(); ncBookStep(rtl ? -1 : 1); }
  else if (k === 'PageDown' || k === ' ') { e.preventDefault(); ncBookStep(1); } else if (k === 'PageUp') { e.preventDefault(); ncBookStep(-1); }
  else if (k === 'b' || k === 'B') NCA.bkMark();
}
// ---------- التظليل والتعليقات والعلامات (مرسومة من الإزاحات على طبقة النص)
function ncBookTl(p) { var e = NB && NB.view && NB.view.querySelector('.npage[data-p="' + p + '"] .tl'); return e && e._divs ? e : null; }
function ncRangeOf(tl, s, e) {
  var st = tl._st, d = tl._divs, rg = document.createRange(), i, a = -1, b = -1; if (!d.length) return null;
  for (i = 0; i < d.length; i++) { var L = d[i].textContent.length; if (a < 0 && s < st[i] + L) a = i; if (e <= st[i] + L) { b = i; break; } } if (a < 0) return null; if (b < 0) b = d.length - 1;
  var na = d[a].firstChild || d[a], nb = d[b].firstChild || d[b]; try { rg.setStart(na, Math.max(0, Math.min(s - st[a], (na.textContent || '').length))); rg.setEnd(nb, Math.max(0, Math.min(e - st[b], (nb.textContent || '').length))); } catch (er) { return null; } return rg;
}
function ncOffOf(tl, node, off) {
  var d = tl._divs, i; if (node.nodeType === 3) { i = d.indexOf(node.parentNode); return i < 0 ? -1 : tl._st[i] + off; }
  i = d.indexOf(node); if (i >= 0) return tl._st[i] + (off > 0 ? d[i].textContent.length : 0);
  if (node === tl) { var ch = tl.childNodes[off]; while (ch && d.indexOf(ch) < 0) ch = ch.nextSibling; return ch ? tl._st[d.indexOf(ch)] : tl._len; } return -1;
}
function ncAnchor(tl, h) {                                             // الإزاحة الأصلية، وإن تغيّر النص نبحث عن الاقتباس نفسه
  var t = tl._divs.map(function (d) { return d.textContent; }).join(''); if (t.slice(h.s, h.e) === h.q || !h.q) return [h.s, h.e];
  var i = t.indexOf(h.q); if (i >= 0) return [i, i + h.q.length]; var q = h.q.slice(0, 40); i = q.length > 8 ? t.indexOf(q) : -1; return i >= 0 ? [i, Math.min(t.length, i + h.q.length)] : [h.s, h.e];
}
function ncBookPaint(p) {
  var el = NB && NB.view && NB.view.querySelector('.npage[data-p="' + p + '"]'), tl = ncBookTl(p); if (!el || !tl) return; var r = NR, L = el.querySelector('.hll'), P = el.querySelector('.pins'), box = el.getBoundingClientRect(), hh = '', ph = '', n = 0;
  var old = el.querySelector('.mark'); if (old) old.remove(); if (ncBookMarkOf(p)) el.insertAdjacentHTML('beforeend', '<span class="mark" title="علامة ' + ncEsc(ncBookMarkOf(p).name) + '"></span>');
  Object.keys(r.hls).map(function (k) { return r.hls[k]; }).filter(function (h) { return h.p === p && h.k !== 'mark'; }).sort(function (a, b) { return a.s - b.s; }).forEach(function (h) {
    var se = ncAnchor(tl, h), rg = ncRangeOf(tl, se[0], se[1]); if (!rg) return; var rs = [].filter.call(rg.getClientRects(), function (q) { return q.width > 1 && q.height > 2; }), last = null;
    rs.forEach(function (q) { last = q; hh += '<i data-h="' + h.id + '" style="left:' + (q.left - box.left) + 'px;top:' + (q.top - box.top) + 'px;width:' + q.width + 'px;height:' + q.height + 'px;background:' + ncEsc(h.col) + '"></i>'; });
    if (h.k === 'hl' && rs.length && h.name) { var f0 = rs[0]; ph += '<span class="who" style="top:' + (f0.top - box.top - 2) + 'px;background:' + ncEsc(h.color || '#287E91') + ' !important">' + ncEsc(h.by === r.me.id ? 'انت' : ncFirst(h.name)) + '</span>'; }
    if ((h.txt || (h.rep && h.rep.length) || h.k === 'note') && rs.length) { n++; var f = rs[0]; ph += '<button type="button" class="pin" data-nc="bkNote" data-v="' + h.id + '" style="left:' + (f.left - box.left + (NB.dir === 'rtl' ? f.width : 0)) + 'px;top:' + (f.top - box.top) + 'px;background:' + ncEsc(h.color) + ' !important" title="' + ncEsc(h.name + ': ' + (h.txt || '')) + '">' + (h.rep && h.rep.length ? ncAr(h.rep.length + 1) : '💬') + '</button>'; }
  });
  L.innerHTML = hh; P.innerHTML = ph;
}
function ncBookHls() { if (!NB || !NB.view) return; ncBookVis().forEach(ncBookPaint); ncBookBar(); }
function ncBookMarkOf(p) { var r = NR, k; for (k in r.hls) if (r.hls[k].k === 'mark' && r.hls[k].p === p) return r.hls[k]; return null; }
function ncBookFlash(id) { var is = NB && NB.view ? NB.view.querySelectorAll('.hll i[data-h="' + id + '"]') : []; [].forEach.call(is, function (i) { i.classList.remove('flash'); void i.offsetWidth; i.classList.add('flash'); }); }
function ncHlId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
// ---------- شريط التحديد
function ncBookSelBind() {
  var w = NB.view.querySelector('#ncbw'); if (!w || w._sb) return; w._sb = 1;
  var chk = function () { clearTimeout(NB.st); NB.st = setTimeout(ncBookSel, 220); };
  w.addEventListener('pointerdown', function (e) { var tl = e.target.closest && e.target.closest('.tl'); if (tl) { tl.classList.add('selecting'); NB.selTl = tl; } });      // نفس حيلة عارض PDF.js: endOfContent يغطي الطبقة أثناء السحب فالتحديد مايقفش بين السطور
  document.addEventListener('pointerup', function () { if (NB && NB.selTl) { NB.selTl.classList.remove('selecting'); NB.selTl = null; } });
  w.addEventListener('pointerup', chk); w.addEventListener('keyup', chk);
  if (!NB.sc) { NB.sc = chk; document.addEventListener('selectionchange', function () { if (NB && NB.sc && NR && NR.mode === 'book') NB.sc(); }); }
  w.addEventListener('pointermove', ncBookCur);
}
function ncBookSel() {
  if (!NB || !NB.view) return; var s = getSelection(), old = NB.view.querySelector('.nsel');
  if (!s || s.isCollapsed || !s.rangeCount) { if (old && !old.contains(document.activeElement)) old.remove(); return; }
  var rg = s.getRangeAt(0), sn = rg.startContainer.nodeType === 3 ? rg.startContainer.parentNode : rg.startContainer, tl = sn.closest && sn.closest('.tl'); if (!tl || !tl._divs || !NB.view.contains(tl)) return;
  var a = ncOffOf(tl, rg.startContainer, rg.startOffset), en = rg.endContainer.nodeType === 3 ? rg.endContainer.parentNode : rg.endContainer, e = en.closest && en.closest('.tl') === tl ? ncOffOf(tl, rg.endContainer, rg.endOffset) : tl._len;
  if (a < 0 || e <= a) return; var txt = tl._divs.map(function (d) { return d.textContent; }).join('').slice(a, e).replace(/\s+/g, ' ').trim(); if (txt.length < 2) return;
  NB.sel = { p: tl._p, s: a, e: e, q: txt.slice(0, 600) }; var b = rg.getBoundingClientRect(), wb = NB.view.querySelector('.nreader').getBoundingClientRect(), r = NR, canNote = r.room.perms.note === 'all' || r.me.host;
  if (old) old.remove(); var d = document.createElement('div'); d.className = 'nsel'; d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', 'أدوات النص المحدد');
  var my = ncTint(r.me.color);                                            // 2.68 كل واحد بيظلل بلونه (نفس لون دايرته في صف الحاضرين)
  d.innerHTML = (canNote ? '<button type="button" class="mine" data-nc="bkHl" data-v="' + my + '"><i style="background:' + my + ' !important;border-color:' + ncEsc(r.me.color) + ' !important"></i>ظلل</button>' + NB_COL.map(function (c, i) { return '<button type="button" class="sw alt" style="background:' + c + ' !important" data-nc="bkHl" data-v="' + c + '" aria-label="ظلل باللون ' + (i + 1) + '"></button>'; }).join('') + '<span class="div"></span><button type="button" data-nc="bkCom">' + nci('note') + ' علّق</button>' : '')
    + (r.room.perms.ai ? '<button type="button" class="ai" data-nc="bkAsk">' + nci('spark') + ' اسأل Nutrition AI</button>' : '') + '<button type="button" data-nc="bkChat">' + nci('chat') + ' للمحادثة</button><button type="button" data-nc="bkCopy" aria-label="نسخ">' + nci('copy') + ' نسخ</button>';
  NB.view.querySelector('.nreader').appendChild(d); var x = b.left + b.width / 2 - wb.left, y = b.top - wb.top - d.offsetHeight - 10;
  d.style.left = Math.max(8, Math.min(wb.width - d.offsetWidth - 8, x - d.offsetWidth / 2)) + 'px'; d.style.top = (y < 8 ? b.bottom - wb.top + 10 : y) + 'px';
}
function ncSelDone() { var d = NB && NB.view && NB.view.querySelector('.nsel'); if (d) d.remove(); try { getSelection().removeAllRanges(); } catch (e) { /* */ } }
function ncNoteForm(h, isNew) {                                       // نافذة التعليق: نص التعليق + الردود (كل الحاضرين يقدروا يردوا)
  var r = NR, old = NB.view.querySelector('.nnoteform'); if (old) old.remove(); var mine = !h.by || h.by === r.me.id || r.me.host, f = document.createElement('div'); f.className = 'nnoteform'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'تعليق');
  f.innerHTML = '<blockquote>«' + ncEsc(h.q) + '»</blockquote>' + (isNew || (mine && !h.txt) ? '<textarea class="nin" rows="3" maxlength="2000" placeholder="تعليقك على الجملة دي…" style="width:100%"></textarea>' : '<div style="display:flex;gap:8px;align-items:flex-start">' + ncAv(h.name, h.color) + '<div><b style="font-size:13px">' + ncEsc(h.name) + '</b><p style="margin:2px 0">' + ncEsc(h.txt || 'ظلّل الجملة دي') + '</p></div></div>')
    + (h.rep && h.rep.length ? '<div class="rep">' + h.rep.map(function (x) { return '<p><b style="color:' + ncEsc(x.color) + '">' + ncEsc(x.name) + ':</b> ' + ncEsc(x.txt) + '</p>'; }).join('') + '</div>' : '')
    + (isNew ? '' : '<input class="nin rp" maxlength="600" placeholder="رد…" style="width:100%;margin-top:8px">') + '<div style="display:flex;gap:6px;margin-top:10px"><button type="button" class="nb teal sm go">' + (isNew ? 'احفظ التعليق' : 'ابعت') + '</button>' + (!isNew && mine ? '<button type="button" class="nb ghost sm del">امسح</button>' : '') + '<div style="flex:1"></div><button type="button" class="nb ghost sm x">إلغاء</button></div>';
  var rd = NB.view.querySelector('.nreader'), wb = rd.getBoundingClientRect(), pin = NB.view.querySelector('.hll i[data-h="' + h.id + '"]'), pb = pin ? pin.getBoundingClientRect() : { left: wb.left + wb.width / 2, bottom: wb.top + 120 };
  rd.appendChild(f); f.style.left = Math.max(8, Math.min(wb.width - f.offsetWidth - 8, pb.left - wb.left - 40)) + 'px'; f.style.top = Math.min(wb.height - f.offsetHeight - 8, pb.bottom - wb.top + 10) + 'px';
  var ta = f.querySelector('textarea,.rp'); if (ta) ta.focus();
  f.querySelector('.x').onclick = function () { f.remove(); };
  f.querySelector('.go').onclick = function () { var v = (ta && ta.value || '').trim(); if (!v) return ta && ta.focus(); var n = Object.assign({}, h);
    if (isNew || ta.tagName === 'TEXTAREA') { n.txt = v; n.k = 'note'; } else n.rep = (h.rep || []).concat([{ name: r.me.name, txt: v, ts: Date.now(), color: r.me.color }]);
    ncSend({ t: 'hl', op: 'put', id: n.id, v: n }); f.remove(); };
  var de = f.querySelector('.del'); if (de) de.onclick = function () { ncSend({ t: 'hl', op: 'del', id: h.id }); f.remove(); };
  if (ta && ta.classList.contains('rp')) ta.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); f.querySelector('.go').click(); } });
}
// ---------- الفهرس من الملف نفسه (getOutline)، وإن لم يوجد: الصفحات اللي عليها تظليل
function ncBookToc() {
  var rd = NB.view.querySelector('.nreader'), old = rd.querySelector('.ntoc'); if (old) return old.remove(); var d = document.createElement('div'); d.className = 'ntoc'; d.innerHTML = '<h3>الفهرس</h3><div class="l"><div class="nthink" style="padding:12px"><i><b></b><b></b><b></b></i> بنقرا الفهرس…</div></div>'; rd.appendChild(d);
  NB.doc.getOutline().then(function (o) {
    var out = [], walk = function (items, lv) { (items || []).forEach(function (it) { if (out.length < 300) { out.push({ t: it.title, lv: lv, dest: it.dest }); walk(it.items, lv + 1); } }); }; walk(o, 0);
    return Promise.all(out.map(function (x) { var dp = typeof x.dest === 'string' ? NB.doc.getDestination(x.dest) : Promise.resolve(x.dest); return dp.then(function (dd) { return dd && dd[0] ? NB.doc.getPageIndex(dd[0]).then(function (i) { x.p = i + 1; }) : null; })['catch'](function () { /* */ }); })).then(function () { return out.filter(function (x) { return x.p; }); });
  }).then(function (L) {
    var r = NR, H = {}; Object.keys(r.hls).forEach(function (k) { var p = r.hls[k].p; H[p] = (H[p] || 0) + 1; }); var cur = ncBookVis();
    var h = L.length ? L.map(function (x) { return '<button type="button" class="lv' + Math.min(2, x.lv) + (cur.indexOf(x.p) >= 0 ? ' on' : '') + '" data-nc="bkTo" data-v="' + x.p + '">' + ncEsc(x.t) + '<small>' + ncAr(x.p) + '</small></button>'; }).join('') : '<p style="padding:0 12px 10px;color:var(--nc-mut);font-size:13px">الملف ده مالوش فهرس داخلي.</p>';
    var hp = Object.keys(H).sort(function (a, b) { return a - b; }); if (hp.length) h += '<h3 style="font-size:15px;padding:14px 12px 6px">صفحات فيها تظليل</h3>' + hp.map(function (p) { return '<button type="button" data-nc="bkTo" data-v="' + p + '">' + nci('hl') + ' صفحة ' + ncAr(p) + '<small>' + ncAr(H[p]) + '</small></button>'; }).join('');
    d.querySelector('.l').innerHTML = h;
  });
}
// ---------- المؤشرات الحية على الصفحات
function ncBookCur(e) {
  var t = Date.now(); if (t - (NB.ct || 0) < 60) return; NB.ct = t; var pg = e.target.closest && e.target.closest('.npage[data-p]'); if (!pg) return; var b = pg.getBoundingClientRect();
  ncSend({ t: 'cur', c: 'book', p: +pg.getAttribute('data-p'), x: Math.round((e.clientX - b.left) / b.width * 1000) / 1000, y: Math.round((e.clientY - b.top) / b.height * 1000) / 1000 });
}
function ncCursor(x) {
  if (x.t === 'sel' || x.c === 'board') { if (typeof ncBoardCursor === 'function') ncBoardCursor(x); return; }
  var r = NR, p = r.peers[x.id]; if (!p || !NB || !NB.view) return; var old = NB.view.querySelector('.ncur[data-id="' + x.id + '"]'), host = NB.view.querySelector('.npage[data-p="' + x.p + '"] .curs');
  if (!host) { if (old) old.remove(); return; } if (!old || old.parentNode !== host) { if (old) old.remove(); old = document.createElement('div'); old.className = 'ncur'; old.setAttribute('data-id', x.id); old.innerHTML = '<svg viewBox="0 0 18 18"><path d="M2 2l5 14 2-6 6-2z" fill="' + ncEsc(p.color) + '" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span style="background:' + ncEsc(p.color) + '">' + ncEsc(p.name) + '</span>'; host.appendChild(old); }
  old.style.transform = 'translate(' + (x.x * host.clientWidth) + 'px,' + (x.y * host.clientHeight) + 'px)'; clearTimeout(old._t); old.style.opacity = 1; old._t = setTimeout(function () { old.style.opacity = 0; }, 4000);
}
function ncCursorGone(id) { [].forEach.call(document.querySelectorAll('#nc .ncur[data-id="' + id + '"]'), function (c) { c.remove(); }); if (typeof ncBoardCursor === 'function') ncBoardCursor({ t: 'gone', id: id }); }
// ---------- طيّ الصفحة (Page Curl) بالسحب والنقر
function ncCurlSetup(fwd) {                                            // يحدد الصفحة اللي بتتقلب وإطار الإحداثيات (معكوس لو الصفحة على الشمال)
  var sp = NB.view.querySelector('#ncsp'), cv = NB.view.querySelector('#nccurl'), w = NB.view.querySelector('#ncbw'); if (!sp || !cv) return null;
  var two = NB.isTwo, rtl = NB.dir === 'rtl', c = NB.cur, front, back, under, leftSide;
  if (fwd) { if ((two ? c + 2 : c + 1) > NB.n) return null; if (two) { front = c + 1 <= NB.n ? c + 1 : null; back = c + 2; under = c + 3; leftSide = rtl; } else { front = c; back = 0; under = c + 1; leftSide = rtl; } }
  else { if (c <= 1) return null; if (two) { front = c; back = c - 1; under = c - 2; leftSide = !rtl; } else { front = c; back = 0; under = c - 1; leftSide = !rtl; } }
  var wb = w.getBoundingClientRect(), sb = sp.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = wb.width * dpr; cv.height = wb.height * dpr; cv.style.width = wb.width + 'px'; cv.style.height = wb.height + 'px';
  var S = { cv: cv, x: cv.getContext('2d'), dpr: dpr, ox: sb.left - wb.left + w.scrollLeft * 0, oy: sb.top - wb.top, pw: NB.pw, ph: NB.ph, W: NB.pw * (two ? 2 : 1), sx: two ? NB.pw : 0, mir: leftSide, fwd: fwd, front: front, back: back, under: under, wb: wb };
  if (!two) S.mir = fwd ? rtl : !rtl;
  return Promise.all([ncBookImg(front), ncBookImg(back), ncBookImg(under)]).then(function (im) { S.fi = im[0]; S.bi = im[1]; S.ui = im[2]; return S; });
}
function ncCurlDraw(S, D, top) {
  var x = S.x, pw = S.pw, ph = S.ph, sx = S.sx, C = { x: sx + pw, y: top ? 0 : ph }; x.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); x.clearRect(0, 0, S.cv.width, S.cv.height);
  x.translate(S.ox, S.oy); if (S.mir) x.transform(-1, 0, 0, 1, S.W, 0);
  var Sp = { x: sx, y: C.y }, dx = D.x - Sp.x, dy = D.y - Sp.y, dd = Math.sqrt(dx * dx + dy * dy); if (dd > pw) { D = { x: Sp.x + dx / dd * pw, y: Sp.y + dy / dd * pw }; }
  var So = { x: sx, y: ph - C.y }, ex = D.x - So.x, ey = D.y - So.y, de = Math.sqrt(ex * ex + ey * ey), dg = Math.sqrt(pw * pw + ph * ph); if (de > dg) D = { x: So.x + ex / de * dg, y: So.y + ey / de * dg };
  var vx = C.x - D.x, vy = C.y - D.y, L = Math.sqrt(vx * vx + vy * vy); if (L < 0.5) return; var nx = vx / L, ny = vy / L, M = { x: (C.x + D.x) / 2, y: (C.y + D.y) / 2 }, k = M.x * nx + M.y * ny;
  var rect = [{ x: sx, y: 0 }, { x: sx + pw, y: 0 }, { x: sx + pw, y: ph }, { x: sx, y: ph }], lift = ncClipPoly(rect, M, nx, ny); if (lift.length < 3) return;
  var path = function (pts) { x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.closePath(); };
  // ١) الصفحة اللي تحت (تظهر مكان الجزء المرفوع) + ظل الطي عليها
  var img = function (I, flip) { x.save(); if (flip) x.transform(-1, 0, 0, 1, 2 * sx + pw, 0); x.drawImage(I, sx, 0, pw, ph); x.restore(); };
  x.save(); path(lift); x.clip(); if (S.ui) img(S.ui, S.mir); else { x.fillStyle = '#F4EEE6'; x.fillRect(sx, 0, pw, ph); }
  var g = x.createLinearGradient(M.x, M.y, M.x + nx * Math.min(L, 120), M.y + ny * Math.min(L, 120)); g.addColorStop(0, 'rgba(20,16,12,.42)'); g.addColorStop(1, 'rgba(20,16,12,0)'); x.fillStyle = g; x.fillRect(sx - pw, -ph, pw * 3, ph * 3); x.restore();
  // ٢) الوجه الخلفي للصفحة المطوية: انعكاس على خط الطي ∘ قلب أفقي للصورة
  var a = 1 - 2 * nx * nx, b = -2 * nx * ny, d = 1 - 2 * ny * ny, e = 2 * k * nx, f = 2 * k * ny;
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 22; x.transform(a, b, b, d, e, f); path(lift); x.fillStyle = '#FBF8F3'; x.fill(); x.shadowColor = 'transparent'; x.clip();
  if (S.bi) img(S.bi, !S.mir); else if (S.fi) { x.globalAlpha = 0.16; img(S.fi, !S.mir); x.globalAlpha = 1; }
  var g2 = x.createLinearGradient(M.x, M.y, M.x + nx * Math.min(L, 90), M.y + ny * Math.min(L, 90)); g2.addColorStop(0, 'rgba(255,255,255,.35)'); g2.addColorStop(0.25, 'rgba(0,0,0,.06)'); g2.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g2; x.fillRect(sx - pw * 2, -ph * 2, pw * 5, ph * 5); x.restore();
}
function ncClipPoly(P, M, nx, ny) { var out = [], i, n = P.length, side = function (p) { return (p.x - M.x) * nx + (p.y - M.y) * ny; }; for (i = 0; i < n; i++) { var A = P[i], B = P[(i + 1) % n], sa = side(A), sb = side(B); if (sa >= 0) out.push(A); if ((sa >= 0) !== (sb >= 0)) { var t = sa / (sa - sb); out.push({ x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t }); } } return out; }
function ncCurlClear(S) { if (S && S.x) { S.x.setTransform(1, 0, 0, 1, 0, 0); S.x.clearRect(0, 0, S.cv.width, S.cv.height); } }
function ncCurlAnim(S, from, to, top, ms, done) { var t0 = performance.now(), ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var step = function (t) { var u = Math.min(1, (t - t0) / ms), q = ease(u), lift = Math.sin(u * Math.PI) * S.ph * 0.12 * (top ? 1 : -1); ncCurlDraw(S, { x: from.x + (to.x - from.x) * q, y: from.y + (to.y - from.y) * q + lift }, top); if (u < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); }
function ncCurlAuto(fwd, done) {
  if (NB.busy) return; NB.busy = 1; var p = ncCurlSetup(fwd); if (!p) { NB.busy = 0; return done(); }
  p.then(function (S) { if (!S) { NB.busy = 0; return done(); } var C = { x: S.sx + S.pw, y: S.ph }; ncCurlAnim(S, { x: C.x - 2, y: C.y - 2 }, { x: S.sx - S.pw, y: S.ph }, 0, 620, function () { NB.busy = 0; done(); requestAnimationFrame(function () { ncCurlClear(S); }); }); });
}
function ncBookEdges() {
  [].forEach.call(NB.view.querySelectorAll('.nedge'), function (ed) {
    ed.addEventListener('pointerdown', function (ev) {
      if (NB.busy || ev.button > 0) return; var side = ed.getAttribute('data-e'), rtl = NB.dir === 'rtl', fwd = side === 'l' ? rtl : !rtl, sx0 = ev.clientX, sy0 = ev.clientY, S = null, moved = false, top = false, pts = [];
      ed.setPointerCapture(ev.pointerId); var sp = NB.view.querySelector('#ncsp').getBoundingClientRect(); top = ev.clientY - sp.top < sp.height / 2;
      var ready = ncCurlSetup(fwd); if (!ready) return ncToast(fwd ? 'دي آخر صفحة' : 'دي أول صفحة', ''); NB.busy = 1; ready.then(function (s) { S = s; if (moved) mv(ev); });
      var toF = function (e) { var wx = e.clientX - S.wb.left - S.ox, wy = e.clientY - S.wb.top - S.oy; return { x: S.mir ? S.W - wx : wx, y: wy }; };
      var mv = function (e) { if (Math.abs(e.clientX - sx0) + Math.abs(e.clientY - sy0) > 6) moved = true; pts.push({ x: e.clientX, t: e.timeStamp }); if (pts.length > 6) pts.shift(); if (S && moved) ncCurlDraw(S, toF(e), top); };
      var up = function (e) { ed.removeEventListener('pointermove', mv); ed.removeEventListener('pointerup', up); ed.removeEventListener('pointercancel', up);
        var fin = function () { if (!S) return setTimeout(fin, 30); var C = { x: S.sx + S.pw, y: top ? 0 : S.ph };
          if (!moved) { NB.busy = 0; ncCurlClear(S); return ncBookGo(fwd ? NB.cur + (NB.isTwo ? 2 : 1) : NB.cur - (NB.isTwo ? 2 : 1), 1); }
          var D = toF(e), v = pts.length > 1 ? (pts[pts.length - 1].x - pts[0].x) / Math.max(1, pts[pts.length - 1].t - pts[0].t) : 0, vf = S.mir ? -v : v, go = D.x < S.sx + S.pw * 0.55 || vf < -0.5;
          ncCurlAnim(S, D, go ? { x: S.sx - S.pw, y: C.y } : C, top, go ? 380 : 260, function () { NB.busy = 0; if (go) { NB.cur = fwd ? NB.cur + (NB.isTwo ? 2 : 1) : Math.max(1, NB.cur - (NB.isTwo ? 2 : 1)); ncBookShow(); ncBookMoved(1); } requestAnimationFrame(function () { ncCurlClear(S); }); }); };
        fin(); };
      ed.addEventListener('pointermove', mv); ed.addEventListener('pointerup', up); ed.addEventListener('pointercancel', up);
    });
  });
  var w = NB.view.querySelector('#ncbw'), tx = 0, ty = 0;                // سحب أفقي باللمس على الصفحة (بدون تحديد نص) = تقليب
  w.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
  w.addEventListener('touchend', function (e) { var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty, s = getSelection(); if (Math.abs(dx) > 70 && Math.abs(dy) < 50 && (!s || s.isCollapsed) && !e.target.closest('.nedge')) { var rtl = NB.dir === 'rtl'; ncBookStep((dx > 0) === rtl ? 1 : -1); } }, { passive: true });
}
function ncBookReload() { if (!NB) return; NB.doc = null; NB.book = ''; NB.cur = 1; if (NR && NR.mode === 'book') { var v = NB.view; NB.view = null; ncBookMount(v); } }
function ncBookDestroy() { if (NB) { NB.view = null; NB.sc = null; } }
function ncBookCtx() { if (!NB || !NB.doc) return null; var vis = ncBookVis(); return { pages: vis, text: vis.map(function (p) { return NB.txt[p] || ''; }), book: NR.room.book, n: NB.n }; }
Object.assign(NCA, {
  bkPrev: function () { ncBookStep(-1); }, bkNext: function () { ncBookStep(1); },
  bkSide: function (v) { var rtl = NB.dir === 'rtl'; ncBookStep(v === 'l' ? (rtl ? 1 : -1) : (rtl ? -1 : 1)); },
  bkTo: function (p) { var t = NB.view.querySelector('.ntoc'); if (t && innerWidth <= 720) t.remove(); ncBookGo(+p, 1); },
  bkToc: function () { ncBookToc(); }, bkRetry: function () { NB.doc = null; ncBookLoad(); },
  bkZoom: function (v) { NB.zoom = Math.max(0.6, Math.min(2.4, NB.zoom * (v === '1' ? 1.2 : 1 / 1.2))); ncBookLayout(); },
  bkTwo: function () { NB.two = !NB.isTwo; ncBookLayout(); },
  bkUp: function () { var i = document.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,.pdf'; i.onchange = function () { if (i.files[0]) ncBookUpload(i.files[0]); }; i.click(); },
  bkMark: function () { var p = ncBookVis()[0], m = ncBookMarkOf(p); if (m) ncSend({ t: 'hl', op: 'del', id: m.id }); else ncSend({ t: 'hl', op: 'put', id: ncHlId(), v: { k: 'mark', p: p, s: 0, e: 0, q: 'علامة صفحة ' + p } }); },
  bkHl: function (c) { var s = NB.sel; if (!s) return; ncSend({ t: 'hl', op: 'put', id: ncHlId(), v: { k: 'hl', p: s.p, s: s.s, e: s.e, q: s.q, col: c } }); ncSelDone(); },
  bkCom: function () { var s = NB.sel; if (!s) return; var h = { id: ncHlId(), k: 'note', p: s.p, s: s.s, e: s.e, q: s.q, col: NB_COL[0] }; ncSelDone(); ncNoteForm(h, true); },
  bkNote: function (id) { var h = NR.hls[id]; if (h) ncNoteForm(h, false); },
  bkAsk: function () { var s = NB.sel; if (!s) return; NR.aiCtx = { p: s.p, q: s.q, s: s.s, e: s.e }; NR.ref = { p: s.p, q: s.q.slice(0, 200) }; NR.chatAi = true; ncSelDone(); NR.side = ''; NCA.side('chat'); var t = NCX.root.querySelector('#ncmsg'); if (t) t.focus(); },
  bkChat: function () { var s = NB.sel; if (!s) return; NR.ref = { p: s.p, q: s.q.slice(0, 200) }; ncSelDone(); NR.side = ''; NCA.side('chat'); var t = NCX.root.querySelector('#ncmsg'); if (t) { t.placeholder = 'تعليقك على «' + s.q.slice(0, 40) + '…» (ص ' + ncAr(s.p) + ')'; t.focus(); } },
  bkCopy: function () { var s = NB.sel; if (!s) return; (navigator.clipboard ? navigator.clipboard.writeText(s.q) : Promise.reject())['catch'](function () { /* */ }).then(function () { ncToast('اتنسخ النص (ص ' + ncAr(s.p) + ')', 'ok'); }); ncSelDone(); }
});
window.addEventListener('resize', function () { clearTimeout(window._ncbr); window._ncbr = setTimeout(function () { if (NB && NB.view && NR && NR.mode === 'book') ncBookLayout(); }, 200); });
