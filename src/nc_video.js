// ================= 2.70 Nutrition Coffee — فيديو ومحاضرة نذاكر فيها سوا (بعد nc_kit.js)
// كل واحد بيشغّل الفيديو على جهازه، والغرفة بتشارك حالة صغيرة بس { kind, ref, playing, pos, rate, at } و«at» بساعة الخادم.
// كل جهاز بيقارن مكانه بالمكان المطلوب مرتين في الثانية: أقل من ٠٫٢٥ث مفيش حاجة، لحد ثانية بيسرّع/يبطّأ ٥٪ (للملف بس)، أكتر بيقفز.
// العلامات (مهم / سؤال / مش فاهم / ملاحظة) في جدول hl نفسه بنوع vmark، وملف المذاكرة بيتعمل على الجهاز (طباعة ⇐ PDF) ومابيتخزنش.
KI.play = '<path d="M8 5v14l11-7z"/>';
KI.pause = '<path d="M9 5v14M15 5v14"/>';
KI.back10 = '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M10 10v5M13 10h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-2z"/>';
KI.star = '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>';
KI.help = '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>';
KI.lost = '<circle cx="12" cy="12" r="9"/><path d="M8.5 15.5c1-1 2.2-1.5 3.5-1.5s2.5.5 3.5 1.5M9 9.5h.01M15 9.5h.01"/>';
KI.poll = '<path d="M5 20V11M12 20V5M19 20v-6"/>';
KI.film = '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>';
KI.snap = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';
KI.rec = '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>';
KI.youtube = '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>';

var NV = null, NV_YTQ = [], NV_TAGS = { imp: ['مهم', 'star', '#3DDC97'], q: ['سؤال', 'help', '#5CC8FF'], lost: ['مش فاهم', 'lost', '#F5B941'], note: ['ملاحظة', 'note', '#9B8CFF'] };

