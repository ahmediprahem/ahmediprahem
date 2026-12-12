// ================= 2.83 Zenha Smart Transcript — منظومة تفريغ وتلخيص المحاضرات في «نيوترشن كوفي» (فوق 2.72–2.78 من غير ما نشيل حاجة)
// المسارات بالترتيب: (1) تفريغ محفوظ على جهازك لنفس الفيديو، (2) ملف ترجمة SRT/VTT/TXT، (3) ملف الصوت أو الفيديو الأصلي، (4) تبويب محاضرة مستقل
// بيشارك صوته هو بس (يوتيوب)، (5) صوت تبويب الاجتماع نفسه كآخر حل (القديم). ترجمة يوتيوب الرسمية بتحتاج إذن صاحب القناة (OAuth) فمش متاحة لفيديو حد تاني.
// اللغة: تلقائي/عربي/إنجليزي/مخلوط (Whisper متعدد اللغات من غير ما نجبره). النص الأصلي بيفضل زي ما اتقال، والتصحيح بالقاموس والترجمة طبقات منفصلة.
// الملخص العلمي العربي: ملاحظات لكل جزء ⇐ ملخص نهائي (ولو الملاحظات طويلة: ملاحظات الملاحظات)، بـ٣ مستويات، ومن كلام المحاضر بس. كله على الجهاز + PDF.
var ST = { ylg: {}, yt: null, view: ncLS('trview') || 'raw', lvl: ncLS('trlvl') || 'm', sum: {}, notes: {}, busy: '', prog: '', trx: {}, sv: 0, hint: {}, fileRun: null };
var ST_LANG = { auto: 'تلقائي', ar: 'عربي', en: 'English', mix: 'عربي + English' };
function stLang() { var v = ncLS('trlang'); return ST_LANG[v] ? v : 'auto'; }
function stHint() { var r = NR, k = r && r.vid ? r.vid.id + stLang() : ''; if (!k) return ''; if (!ST.hint[k]) ST.hint[k] = ngHint(((r.room && r.room.title) || '') + ' ' + (r.vid.title || ''), stLang()); return ST.hint[k]; }
function stKey(v) { v = v || (NR && NR.vid); if (!v) return ''; return v.kind === 'yt' ? 'yt:' + v.ref : 'f:' + String(v.title || '').slice(0, 60) + ':' + Math.round(v.dur || 0); }
function stHash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function stSrc(v) { return v && v.kind === 'yt' ? nvYtUrl(v.ref) : 'ملف مرفوع في الغرفة: ' + ((v && v.title) || ''); }
function stDur(r) { var v = r && r.vid, d = v && v.dur || 0; try { var pd = NV && NV.a && NV.a.dur ? +NV.a.dur() || 0 : 0; if (pd > 0) d = pd; } catch (e) { /* مدة المشغّل الحالي أدق من المحفوظة */ } var S = r && r.vtr && r.vtr.segs || []; return Math.max(d || 0, S.length ? S[S.length - 1].e : 0); }

// ---------- منع التكرار: نفس الوقت تقريباً ونفس الكلام (أو كلام جوه كلام) = مقطع مكرر
function stDedup(old, add) {
  return (add || []).filter(function (z) {
    var a = ntNorm(z.x).replace(/\s+/g, ' ').trim(); if (!a) return false;
    return !old.some(function (q) { if (Math.abs(q.t - z.t) > 3 && !(z.t >= q.t - 0.5 && z.t < (q.e || q.t) - 0.5)) return false; var b = ntNorm(q.x).replace(/\s+/g, ' ').trim(); return a === b || (a.length > 20 && b.indexOf(a) >= 0) || (b.length > 20 && a.indexOf(b) >= 0); });
  });
}

// ---------- (1) الحفظ على الجهاز والاستئناف: التفريغ بيتحفظ عند اللي بيفرّغ (المضيف/المقدّم) بس، وهو اللي يمسحه
function stSaved(r) {
  if (!r || !r.vid || !nvCtl() || NCX.guest) return; clearTimeout(ST.sv);
  ST.sv = setTimeout(function () {
    var v = r.vid, S = r.vtr && r.vtr.vid === v.id ? r.vtr.segs : []; if (!S.length) return; var k = stKey(v), id = stHash(k);
    var rec = { k: k, title: v.title || '', src: stSrc(v), dur: stDur(r), at: Date.now(), segs: S.map(function (s) { return [s.t, s.e, s.x]; }), lg: NT && NT.lg || null };
    var idx = (ncLS('trsx') || []).filter(function (x) { return x.id !== id; }); idx.unshift({ id: id, k: k, title: rec.title, mins: Math.round(rec.dur / 60), at: rec.at });
    while (idx.length) { if (ncLS('trs.' + id, rec) !== null && ncLS('trsx', idx.slice(0, 20)) !== null) break; var old = idx.pop(); if (!old || old.id === id) break; try { localStorage.removeItem('nc.trs.' + old.id); } catch (e) { /* */ } }      // المساحة خلصت: الأقدم يتمسح
  }, 1500);
}
function stLocal(v) { var k = stKey(v); return k ? ncLS('trs.' + stHash(k)) : null; }
function stPush(r, segs, done) {                                          // يبعت أجزاء للغرفة ٦٠ ورا ٦٠ (الغرفة بتمنع المكرر)
  var v = r.vid, i = 0; (function nx() { if (NR !== r || !r.vid || r.vid.id !== v.id) return; var b = segs.slice(i, i + 60); if (!b.length) return done && done(); ncSend({ t: 'vtr', op: 'add', vid: v.id, segs: b }); i += 60; setTimeout(nx, 120); })();
}

// ---------- الأجزاء الناقصة (أكبر من ٢٠ ثانية) لحد آخر حتة اتفرّغت، وبعدها «لسه»
function stGaps(r) {
  var S = r && r.vtr && r.vid && r.vtr.vid === r.vid.id ? r.vtr.segs : []; if (!S.length) return { gaps: [], tail: 0, end: 0 };
  var C = []; S.forEach(function (s) { var c = C[C.length - 1], e = Math.max(s.t, s.e || s.t); if (c && s.t - c[1] < 20) c[1] = Math.max(c[1], e); else C.push([s.t, e]); });
  var g = [], prev = 0; C.forEach(function (c) { if (c[0] - prev >= 20) g.push([prev, c[0]]); prev = Math.max(prev, c[1]); });
  var dur = stDur(r); return { gaps: g, tail: dur - prev >= 20 ? prev : 0, end: dur };
}

