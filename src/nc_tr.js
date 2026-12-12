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
// 2.77 (طلب المالك: «اعتمد أنسب طريقة متاحة»): يوتيوب = مشاركة صوت التبويب ده (getDisplayMedia) — كروم/إيدج على الكمبيوتر بس؛ والوقت من مشغّل يوتيوب نفسه
function ntYtOk() { var md = navigator.mediaDevices; return !!(md && md.getDisplayMedia && (window.AudioContext || window.webkitAudioContext) && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)); }
function ntCt(T) { return T.v ? T.v.currentTime || 0 : T.a.time(); }
function ntRate(T) { if (T.v) return T.v.playbackRate || 1; try { return +T.a.p.getPlaybackRate() || 1; } catch (e) { return 1; } }
function ntHold(T) { if (T.remote) return false; return T.v ? T.v.paused || T.v.seeking || T.v.ended : !T.a.playing() || (NV && NV.duck && NV.duck < 1); }      // 2.83 تبويب المحاضرة المستقل: الصوت معزول فمابنوقفش لما حد يتكلم      // يوتيوب: صوت التبويب فيه أصوات الحاضرين كمان، فبنوقّف وحد بيتكلم (نفس إشارة خفض الصوت)
function ntStart(ds) {
  var r = NR, v = NV && NV.a && NV.a.v, yt = !!ds; if (!r || !r.vid || (!v && !yt) || NT) return;
  var AC = window.AudioContext || window.webkitAudioContext, ctx, src;
  try {
    ctx = new AC();
    if (yt) { if (!ds.getAudioTracks().length) throw new Error('noaud'); src = ctx.createMediaStreamSource(ds); v = null; }
    else if (v.captureStream && !/firefox/i.test(navigator.userAgent)) { var ms = v.captureStream(); if (!ms.getAudioTracks().length) throw new Error('noaud'); src = ctx.createMediaStreamSource(ms); }
    else { src = v._ntSrc || (v._ntSrc = ctx.createMediaElementSource(v)); src.connect(ctx.destination); }
  } catch (e) { ncToast('المتصفح ده مش بيسمح بالتفريغ. جرّب كروم على الكمبيوتر.', 'err'); try { ctx.close(); } catch (x) { /* */ } return; }
  var pr = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(); mute.gain.value = 0;
  NT = { vid: r.vid.id, v: v, a: NV.a, ds: ds || null, ctx: ctx, src: src, pr: pr, mute: mute, ratio: ctx.sampleRate / 16000, ph: 0, acc: 0, cnt: 0, C: null, q: [], busy: 0, sec: 0, cov: ntCov(ntSegs()), err: 0, lg: {} };
  pr.onaudioprocess = function (e) { ntBlock(e.inputBuffer.getChannelData(0)); };
  src.connect(pr); pr.connect(mute); mute.connect(ctx.destination); if (ctx.resume) ctx.resume();
  NT.iv = setInterval(ntWatch, 1000); ntUi();
}
function ntStop(why) {
  var T = NT; if (!T) return; NT = null; clearInterval(T.iv); if (T.ds) try { T.ds.getTracks().forEach(function (k) { k.stop(); }); } catch (e) { /* */ }
  if (T.remote) { if (typeof stRemoteEnd === 'function') stRemoteEnd(T, why); if (why !== 'kill') ntUi(); return; }
  try { T.pr.onaudioprocess = null; T.src.disconnect(); T.pr.disconnect(); T.mute.disconnect(); } catch (e) { /* */ }
  if (T.v && T.v._ntSrc && T.v === (NV && NV.a && NV.a.v)) try { T.src.connect(T.ctx.destination); } catch (e) { /* */ }      // سفاري: المصدر مربوط بالعنصر للأبد، فالصوت لازم يفضل طالع
  else try { T.ctx.close(); } catch (e) { /* */ }
  if (why !== 'kill') ntUi();
}
function ntWatch() { var T = NT; if (!T) return; if (T.remote) { if (!NR || !NR.vid || NR.vid.id !== T.vid) return ntStop('kill'); return; } if (!NV || !NV.a || (T.v ? NV.a.v !== T.v : NV.a !== T.a) || !NR || !NR.vid || NR.vid.id !== T.vid) return ntStop('kill'); if (ntHold(T) && T.C) ntFlush(); }
function ntBlock(inp) {                                                  // كل ~٩٠ مللي ثانية: صوت الجزء اللي اتشغل للتو
  var T = NT; if (!T || (!T.v && !T.a)) return;
  var ct = ntCt(T), rate = ntRate(T), dt = inp.length / T.ctx.sampleRate * rate;
  if (ntHold(T) || ntIn(ct)) { if (T.C) ntFlush(); return; }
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
  ntApi('/v1/ai/nctr', { wav: c.wav, lang: typeof stLang === 'function' ? stLang() : 'ar', hint: typeof stHint === 'function' ? stHint() : '' }).then(function (j) {
    if (NT !== T) return; T.busy = 0; T.err = 0; T.sec += c.sec; if (j.lang) T.lg[j.lang] = (T.lg[j.lang] || 0) + c.sec;      // 2.83 اللغة اللي Whisper لقاها
    var k = c.sec > 0 ? (c.t1 - c.t0) / c.sec : 1; if (!(k > 0.4 && k < 3)) k = ntRate(T);
    var segs = (j.segs || []).map(function (s) { return { t: Math.round((c.t0 + s.s * k) * 10) / 10, e: Math.round((c.t0 + s.e * k) * 10) / 10, x: String(s.x || '').trim() }; }).filter(function (s) { return s.x; });
    if (segs.length && NR === r) ncSend({ t: 'vtr', op: 'add', vid: T.vid, segs: segs });
    if (T.off && !T.q.length) return ntStop(); ntUi(); ntPump();
  }, function (e) {
    if (NT !== T) return; T.busy = 0;
    if (T.remote && (!navigator.onLine || (e && e.net))) { T.pend.push(c); T.cov = T.cov.filter(function (x) { return x !== c.span; }).concat([c.span]); ntUi(); return; }      // 2.83 النت فصل: الجزء يستنى ويتبعت لما يرجع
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
  var n = ntSegs().length, live = !!NT && !NT.off, show = n || ntLec() || (nvCtl() && (r.vid.kind === 'file' || (r.vid.kind === 'yt' && ntYtOk())) && !NCX.guest);
  if (!show) return;
  s.insertAdjacentHTML('beforeend', '<button type="button" class="k-vmb' + (live ? ' live' : '') + '" data-nc="ntOpen" style="--c:#9B8CFF" aria-label="نص المحاضرة والمساعد">' + ki('cc', 18) + '<span>' + (live ? 'بيتفرّغ…' : n ? 'النص والمساعد' : 'فرّغ المحاضرة') + '</span></button>');
};
function ntRow(s) { return '<li><button type="button" class="k-vref" data-nc="nvGo" data-v="' + s.t + '">' + nvT(s.t) + '</button><span dir="auto">' + ncEsc(s.x) + '</span></li>'; }
function ntLecHtml(L, pdf) {
  if (!L) return ''; var h0 = pdf ? '' : ntSumHtml(L) + ntMindHtml(L); var tm = function (t) { return t == null || t < 0 ? '' : pdf ? nvT(t) + ' • ' : '<button type="button" class="k-vref" data-nc="nvGo" data-v="' + t + '">' + nvT(t) + '</button>'; }, h = '';
  h = h0;
  if (L.outline && L.outline.length) h += '<h3>فهرس المحاضرة</h3><ul class="k-trl">' + L.outline.map(function (o) { return '<li>' + tm(o.t) + '<span>' + ncEsc(o.title) + '</span></li>'; }).join('') + '</ul>';
  if (L.terms && L.terms.length) h += '<h3>مصطلحات</h3><ul class="k-trl">' + L.terms.map(function (o) { return '<li><b>' + ncEsc(o.t) + ':</b> <span>' + ncEsc(o.d) + '</span></li>'; }).join('') + '</ul>';
  if (L.nums && L.nums.length) h += '<h3>أرقام اتقالت</h3><p class="k-vnote">من كلام المحاضر، راجعه.</p><ul class="k-trl">' + L.nums.map(function (o) { return '<li>' + tm(o.t) + '<b dir="auto">' + ncEsc(o.n) + '</b> <span>' + ncEsc(o.what) + '</span></li>'; }).join('') + '</ul>';
  if (L.quiz && L.quiz.length) h += '<h3>كويز</h3>' + L.quiz.map(function (q, i) { return '<div class="k-trq"><b>' + ncAr(i + 1) + ') ' + ncEsc(q.q) + '</b><ol type="a">' + q.opts.map(function (o) { return '<li>' + ncEsc(o) + '</li>'; }).join('') + '</ol>' + (pdf ? '' : '<details><summary>الإجابة</summary>') + '<p>الإجابة: ' + ncEsc(q.opts[q.a]) + (q.why ? ' — ' + ncEsc(q.why) : '') + '</p>' + (pdf ? '' : '</details>') + '</div>'; }).join('');
  return h;
}
var NT_COL = ['#E4572E', '#2E86AB', '#3DA35D', '#E0A100', '#8E5BD8', '#D7263D', '#1B998B'];
function ntSumHtml(L) { return L.summary && L.summary.length ? '<h3>ملخص المحاضرة</h3><p class="k-vnote">مكتوب من كلام المحاضر بعد تصحيح كلمات التفريغ من السياق. من كلام المحاضر، راجعه.</p>' + L.summary.map(function (x) { return '<h4>' + ncEsc(x.h) + '</h4><ul class="k-trl sum">' + x.pts.map(function (p) { return '<li><span>' + ncEsc(p) + '</span></li>'; }).join('') + '</ul>'; }).join('') : ''; }
function ntMindHtml(L) { var m = L.mind; return m && m.b && m.b.length ? '<h3>المخطط الذهني</h3><div class="k-mindv"><b class="c">' + ncEsc(m.c || 'المحاضرة') + '</b>' + m.b.map(function (x, i) { return '<div class="br" style="--c:' + NT_COL[i % NT_COL.length] + '"><b>' + ncEsc(x.l) + '</b>' + x.k.map(function (k) { return '<span>' + ncEsc(k) + '</span>'; }).join('') + '</div>'; }).join('') + '</div>' : ''; }
function ntSheetHtml() {
  var r = NR, v = r.vid, segs = ntSegs(), c = nvCtl(), L = ntLec(), why = ntReady(), mins = Math.round((segs.length ? segs[segs.length - 1].e : 0) / 60), h = '';
  if (v.kind !== 'file' && !(v.kind === 'yt' && ntYtOk())) h += '<p class="k-vnote">' + (v.kind === 'yt' ? 'تفريغ يوتيوب بيشتغل من كروم أو إيدج على الكمبيوتر (بمشاركة صوت التبويب). أو ارفع المحاضرة كملف.' : 'الفيديو ده مابيتفرّغش من هنا.') + '</p>';
  else if (c && !NCX.guest) {
    if (v.kind === 'yt' && !(NT && !NT.off)) h += '<p class="k-vnote">يوتيوب: هيطلب منك تشارك <b>التبويب ده</b> — اختاره وفعّل «مشاركة صوت التبويب». وبيقف لوحده وحد من الحاضرين بيتكلم.</p>';
    h += NT && !NT.off ? '<div class="k-trst live"><span>بيتفرّغ من جهازك وانت بتتفرّج' + (NT.sec ? ' • ' + ncAr(Math.round(NT.sec / 60)) + ' دقيقة' : '') + '</span><button type="button" class="k-btn" data-nc="ntOff">وقّف</button></div>'
      : '<div class="k-trst"><span>' + (r.vtr && r.vtr.on && r.vtr.by ? 'التفريغ كان شغال من جهاز ' + ncEsc(r.vtr.by) + '. ' : '') + 'الصوت بيتفرّغ وانت بتتفرّج، والأجزاء اللي اتفرّغت قبل كده بتتخطّى.</span><button type="button" class="k-pri" data-nc="ntOn"' + (why ? ' disabled title="محتاج ربط محطة زنها"' : '') + '>' + ki('cc', 18) + 'فرّغ صوت الفيديو</button></div>';
  } else if (!segs.length) h += '<p class="k-vnote">المضيف لسه مافرّغش المحاضرة.</p>';
  if (segs.length >= 3) {
    h += '<div class="k-trask"><label class="k-lb" for="nctrq">اسأل المحاضرة</label><div class="k-trrow"><input class="k-in" id="nctrq" maxlength="300" dir="auto" placeholder="مثلاً: قال إيه عن البروتين بعد التمرين؟"><button type="button" class="k-pri" data-nc="ntAsk"' + (why ? ' disabled' : '') + '>اسأل</button></div>' + ntAskHtml() + '</div>';
    h += '<details class="k-trd"' + (L ? ' open' : '') + '><summary>أدوات المذاكرة' + (L ? '' : ' (ملخص شامل، مخطط ذهني، فهرس، مصطلحات، أرقام، كويز)') + '</summary>' + (L ? ntLecHtml(L) : '') + (c && !why ? '<button type="button" class="k-btn wide" data-nc="ntLec">' + ki('sparkle', 18) + (L ? 'جهّزها تاني من النص الحالي' : 'جهّز أدوات المذاكرة') + '</button>' : !L ? '<p class="k-vnote">المضيف يقدر يجهّزها من النص.</p>' : '') + '</details>';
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
function ntYtGo(r) {
  var md = navigator.mediaDevices, o = { video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude', systemAudio: 'exclude' };
  var p; try { p = (NT_X && NT_X.dm ? NT_X.dm(o) : md.getDisplayMedia(o)); } catch (e) { p = Promise.reject(e); }
  p.then(function (ds) {
    ds.getVideoTracks().forEach(function (k) { k.stop(); });      // الصورة مش محتاجينها
    if (!ds.getAudioTracks().length) { ds.getTracks().forEach(function (k) { k.stop(); }); return ncToast('ماوصلش صوت. اختار «التبويب ده» وفعّل «مشاركة صوت التبويب»', 'err'); }
    ds.getAudioTracks()[0].addEventListener('ended', function () { if (NT && NT.ds === ds) NCA.ntOff(); });
    ntStart(ds); if (!NT) return; ncSend({ t: 'vtr', op: 'on', vid: r.vid.id, on: 1 }); if (!NV.a.playing()) ncToast('شغّل الفيديو والتفريغ هيبدأ لوحده', 'ok'); ntSheetUi();
  }, function (e) { ncToast(e && e.name === 'NotAllowedError' ? 'اتلغت مشاركة الصوت' : 'المتصفح مابيسمحش بمشاركة صوت التبويب', 'err'); });
}
Object.assign(NCA, {
  ntOpen: function () { var r = NR; if (!r || !r.vid) return; var d = kSheet('vtr', 'نص المحاضرة والمساعد', ''); d.querySelector('.box').classList.add('wide'); ntSheetUi(); },
  ntOn: function () {
    var r = NR, yt = r && r.vid && r.vid.kind === 'yt'; if (!r || !r.vid || (r.vid.kind !== 'file' && !yt) || !nvCtl() || NT) return; if (ntReady()) return ncToast('التفريغ محتاج ربط «محطة زنها» من الإعدادات', 'err');
    if (yt ? !ntYtOk() || !NV || !NV.a || !NV.a.ready : !ntOk()) return ncToast(yt ? 'تفريغ يوتيوب محتاج كروم أو إيدج على الكمبيوتر، والفيديو يكون اتحمّل' : 'شغّل الفيديو الأول، أو جرّب متصفح تاني', 'err');
    var go = function () { if (yt) return ntYtGo(r); ntStart(); if (!NT) return; ncSend({ t: 'vtr', op: 'on', vid: r.vid.id, on: 1 }); if (!r.vid.playing) ncToast('شغّل الفيديو والتفريغ هيبدأ لوحده', 'ok'); ntSheetUi(); };
    if (ncLS('trok')) return go();
    var d = kSheet('vtrok', 'قبل ما نفرّغ', (yt ? '<p>هنطلب منك تشارك صوت <b>التبويب ده</b>. التفريغ بيقف لوحده وحد من الحاضرين بيتكلم، علشان أصواتهم ماتتبعتش.</p>' : '') + '<p>هنبعت صوت الفيديو بس (مش مايكات الحاضرين) مقاطع صغيرة لخدمة تفريغ (Cloudflare، وGroq لو الأولى زحمة)، ومش بيتحفظ هناك.</p><p>النص بيظهر للحاضرين، وبيتمسح مع الفيديو لما الغرفة تتقفل.</p><p class="k-trw">اتأكد إن من حقك تفرّغ المحاضرة دي.</p>', '<button type="button" class="k-pri" id="nctrok">' + ki('cc', 18) + 'موافق، فرّغ</button>');
    d.querySelector('#nctrok').onclick = function () { ncLS('trok', 1); d.remove(); go(); NCA.ntOpen(); };
  },
  ntOff: function () { var T = NT; if (!T) return; ntFlush(); if (T.pr) T.pr.onaudioprocess = null; if (T.remote && typeof stRemoteOff === 'function') stRemoteOff(T); T.off = 1; ncSend({ t: 'vtr', op: 'on', vid: T.vid, on: 0 }); if (!T.busy && !T.q.length) ntStop(); else ntUi(); },      // اللي اتسجّل بيكمل يتفرّغ وبعدين يقفل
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
    var r = NR; if (!r || !r.vid || !nvCtl()) return; var S = ntSegs(), tr = ntTrText(40000); if (tr.length < 200) return ncToast('النص لسه قصير. كمّل الفيديو شوية وجرّب تاني', 'err');
    if (b) { b.disabled = true; b.textContent = 'بيتجهّز… (ممكن ياخد نص دقيقة)'; }
    ntApi('/v1/ai/food', { mode: 'nclec', title: (r.vid.title || 'محاضرة').slice(0, 120), tr: tr, tmax: S.length ? S[S.length - 1].e : 0 }).then(function (j) {
      if (NR !== r) return; if (j.ok === false) { ncToast(j.reason || 'ماقدرناش نجهّز الأدوات', 'err'); return ntSheetUi(); }
      ncSend({ t: 'vtr', op: 'lec', vid: r.vid.id, res: { summary: j.summary, mind: j.mind, outline: j.outline, terms: j.terms, nums: j.nums, quiz: j.quiz } });
    }, function (e) { ncToast(e.message, 'err'); ntSheetUi(); });
  }
});

// ---------- الرسايل من الغرفة
function ntOnMsg(x) {
  var r = NR; if (!r) return;
  if (x.op === 'reset') { r.vtr = null; r.vlec = null; NT_ASK = null; }
  else if (x.op === 'on') { r.vtr = r.vtr || { vid: r.vid && r.vid.id, segs: [] }; r.vtr.on = x.on; r.vtr.by = x.by; }
  else if (x.op === 'add' && r.vid) { var t = r.vtr && r.vtr.vid === r.vid.id ? r.vtr : (r.vtr = { vid: r.vid.id, segs: [], on: 1 }), nw = typeof stDedup === 'function' ? stDedup(t.segs, x.segs || []) : (x.segs || []); t.segs = t.segs.concat(nw).sort(function (a, b) { return a.t - b.t; }); if (NT) NT.cov = NT.cov.concat(ntCov(x.segs)); if (typeof stSaved === 'function') stSaved(r); }      // 2.83 منع التكرار + حفظ على الجهاز
  else if (x.op === 'lec' && x.lec) { r.vlec = x.lec; if (!NCX.root.querySelector('.k-sheet[data-k=vtr]') && r.vid && x.lec.vid === r.vid.id) ncToast('أدوات المذاكرة جاهزة (ملخص، مخطط ذهني، كويز)', 'ok', ['افتحها', function () { NCA.ntOpen(); }]); }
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
  if (L && ((L.summary && L.summary.length) || (L.mind && L.mind.b && L.mind.b.length))) {
    var top = (L.summary && L.summary.length ? '<h2>ملخص المحاضرة</h2><p class="m">مكتوب من كلام المحاضر بعد تصحيح كلمات التفريغ الآلي من السياق. من كلام المحاضر، راجعه.</p>' + L.summary.map(function (x) { return '<h3 class="s">' + ncEsc(x.h) + '</h3><ul class="k-trl sum">' + x.pts.map(function (p) { return '<li>' + ncEsc(p) + '</li>'; }).join('') + '</ul>'; }).join('') : '')
      + (L.mind && L.mind.b && L.mind.b.length ? '<h2>المخطط الذهني</h2><div class="k-mind" data-m="' + ncEsc(JSON.stringify(L.mind)) + '"></div>' : ''), at = h.indexOf('<p class="m">الحاضرين:'), e = at < 0 ? -1 : h.indexOf('</p>', at);
    h = e < 0 ? h.replace(/(<\/p>)/, '$1' + top) : h.slice(0, e + 4) + top + h.slice(e + 4);
  }
  if (L) add += '<h2>من تفريغ المحاضرة (آلي)</h2><p class="m">من كلام المحاضر، راجعه. التفريغ آلي وممكن يغلط في كلمات.</p>' + ntLecHtml(L, 1).replace(/<h3>/g, '<h3 class="s">');
  if (kind === 'full' && S.length) {
    var P = [], cur = null; S.forEach(function (s) { if (!cur || s.t - cur.t >= 60) P.push(cur = { t: s.t, x: [] }); cur.x.push(s.x); });
    add += '<h2>نص المحاضرة (' + ncAr(Math.round(S[S.length - 1].e / 60)) + ' دقيقة)</h2>' + P.map(function (p) { return '<p><b>' + nvT(p.t) + '</b> ' + ncEsc(p.x.join(' ')) + '</p>'; }).join('');
  }
  if (!add) return h; var i = h.lastIndexOf('<p class="m">اتعمل على جهازك'); return i < 0 ? h.replace(/<\/div>$/, add + '</div>') : h.slice(0, i) + add + h.slice(i);
};

// ---------- 2.73 ملف المذاكرة PDF حقيقي بيتنزّل على طول (بدل نافذة الطباعة): الصفحات بتترسم على canvas (العربي بيتشكّل صح) وتتحط في PDF على الجهاز، ومفيش رفع لأي مكان
var NT_PW = 1240, NT_PH = 1754, NT_M = 96;
function ntFont() { var f = ''; try { f = getComputedStyle(NCX.root || document.body).fontFamily; } catch (e) { /* */ } return f || 'sans-serif'; }
function ntPdfBlob(P) {                                                   // صفحات JPEG ⇐ PDF مقاس A4
  var te = new TextEncoder(), parts = [], offs = [], len = 0, add = function (x) { var b = typeof x === 'string' ? te.encode(x) : x; parts.push(b); len += b.length; }, obj = function (n, x) { offs[n] = len; add(n + ' 0 obj\n' + x + '\nendobj\n'); }, n = P.length, kids = [];
  for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
  add('%PDF-1.4\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');
  P.forEach(function (p, i) {
    var o = 3 + i * 3, cs = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
    obj(o, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ' + (o + 1) + ' 0 R >> >> /Contents ' + (o + 2) + ' 0 R >>');
    offs[o + 1] = len; add((o + 1) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.b.length + ' >>\nstream\n'); add(p.b); add('\nendstream\nendobj\n');
    obj(o + 2, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
  });
  var tot = 3 + n * 3, xo = len, x = 'xref\n0 ' + tot + '\n0000000000 65535 f \n'; for (var k = 1; k < tot; k++) x += ('000000000' + offs[k]).slice(-10) + ' 00000 n \n';
  add(x + 'trailer\n<< /Size ' + tot + ' /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF'); return new Blob(parts, { type: 'application/pdf' });
}
function ntJpeg(cv) { var u = cv.toDataURL('image/jpeg', 0.84), bin = atob(u.split(',')[1]), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
function ntRender(html, foot) {                                          // يرجّع وعد بمصفوفة canvas (صفحة لكل واحد)
  var D = new DOMParser().parseFromString(html, 'text/html'), root = D.querySelector('.k-print') || D.body, F = ntFont(), W = NT_PW, H = NT_PH, M = NT_M, CW = W - 2 * M, pages = [], g = null, y = 0;
  var page = function () { var cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.direction = 'rtl'; g.textBaseline = 'top'; g.textAlign = 'right'; pages.push(cv); y = M; };
  var need = function (h) { if (!g || y + h > H - M) page(); };
  var font = function (sz, wt) { g.font = (wt || 400) + ' ' + sz + 'px ' + F; };
  var wrap = function (t, max) { var w = String(t || '').replace(/\s+/g, ' ').trim().split(' '), L = [], cur = ''; w.forEach(function (x) { var c = cur ? cur + ' ' + x : x; if (cur && g.measureText(c).width > max) { L.push(cur); cur = x; } else cur = c; }); if (cur) L.push(cur); return L; };
  var text = function (t, o) { o = o || {}; var sz = o.sz || 23, lh = Math.round(sz * 1.75), ind = o.ind || 0; if (!g) page(); font(sz, o.wt); var L = wrap(t, CW - ind - (o.bar ? 22 : 0)); if (o.keep) need(lh * Math.min(L.length, 2) + (o.keep || 0)); L.forEach(function (l) { need(lh); if (o.bar) { g.fillStyle = o.bar; g.fillRect(W - M - 6, y + 2, 6, lh - 4); } font(sz, o.wt); g.fillStyle = o.col || '#1f2328'; g.fillText(l, W - M - ind - (o.bar ? 22 : 0), y + Math.round((lh - sz) / 2.6)); y += lh; }); };
  var gap = function (n) { y += n; };
  var mind = function (m) {                                                // مخطط ذهني ملوّن: المحور يمين، الفروع في النص، والأفكار شمال
    var B = (m.b || []).slice(0, 7), ks = 19, kh = 42, kg = 8, bw = 250, cw = 230, gx = 46, kx0 = M, kw = CW - cw - bw - gx * 2, rows = B.map(function (b) { return Math.max(1, b.k.length); }), tot = 0;
    rows.forEach(function (r) { tot += r * (kh + kg) + 26; }); var avail = H - 2 * M - 60, sc = Math.min(1, avail / tot); if (!g || y + tot * sc > H - M) page();
    g.save(); g.translate(0, y); g.scale(1, 1); var yy = 0, cy = tot * sc / 2, cxR = W - M, cxL = cxR - cw, bxR = cxL - gx, bxL = bxR - bw, kR = bxL - gx;
    var box = function (x, yb, w, h, r, fill, stroke) { g.beginPath(); g.moveTo(x + r, yb); g.arcTo(x + w, yb, x + w, yb + h, r); g.arcTo(x + w, yb + h, x, yb + h, r); g.arcTo(x, yb + h, x, yb, r); g.arcTo(x, yb, x + w, yb, r); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.lineWidth = 3; g.strokeStyle = stroke; g.stroke(); } };
    var curve = function (x1, y1, x2, y2, c) { g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2); g.lineWidth = 4; g.strokeStyle = c; g.stroke(); };
    var fit = function (t, max, sz, wt) { font(sz, wt); var L = wrap(t, max); return L.slice(0, 2); };
    B.forEach(function (b, i) {
      var c = NT_COL[i % NT_COL.length], h = rows[i] * (kh + kg) * sc - kg * sc, by = yy + h / 2, bh = 64 * Math.min(1, sc + 0.2);
      curve(cxL, cy, bxR, by, c); box(bxL, by - bh / 2, bw, bh, 18, c);
      var bl = fit(b.l, bw - 24, 22, 700); g.fillStyle = '#ffffff'; g.textAlign = 'center'; bl.forEach(function (l, j) { g.fillText(l, bxL + bw / 2, by - bl.length * 14 + j * 28 + 2); });
      b.k.forEach(function (k, j) { var ky = yy + j * (kh + kg) * sc, kH = kh * sc; curve(bxL, by, kR, ky + kH / 2, c); g.globalAlpha = 0.13; box(kx0, ky, kR - kx0, kH, 12, c); g.globalAlpha = 1; box(kx0, ky, kR - kx0, kH, 12, 'rgba(0,0,0,0)', c); var kl = fit(k, kR - kx0 - 28, Math.round(ks * Math.max(0.8, sc)), 500); g.fillStyle = '#1f2328'; g.textAlign = 'right'; g.fillText(kl[0], kR - 14, ky + (kH - ks) / 2.4); });
      yy += rows[i] * (kh + kg) * sc + 26 * sc;
    });
    var cl = fit(m.c || 'المحاضرة', cw - 30, 26, 700), ch = 40 + cl.length * 34; box(cxL, cy - ch / 2, cw, ch, 24, '#0F4D3C'); g.fillStyle = '#ffffff'; g.textAlign = 'center'; cl.forEach(function (l, j) { g.fillText(l, cxL + cw / 2, cy - ch / 2 + 22 + j * 34); });
    g.restore(); g.textAlign = 'right'; y += tot * sc + 20;
  };
  var imgs = [].slice.call(root.querySelectorAll('img')).map(function (im) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res([im, i]); }; i.onerror = function () { res([im, null]); }; i.src = im.getAttribute('src'); }); });
  var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 23px ' + F), document.fonts.load('700 23px ' + F)])['catch'](function () { /* */ }) : Promise.resolve();
  return Promise.all([fl].concat(imgs)).then(function (R) {
    var IM = R.slice(1);
    var walk = function (el) {
      [].forEach.call(el.children, function (e) {
        var tg = e.tagName, cl = e.className || '', t = e.textContent;
        if (tg === 'H1') { text(t, { sz: 44, wt: 700, col: '#0F4D3C' }); gap(6); }
        else if (tg === 'H2') { gap(22); need(130); g.fillStyle = '#0F4D3C'; g.fillRect(M, y + 50, CW, 3); text(t, { sz: 32, wt: 700, col: '#0F4D3C' }); gap(12); }
        else if (tg === 'H3' || tg === 'H4') { gap(10); text(t, { sz: 26, wt: 700, col: '#287E91', keep: 40 }); }
        else if (tg === 'P' && e.firstElementChild && e.firstElementChild.tagName === 'B' && /^[\d٠-٩:]+$/.test(e.firstElementChild.textContent)) { var tb = e.firstElementChild.textContent; text('(' + tb + ')  ' + t.slice(tb.length).trim(), { sz: 22 }); gap(4); }
        else if (tg === 'P') text(t, { sz: /\bm\b/.test(cl) ? 19 : 22, col: /\bm\b/.test(cl) ? '#5b6470' : '#1f2328' });
        else if (tg === 'UL' || tg === 'OL') [].forEach.call(e.children, function (li, i) { text((tg === 'OL' ? ['أ', 'ب', 'ج', 'د', 'هـ'][i] + ') ' : '• ') + li.textContent, { sz: 22, ind: 14 }); });
        else if (tg === 'IMG') { var p = IM.filter(function (z) { return z[0] === e; })[0], im = p && p[1]; if (im) { var k = Math.min(CW / im.naturalWidth, 760 / im.naturalHeight, 1.5), w = im.naturalWidth * k, h = im.naturalHeight * k; need(h + 10); g.drawImage(im, W - M - w, y, w, h); y += h + 12; } }
        else if (/\bk-mind\b/.test(cl)) { try { mind(JSON.parse(e.getAttribute('data-m'))); } catch (x) { /* */ } }
        else if (/\bit\b/.test(cl)) { var c = e.style.borderColor || '#888', hd = e.querySelector('b'), bd = e.querySelector('div'); gap(6); if (hd) text(hd.textContent, { sz: 20, wt: 700, col: '#3a414a', bar: c }); if (bd) text(bd.textContent, { sz: 22, bar: c }); gap(4); }
        else if (/\bk-trq\b/.test(cl)) { gap(8); var q = e.querySelector('b'); if (q) text(q.textContent, { sz: 23, wt: 700, keep: 120 }); var ol = e.querySelector('ol'); if (ol) [].forEach.call(ol.children, function (li, i) { text(['أ', 'ب', 'ج', 'د'][i] + ') ' + li.textContent, { sz: 22, ind: 24 }); }); var a = e.querySelector('p'); if (a) text(a.textContent, { sz: 21, col: '#1B7F4B', ind: 24 }); }
        else if (e.children.length) walk(e); else if (t && t.trim()) text(t, { sz: 22 });
      });
    };
    walk(root); if (!pages.length) page();
    pages.forEach(function (cv, i) { var c = cv.getContext('2d'); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '400 17px ' + F; c.fillStyle = '#8a929c'; c.fillText((foot ? foot + ' • ' : '') + 'صفحة ' + ncAr(i + 1) + ' من ' + ncAr(pages.length), W / 2, H - 44); });
    return pages;
  });
}
function ntPdfName(r, kind) { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'Nutrition-Coffee-' + (kind === 'full' ? 'full' : 'summary') + '-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.pdf'; }      // اسم لاتيني: كروم بيرفض الأسماء العربية في التنزيل ويسمّيها download
function ntPdfMake(r, kind, scope) {
  var html = nvStudyHtml(r, kind, scope); ncToast('بيتجهّز ملف المذاكرة…', '');
  return ntRender(html, (r.room && r.room.title || '').slice(0, 60)).then(function (P) {
    var blob = ntPdfBlob(P.map(function (cv) { return { b: ntJpeg(cv), w: cv.width, h: cv.height }; })), a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = ntPdfName(r, kind); a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000);
    ncToast('اتنزّل ملف المذاكرة (' + ncAr(P.length) + ' صفحة)', 'ok'); return { pages: P.length, size: blob.size };
  }, function (e) { ncToast('ماقدرناش نعمل الملف: ' + ((e && e.message) || ''), 'err'); throw e; });
}
NCA.nvPdf = function () { var r = NR || NV_LAST, s = NCX.root.querySelector('.k-sheet[data-k=study]'); if (!r || !s) return; var kind = s.querySelector('[data-kind].on').getAttribute('data-kind'), sc = s.querySelector('[data-sc].on'), scope = sc ? sc.getAttribute('data-sc') : 'me'; s.remove(); ntPdfMake(r, kind, scope); };
window.ncTrT = { nt: function () { return NT; }, api: function (f) { NT_X = f; }, pick: function (q) { return ntPick(q); }, tr: function (m) { return ntTrText(m); }, pdf: function (k, sc, last) { return ntPdfMake(last ? NV_LAST : NR, k, sc); }, render: function (k, sc) { return ntRender(nvStudyHtml(NR || NV_LAST, k, sc), 'x').then(function (P) { return P.map(function (c) { return c.toDataURL('image/jpeg', 0.8); }); }); } };