// ---------- ساعة الخادم: وسيط آخر ٥ قياسات (نص زمن الذهاب والعودة)
function nvClock(srv, rtt) { var r = NR; if (!r) return; var a = r.voffs || (r.voffs = []); a.push(srv + rtt / 2 - Date.now()); if (a.length > 5) a.shift(); r.voff = kMed(a); }
function nvNow() { var r = NR; return Date.now() + (r && r.voff || 0); }
function nvAt(v) { if (!v) return 0; var t = v.playing ? v.pos + (nvNow() - v.at) / 1000 * v.rate : v.pos; t = Math.max(0, t); return v.dur ? Math.min(v.dur, t) : t; }
function nvCtl() { var r = NR, s = r && r.state || {}; return !!r && (!!r.me.host || (!!s.presenter && s.presenter === r.me.id)); }
function nvCur() { return NV && NV.a && NV.a.ready ? NV.a.time() : nvAt(NR && NR.vid); }
function nvT(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = function (n) { return (n < 10 ? '0' : '') + n; }; return ncAr((h ? h + ':' + p(m) : m) + ':' + p(x)); }
function nvYtId(u) {
  u = String(u || '').trim(); if (/^[A-Za-z0-9_-]{11}$/.test(u)) return { id: u, t: 0 };
  var m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(u); if (!m) return null;
  var t = /[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?(?:&|$)/.exec(u), s = t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0;
  return { id: m[1], t: s };
}
function nvYtUrl(id, t) { return 'https://www.youtube.com/watch?v=' + id + (t ? '&t=' + Math.floor(t) + 's' : ''); }

// ---------- طبقة مشغّل واحدة بنسختين: يوتيوب (IFrame API) وملف (<video>)
function nvYtLoad(ok, bad) {
  if (window.YT && YT.Player) return ok(); NV_YTQ.push([ok, bad]); if (NV_YTQ.length > 1) return;
  var prev = window.onYouTubeIframeAPIReady, done = function (good) { var q = NV_YTQ; NV_YTQ = []; q.forEach(function (f) { try { f[good ? 0 : 1](); } catch (e) { /* */ } }); };
  window.onYouTubeIframeAPIReady = function () { if (typeof prev === 'function') try { prev(); } catch (e) { /* */ } done(1); };
  var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; s.onerror = function () { done(0); }; document.head.appendChild(s);
  setTimeout(function () { if (!(window.YT && YT.Player) && NV_YTQ.length) done(0); }, 15000);
}
// 2.84 يوتيوب بقى بيرفض التضمين من غير مصدر الصفحة (خطأ 153)، والموقع كله no-referrer ⇐ الإطار ده بس بيبعت الأصل (الدومين) من غير المسار
function nvYtFrame(host, id, pv) {
  var q = ['enablejsapi=1', 'origin=' + encodeURIComponent(location.origin), 'widget_referrer=' + encodeURIComponent(location.origin)], k;
  for (k in pv) if (pv.hasOwnProperty(k)) q.push(k + '=' + encodeURIComponent(pv[k]));
  var f = document.createElement('iframe'); f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture'); f.setAttribute('title', 'YouTube');
  f.style.cssText = 'width:100%;height:100%;border:0'; f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?' + q.join('&'); host.parentNode.replaceChild(f, host); return f;
}
function nvYt(el, id, ev) {
  var a = { fine: 0, ready: 0, p: null, st: -1, alive: 1 }, host = document.createElement('div'); el.appendChild(host);
  nvYtLoad(function () {
    if (!a.alive) return;
    a.p = new YT.Player(nvYtFrame(host, id, { playsinline: 1, rel: 0, controls: 0, disablekb: 1, modestbranding: 1, iv_load_policy: 3, fs: 0 }), {
      events: { onReady: function () { a.ready = 1; ev.ready(); }, onStateChange: function (e) { a.st = e.data; ev.state(e.data === 1 ? 'play' : e.data === 2 ? 'pause' : e.data === 0 ? 'end' : ''); }, onError: function (e) { ev.err(e.data === 101 || e.data === 150 ? 'embed' : e.data === 100 ? 'gone' : 'bad'); } } });
  }, function () { if (a.alive) ev.err('load'); });
  a.play = function () { if (a.ready) a.p.playVideo(); };
  a.pause = function () { if (a.ready) a.p.pauseVideo(); };
  a.seek = function (t) { if (a.ready) a.p.seekTo(t, true); };
  a.time = function () { return a.ready ? +a.p.getCurrentTime() || 0 : 0; };
  a.playing = function () { return a.st === 1 || a.st === 3; };
  a.rate = function (x) { if (a.ready && a.p.getPlaybackRate() !== x) a.p.setPlaybackRate(x); };
  a.vol = function (v) { if (a.ready) a.p.setVolume(Math.round(v * 100)); };
  a.dur = function () { return a.ready ? +a.p.getDuration() || 0 : 0; };
  a.kill = function () { a.alive = 0; try { if (a.p && a.p.destroy) a.p.destroy(); } catch (e) { /* */ } el.innerHTML = ''; };
  return a;
}
function nvFile(el, src, ev) {
  var v = document.createElement('video'), a = { fine: 1, ready: 0, v: v };
  v.setAttribute('playsinline', ''); v.playsInline = true; v.preload = 'auto'; v.controls = false; v.src = src; el.appendChild(v);
  v.addEventListener('loadedmetadata', function () { a.ready = 1; ev.ready(); });
  v.addEventListener('playing', function () { ev.state('play'); }); v.addEventListener('pause', function () { ev.state('pause'); }); v.addEventListener('ended', function () { ev.state('end'); });
  v.addEventListener('error', function () { var c = v.error && v.error.code; ev.err(c === 4 ? (/^blob:|\/nc\/test\//.test(src) ? 'bad' : 'codec') : c === 2 ? 'net' : 'bad'); });
  a.play = function () { var p = v.play(); if (p && p['catch']) p['catch'](function (e) { if (e && e.name === 'NotAllowedError') ev.blocked(); }); };
  a.pause = function () { v.pause(); };
  a.seek = function (t) { try { v.currentTime = t; } catch (e) { /* */ } };
  a.time = function () { return v.currentTime || 0; };
  a.playing = function () { return !v.paused && !v.ended; };
  a.rate = function (x) { if (Math.abs(v.playbackRate - x) > 0.001) v.playbackRate = x; };
  a.vol = function (x) { v.volume = Math.max(0, Math.min(1, x)); };
  a.dur = function () { return isFinite(v.duration) ? v.duration : 0; };
  a.kill = function () { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* */ } el.innerHTML = ''; };
  return a;
}

// ---------- التحميل والتزامن
function nvKey(v) { return v ? v.id + ':' + v.kind + ':' + v.ref : ''; }
function nvKill() { if (!NV) return; clearInterval(NV.iv); if (NV.a) NV.a.kill(); NV = null; }
function nvMount() {                                                    // يرسم شاشة الفيديو مرة لكل فيديو، والباقي تحديثات صغيرة
  var r = NR, view = NCX.root && NCX.root.querySelector('#ncvvideo'); if (!r || !view) return;
  var v = r.vid, key = nvKey(v);
  if (!v) { if (NV) nvKill(); view.innerHTML = nvEmptyHtml(); return nvUpUi(); }
  if (NV && NV.key === key && view.querySelector('#ncvp')) return nvUi();
  nvKill(); view.innerHTML = '<div class="k-vid"><div class="k-vbox"><div class="k-vp" id="ncvp"></div><div class="k-vov" id="ncvov" hidden></div></div>'
    + '<div class="k-vbar" id="ncvbar" dir="ltr"></div><div class="k-vchs" id="ncvch" role="list" aria-label="فصول المحاضرة" hidden></div><div class="k-vpoll" id="ncvpoll"></div><div class="k-vstudy" id="ncvstudy" role="toolbar" aria-label="أدوات المذاكرة"></div><div class="k-vmk" id="ncvmk" aria-label="العلامات"></div></div>';
  NV = { key: key, a: null, solo: 0, blk: 0, wantAt: 0, vol: 1, duck: 0, quietAt: 0, durSent: 0, endSent: 0, err: '' };
  var ev = { ready: function () { nvTick(); nvUi(); }, state: function () { nvBarUi(); }, err: function (c) { if (!NV) return; NV.err = c; nvOv(); }, blocked: function () { nvBlocked(); } };
  var el = view.querySelector('#ncvp');
  NV.a = v.kind === 'yt' ? nvYt(el, v.ref, ev) : nvFile(el, nvSrc(v), ev); if (v.audio) view.querySelector('.k-vbox').classList.add('aud');
  NV.iv = setInterval(nvTick, 400); nvUi();
}
function nvTick() {
  var r = NR, v = r && r.vid, a = NV && NV.a; if (!v || !a || !a.ready) return;
  nvDuck(a);
  if (nvCtl() && !v.dur && !NV.durSent && a.dur() > 0) { NV.durSent = 1; ncSend({ t: 'vid', op: 'dur', dur: a.dur() }); }
  if (NV.solo) return nvBarTime();
  var tg = nvAt(v), cur = a.time(), d = tg - cur, ad = Math.abs(d), end = v.dur && tg >= v.dur - 0.3;
  if (!v.playing || end) {
    NV.pt = 0; if (a.playing()) a.pause(); if (ad > 0.4 && !end) a.seek(tg); NV.wantAt = 0; nvBlockedOff();
    if (end && v.playing && nvCtl() && !NV.endSent) { NV.endSent = 1; ncSend({ t: 'vid', op: 'pause', pos: v.dur }); }
  } else if (!a.playing()) {
    NV.pt = 0; if (!NV.wantAt) NV.wantAt = Date.now(); if (ad > 0.4) a.seek(tg); a.rate(v.rate); a.play();
    if (Date.now() - NV.wantAt > 2500) nvBlocked();
  } else {
    NV.wantAt = 0; nvBlockedOff(); NV.endSent = 0; if (!NV.pt) NV.pt = Date.now();
    var fresh = a.fine && Date.now() - NV.pt < 3000;                     // أول ٣ ثواني بعد ما يبدأ: يقفز على طول بدل التسريع البطيء
    if (ad > (fresh ? 0.3 : a.fine ? 1 : 0.7)) { a.seek(tg + (a.fine ? 0.05 : 0.2)); a.rate(v.rate); if (fresh) NV.pt = 1; }
    else if (a.fine && ad > 0.25) a.rate(v.rate * (d > 0 ? 1.05 : 0.95));
    else a.rate(v.rate);
  }
  NV.drift = d; nvBarTime();
}
function nvDuck(a) {                                                    // حد بيتكلم ⇐ صوت الفيديو ٣٠٪، ويرجع بعد ثانية ونص سكوت
  var r = NR, talk = !!r._glow || (r.micOn && typeof ncLevel === 'function' && ncLevel(r.me.id) > 0.12), t = Date.now();
  if (talk) NV.quietAt = t; var want = talk || t - NV.quietAt < 1500 ? 0.3 : 1; if (want !== NV.duck) { NV.duck = want; a.vol(NV.vol * want); }
}
function nvBlocked() { if (!NV || NV.blk) return; NV.blk = 1; nvOv(); }
function nvBlockedOff() { if (!NV || !NV.blk) return; NV.blk = 0; nvOv(); }
function nvOv() {                                                       // طبقة فوق الفيديو: اضغط للتشغيل / حد عنده سؤال / غلط
  var r = NR, o = NCX.root.querySelector('#ncvov'); if (!o || !NV) return; var v = r.vid || {}, h = '';
  if (NV.err) h = '<div class="k-vmsg">' + ki('film', 28) + '<b>' + ({ embed: 'صاحب الفيديو مش سامح يتعرض بره يوتيوب', gone: 'الفيديو اتمسح أو بقى خاص', load: 'يوتيوب مش بيفتح من الشبكة دي', bad: 'الفيديو مش بيشتغل', codec: 'جهازك مش عارف يشغّل صيغة الفيديو ده (غالباً HEVC من آيفون)', net: 'النت وقف أثناء التحميل' }[NV.err] || 'الفيديو مش بيشتغل') + '</b>' + (nvCtl() ? '<button type="button" class="k-sbtn on" data-nc="nvAdd">حط فيديو تاني</button>' : '<span>المضيف هيحط فيديو تاني</span>') + '</div>';
  else if (NV.blk) h = '<button type="button" class="k-vtap" data-nc="nvTap">' + ki('play', 30) + '<b>اضغط علشان تنضم للتشغيل</b><span>المتصفح بيستنى ضغطة منك قبل الصوت</span></button>';
  else if (!v.playing && v.hold) h = '<div class="k-vhold">' + ki('hand', 22) + '<b>' + ncEsc(ncFirst(v.hold)) + ' عنده سؤال</b>' + (nvCtl() ? '<button type="button" class="k-sbtn on" data-nc="nvPlay">كمّل</button>' : '<span>الفيديو واقف للكل</span>') + '</div>';
  o.innerHTML = h; o.hidden = !h;
}
function nvUi() { nvBarUi(); nvStudyUi(); nvMarksUi(); nvChUi(); nvPollUi(); nvOv(); nvHeadUi(); nvUpUi(); }
function nvBarUi() {
  var r = NR, b = NCX.root && NCX.root.querySelector('#ncvbar'); if (!b || !r || !r.vid) return; var v = r.vid, c = nvCtl(), a = NV && NV.a, on = v.playing && !(v.dur && nvAt(v) >= v.dur - 0.3);
  var dots = (v.dur ? nvMarks().map(function (h) { var t = NV_TAGS[h.tag] || NV_TAGS.note; return '<button type="button" class="k-vdot" style="left:' + Math.min(100, h.vt / v.dur * 100).toFixed(2) + '%;background:' + t[2] + '" data-nc="nvGo" data-v="' + h.vt + '" aria-label="' + t[0] + ' عند ' + nvT(h.vt) + '" title="' + ncEsc(ncFirst(h.name)) + ' • ' + t[0] + (h.txt ? ': ' + ncEsc(h.txt.slice(0, 60)) : '') + '"></button>'; }).join('') : '');
  b.innerHTML = (c ? '<button type="button" class="k-vbtn main" data-nc="' + (on ? 'nvPause' : 'nvPlay') + '" aria-label="' + (on ? 'إيقاف للكل' : 'تشغيل للكل') + '">' + ki(on ? 'pause' : 'play', 22, 2.2) + '</button>' : '')
    + '<button type="button" class="k-vbtn" data-nc="nvBack" aria-label="' + (c ? 'رجوع ١٠ ثواني للكل' : 'رجوع ١٠ ثواني ليك بس') + '" title="' + (c ? 'رجوع ١٠ ثواني للكل' : 'رجوع ١٠ ثواني ليك بس') + '">' + ki('back10', 20) + '</button>'
    + '<span class="k-vtm"><b id="ncvcur">' + nvT(a && a.ready ? a.time() : nvAt(v)) + '</b> / ' + (v.dur ? nvT(v.dur) : '–') + '</span>'
    + '<div class="k-vtrack" id="ncvtrack" data-nc="nvSeek" role="slider" aria-label="مكان التشغيل" aria-valuemin="0" aria-valuemax="' + Math.round(v.dur || 0) + '" tabindex="0"><i id="ncvfill"></i>' + (v.dur ? (v.ch || []).map(function (c) { return '<i class="k-vct" style="left:' + Math.min(100, c.t / v.dur * 100).toFixed(2) + '%"></i>'; }).join('') : '') + dots + '</div>'
    + (c ? '<button type="button" class="k-vbtn rate" data-nc="nvRate" aria-label="سرعة التشغيل للكل">' + ncAr(v.rate) + '×</button>' : '')
    + (!c && on ? '<button type="button" class="k-vhb" data-nc="nvHold" dir="rtl">' + ki('hand', 18) + '<span>استنى، عندي سؤال</span></button>' : '');
  nvBarTime(); nvSoloUi();
}
function nvBarTime() {
  var r = NR, v = r && r.vid; if (!v) return; var t = nvCur(), c = NCX.root.querySelector('#ncvcur'), f = NCX.root.querySelector('#ncvfill');
  if (c) c.textContent = nvT(t); if (f) f.style.width = (v.dur ? Math.min(100, t / v.dur * 100) : 0).toFixed(2) + '%';
  var ci = nvChAt(v, t); if (NV && NV.ci !== ci) { NV.ci = ci; nvChUi(); }
}
function nvSoloUi() {
  var s = NCX.root.querySelector('#ncvsolo'), w = NCX.root.querySelector('.k-vid'); if (!w) return;
  if (NV && NV.solo) { if (!s) w.insertAdjacentHTML('afterbegin', '<div class="k-vsolo" id="ncvsolo"><span>' + ki('sync', 16) + 'بتتفرج لوحدك</span><button type="button" class="k-sbtn on" data-nc="nvRejoin">ارجع للمجموعة</button></div>'); }
  else if (s) s.remove();
}
function nvStudyUi() {
  var r = NR, s = NCX.root && NCX.root.querySelector('#ncvstudy'); if (!s || !r) return; var c = nvCtl();
  var v = r.vid, pic = v && v.kind === 'file' && !v.audio;
  s.innerHTML = ['imp', 'q', 'lost', 'note'].map(function (k) { var t = NV_TAGS[k]; return '<button type="button" class="k-vmb" data-nc="nvMark" data-v="' + k + '" style="--c:' + t[2] + '">' + ki(t[1], 18) + '<span>' + t[0] + '</span></button>'; }).join('')
    + (pic ? '<button type="button" class="k-vmb" data-nc="nvSnap" style="--c:#7EE0D2" title="صورة من اللحظة دي على السبورة">' + ki('snap', 18) + '<span>لقطة للسبورة</span></button>' : '')
    + (c ? '<span class="k-vsep"></span><button type="button" class="k-vmb host" data-nc="nvChap">' + ki('list', 18) + '<span>فصل هنا</span></button><button type="button" class="k-vmb host" data-nc="nvPollNew">' + ki('poll', 18) + '<span>سؤال سريع</span></button><button type="button" class="k-vmb host" data-nc="nvAdd">' + ki('film', 18) + '<span>غيّر الفيديو</span></button>' : '');
}
function nvMarks() { var r = NR, o = []; Object.keys(r.hls || {}).forEach(function (k) { var h = r.hls[k]; if (h.k === 'vmark') o.push(h); }); return o.sort(function (a, b) { return a.vt - b.vt || a.ts - b.ts; }); }
function nvMarksUi() {
  var r = NR, el = NCX.root && NCX.root.querySelector('#ncvmk'); if (!el || !r) return; var L = nvMarks();
  el.innerHTML = L.length ? L.map(function (h) { var t = NV_TAGS[h.tag] || NV_TAGS.note, m = kmc(h.color); return '<button type="button" class="k-vmi" data-nc="nvGo" data-v="' + h.vt + '"><span class="tm">' + nvT(h.vt) + '</span><span class="tg" style="--c:' + t[2] + '">' + ki(t[1], 14) + t[0] + '</span><b style="color:' + m.c + '">' + ncEsc(ncFirst(h.name)) + '</b>' + (h.txt ? '<span class="tx" dir="auto">' + ncEsc(h.txt) + '</span>' : '') + '</button>'; }).join('')
    : '<div class="k-vnone">علّم أي لحظة بضغطة: «مهم» أو «سؤال» أو «مش فاهم». العلامات بتظهر هنا وعلى شريط الفيديو، وبتتجمع في ملف المذاكرة.</div>';
  nvBarUi();
}
function nvEmptyHtml() {
  var c = nvCtl();
  return '<div class="k-vid empty"><div class="k-vadd">' + ki('film', 34) + '<b>فيديو أو محاضرة نذاكر فيها سوا</b>'
    + (c ? nvAddForm() : '<span>المضيف لسه ما حطّش فيديو. لما يحط واحد، هيشتغل عندك في نفس اللحظة مع الكل.</span>') + '</div></div>';
}
function nvAddForm() {
  return '<form class="k-vform" id="ncvform" onsubmit="return false"><label class="k-vopt on"><span class="h">' + ki('youtube', 18) + 'حط لينك يوتيوب</span><input class="k-in" id="ncvurl" dir="ltr" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…" maxlength="300"><small>الفيديو بيشتغل من يوتيوب نفسه، وإحنا مش بنخزّن حاجة. ممكن يكون «غير مدرج».</small></label>'
    + '<button type="button" class="k-pri" data-nc="nvLoad">' + ki('play', 18) + 'اعرضه للكل</button>'
    + '<div class="k-vopt on"><span class="h">' + ki('upload', 18) + 'ارفع فيديو مؤقت</span><small>MP4 أو WebM أو MOV أو صوت MP3/M4A، لحد ' + nvGb(NV_VMAX) + '. بيتمسح لوحده لما الغرفة تتقفل (أو بعد ربع ساعة من خروج آخر واحد).</small>'
    + '<div class="k-vrow"><button type="button" class="k-btn" data-nc="nvFilePick">' + ki('upload', 18) + 'اختار ملف</button>' + (nvRecOk() ? '<button type="button" class="k-btn" data-nc="nvRec">' + ki('rec', 18) + 'سجّل محاضرة</button>' : '') + '</div></div></form>';
}
function nvHeadUi() {
  var r = NR; if (!r || !NCX.root) return; var b = NCX.root.querySelector('#nchvid'), d = NCX.root.querySelector('#ncvidb'), show = !!r.vid || nvCtl(), on = r.mode === 'video';
  if (b) { b.hidden = !show; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  if (d) { d.hidden = !show; d.classList.toggle('on', on); d.setAttribute('aria-pressed', on); }
  var t = NCX.root.querySelector('#nckbook'); if (t) { var vid = !!r.vid && r.state.mode === 'video'; t.querySelector('.i').innerHTML = ki(vid ? 'film' : 'book', 20); t.querySelector('.l').textContent = vid ? 'الفيديو' : 'الكتاب'; }
}

// ---------- الأسئلة السريعة
function nvPollUi() {
  var r = NR, el = NCX.root && NCX.root.querySelector('#ncvpoll'); if (!el || !r) return; var L = r.polls || [], p = L[L.length - 1];
  if (!p || (NV && NV.pollHide === p.id)) { el.innerHTML = ''; return; }
  var mine = (ncLS('pv') || {})[r.id + ':' + p.id], voted = mine !== undefined && mine !== null, c = nvCtl(), show = voted || !p.open || c;
  el.innerHTML = '<div class="k-poll"><div class="hd">' + ki('poll', 16) + '<b>سؤال سريع</b>' + (p.open ? '<span class="lv">مفتوح</span>' : '<span>اتقفل</span>') + '<button type="button" class="k-x" data-nc="nvPollHide" aria-label="اخفي السؤال">' + ki('close', 16) + '</button></div><p dir="auto">' + ncEsc(p.q) + '</p>'
    + p.opts.map(function (o, i) { var pc = p.n ? Math.round(p.c[i] / p.n * 100) : 0; return show ? '<div class="k-pr' + (mine === i ? ' me' : '') + '"><i style="width:' + pc + '%"></i><span dir="auto">' + ncEsc(o) + '</span><b>' + ncAr(pc) + '٪</b></div>' : '<button type="button" class="k-po" data-nc="nvVote" data-v="' + i + '" dir="auto">' + ncEsc(o) + '</button>'; }).join('')
    + '<div class="ft"><span>' + ncAr(p.n) + ' جاوبوا</span>' + (c && p.open ? '<button type="button" class="k-sbtn" data-nc="nvPollClose">اقفل السؤال</button>' : '') + '</div></div>';
}
function nvOnPoll(p) {
  var r = NR; if (!r) return; r.polls = (r.polls || []).filter(function (x) { return x.id !== p.id; }).concat([p]);
  var fresh = p.open && !p.n && NV ? NV.pollHide !== p.id : 0; if (NV && NV.pollHide === p.id && p.open && !p.n) NV.pollHide = '';
  if(NCX.root.querySelector('.k-sheet[data-k="pulse"]'))NCA.coffeePulse();
  if(!p.n&&p.open&&r.mode!=='video'&&!nvCtl()){ncToast(p.q,'',['جاوب',NCA.coffeePulse]);return;}
  nvPollUi(); if (fresh && r.mode !== 'video' && !nvCtl()) ncToast('سؤال سريع: ' + p.q.slice(0, 50), '', ['جاوب', function () { NCA.nvTg(); }]);
}

// ---------- رسائل الغرفة
function nvOnVid(x) {
  var r = NR; if (!r) return; var old = r.vid; r.vid = x.v || null;
  if (x.why === 'load') { if (NV) NV.solo = 0; ncToast(ncFirst(x.name || '') + ' حط فيديو: ' + (x.v.title || 'فيديو'), 'ok'); nvTip(); }
  if (x.why === 'clear') ncToast('المضيف شال الفيديو', '');
  if (x.why === 'hold' && x.v && x.v.by !== r.me.id) ncToast(ncFirst(x.name) + ' وقّف الفيديو: عنده سؤال', '', nvCtl() ? ['كمّل', function () { NCA.nvPlay(); }] : null);
  if (x.why === 'poll' && !nvCtl()) { /* السؤال نفسه بيوصل في رسالة poll */ }
  if (r.vid && old && r.vid.playing && !old.playing && NV) nvTip();
  if (r.mode === 'video' || !old !== !r.vid) nvMount(); nvHeadUi(); if (NV) { NV.blk = 0; nvTick(); nvBarUi(); nvOv(); }
}
function nvTip() { var r = NR; if (!r || r._vtip) return; r._vtip = 1; setTimeout(function () { if (NR === r) ncToast('نصيحة: استعمل سماعة علشان صوت الفيديو مايرجعش في المايك. وصوت الفيديو بيوطّى لوحده لما حد يتكلم.', '', null, 7000); }, 1200); }
function nvOnLost(x) { if (!NR) return; ncToast(ncAr(x.n) + ' مش فاهمين الجزء عند ' + nvT(x.vt), 'err', ['ارجع هناك', function () { nvSeekAll(Math.max(0, x.vt - 5)); }], 9000); }
function nvSeekAll(t) { var r = NR; if (!r || !r.vid) return; r.vid = Object.assign({}, r.vid, { pos: t, at: nvNow() }); ncSend({ t: 'vid', op: 'seek', pos: t }); if (NV && NV.a) NV.a.seek(t); nvTick(); }
function nvSolo(t) { if (!NV || !NV.a) return; NV.solo = 1; NV.a.seek(Math.max(0, t)); if (NR.vid.playing) NV.a.play(); nvSoloUi(); nvBarTime(); }
function nvJump(t) {
  var r = NR; if (!r || !r.vid) return; t = +t || 0; if (r.mode !== 'video') NCA.nvTg();
  if (nvCtl()) return nvSeekAll(t);
  nvSolo(t); ncToast('بتتفرج لوحدك عند ' + nvT(t), '', ['اقترح على المجموعة', function () { ncSend({ t: 'chat', text: 'نرجع لـ ' + nvT(t) + '؟', ref: { p: 0, q: '', vt: t } }); }]);
}
function nvEndWarn() {
  var r = NR; if (!r || r._vwarn) return; var R = r.room, base = R.starts || R.liveAt || R.created || r.joinedAt, end = base + (R.dur || 0) * 60000, ms = end - 5 * 60000 - Date.now();
  if (!R.dur || ms <= 0 || ms > 12 * 3600000) return; r._vwarn = setTimeout(function () { if (NR !== r) return; ncToast('باقي ٥ دقايق على نهاية الجلسة. نزّل ملف المذاكرة قبل ما الفيديو يتشال.', '', ['ملف المذاكرة', function () { nvStudySheet(NR); }], 12000); }, ms);
}

// ---------- ربط الكيت (لف حوالين الدوال الموجودة من غير ما نغيّرها)
var nvOn0 = ncOn;
ncOn = function (x) {
  var r = NR;
  if (x.t === 'pong' && r && x.now) nvClock(x.now, Date.now() - x.ts);
  if (x.t === 'init' && r) { r.vid = x.vid || null; r.polls = x.polls || []; if (x.now && !r.voffs) { r.voff = x.now - Date.now(); [300, 700, 1200].forEach(function (d) { setTimeout(function () { ncSend({ t: 'ping', ts: Date.now() }); }, d); }); } }
  if (x.t === 'vid') return nvOnVid(x);
  if (x.t === 'poll') return nvOnPoll(x.p);
  if (x.t === 'lost') return nvOnLost(x);
  var out = nvOn0(x);
  if (x.t === 'init' && NR) { nvHeadUi(); if (NR.mode === 'video') nvMount(); nvEndWarn(); }
  if (x.t === 'hl' && NR && ((x.v && x.v.k === 'vmark') || x.op === 'del')) nvMarksUi();
  if (x.t === 'st' && NR) { nvHeadUi(); if (NV) { nvBarUi(); nvStudyUi(); } }
  return out;
};
var nvRender0 = ncRoomRender;
ncRoomRender = function () {
  nvRender0(); var q = function (s) { return NCX.root.querySelector(s); };
  var pc = q('#ncpctl'); if (pc) pc.insertAdjacentHTML('beforebegin', '<div class="nview off" data-m="video" id="ncvvideo"></div>');
  var lv = q('.k-head .k-live'); if (lv) lv.insertAdjacentHTML('beforebegin', '<button type="button" class="k-hvid m" id="nchvid" data-nc="nvTg" aria-label="الفيديو" hidden>' + ki('film', 20) + '</button>');
  var nb = q('#ncnoteb'); if (nb) nb.insertAdjacentHTML('beforebegin', '<button type="button" class="k-cb" id="ncvidb" data-nc="nvTg" hidden>' + ki('film', 18) + '<span>الفيديو</span></button>');
  nvHeadUi();
};
var nvSetMode0 = ncSetMode;
ncSetMode = function (m, quiet) {
  var r = NR; if (!r) return; if (m !== 'video') { var o = nvSetMode0(m, quiet); var vv = NCX.root.querySelector('#ncvvideo'); if (vv) vv.classList.add('off'); nvHeadUi(); return o; }
  if (!NCX.root.querySelector('#ncstage')) return; r.mode = 'video';
  [].forEach.call(NCX.root.querySelectorAll('.nview'), function (v) { v.classList.toggle('off', v.getAttribute('data-m') !== 'video'); });
  if (kMob() && (r.kv === 'book' || r.kv === 'board' || !r.kv)) r.kv = 'book';
  kRoomAttr(); nvMount(); ncTopUi(); ncDockOn(); ncPeopleUi(); nvHeadUi(); ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: 'video', page: r.page });
};
var nvKv0 = kKv;
kKv = function (v) {
  var r = NR; if (!r) return;
  if (v === 'book' && r.vid && r.state.mode === 'video') { r.kv = 'book'; if (kMob()) r.side = ''; if (r.mode !== 'video') ncSetMode('video'); else kRoomAttr(); ncSideUi(); ncDockOn(); ncPeopleUi(); return; }
  return nvKv0(v);
};
var nvSync0 = kSyncUi;
kSyncUi = function () { var r = NR; if (r && r.mode === 'video') return ncTopUi(); return nvSync0(); };
var nvTop0 = ncTopUi;
ncTopUi = function () { var r = NR, sb = NCX.root && NCX.root.querySelector('#ncsbar'); if (r && sb && r.mode === 'video') { ncDockOn(); kRoomAttr(); sb.innerHTML = r.vid ? '<span class="k-chip">' + ki('sync', 16) + 'الفيديو متزامن للكل' + (r.vid.title ? ' • ' + ncEsc(r.vid.title.slice(0, 50)) : '') + '</span>' : ''; return; } return nvTop0(); };
var nvLeave0 = ncRoomLeave;
ncRoomLeave = function (s) { nvKill(); nvUpStop(1); nvRecStop(1); return nvLeave0(s); };
var nvSend0 = ncSend;
ncSend = function (o) { var r = NR; if (o && o.t === 'chat' && r && r.vid && r.mode === 'video' && !(o.ref && o.ref.vt != null)) { o.ref = o.ref || { p: 0, q: '' }; o.ref.vt = Math.round(nvCur() * 10) / 10; } return nvSend0(o); };
var nvMsg0 = ncMsgHtml;
ncMsgHtml = function (c) { var h = nvMsg0(c); if (c && c.ref && c.ref.vt != null && !c.sys) h = h.replace(/<\/div>$/, '<button type="button" class="k-vref" data-nc="nvGo" data-v="' + c.ref.vt + '">' + ki('film', 13) + nvT(c.ref.vt) + '</button></div>'); return h; };
var nvItems0 = kNoteItems;
kNoteItems = function () {
  var r = NR, out = nvItems0().filter(function (x) { return !(x.hl && r.hls[x.id] && r.hls[x.id].k === 'vmark'); });
  var vm = nvMarks().map(function (h) { var t = NV_TAGS[h.tag] || NV_TAGS.note; return { id: h.id, hl: 1, kind: t[0] + ' • ' + nvT(h.vt), name: h.name, color: h.color, p: 0, txt: h.txt || t[0] + ' عند ' + nvT(h.vt), q: '', ts: h.ts, by: h.by, rep: h.rep, vt: h.vt }; });
  return vm.concat(out);
};
var nvNotes0 = kNotesUi;
kNotesUi = function (b, f) { nvNotes0(b, f); f.innerHTML = '<button type="button" class="k-pri" data-nc="nvStudy">' + ki('download', 20) + 'ملف المذاكرة PDF</button>'; };
var nvEnded0 = ncEnded;
ncEnded = function () {
  var r = nvEnded0(); if (!r) return r; nvKill(); var el = NCX.root.querySelector('.k-end .k-empty'), any = r.chat.length || Object.keys(r.hls).length || r.notes.length || (r.polls || []).length;
  NV_LAST = r; if(el&&any&&!NCX.guest&&typeof NCStudio!=='undefined')el.insertAdjacentHTML('beforeend','<button type="button" class="k-btn wide" data-nc="myArchive">احفظ ملاحظاتي في الدفتر</button>'); if (el && any) el.insertAdjacentHTML('beforeend', '<button type="button" class="k-btn wide" data-nc="nvStudy">' + ki('download', 18) + 'نزّل ملف المذاكرة</button><span class="k-vnote">الفيديو المرفوع بيتمسح مع قفل الغرفة. الملف ده بيتعمل على جهازك.</span>');
  return r;
};
var NV_LAST = null;
var nvGohl0 = NCA.gohl;
Object.assign(NCA, {
  gohl: function (id) { var r = NR, h = r && r.hls[id]; if (h && h.k === 'vmark') { kSheetClose(); return nvJump(h.vt); } return nvGohl0 ? nvGohl0(id) : null; },
  mode: (function (m0) { return function (v) { var r = NR; if (v === 'video') { if (kHolder() && r.vid) ncSend({ t: 'st', mode: 'video' }); return ncSetMode('video'); } return m0(v); }; })(NCA.mode),
  nvTg: function () { var r = NR; if (!r) return; if (r.mode === 'video') { if (kMob()) { if (r.kv !== 'book') return kKv('book'); } return NCA.mode(r.room.hasBook || r.room.type === 'book' ? 'book' : 'board'); } if (!r.vid && !nvCtl()) return ncToast('المضيف لسه ما حطّش فيديو', ''); if (kMob()) r.kv = 'book'; r.side = kMob() ? '' : r.side; NCA.mode('video'); ncSideUi(); ncDockOn(); },
  nvAdd: function () { var r = NR; if (!nvCtl()) return; kSheet('vadd', 'فيديو نذاكر فيه سوا', nvAddForm() + (r.vid ? '<button type="button" class="k-btn wide" data-nc="nvClear" data-x="1">شيل الفيديو الحالي</button>' : '')); setTimeout(function () { var i = NCX.root.querySelector('.k-sheet #ncvurl'); if (i) i.focus(); }, 60); },
  nvLoad: function (v, btn) {
    var box = btn && btn.closest('form'), i = box && box.querySelector('#ncvurl'), y = nvYtId(i && i.value);
    if (!y) { if (i) { i.focus(); i.setAttribute('aria-invalid', 'true'); } return ncToast('حط لينك يوتيوب صح، زي youtu.be/… أو youtube.com/watch?v=…', 'err'); }
    ncSend({ t: 'vid', op: 'load', kind: 'yt', ref: y.id, start: y.t, title: 'فيديو يوتيوب' }); kSheetClose(); if (NR.mode !== 'video') ncSetMode('video');
  },
  nvClear: function () { ncSend({ t: 'vid', op: 'clear' }); },
  nvPlay: function () { var r = NR; if (!r.vid) return; var pos = nvAt(r.vid); if (r.vid.dur && pos >= r.vid.dur - 0.5) pos = 0; r.vid = Object.assign({}, r.vid, { playing: 1, pos: pos, at: nvNow(), hold: '' }); ncSend({ t: 'vid', op: 'play', pos: pos }); if (NV) { NV.solo = 0; NV.endSent = 0; if (NV.a) NV.a.play(); } nvTick(); nvBarUi(); nvOv(); },
  nvPause: function () { var r = NR; if (!r.vid) return; var g = nvAt(r.vid), l = NV && NV.a && NV.a.ready && !NV.solo ? NV.a.time() : g, pos = Math.abs(l - g) < 1 ? l : g; r.vid = Object.assign({}, r.vid, { playing: 0, pos: pos, at: nvNow() }); ncSend({ t: 'vid', op: 'pause', pos: pos }); if (NV && NV.a) NV.a.pause(); nvBarUi(); },
  nvBack: function () { var t = Math.max(0, nvCur() - 10); if (nvCtl()) return nvSeekAll(t); nvSolo(t); },
  nvRate: function () { var r = NR, L = [1, 1.25, 1.5, 1.75, 2, 0.75], i = L.indexOf(r.vid.rate); ncSend({ t: 'vid', op: 'rate', rate: L[(i + 1) % L.length] }); },
  nvSeek: function (v, el, e) { var r = NR; if (!r.vid || !r.vid.dur || !e) return; var b = el.getBoundingClientRect(), t = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * r.vid.dur; if (e.target.closest('.k-vdot')) return; if (nvCtl()) nvSeekAll(t); else nvSolo(t); },
  nvGo: function (v) { nvJump(+v); },
  nvRejoin: function () { if (!NV) return; NV.solo = 0; nvSoloUi(); nvTick(); },
  nvHold: function () { ncSend({ t: 'vid', op: 'hold' }); ncToast('الفيديو وقف للكل. افتح المايك أو اكتب سؤالك.', 'ok'); },
  nvTap: function () { if (!NV || !NV.a) return; NV.blk = 0; NV.wantAt = Date.now(); NV.a.play(); nvOv(); },
  nvMark: function (tag) {
    var r = NR; if (!r.vid) return; var t = Math.round(nvCur() * 10) / 10, put = function (txt) { ncSend({ t: 'hl', op: 'put', id: ncHlId(), v: { k: 'vmark', vt: t, tag: tag, txt: txt || '', col: kmc(r.me.color).c } }); };
    if (tag === 'note' || tag === 'q') {
      var d = kSheet('vnote', (tag === 'q' ? 'سؤال' : 'ملاحظة') + ' عند ' + nvT(t), '<label class="k-sr" for="ncvnt">النص</label><textarea class="k-in" id="ncvnt" rows="3" maxlength="1000" dir="auto" placeholder="' + (tag === 'q' ? 'اكتب سؤالك (أو سيبه فاضي وعلّم اللحظة بس)' : 'اكتب ملاحظتك') + '"></textarea>', '<button type="button" class="k-pri" id="ncvntgo">احفظ</button>');
      var ta = d.querySelector('textarea'); setTimeout(function () { ta.focus(); }, 60);
      d.querySelector('#ncvntgo').onclick = function () { var x = ta.value.trim(); if (tag === 'note' && !x) return ta.focus(); put(x); d.remove(); ncToast('اتحفظت عند ' + nvT(t), 'ok'); };
      return;
    }
    put(''); ncToast(tag === 'lost' ? 'علّمت إن الجزء ده مش واضح. لو أكتر من واحد علّموه، المضيف هيعرف.' : 'اتعلّمت «' + NV_TAGS[tag][0] + '» عند ' + nvT(t), 'ok');
  },
  nvPollNew: function () {
    var d = kSheet('vpoll', 'سؤال سريع للمجموعة', '<label class="k-lb" for="ncvpq">السؤال</label><textarea class="k-in" id="ncvpq" rows="2" maxlength="200" dir="auto" placeholder="مثلاً: أنهي مصدر بروتين أعلى في الليوسين؟"></textarea>'
      + [1, 2, 3, 4].map(function (i) { return '<input class="k-in" data-o="1" maxlength="80" dir="auto" placeholder="اختيار ' + ncAr(i) + (i > 2 ? ' (اختياري)' : '') + '">'; }).join('') + '<p class="k-vnote">الفيديو هيقف للكل لحد ما تكمّل.</p>', '<button type="button" class="k-pri" id="ncvpgo">' + ki('poll', 18) + 'اسأل الكل</button>');
    d.querySelector('#ncvpgo').onclick = function () { var q = d.querySelector('#ncvpq').value.trim(), o = [].map.call(d.querySelectorAll('[data-o]'), function (x) { return x.value.trim(); }).filter(Boolean); if (!q || o.length < 2) return ncToast('اكتب السؤال واختيارين على الأقل', 'err'); ncSend({ t: 'poll', op: 'new', q: q, opts: o }); d.remove(); };
    setTimeout(function () { d.querySelector('#ncvpq').focus(); }, 60);
  },
  nvVote: function (i) { var r = NR, L = r.polls || [], p = L[L.length - 1]; if (!p || !p.open) return; var pv = ncLS('pv') || {}, k = r.id + ':' + p.id; pv[k] = +i; var ks = Object.keys(pv); if (ks.length > 200) delete pv[ks[0]]; ncLS('pv', pv); ncSend({ t: 'poll', op: 'vote', id: p.id, i: +i }); nvPollUi(); },
  nvPollClose: function () { var r = NR, L = r.polls || [], p = L[L.length - 1]; if (p) ncSend({ t: 'poll', op: 'close', id: p.id }); },
  nvPollHide: function () { var r = NR, L = r.polls || [], p = L[L.length - 1]; if (NV && p) { NV.pollHide = p.id; nvPollUi(); } },
  nvStudy: function () { nvStudySheet(NR || NV_LAST); },
  nvPdf: function (v) { var r = NR || NV_LAST, s = NCX.root.querySelector('.k-sheet[data-k=study]'); if (!r || !s) return; var kind = s.querySelector('[data-kind].on').getAttribute('data-kind'), sc = s.querySelector('[data-sc].on'), scope = sc ? sc.getAttribute('data-sc') : 'me'; s.remove(); nvPrint(nvStudyHtml(r, kind, scope)); },
  nvPick: function (v, b) { [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); },
  nvShare: function (v, b) { var on = b.getAttribute('aria-checked') !== 'true'; ncSend({ t: 'st', share: on }); b.setAttribute('aria-checked', on); b.classList.toggle('on', on); }
});

// ---------- ملف المذاكرة: ملخص (صفحتين) أو كامل، ملاحظاتي أو ملاحظات المجموعة — بيتعمل هنا ومابيتخزنش
function nvStudySheet(r) {
  if (!r) return; var all = !r.state || r.state.share !== 0 || r.me.host, host = r.me.host && NR === r;
  kSheet('study', 'ملف المذاكرة PDF', '<div class="k-vch" role="radiogroup" aria-label="النسخة"><button type="button" role="radio" aria-checked="true" class="on" data-nc="nvPick" data-kind="sum"><b>ملخص</b><span>المهم، والأجزاء اللي محتاجة مراجعة، والأسئلة</span></button><button type="button" role="radio" aria-checked="false" data-nc="nvPick" data-kind="full"><b>كامل</b><span>كل العلامات بالترتيب، والشات، والتظليلات والسبورة</span></button></div>'
    + (all ? '<div class="k-vch two" role="radiogroup" aria-label="ملاحظات مين"><button type="button" role="radio" aria-checked="false" data-nc="nvPick" data-sc="me"><b>ملاحظاتي أنا</b></button><button type="button" role="radio" aria-checked="true" class="on" data-nc="nvPick" data-sc="all"><b>ملاحظات المجموعة</b></button></div>' : '<p class="k-vnote">المضيف خلّى كل واحد ينزّل ملاحظاته بس.</p>')
    + (host ? '<button type="button" role="switch" class="k-vsw' + (r.state.share !== 0 ? ' on' : '') + '" aria-checked="' + (r.state.share !== 0) + '" data-nc="nvShare"><span>اسمح للكل ينزّلوا ملاحظات المجموعة</span><i></i></button>' : '')
    + '<p class="k-vnote">الملف بيتعمل على جهازك ويتنزّل PDF على طول.</p>', '<button type="button" class="k-pri" data-nc="nvPdf">' + ki('download', 18) + 'نزّل PDF</button>');
}
function nvPrint(h) {                                                  // كل حاجة غير الملف بتستخبى بـ style مباشر (أقوى من قواعد البوابة اللي عليها !important)، وبترجع بعد الطباعة
  var old = document.querySelector('.k-print'); if (old) old.remove(); document.body.insertAdjacentHTML('beforeend', h); document.documentElement.classList.add('k-printing');
  var hid = [].filter.call(document.body.children, function (e) { return !e.classList.contains('k-print') && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName); }).map(function (e) { var o = [e, e.style.getPropertyValue('display'), e.style.getPropertyPriority('display')]; e.style.setProperty('display', 'none', 'important'); return o; });
  var done = function () { hid.forEach(function (o) { if (o[1]) o[0].style.setProperty('display', o[1], o[2]); else o[0].style.removeProperty('display'); }); hid = []; document.documentElement.classList.remove('k-printing'); var p = document.querySelector('.k-print'); if (p) p.remove(); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done); setTimeout(function () { window.print(); setTimeout(done, 1500); }, 60);
}
function nvStudyHtml(r, kind, scope) {
  var R = r.room, v = r.vid, now = new Date(), full = kind === 'full', me = r.me.name, mine = function (n) { return scope !== 'me' || n === me; };
  var tl = function (t) { return v && v.kind === 'yt' ? '<a href="' + nvYtUrl(v.ref, t) + '">' + nvT(t) + '</a>' : nvT(t); };
  var M = Object.keys(r.hls).map(function (k) { return r.hls[k]; }).filter(function (h) { return h.k === 'vmark' && mine(h.name); }).sort(function (a, b) { return a.vt - b.vt; });
  var it = function (col, head, body) { return '<div class="it" style="border-color:' + col + '"><b>' + head + '</b>' + (body ? '<div dir="auto">' + body + '</div>' : '') + '</div>'; };
  var mk = function (h) { var t = NV_TAGS[h.tag] || NV_TAGS.note; return it(t[2], tl(h.vt) + ' • ' + t[0] + ' • ' + ncEsc(h.name), h.txt ? ncEsc(h.txt) : ''); };
  var P = {}; Object.keys(r.peers || {}).forEach(function (k) { P[r.peers[k].name] = 1; });
  var h = '<div class="k-print" dir="rtl"><h1>' + ncEsc(R.title) + '</h1><p class="m">Nutrition Coffee • ملف المذاكرة (' + (full ? 'كامل' : 'ملخص') + (scope === 'me' ? '، ملاحظاتي' : '') + ') • ' + ncEsc(now.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })) + '</p>'
    + (v ? '<p class="m">الفيديو: ' + (v.kind === 'yt' ? '<a href="' + nvYtUrl(v.ref, 0) + '">' + ncEsc(v.title || 'يوتيوب') + '</a>' : ncEsc(v.title || 'فيديو مؤقت (اتمسح بعد الجلسة)')) + (v.dur ? ' • ' + nvT(v.dur) : '') + '</p>' : '')
    + '<p class="m">الحاضرين: ' + Object.keys(P).map(ncEsc).join('، ') + '</p>' + (R.topic ? '<h2>هدف القعدة</h2><p>' + ncEsc(R.topic) + '</p>' : '');
  if (v && v.ch && v.ch.length) h += '<h2>فصول المحاضرة</h2>' + v.ch.map(function (c) { return it('#7EE0D2', tl(c.t), ncEsc(c.title)); }).join('');
  var imp = M.filter(function (x) { return x.tag === 'imp'; }), lost = M.filter(function (x) { return x.tag === 'lost'; }), qs = M.filter(function (x) { return x.tag === 'q'; });
  var cl = []; lost.forEach(function (x) { var c = cl[cl.length - 1]; if (c && x.vt - c.a <= 30) { c.b = x.vt; c.n[x.name] = 1; } else cl.push({ a: x.vt, b: x.vt, n: (function () { var o = {}; o[x.name] = 1; return o; })() }); });
  var chat = r.chat.filter(function (c) { return !c.sys && !c.ai && mine(c.name); }), chatQ = chat.filter(function (c) { return /[?؟]/.test(c.text); });
  if (!full) {
    h += '<h2>أهم النقط (' + ncAr(imp.length) + ')</h2>' + (imp.length ? imp.map(mk).join('') : '<p class="m">محدش علّم «مهم».</p>');
    if (cl.length) h += '<h2>أجزاء محتاجة مراجعة</h2>' + cl.map(function (c) { var n = Object.keys(c.n).length; return it('#F5B941', tl(c.a) + (c.b > c.a ? ' – ' + tl(c.b) : '') + ' • ' + ncAr(n) + ' ' + (n > 1 ? 'مش فاهمين' : 'مش فاهم'), ''); }).join('');
    if (qs.length || chatQ.length) h += '<h2>الأسئلة</h2>' + qs.map(mk).join('') + chatQ.slice(-15).map(function (c) { return it('#5CC8FF', (c.ref && c.ref.vt != null ? tl(c.ref.vt) + ' • ' : '') + ncEsc(c.name), ncEsc(c.text)); }).join('');
  } else {
    h += '<h2>كل العلامات بالترتيب (' + ncAr(M.length) + ')</h2>' + (M.length ? M.map(mk).join('') : '<p class="m">مفيش علامات على الفيديو.</p>');
    if (cl.length) h += '<h2>أجزاء محتاجة مراجعة</h2>' + cl.map(function (c) { var n = Object.keys(c.n).length; return it('#F5B941', tl(c.a) + (c.b > c.a ? ' – ' + tl(c.b) : '') + ' • ' + ncAr(n) + ' ' + (n > 1 ? 'مش فاهمين' : 'مش فاهم') + ' (' + Object.keys(c.n).map(ncEsc).join('، ') + ')', ''); }).join('');
    if (chat.length) h += '<h2>الشات (' + ncAr(chat.length) + ')</h2>' + chat.map(function (c) { return it(kmc(c.color).c, (c.ref && c.ref.vt != null ? tl(c.ref.vt) + ' • ' : '') + ncEsc(c.name) + ' • ' + new Date(c.ts).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }), ncEsc(c.text)); }).join('');
    var bk = Object.keys(r.hls).map(function (k) { return r.hls[k]; }).filter(function (x) { return x.k !== 'vmark' && x.k !== 'mark' && mine(x.name); }).sort(function (a, b) { return a.p - b.p || a.s - b.s; });
    var nt = r.notes.filter(function (n) { return n.k !== 'tr' && (n.k === 'ai' || mine(n.name)); });
    if (bk.length || nt.length) h += '<h2>التظليلات والملاحظات' + (R.book ? ' من «' + ncEsc(R.book) + '»' : '') + '</h2>' + bk.map(function (x) { return it(kmc(x.color).c, ncEsc(x.name) + (x.p ? ' • ص ' + ncAr(x.p) : ''), (x.txt ? ncEsc(x.txt) + '<br>' : '') + (x.q ? '<span class="q" dir="ltr">“' + ncEsc(x.q) + '”</span>' : '')); }).join('') + nt.map(function (n) { return it(n.k === 'ai' ? '#3DDC97' : kmc(n.color).c, (n.k === 'ai' ? 'Nutrition AI' : ncEsc(n.name)) + (n.p ? ' • ص ' + ncAr(n.p) : ''), ncEsc(n.ai && typeof ncAiText === 'function' ? ncAiText(n.ai) : n.txt)); }).join('');
    var ai = r.chat.filter(function (c) { return c.ai; }); if (ai.length) h += '<h2>ردود Nutrition AI (' + ncAr(ai.length) + ')</h2>' + ai.map(function (c) { return it('#3DDC97', 'Nutrition AI • طلبه ' + ncEsc(c.asker || ''), ncEsc(kNoEmo(c.text))); }).join('');
    var img = ''; try { if (NR === r && typeof NBD !== 'undefined' && NBD && NBD.cv && Object.keys(r.els).length) img = NBD.cv.toDataURL('image/png'); } catch (e) { img = ''; } if (img) h += '<h2>السبورة</h2><img src="' + img + '" alt="السبورة المشتركة">';
  }
  var PL = r.polls || []; if (PL.length) h += '<h2>الأسئلة السريعة</h2>' + PL.map(function (p) { return it('#9B8CFF', (p.vt >= 0 ? tl(p.vt) + ' • ' : '') + ncEsc(p.q) + ' • ' + ncAr(p.n) + ' جاوبوا', p.opts.map(function (o, i) { return ncEsc(o) + ': ' + ncAr(p.n ? Math.round(p.c[i] / p.n * 100) : 0) + '٪'; }).join(' • ')); }).join('');
  return h + '<p class="m">اتعمل على جهازك من غرفة «نيوترشن كوفي». الفيديو المرفوع بيتمسح بعد الجلسة. أي معلومة علاجية في الملاحظات من كلام الحاضرين، راجعها قبل ما تعتمد عليها.</p></div>';
}