// ---------- (4) تبويب المحاضرة المستقل (يوتيوب): صوت المحاضرة معزول عن الاجتماع، والتبويبين بيتكلموا من غير سيرفر (BroadcastChannel)
function stLocalMute(on) { try { if (NV && NV.a && NV.a.p && NV.a.p.mute) { if (on) NV.a.p.mute(); else NV.a.p.unMute(); } } catch (e) { /* */ } }
function stPlayer() {
  var r = NR, v = r && r.vid; if (!v || v.kind !== 'yt' || !nvCtl() || NCX.guest) return; if (ntReady()) return ncToast('التفريغ محتاج ربط «محطة زنها» من الإعدادات', 'err');
  if (!window.BroadcastChannel) return ncToast('المتصفح ده قديم. استعمل كروم أو إيدج على الكمبيوتر.', 'err');
  if (NT && !NT.remote) ntStop();
  var T = NT && NT.remote && NT.vid === v.id ? NT : null;
  if (!T) {
    var ch = 'zncp' + Math.random().toString(36).slice(2, 12);
    T = NT = { vid: v.id, remote: 1, ch: ch, bc: new BroadcastChannel(ch), q: [], pend: [], busy: 0, sec: 0, cov: ntCov(ntSegs()), err: 0, lg: {}, last: 0, ok: 0, cap: 0 };
    T.bc.onmessage = function (e) { stRemoteMsg(T, e.data || {}); };
    T.iv = setInterval(function () { stRemoteTick(T); }, 500);
    T.onl = function () { stDrain(T); }; window.addEventListener('online', T.onl);
    ncSend({ t: 'vtr', op: 'on', vid: v.id, on: 1 });
  }
  var w = window.open('/nc/player#' + encodeURIComponent(JSON.stringify({ ch: T.ch, yt: v.ref, t: Math.floor(nvCur()), title: (v.title || (r.room && r.room.title) || '').slice(0, 120) })), 'zenha-nc-player');
  if (!w) ncToast('المتصفح منع فتح التبويب. اسمح بالنوافذ المنبثقة للموقع ده وجرّب تاني.', 'err'); ntUi();
}
function stRemoteMsg(T, m) {
  if (NT !== T) return; T.last = Date.now();
  if (m.t === 'hello') { T.ok = 1; T.lost = 0; stLocalMute(1); ntUi(); }
  else if (m.t === 'hb') { if (!T.ok || T.lost) { T.ok = 1; T.lost = 0; stLocalMute(1); ntUi(); } if (!!m.cap !== !!T.cap) { T.cap = m.cap ? 1 : 0; ntUi(); } }
  else if (m.t === 'cap') { T.cap = m.on ? 1 : 0; ntUi(); }
  else if (m.t === 'bye') { T.lost = 1; stLocalMute(0); ncToast('تبويب المحاضرة اتقفل. افتحه تاني والتفريغ هيكمّل من نفس المكان.', 'err', ['افتحه', stPlayer]); ntUi(); }
  else if (m.t === 'yterr') ncToast('يوتيوب مانع تشغيل الفيديو ده خارج موقعه، فمش هينفع يتفرّغ من التبويب. ارفع ملف الصوت أو ترجمة SRT.', 'err');
  else if (m.t === 'chunk' && typeof m.wav === 'string' && m.sec > 1) {
    var mid = (m.t0 + m.t1) / 2; if (ntIn(mid) || T.off) return; var span = [m.t0, m.t1]; T.cov.push(span);
    var c = { t0: m.t0, t1: m.t1, sec: m.sec, span: span, wav: m.wav };
    if (!navigator.onLine) { T.pend.push(c); if (T.pend.length > 60) T.pend.shift(); ntUi(); return; }      // النت فاصل: الأجزاء بتستنى وماتضيعش
    T.q.push(c); if (T.q.length > 40) T.q.shift(); ntPump();
  }
}
function stDrain(T) { if (NT !== T) return; while (T.pend.length) T.q.push(T.pend.shift()); ntPump(); ntUi(); }
function stRemoteTick(T) {
  if (NT !== T) return; var a = NV && NV.a, st = { t: 'st', pos: a ? a.time() : nvCur(), playing: !!(a && a.playing()), rate: 1, now: Date.now(), cov: T.cov.slice(-400) };
  try { st.rate = a && a.p && a.p.getPlaybackRate ? +a.p.getPlaybackRate() || 1 : 1; } catch (e) { /* */ }
  try { T.bc.postMessage(st); } catch (e) { /* */ }
  if (T.ok && !T.lost && Date.now() - T.last > 6000) { T.lost = 1; stLocalMute(0); ncToast('تبويب المحاضرة مش بيرد (اتقفل أو المتصفح وقّفه).', 'err', ['افتحه', stPlayer]); ntUi(); }
  if (navigator.onLine && T.pend.length) stDrain(T);
}
function stRemoteOff(T) { try { T.bc.postMessage({ t: 'stop' }); } catch (e) { /* */ } T.cap = 0; }
function stRemoteEnd(T) { clearInterval(T.iv); window.removeEventListener('online', T.onl); try { T.bc.postMessage({ t: 'stop' }); T.bc.close(); } catch (e) { /* */ } stLocalMute(0); }

