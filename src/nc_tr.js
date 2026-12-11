// ================= 2.72 المساعد الذكي على المحاضرة (المرحلة ٣) — مجاني
// جهاز المضيف/المقدّم بيسمع صوت الفيديو المرفوع وهو شغال، يقطّعه مقاطع ≤ ٢٨ ثانية (WAV ١٦ كيلوهرتز أحادي)، ويبعتها للمحطة (/v1/ai/nctr: Workers AI ثم Groq بسقف يومي)،
// والنص يتوزع على الغرفة بوقته. من النص: «اسأل المحاضرة» (ncask) و«أدوات المذاكرة» (nclec: فهرس، مصطلحات، أرقام، كويز) وبيدخلوا ملف المذاكرة PDF.
// يوتيوب مايتفرّغش (الصوت من موقع تاني). التفريغ بيتمسح مع الفيديو، ومايفضلش غير جوه الـ PDF اللي بيتعمل على الجهاز.
KI.cc = '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.2a2.2 2.2 0 1 0 0 3.6M16.5 10.2a2.2 2.2 0 1 0 0 3.6"/>';
var NT = null, NT_MAX = 28, NT_ASK = null, NT_X = null;
function ntApi(p, b) { return NT_X ? NT_X(p, b) : hxFetch('POST', p, b, true); }      // NT_X: بديل المحطة في الاختبارات بس
function ntReady() { return NT_X ? '' : ncAiReady(); }
function ntR() { var r = NR; return r && r.vid && r.vtr && r.vtr.vid === r.vid.id ? r.vtr : null; }
function ntSegs() { var t = ntR(); return t ? t.segs : []; }
function ntLec() { var r = NR || NV_LAST; return r && r.vlec && r.vid && r.vlec.vid === r.vid.id ? r.vlec.res : null; }
function ntTs(s) { s = Math.max(0, Math.floor(s || 0)); var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }      // [دقيقة:ثانية] بأرقام لاتيني للمساعد
function ntNorm(s) { return String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }
function ntCov(segs) {                                                   // الأجزاء اللي اتفرّغت (فجوة أقل من ١٠ ثواني = نفس الجزء) عشان مانفرّغش مرتين
  var o = []; (segs || []).forEach(function (s) { var c = o[o.length - 1]; if (c && s.t - c[1] < 10) c[1] = Math.max(c[1], s.e || s.t); else o.push([s.t, Math.max(s.t, s.e || s.t)]); }); return o;
}
function ntIn(t) { if (!NT) return 0; for (var i = 0; i < NT.cov.length; i++) if (t >= NT.cov[i][0] - 0.3 && t < NT.cov[i][1] - 0.5) return 1; return 0; }