// ================= 2.71 الفيديو المؤقت: رفع على أجزاء ٨ ميجا لـ R2، تشغيل بالأجزاء، لقطة للسبورة، فصول، وتسجيل محاضرة
// الحد العالي دلوقتي ثابت (NC.maxVid في الخادم)؛ لما الباقات تتفعّل، الحد هييجي من باقة المضيف.
var NV_VMAX = 4 * 1073741824, NV_PART = 8 * 1048576, NV_UP = null, NV_REC = null;
var NV_ACCEPT = '.mp4,.webm,.mov,.m4a,.mp3,video/mp4,video/webm,video/quicktime,audio/mpeg,audio/mp4,audio/x-m4a';
function nvGb(n) { return n >= 1073741824 ? ncAr(String(Math.round(n / 107374182.4) / 10).replace(/\.0$/, '')) + ' جيجا' : ncAr(Math.max(1, Math.round(n / 1048576))) + ' ميجا'; }
function nvSrc(v) { var r = NR; return v.ref.indexOf('vid?') === 0 ? ncBase() + '/api/nc/room/' + r.id + '/' + v.ref + (r.key ? '&k=' + r.key : '') : v.ref; }
function nvChAt(v, t) { var L = (v && v.ch) || [], i = -1; for (var k = 0; k < L.length; k++) if (L[k].t <= t + 0.2) i = k; return i; }
function nvChUi() {
  var r = NR, el = NCX.root && NCX.root.querySelector('#ncvch'); if (!el || !r) return; var v = r.vid, L = (v && v.ch) || [], c = nvCtl(), cur = nvChAt(v, nvCur());
  el.hidden = !L.length; if (NV) NV.ci = cur;
  el.innerHTML = L.map(function (x, i) { return '<span class="k-vcp' + (i === cur ? ' on' : '') + '" role="listitem"><button type="button" data-nc="nvGo" data-v="' + x.t + '"' + (i === cur ? ' aria-current="true"' : '') + '><i>' + nvT(x.t) + '</i>' + ncEsc(x.title) + '</button>'
    + (c ? '<button type="button" class="x" data-nc="nvChapDel" data-v="' + x.t + '" aria-label="شيل فصل ' + ncEsc(x.title) + '">' + ki('close', 12) + '</button>' : '') + '</span>'; }).join('');
  var on = el.querySelector('.on'); if (on && on.scrollIntoView && el.scrollWidth > el.clientWidth) { try { el.scrollLeft = on.offsetLeft - 12; } catch (e) { /* */ } }
}
// ---------- قبل الرفع: نتأكد إن الملف بيشتغل على الجهاز ده ونعرف مدته (من غير ما نرفع حاجة)
function nvProbe(f, cb) {
  var aud = /^audio\//.test(f.type) || /\.(mp3|m4a)$/i.test(f.name), el = document.createElement(aud ? 'audio' : 'video'), u = URL.createObjectURL(f), done = 0, tm;
  var fin = function (o) { if (done) return; done = 1; clearTimeout(tm); try { el.removeAttribute('src'); el.load(); } catch (e) { /* */ } URL.revokeObjectURL(u); o.audio = aud; cb(o); };
  tm = setTimeout(function () { fin({ dur: 0, unk: 1 }); }, 9000);
  el.preload = 'metadata'; el.muted = true;
  el.onloadedmetadata = function () { var d = isFinite(el.duration) ? el.duration : 0; if (aud || el.videoWidth) return fin({ dur: d }); el.onloadeddata = function () { fin({ dur: d, nopic: !el.videoWidth }); }; setTimeout(function () { fin({ dur: d, nopic: !el.videoWidth }); }, 2500); };
  el.onerror = function () { fin({ bad: 1 }); };
  el.src = u;
}
function nvFileCheck(f) {
  if (!f) return; if (!/\.(mp4|m4v|webm|mov|m4a|mp3)$/i.test(f.name) && !/^(video|audio)\//.test(f.type)) return ncToast('الصيغ المسموحة: MP4 وWebM وMOV وMP3 وM4A', 'err');
  if (f.size > NV_VMAX) return ncToast('الملف أكبر من ' + nvGb(NV_VMAX) + '. قصّه أو صغّر جودته الأول.', 'err');
  if (NV_UP) return ncToast('فيه فيديو بيترفع دلوقتي', 'err');
  ncToast('بنفحص الملف…', '');
  nvProbe(f, function (o) {
    if (!o.bad && !o.nopic) return nvUpStart(f, o);
    var d = kSheet('vwarn', 'الفيديو ده ممكن مايشتغلش عند الكل', '<p class="k-vnote">' + (o.bad ? 'جهازك مش عارف يشغّل الملف ده.' : 'الصوت شغال بس الصورة مش ظاهرة على جهازك.') + ' غالباً ده فيديو HEVC (H.265) من آيفون، وناس كتير على ويندوز وأندرويد مش هيشوفوه.</p><p class="k-vnote">الأضمن: حوّله MP4 (H.264) الأول، أو من الآيفون: الإعدادات ← الكاميرا ← الصيغ ← «الأكثر توافقاً».</p>',
      '<button type="button" class="k-btn" data-x="1">إلغاء</button><button type="button" class="k-pri" id="ncvwgo">ارفعه برضه</button>');
    d.querySelector('#ncvwgo').onclick = function () { kSheetClose(); nvUpStart(f, o); };
  });
}
// ---------- الرفع: جزء ورا جزء بإعادة محاولة، وتقدم وإلغاء، ولو خرجت من الغرفة الرفع يقف والجزء الناقص يتمسح
function nvPut(path, blob, U, onp) {
  return new Promise(function (res, rej) { var x = new XMLHttpRequest(); U.x = x; x.open('PUT', ncBase() + '/api/nc' + path); x.withCredentials = true;
    x.upload.onprogress = function (e) { if (e.lengthComputable && onp) onp(e.loaded / e.total); };
    x.onload = function () { var j = {}; try { j = JSON.parse(x.responseText); } catch (e) { j = {}; } if (x.status >= 200 && x.status < 300 && j.ok !== false) res(j); else { var er = new Error(j.error || 'تعذّر رفع الفيديو (' + x.status + ')'); er.hard = x.status >= 400 && x.status < 500 && [408, 409, 429].indexOf(x.status) < 0; rej(er); } };
    x.onerror = function () { rej(new Error('النت فصل أثناء الرفع')); }; x.onabort = function () { var e = new Error('اتلغى'); e.hard = 1; e.stop = 1; rej(e); }; x.send(blob); });
}
function nvUpStart(f, info) {
  var r = NR; if (!r || NV_UP) return; if (!nvCtl()) return ncToast('المضيف أو المقدّم بس يرفع فيديو', 'err');
  var n = Math.max(1, Math.ceil(f.size / NV_PART)), up = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), nm = String(f.name || 'فيديو').replace(/\.[a-z0-9]{2,4}$/i, '').slice(0, 120);
  var U = NV_UP = { f: f, n: n, p: 0, x: null, stop: 0, t0: Date.now(), name: nm, room: r };
  var q = function (k) { return '/room/' + r.id + '/vup?up=' + up + '&part=' + k + '&parts=' + n + '&size=' + f.size + '&pid=' + r.me.id + '&dur=' + Math.round((info && info.dur || 0) * 10) / 10 + '&name=' + encodeURIComponent(nm) + (r.key ? '&k=' + r.key : ''); };
  var send = function (k, tries) {
    if (U.stop || NR !== r) { var e0 = new Error('اتلغى'); e0.stop = 1; return Promise.reject(e0); }
    var blob = f.slice(k * NV_PART, Math.min(f.size, (k + 1) * NV_PART));
    return nvPut(q(k), blob, U, function (p) { U.p = (k * NV_PART + p * blob.size) / f.size; nvUpUi(); })
      .then(function (j) { U.p = Math.min(f.size, (k + 1) * NV_PART) / f.size; return k + 1 < n ? send(k + 1, 0) : j; }, function (e) { if (!U.stop && !e.hard && tries < 4) return new Promise(function (ok) { setTimeout(ok, 1500 * (tries + 1)); }).then(function () { return send(k, tries + 1); }); throw e; });
  };
  window.addEventListener('beforeunload', nvUnload); if (r.mode !== 'video') { if (kMob()) r.kv = 'book'; ncSetMode('video'); }
  nvUpUi();
  send(0, 0).then(function () { NV_UP = null; window.removeEventListener('beforeunload', nvUnload); nvUpUi(); ncToast('الفيديو اترفع واتعرض للكل', 'ok'); },
    function (e) { var stop = U.stop || e.stop; NV_UP = null; window.removeEventListener('beforeunload', nvUnload); nvUpUi(); if (NR === r) ncApi('DELETE', '/room/' + r.id + '/vup?pid=' + r.me.id + (r.key ? '&k=' + r.key : '')).catch(function () { /* */ }); if (!stop) ncToast(e.message || 'تعذّر رفع الفيديو', 'err'); });
}
function nvUnload(e) { if (NV_UP || NV_REC) { e.preventDefault(); e.returnValue = ''; return ''; } }
function nvUpStop(quiet) { var U = NV_UP; if (!U) return; U.stop = 1; try { if (U.x) U.x.abort(); } catch (e) { /* */ } if (quiet) { NV_UP = null; window.removeEventListener('beforeunload', nvUnload); } }
function nvUpUi() {
  var view = NCX.root && NCX.root.querySelector('#ncvvideo'); if (!view) return; var el = view.querySelector('#ncvup'), U = NV_UP;
  if (!U) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'ncvup'; el.className = 'k-vup'; el.setAttribute('role', 'status'); view.insertBefore(el, view.firstChild); }
  var pc = Math.max(0, Math.min(1, U.p)), sec = (Date.now() - U.t0) / 1000, left = pc > 0.02 && sec > 4 ? sec * (1 - pc) / pc : 0;
  el.innerHTML = '<div class="t">' + ki('upload', 18) + '<b dir="auto">' + ncEsc(U.name) + '</b><span>' + ncAr(Math.floor(pc * 100)) + '٪ من ' + nvGb(U.f.size) + (left ? ' • فاضل ' + (left > 90 ? ncAr(Math.ceil(left / 60)) + ' دقيقة' : ncAr(Math.ceil(left)) + ' ثانية') : '') + '</span><button type="button" class="k-sbtn" data-nc="nvUpCancel">إلغاء</button></div><div class="k-vupb"><i style="width:' + (pc * 100).toFixed(1) + '%"></i></div><small>سيب الصفحة دي مفتوحة لحد ما الرفع يخلص. الفيديو هيظهر للكل لوحده.</small>';
}
// ---------- لقطة من الفيديو المرفوع ⇐ صورة على السبورة (يوتيوب مابيسمحش)
function nvSnapGo() {
  var r = NR, a = NV && NV.a, v = a && a.v; if (!v || !v.videoWidth) return ncToast('اللقطة للفيديو المرفوع بس، بعد ما يبدأ يظهر', 'err');
  var t = a.time(), m = 1000, q = 0.82, out = '';
  try { for (var i = 0; i < 6; i++) { var sc = Math.min(1, m / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * sc); c.height = Math.round(v.videoHeight * sc); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q); if (out.length < 76000) break; m *= 0.78; q = Math.max(0.5, q - 0.07); } }
  catch (e) { return ncToast('تعذّر أخد لقطة من الفيديو ده', 'err'); }
  if (out.length >= 76000) return ncToast('اللقطة كبيرة قوي', 'err');
  var y = 0, els = r.els || {}; Object.keys(els).forEach(function (k) { var e = els[k]; if (e && isFinite(e.y)) y = Math.max(y, e.y + (isFinite(e.h) ? e.h : 0)); });
  var ww = 520, hh = Math.round(ww * v.videoHeight / v.videoWidth), id = ncBid(), el = { id: id, k: 'img', z: Date.now(), x: 40, y: y + 48, w: ww, h: hh, src: out };
  r.els[id] = el; ncSend({ t: 'el', ops: [{ op: 'put', id: id, v: el }] });
  if (typeof NBD !== 'undefined' && NBD) NBD.dirty = 1;
  ncToast('اللقطة (' + nvT(t) + ') اتحطت على السبورة', 'ok', ['افتح السبورة', function () { if (kMob()) kKv('board'); else NCA.mode('board'); }]);
}
// ---------- تسجيل محاضرة (الشاشة والصوت، أو الكاميرا) ⇐ تنزل على جهازك أو تترفع مؤقت للكل
function nvRecOk() { var md = navigator.mediaDevices; return !!(window.MediaRecorder && md && (md.getDisplayMedia || md.getUserMedia)); }
function nvRecMime() { var L = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']; for (var i = 0; i < L.length; i++) { try { if (MediaRecorder.isTypeSupported(L[i])) return L[i]; } catch (e) { /* */ } } return ''; }
function nvRecGo(kind) {
  var md = navigator.mediaDevices, scr = kind === 'scr', got = [];
  var src = scr ? md.getDisplayMedia({ video: { frameRate: 15 }, audio: true }) : md.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: { echoCancellation: true, noiseSuppression: true } });
  src.then(function (S) { got.push(S);
    var mic = scr ? md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })['catch'](function () { return null; }) : Promise.resolve(null);
    return mic.then(function (M) {
      if (M) got.push(M); var vt = S.getVideoTracks()[0], aus = [S].concat(M ? [M] : []).filter(function (x) { return x.getAudioTracks().length; }), ac = null, tracks = [vt];
      if (aus.length > 1) { var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); var dst = ac.createMediaStreamDestination(); aus.forEach(function (x) { ac.createMediaStreamSource(x).connect(dst); }); tracks = tracks.concat(dst.stream.getAudioTracks()); }
      else if (aus.length) tracks = tracks.concat(aus[0].getAudioTracks());
      var mime = nvRecMime(), rec = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: scr ? 1500000 : 2000000 } : undefined);
      var R = NV_REC = { rec: rec, parts: [], size: 0, t0: Date.now(), got: got, ac: ac, mime: rec.mimeType || mime || 'video/webm', iv: 0 };
      rec.ondataavailable = function (e) { if (e.data && e.data.size) { R.parts.push(e.data); R.size += e.data.size; if (R.size > NV_VMAX - NV_PART) nvRecStop(); } };
      rec.onstop = function () { nvRecDone(R); };
      vt.addEventListener('ended', function () { nvRecStop(); });
      rec.start(1000); R.iv = setInterval(nvRecUi, 1000); nvRecUi(); kSheetClose(); window.addEventListener('beforeunload', nvUnload);
    });
  })['catch'](function (e) { got.forEach(function (x) { x.getTracks().forEach(function (t) { t.stop(); }); }); if (!(e && e.name === 'NotAllowedError')) ncToast('تعذّر بدء التسجيل' + (e && e.name === 'NotFoundError' ? ': مفيش ' + (scr ? 'مايك' : 'كاميرا') : ''), 'err'); });
}
function nvRecStop(quiet) {
  var R = NV_REC; if (!R) return; if (quiet) R.quiet = 1; clearInterval(R.iv);
  try { if (R.rec.state !== 'inactive') R.rec.stop(); else nvRecDone(R); } catch (e) { nvRecDone(R); }
}
function nvRecDone(R) {
  if (R.done) return; R.done = 1; NV_REC = null; window.removeEventListener('beforeunload', nvUnload); nvRecUi();
  R.got.forEach(function (x) { x.getTracks().forEach(function (t) { t.stop(); }); }); try { if (R.ac) R.ac.close(); } catch (e) { /* */ }
  if (R.quiet || !R.size) return;
  var mp4 = /mp4/.test(R.mime), dur = (Date.now() - R.t0) / 1000, d = new Date(), nm = 'محاضرة ' + d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) + ' ' + d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  var f; try { f = new File(R.parts, nm + (mp4 ? '.mp4' : '.webm'), { type: mp4 ? 'video/mp4' : 'video/webm' }); } catch (e) { f = new Blob(R.parts, { type: mp4 ? 'video/mp4' : 'video/webm' }); f.name = nm + (mp4 ? '.mp4' : '.webm'); }
  var u = URL.createObjectURL(f);
  var s = kSheet('vrecd', 'التسجيل جاهز', '<p class="k-vnote">مدته <bdi>' + nvT(dur) + '</bdi>، وحجمه ' + nvGb(f.size) + '</p><p class="k-vnote">نزّله على جهازك علشان يفضل معاك. ولو عايز الكل يتفرج عليه دلوقتي، ارفعه مؤقت (بيتمسح بعد الغرفة).</p>',
    '<a class="k-btn" href="' + u + '" download="' + ncEsc(f.name) + '">' + ki('download', 18) + 'نزّله على جهازك</a>' + (NR && nvCtl() ? '<button type="button" class="k-pri" id="ncvrup">' + ki('upload', 18) + 'اعرضه للكل</button>' : ''));
  var b = s.querySelector('#ncvrup'); if (b) b.onclick = function () { kSheetClose(); nvUpStart(f, { dur: dur }); };
}
function nvRecUi() {
  var root = NCX.root; if (!root) return; var el = root.querySelector('#ncvrec'), R = NV_REC;
  if (!R) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'ncvrec'; el.className = 'k-vrec'; el.setAttribute('role', 'status'); root.appendChild(el); }
  el.innerHTML = '<i></i><b>بتسجّل</b><span><bdi>' + nvT((Date.now() - R.t0) / 1000) + '</bdi>، ' + nvGb(R.size) + '</span><button type="button" class="k-sbtn on" data-nc="nvRecEnd">وقّف</button>';
}
Object.assign(NCA, {
  nvFilePick: function () { var i = document.createElement('input'); i.type = 'file'; i.accept = NV_ACCEPT; i.onchange = function () { kSheetClose(); nvFileCheck(i.files[0]); }; i.click(); },
  nvUpCancel: function () { nvUpStop(); },
  nvSnap: function () { nvSnapGo(); },
  nvChap: function () {
    var r = NR; if (!r.vid || !nvCtl()) return; var t = Math.round(nvCur() * 10) / 10;
    var d = kSheet('vchap', 'فصل جديد عند ' + nvT(t), '<label class="k-sr" for="ncvct">عنوان الفصل</label><input class="k-in" id="ncvct" maxlength="80" dir="auto" placeholder="مثلاً: احتياجات البروتين">', '<button type="button" class="k-pri" id="ncvctgo">احفظ</button>');
    var i = d.querySelector('#ncvct'), go = function () { var ti = i.value.trim(); if (!ti) { i.focus(); return; } ncSend({ t: 'vid', op: 'chap', at: t, title: ti }); kSheetClose(); };
    d.querySelector('#ncvctgo').onclick = go; i.onkeydown = function (e) { if (e.key === 'Enter') go(); }; setTimeout(function () { i.focus(); }, 60);
  },
  nvChapDel: function (v) { ncSend({ t: 'vid', op: 'chap', at: +v, del: 1 }); },
  nvRec: function () {
    if (NV_REC) return; var md = navigator.mediaDevices, scr = !!(md && md.getDisplayMedia) && !kMob();
    var d = kSheet('vrec', 'سجّل محاضرة', '<p class="k-vnote">التسجيل بيفضل على جهازك لحد ما توقّفه. بعدها تنزّله أو تعرضه للكل مؤقت.</p><div class="k-vch' + (scr ? ' two' : '') + '">'
      + (scr ? '<button type="button" data-nc="nvRecK" data-v="scr"><b>' + ki('page', 18) + ' الشاشة والصوت</b><span>شرايح أو أي شاشة، ومعاها صوتك</span></button>' : '')
      + '<button type="button" data-nc="nvRecK" data-v="cam"><b>' + ki('users', 18) + ' الكاميرا والصوت</b><span>إنت بتشرح قدام الكاميرا</span></button></div>');
    return d;
  },
  nvRecK: function (v) { nvRecGo(v); },
  nvRecEnd: function () { nvRecStop(); }
});
window.ncVidT = { send: function (o) { return ncSend(o); }, act: NCA, nv: function () { return NV; }, at: function (v) { return nvAt(v); }, seekAll: function (t) { nvSeekAll(t); }, study: function (k, s, last) { return nvStudyHtml(last ? NV_LAST : NR, k, s); }, print: function (h) { nvPrint(h); }, kv: function (v) { kKv(v); }, close: function () { kSheetClose(); } };      // لاختبارات الجودة زي ncDebug