// ---------- (2.85) يوتيوب العام من الرابط مباشرة: المحطة بتبعت الرابط لـ Gemini جزء جزء (١٠ دقايق)، والجزء المتغطّي بيتخطّى
function stCovFrac(t0, t1) {
  var C = ntSegs().map(function (s) { return [Math.max(t0, s.t), Math.min(t1, Math.max(s.e || 0, s.t + 3))]; }).filter(function (c) { return c[1] > c[0]; }).sort(function (a, b) { return a[0] - b[0]; }), tot = 0, end = t0;
  C.forEach(function (c) { var a = Math.max(c[0], end); if (c[1] > a) { tot += c[1] - a; end = c[1]; } }); return tot / Math.max(1, t1 - t0);
}
function stYt() {
  var r = NR, v = r && r.vid; if (!v || v.kind !== 'yt' || !nvCtl() || NCX.guest || ST.yt) return; if (ntReady()) return ncToast('التفريغ محتاج ربط «محطة زنها» من الإعدادات', 'err');
  if (NT && !NT.off) return ncToast('وقّف التفريغ الشغال الأول', 'err');
  var dur = stDur(r); if (!dur || dur < 5) return ncToast('شغّل الفيديو ثانية واحدة علشان نعرف مدته، وجرّب تاني', 'err');
  var C = [], t; for (t = 0; t < dur; t += 600) C.push([t, Math.min(dur, t + 600)]);
  var J = C.filter(function (c) { return c[1] - c[0] >= 5 && stCovFrac(c[0], c[1]) < 0.7; }); if (!J.length) return ncToast('المحاضرة متفرّغة كلها بالفعل', 'ok');
  var Y = ST.yt = { vid: v.id, i: 0, n: J.length, add: 0, stop: 0, lg: {} }, retry = 0;
  ncSend({ t: 'vtr', op: 'on', vid: v.id, on: 1 }); ntSheetUi();
  var end = function (msg, kind) { if (ST.yt === Y) ST.yt = null; ncSend({ t: 'vtr', op: 'on', vid: v.id, on: 0 }); ntSheetUi(); if (msg) ncToast(msg, kind || 'ok'); };
  (function nx() {
    if (ST.yt !== Y || NR !== r || !r.vid || r.vid.id !== v.id) return; if (Y.stop) return end('اتوقف التفريغ. اللي اتفرّغ اتحفظ، ولما تكمّل هيبدأ من الأجزاء الناقصة.');
    if (Y.i >= J.length) return end(Y.add ? 'خلص التفريغ من يوتيوب (' + ncAr(Y.add) + ' سطر)' : 'Gemini مالقاش كلام في المحاضرة دي', Y.add ? 'ok' : 'err');
    var c = J[Y.i]; Y.i++; ntSheetUi();
    ntApi('/v1/ai/ncyt', { ref: v.ref, t0: c[0], t1: c[1], lang: stLang() === 'auto' ? '' : stLang(), hint: stHint(), title: (v.title && v.title !== 'فيديو يوتيوب' ? v.title : (r.room && r.room.title) || '').slice(0, 120) }).then(function (j) {
      retry = 0; if (j.lang) { Y.lg[j.lang] = (Y.lg[j.lang] || 0) + 10; ST.ylg[v.id] = Y.lg; }
      var add = stDedup(ntSegs(), (j.segs || []).map(function (z) { return { t: z.s, e: z.e, x: z.x }; })); Y.add += add.length;
      if (add.length) stPush(r, add, function () { setTimeout(nx, 300); }); else nx();
    }, function (e) {
      var code = e && e.code;
      if (code === 'ytbad' || code === 'trlimit' || code === 'trbusy' || code === 'role' || code === 'off') return end((e && e.message) || 'وقف التفريغ', 'err');
      if (retry < 2) { retry++; Y.i--; return setTimeout(nx, navigator.onLine ? 4000 : 8000); }
      retry = 0; ncToast('جزء ' + nvT(c[0]) + '–' + nvT(c[1]) + ' ماتفرّغش وهيفضل في «الأجزاء الناقصة»', 'err'); nx();
    });
  })();
}

