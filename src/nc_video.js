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
function nvYt(el, id, ev) {
  var a = { fine: 0, ready: 0, p: null, st: -1, alive: 1 }, host = document.createElement('div'); el.appendChild(host);
  nvYtLoad(function () {
    if (!a.alive) return;
    a.p = new YT.Player(host, { host: 'https://www.youtube-nocookie.com', videoId: id, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, controls: 0, disablekb: 1, modestbranding: 1, iv_load_policy: 3, fs: 0, origin: location.origin },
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
  v.addEventListener('error', function () { ev.err('bad'); });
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
  if (!v) { if (NV) nvKill(); view.innerHTML = nvEmptyHtml(); return; }
  if (NV && NV.key === key && view.querySelector('#ncvp')) return nvUi();
  nvKill(); view.innerHTML = '<div class="k-vid"><div class="k-vbox"><div class="k-vp" id="ncvp"></div><div class="k-vov" id="ncvov" hidden></div></div>'
    + '<div class="k-vbar" id="ncvbar" dir="ltr"></div><div class="k-vpoll" id="ncvpoll"></div><div class="k-vstudy" id="ncvstudy" role="toolbar" aria-label="أدوات المذاكرة"></div><div class="k-vmk" id="ncvmk" aria-label="العلامات"></div></div>';
  NV = { key: key, a: null, solo: 0, blk: 0, wantAt: 0, vol: 1, duck: 0, quietAt: 0, durSent: 0, endSent: 0, err: '' };
  var ev = { ready: function () { nvTick(); nvUi(); }, state: function () { nvBarUi(); }, err: function (c) { if (!NV) return; NV.err = c; nvOv(); }, blocked: function () { nvBlocked(); } };
  var el = view.querySelector('#ncvp');
  NV.a = v.kind === 'yt' ? nvYt(el, v.ref, ev) : nvFile(el, v.ref, ev);
  NV.iv = setInterval(nvTick, 400); nvUi();
}
function nvTick() {
  var r = NR, v = r && r.vid, a = NV && NV.a; if (!v || !a || !a.ready) return;
  nvDuck(a);
  if (nvCtl() && !v.dur && !NV.durSent && a.dur() > 0) { NV.durSent = 1; ncSend({ t: 'vid', op: 'dur', dur: a.dur() }); }
  if (NV.solo) return nvBarTime();
  var tg = nvAt(v), cur = a.time(), d = tg - cur, ad = Math.abs(d), end = v.dur && tg >= v.dur - 0.3;
  if (!v.playing || end) {
    if (a.playing()) a.pause(); if (ad > 0.4 && !end) a.seek(tg); NV.wantAt = 0; nvBlockedOff();
    if (end && v.playing && nvCtl() && !NV.endSent) { NV.endSent = 1; ncSend({ t: 'vid', op: 'pause', pos: v.dur }); }
  } else if (!a.playing()) {
    if (!NV.wantAt) NV.wantAt = Date.now(); if (ad > 0.4) a.seek(tg); a.rate(v.rate); a.play();
    if (Date.now() - NV.wantAt > 2500) nvBlocked();
  } else {
    NV.wantAt = 0; nvBlockedOff(); NV.endSent = 0;
    if (ad > (a.fine ? 1 : 0.7)) { a.seek(tg + (a.fine ? 0.05 : 0.2)); a.rate(v.rate); }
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
  if (NV.err) h = '<div class="k-vmsg">' + ki('film', 28) + '<b>' + ({ embed: 'صاحب الفيديو مش سامح يتعرض بره يوتيوب', gone: 'الفيديو اتمسح أو بقى خاص', load: 'يوتيوب مش بيفتح من الشبكة دي', bad: 'الفيديو مش بيشتغل' }[NV.err] || 'الفيديو مش بيشتغل') + '</b>' + (nvCtl() ? '<button type="button" class="k-sbtn on" data-nc="nvAdd">حط فيديو تاني</button>' : '<span>المضيف هيحط فيديو تاني</span>') + '</div>';
  else if (NV.blk) h = '<button type="button" class="k-vtap" data-nc="nvTap">' + ki('play', 30) + '<b>اضغط علشان تنضم للتشغيل</b><span>المتصفح بيستنى ضغطة منك قبل الصوت</span></button>';
  else if (!v.playing && v.hold) h = '<div class="k-vhold">' + ki('hand', 22) + '<b>' + ncEsc(ncFirst(v.hold)) + ' عنده سؤال</b>' + (nvCtl() ? '<button type="button" class="k-sbtn on" data-nc="nvPlay">كمّل</button>' : '<span>الفيديو واقف للكل</span>') + '</div>';
  o.innerHTML = h; o.hidden = !h;
}
function nvUi() { nvBarUi(); nvStudyUi(); nvMarksUi(); nvPollUi(); nvOv(); nvHeadUi(); }
function nvBarUi() {
  var r = NR, b = NCX.root && NCX.root.querySelector('#ncvbar'); if (!b || !r || !r.vid) return; var v = r.vid, c = nvCtl(), a = NV && NV.a, on = v.playing && !(v.dur && nvAt(v) >= v.dur - 0.3);
  var dots = (v.dur ? nvMarks().map(function (h) { var t = NV_TAGS[h.tag] || NV_TAGS.note; return '<button type="button" class="k-vdot" style="left:' + Math.min(100, h.vt / v.dur * 100).toFixed(2) + '%;background:' + t[2] + '" data-nc="nvGo" data-v="' + h.vt + '" aria-label="' + t[0] + ' عند ' + nvT(h.vt) + '" title="' + ncEsc(ncFirst(h.name)) + ' • ' + t[0] + (h.txt ? ': ' + ncEsc(h.txt.slice(0, 60)) : '') + '"></button>'; }).join('') : '');
  b.innerHTML = (c ? '<button type="button" class="k-vbtn main" data-nc="' + (on ? 'nvPause' : 'nvPlay') + '" aria-label="' + (on ? 'إيقاف للكل' : 'تشغيل للكل') + '">' + ki(on ? 'pause' : 'play', 22, 2.2) + '</button>' : '')
    + '<button type="button" class="k-vbtn" data-nc="nvBack" aria-label="' + (c ? 'رجوع ١٠ ثواني للكل' : 'رجوع ١٠ ثواني ليك بس') + '" title="' + (c ? 'رجوع ١٠ ثواني للكل' : 'رجوع ١٠ ثواني ليك بس') + '">' + ki('back10', 20) + '</button>'
    + '<span class="k-vtm"><b id="ncvcur">' + nvT(a && a.ready ? a.time() : nvAt(v)) + '</b> / ' + (v.dur ? nvT(v.dur) : '–') + '</span>'
    + '<div class="k-vtrack" id="ncvtrack" data-nc="nvSeek" role="slider" aria-label="مكان التشغيل" aria-valuemin="0" aria-valuemax="' + Math.round(v.dur || 0) + '" tabindex="0"><i id="ncvfill"></i>' + dots + '</div>'
    + (c ? '<button type="button" class="k-vbtn rate" data-nc="nvRate" aria-label="سرعة التشغيل للكل">' + ncAr(v.rate) + '×</button>' : '')
    + (!c && on ? '<button type="button" class="k-vhb" data-nc="nvHold" dir="rtl">' + ki('hand', 18) + '<span>استنى، عندي سؤال</span></button>' : '');
  nvBarTime(); nvSoloUi();
}
function nvBarTime() {
  var r = NR, v = r && r.vid; if (!v) return; var t = nvCur(), c = NCX.root.querySelector('#ncvcur'), f = NCX.root.querySelector('#ncvfill');
  if (c) c.textContent = nvT(t); if (f) f.style.width = (v.dur ? Math.min(100, t / v.dur * 100) : 0).toFixed(2) + '%';
}
function nvSoloUi() {
  var s = NCX.root.querySelector('#ncvsolo'), w = NCX.root.querySelector('.k-vid'); if (!w) return;
  if (NV && NV.solo) { if (!s) w.insertAdjacentHTML('afterbegin', '<div class="k-vsolo" id="ncvsolo"><span>' + ki('sync', 16) + 'بتتفرج لوحدك</span><button type="button" class="k-sbtn on" data-nc="nvRejoin">ارجع للمجموعة</button></div>'); }
  else if (s) s.remove();
}
function nvStudyUi() {
  var r = NR, s = NCX.root && NCX.root.querySelector('#ncvstudy'); if (!s || !r) return; var c = nvCtl();
  s.innerHTML = ['imp', 'q', 'lost', 'note'].map(function (k) { var t = NV_TAGS[k]; return '<button type="button" class="k-vmb" data-nc="nvMark" data-v="' + k + '" style="--c:' + t[2] + '">' + ki(t[1], 18) + '<span>' + t[0] + '</span></button>'; }).join('')
    + (c ? '<span class="k-vsep"></span><button type="button" class="k-vmb host" data-nc="nvPollNew">' + ki('poll', 18) + '<span>سؤال سريع</span></button><button type="button" class="k-vmb host" data-nc="nvAdd">' + ki('film', 18) + '<span>غيّر الفيديو</span></button>' : '');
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
    + '<div class="k-vopt off" aria-disabled="true"><span class="h">' + ki('upload', 18) + 'ارفع فيديو مؤقت <em>قريباً</em></span><small>يتمسح لوحده بعد ما الغرفة تتقفل.</small></div></form>';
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
ncRoomLeave = function (s) { nvKill(); return nvLeave0(s); };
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
  NV_LAST = r; if (el && any) el.insertAdjacentHTML('beforeend', '<button type="button" class="k-btn wide" data-nc="nvStudy">' + ki('download', 18) + 'نزّل ملف المذاكرة</button><span class="k-vnote">الفيديو المرفوع بيتمسح مع قفل الغرفة. الملف ده بيتعمل على جهازك.</span>');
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
    + '<p class="k-vnote">الملف بيتعمل على جهازك. اختار «حفظ كـ PDF» من نافذة الطباعة.</p>', '<button type="button" class="k-pri" data-nc="nvPdf">' + ki('download', 18) + 'نزّل PDF</button>');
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
window.ncVidT = { send: function (o) { return ncSend(o); }, act: NCA, nv: function () { return NV; }, at: function (v) { return nvAt(v); }, seekAll: function (t) { nvSeekAll(t); }, study: function (k, s, last) { return nvStudyHtml(last ? NV_LAST : NR, k, s); }, print: function (h) { nvPrint(h); }, kv: function (v) { kKv(v); }, close: function () { kSheetClose(); } };      // لاختبارات الجودة زي ncDebug