// Reuse the room's authenticated poll channel for class feedback outside video.
NCA.coffeePulse=function(){
 if(!NR)return;
 var L=NR.polls||[],p=L[L.length-1],h='<p>النتائج مجمّعة. التصويت مرتبط بعضو الغرفة لمنع التكرار.</p>',f='';
 if(p){
  var voted=(ncLS('pv')||{})[NR.id+':'+p.id]!==undefined;
  h+='<h3>'+ncEsc(p.q)+'</h3>'+p.opts.map(function(o,i){
   var pc=p.n?Math.round(p.c[i]*100/p.n):0;
   return p.open&&!voted&&!nvCtl()?'<button class="k-btn wide" data-nc="nvVote" data-v="'+i+'">'+ncEsc(o)+'</button>':'<p>'+ncEsc(o)+' · '+ncAr(pc)+'٪</p><progress max="100" value="'+pc+'"></progress>';
  }).join('')+'<p>'+ncAr(p.n)+' إجابة</p>';
 }
 if(nvCtl())f=p&&p.open?'<button class="k-pri" data-nc="nvPollClose">أنهِ التصويت</button>':'<button class="k-pri" data-nc="coffeeStartPulse">اسأل عن الفهم الآن</button>';
 if(!p&&!nvCtl())h+='<p>لسه مفيش سؤال.</p>';
 kSheet('pulse','مؤشر الفهم',h,f);
};
NCA.coffeeStartPulse=function(){
 if(!nvCtl())return;
 if(NR.vid&&NR.vid.playing&&!confirm('الفيديو هيتوقف مؤقتًا. نبدأ التصويت؟'))return;
 ncSend({t:'poll',op:'new',q:'إيه مدى وضوح الجزء ده؟'+(NR.mode==='book'?' ص '+ncAr(NR.page):''),opts:['فهمته','محتاج مثال','مش واضح','عندي اعتراض']});
};