// ---------- (2) ملفات الترجمة: SRT / VTT / TXT (بتوقيت [دقيقة:ثانية] لو موجود، وإلا بتتوزع على مدة الفيديو)
function stTs(s) { var m = /(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?/.exec(s || ''); if (!m) return null; return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[4] ? +('0.' + m[4]) : 0); }
function stParse(txt, name, dur) {
  var t = String(txt || '').replace(/\r/g, '').replace(/^﻿/, ''), out = [], clean = function (x) { return x.replace(/<[^>]+>/g, '').replace(/\{[^}]+\}/g, '').replace(/\s+/g, ' ').trim(); };
  if (/-->/.test(t)) {
    t.split(/\n\s*\n/).forEach(function (b) { var L = b.split('\n'), k = -1; L.forEach(function (l, i) { if (k < 0 && /-->/.test(l)) k = i; }); if (k < 0) return; var tm = L[k].split('-->'), a = stTs(tm[0]), e = stTs(tm[1]), x = clean(L.slice(k + 1).join(' ')); if (a !== null && x) out.push({ t: Math.round(a * 10) / 10, e: Math.round((e === null ? a : e) * 10) / 10, x: x.slice(0, 400) }); });
  } else {
    var L = t.split('\n').map(function (l) { return l.trim(); }).filter(Boolean), timed = L.filter(function (l) { return /^\[?\(?\d{1,2}:\d{2}/.test(l); }).length > L.length / 2;
    if (timed) L.forEach(function (l) { var a = stTs(l), x = clean(l.replace(/^\[?\(?(\d+:)?\d{1,2}:\d{2}([.,]\d+)?\]?\)?\s*[-–:]?\s*/, '')); if (a !== null && x) out.push({ t: a, e: a, x: x.slice(0, 400) }); });
    else { var D = dur || L.length * 8, k = D / Math.max(1, L.length); L.forEach(function (l, i) { out.push({ t: Math.round(i * k * 10) / 10, e: Math.round((i + 1) * k * 10) / 10, x: clean(l).slice(0, 400), est: 1 }); }); }
  }
  out.sort(function (a, b) { return a.t - b.t; }); out.forEach(function (s, i) { if (out[i + 1] && (!s.e || s.e <= s.t)) s.e = out[i + 1].t; }); return out;
}
function stImport(f) {
  var r = NR; if (!r || !r.vid || !f) return; if (f.size > 3 * 1024 * 1024) return ncToast('ملف الترجمة أكبر من ٣ ميجا', 'err');
  var rd = new FileReader(); rd.onload = function () {
    var S = stParse(rd.result, f.name, stDur(r)); if (!S.length) return ncToast('الملف ده مافيهوش نص مفهوم (SRT أو VTT أو TXT)', 'err');
    var est = S.some(function (s) { return s.est; }); stPush(r, S.map(function (s) { return { t: s.t, e: s.e, x: s.x }; }), function () { ncToast('اتضاف ' + ncAr(S.length) + ' سطر من «' + f.name.slice(0, 40) + '»' + (est ? ' (من غير توقيت: الأوقات تقريبية)' : ''), 'ok'); });
  }; rd.onerror = function () { ncToast('ماقدرناش نقرا الملف', 'err'); }; rd.readAsText(f);
}

// ---------- (3) ملف الصوت أو الفيديو الأصلي اللي عندك: بيتفكّ على جهازك ويتفرّغ بسرعة الخدمة (مش بوقت التشغيل)، ويكمّل من حيث وقف
function stFileTr(f) {
  var r = NR, v = r && r.vid; if (!v || !f || NT) return; if (ntReady()) return ncToast('التفريغ محتاج ربط «محطة زنها» من الإعدادات', 'err');
  if (f.size > 400 * 1024 * 1024) return ncToast('الملف أكبر من ٤٠٠ ميجا. اقطع الصوت لوحده (MP3 أو M4A) وجرّب تاني.', 'err');
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return ncToast('المتصفح ده مايقدرش يفكّ الصوت', 'err');
  ST.prog = 'بيقرا الملف…'; ntSheetUi();
  f.arrayBuffer().then(function (ab) { var ctx = new AC(); return ctx.decodeAudioData(ab).then(function (b) { try { ctx.close(); } catch (e) { /* */ } return b; }); }).then(function (b) {
    if (NR !== r) return; var n = b.length, ch = b.numberOfChannels, ratio = b.sampleRate / 16000, N = Math.floor(n / ratio), mono = new Int16Array(N), A = [], k, i;
    for (k = 0; k < ch; k++) A.push(b.getChannelData(k));
    for (i = 0; i < N; i++) { var s0 = Math.floor(i * ratio), s1 = Math.max(s0 + 1, Math.floor((i + 1) * ratio)), acc = 0, c2 = 0, j; for (j = s0; j < s1 && j < n; j++) { for (k = 0; k < ch; k++) acc += A[k][j]; c2 += ch; } mono[i] = Math.max(-32768, Math.min(32767, Math.round(acc / Math.max(1, c2) * 32767))); }
    var T = NT = { vid: v.id, remote: 1, file: 1, q: [], pend: [], busy: 0, sec: 0, cov: ntCov(ntSegs()), err: 0, lg: {}, fp: { i: 0, n: Math.ceil(N / (16000 * NT_MAX)) }, onl: function () { }, iv: 0, bc: null };
    T.onl = function () { stDrain(T); }; window.addEventListener('online', T.onl); ST.prog = ''; ncSend({ t: 'vtr', op: 'on', vid: v.id, on: 1 });
    var step = 16000 * NT_MAX, at = 0, feed = function () {
      if (NT !== T || T.off) return; if (T.pend.length) { if (navigator.onLine) stDrain(T); return setTimeout(feed, 1500); } if (T.q.length >= 2 || T.busy && T.q.length) return setTimeout(feed, 400);
      if (at >= N) { if (!T.q.length && !T.busy && !T.pend.length) { ncToast('خلص تفريغ الملف (' + ncAr(Math.round(T.sec / 60)) + ' دقيقة)', 'ok'); ntStop(); } else setTimeout(feed, 600); return; }
      var a = at, e = Math.min(N, at + step), t0 = a / 16000, t1 = e / 16000; at = e; T.fp.i++;
      if (ntIn((t0 + t1) / 2) || t1 - t0 < 1.5) return setTimeout(feed, 0);
      var seg = mono.subarray(a, e), ss = 0; for (var q = 0; q < seg.length; q += 4) ss += (seg[q] / 32768) * (seg[q] / 32768); if (Math.sqrt(ss / (seg.length / 4)) < 0.004) return setTimeout(feed, 0);
      var span = [t0, t1]; T.cov.push(span); T.q.push({ t0: t0, t1: t1, sec: t1 - t0, span: span, wav: ntWav(seg) }); ntPump(); ntUi(); setTimeout(feed, 50);
    };
    ntUi(); feed();
  })['catch'](function () { ST.prog = ''; ntSheetUi(); ncToast('ماقدرناش نفكّ صوت الملف ده. جرّب MP3 أو M4A أو MP4.', 'err'); });
}

// ---------- اللغة الأصلية: من اللي Whisper قاله، وإلا من نسبة الحروف
function stLangOf(r) {
  var lg = (NT && NT.lg) || (ST.ylg && r && r.vid && ST.ylg[r.vid.id]) || (stLocal(r && r.vid) || {}).lg || {}, a = lg.ar || 0, e = lg.en || 0;
  if (a + e > 30) return a > e * 6 ? 'ar' : e > a * 6 ? 'en' : 'mix';
  var t = ntSegs().map(function (s) { return s.x; }).join(' '), ar = (t.match(/[؀-ۿ]/g) || []).length, la = (t.match(/[A-Za-z]/g) || []).length;
  if (!ar && !la) return ''; return la < ar * 0.08 ? 'ar' : ar < la * 0.08 ? 'en' : 'mix';
}
var ST_LGN = { ar: 'العربية', en: 'الإنجليزية', mix: 'عربي وإنجليزي (مخلوط)', '': 'غير محددة' };

// ---------- طبقة الترجمة العلمية (للأسطر اللي فيها إنجليزي؛ العربي بيفضل زي ما هو)
function stTrxRun(b) {
  var r = NR; if (!r || !r.vid || ST.busy) return; var vid = r.vid.id, M = ST.trx[vid] || (ST.trx[vid] = {}), S = ntSegs().filter(function (s) { return /[A-Za-z]{2}/.test(s.x) && !M[s.t + '|' + s.x]; });
  if (!S.length) { ST.view = 'trx'; ncLS('trview', 'trx'); return ntSheetUi(); }
  var B = [], cur = [], n = 0; S.forEach(function (s) { if (cur.length >= 40 || n + s.x.length > 6000) { B.push(cur); cur = []; n = 0; } cur.push(s); n += s.x.length; }); if (cur.length) B.push(cur);
  ST.busy = 'trx'; var i = 0, fail = 0;
  (function nx() {
    if (NR !== r) return; if (i >= B.length) { ST.busy = ''; ST.prog = ''; ST.view = 'trx'; ncLS('trview', 'trx'); if (fail) ncToast('اتترجم جزء والباقي ماتترجمش (' + ncAr(fail) + ' دفعة). جرّب تاني بعد شوية.', 'err'); return ntSheetUi(); }
    var bt = B[i]; ST.prog = 'بيترجم ' + ncAr(i + 1) + ' من ' + ncAr(B.length); ntSheetUi();
    ntApi('/v1/ai/food', { mode: 'nctrx', segs: bt.map(function (s) { return { x: s.x }; }), gl: ngHits(bt.map(function (s) { return s.x; }).join(' ')).map(function (g) { return { en: g.en, ar: g.ar }; }) }).then(function (j) {
      (j.out || []).forEach(function (o) { var s = bt[o.i]; if (s) M[s.t + '|' + s.x] = o.ar; }); i++; nx();
    }, function (e) { fail++; i++; if (e && (e.code === 'ailimit' || /الحد اليومي/.test(e.message || ''))) { i = B.length; ncToast(e.message, 'err'); } nx(); });
  })();
}
// عرض سطر النص حسب الطبقة: الأصل / التصحيح المقترح بالقاموس / الترجمة العلمية
var stRow0 = ntRow;
ntRow = function (s) {
  var r = NR, M = r && r.vid && ST.trx[r.vid.id] || {}, v = ST.view;
  if (v === 'fix') { var F = ngFix(s.x), extra = F.fix.map(function (f) { return '<b class="k-gfix" title="' + ncEsc(f.ar) + '">' + ncEsc(f.ab || f.en) + '</b>'; }).join(' ') + F.rev.map(function (q) { return ' <mark class="k-grev" title="راجعها: ممكن تكون ' + ncEsc(q.maybe) + '">⚠ ' + ncEsc(q.w) + '</mark>'; }).join('');
    return '<li><button type="button" class="k-vref" data-nc="nvGo" data-v="' + s.t + '">' + nvT(s.t) + '</button><span dir="auto">' + ncEsc(s.x) + (extra ? ' ' + extra : '') + '</span></li>'; }
  if (v === 'trx' && M[s.t + '|' + s.x]) return '<li><button type="button" class="k-vref" data-nc="nvGo" data-v="' + s.t + '">' + nvT(s.t) + '</button><span dir="rtl">' + ncEsc(M[s.t + '|' + s.x]) + '<small class="k-gorig" dir="auto">' + ncEsc(s.x) + '</small></span></li>';
  return stRow0(s);
};

// ---------- (ت5) الملخص العلمي العربي: ملاحظات لكل جزء ⇐ (ملاحظات الملاحظات لو طويلة) ⇐ ملخص نهائي بالمستوى
function stLines(S) { return S.map(function (s) { return '[' + ntTs(s.t) + '] ' + s.x; }); }
function stChunks(L, max) { var B = [], cur = [], n = 0; L.forEach(function (l) { if (n + l.length > max && cur.length) { B.push(cur); cur = []; n = 0; } cur.push(l); n += l.length + 1; }); if (cur.length) B.push(cur); return B; }
function stNoteLines(N) {                                                 // الملاحظات كنص بأوقاتها (للدرجة الأعلى)
  var o = []; N.forEach(function (c) { (c.pts || []).forEach(function (p) { o.push({ t: p.t, l: '[' + ntTs(Math.max(0, p.t)) + '] ' + p.x }); }); (c.recs || []).forEach(function (p) { o.push({ t: p.t, l: '[' + ntTs(Math.max(0, p.t)) + '] توصية: ' + p.x }); }); (c.warns || []).forEach(function (p) { o.push({ t: p.t, l: '[' + ntTs(Math.max(0, p.t)) + '] تحذير: ' + p.x }); }); (c.nums || []).forEach(function (p) { o.push({ t: p.t, l: '[' + ntTs(Math.max(0, p.t)) + '] رقم: ' + p.n + ' — ' + p.what }); }); (c.refs || []).forEach(function (p) { o.push({ t: p.t, l: '[' + ntTs(Math.max(0, p.t)) + '] مرجع ذكره المحاضر: ' + p.ref }); }); (c.terms || []).forEach(function (p) { o.push({ t: p.t, l: '[' + ntTs(Math.max(0, p.t)) + '] مصطلح: ' + p.ar + (p.en ? ' (' + p.en + ')' : '') }); }); });
  return o.sort(function (a, b) { return a.t - b.t; }).map(function (x) { return x.l; });
}
function stMap(r, L, title, done, fail, depth) {                         // ملاحظات لكل جزء بالتوالي، مع تقدّم ظاهر
  var B = stChunks(L, 11000), N = [], i = 0;
  (function nx() {
    if (NR !== r) return; if (i >= B.length) return done(N);
    var b = B[i], t0 = stTs(b[0]) || 0, t1 = stTs(b[b.length - 1]) || t0; ST.prog = (depth ? 'بيجمّع الملاحظات ' : 'بيقرا المحاضرة: جزء ') + ncAr(i + 1) + ' من ' + ncAr(B.length); ntSheetUi();
    ntApi('/v1/ai/food', { mode: 'ncsumc', title: title, tr: b.join('\n'), n: i + 1, of: B.length, t0: t0, t1: t1 + 40 }).then(function (j) { if (j.ok !== false) N.push(j); i++; nx(); }, function (e) { if (e && /الحد اليومي/.test(e.message || '')) return fail(e); i++; nx(); });
  })();
}
function stSum() {
  var r = NR, v = r && r.vid; if (!v || ST.busy) return; if (ntReady()) return ncToast('الملخص محتاج ربط «محطة زنها» من الإعدادات', 'err');
  var S = ntSegs(); if (S.length < 5) return ncToast('النص لسه قصير على ملخص علمي', 'err');
  var lvl = ST.lvl, title = (v.title && v.title !== 'فيديو يوتيوب' ? v.title : (r.room && r.room.title) || 'محاضرة').slice(0, 120), lecIn = NCX.root.querySelector('#stlec'), lec = lecIn ? lecIn.value.trim().slice(0, 80) : '';
  var key = v.id + '|' + S.length, fail = function (e) { ST.busy = ''; ST.prog = ''; ntSheetUi(); ncToast((e && e.message) || 'ماقدرناش نجهّز الملخص', 'err'); };
  ST.busy = 'sum'; ntSheetUi();
  var reduce = function (N) {
    var notes = JSON.stringify(N.map(function (c) { return { pts: c.pts, terms: c.terms, nums: c.nums, recs: c.recs, warns: c.warns, refs: c.refs }; }));
    if (notes.length > 34000) return stMap(r, stNoteLines(N), title, function (N2) { if (!N2.length) return fail(); reduce(N2.concat(N.filter(function (c) { return c.lecturer; }).slice(0, 1))); }, fail, 1);      // طويلة: ملاحظات الملاحظات
    var lr = lec || (N.filter(function (c) { return c.lecturer; })[0] || {}).lecturer || '', meta = { title: title, lecturer: lr, dur: stDur(r), lang: stLangOf(r) };
    ST.prog = 'بيكتب الملخص العلمي…'; ntSheetUi();
    ntApi('/v1/ai/food', { mode: 'ncsum', level: lvl, notes: notes, meta: meta }).then(function (j) {
      ST.busy = ''; ST.prog = ''; if (j.ok === false) return fail({ message: j.reason || 'المحاضرة مش واضحة كفاية لملخص' });
      j.meta = { title: title, lecturer: lr, src: stSrc(v), dur: meta.dur, lang: meta.lang, at: Date.now(), lvl: lvl }; (ST.sum[v.id] || (ST.sum[v.id] = {}))[lvl] = j;
      try { var k = 'trsum.' + stHash(stKey(v)), o = ncLS(k) || {}; o[lvl] = j; ncLS(k, o); } catch (e) { /* */ }
      ntSheetUi(); ncToast('الملخص العلمي جاهز', 'ok');
    }, fail);
  };
  if (ST.notes[key]) return reduce(ST.notes[key]);
  stMap(r, stLines(S), title, function (N) { if (!N.length) return fail(); ST.notes[key] = N; reduce(N); }, fail, 0);
}
function stSumGet(v) { if (!v) return null; var m = ST.sum[v.id]; if (!m) { var o = ncLS('trsum.' + stHash(stKey(v))); if (o) m = ST.sum[v.id] = o; } return m && m[ST.lvl] || null; }
var ST_LVL = { q: 'سريع', m: 'علمي متوسط', a: 'أكاديمي تفصيلي' };
function stSumHtml(j, pdf) {
  var M = j.meta || {}, tm = function (t) { return t == null || t < 0 ? '' : pdf ? '(' + nvT(t) + ') ' : '<button type="button" class="k-vref" data-nc="nvGo" data-v="' + t + '">' + nvT(t) + '</button> '; };
  var d = new Date(M.at || Date.now()), ds = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), sec = function (n, h, body) { return body ? '<h3>' + ncAr(n) + '. ' + h + '</h3>' + body : ''; };
  var ul = function (A, f) { return A && A.length ? '<ul class="k-trl sum">' + A.map(function (x) { return '<li><span>' + f(x) + '</span></li>'; }).join('') + '</ul>' : ''; };
  var h = (pdf ? '<h1>' + ncEsc(M.title || 'ملخص علمي') + '</h1>' : '') + '<p class="' + (pdf ? 'm' : 'k-stm') + '">ملخص علمي عربي آلي (' + ST_LVL[M.lvl || j.level] + ') من تفريغ آلي للمحاضرة. من كلام المحاضر، راجعه: مفيهوش أي معلومة أو مرجع أو جرعة من بره المحاضرة.</p>';
  h += sec(1, 'عنوان المحاضرة', '<p>' + ncEsc(M.title || '—') + '</p>') + sec(2, 'المحاضر', '<p>' + ncEsc(M.lecturer || 'غير مذكور') + '</p>') + sec(3, 'المصدر الأصلي', '<p dir="auto">' + ncEsc(M.src || '—') + '</p>')
    + sec(4, 'مدة المحاضرة', '<p>' + (M.dur ? nvT(M.dur) : '—') + '</p>') + sec(5, 'اللغة الأصلية', '<p>' + ST_LGN[M.lang || ''] + '</p>') + sec(6, 'تاريخ إعداد الملخص', '<p>' + ds + '</p>');
  h += sec(7, 'نبذة تنفيذية', j.exec ? '<p>' + ncEsc(j.exec) + '</p>' : '') + sec(8, 'الأهداف التعليمية', ul(j.goals, ncEsc))
    + sec(9, 'المحاور الرئيسية', ul(j.axes, function (x) { return tm(x.t) + ncEsc(x.h); }))
    + sec(10, 'الشرح العلمي لكل محور', (j.axes || []).map(function (x) { return '<h4>' + ncEsc(x.h) + '</h4><p>' + tm(x.t) + ncEsc(x.body) + '</p>'; }).join(''))
    + sec(11, 'أهم المعلومات والاستنتاجات', ul(j.keys, ncEsc)) + sec(12, 'المصطلحات الطبية والتغذوية', ul(j.terms, function (x) { return ncEsc(x.ar) + (x.en ? ' (<span dir="ltr">' + ncEsc(x.en) + '</span>)' : ''); }))
    + sec(13, 'الأرقام والنسب والمعادلات', ul(j.nums, function (x) { return tm(x.t) + '<b dir="auto">' + ncEsc(x.n) + '</b> — ' + ncEsc(x.what); }))
    + sec(14, 'التوصيات الغذائية والعلاجية الواردة', ul(j.recs, function (x) { return tm(x.t) + ncEsc(x.x); })) + sec(15, 'تطبيقات عملية لأخصائي التغذية', ul(j.apps, ncEsc))
    + sec(16, 'التحذيرات وموانع الاستخدام', ul(j.warns, function (x) { return tm(x.t) + ncEsc(x.x); }))
    + sec(17, 'جداول ومقارنات', (j.tables || []).map(function (t) { return '<h4>' + ncEsc(t.title) + '</h4>' + (pdf ? '<ul class="k-trl">' + t.rows.map(function (rw) { return '<li>' + rw.map(function (c, i) { return ncEsc(t.cols[i]) + ': ' + ncEsc(c); }).join(' — ') + '</li>'; }).join('') + '</ul>' : '<div class="k-gtw"><table class="k-gtb"><thead><tr>' + t.cols.map(function (c) { return '<th>' + ncEsc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + t.rows.map(function (rw) { return '<tr>' + rw.map(function (c) { return '<td dir="auto">' + ncEsc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'); }).join(''))
    + sec(18, 'المراجع اللي ذكرها المحاضر', (j.refs || []).length ? ul(j.refs, function (x) { return '<span dir="auto">' + ncEsc(x) + '</span>'; }) : '<p>المحاضر ماذكرش مراجع بالاسم.</p>')
    + sec(19, 'أسئلة للمراجعة والتقييم الذاتي', (j.qs || []).length ? '<ol class="k-trl">' + j.qs.map(function (q) { return '<li><b>' + ncEsc(q.q) + '</b>' + (pdf ? '<br>الإجابة: ' + ncEsc(q.a) : '<details><summary>الإجابة</summary>' + ncEsc(q.a) + '</details>') + '</li>'; }).join('') + '</ol>' : '')
    + sec(20, 'توقيتات المعلومات المهمة', ul(j.times, function (x) { return tm(x.t) + ncEsc(x.x); }));
  return h + '<p class="' + (pdf ? 'm' : 'k-stm') + '">القاموس الطبي المستعمل في التصحيح المقترح مسودة لسه ماتعتمدتش. مسميات المصطلحات من: ' + ncEsc(NG_SRC) + '.</p>';
}
function stPdf() {
  var r = NR || NV_LAST, v = r && r.vid, j = stSumGet(v); if (!j) return;
  var html = '<div class="k-print">' + stSumHtml(j, 1).replace(/<h3>/g, '<h2>').replace(/<\/h3>/g, '</h2>') + '</div>'; ncToast('بيتجهّز الملخص العلمي PDF…', '');
  return ntRender(html, 'زنها • الملخص العلمي • ' + String((j.meta && j.meta.title) || '').slice(0, 40)).then(function (P) {
    var blob = ntPdfBlob(P.map(function (cv) { return { b: ntJpeg(cv), w: cv.width, h: cv.height }; })), a = document.createElement('a'), u = URL.createObjectURL(blob), d = new Date();
    a.href = u; a.download = 'Zenha-Scientific-Summary-' + ({ q: 'quick', m: 'standard', a: 'academic' }[ST.lvl] || 'standard') + '-' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.pdf'; a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000);
    ncToast('اتنزّل الملخص العلمي (' + ncAr(P.length) + ' صفحة)', 'ok'); return { pages: P.length, size: blob.size };
  }, function (e) { ncToast('ماقدرناش نعمل الملف: ' + ((e && e.message) || ''), 'err'); throw e; });
}

// ---------- الواجهة: لوحة «Zenha Smart Transcript» فوق النص القديم
function stPanel() {
  var r = NR, v = r.vid, segs = ntSegs(), c = nvCtl() && !NCX.guest, why = ntReady(), live = NT && !NT.off, h = '<div class="k-st">';
  if (c) {
    h += '<div class="k-strow"><span class="k-lb">لغة المحاضرة</span><div class="k-chips" role="group" aria-label="لغة المحاضرة">' + Object.keys(ST_LANG).map(function (k) { return '<button type="button" class="k-chip' + (stLang() === k ? ' on' : '') + '" data-nc="stLang" data-v="' + k + '" aria-pressed="' + (stLang() === k) + '">' + ST_LANG[k] + '</button>'; }).join('') + '</div></div>'
      + '<p class="k-vnote">«تلقائي» و«مخلوط» مابيجبروش لغة: الكلام العربي بيتكتب عربي والإنجليزي بحروفه، ومفيش ترجمة في النص الأصلي.</p>';
    if (live && NT.remote && !NT.file) h += '<div class="k-trst live"><span>' + (NT.lost ? '⚠ تبويب المحاضرة مقفول أو مش بيرد' : !NT.ok ? 'مستني تبويب المحاضرة يفتح…' : NT.cap ? 'بيفرّغ من تبويب المحاضرة المعزول' + (NT.sec ? ' • ' + ncAr(Math.round(NT.sec / 60)) + ' دقيقة' : '') : 'تبويب المحاضرة مفتوح: شارك صوته من هناك') + (NT.pend.length ? ' • ' + ncAr(NT.pend.length) + ' جزء مستني النت' : '') + '</span><button type="button" class="k-btn" data-nc="stPlayer">التبويب</button><button type="button" class="k-btn" data-nc="ntOff">وقّف</button></div>';
    else if (live && NT.file) h += '<div class="k-trst live"><span>بيفرّغ الملف: ' + ncAr(NT.fp.i) + ' من ' + ncAr(NT.fp.n) + ' جزء' + (NT.sec ? ' • ' + ncAr(Math.round(NT.sec / 60)) + ' دقيقة' : '') + '</span><button type="button" class="k-btn" data-nc="ntOff">وقّف</button></div>';
    if (!live) {
      var L = stLocal(v), have = segs.length, n = 0, num = function () { n++; return ncAr(n) + '. '; }, Y = ST.yt && ST.yt.vid === v.id ? ST.yt : null;
      h += '<div class="k-stsrc"><b>مصادر التفريغ (بالترتيب الأفضل)</b>';
      if (L && L.segs && L.segs.length > have) h += '<button type="button" class="k-btn wide" data-nc="stReuse">' + num() + 'استعمل التفريغ المحفوظ على جهازك (' + ncAr(Math.max(1, Math.round(L.dur / 60))) + ' دقيقة)</button>';
      if (v.kind === 'yt') h += Y ? '<div class="k-trst live" role="status"><span>بيفرّغ من رابط يوتيوب: جزء ' + ncAr(Y.i) + ' من ' + ncAr(Y.n) + (Y.add ? ' • ' + ncAr(Y.add) + ' سطر' : '') + '</span><button type="button" class="k-btn" data-nc="stYtStop">وقّف</button></div>'
        : '<button type="button" class="k-pri wide" data-nc="stYt"' + (why ? ' disabled' : '') + '>' + ki('sparkle', 18) + num() + 'فرّغ من رابط يوتيوب مباشرة (من غير مشاركة صوت)</button><p class="k-vnote">Gemini من Google بيسمع المحاضرة من يوتيوب نفسه، فمش محتاج تشغّلها ولا تشارك صوت، وبيشتغل من الموبايل. لازم الفيديو يكون «عام» (مش غير مدرج ولا خاص). الأجزاء اللي اتفرّغت قبل كده بتتخطّى.</p>';
      h += '<label class="k-btn wide k-file">' + num() + 'استورد ترجمة SRT أو VTT أو TXT<input type="file" accept=".srt,.vtt,.txt,text/plain,text/vtt" data-st="imp" hidden></label>'
        + '<label class="k-btn wide k-file' + (why ? ' dis' : '') + '">' + num() + 'فرّغ ملف الصوت أو الفيديو الأصلي اللي عندك<input type="file" accept="audio/*,video/*" data-st="aud" hidden' + (why ? ' disabled' : '') + '></label>';
      if (v.kind === 'yt') h += '<button type="button" class="k-btn wide" data-nc="stPlayer"' + (why || !ntYtOk() || Y ? ' disabled' : '') + '>' + ki('cc', 18) + num() + 'افتح تبويب المحاضرة المعزول وفرّغ منه</button><p class="k-vnote">للفيديو غير المدرج: المحاضرة بتشتغل في تبويب لوحدها متزامن مع الغرفة، فأصوات الحاضرين مابتدخلش.' + (ntYtOk() ? '' : ' (محتاج كروم أو إيدج على الكمبيوتر)') + '</p>';
      h += '<p class="k-vnote">ترجمة يوتيوب الرسمية بتحتاج إذن صاحب القناة، فمش بنسحبها. لو الترجمة متاحة ليك بشكل مشروع نزّلها كملف SRT وارفعها هنا.</p></div>';
    }
    if (ST.prog && !ST.busy) h += '<p class="k-vnote">' + ncEsc(ST.prog) + '</p>';
  }
  if (segs.length) {
    var G = stGaps(r); if (G.gaps.length || G.tail) h += '<div class="k-stgap" role="status"><b>⚠ أجزاء ناقصة من التفريغ</b> ' + G.gaps.slice(0, 8).map(function (g) { return '<button type="button" class="k-vref" data-nc="nvGo" data-v="' + g[0] + '">' + nvT(g[0]) + '–' + nvT(g[1]) + '</button>'; }).join(' ') + (G.gaps.length > 8 ? ' و' + ncAr(G.gaps.length - 8) + ' تانيين' : '') + (G.tail ? ' <span>لسه ماتفرّغش من ' + nvT(G.tail) + '</span>' : '') + '</div>';
    h += '<div class="k-strow"><span class="k-lb">عرض النص</span><div class="k-chips" role="group" aria-label="طبقة النص">' + [['raw', 'الأصل كما قيل'], ['fix', 'تصحيح مقترح (القاموس)'], ['trx', 'الترجمة العلمية']].map(function (x) { return '<button type="button" class="k-chip' + (ST.view === x[0] ? ' on' : '') + '" data-nc="stView" data-v="' + x[0] + '" aria-pressed="' + (ST.view === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    if (ST.view === 'fix') h += '<p class="k-vnote">النص الأصلي زي ما هو، وجنبه المصطلح اللي القاموس اتعرّف عليه. الكلمة اللي عليها ⚠ قريبة من مصطلح ومحتاجة مراجعتك (مااتغيّرتش). القاموس مسودة لسه ماتعتمدتش.</p>';
    if (ST.view === 'trx') h += ST.busy === 'trx' ? '<p class="k-vnote">' + ncEsc(ST.prog) + '</p>' : '<p class="k-vnote">ترجمة عربية علمية للأسطر اللي فيها إنجليزي، والمصطلح الإنجليزي بين قوسين. الأصل تحت كل سطر.</p><button type="button" class="k-btn" data-nc="stTrx"' + (why ? ' disabled' : '') + '>ترجم الأسطر اللي لسه ماتترجمتش</button>';
    var j = stSumGet(v);
    h += '<details class="k-trd k-stsum"' + (j || ST.busy === 'sum' ? ' open' : '') + '><summary>الملخص العلمي العربي (' + ST_LVL[ST.lvl] + ')</summary><div class="k-strow"><span class="k-lb">المستوى</span><div class="k-chips" role="group" aria-label="مستوى التلخيص">' + Object.keys(ST_LVL).map(function (k) { return '<button type="button" class="k-chip' + (ST.lvl === k ? ' on' : '') + '" data-nc="stLvl" data-v="' + k + '" aria-pressed="' + (ST.lvl === k) + '">' + ST_LVL[k] + '</button>'; }).join('') + '</div></div>'
      + '<label class="k-lb" for="stlec">اسم المحاضر (اختياري)</label><input class="k-in" id="stlec" maxlength="80" dir="auto" placeholder="لو مش مذكور في المحاضرة">'
      + (ST.busy === 'sum' ? '<p class="k-vnote">' + ncEsc(ST.prog || 'بيتجهّز…') + '</p>' : '<button type="button" class="k-btn wide" data-nc="stSum"' + (why ? ' disabled title="محتاج ربط محطة زنها"' : '') + '>' + ki('sparkle', 18) + (j ? 'جهّزه تاني من النص الحالي' : 'جهّز الملخص العلمي العربي') + '</button>')
      + (j ? '<button type="button" class="k-pri wide" data-nc="stPdf" aria-label="تحميل الملخص العلمي PDF">تحميل الملخص العلمي PDF</button><div class="k-stout">' + stSumHtml(j) + '</div>' : '<p class="k-vnote">بيقرا المحاضرة كلها جزء جزء (حتى لو طويلة) ويكتب ملخص بالعربي حتى لو المحاضرة إنجليزي، والمصطلحات الإنجليزي بين قوسين.</p>') + '</details>';
  }
  return h + '</div>';
}
var stSheet0 = ntSheetHtml;
ntSheetHtml = function () { var r = NR; if (!r || !r.vid) return stSheet0(); return stPanel() + stSheet0(); };
// زرار المذاكرة: يظهر ليوتيوب حتى على الموبايل (استيراد ترجمة أو ملف)
var stStudy0 = nvStudyUi;
nvStudyUi = function () { stStudy0(); var r = NR, s = NCX.root && NCX.root.querySelector('#ncvstudy'); if (!s || !r || !r.vid || s.querySelector('[data-nc=ntOpen]') || NCX.guest || !nvCtl() || r.vid.kind !== 'yt') return; s.insertAdjacentHTML('beforeend', '<button type="button" class="k-vmb" data-nc="ntOpen" style="--c:#9B8CFF" aria-label="نص المحاضرة والمساعد">' + ki('cc', 18) + '<span>فرّغ المحاضرة</span></button>'); };
Object.assign(NCA, {
  stLang: function (v) { if (!ST_LANG[v]) return; ncLS('trlang', v); ntSheetUi(); },
  stView: function (v) { ST.view = v; ncLS('trview', v); ntSheetUi(); },
  stLvl: function (v) { if (!ST_LVL[v]) return; ST.lvl = v; ncLS('trlvl', v); ntSheetUi(); },
  stPlayer: function () { if (ncLS('trok')) return stPlayer(); var d = kSheet('vtrok', 'قبل ما نفرّغ', '<p>هيفتح تبويب جديد فيه المحاضرة لوحدها، وهتشارك صوت <b>التبويب ده بس</b>. صوت المحاضرة بيتبعت مقاطع صغيرة لخدمة تفريغ (Cloudflare، وGroq لو الأولى زحمة) ومش بيتحفظ هناك.</p><p>النص بيظهر للحاضرين، وبيتحفظ على جهازك انت بس علشان تكمّل بعدين.</p><p class="k-trw">اتأكد إن من حقك تفرّغ المحاضرة دي.</p>', '<button type="button" class="k-pri" id="nctrok">' + ki('cc', 18) + 'موافق، افتح التبويب</button>'); d.querySelector('#nctrok').onclick = function () { ncLS('trok', 1); d.remove(); stPlayer(); NCA.ntOpen(); }; },
  stReuse: function () { var r = NR, L = r && stLocal(r.vid); if (!L) return; stPush(r, L.segs.map(function (z) { return { t: z[0], e: z[1], x: z[2] }; }), function () { ncToast('رجع التفريغ المحفوظ (' + ncAr(L.segs.length) + ' سطر)', 'ok'); }); },
  stYt: function () { stYt(); },
  stYtStop: function () { if (ST.yt) { ST.yt.stop = 1; ntSheetUi(); } },
  stTrx: function (v, b) { stTrxRun(b); },
  stSum: function () { stSum(); },
  stPdf: function () { stPdf(); }
});
document.addEventListener('change', function (e) {
  var t = e.target; if (!t || !t.getAttribute || !t.getAttribute('data-st') || !NCX.root || !NCX.root.contains(t)) return; var f = t.files && t.files[0]; t.value = ''; if (!f) return;
  if (t.getAttribute('data-st') === 'imp') stImport(f);
  else { if (ncLS('trok')) stFileTr(f); else { var d = kSheet('vtrok', 'قبل ما نفرّغ', '<p>صوت الملف بيتفكّ على جهازك، وبيتبعت مقاطع صغيرة لخدمة تفريغ (Cloudflare، وGroq لو الأولى زحمة) ومش بيتحفظ هناك. النص بيظهر للحاضرين.</p><p class="k-trw">اتأكد إن من حقك تفرّغ الملف ده.</p>', '<button type="button" class="k-pri" id="nctrok">موافق، فرّغ</button>'); d.querySelector('#nctrok').onclick = function () { ncLS('trok', 1); d.remove(); stFileTr(f); NCA.ntOpen(); }; } }
}, true);
window.ncStT = { yt: stYt, cov: stCovFrac, parse: stParse, dedup: stDedup, gaps: function () { return stGaps(NR); }, fix: ngFix, hits: ngHits, hint: ngHint, lang: stLangOf, sumHtml: stSumHtml, pdf: stPdf, local: function () { return stLocal(NR && NR.vid); }, msg: function (m) { if (NT && NT.remote) stRemoteMsg(NT, m); }, st: ST, file: stFileTr, imp: stImport };