// ---------- الالتقاط: captureStream (كروم) وإلا createMediaElementSource (سفاري وفايرفوكس) — الصوت بيكمل يطلع عادي
function ntOk() { var v = NV && NV.a && NV.a.v; return !!(v && (window.AudioContext || window.webkitAudioContext)); }
function ntStart() {
  var r = NR, v = NV && NV.a && NV.a.v; if (!r || !r.vid || !v || NT) return;
  var AC = window.AudioContext || window.webkitAudioContext, ctx, src;
  try {
    ctx = new AC();
    if (v.captureStream && !/firefox/i.test(navigator.userAgent)) { var ms = v.captureStream(); if (!ms.getAudioTracks().length) throw new Error('noaud'); src = ctx.createMediaStreamSource(ms); }
    else { src = v._ntSrc || (v._ntSrc = ctx.createMediaElementSource(v)); src.connect(ctx.destination); }
  } catch (e) { ncToast('المتصفح ده مش بيسمح بالتفريغ. جرّب كروم على الكمبيوتر.', 'err'); try { ctx.close(); } catch (x) { /* */ } return; }
  var pr = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(); mute.gain.value = 0;
  NT = { vid: r.vid.id, v: v, ctx: ctx, src: src, pr: pr, mute: mute, ratio: ctx.sampleRate / 16000, ph: 0, acc: 0, cnt: 0, C: null, q: [], busy: 0, sec: 0, cov: ntCov(ntSegs()), err: 0 };
  pr.onaudioprocess = function (e) { ntBlock(e.inputBuffer.getChannelData(0)); };
  src.connect(pr); pr.connect(mute); mute.connect(ctx.destination); if (ctx.resume) ctx.resume();
  NT.iv = setInterval(ntWatch, 1000); ntUi();
}
function ntStop(why) {
  var T = NT; if (!T) return; NT = null; clearInterval(T.iv); try { T.pr.onaudioprocess = null; T.src.disconnect(); T.pr.disconnect(); T.mute.disconnect(); } catch (e) { /* */ }
  if (T.v._ntSrc && T.v === (NV && NV.a && NV.a.v)) try { T.src.connect(T.ctx.destination); } catch (e) { /* */ }      // سفاري: المصدر مربوط بالعنصر للأبد، فالصوت لازم يفضل طالع
  else try { T.ctx.close(); } catch (e) { /* */ }
  if (why !== 'kill') ntUi();
}
function ntWatch() { var T = NT; if (!T) return; if (!NV || !NV.a || NV.a.v !== T.v || !NR || !NR.vid || NR.vid.id !== T.vid) return ntStop('kill'); if (T.v.paused && T.C) ntFlush(); }
function ntBlock(inp) {                                                  // كل ~٩٠ مللي ثانية: صوت الجزء اللي اتشغل للتو
  var T = NT, v = T && T.v; if (!T || !v) return;
  var ct = v.currentTime || 0, rate = v.playbackRate || 1, dt = inp.length / T.ctx.sampleRate * rate;
  if (v.paused || v.seeking || v.ended || ntIn(ct)) { if (T.C) ntFlush(); return; }
  var C = T.C; if (C && Math.abs(ct - C.last - dt) > 1.5) { ntFlush(); C = null; }      // حد قدّم أو رجّع
  if (!C) C = T.C = { t0: Math.max(0, ct - dt), last: ct, buf: new Int16Array(16000 * (NT_MAX + 1)), n: 0, ss: 0 };
  C.last = ct;
  for (var i = 0; i < inp.length; i++) {
    T.acc += inp[i]; T.cnt++; T.ph += 1;
    if (T.ph >= T.ratio) { T.ph -= T.ratio; var s = T.acc / T.cnt; T.acc = 0; T.cnt = 0; if (C.n < C.buf.length) { C.ss += s * s; C.buf[C.n++] = Math.max(-32768, Math.min(32767, Math.round(s * 32767))); } }
  }
  if (C.n >= 16000 * NT_MAX) ntFlush();
}
function ntFlush() {
  var T = NT, C = T && T.C; if (!C) return; T.C = null; var sec = C.n / 16000; if (sec < 1.5) return;
  var t1 = C.last, span = [C.t0, t1]; T.cov.push(span);
  if (Math.sqrt(C.ss / C.n) < 0.004) return;                             // سكوت: مايتبعتش
  T.q.push({ t0: C.t0, t1: t1, sec: sec, span: span, wav: ntWav(C.buf.subarray(0, C.n)) }); if (T.q.length > 4) T.q.shift(); ntPump();
}
function ntWav(pcm) {
  var b = new ArrayBuffer(44 + pcm.length * 2), d = new DataView(b), w = function (o, s) { for (var i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, pcm.length * 2, true);
  for (var i = 0; i < pcm.length; i++) d.setInt16(44 + i * 2, pcm[i], true);
  var u = new Uint8Array(b), s = ''; for (var k = 0; k < u.length; k += 0x8000) s += String.fromCharCode.apply(null, u.subarray(k, k + 0x8000)); return btoa(s);
}
function ntPump() {
  var T = NT; if (!T || T.busy || !T.q.length) return; var c = T.q.shift(), r = NR; T.busy = 1;
  ntApi('/v1/ai/nctr', { wav: c.wav, lang: 'ar' }).then(function (j) {
    if (NT !== T) return; T.busy = 0; T.err = 0; T.sec += c.sec;
    var k = c.sec > 0 ? (c.t1 - c.t0) / c.sec : 1; if (!(k > 0.4 && k < 3)) k = (T.v.playbackRate || 1);
    var segs = (j.segs || []).map(function (s) { return { t: Math.round((c.t0 + s.s * k) * 10) / 10, e: Math.round((c.t0 + s.e * k) * 10) / 10, x: String(s.x || '').trim() }; }).filter(function (s) { return s.x; });
    if (segs.length && NR === r) ncSend({ t: 'vtr', op: 'add', vid: T.vid, segs: segs });
    if (T.off && !T.q.length) return ntStop(); ntUi(); ntPump();
  }, function (e) {
    if (NT !== T) return; T.busy = 0;
    if (e && (e.code === 'trlimit' || e.code === 'trbusy' || e.code === 'role')) { ncToast(e.message, 'err'); ncSend({ t: 'vtr', op: 'on', vid: T.vid, on: 0 }); return ntStop(); }
    T.cov = T.cov.filter(function (x) { return x !== c.span; }); T.err++;      // الجزء ده يتفرّغ تاني لما يتشغل
    if (T.err >= 3) { ncToast('التفريغ وقف: ' + ((e && e.message) || 'مشكلة اتصال'), 'err'); return ntStop(); }
    if (T.off && !T.q.length) return ntStop(); setTimeout(ntPump, 4000);
  });
}

// ---------- الواجهة: زرار في شريط المذاكرة + لوحة النص
function ntUi() { if (typeof nvStudyUi === 'function' && NV) nvStudyUi(); ntSheetUi(); }
var ntStudy0 = nvStudyUi;
nvStudyUi = function () {
  ntStudy0(); var r = NR, s = NCX.root && NCX.root.querySelector('#ncvstudy'); if (!s || !r || !r.vid) return;
  var n = ntSegs().length, live = !!NT && !NT.off, show = n || ntLec() || (nvCtl() && r.vid.kind === 'file' && !NCX.guest);
  if (!show) return;
  s.insertAdjacentHTML('beforeend', '<button type="button" class="k-vmb' + (live ? ' live' : '') + '" data-nc="ntOpen" style="--c:#9B8CFF" aria-label="نص المحاضرة والمساعد">' + ki('cc', 18) + '<span>' + (live ? 'بيتفرّغ…' : n ? 'النص والمساعد' : 'فرّغ المحاضرة') + '</span></button>');
};
function ntRow(s) { return '<li><button type="button" class="k-vref" data-nc="nvGo" data-v="' + s.t + '">' + nvT(s.t) + '</button><span dir="auto">' + ncEsc(s.x) + '</span></li>'; }
function ntLecHtml(L, pdf) {
  if (!L) return ''; var tm = function (t) { return t == null || t < 0 ? '' : pdf ? nvT(t) + ' • ' : '<button type="button" class="k-vref" data-nc="nvGo" data-v="' + t + '">' + nvT(t) + '</button>'; }, h = '';
  if (L.outline && L.outline.length) h += '<h3>فهرس المحاضرة</h3><ul class="k-trl">' + L.outline.map(function (o) { return '<li>' + tm(o.t) + '<span>' + ncEsc(o.title) + '</span></li>'; }).join('') + '</ul>';
  if (L.terms && L.terms.length) h += '<h3>مصطلحات</h3><ul class="k-trl">' + L.terms.map(function (o) { return '<li><b>' + ncEsc(o.t) + ':</b> <span>' + ncEsc(o.d) + '</span></li>'; }).join('') + '</ul>';
  if (L.nums && L.nums.length) h += '<h3>أرقام اتقالت</h3><p class="k-vnote">من كلام المحاضر، راجعه.</p><ul class="k-trl">' + L.nums.map(function (o) { return '<li>' + tm(o.t) + '<b dir="auto">' + ncEsc(o.n) + '</b> <span>' + ncEsc(o.what) + '</span></li>'; }).join('') + '</ul>';
  if (L.quiz && L.quiz.length) h += '<h3>كويز</h3>' + L.quiz.map(function (q, i) { return '<div class="k-trq"><b>' + ncAr(i + 1) + ') ' + ncEsc(q.q) + '</b><ol type="a">' + q.opts.map(function (o) { return '<li>' + ncEsc(o) + '</li>'; }).join('') + '</ol>' + (pdf ? '' : '<details><summary>الإجابة</summary>') + '<p>الإجابة: ' + ncEsc(q.opts[q.a]) + (q.why ? ' — ' + ncEsc(q.why) : '') + '</p>' + (pdf ? '' : '</details>') + '</div>'; }).join('');
  return h;
}
function ntSheetHtml() {
  var r = NR, v = r.vid, segs = ntSegs(), c = nvCtl(), L = ntLec(), why = ntReady(), mins = Math.round((segs.length ? segs[segs.length - 1].e : 0) / 60), h = '';
  if (v.kind !== 'file') h += '<p class="k-vnote">فيديوهات يوتيوب مابتتفرّغش من هنا لأن الصوت من موقع تاني. ارفع المحاضرة كملف عشان تتفرّغ.</p>';
  else if (c && !NCX.guest) {
    h += NT && !NT.off ? '<div class="k-trst live"><span>بيتفرّغ من جهازك وانت بتتفرّج' + (NT.sec ? ' • ' + ncAr(Math.round(NT.sec / 60)) + ' دقيقة' : '') + '</span><button type="button" class="k-btn" data-nc="ntOff">وقّف</button></div>'
      : '<div class="k-trst"><span>' + (r.vtr && r.vtr.on && r.vtr.by ? 'التفريغ كان شغال من جهاز ' + ncEsc(r.vtr.by) + '. ' : '') + 'الصوت بيتفرّغ وانت بتتفرّج، والأجزاء اللي اتفرّغت قبل كده بتتخطّى.</span><button type="button" class="k-pri" data-nc="ntOn"' + (why ? ' disabled title="محتاج ربط محطة زنها"' : '') + '>' + ki('cc', 18) + 'فرّغ صوت الفيديو</button></div>';
  } else if (!segs.length) h += '<p class="k-vnote">المضيف لسه مافرّغش المحاضرة.</p>';
  if (segs.length >= 3) {
    h += '<div class="k-trask"><label class="k-lb" for="nctrq">اسأل المحاضرة</label><div class="k-trrow"><input class="k-in" id="nctrq" maxlength="300" dir="auto" placeholder="مثلاً: قال إيه عن البروتين بعد التمرين؟"><button type="button" class="k-pri" data-nc="ntAsk"' + (why ? ' disabled' : '') + '>اسأل</button></div>' + ntAskHtml() + '</div>';
    h += '<details class="k-trd"' + (L ? ' open' : '') + '><summary>أدوات المذاكرة' + (L ? '' : ' (فهرس، مصطلحات، أرقام، كويز)') + '</summary>' + (L ? ntLecHtml(L) : '') + (c && !why ? '<button type="button" class="k-btn wide" data-nc="ntLec">' + ki('sparkle', 18) + (L ? 'جهّزها تاني من النص الحالي' : 'جهّز أدوات المذاكرة') + '</button>' : !L ? '<p class="k-vnote">المضيف يقدر يجهّزها من النص.</p>' : '') + '</details>';
  }
  if (segs.length) h += '<details class="k-trd"' + (L ? '' : ' open') + '><summary>النص (' + ncAr(mins) + ' دقيقة)</summary><ul class="k-trl tr">' + segs.map(ntRow).join('') + '</ul></details>';
  return h + '<p class="k-vnote">تفريغ آلي وممكن يغلط في كلمات. بيتمسح مع الفيديو، ويفضل بس جوه ملف المذاكرة PDF اللي بتنزّله.</p>';
}
function ntAskHtml() {
  var a = NT_ASK; if (!a || !NR || a.vid !== (NR.vid && NR.vid.id)) return ''; if (a.busy) return '<p class="k-vnote">المساعد بيدوّر في النص…</p>'; if (a.err) return '<p class="k-vnote err">' + ncEsc(a.err) + '</p>';
  var j = a.res; return '<div class="k-tra"><p dir="auto">' + ncEsc(j.answer) + '</p>' + (j.quote ? '<p class="q" dir="auto">«' + ncEsc(j.quote) + '»' + (a.at != null ? ' <button type="button" class="k-vref" data-nc="nvGo" data-v="' + a.at + '">' + nvT(a.at) + '</button>' : '') + '</p>' : '<p class="k-vnote">الإجابة مش موجودة صراحة في كلام المحاضر.</p>') + (j.beyond ? '<p class="k-vnote">معرفة عامة تحتاج تحقق: ' + ncEsc(j.beyond) + '</p>' : '') + '<button type="button" class="k-btn" data-nc="ntShare">شاركها في الشات</button></div>';
}
function ntSheetUi() { var d = NCX.root && NCX.root.querySelector('.k-sheet[data-k=vtr]'); if (!d || !NR || !NR.vid) return; var bd = d.querySelector('.bd'), q = bd.querySelector('#nctrq'), qv = q ? q.value : '', st = bd.scrollTop; bd.innerHTML = ntSheetHtml(); var q2 = bd.querySelector('#nctrq'); if (q2) q2.value = qv; bd.scrollTop = st; }
function ntPick(q) {                                                      // أقرب أجزاء النص للسؤال (كلمات مشتركة) ± جارين، وإلا اللي حوالين اللحظة الحالية
  var S = ntSegs(), W = ntNorm(q).split(/[^؀-ۿa-z0-9]+/).filter(function (w) { return w.length > 2; }).map(function (w) { return w.replace(/^ال/, ''); }), sc = S.map(function (s, i) { var x = ntNorm(s.x), n = 0; W.forEach(function (w) { if (x.indexOf(w) >= 0) n++; }); return [n, i]; }).filter(function (z) { return z[0]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 14);
  var pick = {}; if (sc.length) sc.forEach(function (z) { for (var k = z[1] - 2; k <= z[1] + 2; k++) if (S[k]) pick[k] = 1; });
  else { var now = nvCur(), c = 0; S.forEach(function (s, i) { if (Math.abs(s.t - now) < Math.abs(S[c].t - now)) c = i; }); for (var k = c - 25; k <= c + 10; k++) if (S[k]) pick[k] = 1; }
  var out = ''; Object.keys(pick).map(Number).sort(function (a, b) { return a - b; }).some(function (k) { var l = '[' + ntTs(S[k].t) + '] ' + S[k].x + '\n'; if (out.length + l.length > 6000) return true; out += l; return false; });
  return out;
}
function ntTrText(max) {                                                  // النص كله بأوقاته؛ لو أطول من الحد بناخد أجزاء متوزعة على المحاضرة
  var S = ntSegs(), L = S.map(function (s) { return '[' + ntTs(s.t) + '] ' + s.x; }), all = L.join('\n'); if (all.length <= max) return all;
  var k = all.length / max, out = [], acc = 0; L.forEach(function (l, i) { acc += 1; if (acc >= k || i === 0) { acc -= k; out.push(l); } }); return out.join('\n').slice(0, max);
}
Object.assign(NCA, {
  ntOpen: function () { var r = NR; if (!r || !r.vid) return; var d = kSheet('vtr', 'نص المحاضرة والمساعد', ''); d.querySelector('.box').classList.add('wide'); ntSheetUi(); },
  ntOn: function () {
    var r = NR; if (!r || !r.vid || r.vid.kind !== 'file' || !nvCtl() || NT) return; if (ntReady()) return ncToast('التفريغ محتاج ربط «محطة زنها» من الإعدادات', 'err');
    if (!ntOk()) return ncToast('شغّل الفيديو الأول، أو جرّب متصفح تاني', 'err');
    var go = function () { ntStart(); if (!NT) return; ncSend({ t: 'vtr', op: 'on', vid: r.vid.id, on: 1 }); if (!r.vid.playing) ncToast('شغّل الفيديو والتفريغ هيبدأ لوحده', 'ok'); ntSheetUi(); };
    if (ncLS('trok')) return go();
    var d = kSheet('vtrok', 'قبل ما نفرّغ', '<p>هنبعت صوت الفيديو بس (مش مايكات الحاضرين) مقاطع صغيرة لخدمة تفريغ (Cloudflare، وGroq لو الأولى زحمة)، ومش بيتحفظ هناك.</p><p>النص بيظهر للحاضرين، وبيتمسح مع الفيديو لما الغرفة تتقفل.</p><p class="k-trw">اتأكد إن من حقك تفرّغ المحاضرة دي.</p>', '<button type="button" class="k-pri" id="nctrok">' + ki('cc', 18) + 'موافق، فرّغ</button>');
    d.querySelector('#nctrok').onclick = function () { ncLS('trok', 1); d.remove(); go(); NCA.ntOpen(); };
  },
  ntOff: function () { var T = NT; if (!T) return; ntFlush(); T.pr.onaudioprocess = null; T.off = 1; ncSend({ t: 'vtr', op: 'on', vid: T.vid, on: 0 }); if (!T.busy && !T.q.length) ntStop(); else ntUi(); },      // اللي اتسجّل بيكمل يتفرّغ وبعدين يقفل
  ntAsk: function (v, b) {
    var r = NR, d = b && b.closest('.k-sheet'), i = d && d.querySelector('#nctrq'), q = (i && i.value || '').trim(); if (!r || !r.vid) return; if (q.length < 2) { if (i) i.focus(); return ncToast('اكتب سؤالك الأول', 'err'); }
    var txt = ntPick(q), a = NT_ASK = { vid: r.vid.id, q: q, busy: 1 }; ntSheetUi();
    ntApi('/v1/ai/food', { mode: 'ncask', book: ('محاضرة: ' + (r.vid.title || 'فيديو')).slice(0, 120), p: 0, text: txt, q: '', question: q }, true).then(function (j) {
      if (NT_ASK !== a) return; a.busy = 0; if (j.ok === false) { a.err = j.reason || 'المساعد ماقدرش يرد'; return ntSheetUi(); }
      a.res = j; if (j.quote) { var n = ntNorm(j.quote).slice(0, 30); ntSegs().some(function (s) { if (ntNorm(s.x).indexOf(n.slice(0, 20)) >= 0) { a.at = s.t; return true; } return false; }); } ntSheetUi();
    }, function (e) { if (NT_ASK !== a) return; a.busy = 0; a.err = e.message; ntSheetUi(); });
  },
  ntShare: function () { var a = NT_ASK; if (!a || !a.res) return; var j = a.res; ncSend({ t: 'aimsg', kind: 'ask', text: '❓ ' + a.q + '\n' + j.answer + (j.quote ? '\n🎬 «' + j.quote + '»' + (a.at != null ? ' (' + nvT(a.at) + ')' : '') : '\n(مش موجود صراحة في كلام المحاضر)') + (j.beyond ? '\nمعرفة عامة تحتاج تحقق: ' + j.beyond : ''), ref: a.at != null ? { p: 0, q: '', vt: a.at } : null }); ncToast('اتنشرت في الشات', 'ok'); },
  ntLec: function (v, b) {
    var r = NR; if (!r || !r.vid || !nvCtl()) return; var S = ntSegs(), tr = ntTrText(14000); if (tr.length < 200) return ncToast('النص لسه قصير. كمّل الفيديو شوية وجرّب تاني', 'err');
    if (b) { b.disabled = true; b.textContent = 'بيتجهّز… (ممكن ياخد نص دقيقة)'; }
    ntApi('/v1/ai/food', { mode: 'nclec', title: (r.vid.title || 'محاضرة').slice(0, 120), tr: tr, tmax: S.length ? S[S.length - 1].e : 0 }).then(function (j) {
      if (NR !== r) return; if (j.ok === false) { ncToast(j.reason || 'ماقدرناش نجهّز الأدوات', 'err'); return ntSheetUi(); }
      ncSend({ t: 'vtr', op: 'lec', vid: r.vid.id, res: { outline: j.outline, terms: j.terms, nums: j.nums, quiz: j.quiz } });
    }, function (e) { ncToast(e.message, 'err'); ntSheetUi(); });
  }
});

// ---------- الرسايل من الغرفة
function ntOnMsg(x) {
  var r = NR; if (!r) return;
  if (x.op === 'reset') { r.vtr = null; r.vlec = null; NT_ASK = null; }
  else if (x.op === 'on') { r.vtr = r.vtr || { vid: r.vid && r.vid.id, segs: [] }; r.vtr.on = x.on; r.vtr.by = x.by; }
  else if (x.op === 'add' && r.vid) { var t = r.vtr && r.vtr.vid === r.vid.id ? r.vtr : (r.vtr = { vid: r.vid.id, segs: [], on: 1 }); t.segs = t.segs.concat(x.segs || []).sort(function (a, b) { return a.t - b.t; }); if (NT) NT.cov = NT.cov.concat(ntCov(x.segs)); }
  else if (x.op === 'lec' && x.lec) { r.vlec = x.lec; if (!NCX.root.querySelector('.k-sheet[data-k=vtr]') && r.vid && x.lec.vid === r.vid.id) ncToast('أدوات المذاكرة جاهزة (فهرس، مصطلحات، كويز)', 'ok', ['افتحها', function () { NCA.ntOpen(); }]); }
  if (NV) nvStudyUi(); ntSheetUi();
}
var ntOn0 = ncOn;
ncOn = function (x) {
  if (x.t === 'vtr') return ntOnMsg(x);
  if (x.t === 'init' && NR) { NR.vtr = x.vtr || null; NR.vlec = x.vlec || null; }
  if (x.t === 'vid' && NT && (!x.v || x.v.id !== NT.vid)) ntStop('kill');
  return ntOn0(x);
};
var ntLeave0 = ncRoomLeave;
ncRoomLeave = function (s) { ntStop('kill'); NT_ASK = null; return ntLeave0(s); };
var ntPdf0 = nvStudyHtml;
nvStudyHtml = function (r, kind, scope) {                                // ملف المذاكرة: أدوات المذاكرة في الاتنين، والنص كله في «كامل»
  var h = ntPdf0(r, kind, scope), v = r.vid, L = r.vlec && v && r.vlec.vid === v.id ? r.vlec.res : null, S = r.vtr && v && r.vtr.vid === v.id ? r.vtr.segs : [], add = '';
  if (L) add += '<h2>من تفريغ المحاضرة (آلي)</h2><p class="m">من كلام المحاضر، راجعه. التفريغ آلي وممكن يغلط في كلمات.</p>' + ntLecHtml(L, 1).replace(/<h3>/g, '<h3 class="s">');
  if (kind === 'full' && S.length) {
    var P = [], cur = null; S.forEach(function (s) { if (!cur || s.t - cur.t >= 60) P.push(cur = { t: s.t, x: [] }); cur.x.push(s.x); });
    add += '<h2>نص المحاضرة (' + ncAr(Math.round(S[S.length - 1].e / 60)) + ' دقيقة)</h2>' + P.map(function (p) { return '<p><b>' + nvT(p.t) + '</b> ' + ncEsc(p.x.join(' ')) + '</p>'; }).join('');
  }
  if (!add) return h; var i = h.lastIndexOf('<p class="m">اتعمل على جهازك'); return i < 0 ? h.replace(/<\/div>$/, add + '</div>') : h.slice(0, i) + add + h.slice(i);
};
window.ncTrT = { nt: function () { return NT; }, api: function (f) { NT_X = f; }, pick: function (q) { return ntPick(q); }, tr: function (m) { return ntTrText(m); } };
